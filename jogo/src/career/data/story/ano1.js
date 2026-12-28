// Primeiro ano na escola (arco 1, "Primeiro saque") e eventos soltos.
// quando: em que momento a cena entra. "semanaN", "antes:X" e "depois:X" (X = amistoso, liga, copa, mun, reg, est, nac, rival), "vitoria", "derrota", "titulo", "fora" (eliminado), "aniversario", "fim", "evento" (sorteado).
// when: condições. Cada cena aparece uma vez; eventos podem voltar em outra temporada.
const T1 = { temporada: 1 }, V = "CENTRAL";
export const ANO1 = [
  // ------------------------------------------------ arco 1
  { id: "a1_regras", arc: 1, quando: "semana0", when: T1, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Primeira coisa: a semana tem seis blocos. Você decide o que faz com eles. Eu só decido se você joga." },
    { q: "tecnico", t: "Treino técnico melhora o que você escolher. Treino físico deixa forte e deixa morto. Quem não descansa treina pela metade." },
    { q: "tecnico", t: "E estuda. Nota abaixo de cinco na prova, dois jogos na arquibancada. Não fui eu que inventei, mas eu assino." },
    { q: "tecnico", t: "A quadra é sua por duas horas. O resto do dia é problema seu.", se: { jeito: "exigente" } },
    { q: "tecnico", t: "Ah, e a bola nova é de quem chegar primeiro. A velha tem um calombo. A gente chama ela de Sogra.", a: "win", se: { jeito: "brincalhao" } },
  ], choices: [
    { t: "\"O que eu preciso fazer para ser titular?\"", dica: "Agrada o técnico e deixa a cobrança alta", ef: { rel: { tecnico: 5 }, estado: { moral: -3 } }, marca: "perguntou_vaga", next: "a1_capitao" },
    { t: "\"E se eu quiser dormir nos seis blocos?\"", dica: "O time ri, o técnico nem tanto", ef: { rel: { tecnico: -2, amigo: 5, capitao: 3 }, estado: { moral: 4 } }, marca: "piadista", next: "a1_capitao" },
  ] },
  { id: "a1_capitao", arc: 1, scene: { local: "rede", pessoas: ["capitao", "eu"] }, lines: [
    { q: "capitao", t: "Caíque. Capitão. Terceiro ano, terceira vez que eu explico isso: novato monta a rede." },
    { q: "capitao", t: "O poste da esquerda morde. Já levou a unha de dois." },
  ], choices: [
    { t: "Montar a rede sem reclamar", dica: "Ganha respeito, chega cansado ao treino", ef: { rel: { capitao: 7 }, estado: { energia: -6 } }, marca: "montou_rede", next: V },
    { t: "\"Monto. Se você segurar o poste que morde.\"", dica: "Ou ele aceita, ou você tem um inimigo", ef: { rel: { capitao: 4 }, attr: { lideranca: 1 } }, marca: "negociou_rede", next: V },
    { t: "\"Eu vim jogar, não montar rede.\"", dica: "Marca posição, o vestiário escuta", ef: { rel: { capitao: -9, amigo: 2 }, attr: { frieza: 1 } }, marca: "recusou_rede", next: V },
  ] },
  { id: "a1_amistoso", arc: 1, quando: "antes:amistoso", when: T1, scene: { local: "arquibancada", pessoas: ["amigo", "eu"] }, lines: [
    { q: "amigo", t: "Chegou o ônibus da {rival}. Tem ar-condicionado. O nosso tem uma janela que não fecha, é quase a mesma coisa." },
    { q: "amigo", t: "O Vítor desceu de fone. Nem olhou.", se: { semMarca: "desejou_sorte" } },
    { q: "amigo", t: "O Vítor perguntou de você. Perguntou mesmo! \"Aquele da sorte veio?\"", se: { marca: "desejou_sorte" } },
    { q: "amigo", t: "Você está titular. Eu vi na prancheta. Está escrito a lápis, mas está.", se: { titular: true } },
    { q: "amigo", t: "Você começa no banco. Fica do lado da garrafa. É o melhor lugar, eu testei nos treinos.", se: { titular: false } },
  ], choices: [
    { t: "\"Hoje a gente ganha.\"", dica: "Sobe a moral, pesa se perder", ef: { estado: { moral: 6 } }, marca: "prometeu_vitoria", next: V },
    { t: "\"Repara em quem está na rede deles.\"", dica: "Dudu vira seu segundo par de olhos", ef: { attr: { leitura: 1 }, rel: { amigo: 3 } }, next: V },
  ] },
  { id: "a1_amistoso_fim", arc: 1, quando: "depois:amistoso", when: T1, scene: { local: "rede", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "Amistoso não conta.", se: { venceu: true } }, { q: "rival", t: "{placar}. Pode anotar. Eu anoto.", se: { venceu: false } },
    { q: "rival", t: "Na liga a gente se vê de novo. Lá tem juiz de verdade." },
    { q: "rival", t: "Você está jogando melhor do que na peneira. Não era para ser elogio.", se: { notaMin: 7 } },
  ], choices: [
    { t: "\"Então conta na liga.\"", dica: "Acirra a rivalidade, você cresce sob pressão", ef: { rel: { rival: -5 }, attr: { frieza: 1 } }, marca: "desafio_liga", next: V },
    { t: "\"Bom jogo. O seu saque está pesado.\"", dica: "Desarma o Vítor", ef: { rel: { rival: 7 } }, marca: "elogiou_vitor", next: V },
    { t: "Cumprimentar e sair calado", dica: "Economiza energia e assunto", ef: { estado: { moral: 2 } }, next: V },
  ] },
  { id: "a1_liga", arc: 1, quando: "semana4", when: T1, scene: { local: "porta", pessoas: ["pai", "eu"] }, lines: [
    { q: "pai", t: "Troquei o plantão de sábado. Não faz essa cara, eu queria ver a estreia na liga." },
    { q: "pai", t: "Só que troquei por dois na semana que vem. Você vai ter que cuidar da janta e da sua avó." },
  ], choices: [
    { t: "\"Eu cuido. Vai ser macarrão os dois dias.\"", dica: "Ajuda em casa, perde descanso", ef: { rel: { pai: 8 }, estado: { energia: -8 } }, marca: "cuidou_avo", next: V },
    { t: "\"Não precisava trocar, pai.\"", dica: "Alivia a semana, ele fica sem jeito", ef: { rel: { pai: -4 }, estado: { energia: 3 } }, marca: "dispensou_pai", next: V },
    { t: "\"Chama a tia. Eu pago com louça até junho.\"", dica: "Divide o peso, vira dívida", ef: { rel: { pai: 3 }, estado: { moral: -2 } }, marca: "deve_louca", next: V },
  ] },
  { id: "a1_estreia", arc: 1, quando: "antes:liga", when: T1, scene: { local: "quadra", pessoas: ["capitao", "eu"] }, lines: [
    { q: "capitao", t: "Primeiro jogo que vale. Sentiu a barriga?" },
    { q: "capitao", t: "Você montou a rede sem reclamar. Hoje quem montou fui eu. Não acostuma.", se: { marca: "montou_rede" } },
    { q: "capitao", t: "Segurei o poste que morde. Agora você me deve um passe na mão.", se: { marca: "negociou_rede" } },
    { q: "capitao", t: "Você não montou a rede. Tudo bem. Mas a bola vai passar por cima dela, e eu vou lembrar quem montou.", se: { marca: "recusou_rede" } },
  ], choices: [
    { t: "\"Sentiu. E a sua?\"", dica: "Aproxima você do capitão", ef: { rel: { capitao: 6 }, estado: { moral: 3 } }, next: V },
    { t: "\"Nada. Joga em mim.\"", dica: "Chama a bola e a cobrança", ef: { attr: { frieza: 1 }, rel: { capitao: 1 } }, marca: "chamou_bola", next: V },
  ] },
  { id: "a1_dudu", arc: 1, quando: "semana8", when: T1, scene: { local: "arquibancada", pessoas: ["amigo", "eu"] }, lines: [
    { q: "amigo", t: "Fiz as contas. Desde que a liga começou, passei noventa bolas. Trinta foram parar na arquibancada. Uma senhora me devolveu quatro." },
    { q: "amigo", t: "Você me deixou passar na frente naquela fila. Às vezes eu penso que a fila era outra.", se: { marca: "cedeu_lugar" } },
    { q: "amigo", t: "Se eu ficar uma hora depois do treino, só passe, passe, passe... Mas eu preciso de alguém que saque." },
  ], choices: [
    { t: "Ficar sacando para ele", dica: "Dudu melhora e você também. Cansa os dois", ef: { rel: { amigo: 14 }, attr: { saque: 1 }, estado: { energia: -9 } }, marca: "treinou_dudu", next: V },
    { t: "\"Fala com o técnico. Ele precisa saber.\"", dica: "Conselho duro, talvez certo", ef: { rel: { amigo: 2, tecnico: 2 } }, marca: "aconselhou_dudu", next: V },
    { t: "\"Hoje não dá. Tenho prova.\"", dica: "Estuda, e ele treina sozinho na parede", ef: { rel: { amigo: -8 }, estado: { escolar: 0.4 } }, marca: "deixou_dudu", next: V },
  ] },
  { id: "a1_prova", arc: 1, quando: "semana11", when: T1, scene: { local: "mesa", pessoas: ["nivaldo", "eu"] }, lines: [
    { q: "nivaldo", t: "Sua média é {escolar}. O técnico me perguntou dela antes de perguntar se eu estava bem." },
    { q: "nivaldo", t: "Quarta tem prova. Sabe o que a parábola e o seu saque têm em comum? Os dois costumam cair fora.", se: { escolarMax: 6 } },
    { q: "nivaldo", t: "Quarta tem prova. Você vai bem. Não estraga isso achando que já foi.", se: { escolarMin: 6.1 } },
  ], choices: [
    { t: "Pedir uma aula extra", dica: "Melhora a nota, come seu descanso", ef: { estado: { escolar: 0.9, energia: -6 }, rel: { nivaldo: 8 } }, marca: "aula_extra", next: V },
    { t: "\"Se eu acertar dez saques, vale um ponto?\"", dica: "Ele é professor de matemática. Vai calcular", ef: { rel: { nivaldo: 5 }, attr: { saque: 1 } }, marca: "aposta_saque", next: V },
    { t: "Copiar o resumo do Dudu", dica: "Rápido. A letra dele é um risco", ef: { estado: { escolar: 0.3 }, rel: { amigo: 3, nivaldo: -4 } }, marca: "copiou_resumo", next: V },
  ] },
  { id: "e_treino", arc: 1, quando: "antes:treino", when: T1, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Hoje é jogo-treino. O placar fica na lousa e a lousa eu apago." },
    { q: "tecnico", t: "Todo mundo joga. Se for errar, erra tentando uma coisa nova." },
  ], choices: [
    { t: "\"Vou testar tudo.\"", dica: "O técnico gosta de coragem", ef: { rel: { tecnico: 2 }, estado: { moral: 2 } }, next: V },
    { t: "\"Prefiro fazer o simples bem feito.\"", dica: "Cabeça no lugar", ef: { attr: { frieza: 1 } }, next: V },
  ] },
  { id: "e_inter", arc: 1, quando: "antes:intg", when: T1, scene: { local: "arquibancada", pessoas: ["amigo", "eu"] }, lines: [
    { q: "amigo", t: "Interclasse! Uma vez por ano a escola inteira esquece que tem prova." },
    { q: "amigo", t: "Nossa turma pegou três jogos. Metade do time da escola está do outro lado, e eles sabem onde você gosta de bater." },
    { q: "amigo", t: "Os dois primeiros fazem a final. Já prometi a taça para a moça da cantina, então não me deixa mal." },
  ], choices: [
    { t: "\"A taça vem para a nossa sala.\"", dica: "A turma acredita junto", ef: { estado: { moral: 4 }, attr: { lideranca: 1 } }, next: V },
    { t: "\"É só para se divertir, Dudu.\"", dica: "Tira o peso das costas", ef: { rel: { amigo: 3 } }, next: V },
  ] },
  { id: "e_inter_taca", arc: 1, quando: "titulo:inter", when: T1, scene: { local: "quadra", pessoas: ["amigo", "eu"] }, lines: [
    { q: "amigo", t: "A gente ganhou! A diretora mandou parar de gritar no corredor e gritou junto." },
    { q: "amigo", t: "A taça é de plástico e está torta. É a coisa mais bonita que eu já vi." },
  ], choices: [
    { t: "\"Coloca na mesa da professora.\"", dica: "A turma vai lembrar disso", ef: { rel: { amigo: 3 }, estado: { moral: 3 } }, next: V },
    { t: "\"Ano que vem tem outra.\"", dica: "Já pensando na próxima", ef: { attr: { lideranca: 1 } }, next: V },
  ] },
  { id: "a1_liga_fim", arc: 1, quando: "semana14", when: T1, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Acabou a liga. Terminamos em {lugarLiga}º." },
    { q: "tecnico", t: "Primeiro lugar. Aproveita hoje. Na copa todo mundo vai querer a nossa foto.", a: "win", se: { ligaMax: 1 } },
    { q: "tecnico", t: "Dá para olhar no espelho. Dá para melhorar também.", se: { ligaMin: 2, ligaMax: 4 } },
    { q: "tecnico", t: "Eu não durmo direito desde a quarta rodada. Mas a copa é mata-mata, e mata-mata não lê tabela.", se: { ligaMin: 5 } },
    { q: "tecnico", t: "Você perguntou no primeiro dia como vira titular. Está respondido?", se: { marca: "perguntou_vaga" } },
  ], choices: [
    { t: "Pedir para ver os vídeos da liga", dica: "Entende melhor o jogo, tarde perdida", ef: { attr: { leitura: 2 }, estado: { energia: -4 } }, marca: "viu_videos", next: V },
    { t: "\"Eu quero mais bola na copa.\"", dica: "Assume a responsabilidade", ef: { rel: { tecnico: 3 }, estado: { moral: -2 }, attr: { lideranca: 1 } }, marca: "pediu_bola", next: V },
    { t: "\"Posso tirar uma semana leve?\"", dica: "Recupera, e ele anota", ef: { estado: { energia: 14 }, rel: { tecnico: -4 } }, next: V },
  ] },
  { id: "a1_copa", arc: 1, quando: "antes:copa", when: T1, scene: { local: "arquibancada", pessoas: ["olheiro", "eu"] }, lines: [
    { q: "olheiro", t: "Não levanta. Eu nem estou aqui. Estou vendo um primo." },
    { q: "olheiro", t: "Seu nome continua no caderno, a caneta. Hoje eu trouxe a folha de trás.", se: { notaMin: 6.5 } },
    { q: "olheiro", t: "Seu nome continua no caderno. Está meio apagado, mas eu conheço a letra.", se: { notaMax: 6.4 } },
    { q: "olheiro", t: "Perder hoje acaba a copa. Quer saber o que eu olho? O que o garoto faz depois que erra." },
  ], choices: [
    { t: "\"E o que o senhor quer ver?\"", dica: "Aprende como ele pensa", ef: { rel: { olheiro: 4 }, attr: { leitura: 1 } }, marca: "ouviu_caio", next: V },
    { t: "\"Hoje eu não vou errar.\"", dica: "Impressiona agora, pesa depois", ef: { rel: { olheiro: 6 }, estado: { moral: -3 } }, marca: "prometeu_caio", next: V },
    { t: "\"Se está vendo um primo, torce por ele.\"", dica: "Tira o peso da cabeça", ef: { rel: { olheiro: -3 }, estado: { moral: 5 } }, next: V },
  ] },
  { id: "a1_ferias", arc: 1, quando: "semana21", when: T1, scene: { local: "porta", pessoas: ["pai", "eu"] }, lines: [
    { q: "pai", t: "Duas semanas de férias. O sítio do seu tio tem rede. De dormir." },
    { q: "pai", t: "Você cuidou da sua avó quando eu precisei. Agora é a sua vez de não fazer nada.", se: { marca: "cuidou_avo" } },
    { q: "pai", t: "E tem louça lá também. Você ainda me deve até junho.", se: { marca: "deve_louca" } },
    { q: "pai", t: "Eu sei que o Dudu já alugou a quadra do bairro. Ele me contou. Ele me conta tudo." },
  ], choices: [
    { t: "Ir para o sítio com a família", dica: "Volta descansado e fora de ritmo", ef: { rel: { pai: 10, amigo: -3 }, estado: { energia: 25, moral: 8, forma: -8 } }, marca: "foi_sitio", next: V },
    { t: "Ficar e treinar com o Dudu", dica: "Ganha ritmo, perde o descanso", ef: { rel: { pai: -5, amigo: 9 }, estado: { forma: 10, energia: -8 }, attr: { recepcao: 1, ataque: 1 } }, marca: "treinou_ferias", next: V },
    { t: "Uma semana em cada", dica: "Um pouco de tudo, ônibus demais", ef: { rel: { pai: 4, amigo: 4 }, estado: { energia: 6, moral: 3 } }, marca: "dividiu_ferias", next: V },
  ] },
  { id: "a1_noite", arc: 1, quando: "semana24", when: T1, scene: { local: "rede", pessoas: ["rival", "eu"] }, lines: [
    { q: "", t: "Quadra do bairro, nove da noite. Um refletor de cada lado, só um funcionando. Tem alguém sacando sozinho." },
    { q: "rival", t: "Não conta para ninguém que eu treino aqui. Lá na {rival} acham que é talento." },
    { q: "rival", t: "Você peitou a lista na peneira. Ninguém peita a lista. Nem eu.", se: { marca: "peitou_vitor" } },
    { q: "rival", t: "Você elogiou meu saque em março. Desde então eu mudei ele inteiro. Obrigado por nada.", se: { marca: "elogiou_vitor" } },
    { q: "rival", t: "Vinte e um pontos, um contra um. Quem perder apaga o refletor." },
  ], choices: [
    { t: "Jogar", dica: "Treina com quem te pressiona. Cansa", ef: { rel: { rival: 8 }, attr: { defesa: 1, frieza: 1 }, estado: { energia: -8 } }, marca: "jogou_noite", next: V },
    { t: "\"Saca. Eu passo. Depois a gente troca.\"", dica: "Treino de verdade, sem placar", ef: { rel: { rival: 12 }, attr: { recepcao: 1 }, estado: { energia: -5 } }, marca: "treinou_vitor", next: V },
    { t: "Filmar escondido e mostrar ao técnico", dica: "Vantagem no próximo jogo. Ele pode descobrir", ef: { rel: { rival: -14, tecnico: 4 }, attr: { leitura: 2 } }, marca: "espionou_vitor", next: V },
  ] },
  { id: "a1_rival", arc: 1, quando: "antes:rival", when: { temporada: 1, semanaMin: 25 }, scene: { local: "rede", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "Tem um vídeo meu rodando na sua escola. Eu saco de meia. Que feio.", se: { marca: "espionou_vitor" } },
    { q: "rival", t: "Hoje tem os dois refletores. Não vai poder reclamar da luz.", se: { marca: "jogou_noite" } },
    { q: "rival", t: "Você sabe onde eu saco e eu sei onde você passa. Isso vai ser esquisito.", se: { marca: "treinou_vitor" } },
    { q: "rival", t: "Desta vez vale. Eu esperei o ano inteiro para dizer isso." },
  ], next: V },
  { id: "a1_municipal", arc: 1, quando: "antes:mun", when: T1, scene: { local: "quadra", pessoas: ["tecnico", "capitao", "eu"] }, lines: [
    { q: "tecnico", t: "Jogos Escolares. É por isso que essa quadra tem luz. Passam dois do grupo." },
    { q: "capitao", t: "É o meu último ano. Se a gente cair no municipal, meu último jogo vai ser numa quarta-feira, contra um time que eu não sei o nome." , se: { relMin: { capitao: 50 } } },
    { q: "capitao", t: "É o meu último ano. Só isso.", se: { relMax: { capitao: 49 } } },
  ], choices: [
    { t: "\"Então a gente não cai no municipal.\"", dica: "O capitão leva a sério. O time também", ef: { rel: { capitao: 7 }, estado: { moral: 5 } }, marca: "prometeu_caique", next: V },
    { t: "\"Um jogo de cada vez.\"", dica: "O técnico gosta, o capitão queria outra coisa", ef: { rel: { tecnico: 4, capitao: -2 } }, next: V },
  ] },
  { id: "a1_regional", arc: 1, quando: "antes:reg", when: T1, scene: { local: "arquibancada", pessoas: ["amigo", "eu"] }, lines: [
    { q: "amigo", t: "Regional. Tem lanche. Tem crachá. Eu tenho um crachá, olha." },
    { q: "amigo", t: "O técnico me chamou. Ele viu a gente treinando saque depois da aula. Disse que hoje o fundo da quadra é meu.", a: "win", se: { marca: "treinou_dudu" } },
    { q: "amigo", t: "Fui falar com o técnico, como você disse. Ele respondeu: \"Demorou.\" E ficou uma hora comigo todo dia.", se: { marca: "aconselhou_dudu" } },
    { q: "amigo", t: "Continuo treinando na parede. A parede não erra, sabia? É meio humilhante.", se: { marca: "deixou_dudu" } },
  ], next: V },
  { id: "a1_estadual", arc: 1, quando: "antes:est", when: T1, scene: { local: "porta", pessoas: ["pai", "eu"] }, lines: [
    { q: "pai", t: "Estadual. Eu contei para o hospital inteiro. A moça da recepção já sabe a sua altura: {altura}." },
    { q: "pai", t: "Seu avô viajou para jogar uma vez, sabia? Perdeu o ônibus da volta. Voltou de caminhão de melancia." },
  ], choices: [
    { t: "\"Você vai?\"", dica: "Ele arruma um jeito", ef: { rel: { pai: 8 }, estado: { moral: 6 } }, marca: "pai_no_estadual", next: V },
    { t: "\"Grava para mim? Fico nervoso com você lá.\"", dica: "Cabeça mais leve, ele entende em parte", ef: { rel: { pai: -3 }, attr: { frieza: 2 } }, next: V },
  ] },
  { id: "a1_nacional", arc: 1, quando: "antes:nac", when: T1, scene: { local: "arquibancada", pessoas: ["olheiro", "eu"] }, lines: [
    { q: "olheiro", t: "Quatro escolas no país. Você tem {idade} anos e está em uma delas." },
    { q: "olheiro", t: "Em abril você me disse que não ia errar. Errou bastante. Por isso eu vim.", se: { marca: "prometeu_caio" } },
    { q: "olheiro", t: "Tem três clubes sentados atrás de mim. Não olha agora." },
  ], choices: [
    { t: "Olhar", dica: "Impossível não olhar", ef: { estado: { moral: -2 }, rel: { olheiro: 5 } }, marca: "olhou_clubes", next: V },
    { t: "Não olhar", dica: "Você aguenta", ef: { attr: { frieza: 2 } }, next: V },
  ] },
  { id: "a1_titulo", arc: 1, quando: "titulo", when: T1, scene: { local: "quadra", pessoas: ["capitao", "amigo", "eu"] }, lines: [
    { q: "", t: "A medalha é leve. A fita descasca. Ninguém tira do pescoço nem para comer." },
    { q: "amigo", t: "Mordi a medalha. Não façam isso.", a: "win" },
    { q: "capitao", t: "Segura a taça. Você, novato. Eu já segurei em sonho, agora quero ver de fora.", se: { relMin: { capitao: 58 } } },
    { q: "capitao", t: "Foto todo mundo junto. Todo mundo.", se: { relMax: { capitao: 57 } } },
  ], choices: [
    { t: "Levantar a taça com o Caíque", dica: "O vestiário não esquece", ef: { rel: { capitao: 8 }, attr: { lideranca: 1 } }, marca: "dividiu_taca", next: V },
    { t: "Procurar seu pai na arquibancada", dica: "Ele não esquece", ef: { rel: { pai: 10 }, estado: { moral: 5 } }, marca: "taca_do_pai", next: V },
  ] },
  { id: "a1_fora", arc: 1, quando: "fora", when: T1, scene: { local: "quadra", pessoas: ["capitao", "eu"] }, lines: [
    { q: "", t: "O ginásio esvazia rápido depois de uma eliminação. Alguém já está enrolando a rede." },
    { q: "capitao", t: "Você disse que a gente não caía no municipal.", se: { marca: "prometeu_caique" } },
    { q: "capitao", t: "Três anos. Ganhei uma tosse e um joelho que avisa quando chove." },
    { q: "capitao", t: "Toma a braçadeira. Não é para usar. É para lembrar de devolver para alguém, daqui a três anos.", se: { relMin: { capitao: 60 } } },
  ], choices: [
    { t: "Ajudar a enrolar a rede com ele", dica: "Um fim decente", ef: { rel: { capitao: 10 }, attr: { lideranca: 1 } }, marca: "enrolou_rede", next: V },
    { t: "Pedir para sacar mais um pouco antes de ir", dica: "Transforma raiva em treino", ef: { attr: { saque: 1, frieza: 1 }, estado: { energia: -6, moral: -3 } }, marca: "ficou_sacando", next: V },
    { t: "Ir embora sem falar com ninguém", dica: "Precisa de tempo", ef: { rel: { capitao: -6, amigo: -3 }, estado: { moral: -6, energia: 5 } }, marca: "saiu_calado", next: V },
  ] },
  { id: "a1_niver", arc: 1, quando: "aniversario", when: T1, scene: { local: "arquibancada", pessoas: ["amigo", "pai", "eu"] }, lines: [
    { q: "amigo", t: "Parabéns! O bolo caiu no ônibus. Este lado aqui está bom.", a: "win" },
    { q: "pai", t: "{idade} anos. A calça do ano passado já virou bermuda." },
    { q: "pai", t: "Dessa vez eu trouxe pão também.", se: { marca: "pediu_pao" } },
    { q: "amigo", t: "Faz um pedido. Se for crescer, me empresta." },
  ], next: V },
  { id: "a1_fim_titulo", arc: 1, quando: "fim", when: { temporada: 1, titulosMin: 1 }, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Mandaram colocar a taça na sala da direção. Eu coloquei em cima do bebedouro. Lá todo mundo vê." },
    { q: "tecnico", t: "O Caíque se forma na sexta. Alguém vai ter que falar mais alto no ano que vem." },
  ], choices: [
    { t: "\"Eu falo.\"", dica: "Assume um lugar no time", ef: { attr: { lideranca: 3 }, rel: { tecnico: 5 } }, marca: "assumiu_voz", next: "a1_ultimo" },
    { t: "\"Prefiro falar jogando.\"", dica: "Foco em você", ef: { attr: { frieza: 2 } }, marca: "fala_jogando", next: "a1_ultimo" },
  ] },
  { id: "a1_fim_sem", arc: 1, quando: "fim", when: { temporada: 1, titulosMax: 0 }, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Sem taça. O bebedouro continua sendo só um bebedouro." },
    { q: "tecnico", t: "Mas em fevereiro você chegou aqui sem saber onde ficar no rodízio. Isso eu não penduro na parede, mas eu vi." },
    { q: "tecnico", t: "O Caíque se forma na sexta. Queria a taça mais que todo mundo." },
  ], choices: [
    { t: "\"Ano que vem a gente busca para ele.\"", dica: "Uma dívida que move o time", ef: { attr: { lideranca: 2 }, rel: { capitao: 6 } }, marca: "divida_caique", next: "a1_ultimo" },
    { t: "\"O que faltou em mim?\"", dica: "Resposta honesta, difícil de ouvir", ef: { attr: { leitura: 3 }, estado: { moral: -4 } }, marca: "ouviu_critica", next: "a1_ultimo" },
  ] },
  { id: "a1_ultimo", arc: 1, scene: { local: "porta", pessoas: ["olheiro", "eu"] }, lines: [
    { q: "olheiro", t: "Uma temporada inteira. Eu disse que daqui a um ano passava a caneta ou a borracha." },
    { q: "olheiro", t: "Trouxe a caneta.", se: { anoNotaMin: 6.5 } },
    { q: "olheiro", t: "Trouxe as duas. Ainda não decidi. Isso é melhor do que parece.", se: { anoNotaMax: 6.4 } },
    { q: "olheiro", t: "No ano que vem uns clubes vão abrir as portas. Não vou dizer quais. Vou dizer: não falta a nenhum treino em julho." },
  ], next: V },
  // ------------------------------------------------ eventos soltos
  { id: "e_meia", quando: "evento", scene: { local: "quadra", pessoas: ["amigo", "eu"] }, lines: [{ q: "amigo", t: "Minhas meias da sorte sumiram. Ganhei três jogos com elas. Sem lavar." }], choices: [
    { t: "Emprestar as suas", dica: "Dudu fica feliz, seu pé nem tanto", ef: { rel: { amigo: 5 } }, next: V }, { t: "\"Eu joguei fora. Estavam andando sozinhas.\"", dica: "Verdade dói", ef: { rel: { amigo: -4 }, estado: { moral: 4 } }, next: V }] },
  { id: "e_goteira", quando: "evento", scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [{ q: "tecnico", t: "Goteira na zona quatro. Ou a gente seca o chão a cada ponto, ou faz só físico hoje." }], choices: [
    { t: "Secar e treinar com bola", dica: "Técnica, com escorregão", ef: { estado: { confianca: 2, energia: -4 }, attr: { defesa: 1 } }, next: V }, { t: "Fazer o físico", dica: "Pernas mais fortes, corpo moído", ef: { attr: { impulsao: 1 }, estado: { energia: -8 } }, next: V }] },
  { id: "e_festa", quando: "evento", when: { energiaMin: 40, temporadaMax: 1 }, scene: { local: "arquibancada", pessoas: ["amigo", "eu"] }, lines: [{ q: "amigo", t: "Aniversário da irmã do Caíque, sexta. Tem piscina. Tem jogo no sábado também, mas tem piscina." }], choices: [
    { t: "Ir e ficar até o fim", dica: "Moral alta, sono baixo", ef: { estado: { moral: 10, energia: -14 }, rel: { capitao: 4, amigo: 4 } }, next: V }, { t: "Ir e sair às dez", dica: "Um pouco de cada", ef: { estado: { moral: 5, energia: -4 } }, next: V }, { t: "Dormir cedo", dica: "Descansa e ouve a história depois", ef: { estado: { energia: 8, moral: -3 }, rel: { amigo: -2 } }, next: V }] },
  { id: "e_tenis", quando: "evento", scene: { local: "porta", pessoas: ["pai", "eu"] }, lines: [{ q: "pai", t: "A sola do seu tênis abriu a boca. Está quase falando." }, { q: "pai", t: "Dá para comprar um bom no mês que vem ou um mais ou menos agora." }], choices: [
    { t: "Esperar o bom", dica: "Um mês de cola e fita", ef: { rel: { pai: 5 }, estado: { forma: -4 }, attr: { velocidade: 1 } }, next: V }, { t: "O mais ou menos resolve", dica: "Resolve hoje", ef: { estado: { forma: 3 } }, next: V }] },
  { id: "e_banco", quando: "evento", when: { titular: false }, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [{ q: "tecnico", t: "Está de cara feia no meu banco. O banco não tem culpa." }], choices: [
    { t: "\"Me diz o que falta.\"", dica: "Mostra trabalho", ef: { estado: { confianca: 6 } }, next: V }, { t: "\"Eu sou melhor que ele.\"", dica: "Ousado. Ele vai cobrar", ef: { estado: { confianca: -3, moral: 5 }, attr: { frieza: 1 } }, next: V }] },
  { id: "e_nota_alta", quando: "evento", when: { notaMin: 7.5, temporadaMax: 1 }, scene: { local: "arquibancada", pessoas: ["capitao", "eu"] }, lines: [{ q: "capitao", t: "Saiu seu nome no jornal da cidade. Escreveram errado, mas saiu." }], choices: [
    { t: "Recortar e guardar", dica: "Moral em alta", ef: { estado: { moral: 6 } }, next: V }, { t: "\"Tem o nome do time também?\"", dica: "O vestiário gosta", ef: { rel: { capitao: 6 }, attr: { lideranca: 1 } }, next: V }] },
  { id: "e_nota_baixa", quando: "evento", when: { notaMax: 5.4, temporadaMax: 1 }, scene: { local: "rede", pessoas: ["capitao", "eu"] }, lines: [{ q: "capitao", t: "Jogo ruim todo mundo tem. Eu já saquei na nuca do juiz." }], choices: [
    { t: "Rir e pedir a história inteira", dica: "Esquece o jogo", ef: { estado: { moral: 8 }, rel: { capitao: 4 } }, next: V }, { t: "Ficar treinando até escurecer", dica: "Corrige o erro, cansa", ef: { estado: { energia: -8, forma: 4, confianca: 3 } }, next: V }] },
  { id: "e_cansado", quando: "evento", when: { energiaMax: 35 }, scene: { local: "porta", pessoas: ["pai", "eu"] }, lines: [{ q: "pai", t: "Você dormiu em cima do prato. Tem arroz na sua sobrancelha." }], choices: [
    { t: "Faltar ao treino de amanhã", dica: "Recupera, o técnico repara", ef: { estado: { energia: 18, confianca: -4 }, rel: { pai: 4 } }, next: V }, { t: "\"Estou bem.\"", dica: "Não está", ef: { estado: { confianca: 2, energia: -3 }, rel: { pai: -4 } }, next: V }] },
  { id: "e_escola_mal", quando: "evento", when: { escolarMax: 5.5 }, scene: { local: "mesa", pessoas: ["nivaldo", "eu"] }, lines: [{ q: "nivaldo", t: "Encontrei seu caderno. Tem oito rodízios desenhados e nenhuma equação." }, { q: "nivaldo", t: "O terceiro rodízio está errado, aliás. O levantador está atrasado." }], choices: [
    { t: "Aceitar um trabalho de recuperação", dica: "Nota sobe, fim de semana some", ef: { estado: { escolar: 1, moral: -4 }, rel: { nivaldo: 5 } }, next: V }, { t: "\"O senhor entende de rodízio?\"", dica: "Descobre um aliado", ef: { rel: { nivaldo: 9 }, attr: { leitura: 1 }, estado: { escolar: 0.3 } }, next: V }] },
  { id: "e_video", quando: "evento", when: { temporadaMin: 2 }, scene: { local: "arquibancada", pessoas: ["rival", "eu"] }, lines: [{ q: "rival", t: "Me convidaram para gravar um vídeo de saque. Falei que só ia se tivesse alguém para receber. Preciso de alguém que passe mal." }], choices: [
    { t: "Ir e passar todas na mão", dica: "Um vídeo diferente do que ele queria", ef: { attr: { recepcao: 1 }, rel: { rival: 4 } }, next: V }, { t: "Mandar o Dudu", dica: "Dudu vai adorar", ef: { rel: { amigo: 6, rival: 2 } }, next: V }] },
  { id: "e_chuva", quando: "evento", scene: { local: "porta", pessoas: ["amigo", "eu"] }, lines: [{ q: "amigo", t: "O ônibus quebrou. São quatro quilômetros. Quem chegar por último carrega as bolas." }], choices: [
    { t: "Correr", dica: "Fôlego hoje, pernas amanhã", ef: { attr: { resistencia: 1 }, estado: { energia: -7 }, rel: { amigo: 3 } }, next: V }, { t: "Andar conversando", dica: "Chega atrasado e de bom humor", ef: { estado: { moral: 6, confianca: -2 }, rel: { amigo: 5 } }, next: V }] },
  { id: "e_exemplo", quando: "evento", when: { titular: true }, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [{ q: "tecnico", t: "Vem uma turma do fundamental assistir ao treino. Preciso de alguém para mostrar manchete." }], choices: [
    { t: "Mostrar com paciência", dica: "Ensinar também treina", ef: { attr: { recepcao: 1 }, estado: { confianca: 2 } }, next: V }, { t: "Mostrar um saque viagem e deixar o Dudu explicar", dica: "As crianças gritam. O técnico suspira", ef: { estado: { moral: 7, confianca: -2 }, rel: { amigo: 3 } }, next: V }] },
  { id: "e_discussao", quando: "evento", when: { moralMax: 45, temporadaMax: 1 }, scene: { local: "quadra", pessoas: ["capitao", "amigo", "eu"] }, lines: [{ q: "capitao", t: "Era sua!" }, { q: "amigo", t: "Era sua, eu gritei \"sua\"!" }, { q: "", t: "Os dois olham para você." }], choices: [
    { t: "\"Era minha. Próxima.\"", dica: "Assume e acaba a briga", ef: { attr: { lideranca: 2 }, rel: { capitao: 3, amigo: 3 }, estado: { confianca: -1 } }, next: V }, { t: "Dar razão ao Caíque", dica: "Capitão feliz, amigo nem tanto", ef: { rel: { capitao: 6, amigo: -6 } }, next: V }, { t: "Dar razão ao Dudu", dica: "Amigo feliz, capitão nem tanto", ef: { rel: { capitao: -6, amigo: 6 } }, next: V }] },
  { id: "e_radio", quando: "evento", when: { notaMin: 6.5, temporadaMin: 1 }, scene: { local: "mesa", pessoas: ["mesario", "eu"] }, lines: [{ q: "mesario", t: "Lembra de mim? Da peneira. Agora eu apito na rádio comunitária. Digo, eu falo." }, { q: "mesario", t: "Três perguntas. Primeira: quem é o melhor do time?" }], choices: [
    { t: "\"O time.\"", dica: "Resposta de profissional", ef: { rel: { tecnico: 5 } }, next: V }, { t: "\"Está falando com ele.\"", dica: "Vira assunto na escola inteira", ef: { estado: { moral: 9, confianca: -3 } }, next: V }, { t: "\"O Dudu.\"", dica: "Dudu grava e escuta quarenta vezes", ef: { rel: { amigo: 10 } }, next: V }] },
  { id: "e_virada", quando: "evento", when: { venceu: true }, scene: { local: "arquibancada", pessoas: ["amigo", "eu"] }, lines: [{ q: "amigo", t: "Depois da vitória a cantina me deu um pastel de graça. Ganha mais. Eu estou com fome até sexta." }], choices: [
    { t: "Dividir o pastel", dica: "Metade cada", ef: { rel: { amigo: 5 }, estado: { moral: 3 } }, next: V }, { t: "\"Atleta não come pastel.\"", dica: "Ele come olhando para você", ef: { estado: { forma: 2, moral: -2 } }, next: V }] },
];
