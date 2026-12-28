// Coop por Wi-Fi ou Bluetooth: cada pessoa tem a própria história, com escolhas próprias, e as histórias se encostam.
// No mesmo aparelho a história é uma só, e nada daqui acontece (p.hist fica null).
import { CENAS, PARADAS, cenaDe, segue, sorteiaEvento, historiaNova, texto } from "./story.js"; import { LIGADAS } from "./data/story/coop.js"; import { visao, timeDo } from "./parceiro.js"; import { muda, sorteia } from "./state.js";
export const coopNovo = () => ({ uniao: 50, vistas: {}, feitas: {}, aberto: null, ultimo: 0 }), MAX_FILA = 4;
const LIGADA = Object.fromEntries(LIGADAS.map((x) => [x.id, x])), EH = /^co_/;
const com = (c) => (c.parceiros || []).filter((p) => p.hist), acha = (c, q) => (q === "eu" ? null : c.parceiros.find((p) => p.id === q));
export const verComo = (c, q) => { const p = acha(c, q); return p ? visao(c, p) : c; };
const nomeDe = (c, q) => (acha(c, q)?.atleta || c.atleta).nome;
// quem passa a jogar no próprio aparelho começa a própria história: na peneira, do carimbo; mais tarde, do dia de hoje
export function abreHistoria(c, p) { if (p.hist) return; const h = historiaNova(); h.cena = c.escola ? "CENTRAL" : "carimbo"; p.hist = h; p.estado = { ...c.estado }; p.motivos = []; p.fila = []; p.rep = { ...c.rep }; p.dinheiro = 0; c.coop ||= coopNovo(); }
// a cena em que a pessoa está agora, ou null se não há nada para ela decidir
export function cenaAtual(c, p) { const h = p.hist; if (!h) return null; for (let i = 0; i < 6; i++) { if (h.cena === "JOGO" ? p.jogos.length : h.cena === "ESCOLHA" ? c.escola : h.cena === "FICHA") { h.cena = PARADAS[h.cena]; continue; } if (h.cena === "CENTRAL" && p.fila.length) { h.cena = p.fila.shift(); continue; } break; } return CENAS[h.cena] ? h.cena : null; }
// respostas que outra pessoa já deu nesta cena: ficam fechadas, para as histórias serem diferentes. Sempre sobram pelo menos duas; se não sobrarem, todas abrem
export function tomadas(c, q, id) { const f = c.coop?.feitas?.[id] || {}, L = CENAS[id]?.choices; if (!L || /^co_/.test(id)) return {}; const o = Object.entries(f).filter(([k]) => k !== q), r = {}; for (const [k, i] of o) r[i] = nomeDe(c, k); return L.length - Object.keys(r).length >= 2 ? r : {}; }
// o que as outras pessoas responderam nesta mesma cena, para aparecer na conversa
export function ecos(c, q, id) { const f = c.coop?.feitas?.[id] || {}, L = CENAS[id]?.choices; if (!L || /^co_/.test(id)) return []; return Object.entries(f).filter(([k]) => k !== q).map(([k, i]) => `${nomeDe(c, k)} já passou por isto. A resposta: ${texto(L[i].t, verComo(c, k))}`); }
// a pessoa q responde i na cena em que está
export function responde(c, q, i) {
  const v = verComo(c, q), id = v.historia.cena, o = CENAS[id].choices?.[i]; if (tomadas(c, q, id)[i]) throw new Error("Essa resposta já tem dono"); segue(v, i); if (!c.coop) return;
  if (!/^co_/.test(id)) { if (o && com(c).length) (c.coop.feitas[id] ||= {})[q] = i; return; }
  const a = c.coop.aberto; if (!a || !o || !id.startsWith(`co_${a.id}_`)) return; a[id.endsWith("_a") ? "ra" : "rb"] = o.liga; if (a.ra === null || a.rb === null) return;
  // as duas responderam: o desfecho vai para a história de cada uma
  const f = (a.ra ? "s" : "n") + (a.rb ? "s" : "n"), n = a.ra + a.rb, fim = `co_${a.id}_${f}`, d = [-3, -1, 8][n]; c.coop.uniao = Math.max(0, Math.min(100, c.coop.uniao + d)); for (const k of [a.a, a.b]) { const w = verComo(c, k); if (n !== 1) muda(w, "moral", n ? 5 : -2, `História com ${nomeDe(c, k === a.a ? a.b : a.a)}`.slice(0, 80)); entrega(c, k, fim); }
  c.coop.aberto = null;
}
function entrega(c, q, id) { const p = acha(c, q); if (!p) { if (c.ano) c.ano.fila.push({ tipo: "cena", id }); return; } p.fila.push(id); while (p.fila.length > MAX_FILA) p.fila.shift(); }
// um momento da temporada chegou ("semana4", "antes:liga"...). Quem está em outro time não vive os jogos deste
export function momento(c, quando) { for (const p of com(c)) { if (timeDo(c, p) !== c.escola.id && !/^semana/.test(quando)) continue; if (/^(aniversario|lesao|volta)$|^sel:|:sel$/.test(quando)) continue; const x = cenaDe(visao(c, p), quando); if (x) entrega(c, p.id, x); } }
export function niver(c, p) { if (!p.hist) return; const x = cenaDe(visao(c, p), "aniversario"); if (x) entrega(c, p.id, x); }
// uma vez por dia: acontecimentos soltos, diferentes para cada pessoa, e os que ligam duas histórias
export function umDia(c, z, d) {
  const L = com(c); if (!L.length || !c.coop) return; const C = c.coop;
  if (d === 2) for (const p of L) if (!p.fila.length) { const viu = [c.historia, ...L.filter((q) => q !== p).map((q) => q.hist)].flatMap((h) => Object.keys(h.vistas).filter((k) => h.vistas[k] === c.temporada)), e = sorteiaEvento(visao(c, p), viu); if (e) entrega(c, p.id, e); }
  const presa = () => L.some((p) => EH.test(p.hist.cena) || p.fila.some((k) => EH.test(k)));
  if ((C.aberto || presa()) && z - C.ultimo > 30) { C.aberto = null; for (const p of L) { p.fila = p.fila.filter((k) => !EH.test(k)); if (EH.test(p.hist.cena)) p.hist.cena = "CENTRAL"; } }   // alguém não respondeu: a vida segue
  if (d !== 4 || C.aberto || presa() || z - C.ultimo < 12 || c.ano.fila.length) return;
  sorteia(c, (r) => {
    if (!r.chance(0.55)) return; const G = r.shuffle(["eu", ...L.map((p) => p.id)]).slice(0, 2), t = (q) => (q === "eu" ? c.escola.id : timeDo(c, acha(c, q))), junto = t(G[0]) === t(G[1]);
    const O = LIGADAS.filter((x) => (!x.onde || (x.onde === "mesmo") === junto) && c.temporada - (C.vistas[x.id] ?? -9) >= 2); if (!O.length) return; const x = r.pick(O);
    C.vistas[x.id] = c.temporada; C.ultimo = z; C.dupla = G; C.aberto = { id: x.id, a: G[0], b: G[1], ra: null, rb: null, dia: z }; entrega(c, G[0], `co_${x.id}_a`); entrega(c, G[1], `co_${x.id}_b`);
  });
}
// a cada semana o corpo de cada um puxa para o ritmo do time, mas a conversa que cada um teve fica
export function semana(c) { for (const p of com(c)) for (const k in p.estado) p.estado[k] = Math.round((p.estado[k] + (c.estado[k] - p.estado[k]) * 0.35) * 10) / 10; }
export const viraAno = (c) => { if (c.coop) { c.coop.feitas = {}; c.coop.aberto = null; c.coop.ultimo = 0; } };
// quem se entende joga um pouco melhor junto: até 0,12 de moral para mais ou para menos
export const entrosa = (c) => (c.coop && com(c).some((p) => timeDo(c, p) === c.escola?.id) ? (c.coop.uniao - 50) / 420 : 0);
const barras = (x) => !!x && ["energia", "forma", "moral"].every((k) => x[k] >= 0 && x[k] <= 100) && x.escolar >= 0 && x.escolar <= 10;
export const histOk = (p, historiaOk) => p.hist === null || (historiaOk(p.hist) && barras(p.estado) && Array.isArray(p.motivos) && p.motivos.length <= 60 && Array.isArray(p.fila) && p.fila.length <= MAX_FILA && p.fila.every((k) => typeof k === "string" && k.length <= 40) && p.dinheiro >= 0 && !!p.rep && ["local", "nacional", "mundial"].every((k) => p.rep[k] >= 0 && p.rep[k] <= 100));
export const coopOk = (c) => { const o = c.coop; return o === null || (!!o && typeof o === "object" && o.uniao >= 0 && o.uniao <= 100 && [o.vistas, o.feitas].every((x) => x && typeof x === "object") && Number.isInteger(o.ultimo) && (o.aberto === null || (o.aberto.id in LIGADA && [o.aberto.a, o.aberto.b].every((q) => q === "eu" || c.parceiros.some((p) => p.id === q))))); };
