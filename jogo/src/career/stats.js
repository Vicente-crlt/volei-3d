// Súmula do atleta (o que o motor anota em p.box) e nota de 0 a 10.
import { BOX } from "../match.js";
let ZERO = null; export const zerada = () => ({ ...(ZERO ||= Object.fromEntries(BOX.map((k) => [k, 0]))) });
export const soma = (a, b) => { for (const k of BOX) a[k] = (a[k] || 0) + (b[k] || 0); return a; };
export const sumula = (M) => M.players.map((p) => ({ id: p.id, name: p.name, num: p.num, role: p.base, team: p.T.i, ...p.box, nota: nota(p.box, p.base, Math.max(1, M.setNo)) })).concat(M.teams.flatMap((T) => (T.banco || []).filter((p) => !/-r\d$/.test(p.id) && p.jogou).map((p) => ({ id: p.id, name: p.name, num: p.num, role: p.base, team: T.i, ...p.box, nota: nota(p.box, p.base, Math.max(1, M.setNo)) }))));
// Começa em 6. Cada fundamento é comparado com o esperado e pesa conforme a posição: levantador e líbero chegam a 9 sem pontuar
const PESO = { setter: { set: 1, rec: 0, dig: 0.7, atk: 0.6 }, libero: { set: 0.3, rec: 1.5, dig: 1.5, atk: 0 }, outside: { set: 0.2, rec: 0.8, dig: 0.6, atk: 1 }, middle: { set: 0.2, rec: 0.3, dig: 0.4, atk: 1 }, opposite: { set: 0.2, rec: 0.3, dig: 0.5, atk: 1 } };
// nota comparada com a média da posição (medida no motor e na simulação): 6,9 é um jogo normal para qualquer um
const MEDIA_POS = { setter: 8.2, outside: 7.3, middle: 6.6, opposite: 6.9, libero: 8.5 };
export const relativa = (n, role) => 6.9 + n - MEDIA_POS[role];
export function nota(b, role, sets = 1) {   // sets jogados: partida longa junta mais números, então cada um pesa menos
  const w = PESO[role]; let v = 0;
  v += w.atk * (b.atkPt * 0.3 - b.atkErr * 0.32 - (b.atk - b.atkPt - b.atkErr) * 0.05);
  v += b.ace * 0.42 + b.blk * 0.4 - b.srvErr * 0.2;
  v += w.rec * ((b.recQ - b.rec * 1.85) * 0.17 - b.recErr * 0.28);
  v += w.dig * ((b.dig - b.digErr) * 0.05 - b.digErr * 0.13);
  v += w.set * (b.ast * 0.17 - (b.set - b.ast) * 0.025 - b.setErr * 0.3);
  return +Math.max(0, Math.min(10, 6 + 4 * Math.tanh(v / 4.2 / Math.sqrt(sets)))).toFixed(1);
}
