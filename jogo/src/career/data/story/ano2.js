// Segundo ano (arco 2, "O ano do meio"): Caíque se formou, chega o Ravi, e em julho um clube abre a porta por uma semana.
const T2 = { temporada: 2 }, V = "CENTRAL";
export const ANO2 = [
  { id: "a2_volta", arc: 2, quando: "semana0", when: T2, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "O armário do Caíque está vazio. Ele deixou uma meia. Ninguém teve coragem de tirar." },
    { q: "tecnico", t: "Deixou a braçadeira também. Faixa de elástico, dois reais. Pesa mais do que parece." },
    { q: "tecnico", t: "No fim do ano você me disse que ia falar mais alto. Estou ouvindo.", se: { marca: "assumiu_voz" } },
    { q: "tecnico", t: "Ele me contou que você ajudou a enrolar a rede no último dia. Não esqueceu.", se: { marca: "enrolou_rede" } },
    { q: "tecnico", t: "Eu preciso de um capitão até sexta. Pensei em você. Pensei no Dudu também, e depois pensei no Dudu falando com o juiz." },
  ], choices: [
    { t: "\"Eu fico com ela.\"", dica: "Você vira capitão. A cobrança dobra", ef: { rel: { tecnico: 6 }, attr: { lideranca: 3 }, estado: { moral: -3 } }, marca: "capitao_eu", next: V },
    { t: "\"O Dudu merece mais.\"", dica: "Dudu vira capitão e nunca esquece", ef: { rel: { amigo: 14, tecnico: -2 } }, marca: "capitao_dudu", next: V },
    { t: "\"O time devia votar.\"", dica: "Justo, e o resultado pode doer", ef: { rel: { tecnico: 3 }, attr: { lideranca: 1 } }, next: "a2_voto" },
  ] },
  { id: "a2_voto", arc: 2, scene: { local: "arquibancada", pessoas: ["amigo", "eu"] }, lines: [
    { q: "", t: "Papel de caderno rasgado, caixa de tênis como urna. O técnico conta em voz alta." },
    { q: "amigo", t: "Empate. Cinco seus, cinco meus e um para a bola Sogra.", a: "win" },
    { q: "amigo", t: "Eu votei em você, só para constar. Em quem você votou?" },
  ], choices: [
    { t: "\"Em você. Fica com ela.\"", dica: "Dudu vira capitão", ef: { rel: { amigo: 14 } }, marca: "capitao_dudu", next: V },
    { t: "\"Em mim. E agradeço o seu.\"", dica: "Você vira capitão, com honestidade", ef: { rel: { amigo: 4 }, attr: { lideranca: 2, frieza: 1 } }, marca: "capitao_eu", next: V },
    { t: "\"Na Sogra.\"", dica: "Dudu ri tanto que entrega a faixa para você", ef: { rel: { amigo: 8 }, attr: { lideranca: 1 }, estado: { moral: 5 } }, marca: "capitao_eu", next: V },
  ] },
  { id: "a2_ravi", arc: 2, quando: "semana1", when: T2, scene: { local: "rede", pessoas: ["ravi", "eu"] }, lines: [
    { q: "ravi", t: "É aqui o vôlei? Eu sou o Ravi. Minha mãe falou que é para eu parar de quebrar coisa em casa." },
    { q: "", t: "Catorze anos e uma mão que parece emprestada de alguém maior. Ele encosta no bordo da rede sem pular direito." },
    { q: "ravi", t: "O técnico disse que o novato monta isso. Tem manual?" },
  ], choices: [
    { t: "Montar junto e avisar do poste da esquerda", dica: "Ele cola em você. Gasta sua energia", ef: { rel: { ravi: 12 }, attr: { lideranca: 2 }, estado: { energia: -5 } }, marca: "ajudou_ravi", next: V },
    { t: "\"Monta sozinho. Eu montei.\"", dica: "Ele aprende do jeito difícil", ef: { rel: { ravi: -5 }, attr: { frieza: 1 } }, marca: "cobrou_ravi", next: V },
    { t: "\"Deixa a rede. Me mostra esse salto de novo.\"", dica: "O time torce o nariz, mas você viu primeiro", ef: { rel: { ravi: 7, amigo: -3, tecnico: 3 }, attr: { leitura: 1 } }, marca: "viu_ravi", next: V },
  ] },
  { id: "a2_amistoso", arc: 2, quando: "antes:amistoso", when: T2, scene: { local: "rede", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "Outro ano, outro amistoso. Este ano eu sou o capitão. Eles nem votaram." },
    { q: "rival", t: "Você também está com a faixa. Fica melhor no braço certo, só para avisar.", se: { marca: "capitao_eu" } },
    { q: "rival", t: "Deram a faixa para o baixinho? Ele me mandou uma foto. Doze fotos.", se: { marca: "capitao_dudu" } },
    { q: "rival", t: "E quem é aquele poste que vocês contrataram?" },
  ], choices: [
    { t: "\"É o Ravi. Aprende o nome.\"", dica: "O novato escuta e cresce dois centímetros", ef: { rel: { ravi: 7, rival: -2 } }, marca: "apresentou_ravi", next: V },
    { t: "\"É só um novato.\"", dica: "Tira o peso dele. E o brilho", ef: { rel: { ravi: -3, rival: 2 } }, next: V },
  ] },
  { id: "a2_amistoso_fim", arc: 2, quando: "depois:amistoso", when: T2, scene: { local: "arquibancada", pessoas: ["ravi", "amigo", "eu"] }, lines: [
    { q: "amigo", t: "{placar}. Primeiro jogo do ano e eu já perdi a voz." },
    { q: "ravi", t: "É sempre assim? O coração bate no ouvido?" },
    { q: "ravi", t: "A gente ganhou e eu estou com vontade de vomitar. Isso é normal?", se: { venceu: true } },
    { q: "ravi", t: "Eu fiquei olhando a bola cair. Ela caiu muito devagar. Eu não me mexi.", se: { venceu: false } },
  ], choices: [
    { t: "\"É. Piora na liga. Depois você sente falta.\"", dica: "Verdade de quem já passou por isso", ef: { rel: { ravi: 6 }, attr: { lideranca: 1 } }, next: V },
    { t: "\"Comigo nunca bateu.\"", dica: "Dudu sabe que é mentira", ef: { rel: { amigo: 2, ravi: -2 }, estado: { moral: 4 } }, next: V },
  ] },
  { id: "a2_pai", arc: 2, quando: "semana5", when: T2, scene: { local: "porta", pessoas: ["pai", "eu"] }, lines: [
    { q: "", t: "Seu pai dorme sentado na mesa da cozinha, de jaleco. Tem uma conta de luz embaixo do cotovelo dele." },
    { q: "pai", t: "Cortaram dois do turno. Sobrou para quem ficou. É até julho, no máximo agosto." },
    { q: "pai", t: "Você já segurou a janta uma vez. Eu lembro do macarrão. Todo mundo lembra do macarrão.", se: { marca: "cuidou_avo" } },
    { q: "pai", t: "Não quero que você largue nada. Só estou falando porque você ia descobrir." },
  ], choices: [
    { t: "Trabalhar na feira aos domingos", dica: "Ajuda em casa, some com o descanso", ef: { rel: { pai: 9 }, estado: { energia: -12, moral: 3 }, attr: { resistencia: 2 } }, marca: "trabalhou_feira", next: V },
    { t: "Assumir a casa durante a semana", dica: "Sobra menos tempo para o estudo", ef: { rel: { pai: 7 }, estado: { escolar: -0.6, energia: -4 } }, marca: "assumiu_casa", next: V },
    { t: "\"Eu vou jogar tanto que isso acaba.\"", dica: "Promessa grande. Ele sorri, você carrega", ef: { rel: { pai: 2 }, attr: { frieza: 1 }, estado: { moral: 6 } }, marca: "prometeu_futuro", next: V },
  ] },
  { id: "a2_dudu", arc: 2, quando: "semana8", when: T2, scene: { local: "arquibancada", pessoas: ["amigo", "eu"] }, lines: [
    { q: "amigo", t: "Minha mãe abriu a padaria. A nossa, com placa e tudo. Eu entro às quatro da manhã." },
    { q: "amigo", t: "Ontem eu passei uma bola de olho fechado. Não foi técnica. Foi sono." },
    { q: "amigo", t: "Você ficou sacando para mim no ano passado. Eu ainda devo aquelas horas. Só não sei se tenho de onde tirar.", se: { marca: "treinou_dudu" } },
    { q: "amigo", t: "Pensei em parar. Pensei só. Não faz essa cara." },
  ], choices: [
    { t: "Falar com o técnico para mudar o horário dele", dica: "Dudu treina mais tarde. O técnico resmunga", ef: { rel: { amigo: 9, tecnico: -3 } }, marca: "salvou_dudu", next: V },
    { t: "Ir à padaria uma vez por semana ajudar", dica: "Pão quente e olheira", ef: { rel: { amigo: 13 }, estado: { energia: -8, moral: 5 } }, marca: "ajudou_padaria", next: V },
    { t: "\"Se você parar, eu entendo.\"", dica: "Ele não esperava ouvir isso de você", ef: { rel: { amigo: -5 }, attr: { frieza: 1 } }, marca: "aceitou_saida", next: V },
  ] },
  { id: "a2_liga", arc: 2, quando: "antes:liga", when: T2, scene: { local: "quadra", pessoas: ["ravi", "eu"] }, lines: [
    { q: "ravi", t: "Amarrei o tênis quatro vezes. Agora ele está apertado demais e eu não quero mexer." },
    { q: "ravi", t: "Montei a rede hoje. O poste mordeu. Agora eu sou do time, né?", se: { marca: "ajudou_ravi" } },
    { q: "ravi", t: "Montei a rede sozinho de novo. Já faço em nove minutos.", se: { marca: "cobrou_ravi" } },
    { q: "ravi", t: "Você disse que viu meu salto. O que você viu?", se: { marca: "viu_ravi" } },
  ], choices: [
    { t: "Soltar e amarrar o tênis dele", dica: "Um gesto de capitão, com ou sem faixa", ef: { rel: { ravi: 9 }, attr: { lideranca: 2 } }, marca: "amarrou_tenis", next: V },
    { t: "\"Olha para mim no primeiro ponto. Só no primeiro.\"", dica: "Divide o peso com ele", ef: { rel: { ravi: 7 }, estado: { moral: 3 } }, next: V },
    { t: "\"Se concentra e não atrapalha.\"", dica: "Foco em você", ef: { rel: { ravi: -7 }, attr: { frieza: 1 } }, marca: "seco_ravi", next: V },
  ] },
  { id: "a2_liga_fim", arc: 2, quando: "semana14", when: T2, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Liga encerrada. {lugarLiga}º lugar." },
    { q: "tecnico", t: "Ganhamos. Sabe o que me preocupa? Ninguém reclamou de nada a semana inteira.", se: { ligaMax: 1 } },
    { q: "tecnico", t: "No meio do caminho. O meio é o pior lugar. Ninguém tem pena e ninguém tem medo.", se: { ligaMin: 2, ligaMax: 4 } },
    { q: "tecnico", t: "O segundo ano é assim. No primeiro ninguém te conhece. Agora eles estudam você.", se: { ligaMin: 5 } },
    { q: "tecnico", t: "Eles já sabem de onde você bate e para onde você olha. Precisa inventar alguma coisa." },
  ], choices: [
    { t: "Estudar os seus próprios jogos", dica: "Dói de ver. Ensina", ef: { attr: { leitura: 2 }, estado: { moral: -3 } }, marca: "viu_a_si", next: V },
    { t: "Treinar o que você faz pior", dica: "Fica mais completo, irrita", ef: { attr: { recepcao: 1, bloqueio: 1, levantamento: 1 }, estado: { energia: -5 } }, next: V },
    { t: "\"Deixa estudarem.\"", dica: "Confiança alta", ef: { estado: { moral: 7 }, rel: { tecnico: -2 } }, next: V },
  ] },
  { id: "a2_copa", arc: 2, quando: "antes:copa", when: T2, scene: { local: "arquibancada", pessoas: ["olheiro", "eu"] }, lines: [
    { q: "olheiro", t: "Tenho um papel no bolso com o seu nome. Não é bilhete de ônibus." },
    { q: "olheiro", t: "Clube Atlético do Cais. Uma semana de observação em julho. Treina com os garotos da base, dorme no alojamento, come mal e volta." },
    { q: "olheiro", t: "No ano passado eu avisei para não faltar a nada em julho. Eu falo as coisas uma vez só.", se: { temporadaMin: 2 } },
    { q: "olheiro", t: "Não é contrato. É uma porta encostada." },
  ], choices: [
    { t: "\"O Vítor também vai?\"", dica: "Caio responde com um sorriso", ef: { rel: { olheiro: 2 }, attr: { leitura: 1 } }, marca: "perguntou_vitor", next: V },
    { t: "\"Tem vaga para mais um? O Ravi.\"", dica: "Generoso. Caio anota os dois", ef: { rel: { olheiro: 4, ravi: 9 } }, marca: "indicou_ravi", next: V },
    { t: "\"Vou falar com o meu pai.\"", dica: "Caio respeita. Seu pai também", ef: { rel: { pai: 6 } }, next: V },
  ] },
  { id: "a2_julho", arc: 2, quando: "semana21", when: T2, scene: { local: "porta", pessoas: ["amigo", "pai", "eu"] }, lines: [
    { q: "pai", t: "O ônibus para o Cais sai segunda, às cinco e meia. Eu já vi a tabela. Só vi." },
    { q: "amigo", t: "Segunda é a festa da padaria. Um ano... quer dizer, seis meses. Minha mãe não sabe esperar um ano." },
    { q: "amigo", t: "E o time inteiro vai treinar na praça. Eu prometi que você ia. Prometi sem perguntar, foi mal." },
    { q: "pai", t: "Lá não vai ter ninguém para lembrar você de comer.", se: { marca: "mentiu_cafe" } },
  ], choices: [
    { t: "Ir para o clube a semana toda", dica: "Aprende muito, falta com os amigos", ef: { rel: { olheiro: 10, amigo: -8, pai: 2 }, attr: { ataque: 1, recepcao: 1, leitura: 2 }, estado: { energia: -10, forma: 12 } }, marca: "foi_clube", next: V },
    { t: "Ficar com o time", dica: "O grupo se fecha, Caio risca uma linha", ef: { rel: { amigo: 12, ravi: 8, olheiro: -10 }, attr: { lideranca: 2 }, estado: { moral: 10, forma: 5 } }, marca: "ficou_time", next: V },
    { t: "Festa na segunda, ônibus na terça", dica: "Chega atrasado nos dois lugares", ef: { rel: { amigo: 5, olheiro: -2 }, attr: { recepcao: 1, resistencia: 1 }, estado: { energia: -14, moral: 4 } }, marca: "dois_lugares", next: V },
  ] },
  { id: "a2_depois_julho", arc: 2, quando: "semana23", when: T2, scene: { local: "rede", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "Dormi embaixo de você por cinco dias. Você ronca. Isso devia constar no relatório.", se: { marca: "foi_clube" } },
    { q: "rival", t: "Chamaram seu nome na segunda, no Cais. Três vezes. Eu disse que você tinha coisa melhor para fazer.", se: { marca: "ficou_time" } },
    { q: "rival", t: "Quem chega um dia atrasado no alojamento fica com o colchão da porta. Você mereceu.", se: { marca: "dois_lugares" } },
    { q: "rival", t: "Tinha uns vinte lá melhores do que eu. Eu nunca tinha visto nem um." },
    { q: "rival", t: "Não conta para ninguém que eu falei isso." },
  ], choices: [
    { t: "\"Eu também fiquei com medo.\"", dica: "Vocês deixam de ser só rivais", ef: { rel: { rival: 12 } }, marca: "confessou_medo", next: V },
    { t: "\"Vinte? Então a gente tem trabalho.\"", dica: "Volta com fome de treino", ef: { rel: { rival: 6 }, attr: { frieza: 1 }, estado: { forma: 5 } }, next: V },
    { t: "Contar para todo mundo", dica: "Engraçado por um dia", ef: { rel: { rival: -15 }, estado: { moral: 5 } }, marca: "espalhou_vitor", next: V },
  ] },
  { id: "a2_mun", arc: 2, quando: "antes:mun", when: T2, scene: { local: "arquibancada", pessoas: ["amigo", "ravi", "eu"] }, lines: [
    { q: "amigo", t: "O jornal fez uma página sobre os Jogos. A foto é do Ravi. A legenda diz \"Rafi\"." },
    { q: "ravi", t: "Eu não pedi foto nenhuma. Eu estava comendo." },
    { q: "", t: "O seu nome aparece uma vez, na lista, sem o acento que nunca teve." },
  ], choices: [
    { t: "Colar a página no vestiário", dica: "O time ri junto. Ciúme fica fora", ef: { rel: { ravi: 7, amigo: 3 }, attr: { lideranca: 2 } }, marca: "colou_jornal", next: V },
    { t: "\"Página de jornal embrulha peixe.\"", dica: "Dudu concorda. Ravi não ri", ef: { rel: { ravi: -5, amigo: 2 }, attr: { frieza: 1 } }, next: V },
    { t: "Jogar como quem quer a próxima foto", dica: "Combustível, do tipo que queima", ef: { estado: { moral: 6, forma: 4 }, rel: { tecnico: -2 } }, marca: "quis_foto", next: V },
  ] },
  { id: "a2_reg", arc: 2, quando: "antes:reg", when: T2, scene: { local: "quadra", pessoas: ["tecnico", "ravi", "eu"] }, lines: [
    { q: "tecnico", t: "O Ravi sumiu do aquecimento." },
    { q: "ravi", t: "Não sumi. Fui ver a saída de emergência." },
    { q: "ravi", t: "Tem gente demais. Eu contei quatrocentas e parei." },
  ], choices: [
    { t: "Aquecer só com ele, de costas para a torcida", dica: "Ele respira. Você aquece mal", ef: { rel: { ravi: 10 }, estado: { energia: -3 }, attr: { lideranca: 1 } }, marca: "acalmou_ravi", next: V },
    { t: "Contar da sua peneira e dos cento e doze garotos", dica: "Ele descobre que você também teve medo", ef: { rel: { ravi: 8 }, estado: { moral: 3 } }, marca: "contou_peneira", next: V },
    { t: "\"Quatrocentas olhando para você. Aproveita.\"", dica: "Pode funcionar. Pode não funcionar", ef: { rel: { ravi: -2 }, attr: { frieza: 1 } }, next: V },
  ] },
  { id: "a2_est", arc: 2, quando: "antes:est", when: T2, scene: { local: "porta", pessoas: ["pai", "eu"] }, lines: [
    { q: "pai", t: "Contrataram gente. Voltei para o turno normal. Dormi onze horas e acordei sem saber que dia era." },
    { q: "pai", t: "Guardei o dinheiro da feira que você me deu. Está aqui. É a sua passagem para o estadual.", se: { marca: "trabalhou_feira" } },
    { q: "pai", t: "Hoje quem fez a janta fui eu. Pode comer, eu provei antes.", se: { marca: "assumiu_casa" } },
    { q: "pai", t: "Você disse que ia jogar tanto que isso acabava. Acabou antes. Pode jogar só porque gosta.", se: { marca: "prometeu_futuro" } },
  ], next: V },
  { id: "a2_nac", arc: 2, quando: "antes:nac", when: T2, scene: { local: "arquibancada", pessoas: ["capitao", "eu"] }, lines: [
    { q: "capitao", t: "Pedi folga no posto. Falei que era enterro. Tecnicamente, é o do time de vocês se perderem." },
    { q: "capitao", t: "Eu nunca cheguei aqui. Três anos, e o mais longe que fui foi o banheiro do ginásio estadual." },
    { q: "capitao", t: "Você está usando ela. Está torta.", se: { marca: "capitao_eu" } },
  ], next: V },
  { id: "a2_titulo", arc: 2, quando: "titulo", when: T2, scene: { local: "quadra", pessoas: ["ravi", "amigo", "eu"] }, lines: [
    { q: "ravi", t: "A gente ganhou? Ganhou tudo? Pode gritar?", a: "win" },
    { q: "amigo", t: "Desta vez eu não mordo a medalha. Aprendi. Dói.", se: { campeaoMin: 2 } },
    { q: "amigo", t: "Minha mãe vai fazer um pão no formato da taça. Vai parecer uma chaleira." },
  ], choices: [
    { t: "Colocar o Ravi nos ombros", dica: "A foto do ano. Suas costas reclamam", ef: { rel: { ravi: 10 }, estado: { energia: -4, moral: 6 } }, marca: "ravi_ombros", next: V },
    { t: "Ligar para o Caíque", dica: "Ele atende no posto e grita para os clientes", ef: { rel: { capitao: 12 } }, marca: "ligou_caique", next: V },
  ] },
  { id: "a2_fora", arc: 2, quando: "fora", when: T2, scene: { local: "rede", pessoas: ["ravi", "eu"] }, lines: [
    { q: "", t: "O Ravi está sentado embaixo da rede com a toalha na cabeça. Faz vinte minutos." },
    { q: "ravi", t: "A última bola era minha. Eu ouvi você gritar meu nome." },
    { q: "ravi", t: "Você vai querer que eu saia do time?" },
  ], choices: [
    { t: "Sentar do lado dele e não dizer nada", dica: "Às vezes basta", ef: { rel: { ravi: 14 }, attr: { lideranca: 2 } }, marca: "sentou_ravi", next: V },
    { t: "\"Amanhã, sete horas. Cem bolas iguais àquela.\"", dica: "Raiva vira treino para os dois", ef: { rel: { ravi: 8 }, attr: { defesa: 1, frieza: 1 }, estado: { energia: -7 } }, marca: "cem_bolas", next: V },
    { t: "\"Era sua mesmo.\"", dica: "Verdade seca. Ele vai lembrar", ef: { rel: { ravi: -12 }, estado: { moral: -4 } }, marca: "culpou_ravi", next: V },
  ] },
  { id: "a2_niver", arc: 2, quando: "aniversario", when: T2, scene: { local: "arquibancada", pessoas: ["amigo", "ravi", "eu"] }, lines: [
    { q: "amigo", t: "Padaria própria, bolo próprio. Este não caiu. Ninguém encosta até a foto.", a: "win" },
    { q: "ravi", t: "{idade} anos? Você é velho." },
    { q: "amigo", t: "Tem {altura} de gente aí. Eu continuo pedindo emprestado." },
  ], next: V },
  { id: "a2_fim_titulo", arc: 2, quando: "fim", when: { temporada: 2, titulosMin: 1 }, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "A taça foi para o bebedouro. Agora são duas. Vou precisar de um bebedouro maior.", se: { campeaoMin: 2 } },
    { q: "tecnico", t: "A taça foi para o bebedouro. A primeira. O zelador já tentou beber dela.", se: { campeaoMax: 1 } },
    { q: "tecnico", t: "No ano que vem você é do terceiro. O terceiro ano não tem depois. Pensa nisso nas férias, mas só um pouco." },
  ], next: "a2_ultimo" },
  { id: "a2_fim_sem", arc: 2, quando: "fim", when: { temporada: 2, titulosMax: 0 }, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Sem taça neste ano. Tem um espaço no bebedouro. Eu deixo limpo." },
    { q: "tecnico", t: "Você prometeu buscar uma para o Caíque. Ele passou aqui ontem. Não perguntou. Eu vi que ele olhou.", se: { marca: "divida_caique" } },
    { q: "tecnico", t: "No ano que vem você é do terceiro. O terceiro ano não tem depois. Pensa nisso nas férias, mas só um pouco." },
  ], next: "a2_ultimo" },
  { id: "a2_ultimo", arc: 2, scene: { local: "rede", pessoas: ["rival", "eu"] }, lines: [
    { q: "", t: "Quadra do bairro. Consertaram o segundo refletor. Ficou claro demais." },
    { q: "rival", t: "O Cais me chamou para a base. Só no fim do ano que vem, quando eu me formar. Meu pai já comprou a mala." },
    { q: "rival", t: "Eu queria contar para alguém que não ia me dar parabéns na hora." },
  ], choices: [
    { t: "\"Parabéns.\"", dica: "Ele ri pela primeira vez no ano", ef: { rel: { rival: 9 } }, marca: "parabens_vitor", next: V },
    { t: "\"Então eu tenho um ano para ganhar de você.\"", dica: "Era o que ele queria ouvir", ef: { rel: { rival: 7 }, attr: { frieza: 1 } }, marca: "um_ano", next: V },
    { t: "\"E você quer ir?\"", dica: "Ele demora para responder", ef: { rel: { rival: 11 }, attr: { leitura: 1 } }, marca: "quis_saber", next: V },
  ] },
  // ------------------------------------------------ eventos do segundo ano em diante
  { id: "e2_rodizio", quando: "evento", when: { temporadaMin: 2 }, scene: { local: "quadra", pessoas: ["ravi", "tecnico", "eu"] }, lines: [{ q: "tecnico", t: "Ravi, por que você está na posição do levantador?" }, { q: "ravi", t: "Estava vazia." }], choices: [
    { t: "Desenhar o rodízio no chão com fita", dica: "Ele entende. Você também revisa", ef: { rel: { ravi: 5 }, attr: { leitura: 1 }, estado: { energia: -3 } }, next: V }, { t: "Rir com o time inteiro", dica: "Leve hoje. Ele fica vermelho", ef: { rel: { ravi: -3 }, estado: { moral: 5 } }, next: V }] },
  { id: "e2_pao", quando: "evento", when: { temporadaMin: 2 }, scene: { local: "arquibancada", pessoas: ["amigo", "eu"] }, lines: [{ q: "amigo", t: "Trouxe quarenta pães de ontem. O treino hoje é no estômago." }], choices: [
    { t: "Comer cinco", dica: "Feliz e pesado", ef: { estado: { moral: 6, energia: 4, forma: -3 }, rel: { amigo: 4 } }, next: V }, { t: "Levar para casa", dica: "Seu pai come de pé, sorrindo", ef: { rel: { pai: 6, amigo: 2 } }, next: V }] },
  { id: "e2_mae_ravi", quando: "evento", when: { temporadaMin: 2 }, scene: { local: "porta", pessoas: ["ravi", "eu"] }, lines: [{ q: "ravi", t: "Quebrei o lustre. Foi manchete. A bola foi perfeita, o lustre é que estava baixo." }], choices: [
    { t: "Ajudar a consertar", dica: "Fita, arame e uma tarde", ef: { rel: { ravi: 7 }, estado: { energia: -4 } }, next: V }, { t: "\"Fala que foi o vento.\"", dica: "A mãe dele não acredita em vento", ef: { rel: { ravi: 4 }, estado: { moral: 5 } }, next: V }] },
  { id: "e2_autografo", quando: "evento", when: { temporadaMin: 2, notaMin: 7 }, scene: { local: "porta", pessoas: ["ravi", "eu"] }, lines: [{ q: "ravi", t: "Tem um menino do fundamental querendo um autógrafo seu. No gesso dele." }], choices: [
    { t: "Assinar e perguntar como quebrou", dica: "Foi imitando o seu saque", ef: { estado: { moral: 8 }, attr: { lideranca: 1 } }, next: V }, { t: "Assinar \"Dudu\"", dica: "Dudu nunca vai entender", ef: { estado: { moral: 6 }, rel: { amigo: 2 } }, next: V }] },
  { id: "e2_briga", quando: "evento", when: { temporadaMin: 2, moralMax: 50 }, scene: { local: "quadra", pessoas: ["amigo", "ravi", "eu"] }, lines: [{ q: "amigo", t: "Era sua!" }, { q: "ravi", t: "Você é o líbero! Tudo é seu!", se: { rolesNao: ["libero"] } }, { q: "ravi", t: "Todo mundo grita \"minha\" e ninguém vai!", se: { roles: ["libero"] } }, { q: "", t: "Os dois olham para você." }], choices: [
    { t: "\"Quem gritar, vai. Mesmo errado.\"", dica: "Regra simples, briga encerrada", ef: { attr: { lideranca: 2 }, estado: { confianca: 2 } }, next: V }, { t: "Dar razão ao Dudu", dica: "Amigo feliz, novato calado", ef: { rel: { amigo: 5, ravi: -6 } }, next: V }, { t: "Dar razão ao Ravi", dica: "Novato feliz, amigo ofendido", ef: { rel: { amigo: -5, ravi: 6 } }, next: V }] },
  { id: "e2_jogo_ruim", quando: "evento", when: { temporadaMin: 2, notaMax: 5.4 }, scene: { local: "arquibancada", pessoas: ["amigo", "eu"] }, lines: [{ q: "amigo", t: "O Caíque sempre contava da vez que sacou na nuca do juiz. Lembrei disso no seu terceiro erro." }], choices: [
    { t: "\"Só no terceiro?\"", dica: "Rir encerra o assunto", ef: { estado: { moral: 7 }, rel: { amigo: 3 } }, next: V }, { t: "Ficar sacando até apagarem a luz", dica: "Corrige, cansa", ef: { attr: { saque: 1 }, estado: { energia: -8, confianca: 3 } }, next: V }] },
  { id: "e2_nivaldo", quando: "evento", when: { temporadaMin: 2 }, scene: { local: "mesa", pessoas: ["nivaldo", "eu"] }, lines: [{ q: "nivaldo", t: "Calculei a probabilidade de você acertar três saques seguidos. Quer saber?" }], choices: [
    { t: "\"Quero.\"", dica: "O número é menor do que você pensava", ef: { attr: { leitura: 1 }, estado: { escolar: 0.3, moral: -2 } }, next: V }, { t: "\"Não. Vou mostrar.\"", dica: "Ele leva a calculadora para o ginásio", ef: { attr: { saque: 1 }, rel: { nivaldo: 5 } }, next: V }] },
];
