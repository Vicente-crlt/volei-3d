// Fim de semana sem jogo: a pessoa vai à praia jogar para descansar e, jogando bem, aprende golpes que valem na partida.
import { PRAIA, ESP } from "./data/specialties.js"; import { JOGOS } from "./data/lazer.js"; import { muda } from "./state.js"; import { geralDe } from "./evolve.js";
const lim = (x) => Math.max(0, Math.min(100, x)); export const META = 100, CANSADO = 15;
export const praiaNova = () => ({ xp: {}, fds: 0, jogos: {}, camisa: "sem" });
export const aprendiveis = (c, jogo) => Object.values(ESP).filter((e) => (e.em || e.praia)?.includes(jogo) && (!e.roles || e.roles.includes(c.atleta.role)));
export const falta = (c, jogo) => aprendiveis(c, jogo).filter((e) => !c.esp.includes(e.id));
// golpes difíceis liberados na praia: os que já aprendeu e o que está treinando hoje
export const sabe = (c, treina) => PRAIA.filter((e) => e.golpe && (c.esp.includes(e.id) || e.id === treina)).map((e) => e.golpe);
export const progresso = (c, id) => (c.esp.includes(id) ? META : Math.floor(c.praia.xp[id] || 0));
const eFolga = (c) => c.ano?.fila[0]?.tipo === "folga";
export function emCasa(c) { if (!eFolga(c)) throw new Error("não é fim de semana livre"); c.ano.fila.shift(); muda(c, "energia", 3, "Fim de semana em casa"); }
// d = desempenho de 0 a 1; saiu = largou no meio. Devolve o que mudou
export function fechaPraia(c, jogo, treina, d, saiu = false) {
  if (!eFolga(c)) throw new Error("não é fim de semana livre"); if (!JOGOS[jogo]) throw new Error("jogo"); if (treina && !falta(c, jogo).some((e) => e.id === treina)) throw new Error("golpe"); d = Math.max(0, Math.min(1, +d || 0)); c.ano.fila.shift();
  const nome = JOGOS[jogo].nome; if (saiu) { muda(c, "energia", 3, nome); return { ganho: 0, aprendeu: null }; }
  muda(c, "energia", 4, nome); muda(c, "moral", Math.round(2 + 4 * d), nome); c.historia.rel.amigo = lim(c.historia.rel.amigo + 0.5); c.praia.jogos[jogo] = (c.praia.jogos[jogo] || 0) + 1;
  let ganho = 0, aprendeu = null; if (treina && d >= 0.25) { ganho = Math.round(d * (ESP[treina].em ? 45 : 25)); const x = (c.praia.xp[treina] || 0) + ganho; if (x >= META) { delete c.praia.xp[treina]; c.esp.push(treina); aprendeu = ESP[treina].nome; } else c.praia.xp[treina] = x; } return { ganho, aprendeu };
}
// duplas: a pessoa e o amigo contra dois colegas do time
export function duplas(c, eu) {
  const L = c.time.players.filter((p) => p.id !== "eu" && p.id !== eu.id), am = L.find((p) => p.id === "amigo") || L[0], R = L.filter((p) => p !== am), g = c.ano ? c.ano.semanas % R.length : 0, kit = c.escola.kit;
  return { sk: Math.max(0.55, Math.min(0.95, 0.5 + geralDe(c.atleta) / 220)), nivel: { escola: 0.4, base: 0.55 }[c.fase] ?? 0.65, R: [{ name: `${eu.name} e ${am.name}`, kit, players: [am, eu] }, { name: `${R[g].name} e ${R[(g + 1) % R.length].name}`, kit, players: [R[(g + 1) % R.length], R[g]] }] };
}
