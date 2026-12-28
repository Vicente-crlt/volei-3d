// Vôlei 3D para PlayStation 2: partida (match.js), câmera, controle, placar, menu e sons
import { Match, SERVES, randf, seedf } from "./match.js"; import { Lazer } from "./lazer.js"; import { Treino, PEDIDA } from "./treino.js"; import { META, LEFT, HW, loadAnims, malha, pano, files, solta, larga, esquece, veste, pronto } from "./jogador.js"; import { SW, SH, KY, z3d, loadCourt, altura, mark, room, flushMarks, ball, net, longe, loadPraia, praia, mesaPraia, redePraia } from "./cena.js"; import { F, txt, box, menu, carregando, abrir, aviso, opcao, vol } from "./menu.js"; import * as CR from "./carr.js";
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), fr = (v) => typeof v === "number" ? (Number.isInteger(v) ? v : Math.fround(v)) : Array.isArray(v) ? v.map(fr) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fr(x)])) : v;
const rgb = (h, a) => Color.new((h >> 16) & 255, (h >> 8) & 255, h & 255, a === undefined ? 128 : a), WHITE = rgb(0xffffff), NAVY = rgb(0x0b2545), NAVYT = rgb(0x0b2545, 96), YEL = rgb(0xf2c200), GRAY = rgb(0xb9c8dc), RED = rgb(0xc8322b), PINK = rgb(0xff9d8a), CREAM = rgb(0xffe27a), GREEN = rgb(0x0b7a4b), DARK = rgb(0x10233f), TEAL = rgb(0x1d6f78), WOOD = rgb(0xd98a4b), BLUE2 = rgb(0x1b3a63), GOLD = rgb(0xe0a800), FUNDO = rgb(0x1b2735), CEU = rgb(0x2f7fc4);
const flip = () => Screen.flip(), loading = (s, k) => { carregando(s, k); flip(); };
for (let i = 0; i < 3; i++) { Screen.clear(TEAL); flip(); }   // o primeiro quadro depois da troca de modo sai no tamanho antigo e escreve sobre as imagens: gasta antes de desenhar qualquer uma
loading("Carregando as animações", 0.05); loadAnims(); loading("Montando a quadra", 0.2); loadCourt(); for (let n = 0; n < 14; n++) { loading("Chamando os jogadores", 0.3 + n * 0.045); const [m, t] = files(n < 7 ? 0 : 1, n % 7); malha(m); pano(t); } loading("Aquecendo", 0.95);
const S = {}; try { for (const n of ["toque", "batida", "chao", "apito", "torcida"]) S[n] = Sound.Sfx(n + ".adp"); } catch (e) { console.log("@@ som: " + e); } const snd = (n, v) => { const s = S[n]; const q = vol(n); if (s && q > 0) { s.volume = clamp(v * q * 100, 3, 100) | 0; s.play(); } };
const mx = (p) => p && [0 - p[0], p[1], p[2]], clips = {}; for (const c of fr(META.anims)) { clips[c.name] = c; if (LEFT.test(c.name)) c.left = { ...c, root: c.root?.map((p) => [0 - p[0], ...p.slice(1)]), ball: c.ball && { ...c.ball, cp: mx(c.ball.cp), path: c.ball.path?.map((p) => [0 - p[0], ...p.slice(1)]), carry: c.ball.carry?.map((p) => [0 - p[0], ...p.slice(1)]) } }; }
// ---------------------------------------------------------------- times
const NAMES = [["Rafa", "Téo", "Breno", "Caio", "Davi", "Igor", "Nico"], ["Otto", "Yuri", "Levi", "Hugo", "Enzo", "Ravi", "Leo"]], ROLES = ["setter", "outside", "middle", "opposite", "outside", "middle", "libero"], NUM = [[1, 7, 12, 9, 10, 4, 2], [5, 8, 14, 11, 3, 16, 6]], LEFTY = [[0, 0, 0, 1, 0, 0, 0], [0, 1, 0, 1, 0, 0, 0]], TN = ["Tubarões", "Falcões"];
const teamData = (i) => ({ players: ROLES.map((role, k) => ({ name: NAMES[i][k], number: NUM[i][k], h: HW[k][0], w: HW[k][1], lefty: !!LEFTY[i][k] })) });
let M = null, avs = [], opt = {}, playing = false, sayS = "", sayC = WHITE, sayT = 0, lineD = null, lineT = 0, whT = 0, overT = 0, camK = 1; const say = (t, c, s) => { sayS = t; sayC = c || WHITE; sayT = s || 1.7; };
const I = { mx: 0, mz: 0, run: false, press: {}, wheel: 0, aimYaw: 0, aimPitch: -0.14, lHeld: 0 };
// ---------------------------------------------------------------- praia: dois contra dois, descalços, com ou sem camisa
const CAB = ["f", "c", "s", "b"];
function timesDaPraia(o) {
  const n = o.level, faz = (i, k, eu) => ({ name: NAMES[i][k], num: NUM[i][k], h: HW[k][0], w: HW[k][1], sk: eu ? 0.8 : i ? 0.2 + n * 0.6 + (o.jogo === "futmesa" ? 0.3 : o.jogo === "voleimesa" ? 0.15 : o.jogo === "futvolei" ? 0.05 + 0.5 * n : 0) : 0.62, lefty: eu ? o.hand === "L" : !!LEFTY[i][k], look: (eu || (!i && k === 0) ? o.camisa === "sem" : k === 0) ? ["pn" + CAB[(k + i * 2) % 6], "n" + i + k] : ["pu" + CAB[(k + i * 2) % 6], "u" + i + k] });
  return [{ name: TN[0], players: [faz(0, 1, true), faz(0, 0)] }, { name: TN[1], players: [faz(1, 1), faz(1, 0)] }];
}
function jogaPraia(o) {
  opt = { ...o, lazer: true, mode: o.ver ? "watch" : "player" }; M = null; std.gc(); loadPraia();
  M = new Lazer(clips, { jogo: o.jogo, mode: o.ver ? "watch" : "player", level: o.level, beginner: o.help, teams: o.teams || timesDaPraia(o), random: o.sorte || randf, sabe: o.sabe, points: o.points, onEvent });
  solta(); avs = M.players.map((p, i) => { let a; if (p.l) { loading("Indo para a praia", 0.3 + i * 0.15); a = veste(p.l, KY); } else { a = pronto(p.look[0], p.look[1], KY); a.medida(p.h, p.w); } a.pl = p; a.lefty = p.lefty; return a; }); esquece(); longe(true);
  I.aimYaw = 0; I.aimPitch = -0.14; I.press = {}; I.golpe = null; I.forca = false; playing = true; camK = 1; lineD = null; overT = 0; say(M.J.nome, WHITE, 1.6);
}
function start(o) {
  aviso.car = !!o.car; if (o.jogo) return jogaPraia(o); longe(false); opt = o; const teams = o.teams || [teamData(0), teamData(1)]; if (o.mode === "player" && !o.teams) teams[0].players[ROLES.indexOf(o.role)].lefty = o.hand === "L"; M = null; std.gc();   // os bonecos nunca são descartados: o motor corrompe a memória ao liberar os ossos
  M = new (o.drill ? Treino : Match)(clips, { drill: o.drill, net: o.net, tecnico: o.tecnico, noBanco: o.noBanco, entra: o.entra, random: o.sorte || randf, mode: o.mode === "watch" ? null : o.mode, role: o.role, points: o.len[0], sets: o.len[1], level: o.level, formations: [o.form, o.form2], beginner: o.help, teams, onEvent });
  altura(M.net); solta(); roupas = o.teams ? o.teams.map((T) => { const R = {}; for (const p of T.players.concat(T.banco || [])) R["" + p.id] = p.l; return R; }) : null; nomes = o.teams ? o.teams.map((T) => T.name) : TN; cores = o.teams ? o.teams.map((T) => rgb(T.cor)) : [YEL, RED]; pula = false; fila = []; painel = false;
  avs = M.players.map((p, i) => { let a; if (o.teams) { loading("Vestindo os times", 0.1 + i * 0.06); a = veste(o.teams[p.T.i].players[p.k].l, KY); } else { const [m, t] = files(p.T.i, p.k); a = pronto(m, t, KY); a.medida(HW[p.k][0], HW[p.k][1]); } a.pl = p; a.lefty = p.lefty; return a; }); esquece(); if (o.drill) say(o.aviso, WHITE, 3.2); I.aimYaw = 0; I.aimPitch = -0.14; I.press = {}; I.forca = false; playing = true; camK = 1; if (!o.drill) sayT = 0; lineD = null; overT = 0;
}
let roupas = null, nomes = TN, cores = [YEL, RED], pula = false, fila = [], painel = false; const esperando = () => M !== null && !opt.lazer && !!M.o.noBanco && !M.entrei;
function onEvent(k, d) {
  if (opt.drill) { if (k === "hit") snd(d.power > 0.6 ? "batida" : "toque", 0.4 + d.power * 0.6); if (k === "floor") snd("chao", 0.8); if (k === "treino") say(d.txt, d.v >= 0.7 ? CREAM : d.v >= 0.3 ? WHITE : PINK, 0.9); if (k === "aviso" || k === "setType") say(d.name, WHITE, 0.8); if (k === "over") { say("Fim do treino", WHITE, 1.4); snd("apito", 0.45); overT = 1.4; } return; }
  if (k === "troca") { const i = avs.findIndex((a) => a.pl === d.p); if (i >= 0 && roupas) { larga(avs[i]); const a = veste(roupas[d.T.i]["" + d.p.id], KY); esquece(); a.pl = d.p; a.lefty = d.p.lefty; avs[i] = a; } if (d.eu) { pula = false; camK = 1; snd("apito", 0.45); say("Você entrou!", CREAM, 1.8); } else if (!pula) say("Troca: entra " + d.entra + ", sai " + d.sai, WHITE, 1.5); return; }
  if (k === "tempo") { if (!pula) { snd("apito", 0.45); say("Tempo: " + d.T.name, WHITE, 2.6); } return; } if (k === "set" && opt.parciais) opt.parciais.push([d.a, d.b]); if (pula && k !== "over") return;
  if (opt.foto && k === "hit" && d.kind === opt.foto) opt.para = 3;   // teste: congela no toque pedido
  if (k === "hit") snd(d.kind === "spike" || d.kind === "serve" || d.kind === "block" || d.power > 0.6 ? "batida" : "toque", 0.4 + d.power * 0.6); if (k === "floor") { snd("chao", 0.8); lineD = d; lineT = 2.6; }
  if (k === "newRally") { lineD = null; whT = 0.5; } if (k === "point") { say(d.why, d.team ? PINK : CREAM, 1.9); snd("torcida", 0.9); snd("apito", 0.45); }
  if (k === "pede") say(d.name || d.nome, YEL, 0.9); if (k === "quica") snd("chao", 0.4); if (opt.lazer) { if (k === "over") { aviso.s = placar(); say(M.J.roda ? "Fim: " + M.teams[0].score + " pontos" : M.teams[0].score > M.teams[1].score ? "Vitória!" : "Fim de jogo", CREAM, 2.4); overT = 2.4; } return; }
  if (k === "aviso") say(d.name, WHITE, 0.9); if (k === "rodizio" && opt.mode === "player" && d.p) say(d.p.on ? "Rodou: você na posição " + (d.p.pos + 1) : "Rodou: o líbero entrou no seu lugar", WHITE, 1.8);
  if (k === "setType") say(d.name, WHITE, 0.7); if (k === "set") say("Set: " + d.a + " x " + d.b, WHITE, 2.6); if (k === "over") { aviso.s = nomes[d.team] + (opt.teams ? " venceu" : " venceram"); say(aviso.s + "!", CREAM, 2.6); overT = 2.6; }
}
// ---------------------------------------------------------------- controle: analógico esquerdo anda, direito mira
let fake = null; const pad = Pads.get(), J = (b) => fake === null ? pad.justPressed(b) : (fake & b) !== 0, H = (b) => pad.pressed(b) || (fake !== null && (fake & b) !== 0), axis = (v) => { const a = Math.abs(v); return a < 26 ? 0 : (v < 0 ? 0 - 1 : 1) * Math.min(1, (a - 26) / 88); }; let setHeld = 0, combo = 0, comboT = 0, quer = null;
// levantamento com botões: L1 frente, R1 trás, L2 chutada, R2 central, L1+R2 china na frente, R1+R2 china atrás, círculo pipe, L2+R2 central de minus tempo, L1+R1 pipe de minus tempo
const qual = (m) => (m & 12) === 12 ? "quick0" : (m & 3) === 3 && !(m & 8) ? "pipe0" : m & 8 ? (m & 1 ? "chinaF" : m & 2 ? "china" : "quick") : m & 4 ? "shoot" : m & 2 ? "back" : m & 1 ? "high" : "pipe";
function levanta(dt, P) {
  const N = M.teams[0].next, vez = M.state === "rally" && N && N.p === M.ctl && N.n === 1 && !N.started && !M.ctl.buf; if (!vez) { combo = 0; quer = null; return false; }
  const m = (J(Pads.L1) ? 1 : 0) + (J(Pads.R1) ? 2 : 0) + (J(Pads.L2) ? 4 : 0) + (J(Pads.R2) ? 8 : 0) + (J(Pads.CIRCLE) ? 16 : 0); if (m) { if (!combo) comboT = 0.13; combo = combo | m; quer = null; }
  if (combo) { comboT -= dt; if (comboT <= 0 || (combo & 8 && combo & 7) || (combo & 3) === 3) { quer = qual(combo); combo = 0; } } if (quer) { I.setType = quer; I.lHeld = 0; P.set = true; } return true;   // repete até dar o tempo da bola
}
// no saque e no ataque o analógico direito é o mouse do PC: a mira anda pela quadra deles e fica onde a pessoa deixar
const dirX = () => globalThis.DIR ? globalThis.DIR[0] : axis(pad.rx), dirY = () => globalThis.DIR ? globalThis.DIR[1] : axis(pad.ry);
function atacando() {
  const p = M.ctl, a = p && p.act; if (!p || !p.on) return false; if ((M.state === "serve" || M.state === "toss") && M.server === p) return !(opt.lazer && M.J.roda); if (M.state !== "rally") return false;
  if (opt.lazer) { const A = M.plano; return !M.J.roda && ((A && A.p === p && (A.n === 3 || A.direto)) || !!(a && a.hit && a.A && (a.A.n === 3 || a.A.direto))); }
  const W = M.teams[0].attack; return !opt.drill && ((W && W.p === p) || !!(a && a.human && a.name.startsWith("spike")));
}
function mira(dt, lim) {
  const x = dirX(), y = dirY() * opcao("inv"); if (atacando()) { if (x || y) { const g = I.alvo || M.alvoEm(M.aimOver([M.ctl.x, 2.5, M.ctl.z])), v = dt * (M.state === "rally" ? 3.4 : 1.9); I.alvo = [clamp(g[0] + x * v, -1, 1), clamp(g[1] - y * v, -1, 1)]; } return; }   // sacando ou atacando, só a mira anda; fora disso, o analógico gira a câmera
  I.alvo = null;
  I.aimYaw -= x * dt * 2.3; if (lim > 3) I.aimYaw = Math.atan2(Math.sin(I.aimYaw), Math.cos(I.aimYaw)); else I.aimYaw = clamp(I.aimYaw, 0 - lim, lim); I.aimPitch = clamp(I.aimPitch - y * dt * 1.1, -0.55, 0.3);
}
// praia: X saca, ataca e bloqueia (segurar bate forte), quadrado recebe, círculo levanta, triângulo mergulha, R2 escolhe o ataque
// L3 liga e desliga o forçar antes da jogada: mais forte e menos preciso, e deixa tentar o que ainda não foi liberado
function liga() { if (opt.drill || opt.mode === "watch") return; I.forca = !I.forca; if (!I.forca) M.soltaForca(); }
function entradaPraia(dt) {
  const x = clamp(axis(pad.lx) + (H(Pads.RIGHT) ? 1 : 0) - (H(Pads.LEFT) ? 1 : 0), -1, 1), y = clamp(0 - axis(pad.ly) + (H(Pads.UP) ? 1 : 0) - (H(Pads.DOWN) ? 1 : 0), -1, 1), P = I.press;
  mira(dt, 3.1); if (J(Pads.R3)) { I.aimYaw = 0; I.aimPitch = -0.14; } if (J(Pads.L3)) liga();
  const c = Math.cos(I.aimYaw), q = Math.sin(I.aimYaw); I.mx = x * c - y * q; I.mz = 0 - x * q - y * c; I.run = H(Pads.R1); I.segura = H(Pads.CROSS);
  if (J(Pads.CROSS)) P.jump = true; if (J(Pads.SQUARE)) P.receive = true; if (J(Pads.CIRCLE)) P.set = true; if (J(Pads.TRIANGLE)) P.dive = true; if (J(Pads.R2)) P.call = true; if (J(Pads.L1)) I.wheel = 1; if (J(Pads.L2)) I.wheel = 0 - 1; M.input = M.human ? I : null;
}
function readInput(dt) {
  if (opt.lazer) return entradaPraia(dt); let x = axis(pad.lx) + (H(Pads.RIGHT) ? 1 : 0) - (H(Pads.LEFT) ? 1 : 0), y = 0 - axis(pad.ly) + (H(Pads.UP) ? 1 : 0) - (H(Pads.DOWN) ? 1 : 0); x = clamp(x, -1, 1); y = clamp(y, -1, 1); const lim = opt.mode === "player" ? 3.1 : 1.25;
  mira(dt, lim); if (J(Pads.R3)) { I.aimYaw = 0; I.aimPitch = -0.14; } if (J(Pads.L3)) liga();
  const a = opt.mode === "player" ? I.aimYaw : 0, c = Math.cos(a), q = Math.sin(a); I.mx = x * c - y * q; I.mz = 0 - x * q - y * c; I.run = H(Pads.R1); const P = I.press;
  if (J(Pads.CROSS)) P.jump = true; if (J(Pads.SQUARE)) P.receive = true; if (J(Pads.TRIANGLE)) P.dive = true; const btn = opcao("setm") === "btn"; I.autoPass = btn; I.setType = null; const vez = btn && levanta(dt, P);
  if (vez) I.run = true; else { if (J(Pads.L2)) P.ritual = true; if (J(Pads.R2)) { if (opt.mode === "player") P.call = true; else P.swap = true; } if (J(Pads.L1)) I.wheel = 1; }
  if (btn) { setHeld = 0; if (!vez && J(Pads.CIRCLE)) P.set = true; } else if (H(Pads.CIRCLE)) { setHeld += dt; I.lHeld = setHeld; const N = M.teams[0].next; if (N && N.p === M.ctl && !N.started && M.t > N.start - 0.04 && setHeld < 90) { P.set = true; setHeld = 99; } } else if (setHeld > 0) { if (setHeld < 90) { I.lHeld = setHeld; P.set = true; } setHeld = 0; }
  if (J(Pads.SELECT)) { if (M.o.tecnico && opt.mode === "team") { abreBanco(); return; } M.beginner = !M.beginner; say(M.beginner ? "Modo iniciante ligado" : "Modo iniciante desligado", WHITE, 1.1); } M.input = opt.mode === "watch" || esperando() ? null : I;
}
// ---------------------------------------------------------------- câmera
const cp = [0, 6, 15], ct = [0, 0, 0];
function camera(dt) {
  const b = M.ball, p = M.ctl, z = opcao("cam"); let k = 5, a, t;
  if (opt.mode === "watch") { a = [b.x * 0.3 + 1.5, 4.9 * z, 13.4 * z + b.z * 0.2]; t = [b.x * 0.4, 1.3 + b.y * 0.14, b.z * 0.25]; k = 2.5; }
  else if (opt.mode === "player" && p && p.on) { const y = I.aimYaw, fx = 0 - Math.sin(y), fz = 0 - Math.cos(y), d = 5.4 * z; a = [p.x - fx * d, 1.25 + 1.5 * z - I.aimPitch * 2.2, p.z - fz * d]; t = [p.x + fx * 5, 1.65 + I.aimPitch * 4 + clamp(b.y - 3, 0, 4) * 0.22, p.z + fz * 5]; k = 9;
    if (a[2] < 0.5 && p.z > 0.5) { const falta = 0.5 - a[2]; a[2] = 0.5; a[1] += Math.min(1.3, falta * 0.3); a[0] += Math.min(0.9, falta * 0.25); t[1] -= Math.min(0.7, falta * 0.15); }   // olhando para trás na rede: a câmera não atravessa para a quadra deles
    if (opt.lazer && M.J.mesa && p.z < 0) { a = [p.x * 0.5, 3.9, 6.2]; t = [p.x * 0.7, 0.9, p.z * 0.6]; k = 5; } }   // do outro lado da mesa: vê a mesa e a pessoa
  else { const px = p && p.on ? p.x : 0; a = [px * 0.4 - I.aimYaw * 1.2, 5.4 * z, 14.2 * z]; t = [px * 0.3 + b.x * 0.15 - I.aimYaw * 2, 1.2 + clamp(b.y - 3, 0, 5) * 0.2, 0.5]; k = 4; }
  if (!opt.lazer && (M.state === "serve" || M.state === "toss") && M.server.T.i === 0 && !(opt.mode === "player" && p && p.on)) { a[2] += 3.4; a[1] += 0.6; }
  const e = camK ? 1 : 1 - Math.exp(0 - dt * k); camK = 0; for (let i = 0; i < 3; i++) { cp[i] += (a[i] - cp[i]) * e; ct[i] += (t[i] - ct[i]) * e; } Camera.position(cp[0], cp[1] * KY, cp[2]); Camera.target(ct[0], ct[1] * KY, ct[2]); Camera.update();
}
// ---------------------------------------------------------------- marcas no chão e dica do botão
let tip = "";
function marcasPraia() {
  const p = M.human, S = M.ball.shot; tip = ""; if (!p) return; const A = M.plano, meu = A && A.p === p && !A.feito && M.state === "rally", serve = M.server === p, J2 = M.J; let when = null, t = "";
  mark(2, p.x, p.z, 1.1); if (!J2.roda || M.state === "rally") { const o = M.aimOver(); mark(4, o.x, o.z, J2.mesa ? 0.5 : 0.85, J2.mesa ? 0.74 : 0); }
  if (M.state === "rally" && S && !M.ball.hold && (meu || !J2.roda)) { if (meu) mark(6, A.x, A.z, 0.6); else mark(1, S.land[0], S.land[2], 0.6); }
  if (M.state === "serve" && serve) t = J2.maos && !J2.roda ? "Saque: " + SERVES[M.tipo(p)].name + ".  L1 troca, X saca" + (I.forca ? "" : ", L3 força") : J2.ritmo ? "X: começar. L3: " + (I.forca ? "voltar para as mãos" : "movimentos da altinha") : J2.roda ? "X: começar" : "X: sacar";
  else if (M.state === "toss" && serve && p.act) { when = M.t + p.act.c.ball.hit - 0.08 - p.act.t; if (J2.maos && !J2.roda) t = "X de novo quando o círculo fechar"; }
  else if (meu) { when = A.inicio; if (!A.fora) t = J2.ritmo ? M.dicaRitmo("Quadrado", "Círculo", "X") : J2.roda ? "Quadrado: segurar. Círculo: bonito. X: atacar" : A.n === 1 ? (A.direto ? "X: passada" : "Quadrado: recepção" + (M.graca && M.graca(p) ? ". X: bater de primeira" : "")) : A.n === 2 && !A.direto ? "Círculo ou quadrado: levantamento" + (J2.mesa ? ". X: ataque de segunda" : "") : "X: " + (J2.mesa ? "ataque" : "passada") + (J2.aperto ? ". Segure para bater forte" : ""); }
  else if (p.act && p.act.hit && p.act.A && (p.act.A.n === 3 || p.act.A.direto) && !J2.aperto && M.state === "rally") { when = M.t + (p.act.m - p.act.t) / p.act.sp - 0.1; t = "X para bater"; }
  else if (M.avisaBloq && M.avisaBloq.p === p && M.t < M.avisaBloq.tA) { when = M.avisaBloq.tA - M.toca(M.clips[M.avisaBloq.clip]); t = "X: bloqueio"; }
  if (when !== null) { const left = when - M.t; if (left > -0.12 && left < 1.4) mark(Math.abs(left) < 0.14 ? 3 : 1, p.x, p.z, 1.4 * (0.8 + clamp(left, 0, 1.4) * 1.9)); } tip = t;
}
function marks() {
  if (opt.lazer) return marcasPraia();
  const Sx = M.ball.shot, p = M.ctl, hum = opt.mode !== "watch" && p && p.on; if (Sx && M.state === "rally" && Sx.kind !== "bounce") mark(Sx.side ? 1 : 6, Sx.land[0], Sx.land[2], 0.6);
  if (hum) { mark(2, p.x, p.z, 1.1); const o = M.aimOver([p.x, 2.5, p.z]); mark(4, o.x, o.z, 0.85); } if (lineD) mark(5, lineD.x, lineD.z, 0.16);
  let when = null, t = ""; const T = M.teams[0], N = T.next, A = T.attack;
  if (hum && M.state === "serve" && M.server === p) t = M.wantServe ? "Esperando o apito" : "Saque: " + SERVES[M.st].name + (M.saqueNovo(p, M.st) ? ", forçado" : "") + ".  L1 troca, X saca" + (I.forca ? "" : ", L3 força");
  else if (hum && M.state === "toss" && M.server === p) { when = M.t + (p.act.c.ball.hit - 0.08 - p.act.t); t = "X de novo quando o círculo fechar"; }
  else if (hum && p.act && p.act.human) { when = M.t + (p.act.c.ball.hit - 0.1 - p.act.t); t = "X para bater"; }
  else if (hum && N && N.p === p && !N.started) { when = N.start; t = N.n === 1 ? (M.quebrado() ? "Quadrado ou " + (opcao("setm") === "btn" ? "L1: levantamento" : "círculo: levantamento") : opcao("setm") === "btn" ? "L1 frente, R1 trás, L2 chutada, R2 central" : "Círculo: levantamento") : "Quadrado: recepção" + (N.n === 0 && M.graca() && p.front && p.base !== "libero" ? ". X: bater de primeira" : ""); }
  else if (hum && T.finta && T.finta.p === p && !T.finta.foi) { when = T.finta.tb - 0.75; t = "X: finta"; }
  else if (hum && A && A.p === p && A.guess && !A.started && /0$/.test(A.type)) { when = A.tb - 0.75; t = "X: passada, a bola sai rápida"; }
  else if (hum && A && A.p === p && Sx && Sx.kind === "set" && !A.started) t = "X: passada";
  else if (hum && opt.mode === "player" && !N && M.state === "rally" && p.front && M.attackT && M.attackT.team === 1 && M.t < M.attackT.tb) { when = M.attackT.tb - 0.67; t = "X: bloqueio"; }
  if (opt.drill) { if (M.quando) { when = M.quando.t; t = "X: " + M.quando.txt.toLowerCase(); } if (M.pedido) t = "Levante " + PEDIDA[M.pedido] + ". " + (opcao("setm") === "btn" ? BOTAO : MIRE)[M.pedido]; if (M.state === "pronto" && !t) t = "Prepare-se"; if (M.alvo) { mark(6, M.alvo.x, M.alvo.z, M.alvo.r * 2); mark(1, M.alvo.x, M.alvo.z, M.alvo.r * 2.2); } }
  if (when !== null) { const left = when - M.t; if (left > -0.12 && left < 1.4) mark(Math.abs(left) < 0.12 ? 3 : 1, p.x, p.z, 1.4 * (0.8 + clamp(left, 0, 1.4) * 1.9)); } tip = t;
}
// ---------------------------------------------------------------- placar
function rotation(T, x, y) { const c = M.court(T), o = [4, 3, 2, 5, 6, 1]; box(x, y, 96, 62, NAVYT); txt(T.form, x + 48, y + 2, 0.42, GRAY, 1); for (let i = 0; i < 6; i++) { const p = c[o[i] - 1], X = x + 4 + (i % 3) * 30, Y = y + 19 + (i > 2 ? 21 : 0), v = p === M.server, s = p.role === "setter"; box(X, Y, 28, 19, v ? YEL : s ? WHITE : BLUE2); txt("" + p.num, X + 14, Y + 1, 0.42, v || s ? DARK : WHITE, 1); } }
function lineBox() { const d = lineD; if (!d || Math.abs(d.gap) >= opcao("line")) return; const x0 = SW - 214, y0 = 104, w = 180, h = 104, k = 130, X = (v) => clamp(x0 + w / 2 + (v - d.x) * k, x0, x0 + w), Z = (v) => clamp(y0 + h / 2 + (v - d.z) * k, y0, y0 + h), R = (a, b, c, e, col) => { const p = X(a), q = Z(b), r = X(c), s = Z(e); if (r > p && s > q) box(p, q, r - p, s - q, col); };
  box(x0 - 3, y0 - 3, w + 6, h + 34, NAVY); box(x0, y0, w, h, TEAL); R(-4.5, -9, 4.5, 9, WHITE); R(-4.45, -8.95, 4.45, 8.95, WOOD); Draw.circle(x0 + w / 2, y0 + h / 2, d.r * k, DARK, true); const cm = Math.max(1, Math.round(Math.abs(d.gap) * 100)); box(x0, y0 + h, w, 28, d.in ? GREEN : RED); txt((d.in ? "DENTRO por " : "FORA por ") + cm + " cm", x0 + w / 2, y0 + h + 3, 0.55, WHITE, 1); }
const BOTAO = { high: "L1", back: "R1", shoot: "L2", quick: "R2", pipe: "Círculo" }, MIRE = { high: "Mire na esquerda, círculo", back: "Mire na direita, círculo", shoot: "Mire na esquerda e segure círculo", quick: "Mire para baixo, círculo", pipe: "Mire para trás, círculo" };
const cabe = {}; function nome(s, x, y, w, k) { let c = cabe[s]; if (!c) { F.scale = k; let t = s, q = k; if (F.getTextSize(t).width > w) { q = 0.44; F.scale = q; while (t.length > 4 && F.getTextSize(t).width > w) t = t.slice(0, t.length - 1); } c = cabe[s] = [t, q]; } txt(c[0], x, y + (c[1] < k ? 3 : 0), c[1], WHITE); }
function hudTreino(cx, y) { const n = M.total, w = Math.max(220, n * 15 + 28); box(cx - w / 2, y, w, 50, NAVY); txt(opt.titulo, cx, y + 5, 0.56, WHITE, 1); for (let i = 0; i < n; i++) { const v = M.notas[i]; box(cx - (n * 15) / 2 + i * 15 + 1, y + 31, 12, 10, v === undefined ? BLUE2 : v >= 0.7 ? YEL : v >= 0.3 ? WHITE : PINK); } }
function hudEspera() { const s = M.o.entra === undefined || M.o.entra === null ? "Hoje o técnico não chamou você. X pula para o resultado" : "Você está no banco. X pula até a sua vez"; F.scale = 0.6; const w = F.getTextSize(s).width + 28; box(SW / 2 - w / 2, SH - 66, w, 32, NAVYT); txt(s, SW / 2, SH - 62, 0.6, WHITE, 1); }
function hudPraia(cx, y) { const roda = M.J.roda, s = Math.max(0, Math.ceil(M.tempo)); for (const i of [0, 1]) { const x = i ? cx + 2 : cx - 182, on = !roda && M.serving === i, v = roda ? (i ? Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60) : "" + M.teams[0].score) : "" + M.teams[i].score; box(x, y, 180, 36, NAVY); box(i ? x + 175 : x, y, 5, 36, i ? RED : YEL); nome(roda ? (i ? "Tempo" : "Pontos") : M.teams[i].name || TN[i], i ? x + 68 : x + 14, y + 6, 116, 0.56); const w = roda ? 58 : 42, X = i ? x : x + 180 - w; box(X, y, w, 36, on ? YEL : BLUE2); txt(v, X + w / 2, y + 3, 0.75, on ? DARK : WHITE, 1); } }
function hud(ms) {
  const cx = SW / 2, y = 24; if (opt.drill) hudTreino(cx, y); else if (opt.lazer) hudPraia(cx, y); else for (const i of [0, 1]) { const T = M.teams[i], x = i ? cx + 2 : cx - 182; box(x, y, 180, 36, NAVY); box(i ? x + 175 : x, y, 5, 36, cores[i]); const v = M.o.sets > 1 ? 22 : 0; nome(nomes[i], i ? x + 50 + v : x + 12, y + 6, 118 - v, 0.56); if (v) txt("" + T.sets, i ? x + 58 : x + 126, y + 7, 0.5, GRAY, 1); box(i ? x : x + 138, y, 42, 36, M.serving === i ? YEL : BLUE2); txt("" + T.score, (i ? x : x + 138) + 21, y + 3, 0.75, M.serving === i ? DARK : WHITE, 1); }
  if (!opt.lazer && !opt.drill && opcao("rot")) { rotation(M.teams[0], 28, y); rotation(M.teams[1], SW - 124, y); } if (sayT > 0) { F.outline = 1; F.outline_color = NAVY; txt(sayS, cx, 92, 0.95, sayC, 1); F.outline = 0; } if (esperando()) hudEspera(); else if (tip && opcao("tips")) { F.scale = 0.6; const w = F.getTextSize(tip).width + 28; box(cx - w / 2, SH - 66, w, 32, NAVYT); txt(tip, cx, SH - 62, 0.6, WHITE, 1); } if (I.forca && !opt.drill && opt.mode !== "watch") { box(28, SH - 102, 92, 28, YEL); txt(opt.lazer && M.J.ritmo ? "Altinha" : "Forçando", 74, SH - 98, 0.54, NAVY, 1); } lineBox(); if (globalThis.DBG) txt("" + ms, 28, SH - 40, 0.4, GRAY);
}
// ---------------------------------------------------------------- quadro
const bt = [0, 0, 0], bp = [0, 0, 0]; let clock = 0;
function draw(dt) {
  clock += dt; const b = M.ball; bt[0] = b.x; bt[1] = b.y; bt[2] = b.z; camera(dt); Screen.clear(opt.lazer ? CEU : FUNDO); z3d(true); if (opt.lazer) praia(opt.jogo, clock); else room(M.state === "dead" ? Math.abs(Math.sin(clock * 8)) * 0.1 : 0, !!opt.vazio);
  for (const a of avs) { const p = a.pl; if (!p.on) continue; if (a.seq !== p.seq) { a.play(p.clip, a.seq < 0 ? 0 : p.act ? 0.12 : 0.18); a.seq = p.seq; a.see = !/dive|roll|serve|^al_/.test(p.clip); } a.time = Math.min(p.ct, a.dur); a.put(p.x, p.z, p.yaw); a.pose(dt, p.yaw, M.state !== "dead" && a.see ? bt : null, p.act ? 0.5 : 1, p.act && p.act.block ? p.act.arm || 0 : 0); mark(0, p.x, p.z, 1.15); }
  mark(7, b.x, b.z, 0.44); marks(); if (opt.lazer) { mesaPraia(opt.jogo); if (M.J.mesa) for (let i = 0 - 1; i < 2; i++) mark(0, 0, i * 0.9, 2.1, 0.035); } flushMarks(); for (const a of avs) if (a.pl.on) a.o.render();
  const q = b.hold ? 0 : (b.shot && b.shot.kind === "spike" ? 9.5 : 3.3); ball(b.x, b.y, b.z, clamp((b.x - bp[0]) * q, -0.6, 0.6), clamp((b.z - bp[2]) * q, -0.6, 0.6)); bp[0] = b.x; bp[2] = b.z; if (opt.lazer) redePraia(opt.jogo); else net();
}
// ---------------------------------------------------------------- menu
const atl = () => { if (aviso.car && avs.length) return avs.find((a) => a.pl === M.human) || avs[0]; if (avs.length && !opt.lazer) return avs[1]; const [m, t] = files(0, 1); if (!solto) { solto = pronto(m, t, KY); solto.medida(HW[1][0], HW[1][1]); } return solto; }; let solto = null, naCarreira = false;
// ---------------------------------------------------------------- carreira
const casa = { flip, som: snd, jogar: pedeJogo, sair() { naCarreira = false; solto = null; avs = []; M = null; aviso.car = aviso.pausa = false; aviso.s = ""; std.gc(); for (let n = 0; n < 14; n++) { loading("Chamando os jogadores", n / 14); pano(files(n < 7 ? 0 : 1, n % 7)[1]); } abrir("main", 1); } };
function abreCarreira() { avs = []; M = null; solto = null; naCarreira = true; playing = false; CR.abre(casa); }
function pedeJogo(q) {
  naCarreira = false; const R = q.sorte, o = { car: true, sorte: () => Math.fround(R() / 16777216), aoFim: q.aoFim, aoSair: q.aoSair, teams: CR.conta(q.teams), help: q.help === "1", net: q.net ? CR.conta(q.net) : undefined, mode: q.mode, role: q.role, hand: q.hand, level: q.level === undefined ? 0.6 : CR.conta(+q.level) };
  if (q.lazer) { o.jogo = q.jogo; o.sabe = q.sabe; o.points = q.points; } else { const [p, s] = (q.len || "15x1").split("x"); o.len = [parseInt(p, 10) | 0, parseInt(s, 10) | 0]; o.form = q.form || "5x1"; o.form2 = q.form2 || "5x1"; o.vazio = q.vazio; o.tecnico = q.tecnico; o.noBanco = q.noBanco; if (q.entra !== undefined && q.entra !== null) o.entra = CR.conta(q.entra); o.parciais = []; if (q.drill) { o.drill = q.drill; o.titulo = q.titulo; o.aviso = q.aviso; } }
  start(o); for (const a of avs) a.seq = 0 - 1;
}
// o que a carreira lê no fim: placar, súmula de cada um e a nota do treino
function resultado() {
  const ficha = (p) => ({ id: p.id, name: p.name, num: p.num, base: p.base, jogou: p.jogou, box: p.box }), o = { teams: M.teams.map((T) => ({ score: T.score, sets: T.sets, banco: (T.banco || []).map(ficha) })), players: opt.lazer ? [] : M.players.map((p) => ({ ...ficha(p), T: { i: p.T.i } })), setNo: M.setNo, parciais: opt.parciais, entrei: !!M.entrei };
  if (opt.drill) { o.pct = M.pct; o.total = M.total; o.notas = M.notas; } if (opt.lazer) { o.des = M.desempenho(); o.num = M.num; o.J = { roda: !!M.J.roda, nome: M.J.nome }; } return JSON.stringify(o);
}
function volta(f) { playing = false; aviso.car = aviso.pausa = false; const t = f === "fim" ? resultado() : "", o = opt; loading("Voltando para a carreira", 0.6); M = null; avs = []; naCarreira = true; std.gc(); if (f === "fim") o.aoFim(t); else o.aoSair(); }
// banco do time inteiro: pedir tempo e trocar
const POS = { setter: "levantador", outside: "ponteiro", middle: "central", opposite: "oposto" };
const roda = () => { if (!fila.length || (M.state !== "dead" && M.state !== "serve")) return; fila = fila.filter((f) => { if (M.state === "serve" && f[0] === M.server) return true; M.troca(M.teams[0], f[0], f[1]); return false; }); };
const estadoBanco = () => { const T = M.teams[0]; return JSON.stringify({ nome: "Banco", txt: T.subs + (T.subs === 1 ? " troca" : " trocas") + " neste set. A troca entra assim que a bola parar.", tempo: { t: T.tempos ? "Pedir tempo (" + T.tempos + ")" : "Sem tempos", ok: T.tempos > 0 && !fila.tempo }, L: T.players.filter((p) => p.base !== "libero").map((p) => { const q = T.banco.find((x) => x.base === p.base), e = M.state; M.state = "dead"; const ok = !!q && M.podeTrocar(T, p, q); M.state = e; const ja = fila.some((f) => f[0] === p); return { t: p.num + " " + p.name + ", " + POS[p.base] + ", fôlego " + Math.round(p.gas * 100) + "%", b: ja ? "Vai sair" : ok ? "Entra " + q.name + " (" + Math.round(q.gas * 100) + "%)" : "Sem troca", ok: ok && !ja, k: "" + p.k }; }) }); };
function abreBanco() { painel = true; CR.banco(estadoBanco(), (k) => { const T = M.teams[0]; if (k === "tempo") { if (!M.tempo(T)) fila.tempo = true; } else { const p = T.players[parseInt(k, 10) | 0]; fila.push([p, T.banco.find((x) => x.base === p.base)]); roda(); } return estadoBanco(); }, () => { painel = false; }); }
function pulando() { const t0 = Timer.getTime(T0); while (pula && M.state !== "over" && Timer.getTime(T0) - t0 < 400000) { M.input = null; M.step(M.state === "dead" ? 0.0666 : 0.0333); } const a = M.teams[0], b = M.teams[1], m = M.o.points; loading("Pulando o jogo: " + a.score + " a " + b.score + (M.o.sets > 1 ? ", " + "set " + M.setNo : ""), Math.min(1, Math.max(a.score, b.score) / m)); if (M.state === "over") pula = false; }
function noMenu(dt) { if (naCarreira) { CR.tela(dt, pad, J, () => !naCarreira); return; } const a = menu(dt, pad, J, atl(), clips.spike_run_diag, snd); if (!a) return; if (a.ir === "carreira") { abreCarreira(); return; } if (a.ir === "sai") { volta("sai"); return; } if (a.jogar) { loading("Entrando em quadra", 1); solto = null; start(a.jogar); } else { playing = true; longe(!!opt.lazer); } avs.forEach((v) => (v.seq = 0 - 1)); camK = 1; }
const placar = () => opt.lazer && M.J.roda ? M.teams[0].score + " pontos, " + M.num.maior + " toques seguidos" : opt.drill ? opt.titulo + ": " + M.notas.length + " de " + M.total : (M.teams[0].name || TN[0]) + " " + M.teams[0].score + " x " + M.teams[1].score + " " + (M.teams[1].name || TN[1]);
// ---------------------------------------------------------------- laço
const T0 = Timer.new(); let last = Timer.getTime(T0), ms = "", n = 0, a1 = 0, a2 = 0, a3 = 0, worst = 0; seedf(12345);
export function run(auto) {
  globalThis.DBG = !!auto; if (auto && auto.menu) { abrir(auto.menu, auto.cur); if (auto.fim) aviso.s = auto.fim; } else if (auto && auto.carreira) abreCarreira(); else if (auto) start(auto);
  for (;;) {
    const now = Timer.getTime(T0), dt = clamp((now - last) / 1000000, 0.01, 0.05); last = now; pad.update(); if (auto && auto.dedo) fake = auto.dedo(playing ? M : null); if (!auto && n === 0) seedf(now | 1);
    if (!playing) { noMenu(dt); flip(); if (auto && auto.menu && !auto.dedo && ++n === (auto.quadros || 70)) console.log("@@ all"); continue; }
    if (painel) { CR.comando(dt, pad, J); draw(0.0001); z3d(false); hud(ms); CR.desenhaBanco(); flip(); continue; } if (pula) { pulando(); continue; }
    if (esperando() && J(Pads.CROSS)) { pula = true; continue; } if (J(Pads.START)) { playing = false; aviso.pausa = true; aviso.s = placar(); abrir("main"); continue; }
    readInput(dt); if (opt.para) { if (++opt.para === 6) console.log("@@ all"); } else { M.step(dt); if (esperando()) { M.step(dt); M.step(dt); } } if (M.o.tecnico) { if (fila.length) roda(); if (fila.tempo && M.state === "dead") { fila.tempo = false; M.tempo(M.teams[0]); } } const c1 = Timer.getTime(T0); if (whT > 0) { whT -= dt; if (whT <= 0) snd("apito", 0.4); } if (sayT > 0) sayT -= dt; if (lineT > 0) { lineT -= dt; if (lineT <= 0) lineD = null; } if (overT > 0) { overT -= dt; if (overT <= 0 && opt.car) { volta("fim"); continue; } if (overT <= 0) { playing = false; aviso.pausa = false; if (!opt.lazer) aviso.s += ", " + (M.o.sets > 1 ? M.teams[0].sets + " x " + M.teams[1].sets : M.teams[0].score + " x " + M.teams[1].score); abrir("main"); } }
    draw(dt); const c2 = Timer.getTime(T0); z3d(false); hud(ms); const c3 = Timer.getTime(T0); flip(); n++; a1 += c1 - now; a2 += c2 - c1; a3 += c3 - c2; if (c3 - now > worst) worst = c3 - now;
    if (auto && n % 50 === 0) { ms = "lógica " + (a1 / 50000 | 0) + " cena " + (a2 / 50000 | 0) + " placar " + (a3 / 50000 | 0) + " pior " + (worst / 1000 | 0) + " ms, " + (System.getMemoryStats().used >> 10) + " KB"; console.log("@@ t=" + (M.t | 0) + " " + ms + " " + M.teams[0].score + "x" + (M.teams[1] ? M.teams[1].score : 0)); a1 = a2 = a3 = worst = 0; if (auto.again && M.t > 0.9) { auto.again--; loading("Entrando em quadra", 1); start(auto); console.log("@@ outra partida"); } else if (auto.fila && auto.fila.length && M.t > auto.stop) { start(auto.fila.shift()); console.log("@@ jogo " + opt.jogo); } else if (auto.stop && M.t > auto.stop) { auto.stop = 0; console.log("@@ all"); } }
  }
}
