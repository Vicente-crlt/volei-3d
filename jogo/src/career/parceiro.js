// Carreira com mais gente: cada pessoa tem o próprio atleta, com pontos, treino e golpes próprios, na mesma história.
// time: null = o time da carreira. Só quem joga pelo próprio aparelho (Wi-Fi ou Bluetooth) pode estar em outro.
import { KEYS, ROLES, geral } from "./attributes.js"; import { VAGAS } from "./teams.js"; import { criaCarreira, eu, entra } from "./start.js"; import { treina, PONTOS_ANO } from "./evolve.js"; import { dia, partes } from "./calendar.js"; import { NOSSA } from "./data/countries.js"; import { TURMA } from "./school.js";
export const MAX_PARCEIROS = 5, DO_ATLETA = ["atleta", "pontos", "cmAno", "esp", "prog", "jogos", "treino", "foto"];
const lista = (c) => c.parceiros || [], AMIGOS = ["amigo", "rival", "capitao", "ravi", "colega", "veterano", "novato"];
// posições que ainda têm lugar: um time tem 1 levantador, 2 ponteiros, 2 centrais, 1 oposto e 1 líbero
export const posicoesLivres = (c, menos = null) => { const u = [c.atleta.role, ...lista(c).filter((p) => p !== menos && p.id !== menos).map((p) => p.atleta.role)]; return ROLES.filter((r) => u.filter((x) => x === r).length < VAGAS.filter((x) => x === r).length); };
// ficha = a mesma da criação. Quem chega depois começa com a idade e o nível do atleta principal menos um pouco, para não ficar para trás
export const proxima = (c) => { let i = 1; while (lista(c).some((p) => p.id === "par" + i)) i++; return { i, s: `${c.semente}:par${i}:${c.data}`.slice(0, 80) }; };
export function cria(c, ficha, dono = "") {
  if (lista(c).length >= MAX_PARCEIROS) throw new Error("O time já tem gente demais"); if (!posicoesLivres(c).includes(ficha.role)) throw new Error("Essa posição já tem dono");
  const { i, s } = proxima(c), n = criaCarreira(s, { ...ficha, gasto: ficha.gasto || {} }, { ...c.historia, rel: { ...c.historia.rel }, attr: {}, marcas: [] }), a = n.atleta, anos = c.atleta.idade - a.idade;
  if (anos > 0) { const falta = geral(c.atleta.attrs, c.atleta.role) - 2 - geral(a.attrs, a.role); if (falta > 0) for (const k of KEYS) a.attrs[k] = Math.min(95, Math.round(a.attrs[k] + falta)); a.idade = c.atleta.idade; a.nasc = `${+c.atleta.nasc.slice(0, 4)}${a.nasc.slice(4)}`; if (partes(dia(c.data)).y - +a.nasc.slice(0, 4) - (c.data.slice(5) < a.nasc.slice(5) ? 1 : 0) !== a.idade) a.nasc = c.atleta.nasc; }
  if ([c.atleta, ...lista(c).map((p) => p.atleta)].some((x) => x.numero === a.numero)) { const u = new Set([c.atleta, ...lista(c).map((p) => p.atleta)].map((x) => x.numero)); let k = 1; while (u.has(k)) k++; a.numero = k; }
  const p = { id: "par" + i, dono: String(dono).slice(0, 18), atleta: a, pontos: n.pontos, cmAno: n.cmAno, esp: [], prog: {}, jogos: [], foto: "", treino: n.treino, foco: FOCO[a.role] || "ataque", time: null, ...semHist() }; (c.parceiros ||= []).push(p); return p;
}
// hist: null = segue a história do principal (mesmo aparelho)
export const semHist = () => ({ hist: null, estado: null, motivos: [], rep: null, dinheiro: 0, fila: [] });
const FOCO = { setter: "levantamento", libero: "recepcao", middle: "bloqueio" };
export const tira = (c, id) => { c.parceiros = lista(c).filter((p) => p.id !== id); };
export const timeDo = (c, p) => (p.time && c.times?.[p.time] ? p.time : c.escola?.id);
export function mudaTime(c, id, t) { const p = lista(c).find((x) => x.id === id); if (t !== null && !c.times?.[t]) throw new Error("time desconhecido"); p.time = t; }
// a carreira vista pelo parceiro: o atleta e tudo o que é dele no lugar do principal; o resto (time, datas, tabelas) é o mesmo
// com história própria (p.hist), também são dele a conversa, as barras, a fama e o dinheiro
const DA_HISTORIA = ["estado", "motivos", "rep", "dinheiro"], sua = (p, k) => DO_ATLETA.includes(k) || (p.hist && DA_HISTORIA.includes(k));
const anoDele = (c, p) => { if (!c.ano || !p.hist) return c.ano; const L = p.jogos.filter((j) => j.dia && dia(j.dia) >= c.ano.ini); return Object.assign(Object.create(c.ano), { num: { ...c.ano.num, j: L.length, nota: L.reduce((s, j) => s + j.nota, 0) } }); };
const timeDele = (c, p) => { const t = p.hist && p.time && c.times?.[p.time]; return t ? Object.assign(Object.create(c.escola), { name: t.name, kit: t.kit, libero: t.libero }) : c.escola; };
export const visao = (c, p) => new Proxy(c, {
  get: (o, k) => (sua(p, k) ? p[k] : k === "historia" ? p.hist || o.historia : k === "lesao" ? null : k === "quem" ? p.id : k === "principal" ? o.atleta : k === "ano" ? anoDele(o, p) : k === "escola" ? timeDele(o, p) : o[k]),
  set: (o, k, v) => { if (k === "historia") { if (p.hist) p.hist = v; } else if (k !== "lesao") (sua(p, k) ? p : o)[k] = v; return true; } });
const jogador = (c, p) => { const e = eu(visao(c, p)); e.id = p.id; return e; };
// em que vaga cada parceiro entra: a da posição dele; se o principal foi improvisado ali, a que sobrou
function vagaDe(T, p, ocupa) { const L = VAGAS.map((r, i) => [r, i]).filter(([, i]) => !ocupa.has(i)), serve = L.filter(([r]) => r === p.atleta.role), b = serve.length ? serve : L.filter(([r]) => r !== "libero" && r !== "setter"); return (b.find(([, i]) => !AMIGOS.includes(T.players[i].id)) || b[0])?.[1] ?? -1; }
// põe os parceiros deste lado em T (que já é cópia). A seleção e a turma do interclasse são sempre juntas
export function poe(c, T, id) {
  const meu = id === c.escola?.id || id === NOSSA || id === TURMA || id == null, ocupa = new Set(T.players.map((p, i) => (p.id === "eu" ? i : -1)).filter((i) => i >= 0));
  if (meu && !ocupa.size) ocupa.add(VAGAS.indexOf(c.atleta.role));   // o principal está fora, mas a vaga é dele
  for (const p of lista(c)) { const t = timeDo(c, p); if (!(id === NOSSA || id === TURMA || id == null || t === id)) continue; const i = vagaDe(T, p, ocupa); if (i < 0) continue; ocupa.add(i); entra(T, i, jogador(c, p)); if (T.banco) for (const q of T.banco) if (q.number === p.atleta.numero) { const u = new Set([...T.players, ...T.banco].map((z) => z.number)); let n = 1; while (u.has(n)) n++; q.number = n; } }
  return T;
}
export const com = (c, T, id) => (lista(c).length ? poe(c, structuredClone(T), id) : T);
// treino da semana: o mesmo plano do time, com o foco de cada um. k = quanto o treino rendeu
export function semana(c, k) { const P = c.ano.plano; for (const p of lista(c)) { treina(p, p.foco, 0.16 * P.tecnico * k); for (const a of TECNICA) if (a !== p.foco) treina(p, a, 0.02 * P.tecnico * k); for (const a of ["potencia", "impulsao", "velocidade", "resistencia"]) treina(p, a, 0.07 * P.fisico * k); treina(p, "leitura", 0.15 * P.video * k); treina(p, "frieza", 0.09 * P.video * k); treina(p, "lideranca", 0.06 * P.social); } }
const TECNICA = ["saque", "recepcao", "levantamento", "ataque", "bloqueio", "defesa"].filter((k) => KEYS.includes(k));
// aniversário de cada um: mais idade e mais pontos. Devolve quem fez
export function aniversarios(c) { return lista(c).filter((p) => { if (c.data.slice(5) !== p.atleta.nasc.slice(5)) return false; p.atleta.idade++; p.pontos += PONTOS_ANO; p.cmAno = 0; return true; }); }
// números de um jogo (S = súmula): cada parceiro que esteve em quadra guarda a nota e aprende
export function anotaJogo(c, S, nome, r) {
  for (const p of lista(c)) { const e = S.find((x) => x.id === p.id); if (!e) continue; const [a, b] = e.team ? [r.b, r.a] : [r.a, r.b]; p.jogos.push({ adv: nome(e.team ? 0 : 1), a, b, venceu: a > b, nota: e.nota, pts: e.pts, dia: c.data }); while (p.jogos.length > 40) p.jogos.shift();
    const x = 0.12 * Math.max(0.4, e.nota / 6); for (const [k, q] of [["ataque", e.atk], ["recepcao", e.rec], ["defesa", e.dig], ["bloqueio", e.blk * 3], ["levantamento", e.set / 2], ["saque", e.srv * 1.5]]) treina(p, k, x * Math.min(1.5, q / 6)); }
}
export const parceirosOk = (c, atletaOk, espOk, fotoOk) => Array.isArray(c.parceiros) && c.parceiros.length <= MAX_PARCEIROS && new Set(c.parceiros.map((p) => p?.id)).size === c.parceiros.length && c.parceiros.every((p) => p && typeof p === "object" && /^par[1-9]$/.test(p.id) && typeof p.dono === "string" && p.dono.length <= 18 && atletaOk(p.atleta) && Number.isInteger(p.pontos) && p.pontos >= 0 && p.pontos <= 999 && Number.isInteger(p.cmAno) && p.cmAno >= 0 && p.cmAno <= 20 && espOk(p.esp) && KEYS.includes(p.foco) && (p.time === null || (typeof p.time === "string" && p.time.length <= 40)) && fotoOk(p.foto) && p.prog && Object.entries(p.prog).every(([k, x]) => KEYS.includes(k) && x >= 0 && x <= 1) && Array.isArray(p.jogos) && p.jogos.length <= 60 && p.jogos.every((j) => j && typeof j.adv === "string" && j.adv.length <= 40 && [j.a, j.b, j.nota, j.pts].every(Number.isFinite)));
