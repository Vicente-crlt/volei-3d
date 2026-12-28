// Controle (joystick) no PC e no Android: até quatro, com os botões que a pessoa escolher. Também anda pelos menus.
import { TV, padsTV, ultimoTV, teclado } from "./tv.js";
export const ACOES = { jump: "Sacar, atacar e bloquear", receive: "Receber", set: "Levantar", dive: "Peixinho", call: "Pedir a bola", forca: "Forçar", run: "Correr", serve: "Trocar o saque", ritual: "Ritual do saque", swap: "Trocar de jogador", banco: "Banco e tempo", pause: "Pausa" };
export const PADRAO = { jump: 0, receive: 2, set: 3, dive: 1, call: 4, forca: 10, run: 5, serve: 7, ritual: 12, swap: 6, banco: 8, pause: 9 };
const XB = ["A", "B", "X", "Y", "LB", "RB", "LT", "RT", "Ver", "Menu", "L3", "R3", "Cima", "Baixo", "Esquerda", "Direita", "Guia"], PS = ["Xis", "Bola", "Quadrado", "Triângulo", "L1", "R1", "L2", "R2", "Share", "Options", "L3", "R3", "Cima", "Baixo", "Esquerda", "Direita", "PS"];
const MORTA = 0.18, eixo = (v) => (Math.abs(v || 0) < MORTA ? 0 : Math.sign(v) * (Math.abs(v) - MORTA) / (1 - MORTA));
export let mapa = Array.from({ length: 4 }, () => ({ ...PADRAO }));
try { const s = JSON.parse(localStorage.voleiPad || "null"); if (Array.isArray(s)) mapa = mapa.map((m, i) => { const o = { ...m }; for (const k in o) if (Number.isInteger(s[i]?.[k])) o[k] = s[i][k]; return o; }); } catch { /* sem configuração guardada */ }
const guarda = () => { try { localStorage.voleiPad = JSON.stringify(mapa); } catch { /* navegador sem espaço */ } };
export const pads = () => { if (TV) { const L = padsTV(); if (L.length) return L; } try { return [...(navigator.getGamepads?.() || [])].filter((p) => p && p.connected && p.buttons.length > 3); } catch { return []; } };
// jogando só na TV vale o último controle que foi mexido, seja o remoto ou o sem fio
export const daVez = () => (TV && ultimoTV()) || pads()[0], numeroDaVez = () => Math.max(0, pads().indexOf(daVez()));
export const nomeBotao = (n, p = pads()[0]) => (p?.tv ? "OK" : (/054c|sony|playstation|dualshock|dualsense|wireless controller/i.test(p?.id || "") && !/xbox|045e/i.test(p.id)) ? PS[n] : XB[n]) || "Botão " + (n + 1);
export const nomeDe = (acao, i = 0) => nomeBotao(mapa[i][acao], pads()[i]);
// escolhe um botão novo; se ele já servia para outra coisa, os dois trocam de lugar
export const poe = (i, acao, n) => { const m = mapa[i], outro = Object.keys(m).find((k) => k !== acao && m[k] === n); if (outro) m[outro] = m[acao]; m[acao] = n; guarda(); };
export const volta = (i) => { mapa[i] = { ...PADRAO }; guarda(); };
const antes = new Map();
// estado do controle da pessoa i neste instante: direcionais, o que acabou de ser apertado e o que está seguro
export function le(i, dono = i) { const p = pads()[dono]; if (!p) return null; const b = p.buttons.map((x) => x.pressed || x.value > 0.5), a = antes.get(p.index) || []; antes.set(p.index, b); if (p.tv) return remoto(b, a); const m = mapa[i], novo = {}, seguro = {}, solto = {}; for (const k in m) { seguro[k] = !!b[m[k]]; novo[k] = !!b[m[k]] && !a[m[k]]; solto[k] = !b[m[k]] && !!a[m[k]]; }
  const l = [eixo(p.axes[0]), eixo(p.axes[1])], d = [(b[15] ? 1 : 0) - (b[14] ? 1 : 0), (b[13] ? 1 : 0) - (b[12] ? 1 : 0)], usado = Object.values(m); return { x: l[0] || (usado.includes(14) || usado.includes(15) ? 0 : d[0]), y: l[1] || (usado.includes(12) || usado.includes(13) ? 0 : d[1]), rx: eixo(p.axes[2]), ry: eixo(p.axes[3]), novo, seguro, solto, algo: b.some(Boolean) || l.some(Boolean) || p.axes.slice(2, 4).some((v) => Math.abs(v) > 0.3) }; }
// controle remoto: setas, OK e Voltar. Quem decide o que o OK faz é a partida (game.js)
const remoto = (b, a) => { const n = (i) => !!b[i] && !a[i]; return { remoto: true, x: (b[15] ? 1 : 0) - (b[14] ? 1 : 0), y: (b[13] ? 1 : 0) - (b[12] ? 1 : 0), rx: 0, ry: 0, ok: n(0), okSolto: !b[0] && !!a[0], seta: { u: n(12), d: n(13), l: n(14), r: n(15) }, novo: { pause: n(1) || n(9) }, seguro: { run: true, jump: !!b[0] }, solto: {}, algo: b.some(Boolean) }; };
export const treme = (i, f = 0.5, ms = 90) => { try { pads()[i]?.vibrationActuator?.playEffect?.("dual-rumble", { duration: ms, strongMagnitude: f, weakMagnitude: f * 0.6 })?.catch?.(() => {}); } catch { /* controle sem vibração */ } };
// ---------------------------------------------------------------- menus: o direcional vai para o botão mais perto naquele lado
const FOCO = "button:not([disabled]),input:not([disabled]),select,[tabindex='0'],a[href]";
const visivel = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !e.closest("[hidden]") && getComputedStyle(e).visibility !== "hidden"; };
let topo = () => document.body, rep = 0, ant = {}, esperando = null;
export const ondeAnda = (f) => { topo = f; };
export const capturar = (f) => { esperando = f; };
export function anda(dir) {
  const T = topo(), L = [...T.querySelectorAll(FOCO)].filter(visivel); if (!L.length) return; const at = document.activeElement; if (!L.includes(at)) { (T.querySelector(".on:not([disabled]),.forte") || L[0]).focus(); return; }
  if (at.type === "range" && (dir === "l" || dir === "r")) { at.value = +at.value + (dir === "r" ? 1 : -1) * (+at.step || 1); at.dispatchEvent(new Event("input", { bubbles: true })); return; }
  const c = (e) => { const r = (e.type === "radio" ? e.closest("label") || e : e).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, A = c(at), v = dir === "u" || dir === "d", s = dir === "d" || dir === "r" ? 1 : -1; let b = null, bd = 1e9;
  for (const e of L) { if (e === at) continue; const B = c(e), av = v ? (s > 0 ? B[1] - A[1] : A[3] - B[3]) : s > 0 ? B[0] - A[0] : A[2] - B[2]; if (av < 4) continue; const p = v ? Math.max(0, Math.max(A[0], B[0]) - Math.min(A[2], B[2])) : Math.max(0, Math.max(A[1], B[1]) - Math.min(A[3], B[3])); if (!v && p > 0) continue; const D = av + p * 2 + (v && e.type === "radio" && !e.checked ? 30 : 0); if (D < bd) bd = D, b = e; }
  if (b) { b.focus(); if (b.type === "radio" && at.type === "radio" && at.name === b.name) b.click(); b.scrollIntoView({ block: "nearest", inline: "nearest" }); } else if (v) T.scrollBy?.(0, s * 120);
}
// chamado a cada quadro com o menu aberto
export function menu(agora, sai) {
  const p = pads(); if (!p.length) return false; const b = {}; for (const q of p) { q.buttons.forEach((x, i) => { if (x.pressed) b[i] = 1; }); const x = q.axes[0], y = q.axes[1]; if (y < -0.55) b[12] = 1; if (y > 0.55) b[13] = 1; if (x < -0.55) b[14] = 1; if (x > 0.55) b[15] = 1; if (Math.abs(q.axes[3]) > 0.3) topo().scrollBy?.(0, q.axes[3] * 16); }
  const novo = (i) => b[i] && !ant[i]; if (esperando) { const n = Object.keys(b).map(Number).find((i) => i < 17 && novo(i)); if (n != null) { const f = esperando; esperando = null; ant = b; antes.clear(); f(n); return true; } ant = b; return true; }
  let d = null; for (const [i, k] of [[12, "u"], [13, "d"], [14, "l"], [15, "r"]]) if (b[i] && (novo(i) || agora > rep)) { d = k; rep = agora + (novo(i) ? 380 : 130); } if (d) anda(d);
  if (novo(0)) { const e = document.activeElement; if (e && e !== document.body && topo().contains(e)) { if (TV && e.tagName === "INPUT" && !/radio|range|checkbox/.test(e.type)) teclado(); else e.click(); } else anda("d"); } if (novo(1)) sai(); if (novo(9)) sai(true); const algo = Object.keys(b).length > 0; ant = b; return algo;
}
export const zera = () => { antes.clear(); for (const p of pads()) antes.set(p.index, p.buttons.map((x) => x.pressed)); ant = {}; pads().forEach((q) => q.buttons.forEach((x, i) => { if (x.pressed) ant[i] = 1; })); };
