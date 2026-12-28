// Segundo ano de base ("A quadra de cima"): a faixa, os treinos com o adulto e gente nova que chega olhando para você.
const T5 = { temporada: 5 }, V = "CENTRAL";
export const BASE2 = [
  { id: "b2_mudou", arc: 3, quando: "semana0", when: { temporada: 5, marca: "mudou_clube" }, scene: { local: "quadra", pessoas: ["tecnico", "colega", "eu"] }, lines: [
    { q: "colega", t: "Quando você disse que ia mudar de clube, eu perguntei se tinha vaga para dois. Perguntei para eles, não para você. Achei melhor." },
    { q: "tecnico", t: "O número {numero} e o rapaz do queijo. Já me avisaram do queijo." },
    { q: "", t: "Outro ginásio, outro cheiro de verniz. A linha dos três metros fica no mesmo lugar. Isso ajuda." },
  ], choices: [
    { t: "Aprender o nome de todos até sexta", dica: "Trabalho invisível, grupo aberto", ef: { attr: { lideranca: 2 }, rel: { tecnico: 4 } }, marca: "nomes_sexta", next: V },
    { t: "Mostrar serviço já no primeiro treino", dica: "Chega chegando. Cansa", ef: { rel: { tecnico: 7 }, estado: { energia: -7 } }, next: V },
  ] },
  { id: "b2_inicio", arc: 3, quando: "semana0", when: { temporada: 5, semMarca: "mudou_clube" }, scene: { local: "quadra", pessoas: ["colega", "tecnico", "eu"] }, lines: [
    { q: "colega", t: "Chegaram nove novatos. Um perguntou se eu era do adulto. Eu disse que sim. Durou até o almoço." },
    { q: "tecnico", t: "Ano passado vocês eram a novidade. Este ano são o exemplo. É um rebaixamento, se pensar bem." },
  ], choices: [
    { t: "Mostrar o ginásio para os novatos", dica: "Inclusive o que não funciona", ef: { attr: { lideranca: 2 }, estado: { moral: 4 } }, marca: "guiou_novatos", next: V },
    { t: "Contar para eles da peneira das escolas", dica: "Você já conta melhor do que foi", ef: { estado: { moral: 6 }, rel: { colega: 3 } }, next: V },
    { t: "Ir direto treinar", dica: "Exemplo é isso também", ef: { rel: { tecnico: 5 }, estado: { energia: -4, forma: 3 } }, next: V },
  ] },
  { id: "b2_faixa", arc: 3, quando: "semana2", when: { temporada: 5, relMin: { tecnico: 45 } }, scene: { local: "quadra", pessoas: ["tecnico", "colega", "eu"] }, lines: [
    { q: "tecnico", t: "O capitão subiu de categoria. Sobrou a faixa. Perguntei no vestiário quem deveria usar. Deu empate entre você e o Bento." },
    { q: "colega", t: "Eu votei em você.", },
    { q: "tecnico", t: "Eu sei. Se ele tivesse votado nele mesmo, não tinha empate." },
    { q: "", t: "Você já usou uma dessas na {escola0}. Ela pesava mais do que parecia.", se: { marca: "capitao_eu" } },
  ], choices: [
    { t: "Aceitar a faixa", dica: "Fala com o juiz, com o técnico e com quem está mal", ef: { attr: { lideranca: 4 }, rel: { colega: 3, tecnico: 5 } }, marca: "capitao_base", next: V },
    { t: "Dar a faixa ao Bento", dica: "Ele não sabe onde pôr as mãos", ef: { rel: { colega: 15 }, attr: { lideranca: 1 } }, marca: "capitao_bento", next: V },
  ] },
  { id: "b2_tulio", arc: 3, quando: "semana6", when: { temporada: 5, geralMin: 60 }, scene: { local: "arquibancada", pessoas: ["veterano", "eu"] }, lines: [
    { q: "", t: "O homem sentado na última fila tem gelo nos dois joelhos e trinta e quatro anos. O pôster dele está no corredor. Alguém desenhou um bigode." },
    { q: "veterano", t: "Túlio. O bigode fui eu. Ficou melhor." },
    { q: "veterano", t: "O adulto treina às seis da manhã na quadra de cima. Falta gente para completar o coletivo. Falei seu nome. Não falei bem, falei que você não reclama." },
  ], choices: [
    { t: "\"Que horas eu chego?\"", dica: "Evolui mais rápido e cansa toda semana, até o fim da base", ef: { rel: { veterano: 9, tecnico: 4 }, attr: { ataque: 1, defesa: 1 } }, marca: "treina_adulto", next: V },
    { t: "\"Posso começar no segundo semestre?\"", dica: "Preserva o corpo agora", ef: { rel: { veterano: 2 }, estado: { energia: 6 } }, marca: "adulto_depois", next: V },
    { t: "\"Como estão os joelhos?\"", dica: "Ninguém pergunta isso a ele", ef: { rel: { veterano: 12 } }, marca: "joelhos_tulio", next: V },
  ] },
  { id: "b2_tulio_longe", arc: 3, quando: "semana6", when: { temporada: 5, geralMax: 59 }, scene: { local: "arquibancada", pessoas: ["veterano", "eu"] }, lines: [
    { q: "", t: "O homem na última fila tem gelo nos dois joelhos. É o capitão do adulto. Ele olha o treino de vocês como quem olha o mar." },
    { q: "veterano", t: "Você dá um passo a mais antes de receber. Eu também dava. Levei seis anos para tirar. Quer tirar em seis meses?" },
  ], choices: [
    { t: "\"Quero.\"", dica: "Ele desce a arquibancada devagar", ef: { rel: { veterano: 10 }, attr: { recepcao: 2 }, estado: { energia: -5 } }, marca: "passo_tulio", next: V },
    { t: "\"Me mostra?\"", dica: "Ele levanta o gelo e mostra", ef: { rel: { veterano: 8 }, attr: { leitura: 2 } }, marca: "passo_tulio", next: V },
  ] },
  { id: "b2_dudu_joga", arc: 3, quando: "semana10", when: { temporada: 5, semMarca: "dudu_pao" }, scene: { local: "porta", pessoas: ["amigo", "eu"] }, lines: [
    { q: "amigo", t: "Renovaram comigo. Trezentos por mês e o almoço. Minha mãe perguntou se dava para trocar o dinheiro por mais almoço." },
    { q: "amigo", t: "Eu disse que ia jogar um ano. Já é o segundo. Não conta para o fermento.", se: { marca: "dudu_escolhe" } },
    { q: "amigo", t: "Aqui do seu lado de novo. Eu fico olhando para o banco e esperando o professor gritar.", se: { noTime: "amigo" } },
    { q: "amigo", t: "Quando a gente joga contra, eu sei para onde você vai bater. Eu nunca falo para o meu técnico. Só penso alto.", se: { foraDoTime: "amigo" } },
  ], choices: [
    { t: "\"Você está bom mesmo, sabia?\"", dica: "Ele não sabe o que fazer com elogio", ef: { rel: { amigo: 10 }, estado: { moral: 5 } }, next: V },
    { t: "\"Pensa mais baixo.\"", dica: "Risada de escola", ef: { rel: { amigo: 7 }, attr: { leitura: 1 } }, next: V },
  ] },
  { id: "b2_dudu_pao", arc: 3, quando: "semana10", when: { temporada: 5, marca: "dudu_pao" }, scene: { local: "porta", pessoas: ["amigo", "eu"] }, lines: [
    { q: "amigo", t: "Patrocínio. A \"Manchete\" quer patrocinar você. O valor é um pão por dia. Vitalício. Eu fiz contrato." },
    { q: "amigo", t: "Às vezes eu fecho mais cedo e jogo com os meninos na praça. Eles me passam a bola. Eu fico vermelho." },
  ], choices: [
    { t: "Assinar o contrato do pão", dica: "Cláusula três: sem manteiga em véspera de jogo", ef: { rel: { amigo: 11 }, estado: { moral: 9 } }, marca: "patrocinio_pao", next: V },
    { t: "\"Sente falta?\"", dica: "Ele limpa a mão no avental por muito tempo", ef: { rel: { amigo: 9 }, attr: { lideranca: 1 } }, marca: "falta_dudu", next: V },
  ] },
  { id: "b2_bco", arc: 3, quando: "antes:bco", when: T5, scene: { local: "quadra", pessoas: ["colega", "eu"] }, lines: [
    { q: "colega", t: "Fiz a conta. Se a gente ganhar quatro jogos, eu volto para casa com medalha. Minha mãe já separou o prego na parede." },
    { q: "colega", t: "O homem do cachorro-quente veio falar comigo. O Caio. Perguntou da minha envergadura. Isso é bom?", se: { marca: "indicou_bento" } },
  ], next: V },
  { id: "b2_julho", arc: 3, quando: "semana21", when: T5, scene: { local: "mesa", pessoas: ["mestre", "eu"] }, lines: [
    { q: "mestre", t: "Aposentadoria é isto: três jornais e nenhuma goteira. Eu li até o horóscopo do time adversário." },
    { q: "mestre", t: "Você me ligou do banco no ano passado. Eu estava na fila do banco. Achei graça sozinho.", se: { marca: "ligou_mestre" } },
    { q: "mestre", t: "A foto da taça está na geladeira. Ao lado da conta de luz. As duas me tiram o sono.", se: { marca: "foto_mestre" } },
    { q: "mestre", t: "O garoto do apito virou capitão?", se: { marca: "capitao_base" } },
    { q: "mestre", t: "Minha vizinha tem um time de meninas na praça. Precisa de técnico. Eu disse que não. Já fui três vezes." },
  ], choices: [
    { t: "\"O senhor já é o técnico delas.\"", dica: "Ele fecha o jornal", ef: { rel: { mestre: 13 }, estado: { moral: 5 } }, marca: "mestre_volta", next: V },
    { t: "Pedir um conselho sobre o seu jogo", dica: "Ele desenha na borda do jornal", ef: { rel: { mestre: 7 }, attr: { leitura: 2 } }, marca: "conselho_mestre", next: V },
  ] },
  { id: "b2_tulio2", arc: 3, quando: "semana23", when: { temporada: 5, geralMin: 60, semMarca: "treina_adulto" }, scene: { local: "quadra", pessoas: ["veterano", "eu"] }, lines: [
    { q: "veterano", t: "Segundo semestre. Seis da manhã, quadra de cima. Eu guardei o lugar. Ninguém pediu, mas eu ia dizer que estava guardado.", se: { marca: "adulto_depois" } },
    { q: "veterano", t: "O passo a mais sumiu. Agora falta gente no coletivo do adulto. Seis da manhã.", se: { marca: "passo_tulio" } },
    { q: "veterano", t: "Os joelhos vão mal, obrigado. Por isso falta um no coletivo. Seis da manhã.", se: { marca: "joelhos_tulio" } },
    { q: "veterano", t: "Lá em cima a bola chega antes de você decidir. É a única diferença." },
  ], choices: [
    { t: "\"Vou.\"", dica: "Evolui mais rápido e cansa toda semana, até o fim da base", ef: { rel: { veterano: 8 }, attr: { velocidade: 1, leitura: 1 } }, marca: "treina_adulto", next: V },
    { t: "\"Quero terminar o que comecei aqui embaixo.\"", dica: "O time agradece. Túlio respeita", ef: { rel: { veterano: 4, tecnico: 6, colega: 5 } }, marca: "ficou_embaixo", next: V },
  ] },
  { id: "b2_bng", arc: 3, quando: "antes:bng", when: T5, scene: { local: "rede", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "O Cais renovou comigo. O papel tinha a palavra \"promessa\" três vezes. Eu contei.", se: { clubeNao: "cais" } },
    { q: "rival", t: "Você reparou que a gente não briga desde março? O pessoal está preocupado.", se: { clube: "cais" } },
    { q: "rival", t: "Parei de vomitar. Agora eu só não durmo. O médico chamou de progresso.", se: { marca: "vitor_medico" } },
    { q: "rival", t: "Meu pai veio ver o jogo e ficou até o fim. Não falou nada. Trouxe um casaco." },
  ], choices: [
    { t: "\"Veste o casaco.\"", dica: "Conselho pequeno, na hora certa", ef: { rel: { rival: 9 } }, next: V },
    { t: "\"Vamos dar trabalho para ele assistir, então.\"", dica: "Os dois jogam melhor", ef: { rel: { rival: 6 }, estado: { moral: 7, forma: 3 } }, next: V },
  ] },
  { id: "b2_choque", arc: 3, quando: "semana28", when: { temporada: 5, marca: "treina_adulto" }, scene: { local: "quadra", pessoas: ["veterano", "tecnico", "eu"] }, lines: [
    { q: "veterano", t: "Amistoso do adulto hoje à noite. Dois ponteiros com virose. Tem uma camisa sobrando e ela é do seu tamanho." },
    { q: "tecnico", t: "Sábado tem decisão de vaga aqui embaixo. Eu não vou dizer o que fazer. Vou dizer que sábado é depois de amanhã." },
  ], choices: [
    { t: "Jogar com o adulto hoje", dica: "Primeiro ponto entre os grandes. Chega moído no sábado", ef: { rel: { veterano: 8, tecnico: -4 }, attr: { frieza: 2, ataque: 1 }, estado: { energia: -20, moral: 8 } }, marca: "estreou_adulto", next: V },
    { t: "Guardar o corpo para sábado", dica: "O time da base percebe", ef: { rel: { tecnico: 9, colega: 6 }, estado: { energia: 6 } }, marca: "guardou_sabado", next: V },
    { t: "Só assistir do banco do adulto", dica: "Meio-termo que ensina", ef: { attr: { leitura: 2 }, rel: { veterano: 3 }, estado: { energia: -5 } }, next: V },
  ] },
  { id: "b2_titulo", arc: 3, quando: "titulo", when: T5, scene: { local: "quadra", pessoas: ["tecnico", "colega", "eu"] }, lines: [
    { q: "colega", t: "O prego! Minha mãe vai usar o prego!", a: "win" },
    { q: "tecnico", t: "O capitão levanta. É a regra. Eu não faço as regras. Mentira, essa eu fiz.", se: { marca: "capitao_base" } },
    { q: "tecnico", t: "Bento, levanta isso direito. É uma taça, não é um saco de milho.", se: { marca: "capitao_bento" } },
  ], next: V },
  { id: "b2_fora", arc: 3, quando: "fora", when: T5, scene: { local: "arquibancada", pessoas: ["colega", "eu"] }, lines: [
    { q: "colega", t: "O prego continua lá. Minha mãe pendurou o calendário nele. Disse que é provisório." },
    { q: "colega", t: "Você não vai falar nada? Eu trouxe queijo para o caso de você não falar nada." },
  ], choices: [
    { t: "Comer o queijo em silêncio", dica: "Funciona, por algum motivo", ef: { rel: { colega: 8 }, estado: { moral: 7 } }, next: V },
    { t: "Repassar o jogo ponto a ponto", dica: "O caderno do banco volta a circular", ef: { attr: { leitura: 2 }, rel: { colega: 4 } }, next: V },
  ] },
  { id: "b2_niver", arc: 3, quando: "aniversario", when: T5, scene: { local: "porta", pessoas: ["pai", "eu"] }, lines: [
    { q: "", t: "Você abre a porta do ginásio e ele está ali, de camisa passada, segurando uma forma de bolo com as duas mãos." },
    { q: "pai", t: "{idade} anos. Troquei de turno. Vim de ônibus. O bolo veio no colo. Um senhor quis comprar.", se: { longe: true } },
    { q: "pai", t: "{idade} anos. Eu ia esperar você em casa. Não aguentei.", se: { longe: false } },
    { q: "pai", t: "Você ligou quase todos os domingos. Eu anoto no calendário. Não é cobrança. É coleção.", se: { marca: "ligo_domingo" } },
  ], next: V },
  { id: "b2_fim_adulto", arc: 3, quando: "fim", when: { temporada: 5, marca: "treina_adulto" }, scene: { local: "arquibancada", pessoas: ["veterano", "eu"] }, lines: [
    { q: "veterano", t: "Você chegou atrasado uma vez no ano. Quarenta segundos. Eu contei porque não tinha mais nada para reclamar." },
    { q: "veterano", t: "Falta um ano de base. É o pior. Todo mundo começa a jogar para quem está assistindo. Não faz isso." },
  ], next: V },
  { id: "b2_fim", arc: 3, quando: "fim", when: { temporada: 5, semMarca: "treina_adulto" }, scene: { local: "arquibancada", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Falta um ano. Depois dele a porta é outra, e quem abre não sou eu." },
    { q: "tecnico", t: "Eu escrevi um relatório sobre você. Antes eu mandava só os números. Este tem uma frase no fim." },
    { q: "", t: "Ele não diz qual é a frase." },
  ], next: V },
];
