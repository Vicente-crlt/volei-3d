// Praia dos jogos de fim de semana: areia, mar, céu, coqueiros, guarda-sóis, quadra com rede e mesa curva. Tudo desenhado aqui.
import * as THREE from "three"; import { JOGOS, MESA } from "./career/data/lazer.js";
const pano = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
let q = 11; const R = () => (q = (q * 16807) % 2147483647) / 2147483647;
const M = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o }), malha = (g, m, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); return k; };
export function fazPraia(scene) {
  const g = new THREE.Group(), som = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
  // céu: azul em cima, claro no horizonte, com nuvens finas
  const ceu = pano(1024, 512, (x, w, h) => { const k = x.createLinearGradient(0, 0, 0, h * 0.52); k.addColorStop(0, "#2f7fc4"); k.addColorStop(0.6, "#7cbbe4"); k.addColorStop(1, "#d9edf3"); x.fillStyle = k; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const cx = R() * w, cy = h * (0.2 + R() * 0.24), n = 5 + R() * 9; for (let j = 0; j < n; j++) { x.fillStyle = `rgba(255,255,255,${0.05 + R() * 0.12})`; x.beginPath(); x.ellipse(cx + (R() - 0.5) * 150, cy + (R() - 0.5) * 12, 22 + R() * 44, 3 + R() * 7, 0, 0, 7); x.fill(); } } });
  const abobada = new THREE.Mesh(new THREE.SphereGeometry(180, 24, 16), new THREE.MeshBasicMaterial({ map: ceu, side: THREE.BackSide, depthWrite: false, toneMapped: false })); g.add(abobada);
  // areia: grão, ondulação e pegadas
  const areia = pano(512, 512, (x, w, h) => { x.fillStyle = "#e6c892"; x.fillRect(0, 0, w, h); for (let i = 0; i < 15000; i++) { x.fillStyle = R() < 0.5 ? "rgba(120,84,40,.10)" : "rgba(255,246,220,.16)"; x.fillRect(R() * w, R() * h, 1 + R() * 1.6, 1 + R() * 1.6); } for (let i = 0; i < 150; i++) { const a = R() * w, b = R() * h, l = 5 + R() * 9, t = R() * 3; x.fillStyle = "rgba(128,88,42,.13)"; x.beginPath(); x.ellipse(a, b, l, l * 0.55, t, 0, 7); x.fill(); x.fillStyle = "rgba(255,244,214,.2)"; x.beginPath(); x.ellipse(a - 1.5, b - 2, l * 0.8, l * 0.34, t, 0, 7); x.fill(); } }); areia.wrapS = areia.wrapT = THREE.RepeatWrapping; areia.repeat.set(20, 20);
  const chao = malha(new THREE.PlaneGeometry(120, 90), M("#ffffff", { map: areia }), 0, 0, 22); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; g.add(chao);
  // mar no fundo: areia molhada, espuma e ondas que andam
  const molha = malha(new THREE.PlaneGeometry(240, 5), M("#a98a5c"), 0, 0.004, -24.5); molha.rotation.x = -Math.PI / 2; g.add(molha);
  const agua = pano(512, 512, (x, w, h) => { x.fillStyle = "#1f8fa8"; x.fillRect(0, 0, w, h); for (let i = 0; i < 520; i++) { x.strokeStyle = R() < 0.5 ? "rgba(190,238,240,.20)" : "rgba(8,70,98,.22)"; x.lineWidth = 1 + R() * 2; const a = R() * w, b = R() * h, l = 14 + R() * 60; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + l / 2, b - 5, a + l, b); x.stroke(); } }); agua.wrapS = agua.wrapT = THREE.RepeatWrapping; agua.repeat.set(26, 16);
  const mar = malha(new THREE.PlaneGeometry(360, 155), new THREE.MeshBasicMaterial({ map: agua, color: "#d8eef0" }), 0, 0.01, -103); mar.rotation.x = -Math.PI / 2; g.add(mar);
  const esp = pano(512, 64, (x, w, h) => { for (let i = 0; i < 900; i++) { const a = R() * w, b = h * 0.5 + Math.sin(a / w * 12.566) * 9 + (R() - 0.5) * 20; x.fillStyle = `rgba(255,255,255,${0.25 + R() * 0.5})`; x.beginPath(); x.arc(a, b, 1 + R() * 3, 0, 7); x.fill(); } }); esp.wrapS = THREE.RepeatWrapping; esp.repeat.set(12, 1);
  const ondas = [-25.6, -29, -35].map((z, i) => { const m = malha(new THREE.PlaneGeometry(240, i ? 1.6 : 2.4), new THREE.MeshBasicMaterial({ map: esp, transparent: true, depthWrite: false, opacity: i ? 0.55 : 0.95 }), i * 7, 0.03 + i * 0.01, z); m.rotation.x = -Math.PI / 2; m.z0 = z; g.add(m); return m; });
  // morro ao longe
  for (const [x, z, a, b] of [[-95, -120, 62, 22], [-58, -132, 40, 13], [104, -128, 54, 17]]) { const m = malha(new THREE.SphereGeometry(1, 18, 9, 0, 6.3, 0, 1.57), M("#54806a"), x, 0, z); m.scale.set(a, b, 14); g.add(m); }
  // coqueiros
  const tronco = M("#8a6a46"), folhaM = M("#3f8a3c", { side: THREE.DoubleSide }), folha = new THREE.PlaneGeometry(0.62, 3.1, 2, 6); { const p = folha.attributes.position; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + 1.55) / 3.1; p.setX(i, p.getX(i) * (1 - t * 0.85) * (0.45 + t * 2.4 * (1 - t) + 0.3)); p.setZ(i, 1.7 * t * t + Math.abs(p.getX(i)) * 0.5); p.setY(i, t * 2.9); } folha.computeVertexNormals(); }
  const coco = (x, z, h, inc) => { const c = new THREE.Group(); let a = 0, X = 0; for (let i = 0; i < 6; i++) { const y = h / 6; a += inc / 6; const m = malha(new THREE.CylinderGeometry(0.13 - i * 0.009, 0.145 - i * 0.009, y * 1.04, 7), tronco, X, y * (i + 0.5), 0); m.rotation.z = -a; X += Math.sin(a) * y; som(m); c.add(m); } for (let i = 0; i < 11; i++) { const f = new THREE.Mesh(folha, folhaM), e = new THREE.Group(); f.rotation.x = Math.PI / 2 - 0.35 - (i % 3) * 0.28; e.rotation.y = i * 0.571 + R() * 0.3; e.position.set(X, h, 0); f.castShadow = true; e.add(f); c.add(e); } c.position.set(x, 0, z); c.rotation.y = R() * 6; return c; };
  for (const [x, z, h, i] of [[-9.5, -13, 6.4, 0.35], [-12.4, -9.6, 5.2, -0.3], [11.6, -14.5, 6.9, 0.3], [14, -7, 5.6, -0.4], [-13, 6, 6, 0.4], [13.2, 9, 6.5, 0.3], [-10, 17, 6.2, -0.3], [6, 21, 5.8, 0.35]]) g.add(coco(x, z, h, i));
  // guarda-sóis e cadeiras
  const cor = (a, b) => pano(128, 16, (x) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(i * 16, 0, 16, 16); } });
  for (const [x, z, a, b] of [[-7.6, -11.4, "#d8412f", "#fff4e0"], [7.9, -12, "#f2b81c", "#ffffff"], [9.2, -2, "#1c6fa8", "#ffffff"], [-8.8, 1.5, "#23805a", "#fff4e0"], [-7.4, 12.6, "#f2b81c", "#d8412f"], [8.4, 13, "#d8412f", "#ffffff"]]) {
    const c = new THREE.Group(), t = som(malha(new THREE.ConeGeometry(1.35, 0.5, 16, 1, true), M("#ffffff", { map: cor(a, b), side: THREE.DoubleSide }), 0, 2.15, 0)); c.add(t, malha(new THREE.CylinderGeometry(0.025, 0.025, 2.3, 6), M("#eeeeee"), 0, 1.15, 0)); c.rotation.z = (R() - 0.5) * 0.2;
    for (const k of [-0.75, 0.75]) { const s = new THREE.Group(), e = M(a); const as = som(malha(new THREE.BoxGeometry(0.52, 0.05, 0.5), e, 0, 0.3, 0)), en = som(malha(new THREE.BoxGeometry(0.52, 0.72, 0.05), e, 0, 0.6, 0.36)); en.rotation.x = 0.45; s.add(as, en, malha(new THREE.BoxGeometry(0.5, 0.3, 0.42), M("#c9ced3"), 0, 0.14, 0.02)); s.position.set(k, 0, 0.35); c.add(s); } c.position.set(x, 0, z); g.add(c);
  }
  // quiosque atrás da quadra
  { const c = new THREE.Group(); c.add(som(malha(new THREE.BoxGeometry(4.6, 1.1, 2.2), M("#c58a4e"), 0, 0.55, 0)), som(malha(new THREE.ConeGeometry(3.9, 1.7, 8), M("#b99550"), 0, 3.5, 0)), malha(new THREE.BoxGeometry(4.8, 0.1, 2.5), M("#f1e2c4"), 0, 1.14, 0)); for (const [x, z] of [[-2, -1], [2, -1], [-2, 1], [2, 1]]) c.add(malha(new THREE.CylinderGeometry(0.07, 0.07, 2.8, 6), M("#7a5a38"), x, 1.4, z)); c.position.set(-4, 0, 20); g.add(c); }
  // quadra: fitas azuis e rede, feitas de novo conforme o jogo
  const jogo = new THREE.Group(); g.add(jogo); const malhaT = pano(64, 64, (x) => { x.clearRect(0, 0, 64, 64); x.strokeStyle = "rgba(20,28,40,.9)"; x.lineWidth = 5; x.strokeRect(0, 0, 64, 64); }); malhaT.wrapS = malhaT.wrapT = THREE.RepeatWrapping;
  g.monta = (id) => {
    for (const o of [...jogo.children]) { o.traverse((m) => m.geometry?.dispose()); jogo.remove(o); } const J = JOGOS[id]; if (J.roda) return;
    if (J.mesa) {   // mesa curva: tampo, saia, pés e a redinha
      { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), d = g.createRadialGradient(32, 32, 4, 32, 32, 32); d.addColorStop(0, "rgba(0,0,0,.55)"); d.addColorStop(0.55, "rgba(0,0,0,.34)"); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; g.fillRect(0, 0, 64, 64);
        const m = new THREE.Mesh(new THREE.PlaneGeometry(MESA.L * 2 + 0.9, MESA.C * 2 + 0.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.014; jogo.add(m); }   // sombra da mesa na areia
      const n = 24, t = new THREE.PlaneGeometry(MESA.L * 2, MESA.C * 2, 1, n); t.rotateX(-Math.PI / 2); const p = t.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, MESA.alto - (MESA.alto - MESA.ponta) * (p.getZ(i) / MESA.C) ** 2); t.computeVertexNormals();
      const tex = pano(256, 512, (x, w, h) => { x.fillStyle = "#15558f"; x.fillRect(0, 0, w, h); x.strokeStyle = "#fff"; x.lineWidth = 9; x.strokeRect(4, 4, w - 8, h - 8); x.fillStyle = "#f2c200"; x.fillRect(0, h / 2 - 10, w, 20); }); jogo.add(som(new THREE.Mesh(t, M("#ffffff", { map: tex, side: THREE.DoubleSide }))));
      for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const z = -MESA.C + (i + 0.5) * 0.25, y = MESA.alto - (MESA.alto - MESA.ponta) * (z / MESA.C) ** 2, b = malha(new THREE.BoxGeometry(0.04, 0.09, 0.262), M("#0e3558"), s * MESA.L, y - 0.05, z); b.rotation.x = Math.atan(2 * (MESA.alto - MESA.ponta) * z / MESA.C ** 2); jogo.add(b); }
      for (const z of [-0.85, 0.85]) { const b = som(malha(new THREE.BoxGeometry(1.1, 0.07, 0.09), M("#d9dee3"), 0, 0.04, z)); jogo.add(b); for (const x of [-0.45, 0.45]) jogo.add(som(malha(new THREE.CylinderGeometry(0.035, 0.035, 0.66, 8), M("#d9dee3"), x, 0.34, z))); }
      jogo.add(som(malha(new THREE.BoxGeometry(MESA.L * 2 + 0.1, MESA.rede, 0.02), new THREE.MeshPhongMaterial({ color: "#f4f8fa", transparent: true, opacity: 0.62 }), 0, MESA.alto + MESA.rede / 2, 0)));
    } else {
      const f = M("#1b57a5"), w = 0.06, li = (a, b, x, z) => { const m = malha(new THREE.BoxGeometry(a, 0.012, b), f, x, 0.008, z); m.receiveShadow = true; jogo.add(m); }; for (const s of [-1, 1]) { li(w, J.C * 2, s * J.L, 0); li(J.L * 2, w, 0, s * J.C); }
      const L = J.L + 0.75, t = malhaT.clone(); t.needsUpdate = true; t.repeat.set(J.L * 20, 8); jogo.add(malha(new THREE.PlaneGeometry(J.L * 2 + 0.5, 0.86), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, depthWrite: false }), 0, J.rede - 0.5, 0));
      for (const y of [J.rede - 0.04, J.rede - 0.96]) jogo.add(som(malha(new THREE.BoxGeometry(J.L * 2 + 0.5, 0.08, 0.02), M("#f2b81c"), 0, y, 0)));
      for (const s of [-1, 1]) { jogo.add(som(malha(new THREE.CylinderGeometry(0.055, 0.055, J.rede + 0.12, 10), M("#e9edf0"), s * L, (J.rede + 0.12) / 2, 0))); jogo.add(som(malha(new THREE.CylinderGeometry(0.13, 0.13, 1.5, 12), M("#d8412f"), s * L, 0.85, 0))); for (const y of [J.rede - 0.04, J.rede - 0.96]) jogo.add(malha(new THREE.BoxGeometry(0.55, 0.02, 0.02), M("#e9edf0"), s * (L - 0.27), y, 0)); if (id === "areia") jogo.add(malha(new THREE.CylinderGeometry(0.01, 0.01, 1.8, 5), M("#d8412f"), s * J.L, J.rede - 0.06, 0)); }
    }
  };
  // monte de areia para a bola do saque de futevôlei
  g.monte = malha(new THREE.ConeGeometry(0.17, 0.075, 12), M("#dcbc83")); g.monte.visible = false; g.add(g.monte);
  g.anda = (t) => { agua.offset.set(t * 0.004, t * 0.012); for (const [i, m] of ondas.entries()) { m.position.z = m.z0 + Math.sin(t * 0.5 + i * 1.7) * (i ? 1.2 : 0.8); m.material.opacity = (i ? 0.4 : 0.75) + 0.2 * Math.cos(t * 0.5 + i * 1.7); } };
  g.partes = { ceu: abobada, mar, chao, molha, folha: folhaM };   // o gráfico avançado troca o material destas peças
  g.visible = false; scene.add(g); return g;
}
