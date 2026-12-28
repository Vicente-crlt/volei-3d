// Treinos em quadra: sete exercícios de 30 a 60 segundos feitos com o próprio motor da partida (match.js).
// A pessoa controla só o atleta dela. Cada bola vale de 0 a 1 (this.notas) e no fim sai o aproveitamento (this.pct).
import { Match, SETS, SERVES, L } from "./match.js";
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), hyp = Math.hypot, SPOT = [0.7, 0.95];
const ALVOS = [[-2.9, -7.3], [2.9, -7.3], [0, -7.6], [-2.9, -4.2], [2.9, -4.2]], PEDIDOS = ["high", "back", "shoot", "quick", "pipe"];
export const PEDIDA = { high: "bola alta na ponta", back: "de costas", shoot: "chutada", quick: "de central", pipe: "pipe, para o fundo" };
export const BOLAS = { saque: 8, recepcao: 9, levantamento: 9, ataque: 8, bloqueio: 9, defesa: 10, fisico: 16 };
const TXT = (v) => (v >= 0.95 ? "Perfeito" : v >= 0.6 ? "Bom" : v >= 0.3 ? "Quase" : v > 0 ? "Fraco" : "Errou");
export class Treino extends Match {
  // o: as opções do motor mais drill = um dos nomes de BOLAS
  constructor(clips, o) { super(clips, { ...o, mode: "player", points: 99, sets: 1 }); }
  get total() { return this.o.bolas || BOLAS[this.o.drill]; }
  get pct() { return this.notas.reduce((a, b) => a + b, 0) / this.total; }
  // ---------------------------------------------------------------- o que muda em relação à partida
  court(T) { return T.players.filter((p) => p.on); } lineup(T) { return this.court(T); } roles() {} positionFault() { return null; } ready() { return true; } keepOrder() {} cansa() {} anima() {} pickCtl() {}
  home(p) { return this.loc(p.T, ...p.casa); }
  newRally() {   // prepara a próxima bola
    this.notas ??= []; this.alvo = this.quando = null; this.fimEm = null; this.bateu = this.tocou = this.pulou = false; this.valeu = null; this.state = "pronto"; this.espera = this.notas.length ? 0.7 : 1.5; this.wait = 0; this.wantServe = false; this.hot = false; this.attackT = this.attackNow = null; this.src = this.setBy = null; this.setQ = 0; this.touch = { team: -1, n: 0, p: null }; this.serveShot = false;
    for (const T of this.teams) { T.next = T.attack = T.planSet = T.call = null; T.leave = false; T.n = 0; T.react = 0; T.phase = T.i ? "attack" : "defend"; T.moral = 0; } this.antes = this.players.filter((p) => p.on); for (const p of this.players) { p.on = false; p.act = p.buf = p.tgt = p.mood = null; p.spare = false; p.gas = 1; }
    this.server = this.human; this.ball.shot = this.ball.hold = null; Object.assign(this.ball, { x: 9, y: 0.105, z: 0 }); this[this.o.drill](); for (const p of this.players) if (p.on && !this.antes.includes(p)) p.seq++;
  }
  // põe em quadra alguém da função pedida (nunca a pessoa) ou a própria pessoa
  poe(T, role, lx, ly, front = ly < 4, p = null) {
    const L0 = T.players.filter((x) => x !== this.human && !x.on); p ||= L0.find((x) => x.base === role && (role !== "libero" || x.base === "libero")) || L0.find((x) => x.base !== "libero"); p.on = true; p.role = role; p.front = front; p.casa = [lx, ly]; const w = this.loc(T, lx, ly); if (!this.antes.includes(p) || hyp(p.x - w.x, p.z - w.z) > 5) { p.x = w.x; p.z = w.z; } p.pos = 0; p.yaw = T.i ? Math.PI : 0; return p;
  }
  // um colega manda a bola na mão do levantador
  passa(T, p) { const c = this.clip(p, "bump"), a = this.begin(p, "bump", { yaw: T.i ? Math.PI : 0, free: true }); a.t = a.at = p.ct = this.meet(c); this.touch = { team: T.i, n: 1, p }; this.lastTeam = T.i; const t = this.loc(T, SPOT[0] + this.gauss() * 0.35, SPOT[1] + Math.abs(this.gauss()) * 0.3); this.rola(); this.shoot([p.x, 0.95, p.z - T.s * 0.45], [t.x, 2, t.z], 1.75, { kind: "pass", by: p }); }
  rola() { this.state = "rally"; this.ini = this.t; }
  vale(v, em = 1.1) { if (this.valeu == null) this.valeu = clamp(v, 0, 1); this.fimEm = this.t + em; }
  point_(T, why) {   // a bola morreu: anota e passa para a próxima
    if (this.state === "dead" || this.state === "over") return; void why; const v = this.valeu ?? this.julga(T); this.state = "dead"; this.wait = 1.15; for (const X of this.teams) X.next = X.attack = null; this.conta(v); this.human.mood = v >= 0.95 && !this.human.act ? "fist" : null; this.human.moodT = 0.1;
  }
  conta(v) { this.notas.push(v); this.emit("treino", { v, txt: TXT(v) }); }
  afterPoint() { if (this.notas.length >= this.total) { this.state = "over"; this.emit("over", { team: 0 }); } else this.newRally(false); }
  step(dt) {
    if (this.state === "pronto" && (this.espera -= dt) <= 0) this.solta();
    super.step(dt); if (this.state !== "rally" || this.o.drill === "fisico") return;
    const k = this.ball.shot?.kind; if (this.tocou && this.valeu == null && (k === "block" || k === "soft")) { const meu = this.o.drill === "bloqueio"; this.vale(k === "block" ? (meu ? 1 : 0) : meu ? 0.75 : this.ball.shot.side ? 0.7 : 0.3, 1); }   // bola que bateu no bloqueio: devolvida ou amortecida
    if ((this.fimEm && this.t > this.fimEm) || this.t - this.ini > 8) this.point_(1, "");
  }
  register(p, block) { if (block) this.tocou = true; return super.register(p, block); }
  // ---------------------------------------------------------------- 1. saque ao alvo
  saque() { const h = this.human; this.poe(h.T, h.base, 2.7, 9.5, false, h); const n = this.notas.length; this.alvo = { x: ALVOS[(n * 2 + 1) % 5][0], z: ALVOS[(n * 2 + 1) % 5][1], r: 1.5 }; this.serving = 0; this.espera = 0; }
  // ---------------------------------------------------------------- 2. recepção
  recepcao() { const h = this.human; this.poe(h.T, "outside", 0, 6.4, false, h); this.sacador = this.poe(this.teams[1], "outside", 1.5, 9.6, false); this.alvo = { x: SPOT[0], z: SPOT[1], r: 1 }; this.serving = 1; }
  // ---------------------------------------------------------------- 3. levantamento
  levantamento() { const T = this.teams[0]; this.poe(T, "setter", ...SPOT, true, this.human); this.passador = this.poe(T, "libero", -1.6 + this.gauss(), 5.4, false); this.poe(T, "outside", -4.1, 3.8, true); this.poe(T, "middle", -0.6, 3.2, true); this.poe(T, "opposite", 3.9, 3.8, true); this.poe(T, "outside", -0.3, 6.6, false); const n = this.notas.length; if (!n) this.ordem = [...PEDIDOS].sort(() => this.rnd() - 0.5); this.pedido = this.ordem[n % 5]; }
  // ---------------------------------------------------------------- 4. ataque contra bloqueio
  ataque() { const T = this.teams[0], h = this.human, r = h.base === "setter" ? "opposite" : h.base; this.poe(T, r, ...({ outside: [-4.1, 3.8], middle: [-0.6, 3.1], opposite: [3.9, 3.8] })[r], true, h); this.poe(T, "setter", ...SPOT, true); this.passador = this.poe(T, "libero", -1.2, 5.4, false); const O = this.teams[1]; this.poe(O, "middle", 0, 0.85, true); this.poe(O, "outside", r === "opposite" ? -2.5 : 2.5, 0.85, true); T.call = h; T.callTipo = this.callTypes(h)[0]; }
  // ---------------------------------------------------------------- 5. bloqueio
  bloqueio() { this.poe(this.teams[0], this.human.base, 0, 0.8, true, this.human); const O = this.teams[1]; this.poe(O, "setter", ...SPOT, true); this.passador = this.poe(O, "libero", -1.2, 5.4, false); this.poe(O, "outside", -4.1, 3.8, true); this.poe(O, "middle", -0.6, 3.1, true); this.poe(O, "opposite", 3.9, 3.8, true); }
  // ---------------------------------------------------------------- 6. defesa
  defesa() { this.poe(this.teams[0], "outside", 0, 6.2, false, this.human); const O = this.teams[1], e = this.rnd() < 0.5; this.lev = this.poe(O, "setter", ...SPOT, true); this.atacante = e ? this.poe(O, "outside", -4.1, 3.6, true) : this.poe(O, "opposite", 3.9, 3.6, true); this.espera = this.notas.length ? 0.25 : 1.5; }
  // ---------------------------------------------------------------- 7. físico: ritmo de salto
  fisico() { this.poe(this.teams[0], this.human.base, 0, 0.7, true, this.human); }
  solta() {
    const d = this.o.drill, O = this.teams[1];
    if (d === "saque") { const h = this.human; this.state = "serve"; h.serveLx = h.serveLx ?? 2.7; this.serveType = this.st = this.serveOf(h, this.serveType); this.placeServer(!this.notas.length); this.ritual(h); }
    else if (d === "recepcao") { const p = this.sacador; this.server = p; this.st = [1, 2, 1, 3, 2, 1, 3, 2, 4][this.notas.length % 9]; p.serveLx = this.gauss() * 1.5; this.placeServer(true); this.state = "toss"; this.startServe(p); }
    else if (/levantamento|ataque|bloqueio/.test(d)) this.passa(this.passador.T, this.passador);
    else if (d === "defesa") { const p = this.lev, a = this.atacante, tipo = a.role === "outside" ? "high" : "back", c = this.clip(p, SETS[tipo].clip), x = this.begin(p, SETS[tipo].clip, { yaw: this.setYaw(O), free: true }); x.t = x.at = p.ct = c.ball.hit; this.touch = { team: 1, n: 2, p }; this.lastTeam = 1; this.attackNow = { p: a, type: tipo }; this.setBy = p; const P = [p.x, 2.2, p.z]; this.rola(); this.shoot(P, this.setTarget(O, tipo, a, P), 1.25, { kind: "set", by: p }); }
    else { this.rola(); let t = this.t + 1.6; this.batidas = Array.from({ length: this.total }, (_, i) => { const x = t; t += Math.max(1.12, 1.85 - i * 0.06); return x; }); this.bat = 0; }
  }
  // ---------------------------------------------------------------- golpes com regra de treino
  serveHit(p, P) {
    if (this.isHuman(p)) { super.serveHit(p, P); this.rola(); return; }
    const s = SERVES[this.st], h = this.human, n = this.notas.length / this.total, Q = [clamp(h.x + this.gauss() * (1.3 + n), -3.9, 3.9), 0.105, clamp(h.z + this.gauss() * 1.5, 3.6, 8.4)]; this.rola(); this.register(p); this.touch.n = 3; this.touch.serve = true; this.serveShot = true;
    this.shoot(P, Q, this.overT(P, Q, s.T * 1.02, s.g, 0.2), { g: s.g, wob: s.wob ? s.wob * (0.5 + 0.5 * this.rnd()) : 0, kind: "serve", by: p }); this.emit("hit", { kind: "serve", power: 0.6, p });
  }
  passHit(p, P, a) {
    super.passHit(p, P, a); if (!this.isHuman(p)) { if (this.o.drill === "ataque" && p.T.i && this.bateu) this.vale(0.6, 0.8); return; } const S = this.ball.shot, d = hyp(S.mid[0] - SPOT[0], S.mid[2] - SPOT[1]), alto = S.downOk ?? (S.mid[1] > 1.5);
    if (this.o.drill === "recepcao") this.vale(!alto ? 0.1 : d < 1 ? 1 : d < 2 ? 0.75 : d < 3.2 ? 0.4 : 0.15, 1.2); else this.vale(!alto ? 0.25 : d < 2.6 ? 1 : S.side === 0 && hyp(S.land[0], S.land[2] - 4.5) < 5.5 ? 0.7 : 0.3, 0.9);
  }
  setHit(p, P, a, type) { if (this.isHuman(p) && this.o.drill === "levantamento") { const certo = type === this.pedido; this.valeu = certo ? clamp(0.45 + 0.6 * a.q - (/dive|bump/.test(a.name) ? 0.3 : 0), 0.3, 1) : 0.2 * a.q; } super.setHit(p, P, a, type); }
  spikeHit(p, P, a) {
    if (this.isHuman(p) || !/bloqueio|defesa/.test(this.o.drill)) { if (this.isHuman(p)) this.bateu = true; super.spikeHit(p, P, a); return; }
    this.register(p); a.done = true; const h = this.human, n = this.notas.length / this.total; let Q, v;
    if (this.o.drill === "bloqueio") { Q = [clamp(P[0] * 0.9 + this.gauss() * 1.3, -4, 4), 0.105, 6.4 + this.rnd() * 1.8]; v = 19; } else { const an = this.rnd() * 6.28, r = 0.5 + (1 + 0.9 * n) * this.rnd(); Q = [clamp(h.x + Math.cos(an) * r, -4, 4), 0.105, clamp(h.z + Math.sin(an) * r * 0.8, 3.6, 8.4)]; v = 11.5 + 4 * n; }
    this.shoot(P, Q, this.overT(P, Q, hyp(Q[0] - P[0], Q[2] - P[2]) / v, 13, 0.1), { g: 13, kind: "spike", by: p }); this.emit("hit", { kind: "spike", power: 0.7, p }); 
  }
  block(p, tb, bx) { super.block(p, tb, bx); if (this.isHuman(p)) { this.pulou = true; this.puloT = this.t; } }
  // bola que terminou sem valor definido no toque
  julga(T) {
    const d = this.o.drill, m = this.mark, S = this.ball.shot;
    if (d === "saque") { if (T !== 0 || !m?.in) return 0; const r = hyp(m.x - this.alvo.x, m.z - this.alvo.z); return r < 1.5 ? 1 : r < 2.5 ? 0.65 : r < 3.8 ? 0.4 : 0.2; }
    if (d === "ataque") { if (!this.bateu) return 0; if (T === 0) return this.tocou ? 0.7 : S?.kind === "tip" ? 0.7 : 1; return this.tocou ? 0 : 0.15; }
    if (d === "bloqueio") { if (this.tocou) return T === 0 ? 1 : 0.75; const A = this.bloq; return this.pulou && A && Math.abs(this.puloT + 0.72 - A.tb) < 0.2 && Math.abs(this.human.x - A.x) < 1 ? 0.55 : this.pulou && A && Math.abs(this.puloT + 0.72 - A.tb) < 0.3 ? 0.25 : 0; }
    return 0;
  }
  // ---------------------------------------------------------------- controle
  control(dt) {
    if (this.attackT?.team === 1) this.bloq = this.attackT;
    if (this.o.drill !== "fisico") { super.control(dt); return; } if (this.state !== "rally") return;
    const h = this.human, b = this.batidas[this.bat], e = this.t - b; let v = null; this.quando = { t: b, txt: "Salte quando o círculo fechar" };
    if (this.input?.press?.jump && e > -0.45) { const x = Math.abs(e); v = x < 0.07 ? 1 : x < 0.13 ? 0.75 : x < 0.22 ? 0.4 : 0.1; h.act = null; this.begin(h, "block", { yaw: 0, free: true }); h.act.block = true; h.act.plan = "follow"; h.act.arm = 0; if (v > 0.5) this.emit("hit", { kind: "set", power: 0.3, p: h }); } else if (e > 0.3) v = 0;
    if (v != null) { this.conta(v); if (++this.bat >= this.total) { this.state = "dead"; this.wait = 1.2; this.quando = null; } }
  }
}
// nota de A a D
export const letra = (pct) => (pct >= 0.78 ? "A" : pct >= 0.58 ? "B" : pct >= 0.36 ? "C" : "D");
void L;
