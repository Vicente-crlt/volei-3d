// Escolher lados: cada teclado ou controle começa no meio, vai para um dos times e escolhe quem controla.
import * as PAD from "../controle.js"; import { TV } from "../tv.js"; import { JOGOS } from "../career/data/lazer.js";
export const CORES = ["#f7c815", "#39b8ff", "#ff6b57", "#5dd879", "#c48bff", "#ff9a3d", "#ffffff", "#8be0d4"];
const POS = ["Levantador", "Ponteiro 1", "Central 1", "Oposto", "Ponteiro 2", "Central 2", "Líbero"];
const limpo = (t) => String(t ?? "").replace(/[&<>"]/g, "");
// rede: { outros(): aparelhos das outras pessoas da sala, mostra(estado): conta a elas como está, pede(id, f, d): quem não é dono pede a mudança }
export function criarLados({ touch, som, cel, rede = {} }) {
  const el = document.createElement("main"); el.id = "lados"; el.hidden = true; document.body.append(el);
  let o = null, G = [], vai = null, sai = null, ant = {}, erro = "", J = null, eu = -1, esp = null, pre = "";
  const meus = () => [...(TV ? [] : [{ id: "tela", cel: cel?.(), nome: touch ? "Toque na tela" : "Teclado e mouse", dica: touch ? "Use as setas" : "A e D" }]), ...(touch || TV ? [] : [{ id: "kb2", nome: "Teclado, lado direito", dica: "Setas" }]), ...PAD.pads().slice(0, 4).map((p, i) => ({ id: "p" + i, nome: p.tv ? "Controle remoto" : "Controle " + (i + 1), dica: p.tv ? "Setas" : "Direcional" }))], aparelhos = () => [...meus(), ...(rede.outros?.() || [])];
  const quantos = (t) => (J ? (J.roda ? (t ? 0 : 4) : 2) : 7), livre = (t, k, g) => k < quantos(t) && !G.some((x) => x !== g && x.t === t && x.k === k);
  const nome = (t, k) => { const p = o.teams[J?.roda ? k >> 1 : t]?.players[J?.roda ? k & 1 : k]; return p ? `${p.name}${J ? "" : ", " + POS[k].toLowerCase()}` : "Jogador " + (k + 1); };
  const lista = () => { G = aparelhos().map((a) => ({ ...(G.find((g) => g.id === a.id) || { t: null, k: 0 }), ...a })); };
  const lado = (g, d) => {
    if (esp) return rede.pede(g.id, "l", d);
    const de = g.t == null ? 0 : g.t ? 1 : -1, n = Math.max(-1, Math.min(1, de + d)); if (n === de) return; erro = "";
    if (n === 0) g.t = null; else { const t = n > 0 ? 1 : 0; if (G.filter((x) => x !== g && x.t === t).length >= 6) { erro = "Cada time tem no máximo 6 pessoas."; return pinta(); } let k = t === 0 && eu >= 0 && livre(0, eu, g) ? eu : -1; for (const x of J ? [0, 1, 2, 3] : [1, 0, 2, 3, 4, 5, 6]) if (k < 0 && livre(t, x, g)) k = x; if (k < 0) erro = J?.roda ? "Neste jogo é todo mundo na mesma roda, do lado esquerdo." : "Esse lado já está cheio."; else { g.t = t; g.k = k; } }
    som?.(); pinta();
  };
  const pos = (g, d) => { if (esp) return rede.pede(g.id, "p", d); if (g.t == null) return; const n = quantos(g.t); for (let i = 1; i <= n; i++) { const k = (g.k + d * i + n * 9) % n; if (livre(g.t, k, g)) { g.k = k; break; } } som?.(); pinta(); };
  const fecha = () => { el.hidden = true; }, volta = () => { fecha(); sai(); };
  const comeca = () => {
    if (esp) return;
    const P = G.filter((g) => g.t != null); if (!P.length) { erro = "Leve pelo menos um teclado ou controle para um dos times."; return pinta(); }
    const dono = (g) => g.t === 0 && g.k === eu; if (eu >= 0 && !P.some(dono)) { erro = `Alguém precisa controlar ${o.teams[0].players[eu].name}, o atleta da carreira.`; return pinta(); }
    P.sort((a, b) => (eu >= 0 ? dono(b) - dono(a) : 0) || (b.id === "tela") - (a.id === "tela")); fecha(); vai(P.map((g) => ({ dev: g.id, t: g.t, k: g.k, cor: CORES[G.indexOf(g) % 8], cel: g.cel || "", quem: g.quem || "" })));
  };
  const meu = (g) => (esp ? g.id.startsWith(pre) : true);
  const linha = (g, i) => `<div class="ll" data-i="${i}"><button type="button" class="vai" data-f="e${i}" data-a="e" aria-label="${limpo(g.nome)}: para a esquerda"${g.t === 0 || !meu(g) ? " disabled" : ""}></button><div class="lg ${g.t == null ? "m" : g.t ? "d" : "e"}" style="--c:${CORES[i % 8]}"><i>${i + 1}</i><span><b>${limpo(g.nome)}</b><small>${limpo(g.t == null ? g.dica : nome(g.t, g.k))}</small></span>${g.t == null || !meu(g) ? "" : `<button type="button" class="tp" data-f="k${i}" data-a="k">Trocar</button>`}</div><button type="button" class="vai d" data-f="d${i}" data-a="d" aria-label="${limpo(g.nome)}: para a direita"${g.t === 1 || !meu(g) ? " disabled" : ""}></button></div>`;
  function pinta() {
    const f = document.activeElement?.dataset?.f, T = o.teams, cor = (t, c) => (/^#[0-9a-f]{3,8}$/i.test(T[t].kit?.color) ? T[t].kit.color : c); if (!esp) rede.mostra?.({ G: G.map(({ id, nome: n, dica, t, k }) => ({ id: id.includes(":") ? id : "r0:" + id, nome: n, dica, t, k })), T: T.map((x) => ({ name: x.name, kit: { color: x.kit?.color }, players: x.players.map((p) => ({ name: p.name })) })), jogo: o.lazer ? o.jogo : null, erro });
    el.innerHTML = `<div class="lcx"><header><button class="bk" type="button" data-a="volta">Voltar</button><h2>Escolham os lados</h2><p>${J?.roda ? "Neste jogo é todo mundo na mesma roda, do lado esquerdo." : "Cada um leva o seu aparelho para um time e escolhe quem controla. Quem ficar no meio não joga."}</p></header>
<div class="lq"><div class="lt e" style="--c:${cor(0, "#1f6fb2")}"><b>${J?.roda ? "Na roda" : limpo(T[0].name)}</b></div><div class="lm" aria-hidden="true"></div><div class="lt d" style="--c:${cor(1, "#c8322b")}"><b>${J?.roda ? "" : limpo(T[1].name)}</b></div>${G.map(linha).join("")}</div>
<footer><p role="status">${limpo(erro) || rede.aviso?.() || (PAD.pads().length ? "Trocar muda o jogador que você controla." : "Conecte controles por cabo ou Bluetooth e aperte um botão: eles aparecem aqui.")}</p>${esp ? "" : '<button type="button" class="go" data-f="go" data-a="go">Jogar</button>'}</footer></div>`;
    el.querySelector(`[data-f="${f}"]:not([disabled])`)?.focus({ preventScroll: true });
  }
  el.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (!b) return; const g = G[b.closest(".ll")?.dataset.i], a = b.dataset.a; if (a === "volta") volta(); else if (a === "go") comeca(); else if (a === "k") pos(g, 1); else lado(g, a === "e" ? -1 : 1); });
  addEventListener("keydown", (e) => {
    if (el.hidden) return; const t = G.find((g) => g.id === pre + "tela"), s = G.find((g) => g.id === pre + "kb2"), c = e.code; e.stopImmediatePropagation(); if (c === "Escape") return volta();
    if ((c === "Enter" || c === "Space") && !e.target.closest?.("button")) { e.preventDefault(); return comeca(); }
    const A = { KeyA: [t, lado, -1], KeyD: [t, lado, 1], KeyW: [t, pos, -1], KeyS: [t, pos, 1], ArrowLeft: [s, lado, -1], ArrowRight: [s, lado, 1], ArrowUp: [s, pos, -1], ArrowDown: [s, pos, 1] }[c]; if (A?.[0]) { e.preventDefault(); A[1](A[0], A[2]); }
  }, true);
  for (const n of ["gamepadconnected", "gamepaddisconnected"]) addEventListener(n, () => { if (!el.hidden) { if (esp) rede.apresenta?.(); else { lista(); pinta(); } } });
  return {
    get aberto() { return !el.hidden; }, meus, fecha,
    // pedido vindo de outro aparelho da sala
    pedido(id, f, d) { const g = G.find((x) => x.id === id); if (!g || el.hidden) return; d = d < 0 ? -1 : 1; if (f === "l") lado(g, d); else pos(g, d); },
    // em quem não é dono da sala, a tela só repete o que o dono mostra
    espelha(m, meuId, cancela) { esp = m; pre = `r${meuId}:`; o = { teams: m.T }; J = JOGOS[m.jogo] || null; G = m.G; erro = m.erro; sai = cancela; const novo = el.hidden; el.hidden = false; if (novo) ant = {}; pinta(); if (novo) el.querySelector(".bk").focus({ preventScroll: true }); },
    atualiza() { if (!el.hidden && !esp) { lista(); pinta(); } },
    // op: a partida que vai começar; ok(pessoas); cancela()
    abre(op, ok, cancela) {
      esp = null; pre = ""; o = op; vai = ok; sai = cancela; J = op.lazer ? JOGOS[op.jogo] : null; eu = -1; erro = "";
      if (op.aoSair) { eu = op.lazer ? 0 : op.teams[0].players.findIndex((p) => p.id === "eu"); if (eu < 0) eu = Math.max(0, ["setter", "outside", "middle", "opposite", "-", "-", "libero"].indexOf(op.role)); }
      for (const g of G) if (g.t != null && (J || eu >= 0)) g.t = null; lista(); ant = {}; const t = G[0]; if (t && t.t == null) { t.t = 0; t.k = eu >= 0 ? eu : J ? 0 : 1; }
      // carreira com mais gente: cada aparelho já começa no atleta da pessoa. Quem está em outro aparelho vem antes, depois os controles
      if (eu >= 0 && !J) { const V = op.teams.flatMap((x, i) => x.players.map((p, k) => [i, k, p.id])).filter((x) => /^par\d$/.test(x[2])), peso = (g) => (g.id.includes(":") ? 0 : g.id[0] === "p" ? 1 : 2); for (const g of G.slice(1).filter((x) => !/^r[1-9]\d*:kb2$/.test(x.id)).sort((a, b) => peso(a) - peso(b))) { const m = V.findIndex((x) => g.quem && op.donos?.[x[2]] === g.quem), v = V.splice(m < 0 ? V.findIndex((x) => !op.donos?.[x[2]]) : m, m < 0 && !V.some((x) => !op.donos?.[x[2]]) ? 0 : 1)[0]; if (!v) continue; g.t = v[0]; g.k = v[1]; } }
      if (op.porTime) { for (const g of G) g.t = null; for (const g of G) { const s = op.porTime[g.quem || ""], um = !g.quem && G.some((x) => x !== g && !x.quem && x.t != null); if (s == null || um || /:kb2$/.test(g.id) || (g.quem && G.some((x) => x !== g && x.quem === g.quem && x.t != null))) continue; const k = [1, 0, 2, 3, 4, 5, 6].find((x) => livre(s, x, g)); if (k != null) { g.t = s; g.k = k; } } }
      el.hidden = false; pinta(); el.querySelector(".go").focus({ preventScroll: true });
    },
    quadro() {
      PAD.pads().slice(0, 4).forEach((p, i) => {
        const b = (n) => !!p.buttons[n]?.pressed, x = p.axes[0], y = p.axes[1], n = [x < -0.55 || b(14), x > 0.55 || b(15), y < -0.55 || b(12), y > 0.55 || b(13), b(0) || b(9), b(1)], a = ant[i] || n.map(() => true); ant[i] = n;
        const g = G.find((z) => z.id === pre + "p" + i), novo = (k) => n[k] && !a[k]; if (!g || el.hidden) return; if (novo(0)) lado(g, -1); if (novo(1)) lado(g, 1); if (novo(2)) pos(g, -1); if (novo(3)) pos(g, 1); if (novo(4)) comeca(); else if (novo(5)) volta();
      });
    },
  };
}
