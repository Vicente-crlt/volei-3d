// Carreira no PS2: carrega as telas (carreira.js), desenha para elas, grava no cartão e passa os pedidos de jogo para volei.js
import { SW, SH, z3d } from "./cena.js"; import { F, TF, txt, box, tecla, carregando, DIR } from "./menu.js"; import { P, quadro, ativo, sai } from "./palco.js"; import { soltaPanos } from "./jogador.js"; import { randf } from "./match.js";
let A = null, H = null; const TEAL = Color.new(18, 82, 90, 128), INK = Color.new(11, 32, 54, 128), WHITE = Color.new(255, 255, 255, 128), CORES = {};
const cor = (h) => { let c = CORES[h]; if (c === undefined) { const n = parseInt(h.slice(1, 7), 16) | 0; c = CORES[h] = Color.new((n >> 16) & 255, (n >> 8) & 255, n & 255, h.length > 7 ? parseInt(h.slice(7, 9), 16) >> 1 : 128); } return c; };
const NOME = { "L1 R1": "L1 R1", ini: "Start" }, ESC = { escudo: [[0 - 17, 0 - 19], [17, 0 - 19], [17, 5], [12, 17], [0, 26], [0 - 12, 17], [0 - 17, 5]], losango: [[0, 0 - 27], [23, 0], [0, 27], [0 - 23, 0]], hexagono: [[0, 0 - 23], [20, 0 - 12], [20, 12], [0, 23], [0 - 20, 12], [0 - 20, 0 - 12]], triangulo: [[0 - 28, 0 - 17], [28, 0 - 17], [0, 30]] };
const desenho = {
  box(x, y, w, h, c) { box(x, y, w, h, cor(c)); }, larg(s, f) { const t = f ? TF : F; t.scale = 1; return t.getTextSize(s).width | 0; },
  txt(s, x, y, k, f, c) { txt(s, x, y, Math.fround(k), cor(c), 0, f ? TF : F); },
  esc(x, y, w, L) { const X = (x | 0) + (w | 0) / 2, Y = (y | 0) + (w | 0) / 2, k = (w | 0) / 60, a = cor(L[1]), b = cor(L[2]); if (L[0] === "flamula") { box(X - 17 * k, Y - 20 * k, 34 * k, 36 * k, a); Draw.triangle(X - 17 * k, Y + 15 * k, X, Y + 15 * k, X - 17 * k, Y + 27 * k, a); Draw.triangle(X, Y + 15 * k, X + 17 * k, Y + 15 * k, X + 17 * k, Y + 27 * k, a); } else if (L[0] === "circulo") Draw.circle(X, Y, 20 * k, a, true); else { const Q = ESC[L[0]] || ESC.escudo; for (let i = 1; i < Q.length - 1; i++) Draw.triangle(X + Q[0][0] * k, Y + Q[0][1] * k, X + Q[i][0] * k, Y + Q[i][1] * k, X + Q[i + 1][0] * k, Y + Q[i + 1][1] * k, a); } Draw.circle(X, Y, 11 * k, b, true); Draw.circle(X, Y, 8.6 * k, a, true); box(X - 9 * k, Y - k, 18 * k, 2.2 * k, b); box(X - k, Y - 9 * k, 2.2 * k, 18 * k, b); },
  bola(n, x, y) { tecla(NOME[n] || n, x | 0, y | 0, n.length > 2 ? 52 : 26, 20, 0.44); }, tri(x, y, d, c) { x = x | 0; y = y | 0; const e = d < 0 ? 0 - 5 : 5; Draw.triangle(x + e, y, x - e, y - 6, x - e, y + 6, cor(c)); },
};
// ---------------------------------------------------------------- cartão de memória
const disco = {
  linha(n) { const f = std.open(DIR + "/" + n, "r"); if (!f) return null; const t = f.getline(); f.close(); return t; }, le: (n) => std.loadFile(DIR + "/" + n), apaga: (n) => { os.remove(DIR + "/" + n); },
  grava(n, t) { try { os.mkdir(DIR); const f = std.open(DIR + "/" + n, "w"); if (!f) return false; f.puts(t); f.flush(); const e = f.error(); f.close(); if (e) return false; const g = std.open(DIR + "/" + n, "rb"); if (!g) return false; g.seek(0, std.SEEK_END); const q = g.tell(); g.close(); return q >= t.length; } catch (e) { console.log("cartao: " + e); return false; } },
};
const salvando = (s) => { z3d(false); const w = 250; box(SW / 2 - w / 2, 30, w, 40, INK); txt(s, SW / 2, 40, 0.62, WHITE, 1); H.flip(); };
// ---------------------------------------------------------------- o que vem da carreira é double: aqui tudo vira inteiro ou float de 32 bits
export const conta = (v) => typeof v === "number" ? (Number.isInteger(v) && v < 2e9 && v > -2e9 ? v | 0 : Math.fround(v)) : Array.isArray(v) ? v.map(conta) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, conta(x)])) : v;
export function abre(h) {
  H = h; carregando("Abrindo a carreira", 0.1); H.flip(); soltaPanos(); std.gc();
  if (!A) { globalThis.crypto = { getRandomValues(a) { for (let i = 0; i < a.length; i++) a[i] = ((randf() * 65536) | 0) * 32768 + ((randf() * 32768) | 0); return a; } }; globalThis.PS2erro = (e) => { console.log("@@ ERRO " + e + (e.stack || "")); }; carregando("Abrindo a carreira", 0.35); H.flip(); std.loadScript("carreira.js"); carregando("Abrindo a carreira", 0.8); H.flip(); A = globalThis.PS2carreira({ desenho, alto: SH, palco: P, jogar: (q) => { P.fecha(); sai(); H.jogar(q); }, sair: () => { P.fecha(); sai(); H.sair(); }, som: (n) => H.som(n === "volta" ? "toque" : "batida", n === "volta" ? 0.25 : 0.35), disco, salvando }); }
  A.C.abre(); std.gc(); globalThis.CAR = A;
}
const seg = {}, B = {}; const TECLAS = () => [["x", Pads.CROSS], ["o", Pads.CIRCLE], ["q", Pads.SQUARE], ["t", Pads.TRIANGLE], ["l", Pads.L1], ["r", Pads.R1], ["ini", Pads.START], ["c", Pads.UP], ["b", Pads.DOWN], ["e", Pads.LEFT], ["d", Pads.RIGHT]]; let LT = null;
export function comando(dt, pad, J) { LT = LT || TECLAS(); for (const [k, b] of LT) B[k] = J(b); seg.e = pad.pressed(Pads.LEFT); seg.d = pad.pressed(Pads.RIGHT); seg.c = pad.pressed(Pads.UP); seg.b = pad.pressed(Pads.DOWN); seg.l2 = pad.pressed(Pads.L2); seg.r2 = pad.pressed(Pads.R2); A.passo((dt * 1000) | 0, B, seg, pad.lx | 0, pad.ly | 0, pad.rx | 0, pad.ry | 0); }
export function tela(dt, pad, J, jogando) { comando(dt, pad, J); if (jogando()) return; if (ativo()) quadro(dt); else { Screen.clear(TEAL); z3d(false); } A.desenha(); }
export const banco = (j, faz, fim) => A.banco(j, faz, fim), desenhaBanco = () => A.desenha();
