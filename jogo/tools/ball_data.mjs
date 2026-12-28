// Dados da bola para o jogo, tirados das chaves `ball` de cada animação (as mesmas do visualizador).
//
// Para cada animação com bola:
//   hit    momento em que a bola sai do corpo (a última chave no corpo com fly)      [s]
//   catch  momento em que a bola chega no corpo (início do "hold", ou = hit)         [s]
//   cp     ponto de contato no instante hit, em relação ao CJ                         [x direita, y frente, z]
//   out    velocidade de saída "natural" da animação (até a próxima chave)           [m/s, espaço do CJ]
//   own    true quando a bola começa na mão do jogador (saques e rituais)
//   path   (só own) posição da bola a cada 1/30 s de 0 até hit, em relação ao CJ
//   hold   rituais: a bola fica na mão a animação inteira (path cobre tudo, sem hit)
//
// "Em relação ao CJ": o jogo move o CJ junto com a raiz nas animações que deslocam (lockX/lockY),
// então nelas o ponto é medido a partir da raiz no mesmo instante; nas outras, a partir do início.
import { qmul, qrot, sampleTrack, BONE_ALIAS } from "./pose.js";

const G = 9.81;
const isBody = (k) => !!(k.bone || k.hands);
const add = (a, b) => a.map((v, i) => v + b[i]);

// posições de mundo (espaço do ped) de todos os ossos no instante t, a partir do baked (= o que o jogo toca)
function fk(skel, baked, t) {
  const n = skel.bones.length, world = new Array(n), pos = new Array(n);
  let root = null;
  skel.bones.forEach((b, i) => {
    const k = sampleTrack(baked.tracks[i].keys, t);
    const q = k.slice(1, 5);
    if (b.parent < 0) { world[i] = q; pos[i] = k.slice(5, 8); root = pos[i]; }
    else { world[i] = qmul(world[b.parent], q); pos[i] = add(pos[b.parent], qrot(world[b.parent], b.pos)); }
  });
  return { world, pos, root };
}

function keyPos(skel, baked, k, t, groundZ) {
  if (!isBody(k)) return [k.p[0], k.p[1], k.p[2] + groundZ];
  const f = fk(skel, baked, t);
  let w;
  if (k.hands) {
    const r = f.pos[skel.byId.get(BONE_ALIAS.rfinger).index], l = f.pos[skel.byId.get(BONE_ALIAS.lfinger).index];
    w = r.map((v, i) => (v + l[i]) / 2);
  } else {
    const i = skel.byId.get(BONE_ALIAS[k.bone]).index;
    w = add(f.pos[i], qrot(f.world[i], k.off || [0.1, 0, 0]));
  }
  return k.woff ? add(w, k.woff) : w;
}

// mesma lógica do visualizador (viewer.js, ballAt)
function ballAt(skel, baked, ks, t, groundZ) {
  let i = 0;
  while (i < ks.length - 2 && t > ks[i + 1].t) i++;
  const k0 = ks[i], k1 = ks[i + 1];
  if (k0.hold) return keyPos(skel, baked, k0, t, groundZ);
  const p0 = keyPos(skel, baked, k0, k0.t, groundZ), p1 = keyPos(skel, baked, k1, k1.t, groundZ);
  const h = k1.t - k0.t || 1e-6, s = Math.min(1, Math.max(0, (t - k0.t) / h));
  const p = p0.map((v, j) => v + (p1[j] - v) * s);
  if (k0.fly) {
    const tt = t - k0.t, vz = (p1[2] - p0[2] + 0.5 * G * h * h) / h;
    p[2] = p0[2] + vz * tt - 0.5 * G * tt * tt;
  }
  return p;
}

const r3 = (v) => v.map((x) => +x.toFixed(3));

// keys: chaves da bola já no tempo desta animação; move: o jogo desloca o CJ com a raiz
export function ballInfo(skel, baked, keys, duration, move, groundZ, holdAll = false) {
  if (!keys || keys.length < 2) return null;
  const root0 = fk(skel, baked, 0).root;
  const rel = (p, t) => {
    const r = move ? fk(skel, baked, t).root : root0;
    return [p[0] - r[0], p[1] - r[1], p[2]];
  };
  // rituais: a bola fica com o jogador a animação inteira (sem lançamento)
  if (holdAll) {
    const path = [];
    for (let t = 0; t <= duration + 1e-6; t += 1 / 30) path.push(r3(rel(ballAt(skel, baked, keys, Math.min(t, keys[keys.length - 1].t), groundZ), t)));
    return { own: true, hold: true, path };
  }
  let hi = -1;
  keys.forEach((k, i) => { if (isBody(k) && k.fly && i < keys.length - 1) hi = i; });
  if (hi < 0 || keys[hi].t > duration + 1e-6 || keys[hi].t < 0) return null;
  let ci = hi;
  while (ci > 0 && isBody(keys[ci - 1]) && keys[ci - 1].hold) ci--;
  const kh = keys[hi], kn = keys[hi + 1];
  const p0 = keyPos(skel, baked, kh, kh.t, groundZ), p1 = keyPos(skel, baked, kn, kn.t, groundZ);
  const h = kn.t - kh.t;
  const out = [(p1[0] - p0[0]) / h, (p1[1] - p0[1]) / h, (p1[2] - p0[2] + 0.5 * G * h * h) / h];
  const info = { hit: +kh.t.toFixed(3), catch: +keys[ci].t.toFixed(3), cp: r3(rel(p0, kh.t)), out: r3(out) };
  if (isBody(keys[0]) && keys[0].t <= 0) {
    info.own = true;
    info.path = [];
    for (let t = 0; t < kh.t - 1e-6; t += 1 / 30) info.path.push(r3(rel(ballAt(skel, baked, keys, t, groundZ), t)));
  }
  return info;
}

// altura do chão no espaço do ped: um pouco abaixo do osso mais baixo da pose base
export function groundOf(skel) {
  return Math.min(...skel.bones.map((b) => b.restPos[2])) - 0.03;
}
