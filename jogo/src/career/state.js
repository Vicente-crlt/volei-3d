// Estado inteiro da carreira: um objeto simples, que vira JSON no save. Nada aqui usa tela nem relógio.
import { Rng } from "./rng.js";
import { KEYS, ROLES } from "./attributes.js"; import { geralDe, PONTOS_ANO } from "./evolve.js"; import { dia } from "./calendar.js"; import { ESP } from "./data/specialties.js"; import { treinoNovo, TREINOS } from "./training.js"; import { LESAO } from "./injuries.js"; import { MARCA_DE } from "./pro.js"; import { parceirosOk } from "./parceiro.js"; import { coopOk, histOk } from "./coop.js"; import { FORMACOES } from "./data/formations.js";
export const VERSAO = 12;
export const ESTILOS = ["fade", "curly", "side", "bun", "buzz", "bald"];
// atleta: { nome, sobrenome, apelido, camisa, numero, cidade, idade, role, canhoto, altura, porte, pele, cabelo, estilo, attrs, potencial }
export function novaCarreira({ semente, atleta, time = null, data = "2026-02-02" }) {
  const c = { v: VERSAO, semente: String(semente), rng: new Rng(semente).state(), data, temporada: 1, fase: "escola", atleta: structuredClone(atleta), time: time && structuredClone(time), rival: null, times: null, escola: null, historia: { cena: "CENTRAL", marcas: [], rel: {}, attr: {}, energia: 0, moral: 0, vistas: {} }, jogos: [], foto: "", historico: [], ...extrasV3(), ...extrasV4(), ...extrasV5(), ...extrasV6(), ...extrasV8(), ...extrasV9(), ...extrasV10(), ...extrasV11() };
  const e = valida(c); if (e.length) throw new Error("Carreira inválida: " + e.join("; ")); return c;
}
// campos que chegaram com a temporada: barras de estado, motivos de cada mudança, fração de treino, pontos de crescimento e o ano em andamento
export const extrasV3 = () => ({ estado: { energia: 85, forma: 50, moral: 60, escolar: 7 }, motivos: [], prog: {}, pontos: PONTOS_ANO, cmAno: 0, ano: null });
// fase 4: especialidades aprendidas, lesão atual e notas dos treinos em quadra
export const extrasV4 = () => ({ esp: [], lesao: null, treino: treinoNovo() });
// fase 5: a escola de onde veio, o contrato de formação e o dinheiro guardado
export const extrasV5 = () => ({ escola0: null, contrato: null, dinheiro: 0 });
// fases 6 e 7: profissional (séries, nível que cada clube paga, empréstimo, patrocínio), reputação, seleção do ano e troféus
export const extrasV6 = () => ({ pro: null, series: null, alvo: null, vagas: null, emprestimo: null, patro: null, casa: false, rep: { local: 5, nacional: 0, mundial: 0 }, sel: null, trofeus: [] });
// fase 8: como a carreira terminou. null = ainda joga
export const extrasV8 = () => ({ legado: null });
export const extrasV9 = () => ({ praia: { xp: {}, fds: 0, jogos: {}, camisa: "sem" } });
// carreira com mais gente: os atletas das outras pessoas
export const extrasV10 = () => ({ parceiros: [] });
// coop por Wi-Fi ou Bluetooth: entrosamento e histórias que se encostam
export const extrasV11 = () => ({ coop: null });
const lim = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
// muda uma barra e guarda o porquê, para a tela explicar
export function muda(c, k, d, por) {
  const alvo = k === "confianca" ? c.historia.rel : c.estado, q = k === "confianca" ? "tecnico" : k, antes = alvo[q]; alvo[q] = Math.round(lim(antes + d, 0, k === "escolar" ? 10 : 100) * 10) / 10; d = Math.round((alvo[q] - antes) * 10) / 10; if (!d) return;
  const m = c.motivos.find((x) => x.k === k && x.por === por && x.dia === c.data); if (m) m.d = Math.round((m.d + d) * 10) / 10; else c.motivos.push({ k, d, por, dia: c.data }); while (c.motivos.length > 40) c.motivos.shift();
}
// abre o gerador do save, usa e guarda o novo estado
export function sorteia(c, f) { const r = new Rng(c.rng), x = f(r); c.rng = r.state(); return x; }
export const resumo = (c) => ({ nome: `${c.atleta.nome} ${c.atleta.sobrenome}`, time: c.time?.name || "Sem time", idade: c.atleta.idade, temporada: c.temporada, geral: geralDe(c.atleta), role: c.atleta.role, imagem: c.foto || "", parou: c.legado ? c.legado.ano : null, foto: { pele: c.atleta.pele, cabelo: c.atleta.cabelo, estilo: c.atleta.estilo } });
const texto = (x, n) => typeof x === "string" && x.length > 0 && x.length <= n, num = (x, a, b) => Number.isFinite(x) && x >= a && x <= b, cor = (x) => typeof x === "string" && /^#[0-9a-f]{6}$/i.test(x), obj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
function atletaOk(a, ok) {
  for (const k of ["nome", "sobrenome", "camisa", "cidade"]) ok(texto(a[k], 24), k); ok(a.apelido === "" || texto(a.apelido, 24), "apelido"); ok(Number.isInteger(a.numero) && num(a.numero, 1, 99), "número"); ok(Number.isInteger(a.idade) && num(a.idade, 13, 45), "idade"); ok(ROLES.includes(a.role), "posição"); ok(a.cel === undefined || texto(a.cel, 12), "comemoração"); ok(typeof a.canhoto === "boolean", "mão"); ok(num(a.altura, 150, 220), "altura"); ok(num(a.porte, 0.9, 1.1), "porte"); ok(cor(a.pele) && cor(a.cabelo), "cores"); ok(ESTILOS.includes(a.estilo), "penteado"); ok(num(a.potencial, 1, 99), "potencial"); ok(obj(a.attrs) && KEYS.every((k) => num(a.attrs[k], 1, 99)), "atributos");
}
// lista de problemas; vazia = pode usar. Serve para o save e para arquivo importado
export function valida(c) {
  const e = [], ok = (t, m) => { if (!t) e.push(m); }; if (!obj(c)) return ["não é uma carreira"];
  ok(c.v === VERSAO, "versão"); ok(texto(c.semente, 80), "semente"); ok(Array.isArray(c.rng) && c.rng.length === 4 && c.rng.every((x) => Number.isInteger(x) && x >= 0 && x <= 0xffffffff), "sorteio"); ok(typeof c.data === "string" && /^\d{4}-\d\d-\d\d$/.test(c.data), "data"); ok(Number.isInteger(c.temporada) && num(c.temporada, 1, 60), "temporada"); ok(["escola", "base", "profissional", "fim"].includes(c.fase), "fase"); ok(Array.isArray(c.historico), "histórico");
  const a = c.atleta; if (!obj(a)) return [...e, "atleta"];
  atletaOk(a, ok);
  const historiaOk = (h) => obj(h) && texto(h.cena, 40) && Array.isArray(h.marcas) && h.marcas.length < 500 && h.marcas.every((x) => texto(x, 40)) && obj(h.rel) && Object.values(h.rel).every((x) => num(x, 0, 100)) && obj(h.attr) && obj(h.vistas) && Object.values(h.vistas).every((x) => num(x, 0, 60)) && num(h.energia, -1, 1) && num(h.moral, -2, 2); ok(historiaOk(c.historia), "história");
  ok(Array.isArray(c.jogos) && c.jogos.length <= 200 && c.jogos.every((j) => obj(j) && texto(j.adv, 40) && num(j.a, 0, 99) && num(j.b, 0, 99) && num(j.nota, 0, 10)), "jogos"); ok(c.foto === "" || (typeof c.foto === "string" && c.foto.length < 60000 && /^data:image\/jpeg;base64,[\w+/=]+$/.test(c.foto)), "foto");
  const kit = (k) => obj(k) && ["color", "accent", "text", "shorts"].every((x) => cor(k[x]));
  if (c.escola !== null) { const s = c.escola; ok(obj(s) && ["name", "cidade", "mascote"].every((k) => texto(s[k], 40)) && num(s.nivel, 1, 99) && num(s.estrutura, 1, 5) && obj(s.tecnico) && texto(s.tecnico.nome, 50) && [s.kit, s.kit2, s.libero].every(kit), "escola"); ok(obj(c.times) && Object.keys(c.times).length <= 60 && c.rival in c.times, "times"); for (const t of [c.time, ...(obj(c.times) ? Object.values(c.times) : [])]) ok(obj(t) && texto(t.name, 40) && kit(t.kit) && Array.isArray(t.players) && t.players.length === 7 && (t.banco === undefined ? c.fase !== "profissional" : Array.isArray(t.banco) && t.banco.length === 5) && [...t.players, ...(t.banco || [])].every((p) => obj(p) && texto(p.name, 24) && num(p.h, 0.6, 1.3) && num(p.w, 0.8, 1.2) && cor(p.skin) && cor(p.hair) && ESTILOS.includes(p.hairStyle) && obj(p.attrs) && KEYS.every((k) => num(p.attrs[k], 1, 99))), "elenco"); }
  const s = c.estado; ok(obj(s) && ["energia", "forma", "moral"].every((k) => num(s[k], 0, 100)) && num(s.escolar, 0, 10), "estado"); ok(Number.isInteger(c.pontos) && num(c.pontos, 0, 999) && Number.isInteger(c.cmAno) && num(c.cmAno, 0, 20), "pontos"); ok(obj(c.prog) && Object.entries(c.prog).every(([k, x]) => KEYS.includes(k) && num(x, 0, 1)), "treino"); ok(typeof a.nasc === "string" && /^\d{4}-\d\d-\d\d$/.test(a.nasc), "nascimento");
  ok(Array.isArray(c.motivos) && c.motivos.length <= 60 && c.motivos.every((m) => obj(m) && texto(m.por, 80) && Number.isFinite(m.d)), "motivos");
  ok(Array.isArray(c.esp) && c.esp.length <= 40 && new Set(c.esp).size === c.esp.length && c.esp.every((x) => x in ESP), "especialidades"); const l = c.lesao; ok(l === null || (obj(l) && l.id in LESAO && ["parado", "sensivel"].includes(l.fase) && num(l.total, 1, 200) && num(l.falta, 0, 200)), "lesão");
  const t = c.treino; ok(obj(t) && num(t.selos, 0, 99) && obj(t.rep) && Object.values(t.rep).every((x) => num(x, 0, 9)) && obj(t.notas) && Object.entries(t.notas).every(([k, L]) => k in TREINOS && Array.isArray(L) && L.length <= 3 && L.every((x) => num(x, 0, 1))), "treinos em quadra");
  const z = c.escola0; ok(z === null || (obj(z) && texto(z.name, 40) && obj(z.tecnico) && texto(z.tecnico.nome, 50) && kit(z.kit)), "escola antiga"); const w = c.contrato; ok(w === null || (obj(w) && w.clube === c.escola?.id && num(w.ajuda, 0, 1e7) && Number.isInteger(w.ano)), "contrato"); ok(num(c.dinheiro, 0, 1e10), "dinheiro"); ok(c.fase !== "base" || (z && w && c.escola), "base");
  ok(obj(c.rep) && ["local", "nacional", "mundial"].every((k) => num(c.rep[k], 0, 100)), "reputação"); ok(Array.isArray(c.trofeus) && c.trofeus.length < 600 && c.trofeus.every((x) => obj(x) && texto(x.t, 8) && texto(x.n, 80) && Number.isInteger(x.y)), "troféus"); ok(c.patro === null || (obj(c.patro) && c.patro.id in MARCA_DE && num(c.patro.valor, 0, 1e6)), "patrocínio");
  if (c.fase === "profissional") ok(obj(c.pro) && obj(c.series) && ["A", "B", "C", "E"].every((k) => Array.isArray(c.series[k]) && c.series[k].length === 12) && new Set(Object.values(c.series).flat()).size === 48 && w && Number.isInteger(w.fim) && obj(c.alvo), "profissional"); ok(c.sel === null || (obj(c.sel) && obj(c.sel.times)), "seleção");
  const g = c.legado; ok(g === null ? c.fase !== "fim" : c.fase === "fim" && obj(g) && Number.isInteger(g.ano) && num(g.idade, 13, 45) && num(g.pontos, 0, 1e5) && num(g.lugar, 1, 99) && (g.jogo === null || (obj(g.jogo) && num(g.jogo.nota, 0, 10) && num(g.jogo.a, 0, 99) && num(g.jogo.b, 0, 99))), "legado");
  { const p = c.praia; ok(obj(p) && obj(p.xp) && Object.entries(p.xp).every(([k, v]) => (ESP[k]?.em || ESP[k]?.praia) && num(v, 0, 100)) && num(p.fds, 0, 1e6) && obj(p.jogos) && Object.values(p.jogos).every((v) => Number.isInteger(v) && v >= 0) && ["sem", "com"].includes(p.camisa), "praia"); }
  ok(parceirosOk(c, (x) => { let bom = obj(x); if (bom) atletaOk(x, (t) => { if (!t) bom = false; }); return bom && typeof x.nasc === "string" && /^\d{4}-\d\d-\d\d$/.test(x.nasc); }, (L) => Array.isArray(L) && L.length <= 40 && new Set(L).size === L.length && L.every((x) => x in ESP), (f) => f === "" || (typeof f === "string" && f.length < 60000 && /^data:image\/jpeg;base64,[\w+/=]+$/.test(f))), "parceiros");
  if (Array.isArray(c.parceiros)) ok(coopOk(c) && c.parceiros.every((p) => p && histOk(p, historiaOk)), "histórias do coop");
  if (c.ano !== null) ok(anoOk(c), "temporada em andamento"); if (c.time !== null) { ok(obj(c.time) && texto(c.time.name, 40), "time"); }
  return e;
}
// o ano em andamento: times que existem, placares numéricos e fila conhecida
function anoOk(c) {
  const A = c.ano, id = (x) => x === c.escola?.id || !!A?.turmas?.[x] || !!c.sel?.times?.[x] || (obj(c.times) && x in c.times), placar = (r) => r === null || (obj(r) && num(r.a, 0, 3) && num(r.b, 0, 3) && Array.isArray(r.s) && r.s.length <= 5 && r.s.every((x) => Array.isArray(x) && num(x[0], 0, 99) && num(x[1], 0, 99))), jogo = (j) => obj(j) && texto(j.id, 30) && id(j.a) && id(j.b) && Number.isInteger(j.dia) && texto(j.fase, 40) && placar(j.r);
  return obj(A) && Number.isInteger(A.ini) && num(dia(c.data) - A.ini, -7, 330) && Array.isArray(A.comps) && A.comps.length < 50 && A.comps.every((k) => obj(k) && texto(k.id, 12) && texto(k.nome, 80) && ["liga", "mata"].includes(k.tipo) && k.times.every(id) && k.jogos.length < 140 && k.jogos.every(jogo) && (k.campeao === null || id(k.campeao))) && jogo(A.amistoso) && (A.extras == null || (Array.isArray(A.extras) && A.extras.length < 12 && A.extras.every(jogo))) && (A.turmas == null || (obj(A.turmas) && Object.values(A.turmas).every((t) => obj(t) && texto(t.name, 40) && Array.isArray(t.players) && t.players.length === 7))) && (A.tat == null || (obj(A.tat) && texto(A.tat.time, 40) && (A.tat.forma === null || A.tat.forma in FORMACOES) && [A.tat.ini, A.tat.n, A.tat.v].every(Number.isInteger) && num(A.tat.ini, 0, 5) && num(A.tat.n, 0, 3) && num(A.tat.v, 0, 3) && Number.isInteger(A.tat.sem))) && Array.isArray(A.fila) && A.fila.length < 30 && A.fila.every((f) => obj(f) && ["semana", "cena", "jogo", "prova", "niver", "fimComp", "fim", "lesao", "peneira17", "convoca", "folga"].includes(f.tipo)) && obj(A.plano) && obj(A.num) && Array.isArray(A.titulos);
}
