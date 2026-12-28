// Volume simplificado do corpo do jogador, para saber quando braço, pé ou joelho atravessa alguma coisa.
import { BONES, BONE } from "./rig.mjs";
import { qrot } from "./pose.js";
const add = (a, b) => a.map((v, i) => v + b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), mul = (a, k) => a.map((v) => v * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a), norm = (a) => mul(a, 1 / (len(a) || 1));
const conj = (q) => [-q[0], -q[1], -q[2], q[3]], mid = (a, b, t) => add(mul(a, 1 - t), mul(b, t));
// elipsoides presos a um osso: [osso, centro na pose base, raios, nome] (cabeça já na escala usada no jogo)
const SOLID = [["head", [0, -0.006, 1.739], [0.083, 0.108, 0.118], "cabeça"], ["chest", [0, -0.008, 1.345], [0.150, 0.102, 0.185], "tronco"],
  ["spine", [0, 0, 1.13], [0.128, 0.092, 0.14], "tronco"], ["pelvis", [0, -0.01, 0.99], [0.150, 0.110, 0.10], "tronco"]];
// X, Q = posição e rotação de mundo de cada osso
export function arms(X, Q, side) {
  const x = (n) => X[BONE[side + "_" + n]], out = [], pts = [];
  for (const t of [0.6, 0.8, 1]) pts.push([mid(x("upper"), x("fore"), t), 0.036]);
  for (const t of [0.25, 0.5, 0.75, 1]) pts.push([mid(x("fore"), x("hand"), t), 0.036 - 0.013 * t]);
  pts.push([x("middle"), 0.013], [x("middle2"), 0.009], [x("index2"), 0.009], [x("pinky2"), 0.009]);
  for (const [p, r] of pts) {
    for (const [b, c, R, name] of SOLID) {
      const i = BONE[b], q = sub(add(qrot(conj(Q[i]), sub(p, X[i])), BONES[i].p), c), k0 = len(q.map((v, k) => v / R[k])), k1 = len(q.map((v, k) => v / (R[k] * R[k])));
      const pen = r - (k1 < 1e-9 ? -Math.min(...R) : (k0 * (k0 - 1)) / k1);
      if (pen > 0) out.push({ name, pen, dir: qrot(Q[i], norm(q.map((v, k) => v / (R[k] * R[k])))) });
    }
    for (const s of ["r_", "l_"]) {
      const a = X[BONE[s + "thigh"]], b = X[BONE[s + "calf"]], u = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), u) / dot(u, u))), v = sub(p, add(a, mul(u, t))), pen = r + 0.080 - 0.028 * t - len(v);
      if (pen > 0) out.push({ name: "coxa", pen, dir: norm(v) });
    }
  }
  return out;
}
export const floor = (X) => {
  const z = (n) => X[BONE[n]][2], S = ["r_", "l_"];
  return { foot: S.map((s) => Math.max(0, 0.026 - z(s + "toe"), 0.097 - z(s + "foot"))), hand: S.map((s) => Math.max(0, 0.016 - z(s + "hand"), 0.034 - z(s + "fore"), 0.010 - z(s + "middle2"), 0.012 - z(s + "middle"))),
    trunk: Math.max(0, 0.078 - z("pelvis"), 0.075 - z("chest"), 0.085 - z("head"), ...S.map((s) => 0.054 - z(s + "calf"))) };
};
export function forearms(X) {   // quanto um antebraço entra no outro
  let m = 9; const a = X[BONE.l_fore], b = X[BONE.l_hand], u = sub(b, a);
  for (const t of [0.4, 0.6, 0.8, 1]) { const p = mid(X[BONE.r_fore], X[BONE.r_hand], t), k = Math.max(0, Math.min(1, dot(sub(p, a), u) / dot(u, u))); m = Math.min(m, len(sub(p, add(a, mul(u, k)))) - (0.031 - 0.010 * t) - (0.031 - 0.010 * k)); }
  return Math.max(0, -m);
}
