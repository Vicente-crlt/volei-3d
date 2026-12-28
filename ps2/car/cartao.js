// Três carreiras no cartão de memória. Cada uma tem dois arquivos (a e b): grava sempre no mais velho, então desligar no meio da gravação não perde a anterior.
// Primeira linha = resumo e conferência; o resto = a carreira. Na lista só a primeira linha é lida.
import { hash } from "../../jogo/src/career/rng.js"; import { migra } from "../../jogo/src/career/save_pc.js"; import { valida, resumo } from "../../jogo/src/career/state.js";
const MARCA = "volei3d-ps2", LADOS = ["a", "b"], arq = (n, l) => "car" + n + l + ".sav"; let D = null, mostra = () => {}, vivo = null; export const liga = (disco, m) => { D = disco; mostra = m || mostra; }, cartao = () => vivo;
const cab = (n, l) => { try { const t = D.linha(arq(n, l)); if (!t) return null; const o = JSON.parse(t); return o.marca === MARCA ? o : { ruim: true }; } catch (e) { return { ruim: true }; } };
export class Saves {
  constructor() { this.pend = null; this.txt = null; this.n = 0; this.q = 0; vivo = this; }
  salva(n, c) { const e = valida(c); if (e.length) return Promise.reject(new Error("Dados inválidos: " + e.join(", "))); this.pend = { n, c }; this.q = 0; return Promise.resolve(); }
  // o texto da carreira é tirado logo depois da tela nova aparecer, antes de qualquer outro botão; o cartão é escrito de tempos em tempos e antes de sair
  tira() { if (!this.pend) return; const { n, c } = this.pend; this.pend = null; this.txt = { n, v: c.v, r: resumo(c), dados: JSON.stringify(c) }; this.n++; }
  quadro() { if (this.pend && ++this.q > 2) { this.tira(); if (this.n >= 6) this.grava(); } }
  grava() { this.tira(); const T = this.txt; if (!T) return true; this.txt = null; this.n = 0; mostra("Salvando no cartão"); const A = LADOS.map((l) => cab(T.n, l)), s = A.map((x) => (x && x.seq) || 0), i = s[0] <= s[1] ? 0 : 1, linha = JSON.stringify({ marca: MARCA, v: T.v, seq: Math.max(s[0], s[1]) + 1, soma: hash(T.dados), tam: T.dados.length, r: T.r }); if (D.grava(arq(T.n, LADOS[i]), linha + "\n" + T.dados)) return true; this.txt = T; return false; }
  um(n, l) { const o = cab(n, l); if (!o || o.ruim) throw new Error("Não consegui ler o save"); const t = D.le(arq(n, l)), d = t.slice(t.indexOf("\n") + 1); if (d.length !== o.tam || hash(d) !== o.soma) throw new Error("O save está corrompido"); const c = migra(JSON.parse(d)), e = valida(c); if (e.length) throw new Error("Dados inválidos: " + e.join(", ")); return c; }
  carrega(n) { if (!this.grava()) return Promise.reject(new Error("Não consegui salvar no cartão.")); mostra("Lendo o cartão"); const A = LADOS.map((l) => [l, cab(n, l)]).filter((x) => x[1]).sort((a, b) => (b[1].seq || 0) - (a[1].seq || 0)); if (!A.length) return Promise.resolve(null); let erro = null; for (const [l] of A) { try { return Promise.resolve({ carreira: this.um(n, l), recuperado: !!erro }); } catch (e) { erro = e; } } return Promise.reject(erro); }
  lista() { this.grava(); return Promise.resolve([1, 2, 3].map((n) => { const A = LADOS.map((l) => cab(n, l)), B = A.filter((x) => x && !x.ruim).sort((a, b) => b.seq - a.seq); return B.length ? { n, ...B[0].r } : { n, vazio: !A[0] && !A[1], estragado: !!(A[0] || A[1]) }; })); }
  apaga(n) { this.pend = this.txt = null; for (const l of LADOS) D.apaga(arq(n, l)); return Promise.resolve(); }
}
