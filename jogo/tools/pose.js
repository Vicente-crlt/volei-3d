// Núcleo de animação do mod de vôlei.
// Usado pelo visualizador (navegador) e pelo exportador de IFP (Node), para que
// o que você vê no navegador seja exatamente o que vai para o jogo.
//
// Convenções
// - Quaternions [x, y, z, w], mesma convenção do IFP do GTA SA (validada contra ped.ifp).
// - Espaço do personagem (ped) do GTA: X = direita, Y = frente, Z = cima.
// - As poses são escritas como rotações "anatômicas" em graus nos eixos do personagem,
//   relativas à pose base (IDLE_stance) e carregadas pelo osso pai:
//     x+  -> braço/coxa vai para a FRENTE (flexão); tronco/pescoço vai para TRÁS
//     y   -> rotação lateral (braço direito abre com y-, esquerdo com y+)
//     z   -> giro em torno do eixo vertical (z+ gira para a esquerda)

export const BONE_ALIAS = {
  root: 0, pelvis: 1, spine: 2, spine1: 3, neck: 4, head: 5,
  lbrow: 6, rbrow: 7, jaw: 8,
  rclav: 21, rupper: 22, rfore: 23, rhand: 24, rfinger: 25, rfinger1: 26,
  lclav: 31, lupper: 32, lfore: 33, lhand: 34, lfinger: 35, lfinger1: 36,
  lthigh: 41, lcalf: 42, lfoot: 43, ltoe: 44,
  rthigh: 51, rcalf: 52, rfoot: 53, rtoe: 54,
  belly: 201, rbreast: 301, lbreast: 302,
};

// ---------------------------------------------------------------- quaternions
export const qid = () => [0, 0, 0, 1];
export function qmul(a, b) {
  const [ax, ay, az, aw] = a, [bx, by, bz, bw] = b;
  return [
    aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz,
  ];
}
export const qconj = (q) => [-q[0], -q[1], -q[2], q[3]];
export function qnorm(q) {
  const l = Math.hypot(...q) || 1;
  return q.map((v) => v / l);
}
export function qaxis(ax, deg) {
  const h = (deg * Math.PI) / 360, s = Math.sin(h);
  return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(h)];
}
// x é aplicado primeiro, depois y, depois z (todos nos eixos do personagem)
export function qeuler(r) {
  if (!r) return qid();
  return qmul(qaxis([0, 0, 1], r.z || 0), qmul(qaxis([0, 1, 0], r.y || 0), qaxis([1, 0, 0], r.x || 0)));
}
export function qslerp(a, b, t) {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  let bb = b;
  if (d < 0) { d = -d; bb = b.map((v) => -v); }
  if (d > 0.9995) return qnorm(a.map((v, i) => v + (bb[i] - v) * t));
  const th = Math.acos(d), s = Math.sin(th);
  const wa = Math.sin((1 - t) * th) / s, wb = Math.sin(t * th) / s;
  return a.map((v, i) => v * wa + bb[i] * wb);
}

export function qrot(q, v) {
  const [x, y, z, w] = q;
  const ix = w * v[0] + y * v[2] - z * v[1], iy = w * v[1] + z * v[0] - x * v[2];
  const iz = w * v[2] + x * v[1] - y * v[0], iw = -x * v[0] - y * v[1] - z * v[2];
  return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x];
}
const vadd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vscale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vlen = (a) => Math.hypot(a[0], a[1], a[2]);
const vnorm = (a) => vscale(a, 1 / (vlen(a) || 1));
const vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// menor rotação que leva a direção a até b
function qbetween(a, b) {
  a = vnorm(a); b = vnorm(b);
  const d = vdot(a, b);
  if (d < -0.9999) { const ax = vnorm(Math.abs(a[0]) < 0.9 ? vcross(a, [1, 0, 0]) : vcross(a, [0, 1, 0])); return [...ax, 0]; }
  const c = vcross(a, b);
  return qnorm([c[0], c[1], c[2], 1 + d]);
}

// rotação que leva os eixos (a0, n0) para (a1, n1); n é ortogonalizado em relação a a
function qfromBases(a0, n0, a1, n1) {
  const ortho = (a, n) => { a = vnorm(a); n = vnorm(vsub(n, vscale(a, vdot(n, a)))); return [a, n, vcross(a, n)]; };
  const B0 = ortho(a0, n0), B1 = ortho(a1, n1);
  // R = B1 * B0^T (colunas = vetores das bases)
  const R = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) R[r][c] += B1[k][r] * B0[k][c];
  const tr = R[0][0] + R[1][1] + R[2][2];
  if (tr > 0) {
    const S = Math.sqrt(tr + 1) * 2;
    return qnorm([(R[2][1] - R[1][2]) / S, (R[0][2] - R[2][0]) / S, (R[1][0] - R[0][1]) / S, S / 4]);
  }
  const i = R[0][0] > R[1][1] ? (R[0][0] > R[2][2] ? 0 : 2) : (R[1][1] > R[2][2] ? 1 : 2);
  const j = (i + 1) % 3, k = (i + 2) % 3;
  const S = Math.sqrt(1 + R[i][i] - R[j][j] - R[k][k]) * 2;
  const q = [0, 0, 0, 0];
  q[i] = S / 4; q[j] = (R[j][i] + R[i][j]) / S; q[k] = (R[k][i] + R[i][k]) / S; q[3] = (R[k][j] - R[j][k]) / S;
  return qnorm(q);
}

// ---------------------------------------------------------------- esqueleto
export function makeSkeleton(json) {
  const bones = json.bones.map((b, i) => ({ ...b, index: i }));
  const byId = new Map(bones.map((b) => [b.id, b]));
  // rotação "de mundo" (espaço do ped) da pose base
  for (const b of bones) {
    b.restWorld = b.parent < 0 ? b.restQuat : qmul(bones[b.parent].restWorld, b.restQuat);
    b.restPos = b.parent < 0 ? json.rootRestPos.slice()
      : vadd(bones[b.parent].restPos, qrot(bones[b.parent].restWorld, b.pos));
  }
  return { bones, byId, rootRestPos: json.rootRestPos };
}

// pose = { alias: {x,y,z}, root: {x,y,z, tx,ty,tz}, lfootT/rfootT: {tx,ty,tz} } -> rotações locais (formato IFP)
// IK (cinemática inversa) de 2 ossos para pernas e braços.
// Pernas (sempre que ik = true): o tornozelo vai para (tornozelo da pose base + lfootT/rfootT),
//   com o pé paralelo ao chão (o pé só acompanha o giro do corpo e o próprio lfoot/rfoot).
// Braços (quando a pose tem rhandT/lhandT): o punho vai para (base do pescoço, entre os ombros, + {tx,ty,tz}),
//   misturado com a pose normal pelo peso w (0 = braço livre, 1 = punho exatamente no alvo).
//   px/py/pz opcionais: para onde o cotovelo aponta (no espaço do tronco).
const LIMBS = [
  { a: "lthigh", b: "lcalf", c: "lfoot", target: "lfootT", leg: true, pole: [0, 1, 0] },
  { a: "rthigh", b: "rcalf", c: "rfoot", target: "rfootT", leg: true, pole: [0, 1, 0] },
  { a: "lupper", b: "lfore", c: "lhand", target: "lhandT", leg: false, pole: [-1, -0.4, -0.8] },
  { a: "rupper", b: "rfore", c: "rhand", target: "rhandT", leg: false, pole: [1, -0.4, -0.8] },
];
export function solvePose(skel, pose, ik = false) {
  const n = skel.bones.length;
  const delta = new Array(n), world = new Array(n), local = new Array(n), pos = new Array(n);
  const r = pose.root || {};
  const rp = skel.rootRestPos;
  const rootPos = [rp[0] + (r.tx || 0), rp[1] + (r.ty || 0), rp[2] + (r.tz || 0)];
  const limbOf = {};
  for (const L of LIMBS) {
    const t = pose[L.target];
    const w = L.leg ? (ik ? 1 : 0) : Math.max(0, Math.min(1, (t && t.w) || 0));
    if (w <= 0) continue;
    const info = { ...L, w };
    limbOf[L.a] = info; limbOf[L.b] = info; limbOf[L.c] = info;
  }

  for (const b of skel.bones) {
    const off = pose[b.alias] ? qeuler(pose[b.alias]) : qid();
    const pi = b.parent;
    const parentDelta = pi < 0 ? qid() : delta[pi];
    pos[b.index] = pi < 0 ? rootPos : vadd(pos[pi], qrot(world[pi], b.pos));
    let d = qmul(parentDelta, off);
    const L = limbOf[b.alias];
    if (L) {
      const child = skel.bones.find((c) => c.parent === b.index);
      const cur = qrot(qmul(d, b.restWorld), child.pos); // direção do osso sem IK
      if (b.alias === L.a) {
        const mid = skel.byId.get(BONE_ALIAS[L.b]);
        const end = skel.byId.get(BONE_ALIAS[L.c]);
        const L1 = vlen(mid.pos), L2 = vlen(end.pos);
        const t = pose[L.target] || {};
        const base = L.leg ? end.restPos : pos[skel.byId.get(BONE_ALIAS.neck).index];
        const target = [base[0] + (t.tx || 0), base[1] + (t.ty || 0), base[2] + (t.tz || 0)];
        const H = pos[b.index];
        const toT = vsub(target, H);
        let dist = Math.min(vlen(toT), (L1 + L2) * 0.9995);
        dist = Math.max(dist, Math.abs(L1 - L2) + 1e-3);
        const u = vnorm(toT);
        let poleDir;
        if (L.leg) {
          // joelho para a frente do corpo (x/z da coxa ainda giram o joelho)
          poleDir = pose.corpo ? qrot(delta[0], qrot(qeuler(pose[L.a] || {}), [0, 1, 0])) : qrot(qeuler(pose[L.a] || {}), qrot(delta[0], [0, 1, 0]));   // corpo: a coxa é medida no corpo, que pode estar virado
        } else {
          const torso = delta[skel.byId.get(BONE_ALIAS.spine1).index];
          const pl = t.px !== undefined || t.py !== undefined || t.pz !== undefined
            ? [t.px || 0, t.py || 0, t.pz || 0] : L.pole;
          poleDir = qrot(torso, pl);
        }
        let v = vsub(poleDir, vscale(u, vdot(poleDir, u)));
        v = vlen(v) < 1e-4 ? [0, 1, 0] : vnorm(v);
        const ca = (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist);
        const ang = Math.acos(Math.max(-1, Math.min(1, ca)));
        const K = vadd(H, vadd(vscale(u, L1 * Math.cos(ang)), vscale(v, L1 * Math.sin(ang))));
        L.T = vadd(H, vscale(u, dist));
        const dIk = qmul(qbetween(cur, vsub(K, H)), d);
        d = L.w >= 1 ? dIk : qslerp(d, dIk, L.w);
      } else if (b.alias === L.b) {
        const dIk = qmul(qbetween(cur, vsub(L.T, pos[b.index])), d);
        d = L.w >= 1 ? dIk : qslerp(d, dIk, L.w);
      } else if (b.alias === L.c && L.leg) {
        d = qmul(delta[0], off); // pé acompanha só o giro do corpo inteiro: fica plano
      }
    }
    // mira absoluta (mãos): {aw, dx,dy,dz, nx,ny,nz} = para onde o osso aponta (eixo X local)
    // e para onde vira o lado Y local (palma da mão), no espaço do ped (não gira com o root: palma no chão = n para baixo)
    const pb = pose[b.alias];
    const a1 = pb ? [pb.dx || 0, pb.dy || 0, pb.dz || 0] : null;
    const n1 = pb ? [pb.nx || 0, pb.ny || 0, pb.nz || 0] : null;
    if (pb && pb.aw > 0 && vlen(a1) > 1e-3 && vlen(n1) > 1e-3) {
      const child = skel.bones.find((c) => c.parent === b.index);
      const a0 = qrot(b.restWorld, child ? vnorm(child.pos) : [1, 0, 0]);
      const n0 = qrot(b.restWorld, [0, 1, 0]);
      const dAim = qfromBases(a0, n0, a1, n1);
      d = pb.aw >= 1 ? dAim : qslerp(d, dAim, Math.min(1, pb.aw));
    }
    delta[b.index] = d;
    world[b.index] = qnorm(qmul(delta[b.index], b.restWorld));
    local[b.index] = pi < 0 ? world[b.index] : qnorm(qmul(qconj(world[pi]), world[b.index]));
  }
  return { local, rootPos, pos };
}

export function attachAliases(skel) {
  const inv = Object.fromEntries(Object.entries(BONE_ALIAS).map(([k, v]) => [v, k]));
  for (const b of skel.bones) b.alias = inv[b.id];
  return skel;
}

// ---------------------------------------------------------------- interpolação das poses
const CHANNELS = ["x", "y", "z", "tx", "ty", "tz", "w", "px", "py", "pz", "pl", "gr", "g1", "aw", "dx", "dy", "dz", "nx", "ny", "nz"];

function channelValue(pose, alias, ch) {
  const p = pose[alias];
  return (p && p[ch]) || 0;
}

// Hermite cúbica com tangentes por diferença finita (passa suave pelas poses-chave).
// key.flat = true zera a tangente (o corpo "segura" a pose nesse instante).
function sampleChannel(keys, alias, ch, t, loop, dur) {
  const n = keys.length;
  if (n === 1) return channelValue(keys[0].pose, alias, ch);
  let i = 0;
  while (i < n - 1 && t > keys[i + 1].t) i++;
  if (i >= n - 1) i = n - 2;
  const k0 = keys[i], k1 = keys[i + 1];
  const p0 = channelValue(k0.pose, alias, ch), p1 = channelValue(k1.pose, alias, ch);
  const h = k1.t - k0.t || 1e-6;
  const tangent = (k) => {
    const key = keys[k];
    if (key.flat) return 0;
    let a = k - 1, b = k + 1, ta, tb;
    if (a < 0 || b > n - 1) {
      if (!loop) return 0;
      // em loop o primeiro e o último quadro são a mesma pose
      a = k === 0 ? n - 2 : k - 1; b = k === n - 1 ? 1 : k + 1;
      ta = k === 0 ? keys[a].t - dur : keys[a].t;
      tb = k === n - 1 ? keys[b].t + dur : keys[b].t;
    } else { ta = keys[a].t; tb = keys[b].t; }
    return (channelValue(keys[b].pose, alias, ch) - channelValue(keys[a].pose, alias, ch)) / (tb - ta);
  };
  const m0 = tangent(i) * h, m1 = tangent(i + 1) * h;
  const s = Math.min(1, Math.max(0, (t - k0.t) / h));
  const s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * p0 + (s3 - 2 * s2 + s) * m0 + (-2 * s3 + 3 * s2) * p1 + (s3 - s2) * m1;
}

export function samplePose(anim, t) {
  const pose = {};
  if (anim.toque) pose.corpo = true;
  const aliases = new Set();
  for (const k of anim.keys) for (const a of Object.keys(k.pose)) aliases.add(a);
  for (const a of aliases) {
    const o = {};
    for (const ch of CHANNELS) {
      const v = sampleChannel(anim.keys, a, ch, t, anim.loop, anim.duration);
      if (v) o[ch] = v;
    }
    pose[a] = o;
  }
  return pose;
}

// ---------------------------------------------------------------- "bake" (formato final do jogo)
// Amostra a animação a `fps` quadros/s e devolve rotações locais por osso,
// o mesmo conteúdo que será gravado no IFP.
export function bakeAnim(skel, anim, fps = 30) {
  const frames = Math.max(2, Math.round(anim.duration * fps) + 1);
  const tracks = skel.bones.map((b) => ({ id: b.id, name: b.name, keys: [] }));
  for (let f = 0; f < frames; f++) {
    const t = Math.min(anim.duration, f / fps);
    const { local, rootPos } = solvePose(skel, samplePose(anim, t), anim.ik !== false);
    skel.bones.forEach((b, i) => {
      const key = [t, ...local[i]];
      if (b.parent < 0) key.push(...rootPos);
      tracks[i].keys.push(key);
    });
  }
  return { name: anim.name, duration: anim.duration, loop: !!anim.loop, tracks };
}

// Amostra uma trilha baked (slerp entre quadros, como o jogo faz)
export function sampleTrack(keys, t) {
  if (t <= keys[0][0]) return keys[0];
  const last = keys[keys.length - 1];
  if (t >= last[0]) return last;
  let i = 0;
  while (keys[i + 1][0] < t) i++;
  const a = keys[i], b = keys[i + 1];
  const s = (t - a[0]) / (b[0] - a[0] || 1);
  const q = qslerp(a.slice(1, 5), b.slice(1, 5), s);
  const out = [t, ...q];
  if (a.length > 5 && b.length > 5) for (let j = 5; j < 8; j++) out.push(a[j] + (b[j] - a[j]) * s);
  return out;
}
