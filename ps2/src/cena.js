// Tela, luz, quadra, torcida, bola e marcas do chão
const cv = Screen.getMode(); cv.zbuffering = true; cv.psm = Screen.CT16; cv.psmz = Screen.Z16; Screen.setMode(cv);
export const SW = cv.width, SH = cv.height, KY = SH / 480;   // ponto da tela não é quadrado: a altura do mundo compensa
Render.init(); Render.setView(56, 1, 60);
const l = Lights.new(); Lights.set(l, Lights.DIRECTION, -0.35, 0.85, 0.4); Lights.set(l, Lights.AMBIENT, 0.82, 0.82, 0.86); Lights.set(l, Lights.DIFFUSE, 0.5, 0.48, 0.44);
export const z3d = (on) => { Screen.setParam(Screen.DEPTH_TEST_ENABLE, on); if (on) Screen.setParam(Screen.DEPTH_TEST_METHOD, Screen.DEPTH_GEQUAL); };   // desligar troca o método, por isso volta aqui
const obj = (n, t, light, clip) => { const d = new RenderData(n + ".gltf", t); d.pipeline = light ? Render.PL_DEFAULT : Render.PL_NO_LIGHTS; d.accurate_clipping = clip; d.face_culling = Render.CULL_FACE_NONE; const o = new RenderObject(d); o.scale = { x: 1, y: KY, z: 1 }; return o; }, img = (n) => { const i = new Image(n + ".png"); i.filter = LINEAR; return i; };
const T = {}, O = {}, BOLA = 0.95;   // 20 cm: ajustado a gosto (a oficial tem 21)
 let bang = { x: 0, y: 0, z: 0 };
export function loadCourt() { for (const n of ["piso", "gin", "rede", "marca"]) T[n] = img(n); O.poste = obj("poste", T.gin, false, true); O.piso = obj("piso", T.piso, false, true); O.gin = obj("gin", T.gin, false, true); O.tor = obj("torcida", T.gin, false, true); O.rede = obj("rede", T.rede, false, true); O.bola = obj("bola", T.gin, true, false); O.bola.scale = { x: BOLA, y: BOLA * KY, z: BOLA }; }
const pool = {}; // uma peça por marca pedida no quadro
const mk = (k, n) => { const L = pool[k] = pool[k] || []; while (L.length <= n) L.push(obj("mk" + k, T.marca, false, true)); return L[n]; }; const used = new Int32Array(8);
export const mark = (k, x, z, s, y) => { const o = mk(k, used[k]++); o.position = { x, y: (y || 0.012) + k * 0.001, z }; o.scale = { x: s, y: 1, z: s }; o.on = true; list.push(o); }; let list = [];
let redeY = 0; export const altura = (h) => { redeY = h - 2.43; const p = { x: 0, y: redeY * KY, z: 0 }; O.rede.position = p; O.poste.position = p; };   // cada categoria tem a sua altura de rede
export function room(jump, vazio) { O.gin.render(); O.poste.render(); O.piso.render(); if (vazio) return; Screen.setParam(Screen.ALPHA_TEST_ENABLE, true); Screen.setParam(Screen.ALPHA_TEST_METHOD, Screen.ALPHA_GREATER); Screen.setParam(Screen.ALPHA_TEST_REF, 50); if (O.jy !== jump) { O.jy = jump; O.tor.position = { x: 0, y: jump, z: 0 }; } O.tor.render(); Screen.setParam(Screen.ALPHA_TEST_ENABLE, false); }
export function flushMarks() { for (const o of list) o.render(); list = []; used.fill(0); }
export function ball(x, y, z, sx, sz) { bang.x += sz; bang.z = bang.z - sx; if (bang.x > 6.28) bang.x -= 6.28; if (bang.z < -6.28) bang.z += 6.28; O.bola.rotation = bang; O.bola.position = { x, y: y * KY, z }; O.bola.render(); }
export function net() { O.rede.render(); }
export const view = (f) => Render.setView(f, 1, 60), longe = (on) => Render.setView(56, 1, on ? 110 : 60);
// ---------------------------------------------------------------- praia
let P = null; const PQ = { areia: "prqa", futvolei: "prqf", voleimesa: "prmesa", futmesa: "prmesa" }, PR = { areia: "prra", futvolei: "prrf" }, recorta = (on) => { Screen.setParam(Screen.ALPHA_TEST_ENABLE, on); if (on) { Screen.setParam(Screen.ALPHA_TEST_METHOD, Screen.ALPHA_GREATER); Screen.setParam(Screen.ALPHA_TEST_REF, 50); } };
export function loadPraia() { if (P) return; T.areia = img("areia"); T.praia = img("praia"); P = {}; for (const n of ["prchao", "prfixo", "prfolha", "prespu", "prqa", "prqf", "prmesa"]) P[n] = obj(n, n === "prchao" ? T.areia : T.praia, false, true); for (const n of ["prra", "prrf"]) P[n] = obj(n, T.rede, false, true); }
export function praia(jogo, t) { P.prfixo.render(); P.prchao.render(); P.prespu.position = { x: 0, y: 0, z: Math.sin(t * 0.5) * 0.9 - 26 }; recorta(true); P.prespu.render(); P.prfolha.render(); recorta(false); if (PQ[jogo] && PQ[jogo] !== "prmesa") P[PQ[jogo]].render(); }
export function mesaPraia(jogo) { if (PQ[jogo] === "prmesa") P.prmesa.render(); }   // depois das sombras, para não ser coberta por elas
export function redePraia(jogo) { if (PR[jogo]) P[PR[jogo]].render(); }
// móveis das cenas da carreira
const MV = {}; export const movel = (n) => { if (!n) return; const k = { porta: "mvpor", mesa: "mvmes", quarto: "mvqua", vestiario: "mvves", escritorio: "mvesc" }[n]; if (!k) return; if (!T.moveis) T.moveis = img("moveis"); (MV[k] || (MV[k] = obj(k, T.moveis, false, true))).render(); };
export const luzDe = (d) => { const s = Math.sin(d), c = Math.cos(d); Lights.set(l, Lights.DIRECTION, 0.65 * s - 0.45 * c, 0.6, 0.65 * c + 0.45 * s); };
export const menuLight = (on) => { if (on) Lights.set(l, Lights.DIRECTION, -0.45, 0.6, -0.65); else Lights.set(l, Lights.DIRECTION, -0.35, 0.85, 0.4); };   // no menu a luz vem da frente do atleta
