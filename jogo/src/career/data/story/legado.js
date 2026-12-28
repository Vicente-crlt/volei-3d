// Arco 8, "Legado": dos 33 anos em diante. O corpo negocia, chega o Juca, a pessoa decide quando parar. l8_adeus começa quando ela se aposenta.
const V = "CENTRAL", N = { novato: true }, com = (i, o = {}) => ({ idadeMin: i, ...o });
export const LEGADO = [
  { id: "l8_anuncio", arc: 8, quando: "semana0", when: com(33, { marca: "ultimo_ano" }), scene: { local: "vestiario", pessoas: ["tecnico", "eu"] }, lines: [{ q: "tecnico", t: "Então é o último ano mesmo. Eu não vou fazer discurso. Vou fazer treino. Às oito." }], next: V },
  { id: "l8_juca", arc: 8, quando: "semana0", when: com(33, N), scene: { local: "vestiario", pessoas: ["novato", "tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Esse é o Juca. Tem dezenove anos e joga na sua posição. Isso não é um recado. É só a tabela de contratações." },
    { q: "novato", t: "Eu tinha seu pôster no quarto. Tinha. Minha mãe pintou a parede." },
    { q: "novato", t: "Treinei o ano inteiro para tomar a sua vaga. Quer dizer. Uma vaga. Qualquer vaga." },
    { q: "tecnico", t: "Você entrou aqui dizendo a mesma coisa para o Túlio. Ele me contou rindo.", se: { marca: "vim_tomar_vaga" } },
  ], choices: [
    { t: "\"Senta aqui do lado. Esse armário range.\"", dica: "Ele vai perguntar tudo. Tudo mesmo", ef: { rel: { novato: 12 }, attr: { lideranca: 2 }, estado: { energia: -4 } }, marca: "mentor", next: V },
    { t: "\"Boa sorte com a vaga.\"", dica: "Ele entende. Treina dobrado", ef: { rel: { novato: -3 }, attr: { frieza: 2 }, estado: { moral: 4 } }, marca: "juca_rival", next: V },
    { t: "Dar a ele a etiqueta que você arrancou da porta", dica: "Dá azar arrancar. Dar, ninguém sabe", ef: { rel: { novato: 9 }, estado: { moral: 7 } }, marca: "juca_etiqueta", next: V },
  ] },
  { id: "l8_perguntas", arc: 8, quando: "semana9", when: com(33, { ...N, marca: "mentor" }), scene: { local: "quadra", pessoas: ["novato", "eu"] }, lines: [
    { q: "novato", t: "Fiz uma lista. Pergunta um: como você sabe para onde o bloqueio vai? Pergunta dois: você dorme antes de jogo? Pergunta três é sobre meias." },
    { q: "novato", t: "O Bento disse que você também tinha uma lista na escola. Só de \"nãos\".", se: { marca: "lista_naos" } },
  ], choices: [
    { t: "Responder a primeira na rede, com bola", dica: "Uma hora. Os dois aprendem", ef: { attr: { leitura: 2 }, rel: { novato: 7 }, estado: { energia: -6 } }, marca: "juca_rede", next: V },
    { t: "Responder só a das meias", dica: "É a mais importante e ele não acredita", ef: { rel: { novato: 6 }, estado: { moral: 6 } }, marca: "juca_meias", next: V },
  ] },
  { id: "l8_duelo", arc: 8, quando: "semana9", when: com(33, { ...N, marca: "juca_rival" }), scene: { local: "quadra", pessoas: ["novato", "eu"] }, lines: [
    { q: "novato", t: "Hoje eu ganhei de você no salto. Dois centímetros. O preparador mediu três vezes porque eu pedi." },
  ], choices: [
    { t: "Pedir para medir de novo", dica: "Você empata. As costas cobram amanhã", ef: { rel: { novato: 4 }, attr: { impulsao: 1 }, estado: { energia: -9 } }, next: V },
    { t: "\"E no saque, quem ganhou?\"", dica: "Ele fica quieto. Volta no outro dia e pergunta", ef: { rel: { novato: 6 }, attr: { frieza: 1, lideranca: 1 } }, marca: "juca_rede", next: V },
  ] },
  { id: "l8_corpo", arc: 8, quando: "semana4", when: com(34), scene: { local: "vestiario", pessoas: ["fisio", "eu"] }, lines: [
    { q: "fisio", t: "Seu aquecimento demorava doze minutos. Agora são quarenta. Daqui a uns anos você aquece hoje para jogar amanhã." },
    { q: "fisio", t: "Você me contou do ombro cedo, lá atrás. Por isso ele ainda levanta. Eu lembro das duas coisas.", se: { marca: "contou_cedo" } },
    { q: "fisio", t: "Você escondeu aquele ombro de mim por meses. Ele não esqueceu. Eu também não.", se: { marca: "escondeu_dor" } },
  ], choices: [
    { t: "Trocar salto por vídeo duas vezes por semana", dica: "Pula menos. Enxerga mais", ef: { attr: { leitura: 2, impulsao: -1 }, estado: { energia: 10 }, rel: { fisio: 6 } }, marca: "treina_esperto", next: V },
    { t: "Manter a carga de sempre", dica: "O corpo aceita. Manda a conta depois", ef: { attr: { impulsao: 1, potencia: 1 }, estado: { energia: -14 }, rel: { fisio: -4 } }, marca: "carga_cheia", next: V },
  ] },
  { id: "l8_vaga", arc: 8, quando: "semana14", when: com(34, { ...N, titular: false }), scene: { local: "quadra", pessoas: ["tecnico", "novato", "eu"] }, lines: [
    { q: "tecnico", t: "Você viu a escalação. Eu queria ter falado antes. Fiquei procurando a frase e o quadro ficou pronto primeiro." },
    { q: "novato", t: "Eu não pedi isso. Pedi, mas não assim." },
  ], choices: [
    { t: "Amarrar a faixa de capitão no braço dele", dica: "Só por hoje. Ele joga olhando para ela", ef: { rel: { novato: 14, tecnico: 6 }, attr: { lideranca: 3 }, estado: { moral: -3 } }, marca: "cedeu_juca", next: V },
    { t: "\"Semana que vem eu pego de volta.\"", dica: "O treino de amanhã vai ser bom", ef: { attr: { frieza: 2 }, rel: { novato: 5 }, estado: { moral: 5, energia: -5 } }, marca: "brigou_vaga", next: V },
    { t: "Pedir uma conversa a sós com {tecnico}", dica: "Verdades. Sem plateia", ef: { rel: { tecnico: 4 }, attr: { leitura: 1 }, estado: { confianca: 5 } }, next: V },
  ] },
  { id: "l8_segura", arc: 8, quando: "semana14", when: com(34, { ...N, titular: true }), scene: { local: "arquibancada", pessoas: ["novato", "eu"] }, lines: [
    { q: "novato", t: "Meu empresário disse para eu pedir para sair. Falou que com você aqui eu só jogo quando você tiver dor de barriga. Você tem dor de barriga?" },
  ], choices: [
    { t: "\"Fica. Eu não vou durar para sempre.\"", dica: "Dito em voz alta, pesa", ef: { rel: { novato: 11 }, attr: { lideranca: 2 }, estado: { moral: -3 } }, marca: "juca_ficou", next: V },
    { t: "Pedir ao técnico uns sets para ele", dica: "São sets que saem de você", ef: { rel: { novato: 13, tecnico: 4 }, estado: { energia: 8, forma: -4 } }, marca: "cedeu_juca", next: V },
    { t: "\"Nunca tive dor de barriga.\"", dica: "Mentira. Ele vai descobrir", ef: { rel: { novato: 2 }, estado: { moral: 7 } }, next: V },
  ] },
  { id: "l8_vitor", arc: 8, quando: "semana19", when: com(34), scene: { local: "arquibancada", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "Me chamaram para comentar jogo na televisão. Perguntaram quem foi o mais difícil que eu enfrentei. Eu disse que era cedo para responder." },
    { q: "rival", t: "O colete azul continua na parede. Meu filho acha que era de um time profissional.", se: { marca: "colete_vitor" } },
    { q: "rival", t: "Vinte anos e a gente ainda conta aquele coletivo da peneira." },
  ], choices: [
    { t: "\"Quem ganhou aquele coletivo?\"", dica: "Vocês dois lembram diferente", ef: { rel: { rival: 9 }, estado: { moral: 8 } }, marca: "vitor_coletivo", next: V },
    { t: "\"Diz meu nome logo.\"", dica: "Ele não diz. Ri", ef: { rel: { rival: 6 }, attr: { frieza: 1 } }, next: V },
    { t: "Propor pararem no mesmo ano", dica: "Ele aperta sua mão. Aperta forte", ef: { rel: { rival: 12 }, attr: { lideranca: 1 } }, marca: "pacto_vitor", next: V },
  ] },
  { id: "l8_escola", arc: 8, quando: "semana21", when: com(33), scene: { local: "quadra", pessoas: ["mestre", "eu"] }, lines: [
    { q: "mestre", t: "A quadra da {escola0} ganhou piso novo. As crianças perguntam por que tem um quadrado do piso velho na parede. É onde você sacava." },
    { q: "mestre", t: "Tem uma menina que rouba a chave para treinar cedo. Lembrei de alguém." },
  ], choices: [
    { t: "Dar o treino da tarde", dica: "Trinta crianças. Nenhuma quer passar, todas querem atacar", ef: { rel: { mestre: 11 }, rep: { local: 5 }, attr: { lideranca: 1 }, estado: { energia: -6, moral: 9 } }, marca: "treino_escola", next: V },
    { t: "Pagar uma rede nova", dica: "A de vocês tinha um remendo de cadarço", ef: { rel: { mestre: 9 }, dinheiro: -2500, rep: { local: 4 } }, marca: "rede_escola", next: V },
  ] },
  { id: "l8_quando", arc: 8, quando: "semana0", when: com(35), scene: { local: "arquibancada", pessoas: ["pai", "eu"] }, lines: [
    { q: "pai", t: "O pessoal da padaria perguntou até quando você joga. Eu disse que até quando quiser. Depois fiquei pensando se isso é uma resposta." },
    { q: "pai", t: "São quatro latas de ingresso. Não estou reclamando. A prateleira está." },
  ], choices: [
    { t: "\"Este é o último ano.\"", dica: "Todo ginásio vai saber. Nada impede de voltar atrás", ef: { rel: { pai: 8 }, rep: { nacional: 4 }, estado: { moral: 8 } }, marca: "ultimo_ano", next: V },
    { t: "\"Enquanto eu ajudar o time.\"", dica: "Ele anota no guardanapo", ef: { rel: { pai: 5 }, attr: { frieza: 1 } }, marca: "enquanto_ajudar", next: V },
    { t: "\"Até me tirarem de lá.\"", dica: "Ele ri. Sua mãe não", ef: { estado: { moral: 6, energia: 3 }, attr: { resistencia: 1 } }, marca: "ate_tirarem", next: V },
  ] },
  { id: "l8_turne", arc: 8, quando: "semana16", when: com(33, { marca: "ultimo_ano" }), scene: { local: "quadra", pessoas: ["reporter", "eu"] }, lines: [
    { q: "reporter", t: "Já são seis ginásios com homenagem. Um deu uma placa. Outro deu um peixe. O peixe rendeu mais leitura." },
    { q: "reporter", t: "Aquela entrevista sua quando chegou, a do \"podia ter usado mais\". Ainda é a manchete mais lida da minha vida.", se: { marca: "falou_jornal" } },
  ], choices: [
    { t: "Contar a história da peneira", dica: "Ele desliga o gravador no meio. Só escuta", ef: { rel: { reporter: 9 }, rep: { nacional: 4 }, estado: { moral: 6 } }, marca: "contou_peneira8", next: V },
    { t: "\"Escreve sobre o Juca.\"", dica: "Ele escreve. O Juca compra dez jornais", ef: { rel: { reporter: 4, novato: 11 }, attr: { lideranca: 2 } }, marca: "indicou_juca", next: V },
  ] },
  { id: "l8_rival_parou", arc: 8, quando: "semana2", when: com(33, { marca: "rival_parou" }), scene: { local: "porta", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "Parei. O joelho votou e eu perdi por um a zero. Agora você não tem mais ninguém para copiar." },
    { q: "rival", t: "O combinado era no mesmo ano. Eu sei. Eu cheguei antes, como sempre.", se: { marca: "pacto_vitor" } },
  ], choices: [
    { t: "\"Eu continuo por nós dois, então.\"", dica: "Ele acha brega. Guarda", ef: { rel: { rival: 9 }, estado: { moral: 5 } }, next: V },
    { t: "Pedir que ele assista aos seus jogos", dica: "Ele manda as críticas antes de você chegar em casa", ef: { rel: { rival: 7 }, attr: { leitura: 2 } }, marca: "vitor_critico", next: V },
  ] },
  { id: "l8_bento", arc: 8, quando: "semana6", when: com(33, { marca: "colega_parou" }), scene: { local: "arquibancada", pessoas: ["colega", "eu"] }, lines: [
    { q: "colega", t: "Voltei para a roça. Pus uma rede entre a mangueira e o galinheiro. As galinhas não respeitam rotação." },
  ], choices: [
    { t: "Passar o domingo lá", dica: "Estrada de terra. Café de verdade", ef: { rel: { colega: 11 }, estado: { energia: 8, moral: 8 } }, next: V },
    { t: "Mandar uma bola oficial", dica: "O galo adota", ef: { rel: { colega: 8 }, dinheiro: -300, estado: { moral: 6 } }, next: V },
  ] },
  { id: "l8_titulo", arc: 8, quando: "titulo", when: com(34, N), scene: { local: "vestiario", pessoas: ["novato", "eu"] }, lines: [
    { q: "novato", t: "É a minha primeira. Pode morder? Vi foto de gente mordendo.", a: "win" },
    { q: "novato", t: "Tem gosto de moeda. Ninguém avisa." },
  ], choices: [
    { t: "Deixar ele levantar a taça primeiro", dica: "A foto do jornal vai ser essa", ef: { rel: { novato: 12 }, attr: { lideranca: 2 } }, marca: "taca_juca", next: V },
    { t: "Levantar junto com ele", dica: "Quatro mãos. Quase cai", ef: { rel: { novato: 8 }, estado: { moral: 10 } }, next: V },
  ] },
  { id: "l8_fora", arc: 8, quando: "fora", when: com(35), scene: { local: "vestiario", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Todo mundo já foi para o ônibus. Você ainda está de joelheira." },
  ], choices: [
    { t: "\"Eu estava contando quantas dessas ainda tenho.\"", dica: "Ele senta. O ônibus espera", ef: { rel: { tecnico: 8 }, attr: { frieza: 1 } }, next: V },
    { t: "Tirar a joelheira e ir", dica: "Amanhã tem treino", ef: { estado: { moral: 5, energia: 4 } }, next: V },
  ] },
  { id: "l8_carga", arc: 8, quando: "semana27", when: com(35, { marca: "carga_cheia" }), scene: { local: "vestiario", pessoas: ["fisio", "eu"] }, lines: [
    { q: "fisio", t: "Chegou a conta daquela carga cheia. Está escrita na sua panturrilha. Eu leio em voz alta ou você já sabe?" },
  ], choices: [
    { t: "Aceitar duas semanas leves", dica: "Perde ritmo. Guarda o resto do ano", ef: { estado: { energia: 18, forma: -10 }, rel: { fisio: 7 } }, next: V },
    { t: "\"Enfaixa e vamos.\"", dica: "Ele enfaixa balançando a cabeça", ef: { estado: { energia: -8, moral: 5 }, attr: { resistencia: 1 }, rel: { fisio: -3 } }, next: V },
  ] },
  { id: "l8_fim_ultimo", arc: 8, quando: "fim", when: com(33, { marca: "ultimo_ano" }), scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Acabou o campeonato. O zelador perguntou se pode apagar a luz. Eu disse que era com você." },
    { q: "tecnico", t: "Se mudar de ideia, a janela abre amanhã. Eu não ouvi nada, você não disse nada." },
  ], next: V },
  { id: "l8_fim_ano", arc: 8, quando: "fim", when: com(34, N), scene: { local: "arquibancada", pessoas: ["novato", "eu"] }, lines: [
    { q: "novato", t: "Contei os saques que você deu no treino este ano. Onze mil e pouco. Parei de contar quando percebi que eu devia estar sacando." },
  ], choices: [
    { t: "\"Amanhã você conta os seus.\"", dica: "Ele conta. Manda o número todo dia", ef: { rel: { novato: 9 }, attr: { lideranca: 1 } }, next: V },
    { t: "\"Quantos entraram?\"", dica: "Ele não anotou. Você anotou", ef: { rel: { novato: 6 }, attr: { frieza: 1 } }, next: V },
  ] },
  // ------------------------------------------------ eventos soltos dos veteranos
  { id: "el_autografo", quando: "evento", when: com(33), scene: { local: "porta", pessoas: ["reporter", "eu"] }, lines: [{ q: "reporter", t: "Aquele moço pediu autógrafo para o filho. O filho tem vinte e dois anos. Está ali, com vergonha." }], choices: [
    { t: "Assinar para os dois", dica: "O filho guarda. O pai emoldura", ef: { rep: { nacional: 2 }, estado: { moral: 6 } }, next: V }, { t: "Perguntar se o filho joga", dica: "Joga. Mal. Fica vinte minutos conversando", ef: { rep: { local: 3 }, attr: { lideranca: 1 } }, next: V }] },
  { id: "el_musica", quando: "evento", when: com(33, N), scene: { local: "vestiario", pessoas: ["novato", "eu"] }, lines: [{ q: "novato", t: "Pus uma música antiga para você se sentir em casa. É de quando eu nasci." }], choices: [
    { t: "Cantar inteira", dica: "Alto e errado. O vestiário acompanha", ef: { rel: { novato: 5 }, estado: { moral: 8 } }, next: V }, { t: "Tomar a caixa de som", dica: "Autoridade tem limite. Este é o seu", ef: { attr: { lideranca: 1 }, estado: { moral: 4 } }, next: V }] },
  { id: "el_gelo", quando: "evento", when: com(34), scene: { local: "vestiario", pessoas: ["fisio", "eu"] }, lines: [{ q: "fisio", t: "Acabou o gelo do clube. Eu fiz a conta. Foi você." }], choices: [
    { t: "Comprar uma máquina de gelo", dica: "Ela ganha seu nome numa fita crepe", ef: { dinheiro: -1200, rel: { fisio: 7 }, estado: { energia: 7 } }, next: V }, { t: "Entrar no rio atrás do ginásio", dica: "Gelado e de graça. Tem um pato", ef: { estado: { energia: 6, moral: 5 }, attr: { frieza: 1 } }, next: V }] },
  { id: "el_dudu", quando: "evento", when: com(33), scene: { local: "arquibancada", pessoas: ["amigo", "eu"] }, lines: [{ q: "amigo", t: "Meu time de casados e solteiros precisa de gente. Eu disse que você estava em fim de carreira. Eles perguntaram se você aguenta." }, { q: "amigo", t: "O prêmio é pão. Da \"Manchete\". Eu sou o patrocinador e o líbero.", se: { marca: "dudu_pao" } }], choices: [
    { t: "Jogar só um set", dica: "Ninguém joga só um set", ef: { rel: { amigo: 10 }, estado: { moral: 10, energia: -8 } }, next: V }, { t: "Apitar o jogo", dica: "Você erra duas marcações. O Dudu lembra das duas", ef: { rel: { amigo: 7 }, attr: { leitura: 1 }, estado: { moral: 5 } }, next: V }] },
  { id: "el_juca_erro", quando: "evento", when: com(33, N), scene: { local: "quadra", pessoas: ["novato", "eu"] }, lines: [{ q: "novato", t: "Errei quatro saques seguidos no treino. O técnico não falou nada. Isso é bom ou é péssimo?" }], choices: [
    { t: "\"É péssimo. Saca mais quarenta.\"", dica: "Você fica até o fim, sentado", ef: { rel: { novato: 6 }, attr: { saque: 1 }, estado: { energia: -4 } }, next: V }, { t: "Contar dos seus piores erros", dica: "A lista é longa. Ele melhora na metade", ef: { rel: { novato: 9 }, estado: { moral: 3 } }, next: V }] },
  // ------------------------------------------------ a despedida: só depois de se aposentar. fase "fim"
  { id: "l8_adeus", arc: 8, fase: "fim", scene: { local: "quadra", vazio: true, pessoas: ["pai", "eu"] }, lines: [
    { t: "O ginásio está vazio. Seu pai atravessa a quadra pela primeira vez. Ele sempre deu a volta." },
    { q: "pai", t: "Nunca pisei aqui. Achava que não podia. Vinte e tantos anos e ninguém me disse que podia.", se: { fimIdade: 34 } },
    { q: "pai", t: "Nunca pisei aqui. Achava que não podia.", se: { idadeMax: 33 } },
    { q: "pai", t: "A bola que eu te dei ainda está no quarto. Murcha. Enchi ontem. Sei lá por quê.", se: { marca: "bola_pai" } },
    { q: "pai", t: "O guardanapo do contrato continua na parede. O moço da moldura perguntou se era arte. Eu disse que era.", se: { marca: "guardanapo" } },
    { q: "pai", t: "E agora? Amanhã é terça. O que você faz numa terça?" },
  ], choices: [
    { t: "\"Vou ensinar.\"", dica: "O apito fica esquisito na sua mão", ef: { rel: { pai: 6 } }, marca: "fim8_tecnico", next: "l8_tecnico" },
    { t: "\"Vou voltar para a {escola0}.\"", dica: "A quadra com o quadrado na parede", ef: { rel: { mestre: 8 } }, marca: "fim8_escola", next: "l8_volta" },
    { t: "\"Vou dormir até tarde.\"", dica: "Você acorda às seis assim mesmo", ef: { rel: { pai: 8, amigo: 6 } }, marca: "fim8_casa", next: "l8_casa" },
    { t: "\"Vou falar de vôlei até me expulsarem.\"", dica: "Tem microfone. Tem o Vítor do lado", ef: { rel: { rival: 8 } }, marca: "fim8_voz", next: "l8_voz" },
  ] },
  { id: "l8_tecnico", arc: 8, fase: "fim", scene: { local: "vestiario", pessoas: ["veterano", "eu"] }, lines: [
    { t: "Seis meses depois. Você tem uma prancheta, um apito e um time que não olha para nenhum dos dois." },
    { q: "veterano", t: "Doze anos eu esperei alguém passar por isso. Eles não ouvem, não é? Traz pão. Com pão eles ouvem." },
    { q: "veterano", t: "Você me perguntou uma vez o que eu ia fazer depois. Eu respondi \"depois do quê?\". Agora você sabe.", se: { marca: "depois_tulio" } },
    { q: "veterano", t: "O Juca ligou. Disse que ensina o novato dele do jeito que você ensinou. Principalmente as meias.", se: { marca: "juca_meias" } },
    { q: "veterano", t: "O Juca dá o armário do lado para todo garoto novo. O que range. Virou tradição.", se: { marca: "mentor", semMarca: "juca_meias" } },
    { t: "O menor deles levanta a mão. Quer saber para onde o bloqueio vai. Você larga a prancheta e pega uma bola." },
  ], next: V },
  { id: "l8_volta", arc: 8, fase: "fim", scene: { local: "quadra", pessoas: ["mestre", "zelador", "eu"] }, lines: [
    { t: "Março. Tem fila na porta do ginásio da {escola0}. É dia de peneira." },
    { q: "mestre", t: "Estou velho para a mesa. Senta você. A caneta falha, é a mesma." },
    { q: "zelador", t: "Vim ajudar com a lâmpada. Disseram que aqui também pisca." },
    { q: "mestre", t: "A menina da chave está na fila. Eu fingi que não vi. Aprendi com você.", se: { marca: "treino_escola" } },
    { q: "mestre", t: "A rede que você deu já tem um remendo. De cadarço. Eles acham que dá sorte.", se: { marca: "rede_escola" } },
    { t: "Uma criança chega na mesa sem ficha e sem documento, só com os tênis. Você procura um número para ela. Sobrou o {numero}." },
  ], next: V },
  { id: "l8_casa", arc: 8, fase: "fim", scene: { local: "arquibancada", pessoas: ["amigo", "pai", "eu"] }, lines: [
    { t: "Terça-feira, dez da manhã. A quadra do bairro, uma rede torta e nenhuma súmula." },
    { q: "amigo", t: "Você, eu, seu pai e o padeiro contra a turma do mercado. Vale o almoço. Eu ataco." },
    { q: "pai", t: "Ele não ataca. Ele nunca atacou. Vinte anos que eu escuto isso." },
    { q: "amigo", t: "A \"Manchete\" fecha às terças por sua causa. O aviso na porta diz \"motivo de saúde\".", se: { marca: "dudu_pao" } },
    { q: "pai", t: "Trouxe a lata. A quinta. Está vazia. Achei que cabia um pedaço de pão.", se: { fimIdade: 34 } },
    { t: "O saque vem fraco e torto. Você podia matar o ponto. Faz uma manchete bem alta e grita o nome do Dudu." },
  ], next: V },
  { id: "l8_voz", arc: 8, fase: "fim", scene: { local: "escritorio", pessoas: ["rival", "reporter", "eu"] }, lines: [
    { t: "Cabine de transmissão. Dois fones, dois cafés e uma discussão que começou antes de ligarem o microfone." },
    { q: "reporter", t: "Trinta segundos. Por favor, não falem do coletivo da peneira hoje." },
    { q: "rival", t: "Eu nem ia falar. Mas eu ganhei aquele coletivo." },
    { q: "rival", t: "Me perguntaram de novo quem foi o mais difícil. Desta vez eu respondi. Não vou contar para você.", se: { marca: "vitor_coletivo" } },
    { q: "rival", t: "Paramos juntos, falamos juntos. Quase juntos. Eu falo mais.", se: { marca: "pacto_vitor" } },
    { q: "reporter", t: "No ar." },
    { t: "Na quadra lá embaixo, alguém ajeita a joelheira antes do primeiro saque. Você conhece o gesto. Aproxima o microfone." },
  ], next: V },
];
