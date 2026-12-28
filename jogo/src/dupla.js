// Várias pessoas na mesma partida, no mesmo time ou em times opostos. O motor continua escrito para uma pessoa só: "a pessoa" (human, ctl, input, quer...) passa a ser
// a da vez, e toda função chamada com um jogador controlado troca a vez antes de rodar. Só no PC e no Android.
const MEU = ["human", "ctl", "input", "quer", "sel", "pedido", "aperto", "avisaBloq", "infoBloq"];
const feitas = new Map();
export function dupla(Base) {
  if (feitas.has(Base)) return feitas.get(Base);
  class Dupla extends Base {
    // o.pessoas: [{ t: time 0 ou 1, k: qual jogador do time }]. A primeira é a dona do jogo (na carreira, o atleta)
    constructor(clips, o) { super(clips, o); const g = this.guardado, a = g[0].human, P = o.pessoas; this.dupla = true; this.local = 0; const usados = new Set();
      P.forEach((q, i) => { const T = this.teams[this.J?.roda ? 0 : q.t]; let p = i === 0 && (q.k == null) ? a : T.players[q.k]; if (!p || usados.has(p)) p = T.players.find((x) => !usados.has(x) && (this.lazer || x.base !== "libero")) || this.players.find((x) => !usados.has(x)); usados.add(p); g[i] ||= {}; g[i].human = g[i].ctl = p; g[i].input ??= null; });
      this.contra = P.some((q) => q.t !== P[0].t) && !this.J?.roda; if (this.o.noBanco) g[0].human = g[0].ctl = null; }
    get guardado() { return (this._g ||= [{}]); }
    vezDe(p) { const g = this.guardado; if (p) for (let i = 0; i < g.length; i++) if (g[i].human === p) return i; return -1; }
    // roda f como se a pessoa i fosse a única
    com(i, f) { const k = this._k; this._k = i; try { return f(); } finally { this._k = k; } }
    isHuman(p) { return this.vezDe(p) >= 0; } eCtl(p) { return this.vezDe(p) >= 0; } eHum(p) { return this.vezDe(p) >= 0; }
    humanos() { return this.guardado.map((x) => x.human).filter(Boolean); }
    control(dt) { for (let i = 0; i < this.guardado.length; i++) this.com(i, () => { super.control(dt); if (i && this.input) { this.input.press = {}; this.input.wheel = 0; } }); }
    limpaH() { for (const x of this.guardado) x.quer = x.avisaBloq = x.infoBloq = null; }
    troca(T, p, q, ...r) { const era = this.guardado.find((g, i) => i && g.human === p); const x = super.troca(T, p, q, ...r); if (era) era.human = era.ctl = q; return x; }
    step(dt) { this._k = 0; super.step(dt); if (this.lazer) for (const x of this.guardado) if (x.input) { x.input.press = {}; x.input.wheel = 0; } this._k = this.local; }
  }
  for (const n of MEU) Object.defineProperty(Dupla.prototype, n, { get() { return this.guardado[this._k || 0][n]; }, set(v) { this.guardado[this._k || 0][n] = v; } });
  // troca a vez sozinha em toda função cujo primeiro valor é um jogador, ou uma jogada dele
  const fora = new Set(["constructor", "vezDe", "com", "isHuman", "eCtl", "eHum", "step", "control"]);
  for (const n of new Set([...Object.getOwnPropertyNames(Base.prototype), "troca"])) { const d = Object.getOwnPropertyDescriptor(Dupla.prototype, n) || Object.getOwnPropertyDescriptor(Base.prototype, n), f = d.value; if (typeof f !== "function" || fora.has(n)) continue;
    Dupla.prototype[n] = function (...a) { const x = a[0], i = x ? this.vezDe(x.p?.T ? x.p : x) : -1; if (i < 0 || i === (this._k || 0)) return f.apply(this, a); const k = this._k; this._k = i; try { return f.apply(this, a); } finally { this._k = k; } }; }
  feitas.set(Base, Dupla); return Dupla;
}
