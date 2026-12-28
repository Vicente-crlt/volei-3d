// Três espaços de save com cópia anterior, versão, migração, exportar e importar.
// O armazenamento vem de fora ({ get(k), put({ k: v, ... }), del([k]) }, com put de tudo ou nada): IndexedDB no navegador, memória nos testes.
import { hash } from "./rng.js";
import { criaTimes } from "./start.js"; import { iniciaTemporada } from "./season.js"; import { historiaNova } from "./story.js"; import { extrasV3, extrasV4, extrasV5, extrasV6, extrasV8, extrasV9, extrasV10, extrasV11 } from "./state.js";
import { ESCOLAS } from "./data/schools.js";
import { semHist } from "./parceiro.js"; import { montaEscola } from "./school.js"; import { VERSAO, valida, resumo } from "./state.js";
export const ESPACOS = [1, 2, 3], LIMITE = 3 * 1024 * 1024;
const MARCA = "volei3d-carreira";
// MIGRA[n] transforma um save da versão n na versão n + 1
export const MIGRA = {
  // 1 → 2: os times passam a ficar todos no save. O rival já conhecido mantém o elenco
  1: (c) => { const velho = c.rival; c.times = null; if (c.escola && velho) { c.rival = ESCOLAS.find((e) => e.name === velho.name).id; c.times = { ...criaTimes(c), [c.rival]: velho }; } return c; },
  // 2 → 3: calendário, barras de estado e pontos. As escolas que já existiam mantêm o elenco; as que faltam são criadas e o ano começa na primeira semana
  2: (c) => { Object.assign(c, extrasV3(), extrasV4()); c.atleta.nasc = "2011-06-15"; c.historia = { ...historiaNova(), ...c.historia, rel: { ...historiaNova().rel, ...c.historia.rel }, vistas: {} }; if (c.escola) { c.times = { ...criaTimes(c), ...c.times }; c.jogos = c.jogos.map((j) => ({ ...j, jogou: true })); iniciaTemporada(c); } return c; },
  // 3 → 4: especialidades, lesões e notas de treino começam vazias
  3: (c) => Object.assign(c, { ...extrasV4(), ...(c.treino && c.esp ? { esp: c.esp, treino: c.treino } : {}) }),
  // 4 → 5: base. Quem ainda está na escola não muda nada
  4: (c) => Object.assign(c, { ...extrasV5() }),
  // 5 → 6: profissional e seleção. A fama e a sala de troféus saem do que ele já fez
  5: (c) => { Object.assign(c, extrasV6()); const H = c.historico || []; for (const r of H) for (const n of r.titulos) c.trofeus.push({ t: "taca", n: n.replace(/, (fase final|grupo \d+)$/, ""), y: r.ano }); const t = c.trofeus.length; c.rep.local = Math.min(60, 5 + H.length * 4 + t * 4); c.rep.nacional = c.fase === "base" ? Math.min(25, 2 + t * 2) : Math.min(8, t); if (c.ano) c.ano.plano.patrocinio = 0; return c; },
  // v7: ataques liberados. Quem já passou do primeiro ano não perde o que usava
  6: (c) => { const r = c.atleta.role, G = [...(c.temporada > 1 ? { middle: ["g_china", "g_chinaf"], outside: ["g_chutada", "g_fundo"], opposite: ["g_chutada", "g_fundo"], setter: ["g_cabeca"] }[r] || [] : []), ...(c.esp.includes("china") ? ["g_china"] : []), ...(c.esp.includes("pipe") ? ["g_fundo"] : [])]; for (const g of G) if (!c.esp.includes(g)) c.esp.push(g); return c; },
  7: (c) => Object.assign(c, extrasV8()),
  // 8 → 9: jogos de fim de semana
  8: (c) => Object.assign(c, extrasV9()),
  // 9 → 10: jogo-treino, amistosos e interclasse, do dia de hoje em diante
  9: (c) => { if (c.ano && !c.ano.extras) montaEscola(c); return c; },
  // 10 → 11: carreira com mais gente
  10: (c) => Object.assign(c, extrasV10()),
  // 11 → 12: história própria para quem joga pelo próprio aparelho
  11: (c) => { Object.assign(c, extrasV11()); for (const p of c.parceiros) Object.assign(p, semHist()); return c; },
};
export function migra(c, passos = MIGRA, ate = VERSAO) { if (!Number.isInteger(c?.v) || c.v < 1) throw new Error("Versão desconhecida"); if (c.v > ate) throw new Error("Este save é de uma versão mais nova do jogo"); while (c.v < ate) { const f = passos[c.v]; if (!f) throw new Error(`Falta converter da versão ${c.v}`); const v = c.v; c = f(c); c.v = v + 1; } return c; }
const empacota = (c, quando) => { const dados = JSON.stringify(c); return { marca: MARCA, v: c.v, quando, soma: hash(dados), resumo: resumo(c), dados }; };
function abre(r) { if (!r || r.marca !== MARCA || typeof r.dados !== "string") throw new Error("O arquivo não é um save do Vôlei 3D"); if (r.dados.length > LIMITE) throw new Error("O save é grande demais"); if (hash(r.dados) !== r.soma) throw new Error("O save está corrompido"); const c = migra(JSON.parse(r.dados)), e = valida(c); if (e.length) throw new Error("Dados inválidos: " + e.join(", ")); return c; }
export class Saves {
  constructor(store, agora = () => 0) { this.s = store; this.agora = agora; this.fila = Promise.resolve(); }
  // um save por vez: dois seguidos não se atropelam
  salva(n, c) { const e = valida(c); if (e.length) return Promise.reject(new Error("Não salvei, dados inválidos: " + e.join(", "))); const novo = empacota(c, this.agora()); if (novo.dados.length > LIMITE) return Promise.reject(new Error("O save passou de 3 MB")); return this.vez(async () => { const velho = await this.s.get("carreira" + n), put = { ["carreira" + n]: novo }; try { abre(velho); put["carreira" + n + ".antes"] = velho; } catch { /* a atual não presta: mantém a cópia anterior */ } await this.s.put(put); return novo.resumo; }); }
  vez(f) { const p = this.fila.then(f); this.fila = p.catch(() => {}); return p; }
  // devolve { carreira, recuperado } ou null se o espaço está vazio. recuperado = usou a cópia anterior
  carrega(n) { return this.vez(async () => { const a = await this.s.get("carreira" + n), b = await this.s.get("carreira" + n + ".antes"); if (!a && !b) return null; try { return { carreira: abre(a), recuperado: false }; } catch (erro) { if (!b) throw erro; return { carreira: abre(b), recuperado: true }; } }); }
  lista() { return this.vez(async () => { const L = []; for (const n of ESPACOS) { const a = await this.s.get("carreira" + n), b = await this.s.get("carreira" + n + ".antes"); let r = null; for (const x of [a, b]) if (!r) { try { r = { n, ...resumo(abre(x)), quando: x.quando }; } catch { /* tenta a cópia */ } } L.push(r || { n, vazio: !a && !b, estragado: !!(a || b) }); } return L; }); }
  apaga(n) { return this.vez(() => this.s.del(["carreira" + n, "carreira" + n + ".antes"])); }
  exporta(n) { return this.carrega(n).then((r) => { if (!r) throw new Error("Espaço vazio"); return JSON.stringify(empacota(r.carreira, this.agora())); }); }
  async importa(n, texto) { if (typeof texto !== "string" || texto.length > LIMITE * 2) throw new Error("O arquivo é grande demais"); let r; try { r = JSON.parse(texto); } catch { throw new Error("O arquivo não é um save do Vôlei 3D"); } const c = abre(r); await this.salva(n, c); return c; }
}
export const memoria = () => { const m = new Map(); return { m, async get(k) { return m.has(k) ? structuredClone(m.get(k)) : undefined; }, async put(o) { for (const k in o) m.set(k, structuredClone(o[k])); }, async del(l) { for (const k of l) m.delete(k); } }; };
