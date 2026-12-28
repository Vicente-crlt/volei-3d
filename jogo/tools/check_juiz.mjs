// Juiz, desafio e cartões: confere as regras oficiais em muitas partidas inteiras, sem desenhar nada.
//   node tools/check_juiz.mjs [parte 0 a 4]
import { clips } from "./_lib.mjs"; import { Rng } from "../src/career/rng.js"; import { RAPIDO } from "../data/times_rapido.js"; import { Match, FICHA } from "../src/match.js"; import { comJuiz, DESAFIOS } from "../src/juiz.js"; import { dupla } from "../src/dupla.js";
const parte = +(process.argv[2] || 0), cont = {}, soma = (k, n = 1) => (cont[k] = (cont[k] || 0) + n); let testes = 0, ruim = 0;
const ok = (c, t) => { testes++; if (!c) { ruim++; if (ruim < 12) console.log("FALHA", t); } };
const times = () => RAPIDO.map((T) => ({ ...T, players: T.players.map((p) => ({ ...p })) }));
const zero = () => ({ mx: 0, mz: 0, press: {}, wheel: 0, aimYaw: 0, aimPitch: -0.1, lHeld: 0, forca: false });
function jogo(sem, o = {}, dedo = null) {
  const R = new Rng(sem), Base = o.pessoas ? dupla(Match) : Match, ev = []; let M = null, usados = [0, 0], placar = null, marca = "";
  M = new (comJuiz(Base))(clips, { teams: times(), points: 25, sets: 3, level: 0.6, ...o, random: () => R.next(), onEvent: (k, d) => { if (!M) return; ev.push(k);
    if (k === "set") { usados = [0, 0]; marca = ""; } if (k === "point") soma(d.pena ? "ponto de punição" : "pontos");
    if (k === "marca") { placar = d.antes.T.map((x) => x[0]); if (d.real !== d.chamou) soma("marcação errada"); if (d.duvida) soma("lance duvidoso"); if (d.mark) ok(d.mark.gap <= 0 === d.mark.in, "marca da bola"); }
    if (k === "desafio" && d.fase === "escolha") { soma("desafio"); ok(usados[d.T.i] < DESAFIOS, "desafio sem ter direito"); ok(M.arb.lance.chamou !== d.T.i, "desafiou ponto próprio"); }
    if (k === "desafio" && d.fase === "perdeu") { soma("desafio perdido no tempo"); usados[d.T.i]++; }
    if (k === "veredito") { soma(d.certo ? "desafio certo" : d.nada ? "inconclusivo" : "desafio errado"); if (!d.certo && !d.nada) usados[d.T.i]++; ok(d.resta === DESAFIOS - usados[d.T.i], "conta de desafios"); M._v = { d, placar: [...placar] }; }
    if (k === "desafio" && d.fase === "fim") { const v = M._v, vence = v.d.certo ? v.d.L.real : v.d.L.chamou, q = [...v.placar]; q[vence]++; ok(q[0] === M.teams[0].score && q[1] === M.teams[1].score, "placar depois do desafio " + q + " " + M.teams.map((T) => T.score)); ok(M.nextServe === vence, "saque depois do desafio"); }
    if (k === "cartao") { soma(d.g); M._c = { d, s: M.teams.map((T) => T.score), n: d.num, k: M.players.indexOf(d.p), sets: M.setNo }; if (d.g === "amarelo") ok(M.arb.dado[d.T.i].v === 1, "amarelo antes da advertência"); }
    if (k === "cartaoFim") { const c = M._c, O = 1 - c.d.T.i; if (c.d.g === "vermelho" && !M.arb.pena.length) { ok(M.teams[O].score === c.s[O] + 1 && M.nextServe === O, "vermelho dá ponto e saque"); } if (/expulso|fora/.test(c.d.g)) { ok(M.players[c.k].num !== c.n, "expulso continua em quadra"); ok(M.teams.every((T, i) => T.score === c.s[i]), "expulsão mexeu no placar"); } if (/verbal|amarelo/.test(c.d.g)) ok(M.teams.every((T, i) => T.score === c.s[i]), "aviso mexeu no placar"); }
  } });
  let n = 0, h = 0; for (; n < 60 * 60 * 150 && M.state !== "over"; n++) {
    if (dedo) dedo(M, n); M.step(1 / 60); if (n % 30) continue; for (const p of M.players) h = (h * 31 + Math.round((p.x + p.z) * 1000)) | 0;
    for (const T of M.teams) { const nums = T.players.map((p) => p.num); ok(new Set(nums).size === nums.length, "número repetido"); ok(M.court(T).length === 6, "time com menos de seis"); ok(M.arb.fora.every((f) => f.time !== T.i || !nums.includes(f.num)), "expulso voltou antes da hora"); }
  }
  ok(M.state === "over", "partida não acabou"); soma("partidas"); soma("segundos", n / 60); return { M, h, ev, n };
}
if (parte === 0) for (let i = 0; i < 9; i++) jogo("j" + i);
// time nervoso: força todos os degraus dos cartões
if (parte === 1) { const P = comJuiz(Match).prototype, t0 = P.temperamento; P.temperamento = function (T, q) { return t0.call(this, T, 0.14 + q); }; for (let i = 0; i < 7; i++) jogo("n" + i); P.temperamento = t0; }
// pessoa: desafia tudo, reclama sempre, às vezes deixa o tempo passar; e a mesma sequência de botões dá o mesmo jogo
if (parte === 2) {
  const dedo = (M, n) => { const I = zero(), R = (n * 7919) % 101; M.input = I; if (M.state === "serve" && M.server === M.ctl && M.wait > 1.5) I.press.jump = true; if (M.state === "dead") { if (R < 4) I.press.desafia = true; if (R > 95) I.press.reclama = true; if (M.arb.fase === "escolha" && M.setNo !== 2 && R > 50 && R < 54) I.press["d" + (1 + (n % 3))] = true; } };
  for (let i = 0; i < 4; i++) { const a = jogo("p" + i, { mode: i % 2 ? "team" : "player", role: "outside", beginner: true, points: 15 }, dedo), b = jogo("p" + i, { mode: i % 2 ? "team" : "player", role: "outside", beginner: true, points: 15 }, dedo); ok(a.h === b.h && a.n === b.n, "jogo repetido saiu diferente"); }
}
if (parte === 3) {
  const dedo = (M, n) => M.guardado.forEach((g, i) => { const I = zero(), R = (n * 7919 + i * 31) % 101; g.input = I; if (M.state === "serve" && M.server === g.human && M.wait > 1.5) I.press.jump = true; if (M.state === "dead") { if (R < 3) I.press.desafia = true; if (R > 96) I.press.reclama = true; if (M.arb.fase === "escolha" && R > 50 && R < 54) I.press.d1 = true; } });
  for (let i = 0; i < 3; i++) { const o = { mode: "player", role: "outside", beginner: true, points: 15, pessoas: [{ t: 0, k: 1 }, { t: 1, k: 1 }, { t: 0, k: 0 }] }, a = jogo("c" + i, o, dedo), b = jogo("c" + i, o, dedo); ok(a.h === b.h, "coop repetido saiu diferente"); ok(a.M.guardado.every((g) => g.human && a.M.players.includes(g.human)), "pessoa ficou sem jogador"); }
  // sem vídeo o juiz nunca erra e ninguém desafia
  const antes = { ...cont }; jogo("s", { video: false }); ok((cont["marcação errada"] || 0) === (antes["marcação errada"] || 0) && (cont.desafio || 0) === (antes.desafio || 0), "sem vídeo houve erro ou desafio");
}
// com banco e técnico, como no profissional: o atleta da carreira expulso assiste e volta no set seguinte; desclassificado não volta
if (parte === 4) {
  const { geraTime } = await import("../src/career/teams.js"), R = new Rng("banco");
  const time = (n, eu) => { const T = geraTime(R, 62, { id: n, name: n }), B = geraTime(R, 58, { id: n + "b", name: n }); T.players.forEach((p, i) => (p.number = i + 1)); T.banco = [0, 1, 2, 3, 6].map((k, i) => ({ ...B.players[k], number: 10 + i })); if (eu) T.players[1].id = "eu"; return T; };
  for (const [g, quem] of [["expulso", 1], ["fora", 1], ["expulso", 6], ["fora", 3], ["vermelho", 1]]) {
    let feito = 0, voltou = false; const dedo = (M) => { M.input = M.ctl ? zero() : null; if (M.input && M.state === "serve" && M.server === M.ctl && M.wait > 1.5) M.input.press.jump = true; if (!feito && M.state === "dead" && !M.arb.fase && M.teams[0].score > 3) { feito = M.setNo; M.arb.fila.push({ k: quem, g }); } if (feito && quem === 1 && g !== "vermelho" && !M.arb.fila.length && !M.arb.fase && M.state === "serve") { const la = M.court(M.teams[0]).some((p) => p.id === "eu") || M.teams[0].players.some((p) => p.id === "eu"); if (M.setNo === feito) ok(!la && !M.human, g + ": continuou jogando"); else if (g === "fora") ok(!la && !M.human, "desclassificado voltou"); else { ok(la && M.human?.id === "eu" && M.ctl === M.human, "não voltou no set seguinte"); voltou = true; } } };
    const { M } = jogo("b" + g + quem, { mode: "player", role: "outside", beginner: true, points: 15, sets: 5, tecnico: true, teams: [time("Azul", true), time("Verde")] }, dedo); ok(feito > 0, "não chegou a punir"); if (g === "expulso" && quem === 1) ok(voltou, "ninguém voltou"); const ids = M.teams.flatMap((T) => [...T.players, ...T.banco].map((p) => p.id)); ok(new Set(ids).size === 24, "elenco com atleta repetido ou sumido");
  }
}
void FICHA; console.log(Object.entries(cont).map(([k, v]) => `${k}: ${Math.round(v)}`).join(", ")); console.log(ruim ? `FALHA em ${ruim} de ${testes}` : `tudo certo, ${testes} conferências`); process.exit(ruim ? 1 : 0);
