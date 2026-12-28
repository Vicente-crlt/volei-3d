// Converte um módulo do jogo de PC para o AthenaEnv: números quebrados viram float de 32 bits (o PS2 calcula rápido; double é por software)
import { createRequire } from "module"; const acorn = createRequire(import.meta.url)("internal/deps/acorn/acorn/dist/acorn");
const MF = { abs: "absf", atan2: "atan2f", atan: "atanf", cos: "cosf", sin: "sinf", exp: "expf", sqrt: "sqrtf", asin: "asinf", acos: "acosf", tan: "tanf", log: "logf" };
// o motor compara errado double com float32, então nada pode virar double: min/max/sign/hypot/random próprios e divisão sempre arredondada
const HP = { hypot: "hypotf", random: "randf", min: "minf", max: "maxf", sign: "signf", round: "roundf" };
export const HEAD = `"use strip"; const [FP, FM] = new Float32Array([1, -1]);
const minf = (a, b, c) => { if (b < a) a = b; return c !== undefined && c < a ? c : a; }, maxf = (a, b, c) => { if (b > a) a = b; return c !== undefined && c > a ? c : a; };
const minfn = (...v) => { let m = v.length ? v[0] : 1e9; for (const x of v) if (x < m) m = x; return m; }, maxfn = (...v) => { let m = v.length ? v[0] : -1e9; for (const x of v) if (x > m) m = x; return m; };
if (![].at) Object.defineProperty(Array.prototype, "at", { value: function (i) { return this[i < 0 ? this.length + i : i]; } });
const signf = (a) => a > 0 ? FP : a < 0 ? FM : 0, roundf = (a) => Math.floorf(a + 0.5f) | 0, hypotf = (a, b, c) => Math.sqrtf(a * a + b * b + (c === undefined ? 0 : c * c));
`;
export function f32(code) {
  const ast = acorn.parse(code, { ecmaVersion: 2022, sourceType: "module" }), ed = [], put = (s, e, t) => ed.push([s, e, t]);
  // defeito do motor: índice numérico dentro do código compilado corrompe a memória. Listas escritas com mais de 32 itens são quebradas com concat; chave numérica vira [chave]
  const k = (v) => { const t = String(v); return (/[.e]/.test(t) ? t : t + ".0") + "f"; }, num = (n) => { if (!/^0[xXbBoO]/.test(n.raw)) put(n.start, n.end, k(n.value)); };
  const walk = (n, par, key) => {
    if (!n || typeof n.type !== "string") return;
    if (n.type === "Literal" && typeof n.value === "number" && !(key === "key")) { if (/\.0*$/.test(n.raw)) { put(n.start, n.end, String(n.value)); return; } if (!Number.isInteger(n.value) || Math.abs(n.value) > 2e9 ) num(n); return; }
    if (n.type === "BinaryExpression" && n.operator === "/") { put(n.start, n.start, "Math.fround("); put(n.end, n.end, ")"); }
    if (n.type === "UnaryExpression" && n.operator === "-" && n.argument.type !== "Literal") { put(n.start, n.start + 1, "(0 - "); put(n.end, n.end, ")"); }   // -0 vira double
    if (n.type === "ConditionalExpression" && [n.consequent, n.alternate].every((x) => /^-?1$/.test(code.slice(x.start, x.end)))) { put(n.consequent.start, n.consequent.end, code[n.consequent.start] === "-" ? "FM" : "FP"); put(n.alternate.start, n.alternate.end, code[n.alternate.start] === "-" ? "FM" : "FP"); walk(n.test, n); return; }   // ±1 em float: -1 * 0 inteiro também viraria -0
    if (n.type === "MemberExpression" && n.object.name === "Math" && par.type !== "CallExpression") { const m = n.property.name; if (HP[m]) { put(n.start, n.end, HP[m]); return; } if (MF[m]) { put(n.property.start, n.property.end, MF[m]); return; } }   // apelidos, como hyp = Math.hypot
    if (n.type === "Property" && !n.computed && n.key.type === "Literal" && typeof n.key.value === "number") { put(n.key.start, n.key.end, `[${n.key.value}]`); if (n.value) walk(n.value, n); return; }
    if (n.type === "ArrayExpression" && n.elements.length > 32) { for (let i = 32; i < n.elements.length; i += 32) put(n.elements[i].start, n.elements[i].start, i === 32 ? "].concat([" : "], ["); put(n.end, n.end, ")"); }
    if (n.type === "CallExpression" && n.callee.type === "MemberExpression" && n.callee.object.name === "Math") { const m = n.callee.property.name; if (MF[m]) put(n.callee.property.start, n.callee.property.end, MF[m]); else if (m === "floor") { put(n.start, n.start, "("); put(n.callee.property.start, n.callee.property.end, "floorf"); put(n.end, n.end, " | 0)"); } else if (m === "hypot" || HP[m]) put(n.callee.start, n.callee.end, n.arguments.some((a) => a.type === "SpreadElement") ? HP[m] + "n" : HP[m]); }
    if (n.type === "MemberExpression" && n.object.name === "Math" && n.property.name === "PI") { put(n.start, n.end, k(Math.PI)); return; }
    for (const k of Object.keys(n)) { const v = n[k]; if (Array.isArray(v)) v.forEach((x) => walk(x, n, k)); else if (v && typeof v === "object" && v.type) walk(v, n, k); }
  };
  walk(ast, null); ed.forEach((x, i) => { x[3] = i; }); ed.sort((a, b) => b[0] - a[0] || b[1] - a[1] || (a[2][0] === ")" || a[2][0] === " " ? a[3] - b[3] : b[3] - a[3]));
  let o = code; for (const [s, e, t] of ed) o = o.slice(0, s) + t + o.slice(e);
  return o;
}
