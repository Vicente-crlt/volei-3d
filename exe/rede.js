// Sala na rede Wi-Fi (ou cabo): TCP para a partida e um aviso UDP para achar as salas por perto.
// "net" é o servidor para gente de longe: a mesma sala, sem o aviso, na porta escolhida e com limites para quem chega de fora.
const net = require("net"), dgram = require("dgram"), os = require("os");
const PORTA = 47800, ACHA = 47801, PERGUNTA = "volei3d?", LIMITE = 600000, FORA = 65536, OI = 2048, POR_SEGUNDO = 900;
module.exports = (avisa, opcoes = {}) => {
  const roteador = require("./roteador.js")(opcoes.roteador); let online = false, portaAtual = PORTA; const batidas = new Map();
  let servidor = null, farol = null, busca = null, relogio = null, seq = 0; const linhas = new Map();
  const liga = (s, id) => {
    linhas.set(id, s); s.setNoDelay(true); s.setKeepAlive(true, 3000); s.setEncoding("utf8"); let resto = "", n = 0, seg = 0; const fora = online && id !== 0;
    // servidor aberto para a internet: quem não se apresenta em 8 s sai, e ninguém entope a sala
    if (fora) setTimeout(() => { if (!s.dentro) s.destroy(); }, 8000).unref?.();
    s.on("data", (d) => { resto += d; if (resto.length > (fora ? (s.dentro ? FORA : OI) : LIMITE)) return s.destroy(); let i; while ((i = resto.indexOf("\n")) >= 0) { if (fora) { const t = Math.floor(Date.now() / 1000); if (t !== seg) { seg = t; n = 0; } if (++n > (s.dentro ? POR_SEGUNDO : 1)) return s.destroy(); } avisa({ e: "msg", de: id, txt: resto.slice(0, i) }); resto = resto.slice(i + 1); } });
    s.on("error", () => {}); s.on("close", () => { if (linhas.get(id) === s) { linhas.delete(id); avisa({ e: "saiu", id }); } }); avisa({ e: "entrou", id });
  };
  const ips = () => Object.values(os.networkInterfaces()).flat().filter((x) => x.family === "IPv4" && !x.internal).sort((a, b) => casa(b.address) - casa(a.address)), casa = (a) => (a.startsWith("192.168.") ? 2 : /^(10|172)\./.test(a) ? 1 : 0);
  const paraBusca = () => { clearInterval(relogio); relogio = null; busca?.close(); busca = null; };
  const fecha = () => { paraBusca(); for (const s of linhas.values()) s.end(); linhas.clear(); servidor?.close(); servidor = null; if (roteador.aberto) roteador.fecha(); online = false; batidas.clear(); farol?.close(); farol = null; seq = 0; };
  // de um mesmo endereço, 12 tentativas sem entrar em 10 minutos e a porta não atende mais
  const barra = (s) => { if (!online) return false; const q = s.remoteAddress, t = Date.now(), b = batidas.get(q); if (batidas.size > 5000) batidas.clear(); if (!b || t - b.t > 600000) { batidas.set(q, { t, n: 1 }); return false; } return ++b.n > 12; };
  const criar = (nome, porta = PORTA, net_ = false) => {
    fecha(); online = net_; portaAtual = porta; const id = Math.random().toString(36).slice(2, 10); servidor = net.createServer((s) => (linhas.size >= 12 || barra(s) ? s.destroy() : liga(s, ++seq))); servidor.on("error", (e) => avisa({ e: "erro", txt: e.code === "EADDRINUSE" ? net_ ? "Esta porta já está em uso neste computador. Escolha outra." : "Já existe uma sala aberta neste computador." : "Não consegui abrir a sala. Veja se o firewall deixou o jogo usar a rede." }));
    servidor.listen(porta, () => avisa({ e: "sala", ip: ips().map((x) => x.address)[0] || "", porta })); if (net_) return;
    farol = dgram.createSocket({ type: "udp4", reuseAddr: true }); farol.on("error", () => {}); farol.on("message", (m, r) => { if (m.toString() === PERGUNTA) farol?.send(JSON.stringify({ volei3d: 1, nome, sala: id }), r.port, r.address, () => {}); }); farol.bind(ACHA);
  };
  const procurar = () => {
    paraBusca(); busca = dgram.createSocket("udp4"); busca.on("error", () => {}); busca.on("message", (m, r) => { try { const o = JSON.parse(m); if (o.volei3d) avisa({ e: "achou", alvo: r.address, nome: String(o.nome).slice(0, 18), sala: String(o.sala).slice(0, 12) }); } catch { /* outra coisa na rede */ } });
    const quem = () => { const L = new Set(["255.255.255.255", "127.0.0.1"]); for (const x of ips()) { const a = x.address.split("."), m = x.netmask.split("."); L.add(a.map((v, i) => (v & m[i]) | (~m[i] & 255)).join(".")); } for (const d of L) busca?.send(PERGUNTA, ACHA, d, () => {}); };
    busca.bind(() => { busca.setBroadcast(true); quem(); relogio = setInterval(quem, 1500); });
  };
  const entrar = (alvo, porta = PORTA, longe = false) => { if (longe ? !(net.isIP(String(alvo)) || /^[a-z0-9]([a-z0-9.-]{0,120}[a-z0-9])?$/i.test(String(alvo))) : !net.isIPv4(String(alvo))) return avisa({ e: "erro", txt: longe ? "Confira o IP: é o número que a pessoa do servidor passou." : "Digite o número da sala, por exemplo 192.168.0.12." }); paraBusca(); const s = net.connect({ host: alvo, port: porta, timeout: longe ? 10000 : 5000 }), erro = () => avisa({ e: "erro", txt: longe ? "Não consegui chegar ao servidor. Confira o IP e a porta, e se a porta foi liberada no roteador de quem criou." : "Não achei a sala. Os dois aparelhos precisam estar na mesma rede Wi-Fi." }); let ok = false; s.once("connect", () => { ok = true; s.setTimeout(0); liga(s, 0); }); s.once("timeout", () => { if (!ok) s.destroy(new Error("tempo")); }); s.once("error", () => { if (!ok) erro(); }); };
  const bt = require("./bluetooth.js")(avisa); let usaBt = false;
  const portaOk = (x) => (Number.isInteger(x) && x >= 1024 && x <= 65535 ? x : PORTA);
  const comando = (o) => { if (!o || typeof o !== "object") return; const texto = String(o.txt).replace(/[\r\n]/g, " ");
    if (o.a !== "envia" && o.a !== "fecha") { const era = usaBt; usaBt = o.tipo === "bt"; if (era !== usaBt) (era ? bt.fecha() : fecha()); }
    if (usaBt) { if (o.a === "criar") bt.criar(); else if (o.a === "procurar") bt.procurar(); else if (o.a === "entrar") bt.entrar(String(o.alvo)); else if (o.a === "envia") bt.envia(o.para, texto); else if (o.a === "fecha") { usaBt = false; setTimeout(() => { if (!usaBt) bt.fecha(); }, 80); } return; }
    const longe = o.tipo === "net"; if (o.a === "criar") criar(String(o.nome).slice(0, 18), longe ? portaOk(o.porta) : PORTA, longe); else if (o.a === "libera") { if (online && servidor) roteador.abre(portaAtual).then((r) => { if (online) avisa({ e: "porta", ...r }); else roteador.fecha(); }); } else if (o.a === "tira") linhas.get(o.para)?.destroy(); else if (o.a === "procurar") procurar(); else if (o.a === "entrar") entrar(o.alvo, longe ? portaOk(o.porta) : PORTA, longe); else if (o.a === "fecha") setTimeout(fecha, 60); else if (o.a === "envia") { const s = linhas.get(o.para); if (s?.writable) { if (!s.dentro && texto.startsWith('{"k":"ola"')) { s.dentro = true; batidas.delete(s.remoteAddress); } s.write(texto + "\n"); } } };
  // ao fechar o jogo, a porta do roteador volta como estava
  comando.fim = () => (roteador.aberto ? roteador.fecha() : null); return comando;
};
