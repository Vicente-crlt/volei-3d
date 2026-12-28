// Carreiras inteiras, dos 14 anos até parar: node tools/check_legado.mjs. Três processos ao mesmo tempo. [perfil semente segundos] roda uma parte só
import assert from "assert/strict"; import { spawn } from "child_process"; import { fileURLToPath } from "url"; import { comeca, ano, escolheClube, assinaAdulto } from "./sim_career.mjs"; import * as T from "../src/career/season.js"; import * as L from "../src/career/legacy.js"; import * as H from "../src/career/story.js"; import { valida } from "../src/career/state.js"; import { geral } from "../src/career/attributes.js";
const eu = fileURLToPath(import.meta.url), [perfil, sem, seg] = process.argv.slice(2); export const elenco = (t) => [...t.players, ...(t.banco || [])];
export function contaCenas(c, R, viu) { while (c.historia.cena !== "CENTRAL") { const x = H.CENAS[c.historia.cena], Q = H.linhas(x, c); assert(Q.length); for (const l of Q) assert(!/[{}]|undefined|NaN/.test(l.t), x.id + ": " + l.t); viu[x.id] = 1; H.segue(c, x.choices ? R.int(0, x.choices.length - 1) : 0); } }
export const segue = (c) => T.podeSeguir(c) || T.temJanela(c);
export function proximo(c, R, p) { if (T.janelaAdulta(c)) assinaAdulto(c, R, {}, p); else if (T.temJanela(c)) escolheClube(c, R, {}); else T.viraAno(c); }
// joga até a idade pedida (fim da temporada em que ela chega)
export function ate(s, idade, p = "bom", o = {}) { const { c, R } = comeca(s, o), viu = { cenas: {} }; for (;;) { ano(c, R, p, viu); if (c.atleta.idade >= idade || !segue(c)) return { c, R, viu }; proximo(c, R, p); } }
if (process.argv[1] === eu) {
  if (!perfil) { let ruim = 0; await Promise.all([["bom", 11], ["misto", 40], ["preguica", 70]].map((a) => new Promise((f) => spawn(process.execPath, [eu, ...a, 45], { stdio: "inherit" }).on("close", (k) => { ruim ||= k; f(); })))); process.exit(ruim); }
  const t0 = Date.now(), cenas = {}, out = []; let n = 0, novos = 0, velho = 0;
  for (let s = +sem; Date.now() - t0 < seg * 1000 && n < 40; s++, n++) {
    const { c, R } = comeca(s, perfil === "bom" ? { nota: 7.5 } : {}), viu = { cenas: {} }; let kb = 0, pr = {}, antes = null;
    for (let y = 0; ; y++) {
      assert(y < 30, "carreira sem fim"); const r = ano(c, R, perfil, viu); kb = Math.max(kb, JSON.stringify(c).length / 1024); for (const p of r.premios || []) if (p.eu) pr[p.k] = (pr[p.k] || 0) + 1;
      if (r.premios) { assert(r.premios.length >= 7, "prêmios: " + r.premios.length); assert(r.premios.every((p) => p.nome && p.time)); }
      const todos = [c.time, ...Object.values(c.times)], N = todos.filter((t) => elenco(t).some((p) => p.id === "novato")); assert(N.length <= 1, "novato repetido"); if (c.atleta.idade >= 34 && c.fase === "profissional") { assert(L.novatoAqui(c), `sem novato aos ${c.atleta.idade}, ${s}, ${N[0]?.name}, ${c.time.players.map((p) => p.id)} | ${c.time.banco.map((p) => p.id)} | ${c.emprestimo}`); novos++; } for (const t of todos) { const E = elenco(t); assert.equal(new Set(E.map((p) => p.number)).size, E.length, t.name + " número"); assert.equal(new Set(E.map((p) => p.name)).size, E.length, t.name + " nome"); }
      antes = c.atleta.idade; if (!segue(c) || (c.atleta.idade >= 33 && R.chance(perfil === "bom" ? 0.08 : 0.25))) break; if (c.historia.marcas.includes("ultimo_ano")) { if (R.chance(0.7)) break; L.maisUmAno(c); assert(!c.historia.marcas.includes("ultimo_ano")); }
      proximo(c, R, perfil); for (const t of [c.time, ...Object.values(c.times)]) for (const p of elenco(t)) if (c.fase === "profissional") { velho = Math.max(velho, p.idade); assert(p.idade < 44, `${p.name} ${p.idade}`); }; { const X = (c.ano.trocas || []).filter((t) => t.time === c.time.name); if (c.fase === "profissional" && c.pro.inicio !== c.temporada) assert(X.length <= 2, "trocas demais"); }
    }
    const g = L.aposenta(c); assert.deepEqual(valida(c), []); contaCenas(c, R, viu.cenas); assert(!segue(c), "ainda segue"); const j = L.jogoDespedida(c); assert(j.teams.every((t) => t.players.length === 7 && t.players.every((p) => p?.attrs) && new Set(t.players.map((p) => p.number)).size === 7), "despedida"); assert(j.teams[0].players.some((p) => p.id === "eu")); L.anotaDespedida(c, 7.1, [15, 12]); assert.deepEqual(valida(c), []);
    Object.assign(cenas, viu.cenas); const u = L.numeros(c); out.push(`${s} ${c.atleta.role} parou aos ${antes}, ${u.anos} anos, ${u.jogos} jogos, ${u.pts} pts, ${u.titulos} títulos, nota ${u.nota}, geral ${u.geral}→${geral(c.atleta.attrs, c.atleta.role)}, prêmios ${JSON.stringify(pr)}, legado ${g.pontos} (${g.lugar}º, ${L.nivelLegado(g.pontos)}), save ${kb.toFixed(0)} KB`);
  }
  console.log(`== ${perfil}: ${n} carreiras em ${((Date.now() - t0) / 1000).toFixed(0)} s, ${novos} anos com o Juca no time, atleta mais velho ${velho}\n${out.join("\n")}\n${Object.keys(cenas).length} cenas vistas. Arco 8 não visto: ${Object.keys(H.CENAS).filter((k) => /^(l8|el)_/.test(k) && !cenas[k]).join(" ") || "nada"}`);
}
