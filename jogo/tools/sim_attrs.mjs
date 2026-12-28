// Mede a ligação dos atributos com o motor.
//   node tools/sim_attrs.mjs nivel <nívelA> <nívelB> <segundos> [semente]     pontos ganhos por A (só computador)
//   node tools/sim_attrs.mjs atributo <nome> <posição ou todos> <valor> <sets> [modo]   súmula de um atleta com o atributo nesse valor
import { Rng } from "../src/career/rng.js"; import { geraTime, VAGAS } from "../src/career/teams.js"; import { geral } from "../src/career/attributes.js"; import { soma, zerada, nota } from "../src/career/stats.js"; import { joga, chanceJogo } from "./_lib.mjs";
const [, , que, ...a] = process.argv, ATR = process.env.ATR;   // ATR=lideranca: times iguais, só esse atributo muda. Em resistencia o set começa com o fôlego do fim de uma partida longa
if (que === "nivel") {   // joga por `n` segundos de relógio e devolve pontos ganhos e jogados
  const [A, B, n, sem = 1] = a.map(Number), R = new Rng(`nivel${A}-${B}-${sem}`); let g = 0, t = 0; const fim = Date.now() + n * 1000;
  for (let i = 0; Date.now() < fim; i++) { const lado = i % 2, ts = [geraTime(R, ATR ? 60 : A, { name: "A" }), geraTime(R, ATR ? 60 : B, { name: "B" })]; if (ATR) ts.forEach((t, k) => t.players.forEach((p) => { const v = k ? B : A; p.attrs[ATR] = v; if (ATR === "resistencia") p.energia = 1 - (1.7 - v * 0.014) * 0.5; })); if (lado) ts.reverse(); const m = joga({ teams: ts, points: 12 }, R.fork("p" + i)); g += m.teams[lado].score; t += m.teams[0].score + m.teams[1].score; }
  console.log(JSON.stringify({ A, B, g, t }));
} else {
  const [nome, role, valor, n, modo] = a, b = zerada(); let v = 0, vel = 0;
  for (let i = 0; i < +n; i++) { const R = new Rng("atr" + i), ts = [geraTime(R, 55, { name: "A" }), geraTime(R, 55, { name: "B" })], k = VAGAS.indexOf(role), quem = role === "todos" ? [0, 1, 2, 3, 4, 5, 6] : [k]; for (const j of quem) ts[0].players[j].attrs[nome] = +valor; const m = joga({ teams: ts, mode: modo || null, role }, R.fork("p")); if (m.winner === 0) v++; for (const j of quem) soma(b, m.players[j].box); vel += quem.reduce((x, j) => x + m.salto(m.players[j]), 0) / quem.length; }
  const p = (x, y) => (y ? +((x / y) * 100).toFixed(0) + "%" : "-"); console.log(`${nome} ${role} ${valor} ${modo || "ia"}`.padEnd(34), `vence ${p(v, +n)} | ataque ${p(b.atkPt, b.atk)} erro ${p(b.atkErr, b.atk)} (${b.atk}) | ace ${p(b.ace, b.srv)} erro ${p(b.srvErr, b.srv)} (${b.srv}) | passe ${(b.recQ / Math.max(1, b.rec)).toFixed(2)} erro ${p(b.recErr, b.rec)} (${b.rec}) | defesa erro ${p(b.digErr, b.dig)} (${b.dig}) | bloq ${b.blk} | assist ${p(b.ast, b.set)} (${b.set}) | salto ${((vel / n) * 100).toFixed(1)} cm`);
}
