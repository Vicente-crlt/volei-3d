// Passa as nossas animações (_volei_dev/anims/volei.js) para o esqueleto do jogador (rig.mjs)
// e grava assets/anims.json + anims.bin (30 quadros/s, rotações em int16).
//
// Tronco: copia o quanto cada osso girou. Braços e pernas: a direção de cada osso + ajuste fino (IK),
// para o punho e o tornozelo caírem exatamente onde a animação manda (mãos juntas na manchete, pé no chão).
// O deslocamento no chão vai separado (root): quem move o jogador é o jogo.
//
//   node jogo/tools/make_anims.mjs
import { Worker, isMainThread, parentPort, workerData } from "worker_threads";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import * as P from "./pose.js";
import volei from "../anims/volei.js";
import extra from "../anims/extra.js";
import praia from "../anims/praia.js"; import cenas from "../anims/cenas.js";
import { ballInfo, groundOf } from "./ball_data.mjs";
import { BONES, BONE, DIR } from "./rig.mjs";
import * as Body from "./body.mjs";

const { qmul, qconj, qnorm, qrot, qaxis, qslerp, samplePose, solvePose, bakeAnim, BONE_ALIAS } = P;
const here = path.dirname(fileURLToPath(import.meta.url));
const dev = path.join(here, "..", "..", "_volei_dev"), out = path.join(here, "..", "assets");
const old = P.attachAliases(P.makeSkeleton(JSON.parse(fs.readFileSync(path.join(dev, "viewer", "data", "skeleton.json"), "utf8"))));
const ob = (alias) => old.byId.get(BONE_ALIAS[alias]);
const CENAS = process.argv[2] === "cenas" || process.env.PACOTE === "cenas"; if (CENAS) process.env.PACOTE = "cenas"; const NOME = CENAS ? "cenas" : "anims";   // o pacote das cenas fica à parte
const src = CENAS ? cenas : [...volei.filter((a) => a.name !== "VOL_idle"), ...extra, ...praia], FPS = 30, GZ = 1.0;   // o chão do rig antigo fica em z = -1

const add = (a, b) => a.map((v, i) => v + b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), mul = (a, k) => a.map((v) => v * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a), norm = (a) => mul(a, 1 / (len(a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const between = (a, b) => {
  a = norm(a); b = norm(b); const d = dot(a, b);
  if (d < -0.9999) return [...norm(Math.abs(a[0]) < 0.9 ? cross(a, [1, 0, 0]) : cross(a, [0, 1, 0])), 0];
  return qnorm([...cross(a, b), 1 + d]);
};
// rotação que leva (dir a0, lado n0) em (a1, n1)
const basis = (a0, n0, a1, n1) => {
  const q = between(a0, a1), m = qrot(q, n0), a = norm(a1), flat = (v) => norm(sub(v, mul(a, dot(v, a))));
  const u = flat(m), v = flat(n1), ang = Math.atan2(dot(cross(u, v), a), dot(u, v));
  return qnorm(qmul(qaxis(a, (ang * 180) / Math.PI), q));
};
const rest = (n) => BONES[BONE[n]].p, off = BONES.map((b) => (b.parent < 0 ? b.p : sub(b.p, BONES[b.parent].p)));
const mx = (v, s) => [v[0] * s, v[1], v[2]];
const TORSO = { pelvis: "pelvis", spine: "spine", chest: "spine1", neck: "neck", head: "head" };
const restDirOld = (a, b) => sub(ob(b).restPos, ob(a).restPos);
const dNeck = sub(rest("neck"), add(ob("neck").restPos, [0, 0, GZ]));

const REACH = len(sub(rest("r_fore"), rest("r_upper"))) + len(sub(rest("r_hand"), rest("r_fore"))), WRIST = 0.029;   // meia distância entre os punhos na manchete
let last = {};   // giro do antebraço no quadro anterior: segue contínuo em vez de pular de +180 para -180
function solveOld(pose) {
  const s = solvePose(old, pose, true), wo = [], po = [];
  old.bones.forEach((b, i) => {
    wo[i] = b.parent < 0 ? s.local[i] : qnorm(qmul(wo[b.parent], s.local[i]));
    po[i] = b.parent < 0 ? s.rootPos : add(po[b.parent], qrot(wo[b.parent], b.pos));
  });
  const c1 = (v) => (v > 0.002 ? Math.min(1, v) : 0);
  return { wo, po, pl: c1(pose.rhandT?.pl), gr: c1(pose.rhandT?.gr), g1: c1(pose.rhandT?.g1) };
}
// fx = correções para o corpo novo, em metros: { hand: [dir, esq], foot: [dir, esq], lift }
const zero = () => ({ hand: [[0, 0, 0], [0, 0, 0]], foot: [[0, 0, 0], [0, 0, 0]], lift: 0 });
function retarget({ wo, po, pl, gr, g1, tilt: smoothTilt }, fx) {
  const delta = (al) => { const b = ob(al); return qnorm(qmul(wo[b.index], qconj(b.restWorld))); };
  const opos = (al) => add(po[ob(al).index], [0, 0, GZ]);
  const W = [], X = [];
  const set = (n, q) => { const i = BONE[n], p = BONES[i].parent; W[i] = q; X[i] = p < 0 ? BONES[i].p : i === BONE.pelvis ? add(opos("pelvis"), [0, 0, fx.lift]) : add(X[p], qrot(W[p], off[i])); };
  set("root", [0, 0, 0, 1]);
  for (const [n, a] of Object.entries(TORSO)) set(n, delta(a));
  const neckShift = sub(X[BONE.neck], opos("neck"));   // o pescoço novo fica um pouco fora do antigo: leva os alvos junto

  const SIDES = [["r", 1, 0], ["l", -1, 1]], chest = W[BONE.chest], lat = qrot(chest, [1, 0, 0]), hands = [], sh = [];
  // 1) ombros e alvo de cada mão
  for (const [side, k, sd] of SIDES) {
    const S = side + "_";
    // ritmo do ombro: acima de ~35 graus a escápula sobe junto com o braço; braço à frente puxa o ombro para a frente, atrás puxa para trás
    const inv = qconj(chest), arm = qrot(inv, norm(sub(opos(side + "fore"), opos(side + "upper"))));
    const elev = (Math.acos(clamp(-arm[2], -1, 1)) * 180) / Math.PI, lift = 27 * smooth(35, 155, elev), pro = (arm[1] > 0 ? 15 * arm[1] : 20 * arm[1]) + 20 * pl;
    set(S + "clav", qnorm(qmul(chest, qmul(qmul(qaxis([0, 0, 1], k * pro), qaxis([0, 1, 0], -k * lift)), qmul(inv, delta(side + "clav"))))));
    const H = sh[sd] = add(X[BONE[S + "clav"]], qrot(W[BONE[S + "clav"]], off[BONE[S + "upper"]]));
    // braço esticado acima da cabeça: com o ombro mais alto, a mão alcança mais alto em vez de dobrar o cotovelo
    let hand = add(opos(side + "hand"), neckShift);
    const oa = sub(opos(side + "hand"), opos(side + "upper")), ratio = len(oa) / (len(ob(side + "fore").pos) + len(ob(side + "hand").pos)), over = smooth(0.93, 0.99, ratio) * smooth(85, 115, elev) * (1 - gr);
    if (over > 0) {
      const full = add(H, mul(norm(oa), ratio * REACH));
      // para cima e para a frente vai mais longe, mas a distância entre as mãos continua a mesma (cabe a bola)
      const far = add(full, mul(lat, dot(sub(hand, full), lat)));
      hand = add(mul(hand, 1 - over), mul(far, over));
    }
    hands[sd] = hand;
  }
  // 2) manchete: ombros à frente, cotovelos travados e juntos, antebraços lado a lado virados para cima
  let D, U, C, fw, up, tilt = 0; const mid = (a, b) => mul(add(a, b), 0.5);
  if (pl > 0.001) {
    const M = mid(...sh); D = norm(sub(mid(...hands), M)); D = norm(sub(D, mul(lat, dot(D, lat) * 0.35))); U = norm(cross(lat, D));
    const w = [0, 1].map((sd) => mul(lat, sd ? -WRIST : WRIST));
    let L = 9; for (const sd of [0, 1]) { const o = sub(add(M, w[sd]), sh[sd]), b = dot(o, D), c = dot(o, o) - (REACH * 0.990) ** 2; L = Math.min(L, -b + Math.sqrt(b * b - c)); }
    for (const sd of [0, 1]) hands[sd] = add(mul(hands[sd], 1 - pl), mul(add(M, add(mul(D, L), w[sd])), pl));
  }
  // toque: as mãos formam a janela em volta da bola, atrás e embaixo dela, polegares apontando um para o outro
  let hn0, hd0;
  if (gr > 0.001) {
    const nA = add(qrot(wo[ob("rhand").index], [0, 1, 0]), qrot(wo[ob("lhand").index], [0, 1, 0])), lf = norm([lat[0], lat[1], 0]);
    up = [0, 0, 1]; fw = cross(up, lf); let el = (Math.atan2(nA[2], dot(nA, fw)) * 180) / Math.PI; if (el < -100) el += 360;
    tilt = smoothTilt ?? clamp((el - 50) * 0.6, -48, 70); const T = qaxis(lf, tilt), R = (x, y, z) => qrot(T, add(mul(lf, x), add(mul(fw, y), mul(up, z))));
    C = add(mid(...hands), R(0, 0.045, 0.128));
    hn0 = [1, -1].map((k) => norm(R(-0.72 * k, 0.50, 0.48))); hd0 = [1, -1].map((k) => norm(R(0.33 * k, -0.324, 0.83)));
    for (const sd of [0, 1]) hands[sd] = add(mul(hands[sd], 1 - gr), mul(sub(sub(C, mul(hn0[sd], 0.138)), mul(hd0[sd], 0.075)), gr));
  }
  if (gr > 0.001) {   // se um braço não alcança, as duas mãos e a bola descem juntas
    C = add(C, mid(...fx.hand));
    for (let it = 0; it < 6; it++) for (const sd of [0, 1]) {
      const v = sub(add(hands[sd], fx.hand[sd]), sh[sd]), ex = len(v) - REACH * 0.985; if (ex <= 0) continue;
      const m = mul(norm(v), -ex); hands[0] = add(hands[0], m); hands[1] = add(hands[1], m); C = add(C, m);
    }
  }
  // 3) braços, mãos, dedos e pernas
  for (const [side, k, sd] of SIDES) {
    const S = side + "_";
    const limb = (a, b, c, oa, obn, oc, target, pole, pw = 0) => {
      const d1 = sub(rest(S + b), rest(S + a)), d2 = sub(rest(S + c), rest(S + b));
      let q1 = qmul(delta(side + oa), between(d1, restDirOld(side + oa, side + obn)));
      let q2 = qmul(delta(side + obn), between(d2, restDirOld(side + obn, side + oc)));
      const i = BONE[S + a], H = add(X[BONES[i].parent], qrot(W[BONES[i].parent], off[i]));
      const L1 = len(d1), L2 = len(d2), to = sub(target, H), dist = clamp(len(to), Math.abs(L1 - L2) + 0.01, (L1 + L2) * 0.999), u = norm(to);
      const bendDir = sub(opos(side + obn), add(opos(side + oa), mul(norm(sub(opos(side + oc), opos(side + oa))), dot(sub(opos(side + obn), opos(side + oa)), norm(sub(opos(side + oc), opos(side + oa)))))));
      const bd = pw > 0 ? add(mul(norm(bendDir), 1 - pw), mul(norm(pole), pw)) : bendDir;
      let v = sub(bd, mul(u, dot(bd, u)));
      v = len(v) < 0.004 ? norm(sub(qrot(q1, [0, oa === "thigh" ? 1 : -1, 0]), mul(u, dot(qrot(q1, [0, oa === "thigh" ? 1 : -1, 0]), u)))) : norm(v);
      const ang = Math.acos(clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1));
      const K = add(H, add(mul(u, L1 * Math.cos(ang)), mul(v, L1 * Math.sin(ang)))), T = add(H, mul(u, dist));
      q1 = qnorm(qmul(between(qrot(q1, d1), sub(K, H)), q1));
      if (oa === "upper" && pl > 0) q1 = qnorm(qslerp(q1, basis(mx(DIR.upper, k), mx(DIR.thumb, k), sub(K, H), add(U, mul(lat, 0.35 * k))), pl));   // bíceps para cima
      if (oa === "upper" && gr > 0) q1 = qnorm(qslerp(q1, basis(mx(DIR.upper, k), mx(DIR.thumb, k), sub(K, H), mul(v, -1)), gr));         // bíceps do lado em que o cotovelo dobra
      set(S + a, q1);
      q2 = qnorm(qmul(between(qrot(q2, d2), sub(T, K)), q2));
      if (oa === "upper" && pl > 0) q2 = qnorm(qslerp(q2, basis(mx(DIR.fore, k), mx(DIR.palm, k), sub(T, K), add(U, mul(lat, -0.75 * k))), pl));   // face lisa do antebraço para cima
      if (oa === "upper" && gr > 0) q2 = qnorm(qslerp(q2, basis(mx(DIR.fore, k), mx(DIR.palm, k), sub(T, K), hn0[sd]), gr));
      set(S + b, q2);
    };
    const el = pl > gr ? [add(mul(lat, -k), mul(U, -0.25)), pl] : [qrot(chest, norm([0.75 * k, 0.45, -0.55])), gr];
    limb("upper", "fore", "hand", "upper", "fore", "hand", add(hands[sd], fx.hand[sd]), el[0], el[1]);
    // mão: dedos e palma na mesma direção
    const f = mx(DIR.fore, k), n = mx(DIR.palm, k), hb = ob(side + "hand"), fb = ob(side + "finger"), f1 = ob(side + "finger1");
    const hd = norm(qrot(wo[hb.index], fb.pos)), hn = qrot(wo[hb.index], [0, 1, 0]);
    let hq = basis(f, n, hd, hn);
    if (pl > 0) hq = qnorm(qslerp(hq, basis(f, n, add(mul(D, 0.95), add(mul(U, -0.31), mul(lat, -0.10 * k))), add(mul(lat, -0.93 * k), mul(U, 0.36))), pl));
    if (gr > 0) hq = qnorm(qslerp(hq, basis(f, n, hd0[sd], hn0[sd]), gr));
    // metade do giro da mão vai para o antebraço (senão o punho torce como papel de bala)
    const fi = BONE[S + "fore"], rel = qmul(qconj(W[fi]), hq);
    let tw = 2 * Math.atan2(dot([rel[0], rel[1], rel[2]], f), rel[3]); if (tw > Math.PI) tw -= 2 * Math.PI; if (tw < -Math.PI) tw += 2 * Math.PI;
    if (last[side] != null) while (Math.abs(tw - last[side]) > Math.PI) tw += tw < last[side] ? 2 * Math.PI : -2 * Math.PI;
    last[side] = tw;
    W[fi] = qnorm(qmul(W[fi], qaxis(f, (tw * 0.5 * 180) / Math.PI)));
    set(S + "hand", hq);
    // dedos: o mesmo quanto fecham; um pouco abertos em leque quando esticados
    const nn = norm(sub(hn, mul(hd, dot(hn, hd)))), ang = (d) => (Math.atan2(dot(d, nn), dot(d, hd)) * 180) / Math.PI;
    const c1 = clamp(ang(norm(qrot(wo[fb.index], f1.pos))), -12, 88), c2 = clamp(ang(norm(qrot(wo[f1.index], [1, 0, 0]))) - c1, 0, 95);
    const ax = cross(f, n), open = clamp(1 - c1 / 45, 0, 1);
    const at0 = X[BONE[S + "hand"]], RB = 0.113, bend = (q0, name, c, ratio, base) => {   // ponta do dedo quando fecha c graus
      const A = add(at0, qrot(hq, sub(rest(S + name), rest(S + "hand")))), d = sub(rest(S + name + "2"), rest(S + name)), q1 = qmul(q0, qaxis(ax, c)), B = add(A, qrot(q1, d));
      return add(B, qrot(qmul(q1, qaxis(ax, base + ratio * c)), mul(norm(d), 0.034)));
    };
    const go = sd === 0 ? Math.max(gr, g1) : gr;   // g1: toque de uma mão só (direita)
    if (g1 > 0 && sd === 0) C = add(at0, add(mul(qrot(hq, f), 0.088), mul(qrot(hq, n), 0.130)));
    const touch = (q0, name, lo, hi, ratio, base) => { let b = lo, e = 9; for (let c = lo; c <= hi; c += 1.5) { const x = Math.abs(len(sub(bend(q0, name, c, ratio, base), C)) - RB); if (x < e) { e = x; b = c; } } return b; };
    const G = sd ? [54, 50] : [76, 84];   // manchete: a direita fecha, a esquerda abraça por fora
    for (const [fn, sp, m] of [["index", 7, 0.95], ["middle", 1, 1], ["ring", -5, 1.03], ["pinky", -12, 1.06]]) {
      const s1 = sp * open * (1 - pl) * (1 + go), q0 = qmul(hq, qaxis(n, -s1 * k));
      let a1 = c1 * m, a2 = c2 * m;
      if (pl > 0) { a1 = a1 * (1 - pl) + G[0] * pl; a2 = a2 * (1 - pl) + G[1] * pl; }
      if (go > 0) { const t = touch(q0, fn, -14, 60, 0.6, 9); a1 = a1 * (1 - go) + t * go; a2 = a2 * (1 - go) + (9 + 0.6 * t) * go; }
      const q = qmul(q0, qaxis(ax, a1));
      set(S + fn, qnorm(q)); set(S + fn + "2", qnorm(qmul(q, qaxis(ax, a2))));
    }
    const t0 = qmul(hq, qaxis(n, k * (24 * pl - 26 * go))), rest1 = clamp(c1 * 0.45, 0, 34) * (1 - pl) + 4 * pl, rest2 = clamp(c2 * 0.4, 0, 30) * (1 - pl);
    const tt = go > 0 ? touch(t0, "thumb", -20, 50, 0.3, 4) : 0, tq = qmul(t0, qaxis(ax, rest1 * (1 - go) + tt * go));
    set(S + "thumb", qnorm(tq)); set(S + "thumb2", qnorm(qmul(tq, qaxis(ax, rest2 * (1 - go) + (4 + 0.3 * tt) * go))));
    limb("thigh", "calf", "foot", "thigh", "calf", "foot", add(opos(side + "foot"), fx.foot[sd]));
    set(S + "foot", delta(side + "foot")); set(S + "toe", delta(side + "toe"));
  }
  return { pelvis: X[BONE.pelvis], local: BONES.map((b, i) => (b.parent < 0 ? W[i] : qnorm(qmul(qconj(W[b.parent]), W[i])))), X, W, pl, gr, grip: Math.max(gr, g1), U, C, tilt };
}

const blur = (a, n) => { for (; n > 0; n--) a = a.map((v, i) => 0.25 * a[Math.max(0, i - 1)] + 0.5 * v + 0.25 * a[Math.min(a.length - 1, i + 1)]); return a; };
const blurV = (a, n) => { const c = [0, 1, 2].map((k) => blur(a.map((v) => v[k]), n)); return a.map((_, i) => [c[0][i], c[1][i], c[2][i]]); };
const wide = (a, r) => a.map((_, i) => Math.max(...a.slice(Math.max(0, i - r), i + r + 1)));
// Encaixa a animação inteira no corpo: resolve, mede o que atravessa, corrige e resolve de novo.
function fit(a, poses) {
  const nf = poses.length, fx = poses.map(zero);
  const solve = () => { last = {}; return poses.map((p, i) => retarget(p, fx[i])); };
  let fr = solve();
  // toque: a inclinação das mãos muda aos poucos (senão no toque de costas elas viram de uma vez na hora de soltar)
  if (fr.some((f) => f.gr > 0.05)) {
    const t = fr.map((f) => (f.gr > 0.05 ? f.tilt : null));
    for (let i = 1; i < nf; i++) t[i] ??= t[i - 1]; for (let i = nf - 2; i >= 0; i--) t[i] ??= t[i + 1];
    blur(t, 10).forEach((v, i) => { poses[i].tilt = v; }); fr = solve();
  }
  // pés: passo que se mexe rente ao chão vira passo levantado; pé quase parado fica parado de vez
  if (!a.travel) for (const [sd, s] of [[0, "r_"], [1, "l_"]]) {
    const F = BONE[s + "foot"], T = BONE[s + "toe"], toe = fr.map((f) => f.X[T]), v = toe.map((p, i) => 30 * Math.max(i ? Math.hypot(p[0] - toe[i - 1][0], p[1] - toe[i - 1][1]) : 0, i < nf - 1 ? Math.hypot(p[0] - toe[i + 1][0], p[1] - toe[i + 1][1]) : 0));
    for (let i = 0; i < nf;) {   // trechos parados
      let j = i; while (j < nf && v[j] < 0.45 && toe[j][2] < 0.05) j++;
      if (j - i > 2) { const m = [0, 1].map((k) => { let t = 0; for (let q = i; q < j; q++) t += toe[q][k]; return t / (j - i); });
        for (let q = i; q < j; q++) { const e = Math.min(1, i ? (q - i + 1) / 3 : 1, j < nf ? (j - q) / 3 : 1); fx[q].foot[sd][0] += (m[0] - toe[q][0]) * e; fx[q].foot[sd][1] += (m[1] - toe[q][1]) * e; } }
      i = Math.max(j, i + 1);
    }
    const lift = blur(wide(v.map((x, i) => (x < 0.35 || fr[i].X[F][2] > 0.32 ? 0 : Math.max(0, 0.030 + Math.min(0.045, x * 0.018) - toe[i][2]))), 0), 1);
    lift.forEach((l, i) => { fx[i].foot[sd][2] += Math.max(l, v[i] >= 0.35 ? Math.max(0, 0.040 - toe[i][2]) : 0); });
  }
  for (let it = 0; it < 14; it++) {
    fr = solve(); let bad = 0;
    const dh = [0, 1].map(() => poses.map(() => [0, 0, 0])), df = [0, 1].map(() => poses.map(() => 0)), dl = poses.map(() => 0);
    fr.forEach((f, i) => {
      const lat = qrot(f.W[BONE.chest], [1, 0, 0]), g = Body.floor(f.X);
      for (const [sd, s, k] of [[0, "r", 1], [1, "l", -1]]) {
        let w = null; for (const c of Body.arms(f.X, f.W, s)) if (!w || c.pen > w.pen) w = c;
        if (w && w.pen > 0.004) {   // na cabeça, sempre sai por fora e por cima do ombro (nunca pelo outro lado)
          const d = w.name === "cabeça" ? norm(add(w.dir, add(mul(lat, 1.5 * k), [0, 0, 0.35]))) : w.dir;
          dh[sd][i] = add(dh[sd][i], mul(d, w.pen * 0.9 + 0.003)); bad = Math.max(bad, w.pen);
        }
        if (g.hand[sd] > 0) dh[sd][i][2] += g.hand[sd];
        df[sd][i] = g.foot[sd]; bad = Math.max(bad, g.hand[sd], g.foot[sd]);
      }
      const x = Body.forearms(f.X); if (x > 0.002) { dh[0][i] = add(dh[0][i], mul(lat, x * 0.6)); dh[1][i] = add(dh[1][i], mul(lat, -x * 0.6)); bad = Math.max(bad, x); }
      dl[i] = g.trunk; bad = Math.max(bad, g.trunk);
    });
    if (bad < 0.004) break;
    const sm = it < 9 ? 2 : 0;   // as primeiras voltas espalham a correção no tempo; as últimas só acertam o resto
    for (const sd of [0, 1]) { const h = blurV(dh[sd], sm); h.forEach((v, i) => { fx[i].hand[sd] = add(fx[i].hand[sd], v); }); blur(df[sd], sm ? 1 : 0).forEach((v, i) => { fx[i].foot[sd][2] += v; }); }
    blur(dl, sm).forEach((v, i) => { fx[i].lift += v; });
    if (it === 11) for (const sd of [0, 1]) blurV(fx.map((f) => f.hand[sd]), 1).forEach((v, i) => { fx[i].hand[sd] = v; });
  }
  return solve();
}

// fundamentos de chão: quadril mais baixo e joelhos mais dobrados que na versão antiga
const DEEP = /(^idle|^split|VOL_shuffle)|VOL_(shuffle|move|bump|dig|set|block|ritual_breath)/;
for (const a of src) if (DEEP.test(a.name) && !/roll|dive|_foot/.test(a.name)) for (const k of a.keys) {
  const r = k.pose.root; if (r && r.tz < -0.03) k.pose = { ...k.pose, root: { ...r, tz: Math.max(r.tz * 1.18 - 0.035, Math.min(r.tz, -0.41)) } };
}
// variações do toque: os pés entram embaixo da bola (como no toque normal) e ficam lá até o fim
for (const a of src) if (/VOL_set_(back|shoot|quick)$/.test(a.name)) for (const k of a.keys) if (k.t > 0.25 && k.t < a.duration - 0.05) {
  const r = k.pose.rfootT, l = k.pose.lfootT;
  k.pose = { ...k.pose, rfootT: { ...r, tx: 0.12, ty: 0.12 }, lfootT: { ...l, tx: -0.12, ty: 0.03 } };
}
// onde a bola encosta: [osso, ponto na pele com o jogador em pé parado (x direita, y frente, z altura), para onde a pele vira]
const PONTOS = {
  testa: ["head", [0, 0.105, 1.795], [0, 0.93, 0.36]], testaAlta: ["head", [0, 0.088, 1.835], [0, 0.62, 0.78]], testaE: ["head", [-0.032, 0.098, 1.795], [-0.4, 0.86, 0.3]], testaD: ["head", [0.032, 0.098, 1.795], [0.4, 0.86, 0.3]],
  peito: ["chest", [0, 0.108, 1.375], [0, 0.95, 0.3]], peitoAlto: ["chest", [0, 0.098, 1.42], [0, 0.9, 0.44]], ombro: ["r_clav", [0.172, -0.004, 1.488], [0.34, 0.1, 0.93]],
  cintura: ["pelvis", [0.03, 0.108, 1.05], [0.04, 0.88, 0.48]], coxa: ["r_thigh", [0.1, 0.078, 0.66], [0, 1, 0]],
  peitoPe: ["r_foot", [0.11, 0.045, 0.078], [0, 0.5, 0.87]], dobra: ["r_foot", [0.11, 0.032, 0.09], [0, 0.72, 0.69]], chapa: ["r_foot", [0.068, 0.02, 0.055], [-1, 0.12, 0.12]],
  entre: ["r_thigh", [0.08, 0.02, 0.62], [-0.77, 0.12, 0]],   // só marca o osso: a bola fica no meio das duas coxas (ver "entre" adiante)
  pontaSola: ["r_foot", [0.11, 0.108, 0.006], [0, 0.22, -0.97]],   // almofada do pé e dedos
  sola: ["r_foot", [0.11, 0.075, 0.002], [0, 0.12, -1]], calcanhar: ["r_foot", [0.108, -0.066, 0.05], [0, -1, 0.05]] };
const list = [], bufs = []; let offset = 0, worst = 0;
const GROUND = groundOf(old);
// divide as animações entre 3 processos; cada um devolve as suas e o principal junta na ordem
const PARTS = 3, part = isMainThread ? -1 : workerData, cost = src.map((a, i) => [a.duration, i]).sort((x, y) => y[0] - x[0]).map((x) => x[1]);
for (const [index, a] of src.entries()) {
  if (isMainThread || cost.indexOf(index) % PARTS !== part) continue;
  last = {};
  const nf = Math.max(2, Math.round(a.duration * FPS) + 1), poses = [];
  for (let i = 0; i < nf; i++) poses.push(solveOld(samplePose(a, Math.min(a.duration, i / FPS))));
  const fr = fit(a, poses);
  // virada brusca de mão/antebraço: espalha o giro pelos quadros vizinhos (no ataque e no saque o braço pode ir mais rápido)
  const lim = /spike|serve/.test(a.name) ? 62 : a.toque ? 48 : /set/.test(a.name) ? 44 : 24, angle = (p, q) => 2 * Math.acos(Math.min(1, Math.abs(p.reduce((t, v, k) => t + v * q[k], 0)))) * 57.3;
  for (const b of ["r_upper", "r_fore", "r_hand", "l_upper", "l_fore", "l_hand"].map((n) => BONE[n])) for (let it = 0; it < 40; it++) {
    let worst = 0;
    for (let i = 1; i < nf - 1; i++) {
      const [p, q, n] = [fr[i - 1], fr[i], fr[i + 1]].map((x) => x.local[b]), m = Math.max(angle(p, q), angle(q, n));
      worst = Math.max(worst, m); if (m > lim) fr[i].local[b] = qnorm(qslerp(q, qslerp(p, n, 0.5), 0.5));
    }
    if (worst <= lim) break;
  }
  // posições finais, depois de limitar os giros
  for (const f of fr) BONES.forEach((b, i) => { if (b.parent < 0) return; f.W[i] = qnorm(qmul(f.W[b.parent], f.local[i])); f.X[i] = i === BONE.pelvis ? f.pelvis : add(f.X[b.parent], qrot(f.W[b.parent], off[i])); });
  // deslocamento: só nas animações que andam
  const xy = fr.map((f) => [f.pelvis[0], f.pelvis[1]]), span = Math.max(...[0, 1].map((k) => Math.max(...xy.map((p) => p[k])) - Math.min(...xy.map((p) => p[k]))));
  const travels = !a.loop && span > 0.42;
  const root = xy.map((_, i) => {
    if (!travels) return [0, 0];
    const r = 4, w = xy.slice(Math.max(0, i - r), i + r + 1), m = [0, 1].map((k) => w.reduce((s, p) => s + p[k], 0) / w.length);
    return m;
  });
  const r0 = root[0].slice(), rootRel = root.map((p) => [p[0] - r0[0], p[1] - r0[1]]);
  const data = new Int16Array(nf * (3 + BONES.length * 4));
  let prev = null, o = 0;
  fr.forEach((f, i) => {
    data[o++] = Math.round((f.pelvis[0] - root[i][0]) * 8000); data[o++] = Math.round((f.pelvis[1] - root[i][1]) * 8000); data[o++] = Math.round(f.pelvis[2] * 8000);
    f.local.forEach((q, b) => {
      if (prev && dot(q, prev[b]) + q[3] * prev[b][3] < 0) q = f.local[b] = q.map((v) => -v);
      for (const v of q) data[o++] = Math.round(v * 32767);
    });
    prev = f.local;
    for (const s of ["r_foot", "l_foot"]) worst = Math.max(worst, 0.107 - f.X[BONE[s]][2]);
  });
  if (a.toque) {   // golpes sem mão: o contato sai do corpo novo (ponto na pele + raio da bola)
    const { t, de = t, ponto, chao } = a.toque, [osso, pele, lado] = PONTOS[ponto], n = norm(lado), RB = 0.105; let at = (i) => { const b = BONE[osso], p = add(fr[i].X[b], qrot(fr[i].W[b], add(sub(pele, BONES[b].p), mul(n, RB)))); return [+(p[0] - root[i][0]).toFixed(3), +(p[1] - root[i][1]).toFixed(3), +p[2].toFixed(3)]; };
    if (ponto === "entre") at = (i) => {   // presa: no meio das duas coxas, encostada nas duas; na alavanca, vai atrás da coxa que sobe
      const X = (n) => fr[i].X[BONE[n]], meio = (s) => add(mul(X(s + "thigh"), 0.27), mul(X(s + "calf"), 0.73)), R = meio("r_"), E = meio("l_"), m = mul(add(R, E), 0.5), k = smooth(t - 0.15, t - 0.02, i / FPS);
      const lado = norm(sub(X("l_thigh"), X("r_thigh"))), tras = qrot(fr[i].W[BONE.r_thigh], [0, -1, 0]), preso = add(R, mul(norm(add(lado, mul(tras, 0.9 * k))), 0.165)), p = add(mul(m, 1 - k), mul(preso, k)); if (process.env.VAO) console.error((i / FPS).toFixed(2), "vão entre as coxas", len(sub(R, E)).toFixed(3));
      return [+(p[0] - root[i][0]).toFixed(3), +(p[1] - root[i][1]).toFixed(3), +p[2].toFixed(3)]; };
    const h = Math.round(t * FPS), c = Math.round(de * FPS), ball = { hit: +(h / FPS).toFixed(3), catch: +(c / FPS).toFixed(3), cp: at(h) };
    if (c < h) { ball.carry = []; for (let i = c; i <= h; i++) ball.carry.push(at(i)); }
    if (chao) { ball.own = true; ball.cp[2] = 0.17; const g = [ball.cp[0] + root[h][0], ball.cp[1] + root[h][1]]; ball.path = Array.from({ length: h + 1 }, (_, i) => [+(g[0] - root[i][0]).toFixed(3), +(g[1] - root[i][1]).toFixed(3), 0.17]); }
    a.pronto = ball;
  }
  const baked = bakeAnim(old, a, FPS), ritual = a.name.includes("ritual");
  const ball = a.pronto || ballInfo(old, baked, a.ball, a.duration, false, GROUND, ritual);
  const fix = (p, t) => { const i = Math.min(nf - 1, Math.round(t * FPS)); return [+(p[0] + baked.tracks[0].keys[0][5] - root[i][0]).toFixed(3), +(p[1] + baked.tracks[0].keys[0][6] - root[i][1]).toFixed(3), +(p[2] + GZ).toFixed(3)]; };
  // a bola acompanha a mão do corpo novo: desloca o ponto pelo tanto que a mão mais próxima mudou de lugar
  const follow = (p, t, hit) => {
    const i = Math.min(nf - 1, Math.round(t * FPS)), P = [p[0] + root[i][0], p[1] + root[i][1], p[2]];
    const c = ["r", "l"].map((s, k) => { const o = [ob(s + "hand"), ob(s + "finger1")].map((b) => add(poses[i].po[b.index], [0, 0, GZ])), n = [BONE[s + "_hand"], BONE[s + "_middle2"]].map((b) => fr[i].X[b]);
      const om = mul(add(...o), 0.5), nm = mul(add(...n), 0.5); return { d: len(sub(P, om)), shift: sub(nm, om), nm }; }).sort((x, y) => x.d - y.d);
    const pair = /^VOL_(set|set_back|set_shoot|set_quick|set_pipe|set_broken|set_broken_back|dig_set|block)$/.test(a.name), both = hit && pair || c[1].d - c[0].d < 0.07, sh = both ? mul(add(c[0].shift, c[1].shift), 0.5) : c[0].shift, w = hit ? 1 : smooth(0.50, 0.24, c[0].d);
    let q = add(P, mul(sh, w));
    if (hit && pair && !a.name.includes("block")) {   // toque: no meio das duas mãos, logo acima dos dedos
      const m = mul(add(c[0].nm, c[1].nm), 0.5), d = norm(sub(q, m)), gap = len(sub(c[0].nm, c[1].nm)) / 2;
      q = add(m, mul(d, Math.sqrt(Math.max(0.0016, 0.125 ** 2 - Math.min(gap, 0.11) ** 2))));
    }
    if (hit && !both && /spike|serve|onehand|block|dive/.test(a.name)) q = add(c[0].nm, mul(norm(sub(q, c[0].nm)), 0.120));   // encosta na palma
    if (hit && /_foot$/.test(a.name)) q = add(mul(add(fr[i].X[BONE.r_foot], fr[i].X[BONE.r_toe]), 0.5), [0, 0.02, 0.155]);   // peito do pé
    if (fr[i].grip > 0.6) q = fr[i].C;                      // toque: a janela das mãos é feita em volta da bola
    if (hit && fr[i].pl > 0.6) {                          // manchete: a bola bate nos dois antebraços, um palmo acima do punho
      const at = ["r_", "l_"].map((s) => add(mul(fr[i].X[BONE[s + "fore"]], 0.32), mul(fr[i].X[BONE[s + "hand"]], 0.68)));
      q = add(mul(add(...at), 0.5), mul(fr[i].U, 0.105 + 0.026));
    }
    return [+(q[0] - root[i][0]).toFixed(3), +(q[1] - root[i][1]).toFixed(3), +q[2].toFixed(3)];
  };
  if (ball?.cp && ball.catch < ball.hit && fr[Math.round(ball.catch * FPS)].C) {   // toque: por onde a bola passa enquanto está nos dedos
    ball.carry = []; for (let i = Math.round(ball.catch * FPS); i <= Math.round(ball.hit * FPS); i++) ball.carry.push([0, 1, 2].map((k) => +(fr[i].C[k] - (root[i][k] || 0)).toFixed(3)));
  }
  if (ball && !a.toque) { if (ball.cp) ball.cp = follow(fix(ball.cp, ball.hit), ball.hit, true); if (ball.path) ball.path = ball.path.map((p, i) => follow(fix(p, i / FPS), i / FPS)); delete ball.out; }
  const buf = Buffer.from(data.buffer);
  list.push({ index, name: a.name.replace("VOL_", ""), label: a.label, duration: a.duration, loop: !!a.loop, frames: nf, offset,
    ...(a.travel ? { travel: a.travel } : {}), ...(travels ? { root: rootRel.map((p) => p.map((v) => +v.toFixed(3))) } : {}),
    ...(a.takeoff != null ? { takeoff: a.takeoff, split: a.split } : {}), ...(ball ? { ball } : {}) });
  bufs.push(buf); offset += buf.length;
}
if (!isMainThread) { parentPort.postMessage({ list, bufs, worst }); }
else {
const done = await Promise.all(Array.from({ length: PARTS }, (_, i) => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: i }); w.on("message", ok); w.on("error", no); })));
for (const x of done.flatMap((d) => d.list.map((l, i) => [l, Buffer.from(d.bufs[i])])).sort((a, b) => a[0].index - b[0].index)) { const { index, ...m } = x[0]; m.offset = offset; list.push(m); bufs.push(x[1]); offset += x[1].length; }
worst = Math.max(...done.map((d) => d.worst));
fs.writeFileSync(path.join(out, NOME + ".bin"), Buffer.concat(bufs));
fs.writeFileSync(path.join(out, NOME + ".json"), JSON.stringify({ fps: FPS, bones: BONES.length, anims: list }));
console.log(`${list.length} animações, ${(offset / 1024).toFixed(0)} KB; tornozelo mais fundo que o normal: ${(worst * 100).toFixed(1)} cm`);
console.log("com deslocamento:", list.filter((a) => a.root).map((a) => `${a.name} [${a.root.at(-1)}]`).join(", "));
}

if (isMainThread && !CENAS) await import("./feet.mjs");   // onde o pé pisa: linhas de fundo e dos 3 metros
