// Copa, liga e torneio com grupos fora da carreira. Só regras: sorteio dos times, rodadas, resultados e campeão. As telas estão em ui/torneio.js.
// t = { v, tipo, nome, semente, len, sets, pontos, ids, times: { id: time }, gente: [{ id: time, quem: [nome do aparelho; "" = este] }], comps, dia, junto, campeao }
import { Rng } from "./career/rng.js"; import { PRO, CLUBE_PRO, SERIES } from "./career/data/clubs_pro.js"; import { geraTime } from "./career/teams.js"; import { nomes } from "./career/start.js"; import { novaLiga, novaMata, anda, tabela, vence } from "./career/competitions.js"; import { simula } from "./career/quicksim.js";
export const TIPOS = {
  copa: { nome: "Copa", txt: "Perdeu, está fora. Quem vence todas leva a taça.", tam: [["8", "8 times"], ["16", "16 times"]] },
  liga: { nome: "Liga", txt: "Todos contra todos. Quem soma mais vitórias é campeão.", tam: [["6", "6 times"], ["8", "8 times"], ["10", "10 times"]] },
  grupos: { nome: "Torneio", txt: "Dois grupos de quatro. Os dois melhores de cada um vão para a semifinal.", tam: [["8", "8 times"]] },
};
export const NIVEIS = [["-9", "Fácil"], ["0", "Médio"], ["8", "Difícil"]], CLUBES = [...PRO].sort((a, b) => Object.keys(SERIES).indexOf(a.serie) - Object.keys(SERIES).indexOf(b.serie) || b.nivel - a.nivel);
const FASES = { 16: ["Oitavas de final", "Quartas de final", "Semifinal", "Final"], 8: ["Quartas de final", "Semifinal", "Final"], 4: ["Semifinal", "Final"] }, fases = (n, dia) => FASES[n].map((nome, i) => ({ nome, dias: [dia + i] }));
export const mata = (t) => t.comps.find((c) => c.tipo === "mata"), eGente = (t, id) => t.gente.some((g) => g.id === id);
// gente = times escolhidos por pessoas. O resto é sorteado entre clubes de força parecida com a deles
export function novo({ tipo, tam, volta = false, len = "15x1", nivel = 0, gente, junto = false, semente }) {
  const T = TIPOS[tipo], n = +tam; if (!T || !T.tam.some((x) => +x[0] === n)) throw new Error("tamanho"); const g = gente.filter((x) => CLUBE_PRO[x.id]); if (!g.length || g.length > n || new Set(g.map((x) => x.id)).size !== g.length) throw new Error("times");
  const r = new Rng(semente), media = g.reduce((s, x) => s + CLUBE_PRO[x.id].nivel, 0) / g.length, outros = r.shuffle(PRO.filter((c) => !g.some((x) => x.id === c.id)).sort((a, b) => Math.abs(a.nivel - media) - Math.abs(b.nivel - media)).slice(0, Math.max(n + 4, 14))).slice(0, n - g.length).map((c) => c.id), meus = r.shuffle(g.map((x) => x.id));
  const nm = nomes(r), times = Object.fromEntries([...meus, ...outros].map((id) => { const c = CLUBE_PRO[id], f = Math.round(Math.min(94, c.nivel + (meus.includes(id) ? 0 : +nivel))); return [id, { ...geraTime(r, f, { id, name: c.name, short: c.mascote, kit: { ...c.kit }, moral: 0 }, nm), nivel: f }]; }));
  const [pontos, sets] = len.split("x").map(Number), t = { v: 1, tipo, nome: T.nome, semente: String(semente), len, pontos, sets, ids: [...meus, ...outros], times, gente: g.map((x) => ({ id: x.id, quem: [...x.quem] })), junto, dia: 0, campeao: null, comps: [] };
  // na chave, o 1º da lista pega o último, o 2º o penúltimo: times de pessoas no começo da lista só se cruzam mais para a frente
  if (tipo === "copa") t.comps.push(novaMata("copa", "Copa", t.ids, fases(n, 0)));
  else if (tipo === "liga") t.comps.push(novaLiga("liga", "Liga", r.shuffle(t.ids), Array.from({ length: (n - 1) * (volta ? 2 : 1) }, (_, i) => i)));
  else { const G = [[], []]; t.ids.forEach((id, i) => G[i % 2].push(id)); G.forEach((L, i) => t.comps.push(novaLiga("g" + i, "Grupo " + "AB"[i], r.shuffle(L), [0, 1, 2], { passam: 2 }))); }
  return t;
}
export const jogosDoDia = (t, dia = t.dia) => t.comps.flatMap((c) => c.jogos.filter((j) => j.dia === dia)), jogoDe = (t, id) => t.comps.flatMap((c) => c.jogos).find((j) => j.id === id);
export const proximo = (t) => (t.campeao ? null : jogosDoDia(t).find((j) => !j.r && (eGente(t, j.a) || eGente(t, j.b))) || null);
export const vivo = (t, id) => { const m = mata(t); if (m) return m.campeao ? m.campeao === id : m.vivos.includes(id); return !t.campeao || t.campeao === id; };
export const nomeDia = (t, dia = t.dia) => jogosDoDia(t, dia)[0]?.fase || "";
const simulaUm = (t, j) => { j.r = simula(new Rng(`${t.semente}/${j.id}`), t.times[j.a], t.times[j.b], { sets: t.sets, pontos: t.pontos }); };
// resultado de quadra: s na ordem dos dois times que jogaram; trocado = o time da esquerda era o "b" do jogo
export function registra(t, j, s, trocado = false) { if (j.r) return; const S = s.map(([a, b]) => (trocado ? [b, a] : [a, b])); j.r = { s: S, a: S.filter((x) => x[0] > x[1]).length, b: S.filter((x) => x[1] > x[0]).length }; segue(t); }
export function simulaJogo(t, j) { if (j.r) return; simulaUm(t, j); segue(t); }
// quando não falta jogo de gente no dia, os outros jogos acontecem e o dia vira
export function segue(t) {
  if (t.campeao || proximo(t)) return; for (const j of jogosDoDia(t)) if (!j.r) simulaUm(t, j); for (const c of t.comps) anda(c);
  if (t.tipo === "grupos" && t.comps.length === 2 && t.comps.every((c) => c.campeao)) { const [A, B] = t.comps.map((c) => c.final); t.comps.push(novaMata("mata", "Mata-mata", [A[0], B[0], A[1], B[1]], fases(4, 3))); }
  const u = t.comps[t.comps.length - 1]; t.ultimo = t.dia; if (u.campeao && (t.tipo !== "grupos" || t.comps.length === 3)) { t.campeao = u.campeao; return; } t.dia++;
}
// ninguém mais joga: vai rodada por rodada até alguém ter jogo ou sair o campeão
export function avanca(t, tudo = false) { do segue(t); while (tudo && !t.campeao && !proximo(t)); }
export const valido = (t) => { try { return t?.v === 1 && !!TIPOS[t.tipo] && t.ids.length >= 6 && t.ids.every((id) => t.times[id].players.length === 7 && CLUBE_PRO[id]) && t.comps.length > 0 && t.gente.length > 0 && (!!t.campeao || jogosDoDia(t).length > 0); } catch { return false; } };
// o que a tela mostra, sem os atletas: é também o que vai para os outros aparelhos da sala
export const resumo = (t) => ({ tipo: t.tipo, nome: t.nome, dia: t.dia, ultimo: t.ultimo ?? null, campeao: t.campeao, gente: t.gente, times: Object.fromEntries(t.ids.map((id) => [id, { name: t.times[id].name, nivel: t.times[id].nivel, kit: t.times[id].kit }])), comps: t.comps.map((c) => ({ id: c.id, nome: c.nome, tipo: c.tipo, times: c.times, passam: c.passam, fases: c.fases, vivos: c.vivos, campeao: c.campeao, jogos: c.jogos })), prox: proximo(t)?.id || null });
export { tabela, vence, CLUBE_PRO, SERIES };
