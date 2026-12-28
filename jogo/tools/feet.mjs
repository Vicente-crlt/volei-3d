// Mede onde a ponta do pé pisa em cada saque e ataque e grava em anims.json (para as linhas de fundo e dos 3 metros).
//   toe: até onde o pé chega à frente do ponto de partida, pisando, antes de bater na bola
//   jump: [instante do último apoio, quanto a ponta do pé está à frente do corpo nesse instante]
import fs from "fs";
import { BONES, BONE } from "./rig.mjs";
import { qmul, qrot } from "./pose.js";
const A = new URL("../assets/", import.meta.url), file = new URL("anims.json", A), meta = JSON.parse(fs.readFileSync(file)), bin = fs.readFileSync(new URL("anims.bin", A)), W = 3 + BONES.length * 4;
for (const a of meta.anims) {
  if (!/^(serve|spike)/.test(a.name)) continue;
  const d = new Int16Array(bin.buffer.slice(bin.byteOffset + a.offset, bin.byteOffset + a.offset + a.frames * W * 2)); let toe = -9, jump = null; const end = Math.min(a.frames, Math.round(a.ball.hit * 30) + 1);
  for (let f = 0; f < end; f++) {
    const r = a.root ? a.root[f] : [0, 0], X = [], Q = [], o = f * W;
    BONES.forEach((b, i) => { const q = [0, 1, 2, 3].map((k) => d[o + 3 + i * 4 + k] / 32767); if (b.parent < 0) { Q[i] = q; X[i] = [r[0], r[1], 0]; return; }
      const off = i === 1 ? [0, 1, 2].map((k) => d[o + k] / 8000) : b.p.map((v, k) => v - BONES[b.parent].p[k]); X[i] = qrot(Q[b.parent], off).map((v, k) => v + X[b.parent][k]); Q[i] = qmul(Q[b.parent], q); });
    let m = -9; for (const s of ["r_", "l_"]) { const t = BONE[s + "toe"], tip = qrot(Q[t], [0, 0.085, 0]).map((v, k) => v + X[t][k]); if (Math.min(X[t][2], tip[2]) < 0.06) m = Math.max(m, X[t][1], tip[1]); }
    if (m > -9) { toe = Math.max(toe, m); jump = [+(f / 30).toFixed(3), +(m - r[1]).toFixed(3)]; }
  }
  const s0 = a.root ? a.root[0][1] : 0; a.toe = +(toe - s0).toFixed(3); a.jump = jump;
  console.log(a.name.padEnd(20), "pé até", a.toe, "salta em", jump, "bate", a.ball.hit, "bola à frente do pé", (((a.root?.[end - 1]?.[1]) || 0) + a.ball.cp[1] - toe).toFixed(2));
}
fs.writeFileSync(file, JSON.stringify(meta));
