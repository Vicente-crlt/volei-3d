// Esqueleto do jogador. X direita, Y frente, Z cima, chão em z = 0 (metros).
// Todos os ossos têm rotação zero na pose base: a rotação animada é o quanto o osso girou em relação a ela.
const S = 0.7071;
const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const at = (p, d, k) => p.map((v, i) => v + d[i] * k);

const shoulder = [0.183, -0.006, 1.468];
const uDir = norm([0.66, -0.02, -0.75]), fDir = norm([0.60, 0.12, -0.79]);
const elbow = at(shoulder, uDir, 0.283), wrist = at(elbow, fDir, 0.268);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const palm = norm([-1, 0, 0].map((v, i) => v + fDir[i] * fDir[0]));
const thumb = [fDir[1] * palm[2] - fDir[2] * palm[1], fDir[2] * palm[0] - fDir[0] * palm[2], fDir[0] * palm[1] - fDir[1] * palm[0]];
const hand = (d, t, n = 0) => wrist.map((v, i) => v + fDir[i] * d + thumb[i] * t + palm[i] * n);

const right = {
  clav: ["chest", [0.028, 0.012, 1.462]],
  upper: ["clav", shoulder], fore: ["upper", elbow], hand: ["fore", wrist],
  thumb: ["hand", hand(0.052, 0.040, 0.010)], thumb2: ["thumb", hand(0.080, 0.054, 0.014)],
  index: ["hand", hand(0.092, 0.030)], index2: ["index", hand(0.134, 0.035)],
  middle: ["hand", hand(0.095, 0.010)], middle2: ["middle", hand(0.142, 0.011)],
  ring: ["hand", hand(0.091, -0.010)], ring2: ["ring", hand(0.134, -0.013)],
  pinky: ["hand", hand(0.083, -0.029)], pinky2: ["pinky", hand(0.115, -0.034)],
  thigh: ["pelvis", [0.096, 0.0, 0.995]], calf: ["thigh", [0.102, 0.006, 0.545]],
  foot: ["calf", [0.108, -0.014, 0.107]], toe: ["foot", [0.110, 0.082, 0.028]],
};
const list = [
  ["root", null, [0, 0, 0]], ["pelvis", "root", [0, 0, 1.023]], ["spine", "pelvis", [0, -0.006, 1.110]],
  ["chest", "spine", [0, -0.010, 1.270]], ["neck", "chest", [0, -0.020, 1.505]], ["head", "neck", [0, -0.004, 1.640]],
];
for (const [s, k] of [["r_", 1], ["l_", -1]])
  for (const [n, [par, p]] of Object.entries(right))
    list.push([s + n, right[par] ? s + par : par, [p[0] * k, p[1], p[2]]]);

export const BONE = Object.fromEntries(list.map((b, i) => [b[0], i]));
export const BONES = list.map(([name, par, p]) => ({ name, parent: par ? BONE[par] : -1, p: p.map((v) => +v.toFixed(5)) }));
export const DIR = { upper: uDir, fore: fDir, palm, thumb };
