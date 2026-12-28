// Cenas de quem se machuca. "lesao" = no dia; "volta" = no dia da alta; eventos só enquanto ele está parado.
const V = "CENTRAL", L = { lesionado: true };
export const LESAO_CENAS = [
  { id: "l_dia", quando: "lesao", scene: { local: "porta", pessoas: ["pai", "eu"] }, lines: [
    { q: "pai", t: "Gelo, vinte minutos. A enfermeira escreveu em letra de forma porque me conhece." }, { q: "pai", t: "Você está fazendo conta de quantos jogos perde. Eu também estou." },
  ], choices: [
    { t: "\"Vou a todos os treinos, sentado.\"", dica: "Aprende olhando. O técnico nota", ef: { rel: { tecnico: 5 }, attr: { leitura: 1 } }, marca: "foi_sentado", next: V },
    { t: "\"Quero dormir uma semana.\"", dica: "O corpo agradece", ef: { estado: { energia: 15 }, rel: { pai: 3 } }, next: V },
    { t: "\"Não é nada.\"", dica: "Ele não acredita. Nem você", ef: { rel: { pai: -3 }, attr: { frieza: 1 } }, next: V },
  ] },
  { id: "l_de_novo", fase: "*", quando: "lesao", scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Outra vez. O banco já tem o formato das suas costas." }, { q: "tecnico", t: "O corpo é um caderno. Você está escrevendo na capa." },
  ], choices: [
    { t: "Perguntar o que fazer diferente", dica: "Ele puxa uma cadeira", ef: { rel: { tecnico: 5 }, attr: { resistencia: 1 } }, next: V }, { t: "\"Eu aguento.\"", dica: "Resposta de quem está no banco", ef: { attr: { frieza: 1 }, rel: { tecnico: -3 } }, next: V },
  ] },
  { id: "l_banco", quando: "evento", when: L, scene: { local: "arquibancada", pessoas: ["amigo", "eu"] }, lines: [
    { q: "amigo", t: "Assisti ao treino do seu lado hoje. Daqui de cima todo mundo parece devagar. Eu pareço devagar?" },
  ], choices: [
    { t: "\"Parece. Chega um passo antes.\"", dica: "Ele anota no braço", ef: { rel: { amigo: 5 }, attr: { leitura: 1 } }, next: V }, { t: "\"Parece um pão.\"", dica: "Vocês riem até doer", ef: { rel: { amigo: 4 }, estado: { moral: 8 } }, next: V },
  ] },
  { id: "l_rival", quando: "evento", when: L, scene: { local: "porta", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "Soube que você parou. Vim ver se era verdade ou estratégia." }, { q: "rival", t: "Volta logo. Ganhar de vocês sem você não conta." },
  ], choices: [
    { t: "\"Obrigado. Eu acho.\"", dica: "Quase uma gentileza", ef: { rel: { rival: 7 } }, next: V }, { t: "\"Conta sim. Você só tem medo.\"", dica: "Ele sai sorrindo", ef: { rel: { rival: 3 }, attr: { frieza: 1 } }, next: V },
  ] },
  { id: "l_nivaldo", quando: "evento", when: L, scene: { local: "mesa", pessoas: ["nivaldo", "eu"] }, lines: [
    { q: "nivaldo", t: "Tempo livre. Que palavra perigosa. Sente aí." },
  ], choices: [
    { t: "Pôr a matéria em dia", dica: "A nota sobe", ef: { estado: { escolar: 1 }, rel: { nivaldo: 5 } }, next: V }, { t: "Pedir histórias de quando ele jogava", dica: "O sinal toca e ninguém levanta", ef: { rel: { nivaldo: 8 }, attr: { leitura: 1 }, estado: { moral: 4 } }, next: V },
  ] },
  { id: "l_volta", quando: "volta", scene: { local: "quadra", pessoas: ["amigo", "eu"] }, lines: [
    { q: "amigo", t: "Guardei seu lugar na fila do aquecimento. Um calouro tentou ficar nele. Eu rosnei." }, { q: "", t: "O primeiro salto é baixo. O segundo é normal. No terceiro você esquece." },
  ], choices: [
    { t: "Começar devagar", dica: "Cabeça no lugar", ef: { attr: { leitura: 1 }, estado: { energia: 5 } }, next: V }, { t: "Pedir a primeira bola", dica: "Todo mundo grita junto", ef: { rel: { amigo: 5 }, estado: { moral: 8 } }, next: V },
  ] },
];
