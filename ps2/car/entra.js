// Entrada da carreira no PS2: junta as telas do PC (carreira.js e companhia) com o navegador mínimo, o palco 3D e o cartão de memória.
// Só passam números inteiros e texto entre este lado (double) e o do jogo (float de 32 bits).
import * as D from "./dom.js"; import { criarCarreira } from "../../jogo/src/ui/carreira.js"; import { criarPalco, roupa } from "./palco.js"; import { liga, cartao } from "./cartao.js"; import { uniformes, VAGAS } from "../../jogo/src/career/teams.js";
const RESERVA = ["setter", "outside", "middle", "opposite", "libero"], numero = (h) => parseInt(String(h).slice(1, 7), 16);
// cada atleta sai daqui com a roupa pronta (l) e cada time com a cor do placar
function vestidos(q) {
  if (q.lazer) return q.teams.map((T) => ({ ...T, players: T.players.map((p) => ({ ...p, l: roupa({ ...p.kit, number: p.num, role: "outside", praia: true, semCamisa: p.semCamisa, skin: p.skin, hair: p.hair, hairStyle: p.hairStyle, build: { h: p.h, w: p.w }, lefty: p.lefty }) })) }));
  const U = uniformes(q.teams); return q.teams.map((T, i) => { const v = (p, base) => ({ ...p, l: roupa({ ...U[i][base === "libero" ? "libero" : "kit"], number: p.number, role: base, skin: p.skin, hair: p.hair, hairStyle: p.hairStyle, build: { h: p.h || 1, w: p.w || 1 } }) }); return { ...T, cor: numero(U[i].kit.color), players: T.players.map((p, k) => v(p, VAGAS[k])), banco: (T.banco || []).map((p, k) => v(p, RESERVA[k])) }; });
}
const el = (t, c, ...k) => { const e = new D.El(t); e.className = c; e.append(...k); return e; };
globalThis.PS2carreira = function (o) {   // o = { desenho, alto, palco, jogar(ops), sair(), som(nome), disco, salvando(texto) }
  D.liga({ ...o.desenho, som: (n) => o.som(n) }, o.alto); liga(o.disco, o.salvando); const palco = criarPalco(o.palco); D.aoGirar((g) => palco.girar(g / 1000));
  const grava = (diz) => { const ok = cartao().grava(); if (!ok || diz) D.avisa(ok ? "Carreira salva." : "Não consegui salvar. Confira o cartão de memória."); return ok; };
  const C = criarCarreira({ palco, touch: false, jogar: (q) => { grava(); o.jogar({ ...q, teams: vestidos(q), sabe: q.sabe && [...q.sabe], sorte: () => Math.floor(q.random() * 16777216), aoFim: (t) => { const M = JSON.parse(t); M.desempenho = () => M.des; q.aoFim(M); }, aoSair: () => q.aoSair() }); }, sair: () => { grava(); o.sair(); }, som: (n) => o.som(typeof n === "string" ? n : "escolhe"), pronto: true }); D.poeSalvar(() => { grava(true); });
  // painel do técnico: tempo e trocas. j = { nome, txt, tempo: { t, ok }, L: [{ t, b, ok, k }] }; faz(ação) devolve o j novo
  const banco = (j, faz, fim) => { const monta = (t) => { const b = JSON.parse(t), bt = (s, ok, a, c = "b") => { const e = el("button", c, s); e.disabled = !ok; e.addEventListener("click", () => monta(faz(a))); return e; }, volta = el("button", "b forte", "Voltar ao jogo"), p = el("div", "pn", el("h2", "", b.nome), el("p", "sub", b.txt), el("div", "acoes", bt(b.tempo.t, b.tempo.ok, "tempo"), volta), ...b.L.map((x) => el("div", "tro", el("span", "", x.t), bt(x.b, x.ok, x.k)))); p.fecha = () => { D.poeExtra(null); fim(); }; volta.addEventListener("click", p.fecha); D.poeExtra(p); }; monta(j); };
  return { C, D, roupa, grava, banco, passo: (...a) => D.passo(...a), desenha: () => { D.desenha(); cartao().quadro(); } };
};
