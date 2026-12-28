// Mede o ataque bruto: velocidade e quantos são defendidos. Uso: node tools/mede_forca.mjs [jogo] [partidas]
import fs from "node:fs";  import { Rng } from "../src/career/rng.js";
const { Lazer } = await import("../src/lazer.js");
const W = {}; const jogo = process.argv[2] || "futmesa", am = JSON.parse(fs.readFileSync("assets/anims.json")), clips = Object.fromEntries(am.anims.map((c) => [c.name, c])), S = { bruta: [0, 0, 0, 0], normal: [0, 0, 0, 0] };   // golpes, soma da velocidade, tocados, erros
for (let k = 0; k < +(process.argv[3] || 5); k++) { const R = new Rng("f" + k); let at = null; const fecha = (toca, erro, why) => { if (!at) return; if (erro && at.b) W[why + " " + at.k] = (W[why + " " + at.k] || 0) + 1; const x = S[at.b ? "bruta" : "normal"]; if (toca) x[2]++; if (erro) x[3]++; at = null; };
  const M = new Lazer(clips, { jogo, mode: "watch", level: 0.55, random: () => R.next(), teams: [0, 1].map((i) => ({ name: "T" + i, players: [0, 1].map(() => ({ sk: 0.7, h: 1.03 })) })), onEvent: (e, d) => { if (e === "point") fecha(false, at && d.team !== at.i, d.why); } });
  const b0 = M.bate.bind(M); M.bate = (P, A, q) => { if (at && A.p.T.i !== at.i) fecha(true); b0(P, A, q); const s = M.ball.shot; if (s?.kind === "atk" && !A.so && !A.tec.curta) { at = { k: A.k, b: s.bruta, i: A.p.T.i }; const x = S[s.bruta ? "bruta" : "normal"]; x[0]++; x[1] += s.speed; } };
  while (M.state !== "over" && M.t < 700) M.step(1 / 60); }
for (const k in S) { const [n, v, t, e] = S[k]; console.log(jogo, k, n, "golpes,", (v / n * 3.6).toFixed(0), "km/h, defendidos", (100 * t / n).toFixed(0) + "%, erros", (100 * e / n).toFixed(0) + "%"); }
if (process.argv[4]) console.log(W);
