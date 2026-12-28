// Juiz da partida: marcações que podem sair erradas, desafio de vídeo e cartões. Só regras, sem desenho (a imagem fica em ui/juiz.js).
// Segue as Regras Oficiais 2025-2028 (capítulo 21) e o Regulamento do Desafio de Vídeo 2026:
//   dois desafios por set; quem acerta não perde o desafio; prova inconclusiva mantém a marcação e o desafio; 7 segundos para dizer o que revisar;
//   vale a primeira falta que aparecer no vídeo, mesmo que não seja a pedida.
//   Advertência verbal e amarelo não são punição; vermelho dá ponto e saque; amarelo e vermelho juntos tiram do set; separados, da partida.
// Tudo aqui sai do sorteio da partida (rnd) e do que foi apertado, para dar o mesmo resultado em todos os aparelhos.
import { FICHA } from "./match.js";
export const DESAFIOS = 2, ESCOLHA = 7, VIDEO = 6.4, VEREDITO = 2.8;
export const TIPOS = [["bola", "Bola dentro ou fora"], ["bloqueio", "Toque no bloqueio"], ["rede", "Toque na rede"]];
export const GRAUS = { verbal: "Advertência verbal", amarelo: "Cartão amarelo", vermelho: "Cartão vermelho", expulso: "Expulsão", fora: "Desclassificação" };
const DUVIDA = 0.35, ERRA = 0.1, NITIDO = 0.005;   // metros: bola que deixa dúvida, bola que o juiz pode errar, diferença que nem o vídeo mostra
const SEDEX = { spike: 0.008, block: 0.0045 };   // chance de encostar na rede em cada salto
const feitas = new Map();

export function comJuiz(Base) {
  if (feitas.has(Base)) return feitas.get(Base);
  class ComJuiz extends Base {
    // o.video: há desafio de vídeo neste ginásio. Sem vídeo o juiz não erra: ninguém teria como reclamar da injustiça
    get arb() { return (this._arb ||= { fase: null, t: 0, lance: null, fila: [], dado: [{ v: 0, a: 0 }, { v: 0, a: 0 }], rude: {}, fora: [], volta: [], pena: [], set: 1, reclamou: false, perto: null, rede: null, historico: [] }); }
    get temVideo() { return this.o.video !== false; }
    resta(T) { return T.desafios ?? DESAFIOS; }
    // quem está jogando, com o que apertou: [jogador, comandos]
    pessoas() { return this.guardado ? this.guardado.filter((g) => g.human && g.input).map((g) => [g.ctl || g.human, g.input]) : this.ctl && this.input ? [[this.ctl, this.input]] : []; }
    temGente(T) { return this.guardado ? this.guardado.some((g) => g.human?.T === T) : !!this.ctl && this.ctl.T === T; }

    // ---------------------------------------------------------------- o que aconteceu de verdade
    begin(p, name, o) {
      const a = super.begin(p, name, o), q = SEDEX[name.startsWith("spike") ? "spike" : name === "block" ? "block" : ""];
      if (q && p.front && this.state === "rally" && !this.isHuman(p) && this.rnd() < q) a.rede = (a.c.ball?.hit ?? 0.5) + 0.12;
      return a;
    }
    blockAt(P, lado) { const h = super.blockAt(P, lado); this.arb.perto = h ? { t: this.t, x: P[0], y: P[1], z: h.p.T.s * 0.15, time: lado, num: h.p.num, tocou: false } : null; return h; }
    register(p, bloq) { const A = this.arb; if (bloq && A.perto) A.perto.tocou = true; else if (A.perto && this.t - A.perto.t > 0.02) A.perto = null; return super.register(p, bloq); }
    tocaRede(p) {
      const A = this.arb, visto = this.rnd() < 0.7; A.rede = { t: this.t, x: p.x, y: Math.min(this.net - 0.05, 2.2 + p.y * 0.3), z: 0, time: p.T.i, num: p.num, nome: p.name, visto };
      if (visto || !this.temVideo) { const b = this.ball.shot; this.ball.shot = null; this.serveShot = false; this.marcado = true; this.point_(1 - p.T.i, "Toque na rede"); this.marcado = false; this.ball.shot = b; }
    }

    // ---------------------------------------------------------------- a marcação
    point_(T, why) {
      if (this.state === "dead") return; const A = this.arb;
      if (A.livre) return super.point_(T, why);
      const S = this.ball.shot, m = this.mark && Math.abs((S?.tf ?? -9) - this.t) < 0.05 ? this.mark : null, linha = m && /^(Ponto!|Fora!)$/.test(why), ultimo = this.lastTeam, P = A.perto && this.t - A.perto.t < 2.2 ? A.perto : null;
      const L = { real: T, motivo: why, chamou: T, disse: why, falta: null, t: this.t, mark: m ? { x: m.x, z: m.z, in: m.in, gap: m.gap, r: m.r } : null, perto: P, rede: null, duvida: false, feito: false, ia: null };
      if (linha) {
        const g = Math.abs(m.gap), lado = m.z >= 0 ? 0 : 1, outro = m.in ? 1 - ultimo : 1 - lado;
        L.duvida = g < DUVIDA; L.falta = "bola";
        if (outro !== T && this.temVideo && g < ERRA && this.rnd() < 0.5 * (1 - g / ERRA)) { L.chamou = outro; L.disse = m.in ? "Fora!" : "Ponto!"; }
        // bola atacada para fora: raspou no bloqueio ou não?
        if (!m.in && P) {
          L.duvida = true; const atacou = 1 - P.time;
          if (P.tocou && T === atacou) { L.motivo = "Tocou no bloqueio"; L.falta = "bloqueio"; L.disse = L.motivo; if (this.temVideo && this.rnd() < 0.13) { L.chamou = P.time; L.disse = "Fora!"; } }
          else if (!P.tocou && T === P.time && ultimo === atacou && this.temVideo && this.rnd() < 0.08) { L.chamou = atacou; L.disse = "Tocou no bloqueio"; L.falta = "bloqueio"; }
        }
      }
      // rede que ninguém viu, na última ação do rali: é a primeira falta, então vale antes da bola no chão
      const R = A.rede; if (R && !this.marcado && this.t - R.t < 1.6) { L.rede = R; L.duvida = true; if (L.chamou === R.time) { L.real = 1 - R.time; L.falta = "rede"; L.motivo = "Toque na rede"; } }
      if (this.marcado) { L.rede = R; L.falta = "rede"; }
      L.antes = this.guardaLance(); A.lance = L; A.reclamou = false; A.fase = null;
      const O = this.teams[1 - L.chamou], tp = O.tempos; if (L.duvida) O.tempos = 0;   // o desafio vem antes do pedido de tempo
      super.point_(L.chamou, L.disse); if (L.duvida) { O.tempos = tp; this.wait = Math.max(this.wait, this.temVideo && this.resta(O) ? 4.6 : 3.2); }
      const errado = L.real !== L.chamou, solto = !this.temGente(O) || (this.o.mode === "player"), r = this.rnd(), r2 = this.rnd();
      if (this.temVideo && this.resta(O) && L.duvida && solto && r < (errado ? 0.72 : this.temGente(O) ? 0 : 0.14)) L.ia = this.wait - (this.temGente(O) ? this.wait - 0.5 : 1.2 + r2);
      this.temperamento(O, errado ? 0.1 : L.duvida ? 0.05 : 0.003);
      this.emit("marca", L);
    }
    guardaLance() { return { T: this.teams.map((T) => [T.score, T.seq, T.moral, T.tempos]), st: { ...this.stats }, box: this.players.map((p) => ({ ...p.box })), sv: this.serveShot, src: this.src }; }
    desfaz(a) { a.T.forEach((x, i) => { const T = this.teams[i]; [T.score, T.seq, T.moral, T.tempos] = x; }); Object.assign(this.stats, a.st); a.box.forEach((b, i) => Object.assign(this.players[i].box, b)); this.serveShot = a.sv; this.src = a.src; }

    // ---------------------------------------------------------------- desafio de vídeo
    podeDesafiar(T) { const A = this.arb, L = A.lance; return !!L && this.temVideo && this.state === "dead" && !A.fase && !L.feito && !L.pena && L.chamou !== T.i && this.resta(T) > 0; }
    desafia(T, tipo = null) {
      if (!this.podeDesafiar(T)) return false; const A = this.arb; A.lance.feito = true; A.lance.pediu = T.i; A.t = 0; A.fase = "escolha"; this.emit("desafio", { T, fase: "escolha", tipo });
      if (tipo) this.escolhe(tipo); return true;
    }
    escolhe(tipo) { const A = this.arb, L = A.lance; if (A.fase !== "escolha") return; const errado = L.real !== L.chamou; L.tipo = tipo; L.mostra = errado ? L.falta : tipo; A.fase = "video"; A.t = 0; this.emit("desafio", { T: this.teams[L.pediu], fase: "video", tipo, L }); }
    decide() {
      const A = this.arb, L = A.lance, T = this.teams[L.pediu], errado = L.real !== L.chamou, nada = errado && L.falta === "bola" && Math.abs(L.mark.gap) < NITIDO, certo = errado && !nada; A.fase = "veredito"; A.t = 0; T.desafios = this.resta(T) - (certo || nada ? 0 : 1);
      A.historico.push({ time: T.i, certo, set: this.setNo });
      this.emit("veredito", { T, certo, nada, L, resta: T.desafios, vence: this.teams[certo ? L.real : L.chamou] });
      if (certo) { const S = this.ball.shot; this.desfaz(L.antes); this.state = "rally"; A.livre = true; const rede = L.falta === "rede"; if (rede) { this.ball.shot = null; this.serveShot = false; } const n = this.teams[1 - L.real].tempos; this.teams[1 - L.real].tempos = 0; super.point_(L.real, L.motivo); this.teams[1 - L.real].tempos = n; if (rede) this.ball.shot = S; A.livre = false; }
      else if (!nada) this.temperamento(T, 0.09);
    }

    // ---------------------------------------------------------------- comportamento e cartões
    chave(p) { return p.id != null ? `${p.T.i}:${p.id}` : `${p.T.i}:n${p.num}`; }
    // de vez em quando alguém perde a cabeça: mais fácil com o time abatido e em quem lidera pouco
    temperamento(T, q) {
      const r = this.rnd(), c = this.court(T).filter((p) => !this.isHuman(p)); if (!c.length || this.arb.reclamou || r >= q * (1 - 0.6 * T.moral)) return;
      const p = c.reduce((a, b) => (this.calma(b) < this.calma(a) ? b : a)); const g = this.rnd(); this.fala(p, g < 0.015 ? "agride" : g < 0.07 ? "ofende" : "reclama");
    }
    calma(p) { return (p.attrs?.lideranca ?? 50) * 0.6 + ((p.num * 37 + this.arb.set * 11 + this.stats.rallies * 7) % 41); }
    // a pessoa fala com o juiz: o capitão tem esse direito; os outros arriscam mais
    reclama(p) {
      const A = this.arb, L = A.lance; if (!L || A.reclamou || A.fase || this.state !== "dead" || L.pena) return false; A.reclamou = true;
      const risco = (p === p.T.cap ? 0.18 : 0.42) + (L.duvida ? -0.08 : 0.2); p.T.moral = Math.min(1, p.T.moral + 0.04); if (this.rnd() < risco) this.fala(p, "reclama"); else this.emit("ouviu", { p }); return true;
    }
    // escala oficial: a advertência verbal e o amarelo contam para o time; daí em diante, cada atleta sobe a sua
    fala(p, como) {
      const A = this.arb, D = A.dado[p.T.i], k = this.chave(p); A.reclamou = true; let g;
      if (como === "agride") g = "fora"; else if (como === "ofende") g = A.rude[k] >= 2 ? "fora" : "expulso";
      else if (!D.v) { D.v = 1; g = "verbal"; } else if (!D.a) { D.a = 1; g = "amarelo"; } else g = ["vermelho", "expulso", "fora"][Math.min(2, A.rude[k] || 0)];
      if (g === "vermelho") A.rude[k] = 1; else if (g === "expulso") A.rude[k] = 2; else if (g === "fora") A.rude[k] = 3; A.fila.push({ k: this.players.indexOf(p), g });
    }
    mostraCartao({ k, g }) {
      const p = this.players[k], A = this.arb; A.fase = "cartao"; A.t = 0; A.dura = g === "verbal" ? 2.2 : 3.6; A.agora = { k, g };
      this.emit("cartao", { p, T: p.T, g, nome: p.name, num: p.num, texto: GRAUS[g] });
    }
    cumpre({ k, g }) {
      const p = this.players[k]; if (g === "vermelho") { this.pena(1 - p.T.i); this.wait = 2; } else if (g === "expulso" || g === "fora") { this.expulsa(p, g === "fora"); this.wait = Math.max(this.wait, 1.4); }
    }
    // ponto e saque para o adversário, sem rali. Se o set já acabou no lance, fica para o set seguinte
    pena(i) {
      const N = this.need(), [a, b] = this.teams, A = this.arb, T = this.teams[i]; if (Math.max(a.score, b.score) >= N && Math.abs(a.score - b.score) >= 2) { A.pena.push(i); return; }
      if (this.nextServe !== i) { if (this.rotate) { const X = this.teams[this.nextServe]; X.order.push(X.order.shift()); } this.nextServe = i; this.rotate = true; }
      T.score++; A.lance = { pena: true, chamou: i, real: i }; this.msg = "Cartão vermelho"; this.emit("point", { team: i, why: "Cartão vermelho", pena: true });
    }
    reserva(p) { const n = this.players.filter((x) => x.T === p.T).map((x) => x.num), T = p.T; let k = 13; while (n.includes(k) || this.arb.fora.some((f) => f.time === T.i && f.num === k) || (T.banco || []).some((q) => q.num === k)) k++; return { base: p.base, name: "Reserva", num: k, lefty: false, h: p.h, sw: p.sw, attrs: p.attrs ? Object.fromEntries(Object.entries(p.attrs).map(([a, v]) => [a, Math.max(1, v - 6)])) : null, imp: p.imp, gas: 1, id: null, esp: null, golpes: null, box: Object.fromEntries(Object.keys(p.box).map((x) => [x, 0])), jogou: true }; }
    // troca de atleta por expulsão: legal se der, excepcional se não der. Nunca gasta as trocas do set
    entra(p, q) {
      const T = p.T, sai = p.name, saiu = p.id, i = this.guardado ? this.guardado.findIndex((g) => g.human === p) : this.human === p ? 0 : -1; for (const k of FICHA) [p[k], q[k]] = [q[k], p[k]]; q.jogou = true; p.act = p.buf = p.mood = null;
      if (T.cap === p || !T.cap) T.cap = [...T.players].filter((x) => x.base !== "libero" && x.attrs).sort((x, y) => y.attrs.lideranca - x.attrs.lideranca)[0] || null;
      this.emit("troca", { p, T, entra: p.name, sai, eu: p.id === "eu", juiz: true }); return { i, saiu };
    }
    expulsa(p, total) {
      const T = p.T, A = this.arb, nome = p.name, num = p.num, banido = (q) => A.fora.some((f) => f.time === T.i && f.num === q.num); let q = (T.banco || []).filter((x) => x.base === p.base && !banido(x))[0]; if (!q && p.base !== "libero") q = (T.banco || []).filter((x) => x.base !== "libero" && !banido(x))[0];
      const criado = !q; q ||= this.reserva(p); A.fora.push({ time: T.i, num, total }); const { i, saiu } = this.entra(p, q); if (!total) A.volta.push({ k: this.players.indexOf(p), q, criado, num, set: this.setNo });
      // na carreira, quem foi expulso assiste do banco; nos outros jogos a pessoa segue com quem entrou
      if (i === 0 && saiu === "eu" && !this.guardado) { this.human = this.ctl = null; this.castigo = total ? "partida" : "set"; this.emit("castigo", { total }); }
      else if (i >= 0) this.emit("aviso", { name: `${nome} saiu. Você joga com ${p.name}` });
    }
    podeTrocar(T, p, q) { return !this.arb.fora.some((f) => f.time === T.i && (f.num === q.num || f.num === p.num)) && super.podeTrocar(T, p, q); }

    // ---------------------------------------------------------------- andamento
    newRally(first) {
      const A = this.arb; A.lance = A.perto = A.rede = null; A.fase = null; A.fila = []; A.reclamou = false; this.mark = null;
      if (A.set !== this.setNo || this.t === 0) { A.set = this.setNo; for (const T of this.teams) T.desafios = DESAFIOS;
        for (const v of A.volta.reverse()) { const p = this.players[v.k]; if (v.q.num === v.num) {   // de trás para a frente: desfaz as trocas na ordem em que aconteceram
          this.entra(p, v.q); if (p.id === "eu" && !this.guardado) { this.human = this.ctl = p; this.castigo = null; this.emit("castigo", { volta: true }); } } } A.volta = []; A.fora = A.fora.filter((f) => f.total); }
      super.newRally(first);
      if (first && A.pena.length && this.t > 0) { const L = A.pena; A.pena = []; for (const i of L) { this.teams[i].score++; if (this.serving !== i) { this.serving = i; const X = this.teams[i]; X.order.push(X.order.shift()); } this.emit("point", { team: i, why: "Cartão vermelho", pena: true }); } super.newRally(true); }
    }
    step(dt) {
      const A = this.arb;
      if (this.state === "rally") { A.fase = null; for (const p of this.players) { const a = p.act; if (a?.rede != null && a.t >= a.rede) { a.rede = null; this.tocaRede(p); break; } } }
      if (this.state === "dead") {
        const L = A.lance; for (const [p, I] of this.pessoas()) { const P = I.press || {}; if (P.desafia) this.desafia(p.T); if (P.reclama) this.reclama(p); if (A.fase === "escolha" && p.T.i === L?.pediu) for (let i = 0; i < 3; i++) if (P["d" + (i + 1)]) this.escolhe(TIPOS[i][0]); }
        A.t += dt;
        if (!A.fase && L?.ia != null && !L.feito && (L.ia -= dt) <= 0) { L.ia = null; const errado = L.real !== L.chamou; this.desafia(this.teams[1 - L.chamou], errado ? L.falta : L.perto ? "bloqueio" : "bola"); }
        if (A.fase === "escolha" && A.t > ESCOLHA) { const T = this.teams[L.pediu]; T.desafios = this.resta(T) - 1; A.fase = null; this.emit("desafio", { T, fase: "perdeu" }); this.wait = Math.max(this.wait, 1.4); }
        else if (A.fase === "video" && A.t > VIDEO) this.decide();
        else if (A.fase === "veredito" && A.t > VEREDITO) { A.fase = null; this.wait = 1.1; this.emit("desafio", { T: this.teams[L.pediu], fase: "fim" }); }
        else if (A.fase === "cartao" && A.t > A.dura) { A.fase = null; const c = A.agora; A.agora = null; this.cumpre(c); this.emit("cartaoFim", {}); }
        if (!A.fase && A.fila.length && this.wait < 0.9 && L?.ia == null) this.mostraCartao(A.fila.shift());
        if (A.fase) this.wait += dt;   // o jogo espera a decisão
      }
      super.step(dt);
    }
    // entra no ajuste da rede: só o que atravessa um rali
    fotoJuiz() { const A = this.arb; return { d: this.teams.map((T) => this.resta(T)), dado: A.dado, rude: A.rude, fora: A.fora, volta: A.volta, pena: A.pena }; }
    poeJuiz(f) { if (!f) return; const A = this.arb; this.teams.forEach((T, i) => (T.desafios = f.d[i])); Object.assign(A, { dado: f.dado, rude: f.rude, fora: f.fora, volta: f.volta, pena: f.pena, set: this.setNo, fase: null, lance: null, fila: [] }); }
  }
  feitas.set(Base, ComJuiz); return ComJuiz;
}
