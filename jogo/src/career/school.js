// Jogos da escola fora do campeonato: jogo-treino, amistoso e interclasse (uma vez por ano: 3 jogos no grupo e a final).
import { Rng } from "./rng.js"; import { dia } from "./calendar.js"; import { novaLiga, novaMata } from "./competitions.js"; import { geraTime } from "./teams.js";
import { ESCOLAS } from "./data/schools.js"; import { EXTRAS, REGIAO } from "./data/extras.js"; import { nomes, entra, vaga, eu, meninos } from "./start.js";
export const TURMA = "turma0", TREINOS = [1, 5, 11, 24, 33], AMISTOSOS = [8, 20, 28], ehTurma = (id) => /^turma\d$/.test(id);
const ANOS = ["9º ano", "1º ano", "2º ano", "3º ano"], CORES = [["#2f7d4f", "#ffffff"], ["#d9822b", "#1b1b1b"], ["#6a3fa0", "#ffffff"], ["#b3262e", "#ffffff"]], NIVEL = [-13, -10, -7, -4];
// as quatro turmas. Os colegas do time da escola se espalham pelas outras; o Dudu é da turma da pessoa
function criaTurmas(c, r) {
  const meu = Math.min(3, c.temporada - 1), ordem = [meu, ...[0, 1, 2, 3].filter((i) => i !== meu)], nm = nomes(r), M = {}, minha = vaga(c.atleta.role);
  ordem.forEach((a, k) => { const [color, accent] = CORES[a], kit = { ...structuredClone(c.escola.kit), color, accent, text: accent }, T = meninos(geraTime(r, c.escola.nivel + NIVEL[a], { id: "turma" + k, name: ANOS[a], short: ANOS[a], kit, kit2: { ...kit, color: accent, accent: color, text: color }, libero: { ...structuredClone(c.escola.libero), escudo: kit.escudo }, moral: 0 }, nm), r); M[T.id] = T; });
  c.time.players.forEach((p, i) => { if (i === minha || p.id === "eu") return; entra(M["turma" + (p.id === "amigo" ? 0 : 1 + (i % 3))], i, structuredClone(p)); }); return M;
}
// marca o que falta do ano a partir de hoje. Serve para o começo do ano e para saves que já estavam no meio dele
export function montaEscola(c) {
  if (c.fase !== "escola" || !c.escola || !c.ano || !c.times || c.temporada > 3) return; const A = c.ano, hoje = dia(c.data), S = (w, d) => A.ini + w * 7 + d, r = new Rng(`${c.semente}|escola|${c.temporada}`), casa = c.escola.id;
  const reg = REGIAO[casa] ?? REGIAO[c.rival], perto = [...ESCOLAS.filter((e) => REGIAO[e.id] === reg), ...EXTRAS.filter((e) => e.regiao === reg)].map((e) => e.id), pode = (id) => id !== casa && id !== c.rival && c.times[id], adv = [...r.shuffle(perto.filter(pode)), ...r.shuffle(Object.keys(c.times).filter((id) => pode(id) && !perto.includes(id)))];
  A.extras = [...TREINOS.map((w, i) => ({ id: "treino" + (i + 1), treino: true, fase: "Jogo-treino", dia: S(w, 3) })), ...AMISTOSOS.map((w, i) => ({ id: "amist" + (i + 1), fase: "Amistoso", dia: S(w, 5) }))].map((j, i) => ({ ...j, comp: "", a: i % 2 ? adv[i] : casa, b: i % 2 ? casa : adv[i], r: null })).filter((j) => j.dia > hoje);
  const w = [14, 23].find((x) => S(x, 0) >= hoje); if (w == null) return; A.turmas = criaTurmas(c, r);
  A.comps.push(novaLiga("intg", "Interclasse", Object.keys(A.turmas), [S(w, 1), S(w, 3), S(w + 1, 1)], { peso: 1, passam: 2, turma: true, dFinal: S(w + 1, 4) }));
}
export const finalInter = (k) => novaMata("intf", "Interclasse", k.final.slice(0, 2), [{ nome: "Final", dias: [k.dFinal] }], { peso: 2, turma: true });
// a turma da pessoa com ela em quadra
export const comTurma = (c, fr = c.atleta.role) => { const T = structuredClone(c.ano.turmas[TURMA]); entra(T, vaga(fr), eu(c, fr)); T.capitao = vaga(fr); return T; };
