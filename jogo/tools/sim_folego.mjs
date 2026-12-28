// Fôlego e moral ao longo de uma partida: node tools/sim_folego.mjs <resistência> <liderança A> [sets] [semente]
import { Rng } from "../src/career/rng.js"; import { geraTime } from "../src/career/teams.js"; import { joga } from "./_lib.mjs";
const [, , res = 50, lid = 50, sets = 3, sem = 1] = process.argv.map(Number), R = new Rng("folego" + sem), ts = [geraTime(R, 60, { name: "A" }), geraTime(R, 60, { name: "B" })];
for (const t of ts) for (const p of t.players) { p.attrs.resistencia = res; p.attrs.lideranca = 50; } for (const p of ts[0].players) p.attrs.lideranca = lid;
const L = []; let mo = [0, 0], n = 0, alto = [0, 0]; const reg = () => L.push(m.players.slice(0, 7).map((p) => p.gas.toFixed(2)).join(" ")); let m = null;
joga({ teams: ts, sets: sets * 2 - 1, onEvent: (k) => { if (!m) return; if (k === "set" || k === "over") reg(); if (k === "point") { n++; m.teams.forEach((t, i) => { mo[i] += t.moral; alto[i] = Math.max(alto[i], Math.abs(t.moral)); }); } } }, R.fork("j"), { cada: (x) => (m = x), max: 9000 });
console.log(`resistência ${res}, liderança ${lid} x 50: placar de sets ${m.teams[0].sets} x ${m.teams[1].sets}, ${(m.t / 60).toFixed(0)} min, moral média ${mo.map((x) => (x / n).toFixed(2)).join(" x ")}, maior ${alto.map((x) => x.toFixed(2)).join(" x ")}\n  fôlego (lev pon cen opo pon cen líb) ao fim de cada set:\n  ${[...new Set(L)].join("\n  ")}`);
