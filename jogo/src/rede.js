// Jogo em vários aparelhos: rede Wi-Fi, Bluetooth ou um servidor aberto por um dos jogadores para quem está longe.
// Todos rodam a mesma partida, passo a passo: cada aparelho manda só o que as suas pessoas apertaram, e o passo anda quando chegou o de todo mundo.
// Quem cria a sala é o aparelho 0 e repassa as mensagens aos outros. A conexão em si é da "ponte" do aplicativo (Windows ou Android): o navegador não abre uma.
export const ATRASO = 4, MAX_ATRASO = 24;   // passos (1/60 s) entre apertar e valer: dá tempo de chegar nos outros. De longe é preciso mais
// idas e voltas medidas de cada aparelho (ms) → passos: a pior viagem entre dois deles, a folga para o que oscila e mais um passo
export const atrasoPara = (L) => { const P = L.map((x) => { const o = [...x].sort((a, b) => a - b), n = o.length; return n ? { m: o[n >> 1] / 2, f: (o[Math.floor((n - 1) * 0.9)] - o[n >> 1]) / 2 } : { m: 0, f: 0 }; }).sort((a, b) => b.m + b.f - a.m - a.f), [a, b] = P; if (!a) return ATRASO; const ms = a.m + a.f + (b ? b.m + b.f : 0); return Math.max(ATRASO, Math.min(MAX_ATRASO, Math.ceil(ms / (1000 / 60)) + 1)); };

// ---------------------------------------------------------------- o que a pessoa apertou, em poucas letras
const TECLAS = ["jump", "receive", "set", "dive", "call", "ritual", "swap", "desafia", "reclama", "d1", "d2", "d3"], r3 = (x) => Math.round((+x || 0) * 1000) / 1000, num = (x, a, b) => (Number.isFinite(+x) ? Math.max(a, Math.min(b, +x)) : 0);
export const embala = (I) => [r3(I.mx), r3(I.mz), r3(I.aimYaw), r3(I.aimPitch), (I.run ? 1 : 0) | (I.segura ? 2 : 0) | (I.forca ? 4 : 0) | (I.auto ? 8 : 0), TECLAS.reduce((a, k, i) => a | (I.press?.[k] ? 1 << i : 0), 0), Math.sign(I.wheel || 0), r3(I.lHeld), I.golpe || 0, I.ordem || 0];
export const abre = (v) => { v = Array.isArray(v) ? v : []; const press = {}; TECLAS.forEach((k, i) => { if (v[5] & (1 << i)) press[k] = true; }); return { mx: num(v[0], -1.5, 1.5), mz: num(v[1], -1.5, 1.5), aimYaw: num(v[2], -4, 4), aimPitch: num(v[3], -1, 1), run: !!(v[4] & 1), segura: !!(v[4] & 2), forca: !!(v[4] & 4), auto: !!(v[4] & 8), press, wheel: num(v[6], -1, 1), lHeld: num(v[7], 0, 60), golpe: typeof v[8] === "string" ? v[8] : null, ordem: Array.isArray(v[9]) && v[9].length < 5 && v[9].every((x) => Number.isInteger(x) || (typeof x === "string" && x.length < 41)) ? v[9] : null }; };
const NADA = [0, 0, 0, -0.14, 0, 0, 0, 0, 0];

// ---------------------------------------------------------------- passos
// donos[i] = aparelho da pessoa i; eu = este aparelho; manda(msg) entrega a todos
export class Passos {
  constructor(donos, eu, manda, atraso = ATRASO) { atraso = Math.max(ATRASO, Math.min(MAX_ATRASO, atraso | 0)); this.atraso = atraso; this.donos = donos; this.eu = eu; this.manda = manda; this.n = 0; this.cx = new Map(); this.fora = new Map(); this.meus = donos.flatMap((d, i) => (d === eu ? [i] : [])); this.pares = [...new Set(donos)]; this.ultimo = new Map(this.pares.map((d) => [d, atraso - 1])); for (let n = 0; n < atraso; n++) this.cx.set(n, new Map(this.pares.map((d) => [d, null]))); }
  guarda(d, n, L) { if (n < this.n || !this.pares.includes(d)) return; let c = this.cx.get(n); if (!c) this.cx.set(n, (c = new Map())); c.set(d, L); this.ultimo.set(d, Math.max(this.ultimo.get(d), n)); }
  // o que este aparelho apertou agora, para valer daqui a "atraso" passos. Se o atraso cresceu no meio da partida, os passos do vão repetem a direção sem repetir o botão
  aperta(L) { if (!this.meus.length) return; const n = this.n + this.atraso; for (let q = this.ultimo.get(this.eu) + 1; q <= n; q++) { const V = q === n ? L : L.map((v) => v.map((x, i) => (i === 5 || i === 6 || i === 8 || i === 9 ? 0 : x))); this.guarda(this.eu, q, V); this.manda({ k: "i", d: this.eu, n: q, L: V }); } }
  cresce(a) { this.atraso = Math.max(this.atraso, Math.min(MAX_ATRASO, a | 0)); }
  chega(m) { this.guarda(m.d, m.n | 0, m.L); }
  falta() { const c = this.cx.get(this.n); return this.pares.filter((d) => !c?.has(d) && !(this.fora.get(d) <= this.n)); }
  // aparelho que caiu: a partir do passo n a máquina joga por ele
  sai(d, n) { this.fora.set(d, n); }
  // entradas do passo da vez, uma por pessoa; null = a pessoa saiu
  pega() { if (this.falta().length) return null; const c = this.cx.get(this.n) || new Map(), quem = {}; const out = this.donos.map((d) => { if (this.fora.get(d) <= this.n) return null; const j = (quem[d] = (quem[d] ?? -1) + 1), L = c.get(d); return abre(L?.[j] || NADA); }); this.cx.delete(this.n); this.n++; return out; }
}
// soma para conferir se os aparelhos continuam na mesma partida
export const confere = (M) => { let h = 7; const p = (x) => { h = (Math.imul(h, 31) + Math.round(x * 100)) | 0; }; for (const q of M.players) { p(q.x); p(q.z); p(q.act ? 1 : 0); } p(M.ball.x); p(M.ball.y); p(M.ball.z); for (const T of M.teams) p(T.score); return h; };

// ---------------------------------------------------------------- ponte do aplicativo
let ouvinte = null; const nativa = () => window.ponteVolei || (window.PonteAndroid && { manda: (o) => window.PonteAndroid.manda(JSON.stringify(o)), tipos: JSON.parse(window.PonteAndroid.tipos()), nome: window.PonteAndroid.nome() });
if (typeof window !== "undefined") { window.__ponte = (e) => ouvinte?.(e); window.ponteVolei?.ouve((e) => ouvinte?.(e)); }
export const tipos = () => nativa()?.tipos || [], apelido = () => nativa()?.nome || "";

// ---------------------------------------------------------------- sala
// avisos: achou({alvo, nome}), entrou(id, nome), saiu(id, nome), msg(de, m), erro(texto), pronta({ip})
export class Sala {
  constructor(tipo, nome, avisos) { this.tipo = tipo; this.nome = nome.slice(0, 18) || "Jogador"; this.a = avisos; this.eu = 0; this.dona = false; this.gente = new Map(); this.aberta = true; this.senha = ""; this.porta = 0; this.voltas = new Map(); this.visto = new Map(); this.p = nativa(); ouvinte = (e) => this.evento(e); }
  cria() { this.dona = true; this.p.manda({ a: "criar", tipo: this.tipo, nome: this.nome, porta: this.porta }); this.bate(); }
  libera() { this.p.manda({ a: "libera", tipo: this.tipo }); }
  // uma batida por segundo mede a demora de cada um e percebe quem sumiu sem avisar
  bate() { const t0 = Date.now(); this.visto.set(0, t0); this.rel = setInterval(() => { const t = Date.now(); if (this.dona) for (const id of [...this.gente.keys()]) { if (t - (this.visto.get(id) || t) > 20000) { this.p.manda({ a: "tira", para: id }); this.perde(id); } else this.envia(id, { k: "p", t: Math.round(performance.now()) }); } else if (t - this.visto.get(0) > 20000) this.perde(0); }, 1000); }
  get atraso() { return atrasoPara([...this.gente.keys()].map((id) => this.voltas.get(id) || [])); }
  procura() { this.p.manda({ a: "procurar", tipo: this.tipo }); }
  entra(alvo) { this.p.manda({ a: "entrar", tipo: this.tipo, alvo, porta: this.porta }); }
  envia(id, m) { if (this.aberta) this.p.manda({ a: "envia", para: id, txt: JSON.stringify(m) }); }
  // para todos: a dona fala com cada um; os outros falam com a dona, que repassa
  manda(m) { if (this.dona) for (const id of this.gente.keys()) this.envia(id, m); else this.envia(0, m); }
  fecha() { if (!this.aberta) return; this.manda({ k: "tchau" }); this.aberta = false; clearInterval(this.rel); this.p.manda({ a: "fecha" }); ouvinte = null; }
  evento(e) {
    if (!this.aberta) return; if (e.e === "sala") return this.a.pronta?.(e); if (e.e === "porta") return this.a.porta?.(e); if (e.e === "achou") return this.a.achou?.(e); if (e.e === "erro") return this.a.erro?.(String(e.txt));
    if (e.e === "entrou") { if (!this.dona) { this.gente.set(0, ""); this.envia(0, { k: "oi", v: 2, nome: this.nome, senha: this.senha }); } return; }
    if (e.e === "saiu") return this.perde(e.id); if (e.e !== "msg") return;
    // o que vem de fora é só dado: nada de marca de página, e nada que não seja um objeto
    let m; try { m = JSON.parse(String(e.txt).replace(/[<>]/g, "")); } catch { return; } if (!m || typeof m !== "object") return; const de = this.dona ? e.de : 0;
    if (m.k === "oi" && this.dona) { if (m.v !== 2) return this.envia(de, { k: "nao", txt: "A versão do jogo é diferente. Atualize os dois aparelhos." }); if (this.senha && String(m.senha || "") !== this.senha) return this.envia(de, { k: "nao", txt: m.senha ? "A senha do servidor não é essa." : "Este servidor pede uma senha." }); if (this.gente.has(de)) return; if (this.gente.size >= 11) return this.envia(de, { k: "nao", txt: "A sala está cheia." }); this.visto.set(de, Date.now()); { const n = String(m.nome || "").slice(0, 16) || "Jogador " + (de + 1), tem = [this.nome, ...this.gente.values()]; let q = n, i = 2; while (tem.includes(q)) q = `${n} ${i++}`; this.gente.set(de, q); } this.envia(de, { k: "ola", id: de, nome: this.nome }); return this.a.entrou?.(de, this.gente.get(de)); }
    if (m.k === "ola" && !this.dona) { this.eu = m.id | 0; if (!this.rel) this.bate(); this.gente.set(0, String(m.nome).slice(0, 18)); return this.a.entrou?.(0, this.gente.get(0)); }
    if (m.k === "nao") { this.a.erro?.(String(m.txt)); return this.fecha(); } if (m.k === "tchau") return this.perde(de);
    this.visto.set(de, Date.now()); if (m.k === "p" && !this.dona) return this.envia(0, { k: "pp", t: m.t });
    if (this.dona) { if (!this.gente.has(de)) return; if (m.k === "pp") { const V = this.voltas.get(de) || [], x = performance.now() - m.t; if (x >= 0 && x < 5000) { V.push(x); if (V.length > 20) V.shift(); this.voltas.set(de, V); } return; } if (m.k === "i") { m.d = de; for (const id of this.gente.keys()) if (id !== de) this.envia(id, m); } } this.a.msg?.(de, m);
  }
  perde(id) { if (!this.gente.has(id)) return; const n = this.gente.get(id); this.gente.delete(id); this.voltas.delete(id); this.a.saiu?.(id, n); }
}
// ---------------------------------------------------------------- acerto: se um aparelho sair do passo, todos voltam ao começo do rali com o mesmo placar
// de cada atleta vai tudo o que é número ou texto (fôlego, giro, velocidade, ponto da animação): esquecer um campo faria os aparelhos se separarem de novo
const SIMPLES = ["number", "string", "boolean"], dele = (p) => Object.fromEntries(Object.entries(p).filter(([, x]) => x === null || SIMPLES.includes(typeof x)));
export const foto = (M) => ({ t: M.t, serving: M.serving, setNo: M.setNo, first: M.first, st: M.serveType, tempo: M.tempo0 ?? (M.lazer ? M.tempo : 0), T: M.teams.map((T) => ({ a: T.score, b: T.sets, o: T.order ? [...T.order] : null, m: T.moral, v: T.vez, c: T.subs, p: T.tempos })), g: M.players.map(dele), j: M.fotoJuiz?.(), bk: M.fotoBanco?.() });
export function poeFoto(M, f) {
  if (M.state === "over") return; M.t = f.t; M.serving = f.serving; f.T.forEach((x, i) => { const T = M.teams[i]; T.score = x.a; T.sets = x.b; if (x.o) T.order = x.o; T.moral = x.m; T.vez = x.v; if (x.c != null) { T.subs = x.c; T.tempos = x.p; } }); M.players.forEach((p, i) => { for (const [k, x] of Object.entries(f.g[i] || {})) if (Object.hasOwn(p, k) && (x === null || SIMPLES.includes(typeof x)) && (p[k] === null || typeof p[k] !== "object")) p[k] = x; });
  if (M.lazer) { M.tempo = f.tempo; M.fim0 = false; M.novo(); } else { M.setNo = f.setNo; M.poeJuiz?.(f.j); M.poeBanco?.(f.bk); M.first = f.first; M.serveType = f.st; M.ball.shot = null; M.newRally(true); }
}
// põe no motor o que cada pessoa apertou neste passo. Quem saiu vira jogador da máquina
export function entrega(M, L) { L.forEach((I, i) => { const g = M.guardado[i]; if (!I) { if (g.human) g.human = g.ctl = g.input = g.quer = null; return; } const era = g.input?.forca; g.input = I; if (era && !I.forca) M.com(i, () => { M.input = null; M.soltaForca(); M.input = I; }); }); }
