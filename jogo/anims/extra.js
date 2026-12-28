// Movimentos fora dos fundamentos: correr, andar, ficar parado, comemorar e lamentar.
import { merge, footAt, READY } from "./volei.js";

const arms = (r, l, fr, fl = fr, out = 9) => ({ rupper: { x: r, y: -out }, lupper: { x: l, y: out }, rfore: { x: fr }, lfore: { x: fl },
  rfinger: { y: 22 }, rfinger1: { y: 25 }, lfinger: { y: -22 }, lfinger1: { y: -25 } });
const curve = (pts, u) => {   // [fase, y, z, pé] com volta; interpolação suave (Catmull-Rom)
  u = ((u % 1) + 1) % 1; const n = pts.length; let i = n - 1;
  for (let k = 0; k < n; k++) if (pts[k][0] <= u) i = k;
  const g = (k) => { const w = Math.floor(k / n), p = pts[((k % n) + n) % n]; return [p[0] + w, ...p.slice(1)]; };
  const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)], h = c[0] - b[0], t = (u - b[0]) / h;
  return [1, 2, 3].map((k) => {
    const m0 = ((c[k] - a[k]) / (c[0] - a[0])) * h, m1 = ((d[k] - b[k]) / (d[0] - b[0])) * h;
    return (2 * t ** 3 - 3 * t * t + 1) * b[k] + (t ** 3 - 2 * t * t + t) * m0 + (-2 * t ** 3 + 3 * t * t) * c[k] + (t ** 3 - t * t) * m1;
  });
};
function gait(name, label, T, v, leg, o) {
  const N = 16, keys = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, r = curve(leg, u), l = curve(leg, u + 0.5), s = Math.cos(2 * Math.PI * u), b = Math.cos(4 * Math.PI * (u - o.low));
    keys.push({ t: +(u * T).toFixed(4), pose: merge(arms(-o.arm * s + o.armC, o.arm * s + o.armC, o.fore - o.foreS * s, o.fore + o.foreS * s, o.out), {
      root: { tz: o.tz - o.bob * b, z: o.twist * s }, spine: { x: o.lean * 0.6, z: -o.twist * 0.9 * s }, spine1: { x: o.lean * 0.4, z: -o.twist * 0.9 * s }, neck: { x: -o.lean * 0.4, z: o.twist * 0.4 * s }, head: { x: -o.lean * 0.4, z: o.twist * 0.4 * s },
      rfootT: footAt("r", o.wide, r[0], r[1]), lfootT: footAt("l", -o.wide, l[0], l[1]), rfoot: { x: r[2] }, lfoot: { x: l[2] } }) });
  }
  return { name, label, loop: true, duration: T, travel: [0, v], keys };
}
// apoio: o pé anda para trás na mesma velocidade em que o corpo avança (não escorrega)
const run = gait("run", "Correr", 0.60, 4.8, [[0, 0.40, 0.02, 6], [0.08, 0.17, 0.0, 0], [0.16, -0.06, 0.0, 0], [0.25, -0.32, 0.055, -24], [0.32, -0.52, 0.17, -52], [0.46, -0.60, 0.35, -72], [0.64, -0.08, 0.38, -44], [0.80, 0.46, 0.27, -4], [0.91, 0.54, 0.10, 10]],
  { arm: 38, armC: 2, fore: 74, foreS: 16, out: 10, low: 0.10, tz: -0.075, bob: 0.03, twist: 8, lean: -13, wide: 0.075 });
const walk = gait("walk", "Andar", 1.0, 1.45, [[0, 0.34, 0.025, 16], [0.10, 0.20, 0.0, 0], [0.30, -0.09, 0.0, 0], [0.48, -0.35, 0.05, -22], [0.60, -0.46, 0.15, -44], [0.74, -0.14, 0.14, -24], [0.88, 0.27, 0.06, 6]],
  { arm: 20, armC: 0, fore: 14, foreS: 8, out: 7, low: 0.02, tz: -0.035, bob: 0.014, twist: 5, lean: -3, wide: 0.085 });

const FEET = { rfootT: footAt("r", 0.13, 0.0), lfootT: footAt("l", -0.13, 0.03) };
const STAND = merge(arms(4, 4, 14, 14, 8), { root: { tz: -0.025 }, ...FEET });
const stand = { name: "stand", label: "Parado", loop: true, duration: 3.2, keys: [
  { t: 0, pose: STAND },
  { t: 1.5, pose: merge(STAND, { root: { tz: -0.03, tx: 0.012 }, spine1: { x: 2.5 }, rclav: { y: -2 }, lclav: { y: 2 }, head: { z: 5 }, rfore: { x: 17 }, lfore: { x: 16 } }) },
  { t: 3.2, pose: STAND }] };

const FIST = { rfinger: { y: 70 }, rfinger1: { y: 75 }, lfinger: { y: -70 }, lfinger1: { y: -75 } };
const UP = merge(arms(158, 158, 14, 14, 16), FIST), COIL = merge(arms(-25, -25, 50, 50, 12), FIST);
const low = { ...FEET, root: { tz: -0.2, ty: -0.03 }, spine: { x: -20 }, neck: { x: 10 }, head: { x: 8 } };
const air = (h) => ({ root: { tz: h }, rfootT: footAt("r", 0.12, -0.10, h + 0.05), lfootT: footAt("l", -0.12, -0.04, h + 0.10), rfoot: { x: -38 }, lfoot: { x: -38 }, spine: { x: 5 }, spine1: { x: 5 }, head: { x: 12 } });
const win = { name: "win", label: "Comemorar pulando", duration: 2.0, keys: [
  { t: 0, pose: STAND }, { t: 0.24, pose: merge(COIL, low) }, { t: 0.40, pose: merge(UP, { ...FEET, root: { tz: 0.03 }, rfootT: footAt("r", 0.13, 0, 0.05), lfootT: footAt("l", -0.13, 0.03, 0.05), rfoot: { x: -26 }, lfoot: { x: -26 } }) },
  { t: 0.62, pose: merge(UP, air(0.30)) }, { t: 0.84, pose: merge(UP, { ...FEET, root: { tz: 0.0 }, rfoot: { x: -10 }, lfoot: { x: -10 } }) },
  { t: 0.98, pose: merge(UP, low, { rupper: { x: 120 }, lupper: { x: 120 } }) }, { t: 1.30, pose: merge(UP, { ...FEET, root: { tz: -0.03 }, spine1: { x: 6 }, head: { x: 10 } }) }, { t: 1.6, pose: merge(UP, { ...FEET, root: { tz: -0.03 } }) }, { t: 2.0, pose: STAND }] };
const PUMP = (k) => merge(arms(k ? 62 : 38, 20, k ? 112 : 84, 60, 14), FIST);
const fist = { name: "fist", label: "Comemorar com o punho", duration: 1.6, keys: [
  { t: 0, pose: STAND }, { t: 0.26, pose: merge(PUMP(1), { ...FEET, root: { tz: -0.03 }, spine1: { x: 5 }, head: { x: 6 } }) },
  { t: 0.44, pose: merge(PUMP(0), low) }, { t: 0.72, pose: merge(PUMP(0), low, { root: { tz: -0.19 } }) },
  { t: 0.90, pose: merge(PUMP(1), { ...FEET, root: { tz: -0.1 }, spine: { x: -8 } }) }, { t: 1.06, pose: merge(PUMP(0), low, { root: { tz: -0.17 } }) }, { t: 1.6, pose: STAND }] };
const lose = { name: "lose", label: "Lamentar", duration: 2.2, keys: [
  { t: 0, pose: STAND }, { t: 0.45, pose: merge(STAND, { spine: { x: -10 }, spine1: { x: -8 }, neck: { x: -12 }, head: { x: -14 }, root: { tz: -0.04 }, rclav: { y: 6 }, lclav: { y: -6 } }) },
  { t: 1.0, pose: merge(STAND, { spine: { x: -12 }, spine1: { x: -9 }, neck: { x: -12, z: 12 }, head: { x: -14, z: 14 }, root: { tz: -0.045 } }) },
  { t: 1.4, pose: merge(STAND, { spine: { x: -12 }, spine1: { x: -9 }, neck: { x: -12, z: -10 }, head: { x: -14, z: -12 }, root: { tz: -0.045 } }) }, { t: 2.2, pose: STAND }] };

// Expectativa viva: troca o peso de perna, calcanhares leves, respira, mãos soltas.
const sway = (t, tx, tz, l, r, z, a) => ({ t, pose: merge(READY, { root: { tx, tz }, lfootT: { tz: l }, rfootT: { tz: r }, lfoot: { x: -l * 420 }, rfoot: { x: -r * 420 }, spine: { z: z }, spine1: { x: -10 + a, z: -z }, head: { z: -z },
  rclav: { y: -a }, lclav: { y: a }, rfore: { x: 48 + a * 2 }, lfore: { x: 48 - a } }) });
const idle = { name: "idle", label: "Expectativa", loop: true, duration: 1.8, keys: [sway(0, 0, -0.17, 0.012, 0.012, 0, 0), sway(0.45, 0.032, -0.195, 0.035, 0, 2.5, 1.5), sway(0.9, 0, -0.165, 0.012, 0.012, 0, 2.5), sway(1.35, -0.032, -0.195, 0, 0.035, -2.5, 1), sway(1.8, 0, -0.17, 0.012, 0.012, 0, 0)] };
// Saltito de prontidão: feito quando o adversário vai bater na bola. Cai aberto, baixo, na ponta dos pés.
const split = { name: "split", label: "Saltito de prontidão", duration: 0.55, keys: [
  { t: 0, pose: READY },
  { t: 0.16, pose: merge(READY, { root: { tz: -0.08 }, lfootT: { tz: 0.07 }, rfootT: { tz: 0.07 }, lfoot: { x: -22 }, rfoot: { x: -22 }, rupper: { x: 26, y: -20 }, lupper: { x: 26, y: 20 } }) },
  { t: 0.30, pose: merge(READY, { root: { tz: -0.27 }, lfootT: { tx: -0.19, tz: 0.012 }, rfootT: { tx: 0.19, tz: 0.012 }, lfoot: { x: -7 }, rfoot: { x: -7 }, spine: { x: -26 } }) },
  { t: 0.55, pose: merge(READY, { root: { tz: -0.21 }, lfootT: { tx: -0.15 }, rfootT: { tx: 0.15 } }) }] };

export default [idle, split, run, walk, stand, win, fist, lose];
