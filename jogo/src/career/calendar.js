// Datas sem relógio: dia = dias desde 1970-01-01. Semana começa na segunda (0) e termina no domingo (6).
const div = Math.floor;
export function dia(iso) { let [y, m, d] = iso.split("-").map(Number); y -= m <= 2; const e = div(y / 400), a = y - e * 400, n = div((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1; return e * 146097 + a * 365 + div(a / 4) - div(a / 100) + n - 719468; }
export function partes(z) { z += 719468; const e = div(z / 146097), o = z - e * 146097, a = div((o - div(o / 1460) + div(o / 36524) - div(o / 146096)) / 365), n = o - (365 * a + div(a / 4) - div(a / 100)), p = div((5 * n + 2) / 153), m = p < 10 ? p + 3 : p - 9; return { y: a + e * 400 + (m <= 2 ? 1 : 0), m, d: n - div((153 * p + 2) / 5) + 1 }; }
export const iso = (z) => { const { y, m, d } = partes(z), q = (x) => String(x).padStart(2, "0"); return `${y}-${q(m)}-${q(d)}`; };
export const semana = (z) => (((z + 3) % 7) + 7) % 7;
export const DIAS = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"], MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
export const extenso = (z) => { const { m, d } = partes(z); return `${DIAS[semana(z)]}, ${d} de ${MESES[m - 1]}`; };
export const curto = (z) => { const { m, d } = partes(z); return `${d}/${String(m).padStart(2, "0")}`; };
// primeira segunda-feira de fevereiro: começo do ano escolar
export const inicioDoAno = (ano) => { let z = dia(`${ano}-02-01`); while (semana(z)) z++; return z; };
