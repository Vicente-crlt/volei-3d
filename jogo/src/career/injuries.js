// Lesões: risco pela energia e pela carga, tempo parado, volta antes da hora e recaída.
import { sorteia, muda } from "./state.js";
// [id, nome, dias mín, dias máx, peso, frase]
export const LESOES = [
  ["contratura", "Contratura na coxa", 7, 12, 34, "Uma fisgada na passada. Dá para andar, não dá para saltar."], ["tornozelo", "Torção de tornozelo", 14, 26, 26, "Caiu em cima de um pé que não era o seu."], ["dedo", "Dedo torcido", 9, 16, 18, "A bola pegou na ponta do dedo. Ele ficou do tamanho de dois."], ["ombro", "Tendinite no ombro", 20, 34, 14, "Vinha doendo fazia dias. Hoje não levantou."], ["joelho", "Entorse no joelho", 55, 95, 5, "O joelho girou e o pé não. O ginásio ficou quieto."],
];
export const LESAO = Object.fromEntries(LESOES.map((x) => [x[0], { id: x[0], nome: x[1], txt: x[5] }]));
const FRAGIL = 28, PERDE = 7;   // dias sensível depois de voltar cedo, e quanto o físico cai nesse tempo
export const parado = (c) => c.lesao?.fase === "parado", sensivel = (c) => c.lesao?.fase === "sensivel";
export const FISICOS = ["potencia", "impulsao", "velocidade", "resistencia"];
export const perdeFisico = (c) => (sensivel(c) ? PERDE : 0);
// chance de se machucar em uma semana de treino com este plano
// depois dos 30 o corpo reclama mais: 6% a mais por ano
const idadeRisco = (c) => 1 + Math.max(0, c.atleta.idade - 30) * 0.06;
export function risco(c, plano) { if (parado(c)) return 0; const carga = (plano.tecnico + plano.fisico * 1.6) / 4, cansaco = Math.max(0, 55 - c.estado.energia) / 55; return Math.min(0.25, idadeRisco(c) * (0.009 + 0.06 * cansaco * cansaco) * carga * (sensivel(c) ? 3 : 1) * (c.ano?.compras?.tenis != null ? 0.7 : 1) * (c.ano?.compras?.fisio != null ? 0.5 : 1)); }
export const riscoJogo = (c) => { const x = Math.max(0, 50 - c.estado.energia) / 50; return idadeRisco(c) * (0.008 + 0.05 * x * x) * (sensivel(c) ? 3 : 1); };
export const nivelRisco = (p) => (p < 0.018 ? "baixo" : p < 0.04 ? "médio" : "alto");
export function machuca(c, r) { const x = r.weighted(LESOES, (l) => l[4]), d = Math.round(r.int(x[2], x[3]) * (sensivel(c) ? 1.25 : 1)); c.lesao = { id: x[0], fase: "parado", total: d, falta: d, perguntou: false }; muda(c, "moral", -8, "Lesão"); c.ano.lesoes = (c.ano.lesoes || 0) + 1; c.ano.fila.push({ tipo: "lesao", etapa: "inicio" }); return true; }
// lesão que a história conta, com dias certos
export function lesiona(c, id, dias) { if (parado(c)) { c.lesao.falta = Math.max(c.lesao.falta, dias); c.lesao.total = Math.max(c.lesao.total, dias); return; } c.lesao = { id, fase: "parado", total: dias, falta: dias, perguntou: false }; c.ano.lesoes = (c.ano.lesoes || 0) + 1; muda(c, "moral", -6, "Lesão"); }
export const comeco = (c) => c.temporada === 1 && c.ano.semanas < 4;   // no primeiro mês ninguém se machuca
export function sorteiaLesao(c, p) { if (comeco(c) || parado(c)) return false; return sorteia(c, (r) => (r.next() < p ? machuca(c, r) : false)); }
// um dia a menos. Devolve "escolha", "alta" ou null
export function passaDiaLesao(c) {
  const l = c.lesao; if (!l) return null; l.falta--; if (l.fase === "sensivel") { if (l.falta <= 0) c.lesao = null; return null; }
  if (l.falta <= 0) { c.lesao = null; muda(c, "forma", -4, "Voltou de lesão"); muda(c, "moral", 6, "De volta à quadra"); return "alta"; }
  if (!l.perguntou && l.total >= 10 && l.falta <= Math.ceil(l.total * 0.4)) { l.perguntou = true; return "escolha"; } return null;
}
export const fisioterapia = (c, blocos) => { const l = c.lesao; if (l?.fase === "parado") l.falta = Math.max(1, l.falta - Math.min(2, blocos)); };   // os blocos de treino viram fisioterapia
export function voltaCedo(c) { if (!parado(c)) throw new Error("não está parado"); c.lesao = { id: c.lesao.id, fase: "sensivel", total: FRAGIL, falta: FRAGIL, perguntou: true }; muda(c, "confianca", 3, "Voltou antes da hora"); muda(c, "moral", 4, "De volta à quadra"); }
