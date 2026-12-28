// Telas da copa, da liga e do torneio com grupos: flâmulas dos clubes para escolher, próximo jogo, tabela, chave e campeão.
// Quem é dono da sala manda o resumo para os outros aparelhos, que mostram as mesmas telas e só escolhem o próprio time.
import { h } from "./carreira.js"; import { desenhaEscudo } from "../player.js"; import * as T from "../torneio.js";
const CHAVE = "voleiTorneio", UM = { copa: "a copa", liga: "a liga", grupos: "o torneio" };
export function criarTorneio({ jogar, conecta, sair, sala, opcoes, muda, som, fimSala }) {
  const el = h("main", { id: "torneio", hidden: true }); document.body.append(el);
  let t = null, V = null, esp = false, pedido = { tipo: "copa", tam: "8", volta: "0", len: "15x1", nivel: "0", junto: "0" }, gente = [], tela = "", certeza = false;
  const le = () => { try { const x = JSON.parse(localStorage[CHAVE] || "null"); return T.valido(x) ? x : null; } catch { return null; } }, guarda = () => { try { localStorage[CHAVE] = JSON.stringify(t); } catch { /* sem espaço: segue sem guardar */ } };
  // "" = quem está neste aparelho (ou no da dona da sala, para quem só assiste à tela dela)
  const quemTxt = (g) => { const aqui = esp ? sala()?.gente.get(0) || "" : sala() ? sala().nome : (tela === "times" || !t ? pedido.junto === "1" : t.junto) ? "Vocês" : "Você"; return g.quem.map((q) => q || aqui).join(" e "); };
  const doTime = (id) => (V?.gente || gente).find((g) => g.id === id), info = (id) => V?.times?.[id] || T.CLUBE_PRO[id];
  const crista = (k, l) => { const e = h("canvas", { width: 96, height: 96, className: "esc", style: { width: l, height: l } }), x = e.getContext("2d"); x.translate(48, 46); x.scale(1.6, 1.6); desenhaEscudo(x, k.escudo, k.accent === k.color ? k.text : k.accent, k.color); return e; };
  const bot = (txt, f, cls = "b2", o = {}) => h("button", { type: "button", className: cls, onclick: () => { som(); f(); }, ...o }, txt);
  const poe = (qual, topo, ...corpo) => { const mesma = tela === qual, y = el.scrollTop, f = document.activeElement?.dataset?.f; tela = qual; el.replaceChildren(h("div", { className: "tcx t-" + qual }, topo, ...corpo)); el.hidden = false; el.scrollTop = mesma ? y : 0; ((mesma && f && el.querySelector(`[data-f="${f}"]:not(:disabled)`)) || el.querySelector(".go:not(:disabled)" + (qual === "inicio" ? ",.tf" : "")) || el.querySelector("button"))?.focus({ preventScroll: true }); };
  const cab = (tit, txt, volta, rot = "Voltar") => h("header", {}, bot(rot, volta, "bk"), h("h2", {}, tit), txt ? h("p", {}, txt) : "");
  const seg = (tit, nome, obj, L, f) => h("fieldset", { className: "tsg" }, h("legend", {}, tit), h("div", {}, L.map(([v, txt]) => h("label", {}, h("input", { type: "radio", name: "to-" + nome, value: v, "data-f": nome + v, checked: String(obj[nome]) === v, onchange: () => { obj[nome] = v; f?.(); } }), h("span", {}, txt)))));
  const volta = () => { if (esp) return; if (tela === "inicio") { fecha(); sair(); } else if (tela === "monta") inicio(); else if (tela === "times") monta(); else inicio(); };
  const fecha = () => { el.hidden = true; esp = false; }, larga = () => { fecha(); V = null; fimSala(); };
  // ---------------------------------------------------------------- começo
  function inicio() {
    V = null; const s = le(); poe("inicio", cab("Copa e liga", "Escolha o formato. O campeonato fica guardado, dá para parar e voltar.", volta), h("div", { className: "tfm" }, Object.entries(T.TIPOS).map(([k, x]) => h("button", { type: "button", className: "tf", "data-f": "f" + k, onclick: () => { som(); pedido.tipo = k; if (!x.tam.some((q) => q[0] === pedido.tam)) pedido.tam = "8"; certeza = false; monta(); } }, h("b", {}, x.nome), h("span", {}, x.txt)))),
      s ? h("section", { className: "tco" }, h("div", {}, h("h3", {}, `${s.nome} em andamento`), h("p", {}, s.campeao ? `Terminou: ${s.times[s.campeao].name} campeão.` : `${T.nomeDia(s)}. ${s.gente.map((g) => s.times[g.id].name).join(", ")}.`)), bot(s.campeao ? "Ver como terminou" : "Continuar", () => { t = s; abreComGente(t.junto, central); }, "go", { "data-f": "co" })) : "");
  }
  const abreComGente = (junto, f) => { if (!junto) return f(); el.hidden = true; conecta(f, () => { V = null; inicio(); }); };
  // ---------------------------------------------------------------- formato e tamanho
  function monta() {
    const x = T.TIPOS[pedido.tipo], tem = !!le()?.comps && !le().campeao, dono = pedido;
    poe("monta", cab(x.nome, x.txt, volta), h("div", { className: "tmo" }, x.tam.length > 1 ? seg("Tamanho", "tam", dono, x.tam) : "", pedido.tipo === "liga" ? seg("Jogos", "volta", dono, [["0", "Uma vez contra cada time"], ["1", "Ida e volta"]]) : "", seg("Partida", "len", dono, [["15x1", "1 set de 15"], ["25x1", "1 set de 25"], ["25x3", "Melhor de 3"]]), seg("Times da máquina", "nivel", dono, T.NIVEIS), seg("Quem joga", "junto", dono, [["0", "Só eu"], ["1", "Com mais gente"]])),
      tem ? h("p", { className: "tav" }, "Ao começar, o campeonato que está em andamento é apagado.") : "", h("div", { className: "tac" }, bot("Escolher os times", () => { gente = []; abreComGente(pedido.junto === "1", times); }, "go")));
  }
  // ---------------------------------------------------------------- flâmulas
  const flam = (id, o = {}) => { const c = info(id), g = doTime(id), k = c.kit; return h(o.f ? "button" : "div", { className: "fl" + (g ? " eu" : "") + (o.cls ? " " + o.cls : ""), ...(o.f ? { type: "button", "aria-pressed": String(!!g), onclick: () => { som(); o.f(id); }, "data-f": "t" + id } : {}), style: { "--c": k.color, "--a": k.accent } }, h("i", {}, crista(k, "100%")), h("b", {}, c.name), h("small", {}, g ? quemTxt(g) : `Força ${c.nivel}`)); };
  const escolhe = (id, quem = "") => {
    const q = gente.find((g) => g.id === id), max = +pedido.tam;
    if (quem || pedido.junto !== "1") { const ja = q?.quem.includes(quem); for (const g of gente) g.quem = g.quem.filter((x) => x !== quem); if (!ja || !quem) { if (q) q.quem.push(quem); else if (gente.filter((g) => g.quem.length).length < max) gente.push({ id, quem: [quem] }); } gente = gente.filter((g) => g.quem.length); }
    else if (q?.quem.includes("")) { q.quem = q.quem.filter((x) => x); gente = gente.filter((g) => g.quem.length); } else if (q) q.quem.unshift(""); else if (gente.length < max) gente.push({ id, quem: [""] });
    times();
  };
  function times() {
    const junto = esp || pedido.junto === "1", pega = esp ? (id) => sala()?.envia(0, { k: "tor", a: "pega", id }) : (id) => escolhe(id), n = (V?.gente && esp ? V.gente : gente).length; if (!esp) V = null;
    poe("times", cab(junto ? "Escolham os times" : "Escolha o seu time", esp ? "Toque no time que você vai defender. Quem criou a sala começa." : junto ? (sala() ? "Toque nos times de quem joga neste aparelho. Os outros escolhem no aparelho deles." : "Toque em cada time que vai ter gente. Podem jogar juntos no mesmo ou cada um no seu.") : "Os adversários são sorteados entre clubes de força parecida.", esp ? larga : volta, esp ? "Sair da sala" : "Voltar"),
      Object.entries(T.SERIES).map(([s, nome]) => h("section", { className: "tse" }, h("h3", {}, nome), h("div", { className: "var" }, T.CLUBES.filter((c) => c.serie === s).map((c) => flam(c.id, { f: pega }))))),
      h("footer", { className: "tba" }, h("p", { role: "status" }, n ? (esp ? V.gente : gente).map((g) => `${info(g.id).name}${junto ? `: ${quemTxt(g)}` : ""}`).join(", ") : "Nenhum time escolhido."), esp ? h("p", {}, `${sala()?.gente.get(0) || "Quem criou a sala"} começa ${UM[V.tipo]}.`) : bot(`Começar ${UM[pedido.tipo]}`, () => { t = T.novo({ tipo: pedido.tipo, tam: pedido.tam, volta: pedido.volta === "1", len: pedido.len, nivel: +pedido.nivel, gente, junto, semente: "t" + Date.now() }); guarda(); central(); }, "go", { disabled: !n })));
    if (!esp) manda();
  }
  // ---------------------------------------------------------------- tabela e chave
  const placar = (j) => (j.r ? (j.r.s.length === 1 ? j.r.s[0] : [j.r.a, j.r.b]) : null);
  const tabela = (c) => h("section", { className: "tta" }, c.nome === V.nome ? "" : h("h3", {}, c.nome), h("table", {}, h("thead", {}, h("tr", {}, [["", "Lugar"], ["Time", ""], ["J", "Jogos"], ["V", "Vitórias"], ["D", "Derrotas"], ["Pts", "Pontos na tabela"], ["Saldo", "Pontos feitos menos sofridos"]].map(([x, tt]) => h("th", { scope: "col", title: tt || null, "aria-label": tt || null }, x)))),
    h("tbody", {}, T.tabela(c).map((x, i) => h("tr", { className: (doTime(x.id) ? "eu " : "") + (c.passam === i + 1 ? "corte" : "") }, h("td", {}, String(i + 1)), h("th", { scope: "row", style: { "--c": info(x.id).kit.color } }, h("span", {}, info(x.id).name)), [x.j, x.v, x.d, x.p, (x.pg - x.pp > 0 ? "+" : "") + (x.pg - x.pp)].map((v) => h("td", {}, String(v))))))), c.passam ? h("p", {}, `Os ${c.passam} primeiros vão para a semifinal.`) : "");
  const chave = (c) => { const n = c.times.length / 2, E = c.fases.length; let ord = [0]; const O = Array(E); for (let e = E - 1; e >= 0; e--) { O[e] = ord; const m = n / 2 ** (e - 1); ord = ord.flatMap((p) => [p, m - 1 - p]); }
    return h("section", { className: "tch" }, c.nome === V.nome ? "" : h("h3", {}, c.nome), h("div", { className: "cha", tabIndex: 0, role: "group", "aria-label": "Chave dos jogos", style: { "--n": E } }, O.map((L, e) => h("div", { className: "fa" }, h("h4", {}, c.fases[e].nome), h("div", {}, L.map((p) => { const j = c.jogos.find((x) => x.et === e && x.par === p), P = j && placar(j); return h("div", { className: "cel" }, h("div", { className: "pj" + (j && j.id === V.prox ? " agora" : "") }, ["a", "b"].map((l, i) => { const id = j?.[l], g = id && doTime(id); return h("p", { className: (g ? "eu " : "") + (j?.r ? (T.vence(j) === id ? "ve" : "pe") : id ? "" : "nd"), style: { "--c": id ? info(id).kit.color : "transparent" } }, h("span", {}, id ? info(id).name : "A definir"), h("b", {}, P ? String(P[i]) : "")); }))); })))))); };
  const jogoLinha = (j) => { const P = placar(j); return h("li", {}, h("span", { className: doTime(j.a) ? "eu" : "" }, info(j.a).name), h("b", {}, P ? `${P[0]} x ${P[1]}` : "x"), h("span", { className: doTime(j.b) ? "eu" : "" }, info(j.b).name)); };
  // ---------------------------------------------------------------- central
  function central() {
    if (!esp) { V = T.resumo(t); certeza = false; } const dias = (d) => V.comps.flatMap((c) => c.jogos.filter((j) => j.dia === d)), j = V.prox && dias(V.dia).find((x) => x.id === V.prox), dia = dias(V.dia), O = opcoes(), dono = sala()?.gente.get(0) || "Quem criou a sala", junto = !esp && t.junto;
    const comps = [...V.comps].reverse(), quadro = [comps.filter((c) => c.tipo === "mata").map(chave), h("div", { className: "tts" }, V.comps.filter((c) => c.tipo === "liga").map(tabela))];
    if (V.campeao) { const g = doTime(V.campeao); poe("fim", cab(V.nome, "", esp ? larga : () => { fecha(); V = null; sair(); }, esp ? "Sair da sala" : "Menu"), h("div", { className: "tcp" }, flam(V.campeao, { cls: "gr" }), h("div", {}, h("h2", {}, `${info(V.campeao).name} é campeão`), h("p", {}, g ? (V.gente.length > 1 || junto || esp ? `Título de ${quemTxt(g)}.` : "O título é seu.") : "O título ficou com um time da máquina."), esp ? "" : bot("Novo campeonato", inicio, "go"))), quadro); if (!esp) { if (!t.visto) { t.visto = 1; guarda(); som("titulo"); } manda(); } return; }
    const meuA = j && doTime(j.a), meuB = j && doTime(j.b), dois = meuA && meuB, troca = j && !meuA;
    const card = j ? h("section", { className: "tpr" }, h("h3", {}, dia[0].fase), h("div", { className: "due" }, flam(troca ? j.b : j.a), h("span", { "aria-hidden": "true" }, "x"), flam(troca ? j.a : j.b)), dois ? h("p", {}, "Dois times de vocês se enfrentam.") : "",
      esp ? h("p", {}, `${dono} começa a partida.`) : [junto || dois ? "" : h("div", { className: "tcf" }, seg("Quem você controla", "mode", O, [["player", "Um jogador"], ["team", "O time todo"]], () => { muda("mode", O.mode); central(); }), O.mode === "player" ? seg("Posição", "role", O, [["setter", "Levantador"], ["outside", "Ponteiro"], ["middle", "Central"], ["opposite", "Oposto"], ["libero", "Líbero"]], () => muda("role", O.role)) : ""), h("div", { className: "tac" }, bot("Jogar", () => partida(j.id, troca), "go", { "data-f": "go" }), bot("Simular este jogo", () => { T.simulaJogo(t, T.jogoDe(t, j.id)); guarda(); central(); }))])
      : h("section", { className: "tpr" }, h("h3", {}, dia[0]?.fase || ""), h("p", {}, V.gente.some((g) => T.vivo({ ...V }, g.id)) ? "Nenhum jogo de vocês nesta rodada." : V.gente.length > 1 ? "Os times de vocês saíram. O campeonato continua." : "Seu time saiu. O campeonato continua."), esp ? h("p", {}, `${dono} avança as rodadas.`) : h("div", { className: "tac" }, bot("Ver a próxima rodada", () => { T.avanca(t); guarda(); central(); }, "go", { "data-f": "go" }), bot("Ir até o campeão", () => { T.avanca(t, true); guarda(); central(); })));
    const ult = V.ultimo != null && V.ultimo !== V.dia ? dias(V.ultimo) : null;
    poe("central", cab(V.nome, "", esp ? larga : volta, esp ? "Sair da sala" : "Guardar e sair"), h("div", { className: "tce" }, h("div", { className: "tla" }, card, h("section", { className: "tro" }, h("h3", {}, j ? "Outros jogos da rodada" : "Jogos da rodada"), h("ul", {}, dia.filter((x) => x.id !== j?.id).map(jogoLinha)), ult ? [h("h3", {}, ult[0].fase), h("ul", {}, ult.map(jogoLinha))] : "")), h("div", { className: "tqu" }, quadro)));
    if (!esp) manda();
  }
  function partida(id, troca) {
    const j = T.jogoDe(t, id), L = troca ? [j.b, j.a] : [j.a, j.b], final = /^Final|^Semi/.test(j.fase), O = opcoes(), dois = L.every((x) => T.eGente(t, x)), junto = t.junto || dois, porTime = {}; for (const [i, x] of L.entries()) for (const q of t.gente.find((g) => g.id === x)?.quem || []) porTime[q] = i;
    fecha(); jogar({ so: !junto, junto, porTime, mode: junto ? "player" : O.mode, role: O.role, hand: "R", help: O.help, form: "5x1", form2: "5x1", len: t.len, level: "0.6", teams: L.map((x) => t.times[x]), evento: `${t.nome || "Campeonato"}, ${j.fase.toLowerCase()}`, arena: `ginásio do ${t.times[j.a].name}`, chegada: final, final: j.fase === "Final" ? `Campeão ${t.tipo === "grupos" ? "do" : "da"} ${t.nome}` : undefined, ginasio: { nivel: final || t.tipo === "liga" ? 2 : 1, cheio: /^Final/.test(j.fase) ? 1 : final ? 0.8 : 0.5, cor: t.times[j.a].kit.color },
      aoFim: (M) => { T.registra(t, j, M.parciais?.length ? M.parciais : [[M.teams[0].score, M.teams[1].score]], troca); guarda(); central(); }, aoSair: () => central() });
  }
  // ---------------------------------------------------------------- outros aparelhos da sala
  const estado = () => (tela === "times" ? { fase: "times", V: { tipo: pedido.tipo, gente } } : { fase: "central", V: T.resumo(t) }), manda = (id) => { const s = sala(); if (!s?.dona || el.hidden || esp || !/times|central|fim/.test(tela)) return; const m = { k: "tor", ...estado() }; if (id == null) s.manda(m); else s.envia(id, m); };
  el.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); esp ? larga() : volta(); } });
  addEventListener("keydown", (e) => { if (el.hidden || (e.target instanceof Node && el.contains(e.target))) return; if (e.key === "Escape") { e.stopImmediatePropagation(); esp ? larga() : volta(); } }, true);
  return {
    get aberto() { return !el.hidden; }, abre: inicio, volta: () => (esp ? larga() : volta()), fecha, manda,
    // a dona recebe o time que alguém escolheu no próprio aparelho, ou o pedido de ver como está
    doOutro(de, nome, m) { if (el.hidden || esp) return; if (m.a === "pega" && tela === "times" && T.CLUBE_PRO[m.id]) escolhe(m.id, nome); else if (m.a === "ver") manda(de); },
    saiu(nome) { if (el.hidden || esp || tela !== "times") return; for (const g of gente) g.quem = g.quem.filter((x) => x !== nome); gente = gente.filter((g) => g.quem.length); times(); },
    // nos outros aparelhos: mostra o que a dona mandou
    daDona(m) { try { const v = m.V; if (!v || !Array.isArray(v.gente) || !UM[v.tipo] || (m.fase !== "times" && !(v.comps?.length && v.times))) return false; if (!v.gente.every((g) => Array.isArray(g.quem) && T.CLUBE_PRO[g.id])) return false; esp = true; V = v; if (m.fase === "times") times(); else central(); return true; } catch (e) { console.warn("campeonato ilegível", e); fecha(); return false; } },
  };
}
