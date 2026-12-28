// Partida sem quadra: sorteia ponto a ponto com a chance que o motor de verdade dá para cada diferença de geral.
// K foi medido com tools/calibra_escola.mjs: 27 mil pontos, times de 34 a 53, rede 2,24 m.
import { geral } from "./attributes.js"; import { VAGAS } from "./teams.js"; import { zerada, nota } from "./stats.js";
export const K = 0.0158;
export const forca = (T) => T.players.reduce((s, p, i) => s + geral(p.attrs, VAGAS[i]) + (p.esp?.length || 0) * 0.8, 0) / 7 + (T.moral || 0) * 3 + (T.encaixe || 0);
export const chancePonto = (d) => 1 / (1 + Math.exp(-K * d));
// O sorteio corre em inteiros com sinal: "saiu menos que p" vira uma comparação de inteiros com lim(p). No PS2 conta quebrada é lenta, inteira é rápida.
// a - ~b - 1 é a + b escrito sem o sinal de mais, que lá vira uma chamada de função
const MIN = -2147483648, lim = (p) => (p >= 1 ? 2147483647 : p <= 0 ? MIN : Math.min(2147483647, Math.ceil(p * 4294967296) - 2147483648) | 0);
export function set(r, q, n) {
  const E = r.s, L = lim(q); let a = 0, b = 0, e0 = E[0] | 0, e1 = E[1] | 0, e2 = E[2] | 0, e3 = E[3] | 0;
  while ((a < n && b < n) || (a - b < 2 && b - a < 2)) { const t = (((e0 - ~e1 - 1) | 0) - ~e3 - 1) | 0; e3 = (e3 - -1) | 0; e0 = e1 ^ (e1 >>> 9); e1 = (e2 - ~(e2 << 3) - 1) | 0; e2 = (((e2 << 21) | (e2 >>> 11)) - ~t - 1) | 0; if ((t ^ MIN) < L) a++; else b++; }
  E[0] = e0 >>> 0; E[1] = e1 >>> 0; E[2] = e2 >>> 0; E[3] = e3 >>> 0; return [a, b];
}
// sets: melhor de n (3 ou 5), o último até 15. ja = sets já jogados. Devolve { s, a, b }
export function simula(r, A, B, { sets = 3, pontos = 25, ja = [], ate = 9 } = {}) { const q = chancePonto(forca(A) - forca(B)), s = [...ja], f = (i) => s.filter((x) => x[i] > x[1 - i]).length, pre = (sets + 1) / 2; while (f(0) < pre && f(1) < pre && s.length < ate) s.push(set(r, q, sets > 1 && s.length === sets - 1 ? 15 : pontos)); return { s, a: f(0), b: f(1) }; }
// números de cada atleta coerentes com o placar: ponto de ataque vai para quem ataca mais e melhor
const ATK = { setter: 0.15, outside: 1.25, middle: 0.62, opposite: 1.15, libero: 0 }, BLK = { setter: 0.3, outside: 0.4, middle: 1.1, opposite: 0.6, libero: 0 }, REC = { setter: 0, outside: 1, middle: 0.1, opposite: 0.15, libero: 1.5 }, DIG = { setter: 0.75, outside: 0.95, middle: 0.27, opposite: 1.25, libero: 1.7 };
const SAQ = { setter: 0.9, outside: 1, middle: 0.8, opposite: 1.1, libero: 0 }, L68 = lim(0.68), L74 = lim(0.74), L77 = lim(0.77), L13 = lim(0.13), L18 = lim(0.18), L24 = lim(0.24);
// peso de um atributo (dobra a cada 15 pontos) e chance de cada nota de passe, guardados por valor do atributo
const EXP = new Map(), PASSE = new Map(), peso = (a) => { let x = EXP.get(a); if (x === undefined) EXP.set(a, x = Math.exp((a - 45) / 22)); return x; };
const normal = (x) => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), c = 0.3989422804 * Math.exp(-x * x / 2) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x < 0 ? c : 1 - c; };
const passe = (a) => { let L = PASSE.get(a); if (!L) { const m = 2.35 + (a - 45) / 40; PASSE.set(a, L = [0.5, 1.5, 2.5].map((v) => Math.round(1024 * normal((v - m) / 0.8)) | 0)); } return L; };
export function numeros(r, T, res, lado) {
  const E = r.s; let e0 = E[0] | 0, e1 = E[1] | 0, e2 = E[2] | 0, e3 = E[3] | 0; const nx = () => { const t = (((e0 - ~e1 - 1) | 0) - ~e3 - 1) | 0; e3 = (e3 - -1) | 0; e0 = e1 ^ (e1 >>> 9); e1 = (e2 - ~(e2 << 3) - 1) | 0; e2 = (((e2 << 21) | (e2 >>> 11)) - ~t - 1) | 0; return t ^ MIN; };
  const P = T.players, B = P.map(() => zerada()), faixa = (w, k) => { const W = P.map((p, i) => w[VAGAS[i]] * peso(p.attrs[k]) + 1e-9), t = W.reduce((a, x) => a + x, 0); let s = 0; return W.map((x) => lim((s += x) / t)); }, quem = (L) => { const x = nx(); let i = 0; while (i < 6 && x >= L[i]) i++; return B[i]; };
  const atk = faixa(ATK, "ataque"), blk = faixa(BLK, "bloqueio"), saq = faixa(SAQ, "saque"), rec = faixa(REC, "recepcao"), dig = faixa(DIG, "defesa"), PS = P.map((p) => passe(p.attrs.recepcao)), lev = B[0], outro = B[1];
  let pro = 0, con = 0; for (const s of res.s) { pro = (pro + s[lado]) | 0; con = (con + s[1 - lado]) | 0; } const tudo = (pro + con) | 0;
  for (let i = 0; i < pro; i++) { const x = nx(); if (x < L68) { const b = quem(atk); b.atk++; b.atkPt++; b.pts++; (b === lev ? outro : lev).ast++; } else if (x < L74) { const b = quem(blk); b.blk++; b.pts++; } else if (x < L77) { const b = quem(saq); b.ace++; b.srv++; b.pts++; } }
  for (let i = 0; i < con; i++) { const x = nx(); if (x < L13) { const b = quem(atk); b.atk++; b.atkErr++; } else if (x < L18) { const b = quem(saq); b.srv++; b.srvErr++; } else if (x < L24) { const b = quem(rec); b.rec++; b.recErr++; } }
  // no resto do rali só importa quantos toques de cada tipo houve (sorteio de tudo tentativas com chance p) e de quem foi cada um. Os 10 bits de baixo do mesmo número decidem se a defesa espirrou e a nota do passe
  const u = () => ((nx() >>> 1) + 1) / 2147483649, vezes = (p, z) => Math.max(0, Math.min(tudo, Math.round(tudo * p + Math.sqrt(tudo * p * (1 - p)) * z))) | 0, r1 = Math.sqrt(-2 * Math.log(u())), a1 = 2 * Math.PI * u(), r2 = Math.sqrt(-2 * Math.log(u())), a2 = 2 * Math.PI * u();
  for (let n = vezes(0.45, r1 * Math.cos(a1)); n; n--) { const x = nx(); let k = 0; while (k < 6 && x >= rec[k]) k++; const b = B[k], Q = PS[k], y = x & 1023; b.rec++; if (y >= Q[2]) b.recQ = (b.recQ - -3) | 0; else if (y >= Q[1]) b.recQ = (b.recQ - -2) | 0; else if (y >= Q[0]) b.recQ++; }
  for (let n = (tudo - -vezes(0.3, r1 * Math.sin(a1))) | 0; n; n--) { const x = nx(); let k = 0; while (k < 6 && x >= dig[k]) k++; const b = B[k]; b.dig++; if ((x & 1023) < 102) b.digErr++; }
  for (let n = vezes(0.85, r2 * Math.cos(a2)); n; n--) quem(atk).atk++; for (let n = vezes(0.4, r2 * Math.sin(a2)); n; n--) quem(saq).srv++; lev.set = tudo;
  E[0] = e0 >>> 0; E[1] = e1 >>> 0; E[2] = e2 >>> 0; E[3] = e3 >>> 0;
  return P.map((p, i) => { const b = B[i]; b.set = Math.max(b.set, b.ast); return { id: p.id, name: p.name, num: p.number, role: VAGAS[i], team: lado, ...b, nota: nota(b, VAGAS[i], res.s.length) }; });
}
