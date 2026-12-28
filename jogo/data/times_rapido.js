// Os dois times do jogo rápido (nomes inventados). A carreira usa a mesma forma de dados: veja src/career/teams.js
const SK = ["#e3b08c", "#c98f66", "#a86f4a", "#7d4f34", "#5b3825", "#d8a27c", "#b57e58"], HC = ["#1c1411", "#2b1c12", "#15100d", "#4a2f1a", "#8a6238"], HS = ["fade", "curly", "side", "bun", "buzz", "bald"];
// altura e largura por vaga: levantador, ponteiro, central, oposto, ponteiro, central, líbero
const HW = [[1.01, 0.98], [1.03, 0.99], [1.08, 0.95], [1.05, 1.0], [1.03, 0.99], [1.08, 0.95], [0.97, 1.02]];
const elenco = (i, nomes, nums, canhotos) => nomes.map((name, k) => ({ name, number: nums[k], h: HW[k][0], w: HW[k][1], lefty: canhotos.includes(k), skin: SK[(k * 3 + i * 4) % 7], hair: HC[(k * 2 + i) % 5], hairStyle: HS[(k + i * 2) % 6] }));
export const RAPIDO = [
  { name: "Tubarões", kit: { color: "#f2c200", accent: "#0b5d3b", text: "#0b5d3b", shorts: "#12409a" }, libero: { color: "#12409a", accent: "#f2c200", text: "#ffffff", shorts: "#12409a" }, players: elenco(0, ["Rafa", "Téo", "Breno", "Caio", "Davi", "Igor", "Nico"], [1, 7, 12, 9, 10, 4, 2], [3]) },
  { name: "Falcões", kit: { color: "#c8322b", accent: "#f4f4f2", text: "#ffffff", shorts: "#1b1f2a", tank: true }, libero: { color: "#eceff2", accent: "#c8322b", text: "#1b1f2a", shorts: "#1b1f2a" }, players: elenco(1, ["Otto", "Yuri", "Levi", "Hugo", "Enzo", "Ravi", "Leo"], [5, 8, 14, 11, 3, 16, 6], [1, 3]) },
];
