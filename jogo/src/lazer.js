// Jogos de fim de semana na praia. Mesma ideia do match.js: roda sozinho (Node), o game.js só desenha.
import { SERVES } from "./match.js"; import { JOGOS, TOQUES, MESA, BLOQUEIO, RECEBE } from "./career/data/lazer.js";
const G = 9.81, RB = 0.105, FPS = 30, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), hyp = Math.hypot, mix = (a, b, k) => a + (b - a) * k, smooth = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const dif = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), mesaY = (z) => MESA.alto - (MESA.alto - MESA.ponta) * (z / MESA.C) ** 2;
// quanto um ataque bruto (voleio, shark, voo da águia e pancada no vôlei de mesa) acelera: exagerado, mas ainda dá para pegar
const BRUTA = { futmesa: 1.7, voleimesa: 1, futvolei: 1.6 };
// efeito para baixo: a bola batida baixa e forte passa a rede e mergulha na mesa
const EFEITO = { futmesa: 30, voleimesa: 9.81, futvolei: 18 };
const PASSADA = 1.5;   // para atacar, o Espaço já vale quando o parceiro vai levantar
const VINDO = 1.2;   // a bola já está vindo para a pessoa: o botão vale até a hora do toque
const ANTES = 0.5;   // o botão vale se apertado até meio segundo antes da hora, igual à quadra
export class Lazer {
  constructor(clips, o) {
    this.clips = clips; this.o = o; this.lazer = true; this.J = JOGOS[o.jogo]; this.jogo = o.jogo; this.net = this.J.mesa ? MESA.alto + MESA.rede : this.J.rede || 0; this.nivel = o.level ?? 0.5; this.beginner = !!o.beginner;
    this.t = 0; this.state = "dead"; this.R = o.random || Math.random; this.serving = 0; this.server = null; this.total = o.points || this.J.pontos; this.notas = []; this.golpes = {}; this.num = { toques: 0, bons: 0, pontos: 0, erros: 0, quedas: 0, maior: 0 }; this.sabe = new Set(o.sabe || Object.keys(TOQUES));
    this.teams = (this.J.roda ? [o.teams.flatMap((T) => T.players)] : o.teams.map((T) => T.players)).map((L, i) => { const T = { i, s: i ? -1 : 1, name: this.J.roda ? "Roda" : o.teams[i].name, score: 0, sets: 0, vez: 0, form: "praia" }; T.players = L.map((p, k) => ({ ...p, T, k, id: p.id ?? `${i}${k}`, base: "praia", on: true, h: p.h || 1.03, sw: (p.h || 1.03) * (p.w || 0.99), sk: p.sk ?? 0.55, x: 0, y: 0, z: 0, yaw: i ? Math.PI : 0, clip: "idle", seq: 0, ct: 0, cs: 1, act: null })); return T; });
    this.players = this.teams.flatMap((T) => T.players); this.human = o.mode === "watch" ? null : this.players[0]; this.ctl = this.human; this.ball = { x: 0, y: 1, z: 0, hold: null, shot: null }; this.sel = this.pedido = null; this.pode = new Set(); this.input = null; this.quer = null; this.wait = 0; this.reage = {}; this.tempo = this.J.tempo || 0; this.combo = 0; this.feitos = [];
    this.novo();
  }
  emit(k, d = {}) { this.o.onEvent?.(k, d); }
  g() { return Math.sqrt(-2 * Math.log(1 - this.R() * 0.9999)) * Math.cos(6.2832 * this.R()); }
  clipe(p, n) { const c = this.clips[n]; return p.lefty && c.left ? c.left : c; }
  // ---------------------------------------------------------------- voo da bola: trechos entre quiques, com rede, mesa e chão
  voa(p, v, o = {}) {
    const S = { kind: o.kind || "pass", by: o.by || null, de: o.de ?? null, g: o.g || 9.81, wob: o.wob || 0, t0: this.t, segs: [], mesa: [], rede: null, land: null }; let t = this.t, P = [...p], V = [...v], n = 0; const G = S.g; const M = this.J.mesa;
    for (; n < 9; n++) {
      const q = { t, p: P, v: V }; S.segs.push(q); let u = 0, hit = null, prev = P;
      while (!hit && u < 7) {
        u += 0.006; const x = [P[0] + V[0] * u, P[1] + V[1] * u - G * u * u / 2, P[2] + V[2] * u];
        if (prev[2] * x[2] <= 0 && prev[2] !== x[2] && !S.rede && !this.J.roda && Math.abs(x[0]) < (M ? MESA.L + 0.05 : this.J.L + 0.5) && x[1] < this.net + RB * 0.7 && x[1] > (M ? 0.6 : this.net - 1)) hit = ["rede", x];
        else if (M && V[1] - G * u < 0 && Math.abs(x[0]) < MESA.L + 0.04 && Math.abs(x[2]) < MESA.C + 0.03 && x[1] < mesaY(x[2]) + RB && prev[1] > mesaY(x[2]) + RB - 0.08) hit = ["mesa", x];
        else if (x[1] < RB && V[1] - G * u < 0) hit = ["chao", x]; prev = x;
      }
      if (!hit) break; const x = hit[1], w = [V[0], V[1] - G * u, V[2]]; t += u; q.t1 = t;
      if (hit[0] === "chao") { S.tf = t; S.land = [x[0], RB, x[2]]; break; }
      if (hit[0] === "rede") { S.rede = t; P = [x[0], x[1], x[2] + Math.sign(V[2]) * -0.06]; V = [w[0] * 0.3, Math.min(w[1] * 0.3, 0.5), -w[2] * 0.12]; }
      else { S.mesa.push({ t, x: x[0], z: x[2], lado: x[2] >= 0 ? 0 : 1 }); const k = 2 * (MESA.alto - MESA.ponta) * x[2] / MESA.C ** 2, l = hyp(1, k), N = [0, 1 / l, k / l], d = w[1] * N[1] + w[2] * N[2]; P = [x[0], mesaY(x[2]) + RB + 0.002, x[2]]; V = [w[0] * 0.93, (w[1] - 1.8 * d * N[1]) * 0.99, (w[2] - 1.8 * d * N[2]) * 0.95]; if (o.volta && !S.volta && x[2] * p[2] < 0) { S.volta = true; V = [o.volta[0], o.volta[1], Math.sign(p[2]) * o.volta[2]]; } }
    }
    if (!S.land) { S.tf = t + 0.5; S.land = [P[0], RB, P[2]]; } S.side = S.land[2] >= 0 ? 0 : 1; S.speed = hyp(...v); this.ball.shot = S; this.ball.hold = null; this.plano = null; return S;
  }
  em(t, S = this.ball.shot) { let q = S.segs[0]; for (const s of S.segs) if (t >= s.t) q = s; const u = Math.min(t, S.tf) - q.t, j = (t - S.t0) / (S.tf - S.t0), w = S.wob && j > 0 && j < 1 ? S.wob * Math.sin(j * 11) * Math.sin(j * Math.PI) : 0; return [q.p[0] + q.v[0] * u + w, q.p[1] + q.v[1] * u - S.g * u * u / 2, q.p[2] + q.v[2] * u]; }
  manda(p, q, T, o) { const G = o?.g || 9.81; return this.voa(p, [(q[0] - p[0]) / T, (q[1] - p[1] + G * T * T / 2) / T, (q[2] - p[2]) / T], o); }
  // tempo de voo que passa a rede com folga
  passa(p, q, T, folga, G = 9.81) { if (p[2] * q[2] >= 0) return T; for (let k = 0; k < 80; k++) { const u = T * p[2] / (p[2] - q[2]), y = p[1] + (q[1] - p[1] + G * T * T / 2) / T * u - G * u * u / 2; if (y > this.net + RB + folga) break; T *= 1.035; } return T; }
  // ---------------------------------------------------------------- corpo
  anim(p, n, cs = 1) { if (p.clip !== n || !this.clips[n].loop) { p.clip = n; p.seq++; p.ct = 0; } p.cs = cs; }
  raiz(c, t) { const r = c.root; if (!r) return [0, 0]; const f = clamp(t * FPS, 0, r.length - 1), i = Math.min(Math.floor(f), r.length - 2), k = f - i; return [mix(r[i][0], r[i + 1][0], k), mix(r[i][1], r[i + 1][1], k)]; }
  mundo(yaw, x, y) { const c = Math.cos(yaw), s = Math.sin(yaw); return [x * c - y * s, -x * s - y * c]; }
  toca(c) { const b = c.ball; return b.carry ? b.catch : b.hit; }
  ponto(c) { const b = c.ball; return b.carry ? b.carry[0] : b.cp; }
  alcance(p, c, yaw, at = 0) { const a = this.raiz(c, at), b = this.raiz(c, this.toca(c)), q = this.ponto(c); return this.mundo(yaw, b[0] - a[0] + q[0] * p.sw, b[1] - a[1] + q[1] * p.sw); }
  yawPara(p, x, z) { return Math.atan2(-(x - p[0]), -(z - p[2])); }
  naMao(p) { const a = p.act, b = a.c.ball, i = a.t * FPS, own = b.path && (a.t <= b.hit + 0.02 || (a.saque && this.ball.hold === p)), arr = own ? b.path : b.carry; if (!arr) return null; const f = clamp(i - (own ? 0 : b.catch * FPS), 0, arr.length - 1), j = Math.min(Math.floor(f), arr.length - 2), k = f - j, q = [0, 1, 2].map((n) => mix(arr[j][n], arr[j + 1][n], k)), w = this.mundo(p.yaw, q[0] * p.sw, q[1] * p.sw); return [p.x + w[0], q[2] * p.h, p.z + w[1]]; }
  comeca(p, tec, clip, { tb, P, yaw, hit, max = 0.7, saque = false }) {
    const c = this.clipe(p, clip), m = this.toca(c); let at = 0, sp = 1, corr = [0, 0], ok = true;
    if (tb != null) { const left = tb - this.t; at = clamp(m - left, 0, m * 0.8); sp = clamp((m - at) / Math.max(left, 0.03), 0.8, 2); const r = this.alcance(p, c, yaw, at), dx = P[0] - p.x - r[0], dz = P[2] - p.z - r[1], d = hyp(dx, dz), k = d > max ? max / d : 1; corr = [dx * k, dz * k]; ok = d < max + 0.2; }
    this.anim(p, clip, sp); p.ct = at; p.act = { name: clip, tec, c, t: at, at, m, sp, base: [p.x, p.z], corr, yaw, y0: p.yaw, hit, ok, P, saque, q: 1 }; return p.act;
  }
  roda(p, dt) {
    const a = p.act, was = a.t, b = a.c.ball; a.t = p.ct = Math.min(a.t + dt * a.sp, a.c.duration);
    if (a.block) { const I = p === this.human && this.input, quer = I ? I.mx * 0.38 : clamp((this.ball.x - p.x) * p.T.s, -0.38, 0.38), v = 3 * dt; a.arm = (a.arm || 0) + clamp(quer - (a.arm || 0), -v, v); }
    if (a.base) { const r0 = this.raiz(a.c, a.at), r1 = this.raiz(a.c, a.t), k = a.m > a.at ? smooth((a.t - a.at) / (a.m - a.at)) : 1, w = this.mundo(a.yaw, r1[0] - r0[0], r1[1] - r0[1]); p.x = a.base[0] + w[0] + a.corr[0] * k; p.z = a.base[1] + w[1] + a.corr[1] * k; p.yaw = a.y0 + dif(a.yaw, a.y0) * smooth((a.t - a.at) / clamp(a.m - a.at, 0.12, 0.35)); }
    this.limita(p);
    if (a.solto && a.t >= a.solto) { a.solto = 0; const e = Math.max(0.05, (b.hit - a.t) / a.sp), P = this.ondeToca(p, a); this.manda([this.ball.x, this.ball.y, this.ball.z], P, e, { kind: "lanca", by: p }); }
    if (a.hit && b && was < b.hit && b.carry && was < b.catch && a.t >= b.catch) { if (this.perto(a)) { this.ball.hold = p; this.emit("hit", { kind: "touch", power: 0.2, p }); } else { a.hit = null; this.errou(p); } a.sp = p.cs = 1; }
    if (a.hit && b && was < b.hit && a.t >= b.hit) { a.sp = p.cs = 1; const h = a.hit; a.hit = null; if (a.saque || (b.carry ? this.ball.hold === p : this.perto(a))) h((a.saque || b.carry) && this.naMao(p) || this.em(this.t)); else this.errou(p); }
    if (a.t >= a.c.duration - 1e-6 || (b && !a.hit && a.t > b.hit + 0.5 && a.t > a.c.duration * 0.8)) { p.act = null; if (this.ball.hold === p) this.voa([this.ball.x, this.ball.y, this.ball.z], [0, 0, 0], { by: p }); this.anim(p, "idle"); }
  }
  ondeToca(p, a) { const r = this.alcance(p, a.c, a.yaw, a.t); return [p.x + r[0], this.ponto(a.c)[2] * p.h, p.z + r[1]]; }
  perto(a) { if (!a.ok || !this.ball.shot || this.ball.hold || this.ball.shot !== a.S) return false; const q = this.em(this.t); return hyp(q[0] - a.P[0], q[1] - a.P[1], q[2] - a.P[2]) < 0.6; }
  errou(p) { if (this.plano?.p === p) this.plano = null; }
  limita(p) { if (this.J.roda) return; const s = p.T.s; if (this.J.mesa) { const zx = MESA.C + 0.3, xx = MESA.L + 0.32; if (Math.abs(p.x) < xx && Math.abs(p.z) < zx) { if (zx - Math.abs(p.z) < xx - Math.abs(p.x)) p.z = Math.sign(p.z || s) * zx; else p.x = Math.sign(p.x || 1) * xx; } } if (this.J.mesa) return; if (s * p.z < 0.25) p.z = s * 0.25; }
  // caminho por fora da mesa: devolve o próximo ponto e a distância toda
  rota(ax, az, bx, bz) {
    const X = MESA.L + 0.34, Z = MESA.C + 0.32, livre = (a, b) => { for (let i = 1; i < 14; i++) { const k = i / 14; if (Math.abs(mix(a[0], b[0], k)) < X - 0.03 && Math.abs(mix(a[1], b[1], k)) < Z - 0.03) return false; } return true; }, a = [ax, az], b = [bx, bz], D = (p, q) => hyp(p[0] - q[0], p[1] - q[1]);
    if (livre(a, b)) return { x: bx, z: bz, d: D(a, b) }; const Q = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([i, j]) => [i * (X + 0.1), j * (Z + 0.1)]); let m = null;
    for (const c of Q) if (livre(a, c)) { if (livre(c, b)) { const d = D(a, c) + D(c, b); if (!m || d < m.d) m = { x: c[0], z: c[1], d }; } for (const e of Q) if (e !== c && livre(c, e) && livre(e, b)) { const d = D(a, c) + D(c, e) + D(e, b); if (!m || d < m.d) m = { x: c[0], z: c[1], d }; } }
    return m || { x: bx, z: bz, d: D(a, b) + 2 };
  }
  // ---------------------------------------------------------------- escolher quem toca, com o quê e quando
  naoSabe(k) { return !!TOQUES[k]?.esp && !this.sabe.has(k); }   // golpe ainda não aprendido: só forçando
  soltaForca() { if (this.naoSabe(this.pedido)) this.pedido = null; if (this.naoSabe(this.sel)) this.sel = null; }
  lista(p, onde, tudo = false) { return Object.entries(TOQUES).filter(([k, c]) => c.onde.includes(onde) && (!c.mesa || this.J.mesa || this.J.roda) && (!c.so || c.so === this.jogo || (this.J.ritmo && c.onde === "l")) && !(this.J.aperto && p === this.human && onde === "a" && c.curta && this.pedido !== k) && !!c.maos === !!this.J.maos | (!!this.J.maos && ["salva_pe", "pe"].includes(k) && /[rs]/.test(onde)) | ((this.jogo === "voleimesa" || this.J.ritmo) && !c.maos) && (p !== this.human || !this.naoSabe(k) || tudo || this.resenha(p) || this.pedido === k || this.sel === k)); }
  opcoes(p, onde, quer = null) {
    const S = this.ball.shot, out = [], T = p.T, M = this.J.mesa, cedo = Math.max(this.t, this.reage[p.id] || 0), t0 = M ? (S.de !== T.i && S.kind !== "pass" && S.kind !== "set" ? S.mesa.filter((m) => m.lado === T.i)[0]?.t ?? (p === this.human ? this.t : 1e9) : this.t) : this.t, t2 = M ? S.mesa.filter((m) => m.t > t0 + 0.02)[0]?.t ?? S.tf : S.tf, alvo = this.alvoDe(p, onde), caixa = onde === "a" && this.graca(p);
    for (const [k, tec] of this.lista(p, onde)) {
      const n = tec.clip, c = this.clipe(p, n), m = this.toca(c), y = this.ponto(c)[2] * p.h; let tb = null, ant = null;
      for (let t = Math.max(t0, this.t) + 0.04; t < t2; t += 0.02) { const q = this.em(t, S); if (!this.J.roda && !S.volta && !(M && S.de === T.i) && T.s * q[2] < (onde === "a" ? 0.1 : -0.1)) { ant = null; continue; } if (ant != null && (ant - y) * (q[1] - y) <= 0 && (ant > q[1] || /[rs]/.test(onde) || M)) { tb = t; if (t - cedo > m * 0.7) break; } ant = q[1]; }
      if (tb == null) continue; const P = this.em(tb, S), yaw = onde === "s" ? this.yawPara([p.x, 0, p.z], P[0], P[2]) : this.vira(P, tec, alvo, onde, T), av = tb - cedo; let r = this.alcance(p, c, yaw), corta = 0;
      if ((this.J.roda && m > 1) || caixa) { let best = -9; for (const f of p === this.human ? [0, 0.15, 0.3, 0.45, 0.6, 0.7, 0.8] : [0, 0.15, 0.3, 0.45, 0.6]) { const e = f * m, q = this.alcance(p, c, yaw, e), s = Math.min(0.3, Math.max(0, av - m + e) * 5 - hyp(P[0] - q[0] - p.x, P[2] - q[1] - p.z)) - f * 0.6; if (av > m - e - 0.1 && s > best) best = s, r = q, corta = e; } }   // na roda a passada pode ser mais curta: só os últimos passos
      const x = P[0] - r[0], z = P[2] - r[1]; if (av < 0.18) continue;
      if (M && Math.abs(x) < MESA.L + 0.2 && Math.abs(z) < MESA.C + 0.12) continue;
      const corre = Math.max(0, av - m + corta), d = M ? this.rota(p.x, p.z, x, z).d : hyp(x - p.x, z - p.z), sobra = corre * ((M ? (S.volta ? 5 : 4.2) : this.J.roda ? 5.7 : 4.7) + p.sk) + Math.min(av, 0.5) * 1.5 + (tec.solo ? (M ? 0.45 : this.J.roda ? 1.5 : 0.95) : 0) - d; if (sobra < 0) continue;
      const fora = !this.J.roda && (Math.abs(P[0]) > this.J.L + 5 || T.s * P[2] > this.J.C + 5.5);
      if (!fora) out.push({ p, k, tec, clip: n, c, tb, P, yaw, x, z, inicio: tb - m + corta, onde, nota: (this.J.roda && !(this.J.ritmo && tec.maos) ? this.variado(p, k, tec) : tec.peso + (onde === "r" && this.jogo === "futvolei" ? RECEBE[k] || 0 : 0)) + Math.min(sobra, 1.5) * 0.7 - (av < m - corta ? 0.8 : 0) + this.R() * 0.7 + (k === "salva_pe" && S.kind === "atk" ? 0.5 : 0) + (k === quer ? 9 : 0) - (this.J.ritmo ? (tec.solo ? 2.6 : 0) + d * 0.1 : this.J.roda ? 0 : d * 0.12) });
    }
    return out;
  }
  // na roda cada um tenta um golpe diferente dos últimos; os mais difíceis saem menos
  variado(p, k, tec) { return this.R() * 2.4 - (this.feitos.slice(-5).includes(k) ? 1.6 : 0) - (tec.pontos || 1) * (0.42 - 0.3 * p.sk) + (this.combo > 1 && (tec.forca || 0) >= 0.55 ? 1.3 + (tec.clip === "ft_shark" || tec.clip === "ft_aguia" ? 0.9 : 0) : 0); }
  vira(P, tec, alvo, onde, T) { let y = this.yawPara(P, alvo[0], alvo[2]); if (tec.tras) y += Math.PI; else if (onde === "r" && !this.J.roda && T.s * P[2] > 0) { const f = T.i ? Math.PI : 0; y = f + clamp(dif(y, f), -0.6, 0.6); } return y; }
  alvoDe(p, onde) { if (this.J.roda) return this.lugar(this.proximo(p)); if (onde === "a") return p === this.human ? this.mira() : [0, 0, -p.T.s * 5]; const o = p.T.players[1 - p.k]; return [mix(o.x, 0, 0.4), 0, p.T.s * (this.J.mesa ? 2.3 : 2)]; }
  // vôlei de mesa: pé e corpo só entram quando nenhum golpe de mão alcança a bola
  maoPrimeiro(L) { if (this.jogo !== "voleimesa") return L; const m = L.filter((o) => o.tec.maos); return m.length ? m : L; }
  // ---------------------------------------------------------------- ataque e defesa: roda com as mãos
  fase(S = this.ball.shot) { return S.kind === "atk" ? "r" : S.kind === "set" ? "a" : "l"; }   // o que a bola pede: defender, levantar ou atacar
  // forçar ligado no ataque e defesa: R, L e Espaço passam a usar o repertório da altinha, até os golpes que a pessoa ainda não aprendeu
  resenha(p) { return !!this.J.ritmo && p === this.human && !!this.input?.forca; }
  // mão primeiro, no gesto da vez; depois qualquer gesto de mão; só no fim o repertório da altinha
  opRitmo(p, q) {
    const S = this.ball.shot, f = this.fase(S), mao = (o) => this.opcoes(p, o, q).filter((x) => x.tec.maos), passou = p === this.human && S.semAtaque; if (this.resenha(p)) for (const o of [f === "r" ? "r" : "t", "s"]) { const A = this.opcoes(p, o, q).filter((x) => !x.tec.maos); if (A.length) return A; } let L = f === "a" && passou ? [] : mao(f); if (L.length) return L;
    for (const o of f === "r" ? ["l"] : f === "l" ? ["r"] : ["l", "r"]) if ((L = mao(o)).length) return L; if ((L = mao("s")).length) return L;
    return [...this.opcoes(p, "t"), ...this.opcoes(p, "s")].filter((x) => !x.tec.maos);
  }
  planRitmo() {
    const S = this.ball.shot, livre = (p) => !(p.act && !this.livre(p)), pega = (P) => P.flatMap((p) => (livre(p) ? this.opRitmo(p, this.querGolpe(p, 1)) : [])); let L = this.para && this.para !== this.ult ? pega([this.para]) : [];
    if (!L.length) L = pega(this.players.filter((p) => p !== this.ult && p !== this.para)); if (!L.length && this.ult) L = pega([this.ult]);
    const m = L.filter((o) => o.tec.maos); if (m.length && !this.resenha(L[0].p)) L = m; for (const o of L) if (this.eHum(o.p)) this.pode.add(o.k); if (L.length) this.plano = { ...L.reduce((a, b) => (b.nota > a.nota ? b : a)), n: 1, S, fo: this.resenha(L[0].p) };
  }
  // Espaço ataca, L levanta, R defende ou passa de manchete. Se o gesto pedido não alcança, sai o que a bola pede
  atalhoRitmo(p, k) {
    const S = this.ball.shot, A = this.plano, f = this.fase(S); if (this.resenha(p)) { this.atalho(p, k); if (k === "jump" && !this.plano.tec.maos && ((this.plano.tec.forca || 0) >= 0.55 || this.plano.forte)) this.plano.onde = "a"; return; } const o = k === "jump" ? "a" : k === "set" ? "l" : "r"; if (A.onde === o || A.onde === "s" || (f === "r" && k !== "jump")) return;
    const L = this.opcoes(p, o).filter((x) => x.tec.maos && x.inicio > this.t - 0.1); if (L.length) this.plano = { ...L.reduce((a, b) => (b.nota > a.nota ? b : a)), n: 1, S };
  }
  dicaRitmo(R, L, X) { if (this.resenha(this.human)) return `${R}: segurar. ${L}: golpe bonito. ${X}: atacar`; const f = this.fase(), A = this.plano; return A.onde === "s" ? `${R}: salvar` : f === "r" ? `${R}: defender` : f === "l" ? `${L} ou ${R}: levantar` : A.onde === "a" ? `${X}: atacar. Segure para bater forte` : `${R} ou ${L}: passar`; }
  passaRitmo(P, A, q) {
    const { p, tec, k } = A, S = A.S, f = this.fase(S), eu = p === this.human && !this.sozinho, atk = A.onde === "a", certo = tec.maos && f === A.onde, o = this.para = this.proximo(p), L = this.lugar(o); this.combo++; this.num.maior = Math.max(this.num.maior, this.combo); this.feitos.push(k);
    this.sequencia = certo ? (f === "r" ? 1 : f === "l" && this.sequencia === 1 ? 2 : f === "a" && this.sequencia === 2 ? 3 : 0) : 0; const v = Math.round((certo ? 10 : tec.maos ? 5 : (tec.pontos || 1) * (this.feitos.slice(-6, -1).includes(k) ? 4 : 10)) * (1 + Math.min(this.combo, 20) * 0.05)) + (f === "r" ? 15 : 0) + (this.sequencia === 3 ? 30 : 0); this.teams[0].score += v; if (p === this.human) this.num.pontos += v; if (f === "r") this.num.pegou = (this.num.pegou || 0) + 1; if (this.sequencia === 3) this.num.jogadas = (this.num.jogadas || 0) + 1; this.emit("truque", { p, nome: tec.nome, v, combo: this.combo });
    if (atk) {
      let carga = eu ? 0.3 : 0.25 + this.R() * 0.45 + (this.R() < 0.3 ? 0.35 : 0); if (eu && this.aperto) carga = clamp((this.aperto.dur ?? this.t - this.aperto.t) / clamp((this.t - this.aperto.t) * 0.9, 0.25, 0.7), 0, 1); carga *= tec.curta ? 0.3 : 1;
      const e = (1 - q) * 0.9 + 0.12 + carga * 0.3, alvo = [o.x * 0.93 + this.g() * e, tec.curta ? RB : (0.55 + this.R() * 0.55) * o.h, o.z * 0.93 + this.g() * e], d = hyp(alvo[0] - P[0], alvo[2] - P[2]), T = tec.curta ? 0.85 : Math.max(d / (10 + 10 * carga), this.eHum(o) ? 0.42 : 0.24); if (carga > 0.65) this.num.fortes = (this.num.fortes || 0) + 1;
      this.manda(P, alvo, T, { kind: "atk", by: p, de: 0 }); this.emit("hit", { kind: "spike", power: 0.4 + 0.5 * carga, p }); this.reage[o.id] = this.t + (this.eHum(o) ? 0 : 0.03 + (1 - o.sk) * 0.14); return;
    }
    const dura = f === "r" ? clamp((S.speed - 9) / 9, 0, 1) : 0; q = clamp(q - dura * 0.34 - (tec.maos ? 0 : 0.1), 0, 1); const torto = this.R() < Math.max(0, 0.66 - q) * 0.8, e = (1 - q) * (torto ? 1.9 : 0.8), lev = f !== "r", alto = lev ? 2.72 * o.h : 1.5, r = lev ? 0.72 : 0.6;   // defesa: bola alta e para dentro da roda. Levantamento: na altura da mão de quem vai saltar
    this.manda(P, [L[0] * r + this.g() * e, alto, L[2] * r + this.g() * e], (lev ? 1.45 : 1.4) + this.R() * 0.15 - (torto ? 0.3 : 0), { kind: lev ? "set" : "pass", by: p, de: 0 }); this.reage[o.id] = this.t + 0.08;
  }
  planeja() {
    const S = this.ball.shot; this.plano = null; if (!S || this.state !== "rally" || this.ball.hold) return; if (this.J.ritmo) { this.pode = new Set(); return this.planRitmo(); } const T = this.vez(); if (!T) return; const n = this.J.roda ? 1 : this.n + 1; if (n > 3) return;
    let L = []; if (T.players.includes(this.human)) this.pode = new Set(); for (const p of T.players) { if (p === this.ult || (this.J.roda && p !== this.para) || (p.act && !this.livre(p))) continue; const pd = n === 2 && TOQUES[this.pedidoDe(p.T.players[1 - p.k])]?.lado > 0, q = this.querGolpe(p, n) || (pd ? "de_costas" : null); if (this.J.roda) L.push(...this.opcoes(p, S.kind === "atk" ? "r" : "t", q)); else if (n === 1) { L.push(...this.opcoes(p, "r", q)); if (this.graca(p) && (!this.eHum(p) || this.sozinho) && (S.cx ??= this.R() < 0.35 + 0.35 * p.sk)) L.push(...this.opcoes(p, "a").filter((o) => o.tec.maos && o.inicio > this.t).map((o) => ({ ...o, nota: o.nota + 3, direto: true }))); } else if (n === 2) { L.push(...this.opcoes(p, "l", q)); if (this.J.mesa && !this.eHum(p) && this.R() < 0.12) L.push(...this.opcoes(p, "a").map((o) => ({ ...o, nota: o.nota + 2, direto: true }))); } else L.push(...this.opcoes(p, "a", q || this.combinado), ...this.opcoes(p, "l").map((o) => ({ ...o, nota: o.nota - 4, so: true }))); }
    if (!L.length) for (const p of T.players) if (p !== this.ult && !(p.act && !this.livre(p))) L.push(...this.opcoes(p, "s"));   // bola perdida: salva quem alcançar, mesmo que não fosse a vez dele
    if (!L.length && this.J.roda) for (const p of T.players) if (!(p.act && !this.livre(p))) L.push(...this.opcoes(p, "r"), ...this.opcoes(p, "s"));   // na altinha vale tudo: outro golpe, outra pessoa, até quem acabou de tocar
    if (!L.length && n === 1 && !this.J.roda && !this.J.maos) for (const p of T.players) if (p !== this.ult && !(p.act && !this.livre(p))) L.push(...this.opcoes(p, "l"));
    L = this.maoPrimeiro(L); for (const o of L) if (this.eHum(o.p)) this.pode.add(o.k); if (!L.length) return; L.sort((a, b) => b.nota - a.nota); const A = this.plano = L[0]; A.n = n; A.S = S; if (S.kind !== "pass" && S.kind !== "set" && this.sai(S, T)) this.plano = this.eHum(A.p) ? { ...A, fora: true } : null;
  }
  // ninguém alcança ainda: quem está mais perto corre para onde a bola vai cair, e tenta de novo a cada passo
  persegue() {
    const S = this.ball.shot; this.caca = null; if (this.plano || !S || this.state !== "rally" || this.ball.hold) return; const T = this.vez(); if (!T || this.n >= 3 || (S.kind !== "pass" && S.kind !== "set" && this.sai(S, T))) return;
    const [x, , z] = S.land; if (T.s * z < -0.2 && !this.J.mesa && !this.J.roda) return; const L = T.players.filter((p) => (p !== this.ult || this.J.roda) && (!p.act || this.livre(p))); if (!L.length) return; const p = L.reduce((a, b) => (hyp(a.x - x, a.z - z) < hyp(b.x - x, b.z - z) ? a : b)), d = hyp(p.x - x, p.z - z) || 1, k = Math.max(0, d - 0.75) / d;
    this.caca = { p, S, x: p.x + (x - p.x) * k, z: p.z + (z - p.z) * k };
  }
  // altinha sem procurar tecla: R segura no simples, L faz um golpe bonito, Espaço ataca. O jogo escolhe o que serve para a bola
  atalho(p, k) {
    const S = this.ball.shot, L = this.opcoes(p, S.kind === "atk" ? "r" : "t").filter((o) => o.inicio > this.t - 0.1 && !(this.J.ritmo && o.tec.maos)), F = L.filter((o) => (k === "jump" ? (o.tec.forca || 0) >= 0.55 : k === "set" ? (o.tec.pontos || 1) > 1 && (o.tec.forca || 0) < 0.55 : (o.tec.pontos || 1) < 2)), pe = k === "jump" && !F.length ? L.filter((o) => /^(pe|chapa|letra|salva_pe|calcanhar)$/.test(o.k)) : [], o = (F.length ? F : pe.length ? pe : L).sort((a, b) => b.nota - a.nota)[0];
    if (o) { this.plano = { ...o, n: this.plano.n, S, forte: pe.length > 0 };   // apertou em cima da hora: não dá para saltar, então é um chute forte do chão
      this.sel = o.k; }
  }
  // P: peixinho (nos jogos de pé, salva com o pé esticado). Se a bola não dá para ele, mergulha do mesmo jeito, para onde a pessoa anda
  mergulha(p, meu) {
    if (p.act && !this.livre(p)) return; const k = this.J.maos ? "peixinho" : "salva_pe", I = this.input, S = this.ball.shot, T = this.vez();
    if (S && T === p.T && p !== this.ult && this.n < 3 && !this.ball.hold) { const o = this.opcoes(p, "s").filter((x) => x.k === k && x.inicio - this.t < VINDO).sort((a, b) => b.nota - a.nota)[0]; if (o) { if (!meu) for (const q of p.T.players) if (q !== p && q.act?.A && q.act.hit) return; this.plano = { ...o, n: this.n + 1, S }; this.sel = k; this.quer = { k: "dive", t: this.t }; return; } }
    if (meu) { this.quer = { k: "dive", t: this.t }; return; }   // bola em cima, sem espaço para mergulhar: defende do jeito que der
    const yaw = hyp(I.mx, I.mz) > 0.15 ? Math.atan2(-I.mx, -I.mz) : p.yaw; this.comeca(p, null, TOQUES[k].clip, { yaw, hit: null }); this.quer = null;
  }
  // Espaço no segundo toque: ataca de segunda com um golpe de ataque, se der tempo; senão vai com o toque que já ia dar
  deSegunda(p) {
    const A = this.plano, L = this.maoPrimeiro(this.opcoes(p, "a", this.pedido).filter((o) => o.inicio > this.t - 0.05)); if (!L.length) return; L.sort((a, b) => b.nota - a.nota); this.plano = { ...L[0], n: A.n, S: A.S, direto: true };
  }
  // caixinha no vôlei de areia: a bola veio de graça e a pessoa bate de primeira, saltando
  graca(p) { const S = this.ball.shot; return this.jogo === "areia" && this.state === "rally" && !!S && this.n === 0 && this.vez() === p.T && (S.kind === "pass" || !!S.solta) && this.pertoRede(S); }
  pertoRede(S) { if (S.perto == null) { const t = this.quandoY(S, 2.7); S.perto = t != null && Math.abs(this.em(t, S)[2]) < 2; } return S.perto; }
  caixinha(p) {
    const L = this.opcoes(p, "a", this.pedido).filter((o) => o.inicio > this.t - 0.05 && o.inicio - this.t < PASSADA && o.tec.maos); if (!L.length) return false; L.sort((a, b) => b.nota - a.nota); this.plano = { ...L[0], n: 1, S: this.ball.shot, direto: true }; return true;
  }
  livre(p) { const a = p.act; return !a || (!a.hit && a.c.ball && a.t > (a.c.ball.hit || 0) + 0.4 && a.c.duration < 1.7); }
  vez() { if (this.J.roda) return this.teams[0]; const S = this.ball.shot; if (this.n > 0 && this.dono != null && S.de === this.dono && S.kind !== "atk") return this.teams[this.dono]; return S.de == null ? null : this.teams[1 - S.de]; }
  // bola que vai fora: o time deixa passar
  sai(S, T) { if (this.J.roda) return false; if (this.J.mesa) return !S.mesa.some((m) => m.lado === T.i); const [x, , z] = S.land, f = 0.25 + (1 - this.nivel) * 0.3; return S.rede ? false : Math.abs(x) > this.J.L + f || Math.abs(z) > this.J.C + f; }
  // no futmesa e na altinha a pessoa escolhe o golpe num botão; nos outros a recepção e o levantamento saem conforme a bola, e só o ataque é pedido
  querGolpe(p, n = 3) { return p !== this.human ? null : this.J.botoes ? this.sel || null : n < 3 ? this.sel : n === 3 ? this.pedido : null; }
  // quem é pessoa. Com duas (dupla.js), cada função destas responde pela dona do jogador
  eHum(p) { return !!p && p === this.human; } humanos() { return this.human ? [this.human] : []; } pedidoDe(p) { return p === this.human ? this.pedido : null; } avisaB(p, k, v) { void p; this[k] = v; } limpaH() {}
  pede() { const L = [null, ...this.lista(this.human, "a", !!this.input?.forca).map(([k]) => k)]; this.pedido = L[(L.indexOf(this.pedido) + 1) % L.length]; const A = this.plano; if (A?.p === this.human && A.n === 3 && !A.feito && this.t < A.inicio - 0.05) this.planeja(); this.emit("pede", { nome: "Pediu: " + (this.pedido ? TOQUES[this.pedido].nome.toLowerCase() + (this.naoSabe(this.pedido) ? ", forçando" : "") : "qualquer bola") }); }
  cardapio(tudo = false) { const p = this.human; if (!p || !this.J.botoes) return []; return [...new Set((this.J.roda ? ["t"] : ["l", "a"]).flatMap((o) => this.lista(p, o, tudo).map(([k]) => k)))]; }
  // ---------------------------------------------------------------- mira do jogador: a mesma do vôlei, em cima da quadra deles
  // quem joga do lado de lá mira com a quadra virada
  // iniciante na tela de toque (input.auto): o ataque vai sozinho para o ponto mais livre. O saque continua com a mira da pessoa
  miraSo() { return !!this.input?.auto && this.beginner && this.state === "rally" && !this.J.roda && !!this.human; }
  melhorPonto() {
    const p = this.human, s = p.T.s, D = this.teams[1 - p.T.i].players, M = this.J.mesa, L = M ? MESA.L - 0.22 : this.J.L - 0.7, a = M ? 0.5 : 3, b = M ? MESA.C - 0.25 : this.J.C - 0.9; let best = -99, o = null;
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 6; j++) { const x = mix(-L, L, i / 8), z = -s * mix(a, b, j / 6), v = Math.min(...D.map((d) => hyp(d.x - x * (M ? 3 : 1), d.z - z * (M ? 2.4 : 1)))); if (v > best) { best = v; o = [x, 0, z]; } }
    return o;
  }
  mira() { if (this.miraSo()) return this.melhorPonto(); if (this.human?.T.i !== 1) return this.miraLa(this.human); const p = this.human, m = this.miraLa({ x: -p.x, z: -p.z }); return [-m[0], 0, -m[2]]; }
  miraLa(p) { const I = this.input || { aimYaw: 0, aimPitch: -0.14 }, G = I.alvo, k = G ? (G[1] + 1) / 2 : clamp((I.aimPitch + 0.55) / 0.85, 0, 1), y = Math.abs(I.aimYaw) > 1.4 ? 0 : I.aimYaw; if (G) return this.J.mesa ? [G[0] * (MESA.L - 0.15), 0, -mix(0.35, MESA.C - 0.15, k)] : [G[0] * (this.J.L - 0.35), 0, -mix(1.6, this.J.C - 0.5, k)]; if (this.J.mesa) return [clamp(-Math.tan(y) * 1.6, -MESA.L + 0.15, MESA.L - 0.15), 0, -mix(0.35, MESA.C - 0.15, k)]; const d = mix(1.6, this.J.C - 0.5, k); return [clamp((p?.x || 0) - Math.tan(clamp(y, -1.1, 1.1)) * (d + Math.max(0, p?.z || 0)), -this.J.L + 0.35, this.J.L - 0.35), 0, -d]; }
  alvoEm(o) { const M = this.J.mesa, a = M ? 0.35 : 1.6, b = M ? MESA.C - 0.15 : this.J.C - 0.5; return [clamp(o.x / (M ? MESA.L - 0.15 : this.J.L - 0.35), -1, 1), clamp(((-o.z - a) / (b - a)) * 2 - 1, -1, 1)]; }
  aimOver() { if (this.J.roda) { const a = this.lugar(this.proximo(this.human)); return { x: a[0], z: a[2] }; } const m = this.mira(); return { x: m[0], z: m[2] }; }
  // ---------------------------------------------------------------- o toque
  bate(P, A, q) {
    const { p, tec, k, n } = A, T = p.T, s = T.s, eu = p === this.human, antes = this.ball.shot, duro = A.fora || antes?.volta; if (n === 1) this.apuro = !!duro; if (eu && this.naoSabe(k)) q *= 0.6; const erro = (1 - q) * 1.5 + (duro ? 0.35 : 0); this.ult = p; this.n = n; this.dono = T.i; this.emit("hit", { kind: n === 3 ? "spike" : "touch", power: n === 3 ? 0.4 + 0.6 * (tec.forca || 0.3) : 0.35, p }); this.toquesR++;
    if (eu) { this.num.toques++; if (q > 0.72) this.num.bons++; this.golpes[k] = (this.golpes[k] || 0) + (q > 0.5 ? 1 : 0); this.notas.push(q); this.emit("golpe", { nome: tec.nome, q }); }
    if (this.J.roda) return this.J.ritmo ? this.passaRitmo(P, A, q) : this.passaRoda(P, A, q);
    const outro = T.players[1 - p.k], M = this.J.mesa;
    if (tec.solo && n < 3 && this.R() < (antes?.volta ? 0.32 : M ? 0.62 : 0.34) - (q - 0.5) * 0.4) { const a = this.R() * 6.28, r = 4.5 + this.R() * 4; this.manda(P, [P[0] + Math.cos(a) * r, RB, s * Math.max(0.6, s * P[2] + Math.sin(a) * r)], 0.8 + this.R() * 0.5, { kind: "pass", by: p, de: T.i }); return; }   // salvou no limite: espirra, e o parceiro ainda corre atrás
    if (n === 1 && !A.direto) { const x = clamp(mix(outro.x, p.x, 0.25), -2.4, 2.4) + this.g() * erro * 0.8, z = s * clamp((M ? 2.35 : 2.1) + this.g() * erro * 0.8, M ? 1.95 : 0.7, 7); this.manda(P, [x, 1.2, z], clamp(1.25 + Math.abs(P[2] - z) * 0.05 + this.g() * erro * 0.1, 1.05, 1.8), { kind: "pass", by: p, de: T.i }); }
    else if (n === 2 && !A.direto) {   // levanta para o golpe que o outro vai usar
      const tds = this.lista(outro, "a"), L = tds.filter(([, c]) => !c.lado || (c.lado > 0) === (k === "de_costas")), quer = this.querGolpe(outro), w = L.map(([kk, c]) => Math.max(0.05, c.peso) * (outro.gosta === kk ? 2.2 : 1) * (kk === this.combinado ? 0.4 : 1)); let r = this.R() * w.reduce((a, b) => a + b, 0), i = 0; while (i < L.length - 1 && (r -= w[i]) > 0) i++; const a = quer && tds.some((l) => l[0] === quer) ? quer : L[i][0], C = TOQUES[a], c = this.clipe(outro, C.clip); this.combinado = a;
      const y = this.ponto(c)[2] * outro.h, z = s * (M ? 1.85 + this.R() * 0.3 : C.longe + this.R() * 0.25 + Math.abs(this.g()) * erro * 0.5), x = clamp((C.lado ? P[0] + s * C.lado * (Math.abs(P[0] + s * C.lado) > this.J.L - 0.4 ? 0.6 : 1) : mix(outro.x, p.x, 0.3)) + this.g() * (0.3 + erro * 0.7), -this.J.L + 0.6, this.J.L - 0.6), corre = Math.max(0, hyp(outro.x - x, outro.z - z - s * (this.raiz(c, this.toca(c))[1])) - 0.4) / 4.4;
      this.manda(P, [x, y, z], clamp(Math.max(1.15, this.toca(c) + 0.12 + corre) * (C.voo || 1), C.voo ? 0.95 : 1.15, 2.1), { kind: "set", by: p, de: T.i }); this.bloqueia(outro, a);
    } else this.ataca(P, A, q);
  }
  ataca(P, A, q) {
    const { p } = A, T = p.T, s = T.s, eu = p === this.human; let carga = null; if (eu && this.J.aperto && !this.sozinho && !A.so && !A.tec.curta && this.aperto && this.aperto.t > A.inicio - 1) { carga = clamp((this.aperto.dur ?? this.t - this.aperto.t) / clamp((this.t - this.aperto.t) * 0.9, 0.25, 0.7), 0, 1); A.fraco = carga < 0.3; A.mata = carga > 0.8; }   // toque rápido larga, segurar bate forte
    const forca = !this.J.aperto && !A.so && (A.tec.forca || 0) >= 0.3 && (eu ? !!A.forca && !A.fraco : this.R() < 0.09);   // forçado: mais rápido e menos preciso
    const fraco = !A.so && !forca && (A.tec.forca || 0) >= 0.3 && (eu ? !!A.fraco : this.R() < 0.14), tec = fraco ? { ...A.tec, curta: 1, forca: 0.05, engana: 0.45 } : A.tec, def = this.teams[1 - T.i].players, M = this.J.mesa, erro = (1 - q) * (eu ? (M ? 1.9 : 1.25) : 1.9) + (this.apuro && M ? 0.45 : 0) + (forca ? (eu ? 0.65 : 0.4) : 0), seco = A.so || A.direto && !tec.forca, mata = !seco && !tec.curta && (eu ? !!A.mata : (M || tec.bruta) && this.R() < 0.3 + 0.35 * p.sk), bruta = mata && (tec.bruta || this.jogo === "voleimesa"), f = seco ? 0.1 : Math.min(1.25, (carga != null && !fraco ? 0.35 + 0.6 * carga : tec.forca || 0.2) + (mata ? (M ? 0.45 : 0.2) : 0) + (forca ? 0.28 : 0)); let alvo, finta = false;
    if (eu) alvo = this.mira(); else { let best = -9; for (let i = 0; i < 4; i++) { const c = M ? [(this.R() - 0.5) * 1.3, 0, -s * (0.35 + this.R() * 0.95)] : [(this.R() - 0.5) * 2 * (this.J.L - 0.6), 0, -s * (tec.curta ? 1 + this.R() * 1.1 : f > 0.5 ? 3.2 + this.R() * 4 : 1.6 + this.R() * 5.6)], v = Math.min(...def.map((d) => hyp(d.x - c[0] * (M ? 3 : 1), d.z - c[2] * (M ? 2.4 : 1)))) * p.sk + this.R(); if (v > best) best = v, alvo = c; } }
    if (!seco) { finta = eu ? A.olho != null && Math.abs(alvo[0] - A.olho) > (M ? 0.5 : 2) : !M ? false : this.R() < 0.18 + 0.25 * p.sk; }   // finta: mostra um lado e bate no outro
    // puxada: a bola quica na mesa deles e volta, e quem defende tem que dar a volta na mesa. A pessoa segura S (ou o direcional para trás) ao bater
    const volta = M && !seco && (eu ? !this.sozinho && this.input?.mz * s > 0.35 : !tec.curta && this.R() < 0.1 + 0.1 * p.sk);
    if (volta) { const l = Math.sign(alvo[0]) || (this.R() < 0.5 ? 1 : -1); alvo = [clamp(alvo[0], -0.55, 0.55) + this.g() * erro * 0.4, 0, -s * (0.55 + this.R() * 0.3) + this.g() * erro * 0.4]; alvo[1] = mesaY(alvo[2]) + RB; const T1 = this.passa(P, alvo, Math.max(0.42, hyp(alvo[0] - P[0], alvo[2] - P[2]) / 6.5), 0.1); this.manda(P, alvo, T1, { kind: "atk", by: p, de: T.i, volta: [l * (0.6 + this.R() * 0.7), 3.7 + this.R() * 0.7, 2.6 + this.R() * 1] }); this.n = 0; this.atkDe = p; for (const o of def) this.reage[o.id] = this.t + clamp(0.12 + (1 - o.sk) * 0.3, 0, 0.5) * (o === this.human ? 0.3 : 1); return; }
    if (tec.curta && M) alvo = [alvo[0], 0, -s * clamp(-s * alvo[2] * 0.55, 0.28, 0.7)];
    if (tec.curta && !M) alvo = [clamp(alvo[0], P[0] - 2.6, P[0] + 2.6), 0, -s * clamp(-s * alvo[2] * (eu ? 0.45 : 1), 0.9, 2.3)];   // pingada: morre logo atrás da rede
    alvo = [alvo[0] + this.g() * erro * (tec.curta ? 0.4 : 1) * (M ? 0.42 + 0.22 * f : 0.95), 0, alvo[2] + this.g() * erro * (tec.curta ? 0.4 : 1) * (M ? 0.42 + 0.26 * f : 1)]; alvo[1] = M && Math.abs(alvo[0]) < MESA.L && Math.abs(alvo[2]) < MESA.C ? mesaY(alvo[2]) + RB : RB;   // mesa pequena: quanto mais força, mais fácil errar
    const G = bruta ? EFEITO[this.jogo] || 9.81 : mata && !this.J.maos ? 17 : forca ? 16 : 9.81, d = hyp(alvo[0] - P[0], alvo[2] - P[2]), v = (bruta ? BRUTA[this.jogo] || 1 : 1) * (M ? 5 + 5.6 * f : 7.3 + (this.J.maos ? 8 : 9) * f * (0.75 + 0.25 * p.sk)), T0 = seco && this.J.maos && !M ? 1.35 + 0.03 * Math.abs(P[2]) : Math.max(d / v, bruta ? (M ? 0.16 : 0.3) : M ? 0.26 : 0.4), tt = this.passa(P, alvo, T0, Math.max(M ? 0.05 : 0.04, (M ? 0.03 : 0.06) + (1 - f) * 0.25) - Math.max(0, this.g()) * erro * (M ? 0.045 : 0.12), G);
    this.manda(P, alvo, tt, { kind: "atk", by: p, de: T.i, g: G }); this.ball.shot.mata = mata; this.ball.shot.bruta = !!bruta; this.ball.shot.solta = seco; this.n = 0; this.atkDe = p; this.infoBloq = null; if (finta || fraco || (mata && eu)) this.emit("aviso", { name: fraco ? (carga != null ? "Largada" : "Fingiu bater forte") : finta ? "Finta" : "Pancada" });
    // futevôlei: repetir o mesmo golpe ensina o outro time, que reage antes e sobe mais no bloqueio
    const lido = this.jogo === "futvolei" && eu ? this.leu(A.k) : 0; if (eu) this.usei = [...(this.usei || []), A.k].slice(-5);
    for (const o of def) this.reage[o.id] = this.t - lido * 0.22 + clamp(0.05 + (1 - o.sk) * 0.24 + (tec.engana || 0) * (this.eHum(o) ? 0 : 1) * (0.6 + this.R() * 0.7) + (this.eHum(o) ? -0.1 : 0), 0, tec.curta ? 0.34 : 0.7) + (finta && !this.eHum(o) ? 0.16 + this.R() * 0.2 : 0);
    if (this.trava) { const b = this.trava; this.trava = null; if (b.p.act?.bloq) { const S = this.ball.shot; let tb = null, bd = 9; for (let t = this.t; t < this.t + 0.4; t += 0.01) { const e = this.em(t), dd = hyp(e[0] - b.P[0] - (b.p.act.arm || 0) * b.p.T.s, (e[1] - b.P[1]) * 1.1, e[2] - b.P[2]); if (dd < bd) bd = dd, tb = t; } if (bd < (this.J.maos ? 0.26 : 0.28) + 0.14 * b.p.sk && S.rede == null) this.toqueBloq = { t: tb, p: b.p, S }; } }
  }
  // quanto o outro time já conhece o golpe: 0 a 1 pelos últimos cinco ataques da pessoa
  leu(k) { return Math.min(1, (this.usei || []).filter((x) => x === k).length / 3); }
  // bloqueio: na areia com as mãos; no futevôlei com o pé, e o golpe depende do golpe do outro
  bloqueia(at, k) {
    this.trava = null; if (this.J.mesa || !this.o.bloqueio && this.o.bloqueio !== undefined) return; const T = this.teams[1 - at.T.i], S = this.ball.shot, C = TOQUES[k]; if ((C.forca || 0) < 0.55) return;
    const nome = this.J.maos ? "bloqueio" : BLOQUEIO[k] || "shark", clip = this.J.maos ? "block" : TOQUES[nome].clip, tb = S.segs[0].t + (this.em(S.tf)[1], S.tf - S.t0) * 0, tA = this.quandoY(S, this.ponto(this.clipe(at, C.clip))[2] * at.h); if (tA == null) return; void tb;
    const Q = this.em(tA, S), z = T.s * (this.J.maos ? 0.32 : 0.3), x = Q[0] * 0.96; let p = T.players.reduce((a, b) => (hyp(a.x - x, a.z - z) < hyp(b.x - x, b.z - z) ? a : b)); for (const h of this.humanos()) if (h.T === T) this.avisaB(h, "infoBloq", { p: h, x, z, clip, nome, tA }); if (this.eHum(p) && !this.sozinho) return this.avisaB(p, "avisaBloq", { p, x, z, clip, nome, tA }); if (!this.eHum(p) && this.R() > (this.J.maos ? 0.4 : 0.5) + 0.3 * this.nivel + (at === this.human && !this.J.maos ? 0.3 * this.leu(k) : 0)) return; this.armaBloq({ p, x, z, clip, nome, tA });
  }
  armaBloq({ p, x, z, clip, nome, tA }) { if (p.act && !this.livre(p)) return; const c = this.clipe(p, clip), y = this.J.maos ? 2.62 * p.h : this.ponto(c)[2] * p.h, tec = TOQUES[nome], yaw = (p.T.i ? Math.PI : 0) + (tec?.tras ? Math.PI : 0), P = [x + this.g() * 0.16 * (1.4 - p.sk), y, z], r = this.alcance(p, c, yaw); p.bloq = { clip, P, yaw, tb: tA + 0.07, x: P[0] - r[0], z: P[2] - r[1], nome }; }
  quandoY(S, y) { let a = null; for (let t = S.t0 + 0.02; t < S.tf; t += 0.02) { const q = this.em(t, S)[1]; if (a != null && a > y && q <= y) return t; a = q; } return null; }
  // ---------------------------------------------------------------- altinha
  lugar(p) { const n = this.players.length, a = (p.k / n) * Math.PI * 2, r = this.J.raio || 3.1; return [Math.sin(a) * r, 0, Math.cos(a) * r]; }
  // a pessoa manda para quem está na direção em que olha; os outros escolhem
  proximo(p) {
    if (p === this.human && this.input && !this.sozinho) { const y = this.input.aimYaw; return this.players.filter((o) => o !== p).reduce((a, b) => { const f = (o) => { const [x, , z] = this.lugar(o); return Math.abs(dif(this.yawPara([p.x, 0, p.z], x, z), y)); }; return f(b) < f(a) ? b : a; }); }
    const L = this.players.filter((o) => o !== p), h = L.includes(this.human) && p !== this.human; if (this.prox?.de === this.toquesR && this.prox.p !== p) return this.prox.p; const q = h && this.R() < 0.42 ? this.human : L[Math.floor(this.R() * L.length)]; this.prox = { de: this.toquesR, p: q }; return q; }
  passaRoda(P, A, q) {
    const { p, k, tec } = A, novo = !this.feitos.slice(-5).includes(k), v = Math.round((tec.pontos || 1) * 10 * (novo ? 1.5 : 0.5) * (1 + Math.min(this.combo, 20) * 0.05)); this.combo++; this.num.maior = Math.max(this.num.maior, this.combo); this.feitos.push(k); this.teams[0].score += v; if (p === this.human) this.num.pontos += v; this.emit("truque", { p, nome: tec.nome, v, novo, combo: this.combo });
    const o = this.para = this.proximo(p), L = this.lugar(o), eu = p === this.human && !this.sozinho; let carga = 0;
    if (eu && this.aperto) carga = clamp((this.aperto.dur ?? this.t - this.aperto.t) / clamp((this.t - this.aperto.t) * 0.9, 0.25, 0.7), 0, 1);
    if (((tec.forca || 0) >= 0.55 || A.forte) && (eu ? carga > 0.6 : this.combo > 2 && this.R() < 0.65)) {   // altinha do Rio: segurou, a bola vai com tudo em cima do outro
      const e = (1 - q) * 0.9, alvo = [o.x * 0.95 + this.g() * e, (0.75 + this.R() * 0.5) * o.h, o.z * 0.95 + this.g() * e], d = hyp(alvo[0] - P[0], alvo[2] - P[2]), v = tec.bruta ? 17 : 14.5;
      this.manda(P, alvo, Math.max(d / v, this.eHum(o) ? 0.5 : 0.28), { kind: "atk", by: p, de: 0 }); this.num.fortes = (this.num.fortes || 0) + 1; this.emit("hit", { kind: "spike", power: 1, p }); this.reage[o.id] = this.t + (this.eHum(o) ? 0 : 0.02 + (1 - o.sk) * 0.12); return;
    }
    if (A.S?.kind === "atk") { this.num.pegou = (this.num.pegou || 0) + 1; this.teams[0].score += 20; if (p === this.human) this.num.pontos += 20; q *= 0.88; }   // segurar uma pancada vale mais, e sai mais torto
    const torto = this.R() < Math.max(0, 0.62 - q) * 0.7 + ((tec.pontos || 1) - 1) * 0.006, e = (1 - q) * (torto ? 2 : 1.1); this.manda(P, [L[0] * 0.86 + this.g() * e, 0.9, L[2] * 0.86 + this.g() * e], torto ? 0.95 : 1.6 + this.R() * 0.2, { kind: "pass", by: p, de: 0 }); this.reage[o.id] = this.t + 0.1;
  }
  // ---------------------------------------------------------------- rali
  novo() {
    this.state = "serve"; this.jaSaca = false; for (const o of this.players) if (!this.eHum(o)) o.saq = undefined; this.limpaH(); this.caca = null; this.t0 = this.t; this.n = 0; this.ult = null; this.dono = null; this.plano = null; this.trava = null; this.toqueBloq = null; this.avisaBloq = this.infoBloq = null; this.toquesR = 0; this.prox = null; this.combo = this.sequencia = 0; this.quer = null; this.reage = {}; this.ball.shot = null; for (const p of this.players) { p.act = null; p.bloq = null; }
    const T = this.teams[this.J.roda ? 0 : this.serving], p = this.server = this.J.roda ? this.players[this.J.roda && this.server ? Math.floor(this.R() * 4) : 0] : T.players[T.vez % 2]; this.ball.hold = p; this.emit("newRally");
    if (!this.fim0) { this.fim0 = true; for (const o of this.players) { const h = this.casa(o); o.x = h[0]; o.z = h[2]; o.yaw = this.J.roda ? this.yawPara([o.x, 0, o.z], 0, 0) : o.T.i ? Math.PI : 0; } }
  }
  atras(p) { return this.J.roda || Math.abs(p.z) > Math.abs(this.casa(p)[2]) - 0.08; }   // o saque só sai com os pés e a bola atrás da linha
  tipo(p) { return this.J.maos && !this.J.roda ? p.saq ??= p === this.human ? 1 : Math.floor(this.R() * 5) : -1; }
  tecSaque(p = this.server) { return this.J.ritmo ? "set" : this.J.maos ? SERVES[this.tipo(p)].clip : { areia: "serve", futvolei: "ft_saque", voleimesa: "serve_under", futmesa: "ft_pe", altinha: "al_dorme_pe" }[this.jogo]; }
  casa(p) {
    if (this.J.roda) return this.lugar(p); const s = p.T.s, l = p.k ? 1 : -1, M = this.J.mesa;
    if (this.state === "serve" && p === this.server) return M ? [0, 0, s * Math.max(3.5, this.J.maos ? 2.6 + (this.clipe(p, this.tecSaque(p)).toe || 0) * p.sw : 0)] : [l * 1.2 * s, 0, s * (this.J.C + (this.jogo === "futvolei" ? 2.15 : Math.max(1, 0.2 + (this.clipe(p, this.tecSaque(p)).toe || 0) * p.sw)))];
    if (this.jogo === "areia") {
      const v = this.state === "rally" ? this.vez() : null, S = this.ball.shot; if (this.state !== "rally" && this.serving === p.T.i && this.naRede(p)) return [l * s * 0.9, 0, s * 1.6];
      if (v && v !== p.T && !(S?.kind === "serve" && S.de !== p.T.i)) return this.naRede(p) ? [clamp((S?.land[0] || 0) * 0.75, -3, 3), 0, s * 0.8] : [clamp(-(S?.land[0] || 0) * 0.35, -1.8, 1.8), 0, s * 5.6];
    }
    if (M) return [l * s * 1.15, 0, s * 3.1]; const S = this.ball.shot, meu = this.dono === p.T.i && this.n > 0;
    if (meu && p !== this.ult) return [p.x * 0.6 + l * s * 0.6, 0, s * 3.6]; return [l * s * 1.9, 0, s * (S?.kind === "set" ? 5.4 : 5)];
  }
  saca(q = 0.7) {
    const p = this.server, tp = SERVES[this.tipo(p)], clip = this.tecSaque(), s = p.T.s, c = this.clipe(p, clip), yaw = this.J.roda ? this.yawPara([p.x, 0, p.z], 0, 0) : p.T.i ? Math.PI : 0; this.state = "toss";
    const a = this.comeca(p, null, clip, { yaw, saque: true, hit: (P) => { this.state = "rally"; this.emit("hit", { kind: "serve", power: 0.6, p }); const eu = p === this.human, qq = eu ? a.q : 0.55 + 0.4 * p.sk + this.g() * 0.12, fo = eu ? !!a.forca : this.R() < 0.08, F = fo ? 1.13 : 1, e = (1 - clamp(qq, 0, 1) + (fo ? (eu ? 0.6 : 0.25) : 0)) * (1.6 + (tp ? tp.risk * 1.8 : 0));
      if (this.J.roda) { this.ult = p; const o = this.para = this.proximo(p), L = this.lugar(o); this.manda(P, [L[0] * 0.86, 0.9, L[2] * 0.86], 1.45, { kind: "pass", by: p, de: 0 }); return; }
      this.ult = null; this.dono = p.T.i; let m = eu ? this.mira() : this.J.mesa ? [(this.R() - 0.5) * 1.1, 0, -s * (0.6 + this.R() * 0.6)] : [(this.R() - 0.5) * 6.2, 0, -s * (4.2 + this.R() * 3.2)]; if (eu && !this.J.mesa) m = [m[0], 0, Math.min(m[2], -3)]; m = [m[0] + this.g() * e * (this.J.mesa ? 0.25 : 0.9), this.J.mesa ? mesaY(m[2]) + RB : RB, m[2] + this.g() * e * (this.J.mesa ? 0.25 : 1)];
      this.manda(P, m, this.passa(P, m, (this.J.mesa ? (tp ? 0.5 + 0.28 * tp.T : 0.85) : tp ? tp.T * (0.35 + 0.65 * hyp(m[0] - P[0], m[2] - P[2]) / 15) * (1.06 - 0.1 * p.sk) : hyp(m[0] - P[0], m[2] - P[2]) / (12.5 + 2 * p.sk)) / F, this.J.mesa ? 0.1 : 0.12 - (tp && qq < 0.5 ? this.R() * 0.3 : 0), (tp?.g || 9.81) * F * F), { g: (tp?.g || 9.81) * F * F, wob: (tp?.wob || 0) * (this.J.mesa ? 0.4 : 1), kind: "serve", by: p, de: p.T.i }); } });
    a.q = q; if (!c.ball.path) { this.ball.hold = p; if (c.ball.carry) { a.t = a.at = c.ball.catch; p.ct = a.t; } else { const w = this.mundo(yaw, 0.12 * p.sw, 0.55); this.pos([p.x + w[0], 1.15, p.z + w[1]]); a.solto = 0.02; } }
  }
  pos(P) { this.ball.x = P[0]; this.ball.y = P[1]; this.ball.z = P[2]; }
  ponto1(i, why) {
    if (this.state === "dead" || this.state === "over") return; const S = this.ball.shot; if (this.J.roda) { this.num.quedas++; if (this.para === this.human && this.human) this.num.erros++; this.emit("point", { team: 1, why: `Caiu: ${this.combo} ${this.combo === 1 ? "toque" : "toques"} seguidos` }); }
    else { const T = this.teams[i]; T.score++; if (S?.by === this.human && this.human) { if (i === 0) this.num.pontos++; else this.num.erros++; } if (this.serving !== i) { T.vez++; this.serving = i; } this.emit("point", { team: i, why }); }
    this.state = "dead"; this.wait = 1.9; this.plano = null; const [a, b] = this.teams; for (const p of this.players) { p.bloq = null; if (!p.act && !this.J.roda && p.T.i === i) this.solto(p, "fist"); }
    if (!this.J.roda && Math.max(a.score, b.score) >= this.total && (Math.abs(a.score - b.score) > 1 || Math.max(a.score, b.score) >= this.total + 4)) this.acaba = true;
  }
  solto(p, clip) { this.anim(p, clip); p.act = { name: clip, c: this.clips[clip], t: 0, at: 0, m: 0, sp: 1, yaw: p.yaw, y0: p.yaw, corr: [0, 0], hit: null }; }
  // 0 a 1: qualidade dos toques, resultado e variedade
  desempenho() { const n = this.notas.length, m = n ? this.notas.reduce((a, b) => a + b, 0) / n : 0, v = Object.keys(this.golpes).filter((k) => this.golpes[k]).length, [a, b] = this.teams; return clamp(this.J.roda ? 0.5 * m * Math.min(1, n / 8) + 0.3 * Math.min(1, this.teams[0].score / (this.J.ritmo ? 2000 : 900)) + 0.2 * Math.min(1, v / 5) - 0.02 * this.num.erros : 0.55 * m * Math.min(1, n / 8) + 0.3 * clamp(0.5 + (a.score - b.score) / this.total, 0, 1) + 0.15 * Math.min(1, v / 5), 0, 1); }
  julga() {   // a bola caiu: de quem é o ponto
    const S = this.ball.shot, de = S.de, [x, , z] = S.land; if (this.J.roda) { this.emit("floor", {}); return this.ponto1(0); } this.emit("floor", {});
    if (this.J.mesa) { const q = S.mesa.filter((m) => m.lado !== de), dela = S.kind === "atk" || S.kind === "serve"; return dela && q.length ? this.ponto1(de, S.by?.T.i === de && S.kind === "serve" ? "Ponto de saque" : S.mata ? "Matou a bola" : "Quicou e não voltou") : this.ponto1(1 - de, S.rede ? "Na rede" : dela ? "Fora da mesa" : "A bola caiu"); }
    const dentro = Math.abs(x) <= this.J.L + RB * 0.5 && Math.abs(z) <= this.J.C + RB * 0.5, la = (z >= 0 ? 0 : 1) !== de; if (!la) return this.ponto1(1 - de, S.rede ? "Na rede" : "A bola caiu"); this.ponto1(dentro ? de : 1 - de, dentro ? S.kind === "serve" ? "Ponto de saque" : "Bola dentro" : "Fora");
  }
  // ---------------------------------------------------------------- passo
  // lugar mais perto fora da mesa, para ninguém correr contra ela
  foraDaMesa(x, z, p) {
    const X = MESA.L + 0.36, Z = MESA.C + 0.34; if (!this.J.mesa || Math.abs(x) >= X || Math.abs(z) >= Z) return [x, z];
    return X - Math.abs(x) < Z - Math.abs(z) ? [(Math.sign(Math.abs(x) < 0.1 ? p.x : x) || 1) * X, z] : [x, (Math.sign(Math.abs(z) < 0.1 ? p.z : z) || p.T.s) * Z];
  }
  // caminho de quem vai na bola: pontos de onde está até onde toca, dando a volta na mesa
  trilho() {
    const A = this.plano, C = this.caca, q = A && !A.feito ? A.p : C?.p; if (this.state !== "rally" || !q || q.act?.hit) return null; const [bx, bz] = this.foraDaMesa((A && !A.feito ? A : C).x, (A && !A.feito ? A : C).z, q), L = [[q.x, q.z]];
    for (let i = 0; i < 3 && this.J.mesa; i++) { const [x, z] = L.at(-1), r = this.rota(x, z, bx, bz); if (hyp(r.x - bx, r.z - bz) < 0.05) break; L.push([r.x, r.z]); } L.push([bx, bz]); return { q, L };
  }
  // quem não vai na bola sai do caminho de quem vai, seja colega ou adversário: devolve o lugar livre mais perto de onde queria ficar
  abre(p, x, z) {
    const T = this.trilho(); if (!T || T.q === p) return null; const F = 1.05; let m = null; const perto = (x, z) => { let b = null; for (let i = 1; i < T.L.length; i++) { const [ax, az] = T.L[i - 1], [cx, cz] = T.L[i], l = (cx - ax) ** 2 + (cz - az) ** 2, k = l ? clamp(((x - ax) * (cx - ax) + (z - az) * (cz - az)) / l, 0, 1) : 0, ux = ax + (cx - ax) * k, uz = az + (cz - az) * k, d = hyp(x - ux, z - uz); if (!b || d < b.d) b = { d, ux, uz, tx: cx - ax, tz: cz - az }; } return b; };
    const aqui = perto(p.x, p.z), la = perto(x, z); if (aqui.d > F && la.d > F) return null; if (aqui.d > F) return [p.x, p.z];   // já está fora: espera a pessoa passar
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; for (const r of [0.6, 1.2, 1.9]) { const cx = p.x + Math.sin(a) * r, cz = p.z + Math.cos(a) * r, o = this.foraDaMesa(cx, cz, p); if (o[0] !== cx || o[1] !== cz) continue; if (!this.J.mesa && p.T.s * cz < 0.3) continue; const d = perto(cx, cz).d, ro = this.J.mesa ? this.rota(p.x, p.z, cx, cz).d : r, v = Math.min(d, F + 0.15) * 3 - ro * 0.5 - hyp(cx - x, cz - z) * 0.15 - this.players.reduce((s, q) => s + (q !== p && hyp(q.x - cx, q.z - cz) < 0.7 ? 1 : 0), 0); if (!m || v > m.v) m = { v, x: cx, z: cz }; } }
    return m && [m.x, m.z];
  }
  anda(p, x, z, dt, v = 3.6, olha = null) {
    [x, z] = this.foraDaMesa(x, z, p);
    let dx = x - p.x, dz = z - p.z, d = hyp(dx, dz); if (d < 0.07) { if (p.clip !== "idle") this.anim(p, "idle"); } else {
      if (this.J.mesa) { const r = this.rota(p.x, p.z, x, z); dx = r.x - p.x; dz = r.z - p.z; d = Math.max(0.01, hyp(dx, dz)); }
      const w = Math.min(v, (this.J.mesa ? hyp(x - p.x, z - p.z) : d) * 7), s = w * dt; p.x += dx / d * s; p.z += dz / d * s; const dir = Math.atan2(-dx, -dz), f = olha ?? dir, a = dif(dir, f);
      if (v > 3 && d > 0.5 && (olha == null || Math.abs(a) < 0.9)) { this.anim(p, "run", w / 4.8); olha = dir; } else if (Math.abs(a) < 0.8) this.anim(p, "move_F", w / 1.2); else if (Math.abs(a) > 2.35) this.anim(p, "move_B", w / 1.2); else this.anim(p, a < 0 ? "shuffle_R" : "shuffle_L", w / 1.8);
    }
    if (olha != null) p.yaw += dif(olha, p.yaw) * Math.min(1, dt * 10); this.limita(p);
  }
  olhar(p) { const b = this.ball; return this.J.roda ? this.yawPara([p.x, 0, p.z], b.x, b.z) : (p.T.i ? Math.PI : 0) + clamp(dif(this.yawPara([p.x, 0, p.z], b.x, b.z), p.T.i ? Math.PI : 0), -0.9, 0.9); }
  toqueAgora(A, q, direto = false, forte = false) {
    const p = A.p, S = this.ball.shot, h = this.human === p; if (direto && A.n < 3) A.direto = true; A.feito = true; if (h) this.sel = this.quer = null; p.bloq = null; let clip = A.clip; if (A.tec.par && (A.n === 3 || A.direto)) { const m = h ? this.mira() : [this.R() - 0.5, 0, 0]; if (m[0] * p.T.s > p.x * p.T.s) clip = A.tec.par; }
    if (A.n === 3 || A.direto) { const m = h ? this.mira() : [0, 0, -p.T.s * 5]; if (!this.J.roda) A.yaw = this.vira(A.P, A.tec, m, "a", p.T); }
    if (h && this.J.roda && !this.sozinho && A.onde !== "s") {   // vira para quem a pessoa olha, só se dali ainda alcança a bola
      const y0 = A.yaw, c = this.clipe(p, clip), at = clamp(this.toca(c) - (A.tb - this.t), 0, this.toca(c) * 0.8), falta = (y) => { const r = this.alcance(p, c, y, at); return hyp(A.P[0] - p.x - r[0], A.P[2] - p.z - r[1]); }, y1 = this.vira(A.P, A.tec, this.alvoDe(p, "t"), "t", p.T); A.yaw = falta(y1) < Math.max(1, falta(y0) + 0.3) ? y1 : y0;
    }
    if (h && (A.n === 3 || A.direto)) { A.olho = this.mira()[0]; A.mata = A.fraco = A.forca = false; } void forte;
    const a = this.comeca(p, A.k, clip, { tb: A.tb, P: A.P, yaw: A.yaw, max: h && this.J.roda ? 2.3 : A.tec.solo ? (this.J.roda ? 1.8 : 1.3) : h ? 1.15 : 0.75, hit: (P) => this.bate(P, A, q) }); a.S = S; a.human = h; a.A = A;
  }
  humano(p, dt) {
    const I = this.input, A = this.plano, meu = A?.p === p && !A.feito; if (I.wheel && this.J.maos && !this.J.roda && this.state === "serve" && this.server === p) { p.saq = (this.tipo(p) + I.wheel + 5) % 5; this.jaSaca = false; } I.wheel = 0; if (I.press.dive) { if (this.J.roda && !this.J.maos) I.press.receive = true; else if (this.state === "rally") this.mergulha(p, meu); I.press.dive = false; } let g = null; if (this.sozinho) { I.aimYaw = Math.sin(this.t * 0.9) * 0.22; if (Object.keys(I.press).length || I.golpe || hyp(I.mx, I.mz) > 0.2) { this.sozinho = false; this.beginner = true; } } if (I.press.call && !this.J.botoes && !this.J.semE) this.pede(); if (I.press.jump) this.aperto = { t: this.t, dur: null }; if (this.aperto && this.aperto.dur == null && !I.segura) this.aperto.dur = this.t - this.aperto.t;
    if (I.golpe) { g = I.golpe; I.golpe = null; this.aperto = { t: this.t, dur: null }; if (this.state === "rally" && (!p.act || this.livre(p))) { const igual = this.sel === g; this.sel = g; this.quer = { k: "golpe", t: this.t }; if (meu && !igual && A.k !== g) return this.planeja(); } }
    const k = (g && this.state !== "rally" && "jump") || ["receive", "set", "jump"].find((x) => I.press[x]); I.press = {};
    if (this.state === "serve" && this.server === p) { if (k) this.jaSaca = this.t; if (this.jaSaca && this.t - this.jaSaca < ANTES && this.t - this.t0 > 0.9 && this.atras(p)) { this.saca(0.6); return; } }
    else if (this.state === "toss" && this.server === p && p.act?.saque && k && !p.act.marcou) { const e = Math.abs(p.act.c.ball.hit - 0.08 - p.act.t); p.act.marcou = true; p.act.forca = !!I.forca && !this.J.roda; p.act.q = clamp(1.02 - e * 2.2, 0.35, 1); this.emit("aviso", { name: e < 0.1 ? "No tempo" : p.act.t < p.act.c.ball.hit ? "Cedo" : "Tarde" }); }
    else if (k && !this.J.aperto && p.act?.hit && (p.act.A?.n === 3 || p.act.A?.direto)) { const B = p.act.A, baixo = this.miraSo() ? false : I.alvo ? I.alvo[1] < -0.75 : I.aimPitch < -0.36; B.fraco = baixo; B.mata = !baixo; B.forca = !!I.forca; }   // igual ao vôlei: o segundo aperto, no golpe, decide. Olhando para baixo, finge a força e só pinga
    else if (k && this.state === "rally") { const F = this.infoBloq, perto = this.J.roda || this.J.mesa ? false : p.z * p.T.s < (F && this.t < F.tA ? 3.2 : 1.7) && this.vez() !== p.T; if (k === "jump" && perto && (!p.act || this.livre(p))) {   // Espaço perto da rede: bloqueia de onde está; se o ataque deles já está armado, espera a hora
      if (F && this.t < F.tA - 0.06) { this.armaBloq({ ...F, x: Math.abs(F.x - p.x) < 0.6 || this.beginner ? F.x : p.x }); p.T.players[1 - p.k].bloq = null; } else { const a = this.comeca(p, null, this.J.maos ? "block" : F?.clip || TOQUES.shark.clip, { yaw: (p.T.i ? Math.PI : 0) + (F && TOQUES[F.nome]?.tras ? Math.PI : 0), hit: null }); a.bloq = true; a.block = !!this.J.maos; } this.avisaBloq = this.infoBloq = null; } else if (!p.act || this.livre(p) || (k === "jump" && !p.act.hit && !this.J.roda && this.vez() === p.T)) { this.quer = { k, t: this.t }; if (k === "jump" && this.graca(p) && !A?.feito && this.caixinha(p)) return; if (k === "jump" && meu && A.n === 2 && A.inicio - this.t < ANTES && !A.direto && !this.J.roda) { this.deSegunda(p); return; } } }
    if (this.J.roda && (k === "receive" || k === "set") && !g) this.aperto = null;
    if (this.J.roda && this.quer && meu && !this.quer.viu && this.quer.k !== "golpe") { this.quer.viu = true; if (this.J.ritmo) { if (this.quer.k !== "dive") this.atalhoRitmo(p, this.quer.k); } else this.atalho(p, this.quer.k); return; }
    if (this.quer && this.t - this.quer.t > (this.quer.k === "jump" && !this.J.roda && this.state === "rally" && this.vez() === p.T && (this.n > 0 || (meu && A.direto)) && !(meu && A.n < 3 && !A.direto) || (this.quer.k === "golpe" && meu) ? PASSADA : meu ? VINDO : ANTES)) this.quer = this.sel = null;
    if (p.act && !this.livre(p)) return; if (p.bloq && this.fazBloq(p, dt)) return;
    if (this.J.ritmo && meu && !this.quer && !!A.fo !== this.resenha(p)) { this.planeja(); return; }   // ligou ou desligou o forçar com a bola no ar
    if (this.J.ritmo && meu && !this.quer && this.t > A.tb - 0.14) { if (A.onde === "a") A.S.semAtaque = true; this.planeja(); return; }   // deixou passar a hora deste gesto: ainda dá para salvar a bola mais embaixo
    if (meu && this.t >= A.inicio - 0.001) {   // chegou a hora: apertou antes, na hora ou (iniciante) nem apertou
      if (this.quer) { const cedo = Math.max(A.inicio, this.vista || 0) - this.quer.t, q = clamp(1 - Math.max(0, cedo - 0.18) * 0.5, 0.55, 1), d = this.quer.k === "jump"; this.quer = null; return this.toqueAgora(A, q * (0.75 + 0.25 * p.sk), d && !this.J.roda, d); }
      if (A.fora) return this.ia(p, dt, true);   // sem apertar, deixa passar
      if (this.sozinho && this.t > A.inicio + 0.1) return this.toqueAgora(A, 0.5);   // fora da demonstração nada sai sem o botão: o iniciante só anda até a bola
    }
    // mesa: antes do saque, quem ficou do outro lado volta sozinho dando a volta
    if (this.J.mesa && this.state === "serve" && p.T.s * p.z < 1) { const h = this.casa(p); this.anda(p, h[0], h[2], dt, 5); return; }
    if (this.J.roda && this.quer && meu) { this.ia(p, dt, true); return; }   // altinha: depois do aperto o jogo ajeita a passada até a bola
    const l = hyp(I.mx, I.mz), px = p.x, pz = p.z; if (l > 0.15) { const v = I.run ? 5 : 3.7; p.x += I.mx / Math.max(1, l) * v * dt; p.z += I.mz / Math.max(1, l) * v * dt; const dir = Math.atan2(-I.mx, -I.mz), f = this.olhar(p), a = dif(dir, f); if (Math.abs(a) < 1 || I.run) { this.anim(p, "run", v / 4.8); p.yaw += dif(dir, p.yaw) * Math.min(1, dt * 12); } else { this.anim(p, Math.abs(a) > 2.35 ? "move_B" : a < 0 ? "shuffle_R" : "shuffle_L", v / 2); p.yaw += dif(f, p.yaw) * Math.min(1, dt * 10); } this.limita(p); if (this.J.mesa && Math.abs(I.mz) > 0.5 * l && Math.abs(p.z - pz) < 0.3 * v * dt && Math.abs(p.x) < MESA.L + 0.36) { p.x = px + (Math.sign(Math.abs(I.mx) > 0.2 ? I.mx : p.x) || 1) * v * 0.85 * dt; this.limita(p); }   // andou reto contra a mesa: contorna pelo lado mais perto
      if (this.state === "serve" && this.server === p && !this.J.roda) { const c = this.J.mesa ? 2.6 * p.T.s : this.casa(p)[2]; const f = p.T.s; if (p.z * f > c * f - 0.3) p.z = f * Math.max(p.z * f, c * f); } if (meu && this.t < A.inicio - 0.1 && (this.repl = (this.repl || 0) + dt) > 0.25) { this.repl = 0; this.planeja(); } return; }
    if (this.beginner || this.J.roda || (this.state === "serve" && this.server === p)) this.ia(p, dt, true); else this.anda(p, p.x, p.z, dt, 0, this.olhar(p));
  }
  // corre até a rede e salta na hora. Longe do lugar ou da rede não salta: fica na defesa
  fazBloq(p, dt) {
    const b = p.bloq, ini = b.tb - this.toca(this.clipe(p, b.clip)), d = hyp(b.x - p.x, b.z - p.z), eu = p === this.human && !this.sozinho; if (this.t > (eu ? b.tb - 0.12 : ini + 0.12)) { p.bloq = null; return false; }
    if (this.t >= ini) { p.bloq = null; if (d > 0.7 && !eu) return false; const a = this.comeca(p, null, b.clip, { tb: b.tb, P: b.P, yaw: b.yaw, max: 0.8, hit: null }); a.bloq = true; a.block = b.clip === "block"; if (a.ok) this.trava = { p, P: b.P, nome: b.nome }; return true; }
    if (!eu && d / Math.max(0.05, ini - this.t) > 7) { p.bloq = null; return false; } this.anda(p, b.x, b.z, dt, 5, this.olhar(p)); return true;
  }
  // na areia, como na quadra: um fica na rede para bloquear e o outro cobre o fundo
  naRede(p) { const T = p.T; return p === (this.serving === T.i && this.server?.T === T ? T.players[1 - this.server.k] : T.players[1]); }
  ia(p, dt, so = false) {
    const A = this.plano; if (p.bloq && this.fazBloq(p, dt)) return;
    if (A?.p === p && !A.feito && this.t >= (this.reage[p.id] || 0)) { if (!so && this.t >= A.inicio) { const q = clamp(0.5 + 0.42 * p.sk + this.g() * 0.13 - (A.tb - this.t < this.toca(A.c) - 0.05 ? 0.15 : 0) - (this.ball.shot.speed > 13 && A.n === 1 ? 0.12 : 0) - (A.tec.solo ? (this.J.mesa ? 0.34 : 0.16) : 0) - (this.J.roda ? (A.tec.pontos || 1) * 0.045 : 0), 0.1, 1); this.toqueAgora(A, q); return; } const d = hyp(A.x - p.x, A.z - p.z), r = Math.max(0.08, A.inicio - this.t); this.anda(p, A.x, A.z, dt, clamp(d / r * 1.15, 1.2, 5.8), d < 0.6 ? A.yaw : null); return; }
    if (this.caca?.p === p && this.caca.S === this.ball.shot && this.t >= (this.reage[p.id] || 0)) { const c = this.caca, S = c.S; if (this.J.roda && !so && S.tf - this.t < 0.45 && hyp(S.land[0] - p.x, S.land[2] - p.z) < 3.2) { this.comeca(p, null, TOQUES[this.J.maos ? "peixinho" : "salva_pe"].clip, { yaw: this.yawPara([p.x, 0, p.z], S.land[0], S.land[2]), hit: null }); return; } this.anda(p, c.x, c.z, dt, 5.8); return; }
    const v = this.avisaBloq; if (so && v?.p === p && this.t < v.tA) { this.anda(p, v.x, v.z + p.T.s * 0.2, dt, 5, this.olhar(p)); return; }   // iniciante: vai até o lugar do bloqueio, e o salto é da pessoa
    const h = this.casa(p), ab = this.J.roda || so && p === this.human ? null : this.abre(p, h[0], h[2]); if (ab) { this.anda(p, ab[0], ab[1], dt, 4.8, this.olhar(p)); return; }
    this.anda(p, h[0], h[2], dt, this.state === "rally" ? 3.4 : this.state === "serve" && p === this.server ? 4.6 : 2.2, this.state === "serve" && p === this.server && hyp(h[0] - p.x, h[2] - p.z) > 0.8 ? null : this.olhar(p));
  }
  step(dt) {
    if (this.state === "over") return; this.t += dt; if (this.J.roda && this.state !== "dead") { this.tempo -= dt; if (this.tempo <= 0) this.acaba = true; if (this.acaba && (this.state === "serve" || this.tempo < -6)) this.wait = 0, this.state = "dead"; }
    const b = this.ball;
    if (this.state === "dead" && (this.wait -= dt) <= 0) { if (this.acaba) { this.state = "over"; this.emit("over"); return; } this.novo(); }
    if (this.state === "serve" && !this.eHum(this.server) && this.t - this.t0 > 1.7) { const h = this.casa(this.server); if (hyp(this.server.x - h[0], this.server.z - h[2]) < 0.25 || (this.t - this.t0 > 5 && this.atras(this.server))) this.saca(); }
    if (this.state === "serve" && this.server === this.human && this.sozinho && this.t - this.t0 > 1.8 && this.atras(this.human)) this.saca(0.5);
    if (this.state === "rally" && b.shot && !b.hold && !this.plano && this.t < b.shot.tf - 0.1 && (this.pl = (this.pl || 0) - dt) <= 0) { this.pl = 0.08; this.planeja(); this.persegue(); }
    for (const p of this.players) { p.ct += p.act ? 0 : dt * p.cs; const c = this.clips[p.clip]; if (!p.act && c.loop) p.ct %= c.duration; if (p.act) { this.roda(p, dt); if (this.eHum(p) && this.input) this.humano(p, dt); } else if (this.eHum(p) && this.input) this.humano(p, dt); else this.ia(p, dt); }
    // areia: o bloqueio gasta um dos três toques, e quem bloqueou pode tocar de novo
    if (this.toqueBloq && this.t >= this.toqueBloq.t) { const { p, S } = this.toqueBloq; this.toqueBloq = null; if (b.shot === S && !b.hold) { const P = this.em(this.t), s = p.T.s; this.emit("hit", { kind: "block", power: 0.8, p }); this.emit("aviso", { name: this.J.maos ? "Bloqueio" : `Bloqueio de ${p.act?.name === "al_bicicleta" ? "bicicleta" : p.act?.name === "ft_aguia" ? "voo da águia" : "shark"}` }); this.num.bloq = (this.num.bloq || 0) + 1; this.n = 0; this.ult = null; this.dono = p.T.i; const f = this.R() < 0.72, conta = !f && this.jogo === "areia"; this.manda([P[0], P[1], s * 0.12], [P[0] + this.g() * 1.4, RB, f ? -s * (1.2 + this.R() * 3.4) : s * (2 + this.R() * 3)], f ? 0.75 : 1.25, conta ? { kind: "pass", by: p, de: p.T.i } : { kind: "atk", by: p, de: f ? p.T.i : 1 - p.T.i }); if (conta) { this.n = 1; this.emit("aviso", { name: "Bloqueio: já é o primeiro toque" }); } for (const o of this.players) this.reage[o.id] = this.t + 0.16; } }
    if (b.hold) { const p = b.hold, q = p.act && this.naMao(p); if (q) this.pos(q); else if (!p.act || !p.act.solto) { const pe = this.jogo === "futvolei", ap = this.J.roda && !this.J.maos, w = this.mundo(p.yaw, pe ? 0 : ap ? 0.02 : 0.2, pe ? 1.77 : ap ? 0.62 : 0.34); this.pos([p.x + w[0], pe ? 0.17 : ap ? 0.6 : 1.1, p.z + w[1]]); } }
    else if (b.shot) { this.pos(this.em(this.t)); if (this.J.mesa) for (const m of b.shot.mesa) if (!m.v && this.t >= m.t) { m.v = 1; this.emit("quica", m); if (this.state === "rally") { const d = b.shot.de, seu = b.shot.mesa.filter((x) => x.v && x.lado !== d).length; if (m.lado === d && seu > 0) this.ponto1(d, "Quicou e voltou"); else if (m.lado === d && (b.shot.kind === "atk" || b.shot.kind === "serve") || b.shot.kind === "pass" || b.shot.kind === "set") this.ponto1(1 - d, "Bola na própria mesa"); else if (seu > 1) this.ponto1(d, "Quicou duas vezes"); } } if (this.t >= b.shot.tf && this.state === "rally" && !b.shot.fim) { b.shot.fim = true; this.julga(); } }
  }
}
