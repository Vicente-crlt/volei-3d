// Treino em quadra (os sete exercícios) visto pela carreira: quem pode fazer, nota, ganho na semana e repetição.
export const TREINOS = {
  saque: { nome: "Saque ao alvo", como: "Acerte o círculo do outro lado. São 8 saques." }, recepcao: { nome: "Recepção", como: "Passe o saque para o círculo do levantador. São 9 bolas." }, levantamento: { nome: "Levantamento", como: "O jogo pede uma bola. Mire e levante aquela. São 9 bolas." },
  ataque: { nome: "Ataque contra bloqueio", como: "Ache o corredor livre e bata. São 8 bolas." }, bloqueio: { nome: "Bloqueio", como: "Leia o levantamento, chegue na bola e salte na hora. São 9 ataques." }, defesa: { nome: "Defesa", como: "Um ataque atrás do outro. Não deixe cair. São 10 bolas." }, fisico: { nome: "Ritmo de salto", como: "Salte toda vez que o círculo fechar. Ele vai acelerando. São 16 saltos." },
};
export const pode = (role, k) => k in TREINOS && !(role === "libero" && ["saque", "ataque", "bloqueio"].includes(k));
export const LETRAS = ["A", "B", "C", "D"], CORTE = [0.78, 0.58, 0.36], GANHO = { A: 1.6, B: 1.3, C: 1.05, D: 0.95 };
export const letra = (pct) => LETRAS[CORTE.findIndex((x) => pct >= x)] || "D";
const REPETE = [1, 1, 0.93, 0.86, 0.8, 0.75];   // o mesmo treino semana após semana rende menos
export const SELOS = 8;   // A vale 2, B vale 1; juntou 8, ganha 1 ponto para distribuir
export const treinoNovo = () => ({ notas: {}, rep: {}, selos: 0 });
export const tipoDe = (k) => (k === "fisico" ? "fisico" : "tecnico");
export const media = (c, k) => { const L = c.treino.notas[k]; return L?.length ? L.reduce((a, b) => a + b, 0) / L.length : null; };
export const repeticao = (c, k) => k === "fisico" ? 1 : REPETE[Math.min(REPETE.length - 1, c.treino.rep[k] || 0)];
export function registra(c, k, pct) {   // uma sessão técnica e uma física por semana
  if (!pode(c.atleta.role, k)) throw new Error("treino não vale para a posição"); const t = tipoDe(k), S = (c.ano.sessao ||= {}); if (S[t]) throw new Error("o treino desta semana já foi feito"); pct = Math.max(0, Math.min(1, pct)); const n = letra(pct); S[t] = { k, n };
  const L = (c.treino.notas[k] ||= []); L.push(+pct.toFixed(2)); while (L.length > 3) L.shift(); c.treino.selos += { A: 2, B: 1 }[n] || 0; let ponto = false; if (c.treino.selos >= SELOS) { c.treino.selos -= SELOS; c.pontos++; ponto = true; } return { letra: n, ponto };
}
// quanto o treino da semana rende: a nota feita agora; sem jogar, a média das últimas (nunca menos que o normal)
export function rende(c, k) { const s = c.ano.sessao?.[tipoDe(k)], m = media(c, k), g = s?.k === k ? GANHO[s.n] : m == null ? 1 : Math.max(1, GANHO[letra(m)]); return g * repeticao(c, k); }
export function fechaTreinos(c, feitos) { const R = c.treino.rep; for (const k of Object.keys(TREINOS)) { const n = (R[k] || 0) + (feitos.includes(k) ? 1 : -2); if (n > 0) R[k] = Math.min(9, n); else delete R[k]; } c.ano.sessao = {}; }
