// Arco 4, "Primeiro contrato": o primeiro ano de profissional. O motivo da assinatura (casa, minutos ou dinheiro) volta o ano inteiro.
const V = "CENTRAL", P1 = { proAno: 1 }, com = (o) => ({ proAno: 1, ...o });
const LEAL = "contrato_lealdade", MIN = "contrato_minutos", GRANA = "contrato_dinheiro";
export const PRO1 = [
  { id: "c4_inicio", arc: 4, quando: "semana0", when: P1, scene: { local: "vestiario", pessoas: ["veterano", "eu"] }, lines: [
    { q: "", t: "Seu armário tem uma etiqueta nova. Por baixo dá para ler o nome de quem saiu." },
    { q: "veterano", t: "Não arranca a de baixo. Dá azar. Eu tenho três embaixo da minha." },
    { q: "veterano", t: "Você ficou em casa. Metade do vestiário achou bonito e a outra metade perguntou quanto você deixou de ganhar.", se: { marca: LEAL } },
    { q: "veterano", t: "Você veio para jogar, ouvi dizer. Bom. Aqui se joga muito e se reclama durante.", se: { marca: MIN } },
    { q: "veterano", t: "Você foi o garoto mais caro da janela. Não fui eu que contei. Foi o jornal, com foto.", se: { marca: GRANA } },
    { q: "veterano", t: "Eu mudei de clube no mesmo caminhão que você, se quiser saber. O joelho pediu outro ar.", se: { semMarca: LEAL } },
  ], choices: [
    { t: "\"O que eu preciso saber?\"", dica: "Ele gosta de quem pergunta", ef: { rel: { veterano: 8 }, attr: { leitura: 1 } }, next: V },
    { t: "\"Eu vim tomar uma vaga.\"", dica: "O vestiário fica quieto por um segundo", ef: { attr: { frieza: 2 }, rel: { tecnico: 3, veterano: -2 } }, marca: "vim_tomar_vaga", next: V },
    { t: "Colar a etiqueta com mais força", dica: "Ele ri pelo nariz", ef: { rel: { veterano: 5 }, estado: { moral: 5 } }, next: V },
  ] },
  { id: "c4_tecnico", arc: 4, quando: "semana1", when: P1, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Na base te pagavam para aprender. Aqui te pagam para acertar. Aprender continua permitido, em outro horário." },
    { q: "tecnico", t: "{concorrente} está na sua posição. Tem filho, financiamento e nenhuma vontade de sentar." },
  ], choices: [
    { t: "Chegar uma hora antes todo dia", dica: "O técnico anota. O corpo também", ef: { rel: { tecnico: 7 }, estado: { energia: -9 } }, marca: "hora_antes", next: V },
    { t: "Pedir para treinar contra {concorrente}", dica: "Aprende rápido e apanha", ef: { attr: { frieza: 1, leitura: 1 }, rel: { tecnico: 3 }, estado: { energia: -4 } }, marca: "treina_contra", next: V },
    { t: "\"Eu espero a minha hora.\"", dica: "Ele respeita. Também esquece", ef: { estado: { energia: 6, moral: 3 } }, next: V },
  ] },
  { id: "c4_estreia", arc: 4, quando: "antes:ser", when: P1, scene: { local: "vestiario", pessoas: ["veterano", "tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Vinte e duas rodadas. Quem cai chora em julho. Quem sobe também." },
    { q: "veterano", t: "Vai ouvir seu nome no alto-falante. Vai sair errado. O meu saiu \"Túlio Bairros\" por quatro anos." },
    { q: "", t: "O túnel tem doze passos. Você não lembra de nenhum deles." },
  ], next: V },
  { id: "c4_salario", arc: 4, quando: "semana4", when: P1, scene: { local: "escritorio", pessoas: ["pai", "eu"] }, lines: [
    { q: "", t: "O primeiro salário caiu às seis da manhã. Seu pai pediu para ver a tela. Pediu de novo." },
    { q: "pai", t: "Eu trabalhei onze meses para juntar isso, em noventa e oito. Não estou reclamando. Estou contando." },
    { q: "pai", t: "Os dez por cento do Caio já saíram. Eu procurei o \"quê\". Achei. Estava na página nove.", se: { marca: "agente_caio" } },
  ], choices: [
    { t: "Mandar a metade para casa", dica: "Ele reclama e aceita", ef: { rel: { pai: 13 }, dinheiro: -900, estado: { moral: 8 } }, marca: "metade_casa", next: V },
    { t: "Guardar tudo", dica: "Chato. Útil daqui a um tempo", ef: { attr: { frieza: 1 }, rel: { pai: 5 }, dinheiro: 600 }, marca: "guardou_salario", next: V },
    { t: "Pagar um jantar para quem ajudou", dica: "Doze pessoas, uma conta comprida", ef: { rel: { pai: 5, amigo: 7, colega: 5 }, dinheiro: -500, estado: { moral: 10 } }, marca: "jantar_salario", next: V },
  ] },
  { id: "c4_banco", arc: 4, quando: "semana8", when: com({ titular: false }), scene: { local: "quadra", pessoas: ["veterano", "eu"] }, lines: [
    { q: "", t: "Oito semanas de colete. Você já sabe qual cadeira do banco range." },
    { q: "veterano", t: "É a terceira. Eu mesmo quebrei, em um ano ruim." },
    { q: "veterano", t: "O dinheiro caiu certinho, não caiu? Pois é. O dinheiro não sabe que você está sentado.", se: { marca: GRANA } },
    { q: "veterano", t: "Você veio para jogar e está sentado. Eu entendo a cara.", se: { marca: MIN } },
  ], choices: [
    { t: "Bater na porta do técnico", dica: "Pode abrir ou fechar", ef: { rel: { tecnico: 6 }, attr: { lideranca: 1 }, estado: { moral: 4 } }, marca: "bateu_porta", next: V },
    { t: "Estudar o jogo do banco", dica: "De lá se vê a quadra inteira", ef: { attr: { leitura: 3 } }, marca: "estudou_banco", next: V },
    { t: "Pedir ao Túlio para ficar depois do treino", dica: "Ele fica. O joelho dele não queria", ef: { rel: { veterano: 9 }, attr: { ataque: 1, defesa: 1 }, estado: { energia: -6 } }, next: V },
  ] },
  { id: "c4_titular", arc: 4, quando: "semana8", when: com({ titular: true }), scene: { local: "quadra", pessoas: ["veterano", "eu"] }, lines: [
    { q: "veterano", t: "Titular com vinte anos. Sabe o que eu fazia com vinte anos? Carregava a água do titular." },
    { q: "veterano", t: "{concorrente} treinou sozinho hoje até apagarem a luz. Achei que você devia saber." },
  ], choices: [
    { t: "Ficar treinando com ele amanhã", dica: "Os dois melhoram. Um só joga", ef: { attr: { lideranca: 2 }, rel: { veterano: 6 }, estado: { energia: -6 } }, marca: "treinou_concorrente", next: V },
    { t: "Dormir bem e não pensar nisso", dica: "Também é profissional", ef: { attr: { frieza: 1 }, estado: { energia: 8 } }, next: V },
  ] },
  { id: "c4_caio", arc: 4, quando: "semana10", when: com({ marca: "agente_caio" }), scene: { local: "escritorio", pessoas: ["olheiro", "eu"] }, lines: [
    { q: "olheiro", t: "Tenho uma marca, uma entrevista e um almoço. Tudo no mesmo dia do seu treino. Coincidência." },
    { q: "olheiro", t: "Eu trabalho para você. Só que eu também como." },
  ], choices: [
    { t: "Faltar ao treino e ir", dica: "Dinheiro na conta, cara fechada no clube", ef: { dinheiro: 3500, rel: { olheiro: 8, tecnico: -9 }, rep: { nacional: 3 } }, marca: "faltou_treino", next: V },
    { t: "\"Remarca. Meu treino é às nove.\"", dica: "Ele remarca. Com um suspiro", ef: { rel: { olheiro: 2, tecnico: 5 } }, marca: "caio_remarcou", next: V },
    { t: "\"Me mostra as contas primeiro.\"", dica: "Ninguém pedia isso a ele fazia tempo", ef: { attr: { leitura: 1, frieza: 1 }, rel: { olheiro: -4, pai: 6 } }, marca: "viu_contas", next: V },
  ] },
  { id: "c4_sem_caio", arc: 4, quando: "semana10", when: com({ semMarca: "agente_caio" }), scene: { local: "escritorio", pessoas: ["olheiro", "pai", "eu"] }, lines: [
    { q: "olheiro", t: "Passei por aqui por acaso. O acaso custou duas passagens." },
    { q: "olheiro", t: "Você assinou sem mim e assinou mal. Não muito. Uns quinze por cento mal." },
    { q: "pai", t: "Quinze por cento é mais do que os seus dez. Eu fiz a conta num guardanapo. Quer ver o guardanapo?" },
  ], choices: [
    { t: "\"Na próxima janela a gente conversa.\"", dica: "A porta fica encostada", ef: { rel: { olheiro: 7 } }, next: V },
    { t: "\"Eu fico com o guardanapo.\"", dica: "Seu pai emoldura", ef: { rel: { pai: 10, olheiro: -5 }, estado: { moral: 5 } }, marca: "guardanapo", next: V },
  ] },
  { id: "c4_bento", arc: 4, quando: "semana13", when: P1, scene: { local: "arquibancada", pessoas: ["colega", "eu"] }, lines: [
    { q: "colega", t: "Joguei ontem! Nove pontos! Um foi sem querer, mas o placar não perguntou.", a: "win" },
    { q: "colega", t: "Mandei a metade do salário para o meu pai. Ele comprou uma vaca. Deu o seu nome a ela.", },
    { q: "colega", t: "Você ainda está na minha lista de telefone como \"cama de baixo\". Não vou mudar." },
  ], choices: [
    { t: "\"A vaca saca bem?\"", dica: "Ele ri por um minuto inteiro", ef: { rel: { colega: 9 }, estado: { moral: 7 } }, next: V },
    { t: "Combinar um domingo na roça", dica: "Um dia sem bola", ef: { rel: { colega: 11 }, estado: { energia: 6, moral: 5 } }, marca: "domingo_roca", next: V },
  ] },
  { id: "c4_copa", arc: 4, quando: "antes:cop", when: P1, scene: { local: "vestiario", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Copa é quarta-feira à noite, ginásio frio e gente que não tem nada a perder. Tratem como final ou voltem de ônibus calado." },
  ], next: V },
  { id: "c4_dudu", arc: 4, quando: "semana16", when: P1, scene: { local: "arquibancada", pessoas: ["amigo", "eu"] }, lines: [
    { q: "amigo", t: "Paguei ingresso inteiro para te ver. Inteiro! Na escola eu te via de graça e você ainda me devia o lanche." },
    { q: "amigo", t: "A \"Manchete\" abriu filial. São duas mesas. Uma é minha.", se: { marca: "dudu_pao" } },
    { q: "amigo", t: "Um menino da fila tinha a sua camisa. Eu disse que te conhecia. Ele pediu prova. Eu não tinha prova!" },
  ], choices: [
    { t: "Descer com ele e achar o menino", dica: "O Dudu ganha a prova dele", ef: { rel: { amigo: 11 }, rep: { local: 3 }, estado: { moral: 6 } }, marca: "prova_dudu", next: V },
    { t: "Dar a camisa suada ao Dudu", dica: "\"Isso é nojento. Obrigado.\"", ef: { rel: { amigo: 9 }, estado: { moral: 7 } }, next: V },
  ] },
  { id: "c4_vitor_fora", arc: 4, quando: "semana19", when: com({ marca: "vitor_vai" }), scene: { local: "vestiario", pessoas: ["rival", "eu"] }, lines: [
    { q: "", t: "Chamada de vídeo. Atrás do Vítor há uma janela e atrás da janela só há neve." },
    { q: "rival", t: "Ninguém fala no vestiário aqui. Achei que era comigo. É com todo mundo. Quase senti falta de você." },
    { q: "rival", t: "O colete azul está na parede. Perguntaram se era de um campeonato. Eu disse que sim.", se: { marca: "colete_vitor" } },
  ], choices: [
    { t: "\"Volta, então.\"", dica: "Ele olha a neve", ef: { rel: { rival: 6 } }, next: V },
    { t: "\"Aprende a sacar aí e me ensina.\"", dica: "Ele ensina na hora, com um copo", ef: { attr: { saque: 1 }, rel: { rival: 7 } }, next: V },
  ] },
  { id: "c4_vitor", arc: 4, quando: "semana19", when: com({ semMarca: "vitor_vai" }), scene: { local: "rede", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "Meu pai não vem mais aos jogos. Eu pedi. Foi a melhor conversa que a gente já teve. Durou quarenta segundos." },
    { q: "rival", t: "Você perguntou o que eu queria sem ele na sala. Era isto. Uma sala sem ele.", se: { marca: "vitor_quer" } },
    { q: "rival", t: "Fiquei no país por sua causa. Não conta para ninguém. Se contar, eu nego.", se: { marca: "vitor_fica" } },
  ], choices: [
    { t: "\"E está jogando melhor?\"", dica: "\"Muito.\" Ele não sorri. Quase", ef: { rel: { rival: 7 }, attr: { leitura: 1 } }, next: V },
    { t: "\"Então agora não tem desculpa.\"", dica: "Era o que ele precisava ouvir", ef: { rel: { rival: 6 }, attr: { frieza: 1 } }, next: V },
  ] },
  { id: "c4_tulio", arc: 4, quando: "semana22", when: P1, scene: { local: "vestiario", pessoas: ["veterano", "fisio", "eu"] }, lines: [
    { q: "fisio", t: "Eu disse a ele: mais um ano. Ele ouviu \"mais um\". Os dois estamos certos e ele está mancando." },
    { q: "veterano", t: "O doutor é pessimista. É a profissão dele. A minha é subir a escada." },
    { q: "veterano", t: "Você contou os degraus comigo no dia em que subiu. Agora eu conto de dois em dois. Para baixo.", se: { marca: "subiu_tulio" } },
  ], choices: [
    { t: "Carregar a bolsa dele até o carro", dica: "Ele deixa. Isso é grave", ef: { rel: { veterano: 11 }, attr: { lideranca: 1 } }, marca: "bolsa_tulio", next: V },
    { t: "\"O que você vai fazer depois?\"", dica: "Ele responde \"depois do quê?\"", ef: { rel: { veterano: 5 }, attr: { leitura: 1 } }, marca: "depois_tulio", next: V },
  ] },
  { id: "c4_titulo", arc: 4, quando: "titulo", when: P1, scene: { local: "vestiario", pessoas: ["veterano", "eu"] }, lines: [
    { q: "veterano", t: "Quatro. Agora são quatro. Quinze anos para três e um ano com você para uma. Não vou fazer a conta.", a: "win" },
    { q: "", t: "Alguém ligou o som. Era música ruim. Ninguém trocou." },
  ], next: V },
  { id: "c4_fora", arc: 4, quando: "fora", when: P1, scene: { local: "vestiario", pessoas: ["tecnico", "veterano", "eu"] }, lines: [
    { q: "tecnico", t: "Fora. O ônibus sai em vinte minutos. Quem quiser quebrar alguma coisa, quebre a garrafa d'água, que é de plástico." },
    { q: "veterano", t: "Na base o técnico consolava. Aqui ele diz o horário do ônibus. É a mesma coisa." },
  ], next: V },
  { id: "c4_reporter", arc: 4, quando: "semana30", when: P1, scene: { local: "arquibancada", pessoas: ["reporter", "eu"] }, lines: [
    { q: "reporter", t: "Nando Prado, coluna \"Bola Dentro\". Pergunta rápida: você acha que o {escola} usou você direito este ano?" },
    { q: "", t: "O gravador está ligado. A luz vermelha parece maior do que é." },
  ], choices: [
    { t: "\"Usou quem trabalhou mais.\"", dica: "Manchete pequena, vestiário em paz", ef: { rel: { tecnico: 7, reporter: -2 } }, next: V },
    { t: "\"Podia ter usado mais.\"", dica: "Manchete grande", ef: { rep: { nacional: 5 }, rel: { tecnico: -7, reporter: 8 }, attr: { frieza: 1 } }, marca: "falou_jornal", next: V },
    { t: "\"Pergunta para o Túlio. Ele fala bonito.\"", dica: "O Túlio fala por quarenta minutos", ef: { rel: { veterano: 5, reporter: 4 }, estado: { moral: 5 } }, next: V },
  ] },
  { id: "c4_niver", arc: 4, quando: "aniversario", when: P1, scene: { local: "vestiario", pessoas: ["pai", "colega", "eu"] }, lines: [
    { q: "pai", t: "{idade} anos. Eu tinha essa idade quando você ainda era uma ideia. Uma ideia cara." },
    { q: "colega", t: "Trouxe bolo com queijo. O segurança provou. Me deixou entrar com o carro!", a: "win" },
  ], next: V },
  // desfechos: um para cada motivo de assinatura
  { id: "c4_fim_leal", arc: 4, quando: "fim", when: com({ marca: LEAL }), scene: { local: "arquibancada", pessoas: ["zelador", "veterano", "eu"] }, lines: [
    { q: "zelador", t: "Atravessei a rua para ver o senhor de profissional. Senhor. Eu disse senhor. Não se acostume." },
    { q: "veterano", t: "Ficar também é uma escolha. As pessoas só notam quem vai embora." },
    { q: "zelador", t: "O garoto do quarto nove pendurou uma foto sua. Eu tirei. Era em cima da tomada. Pus do lado.", se: { marca: "jantar_nove" } },
  ], choices: [
    { t: "\"Aqui é a minha casa.\"", dica: "A diretoria escuta. O preço também", ef: { rel: { tecnico: 9, zelador: 8 }, estado: { moral: 8 } }, marca: "fim4_casa", next: V },
    { t: "\"No ano que vem eu não sei.\"", dica: "Verdade dita a tempo", ef: { attr: { frieza: 2 }, rel: { veterano: 4 } }, marca: "fim4_livre", next: V },
  ] },
  { id: "c4_fim_min", arc: 4, quando: "fim", when: com({ marca: MIN }), scene: { local: "quadra", pessoas: ["tecnico", "veterano", "eu"] }, lines: [
    { q: "tecnico", t: "Você chegou pedindo quadra. Eu tenho aqui os seus minutos. Imprimi. Deu frente e verso." },
    { q: "veterano", t: "Tem gente com o dobro do seu salário e a metade dessa folha." },
    { q: "tecnico", t: "E o próximo que vier pedir minutos vai ouvir o seu nome. Como exemplo ou como aviso, você escolhe." },
  ], choices: [
    { t: "Guardar a folha", dica: "Vai para o lado do diploma", ef: { estado: { moral: 9 }, attr: { frieza: 1 } }, marca: "fim4_folha", next: V },
    { t: "Pedir o vídeo de todos os erros", dica: "Quatro horas. Ele separou antes de você pedir", ef: { attr: { leitura: 3 }, rel: { tecnico: 7 } }, marca: "fim4_erros", next: V },
  ] },
  { id: "c4_fim_grana", arc: 4, quando: "fim", when: com({ marca: GRANA }), scene: { local: "escritorio", pessoas: ["pai", "eu"] }, lines: [
    { q: "pai", t: "Troquei o telhado. Primeira chuva sem balde em vinte e dois anos. Fiquei acordado para ouvir." },
    { q: "pai", t: "Agora me responde uma coisa e não olha para o telhado. Valeu a pena para você?" },
  ], choices: [
    { t: "\"Valeu. Eu ouvi a chuva também.\"", dica: "Ele finge que caiu um cisco", ef: { rel: { pai: 14 }, estado: { moral: 9 } }, marca: "fim4_telhado", next: V },
    { t: "\"Paguei em jogos no banco.\"", dica: "Ele não discute. Põe mais café", ef: { rel: { pai: 8 }, attr: { frieza: 2 } }, marca: "fim4_preco", next: V },
  ] },
];
