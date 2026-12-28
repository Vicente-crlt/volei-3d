// Joga partidas sem desenhar e mostra números para conferir regras e equilíbrio.
//   node tools/sim_match.mjs [segundos de jogo] [semente] [modo]     modo: ia | player | team (com um "dedo" automático)
import fs from "fs";
import { Match, NET } from "../src/match.js";
const [, , secs = "1500", seed = "1", mode = "ia"] = process.argv;
let s = +seed * 7919 + 13; const random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const am = JSON.parse(fs.readFileSync(new URL("../assets/anims.json", import.meta.url))), clips = {}, mx = (p) => p && [-p[0], ...p.slice(1)];
for (const c of am.anims) { clips[c.name] = c; if (/^(spike|serve|set_onehand|ritual|dive|set_dive|fist|dig_foot|set_foot)/.test(c.name)) c.left = { ...c, root: c.root?.map(mx), ball: c.ball && { ...c.ball, cp: mx(c.ball.cp), path: c.ball.path?.map(mx), carry: c.ball.carry?.map(mx) } }; }
const h = { setter: 1.01, outside: 1.03, middle: 1.08, opposite: 1.05, libero: 0.97 }, roles = ["setter", "outside", "middle", "opposite", "outside", "middle", "libero"];
// ATRIB=70 node tools/sim_match.mjs ...: mesmos testes de regra, com atletas de geral 70
let mk = () => ({ players: roles.map((r, i) => ({ name: r + i, number: i + 1, h: h[r], w: 1, lefty: i === 3 })) });
if (process.env.ATRIB) { const { geraTime } = await import("../src/career/teams.js"), { Rng } = await import("../src/career/rng.js"), R = new Rng("sim" + process.argv[3]); mk = () => { const T = geraTime(R, +process.env.ATRIB, { name: "T" }); for (const p of T.players) p.h *= +(process.env.ALTURA || 1); return T; }; }   // REDE=2.24 ALTURA=0.955: escola
const ev = {}, why = {}, used = {}; let over = 0, rally = 0, len = [];
const F = (process.argv[5] || "5x1,5x1").split(","); let served = null;
const go = () => new Match(clips, { formations: F, random, ...(process.env.REDE && { net: +process.env.REDE }), points: 25, level: 0.6, mode: mode === "ia" ? null : mode, role: ["outside", "setter", "middle", "opposite", "libero"][seed % 5], beginner: seed % 2 === 0, teams: [mk(), mk()],
  onEvent: (k, d) => { if (k === "hit" && d.kind === "serve" && m) { const f = m.lastFault, p = d.p, a = p.act; if (f) note("falta de posição " + f + " lev " + m.teams[1 - m.serving].setPos); const toe = Math.abs(a.base.z) - a.c.toe * p.sw; if (toe < 9.02) note("pé na linha"); if (p.base === "libero") note("líbero sacou"); if (p.pos !== 0 || m.teams[m.serving].order[0] !== p.k) note("sacou fora da posição 1"); served = p; } if (k === "hit" && d.kind === "spike" && d.p.act) { const p = d.p; ev[(p.front ? "ataque rede " : "ataque fundo ") + p.role] = (ev[(p.front ? "ataque rede " : "ataque fundo ") + p.role] || 0) + 1; if (!p.front && p.act.jumpLy < 3) note("pisou nos 3: " + p.act.name); if (p.base === "libero") note("líbero atacou"); } if (k === "hit" && d.kind === "block" && d.p && !d.p.front) note("fundo bloqueou");  ev[k] = (ev[k] || 0) + 1; if (k === "point") { why[d.why] = (why[d.why] || 0) + 1; len.push(rally); rally = 0; } if (k === "hit" && d.kind !== "net") rally++; if (k === "hit") ev["hit:" + d.kind] = (ev["hit:" + d.kind] || 0) + 1; } });
const ped = { n: 0, eu: 0, set: 0 }; let m = null, stuck = 0, lastPts = 0, bad = {}; const note = (k) => { bad[k] = (bad[k] || 0) + 1; }, tot = {};
const add = (st) => { for (const [k, v] of Object.entries(st)) if (typeof v === "number") tot[k] = (tot[k] || 0) + v; else for (const [n, x] of Object.entries(v)) air[n] = (air[n] || 0) + x; }, air = {};
m = go(); const dt = 1 / 60, N = +secs * 60; let score = [];
for (let i = 0; i < N; i++) {
  if (mode !== "ia") {   // joga pelos botões, com atraso humano
    const I = (m.input = m.input || { mx: 0, mz: 0, press: {}, wheel: 0, aimYaw: 0, aimPitch: -0.1, lHeld: 0 }), p = m.ctl, S = m.ball.shot; I.press = {}; I.mx = I.mz = 0; I.run = true;
    if (p?.on) { const T = m.teams[0]; if (m.state === "serve" && m.server === p && m.wait > 1.5) I.press.jump = true; if (m.state === "toss" && m.server === p && p.act && p.act.t > p.act.c.ball.hit - 0.1 && p.swing == null) I.press.jump = true;
      const N = T.next, A = T.attack; let to = null; if (N?.p === p && !N.started) { to = N.stand; if (m.t > N.start - 0.12 * random()) I.press[N.n === 1 ? "set" : "receive"] = true; }
      else if (A?.p === p && S?.kind === "set") { if (!p.act && !p.buf && !A.started) I.press.jump = true; if (p.act?.human && p.act.swing == null && p.act.t > p.act.c.ball.hit - 0.14) I.press.jump = true; }
      else if (m.attackT?.team === 1 && p.front && Math.abs(m.t - m.attackT.tb + 0.65) < 0.02) I.press.jump = true; else if (p.tgt) to = p.tgt;
      if (process.env.PEDE && T.n === 1 && m.touch.team === 0 && T.call !== p && m.state === "rally" && N?.n === 1 && N.p !== p && !N.started) { I.press.call = true; ped.n++; }   // PEDE=1: aperta o botão de pedir
      I.aimYaw = Math.sin(m.t) * 0.4; if (to) { const d = Math.hypot(to.x - p.x, to.z - p.z); if (d > 0.1) { I.mx = (to.x - p.x) / Math.max(d, 0.5); I.mz = (to.z - p.z) / Math.max(d, 0.5); } } }
  }
  const antes = m.attackNow; m.step(dt); const b = m.ball; if (m.attackNow !== antes && m.attackNow && m.attackNow.p.T.i === 0 && m.setBy !== m.ctl) { ped.set++; if (m.attackNow.p === m.ctl) ped.eu++; }
  for (const p of m.players) { if (!Number.isFinite(p.x + p.z + p.yaw + p.ct)) { console.log("NaN em", p.name, p.act?.name, m.t); process.exit(1); } if (p.on && m.state === "rally" && p.T.s * p.z < -0.35) note("passou da rede: " + (p.act?.name || p.clip)); if (p.on) used[p.clip] = (used[p.clip] || 0) + 1; }
  if (!Number.isFinite(b.x + b.y + b.z)) { console.log("NaN na bola", m.t); process.exit(1); }
  const cnt = m.stats.rallies + tot.rallies || m.stats.rallies; if (cnt === lastPts) { if ((stuck += dt) > 150) { console.log("TRAVOU", m.state, JSON.stringify({ n: m.touch.n, team: m.touch.team, shot: b.shot?.kind, hold: b.hold?.name, act: b.hold?.act?.name, at: b.hold?.act?.t, tf: b.shot?.tf, t: m.t, y: b.y, kind: b.hold?.act?.hit ? 1 : 0 })); process.exit(1); } } else { stuck = 0; lastPts = cnt; }
  if (m.state === "over") { over++; score.push(m.o.sets > 1 ? "" : m.teams.map((t) => t.score).join("x")); add(m.stats); m = go(); lastPts = -1; }
}
if (mode === "player") console.log("  levantamentos do time para a pessoa:", ped.eu, "de", ped.set, "| pedidos", ped.n);
add(m.stats); const R = tot.rallies || 1, pc = (v) => ((v / R) * 100).toFixed(0) + "%"; len.sort((a, b) => a - b);
console.log(`[${mode} ${seed}] ${over} sets (${score.join(", ")}) | ${R} pontos | toques por ponto: média ${(len.reduce((a, b) => a + b, 0) / len.length).toFixed(1)}, meio ${len[len.length >> 1]}, maior ${len.at(-1)}`);
console.log(`  ace ${pc(tot.aces)} erro de saque ${pc(tot.serveErr)} ataque ${pc(tot.kills)} erro de ataque ${pc(tot.atkErr)} bloqueio ${pc(tot.blocks)} |`, JSON.stringify(why));
console.log("  no vazio:", JSON.stringify(air));
console.log("  ataques:", Object.entries(ev).filter(([k]) => k.startsWith("ataque")).map(([k, v]) => k.slice(7) + " " + v).join(", "));
console.log("  toques:", Object.entries(ev).filter(([k]) => k.startsWith("hit:")).map(([k, v]) => k.slice(4) + " " + v).join(", "), "| rede", m.net, "| problemas:", JSON.stringify(bad));
if (seed === "1") console.log("  animações não usadas:", Object.keys(clips).filter((c) => !used[c]).join(", "));
