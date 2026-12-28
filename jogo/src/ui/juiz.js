// A arbitragem na tela: dois juízes e dois fiscais de linha com os gestos oficiais, o replay do desafio e os cartões. As regras ficam em ../juiz.js.
import { TIPOS, VIDEO, ESCOLHA, DESAFIOS } from "../juiz.js";
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), suave = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
// direções dos braços vistas pelo próprio juiz: x para a direita dele, y para cima, z para trás (a frente é -z). [braço direito, antebraço direito, braço esquerdo, antebraço esquerdo]
const POSE = {
  apito: () => [[0.42, -0.72, -0.55], [-0.6, 0.72, -0.34], null, null],
  lado: (g) => (g.s > 0 ? [[1, 0.06, -0.12], [1, 0.1, -0.12], null, null] : [null, null, [-1, 0.06, -0.12], [-1, 0.1, -0.12]]),
  autoriza: (g, t) => { const k = suave((t - 0.45) / 0.5), f = [1 - 1.6 * k, 0.15 + 0.3 * k, -0.15 - 0.6 * k]; return g.s > 0 ? [[1, 0, -0.15], f, null, null] : [null, null, [-1, 0, -0.15], [-f[0], f[1], f[2]]]; },
  dentro: (g) => (g.s > 0 ? [[0.5, -0.55, -0.66], [0.5, -0.6, -0.62], null, null] : [null, null, [-0.5, -0.55, -0.66], [-0.5, -0.6, -0.62]]),
  fora: () => [[0.5, -0.62, -0.6], [0.1, 0.99, -0.05], [-0.5, -0.62, -0.6], [-0.1, 0.99, -0.05]],
  tocou: (g, t) => [[0.35, 0.02, -0.93], [-0.78, 0.42 + 0.16 * Math.sin(t * 9), -0.4], [-0.35, -0.35, -0.86], [0.12, 0.98, -0.12]],
  rede: (g) => (g.s > 0 ? [[0.3, -0.28, -0.9], [0.24, -0.1, -0.96], null, null] : [null, null, [-0.3, -0.28, -0.9], [-0.24, -0.1, -0.96]]),
  // desenha uma tela no ar: sobe do meio, abre, desce e fecha
  tela: (g, t) => { const u = (t % 1.5) / 1.5, x = u < 0.35 ? u / 0.35 : u < 0.65 ? 1 : 1 - (u - 0.65) / 0.35, y = u < 0.35 ? 1 : u < 0.65 ? 1 - (u - 0.35) / 0.3 : 0, a = [0.28 + 0.2 * x, -0.35 + 0.4 * y, -0.84], f = [-0.3 + 0.75 * x, 0.05 + 0.75 * y, -0.65]; return [a, f, [-a[0], a[1], a[2]], [-f[0], f[1], f[2]]]; },
  cartao: () => [[0.22, 0.95, -0.2], [0.05, 1, -0.05], null, null],
  cartoes: () => [[0.45, 0.88, -0.15], [0.2, 0.98, -0.05], [-0.45, 0.88, -0.15], [-0.2, 0.98, -0.05]],
  conversa: (g, t) => [[0.3, -0.75, -0.55], [0.1 + 0.15 * Math.sin(t * 5), 0.35 + 0.12 * Math.sin(t * 7), -0.9], null, null],
  b_baixo: () => [[0.2, -0.55, -0.8], [0.12, -0.6, -0.79], null, null],
  b_alto: () => [[0.2, 0.95, -0.2], [0.04, 1, -0.05], null, null],
  b_tocou: () => [[0.35, -0.15, -0.9], [0.0, 0.9, -0.42], [-0.3, 0.45, -0.84], [0.45, 0.85, -0.25]],
};
const DEDO = [0.6005, -0.7906, -0.1201];   // para onde a mão aponta no esqueleto parado
const escuro = "#0b2036";

export function criaArbitragem({ THREE, s, court, Avatar, elenco, $, touch, som, cam, spot, bolaM, bolaSombra, botao, press }) {
  const V = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), QI = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  let M = null, gente = [], fita = [], video = null, cadeira = null, bmp = 0, ultimaT = -1; const anel = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.012, 8, 40), new THREE.MeshBasicMaterial({ color: "#f7c815", depthTest: false, transparent: true })); anel.renderOrder = 9; anel.visible = false; s.add(anel);
  // ---------------------------------------------------------------- peças
  const caixa = (g, w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; g.add(b); return b; };
  function fazCadeira() {   // plataforma do primeiro juiz, encostada no poste, com proteção na frente e escada atrás
    const g = new THREE.Group(), ferro = new THREE.MeshStandardMaterial({ color: "#d9dee4", roughness: 0.45, metalness: 0.3 }), esp = new THREE.MeshStandardMaterial({ color: "#123a78", roughness: 0.85 }), piso = new THREE.MeshStandardMaterial({ color: "#23303f", roughness: 0.9 });
    for (const [x, z] of [[-0.33, -0.33], [-0.33, 0.33], [0.33, -0.33], [0.33, 0.33]]) caixa(g, 0.045, x > 0 ? 2.2 : 1.28, 0.045, x, x > 0 ? 1.1 : 0.64, z, ferro);
    caixa(g, 0.76, 0.05, 0.76, 0, 1.28, 0, piso); caixa(g, 0.05, 0.045, 0.7, 0.33, 2.18, 0, ferro); for (const z of [-0.33, 0.33]) { caixa(g, 0.7, 0.04, 0.04, 0, 1.75, z, ferro); caixa(g, 0.045, 0.9, 0.045, -0.33, 1.72, z, ferro); }
    caixa(g, 0.12, 1.75, 0.8, 0.42, 0.875, 0, esp); for (let i = 1; i < 4; i++) caixa(g, 0.05, 0.035, 0.66, -0.36, i * 0.31, 0, ferro); g.position.set(-6.15, 0, 0); s.add(g); return g;
  }
  const naMao = (a, lado, m, longe) => { const d = V.set(lado === "l" ? -DEDO[0] : DEDO[0], DEDO[1], DEDO[2]).normalize(); m.quaternion.setFromUnitVectors(Y, d); m.position.copy(d).multiplyScalar(longe); a.by[lado + "_hand"].add(m); m.visible = false; return m; };
  const cartao = (cor) => new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.125, 0.004), new THREE.MeshBasicMaterial({ color: cor }));
  const bandeira = () => { const g = new THREE.Group(), pau = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.46, 6), new THREE.MeshStandardMaterial({ color: "#e8e2d2" })), pano = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.3), new THREE.MeshLambertMaterial({ color: "#d8232a", side: THREE.DoubleSide })); pano.position.set(0.17, 0.09, 0); g.add(pau, pano); return g; };
  const LOOK = [{ skin: "#a86f4a", hair: "#2a211c", hairStyle: "fade", build: { h: 1.0, w: 1.02 } }, { skin: "#e0b08c", hair: "#4a3527", hairStyle: "bun", build: { h: 0.95, w: 0.95 } }, { skin: "#7a4a30", hair: "#17120f", hairStyle: "fade", build: { h: 0.98, w: 1 } }, { skin: "#d29a72", hair: "#6d6a66", hairStyle: "side", build: { h: 0.99, w: 1.04 } }];
  // [x, y, z, para onde olha] — o primeiro na cadeira, o segundo do outro lado no chão, os fiscais nos cantos à direita de cada juiz
  const LUGAR = [[-6.12, 1.305, 0, -Math.PI / 2], [6.2, 0, 0.55, Math.PI / 2], [-5.7, 0, 10.5, -0.36], [5.7, 0, -10.5, Math.PI - 0.36]];

  function limpa() { for (const g of gente) { s.remove(g.a.root); g.a.mesh.material.forEach((m) => m.dispose()); g.a.mesh.skeleton.dispose(); } gente = []; video = null; fita = []; ultimaT = -1; anel.visible = false; if (cadeira) cadeira.visible = false; tela(null); ui.hidden = true; M = null; }
  function monta(m) {
    limpa(); if (!m) return; M = m; cadeira ||= fazCadeira(); cadeira.visible = true; ui.hidden = false;
    gente = LUGAR.map((p, i) => { const a = new Avatar(elenco(), { color: i < 2 ? "#f3f5f7" : "#e9d9a6", accent: escuro, text: i < 2 ? "#f3f5f7" : "#e9d9a6", shorts: escuro, pad: escuro, sock: escuro, shoe: "#15181d", sole: "#0d0f12", calca: true, escudo: "nenhum", number: "", name: "", role: "outside", ...LOOK[i] }); a.play("stand", { fade: 0, at: i * 0.7 }); a.root.position.set(p[0], p[1], p[2]); a.root.rotation.y = p[3]; s.add(a.root);
      const g = { a, i, fila: [], k: [0, 0], d: [[0, -1, 0], [0, -1, 0], [0, -1, 0], [0, -1, 0]] }; if (i > 1) g.flag = naMao(a, "r", bandeira(), 0.2); else g.crt = { r1: naMao(a, "r", cartao("#f7c815"), 0.19), r2: naMao(a, "r", cartao("#d8232a"), 0.19), l1: naMao(a, "l", cartao("#f7c815"), 0.19) }; if (g.flag) g.flag.visible = true; return g; });
    pinos();
  }
  // ---------------------------------------------------------------- gestos
  const faz = (i, ...L) => { const g = gente[i]; if (g) { g.fila = L.map((x) => ({ ...x, t: 0 })); } };
  // o lado do time visto pelo juiz: o primeiro olha para +x, então o time 0 (z positivo) fica à direita dele
  const ladoDe = (i, time) => (i === 0 ? 1 : -1) * (time === 0 ? 1 : -1);
  function mira(b, filho, d, k) {
    b.updateWorldMatrix(true, true); V.setFromMatrixPosition(filho.matrixWorld).sub(W.setFromMatrixPosition(b.matrixWorld)).normalize(); W.set(d[0], d[1], d[2]).normalize().applyQuaternion(raiz); Q.setFromUnitVectors(V, W); if (k < 1) Q.slerpQuaternions(QI.identity(), Q.clone(), k);
    b.parent.getWorldQuaternion(Q2); b.quaternion.premultiply(Q2).premultiply(Q).premultiply(Q2.invert());
  }
  const raiz = new THREE.Quaternion();
  function anda(g, dt) {
    const f = g.fila[0]; let P = null; if (f) { f.t += dt; if (f.t > f.d) g.fila.shift(); else P = POSE[f.g](f, f.t); }
    if (!P && g.flag) P = [[0.12, -0.98, -0.12], [0.1, -0.9, -0.42], null, null];   // bandeira baixa, na frente do corpo
    const a = g.a; a.time = (a.time + dt) % a.clip.duration; a.apply(dt); a.root.updateMatrixWorld(true); a.root.getWorldQuaternion(raiz); const e = 1 - Math.exp(-dt * 11);
    for (const [n, l] of [[0, "r"], [1, "l"]]) { const u = P?.[n * 2], v = P?.[n * 2 + 1]; g.k[n] += ((u ? 1 : 0) - g.k[n]) * e; if (u) for (let j = 0; j < 3; j++) { const q = g.k[n] < 0.1 ? 1 : e; g.d[n * 2][j] += (u[j] - g.d[n * 2][j]) * q; g.d[n * 2 + 1][j] += (v[j] - g.d[n * 2 + 1][j]) * q; } if (g.k[n] > 0.01) { mira(a.by[l + "_upper"], a.by[l + "_fore"], g.d[n * 2], g.k[n]); mira(a.by[l + "_fore"], a.by[l + "_hand"], g.d[n * 2 + 1], g.k[n]); } }
    if (g.crt) { const c = f?.c || ""; g.crt.r1.visible = c === "a" || c === "av"; g.crt.r2.visible = c === "v" || c === "av" || c === "a+v"; g.crt.l1.visible = c === "a+v"; g.crt.r1.position.x += 0; if (c === "av") { g.crt.r2.translateX(0); } }
    if (!f && M.state !== "serve" && !video) a.lookAt(bolaM.position, 0.8, dt);
  }
  // sinais da marcação: apito, time que vai sacar e a falta. O segundo juiz repete
  function sinaliza(L, demora = 0) {
    const g = /bloqueio/.test(L.disse) ? "tocou" : /rede/i.test(L.disse) ? "rede" : /Fora|torcida/.test(L.disse) ? "fora" : /Falta/.test(L.disse) ? "fora" : "dentro", O = 1 - L.chamou, alvo = g === "rede" ? O : g === "dentro" ? O : 0;
    faz(0, { g: "apito", d: 0.55 + demora }, { g: "lado", s: ladoDe(0, L.chamou), d: 1.1 }, { g, s: ladoDe(0, alvo), d: 1.3 }); faz(1, { g: "apito", d: 0.9 + demora }, { g: "lado", s: ladoDe(1, L.chamou), d: 1 }, { g, s: ladoDe(1, alvo), d: 1.1 });
    if (L.mark) { const i = L.mark.z > 0 ? 2 : 3; faz(i, { g: g === "tocou" ? "b_tocou" : g === "fora" ? "b_alto" : "b_baixo", d: 1.9 }); }
  }
  // ---------------------------------------------------------------- fita: os últimos segundos, para passar de novo devagar
  function grava(avs) {
    if (!M.temVideo || video || M.arb.fase || M.t === ultimaT || (M.state !== "rally" && !(M.state === "dead" && M.arb.lance && M.t - M.arb.lance.t < 0.5))) return; ultimaT = M.t; const b = M.ball;
    fita.push({ t: M.t, b: [b.x, b.y, b.z], p: avs.map((a) => { const p = a.p; return [p.on, p.x, p.y, p.z, p.yaw, a.clip?.name, a.time, p.act?.block ? p.act.arm || 0 : 0]; }) }); if (fita.length > 300) fita.shift();
  }
  const CENA = { bola: 0, bloqueio: 0, rede: 0 }; void CENA;
  function abreVideo(L) {
    const tipo = L.mostra, m = L.mark, tt = { bola: m ? L.t : null, bloqueio: L.perto?.t, rede: L.rede?.t }[tipo] ?? L.t, F = fita.length ? fita : null; if (!F) return;
    const f = perto(tt), b = f.b; let alvo, olho, tocou = null;
    if (tipo === "bola") { alvo = m ? [m.x, 0.06, m.z] : b; const [x, , z] = alvo, sx = Math.sign(x) || 1, sz = Math.sign(z) || 1; olho = 4.5 - Math.abs(x) < 9 - Math.abs(z) ? [sx * 4.98, 0.5, z + sz * 1.0] : [x + (x > 0 ? -1 : 1) * 1.0, 0.5, sz * 9.48]; }
    else if (tipo === "bloqueio") { const q = L.perto; alvo = q ? [q.x, q.y, 0] : [b[0], Math.max(1.6, b[1]), 0]; olho = [alvo[0] + (alvo[0] > 0 ? -1 : 1) * 1.5, alvo[1] + 0.3, 0.75 * (q ? (q.time === 0 ? -1 : 1) : 1)]; tocou = !!q?.tocou; }
    else { const q = L.rede, i = 1 - (L.pediu ?? 0); let x = q?.x; if (x == null) { const L0 = M.players.map((p, k) => [p, f.p[k]]).filter(([p, v]) => p.T.i === i && v[0] && Math.abs(v[3]) < 2.2).sort((u, v) => Math.abs(u[1][1] - b[0]) - Math.abs(v[1][1] - b[0]))[0]; x = L0 ? L0[1][1] : 0; } alvo = [x, q?.y ?? 2.2, 0]; olho = [x + (x > 0 ? -1 : 1) * 1.7, alvo[1] + 0.15, (q ? q.time : i) === 0 ? 0.95 : -0.95]; tocou = !!q; }
    video = { L, tipo, te: tt, t: 0, alvo, olho, tocou, folga: tipo === "bloqueio" && !tocou && !!L.perto }; som("tela");
  }
  const perto = (t) => { let k = fita.length - 1; while (k > 0 && fita[k].t > t) k--; return fita[k]; };
  // põe os bonecos e a bola no instante do replay. Devolve a câmera
  function passa(avs, dt) {
    const v = video; v.t += dt; const T = v.te - 0.62 + 0.62 * (1 - Math.pow(1 - clamp((v.t - 0.35) / 3.2, 0, 1), 1.7)); let k = 0; while (k < fita.length - 2 && fita[k + 1].t <= T) k++; const A = fita[k], B = fita[k + 1] || A, q = clamp((T - A.t) / Math.max(1e-4, B.t - A.t), 0, 1), mix = (a, b) => a + (b - a) * q;
    avs.forEach((a, i) => { const x = A.p[i], y = B.p[i]; if (!x) return; a.root.visible = x[0]; if (!x[0]) return; const c = a.clipOf(x[5]); a.clip = c; a.fade = 1; a.time = Math.min(c.duration, x[5] === y[5] && y[6] > x[6] ? mix(x[6], y[6]) : x[6]); a.look = null; a.apply(0); a.root.position.set(mix(x[1], y[1]), mix(x[2], y[2]), mix(x[3], y[3])); a.root.rotation.y = x[4]; if (x[7]) a.leanArms(x[7]);
      a.root.visible = Math.hypot(a.root.position.x - v.olho[0], a.root.position.z - v.olho[2]) > 0.75; });
    const b = [0, 1, 2].map((j) => mix(A.b[j], B.b[j])), d = v.te - T; if (v.tipo === "bola" && v.L.mark && d < 0.02) { const z = 1 - Math.max(0, d) / 0.02; b[0] += (v.alvo[0] - b[0]) * z; b[1] += (0.105 - b[1]) * z; b[2] += (v.alvo[2] - b[2]) * z; } if (v.folga) b[1] += 0.17 * Math.exp(-d * d * 60);   // passou por cima da mão: o vídeo mostra a folga
    bolaM.position.set(...b); bolaSombra.position.set(b[0], 0.013, b[2]); const fim = v.t > 3.6; spot.visible = v.tipo === "bola" && !!v.L.mark && fim; if (spot.visible) spot.position.set(v.L.mark.x, 0.016, v.L.mark.z);
    anel.visible = fim && v.tocou === true; if (anel.visible) { const p = v.tipo === "bloqueio" ? b : v.alvo; anel.position.set(p[0], p[1], p[2]); anel.lookAt(cam.position); anel.scale.setScalar(1 + 0.12 * Math.sin(v.t * 7)); }
    const z = 1.22 - 0.22 * suave(v.t / 3.4), e = v.olho, a = v.alvo; return [a[0] + (e[0] - a[0]) * z, Math.max(0.3, a[1] + (e[1] - a[1]) * z), a[2] + (e[2] - a[2]) * z, ...a];
  }
  // ---------------------------------------------------------------- telas: a prancheta do técnico, o vídeo e o cartão
  const ui = document.createElement("div"); ui.id = "arb"; ui.hidden = true; ui.innerHTML = `<div class="ac" hidden><button type="button" data-a="desafia"><kbd></kbd><b>Desafiar</b><span class="pi"></span></button><button type="button" data-a="reclama"><kbd></kbd><b>Reclamar</b></button><i class="tp"></i></div><section class="tb0" hidden aria-label="Desafio de vídeo"></section><div class="vd" hidden><p></p><div class="pl"></div></div><div class="ct" hidden></div>`; $("hud").append(ui);
  const [ac, tb, vd, ct] = ui.children;
  const DES = {   // desenhos de cada pedido, feitos com o que se vê na quadra: linha, bola, mãos e rede
    bola: `<path d="M0 0H120V46L0 66Z" fill="#dc8f50"/><path d="M0 66L120 46V54L0 75Z" fill="#fff"/><circle cx="66" cy="50" r="17" fill="#fff" stroke="#0b2036" stroke-width="3.5"/><path d="M52 41q15 3 20 25M68 33q-3 12 13 22" fill="none" stroke="#0b2036" stroke-width="3"/>`,
    bloqueio: `<path d="M0 52H120M0 64H120M0 76H120M12 52V80M30 52V80M48 52V80M66 52V80M84 52V80M102 52V80" stroke="#0b2036" stroke-width="2"/><path d="M0 46H120V54H0Z" fill="#fff"/><path d="M30 80V38l-5-15q4-4 7 1l3 8V14q4-4 7 0v16l3-14q4-3 6 1l-2 18 5-7q5-1 4 4L47 47V80Z" fill="#fff" stroke="#0b2036" stroke-width="3" stroke-linejoin="round"/><circle cx="82" cy="24" r="16" fill="#fff" stroke="#0b2036" stroke-width="3.5"/><path d="M69 16q14 2 18 23M84 8q-3 11 13 20" fill="none" stroke="#0b2036" stroke-width="3"/>`,
    rede: `<path d="M0 30H120M0 44H120M0 58H120M0 72H120M14 22V80M34 22V80M54 22V80M74 22V80M94 22V80M112 22V80" stroke="#0b2036" stroke-width="2.4"/><path d="M0 14H120V26H0Z" fill="#fff"/><path d="M120 66L88 60q-9 6-20 5l-10-3q-3-5 3-6l10 1-17-8q-1-5 5-4l15 6-13-12q0-5 5-4l15 11-8-12q1-5 5-3l13 17 29 6Z" fill="#fff" stroke="#0b2036" stroke-width="3" stroke-linejoin="round"/>`,
  };
  const pic = (t) => `<svg viewBox="0 0 120 80" aria-hidden="true">${DES[t]}</svg>`, tela = (q) => { ac.hidden = q !== ac; tb.hidden = q !== tb; vd.hidden = q !== vd; ct.hidden = q !== ct; document.body.classList.toggle("revendo", q === vd && !!video); document.body.classList.toggle("juiz", q === tb || q === ct || q === vd); };
  const esc = (t) => String(t).replace(/[<&>"]/g, (c) => `&#${c.charCodeAt(0)};`), quantos = (n) => (n === 0 ? "Sem desafios neste set" : n === 1 ? "Resta 1 desafio neste set" : `Restam ${n} desafios neste set`);
  for (const b of ac.querySelectorAll("button")) b.addEventListener("pointerdown", (e) => { e.preventDefault(); press(b.dataset.a); });
  // quem está neste aparelho e perdeu o lance pode desafiar ou reclamar
  const meus = () => (M.guardado ? M.guardado.map((g) => g.human).filter(Boolean) : M.ctl ? [M.ctl] : []);
  const daqui = (T) => (M.guardado ? M.com(M.local, () => M.ctl)?.T === T : M.ctl?.T === T);
  function pinos() { if (!M) return; for (const T of M.teams) { const e = $("s" + T.i); let p = e.querySelector(".jzp"); if (!M.temVideo) { p?.remove(); continue; } if (!p) { p = document.createElement("em"); p.className = "jzp"; if (T.i) e.append(p); else e.prepend(p); } const n = M.resta(T); p.innerHTML = Array.from({ length: DESAFIOS }, (_, i) => `<s class="${i < n ? "v" : ""}"></s>`).join(""); p.setAttribute("aria-label", quantos(n)); } }
  // régua: a marca da bola e a linha em tamanho certo, 1 unidade = 1 mm
  function regua(m) {
    const g = m.gap * 1000, dentro = m.in, cm = Math.max(0.1, Math.abs(m.gap) * 100), n = cm < 1 ? cm.toFixed(1).replace(".", ",") : Math.round(cm), c = 120 + 60 + clamp(g, -150, 150), b = c - 60, L = 120;   // a linha vai de 70 a 120; fora é para a direita. b = beirada de dentro da marca
    return { n, svg: `<svg viewBox="-60 0 420 150" aria-hidden="true"><path d="M-60 0H70V150H-60Z" fill="#dc8f50"/><path d="M70 0H120V150H70Z" fill="#fff"/><path d="M120 0H360V150H120Z" fill="#12525a"/><circle cx="${c}" cy="66" r="60" fill="#0b2036" opacity=".86"/><path d="M${L} 128V146M${b} 128V146M${Math.min(L, b)} 137H${Math.max(L, b)}" stroke="#f7c815" stroke-width="5" fill="none"/></svg>`, t: dentro ? "Dentro" : "Fora" };
  }
  function prova(L, tipo) {
    if (tipo === "bola" && L.mark) { const r = regua(L.mark); return `${r.svg}<h3>${r.t}</h3><span>por ${r.n} cm</span>`; }
    const sim = tipo === "bloqueio" ? L.perto?.tocou : !!L.rede; return `${pic(tipo === "bola" ? "bola" : tipo)}<h3>${tipo === "bola" ? "Sem marca" : sim ? "Tocou" : "Não tocou"}</h3><span>${tipo === "bloqueio" ? "no bloqueio" : tipo === "rede" ? (sim ? `na rede: ${L.rede.num} ${esc(L.rede.nome)}` : "na rede") : ""}</span>`;
  }
  const CONTA = { verbal: "O juiz chamou o capitão. O próximo passo é o amarelo.", amarelo: "Aviso ao time. A próxima reclamação vira punição.", vermelho: (O) => `Ponto e saque para ${O}.`, expulso: "Sai até o fim do set.", fora: "Sai da partida." };
  function evento(k, d) {
    if (!M) return;
    if (k === "marca") sinaliza(d); if (k === "newRally") { tela(null); pinos(); faz(0, { g: "apito", d: 0.6 }, { g: "autoriza", s: ladoDe(0, M.serving), d: 1.3 }); }
    if (k === "desafio" && d.fase === "escolha") { faz(0, { g: "tela", d: 12 }); faz(1, { g: "tela", d: 12 }); som("desafio"); if (!d.tipo && daqui(d.T)) prancheta(d.T); else aviso(`${d.T.name} pede desafio`, d.tipo ? TIPOS.find((t) => t[0] === d.tipo)[1] : "Escolhendo o que revisar"); }
    if (k === "desafio" && d.fase === "video") { abreVideo(d.L); aviso(`Desafio de ${d.T.name}`, TIPOS.find((t) => t[0] === d.tipo)[1]); }
    if (k === "desafio" && d.fase === "perdeu") { pinos(); video = null; aviso(`${d.T.name} perdeu o desafio`, "Passou dos 7 segundos sem dizer o que revisar"); setTimeout(() => !M?.arb.fase && tela(null), 1500); }
    if (k === "veredito") { pinos(); const L = d.L; if (d.certo) sinaliza({ chamou: L.real, disse: L.motivo, mark: null }, 0.5); else sinaliza({ chamou: L.chamou, disse: L.disse, mark: null }, 0.5); vd.className = "vd fim" + (d.certo ? " muda" : ""); vd.firstElementChild.innerHTML = `<b>${d.nada ? "O vídeo não mostra" : d.certo ? "A marcação muda" : "A marcação fica"}</b><span>Ponto para ${esc(d.vence.name)}. ${quantos(d.resta)}.</span>`; vd.querySelector(".pl").innerHTML = d.nada ? "" : prova(L, L.mostra); tela(vd); }
    if (k === "desafio" && d.fase === "fim") { video = null; anel.visible = spot.visible = false; tela(null); }
    if (k === "cartao") cartaz(d); if (k === "cartaoFim") tela(null); if (k === "ouviu") balao(d.p); if (k === "over") tela(null);
    if (k === "set") pinos();
  }
  const aviso = (a, b) => { vd.className = "vd"; vd.firstElementChild.innerHTML = `<b>${esc(a)}</b><span>${esc(b)}</span>`; vd.querySelector(".pl").innerHTML = ""; tela(vd); };
  function prancheta(T) { tb.innerHTML = `<header><h2>O que revisar?</h2><span>${quantos(M.resta(T))}</span></header><div class="jzo">${TIPOS.map(([k, n], i) => `<button type="button" data-n="${i + 1}">${pic(k)}<b>${n}</b><kbd>${botao("d" + (i + 1))}</kbd></button>`).join("")}</div><i class="tp"></i>`; for (const b of tb.querySelectorAll("button")) b.addEventListener("pointerdown", (e) => { e.preventDefault(); press("d" + b.dataset.n); }); tela(tb); }
  function cartaz({ p, T, g, nome, num, texto }) {
    const c = { verbal: "", amarelo: "a", vermelho: "v", expulso: "av", fora: "a+v" }[g]; faz(0, { g: "apito", d: 0.5 }, { g: c === "a+v" ? "cartoes" : c ? "cartao" : "conversa", c, d: 3.2 }); som("cartao"); const O = M.teams[1 - T.i].name, x = CONTA[g];
    ct.innerHTML = `<div class="cs ${c === "a+v" ? "sep" : ""}">${/a/.test(c) ? '<i class="a"></i>' : ""}${/v/.test(c) ? '<i class="v"></i>' : ""}</div><div class="jzt"><h2>${esc(texto)}</h2><p><b>${num}</b> ${esc(nome)}, ${esc(T.name)}</p><p>${esc(typeof x === "function" ? x(O) : x)}</p></div>`; tela(ct); p.mood = null; }
  const balao = () => { faz(0, { g: "conversa", d: 1.6 }); aviso("O juiz ouviu e mandou seguir", "O time se animou um pouco"); setTimeout(() => !M?.arb.fase && !vd.hidden && tela(null), 1300); };
  function quadro(dt, avs) {
    if (!M) return null; const A = M.arb; for (const g of gente) { const longe = g.i > 1 && !video; g.a.root.visible = !(video && Math.hypot(g.a.root.position.x - video.olho[0], g.a.root.position.z - video.olho[2]) < 1.4); void longe; if (g.a.root.visible) anda(g, dt); }
    if (video && !A.fase) { video = null; anel.visible = spot.visible = false; tela(null); }
    // barra de ação: só enquanto dá para desafiar ou reclamar
    if (!A.fase && M.state === "dead" && ct.hidden) { const L = A.lance, eu = M.guardado ? M.com(M.local, () => M.ctl) : M.ctl, pd = eu && M.podeDesafiar(eu.T), pr = eu && L && !L.pena && L.chamou !== eu.T.i && !A.reclamou && L.duvida, some = !(pd || pr) || M.o.auto; if (ac.hidden !== some && (some ? !ac.hidden : vd.hidden)) { tela(some ? null : ac); bmp = M.wait; } if (!ac.hidden) { const [a, b, t] = ac.children; a.hidden = !pd; b.hidden = !pr; a.firstElementChild.textContent = botao("desafia"); b.firstElementChild.textContent = botao("reclama"); a.lastElementChild.innerHTML = Array.from({ length: M.resta(eu.T) }, () => "<s></s>").join(""); t.style.transform = `scaleX(${clamp(M.wait / Math.max(0.5, bmp), 0, 1)})`; } } else if (!ac.hidden) tela(null);
    if (A.fase === "escolha" && !tb.hidden) tb.lastElementChild.style.transform = `scaleX(${clamp(1 - A.t / ESCOLHA, 0, 1)})`;
    if (video && A.fase === "video" && video.t > 3.7 && !vd.querySelector(".pl").innerHTML) vd.querySelector(".pl").innerHTML = prova(video.L, video.tipo);
    if (video) return passa(avs, dt); grava(avs); return null;
  }
  void VIDEO; void meus; void touch; void court;
  return { monta, limpa, evento, quadro, get revendo() { return !!video; }, get ativo() { return !!M; }, get gente() { return gente; }, faz };
}
