// Profissional: mundo dos clubes adultos, propostas e contratos, séries e copas, dinheiro, patrocínio, reputação e prêmios.
import { Rng } from "./rng.js"; import { sorteia, muda } from "./state.js"; import { geral, sorteiaAttrs, sorteiaAltura, corpo, limita, KEYS } from "./attributes.js"; import { VAGAS, PELES, CABELOS, nivelDoTime } from "./teams.js";
import { ESTILOS } from "./state.js"; import { geralDe } from "./evolve.js"; import { dia, partes } from "./calendar.js"; import { novaLiga, novaMata, tabela } from "./competitions.js";
import { PRO, CLUBE_PRO, SERIES, REGIOES, PATROCINIOS } from "./data/clubs_pro.js"; import { NOMES, SOBRENOMES } from "./data/names.js"; import { NOMES_FORA } from "./data/countries.js";
import { comUniformes, pessoa, vaga, eu } from "./start.js"; import { iniciaTemporada, meuId } from "./season.js"; import { relativa, soma, nota } from "./stats.js"; import { convocaveis } from "./national.js"; import { envelhece, cuidaNovato, cresceNovato, IDADE_PARAR } from "./legacy.js";
export const ehPro = (c) => c.fase === "profissional", IDADE_FIM = 40, BANCO = ["setter", "outside", "middle", "opposite", "libero"];
export const anoPro = (c) => (c.pro ? c.temporada - c.pro.inicio + 1 : 0), serieDe = (c, id = meuId(c)) => Object.keys(c.series || {}).find((s) => c.series[s].includes(id)) || null;
export const MARCAS_PRO = ["contrato_lealdade", "contrato_minutos", "contrato_dinheiro", "mudou_pro", "jogou_fora", "emprestado", "subiu_serie", "caiu_serie", "perdeu_patrocinio"];
const marca = (c, m) => { if (!c.historia.marcas.includes(m)) c.historia.marcas.push(m); }, tem = (c, m) => c.historia.marcas.includes(m), lim = (x, a, b) => Math.max(a, Math.min(b, x));
export const PERSONAGENS = ["rival", "colega", "veterano", "novato", "eu"];
// ------------------------------------------------ elencos: 7 titulares e 5 reservas
export const novo = (r, role, nivel, id, name, number, idade) => ({ id, name, number, lefty: r.chance(role === "opposite" ? 0.35 : 0.1), ...corpo(sorteiaAltura(r, role), r.range(0.95, 1.05)), skin: r.pick(PELES), hair: r.pick(CABELOS), hairStyle: r.pick(ESTILOS), attrs: sorteiaAttrs(r, role, lim(nivel + r.gauss(0, 2.2), 30, 94)), idade });
const RESERVADOS = ["Vítor", "Eduardo", "Caíque", "Ravi", "Bento", "Túlio", "Juca", "Dudu"];
const nomesDe = (r, fora = null) => { const L = r.shuffle(fora == null ? [...NOMES, ...SOBRENOMES].filter((n) => !RESERVADOS.includes(n)) : NOMES_FORA[fora]); let i = 0; return () => L[i++ % L.length]; };
export function timeAdulto(e, r, nivel, { fora = null, queda = 5 } = {}) {
  const n = nomesDe(r, fora), num = r.shuffle(Array.from({ length: 20 }, (_, i) => i + 1)); return { id: e.id, name: e.name, short: e.mascote || e.name.slice(0, 3), kit: e.kit, kit2: e.kit2, libero: e.libero, moral: 0,
    players: VAGAS.map((role, i) => novo(r, role, nivel, `${e.id}-${i}`, n(), num[i], r.int(20, 33))), banco: BANCO.map((role, i) => novo(r, role, nivel - queda, `${e.id}-b${i}`, n(), num[7 + i], r.int(18, 34))) };
}
// põe o atleta da pessoa no time: titular no lugar do concorrente (que vai para o banco) ou como reserva da posição
export function comEu(c, T0, titular = true, fr = c.atleta.role) {
  const T = structuredClone(T0), v = vaga(fr), b = BANCO.indexOf(fr), m = eu(c, fr); if (titular) { if (fr === c.atleta.role) T.banco[b] = T.players[v]; T.players[v] = m; } else T.banco[b] = m;
  const L = [...T.players, ...T.banco], us = new Set(L.map((p) => p.number)); for (const p of L) if (p !== m && p.number === m.number) { let n = 1; while (us.has(n)) n++; p.number = n; us.add(n); }
  const i = T.players.findIndex((p) => p.id === (tem(c, "capitao_pro") && T0 === c.time ? "eu" : "veterano")); if (i >= 0) T.capitao = i; return T;
}
// junta duas súmulas do mesmo jogo (antes e depois de ele entrar)
export function juntaSumulas(A, B, sets) { const M = new Map(); for (const p of [...A, ...B]) { const k = p.team + ":" + p.id, x = M.get(k); if (!x) M.set(k, { ...p }); else soma(x, p); } for (const x of M.values()) x.nota = nota(x, x.role, sets); return [...M.values()]; }
// ------------------------------------------------ mundo
const foraDe = (id) => ({ vostra: 1, havnik: 1, lumera: 1, brenha: 1, galdo: 1, ostre: 1, castel: 0, hanabe: 2, zefir: 2, jade: 2, bahar: 2, sahre: 2 })[id] ?? null;
const nivela = (p, role, alvo) => { const d = alvo - geral(p.attrs, role); if (d) for (const k of KEYS) p.attrs[k] = limita(p.attrs[k] + d); return p; };
const nivelBase = (p, role, piso) => (geral(p.attrs, role) < piso ? nivela(p, role, piso) : p);
export const casaDoRival = (c) => (tem(c, "vitor_vai") ? "havnik" : "farol");
const troca = (T, onde, i, p) => { const n = T[onde][i].number; p.number = [...T.players, ...T.banco].some((q, k) => q.number === p.number && q !== T[onde][i] && k >= 0) ? n : p.number || n; T[onde][i] = p; };
function criaMundo(c, id) {
  const role = c.atleta.role, acha = (k) => [c.time, ...Object.values(c.times)].flatMap((t) => t.players).find((p) => p.id === k), vitor = structuredClone(acha("rival")), bento = structuredClone(acha("colega")), base = c.escola.id;
  const T = {}; for (const e of PRO) T[e.id] = timeAdulto(comUniformes(e), new Rng(`${c.semente}:pro:${e.id}`), e.nivel, { fora: foraDe(e.id) }); c.series = { A: [], B: [], C: [], E: [] }; c.alvo = {}; for (const e of PRO) { c.series[e.serie].push(e.id); c.alvo[e.id] = e.nivel; }
  const cv = casaDoRival(c), dupla = ["outside", "middle"].includes(role), iv = { outside: 4, middle: 5 }[role] ?? vaga(role); if (vitor) troca(T[cv], "players", iv, { ...nivelBase(vitor, role, 78), idade: c.atleta.idade }); void dupla;
  sorteia(c, (r) => { if (bento) troca(T[base], base === id && role === "middle" ? "players" : "banco", base === id && role === "middle" ? 5 : 2, { ...nivelBase(bento, "middle", CLUBE_PRO[base].nivel - 2), idade: c.atleta.idade }); const v = pessoa("veterano", r, "outside", CLUBE_PRO[id].nivel + 1, 196); v.number = 7; v.idade = 35; const onde = id === cv && role === "outside" ? "banco" : "players"; troca(T[id], onde, onde === "banco" ? 1 : 4, v); });
  c.time = T[id]; delete T[id]; c.times = T;
}
function veste(c, id) { const e = CLUBE_PRO[id]; c.escola = comUniformes({ ...e, nivel: Math.round(c.alvo[id]) }); const v = Object.keys(c.times).find((k) => c.times[k].players.some((p) => p.id === "rival") && serieDe(c, k) === serieDe(c, id)); c.rival = v || e.rival || (serieDe(c, id) === "E" ? "vostra" : "cais"); if (c.rival === id) c.rival = e.rival; }
// ------------------------------------------------ propostas
export const papelDe = (g, n) => (g >= n + 1 ? "Titular" : g >= n - 4 ? "Disputa a vaga" : "Reserva");
const arred = (x) => (x >= 20000 ? Math.round(x / 1000) * 1000 : x >= 3000 ? Math.round(x / 100) * 100 : Math.round(x / 50) * 50);
export const salarioDe = (g, serie, papel) => arred(900 * Math.exp((Math.max(52, g) - 60) * 0.125) * { A: 2.2, B: 1.4, C: 1, E: 3.6 }[serie] * { Titular: 1, "Disputa a vaga": 0.85, Reserva: 0.7 }[papel]);
export const proximas = (c) => { const f = (s) => c.ano?.comps?.find((k) => k.id === "ser" + s)?.final, [A, B, C] = ["A", "B", "C"].map(f); return A && B && C ? { A: [...A.slice(0, 10), ...B.slice(0, 2)], B: [...A.slice(10), ...B.slice(2, 10), ...C.slice(0, 2)], C: [...B.slice(10), ...C.slice(2)], E: c.series.E } : c.series; };
export const podeSubir = (c) => c.fase === "base" && c.temporada < 6 && geralDe(c.atleta) >= 71;
const mult = (sal, anos) => arred(sal * 6 * anos);
export function ofertas(c) {
  if (c.ano.ofertas) return c.ano.ofertas; const g = geralDe(c.atleta), primeira = !ehPro(c), rep = c.rep, S = primeira ? null : proximas(c), aqui = meuId(c);
  const mundo = primeira ? PRO.map((e) => ({ id: e.id, serie: e.serie, n: e.nivel })) : [c.time, ...Object.values(c.times)].map((t) => ({ id: t.id, serie: Object.keys(S).find((s) => S[s].includes(t.id)), n: Math.round(nivelDoTime(t)) })), acha = (id) => mundo.find((x) => x.id === id), L = [];
  const faz = (x, tipo, o = {}) => { const papel = o.papel || papelDe(g, x.n), salario = o.salario ?? salarioDe(g, x.serie, papel), anos = o.anos || 1; return { id: x.id, tipo, serie: x.serie, nivel: x.n, papel, salario, anos, multa: mult(salario, anos), rodadas: 0, ...o }; };
  const livreQ = !primeira && c.contrato.queda && ((s) => s > serieDe(c) && s !== "E")(Object.keys(S).find((s) => S[s].includes(aqui))), ativo = !primeira && c.contrato.fim > c.temporada && !livreQ, casa = acha(aqui);
  if (primeira) { const lapis = tem(c, "lista_lapis"); L.push(faz(casa, "casa", { anos: lapis ? 1 : 2, salario: arred(salarioDe(g, casa.serie, papelDe(g, casa.n)) * (lapis ? 0.7 : 0.85)) })); }
  else if (c.emprestimo) { const d = acha(c.emprestimo.clube), k = c.emprestimo.contrato; if (k.fim > c.temporada) L.push(faz(d, "volta", { salario: k.ajuda, anos: k.fim - c.temporada, multa: k.multa })); else L.push(faz(d, "renova", { anos: 2 })); if (g >= casa.n - 4) L.push(faz(casa, "proposta", { anos: 2 })); }
  else if (ativo) L.push(faz(casa, "fica", { salario: c.contrato.ajuda, anos: c.contrato.fim - c.temporada, multa: c.contrato.multa })); else if (g >= casa.n - 7) L.push(faz(casa, "renova", { anos: 2 }));
  const idade = c.atleta.idade, preso = L.some((o) => ["fica", "volta"].includes(o.tipo)), usados = new Set(L.map((o) => o.id));
  sorteia(c, (r) => {
    const pega = (f, tipo = preso ? "multa" : "proposta", o = {}) => { const P = mundo.filter((x) => !usados.has(x.id) && f(x)); if (!P.length) return; const x = r.pick(P); usados.add(x.id); const bom = r.range(0.92, 1.15), q = faz(x, tipo, { anos: idade > 33 ? 1 : r.int(1, 3), ...o }); q.salario = arred(q.salario * bom); q.multa = mult(q.salario, q.anos); L.push(q); };
    const quer = (x) => (x.serie === "E" ? (rep.mundial >= 12 || rep.nacional >= 40) && g >= x.n - 4 : x.serie === "A" ? rep.nacional >= 8 || g >= x.n : true), v = preso ? 0.55 : 1;
    if (r.chance(v)) pega((x) => quer(x) && x.serie !== "E" && x.n >= g + 2 && x.n <= g + 8); if (r.chance(v)) pega((x) => quer(x) && x.serie !== "E" && Math.abs(x.n - g) <= 2); if (r.chance(v)) pega((x) => quer(x) && x.serie !== "E" && x.n <= g - 2 && x.n >= g - 9); if (r.chance(preso ? 0.35 : 0.7)) pega((x) => quer(x) && x.serie === "E"); const ag = AGENTES[agente(c)]; if (ag.mais && r.chance(ag.mais)) pega((x) => quer(x) && x.n >= g - 6 && x.n <= g + 6); if (ag.fora && r.chance(0.85)) pega((x) => x.serie === "E" && g >= x.n - 6);
    if (ativo && papelDe(g, casa.n) === "Reserva") for (let i = 0; i < 2; i++) pega((x) => x.serie !== "E" && x.n <= g + 1 && x.n >= g - 10, "emprestimo", { anos: 1, salario: c.contrato.ajuda });
    // ninguém fica sem clube: se faltou proposta, os times mais modestos da Série C abrem a porta
    for (const x of mundo.filter((x) => x.serie === "C" && !usados.has(x.id)).sort((a, b) => a.n - b.n)) { if (L.length >= 3) break; if (preso) break; usados.add(x.id); L.push(faz(x, "proposta", { anos: 1 })); }
  });
  for (const o of L) { if (o.tipo === "emprestimo") o.salario = c.contrato.ajuda; if (AGENTES[agente(c)].multa && !["fica", "volta"].includes(o.tipo)) o.multa = arred(o.multa * AGENTES[agente(c)].multa); } return (c.ano.ofertas = L);
}
export const negocia = (o) => ["casa", "renova", "proposta", "multa"].includes(o.tipo) && o.rodadas < 2 && !o.fora;
// ------------------------------------------------ empresários. taxa = parte do salário; conv = quanto ajuda na conversa; mais = chance de trazer mais uma proposta
export const AGENTES = {
  nenhum: { nome: "Você mesmo", taxa: 0, conv: 0, txt: "Ninguém fica com nada. E ninguém fala por você." },
  pai: { nome: "Seu pai", taxa: 0, conv: 0.06, txt: "Lê cada linha antes de você assinar. Não conhece os dirigentes." },
  lucio: { nome: "Lúcio Ferraz", taxa: 0.05, conv: 0.1, multa: 0.7, txt: "Advogado. Consegue multas 30% menores, para você poder sair." },
  caio: { nome: "Caio Brandt", taxa: 0.1, conv: 0.14, mais: 0.7, txt: "Conhece todo mundo. Quase sempre traz mais uma proposta." },
  theo: { nome: "Theo Vasques", taxa: 0.15, conv: 0.12, fora: true, rep: 25, txt: "Trabalha com as ligas de fora. Traz clube estrangeiro quando dá." },
};
export const agente = (c) => (c.agente in AGENTES ? c.agente : tem(c, "agente_caio") ? "caio" : tem(c, "agente_pai") ? "pai" : "nenhum");
export const faltaAgente = (c, id) => (id === agente(c) ? "atual" : c.agenteT === c.temporada ? "ano" : c.rep.nacional < (AGENTES[id].rep || 0) ? "fama" : "");
export function trocaAgente(c, id) { if (!(id in AGENTES) || faltaAgente(c, id)) throw new Error("não dá para trocar agora"); c.agente = id; c.agenteT = c.temporada; const m = c.historia.marcas; for (const k of ["agente_caio", "agente_pai", "agente_nenhum"]) { const i = m.indexOf(k); if (i >= 0) m.splice(i, 1); } marca(c, id === "caio" || id === "pai" ? "agente_" + id : "agente_nenhum"); }
export const PEDIDOS = { salario: "Salário maior", mais: "Um ano a mais", menos: "Um ano a menos", multa: "Multa menor", bonus: "Bônus por título", queda: "Sair livre se cair" };
export const cabePedido = (o, q) => !((q === "mais" && o.anos >= 4) || (q === "menos" && o.anos <= 1) || (q === "multa" && o.corte) || (q === "bonus" && o.bonus) || (q === "queda" && (o.queda || o.serie === "E" || o.serie === "C")));
// contraproposta: até duas rodadas. Insistir depois de um não pode fazer o clube desistir
export function contra(c, i, ped) {
  const L = ofertas(c), o = L[i]; if (!o || !negocia(o) || !(ped in PEDIDOS) || !cabePedido(o, ped)) throw new Error("não dá para negociar isso"); const g = geralDe(c.atleta);
  return sorteia(c, (r) => { const p = lim(0.52 - 0.2 * o.rodadas + (g - o.nivel) * 0.03 + AGENTES[agente(c)].conv + (ped === "salario" ? 0 : 0.12), 0.1, 0.9), sim = r.chance(p); o.rodadas++; if (sim) { if (ped === "salario") o.salario = arred(o.salario * 1.15); else if (ped === "multa") o.corte = 0.5; else if (ped === "bonus") o.bonus = 2; else if (ped === "queda") o.queda = true; else o.anos += ped === "mais" ? 1 : -1; o.multa = arred(mult(o.salario, o.anos) * (o.corte || 1) * (AGENTES[agente(c)].multa || 1)); return { sim, txt: "O clube aceitou." }; }
    if (o.rodadas === 2 && o.tipo !== "casa" && L.filter((x) => !x.fora).length > 2 && r.chance(0.4)) { o.fora = true; return { sim, txt: "O clube desistiu da conversa." }; } return { sim, txt: o.rodadas < 2 ? "O clube disse não. Ainda dá para tentar mais uma vez." : "O clube disse não. A última palavra deles é esta." }; });
}
export function assinaPro(c, i) {
  const L = ofertas(c), o = L[i]; if (!o || o.fora) throw new Error("proposta indisponível"); const primeira = !ehPro(c), mudou = o.id !== meuId(c), novoC = (fim = c.temporada + o.anos) => ({ clube: o.id, ajuda: o.salario, ano: c.temporada + 1, fim, papel: o.papel, multa: o.multa, ...(o.bonus ? { bonus: o.bonus } : {}), ...(o.queda ? { queda: true } : {}) });
  if (primeira) {
    marca(c, o.tipo === "casa" ? "contrato_lealdade" : o.papel === "Titular" || o.salario < Math.max(...L.filter((x) => !x.fora).map((x) => x.salario)) ? "contrato_minutos" : "contrato_dinheiro"); criaMundo(c, o.id); c.fase = "profissional"; c.pro = { inicio: c.temporada + 1, clube1: o.id }; c.lesao = null; veste(c, o.id); c.historia.rel.tecnico = o.papel === "Titular" ? 55 : o.papel === "Reserva" ? 42 : 48; c.contrato = novoC();
  } else {
    if (o.tipo === "emprestimo") { c.emprestimo = { clube: meuId(c), contrato: c.contrato }; marca(c, "emprestado"); } else if (o.tipo === "volta") { const k = c.emprestimo.contrato; c.emprestimo = null; c.contrato = k; } else if (o.tipo !== "fica") c.emprestimo = null;
    if (mudou) { const velho = meuId(c); c.times[velho] = c.time; c.time = c.times[o.id]; delete c.times[o.id]; c.historia.rel.tecnico = o.papel === "Titular" ? 54 : 46; if (o.tipo !== "volta" && o.tipo !== "emprestimo") marca(c, "mudou_pro"); }
    if (!["fica", "volta"].includes(o.tipo)) c.contrato = novoC(); if (["proposta", "multa"].includes(o.tipo)) c.dinheiro += liquido(c, o.salario);   // luvas: um salário
  }
  if (o.serie === "E") marca(c, "jogou_fora"); viraPro(c, primeira); veste(c, o.id); iniciaTemporada(c); return c.ano.trocas;
}
export const liquido = (c, x) => Math.round(x * (1 - AGENTES[agente(c)].taxa));
// bônus de título combinado no contrato: tantos salários por taça do ano
export function fechaBonus(c, titulos) { const b = c.contrato?.bonus; if (!b || !titulos) return 0; const v = liquido(c, c.contrato.ajuda * b * titulos); c.dinheiro += v; return v; }
// garoto de 18 a 21 anos com um nome que o elenco ainda não tem
export const novoPara = (c, r, t, role, nivel) => { const us = new Set([...t.players, ...(t.banco || [])].map((q) => q.name)), f = foraDe(t.id); return novo(r, role, nivel, `${t.id}-n${c.temporada + 1}`, r.pick((f == null ? [...NOMES, ...SOBRENOMES] : NOMES_FORA[f]).filter((n) => !us.has(n) && !RESERVADOS.includes(n))), undefined, r.int(18, 21)); };
// ------------------------------------------------ virada do ano: idade, aposentadoria, trocas (no máximo uma por time), acesso e queda
function viraPro(c, primeira) {
  const trocas = [], ano = partes(c.ano.ini).y + 1, S = primeira ? c.series : proximas(c), cs = primeira ? null : { A: c.ano.comps.find((k) => k.id === "serA")?.final, cop: c.ano.comps.find((k) => k.id === "cop")?.final, eu: serieDe(c) };
  if (!primeira) {
    for (const s of ["A", "B", "C"]) for (const id of S[s]) { const de = serieDe(c, id); if (de === s) continue; const d = s < de ? 1 : -1; c.alvo[id] = lim(c.alvo[id] + d * 2, 60, 86); } const antes = serieDe(c); c.series = structuredClone(S); const agora = serieDe(c); if (antes !== agora && antes !== "E" && agora !== "E") marca(c, agora < antes ? "subiu_serie" : "caiu_serie");
    sorteia(c, (r) => {
      const T = [c.time, ...Object.values(c.times)], mexeu = new Set(), meu = vaga(c.atleta.role); for (const t of T) for (const [L, R] of [[t.players, VAGAS], [t.banco, BANCO]]) L.forEach((p, i) => { p.idade = (p.idade || 24) + 1; if (p.id === "rival") { const g = geral(p.attrs, R[i]), alvo = p.idade <= 31 ? lim(geralDe(c.atleta) + 1, g, Math.min(90, g + 4)) : g - 1; nivela(p, R[i], alvo); return; } if (p.id === "novato") { if (geral(p.attrs, R[i]) < 90) for (const k of KEYS) p.attrs[k] = limita(p.attrs[k] + cresceNovato(c, p)); return; } const d = p.idade <= 22 ? r.int(2, 3) : p.idade <= 26 ? r.int(0, 2) : p.idade <= 31 ? 0 : -1; for (const k of KEYS) p.attrs[k] = limita(p.attrs[k] + (p.idade > 31 && ["potencia", "impulsao", "velocidade", "resistencia"].includes(k) ? d - 1 : d)); });
      cuidaNovato(c, r, mexeu, trocas);
      for (const t of T) { if (mexeu.has(t.id)) continue; const L = [...t.players.map((p, i) => [p, "players", i]), ...t.banco.map((p, i) => [p, "banco", i])].filter(([p]) => p.idade >= (["veterano", "rival", "colega"].includes(p.id) ? IDADE_PARAR : 36)).sort((a, b) => b[0].idade - a[0].idade)[0]; if (!L) continue; const [p, onde, i] = L, role = onde === "banco" ? BANCO[i] : VAGAS[i], us = new Set([...t.players, ...t.banco].map((q) => q.name)), f = foraDe(t.id), pool = (f == null ? [...NOMES, ...SOBRENOMES] : NOMES_FORA[f]).filter((n) => !us.has(n) && !RESERVADOS.includes(n)); t[onde][i] = novo(r, role, c.alvo[t.id] - (onde === "banco" ? 5 : 1), `${t.id}-n${c.temporada + 1}`, r.pick(pool), p.number, r.int(18, 21)); trocas.push({ time: t.name, sai: p.name, entra: t[onde][i].name, por: "Aposentou" }); if (["rival", "colega"].includes(p.id)) marca(c, p.id + "_parou"); mexeu.add(t.id); }
      const liv = r.shuffle(T.filter((t) => !mexeu.has(t.id))); for (let k = 0; k + 1 < liv.length; k += 2) { const [a, b] = [liv[k], liv[k + 1]]; if (!r.chance(0.4) || (foraDe(a.id) == null) !== (foraDe(b.id) == null)) continue; const i = r.pick(VAGAS.map((_, q) => q).filter((q) => ![a.players[q].id, b.players[q].id].some((x) => PERSONAGENS.includes(x)) && !(q === meu && (a === c.time || b === c.time)))); if (i == null) continue; const x = a.players[i], y = b.players[i]; if ([...a.players, ...a.banco].some((p) => p.name === y.name) || [...b.players, ...b.banco].some((p) => p.name === x.name)) continue; [x.number, y.number] = [y.number, x.number]; a.players[i] = y; b.players[i] = x; trocas.push({ time: a.name, sai: x.name, entra: y.name, por: b.name }, { time: b.name, sai: y.name, entra: x.name, por: a.name }); }
      // cada clube puxa o elenco de volta para o nível que consegue pagar: as séries não incham nem murcham com os anos
      for (const t of T) { const d = lim(c.alvo[t.id] - nivelDoTime(t), -3, 3), q = Math.trunc(d) + (r.chance(Math.abs(d % 1)) ? Math.sign(d) : 0); if (q) for (const p of [...t.players, ...t.banco]) if (!PERSONAGENS.includes(p.id)) for (const k of KEYS) p.attrs[k] = limita(p.attrs[k] + q); }
    });
  }
  const porNivel = (s) => [...c.series[s]].sort((a, b) => c.alvo[b] - c.alvo[a]), A = cs?.A || porNivel("A"), cop = cs?.cop || [A[1], A[0]]; c.vagas = { supercopa: [A[0], cop[0] === A[0] ? cop.find((x) => x !== A[0]) : cop[0]], fora: A.slice(0, 4) };
  c.temporada++; if (c.lesao) c.lesao = null; c.data = `${ano}-02-02`; c.estado.energia = 90; c.estado.forma = 45; c.motivos = []; c.sel = null; for (const k in c.rep) c.rep[k] = +(c.rep[k] * 0.93).toFixed(1); c.corpoAno = primeira ? [] : envelhece(c); c.trocasMundo = trocas; if (c.patro && c.patro.fim < c.temporada) c.patro = null; else if (c.patro) Object.assign(c.patro, { feito: 0, falhas: 0 });
}
// ------------------------------------------------ o ano
const S = (c, w, d = 5) => c.ano.ini + w * 7 + d;
export function montaPro(c) {
  const A = c.ano, add = (x) => A.comps.push(x), emb = (L) => sorteia(c, (r) => r.shuffle(L)), f = (nome, w, d = 5) => ({ nome, dias: [S(c, w, d)] });
  add(novaMata("spc", "Supercopa", c.vagas.supercopa, [f("Final", 1)], { peso: 6 }));
  for (const s of ["A", "B", "C", "E"]) add(novaLiga("ser" + s, SERIES[s], emb(c.series[s]), Array.from({ length: 22 }, (_, i) => S(c, 2 + i)), { peso: { A: 6, B: 5, C: 4, E: 6 }[s], sobe: "BC".includes(s) ? 2 : 0, cai: "AB".includes(s) ? 2 : 0 }));
  const forte = (L) => [...L].sort((a, b) => c.alvo[b] - c.alvo[a]), C8 = forte(c.series.C).slice(0, 8); if (serieDe(c) === "C" && !C8.includes(meuId(c))) C8[7] = meuId(c);
  add(novaMata("cop", "Copa Nacional", [...forte(c.series.A), ...forte(c.series.B), ...C8], [f("Primeira fase", 3, 2), f("Oitavas de final", 7, 2), f("Quartas de final", 11, 2), f("Semifinal", 15, 2), f("Final", 19, 2)], { peso: 5 }));
  const E = emb(c.series.E); c.vagas.fora.forEach((t, i) => add(novaLiga("con" + i, `Copa dos Continentes, grupo ${i + 1}`, [t, ...E.slice(i * 3, i * 3 + 3)], [5, 9, 13].map((w) => S(c, w, 2)), { peso: 7, passam: 2 })));
  A.provas = []; A.amistoso.dia = S(c, 0); A.ferias = [S(c, 26, 0), S(c, 28, 0)]; A.fimDia = S(c, 38, 4); A.trocas = (c.trocasMundo || []).filter((x) => [c.time.name, c.times[c.rival]?.name].includes(x.time)); delete c.trocasMundo; A.corpo = c.corpoAno || []; delete c.corpoAno; propoePatrocinio(c);
}
const comp = (c, id) => c.ano.comps.find((x) => x.id === id), acabou = (c, re) => { const L = c.ano.comps.filter((x) => re.test(x.id)); return L.length > 0 && L.every((x) => x.campeao); };
export function encadeiaPro(c) {
  const add = (x) => c.ano.comps.push(x), f = (nome, w, d = 5) => ({ nome, dias: [S(c, w, d)] });
  if (!comp(c, "cof") && acabou(c, /^con/)) { const g = [0, 1, 2, 3].map((i) => comp(c, "con" + i).final); add(novaMata("cof", "Copa dos Continentes, fase final", [g[0][0], g[1][0], g[2][0], g[3][0], g[2][1], g[3][1], g[0][1], g[1][1]], [f("Quartas de final", 17, 2), f("Semifinal", 21, 2), f("Final", 24)], { peso: 9 })); }
  if (!comp(c, "mdc") && acabou(c, /^(serA|cop|cof)$/)) { const L = []; for (const t of [...comp(c, "cof").final.slice(0, 5), comp(c, "serA").campeao, comp(c, "cop").campeao, ...comp(c, "serE").final, ...comp(c, "cof").final]) if (!L.includes(t) && L.length < 8) L.push(t); add(novaMata("mdc", "Mundial de Clubes", L, [f("Quartas de final", 25, 3), f("Semifinal", 25), f("Final", 25, 6)], { peso: 10 })); }
  if (!comp(c, "rgp0") && acabou(c, /^ser/) && dia(c.data) >= c.ano.ferias[1]) for (let i = 0; i < 4; i++) { const L = sorteia(c, (r) => r.shuffle(Object.values(c.series).flat().filter((id) => CLUBE_PRO[id].regiao === i))); for (const g of [0, 1]) add(novaLiga(`rgp${i * 2 + g}`, `Taça ${REGIOES[i]}, grupo ${g + 1}`, L.slice(g * 6, g * 6 + 6), [29, 30, 31, 32, 33].map((w) => S(c, w)), { peso: 3, passam: 4 })); }
  if (!comp(c, "rgf0") && acabou(c, /^rgp/)) for (let i = 0; i < 4; i++) { const [x, y] = [0, 1].map((g) => comp(c, `rgp${i * 2 + g}`).final); add(novaMata("rgf" + i, `Taça ${REGIOES[i]}, fase final`, [x[0], y[0], x[1], y[1], y[2], x[2], y[3], x[3]], [f("Quartas de final", 34), f("Semifinal", 35), f("Final", 36)], { peso: 5 })); }
}
// ------------------------------------------------ reputação: local, nacional e mundial
const ALCANCE = { escola: [0.5, 0.03, 0], base: [0.6, 0.2, 0], C: [0.7, 0.28, 0.01], B: [0.7, 0.5, 0.03], A: [0.5, 0.85, 0.12], E: [0.3, 0.55, 0.6], fora: [0.4, 0.8, 0.8], sel: [0.8, 1.2, 1.0] };
export function fama(c, x, onde) { const a = ALCANCE[onde], R = c.rep; ["local", "nacional", "mundial"].forEach((k, i) => { const d = x * a[i]; R[k] = +lim(R[k] + (d > 0 ? d * 0.62 * Math.max(0.05, 1.02 - R[k] / 100) : d * 0.5), 0, 100).toFixed(1); }); }
export const ondeFoi = (c, j) => (j.a.startsWith("sel_") ? "sel" : !ehPro(c) ? c.fase : /^(co[nf]|mdc)/.test(j.comp) ? "fora" : serieDe(c));
export const nivelRep = (v) => (v >= 75 ? "Ídolo" : v >= 50 ? "Muito conhecido" : v >= 28 ? "Conhecido" : v >= 10 ? "Já ouviram falar" : "Desconhecido");
// onde se joga e quanta gente vai: escola, ginásio médio ou arena. Final enche, fama também
export function ginasio(c, j, kit) { const sel = j.a.startsWith("sel_"), s = ehPro(c) ? serieDe(c) : null, nivel = c.fase === "escola" ? (/^nac/.test(j.comp) ? 1 : 0) : sel || s === "A" || s === "E" || /^(cof|mdc|spc)/.test(j.comp) ? 2 : 1, base = { escola: 0.22, base: 0.18 }[c.fase] ?? { C: 0.35, B: 0.55, A: 0.68, E: 0.75 }[s]; return { nivel, cheio: +lim((sel ? 0.85 : base) + c.rep.local * 0.0022 + (/^Final/.test(j.fase) ? 0.35 : /^Semi/.test(j.fase) ? 0.15 : 0), 0.1, 1).toFixed(2), cor: kit?.color }; }
// ------------------------------------------------ patrocínio
export const MARCA_DE = Object.fromEntries(PATROCINIOS.map((p) => [p.id, p]));
export const podePatro = (c) => PATROCINIOS.filter((p) => c.rep[p.escopo] >= p.min).slice(-2);
function propoePatrocinio(c) { c.ano.propPatro = !c.patro && podePatro(c).length ? podePatro(c).map((p) => p.id) : null; }
export function aceitaPatro(c, id) { if (!c.ano.propPatro?.includes(id)) throw new Error("marca indisponível"); const p = MARCA_DE[id]; c.patro = { id, valor: p.valor, fim: c.temporada, feito: 0, falhas: 0 }; c.ano.propPatro = null; }
export const recusaPatro = (c) => { c.ano.propPatro = null; };
// quem quase não pontua (líbero e levantador) recebe a meta em jogos
export const metaDe = (c, id) => { const m = MARCA_DE[id].meta; return m.k === "pts" && ["setter", "libero"].includes(c.atleta.role) ? { k: "jogos", n: 24, t: "24 jogos em quadra no ano" } : m; };
export const metaPatro = (c) => { const m = metaDe(c, c.patro.id), n = c.ano.num, v = m.k === "jogos" ? n.j : m.k === "pts" ? n.pts : m.k === "titulos" ? c.ano.titulos.length : n.j ? relativa(n.nota / n.j, c.atleta.role) : 0; return { ...m, v: +v.toFixed(1), ok: v >= m.n && (m.k !== "nota" || n.j >= 8) }; };
// salário e patrocínio a cada 4 semanas. Compromisso que ficou para trás não é pago; duas falhas e a marca vai embora
export function semanaPro(c) {
  const p = c.ano.plano.patrocinio || 0, X = c.patro; if (X) X.feito += p; if (c.casa) muda(c, "energia", 2, "Dormir no seu apartamento"); if (c.ano.semanas % 4) return; c.dinheiro += liquido(c, c.contrato.ajuda);
  if (X) { const q = MARCA_DE[X.id]; if (X.feito >= q.bl) c.dinheiro += X.valor; else { X.falhas++; muda(c, "moral", -3, `${q.nome} reclamou`); if (X.falhas >= 2) { c.patro = null; c.ano.plano.descanso += c.ano.plano.patrocinio || 0; c.ano.plano.patrocinio = 0; marca(c, "perdeu_patrocinio"); fama(c, -4, "A"); } } X.feito = 0; }
}
// meta batida no fim do ano: paga três parcelas de uma vez
export function fechaPatro(c) { if (!c.patro) return null; const m = metaPatro(c), q = MARCA_DE[c.patro.id], r = { nome: q.nome, ...m, premio: m.ok ? c.patro.valor * 3 : 0 }; c.dinheiro += r.premio; return r; }
// ------------------------------------------------ o que o dinheiro compra
export const COMPRAS_PRO = {
  familia: { nome: "Ajuda para casa", preco: 2000, cada: 8, txt: "Conta, remédio da avó e o telhado. Moral +12." }, viagem: { nome: "Passagem para casa", preco: 400, cada: 4, txt: "Um domingo com seu pai. Moral +14, energia -4." }, massagem: { nome: "Massagista", preco: 600, cada: 3, txt: "Uma sessão inteira. Energia +18." },
  fisio: { nome: "Fisioterapeuta particular", preco: 9000, cada: 40, txt: "Metade do risco de lesão até o fim do ano." }, preparador: { nome: "Preparador físico", preco: 12000, cada: 40, txt: "Treino físico rende 25% a mais até o fim do ano." }, tenis: { nome: "Equipamento de primeira", preco: 3000, cada: 40, txt: "Tênis e joelheira sob medida. Menos risco de lesão até o fim do ano." },
  casa: { nome: "Apartamento", preco: 90000, cada: 99, txt: "Seu, com cama do seu tamanho. Energia +2 por semana, para sempre." },
};
export function compraPro(c, k) { const m = COMPRAS_PRO[k], pai = (n) => (c.historia.rel.pai = Math.min(100, c.historia.rel.pai + n)); c.dinheiro -= m.preco; (c.ano.compras ||= {})[k] = c.ano.semanas; if (k === "familia") { muda(c, "moral", 12, "Ajudou em casa"); pai(5); } else if (k === "viagem") { muda(c, "moral", 14, "Domingo em casa"); muda(c, "energia", -4, "Viagem"); pai(5); } else if (k === "massagem") muda(c, "energia", 18, "Massagem"); else if (k === "casa") { c.casa = true; muda(c, "moral", 10, "Casa própria"); } }
// ------------------------------------------------ prêmios de cada competição: melhor jogador, artilheiro e seleção
export function premios(k) {
  const min = Math.max(2, Math.ceil(Math.max(0, ...Object.values(k.art).map((a) => a[3])) * 0.5)), L = Object.entries(k.art).filter(([, a]) => a[3] >= min).map(([id, a]) => ({ id: id.split(":").pop(), nome: a[0], time: a[1], role: a[2], j: a[3], pts: a[4], nota: relativa(a[5] / a[3], a[2]) })); if (L.length < 7) return null; const por = (r) => L.filter((p) => p.role === r).sort((a, b) => b.nota - a.nota), top = (r, n) => por(r).slice(0, n);
  const sel = [...top("setter", 1), ...top("outside", 2), ...top("middle", 2), ...top("opposite", 1), ...top("libero", 1)]; const campea = (p) => (p.time === k.campeao ? 0.25 : 0); return { mvp: [...L].sort((a, b) => b.nota + campea(b) - a.nota - campea(a))[0], art: [...L].sort((a, b) => b.pts - a.pts)[0], sel };
}
// troféus da pessoa: título, prêmio e convocação. Guarda pouco: tipo, nome e ano
export function guardaTrofeus(c, k, campeao) { const y = partes(c.ano.ini).y, add = (t, n) => c.trofeus.push({ t, n, y }), nome = k.nome.replace(/, (fase final|grupo \d+)$/, ""), L = []; if (campeao) add("taca", nome); if (k.peso < 4) return L; const p = premios(k); if (!p) return L; if (p.mvp.id === "eu") { add("mvp", nome); L.push("Melhor jogador"); } if (p.art.id === "eu") { add("art", nome); L.push("Maior pontuador"); } if (p.sel.some((x) => x.id === "eu")) { add("sel", nome); L.push("Seleção do campeonato"); } if (L.length) fama(c, 3 * L.length, k.id.startsWith("s") && /^s[lcjm]/.test(k.id) ? "sel" : ehPro(c) ? serieDe(c) : c.fase); return L; }
export const CAMPEOES = /^(spc|ser|cop|cof|mdc|rgf|slf|scf|sjf|smf)/, TITULO_PRO = /^(spc|ser|cop|cof|mdc|rgf|slf|scf|sjf|smf)/; void tabela; void convocaveis;
