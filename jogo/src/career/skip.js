// Simular até uma data do calendário: treina com o plano da semana, joga as partidas e segue, um passo por vez.
// passo(c, S) devolve "" (continua), "pare" (tem algo na fila que é da pessoa) ou "fim" (chegou).
import * as T from "./season.js"; import * as H from "./story.js"; import * as CO from "./coop.js"; import * as F from "./weekend.js"; import { ATTRS } from "./attributes.js"; import { geralDe } from "./evolve.js"; import { dia, semana } from "./calendar.js"; import { LESAO } from "./injuries.js";
export const ultimoDia = (c) => c.ano.fimDia;
export const podeAte = (c, z) => z > dia(c.data) && z <= c.ano.fimDia;
// parar = { cenas, finais }: o que interrompe o caminho para a pessoa resolver
export function comeca(c, z, parar = {}) {
  if (!podeAte(c, z)) throw new Error("escolha um dia depois de hoje, ainda nesta temporada");
  return { c, ate: z, de: c.data, cenas: parar.cenas !== false, finais: parar.finais !== false, antes: { ...c.atleta.attrs }, geral: geralDe(c.atleta), pontos: c.pontos, dinheiro: c.dinheiro || 0, ult: c.jogos[c.jogos.length - 1], fatos: [] };
}
const final = (j) => /^Final/.test(j.fase);
export const daHistoria = (id) => !!H.CENAS[id]?.choices?.some((o) => o.marca || o.liga != null);
// resposta tranquila: a que mais soma em relações, estado e atributos
const soma = (o) => Object.values(o || {}).reduce((a, b) => a + b, 0), valor = ({ ef = {} }) => soma(ef.rel) + soma(ef.estado) + soma(ef.attr) * 3 + soma(ef.rep) * 2 + (ef.energia || 0) + (ef.moral || 0) - (ef.lesao ? 99 : 0);
function conversa(c, S, id) {
  c.historia.cena = id; for (let v = 0; c.historia.cena !== "CENTRAL"; v++) { const x = H.CENAS[c.historia.cena]; if (!x || v > 30) throw new Error("cena sem saída"); if (S.cenas && daHistoria(x.id)) return "pare"; const f = CO.tomadas(c, "eu", x.id); let i = 0; while (f[i]) i++; if (x.choices) x.choices.forEach((o, k) => { if (!f[k] && valor(o) > valor(x.choices[i])) i = k; }); CO.responde(c, "eu", i); } return "";
}
// o plano da pessoa, mas trocando treino por descanso quando a energia acaba
function semanaSozinha(c) {
  const p = { ...c.ano.plano }; if (c.estado.energia < 45) for (let n = c.estado.energia < 30 ? 2 : 1; n > 0; n--) { const k = p.fisico ? "fisico" : p.tecnico > 1 ? "tecnico" : ""; if (k) { p[k]--; p.descanso++; } }
  if (c.fase !== "profissional" && c.estado.escolar < T.MEDIA + 0.4) { const k = p.social ? "social" : p.video ? "video" : p.tecnico > 1 ? "tecnico" : ""; if (k) { p[k]--; p.estudo++; } }
  T.planeja(c, p, c.ano.foco);
}
function partida(c, S, f) {
  const j = T.jogoDe(c, f.id), pd = T.pedido(c, j); if (pd && pd.resp == null) T.respondePedido(c, j, !pd.sel);
  const e = T.escalacao(c, j), pb = c.fase === "profissional" || e.sel, r = T.funcao(c, j); let x, jogou = false, objs = [];
  if (f.banco) { const P = T.preparaJogo(c, j); x = T.simulaJogo(c, j, P.teams[0], P.teams[1], { ja: f.banco }); jogou = true; }
  else if (e.titular) { x = T.simulaMeu(c, j); jogou = true; objs = T.objetivos(c, "completa", r); }
  else if (e.fora) { const [A, B] = T.semEle(c, j); x = T.simulaJogo(c, j, A, B); }
  else if (pb) { const q = f.frac ?? T.chamada(c, j) ?? -1; x = T.simulaBanco(c, j, q < 0 ? null : q); jogou = x.jogou; }
  else { x = T.bancoComeca(c, j); if (x.empate) { const P = T.preparaJogo(c, j); x = T.simulaJogo(c, j, P.teams[0], P.teams[1], { ja: x.r.s }); jogou = true; } }
  const y = T.encerraJogo(c, j, x.r, x.num, { jogou, objs }); if (y.tatica) S.fatos.push([y.dia, y.tatica]);
}
export function passo(c, S) {
  const A = c.ano, z = dia(c.data); if (z >= S.ate) { if (!A.fila.length) A.fila.push({ tipo: "semana" }); return "fim"; }
  const f = A.fila[0]; if (!f) { T.umDia(c); return ""; }
  const anota = (t) => S.fatos.push([c.data, t]);
  switch (f.tipo) {
    case "semana": A.fila.shift(); S.base ||= { ...A.plano }; A.plano = { ...S.base }; semanaSozinha(c); return "";
    case "cena": { T.resolve(c); return conversa(c, S, f.id); }
    case "jogo": if (S.finais && final(T.jogoDe(c, f.id)) && T.escalacao(c, T.jogoDe(c, f.id)).fora === "") return "pare"; partida(c, S, f); return "";
    case "folga": F.emCasa(c); return "";
    case "prova": { T.resolve(c); const r = T.prova(c); anota(r.passou ? "Passou na prova" : "Ficou de recuperação na prova"); return ""; }
    case "niver": { const q = T.resolve(c), a = c.parceiros.find((p) => p.id === q.par)?.atleta; if (q.par) { if (a) anota(`${a.nome} fez ${a.idade} anos`); return ""; } } anota(`Fez ${c.atleta.idade} anos`); return "";
    case "lesao": if (f.etapa === "escolha" && S.cenas) return "pare"; if (f.etapa === "inicio" && c.lesao) anota(`Lesão: ${LESAO[c.lesao.id].nome.toLowerCase()}, ${c.lesao.total} dias parado`); T.resolve(c); return "";
    case "convoca": if (S.cenas) return "pare"; if (f.ok) anota("Foi chamado para a seleção"); T.resolve(c); return "";
    case "fimComp": { const q = T.comp(c, f.comp); anota(f.lugar === 1 && !(q.passam && q.tipo === "liga") ? `Campeão: ${q.nome}` : q.passam && f.lugar <= q.passam ? `Classificado: ${q.nome}` : `${f.lugar}º lugar: ${q.nome}`); T.resolve(c); return ""; }
    default: return "pare";   // peneira do sub-17 e fim do ano são sempre da pessoa
  }
}
// os jogos do caminho, também os que a pessoa parou para jogar
export const jogosDe = (c, S) => c.jogos.slice(c.jogos.lastIndexOf(S.ult) + 1);
// devolve à semana o plano que a pessoa tinha escolhido
export function encerra(c, S) {
  if (S.base) c.ano.plano = { ...S.base };
  const J = jogosDe(c, S), v = J.filter((j) => j.venceu).length, n = J.filter((j) => j.jogou);
  return { de: S.de, para: c.data, jogos: J, vitorias: v, derrotas: J.length - v, emQuadra: n.length, nota: n.length ? +(n.reduce((s, j) => s + j.nota, 0) / n.length).toFixed(1) : 0, fatos: S.fatos, subiu: ATTRS.filter(([a]) => c.atleta.attrs[a] !== S.antes[a]).map(([a, t]) => [t, S.antes[a], c.atleta.attrs[a]]), geral: [S.geral, geralDe(c.atleta)], pontos: c.pontos - S.pontos, dinheiro: Math.round((c.dinheiro || 0) - S.dinheiro) };
}
// atalhos do calendário: [nome, dia]
export function atalhos(c) {
  const z = dia(c.data), A = c.ano, L = [], poe = (t, d) => { if (d != null && podeAte(c, d) && !L.some((x) => x[1] === d)) L.push([t, d]); };
  poe("Próximo jogo", T.meusJogos(c).find((j) => !j.r && j.dia > z)?.dia); poe("Daqui a 4 semanas", z - semana(z) + 28); if (c.fase !== "profissional") poe("Próxima prova", A.provas.find((p) => p > z)); poe("Férias", A.ferias[0]); poe("Fim do ano", A.fimDia); return L;
}
