// Carreira de técnico: anos inteiros simulados com decisões ao acaso, conferindo elencos, tabelas, verba e contratos. Uso: node tools/check_tecnico.mjs [semente] [anos]
import * as T from "../src/tecnico.js"; import { Rng } from "../src/career/rng.js";
const sem = process.argv[2] || "1", ANOS = +(process.argv[3] || 6); let n = 0, ruim = 0; const ok = (x, t) => { n++; if (!x && ruim++ < 12) console.log("FALHA", t); };
const resumo = [];
for (const ini of Object.keys(T.INICIOS)) {
  const r = new Rng(sem + ini); let t = T.novo({ nome: "Teste", inicio: ini, semente: sem + ini }), dem = 0, sub = 0, cai = 0, lug = [], fala = 0, comp = 0, jov = 0; ok(T.valido(t), "novo válido"); ok(t.propostas.length === 3, "3 propostas");
  while (t.ano <= ANOS) {
    if (t.fase === "demitido") { dem++; T.esperaAno(t); ok(t.fase === "proposta" && t.clube === null, "sem clube"); continue; }
    if (t.fase !== "ano") { ok(t.propostas.length > 0, "há proposta"); for (const o of t.propostas) ok(o.verba > 0 && o.salario > 0 && T.METAS[o.meta], "proposta completa"); T.assina(t, r.int(0, t.propostas.length - 1)); ok(t.comps.length === 4 && t.comps[3].times.includes(t.clube), "copa com o meu time"); continue; }
    t.treino = r.pick(Object.keys(T.TREINOS)); if (t.cansaco > 60) t.treino = "folga";
    if (T.janela(t) && r.chance(0.5)) { const M = T.meu(t), x = r.pick(T.todos(M)), role = T.VAGAS[M.players.indexOf(x)] || T.PAPEIS[M.banco.indexOf(x)], L = T.mercado(t, role), v0 = t.verba; if (L.length) { const o = r.pick(L); try { const c = T.contrata(t, o.id, x.id); comp++; ok(t.verba === v0 - c && t.verba >= 0, "verba"); } catch (e) { ok(/verba|Limite/.test(e.message), e.message); ok(t.verba === v0, "verba intacta"); } } }
    if (t.jovens.length && r.chance(0.1)) { const J = t.jovens[0], M = T.meu(t), x = M.banco[T.PAPEIS.indexOf(J.role)]; T.promove(t, 0, x.id); jov++; ok(M.banco.includes(J.p), "jovem no banco"); }
    if (r.chance(0.2)) T.trocaTitular(t, 0, 0);
    const j = T.jogoMeu(t); if (j) { T.simulaMeu(t); ok(!!j.r, "jogo feito"); let e = null; try { T.registra(t, j, [[25, 1]]); } catch (x) { e = x; } ok(e, "não registra duas vezes"); if (T.pergunta(t)) { fala++; ok(T.pergunta(t).ops.length === 3, "3 respostas"); T.responde(t, r.int(0, 2)); } } else ok(T.jogoMeu(t) === null, "folga");
    const s0 = T.serie(t), a = T.avanca(t); if (t.fase === "fimdeano") { const b = t.balanco; lug.push(s0 + b.lugar); if (b.sobe) sub++; if (b.cai) cai++; ok(b.lugar >= 1 && b.lugar <= 12, "lugar"); ok(t.comps.every((c) => c.campeao), "tudo com campeão"); ok(["A", "B", "C"].every((s) => t.series[s].length === 12) && new Set(Object.values(t.series).flat()).size === 36, "séries completas"); } void a;
    for (const X of Object.values(t.times)) { const L = T.todos(X); ok(L.length === 12 && new Set(L.map((p) => p.id)).size === 12, "12 atletas"); ok(new Set(L.map((p) => p.number)).size === 12, "números " + X.id); }
    ok(t.conf >= 0 && t.conf <= 100 && t.rep >= 5 && t.rep <= 99 && Math.abs(t.moral) <= 0.6, "limites"); t = JSON.parse(JSON.stringify(t)); ok(T.valido(t), "salva e volta");
  }
  const nv = ["A", "B", "C"].map((s) => (t.series[s].reduce((q, id) => q + T.nivelDoTime(t.times[id]), 0) / 12).toFixed(1)); resumo.push(`${ini}: ${lug.join(" ")}, demitido ${dem}, subiu ${sub}, caiu ${cai}, ${t.titulos.length} títulos, rep ${t.rep.toFixed(0)}, ${comp} compras, ${jov} da base, ${fala} entrevistas, níveis A/B/C ${nv.join("/")}, save ${(JSON.stringify(t).length / 1024).toFixed(0)} KB`);
}
console.log(resumo.join("\n")); console.log(ruim ? `${ruim} FALHAS em ${n}` : `tudo certo: ${n} conferências`); process.exit(ruim ? 1 : 0);
