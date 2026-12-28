import fs from "fs"; import { f32, HEAD } from "./f32.mjs"; import { junta } from "./cenas.mjs"; const G = new URL("../../jogo/", import.meta.url), D = new URL("../disc/", import.meta.url);
const RND = `let rs = 12345; export const seedf = (n) => { rs = (n | 0) || 1; }; export const randf = () => { rs ^= rs << 13; rs ^= rs >>> 17; rs ^= rs << 5; return (rs & 0xffffff) / 16777216; };\n`;
fs.writeFileSync(new URL("match.js", D), HEAD + f32(RND + fs.readFileSync(new URL("src/match.js", G), "utf8").replace("./career/attributes.js", "./atrib.js")));
fs.writeFileSync(new URL("atrib.js", D), HEAD + f32(fs.readFileSync(new URL("src/career/attributes.js", G), "utf8")));   // nomes curtos: o disco só aceita 8 letras
// praia: a tabela de golpes vai como arquivo de dados (lista grande escrita no código corrompe a memória)
// atalhos de velocidade que só o PS2 precisa: a mesma conta, sem repetir
let LZ = fs.readFileSync(new URL("src/lazer.js", G), "utf8"); const troca = (a, b) => { if (LZ.split(a).length !== 2) throw new Error("mudou no jogo de PC: " + a); LZ = LZ.replace(a, () => b); };
troca("./career/data/lazer.js", "./lazdat.js");
troca("u += 0.006;", "u += prev[1] > this.net + 0.9 || (prev[1] > 0.95 && Math.abs(prev[2]) > (M ? 2.45 : 0.95)) ? 0.03 : 0.006;");   // passo largo só longe do chão, da rede e da mesa
troca("  lista(p, onde, tudo = false) {", `  lista(p, onde, tudo = false) { const id = onde + this.pedido + "," + this.sel + (tudo ? "t" : ""), C = p.lis || (p.lis = {}); return C[id] || (C[id] = this.lista0(p, onde, tudo)); }
  amostra(S, a, b) { const C = S.am || (S.am = []); for (const c of C) if (c.a === a && c.b === b) return c.L; const L = []; for (let t = a; t < b; t += 0.02) L.push(this.em(t, S)); C.unshift({ a, b, L }); if (C.length > 3) C.pop(); return L; }
  lista0(p, onde, tudo) {`);
troca("    for (const [k, tec] of this.lista(p, onde)) {", "    const ini = Math.max(t0, this.t) + 0.04, AM = this.amostra(S, ini, t2);\n    for (const [k, tec] of this.lista(p, onde)) {");
troca("for (let t = Math.max(t0, this.t) + 0.04; t < t2; t += 0.02) { const q = this.em(t, S);", "for (let t = ini, i = 0; t < t2; t += 0.02) { const q = AM[i++];");
fs.writeFileSync(new URL("lazer.js", D), HEAD + f32('import { randf } from "./match.js";\n' + LZ)); if (process.env.LAZER_PC) fs.writeFileSync(process.env.LAZER_PC, LZ);
fs.writeFileSync(new URL("treino.js", D), HEAD + f32(fs.readFileSync(new URL("src/treino.js", G), "utf8")));
const Z = await import(new URL("src/career/data/lazer.js", G)); fs.writeFileSync(new URL("lazdat.jsn", D), JSON.stringify({ JOGOS: Z.JOGOS, MESA: Z.MESA, TOQUES: Z.TOQUES, RECEBE: Z.RECEBE, BLOQUEIO: Z.BLOQUEIO }));
fs.writeFileSync(new URL("lazdat.js", D), `const fr = (v) => typeof v === "number" ? (Number.isInteger(v) ? v : Math.fround(v)) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fr(x)])) : v, D = fr(JSON.parse(std.loadFile("lazdat.jsn")));
export const JOGOS = D.JOGOS, MESA = D.MESA, TOQUES = D.TOQUES, RECEBE = D.RECEBE, BLOQUEIO = D.BLOQUEIO;\n`);
// créditos e Pix do criador: só entram no disco se a assinatura conferir
{ const AP = (await import(new URL("src/apoio_dados.js", G))).default; if (AP) { const c = await import("crypto"); if (!c.verify("sha256", Buffer.from(AP.dados), { key: c.createPublicKey({ key: Buffer.from(AP.chave, "base64"), format: "der", type: "spki" }), dsaEncoding: "ieee-p1363" }, Buffer.from(AP.assinatura, "base64"))) throw new Error("créditos ou Pix mexidos sem a senha"); } fs.writeFileSync(new URL("apoio.jsn", D), AP ? AP.dados : "null"); }
const am = JSON.parse(fs.readFileSync(new URL("assets/anims.json", G)));
const r5 = (v) => typeof v === "number" ? +v.toFixed(5) : Array.isArray(v) ? v.map(r5) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, r5(x)])) : v;
fs.writeFileSync(new URL("anims.jsn", D), JSON.stringify({ fps: am.fps, anims: junta(am.anims, JSON.parse(fs.readFileSync(new URL("assets/cenas.json", G))).anims).map(({ label, cena, ...a }) => r5(a)) }));
for (const f of fs.readdirSync(new URL("../src/", import.meta.url)).filter((f) => f.endsWith(".js"))) fs.writeFileSync(new URL(f, D), HEAD + f32(fs.readFileSync(new URL("../src/" + f, import.meta.url), "utf8")));
