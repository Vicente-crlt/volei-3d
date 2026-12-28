// Altura, pontos de crescimento e evolução do atleta da pessoa.
import { KEYS, geral, limita, gigante, PEQUENO } from "./attributes.js"; import { ESP } from "./data/specialties.js";
export const PONTOS_ANO = 10;   // na criação e a cada aniversário
export const ALTURA_MIN = 155, CM_ANO = 8;
const TETO = { 14: 185, 15: 192, 16: 198, 17: 203 }, MEDIA = { 14: 174, 15: 179, 16: 183, 17: 186, 18: 188 };
export const alturaMax = (idade) => TETO[idade] || (idade < 14 ? 185 : 212);
export const alturaMedia = (idade) => MEDIA[Math.max(14, Math.min(18, idade))];
// Pequeno gigante: { nivel, attr, metros, prox } ou null. imp = Impulsão treinada. Vale sozinha, sem gastar pontos, enquanto a altura ficar no limite da idade
export const passiva = (cm, idade, imp = 0) => gigante(cm, alturaMedia(idade), imp), limitePequeno = (idade) => alturaMedia(idade) - PEQUENO;
// quanto a altura soma ou tira, comparada com a média da idade. Além disso o corpo mais alto já alcança mais alto na quadra
const POR_10CM = { bloqueio: 4, ataque: 3, saque: 1.5, velocidade: -4, defesa: -3, recepcao: -2, resistencia: -1.5 };
// no Pequeno gigante, a Impulsão puxa Ataque e Bloqueio um pouco: 1 ponto a cada 12 acima de 45, no máximo 4. O resto vem do treino
export const puxa = (imp) => Math.max(0, Math.min(4, Math.floor((imp - 45) / 12)));
export function efeitoAltura(cm, idade, imp = 0) { const d = Math.max(-2.2, Math.min(2.2, (cm - alturaMedia(idade)) / 10)), e = {}; for (const k in POR_10CM) { const x = Math.round(POR_10CM[k] * d); if (x) e[k] = x; } const g = passiva(cm, idade, imp); if (g) { e.impulsao = g.attr; const b = puxa(imp + g.attr); for (const k of ["ataque", "bloqueio"]) if (!(e[k] = (e[k] || 0) + b)) delete e[k]; } return e; }
// Ataque, Potência e Saque andam juntos: a partir de 40 de Ataque treinado, Potência ganha 1 a cada 6 pontos (até 8) e Saque 1 a cada 8 (até 6)
export const ligados = (atq) => ({ potencia: Math.max(0, Math.min(8, Math.floor((atq - 40) / 6))), saque: Math.max(0, Math.min(6, Math.floor((atq - 40) / 8))) });
// tudo o que se soma ao treinado: altura, Pequeno gigante e a ligação do Ataque
export function bonus(cm, idade, attrs) { const e = efeitoAltura(cm, idade, attrs.impulsao), l = ligados(attrs.ataque); for (const k in l) if (l[k] && !(e[k] = (e[k] || 0) + l[k])) delete e[k]; return e; }
// atributos como valem na quadra: os treinados + altura + forma do momento
export function attrsDe(a, forma = 50) { const e = bonus(a.altura, a.idade, a.attrs), f = Math.round((forma - 50) * 0.08), r = {}; for (const k of KEYS) r[k] = limita(a.attrs[k] + (e[k] || 0) + f); return r; }
export const geralDe = (a) => geral(attrsDe(a), a.role);
export const custo = (v) => (v >= 80 ? 3 : v >= 65 ? 2 : 1);
export const podeCrescer = (c) => Math.max(0, Math.min(c.pontos, alturaMax(c.atleta.idade) - c.atleta.altura, CM_ANO - c.cmAno));
// gasto = { atributo: pontos de atributo a mais, altura: cm }. Confere tudo antes de mudar
export function distribui(c, gasto) {
  let t = 0; for (const [k, n] of Object.entries(gasto)) { if (!Number.isInteger(n) || n < 0) throw new Error("pontos inválidos"); if (!n) continue; if (k === "altura") { if (n > podeCrescer(c)) throw new Error("altura acima do limite da idade"); t += n; continue; } if (!KEYS.includes(k)) throw new Error("atributo desconhecido"); for (let i = 0; i < n; i++) { if (c.atleta.attrs[k] + i >= 99) throw new Error("atributo no máximo"); t += custo(c.atleta.attrs[k] + i); } }
  if (t > c.pontos) throw new Error("faltam pontos"); for (const [k, n] of Object.entries(gasto)) if (k === "altura") { c.atleta.altura += n; c.cmAno += n; } else c.atleta.attrs[k] += n; c.pontos -= t; return t;
}
// por que ainda não dá para aprender; "" = pode
export function faltaEsp(c, id) { const e = ESP[id], a = c.atleta; if (!e) return "Não existe"; if (c.esp.includes(id)) return "Já aprendeu"; if (e.em) return "Só se aprende na praia"; if (e.roles && !e.roles.includes(a.role)) return "Não é da sua posição"; if (e.antes && !c.esp.includes(e.antes)) return "antes"; const f = Object.entries(e.pede).filter(([k, n]) => a.attrs[k] < n); if (f.length) return "atributo"; return c.pontos < e.custo ? "pontos" : ""; }
export function aprende(c, id) { const f = faltaEsp(c, id); if (f) throw new Error("não dá para aprender: " + f); c.pontos -= ESP[id].custo; c.esp.push(id); }
// rápido até os 21, menor até os 27, quase parado depois
const ritmo = (i) => (i <= 21 ? 1 : i <= 27 ? 0.75 : i <= 31 ? 0.45 : 0.3);
// treino e jogo somam frações; quando fecha 1, o atributo sobe. Perto do potencial rende menos
export function treina(c, k, x) { const g = geral(c.atleta.attrs, c.atleta.role), f = Math.max(0.1, Math.min(1.25, (c.atleta.potencial - g) / 28)), v = c.atleta.attrs[k]; if (v >= 99) return 0; c.prog[k] = (c.prog[k] || 0) + x * f * (v < 30 ? 1.3 : v > 75 ? 0.6 : 1) * ritmo(c.atleta.idade); let n = 0; while (c.prog[k] >= 1 && c.atleta.attrs[k] < 99) { c.prog[k] -= 1; c.atleta.attrs[k]++; n++; } return n; }
