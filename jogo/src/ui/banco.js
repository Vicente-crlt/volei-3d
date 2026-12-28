// O banco na tela: a roda com o técnico no pedido de tempo, a troca na linha lateral, o atendimento de quem se machucou e a prancheta. As regras ficam em ../banco.js.
import { PLANOS, SEM_LIB, LADO, FUNDO_B, DESCANSO } from "../banco.js"; import { FORMATIONS } from "../match.js";
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), FUNC = { setter: "Levantador", outside: "Ponteiro", middle: "Central", opposite: "Oposto", libero: "Líbero" };
const COMO = { "5x1": "Um levantador. Oposto forte na saída.", "6x2": "Dois levantadores, e sempre três atacantes na rede.", "4x2": "Dois levantadores. Levanta quem está na frente.", "4x2s": "Dois levantadores, levantando pela direita.", "6x6": "Todos jogam em tudo. Sem líbero.", "3x3": "Três levantadores e três atacantes. Sem líbero.", "6x0": "Levanta quem passa pela posição. Sem líbero." };
export function criaBanco({ THREE, s, Avatar, elenco, $, som, manda, eu, podeAbrir, aoAbrir, aoFechar, botao, nomeForma = (f) => FORMATIONS[f] }) {
  let M = null, tec = [], extra = [], assentos = null, aberta = false, sozinha = false, sel = null, marca = "", bT = 0;
  const esc = (t) => String(t).replace(/[<&>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  // ---------------------------------------------------------------- cena: dois bancos, os técnicos e quem entra na quadra a pé
  const solta = (a) => { s.remove(a.root); a.mesh.material.forEach((m) => m.dispose()); a.mesh.skeleton.dispose(); };
  function fazBancos() {
    const g = new THREE.Group(), ferro = new THREE.MeshLambertMaterial({ color: "#c9d1d8" }), pau = new THREE.MeshLambertMaterial({ color: "#c98046" }), agua = new THREE.MeshLambertMaterial({ color: "#2f86d0" }), pano = new THREE.MeshLambertMaterial({ color: "#f3f5f7" }), C = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; g.add(b); };
    for (const z of [1, -1]) { C(0.42, 0.06, 3.6, 9.15, 0.45, z * 6.6, pau); for (const k of [-1.6, 0, 1.6]) C(0.36, 0.44, 0.06, 9.15, 0.22, z * 6.6 + k, ferro); for (let i = 0; i < 4; i++) C(0.075, 0.22, 0.075, 9.2, 0.59, z * (5.2 + i * 0.16), agua); C(0.3, 0.05, 0.42, 9.12, 0.505, z * 7.7, pano); }
    s.add(g); return g;
  }
  const roupa = (cor, resto) => new Avatar(elenco(), { color: cor, accent: "#15202e", text: cor, shorts: "#15202e", pad: "#15202e", sock: "#15202e", shoe: "#15181d", sole: "#0d0f12", calca: true, escudo: "nenhum", number: "", name: "", role: "outside", ...resto });
  function poe(a, x, z, y = 0) { a.root.position.set(x, 0, z); a.root.rotation.y = y; s.add(a.root); }
  const maleta = () => { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.16), new THREE.MeshLambertMaterial({ color: "#c8322b" })), c = new THREE.MeshBasicMaterial({ color: "#fff" }); g.add(b); for (const [w, h] of [[0.13, 0.04], [0.04, 0.13]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.165), c); g.add(m); } return g; };
  function limpa() { tec.forEach((t) => solta(t.a)); extra.forEach((e) => { solta(e.a); if (e.mala) s.remove(e.mala); }); tec = []; extra = []; if (assentos) assentos.visible = false; fecha(true); faixa(null); document.body.classList.remove("parada"); M = null; }
  function monta(m, cores = []) {
    limpa(); if (!m) return; M = m; assentos ||= fazBancos(); assentos.visible = true; const L = [{ skin: "#c58c63", hair: "#5d5a57", hairStyle: "side", build: { h: 0.96, w: 1.06 } }, { skin: "#7d4d32", hair: "#17120f", hairStyle: "bald", build: { h: 0.98, w: 1.05 } }];
    tec = m.teams.map((T, i) => { const a = roupa(cores[i] || "#e9edf1", L[i]); a.play("stand", { fade: 0, at: i }); poe(a, 8.2, T.s * 3.4, Math.PI / 2); return { a, T, x: 8.2, z: T.s * 3.4 }; });
  }
  // leva um boneco até um ponto, andando ou correndo, e o vira para onde se pede
  function leva(o, x, z, v, dt, olha) {
    const r = o.a.root, dx = x - r.position.x, dz = z - r.position.z, d = Math.hypot(dx, dz); if (d > 0.06) { const k = Math.min(1, (v * dt) / d); r.position.x += dx * k; r.position.z += dz * k; } const quer = d > 0.12 ? Math.atan2(-dx, -dz) : olha ? Math.atan2(-(olha[0] - r.position.x), -(olha[1] - r.position.z)) : r.rotation.y;
    r.rotation.y += Math.atan2(Math.sin(quer - r.rotation.y), Math.cos(quer - r.rotation.y)) * (1 - Math.exp(-dt * 9)); const c = d > 0.12 ? (v > 2.6 ? "run" : "walk") : o.pose || "stand"; if (o.c !== c) { o.c = c; o.a.play(c); } return d;
  }
  const passo = (o, dt) => { if (o.at != null && o.c === o.pose) { o.a.time = o.at * o.a.clip.duration; o.a.apply(dt); } else { o.a.time = (o.a.time + dt) % o.a.clip.duration; o.a.apply(dt); } };
  // o boneco antigo de quem foi trocado: sai andando em vez de sumir
  function sai(a, p) { const P = M?.pausa; if (!M) return solta(a); if (P?.tipo === "lesao" || !a.root.visible) return solta(a); a.p = null; extra.push({ a, tipo: "sai", z: p.T.s * 1.6, t: 0, vaga: extra.filter((e) => e.tipo === "sai").length, s: p.T.s }); }
  // ---------------------------------------------------------------- a faixa de baixo e a prancheta
  const ui = document.createElement("div"); ui.id = "bnc"; ui.innerHTML = `<div class="bfx" hidden></div><section class="bpr" hidden aria-label="Prancheta do time"></section>`; $("hud").append(ui); const [fx, pr] = ui.children;
  function faixa(html) { fx.hidden = !html; if (html) fx.innerHTML = html; }
  const minha = () => { const p = eu(); return p && M?.temMando?.(p.T) ? p.T : null; };
  const placa = (n, c = "") => `<i class="bnn ${c}">${n}</i>`;
  function evento(k, d) {
    if (!M) return;
    if (k === "pausa" && d.fase === "abre") {
      document.body.classList.add("parada"); const T = d.T;
      if (d.tipo === "tempo") { som("tempo"); const m = minha(); faixa(`<b>Tempo de ${esc(T.name)}</b><span class="bts"></span>${m ? `<button type="button" data-o="volta">Voltar ao jogo<kbd>${botao("volta")}</kbd></button>` : ""}`); if (m === T) sozinha = true; }
      if (d.tipo === "troca") faixa(`<b>${d.L.length > 1 ? "Trocas" : "Troca"} de ${esc(T.name)}</b><span class="btr">${d.L.map((y) => `<span>${placa(y.entra.num, "e")}${esc(y.entra.name)} no lugar de ${placa(y.fora.num, "s")}${esc(y.fora.name)}${y.improv ? ", improvisado" : ""}</span>`).join("")}</span>`);
      if (d.tipo === "lesao") { som("lesao"); faixa(`<b>${esc(d.quem)} se machucou</b><span>${d.repete ? "O juiz parou o rali, que vai ser repetido." : "O jogo espera o atendimento."} ${d.q ? `Entra ${d.q.num} ${esc(d.q.name)}.` : ""}</span>`); const a = roupa("#ffffff", { accent: "#c8322b", text: "#c8322b", skin: "#e0b08c", hair: "#6b4128", hairStyle: "bun", build: { h: 0.93, w: 0.95 } }); a.play("run", { fade: 0 }); poe(a, 8.4, T.s * 4.4, Math.PI / 2); const m = maleta(); s.add(m); extra.push({ a, tipo: "fisio", mala: m, pose: "dive", at: 0.7, t: 0, c: "run" }); }
    }
    if (k === "pausa" && d.fase === "fecha") { document.body.classList.remove("parada"); faixa(null); if (sozinha || aberta) fecha(); sozinha = false; extra = extra.filter((e) => (e.tipo === "sai" && e.t < 1 ? true : (solta(e.a), e.mala && s.remove(e.mala), false))); }
    if (k === "ordem" && d.T === minha()) { recado = d; if (aberta) desenha(true); }
    if (["troca", "point", "tempo", "set"].includes(k) && aberta) desenha(true); if (k === "over") { fecha(true); faixa(null); document.body.classList.remove("parada"); }
  }
  let recado = null;
  const pode = (T, p, q) => { const e = M.state; M.state = "dead"; const r = M.podeTrocar(T, p, q); M.state = e; return r; };
  const folego = (p) => `<u class="${p.gas < 0.4 ? "b" : ""}"><s style="width:${Math.round(p.gas * 100)}%"></s></u>`;
  function ima(p, T) {
    const t = T.trocar.find((x) => x[0] === p), v = T.vira && T.vira.includes(p.k), me = p === eu(); return `<button type="button" class="bim ${sel === p.k ? "on" : ""} ${t ? "bsai" : ""} ${p.base === "libero" ? "blib" : ""}" data-p="${p.k}" ${p.base === "libero" ? "disabled" : ""} aria-pressed="${sel === p.k}">${placa(p.num)}<b>${esc(p.name)}</b><em>${t ? `Sai para ${esc(t[1].name)}` : v ? "Inverte no próximo set" : FUNC[p.base] + (p.nat !== p.base ? " improvisado" : "") + (me ? ", você" : "")}</em>${folego(p)}</button>`;
  }
  function desenha(forca = false) {
    const T = minha(); if (!T) return fecha(true); const c = M.court(T), P = M.pausa, lib = T.players.find((p) => p.base === "libero"), x = sel == null ? null : T.players[sel], id = [T.subs, T.tempos, T.form, T.proxForma, JSON.stringify(T.plano), T.trocar.map((t) => t[0].k), T.vira, sel, T.players.map((p) => p.num), P?.tipo].join(); if (!forca && id === marca) return; marca = id;
    const foco = document.activeElement?.closest?.(".bpr") ? document.activeElement.dataset : null, tecnico = M.o.ouve != null, forma = T.proxForma || T.form, meuLib = eu()?.base === "libero";
    const ajuda = recado ? recado.txt + "." : x ? `${x.name} selecionado. Escolha quem entra${M.o.sets > 1 ? ", ou toque em outro da quadra para inverter os dois no próximo set" : ""}.` : tecnico ? "Você sugere e o técnico decide. Ele ouve mais quem tem a confiança dele." : "Escolha alguém da quadra para trocar.";
    pr.innerHTML = `<header><div><h2>${P?.tipo === "tempo" ? "Tempo" : "Prancheta"}</h2><p>${esc(M.teams[0].name)} ${M.teams[0].score} x ${M.teams[1].score} ${esc(M.teams[1].name)}</p></div><span class="brl"></span><button type="button" class="bvl" data-o="volta">Voltar ao jogo</button></header>
<div class="bcp"><div class="bqd"><div class="bre"></div>${[4, 3, 2, 5, 6, 1].map((n) => ima(c[n - 1], T)).join("")}</div>
<div class="bbk"><h3>Banco <small>${T.subs === 1 ? "1 troca" : T.subs + " trocas"} neste set</small></h3><div>${[...T.banco].sort((a, b) => (x ? (b.nat === x.base) - (a.nat === x.base) : 0)).map((q) => { const ja = T.trocar.some((t) => t[1] === q), o = M.baixa(T, q.id) ? "Machucado" : ja ? "Vai entrar" : q.nat === "libero" ? "Líbero reserva" : FUNC[q.nat] || ""; const ok = x && !ja && pode(T, x, q); return `<button type="button" class="bim" data-q="${esc(q.id)}" ${ok ? "" : "disabled"}>${placa(q.num)}<b>${esc(q.name)}</b><em>${ok && q.nat !== x.base ? `${o}. Entra improvisado` : o}</em>${folego(q)}</button>`; }).join("")}</div>${lib && !c.includes(lib) ? `<p>Líbero ${lib.num} ${esc(lib.name)} espera a vez de voltar.</p>` : ""}</div></div>
<div class="bop"><p class="baj ${recado ? (recado.ok ? "sim" : "nao") : ""}" role="status">${esc(ajuda)}</p>
<fieldset><legend>Formação</legend><p>${COMO[forma] || ""}${T.proxForma ? " Vale a partir do próximo rali." : ""}</p><div>${Object.keys(FORMATIONS).map((f) => `<button type="button" data-f="${f}" class="${f === forma ? "on" : ""}" aria-pressed="${f === forma}" ${meuLib && SEM_LIB.includes(f) ? "disabled" : ""}>${esc(nomeForma(f))}</button>`).join("")}</div></fieldset>
${Object.entries(PLANOS).map(([k, [n, L]]) => `<fieldset><legend>${n}</legend><p>${L.find((l) => l[0] === T.plano[k])[2]}</p><div>${L.map(([v, t]) => `<button type="button" data-k="${k}" data-v="${v}" class="${T.plano[k] === v ? "on" : ""}" aria-pressed="${T.plano[k] === v}">${t}</button>`).join("")}</div></fieldset>`).join("")}
${P?.tipo === "tempo" ? "" : `<button type="button" class="btp" data-o="tempo" ${T.tempos && !T.fila.some((f) => f[0] === "tempo") ? "" : "disabled"}>${T.fila.some((f) => f[0] === "tempo") ? "Tempo pedido" : T.tempos ? `${tecnico ? "Sugerir" : "Pedir"} tempo <small>${T.tempos === 1 ? "resta 1" : "restam " + T.tempos}</small>` : "Sem tempos neste set"}</button>`}</div>`;
    if (foco) { const k = Object.keys(foco)[0], e = k && [...pr.querySelectorAll(`[data-${k}]`)].find((b) => Object.keys(foco).every((j) => b.dataset[j] === foco[j])); if (e && !e.disabled) e.focus({ preventScroll: true }); else pr.querySelector("[data-q]:not([disabled]),.bvl")?.focus({ preventScroll: true }); }
  }
  ui.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b || b.disabled) return; const D = b.dataset, T = minha(); recado = null;
    if (D.o === "volta") { if (M.pausa?.tipo === "tempo") manda(["volta"]); if (aberta) fecha(); return; } if (!T) return; if (D.o === "tempo") { manda(["tempo"]); if (M.o.ouve == null) fecha(); else desenha(true); return; }
    if (D.p != null) { const k = +D.p, t = T.trocar.find((x) => x[0].k === k); if (t) { manda(["desfaz", k]); sel = null; } else if (sel == null || sel === k || !(M.o.sets > 1)) sel = sel === k ? null : k; else { manda(["inverte", sel, k]); sel = null; } }
    if (D.q) { manda(["troca", sel, D.q]); sel = null; } if (D.f) manda(["forma", D.f]); if (D.k) manda(["plano", D.k, D.v]); desenha(true);
  });
  function abre() { if (aberta || !podeAbrir() || !minha()) return false; aberta = true; sel = recado = null; pr.hidden = false; document.body.classList.add("pranchando"); aoAbrir(!M.pausa); desenha(true); pr.scrollTop = 0; pr.querySelector(".bim:not([disabled])")?.focus({ preventScroll: true }); return true; }
  function fecha(mudo) { if (!aberta) return; aberta = false; sozinha = false; pr.hidden = true; document.body.classList.remove("pranchando"); if (!mudo) aoFechar(); }
  // ---------------------------------------------------------------- a cada quadro: devolve a câmera quando há o que mostrar
  function quadro(dt, avs) {
    if (!M) return null; const P = M.pausa; if (P?.tipo === "tempo" && sozinha && !aberta && P.t > 1.5 && P.dura - P.t > 1) { sozinha = false; abre(); }
    for (const o of tec) { const s0 = o.T.s, huddle = P?.tipo === "tempo"; o.pose = "stand"; leva(o, huddle ? LADO + 1.35 : 8.2, huddle ? s0 * FUNDO_B : s0 * 3.4, 1.8, dt, huddle ? [LADO - 1, s0 * FUNDO_B] : [0, s0 * 1.5]); passo(o, dt); }
    extra = extra.filter((o) => {
      o.t += dt; const r = o.a.root.position;
      if (o.tipo === "sai") { const x1 = 5.3, z1 = o.s * (1.1 + o.vaga * 0.7); if (!o.foi && leva(o, x1, z1, 3.4, dt) < 0.3) o.foi = true; if (o.foi) leva(o, 8.9, o.s * 6, 2.4, dt); passo(o, dt); if (o.t > 3.6 || (o.foi && r.x > 8.6)) { solta(o.a); return false; } }
      if (o.tipo === "fisio") { const q = P?.p; if (P?.tipo === "lesao" && q) { const v = P.t < 5 ? 4.6 : 1.6, lado = q.x > r.x ? -1 : 1; if (q.caido) o.pose = "dive"; else o.pose = "stand"; leva(o, q.x + 0.62 * (lado || 1), q.z + 0.12, v, dt, [q.x, q.z]); } passo(o, dt); const m = o.mala; if (o.c === "dive") m.position.set(r.x + 0.1, 0.12, r.z + 0.5); else m.position.set(r.x + Math.cos(o.a.root.rotation.y) * 0.3, 0.62, r.z - Math.sin(o.a.root.rotation.y) * 0.3); m.rotation.y = o.a.root.rotation.y + Math.PI / 2; }
      return true;
    });
    void avs; if (!P) return null; const e = fx.querySelector(".bts"), n = Math.ceil(P.dura - P.t), rl = pr.querySelector(".brl"); if (e && e.textContent !== `${n} s`) e.textContent = `${n} s`; if (rl && aberta) { const t = P.tipo === "tempo" ? `${n} s` : ""; if (rl.textContent !== t) rl.textContent = t; pr.style.setProperty("--resta", clamp(1 - P.t / DESCANSO, 0, 1)); }
    if (P.tipo === "tempo") { const k = P.T.s, larga = innerWidth / innerHeight > 1.2, q = aberta && larga ? 1.7 : 0; return [LADO - 3.6, 2.5, k * (FUNDO_B - 2.6), LADO + 0.6, 1.05, k * FUNDO_B + 0, q]; }
    if (P.tipo === "troca") { const k = P.T.s; return [1.6, 2.6, k * 7.4, 5.2, 0.9, k * 1.6, 0]; }
    if (P.p) { const p = P.p, k = p.T.s; return [p.x - 2.6, 1.9, p.z + k * 3.6, p.x + 0.2, 0.6, p.z, 0]; } return null;
  }
  const anda = () => { const n = performance.now(); if (aberta && n - bT > 300) { bT = n; desenha(); } };
  return { monta, limpa, evento, quadro, abre, fecha, sai, anda, minha, get aberta() { return aberta; }, el: pr };
}
