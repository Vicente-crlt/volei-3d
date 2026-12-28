// Formações: nome, como funciona e qual cada time usa conforme o nível. A regra em quadra está em match.js.
export const FORMACOES = {
  "6x6": { nome: "6x6", como: "A mais simples. Quem está no meio da rede levanta, e todo mundo passa por ali." },
  "3x3": { nome: "3x3", como: "Três levantadores e três atacantes, alternados. Levanta o que estiver no meio ou à direita da rede." },
  "4x2s": { nome: "4x2 simples", como: "Dois levantadores. Arma o da rede, e sobram dois atacantes na frente." },
  "4x2": { nome: "4x2", como: "Dois levantadores. Arma o do fundo, o da rede só bloqueia." },
  "6x2": { nome: "6x2", como: "Dois levantadores. Arma o do fundo, o da rede ataca." },
  "5x1": { nome: "5x1", como: "Um levantador arma sempre. O oposto fica na diagonal dele." },
  "6x0": { nome: "6x0", como: "Sem levantador fixo. Levanta quem chegar primeiro." },
};
export const SEM_LIBERO = ["6x0", "6x6", "3x3"], BASICAS = ["6x6", "3x3", "4x2s"];
// as que os times dessa fase e desse nível costumam usar
export const usadas = (fase, nivel) => fase === "escola" ? (nivel < 45 ? ["6x6", "6x6", "3x3", "4x2s"] : nivel < 53 ? ["6x6", "3x3", "4x2s", "4x2s", "6x2"] : nivel < 61 ? ["4x2s", "6x2", "4x2", "5x1"] : ["5x1", "5x1", "6x2"])
  : fase === "base" ? (nivel < 58 ? ["4x2s", "6x2", "6x2", "5x1"] : ["5x1", "5x1", "5x1", "6x2"]) : ["5x1", "5x1", "5x1", "5x1", "5x1", "6x2"];
// n = sorteio fixo do time no ano (0 a 9999): o time mantém a formação a temporada inteira
export function escolheFormacao({ fase, nivel, role = null, n = 0 }) {
  const L = usadas(fase, nivel);
  // time da pessoa: o líbero precisa de formação com líbero, e o levantador, de uma em que ele arma
  const pode = role === "libero" || role === "setter" ? L.filter((f) => !SEM_LIBERO.includes(f)) : L; return pode.length ? pode[n % pode.length] : "4x2s";
}
