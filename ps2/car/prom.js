// Promessa que resolve na hora: o laço do jogo nunca volta ao motor, então as de verdade nunca andariam
export class Prom {
  constructor(f) { this.s = 0; this.q = []; const fim = (s) => (v) => { if (this.s || this.t) return; if (s === 1 && v && typeof v.then === "function") { this.t = true; v.then((x) => { this.t = false; fim(1)(x); }, (e) => { this.t = false; fim(2)(e); }); return; } this.s = s; this.v = v; const q = this.q; this.q = []; for (const g of q) g(); }; try { f(fim(1), fim(2)); } catch (e) { if (globalThis.PS2erro) globalThis.PS2erro(e); fim(2)(e); } }
  then(a, b) { return new Prom((ok, no) => { const r = () => { const g = this.s === 1 ? a : b; if (!g) { (this.s === 1 ? ok : no)(this.v); return; } try { ok(g(this.v)); } catch (e) { if (globalThis.PS2erro) globalThis.PS2erro(e); no(e); } }; if (this.s) r(); else this.q.push(r); }); }
  catch(b) { return this.then(undefined, b); }
  static resolve(v) { return new Prom((ok) => ok(v)); } static reject(v) { return new Prom((_, no) => no(v)); }
}
