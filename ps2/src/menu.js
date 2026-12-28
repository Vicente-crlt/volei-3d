// Menu do PS2: a tela é a quadra vista de cima. Começo, montar a partida, configurações e controles.
import { SW, SH, KY, z3d, ball, menuLight, view } from "./cena.js";
const rgb = (h, a) => Color.new((h >> 16) & 255, (h >> 8) & 255, h & 255, a === undefined ? 128 : a), WHITE = rgb(0xffffff), TEAL = rgb(0x12525a), WOOD = rgb(0xdc8f50), INK = rgb(0x0b2036), YEL = rgb(0xf7c815), RED = rgb(0xc8322b), SOFT = rgb(0xffffff, 40), AREIA = rgb(0xe2c48e), AZUL = rgb(0x1b57a5), MESAZ = rgb(0x15558f), INKS = rgb(0x0b2036, 34);
export const F = new Font("fonte.png"), TF = new Font("titulo.png"); const logo = new Image("logo.png"); logo.filter = LINEAR; F.outline = 0;
const meia = {}, tom = (c) => meia["c" + c] || (meia["c" + c] = Color.new(Color.getR(c) >> 1, Color.getG(c) >> 1, Color.getB(c) >> 1, Color.getA(c)));   // a letra é imagem: a cor chega dobrada
const put = (f, s, x, y, k, c, al) => { f.scale = k; f.color = tom(c); let X = x; if (al) { const w = f.getTextSize(s).width; X = al === 1 ? x - w / 2 : x - w; } f.print(X | 0, y | 0, s); };
export const txt = (s, x, y, k, c, al, f) => put(f || F, s, x, y, k, c, al), ttl = (s, x, y, k, c, al) => put(TF, s, x, y, k, c, al), box = (x, y, w, h, c) => Draw.rect(x | 0, y | 0, w | 0, h | 0, c);
const quad = (a, b, c, d, e, f, g, h, col) => { Draw.triangle(a, b, c, d, e, f, col); Draw.triangle(a, b, e, f, g, h, col); };
// ---------------------------------------------------------------- opções
const FORMS = [["5x1", "5x1"], ["4x2", "4x2"], ["6x2", "6x2"], ["6x0", "6x0"]], NIVEL = 10;
const O = {
  mode: ["Controle", [["player", "Um jogador"], ["team", "O time todo"]], "Um jogador: você é só ele. O time todo: você controla quem está na bola."],
  role: ["Posição", [["outside", "Ponteiro"], ["setter", "Levantador"], ["middle", "Central"], ["opposite", "Oposto"], ["libero", "Líbero"]], "Quem você vai ser em quadra."],
  jogo: ["Jogo", [["areia", "Vôlei de areia"], ["futvolei", "Futevôlei"], ["voleimesa", "Vôlei de mesa"], ["futmesa", "Futmesa"], ["altinha", "Altinha"], ["atadef", "Ataque e defesa"]], ""],
  camisa: ["Camisa", [["com", "Com camisa"], ["sem", "Sem camisa"]], "Como você joga na areia."],
  hand: ["Mão", [["R", "Destro"], ["L", "Canhoto"]], "O braço que ataca e saca."],
  help: ["Ajuda", [[true, "Iniciante"], [false, "Normal"]], "Iniciante: ele vai até a bola e você escolhe o golpe."],
  form: ["Sua formação", FORMS, ""], form2: ["Formação deles", FORMS, "Como o outro time se organiza."],
  level: ["Adversário", [[0.2, "Fácil"], [0.55, "Médio"], [0.9, "Difícil"]], "O quanto o outro time defende e ataca bem."],
  len: ["Partida", [[[15, 1], "1 set de 15"], [[25, 1], "1 set de 25"], [[25, 3], "Melhor de 3"]], "Quantos pontos para vencer."],
  fx: ["Efeitos", NIVEL, "Toques, batidas e apito."], crowd: ["Torcida", NIVEL, "O barulho da arquibancada."],
  setm: ["Levantamento", [["btn", "Com botões"], ["aim", "Com a mira"]], "Com botões: L1, R1, L2 e R2 escolhem. Com a mira: vai para onde você olha."],
  cam: ["Câmera", [[0.8, "Perto"], [1, "Normal"], [1.25, "Longe"]], "A distância da câmera na partida."],
  tips: ["Dicas na tela", [[true, "Ligadas"], [false, "Desligadas"]], "Os avisos de qual botão apertar."],
  line: ["Conferir bola na linha", [[0.6, "Sempre"], [0.12, "Só nas difíceis"], [0, "Nunca"]], "O quadro que mostra se a bola foi dentro ou fora."],
  rot: ["Quadro do rodízio", [[true, "Mostrar"], [false, "Esconder"]], "Os quadros com as posições no alto da tela."],
  inv: ["Mira na vertical", [[1, "Normal"], [-1, "Invertida"]], "Inverte cima e baixo ao mirar."],
};
const COMO = { areia: "Dois contra dois, com as mãos. O bloqueio conta como o primeiro toque.", futvolei: "Dois contra dois, sem as mãos. R2 escolhe o ataque.", voleimesa: "A bola tem que quicar na mesa do outro lado. Segure X para bater forte.", futmesa: "Sem as mãos, na mesa curva. Segure X para bater forte.", altinha: "Roda de quatro. A bola não pode cair, e golpe diferente vale mais.", atadef: "Roda de quatro com as mãos: defende, levanta e ataca. O pé só entra para salvar." };
const FX = { "5x1": "Um levantador arma sempre. O oposto fica na diagonal dele.", "4x2": "Dois levantadores. Arma o do fundo, o da rede só bloqueia.", "6x2": "Dois levantadores. Arma o do fundo, o da rede ataca.", "6x0": "Sem levantador fixo. Levanta quem chegar primeiro." };
const sel = { jogo: 0, camisa: 1, mode: 0, role: 0, hand: 0, help: 0, form: 0, form2: 0, level: 1, len: 0, fx: 8, crowd: 6, setm: 0, cam: 1, tips: 0, line: 0, rot: 0, inv: 0 }, CONF = ["setm", "fx", "crowd", "cam", "tips", "line", "rot", "inv"];
export const opcao = (k) => O[k][1] === NIVEL ? sel[k] : O[k][1][sel[k]][0];
export const vol = (n) => (n === "torcida" ? sel.crowd : sel.fx) * 0.125;   // 8 é o volume de antes
// guarda as escolhas no cartão de memória, se tiver um
export const DIR = "mc0:/BRATHA-00001VOLEI", ARQ = DIR + "/opcoes.txt";   // o PCSX2 só mostra pastas com o código do disco
 let mudou = false;
export function guardar() { if (!mudou) return; mudou = false; try { os.mkdir(DIR); const f = std.open(ARQ, "w"); if (f) { f.puts(JSON.stringify(sel)); f.close(); } } catch (e) { console.log("cartao: " + e); } }
try { const t = std.loadFile(ARQ), o = t ? JSON.parse(t) : null; if (o) for (const k in sel) { const m = O[k][1] === NIVEL ? NIVEL : O[k][1].length - 1; if (Number.isInteger(o[k]) && o[k] >= 0 && o[k] <= m) sel[k] = o[k]; } } catch (e) { console.log("cartao: " + e); }
const muda = (k, d) => { const l = O[k][1]; if (l === NIVEL) sel[k] = Math.max(0, Math.min(NIVEL, sel[k] + d)); else sel[k] = (sel[k] + d + l.length) % l.length; if (opcao("form") === "6x0" && sel.role === 4) sel.role = 0; mudou = true; };
// ---------------------------------------------------------------- peças
const quebra = {}; function bloco(s, x, y, w, k, c) { const id = s + w; let L = quebra[id]; if (!L) { L = [""]; F.scale = k; for (const p of s.split(" ")) { const t = L[L.length - 1], n = t ? t + " " + p : p; if (F.getTextSize(n).width > w) L.push(p); else L[L.length - 1] = n; } quebra[id] = L; } L.forEach((l, i) => txt(l, x, y + i * 20, k, c)); }
const antena = (x, y, w, h) => { box(x, y, w, h, WHITE); const n = h / 4; box(x, y, w, n, RED); box(x, y + 2 * n, w, n, RED); };
const seta = (x, y, d, c) => Draw.triangle(x + d * 5, y, x - d * 5, y - 7, x - d * 5, y + 7, c);
const risco = (x1, y1, x2, y2, t, c) => { const dx = x2 - x1, dy = y2 - y1, l = t / 2 / Math.sqrt(dx * dx + dy * dy), a = 0 - dy * l, b = dx * l; quad(x1 + a, y1 + b, x2 + a, y2 + b, x2 - a, y2 - b, x1 - a, y1 - b, c); };
export function tecla(n, x, y, w, h, k) { box(x, y, w, h, WHITE); const X = x + w / 2, Y = y + h / 2, r = 6;
  if (n === "x") { risco(X - r, Y - r, X + r, Y + r, 3, INK); risco(X + r, Y - r, X - r, Y + r, 3, INK); } else if (n === "o") { Draw.circle(X, Y, 8, INK, true); Draw.circle(X, Y, 5, WHITE, true); } else if (n === "q") { box(X - 7, Y - 7, 14, 14, INK); box(X - 4, Y - 4, 8, 8, WHITE); } else if (n === "t") { Draw.triangle(X, Y - 9, X + 9, Y + 7, X - 9, Y + 7, INK); Draw.triangle(X, Y - 3, X + 4, Y + 4, X - 4, Y + 4, WHITE); } else if (n === "lr") { seta(X - 9, Y, 0 - 1, INK); seta(X + 9, Y, 1, INK); } else ttl(n, X, Y - (k ? 7 : 9), k || 0.58, INK, 1); }
const rodape = (L) => { let x = 40; for (const [n, s] of L) { const w = n === "lr" ? 42 : 26; tecla(n, x, SH - 52, w, 24); x += w + 8; txt(s, x, SH - 48, 0.62, WHITE); F.scale = 0.62; x += F.getTextSize(s).width + 22; } };
function linha(k, x, y, w, h, on) { const c = on ? INK : WHITE, l = O[k][1], X = x + w - 14 - (on ? 20 : 0), t = y + h / 2 - 10; if (on) { box(x, y, w, h, WHITE); antena(x, y, 8, h); } txt(O[k][0], x + 20, t, 0.7, c); let x0;
  if (l === NIVEL) { x0 = X - 130; for (let i = 0; i < NIVEL; i++) box(x0 + i * 13, y + h / 2 - 9, 9, 18, i < sel[k] ? c : on ? INKS : SOFT); } else { const f = opcao("form"), s = k === "role" && sel.role === 3 && (f === "4x2" || f === "6x2") ? "2Ð levantador" : l[sel[k]][1]; F.scale = 0.7; x0 = X - F.getTextSize(s).width; txt(s, x0, t, 0.7, c); } if (on) { seta(x0 - 16, y + h / 2, 0 - 1, INK); seta(x + w - 16, y + h / 2, 1, INK); } }
// meia quadra vista de cima, rede no alto: posições 1 a 6
const PX = [0.8, 0.79, 0.5, 0.21, 0.2, 0.5], PY = [0.72, 0.18, 0.13, 0.18, 0.72, 0.84], ONDE = [1, 0, 2, 3, 5], NUM = [1, 7, 12, 9, 10, 2];
function quadra(x, y, w, h) {
  box(x - 5, y, w + 10, h + 5, WHITE); box(x, y, w, h, WOOD); box(x, y + h / 3, w, 5, WHITE); box(x - 22, y - 14, w + 44, 14, WHITE); for (let i = 2; i < w + 42; i += 10) box(x - 22 + i, y - 11, 2, 8, INK); antena(x - 24, y - 30, 8, 34); antena(x + w + 16, y - 30, 8, 34);
  const f = opcao("form"), livre = f === "6x0", N = ["Levantador", "Ponteiro", "Central", f === "5x1" ? "Oposto" : "Levantador", "Ponteiro", "Líbero"];
  for (let i = 0; i < 6; i++) { const X = x + PX[i] * w, Y = y + PY[i] * h, eu = sel.mode === 0 && ONDE[sel.role] === i, r = eu ? 19 : 16; if (eu) Draw.circle(X, Y, r + 4, INK, true); Draw.circle(X, Y, r, eu ? YEL : WHITE, true); ttl("" + (livre && i === 5 ? 4 : NUM[i]), X, Y - 10, 0.64, INK, 1); txt(eu ? "Você" : livre ? "Ataca" : N[i], X, Y + r + (eu ? 4 : 1), 0.5, INK, 1); }
}
// o jogo da praia visto de cima
function areia(x, y, w, h) { const j = opcao("jogo"), m = j === "voleimesa" || j === "futmesa", cx = x + w / 2, cy = y + h / 2; box(x - 14, y - 8, w + 28, h + 16, AREIA); const gente = (X, Y, eu) => { if (eu) Draw.circle(X, Y, 21, INK, true); Draw.circle(X, Y, 17, eu ? YEL : WHITE, true); if (eu) txt("Você", X, Y + 21, 0.5, INK, 1); };
  if (j === "altinha" || j === "atadef") { gente(cx, y + h - 46, true); gente(x + 26, cy, false); gente(x + w - 26, cy, false); gente(cx, y + 30, false); return; } if (m) { box(cx - 30, cy - 52, 60, 104, WHITE); box(cx - 27, cy - 49, 54, 98, MESAZ); box(cx - 36, cy - 3, 72, 6, WHITE); } else { box(x + 14, y, w - 28, h, AZUL); box(x + 17, y + 3, w - 34, h - 6, AREIA); box(x + 2, cy - 3, w - 4, 6, YEL); }
  gente(cx - 34, y + h - 46, true); gente(cx + 40, y + h - 60, false); gente(cx - 40, y + 32, false); gente(cx + 34, y + 44, false); }
// ---------------------------------------------------------------- telas
let AP = null; try { AP = JSON.parse(std.loadFile("apoio.jsn")); } catch (e) { AP = null; }   // créditos e Pix, conferidos ao montar o disco
let tela = "main", cur = 0, t = 0, cena = 0, solto = true; export const aviso = { s: "", pausa: false };
export function abrir(p, c) { tela = p; cur = c || 0; t = 0; cena = 0; }
const itens = () => aviso.car ? [["Continuar", "volta"], ["Configurações", "conf"], ["Controles", "keys"], ["Sair da partida", "sai"]] : aviso.pausa ? [["Continuar", "volta"], ["Nova partida", "setup"], ["Jogos na praia", "praia"], ["Configurações", "conf"], ["Controles", "keys"]] : [["Jogar", "setup"], ["Carreira", "carreira"], ["Jogos na praia", "praia"], ["Assistir a um jogo", "watch"], ["Configurações", "conf"], ["Controles", "keys"]].concat(AP && AP.pix ? [["Apoiar", "apoio"]] : []);
const linhas = () => tela === "setup" ? ["mode"].concat(sel.mode === 0 ? ["role", "hand"] : [], ["help", "form", "form2", "level", "len"]) : tela === "conf" ? CONF : tela === "praia" ? ["jogo", "camisa", "hand", "help", "level"] : [];
const BOT = [["x", "Saca, ataca, bloqueia"], ["q", "Recepção"], ["t", "Peixinho"], ["R1", "Corre"], ["L3", "Liga e desliga o forçar"], ["R2", "Pede a bola ou troca"], ["L1", "Troca o saque"], ["L2", "Ritual do saque"], ["Dir", "Mira do saque e do ataque"]];
const LEV = [["L1", "Para a frente"], ["R1", "Para trás"], ["L2", "Chutada"], ["R2", "De central"], ["L1+R2", "China na frente"], ["R1+R2", "China atrás"], ["o", "Pipe, para o fundo"], ["L2+R2", "Central minus tempo"], ["L1+R1", "Pipe minus tempo"]], MIRA = [["o", "Para onde você olha"], ["o", "Segurando: chutada"], ["Dir", "Para baixo: central"], ["Dir", "Para trás: pipe"], ["o", "Segurando: minus tempo"]];
function escolhas(mode) { const o = { mode }; for (const k of ["role", "hand", "help", "form", "form2", "level", "len"]) o[k] = opcao(k); return o; }
function atleta(b, c, dt) {   // corta a bola ao entrar na tela e fica no instante da batida
  cena = Math.min(cena + dt * 0.55, 0.62); const s = 1.01 + cena, hit = c.ball.hit, tm = Math.min(s, hit), f = hit - tm, p = c.ball.cp; view(38); menuLight(true); z3d(true); Camera.position(-2.04, 2.0 * KY, -4.79); Camera.target(0.856, 1.92 * KY, -0.59); Camera.update();
  if (!b.menu) { b.canhoto = b.lefty; b.lefty = false; b.play("spike_run_diag"); b.menu = true; b.seq = 0 - 1; } b.time = tm; b.pos.y = 0; b.put(0, 0, 0); b.pose(dt, 0, null, 0, 0); b.o.render(); ball(p[0], p[2] * 1.03 + f * 2.2, 0 - p[1] - f * 0.8, 0, 0); z3d(false);
}
// devolve null, ou o que fazer: { ir: "volta" } ou { jogar: opções }
export function menu(dt, pad, J, b, c, toca) {
  t += dt; Screen.clear(TEAL); z3d(false); const R = linhas(), I = itens(), n = tela === "main" ? I.length : tela === "setup" || tela === "praia" ? R.length + 1 : tela === "conf" ? R.length : 1; if (cur >= n) cur = n - 1;
  const fora = Math.abs(pad.lx) > 60 || Math.abs(pad.ly) > 60, eixo = solto && fora, d = (J(Pads.DOWN) || (eixo && pad.ly > 60) ? 1 : 0) - (J(Pads.UP) || (eixo && pad.ly < -60) ? 1 : 0), dx = (J(Pads.RIGHT) || (eixo && pad.lx > 60 && Math.abs(pad.ly) < 60) ? 1 : 0) - (J(Pads.LEFT) || (eixo && pad.lx < -60 && Math.abs(pad.ly) < 60) ? 1 : 0), ok = J(Pads.CROSS), ini = J(Pads.START), volta = J(Pads.CIRCLE) || J(Pads.TRIANGLE); solto = !fora;
  if (d && n > 1) { cur = (cur + d + n) % n; toca("toque", 0.25); } if (cur < R.length && (dx || ok)) { muda(R[cur], dx || 1); toca("toque", 0.45); } let sai = null;
  if (tela === "main") {
    quad(420, 0, SW, 0, SW, SH, 300, SH, WOOD); quad(420, 0, 431, 0, 311, SH, 300, SH, WHITE); box(343, SH * 0.66, SW - 343, 7, WHITE); atleta(b, c, dt); logo.draw(38, 46);
    if (aviso.s) txt(aviso.s, 42, 122, aviso.s.length > 30 ? 0.52 : 0.68, WHITE); I.forEach((m, i) => { const q = I.length > 5 ? 39 : 47, y = (I.length > 5 ? 150 : 158) + i * q, on = i === cur; if (on) { box(40, y, 290, q - 3, WHITE); antena(40, y, 12, q - 3); } txt(m[0], on ? 70 : 40, y + (q >> 1) - 15, 0.96, on ? INK : WHITE); }); rodape([["x", "Escolher"]].concat(aviso.pausa ? [["o", "Continuar"]] : []));
    if (ok || (ini && !aviso.pausa)) { const a = I[cur][1]; toca("batida", 0.4); if (a === "volta" || a === "sai" || a === "carreira") sai = { ir: a }; else if (a === "watch") sai = { jogar: escolhas("watch") }; else abrir(a); } else if (aviso.pausa && (ini || volta)) sai = { ir: "volta" };
  } else {
    ttl(tela === "praia" ? "Jogos na praia" : tela === "setup" ? "Montar a partida" : tela === "conf" ? "Configurações" : tela === "apoio" ? "Apoie o projeto" : "Controles", 40, 34, 1.18, WHITE);
    if (tela === "setup") { R.forEach((k, i) => linha(k, 40, 88 + i * 37, 330, 34, i === cur)); const y = 392, on = cur === R.length; if (on) box(36, y - 4, 338, 54, WHITE); box(40, y, 330, 46, YEL); ttl("Entrar em quadra", 60, y + 12, 0.84, INK); quadra(418, 96, 180, 280); bloco(on ? "Tudo pronto." : R[cur] === "form" ? FX[opcao("form")] : O[R[cur]][2], 396, 390, 216, 0.58, WHITE); rodape([["x", "Escolher"], ["o", "Voltar"]]); if (ini || (on && ok)) sai = { jogar: escolhas(opcao("mode")) }; }
    if (tela === "praia") { R.forEach((k, i) => linha(k, 40, 88 + i * 42, 330, 38, i === cur)); const y = 392, on = cur === R.length; if (on) box(36, y - 4, 338, 54, WHITE); box(40, y, 330, 46, YEL); ttl("Ir para a areia", 60, y + 12, 0.84, INK); areia(418, 96, 180, 250); bloco(on ? "Tudo pronto." : R[cur] === "jogo" ? COMO[opcao("jogo")] : O[R[cur]][2], 396, 376, 216, 0.58, WHITE); rodape([["x", "Escolher"], ["o", "Voltar"]]); if (ini || (on && ok)) sai = { jogar: { jogo: opcao("jogo"), camisa: opcao("camisa"), hand: opcao("hand"), help: opcao("help"), level: opcao("level") } }; }
    if (tela === "conf") { R.forEach((k, i) => linha(k, 40, 88 + i * 40, 560, 37, i === cur)); bloco(O[R[cur]][2], 60, 414, 520, 0.62, WHITE); rodape([["lr", "Mudar"], ["o", "Voltar"]]); }
    if (tela === "keys") { const col = (T, L, x, w) => { txt(T, x, 86, 0.76, YEL); L.forEach((k, i) => { const m = L.length > 8, y = m ? 112 + i * 31 : 118 + i * 41; tecla(k[0], x, y, w, m ? 27 : 30); txt(k[1], x + w + 12, y + 5, 0.66, WHITE); }); }; col("Em jogo", BOT, 40, 48); col("Na hora de levantar", opcao("setm") === "btn" ? LEV : MIRA, 336, 84); rodape([["o", "Voltar"]]); }
    if (tela === "apoio") { const q = AP.qr, m = Math.floor(330 / (q.length + 8)), w = m * (q.length + 8); box(40, 92, w, w, WHITE); for (let y = 0; y < q.length; y++) { const l = q[y]; let x = 0; while (x < l.length) { if (l[x] === "1") { let f = x + 1; while (f < l.length && l[f] === "1") f++; box(40 + (x + 4) * m, 92 + (y + 4) * m, (f - x) * m, m, INK); x = f; } else x++; } }
      const X = 64 + w; bloco("Criado por " + AP.autor, X, 104, 590 - X, 0.8, YEL); bloco("O jogo é gratuito e de código aberto. Se quiser ajudar, qualquer valor vale. Abra o app do banco no celular e leia este código Pix.", X, 176, 590 - X, 0.62, WHITE); bloco("Quem recebe: " + AP.recebedor, X, 376, 590 - X, 0.58, WHITE); rodape([["o", "Voltar"]]); }
    if (volta) { guardar(); abrir("main", I.findIndex((m) => m[1] === tela)); cena = 0.62; toca("toque", 0.25); }
  }
  if (sai) { guardar(); view(56); menuLight(false); if (b.menu) b.lefty = b.canhoto; b.menu = false; } return sai;
}
export function carregando(s, k) { Screen.clear(TEAL); z3d(false); logo.draw(58, 150); txt(s, 62, 236, 0.74, WHITE); box(62, 276, 516, 14, INK); box(62, 276, 516 * k, 14, YEL); antena(58, 266, 8, 34); antena(574, 266, 8, 34); }
