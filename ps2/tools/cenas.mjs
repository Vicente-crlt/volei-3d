// Animações das cenas (contrato, entrevista, taça) que vão também para o PS2, depois das de jogo
export const CENAS = ["fala", "assina", "aperto", "mostra_camisa", "ergue_taca", "bracos"];
export const junta = (jogo, cenas) => [...jogo, ...CENAS.map((n) => { const a = cenas.find((x) => x.name === n); if (!a) throw new Error("mudou no jogo de PC: animação " + n); return { ...a, cena: true }; })];
