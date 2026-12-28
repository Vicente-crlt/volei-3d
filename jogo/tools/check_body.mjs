// Encaixe das animações no corpo do jogador: braço dentro do tronco/cabeça/coxa, mãos da manchete, pé escorregando, partes dentro do chão.
//   node jogo/tools/check_body.mjs [filtro]
import fs from "fs";
import { BONES, BONE } from "./rig.mjs";
import { qmul, qrot } from "./pose.js";
import * as Body from "./body.mjs";
const A = new URL("../assets/", import.meta.url), meta = JSON.parse(fs.readFileSync(new URL("anims.json", A))), bin = fs.readFileSync(new URL("anims.bin", A));
const W = 3 + BONES.length * 4, add = (a, b) => a.map((v, i) => v + b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), mul = (a, k) => a.map((v) => v * k), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a);
const conj = (q) => [-q[0], -q[1], -q[2], q[3]];
export function frames(a) {
  const d = new Int16Array(bin.buffer.slice(bin.byteOffset + a.offset, bin.byteOffset + a.offset + a.frames * W * 2)), F = [];
  for (let f = 0; f < a.frames; f++) {
    const o = f * W, r = a.root ? a.root[f] : [0, 0], X = [], Q = [];
    BONES.forEach((b, i) => { const q = [0, 1, 2, 3].map((k) => d[o + 3 + i * 4 + k] / 32767);
      if (b.parent < 0) { Q[i] = q; X[i] = [r[0], r[1], 0]; return; }
      X[i] = add(X[b.parent], qrot(Q[b.parent], i === 1 ? [0, 1, 2].map((k) => d[o + k] / 8000) : sub(b.p, BONES[b.parent].p))); Q[i] = qmul(Q[b.parent], q); });
    F.push({ X, Q });
  }
  return F;
}
for (const a of meta.anims) {
  if (process.argv[2] && !a.name.includes(process.argv[2])) continue;
  const w = {}; const hit = (k, v, f) => { if (v > (w[k]?.[0] ?? 0.012)) w[k] = [v, f / 30]; };
  let slide = 0, st = 0; const FR = frames(a);
  FR.forEach((F, f) => {
    const x = (n) => F.X[BONE[n]];
    const g = Body.floor(F.X); hit("chão-pé", Math.max(...g.foot), f); hit("chão-mão", Math.max(...g.hand), f); hit("chão-corpo", g.trunk, f); hit("antebraços", Body.forearms(F.X), f);
    for (const s of ["r_", "l_"]) {
      for (const c of Body.arms(F.X, F.Q, s[0])) hit(c.name, c.pen, f);
      if (f && !a.travel) { const z = Math.max(x(s + "toe")[2], FR[f - 1].X[BONE[s + "toe"]][2]); if (z < 0.036) { const v = len(sub(x(s + "toe"), FR[f - 1].X[BONE[s + "toe"]]).slice(0, 2)) * 30; if (v > slide) { slide = v; st = f / 30; } } }
    }
  });
  // toque: distância da ponta dos dedos até a superfície da bola enquanto ela está nas mãos
  if (a.ball?.carry) { const c0 = Math.round(a.ball.catch * 30); const D = a.ball.carry.map((c, i) => { const F = FR[c0 + i], r = a.root ? a.root[c0 + i] : [0, 0]; return ["r_middle2", "l_middle2", "r_index2", "l_index2", "r_ring2", "l_ring2"].filter((n) => !a.name.includes("onehand") || n[0] === "r").map((n) => len(sub(F.X[BONE[n]], [c[0] + r[0], c[1] + r[1], c[2]])) - 0.105); }); w["dedos-bola"] = [Math.max(...D.map((d) => Math.max(...d))), (c0 + D.map((d) => Math.max(...d)).indexOf(Math.max(...D.map((d) => Math.max(...d))))) / 30]; }
  const g = a.ball?.hit != null ? FR[Math.min(FR.length - 1, Math.round(a.ball.hit * 30))] : null;
  const dHands = g ? len(sub(g.X[BONE.r_hand], g.X[BONE.l_hand])) : 0;
  const near = g && a.ball.cp ? Math.min(...["r_hand", "l_hand", "r_middle", "l_middle", "r_middle2", "l_middle2"].map((n) => len(sub(g.X[BONE[n]], [a.ball.cp[0] + (a.root ? a.root[Math.round(a.ball.hit * 30)][0] : 0), a.ball.cp[1] + (a.root ? a.root[Math.round(a.ball.hit * 30)][1] : 0), a.ball.cp[2]])))) : 0;
  console.log(a.name.padEnd(19), Object.entries(w).map(([k, v]) => `${k} ${(v[0] * 100).toFixed(1)}cm@${v[1].toFixed(2)}`).join("  ") || "-", slide > 0.35 ? `| pé ${slide.toFixed(1)}m/s@${st.toFixed(2)}` : "", g ? `| punhos ${(dHands * 100).toFixed(0)}cm bola-mão ${(near * 100).toFixed(0)}cm` : "");
}
