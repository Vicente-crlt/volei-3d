// Categoria de base: janela de clubes, peneira, contrato de formação, ajuda de custo e as competições dos três anos.
import { Rng } from "./rng.js"; import { sorteia, muda } from "./state.js"; import { geral, sorteiaAltura, corpo, limita, KEYS } from "./attributes.js"; import { geraTime, nivelDoTime, VAGAS } from "./teams.js"; import { geralDe } from "./evolve.js";
import { dia } from "./calendar.js"; import { novaLiga, novaMata } from "./competitions.js"; import { CLUBES, CLUBE, DESTINO } from "./data/clubs.js"; import { NOME_ESTADO } from "./data/extras.js";
import { comUniformes, nomes, entra, pessoa, vaga, vagaAmigo, eu, COLETES } from "./start.js"; import { ehPro, COMPRAS_PRO, compraPro } from "./pro.js"; import { viraAno, iniciaTemporada, meuId } from "./season.js";
export const ANO_FINAL = 6, naBase = (c) => c.fase === "base";   // anos 4, 5 e 6 da carreira
export const EVOLUI = 3, RIVAIS = 6, EXIGE = 2;   // quanto os colegas e os adversários crescem por ano, e quanto abaixo do concorrente ainda dá para ser titular
export const categoria = (c) => (c.temporada >= 6 ? "sub-21" : "sub-19");
// marcas que as regras põem na história (as outras nascem de escolhas)
export const MARCAS_REGRA = ["sub17_passou", "sub17_quase", "mudou_clube"];
const marca = (c, m) => { if (!c.historia.marcas.includes(m)) c.historia.marcas.push(m); };
// ------------------------------------------------ elencos
const rapazes = (T, r) => { for (const [i, p] of T.players.entries()) Object.assign(p, corpo(sorteiaAltura(r, VAGAS[i]) - r.int(0, 6), p.w)); return T; };
export const timeBase = (e, r, n, nivel = e.nivel) => rapazes(geraTime(r, nivel, { id: e.id, name: e.name, short: e.mascote, kit: e.kit, kit2: e.kit2, libero: e.libero, moral: 0 }, n), r);
// o elenco de cada clube sai da semente da carreira: quem está do outro lado na peneira é quem você encontra depois
const elencoDe = (c, id, menos = 0) => { const r = new Rng(`${c.semente}:base:${id}`), T = timeBase(comUniformes(CLUBE[id]), r, nomes(r)); if (menos) for (const p of T.players) for (const k of KEYS) p.attrs[k] = limita(p.attrs[k] - menos); return T; };
export const novoAtleta = (r, T, i, nivel, nome) => rapazes(geraTime(r, nivel, { id: T.id, name: T.name }, () => nome), r).players[i];
const nivela = (p, role, alvo) => { const d = alvo - geral(p.attrs, role); if (d > 0) for (const k of KEYS) p.attrs[k] = limita(p.attrs[k] + d); return p; };
// Vítor disputa a sua vaga, ou joga ao seu lado nas posições que têm duas. Bento é o colega de quarto; Dudu só joga se escolheu jogar
export const vagaVitor = (role) => ({ outside: 4, middle: 5 }[role] ?? vaga(role)), vagaBento = (role) => (role === "middle" ? 3 : 5);
const troca = (T, i, p) => { const n = T.players[i].number; entra(T, i, p); if (p.number == null) p.number = n; };
function entraNaBase(c, id) {
  const role = c.atleta.role, acha = (k) => [c.time, ...Object.values(c.times)].flatMap((t) => t.players).find((p) => p.id === k), vitor = acha("rival"), dudu = acha("amigo"), m = c.historia.marcas;
  c.escola0 = { name: c.escola.name, tecnico: { ...c.escola.tecnico }, kit: { ...c.escola.kit }, rel: c.historia.rel.tecnico }; const T = {}; sorteia(c, (r) => { for (const e of CLUBES) T[e.id] = elencoDe(c, e.id); if (vitor) troca(T.cais, vagaVitor(role), nivela({ ...vitor }, role, 66)); if (dudu && !m.includes("dudu_pao")) troca(T.serraec, vagaAmigo(role), nivela({ ...dudu }, VAGAS[vagaAmigo(role)], 48)); troca(T[id], vagaBento(role), pessoa("colega", r, VAGAS[vagaBento(role)], CLUBE[id].nivel, 197)); });
  c.time = T[id]; delete T[id]; c.times = T; c.fase = "base"; veste(c, id); c.historia.rel.tecnico = 42 + (c.escola0.rel >= 70 ? 4 : 0) + (m.includes("sub17_passou") && id === "cais" ? 8 : 0);
}
function veste(c, id) { c.escola = comUniformes(CLUBE[id]); c.rival = id === "cais" ? "farol" : "cais"; }
// muda de clube entre temporadas. Bento vai junto: a vaga dele no clube antigo fica para um atleta novo
function mudaDeClube(c, id) {
  const velho = c.escola.id, b = vagaBento(c.atleta.role), novo = c.times[id], bento = c.time.players[b]; sorteia(c, (r) => { const usados = new Set(c.time.players.map((p) => p.name)); let n; const f = nomes(r); do n = f(); while (usados.has(n)); if (bento.id === "colega") { c.time.players[b] = { ...novoAtleta(r, c.time, b, geral(bento.attrs, VAGAS[b]), n), id: `${velho}-b${c.temporada}`, number: bento.number }; troca(novo, b, bento); } });
  c.times[velho] = c.time; c.time = novo; delete c.times[id]; veste(c, id); c.historia.rel.tecnico = 45; marca(c, "mudou_clube");
}
// ------------------------------------------------ janela: quem quer você no ano que vem
export const ajudaDe = (nivel, g) => Math.max(150, Math.round((200 + (nivel - 49) * 22 + Math.max(0, g - nivel) * 15) / 50) * 50);
const nivelDe = (c, id) => Math.round(naBase(c) ? nivelDoTime(id === c.escola.id ? c.time : c.times[id]) : CLUBE[id].nivel);
const papelDe = (g, n) => (g >= n + 1 ? "Titular" : g >= n - 5 ? "Disputa a vaga" : "Começa no banco");
export const notaPedida = (g, n) => Math.min(8, Math.max(6, Math.round((6 + (n - g) * 0.1) * 10) / 10));
// lista para a tela: { id, tipo: "garantido"|"renova"|"convite"|"peneira", nivel, ajuda, papel, pede, nota }
export function janela(c) {
  const g = geralDe(c.atleta), base = naBase(c), aqui = base ? c.escola.id : DESTINO[Object.keys(DESTINO).find((m) => c.historia.marcas.includes(m))] || "serraec", tent = c.ano.peneiras || {}, sub17 = c.historia.marcas.includes("sub17_passou");
  const faz = (id, tipo) => { const n = nivelDe(c, id); return { id, tipo, nivel: n, ajuda: ajudaDe(n, g), papel: papelDe(g, n), pede: tipo === "peneira" ? notaPedida(g, n) : 0, nota: tent[id] ?? null }; };
  const L = [faz(aqui, base ? "renova" : "garantido")], resto = CLUBES.filter((e) => e.id !== aqui).map((e) => ({ id: e.id, n: nivelDe(c, e.id) })).sort((a, b) => b.n - a.n || (a.id < b.id ? -1 : 1));
  const cabe = (x) => x.n <= g - 1 || (x.id === "cais" && sub17), conv = resto.filter(cabe).slice(0, 4); for (const x of conv.length ? conv : resto.slice(-2)) L.push(faz(x.id, "convite"));
  for (const x of resto.filter((x) => !cabe(x) && x.n <= g + 18 && !L.some((y) => y.id === x.id)).reverse().slice(0, 4)) L.push(faz(x.id, "peneira")); return L;
}
export const passou = (p) => p.tipo !== "peneira" || (p.nota != null && p.nota >= p.pede);
// coletivo da peneira: você com os candidatos contra a base do clube
export function jogoPeneiraBase(c, id, sub17 = false) {
  const role = c.atleta.role, clube = naBase(c) ? structuredClone(c.times[id]) : null; return sorteia(c, (r) => {
    const e = CLUBE[id], n = nomes(r), A = rapazes(geraTime(r, Math.min(nivelDe(c, id) - 3, geralDe(c.atleta) + 4) - (sub17 ? 3 : 0), { id: "candidatos", name: "Candidatos", short: "CAN", kit: COLETES[0], libero: { ...COLETES[0], color: "#6b3f0a", text: "#ffffff" }, moral: 0 }, n), r), B = clube || elencoDe(c, id, sub17 ? 8 : 0); entra(A, vaga(role), eu(c)); return { tipo: "peneira", clube: id, titulo: `Peneira: ${e.name}`, teams: [A, { ...B, moral: 0 }], role, len: "15x1", seed: r.int(1, 1e9), net: 2.43 };
  });
}
export function anotaPeneira(c, id, nota) { (c.ano.peneiras ||= {})[id] = nota; }
// assina com um clube da janela e começa a temporada
export function assina(c, id) {
  const p = janela(c).find((x) => x.id === id); if (!p) throw new Error("clube fora da janela"); if (!passou(p)) throw new Error("ainda não passou na peneira"); const primeira = !naBase(c); let trocas = [];
  if (primeira) { entraNaBase(c, id); c.estado.escolar = 6.5; } else if (id !== c.escola.id) mudaDeClube(c, id);
  c.contrato = { clube: id, ajuda: p.ajuda, ano: c.temporada + 1 }; trocas = viraAno(c, primeira); return trocas;
}
// ------------------------------------------------ dinheiro do jogo: entra a cada 4 semanas, sai na aba Atleta
export const COMPRAS = {
  casa: { nome: "Passagem para casa", preco: 150, cada: 4, txt: "Um domingo com seu pai. Moral +14, energia -4.", longe: true }, sitio: { nome: "Almoço de domingo", preco: 80, cada: 4, txt: "Você paga desta vez. Moral +10.", longe: false },
  massagem: { nome: "Massagista", preco: 200, cada: 3, txt: "Uma sessão inteira. Energia +18." }, comida: { nome: "Nutricionista", preco: 350, cada: 8, txt: "Um cardápio de verdade. Energia +8, forma +10." }, tenis: { nome: "Tênis novo", preco: 900, cada: 40, txt: "Amortece a queda. Menos risco de lesão até o fim do ano." },
};
export const comprasDe = (c) => (ehPro(c) ? COMPRAS_PRO : COMPRAS);
export const faltaCompra = (c, k) => { if (k === "casa" && c.casa) return "Já é seu"; const x = comprasDe(c)[k], w = c.ano.semanas, u = c.ano.compras?.[k]; if (u != null && w - u < x.cada) return x.cada >= 40 ? "Já comprou neste ano" : `De novo em ${x.cada - (w - u)} ${x.cada - (w - u) === 1 ? "semana" : "semanas"}`; return c.dinheiro < x.preco ? "falta" : ""; };
export function compra(c, k) {
  if (faltaCompra(c, k)) throw new Error("não dá para comprar"); if (ehPro(c)) { compraPro(c, k); return; } c.dinheiro -= COMPRAS[k].preco; (c.ano.compras ||= {})[k] = c.ano.semanas; const pai = (n) => (c.historia.rel.pai = Math.min(100, c.historia.rel.pai + n));
  if (k === "casa") { muda(c, "moral", 14, "Domingo em casa"); muda(c, "energia", -4, "Viagem de ônibus"); pai(5); } else if (k === "sitio") { muda(c, "moral", 10, "Almoço em família"); pai(4); } else if (k === "massagem") muda(c, "energia", 18, "Massagem"); else if (k === "comida") { muda(c, "energia", 8, "Alimentação"); muda(c, "forma", 10, "Alimentação"); }
}
export function semanaDaBase(c) { if (c.ano.semanas % 4 === 0 && c.contrato) c.dinheiro += c.contrato.ajuda; if (c.escola.longe) muda(c, "moral", -1.5, "Longe de casa"); }
export const numerosLivres = (c) => { const u = new Set(c.time.players.filter((_, i) => i !== vaga(c.atleta.role)).map((p) => p.number).concat((c.time.banco || []).map((p) => p.number))); return Array.from({ length: 99 }, (_, i) => i + 1).filter((n) => !u.has(n)); };
export function mudaNumero(c, n) { if (!numerosLivres(c).includes(n)) throw new Error("número ocupado"); c.atleta.numero = n; }
// ------------------------------------------------ competições
const S = (c, w, d = 5) => c.ano.ini + w * 7 + d;
export function montaBase(c) {
  const A = c.ano, cat = categoria(c), est = [[], []]; for (const e of CLUBES) est[e.estado].push(e.id);
  est.forEach((ids, i) => A.comps.push(novaLiga("bes" + i, `Estadual ${cat} ${NOME_ESTADO[i]}`, sorteia(c, (r) => r.shuffle(ids)), [4, 5, 6, 8, 9, 11, 12].map((w) => S(c, w)), { peso: 3, passam: 4 })));
  A.provas = (c.escola.id === "unigarcas" ? [10, 20, 28, 37] : [10, 32]).map((w) => S(c, w, 2));
}
const acabou = (c, re) => { const L = c.ano.comps.filter((x) => re.test(x.id)); return L.length && L.every((x) => x.campeao); }, criou = (c, id) => c.ano.comps.some((x) => x.id === id), comp = (c, id) => c.ano.comps.find((x) => x.id === id);
export function encadeiaBase(c) {
  const A = c.ano, cat = categoria(c), novo = (x) => A.comps.push(x), f = (nome, w) => ({ nome, dias: [S(c, w)] }), bo3 = (nome, w) => ({ nome, dias: [S(c, w, 4), S(c, w, 5), S(c, w, 6)] });
  if (!criou(c, "bef0") && acabou(c, /^bes/)) for (const i of [0, 1]) novo(novaMata("bef" + i, `Estadual ${cat} ${NOME_ESTADO[i]}, fase final`, comp(c, "bes" + i).final.slice(0, 4), [f("Semifinal", 13), f("Final", 14)], { peso: 5 }));
  if (!criou(c, "bco") && acabou(c, /^bef/)) { const [x, y] = [comp(c, "bes0").final, comp(c, "bes1").final]; novo(novaMata("bco", `Copa das Bases ${cat}`, x.flatMap((t, i) => (i % 2 ? [y[i], t] : [t, y[i]])), [f("Oitavas de final", 16), f("Quartas de final", 17), f("Semifinal", 18), f("Final", 19)], { peso: 5 })); }
  if (!criou(c, "bng0") && acabou(c, /^bco/)) {
    const [x, y] = [comp(c, "bes0").final, comp(c, "bes1").final], G = [[], [], [], []]; for (let i = 0; i < 4; i++) { const k = i % 2 ? [3, 2, 1, 0] : [0, 1, 2, 3], p = [x[i * 2], y[i * 2], x[i * 2 + 1], y[i * 2 + 1]]; p.forEach((t, j) => G[k[j]].push(t)); }
    const me = G.find((g) => g.includes(meuId(c))), rv = G.find((g) => g.includes(c.rival)); if (me !== rv) { const i = rv.indexOf(c.rival), j = me.indexOf(meuId(c)) === i ? (i + 1) % 4 : i; [me[j], rv[i]] = [rv[i], me[j]]; }   // o clube do Vítor cai sempre no seu grupo
    G.forEach((ids, i) => novo(novaLiga("bng" + i, `Nacional ${cat}, grupo ${i + 1}`, ids, [23, 24, 25, 26, 27, 29].map((w) => S(c, w)), { peso: 6, passam: 2 })));
  }
  if (!criou(c, "bnf") && acabou(c, /^bng/)) { const g = [0, 1, 2, 3].map((i) => comp(c, "bng" + i).final), chave = (a, b) => [g[0][a], g[1][a], g[2][a], g[3][a], g[2][b], g[3][b], g[0][b], g[1][b]], F = (w1, w2, fim) => [f("Quartas de final", w1), f("Semifinal", w2), fim]; novo(novaMata("bnf", `Nacional ${cat}, fase final`, chave(0, 1), F(31, 33, bo3("Final", 35)), { peso: 9 })); novo(novaMata("bpr", `Taça de Prata ${cat}`, chave(2, 3), F(31, 33, f("Final", 35)), { peso: 4 })); }
}
export const TITULO = (id) => /^(bef|bco|bnf|bpr|spc|ser|cop|cof|mdc|rgf|s19f|s21f|s[lcjm]f)/.test(id), CAIU = (k, i) => (k.tipo === "liga" ? i >= k.passam : i > 0);
void dia;
