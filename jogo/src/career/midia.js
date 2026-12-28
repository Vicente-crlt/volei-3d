// Imprensa e redes sociais: jornal da semana, entrevistas, postagens e seguidores. Só regras, sem tela.
// Usa um sorteio próprio, feito da semente e da data: nada aqui muda o resto da carreira. c.midia é opcional; carreira antiga ganha na primeira vez.
import { Rng } from "./rng.js"; import { muda } from "./state.js"; import { fama, serieDe, ehPro } from "./pro.js"; import { dia } from "./calendar.js"; import { PESSOAS } from "./data/people.js"; import { PERGUNTAS, NOTAS, COMENTA, PODE_POSTAR, JORNAL } from "./data/imprensa.js";
import * as T from "./season.js"; import { geralDe } from "./evolve.js";
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), sorte = (c, k) => new Rng(`${c.semente}:midia:${k}`);
export const NOME_JORNAL = JORNAL;
// seguidores que combinam com a fama: 90 na escola, dezenas de milhares no clube, milhões no topo do mundo
export const alcance = (c) => Math.round(90 + 6 * c.rep.local ** 1.6 + 9 * c.rep.nacional ** 2.35 + 14 * c.rep.mundial ** 2.75);
export function midiaDe(c) { return (c.midia ||= { seg: alcance(c), falas: [], posts: [], semana: -1 }); }
export const redondo = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1).replace(".", ",") + " mi" : n >= 1e4 ? Math.round(n / 1e3) + " mil" : n >= 1e3 ? (n / 1e3).toFixed(1).replace(".", ",") + " mil" : String(Math.round(n)));
const cresce = (c, x) => { const m = midiaDe(c), a = m.seg; m.seg = Math.max(40, Math.round(m.seg * (1 + x))); return m.seg - a; };
// depois de cada jogo os seguidores andam na direção da fama, mais rápido quando a atuação é boa
export function depoisDoJogo(c, y) { const m = midiaDe(c), alvo = alcance(c), k = y.jogou ? 0.1 + Math.max(0, y.nota - 6) * 0.05 : 0.05, a = m.seg; m.seg = Math.max(40, Math.round(m.seg + (alvo - m.seg) * k + m.seg * (y.jogou ? (y.nota - 6.2) * 0.006 + (y.venceu ? 0.004 : -0.002) : 0))); return m.seg - a; }
// ------------------------------------------------ texto com nomes
const troca = (t, V) => t.replace(/\{(\w+)\}/g, (_, k) => V[k] ?? "");
function nomes(c, y = {}) { const t = c.time?.name || "", mundo = [c.time, ...Object.values(c.times || {})].filter(Boolean); return { camisa: c.atleta.camisa, nome: c.atleta.nome, time: t, adv: y.adv || "", placar: y.a != null ? `${y.a} x ${y.b}` : "", nota: y.nota ? y.nota.toFixed(1).replace(".", ",") : "", pts: String(y.pts ?? ""), comp: y.comp || "", fase: (y.fase || "").toLowerCase(), cidade: c.escola?.cidade || c.atleta.cidade, tecnico: c.escola?.tecnico?.nome || "O técnico", rival: mundo.find((k) => k.players.some((p) => p.id === "rival"))?.name || "", serie: { A: "Série A", B: "Série B", C: "Série C", E: "liga de fora" }[ehPro(c) ? serieDe(c) : ""] || "" }; }
const cabe = { sempre: () => true, ataca: (c, y) => !["setter", "libero"].includes(c.atleta.role) && y.pts >= 5, levanta: (c) => c.atleta.role === "setter", defende: (c) => c.atleta.role === "libero", vitoria: (c, y) => y.venceu, derrota: (c, y) => !y.venceu, brilho: (c, y) => y.jogou && y.nota >= 8, mal: (c, y) => y.jogou && y.nota < 5.5, final: (c, y) => /^Final/.test(y.fase), titulo: (c, y) => /^Final/.test(y.fase) && y.venceu, rival: (c, y) => y.adv === c.times?.[c.rival]?.name, banco: (c, y) => !y.jogou, pro: (c) => ehPro(c), escola: (c) => c.fase === "escola", contrato: (c) => ehPro(c) && c.contrato?.fim <= c.temporada, veterano: (c) => c.atleta.idade >= 33, sequencia: (c) => c.jogos.slice(-3).length === 3 && c.jogos.slice(-3).every((j) => j.venceu), jejum: (c) => c.jogos.slice(-3).length === 3 && c.jogos.slice(-3).every((j) => !j.venceu) };
export const serve = (q, c, y) => q.quando.split(" ").every((k) => cabe[k](c, y));
// ------------------------------------------------ entrevista na saída da quadra
// y = o que encerraJogo devolveu. null = ninguém quis entrevista hoje
export function entrevista(c, y) {
  if (y.tipo === "amistoso" || !c.escola) return null; const m = midiaDe(c), R = sorte(c, `ent:${c.data}:${c.jogos.length}`), forte = cabe.final(c, y) || cabe.brilho(c, y); if (!R.chance(forte ? 1 : ehPro(c) ? 0.4 : c.fase === "base" ? 0.3 : 0.2)) return null;
  const usadas = m.falas.slice(-8).map((f) => f.id), L = PERGUNTAS.filter((q) => serve(q, c, y) && !usadas.includes(q.id)); if (!L.length) return null; const topo = Math.max(...L.map((q) => q.quando.split(" ").filter((k) => k !== "sempre").length)), P = L.filter((q) => q.quando.split(" ").filter((k) => k !== "sempre").length >= topo - (R.chance(0.35) ? 1 : 0)), q = R.pick(P), V = nomes(c, y);
  return { id: q.id, t: troca(q.t, V), ops: q.r.map((r) => ({ t: troca(r.t, V), tom: r.tom })) };
}
// cada tom mexe em coisas diferentes: quem divide ganha o técnico; quem se garante ganha público, e a cobrança
export const TOM = { humilde: { dica: "O técnico gosta. A torcida respeita", confianca: 2, moral: 1, fama: 0.1, seg: 0.012 }, confiante: { dica: "A torcida gosta. Vão cobrar depois", confianca: -0.5, moral: 2.5, fama: 0.35, seg: 0.03 }, polemico: { dica: "Vira manchete. O técnico não gosta", confianca: -3, moral: 1, fama: 0.7, seg: 0.07 }, calado: { dica: "Ninguém ganha, ninguém perde", confianca: 0.5, moral: -0.5, fama: -0.05, seg: 0 } };
export function responde(c, e, i) {
  const o = e.ops[i], k = TOM[o.tom], m = midiaDe(c), a = c.historia.rel.tecnico; muda(c, "confianca", k.confianca, "Entrevista"); muda(c, "moral", k.moral, "Entrevista"); fama(c, k.fama, !ehPro(c) ? c.fase : serieDe(c)); const seg = cresce(c, k.seg);
  m.falas.push({ id: e.id, dia: c.data, t: o.t, tom: o.tom }); while (m.falas.length > 20) m.falas.shift(); return { seg, tecnico: Math.round((c.historia.rel.tecnico - a) * 10) / 10 };
}
// ------------------------------------------------ jornal: as notas da edição, da mais importante para a menor
export function jornal(c) {
  const R = sorte(c, `jor:${c.data}`), V = nomes(c, c.jogos[c.jogos.length - 1] || {}), u = c.jogos[c.jogos.length - 1], hoje = dia(c.data), novo = u && hoje - dia(u.dia || c.data) <= 8, L = [], m = midiaDe(c), fala = m.falas[m.falas.length - 1];
  const bota = (k, x = {}, y = u) => { const P = NOTAS.filter((n) => n.k === k && (!n.quando || (y && serve(n, c, y)))); if (!P.length) return; const topo = P.filter((n) => n.quando), n = R.pick(topo.length ? topo : P), W = { ...V, ...x }; L.push({ k, t: troca(n.t, W), s: troca(n.s, W) }); };
  if (novo) bota("jogo"); if (c.lesao) bota("lesao"); if (fala && hoje - dia(fala.dia) <= 8) bota("fala", { fala: fala.t.replace(/^"|"$/g, "") });
  const comps = c.ano?.comps || [], lig = comps.find((k) => k.tipo === "liga" && k.times.includes(c.escola?.id) && k.jogos.some((j) => j.r)); if (lig) { const tab = tabelaDe(c, lig); if (tab.length > 1) bota(tab[0] === c.escola.id ? "lider" : "tabela", { lider: T.timeDoId(c, tab[0]).name, comp: lig.nome, lugar: String(tab.indexOf(c.escola.id) + 1) }); }
  const fora = comps.flatMap((k) => k.jogos.filter((j) => j.r && hoje - j.dia <= 7 && hoje >= j.dia && j.a !== c.escola?.id && j.b !== c.escola?.id).map((j) => [k, j])); for (const [k, j] of R.shuffle(fora).slice(0, 3)) { const v = j.r.a > j.r.b, a = T.timeDoId(c, v ? j.a : j.b), b = T.timeDoId(c, v ? j.b : j.a); if (a && b) bota("outros", { a: a.name, b: b.name, pl: `${Math.max(j.r.a, j.r.b)} x ${Math.min(j.r.a, j.r.b)}`, comp: k.nome }); }
  const p = T.proximoJogo(c); if (p) { const l = T.meuLado(c, p); bota("proximo", { adv: T.timeDoId(c, p.a === l ? p.b : p.a).name, comp: T.nomeComp(c, p) }); }
  if (ehPro(c)) bota("mercado"); bota("cidade"); return { data: c.data, n: 1200 + hoje % 5000, L: L.slice(0, 7) };
}
const tabelaDe = (c, k) => { const P = Object.fromEntries(k.times.map((t) => [t, [0, 0]])); for (const j of k.jogos) if (j.r && P[j.a] && P[j.b]) { const s = j.r.a - j.r.b; P[s > 0 ? j.a : j.b][0] += 1; P[j.a][1] += s; P[j.b][1] -= s; } return Object.keys(P).sort((a, b) => P[b][0] - P[a][0] || P[b][1] - P[a][1]); };
// ------------------------------------------------ rede social: o que os outros escrevem e o que você posta (uma vez por semana)
const semanaDe = (c) => Math.floor((dia(c.data) - (c.ano?.ini || 0)) / 7) + c.temporada * 60;
export const podePostar = (c) => midiaDe(c).semana !== semanaDe(c);
export const opcoesDePost = (c) => { const R = sorte(c, `op:${semanaDe(c)}`), u = c.jogos[c.jogos.length - 1] || {}; return R.shuffle(PODE_POSTAR.filter((p) => serve(p, c, u))).slice(0, 3).map((p) => ({ id: p.id, t: troca(p.t, nomes(c, u)), dica: p.dica })); };
export function posta(c, id) {
  if (!podePostar(c)) throw new Error("você já postou nesta semana"); const p = PODE_POSTAR.find((k) => k.id === id), o = opcoesDePost(c).find((k) => k.id === id); if (!p || !o) throw new Error("postagem desconhecida"); const m = midiaDe(c), R = sorte(c, `post:${c.data}`), bem = !p.risco || R.chance(1 - p.risco);
  const seg = cresce(c, bem ? p.seg : -p.seg * 0.8); if (p.moral) muda(c, "moral", bem ? p.moral : -p.moral, "Sua postagem"); if (p.confianca) muda(c, "confianca", p.confianca, "Sua postagem"); m.semana = semanaDe(c); m.posts.push({ dia: c.data, t: o.t, curt: Math.max(3, Math.round(m.seg * R.range(0.06, 0.16) * (bem ? 1 : 1.5))), bem }); while (m.posts.length > 12) m.posts.shift(); return { seg, bem };
}
export function feed(c) {
  const m = midiaDe(c), R = sorte(c, `feed:${c.data}`), u = c.jogos[c.jogos.length - 1], V = nomes(c, u || {}), hoje = dia(c.data), L = m.posts.map((p) => ({ eu: true, de: c.atleta.camisa, arroba: arroba(c.atleta.camisa), t: p.t, curt: p.curt, dias: hoje - dia(p.dia), resp: p.bem ? R.pick(COMENTA.bem) : R.pick(COMENTA.mal) }));
  const quem = { pai: "Pai", amigo: PESSOAS.amigo.nome, rival: PESSOAS.rival.nome, clube: V.time, fa: R.pick(["Torcida de quadra", "Vôlei todo dia", "Bruninha da arquibancada", "Setor três", "Marcos do bairro"]), jornal: JORNAL, colega: R.pick(c.time?.players.filter((p) => !["rival", "eu"].includes(p.id)).map((p) => p.name) || ["Bento"]) };
  if (u && hoje - dia(u.dia || c.data) <= 12) for (const n of R.shuffle(COMENTA.outros.filter((k) => serve(k, c, u))).slice(0, 5)) L.push({ de: quem[n.de], arroba: arroba(quem[n.de]), quem: n.de, t: troca(n.t, V), curt: Math.round(m.seg * R.range(0.004, 0.05) + R.int(2, 30)), dias: hoje - dia(u.dia || c.data) });
  if (c.ano?.comps?.length && c.escola) for (const n of R.shuffle(COMENTA.soltos).slice(0, 2)) L.push({ de: quem[n.de], arroba: arroba(quem[n.de]), quem: n.de, t: troca(n.t, V), curt: Math.round(m.seg * R.range(0.003, 0.02) + R.int(1, 20)), dias: R.int(1, 6) });
  return L.sort((a, b) => a.dias - b.dias).slice(0, 9);
}
export const arroba = (n) => "@" + n.normalize("NFD").replace(/[^\w ]/g, "").trim().toLowerCase().replace(/\s+/g, ".");
void lim; void geralDe;
