// Atributos de 1 a 99, geral por posição e geração de atletas.
export const ATTRS = [
  ["saque", "Saque", "tecnica"], ["recepcao", "Recepção", "tecnica"], ["defesa", "Defesa", "tecnica"], ["levantamento", "Levantamento", "tecnica"], ["ataque", "Ataque", "tecnica"], ["bloqueio", "Bloqueio", "tecnica"],
  ["potencia", "Potência", "fisico"], ["impulsao", "Impulsão", "fisico"], ["velocidade", "Velocidade", "fisico"], ["resistencia", "Resistência", "fisico"],
  ["leitura", "Leitura", "mental"], ["frieza", "Frieza", "mental"], ["lideranca", "Liderança", "mental"],
];
export const KEYS = ATTRS.map((a) => a[0]);
export const ROLES = ["setter", "outside", "middle", "opposite", "libero"];
// peso de cada atributo no geral. Cada posição soma 100
export const PESOS = {
  setter: { levantamento: 36, saque: 8, defesa: 9, bloqueio: 6, velocidade: 10, leitura: 13, frieza: 7, lideranca: 5, impulsao: 2, resistencia: 4 },
  outside: { ataque: 22, recepcao: 20, saque: 10, defesa: 10, potencia: 9, impulsao: 8, bloqueio: 6, velocidade: 6, leitura: 4, frieza: 3, resistencia: 2 },
  middle: { bloqueio: 30, ataque: 22, impulsao: 13, velocidade: 10, leitura: 8, saque: 7, potencia: 6, frieza: 2, resistencia: 2 },
  opposite: { ataque: 30, potencia: 18, impulsao: 12, saque: 12, bloqueio: 13, defesa: 4, velocidade: 3, frieza: 5, leitura: 1, resistencia: 2 },
  libero: { recepcao: 36, defesa: 32, velocidade: 13, leitura: 12, frieza: 3, lideranca: 2, resistencia: 2 },
};
export const limita = (x) => Math.max(1, Math.min(99, Math.round(x)));
const PARES = {}; export function geral(attrs, role) { const L = (PARES[role] ||= Object.entries(PESOS[role])); let s = 0; for (let i = 0; i < L.length; i++) s -= -attrs[L[i][0]] * L[i][1]; return Math.round(s / 100); }
// desvio natural de cada posição em volta do geral: o que ela usa muito é melhor, o que não usa é pior
function molde(role) { const w = PESOS[role]; return (k) => { const x = w[k] || 0; return x >= 18 ? 5 : x >= 8 ? 2 : x >= 3 ? -2 : k === "lideranca" || k === "frieza" || k === "resistencia" ? -3 : -16; }; }
// atributos coerentes com a posição e com o geral pedido (o resultado bate com ele)
export function sorteiaAttrs(rng, role, alvo, espalha = 5) {
  const m = molde(role), a = {}; for (const k of KEYS) a[k] = alvo + m(k) + rng.gauss(0, espalha);
  for (let i = 0; i < 6; i++) { const t = {}; for (const k of KEYS) t[k] = Math.max(1, Math.min(99, a[k])); let g = 0; for (const [k, w] of Object.entries(PESOS[role])) g += t[k] * w; const d = alvo - g / 100; if (Math.abs(d) < 0.2) break; for (const k of KEYS) a[k] = t[k] + d; }
  for (const k of KEYS) a[k] = limita(a[k]); return a;
}
// altura (cm) de cada posição e a escala do modelo 3D: 1,00 = 1,90 m
const ALT = { setter: [190, 5], outside: [194, 5], middle: [203, 5], opposite: [199, 5], libero: [183, 5] };
export const corpo = (cm, porte = 1) => ({ h: +(0.93 + (cm - 175) * 0.0046).toFixed(3), w: +Math.max(0.92, Math.min(1.08, porte)).toFixed(3) });
export const sorteiaAltura = (rng, role) => Math.round(Math.max(170, Math.min(214, rng.gauss(...ALT[role]))));
// passiva Pequeno gigante: quem tem pelo menos 6 cm a menos que a média salta muito mais. metros = altura a mais no salto de ataque e bloqueio; attr = pontos de Impulsão
// evolui com a Impulsão treinada (sem contar o que a passiva dá). No nível 5 um atleta de 1,65 m bate na altura de um de 1,98 m
export const PEQUENO = 6, NIVEIS_PG = [[0, 0.35], [45, 0.5], [55, 0.65], [65, 0.82], [75, 1]];
export function gigante(cm, media, imp = 0) {
  const d = media - cm; if (d < PEQUENO) return null; const n = NIVEIS_PG.filter(([x]) => imp >= x).length, k = NIVEIS_PG[n - 1][1], cheio = Math.min(0.42, 0.04 + d * 0.0145), prox = NIVEIS_PG[n];
  return { nivel: n, attr: Math.round(Math.min(14, 4 + d * 0.4) * k), metros: +(cheio * k).toFixed(3), prox: prox ? { imp: prox[0], metros: +(cheio * prox[1]).toFixed(3) } : null };
}
export const cmDe = (h) => Math.round(175 + (h - 0.93) / 0.0046);   // volta de corpo().h para centímetros
