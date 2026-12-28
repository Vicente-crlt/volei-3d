// Fim da carreira: o corpo depois dos 30, o novato, os prêmios do ano, recordes, pontos de legado, hall da fama, aposentadoria e jogo de despedida.
import { Rng } from "./rng.js"; import { sorteia } from "./state.js"; import { geral, limita, ATTRS } from "./attributes.js"; import { VAGAS, geraTime } from "./teams.js"; import { relativa } from "./stats.js"; import { partes } from "./calendar.js";
import { novoPara, BANCO, PERSONAGENS, ehPro, fama } from "./pro.js"; import { COLETES, entra, eu, nomes, pessoa, vaga } from "./start.js"; import { NOMES, SOBRENOMES } from "./data/names.js"; import { geralDe } from "./evolve.js";
export const MARCAS_LEGADO = ["rival_parou", "colega_parou", "voltou_atras"], IDADE_NOVATO = 33, IDADE_PARAR = 38;
const tem = (c, m) => c.historia.marcas.includes(m), marca = (c, m) => { if (!tem(c, m)) c.historia.marcas.push(m); }, lim = (x, a, b) => Math.max(a, Math.min(b, x)), todos = (t) => [...t.players, ...(t.banco || [])];
// ------------------------------------------------ o corpo depois dos 30
const FISICO = ["potencia", "impulsao", "velocidade", "resistencia"], CABECA = ["leitura", "frieza", "lideranca"];
// o físico cai mais a cada ano e a cabeça melhora. Preparador físico no ano que passou segura parte da queda. Devolve [nome, mudança]
export function envelhece(c) {
  const i = c.atleta.idade, a = c.atleta.attrs, antes = { ...a }; if (i < 30) return []; const d = i < 32 ? 0 : i < 34 ? 1 : i < 37 ? 2 : 3, cuida = c.ano?.compras?.preparador != null;
  for (const k of FISICO) a[k] = limita(a[k] - Math.max(0, d - (cuida && ["velocidade", "resistencia"].includes(k) ? 1 : 0))); if (i <= 37) for (const k of CABECA) if (a[k] < 96) a[k] = limita(a[k] + 1);
  return ATTRS.filter(([k]) => a[k] !== antes[k]).map(([k, t]) => [t, a[k] - antes[k]]);
}
// ------------------------------------------------ o novato: chega quando a pessoa tem 33 anos, joga na mesma posição e muda de clube junto
const ALTURA_POS = { setter: 188, outside: 196, middle: 204, opposite: 200, libero: 184 };
const acha = (t) => { for (const o of ["players", "banco"]) { const i = (t[o] || []).findIndex((p) => p.id === "novato"); if (i >= 0) return [o, i]; } return null; };
export const novatoAqui = (c) => !!c.time && !!acha(c.time);
export function cuidaNovato(c, r, mexeu, trocas) {
  const role = c.atleta.role, t = c.time; if (c.atleta.idade < IDADE_NOVATO || acha(t)) return; const casa = Object.values(c.times).find(acha), V = [["players", vaga(role)], ["banco", BANCO.indexOf(role)]].filter(([o, i]) => t[o][i] && !PERSONAGENS.includes(t[o][i].id)), igual = ([o, i]) => casa && todos(casa).some((q) => q.name === t[o][i].name), L = [...V.filter((x) => !igual(x)), ...V.filter(igual)]; if (!L.length) return; const [o, i] = L[0], sai = t[o][i];
  if (casa) { const [o2, i2] = acha(casa), p = casa[o2][i2], sub = igual(L[0]) ? novoPara(c, r, casa, role, geral(sai.attrs, role)) : sai; const n = p.number; p.number = sai.number; sub.number = n; t[o][i] = p; casa[o2][i2] = sub; mexeu.add(casa.id); trocas.push({ time: casa.name, sai: p.name, entra: sub.name, por: sub === sai ? t.name : "Subiu da base" }); }
  else { const p = pessoa("novato", r, role, lim(geral(sai.attrs, role) - 4, 58, 80), ALTURA_POS[role]); p.number = sai.number; p.idade = 19; t[o][i] = p; }
  mexeu.add(t.id); trocas.push({ time: t.name, sai: sai.name, entra: t[o][i].name, por: casa ? casa.name : "Subiu da base" });
}
export const cresceNovato = (c, p) => (p.idade > 26 ? 0 : tem(c, "mentor") ? 3 : 2);
// ------------------------------------------------ prêmios do ano: saem da média de notas nas quatro ligas
const PESO_LIGA = { A: 0.5, B: 0, C: -0.5, E: 0.75 }, NOME_POS = { setter: "Melhor levantador", outside: "Melhor ponteiro", middle: "Melhor central", opposite: "Melhor oposto", libero: "Melhor líbero" };
export function premiosDoAno(c) {
  const L = []; for (const s of ["A", "B", "C", "E"]) {
    const k = c.ano.comps.find((x) => x.id === "ser" + s); if (!k) continue;
    for (const [id, a] of Object.entries(k.art)) { if (a[3] < 11) continue; const [t, p] = id.split(":"), T = t === c.time.id ? c.time : c.times[t], q = p === "eu" ? c.atleta : T && todos(T).find((x) => x.id === p); L.push({ id: p, nome: a[0], time: T?.name || "", role: a[2], serie: s, idade: q?.idade ?? 27, v: relativa(a[5] / a[3], a[2]) + PESO_LIGA[s] + (k.campeao === t ? 0.15 : 0) }); }
  }
  const O = [...L].sort((a, b) => b.v - a.v), pais = O.filter((p) => p.serie !== "E"), R = [], add = (k, t, p) => p && R.push({ k, t, nome: p.nome, time: p.time, eu: p.id === "eu" });
  add("mundo", "Melhor do mundo", O[0]); add("ano", "Atleta do ano no país", pais[0]); add("rev", "Revelação do ano", pais.find((p) => p.idade <= 21)); for (const r in NOME_POS) add("pos", NOME_POS[r], pais.find((p) => p.role === r)); return R;
}
export function entregaPremios(c) { const R = premiosDoAno(c), y = partes(c.ano.ini).y; for (const p of R) if (p.eu) { c.trofeus.push({ t: p.k, n: p.t, y }); fama(c, { mundo: 12, ano: 8, rev: 4, pos: 3 }[p.k], p.k === "mundo" ? "fora" : "A"); } return R; }
// o save guarda anos inteiros por muito tempo: dos antigos ficam só os números
export function enxuga(c) { for (const r of c.historico.slice(0, -2)) { delete r.campeoes; delete r.subiu; delete r.premios; } }
// ------------------------------------------------ números da carreira
export function numeros(c) {
  const H = c.historico, s = (k) => H.reduce((a, r) => a + (r[k] || 0), 0), j = s("jogou"), melhor = (k, f = () => true) => H.filter(f).reduce((a, r) => (!a || r[k] > a[k] ? r : a), null), clubes = []; for (const r of H) { const u = clubes[clubes.length - 1]; if (u?.nome === r.time) { u.ate = r.ano; u.jogos += r.jogou; u.titulos += r.titulos.length; } else clubes.push({ nome: r.time, de: r.ano, ate: r.ano, jogos: r.jogou, titulos: r.titulos.length }); }
  return { anos: H.length, jogos: j, vitorias: s("vitorias"), pts: s("pts"), titulos: H.reduce((a, r) => a + r.titulos.length, 0), nota: j ? +(H.reduce((a, r) => a + r.nota * r.jogou, 0) / j).toFixed(1) : 0, geral: H.length ? Math.max(...H.map((r) => r.geral)) : geralDe(c.atleta), anoPts: melhor("pts"), anoNota: melhor("nota", (r) => r.jogou >= 8), anoTit: H.reduce((a, r) => (r.titulos.length && (!a || r.titulos.length > a.titulos.length) ? r : a), null), clubes, selecao: c.trofeus.filter((t) => t.t === "conv").length };
}
// ------------------------------------------------ legado
const TACA = [[/^Campeonato Mundial/, 40], [/^Jogos Mundiais/, 30], [/^Mundial de Clubes/, 22], [/^Copa dos Continentes/, 18], [/^Liga das Seleções/, 16], [/^Copa das Nações/, 14], [/^(Série A|Liga do Exterior)/, 14], [/^Copa Nacional/, 9], [/^Mundial Sub/, 6], [/^Supercopa/, 5], [/^Série B/, 5], [/^(Série C|Nacional|Taça)/, 3]], PREMIO = { mundo: 25, ano: 12, mvp: 5, pos: 4, rev: 4, art: 3, sel: 2, conv: 2 };
export const valorTrofeu = (t) => (t.t === "taca" ? TACA.find(([re]) => re.test(t.n))?.[1] ?? 1.5 : PREMIO[t.t] || 0);
export const pontosLegado = (c) => { const n = numeros(c); return Math.round(c.trofeus.reduce((a, t) => a + valorTrofeu(t), 0) + n.jogos / 12 + n.pts / 120 + (c.rep.nacional + c.rep.mundial) * 0.3); };
export const NIVEIS = [[900, "Lenda mundial"], [550, "Ídolo do país"], [280, "Nome grande da liga"], [110, "Respeitado em qualquer vestiário"], [0, "Fez a carreira que quis"]];
export const nivelLegado = (p) => NIVEIS.find(([n]) => p >= n)[1];
// hall da fama: 14 nomes de antes, sempre os mesmos na mesma carreira, o Vítor e a pessoa
export function hall(c) {
  const r = new Rng(`${c.semente}:hall`), usados = new Set(), anoIni = c.historico[0]?.ano ?? partes(c.ano.ini).y, L = Array.from({ length: 14 }, (_, i) => { let nome; do nome = `${r.pick(NOMES)} ${r.pick(SOBRENOMES)}`; while (usados.has(nome) || nome.startsWith("Vítor ")); usados.add(nome); return { nome, pontos: Math.round(1150 * Math.pow(0.84, i) + r.range(-12, 12)), ano: anoIni - r.int(1, 30) }; }), meu = pontosLegado(c);
  if (c.historico.length >= 12) L.push({ nome: "Vítor Lacerda", pontos: Math.round(lim(meu, 240, 950) * r.range(0.78, 1.12) + 15), ano: anoIni + c.historico.length - 1 });
  L.push({ nome: `${c.atleta.nome} ${c.atleta.sobrenome}`, pontos: meu, ano: c.legado?.ano ?? null, eu: true }); return L.sort((a, b) => b.pontos - a.pontos || (a.eu ? -1 : 1)).map((x, i) => ({ ...x, lugar: i + 1 }));
}
// ------------------------------------------------ parar
export const podeParar = (c) => ehPro(c) && c.historico[c.historico.length - 1]?.temporada === c.temporada;
export function aposenta(c) {
  if (!podeParar(c)) throw new Error("só dá para parar no fim da temporada"); const h = hall(c).find((x) => x.eu); c.legado = { ano: partes(c.ano.ini).y, idade: c.atleta.idade, pontos: h.pontos, lugar: h.lugar, jogo: null }; c.fase = "fim"; c.patro = null; c.ano.fila = []; c.historia.cena = "l8_adeus"; return c.legado;
}
// anuncia no fim do ano que a próxima temporada é a última
export function anuncia(c) { marca(c, "ultimo_ano"); c.ano.anuncio = true; fama(c, 2, "A"); }
// desistiu de desistir: tira o anúncio e a janela abre como em qualquer ano
export function maisUmAno(c) { const m = c.historia.marcas, i = m.indexOf("ultimo_ano"); if (i >= 0) { m.splice(i, 1); marca(c, "voltou_atras"); } }
// jogo de despedida: os amigos de um lado, o Vítor e o novato do outro
export function jogoDespedida(c) {
  const role = c.atleta.role, g = lim(geralDe(c.atleta) - 5, 55, 82); return sorteia(c, (r) => {
    const n = nomes(r), faz = (i, id, name) => geraTime(r, g, { id, name, short: name.slice(0, 3), kit: COLETES[i], libero: { ...COLETES[i], color: i ? "#dfe9f5" : "#6b3f0a", text: i ? "#12325c" : "#ffffff" }, moral: 0.2 }, n), A = faz(0, "amigos", `Amigos de ${c.atleta.camisa}`), B = faz(1, "vitor", "Time do Vítor"), dono = [new Set([vaga(role)]), new Set([vaga(role)])];
    const poe = (k, T, id, pos) => { const i = VAGAS.findIndex((q, z) => q === pos && !dono[k].has(z)); if (i < 0) return; dono[k].add(i); const p = pessoa(id, r, pos, g, { amigo: 176, novato: ALTURA_POS[pos] }[id] ?? ALTURA_POS[pos] - 1); p.number ??= { veterano: 7, colega: 12, novato: 19 }[id] ?? 15; entra(T, i, p); };
    const R = pessoa("rival", r, role, g + 1, ALTURA_POS[role]); entra(B, vaga(role), R); poe(0, A, "amigo", role === "libero" ? "outside" : "libero"); poe(0, A, "veterano", "outside"); poe(0, A, "ravi", "middle"); poe(0, A, "capitao", "middle"); poe(1, B, "colega", "middle"); poe(1, B, "novato", role === "opposite" ? "outside" : "opposite"); entra(A, vaga(role), eu(c)); A.capitao = vaga(role);
    return { tipo: "despedida", titulo: "Jogo de despedida", teams: [A, B], role, len: "15x1", seed: r.int(1, 1e9), net: 2.43, festa: true };
  });
}
export function anotaDespedida(c, nota, placar) { c.legado.jogo = { nota, a: placar[0], b: placar[1] }; }
