// Carrega o jogador (malha + esqueleto + animações) e monta instâncias com roupa, pele e cabelo próprios.
// Os arquivos estão em Z para cima; aqui vira o padrão da three.js (Y para cima, jogador olhando para -Z).
import * as THREE from "three";

const TYPES = { Float32Array, Uint16Array, Uint32Array, Uint8Array };
const base = new URL("../assets/", import.meta.url);
const json = async (f) => (await fetch(new URL(f, base))).json();
const bin = async (f) => (await fetch(new URL(f, base))).arrayBuffer();
const swap = (a) => { for (let i = 0; i < a.length; i += 3) { const y = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = -y; } return a; };

// movimentos que mudam de lado no canhoto
export const HANDED = /^(spike|serve|set_onehand|ritual|dive|set_dive|fist|dig_foot|set_foot|ft_(pe$|coxa|ombro|pinga|voleio|cintura|saque|letra|shark|aguia)|al_(cal|dorme_pe$|ecl|esc|bic|cam))/;

export async function loadPlayer(quality = "player", pequeno = false) {   // pequeno: rosto em 512, para celular e TV
  const [meta, buf, am, ab, cm, cb] = await Promise.all([json(quality + ".json"), bin(quality + ".bin"), json("anims.json"), bin("anims.bin"), json("cenas.json"), bin("cenas.bin")]);
  const g = new THREE.BufferGeometry();
  for (const [name, a] of Object.entries(meta.attributes)) {
    let arr = new TYPES[a.type](buf, a.offset, a.count);
    if (["position", "normal", "rest"].includes(name)) arr = swap(arr);
    if (name === "index") g.setIndex(new THREE.BufferAttribute(arr, 1)); else g.setAttribute(name, new THREE.BufferAttribute(arr, a.size));
  }
  meta.groups.forEach((x, i) => g.addGroup(x.start, x.count, i));
  if (quality === "player_mini") {   // malha grossa: afasta um pouco a roupa para o que está por baixo não vazar
    const P = g.attributes.position.array, N = g.attributes.normal.array, ix = g.index.array, seen = new Set();
    for (const x of meta.groups) { const k = { jersey: 0.009, tank: 0.009, pad: 0.007 }[x.mat]; if (!k) continue; for (let i = x.start; i < x.start + x.count; i++) { const v = ix[i] * 3; if (seen.has(v)) continue; seen.add(v); for (let j = 0; j < 3; j++) P[v + j] += N[v + j] * k; } }
  }
  g.computeBoundingSphere();
  const tex = async (f, srgb) => { const t = await new THREE.TextureLoader().loadAsync(new URL(f, base).href); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const [face, mask] = await Promise.all([tex(pequeno ? "face_p.png" : "face.png", true), tex(pequeno ? "face_mask_p.png" : "face_mask.png", false)]);
  const clips = {};
  for (const a of am.anims) clips[a.name] = { ...a, data: new Int16Array(ab, a.offset, a.frames * (3 + am.bones * 4)) };
  for (const a of cm.anims) clips[a.name] = { ...a, data: new Int16Array(cb, a.offset, a.frames * (3 + cm.bones * 4)) };   // comemorações e gestos das cenas
  // canhoto: o mesmo movimento visto no espelho (só nos fundamentos que têm mão certa)
  const swapB = meta.bones.map((b) => { const o = b.name.startsWith("r_") ? "l_" + b.name.slice(2) : b.name.startsWith("l_") ? "r_" + b.name.slice(2) : b.name; return meta.bones.findIndex((x) => x.name === o); });
  const mx = (p) => p && [-p[0], ...p.slice(1)];
  for (const c of Object.values(clips)) if (HANDED.test(c.name)) c.left = { ...c, mir: swapB, root: c.root?.map(mx), ball: c.ball && { ...c.ball, cp: mx(c.ball.cp), path: c.ball.path?.map(mx), carry: c.ball.carry?.map(mx) } };
  let simples = null; if (pequeno && quality === "player_mini") { const [m, b] = await Promise.all([json("player_leve.json"), bin("player_leve.bin")]); simples = { index: new Uint16Array(b), groups: m.groups }; }   // menos triângulos, com os mesmos pontos
  return { simples, geometry: g, bones: meta.bones, mats: meta.groups.map((x) => x.mat), face, mask, clips, fps: am.fps };
}

// estampas da carreira, na cor do detalhe. A metade direita da textura é sempre o lado direito do corpo, na frente e nas costas
const ESTAMPA = {
  listras: (x) => { for (let a = 24; a < 512; a += 116) x.fillRect(a, 0, 48, 512); },
  faixa: (x) => { x.fillRect(0, 322, 512, 62); x.globalAlpha = 0.55; x.fillRect(0, 396, 512, 12); },
  diagonal: (x, back) => { x.beginPath(); const p = [[70, 0], [190, 0], [512, 400], [512, 512], [470, 512]]; p.forEach(([a, b], i) => x[i ? "lineTo" : "moveTo"](back ? 512 - a : a, b)); x.fill(); },
  degrade: (x, back, o) => { const g = x.createLinearGradient(0, 210, 0, 470); g.addColorStop(0, o.accent + "00"); g.addColorStop(1, o.accent); x.fillStyle = g; x.fillRect(0, 0, 512, 512); },
  metade: (x) => x.fillRect(256, 0, 256, 512),
};
// contornos do escudo, em volta de (0, 0)
const FORMA = {
  escudo: (x) => { x.moveTo(-17, -19); x.lineTo(17, -19); x.lineTo(17, 5); x.quadraticCurveTo(14, 19, 0, 26); x.quadraticCurveTo(-14, 19, -17, 5); },
  circulo: (x) => x.arc(0, 0, 20, 0, 7), losango: (x) => { x.moveTo(0, -27); x.lineTo(23, 0); x.lineTo(0, 27); x.lineTo(-23, 0); }, hexagono: (x) => { for (let i = 0; i < 6; i++) x.lineTo(23 * Math.sin((i * Math.PI) / 3), -23 * Math.cos((i * Math.PI) / 3)); },
  flamula: (x) => { x.moveTo(-17, -20); x.lineTo(17, -20); x.lineTo(17, 27); x.lineTo(0, 16); x.lineTo(-17, 27); }, triangulo: (x) => { x.moveTo(-28, -17); x.lineTo(28, -17); x.lineTo(0, 30); },
};
export function desenhaEscudo(x, forma, fundo, traco) {
  x.fillStyle = fundo; x.beginPath(); (FORMA[forma] || FORMA.escudo)(x); x.closePath(); x.fill();
  x.strokeStyle = traco; x.lineWidth = 2.4; x.beginPath(); x.arc(0, 0, 10.5, 0, 7); x.moveTo(-10, -2); x.quadraticCurveTo(0, -7, 6, 8); x.moveTo(1, -10); x.quadraticCurveTo(2, 0, -8, 6); x.moveTo(10, -1); x.quadraticCurveTo(3, -3, 1, -10); x.stroke();
}
// camisa: cor, detalhe lateral e número (desenhado numa textura; frente e costas)
function jerseyTexture(o, k0 = 1) {
  const c = document.createElement("canvas"); c.width = 1024 * k0; c.height = 512 * k0;
  const x = c.getContext("2d"); x.scale(k0, k0);
  for (const [k, back] of [[0, false], [512, true]]) {
    x.fillStyle = o.color; x.fillRect(k, 0, 512, 512);
    if (ESTAMPA[o.estampa]) { x.save(); x.translate(k, 0); x.beginPath(); x.rect(0, 0, 512, 512); x.clip(); x.fillStyle = o.accent; ESTAMPA[o.estampa](x, back, o); x.restore(); }
    // estampa tom sobre tom: recortes diagonais bem suaves e barra um pouco mais escura
    x.save(); x.beginPath(); x.rect(k, 0, 512, 512); x.clip();
    for (const [a, b, w, al] of [[-60, 380, 90, 0.05], [90, 560, 46, 0.045], [250, 470, 120, 0.04], [420, 600, 60, 0.05]]) { x.globalAlpha = al; x.fillStyle = al > 0.045 ? "#000" : "#fff"; x.beginPath(); x.moveTo(k + a, 512); x.lineTo(k + a + w, 512); x.lineTo(k + b + w * 0.4, 0); x.lineTo(k + b, 0); x.fill(); }
    const gr = x.createLinearGradient(0, 300, 0, 512); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.10)"); x.globalAlpha = 1; x.fillStyle = gr; x.fillRect(k, 300, 512, 212);
    x.restore();
    if (!back && o.escudo) { x.save(); x.translate(k + 256 - 56, 128); if (o.escudo !== "nenhum") desenhaEscudo(x, o.escudo, o.text, o.color); x.restore(); }   // carreira
    else if (!back) {   // escudo do time (desenho próprio: escudo com bola)
      x.save(); x.translate(k + 256 - 56, 128); x.fillStyle = o.accent; x.beginPath(); x.moveTo(-17, -19); x.lineTo(17, -19); x.lineTo(17, 5); x.quadraticCurveTo(14, 19, 0, 26); x.quadraticCurveTo(-14, 19, -17, 5); x.fill();
      x.strokeStyle = o.color; x.lineWidth = 2.4; x.beginPath(); x.arc(0, 0, 10.5, 0, 7); x.moveTo(-10, -2); x.quadraticCurveTo(0, -7, 6, 8); x.moveTo(1, -10); x.quadraticCurveTo(2, 0, -8, 6); x.moveTo(10, -1); x.quadraticCurveTo(3, -3, 1, -10); x.stroke(); x.restore();
    }
    x.save(); if (!back) { x.translate(k * 2 + 512, 0); x.scale(-1, 1); }   // a frente é vista ao contrário
    x.fillStyle = o.text; x.textAlign = "center"; x.textBaseline = "middle";
    x.font = `800 ${back ? 170 : 96}px "Arial Narrow", Arial, sans-serif`; if (ESTAMPA[o.estampa]) { x.strokeStyle = o.color; x.lineWidth = back ? 16 : 11; x.lineJoin = "round"; x.strokeText(String(o.number), k + 256, back ? 230 : 205); } x.fillText(String(o.number), k + 256, back ? 230 : 205);
    if (back && o.name) { x.font = '700 40px "Arial Narrow", Arial, sans-serif'; if (ESTAMPA[o.estampa]) { x.lineWidth = 8; x.strokeText(o.name.toUpperCase(), k + 256, 118, 300); } x.fillText(o.name.toUpperCase(), k + 256, 118, 300); }
    x.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// GLSL comum: posição na pose base (X direita, Y frente, Z cima), ruído e relevo
const HEAD = `varying float vAo; varying float vHl; varying float vBack; varying vec2 vU; varying vec3 vR; varying vec3 vRn;
float hh(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ns(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hh(i), hh(i + vec3(1,0,0)), f.x), mix(hh(i + vec3(0,1,0)), hh(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hh(i + vec3(0,0,1)), hh(i + vec3(1,0,1)), f.x), mix(hh(i + vec3(0,1,1)), hh(i + vec3(1,1,1)), f.x), f.y), f.z); }
float ln(float d){ float w = max(fwidth(d), 1e-5); return clamp(0.5 - d / w, 0.0, 1.0); }
// malha esportiva: furinhos em colmeia; some com a distância para não piscar
float knit(vec3 r, float s, out float fade){ vec2 u = vec2(abs(r.x) > 0.21 ? r.y : r.x, r.z) * s; u.x += 0.5 * floor(mod(floor(u.y), 2.0)); vec2 f = fract(u) - 0.5; fade = 1.0 - smoothstep(0.25, 0.9, max(fwidth(u.x), fwidth(u.y))); return smoothstep(0.12, 0.34, length(f)); }
// rugas de tecido: vales finos entre dobras largas, em duas escalas
float wrink(vec3 p){ vec3 w = p + 0.045 * vec3(ns(p * 9.0), ns(p * 9.0 + 5.0), ns(p * 9.0 + 11.0)); float a = ns(w * vec3(17.0, 17.0, 10.0)), b = ns(w * vec3(38.0, 38.0, 22.0) + 3.0); return a * a * 1.3 + 0.22 * b; }
float seam(float d){ return ln(abs(d) - 0.0011) ; }
vec3 bump(vec3 n, float h, float k){ vec3 sx = dFdx(vViewPosition), sy = dFdy(vViewPosition), a = cross(sy, n), b = cross(n, sx); float d = dot(sx, a);
  vec3 g = sign(d) * (dFdx(h) * a + dFdy(h) * b); return normalize(abs(d) * n + g * k); }
`;
function shade(m, o = {}) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, o.uniforms || {});
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float ao; attribute float hl; attribute vec3 rest; varying float vAo; varying float vHl; varying float vBack; varying vec2 vU; varying vec3 vR; varying vec3 vRn;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvAo = ao; vHl = hl; vBack = normal.z; vU = uv; vR = vec3(rest.x, -rest.z, rest.y); vRn = vec3(sign(rest.x + 1e-6) * normal.x, -normal.z, normal.y);");
    // pele: a luz entra e espalha, então a passagem para a sombra fica avermelhada em vez de cinza
    if (o.skin) s.fragmentShader = s.fragmentShader.replace("#include <lights_physical_pars_fragment>", THREE.ShaderChunk.lights_physical_pars_fragment.replace("vec3 irradiance = dotNL * directLight.color;", "vec3 sw = vec3(0.30, 0.11, 0.07); vec3 irradiance = dotNL * directLight.color; vec3 sss = saturate((dot(geometryNormal, directLight.direction) + sw) / (1.0 + sw)) * directLight.color;")
      .replace("reflectedLight.directDiffuse += irradiance * BRDF_Lambert", "reflectedLight.directDiffuse += sss * BRDF_Lambert"));
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + (o.head || ""))
      .replace("#include <clipping_planes_pars_fragment>", "#include <clipping_planes_pars_fragment>\n" + HEAD)
      .replace("#include <color_fragment>", `#include <color_fragment>\n vec3 q = vec3(abs(vR.x), vR.y, vR.z);\n${o.color || ""}\ndiffuseColor.rgb *= mix(${o.skin ? "vec3(0.62,0.40,0.34)" : "vec3(0.42)"}, vec3(1.0), smoothstep(0.25, 1.0, vAo));`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\n${o.rough || ""}`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${o.bump || ""}`);
  };
  m.customProgramCacheKey = () => (o.key || "ao") + (o.skin ? "s" : "");
  return m;
}

export const HAIRS = ["fade", "curly", "side", "bun", "buzz", "bald"];
// fios: ruído esticado na direção em que o cabelo é penteado
const FLOW = {
  fade: "vec3(vR.x * 420.0, vR.y * 420.0, vR.z * 260.0)", curly: "vec3(vR * 330.0)",
  side: "vec3(vR.x * 60.0 + vR.y * 40.0, vR.y * 900.0 - vR.x * 330.0, vR.z * 170.0)",
  bun: "vec3(atan(vR.x, vR.z - 1.775) * 85.0, vR.y * 45.0, 0.0)",
};
export function makeMaterials(L, o) {
  const std = (color, rough, extra) => shade(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 }), extra);
  const jt = jerseyTexture(o), skin = new THREE.Color(o.skin), hair = new THREE.Color(o.hair), acc = new THREE.Color(o.accent);
  const style = o.hairStyle || "fade", A = { uA: { value: acc } }, cloth = "normal = bump(normal, wr, 0.0050 * wk); normal = bump(normal, kn, 0.00016 * kf);",
    KN = "float kf; float kn = knit(vR, 520.0, kf); float wr = wrink(vR); diffuseColor.rgb *= mix(1.0, 0.90 + 0.12 * kn, kf); diffuseColor.rgb *= 0.93 + 0.09 * smoothstep(0.2, 1.1, wr);";
  // pele: manchas de cor, juntas mais escuras, palma mais clara e veias do antebraço
  const SKIN = `diffuseColor.rgb *= 0.90 + 0.10 * ns(vR * 26.0) + 0.09 * ns(vR * 95.0);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.86, 0.72, 0.68), 0.55 * smoothstep(0.050, 0.015, length(q - vec3(0.365, -0.032, 1.245))));
    float fa = dot(q - vec3(0.370, -0.0117, 1.2556), vec3(0.6005, 0.1201, -0.7906)), hand = smoothstep(0.255, 0.285, fa) * step(0.3, q.x);
    float palm = hand * smoothstep(-0.2, 0.5, dot(vRn, vec3(-0.80, 0.09, -0.59)));
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb, vec3(0.80, 0.52, 0.42), 0.55), palm);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.05, 0.86, 0.82), hand * smoothstep(0.36, 0.42, fa) * 0.7);
    float vx = q.y * 34.0 + 1.1 * ns(vec3(fa * 16.0, 3.0, q.y * 9.0)); float vein = smoothstep(0.16, 0.0, abs(fract(vx + fa * 1.6) - 0.5)) * step(0.3, q.x) * smoothstep(0.03, 0.10, fa) * (1.0 - palm) * smoothstep(0.42, 0.62, ns(vR * 11.0));
    diffuseColor.rgb *= 1.0 - 0.05 * vein;`;
  const mkSkin = (vis, mais = "") => { const m = std(o.skin, 0.55, { skin: true, key: (mais ? "skinb" : "skin") + (o.calca ? "c" : ""), color: SKIN + mais + (o.calca ? "if (vR.z < 1.02 && abs(vR.x) < 0.29) diffuseColor.rgb = vec3(0.0033, 0.0144, 0.0369) * (0.9 + 0.2 * ns(vR * 60.0));" : ""), rough: "roughnessFactor = 0.50 + 0.14 * ns(vR * 240.0);", bump: "normal = bump(normal, ns(vR * 620.0) + 0.6 * ns(vR * 1300.0) + 1.6 * vein, 0.00012);" }); m.visible = vis; return m; };
  const nu = !!o.semCamisa, praia = !!o.praia, tank = !!o.tank, all = {   // praia: descalço; semCamisa: tronco nu
    skin: mkSkin(true), skin_j: mkSkin(!tank && !nu), skin_t: mkSkin(tank && !nu), skin_l: mkSkin(!praia), skin_f: mkSkin(praia), skin_b: mkSkin(nu, `
      float pp = length((q - vec3(0.083, 0.088, 1.372)) / vec3(1.0, 1.6, 1.0)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.66, 0.46, 0.42), smoothstep(0.0125, 0.0085, pp) * step(0.0, vR.y) * 0.85);
      float fr = smoothstep(0.02, 0.06, vR.y); float ab = fr * smoothstep(1.28, 1.24, q.z) * smoothstep(1.03, 1.06, q.z);
      float gr = max(smoothstep(0.010, 0.0, q.x), smoothstep(0.080, 0.05, q.x) * max(max(smoothstep(0.012, 0.0, abs(q.z - 1.235)), smoothstep(0.012, 0.0, abs(q.z - 1.178))), 0.8 * smoothstep(0.012, 0.0, abs(q.z - 1.122))));
      gr = max(gr, 0.8 * smoothstep(0.016, 0.0, abs(q.x - 0.076 - 0.05 * (q.z - 1.12)))); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.80, 0.70, 0.67), gr * ab * 0.5);
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.82, 0.72, 0.69), fr * 0.7 * smoothstep(0.010, 0.0, q.x) * smoothstep(1.29, 1.33, q.z) * smoothstep(1.46, 1.42, q.z));
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.42, 0.30, 0.28), smoothstep(0.0085, 0.004, length(vec2(q.x, (vR.z - 1.088) * 0.75))) * fr);`),
    head: std("#ffffff", 0.55, { skin: true, key: "head",
      uniforms: { uFace: { value: L.face }, uMask: { value: L.mask }, uSkin: { value: skin }, uHair: { value: hair }, uCut: { value: style === "bald" ? 0.22 : 0.86 } },
      head: "uniform sampler2D uFace; uniform sampler2D uMask; uniform vec3 uSkin; uniform vec3 uHair; uniform float uCut; float eyeM; vec2 fmk;",
      color: `vec2 fu = vec2((vR.x + 0.1) / 0.2, (vR.z - 1.62) / 0.24); float ft = smoothstep(0.000, 0.026, vR.y - 0.3 * max(0.0, q.x - 0.066)) * smoothstep(0.03, 0.12, fu.y) * smoothstep(0.98, 0.9, fu.y); fmk = texture2D(uMask, fu).rg; fmk = mix(vec2(1.0, 0.5), fmk, ft); eyeM = fmk.r;
        diffuseColor.rgb = mix(vec3(0.92), texture2D(uFace, fu).rgb, ft) * mix(vec3(1.0), uSkin * 1.087 * (0.90 + 0.10 * ns(vR * 26.0) + 0.09 * ns(vR * 95.0)), eyeM);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.06, 0.84, 0.80), 0.5 * eyeM * smoothstep(0.066, 0.080, q.x));
        float sc = smoothstep(-0.011, 0.004, vHl + 0.006 * (ns(vR * 700.0) - 0.5)); diffuseColor.rgb = mix(diffuseColor.rgb, uHair * (0.8 + 0.5 * ns(vR * 1500.0)), sc * uCut);`,
      rough: "roughnessFactor = mix(0.16, 0.50 + 0.12 * ns(vR * 240.0) - 0.08 * smoothstep(0.03, 0.0, q.x) * step(0.0, vR.y), eyeM);", bump: "normal = bump(normal, fmk.g * 9.0 + 0.5 * ns(vR * 900.0), 0.00020 * eyeM);" }),
    ...Object.fromEntries(["jersey", "tank"].map((name) => { const T = name === "tank"; const m = std("#ffffff", 0.80, { key: name, uniforms: { uJ: { value: jt }, ...A }, head: "uniform sampler2D uJ; uniform vec3 uA;",
      color: `diffuseColor.rgb = texture2D(uJ, vec2(vU.x * 0.5 + (vBack > 0.0 ? 0.5 : 0.0), vU.y)).rgb;
        float wk = 0.35 + 0.65 * smoothstep(1.34, 1.12, q.z); wk = max(wk, 0.8 * step(0.21, q.x)); float side = max(max(abs(q.y + 0.006) - mix(0.050, 0.010, smoothstep(1.00, 1.33, q.z)), q.z - 1.335), q.x - mix(0.215, 0.170, smoothstep(1.10, 1.25, q.z)));
        ${T ? "float cuff = max((length(vec2((q.y + 0.008) / 0.082, (q.z - 1.425) / 0.108)) - 1.0) * 0.09, 0.114 - q.x) - 0.009;" : "float cuff = 0.140 - dot(q - vec3(0.183, -0.006, 1.468), vec3(0.6605, -0.0200, -0.7506));"}
        ${T ? "float neck = length((q - vec3(0.0, 0.016, 1.562)) / vec3(0.078, 0.094, 0.082)) - 1.14;" : "float neck = length((q - vec3(0.0, 0.012, 1.562)) / vec3(0.074, 0.090, 0.066)) - 1.17;"}
        diffuseColor.rgb = mix(diffuseColor.rgb, uA, max(max(ln(side), ln(cuff) * ${T ? "step(1.25, q.z)" : "step(0.2, q.x)"}), ln(neck * 0.07)));
        float al = dot(q - vec3(0.183, -0.006, 1.468), vec3(0.6605, -0.0200, -0.7506));
        float st = max(max(seam(side), seam(cuff + 0.0035) * ${T ? "step(1.25, q.z)" : "step(0.2, q.x)"}), max(${T ? "0.0" : "1.0"} * seam(q.x - 0.176 + 0.25 * max(0.0, 1.40 - q.z)) * step(1.36, q.z), seam(q.z - 0.972))); ${KN} diffuseColor.rgb *= 1.0 - 0.30 * st;`, bump: cloth }); m.visible = T === tank; return [name, m]; })),
    shorts: std(o.shorts, 0.82, { key: "shorts", uniforms: A, head: "uniform vec3 uA;",
      color: "diffuseColor.rgb = mix(diffuseColor.rgb, uA, max(ln(abs(q.y - 0.002) - 0.013) * step(0.12, q.x), ln(q.z - 0.707))); float wk = 1.0; float st = max(max(seam(abs(q.y - 0.002) - 0.0155) * step(0.12, q.x), seam(q.z - 0.711)), seam(q.x - 0.004) * step(0.86, q.z)); " + KN + " diffuseColor.rgb *= 1.0 - 0.30 * st;", bump: cloth }),
    pad: std(o.pad || "#17181c", 0.92, { key: "pad", color: "float rb = sin(vR.z * 700.0), pc = length((vec2(q.x - 0.103, vR.z - 0.545)) / vec2(0.034, 0.046)) - 1.0; float cap = ln(pc * 0.035) * step(0.0, vR.y); diffuseColor.rgb = mix(diffuseColor.rgb * (0.9 + 0.25 * rb), diffuseColor.rgb * 1.7, cap); diffuseColor.rgb *= 1.0 - 0.5 * seam(pc * 0.035) * step(0.0, vR.y);", bump: "normal = bump(normal, rb * 0.5 * (1.0 - cap), 0.0004);" }),
    sock: std(o.sock || "#f2f2f0", 0.92, { key: "sock", uniforms: A, head: "uniform vec3 uA;", color: "diffuseColor.rgb = mix(diffuseColor.rgb, uA, ln(abs(q.z - 0.252) - 0.006));", bump: "normal = bump(normal, sin(atan(vR.y + 0.015, q.x - 0.107) * 44.0), 0.0005);" }),
    shoe: std(o.shoe || "#f4f5f7", 0.5, { key: "shoe", uniforms: A, head: "uniform vec3 uA;",
      color: `float heel = max(q.y + 0.040, 0.030 - q.z), toe = 0.108 - q.y - 0.5 * (q.z - 0.03);
        float str = max(abs(fract((q.y + q.z * 0.8) * 26.0) - 0.5) / 26.0 - 0.0055, max(abs(q.y - 0.015) - 0.040, max(q.z - 0.078, 0.032 - q.z)));
        float lace = max(abs(fract(q.y * 70.0) - 0.5) / 70.0 - 0.0028, max(abs(q.x - 0.110) - 0.017, max(0.062 - q.z, 0.022 - q.y)));
        diffuseColor.rgb = mix(diffuseColor.rgb, uA, max(ln(heel), ln(str))); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.72, ln(toe)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05), ln(lace));
        float kf; float kn = knit(vec3(vR.y, vR.y, vR.z + q.x * 0.6), 260.0, kf); diffuseColor.rgb *= mix(1.0, 0.82 + 0.2 * kn, kf * step(0.035, q.z)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93), ln(q.z - 0.034)); diffuseColor.rgb *= 1.0 - 0.35 * seam(q.z - 0.036);` }),
    sole: std(o.sole || "#b9814a", 0.65),
  };
  // cabelo: a borda vai rareando fio a fio até sumir na pele
  const hm = (k) => { const m = std(o.hair, 0.86, { key: "hair_" + k, uniforms: { uSkin: { value: skin } }, head: "uniform vec3 uSkin;",
    color: `vec3 fq = ${FLOW[k]}; float st = ns(fq), st2 = ns(fq * 2.3 + 7.0);
      float dens = smoothstep(${k === "fade" ? "0.001, 0.030" : k === "curly" ? "0.001, 0.018" : "0.0, 0.010"}, vHl + 0.007 * (st - 0.5)); if (vHl < 0.0025 + 0.004 * (st - 0.4)) discard;
      vec3 hc = diffuseColor.rgb * (0.42 + 0.80 * st * (0.6 + 0.8 * st2)); hc += diffuseColor.rgb * 0.35 * smoothstep(0.55, 0.95, st2);
      diffuseColor.rgb = mix(mix(uSkin * vec3(0.72, 0.62, 0.58), hc, 0.62), hc, dens);`,
    bump: `normal = bump(normal, st + 0.5 * st2, ${k === "side" || k === "bun" ? "0.0011" : "0.0008"} * smoothstep(0.0, 0.02, vHl));` }); m.visible = k === style; return m; };
  all.head.addEventListener("dispose", () => jt.dispose());   // a camisa é uma textura por atleta: sem isto ela ficava na memória depois da partida
  if (nu) all.jersey.visible = all.tank.visible = false; if (praia) for (const k of ["pad", "sock", "shoe", "sole"]) all[k].visible = false;
  return L.mats.map((m) => m.startsWith("hair_") ? hm(m.slice(5)) : all[m]);
}

// ---- desenho leve, para celular e TV: o atleta inteiro numa peça só, com cores lisas e sem as contas de tecido e pele
const PARTE = { head: 1, jersey: 2, tank: 3, shorts: 4, pad: 5, sock: 6, shoe: 7, sole: 8 };
function malhaLeve(L, o) {
  const nu = !!o.semCamisa, praia = !!o.praia, tank = !!o.tank, estilo = o.hairStyle || "fade";
  const usa = (m) => (m.startsWith("hair_") ? m.slice(5) === estilo : { skin_j: !tank && !nu, skin_t: tank && !nu, skin_l: !praia, skin_f: praia, skin_b: nu, jersey: !tank && !nu, tank: tank && !nu, pad: !praia, sock: !praia, shoe: !praia, sole: !praia }[m] ?? true);
  const id = [nu, praia, tank, HAIRS.includes(estilo) ? estilo : ""].join(), C = (L.leves ||= new Map()); if (C.has(id)) return C.get(id);
  const G = L.geometry, ix = L.simples?.index || G.index.array, orig = [], parte = [], idx = [];
  (L.simples?.groups || G.groups).forEach((g, i) => { const m = L.mats[i]; if (!usa(m)) return; const n = m.startsWith("hair_") ? 9 : PARTE[m] || 0, novo = new Map(); for (let k = g.start; k < g.start + g.count; k++) { let v = novo.get(ix[k]); if (v == null) { v = orig.length; novo.set(ix[k], v); orig.push(ix[k]); parte.push(n); } idx.push(v); } });
  const g = new THREE.BufferGeometry(); g.setIndex(idx);
  for (const [k, a] of Object.entries(G.attributes)) { const s = a.itemSize, q = new a.array.constructor(orig.length * s); orig.forEach((v, i) => { for (let j = 0; j < s; j++) q[i * s + j] = a.array[v * s + j]; }); g.setAttribute(k, new THREE.BufferAttribute(q, s, a.normalized)); }
  g.setAttribute("parte", new THREE.BufferAttribute(new Float32Array(parte), 1)); g.computeBoundingSphere(); C.set(id, g); return g;
}
function materialLeve(L, o) {
  const cor = (c) => new THREE.Color(c), jt = jerseyTexture(o, 0.5), m = new THREE.MeshLambertMaterial(), preto = cor("#000000");
  const U = { uJ: { value: jt }, uFace: { value: L.face }, uMask: { value: L.mask }, uCut: { value: o.hairStyle === "bald" ? 0.22 : 0.86 }, uCalca: { value: o.calca ? 1 : 0 }, uC: { value: [cor(o.skin), cor(o.accent), preto, preto, cor(o.shorts), cor(o.pad || "#17181c"), cor(o.sock || "#f2f2f0"), cor(o.shoe || "#f4f5f7"), cor(o.sole || "#b9814a"), cor(o.hair)] } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float ao; attribute float hl; attribute float parte; attribute vec3 rest; varying vec4 vX; varying vec3 vR; flat varying int vP;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvX = vec4(uv.x * 0.5 + (normal.z > 0.0 ? 0.5 : 0.0), uv.y, ao, hl); vR = vec3(rest.x, -rest.z, rest.y); vP = int(parte + 0.5);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec4 vX; varying vec3 vR; flat varying int vP; uniform sampler2D uJ; uniform sampler2D uFace; uniform sampler2D uMask; uniform float uCut; uniform float uCalca; uniform vec3 uC[10];
float ln(float d){ float w = max(fwidth(d), 1e-5); return clamp(0.5 - d / w, 0.0, 1.0); }`)
      .replace("#include <color_fragment>", `vec3 q = vec3(abs(vR.x), vR.y, vR.z), K = uC[0], sb = vec3(0.42);
      if (vP == 0) { sb = vec3(0.62, 0.40, 0.34); if (uCalca > 0.5 && vR.z < 1.02 && q.x < 0.29) K = vec3(0.0033, 0.0144, 0.0369); }
      else if (vP == 1) { sb = vec3(0.62, 0.40, 0.34); vec2 fu = vec2((vR.x + 0.1) / 0.2, (vR.z - 1.62) / 0.24); float ft = smoothstep(0.0, 0.026, vR.y - 0.3 * max(0.0, q.x - 0.066)) * smoothstep(0.03, 0.12, fu.y) * smoothstep(0.98, 0.9, fu.y), eye = mix(1.0, texture2D(uMask, fu).r, ft);
        K = mix(vec3(0.92), texture2D(uFace, fu).rgb, ft) * mix(vec3(1.0), K * 1.087, eye); K = mix(K, uC[9] * 1.05, smoothstep(-0.011, 0.004, vX.w) * uCut); }
      else if (vP < 4) { bool T = vP == 3; K = texture2D(uJ, vX.xy).rgb; float side = max(max(abs(q.y + 0.006) - mix(0.050, 0.010, smoothstep(1.00, 1.33, q.z)), q.z - 1.335), q.x - mix(0.215, 0.170, smoothstep(1.10, 1.25, q.z)));
        float cuff = T ? (length(vec2((q.y + 0.008) / 0.082, (q.z - 1.425) / 0.108)) - 1.0) * 0.09 : 0.140 - dot(q - vec3(0.183, -0.006, 1.468), vec3(0.6605, -0.0200, -0.7506)); if (T) cuff = max(cuff, 0.114 - q.x) - 0.009;
        float neck = T ? length((q - vec3(0.0, 0.016, 1.562)) / vec3(0.078, 0.094, 0.082)) - 1.14 : length((q - vec3(0.0, 0.012, 1.562)) / vec3(0.074, 0.090, 0.066)) - 1.17;
        K = mix(K, uC[1], max(max(ln(side), ln(cuff) * (T ? step(1.25, q.z) : step(0.2, q.x))), ln(neck * 0.07))); }
      else if (vP == 4) K = mix(uC[4], uC[1], max(ln(abs(q.y - 0.002) - 0.013) * step(0.12, q.x), ln(q.z - 0.707)));
      else if (vP == 5) K = uC[5];
      else if (vP == 6) K = mix(uC[6], uC[1], ln(abs(q.z - 0.252) - 0.006));
      else if (vP == 7) { K = mix(uC[7], uC[1], ln(max(q.y + 0.040, 0.030 - q.z))); K = mix(K, vec3(0.93), ln(q.z - 0.034)); }
      else if (vP == 8) K = uC[8];
      else K = uC[9] * 0.82;
      diffuseColor.rgb = K * mix(sb, vec3(1.0), smoothstep(0.25, 1.0, vX.z));`);
  };
  m.customProgramCacheKey = () => "leve"; m.addEventListener("dispose", () => jt.dispose()); return m;
}

// h = altura, w = largura: central mais alto e magro, líbero mais baixo e forte
export const BUILD = { setter: { h: 1.01, w: 0.98 }, outside: { h: 1.03, w: 0.99 }, middle: { h: 1.08, w: 0.95 }, opposite: { h: 1.05, w: 1.0 }, libero: { h: 0.97, w: 1.02 } };
const va = new THREE.Vector3(), vb = new THREE.Vector3(), eu = new THREE.Euler();
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion();
// uma pose = Float32Array [pelve xyz, (xyzw) por osso], já no padrão da three.js
export class Avatar {
  constructor(L, look) {
    this.L = L; this.lefty = !!look.lefty;
    this.root = new THREE.Group();
    this.bones = L.bones.map((b) => { const k = new THREE.Bone(); k.name = b.name; return k; });
    L.bones.forEach((b, i) => {
      const p = b.parent < 0 ? [0, 0, 0] : L.bones[b.parent].p;
      this.bones[i].position.set(b.p[0] - p[0], b.p[2] - p[2], -(b.p[1] - p[1]));
      if (b.parent >= 0) this.bones[b.parent].add(this.bones[i]);
    });
    const leve = look.leve ?? L.leve; this.mesh = leve ? new THREE.SkinnedMesh(malhaLeve(L, look), [materialLeve(L, look)]) : new THREE.SkinnedMesh(L.geometry, makeMaterials(L, look));
    if (leve && !this.mesh.geometry.groups.length) this.mesh.geometry.addGroup(0, Infinity, 0);
    this.mesh.add(this.bones[0]); this.mesh.updateMatrixWorld(true);
    this.mesh.bind(new THREE.Skeleton(this.bones));
    this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
    this.root.add(this.mesh);
    this.by = Object.fromEntries(this.bones.map((b) => [b.name, b]));
    // depois do bind: encurta o pescoço, cabeça na proporção certa, altura e largura do jogador
    this.by.head.position.y -= 0.022; this.by.head.scale.setScalar(1.05);
    const b = { ...BUILD[look.role], ...look.build }; this.root.scale.set(b.h * b.w, b.h, b.h * b.w); this.height = b.h;
    const n = 3 + this.bones.length * 4;
    this.pose = new Float32Array(n); this.from = new Float32Array(n);
    this.clip = null; this.time = 0; this.fade = 1; this.fadeT = 0; this.speed = 1;
  }
  sample(clip, t, outp) {
    const nf = clip.frames, f = Math.min(Math.max(t * this.L.fps, 0), nf - 1), i = Math.min(Math.floor(f), nf - 2), k = f - i, d = clip.data, w = outp.length, a = i * w, b = a + w;
    const px = (o) => d[o] / 8000;
    const mir = clip.mir, sg = mir ? -1 : 1;
    outp[0] = (px(a) + (px(b) - px(a)) * k) * sg; outp[1] = px(a + 2) + (px(b + 2) - px(a + 2)) * k; outp[2] = -(px(a + 1) + (px(b + 1) - px(a + 1)) * k);
    for (let o = 3; o < w; o += 4) {
      const x = d[a + o] + (d[b + o] - d[a + o]) * k, y = d[a + o + 1] + (d[b + o + 1] - d[a + o + 1]) * k, z = d[a + o + 2] + (d[b + o + 2] - d[a + o + 2]) * k, q = d[a + o + 3] + (d[b + o + 3] - d[a + o + 3]) * k;
      const l = 1 / (Math.hypot(x, y, z, q) || 1);
      const p = mir ? 3 + mir[(o - 3) >> 2] * 4 : o;
      outp[p] = x * l; outp[p + 1] = z * l * sg; outp[p + 2] = -y * l * sg; outp[p + 3] = q * l;
    }
  }
  clipOf(name) { const c = this.L.clips[name]; if (!c) throw new Error("animação " + name); return this.lefty && c.left ? c.left : c; }
  play(name, { fade = 0.12, at = 0, speed = 1, restart = true } = {}) {
    const c = this.clipOf(name);
    if (this.clip === c && !restart) { this.speed = speed; return; }
    this.from.set(this.pose); this.fadeT = fade; this.fade = this.clip ? 0 : 1;
    this.clip = c; this.time = at; this.speed = speed;
  }
  // avança e devolve o quanto o jogador andou no chão (x direita, y frente), em metros
  update(dt) {
    const c = this.clip; if (!c) return [0, 0];
    const r0 = this.rootAt(this.time);
    this.time += dt * this.speed;
    if (c.loop) this.time %= c.duration; else this.time = Math.min(this.time, c.duration);
    const r1 = this.rootAt(this.time);
    this.apply(dt);
    return [r1[0] - r0[0], r1[1] - r0[1]];
  }
  rootAt(t) {
    const r = this.clip.root; if (!r) return [0, 0];
    const f = Math.min(t * this.L.fps, r.length - 1), i = Math.min(Math.floor(f), r.length - 2), k = f - i;
    return [r[i][0] + (r[i + 1][0] - r[i][0]) * k, r[i][1] + (r[i + 1][1] - r[i][1]) * k];
  }
  // vira pescoço e cabeça para um ponto do mundo (a bola), dentro do que o pescoço alcança. k = 0..1
  lookAt(target, k = 1, dt = 1 / 60) {   // getWorld... já acerta os ossos do caminho: não precisa refazer o corpo todo
    const chest = this.by.chest.getWorldQuaternion(qa), h = this.by.head.getWorldPosition(va);
    vb.copy(target).sub(h).normalize().applyQuaternion(qb.copy(chest).invert());   // direção vista do peito (frente = -Z)
    const yaw = Math.max(-1.05, Math.min(1.05, Math.atan2(-vb.x, -vb.z))), pitch = Math.max(-0.7, Math.min(0.95, Math.asin(Math.max(-1, Math.min(1, vb.y)))));
    const e = 1 - Math.exp(-dt * 11); this.look = this.look || [0, 0, 0];
    this.look[0] += (yaw - this.look[0]) * e; this.look[1] += (pitch - this.look[1]) * e; this.look[2] += (k - this.look[2]) * e;
    for (const [b, part] of [[this.by.neck, 0.45], [this.by.head, 1]]) {   // o pescoço faz quase metade, a cabeça completa
      eu.set(this.look[1] * part, this.look[0] * part, 0, "YXZ"); qa.setFromEuler(eu);
      if (b === this.by.head) qa.premultiply(qb.copy(this.by.neck.quaternion).invert());
      b.quaternion.slerp(qa, this.look[2]);
    }
  }
  // bloqueio: inclina os dois braços erguidos para o lado (metros nas mãos, + = direita do jogador)
  leanArms(m) {
    const an = Math.asin(Math.max(-0.7, Math.min(0.7, m / 0.6))); if (Math.abs(an) < 0.004) return;
    va.set(0, 0, -1).applyQuaternion(this.root.getWorldQuaternion(qc)); const R = qc.setFromAxisAngle(va, an).clone();
    for (const n of ["r_upper", "l_upper"]) { const b = this.by[n], w = b.parent.getWorldQuaternion(qa); b.quaternion.premultiply(w).premultiply(R).premultiply(qb.copy(w).invert()); }
  }
  apply(dt = 0) {
    const p = this.pose; this.sample(this.clip, this.time, p);
    if (this.fade < 1) {
      this.fade = Math.min(1, this.fade + dt / Math.max(this.fadeT, 1e-3));
      const k = this.fade * this.fade * (3 - 2 * this.fade), f = this.from;
      for (let i = 0; i < 3; i++) p[i] = f[i] + (p[i] - f[i]) * k;
      for (let o = 3; o < p.length; o += 4) { qa.fromArray(f, o); qb.fromArray(p, o); qa.slerp(qb, k); qa.toArray(p, o); }
    }
    this.bones[1].position.set(p[0], p[1], p[2]);
    for (let i = 0, o = 3; i < this.bones.length; i++, o += 4) this.bones[i].quaternion.set(p[o], p[o + 1], p[o + 2], p[o + 3]);
  }
}
