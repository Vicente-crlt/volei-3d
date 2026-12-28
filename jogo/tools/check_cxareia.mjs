// NPCs batendo de primeira na areia. FORCA=1 faz o terceiro toque dos dois times devolver de graça. Uso: node tools/check_cxareia.mjs [semente]
import { clips } from "./_lib.mjs"; import { Lazer } from "../src/lazer.js"; import { Rng } from "../src/career/rng.js";
const mk = (i) => ({ players: [0, 1].map((k) => ({ name: "p" + i + k, num: k + 1, h: 1.02, w: 1, sk: 0.7 })) });
for (const forca of [1, 0]) { const r = new Rng("cxa" + (process.argv[2] || 1)), m = new Lazer(clips, { jogo: "areia", mode: "watch", level: 0.7, points: 999, teams: [mk(0), mk(1)], random: () => r.next(), onEvent() {} }), N = { devolvida: 0, perto: 0, foi: 0, bateu: 0 }; let S0, X = null, op = [];
  for (let i = 0; i < 60 * 900; i++) { if (forca && m.plano?.n === 3 && !m.plano.so && !m.plano.feito) { const o = m.opcoes(m.plano.p, "l").sort((a, b) => b.nota - a.nota)[0]; if (o) m.plano = { ...o, n: 3, S: m.ball.shot, so: true }; }
    m.step(1 / 60); const S = m.ball.shot; if (S !== S0) { if (X && S?.by === X.p && S.kind === "atk" && !S.solta) N.bateu++; X = null; S0 = S; if (S && m.state === "rally" && m.n === 0 && (S.kind === "pass" || S.solta)) { N.devolvida++; const T = m.vez(), p = T?.players[0]; if (p && m.graca(p)) { N.perto++; op.push(T.players.map((q) => m.opcoes(q, "a").filter((o) => o.inicio > m.t).length).join("/")); } } }
    if (!X && m.plano?.n === 1 && m.plano.direto && m.plano.S === S) { X = m.plano; N.foi++; } }
  console.log(forca ? "forçando" : "normal", JSON.stringify(N), "opções:", op.slice(0, 12).join(" "), m.teams.map((t) => t.score).join("x")); }
