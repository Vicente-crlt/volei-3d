// MOTOR=caminho roda com outra versão do motor. Botão apertado cedo e insistência: a pessoa aperta R assim que a bola sai do outro lado (ou nunca aperta nada) e o jogo tem que tocar na bola.
import fs from "fs"; const { Match } = await import(process.env.MOTOR || "../src/match.js");
const am = JSON.parse(fs.readFileSync(new URL("../assets/anims.json", import.meta.url))), clips = {}, mx = (p) => p && [-p[0], ...p.slice(1)];
for (const c of am.anims) { clips[c.name] = c; if (/^(spike|serve|set_onehand|ritual|dive|set_dive|fist|dig_foot|set_foot)/.test(c.name)) c.left = { ...c, root: c.root?.map(mx), ball: c.ball && { ...c.ball, cp: mx(c.ball.cp), path: c.ball.path?.map(mx), carry: c.ball.carry?.map(mx) } }; }
const h = { setter: 1.01, outside: 1.03, middle: 1.08, opposite: 1.05, libero: 0.97 }, roles = ["setter", "outside", "middle", "opposite", "outside", "middle", "libero"], mk = () => ({ players: roles.map((r, i) => ({ name: r + i, number: i + 1, h: h[r], w: 1, lefty: i === 3 })) });
const roda = async () => { for (const [nome, role, beginner] of [["cedo", "outside", false], ["cedo", "libero", true], ["cedoL", "setter", false], ["bloqueio", "middle", false], ["cedoAtaque", "outside", true], ["parado", "outside", false], ["parado", "setter", true]].filter((x) => !process.env.SO || process.env.SO.split(",").includes(x[0]))) {
  let s = 77; const random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; const R = { apertou: 0, tocou: 0, blocos: 0, blocoNoTempo: 0, ataques: 0, passadas: 0, pontos: [0, 0] }; let m, ult = null;
  const novo = () => new Match(clips, { teams: [mk(), mk()], random, points: 25, level: 0.6, mode: "player", role, beginner, onEvent: (k, d) => { if (k === "hit" && d.kind === "spike" && d.p === m?.human) R.ataques++; if (k === "point" && m) R.pontos[d.team ?? 0]++; } });
  m = novo(); for (let i = 0; i < 60 * +(process.env.SEG || 500); i++) { const I = (m.input ||= { mx: 0, mz: 0, press: {}, wheel: 0, aimYaw: 0, aimPitch: -0.1, lHeld: 0 }), p = m.human, S = m.ball.shot, T = m.teams[0]; I.press = {}; I.mx = I.mz = 0; I.run = true;
    if (p.on) { if (m.state === "serve" && m.server === p && m.wait > 1.5) I.press.jump = true; if (m.state === "toss" && m.server === p && p.act?.t > p.act?.c.ball.hit - 0.1 && p.swing == null) I.press.jump = true;
      if (nome !== "parado") { const N = T.next, to = N?.p === p ? N.stand : T.attack?.p === p ? null : p.tgt; if (to && !p.buf) { const d = Math.hypot(to.x - p.x, to.z - p.z); if (d > 0.1) { I.mx = (to.x - p.x) / Math.max(d, 0.5); I.mz = (to.z - p.z) / Math.max(d, 0.5); } } }
      if (S !== ult && m.state === "rally" && S) { ult = S;   // um aperto só, no instante em que a bola sai
        if (nome === "cedo" && S.side === 0 && T.n === 0) { I.press.receive = true; m.esp = true; } if (nome === "cedoL" && S.side === 0 && T.n === 0) I.press.set = true; if (nome === "bloqueio" && S.side === 1 && p.front) I.press.jump = true; if (nome === "cedoAtaque" && S.side === 0 && T.n === 0) I.press.jump = true; }
      if (nome === "cedoAtaque" && p.act?.human && p.act.swing == null && p.act.t > p.act.c.ball.hit - 0.12) I.press.jump = true; }
    const N0 = T.next; m.step(1 / 60); if (T.attack?.p === p && m.ball.shot?.kind === "set" && m.ball.shot !== m.ps) { m.ps = m.ball.shot; R.passadas++; }
    // a bola foi da pessoa? conta uma vez por jogada e olha quem tocou primeiro depois disso
    if (N0?.p === p && m.dela !== m.touch.n + "|" + m.stats.rallies + "|" + (m.voltas || 0) && !m.espera) { m.dela = m.touch.n + "|" + m.stats.rallies + "|" + (m.voltas || 0); m.espera = m.ball.shot; R.apertou++; }
    if (m.espera && m.ball.shot !== m.espera) { if (m.ball.shot?.by === p || m.ball.hold === p) R.tocou++; else if (m.ball.shot?.by?.T === T) R.companheiro = (R.companheiro || 0) + 1; m.espera = null; m.voltas = (m.voltas || 0) + 1; }
    if (p.act?.name.startsWith("spike") && p.act !== m.us) { m.us = p.act; R.saltos = (R.saltos || 0) + 1; }
    if (p.act?.block && p.act !== m.ub) { m.ub = p.act; R.blocos++; const X = m.attackT; if (X && Math.abs(m.t + 0.72 - X.tb) < 0.2) R.blocoNoTempo++; } if (m.state === "over") m = novo(); }
  console.log(nome, role, beginner ? "iniciante" : "normal", JSON.stringify(R), JSON.stringify(m.stats.air || {}).slice(0, 120));
}
};
if (process.env.SO) await roda(); else { const { spawn } = await import("child_process"); await Promise.all(["cedo", "cedoL", "bloqueio,cedoAtaque", "parado"].map((so) => new Promise((ok) => spawn(process.execPath, [process.argv[1]], { env: { ...process.env, SO: so }, stdio: "inherit" }).on("close", ok)))); }
