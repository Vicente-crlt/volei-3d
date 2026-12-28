// Prancheta: a pessoa sugere formação, quem começa sacando e troca de titular. O técnico aceita conforme a confiança.
// Com confiança alta ela decide sozinha. A formação nova é julgada depois de 3 jogos. Fica em c.ano.tat e acaba com o ano ou a troca de clube.
import { muda, sorteia } from "./state.js"; import { geral } from "./attributes.js"; import { VAGAS } from "./teams.js"; import { dia } from "./calendar.js"; import { FORMACOES, SEM_LIBERO, usadas } from "./data/formations.js"; import { BANCO, PERSONAGENS } from "./pro.js";
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), sem = (c) => Math.floor((dia(c.data) - c.ano.ini) / 7);
export const JOGOS_TESTE = 3;
export const tatica = (c) => (c.ano?.tat?.time === c.escola?.id ? c.ano.tat : null);
const abre = (c) => tatica(c) || (c.ano.tat = { time: c.escola.id, forma: null, ini: 0, n: 0, v: 0, sem: -9 });
export const serve = (forma, role) => !(SEM_LIBERO.includes(forma) && ["libero", "setter"].includes(role));   // o líbero precisa de vaga e o levantador precisa armar
export const formasDe = (c) => Object.keys(FORMACOES).filter((f) => serve(f, c.atleta.role));
export const manda = (c) => { const conf = c.historia.rel.tecnico; return conf >= 80 || (conf >= 65 && (c.atleta.attrs.lideranca >= 65 || c.historia.marcas.includes("capitao_pro"))); };
export const podeSugerir = (c) => manda(c) || (tatica(c)?.sem ?? -9) !== sem(c);
// de -2 a 2: a formação aproveita quem o time tem? Dois levantadores pedem um oposto que levante; as sem levantador fixo, um time que levante por igual
export function encaixe(forma, players) {
  const L = players.map((p) => p.attrs.levantamento), resto = (L[1] + L[2] + L[4] + L[5]) / 4;
  return +lim(forma === "5x1" ? (L[0] - L[3] - 8) / 8 : /^[46]x2/.test(forma) ? (L[3] + 14 - L[0]) / 8 : (resto + 12 - L[0]) / 8, -2, 2).toFixed(2);
}
// quem pode entrar do banco: mesma posição, menos a da pessoa e os personagens da história
export function trocas(c) { const T = c.time, L = []; if (T.banco) BANCO.forEach((role, b) => VAGAS.forEach((r, i) => { const e = T.banco[b], s = T.players[i]; if (r === role && role !== c.atleta.role && ![e.id, s.id].some((q) => PERSONAGENS.includes(q))) L.push({ k: `${i}-${b}`, i, b, role, entra: e.name, sai: s.name, ge: geral(e.attrs, role), gs: geral(s.attrs, role) }); })); return L; }
// ideia = { forma, ini, troca }. base = a formação que o técnico usaria. Devolve só o que muda de verdade
export function mudancas(c, d, base) { const t = tatica(c), M = {}; if (d.forma !== (t?.forma || base)) M.forma = d.forma; if (d.ini !== (t?.ini || 0)) M.ini = d.ini; if (d.troca) M.troca = d.troca; return M; }
export function chance(c, d, base, players = c.time.players) {
  const M = mudancas(c, d, base), P = [], j = c.escola.tecnico.jeito; if (M.forma) { if (M.forma === base) P.push(0.95); else P.push(0.42 + (encaixe(M.forma, players) - encaixe(base, players)) * (j === "estudioso" ? 0.12 : 0.07) + (usadas(c.fase, c.escola.nivel).includes(M.forma) ? 0.1 : -0.12)); }
  if (M.ini != null) P.push(0.7); if (M.troca) { const x = trocas(c).find((q) => q.k === M.troca); P.push(x ? 0.4 + (x.ge - x.gs) * 0.06 : 0); }
  if (!P.length) return 0; return lim(Math.min(...P) + (c.historia.rel.tecnico - 50) * 0.012 + (c.atleta.attrs.lideranca - 50) * 0.005 + ({ exigente: -0.1, calmo: 0.05, brincalhao: 0.08 }[j] || 0), 0.03, 0.97);
}
// devolve true se vale já no próximo jogo
export function sugere(c, d, base, players) {
  const M = mudancas(c, d, base); if (!Object.keys(M).length) throw new Error("Nada mudou na prancheta."); if (M.forma && !formasDe(c).includes(M.forma)) throw new Error("Essa formação não tem lugar para a sua posição."); if (M.ini != null && !(Number.isInteger(M.ini) && M.ini >= 0 && M.ini < 6)) throw new Error("Escolha quem começa sacando."); const x = M.troca && trocas(c).find((q) => q.k === M.troca); if (M.troca && !x) throw new Error("Essa troca não dá para fazer."); if (!podeSugerir(c)) throw new Error("Você já deu uma ideia nesta semana.");
  const livre = manda(c), sim = livre || sorteia(c, (r) => r.chance(chance(c, d, base, players))), t = abre(c); t.sem = sem(c); if (!sim) { muda(c, "confianca", -1, "Insistiu numa ideia que o técnico recusou"); return false; }
  if (M.forma) { t.forma = M.forma === base ? null : M.forma; t.n = t.v = 0; } if (M.ini != null) t.ini = M.ini; if (x) [c.time.players[x.i], c.time.banco[x.b]] = [c.time.banco[x.b], c.time.players[x.i]]; return true;
}
// depois de cada jogo do time. Devolve a frase do veredito, ou "" se ainda está em teste
export function julga(c, venceu) {
  const t = tatica(c); if (!t?.forma || t.n >= JOGOS_TESTE) return ""; t.n++; t.v += venceu ? 1 : 0; if (t.n < JOGOS_TESTE) return ""; const nome = FORMACOES[t.forma].nome;
  if (t.v * 2 > t.n) { muda(c, "confianca", 3, `O ${nome} deu certo`); return `Três jogos de ${nome} e ${t.v} vitórias. O técnico gostou da ideia, e ela fica.`; }
  muda(c, "confianca", -2, `O ${nome} não deu certo`); if (manda(c)) return `Três jogos de ${nome} e ${t.v === 1 ? "só 1 vitória" : "nenhuma vitória"}. O técnico deixou a decisão com você.`; t.forma = null; return `Três jogos de ${nome} e ${t.v === 1 ? "só 1 vitória" : "nenhuma vitória"}. O técnico voltou para a formação dele.`;
}
