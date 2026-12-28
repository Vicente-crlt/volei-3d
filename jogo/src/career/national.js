// Seleção: convocação (pré-lista, corte e lista final), elencos dos 24 países e os torneios, da sub-19 ao Mundial.
import { Rng } from "./rng.js"; import { sorteia, muda } from "./state.js"; import { geral, limita } from "./attributes.js"; import { VAGAS } from "./teams.js"; import { relativa } from "./stats.js"; import { geralDe } from "./evolve.js"; import { parado } from "./injuries.js";
import { partes } from "./calendar.js"; import { novaLiga, novaMata } from "./competitions.js"; import { PAISES, PAIS, ESTILO, NOSSA } from "./data/countries.js"; import { liberoDe, reservaDe, vaga } from "./start.js"; import { timeAdulto, BANCO, ehPro, fama } from "./pro.js";
export const MARCAS_SEL = ["foi_selecao", "foi_base_sel", "ficou_fora_sel", "recusou_sel", "campeao_mundial", "final_mundial", "jogou_mundial", "ouro_jogos"];
const marca = (c, m) => { if (!c.historia.marcas.includes(m)) c.historia.marcas.push(m); }, S = (c, w, d = 5) => c.ano.ini + w * 7 + d, anoDe = (c) => partes(c.ano.ini).y;
// torneio principal do ano: Mundial de 4 em 4 anos, Jogos Mundiais no meio do ciclo, continental nos anos ímpares
export const grande = (ano) => (ano % 4 === 2 ? "mundial" : ano % 4 === 0 ? "jogos" : "continental");
export const GRANDE = { mundial: ["sm", "Campeonato Mundial"], jogos: ["sj", "Jogos Mundiais"], continental: ["sc", "Copa das Nações do Continente"], liga: ["sl", "Liga das Seleções"] };
const uniforme = (p) => ({ kit: p.kit, kit2: reservaDe(p.kit), libero: { ...liberoDe(p.kit), escudo: "nenhum" } });
// ------------------------------------------------ elencos
function timeDe(c, p, queda = 0, sub = "") {
  const r = new Rng(`${c.semente}:sel${sub}:${p.id}:${sub ? c.temporada : Math.floor((anoDe(c) + 1) / 4)}`), T = timeAdulto({ id: p.id, name: p.name, mascote: p.name.slice(0, 3), ...uniforme(p) }, r, p.nivel - queda + r.gauss(0, 1), { fora: p.id === NOSSA ? null : p.cont, queda: 3 });
  for (const q of [...T.players, ...T.banco]) for (const [k, x] of Object.entries(ESTILO[p.estilo].muda)) q.attrs[k] = limita(q.attrs[k] + x); return T;
}
// todo atleta daqui, por posição, com a nota que o técnico da seleção dá
const VAGA_PRE = { setter: 4, outside: 7, middle: 6, opposite: 4, libero: 3 }, VAGA_FIM = { setter: 2, outside: 3, middle: 3, opposite: 2, libero: 2 }, TITULAR = { setter: 1, outside: 2, middle: 2, opposite: 1, libero: 1 };
export function convocaveis(c, role) {
  const fora = new Set(c.series.E), L = []; for (const t of [c.time, ...Object.values(c.times)]) for (const [P, R] of [[t.players, VAGAS], [t.banco, BANCO]]) P.forEach((p, i) => { if (R[i] === role && (!fora.has(t.id) || p.id === "rival")) L.push({ p, clube: t.name, nota: geral(p.attrs, role) + (p.id === "rival" ? 2 : 0) }); }); return L.sort((a, b) => b.nota - a.nota || (a.p.id < b.p.id ? -1 : 1));
}
export function minhaNota(c) { const n = c.ano.num, m = n.j >= 5 ? (relativa(n.nota / n.j, c.atleta.role) - 6.6) * 1.8 : -1; return +(geralDe(c.atleta) + (c.estado.forma - 50) * 0.05 + Math.max(-3, Math.min(3, (c.rep.nacional - 40) * 0.06)) + Math.max(-2, Math.min(2.5, m))).toFixed(1); }
export function lugar(c) { const role = c.atleta.role, L = convocaveis(c, role), n = minhaNota(c); return { nota: n, lugar: L.filter((x) => x.nota > n).length + 1, pre: VAGA_PRE[role], fim: VAGA_FIM[role], corte: L[VAGA_FIM[role] - 1].nota, lista: L.slice(0, VAGA_PRE[role]).map((x) => ({ nome: x.p.name, clube: x.clube, nota: Math.round(x.nota), id: x.p.id })) }; }
// os doze: os melhores de cada posição. O Vítor sempre está entre os titulares: é ele que divide a camisa (ou briga por ela) com a pessoa
function nossoTime(c) {
  const p = PAIS[NOSSA], T = { id: p.id, name: p.name, short: "PAR", ...uniforme(p), moral: 0, players: [], banco: [] }, por = {}; for (const role of BANCO) { const L = convocaveis(c, role), v = L.findIndex((x) => x.p.id === "rival"); if (v > 0) L.unshift(...L.splice(v, 1)); por[role] = L.map((x) => ({ ...structuredClone(x.p), idade: x.p.idade })); }
  // nas posições com duas vagas, a primeira cadeira é a do segundo melhor: é essa que a pessoa disputa
  const ordem = { setter: [0], outside: [1, 0], middle: [1, 0], opposite: [0], libero: [0] }, vez = {}; T.players = VAGAS.map((role) => por[role][ordem[role][(vez[role] = (vez[role] ?? -1) + 1)]]); T.banco = BANCO.map((role) => por[role][TITULAR[role]]);
  const us = new Set(); for (const q of [...T.players, ...T.banco]) { while (us.has(q.number)) q.number = (q.number % 20) + 1; us.add(q.number); } const nm = new Map(); for (const q of [...T.players, ...T.banco]) { const n = nm.get(q.name) || 0; nm.set(q.name, n + 1); if (n) q.name = `${q.name} ${"BCDE"[n - 1]}.`; } return T;
}
export const nossa = (c) => c.sel?.times[NOSSA] || null, naSelecao = (c) => !!c.sel?.dentro;
// ------------------------------------------------ convocação. Dias: pré-lista (semana 26), lista da Liga (27) e lista do torneio do ano (32)
export const DATAS = { pre: [26, 2], lista: [27, 3], volta: [32, 0], lista2: [32, 1], fim: [37, 0] };
export function agendaSel(c, z) {
  if (!ehPro(c)) return null; for (const [k, [w, d]] of Object.entries(DATAS)) if (z === S(c, w, d)) return k; return null;
}
const montaTimes = (c) => { c.sel ||= { times: {}, dentro: false, pre: false, recusou: false, foi: [] }; if (!nossa(c)) for (const p of PAISES) c.sel.times[p.id] = p.id === NOSSA ? nossoTime(c) : timeDe(c, p); };
// devolve o item da fila para a tela, ou null
export function etapa(c, k) {
  if (k === "pre") { montaTimes(c); const L = lugar(c); c.sel.pre = L.lugar <= L.pre && !parado(c); return { tipo: "convoca", etapa: "pre", ok: c.sel.pre, lugar: L.lugar, dor: parado(c) }; }
  if (k === "volta" || k === "fim") { c.sel.dentro = false; return null; }
  const g = k === "lista" ? "liga" : grande(anoDe(c)), L = lugar(c), dor = parado(c) && c.lesao.falta > 12, ok = !c.sel.recusou && !dor && (k === "lista" ? c.sel.pre : true) && L.lugar <= L.fim; c.sel.times[NOSSA] = nossoTime(c); c.sel.dentro = ok; torneio(c, g, ok);
  if (ok) { marca(c, "foi_selecao"); c.sel.foi.push(g); c.trofeus.push({ t: "conv", n: GRANDE[g][1], y: anoDe(c) }); fama(c, 4, "sel"); muda(c, "moral", 12, "Convocado para a seleção"); } else if (!c.sel.recusou && (c.sel.pre || L.lugar <= L.pre)) { marca(c, "ficou_fora_sel"); muda(c, "moral", -6, "Ficou fora da lista"); }
  return c.sel.recusou ? null : { tipo: "convoca", etapa: k, ok, lugar: L.lugar, torneio: g, dor };
}
export function recusa(c) { c.sel.recusou = true; c.sel.dentro = false; marca(c, "recusou_sel"); fama(c, -3, "sel"); muda(c, "energia", 15, "Férias de verdade"); c.ano.fila = c.ano.fila.filter((f) => !(f.tipo === "cena" && f.sel)); }
// ------------------------------------------------ torneios
const mistura = (c, L, n) => sorteia(c, (r) => { const G = Array.from({ length: n }, () => []); for (let i = 0; i < L.length; i += n) r.shuffle(L.slice(i, i + n)).forEach((id, k) => G[k].push(id)); return G; });
const forte = (L) => [...L].sort((a, b) => b.nivel - a.nivel).map((p) => p.id);
function torneio(c, g, eu) {
  const [id, nome] = GRANDE[g], add = (x) => c.ano.comps.push({ ...x, eu }), T = forte(PAISES), grupos = (L, n, dias, passam, peso) => mistura(c, L, n).forEach((G, i) => add(novaLiga(`${id}g${i}`, `${nome}, grupo ${i + 1}`, G, dias, { peso, passam })));
  if (g === "liga") grupos(T.slice(0, 12), 2, [S(c, 28), S(c, 29, 2), S(c, 29), S(c, 30, 2), S(c, 30)], 2, 6); else if (g === "continental") grupos(forte(PAISES.filter((p) => !p.cont)), 2, [S(c, 33, 3), S(c, 33), S(c, 34, 3)], 2, 8); else if (g === "jogos") grupos(T.slice(0, 12), 2, [S(c, 33, 2), S(c, 33), S(c, 34, 1), S(c, 34, 3), S(c, 34)], 4, 10); else grupos(T, 4, [S(c, 33, 2), S(c, 33), S(c, 34, 1), S(c, 34, 3), S(c, 34)], 4, 10);
}
export function encadeiaSel(c) {
  for (const [g, [id, nome]] of Object.entries(GRANDE)) { const G = c.ano.comps.filter((k) => k.id.startsWith(id + "g")); if (!G.length || G.some((k) => !k.campeao) || c.ano.comps.some((k) => k.id === id + "f")) continue; const F = G.map((k) => k.final), f = (n, w, d = 5) => ({ nome: n, dias: [S(c, w, d)] }), eu = G[0].eu, add = (T, fs, peso) => c.ano.comps.push({ ...novaMata(id + "f", `${nome}, fase final`, T, fs, { peso }), eu });
    if (g === "liga") add([F[0][0], F[1][0], F[0][1], F[1][1]], [f("Semifinal", 31), f("Final", 31, 6)], 8); else if (g === "continental") add([F[0][0], F[1][0], F[0][1], F[1][1]], [f("Semifinal", 34), f("Final", 34, 6)], 10);
    else if (g === "jogos") add([F[0][0], F[1][0], F[0][1], F[1][1], F[1][2], F[0][2], F[1][3], F[0][3]], [f("Quartas de final", 35, 2), f("Semifinal", 35), f("Final", 36)], 12); else add([...F.map((x) => x[0]), ...F.map((x) => x[1]), F[1][2], F[0][2], F[3][2], F[2][2], F[3][3], F[2][3], F[1][3], F[0][3]], [f("Oitavas de final", 35, 1), f("Quartas de final", 35, 3), f("Semifinal", 36, 3), f("Final", 36)], 12);
  }
  for (const id of ["s19", "s21"]) { const G = c.ano.comps.filter((k) => k.id.startsWith(id + "g")); if (!G.length || G.some((k) => !k.campeao) || c.ano.comps.some((k) => k.id === id + "f")) continue; const F = G.map((k) => k.final); c.ano.comps.push({ ...novaMata(id + "f", `Mundial Sub-${id.slice(1)}, fase final`, [F[0][0], F[1][0], F[0][1], F[1][1]], [{ nome: "Semifinal", dias: [S(c, 22, 5)] }, { nome: "Final", dias: [S(c, 22, 6)] }], { peso: 8 }), eu: G[0].eu }); }
}
// ------------------------------------------------ seleção de base: Sub-19 no quinto ano, Sub-21 no sexto, dentro das férias
const NIVEL_SUB = { 5: ["s19", "Mundial Sub-19", 66], 6: ["s21", "Mundial Sub-21", 71] };
export const diaSub = (c, z) => c.fase === "base" && c.temporada in NIVEL_SUB && z === S(c, 20, 1);
export function convocaSub(c) {
  const [id, nome, alvo] = NIVEL_SUB[c.temporada], P = forte(PAISES).slice(0, 8), T = {}, role = c.atleta.role, v = vaga(role), iv = { outside: 4, middle: 5 }[role] ?? v; for (const q of P) T[q] = timeDe(c, PAIS[q], PAIS[NOSSA].nivel - alvo, id);
  const N = T[NOSSA], vit = [c.time, ...Object.values(c.times)].flatMap((t) => t.players).find((p) => p.id === "rival"); if (vit) { const n = N.players[iv].number; N.players[iv] = { ...structuredClone(vit), number: n, idade: c.atleta.idade }; }
  const g = geralDe(c.atleta) + (c.estado.forma - 50) * 0.05 + (c.historia.marcas.includes("sub17_passou") ? 1 : 0), con = geral(N.players[v].attrs, role), dor = parado(c), ok = !dor && g >= alvo - 2; c.sel = { times: T, dentro: ok, pre: ok, recusou: false, foi: ok ? [id] : [] };
  mistura(c, P, 2).forEach((G, i) => c.ano.comps.push({ ...novaLiga(`${id}g${i}`, `${nome}, grupo ${i + 1}`, G, [S(c, 21, 3), S(c, 21, 5), S(c, 22, 2)], { peso: 6, passam: 2 }), eu: ok })); if (ok) { marca(c, "foi_base_sel"); fama(c, 4, "sel"); c.trofeus.push({ t: "conv", n: nome, y: anoDe(c) }); muda(c, "moral", 12, "Convocado para a seleção"); } void con;
  return { tipo: "convoca", etapa: "sub", ok, torneio: id, nome, falta: Math.max(0, Math.ceil(alvo - 2 - g)), dor };
}
// escalação na seleção: não há confiança acumulada, vale o momento
export function escalaSel(c) { const role = c.atleta.role, con = nossa(c).players[vaga(role)], g = ehPro(c) ? minhaNota(c) : geralDe(c.atleta) + (c.estado.forma - 50) * 0.06, n = geral(con.attrs, role); return { titular: g >= n - 1, falta: Math.max(0, Math.ceil(n - 1 - g)), concorrente: con.name, geral: n }; }
// fim de torneio: marcas que a história cita
export function fechaSel(c, k, lugar) { if (k.id === "smf") { marca(c, "jogou_mundial"); if (lugar === 0) marca(c, "campeao_mundial"); else if (lugar === 1) marca(c, "final_mundial"); } if (k.id === "smg0" || k.id.startsWith("smg")) marca(c, "jogou_mundial"); if (k.id === "sjf" && lugar === 0) marca(c, "ouro_jogos"); fama(c, lugar === 0 && /f$/.test(k.id) ? 14 : lugar < 4 && /f$/.test(k.id) ? 6 : 2, "sel"); }
