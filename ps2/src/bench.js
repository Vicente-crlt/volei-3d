import { Match, randf } from "./match.js"; const fr = (v) => typeof v === "number" ? (Number.isInteger(v) ? v : Math.fround(v)) : Array.isArray(v) ? v.map(fr) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fr(x)])) : v;
const ANIMS = fr(JSON.parse(std.loadFile("anims.jsn"))).anims;
const f = new Font("default"); f.scale = 0.7; Screen.setParam(Screen.DEPTH_TEST_ENABLE, false);
const L = []; const show = () => { Screen.clear(Color.new(10, 40, 80)); L.forEach((s, i) => f.print(20, 20 + i * 24, s)); Screen.flip(); };
console.log("@@ boot"); const say = (s) => { console.log("@@ " + s); L.push(s); show(); show(); };
try {
  say("mem " + (System.getMemoryStats().used >> 10) + " KB");
  let t = Timer.new(), a = 1.5; for (let i = 0; i < 100000; i++) a = a * 0.999 + 0.5; say("100k f32: " + (Timer.getTime(t) / 1000 | 0) + " ms");
  const mx = (p) => p && [-p[0], ...p.slice(1)], clips = {};
  say("clips"); for (const c of ANIMS) { clips[c.name] = c; if (/^(spike|serve|set_onehand|ritual|dive|set_dive|fist)/.test(c.name)) c.left = { ...c, root: c.root?.map(mx), ball: c.ball && { ...c.ball, cp: mx(c.ball.cp), path: c.ball.path?.map(mx), carry: c.ball.carry?.map(mx) } }; }
  const R = ["setter", "outside", "middle", "opposite", "outside", "middle", "libero"], mk = () => ({ players: R.map((r, i) => ({ name: r + i, number: i + 1, h: 1.02, w: 1, lefty: i === 3 })) });
  say("match");   let hits = 0, pts = 0; const m = new Match(clips, { formations: ["5x1", "5x1"], random: randf, points: 25, level: 0.6, mode: null, beginner: false, teams: [mk(), mk()], onEvent: (k, d) => { if (k === "point") console.log("@@ PONTO " + d.why + " n=" + m.touch.n); if (k === "hit") hits++; if (k === "point") pts++; } });
  say("mem " + (System.getMemoryStats().used >> 10) + " KB");
  let max = 0, sum = 0, n = 0; const line = L.length; L.push("");
  for (let j = 0; j < 100000; j++) { const t1 = Timer.new(); m.step(0.0333333); const d = Timer.getTime(t1); Timer.destroy(t1); sum += d; n++; if (d > max) max = d;
    if (n === 60) { L[line] = "t=" + (m.t | 0) + " " + m.state + " passo medio " + (sum / 60 / 100 | 0) / 10 + " ms, pior " + (max / 100 | 0) / 10 + " | toques " + hits + " pontos " + pts; console.log("@@ " + L[line]); show(); if ((m.t | 0) % 8 === 0) L.splice(line + 1, 0, L[line]), L.length = Math.min(L.length, 16); sum = n = max = 0; } }
} catch (e) { say("ERRO " + e); (e.stack || "").split("\n").slice(0, 10).forEach(say); while (true) show(); }
