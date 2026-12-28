// Ginásio: piso com linhas, rede, postes, arquibancada com torcida e bola. Tudo leve (poucas peças, texturas desenhadas aqui).
import * as THREE from "three";
import { NET, W, L, RB } from "./match.js";

const canvas = (w, h, draw, nitida = 8) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = nitida; return t; };

function floor(leve) {
  const FW = 20, FL = 30, k = leve ? 40 : 64, t = canvas(FW * k, FL * k, (x, w, h) => {
    x.fillStyle = "#1d6f78"; x.fillRect(0, 0, w, h);                         // zona livre
    const X = (v) => (v + FW / 2) * k, Z = (v) => (v + FL / 2) * k;
    x.fillStyle = "#d98a4b"; x.fillRect(X(-W), Z(-L), 2 * W * k, 2 * L * k); // quadra
    x.fillStyle = "#c9763a"; x.fillRect(X(-W), Z(-3), 2 * W * k, 6 * k);     // zona de ataque
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${i & 1 ? "255,255,255" : "0,0,0"},0.018)`; x.fillRect(Math.random() * w, Math.random() * h, 40 + Math.random() * 180, 3 + Math.random() * 10); }
    x.strokeStyle = "rgba(0,0,0,0.05)"; x.lineWidth = 2; for (let i = 0; i < w; i += 1.5 * k) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); }
    x.strokeStyle = "#fff"; x.lineWidth = 0.05 * k; const o = 0.025;
    x.strokeRect(X(-W + o), Z(-L + o), (2 * W - 2 * o) * k, (2 * L - 2 * o) * k);
    for (const z of [0, -2.975, 2.975]) { x.beginPath(); x.moveTo(X(-W), Z(z)); x.lineTo(X(W), Z(z)); x.stroke(); }
    x.setLineDash([0.15 * k, 0.2 * k]); for (const z of [-2.975, 2.975]) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X(s * W), Z(z)); x.lineTo(X(s * (W + 1.75)), Z(z)); x.stroke(); }
  }, leve ? 2 : 8);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(FW, FL), leve ? new THREE.MeshLambertMaterial({ map: t }) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.42 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}

function net() {
  const g = new THREE.Group(), up = new THREE.Group(), w = 9.5, t = canvas(1024, 108, (x, cw, ch) => {
    x.strokeStyle = "rgba(20,22,26,0.85)"; x.lineWidth = 1.6; for (let i = 0; i <= cw; i += 10.8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, ch); x.stroke(); } for (let i = 0; i <= ch; i += 10.8) { x.beginPath(); x.moveTo(0, i); x.lineTo(cw, i); x.stroke(); }
    x.fillStyle = "#f6f6f4"; x.fillRect(0, 0, cw, 8); x.fillRect(0, ch - 5, cw, 5); x.fillRect(cw * 0.025, 0, 5, ch); x.fillRect(cw * 0.975 - 5, 0, 5, ch);
  });
  const n = new THREE.Mesh(new THREE.PlaneGeometry(w, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, depthWrite: false })); n.position.y = NET - 0.5; g.add(up); up.add(n); g.net = n; g.sobe = up;
  const post = new THREE.MeshStandardMaterial({ color: "#2b4fa8", roughness: 0.4 }), foam = new THREE.MeshStandardMaterial({ color: "#f2c200", roughness: 0.8 });
  const at = canvas(8, 180, (x, a, b) => { for (let i = 0; i < b; i += 10) { x.fillStyle = (i / 10) & 1 ? "#fff" : "#d8232a"; x.fillRect(0, i, a, 10); } });
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.55, 12), post); p.position.set(s * 5.2, 1.275, 0); p.castShadow = true; g.add(p);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.7, 12), foam); pad.position.set(s * 5.2, 0.85, 0); g.add(pad);
    const an = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.8, 6), new THREE.MeshBasicMaterial({ map: at })); an.position.set(s * W, NET - 0.1, 0); up.add(an);
    const rope = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.012, 0.012), new THREE.MeshBasicMaterial({ color: "#eee" })); rope.position.set(s * 4.97, NET - 0.02, 0); up.add(rope);
  }
  return g;
}

// várias caixas com a mesma cor numa peça só: menos trabalho por quadro
const junta = (L) => { const P = [], N = [], I = []; for (const g of L) { const b = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (const i of g.index.array) I.push(i + b); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; };
function hall(crowdOn, leve) {
  const g = new THREE.Group(), wall = new THREE.MeshLambertMaterial({ color: "#26364a" }), step = new THREE.MeshLambertMaterial({ color: "#3a4c63" }), M = new THREE.Matrix4();
  const base = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshLambertMaterial({ color: "#16494f" })); base.rotation.x = -Math.PI / 2; base.position.y = -0.02; g.add(base);
  const seats = [], tras = [], fundo = (g.fundo = new THREE.Group()), stand = (len, x, z, ry, seats_ = seats, onde = g) => {   // degraus
    const D = []; for (let i = 0; i < 6; i++) { D.push(new THREE.BoxGeometry(len, 0.5 + i * 0.5, 0.95).translate(0, (0.5 + i * 0.5) / 2, -i * 0.95));
      for (let u = -len / 2 + 0.5; u < len / 2 - 0.4; u += 0.62) if (Math.random() < 0.8) seats_.push([u + Math.random() * 0.12, 0.5 + i * 0.5, -i * 0.95, x, z, ry]); }
    const s = new THREE.Mesh(junta(D), step); s.position.set(x, 0, z); s.rotation.y = ry; onde.add(s); };
  // arquibancada atrás da câmera: só aparece quando a pessoa olha para trás, senão taparia a visão de quem saca
  fundo.visible = false; g.add(fundo); stand(18, 0, 18.2, Math.PI, tras, fundo);
  stand(30, -11.5, 0, Math.PI / 2); stand(30, 11.5, 0, -Math.PI / 2); stand(18, 0, -17, 0);
  for (const [w, x, z, ry] of [[46, -18, 0, Math.PI / 2], [46, 18, 0, -Math.PI / 2], [46, 0, -23.5, 0], [46, 0, 24, Math.PI]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 12), wall); m.position.set(x, 6, z); m.rotation.y = ry; g.add(m); }
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(46, 50), new THREE.MeshLambertMaterial({ color: "#1b2735" })); roof.rotation.x = Math.PI / 2; roof.position.y = 12; g.add(roof);
  const lamp = new THREE.InstancedMesh(new THREE.BoxGeometry(2.4, 0.1, 0.7), new THREE.MeshBasicMaterial({ color: "#fff8e6" }), 15); for (let i = 0; i < 15; i++) lamp.setMatrixAt(i, M.makeTranslation(((i % 3) - 1) * 7, 11.8, (Math.floor(i / 3) - 2) * 7)); g.add(lamp);
  // placas em volta da quadra
  const ad = canvas(1024, 64, (x, w, h) => { const c = ["#0e4fa8", "#f2c200", "#0b7a4b", "#d8432a"], t = ["VÔLEI DE RUA", "SAQUE VIAGEM", "ARENA CENTRAL", "JOGUE JUNTO"]; for (let i = 0; i < 4; i++) { x.fillStyle = c[i]; x.fillRect((i * w) / 4, 0, w / 4, h); x.fillStyle = i === 1 ? "#10233f" : "#fff"; x.font = "800 25px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t[i], ((i + 0.5) * w) / 4, h / 2 + 2); } });
  for (const [w, x, z, ry] of [[24, -9.6, 0, Math.PI / 2], [24, 9.6, 0, -Math.PI / 2], [16, 0, -15.2, 0]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.9), new THREE.MeshBasicMaterial({ map: ad })); m.position.set(x, 0.45, z); m.rotation.y = ry; g.add(m); }
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(16, 0.9), new THREE.MeshBasicMaterial({ map: ad })); pl.position.set(0, 0.45, 16.6); pl.rotation.y = Math.PI; fundo.add(pl);
  // arena grande: segundo andar de arquibancada, paredes mais longe e telão no alto. Fica escondida até o ginásio pedir
  const arena = (g.arena = new THREE.Group()), alto = []; arena.visible = false; g.add(arena); g.paredes = g.children.filter((m) => m.material === wall || m === roof); g.placas = g.children.filter((m) => m.material?.map); g.wall = wall;
  for (const [len, x, z, ry] of [[40, -18.2, 0, Math.PI / 2], [40, 18.2, 0, -Math.PI / 2], [30, 0, -23.6, 0]]) { const s = new THREE.Group(), front = new THREE.Mesh(new THREE.BoxGeometry(len, 1.1, 0.2), new THREE.MeshLambertMaterial({ color: "#0b2036" })); front.position.set(0, 4.3, 0.55); s.add(front); for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(len, 0.6, 0.95), step); b.position.set(0, 4 + i * 0.6, -i * 0.95); s.add(b); for (let u = -len / 2 + 0.5; u < len / 2 - 0.4; u += 0.66) if (Math.random() < 0.8) alto.push([u + Math.random() * 0.12, 4.3 + i * 0.6, -i * 0.95, x, z, ry]); } s.position.set(x, 0, z); s.rotation.y = ry; arena.add(s); }
  for (const [w, x, z, ry] of [[70, -25, 0, Math.PI / 2], [70, 25, 0, -Math.PI / 2], [60, 0, -30, 0], [60, 0, 30, Math.PI]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 17), new THREE.MeshLambertMaterial({ color: "#16202d" })); m.position.set(x, 8.5, z); m.rotation.y = ry; arena.add(m); }
  const teto = new THREE.Mesh(new THREE.PlaneGeometry(60, 70), new THREE.MeshLambertMaterial({ color: "#111a25" })); teto.rotation.x = Math.PI / 2; teto.position.y = 17; arena.add(teto); const telao = new THREE.Mesh(new THREE.BoxGeometry(9, 2.6, 0.3), [0, 1, 2, 3, 4, 5].map((i) => new THREE.MeshBasicMaterial(i === 4 ? { map: ad } : { color: "#0b2036" }))); telao.position.set(0, 9.6, -21); arena.add(telao);
  // embaralha os lugares: assim dá para encher só uma parte e ficar espalhado
  const mexe = (L) => { for (let i = L.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [L[i], L[j]] = [L[j], L[i]]; } }; mexe(seats); mexe(alto); mexe(tras);
  if (crowdOn) {   // torcida: corpo e cabeça de cada pessoa em duas peças repetidas
    const gente = (seats) => { const body = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.62, 0.28), new THREE.MeshLambertMaterial(), seats.length), head = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.13, leve ? 0 : 1), new THREE.MeshLambertMaterial(), seats.length);
    const c = new THREE.Color(), col = ["#f2c200", "#12409a", "#c8322b", "#f0f0ec", "#0b7a4b", "#3b3f4a", "#7a4fa3", "#e07b2a"], sk = ["#e0b08a", "#b57e58", "#8a5a3c", "#5c3b28"], v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
    seats.forEach(([u, y, d, x, z, ry], i) => { q.setFromEuler(e.set(0, ry, 0)); v.set(u, 0, d).applyQuaternion(q); v.x += x; v.z += z; v.y = y + 0.33; M.compose(v, q, one); body.setMatrixAt(i, M); body.setColorAt(i, c.set(col[(Math.random() * 8) | 0])); v.y = y + 0.8; M.compose(v, q, one); head.setMatrixAt(i, M); head.setColorAt(i, c.set(sk[(Math.random() * 4) | 0])); });
    const q0 = new THREE.Group(); q0.add(body, head); let f0 = 1, k0 = 1; const conta = () => { body.count = head.count = Math.round(seats.length * f0 * k0); }; q0.povo = (k) => { k0 = k; conta(); }; q0.enche = (f, cor) => { f0 = f; conta(); for (let i = 0; i < seats.length; i++) body.setColorAt(i, c.set(cor && i % 5 < 2 ? cor : col[(i * 7) % 8])); body.instanceColor.needsUpdate = true; }; return q0; };
    g.crowd = new THREE.Group(); g.cima = gente(alto); g.baixo = gente(seats); g.cima.visible = false; g.crowd.add(g.baixo, g.cima); g.atras = gente(tras); fundo.add(g.atras); const e0 = g.baixo.enche; g.baixo.enche = (f, cor) => { e0(f, cor); g.atras.enche(f, cor); }; g.add(g.crowd);
  }
  return g;
}

// bola de 18 gomos: esfera feita de um cubo, 3 faixas por face
export function makeBall() {
  const pos = [], col = [], nor = [], S = 0.02, A = 3, B = 9, C = ["#ffc800", "#0b4aa8", "#f2f2ee"].map((c) => new THREE.Color(c)), F = [[0, 1, 1, 2, 1, 0, 1], [0, -1, 1, 2, 1, 0, 1], [1, 1, 2, 0, 0, 2, 0], [1, -1, 2, 0, 0, 2, 0], [2, 1, 0, 1, 2, 1, 2], [2, -1, 0, 1, 2, 1, 2]];
  for (const [n, s, u, v, ...c] of F) for (let k = 0; k < 3; k++) {
    const u0 = -1 + (2 * k) / 3 + S, u1 = u0 + 2 / 3 - 2 * S, flip = (s > 0) !== ((n + 1) % 3 === u);
    const P = (i, j) => { const p = [0, 0, 0]; p[n] = s; p[u] = u0 + ((u1 - u0) * i) / A; p[v] = -1 + S + ((2 - 2 * S) * j) / B; const l = Math.hypot(...p); return p.map((x) => x / l); };
    for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = P(i, j), b = P(i + 1, j), d = P(i + 1, j + 1), e = P(i, j + 1); for (const x of flip ? [a, d, b, a, e, d] : [a, b, d, a, d, e]) { nor.push(...x); pos.push(...x.map((y) => y * RB)); col.push(C[c[k]].r, C[c[k]].g, C[c[k]].b); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 })); m.castShadow = true; m.add(new THREE.Mesh(new THREE.SphereGeometry(RB * 0.985, 20, 14), new THREE.MeshStandardMaterial({ color: "#33353a", roughness: 0.9 }))); return m;
}

export function makeCourt(scene, { crowd = true, leve = false } = {}) { const g = new THREE.Group(), n = net(), h = hall(crowd, leve); g.add(floor(leve), n, h); g.net = n; g.crowd = h.crowd; g.fundo = h.fundo; g.baixo = [h.children[0]]; g.wall = h.wall; g.povo = (k) => { for (const q of [h.baixo, h.cima, h.atras]) q?.povo(k); }; g.altura = (y) => { n.sobe.position.y = y - NET; }; scene.add(g);
  // nivel: 0 ginásio de escola, 1 ginásio médio (o do jogo rápido), 2 arena. cheio = parte dos lugares ocupados, cor = camisa do time da casa
  g.ginasio = (nivel = 1, cheio = 1, cor = null) => { const a = nivel === 2; h.arena.visible = a; for (const m of h.paredes) m.visible = !a; for (const m of h.placas) m.visible = nivel > 0; h.wall.color.set(nivel ? "#26364a" : "#8d9a86"); if (h.crowd) { h.cima.visible = a; h.baixo.enche(cheio, cor); if (a) h.cima.enche(cheio, cor); } }; return g; }
