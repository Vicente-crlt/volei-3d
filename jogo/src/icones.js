// Ícones dos botões do celular, desenhados para o jogo. O desenho muda com a jogada; nas dicas, cada botão tem uma letra reservada que vira o desenho dele naquela hora.
const foto = (n) => `<img class="ic" src="./assets/ic_${n}.webp" alt="" draggable="false">`, svg = (d) => `<svg class="ic" viewBox="0 0 48 48" aria-hidden="true">${d}</svg>`;
const BOLA = (x, y, r) => `<g transform="translate(${x} ${y}) scale(${r / 10})"><circle r="10" fill="#f7c815"/><path d="M-9.300-3.500C-3-6 3-5 9-1M-2-9.800C-5-3-4 4 1 9.900M9.800-1.500C4 1 2 5 3 9.500" fill="none" stroke="#0b1f36" stroke-width="1.500"/></g>`;
export const ICONE = {
  ...Object.fromEntries(["manchete", "levanta", "peixinho", "pe", "ataque", "bloqueio", "saque"].map((n) => [n, foto(n)])),
  serve: svg(BOLA(24, 24, 9) + '<path fill="#fff" d="M24 3c8 0 15 4.500 18.500 11l3-2-1 12-10.500-5.500 3-1.800A15.500 15.500 0 0 0 11 14.500L5.800 11.500A21 21 0 0 1 24 3zM24 45c-8 0-15-4.500-18.500-11l-3 2 1-12L14 29.500l-3 1.800a15.500 15.500 0 0 0 26 2.200l5.200 3A21 21 0 0 1 24 45z"/>'),
  call: svg('<path fill="#fff" d="M9 5h30a6 6 0 0 1 6 6v19a6 6 0 0 1-6 6H24L12 46V36H9a6 6 0 0 1-6-6V11a6 6 0 0 1 6-6z"/>' + BOLA(24, 20.500, 10.500)),
  forca: svg('<path fill="#f7c815" d="M29 2 7 27h13l-4 19 25-27H27z"/>'),
};
export const SINAL = { bola: "\ue001", jump: "\ue002", serve: "\ue003", call: "\ue004", forca: "\ue005" }; const DE = Object.fromEntries(Object.entries(SINAL).map(([k, s]) => [s, k]));
/** desenho de cada botão agora */
export const AGORA = { bola: "manchete", jump: "ataque", serve: "serve", call: "call", forca: "forca" };
/** escreve a dica trocando as letras reservadas pelos desenhos; devolve os botões citados */
export function escreve(el, t) {
  el.replaceChildren(...t.split(/([\ue001-\ue005])/).filter(Boolean).map((p) => { if (!DE[p]) return p; const s = document.createElement("span"); s.innerHTML = ICONE[AGORA[DE[p]]]; return s; }));
  return Object.keys(SINAL).filter((k) => t.includes(SINAL[k]));
}
