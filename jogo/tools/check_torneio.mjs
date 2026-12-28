// Copa, liga e torneio com grupos: muitas sementes, com uma ou várias pessoas, até sair o campeão.
import * as T from "../src/torneio.js"; import { Rng } from "../src/career/rng.js";
let n = 0; const ok = (c, t) => { if (!c) { console.log("FALHA", t); process.exit(1); } n++; };
const casos = [["copa", 8], ["copa", 16], ["liga", 6], ["liga", 8], ["liga", 10], ["liga", 6, true], ["grupos", 8]]; let vit = 0, tot = 0, cruza = 0;
for (const [tipo, tam, volta] of casos) for (const k of [1, 2, 3, 5]) for (let s = 0; s < 12; s++) {
  const R = new Rng(`${tipo}${tam}${k}${s}`), gente = R.shuffle(T.CLUBES).slice(0, k).map((c, i) => ({ id: c.id, quem: [i ? "P" + i : ""] })), op = { tipo, tam, volta, gente, semente: "s" + s, nivel: [-9, 0, 8][s % 3], len: s % 2 ? "25x3" : "15x1" }, t = T.novo(op);
  ok(t.ids.length === tam && new Set(t.ids).size === tam && T.valido(t), "montagem"); ok(JSON.stringify(T.novo(op)) === JSON.stringify(t), "mesma semente, mesmo torneio");
  let v = 0, jogos = 0; while (!t.campeao) { ok(v++ < 400, "não acaba " + tipo); const j = T.proximo(t); if (!j) { T.avanca(t, s % 2 === 0); continue; } jogos++; ok(j.a !== j.b && T.vivo(t, j.a) && T.vivo(t, j.b), "times do jogo"); if (T.eGente(t, j.a) && T.eGente(t, j.b)) cruza++;
    const troca = R.chance(0.5), eu = R.chance(0.6), S = eu ? [[15, 9]] : [[12, 15]]; if (R.chance(0.3)) T.simulaJogo(t, j); else { T.registra(t, j, S, troca); ok(T.vence(j) === (eu !== troca ? j.a : j.b), "quem venceu"); }
    ok(T.valido(JSON.parse(JSON.stringify(t))), "guardar e abrir"); }
  const todos = t.comps.flatMap((c) => c.jogos); ok(todos.every((j) => j.r && j.r.a !== j.r.b), "todo jogo tem vencedor"); ok(new Set(todos.map((j) => j.id)).size === todos.length, "jogos repetidos");
  const quer = tipo === "copa" ? tam - 1 : tipo === "liga" ? (tam * (tam - 1)) / 2 * (volta ? 2 : 1) : 15; ok(todos.length === quer, `${tipo} ${tam}: ${todos.length} jogos, eram ${quer}`);
  for (let d = 0; d <= t.dia; d++) { const L = T.jogosDoDia(t, d).flatMap((j) => [j.a, j.b]); ok(new Set(L).size === L.length, "time com dois jogos no dia"); }
  if (tipo === "liga") { ok(jogos >= (tam - 1) * (volta ? 2 : 1), "a pessoa joga todas as rodadas"); ok(T.tabela(t.comps[0])[0].id === t.campeao, "campeão é o líder"); } if (tipo === "grupos") { const m = T.mata(t); for (const c of t.comps.slice(0, 2)) ok(T.tabela(c).slice(0, 2).every((x) => m.times.includes(x.id)), "classificados"); }
  ok(JSON.stringify(T.resumo(t)).length < 30000, "resumo pequeno"); tot++; if (T.eGente(t, t.campeao)) vit++;
}
ok(cruza > 50, "times de pessoas se enfrentam"); for (const x of [null, {}, { v: 1, tipo: "copa" }, { v: 1, tipo: "x", ids: [] }]) ok(!T.valido(x), "arquivo ruim recusado");
let erro = 0; for (const g of [[], [{ id: "nada", quem: [] }], [{ id: "cais", quem: [] }, { id: "cais", quem: [] }]]) try { T.novo({ tipo: "copa", tam: 8, gente: g, semente: 1 }); } catch { erro++; } ok(erro === 3, "escolha ruim recusada");
console.log(`${n} verificações passaram em ${tot} campeonatos, ${cruza} jogos entre pessoas`);
