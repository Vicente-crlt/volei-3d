// Palco da carreira: cenas da história e atleta girando ao lado das telas. Quem escolhe pessoas e lugares é car/palco.js; aqui só desenha.
import { KY, SW, SH, z3d, room, mark, flushMarks, net, view, menuLight, luzDe, movel, altura } from "./cena.js"; import { veste, solta, esquece, META } from "./jogador.js";
const FOCO = 1046.6, FUNDO = Color.new(27, 39, 53, 128); let J = null, G = [], foco = null, vit = false, gira = false, giro = 0.35, rosto = false, t = 0, fala = false, corte = true, clock = 0; const de = [0, 0, 0], para = [0, 0, 0], olho = [0, 0, 0], TEM = {}; for (const a of META.anims) TEM[a.name] = true;
const poe = (g) => { const b = veste(g.l, KY); b.id = g.id; b.px = g.x / 1000; b.pz = g.z / 1000; b.yaw = g.y / 1000; b.play(g.cl); b.time = G.length * 0.7; b.volta = false; b.put(b.px, b.pz, b.yaw); G.push(b); return b; }, toca = (b, n, f) => { if (!TEM[n]) return; b.play(n, f); b.volta = true; };
const abre = (j) => { J = JSON.parse(j); solta(); G = []; foco = null; t = 0; corte = true; fala = false; altura(2.43); };
export const ativo = () => J !== null;
export const P = {
  cena(j) { abre(j); vit = gira = false; for (const g of J.g) poe(g); esquece(); },
  vitrine(j) { const era = vit; abre(j); vit = gira = true; rosto = J.perto === 1; if (J.ang !== null) giro = J.ang / 1000; else if (!era) giro = 0.35; foco = poe(J.g[0]); },
  foca(id, a) { foco = null; for (const b of G) if (id && b.id === id) foco = b; fala = foco !== null; t = 0; corte = true; if (foco && a) toca(foco, a, 0.2); },
  cala() { fala = false; }, girar(d) { giro += d / 1000; gira = false; }, animar(n) { if (foco) toca(foco, n, 0.2); }, fecha() { J = null; solta(); G = []; foco = null; vit = false; },
};
export function quadro(dt) {
  clock += dt; t += dt; if (gira) giro += dt * 0.45; const d = vit ? 0 : J.dir / 1000; let alt, larg, y, cx, cz, lado = 0, Rx = SW / 2, Rw = SW - 40, Ry = SH * 0.36, Rh = SH * 0.62;
  if (vit) { const h = foco.h * 1.9; cx = foco.px; cz = foco.pz; Rx = 125; Rw = 236; Ry = SH * 0.42; Rh = SH * 0.76; if (rosto) { alt = 0.62; larg = 0.5; y = h * 0.905; } else { alt = h * 1.12; larg = 1.15; y = h * 0.5; } }
  else if (foco && !J.fr) { const h = foco.h * 1.9; alt = (J.me ? 1.35 : 1.12) - Math.min(0.12, t * 0.012); larg = 0.8; y = h * 0.86; cx = foco.px; cz = foco.pz; lado = 0.12; }
  else { alt = (J.fr ? 2.2 : J.n ? 2.0 : 3.6) - Math.min(0.2, t * 0.015); larg = J.fr ? 2.6 : 1.2 + J.n * 0.95; y = J.n ? 1.12 : 1.7; cx = J.cx / 1000; cz = J.cz / 1000; }
  const F = FOCO, dist = Math.max(alt * KY * F / Rh, larg * F / Rw), a = d + lado, s = Math.sin(a), c = Math.cos(a), dx = (SW / 2 - Rx) * dist / F, dy = (SH / 2 - Ry) * dist / F, X = cx + c * dx, Z = cz - s * dx, Y = y * KY - dy;
  const A = [X + s * dist, Y + 0.05, Z + c * dist], B = [X, Y, Z], e = corte ? 1 : 1 - Math.exp(0 - dt * 6); corte = false; for (let i = 0; i < 3; i++) { de[i] += (A[i] - de[i]) * e; para[i] += (B[i] - para[i]) * e; }
  if (globalThis.DBG) globalThis.PV = [d, a, dist, A, de[0], de[2], para[0], para[2], foco && foco.id, e];
  Screen.clear(FUNDO); view(34); luzDe(d); z3d(true); Camera.position(de[0], de[1], de[2]); Camera.target(para[0], para[1], para[2]); Camera.update(); room(0, true); movel(J.mv);
  for (const b of G) mark(0, b.px, b.pz, 1.15); flushMarks();
  for (const b of G) { b.time += dt; if (b.time >= b.dur - 0.02) { if (b.volta) { b.volta = false; b.play("stand", 0.35); } else b.time = 0; } let alvo = null; if (vit) b.yaw = Math.PI + giro; else if (b.id) { let o = foco && foco !== b ? foco : null; if (!o) for (const q of G) if (q.id && q !== b) { o = q; break; } if (o) { olho[0] = o.px; olho[1] = 1.72 * o.h; olho[2] = o.pz; } else { olho[0] = de[0]; olho[1] = de[1] / KY; olho[2] = de[2]; } if (b === foco) { for (let i = 0; i < 3; i++) olho[i] += ((i === 1 ? de[1] / KY : de[i]) - olho[i]) * 0.55; if (fala) olho[1] += Math.sin(t * 5.2) * 0.09 + Math.sin(t * 2.1) * 0.08; } alvo = olho; } b.put(b.px, b.pz, b.yaw); b.pose(dt, b.yaw, alvo, 0.85, 0); b.o.render(); }
  net(); z3d(false);
}
export const sai = () => { view(56); menuLight(false); };
