// Procura defeitos nas animações já convertidas: trancos (giro por quadro), pé escorregando no chão,
// pé dentro do chão e corpo fora do centro.   node jogo/tools/check_anims.mjs [filtro]
import fs from "fs";
import { BONES, BONE } from "./rig.mjs";
import { qmul, qrot } from "./pose.js";
const A = new URL("../assets/", import.meta.url), meta = JSON.parse(fs.readFileSync(new URL("anims.json", A))), bin = fs.readFileSync(new URL("anims.bin", A));
const W = 3 + BONES.length * 4;
for (const a of meta.anims) {
  if (process.argv[2] && !a.name.includes(process.argv[2])) continue;
  const d = new Int16Array(bin.buffer.slice(bin.byteOffset + a.offset, bin.byteOffset + a.offset + a.frames * W * 2));
  const F = [];
  for (let f = 0; f < a.frames; f++) {
    const o = f * W, r = a.root ? a.root[f] : [0, 0], X = [], Q = [], L = [];
    BONES.forEach((b, i) => {
      const q = [0, 1, 2, 3].map((k) => d[o + 3 + i * 4 + k] / 32767); L[i] = q;
      if (b.parent < 0) { Q[i] = q; X[i] = [r[0], r[1], 0]; return; }
      const off = i === 1 ? [0, 1, 2].map((k) => d[o + k] / 8000) : b.p.map((v, k) => v - BONES[b.parent].p[k]);
      X[i] = qrot(Q[b.parent], off).map((v, k) => v + X[b.parent][k]); Q[i] = qmul(Q[b.parent], q);
    });
    F.push({ X, L });
  }
  let jerk = [0], slide = [0], deep = [0], off = 0;
  const step = (f, i) => { const p = F[f - 1].L[i], q = F[f].L[i]; return 2 * Math.acos(Math.min(1, Math.abs(p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3]))) * 57.3; };
  for (let f = 1; f < F.length; f++) {
    BONES.forEach((b, i) => { if (i < 1 || /thumb|index|middle|ring|pinky|toe/.test(b.name)) return;
      const s = step(f, i), n = f > 1 ? step(f - 1, i) : s; if (Math.abs(s - n) > jerk[0]) jerk = [Math.abs(s - n), b.name, f / 30]; });
    for (const s of ["r_", "l_"]) {
      const t = BONE[s + "toe"], k = BONE[s + "foot"], z = F[f].X[t][2];
      if (z < 0.035 && F[f - 1].X[t][2] < 0.035 && !a.travel) { const v = Math.hypot(F[f].X[t][0] - F[f - 1].X[t][0], F[f].X[t][1] - F[f - 1].X[t][1]) * 30; if (v > slide[0]) slide = [v, s, f / 30]; }
      const dz = Math.max(0.028 - F[f].X[t][2], 0.09 - F[f].X[k][2]); if (dz > deep[0]) deep = [dz, s, f / 30];
    }
    off = Math.max(off, Math.hypot(F[f].X[1][0] - (a.root ? a.root[f][0] : 0), F[f].X[1][1] - (a.root ? a.root[f][1] : 0)));
  }
  const m = (v, k, u) => `${(v[0] * k).toFixed(1)}${u} ${v[1] || ""}@${(v[2] || 0).toFixed(2)}`;
  console.log(a.name.padEnd(20), "tranco", m(jerk, 1, "°").padEnd(22), "escorrega", m(slide, 1, "m/s").padEnd(18), "fundo", m(deep, 100, "cm").padEnd(16), "fora", off.toFixed(2), a.ball?.cp ? "bola " + a.ball.cp : "");
}
