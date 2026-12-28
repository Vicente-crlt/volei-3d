// Competições: pontos corridos ("liga", também usada como grupo) e mata-mata ("mata", com fases de 1 ou 3 jogos).
// jogo = { id, comp, fase, dia, a, b, r } ; r = { s: [[25,20], ...], a: sets de a, b: sets de b }
export const novaLiga = (id, nome, times, dias, extra = {}) => { const jogos = [], T = [...times], n = T.length; for (let k = 0; k < dias.length; k++) { const rod = k % (n - 1), volta = k >= n - 1, L = [T[0], ...T.slice(1).map((_, i) => T[1 + ((i + rod) % (n - 1))])]; for (let i = 0; i < n / 2; i++) { let [a, b] = [L[i], L[n - 1 - i]]; if ((rod + (i ? 1 : 0)) % 2 !== (volta ? 1 : 0)) [a, b] = [b, a]; jogos.push({ id: `${id}-${k}-${i}`, comp: id, fase: `${k + 1}ª rodada`, dia: dias[k], a, b, r: null }); } } return { id, nome, tipo: "liga", times: T, jogos, campeao: null, art: {}, ...extra }; };
// times na ordem de força da chave: 1º x último, e assim por diante. fases = [{ nome, dias: [..] }], uma melhor de 3 tem três dias
export function novaMata(id, nome, times, fases, extra = {}) { const c = { id, nome, tipo: "mata", times: [...times], fases, etapa: 0, vivos: [...times], jogos: [], campeao: null, art: {}, ...extra }; monta(c); return c; }
function monta(c) { const f = c.fases[c.etapa], v = c.vivos; for (let i = 0; i < v.length / 2; i++) for (let k = 0; k < (f.dias.length === 3 ? 2 : 1); k++) c.jogos.push({ id: `${c.id}-${c.etapa}-${i}-${k}`, comp: c.id, fase: f.nome + (f.dias.length === 3 ? `, jogo ${k + 1}` : ""), dia: f.dias[k], a: k % 2 ? v[v.length - 1 - i] : v[i], b: k % 2 ? v[i] : v[v.length - 1 - i], r: null, par: i, et: c.etapa }); }
export const vence = (j) => (j.r.a > j.r.b ? j.a : j.b);
// pontos na tabela: vitória sem dar set (ou 3 a 1) vale 3; no set decisivo, 2 para quem vence e 1 para quem perde
export const pontosDe = (g, p) => { const m = Math.max(g, p), dec = g + p === 2 * m - 1 && m > 1; return g > p ? (dec ? 2 : 3) : dec ? 1 : 0; };
export function tabela(c) {
  const T = Object.fromEntries(c.times.map((t) => [t, { id: t, j: 0, v: 0, d: 0, p: 0, sg: 0, sp: 0, pg: 0, pp: 0 }]));
  for (const j of c.jogos) if (j.r) for (const [t, g, p, i] of [[T[j.a], j.r.a, j.r.b, 0], [T[j.b], j.r.b, j.r.a, 1]]) { t.j++; g > p ? t.v++ : t.d++; t.p += pontosDe(g, p); t.sg += g; t.sp += p; for (const s of j.r.s) { t.pg += s[i]; t.pp += s[1 - i]; } }
  const raz = (a, b) => (b ? a / b : a ? 1e6 : 0), direto = (x, y) => { let s = 0; for (const j of c.jogos) if (j.r && ((j.a === x.id && j.b === y.id) || (j.a === y.id && j.b === x.id))) s += vence(j) === x.id ? -1 : 1; return s; };
  return Object.values(T).sort((x, y) => y.v - x.v || y.p - x.p || raz(y.sg, y.sp) - raz(x.sg, x.sp) || raz(y.pg, y.pp) - raz(x.pg, x.pp) || direto(x, y) || c.times.indexOf(x.id) - c.times.indexOf(y.id));
}
// anda com a competição depois dos resultados. Devolve true quando ela acaba agora
export function anda(c) {
  if (c.campeao) return false; if (c.tipo === "liga") { if (c.jogos.some((j) => !j.r)) return false; c.final = tabela(c).map((x) => x.id); c.campeao = c.final[0]; return true; }
  for (;;) {
    const f = c.fases[c.etapa], n = c.vivos.length / 2, venc = []; let falta = false;
    for (let i = 0; i < n; i++) { const J = c.jogos.filter((j) => j.et === c.etapa && j.par === i), pre = f.dias.length === 3 ? 2 : 1, V = {}; for (const j of J) if (j.r) V[vence(j)] = (V[vence(j)] || 0) + 1; const w = Object.keys(V).find((t) => V[t] >= pre); if (w) { venc.push(w); continue; } falta = true; if (J.every((j) => j.r) && pre === 2) c.jogos.push({ id: `${c.id}-${c.etapa}-${i}-2`, comp: c.id, fase: f.nome + ", jogo 3", dia: f.dias[2], a: J[0].a, b: J[0].b, r: null, par: i, et: c.etapa }); }
    if (falta) return false; const perd = c.vivos.filter((t) => !venc.includes(t)); c.final = [...perd, ...(c.final || [])]; if (n === 1) { c.final = [venc[0], ...c.final]; c.campeao = venc[0]; return true; } c.vivos = venc; c.etapa++; monta(c);
  }
}
