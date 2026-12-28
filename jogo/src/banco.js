// Banco de reservas: pedido de tempo, trocas, atleta improvisado, formação, estratégia e lesão. Só regras; a imagem fica em ui/banco.js.
// Vale para o jogo rápido, a escola, a base e o profissional. Regras Oficiais 2025-2028:
//   dois tempos de 30 segundos e seis trocas por set; quem saiu volta uma vez, no lugar de quem o substituiu; a ordem do rodízio só muda de um set para o outro;
//   com alguém machucado o rali para e é repetido, e se não houver troca possível a substituição é excepcional.
// Como o resto do motor, só depende do sorteio da partida e do que foi apertado: dá o mesmo resultado em todos os aparelhos.
import { FICHA, FORMATIONS, TROCAS, TEMPOS } from "./match.js"; import { VAGAS, PELES, CABELOS, nivelDoTime } from "./career/teams.js"; import { sorteiaAttrs, sorteiaAltura, corpo } from "./career/attributes.js"; import { ESTILOS } from "./career/state.js"; import { NOMES } from "./career/data/names.js"; import { Rng } from "./career/rng.js";
export const DESCANSO = 30, CURTO = 9, TROCA = 2.8, SOCORRO = 8.4, LEVANTA = 4.2;   // segundos de cada parada
export const LADO = 7.2, FUNDO_B = 5.4;   // onde o time se reúne: ao lado da quadra, na frente do banco
export const SEM_LIB = ["6x6", "3x3", "6x0"];
export const PLANOS = {
  saque: ["Saque", [["normal", "Normal", "Cada um saca do seu jeito."], ["forte", "Forçado", "Mais aces e mais erros."], ["seguro", "Seguro", "Quase não erra, mas o passe deles sai melhor."], ["fraco", "No pior passe", "Todos sacam em quem recebe pior."]]],
  ataque: ["Ataque", [["variado", "Variado", "O levantador escolhe."], ["pontas", "Pelas pontas", "Bola na entrada e na saída da rede."], ["meio", "Pelo meio", "Bola rápida com os centrais. Precisa de bom passe."], ["fundo", "Pelo fundo", "Pipe e ataque da saída, de trás da linha dos 3 metros."]]],
  bloqueio: ["Bloqueio", [["ler", "Esperar a bola", "Bom contra tudo, ótimo contra nada."], ["pontas", "Fechar as pontas", "Chega antes nas pontas e atrasa no meio."], ["meio", "Fechar o meio", "Chega antes no meio e no fundo e atrasa nas pontas."]]],
};
const RES = ["setter", "outside", "middle", "opposite", "libero"], zona = (t) => (/^pipe|^right$/.test(t) ? "fundo" : /quick|china|shootM/.test(t) ? "meio" : "pontas");
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// time sem banco ganha cinco reservas, sempre os mesmos para o mesmo time. Não ficam no save
export function comReservas(T, i = 0) {
  T.players.forEach((p, k) => { p.id ??= `t${i}-${k}`; }); if (T.banco) return T;
  const r = new Rng(`banco/${T.id || T.name}`), nums = new Set(T.players.map((p) => p.number)), nomes = new Set(T.players.map((p) => p.name)), at = T.players.every((p) => p.attrs), nivel = at ? nivelDoTime(T) - 5 : 0; let n = 13;
  T.banco = RES.map((role, k) => { while (nums.has(n)) n++; nums.add(n); let name; do name = r.pick(NOMES); while (nomes.has(name)); nomes.add(name); const b = T.players[VAGAS.indexOf(role)];
    return { id: `${T.id || "t" + i}-r${k}`, name, number: n, lefty: r.chance(0.12), ...(at ? corpo(sorteiaAltura(r, role), r.range(0.95, 1.05)) : { h: (b.h || 1) * r.range(0.985, 1.015), w: (b.w || 1) * r.range(0.97, 1.03) }), skin: r.pick(PELES), hair: r.pick(CABELOS), hairStyle: r.pick(ESTILOS), ...(at && { attrs: sorteiaAttrs(r, role, clamp(nivel + r.gauss(0, 2), 5, 90)) }) }; });
  return T;
}
const feitas = new Map();
export function comBanco(Base) {
  if (feitas.has(Base)) return feitas.get(Base);
  class ComBanco extends Base {
    // o.ouve: chance de o técnico aceitar uma sugestão (carreira). Sem ela, quem joga manda no time.  o.riscoEu: chance de o atleta da carreira se machucar nesta partida
    constructor(clips, o) {
      super(clips, { ...o, tecnico: true }); this.pausa = null; this.ligado = true;
      for (const T of this.teams) { T.fila = []; T.plano = { saque: "normal", ataque: "variado", bloqueio: "ler" }; T.baixas = []; T.fez = { pontas: 0, meio: 0, fundo: 0 }; T.trocar = []; T.recusou = {}; T.proxForma = null; for (const p of [...T.players, ...T.banco]) p.nat = p.base; } if (o.plano) Object.assign(this.teams[0].plano, o.plano);
    }
    gente_() { return this.guardado ? this.guardado.filter((g) => g.human && g.input).map((g) => [g.human, g.input]) : this.input && (this.human || (this.o.mode === "team" && this.ctl) || (this.o.noBanco && this.teams[0].players[0])) ? [[this.human || this.ctl || this.teams[0].players[0], this.input]] : []; }
    // times em que uma pessoa manda (ou sugere)
    temMando(T) { if (this.o.auto) return false; if (this.o.comanda) return T.i === 0; if (this.guardado) return this.guardado.some((g) => g.human?.T === T); return T.i === 0 && (this.o.mode === "team" || (this.o.mode === "player" && !this.o.noBanco)); }
    manda(T) { return this.temMando(T) && this.o.ouve == null; }
    acabouSet() { const [a, b] = this.teams, n = this.need(); return this.state === "over" || (Math.max(a.score, b.score) >= n && Math.abs(a.score - b.score) >= 2); }
    // a bola está parada e ninguém mais está usando a parada
    livre() { const A = this._arb; if (this.pausa || this.t === 0 || (A && (A.fase || A.fila.length || A.lance?.ia != null))) return false; return this.state === "dead" ? !this.acabouSet() : this.state === "serve" && !this.server?.act?.serve; }
    // volta ao "fim do rali" sem dar ponto a ninguém: o mesmo time saca de novo
    refaz() { this.state = "dead"; this.nextServe = this.serving; this.rotate = false; this.wait = 1; this.ball.hold = null; if (!this.ball.shot) { const b = this.ball, x = clamp(b.x, -8, 8); b.shot = { p: [x, 0.105, b.z], v: [0, 0, 0], g: 0, t0: this.t, tf: 1e9, kind: "bounce", by: null, tn: null, speed: 0, side: b.z >= 0 ? 0 : 1, land: [x, 0.105, b.z], mid: [x, 0.105, b.z] }; } for (const p of this.players) { p.mood = p.buf = null; if (!p.act?.base) p.act = null; } for (const X of this.teams) X.next = X.attack = X.planSet = null; if (this._arb) this._arb.lance = null; }
    abre(P) { if (this.state !== "dead") this.refaz(); this.pausa = { t: 0, ...P }; this.wait = 1.4; if (this._arb) this._arb.lance = null; for (const p of this.players) p.mood = null; this.emit("pausa", { ...this.pausa, fase: "abre" }); }
    fecha() { const P = this.pausa; if (!P) return; this.pausa = null; for (const p of this.players) p.caido = p.manco = false; this.wait = Math.max(0.35, Math.min(this.wait, 0.5)); this.emit("pausa", { ...P, fase: "fecha" }); }

    // ---------------------------------------------------------------- pedido de tempo
    tempo(T) {
      if (!T.tempos || !(this.state === "dead" || this.state === "serve") || this.pausa || this._arb?.fase || this.acabouSet()) return false;
      if (this.state === "serve") this.refaz(); if (!super.tempo(T)) return false; this.abre({ tipo: "tempo", T, dura: this.temMando(T) ? DESCANSO : CURTO }); if (!this.manda(T)) this.pensa(T); return true;
    }
    point_(T, why) { const V = this.teams.map((X) => X.tempos); this.teams.forEach((X) => { if (this.manda(X)) X.tempos = 0; }); const S = this.ball.shot, z = this._aposta?.team === T ? zona(this._aposta.type) : null; if (this.state !== "dead" && S?.kind === "spike" && S.by.T.i === T && z) this.teams[T].fez[z]++; super.point_(T, why); this.teams.forEach((X, i) => { if (this.manda(X)) X.tempos = V[i]; }); this.decidiu = false; }

    // ---------------------------------------------------------------- trocas
    nomeDe(p) { return `${p.num} ${p.name}`; }
    baixa(T, id) { return T.baixas.includes(id); }
    // a troca muda quem está na vaga; a vaga continua a mesma. Quem entra fora da sua posição joga improvisado
    podeTrocar(T, p, q) { if (q?.base === "troca") return !this.baixa(T, q.id) && super.podeTrocar(T, p, q); if (!q || this.baixa(T, q.id) || p.base === "libero" || q.nat === "libero" || this.eHumOutro(p)) return false; const b = q.base; q.base = p.base; try { return super.podeTrocar(T, p, q); } finally { q.base = b; } }
    // na carreira em grupo, ninguém tira o atleta de outra pessoa
    eHumOutro(p) { return !!this.guardado && this.o.ouve != null && this.guardado.some((g) => g.human === p); }
    troca(T, p, q) {
      const b = q.base, lib = p.base === "troca" || q.base === "troca"; if (!lib) q.base = p.base; const dono = this.guardado?.filter((g) => g.human === p) || [], era = !this.guardado && this.human === p && p.id !== "eu", ok = super.troca(T, p, q); if (!ok) { q.base = b; return false; }
      if (!lib) q.base = q.nat || b; if (this.o.ouve == null) for (const g of dono) g.human = g.ctl = p; else if (era) this.human = this.ctl = p; if (q.id === "eu" && !this.guardado) { this.o.noBanco = true; this.entrei = false; this.o.entra = this.teams[0].score + this.teams[1].score + (this.soma || 0) + 6; }
      p.buf = null; return true;
    }
    tec(p, n) { return super.tec(p, n) * (p.nat && p.nat !== p.base ? (p.attrs ? 0.94 : 0.8) : 1); }
    sk(p, n) { return super.sk(p, n) * (!p.attrs && p.nat && p.nat !== p.base ? 0.8 : 1); }
    // quem entra se p tiver de sair: primeiro da posição, depois quem se vira melhor nela
    reservaPara(T, p) { const L = T.banco.filter((q) => q.id !== "eu" && !this.baixa(T, q.id) && !this._arb?.fora.some((f) => f.time === T.i && f.num === q.num)); if (p.base === "libero") return L.find((q) => q.nat === "libero") || null; const ok = L.filter((q) => q.nat !== "libero" && this.podeTrocar(T, p, q)); return ok.find((q) => q.nat === p.base) || ok[0] || null; }
    // muda duas pessoas de lugar no rodízio: só no começo de um set
    inverte(T, a, b) { const p = T.players[a], q = T.players[b]; if (!p || !q || p === q || p.base === "libero" || q.base === "libero") return; for (const k of FICHA) [p[k], q[k]] = [q[k], p[k]]; const vira = (h) => (h === p ? q : h === q ? p : h); if (this.guardado) for (const g of this.guardado) g.human = g.ctl = vira(g.human) || null; else if (this.human) this.human = this.ctl = vira(this.human); T.cap = vira(T.cap); this.emit("refaz", { L: [p, q] }); }

    // ---------------------------------------------------------------- ordens da prancheta
    ordem(p, O) {
      const T = p.T, [k, a, b] = O; if (k === "volta") { const P = this.pausa; if (P?.tipo === "tempo" && P.t > 1 && (P.T === T || !this.temMando(P.T))) P.dura = Math.min(P.dura, P.t); return; }
      if (!this.temMando(T)) return; let txt = "", faz = null;
      if (k === "tempo") { if (T.tempos && !T.fila.some((f) => f[0] === "tempo")) { txt = "pedir tempo"; faz = () => T.fila.push(["tempo"]); } }
      else if (k === "troca") { const x = T.players[a], q = T.banco.find((z) => z.id === b); if (x && q && !T.trocar.some((t) => t[0] === x || t[1] === q)) { const est = this.state; this.state = "dead"; const pode = this.podeTrocar(T, x, q); this.state = est; if (pode) { txt = `trocar ${x.name} por ${q.name}`; faz = () => T.trocar.push([x, q]); } } }
      else if (k === "desfaz") { T.trocar = T.trocar.filter((t) => t[0].k !== a); return; }
      else if (k === "forma") { const lib = SEM_LIB.includes(a) && (this.guardado ? this.guardado.some((g) => g.human?.T === T && g.human.base === "libero") : this.human?.T === T && this.human.base === "libero"); if (Object.hasOwn(FORMATIONS, a) && a !== (T.proxForma || T.form)) { if (lib) { this.emit("ordem", { T, ok: false, txt: `No ${FORMATIONS[a]} não há líbero, e você é o líbero` }); return; } txt = `jogar no ${FORMATIONS[a]}`; faz = () => { T.proxForma = a; }; } }
      else if (k === "plano") { const L = Object.hasOwn(PLANOS, a) && PLANOS[a][1].find((x) => x[0] === b); if (L && T.plano[a] !== b) { txt = `${PLANOS[a][0].toLowerCase()} ${L[1].toLowerCase()}`; faz = () => { T.plano[a] = b; }; } }
      else if (k === "inverte") { if (this.o.sets > 1 && a !== b && T.players[a] && T.players[b] && T.players[a].base !== "libero" && T.players[b].base !== "libero") { txt = `inverter ${T.players[a].name} e ${T.players[b].name} no próximo set`; faz = () => { T.vira = [a, b]; }; } }
      if (!faz) return;
      if (this.o.ouve != null) { const c = k === "plano" ? k + a : k; if (T.recusou[c] === this.setNo || this.rnd() >= this.o.ouve) { T.recusou[c] = this.setNo; this.emit("ordem", { T, ok: false, txt: `O técnico não quis ${txt}` }); return; } }
      faz(); this.emit("ordem", { T, ok: true, txt: this.o.ouve != null ? `O técnico topou ${txt}` : k === "tempo" && !this.livre() ? "Tempo pedido. Vale no fim do rali" : txt[0].toUpperCase() + txt.slice(1) });
    }
    // o técnico do computador: muda o plano pelo que está acontecendo
    pensa(T) {
      const O = this.teams[1 - T.i], n = O.fez.pontas + O.fez.meio + O.fez.fundo, m = O.fez.meio + O.fez.fundo; if (n >= 5) T.plano.bloqueio = m > n * 0.6 ? "meio" : m < n * 0.35 ? "pontas" : "ler";
      const L = ["variado", "pontas", "meio", "fundo"], r = this.rnd(); if (T.score < O.score) T.plano.ataque = O.plano.bloqueio === "pontas" ? "meio" : O.plano.bloqueio === "meio" ? "pontas" : L[Math.floor(r * 4)]; T.plano.saque = T.score < O.score - 3 ? "forte" : T.score > O.score + 4 ? "seguro" : this.rnd() < 0.4 ? "fraco" : "normal";
    }
    tecnicos() {}   // era chamado no começo do rali; agora a decisão sai com a bola parada, para a troca aparecer
    cuida() {
      if (this.decidiu) return; this.decidiu = true; const pts = this.teams[0].score + this.teams[1].score + (this.soma || 0);
      for (const T of this.teams) {
        if (T.i === 0 && !this.guardado && this.o.entra != null && this.entrei !== true && pts >= this.o.entra) { const q = T.banco.find((x) => x.id === "eu"); if (q) { const L = T.players.filter((x) => x.base === q.nat).concat(T.players.filter((x) => x.base !== q.nat)).filter((x) => (q.nat === "libero") === (x.base === "libero")).sort((x, y) => (y.base === q.nat) - (x.base === q.nat) || this.valor(x) - this.valor(y)); const s = T.subs; if (!T.subs) T.subs = 1; for (const p of L) if (q.nat === "libero" ? this.trocaLibero(T, p, q) : this.podeTrocar(T, p, q) && (T.trocar.push([p, q]), true)) break; if (!T.trocar.length) T.subs = s; } }
        if (this.manda(T)) continue; if (this.rnd() < 0.05) this.pensa(T);
        if (T.subs > 1) for (const p of T.players) { if (this.isHuman(p) || p.id === "eu" || p.base === "libero" || T.trocar.length) continue; const q = T.banco.find((x) => x.nat === p.base && x.id !== "eu" && this.podeTrocar(T, p, x)); if (!q) continue; const mal = p.box.atkErr + p.box.srvErr + p.box.recErr - p.box.pts * 0.6; if ((p.gas < 0.42 && q.gas > p.gas + 0.3 && this.rnd() < 0.5) || (mal >= 4 && this.rnd() < 0.25)) T.trocar.push([p, q]); }
      }
    }

    // ---------------------------------------------------------------- estratégia em quadra
    pickServe(p) { const n = super.pickServe(p), s = p.T.plano?.saque; return s === "forte" ? (this.rnd() < 0.75 ? 4 : 3) : s === "seguro" ? (n === 4 || n === 0 ? 2 : n) : n; }
    forcou(p, a, v) { const s = p.T.plano?.saque, f = super.forcou(p, a, a?.serve ? (s === "forte" ? v * 3 : s === "seguro" ? 0 : v) : v); return f; }
    shoot(p, q, T, o = {}) {
      if (o.kind === "serve" && !this.isHuman(o.by) && o.by.T.plano) { const s = o.by.T.plano.saque; if (s === "seguro") q[2] = clamp(Math.abs(q[2]), 3.5, 8.2) * Math.sign(q[2] || 1), q[0] = clamp(q[0], -3.9, 3.9);
        else if (s === "fraco") { const O = this.teams[1 - o.by.T.i], R = this.court(O).filter((x) => !x.front && x.role !== "setter" && x.base !== "libero").concat(this.court(O).filter((x) => x.front && x.role === "outside")).sort((x, y) => this.tec(x, "recepcao") - this.tec(y, "recepcao"))[0]; if (R) { q[0] += (R.x - q[0]) * 0.6; q[2] += (R.z - q[2]) * 0.45; } } }
      return super.shoot(p, q, T, o);
    }
    pickSet(T, S, by) { const quer = T.plano?.ataque; let k = super.pickSet(T, S, by); if (!quer || quer === "variado" || this.called(T, by)) return k; for (let i = 0; i < 3 && zona(k.type) !== quer; i++) k = super.pickSet(T, S, by); return k; }
    // o bloqueio que apostou certo sai antes; o que apostou errado chega atrasado
    aposta() { const A = this.attackT; if (!A || A === this._aposta) return; this._aposta = A; const b = this.teams[1 - A.team].plano.bloqueio; if (b === "ler") return; const z = zona(A.type) === "pontas" ? "pontas" : "meio"; A.seen += b === z ? -0.12 : 0.14; }

    // ---------------------------------------------------------------- lesão
    begin(p, name, o) {
      const a = super.begin(p, name, o); if (this.o.lesoes === false || this.machucou || this.dor || !/^(spike|block|dive|dig_roll|serve_jump)/.test(name) || p.nat === "libero" && !this.reservaPara(p.T, p)) return a;
      const par = this.o.points * 1.7 * (this.o.sets * 0.8 + 0.2), eu = p.id === "eu" && !this.guardado, q = eu ? (this.o.riscoEu || 0) / par : this.isHuman(p) ? 0 : (0.3 / (par * 7)) * (1 + 2 * (1 - p.gas));
      if (this.rnd() < q) this.dor = { p, t: this.t + a.c.duration * 0.8 }; return a;
    }
    machuca(p) {
      const T = p.T, q = this.reservaPara(T, p); this.dor = null; if (!p.on || (!q && p.id !== "eu") || this.acabouSet()) return; const vale = this.state === "rally"; this.machucou = p.id; if (vale) this.refaz(); p.act = p.buf = null;
      this.abre({ tipo: "lesao", T, p, q, dura: SOCORRO, repete: vale, x: p.x, z: p.z, id: p.id, quem: this.nomeDe(p), eu: p.id === "eu" }); p.caido = true;
    }
    tiraMachucado(P) {
      const { T, p } = P, id = p.id; let q = P.q && !T.players.includes(P.q) ? P.q : this.reservaPara(T, p); if (!q) return; T.trocar = T.trocar.filter((t) => t[0] !== p && t[1] !== q); const era = this.guardado ? [] : [this.human === p]; void era;
      if (p.base === "libero") this.trocaLibero(T, p, q); else { const s = T.subs; if (!s) T.subs = 1; const ok = this.troca(T, p, q); if (!s) T.subs = 0; if (!ok) return; } T.baixas.push(id); if (id === "eu") { this.o.entra = null; this.castigo = "lesao"; this.emit("castigo", { total: true, lesao: true }); this.castigo = "lesao"; }
      p.x = Math.sign(P.x || 1) * 5.6; p.z = T.s * 2;
    }

    // ---------------------------------------------------------------- andamento
    fazTrocas() {   // todas as trocas pedidas, dos dois times, na mesma parada
      const L = []; for (const T of this.teams) { const F = T.trocar; T.trocar = []; for (const [p, q] of F) { const x = p.x, z = p.z, fora = { num: p.num, name: p.name, id: p.id, on: p.on, base: p.base }; if (!T.subs && q.id === "eu") T.subs = 1; if (!this.troca(T, p, q)) continue; L.push({ T, p, fora, entra: { num: p.num, name: p.name }, x, z, vaga: L.filter((y) => y.T === T).length, improv: p.nat !== p.base }); } }
      if (!L.length) return; this.abre({ tipo: "troca", T: L[0].T, L, dura: TROCA }); for (const y of L) { y.p.x = 5.5; y.p.z = y.T.s * (1.5 + y.vaga * 0.7); y.p.vx = y.p.vz = 0; }
    }
    // onde cada um fica durante a parada
    lugar(p) {
      const P = this.pausa, s = p.T.s; if (P.tipo === "tempo") { const i = this.court(p.T).indexOf(p), a = (i / 6) * Math.PI * 1.35 + (s > 0 ? 0.35 : 0.35) - Math.PI * 0.675 + Math.PI; return { x: LADO + 0.5 + Math.cos(a) * 1.25, z: s * FUNDO_B + Math.sin(a) * 1.25, run: false }; }
      if (P.tipo === "lesao") { if (p === P.p) { if (P.t < LEVANTA) return null; const alvo = { x: LADO + 0.6, z: s * 4 }, d = dist(p, alvo) || 1, l = Math.min(0.16, d); return { x: p.x + ((alvo.x - p.x) / d) * l, z: p.z + ((alvo.z - p.z) / d) * l }; } if (p.T === P.T) { const L = this.court(p.T).filter((x) => x !== P.p), a = 1.05 + L.indexOf(p) * 0.72; return { x: clamp(P.x + Math.sin(a) * 2, -5.5, 5.5), z: s * Math.max(0.6, s * P.z + Math.cos(a) * 1.9) }; } return { x: p.pos * 0.9 - 2.2, z: s * 3.4 }; }
      const y = P.L.find((v) => v.p === p); if (y) { if (P.t < 0.55) return { x: 5.5, z: p.z }; const h = this.home(p, p.T.phase); return { x: h.x, z: h.z }; } return null;
    }
    movePlayer(p, dt) {
      const P = this.pausa; if (!P) return super.movePlayer(p, dt); if (p.caido) { const c = this.clip(p, "dig_foot"); if (p.clip !== "dig_foot") { p.clip = "dig_foot"; p.seq++; } p.ct = c.duration * 0.5; p.vx = p.vz = 0; return; }
      const L = this.lugar(p); p.tgt = L; if (L && !p.act?.base) p.act = null; super.movePlayer(p, dt); if (Math.hypot(p.vx, p.vz) < 0.4) { const [x, z] = P.tipo === "tempo" ? [LADO + 0.9, p.T.s * FUNDO_B] : P.tipo === "lesao" ? [P.p.x, P.p.z] : [5.5, p.T.s * 2]; if (P.tipo !== "lesao" || p !== P.p) { const f = this.faceYaw(p, x, z); let d = (f - p.yaw) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; p.yaw += d * (1 - Math.exp(-dt * 6)); } }
    }
    separate(dt) { const P = this.pausa; if (P && P.tipo !== "tempo") return; super.separate(dt); }
    newRally(first) {
      if (this.ligado) { this.dor = null; this.decidiu = false; for (const T of this.teams) { if (T.proxForma) { T.form = T.proxForma; T.proxForma = null; } T.fila = T.fila.filter((f) => f[0] !== "tempo" || T.tempos); } }
      super.newRally(first); if (this.ligado && first && this.t > 0) for (const T of this.teams) { T.recusou = {}; T.trocar = []; if (T.vira) { this.inverte(T, ...T.vira); T.vira = null; } if (!this.manda(T)) this.pensa(T); }
    }
    step(dt) {
      if (this.state !== "over") {
        const G = this.gente_(); for (const [p, I] of G) if (I.ordem) { const O = I.ordem; I.ordem = null; this.ordem(p, O); }
        const P = this.pausa;
        if (P) {
          P.t += dt; this.wait = 1.4 + dt; for (const [, I] of G) { I.mx = I.mz = 0; I.press = {}; }
          if (P.tipo === "lesao") { if (P.p.caido && P.t >= LEVANTA) { P.p.caido = false; P.p.manco = true; } if (!P.trocou && P.t >= P.dura - 0.9) { P.trocou = true; this.tiraMachucado(P); } }
          if (P.t >= P.dura) this.fecha();
        } else {
          this.aposta(); if (this.dor && this.t >= this.dor.t && (this.state === "rally" || this.state === "dead") && !this._arb?.fase) { if (this.state === "rally" || this.livre()) this.machuca(this.dor.p); }
          if (!this.pausa && this.livre()) { if (this.state === "dead" && this.wait < 0.7) this.cuida(); const D = this._arb?.lance, espera = this.state === "dead" && D?.duvida && !D.feito && this.wait > 0.7, T = this.teams.find((X) => X.fila.length && !(espera && D.chamou === X.i)); if (T) { T.fila.shift(); this.tempo(T); } else if (this.teams.some((X) => X.trocar.length) && (this.state === "serve" || this.wait < 0.6)) this.fazTrocas(); }
        }
      }
      super.step(dt);
    }
    fotoBanco() { return this.teams.map((T) => ({ f: T.form, pl: { ...T.plano }, b: [...T.baixas], z: { ...T.fez } })); }
    poeBanco(L) { this.pausa = null; this.dor = null; if (Array.isArray(L)) L.forEach((x, i) => { const T = this.teams[i]; if (Object.hasOwn(FORMATIONS, x.f)) T.form = x.f; Object.assign(T.plano, x.pl); T.baixas = [...x.b]; Object.assign(T.fez, x.z); T.trocar = []; T.fila = []; }); }
  }
  feitas.set(Base, ComBanco); return ComBanco;
}
