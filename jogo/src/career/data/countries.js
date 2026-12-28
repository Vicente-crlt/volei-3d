// 24 seleções de países inventados. estilo muda os atributos do elenco; bandeira = desenho e três cores; cont 0 = o nosso continente
export const ESTILO = {
  forca: { nome: "Força no ataque", muda: { potencia: 4, ataque: 2, defesa: -3, recepcao: -2 } }, muralha: { nome: "Bloqueio alto", muda: { bloqueio: 4, impulsao: 2, velocidade: -3, defesa: -2 } }, defesa: { nome: "Defende tudo", muda: { defesa: 4, recepcao: 3, potencia: -4 } },
  saque: { nome: "Saque pesado", muda: { saque: 5, potencia: 1, leitura: -3 } }, rapido: { nome: "Bola rápida", muda: { levantamento: 3, velocidade: 3, bloqueio: -3 } }, completo: { nome: "Faz de tudo", muda: { frieza: 2, leitura: 1 } },
};
// id, nome, nível, estilo, continente, bandeira, cores
const X = [
  ["paravera", "Paravera", 82, "completo", 0, "sol", ["#1f7a4d", "#ffcb2e", "#123b73"]], ["castelmar", "Castelmar", 81, "saque", 0, "h3", ["#7b2cbf", "#f7f7ff", "#ffb703"]], ["auriza", "Auriza", 78, "defesa", 0, "v3", ["#5fb3e6", "#ffffff", "#5fb3e6"]], ["montarida", "Montárida", 75, "muralha", 0, "diag", ["#8a3b12", "#f1e3c6", "#1b2230"]],
  ["tucanda", "Tucanda", 73, "rapido", 0, "h3", ["#111827", "#f97316", "#ffffff"]], ["selvara", "Selvara", 73, "forca", 0, "cruz", ["#14532d", "#fde047", "#14532d"]], ["corumim", "Ilhas Corumim", 71, "defesa", 0, "bordo", ["#0ea5b7", "#ffffff", "#0b4f6c"]], ["quilara", "Quilara", 72, "completo", 0, "v3", ["#b91c1c", "#fde68a", "#b91c1c"]],
  ["vostria", "Vostria", 87, "saque", 1, "h3", ["#0b3c8c", "#ffffff", "#c1121f"]], ["nordalia", "Nordália", 86, "muralha", 1, "cruz", ["#c1121f", "#ffffff", "#c1121f"]], ["brenhavia", "Brenhávia", 84, "forca", 1, "v3", ["#6a040f", "#ffffff", "#1b2230"]], ["lumerania", "Lumerânia", 84, "rapido", 1, "v3", ["#1d3557", "#ffffff", "#2a9d8f"]],
  ["galdonia", "Galdônia", 83, "completo", 1, "bordo", ["#023e8a", "#ffd60a", "#ffffff"]], ["ostrevik", "Ostrevik", 80, "muralha", 1, "cruz", ["#33415c", "#fca311", "#33415c"]], ["kasteljo", "Kasteljo", 77, "defesa", 1, "diag", ["#264653", "#e9c46a", "#ffffff"]], ["grisalva", "Grisalva", 76, "saque", 1, "h3", ["#6b7280", "#ffffff", "#374151"]],
  ["hanakuri", "Hanakuri", 82, "defesa", 2, "sol", ["#ffffff", "#d00000", "#ffffff"]], ["zefiristao", "Zefiristão", 81, "forca", 2, "bordo", ["#2d6a4f", "#ffffff", "#1b4332"]], ["jadania", "Jadânia", 79, "rapido", 2, "diag", ["#00a896", "#f0f3bd", "#05668d"]], ["sahrene", "Sahrene", 77, "forca", 2, "sol", ["#e76f51", "#264653", "#f4a261"]],
  ["okambe", "Okambe", 76, "muralha", 2, "h3", ["#15803d", "#fde047", "#111827"]], ["baharet", "Baharet", 75, "completo", 2, "bordo", ["#8d0801", "#ffffff", "#8d0801"]], ["tamarin", "Tamarin", 73, "rapido", 2, "v3", ["#9333ea", "#fef3c7", "#0f766e"]], ["melakuna", "Melakuna", 72, "defesa", 2, "sol", ["#0369a1", "#facc15", "#ffffff"]],
];
const luz = (h) => parseInt(h.slice(1, 3), 16) * 0.3 + parseInt(h.slice(3, 5), 16) * 0.59 + parseInt(h.slice(5, 7), 16) * 0.11, claro = (h) => luz(h) > 150, longe = (a, b) => [1, 3, 5].reduce((s, i) => s + Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)), 0);
const kit = ([a, b, c]) => { const text = luz(a) > 105 ? (claro(b) || longe(a, b) < 200 ? "#14202e" : b) : "#ffffff"; void c; return { color: a, accent: b, text, shorts: claro(a) ? (claro(b) ? "#14202e" : b) : a, estampa: "faixa", escudo: "nenhum", tank: false }; };
export const PAISES = X.map(([id, name, nivel, estilo, cont, flag, cores]) => ({ id: "sel_" + id, name, nivel, estilo, cont, flag, cores, kit: kit(cores) }));
export const PAIS = Object.fromEntries(PAISES.map((p) => [p.id, p])), NOSSA = "sel_paravera", ehSel = (id) => typeof id === "string" && id.startsWith("sel_");
export const TECNICO_SEL = { nome: "Aurélio Sant'Ana", jeito: "calmo" };
// nomes de quem vem de fora, por continente
export const NOMES_FORA = [
  ["Joaquín", "Mateo", "Santi", "Álvaro", "Iker", "Nico", "Facundo", "Gonzalo", "Ramiro", "Esteban", "Tomás", "Lautaro", "Emilio", "Bruno", "Julián", "Rodrigo", "Pablo", "Andrés", "Matías", "Hernán"],
  ["Anders", "Stefan", "Milos", "Luka", "Pavel", "Marek", "Janek", "Olav", "Erik", "Matteo", "Luca", "Andrea", "Julien", "Théo", "Viktor", "Dmitri", "Goran", "Nils", "Sven", "Tibor"],
  ["Haru", "Ren", "Kaito", "Daichi", "Omid", "Reza", "Tarik", "Sami", "Yusuf", "Karim", "Kofi", "Amadi", "Jomo", "Wei", "Jun", "Minh", "Arif", "Hadi", "Nabil", "Tendai"],
];
