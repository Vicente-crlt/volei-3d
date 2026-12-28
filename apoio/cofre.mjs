// Documentação trancada: cada pasta tem um LEIA_CRIADOR.trancado que só abre com a senha do criador.
// Abrir: node apoio/cofre.mjs abre   (grava os textos em ../_docs_criador, fora do repositório)
// Trancar de novo depois de editar lá: node apoio/cofre.mjs tranca
import fs from "fs"; import path from "path"; import crypto from "crypto"; import { fileURLToPath, pathToFileURL } from "url";
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), NOME = "LEIA_CRIADOR.trancado", FORA = path.resolve(RAIZ, "../_docs_criador");
const chave = (senha, sal) => crypto.scryptSync(senha, sal, 32, { N: 1 << 17, r: 8, p: 1, maxmem: 1 << 28 });
const arq = (p) => (p === "." ? "raiz" : p.replaceAll("/", "__")) + ".md", pasta = (a) => (a === "raiz.md" ? "." : a.slice(0, -3).replaceAll("__", "/"));
export function tranca(senha, de = FORA, raiz = RAIZ) {
  const sal = crypto.randomBytes(16), k = chave(senha, sal); let n = 0;
  for (const a of fs.readdirSync(de).filter((x) => x.endsWith(".md"))) {
    const p = pasta(a), d = path.join(raiz, p); if (!fs.existsSync(d)) continue;
    const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", k, iv); c.setAAD(Buffer.from(p));
    const t = Buffer.concat([c.update(fs.readFileSync(path.join(de, a))), c.final()]);
    fs.writeFileSync(path.join(d, NOME), "VOLEI3D-1\n" + Buffer.concat([sal, iv, c.getAuthTag(), t]).toString("base64").replace(/.{1,100}/g, "$&\n")); n++;
  }
  return n;
}
export function abre(senha, para = FORA, raiz = RAIZ) {
  const L = fs.readdirSync(raiz, { recursive: true }).map(String).filter((f) => path.basename(f) === NOME && !f.includes("node_modules")), K = {}, T = [];
  for (const f of L) {
    const p = path.dirname(f).replaceAll("\\", "/"), b = Buffer.from(fs.readFileSync(path.join(raiz, f), "utf8").split("\n").slice(1).join(""), "base64"), s = b.subarray(0, 16), k = (K[s.toString("hex")] ||= chave(senha, s));
    const d = crypto.createDecipheriv("aes-256-gcm", k, b.subarray(16, 28)); d.setAAD(Buffer.from(p)); d.setAuthTag(b.subarray(28, 44));
    try { T.push([arq(p), Buffer.concat([d.update(b.subarray(44)), d.final()])]); } catch { throw new Error("Senha errada ou arquivo mexido."); }
  }
  fs.mkdirSync(para, { recursive: true }); for (const [a, t] of T) fs.writeFileSync(path.join(para, a), t);
  return T.length;
}
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const { senhaOculta } = await import("./assina.mjs"), m = process.argv[2];
  if (m !== "abre" && m !== "tranca") { console.log("Uso: node apoio/cofre.mjs abre | tranca"); process.exit(1); }
  const s = await senhaOculta("Senha do criador: ");
  if (m === "tranca" && s !== await senhaOculta("Repita a senha: ")) { console.error("Ficaram diferentes."); process.exit(1); }
  try { console.log(m === "abre" ? `${abre(s)} textos abertos em ${FORA}` : `${tranca(s)} pastas trancadas`); } catch (e) { console.error(e.message); process.exit(1); }
}
