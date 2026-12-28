// Carreira de técnico: clube, elenco, treino da semana, mercado, base, diretoria, entrevistas e propostas. Só regras; as telas ficam em ui/tecnico.js.
// Usa os 36 clubes adultos daqui (séries A, B e C). Um ano tem 11 rodadas da série, 5 fases da Copa do País, semifinal e final.
import { Rng } from "./career/rng.js"; import { novaLiga, novaMata, anda, tabela, vence } from "./career/competitions.js"; import { PRO, CLUBE_PRO, SERIES } from "./career/data/clubs_pro.js";
import { timeAdulto, novo as novoAtleta } from "./career/pro.js"; import { VAGAS, nivelDoTime } from "./career/teams.js"; import { geral, limita, KEYS } from "./career/attributes.js"; import { simula, numeros, forca } from "./career/quicksim.js"; import { NOMES, SOBRENOMES } from "./career/data/names.js"; import { nota } from "./career/stats.js"; import { escolheFormacao } from "./career/data/formations.js";
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), RES = ["setter", "outside", "middle", "opposite", "libero"], S3 = ["A", "B", "C"];
export const DIAS = ["L", "L", "C", "L", "L", "C", "L", "L", "C", "L", "L", "C", "L", "L", "L", "C", "S", "F"], ULTIMO = DIAS.length - 1;
const LIGA = DIAS.map((x, i) => (x === "L" ? i : -1)).filter((i) => i >= 0), COPA = DIAS.map((x, i) => (x === "C" ? i : -1)).filter((i) => i >= 0);
export const INICIOS = { zero: ["Começar por baixo", "Você sai das categorias de base. Só a Série C atende o telefone.", 18], meio: ["Já fui atleta", "O nome ainda abre portas na Série B.", 45], topo: ["Nome conhecido", "Os grandes querem você. E querem ganhar logo.", 74] };
export const TREINOS = {
  conjunto: ["Conjunto", "O time se entende melhor. O efeito passa se ficar sem repetir.", [], 6], ataque: ["Ataque", "Ataque, potência e impulsão.", ["ataque", "potencia", "impulsao"], 9], defesa: ["Passe e defesa", "Recepção, defesa e velocidade.", ["recepcao", "defesa", "velocidade"], 8],
  saque: ["Saque", "Saque e frieza.", ["saque", "frieza"], 6], bloqueio: ["Bloqueio", "Bloqueio, leitura e impulsão.", ["bloqueio", "leitura", "impulsao"], 8], levanta: ["Levantamento", "Levantamento e leitura.", ["levantamento", "leitura"], 6], folga: ["Folga", "Ninguém treina. O cansaço cai e o grupo agradece.", [], -26],
};
export const METAS = { titulo: ["Ser campeão da série", 1], semi: ["Chegar à semifinal", 4], oito: ["Terminar entre os oito", 8], fica: ["Não cair de série", 10] };
export const todos = (T) => [...T.players, ...T.banco], papel = (T, i) => (i < 7 ? VAGAS[i] : RES[i - 7]), g = (p, r) => geral(p.attrs, r);
const pega = (T, i) => (i < 7 ? T.players[i] : T.banco[i - 7]), poe = (T, i, p) => { if (i < 7) T.players[i] = p; else T.banco[i - 7] = p; };
export const meu = (t) => t.times[t.clube], serie = (t, id = t.clube) => S3.find((s) => t.series[s].includes(id)), comp = (t, id) => t.comps.find((c) => c.id === id);
export const valor = (p, r) => { const i = p.idade, f = i <= 21 ? 1.5 : i <= 25 ? 1.25 : i <= 29 ? 1 : i <= 32 ? 0.65 : 0.35; return Math.round((20 * 1.17 ** (g(p, r) - 60) * f) / 5) * 5000 || 5000; };
const verbaDe = (n) => Math.round((20 * 1.17 ** (n - 60) * 1.6) / 10) * 10000, salarioDe = (n) => Math.round((9 * 1.11 ** (n - 60)) / 1) * 1000;
const nomeLivre = (r, T) => { const us = new Set(todos(T).map((p) => p.name)); let n; do n = r.pick(r.chance(0.6) ? NOMES : SOBRENOMES); while (us.has(n)); return n; }, numLivre = (T, menos) => { const us = new Set(todos(T).filter((p) => p !== menos).map((p) => p.number)); let n = 1; while (us.has(n)) n++; return n; };
const dado = (t) => { const r = new Rng(t.rng); return { r, fim: () => (t.rng = r.state()) }; };
const avisa = (t, txt) => { t.avisos.unshift({ ano: t.ano, dia: t.dia, txt }); t.avisos.length = Math.min(t.avisos.length, 14); };

// ---------------------------------------------------------------- começo
export function novo({ nome, inicio = "zero", semente = "tecnico", look = null }) {
  if (!INICIOS[inicio]) throw new Error("começo"); const r = new Rng(semente), times = {}, series = { A: [], B: [], C: [] };
  for (const c of PRO) if (S3.includes(c.serie)) { series[c.serie].push(c.id); times[c.id] = timeAdulto({ id: c.id, name: c.name, mascote: c.mascote, kit: c.kit, kit2: c.kit2, libero: c.libero }, r, c.nivel); for (const p of todos(times[c.id])) p.pot = potencial(r, p); }
  const t = { v: 1, nome: String(nome || "").trim().slice(0, 18) || "Professor", look, rep: INICIOS[inicio][2], ano: 1, dia: 0, clube: null, times, series, comps: [], avisos: [], jogos: [], titulos: [], passagens: [], fase: "proposta", rng: r.state(), propostas: [] };
  t.propostas = propostas(t); return t;
}
function potencial(r, p) { const i = p.idade ?? 25; return i <= 20 ? r.int(4, 16) : i <= 23 ? r.int(2, 9) : i <= 27 ? r.int(0, 4) : 0; }   // pontos que ainda pode ganhar
// ---------------------------------------------------------------- propostas e contrato
export const metaDe = (t, id) => { const L = [...t.series[serie(t, id)]].sort((a, b) => nivelDoTime(t.times[b]) - nivelDoTime(t.times[a])), i = L.indexOf(id); return i < 2 ? "titulo" : i < 5 ? "semi" : i < 9 ? "oito" : "fica"; };
function oferta(t, r, id, anos = r.int(1, 3)) { const n = nivelDoTime(t.times[id]); return { id, anos, salario: Math.round((salarioDe(n) * r.range(0.9, 1.15) * (0.85 + t.rep / 250)) / 500) * 500, verba: Math.round((verbaDe(n) * r.range(0.8, 1.25)) / 10000) * 10000, meta: metaDe(t, id) }; }
export function propostas(t, n = 3) {
  const { r, fim } = dado(t), alvo = 62 + t.rep * 0.24, L = Object.keys(t.times).filter((id) => id !== t.clube).sort((a, b) => Math.abs(nivelDoTime(t.times[a]) - alvo) - Math.abs(nivelDoTime(t.times[b]) - alvo)).slice(0, 8), O = r.shuffle(L).slice(0, n).map((id) => oferta(t, r, id)); fim(); return O.sort((a, b) => nivelDoTime(t.times[b.id]) - nivelDoTime(t.times[a.id]));
}
export function assina(t, i) {
  const o = t.propostas[i]; if (!o || !["proposta", "fimdeano"].includes(t.fase)) throw new Error("proposta"); const mudou = t.clube !== o.id; if (mudou) { if (t.clube) t.passagens.push({ id: t.clube, de: t.desde, ate: t.ano - 1 }); t.clube = o.id; t.desde = t.ano; t.conf = 55; t.conjunto = 40; t.forma = null; t.plano = { saque: "normal", ataque: "variado", bloqueio: "ler" }; }
  t.contrato = { ate: t.ano + o.anos - 1, salario: o.salario, meta: o.meta }; t.verba = o.verba + (mudou ? 0 : Math.round((t.verba || 0) * 0.5)); t.propostas = []; comeca(t); return mudou;
}
// o ano novo: séries, copa e base
function comeca(t) {
  const { r, fim } = dado(t); t.dia = 0; t.fase = "ano"; t.jogos = []; t.cansaco = 10; t.treino = "conjunto"; t.moral = 0; t.compras = 0; t.seguidas = 0; t.falou = -9; t.pergunta = null; t.forma ||= escolheFormacao({ fase: "profissional", nivel: nivelDoTime(meu(t)) }); if (!t.forma || typeof t.forma !== "string") t.forma = "5x1";
  for (const p of todos(meu(t))) { p.fora = 0; p.ano = { j: 0, pts: 0, n: 0 }; }
  t.comps = S3.map((s) => novaLiga("ser" + s, SERIES[s], r.shuffle(t.series[s]), LIGA, { cai: s === "C" ? 0 : 2, sobe: s === "A" ? 0 : 2, passam: 4 })); const F = [...Object.keys(t.times)].sort((a, b) => nivelDoTime(t.times[b]) - nivelDoTime(t.times[a])); let L = F.slice(0, 32); if (!L.includes(t.clube)) L[31] = t.clube;
  t.comps.push(novaMata("copa", "Copa do País", L, ["1ª fase", "Oitavas", "Quartas", "Semifinal", "Final"].map((nome, i) => ({ nome, dias: [COPA[i]] }))));
  t.jovens = r.shuffle(RES).slice(0, 3).map((role, i) => jovem(t, r, role, i)); fim(); avisa(t, `Ano ${t.ano} no ${meu(t).name}. A diretoria quer: ${METAS[t.contrato.meta][0].toLowerCase()}.`);
}
function jovem(t, r, role, i) { const T = meu(t), p = novoAtleta(r, role, nivelDoTime(T) - r.int(5, 13), `j${t.ano}-${t.clube}-${i}`, nomeLivre(r, T), 0, r.int(17, 19)); p.pot = r.int(8, 20); return { role, p }; }

// ---------------------------------------------------------------- jogos
export const doDia = (t, d = t.dia) => t.comps.flatMap((c) => c.jogos.filter((j) => j.dia === d)), jogoMeu = (t, d = t.dia) => (t.fase === "ano" ? doDia(t, d).find((j) => j.a === t.clube || j.b === t.clube) || null : null);
export const proximo = (t) => { if (t.fase !== "ano") return null; for (let d = t.dia; d <= ULTIMO; d++) { const j = jogoMeu(t, d); if (j && !j.r) return j; } return null; };
export const adversario = (t, j) => (j.a === t.clube ? j.b : j.a), nomeJogo = (t, j) => `${comp(t, j.comp).nome}, ${j.fase.toLowerCase()}`;
export const len = (j) => (/^Final/.test(j.fase) ? "25x5" : "25x3");
export const formaDe = (t, id) => { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return ["5x1", "5x1", "6x2", "5x1", "4x2"][h % 5]; };
// o time como entra em quadra: quem está machucado cede a vaga, e o cansaço tira pontos do físico
export function escalado(t) {
  const T = structuredClone(meu(t)), menos = Math.max(0, Math.round((t.cansaco - 45) / 14)); T.players.forEach((p, i) => { if (!p.fora) return; const k = RES.indexOf(VAGAS[i]), q = T.banco[k]; if (q && !q.fora) { T.players[i] = q; T.banco[k] = p; } });
  for (const p of todos(T)) for (const k of ["impulsao", "velocidade", "resistencia", "potencia"]) p.attrs[k] = limita(p.attrs[k] - menos); T.moral = lim(t.moral, -0.6, 0.6); T.encaixe = (t.conjunto - 50) * 0.05 - menos * 0.6; return T;
}
export const chance = (t, j) => { const d = forca(escalado(t)) - forca(t.times[adversario(t, j)]) + (j.a === t.clube ? 1 : 0); return d > 5 ? "favorito" : d > 1.5 ? "um pouco melhor" : d > -1.5 ? "jogo igual" : d > -5 ? "um pouco abaixo" : "azarão"; };
// números = lista { id, nota, pts } de quem jogou; baixas = ids de quem se machucou
export function registra(t, j, s, { box = [], baixas = [] } = {}) {
  if (!j || j.r || jogoMeu(t) !== j) throw new Error("jogo"); const lado = j.a === t.clube ? 0 : 1, S = s.map(([a, b]) => (lado ? [b, a] : [a, b])); j.r = { s: S, a: S.filter((x) => x[0] > x[1]).length, b: S.filter((x) => x[1] > x[0]).length };
  const T = meu(t), adv = t.times[adversario(t, j)], dif = nivelDoTime(adv) - nivelDoTime(T), ganhou = vence(j) === t.clube, dec = /Semi|Final/.test(j.fase) ? 1.5 : 1, { r, fim } = dado(t);
  const m = ganhou ? lim(3.5 + dif * 0.5, 2, 8) * dec : -lim(3.5 - dif * 0.5, 1.5, 8) * (t.jogos.length < 3 ? 0.5 : 1); t.conf = lim(t.conf + m, 0, 100); t.rep = lim(t.rep + (ganhou ? lim(0.4 + dif * 0.12, 0.2, 2) * dec : -lim(0.25 - dif * 0.06, 0, 1)), 5, 99); t.moral = lim(t.moral * 0.7 + (ganhou ? 0.16 : -0.16), -0.6, 0.6); t.seguidas = ganhou ? Math.max(1, t.seguidas + 1) : Math.min(-1, t.seguidas - 1); t.cansaco = lim(t.cansaco + 5, 0, 100);
  for (const b of box) { const p = todos(T).find((q) => q.id === b.id); if (p) { p.ano ||= { j: 0, pts: 0, n: 0 }; p.ano.j++; p.ano.pts += b.pts; p.ano.n += b.nota; } }
  for (const id of baixas) { const p = todos(T).find((q) => q.id === id); if (p) { p.fora = r.int(1, 4); avisa(t, `${p.name} se machucou e fica fora por ${p.fora === 1 ? "um jogo" : `${p.fora} jogos`}.`); } }
  t.jogos.push({ dia: t.dia, adv: adv.id, comp: nomeJogo(t, j), venceu: ganhou, a: lado ? j.r.b : j.r.a, b: lado ? j.r.a : j.r.b }); if (j.comp === "copa") t.verba += ganhou ? 20000 : 0; perguntaDe(t, r, ganhou, dif, j); fim(); return ganhou;
}
export function simulaMeu(t) {
  const j = jogoMeu(t), { r, fim } = dado(t), T = escalado(t), O = t.times[adversario(t, j)], [pontos, sets] = len(j).split("x").map(Number), res = simula(r, T, O, { sets, pontos }), box = numeros(r, T, res, 0), baixas = []; if (r.chance(0.05 + t.cansaco * 0.0009)) baixas.push(r.pick(T.players).id); fim(); registra(t, j, res.s, { box, baixas }); return j;
}
export const boxDe = (M) => M.teams[0].players.concat(M.teams[0].banco || []).filter((p) => p.box && (p.box.atk || p.box.rec || p.box.dig || p.box.srv || p.box.set)).map((p) => ({ id: p.id, pts: p.box.pts, nota: nota(p.box, p.base === "troca" ? "libero" : p.base, Math.max(1, M.parciais?.length || 1)) }));
// vira a semana: treino, recuperação e os jogos dos outros. Devolve o que aconteceu
export function avanca(t) {
  if (t.fase !== "ano") return null; const j = jogoMeu(t); if (j && !j.r) throw new Error("falta jogar"); const { r, fim } = dado(t), T = meu(t), [, , foco, peso] = TREINOS[t.treino], subiu = [];
  t.cansaco = lim(t.cansaco + peso - 7, 0, 100); t.conjunto = lim(t.conjunto + (t.treino === "conjunto" ? 9 : -1.5), 0, 100); if (t.treino === "folga") t.moral = lim(t.moral + 0.08, -0.6, 0.6);
  if (foco.length) for (const p of todos(T)) { if (p.fora || p.pot <= 0) continue; const q = p.idade <= 21 ? 0.42 : p.idade <= 25 ? 0.28 : 0.15; if (r.chance(q * (t.cansaco > 70 ? 0.4 : 1))) { const k = r.pick(foco); if (p.attrs[k] < 99) { p.attrs[k]++; p.pot -= 0.25; subiu.push([p.name, k]); } } }
  for (const p of todos(T)) if (p.fora) { p.fora--; if (!p.fora) avisa(t, `${p.name} está liberado para jogar.`); }
  for (const x of doDia(t)) if (!x.r) { const [pontos, sets] = len(x).split("x").map(Number); x.r = simula(r, t.times[x.a], t.times[x.b], { sets, pontos }); }
  for (const c of [...t.comps]) { const acabou = anda(c); if (!acabou) continue; if (c.tipo === "liga") t.comps.push(novaMata("fin" + c.id.slice(3), `Finais da ${c.nome}`, c.final.slice(0, 4), [{ nome: "Semifinal", dias: [ULTIMO - 1] }, { nome: "Final", dias: [ULTIMO] }])); if (c.campeao === t.clube && c.tipo === "mata") { t.titulos.push({ ano: t.ano, nome: c.id === "copa" ? "Copa do País" : c.nome.replace("Finais da ", ""), clube: t.clube }); t.rep = lim(t.rep + 9, 5, 99); t.conf = lim(t.conf + 20, 0, 100); t.verba += 60000; } }
  fim(); t.dia++; if (t.conf < 12 && t.jogos.length > 5 && t.dia <= ULTIMO) { demite(t); return { subiu, demitido: true }; } if (t.dia > ULTIMO) fechaAno(t); return { subiu };
}
function demite(t) { t.rep = lim(t.rep - 9, 5, 99); t.passagens.push({ id: t.clube, de: t.desde, ate: t.ano, demitido: true }); t.fase = "demitido"; const de = t.clube; t.demissao = { id: de }; }
// quem foi demitido fica até o fim do ano sem clube; o ano dos outros termina sozinho
export function esperaAno(t) { if (t.fase !== "demitido") return; const { r, fim } = dado(t); for (; t.dia <= ULTIMO; t.dia++) { for (const x of doDia(t)) if (!x.r) x.r = simula(r, t.times[x.a], t.times[x.b], { sets: 3, pontos: 25 }); for (const c of [...t.comps]) if (anda(c) && c.tipo === "liga") t.comps.push(novaMata("fin" + c.id.slice(3), `Finais da ${c.nome}`, c.final.slice(0, 4), [{ nome: "Semifinal", dias: [ULTIMO - 1] }, { nome: "Final", dias: [ULTIMO] }])); } fim(); t.clube = null; viraMundo(t); t.fase = "proposta"; t.propostas = propostas(t); }

// ---------------------------------------------------------------- fim do ano
export function colocacao(t, id = t.clube) { const s = serie(t, id), c = comp(t, "ser" + s), f = comp(t, "fin" + s), i = (f?.final || []).indexOf(id); return i >= 0 ? i + 1 : (c.final || tabela(c).map((x) => x.id)).indexOf(id) + 1; }
function fechaAno(t) {
  const s = serie(t), lugar = colocacao(t), rod = comp(t, "ser" + s).final.indexOf(t.clube) + 1, meta = t.contrato.meta, ok = lugar <= METAS[meta][1], sobe = s !== "A" && rod <= 2, cai = s !== "C" && rod >= 11; t.conf = lim(t.conf + (ok ? 18 : -22) + (sobe ? 12 : 0) - (cai ? 25 : 0), 0, 100); t.rep = lim(t.rep + (ok ? 4 : -3) + (sobe ? 6 : 0) - (cai ? 5 : 0), 5, 99); t.verba += Math.max(0, 9 - lugar) * 15000;
  const venc = t.contrato.ate <= t.ano, fica = t.conf >= 32; const J = todos(meu(t)).filter((p) => p.ano?.j > 3).map((p) => ({ name: p.name, m: p.ano.n / p.ano.j, pts: p.ano.pts })).sort((a, b) => b.m - a.m);
  t.balanco = { ano: t.ano, clube: t.clube, serie: s, lugar, meta, ok, sobe, cai, conf: Math.round(t.conf), v: t.jogos.filter((x) => x.venceu).length, d: t.jogos.filter((x) => !x.venceu).length, titulos: t.titulos.filter((x) => x.ano === t.ano).map((x) => x.nome), craque: J[0] || null, venc, fica }; const de = t.clube; viraMundo(t); t.fase = "fimdeano"; const { r, fim } = dado(t), meuNovo = fica ? { ...oferta(t, r, de, venc ? r.int(1, 3) : t.contrato.ate - t.ano + 1), fica: true } : null; fim(); t.propostas = [...(meuNovo ? [meuNovo] : []), ...propostas(t, fica && !venc ? (t.rep > 40 && (ok || sobe) ? 2 : 0) : 3)]; if (!fica) t.rep = lim(t.rep - 4, 5, 99);
}
// sobe e desce, idades, evolução, quem para e quem chega. Depois disto t.ano é o ano novo
function viraMundo(t) {
  const { r, fim } = dado(t), F = Object.fromEntries(S3.map((s) => [s, comp(t, "ser" + s).final])), up = { B: F.B.slice(0, 2), C: F.C.slice(0, 2) }, down = { A: F.A.slice(-2), B: F.B.slice(-2) };
  t.series = { A: [...F.A.slice(0, -2), ...up.B], B: [...F.B.slice(2, -2), ...down.A, ...up.C], C: [...F.C.slice(2), ...down.B] };
  for (const T of Object.values(t.times)) {
    const base = CLUBE_PRO[T.id].nivel + (S3.indexOf(CLUBE_PRO[T.id].serie) - S3.indexOf(serie(t, T.id))) * 2;
    todos(T).forEach((p, i) => {
      const role = papel(T, i); p.idade++; p.pot ??= potencial(r, p); if (p.idade >= 36 && r.chance((p.idade - 34) * 0.22)) { const n = novoAtleta(r, role, (i < 7 ? base : base - 6) + r.gauss(0, 2) + (T.id === t.clube ? -3 : 0), `n${t.ano}-${T.id}-${i}`, nomeLivre(r, T), p.number, r.int(19, 25)); n.pot = potencial(r, n); poe(T, i, n); if (T.id === t.clube) avisa(t, `${p.name} parou de jogar. ${n.name} chega para o lugar.`); return; }
      if (p.idade <= 24 && p.pot > 0) { const n = Math.min(p.pot, r.int(1, 3)); p.pot -= n; for (const k of KEYS) p.attrs[k] = limita(p.attrs[k] + n); } else if (p.idade >= 32) { const n = p.idade >= 35 ? 2 : 1; for (const k of ["impulsao", "velocidade", "resistencia", "potencia"]) p.attrs[k] = limita(p.attrs[k] - n * 2); for (const k of KEYS) if (r.chance(0.3)) p.attrs[k] = limita(p.attrs[k] - n); }
    });
    // os clubes da máquina se renovam e ficam perto do tamanho que têm
    if (T.id !== t.clube) for (let i = 0; i < 12; i++) { const p = pega(T, i), role = papel(T, i), alvo = i < 7 ? base : base - 5; if (Math.abs(g(p, role) - alvo) > 7 || r.chance(0.08)) { const n = novoAtleta(r, role, alvo + r.gauss(0, 1.5), `n${t.ano}-${T.id}-${i}`, nomeLivre(r, T), p.number, r.int(20, 31)); n.pot = potencial(r, n); poe(T, i, n); } }
  }
  t.ano++; t.dia = 0; fim();
}

// ---------------------------------------------------------------- elenco e mercado
export const PAPEIS = RES; export function trocaTitular(t, i, k) { const T = meu(t); if (i < 0 || i > 6 || VAGAS[i] !== RES[k]) throw new Error("posição"); const a = T.players[i]; T.players[i] = T.banco[k]; T.banco[k] = a; t.conjunto = lim(t.conjunto - 2, 0, 100); }
export const janela = (t) => t.fase === "ano" && (t.dia <= 3 || (t.dia >= 8 && t.dia <= 10)), MAXC = 5;
export function mercado(t, role) {
  const n = nivelDoTime(meu(t)), topo = n + 4 + t.rep / 12, L = []; for (const T of Object.values(t.times)) if (T.id !== t.clube) todos(T).forEach((p, i) => { if (papel(T, i) !== role) return; const v = g(p, role); if (v > topo || v < n - 8) return; L.push({ id: p.id, clube: T.id, p, g: v, i, preco: Math.round((valor(p, role) * (i < 7 ? 1.25 : 0.95) * (serie(t, T.id) === serie(t) ? 1.15 : 1)) / 5000) * 5000 }); });
  return L.sort((a, b) => b.g - a.g || a.preco - b.preco).slice(0, 18);
}
export const devolve = (p, role) => Math.round((valor(p, role) * 0.6) / 5000) * 5000;
export function contrata(t, pid, sai) {
  if (!janela(t)) throw new Error("O mercado está fechado"); if (t.compras >= MAXC) throw new Error("Limite de contratações do ano"); const T = meu(t), x = todos(T).findIndex((p) => p.id === sai), role = papel(T, x), o = x >= 0 && mercado(t, role).find((q) => q.id === pid); if (!o) throw new Error("Esse atleta não quer vir"); const fora = pega(T, x), custo = o.preco - devolve(fora, role); if (custo > t.verba) throw new Error("Falta verba"); const O = t.times[o.clube];
  t.verba -= custo; t.compras++; poe(T, x, o.p); poe(O, o.i, fora); o.p.number = numLivre(T, o.p); fora.number = numLivre(O, fora); o.p.ano = { j: 0, pts: 0, n: 0 }; fora.fora = 0; t.conjunto = lim(t.conjunto - 6, 0, 100); avisa(t, `${o.p.name} chega do ${O.name}. ${fora.name} vai para lá.`); return custo;
}
export function promove(t, i, sai) { const J = t.jovens[i], T = meu(t), x = todos(T).findIndex((p) => p.id === sai); if (!J || x < 0 || papel(T, x) !== J.role) throw new Error("posição"); const f = pega(T, x); poe(T, x, J.p); J.p.number = numLivre(T, J.p); J.p.ano = { j: 0, pts: 0, n: 0 }; t.jovens.splice(i, 1); avisa(t, `${J.p.name} subiu da base no lugar de ${f.name}.`); }

// ---------------------------------------------------------------- entrevista coletiva: [quando, pergunta, respostas]. efeito = [diretoria, grupo, reputação]
const P = {
  goleada: [(x) => x.g && x.j.r.s.length === 2, "Vitória sem perder set. O time já pode falar em título?", [["Ainda não. Tem muita rodada.", [2, 0, 0]], ["Pode. Montamos para isso.", [3, 0.1, 1]], ["Quem fala são os atletas, em quadra.", [0, 0.12, 0]]]],
  zebra: [(x) => x.g && x.dif > 3, "Ninguém apostava em vocês hoje. O que foi dito no vestiário?", [["Que a rede tem a mesma altura para os dois.", [2, 0.12, 1]], ["Nada. Estudamos os vídeos deles por três noites.", [3, 0, 1.5]], ["Que ninguém apostava. Bastou.", [0, 0.15, 0.5]]]],
  sequencia: [(x) => x.t.seguidas >= 3, "Mais uma vitória seguida. Qual é o risco agora?", [["Achar que não tem risco.", [2, 0.04, 0.5]], ["Cansar. Vou poupar gente.", [0, 0.1, 0]], ["Risco é de quem vem jogar contra nós.", [0, 0.12, 0.8]]]],
  crise: [(x) => x.t.seguidas <= -3, "Três derrotas seguidas. O cargo está em risco?", [["A responsabilidade é minha.", [1, 0.15, -0.5]], ["Preciso de reforço. Já disse isso à diretoria.", [-5, 0.02, 0.5]], ["Faltou entrega em quadra.", [3, -0.2, 0]]]],
  perto: [(x) => !x.g && x.j.r.s.length > 2, "Perderam no set decisivo. O que faltou?", [["Duas bolas. Voltamos a treinar amanhã.", [2, 0.05, 0]], ["Sorte.", [-1, 0.02, 0]], ["Errei nas trocas. Vou rever.", [0, 0.12, 0]]]],
  vareio: [(x) => !x.g && x.dif < -2, "Era jogo para ganhar. Como explicar?", [["Não tem explicação. Tem treino.", [2, -0.04, 0]], ["Respeitem o adversário. Jogou melhor.", [0, 0.08, 0.6]], ["Pergunte para quem errou doze saques.", [1, -0.2, -0.5]]]],
  jovem: [(x) => x.t.jovens.length > 0 && x.t.dia > 3, "A torcida pede os meninos da base. Eles vão jogar?", [["Na hora certa.", [1, 0, 0]], ["Já treinam com a gente. Falta pouco.", [2, 0.03, 0.4]], ["Aqui joga quem está melhor.", [0, 0.08, 0]]]],
  fase: [() => true, "Como o senhor vê o time nesta altura do ano?", [["Crescendo devagar. É assim que dura.", [1.5, 0.02, 0]], ["Melhor do que a tabela mostra.", [0, 0.09, 0.3]], ["Longe do que eu quero.", [1, -0.06, 0.6]]]],
};
function perguntaDe(t, r, ganhou, dif, j) { t.pergunta = null; if (t.dia - t.falou < 2 || !r.chance(/Semi|Final/.test(j.fase) ? 0.9 : 0.55)) return; const x = { t, g: ganhou, dif, j }, L = Object.keys(P).filter((k) => k !== t.ultimaP && P[k][0](x)); if (!L.length) return; const k = L.length > 1 && r.chance(0.8) ? L[0] : r.pick(L); t.pergunta = k; }
export const pergunta = (t) => (t.pergunta && P[t.pergunta] ? { id: t.pergunta, t: P[t.pergunta][1], ops: P[t.pergunta][2].map(([txt, [c, m]]) => ({ t: txt, dica: [c > 0 ? "A diretoria gosta" : c < 0 ? "A diretoria não gosta" : "", m > 0.03 ? "o grupo gosta" : m < -0.03 ? "o grupo sente" : ""].filter(Boolean).join(", ").replace(/^./, (q) => q.toUpperCase()) || "Não muda muito" })) } : null);
export function responde(t, i) { const e = P[t.pergunta]?.[2][i]; if (!e) throw new Error("resposta"); const [c, m, f] = e[1]; t.conf = lim(t.conf + c, 0, 100); t.moral = lim(t.moral + m, -0.6, 0.6); t.rep = lim(t.rep + f, 5, 99); t.ultimaP = t.pergunta; t.pergunta = null; t.falou = t.dia; return { conf: c, moral: m }; }
export const calaBoca = (t) => { t.pergunta = null; };

export const valido = (t) => { try { return t?.v === 1 && Object.keys(t.times).length === 36 && Object.entries(t.times).every(([id, T]) => CLUBE_PRO[id] && T.players.length === 7 && T.banco.length === 5 && todos(T).every((p) => p.attrs)) && S3.every((s) => t.series[s].length === 12) && ["proposta", "ano", "fimdeano", "demitido"].includes(t.fase) && (t.fase !== "ano" || !!t.times[t.clube]); } catch { return false; } };
export { tabela, vence, CLUBE_PRO, SERIES, VAGAS, nivelDoTime };
