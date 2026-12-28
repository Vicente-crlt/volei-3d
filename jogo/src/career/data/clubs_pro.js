// Clubes adultos: 36 daqui (séries A, B e C) e 12 de fora (série E, a liga do exterior). Os 16 com base usam o uniforme e a cidade de clubs.js.
import { CLUBES, CLUBE } from "./clubs.js";
export const SERIES = { A: "Série A", B: "Série B", C: "Série C", E: "Liga do Exterior" }, REGIOES = ["Serra", "Litoral", "Planalto", "Exterior"];
// quem tem base: id, série de partida, nível do adulto, técnico do adulto, jeito
const COM_BASE = [
  ["cais", "A", 80, "Heleno Bastos", "exigente"], ["farol", "A", 79, "Rubens Tavares", "estudioso"], ["monteclaro", "A", 78, "Abílio Garcez", "exigente"], ["maritima", "A", 75, "Dario Esteves", "calmo"],
  ["pedrabranca", "B", 73, "Nelson Arruda", "exigente"], ["trem", "B", 72, "Osmar Leal", "calmo"], ["estaleiro", "B", 71, "Wilson Fontes", "estudioso"], ["minavelha", "B", 70, "Ademir Cabral", "brincalhao"],
  ["arrecife", "C", 68, "Lauro Veloso", "calmo"], ["unigarcas", "C", 68, "Sérgio Novaes", "estudioso"], ["valeverde", "C", 67, "Tito Macedo", "brincalhao"], ["aurorac", "C", 67, "Plínio Rezende", "estudioso"],
  ["salinas", "C", 66, "Jair Pimentel", "brincalhao"], ["serraec", "C", 66, "Moacir Linhares", "calmo"], ["barra", "C", 65, "Guto Farias", "brincalhao"], ["altobonito", "C", 65, "Anísio Moura", "calmo"],
];
// Colunas: id, nome, cidade, mascote, série, nível, região, estrutura, técnico, jeito, rival, frase, uniforme
const X = [
  ["capital", "Vôlei Capital", "Planalto Real", "Gavião", "A", 82, 2, 5, "Evaristo Magno", "exigente", "ipero", "O maior orçamento do país. E a menor paciência.", ["#14202e", "#d9b44a", "#d9b44a", "#14202e", "faixa", "hexagono"]],
  ["ipero", "Associação Iperó Real", "Iperó Real", "Onça", "A", 80, 2, 5, "Danton Siqueira", "estudioso", "capital", "Doze telas no banco de reservas. Nenhuma desligada.", ["#f2a900", "#1b2230", "#1b2230", "#1b2230", "diagonal", "escudo"]],
  ["portovelas", "Porto das Velas", "Porto das Velas", "Golfinho", "A", 77, 1, 4, "Celso Valença", "calmo", "cais", "Ginásio na beira da água. O vento não entra, dizem.", ["#0f7fa8", "#ffffff", "#ffffff", "#0b4f6c", "degrade", "circulo"]],
  ["ferraz", "Ferraz Atlético", "Ferrazópolis", "Bigorna", "A", 77, 2, 4, "Romeu Quintela", "exigente", "capital", "Time de operário, treino de operário, almoço de operário.", ["#7a1f1f", "#d9d9d9", "#ffffff", "#3f1010", "listras", "escudo"]],
  ["araucaia", "Araucaia Vôlei", "Araucaia", "Quati", "A", 76, 2, 4, "Lúcio Peixoto", "brincalhao", "ferraz", "Quatro mil pessoas e um tambor só. O tambor basta.", ["#1f6b3a", "#f4f5f7", "#ffffff", "#123f22", "metade", "losango"]],
  ["neblina", "Clube da Neblina", "Alto da Neblina", "Coruja-branca", "A", 76, 0, 4, "Fausto Camargo", "calmo", "monteclaro", "Mil e quatrocentos metros de altura. Leve casaco e pulmão.", ["#dfe6ee", "#3b5b86", "#22385a", "#3b5b86", "degrade", "triangulo"]],
  ["tresrios", "Três Rios Unidos", "Três Rios", "Lontra", "A", 75, 2, 3, "Vidal Barreto", "brincalhao", "araucaia", "Subiu três vezes, caiu duas. Está em alta.", ["#2456a6", "#ff8f1f", "#ffffff", "#163a72", "listras", "circulo"]],
  ["mangue", "Mangue Seco Atlético", "Mangue Seco", "Guará", "A", 74, 1, 3, "Ênio Padilha", "exigente", "portovelas", "Ninguém gosta de jogar lá. Eles gostam disso.", ["#c2332d", "#1b2230", "#ffffff", "#1b2230", "diagonal", "hexagono"]],
  ["boavista", "Boa Vista do Planalto", "Boa Vista do Planalto", "Seriema", "B", 74, 2, 4, "Haroldo Teles", "estudioso", "candeias", "Já foi grande. Jura que volta.", ["#5b2a86", "#ffffff", "#ffffff", "#3a1a57", "faixa", "escudo"]],
  ["candeias", "Candeias Esporte", "Candeias do Oeste", "Vaga-lume", "B", 73, 2, 3, "Zeca Rangel", "brincalhao", "boavista", "Falta luz às vezes. Ninguém para de jogar.", ["#1b2230", "#f7e463", "#f7e463", "#1b2230", "lisa", "losango"]],
  ["campina", "Campina Funda Vôlei", "Campina Funda", "Tamanduá", "B", 72, 2, 3, "Orestes Vidal", "calmo", "moinho", "Contrato em dia desde 1987. Está escrito no muro.", ["#7fb069", "#26402b", "#26402b", "#26402b", "metade", "circulo"]],
  ["moinho", "Moinho Velho", "Moinho Velho", "Galo-da-serra", "B", 71, 2, 3, "Cícero Abrantes", "exigente", "campina", "A presidente assiste a todos os treinos. Todos.", ["#f1e3c6", "#8a3b12", "#8a3b12", "#8a3b12", "listras", "flamula"]],
  ["jangada", "Jangada Vôlei Clube", "Praia da Jangada", "Peixe-espada", "B", 71, 1, 3, "Nilo Sampaio", "brincalhao", "estaleiro", "Bate, corre e canta. Nesta ordem.", ["#ffb703", "#0b4f6c", "#0b4f6c", "#0b4f6c", "diagonal", "triangulo"]],
  ["cordilheira", "Cordilheira Esportiva", "Vila Cordilheira", "Condor", "B", 70, 0, 3, "Amadeu Duarte", "estudioso", "pedrabranca", "Mapa de calor até do lanche.", ["#364f6b", "#fc5185", "#ffffff", "#22334a", "faixa", "hexagono"]],
  ["lavras", "Lavras Novas AC", "Lavras do Cedro", "Cascavel", "B", 70, 2, 2, "Bira Alencar", "exigente", "boavista", "Folha curta, treino longo.", ["#a4133c", "#ffd6a5", "#ffffff", "#590d22", "degrade", "escudo"]],
  ["saobraz", "Grêmio São Braz", "São Braz da Mata", "Anta", "B", 69, 2, 2, "Tonico Meireles", "calmo", "lavras", "O time do bairro que esqueceu de parar.", ["#006d77", "#edf6f9", "#ffffff", "#00434a", "listras", "circulo"]],
  ["pontal", "Pontal da Serra", "Pontal da Serra", "Jacu", "C", 67, 0, 2, "Dirceu Amorim", "calmo", "serraec", "Ônibus próprio. Motorista também joga.", ["#bc6c25", "#fefae0", "#ffffff", "#603808", "metade", "losango"]],
  ["cachoeira", "Cachoeira Alta Vôlei", "Cachoeira Alta", "Martim", "C", 65, 0, 2, "Gilson Falcão", "brincalhao", "altobonito", "Paga pouco. Paga no dia.", ["#48cae4", "#03045e", "#03045e", "#03045e", "lisa", "triangulo"]],
  ["restinga", "Restinga EC", "Restinga Grande", "Siri", "C", 66, 1, 2, "Valmir Coutinho", "exigente", "barra", "Quem sai daqui sai com casca.", ["#e9c46a", "#264653", "#264653", "#264653", "diagonal", "escudo"]],
  ["oestense", "Oestense Voleibol", "Nova Oestense", "Tatu-bola", "C", 66, 2, 2, "Edgar Nogueira", "estudioso", "saobraz", "Três ônibus até o jogo mais perto.", ["#52796f", "#cad2c5", "#ffffff", "#2f3e46", "faixa", "hexagono"]],
  // de fora: a cidade traz o país
  ["vostra", "Dínamo de Karsk", "Karsk, Vostria", "Lince", "E", 85, 3, 5, "Ilar Drovsek", "exigente", "havnik", "Inverno de sete meses. Ninguém falta ao treino.", ["#0b3c8c", "#ffffff", "#ffffff", "#082a63", "listras", "escudo"]],
  ["havnik", "Havnik Volley", "Havnik, Nordália", "Alce", "E", 84, 3, 5, "Sten Aldvik", "calmo", "vostra", "Silêncio no ginásio até o ponto. Depois não.", ["#e63946", "#f1faee", "#ffffff", "#8d1f28", "faixa", "circulo"]],
  ["lumera", "Pallacorda Lumera", "Lumera, Lumerânia", "Grifo", "E", 83, 3, 5, "Fabrizio Montelo", "brincalhao", "castel", "A melhor comida da liga. O pior trânsito.", ["#f4f5f7", "#1d3557", "#1d3557", "#1d3557", "diagonal", "losango"]],
  ["brenha", "Brenha Volei", "Brenhagrad, Brenhávia", "Javali", "E", 82, 3, 4, "Zoran Mikelic", "exigente", "vostra", "Saque ou banco.", ["#6a040f", "#e85d04", "#ffffff", "#370617", "degrade", "hexagono"]],
  ["galdo", "Union Galdona", "Port-Galdon, Galdônia", "Galgo", "E", 81, 3, 5, "Marcel Aubrac", "estudioso", "lumera", "Contratam primeiro o estatístico.", ["#023e8a", "#ffd60a", "#ffffff", "#03045e", "metade", "escudo"]],
  ["hanabe", "Hanabe Arrows", "Hanabe, Hanakuri", "Garça", "E", 81, 3, 5, "Kenta Morishige", "estudioso", "jade", "Defendem tudo. Agradecem depois.", ["#ffffff", "#d00000", "#d00000", "#d00000", "faixa", "circulo"]],
  ["castel", "Real Castelmar", "Castelmar, Castelmar", "Touro-negro", "E", 80, 3, 4, "Ignacio Robledo", "brincalhao", "lumera", "Joga às nove da noite. Janta à meia-noite.", ["#7b2cbf", "#f7f7ff", "#ffffff", "#3c096c", "lisa", "flamula"]],
  ["zefir", "Zefir Stars", "Zefirabad, Zefiristão", "Falcão", "E", 80, 3, 5, "Navid Samari", "calmo", "bahar", "Ginásio novo a cada três anos.", ["#2d6a4f", "#ffffff", "#ffffff", "#1b4332", "diagonal", "triangulo"]],
  ["ostre", "Ostrevik IF", "Ostrevik, Ostrevik", "Urso-pardo", "E", 79, 3, 4, "Jorn Halvik", "exigente", "havnik", "Sauna depois do treino. Não é opcional.", ["#33415c", "#fca311", "#ffffff", "#14213d", "listras", "hexagono"]],
  ["jade", "Jade Port VC", "Porto Jade, Jadânia", "Carpa", "E", 78, 3, 4, "Liang Doru", "estudioso", "hanabe", "Duas horas só de toque. Todo dia.", ["#00a896", "#f0f3bd", "#0b2036", "#05668d", "degrade", "losango"]],
  ["bahar", "Baharet Club", "Baharet, Baharet", "Camelo", "E", 78, 3, 5, "Samir Hadane", "calmo", "zefir", "Paga em dia e em dobro.", ["#ffffff", "#8d0801", "#8d0801", "#8d0801", "metade", "circulo"]],
  ["sahre", "Sahrene Vôlei", "Sahrene, Sahrene", "Escorpião", "E", 77, 3, 3, "Idris Benkar", "brincalhao", "bahar", "Quadra quente, torcida mais ainda.", ["#e76f51", "#264653", "#ffffff", "#264653", "faixa", "escudo"]],
];
const kitDe = ([color, accent, text, shorts, estampa, escudo]) => ({ color, accent, text, shorts, estampa, escudo, tank: false });
export const PRO = [
  ...COM_BASE.map(([id, serie, nivel, tecnico, jeito]) => { const b = CLUBE[id]; return { ...structuredClone(b), serie, nivel, regiao: b.estado, base: true, tecnico: { nome: tecnico, jeito } }; }),
  ...X.map(([id, name, cidade, mascote, serie, nivel, regiao, estrutura, tecnico, jeito, rival, frase, k]) => ({ id, name, cidade, mascote, serie, nivel, regiao, estrutura, tecnico: { nome: tecnico, jeito }, rival, longe: true, frase, base: false, kit: kitDe(k) })),
];
export const CLUBE_PRO = Object.fromEntries(PRO.map((x) => [x.id, x]));
void CLUBES;
// marcas inventadas. metas: k = o que conta no ano, n = quanto; bl = blocos de compromisso a cada 4 semanas; escopo = reputação que elas olham
export const PATROCINIOS = [
  { id: "cotinha", nome: "Farinha Dona Cotinha", escopo: "local", min: 25, valor: 900, bl: 1, meta: { k: "jogos", n: 12, t: "entrar em quadra em 12 jogos" }, frase: "Uma foto com o pacote e um bolo por mês." },
  { id: "nuvem", nome: "Colchões Nuvem Mansa", escopo: "local", min: 40, valor: 1600, bl: 1, meta: { k: "nota", n: 6.3, t: "nota média de 6,3 no ano" }, frase: "Querem você dormindo. É o melhor contrato do mundo." },
  { id: "brejinho", nome: "Sucos Brejinho", escopo: "nacional", min: 18, valor: 3200, bl: 2, meta: { k: "pts", n: 90, t: "90 pontos no ano" }, frase: "Sabor caju. Só caju. Não pergunte por outro." },
  { id: "passada", nome: "Tênis Passada", escopo: "nacional", min: 32, valor: 6500, bl: 2, meta: { k: "nota", n: 6.6, t: "nota média de 6,6 no ano" }, frase: "O modelo leva o seu número na sola." },
  { id: "vereda", nome: "Banco Vereda", escopo: "nacional", min: 50, valor: 12000, bl: 3, meta: { k: "titulos", n: 1, t: "ganhar um título no ano" }, frase: "Terno, sorriso e uma frase decorada." },
  { id: "marola", nome: "Óculos Marola", escopo: "mundial", min: 25, valor: 20000, bl: 2, meta: { k: "jogos", n: 24, t: "entrar em quadra em 24 jogos" }, frase: "Usam a sua cara em três idiomas." },
  { id: "quartzal", nome: "Relógios Quartzal", escopo: "mundial", min: 45, valor: 38000, bl: 3, meta: { k: "nota", n: 7, t: "nota média de 7,0 no ano" }, frase: "Pedem que você nunca chegue atrasado. Nunca." },
];
