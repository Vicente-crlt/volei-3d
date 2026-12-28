// Comemorações: cada atleta tem a sua. A de quem joga é escolhida no menu ou na carreira; a dos outros sai do nome, sempre a mesma.
export const FESTAS = [["passinho", "Passinho"], ["samba", "Sambinha"], ["aviao", "Aviãozinho"], ["coracao", "Coração"], ["flecha", "Flechada"], ["torcida", "Ouvir a torcida"], ["nenem", "Embala neném"], ["peito", "Bate no peito"], ["win", "Braços para o alto"], ["fist", "Punho fechado"]];
export const clipeDe = (id) => (id === "win" || id === "fist" ? id : "cel_" + id), festaOk = (id) => FESTAS.some((f) => f[0] === id);
const soma = (t) => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); return (h ^ (h >>> 13)) >>> 0; };
// Envolve a partida. o.cels: { id do atleta: comemoração }; o.cel: a de quem joga sozinho; pessoas[i].cel: a de cada pessoa
export const comFesta = (Base) => class extends Base {
  constructor(...a) { super(...a); this.festeja = null; const o = this.o, L = this.guardado, D = (this.minhas = new Map()), poe = (p, x) => { if (p && festaOk(x)) D.set(p.id || p.name, x); }; if (L) L.forEach((g, i) => poe(g.human, o.pessoas?.[i]?.cel)); else poe(this.human, o.cel); }
  festaDe(p) { const x = this.o.cels?.[p.id] || this.minhas.get(p.id || p.name); return clipeDe(festaOk(x) ? x : FESTAS[soma(p.id || p.name) % FESTAS.length][0]); }
  gente(p) { return this.guardado ? this.guardado.some((g) => g.human === p) : this.human === p; }
  point_(T, why) {
    const antes = this.state; super.point_(T, why); if (antes === "dead" || this.state !== "dead") return; this.festeja = null; const w = this.lastBy; if (!w || w.T.i !== T || !w.mood) return;
    const eu = this.gente(w), t = this.teams[T].score; if (!eu && (soma(w.name) + t) % 3) return; const n = this.festaDe(w), c = this.clips[n]; if (!c) return;
    w.mood = n; w.moodT = 0.3; this.wait = Math.max(this.wait, c.duration + 0.75); this.festeja = { p: w, eu, fim: this.t + c.duration + 0.4, de: this.t + 0.3 };
  }
  // vira as costas para a rede e comemora de frente para a torcida e para a câmera
  step(dt) { const r = super.step(dt), f = this.festeja; if (f && this.state === "dead" && this.t >= f.de - 0.12 && this.t < f.fim) f.p.yaw = f.p.T.s > 0 ? Math.PI : 0; return r; }
  newRally(...a) { this.festeja = null; return super.newRally(...a); }
};
