// Escolas prontas. nivel = geral médio do time; estrutura de 1 a 5; pede = nota mínima na peneira para receber convite.
// tecnico.jeito muda as falas dele: exigente, brincalhao, calmo, estudioso
const E = (id, name, cidade, mascote, nivel, estrutura, pede, tecnico, jeito, rival, frase, [color, accent, text, shorts, estampa, escudo, tank]) => ({ id, name, cidade, mascote, nivel, estrutura, pede, tecnico: { nome: tecnico, jeito }, rival, frase, kit: { color, accent, text, shorts, estampa, escudo, tank: !!tank } });
export const ESCOLAS = [
  E("serra", "Colégio Serra Azul", "Serra Azul", "Carcará", 52, 5, 7.4, "Hélio Brandura", "exigente", "aurora", "Três títulos estaduais na parede e fila no banco.", ["#174a8c", "#ffffff", "#ffffff", "#0f2f5c", "faixa", "escudo"]),
  E("aurora", "Instituto Santa Aurora", "Santa Aurora", "Coruja", 51, 5, 7.3, "Otto Meireles", "estudioso", "serra", "Aqui se estuda vídeo antes de tocar na bola.", ["#6b2d73", "#f3c64b", "#ffffff", "#3c1742", "lisa", "circulo"]),
  E("porto", "Escola Naval de Porto Alvo", "Porto Alvo", "Tubarão", 49, 4, 6.9, "Comandante Reis", "exigente", "garcas", "Treino às seis. Atrasado treina sozinho.", ["#f4f5f7", "#12325c", "#12325c", "#12325c", "listras", "hexagono"]),
  E("garcas", "Colégio Rio das Garças", "Rio das Garças", "Garça", 47, 4, 6.6, "Sandro Leal", "calmo", "porto", "Passe perfeito primeiro, força depois.", ["#0f7f86", "#ffffff", "#ffffff", "#0a4f54", "degrade", "circulo"]),
  E("vale", "Escola Vale Verde", "Vale Verde", "Tatu", 45, 3, 6.2, "Beto Farofa", "brincalhao", "monte", "O vestiário mais barulhento da região.", ["#1f8a4c", "#ffd23f", "#ffffff", "#14572f", "diagonal", "escudo"]),
  E("monte", "Liceu Monte Claro", "Monte Claro do Sul", "Lobo-guará", 44, 3, 6.1, "Ivan Coutinho", "calmo", "vale", "Time alto, bloqueio que assusta.", ["#d1491f", "#26190f", "#ffffff", "#26190f", "metade", "losango"]),
  E("lagoa", "Escola Técnica Lagoa Funda", "Lagoa Funda", "Jacaré", 42, 3, 5.6, "Nilo Quintino", "estudioso", "pedra", "A turma de eletrônica fez o placar. Às vezes funciona.", ["#2b3440", "#5fd08a", "#ffffff", "#171d25", "faixa", "hexagono", 1]),
  E("pedra", "Escola Estadual Pedra Branca", "Pedra Branca", "Bode", 40, 2, 5.2, "Dirceu Lopes", "brincalhao", "lagoa", "Quadra descoberta: em dia de chuva, treina tática.", ["#e9ecef", "#b3202a", "#b3202a", "#b3202a", "diagonal", "flamula"]),
  E("campo", "Escola Campo do Meio", "Campo do Meio", "Quero-quero", 38, 2, 4.6, "Tadeu Rocha", "calmo", "barra", "Pouca gente, muito minuto em quadra.", ["#f2b705", "#1c2b1f", "#1c2b1f", "#1c2b1f", "listras", "escudo"]),
  E("barra", "Escola Municipal Barra Mansinha", "Barra Mansinha", "Caranguejo", 37, 2, 4.2, "Léo Maré", "brincalhao", "campo", "Metade do time aprendeu na areia.", ["#ff7a59", "#103c4a", "#103c4a", "#103c4a", "degrade", "circulo", 1]),
  E("alto", "Escola Rural Alto Bonito", "Alto Bonito", "Galo", 35, 1, 0, "Zulmiro Dantas", "calmo", "leste", "O ônibus leva uma hora e a rede tem remendo.", ["#8c2f39", "#f1e3c6", "#ffffff", "#4c171e", "lisa", "losango"]),
  E("leste", "Escola Nova Esperança", "Nova Esperança do Leste", "Vaga-lume", 34, 1, 0, "Célio Prado", "exigente", "alto", "Voltou a ter time este ano. Falta quase tudo, menos vontade.", ["#23262e", "#f4e04d", "#f4e04d", "#23262e", "metade", "triangulo"]),
];
export const ESTAMPAS = [["lisa", "Lisa"], ["listras", "Listras"], ["faixa", "Faixa"], ["diagonal", "Diagonal"], ["degrade", "Degradê"], ["metade", "Metade a metade"]];
export const ESCUDOS = [["escudo", "Escudo"], ["circulo", "Círculo"], ["losango", "Losango"], ["hexagono", "Hexágono"], ["flamula", "Flâmula"], ["triangulo", "Triângulo"]];
