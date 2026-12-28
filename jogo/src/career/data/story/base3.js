// Terceiro ano de base ("Quem abre a porta"), eventos soltos dos três anos e cenas de lesão na base.
const T6 = { temporada: 6 }, V = "CENTRAL", LES = { lesionado: true };
export const BASE3 = [
  { id: "b3_inicio", arc: 3, quando: "semana0", when: T6, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Sub-21. Último andar da base. No fim do ano o elevador para e alguém tem que descer." },
    { q: "tecnico", t: "Trinta garotos, quatro vagas no adulto. Eu preferia não saber fazer essa conta." },
    { q: "tecnico", t: "Você mudou de clube uma vez. Então já sabe que quadra é igual em todo lugar. O que muda é quem espera você no fim do treino.", se: { marca: "mudou_clube" } },
  ], choices: [
    { t: "\"Eu quero uma das quatro.\"", dica: "Dito em voz alta, vira compromisso", ef: { attr: { frieza: 2 }, rel: { tecnico: 4 } }, marca: "uma_das_quatro", next: V },
    { t: "\"E os vinte e seis?\"", dica: "Ele também pensa neles", ef: { attr: { lideranca: 2 }, rel: { tecnico: 6 } }, marca: "vinte_seis", next: V },
  ] },
  { id: "b3_adulto", arc: 3, quando: "semana3", when: { temporada: 6, geralMin: 62, semMarca: "treina_adulto" }, scene: { local: "quadra", pessoas: ["veterano", "eu"] }, lines: [
    { q: "veterano", t: "Última chamada para a quadra de cima. Depois de março a turma fecha e eu fico sem assunto com você." },
    { q: "veterano", t: "Você disse que queria terminar o que começou lá embaixo. Terminou?", se: { marca: "ficou_embaixo" } },
  ], choices: [
    { t: "Subir a escada com ele", dica: "Evolui mais rápido e cansa toda semana, até o fim da base", ef: { rel: { veterano: 8 }, attr: { leitura: 1, ataque: 1 } }, marca: "treina_adulto", next: V },
    { t: "Continuar na base, inteiro", dica: "Menos vitrine, mais perna", ef: { estado: { energia: 10, forma: 5 }, rel: { tecnico: 4 } }, next: V },
  ] },
  { id: "b3_caio", arc: 3, quando: "semana6", when: T6, scene: { local: "mesa", pessoas: ["olheiro", "pai", "eu"] }, lines: [
    { q: "olheiro", t: "Eu parei de ser olheiro em janeiro. Agora sou empresário. A diferença é o cartão." },
    { q: "olheiro", t: "Dez por cento do primeiro contrato. Em troca eu falo com quem você não tem o telefone." },
    { q: "pai", t: "Dez por cento de quê, exatamente? Eu só quero entender o \"quê\"." },
    { q: "olheiro", t: "Você prometeu uma resposta há três anos. Eu tenho boa memória e pouca pressa.", se: { marca: "prometeu_caio" } },
    { q: "olheiro", t: "Já fechei com o Bento. Ele me pagou o café com queijo.", se: { marca: "indicou_bento" } },
  ], choices: [
    { t: "Assinar com o Caio", dica: "Mais portas. E alguém com interesse nelas", ef: { rel: { olheiro: 15, pai: -4 } }, marca: "agente_caio", next: V },
    { t: "\"Meu pai lê tudo primeiro.\"", dica: "Mais lento. Ninguém assina no escuro", ef: { rel: { pai: 13, olheiro: 2 } }, marca: "agente_pai", next: V },
    { t: "\"Eu falo por mim.\"", dica: "Livre e sozinho na mesa", ef: { rel: { olheiro: -8 }, attr: { frieza: 2, lideranca: 1 } }, marca: "agente_nenhum", next: V },
  ] },
  { id: "b3_novato", arc: 3, quando: "semana10", when: T6, scene: { local: "quarto", pessoas: ["zelador", "colega", "eu"] }, lines: [
    { q: "zelador", t: "Tem um garoto de quinze anos no quarto nove. Não desceu para jantar em três dias. Diz que não tem fome." },
    { q: "colega", t: "A mala dele está em cima da cama. Fechada. Eu conheço essa mala." },
    { q: "", t: "O Bento olha para você. Você olha para a hora. Quatro da manhã parece longe e perto.", se: { longe: true } },
  ], choices: [
    { t: "Levar o jantar e não fazer perguntas", dica: "Ele come depois que você sai", ef: { attr: { lideranca: 2 }, rel: { zelador: 9 } }, marca: "jantar_nove", next: V },
    { t: "Deixar o Bento ir. Ele sabe o caminho", dica: "O Bento fica lá até amanhecer", ef: { rel: { colega: 11 } }, marca: "bento_nove", next: V },
    { t: "Emprestar o telefone ao garoto", dica: "Uma ligação resolve metade", ef: { attr: { lideranca: 1 }, rel: { zelador: 5, colega: 4 }, estado: { moral: 5 } }, marca: "fone_nove", next: V },
  ] },
  { id: "b3_bef", arc: 3, quando: "antes:bef", when: T6, scene: { local: "arquibancada", pessoas: ["mestre", "pai", "eu"] }, lines: [
    { q: "mestre", t: "Vim com as meninas do meu time. Onze anos a mais nova. Ela disse que você saca \"direitinho\"." , se: { marca: "mestre_volta" } },
    { q: "mestre", t: "Comprei ingresso. Primeira vez na vida que eu pago para entrar num ginásio. Achei caro." },
    { q: "pai", t: "A gente sentou junto sem querer. Ele grita, eu fecho os olhos. Dá um torcedor inteiro." },
  ], next: V },
  { id: "b3_bento", arc: 3, quando: "semana15", when: T6, scene: { local: "quarto", pessoas: ["colega", "eu"] }, lines: [
    { q: "colega", t: "Me ofereceram um lugar. Série C, no interior. Pouco dinheiro, mas é adulto. É agora ou eles pegam outro em agosto." },
    { q: "colega", t: "Se eu ficar, posso ser um dos quatro. Ou um dos vinte e seis.", se: { marca: "vinte_seis" } },
    { q: "colega", t: "Eu ainda devo a você um mês de ajuda de custo. Isso entra na conta?", se: { marca: "bento_dinheiro" } },
    { q: "colega", t: "O que você faria? Não responde rápido." },
  ], choices: [
    { t: "\"Fica até novembro. Termina com a gente.\"", dica: "Você quer. Talvez ele também", ef: { rel: { colega: 7 }, estado: { moral: 5 } }, marca: "bento_fica", next: V },
    { t: "\"Pede para eles esperarem dezembro.\"", dica: "Ninguém tinha pensado em pedir", ef: { attr: { leitura: 1, lideranca: 1 }, rel: { colega: 10 } }, marca: "bento_espera", next: V },
    { t: "\"O que o seu pai acha?\"", dica: "Ele pega o telefone na mesma hora", ef: { rel: { colega: 9 } }, marca: "bento_pai", next: V },
  ] },
  { id: "b3_bento_fim", arc: 3, quando: "semana17", when: T6, scene: { local: "quadra", pessoas: ["colega", "eu"] }, lines: [
    { q: "colega", t: "Fico. Falei não para a Série C. Minha mão tremeu. Se der errado a culpa é sua e a gente continua amigo.", se: { marca: "bento_fica" } },
    { q: "colega", t: "Eles esperam até dezembro! Era só pedir! Por que ninguém ensina isso?", a: "win", se: { marca: "bento_espera" } },
    { q: "colega", t: "Meu pai disse: \"termina a roça antes de vender a colheita\". Então eu termino.", se: { marca: "bento_pai" } },
  ], next: V },
  { id: "b3_ferias", arc: 3, quando: "semana21", when: T6, scene: { local: "arquibancada", pessoas: ["amigo", "ravi", "eu"] }, lines: [
    { q: "ravi", t: "Terminei a escola. Fiz peneira em dois clubes. Um falou \"não\". O outro falou \"não\" com educação." },
    { q: "ravi", t: "Tem um terceiro em agosto. É em Salinas. Eu ando dormindo com a bola." },
    { q: "amigo", t: "Eu disse para ele que a \"Manchete\" contrata. Ele ofendeu o meu pão.", se: { marca: "dudu_pao" } },
    { q: "amigo", t: "Eu disse para ele: eu passei. Se eu passei, a ciência está errada e qualquer um passa.", se: { semMarca: "dudu_pao" } },
  ], choices: [
    { t: "Treinar com o Ravi as duas semanas", dica: "Suas férias viram as dele", ef: { rel: { ravi: 15 }, estado: { energia: -12 }, attr: { lideranca: 2 } }, marca: "ferias_ravi", next: V },
    { t: "Ligar para alguém em Salinas", dica: "Um favor. Fica devendo outro", ef: { rel: { ravi: 9, olheiro: 3 } }, marca: "ligou_salinas", next: V },
    { t: "Contar todos os \"nãos\" que você já ouviu", dica: "A lista é maior do que ele pensava", ef: { rel: { ravi: 11, amigo: 3 }, estado: { moral: 5 } }, marca: "lista_naos", next: V },
  ] },
  { id: "b3_ravi", arc: 3, quando: "semana25", when: T6, scene: { local: "porta", pessoas: ["ravi", "eu"] }, lines: [
    { q: "ravi", t: "Passei. Eu passei! O homem disse meu nome e eu falei \"presente\". Presente! Como na escola!", a: "win" },
    { q: "ravi", t: "Saquei igual a gente treinou. Os três primeiros na rede. O quarto não.", se: { marca: "ferias_ravi" } },
    { q: "ravi", t: "Ninguém lá comentou da sua ligação. Só me olharam um pouco mais. Obrigado, eu acho.", se: { marca: "ligou_salinas" } },
    { q: "ravi", t: "Decorei a sua lista. Na fila eu fiquei repetindo. Um cara do lado pediu cópia.", se: { marca: "lista_naos" } },
    { q: "ravi", t: "Deixei a sua coisa com um menino da oitava série. Ele tem o joelho ralado e fala demais. Vai dar certo.", se: { marca: "passou_faixa" } },
  ], next: V },
  { id: "b3_bng", arc: 3, quando: "antes:bng", when: T6, scene: { local: "quadra", pessoas: ["tecnico", "colega", "eu"] }, lines: [
    { q: "tecnico", t: "Nas arquibancadas vai ter gente de terno. Joguem como se fosse terça-feira." },
    { q: "colega", t: "Terça eu joguei mal." },
    { q: "tecnico", t: "Então como se fosse quarta." },
  ], next: V },
  { id: "b3_vitor", arc: 3, quando: "semana30", when: T6, scene: { local: "rede", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "Recebi uma proposta de fora. Outro país. Meu pai comprou um dicionário. Ele lê em voz alta no jantar." },
    { q: "rival", t: "Eu não sei quem eu sou quando você não está do outro lado. Isso é ridículo. Falei com o médico. Ele também achou.", se: { relMin: { rival: 70 } } },
    { q: "rival", t: "Pensei que ia ficar feliz de contar isso para você. Ficou estranho no meio.", se: { relMax: { rival: 69 } } },
    { q: "rival", t: "O colete azul vai na mala. Se não couber, eu tiro um casaco.", se: { marca: "colete_vitor" } },
  ], choices: [
    { t: "\"Vai. Eu alcanço.\"", dica: "Ele acredita. É o problema dele", ef: { rel: { rival: 12 }, attr: { frieza: 2 } }, marca: "vitor_vai", next: V },
    { t: "\"Fica mais um ano. Ainda falta eu ganhar de você direito.\"", dica: "Ele pensa mais do que deveria", ef: { rel: { rival: 10 }, estado: { moral: 5 } }, marca: "vitor_fica", next: V },
    { t: "\"O que você quer, sem o seu pai na sala?\"", dica: "Pergunta que ninguém fez a ele", ef: { rel: { rival: 15 }, attr: { leitura: 1 } }, marca: "vitor_quer", next: V },
  ] },
  { id: "b3_titulo", arc: 3, quando: "titulo", when: T6, scene: { local: "quadra", pessoas: ["veterano", "colega", "eu"] }, lines: [
    { q: "veterano", t: "Quinze anos de adulto e três taças. Você tem quantas? Não responde. Deixa eu gostar de você." },
    { q: "colega", t: "O calendário vai sair do prego. O calendário vai para a cozinha!", a: "win" },
  ], next: V },
  { id: "b3_fora", arc: 3, quando: "fora", when: T6, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Os homens de terno foram embora no terceiro set. Um ficou. Ficou para ver o que você fazia depois de perder." },
    { q: "tecnico", t: "Você juntou as bolas. Ele escreveu alguma coisa." },
  ], choices: [
    { t: "\"Qual deles?\"", dica: "Ele não aponta. Educação", ef: { attr: { leitura: 1 }, rel: { tecnico: 3 } }, next: V },
    { t: "Terminar de juntar as bolas", dica: "Faltavam quatro", ef: { rel: { tecnico: 8 }, attr: { lideranca: 1 } }, marca: "juntou_bolas", next: V },
  ] },
  { id: "b3_niver", arc: 3, quando: "aniversario", when: T6, scene: { local: "quarto", pessoas: ["colega", "zelador", "pai", "eu"] }, lines: [
    { q: "colega", t: "{idade} anos. Último aniversário aqui. Fiz dois bolos. Um com queijo e outro para quem não entende de bolo.", a: "win" },
    { q: "pai", t: "Sua avó gravou uma mensagem. São seis minutos. Ela esqueceu de desligar. No final dá para ouvir a novela." },
    { q: "zelador", t: "Jantar às sete. Hoje eu desliguei o relógio." },
  ], next: V },
  { id: "b3_quatro", arc: 3, quando: "semana38", when: { temporada: 6, geralMin: 58 }, scene: { local: "porta", pessoas: ["tecnico", "colega", "eu"] }, lines: [
    { q: "", t: "Um papel preso com fita na porta. Quatro nomes. Vinte e poucos garotos na frente, e um silêncio que dá para medir." },
    { q: "colega", t: "Lê você. Eu não enxergo sem ler." },
    { q: "", t: "Seu nome é o segundo. O do Bento é o quarto. Está escrito errado, com dois tês.", },
    { q: "tecnico", t: "Você perguntou dos vinte e seis. Arrumei lugar para dezenove. Os outros sete estão com o Nivaldo, fazendo matrícula.", se: { marca: "vinte_seis" } },
    { q: "tecnico", t: "Você pediu uma das quatro em fevereiro. Eu anotei a data.", se: { marca: "uma_das_quatro" } },
  ], choices: [
    { t: "Abraçar o Bento", dica: "Ele levanta você do chão", ef: { rel: { colega: 14 }, estado: { moral: 10 } }, marca: "abracou_bento", next: V },
    { t: "Ir falar com quem não estava na lista", dica: "Os piores dez minutos do ano. Alguém tinha que ir", ef: { attr: { lideranca: 3 }, rel: { tecnico: 8 } }, marca: "falou_lista", next: V },
    { t: "Ligar para o seu pai", dica: "Ele não fala. Dá para ouvir o quintal", ef: { rel: { pai: 14 }, estado: { moral: 8 } }, marca: "ligou_lista", next: V },
  ] },
  { id: "b3_lapis", arc: 3, quando: "semana38", when: { temporada: 6, geralMax: 57 }, scene: { local: "porta", pessoas: ["tecnico", "colega", "eu"] }, lines: [
    { q: "", t: "Um papel preso com fita na porta. Quatro nomes. O do Bento é o quarto, com dois tês. O seu não está." },
    { q: "colega", t: "Lê de novo. Lê embaixo." },
    { q: "", t: "Embaixo dos quatro, a lápis, tem um quinto nome. É o seu." },
    { q: "tecnico", t: "Três meses de experiência. Foi o que eu consegui. Lápis apaga, mas também dá para passar caneta por cima." },
    { q: "tecnico", t: "Você perguntou dos vinte e seis. Agora são vinte e cinco.", se: { marca: "vinte_seis" } },
  ], choices: [
    { t: "\"Me empresta uma caneta.\"", dica: "O Bento ri primeiro. O técnico depois", ef: { attr: { frieza: 2 }, rel: { tecnico: 7, colega: 5 }, estado: { moral: 6 } }, marca: "lista_lapis", next: V },
    { t: "Ligar para o seu pai", dica: "Ele pergunta a marca do lápis", ef: { rel: { pai: 12 }, estado: { moral: 8 } }, marca: "lista_lapis", next: V },
  ] },
  { id: "b3_fim_taca", arc: 3, quando: "fim", when: { temporada: 6, titulosMin: 1 }, scene: { local: "quarto", pessoas: ["zelador", "eu"] }, lines: [
    { q: "zelador", t: "A despensa está sem lugar para o arroz. Reclamei com a diretoria. Eles pediram para eu reclamar mais vezes." },
    { q: "zelador", t: "Agora sim eu preciso da chave." },
  ], next: "b3_escada" },
  { id: "b3_fim", arc: 3, quando: "fim", when: { temporada: 6, titulosMax: 0 }, scene: { local: "quarto", pessoas: ["zelador", "eu"] }, lines: [
    { q: "zelador", t: "O arroz continua com a prateleira inteira. Não tem problema. O arroz também esperou o ano todo." },
    { q: "zelador", t: "Agora sim eu preciso da chave." },
  ], next: "b3_escada" },
  { id: "b3_escada", arc: 3, scene: { local: "porta", pessoas: ["veterano", "pai", "eu"] }, lines: [
    { q: "veterano", t: "São onze degraus até a quadra de cima. Eu contei hoje, por causa do joelho." },
    { q: "veterano", t: "Você já subiu essa escada muitas vezes. Hoje é diferente: você não precisa descer depois.", se: { marca: "treina_adulto" } },
    { q: "veterano", t: "Você nunca quis subir antes da hora. Achei que era medo. Era educação.", se: { semMarca: "treina_adulto" } },
    { q: "pai", t: "Eu cheguei às quatro para garantir. De novo.", se: { longe: true } },
    { q: "pai", t: "Perguntei uma vez se você tinha comido e você mentiu. Hoje eu trouxe três pães e não vou perguntar.", se: { marca: "mentiu_cafe" } },
    { q: "pai", t: "Trouxe três pães. Um é para o moço do joelho.", se: { semMarca: "mentiu_cafe" } },
    { q: "", t: "Lá em cima alguém bate uma bola no chão. Três vezes, pausa, três vezes. Está esperando." },
  ], choices: [
    { t: "Subir de dois em dois", dica: "Pressa boa", ef: { attr: { frieza: 1 }, estado: { moral: 8 } }, marca: "subiu_rapido", next: V },
    { t: "Subir no passo do Túlio", dica: "Onze degraus, uma conversa", ef: { rel: { veterano: 12 }, attr: { lideranca: 1 } }, marca: "subiu_tulio", next: V },
    { t: "Dar um pão ao Túlio e o outro ao seu pai", dica: "A escada pode esperar um minuto", ef: { rel: { pai: 10, veterano: 6 } }, marca: "tres_paes", next: V },
  ] },
  // ------------------------------------------------ eventos da base
  { id: "eb_queijo", quando: "evento", scene: { local: "quarto", pessoas: ["zelador", "colega", "eu"] }, lines: [{ q: "zelador", t: "Fiscalização. Alguém denunciou um cheiro. Eu tenho nariz há sessenta anos e sei o que é um queijo." }], choices: [
    { t: "\"É meu.\"", dica: "O Bento fica devendo", ef: { rel: { colega: 8, zelador: -2 } }, next: V }, { t: "Oferecer um pedaço", dica: "Ele fecha a porta por dentro", ef: { rel: { zelador: 9, colega: 3 }, estado: { moral: 4 } }, next: V }] },
  { id: "eb_banho", quando: "evento", when: { longe: true }, scene: { local: "quarto", pessoas: ["colega", "eu"] }, lines: [{ q: "colega", t: "A caldeira morreu. A água está a uns quatro graus. O pessoal do corredor abriu uma lista de apostas." }], choices: [
    { t: "Entrar primeiro", dica: "Gritos. Respeito", ef: { attr: { frieza: 1 }, estado: { moral: 4, energia: -3 } }, next: V }, { t: "Apostar no Bento", dica: "Ele nem pisca. Vocês dividem o prêmio", ef: { rel: { colega: 7 }, estado: { moral: 6 } }, next: V }] },
  { id: "eb_carta", quando: "evento", when: { longe: true }, scene: { local: "quarto", pessoas: ["zelador", "eu"] }, lines: [{ q: "zelador", t: "Carta. De papel. Letra tremida. Diz \"para o meu neto da bola\". Só pode ser você." }], choices: [
    { t: "Ler na hora", dica: "Meia página sobre o gato do vizinho", ef: { rel: { pai: 5 }, estado: { moral: 9 } }, next: V }, { t: "Responder também no papel", dica: "Ela mostra para as enfermeiras", ef: { rel: { pai: 8 }, estado: { moral: 5, energia: -2 } }, next: V }] },
  { id: "eb_trote", quando: "evento", when: { temporada: 4 }, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [{ q: "tecnico", t: "Os mais velhos mandaram você lavar os coletes. É tradição. Também é trinta e dois coletes." }], choices: [
    { t: "Lavar todos", dica: "Ombro dolorido, conta zerada", ef: { rel: { tecnico: 5 }, estado: { energia: -7 }, attr: { resistencia: 1 } }, next: V }, { t: "Lavar e trocar os números das etiquetas", dica: "Vingança limpa", ef: { estado: { moral: 9, energia: -5 }, rel: { colega: 5 } }, next: V }] },
  { id: "eb_onibus", quando: "evento", scene: { local: "porta", pessoas: ["colega", "tecnico", "eu"] }, lines: [{ q: "tecnico", t: "O ônibus quebrou. O guincho vem em três horas. Temos dezesseis atletas e um posto de gasolina." }], choices: [
    { t: "Jogar com a rede amarrada na bomba d'água", dica: "O frentista entra de líbero", ef: { attr: { defesa: 1 }, estado: { moral: 9, energia: -5 } }, next: V }, { t: "Dormir em cima das malas", dica: "Não é confortável. É sono", ef: { estado: { energia: 7 } }, next: V }] },
  { id: "eb_autografo", quando: "evento", when: { temporadaMin: 5 }, scene: { local: "porta", pessoas: ["pai", "eu"] }, lines: [{ q: "pai", t: "Um menino pediu o seu autógrafo. Eu disse que você estava no treino. Ele pediu o meu. Eu assinei." }], choices: [
    { t: "\"Assinou como?\"", dica: "\"Pai do {camisa}\"", ef: { rel: { pai: 9 }, estado: { moral: 5 } }, next: V }, { t: "Ir atrás do menino", dica: "Ele ganha dois", ef: { attr: { lideranca: 1 }, estado: { moral: 7 } }, next: V }] },
  { id: "eb_video", quando: "evento", scene: { local: "mesa", pessoas: ["tecnico", "eu"] }, lines: [{ q: "tecnico", t: "Separei doze lances seus. Em onze você faz a mesma coisa. No décimo segundo você faz outra e dá certo." }], choices: [
    { t: "Ver o décimo segundo dez vezes", dica: "A ideia fica", ef: { attr: { leitura: 1 }, rel: { tecnico: 5 } }, next: V }, { t: "Ver os onze", dica: "Dói mais e serve mais", ef: { attr: { leitura: 2 }, estado: { moral: -3 } }, next: V }] },
  { id: "eb_tulio", quando: "evento", when: { temporadaMin: 5 }, scene: { local: "arquibancada", pessoas: ["veterano", "eu"] }, lines: [{ q: "veterano", t: "Quer um conselho? Não guarda gelo no congelador da cozinha. O cozinheiro faz suco com ele." }], choices: [
    { t: "\"E um conselho de vôlei?\"", dica: "\"Alonga. Pronto, acabou\"", ef: { rel: { veterano: 5 }, attr: { resistencia: 1 } }, next: V }, { t: "Ajudar com o gelo", dica: "Ele conta de um jogo de 2012", ef: { rel: { veterano: 8 }, attr: { frieza: 1 } }, next: V }] },
  { id: "eb_dinheiro", quando: "evento", when: { dinheiroMin: 600 }, scene: { local: "arquibancada", pessoas: ["amigo", "eu"] }, lines: [{ q: "amigo", t: "Você está guardando dinheiro? Quem é você? Na escola você me devia um lanche desde a sétima série." }], choices: [
    { t: "Pagar o lanche, com juros", dica: "Ele emoldura a nota", ef: { rel: { amigo: 9 }, estado: { moral: 5 } }, next: V }, { t: "\"Está sob análise jurídica.\"", dica: "O Dudu nomeia a mãe dele advogada", ef: { rel: { amigo: 5 }, estado: { moral: 7 } }, next: V }] },
  { id: "eb_vitor", quando: "evento", scene: { local: "arquibancada", pessoas: ["rival", "eu"] }, lines: [{ q: "rival", t: "Eu assisto aos seus jogos no mudo. O narrador gosta demais de você." }], choices: [
    { t: "\"Eu assisto aos seus com som. Ele tem dó.\"", dica: "Golpe limpo", ef: { rel: { rival: 6 }, estado: { moral: 4 } }, next: V }, { t: "\"O que você viu?\"", dica: "Ele vê bem. Sempre viu", ef: { rel: { rival: 5 }, attr: { leitura: 1 } }, next: V }] },
  { id: "eb_prova", quando: "evento", when: { escolarMax: 5.4 }, scene: { local: "mesa", pessoas: ["nivaldo", "eu"] }, lines: [{ q: "nivaldo", t: "Sua nota chegou até mim. Notas viajam. Esta veio de carona, com vergonha." }], choices: [
    { t: "Estudar a noite toda", dica: "Sobe a nota, some o sono", ef: { estado: { escolar: 1.4, energia: -10 }, rel: { nivaldo: 6 } }, next: V }, { t: "Pedir um resumo por telefone", dica: "Uma hora de ligação. Vale", ef: { estado: { escolar: 0.7 }, rel: { nivaldo: 3 } }, next: V }] },
  { id: "eb_folga", quando: "evento", when: { energiaMax: 40 }, scene: { local: "quarto", pessoas: ["zelador", "eu"] }, lines: [{ q: "zelador", t: "Você dormiu em pé na fila do feijão. O feijão reparou. Tranquei o seu tênis no armário." }], choices: [
    { t: "Aceitar e dormir", dica: "Doze horas seguidas", ef: { estado: { energia: 16 }, rel: { zelador: 5 } }, next: V }, { t: "Treinar descalço", dica: "O técnico balança a cabeça, por dois motivos", ef: { attr: { resistencia: 1 }, estado: { energia: -5 }, rel: { tecnico: 3 } }, next: V }] },
  { id: "eb_saudade", quando: "evento", when: { longe: true, moralMax: 40 }, scene: { local: "arquibancada", pessoas: ["colega", "eu"] }, lines: [{ q: "colega", t: "Você está olhando para a tabela do ônibus. Todo mundo olha. Eu já sei de cor. Quer que eu recite?" }], choices: [
    { t: "Deixar ele recitar", dica: "Quarenta cidades. Na trigésima você ri", ef: { rel: { colega: 7 }, estado: { moral: 13 } }, next: V }, { t: "Ligar para casa agora", dica: "Seu pai atende antes de tocar", ef: { rel: { pai: 7 }, estado: { moral: 11 } }, next: V }] },
  // ------------------------------------------------ lesão na base
  { id: "lb_dia", quando: "lesao", scene: { local: "quadra", pessoas: ["tecnico", "colega", "eu"] }, lines: [
    { q: "tecnico", t: "Não levanta. Eu sei que você consegue. Não é esse o assunto." }, { q: "colega", t: "Eu levo a mochila dele. E o tênis. E ele, se precisar." },
  ], choices: [
    { t: "Fazer a fisioterapia direito, sem heroísmo", dica: "Chato e certo", ef: { rel: { tecnico: 6 }, attr: { resistencia: 1 } }, next: V }, { t: "Ficar no banco com uma prancheta", dica: "Vira auxiliar por uns dias", ef: { attr: { leitura: 2 }, rel: { tecnico: 3 } }, next: V }, { t: "\"Avisa meu pai com calma.\"", dica: "O Bento avisa sem calma nenhuma", ef: { rel: { pai: 6, colega: 4 } }, next: V },
  ] },
  { id: "lb_parado", quando: "evento", when: LES, scene: { local: "quarto", pessoas: ["zelador", "eu"] }, lines: [{ q: "zelador", t: "Já que está parado, descasca batata. Sentado. Batata não força tornozelo." }], choices: [
    { t: "Descascar", dica: "Duas horas de histórias do alojamento", ef: { rel: { zelador: 10 }, estado: { moral: 6 } }, next: V }, { t: "Descascar assistindo a vídeo do adversário", dica: "Um olho em cada coisa. Um corte pequeno", ef: { attr: { leitura: 1 }, rel: { zelador: 5 } }, next: V }] },
  { id: "lb_volta", quando: "volta", scene: { local: "quadra", pessoas: ["colega", "tecnico", "eu"] }, lines: [
    { q: "colega", t: "Voltou! Eu guardei o seu lugar no ônibus com uma melancia. Ninguém discute com uma melancia.", a: "win" }, { q: "tecnico", t: "Devagar. Meia hora hoje. Se você pedir mais, vira vinte minutos." },
  ], next: V },
];
