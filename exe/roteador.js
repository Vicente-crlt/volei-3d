// Pede ao roteador da casa para liberar a porta do servidor (UPnP). Só roda depois que a pessoa permite, e o pedido é desfeito quando o servidor fecha.
// Só fala com o aparelho que respondeu na rede local: um endereço de fora na resposta é recusado.
const dgram = require("dgram"), http = require("http"), os = require("os");
const TIPOS = ["urn:schemas-upnp-org:service:WANIPConnection:2", "urn:schemas-upnp-org:service:WANIPConnection:1", "urn:schemas-upnp-org:service:WANPPPConnection:1"], NOME = "Volei 3D", PRAZO = 7200;
const deCasa = (a) => /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(a);
// endereço que não é alcançado de fora: rede interna ou o compartilhado das operadoras (100.64 a 100.127)
const preso = (a) => deCasa(a) || /^(0\.|127\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.)/.test(a);
module.exports = ({ destino = ["239.255.255.250", 1900], aceita = deCasa, espera = 2600 } = {}) => {
  let aberto = null, relogio = null;
  const pede = (u, corpo, acao) => new Promise((ok, no) => {
    const r = http.request(u, { method: corpo ? "POST" : "GET", timeout: 4000, headers: corpo ? { "Content-Type": 'text/xml; charset="utf-8"', SOAPAction: `"${acao}"`, "Content-Length": Buffer.byteLength(corpo) } : {} }, (s) => { let t = ""; s.setEncoding("utf8"); s.on("data", (d) => { t += d; if (t.length > 300000) r.destroy(new Error("resposta grande demais")); }); s.on("end", () => ok({ codigo: s.statusCode, t })); });
    r.on("timeout", () => r.destroy(new Error("tempo"))); r.on("error", no); r.end(corpo || undefined);
  });
  // acha os roteadores: { local, url }
  const procura = () => new Promise((ok) => {
    const achou = new Map(), redes = Object.values(os.networkInterfaces()).flat().filter((x) => x.family === "IPv4" && (!x.internal || destino[0].startsWith("127."))), S = [];
    for (const x of redes) { const s = dgram.createSocket("udp4"); S.push(s); s.on("error", () => {}); s.on("message", (m, r) => { const u = /^location:\s*(\S+)/im.exec(m.toString())?.[1]; try { const U = new URL(u); if (U.protocol === "http:" && U.hostname === r.address && aceita(r.address)) achou.set(U.href, { local: x.address, url: U }); } catch { /* resposta estranha */ } });
      s.bind(0, x.address, () => { for (const v of [1, 2]) s.send(`M-SEARCH * HTTP/1.1\r\nHOST: 239.255.255.250:1900\r\nMAN: "ssdp:discover"\r\nMX: 2\r\nST: urn:schemas-upnp-org:device:InternetGatewayDevice:${v}\r\n\r\n`, destino[1], destino[0], () => {}); }); }
    setTimeout(() => { for (const s of S) try { s.close(); } catch { /* já fechou */ } ok([...achou.values()]); }, espera);
  });
  const servico = async (g) => {
    const { codigo, t } = await pede(g.url); if (codigo !== 200) return null;
    for (const bloco of t.match(/<service>[\s\S]*?<\/service>/gi) || []) { const tipo = /<serviceType>\s*([^<]+?)\s*</i.exec(bloco)?.[1], c = /<controlURL>\s*([^<]+?)\s*</i.exec(bloco)?.[1]; if (!TIPOS.includes(tipo) || !c) continue; const u = new URL(c.replace(/&amp;/g, "&"), g.url); if (u.hostname === g.url.hostname && u.protocol === "http:") return { ...g, tipo, u }; }
    return null;
  };
  const acao = async (s, nome, args = {}) => { const { codigo, t } = await pede(s.u, `<?xml version="1.0"?><s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/" s:encodingStyle="http://schemas.xmlsoap.org/soap/encoding/"><s:Body><u:${nome} xmlns:u="${s.tipo}">${Object.entries(args).map(([k, v]) => `<${k}>${v}</${k}>`).join("")}</u:${nome}></s:Body></s:Envelope>`, `${s.tipo}#${nome}`); return { ok: codigo === 200, erro: +(/<errorCode>\s*(\d+)/i.exec(t)?.[1] || 0), t }; };
  const mapa = (s, porta, prazo) => acao(s, "AddPortMapping", { NewRemoteHost: "", NewExternalPort: porta, NewProtocol: "TCP", NewInternalPort: porta, NewInternalClient: s.local, NewEnabled: 1, NewPortMappingDescription: NOME, NewLeaseDuration: prazo });
  const fecha = async () => { clearInterval(relogio); relogio = null; const a = aberto; aberto = null; if (a) try { await acao(a.s, "DeletePortMapping", { NewRemoteHost: "", NewExternalPort: a.porta, NewProtocol: "TCP" }); } catch { /* roteador desligado: o prazo do pedido acaba sozinho */ } };
  // devolve { ok, ip, motivo }: motivo "sem" (nenhum roteador respondeu), "ocupada", "negou" ou "operadora" (liberou, mas a casa não tem endereço próprio)
  const abre = async (porta) => {
    await fecha(); let motivo = "sem";
    for (const g of await procura()) { try {
      const s = await servico(g); if (!s) continue; let prazo = PRAZO, r = await mapa(s, porta, prazo); if (r.erro === 725) r = await mapa(s, porta, (prazo = 0));   // 725: este roteador só aceita sem prazo
      if (!r.ok) { motivo = r.erro === 718 ? "ocupada" : "negou"; continue; }
      aberto = { s, porta }; if (prazo) { relogio = setInterval(() => mapa(s, porta, prazo).catch(() => {}), (prazo / 2) * 1000); relogio.unref?.(); }
      const ip = /<NewExternalIPAddress>\s*([\d.]+)/i.exec((await acao(s, "GetExternalIPAddress").catch(() => ({ t: "" }))).t)?.[1] || ""; return ip && preso(ip) ? { ok: false, ip: "", motivo: "operadora" } : { ok: true, ip, motivo: "" };
    } catch { if (motivo === "sem") motivo = "negou"; } }
    return { ok: false, ip: "", motivo };
  };
  return { abre, fecha, get aberto() { return !!aberto; } };
};
module.exports.preso = preso;
