// Diz por que cada bola caiu: quem estava mais perto, se dava para chegar e o que cada um fazia.   node tools/sim_lost.mjs [segundos] [semente] [f1,f2] [v = lista tudo]
import fs from "fs"; import { Match, W, L } from "../src/match.js";
const [, , secs = "900", seed = "1", form = "5x1,5x1", verb] = process.argv; let s = +seed * 7919 + 13; const random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const am = JSON.parse(fs.readFileSync(new URL("../assets/anims.json", import.meta.url))), clips = {}, mx = (p) => p && [-p[0], ...p.slice(1)];
for (const c of am.anims) { clips[c.name] = c; if (/^(spike|serve|set_onehand|ritual|dive|set_dive|fist|dig_foot|set_foot)/.test(c.name)) c.left = { ...c, root: c.root?.map(mx), ball: c.ball && { ...c.ball, cp: mx(c.ball.cp), path: c.ball.path?.map(mx), carry: c.ball.carry?.map(mx) } }; }
const h = { setter: 1.01, outside: 1.03, middle: 1.08, opposite: 1.05, libero: 0.97 }, roles = ["setter", "outside", "middle", "opposite", "outside", "middle", "libero"], mk = () => ({ players: roles.map((r, i) => ({ name: r + i, number: i + 1, h: h[r], w: 1, lefty: i === 3 })) });
let m, tr = null, tab = {}, n = 0, reach = 0; const go = () => new Match(clips, { formations: form.split(","), random, points: 25, level: 0.6, mode: null, teams: [mk(), mk()] }); m = go();
const inc = (k) => (tab[k] = (tab[k] || 0) + 1);
for (let i = 0; i < +secs * 60; i++) {
  const S0 = m.ball.shot, st = m.state; if (S0 && S0 !== tr?.S && st === "rally") tr = { S: S0, t: m.t, pos: m.players.filter((p) => p.on).map((p) => ({ p, x: p.x, z: p.z })), n: m.touch.team === S0.side ? m.touch.n : 0, by: m.touch.p, acts: new Set() };
  if (tr) { const N = m.teams[tr.S.side]?.next; if (N) tr.acts.add(N.p.name + ":" + N.name + (N.started ? "*" : "")); }
  m.step(1 / 60);
  if (st === "rally" && m.state === "dead" && tr) { const S = tr.S, T = m.teams[S.side], X = S.land, inn = Math.abs(X[0]) <= W + 0.1 && Math.abs(X[2]) <= L + 0.1, last = m.lastTeam; n++;
    if (!inn && last !== T.i) { inc("saiu (deixou certo)"); continue; }
    const fly = S.tf - tr.t, c = tr.pos.filter((o) => o.p.T === T && !(o.p === tr.by && tr.n > 0)).map((o) => ({ ...o, d: Math.hypot(o.x - X[0], o.z - X[2]) })).sort((a, b) => a.d - b.d), b = c[0], need = Math.max(0, b.d - 1.7) / 5.2 + 0.25, can = need < fly && tr.n < 3;
    if (can) reach++; inc(`${can ? "DAVA" : tr.n >= 3 ? "3 toques" : "não dava"} | ${S.kind} toque ${tr.n + 1}`);
    if (can && verb) console.log(m.msg.padEnd(10), S.kind.padEnd(6), "toque", tr.n + 1, "voo", fly.toFixed(2), "perto", b.p.name, b.d.toFixed(1) + "m", "ação", b.p.act?.name || b.p.clip, "| planos", [...tr.acts].join(" ") || "-", "leave", T.leave, "| cai", X[0].toFixed(1), X[2].toFixed(1)); }
  if (m.state === "over") { m = go(); tr = null; }
}
console.log(`[${seed} ${form}] ${n} pontos, davam para pegar: ${reach}`, tab);
