// História: condições, textos, efeitos e verificador. As cenas ficam em data/story/*.js
import { KEYS, limita } from "./attributes.js";
import { PESSOAS } from "./data/people.js";
import { POSICOES } from "./data/origins.js";
import { PENEIRA } from "./data/story/peneira.js"; import { ANO1 } from "./data/story/ano1.js"; import { ANO2 } from "./data/story/ano2.js"; import { ANO3 } from "./data/story/ano3.js"; import { LESAO_CENAS } from "./data/story/lesao.js";
import { BASE1 } from "./data/story/base1.js"; import { BASE2 } from "./data/story/base2.js"; import { BASE3 } from "./data/story/base3.js"; import { PRO1 } from "./data/story/pro1.js"; import { PRO2 } from "./data/story/pro2.js"; import { SELECAO } from "./data/story/selecao.js"; import { geralDe } from "./evolve.js"; import { MARCAS_REGRA } from "./base.js"; import { MARCAS_PRO, anoPro, serieDe, liquido } from "./pro.js"; import { MARCAS_SEL } from "./national.js"; import { MARCAS_LEGADO, novatoAqui } from "./legacy.js"; import { LIGADAS } from "./data/story/coop.js"; import { LEGADO } from "./data/story/legado.js"; import { lesiona, LESAO } from "./injuries.js";
import { muda, sorteia } from "./state.js"; import { escalacao } from "./season.js"; import { tabela } from "./competitions.js"; import { dia } from "./calendar.js";
// fase de cada cena: "escola" (padrão), "base" ou "*" (qualquer uma)
const daBase = (L) => L.map((x) => ({ fase: "base", ...x })); export const TODAS = [...PENEIRA, ...ANO1, ...ANO2, ...ANO3, ...LESAO_CENAS, ...daBase([...BASE1, ...BASE2, ...BASE3]), ...SELECAO, ...[...LEGADO, ...PRO1, ...PRO2].map((x) => ({ fase: "profissional", ...x }))]; const naFase = (s, c) => s.fase === "*" || (s.fase || "escola") === c.fase;
export const CENAS = Object.fromEntries(TODAS.map((x) => [x.id, x]));
// coop por Wi-Fi ou Bluetooth: cada acontecimento ligado vira os dois lados (co_<id>_a e _b) e quatro finais (_ss, _sn, _ns, _nn)
for (const x of LIGADAS) {
  for (const l of ["a", "b"]) CENAS[`co_${x.id}_${l}`] = { id: `co_${x.id}_${l}`, fase: "*", scene: { local: x.local, pessoas: x.id === "onibus" ? [] : ["par"] }, lines: x[l].t.map((t) => ({ q: "", t })), choices: x[l].r.map(([t, dica, liga, ef]) => ({ t, dica, liga: !!liga, ef, next: "CENTRAL" })) };
  for (const f in x.fim) CENAS[`co_${x.id}_${f}`] = { id: `co_${x.id}_${f}`, fase: "*", scene: { local: x.local, pessoas: ["par"] }, lines: [{ q: "", t: x.fim[f] }], next: "CENTRAL" };
}
export const PARADAS = { FICHA: "carimbo", JOGO: "fim_amigo", ESCOLHA: "bem_vindo", CENTRAL: null };   // telas no meio da história e a cena que vem depois
export const LOCAIS = ["porta", "fila", "mesa", "arquibancada", "quadra", "rede", "quarto", "vestiario", "escritorio"];
export const historiaNova = () => ({ cena: "chegada", marcas: [], rel: Object.fromEntries(Object.entries(PESSOAS).map(([k, p]) => [k, p.rel])), attr: {}, energia: 0, moral: 0, vistas: {} });
const SE = {
  marca: (h, x) => h.marcas.includes(x), semMarca: (h, x) => !h.marcas.includes(x), origem: (h, x, c) => c.atleta?.origem === x, role: (h, x, c) => c.atleta?.role === x, roles: (h, x, c) => x.includes(c.atleta?.role), rolesNao: (h, x, c) => !x.includes(c.atleta?.role),
  alturaMin: (h, x, c) => c.atleta?.altura >= x, alturaMax: (h, x, c) => c.atleta?.altura <= x, notaMin: (h, x, c) => jogo(c)?.nota >= x, notaMax: (h, x, c) => jogo(c)?.nota <= x, venceu: (h, x, c) => jogo(c)?.venceu === x,
  jeito: (h, x, c) => c.escola?.tecnico.jeito === x, nivelMin: (h, x, c) => c.escola?.nivel >= x, nivelMax: (h, x, c) => c.escola?.nivel <= x,
  temporada: (h, x, c) => c.temporada === x, temporadaMin: (h, x, c) => c.temporada >= x, temporadaMax: (h, x, c) => c.temporada <= x, campeaoMin: (h, x, c) => tacas(c) >= x, campeaoMax: (h, x, c) => tacas(c) <= x, titular: (h, x, c) => !!c.ano && escalacao(c).titular === x, relMin: (h, x) => Object.keys(x).every((k) => h.rel[k] >= x[k]), relMax: (h, x) => Object.keys(x).every((k) => h.rel[k] <= x[k]),
  lesionado: (h, x, c) => (c.lesao?.fase === "parado") === x, energiaMin: (h, x, c) => c.estado?.energia >= x, energiaMax: (h, x, c) => c.estado?.energia <= x, moralMax: (h, x, c) => c.estado?.moral <= x, escolarMin: (h, x, c) => c.estado?.escolar >= x, escolarMax: (h, x, c) => c.estado?.escolar <= x, semanaMin: (h, x, c) => c.ano && dia(c.data) >= c.ano.ini + x * 7,
  ligaMin: (h, x, c) => lugarLiga(c) >= x, ligaMax: (h, x, c) => lugarLiga(c) <= x, titulosMin: (h, x, c) => c.ano?.titulos.length >= x, titulosMax: (h, x, c) => c.ano?.titulos.length <= x, anoNotaMin: (h, x, c) => mediaAno(c) >= x, anoNotaMax: (h, x, c) => mediaAno(c) <= x,
  semMarcas: (h, x) => x.every((m) => !h.marcas.includes(m)), proAno: (h, x, c) => anoPro(c) === x, proAnoMin: (h, x, c) => anoPro(c) >= x, proAnoMax: (h, x, c) => anoPro(c) <= x, serie: (h, x, c) => serieDe(c) === x, temPatro: (h, x, c) => !!c.patro === x, repMin: (h, x, c) => Object.keys(x).every((k) => c.rep[k] >= x[k]),
  clube: (h, x, c) => c.escola?.id === x, clubeNao: (h, x, c) => c.escola?.id !== x, longe: (h, x, c) => !!c.escola?.longe === x, geralMin: (h, x, c) => geralDe(c.atleta) >= x, geralMax: (h, x, c) => geralDe(c.atleta) <= x, noTime: (h, x, c) => c.time?.players.some((p) => p.id === x), foraDoTime: (h, x, c) => !c.time?.players.some((p) => p.id === x), dinheiroMin: (h, x, c) => c.dinheiro >= x,
  idadeMin: (h, x, c) => c.atleta?.idade >= x, idadeMax: (h, x, c) => c.atleta?.idade <= x, novato: (h, x, c) => novatoAqui(c) === x, fimIdade: (h, x, c) => c.legado?.idade >= x,
};
// último jogo em que ele entrou em quadra
const jogo = (c) => c.jogos?.findLast((j) => j.jogou !== false), mediaAno = (c) => { const n = c.ano?.num; return n?.j ? Math.round((n.nota / n.j) * 10) / 10 : 0; };
// taças da carreira toda, com as deste ano
const tacas = (c) => (c.historico || []).filter((r) => r.temporada !== c.temporada).reduce((s, r) => s + r.titulos.length, 0) + (c.ano?.titulos.length || 0);
const lugarLiga = (c) => { const k = c.ano?.comps.find((x) => x.tipo === "liga" && /^(liga|bes|ser)/.test(x.id) && x.times.includes(c.escola.id)); return k ? tabela(k).findIndex((x) => x.id === c.escola.id) + 1 : 0; };
export const vale = (se, c) => Object.entries(se || {}).every(([k, x]) => SE[k](c.historia, x, c));
// o atleta da outra ponta da história ligada. c.quem = quem está olhando ("eu" ou o id do parceiro)
export const outraPonta = (c) => { const d = c.coop?.dupla, q = c.quem || "eu"; return d ? (d[0] === q ? d[1] : d[0]) : null; };
const nomeDe = (c, id) => c.parceiros?.find((p) => p.id === id)?.atleta.nome || (c.principal || c.atleta)?.nome;
export function texto(t, c) {
  const a = c.atleta, j = jogo(c), e = c.escola, p = a && POSICOES[a.role].nome, V = { nome: a?.nome, sobrenome: a?.sobrenome, camisa: a?.camisa, numero: a?.numero, cidade: a?.cidade, altura: a && `${(a.altura / 100).toFixed(2).replace(".", ",")} m`, Posicao: p, posicao: p?.toLowerCase(), placar: j && `${j.a} a ${j.b}`, nota: j && j.nota.toFixed(1).replace(".", ","), escola: e?.name, tecnico: e?.tecnico.nome, rival: c.times?.[c.rival]?.name, escola0: c.escola0?.name, mestre: c.escola0?.tecnico.nome, concorrente: t.includes("{concorrente}") ? escalacao(c).concorrente : null, ajuda: c.contrato?.ajuda, salario: c.contrato && liquido(c, c.contrato.ajuda), geral: a && t.includes("{geral}") ? geralDe(a) : null, idade: a?.idade, adv: j?.adv, escolar: c.estado?.escolar.toFixed(1).replace(".", ","), lugarLiga: t.includes("{lugarLiga}") ? lugarLiga(c) : null };
  if (/\{(par|A|B)\}/.test(t) && c.coop?.dupla) Object.assign(V, { par: nomeDe(c, outraPonta(c)), A: nomeDe(c, c.coop.dupla[0]), B: nomeDe(c, c.coop.dupla[1]) });
  return t.replace(/\{(\w+)\}/g, (m, k) => (V[k] == null ? m : V[k]));
}
export const linhas = (s, c) => s.lines.filter((l) => vale(l.se, c)).map((l) => ({ ...l, t: texto(l.t, c) }));
const EF = {
  rel: (c, x) => { const r = c.historia.rel; for (const k in x) r[k] = Math.max(0, Math.min(100, (r[k] ?? PESSOAS[k].rel) + x[k])); },
  attr: (c, x) => { const alvo = c.atleta?.attrs; for (const k in x) if (alvo) alvo[k] = limita(alvo[k] + x[k]); else c.historia.attr[k] = (c.historia.attr[k] || 0) + x[k]; },   // antes da ficha, guarda para quando o atleta existir
  energia: (c, x) => (c.historia.energia += x), moral: (c, x) => (c.historia.moral += x), estado: (c, x) => { for (const k in x) muda(c, k, x[k], "Uma conversa"); },
  lesao: (c, x) => { for (const k in x) lesiona(c, k, x[k]); }, dinheiro: (c, x) => (c.dinheiro = Math.max(0, c.dinheiro + x)), rep: (c, x) => { for (const k in x) c.rep[k] = Math.max(0, Math.min(100, +(c.rep[k] + x[k]).toFixed(1))); },
};
// escolhe a resposta i (ou só segue, se a cena não pergunta nada). Devolve o próximo destino: id de cena ou uma das PARADAS
export function segue(c, i) {
  const s = CENAS[c.historia.cena], o = s.choices ? s.choices[i] : s; if (!o) throw new Error("resposta inexistente");
  for (const [k, x] of Object.entries(o.ef || {})) EF[k](c, x); if (o.marca && !c.historia.marcas.includes(o.marca)) c.historia.marcas.push(o.marca);
  c.historia.cena = o.next; return o.next;
}
export const passaParada = (c) => { c.historia.cena = PARADAS[c.historia.cena] || "CENTRAL"; };
// cena marcada para um momento ("semana4", "antes:liga"...), se ainda não apareceu e as condições valem. Já marca como vista
export function cenaDe(c, quando) { const x = TODAS.find((s) => s.quando === quando && naFase(s, c) && c.historia.vistas[s.id] == null && vale(s.when, c)); if (!x) return null; c.historia.vistas[x.id] = c.temporada; return x.id; }
// evento solto: de vez em quando, sem repetir na mesma temporada nem na seguinte
export function sorteiaEvento(c, fora = []) { return sorteia(c, (r) => { if (!r.chance(0.42)) return null; const L = TODAS.filter((s) => s.quando === "evento" && !fora.includes(s.id) && naFase(s, c) && c.temporada - (c.historia.vistas[s.id] ?? -9) >= 2 && vale(s.when, c)); if (!L.length) return null; const x = r.pick(L); c.historia.vistas[x.id] = c.temporada; return x.id; }); }
const ESTADO = ["energia", "forma", "moral", "escolar", "confianca"];
export const QUANDO = /^(semana([1-3]?\d)|(antes|depois):(amistoso|treino|intg|liga|copa|mun|reg|est|nac|rival|bes|bef|bco|bng|bnf|bpr|ser|cop|con|cof|mdc|spc|rgp|rgf|slg|slf|scg|scf|sjg|sjf|smg|smf)|sel:(pre|lista|lista2|sub|mundial|jogos|continental)_(sim|nao)|vitoria|derrota|titulo(:sel|:inter)?|fora(:sel)?|aniversario|fim|evento|lesao|volta)$/;
// lista de problemas nas cenas; vazia = tudo certo
export function confere(cenas = TODAS, animacoes = null) {
  const e = [], ids = new Set(), todos = Object.fromEntries(cenas.map((x) => [x.id, x])), postas = new Set([...MARCAS_REGRA, ...MARCAS_PRO, ...MARCAS_SEL, ...MARCAS_LEGADO, ...cenas.flatMap((x) => [x, ...(x.choices || [])]).map((x) => x.marca).filter(Boolean)]);
  const quem = (k, id) => { if (k && k !== "eu" && !PESSOAS[k]) e.push(`${id}: pessoa ${k}`); };
  for (const x of cenas) {
    if (ids.has(x.id)) e.push(`${x.id}: repetida`); ids.add(x.id); if (!LOCAIS.includes(x.scene?.local)) e.push(`${x.id}: local`); for (const k of x.scene.pessoas) quem(k, x.id); if (x.quando && !QUANDO.test(x.quando)) e.push(`${x.id}: quando ${x.quando}`); for (const k in x.when || {}) if (!SE[k]) e.push(`${x.id}: condição ${k}`); if (!x.lines?.length) e.push(`${x.id}: sem falas`); if (x.choices && (x.choices.length < 2 || x.choices.length > 4)) e.push(`${x.id}: ${x.choices.length} respostas`);
    for (const l of x.lines) { quem(l.q, x.id); if (l.q && !x.scene.pessoas.includes(l.q)) e.push(`${x.id}: ${l.q} fala sem estar na cena`); if (l.a && animacoes && !animacoes.includes(l.a)) e.push(`${x.id}: animação ${l.a}`); for (const k in l.se || {}) if (!SE[k]) e.push(`${x.id}: condição ${k}`); for (const k of ["marca", "semMarca"]) if (l.se?.[k] && !postas.has(l.se[k])) e.push(`${x.id}: ninguém cria a marca ${l.se[k]}`); }
    for (const o of x.choices || [x]) { if (!(o.next in todos) && !(o.next in PARADAS)) e.push(`${x.id}: next ${o.next}`); if (x.choices && !(o.t && o.dica)) e.push(`${x.id}: resposta sem texto ou dica`); for (const [k, v] of Object.entries(o.ef || {})) { if (!EF[k]) e.push(`${x.id}: efeito ${k}`); if (k === "rel") for (const q in v) quem(q, x.id); if (k === "estado") for (const q in v) if (!ESTADO.includes(q)) e.push(`${x.id}: estado ${q}`); if (k === "lesao") for (const q in v) if (!(q in LESAO)) e.push(`${x.id}: lesão ${q}`); if (k === "rep") for (const q in v) if (!["local", "nacional", "mundial"].includes(q)) e.push(`${x.id}: reputação ${q}`); if (k === "attr") for (const q in v) if (!KEYS.includes(q)) e.push(`${x.id}: atributo ${q}`); } }
  }
  const viu = new Set(), fila = [cenas[0].id, "l8_adeus", ...cenas.filter((x) => x.quando).map((x) => x.id)]; while (fila.length) { const k = fila.pop(); if (viu.has(k) || !k) continue; viu.add(k); if (k in PARADAS) fila.push(PARADAS[k]); else for (const o of todos[k]?.choices || [todos[k]]) if (o) fila.push(o.next); } for (const k of ids) if (!viu.has(k)) e.push(`${k}: inalcançável`);
  return e;
}
