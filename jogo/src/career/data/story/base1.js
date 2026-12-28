// Primeiro ano de base (arco 3, "Longe de casa"): alojamento, banco, saudade e um colega de quarto que quase vai embora.
const T4 = { temporada: 4 }, V = "CENTRAL", L4 = { temporada: 4, longe: true }, P4 = { temporada: 4, longe: false };
export const BASE1 = [
  { id: "b1_onibus", arc: 3, quando: "semana0", when: L4, scene: { local: "porta", pessoas: ["pai", "eu"] }, lines: [
    { q: "pai", t: "Cinco e quarenta. O ônibus sai às seis. Eu cheguei às quatro para garantir." },
    { q: "pai", t: "Coloquei um pão na mochila. Dois. A senhora da padaria não quis cobrar.", se: { marca: "pediu_pao" } },
    { q: "pai", t: "Você vai me dizer que comeu mesmo sem ter comido. Então eu vou perguntar outra coisa: o que você comeu.", se: { marca: "mentiu_cafe" } },
    { q: "pai", t: "Sua avó mandou isto. É um terço ou um chaveiro. Ela não lembrava." },
    { q: "", t: "Ele carrega a mala até o bagageiro. É leve. Ele carrega como se não fosse." },
  ], choices: [
    { t: "\"Eu ligo todo domingo.\"", dica: "Promessa. Ele vai contar os domingos", ef: { rel: { pai: 10 }, estado: { moral: 4 } }, marca: "ligo_domingo", next: "b1_quarto" },
    { t: "\"Se der errado, eu volto?\"", dica: "Mostra o medo. Ele também mostra", ef: { rel: { pai: 8 }, attr: { frieza: 1 } }, marca: "posso_voltar", next: "b1_quarto" },
    { t: "Entrar rápido, sem olhar para trás", dica: "Dói menos agora", ef: { attr: { frieza: 2 }, rel: { pai: -4 }, estado: { moral: -3 } }, marca: "sem_olhar", next: "b1_quarto" },
  ] },
  { id: "b1_quarto", arc: 3, scene: { local: "quarto", pessoas: ["zelador", "colega", "eu"] }, lines: [
    { q: "zelador", t: "Amadeu. Eu cuido da chave, da caldeira e do que vocês quebram. Jantar às sete. Sete e cinco já não é jantar." },
    { q: "zelador", t: "Cama de cima range. Cama de baixo tem mola solta. Escolham sem briga, eu escuto tudo." },
    { q: "colega", t: "Bento. Vim de Alto Bonito. Trouxe um cobertor, três camisas e um queijo. O queijo é segredo.", a: "win" },
    { q: "", t: "O queijo não é segredo. O quarto inteiro sabe do queijo." },
  ], choices: [
    { t: "Ficar com a cama de cima", dica: "Range. Bento dorme melhor", ef: { rel: { colega: 8 }, estado: { energia: -3 } }, marca: "cama_cima", next: V },
    { t: "Tirar no par ou ímpar", dica: "Justo. Ele roubou e você viu", ef: { rel: { colega: 5, zelador: 3 }, attr: { leitura: 1 } }, marca: "par_impar", next: V },
    { t: "Perguntar do queijo", dica: "A amizade começa pelo estômago", ef: { rel: { colega: 7 }, estado: { moral: 4 } }, marca: "queijo", next: V },
  ] },
  { id: "b1_goteira", arc: 3, quando: "semana0", when: P4, scene: { local: "quadra", pessoas: ["tecnico", "colega", "eu"] }, lines: [
    { q: "tecnico", t: "Bem-vindo ao Serra Azul. O balde fica na posição quatro. Se chover, ele joga de titular." },
    { q: "colega", t: "Bento. Vim de Alto Bonito e moro na casa do roupeiro. Você mora a quatro quadras? Que luxo." },
    { q: "tecnico", t: "Aqui ninguém vem para ficar famoso. Vem para jogar. Quem joga bem depois resolve o resto." },
    { q: "", t: "Uma gota cai no balde. Os três olham para cima, ao mesmo tempo, sem mexer a cabeça." },
  ], choices: [
    { t: "Chamar o Bento para jantar em casa", dica: "Seu pai põe mais um prato", ef: { rel: { colega: 10, pai: 5 } }, marca: "jantar_bento", next: V },
    { t: "Trocar o balde de lugar para treinar", dica: "O técnico gosta de gente prática", ef: { rel: { tecnico: 6 }, attr: { recepcao: 1 } }, marca: "balde", next: V },
    { t: "\"Quando conserta?\"", dica: "Pergunta honesta. Ele ri até tossir", ef: { rel: { tecnico: 2, colega: 4 }, estado: { moral: 5 } }, marca: "quando_conserta", next: V },
  ] },
  { id: "b1_regra", arc: 3, quando: "semana1", when: T4, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Na escola você era alguém. Aqui você é o número {numero}. Não é ofensa. É por onde a gente começa." },
    { q: "tecnico", t: "Chegou às oito, está atrasado. Oito é quando a bola sobe.", se: { jeito: "exigente" } },
    { q: "tecnico", t: "Tenho nove páginas sobre você. Oito são erros. A nona é o motivo de você estar aqui.", se: { jeito: "estudioso" } },
    { q: "tecnico", t: "Quem errar o saque no aquecimento canta. Já aviso que o repertório é meu.", a: "win", se: { jeito: "brincalhao" } },
    { q: "tecnico", t: "Não vou gritar. Se eu ficar em silêncio por muito tempo, aí você se preocupa.", se: { jeito: "calmo" } },
    { q: "tecnico", t: "O {mestre} me ligou. Falou de você por quarenta minutos. Eu só tinha perguntado a sua altura." },
  ], choices: [
    { t: "\"O que ele falou?\"", dica: "O técnico conta metade", ef: { rel: { mestre: 6, tecnico: 2 }, estado: { moral: 5 } }, marca: "quis_mestre", next: V },
    { t: "\"Por onde eu começo?\"", dica: "Resposta de quem quer trabalho", ef: { rel: { tecnico: 7 }, estado: { energia: -4 } }, marca: "por_onde", next: V },
    { t: "\"Eu quero a vaga do {concorrente}.\"", dica: "Ele anota. O {concorrente} também", ef: { attr: { frieza: 1 }, rel: { tecnico: 3 }, estado: { moral: 3 } }, marca: "quero_vaga", next: V },
  ] },
  { id: "b1_amistoso_cais", arc: 3, quando: "antes:amistoso", when: { temporada: 4, clube: "cais" }, scene: { local: "rede", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "Três anos do outro lado da rede. Agora eu tenho que passar a bola para você. É antinatural." },
    { q: "rival", t: "O colete azul está no meu armário. Não comenta com ninguém.", se: { marca: "colete_vitor" } },
    { q: "rival", t: "A gente se abraçou uma vez. Foi suficiente. Não precisa repetir quando fizer ponto.", se: { marca: "abracou_vitor" } },
    { q: "rival", t: "Meu pai perguntou se eu estava com raiva de você ter vindo. Falei que sim. Depois fiquei olhando a porta até você chegar." },
  ], choices: [
    { t: "\"Do mesmo lado a gente é insuportável.\"", dica: "Ele quase sorri", ef: { rel: { rival: 9 }, estado: { moral: 5 } }, marca: "mesmo_lado", next: V },
    { t: "\"A vaga é uma só. Você sabe.\"", dica: "Verdade dita cedo", ef: { rel: { rival: 3 }, attr: { frieza: 2 } }, marca: "vaga_so", next: V },
  ] },
  { id: "b1_amistoso", arc: 3, quando: "antes:amistoso", when: { temporada: 4, clubeNao: "cais" }, scene: { local: "rede", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "{escola}. Eu procurei no mapa. Tem mapa que nem mostra.", se: { clube: "serraec" } },
    { q: "rival", t: "Então você foi para a {escola}. Eu guardei a cama de baixo por uma semana, caso você mudasse de ideia.", se: { clubeNao: "serraec" } },
    { q: "rival", t: "Trouxe o colete. Está na mochila. Se você ganhar, eu continuo guardando. Se eu ganhar, também.", se: { marca: "colete_vitor" } },
    { q: "rival", t: "No Cais tem catorze da minha posição. Eu durmo contando eles." },
  ], choices: [
    { t: "\"E eu durmo contando os seus erros.\"", dica: "Ele precisava ouvir uma dessas", ef: { rel: { rival: 7 }, attr: { frieza: 1 } }, next: V },
    { t: "\"Você está bem lá?\"", dica: "Ele olha para os lados antes de responder", ef: { rel: { rival: 11 }, estado: { moral: 2 } }, marca: "vitor_bem", next: V },
  ] },
  { id: "b1_banco", arc: 3, quando: "semana3", when: { temporada: 4, titular: false }, scene: { local: "arquibancada", pessoas: ["colega", "eu"] }, lines: [
    { q: "colega", t: "Sabe o que ninguém conta do banco? É gelado. Trouxe uma toalha para cada um." },
    { q: "colega", t: "O {concorrente} saca olhando para o pé. Desde terça. Eu não tenho nada para fazer aqui além de reparar." },
    { q: "", t: "Você nunca tinha visto um treino inteiro sentado. Dá para ver coisas que de pé não aparecem." },
  ], choices: [
    { t: "Pedir vinte minutos a mais depois do treino", dica: "O corpo reclama, o técnico vê", ef: { rel: { tecnico: 7 }, attr: { saque: 1 }, estado: { energia: -7 } }, marca: "vinte_minutos", next: V },
    { t: "Anotar tudo com o Bento", dica: "Dois reservas e um caderno", ef: { attr: { leitura: 2 }, rel: { colega: 6 } }, marca: "caderno_banco", next: V },
    { t: "Ligar para o {mestre}", dica: "Ele atende no primeiro toque", ef: { rel: { mestre: 10 }, estado: { moral: 8 } }, marca: "ligou_mestre", next: V },
  ] },
  { id: "b1_titular", arc: 3, quando: "semana3", when: { temporada: 4, titular: true }, scene: { local: "arquibancada", pessoas: ["colega", "eu"] }, lines: [
    { q: "colega", t: "Você viu a cara do {concorrente} quando leram a escalação? Eu vi. Eu estava sentado do lado dele." },
    { q: "colega", t: "Ele está aqui há dois anos. Hoje arrumou a própria cama e a sua. Não sei se é gentileza ou aviso." },
  ], choices: [
    { t: "Ir falar com o {concorrente}", dica: "Conversa curta. O grupo repara", ef: { attr: { lideranca: 2 }, rel: { tecnico: 3 } }, marca: "falou_reserva", next: V },
    { t: "Deixar a quadra responder", dica: "Menos conversa, mais pressão", ef: { attr: { frieza: 2 } }, next: V },
    { t: "Chamar ele para treinar passe junto", dica: "Vocês dois melhoram. Ele também", ef: { attr: { recepcao: 1, defesa: 1 }, rel: { colega: 4 }, estado: { energia: -4 } }, marca: "treinou_reserva", next: V },
  ] },
  { id: "b1_domingo", arc: 3, quando: "semana6", when: L4, scene: { local: "quarto", pessoas: ["colega", "eu"] }, lines: [
    { q: "", t: "Domingo. O corredor inteiro fala baixo no telefone. Parece uma igreja com chuteira." },
    { q: "", t: "Você ligou. Seu pai atendeu antes de tocar. Disse que era coincidência.", se: { marca: "ligo_domingo" } },
    { q: "", t: "Você não ligou ainda. No visor tem três chamadas dele e uma foto do quintal, sem legenda.", se: { semMarca: "ligo_domingo" } },
    { q: "colega", t: "Lá em casa não tem sinal. Eu ligo para o bar e o seu Dito grita o nome da minha mãe. Demora uns dez minutos. Eu ouço os passarinhos." },
  ], choices: [
    { t: "Emprestar o telefone para o Bento", dica: "Gasta seus créditos. Ele não esquece", ef: { rel: { colega: 12 } }, marca: "emprestou_fone", next: V },
    { t: "Pedir para seu pai contar o dia dele", dica: "Ele fala do quintal por meia hora", ef: { rel: { pai: 9 }, estado: { moral: 7 } }, next: V },
    { t: "Dormir a tarde toda", dica: "O corpo pede. A cabeça agradece", ef: { estado: { energia: 12, moral: -2 } }, next: V },
  ] },
  { id: "b1_curso", arc: 3, quando: "semana8", when: T4, scene: { local: "mesa", pessoas: ["nivaldo", "eu"] }, lines: [
    { q: "nivaldo", t: "Vim ver uma exposição. Mentira. Vim ver se você estava estudando.", se: { clubeNao: "serraec" } },
    { q: "nivaldo", t: "Moro a duas ruas. Vim cobrar pessoalmente.", se: { clube: "serraec" } },
    { q: "nivaldo", t: "Faculdade de manhã, treino à tarde, trabalho à noite. Você está com cara de segunda-feira desde fevereiro.", se: { clube: "unigarcas" } },
    { q: "nivaldo", t: "O contrato de formação tem um curso no meio. Todo mundo assina e ninguém lê essa parte. Eu li.", se: { clubeNao: "unigarcas" } },
    { q: "nivaldo", t: "De cada dez que entram na base, um joga no adulto. Os outros nove também precisam almoçar. Eu fui um dos nove." },
  ], choices: [
    { t: "Combinar uma ligação por semana para estudar", dica: "Nota sobe, tempo some", ef: { rel: { nivaldo: 10 }, estado: { escolar: 1.2, energia: -4 } }, marca: "liga_nivaldo", next: V },
    { t: "\"E se eu for o um?\"", dica: "Ele gosta da pergunta", ef: { rel: { nivaldo: 4 }, attr: { frieza: 1 }, estado: { moral: 6 } }, marca: "sou_o_um", next: V },
    { t: "Perguntar como foi ser um dos nove", dica: "História comprida, café frio", ef: { rel: { nivaldo: 9 }, attr: { leitura: 1 } }, marca: "um_dos_nove", next: V },
  ] },
  { id: "b1_bef", arc: 3, quando: "antes:bef", when: T4, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Semifinal de estadual no seu primeiro ano. Tem gente que sai da base sem saber como é este barulho." },
    { q: "tecnico", t: "Se for a cinco sets, o quinto é de quem dormiu bem. Eu perguntei ao zelador quem dormiu.", se: { longe: true } },
    { q: "tecnico", t: "O balde está seco. Eu não acredito em sinal, mas estou avisando.", se: { longe: false } },
  ], next: V },
  { id: "b1_mala", arc: 3, quando: "semana15", when: T4, scene: { local: "quarto", pessoas: ["colega", "eu"] }, lines: [
    { q: "", t: "Quatro da manhã. A luz do banheiro está acesa. A mala do Bento está em cima da cama, fechada." },
    { q: "colega", t: "Meu pai machucou as costas. É época de colheita. Tem um ônibus às cinco e vinte." },
    { q: "colega", t: "Não precisa falar nada. Eu só queria que alguém soubesse que eu não fugi." },
    { q: "colega", t: "O telefone que você me emprestou... foi assim que eu fiquei sabendo.", se: { marca: "emprestou_fone" } },
    { q: "colega", t: "Seu pai já sabe. Ele disse que eu posso dormir lá na volta, se tiver volta.", se: { marca: "jantar_bento" } },
  ], choices: [
    { t: "Acordar o técnico agora", dica: "Quebra o segredo. Pode dar licença de verdade", ef: { rel: { tecnico: 5, colega: -4 }, attr: { lideranca: 2 } }, marca: "bento_tecnico", next: V },
    { t: "Dar a ele a sua ajuda de custo do mês", dica: "Paga um ajudante na roça. Você aperta o cinto", ef: { rel: { colega: 16 }, estado: { moral: 4, forma: -4 } }, marca: "bento_dinheiro", next: V },
    { t: "Ir com ele até a rodoviária e ficar quieto", dica: "A decisão é dele", ef: { rel: { colega: 9 }, estado: { energia: -8 } }, marca: "bento_rodoviaria", next: V },
  ] },
  { id: "b1_bento_volta", arc: 3, quando: "semana18", when: T4, scene: { local: "quadra", pessoas: ["colega", "tecnico", "eu"] }, lines: [
    { q: "", t: "O Bento está no treino. Mais queimado de sol, com um queijo novo debaixo do braço." },
    { q: "colega", t: "O técnico ligou para o meu pai. Dez dias de licença, passagem paga. Eu fiquei com raiva de você até o segundo dia.", se: { marca: "bento_tecnico" } },
    { q: "colega", t: "Contratamos o filho do vizinho. Ele é péssimo. Meu pai adorou, tem com quem brigar. Eu te devolvo, juro.", se: { marca: "bento_dinheiro" } },
    { q: "colega", t: "Fui, colhi e voltei. No ônibus eu pensei: ele foi até a rodoviária e não disse \"fica\". Foi por isso que eu voltei.", se: { marca: "bento_rodoviaria" } },
    { q: "tecnico", t: "Comovente. Agora os dois na rede, que o bloqueio está parecendo portão de sítio." },
  ], next: V },
  { id: "b1_bco", arc: 3, quando: "antes:bco", when: T4, scene: { local: "quadra", pessoas: ["olheiro", "eu"] }, lines: [
    { q: "olheiro", t: "Copa das Bases. Dezesseis clubes e uns quarenta sujeitos como eu na arquibancada, fingindo que vieram pelo cachorro-quente." },
    { q: "olheiro", t: "Você não me ligou desde fevereiro. Isso é saúde ou é mágoa?", se: { semMarca: "futuro_cais" } },
    { q: "olheiro", t: "O Cais me perguntou se acertei com você. Respondi que pergunta se faz em dezembro.", se: { marca: "futuro_cais" } },
  ], choices: [
    { t: "\"Está anotando o quê?\"", dica: "Ele mostra meia página", ef: { rel: { olheiro: 5 }, attr: { leitura: 1 } }, next: V },
    { t: "\"Assiste o Bento também.\"", dica: "Um favor que ninguém pediu", ef: { rel: { olheiro: 2, colega: 8 } }, marca: "indicou_bento", next: V },
    { t: "Só acenar de longe", dica: "Foco no jogo", ef: { attr: { frieza: 1 }, rel: { olheiro: -2 } }, next: V },
  ] },
  { id: "b1_ferias", arc: 3, quando: "semana21", when: T4, scene: { local: "porta", pessoas: ["ravi", "amigo", "eu"] }, lines: [
    { q: "", t: "A porta do ginásio da {escola0} parece menor. Foi pintada. Por baixo da tinta ainda dá para ler os nomes." },
    { q: "ravi", t: "Dá para acreditar? Tem um novato que me chama de senhor. Eu disse para ele que o poste morde.", se: { marca: "passou_poste" } },
    { q: "ravi", t: "Ainda não dei para ninguém o que você me deu. Estou esperando aparecer quem precise.", se: { marca: "passou_faixa" } },
    { q: "amigo", t: "A \"Manchete\" abre às cinco da manhã. Eu acordo às três. Você reclama do seu técnico? Eu tenho fermento.", se: { marca: "dudu_pao" } },
    { q: "amigo", t: "Jogar em clube é igual à escola, só que ninguém ri quando eu caio. Eu caio do mesmo jeito.", se: { semMarca: "dudu_pao" } },
  ], choices: [
    { t: "Treinar com os garotos do Ravi", dica: "Cansa. Eles vão contar isso por anos", ef: { rel: { ravi: 10, mestre: 4 }, attr: { lideranca: 2 }, estado: { energia: -6 } }, marca: "treinou_garotos", next: V },
    { t: "Passar o dia com o Dudu", dica: "Nenhum dos dois fala de vôlei", ef: { rel: { amigo: 12 }, estado: { moral: 12 } }, marca: "dia_dudu", next: V },
    { t: "Ficar em casa, com seu pai e sua avó", dica: "Sopa, novela, silêncio bom", ef: { rel: { pai: 11 }, estado: { energia: 12, moral: 6 } }, marca: "ferias_casa", next: V },
  ] },
  { id: "b1_bng", arc: 3, quando: "antes:bng", when: T4, scene: { local: "quadra", pessoas: ["tecnico", "colega", "eu"] }, lines: [
    { q: "tecnico", t: "Nacional. Seis jogos para sobrar dois. O {rival} está no nosso grupo, porque sorteio tem senso de humor." },
    { q: "colega", t: "Eu olhei a tabela. Tem viagem de onze horas. Vou levar o queijo." },
  ], choices: [
    { t: "\"Onze horas dá para assistir a todos os jogos deles.\"", dica: "Chega cansado e sabendo", ef: { attr: { leitura: 2 }, estado: { energia: -6 }, rel: { tecnico: 4 } }, next: V },
    { t: "\"Onze horas dá para dormir.\"", dica: "Chega inteiro", ef: { estado: { energia: 9 }, rel: { colega: 3 } }, next: V },
  ] },
  { id: "b1_noite_cais", arc: 3, quando: "semana28", when: { temporada: 4, clube: "cais" }, scene: { local: "quarto", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "Está acordado? Eu passei mal de novo. Foi antes do treino, nem jogo era." },
    { q: "rival", t: "Lá na escola você sabia e não usou. Aqui, se o técnico souber, a vaga é sua. Eu fiz essa conta. Você deve ter feito também.", se: { marca: "guardou_fraqueza" } },
    { q: "rival", t: "Se o técnico souber, a vaga é sua. Eu fiz essa conta. Você deve ter feito também.", se: { semMarca: "guardou_fraqueza" } },
  ], choices: [
    { t: "\"Eu quero a vaga com você inteiro.\"", dica: "Ele fica em silêncio. Depois dorme", ef: { rel: { rival: 14 }, attr: { lideranca: 1 } }, marca: "vitor_inteiro", next: V },
    { t: "Levar ele ao médico do clube na manhã seguinte", dica: "Arriscado para ele. Certo para ele", ef: { rel: { rival: 8, tecnico: 4 }, estado: { energia: -4 } }, marca: "vitor_medico", next: V },
    { t: "\"Fiz a conta.\"", dica: "Honesto demais para quatro da manhã", ef: { rel: { rival: -3 }, attr: { frieza: 2 } }, marca: "fez_conta", next: V },
  ] },
  { id: "b1_noite", arc: 3, quando: "semana28", when: { temporada: 4, clubeNao: "cais" }, scene: { local: "arquibancada", pessoas: ["rival", "eu"] }, lines: [
    { q: "", t: "Vocês se encontram num ginásio neutro, vendo outro jogo. Ele está com o casaco do Cais virado do avesso." },
    { q: "rival", t: "Passei três jogos no banco. Meu pai perguntou se eu queria que ele ligasse para alguém. Eu tenho dezoito anos." },
    { q: "rival", t: "Na escola era mais fácil. Eu só precisava ganhar de você." },
  ], choices: [
    { t: "\"Ainda precisa.\"", dica: "Ele desvira o casaco", ef: { rel: { rival: 10 }, attr: { frieza: 1 } }, marca: "vitor_inteiro", next: V },
    { t: "Contar do seu pior dia", dica: "Troca justa", ef: { rel: { rival: 13 }, estado: { moral: 3 } }, marca: "pior_dia", next: V },
    { t: "Ver o jogo sem falar nada", dica: "Companhia também é conversa", ef: { rel: { rival: 7 }, attr: { leitura: 1 } }, next: V },
  ] },
  { id: "b1_titulo", arc: 3, quando: "titulo", when: T4, scene: { local: "quadra", pessoas: ["colega", "zelador", "eu"] }, lines: [
    { q: "colega", t: "Eu nunca tinha segurado uma taça. É leve! Por que é leve? Tem certeza de que é de verdade?", a: "win" },
    { q: "zelador", t: "Aqui eu guardo na despensa. É o único armário com chave. Fica entre o arroz e o óleo." },
  ], choices: [
    { t: "Mandar a foto para o {mestre}", dica: "Ele responde com um áudio de quatro minutos", ef: { rel: { mestre: 12 }, estado: { moral: 5 } }, marca: "foto_mestre", next: V },
    { t: "Deixar o Bento levar a taça para dormir", dica: "Ele dorme abraçado", ef: { rel: { colega: 11 }, attr: { lideranca: 1 } }, next: V },
  ] },
  { id: "b1_fora", arc: 3, quando: "fora", when: T4, scene: { local: "porta", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "O ônibus vai em silêncio. É assim mesmo. Amanhã alguém ri de alguma coisa e passa." },
    { q: "tecnico", t: "Você está procurando a bola que perdeu o jogo. Foram umas trinta. Nenhuma era só sua." },
  ], choices: [
    { t: "Sentar ao lado do {concorrente}", dica: "Dois da mesma posição, a mesma dor", ef: { attr: { lideranca: 2 }, estado: { moral: 3 } }, next: V },
    { t: "Pedir o vídeo do jogo para esta noite", dica: "Machuca e ensina", ef: { attr: { leitura: 2 }, estado: { moral: -4 }, rel: { tecnico: 5 } }, next: V },
    { t: "Dormir com o fone no ouvido", dica: "Amanhã é outro treino", ef: { estado: { energia: 6, moral: 2 } }, next: V },
  ] },
  { id: "b1_niver", arc: 3, quando: "aniversario", when: T4, scene: { local: "quarto", pessoas: ["colega", "zelador", "eu"] }, lines: [
    { q: "zelador", t: "Jantar às sete. Hoje é sete e dez. Só hoje." },
    { q: "colega", t: "{idade} anos! O bolo é de fubá. Tem queijo dentro. Era para ser surpresa.", a: "win" },
    { q: "", t: "Tem uma caixa pelo correio, com a letra do seu pai. Dentro, um pão embrulhado em jornal. Chegou duro. Você come mesmo assim.", se: { longe: true } },
  ], next: V },
  { id: "b1_fim_taca", arc: 3, quando: "fim", when: { temporada: 4, titulosMin: 1 }, scene: { local: "quarto", pessoas: ["zelador", "colega", "eu"] }, lines: [
    { q: "zelador", t: "Fim de ano eu conto as chaves. Entregaram vinte e seis. Eu tinha dado trinta e uma." },
    { q: "colega", t: "Cinco foram embora. A gente ficou. E ficou com taça na despensa." },
    { q: "zelador", t: "A sua eu não vou pedir. Só não perde." },
  ], next: V },
  { id: "b1_fim", arc: 3, quando: "fim", when: { temporada: 4, titulosMax: 0 }, scene: { local: "quarto", pessoas: ["zelador", "colega", "eu"] }, lines: [
    { q: "zelador", t: "Fim de ano eu conto as chaves. Entregaram vinte e seis. Eu tinha dado trinta e uma." },
    { q: "colega", t: "Cinco foram embora. Um era melhor do que eu. Eu não entendo como isso funciona." },
    { q: "zelador", t: "Funciona assim: quem fica, volta. A sua eu não vou pedir. Só não perde." },
  ], next: V },
];
