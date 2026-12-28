// Ajustes para o motor do PS2 em código que fica em double (carreira):
// 1. listas escritas com mais de 32 itens e chaves numéricas corrompem a memória; 2. inteiro + quebrado sai em float32, que depois compara errado com double. "a + b" vira $somar(a, b), que soma como a - (-b)
import { createRequire } from "module"; const acorn = createRequire(import.meta.url)("internal/deps/acorn/acorn/dist/acorn");
export const PRE = `const $somar = (x, y) => typeof x === "number" && typeof y === "number" ? x - -y : x + y, $mais = (o, k, y) => { const x = o[k]; return o[k] = typeof x === "number" && typeof y === "number" ? x - -y : x + y; };
if (![].at) for (const P of [Array.prototype, String.prototype]) Object.defineProperty(P, "at", { value: function (i) { return this[i < 0 ? this.length - -i : i]; } });
if (![].findLast) Object.defineProperty(Array.prototype, "findLast", { value: function (f) { for (let i = this.length - 1; i >= 0; i--) if (f(this[i], i, this)) return this[i]; } });
if (globalThis.std) Object.defineProperty(String.prototype, Symbol.iterator, { value: function () { return String(this).split("")[Symbol.iterator](); } });   // percorrer texto letra a letra falha no motor
if (!globalThis.structuredClone) globalThis.structuredClone = (o) => o === undefined ? o : JSON.parse(JSON.stringify(o));
`;
const texto = (n) => !n ? false : n.type === "TemplateLiteral" || (n.type === "Literal" && typeof n.value === "string") || (n.type === "BinaryExpression" && n.operator === "+" && (texto(n.left) || texto(n.right))) || (n.type === "CallExpression" && n.callee.type === "MemberExpression" && /^(toFixed|join|slice0|padStart|toUpperCase|toLowerCase|replace)$/.test(n.callee.property.name || ""));
const inteiro = (n) => (n.type === "Literal" && Number.isInteger(n.value)) || (n.type === "MemberExpression" && n.property.name === "length");
export function dbl(code) {
  const ast = acorn.parse(code, { ecmaVersion: 2022, sourceType: "script" }), ins = [], cut = []; let ord = 0; const put = (p, t, fim) => ins.push([p, t, ord++, fim]);   // fim: fecha de dentro para fora
  const walk = (n) => {
    if (!n || typeof n.type !== "string") return;
    if (n.type === "Property" && !n.computed && n.key.type === "Literal" && typeof n.key.value === "number") { put(n.key.start, "["); put(n.key.end, "]", 1); }
    if (n.type === "ArrayExpression" && n.elements.length > 32) { for (let i = 32; i < n.elements.length; i += 32) put(n.elements[i].start, i === 32 ? "].concat([" : "], ["); put(n.end, ")", 1); }
    if (n.type === "BinaryExpression" && n.operator === "+" && !texto(n.left) && !texto(n.right) && !(inteiro(n.left) && inteiro(n.right))) { let k = n.left.end; while (code[k] !== "+") k++; put(n.start, "$somar("); cut.push([k, k + 1, ","]); put(n.end, ")", 1); }
    if (n.type === "AssignmentExpression" && n.operator === "+=" && !texto(n.right)) { const L = n.left; let k = L.end; while (code[k] !== "+") k++; if (L.type === "Identifier") { cut.push([k, k + 2, `=$somar(${L.name},`]); put(n.end, ")", 1); } else { put(n.start, "$mais("); put(n.end, ")", 1); cut.push([k, k + 2, ","]); if (L.computed) { let a = L.object.end; while (code[a] !== "[") a++; cut.push([a, a + 1, ",("]); cut.push([L.end - 1, L.end, ")"]); } else { let a = L.object.end; while (code[a] !== ".") a++; cut.push([a, L.end, `,"${L.property.name}"`]); } } }
    for (const k of Object.keys(n)) { const v = n[k]; if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object" && v.type) walk(v); }
  };
  walk(ast); const ev = [...ins.map(([p, t, o, fim]) => ({ p, e: p, t, k: fim ? 0 : 2, o: fim ? -o : o })), ...cut.map(([p, e, t]) => ({ p, e, t, k: 1, o: 0 }))].sort((a, b) => a.p - b.p || a.k - b.k || a.o - b.o); let o = "", p = 0;
  for (const { p: s, e, t } of ev) { o += code.slice(p, s) + t; p = Math.max(p, e); } return o + code.slice(p);
}
