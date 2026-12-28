// Partida de vôlei: regras, bola, times e controles. Não desenha nada (dá para testar no Node com tools/sim_match.mjs).
//
// Mundo: x lateral, y altura, z ao longo da quadra; rede em z = 0. Time 0 joga em z > 0 e olha para -z; time 1 em z < 0.
// "Local" de um time: lx = para a direita de quem olha a rede, ly = distância da rede.
// A bola segue sempre uma parábola conhecida (shot), então dá para saber onde ela vai estar e encaixar a animação nela.
import { gigante, cmDe } from "./career/attributes.js";
export const TETO = 11.75;   // forro do ginásio, na altura das luminárias
const PLACA = 9.6, GRADE = 10.95;   // placas de publicidade, que o jogador salta, e a primeira fila da torcida
export const NET = 2.43, W = 4.5, L = 9, RB = 0.105;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), hyp = Math.hypot;
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const angDiff = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };

export const SERVES = [
  { clip: "serve_under", name: "Por baixo", T: 1.9, g: 9.81, risk: 0.0 },
  { clip: "serve", name: "Por cima", T: 1.3, g: 11, risk: 0.15 },
  { clip: "serve_float", name: "Flutuante", T: 1.22, g: 9.81, risk: 0.2, wob: 0.35 },
  { clip: "serve_jumpfloat", name: "Flutuante saltando", T: 1.08, g: 9.81, risk: 0.3, wob: 0.4 },
  { clip: "serve_jump", name: "Viagem", T: 0.86, g: 15, risk: 0.5 },
];
// atributo mínimo de saque para usar cada tipo (só vale para atleta com atributos)
export const SERVE_MIN = [0, 0, 35, 48, 60];
// Atributo 1 a 99 na escala do motor (0,62 = 60). O controlado sente o atributo inteiro; no computador a diferença é menor,
// para 10 pontos a mais no time todo valerem de 70% a 85% de vitórias (medido com tools/calibra.mjs)
// Pequeno gigante (career/attributes.js): a carreira manda o da pessoa pronto; o dos outros sai da altura e da rede da categoria
const impulso = (d, net) => (!d.attrs ? 0 : d.imp ?? (gigante(cmDe(d.h || 1), net < 2.3 ? 174 : net < 2.4 ? 181 : 188, d.attrs.impulsao)?.metros || 0));
const NEUTRO = 0.68, TEC = 1.2, FORCA = 0.4, ESCALA = 0.0072, ESCALA_PC = 0.0032, escala = (a, k = ESCALA) => clamp(0.62 + (a - 60) * k, 0.05, 1.15);
// Cansaço: quanto cada esforço tira do fôlego (0 a 1) de quem tem Resistência 50, e quantos pontos de atributo o fôlego zerado custa
const GASTO = { metro: 0.000085, salto: 0.0013, queda: 0.0018 }, DESCANSO = { quadra: 0.0002, banco: 0.0008, set: 0.07 }, FISICO = { potencia: 1, impulsao: 1, velocidade: 1 }, PERDE = { fisico: 26, resto: 12 };
const MORAL = 15;   // pontos de atributo que o time ganha com a moral no máximo (e perde no mínimo)
export const BOX = ["pts", "atk", "atkPt", "atkErr", "srv", "ace", "srvErr", "blk", "rec", "recQ", "recErr", "dig", "digErr", "set", "ast", "setErr"];
const box = () => { const b = {}; for (const k of BOX) b[k] = 0; return b; };
const RITUALS = ["ritual_bounce", "ritual_spin", "ritual_breath", "ritual_wipe"];
export const ROLE_NAME = { setter: "Levantador", outside: "Ponteiro", middle: "Central", opposite: "Oposto", libero: "Líbero" };
const ORDER = ["setter", "outside", "middle", "opposite", "outside", "middle", "libero"];
// banco do profissional (só com o.tecnico): um reserva por posição, seis trocas e dois tempos por set
export const FICHA = ["name", "num", "lefty", "h", "sw", "attrs", "imp", "gas", "id", "esp", "golpes", "box", "nat"];
const RESERVA = ["setter", "outside", "middle", "opposite", "libero"];
export const TROCAS = 6, TEMPOS = 2;
// tipos de levantamento: animação, tempo da bola no ar, onde o atacante bate (lx, ly), animação do ataque e ângulo da passada
export const SETS = {
  high: { clip: "set", T: 1.66, lx: -3.4, ly: 0.95, atk: "spike_run", yaw: -0.4, name: "bola alta" },
  shoot: { clip: "set_shoot", T: 0.78, lx: -3.4, ly: 0.9, atk: "spike_shoot", yaw: -0.35, name: "chutada" },
  back: { clip: "set_back", T: 1.55, lx: 3.4, ly: 0.95, atk: "spike_run", yaw: 0.4, name: "de costas" },
  // de segurança: bola bem alta e um pouco afastada da rede, para a ponta ou para a saída (passe quebrado, manchete, quem não é levantador)
  safe: { clip: "set", T: 1.95, lx: -3.2, ly: 1.35, atk: "spike_run", yaw: -0.35, name: "bola de segurança" },
  safeR: { clip: "set", T: 1.95, lx: 3.2, ly: 1.35, atk: "spike_run", yaw: 0.35, name: "bola de segurança" },
  quick: { clip: "set_quick", T: 0.4, lx: -0.35, ly: 0.75, atk: "spike_middle", yaw: -0.1, name: "cabeça" },
  // minus tempo: o atacante já está no ar quando a bola sai da mão do levantador
  quick0: { clip: "set_quick", T: 0.2, lx: -0.35, ly: 0.75, atk: "spike_middle", yaw: -0.1, name: "central de minus tempo" },
  pipe0: { clip: "set_pipe", T: 0.4, lx: -0.4, ly: 2.12, atk: "spike_pipe", yaw: 0, name: "pipe de minus tempo" },
  china: { clip: "set_back", T: 0.92, lx: 2.5, ly: 0.8, atk: "spike_china", yaw: 0, name: "china atrás" },
  chinaF: { clip: "set", T: 0.86, lx: -0.7, ly: 0.8, atk: "spike_china", yaw: 0, name: "china na frente" },   // o central passa correndo pela frente do levantador
  shootB: { clip: "set_back", T: 0.84, lx: 3.3, ly: 0.9, atk: "spike_shoot", yaw: 0.35, name: "chutada de costas" },
  shootM: { clip: "set_shoot", T: 0.52, lx: -2.0, ly: 0.8, atk: "spike_middle", yaw: -0.15, name: "cabeça chutada" },   // rápida, mas longe do levantador
  quickB: { clip: "set_back", T: 0.46, lx: 1.4, ly: 0.75, atk: "spike_middle", yaw: 0.1, name: "cabeça de costas" },
  pipe: { clip: "set_pipe", T: 1.38, lx: -0.4, ly: 2.12, atk: "spike_pipe", yaw: 0, name: "pipe" },
  right: { clip: "set_back", T: 1.5, lx: 3.0, ly: 2.12, atk: "spike_pipe", yaw: 0.1, name: "fundo direita" },
};
// Formações. A ordem do rodízio é sempre [levantador, ponteiro, central, oposto, ponteiro, central]; no 4x2 e no 6x2 o "oposto" é o 2º levantador:
//   5x1 um levantador arma as seis rotações
//   4x2 dois levantadores, arma o do fundo; o que está na rede não ataca: bloqueia, cobre e levanta se o outro receber
//   6x2 dois levantadores, arma o do fundo; o que está na rede ataca de oposto (três atacantes na rede)
//   6x0 sem levantador e sem líbero: levanta quem chegar primeiro e todos atacam; a função muda com a posição na quadra
//   básicas, de escola: 6x6 levanta quem está na posição 3; 3x3 três levantadores alternados, arma o da 3 (ou o da 2); 4x2s dois levantadores, arma o da rede
const roda0 = (n = 0) => [0, 1, 2, 3, 4, 5].map((i) => (i + n) % 6);   // rodízio do começo do set: n = quem começa na posição 1
export const FORMATIONS = { "6x6": "6x6", "3x3": "3x3", "4x2s": "4x2 simples", "5x1": "5x1", "4x2": "4x2", "6x2": "6x2", "6x0": "6x0" };
const RODIZIO = [[2.8, 6.2], [2.9, 1.3], [0, 1.1], [-2.9, 1.3], [-2.8, 5.6], [0, 6.9]];   // lugar de cada posição (1 a 6) enquanto o próprio time saca; a troca para a base vem depois do saque
const FIXAS = ["6x6", "3x3"], BASICAS = ["6x6", "3x3", "4x2s"];   // fixas: ninguém troca de lugar, cada um joga onde o rodízio o deixou
const ROLE_AT = ["opposite", "opposite", "middle", "outside", "middle", "outside"];   // 6x0: função de quem está na posição 1, 2, 3, 4, 5, 6
// Onde cada um espera o saque, por posição do levantador na quadra (1 a 6). Respeita o rodízio no instante do saque:
// quem é da frente fica mais perto da rede que o seu par do fundo (4-5, 3-6, 2-1) e ninguém troca de lado com o vizinho (4-3-2 e 5-6-1).
// Cada linha: lugares das posições 1, 2, 3, 4, 5, 6
const RECEIVE = {
  W2: [[2.2, 7.3], [3.5, 0.9], [2.5, 4.7], [-3.1, 4.8], [-2.2, 7.3], [0, 6.0]],   // recepção em W com quem levanta na 2 ou na 4
  W4: [[2.2, 7.3], [3.1, 4.8], [-2.5, 4.7], [-3.6, 0.9], [-2.2, 7.3], [0, 6.0]],
  W: [[2.2, 7.3], [3.1, 4.9], [0.5, 1.4], [-3.1, 4.9], [-2.2, 7.3], [0, 5.7]],   // 6x0: recepção em W, só o da posição 3 fica na rede
  1: [[3.9, 6.9], [3.0, 5.6], [-2.5, 1.9], [-3.9, 2.4], [-3.0, 6.4], [0, 6.8]],
  2: [[3.0, 6.3], [0.9, 1.0], [-2.8, 5.8], [-3.8, 2.0], [-3.7, 8.2], [0, 6.7]],
  3: [[3.0, 6.3], [1.9, 2.0], [0.6, 1.0], [-3.0, 6.0], [0, 6.7], [1.5, 8.4]],
  4: [[4.0, 8.3], [-2.7, 5.8], [-3.4, 1.9], [-4.0, 1.1], [0, 6.7], [3.0, 6.4]],
  5: [[3.0, 6.3], [3.9, 2.6], [-2.8, 5.8], [-3.7, 1.6], [-1.3, 2.6], [0, 6.7]],
  6: [[3.0, 6.3], [1.7, 1.6], [0.4, 2.0], [-3.0, 6.0], [0, 6.8], [0.8, 3.3]],
};
const MARK = 0.06;   // raio da marca que a bola deixa no chão: se a marca encosta na linha, foi dentro
const FUNDO = 15;   // até onde o sacador pode recuar
const LINE3 = 3;   // a linha faz parte da zona de ataque: quem é do fundo salta com o pé todo atrás dela
const SPOT = { lx: 0.7, ly: 0.95 };   // onde o levantador espera o passe

const GOLPE_PRAIA = [["p_coxa", "ft_coxa", 1.15], ["p_peito", "ft_peito", 1.0], ["p_ombro", "ft_ombro", 1.1], ["p_cabeca", "ft_cabeca_lev", 1.2], ["p_letra", "ft_letra", 1.2], ["p_calcanhar", "al_calcanhar", 1.25], ["p_escorpiao", "al_escorpiao", 1.3]];
const CHUTE_PRAIA = [["p_shark", "ft_shark", 0, "Shark"], ["p_aguia", "ft_aguia", 0.15, "Voo da águia"], ["p_bicicleta", "al_bicicleta", 0.3, "Bicicleta"]];
const FORCADO = { saque: 1.12, ataque: 1.12, perde: 0.3, abre: [1.75, 0.35], novo: 0.2, solta: 0.6 };   // quanto a bola forçada ganha de velocidade e perde de qualidade
const FUNDO3 = /^(pipe0?|right)$/, MENOS = /^(quick0|pipe0)$/;
const CAIXA = 2;   // caixinha: só com a bola na altura do ataque a até 2 m da rede
const ANTES = 0.5, PASSADA = 1.5;   // para atacar, o Espaço já vale quando o levantamento está saindo
// quem vai de encontro a outro escorrega pelo lado em vez de empurrar
function p0(p, o) { const dx = o.x - p.x, dz = o.z - p.z, d = hyp(dx, dz) || 1, v = (p.vx * dx + p.vz * dz) / d; if (v <= 0) return; const l = p.vx * -dz + p.vz * dx >= 0 ? 1 : -1; p.vx += -(dx / d) * v + (-dz / d) * l * v * 0.7; p.vz += -(dz / d) * v + (dx / d) * l * v * 0.7; }
export class Match {
  // o: { mode: "player" | "team" | null (só computador), role, points, sets, level 0..1, beginner, teams: [{players:[{name,number,lefty,h,w}]}, ...], random, onEvent }
  constructor(clips, o = {}) {
    this.clips = clips; this.net = o.net || NET; this.teto = o.teto || TETO; this.o = { points: 15, sets: 1, level: 0.5, ...o }; this.rnd = o.random || Math.random; this.emit = o.onEvent || (() => {});
    this.t = 0; this.players = []; this.beginner = !!o.beginner; this.serveType = 2; this.input = null;
    this.teams = [0, 1].map((i) => {
      const T = { i, s: i ? -1 : 1, score: 0, sets: 0, order: roda0(o.teams?.[i]?.inicio), ini: o.teams?.[i]?.inicio || 0, next: null, attack: null, players: [], form: o.formations?.[i] || "5x1", skill: i ? 0.35 + 0.55 * this.o.level : 0.68 };
      T.name = o.teams?.[i]?.name || (i ? "Visitante" : "Casa"); T.players = ORDER.map((role, k) => { const d = o.teams?.[i]?.players?.[k] || {}; const p = { T, k, role, base: role, name: d.name || role, num: d.number || k + 1, lefty: !!d.lefty, h: d.h || 1, sw: (d.h || 1) * (d.w || 1), attrs: d.attrs || null, imp: impulso(d, this.net), gas: d.energia ?? 1, id: d.id ?? null, esp: d.esp || null, golpes: d.golpes || null, box: box(),
        x: 0, z: 0, vx: 0, vz: 0, yaw: i ? Math.PI : 0, on: false, y: 0, act: null, clip: "idle", ct: this.rnd() * 1.5, cs: 1, seq: 0, tgt: null, buf: null }; this.players.push(p); return p; });
      T.moral = o.teams?.[i]?.moral || 0; T.seq = 0; T.cap = null; if (T.players.some((p) => p.attrs)) T.cap = T.players[o.teams[i].capitao ?? -1] || T.players.filter((p) => p.base !== "libero" && p.attrs).sort((a, b) => b.attrs.lideranca - a.attrs.lideranca)[0];
      if (o.tecnico) { Object.assign(T, { subs: TROCAS, tempos: TEMPOS, par: {}, usados: new Set() }); T.banco = (o.teams[i].banco || []).map((d, k) => ({ base: RESERVA[k], name: d.name, num: d.number, lefty: !!d.lefty, h: d.h || 1, sw: (d.h || 1) * (d.w || 1), attrs: d.attrs, imp: impulso(d, this.net), gas: d.energia ?? 1, id: d.id, esp: d.esp || null, golpes: d.golpes || null, box: box(), jogou: false })); }
      return T;
    });
    this.human = o.mode === "player" ? this.teams[0].players.find((p) => p.role === (o.role || "outside")) : null;
    if (o.noBanco) this.human = null;   // começa no banco: só assume o controle quando o técnico chamar
    this.ctl = this.human; this.ball = { x: 0, y: 1, z: 0, shot: null, hold: null, px: 0, py: 1, pz: 0, blend: 1 };
    this.touch = { team: -1, n: 0, p: null }; this.stats = { rallies: 0, aces: 0, kills: 0, blocks: 0, serveErr: 0, atkErr: 0, contacts: 0 };
    this.serving = 0; this.first = 0; this.setNo = 1; this.newRally(true);
  }
  // ---------------------------------------------------------------- banco, trocas e tempo (profissional)
  // quem saiu só volta uma vez, e no lugar de quem o substituiu. O líbero não entra nas trocas
  podeTrocar(T, p, q) {
    if (!T.banco || !T.subs || !["serve", "dead", "over"].includes(this.state) || p.base !== q.base || p.base === "libero" || (this.state === "serve" && this.t > 0 && p === this.server && this.o.mode === "team")) return false; const a = T.par[p.id], b = T.par[q.id];
    if (b) return b.com === p.id && !b.volta; if (T.usados.has(q.id)) return false; return !a || !a.volta;
  }
  troca(T, p, q) {
    if (!this.podeTrocar(T, p, q)) return false; T.subs--; const sai = p.name, saiu = p.id, entrou = q.id; for (const k of FICHA) [p[k], q[k]] = [q[k], p[k]]; q.jogou = true;
    if (T.par[entrou]) T.par[entrou].volta = true; else { if (!T.usados.has(saiu)) T.par[saiu] = { com: entrou, volta: false }; T.usados.add(entrou); }
    if (T.cap === p || !T.cap) T.cap = [...T.players].filter((x) => x.base !== "libero" && x.attrs).sort((x, y) => y.attrs.lideranca - x.attrs.lideranca)[0];
    p.act = p.buf = p.mood = null; if (this.o.mode === "player") { if (entrou === "eu") { this.human = this.ctl = p; this.entrei = true; } else if (saiu === "eu") this.human = this.ctl = null; }
    this.emit("troca", { p, T, entra: p.name, sai, eu: entrou === "eu" }); return true;
  }
  // pedido de tempo: todos respiram, quem estava mal levanta a cabeça e a sequência do outro esfria
  tempo(T) {
    if (!T.tempos || !["serve", "dead"].includes(this.state)) return false; T.tempos--; const O = this.teams[1 - T.i]; for (const p of this.players) this.cansa(p, -0.03); if (T.moral < 0) T.moral *= 0.4; T.moral = clamp(T.moral + 0.08, -1, 1); O.moral *= 0.75; T.seq = O.seq = 0;
    if (this.state === "dead") this.wait = Math.max(this.wait, 0) + 3; else this.wait = Math.min(this.wait, 0) - 3; this.emit("tempo", { T }); return true;
  }
  // o que cada técnico faz entre um rali e outro. No modo "time", quem decide pelo seu lado é a pessoa
  tecnicos() {
    const pts = this.teams[0].score + this.teams[1].score + (this.soma || 0);
    for (const T of this.teams) {
      if (this.o.mode === "team" && T.i === 0 && !this.o.auto) continue;
      if (T.i === 0 && this.o.entra != null && !this.entrei && pts >= this.o.entra) { const q = T.banco.find((x) => x.id === "eu"), L = q ? T.players.filter((x) => x.base === q.base).sort((x, y) => this.valor(x) - this.valor(y)) : []; for (const p of L) if (q.base === "libero" ? this.trocaLibero(T, p, q) : this.troca(T, p, q)) break; }
      if (T.subs > 1) for (const p of T.players) { if (p.id === "eu" || p.base === "libero") continue; const q = T.banco.find((x) => x.base === p.base && x.id !== "eu"); if (!q) continue; const mal = p.box.atkErr + p.box.srvErr + p.box.recErr - p.box.pts * 0.6; if ((p.gas < 0.42 && q.gas > p.gas + 0.3 && this.rnd() < 0.5) || (mal >= 4 && this.rnd() < 0.25)) { this.troca(T, p, q); break; } }
    }
  }
  valor(p) { return p.gas * 20 + p.box.pts - p.box.atkErr - p.box.srvErr - p.box.recErr; }
  // líbero reserva entra no lugar do outro sem gastar troca
  trocaLibero(T, p, q) { const s = T.subs, b = [p.base, q.base]; p.base = q.base = "troca"; T.subs = 1; const ok = this.troca(T, p, q); [p.base, q.base] = b; T.subs = s; return ok; }
  // ---------------------------------------------------------------- atributos
  tem(p, id) { return !!p.esp && p.esp.includes(id); }   // especialidade da carreira (data/specialties.js); sem ela nada muda
  // habilidade de quem executa a ação, na escala do motor. Sem atributos vale a do time, como no jogo rápido
  sk(p, nome) { const A = p.attrs; if (!A) return p.T.skill; const e = this.isHuman(p) ? ESCALA : ESCALA_PC, v = escala(A[nome] + this.estado(p, nome), e); return this.hot ? clamp(v + (escala(A.frieza, e) - 0.62) * 0.2 + (this.tem(p, "frio") ? 0.08 : 0), 0.05, 1.15) : v; }
  // cansaço e moral, em pontos de atributo. O físico cai mais que a técnica
  estado(p, nome) { return p.T.moral * MORAL - Math.min(1, (1 - p.gas) * (1.6 - 0.6 * p.gas)) * (FISICO[nome] ? PERDE.fisico : PERDE.resto); }
  cansa(p, x) { if (p.attrs) p.gas = clamp(p.gas - x * (x > 0 ? (1.7 - p.attrs.resistencia * 0.014) * (this.tem(p, "folego") ? 0.7 : 1) : 1), 0, 1); }
  // quem puxa o time: o capitão, se estiver em quadra; senão, o mais líder dos que estão
  lider(T) { if (T.cap?.on) return T.cap; let b = null; for (const p of T.players) if (p.on && p.attrs && (!b || p.attrs.lideranca > b.attrs.lideranca)) b = p; return b; }
  // moral depois do ponto: sobe com ponto, sequência e jogada forte; um bom líder faz subir mais e cair menos
  anima(T, fez, forte) {
    const c = this.lider(T); if (!c) return; const l = c.attrs.lideranca / 99; T.seq = fez ? Math.max(1, T.seq + 1) : Math.min(-1, T.seq - 1);
    const x = 0.06 + (forte ? 0.04 : 0) + 0.015 * Math.min(4, Math.abs(T.seq) - 1); T.moral = clamp(T.moral + ((l - 0.5) * 0.5 - T.moral) * 0.08 + (fez ? x * (0.7 + 0.6 * l) : -x * (1.5 - l) * (T.players.some((p) => p.on && this.tem(p, "voz")) ? 0.7 : 1)), -1, 1);
  }
  dif(p, nome) { return p.attrs ? this.sk(p, nome) - NEUTRO : 0; }   // quanto o atributo ajuda ou atrapalha quem é controlado: 0 = como no jogo rápido
  // técnica na hora do toque: a diferença entre atletas aparece mais aqui do que nas decisões do time
  tec(p, nome) { return p.attrs ? clamp(0.62 + (this.sk(p, nome) - 0.62) * (this.isHuman(p) ? 2 : TEC), 0, 1.15) : p.T.skill; }
  // atleta controlado: quanto o erro de tempo pesa e quanto a bola espalha. 1 = como no jogo rápido; 50 = 1,35; 80 = 0,8
  mao(p, nome) { return p.attrs ? clamp(1 - 2.5 * this.dif(p, nome), 0.45, 1.8) : 1; }
  media(T, nome, quem = this.court(T)) { if (!quem.length || !quem.some((p) => p.attrs)) return T.skill; let s = 0; for (const p of quem) s += this.sk(p, nome); return s / quem.length; }
  salto(p) { return p.attrs ? 0.36 * (escala(p.attrs.impulsao + this.estado(p, "impulsao")) - 0.62) + (p.imp || 0) : 0; }   // metros a mais (ou a menos) no alto do salto
  saqueNovo(p, i) { return !!p.attrs && p.attrs.saque < SERVE_MIN[i]; }   // ainda não liberado: só forçando
  forcando(p) { return this.isHuman(p) && !!this.input?.forca; }
  canServe(p, i) { return !this.saqueNovo(p, i) || this.forcando(p); }
  // desligou o forçar: volta para um saque liberado e esquece o ataque que ainda não sabe
  soltaForca() { for (const p of this.teams[this.meu()].players) p.ousou = null; const p = this.server; if (this.state === "serve" && p && this.isHuman(p) && this.saqueNovo(p, this.st)) { this.st = this.serveType = this.serveOf(p, this.st); this.placeServer(false); this.emit("serveType", {}); } const T = this.teams[this.meu()], c = T.call; if (c && !this.sabe(c, T.callTipo)) { T.call = null; c.pediu = null; } }
  serveOf(p, i) { while (!this.canServe(p, i)) i--; return i; }
  gauss() { return (this.rnd() + this.rnd() + this.rnd() - 1.5) * 1.15; }
  clip(p, name) { const c = this.clips[name]; return p.lefty && c.left ? c.left : c; }
  // ---------------------------------------------------------------- geometria das animações
  root(c, t) { const r = c.root; if (!r) return [0, 0]; const f = clamp(t * 30, 0, r.length - 1), i = Math.min(Math.floor(f), r.length - 2), k = f - i; return [r[i][0] + (r[i + 1][0] - r[i][0]) * k, r[i][1] + (r[i + 1][1] - r[i][1]) * k]; }
  meet(c) { const b = c.ball; return b.carry ? b.catch : b.hit; }                      // instante em que a bola encosta
  point(c) { const b = c.ball; return b.carry ? b.carry[0] : b.cp; }                    // e onde (x direita, y frente, z altura)
  world(yaw, x, y) { const c = Math.cos(yaw), s = Math.sin(yaw); return [x * c - y * s, -x * s - y * c]; }
  // deslocamento do jogador (chão) até o ponto de contato, começando a animação em `at`
  reach(p, c, yaw, at = 0) { const a = this.root(c, at), b = this.root(c, this.meet(c)), q = this.point(c); return this.world(yaw, b[0] - a[0] + q[0] * p.sw, b[1] - a[1] + q[1] * p.sw); }
  height(p, name) { const y = this.point(this.clip(p, name))[2] * p.h; return p.attrs && /^(spike|block)/.test(name) ? y + this.salto(p) : y; }
  loc(T, lx, ly) { return { x: T.s * lx, z: T.s * ly }; }
  court(T) { return this.lineup(T); }
  // função de cada um agora: quem arma depende da formação; na recepção com o levantador na 1, o ponteiro (2) e o oposto (4) atacam trocados
  roles(T, swap = false) {
    for (const p of T.players) { p.role = p.base; p.spare = false; }
    if (T.form === "6x0") { T.order.forEach((k, i) => (T.players[k].role = ROLE_AT[i])); T.setPos = "W"; T.swap = false; return; }
    if (FIXAS.includes(T.form)) { const s = T.form === "3x3" && T.order[2] % 2 ? 1 : 2; T.order.forEach((k, i) => (T.players[k].role = i === s ? "setter" : ["opposite", "opposite", "middle", "outside", "middle", "outside"][i])); T.setPos = s === 2 ? "W" : "W2"; T.swap = false; return; }
    const a = T.players[0], b = T.players[3], f = (p) => { const i = T.order.indexOf(p.k); return i > 0 && i < 4; };
    if (T.form === "4x2s") { const net = f(a) ? a : b; net.role = "setter"; (net === a ? b : a).role = "opposite"; const i = T.order.indexOf(net.k); T.setPos = i === 1 ? "W2" : i === 2 ? "W" : "W4"; T.swap = false; return; }
    if (T.form !== "5x1") { const net = f(a) ? a : b, bk = net === a ? b : a, st = bk; st.role = "setter"; net.role = "opposite"; net.spare = T.form === "4x2"; }
    T.setPos = T.order.indexOf(T.players.find((p) => p.role === "setter").k) + 1; T.swap = swap && T.setPos === 1;
    if (T.swap) { T.players[T.order[1]].role = "opposite"; T.players[T.order[3]].role = "outside"; }
  }
  // quem recebe o saque está em ordem? devolve a primeira falta de posição (pés comparados pelo centro do corpo)
  positionFault(T) {
    const c = this.court(T), x = (i) => T.s * c[i - 1].x, y = (i) => T.s * c[i - 1].z, e = 0.12;
    for (const [f, b] of [[4, 5], [3, 6], [2, 1]]) if (y(f) > y(b) + e) return [f, b];
    for (const [l, r] of [[4, 3], [3, 2], [5, 6], [6, 1]]) if (x(l) > x(r) + e) return [l, r]; return null;
  }
  // a pessoa só anda até onde o rodízio deixa enquanto o saque não sai
  keepOrder(p) {
    const T = p.T, i = p.pos + 1, c = this.court(T), X = (j) => T.s * c[j - 1].x, Y = (j) => T.s * c[j - 1].z; let x = clamp(T.s * p.x, -W + 0.1, W - 0.1), y = clamp(T.s * p.z, 0.5, L - 0.1);
    if (T.i !== this.serving) { const lf = { 3: 4, 2: 3, 6: 5, 1: 6 }[i], rt = { 4: 3, 3: 2, 5: 6, 6: 1 }[i], bk = { 4: 5, 3: 6, 2: 1 }[i], fr = { 5: 4, 6: 3, 1: 2 }[i]; if (lf) x = Math.max(x, X(lf) + 0.1); if (rt) x = Math.min(x, X(rt) - 0.1); if (bk) y = Math.min(y, Y(bk) - 0.1); if (fr) y = Math.max(y, Y(fr) + 0.1); }
    p.x = T.s * x; p.z = T.s * y;
  }
  ready() { return !this.giro && this.players.every((p) => !p.on || p === this.server || this.eCtl(p) && this.moving(p) || !p.tgt || hyp(p.x - p.tgt.x, p.z - p.tgt.z) < 0.35) && !this.positionFault(this.teams[1 - this.serving]); }
  lineup(T) {   // líbero no lugar do central que está no fundo (menos quando esse central vai sacar); no 6x0 não tem líbero
    if (T.form === "6x0" || FIXAS.includes(T.form)) return T.order.map((k) => T.players[k]);
    return T.order.map((k, i) => { const p = T.players[k]; return p.role === "middle" && (i === 0 || i > 3) && !(i === 0 && this.serving === T.i) ? T.players[6] : p; });
  }
  // ---------------------------------------------------------------- bola
  at(t, S = this.ball.shot) {
    const u = t - S.t0, w = S.wob ? S.wob * Math.sin(u * 5.2 + S.ph) * smooth(u / 0.5) - S.wob * Math.sin(S.ph) * 0 : 0;
    return [S.p[0] + S.v[0] * u + w * 0.5, S.p[1] + S.v[1] * u - 0.5 * S.g * u * u, S.p[2] + S.v[2] * u];
  }
  downAt(y, S = this.ball.shot) { if (S.meta && Math.abs(y - S.meta[1]) < 0.35) return S.meta[0];   // minus tempo: bate com a bola ainda subindo
    const d = S.v[1] ** 2 + 2 * S.g * (S.p[1] - y); return d < 0 ? null : S.t0 + (S.v[1] + Math.sqrt(d)) / S.g; }
  // tempo de voo que faz a bola passar por cima da rede com folga `clear`
  overT(p, q, T, g, clear = 0.18) {
    if (p[2] * q[2] >= 0) return T;
    for (let k = 0; k < 60; k++) { const u = T * (p[2] / (p[2] - q[2])), vy = (q[1] - p[1] + 0.5 * g * T * T) / T, y = p[1] + vy * u - 0.5 * g * u * u; if (y > this.net + RB + clear) break; T *= 1.04; }
    return T;
  }
  shoot(p, q, T, o = {}) {
    const g = o.g || 9.81, vm = Math.sqrt(2 * g * Math.max(0.5, this.teto - 0.45 - p[1])); if (!o.solta && (q[1] - p[1] + 0.5 * g * T * T) / T > vm) T = (vm + Math.sqrt(Math.max(0, vm * vm + 2 * g * (p[1] - q[1])))) / g;   // quem levanta ou passa de propósito não manda no teto; só a bola espirrada bate lá
    this.setShot({ p: [...p], v: [(q[0] - p[0]) / T, (q[1] - p[1] + 0.5 * g * T * T) / T, (q[2] - p[2]) / T], g, t0: this.t, wob: o.wob || 0, ph: 0, kind: o.kind || "pass", by: o.by || null, meta: o.meta || null });
  }
  setShot(S) {
    this.ball.shot = S; this.ball.hold = null; S.tf = this.downAt(RB, S); S.speed = hyp(...S.v); const sobe = 2 * S.g * (this.teto - RB - S.p[1]); S.tc = S.v[1] > 0 && S.v[1] ** 2 > sobe ? S.t0 + (S.v[1] - Math.sqrt(Math.max(0, S.v[1] ** 2 - sobe))) / S.g : null;
    const u = S.v[2] ? -S.p[2] / S.v[2] : -1; S.tn = u > 1e-4 && S.t0 + u < S.tf ? S.t0 + u : null;
    S.land = this.at(S.tf, S); S.side = S.land[2] >= 0 ? 0 : 1; const from = S.p[2] >= 0 ? 0 : 1;
    // de quem é a bola: passe que vai morrer na rede e levantamento continuam do próprio time, mesmo que a curva "caísse" do outro lado
    if (S.tn && S.kind !== "serve" && S.side !== from) { const y = this.at(S.tn, S); if (Math.abs(y[0]) < 4.75 && y[1] < this.net + RB * 0.6) S.side = from; }
    if (S.kind === "set" && S.by) S.side = S.by.T.i;
    const mt = this.downAt(1.95, S); S.mid = mt != null && mt > S.t0 ? this.at(mt, S) : S.land;   // onde ela passa na altura das mãos
    this.plan();
  }
  // quem tocou: conta os três toques (bloqueio não conta)
  register(p, block) {
    const T = p.T.i; this.stats.contacts++; this.lastBy = p; this.lastTeam = T;
    if (block) { this.touch = { team: T, n: 0, p: null }; return 0; }
    if (this.serveShot && (T === this.serving || this.touch.team === T) && !(this.touch.serve && T === this.serving && this.touch.n === 3 && !this.ball.shot)) this.serveShot = false;
    // o saque ou ataque já foi defendido: o adversário deu o segundo toque, ou a bola voltou para quem atacou
    const R = this.src; if (R && !R.done && (T !== R.p.T.i ? this.touch.team === T && this.touch.n > 0 && this.touch.n < 3 : this.touch.team === 1 - T)) R.done = true;
    this.touch = this.touch.team === T ? { team: T, n: this.touch.n + 1, p } : { team: T, n: 1, p }; return this.touch.n;
  }
  // ---------------------------------------------------------------- ponto e saque
  newRally(first) {
    if (this.o.tecnico && this.t > 0) this.tecnicos();
    this.giro = this.girar && !first ? { T: this.teams[this.serving], t0: this.t, foi: 0 } : null; this.girar = false; this.state = "serve"; this.wait = 0; this.wantServe = false; this.touch = { team: -1, n: 0, p: null }; this.attackT = null; this.msg = null; this.src = this.setBy = null;
    for (const T of this.teams) {
      T.next = T.attack = null; T.planSet = T.call = T.finta = T.morde = null; T.enganou = false; this.roles(T, this.serving !== T.i); const c = this.court(T); T.players.forEach((p) => { p.on = c.includes(p); p.act = null; p.buf = null; });
      T.phase = this.serving === T.i ? "defend" : "receive"; c.forEach((p, i) => { p.pos = i; p.front = i > 0 && i < 4; const h = this.home(p, T.phase); if (first) { p.x = h.x; p.z = h.z; } else if (p.was !== true) { p.x = Math.sign(h.x || 1) * (W + 0.7); p.z = T.s * 4.4; } p.was = true; });   // o líbero entra pela lateral
      T.players.forEach((p) => { if (!p.on) { p.was = false; p.x = T.s * 6.5; p.z = T.s * (5 + p.k * 0.4); } });
    }
    const S = this.teams[this.serving], p = this.court(S)[0]; this.server = p; this.hot = this.teams.some((T) => T.score >= this.need() - 2) && Math.abs(this.teams[0].score - this.teams[1].score) <= 2; this.st = this.serveOf(p, this.isHuman(p) ? this.serveType : this.pickServe(p));
    this.placeServer(first); if (!this.giro) this.ritual(p); if (this.o.mode === "team") this.ctl = this.serving === 0 ? p : this.court(this.teams[0])[5];
    this.emit("newRally", { server: p });
  }
  need() { return this.o.sets > 1 && this.setNo === this.o.sets ? Math.min(15, this.o.points) : this.o.points; }
  pickServe(p) { const r = this.rnd(), k = this.sk(p, "saque"); return p.role === "middle" ? (r < 0.8 ? 3 : 2) : r < 0.06 + 0.1 * (1 - k) ? 1 : r < 0.35 ? 2 : r < 0.62 ? 3 : r < 0.62 + 0.38 * Math.min(1, k + 0.2) ? 4 : 0; }
  placeServer(now) {
    const p = this.server, c = this.clip(p, SERVES[this.st].clip), back = c.toe * Math.max(1, p.sw);   // o pé mais à frente, até bater na bola ou saltar, fica atrás da linha de fundo
    p.serveLy = L + 0.12 + back; if (p.recuo) p.serveLy += p.recuo = clamp(p.recuo, 0, Math.max(0, FUNDO - p.serveLy)); if (p.serveLx == null || now) p.serveLx = clamp(2.7 + this.gauss() * 0.9, 1.2, 4.1); const w = this.loc(p.T, p.serveLx, p.serveLy);
    if (this.giro && !now) { p.tgt = { ...w, run: true, trote: true }; return; }   // no rodízio o sacador também vai trotando
    if (now || hyp(p.x - w.x, p.z - w.z) > 3) { p.x = w.x; p.z = w.z; } p.tgt = { ...w, run: false }; p.yaw = p.T.i ? Math.PI : 0;
  }
  ritual(p) { const n = RITUALS[Math.floor(this.rnd() * 4)]; this.anim(p, n); p.act = { name: n, c: this.clip(p, n), t: 0, at: 0, ritual: true, base: null, speed: 1 }; this.hold(p); }
  hold(p) { const b = this.ball; b.last = b.shot; b.shot = null; b.hold = p; b.px = b.x; b.py = b.y; b.pz = b.z; b.blend = 0; }
  startServe(p, q = null) {
    const s = SERVES[this.st], c = this.clip(p, s.clip); this.placeServer(false); this.state = "toss"; p.swing = null; p.x = p.tgt.x; p.z = p.tgt.z;
    this.begin(p, s.clip, { yaw: p.T.i ? Math.PI : 0 }); p.act.serve = true; p.act.q = q; this.hold(p); void c;
  }
  // forçar: a bola sai mais rápida, mas perde precisão e erra mais. A pessoa segura I.forca (Shift, R1) na batida; os outros forçam de vez em quando
  forcou(p, a, v) { return this.isHuman(p) ? !!a?.forca : this.rnd() < v * (0.6 + 0.8 * this.tec(p, "potencia")); }
  serveHit(p, P) {
    this.lastFault = this.positionFault(this.teams[1 - this.serving]);
    const s = SERVES[this.st], hum = this.isHuman(p), k = this.tec(p, "saque"), h = hum ? this.mao(p, "saque") : 1, f = 1 + (hum ? 1 : FORCA) * (0.4 * this.dif(p, "potencia") + 0.35 * this.dif(p, "saque")) * (this.st === 4 && this.tem(p, "viagem") ? 1.07 : 1), g = s.g * f * f; let tgt, q; p.box.srv++; this.src = { kind: "serve", p };
    if (hum) { const e = p.swing == null ? null : Math.abs(p.swing - (p.act.c.ball.hit - 0.08)); q = e == null ? (this.beginner ? 0.75 : 0.35) : clamp(1.05 - e * 3.2 * h, 0.2, 1); if (this.beginner) q = Math.max(q, 0.75); tgt = this.aimOver(P); }
    else { q = clamp(0.6 + 0.38 * k + this.gauss() * 0.3 - s.risk * 0.25, 0.05, 1); tgt = { x: this.gauss() * 4.6, z: -p.T.s * (4.6 + this.rnd() * 3.7) }; tgt.x = clamp(tgt.x, -4, 4); }
    if (this.st === 4 && this.tem(p, "viagem")) q = Math.min(1, q + 0.12);
    const novo = hum && this.saqueNovo(p, this.st), fo = this.forcou(p, p.act, 0.1) || novo, F = fo ? (novo ? 1 : FORCADO.saque) : 1; if (fo) q = Math.max(0.05, q - FORCADO.perde * (hum ? 1 : 0.6) - (novo ? FORCADO.novo : 0));
    const n = (fo ? FORCADO.abre[hum ? 0 : 1] : 0) + (novo ? FORCADO.solta : 0) + (1 - q) * (2.2 + 3 * s.risk) * h + 1.2 * Math.max(0, h - 1); tgt = { x: tgt.x + this.gauss() * n * 1.2, z: tgt.z - p.T.s * this.gauss() * n * 1.6 };
    const Q = [tgt.x, RB, tgt.z], T = this.overT(P, Q, s.T * (1.06 - 0.06 * q) / f / F * (p.recuo ? 1 + p.recuo * 0.045 : 1), g * F * F, 0.16 - this.rnd() * (1 - q) * (0.35 + s.risk * 0.5));
    this.state = "rally"; this.register(p); this.touch.n = 3; this.touch.serve = true; this.serveShot = true; this.shoot(P, Q, T, { g: g * F * F, wob: s.wob ? s.wob * (0.6 + 0.6 * this.rnd()) * (this.tem(p, "flutuante") ? 1.5 : 1) : 0, kind: "serve", by: p }); if (fo) { this.ball.shot.forca = true; this.ball.shot.quebra = 0.12; }
    this.emit("hit", { kind: "serve", power: clamp(this.ball.shot.speed / 26, 0.3, 1), p });
  }
  point_(T, why) {
    if (this.state === "dead") return; const O = this.teams[1 - T]; this.state = "dead"; this.wait = 2.7; this.teams[T].score++; this.stats.rallies++;
    const S = this.ball.shot; if (S) { if (S.kind === "serve" && T !== this.serving) this.stats.serveErr++; else if (this.serveShot && T === this.serving) this.stats.aces++; else if (S.kind === "spike") this.stats[S.by.T.i === T ? "kills" : "atkErr"]++; else if (S.kind === "block" && S.by.T.i === T) this.stats.blocks++; }
    this.credit(T, S); if (this.serveShot && T === this.serving) why = "Ace!"; else if (S?.kind === "serve" && T !== this.serving) why = S.net ? "Saque na rede" : "Saque para fora"; if (S?.kind === "block" && S.by.T.i === T) why = "Bloqueio!"; const forte = why === "Ace!" || why === "Bloqueio!"; this.anima(this.teams[T], true, forte); this.anima(O, false, forte);
    this.msg = why; this.emit("point", { team: T, why }); for (const X of this.teams) X.next = X.attack = null;
    const w = this.lastBy; for (const p of this.court(this.teams[T])) p.mood = p === w ? (this.rnd() < 0.5 ? "win" : "fist") : this.rnd() < 0.45 ? (this.rnd() < 0.5 ? "win" : "fist") : null;
    for (const p of this.court(O)) p.mood = this.rnd() < 0.3 ? "lose" : null;
    for (const p of this.players) p.moodT = 0.25 + this.rnd() * 0.5;
    if (T !== this.serving) { this.nextServe = T; this.rotate = true; } else { this.nextServe = T; this.rotate = false; }
    if (this.o.tecnico && (this.o.mode !== "team" || O.i || this.o.auto) && O.tempos && O.seq <= -4 && this.teams[T].score < this.need() && this.rnd() < 0.45) this.tempo(O);
  }
  // quem fez e quem errou o ponto. Erro do adversário não vira ponto de atleta
  credit(T, S) {
    const R = this.src, ganhou = (p, k) => { p.box[k]++; p.box.pts++; }; if (S?.kind === "set" && S.by && S.by.T.i !== T) S.by.box.setErr++; if (!R || !S) return; const meu = R.p.T.i === T;
    if (R.kind === "serve" && !R.done) { if (!meu) { if (S.kind === "serve") R.p.box.srvErr++; } else if (this.serveShot) { ganhou(R.p, "ace"); if (R.by) { R.by.box.recErr++; } } return; }
    if (R.kind !== "spike" || R.done) return;
    if (!meu) { if (S.kind === "block") { ganhou(S.by, "blk"); R.p.box.atkErr++; } else if (S.by === R.p && (S.kind === "spike" || S.kind === "tip" || S.net) || this.fault) R.p.box.atkErr++; }
    else { ganhou(R.p, "atkPt"); if (R.set) R.set.box.ast++; if (R.by) R.by.box.digErr++; }
  }
  afterPoint() {
    const T = this.nextServe, A = this.teams[T], need = this.need(), B = this.teams[1 - T];
    const girou = this.rotate; if (girou) A.order.push(A.order.shift()); this.serving = T; for (const p of this.players) { p.mood = null; p.serveLx = null; }
    if (A.score >= need && A.score - B.score >= 2) {
      A.sets++; this.emit("set", { team: T, a: this.teams[0].score, b: this.teams[1].score });
      if (A.sets > this.o.sets / 2) { this.state = "over"; this.winner = T; this.emit("over", { team: T }); return; }
      if (this.o.tecnico) { this.soma = (this.soma || 0) + A.score + B.score; for (const X of this.teams) Object.assign(X, { subs: TROCAS, tempos: TEMPOS, par: {}, usados: new Set() }); }
      this.setNo++; A.score = B.score = 0; this.first = 1 - this.first; this.serving = this.first; for (const X of this.teams) X.order = roda0(X.ini); for (const p of this.players) this.cansa(p, -DESCANSO.set); for (const X of this.teams) { X.moral *= 0.5; X.seq = 0; } this.newRally(true); return;
    }
    this.girar = girou; this.newRally(false); if (girou && A.i === 0) this.emit("rodizio", { p: this.human });
  }
  // ---------------------------------------------------------------- animação com encaixe na bola
  anim(p, name, speed = 1) { p.clip = name; p.ct = 0; p.cs = speed; p.seq++; }
  // começa um fundamento. tb = quando a bola chega, P = onde; o jogador escorrega um pouco (corr) para a mão encontrar a bola
  begin(p, name, { tb = null, P = null, yaw = p.yaw, max = 0.75, hit = null, q = 1, free = false } = {}) {
    const c = this.clip(p, name), m = c.ball?.cp ? this.meet(c) : 0; let at = 0, speed = 1, corr = [0, 0], ok = true;
    if (tb != null) {
      const left = tb - this.t; at = Math.max(0, m - left); if (left > m) speed = clamp(m / left, 0.75, 1); if (at > m * 0.8) { at = m * 0.8; speed = clamp((m - at) / Math.max(left, 0.03), 1, 2.2); }
      const r = this.reach(p, c, yaw, at), dx = P[0] - p.x - r[0], dz = P[2] - p.z - r[1], d = hyp(dx, dz), k = d > max ? max / d : 1; corr = [dx * k, dz * k]; ok = d - max < 0.25;
    }
    if (p.attrs) this.cansa(p, /^(spike|block|serve_jump)/.test(name) ? GASTO.salto : /dive|roll|dig_foot/.test(name) ? GASTO.queda : 0);
    this.anim(p, name, speed); p.ct = at; p.vx = p.vz = 0; p.buf = null;
    p.act = { name, c, t: at, at, m, speed, base: { x: p.x, z: p.z }, corr, yaw, y0: p.yaw, hit: ok || free ? hit : null, q, tb, P, ok, max }; if (!ok && hit) this.miss(p.act); return p.act;
  }
  retarget(p, tb, P) {   // a bola mudou (levantamento saiu diferente do previsto): refaz o encaixe a partir de agora
    const a = p.act, c = a.c, left = Math.max(0.05, tb - this.t); a.base = { x: p.x, z: p.z }; a.at = a.t; a.speed = clamp((a.m - a.t) / left, 0.7, 1.5); p.cs = a.speed; a.y0 = a.yaw; a.tb = tb; a.P = P;
    const r = this.reach(p, c, a.yaw, a.at), dx = P[0] - p.x - r[0], dz = P[2] - p.z - r[1], d = hyp(dx, dz), mx = 0.5 + left * 1.6, k = d > mx ? mx / d : 1; a.corr = [dx * k, dz * k]; a.ok = d - mx < 0.3;
  }
  ballInHand(p) {
    const a = p.act, b = a.c.ball, i = clamp(a.t * 30, 0, 1e9), arr = b.path && a.t <= (b.hit ?? 1e9) + 0.02 ? b.path : b.carry, o = arr === b.carry ? b.catch * 30 : 0; if (!arr) return null;
    const f = clamp(i - o, 0, arr.length - 1), j = Math.min(Math.floor(f), arr.length - 2), k = f - j, q = [0, 1, 2].map((n) => arr[j][n] + (arr[j + 1][n] - arr[j][n]) * k), w = this.world(p.yaw, q[0] * p.sw, q[1] * p.sw); return [p.x + w[0], q[2] * p.h, p.z + w[1]];
  }
  runAct(p, dt) {
    const a = p.act, was = a.t; a.t = p.ct = Math.min(a.t + dt * a.speed, a.c.duration);
    if (a.base) {
      const r0 = this.root(a.c, a.at), r1 = this.root(a.c, a.t), k = a.m > a.at ? smooth((a.t - a.at) / (a.m - a.at)) : 1, w = this.world(a.yaw, r1[0] - r0[0], r1[1] - r0[1]);
      p.x = a.base.x + w[0] + (a.corr?.[0] || 0) * k; p.z = a.base.z + w[1] + (a.corr?.[1] || 0) * k; p.yaw = a.y0 + angDiff(a.yaw, a.y0) * smooth((a.t - a.at) / Math.max(0.12, Math.min(0.3, a.m - a.at)));
    }
    if (a.c.jump && !p.front && a.base && !a.serve && a.name.startsWith("spike")) {   // ataque do fundo: o pé fica atrás da linha dos 3 até sair do chão
      const [tj, off] = a.c.jump, s = p.T.s, toe = off * p.sw * Math.cos(angDiff(a.yaw, p.T.i ? Math.PI : 0)), safe = !a.human || this.beginner;
      if (a.t <= tj + 0.02) { const need = LINE3 + 0.08 + toe - s * p.z; a.slip = safe && need > 0 ? need : 0; p.z += s * a.slip; a.jumpLy = s * p.z - toe; } else if (a.slip) p.z += s * a.slip * (1 - smooth((a.t - tj) / Math.max(0.1, a.m - tj)));
    }
    if (a.base && p.T.s * p.z < 0.25) p.z = p.T.s * 0.25;
    const b = a.c.ball;
    if (a.serve) { if (was < b.hit && a.t >= b.hit) { const P = this.ballInHand(p) || [p.x, 2.2, p.z]; this.serveHit(p, P); a.speed = p.cs = 1; } }
    else if (a.hit && b) {
      const S = this.ball.shot;
      if (b.carry && was < b.catch && a.t >= b.catch) { if (S && this.near(p, a.P)) { this.hold(p); this.emit("hit", { kind: "touch", power: 0.25, p }); } else { a.hit = null; this.miss(a); } a.speed = p.cs = 1; }
      if (a.hit && was < b.hit && a.t >= b.hit) { a.speed = p.cs = 1; if (b.carry ? this.ball.hold === p : S && this.near(p, a.P)) { const h = a.hit; a.hit = null; h(b.carry ? this.ballInHand(p) : this.at(this.t), a); } else this.miss(a); }
    }
    if (a.block) this.moveArms(p, a, dt); if (p.attrs) { const up = a.c.jump ? a.m - a.c.jump[0] : 0.45, u = (a.t - a.m) / (a.t < a.m ? up : 0.3); p.y = (a.block || a.name.startsWith("spike")) && a.m && Math.abs(u) < 1 ? this.salto(p) * (1 - u * u) : 0; }
    if (a.t >= a.c.duration - 1e-6 || (a.ritual && this.state !== "serve") || (!a.ritual && !a.serve && b && a.t > (b.hit || 0) + 0.5 && a.t > a.c.duration * 0.82 && this.state === "rally")) {
      if (a.ritual && this.state === "serve") { this.ritual(p); return; }
      p.act = null; if (this.ball.hold === p) this.setShot({ p: [this.ball.x, this.ball.y, this.ball.z], v: [0, 0, 0], g: 9.81, t0: this.t, kind: "drop", by: p });
    }
  }
  miss(a) { const S = this.ball.shot; for (const T of this.teams) if (T.next?.p.act === a && S && this.t < S.tf - 0.1) { T.next = null; T.react = this.t; }   // passou em branco: outro tenta
    (this.stats.air = this.stats.air || {})[a.name] = (this.stats.air[a.name] || 0) + 1; }
  near(p, P) { const q = this.at(this.t); return !P || hyp(q[0] - P[0], q[1] - P[1], q[2] - P[2]) < 0.75; }
  busy(p) { const a = p.act; return !!a && a.name !== "split" && !(a.c.ball && !a.ritual && a.t > (a.c.ball.hit || 0) + 0.45 && !/dive|roll|dig_foot|spike|block|^al_|ft_(shark|aguia)/.test(a.name)); }
  isHuman(p) { return this.o.mode === "team" ? p.T.i === 0 : p === this.human; }
  // ---------------------------------------------------------------- escolher quem toca e como
  // melhor jeito de um jogador chegar na bola com uma das animações da lista [nome, preço]; margem < 0 = não chega
  option(p, list, yawOf, S = this.ball.shot, late = 0) {
    let best = null; const v = p.T.i || !this.isHuman(p) ? this.pique(p) : 5.2 * (1 + 0.3 * this.dif(p, "velocidade")), fast = S.speed > 13;
    for (const [name, price] of list) {
      const c = this.clip(p, name), tb = this.downAt(this.height(p, name), S); if (tb == null || tb < this.t + 0.02) continue;
      const P = this.at(tb, S), yaw = yawOf(name, P), r = this.reach(p, c, yaw), dx = P[0] - r[0] - p.x, dz = P[2] - r[1] - p.z, d = hyp(dx, dz), m = this.meet(c), left = tb - this.t;
      if (left < m * 0.2 || p.T.s * P[2] < 0.12) continue; const slack = name === "dig_roll" ? (this.tem(p, "rolamento") ? 0.95 : 0.6) : /dive/.test(name) ? (this.tem(p, "peixinho") ? 1.15 : 0.95) : (name === "dig_foot" && this.tem(p, "p_pe") ? 0.95 : /^al_|ft_letra/.test(name) ? 1.35 : /^ft_/.test(name) ? 1.2 : fast ? 0.85 : 0.65) + (this.tem(p, "p_areia") ? 0.12 : 0), go = Math.max(0, left - m - late), margin = v * go + slack + (left < m ? (left - m) * 0.4 : 0) - d;
      const cost = price + d * 0.22 + (margin < 0 ? 6 - margin * 4 : 0); if (!best || cost < best.cost) best = { p, name, tb, P, yaw, stand: { x: P[0] - r[0], z: P[2] - r[1] }, d, margin, cost, start: tb - m, max: slack + 0.1 };
    }
    return best;
  }
  pique(p) { return this.speed(p) * 1.06; }   // arrancada para salvar uma bola
  speed(p) { return p.attrs ? 4.8 + this.sk(p, "velocidade") * 1.35 : 5.1 + p.T.skill * 0.9; }
  faceYaw(p, x, z) { return Math.atan2(-(x - p.x), -(z - p.z)); }
  receiveOption(p, S, only) {
    const from = S.p, fast = S.speed > 13, third = !only && this.touch.team === p.T.i && this.touch.n === 2, list = only || third && [["set", -0.15], ["bump", 0.2], ["dig_R", 0.5], ["dig_L", 0.5], ["dig_foot", 2.0], ["dive", 1.5]] || [["bump", 0], ["dig_R", 0.35], ["dig_L", 0.35], ...(fast ? [["dig_roll", 0.3]] : [["dig_set", S.kind === "serve" ? 0.6 : 0.3]]), ["dig_foot", 2.0], ["dive", 1.3]];   // pé: só quando a manchete não chega a tempo
    const praia = only || !p.esp ? [] : GOLPE_PRAIA.filter(([id]) => this.tem(p, id)); if (praia.length) list.push(...praia.map(([, clip, preco]) => [clip, preco]));   // aprendidos na praia: só quando o jeito normal não chega
    const base = third ? (p.T.i ? Math.PI : 0) : Math.atan2(-(from[0] - S.land[0]), -(from[2] - S.land[2]));   // terceira bola: de frente para a rede
    return this.option(p, list, (n, P) => (/dive|foot/.test(n) ? this.faceYaw(p, P[0], P[2]) : /^al_/.test(n) ? base + Math.PI : base), S);
  }
  // levantador de lado para a rede, olhando a entrada (ponta esquerda)
  setYaw(T) { return T.s > 0 ? Math.PI / 2 : -Math.PI / 2; }
  setOption(p, S, clip = "set") {
    const T = p.T, y = this.setYaw(T), z = Math.abs(S.mid[2]), hands = !(p.base === "libero" && z < LINE3 + 0.2);   // líbero na zona de ataque levanta de manchete (de toque, ninguém poderia atacar acima da rede)
    return this.option(p, [[clip, 0], ["set_broken", z > 2.2 ? 0.1 : 0.9], ["set_onehand", z < 0.62 ? -0.3 : 1.1], ["set_bump", 1.2], ["set_foot", 2.0], ["set_dive", 2.4], ...(this.tem(p, "p_cabeca") ? [["ft_cabeca_lev", 1.7]] : [])].filter(([n]) => (n !== "set_onehand" || z < 1) && (hands || /bump|dive|foot|ft_/.test(n))), (n, P) => (/dive|foot/.test(n) ? this.faceYaw(p, P[0], P[2]) : y), S);
  }
  // chamado a cada toque na bola: cada time decide o próximo passo
  plan() {
    const S = this.ball.shot; if (this.state !== "rally") return; const T = this.teams[S.side], O = this.teams[1 - S.side];
    O.next = null; T.next = null; if (S.kind !== "set") this.attackT = null; T.planSet = null;
    const n = this.touch.team === T.i ? this.touch.n : 0;
    if (S.kind !== "set") for (const X of this.teams) X.attack = null;
    T.phase = "attack"; O.phase = "defend"; if (O.swap) this.roles(O); T.n = n; this.touchTeam = T.i; if (n >= 3) { this.cancelRuns(); return; }
    if (S.kind === "set") { this.planSpike(T); this.cancelRuns(); return; }
    const out = Math.abs(S.land[0]) > W + 0.12 || Math.abs(S.land[2]) > L + 0.12, sure = Math.max(Math.abs(S.land[0]) - W, Math.abs(S.land[2]) - L) > 0.25 + this.rnd() * 0.5 - this.media(T, "leitura") * 0.25;
    T.leave = n === 0 && S.kind !== "soft" && S.kind !== "block" && out && sure && this.lastTeam !== T.i;
    T.react = this.t + (n === 0 && S.speed > 12 ? 0.2 - 0.08 * this.media(T, "leitura") : 0.06); this.cancelRuns();
  }
  // quem começou a passada para uma bola que não saiu como o combinado para antes de saltar
  cancelRuns() { for (const p of this.players) { const a = p.act; if (p.on && a?.name.startsWith("spike") && !a.human && !a.finta && !a.done && p.T.attack?.p !== p && a.t < a.c.jump[0] - 0.06) p.act = null; } }
  chooseNext(T) {
    const S = this.ball.shot, n = T.n, c = this.court(T).filter((p) => !(this.touch.team === T.i && this.touch.p === p)); let best = null;
    const take = (q, extra = 0) => { if (!q) return; q.cost += extra; if (!best || q.cost < best.cost) best = q; };
    if (n === 1) {
      // armação completa só com quem levanta inteiro na bola; qualquer outro caso é bola de segurança. No 6x0 levanta quem chega primeiro
      const idle = c.filter((p) => !this.busy(p)); let st = idle.find((p) => p.role === "setter") || idle.find((p) => p.spare); if (T.form === "6x0") { let bd = 1e9; for (const p of idle) { const o = this.setOption(p, S, "set"); if (o && o.d < bd) { bd = o.d; st = p; } } }
      const good = hyp(S.mid[0] - T.s * SPOT.lx, S.mid[2] - T.s * SPOT.ly) < 1.6, duty = st && this.beginner && this.isHuman(st) && T.form !== "6x0"; let kind = st && T.planSet && !T.planSet.safe && T.planSet.p !== st ? T.planSet : good && st ? this.pickSet(T, S, st) : null;
      if (kind) { const o = this.setOption(st, S, SETS[kind.type].clip); if (o && o.margin >= 0 && o.name === SETS[kind.type].clip) take(o); else kind = null; }
      if (!kind) { best = null; for (const p of idle) { const o = this.setOption(p, S, "set"); take(o, p !== st ? 0.3 : duty && o?.margin > -1 ? -9 : T.form === "6x0" ? -2 : -0.5); } kind = this.safeSet(T, S, best?.p); }   // iniciante: a segunda bola é sempre do levantador, se der para chegar
      T.planSet = kind;
    } else for (const p of c) if (!this.busy(p) && !(n === 0 && S.kind === "serve" && p.role === "setter")) take(this.receiveOption(p, S), p.role === "setter" && n === 0 ? 1 : p.role === "libero" && n === 0 ? -0.25 : n === 2 && p === this.attackNow?.p ? -0.4 : 0);
    if (!best) return null; best.n = n; best.human = this.isHuman(best.p); return best;
  }
  // a pessoa pediu a bola: o levantador manda para ela. O primeiro toque repete a última bola que ela pediu; de novo, passa para a próxima
  // o que dá para pedir: as bolas da função dela e as do lugar em que o rodízio a deixou, menos as que ela ainda não liberou na carreira
  sabe(p, t) { return !p.golpes || p.golpes.includes(t); }
  tenta(p, t) { return this.sabe(p, t) || p.ousou === t || this.forcando(p); }   // forçando, dá para tentar a bola que ainda não sabe
  // lado da rede em que a pessoa está de verdade: -1 entrada, 1 saída, 0 meio
  ladoDe(p) { const x = p.T.s * p.x; return x < -1 ? -1 : x > 1 ? 1 : { outside: -1, opposite: 1, setter: 1 }[p.base] || 0; }
  // bola de ponta só do lado em que está, para não entrar na frente do outro atacante; as do meio são da função ou da posição 3. No fundo: direita só na direita, pipe só no meio ou na esquerda
  callTypes(p) {
    const l = this.ladoDe(p); if (!p.front) return (p.T.s * p.x > 1.3 ? ["right"] : ["pipe", "pipe0"]).filter((t) => this.tenta(p, t));
    const meio = p.base === "middle" ? ["quick", "quick0", "shootM", "quickB", "china", "chinaF"] : p.pos === 2 ? ["quick", "shootM", "quickB"] : [], ponta = l < 0 ? ["high", "shoot"] : l > 0 ? ["back", "shootB"] : [];
    return (p.base === "middle" ? [...meio, ...ponta] : [...ponta, ...meio]).filter((t) => this.tenta(p, t));
  }
  // pediu de um lado e foi para o outro antes do levantamento: vale a bola igual do lado novo
  pedidoAgora(p, t) { const L = this.callTypes(p), o = { high: "back", back: "high", shoot: "shootB", shootB: "shoot", right: "pipe", pipe: "right", pipe0: "right" }[t]; return L.includes(t) || !L.length ? t : L.includes(o) ? o : L[0]; }
  callBall(p) {
    const T = p.T, N = T.next, S = this.ball.shot, av = (name) => this.emit("aviso", { name });
    if (this.o.mode !== "player") return av("No modo time, quem levanta é você"); if (p.base === "libero") return av("O líbero não ataca"); if (p === this.server && this.state === "serve") return;
    if (this.state === "rally" && ((T.n >= 2 && this.touch.team === T.i) || S?.kind === "set" && S.side === T.i || (N?.n === 1 && (N.started || N.p === p)))) return av("Tarde para pedir");
    const L = this.callTypes(p), k = L.indexOf(p.pediu); if (!L.length) return av("Ataque do fundo ainda não liberado, só forçando"); p.pediu = L[T.call === p ? (k + 1) % L.length : Math.max(0, k)]; T.callTipo = p.pediu; T.call = p; const novo = !this.sabe(p, p.pediu); p.ousou = novo ? p.pediu : null; this.emit("pede", { p, name: "Pediu: " + SETS[p.pediu].name + (novo ? ", forçando" : "") });
    if (T.n === 1 && this.touch.team === T.i && N?.n === 1) { if (T.attack?.guess) T.attack = null; T.planSet = null; T.next = null; this.cancelRuns(); }   // a armação já estava combinada: refaz
  }
  called(T, by) { const p = T.call; return p && p.on && p !== by && p.base !== "libero" && !/dive|roll|fall|dig_foot/.test(p.act?.name || "") ? p : null; }
  safeSet(T, S, by) { const k = this.called(T, by); if (k) return { type: (this.ladoDe(k) || (T.s * S.mid[0] > 1.8 ? 1 : -1)) > 0 ? "safeR" : "safe", p: k, safe: true }; const c = this.court(T).filter((p) => p !== this.touch.p && p !== by && p.front), l = c.find((p) => p.role === "outside" && !p.spare), r = c.find((p) => p.role === "opposite" && !p.spare), x = T.s * S.mid[0], right = r && (!l || x > 1.8); return { type: right ? "safeR" : "safe", p: right ? r : l || c.find((p) => p.role === "middle"), safe: true }; }
  pickSet(T, S, by) {   // escolha do levantador do computador
    const k = this.called(T, by); if (k) return { type: this.pedidoAgora(k, T.callTipo), p: k };
    const c = this.court(T).filter((p) => p !== by), front = (r) => c.find((p) => p.role === r && p.front && !p.spare && !(this.busy(p) && p.act.name !== "bump")), good = true, w = [], basica = BASICAS.includes(T.form);   // time de escola: bola alta nas pontas e, de vez em quando, uma no meio
    const add = (type, p, k) => { if (p && !this.sabe(p, type)) return; if (p && p !== this.touch.p) w.push([type, p, this.isHuman(p) && this.o.mode === "player" ? k * 3 : k]); else if (p) w.push([type, p, k * 0.5]); };
    add("high", front("outside"), good ? 0.8 : 1.6); if (basica) add("quick", front("middle") || c.find((p) => p.base === "middle" && p.front && !this.busy(p)), 0.22); else if (good) { add("shoot", front("outside"), 0.7); add("quick", front("middle"), 0.75); add("china", front("middle"), front("opposite") ? 0.12 : 0.4); add("chinaF", front("middle"), 0.14); add("shootM", front("middle"), 0.2); add("quickB", front("middle"), 0.12); add("shootB", front("opposite"), 0.3); add("pipe", c.find((p) => p.role === "outside" && !p.front), 0.4); if (hyp(S.mid[0] - T.s * SPOT.lx, S.mid[2] - T.s * SPOT.ly) < 1.1) { const k = 0.4 + (by.sk || 0.5); add("quick0", front("middle"), 0.32 * k); add("pipe0", c.find((p) => p.role === "outside" && !p.front), 0.22 * k); } if (T.form === "5x1" || T.form === "6x0") add("right", c.find((p) => p.role === "opposite" && !p.front), 0.5); }
    add("back", front("opposite"), good ? 0.9 : 0.5); if (!basica && !front("outside") && !front("opposite")) add("pipe", c.find((p) => p.role === "outside" && !p.front), 0.5);
    let r = this.rnd() * w.reduce((s, x) => s + x[2], 0); for (const x of w) if ((r -= x[2]) <= 0) return { type: x[0], p: x[1] }; return { type: "high", p: w[0]?.[1] };
  }
  attackerFor(T, type) {
    const c = this.court(T).filter((p) => p !== this.touch.p), f = (r, fr) => c.find((p) => p.role === r && p.front === fr && !p.spare);
    return (/quick|china|shootM/.test(type) ? f("middle", true) : type === "back" || type === "shootB" || type === "safeR" ? f("opposite", true) || f("outside", true) : /^pipe/.test(type) ? f("outside", false) || f("opposite", false) : type === "right" ? f("opposite", false) || f("outside", false) : f("outside", true)) || f("outside", true) || f("opposite", true) || f("middle", true) || c.find((p) => p.role !== "libero" && p.role !== "setter" && !p.spare) || c.find((p) => p.base !== "libero");
  }
  setTarget(T, type, p, from) { const s0 = (t) => !FUNDO3.test(t);   // ponto em que o atacante bate
    if (!p.front && s0(type)) type = "pipe"; const s = SETS[type], c = this.clip(p, s.atk + "_diag"), y = this.point(c)[2] * p.h + this.salto(p); let lx = s.lx, ly = s.ly; if (/^quick0?$/.test(type) && from) lx = clamp(T.s * from[0] - 0.95, -2, 1.6); if (type === "shootM" && from) lx = clamp(T.s * from[0] - 2.3, -2.9, 0.4); if (type === "quickB" && from) lx = clamp(T.s * from[0] + 0.95, -1, 2.9); if (type === "chinaF" && from) lx = clamp(T.s * from[0] - 1.4, -2.2, 1); const w = this.loc(T, lx, ly); return [w.x, y, w.z];
  }
  // ---------------------------------------------------------------- toques
  passHit(p, P, a) {
    const T = p.T, S = this.ball.shot || this.ball.last, n = this.register(p), hum = this.isHuman(p), sp = S ? S.speed : 8, src = this.src, srv = S?.kind === "serve", k = this.tec(p, srv ? "recepcao" : "defesa"), h = hum ? this.mao(p, srv ? "recepcao" : "defesa") : 1; let q = a.q; if (n === 1) { p.box[srv ? "rec" : "dig"]++; this.src = src ? { ...src, by: p } : null; }
    if (!hum) q *= 0.7 + 0.35 * k; const hard = clamp((sp - 9.5) / (S?.kind === "spike" ? 7.5 : 11), 0, 1); q -= hard * (0.42 - 0.22 * k) + (/dive|roll/.test(a.name) && !(a.name === "dig_roll" && this.tem(p, "rolamento")) ? 0.14 : a.name === "dig_foot" ? (this.tem(p, "p_pe") ? 0.1 : 0.24) : /^(ft|al)_/.test(a.name) ? 0.2 : 0) + this.rnd() * 0.16 + Math.min(0.2, hyp(...a.corr) * 0.12);
    if (S?.quebra) q -= S.quebra * (1.12 - 0.6 * k + this.gauss() * 0.25) * (hum ? 0.6 : 1);   // bola passada no buraco: chega correndo e o passe sai pior
    let miss = clamp(hard * (srv ? 0.75 : 1.12) + (srv ? 0.05 + S.wob * 0.12 : 0) - 0.34 * (p.attrs ? NEUTRO : k) - (hum ? q * 0.25 : 0), 0.015, 0.76); if (p.attrs) miss = clamp(miss - (k - NEUTRO) * (0.12 + (hum ? 0.4 : 0.25) * hard), 0.01, 0.9); if ((srv && this.tem(p, "manchete")) || (a.name === "dig_roll" && this.tem(p, "rolamento"))) miss *= 0.6; if (a.name === "dig_foot" && !this.tem(p, "p_pe")) miss = Math.min(0.9, miss + 0.14); if (/^(ft|al)_/.test(a.name)) miss = Math.min(0.9, miss + 0.1); if (hard > 0.3 && this.tem(p, "p_reflexo")) miss *= 0.8; if (/dive/.test(a.name)) miss = Math.min(0.92, miss + 0.1 + 0.16 * hard);   // salvou no limite: sai torta this.emit("hit", { kind: "pass", power: 0.3 + hard * 0.5, p });
    if (this.rnd() < miss) { const an = this.rnd() * 6.28, bad = this.rnd() < 0.5 + 0.28 * hard, r = bad ? 5 + this.rnd() * 5 : 2.5 + this.rnd() * 4; if (bad && hard > 0.3 && this.rnd() < 0.07) { this.shoot(P, [P[0] + Math.cos(an) * r * 0.8, RB, P[2] + T.s * (this.rnd() * 5 - 1)], 2.9 + this.rnd() * 0.45, { kind: "pass", by: p, solta: true }); return; } if (bad) { this.shoot(P, [P[0] + Math.cos(an) * r, RB, P[2] + T.s * (this.rnd() * 8 - 1)], 0.7 + this.rnd() * 0.5, { kind: "pass", by: p }); return; }   // espirrou forte: só com muita corrida
      this.shoot(P, [P[0] + Math.cos(an) * r, RB, P[2] + T.s * (this.rnd() * 6 - 1)], 1.05 + this.rnd() * 0.6, { kind: "pass", by: p }); return; }
    let t; if (n >= 3) { this.sendOver(p, P, hum); return; }
    if (hum && !this.beginner && !this.input?.autoPass) t = this.aimOwn(P); else t = this.loc(T, SPOT.lx, SPOT.ly);
    const e = ((1 - clamp(q, 0, 1)) * (S?.quebra ? 3.6 : 2.6) * h + 0.9 * Math.max(0, h - 1)) * (srv && this.tem(p, "manchete") ? 0.7 : 1); t.x += this.gauss() * e; t.z += T.s * Math.abs(this.gauss()) * e * 0.9; t.z = T.s * clamp(t.z * T.s, 0.35, 9); t.x = clamp(t.x, -5, 5); if (n === 1 && srv) { const d = hyp(t.x - T.s * SPOT.lx, t.z - T.s * SPOT.ly); p.box.recQ += d < 1.1 ? 3 : d < 2.4 ? 2 : 1; }
    this.shoot(P, [t.x, 2.0, t.z], 1.25 + 0.25 * this.rnd() + 0.04 * hyp(t.x - P[0], t.z - P[2]), { kind: "pass", by: p });
  }
  setHit(p, P, a, type) {
    const T = p.T, n = this.register(p), hum = this.isHuman(p); this.emit("hit", { kind: "set", power: 0.3, p }); const olho = p.T.i === 1 && this.human?.on && this.human.front && this.tem(this.human, "olho");
    const poor = /bump|dive|broken|onehand|foot|ft_/.test(a.name), ly = T.s * P[2]; if (type !== "over" && (poor || (!hum && p.role !== "setter" && !p.spare && T.form !== "6x0")) && type !== "safeR") type = "safe" === type ? type : T.planSet?.safe ? T.planSet.type : this.safeSet(T, { mid: P }).type;
    let at = null; if (type !== "over") { at = (!hum && this.called(T, p)) || (T.planSet?.type === type && T.planSet.p !== p && T.planSet.p) || this.attackerFor(T, type); if (!at || at === p) type = "over"; }
    // sem como levantar com segurança (caído, longe demais da rede ou fora da quadra): passa para o outro lado
    if (!hum && type !== "over") { const d = hyp(P[0] - T.s * SETS[type].lx, P[2] - T.s * SETS[type].ly); if (a.name === "set_dive" || (a.name === "set_bump" && d > 6.2) || ly > 7.6 || Math.abs(P[0]) > 5.6 || (poor && a.q < 0.45)) type = "over"; }
    if (n >= 3 || type === "over") { this.sendOver(p, P, hum); return; }
    if (!at.front && !FUNDO3.test(type)) type = "pipe";
    // minus tempo só com o atacante já na passada. Sem isso, o levantador muda a bola
    const X = at.act?.name.startsWith("spike") ? at.act : null; if (MENOS.test(type) && !(X && (X.ok || X.t > X.c.jump[0] - 0.06))) { if (X) at.act = null; if (type === "pipe0") type = "pipe"; else if (this.isHuman(at)) { const o = this.attackerFor(T, "high"); type = "high"; if (o && o !== p) at = o; if (!at.front) type = "pipe"; } else type = "quick"; }
    const s = SETS[type], h = hum ? this.mao(p, "levantamento") : 1, q = clamp((hum ? a.q : 0.74 + 0.26 * this.tec(p, "levantamento")) - (a.name === "set_foot" ? (this.tem(p, "p_pe") ? 0.22 : 0.4) : poor ? 0.22 : 0), 0.2, 1), e = (((1 - q) * (/quick|shootM/.test(type) ? 0.5 : 0.95) + 0.06) * h + 0.45 * Math.max(0, h - 1)) * ((/back|china|right|B$/.test(type) && this.tem(p, "costas")) || (/shoot|quick/.test(type) && this.tem(p, "maorapida")) ? 0.5 : 1), back = !at.front;
    const Q = this.setTarget(T, type, at, P); Q[0] = clamp(Q[0] + this.gauss() * e, -4.2, 4.2); Q[2] = T.s * clamp(T.s * Q[2] + this.gauss() * e * 0.55, back ? 2.05 : 0.6, back ? 3 : 2.6); p.box.set++; this.setBy = p; this.setQ = p.attrs ? clamp(0.22 - e, -0.3, 0.2) : 0; this.attackNow = { p: at, type }; T.planSet = null; T.call = null; if (olho) this.emit("pede", { p, name: "Vem " + s.name });
    const far = hyp(Q[0] - P[0], Q[2] - P[2]); const meta = MENOS.test(type) ? [this.t + s.T, Q[1]] : null; this.shoot(P, Q, s.T * (meta || /quick|shootM/.test(type) ? 1 : 0.97 + 0.08 * this.rnd()) + (type === "safe" || type === "safeR" || type === "high" || type === "back" ? Math.max(0, far - 4) * 0.05 : 0), { kind: "set", by: p, meta });
  }
  // devolver sem atacar: alto e no fundo, de preferência longe do meio
  sendOver(p, P, hum) {
    p.T.call = null; const sem = !hum || p.passa, t = sem ? this.quebra(p, P) : this.aimOver(P), Q = [clamp(t.x, -4.2, 4.2), RB, t.z]; p.passa = false;
    const alta = P[1] > 2 ? 1.34 : P[1] > 1.4 ? 1.42 : 1.5; this.shoot(P, Q, this.overT(P, Q, (sem ? alta : 1.45) + 0.03 * Math.abs(P[2]), 9.81, sem ? 0.3 : 0.45), { kind: "over", by: p }); if (sem) this.ball.shot.quebra = clamp(t.d / 3, 0.35, 1);
  }
  // sem ataque, a bola vai onde atrapalha o passe: longe de todo mundo, em quem recebe pior ou em cima do levantador
  quebra(p, P) {
    const O = this.teams[1 - p.T.i], L = O.players.filter((o) => o.on); let m = null, mn = -1e9;
    for (let i = 0; i < 7; i++) { const x = (this.rnd() * 2 - 1) * 3.7, z = -p.T.s * (i < 2 ? 2.6 + this.rnd() * 1.6 : 5.4 + this.rnd() * 2.8); let d = 99, q = null; for (const o of L) { const k = hyp(o.x - x, o.z - z); if (k < d) { d = k; q = o; } } const n = Math.min(d, 3.2) + (q ? (q.role === "setter" ? 1.1 : 0) - 1.4 * (this.tec(q, "recepcao") - 0.5) : 0) - 0.05 * hyp(x - P[0], z - P[2]) + this.rnd() * 0.8; if (n > mn) { mn = n; m = { x, z, d }; } }
    return m;
  }
  // melhor ataque que ainda dá tempo de fazer com esse levantamento (ou null)
  attackOption(p, type, S, yaw) {
    const back = !p.front, list = back ? ["spike_pipe"] : /quick|china|shootM/.test(type) ? [SETS[type].atk] : [Math.abs(S.mid[2]) > 3.4 ? "spike_run" : SETS[type].atk, "spike_shoot", "spike_quick", "spike_middle"], side = this.rnd() < 0.62 ? "_diag" : "_line"; let best = null;
    for (const b of list) { const name = b + side, tb = this.downAt(this.height(p, name), S); if (tb == null || tb <= this.t) continue; const P = this.at(tb, S), ly = p.T.s * P[2]; if (ly < 0.28 || ly > (back ? 5.5 : 4.2) || (back && ly < 1.9) || Math.abs(P[0]) > 4.9) continue;
      const c = this.clip(p, name), m = this.meet(c), r = this.reach(p, c, yaw), d = hyp(P[0] - r[0] - p.x, P[2] - r[1] - p.z), left = tb - this.t, slack = this.speed(p) * Math.max(0, left - m) + 1.15 + (left < m ? (left - m) * 3 : 0) - d; if (slack >= 0) return { name, tb, P, slack, ly }; }   // a passada completa tem preferência; as curtas são para quando não dá tempo
    return best;
  }
  // a pessoa não chega na bola para atacar nem com a passada mais curta
  longe(p, S, tb, W, folga = this.beginner ? 1.45 : 0.55) {
    const back = !p.front, yaw = W?.p === p ? W.yaw : this.faceYaw(p, S.mid[0], S.mid[2] - 1.2 * p.T.s), sobra = folga;
    for (const b of back ? ["spike_pipe"] : ["spike_run", "spike_quick", "spike_shoot", "spike_middle"]) { const c = this.clip(p, b + "_diag"), t = this.downAt(this.height(p, b + "_diag"), S) ?? tb, P = this.at(t, S), m = this.meet(c), left = t - this.t, r = this.reach(p, c, yaw, clamp(m - left, 0, m * 0.8)); if (left > 0.12 && this.speed(p) * Math.max(0, left - m) + 1.15 - hyp(P[0] - r[0] - p.x, P[2] - r[1] - p.z) >= -sobra) return false; }
    return true;
  }
  planSpike(T) {   // o levantamento saiu: quem ataca, quando e onde
    const { p, type } = this.attackNow, s = SETS[type], S = this.ball.shot, yaw = s.yaw + (T.i ? Math.PI : 0), hum = this.isHuman(p), run = p.act?.name.startsWith("spike") && (!hum || p.act.auto); T.n = this.touch.n; T.react = this.t + 0.05; T.attack = null; let A = null; const stop = () => { if (p.act && p.act.t < p.act.c.jump[0] - 0.05) p.act = null; else if (p.act) p.act.hit = null; };
    if (run) { const name = p.act.name, tb = this.downAt(this.height(p, name), S); if (tb != null) { const P = this.at(tb, S); this.retarget(p, tb, P); if (p.act.ok && T.s * P[2] > (p.front ? 0.28 : 1.9)) { A = { name, tb, P, slack: 1, ly: T.s * P[2] }; p.act.hit = (B, a) => this.spikeHit(p, B, a); } else stop(); } else stop(); }
    if (!A && !run) A = this.attackOption(p, type, S, yaw); if (!A && hum && !(this.touch.n === 2 && !p.act && !p.buf && !/quick|china|shootM/.test(type) && this.longe(p, S, S.tf, { p, yaw }))) { const name = (p.front ? "spike_run" : "spike_pipe") + "_diag", tb = this.downAt(this.height(p, name), S); if (tb != null) A = { name, tb, P: this.at(tb, S), slack: 0, ly: 1 }; }
    if (!A) { this.attackT = null; return; }   // não dá para atacar: alguém passa de toque ou de manchete
    T.attack = { p, type, name: A.name, tb: A.tb, P: A.P, yaw, slack: A.slack, human: hum, started: !!p.act?.hit && run, tip: !hum && (A.ly < 0.45 || A.slack < 0.25 || (A.ly > 3.1 && p.front && this.rnd() < 0.5)) };
    this.attackT = { tb: A.tb, x: A.P[0], z: A.P[2], team: T.i, type, seen: this.t + (/quick|shootM|pipe0/.test(type) ? 0.1 : 0.28) - 0.1 * this.media(this.teams[1 - T.i], "leitura", this.court(this.teams[1 - T.i]).filter((x) => x.front)) - (this.teams[1 - T.i].players.some((x) => x.on && x.front && this.tem(x, "olho")) ? 0.12 : 0) };
  }
  spikeHit(p, P, a) {
    const T = p.T, hum = this.isHuman(p), n = this.register(p), k = this.tec(p, "ataque"), tp = this.attackNow?.p === p ? this.attackNow.type : "", craque = (/china/.test(tp) && this.tem(p, "china")) || (!p.front && this.tem(p, "pipe")) || (/shoot|quick/.test(tp) && this.tem(p, "rapida")), h = (hum ? this.mao(p, "ataque") : 1) * (craque ? 0.8 : 1); void n; p.box.atk++; this.src = { kind: "spike", p, set: this.setBy }; const boa = this.setBy ? this.setQ : 0; this.setBy = null;
    if (!p.front && a.jumpLy != null && a.jumpLy <= LINE3 && P[1] + RB > this.net) { this.emit("hit", { kind: "spike", power: 0.6, p }); this.fault = true; this.point_(1 - T.i, "Falta: ataque do fundo na linha dos 3"); this.fault = false; return; }
    let q, tgt, sp = { opposite: 25.5, outside: 24, middle: 23.5 }[p.role] || 20, kind = "spike"; const nv = 0.5 * this.dif(p, "potencia") + 0.75 * this.dif(p, "ataque"), f = 1 + (hum ? 1 : FORCA) * ((hum && nv < 0 ? nv * 0.5 : nv) + 0.35 * boa) * (craque ? 1.07 : 1); let g = (hum ? 24 : 18) * f * f; sp *= f;   // mais força com mais efeito: passa a rede na mesma altura e chega antes
    if (hum) {
      const e = a.swing == null ? null : Math.abs(a.swing - (a.c.ball.hit - 0.1)); if (e == null && !this.beginner) { this.undo(); return; }
      q = e == null ? 0.6 : clamp(1.05 - e * 2.6 * h, 0.25, 1); tgt = this.aimOver(P); sp *= 0.72 + 0.3 * q; if (a.tip) { kind = "tip"; }
    } else {
      q = clamp(0.58 + 0.36 * k + this.gauss() * 0.26 + 0.25 * boa, 0.1, 1); const dir = P[0] > 0.8 ? -1 : P[0] < -0.8 ? 1 : this.rnd() < 0.5 ? 1 : -1, diag = a.name.endsWith("diag");
      tgt = diag ? { x: dir * (1.4 + this.rnd() * 2.4), z: -T.s * (4.2 + this.rnd() * 4) } : { x: Math.abs(P[0]) > 0.8 ? -dir * (3 + this.rnd()) : this.gauss() * 2, z: -T.s * (6 + this.rnd() * 2.6) }; const wall = this.teams[1 - T.i].players.filter((o) => o.on && o.act?.block); if (wall.length && this.rnd() < 0.45 + 0.5 * k) {   // procura o buraco: mais fechada, mais aberta ou por fora do bloqueio
        const at = (t) => P[0] + (t.x - P[0]) * Math.abs(P[2]) / (Math.abs(P[2]) + Math.abs(t.z)), gap = (t) => Math.min(...wall.map((o) => Math.abs(o.x + o.T.s * (o.act.arm || 0) - at(t)))); let bg = gap(tgt); for (let i = 0; i < 6; i++) { const t = { x: clamp(this.gauss() * 6, -4.1, 4.1), z: -T.s * (3.4 + this.rnd() * 5) }, g = gap(t); if (g > bg) { bg = g; tgt = t; } } }
      if (a.tip || this.rnd() < 0.07) { kind = "tip"; tgt = { x: P[0] * 0.7 + this.gauss() * 2, z: -T.s * (1.8 + this.rnd() * 1.4) }; }
    }
    const novo = hum && !!tp && !this.sabe(p, tp), fo = kind !== "tip" && (this.forcou(p, a, 0.09) || novo), F = novo ? 1 : FORCADO.ataque; p.ousou = null; if (fo) { q = Math.max(0.05, q - FORCADO.perde * (hum ? 1 : 0.6)); sp *= F; g *= F * F; } if (novo) q = Math.max(0.05, q - FORCADO.novo);   // golpe que ainda não sabe: sem ganho de velocidade e com mais erro
    a.done = true; const e = (1 - q) * (hum ? 1.9 : 2.7) * h + 0.12 + (fo ? FORCADO.abre[hum ? 0 : 1] : 0) + (novo ? FORCADO.solta : 0) + 1.1 * Math.max(0, h - 1); tgt.x += this.gauss() * e; tgt.z -= T.s * this.gauss() * e;
    const Q = [tgt.x, RB, tgt.z], d = hyp(Q[0] - P[0], Q[2] - P[2]);
    if (kind === "tip") { const d = this.tem(p, "largada"); this.shoot(P, Q, this.overT(P, Q, d ? 0.62 : 0.75, 9.81, d ? 0.22 : 0.35), { kind, by: p }); if (d) this.teams[1 - T.i].react += 0.22; }
    else this.shoot(P, Q, this.overT(P, Q, d / sp, g, 0.14 - this.rnd() * (1 - q) * 0.45 - (fo ? this.rnd() * 0.12 : 0)), { g, kind, by: p }); this.ball.shot.forca = fo;
    if (MENOS.test(tp) || T.enganou) { this.ball.shot.quebra = 0.2 + (MENOS.test(tp) ? 0.12 : 0) + (T.enganou ? 0.12 : 0); this.teams[1 - T.i].react += 0.06; } T.enganou = false;   // a defesa ainda estava se armando
    this.emit("hit", { kind, power: kind === "tip" ? 0.3 : clamp(this.ball.shot.speed / 25, 0.5, 1), p });
  }
  undo() { this.touch.n = Math.max(0, this.touch.n - 1); }
  // ---------------------------------------------------------------- mira (para onde a câmera olha)
  aimDir() { const y = this.input?.aimYaw ?? 0; return [-Math.sin(y), -Math.cos(y)]; }
  // levantamento baixo demais para cortar: quem aprendeu na praia ainda ataca com o pé
  chute(p, S, take) {
    if (!p.esp || p.base === "libero") return false; const L = CHUTE_PRAIA.filter(([id]) => this.tem(p, id)); if (!L.length) return false; const o = this.option(p, L.map(([, clip, x]) => [clip, x]), (n) => (/^al_/.test(n) ? Math.PI : 0), S); if (!o || p.T.s * o.P[2] > 4.5 || (!p.front && p.T.s * o.P[2] < LINE3 && o.P[1] > this.net)) return false;
    return take(o, (P) => { this.register(p); p.box.atk++; this.setBy = null; this.src = { kind: "spike", p }; this.emit("hit", { kind: "spike", power: 0.7, p }); this.emit("aviso", { name: CHUTE_PRAIA.find(([, c]) => c === o.name)[3] }); const t = this.aimOver(P), Q = [clamp(t.x + this.gauss() * 0.5, -4.6, 4.6), RB, t.z + this.gauss() * 0.6]; this.shoot(P, Q, this.overT(P, Q, 0.5 + 0.05 * hyp(Q[0] - P[0], Q[2] - P[2]), 9.81, 0.12), { kind: "tip", by: p }); this.teams[1 - p.T.i].react += 0.15; });
  }
  // iniciante na tela de toque (input.auto): o ataque vai sozinho para o melhor ponto. O saque continua com a mira da pessoa
  miraSo() { return !!this.input?.auto && this.beginner && this.state === "rally"; }
  melhorPonto(P) {   // longe de quem defende, por fora do bloqueio e com folga das linhas. Sem sorteio, para dar igual em todos os aparelhos
    const i = this.meu(), s = this.teams[i].s, D = this.court(this.teams[1 - i]); let best = -99, o = null;
    for (let x = -3.6; x < 3.7; x += 0.6) for (let d = 3; d < 8.1; d += 0.5) {
      const z = -s * d, nx = P[0] + (x - P[0]) * Math.abs(P[2]) / (Math.abs(P[2]) + d); let v = 9;
      for (const q of D) { const rede = Math.abs(q.z) < 1.6; v = Math.min(v, hyp(q.x - x, q.z - z) * (rede ? 1.3 : 1)); if (rede && (q.front || q.act?.block)) v -= 2.5 * Math.max(0, 0.75 - Math.abs(q.x - nx)); }
      v -= 0.18 * hyp(x - P[0], z - P[2]);   // bola curta chega antes
      if (v > best) { best = v; o = { x, z }; }
    }
    return o;
  }
  // quem joga do lado de lá (um contra o outro) mira com a quadra virada
  aimOver(P) { if (this.miraSo()) return this.melhorPonto(P); if (!this.meu()) return this.miraLa(P); const o = this.miraLa([-P[0], P[1], -P[2]]); return { x: -o.x, z: -o.z }; }
  aimOwn(P) { if (!this.meu()) return this.miraCa(P); const o = this.miraCa([-P[0], P[1], -P[2]]); return { x: -o.x, z: -o.z }; }
  miraLa(P) {   // do lado de lá: direção pela câmera, profundidade pela altura do olhar. alvo = [-1 a 1, -1 a 1]: controle com mira direta, o ponto da quadra deles (para cima é o fundo)
    const G = this.input?.alvo; if (G) return { x: G[0] * 3.9, z: -(5.2 + G[1] * (G[1] > 0 ? 2.9 : 3.4)) };
    const [fx, f0] = this.aimDir(), fz = -Math.abs(f0), depth = 1.6 + 7.1 * clamp(((this.input?.aimPitch ?? -0.1) + 0.42) / 0.5, 0, 1), z = -depth, k = fz < -0.25 ? (z - P[2]) / fz : 0; return { x: clamp(P[0] + (fz < -0.25 ? fx * k : fx * 4), -5.2, 5.2), z };
  }
  alvoEm(o) { const d = -o.z - 5.2; return [clamp(o.x / 3.9, -1, 1), clamp(d / (d > 0 ? 2.9 : 3.4), -1, 1)]; }   // o ponto da quadra virado em alvo
  miraCa(P) { const [fx, fz] = this.aimDir(), d = 2 + 6 * clamp(((this.input?.aimPitch ?? -0.1) + 0.42) / 0.5, 0, 1), z = P[2] + fz * d, x = P[0] + fx * d; return { x: clamp(x, -4.5, 4.5), z: clamp(z, 0.7, 9) }; }
  aimSet() {   // qual levantamento a câmera pede
    const I = this.input, [fx, fz] = this.aimDir(); if (I.setType) return I.setType; const firme = I.lHeld >= 0.4; if (I.aimPitch < -0.36) return firme ? "quick0" : "quick"; if (fz > 0.35) return firme ? "pipe0" : "pipe"; if (firme) return "shoot"; return fx > 0.12 ? "back" : "high";
  }
  guess(T, o) {   // o levantamento já está decidido: o atacante sai para ele antes do toque
    const pl = T.planSet, a = pl.p || this.attackerFor(T, pl.type); if (a && a !== o.p) { const s = SETS[pl.type], c = this.clip(o.p, o.name), ts = o.tb + (c.ball.hit - this.meet(c)), P = (a.front || (!FUNDO3.test(pl.type) && (pl.type = "pipe")), this.setTarget(T, pl.type, a, [o.P[0], 2, o.P[2]])); T.attack = { p: a, type: pl.type, name: s.atk + (this.rnd() < 0.62 ? "_diag" : "_line"), tb: ts + s.T, P, yaw: s.yaw + (T.i ? Math.PI : 0), human: this.isHuman(a), guess: true }; this.engana(T, o, a, pl.type, ts, P); }
  }
  // ataque de fundo: um atacante da rede sobe antes fingindo a bola rápida, e o bloqueio pode subir com ele
  engana(T, o, a, type, ts, P) {
    const O = this.teams[1 - T.i], fundo = FUNDO3.test(type); T.finta = null; O.morde = null; T.enganou = false; if (BASICAS.includes(T.form) || !(fundo || type === "quick0")) return; let x = P[0], tb = ts + SETS[type].T;
    if (fundo) {
      const L = this.court(T).filter((p) => p.front && p !== a && p !== o.p && p !== this.touch.p && p.base !== "libero" && !p.spare && !this.busy(p)), p = L.find((p) => p.role === "middle") || L.find((p) => p.role === "outside") || L[0]; if (!p) return;
      const name = "spike_middle_diag", w = this.loc(T, clamp(T.s * o.P[0] - 2.3, -2.9, -1.6), 0.8); tb = ts + 0.3; x = w.x; T.finta = { p, name, tb, P: [w.x, this.height(p, name), w.z], yaw: T.i ? Math.PI : 0 };
    }
    // quem lê bem o jogo espera a bola; na minus de verdade, quem lê bem sobe junto
    const b = this.court(O).filter((p) => p.front && !this.isHuman(p) && !this.busy(p)).sort((m, n) => Math.abs(m.x - x) - Math.abs(n.x - x))[0]; if (!b) return; const k = clamp(this.tec(b, "leitura"), 0, 1);
    if (this.rnd() < (fundo ? 0.75 - 0.55 * k : 0.1 + 0.4 * k)) O.morde = { p: b, bt: tb + 0.04, x: clamp(O.s * x, -4, 4), F: T.finta };
  }
  // ---------------------------------------------------------------- posições
  home(p, ph) {
    const T = p.T, f = p.front, r = p.role, lane = r === "outside" ? -1 : r === "middle" || r === "libero" ? 0 : 1; let lx, ly;
    if (ph === "receive") return this.loc(T, ...RECEIVE[T.setPos][p.pos]);
    if (ph === "defend" && this.state !== "rally") return this.loc(T, ...RODIZIO[p.pos]);
    if (FIXAS.includes(T.form)) { if (ph === "defend") return this.loc(T, ...[[2.6, 4.9], [2.5, 0.85], [0, 0.85], [-2.5, 0.85], [-2.6, 4.9], [0, 7.6]][p.pos]); if (p.pos === 4) return this.loc(T, -2.8, 6); }
    if (ph === "attack") { if (r === "setter") [lx, ly] = [SPOT.lx, SPOT.ly]; else if (r === "middle") [lx, ly] = f ? [-0.6, 3.1] : [0, 6]; else if (p.spare) [lx, ly] = [r === "outside" ? -3 : 3, 1.4]; else if (r === "opposite") [lx, ly] = f ? [4.1, 3.9] : [3, 6.4]; else if (r === "libero") [lx, ly] = [-1.6, 4.6]; else [lx, ly] = f ? [-4.2, 4.0] : [-0.3, 6.6]; }
    else if (f) [lx, ly] = [lane * 2.5, 0.85]; else [lx, ly] = r === "outside" ? [0, 7.6] : r === "libero" || r === "middle" ? [-2.6, 4.9] : [2.6, 4.9];   // base: pontas do fundo adiantadas, posição 6 funda
    return this.loc(T, lx, ly);
  }
  // rodízio à vista: cada um volta ao lugar antigo e todos giram juntos, no sentido do relógio
  gira(T) {
    const G = this.giro, c = this.court(T); if (this.state !== "serve") { this.giro = null; return; } const perto = (d) => c.every((p) => p === this.server || (this.eCtl(p) && this.moving(p)) || !p.tgt || hyp(p.x - p.tgt.x, p.z - p.tgt.z) < d);
    for (const p of c) if (p !== this.server) { const q = RODIZIO[G.foi ? p.pos : (p.pos + 1) % 6]; p.tgt = { ...this.loc(T, ...q), run: true, trote: true }; }
    const s = this.server, w = this.loc(T, s.serveLx, s.serveLy), fim = this.t > G.t0 + 5.5; if (!G.bola && (hyp(s.x - w.x, s.z - w.z) < 0.3 || fim)) { G.bola = true; s.x = w.x; s.z = w.z; s.tgt = { ...w }; s.yaw = T.i ? Math.PI : 0; this.ritual(s); }
    if (!G.foi) { if (perto(0.6) || this.t > G.t0 + 1.8) G.foi = this.t; } else if (G.bola && (perto(0.35) || this.t > G.foi + 3)) { this.giro = null; this.wait = Math.min(this.wait, 0.6); }
  }
  think(T, dt) {
    const S = this.ball.shot, live = this.state === "rally"; void dt;
    for (const p of this.court(T)) { if (p !== this.server || this.state !== "serve") p.tgt = this.state === "toss" && p === this.server ? null : { ...this.home(p, live && T.phase === "attack" && S?.kind === "serve" && p.role !== "setter" ? "receive" : T.phase), run: live }; }   // só o levantador entra antes do passe
    if (this.giro?.T === T) this.gira(T);
    if (!live) return;
    const O = this.teams[1 - T.i];
    const pk = T.attack?.type || T.planSet?.type; const F = T.finta; if (F && (T.phase !== "attack" || this.t > F.tb || !F.p.on)) T.finta = null; else if (F && !F.foi && FUNDO3.test(pk)) {   // a pessoa também pode fingir, apertando o ataque
      const p = F.p, c = this.clip(p, F.name), r = this.reach(p, c, F.yaw), hum = this.isHuman(p); if (!hum || (this.beginner && !this.moving(p))) p.tgt = { x: F.P[0] - r[0], z: F.P[2] - r[1], run: true };
      if (this.t >= F.tb - this.meet(c) && !this.busy(p) && (!hum || this.querDe(p) === "jump")) { F.foi = true; if (hum) this.larga(p); this.begin(p, F.name, { tb: F.tb, P: F.P, yaw: F.yaw, max: 1.3 }).finta = true; }
    }
    const Y = T.morde; if (Y) { if (T.phase !== "defend" || this.t > Y.bt) T.morde = null; else if (this.t >= Y.bt - 0.72) { T.morde = null; if ((!Y.F || Y.F.foi) && Y.p.on && !this.busy(Y.p) && Math.abs(Y.p.z) < 1.7) { Y.p.jumped = true; if (Y.F) O.enganou = true; this.block(Y.p, Y.bt, clamp(Y.x, T.s * Y.p.x - 1.1, T.s * Y.p.x + 1.1)); } } }
    // defesa: fecha o bloqueio e a defesa do fundo ajusta para o lado da bola
    if (T.phase === "defend") {
      const A = this.attackT; if (A && A.team === O.i && this.t > A.seen && this.t < A.tb + 0.1) {
        const c = this.court(T), lx = T.s * A.x, side = lx > 1.3 ? 1 : lx < -1.3 ? -1 : 0, mine = (p) => this.isHuman(p) && (this.o.mode === "player" || p === this.ctl);   // a pessoa vai para o lugar dela no bloqueio, mas quem salta é ela
        // bloqueio: um na bola rápida, dois nas outras, três na bola alta de segurança. O da ponta marca a paralela e o central fecha encostado nele
        if (!A.wall) { const n = /quick|china|pipe0/.test(A.type) ? 1 : /safe/.test(A.type) ? 3 : 2; A.wall = c.filter((p) => p.front && !this.busy(p)).sort((a, b) => Math.abs(T.s * a.x - lx) - Math.abs(T.s * b.x - lx)); const me = this.beginner && A.wall.find((p) => mine(p)); A.wall = A.wall.slice(0, n); if (me && !A.wall.includes(me)) A.wall.push(me); for (const p of A.wall) { p.bt = A.tb + 0.04 + (this.rnd() - 0.4) * (1 - this.sk(p, "bloqueio")) * 0.16; p.jumped = false; } }
        const g = A.wall, by = [...g].sort((a, b) => (side || 1) * (T.s * b.x - T.s * a.x)), mid = clamp(lx - side * 0.22, -3.75, 3.75);
        by.forEach((p, i) => { const off = side ? side * ((by.length > 1 ? 0.3 : 0) - i * 0.62) : (by.length - 1) * 0.31 - i * 0.62, bx = clamp(mid + off, -4.15, 4.15), w = this.loc(T, bx, 0.55); if (!p.act?.block) p.tgt = { ...w, run: true };
          if (!mine(p) && !p.act?.block && !p.jumped && this.t >= p.bt - 0.72 && this.t < A.tb - 0.12 && hyp(p.x - w.x, p.z - w.z) < 1.15) { p.jumped = true; this.block(p, p.bt, bx); } });
        // defesa: paralela, diagonal e fundo; quem é da rede e não bloqueia desce para a largada
        for (const p of c) if (!g.includes(p)) {
          let q; if (p.front) q = [side ? -side * 3.0 : Math.sign(T.s * p.x || 1) * 3.1, 3.3]; else { const r = p.role === "outside" ? 0 : p.role === "libero" || p.role === "middle" ? -1 : 1; q = r === 0 ? [-side * 0.7, 7.7] : r === side ? [side * 3.5, 5.6] : [r * 3.0, 5.4]; }
          p.tgt = { ...this.loc(T, ...q), run: true };
          if (!p.front && this.t > A.tb - 0.32 && this.t < A.tb - 0.2 && !p.act && !this.eCtl(p)) { this.anim(p, "split"); p.act = { name: "split", c: this.clips.split, t: 0, at: 0, speed: 1, base: null }; }   // saltito antes do ataque
        }
      }
    }
    if (T.phase !== "attack" || !S) return;
    // caixinha dos outros jogadores: bola de graça e alguém em posição de saltar bate de primeira
    if (T.n === 0 && S.cx == null && this.t > T.react && !T.leave && this.graca(S, T.i) && !BASICAS.includes(T.form)) {
      const eu = this.human?.T === T && this.o.mode === "player" ? this.human : null, dela = eu?.on && (this.quer?.k === "jump" || eu.buf || eu.act?.human || hyp(eu.x - S.mid[0], eu.z - S.mid[2]) < 2); S.cx = 1; let b = null;
      if (!dela && this.o.mode !== "team") for (const p of this.court(T)) { if (!p.front || p.base === "libero" || p.role === "setter" || p.spare || this.isHuman(p) || this.busy(p)) continue; const yaw = this.faceYaw(p, S.mid[0], S.mid[2] - T.s * 1.2), o = this.attackOption(p, "high", S, yaw); if (o && (!b || o.slack > b.slack)) b = { ...o, p, yaw }; }
      if (b && this.rnd() < 0.4 + 0.35 * this.tec(b.p, "ataque")) { T.next = null; T.planSet = null; this.attackNow = null; this.setBy = null; T.attack = { p: b.p, type: "high", name: b.name, tb: b.tb, P: b.P, yaw: b.yaw, slack: b.slack, human: false, started: false, tip: false, cx: true }; this.attackT = { tb: b.tb, x: b.P[0], z: b.P[2], team: T.i, type: "high", seen: this.t + 0.25 }; }
    }
    // recepção e levantamento
    if (T.n < 3 && ((S.kind !== "set" && !T.attack?.cx) || !T.attack) && S.side === T.i && this.t > T.react && !T.leave) {
      const N = T.next; if (!N || (!N.started && this.t > N.re)) {
        let o = N && !this.busy(N.p) ? (N.n === 1 ? this.setOption(N.p, S, SETS[T.planSet?.type || "high"].clip) : this.receiveOption(N.p, S)) : null; if (o) { o.n = N.n; o.human = N.human; } if (!o || o.margin < -0.15) o = this.chooseNext(T) || o;
        if (o) { o.re = this.t + 0.12; if (this.o.mode === "team" && T.i === 0 && N?.p !== o.p) this.ctl = o.p; T.next = o; }
      }
      // a bola é da pessoa: um companheiro chega junto e assume se ela não for ou passar da hora
      const H = T.next; if (H?.human && !H.started && !H.p.buf && !this.busy(H.p) && this.o.mode === "player") {
        const outros = this.court(T).filter((p) => p !== H.p && p !== this.touch.p && !this.busy(p)); let b = null; for (const p of outros) { const q = H.n === 1 ? this.setOption(p, S, "set") : this.receiveOption(p, S); if (q && (!b || q.cost < b.cost)) b = q; }
        if (b) { const longe = H.margin < -0.5 && b.margin > H.margin, tarde = this.t > H.start + (this.beginner ? 0.22 : 0.12); if ((longe || tarde) && b.margin > -1.2) { b.n = H.n; b.human = false; b.re = this.t + 0.12; T.next = b; if (H.n === 1 && !T.planSet) T.planSet = this.safeSet(T, S, b.p); }
          else { const dx = b.p.x - b.stand.x, dz = b.p.z - b.stand.z, d = hyp(dx, dz) || 1, k = Math.min(d, 1.3) / d; b.p.tgt = { x: b.stand.x + dx * k, z: b.stand.z + dz * k, run: true, pique: true }; } } }
      const o = T.next; if (o?.chase) o.p.tgt = { x: S.land[0], z: S.land[2], run: true };
      if (o && !o.started) {
        if (o.n === 1 && T.planSet && !T.planSet.safe && !T.attack && S.kind !== "set" && !this.isHuman(o.p)) this.guess(T, o);
        if (!o.human || (this.beginner && !this.moving(o.p))) o.p.tgt = { ...o.stand, run: true };
        if (!o.human && this.t >= o.start && !this.busy(o.p)) { o.started = true; const n = o.n, type = T.planSet?.type || "safe";
          // chegou atrasado para essa manchete? troca pelo mergulho em vez de tocar no vazio
          const far = hyp(o.stand.x - o.p.x, o.stand.z - o.p.z) - (o.max || 0.75); if (far > 0.2 && !/dive|foot/.test(o.name)) { const d = this.option(o.p, n === 1 ? [["set_foot", 0], ["set_dive", 0.3]] : [["dig_foot", 0.35], ["dive", 0]], (q, P) => this.faceYaw(o.p, P[0], P[2]), S); if (d) { Object.assign(o, d); if (this.t < o.start - 0.02) { o.started = false; o.re = this.t + 0.12; return; } } }
          const gap = hyp(o.stand.x - o.p.x, o.stand.z - o.p.z) - (o.max || 0.75); if (gap > 0.45) { o.p.tgt = { x: S.land[0], z: S.land[2], run: true, pique: true }; o.chase = true; return; }   // não alcança: corre atrás, sem se jogar no vazio
          this.begin(o.p, o.name, { tb: o.tb, P: o.P, yaw: o.yaw, max: o.max || 0.75, hit: (B, a) => (n === 1 ? this.setHit(o.p, B, a, type) : this.passHit(o.p, B, a)) }); }
      }
    }
    // ataque
    // levantou para a pessoa e ela não saltou: o time ainda tenta passar a bola
    if (T.attack?.human && !T.attack.guess && !T.attack.started && S.kind === "set" && !T.attack.p.act?.human && !T.attack.p.buf && this.t > T.attack.tb - 0.3) { T.attack = null; this.attackT = null; T.next = null; T.react = this.t; }
    const A = T.attack; if (A && !A.started) {
      const p = A.p, c = this.clip(p, A.name), m = this.meet(c), r = this.reach(p, c, A.yaw), st = { x: A.P[0] - r[0], z: A.P[2] - r[1] };
      const fast = A.human && A.guess && /quick|china|shoot|pipe0/.test(A.type);   // bola rápida: a corrida sai antes do levantamento, desde que a pessoa já tenha apertado Espaço
      if (!A.human || !this.eCtl(p) || ((this.beginner || fast) && !this.moving(p))) p.tgt = { ...st, run: true };
      if ((!A.human || (fast && this.querDe(p) === "jump")) && this.t >= A.tb - m && !this.busy(p)) { A.started = true; if (fast) this.larga(p); const name = A.name;
        const a = this.begin(p, name, { tb: A.tb, P: A.P, yaw: A.yaw, max: 1.3, hit: A.guess ? null : (B, x) => this.spikeHit(p, B, x) }); a.tip = A.tip; if (fast) a.human = a.auto = true; if (!a.ok && !A.guess) { p.act = null; T.attack = null; this.attackT = null; T.react = this.t; } }
    }
    const near = (q) => q.sort((a, b) => hyp(a.x - S.land[0], a.z - S.land[2]) - hyp(b.x - S.land[0], b.z - S.land[2]))[0];
    // iniciante: o levantador corre para a segunda bola mesmo quando outro vai levantar
    if (this.beginner && T.n === 1 && S.kind === "pass") { const st = this.court(T).find((p) => p.role === "setter" && this.isHuman(p) && !this.moving(p) && p !== this.touch.p && p !== T.next?.p && !this.busy(p)); if (st) st.tgt = { x: S.mid[0], z: S.mid[2], run: true }; }
    // cobertura: três cercam o atacante para pegar a bola que volta do bloqueio, dois ficam no fundo
    const V = T.attack; if (V && S.kind === "set" && this.t > V.tb - 1.0) {
      const ax = T.s * V.P[0], ay = T.s * V.P[2], q = ax > 0 ? -1 : 1, spots = [[ax + q * 1.8, Math.max(1.2, ay + 0.3)], [ax + q * 1.0, ay + 2.0], [ax - q * 0.7, ay + 2.5], [ax + q * 3.4, 5.4], [q * 2.7, 7.2]], rest = this.court(T).filter((p) => p !== V.p);
      for (const o of spots) { let b = null, bd = 1e9; for (const p of rest) { const w = this.loc(T, ...o), d = hyp(p.x - w.x, p.z - w.z); if (d < bd) { bd = d; b = p; } } if (!b) break; rest.splice(rest.indexOf(b), 1); if (!this.eCtl(b) || this.o.mode !== "player") b.tgt = { ...this.loc(T, clamp(o[0], -4.4, 4.4), o[1]), run: true }; }
    }
    // bola longe: quem está perto corre junto para ajudar
    if (T.n > 0 && S.kind === "pass" && T.next && hyp(S.land[0], Math.abs(S.land[2]) - 4) > 4.2) { const q = near(this.court(T).filter((p) => p !== T.next.p && p !== T.attack?.p && !this.busy(p) && !this.eCtl(p))); if (q) q.tgt = { x: q.x * 0.25 + S.land[0] * 0.75, z: q.z * 0.25 + S.land[2] * 0.75, run: true, pique: true }; }
    // nenhum fundamento encaixa: o mais perto corre para a bola assim mesmo
    if (T.n < 3 && !T.next && !T.attack && S.side === T.i && !T.leave && this.t > T.react) { const q = near(this.court(T).filter((p) => !this.busy(p) && p !== this.touch.p && !this.isHuman(p))); if (q) q.tgt = { x: S.land[0], z: S.land[2], run: true, pique: true }; }
  }
  block(p, tb, bx) { const c = this.clip(p, "block"), yaw = p.T.i ? Math.PI : 0, w = this.loc(p.T, bx ?? p.T.s * p.x, 0.16), a = this.begin(p, "block", { tb, P: [w.x, 0, w.z], yaw, max: 0.9 }); a.hit = null; a.block = true; void c;
    const r = this.rnd(); a.plan = this.isHuman(p) ? "follow" : r < 0.4 ? "follow" : r < 0.72 ? "cross" : "line"; a.arm = 0; }
  // braços do bloqueio no ar: fecham a diagonal, a paralela ou acompanham a bola (a pessoa escolhe com A e D)
  moveArms(p, a, dt) {
    const A = this.attackT, S = this.ball.shot, I = this.input, up = a.t > 0.42 && a.t < 0.98; let to = 0;
    if (up) { const hx = p.x + p.T.s * 0.067, side = Math.sign(A ? A.x : p.x) || 1; if (this.isHuman(p) && I && Math.abs(I.mx) > 0.15) to = Math.sign(I.mx) * 0.38; else if (S && S.kind !== "set" && S.tn && S.side === p.T.i && !S.crossed && this.t > S.t0 + 0.05) to = this.at(S.tn, S)[0] - hx; else if (a.plan === "cross") to = -side * 0.26; else if (a.plan === "line") to = side * 0.24; else if (A) to = A.x * 0.94 - hx; if (Math.abs(to) > 0.75) to = 0; }
    const v = (1.8 + 1.6 * this.sk(p, "bloqueio")) * dt, w = clamp(to, -0.38, 0.38) * p.T.s; a.arm += clamp(w - a.arm, -v, v);
  }
  blockAt(P, side) {   // a bola cruza a rede em P: alguém do lado `side` está com as mãos lá?
    let best = null; for (const p of this.court(this.teams[side])) { const a = p.act; if (!a?.block || Math.abs(a.t - 0.76) > 0.2) continue; const w = this.world(p.yaw, 0.067 * p.sw, 0.36 * p.sw), dx = Math.abs(p.x + w[0] + p.T.s * (a.arm || 0) - P[0]), top = this.clips.block.ball.cp[2] * p.h + this.salto(p) + 0.2; if (Math.abs(p.z) > 1.0 || dx > (this.tem(p, "maos") ? 0.56 : 0.47) || P[1] > top) continue; if (!best || dx < best.dx) best = { p, dx }; } return best;
  }
  // ---------------------------------------------------------------- pessoa jogando
  // botão apertado até ANTES segundos antes da hora ainda vale; mais cedo que isso não fica guardado, e a pessoa aperta de novo
  guarda(k, P) { const S = this.ball.shot, eu = this.meu(), meu = this.touch.team === eu ? this.touch.n : 0; this.quer = { k, ate: this.t + (k === "jump" && ((this.touch.team === eu && meu > 0) || this.graca()) ? PASSADA : ANTES), lado: S?.side, n: k === "set" ? Math.max(1, meu) : S?.side === eu || !S ? meu : 0 }; void P; }
  // caixinha: a bola veio de graça (sem saque nem ataque) e ainda ninguém tocou. Dá para saltar e bater de primeira
  graca(S = this.ball.shot, i = this.meu()) { if (this.state !== "rally" || !S || S.side !== i || this.touch.team !== 1 - i || !/^(over|pass|set)$/.test(S.kind)) return false; if (S.perto == null) { const t = this.downAt(2.95, S), z = t == null || t < S.t0 ? -9 : (i ? -1 : 1) * this.at(t, S)[2]; S.perto = z > 0.1 && z < CAIXA; } return S.perto; }
  valeQuer(p) { const W = this.quer, S = this.ball.shot, eu = p.T.i, n = this.touch.team === eu ? this.touch.n : 0; if (!W) return null; const nosso = S?.side === eu;
    if (this.t > W.ate || (W.k === "jump" ? (S && W.lado != null && S.side !== W.lado) || /spike|block/.test(p.act?.name || "") : (nosso && n > W.n) || (S?.side === 1 - eu && W.n > 0))) return (this.quer = null); if (S && W.lado == null) W.lado = S.side; return W; }
  // quem está no controle. Com duas pessoas (dupla.js) cada função destas responde pela dona do jogador
  meu() { return this.ctl?.T.i || 0; } eCtl(p) { return p === this.ctl; } querDe(p) { return p === this.ctl ? this.quer?.k : null; } larga(p) { void p; this.quer = null; }
  moving() { const I = this.input; return !!I && hyp(I.mx || 0, I.mz || 0) > 0.15; }
  // passe quebrado: a bola vai cair longe da mão do levantador ou veio baixa
  quebrado(S = this.ball.shot) { return !!S?.mid && (hyp(S.mid[0] - (S.mid[2] < 0 ? -0.7 : 0.7), Math.abs(S.mid[2]) - 0.95) > 2.6 || S.mid[1] < 1.5); }
  control(dt) {
    const I = this.input, p = this.ctl; if (!I || !p || !p.on || this.state === "over") return; void dt; const T = p.T, S = this.ball.shot, S1 = this.teams[1]; let P = I.press || {}; if (P.call) this.callBall(p); if (this.state === "dead") this.quer = null;
    if (I.wheel && !this.giro && this.state === "serve" && this.server === p) { do this.st = (this.st + I.wheel + 5 * 9) % 5; while (!this.canServe(p, this.st)); this.serveType = this.st; this.placeServer(false); this.emit("serveType", {}); }
    if (this.giro && this.server === p) { if (P.jump) this.wantServe = this.t; return; }
    if (this.state === "serve" && this.server === p) {
      if (Math.abs(I.mx) > 0.15) { p.serveLx = clamp(p.serveLx + I.mx * T.s * dt * 2, -4.2, 4.2); const w = this.loc(T, p.serveLx, p.serveLy); p.x = w.x; p.tgt = { ...w }; }
      if (Math.abs(I.mz) > 0.15) { p.recuo = Math.max(0, (p.recuo || 0) + I.mz * T.s * dt * 2.2); this.placeServer(false); p.z = p.tgt.z; }   // para trás ganha distância; para a frente, até a linha
      if (P.ritual) this.ritual(p); if (P.jump) this.wantServe = this.t; if (this.wantServe && this.t - this.wantServe >= ANTES) this.wantServe = false; if (this.wantServe && (this.ready() || this.wait > 6)) { this.wantServe = false; this.startServe(p); } return;
    }
    if (this.state === "toss" && this.server === p) { if (P.jump && p.act?.serve) { p.swing = p.act.t; p.act.forca = !!I.forca; } return; }
    if (this.state !== "rally") { if (P.receive && this.state !== "dead") this.guarda("receive"); return; }
    const ours = S && S.side === T.i, n = this.touch.team === T.i ? this.touch.n : 0, a = p.act;
    if (P.jump && a?.name.startsWith("spike") && a.human) { a.swing = a.t; a.forca = !!I.forca; a.tip = this.miraSo() ? false : I.alvo ? I.alvo[1] < -0.75 : I.aimPitch < -0.36; return; }
    const tecla = P.dive ? "dive" : P.receive ? "receive" : P.set ? "set" : P.jump ? "jump" : null; if (tecla) this.quer = null;
    if (this.busy(p)) { if (tecla && tecla !== "dive" && !/spike|block/.test(a.name)) this.guarda(tecla); return; }
    const W1 = !tecla && !p.buf && this.valeQuer(p), cedo = !!W1; if (W1) { if (W1.k !== "jump" && !(ours && n === W1.n)) return; P = { [W1.k]: true }; }
    const free = ours && n < 3 && !(this.touch.p === p && n > 0) && !this.ball.hold, take = (o, f, wide) => {
      if (cedo && o.margin < 0 && o.start > this.t) return false; const wait = o.start - this.t, room = cedo ? 0.03 : ANTES; if (o.margin < (this.beginner ? -0.9 : -0.5) || wait > room) return false; const q = clamp(1.02 - Math.max(0, wait) * (this.beginner ? 0.1 : 0.5) - Math.max(0, -wait) * 0.6, 0.35, 1);
      p.buf = { o, f, q, at: Math.max(this.t, o.start), wide }; T.next = { ...o, n, human: true, started: true, re: 1e9 }; this.quer = null; return true; };
    if (P.receive && free && n === 1 && this.quebrado(S)) P = { set: true };   // passe quebrado: o botão da recepção também levanta
    if (P.receive || P.dive) {
      const only = P.dive ? [["dive", 0]] : null, o = free ? this.receiveOption(p, S, only) : null;
      if (!(o && take(o, (B, x) => this.passHit(p, B, x)))) { if (P.dive) { const y = this.moving() ? Math.atan2(-I.mx, -I.mz) : p.yaw; this.begin(p, "dive", { yaw: y }); } else if (!cedo) this.guarda("receive"); }
      return;
    }
    if (P.set) {
      const type = n >= 2 ? "over" : this.aimSet(), o = free ? this.setOption(p, S, SETS[type]?.clip || "set") : null;
      if (o && take(o, (B, x) => this.setHit(p, B, x, type))) { if (type !== "over") { const at = this.attackerFor(T, type); T.planSet = { type, p: at }; const W = T.attack; if (W?.guess) { if (W.p.act?.auto && W.p.act.t < W.p.act.c.jump[0]) W.p.act = null; T.attack = null; } this.guess(T, T.next); } this.emit("setType", { name: SETS[type]?.name || "para o outro lado" }); } else if (!cedo) this.guarda("set");
      return;
    }
    if (P.jump && p.base === "libero") { this.emit("aviso", { name: "O líbero não ataca nem bloqueia" }); return; }   // regra: só passa, defende e levanta
    if (P.jump) {
      const nearNet = Math.abs(p.z) < 1.7 && p.front; void S1;   // quem é do fundo não bloqueia
      if (!ours && T.phase === "defend") {   // bloqueio: cedo demais, espera o atacante
        const X = this.attackT; if (!p.front) return; if (!nearNet || X?.team !== 1 - T.i) { if (!cedo) this.guarda("jump"); return; }
        const at = X.tb - 0.7; if (this.t < at - ANTES) return; if (this.t < at - 0.02) { this.quer = null; p.buf = { at: at - Math.min(0.1, (at - this.t) * 0.12), go: () => { if (this.attackT === X) this.block(p, this.t + 0.72); } }; } else this.block(p, this.t + 0.72); return;
      }
      if (nearNet && S?.side === T.i && this.touch.team === 1 - T.i && S.tn && this.t < S.tn && this.t > S.tn - 0.75 && !/serve|spike/.test(S.kind)) { const y = this.at(S.tn); if (y[1] < this.net + 0.6 && Math.abs(y[0] - p.x) < 1.1) { this.block(p, this.t + 0.6); return; } }
      if (!S) { if (!cedo) this.guarda("jump"); return; }   // bola na mão do levantador
      const cx = free && n === 0 && p.front && this.graca(S), W0 = T.attack, vem = ours && !cx && ((W0?.p === p && S?.kind !== "set") || (S?.kind !== "set" && T.next && T.next.p !== p && hyp(S.mid[0] - p.x, S.mid[2] - p.z) > 2.2) || n === 0 || (cedo && S?.kind !== "set"));
      if (vem) { if (!cedo) this.guarda("jump"); return; }   // o ataque ainda depende do levantamento
      if (cedo && !cx && W0?.p !== p) return;
      const so = () => { const o = this.receiveOption(p, S); if (!o || !take(o, (B, x) => { p.passa = true; this.passHit(p, B, x); })) return false; this.emit("setType", { name: "para o outro lado" }); return true; };
      const certo = (x) => { x.human = true; if (x.ok === false && n === 2 && this.ball.shot === S) { p.act = null; T.attack = this.attackT = null; if (!so()) this.guarda("jump"); } };   // a passada saiu mas a bola ficou longe da mão: larga o ataque e passa
      if (free && (n > 0 || cx)) {
        const tb = this.downAt(this.height(p, "spike_run_diag"), S), left = tb == null ? 0 : tb - this.t; if (cx) { const ly = tb == null ? 9 : T.s * this.at(tb, S)[2]; if (left < 0.45 || ly > 7 || (!p.front && ly < 2.4) || this.longe(p, S, tb, null, this.beginner ? 1.1 : 0.55)) { if (!cedo) this.guarda("jump"); if (this.beginner && tb != null && !this.moving() && ly < 7 && (p.front || ly >= 2.4)) { const Z = this.at(tb, S); p.tgt = { x: Z[0], z: Z[2] + 0.9 * T.s, run: true, pique: true }; } return; } this.attackNow = null; } if (tb == null || left < 0.3) { if (this.chute(p, S, take)) return; if (n === 2 && so()) return; if (p.front) this.block(p, this.t + 0.72); return; }
        if (n === 2 && this.longe(p, S, tb, T.attack)) { if (!so() && !cedo) this.guarda("jump"); return; }   // não chega para atacar: só passa, tentando quebrar o passe deles
        const W = T.attack; if (W?.p === p && !W.guess && W.slack >= 0 && W.tb - this.t > this.meet(this.clip(p, W.name)) - 0.25) {   // o levantamento é para ele: a passada já combinada
          const h = this.meet(this.clip(p, W.name)); if (W.tb - this.t > h + (cedo ? 0.05 : PASSADA)) return; this.quer = null; const go = () => { const x = this.begin(p, W.name, { tb: W.tb, P: W.P, yaw: W.yaw, max: this.beginner ? 2.6 : 1.7, hit: (Q, y) => this.spikeHit(p, Q, y) }); certo(x); }; W.started = true; T.next = null; if (W.tb - this.t > h + 0.05) p.buf = { at: W.tb - h, go }; else go(); return;
        }
        const B = this.at(tb), back = !p.front, base = left > (back ? 1.0 : 1.25) ? (back ? "spike_pipe" : "spike_run") : left > 0.95 ? "spike_quick" : left > 0.74 ? "spike_shoot" : "spike_middle", dir = this.aimOver(B).x - B[0] > 0 === B[0] < 0 ? "_diag" : "_line", c = this.clip(p, base + dir), h = this.meet(c);
        if (left > h + (cedo ? 0.05 : PASSADA)) return; this.quer = null;
        const y0 = T.i ? Math.PI : 0, yaw = y0 + clamp(angDiff(this.faceYaw(p, B[0], B[2] - 1.2 * T.s), y0), -0.9, 0.9); T.attack = { p, tb, P: B, human: true, started: true, type: "high" }; T.next = null;
        const go = () => { const x = this.begin(p, base + dir, { tb, P: this.at(tb, S), yaw, max: this.beginner ? 2.6 : 1.7, hit: (Q, y) => this.spikeHit(p, Q, y) }); certo(x); };
        if (left > h + 0.05) p.buf = { at: tb - h, go }; else go(); this.attackT = { tb, x: B[0], team: T.i, type: "high", seen: this.t + 0.2 };
        return;
      }
      if (!cedo) this.guarda("jump");
    }
  }
  // ---------------------------------------------------------------- passo
  movePlayer(p, dt) {
    if (p.act && !(!p.act.ritual && !this.busy(p) && this.wants(p))) { this.runAct(p, dt); return; } p.act = null;
    if (p.buf && this.t >= p.buf.at) { const b = p.buf; p.buf = null; if (b.go) b.go(); else { const o = b.o; this.begin(p, o.name, { tb: o.tb, P: o.P, yaw: o.yaw, max: Math.max(o.max || 0, this.beginner ? 1.4 : 0.95) + ((o.name === "dive" && this.tem(p, "peixinho")) || (o.name === "dig_roll" && this.tem(p, "rolamento")) ? 0.25 : 0), hit: b.f, q: b.q }); } return; }
    if (this.state === "dead" && p.mood) { p.moodT -= dt; if (p.moodT <= 0) { const m = p.mood; p.mood = null; this.anim(p, m); p.act = { name: m, c: this.clip(p, m), t: 0, at: 0, speed: 1, base: null }; return; } }
    const I = this.input, hum = p === this.ctl && I && (this.moving() || (!this.beginner && this.state === "rally" && this.o.mode)); let vx = 0, vz = 0;
    if (p.buf?.o) { const o = p.buf.o, dx = o.stand.x - p.x, dz = o.stand.z - p.z, d = hyp(dx, dz), v = Math.min(this.pique(p), d * 7); if (d > 0.03) { vx = (dx / d) * v; vz = (dz / d) * v; } }   // já apertou: vai até a bola
    else if (hum) { const v = (I.run ? 5.2 : 2.9) * (1 + 0.3 * this.dif(p, "velocidade")), l = Math.max(1, hyp(I.mx, I.mz)); vx = (I.mx / l) * v; vz = (I.mz / l) * v; }
    else if (p.tgt) { const dx = p.tgt.x - p.x, dz = p.tgt.z - p.z, d = hyp(dx, dz), v = Math.min(p.tgt.trote ? 3.9 : p.tgt.run && d > 0.5 ? (p.T.next?.p === p || p.tgt.pique ? this.pique(p) : this.speed(p)) : this.state === "rally" ? 3.4 : 3.2, d * 7); if (d > 0.05) { vx = (dx / d) * v; vz = (dz / d) * v; } }
    const k = 1 - Math.exp(-dt * 14); p.vx += (vx - p.vx) * k; p.vz += (vz - p.vz) * k; p.x += p.vx * dt; p.z += p.vz * dt; if (p.attrs) { const v = hyp(p.vx, p.vz); if (v > 0.3) this.cansa(p, v * dt * (v > 3.5 ? 1.7 : 1) * GASTO.metro); } const s = p.T.s; if (s * p.z < 0.38) p.z = s * 0.38; p.x = clamp(p.x, -GRADE, GRADE); p.z = clamp(p.z, -FUNDO, FUNDO); { const u = (Math.abs(p.x) - PLACA) / 0.85; p.y = Math.abs(u) < 1 ? 0.95 * (1 - u * u) : 0; }   // salta a placa para ir atrás da bola
    if (hum && this.state !== "rally" && this.state !== "dead" && p !== this.server) this.keepOrder(p);
    const sp = hyp(p.vx, p.vz), run = sp > 3.5, b = this.ball, face = run ? Math.atan2(-p.vx, -p.vz) : this.state === "rally" ? this.faceYaw(p, b.x * 0.7, (s * b.z > 0 && hyp(b.x - p.x, b.z - p.z) > 1.2 ? b.z : -s * 3)) : p.T.i ? Math.PI : 0; p.yaw += angDiff(face, p.yaw) * (1 - Math.exp(-dt * 11));
    let name = this.state === "rally" || this.state === "toss" || this.state === "serve" ? "idle" : "stand", cs = 1;
    if (run) { name = "run"; cs = sp / 4.8; } else if (sp > 0.35) { const c = Math.cos(p.yaw), q = Math.sin(p.yaw), rx = p.vx * c - p.vz * q, ry = -p.vx * q - p.vz * c; if (this.state === "dead" && ry > Math.abs(rx)) { name = "walk"; cs = sp / 1.45; } else if (Math.abs(rx) > Math.abs(ry)) { name = rx > 0 ? "shuffle_R" : "shuffle_L"; cs = sp / 1.8; } else { name = ry > 0 ? "move_F" : "move_B"; cs = sp / 1.2; } cs = Math.min(cs, 1.9); }
    if (p.clip !== name) this.anim(p, name, cs); p.cs = cs; p.ct += dt * cs; const D = this.clips[name].duration; if (p.ct > D) p.ct %= D;
  }
  wants(p) { return (p === this.ctl && this.moving()) || (p.tgt && hyp(p.tgt.x - p.x, p.tgt.z - p.z) > 0.5) || p.T.next?.p === p || !!p.buf; }
  step(dt) {
    if (this.state === "over") { for (const p of this.players) if (p.on) this.movePlayer(p, dt); return; }
    this.t += dt; for (const p of this.players) if (p.attrs && (!p.on || this.state !== "rally")) this.cansa(p, -dt * (p.on ? DESCANSO.quadra : DESCANSO.banco));
    if (this.state === "serve") { this.wait += dt; const p = this.server; if ((!this.isHuman(p) && this.wait > 1.7 + (p.k % 3) * 0.4 && (this.ready() || this.wait > 6)) || this.wait > 14) { if (this.isHuman(p) && !this.input) this.startServe(p); else if (!this.isHuman(p)) this.startServe(p); } }
    if (this.state === "dead") { this.wait -= dt; if (this.wait <= 0) { this.afterPoint(); return; } }
    if (this.o.mode === "team" && this.state === "rally") this.pickCtl();
    for (const T of this.teams) this.think(T, dt); this.control(dt); if (this.input) { this.input.press = {}; this.input.wheel = 0; }
    for (const p of this.players) if (p.on) this.movePlayer(p, dt);
    this.separate(dt); this.stepBall(dt);
  }
  // colisão: ninguém atravessa ninguém. O corpo (R0) nunca entra no outro, e até R os dois já vão abrindo caminho.
  // Quem está no meio de um fundamento fica onde está e o outro sai; entre times só conta fora da rede
  separate(dt) {
    const R0 = 0.52, R = 0.8, c = this.players.filter((p) => p.on);
    for (let v = 0; v < 2; v++) for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) {
      const a = c[i], b = c[j]; let dx = b.x - a.x, dz = b.z - a.z; if (Math.abs(dx) > R || Math.abs(dz) > R) continue; const d = hyp(dx, dz); if (d >= R) continue; if (a.T !== b.T && this.state === "rally") continue; if (d < 1e-3) dx = 1; const l = Math.max(d, 1e-3), fa = !(a.act?.base && this.busy(a)), fb = !(b.act?.base && this.busy(b)); if (a.act?.block && b.act?.block) { if (d > 0.42) continue; }
      const m = Math.max(R0 - d, Math.min(R - d, dt * 3.2)); if (!fa && !fb && d >= R0) continue; const ka = fa === fb ? 0.5 : fa ? 1 : 0, kb = 1 - ka; if (fa) p0(a, b); if (fb) p0(b, a);
      a.x -= (dx / l) * m * ka; a.z -= (dz / l) * m * ka; b.x += (dx / l) * m * kb; b.z += (dz / l) * m * kb; for (const p of [a, b]) { if (p.act?.base) continue; const s = p.T.s; if (s * p.z < 0.38 && this.state !== "dead") p.z = s * 0.38; }
    }
  }
  pickCtl() {   // modo time: o controle vai para quem está na jogada
    const T = this.teams[0], a = this.ctl?.act; if (a && this.busy(this.ctl) && a.name !== "serve") return; if (this.ctl?.buf) return; let q = null;
    if (T.phase === "attack") q = T.attack && this.ball.shot?.kind === "set" ? T.attack.p : T.next?.p; else if (this.attackT?.team === 1 && this.t > this.attackT.seen) { if (!this.sw || this.t > this.sw) q = this.court(T).filter((p) => p.front).sort((x, y) => Math.abs(x.x - this.attackT.x) - Math.abs(y.x - this.attackT.x))[0]; }
    if (this.input?.press?.swap) { const c = this.court(T); q = c[(c.indexOf(this.ctl) + 1) % 6]; this.sw = this.t + 2; } if (q && q !== this.ctl) this.ctl = q;
  }
  stepBall(dt) {
    const b = this.ball;
    if (b.hold) { const q = b.hold.act && this.ballInHand(b.hold); if (q) { b.blend = Math.min(1, b.blend + dt / 0.12); const k = smooth(b.blend); b.x = b.px + (q[0] - b.px) * k; b.y = b.py + (q[1] - b.py) * k; b.z = b.pz + (q[2] - b.pz) * k; } return; }
    const S = b.shot; if (!S) return;
    if (S.tc && this.t >= S.tc) {   // bateu no teto: volta mais devagar e o lance segue
      const P = this.at(S.tc, S), vy = S.v[1] - S.g * (S.tc - S.t0); P[1] = this.teto - RB - 0.01; this.emit("hit", { kind: "teto", power: 0.35 + Math.min(0.5, vy * 0.05) }); this.emit("aviso", { name: "Bateu no teto!" });
      this.setShot({ p: P, v: [S.v[0] * 0.6, -vy * 0.45, S.v[2] * 0.6], g: 9.81, t0: this.t, kind: S.kind === "set" ? "pass" : S.kind, by: S.by }); return;
    }
    if (this.state === "rally") { const P = this.at(this.t, S), fora = Math.max(Math.abs(P[0]) - 11.1, Math.abs(P[2]) - 16.6); if (fora > 0 && P[1] < 1.3 + fora * 0.55) {   // caiu no meio da torcida
      this.emit("floor", { x: P[0], z: P[2], in: false, gap: 9, r: MARK }); this.point_(1 - this.lastTeam, "Na torcida!"); const lado = Math.abs(P[0]) > 11.1; b.shot = { p: P, v: lado ? [-S.v[0] * 0.25, 2.2, S.v[2] * 0.4] : [S.v[0] * 0.4, 2.2, -S.v[2] * 0.25], g: 9.81, t0: this.t, kind: "bounce", by: S.by, tn: null, speed: 0, side: P[2] >= 0 ? 0 : 1 }; const N = b.shot; N.tf = this.downAt(RB, N); N.land = N.mid = this.at(N.tf, N); return; } }
    if (S.tn && this.t >= S.tn && !S.crossed) {
      S.crossed = true; if (S.kind === "set" || S.kind === "pass") { const o = S.v[2] < 0 ? 1 : 0; if (S.side !== o && this.at(S.tn, S)[1] > this.net + RB * 0.6) { S.kind = "over"; S.side = o; this.plan(); } }
      const P = this.at(S.tn, S), from = S.v[2] < 0 ? 0 : 1, to = 1 - from, dir = S.v[2] < 0 ? -1 : 1;
      if (this.state === "rally" && Math.abs(P[0]) < 4.75 && P[1] < this.net + RB * 0.6 && P[1] > 1) {
        const top = P[1] > this.net - 0.1 && this.rnd() < 0.6; this.emit("hit", { kind: "net", power: 0.4 });
        this.setShot({ p: [P[0], P[1], top ? dir * 0.12 : -dir * 0.12], v: top ? [S.v[0] * 0.2, 1.2, dir * 1.2] : [S.v[0] * 0.15, Math.min(0.6, S.v[1] * 0.1), -dir * 0.7], g: 9.81, t0: this.t, kind: S.kind === "serve" ? "serve" : "over", by: S.by, net: true, was: S.kind }); return;
      }
      if (this.state === "rally" && (S.kind === "spike" || S.kind === "tip")) {
        const h = this.blockAt(P, to); if (h) { const r = this.rnd(), k = 1 - h.dx / 0.7; if (r < (0.8 * k + 0.05) * (1 + 0.45 * this.dif(h.p, "bloqueio"))) { this.register(h.p, true); this.emit("hit", { kind: "block", power: 0.8, p: h.p }); const u = this.rnd(), s = h.p.T.s, ex = S.by && this.tem(S.by, "explora"), st = (0.32 + 0.14 * this.sk(h.p, "bloqueio") + (this.tem(h.p, "maos") ? 0.1 : 0)) * (ex ? 0.65 : 1);
          // bloqueio seco: a bola desce reta e rápida, sem tempo de cobertura. Depende do Bloqueio, de estar bem na frente da bola e das mãos firmes
          const seco = Math.max(0.01, (0.055 + 0.07 * this.dif(h.p, "bloqueio") + (this.tem(h.p, "maos") ? 0.025 : 0)) * (0.5 + k * 0.7) * (ex ? 0.5 : 1));
          if (u < seco) { this.shoot([P[0], P[1], s * -0.15], [clamp(P[0] + this.gauss() * 0.5, -4.2, 4.2), RB, -s * (0.7 + this.rnd() * 1.3)], 0.24, { kind: "block", by: h.p }); const X = this.teams[1 - h.p.T.i]; X.react = this.t + 0.4; }
          else if (u < st) this.shoot([P[0], P[1], s * -0.15], [P[0] + this.gauss() * 1.6, RB, -s * (1 + this.rnd() * 2.6)], 0.34 + this.rnd() * 0.16, { kind: "block", by: h.p });
          else if (u < st + (ex ? 0.2 : 0.42)) this.shoot([P[0], P[1], s * 0.15], [clamp(P[0] + this.gauss() * 4, -5, 5), RB, s * (3 + this.rnd() * 5)], 1.15 + this.rnd() * 0.3, { kind: "soft", by: h.p });
          else this.shoot([P[0], P[1], s * 0.15], [P[0] + Math.sign(P[0] || 1) * (2 + this.rnd() * 3), RB, s * (2 + this.rnd() * 5)], 0.75, { kind: "soft", by: h.p }); return; } }
      }
    }
    if (this.t >= S.tf) {
      const P = this.at(S.tf, S);
      if (this.state === "rally") { const gap = Math.max(Math.abs(P[0]) - W, Math.abs(P[2]) - L) - MARK, inn = gap <= 0, side = P[2] >= 0 ? 0 : 1; this.mark = { x: P[0], z: P[2], in: inn, gap, r: MARK }; this.emit("floor", this.mark); this.point_(inn ? 1 - side : 1 - this.lastTeam, inn ? (side === this.lastTeam && S.net ? "Na rede!" : "Ponto!") : "Fora!"); }
      const v = S.v[1] - S.g * (S.tf - S.t0), k = Math.abs(v) < 0.7 ? 0 : 0.62; b.shot = { p: [P[0], RB, P[2]], v: [S.v[0] * 0.7, -v * k, S.v[2] * 0.7], g: 9.81, t0: S.tf, kind: "bounce", by: S.by }; const N = b.shot; N.tf = k ? this.downAt(RB, N) : 1e9; if (!k) { N.g = 0; N.v = [S.v[0] * 0.6, 0, S.v[2] * 0.6]; } N.tn = null; N.speed = 0; N.land = this.at(k ? N.tf : N.t0, N); N.side = P[2] >= 0 ? 0 : 1;
    }
    const q = this.at(this.t); b.x = clamp(q[0], -14, 14); b.y = Math.max(RB, q[1]); b.z = clamp(q[2], -19, 19);
  }
}
