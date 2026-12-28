// Animações de vôlei do mod (fonte única: visualizador e exportador IFP leem este arquivo).
//
// Como ler uma pose (ver src/pose.js):
//   ossos em graus, nos eixos do personagem (X direita, Y frente, Z cima), relativos à pose base
//     x+ braço/coxa para a frente | tronco/pescoço/cabeça x- inclina para a frente, x+ enverga para trás
//     y  braço direito abre com y-, esquerdo com y+ | tronco y+ tomba para a direita
//     z+ gira para a esquerda (visto de cima)
//     dedos: rfinger/rfinger1 y+ fecha, y- abre (na mão esquerda é o contrário)
//   root: {tx,ty,tz} desloca a pelve em metros (tz<0 agacha) e {x,y,z} gira o corpo inteiro
//     (root x- = mergulho de frente, root x+ = cair de costas)
//   lfootT / rfootT: onde fica o tornozelo, em metros, em relação à pose base (pernas por IK, pé paralelo ao chão)
//     use ankle() para posicionar o tornozelo em relação à pelve (pulo, mergulho, deitado)
//   lhandT / rhandT: {tx,ty,tz,w} punho em relação à base do pescoço; w = 0..1 liga o IK do braço
//     (alvo além do alcance = braço esticado). px/py/pz: para onde o cotovelo aponta.
//   rhand / lhand com mira: {aw, dx,dy,dz, nx,ny,nz} = para onde os dedos apontam (d) e para onde
//     a palma vira (n), em X direita / Y frente / Z cima. aw = 0..1 liga a mira. Use aim().
//     Na mão direita o polegar fica em d×n; na esquerda em -(d×n).
//   bola: { t, p:[x,y,altura] } fixa | { t, bone, off, woff } num osso | { t, hands:true, woff } entre os dedos das duas mãos
//     fly:true = voo com gravidade até a próxima chave | hold:true = fica presa (seguindo a mão) até a próxima chave

// ------------------------------------------------------------------ medidas do CJ (player.dff + IDLE_stance)
const PELVIS_Z = 0.023;                       // altura da pelve na pose base (origem do ped)
const GROUND = -1.0;                           // chão, em relação à origem do ped
const REST_ANKLE = { r: [0.077, -0.029, -0.893], l: [-0.148, -0.018, -0.893] };
const LYING = GROUND + 0.13 - PELVIS_Z;        // root.tz com a pelve encostada no chão

// tornozelo em (pelve + d), d = [dx, dy, dz] em metros
function ankle(side, root, d) {
  const p = [root.tx || 0, root.ty || 0, PELVIS_Z + (root.tz || 0)];
  const a = REST_ANKLE[side];
  return { tx: p[0] + d[0] - a[0], ty: p[1] + d[1] - a[1], tz: p[2] + d[2] - a[2] };
}

// ------------------------------------------------------------------ utilidades
const merge = (...ps) => {
  const out = {};
  for (const p of ps) for (const [k, v] of Object.entries(p || {})) out[k] = { ...(out[k] || {}), ...v };
  return out;
};
const SWAP = { l: "r", r: "l" };
const MIRROR_KEYS = new Set(["y", "z", "tx", "px"]);
function mirrorPose(pose) {
  const out = {};
  for (const [k, v] of Object.entries(pose)) {
    const nk = /^[lr]/.test(k) && k !== "root" ? SWAP[k[0]] + k.slice(1) : k;
    const o = { ...v };
    for (const c of MIRROR_KEYS) if (o[c]) o[c] = -o[c];
    out[nk] = o;
  }
  return out;
}
function mirrorAnim(a, name, label, desc) {
  return {
    ...a, name, label, desc,
    keys: a.keys.map((k) => ({ ...k, pose: mirrorPose(k.pose) })),
    ball: a.ball && a.ball.map((b) => ({
      ...b,
      ...(b.p ? { p: [-b.p[0], b.p[1], b.p[2]] } : {}),
      ...(b.woff ? { woff: [-b.woff[0], b.woff[1], b.woff[2]] } : {}),
      ...(b.bone ? { bone: SWAP[b.bone[0]] + b.bone.slice(1) } : {}),
    })),
  };
}

// ------------------------------------------------------------------ poses base
// Posição de expectativa: pés na largura dos ombros, joelhos flexionados, peso à frente, braços prontos.
const READY = {
  root: { tz: -0.17, ty: -0.04 },
  lfootT: { tx: -0.11, ty: 0.06 }, rfootT: { tx: 0.11, ty: -0.04 },
  spine: { x: -22 }, spine1: { x: -10 }, neck: { x: 16 }, head: { x: 14 },
  rupper: { x: 34, y: -13 }, lupper: { x: 34, y: 13 },
  rfore: { x: 48 }, lfore: { x: 48 },
  // onde ficam os punhos nessa pose (IK desligado, w = 0): transições suaves para o IK
  rhandT: { tx: 0.29, ty: 0.36, tz: -0.32, w: 0 }, lhandT: { tx: -0.29, ty: 0.36, tz: -0.32, w: 0 },
  rhand: { aw: 0, dx: 0, dy: 0.6, dz: -0.8, nx: -1, ny: 0, nz: 0 }, lhand: { aw: 0, dx: 0, dy: 0.6, dz: -0.8, nx: 1, ny: 0, nz: 0 },
};

// mira da mão direita (d = dedos, n = palma); a esquerda é espelhada automaticamente
const aim = (d, n, w = 1) => ({
  rhand: { aw: w, dx: d[0], dy: d[1], dz: d[2], nx: n[0], ny: n[1], nz: n[2] },
  lhand: { aw: w, dx: -d[0], dy: d[1], dz: d[2], nx: -n[0], ny: n[1], nz: n[2] },
});
// toque: mãos em concha acima da testa, palmas para cima e para a frente, dedos abertos apontando
// para trás/para cima e polegares virados para os olhos (o "triângulo")
// (a mão direita do CJ já vem com os dedos mais fechados que a esquerda, por isso os valores não são simétricos)
const SET_FINGERS = { rfinger: { y: -38 }, rfinger1: { y: 10 }, lfinger: { y: 3 }, lfinger1: { y: -10 } };
const SET_HANDS = { ...aim([0.25, -0.4, 0.88], [-0.35, 0.35, 0.65]), ...SET_FINGERS };
// mãos da manchete: dedos de uma sobre a outra, palmas se olhando, polegares juntos por cima
const BUMP_HANDS = { ...aim([-0.12, 0.6, -0.79], [-0.95, -0.12, 0.09]), rfinger: { y: 25 }, lfinger: { y: -25 } };
// plataforma: punhos juntos à frente e abaixo (alvo além do alcance = cotovelos travados)
const platform = (ty, tz, tx = 0, w = 1) => ({
  rhandT: { tx: tx + 0.012, ty, tz, w, pl: w }, lhandT: { tx: tx - 0.012, ty, tz, w, pl: w },   // pl: pegada da manchete (make_anims)
  rclav: { x: 8, z: 6 }, lclav: { x: 8, z: -6 }, // ombros encolhidos para a frente
  ...BUMP_HANDS,
});

// ------------------------------------------------------------------ expectativa e deslocamento
const idle = {
  name: "VOL_idle", label: "Expectativa", loop: true, duration: 1.2,
  desc: "Posição base parada esperando a bola, com um balanço leve.",
  keys: [
    { t: 0, pose: READY },
    { t: 0.6, pose: merge(READY, { root: { tz: -0.19, tx: 0.012 }, spine: { x: -23 }, rfore: { x: 60 }, lfore: { x: 60 } }) },
    { t: 1.2, pose: READY },
  ],
};

// deslocamento lateral (o script move o personagem; a animação "pisa" no lugar, como esteira)
const shuffleR = {
  name: "VOL_shuffle_R", label: "Deslocar à direita", loop: true, duration: 0.44,
  desc: "Passo lateral em posição de expectativa, para o lado direito. No jogo a animação anda 1,8 m/s para a direita.",
  travel: [1.8, 0],
  keys: [
    { t: 0, pose: merge(READY, { lfootT: { tx: -0.01, tz: 0 }, rfootT: { tx: 0.13, tz: 0.04 } }) },
    { t: 0.11, pose: merge(READY, { root: { tz: -0.185, tx: 0.01 }, lfootT: { tx: -0.13, tz: 0 }, rfootT: { tx: 0.27, tz: 0.06 } }) },
    { t: 0.22, pose: merge(READY, { root: { tz: -0.2 }, lfootT: { tx: -0.26, tz: 0.03 }, rfootT: { tx: 0.26, tz: 0 } }) },
    { t: 0.33, pose: merge(READY, { root: { tz: -0.185, tx: -0.01 }, lfootT: { tx: -0.13, tz: 0.05 }, rfootT: { tx: 0.13, tz: 0 } }) },
    { t: 0.44, pose: merge(READY, { lfootT: { tx: -0.01, tz: 0 }, rfootT: { tx: 0.13, tz: 0.04 } }) },
  ],
};

// Passos curtos para a frente / para trás em expectativa. São "no lugar": o script move o jogador
// a 1,2 m/s (travel: deslocamento por segundo que o exportador grava na raiz, como a corrida do GTA)
// e cada pé fica no chão andando para trás 0,3 m em 0,25 s, então o pé não escorrega.
const stepPose = (rY, rZ, lY, lZ, bob, armR, sign) => merge(READY, {
  root: { tz: -0.17 + bob }, spine: { x: -24 },
  rfootT: { tx: 0.11, ty: -0.04 + sign * rY, tz: rZ }, rfoot: { x: rZ > 0 ? sign * 10 : 0 },
  lfootT: { tx: -0.11, ty: 0.06 + sign * lY, tz: lZ }, lfoot: { x: lZ > 0 ? sign * 10 : 0 },
  rupper: { x: 58 + armR, y: -8 }, lupper: { x: 58 - armR, y: 8 },
});
const steps = (name, label, desc, sign) => ({
  name, label, desc, loop: true, duration: 0.5,
  keys: [
    { t: 0, pose: stepPose(0.15, 0, -0.15, 0, -0.01, -8, sign) },
    { t: 0.125, pose: stepPose(0, 0, 0, 0.07, 0.01, 0, sign) },
    { t: 0.25, pose: stepPose(-0.15, 0, 0.15, 0, -0.01, 8, sign) },
    { t: 0.375, pose: stepPose(0, 0.07, 0, 0, 0.01, 0, sign) },
    { t: 0.5, pose: stepPose(0.15, 0, -0.15, 0, -0.01, -8, sign) },
  ],
});
const moveF = { ...steps("VOL_move_F", "Andar para a frente", "Passos curtos e rápidos para a frente em expectativa. No jogo anda 1,2 m/s.", 1), travel: [0, 1.2] };
const moveB = { ...steps("VOL_move_B", "Andar para trás", "Passos curtos para trás em expectativa, sem virar de costas para a rede. No jogo anda 1,2 m/s.", -1), travel: [0, -1.2] };

// ------------------------------------------------------------------ manchete
// Base larga e baixa, braços esticados e mãos encaixadas. Quem empurra a bola são as pernas;
// os braços quase não balançam e a plataforma termina apontando para o alvo, abaixo do ombro.
const bump = {
  name: "VOL_bump", label: "Manchete", duration: 1.3,
  desc: "Passo de ajuste, base larga, mãos encaixadas e braços travados. As pernas empurram e a plataforma termina apontada para o alvo.",
  keys: [
    { t: 0, pose: READY },
    // ajuste: esquerdo abre, quadril já desce, mãos se procuram
    { t: 0.09, pose: merge(READY, platform(0.38, -0.32, 0, 0.35), { root: { tz: -0.23, ty: 0.0, tx: -0.02 }, lfootT: { tx: -0.17, ty: 0.08, tz: 0.05 }, lfoot: { x: -10 }, rfootT: { tx: 0.13, ty: -0.02 } }) },
    // direito entra à frente
    { t: 0.19, pose: merge(READY, platform(0.41, -0.35, 0, 0.85), { root: { tz: -0.28, ty: 0.03, tx: 0.015 }, lfootT: { tx: -0.21, ty: 0.10 }, rfootT: { tx: 0.19, ty: 0.08, tz: 0.045 }, rfoot: { x: 8 }, spine: { x: -26 }, neck: { x: 12 }, head: { x: 6 } }) },
    // base montada: joelhos à frente dos pés, ombros encolhidos, plataforma travada
    { t: 0.32, pose: merge(READY, platform(0.44, -0.39), {
      root: { tz: -0.35, ty: 0.05 }, rfootT: { tx: 0.22, ty: 0.12 }, lfootT: { tx: -0.21, ty: 0.10 }, rfoot: { x: -5 }, lfoot: { x: -9 },
      rclav: { x: 8, y: -5, z: 13 }, lclav: { x: 8, y: 5, z: -13 }, spine: { x: -27 }, spine1: { x: -11 }, neck: { x: 10 }, head: { x: 6 } }) },
    // contato: as pernas empurram, os braços quase não mexem
    { t: 0.45, flat: true, pose: merge(READY, platform(0.46, -0.37), {
      root: { tz: -0.27, ty: 0.08 }, rfootT: { tx: 0.22, ty: 0.12 }, lfootT: { tx: -0.21, ty: 0.10 }, lfoot: { x: -12 },
      rclav: { x: 8, y: -8, z: 14 }, lclav: { x: 8, y: 8, z: -14 }, spine: { x: -23 }, spine1: { x: -9 }, neck: { x: 2 }, head: { x: -6 } }) },
    // finalização: peso passa para a perna da frente, ombros sobem, calcanhar de trás sai do chão
    { t: 0.62, pose: merge(READY, platform(0.48, -0.26), {
      root: { tz: -0.17, ty: 0.15, tx: 0.02 }, rfootT: { tx: 0.22, ty: 0.12 }, lfootT: { tx: -0.21, ty: 0.12, tz: 0.05 }, lfoot: { x: -34 },
      rclav: { x: 8, y: -14, z: 14 }, lclav: { x: 8, y: 14, z: -14 }, spine: { x: -17 }, spine1: { x: -6 }, neck: { x: 6 }, head: { x: 6 } }) },
    { t: 0.80, pose: merge(READY, platform(0.47, -0.25), {
      root: { tz: -0.16, ty: 0.16, tx: 0.02 }, rfootT: { tx: 0.22, ty: 0.12 }, lfootT: { tx: -0.21, ty: 0.13, tz: 0.05 }, lfoot: { x: -32 },
      rclav: { x: 8, y: -10, z: 12 }, lclav: { x: 8, y: 10, z: -12 }, spine: { x: -17 }, spine1: { x: -6 }, neck: { x: 10 }, head: { x: 10 } }) },
    // solta as mãos e traz o pé de trás
    { t: 1.02, pose: merge(READY, platform(0.40, -0.32, 0, 0.3), { root: { tz: -0.19, ty: 0.12 }, rfootT: { tx: 0.17, ty: 0.10 }, lfootT: { tx: -0.17, ty: 0.16, tz: 0.06 }, lfoot: { x: -8 } }) },
    { t: 1.3, pose: merge(READY, { root: { ty: 0.06 }, rfootT: { tx: 0.13, ty: 0.06 }, lfootT: { tx: -0.13, ty: 0.12 } }) },
  ],
  ball: [
    { t: 0, p: [0.15, 5.5, 2.3], fly: true },
    { t: 0.45, bone: "rfore", off: [0.2, 0, 0], woff: [-0.03, 0.04, 0.1], fly: true },
    { t: 1.3, p: [0, 2.4, 4.4] },
  ],
};

// defesa lateral: passo largo, ombro de fora baixo e plataforma inclinada devolvendo para o meio
const digR = {
  name: "VOL_dig_R", label: "Defesa à direita", duration: 1.3,
  desc: "Passo largo para a direita, quadril baixo, mãos encaixadas fora do joelho e ombro direito baixo para a bola voltar ao meio.",
  keys: [
    { t: 0, pose: READY },
    { t: 0.12, pose: merge(READY, platform(0.38, -0.32, 0.05, 0.7), {
      root: { tz: -0.24, tx: 0.08 }, rfootT: { tx: 0.3, ty: 0.03, tz: 0.08 }, spine: { x: -24, y: 4 } }) },
    // passo largo plantado, peso na perna direita
    { t: 0.28, pose: merge(READY, platform(0.34, -0.38, 0.1), {
      root: { tz: -0.36, tx: 0.3, z: -10 }, rfootT: { tx: 0.66, ty: 0.06 }, lfootT: { tx: -0.12, ty: 0.06 },
      spine: { x: -24, y: 14, z: -20 }, spine1: { x: -6, y: 6 }, neck: { x: 10, y: -10 }, head: { x: 2, y: -10, z: -10 } }) },
    // contato
    { t: 0.42, flat: true, pose: merge(READY, platform(0.36, -0.38, 0.1), {
      root: { tz: -0.35, tx: 0.32, z: -12 }, rfootT: { tx: 0.66, ty: 0.06 }, lfootT: { tx: -0.12, ty: 0.06 },
      spine: { x: -22, y: 16, z: -18 }, spine1: { x: -6, y: 6 }, neck: { x: 6, y: -10 }, head: { x: -4, y: -10, z: -8 } }) },
    // finalização: plataforma segura, corpo começa a voltar
    { t: 0.62, pose: merge(READY, platform(0.4, -0.34, 0.06), {
      root: { tz: -0.32, tx: 0.28, z: -6 }, rfootT: { tx: 0.66, ty: 0.06 }, lfootT: { tx: -0.12, ty: 0.06 },
      spine: { x: -20, y: 12 }, spine1: { x: -6, y: 4 }, neck: { x: 10 }, head: { x: 6 } }) },
    { t: 0.95, pose: merge(READY, { root: { tz: -0.22, tx: 0.2 }, rfootT: { tx: 0.42, ty: 0.03, tz: 0.06 }, lfootT: { tx: -0.12, ty: 0.06 } }) },
    { t: 1.3, pose: READY },
  ],
  ball: [
    { t: 0, p: [1.3, 6, 2.0], fly: true },
    { t: 0.42, bone: "rfore", off: [0.2, 0, 0], woff: [-0.03, 0.05, 0.1], fly: true },
    { t: 1.3, p: [-0.9, 2.6, 3.8] },
  ],
};

// ------------------------------------------------------------------ toque (levantamento) e defesa de toque
// Mãos em "janela" acima da testa, polegares e indicadores formando um triângulo, dedos abertos.
// A bola é recebida com os dedos (punhos cedem para trás) e devolvida estendendo pernas, braços e dedos.
const window_ = (ty, tz, open = 0.105, w = 1) => ({
  rhandT: { tx: open, ty, tz, w, gr: w, px: 1, py: 0.2, pz: -0.4 },
  lhandT: { tx: -open, ty, tz, w, gr: w, px: -1, py: 0.2, pz: -0.4 },
});
const set = {
  netX: 0.9, name: "VOL_set", label: "Levantamento", duration: 1.25,
  desc: "Toque por cima: mãos em janela acima da testa, dedos abertos. Os punhos cedem, depois pernas, braços e dedos empurram a bola.",
  keys: [
    { t: 0, pose: READY },
    // entra embaixo da bola: direito à frente, depois esquerdo; as mãos sobem pela frente do rosto
    { t: 0.14, pose: merge(READY, window_(0.20, 0.10, 0.12, 0.45), { root: { tz: -0.21, ty: -0.02 }, rfootT: { tx: 0.12, ty: 0.06, tz: 0.05 }, rfoot: { x: 6 }, spine: { x: -13 }, neck: { x: 12 }, head: { x: 20 } }) },
    { t: 0.3, pose: merge(READY, window_(0.16, 0.36), SET_HANDS, {
      root: { tz: -0.24, ty: 0.02 }, rfootT: { tx: 0.12, ty: 0.12 }, lfootT: { tx: -0.12, ty: 0.03, tz: 0.02 }, spine: { x: -7 }, spine1: { x: 2 }, neck: { x: 8 }, head: { x: 26 }, rclav: { y: -5 }, lclav: { y: 5 } }) },
    // recepção: a bola entra nos dedos, punhos, cotovelos e joelhos cedem juntos
    { t: 0.5, flat: true, pose: merge(READY, window_(0.13, 0.29, 0.1), SET_HANDS, {
      root: { tz: -0.32, ty: 0.03 }, rfootT: { tx: 0.12, ty: 0.12 }, lfootT: { tx: -0.12, ty: 0.03 }, lfoot: { x: -8 }, spine: { x: -6 }, spine1: { x: 3 }, neck: { x: 8 }, head: { x: 28 },
      ...aim([0.28, -0.55, 0.78], [-0.3, 0.2, 0.75]), rfinger: { y: -46 }, lfinger: { y: 10 }, rfinger1: { y: 4 }, lfinger1: { y: -4 } }) },
    // saída: a força vem do chão (joelho, quadril, ombro, punho)
    { t: 0.66, pose: merge(READY, window_(0.2, 0.55, 0.12), SET_HANDS, {
      root: { tz: -0.09, ty: 0.06 }, rfootT: { tx: 0.12, ty: 0.12 }, lfootT: { tx: -0.12, ty: 0.03, tz: 0.03 }, lfoot: { x: -20 }, spine: { x: -2 }, spine1: { x: 4 }, neck: { x: 6 }, head: { x: 20 }, rclav: { y: -10 }, lclav: { y: 10 },
      ...aim([0.2, -0.1, 0.97], [-0.3, 0.6, 0.25]), rfinger: { y: -30 }, lfinger: { y: -4 }, rfinger1: { y: 18 }, lfinger1: { y: -18 } }) },
    // finalização: braços esticados apontando o alvo, na ponta dos pés
    { t: 0.85, pose: merge(READY, window_(0.26, 0.7, 0.13), SET_HANDS, {
      root: { tz: 0.01, ty: 0.10 }, lfootT: { tx: -0.12, ty: 0.05, tz: 0.08 }, rfootT: { tx: 0.12, ty: 0.12, tz: 0.04 }, lfoot: { x: -36 }, rfoot: { x: -18 },
      spine: { x: 2 }, spine1: { x: 5 }, neck: { x: 4 }, head: { x: 16 },
      ...aim([0.15, 0.45, 0.88], [-0.25, 0.8, -0.4]), rfinger: { y: -56 }, lfinger: { y: 18 }, rfinger1: { y: 0 }, lfinger1: { y: 0 } }) },
    { t: 1.25, pose: READY },
  ],
  ball: [
    { t: 0, p: [0.1, 3.6, 4.4], fly: true },
    { t: 0.42, hands: true, woff: [0, 0.02, 0.1], hold: true },
    { t: 0.64, hands: true, woff: [0, 0.03, 0.1], fly: true },
    { t: 1.25, p: [0, 1.8, 5.4] },
  ],
};

// defesa de toque: bola forte na altura do rosto, defendida com as mãos firmes em frente à testa
const digSet = {
  netX: 0.9, name: "VOL_dig_set", label: "Defesa de toque", duration: 1.05,
  desc: "Bola forte na altura do rosto: base baixa, mãos firmes à frente da testa, amortece com o corpo e devolve para cima.",
  keys: [
    { t: 0, pose: READY },
    // mãos sobem rápido para a frente do rosto, base fica baixa
    { t: 0.16, pose: merge(READY, window_(0.3, 0.12, 0.1), SET_HANDS, {
      root: { tz: -0.27 }, spine: { x: -12 }, spine1: { x: -2 }, neck: { x: 10 }, head: { x: 10 },
      ...aim([0.15, -0.05, 1], [-0.25, 1, 0.05]) }) },
    // impacto: mãos firmes, corpo recua um pouco para amortecer
    { t: 0.28, flat: true, pose: merge(READY, window_(0.24, 0.14, 0.095), SET_HANDS, {
      root: { tz: -0.3, ty: -0.05, x: 6 }, spine: { x: -6 }, spine1: { x: 0 }, neck: { x: 8 }, head: { x: 8 },
      ...aim([0.18, -0.25, 0.95], [-0.25, 0.9, 0.3]), rfinger: { y: -40 }, lfinger: { y: 5 }, rfinger1: { y: 12 }, lfinger1: { y: -12 } }) },
    // devolve para cima com pernas e braços
    { t: 0.46, pose: merge(READY, window_(0.3, 0.4, 0.11), SET_HANDS, {
      root: { tz: -0.14, ty: -0.03 }, spine: { x: -4 }, spine1: { x: 2 }, neck: { x: 8 }, head: { x: 16 },
      ...aim([0.15, 0.2, 0.97], [-0.25, 0.9, -0.2]), rfinger: { y: -52 }, lfinger: { y: 14 } }) },
    { t: 1.05, pose: merge(READY, { root: { ty: -0.03 } }) },
  ],
  ball: [
    { t: 0, p: [0.05, 7.5, 2.9], fly: true },
    { t: 0.22, hands: true, woff: [0, 0.1, 0.04], hold: true },
    { t: 0.42, hands: true, woff: [0, 0.08, 0.08], fly: true },
    { t: 1.05, p: [0, 2.0, 4.4] },
  ],
};

// ------------------------------------------------------------------ cortada
// Desloca chaves no tempo (dt) e para a frente (dy): usado para reaproveitar a fase do pulo.
function shiftKeys(keys, dt, dy = 0, dx = 0) {
  return keys.map((k) => {
    const pose = {};
    for (const [bn, v] of Object.entries(k.pose)) {
      pose[bn] = { ...v };
      if (bn === "root" || bn === "rfootT" || bn === "lfootT") {
        if (dy) pose[bn].ty = (v.ty || 0) + dy;
        if (dx) pose[bn].tx = (v.tx || 0) + dx;
      }
    }
    return { ...k, t: +(k.t + dt).toFixed(3), pose };
  });
}
const shiftBall = (ks, dt, dy = 0, dx = 0) => ks.map((k) => ({ ...k, t: +(k.t + dt).toFixed(3),
  ...(k.p ? { p: [k.p[0] + dx, k.p[1] + dy, k.p[2]] } : {}) }));

const sR = { tx: 0.11 }, sL = { tx: -0.11 };
// Fase final do ataque (a partir do último passo da passada, pé direito em y = 1.42):
// freada, impulsão, corpo envergado no ar, batida no alto com "canivete", braço cruzando e queda.
const SPIKE_AIR = [
    // último passo (esquerdo fecha ao lado, um pouco à frente): freada, quadril baixo, braços no máximo atrás
    { t: 0.62, pose: { root: { tz: -0.32, ty: 1.42, z: -10 }, rfootT: { ...sR, ty: 1.4 }, rfoot: { x: 8 },
      lfootT: { tx: -0.13, ty: 1.58, tz: 0.04 }, lfoot: { x: 20 },
      spine: { x: -40 }, spine1: { x: -12 }, neck: { x: 24 }, head: { x: 18 },
      rupper: { x: -72, y: -14 }, lupper: { x: -72, y: 14 }, rfore: { x: 10 }, lfore: { x: 10 } } },
    { t: 0.7, flat: true, pose: { root: { tz: -0.38, ty: 1.5, z: -14 }, rfootT: { ...sR, ty: 1.42 }, lfootT: { tx: -0.13, ty: 1.6 },
      spine: { x: -42 }, spine1: { x: -12 }, neck: { x: 26 }, head: { x: 18 },
      rupper: { x: -78, y: -16 }, lupper: { x: -78, y: 16 }, rfore: { x: 8 }, lfore: { x: 8 } } },
    // impulsão: braços disparam para a frente e para cima, pernas estendem, pés saem na ponta
    { t: 0.84, pose: { root: { tz: 0.08, ty: 1.56, z: -10 }, rfootT: { ...sR, ty: 1.45, tz: 0.1 }, rfoot: { x: -40 },
      lfootT: { tx: -0.13, ty: 1.62, tz: 0.1 }, lfoot: { x: -40 },
      spine: { x: -10 }, spine1: { x: 0 }, neck: { x: 12 }, head: { x: 18 },
      rupper: { x: 115, y: -12 }, lupper: { x: 120, y: 12 }, rfore: { x: 25 }, lfore: { x: 20 } } },
    // subindo: braço esquerdo aponta a bola, direito começa a armar
    { t: 0.98, pose: { root: { tz: 0.45, ty: 1.62, z: -18 },
      rfootT: ankle("r", { tz: 0.45, ty: 1.62 }, [0.12, -0.2, -0.72]), lfootT: ankle("l", { tz: 0.45, ty: 1.62 }, [-0.1, -0.12, -0.76]),
      rfoot: { x: -25 }, lfoot: { x: -25 },
      spine: { x: 4, z: -16 }, spine1: { x: 6, z: -6 }, neck: { x: 6, z: 12 }, head: { x: 20, z: 8 },
      rupper: { x: 150, y: -40 }, rfore: { x: 95 }, lupper: { x: 155, y: 6 }, lfore: { x: 10 } } },
    // ENVERGADO: arco completo. Quadril à frente, tronco e ombros para trás, braço direito armado
    // (cotovelo alto, mão atrás da cabeça), pernas dobradas para trás.
    { t: 1.12, flat: true, pose: { root: { tz: 0.66, ty: 1.66, x: 14, z: -24 },
      rfootT: ankle("r", { tz: 0.66, ty: 1.66 }, [0.12, -0.45, -0.52]), lfootT: ankle("l", { tz: 0.66, ty: 1.66 }, [-0.1, -0.38, -0.56]),
      rfoot: { x: -30 }, lfoot: { x: -30 },
      spine: { x: 22, z: -14 }, spine1: { x: 18, z: -6 }, neck: { x: -12, z: 14 }, head: { x: 16, z: 10 },
      rupper: { x: 150, y: -62 }, rfore: { x: 125 }, rhand: { x: -20 },
      lupper: { x: 150, y: 10 }, lfore: { x: 8 }, rfinger: { y: -40 } } },
    // batida no ponto mais alto: canivete (tronco fecha para a frente), braço estica à frente do ombro, punho quebra
    { t: 1.24, flat: true, pose: { root: { tz: 0.72, ty: 1.7, x: -4, z: 8 },
      rfootT: ankle("r", { tz: 0.72, ty: 1.7 }, [0.12, -0.2, -0.66]), lfootT: ankle("l", { tz: 0.72, ty: 1.7 }, [-0.1, -0.14, -0.7]),
      rfoot: { x: -25 }, lfoot: { x: -25 },
      spine: { x: -16, z: 12 }, spine1: { x: -8, z: 6 }, neck: { x: 10, z: -10 }, head: { x: 12, z: -6 },
      rupper: { x: 168, y: -12 }, rfore: { x: 4 }, rhand: { x: -45 }, rfinger: { y: -50 },
      lupper: { x: 35, y: 14, z: -10 }, lfore: { x: 100 } } },
    // finalização: braço desce cruzando o corpo até o quadril esquerdo
    { t: 1.4, pose: { root: { tz: 0.48, ty: 1.76, x: -8, z: 16 },
      rfootT: ankle("r", { tz: 0.48, ty: 1.76 }, [0.12, -0.04, -0.8]), lfootT: ankle("l", { tz: 0.48, ty: 1.76 }, [-0.1, 0.0, -0.82]),
      spine: { x: -28, z: 14 }, spine1: { x: -10, z: 4 }, neck: { x: 16 }, head: { x: 8 },
      rupper: { x: 35, y: 25, z: 30 }, rfore: { x: 25 }, lupper: { x: 25, y: 12 }, lfore: { x: 60 } } },
    // aterrissagem nos dois pés, ponta primeiro, joelhos amortecem
    { t: 1.6, pose: { root: { tz: -0.12, ty: 1.84, z: 6 }, rfootT: { ...sR, ty: 1.82, tz: 0.07 }, rfoot: { x: -20 }, lfootT: { tx: -0.13, ty: 1.9, tz: 0.07 }, lfoot: { x: -20 },
      spine: { x: -26 }, spine1: { x: -10 }, neck: { x: 16 }, head: { x: 12 },
      rupper: { x: 50, y: -10 }, rfore: { x: 40 }, lupper: { x: 50, y: 10 }, lfore: { x: 40 } } },
    { t: 1.78, flat: true, pose: { root: { tz: -0.36, ty: 1.86 }, rfootT: { ...sR, ty: 1.82 }, lfootT: { tx: -0.13, ty: 1.9 },
      spine: { x: -34 }, spine1: { x: -12 }, neck: { x: 22 }, head: { x: 14 },
      rupper: { x: 55, y: -10 }, rfore: { x: 45 }, lupper: { x: 55, y: 10 }, lfore: { x: 45 } } },
    { t: 2.15, pose: merge(READY, { root: { ty: 1.86, tz: -0.2 }, rfootT: { ty: 1.82 }, lfootT: { ty: 1.9 } }) },
    { t: 2.55, pose: merge(READY, { root: { ty: 1.86 }, rfootT: { ty: 1.82 }, lfootT: { ty: 1.92 } }) },
];

// Abertura: sai da rede andando de costas, virado para a levantadora, até a linha de ataque.
const openPose = (rootTy, r, l, extra = {}) => merge({
  root: { ty: rootTy, tz: -0.08, z: 16 },
  spine: { x: -16, z: -4 }, spine1: { x: -4 }, neck: { x: 8, z: 8 }, head: { x: 4, z: 10 },
  rfore: { x: 55 }, lfore: { x: 55 },
  rfootT: { tx: 0.11, ty: r[0], tz: r[1] }, rfoot: { x: r[2] },
  lfootT: { tx: -0.11, ty: l[0], tz: l[1] }, lfoot: { x: l[2] },
}, extra);
const swingR = { rupper: { x: 34, y: -8 }, lupper: { x: 4, y: 8 } }; // perna direita indo para trás: braço direito à frente
const swingL = { rupper: { x: 4, y: -8 }, lupper: { x: 34, y: 8 } };
const SPIKE_OPEN = [
  { t: 0, pose: merge(READY, { root: { ty: 1.6 }, lfootT: { ty: 1.66 }, rfootT: { ty: 1.56 } }) },
  // decide abrir: corpo sobe, vira para a levantadora e o pé direito sai para trás
  { t: 0.12, pose: openPose(1.5, [1.36, 0.1, -10], [1.66, 0, 0], { root: { tz: -0.1, z: 8 }, ...swingR }) },
  { t: 0.22, pose: openPose(1.25, [1.08, 0.01, -18], [1.6, 0.05, -25], swingR) },          // direito pousa de ponta
  { t: 0.33, pose: openPose(0.92, [1.08, 0, 0], [0.86, 0.12, -10], swingL) },             // esquerdo passa por trás
  { t: 0.44, pose: openPose(0.58, [1.0, 0.05, -25], [0.5, 0.01, -18], swingL) },
  { t: 0.55, pose: openPose(0.22, [0.22, 0.12, -10], [0.5, 0, 0], swingR) },
  { t: 0.66, pose: openPose(-0.12, [-0.12, 0.01, -18], [0.42, 0.05, -25], swingR) },
  { t: 0.77, pose: openPose(-0.46, [-0.12, 0, 0], [-0.48, 0.12, -10], swingL) },
  { t: 0.88, pose: openPose(-0.78, [-0.2, 0.05, -25], [-0.82, 0.01, -18], swingL) },
  { t: 1.0, pose: openPose(-1.08, [-1.12, 0.1, -10], [-0.82, 0, 0], swingR) },            // freando
  { t: 1.1, pose: openPose(-1.3, [-1.45, 0.01, -15], [-0.95, 0.05, -25], { root: { tz: -0.11 } }) },
  { t: 1.2, pose: openPose(-1.38, [-1.45, 0, 0], [-1.25, 0.01, -10], { root: { tz: -0.12, z: 10 } }) },
];
// Passada de 4 passos (direito, esquerdo, direito longo, esquerdo fecha), começando da preparação.
const APPROACH_STEPS = [
  // preparação: corpo baixo e solto, braços soltos, olhando a levantada
  { t: 1.35, flat: true, pose: { root: { ty: -1.38, tz: -0.14, z: 6 }, rfootT: { ...sR, ty: -1.45 }, lfootT: { ...sL, ty: -1.25 },
    spine: { x: -26 }, spine1: { x: -8 }, neck: { x: 14, z: 6 }, head: { x: 0, z: 8 },
    rupper: { x: 10, y: -8 }, lupper: { x: 10, y: 8 }, rfore: { x: 30 }, lfore: { x: 30 } } },
  // 1º passo (direito, curto e direcional): calcanhar toca, esquerdo empurra na ponta
  { t: 1.5, pose: { root: { ty: -1.22, tz: -0.13, z: 3 }, rfootT: { ...sR, ty: -1.18, tz: 0.08 }, rfoot: { x: 8 },
    lfootT: { ...sL, ty: -1.25, tz: 0.02 }, lfoot: { x: -22 },
    spine: { x: -26 }, spine1: { x: -8 }, neck: { x: 14, z: 3 }, head: { x: 4, z: 4 },
    rupper: { x: 0, y: -8 }, lupper: { x: 28, y: 8 }, rfore: { x: 30 }, lfore: { x: 40 } } },
  { t: 1.62, pose: { root: { ty: -1.0, tz: -0.15 }, rfootT: { ...sR, ty: -0.86 }, rfoot: { x: 22 },
    lfootT: { ...sL, ty: -1.2, tz: 0.06 }, lfoot: { x: -32 },
    spine: { x: -26 }, spine1: { x: -8 }, neck: { x: 14 }, head: { x: 8 },
    rupper: { x: -5, y: -8 }, lupper: { x: 30, y: 8 }, rfore: { x: 30 }, lfore: { x: 40 } } },
  // 2º passo (esquerdo, médio, acelerando): os dois braços vêm à frente para preparar o balanço
  { t: 1.76, pose: { root: { ty: -0.58, tz: -0.12 }, rfootT: { ...sR, ty: -0.86, tz: 0.01 }, rfoot: { x: -8 },
    lfootT: { ...sL, ty: -0.4, tz: 0.13 }, lfoot: { x: 10 },
    spine: { x: -26 }, spine1: { x: -8 }, neck: { x: 14 }, head: { x: 8 },
    rupper: { x: 30, y: -8 }, lupper: { x: 30, y: 8 }, rfore: { x: 40 }, lfore: { x: 40 } } },
  { t: 1.9, pose: { root: { ty: -0.12, tz: -0.16 }, rfootT: { ...sR, ty: -0.68, tz: 0.08 }, rfoot: { x: -38 },
    lfootT: { ...sL, ty: 0.05 }, lfoot: { x: 22 },
    spine: { x: -28 }, spine1: { x: -8 }, neck: { x: 16 }, head: { x: 10 },
    rupper: { x: 55, y: -8 }, lupper: { x: 55, y: 8 }, rfore: { x: 35 }, lfore: { x: 35 } } },
  // 3º passo (direito, o mais longo, com um pequeno voo): braços descem e vão todo para trás
  { t: 2.06, pose: { root: { ty: 0.5, tz: -0.1 }, rfootT: { ...sR, ty: 0.62, tz: 0.18 }, rfoot: { x: 15 },
    lfootT: { ...sL, ty: 0.12, tz: 0.12 }, lfoot: { x: -45 },
    spine: { x: -32 }, spine1: { x: -10 }, neck: { x: 18 }, head: { x: 14 },
    rupper: { x: -15, y: -10 }, lupper: { x: -15, y: 10 }, rfore: { x: 20 }, lfore: { x: 20 } } },
  { t: 2.22, pose: { root: { tz: -0.2, ty: 0.98 }, rfootT: { ...sR, ty: 1.32 }, rfoot: { x: 28 },
    lfootT: { ...sL, ty: 0.4, tz: 0.12 }, lfoot: { x: -40 },
    spine: { x: -32 }, spine1: { x: -10 }, neck: { x: 20 }, head: { x: 16 },
    rupper: { x: -45, y: -12 }, lupper: { x: -45, y: 12 }, rfore: { x: 15 }, lfore: { x: 15 } } },
];
// Jeito de correr da passada (visto em vídeo de saque viagem; o ataque usa a mesma): tronco quase em pé, rosto virado
// para a bola lá em cima e, no último passo, os dois braços altos para trás.
const SPIKE_APPROACH = APPROACH_STEPS.map((k, i) => ({ ...k, pose: { ...k.pose,
  spine: { x: [-14, -10, -12, -13, -14, -18, -24][i] }, spine1: { x: -3 }, neck: { ...k.pose.neck, x: 14 }, head: { ...k.pose.head, x: [22, 28, 30, 31, 31, 29, 26][i] },
  ...(i > 4 ? { rupper: { x: [-38, -72][i - 5], y: -14 }, lupper: { x: [-38, -72][i - 5], y: 14 } } : {}) } }));
// passadas próprias (chutada, central, china): o mesmo tronco em pé e olho na bola até plantar os pés
const upright = (a, until) => ({ ...a, keys: a.keys.map((k) => k.t > until ? k : ({ ...k, pose: { ...k.pose,
  spine: { ...k.pose.spine, x: Math.max((k.pose.spine?.x || 0) * 0.6, -22) }, spine1: { ...k.pose.spine1, x: Math.max(k.pose.spine1?.x || 0, -4) },
  head: { ...k.pose.head, x: Math.max((k.pose.head?.x || 0) + 10, 24) } } })) });
// o 4º passo (primeira chave de SPIKE_AIR, t 0.62) cai em 2.36
const SPIKE_AIR_DT = 2.36 - 0.62;
const SPIKE_BALL_AIR = [
  { t: 1.24, bone: "rhand", off: [0.13, 0.03, 0], fly: true },
  { t: 1.62, p: [0.25, 8.6, 0.11] },
];

const spike = {
  name: "VOL_spike", label: "Cortada (abrindo)", duration: +(2.55 + SPIKE_AIR_DT).toFixed(2), net: 2.5,
  desc: "Abre da rede andando de costas até a linha de ataque, prepara e faz a passada de 4 passos (direito, esquerdo, direito longo, esquerdo fecha). Pula, enverga no ar, bate no alto e cai amortecendo.",
  keys: [...SPIKE_OPEN, ...SPIKE_APPROACH, ...shiftKeys(SPIKE_AIR, SPIKE_AIR_DT)],
  ball: [
    { t: 1.3, p: [-2.8, 1.9, 2.4], fly: true },
    ...shiftBall(SPIKE_BALL_AIR, SPIKE_AIR_DT),
  ],
};

// Cortada sem passada: já está perto da rede, não abriu. Só desce armando os braços e pula no lugar.
const SPIKE_QUICK_DT = 0.5 - 0.7; // a chave mais baixa da freada (0.7) cai em 0.5
const spikeQuick = {
  name: "VOL_spike_quick", label: "Cortada sem passada", duration: +(2.55 + SPIKE_QUICK_DT).toFixed(2), net: 2.5,
  desc: "Para quando não dá tempo de abrir: parado perto da rede, desce jogando os braços para trás, pula no lugar, enverga, bate e cai.",
  keys: [
    { t: 0, pose: merge(READY, { root: { ty: 1.44 }, rfootT: { ...sR, ty: 1.4 }, lfootT: { tx: -0.13, ty: 1.58 } }) },
    { t: 0.24, pose: { root: { tz: -0.24, ty: 1.46, z: -6 }, rfootT: { ...sR, ty: 1.4 }, lfootT: { tx: -0.13, ty: 1.58 },
      spine: { x: -34 }, spine1: { x: -10 }, neck: { x: 22 }, head: { x: 16 },
      rupper: { x: -20, y: -12 }, lupper: { x: -20, y: 12 }, rfore: { x: 20 }, lfore: { x: 20 } } },
    ...shiftKeys(SPIKE_AIR.slice(1), SPIKE_QUICK_DT),
  ],
  ball: [
    { t: 0.3, p: [-1.0, 1.6, 1.9], fly: true },
    ...shiftBall(SPIKE_BALL_AIR, SPIKE_QUICK_DT),
  ],
};

// ------------------------------------------------------------------ saques
// Todos começam atrás da linha de fundo (y = 0 é onde o jogador está), rede a 9 m.
// mãos com mira (ver aim): palma para cima segurando a bola
const LHAND_HOLD = { aw: 1, dx: 0.3, dy: 0.95, dz: 0, nx: 0, ny: 0, nz: 1 };
const RHAND_HOLD = { aw: 1, dx: -0.3, dy: 0.95, dz: 0, nx: 0, ny: 0, nz: 1 };
const BALL_IN_L = { bone: "lhand", off: [0.1, 0.13, 0] };
const BALL_IN_R = { bone: "rhand", off: [0.1, 0.13, 0] };
// mão de bater do flutuante: aberta, dura, punho travado
const FLOAT_HIT = { rupper: { x: 158, y: -16 }, rfore: { x: 2 }, rhand: { x: 0 }, rfinger: { y: -50 }, rfinger1: { y: -10 } };

// Braço de saque. DRAW: puxando o arco, cotovelo recuando na altura do ombro. ARMED: cotovelo aberto para o lado e
// para trás, na altura do ombro, mão ao lado da orelha com a palma para a frente. LEAD: o cotovelo sobe e vai na frente,
// a mão ainda fica atrás. (alvo do punho a partir da base do pescoço; px/py/pz = para onde o cotovelo aponta)
const DRAW = { rupper: { x: 90, y: -50 }, rfore: { x: 110 }, rhandT: { tx: 0.33, ty: 0.12, tz: 0.06, w: 1, px: 1, py: -0.6, pz: -0.15 },
  rhand: { aw: 1, dx: -0.15, dy: 0.45, dz: 0.88, nx: -0.45, ny: 0.8, nz: -0.35 }, rfinger: { y: -30 } };
const ARMED = { rupper: { x: 120, y: -60 }, rfore: { x: 90 }, rhandT: { tx: 0.33, ty: -0.13, tz: 0.23, w: 1, px: 1, py: -0.55, pz: -0.35 },
  rhand: { aw: 1, dx: -0.05, dy: -0.2, dz: 0.98, nx: -0.12, ny: 0.97, nz: 0.2 }, rfinger: { y: -45 } };
const LEAD = { rupper: { x: 150, y: -35 }, rfore: { x: 60 }, rhandT: { tx: 0.29, ty: -0.03, tz: 0.36, w: 1, px: 1, py: 0.45, pz: -0.1 },
  rhand: { aw: 1, dx: 0, dy: -0.35, dz: 0.94, nx: -0.08, ny: 0.94, nz: 0.35 }, rfinger: { y: -48 } };
const RHAND_ON_BALL = { rhandT: { tx: 0.33, ty: 0.33, tz: -0.02, w: 1, px: 1, py: -0.6, pz: -0.4 }, rhand: { aw: 1, dx: -0.1, dy: 0.6, dz: 0.8, nx: -1, ny: 0, nz: 0 } };

// Saque por baixo: bola na mão esquerda na altura da cintura, braço direito em pêndulo, bate com o punho fechado.
const FIST = { rfinger: { y: 25 }, rfinger1: { y: 35 } };
const UNDER_L = { lhandT: { tx: 0.10, ty: 0.40, tz: -0.44, w: 1 }, lhand: LHAND_HOLD };
const serveUnder = {
  name: "VOL_serve_under", label: "Saque por baixo", duration: 2.5, net: 9,
  desc: "Joelhos dobrados e tronco inclinado, bola baixa na mão esquerda na frente do quadril direito. O braço direito vai esticado para trás como um pêndulo, a mão esquerda solta a bola um instante antes e o punho fechado bate por baixo e por trás dela, com o corpo subindo e o braço apontando o alvo.",
  keys: [
    // base: bola baixa, braço direito solto ao lado
    { t: 0, pose: { root: { tz: -0.17, z: -6 }, lfootT: { tx: -0.1, ty: 0.26 }, rfootT: { tx: 0.14, ty: -0.24 },
      spine: { x: -30, z: -4 }, spine1: { x: -8 }, neck: { x: 16 }, head: { x: 16 }, ...UNDER_L,
      rupper: { x: 14, y: -6 }, rfore: { x: 12 }, ...FIST } },
    // pêndulo para trás: braço esticado, tronco gira, peso no pé de trás, joelhos dobram mais
    { t: 0.5, flat: true, pose: { root: { ty: -0.12, tz: -0.24, z: -14 }, lfootT: { tx: -0.1, ty: 0.26 }, lfoot: { x: 8 }, rfootT: { tx: 0.14, ty: -0.24 },
      spine: { x: -36, z: -12 }, spine1: { x: -8 }, neck: { x: 20, z: 10 }, head: { x: 18, z: 6 }, ...UNDER_L,
      rupper: { x: -78, y: -8 }, rfore: { x: 3 }, ...FIST } },
    // braço desce, passo curto à frente; a mão esquerda dá um toquinho para cima e solta
    { t: 0.72, pose: { root: { ty: 0.06, tz: -0.25, z: -8 }, lfootT: { tx: -0.1, ty: 0.46, tz: 0.03 }, lfoot: { x: 14 }, rfootT: { tx: 0.14, ty: -0.24 },
      spine: { x: -36, z: -6 }, spine1: { x: -8 }, neck: { x: 22, z: 4 }, head: { x: 14 },
      lhandT: { tx: 0.12, ty: 0.42, tz: -0.40, w: 1 }, lhand: LHAND_HOLD,
      rupper: { x: -24, y: -6 }, rfore: { x: 2 }, ...FIST, rhandT: { tx: 0.17, ty: 0.36, tz: -0.50, w: 0 } } },
    // contato na altura da cintura, na frente do quadril direito, braço esticado
    { t: 0.86, pose: { root: { ty: 0.20, tz: -0.20, z: 0 }, lfootT: { tx: -0.1, ty: 0.5 }, rfootT: { tx: 0.14, ty: -0.22, tz: 0.03 }, rfoot: { x: -18 },
      spine: { x: -30, z: 2 }, spine1: { x: -8 }, neck: { x: 20 }, head: { x: 14 },
      lhandT: { tx: -0.10, ty: 0.36, tz: -0.42, w: 1 }, lhand: { aw: 1, dx: 0.1, dy: 0.9, dz: -0.2, nx: 0.5, ny: 0, nz: 0.85 },
      rupper: { x: 34 }, rfore: { x: 2 }, ...FIST, rhandT: { tx: 0.17, ty: 0.36, tz: -0.46, w: 1 }, rhand: { aw: 1, dx: 0, dy: 0.55, dz: -0.83, nx: 0, ny: 0.83, nz: 0.55 } } },
    // acompanha: o corpo sobe e o braço segue esticado apontando o alvo
    { t: 1.02, pose: { root: { ty: 0.34, tz: -0.09 }, lfootT: { tx: -0.1, ty: 0.5 }, rfootT: { tx: 0.14, ty: -0.12, tz: 0.06 }, rfoot: { x: -38 },
      spine: { x: -16, z: 4 }, spine1: { x: -4 }, neck: { x: 12 }, head: { x: 12 },
      lhandT: { tx: -0.10, ty: 0.36, tz: -0.42, w: 0 }, lupper: { x: 12, y: 16 }, lfore: { x: 30 },
      rhandT: { tx: 0.17, ty: 0.46, tz: -0.2, w: 0 }, rupper: { x: 98, y: -4 }, rfore: { x: 3 }, ...FIST } },
    { t: 1.18, pose: { root: { ty: 0.42, tz: -0.05 }, lfootT: { tx: -0.1, ty: 0.5 }, rfootT: { tx: 0.13, ty: 0.12, tz: 0.10 }, rfoot: { x: -34 },
      spine: { x: -10, z: 4 }, spine1: { x: -2 }, neck: { x: 8 }, head: { x: 12 },
      lupper: { x: 14, y: 14 }, lfore: { x: 34 }, rupper: { x: 122, y: -4 }, rfore: { x: 8 }, rfinger: { y: 5 }, rfinger1: { y: 15 } } },
    // passo do pé de trás e entra na quadra
    { t: 1.45, pose: { root: { ty: 0.56, tz: -0.11 }, lfootT: { tx: -0.1, ty: 0.5 }, rfootT: { tx: 0.12, ty: 0.70 },
      spine: { x: -18 }, spine1: { x: -6 }, neck: { x: 14 }, head: { x: 10 },
      lupper: { x: 28, y: 10 }, lfore: { x: 42 }, rupper: { x: 60, y: -6 }, rfore: { x: 35 } } },
    { t: 2.0, pose: merge(READY, { root: { ty: 0.62 }, lfootT: { ty: 0.66 }, rfootT: { ty: 0.60 } }) },
    { t: 2.5, pose: merge(READY, { root: { ty: 0.62 }, lfootT: { ty: 0.66 }, rfootT: { ty: 0.60 } }) },
  ],
  ball: [
    { t: 0, ...BALL_IN_L, hold: true },
    { t: 0.72, ...BALL_IN_L, fly: true },
    { t: 0.86, bone: "rhand", off: [0.08, 0.13, 0], fly: true },
    { t: 2.4, p: [0.3, 11, 0.11] },
  ],
};

const serve = {
  name: "VOL_serve", label: "Saque por cima", duration: 2.3, net: 9,
  desc: "Em pé (tipo tênis): lança com a mão esquerda, arma o braço, bate no alto com o punho quebrando (bola com giro) e acompanha o movimento, dando um passo à frente.",
  keys: [
    { t: 0, pose: { root: { tz: -0.03, z: 12 }, lfootT: { tx: -0.08, ty: 0.18 }, rfootT: { tx: 0.12, ty: -0.18 },
      spine: { x: -6, z: -8 }, lupper: { x: 55, y: -10 }, lfore: { x: 60 }, rupper: { x: 50, y: 12 }, rfore: { x: 70 } } },
    { t: 0.35, pose: { root: { tz: -0.1, z: 12 }, lfootT: { tx: -0.08, ty: 0.18 }, rfootT: { tx: 0.12, ty: -0.18 },
      spine: { x: -8, z: -12 }, lupper: { x: 40, y: -6 }, lfore: { x: 45 }, rupper: { x: 60, y: -10 }, rfore: { x: 80 } } },
    { t: 0.6, pose: { root: { tz: -0.02, z: 10 }, lfootT: { tx: -0.08, ty: 0.18 }, rfootT: { tx: 0.12, ty: -0.18 },
      spine: { x: 4, z: -18 }, spine1: { x: 6 }, neck: { x: 8, z: 10 }, head: { x: 20, z: 6 },
      lupper: { x: 160, y: 5 }, lfore: { x: 5 }, ...DRAW } },
    { t: 0.95, pose: { root: { tz: -0.02, ty: 0.05, z: 10 }, lfootT: { tx: -0.08, ty: 0.18 }, rfootT: { tx: 0.12, ty: -0.18, tz: 0.02 },
      spine: { x: 10, z: -24 }, spine1: { x: 8, z: -4 }, neck: { x: 4, z: 14 }, head: { x: 22, z: 8 },
      lupper: { x: 150, y: 6 }, lfore: { x: 10 }, ...ARMED } },
    { t: 1.09, pose: { root: { tz: -0.01, ty: 0.12, z: 4 }, lfootT: { tx: -0.08, ty: 0.18 }, rfootT: { tx: 0.12, ty: -0.16, tz: 0.04 }, rfoot: { x: -16 },
      spine: { x: 1, z: -5 }, spine1: { x: 3 }, neck: { x: 6, z: 3 }, head: { x: 19, z: 3 },
      lupper: { x: 100, y: 9 }, lfore: { x: 42 }, ...LEAD } },
    { t: 1.18, flat: true, pose: { root: { tz: 0.0, ty: 0.18, z: 0 }, lfootT: { tx: -0.08, ty: 0.18 }, rfootT: { tx: 0.12, ty: -0.12, tz: 0.06 }, rfoot: { x: -30 },
      spine: { x: -10, z: 10 }, spine1: { x: -4, z: 2 }, neck: { x: 8, z: -6 }, head: { x: 16 },
      lupper: { x: 50, y: 10 }, lfore: { x: 70 }, rupper: { x: 168, y: -12 }, rfore: { x: 6 }, rhand: { x: -15 }, rfinger: { y: -50 } } },
    { t: 1.5, pose: { root: { tz: -0.06, ty: 0.32 }, lfootT: { tx: -0.08, ty: 0.18 }, rfootT: { tx: 0.12, ty: 0.25, tz: 0.08 },
      spine: { x: -20, z: 14 }, spine1: { x: -8 }, neck: { x: 12 }, head: { x: 10 },
      lupper: { x: 30, y: 10 }, lfore: { x: 50 }, rupper: { x: 50, y: 18 }, rfore: { x: 30 } } },
    { t: 1.8, pose: merge(READY, { root: { ty: 0.42, tz: -0.12 }, lfootT: { ty: 0.24 }, rfootT: { ty: 0.5 } }) },
    { t: 2.3, pose: merge(READY, { root: { ty: 0.42 }, lfootT: { ty: 0.36 }, rfootT: { ty: 0.48 } }) },
  ],
  ball: [
    { t: 0, bone: "lhand", off: [0.13, 0.06, 0], hold: true },
    { t: 0.6, bone: "lhand", off: [0.13, 0.06, 0], fly: true },
    { t: 1.18, bone: "rhand", off: [0.13, 0.03, 0], fly: true },
    { t: 2.0, p: [0.6, 13, 1.6] },
  ],
};


// Saque flutuante (parado): braço já armado antes do lançamento, lançamento baixo, batida seca no meio
// da bola e o braço PARA (sem acompanhar), para a bola não girar.
const floatStand = (extra) => merge({
  root: { tz: -0.04, z: 10 }, lfootT: { tx: -0.08, ty: 0.2 }, rfootT: { tx: 0.13, ty: -0.18 },
  spine: { x: -8, z: -8 }, spine1: { x: -2 }, neck: { x: 6, z: 6 }, head: { x: 10, z: 4 },
  lhandT: { tx: 0.14, ty: 0.36, tz: -0.08, w: 1 }, lhand: LHAND_HOLD,
  rupper: { x: 60, y: -20 }, rfore: { x: 80 },
}, extra);
const serveFloat = {
  name: "VOL_serve_float", label: "Saque flutuante", duration: 2.3, net: 9,
  desc: "Bola na frente do ombro direito com as duas mãos. Puxa o cotovelo para trás na altura do ombro (arco e flecha), lança baixo, dá um passo curto, bate seco no meio da bola com a mão dura e o braço para apontando o alvo, sem acompanhar.",
  keys: [
    { t: 0, pose: floatStand(RHAND_ON_BALL) },
    { t: 0.24, flat: true, pose: floatStand({ root: { tz: -0.08 }, ...RHAND_ON_BALL }) },
    { t: 0.42, pose: floatStand({ root: { tz: -0.07 }, spine: { z: -14 }, ...DRAW }) },
    // lançamento curto: a mão esquerda sobe e solta a bola na frente do ombro direito
    { t: 0.62, pose: floatStand({ root: { tz: -0.02, ty: 0.04 },
      lhandT: { tx: 0.18, ty: 0.38, tz: 0.3, w: 1 }, lhand: { aw: 1, dx: 0.1, dy: 0.9, dz: 0.4, nx: 0, ny: -0.4, nz: 0.9 },
      ...ARMED, spine: { x: -2, z: -22 }, neck: { x: 4, z: 14 }, head: { x: 18, z: 8 } }) },
    // passo curto com o pé esquerdo; braço esquerdo aponta a bola, cotovelo direito alto
    { t: 0.8, pose: { root: { tz: -0.02, ty: 0.16, z: 6 }, lfootT: { tx: -0.08, ty: 0.42, tz: 0.04 }, lfoot: { x: 12 }, rfootT: { tx: 0.13, ty: -0.18 },
      spine: { x: 6, z: -26 }, spine1: { x: 6 }, neck: { x: 0, z: 16 }, head: { x: 18, z: 8 },
      lhandT: { tx: 0.18, ty: 0.38, tz: 0.3, w: 0 }, lupper: { x: 150, y: 6 }, lfore: { x: 10 },
      ...ARMED } },
    // o tronco gira, o cotovelo vai na frente e o braço esquerdo recolhe
    { t: 0.88, pose: { root: { tz: -0.01, ty: 0.22, z: 3 }, lfootT: { tx: -0.08, ty: 0.45 }, rfootT: { tx: 0.13, ty: -0.17, tz: 0.02 }, rfoot: { x: -14 },
      spine: { x: 1, z: -6 }, spine1: { x: 4 }, neck: { x: 3, z: 3 }, head: { x: 16, z: 2 },
      lupper: { x: 100, y: 10 }, lfore: { x: 45 }, ...LEAD } },
    // batida firme no centro da bola: braço estica à frente do ombro, punho travado
    { t: 0.95, flat: true, pose: { root: { tz: 0.0, ty: 0.26 }, lfootT: { tx: -0.08, ty: 0.45 }, rfootT: { tx: 0.13, ty: -0.14, tz: 0.04 }, rfoot: { x: -28 },
      spine: { x: -4, z: 6 }, neck: { x: 6, z: -4 }, head: { x: 14 },
      lupper: { x: 60, y: 10 }, lfore: { x: 70 }, ...FLOAT_HIT } },
    // PARA: sem acompanhar, a mão fica apontando o alvo
    { t: 1.15, flat: true, pose: { root: { tz: 0.0, ty: 0.3 }, lfootT: { tx: -0.08, ty: 0.45 }, rfootT: { tx: 0.13, ty: -0.12, tz: 0.04 }, rfoot: { x: -28 },
      spine: { x: -6, z: 6 }, neck: { x: 6, z: -4 }, head: { x: 12 },
      lupper: { x: 45, y: 10 }, lfore: { x: 70 }, ...FLOAT_HIT, rupper: { x: 140, y: -14 } } },
    { t: 1.45, pose: { root: { ty: 0.42, tz: -0.08 }, lfootT: { tx: -0.08, ty: 0.45 }, rfootT: { tx: 0.12, ty: 0.5 },
      spine: { x: -16 }, neck: { x: 12 }, head: { x: 10 },
      lupper: { x: 35, y: 10 }, lfore: { x: 45 }, rupper: { x: 60, y: -10 }, rfore: { x: 35 } } },
    { t: 1.9, pose: merge(READY, { root: { ty: 0.5 }, lfootT: { ty: 0.56 }, rfootT: { ty: 0.46 } }) },
    { t: 2.3, pose: merge(READY, { root: { ty: 0.5 }, lfootT: { ty: 0.56 }, rfootT: { ty: 0.46 } }) },
  ],
  ball: [
    { t: 0, ...BALL_IN_L, hold: true },
    { t: 0.62, ...BALL_IN_L, fly: true },
    { t: 0.95, bone: "rhand", off: [0.13, 0.08, 0], fly: true },
    { t: 2.0, p: [0.2, 13, 0.7] },
  ],
};

// Flutuante saltando: passada própria, curta e ritmada (esquerdo, direito + lançamento, esquerdo e salto
// de um pé só, como uma bandeja), salto baixo e para a frente, braço armado cedo, sem balanço dos braços.
const serveJumpFloat = {
  name: "VOL_serve_jumpfloat", label: "Saque flutuante saltando", duration: 2.7, net: 9,
  desc: "Passada curta e ritmada: esquerdo, direito lançando a bola baixa com a mão esquerda, esquerdo e salto de um pé só com o joelho direito subindo. Salto baixo para a frente, braço armado desde o lançamento, batida seca sem acompanhar e queda andando para dentro.",
  keys: [
    // em pé, bola na mão esquerda na altura do peito, mão direita apoiando ao lado
    { t: 0, pose: { root: { ty: -2.0, tz: -0.04 }, lfootT: { tx: -0.1, ty: -1.92 }, rfootT: { tx: 0.12, ty: -2.06 },
      spine: { x: -10 }, neck: { x: 6 }, head: { x: 8 },
      lhandT: { tx: 0.0, ty: 0.38, tz: -0.24, w: 1 }, lhand: LHAND_HOLD,
      rhandT: { tx: 0.2, ty: 0.36, tz: -0.18, w: 1 }, rhand: { aw: 1, dx: -0.1, dy: 0.6, dz: 0.8, nx: -1, ny: 0, nz: 0 } } },
    // 1º passo (esquerdo, curto, dá o ritmo)
    { t: 0.3, pose: { root: { ty: -1.78, tz: -0.07 }, lfootT: { tx: -0.1, ty: -1.55 }, lfoot: { x: 15 }, rfootT: { tx: 0.12, ty: -2.0, tz: 0.04 }, rfoot: { x: -25 },
      spine: { x: -12 }, neck: { x: 8 }, head: { x: 8 },
      lhandT: { tx: 0.0, ty: 0.38, tz: -0.24, w: 1 }, lhand: LHAND_HOLD,
      rhandT: { tx: 0.2, ty: 0.36, tz: -0.18, w: 1 }, rhand: { aw: 1, dx: -0.1, dy: 0.6, dz: 0.8, nx: -1, ny: 0, nz: 0 } } },
    // 2º passo (direito) e lançamento: a mão esquerda empurra a bola para cima e à frente; braço direito sobe armado
    { t: 0.58, pose: { root: { ty: -1.2, tz: -0.08, z: 4 }, rfootT: { tx: 0.12, ty: -0.95 }, rfoot: { x: 18 }, lfootT: { tx: -0.1, ty: -1.45, tz: 0.06 }, lfoot: { x: -30 },
      spine: { x: -8, z: -8 }, spine1: { x: 2 }, neck: { x: 4, z: 6 }, head: { x: 16 },
      lhandT: { tx: 0.12, ty: 0.42, tz: 0.25, w: 1 }, lhand: { aw: 1, dx: 0.1, dy: 0.9, dz: 0.4, nx: 0, ny: -0.4, nz: 0.9 },
      ...DRAW } },
    // 3º passo (esquerdo): apoio da impulsão, quadril baixa um pouco
    { t: 0.8, pose: { root: { ty: -0.6, tz: -0.12, z: -4 }, lfootT: { tx: -0.1, ty: -0.42 }, lfoot: { x: 18 }, rfootT: { tx: 0.12, ty: -0.85, tz: 0.08 }, rfoot: { x: -35 },
      spine: { x: -2, z: -22 }, spine1: { x: 4 }, neck: { x: 4, z: 14 }, head: { x: 18, z: 7 },
      lhandT: { tx: 0.12, ty: 0.42, tz: 0.25, w: 0 }, lupper: { x: 150, y: 8 }, lfore: { x: 10 },
      ...ARMED } },
    // saída de um pé: perna esquerda estende, joelho direito sobe, corpo vai para a frente
    { t: 0.94, pose: { root: { ty: -0.32, tz: 0.08 }, lfootT: { tx: -0.1, ty: -0.42, tz: 0.06 }, lfoot: { x: -40 },
      rfootT: ankle("r", { ty: -0.32, tz: 0.08 }, [0.12, 0.12, -0.55]), rfoot: { x: -15 },
      spine: { x: 5, z: -26 }, spine1: { x: 5 }, neck: { x: 3, z: 16 }, head: { x: 18, z: 8 },
      lupper: { x: 155, y: 8 }, lfore: { x: 8 }, ...ARMED } },
    // no ar: tronco gira, cotovelo na frente, braço esquerdo recolhe
    { t: 1.06, pose: { root: { ty: -0.1, tz: 0.31 },
      rfootT: ankle("r", { ty: -0.1, tz: 0.31 }, [0.12, 0.1, -0.58]), rfoot: { x: -18 },
      lfootT: ankle("l", { ty: -0.1, tz: 0.31 }, [-0.1, -0.16, -0.79]), lfoot: { x: -36 },
      spine: { x: 1, z: -6 }, spine1: { x: 3 }, neck: { x: 4, z: 3 }, head: { x: 16, z: 2 },
      lupper: { x: 105, y: 10 }, lfore: { x: 40 }, ...LEAD } },
    // topo do salto (baixo) e batida seca: braço estica à frente do ombro, punho travado
    { t: 1.14, flat: true, pose: { root: { ty: 0.06, tz: 0.36 },
      rfootT: ankle("r", { ty: 0.06, tz: 0.36 }, [0.12, 0.06, -0.62]), rfoot: { x: -20 },
      lfootT: ankle("l", { ty: 0.06, tz: 0.36 }, [-0.1, -0.18, -0.78]), lfoot: { x: -30 },
      spine: { x: -4, z: 6 }, neck: { x: 6, z: -4 }, head: { x: 14 },
      lupper: { x: 60, y: 10 }, lfore: { x: 70 }, ...FLOAT_HIT } },
    // braço para seco apontando o alvo; o corpo continua indo para a frente e descendo
    { t: 1.3, pose: { root: { ty: 0.34, tz: 0.18 },
      rfootT: ankle("r", { ty: 0.34, tz: 0.18 }, [0.12, 0.0, -0.74]), rfoot: { x: -20 },
      lfootT: ankle("l", { ty: 0.34, tz: 0.18 }, [-0.1, 0.06, -0.8]), lfoot: { x: -25 },
      spine: { x: -8, z: 4 }, neck: { x: 8 }, head: { x: 12 },
      lupper: { x: 45, y: 10 }, lfore: { x: 70 }, ...FLOAT_HIT, rupper: { x: 140, y: -14 } } },
    // queda no pé esquerdo, à frente
    { t: 1.44, pose: { root: { ty: 0.55, tz: -0.08 }, lfootT: { tx: -0.1, ty: 0.75, tz: 0.02 }, lfoot: { x: -10 },
      rfootT: { tx: 0.12, ty: 0.4, tz: 0.14 }, rfoot: { x: -20 },
      spine: { x: -18 }, neck: { x: 12 }, head: { x: 10 },
      lupper: { x: 40, y: 10 }, lfore: { x: 50 }, rupper: { x: 100, y: -10 }, rfore: { x: 20 } } },
    // passo de direita para equilibrar e entrar na quadra
    { t: 1.66, pose: { root: { ty: 0.95, tz: -0.14 }, rfootT: { tx: 0.12, ty: 1.15 }, rfoot: { x: 15 },
      lfootT: { tx: -0.1, ty: 0.75, tz: 0.04 }, lfoot: { x: -25 },
      spine: { x: -22 }, neck: { x: 14 }, head: { x: 10 },
      lupper: { x: 50, y: 10 }, lfore: { x: 45 }, rupper: { x: 50, y: -10 }, rfore: { x: 40 } } },
    { t: 2.1, pose: merge(READY, { root: { ty: 1.3 }, lfootT: { ty: 1.4 }, rfootT: { ty: 1.25 } }) },
    { t: 2.7, pose: merge(READY, { root: { ty: 1.3 }, lfootT: { ty: 1.4 }, rfootT: { ty: 1.25 } }) },
  ],
  ball: [
    { t: 0, ...BALL_IN_L, hold: true },
    { t: 0.58, ...BALL_IN_L, fly: true },
    { t: 1.14, bone: "rhand", off: [0.13, 0.08, 0], fly: true },
    { t: 2.2, p: [0.3, 14, 0.8] },
  ],
};

// Viagem: lança alto e à frente com a mão direita (com giro), faz a passada completa de 4 passos da cortada,
// pula longe para dentro, enverga e bate forte com o punho quebrando.
const JUMP_DT = 0.78 - 1.35;  // a preparação da passada cai em 0.78
const JUMP_DY = -1.0;         // tudo 1 m mais para trás que a cortada
const JUMP_L = { lhandT: { tx: -0.08, ty: 0.42, tz: -0.30, w: 1 }, lhand: { aw: 1, dx: 0.25, dy: 0.9, dz: 0.3, nx: 0.9, ny: -0.2, nz: 0.3 } };
const serveJump = {
  name: "VOL_serve_jump", label: "Saque viagem", duration: +(2.55 + SPIKE_AIR_DT + JUMP_DT).toFixed(2), net: 9,
  desc: "Dobra os joelhos e lança a bola alta e à frente com o braço direito esticado, dando giro com os dedos. Faz a passada de 4 passos da cortada, pula para dentro da quadra, enverga, bate forte com o punho quebrando e cai amortecendo.",
  keys: [
    // em pé bem atrás, bola na frente do quadril: a direita por baixo, a esquerda só apoia
    { t: 0, pose: { root: { ty: -2.4, tz: -0.05 }, rfootT: { tx: 0.11, ty: -2.45 }, lfootT: { tx: -0.11, ty: -2.27 },
      spine: { x: -14 }, neck: { x: 6 }, head: { x: 6 },
      rhandT: { tx: 0.12, ty: 0.38, tz: -0.36, w: 1 }, rhand: RHAND_HOLD, ...JUMP_L } },
    // inclina bem o tronco e dobra os joelhos: a bola desce até perto dos joelhos
    { t: 0.34, flat: true, pose: { root: { ty: -2.52, tz: -0.23 }, rfootT: { tx: 0.11, ty: -2.45 }, lfootT: { tx: -0.11, ty: -2.27 },
      spine: { x: -50 }, spine1: { x: -14 }, neck: { x: 16 }, head: { x: 8 },
      rhandT: { tx: 0.12, ty: 0.24, tz: -0.50, w: 1 }, rhand: RHAND_HOLD, ...JUMP_L } },
    // o braço sobe esticado bem na frente do ombro, empurrado pelas pernas
    { t: 0.52, pose: { root: { ty: -2.40, tz: -0.10 }, rfootT: { tx: 0.11, ty: -2.45 }, lfootT: { tx: -0.11, ty: -2.27 },
      spine: { x: -22 }, spine1: { x: -4 }, neck: { x: 10 }, head: { x: 14 },
      rhandT: { tx: 0.17, ty: 0.53, tz: -0.06, w: 1 }, rhand: { aw: 1, dx: 0, dy: 1, dz: 0.05, nx: 0, ny: -0.05, nz: 1 },
      lhandT: { tx: -0.08, ty: 0.42, tz: -0.22, w: 0 }, lupper: { x: 35, y: 8 }, lfore: { x: 25 } } },
    // solta no alto, braço todo esticado, na ponta dos pés; os dedos puxam a bola (giro para a frente)
    { t: 0.72, pose: { root: { ty: -2.33, tz: 0.02 }, rfootT: { tx: 0.11, ty: -2.45, tz: 0.05 }, rfoot: { x: -30 }, lfootT: { tx: -0.11, ty: -2.27, tz: 0.02 }, lfoot: { x: -14 },
      spine: { x: 6 }, spine1: { x: 6 }, neck: { x: 6 }, head: { x: 30 },
      rhandT: { tx: 0.18, ty: 0.34, tz: 0.44, w: 1 }, rhand: { aw: 1, dx: 0, dy: 0.72, dz: 0.70, nx: 0, ny: -0.70, nz: 0.72 },
      lupper: { x: 10, y: 10 }, lfore: { x: 25 } } },
    // o punho termina de quebrar e o corpo já cai para a frente para a passada, olho na bola
    { t: 0.84, pose: { root: { ty: -2.27, tz: -0.06 }, rfootT: { tx: 0.11, ty: -2.42, tz: 0.04 }, rfoot: { x: -22 }, lfootT: { tx: -0.11, ty: -2.25 }, lfoot: { x: -8 },
      spine: { x: -4 }, spine1: { x: 2 }, neck: { x: 10 }, head: { x: 34 },
      rhandT: { tx: 0.18, ty: 0.34, tz: 0.44, w: 0 }, rupper: { x: 145, y: -8 }, rfore: { x: 8 }, rhand: { x: -20 }, lupper: { x: 12, y: 10 }, lfore: { x: 28 } } },
    // a mesma passada da cortada; o braço do lançamento desce devagar e a cabeça fica mais para cima (bola bem alta)
    ...shiftKeys(SPIKE_APPROACH.slice(1), JUMP_DT, JUMP_DY).map((k, i) => ({ ...k, pose: { ...k.pose, head: { x: [34, 34, 33, 32, 30, 26][i] },
      ...(i < 2 ? { rupper: { x: [112, 52][i], y: -8 }, rfore: { x: [40, 50][i] } } : {}) } })),
    ...shiftKeys(SPIKE_AIR, SPIKE_AIR_DT + JUMP_DT, JUMP_DY),
  ],
  ball: [
    { t: 0, ...BALL_IN_R, hold: true },
    { t: 0.72, ...BALL_IN_R, fly: true },
    ...shiftBall([{ t: 1.24, bone: "rhand", off: [0.13, 0.03, 0], fly: true }], SPIKE_AIR_DT + JUMP_DT),
    { t: +(1.24 + SPIKE_AIR_DT + JUMP_DT + 0.75).toFixed(2), p: [0.4, 13, 0.11] },
  ],
};

// ------------------------------------------------------------------ bloqueio
const BLOCK_ARMS = { rupper: { x: 112, y: -14 }, lupper: { x: 112, y: 14 }, rfore: { x: 45 }, lfore: { x: 45 },
  rfinger: { y: -55 }, lfinger: { y: 55 } };
const block = {
  name: "VOL_block", label: "Bloqueio", duration: 1.45,
  desc: "Mãos na altura da cabeça, agacha, sobe com os braços esticados invadindo por cima da rede e cai.",
  keys: [
    { t: 0, pose: merge(BLOCK_ARMS, { root: { tz: -0.08 }, lfootT: { tx: -0.12 }, rfootT: { tx: 0.12 }, spine: { x: -4 }, head: { x: 6 } }) },
    { t: 0.25, pose: merge(BLOCK_ARMS, { root: { tz: -0.3, ty: -0.03 }, lfootT: { tx: -0.12 }, rfootT: { tx: 0.12 }, spine: { x: -14 }, spine1: { x: -4 }, neck: { x: 8 }, head: { x: 10 },
      rupper: { x: 100 }, lupper: { x: 100 }, rfore: { x: 60 }, lfore: { x: 60 } }) },
    { t: 0.48, pose: merge(BLOCK_ARMS, { root: { tz: 0.5 }, lfootT: { tx: -0.12, ty: -0.04, tz: 0.5 }, rfootT: { tx: 0.12, ty: -0.04, tz: 0.5 }, spine: { x: 0 }, head: { x: 8 },
      rupper: { x: 168, y: -10 }, lupper: { x: 168, y: 10 }, rfore: { x: 6 }, lfore: { x: 6 }, rhand: { x: 10 }, lhand: { x: 10 } }) },
    { t: 0.72, flat: true, pose: merge(BLOCK_ARMS, { root: { tz: 0.58, ty: 0.03 }, lfootT: { tx: -0.12, ty: -0.1, tz: 0.66 }, rfootT: { tx: 0.12, ty: -0.1, tz: 0.66 }, spine: { x: -6 }, spine1: { x: -4 }, head: { x: 4 },
      rupper: { x: 150, y: -10 }, lupper: { x: 150, y: 10 }, rfore: { x: 4 }, lfore: { x: 4 }, rhand: { x: 30 }, lhand: { x: 30 } }) },
    { t: 1.05, flat: true, pose: merge(BLOCK_ARMS, { root: { tz: -0.26 }, lfootT: { tx: -0.12 }, rfootT: { tx: 0.12 }, spine: { x: -14 }, spine1: { x: -4 }, neck: { x: 8 }, head: { x: 10 },
      rupper: { x: 95 }, lupper: { x: 95 }, rfore: { x: 50 }, lfore: { x: 50 } }) },
    { t: 1.45, pose: merge(BLOCK_ARMS, { root: { tz: -0.08 }, lfootT: { tx: -0.12 }, rfootT: { tx: 0.12 }, spine: { x: -4 }, head: { x: 6 } }) },
  ],
  ball: [
    { t: 0.3, p: [0.0, 4.0, 3.1], fly: true },
    { t: 0.72, bone: "rhand", off: [0.12, 0.08, 0.1], fly: true },
    { t: 1.3, p: [0.2, 3.0, 0.11] },
  ],
};

// ------------------------------------------------------------------ defesa caindo para trás
// Cortada forte: recebe de manchete bem baixo e deixa o corpo ir para trás, senta, rola de costas
// para amortecer o impacto e volta de pé.
const digRoll = {
  name: "VOL_dig_roll", label: "Defesa caindo para trás", duration: 2.75,
  desc: "Cortada forte: manchete bem baixa, o corpo cede para trás, senta, rola de costas amortecendo e levanta.",
  keys: [
    { t: 0, pose: READY },
    { t: 0.14, pose: merge(READY, platform(0.42, -0.36), {
      root: { tz: -0.32 }, rfootT: { tx: 0.2, ty: 0.04 }, lfootT: { tx: -0.2, ty: 0.08 }, spine: { x: -24 }, neck: { x: 8 }, head: { x: 2 } }) },
    // contato com bola pesada: braços cedem, peso já vai para trás
    { t: 0.24, flat: true, pose: merge(READY, platform(0.4, -0.32), {
      root: { tz: -0.38, ty: -0.06, x: 8 }, rfootT: { tx: 0.2, ty: 0.04 }, lfootT: { tx: -0.2, ty: 0.08 },
      spine: { x: -14 }, spine1: { x: -4 }, neck: { x: 4 }, head: { x: -4 } }) },
    // descendo para sentar, pés plantados, plataforma ainda formada
    { t: 0.46, pose: merge(platform(0.42, -0.1), {
      root: { tz: -0.66, ty: -0.26, x: 22 }, rfootT: { tx: 0.2, ty: 0.04 }, lfootT: { tx: -0.2, ty: 0.08 },
      spine: { x: -10 }, spine1: { x: -6 }, neck: { x: 10 }, head: { x: 4 } }) },
    // sentou: bumbum no chão, joelhos para cima
    { t: 0.62, pose: merge(platform(0.36, 0.17), {
      root: { tz: LYING + 0.02, ty: -0.42, x: 38 }, rfootT: { tx: 0.18, ty: 0.02 }, lfootT: { tx: -0.18, ty: 0.06 },
      spine: { x: -16 }, spine1: { x: -8 }, neck: { x: 14 }, head: { x: 10 } }) },
    // solta as mãos por cima dos joelhos e abre os braços
    { t: 0.75, pose: { root: { tz: LYING + 0.02, ty: -0.47, x: 65 },
      rfootT: { tx: 0.17, ty: -0.02, tz: 0.16 }, lfootT: { tx: -0.17, ty: 0.02, tz: 0.14 }, spine: { x: -18 }, spine1: { x: -9 }, neck: { x: 0 }, head: { x: 2 },
      rupper: { x: 60, y: -35 }, lupper: { x: 60, y: 35 }, rfore: { x: 25 }, lfore: { x: 25 },
      rhandT: { tx: 0.34, ty: 0.26, tz: 0.34, w: 1, px: 1, py: -0.2, pz: -0.4 }, lhandT: { tx: -0.34, ty: 0.26, tz: 0.34, w: 1, px: -1, py: -0.2, pz: -0.4 } } },
    // rola de costas: costas no chão, pernas sobem dobradas, braços abrem para frear
    { t: 0.88, pose: { root: { tz: LYING + 0.02, ty: -0.5, x: 92 },
      rfootT: ankle("r", { tz: LYING, ty: -0.5 }, [0.14, 0.2, 0.46]), lfootT: ankle("l", { tz: LYING, ty: -0.5 }, [-0.14, 0.24, 0.42]),
      spine: { x: -18 }, spine1: { x: -10 }, neck: { x: -20 }, head: { x: -10 },
      rupper: { x: 20, y: -45 }, lupper: { x: 20, y: 45 }, rfore: { x: 30 }, lfore: { x: 30 },
      rhandT: { tx: 0.3, ty: 0.1, tz: -0.25, w: 0 }, lhandT: { tx: -0.3, ty: 0.1, tz: -0.25, w: 0 } } },
    // ponto máximo do rolamento: pernas passam por cima, peso nos ombros
    { t: 1.08, flat: true, pose: { root: { tz: LYING + 0.08, ty: -0.56, x: 118 },
      rfootT: ankle("r", { tz: LYING + 0.08, ty: -0.56 }, [0.14, -0.05, 0.6]), lfootT: ankle("l", { tz: LYING + 0.08, ty: -0.56 }, [-0.14, -0.02, 0.58]),
      spine: { x: -22 }, spine1: { x: -12 }, neck: { x: -26 }, head: { x: -14 },
      rupper: { x: 10, y: -40 }, lupper: { x: 10, y: 40 }, rfore: { x: 30 }, lfore: { x: 30 } } },
    // volta balançando: costas, depois senta de novo
    { t: 1.36, pose: { root: { tz: LYING + 0.02, ty: -0.5, x: 70 },
      rfootT: ankle("r", { tz: LYING, ty: -0.5 }, [0.15, 0.4, 0.2]), lfootT: ankle("l", { tz: LYING, ty: -0.5 }, [-0.15, 0.42, 0.2]),
      spine: { x: -26 }, spine1: { x: -10 }, neck: { x: 10 }, head: { x: 8 },
      rupper: { x: 50, y: -10 }, lupper: { x: 50, y: 10 }, rfore: { x: 40 }, lfore: { x: 40 } } },
    { t: 1.6, pose: { root: { tz: LYING + 0.04, ty: -0.44, x: 30 }, rfootT: { tx: 0.16, ty: -0.12 }, lfootT: { tx: -0.16, ty: -0.08 },
      spine: { x: -30 }, spine1: { x: -12 }, neck: { x: 16 }, head: { x: 10 },
      rupper: { x: 75, y: -8 }, lupper: { x: 75, y: 8 }, rfore: { x: 30 }, lfore: { x: 30 } } },
    // agachado, peso nos pés, tronco à frente com braços à frente para equilibrar
    { t: 1.9, pose: { root: { tz: -0.56, ty: -0.24, x: 0 }, rfootT: { tx: 0.16, ty: -0.12 }, lfootT: { tx: -0.16, ty: -0.08 },
      spine: { x: -44 }, spine1: { x: -14 }, neck: { x: 24 }, head: { x: 16 },
      rupper: { x: 85, y: -8 }, lupper: { x: 85, y: 8 }, rfore: { x: 25 }, lfore: { x: 25 } } },
    { t: 2.3, pose: merge(READY, { root: { ty: -0.16, tz: -0.22 }, rfootT: { ty: -0.12 }, lfootT: { ty: -0.06 } }) },
    { t: 2.75, pose: merge(READY, { root: { ty: -0.14 }, rfootT: { ty: -0.12 }, lfootT: { ty: -0.04 } }) },
  ],
  ball: [
    { t: 0, p: [0.1, 6.5, 2.6], fly: true },
    { t: 0.24, bone: "rfore", off: [0.2, 0, 0], woff: [-0.03, 0.04, 0.1], fly: true },
    { t: 1.2, p: [0, 1.5, 4.0] },
  ],
};

// ------------------------------------------------------------------ peixinho
// Duas passadas, impulsão na perna esquerda, voa quase na horizontal com o braço direito
// esticado sob a bola, apoia as mãos, desliza de peito/barriga com as pernas para cima e levanta.
const diveRoot = (ty, tz, x) => ({ ty, tz, x });
const PRONE_HANDS = (ty, tz) => ({
  rhandT: { tx: 0.26, ty, tz, w: 1, px: 1, py: -1, pz: 0 }, lhandT: { tx: -0.26, ty, tz, w: 1, px: -1, py: -1, pz: 0 },
  ...aim([0.15, 1, 0], [0, 0, -1]), rfinger: { y: -60 }, lfinger: { y: 24 }, rfinger1: { y: -5 }, lfinger1: { y: 5 },
});
const dive = {
  name: "VOL_dive", label: "Peixinho", duration: 2.9,
  desc: "Corre dois passos, se joga de frente quase na horizontal com o braço esticado sob a bola, apoia as mãos, desliza de peito e levanta.",
  keys: [
    { t: 0, pose: READY },
    // passo direito
    { t: 0.18, pose: merge(READY, { root: { tz: -0.24, ty: 0.3 }, rfootT: { tx: 0.12, ty: 0.48 }, rfoot: { x: 18 },
      lfootT: { tx: -0.12, ty: 0.02, tz: 0.05 }, lfoot: { x: -30 }, spine: { x: -32 },
      rupper: { x: 10, y: -8 }, lupper: { x: 70, y: 8 } }) },
    // passada longa da esquerda, bem baixa (perna de impulsão), braços atrás
    { t: 0.38, pose: { root: { tz: -0.42, ty: 0.92 }, lfootT: { tx: -0.12, ty: 1.12 }, lfoot: { x: 10 },
      rfootT: { tx: 0.12, ty: 0.55, tz: 0.06 }, rfoot: { x: -35 },
      spine: { x: -44 }, spine1: { x: -12 }, neck: { x: 28 }, head: { x: 20 },
      rupper: { x: -30, y: -10 }, lupper: { x: -30, y: 10 }, rfore: { x: 20 }, lfore: { x: 20 } } },
    // impulsão: corpo se joga à frente, braços disparam à frente, perna direita estica para trás
    { t: 0.52, pose: { root: diveRoot(1.3, -0.44, -40), lfootT: { tx: -0.12, ty: 1.14, tz: 0.04 }, lfoot: { x: -45 },
      rfootT: ankle("r", { tz: -0.44, ty: 1.3 }, [0.12, -0.75, -0.25]),
      spine: { x: -14 }, spine1: { x: -6 }, neck: { x: 30 }, head: { x: 26 },
      rupper: { x: 150, y: -10 }, lupper: { x: 140, y: 10 }, rfore: { x: 10 }, lfore: { x: 20 } } },
    // voo: quase horizontal, braço direito estica por baixo da bola (contato)
    { t: 0.7, flat: true, pose: { root: diveRoot(1.95, -0.62, -78),
      rfootT: ankle("r", { tz: -0.62, ty: 1.95 }, [0.13, -0.92, 0.12]), lfootT: ankle("l", { tz: -0.62, ty: 1.95 }, [-0.13, -0.88, 0.02]),
      rfoot: { x: -50 }, lfoot: { x: -50 },
      spine: { x: 6 }, spine1: { x: 4 }, neck: { x: 34 }, head: { x: 30 },
      rupper: { x: 172, y: -6 }, rfore: { x: 2 }, rfinger: { y: -55 },
      rhand: { aw: 1, dx: 0.05, dy: 1, dz: 0.05, nx: 0, ny: 0, nz: 1 },
      lupper: { x: 150, y: 16 }, lfore: { x: 20 } } },
    // mãos tocam o chão à frente dos ombros, cotovelos dobram para amortecer
    { t: 0.86, pose: merge(PRONE_HANDS(0.18, -0.37), { root: diveRoot(2.28, LYING + 0.18, -86),
      rfootT: ankle("r", { tz: LYING + 0.18, ty: 2.28 }, [0.13, -0.88, 0.22]), lfootT: ankle("l", { tz: LYING + 0.18, ty: 2.28 }, [-0.13, -0.86, 0.2]),
      rfoot: { x: -60 }, lfoot: { x: -60 },
      spine: { x: 8 }, spine1: { x: 6 }, neck: { x: 34 }, head: { x: 30 } }) },
    // peito no chão, desliza com as pernas para cima (corpo arqueado), cabeça levantada
    { t: 1.02, pose: merge(PRONE_HANDS(0.3, -0.21), { root: diveRoot(2.62, LYING + 0.02, -92),
      rfootT: ankle("r", { tz: LYING, ty: 2.62 }, [0.13, -0.74, 0.4]), lfootT: ankle("l", { tz: LYING, ty: 2.62 }, [-0.13, -0.72, 0.36]),
      rfoot: { x: -60 }, lfoot: { x: -60 },
      spine: { x: 12 }, spine1: { x: 8 }, neck: { x: 30 }, head: { x: 26 } }) },
    { t: 1.36, flat: true, pose: merge(PRONE_HANDS(0.32, -0.16), { root: diveRoot(2.84, LYING, -92),
      rfootT: ankle("r", { tz: LYING, ty: 2.84 }, [0.13, -0.8, 0.26]), lfootT: ankle("l", { tz: LYING, ty: 2.84 }, [-0.13, -0.8, 0.24]),
      rfoot: { x: -60 }, lfoot: { x: -60 },
      spine: { x: 10 }, spine1: { x: 6 }, neck: { x: 26 }, head: { x: 20 } }) },
    // empurra o chão com as mãos (flexão) e traz os joelhos
    { t: 1.62, flat: true, pose: merge(PRONE_HANDS(0.06, -0.33), { root: diveRoot(2.8, LYING + 0.3, -70),
      rfootT: ankle("r", { tz: LYING + 0.3, ty: 2.8 }, [0.14, -0.6, -0.05]), lfootT: ankle("l", { tz: LYING + 0.3, ty: 2.8 }, [-0.14, -0.6, -0.05]),
      spine: { x: -10 }, spine1: { x: -4 }, neck: { x: 20 }, head: { x: 14 } }) },
    // de cócoras, mãos saindo do chão
    { t: 1.95, pose: { root: diveRoot(2.72, -0.58, -30), rfootT: { tx: 0.14, ty: 2.64 }, lfootT: { tx: -0.14, ty: 2.7 },
      spine: { x: -40 }, spine1: { x: -12 }, neck: { x: 24 }, head: { x: 16 },
      rhandT: { tx: 0.24, ty: 0.3, tz: -0.25, w: 0.3 }, lhandT: { tx: -0.24, ty: 0.3, tz: -0.25, w: 0.3 },
      rupper: { x: 60, y: -8 }, lupper: { x: 60, y: 8 }, rfore: { x: 20 }, lfore: { x: 20 } } },
    { t: 2.4, pose: merge(READY, { root: { ty: 2.72, tz: -0.24 }, rfootT: { ty: 2.64 }, lfootT: { ty: 2.74 } }) },
    { t: 2.9, pose: merge(READY, { root: { ty: 2.72 }, rfootT: { ty: 2.66 }, lfootT: { ty: 2.76 } }) },
  ],
  ball: [
    { t: 0, p: [0.35, 5.2, 2.6], fly: true },
    { t: 0.7, bone: "rhand", off: [0.08, 0.1, 0], fly: true },
    { t: 1.6, p: [0.1, 3.2, 3.8] },
  ],
};

const digL = mirrorAnim(digR, "VOL_dig_L", "Defesa à esquerda",
  "Passo largo para a esquerda, quadril baixo, mãos encaixadas fora do joelho e ombro esquerdo baixo para a bola voltar ao meio.");
const shuffleL = mirrorAnim(shuffleR, "VOL_shuffle_L", "Deslocar à esquerda",
  "Passo lateral em posição de expectativa, para o lado esquerdo. No jogo anda 1,8 m/s para a esquerda.");
shuffleL.travel = [-1.8, 0];

// ------------------------------------------------------------------ levantamentos especiais
// tornozelo num ponto do chão (x, y em metros no espaço do ped), útil quando o corpo gira
const footAt = (side, x, y, z = 0) => ({ tx: x - REST_ANKLE[side][0], ty: y - REST_ANKLE[side][1], tz: z });

// Toque de costas: mesma recepção, mas a bola sai por cima da cabeça para trás. O quadril vai à frente,
// as costas envergam, a cabeça acompanha e os braços terminam esticados para cima e para trás.
const BACK_RELEASE = (extra = {}) => merge(READY, window_(0.02, 0.58, 0.12), SET_HANDS, {
  root: { tz: -0.06, ty: 0.05, x: 3 }, spine: { x: 6 }, spine1: { x: 5 }, neck: { x: 6 }, head: { x: 30 },
  ...aim([0.15, -0.35, 0.92], [-0.25, -0.7, 0.6]), rfinger: { y: -30 }, lfinger: { y: -4 }, rfinger1: { y: 18 }, lfinger1: { y: -18 } }, extra);
const BACK_FINISH = (extra = {}) => merge(READY, window_(-0.14, 0.64, 0.13), SET_HANDS, {
  root: { tz: 0.02, ty: 0.07, x: 4 }, lfootT: { tz: 0.04 }, rfootT: { tz: 0.04 }, lfoot: { x: -18 }, rfoot: { x: -18 },
  spine: { x: 10 }, spine1: { x: 6 }, neck: { x: 8 }, head: { x: 30 },
  ...aim([0.15, -0.7, 0.7], [-0.2, -0.7, -0.65]), rfinger: { y: -56 }, lfinger: { y: 18 }, rfinger1: { y: 0 }, lfinger1: { y: 0 } }, extra);
const setBack = {
  netX: 0.9, name: "VOL_set_back", label: "Levantamento de costas", duration: 1.25,
  desc: "Toque de costas: recebe a bola um pouco mais em cima da testa, leva o quadril à frente, enverga as costas e empurra a bola por cima da cabeça para trás.",
  keys: [
    set.keys[0], set.keys[1],
    { t: 0.5, flat: true, pose: merge(set.keys[2].pose, window_(0.08, 0.31, 0.1), { head: { x: 32 } }) },
    { t: 0.66, pose: BACK_RELEASE() },
    { t: 0.85, pose: BACK_FINISH() },
    { t: 1.25, pose: READY },
  ],
  ball: [
    { t: 0, p: [0.1, 3.6, 4.4], fly: true },
    { t: 0.42, hands: true, woff: [0, 0.0, 0.11], hold: true },
    { t: 0.64, hands: true, woff: [0, -0.02, 0.11], fly: true },
    { t: 1.35, p: [0, -2.6, 5.0] },
  ],
};

// Levantamento de manchete (frente): base baixa de frente para o alvo, plataforma firme,
// as pernas levantam a bola e os braços sobem só até a altura do ombro, sem balançar.
const setBump = {
  netX: 0.9, name: "VOL_set_bump", label: "Levantamento de manchete", duration: 1.35,
  desc: "Quando não dá para usar o toque: base baixa de frente para o alvo, plataforma firme, as pernas levantam a bola alta e os braços sobem até a altura do ombro e param.",
  keys: [
    { t: 0, pose: READY },
    { t: 0.28, pose: merge(READY, platform(0.42, -0.44), { root: { tz: -0.32 }, lfootT: { tx: -0.2 }, rfootT: { tx: 0.2 },
      spine: { x: -28 }, spine1: { x: -8 }, neck: { x: 20 }, head: { x: 16 } }) },
    // contato: plataforma embaixo da bola, quase parada
    { t: 0.46, flat: true, pose: merge(READY, platform(0.46, -0.38), { root: { tz: -0.3 }, lfootT: { tx: -0.2 }, rfootT: { tx: 0.2 },
      spine: { x: -24 }, spine1: { x: -8 }, neck: { x: 20 }, head: { x: 18 } }) },
    // pernas estendem; braços sobem devagar levando a bola para cima
    { t: 0.64, pose: merge(READY, platform(0.5, -0.14), { root: { tz: -0.12 }, lfootT: { tx: -0.2 }, rfootT: { tx: 0.2 },
      spine: { x: -14 }, spine1: { x: -4 }, neck: { x: 14 }, head: { x: 22 } }) },
    { t: 0.84, flat: true, pose: merge(READY, platform(0.48, 0.02), { root: { tz: -0.04 }, lfootT: { tx: -0.2, tz: 0.03 }, rfootT: { tx: 0.2, tz: 0.03 },
      lfoot: { x: -12 }, rfoot: { x: -12 }, spine: { x: -8 }, spine1: { x: -2 }, neck: { x: 10 }, head: { x: 22 } }) },
    { t: 1.35, pose: READY },
  ],
  ball: [
    { t: 0, p: [0.15, 5.0, 2.6], fly: true },
    { t: 0.46, bone: "rfore", off: [0.2, 0, 0], woff: [-0.03, 0.04, 0.1], fly: true },
    { t: 1.35, p: [0, 1.8, 4.6] },
  ],
};
// Manchete de costas: recebe na frente do corpo e leva os braços esticados por cima da cabeça,
// costas envergando, para a bola sair para trás.
const setBumpBack = {
  netX: 0.9, name: "VOL_set_bump_back", label: "Levantamento de manchete de costas", duration: 1.4,
  desc: "Recebe com a plataforma na frente do peito e leva os braços esticados por cima da cabeça, envergando as costas, para a bola sair para trás.",
  keys: [
    { t: 0, pose: READY },
    { t: 0.28, pose: merge(READY, platform(0.4, -0.32), { root: { tz: -0.3 }, lfootT: { tx: -0.2 }, rfootT: { tx: 0.2 },
      spine: { x: -22 }, spine1: { x: -6 }, neck: { x: 18 }, head: { x: 20 } }) },
    // contato mais perto do corpo e mais alto
    { t: 0.46, pose: merge(READY, platform(0.36, -0.2), { root: { tz: -0.28 }, lfootT: { tx: -0.2 }, rfootT: { tx: 0.2 },
      spine: { x: -14 }, spine1: { x: -4 }, neck: { x: 16 }, head: { x: 24 } }) },
    // braços sobem esticados por cima da cabeça e o corpo enverga
    { t: 0.62, pose: merge(READY, platform(0.16, 0.42), { root: { tz: -0.1, ty: 0.04, x: 5 }, lfootT: { tx: -0.2 }, rfootT: { tx: 0.2 },
      spine: { x: 8 }, spine1: { x: 6 }, neck: { x: 10 }, head: { x: 30 } }) },
    { t: 0.82, flat: true, pose: merge(READY, platform(-0.08, 0.6), { root: { tz: 0.0, ty: 0.06, x: 5 }, lfootT: { tx: -0.2, tz: 0.03 }, rfootT: { tx: 0.2, tz: 0.03 },
      lfoot: { x: -14 }, rfoot: { x: -14 }, spine: { x: 10 }, spine1: { x: 6 }, neck: { x: 10 }, head: { x: 30 } }) },
    { t: 1.4, pose: READY },
  ],
  ball: [
    { t: 0, p: [0.15, 4.6, 3.0], fly: true },
    { t: 0.5, bone: "rfore", off: [0.2, 0, 0], woff: [-0.03, 0.02, 0.1], fly: true },
    { t: 1.45, p: [0, -2.6, 4.6] },
  ],
};

// Levantamento com uma mão: bola colada na rede, pula e levanta só com a mão direita (dedos e punho).
const ONE_HAND_UP = { aw: 1, dx: 0.05, dy: -0.55, dz: 0.83, nx: -0.1, ny: 0.45, nz: 0.88 }; // punho dobrado para trás, palma para cima
const oneHand = (flick, back) => ({
  netX: 0.42, name: back ? "VOL_set_onehand_back" : "VOL_set_onehand",
  label: back ? "Levantamento com uma mão (de costas)" : "Levantamento com uma mão",
  duration: 1.4,
  desc: back
    ? "Bola colada na rede: pula e recebe a bola na ponta dos dedos da mão direita, com o punho dobrado, e joga para trás quebrando o punho para trás."
    : "Bola colada na rede: pula e recebe a bola na ponta dos dedos da mão direita, com o punho dobrado para trás, e joga para a frente com um toque de punho e dedos.",
  keys: [
    { t: 0, pose: READY },
    // desce e prepara o pulo, braço direito começa a subir
    { t: 0.22, pose: { root: { tz: -0.3 }, lfootT: { tx: -0.12 }, rfootT: { tx: 0.12 },
      spine: { x: -26 }, spine1: { x: -6 }, neck: { x: 18 }, head: { x: 24 },
      rupper: { x: 60, y: -8 }, rfore: { x: 60 }, lupper: { x: -10, y: 10 }, lfore: { x: 30 } } },
    // sai do chão
    { t: 0.38, pose: { root: { tz: 0.08 }, lfootT: { tx: -0.12, tz: 0.06 }, rfootT: { tx: 0.12, tz: 0.06 }, lfoot: { x: -40 }, rfoot: { x: -40 },
      spine: { x: -6 }, spine1: { x: 2 }, neck: { x: 10 }, head: { x: 28 },
      rhandT: { tx: 0.13, ty: 0.12, tz: 0.5, w: 1, g1: 0.7 }, rhand: { aw: 1, dx: 0.10, dy: -0.60, dz: 0.78, nx: -0.10, ny: 0.76, nz: 0.62 }, rfinger: { y: -40 },
      lupper: { x: 40, y: 20 }, lfore: { x: 40 } } },
    // no alto: braço esticado, a bola entra na ponta dos dedos e o punho cede
    { t: 0.54, flat: true, pose: { root: { tz: 0.32 },
      rfootT: ankle("r", { tz: 0.32 }, [0.1, 0.02, -0.82]), lfootT: ankle("l", { tz: 0.32 }, [-0.1, -0.02, -0.82]),
      rfoot: { x: -30 }, lfoot: { x: -30 },
      spine: { x: 0 }, spine1: { x: 4 }, neck: { x: 8 }, head: { x: 30 },
      rhandT: { tx: 0.12, ty: 0.10, tz: 0.60, w: 1, g1: 1 }, rhand: { aw: 1, dx: 0.10, dy: -0.72, dz: 0.68, nx: -0.10, ny: 0.66, nz: 0.74 }, rfinger: { y: -34 }, rfinger1: { y: 12 },
      lupper: { x: 30, y: 25 }, lfore: { x: 50 } } },
    // toque: punho e dedos empurram a bola
    { t: 0.64, pose: { root: { tz: 0.3 },
      rfootT: ankle("r", { tz: 0.3 }, [0.1, 0.02, -0.82]), lfootT: ankle("l", { tz: 0.3 }, [-0.1, -0.02, -0.82]),
      rfoot: { x: -30 }, lfoot: { x: -30 },
      spine: { x: back ? 6 : -2 }, spine1: { x: back ? 6 : 2 }, neck: { x: 8 }, head: { x: 28 },
      rhandT: { tx: 0.13, ty: back ? 0.02 : 0.12, tz: 0.70, w: 1, g1: 1 }, rhand: flick, rfinger: { y: -58 }, rfinger1: { y: 0 },
      lupper: { x: 30, y: 25 }, lfore: { x: 50 } } },
    // desce e amortece nos dois pés
    { t: 0.86, pose: { root: { tz: 0.04 }, lfootT: { tx: -0.12, tz: 0.05 }, rfootT: { tx: 0.12, tz: 0.05 }, lfoot: { x: -25 }, rfoot: { x: -25 },
      spine: { x: -10 }, neck: { x: 10 }, head: { x: 18 },
      rupper: { x: 120, y: -10 }, rfore: { x: 30 }, lupper: { x: 30, y: 15 }, lfore: { x: 45 } } },
    { t: 1.0, pose: merge(READY, { root: { tz: -0.28 } }) },
    { t: 1.4, pose: READY },
  ],
  ball: [
    { t: 0, p: [0.4, 3.6, 4.2], fly: true },
    { t: 0.52, bone: "rhand", off: [0.12, 0.11, 0], hold: true },
    { t: 0.64, bone: "rhand", off: [0.12, 0.11, 0], fly: true },
    { t: 1.4, p: back ? [0.2, -2.4, 4.6] : [0.2, 2.2, 4.8] },
  ],
});
const setOneHand = oneHand({ aw: 1, dx: 0.08, dy: -0.18, dz: 0.98, nx: -0.10, ny: 0.97, nz: 0.20 }, false);
const setOneHandBack = oneHand({ aw: 1, dx: 0.08, dy: -0.97, dz: 0.22, nx: -0.10, ny: 0.20, nz: 0.97 }, true);

// Passe quebrado: a bola sai longe da rede. Corre de lado para longe dela, freia com um passo
// largo, se vira para o alvo e levanta de toque (de frente ou de costas). A corrida é escrita para a direita
// e espelhada.
const BROKEN_DX = -1.75, BROKEN_DY = -0.7; // longe da rede (que fica à direita do levantador)
const BROKEN_RUN = [
  { t: 0, pose: READY },
  // vira o corpo para a direita e sai com o pé direito
  { t: 0.12, pose: { root: { tx: 0.25, tz: -0.18, z: -40 }, rfootT: footAt("r", 0.45, -0.05, 0.08), rfoot: { x: 10 },
    lfootT: footAt("l", -0.12, 0.05, 0.04), lfoot: { x: -25 },
    spine: { x: -24 }, spine1: { x: -6 }, neck: { x: 16, z: 25 }, head: { x: 16, z: 15 },
    rupper: { x: -10, y: -10 }, lupper: { x: 40, y: 10 }, rfore: { x: 60 }, lfore: { x: 60 } } },
  { t: 0.24, pose: { root: { tx: 0.62, ty: -0.15, tz: -0.18, z: -55 }, rfootT: footAt("r", 0.75, -0.25), rfoot: { x: 15 },
    lfootT: footAt("l", 0.2, 0.0, 0.06), lfoot: { x: -35 },
    spine: { x: -24 }, spine1: { x: -6 }, neck: { x: 16, z: 30 }, head: { x: 16, z: 20 },
    rupper: { x: -20, y: -10 }, lupper: { x: 45, y: 10 }, rfore: { x: 60 }, lfore: { x: 60 } } },
  // passo da esquerda, longo
  { t: 0.38, pose: { root: { tx: 1.12, ty: -0.38, tz: -0.16, z: -55 }, lfootT: footAt("l", 1.3, -0.28), lfoot: { x: 15 },
    rfootT: footAt("r", 0.8, -0.32, 0.08), rfoot: { x: -35 },
    spine: { x: -22 }, spine1: { x: -6 }, neck: { x: 16, z: 30 }, head: { x: 16, z: 20 },
    rupper: { x: 45, y: -10 }, lupper: { x: -20, y: 10 }, rfore: { x: 60 }, lfore: { x: 60 } } },
  // freada: passo largo da direita, quadril baixo, corpo começa a voltar para o alvo e as mãos sobem
  { t: 0.5, pose: { root: { tx: 1.6, ty: -0.62, tz: -0.26, z: -20 }, rfootT: footAt("r", 1.95, -0.66), rfoot: { x: 10 },
    lfootT: footAt("l", 1.32, -0.42, 0.03), lfoot: { x: -20 },
    spine: { x: -18 }, spine1: { x: -2 }, neck: { x: 12, z: 12 }, head: { x: 22, z: 8 },
    rupper: { x: 90, y: -20 }, lupper: { x: 90, y: 20 }, rfore: { x: 90 }, lfore: { x: 90 } } },
];
const brokenSet = (base, back) => ({
  netX: 0.9, name: back ? "VOL_set_broken_back" : "VOL_set_broken",
  label: back ? "Passe quebrado: toque de costas" : "Passe quebrado: toque",
  duration: +(base.duration + 0.32).toFixed(2),
  desc: back
    ? "O passe sai longe: corre de lado, freia com um passo largo, se vira e levanta de costas."
    : "O passe sai longe: corre de lado, freia com um passo largo, se vira para o alvo e levanta de toque.",
  keys: [...BROKEN_RUN.map((k) => ({ ...k, pose: mirrorPose(k.pose) })), ...shiftKeys(base.keys.slice(1), 0.32, BROKEN_DY, BROKEN_DX)],
  ball: [
    { t: 0, p: [-0.2, 5.0, 3.4], fly: true },
    ...shiftBall(base.ball.slice(1, 3), 0.32),
    { ...base.ball[3], t: +(base.ball[3].t + 0.32).toFixed(2) },
  ],
});
const setBroken = brokenSet(set, false);
const setBrokenBack = brokenSet(setBack, true);

// Passe quebrado se jogando: a bola vai cair longe, ele corre, se joga quase na horizontal e
// levanta a bola com o punho fechado por baixo dela, cai de peito e levanta.
const setDive = {
  ...dive,
  netX: 0.9, name: "VOL_set_dive", label: "Passe quebrado: se jogando",
  desc: "A bola vai cair longe: corre dois passos, se joga quase na horizontal e levanta a bola para cima com o punho fechado por baixo dela. Cai apoiando as mãos, desliza de peito e levanta.",
  keys: dive.keys.map((k) => k.t !== 0.7 ? k : { ...k, pose: { ...k.pose,
    rfinger: { y: 30 }, rfinger1: { y: 45 }, rhand: { aw: 1, dx: 0.05, dy: 1, dz: 0.1, nx: -1, ny: 0, nz: 0.05 } } }),
  ball: [
    { t: 0, p: [0.35, 5.2, 2.6], fly: true },
    { t: 0.7, bone: "rhand", off: [0.06, 0.02, 0.1], woff: [0, 0, 0.1], fly: true },
    { t: 1.9, p: [-0.6, 0.8, 4.0] },
  ],
};

// ------------------------------------------------------------------ ataque de china
// Passada correndo paralela à rede, por trás do levantador (direito, esquerdo, direito longo, esquerdo de
// impulsão em um pé só, como uma bandeja). No ar o corpo gira de volta para a rede e bate.
const china = {
  name: "VOL_spike_china", label: "Ataque de china", duration: 2.6, net: 0.95,
  desc: "Sai do meio e corre paralelo à rede por trás do levantador: direito, esquerdo, direito longo e impulsão no pé esquerdo, com o joelho direito subindo. No ar gira de volta para a rede, bate e cai do outro lado do levantador.",
  keys: [
    { t: 0, pose: READY },
    // vira para a direita e sai com o pé direito
    { t: 0.14, pose: { root: { tx: 0.12, tz: -0.14, z: -35 }, rfootT: footAt("r", 0.35, -0.05, 0.08), rfoot: { x: 10 },
      lfootT: footAt("l", -0.12, 0.05, 0.04), lfoot: { x: -25 },
      spine: { x: -22 }, spine1: { x: -6 }, neck: { x: 14, z: 20 }, head: { x: 12, z: 14 },
      rupper: { x: 10, y: -8 }, lupper: { x: 40, y: 8 }, rfore: { x: 50 }, lfore: { x: 50 } } },
    { t: 0.28, pose: { root: { tx: 0.5, tz: -0.14, z: -65 }, rfootT: footAt("r", 0.62, -0.1), rfoot: { x: 20 },
      lfootT: footAt("l", -0.05, 0.08, 0.04), lfoot: { x: -30 },
      spine: { x: -22 }, spine1: { x: -6 }, neck: { x: 14, z: 30 }, head: { x: 12, z: 20 },
      rupper: { x: -10, y: -8 }, lupper: { x: 40, y: 8 }, rfore: { x: 50 }, lfore: { x: 50 } } },
    // esquerdo
    { t: 0.42, pose: { root: { tx: 0.95, tz: -0.12, z: -70 }, lfootT: footAt("l", 0.9, 0.1, 0.12), lfoot: { x: 10 },
      rfootT: footAt("r", 0.62, -0.1), rfoot: { x: -10 },
      spine: { x: -22 }, spine1: { x: -6 }, neck: { x: 14, z: 35 }, head: { x: 12, z: 22 },
      rupper: { x: 30, y: -8 }, lupper: { x: 0, y: 8 }, rfore: { x: 50 }, lfore: { x: 50 } } },
    { t: 0.54, pose: { root: { tx: 1.3, tz: -0.15, z: -70 }, lfootT: footAt("l", 1.35, 0.1), lfoot: { x: 20 },
      rfootT: footAt("r", 0.72, -0.1, 0.06), rfoot: { x: -35 },
      spine: { x: -24 }, spine1: { x: -6 }, neck: { x: 14, z: 35 }, head: { x: 12, z: 22 },
      rupper: { x: -20, y: -10 }, lupper: { x: 40, y: 8 }, rfore: { x: 40 }, lfore: { x: 50 } } },
    // direito longo: braço direito vai para trás
    { t: 0.68, pose: { root: { tx: 1.85, tz: -0.12, z: -70 }, rfootT: footAt("r", 1.9, -0.1, 0.14), rfoot: { x: 15 },
      lfootT: footAt("l", 1.4, 0.1, 0.08), lfoot: { x: -40 },
      spine: { x: -26 }, spine1: { x: -8 }, neck: { x: 16, z: 35 }, head: { x: 14, z: 22 },
      rupper: { x: -50, y: -12 }, lupper: { x: 60, y: 8 }, rfore: { x: 30 }, lfore: { x: 40 } } },
    { t: 0.8, pose: { root: { tx: 2.12, tz: -0.2, z: -70, x: 4 }, rfootT: footAt("r", 2.25, -0.1), rfoot: { x: 25 },
      lfootT: footAt("l", 1.62, 0.1, 0.1), lfoot: { x: -40 },
      spine: { x: -24 }, spine1: { x: -8 }, neck: { x: 16, z: 35 }, head: { x: 14, z: 22 },
      rupper: { x: -55, y: -14 }, lupper: { x: 80, y: 8 }, rfore: { x: 25 }, lfore: { x: 30 } } },
    // pé esquerdo planta (impulsão de um pé), joelho direito começa a subir
    { t: 0.92, pose: { root: { tx: 2.45, tz: -0.22, z: -68 }, lfootT: footAt("l", 2.6, 0.12), lfoot: { x: 15 },
      rfootT: footAt("r", 2.32, -0.1, 0.15), rfoot: { x: -30 },
      spine: { x: -18 }, spine1: { x: -6 }, neck: { x: 14, z: 30 }, head: { x: 16, z: 20 },
      rupper: { x: -30, y: -14 }, lupper: { x: 110, y: 8 }, rfore: { x: 30 }, lfore: { x: 20 } } },
    // saída: perna esquerda estende, joelho direito sobe, braços sobem
    { t: 1.04, pose: { root: { tx: 2.75, tz: 0.1, z: -55 }, lfootT: footAt("l", 2.62, 0.12, 0.08), lfoot: { x: -45 },
      rfootT: ankle("r", { tx: 2.75, tz: 0.1 }, [0.15, -0.08, -0.5]), rfoot: { x: -20 },
      spine: { x: -2, z: -8 }, spine1: { x: 2 }, neck: { x: 8, z: 22 }, head: { x: 18, z: 14 },
      rupper: { x: 140, y: -55 }, rfore: { x: 100 }, lupper: { x: 150, y: 8 }, lfore: { x: 10 } } },
    // no alto: corpo gira de volta para a rede, braço armado, costas envergam
    { t: 1.2, pose: { root: { tx: 3.05, tz: 0.48, z: -35, x: 8 },
      rfootT: ankle("r", { tx: 3.05, tz: 0.48 }, [0.12, -0.06, -0.55]), lfootT: ankle("l", { tx: 3.05, tz: 0.48 }, [-0.1, 0.04, -0.76]),
      rfoot: { x: -25 }, lfoot: { x: -30 },
      spine: { x: 14, z: -12 }, spine1: { x: 10, z: -4 }, neck: { x: -6, z: 18 }, head: { x: 18, z: 10 },
      rupper: { x: 150, y: -62 }, rfore: { x: 125 }, rhand: { x: -20 }, lupper: { x: 150, y: 10 }, lfore: { x: 8 } } },
    // batida: tronco fecha, braço estica, punho quebra
    { t: 1.3, flat: true, pose: { root: { tx: 3.2, tz: 0.54, z: -10, x: -4 },
      rfootT: ankle("r", { tx: 3.2, tz: 0.54 }, [0.1, -0.02, -0.66]), lfootT: ankle("l", { tx: 3.2, tz: 0.54 }, [-0.1, -0.02, -0.72]),
      rfoot: { x: -25 }, lfoot: { x: -25 },
      spine: { x: -16, z: 10 }, spine1: { x: -8, z: 6 }, neck: { x: 10, z: -6 }, head: { x: 12, z: -4 },
      rupper: { x: 168, y: -12 }, rfore: { x: 4 }, rhand: { x: -45 }, rfinger: { y: -50 },
      lupper: { x: 35, y: 14, z: -10 }, lfore: { x: 100 } } },
    { t: 1.46, pose: { root: { tx: 3.32, tz: 0.3, z: 0, x: -6 },
      rfootT: ankle("r", { tx: 3.32, tz: 0.3 }, [0.12, 0.0, -0.8]), lfootT: ankle("l", { tx: 3.32, tz: 0.3 }, [-0.1, 0.0, -0.82]),
      spine: { x: -26, z: 12 }, spine1: { x: -10 }, neck: { x: 16 }, head: { x: 8 },
      rupper: { x: 35, y: 25, z: 30 }, rfore: { x: 25 }, lupper: { x: 25, y: 12 }, lfore: { x: 60 } } },
    // queda nos dois pés, de frente para a rede
    { t: 1.62, pose: { root: { tx: 3.42, tz: -0.12 }, lfootT: footAt("l", 3.28, 0.02, 0.06), rfootT: footAt("r", 3.56, 0.0, 0.07),
      lfoot: { x: -20 }, rfoot: { x: -20 },
      spine: { x: -26 }, spine1: { x: -10 }, neck: { x: 16 }, head: { x: 12 },
      rupper: { x: 50, y: -10 }, rfore: { x: 40 }, lupper: { x: 50, y: 10 }, lfore: { x: 40 } } },
    { t: 1.8, flat: true, pose: { root: { tx: 3.44, tz: -0.34 }, lfootT: footAt("l", 3.28, 0.02), rfootT: footAt("r", 3.56, 0.0),
      spine: { x: -34 }, spine1: { x: -12 }, neck: { x: 22 }, head: { x: 14 },
      rupper: { x: 55, y: -10 }, rfore: { x: 45 }, lupper: { x: 55, y: 10 }, lfore: { x: 45 } } },
    { t: 2.2, pose: merge(READY, { root: { tx: 3.44, tz: -0.2 }, lfootT: footAt("l", 3.27, 0.04), rfootT: footAt("r", 3.56, -0.02) }) },
    { t: 2.6, pose: merge(READY, { root: { tx: 3.44 }, lfootT: footAt("l", 3.27, 0.04), rfootT: footAt("r", 3.56, -0.02) }) },
  ],
  ball: [
    { t: 0.85, p: [0.5, 0.45, 2.3], fly: true },
    { t: 1.3, bone: "rhand", off: [0.13, 0.03, 0], fly: true },
    { t: 1.65, p: [3.0, 7.0, 0.11] },
  ],
};

// ------------------------------------------------------------------ ataque chutado e levantamento chutado
// Levantamento chutado: bola rápida e baixa, empurrada para a frente (não para cima), com a extensão
// dos braços bem rápida e um contato curto.
const setShoot = {
  netX: 0.9, name: "VOL_set_shoot", label: "Levantamento chutado", duration: 1.1,
  desc: "Bola rápida e baixa para a ponta: recebe igual ao toque, mas o contato é curto e os braços estendem rápido para a frente, mandando a bola reta e baixa.",
  keys: [
    set.keys[0], set.keys[1],
    { t: 0.46, flat: true, pose: merge(set.keys[2].pose, window_(0.16, 0.29, 0.1)) },
    // saída rápida e para a frente: braços esticam à frente da testa, dedos apontam o alvo
    { t: 0.56, pose: merge(READY, window_(0.38, 0.42, 0.12), SET_HANDS, {
      root: { tz: -0.12, ty: 0.05 }, spine: { x: -6 }, spine1: { x: 2 }, neck: { x: 6 }, head: { x: 18 },
      ...aim([0.15, 0.3, 0.94], [-0.25, 0.95, -0.2]), rfinger: { y: -50 }, lfinger: { y: 14 } }) },
    { t: 0.72, pose: merge(READY, window_(0.48, 0.34, 0.13), SET_HANDS, {
      root: { tz: -0.08, ty: 0.08 }, spine: { x: -8 }, spine1: { x: 2 }, neck: { x: 6 }, head: { x: 14 },
      ...aim([0.15, 0.85, 0.5], [-0.25, 0.5, -0.85]), rfinger: { y: -58 }, lfinger: { y: 20 }, rfinger1: { y: 0 }, lfinger1: { y: 0 } }) },
    { t: 1.1, pose: READY },
  ],
  ball: [
    { t: 0, p: [0.1, 3.6, 4.4], fly: true },
    { t: 0.42, hands: true, woff: [0, 0.03, 0.1], hold: true },
    { t: 0.52, hands: true, woff: [0, 0.05, 0.1], fly: true },
    { t: 1.0, p: [0, 4.2, 2.7] },
  ],
};

// Ataque chutado: a bola vem rápida e baixa, então a passada é curta e rápida (direito longo, esquerdo
// fecha), os braços vão só um pouco para trás e a batida sai bem mais cedo.
const fast = (t) => t <= 1.24 ? 0.62 + (t - 0.62) * 0.72 : 0.62 + 0.62 * 0.72 + (t - 1.24);
const SHOOT_DT = 0.42 - 0.62;
const spikeShoot = {
  name: "VOL_spike_shoot", label: "Ataque chutado", net: 2.5,
  duration: +(fast(2.55) + SHOOT_DT).toFixed(2),
  desc: "Bola chutada (rápida e baixa): já sai correndo, faz só os dois últimos passos bem rápidos, braços vão pouco para trás e a batida sai cedo.",
  keys: [
    { t: 0, pose: { root: { ty: 0.3, tz: -0.12 }, rfootT: { ...sR, ty: 0.3 }, lfootT: { ...sL, ty: 0.14, tz: 0.04 }, lfoot: { x: -25 },
      spine: { x: -26 }, spine1: { x: -8 }, neck: { x: 16 }, head: { x: 12 },
      rupper: { x: 25, y: -8 }, lupper: { x: 25, y: 8 }, rfore: { x: 40 }, lfore: { x: 40 } } },
    // direito longo e rápido, braços indo para trás (pouco)
    { t: 0.16, pose: { root: { ty: 0.72, tz: -0.12 }, rfootT: { ...sR, ty: 0.95, tz: 0.12 }, rfoot: { x: 15 },
      lfootT: { ...sL, ty: 0.2, tz: 0.1 }, lfoot: { x: -45 },
      spine: { x: -30 }, spine1: { x: -10 }, neck: { x: 18 }, head: { x: 14 },
      rupper: { x: -10, y: -10 }, lupper: { x: -10, y: 10 }, rfore: { x: 20 }, lfore: { x: 20 } } },
    { t: 0.3, pose: { root: { tz: -0.2, ty: 0.98 }, rfootT: { ...sR, ty: 1.32 }, rfoot: { x: 28 },
      lfootT: { ...sL, ty: 0.5, tz: 0.12 }, lfoot: { x: -40 },
      spine: { x: -32 }, spine1: { x: -10 }, neck: { x: 20 }, head: { x: 16 },
      rupper: { x: -35, y: -12 }, lupper: { x: -35, y: 12 }, rfore: { x: 15 }, lfore: { x: 15 } } },
    ...SPIKE_AIR.map((k) => {
      const pose = (k.t === 0.62 || k.t === 0.7)
        ? merge(k.pose, { rupper: { x: -40 }, lupper: { x: -40 }, root: { tz: k.pose.root.tz + 0.06 } }) : k.pose;
      return { ...k, t: +(fast(k.t) + SHOOT_DT).toFixed(3), pose };
    }),
  ],
  ball: [
    { t: 0.45, p: [3.2, 1.9, 2.25], fly: true },
    { t: +(fast(1.24) + SHOOT_DT).toFixed(3), bone: "rhand", off: [0.13, 0.03, 0], fly: true },
    { t: +(fast(1.62) + SHOOT_DT).toFixed(3), p: [0.25, 8.6, 0.11] },
  ],
};

// ------------------------------------------------------------------ diagonal e paralela
// Cada cortada tem duas versões. Na batida o corpo gira para o lado do alvo; na diagonal o braço
// termina cruzando o corpo até o quadril oposto, na paralela ele desce do mesmo lado.
const near = (a, b) => Math.abs(a - b) < 1e-3;
function attackDirs(a, { tc, tf, diag, line }) {
  const make = (kind, o) => ({
    ...a, name: `${a.name}_${kind}`, label: `${a.label} (${kind === "diag" ? "diagonal" : "paralela"})`,
    desc: `${a.desc} ${kind === "diag" ? "Bate na diagonal: o corpo gira para dentro da quadra e o braço cruza o corpo." : "Bate na paralela: os ombros ficam de frente para a linha e o braço desce do mesmo lado."}`,
    keys: a.keys.map((k) => {
      if (near(k.t, tc)) return { ...k, pose: merge(k.pose, { root: { z: o.zc }, spine: { z: o.sc } }) };
      if (near(k.t, tf)) return { ...k, pose: merge(k.pose, { root: { z: o.zf } },
        kind === "diag" ? { rupper: { x: 30, y: 32, z: 38 }, rfore: { x: 30 }, spine: { z: o.sc + 4 } }
                        : { rupper: { x: 40, y: -14, z: 0 }, rfore: { x: 15 }, spine: { z: 0 } }) };
      return k;
    }),
    ball: [...a.ball.slice(0, -1), { ...a.ball[a.ball.length - 1], p: o.dest }],
  });
  return [make("diag", diag), make("line", line)];
}
const [spikeDiag, spikeLine] = attackDirs(spike, { tc: 1.24 + SPIKE_AIR_DT, tf: 1.4 + SPIKE_AIR_DT,
  diag: { zc: -16, sc: 16, zf: -4, dest: [3.6, 7.6, 0.11] }, line: { zc: 14, sc: 4, zf: 12, dest: [-0.35, 9.6, 0.11] } });
const [spikeQuickDiag, spikeQuickLine] = attackDirs(spikeQuick, { tc: 1.24 + SPIKE_QUICK_DT, tf: 1.4 + SPIKE_QUICK_DT,
  diag: { zc: -16, sc: 16, zf: -4, dest: [3.6, 7.6, 0.11] }, line: { zc: 14, sc: 4, zf: 12, dest: [-0.35, 9.6, 0.11] } });
const [spikeShootDiag, spikeShootLine] = attackDirs(spikeShoot, { tc: fast(1.24) + SHOOT_DT, tf: fast(1.4) + SHOOT_DT,
  diag: { zc: -16, sc: 16, zf: -4, dest: [3.6, 7.6, 0.11] }, line: { zc: 14, sc: 4, zf: 12, dest: [-0.35, 9.6, 0.11] } });
// a china é batida na saída de rede (lado direito): a diagonal vai para a esquerda
const [chinaDiag, chinaLine] = attackDirs(china, { tc: 1.3, tf: 1.46,
  diag: { zc: 18, sc: 2, zf: 22, dest: [-0.5, 6.6, 0.11] }, line: { zc: -4, sc: 10, zf: 0, dest: [3.5, 8.0, 0.11] } });

// ------------------------------------------------------------------ central (bola de tempo) e pipe
// Toque de tempo: o levantador só dá um toque curto, a bola sobe pouco logo à frente dele,
// onde o central já está no ar.
const setQuick = {
  netX: 0.9, name: "VOL_set_quick", label: "Levantamento de tempo (central)", duration: 1.2,
  desc: "Um toque só, em suspensão: o levantador pula, encontra a bola no alto com os braços quase esticados e dá um toque seco de punho e dedos para o central que já está no ar.",
  keys: [
    { t: 0, pose: READY },
    // carrega as pernas e as mãos já sobem
    { t: 0.16, pose: merge(READY, window_(0.20, 0.12, 0.12, 0.5), SET_HANDS, { root: { tz: -0.27, ty: 0.0 }, rfootT: { tx: 0.12, ty: 0.06 }, lfootT: { tx: -0.12, ty: 0.02 }, spine: { x: -12 }, spine1: { x: -2 }, neck: { x: 10 }, head: { x: 20 } }) },
    // sai do chão
    { t: 0.30, pose: merge(READY, window_(0.17, 0.42), SET_HANDS, { root: { tz: 0.05, ty: 0.03 }, rfootT: { tx: 0.11, ty: 0.07, tz: 0.07 }, lfootT: { tx: -0.11, ty: 0.03, tz: 0.07 }, rfoot: { x: -34 }, lfoot: { x: -36 }, spine: { x: -3 }, spine1: { x: 3 }, neck: { x: 6 }, head: { x: 26 } }) },
    // no alto: a bola encosta nos dedos com o corpo esticado
    { t: 0.42, pose: merge(READY, window_(0.17, 0.485), SET_HANDS, { root: { tz: 0.23, ty: 0.04 }, rfootT: ankle("r", { tz: 0.23 }, [0.10, 0.02, -0.84]), lfootT: ankle("l", { tz: 0.23 }, [-0.10, -0.04, -0.82]), rfoot: { x: -32 }, lfoot: { x: -34 }, spine: { x: -1 }, spine1: { x: 4 }, neck: { x: 5 }, head: { x: 26 } }) },
    // toque seco: só punho e dedos
    { t: 0.49, pose: merge(READY, window_(0.20, 0.55), SET_HANDS, { root: { tz: 0.24, ty: 0.05 }, rfootT: ankle("r", { tz: 0.24 }, [0.10, 0.02, -0.84]), lfootT: ankle("l", { tz: 0.24 }, [-0.10, -0.04, -0.82]), rfoot: { x: -32 }, lfoot: { x: -34 }, spine: { x: 0 }, spine1: { x: 4 }, neck: { x: 4 }, head: { x: 24 },
      ...aim([0.18, 0.05, 0.97], [-0.3, 0.75, 0.2]) }) },
    { t: 0.62, pose: merge(READY, window_(0.24, 0.55), SET_HANDS, { root: { tz: 0.13, ty: 0.06 }, rfootT: ankle("r", { tz: 0.13 }, [0.11, 0.04, -0.85]), lfootT: ankle("l", { tz: 0.13 }, [-0.11, 0.0, -0.84]), rfoot: { x: -26 }, lfoot: { x: -26 }, spine: { x: -3 }, spine1: { x: 3 }, neck: { x: 5 }, head: { x: 16 },
      ...aim([0.15, 0.3, 0.94], [-0.25, 0.85, -0.2]) }) },
    // cai nos dois pés e já se abaixa para cobrir
    { t: 0.80, pose: merge(READY, { root: { tz: -0.20, ty: 0.05 }, rfootT: { tx: 0.13, ty: 0.06 }, lfootT: { tx: -0.13, ty: 0.03 } }) },
    { t: 0.92, pose: merge(READY, { root: { tz: -0.26, ty: 0.04 }, rfootT: { tx: 0.13, ty: 0.06 }, lfootT: { tx: -0.13, ty: 0.03 } }) },
    { t: 1.2, pose: READY },
  ],
  ball: [
    { t: 0, p: [0.6, -3.6, 3.2], fly: true },
    { t: 0.43, hands: true, woff: [0, 0.02, 0.1], hold: true },
    { t: 0.49, hands: true, woff: [0, 0.03, 0.1], fly: true },
    { t: 0.75, p: [0.1, 1.0, 3.05] },
  ],
};
// Pipe: o levantador manda a bola para o meio do fundo, longe da rede (para a esquerda dele).
const setPipe = {
  ...set, netX: 0.9, name: "VOL_set_pipe", label: "Levantamento para o pipe",
  desc: "Levanta para o meio do fundo da quadra, longe da rede: o corpo gira um pouco para a esquerda na saída e os braços empurram a bola nessa direção.",
  keys: set.keys.map((k, i) => i >= 3 && i <= 4 ? { ...k, pose: merge(k.pose, { root: { z: 22 }, spine: { z: 6 } }) } : k),
  ball: [...set.ball.slice(0, 3), { t: 1.3, p: [-2.6, 2.0, 4.6] }],
};

// Ataque de central (bola de tempo): passada curta e muito rápida, pula antes ou junto com o toque
// do levantador, braços vão pouco para trás e bate a bola logo que ela sai das mãos dele.
const tempo = (t) => t <= 1.24 ? 0.62 + (t - 0.62) * 0.6 : 0.62 + 0.62 * 0.6 + (t - 1.24);
const MID_DT = 0.34 - 0.62;
const spikeMiddle = {
  name: "VOL_spike_middle", label: "Ataque de central (tempo)", net: 2.5,
  duration: +(tempo(2.55) + MID_DT).toFixed(2),
  desc: "Bola de tempo: o central corre dois passos curtos e muito rápidos, pula antes do toque do levantador, arma o braço curto e bate logo que a bola sai das mãos dele.",
  keys: [
    { t: 0, pose: { root: { ty: 0.4, tz: -0.14 }, rfootT: { ...sR, ty: 0.42 }, lfootT: { ...sL, ty: 0.3, tz: 0.04 }, lfoot: { x: -25 },
      spine: { x: -26 }, spine1: { x: -8 }, neck: { x: 18 }, head: { x: 12 },
      rupper: { x: 30, y: -8 }, lupper: { x: 30, y: 8 }, rfore: { x: 45 }, lfore: { x: 45 } } },
    { t: 0.12, pose: { root: { ty: 0.78, tz: -0.14 }, rfootT: { ...sR, ty: 0.98, tz: 0.1 }, rfoot: { x: 15 },
      lfootT: { ...sL, ty: 0.36, tz: 0.08 }, lfoot: { x: -45 },
      spine: { x: -30 }, spine1: { x: -10 }, neck: { x: 18 }, head: { x: 14 },
      rupper: { x: 0, y: -10 }, lupper: { x: 0, y: 10 }, rfore: { x: 25 }, lfore: { x: 25 } } },
    { t: 0.23, pose: { root: { tz: -0.2, ty: 1.02 }, rfootT: { ...sR, ty: 1.32 }, rfoot: { x: 28 },
      lfootT: { ...sL, ty: 0.6, tz: 0.12 }, lfoot: { x: -40 },
      spine: { x: -30 }, spine1: { x: -10 }, neck: { x: 20 }, head: { x: 16 },
      rupper: { x: -25, y: -12 }, lupper: { x: -25, y: 12 }, rfore: { x: 15 }, lfore: { x: 15 } } },
    ...SPIKE_AIR.map((k) => {
      const pose = (k.t === 0.62 || k.t === 0.7)
        ? merge(k.pose, { rupper: { x: -28 }, lupper: { x: -28 }, root: { tz: k.pose.root.tz + 0.1 } }) : k.pose;
      return { ...k, t: +(tempo(k.t) + MID_DT).toFixed(3), pose };
    }),
  ],
  ball: [
    // passe chegando nas mãos do levantador (à direita, colado na rede), toque curto e batida
    { t: 0, p: [1.0, -3.0, 3.0], fly: true },
    { t: 0.47, p: [1.05, 1.95, 2.42], fly: true },
    { t: +(tempo(1.24) + MID_DT).toFixed(3), bone: "rhand", off: [0.13, 0.03, 0], fly: true },
    { t: +(tempo(1.62) + MID_DT).toFixed(3), p: [0.25, 8.6, 0.11] },
  ],
};

// Pipe: ataque do fundo, pelo meio. Passada de 4 passos e impulsão ANTES da linha dos 3 metros;
// o salto é bem mais para a frente, então ele bate e cai já dentro da zona de ataque.
const PIPE_LINE = 1.85;           // linha de 3 m (impulsão com os tornozelos em 1.4 e 1.62, pontas dos pés antes de 1.8)
const PIPE_DT = 0 - 1.35;         // a preparação da passada vira o início
const pipeDrift = (k) => {
  // depois da impulsão, empurra o corpo para a frente: o voo fica bem mais longo
  if (k.t <= 0.84) return k; // na impulsão os pés ainda estão no chão, antes da linha
  const add = ((k.pose.root.ty || 0) - 1.5) * 2.6;
  return shiftKeys([k], 0, add)[0];
};
const spikePipe = {
  name: "VOL_spike_pipe", label: "Pipe (ataque do fundo)", net: PIPE_LINE + 3, line3: PIPE_LINE,
  duration: +(2.55 + SPIKE_AIR_DT + PIPE_DT).toFixed(2),
  desc: "Ataque do fundo pelo meio: passada de 4 passos, impulsão antes da linha dos 3 metros e salto longo para a frente, batendo e caindo já depois da linha.",
  keys: [
    ...shiftKeys(SPIKE_APPROACH, PIPE_DT),
    ...shiftKeys(SPIKE_AIR.map(pipeDrift), SPIKE_AIR_DT + PIPE_DT),
  ],
  ball: [
    { t: 0, p: [2.2, 4.3, 2.4], fly: true },
    { t: +(1.24 + SPIKE_AIR_DT + PIPE_DT).toFixed(3), bone: "rhand", off: [0.13, 0.03, 0], fly: true },
    { t: +(1.7 + SPIKE_AIR_DT + PIPE_DT).toFixed(3), p: [0.25, 11.5, 0.11] },
  ],
};
const [spikeMiddleDiag, spikeMiddleLine] = attackDirs(spikeMiddle, { tc: tempo(1.24) + MID_DT, tf: tempo(1.4) + MID_DT,
  diag: { zc: -16, sc: 16, zf: -4, dest: [3.4, 7.2, 0.11] }, line: { zc: 14, sc: 4, zf: 12, dest: [-0.6, 8.4, 0.11] } });
const [spikePipeDiag, spikePipeLine] = attackDirs(spikePipe, { tc: 1.24 + SPIKE_AIR_DT + PIPE_DT, tf: 1.4 + SPIKE_AIR_DT + PIPE_DT,
  diag: { zc: -16, sc: 16, zf: -4, dest: [3.6, 10.6, 0.11] }, line: { zc: 14, sc: 4, zf: 12, dest: [-0.4, 12.0, 0.11] } });

// ------------------------------------------------------------------ cortada com passada (sem abrir)
// Para o controle do jogo: já está atrás, faz só a passada de 4 passos e pula.
const RUN_DT = -1.35; // a preparação da passada vira o início
const spikeRun = {
  name: "VOL_spike_run", label: "Cortada com passada", net: 2.5,
  duration: +(2.55 + SPIKE_AIR_DT + RUN_DT).toFixed(2),
  desc: "Já está na linha de ataque: passada de 4 passos (direito, esquerdo, direito longo, esquerdo fecha), pula, enverga, bate e cai.",
  keys: [...shiftKeys(SPIKE_APPROACH, RUN_DT), ...shiftKeys(SPIKE_AIR, SPIKE_AIR_DT + RUN_DT)],
  ball: [
    { t: 0, p: [-2.8, 1.9, 2.4], fly: true },
    ...shiftBall(SPIKE_BALL_AIR, SPIKE_AIR_DT + RUN_DT),
  ],
};
const [spikeRunDiag, spikeRunLine] = attackDirs(spikeRun, { tc: 1.24 + SPIKE_AIR_DT + RUN_DT, tf: 1.4 + SPIKE_AIR_DT + RUN_DT,
  diag: { zc: -16, sc: 16, zf: -4, dest: [3.6, 7.6, 0.11] }, line: { zc: 14, sc: 4, zf: 12, dest: [-0.35, 9.6, 0.11] } });

// No jogo o ataque tem dois toques: o 1º faz a passada e o pulo (parte A, até logo antes da batida),
// o 2º bate (parte B). takeoff = quando sai do chão (a partir daí o 2º toque vale), split = onde corta.
const hitParts = (list, takeoff, contact) => list.forEach((a) => { a.takeoff = +takeoff.toFixed(3); a.split = +(contact - 0.08).toFixed(3); });
hitParts([spikeRunDiag, spikeRunLine], 0.84 + SPIKE_AIR_DT + RUN_DT, 1.24 + SPIKE_AIR_DT + RUN_DT);
hitParts([spikeQuickDiag, spikeQuickLine], 0.84 + SPIKE_QUICK_DT, 1.24 + SPIKE_QUICK_DT);
hitParts([spikeMiddleDiag, spikeMiddleLine], tempo(0.84) + MID_DT, tempo(1.24) + MID_DT);
hitParts([spikePipeDiag, spikePipeLine], 0.84 + SPIKE_AIR_DT + PIPE_DT, 1.24 + SPIKE_AIR_DT + PIPE_DT);
hitParts([chinaDiag, chinaLine], 1.04, 1.3);

// ------------------------------------------------------------------ rituais antes do saque
// Cada jogador tem o seu: tocar um antes de cada saque. Todos terminam na mesma pose de espera do saque.
const RIT_STAND = { root: { tz: -0.03 }, lfootT: { tx: -0.08, ty: 0.12 }, rfootT: { tx: 0.12, ty: -0.08 },
  spine: { x: -6 }, neck: { x: 4 }, head: { x: 6 } };
const BOTH_HOLD = (ty, tz) => ({
  rhandT: { tx: 0.12, ty, tz, w: 1 }, lhandT: { tx: -0.06, ty, tz, w: 1 },
  rhand: { aw: 1, dx: -0.2, dy: 0.5, dz: 0.84, nx: -1, ny: 0, nz: 0.1 }, lhand: { aw: 1, dx: 0.2, dy: 0.5, dz: 0.84, nx: 1, ny: 0, nz: 0.1 },
});
const RIT_END = merge(RIT_STAND, BOTH_HOLD(0.32, -0.22));
const BALL_BOTH = { hands: true, woff: [0, 0.06, 0.02] };
// quicar a bola: inclina o corpo e bate a bola no chão três vezes com a mão direita
const DRIB_HAND = { aw: 1, dx: 0, dy: 1, dz: -0.15, nx: 0, ny: 0, nz: -1 }; // palma para baixo
const drib = (t, low) => ({ t, pose: merge(RIT_STAND, {
  root: { tz: -0.16 }, spine: { x: -30 }, spine1: { x: -8 }, neck: { x: 22 }, head: { x: 10 },
  rhandT: { tx: 0.2, ty: 0.36, tz: low ? -0.6 : -0.46, w: 1 }, rhand: DRIB_HAND, rfinger: { y: -40 },
  lupper: { x: 20, y: 12 }, lfore: { x: 50 } }) });
const GROUND_PT = [0.2, 0.62, 0.11];
const ritualBounce = {
  name: "VOL_ritual_bounce", label: "Ritual: quicar a bola", duration: 3.0, net: 9,
  desc: "Antes do saque: inclina o corpo e quica a bola no chão três vezes com a mão direita, segura com as duas mãos, levanta e olha o alvo.",
  keys: [
    { t: 0, pose: RIT_END },
    drib(0.3, false), drib(0.42, true),
    drib(0.82, false), drib(0.94, true),
    drib(1.34, false), drib(1.46, true),
    drib(1.86, false),
    // pega com as duas mãos
    { t: 2.1, pose: merge(RIT_STAND, BOTH_HOLD(0.36, -0.46), { root: { tz: -0.14 }, spine: { x: -26 }, neck: { x: 18 }, head: { x: 10 } }) },
    { t: 2.6, pose: merge(RIT_END, { head: { x: -2 } }) },
    { t: 3.0, pose: RIT_END },
  ],
  ball: [
    { t: 0, ...BALL_BOTH, hold: true },
    { t: 0.3, ...BALL_IN_R, hold: true },
    { t: 0.42, ...BALL_IN_R, fly: true }, { t: 0.62, p: GROUND_PT, fly: true },
    { t: 0.82, ...BALL_IN_R, hold: true },
    { t: 0.94, ...BALL_IN_R, fly: true }, { t: 1.14, p: GROUND_PT, fly: true },
    { t: 1.34, ...BALL_IN_R, hold: true },
    { t: 1.46, ...BALL_IN_R, fly: true }, { t: 1.66, p: GROUND_PT, fly: true },
    { t: 1.9, ...BALL_BOTH, hold: true },
    { t: 3.0, ...BALL_BOTH },
  ],
};
// girar a bola nas mãos: a bola gira entre as palmas, as mãos trocam de lado
const spinHands = (t, side) => ({ t, pose: merge(RIT_STAND, {
  rhandT: { tx: 0.13, ty: 0.32, tz: -0.2, w: 1 }, lhandT: { tx: -0.07, ty: 0.32, tz: -0.2, w: 1 },
  rhand: { aw: 1, dx: -0.3 * side, dy: 0.3, dz: 0.9 * side, nx: -1, ny: 0, nz: 0.1 },
  lhand: { aw: 1, dx: 0.3 * side, dy: 0.3, dz: -0.9 * side, nx: 1, ny: 0, nz: 0.1 },
  head: { x: 14 } }) });
const ritualSpin = {
  name: "VOL_ritual_spin", label: "Ritual: girar a bola", duration: 2.6, net: 9,
  desc: "Antes do saque: gira a bola entre as palmas olhando para ela, as mãos trocam de posição, depois para e olha o alvo.",
  keys: [
    { t: 0, pose: RIT_END },
    spinHands(0.3, 1), spinHands(0.6, -1), spinHands(0.9, 1), spinHands(1.2, -1), spinHands(1.5, 1),
    { t: 1.9, pose: merge(RIT_END, { head: { x: -2 } }) },
    { t: 2.6, pose: RIT_END },
  ],
  ball: [{ t: 0, ...BALL_BOTH, hold: true }, { t: 2.6, ...BALL_BOTH }],
};
// respirar e mirar: bola na mão esquerda, olha o alvo, puxa o ar (peito e ombros sobem), solta e
// aponta com a mão direita para onde vai sacar
const ritualBreath = {
  name: "VOL_ritual_breath", label: "Ritual: respirar e mirar", duration: 3.0, net: 9,
  desc: "Antes do saque: segura a bola na mão esquerda, olha o alvo, respira fundo (peito e ombros sobem), solta o ar e aponta para onde vai sacar.",
  keys: [
    { t: 0, pose: RIT_END },
    { t: 0.4, pose: merge(RIT_STAND, { lhandT: { tx: 0.0, ty: 0.3, tz: -0.42, w: 1 }, lhand: LHAND_HOLD, rupper: { x: 8, y: -6 }, rfore: { x: 15 }, head: { x: -4 } }) },
    // puxa o ar
    { t: 1.1, flat: true, pose: merge(RIT_STAND, { lhandT: { tx: 0.0, ty: 0.3, tz: -0.38, w: 1 }, lhand: LHAND_HOLD,
      root: { tz: 0.0 }, spine: { x: 2 }, spine1: { x: 6 }, rclav: { x: -8, z: 8 }, lclav: { x: -8, z: -8 }, neck: { x: 0 }, head: { x: -6 },
      rupper: { x: 8, y: -8 }, rfore: { x: 15 } }) },
    // solta o ar, ombros caem
    { t: 1.7, pose: merge(RIT_STAND, { lhandT: { tx: 0.0, ty: 0.3, tz: -0.44, w: 1 }, lhand: LHAND_HOLD,
      root: { tz: -0.05 }, spine: { x: -10 }, rclav: { x: 4 }, lclav: { x: 4 }, head: { x: 2 }, rupper: { x: 5 }, rfore: { x: 10 } }) },
    // aponta o alvo
    { t: 2.1, flat: true, pose: merge(RIT_STAND, { lhandT: { tx: 0.0, ty: 0.3, tz: -0.42, w: 1 }, lhand: LHAND_HOLD,
      rupper: { x: 85, y: -10 }, rfore: { x: 5 }, rfinger: { y: -40 }, head: { x: -4 } }) },
    { t: 2.5, pose: RIT_END },
    { t: 3.0, pose: RIT_END },
  ],
  ball: [
    { t: 0, ...BALL_BOTH, hold: true },
    { t: 0.4, ...BALL_IN_L, hold: true },
    { t: 2.5, ...BALL_BOTH, hold: true },
    { t: 3.0, ...BALL_BOTH },
  ],
};
// secar a mão e bater na bola: passa a mão direita no short, depois dá dois tapas na bola
const SLAP_UP = { rhandT: { tx: 0.16, ty: 0.34, tz: -0.05, w: 1 }, rhand: DRIB_HAND };
const SLAP_HIT = { rhandT: { tx: 0.1, ty: 0.32, tz: -0.2, w: 1 }, rhand: DRIB_HAND };
const LBALL = { lhandT: { tx: 0.04, ty: 0.32, tz: -0.38, w: 1 }, lhand: LHAND_HOLD };
const ritualWipe = {
  name: "VOL_ritual_wipe", label: "Ritual: secar a mão e bater na bola", duration: 2.8, net: 9,
  desc: "Antes do saque: passa a mão direita no short para secar, depois dá dois tapas na bola apoiada na mão esquerda.",
  keys: [
    { t: 0, pose: RIT_END },
    { t: 0.35, pose: merge(RIT_STAND, LBALL, { rhandT: { tx: 0.24, ty: 0.06, tz: -0.62, w: 1 }, rhand: { aw: 1, dx: 0, dy: 0.2, dz: -1, nx: -1, ny: 0, nz: 0 } }) },
    // mão desce pela coxa
    { t: 0.6, pose: merge(RIT_STAND, LBALL, { rhandT: { tx: 0.25, ty: 0.08, tz: -0.78, w: 1 }, rhand: { aw: 1, dx: 0, dy: 0.2, dz: -1, nx: -1, ny: 0, nz: 0 }, spine: { x: -12 } }) },
    { t: 0.8, pose: merge(RIT_STAND, LBALL, { rhandT: { tx: 0.24, ty: 0.06, tz: -0.62, w: 1 }, rhand: { aw: 1, dx: 0, dy: 0.2, dz: -1, nx: -1, ny: 0, nz: 0 } }) },
    { t: 1.0, pose: merge(RIT_STAND, LBALL, { rhandT: { tx: 0.25, ty: 0.08, tz: -0.78, w: 1 }, rhand: { aw: 1, dx: 0, dy: 0.2, dz: -1, nx: -1, ny: 0, nz: 0 }, spine: { x: -12 } }) },
    // dois tapas na bola
    { t: 1.3, pose: merge(RIT_STAND, LBALL, SLAP_UP, { head: { x: 14 } }) },
    { t: 1.42, pose: merge(RIT_STAND, LBALL, SLAP_HIT, { head: { x: 14 } }) },
    { t: 1.6, pose: merge(RIT_STAND, LBALL, SLAP_UP, { head: { x: 14 } }) },
    { t: 1.72, pose: merge(RIT_STAND, LBALL, SLAP_HIT, { head: { x: 14 } }) },
    { t: 2.2, pose: RIT_END },
    { t: 2.8, pose: RIT_END },
  ],
  ball: [
    { t: 0, ...BALL_BOTH, hold: true },
    { t: 0.3, ...BALL_IN_L, hold: true },
    { t: 2.1, ...BALL_BOTH, hold: true },
    { t: 2.8, ...BALL_BOTH },
  ],
};

// ------------------------------------------------------------------ com o pé: recurso para a bola que já está quase no chão
const ABRE = (r, l, ar = 62, al = 62, f = 22) => ({ rupper: { x: r, y: -ar }, lupper: { x: l, y: al }, rfore: { x: f }, lfore: { x: f }, rfinger: { y: -20 }, lfinger: { y: 10 } });
// defesa (referência: recuperação com o pé em jogo): passadas longas, o corpo desce sobre a perna de apoio,
// a outra sobe quase esticada, a bola sai do peito do pé e o jogador cai sentado, desliza e levanta
const SENTA = LYING + 0.05;
const digFoot = {
  name: "VOL_dig_foot", label: "Defesa com o pé", duration: 2.3,
  desc: "Corre na bola que está caindo, desce sobre a perna de apoio, estica a outra perna e salva com o peito do pé. Cai sentado, desliza e levanta.",
  keys: [
    { t: 0, pose: READY },
    // passada direita, braços abrindo
    { t: 0.14, pose: { root: { tz: -0.17, ty: 0.32 }, rfootT: { tx: 0.09, ty: 0.56 }, rfoot: { x: 8 }, lfootT: { tx: -0.1, ty: -0.08, tz: 0.14 }, lfoot: { x: -42 },
      spine: { x: -22 }, spine1: { x: -8 }, neck: { x: 14 }, head: { x: 10 }, ...ABRE(-18, 40, 34, 34, 40) } },
    // passada longa da esquerda: é a perna de apoio
    { t: 0.3, pose: { root: { tz: -0.24, ty: 0.86 }, lfootT: { tx: -0.09, ty: 1.18, tz: 0.01 }, lfoot: { x: 10 }, rfootT: { tx: 0.1, ty: 0.42, tz: 0.16 }, rfoot: { x: -46 },
      spine: { x: -12 }, spine1: { x: -4 }, neck: { x: 6 }, head: { x: 4 }, ...ABRE(-26, 40, 58, 58) } },
    // o quadril desce e fica para trás, joelho direito passa à frente
    { t: 0.43, pose: { root: { tz: -0.4, ty: 1.1, x: 8 }, lfootT: { tx: -0.1, ty: 1.2 }, rfootT: { tx: 0.09, ty: 1.4, tz: 0.13 }, rfoot: { x: -20 },
      spine: { x: -12 }, spine1: { x: -6 }, neck: { x: 0 }, head: { x: -4 }, ...ABRE(-14, 34, 68, 68) } },
    // contato: perna quase esticada, peito do pé embaixo da bola, braços abertos para equilibrar
    { t: 0.54, flat: true, pose: { root: { tz: -0.53, ty: 1.27, x: 16 }, lfootT: { tx: -0.12, ty: 1.24 }, lfoot: { x: -6 }, rfootT: { tx: 0.08, ty: 2.02, tz: 0.23 }, rfoot: { x: 22 },
      spine: { x: -14 }, spine1: { x: -8 }, neck: { x: -2 }, head: { x: -4 }, ...ABRE(-10, 26, 74, 74) } },
    // a perna continua subindo e o corpo senta
    { t: 0.7, pose: { root: { tz: -0.72, ty: 1.5, x: 24 }, lfootT: { tx: -0.17, ty: 1.4, tz: 0.01 }, lfoot: { x: -18 }, rfootT: { tx: 0.09, ty: 2.13, tz: 0.44 }, rfoot: { x: 34 }, lthigh: { z: 24 },
      spine: { x: -12 }, spine1: { x: -6 }, neck: { x: 6 }, head: { x: 14 }, ...ABRE(-26, -6, 62, 66) } },
    // sentado, mão esquerda atrás amortece, desliza
    { t: 0.9, pose: { root: { tz: SENTA, ty: 1.76, x: 26 }, lfootT: { tx: -0.24, ty: 1.84, tz: 0.01 }, lfoot: { x: -8 }, rfootT: { tx: 0.1, ty: 2.38, tz: 0.33 }, rfoot: { x: 30 }, lthigh: { z: 42 },
      spine: { x: -10 }, spine1: { x: -6 }, neck: { x: 4 }, head: { x: 16 }, ...ABRE(-40, -40, 34, 40, 14) } },
    { t: 1.16, flat: true, pose: { root: { tz: SENTA, ty: 1.92, x: 20 }, lfootT: { tx: -0.22, ty: 2.04 }, rfootT: { tx: 0.12, ty: 2.52, tz: 0.05 }, rfoot: { x: 16 }, lthigh: { z: 36 },
      spine: { x: -16 }, spine1: { x: -8 }, neck: { x: 6 }, head: { x: 12 }, ...ABRE(-34, -34, 30, 34, 14) } },
    // recolhe a perna, joga o peso para a frente e levanta
    { t: 1.46, pose: { root: { tz: -0.62, ty: 2.02, x: -8 }, lfootT: { tx: -0.17, ty: 2.06 }, rfootT: { tx: 0.13, ty: 2.24 }, spine: { x: -34 }, spine1: { x: -10 }, neck: { x: 20 }, head: { x: 16 },
      ...ABRE(34, 34, 16, 16, 34) } },
    { t: 1.8, pose: merge(READY, { root: { ty: 2.1, tz: -0.3 }, lfootT: { ty: 2.06 }, rfootT: { ty: 2.24 } }) },
    { t: 2.3, pose: merge(READY, { root: { ty: 2.1 }, lfootT: { ty: 2.06 }, rfootT: { ty: 2.24 } }) },
  ],
  ball: [
    { t: 0, p: [0.2, 4.4, 2.2], fly: true },
    { t: 0.54, bone: "rfoot", off: [0.08, 0, 0], woff: [0, 0.03, 0.16], fly: true },
    { t: 1.6, p: [0.1, 1.4, 3.6] },
  ],
};
// levantamento de chapa (referência: tutorial de futevôlei): apoio flexionado e perto da bola, braços abertos,
// joelho aberto para fora e a parte de dentro do pé virada para cima, como uma bandeja
const setFoot = {
  name: "VOL_set_foot", label: "Levantamento com o pé (chapa)", duration: 1.3,
  desc: "Passe baixo demais para a manchete: flexiona a perna de apoio, abre os braços e levanta a bola com a parte de dentro do pé.",
  keys: [
    { t: 0, pose: READY },
    { t: 0.15, pose: merge(READY, ABRE(24, 26, 36, 36), { root: { tz: -0.16, ty: 0.04, tx: -0.05 }, lfootT: { tx: -0.08, ty: 0.12, tz: 0.03 }, rfootT: { tx: 0.14, ty: -0.06, tz: 0.02 }, rfoot: { x: -16, z: -14 }, spine: { x: -18 } }) },
    // peso na esquerda, joelho direito abre para fora
    { t: 0.31, pose: merge(READY, ABRE(12, 18, 60, 64), { root: { tz: -0.2, ty: 0.08, tx: -0.11 }, lfootT: { tx: -0.08, ty: 0.14 }, rfootT: { tx: 0.12, ty: 0.12, tz: 0.12 }, rthigh: { z: -52 }, rfoot: { x: 0, y: 28, z: -36 }, spine: { x: -20, y: -4 }, spine1: { x: -8 }, head: { x: 2 } }) },
    // contato: a chapa do pé na horizontal, embaixo da bola
    { t: 0.45, flat: true, pose: merge(READY, ABRE(6, 14, 70, 76), { root: { tz: -0.18, ty: 0.09, tx: -0.12, x: 3 }, lfootT: { tx: -0.08, ty: 0.14 }, rfootT: { tx: 0.0, ty: 0.42, tz: 0.27 }, rthigh: { z: -66 }, rfoot: { x: 0, y: 62, z: -46 }, spine: { x: -18, y: -6 }, spine1: { x: -8 }, neck: { x: 0 }, head: { x: -6 } }) },
    // sobe junto com a bola, sem chutar forte
    { t: 0.63, pose: merge(READY, ABRE(8, 16, 76, 80), { root: { tz: -0.07, ty: 0.08, tx: -0.12, x: 5 }, lfootT: { tx: -0.08, ty: 0.14, tz: 0.01 }, lfoot: { x: -5 }, rfootT: { tx: -0.04, ty: 0.44, tz: 0.56 }, rthigh: { z: -70 }, rfoot: { x: 0, y: 66, z: -46 }, spine: { x: -8, y: -5 }, spine1: { x: -2 }, neck: { x: 8 }, head: { x: 20 } }) },
    { t: 0.92, pose: merge(READY, ABRE(18, 22, 44, 46), { root: { tz: -0.12, ty: 0.08, tx: -0.04 }, lfootT: { tx: -0.09, ty: 0.14 }, rfootT: { tx: 0.14, ty: 0.14, tz: 0.1 }, rthigh: { z: -24 }, rfoot: { x: 0, y: 14, z: -18 }, spine: { x: -14 }, head: { x: 22 } }) },
    { t: 1.3, pose: merge(READY, { root: { ty: 0.06 }, lfootT: { ty: 0.14 }, rfootT: { ty: 0.06 } }) },
  ],
  ball: [
    { t: 0, p: [0.1, 3.2, 2.2], fly: true },
    { t: 0.45, bone: "rfoot", off: [0.08, 0, 0], woff: [0, 0.03, 0.16], fly: true },
    { t: 1.3, p: [0.1, 0.9, 4.6] },
  ],
};
export default [idle, shuffleR, shuffleL, moveF, moveB, bump, digR, digL,
  set, setBack, setBump, setBumpBack, setOneHand, setOneHandBack, setShoot, setQuick, setPipe, setBroken, setBrokenBack, setDive, digSet,
  spikeDiag, spikeLine, spikeRunDiag, spikeRunLine, spikeQuickDiag, spikeQuickLine, upright(spikeShootDiag, 0.3), upright(spikeShootLine, 0.3), upright(spikeMiddleDiag, 0.32), upright(spikeMiddleLine, 0.32), upright(chinaDiag, 0.88), upright(chinaLine, 0.88),
  spikePipeDiag, spikePipeLine,
  ritualBounce, ritualSpin, ritualBreath, ritualWipe,
  serveUnder, serve, serveFloat, serveJumpFloat, serveJump, block, digRoll, dive, digFoot, setFoot];

export { READY, merge, mirrorPose, footAt, aim, ankle };
