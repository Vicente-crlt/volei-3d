// Movimentos de futvôlei, futmesa e altinha. Sem mãos: a bola sai de cabeça, peito, ombro, cintura, coxa e pé.
// Estudados quadro a quadro em tutoriais (lista no CARREIRA.md, seção "Fim de semana").
//
// Como a perna solta é escrita: P(f, s, e, pt) = f graus para a frente a partir da vertical (90 = na horizontal, 180 = para o alto),
// s graus aberta para fora, e = quanto está esticada (0 a 1), pt = ponta do pé esticada (+) ou puxada para a canela (-).
// O ângulo é medido no corpo, então acompanha a pelve quando o jogador vira no ar.
// toque: { de, t, ponto } = a bola encosta em `de`, fica parada no ponto e sai em `t` (PONTOS está em tools/make_anims.mjs).
import { READY, merge, footAt } from "./volei.js";
import { qeuler, qrot } from "../tools/pose.js";

const D = Math.PI / 180, PZ = 0.023, HIP = 0.062, LEG = 0.862, REST = { r: [0.077, -0.029, -0.893], l: [-0.148, -0.018, -0.893] };
const P = (f, s = 0, e = 0.98, pt = 0, x = {}) => ({ f, s, e, pt, ...x });
const G = (x, y, z = 0, pe = 0, x2 = {}) => ({ chao: [x, y, z], pe, ...x2 });   // pé no lugar, no espaço do jogador
// monta a pose: raiz, perna direita, perna esquerda e o resto
function K(t, root, r, l, rest = {}, flat) {
  const pose = { root }, R = qeuler(root), c = [root.tx || 0, root.ty || 0, PZ + (root.tz || 0)];
  for (const [sd, k, q] of [["r", 1, r], ["l", -1, l]]) {
    if (q.chao) { pose[sd + "footT"] = footAt(sd, q.chao[0], q.chao[1], q.chao[2]); pose[sd + "foot"] = { x: q.pe - ((((root.x || 0) + 180) % 360 + 360) % 360 - 180), z: q.z || 0, y: q.y || 0 }; if (q.coxa) pose[sd + "thigh"] = { z: q.coxa }; continue; }
    const a = Math.acos(Math.min(1, q.e)) / D, f = q.f * D, s = q.s * D * k, d = [Math.sin(s) * Math.cos(f), Math.sin(f), -Math.cos(f) * Math.cos(s)];
    const p = qrot(R, [k * 0.1 + d[0] * LEG * q.e, d[1] * LEG * q.e, -HIP + d[2] * LEG * q.e]);
    pose[sd + "footT"] = { tx: c[0] + p[0] - REST[sd][0], ty: c[1] + p[1] - REST[sd][1], tz: c[2] + p[2] - REST[sd][2] };
    pose[sd + "thigh"] = { x: q.jo ?? q.f, z: q.coxa || 0 }; pose[sd + "foot"] = { x: q.px ?? q.f - a - q.pt, y: q.y || 0, z: q.z || 0 };
  }
  return { t, ...(flat ? { flat: true } : {}), pose: merge({ rhandT: { ...READY.rhandT }, lhandT: { ...READY.lhandT } }, pose, rest) };
}
// tronco: dobra (x: - para a frente, + para trás), tomba (y: + para a direita), gira (z: + para a esquerda); cabeça à parte
const T = (x, y = 0, z = 0, hx = 0, hz = 0, hy = 0) => ({ spine: { x: x * 0.55, y: y * 0.55, z: z * 0.55 }, spine1: { x: x * 0.45, y: y * 0.45, z: z * 0.45 }, neck: { x: hx * 0.45, y: hy * 0.45, z: hz * 0.45 }, head: { x: hx * 0.55, y: hy * 0.55, z: hz * 0.55 } });
// braços: r/l para a frente, ar/al abertos, f dobra do cotovelo
const A = (r, l, ar = 30, al = ar, f = 30, fl = f) => ({ rupper: { x: r, y: -ar }, lupper: { x: l, y: al }, rfore: { x: f }, lfore: { x: fl }, rfinger: { y: 8 }, lfinger: { y: -8 } });
const PRONTO = (ty = 0, tx = 0, x = 0) => merge(READY, { root: { ty: ty - 0.04, tx, ...(x ? { x } : {}) }, lfootT: { ty: ty + 0.06, tx: tx - 0.11 }, rfootT: { ty: ty - 0.04, tx: tx + 0.11 } });
const ini = { t: 0, pose: PRONTO() }, fim = (t, ty = 0, tx = 0, x = 0) => ({ t, pose: PRONTO(ty, tx, x) });
const SENTA = -1 + 0.13 - PZ + 0.05;

// ------------------------------------------------------------------ parados e de apoio
const pe = { name: "ft_pe", label: "Peito do pé", duration: 1.1, desc: "Toque de controle: perna quase esticada, ponta do pé firme, a bola sobe reta.", toque: { t: 0.4, ponto: "peitoPe" }, keys: [ini,
  K(0.2, { tz: -0.12, tx: -0.06 }, P(-12, 4, 0.9, 10), G(-0.1, 0.06), { ...T(-14, 0, 0, -8), ...A(4, 22, 48, 54, 34) }),
  K(0.4, { tz: -0.1, tx: -0.08, x: 2 }, P(48, 0, 0.93, 34), G(-0.1, 0.06), { ...T(-16, -4, 0, -10), ...A(-14, 30, 58, 62, 30) }, true),
  K(0.56, { tz: -0.05, tx: -0.08, x: 3 }, P(60, 0, 0.95, 28), G(-0.1, 0.06), { ...T(-8, -4, 0, 12), ...A(-16, 32, 60, 64, 30) }),
  K(0.82, { tz: -0.12, tx: -0.03 }, G(0.12, 0.1, 0.05, 4), G(-0.1, 0.06), { ...T(-16, 0, 0, 20), ...A(18, 24, 34, 36, 40) }), fim(1.1)] };
const coxa = { name: "ft_coxa", label: "Coxa", duration: 1.1, desc: "Joelho sobe até a coxa ficar na horizontal; amortece e devolve para cima.", toque: { t: 0.42, ponto: "coxa" }, keys: [ini,
  K(0.22, { tz: -0.11, tx: -0.06 }, P(24, 6, 0.8, 24), G(-0.1, 0.05), { ...T(-6, 0, 0, -8), ...A(-8, 14, 46, 52, 40) }),
  K(0.42, { tz: -0.08, tx: -0.08, x: 6 }, P(44, 6, 0.71, 40), G(-0.1, 0.05), { ...T(4, -3, 0, -22), ...A(-18, 8, 58, 60, 38) }, true),
  K(0.56, { tz: -0.03, tx: -0.08, x: 7 }, P(56, 6, 0.70, 40), G(-0.1, 0.05), { ...T(8, -3, 0, 6), ...A(-20, 6, 60, 62, 38) }),
  K(0.82, { tz: -0.12, tx: -0.03 }, G(0.12, 0.02, 0.04, -6), G(-0.1, 0.05), { ...T(-14, 0, 0, 22), ...A(18, 24, 34, 36, 40) }), fim(1.1)] };
// peitada: entra embaixo da bola, flexiona, abre o peito e os braços, e empurra com as pernas (o tronco não chuta a bola)
const peito = { name: "ft_peito", label: "Peitada", duration: 1.2, desc: "Flexiona os joelhos, inclina o tronco para trás com os braços abertos e sobe com as pernas na hora do toque.", toque: { t: 0.48, ponto: "peito" }, keys: [ini,
  K(0.22, { tz: -0.24, ty: 0.02 }, G(0.17, -0.14), G(-0.17, 0.2), { ...T(-4, 0, 0, 16), ...A(-6, -6, 56, 56, 58) }),
  K(0.38, { tz: -0.27, ty: 0.03, x: 12 }, G(0.18, -0.14, 0, -4), G(-0.18, 0.22), { ...T(26, 0, 0, -8), ...A(-22, -22, 72, 72, 62) }),
  K(0.48, { tz: -0.14, ty: 0.05, x: 12 }, G(0.18, -0.14, 0.01, -8), G(-0.18, 0.22), { ...T(30, 0, 0, -12), ...A(-30, -30, 78, 78, 56) }, true),
  K(0.62, { tz: 0.03, ty: 0.06, x: 7 }, G(0.17, -0.12, 0.06, -26), G(-0.17, 0.2, 0.05, -20), { ...T(20, 0, 0, 6), ...A(-34, -34, 74, 74, 46) }),
  K(0.86, { tz: -0.15, ty: 0.03 }, G(0.15, -0.08), G(-0.15, 0.14), { ...T(-10, 0, 0, 24), ...A(14, 14, 36, 36, 44) }), fim(1.2)] };
// ombrada: "faz a bandeja" — mão aberta para cima na altura do ombro, como um garçom com o prato, cotovelo um pouco à frente.
// Isso deixa o ombro reto para a bola; o quadril não mexe e quem levanta são as pernas
const PRATO = (w, tx = 0.45, ty = 0.13, tz = 0.02) => ({ rhandT: { tx, ty, tz, w, px: 0.35, py: 0.62, pz: -0.8 }, rhand: { aw: w, dx: 0.72, dy: -0.62, dz: 0.1, nx: 0, ny: 0.05, nz: 1 }, rfinger: { y: -6 }, rfinger1: { y: 10 } });
const ombro = { name: "ft_ombro", label: "Ombrada", duration: 1.2, desc: "Faz a bandeja: mão aberta para cima na altura do ombro, igual garçom, cotovelo um pouco à frente. As pernas levantam a bola.", toque: { t: 0.48, ponto: "ombro" }, keys: [ini,
  K(0.2, { tz: -0.2, tx: 0.02 }, G(0.17, 0.03), G(-0.17, 0.02), { ...T(-8, 2, 0, 20, -14), ...A(24, 14, 30, 34, 90, 46), ...PRATO(0.8, 0.44, 0.17, -0.06) }),
  K(0.35, { tz: -0.29, tx: 0.04 }, G(0.18, 0.03), G(-0.17, 0.02), { ...T(-4, 4, 0, 20, -10, -20), ...A(24, 6, 30, 44, 100, 50), ...PRATO(1) }),
  K(0.48, { tz: -0.13, tx: 0.05 }, G(0.18, 0.03, 0.01, -6), G(-0.17, 0.02, 0.01, -6), { ...T(0, 2, 0, 12, -4, -26), ...A(24, 0, 30, 50, 100, 44), ...PRATO(1, 0.45, 0.13, 0.05), rclav: { y: -10 } }, true),
  K(0.62, { tz: 0.02, tx: 0.04 }, G(0.17, 0.03, 0.05, -24), G(-0.16, 0.02, 0.06, -26), { ...T(2, -3, 0, 24, -6, -14), ...A(24, 4, 30, 46, 96, 42), ...PRATO(1, 0.44, 0.13, 0.08), rclav: { y: -14 } }),
  K(0.86, { tz: -0.14, tx: 0.02 }, G(0.14, 0.0), G(-0.13, 0.03), { ...T(-12, 0, 0, 24), ...A(24, 20, 26, 32, 70, 44), ...PRATO(0.35, 0.4, 0.24, -0.16) }), fim(1.2)] };
// cintura: o quadril recua para armar, depois sobe para a frente contra a bola; a perna direita sobe junto e dá a força do levantamento
const cintura = { name: "ft_cintura", label: "Cintura", duration: 1.25, desc: "Arma o quadril para trás, eleva o corpo para a frente e sobe a perna para dar força: a bola bate na frente da cintura e levanta.", toque: { t: 0.5, ponto: "cintura" }, keys: [ini,
  K(0.2, { tz: -0.2, ty: -0.06, x: -6 }, G(0.13, -0.26, 0.02, -14), G(-0.12, 0.12), { ...T(-20, 0, 0, -4), ...A(14, 20, 44, 44, 44) }),
  K(0.36, { tz: -0.24, ty: -0.06, x: -8 }, G(0.13, -0.32, 0.05, -34), G(-0.11, 0.13), { ...T(-20, 0, 0, -16), ...A(32, 34, 58, 58, 40) }),
  K(0.5, { tz: -0.07, ty: 0.15, x: 18, tx: -0.03 }, P(4, 4, 0.8, 26), G(-0.1, 0.13, 0.02, -10), { ...T(6, 0, 0, -34), ...A(-26, -20, 70, 70, 44) }, true),
  K(0.62, { tz: 0.02, ty: 0.21, x: 24, tx: -0.04 }, P(44, 4, 0.76, 30), G(-0.1, 0.13, 0.06, -30), { ...T(8, 0, 0, -8), ...A(-40, -32, 72, 72, 40) }),
  K(0.76, { tz: -0.02, ty: 0.18, x: 14, tx: -0.03 }, P(50, 4, 0.78, 24), G(-0.1, 0.13, 0.03, -16), { ...T(2, 0, 0, 16), ...A(-20, -14, 60, 60, 40) }),
  K(0.98, { tz: -0.15, ty: 0.08 }, G(0.13, 0.12, 0.02, 6), G(-0.11, 0.12), { ...T(-16, 0, 0, 22), ...A(20, 22, 34, 34, 44) }), fim(1.25, 0.06)] };

// ------------------------------------------------------------------ cabeça
// passada: começa andando, alonga e acelera; os braços vão para trás na última
const ANTES = (h = 0) => [ini,
  K(0.2, { tz: -0.1, ty: 0.26 }, G(0.1, -0.02, 0.05, -34), G(-0.1, 0.46, 0.02, 10), { ...T(-12, 0, h, 12), ...A(30, -10, 18, 18, 56) }),
  K(0.42, { tz: -0.11, ty: 0.86 }, G(0.1, 1.12, 0.02, 10), G(-0.1, 0.56, 0.1, -46), { ...T(-12, 0, h, 14), ...A(-22, 34, 18, 18, 60) })];
const move = (L, dt, dy) => L.map((k) => { const p = { ...k.pose }; for (const n of ["root", "rfootT", "lfootT"]) p[n] = { ...p[n], ty: (p[n].ty || 0) + dy }; return { ...k, t: +(k.t + dt).toFixed(3), pose: p }; });
const comPassada = (a, dt, dy) => ({ ...a, duration: +(a.duration + dt).toFixed(3), takeoff: +(a.takeoff + dt).toFixed(3), toque: { ...a.toque, t: +(a.toque.t + dt).toFixed(3) }, keys: [...ANTES(), ...move(a.keys.slice(1), dt, dy)] });
const PASSO = (h = 0) => [ini,
  K(0.16, { tz: -0.12, ty: 0.24 }, G(0.1, 0.42, 0.02, 10), G(-0.1, -0.06, 0.05, -34), { ...T(-14, 0, h, 14), ...A(-8, 34, 20, 20, 60) }),
  K(0.32, { tz: -0.17, ty: 0.62 }, G(0.11, 0.44, 0.03, -26), G(-0.11, 0.84, 0.01, 8), { ...T(-12, 0, h, 18), ...A(-30, -20, 26, 26, 48) }),
  K(0.44, { tz: -0.27, ty: 0.84 }, G(0.13, 0.78), G(-0.13, 0.92), { ...T(-22, 0, h, 26), ...A(-42, -42, 24, 24, 40) }),
  K(0.56, { tz: 0.0, ty: 0.93 }, G(0.12, 0.8, 0.05, -34), G(-0.12, 0.92, 0.05, -34), { ...T(4, 0, h, 24), ...A(50, 50, 40, 40, 72) })];
const cai = (t, h = 0) => [
  K(t, { tz: -0.02, ty: 1.12 }, G(0.13, 1.04, 0.02, -16), G(-0.13, 1.08, 0.02, -16), { ...T(-20, 0, h, 12), ...A(12, 12, 44, 44, 40) }),
  K(t + 0.12, { tz: -0.27, ty: 1.16 }, G(0.15, 1.04), G(-0.15, 1.12), { ...T(-26, 0, h * 0.4, 18), ...A(22, 22, 40, 40, 34) }), fim(t + 0.46, 1.16)];
const cabeca = { name: "ft_cabeca", label: "Cabeçada", duration: 1.62, desc: "Salta com os dois pés, arma o tronco para trás e chicoteia a testa na bola com os braços puxando para trás.", takeoff: 0.58, toque: { t: 0.84, ponto: "testa" }, keys: [...PASSO(),
  K(0.72, { tz: 0.42, ty: 1.0, x: 8 }, P(-28, 4, 0.74, 34), P(-22, 4, 0.78, 34), { ...T(26, 0, 0, 16), ...A(36, 36, 62, 62, 70) }),
  K(0.84, { tz: 0.5, ty: 1.04, x: -4 }, P(12, 4, 0.9, 30), P(8, 4, 0.92, 30), { ...T(-18, 0, 0, -8), ...A(-24, -24, 48, 48, 62) }, true),
  K(0.96, { tz: 0.28, ty: 1.08, x: -8 }, P(20, 4, 0.93, 24), P(14, 4, 0.95, 24), { ...T(-32, 0, 0, -18), ...A(-34, -34, 44, 44, 50) }), ...cai(1.12)] };
// cabeceio de finta: olhos, peito e braços apontam para um lado até o último instante; o pescoço vira a testa para o outro
const finta = (k) => ({ name: k > 0 ? "ft_finta_e" : "ft_finta_d", label: k > 0 ? "Finta de cabeça (sai à esquerda)" : "Finta de cabeça (sai à direita)", duration: 1.62, takeoff: 0.58,
  desc: "Corpo e olhar vendem um lado; na hora do toque o pescoço vira e a bola sai no outro.", toque: { t: 0.84, ponto: k > 0 ? "testaE" : "testaD" }, keys: [...PASSO(-14 * k),
    K(0.72, { tz: 0.42, ty: 1.0, x: 8, z: -16 * k }, P(-28, 4, 0.74, 34), P(-22, 4, 0.78, 34), { ...T(24, 0, -26 * k, 14, -30 * k), ...A(k > 0 ? 10 : 58, k > 0 ? 58 : 10, 58, 58, 66) }),
    K(0.79, { tz: 0.42, ty: 1.02, x: 2, z: -14 * k }, P(-6, 4, 0.82, 32), P(-6, 4, 0.84, 32), { ...T(8, 0, -24 * k, 8, -22 * k), ...A(4, 30, 54, 54, 64) }),
    K(0.86, { tz: 0.47, ty: 1.04, x: -3, z: -4 * k }, P(12, 4, 0.9, 30), P(8, 4, 0.92, 30), { ...T(-14, 8 * -k, 10 * k, -6, 46 * k), ...A(-22, -22, 50, 50, 60) }),
    K(0.97, { tz: 0.28, ty: 1.08, x: -6, z: 8 * k }, P(18, 4, 0.93, 24), P(14, 4, 0.95, 24), { ...T(-24, 6 * -k, 26 * k, -8, 40 * k), ...A(-30, -30, 46, 46, 50) }), ...cai(1.12, 10 * k)] });
// pingada de ombro: tudo igual à cabeçada até o fim da armação; aí a cabeça sai da frente e o ombro direito sobe e empurra a bola curtinha
const pinga = { name: "ft_pinga_ombro", label: "Finge a cabeça e pinga de ombro", duration: 1.62, takeoff: 0.58, desc: "Arma a cabeçada inteira para a defesa recuar. Na hora, a cabeça sai para a esquerda e o ombro sobe com a mão de garçom: a bola só passa a rede e morre.", toque: { t: 0.86, ponto: "ombro" }, keys: [...PASSO(),
  K(0.72, { tz: 0.42, ty: 1.0, x: 8 }, P(-28, 4, 0.74, 34), P(-22, 4, 0.78, 34), { ...T(26, 0, 0, 16), ...A(36, 36, 62, 62, 70) }),
  K(0.79, { tz: 0.45, ty: 1.02, x: 6, z: 4 }, P(-14, 4, 0.8, 34), P(-12, 4, 0.82, 34), { ...T(18, 4, 6, 14, -4, -10), ...A(28, 20, 52, 58, 84, 56), ...PRATO(0.6, 0.45, 0.14, -0.04) }),
  K(0.86, { tz: 0.49, ty: 1.04, x: 4, z: 12 }, P(-2, 4, 0.86, 32), P(-6, 4, 0.86, 32), { ...T(6, 4, 14, 6, -10, -30), ...A(24, 6, 34, 60, 100, 48), ...PRATO(1, 0.45, 0.13, 0.05), rclav: { y: -14 } }),
  K(0.97, { tz: 0.3, ty: 1.07, x: 0, z: 12 }, P(8, 4, 0.92, 26), P(6, 4, 0.92, 26), { ...T(-4, 2, 12, 10, -8, -18), ...A(20, 6, 40, 54, 84, 46), ...PRATO(0.8, 0.45, 0.14, 0.02), rclav: { y: -10 } }), ...cai(1.12, 6)] };
// levantar de cabeça, sem sair do lugar
const cabecaLev = { name: "ft_cabeca_lev", label: "Levantar de cabeça", duration: 1.15, desc: "Olha para a bola, flexiona e sobe com as pernas: a testa empurra para o alto.", toque: { t: 0.48, ponto: "testaAlta" }, keys: [ini,
  K(0.26, { tz: -0.24, ty: 0.02 }, G(0.15, -0.12), G(-0.15, 0.14), { ...T(4, 0, 0, 26), ...A(8, 8, 50, 50, 62) }),
  K(0.38, { tz: -0.2, ty: 0.03, x: 3 }, G(0.15, -0.12, 0.01, -6), G(-0.15, 0.14), { ...T(12, 0, 0, 30), ...A(2, 2, 58, 58, 62) }),
  K(0.48, { tz: -0.03, ty: 0.04, x: 2 }, G(0.15, -0.12, 0.04, -20), G(-0.15, 0.14, 0.01, -6), { ...T(6, 0, 0, 24), ...A(-14, -14, 60, 60, 56) }, true),
  K(0.62, { tz: 0.03, ty: 0.05 }, G(0.15, -0.12, 0.07, -30), G(-0.15, 0.14, 0.04, -20), { ...T(2, 0, 0, 30), ...A(-20, -20, 54, 54, 48) }),
  K(0.86, { tz: -0.15, ty: 0.02 }, G(0.13, -0.06), G(-0.13, 0.1), { ...T(-12, 0, 0, 28), ...A(16, 16, 34, 34, 44) }), fim(1.15)] };
// ------------------------------------------------------------------ ataques com o pé
// saque: bola no montinho de areia, passada curta e batida com a parte de dentro do pé, corpo para trás para subir
const saque = { name: "ft_saque", label: "Saque de chapa", duration: 1.9, desc: "Bola no montinho de areia. Duas passadas, pé de apoio ao lado da bola e batida com a parte de dentro do pé.", toque: { t: 0.86, ponto: "chapa", chao: true }, keys: [
  K(0, { tz: -0.03 }, G(0.13, -0.02), G(-0.13, 0.03), { ...T(-4, 0, 0, -8), ...A(4, 4, 12, 12, 16) }),
  K(0.3, { tz: -0.05, ty: 0.12 }, G(0.13, 0.0, 0.03, -24), G(-0.13, 0.32, 0.03, 8), { ...T(-8, 0, 0, -10), ...A(20, -14, 18, 22, 34) }),
  K(0.52, { tz: -0.09, ty: 0.56 }, G(0.12, 0.78, 0.02, 8), G(-0.13, 0.36, 0.06, -34), { ...T(-10, 0, 0, -14), ...A(-20, 24, 26, 34, 34) }),
  K(0.7, { tz: -0.13, ty: 0.98, z: -16 }, P(-42, 10, 0.86, 30, { coxa: -30 }), G(-0.13, 1.24, 0.01, 8, { z: -14 }), { ...T(4, -4, -14, -16), ...A(-34, 50, 48, 70, 30) }),
  K(0.86, { tz: -0.12, ty: 1.14, x: 10, z: 2 }, P(24, -2, 0.97, 4, { coxa: -58, z: -58, y: 12 }), G(-0.13, 1.26, 0, 0, { z: -10 }), { ...T(6, -6, 8, -22), ...A(-40, 34, 58, 72, 26) }, true),
  K(1.02, { tz: -0.05, ty: 1.22, x: 14, z: 16 }, P(62, -10, 0.95, 4, { coxa: -46, z: -40, y: 10 }), G(-0.13, 1.26, 0.02, -8), { ...T(4, -6, 18, 0), ...A(-34, 10, 60, 62, 26) }),
  K(1.3, { tz: -0.1, ty: 1.42 }, G(0.1, 1.66, 0.03, 8), G(-0.13, 1.28, 0.03, -20), { ...T(-12, 0, 4, 12), ...A(-4, 26, 34, 34, 34) }), fim(1.9, 1.56)] };
// letra: a bola desce do lado de fora da perna de apoio; a outra passa por trás dela com o joelho dobrado, a parte de dentro
// do pé vira para cima na altura do joelho e levanta a bola, com o tronco inclinado para longe
const TRAS = (f, s2, e, y, z) => P(f, s2, e, 0, { jo: -96, px: -6, y, z });
const letra = { name: "ft_letra", label: "Letra", duration: 1.3, desc: "A perna passa por trás da de apoio com o joelho dobrado e a parte de dentro do pé pega a bola do outro lado, na altura do joelho.", toque: { t: 0.5, ponto: "chapa" }, keys: [ini,
  K(0.18, { tz: -0.12, tx: -0.04, y: 2 }, G(0.09, -0.12, 0.04, -26), G(-0.1, 0.08), { ...T(-10, 2, 6, -4, 20), ...A(10, 20, 40, 52, 34) }),
  K(0.34, { tz: -0.17, tx: 0.0, y: 5, z: -4 }, P(-24, -14, 0.8, 26, { jo: -60 }), G(-0.09, 0.08), { ...T(-12, 8, 8, -10, 30), ...A(-6, 24, 58, 74, 30) }),
  K(0.5, { tz: -0.09, tx: 0.05, y: 9, z: -8 }, TRAS(-17, -50, 0.82, 76, 22), G(-0.09, 0.08, 0.01, -4), { ...T(-10, 14, 6, -14, 36), ...A(-24, 30, 78, 92, 26) }, true),
  K(0.63, { tz: -0.02, tx: 0.06, y: 11, z: -10 }, TRAS(-16, -60, 0.8, 84, 22), G(-0.09, 0.08, 0.05, -26), { ...T(-4, 14, 4, 6, 34), ...A(-26, 24, 80, 94, 26) }),
  K(0.8, { tz: -0.12, tx: 0.02, y: 4, z: -3 }, P(-22, -16, 0.84, 22, { jo: -50 }), G(-0.09, 0.08), { ...T(-12, 6, 2, 18, 16), ...A(6, 24, 52, 58, 34) }),
  K(1.02, { tz: -0.17, tx: 0.0 }, G(0.12, -0.03, 0.01, -4), G(-0.1, 0.07), { ...T(-18, 0, 0, 24), ...A(24, 26, 28, 28, 42) }), fim(1.3)] };
// corrida e impulsão numa perna só (esquerda), joelho direito sobe
const CORRE = [ini,
  K(0.15, { tz: -0.12, ty: 0.3 }, G(0.1, 0.54, 0.02, 8), G(-0.1, 0.0, 0.08, -40), { ...T(-14, 0, 0, 14), ...A(-20, 36, 18, 18, 64) }),
  K(0.32, { tz: -0.13, ty: 0.86 }, G(0.1, 0.6, 0.12, -48), G(-0.1, 1.16, 0.02, 8), { ...T(-10, 0, 0, 12), ...A(34, -24, 20, 20, 60) }),
  K(0.5, { tz: -0.15, ty: 1.5 }, G(0.1, 1.72, 0.02, 10), G(-0.1, 1.24, 0.12, -48), { ...T(-6, 0, 0, 12), ...A(-34, -14, 28, 28, 50) }),
  K(0.68, { tz: -0.26, ty: 2.06, x: 6 }, G(0.1, 1.86, 0.14, -50), G(-0.09, 2.36, 0.01, 6), { ...T(-4, 0, 0, 16), ...A(-46, -46, 30, 30, 36) })];
// shark: joelho direito e braços sobem juntos, o tronco deita para trás e a sola passa por cima da rede empurrando a bola para baixo
const shark = { name: "ft_shark", label: "Shark attack", duration: 2.75, takeoff: 0.8, desc: "Corrida curta, impulsão numa perna, braços e joelho sobem, o corpo deita no ar e a sola do pé empurra a bola por cima da rede. Cai na mão e no quadril.", toque: { t: 1.0, ponto: "sola" }, keys: [...CORRE,
  K(0.8, { tz: 0.06, ty: 2.36, x: 14 }, P(76, 3, 0.72, 24), P(0, 3, 0.97, 32), { ...T(6, 0, 0, 10), ...A(96, 96, 34, 34, 34) }),
  K(0.91, { tz: 0.48, ty: 2.52, x: 34 }, P(100, 2, 0.84, 46), P(2, 4, 0.9, 34), { ...T(4, 0, 0, -10), ...A(70, 78, 64, 60, 30) }),
  K(1.0, { tz: 0.68, ty: 2.6, x: 50 }, P(104, 0, 0.98, 74), P(26, 6, 0.72, 34), { ...T(-4, 0, 0, -26), ...A(10, 22, 82, 78, 24) }, true),
  K(1.12, { tz: 0.58, ty: 2.68, x: 52 }, P(88, 0, 0.97, 84), P(44, 8, 0.7, 30), { ...T(-10, 0, 0, -26), ...A(-30, -20, 70, 72, 22) }),
  K(1.28, { tz: 0.04, ty: 2.76, x: 44 }, P(66, 2, 0.94, 40), P(30, 10, 0.86, 16), { ...T(-14, 0, 0, -10), ...A(-56, -44, 40, 48, 16) }),
  K(1.42, { tz: SENTA + 0.1, ty: 2.84, x: 34, y: 8 }, P(62, 4, 0.92, 20), P(54, 14, 0.76, 10), { ...T(-16, 8, 0, 2), ...A(-58, -38, 34, 48, 12) }),
  K(1.6, { tz: SENTA, ty: 2.94, x: 30, y: 18 }, P(64, 4, 0.9, 14), P(60, 22, 0.68, 4), { ...T(-18, 10, -8, 10), ...A(-50, -10, 40, 50, 14) }, true),
  K(1.88, { tz: SENTA + 0.02, ty: 3.0, x: 10, y: 8 }, P(66, 6, 0.72, 6), P(66, 20, 0.6, 2), { ...T(-26, 4, 0, 14), ...A(-22, 10, 36, 40, 20) }),
  K(2.16, { tz: -0.58, ty: 3.08, x: -8 }, G(0.14, 3.24), G(-0.17, 3.12), { ...T(-42, 0, 0, 32), ...A(36, 36, 16, 16, 36) }),
  K(2.42, { tz: -0.3, ty: 3.12 }, G(0.13, 3.2), G(-0.15, 3.12), { ...T(-34, 0, 0, 30), ...A(34, 34, 16, 16, 44) }), fim(2.75, 3.14)] };
// voo da águia: vira de costas para a rede no salto, deita no ar, a perna passa por cima e bate; a mão chega antes no chão e o corpo rola
const aguia = { name: "ft_aguia", label: "Voo da águia", duration: 3.0, takeoff: 0.8, desc: "Salta girando de costas para a rede, deita o corpo no ar e chicoteia a perna por cima da cabeça. Uma mão toca a areia primeiro e o corpo rola de lado.", toque: { t: 1.08, ponto: "peitoPe" }, keys: [...CORRE,
  K(0.8, { tz: 0.04, ty: 2.34, x: 8, z: 74 }, P(-14, 6, 0.86, 30), P(2, 4, 0.97, 32), { ...T(2, 0, 20, 14), ...A(84, 104, 44, 40, 34) }),
  K(0.91, { tz: 0.32, ty: 2.42, x: 36, z: 138 }, P(14, 6, 0.74, 34), P(58, 4, 0.8, 28), { ...T(8, 0, 12, 12), ...A(70, 96, 74, 64, 24) }),
  K(1.0, { tz: 0.54, ty: 2.46, x: 68, z: 166 }, P(52, 4, 0.74, 36), P(76, 4, 0.82, 24), { ...T(4, 0, 0, -6), ...A(48, 74, 86, 78, 18) }),
  K(1.08, { tz: 0.62, ty: 2.48, x: 94, z: 176 }, P(94, 0, 0.98, 30), P(42, 6, 0.8, 24), { ...T(-4, 0, 0, -18), ...A(34, 64, 88, 82, 16) }, true),
  K(1.18, { tz: 0.44, ty: 2.5, x: 108, y: -12, z: 180 }, P(104, 2, 0.96, 34), P(20, 10, 0.9, 24), { ...T(-6, -4, 0, -10), ...A(20, 116, 72, 60, 14) }),
  K(1.33, { tz: -0.06, ty: 2.5, x: 112, y: -34, z: 184 }, P(74, 12, 0.93, 34), P(24, 26, 0.94, 24), { ...T(-8, -10, 0, 6), ...A(20, 128, 60, 48, 12) }),
  K(1.5, { tz: -0.62, ty: 2.5, x: 96, y: -58, z: 184 }, P(58, 14, 0.86, 28), P(48, 18, 0.84, 20), { ...T(-14, -6, 0, 24), ...A(34, 92, 40, 54, 26) }),
  K(1.72, { tz: SENTA + 0.03, tx: 0.16, ty: 2.5, x: 62, y: -76, z: 184 }, P(66, 8, 0.7, 16), P(62, 10, 0.68, 10), { ...T(-24, 0, 0, 24), ...A(52, 60, 30, 40, 44) }, true),
  K(2.02, { tz: SENTA + 0.1, tx: 0.24, ty: 2.5, x: 6, y: -34, z: 206 }, P(70, 6, 0.6, 6), P(64, 10, 0.6, 2), { ...T(-32, 8, 0, 24), ...A(44, 30, 30, 54, 34) }),
  // levanta já se virando para a rede de novo
  K(2.34, { tz: -0.56, tx: 0.24, ty: 2.46, x: -10, z: 280 }, G(0.26, 2.32), G(0.22, 2.58), { ...T(-36, 0, 0, 32), ...A(40, 40, 18, 18, 40) }),
  K(2.64, { tz: -0.3, tx: 0.24, ty: 2.45, z: 335 }, G(0.35, 2.38), G(0.13, 2.5), { ...T(-32, 0, 0, 28), ...A(34, 34, 14, 14, 46) }),
  { t: 3.0, pose: merge(PRONTO(2.45, 0.24), { root: { z: 360 } }) }] };

// ------------------------------------------------------------------ altinha
const calcanhar = { name: "al_calcanhar", label: "Calcanhar", duration: 1.2, desc: "Deixa a bola passar e sobe o calcanhar por trás do corpo.", toque: { t: 0.46, ponto: "calcanhar" }, keys: [ini,
  K(0.22, { tz: -0.12, ty: 0.12 }, P(10, 4, 0.94, 0), G(-0.1, 0.2), { ...T(-12, 0, -6, -4, -14), ...A(16, 10, 40, 46, 40) }),
  K(0.46, { tz: -0.1, ty: 0.18, x: -8 }, P(-40, 4, 0.76, 0), G(-0.09, 0.2), { ...T(-18, 4, -16, -6, -44), ...A(34, 26, 62, 66, 34) }, true),
  K(0.6, { tz: -0.05, ty: 0.19, x: -12 }, P(-54, 4, 0.7, -8), G(-0.09, 0.2, 0.03, -14), { ...T(-18, 4, -16, 6, -36), ...A(38, 32, 66, 70, 32) }),
  K(0.88, { tz: -0.14, ty: 0.16 }, G(0.12, 0.08, 0.04, -14), G(-0.1, 0.2), { ...T(-16, 0, -2, 20, -8), ...A(24, 24, 36, 38, 40) }), fim(1.2, 0.14)] };
// dormir no peito: o tronco vira uma mesa; joelhos bem dobrados, quadril à frente, braços abertos
const MESA = (t, tz, x, s, h, a, flat) => K(t, { tz, ty: 0.06, x }, G(0.2, -0.2, 0.02, -14), G(-0.2, 0.2), { ...T(s, 0, 0, h), ...A(-24 + a, -24 + a, 80, 80, 44) }, flat);
const dormePeito = { name: "al_dorme_peito", label: "Dormir no peito", duration: 2.5, desc: "Amortece descendo com a bola, o peito vira uma mesa e a bola para. Depois as pernas empurram e ela sobe de novo.", toque: { de: 0.5, t: 1.72, ponto: "peitoAlto" }, keys: [ini,
  K(0.26, { tz: -0.12, ty: 0.02, x: 6 }, G(0.18, -0.16), G(-0.18, 0.18), { ...T(14, 0, 0, 14), ...A(-6, -6, 66, 66, 54) }),
  MESA(0.5, -0.18, 26, 34, -14, 0), MESA(0.74, -0.38, 34, 42, -20, 6, true), MESA(1.1, -0.36, 33, 41, -18, -4), MESA(1.48, -0.42, 34, 42, -20, 8, true), MESA(1.72, -0.2, 26, 34, -10, -8),
  K(1.88, { tz: -0.02, ty: 0.05, x: 10 }, G(0.18, -0.18, 0.05, -24), G(-0.18, 0.18, 0.01, -8), { ...T(18, 0, 0, 14), ...A(-32, -32, 70, 70, 42) }),
  K(2.14, { tz: -0.14, ty: 0.02 }, G(0.14, -0.08), G(-0.14, 0.12), { ...T(-8, 0, 0, 24), ...A(14, 14, 36, 36, 44) }), fim(2.5)] };
// dormir no pé: o pé desce junto com a bola e a prende entre o peito do pé e a canela; depois lança
const dormePe = { name: "al_dorme_pe", label: "Dormir no pé e lançar", duration: 2.4, desc: "O pé sobe para buscar a bola e desce na mesma velocidade; a ponta puxada para a canela prende a bola. Depois a perna lança.", toque: { de: 0.42, t: 1.66, ponto: "dobra" }, keys: [ini,
  K(0.24, { tz: -0.1, tx: -0.08 }, P(44, 2, 0.86, -8), G(-0.09, 0.05), { ...T(-8, 0, 0, -8), ...A(4, 14, 58, 62, 34) }),
  K(0.42, { tz: -0.08, tx: -0.1, x: 3 }, P(60, 2, 0.88, -14), G(-0.09, 0.05), { ...T(-10, -4, 0, -14), ...A(-8, 18, 70, 74, 28) }),
  K(0.68, { tz: -0.15, tx: -0.1, x: 2 }, P(32, 2, 0.9, -24), G(-0.09, 0.05), { ...T(-16, -4, 0, -20), ...A(0, 24, 74, 78, 26) }, true),
  K(1.02, { tz: -0.13, tx: -0.1, x: 2 }, P(36, 4, 0.88, -24), G(-0.09, 0.05), { ...T(-15, -5, 4, -20), ...A(6, 14, 78, 72, 26) }),
  K(1.4, { tz: -0.17, tx: -0.1, x: 0 }, P(26, 2, 0.9, -24), G(-0.09, 0.05), { ...T(-18, -4, 0, -20), ...A(12, 22, 72, 76, 28) }, true),
  K(1.66, { tz: -0.05, tx: -0.1, x: 5 }, P(66, 2, 0.9, -6), G(-0.09, 0.05, 0.02, -8), { ...T(-6, -4, 0, -4), ...A(-18, 8, 72, 74, 26) }),
  K(1.8, { tz: -0.03, tx: -0.09, x: 6 }, P(74, 2, 0.9, 14), G(-0.09, 0.05, 0.03, -12), { ...T(0, -4, 0, 16), ...A(-20, 6, 66, 68, 28) }),
  K(2.08, { tz: -0.13, tx: -0.03 }, G(0.12, 0.1, 0.05, 4), G(-0.1, 0.05), { ...T(-14, 0, 0, 22), ...A(18, 22, 34, 36, 40) }), fim(2.4)] };
// entre as coxas: os joelhos recebem abertos e fecham na bola, o corpo desce para amortecer; salto curto virando de costas
// com a bola presa, a perna direita sobe para trás como alavanca e joga a bola; o corpo termina a volta
const VIRA = (t, z, tz, w, h, rest, flat, x = 0) => { const c = Math.cos(z * D), n = Math.sin(z * D), p = (k) => G(k * w * c, k * w * n, h, h > 0.02 ? -26 : 0); return K(t, { tz, z, x }, { ...p(1), coxa: -8 }, { ...p(-1), coxa: 8 }, rest, flat); };
const entreCoxas = { name: "al_entre_coxas", label: "Prende entre as coxas e vira", duration: 2.5, desc: "Prende a bola entre as coxas, amortece descendo, salta virando de costas com ela presa e sobe a perna para trás, como uma alavanca, jogando a bola nesse movimento. Depois completa a volta.", toque: { de: 0.46, t: 1.5, ponto: "entre" }, keys: [ini,
  VIRA(0.24, 0, -0.12, 0.24, 0, { ...T(-14, 0, 0, -18), ...A(14, 14, 50, 50, 40) }),
  VIRA(0.46, 0, -0.17, 0.195, 0, { ...T(-24, 0, 0, -26), ...A(10, 10, 62, 62, 34) }),
  VIRA(0.68, 0, -0.30, 0.17, 0, { ...T(-32, 0, 0, -18), ...A(24, 24, 58, 58, 34) }, true),
  VIRA(0.86, -8, -0.28, 0.17, 0, { ...T(-28, 0, -14, -6), ...A(4, 34, 54, 54, 40) }),
  VIRA(1.0, 48, -0.05, 0.19, 0.12, { ...T(-16, 0, 16, 0), ...A(26, 10, 62, 62, 44) }),
  VIRA(1.14, 140, -0.03, 0.2, 0.13, { ...T(-14, 0, 14, 0), ...A(24, 14, 56, 56, 44) }),
  VIRA(1.26, 180, -0.25, 0.18, 0, { ...T(-26, 0, 0, 0), ...A(-10, -10, 44, 44, 34) }, true),
  // alavanca: de costas, apoia na esquerda, inclina o tronco e a coxa direita sobe para trás levando a bola, que sai para trás e para cima
  K(1.36, { tz: -0.2, tx: 0.05, z: 180, x: -6 }, P(-8, 13, 0.9, 20), G(0.18, 0.02), { ...T(-26, 0, 0, 0), ...A(20, 20, 50, 50, 38) }),
  K(1.5, { tz: -0.11, tx: 0.08, z: 180, x: -26 }, P(-34, 5, 0.88, 34), G(0.18, 0.03, 0.01, -4), { ...T(-20, 0, 0, 10), ...A(44, 34, 60, 62, 34) }),
  K(1.61, { tz: -0.07, tx: 0.08, z: 182, x: -36 }, P(-48, 3, 0.84, 36), G(0.18, 0.03, 0.03, -14), { ...T(-14, 0, 14, 20), ...A(60, 44, 66, 68, 30) }),
  VIRA(1.8, 236, -0.06, 0.2, 0.01, { ...T(-14, 0, 14, 26), ...A(30, 30, 50, 50, 38) }),
  VIRA(2.0, 310, -0.15, 0.15, 0.03, { ...T(-18, 0, 10, 24), ...A(24, 24, 36, 36, 42) }),
  VIRA(2.2, 356, -0.2, 0.14, 0, { ...T(-28, 0, 0, 26), ...A(30, 30, 20, 20, 46) }),
  { t: 2.5, pose: merge(PRONTO(), { root: { z: 360 } }) }] };
// eclipse: cola a bola de lado no pé, a perna de apoio salta por cima dela e o pé devolve para o alto
const eclipse = { name: "al_eclipse", label: "Eclipse", duration: 1.75, takeoff: 0.66, desc: "Cola a bola na lateral do pé, pula com a perna de apoio passando por cima da bola e lança por trás da outra perna.", toque: { de: 0.42, t: 0.98, ponto: "chapa" }, keys: [ini,
  K(0.22, { tz: -0.12, tx: -0.08 }, P(30, 6, 0.86, 6, { coxa: -34, z: -26, y: 22 }), G(-0.09, 0.05), { ...T(-12, -2, 0, -14), ...A(2, 20, 54, 60, 34) }),
  K(0.42, { tz: -0.13, tx: -0.1, z: 6 }, P(44, 0, 0.8, 4, { coxa: -58, z: -44, y: 56 }), G(-0.09, 0.05), { ...T(-18, -4, 6, -20), ...A(-8, 34, 70, 78, 28) }),
  K(0.56, { tz: -0.25, tx: -0.08, z: 16 }, P(32, -6, 0.8, 4, { coxa: -56, z: -42, y: 56 }), G(-0.08, 0.06), { ...T(-26, -4, 12, -20), ...A(-16, -6, 66, 72, 34) }),
  // a perna esquerda passa por cima da bola, que continua colada no pé direito
  K(0.7, { tz: 0.06, tx: 0.0, z: 32 }, P(18, -8, 0.88, 6, { coxa: -48, z: -36, y: 50 }), P(74, -6, 0.68, 24), { ...T(-22, 0, 14, -22), ...A(30, 60, 72, 74, 34) }),
  K(0.84, { tz: 0.17, tx: 0.06, z: 52 }, P(-10, -10, 0.86, 8, { coxa: -40, z: -30, y: 44 }), P(56, -22, 0.84, 20), { ...T(-24, 6, 18, -18, -16), ...A(10, 62, 82, 84, 28) }),
  K(0.98, { tz: 0.06, tx: 0.1, z: 64 }, P(-38, -8, 0.82, 10, { coxa: -36, z: -26, y: 40 }), P(12, -12, 0.95, 16), { ...T(-22, 10, 16, -6, -34), ...A(-10, 46, 84, 82, 26) }),
  K(1.12, { tz: -0.12, tx: 0.12, z: 58 }, P(-52, -2, 0.76, 14, { coxa: -26, z: -18, y: 24 }), G(-0.02, 0.06, 0.01, 2, { z: 50 }), { ...T(-24, 8, 8, 14, -26), ...A(4, 34, 72, 74, 30) }),
  K(1.38, { tz: -0.2, tx: 0.06, z: 24 }, G(0.13, -0.04, 0.03, -10), G(-0.07, 0.06, 0, 0, { z: 20 }), { ...T(-24, 0, 2, 26, -8), ...A(24, 28, 40, 42, 40) }), fim(1.75)] };
// voleio: o corpo deita de lado sobre a perna de apoio, o joelho arma aberto na altura do quadril e a perna chicoteia de fora para dentro, por cima da bola
const voleio = { name: "ft_voleio", label: "Voleio", duration: 1.5, desc: "Deita o tronco para o lado do pé de apoio, abre a perna com o joelho dobrado e chicoteia: o peito do pé passa por cima e a bola desce com tudo.", toque: { t: 0.52, ponto: "dobra" }, keys: [ini,
  K(0.2, { tz: -0.14, ty: 0.04, z: -14 }, G(0.18, -0.1, 0.02, -20), G(-0.14, 0.12), { ...T(-6, -4, -14, 14), ...A(20, 30, 44, 50, 40) }),
  K(0.38, { tz: -0.1, ty: 0.1, tx: -0.03, y: -34, z: -34 }, P(18, 62, 0.62, 34, { coxa: 0 }), G(-0.13, 0.16, 0, 0, { z: 24 }), { ...T(4, -12, -20, 4, 18), ...A(-20, 54, 76, 66, 34) }),
  K(0.52, { tz: -0.04, ty: 0.14, tx: -0.04, y: -44, z: 4 }, P(62, 48, 0.96, 38, { coxa: 0 }), G(-0.13, 0.17, 0.01, -8, { z: 40 }), { ...T(-6, -12, 16, -6, 6), ...A(-46, 20, 72, 78, 24) }, true),
  K(0.66, { tz: -0.05, ty: 0.18, tx: -0.02, y: -36, z: 38 }, P(78, 22, 0.92, 34, { coxa: 0 }), G(-0.13, 0.18, 0.02, -16, { z: 54 }), { ...T(-16, -6, 22, -4, -20), ...A(-50, -10, 60, 64, 22) }),
  K(0.92, { tz: -0.14, ty: 0.22, y: -8, z: 30 }, G(0.1, 0.5, 0.02, 6, { z: 30 }), G(-0.13, 0.17, 0.02, -14, { z: 36 }), { ...T(-18, 0, 4, 10), ...A(-8, 14, 36, 38, 30) }),
  K(1.2, { tz: -0.08, ty: 0.24, z: 8 }, G(0.12, 0.34), G(-0.12, 0.2), { ...T(-12, 0, 0, 12), ...A(16, 16, 22, 22, 36) }), fim(1.5, 0.26)] };
// escorpião: olhos na bola, tronco mergulha para a frente, a perna sobe por trás e a parte da frente da sola bate por cima das costas
const escorpiao = { name: "al_escorpiao", label: "Escorpião", duration: 1.7, takeoff: 0.42, desc: "A bola passa por cima da cabeça; o tronco mergulha para a frente e a perna sobe por trás das costas para buscá-la.", toque: { t: 0.68, ponto: "pontaSola" }, keys: [ini,
  K(0.2, { tz: -0.15, ty: 0.1 }, G(0.11, -0.04, 0.03, -20), G(-0.1, 0.26, 0.01, 6), { ...T(4, 0, 0, 34), ...A(20, 20, 44, 44, 50) }),
  K(0.38, { tz: -0.2, ty: 0.28, x: -16 }, P(-26, 4, 0.92, 26), G(-0.09, 0.3), { ...T(-18, 0, 0, 20), ...A(-16, -10, 62, 62, 34) }),
  K(0.54, { tz: 0.0, ty: 0.4, x: -46 }, P(-56, 2, 0.8, 34), P(6, 4, 0.92, 30), { ...T(-14, 0, 0, 22), ...A(20, 28, 82, 82, 22) }),
  K(0.68, { tz: 0.1, ty: 0.46, x: -72 }, P(-66, 0, 0.76, 30), P(38, 4, 0.86, 24), { ...T(12, 0, 0, 26), ...A(34, 40, 88, 88, 20) }, true),
  K(0.82, { tz: 0.0, ty: 0.52, x: -58 }, P(-54, 0, 0.84, 34), P(48, 4, 0.9, 10), { ...T(-4, 0, 0, 24), ...A(24, 30, 80, 80, 24) }),
  K(0.98, { tz: -0.24, ty: 0.58, x: -28 }, P(-30, 2, 0.88, 26), G(-0.09, 0.74), { ...T(-22, 0, 0, 26), ...A(6, 14, 60, 60, 30) }),
  K(1.24, { tz: -0.24, ty: 0.68, x: -6 }, G(0.13, 0.62, 0.03, -10), G(-0.11, 0.76), { ...T(-26, 0, 0, 28), ...A(24, 24, 38, 38, 38) }), fim(1.7, 0.7)] };
// bicicleta: impulsão, tesoura das pernas, contato acima da cabeça e queda apoiando os braços
const bicicleta = { name: "al_bicicleta", label: "Bicicleta", duration: 2.6, takeoff: 0.4, desc: "Uma perna sobe para puxar o corpo, o tronco deita e a outra passa em tesoura para bater acima da cabeça. Os braços chegam antes na areia.", toque: { t: 0.7, ponto: "peitoPe" }, keys: [ini,
  K(0.22, { tz: -0.28, ty: -0.04 }, G(0.13, -0.08), G(-0.13, 0.08), { ...T(-14, 0, 0, 40), ...A(-34, -34, 26, 26, 40) }),
  K(0.38, { tz: -0.02, ty: -0.12, x: 14 }, G(0.11, -0.12, 0.06, -30), P(48, 3, 0.74, 24), { ...T(8, 0, 0, 24), ...A(74, 74, 46, 46, 34) }),
  K(0.5, { tz: 0.3, ty: -0.2, x: 46 }, P(6, 3, 0.8, 34), P(80, 3, 0.9, 24), { ...T(8, 0, 0, 6), ...A(56, 56, 72, 72, 22) }),
  K(0.6, { tz: 0.44, ty: -0.26, x: 74 }, P(50, 2, 0.74, 36), P(78, 3, 0.94, 22), { ...T(2, 0, 0, -10), ...A(30, 30, 84, 84, 18) }),
  K(0.7, { tz: 0.46, ty: -0.3, x: 92 }, P(96, 0, 0.98, 32), P(34, 4, 0.8, 24), { ...T(-6, 0, 0, -22), ...A(4, 4, 80, 80, 16) }, true),
  K(0.82, { tz: 0.28, ty: -0.36, x: 94 }, P(98, 0, 0.95, 34), P(20, 6, 0.88, 22), { ...T(-12, 0, 0, -20), ...A(-26, -26, 62, 62, 14) }),
  K(0.98, { tz: -0.36, ty: -0.42, x: 84 }, P(68, 3, 0.9, 30), P(34, 6, 0.86, 18), { ...T(-22, 0, 0, -26), ...A(-40, -40, 48, 48, 18) }),
  K(1.12, { tz: SENTA + 0.02, ty: -0.46, x: 78 }, P(56, 5, 0.84, 24), P(46, 8, 0.8, 16), { ...T(-24, 0, 0, -28), ...A(-24, -24, 56, 56, 16) }),
  K(1.36, { tz: SENTA + 0.02, ty: -0.46, x: 70 }, P(58, 6, 0.74, 14), P(56, 8, 0.7, 10), { ...T(-22, 0, 0, -20), ...A(-10, -10, 52, 52, 20) }, true),
  K(1.68, { tz: SENTA + 0.02, ty: -0.42, x: 26 }, P(66, 6, 0.64, 6), P(66, 10, 0.6, 4), { ...T(-34, 0, 0, 6), ...A(-34, -34, 32, 32, 20) }),
  K(1.98, { tz: -0.6, ty: -0.28, x: -8 }, G(0.14, -0.12), G(-0.16, -0.2), { ...T(-42, 0, 0, 32), ...A(36, 36, 16, 16, 36) }),
  K(2.26, { tz: -0.3, ty: -0.22 }, G(0.13, -0.16), G(-0.14, -0.16), { ...T(-34, 0, 0, 30), ...A(34, 34, 16, 16, 44) }), fim(2.6, -0.2)] };
// cambalhota: salta girando para a frente e os calcanhares buscam a bola no alto da volta
const cambalhota = { name: "al_cambalhota", label: "Cambalhota", duration: 2.3, takeoff: 0.44, desc: "Dois passos, salto girando para a frente e o calcanhar bate na bola no alto da volta. Rola na areia e já levanta de pé.", toque: { t: 0.8, ponto: "calcanhar" }, keys: [ini,
  K(0.18, { tz: -0.13, ty: 0.26 }, G(0.1, 0.44, 0.02, 8), G(-0.1, -0.02, 0.06, -36), { ...T(-12, 0, 0, 18), ...A(40, 40, 24, 24, 50) }),
  K(0.34, { tz: -0.24, ty: 0.56, x: -8 }, G(0.11, 0.56), G(-0.11, 0.62), { ...T(-22, 0, 0, 14), ...A(96, 96, 30, 30, 40) }),
  K(0.46, { tz: 0.04, ty: 0.74, x: -40 }, G(0.11, 0.58, 0.07, -34), G(-0.11, 0.62, 0.07, -34), { ...T(-34, 0, 0, -20), ...A(84, 84, 30, 30, 60) }),
  K(0.58, { tz: 0.34, ty: 0.92, x: -96 }, P(4, 4, 0.8, 20), P(12, 4, 0.72, 20), { ...T(-46, 0, 0, -40), ...A(60, 60, 34, 34, 76) }),
  K(0.7, { tz: 0.42, ty: 1.08, x: -148 }, P(6, 3, 0.88, 6), P(44, 4, 0.66, 20), { ...T(-44, 0, 0, -44), ...A(58, 58, 34, 34, 80) }),
  K(0.8, { tz: 0.34, ty: 1.2, x: -188 }, P(-2, 2, 0.98, -6), P(58, 4, 0.64, 20), { ...T(-40, 0, 0, -44), ...A(74, 74, 36, 36, 60) }, true),
  K(0.94, { tz: -0.06, ty: 1.36, x: -228 }, P(36, 3, 0.86, 6), P(64, 4, 0.66, 16), { ...T(-46, 0, 0, -44), ...A(92, 92, 34, 34, 50) }),
  K(1.08, { tz: -0.52, ty: 1.54, x: -262 }, P(66, 4, 0.7, 10), P(70, 5, 0.62, 12), { ...T(-48, 0, 0, -44), ...A(78, 78, 34, 34, 44) }),
  K(1.26, { tz: SENTA + 0.03, ty: 1.8, x: -304 }, P(76, 6, 0.58, 4), P(76, 7, 0.56, 4), { ...T(-46, 0, 0, -30), ...A(56, 56, 30, 30, 44) }),
  K(1.48, { tz: SENTA + 0.1, ty: 2.02, x: -350 }, G(0.13, 2.26, 0.01), G(-0.13, 2.28, 0.01), { ...T(-46, 0, 0, 6), ...A(52, 52, 22, 22, 34) }),
  K(1.72, { tz: -0.5, ty: 2.2, x: -372 }, G(0.13, 2.26), G(-0.13, 2.28), { ...T(-30, 0, 0, 34), ...A(44, 44, 18, 18, 34) }),
  K(1.98, { tz: -0.27, ty: 2.24, x: -362 }, G(0.12, 2.26), G(-0.12, 2.28), { ...T(-30, 0, 0, 28), ...A(34, 34, 16, 16, 44) }),
  { t: 2.3, pose: merge(PRONTO(2.26), { root: { x: -360 } }) }] };

// PASSO e CORRE começam com a direita no ar, então encaixam depois da passada que termina com a direita na frente
export default [pe, coxa, peito, ombro, cintura, comPassada(cabeca, 0.5, 0.98), comPassada(finta(1), 0.5, 0.98), comPassada(finta(-1), 0.5, 0.98), comPassada(pinga, 0.5, 0.98), cabecaLev, saque, letra, voleio, comPassada(shark, 0.5, 0.98), comPassada(aguia, 0.5, 0.98), calcanhar, dormePeito, dormePe, entreCoxas, eclipse, escorpiao, bicicleta, cambalhota];
