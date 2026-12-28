// Começo da carreira: ficha do atleta, times da peneira, escolas, uniforme e amistoso.
import { golpesDe } from "./data/specialties.js";
import { Rng } from "./rng.js";
import { geral, limita, sorteiaAttrs, sorteiaAltura, corpo, KEYS, ROLES } from "./attributes.js";
import { geraTime, PELES, CABELOS, VAGAS, contraste } from "./teams.js";
import { ESTILOS, novaCarreira, sorteia } from "./state.js";
import { NOMES, SOBRENOMES, APELIDOS, CIDADES } from "./data/names.js";
import { novoAtleta } from "./base.js"; import { ESCOLAS, ESTAMPAS, ESCUDOS } from "./data/schools.js";
import { EXTRAS } from "./data/extras.js"; import { ALTURA_MIN, alturaMax, attrsDe, distribui, passiva } from "./evolve.js"; import { iniciaTemporada } from "./season.js"; import { perdeFisico, FISICOS } from "./injuries.js";
import { comEu } from "./pro.js"; import * as PC from "./parceiro.js"; import { ORIGENS } from "./data/origins.js";
import { PESSOAS } from "./data/people.js";
export const ALTURA = [ALTURA_MIN, alturaMax(14)];
export function sorteiaFicha(r) {
  const nome = r.pick(NOMES), sobrenome = r.pick(SOBRENOMES), role = r.pick(ROLES);
  return { nome, sobrenome, apelido: r.chance(0.4) ? r.pick(APELIDOS) : "", usa: r.pick(["nome", "sobrenome"]), numero: r.int(1, 20), cidade: r.pick(CIDADES), role, origem: r.pick(Object.keys(ORIGENS)), canhoto: r.chance(0.2), altura: jovem(r, role), porte: +r.range(0.94, 1.06).toFixed(2), pele: r.pick(PELES), cabelo: r.pick(CABELOS), estilo: r.pick(ESTILOS) };
}
const jovem = (r, role) => Math.max(ALTURA[0], Math.min(ALTURA[1], sorteiaAltura(r, role) - r.int(10, 18)));   // 14 anos: ainda está crescendo
// nome digitado: sem símbolos de código nem espaços repetidos
export const limpa = (t) => t.replace(/[<>&"`{}\\\u0000-\u001f]/g, "").replace(/\s+/g, " ");
export const naCamisa = (f) => (f[f.usa] || f.sobrenome || f.nome || "").trim();
// problemas da ficha, por campo
export function confereFicha(f) { const e = {}; for (const [k, t] of [["nome", "Escreva o nome"], ["sobrenome", "Escreva o sobrenome"], ["cidade", "Escreva a cidade"]]) if (!f[k]?.trim()) e[k] = t; if (f.usa === "apelido" && !f.apelido?.trim()) e.apelido = "Escreva o apelido ou use outro nome na camisa"; if (!(Number.isInteger(f.numero) && f.numero >= 1 && f.numero <= 99)) e.numero = "De 1 a 99"; return e; }
// ponto de partida antes dos pontos da pessoa: sempre o mesmo para a mesma semente, posição e origem (mais o que a história deu)
export const base = (semente, f, h) => { const a = atributosIniciais(new Rng(`${semente}:atleta:${f.role}:${f.origem}`), f.role, f.origem); for (const k in h.attr) a[k] = limita(a[k] + h.attr[k]); return a; };
export function atributosIniciais(r, role, origem) {
  const a = sorteiaAttrs(r, role, 40, 3), m = ORIGENS[origem].muda; for (const k in m) a[k] = limita(a[k] + m[k]);
  for (let i = 0; i < 12; i++) { const g = geral(a, role), d = g > 44 ? -1 : g < 36 ? 1 : 0; if (!d) break; for (const k of KEYS) a[k] = limita(a[k] + d); } return a;
}
// junta a ficha com o que já aconteceu na história (h)
export function criaCarreira(semente, f, h) {
  const r = new Rng(semente + ":atleta"), attrs = base(semente, f, h);
  const { usa, gasto = {}, ...x } = f; void usa; for (const k of ["nome", "sobrenome", "apelido", "cidade"]) x[k] = limpa(f[k]).trim();
  const c = novaCarreira({ semente, atleta: { ...x, camisa: limpa(naCamisa(f)).trim(), idade: 14, nasc: `2011-${String(r.int(3, 10)).padStart(2, "0")}-${String(r.int(1, 28)).padStart(2, "0")}`, attrs, potencial: r.int(72, 92) } }); distribui(c, gasto); c.historia = { ...structuredClone(h), attr: {}, cena: "carimbo" }; for (const [k, n] of Object.entries(ORIGENS[f.origem].rel)) c.historia.rel[k] += n; return c;
}
export const eu = (c, fr = c.atleta.role) => { const a = c.atleta, at = attrsDe(a, c.ano ? c.estado.forma : 50), p = perdeFisico(c); if (p) for (const k of FISICOS) at[k] = limita(at[k] - p); return { id: "eu", name: a.camisa, number: a.numero, lefty: a.canhoto, ...corpo(a.altura, a.porte), skin: a.pele, hair: a.cabelo, hairStyle: a.estilo, attrs: at, imp: passiva(a.altura, a.idade, a.attrs.impulsao)?.metros || 0, golpes: [...new Set([a.role, fr].flatMap((r) => golpesDe(r, c.esp || [])))], ...(c.esp?.some((x) => !x.startsWith("g_")) && { esp: c.esp.filter((x) => !x.startsWith("g_")) }), energia: c.ano ? 0.55 + 0.45 * Math.min(1, c.estado.energia / 80) : Math.max(0.5, Math.min(1, 1 + c.historia.energia)) }; };
export const comAtleta = (c, fr = c.atleta.role) => { const T = structuredClone(c.time); entra(T, vaga(fr), eu(c, fr)); const m = c.historia.marcas; if (c.fase === "profissional") return comEu(c, c.time, true, fr); if (c.fase === "base") { if (c.temporada >= 5 && m.includes("capitao_base")) T.capitao = vaga(fr); } else if (c.temporada > 1 && m.includes("capitao_eu")) T.capitao = vaga(fr); else if (c.temporada > 1 && m.includes("capitao_dudu")) T.capitao = vagaAmigo(c.atleta.role); return T; };
export const pessoa = (k, r, role, nivel, altura) => { const l = PESSOAS[k].look; return { id: k, name: PESSOAS[k].nome, number: { amigo: 13, rival: 10, capitao: 4, ravi: 8 }[k], lefty: false, ...corpo(altura, l.build.w), skin: l.skin, hair: l.hair, hairStyle: l.hairStyle, attrs: sorteiaAttrs(r, role, nivel, 3) }; };
// põe alguém numa vaga; se o número já existe no time, o colega troca
export const entra = (T, i, p) => { T.players[i] = p; const usados = new Set(T.players.map((q) => q.number)); for (const q of T.players) if (q !== p && q.number === p.number) { let n = 1; while (usados.has(n)) n++; q.number = n; usados.add(n); } };
export const vaga = (role) => VAGAS.indexOf(role), vagaAmigo = (role) => (role === "libero" ? 0 : 6);
export const nomes = (r) => { const L = r.shuffle(NOMES.filter((n) => !["Vítor", "Eduardo", "Caíque", "Ravi", "Bento", "Túlio", "Juca"].includes(n))); let i = 0; return () => L[i++ % L.length]; };
export const meninos = (T, r) => { for (const [i, p] of T.players.entries()) Object.assign(p, corpo(jovem(r, VAGAS[i]), p.w)); return T; };
export const COLETES = [{ color: "#f0b90b", accent: "#ffffff", text: "#14202e", shorts: "#1b2230", escudo: "nenhum" }, { color: "#1f5fae", accent: "#ffffff", text: "#ffffff", shorts: "#1b2230", escudo: "nenhum" }];
export function jogoPeneira(c) {
  return sorteia(c, (r) => {
    const h = c.historia, n = nomes(r), role = c.atleta.role, tem = (m) => h.marcas.includes(m), T = [["Amarelo", "peneira-a"], ["Azul", "peneira-b"]].map(([name, id], i) => meninos(geraTime(r, 40, { id, name, short: name.slice(0, 3), kit: COLETES[i], libero: { ...COLETES[i], color: i ? "#dfe9f5" : "#6b3f0a", text: i ? "#12325c" : "#ffffff" }, moral: 0 }, n), r));
    entra(T[0], vagaAmigo(role), pessoa("amigo", r, VAGAS[vagaAmigo(role)], 41, 163)); entra(T[0], vaga(role), eu(c)); entra(T[1], vaga(role), pessoa("rival", r, role, tem("respeitou_vitor") ? 49 : 45, 184));
    T[0].moral = Math.max(-0.5, Math.min(0.5, h.moral)); T[1].moral = tem("provocou_vitor") ? 0.3 : 0; if (tem("capitao")) T[0].capitao = vaga(role); PC.poe(c, T[0]); return { tipo: "peneira", titulo: "Coletivo da peneira", teams: T, role, len: "12x1", seed: r.int(1, 1e9) };
  });
}
// ---------------------------------------------------------------- escolas
export const convite = (e, nota) => nota >= e.pede;
export const liberoDe = (k) => (contraste(k.accent, k.color) > 1.6 ? { color: k.accent, accent: k.color, text: contraste(k.accent, k.color) >= 3 ? k.color : contraste(k.accent, "#ffffff") > 4 ? "#ffffff" : "#14202e", shorts: k.shorts } : { color: "#f2c200", accent: k.color, text: "#14202e", shorts: k.shorts });
export const reservaDe = (k) => ({ color: contraste(k.color, "#ffffff") < 2.2 ? "#1b2230" : "#f4f5f7", accent: k.color, text: contraste(k.color, "#ffffff") < 2.2 ? "#ffffff" : contraste(k.color, "#f4f5f7") >= 3 ? k.color : "#14202e", shorts: contraste(k.color, "#ffffff") < 2.2 ? "#1b2230" : k.shorts, estampa: k.estampa, escudo: k.escudo, tank: k.tank });
export const comUniformes = (e) => ({ ...structuredClone(e), kit2: e.kit2 || reservaDe(e.kit), libero: e.libero || { ...liberoDe(e.kit), escudo: e.kit.escudo } });
export function escolaCriada({ name, cidade, mascote, nivel }, r) {
  [name, cidade, mascote] = [name, cidade, mascote].map(limpa);
  const k = r.pick(ESCOLAS).kit, perto = [...ESCOLAS].sort((a, b) => Math.abs(a.nivel - nivel) - Math.abs(b.nivel - nivel)); return comUniformes({ id: "minha", name: name.trim(), cidade: cidade.trim(), mascote: mascote.trim(), nivel, estrutura: nivel >= 50 ? 5 : nivel >= 45 ? 4 : nivel >= 40 ? 3 : nivel >= 36 ? 2 : 1, pede: 0, tecnico: { nome: `${r.pick(NOMES)} ${r.pick(SOBRENOMES)}`, jeito: r.pick(["exigente", "brincalhao", "calmo", "estudioso"]) }, rival: r.pick(perto.slice(0, 3)).id, frase: "", kit: { ...k, estampa: r.pick(ESTAMPAS)[0], escudo: r.pick(ESCUDOS)[0] } });
}
// problemas do uniforme, em frases para a tela
export function confereUniforme(e) { const L = []; for (const [k, n] of [["kit", "titular"], ["kit2", "reserva"], ["libero", "do líbero"]]) if (contraste(e[k].text, e[k].color) < 3) L.push(`O número quase some na camisa ${n}. Mude a cor do número ou da camisa.`); if (contraste(e.libero.color, e.kit.color) < 1.35 && dist(e.libero.color, e.kit.color) < 70) L.push("O líbero precisa de uma camisa de cor bem diferente da do time."); return L; }
const dist = (a, b) => Math.hypot(...[1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)));
export function entraNaEscola(c, e) {
  const nota = c.jogos[c.jogos.length - 1]?.nota ?? 6; c.escola = comUniformes(e); if (!convite(e, nota)) c.historia.rel.tecnico = 35;
  sorteia(c, (r) => { c.time = timeDe(c.escola, r, nomes(r)); entra(c.time, vagaAmigo(c.atleta.role), pessoa("amigo", r, VAGAS[vagaAmigo(c.atleta.role)], Math.max(38, e.nivel - 4), 163)); });
  c.rival = e.rival; c.times = criaTimes(c); c.historia.energia = 0; iniciaTemporada(c); return c;
}
// todas as outras escolas, com elenco criado uma vez só e guardado no save: quem você enfrenta em março é quem você enfrenta em novembro
export const criaTimes = (c) => sorteia(c, (r) => { const T = {}; for (const e of [...ESCOLAS, ...EXTRAS]) if (e.id !== c.escola.id) T[e.id] = timeDe(comUniformes(e), r, nomes(r)); entra(T[c.rival], vaga(c.atleta.role), pessoa("rival", r, c.atleta.role, 47, 184)); return T; });
export const timeRival = (c) => c.times[c.rival];
// Caíque é o central do time no primeiro ano. Quando ele se forma, o Ravi entra no lugar: é a troca daquele ano
const CENTRAL2 = 5; export const poeCaique = (c) => sorteia(c, (r) => entra(c.time, CENTRAL2, pessoa("capitao", r, "middle", Math.max(42, c.escola.nivel + 3), 186)));
// virada de temporada: cada time troca no máximo um atleta (metade não troca ninguém). Dudu, Vítor e Ravi nunca saem. Devolve as trocas
export function trocasDaTemporada(c) {
  return sorteia(c, (r) => { const L = []; for (const T of [c.time, ...Object.values(c.times)]) { if (T === c.time && c.temporada === 1 && c.fase === "escola") { L.push({ time: T.name, sai: T.players[CENTRAL2].name, entra: "Ravi" }); entra(T, CENTRAL2, pessoa("ravi", r, "middle", Math.max(42, c.escola.nivel + 2), 188)); continue; } if (!r.chance(0.5)) continue; const i = r.pick(T.players.map((_, k) => k).filter((k) => !["amigo", "rival", "capitao", "ravi", "colega"].includes(T.players[k].id) && !(T === c.time && k === vaga(c.atleta.role)))), sai = T.players[i], usados = new Set([...T.players.map((p) => p.name), c.atleta.nome, c.atleta.camisa]), nome = r.pick(NOMES.filter((n) => !usados.has(n))); const novo = c.fase === "base" ? novoAtleta(r, T, i, geral(sai.attrs, VAGAS[i]), nome) : meninos(geraTime(r, geral(sai.attrs, VAGAS[i]), { id: T.id, name: T.name }, () => nome), r).players[i]; T.players[i] = { ...novo, id: `${T.id}-t${c.temporada + 1}`, number: sai.number }; L.push({ time: T.name, sai: sai.name, entra: nome }); } return L; });
}
export const timeDe = (e, r, n) => meninos(geraTime(r, e.nivel, { id: e.id, name: e.name, short: e.mascote, kit: e.kit, kit2: e.kit2, libero: e.libero, moral: 0 }, n), r);
export function mudaUniforme(c, e) { for (const k of ["kit", "kit2", "libero"]) { c.escola[k] = structuredClone(e[k]); c.time[k] = structuredClone(e[k]); } }
// guarda o resultado. S = súmula do motor (stats.js)
export function anota(c, j, S, placar) { const e = S.find((p) => p.id === "eu"); const toques = e.rec + e.dig + e.set + e.atk + e.srv + e.blk; if (toques < 2) e.nota = Math.min(e.nota, 5);   // ficou olhando o jogo
  const x = { tipo: j.tipo, adv: j.teams[1].name, a: placar[0], b: placar[1], venceu: placar[0] > placar[1], nota: e.nota, pts: e.pts, jogou: true, dia: c.data }; c.jogos.push(x); if (c.jogos.length > 200) c.jogos.shift(); PC.anotaJogo(c, S, (i) => j.teams[i].name, { a: placar[0], b: placar[1] }); c.historia.moral = Math.max(-0.4, Math.min(0.4, (x.venceu ? 0.12 : -0.1) + (e.nota - 6) * 0.04)); c.historia.energia = 0; return x; }
