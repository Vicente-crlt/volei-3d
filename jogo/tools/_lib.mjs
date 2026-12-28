// Partida sem tela para os testes, com um "dedo" automático nos modos player e team
import fs from "fs"; const { Match } = await import(process.env.MOTOR || "../src/match.js");
const am = JSON.parse(fs.readFileSync(new URL("../assets/anims.json", import.meta.url))), mx = (p) => p && [-p[0], ...p.slice(1)]; export const clips = {};
for (const c of JSON.parse(fs.readFileSync(new URL("../assets/cenas.json", import.meta.url))).anims) clips[c.name] = c;
for (const c of am.anims) { clips[c.name] = c; if (/^(spike|serve|set_onehand|ritual|dive|set_dive|fist|dig_foot|set_foot)/.test(c.name)) c.left = { ...c, root: c.root?.map(mx), ball: c.ball && { ...c.ball, cp: mx(c.ball.cp), path: c.ball.path?.map(mx), carry: c.ball.carry?.map(mx) } }; }
export function joga(o, rng, { max = 3600, cada } = {}) {
  const m = new Match(clips, { points: 25, sets: 1, ...o, random: () => rng.next(), onEvent: o.onEvent }), dt = 1 / 60, rd = o.mode ? rng.fork("dedo") : null; let r = 0.06;
  for (let i = 0; i < max * 60 && m.state !== "over"; i++) {
    if (o.mode) { const I = (m.input = m.input || { mx: 0, mz: 0, press: {}, wheel: 0, aimYaw: 0, aimPitch: -0.1, lHeld: 0 }), p = m.ctl, S = m.ball.shot; I.press = {}; I.mx = I.mz = 0; I.run = true; if (i % 30 === 0) r = 0.13 * rd.next();
      if (p?.on) { const T = m.teams[0], N = T.next, A = T.attack; let to = null; if (m.state === "serve" && m.server === p && m.wait > 1.5) I.press.jump = true; if (m.state === "toss" && m.server === p && p.act && p.act.t > p.act.c.ball.hit - 0.15 + r && p.swing == null) I.press.jump = true;
        if (N?.p === p && !N.started) { to = N.stand; if (m.t > N.start - 0.12 + r) I.press[N.n === 1 ? "set" : "receive"] = true; } else if (A?.p === p && S?.kind === "set") { if (!p.act && !p.buf && !A.started) I.press.jump = true; if (p.act?.human && p.act.swing == null && p.act.t > p.act.c.ball.hit - 0.18 + r) I.press.jump = true; } else if (m.attackT?.team === 1 && p.front && Math.abs(m.t - m.attackT.tb + 0.65) < 0.02) I.press.jump = true; else if (p.tgt) to = p.tgt;
        I.aimYaw = Math.sin(m.t) * 0.2; if (to) { const d = Math.hypot(to.x - p.x, to.z - p.z); if (d > 0.1) { I.mx = (to.x - p.x) / Math.max(d, 0.5); I.mz = (to.z - p.z) / Math.max(d, 0.5); } } } }
    m.step(!o.mode && (m.state === "dead" || m.state === "serve") ? 1 / 15 : dt); cada?.(m); for (const p of m.players) if (!Number.isFinite(p.x + p.z + p.y)) throw new Error("NaN em " + p.name);
  } return m;
}
// chance de fechar um set e uma melhor de n, dado o aproveitamento por ponto
export function chanceSet(p, N = 25) { const M = new Map(), f = (a, b) => { if (a >= N && a - b >= 2) return 1; if (b >= N && b - a >= 2) return 0; if (a >= N - 1 && b >= N - 1 && a === b) return (p * p) / (p * p + (1 - p) * (1 - p)); const k = a * 100 + b; if (!M.has(k)) M.set(k, p * f(a + 1, b) + (1 - p) * f(a, b + 1)); return M.get(k); }; return f(0, 0); }
export function chanceJogo(p, sets = 5) { const s = chanceSet(p), u = chanceSet(p, 15), k = (sets + 1) / 2, f = (a, b) => a === k ? 1 : b === k ? 0 : (a + b === sets - 1 ? u * f(a + 1, b) + (1 - u) * f(a, b + 1) : s * f(a + 1, b) + (1 - s) * f(a, b + 1)); return f(0, 0); }
