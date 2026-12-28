// Jogadores no PS2: malhas com pele (25 ossos), animações prontas em float, troca suave, cabeça que segue a bola e espelho para canhotos
export const META = JSON.parse(std.loadFile("anims.jsn")); const W = 103, NB = 25, E = JSON.parse(std.loadFile("esq.jsn")), FPS = META.fps, ID = {}; META.anims.forEach((a, i) => { ID[a.name] = i; });
export const LEFT = /^(spike|serve|set_onehand|ritual|dive|set_dive|fist|dig_foot|set_foot)/, HW = [[1.01, 0.98], [1.03, 0.99], [1.08, 0.95], [1.05, 1.0], [1.03, 0.99], [1.08, 0.95], [0.97, 1.02]];
const HS = ["f", "c", "s", "b", "n", "n"], bi = (n) => E.bones.indexOf(n), NECK = bi("neck"), HEAD = bi("head"), MIR = new Int32Array(NB);
for (let i = 0; i < NB; i++) MIR[i] = E.mir[i];
// o fator vai dentro de uma lista: número quebrado passado como argumento chega zerado no código nativo; e só passam quatro argumentos
const mixN = Native.compile({ args: ["Float32Array", "Float32Array", "Float32Array", "int"], returns: "void" }, (D, p, K, o) => { let q = o + 103; const k = K[0]; for (let j = 0; j < 103; j++) { const a = D[o + j]; p[j] = a + (D[q + j] - a) * k; } });
let D = null; const K1 = new Float32Array(1); const mesh = {}, tex = {}, tmp = new Float32Array(W);
export const readBin = (n) => { const f = std.open(n, "rb"); f.seek(0, std.SEEK_END); const s = f.tell(); f.seek(0, std.SEEK_SET); const b = new ArrayBuffer(s); f.read(b, 0, s); f.close(); return b; };
export function loadAnims() { D = new Float32Array(readBin("anims.dat")); }
export const files = (i, k) => ["p" + (i === 1 && k !== 6 ? "t" : "j") + HS[(k + i * 2) % 6], "t" + i + k];
const nova = (n) => { const i = new Image(n + ".png"); i.filter = LINEAR; return i; }; let BASE = null;
export const pano = (t) => tex[t] || (tex[t] = nova(t)), malha = (m) => { if (!BASE) BASE = nova("roupa"); return mesh[m] || (mesh[m] = new RenderData(m + ".gltf", BASE)); };
// ---------------------------------------------------------------- roupas da carreira: índices prontos no disco e a paleta feita na hora com as cores do atleta
const PECA = {}, le = (n) => PECA[n] || (PECA[n] = new Uint8Array(readBin(n + ".dat"))), CABELO = "fcsbnn"; export const esquece = () => { for (const k of Object.keys(PECA)) if (k[1] === "c" || k[1] === "t") delete PECA[k]; let n = 0; for (const b of FILA) if (b.minha) n++; for (const b of FILA) if (!b.uso && b.minha && n > 14) { b.pinta(BASE, false); b.ch = ""; n--; } };   // roupa de quem não está em quadra é devolvida: cada uma ocupa 64 KB
const FAIXA = [[0, 48, "sk"], [48, 40, "co"], [88, 24, "ac"], [112, 28, "sh"], [140, 12, "tx"], [152, 28, "hr"]];
export function tecido(l) {
  const im = nova("roupa"), P = new Uint8Array(im.pixels), C = new Uint8Array(im.palette); P.set(le("rc" + l.st), 0); P.set(le(l.sc ? "rtn" : "rt" + (l.tk && !l.pr ? "t" : "j") + l.es), 24576);
  const L = le(l.pr ? "rpp" : "rpi"); for (let y = 0; y < 104; y++) P.set(L.subarray(y * 80, y * 80 + 80), (96 + y) * 256 + 176);
  if (!l.sc && !l.em) { const E = le("rsem"), x = E[0], y0 = E[1], w = E[2], h = E[3]; for (let y = 0; y < h; y++) P.set(E.subarray(4 + y * w, 4 + y * w + w), (y0 + y) * 256 + x); }
  if (!l.sc && l.nu) { const N = le("rnum"); let o = 0; for (let f = 0; f < 2; f++) { const X = N[o], Y = N[o + 1], w = N[o + 2], h = N[o + 3], n = l.nu.length; for (let q = 0; q < n && q < 2; q++) { const m = o + 4 + (l.nu.charCodeAt(q) - 48) * w * h, dx = n < 2 ? 0 : q ? (w >> 1) + 1 : 0 - (w >> 1) - 1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (N[m + y * w + x]) { const i = (Y + y) * 256 + X + x + dx, v = P[i]; P[i] = v >= 48 && v < 88 ? 140 + (((v - 48) * 3 / 10) | 0) : v >= 88 && v < 112 ? 140 + ((v - 88) >> 1) : 147; } } o += 4 + w * h * 10; } }
  const poe = (i, r, g, b) => { const q = i & 24, j = (q === 8 ? i + 8 : q === 16 ? i - 8 : i) * 4; C[j] = r > 255 ? 255 : r; C[j + 1] = g > 255 ? 255 : g; C[j + 2] = b > 255 ? 255 : b; C[j + 3] = 128; };
  for (const [a, q, k] of FAIXA) { const c = l[k], r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255; for (let i = 0; i < q; i++) { const u = (2 * i + 1) * 8, z = q * 10; poe(a + i, (r * u / z) | 0, (g * u / z) | 0, (b * u / z) | 0); } }
  const X = le("rfixo"); for (let i = 0; i < 76; i++) poe(180 + i, X[i * 3], X[i * 3 + 1], X[i * 3 + 2]); return im;
}
export const corpoDe = (l) => "p" + (l.pr ? (l.sc ? "n" : "u") : l.tk ? "t" : "j") + CABELO[l.st];
// os bonecos nunca são descartados (o motor corrompe a memória ao liberar os ossos): ficam numa fila e trocam de roupa
const FILA = []; export const conta = () => FILA.length + " bonecos " + FILA.map((b) => b.m).sort().join(" "); export const solta = () => { for (const b of FILA) b.uso = false; }, larga = (b) => { b.uso = false; };
export function pega(m, KY, ch) { let b = null; for (const x of FILA) if (!x.uso && x.m === m && (!b || x.ch === ch)) b = x; if (!b && FILA.length > 43) for (const x of FILA) if (!x.uso && x.m[1] === m[1]) b = x; if (!b) { b = new Boneco(m, KY); FILA.push(b); } b.uso = true; b.seq = 0 - 1; b.lefty = false; b.menu = false; b.look[2] = 0; return b; }
export function veste(l, KY) { const ch = JSON.stringify(l), b = pega(corpoDe(l), KY, ch); if (b.ch !== ch) { b.pinta(tecido(l), true); b.ch = ch; } b.medida(l.h / 1000, l.w / 1000); b.lefty = !!l.lf; return b; }
export function pronto(m, t, KY) { const b = pega(m, KY, t); if (b.ch !== t) { b.pinta(pano(t), false); b.ch = t; } return b; }   // atleta do jogo rápido: textura inteira pronta
export function soltaPanos() { solta(); for (const b of FILA) if (!b.minha) { b.pinta(BASE, false); b.ch = ""; } for (const k of Object.keys(tex)) { tex[k].free(); delete tex[k]; } }   // libera as roupas do jogo rápido antes da carreira
const Q = new Float32Array(4), chain = (p, list) => { let x = p[3], y = p[4], z = p[5], w = p[6]; for (let n = 0; n < list.length; n++) { const j = 3 + list[n] * 4, a = p[j], b = p[j + 1], c = p[j + 2], d = p[j + 3], X = w * a + x * d + y * c - z * b, Y = w * b - x * c + y * d + z * a, Z = w * c + x * b - y * a + z * d; w = w * d - x * a - y * b - z * c; x = X; y = Y; z = Z; } Q[0] = x; Q[1] = y; Q[2] = z; Q[3] = w; };
const CH = [bi("spine"), bi("chest")], ARM = [[bi("r_upper"), [bi("spine"), bi("chest"), bi("r_clav")]], [bi("l_upper"), [bi("spine"), bi("chest"), bi("l_clav")]]];
export class Boneco {
  constructor(m, KY) {
    const d = malha(m).clone(); d.setTexture(0, BASE); this.m = m; this.ch = ""; this.minha = null; d.accurate_clipping = false; d.pipeline = Render.PL_DEFAULT; this.data = d; this.o = new RenderObject(d); this.b = this.o.bones; this.rot = this.b.map((b) => b.rotation); this.pp = this.b[0].position; this.KY = KY || 1.0;
    this.medida(1, 1);   // x2: o programa de pele do motor soma os pesos partindo de w = 1, e tudo sai pela metade
    const h = this.b[HEAD], s = h.scale; h.position.y = h.position.y - 0.022; s.x = 1.05; s.y = 1.05; s.z = 1.05;
    this.p = new Float32Array(W); this.from = new Float32Array(W); this.fade = 1; this.fadeT = 0.15; this.time = 0; this.dur = 1; this.mir = false; this.lefty = false; this.look = [0, 0, 0]; this.seq = 0 - 1; this.pos = { x: 0, y: 0, z: 0 }; this.ang = { x: 0, y: 0, z: 0 };
  }
  medida(h, w) { this.h = h; this.o.scale = { x: 2 * h * w, y: 2 * h * this.KY, z: 2 * h * w }; }
  pinta(t, minha) { this.data.setTexture(0, t); if (this.minha) this.minha.free(); this.minha = minha ? t : null; }
  play(n, fade) { if (fade) { this.from.set(this.p); this.fade = 0; this.fadeT = fade; } else this.fade = 1; const id = ID[n] === undefined ? ID.stand : ID[n]; this.n0 = E.off[id]; this.nf = E.frames[id]; this.dur = (this.nf - 1) / FPS; this.time = 0; this.mir = this.lefty && LEFT.test(n); }
  // alvo = [x, y, z] da bola (ou nulo), k = força do olhar, arm = inclinação dos braços no bloqueio (m)
  pose(dt, yaw, target, k, arm) {
    const p = this.p, x = this.time * FPS; let i0 = Math.floor(x); if (i0 > this.nf - 2) i0 = this.nf - 2; if (i0 < 0) i0 = 0; let f0 = x - i0; if (f0 > 1) f0 = 1.0; const o = (this.n0 + i0) * W; K1[0] = f0;
    if (this.mir) { const t = tmp; mixN(D, t, K1, o); p[0] = 0 - t[0]; p[1] = t[1]; p[2] = t[2]; for (let i = 0, j = 3; i < NB; i++, j += 4) { const m = 3 + MIR[i] * 4; p[m] = t[j]; p[m + 1] = 0 - t[j + 1]; p[m + 2] = 0 - t[j + 2]; p[m + 3] = t[j + 3]; } } else mixN(D, p, K1, o);
    const L = this.look, e = 1 - Math.exp(0 - dt * 11);
    if (target) { chain(p, CH); const s = Math.sin(yaw), c = Math.cos(yaw), wx = target[0] - this.pos.x - (p[0] * c + p[2] * s) * 4.095875, wy = target[1] - p[1] * 4.095875 - 0.62, wz = target[2] - this.pos.z - (p[2] * c - p[0] * s) * 4.095875, l = 1 / Math.sqrt(wx * wx + wy * wy + wz * wz + 0.0001), vx = (wx * c - wz * s) * l, vy = wy * l, vz = (wx * s + wz * c) * l;
      const qx = 0 - Q[0], qy = 0 - Q[1], qz = 0 - Q[2], qw = Q[3], tx = 2 * (qy * vz - qz * vy), ty = 2 * (qz * vx - qx * vz), tz = 2 * (qx * vy - qy * vx), X = vx + qw * tx + qy * tz - qz * ty, Y = vy + qw * ty + qz * tx - qx * tz, Z = vz + qw * tz + qx * ty - qy * tx;
      L[0] += (Math.max(-1.05, Math.min(1.05, Math.atan2(0 - X, 0 - Z))) - L[0]) * e; L[1] += (Math.max(-0.7, Math.min(0.95, Math.asin(Math.max(-1, Math.min(1, Y))))) - L[1]) * e; L[2] += (k - L[2]) * e; } else L[2] = L[2] * 0.9;
    if (L[2] > 0.02) { for (let n = 0; n < 2; n++) { const u = (n ? 0.55 : 0.45) * 0.5, sy = Math.sin(L[0] * u), cy = Math.cos(L[0] * u), sx = Math.sin(L[1] * u), cx = Math.cos(L[1] * u), j = 3 + (n ? HEAD : NECK) * 4; let a = cy * sx, b = sy * cx, c = 0 - sy * sx, d = cy * cx; const q = L[2], r = 1 - q; if (p[j + 3] < 0) { a = 0 - a; b = 0 - b; c = 0 - c; d = 0 - d; } a = p[j] * r + a * q; b = p[j + 1] * r + b * q; c = p[j + 2] * r + c * q; d = p[j + 3] * r + d * q; const l = 1 / Math.sqrt(a * a + b * b + c * c + d * d); p[j] = a * l; p[j + 1] = b * l; p[j + 2] = c * l; p[j + 3] = d * l; } }
    if (arm && Math.abs(arm) > 0.004) { const h = Math.asin(Math.max(-0.7, Math.min(0.7, arm / 0.6))) * 0.5, s = Math.sin(h), c = Math.cos(h); for (const [b, ch] of ARM) { chain(p, ch); // gira em volta do eixo da frente, visto do osso pai
      const x0 = 0 - Q[0], y0 = 0 - Q[1], z0 = 0 - Q[2], w0 = Q[3], tx = 0 - 2 * y0, ty = 2 * x0, X = (w0 * tx - z0 * ty) * s, Y = (w0 * ty + z0 * tx) * s, Z = (x0 * ty - y0 * tx - 1) * s, j = 3 + b * 4, a = p[j], g = p[j + 1], d = p[j + 2], w = p[j + 3]; p[j] = c * a + X * w + Y * d - Z * g; p[j + 1] = c * g - X * d + Y * w + Z * a; p[j + 2] = c * d + X * g - Y * a + Z * w; p[j + 3] = c * w - X * a - Y * g - Z * d; } }
    if (this.fade < 1) { this.fade = Math.min(1, this.fade + dt / this.fadeT); const f = this.from, q = this.fade * this.fade * (3 - 2 * this.fade), r = 1 - q; for (let j = 0; j < 3; j++) p[j] = f[j] * r + p[j] * q; for (let j = 3; j < W; j += 4) { const s = f[j] * p[j] + f[j + 1] * p[j + 1] + f[j + 2] * p[j + 2] + f[j + 3] * p[j + 3] < 0 ? 0 - r : r, a = f[j] * s + p[j] * q, b = f[j + 1] * s + p[j + 1] * q, g = f[j + 2] * s + p[j + 2] * q, d = f[j + 3] * s + p[j + 3] * q, l = 1 / Math.sqrt(a * a + b * b + g * g + d * d); p[j] = a * l; p[j + 1] = b * l; p[j + 2] = g * l; p[j + 3] = d * l; } }
    const u = this.pp, R = this.rot; u.x = p[0] * 4.095875; u.y = p[1] * 4.095875; u.z = p[2] * 4.095875; for (let i = 0, j = 3; i < NB; i++, j += 4) { const v = R[i]; v.x = p[j]; v.y = p[j + 1]; v.z = p[j + 2]; v.w = p[j + 3]; }
  }
  put(x, z, yaw) { this.pos.x = x; this.pos.z = z; this.ang.y = yaw; this.o.position = this.pos; this.o.rotation = this.ang; }
}
