// Modela o jogador do zero (malha própria, nenhuma parte vem do GTA) e grava assets/player.json + player.bin.
//
// Como funciona: cada parte do corpo é uma "distância com sinal" (SDF): formas anatômicas fundidas de
// forma suave. A superfície é extraída com surface nets e os vértices são puxados para a superfície exata,
// com a normal tirada do próprio campo (por isso parece liso mesmo com poucos triângulos).
// Espaço: X direita, Y frente, Z cima, chão em z = 0, metros. Pose base: braços abertos a ~40 graus.
//
//   node jogo/tools/make_player.mjs
import fs from "fs";
import path from "path";
import zlib from "zlib";
import { fileURLToPath } from "url";
import { BONES, BONE } from "./rig.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, "..", "assets");
fs.mkdirSync(out, { recursive: true });

// ---------------------------------------------------------------- vetores e formas
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => mul(a, 1 / (len(a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const ball = (p, c, r) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) - r;
const ell = (p, c, r) => {
  const x = (p[0] - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2];
  const k0 = Math.hypot(x, y, z), k1 = Math.hypot(x / r[0], y / r[1], z / r[2]);
  return k1 < 1e-9 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
};
const cone = (p, a, b, ra, rb) => {
  const ba = sub(b, a), pa = sub(p, a), t = clamp(dot(pa, ba) / dot(ba, ba), 0, 1);
  return Math.hypot(pa[0] - ba[0] * t, pa[1] - ba[1] * t, pa[2] - ba[2] * t) - mix(ra, rb, t);
};
const J = (name) => BONES[BONE[name]].p;

// ---------------------------------------------------------------- braço direito (o esquerdo é espelhado)
const SH = J("r_upper"), EL = J("r_fore"), WR = J("r_hand");
const uDir = norm(sub(EL, SH)), fDir = norm(sub(WR, EL));
const PALM = norm(sub([-1, 0, 0], mul(fDir, dot([-1, 0, 0], fDir))));   // palma virada para o corpo
const THUMB = cross(fDir, PALM);                                          // polegar para a frente
const H = (d, t, n) => add(WR, add(mul(fDir, d), add(mul(THUMB, t), mul(PALM, n)))); // ponto da mão

const onU = (k, t, n = 0) => add(add(SH, mul(uDir, k)), add(mul(THUMB, t), mul(PALM, n)));
const onF = (k, t, n = 0) => add(add(EL, mul(fDir, k)), add(mul(THUMB, t), mul(PALM, n)));
// eixo: k ao longo do braço, t para a frente (bíceps), o para fora (longe do corpo)
function sdArm(p) {
  let d = cone(p, SH, EL, 0.036, 0.0345);
  // deltoide: três feixes que nascem em volta do ombro e se juntam no meio do braço
  const ins = onU(0.135, 0.002, -0.026);
  let del = cone(p, add(SH, [0.012, 0.000, 0.010]), ins, 0.045, 0.017);
  del = smin(del, cone(p, add(SH, [-0.004, 0.027, -0.004]), ins, 0.034, 0.014), 0.012);
  del = smin(del, cone(p, add(SH, [-0.002, -0.030, -0.004]), ins, 0.034, 0.014), 0.012);
  d = smin(d, del, 0.020);
  // bíceps (duas cabeças) e braquial
  let bi = cone(p, onU(0.075, 0.020, 0.008), onU(0.150, 0.028, 0.006), 0.022, 0.030);
  bi = smin(bi, cone(p, onU(0.150, 0.028, 0.006), onU(0.262, 0.012, 0.004), 0.030, 0.021), 0.012);
  d = smin(d, bi, 0.012);
  d = smin(d, cone(p, onU(0.165, 0.004, -0.018), onU(0.250, 0.010, -0.012), 0.022, 0.020), 0.014);
  // tríceps: cabeça longa (atrás, por dentro), lateral (por fora) e tendão chato
  let tri = cone(p, onU(0.040, -0.026, 0.012), onU(0.150, -0.027, 0.010), 0.024, 0.027);
  tri = smin(tri, cone(p, onU(0.080, -0.022, -0.016), onU(0.155, -0.024, -0.015), 0.022, 0.024), 0.010);
  tri = smin(tri, cone(p, onU(0.155, -0.025, 0), onU(0.262, -0.016, 0), 0.026, 0.017), 0.018);
  d = smin(d, tri, 0.012);
  d = smin(d, ball(p, onU(0.283, -0.019), 0.0185), 0.016);                                              // cotovelo
  // antebraço: grosso perto do cotovelo, chato e fino no punho
  d = smin(d, cone(p, EL, onF(0.20, 0), 0.0345, 0.021), 0.022);
  d = smin(d, smin(cone(p, onF(0.17, 0.010), onF(0.285, 0.010), 0.0195, 0.0175), cone(p, onF(0.17, -0.010), onF(0.285, -0.010), 0.0195, 0.0175), 0.014), 0.014);
  let br = cone(p, onU(0.215, 0.004, -0.018), onF(0.060, 0.013, -0.012), 0.020, 0.0255);                  // braquiorradial
  br = smin(br, cone(p, onF(0.060, 0.013, -0.012), onF(0.200, 0.010, -0.003), 0.0255, 0.0135), 0.014);
  d = smin(d, br, 0.016);
  d = smin(d, smin(cone(p, onU(0.262, -0.006, 0.012), onF(0.070, -0.002, 0.010), 0.022, 0.0255), cone(p, onF(0.070, -0.002, 0.010), onF(0.205, 0.000, 0.003), 0.0255, 0.014), 0.014), 0.016); // flexores
  d = smin(d, smin(cone(p, onU(0.268, -0.012, -0.008), onF(0.080, -0.016, -0.009), 0.021, 0.0225), cone(p, onF(0.080, -0.016, -0.009), onF(0.205, -0.009, -0.003), 0.0225, 0.0125), 0.014), 0.016); // extensores
  const u = dot(sub(p, SH), uDir), f = dot(sub(p, EL), fDir);
  return d - 0.0040 * smooth(0.30, 0.18, u) - 0.0022 * smooth(0.20, 0.05, f) * smooth(0.16, 0.30, u);
}
function sdHand(p) {
  // palma: caixa arredondada, mais larga nos nós dos dedos
  const q = sub(p, WR), a = dot(q, fDir), t = dot(q, THUMB), n = dot(q, PALM);
  const w = mix(0.024, 0.034, clamp(a / 0.08, 0, 1));
  const bx = Math.max(Math.abs(a - 0.046) - 0.036, 0), by = Math.max(Math.abs(t - 0.002) - w, 0), bz = Math.max(Math.abs(n - 0.001) - 0.003, 0);
  let d = Math.hypot(bx, by, bz) - 0.0115;
  d = smin(d, sdArm(p), 0.022);
  for (const f of ["index", "middle", "ring", "pinky"]) {
    const A = J("r_" + f), B = J("r_" + f + "2"), r = f === "pinky" ? 0.0078 : 0.0092;
    const tip = add(B, mul(norm(sub(B, A)), f === "pinky" ? 0.026 : f === "middle" ? 0.040 : 0.036));
    let e = cone(p, A, B, r + 0.0008, r);
    e = smin(e, cone(p, B, tip, r, r * 0.80), 0.004);
    d = smin(d, e, 0.007);
  }
  const T0 = J("r_thumb"), T1 = J("r_thumb2"), tip = add(T1, mul(norm(sub(T1, T0)), 0.030));
  d = smin(d, cone(p, H(0.022, 0.018, 0.004), T0, 0.015, 0.0125), 0.014);
  d = smin(d, smin(cone(p, T0, T1, 0.0118, 0.0105), cone(p, T1, tip, 0.0105, 0.0085), 0.004), 0.010);
  return d;
}

// ---------------------------------------------------------------- perna direita
const HP = J("r_thigh"), KN = J("r_calf"), AN = J("r_foot");
function sdLeg(p) {
  const x = HP[0], kx = KN[0], kz = KN[2], ax = AN[0];
  let d = cone(p, [x, 0, 0.93], add(KN, [0, 0, 0.03]), 0.072, 0.043);
  d = smin(d, smin(cone(p, [x + 0.004, 0.034, 0.90], [x + 0.006, 0.040, 0.74], 0.046, 0.044), cone(p, [x + 0.006, 0.040, 0.74], [kx, 0.030, kz + 0.065], 0.044, 0.022), 0.02), 0.020);  // reto femoral
  d = smin(d, smin(cone(p, [x + 0.040, 0.012, 0.88], [x + 0.036, 0.022, 0.72], 0.040, 0.041), cone(p, [x + 0.036, 0.022, 0.72], [kx + 0.024, 0.022, kz + 0.060], 0.041, 0.019), 0.02), 0.014); // vasto lateral
  d = smin(d, smin(cone(p, [x - 0.018, 0.022, 0.78], [kx - 0.022, 0.026, kz + 0.095], 0.034, 0.032), cone(p, [kx - 0.022, 0.026, kz + 0.095], [kx - 0.020, 0.022, kz + 0.040], 0.032, 0.020), 0.02), 0.014); // vasto medial (gota)
  d = smin(d, smin(cone(p, [x - 0.012, -0.034, 0.88], [x - 0.016, -0.036, 0.72], 0.046, 0.039), cone(p, [x - 0.016, -0.036, 0.72], [kx - 0.022, -0.026, kz + 0.02], 0.039, 0.015), 0.02), 0.018); // posterior por dentro
  d = smin(d, smin(cone(p, [x + 0.022, -0.032, 0.86], [x + 0.022, -0.034, 0.70], 0.042, 0.036), cone(p, [x + 0.022, -0.034, 0.70], [kx + 0.026, -0.024, kz + 0.01], 0.036, 0.013), 0.02), 0.012);
  d = smin(d, ell(p, [x - 0.030, -0.004, 0.85], [0.052, 0.058, 0.090]), 0.03);                          // adutores
  d = smin(d, ell(p, [kx, 0.026, kz + 0.006], [0.028, 0.025, 0.031]), 0.018);                            // patela
  d = smin(d, cone(p, [kx, 0.020, kz - 0.03], [kx, 0.026, kz - 0.085], 0.024, 0.019), 0.018);
  d = smin(d, cone(p, KN, AN, 0.037, 0.0265), 0.022);
  d = smin(d, smin(cone(p, [kx - 0.018, -0.024, kz - 0.035], [kx - 0.020, -0.037, kz - 0.130], 0.026, 0.036), cone(p, [kx - 0.020, -0.037, kz - 0.130], [ax - 0.004, -0.036, 0.245], 0.036, 0.015), 0.02), 0.014); // gastrocnêmio medial
  d = smin(d, smin(cone(p, [kx + 0.020, -0.022, kz - 0.035], [kx + 0.021, -0.034, kz - 0.115], 0.024, 0.033), cone(p, [kx + 0.021, -0.034, kz - 0.115], [ax + 0.004, -0.036, 0.250], 0.033, 0.014), 0.02), 0.010); // lateral
  d = smin(d, cone(p, [ax, -0.034, 0.26], [ax, -0.042, 0.115], 0.018, 0.0125), 0.018);                    // tendão de aquiles
  d = smin(d, cone(p, [kx + 0.010, 0.016, kz - 0.08], [ax - 0.002, 0.010, 0.17], 0.024, 0.017), 0.016);   // tibial
  return d;
}

// ---------------------------------------------------------------- tronco (x >= 0; simétrico)
// soft = vão que o tecido cobre em vez de entrar (camisa) ; na pele os sulcos aparecem
function sdCore(p, soft = 0) {
  const k = (v) => v + soft;
  let d = ell(p, [0, -0.010, 1.330], [0.146, 0.098, 0.190]);                                             // costelas
  d = smin(d, ell(p, [0, 0.000, 1.125], [0.122, 0.086, 0.150]), 0.09);                                    // cintura fina
  d = smin(d, ell(p, [0, -0.004, 1.000], [0.146, 0.102, 0.100]), 0.07);                                   // quadril
  d = smin(d, ell(p, [0.072, -0.056, 0.960], [0.078, 0.080, 0.088]), 0.04);                               // glúteo
  if (soft) {   // tecido: cai reto do peito, sem entrar entre os músculos
    d = smin(d, ell(p, [0, 0.004, 1.375], [0.152, 0.088, 0.120]), 0.08);
    d = smin(d, cone(p, [0.108, -0.026, 1.38], [0.088, -0.022, 1.18], 0.066, 0.050), 0.06);
    return smin(d, cone(p, [0.012, -0.034, 1.540], [0.140, -0.014, 1.484], 0.042, 0.035), 0.05);
  }
  // peitoral: placa larga e chata, em leque até o braço
  let pec = ell(p, [0.070, 0.056, 1.385], [0.074, 0.036, 0.056]);
  pec = smin(pec, cone(p, [0.070, 0.062, 1.395], [0.150, 0.022, 1.425], 0.030, 0.024), 0.030);
  pec = smin(pec, cone(p, [0.050, 0.052, 1.430], [0.120, 0.034, 1.455], 0.026, 0.022), 0.030);
  d = smin(d, pec, k(0.024));
  d = smin(d, cone(p, [0.020, 0.040, 1.468], [0.150, 0.006, 1.492], 0.0105, 0.0115), k(0.020));           // clavícula
  d = smin(d, smin(ell(p, [0.108, -0.034, 1.335], [0.050, 0.058, 0.100]), cone(p, [0.126, -0.030, 1.36], [0.092, -0.030, 1.18], 0.036, 0.024), 0.03), 0.040); // dorsal em V
  d = smin(d, ell(p, [0.080, -0.074, 1.400], [0.064, 0.030, 0.075]), k(0.030));                           // escápula
  d = smin(d, cone(p, [0.026, -0.082, 1.10], [0.028, -0.076, 1.30], 0.026, 0.024), k(0.026));             // lombar
  let tz = cone(p, [0.014, -0.034, 1.556], [0.140, -0.018, 1.492], 0.038, 0.028);                         // trapézio desce até o ombro
  tz = smin(tz, cone(p, [0.012, -0.060, 1.50], [0.060, -0.070, 1.42], 0.034, 0.028), 0.03);
  return smin(d, tz, k(0.030));
}
const sdTorso = (p) => sdCore(p);

const sdNeck = (p) => {
  let d = cone(p, [0, -0.026, 1.48], [0, -0.012, 1.68], 0.059, 0.0505);
  d = smin(d, cone(p, [0.012, 0.030, 1.485], [0.052, -0.022, 1.690], 0.011, 0.015), 0.022);   // esternocleidomastoideo
  return smin(d, ball(p, [0, 0.026, 1.582], 0.010), 0.026);                                    // pomo de adão
};

// ---------------------------------------------------------------- cabeça (x >= 0; simétrica)
const EYE = [0.0318, 0.0655, 1.7475];
function sdHeadOnly(p) {
  let d = ell(p, [0, -0.016, 1.778], [0.0735, 0.0950, 0.0870]);                             // crânio
  d = smin(d, ell(p, [0, 0.022, 1.795], [0.0610, 0.0580, 0.0560]), 0.030);                  // testa
  d = smin(d, ell(p, [0, 0.022, 1.718], [0.0570, 0.0560, 0.0710]), 0.035);                  // face
  d = smin(d, ell(p, [0.028, 0.038, 1.700], [0.0300, 0.0320, 0.0400]), 0.030);              // bochecha
  d = smin(d, ell(p, [0.0470, 0.042, 1.7270], [0.0190, 0.0210, 0.0140]), 0.030);              // maçã do rosto (suave)
  d = smin(d, cone(p, [0.0490, -0.010, 1.688], [0.0150, 0.0600, 1.6435], 0.0125, 0.0125), 0.024); // mandíbula
  d = smin(d, ell(p, [0, 0.0675, 1.6435], [0.0190, 0.0155, 0.0150]), 0.024);                // queixo
  d = smin(d, cone(p, [0.010, 0.0745, 1.7680], [0.042, 0.0600, 1.7690], 0.0075, 0.0070), 0.020); // arco da sobrancelha
  d = smax(d, -ell(p, [EYE[0], 0.0920, 1.7480], [0.0210, 0.0170, 0.0120]), 0.024);           // órbita rasa
  d = smin(d, ell(p, [EYE[0], EYE[1] - 0.0035, EYE[2]], [0.0170, 0.0135, 0.0125]), 0.007);   // globo + pálpebras
  d = smin(d, cone(p, [0, 0.0715, 1.7600], [0, 0.0890, 1.7200], 0.0062, 0.0078), 0.018);     // dorso do nariz
  d = smin(d, ball(p, [0, 0.0915, 1.7165], 0.0088), 0.014);                                  // ponta
  d = smin(d, ell(p, [0.0112, 0.0820, 1.7130], [0.0056, 0.0085, 0.0060]), 0.010);            // asa
  d = smin(d, ell(p, [0, 0.0630, 1.6880], [0.0300, 0.0165, 0.0230]), 0.024);                 // volume da boca
  d = smin(d, cone(p, [0.0050, 0.0788, 1.6912], [0.0225, 0.0688, 1.6868], 0.0048, 0.0026), 0.007); // lábio de cima
  d = smin(d, cone(p, [0, 0.0775, 1.6785], [0.0190, 0.0692, 1.6828], 0.0060, 0.0028), 0.007);
  let ear = ell(p, [0.0765, -0.016, 1.7420], [0.0085, 0.0175, 0.0300]);
  ear = smin(ear, ell(p, [0.0745, -0.010, 1.7200], [0.0070, 0.0095, 0.0110]), 0.008);        // lóbulo
  ear = smax(ear, -ell(p, [0.0870, -0.0125, 1.7450], [0.0085, 0.0100, 0.0190]), 0.004);      // concha
  return smin(d, ear, 0.006);
}
const sdBody = (p) => smin(smin(sdArm(p), sdTorso(p), 0.028), sdNeck(p), 0.045);
const sdHead = (p) => smin(sdHeadOnly(p), p[2] < 1.64 ? sdBody(p) : sdNeck(p), 0.026);

// ---------------------------------------------------------------- cabelo
// linha do cabelo: altura mínima em função de quanto o ponto está para a frente (testa, têmpora, costeleta, orelha, nuca)
const LINE = [[-0.075, 1.668], [-0.052, 1.690], [-0.036, 1.752], [-0.016, 1.779], [0.004, 1.752], [0.012, 1.732], [0.021, 1.734], [0.032, 1.776], [0.044, 1.806], [0.058, 1.8205], [0.075, 1.823]];
// distância (com sinal) até essa linha, vista de lado: positiva onde tem cabelo
function hairline(p) {
  const y = p[1], zz = p[2]; let above = zz - (y <= LINE[0][0] ? LINE[0][1] : LINE.at(-1)[1]), m = Math.abs(above);
  if (y > LINE[0][0] && y < LINE.at(-1)[0]) m = 9;
  for (let i = 1; i < LINE.length; i++) {
    const [ay, az] = LINE[i - 1], [by, bz] = LINE[i], dy = by - ay, dz = bz - az;
    const t = clamp(((y - ay) * dy + (zz - az) * dz) / (dy * dy + dz * dz), 0, 1);
    m = Math.min(m, Math.hypot(y - ay - dy * t, zz - az - dz * t));
    if (y > ay && y <= by) above = zz - mix(az, bz, (y - ay) / dy);
  }
  return above < 0 ? -m : m;
}
const scalp = (p) => { let d = ell(p, [0, -0.016, 1.778], [0.0735, 0.0950, 0.0870]); return smin(d, ell(p, [0, 0.022, 1.795], [0.0610, 0.0580, 0.0560]), 0.030); };
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
// distância à semente mais próxima numa grade (cachos)
function cells(p, s) {
  const q = mul(p, 1 / s), b = q.map(Math.floor); let m = 9;
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) {
    const c = [b[0] + i, b[1] + j, b[2] + k];
    m = Math.min(m, Math.hypot(...[0, 1, 2].map((n) => c[n] + 0.2 + 0.6 * hash(c[0] + n * 17, c[1] + n * 5, c[2] - n * 11) - q[n])));
  }
  return m;
}
const taper = (p) => smooth(-0.002, 0.024, hairline(p));
const HAIR = {
  // degradê: lados rentes, topo com volume
  fade: (p) => { const up = smooth(1.785, 1.835, p[2]); return scalp(p) - mix(-0.001, mix(0.0025, 0.0185, up), taper(p)) - 0.0022 * Math.sin(p[0] * 150 + 2) * Math.sin(p[1] * 130) * up; },
  // cacheado: volume cheio de cachos no topo
  curly: (p) => { const up = smooth(1.768, 1.830, p[2]); return scalp(p) - mix(-0.001, mix(0.0035, 0.032, up), taper(p)) + (cells(p, 0.0155) - 0.42) * 0.0115 * up * taper(p); },
  // jogado para o lado: mechas compridas partindo do lado esquerdo
  side: (p) => {
    const up = smooth(1.760, 1.820, p[2]), t = clamp((p[0] + 0.045) / 0.11, 0, 1);
    const lock = Math.sin((p[1] * 0.9 - p[0] * 0.35) * 210 + Math.sin(p[0] * 60) * 1.1);
    return scalp(p) - mix(-0.001, mix(0.0055, 0.016 + 0.013 * Math.sin(t * 2.6), up), taper(p)) - 0.0022 * lock * up + 0.007 * smooth(0.010, 0.0, Math.abs(p[0] + 0.046 + 0.1 * (p[1] - 0.02))) * up * smooth(-0.05, 0, p[1]);
  },
  // preso atrás em coque
  bun: (p) => {
    let d = scalp(p) - mix(-0.001, 0.0085, taper(p)) - 0.0010 * Math.sin(Math.atan2(p[0], p[2] - 1.775) * 34);
    const c = [0, -0.128, 1.822], a = Math.atan2(p[0] - c[0], p[2] - c[2]);
    return smin(d, ball(p, c, 0.033) - 0.0022 * Math.sin(a * 3 + len(sub(p, c)) * 420), 0.012);
  },
};

// ---------------------------------------------------------------- roupa
// dobras do tecido: ondas inclinadas com o vale mais estreito que a crista
const fold = (p, a) => { const w = (t) => 1 - 2 * Math.abs(Math.sin(t)) ** 1.3; return a * (w(p[2] * 27 + p[0] * 24 + p[1] * 13) + 0.8 * w(p[2] * 17 - p[0] * 31 + p[1] * 22 + 1.7)); };
function sdJersey(p) {
  const u = dot(sub(p, SH), uDir);
  // manga: acompanha o deltoide de perto e abre só um pouco na barra
  let slv = smin(cone(p, add(SH, [0.004, 0, 0.002]), onU(0.170, 0.001, -0.002), 0.055, 0.0635), sdArm(p) - 0.0060, 0.016);
  slv = smax(slv, u - 0.158, 0.010);
  let d = sdCore(p, 0.035) - 0.0075;
  d = smin(d, ell(p, [0, -0.004, 0.965], [0.163, 0.114, 0.270]), 0.05);                         // barra solta sobre o quadril
  d = smin(d, slv, 0.030);
  d = smin(d, sdTorso(p) - 0.0045, 0.014);                                                  // nunca deixa o corpo furar o tecido
  // rugas onde o tecido junta: axila e cintura
  d += fold(p, 0.0009) * smooth(1.16, 1.00, p[2]);
  const ax = Math.hypot(p[0] - 0.165, p[2] - 1.385);
  d += 0.0006 * Math.sin((p[0] * 0.75 + p[2]) * 150) * smooth(0.085, 0.02, ax);
  d = smax(d, 0.955 - p[2], 0.012);
  return smax(d, -ell(p, [0, 0.012, 1.562], [0.074, 0.090, 0.066]), 0.010);                 // gola
}
// regata: o mesmo corpo da camisa, sem manga e com a cava aberta
const armhole = (p) => (Math.hypot((p[1] + 0.008) / 0.082, (p[2] - 1.425) / 0.108) - 1) * 0.09;
function sdTank(p) {
  let d = sdCore(p, 0.035) - 0.0085;
  d = smin(d, ell(p, [0, -0.004, 0.965], [0.165, 0.116, 0.270]), 0.05);
  d = smin(d, sdBody(p) - 0.0048, 0.012);
  d += fold(p, 0.0010) * smooth(1.20, 1.00, p[2]);
  d = smax(d, -smax(armhole(p), 0.106 - p[0], 0.030), 0.011);
  d = smax(d, p[0] - 0.182, 0.006);
  d = smax(d, 0.950 - p[2], 0.012);
  return smax(d, -ell(p, [0, 0.016, 1.562], [0.078, 0.094, 0.082]), 0.010);
}
function sdShorts(p) {
  let d = sdCore(p, 0.03) - mix(0.006, -0.004, smooth(0.93, 0.98, p[2]));
  d = smin(d, smin(cone(p, [HP[0] + 0.001, -0.003, 0.92], [KN[0] + 0.002, -0.002, 0.68], 0.0885, 0.0825), sdLeg(p) - 0.0075, 0.016), 0.030);   // perna reta, perto da coxa
  // pregas saindo da virilha e da lateral
  d += fold(p, 0.0016) * smooth(0.98, 0.84, p[2]);
  d += 0.0018 * Math.sin((p[2] * 0.8 + p[0] * 1.1) * 150) * smooth(0.075, 0.02, Math.hypot(p[0] - 0.035, p[2] - 0.885)) * smooth(0.02, 0.06, p[1]);
  d = smax(d, p[2] - 1.045, 0.008);
  d = smax(d, 0.695 - p[2], 0.010);
  return smax(d, 0.004 - p[0] + Math.max(0, 0.86 - p[2]) * 0.05 - Math.max(0, p[2] - 0.85) * 1.6, 0.010);                               // vão entre as pernas
}
const band = (p, z0, z1, grow, k = 0.008) => smax(smax(sdLeg(p) - grow, z0 - p[2], k), p[2] - z1, k);
const sdPad = (p) => smin(band(p, 0.468, 0.622, 0.008, 0.012), ell(p, [KN[0], 0.040, KN[2]], [0.037, 0.024, 0.052]), 0.014);
const sdSock = (p) => band(p, 0.075, 0.275, 0.0045);
const foot = (p, g) => {
  const x = AN[0];
  let d = cone(p, [x - 0.002, -0.046, 0.046], [x + 0.006, 0.075, 0.040], 0.041 + g, 0.044 + g);
  d = smin(d, cone(p, [x + 0.004, 0.075, 0.036], [x - 0.004, 0.142, 0.028], 0.042 + g, 0.033 + g), 0.03);
  return d;
};
// pé descalço: calcanhar, peito do pé, arco por dentro e cinco dedos
function sdBare(p) {
  const x = AN[0];
  let d = smin(ell(p, [x, -0.038, 0.034], [0.031, 0.036, 0.034]), cone(p, [x, -0.004, 0.090], [x + 0.001, 0.070, 0.046], 0.032, 0.026), 0.03);
  d = smin(d, cone(p, [x + 0.012, -0.03, 0.026], [x + 0.022, 0.082, 0.020], 0.026, 0.021), 0.025);
  d = smin(d, cone(p, [x - 0.006, 0.03, 0.044], [x - 0.016, 0.092, 0.024], 0.026, 0.024), 0.03);
  d = smin(d, smin(ball(p, [x - 0.029, -0.004, 0.092], 0.013), ball(p, [x + 0.029, -0.012, 0.080], 0.012), 0.002), 0.016);   // tornozelo
  for (const [dx, y, len, r0] of [[-0.024, 0.104, 0.030, 0.0135], [-0.004, 0.108, 0.026, 0.0100], [0.011, 0.103, 0.022, 0.0094], [0.024, 0.095, 0.018, 0.0090], [0.036, 0.085, 0.015, 0.0088]])
    d = smin(d, cone(p, [x + dx, y - 0.012, 0.018], [x + dx + 0.001, y + len, 0.0125], r0 * 1.05, r0), 0.007);
  return smax(smin(d, sdLeg(p), 0.022), 0.002 - p[2], 0.004);
}
function sdShoe(p) {
  let d = smin(foot(p, 0), cone(p, [AN[0], -0.018, 0.060], [AN[0], -0.020, 0.118], 0.044, 0.041), 0.035);
  d = smin(d, cone(p, [AN[0], 0.020, 0.085], [AN[0] + 0.003, 0.085, 0.058], 0.026, 0.022), 0.03); // peito do pé
  d = smax(d, p[2] - 0.122, 0.006);
  return smax(d, 0.018 - p[2], 0.003);
}
const sdSole = (p) => smax(smax(foot([p[0], p[1], 0.036], 0.0045), p[2] - 0.026, 0.006), 0.001 - p[2], 0.003);

// ---------------------------------------------------------------- surface nets
const mir = (f) => (p) => f([Math.abs(p[0]), p[1], p[2]]);
function grad(f, p, e = 0.0012) {
  return norm([f([p[0] + e, p[1], p[2]]) - f([p[0] - e, p[1], p[2]]), f([p[0], p[1] + e, p[2]]) - f([p[0], p[1] - e, p[2]]),
    f([p[0], p[1], p[2] + e]) - f([p[0], p[1], p[2] - e])]);
}
function mesh(f, lo, hi, s, nf = f, relax = 4) {
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / s) + 1), [nx, ny, nz] = n;
  const val = new Float32Array(nx * ny * nz), id = (x, y, z) => x + nx * (y + ny * z);
  const at = (x, y, z) => [lo[0] + x * s, lo[1] + y * s, lo[2] + z * s];
  // blocos de 4x4x4 longe da superfície só recebem o sinal (o centro já diz que não há nada ali)
  for (let Z = 0; Z < nz; Z += 4) for (let Y = 0; Y < ny; Y += 4) for (let X = 0; X < nx; X += 4) {
    const c = f(at(X + 1.5, Y + 1.5, Z + 1.5)), far = Math.abs(c) > s * 5.5 + 0.004;
    for (let z = Z; z < Math.min(nz, Z + 4); z++) for (let y = Y; y < Math.min(ny, Y + 4); y++) for (let x = X; x < Math.min(nx, X + 4); x++) val[id(x, y, z)] = far ? c : f(at(x, y, z));
  }
  const cell = new Int32Array(nx * ny * nz).fill(-1), pos = [], tri = [];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    let c = [0, 0, 0], k = 0;
    const g = (a, b, d) => val[id(x + a, y + b, z + d)];
    for (let ax = 0; ax < 3; ax++) for (let u = 0; u < 2; u++) for (let v = 0; v < 2; v++) {
      const a = [0, 0, 0]; a[(ax + 1) % 3] = u; a[(ax + 2) % 3] = v;
      const b = a.slice(); b[ax] = 1;
      const va = g(...a), vb = g(...b);
      if (va < 0 === vb < 0) continue;
      const t = va / (va - vb);
      c = add(c, [x + mix(a[0], b[0], t), y + mix(a[1], b[1], t), z + mix(a[2], b[2], t)]); k++;
    }
    if (!k) continue;
    let p = at(c[0] / k, c[1] / k, c[2] / k);
    for (let i = 0; i < 3; i++) p = sub(p, mul(grad(f, p), clamp(f(p), -s * 0.4, s * 0.4)));
    cell[id(x, y, z)] = pos.length; pos.push(p);
  }
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const a = val[id(x, y, z)] < 0;
    for (let ax = 0; ax < 3; ax++) {
      const o = [0, 0, 0]; o[ax] = 1;
      const b = val[id(x + o[0], y + o[1], z + o[2])] < 0;
      if (a === b) continue;
      const u = [0, 0, 0], v = [0, 0, 0]; u[(ax + 1) % 3] = 1; v[(ax + 2) % 3] = 1;
      const q = [id(x, y, z), id(x - u[0], y - u[1], z - u[2]), id(x - u[0] - v[0], y - u[1] - v[1], z - u[2] - v[2]), id(x - v[0], y - v[1], z - v[2])].map((i) => cell[i]);
      if (q.some((i) => i < 0)) continue;
      const [A, B, C, D] = a ? q : [q[3], q[2], q[1], q[0]];
      tri.push([A, B, C], [A, C, D]);
    }
  }
  // relaxa: cada vértice vai para a média dos vizinhos e volta para a superfície (tira o serrilhado das bordas)
  const nb = pos.map(() => new Set());
  for (const [a, b, c] of tri) { nb[a].add(b); nb[b].add(c); nb[c].add(a); nb[b].add(a); nb[c].add(b); nb[a].add(c); }
  let P = pos;
  for (let it = 0; it < relax; it++) {
    P = P.map((p, i) => {
      const n = [...nb[i]]; if (n.length < 3) return p;
      let m = [0, 0, 0]; for (const j of n) m = add(m, P[j]);
      let q = lerp3(p, mul(m, 1 / n.length), 0.55);
      for (let k = 0; k < 2; k++) q = sub(q, mul(grad(f, q), clamp(f(q), -s * 0.5, s * 0.5)));
      return q;
    });
  }
  return { pos: P, nor: P.map((p) => grad(nf, p)), tri };
}

// ---------------------------------------------------------------- pesos dos ossos
// Mistura numa junta: 0 antes, 1 depois, suave em +-r, medida ao longo da bissetriz das duas partes.
const bend = (p, j, dir, r) => smooth(-r, r, dot(sub(p, j), dir));
const side = (name, p) => (p[0] >= 0 ? "r_" : "l_") + name;
const put = (o, b, w) => { if (w > 1e-4) o[b] = (o[b] || 0) + w; };
function spineW(p, o = {}, k = 1) {
  const a = smooth(1.02, 1.16, p[2]), b = smooth(1.18, 1.36, p[2]), c = smooth(1.49, 1.57, p[2]), d = smooth(1.60, 1.68, p[2] + 0.25 * p[1]);
  put(o, "pelvis", k * (1 - a)); put(o, "spine", k * a * (1 - b)); put(o, "chest", k * a * b * (1 - c));
  put(o, "neck", k * a * b * c * (1 - d)); put(o, "head", k * a * b * c * d);
  return o;
}
function armW(p) {
  const q = [Math.abs(p[0]), p[1], p[2]], o = {};
  const t = dot(sub(q, SH), uDir);
  const s = smooth(-0.040, 0.046, sdCore(q, 0.03) - Math.min(cone(q, SH, EL, 0.052, 0.040), cone(q, EL, WR, 0.036, 0.025)) + 0.10 * clamp(t, -0.05, 0.10));
  const c = smooth(0.03, 0.15, q[0]) * smooth(1.33, 1.46, q[2]);
  const e = bend(q, EL, norm(add(uDir, fDir)), 0.032), h = bend(q, WR, fDir, 0.020);
  spineW(p, o, (1 - s) * (1 - 0.7 * c)); put(o, side("clav", p), (1 - s) * 0.7 * c);
  put(o, side("upper", p), s * (1 - e)); put(o, side("fore", p), s * e * (1 - h)); put(o, side("hand", p), s * e * h);
  return o;
}
function handW(p) {
  const q = [Math.abs(p[0]), p[1], p[2]], o = {}, h = bend(q, WR, fDir, 0.020);
  let best = null;
  for (const f of ["thumb", "index", "middle", "ring", "pinky"]) {
    const A = J("r_" + f), B = J("r_" + f + "2"), D = norm(sub(B, A)), E = add(B, mul(D, 0.03));
    const d = cone(q, A, E, 0, 0);
    if (!best || d < best.d) best = { f, d, A, B, D };
  }
  const a = bend(q, best.A, best.D, best.f === "thumb" ? 0.012 : 0.009), b = bend(q, best.B, best.D, 0.007);
  put(o, side("fore", p), 1 - h); put(o, side("hand", p), h * (1 - a));
  put(o, side(best.f, p), h * a * (1 - b)); put(o, side(best.f + "2", p), h * a * b);
  return o;
}
function legW(p) {
  const q = [Math.abs(p[0]), p[1], p[2]], o = {};
  const t = smooth(1.01, 0.87, q[2] - 0.35 * q[1] * (q[1] > 0 ? 1 : 0.4)), m = smooth(-0.03, 0.03, p[0]);
  const k = smooth(KN[2] + 0.045, KN[2] - 0.045, q[2]), f = smooth(AN[2] + 0.030, AN[2] - 0.010, q[2]);
  const toe = f * smooth(0.055, 0.105, q[1]);
  put(o, "pelvis", 1 - t);
  put(o, "r_thigh", t * (1 - k) * m); put(o, "l_thigh", t * (1 - k) * (1 - m));
  put(o, side("calf", p), t * k * (1 - f)); put(o, side("foot", p), t * k * (f - toe)); put(o, side("toe", p), t * k * toe);
  return o;
}
// roupa de baixo e barra da camisa: dobra no quadril numa faixa mais larga, para o tecido não formar bico na expectativa
const hipT = (q) => smooth(1.035, 0.825, q[2] - 0.30 * q[1] * (q[1] > 0 ? 1 : 0.5));
function shortsW(p) {
  const o = {}, t = hipT(p), m = smooth(-0.030, 0.030, p[0]);
  put(o, "pelvis", 1 - t); put(o, "r_thigh", t * m); put(o, "l_thigh", t * (1 - m)); return o;
}
function shirtW(p) {
  const o = armW(p), v = o.pelvis || 0, t = hipT(p), m = smooth(-0.075, 0.075, p[0]);
  if (v) { o.pelvis = v * (1 - t); put(o, "r_thigh", v * t * m); put(o, "l_thigh", v * t * (1 - m)); } return o;
}
// regata: usa o peso da pele que está embaixo dela, para a alça não descolar do ombro
const tankW = (p) => { const k = p[0] < 0 ? -1 : 1; let q = [p[0] * k, p[1], p[2]]; for (let i = 0; i < 2; i++) q = sub(q, mul(grad(sdBody, q), sdBody(q))); q[0] = Math.max(q[0], 0) * k; const o = q[2] > 1.2 ? armW(q) : shirtW(p);
  for (const s of ["r_", "l_"]) if (o[s + "upper"]) { put(o, s + "clav", o[s + "upper"]); delete o[s + "upper"]; } return o; };   // a cava acompanha a escápula, não o braço
const headW = (p) => spineW(p);
const only = (b) => (p) => ({ [p ? b : b]: 1 });

// ---------------------------------------------------------------- partes
const along = (p) => dot(sub(p, WR), fDir);
// n = forma sem o corte, usada para a normal: a emenda entre duas partes some porque as duas têm a mesma superfície
const bodyArm = (p) => (along(p) > -0.06 && p[0] > 0.3 ? sdHand(p) : sdBody(p));
const headAll = (p) => (p[2] > 1.50 && p[0] < 0.13 ? sdHead(p) : bodyArm(p));
const hairPart = (k) => ({ mat: "hair_" + k, full: true, n: HAIR[k], f: (p) => smax(HAIR[k](p), -0.001 - hairline(p), 0.002), lo: [-0.125, -0.175, 1.65], hi: [0.125, 0.125, 1.915],
  s: k === "curly" ? 0.0062 : 0.0070, w: only("head"), ao: 0 });
// relevo do abdômen: linha do meio, três divisões, umbigo e o corte lateral
const sdBarriga = (q) => { const x = Math.abs(q[0]), z = q[2], k = smooth(0.02, 0.06, q[1]) * smooth(1.275, 1.24, z) * smooth(0.99, 1.04, z); if (k <= 0) return 0;
  const g = (v, w) => Math.exp(-((v / w) ** 2)); return k * (0.0035 * g(x, 0.010) + 0.0032 * smooth(0.075, 0.05, x) * (g(z - 1.235, 0.011) + g(z - 1.178, 0.011) + 0.8 * g(z - 1.122, 0.012)) + 0.0045 * g(x - 0.076 - 0.05 * (z - 1.12), 0.014) - 0.0025 * g(x - 0.037, 0.022)); };
const FULL = [
  ...[["skin_j", sdJersey], ["skin_t", sdTank]].map(([mat, cloth]) => ({ mat, n: headAll, f: (p) => Math.max(headAll(p), along(p) + 0.030, p[2] - 1.566, cloth(p) < -0.0035 ? 0.02 : -1), lo: [-0.62, -0.17, 0.98], hi: [0.62, 0.17, 1.60], s: 0.0110, w: armW, ao: 0.05, tank: mat === "skin_t" })),
  { mat: "skin", n: (p) => (along(p) < -0.02 ? bodyArm(p) : sdHand(p)), f: (p) => Math.max(sdHand(p), -along(p) - 0.036), lo: [0.36, -0.10, 0.80], hi: [0.68, 0.17, 1.10], s: 0.0050, w: handW, ao: 0.014, twin: true },
  { mat: "skin_l", f: (p) => Math.max(sdLeg(p), p[2] - 0.80, 0.20 - p[2]), n: sdLeg, lo: [0.01, -0.14, 0.18], hi: [0.25, 0.14, 0.82], s: 0.0125, w: legW, ao: 0.05, twin: true },
  // praia: tronco sem camisa e pé descalço
  { mat: "skin_b", n: headAll, f: (p) => Math.max(sdBarriga(p) + headAll(p), along(p) + 0.030, p[2] - 1.605), lo: [-0.62, -0.17, 0.98], hi: [0.62, 0.17, 1.64], s: 0.0098, w: armW, ao: 0.035 },
  { mat: "skin_f", f: (p) => Math.max(sdLeg(p), p[2] - 0.80, 0.235 - p[2]), n: sdLeg, lo: [0.01, -0.14, 0.21], hi: [0.25, 0.14, 0.82], s: 0.0082, w: legW, ao: 0.05, twin: true },
  { mat: "skin_f", f: (p) => Math.max(sdBare(p), p[2] - 0.30), n: sdBare, lo: [0.03, -0.12, -0.01], hi: [0.20, 0.17, 0.32], s: 0.0066, w: legW, ao: 0.02, twin: true },
  { mat: "head", f: (p) => Math.max(sdHead(p), 1.555 - p[2]), n: sdHead, lo: [-0.115, -0.14, 1.535], hi: [0.115, 0.13, 1.88], s: 0.0037, w: headW, ao: 0.012 },
  ...Object.keys(HAIR).map(hairPart),
  { mat: "jersey", f: sdJersey, lo: [-0.40, -0.17, 0.94], hi: [0.40, 0.17, 1.58], s: 0.0108, w: shirtW, ao: 0.06 },
  { mat: "tank", f: sdTank, lo: [-0.24, -0.17, 0.93], hi: [0.24, 0.17, 1.58], s: 0.0074, w: tankW, relax: 12, ao: 0.06, tank: true },
  { mat: "shorts", f: sdShorts, lo: [-0.24, -0.17, 0.66], hi: [0.24, 0.16, 1.07], s: 0.0110, w: shortsW, ao: 0.06 },
  { mat: "pad", f: sdPad, lo: [0.02, -0.10, 0.44], hi: [0.19, 0.11, 0.65], s: 0.0110, w: legW, ao: 0.03, twin: true },
  { mat: "sock", f: sdSock, lo: [0.03, -0.10, 0.05], hi: [0.19, 0.08, 0.30], s: 0.0115, w: legW, ao: 0.03, twin: true },
  { mat: "shoe", f: sdShoe, lo: [0.03, -0.12, -0.01], hi: [0.20, 0.20, 0.15], s: 0.0080, w: legW, ao: 0.03, twin: true },
  { mat: "sole", f: sdSole, lo: [0.03, -0.12, -0.02], hi: [0.20, 0.20, 0.05], s: 0.0085, w: legW, ao: 0, twin: true },
];

// oclusão: quanto o corpo inteiro tapa o ponto (sombra de axila, gola, dedos...)
const solidOf = (cloth) => mir((p) => Math.min(cloth(p), sdShorts(p), sdLeg(p), sdArm(p), sdHand(p), p[2] > 1.45 ? sdHeadOnly(p) : 9));
// sem camisa a sombra vem só do corpo e do short
const solidB = solidOf(() => 9), solidJ = solidOf(sdJersey), solidT = solidOf(sdTank);
function occ(p, n, r, tank) {
  const solid = tank === 2 ? solidB : tank ? solidT : solidJ;
  if (!r) return 1;
  let o = 0;
  for (const [t, w] of [[0.35, 0.40], [1, 0.60]]) { const h = r * t; o += w * clamp(1 - solid(add(p, mul(n, h))) / h, 0, 1); }
  const c = clamp(1 - solid(add(p, mul(n, 0.012))) / 0.012, 0, 1);
  return clamp(1 - 0.55 * o - 0.55 * smooth(0.10, 0.75, c), 0.3, 1);
}

function build(parts, scale, file) {
  const P = [], N = [], UV = [], AO = [], HL = [], JI = [], JW = [], I = [], groups = [];
  for (const part of parts) {
    const id = (f) => (part.full ? f : mir(f));
    const m = mesh(id(part.f), part.lo, part.hi, part.s * scale, id(part.n || part.f), part.relax);
    const start = I.length;
    for (const sgn of part.twin ? [1, -1] : [1]) {
      const base = P.length / 3;
      m.pos.forEach((p0, i) => {
        const p = [p0[0] * sgn, p0[1], p0[2]], n = [m.nor[i][0] * sgn, m.nor[i][1], m.nor[i][2]];
        P.push(...p); N.push(...n); const nose = part.mat === "head" ? smooth(0.030, 0.012, Math.hypot(p[0], p[1] - 0.088, p[2] - 1.712)) : 0;
        AO.push(mix(occ(p, n, part.ao, part.mat === "skin_b" || part.mat === "skin_f" ? 2 : part.tank), 1, 0.75 * nose)); HL.push(hairline(p));
        if (part.mat === "head") {     // rosto: projeção frontal; nuca aponta para a borda lisa da textura
          const fr = smooth(-0.02, 0.03, p[1]);
          UV.push(mix(0.02, (p[0] + 0.1) / 0.2, fr > 0.5 ? 1 : 0), fr > 0.5 ? (p[2] - 1.62) / 0.24 : 0.02);
        } else if (part.mat === "skin_b") { const e = 0.0015, f = id(part.f), g = norm([0, 1, 2].map((a) => { const u = [...p], v = [...p]; u[a] += e; v[a] -= e; const c = (q) => sdBarriga(q) + headAll([Math.abs(q[0]), q[1], q[2]]); return c(u) - c(v); })); void f; for (let a = 0; a < 3; a++) N[N.length - 3 + a] = g[a]; UV.push(p[0], p[2]); }
        else if (part.mat === "jersey" || part.mat === "tank") UV.push((p[0] + 0.40) / 0.80, (p[2] - 0.94) / 0.64);
        else UV.push(p[0], p[2]);
        const w = Object.entries(part.w(p)).sort((a, b) => b[1] - a[1]).slice(0, 4), t = w.reduce((s, x) => s + x[1], 0) || 1;
        for (let k = 0; k < 4; k++) { JI.push(w[k] ? BONE[w[k][0]] : 0); JW.push(w[k] ? w[k][1] / t : 0); }
      });
      for (const [a, b, c] of m.tri) I.push(...(sgn > 0 ? [base + a, base + b, base + c] : [base + a, base + c, base + b]));
    }
    // sentido dos triângulos: tem que concordar com a normal
    let agree = 0;
    for (let k = start; k < I.length; k += 3) {
      const v = [0, 1, 2].map((q) => P.slice(I[k + q] * 3, I[k + q] * 3 + 3));
      agree += dot(cross(sub(v[1], v[0]), sub(v[2], v[0])), N.slice(I[k] * 3, I[k] * 3 + 3)) > 0 ? 1 : -1;
    }
    if (agree < 0) for (let k = start; k < I.length; k += 3) [I[k + 1], I[k + 2]] = [I[k + 2], I[k + 1]];
    const last = groups[groups.length - 1];
    if (last && last.mat === part.mat) last.count = I.length - last.start;
    else groups.push({ mat: part.mat, start, count: I.length - start });
  }
  const nv = P.length / 3;
  const chunks = [["position", new Float32Array(P), 3], ["normal", new Float32Array(N), 3], ["uv", new Float32Array(UV), 2],
    ["ao", new Float32Array(AO), 1], ["hl", new Float32Array(HL), 1], ["rest", new Float32Array(P), 3], ["skinIndex", new Uint8Array(JI), 4], ["skinWeight", new Float32Array(JW), 4], ["index", nv > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1]];
  let off = 0; const meta = {}, bufs = [];
  for (const [name, arr, size] of chunks) {
    const b = Buffer.from(arr.buffer), pad = Buffer.alloc((4 - (b.length % 4)) % 4);
    meta[name] = { type: arr.constructor.name, offset: off, count: arr.length, size };
    bufs.push(b, pad); off += b.length + pad.length;
  }
  fs.writeFileSync(path.join(out, file + ".bin"), Buffer.concat(bufs));
  fs.writeFileSync(path.join(out, file + ".json"), JSON.stringify({ bones: BONES, attributes: meta, groups }));
  console.log(`${file}: ${nv} vértices, ${I.length / 3} triângulos, ${(off / 1024).toFixed(0)} KB`);
}

// ---------------------------------------------------------------- rosto (textura gerada)
// RGB = cor; A = quanto o tom de pele multiplica (255 = pele, 0 = cor própria: olho, sobrancelha)
function face() {
  const S = 1536, L = 0.2 / S, N = S * S, col = new Float32Array(N * 3).fill(0.92), own = new Float32Array(N), hgt = new Float32Array(N), px = Buffer.alloc((S * 4 + 1) * S);
  // ruído suave em várias escalas
  const R = new Float32Array(65536); { let q = 7; for (let i = 0; i < 65536; i++) { q = (q * 16807) % 2147483647; R[i] = q / 2147483647; } }
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), h = (m, n) => R[((m & 255) << 8) | (n & 255)];
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const over = (o, c, a) => { if (a <= 0) return; for (let i = 0; i < 3; i++) col[o * 3 + i] += (c[i] - col[o * 3 + i]) * a; };
  const tint = (o, c, a) => { if (a <= 0) return; for (let i = 0; i < 3; i++) col[o * 3 + i] *= 1 + (c[i] - 1) * a; };
  const EX = EYE[0], EZ = 1.7472;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const o = j * S + i, X = (i + 0.5) * L - 0.1, x = Math.abs(X), z = 1.62 + (1 - (j + 0.5) / S) * 0.24, e = 0.00022;
    const g = (cx, cz, r) => { const d = Math.hypot(X - cx, z - cz) / r; return d < 1 ? (1 - d * d) ** 2 : 0; }, gs = (cx, cz, r) => { const d = Math.hypot(x - cx, z - cz) / r; return d < 1 ? (1 - d * d) ** 2 : 0; };
    const A = vn(X * 90 + 40, z * 90), B = vn(X * 320 + 9, z * 320), C = vn(X * 1100, z * 1100), D = vn(X * 2600 + 5, z * 2600);
    // sangue e melanina: manchas largas e finas, sem padrão repetido
    tint(o, [1.03, 0.90, 0.87], 0.45 * A + 0.30 * B - 0.25); tint(o, [0.86, 0.83, 0.80], 0.26 * C + 0.20 * (B - 0.5));
    tint(o, [1.04, 0.80, 0.76], 0.30 * gs(0.043, 1.712, 0.028) + 0.38 * g(0, 1.714, 0.018) + 0.12 * g(0, 1.645, 0.02));       // bochecha, ponta do nariz, queixo
    tint(o, [1.03, 1.00, 0.90], 0.55 * g(0, 1.800, 0.050));                                                              // testa mais amarelada
    tint(o, [0.80, 0.70, 0.70], 0.55 * gs(EX, 1.7415, 0.021) + 0.40 * gs(0.0175, 1.7510, 0.012));                       // olheira e canto do olho
    tint(o, [0.80, 0.74, 0.72], 0.50 * smooth(0.0040, 0, Math.abs(x - (0.0180 + 0.50 * (1.712 - z)))) * smooth(1.686, 1.696, z) * smooth(1.716, 1.708, z));   // sulco do nariz à boca
    // poros: mais fortes no nariz e na bochecha
    const pore = smooth(0.74, 0.92, D) * (0.35 + 0.9 * gs(0.024, 1.716, 0.030) + 0.5 * g(0, 1.715, 0.02)); tint(o, [0.84, 0.78, 0.76], 0.55 * pore); let h = -0.35 * pore + 0.22 * (C - 0.5) + 0.25 * (B - 0.5);
    for (const [fz, k] of [[1.786, 0.5], [1.7965, 0.65], [1.8070, 0.4]]) h -= k * smooth(0.0011, 0, Math.abs(z - fz - 0.0025 * Math.cos(X * 60) - 0.0012 * (A - 0.5) * 4)) * smooth(0.040, 0.012, x) * (0.4 + 0.8 * B);   // linhas da testa
    // barba feita: sombra fria
    const beard = Math.max(smooth(1.690, 1.676, z + 0.22 * Math.max(0, 0.030 - x) * 0) * smooth(1.622, 1.636, z), smooth(0.040, 0.055, x) * smooth(1.722, 1.690, z) * smooth(1.625, 1.64, z), smooth(1.7045, 1.7015, z) * smooth(1.6925, 1.6950, z) * smooth(0.0290, 0.020, x));
    tint(o, [0.80, 0.83, 0.86], 0.42 * beard * (0.75 + 0.5 * A));
    // lábios: vermelhão com arco, estrias verticais e borda clara
    const top = 1.6962 - 0.0024 * smooth(0.0042, 0, x) - 10 * Math.max(0, x - 0.0045) ** 2 - 0.05 * Math.max(0, x - 0.018), bot = 1.6722 + 15.5 * x * x, line = 1.6852 + 2.0 * x * x - 0.0007 * smooth(0.0045, 0, x) + 0.0004 * smooth(0.004, 0.009, x) * smooth(0.016, 0.009, x);
    const lip = Math.max(z - top, bot - z, x - 0.0268), il = smooth(0.0013, -0.0011, lip), stri = vn(X * 1500 + 3 * Math.sin(z * 500), z * 120);
    if (il > 0) { tint(o, z > line ? [0.84, 0.71, 0.70] : [0.97, 0.79, 0.76], il * 0.95); tint(o, [0.80, 0.72, 0.72], il * 0.35 * smooth(0.5, 0.9, stri)); h += il * (0.12 - 0.35 * smooth(0.45, 0.9, stri)); }
    tint(o, [1.08, 1.06, 1.05], 0.35 * smooth(0.0018, 0.0006, Math.abs(z - top - 0.0010)) * smooth(0.016, 0.006, x));
    const mouth = smooth(0.0011 + 0.0006 * smooth(0.02, 0.026, x), 0, Math.abs(z - line)) * smooth(0.0288, 0.0235, x); tint(o, [0.30, 0.17, 0.16], 0.88 * mouth); h -= 1.4 * mouth;
    tint(o, [0.72, 0.62, 0.60], 0.35 * smooth(0.0055, 0, Math.abs(z - 1.6690)) * smooth(0.016, 0.004, x));             // sombra embaixo do lábio
    const nost = smooth(1.15, 0.80, Math.hypot((x - 0.0070) / 0.0038, (z - 1.7082) / 0.0019)); tint(o, [0.28, 0.17, 0.15], 0.85 * nost);
    tint(o, [0.74, 0.62, 0.59], 0.55 * smooth(0.0016, 0, Math.abs(Math.hypot((x - 0.0105) / 0.0078, (z - 1.7140) / 0.0082) - 1) * 0.008) * smooth(0.0125, 0.0160, x));   // contorno da asa
    // ---- olho
    const u = (x - EX) / 0.0158, tl = 0.0009 * u, au = Math.abs(u), hi = EZ + tl + 0.0053 * Math.max(0, 1 - Math.abs(u + 0.08) ** 2.4), lo = EZ + tl - 0.0038 * Math.max(0, 1 - Math.abs(u - 0.10) ** 2.2);
    const eye = au > 1 ? 0.01 : Math.max(z - hi, lo - z), ie = smooth(e, -e, eye);
    tint(o, [0.70, 0.55, 0.52], 0.75 * smooth(0.0012, 0.0001, Math.abs(z - hi - 0.0038 + 0.0012 * au)) * smooth(1.08, 0.80, au)); h -= 1.3 * smooth(0.0010, 0, Math.abs(z - hi - 0.0038 + 0.0012 * au)) * smooth(1.08, 0.85, au);   // dobra da pálpebra
    tint(o, [0.84, 0.76, 0.74], 0.5 * smooth(0.0030, 0.0008, Math.abs(z - lo + 0.0055)) * smooth(0.95, 0.4, au));      // bolsa embaixo do olho
    if (au < 1.02) tint(o, [1.03, 0.74, 0.70], 0.65 * smooth(0.0012, 0.0002, Math.abs(z - lo + 0.0004)));               // borda úmida da pálpebra
    if (ie > 0) {
      const r = Math.hypot(x - EX - 0.0002, z - EZ - 0.0006), a = Math.atan2(z - EZ - 0.0006, x - EX), vein = smooth(0.80, 0.97, vn(X * 900 + 4 * B, z * 2400)) * smooth(0.35, 0.95, au);
      const c = [0.74, 0.715, 0.69]; for (const [m, q] of [[[0.66, 0.36, 0.33], 0.45 * vein], [[0.62, 0.52, 0.49], 0.55 * smooth(0.55, 1, au)], [[0.70, 0.36, 0.33], 0.85 * smooth(-0.84, -0.98, u)]]) for (let k = 0; k < 3; k++) c[k] = mix(c[k], m[k], q);
      const Ri = 0.0061, fib = 0.5 * vn(a * 14 + 60, r * 500) + 0.5 * vn(a * 34 + 90, r * 900), t = r / Ri;
      if (r < Ri + 0.0004) { const iris = [0.26 + 0.20 * fib, 0.135 + 0.12 * fib, 0.055 + 0.05 * fib], dk = 1 - 0.75 * smooth(0.76, 1.0, t) - 0.35 * smooth(0.55, 0.38, t); for (let k = 0; k < 3; k++) c[k] = mix(c[k], iris[k] * dk, smooth(Ri + 0.0004, Ri - 0.0004, r)); }
      const pu = smooth(0.0026, 0.0022, r); for (let k = 0; k < 3; k++) c[k] = mix(c[k], 0.008, pu);
      const sh = 1 - 0.62 * smooth(hi - 0.0036, hi, z) - 0.22 * smooth(lo + 0.0012, lo, z); for (let k = 0; k < 3; k++) c[k] *= sh;
      over(o, c, ie); own[o] = ie; h *= 1 - ie;
    }
    hgt[o] = h;
  }
  // ---- fios (sobrancelha, cílios, barba): riscos finos que afinam na ponta
  const stroke = (x0, z0, x1, z1, w, c, a, bend = 0, up = 0) => {
    const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / L * 1.6) + 1, nx = -(z1 - z0), nz = x1 - x0;
    for (let k = 0; k <= n; k++) { const t = k / n, bx = 4 * bend * t * (1 - t), x = x0 + (x1 - x0) * t + nx * bx, z = z0 + (z1 - z0) * t + nz * bx, ww = w * (1 - 0.75 * t), fx = (x + 0.1) / L - 0.5, fy = (1 - (z - 1.62) / 0.24) * S - 0.5, rr = Math.max(ww / L, 0.45) + 0.5;
      for (let j = Math.floor(fy - rr); j <= fy + rr + 1; j++) for (let i = Math.floor(fx - rr); i <= fx + rr + 1; i++) { if (i < 0 || j < 0 || i >= S || j >= S) continue; const q = clamp(rr - Math.hypot(i - fx, j - fy), 0, 1) * a * 0.55; if (q > 0) { const o = j * S + i; over(o, c, q); own[o] = Math.max(own[o], Math.min(1, own[o] + q)); hgt[o] += up * q; } } }
  };
  for (const s of [1, -1]) {
    for (let i = 0; i < 520; i++) {   // sobrancelha: no começo os fios sobem; no meio deitam; na ponta descem
      const b = rnd() ** 0.92, th = 0.0050 * (1 - 0.68 * b ** 1.6) * smooth(-0.02, 0.10, b), v = (rnd() + rnd() - 1), xx = 0.0120 + 0.0385 * b, zz = 1.7655 + 0.0050 * Math.sin(b * 2.25) - 0.0026 * b + v * th, an = mix(1.25, -0.30, smooth(0, 0.62, b)) - v * 0.35 + (rnd() - 0.5) * 0.35, ln = mix(0.0052, 0.0062, rnd()) * (1 - 0.35 * b), dk = 0.075 + 0.06 * rnd();
      stroke(s * xx, zz - 0.0008, s * (xx + Math.cos(an) * ln), zz - 0.0008 + Math.sin(an) * ln, 0.00016, [dk, dk * 0.72, dk * 0.58], 0.62, 0, 0.15);
    }
    const lid = (u, up) => { const tl = 0.0009 * u; return up ? EZ + tl + 0.0053 * Math.max(0, 1 - Math.abs(u + 0.08) ** 2.4) : EZ + tl - 0.0038 * Math.max(0, 1 - Math.abs(u - 0.10) ** 2.2); };
    for (let i = 0; i < 90; i++) { const u0 = -0.98 + 1.98 * i / 90, u1 = u0 + 1.98 / 90; stroke(s * (EX + u0 * 0.0158), lid(u0, 1), s * (EX + u1 * 0.0158), lid(u1, 1), 0.00026 + 0.00020 * smooth(-0.5, 0.9, u0), [0.05, 0.032, 0.026], 0.75); }
    for (let i = 0; i < 74; i++) { const u = -0.80 + 1.80 * (i + rnd()) / 74, z0 = lid(u, 1), d = 0.55 * u + (rnd() - 0.5) * 0.35; stroke(s * (EX + u * 0.0158), z0, s * (EX + u * 0.0158 + d * 0.0032), z0 + 0.0021 + 0.0012 * rnd(), 0.00015, [0.025, 0.016, 0.014], 0.85, -0.12 * d); }
    for (let i = 0; i < 46; i++) { const u = -0.65 + 1.6 * (i + rnd()) / 46, z0 = lid(u, 0) - 0.0004; stroke(s * (EX + u * 0.0158), z0, s * (EX + u * 0.0158 + 0.0009 * u), z0 - 0.0012 - 0.0007 * rnd(), 0.00010, [0.07, 0.045, 0.04], 0.45); }
    for (let i = 0; i < 5200; i++) {   // pontinhos da barba
      const x = 0.066 * Math.sqrt(rnd()), z = 1.626 + 0.082 * rnd(), lipz = z > 1.6695 && z < 1.6985 && x < 0.030, cheek = z > 1.690 && x < 0.046 && !(z < 1.7045 && z > 1.6970 && x < 0.026); if (lipz || cheek || rnd() > smooth(1.722, 1.690, z) + 0.2) continue;
      stroke(s * x, z, s * (x + 0.0001), z - 0.0005 - 0.0004 * rnd(), 0.00009, [0.16, 0.12, 0.11], 0.42, 0, 0.25);
    }
    // brilho do olho: janela de luz pequena
    const bx = s * EX + 0.0017, bz = EZ + 0.0026; for (let k = 0; k < 5; k++) stroke(bx - 0.0005 + 0.00025 * k, bz - 0.0005, bx - 0.0005 + 0.00025 * k, bz + 0.0006, 0.0002, [1, 1, 1], 0.55);
  }
  for (const [x, z, r] of [[0.031, 1.7015, 0.0007], [-0.045, 1.7240, 0.0005], [-0.018, 1.7905, 0.0006]]) stroke(x, z, x + 0.0001, z, r, [0.34, 0.22, 0.18], 0.9, 0, 0.6);   // pintas
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = j * S + i, q = j * (S * 4 + 1) + 1 + i * 4; for (let k = 0; k < 3; k++) px[q + k] = Math.round(clamp(col[o * 3 + k], 0, 1) * 255); px[q + 3] = Math.round(clamp(1 - own[o], 0, 1) * 255); }
  const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const ck = (t, d) => { const b = Buffer.concat([Buffer.from(t, "latin1"), d]), l = Buffer.alloc(4), e = Buffer.alloc(4); l.writeUInt32BE(d.length); e.writeUInt32BE(crc(b)); return Buffer.concat([l, b, e]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(S, 0); ih.writeUInt32BE(S, 4); ih[8] = 8; ih[9] = 6;
  // gravado em duas imagens opacas: navegador estraga a cor de pixel com alfa 0
  const a = Buffer.from(px), m = Buffer.from(px);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = j * (S * 4 + 1) + 1 + i * 4; m[o] = px[o + 3]; m[o + 1] = Math.round(clamp(0.5 + hgt[j * S + i] * 0.22, 0, 1) * 255); m[o + 2] = 0; a[o + 3] = m[o + 3] = 255; }
  const png = (d) => Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ck("IHDR", ih), ck("IDAT", zlib.deflateSync(d, { level: 9 })), ck("IEND", Buffer.alloc(0))]);
  fs.writeFileSync(path.join(out, "face.png"), png(a)); fs.writeFileSync(path.join(out, "face_mask.png"), png(m));
}

// sem argumento gera tudo; com "player", "player_low" ou "face" gera só aquilo (dá para rodar em paralelo)
const want = (k) => process.argv.length < 3 || process.argv.includes(k);
if (want("player")) build(FULL, 1, "player");
if (want("player_low")) build(FULL, 1.85, "player_low");   // versão leve: jogadores longe e celular
if (want("player_mini")) build(FULL.map((p) => ({ ...p, s: p.s * ({ jersey: 0.58, shorts: 0.7, pad: 0.7 }[p.mat] || 1) })), 3.3, "player_mini");   // versão da partida: 12 em quadra em notebook fraco
if (want("face")) face();
