// Forma dos dados de um time, usada pelo motor, pela tela e pela carreira:
// { name, short, kit: { color, accent, text, shorts, tank }, libero: { color, accent, text, shorts }, players: [7, na ordem de VAGAS] }
// atleta: { id, name, number, h, w, lefty, skin, hair, hairStyle, attrs }   (sem attrs vale a habilidade do time)
import { sorteiaAttrs, sorteiaAltura, corpo, geral } from "./attributes.js";
import { ESTILOS } from "./state.js";
export const VAGAS = ["setter", "outside", "middle", "opposite", "outside", "middle", "libero"];
export const PELES = ["#e3b08c", "#c98f66", "#a86f4a", "#7d4f34", "#5b3825", "#d8a27c", "#b57e58"], CABELOS = ["#1c1411", "#2b1c12", "#15100d", "#4a2f1a", "#8a6238"];
export function geraTime(rng, nivel, base, nome = (i) => "Atleta " + (i + 1)) {
  const nums = rng.shuffle(Array.from({ length: 20 }, (_, i) => i + 1));
  return { ...base, players: VAGAS.map((role, i) => { const alvo = Math.max(5, Math.min(96, nivel + rng.gauss(0, 2.5))); return { id: `${base.id || base.name}-${i}`, name: nome(i, rng), number: nums[i], lefty: rng.chance(role === "opposite" ? 0.35 : 0.1), ...corpo(sorteiaAltura(rng, role), rng.range(0.95, 1.05)), skin: rng.pick(PELES), hair: rng.pick(CABELOS), hairStyle: rng.pick(ESTILOS), attrs: sorteiaAttrs(rng, role, alvo) }; }) };
}
export const nivelDoTime = (T) => T.players.reduce((s, p, i) => s + geral(p.attrs, VAGAS[i]), 0) / T.players.length;
// uniformes parecidos: o visitante entra com o reserva (kit2; sem ele, camisa branca ou escura com a cor do time nos detalhes)
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), longe = (a, b) => { const x = rgb(a), y = rgb(b); return Math.hypot((x[0] - y[0]) * 0.6, (x[1] - y[1]) * 0.8, (x[2] - y[2]) * 0.5); };
// contraste entre duas cores, de 1 (iguais) a 21
const luz = (h) => { const [r, g, b] = rgb(h).map((x) => ((x /= 255) <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contraste = (a, b) => { const x = luz(a), y = luz(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const claro = (h) => { const [r, g, b] = rgb(h); return r * 0.3 + g * 0.59 + b * 0.11 > 140; };
const reserva = (k) => (claro(k.color) ? { color: "#1b2230", accent: k.color, text: "#ffffff", shorts: "#1b2230", tank: k.tank } : { color: "#f4f5f7", accent: k.color, text: k.color, shorts: k.color, tank: k.tank });
export function uniformes([a, b]) {
  let kit = b.kit; if (longe(a.kit.color, kit.color) < 75) kit = [b.kit2, reserva(b.kit), reserva(a.kit)].find((k) => k && longe(a.kit.color, k.color) >= 75) || reserva(a.kit);
  const lib = (T, k) => ({ ...(T.libero && longe(T.libero.color, k.color) >= 60 ? T.libero : reserva(k)), tank: false }); return [{ kit: a.kit, libero: lib(a, a.kit) }, { kit, libero: lib(b, kit) }];
}
