// Sorteio com semente. O estado são 4 inteiros, guardados no save: mesmo save e mesmas escolhas dão o mesmo mundo.
export class Rng {
  constructor(seed = 1) { if (Array.isArray(seed)) this.s = seed.map((x) => x >>> 0); else { let h = hash(String(seed)); this.s = [0, 1, 2, 3].map(() => (h = mix(h + 0x9e3779b9))); for (let i = 0; i < 12; i++) this.next(); } }
  next() { const s = this.s, t = (((s[0] + s[1]) | 0) + s[3]) | 0; s[3] = (s[3] + 1) >>> 0; s[0] = (s[1] ^ (s[1] >>> 9)) >>> 0; s[1] = (s[2] + (s[2] << 3)) >>> 0; s[2] = (((s[2] << 21) | (s[2] >>> 11)) + t) >>> 0; return (t >>> 0) / 4294967296; }   // sfc32
  int(a, b) { return a + Math.floor(this.next() * (b - a + 1)); }        // a e b incluídos
  range(a, b) { return a + this.next() * (b - a); }
  gauss(m = 0, d = 1) { return m + d * Math.sqrt(-2 * Math.log(1 - this.next())) * Math.cos(2 * Math.PI * this.next()); }
  chance(p) { return this.next() < p; }
  pick(l) { return l[Math.floor(this.next() * l.length)]; }
  weighted(l, w) { let t = 0; for (const x of l) t += w(x); let r = this.next() * t; for (const x of l) if ((r -= w(x)) < 0) return x; return l[l.length - 1]; }
  shuffle(l) { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  // gerador separado para um assunto (uma partida, um clube): usar mais ou menos números nele não muda o resto do mundo
  fork(nome) { return new Rng(`${this.s.join(".")}/${nome}`); }
  state() { return [...this.s]; }
}
export function hash(t) { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193); return h >>> 0; }
const mix = (x) => { x = Math.imul(x ^ (x >>> 16), 0x21f0aaad); x = Math.imul(x ^ (x >>> 15), 0x735a2d97); return (x ^ (x >>> 15)) >>> 0; };
