// Terceiro e último ano (arco 3, "A última rede"): tudo acontece pela última vez, e cada um precisa escolher para onde vai.
const T3 = { temporada: 3 }, V = "CENTRAL";
export const ANO3 = [
  { id: "a3_inicio", arc: 3, quando: "semana0", when: T3, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Terceiro ano. Senta. Não, no banco. Quero ver você nele mais uma vez, para lembrar de onde saiu." },
    { q: "tecnico", t: "Vou contar para você antes dos outros. É o meu último também. Vinte e dois anos nesta quadra. Em novembro eu entrego a chave." },
    { q: "tecnico", t: "Vou gritar menos. Mentira. Vou gritar mais, para gastar.", se: { jeito: "exigente" } },
    { q: "tecnico", t: "Minha irmã disse que agora eu vou virar tio em tempo integral. Eu avisei para ninguém me chamar disso.", a: "win", se: { jeito: "brincalhao" } },
    { q: "tecnico", t: "Guardei todos os vídeos. O seu primeiro treino está lá. Você entra em quadra pelo lado errado.", se: { jeito: "estudioso" } },
    { q: "tecnico", t: "Falei baixo a vida inteira. Sobrou voz. Vou usar este ano.", se: { jeito: "calmo" } },
  ], choices: [
    { t: "\"Então a gente sai junto. E sai ganhando.\"", dica: "Promessa pesada. O técnico finge que não ouviu", ef: { rel: { tecnico: 8 }, estado: { moral: 5 }, attr: { lideranca: 1 } }, marca: "sair_ganhando", next: V },
    { t: "\"O time precisa saber.\"", dica: "Honesto. O clima muda", ef: { rel: { tecnico: -2, amigo: 4, ravi: 4 }, attr: { lideranca: 2 } }, marca: "contou_time", next: V },
    { t: "\"Eu guardo segredo até o fim.\"", dica: "Só vocês dois sabem. Pesa", ef: { rel: { tecnico: 11 }, attr: { frieza: 2 }, estado: { moral: -4 } }, marca: "guardou_segredo", next: V },
  ] },
  { id: "a3_lista", arc: 3, quando: "semana2", when: T3, scene: { local: "arquibancada", pessoas: ["amigo", "eu"] }, lines: [
    { q: "amigo", t: "Fiz uma lista de últimas vezes. Última vez que a gente monta esta rede em fevereiro. Já foi, você perdeu, eu chorei um pouco." },
    { q: "amigo", t: "Última fila da cantina. Último ônibus com a janela que não fecha. Tem sessenta e um itens." },
    { q: "amigo", t: "O número um é aquela fila da peneira. Você me deixou passar. Essa não tem como repetir.", se: { marca: "cedeu_lugar" } },
    { q: "amigo", t: "O número um é a fila da peneira. Você me zoou por causa do judô. Eu ainda ia voar bonito.", se: { marca: "zoou_dudu" } },
    { q: "amigo", t: "O último item está em branco. Você preenche." },
  ], choices: [
    { t: "Escrever \"ganhar o nacional\"", dica: "Dudu engole em seco", ef: { rel: { amigo: 5 }, estado: { moral: 5 } }, marca: "item_nacional", next: V },
    { t: "Escrever \"montar a rede, os dois, no último dia\"", dica: "Pequeno e certo", ef: { rel: { amigo: 10 } }, marca: "item_rede", next: V },
    { t: "Deixar em branco", dica: "Ele dobra o papel com cuidado", ef: { rel: { amigo: 3 }, attr: { frieza: 1 } }, marca: "item_branco", next: V },
  ] },
  { id: "a3_amistoso", arc: 3, quando: "antes:amistoso", when: T3, scene: { local: "rede", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "Terceiro amistoso. Eu fiz a conta de quantas vezes a gente se enfrentou. Não vou dizer quem está ganhando." },
    { q: "rival", t: "Você disse que tinha um ano para ganhar de mim. Começou.", se: { marca: "um_ano" } },
    { q: "rival", t: "Você perguntou se eu quero ir para o Cais. Continuo sem resposta. Obrigado por estragar minhas férias.", se: { marca: "quis_saber" } },
    { q: "rival", t: "Você contou para a cidade inteira o que eu falei em julho. Eu lembro disso toda vez que saco.", se: { marca: "espalhou_vitor" } },
  ], choices: [
    { t: "Estender a mão por baixo da rede", dica: "Fora do costume de vocês", ef: { rel: { rival: 8 } }, marca: "mao_rede", next: V },
    { t: "\"Saca em mim.\"", dica: "Ele vai sacar", ef: { attr: { recepcao: 1, frieza: 1 }, rel: { rival: 2 } }, marca: "saca_em_mim", next: V },
  ] },
  { id: "a3_caio", arc: 3, quando: "semana5", when: T3, scene: { local: "arquibancada", pessoas: ["olheiro", "eu"] }, lines: [
    { q: "olheiro", t: "Larguei o caderno. Agora eu tenho cartão. Olha: \"Caio Brandt, agente de atletas\". Letra em relevo." },
    { q: "olheiro", t: "Você foi o único dos dezenove que lavou o prato no alojamento. O cozinheiro me contou. Isso vale mais que o seu saque.", se: { marca: "foi_clube" } },
    { q: "olheiro", t: "Você não foi ao Cais. Fiquei bravo por duas semanas. Depois pensei: esse aí não larga o time. Isso também se vende.", se: { marca: "ficou_time" } },
    { q: "olheiro", t: "Quero cuidar da sua carreira. Você assina, eu bato nas portas. Fico com dez por cento de tudo o que abrir." },
  ], choices: [
    { t: "\"Só converso com o meu pai junto.\"", dica: "Seu pai estufa o peito. Caio ajeita a gravata", ef: { rel: { pai: 9, olheiro: 1 } }, marca: "caio_com_pai", next: V },
    { t: "\"Fechado. Quero sair daqui grande.\"", dica: "Portas abrem mais rápido. Seu pai descobre depois", ef: { rel: { olheiro: 14, pai: -10 }, estado: { moral: 5 } }, marca: "fechou_caio", next: V },
    { t: "\"Depois de novembro. Agora eu tenho um time.\"", dica: "Caio espera. Ele odeia esperar", ef: { rel: { olheiro: -5, tecnico: 4 }, attr: { frieza: 1 } }, marca: "adiou_caio", next: V },
  ] },
  { id: "a3_liga", arc: 3, quando: "antes:liga", when: T3, scene: { local: "quadra", pessoas: ["ravi", "eu"] }, lines: [
    { q: "ravi", t: "Chegaram três novatos. Eles me perguntam coisas. Eu respondo com a sua voz. É estranho." },
    { q: "ravi", t: "Um deles estava tremendo. Amarrei o tênis dele. Você fez isso comigo.", se: { marca: "amarrou_tenis" } },
    { q: "ravi", t: "Falei para um deles não me atrapalhar. Saiu igualzinho a você. Depois eu me senti mal.", se: { marca: "seco_ravi" } },
    { q: "ravi", t: "Ensinei o truque do poste da esquerda. Cobrei silêncio.", se: { marca: "ajudou_ravi" } },
  ], choices: [
    { t: "\"Então agora você também é capitão.\"", dica: "Ravi não dorme de alegria", ef: { rel: { ravi: 10 }, attr: { lideranca: 1 } }, marca: "ravi_capitao", next: V },
    { t: "\"Responde com a sua.\"", dica: "Conselho curto, dos bons", ef: { rel: { ravi: 7 }, attr: { leitura: 1 } }, marca: "ravi_voz", next: V },
  ] },
  { id: "a3_avo", arc: 3, quando: "semana8", when: T3, scene: { local: "porta", pessoas: ["pai", "eu"] }, lines: [
    { q: "pai", t: "Sua avó está internada. É o pulmão. Ela está brava porque desligaram a televisão às nove." },
    { q: "pai", t: "Ela pergunta de você. Conta para as enfermeiras que cuidou de você, e que uma vez foi você quem cuidou dela.", se: { marca: "cuidou_avo" } },
    { q: "pai", t: "Ela quer que você jogue. Mandou dizer com essas palavras: \"Se ele faltar por minha causa, eu melhoro só para dar bronca.\"" },
  ], choices: [
    { t: "Passar as noites no hospital", dica: "Fica ao lado dela. O corpo cobra", ef: { rel: { pai: 13 }, estado: { energia: -20, moral: 6 } }, marca: "noites_hospital", next: V },
    { t: "Ligar todo dia, depois do treino", dica: "Narra o treino ponto a ponto para ela", ef: { rel: { pai: 7 }, estado: { moral: 4, energia: -3 } }, marca: "ligou_avo", next: V },
    { t: "Jogar, e não falar disso com ninguém", dica: "Foco por fora, peso por dentro", ef: { rel: { pai: -3 }, attr: { frieza: 3 }, estado: { moral: -8 } }, marca: "calou_avo", next: V },
  ] },
  { id: "a3_nivaldo", arc: 3, quando: "semana11", when: T3, scene: { local: "mesa", pessoas: ["nivaldo", "eu"] }, lines: [
    { q: "nivaldo", t: "Média {escolar}. Última série. O que você vai fazer em dezembro?" },
    { q: "nivaldo", t: "Vôlei, eu sei. Eu perguntei em dezembro, não na vida." },
    { q: "nivaldo", t: "Joguei até os vinte. Levantador. O joelho decidiu por mim, e eu não tinha um segundo caderno. Por isso eu vejo o rodízio errado de longe." },
    { q: "nivaldo", t: "Existe uma bolsa. Faculdade e time juntos. A prova é em outubro. Estou só deixando o papel aqui em cima da mesa." },
  ], choices: [
    { t: "Pegar o papel e estudar para a bolsa", dica: "Um segundo caminho. Rouba horas de treino", ef: { rel: { nivaldo: 12, pai: 7 }, estado: { escolar: 0.8, energia: -6, forma: -3 } }, marca: "quer_bolsa", next: V },
    { t: "\"O senhor sente falta?\"", dica: "Ele fica um tempo olhando a janela", ef: { rel: { nivaldo: 10 }, attr: { leitura: 2 } }, marca: "ouviu_nivaldo", next: V },
    { t: "\"Meu joelho está ótimo.\"", dica: "Confiança de quem nunca caiu", ef: { rel: { nivaldo: -5 }, estado: { moral: 5 } }, marca: "joelho_otimo", next: V },
  ] },
  { id: "a3_liga_fim", arc: 3, quando: "semana14", when: T3, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Minha última liga. {lugarLiga}º lugar." },
    { q: "tecnico", t: "Campeão. Vinte e dois anos e eu ainda não sei o que fazer com as mãos nessa hora.", a: "win", se: { ligaMax: 1 } },
    { q: "tecnico", t: "Não foi a que eu queria. Foi a que a gente jogou.", se: { ligaMin: 2 } },
    { q: "tecnico", t: "O Ravi me perguntou se eu estava doente. Falei que não. Ele não acreditou.", se: { marca: "guardou_segredo" } },
    { q: "tecnico", t: "Desde que o time soube, ninguém mais chega atrasado. Devia ter me aposentado antes.", se: { marca: "contou_time" } },
  ], next: V },
  { id: "a3_copa", arc: 3, quando: "antes:copa", when: T3, scene: { local: "porta", pessoas: ["pai", "eu"] }, lines: [
    { q: "pai", t: "Olha para a terceira fila. Devagar. Cadeira de plástico, manta xadrez, garrafa térmica." },
    { q: "pai", t: "Teve alta ontem. O médico mandou repouso. Ela disse que arquibancada é repouso." },
    { q: "pai", t: "As enfermeiras mandaram um abraço. Disseram que você ronca na poltrona.", se: { marca: "noites_hospital" } },
    { q: "pai", t: "Ela sabe o nome de todo mundo do time. Você narrou bem.", se: { marca: "ligou_avo" } },
    { q: "pai", t: "Ela falou que você sumiu. Falou rindo. Vai lá antes do jogo.", se: { marca: "calou_avo" } },
  ], choices: [
    { t: "Ir dar um beijo nela", dica: "O aquecimento espera", ef: { rel: { pai: 8 }, estado: { moral: 12 } }, marca: "beijo_avo", next: V },
    { t: "Acenar da quadra e apontar para ela", dica: "Ela aponta de volta e derruba a garrafa", ef: { rel: { pai: 5 }, estado: { moral: 7 }, attr: { frieza: 1 } }, next: V },
  ] },
  // arco 2, "A peneira": o clube e o time da escola no mesmo sábado (quartas da Copa, semana 16)
  { id: "a3_sub17", arc: 2, quando: "semana15", when: T3, scene: { local: "arquibancada", pessoas: ["olheiro", "amigo", "eu"] }, lines: [
    { q: "olheiro", t: "O Cais abriu peneira para o sub-17. Duas vagas. Sábado, às dez." },
    { q: "amigo", t: "Sábado, às dez, tem quartas de final. Contra gente grande. Só estou lembrando. Com calma. Sábado. Às dez." },
    { q: "olheiro", t: "Quem passa agora chega lá no ano que vem com nome na lista. Quem não passa chega do mesmo jeito, só que na fila." },
    { q: "olheiro", t: "Ano passado você ficou com o time. Eu entendi. Não vou entender para sempre.", se: { marca: "ficou_time" } },
  ], choices: [
    { t: "Ir à peneira do Cais", dica: "O time joga sem você no sábado", ef: { rel: { olheiro: 8, amigo: -6, ravi: -3, tecnico: -3 } }, marca: "vai_sub17", next: V },
    { t: "Jogar com o time", dica: "O Cais não some. A chance adiantada, sim", ef: { rel: { amigo: 10, tecnico: 8, olheiro: -5 }, estado: { moral: 6 } }, marca: "ficou_quartas", next: V },
  ] },
  { id: "a3_sub17_foi", arc: 2, quando: "semana17", when: { temporada: 3, marca: "vai_sub17" }, scene: { local: "porta", pessoas: ["amigo", "olheiro", "eu"] }, lines: [
    { q: "olheiro", t: "Passou. O técnico deles escreveu o seu nome sem perguntar como se escreve. Isso é raro.", se: { marca: "sub17_passou" } },
    { q: "olheiro", t: "Não deu. Eles gostaram de duas coisas e não gostaram de três. A porta continua onde estava, só não está aberta.", se: { marca: "sub17_quase" } },
    { q: "amigo", t: "A gente jogou com um a menos na cabeça. Mas jogou. Quer saber como foi ou já olhou o placar?" },
  ], choices: [
    { t: "\"Conta ponto por ponto.\"", dica: "Ele imita todo mundo, inclusive o juiz", ef: { rel: { amigo: 10 }, estado: { moral: 5 } }, next: V },
    { t: "\"Desculpa.\"", dica: "Palavra curta, chega inteira", ef: { rel: { amigo: 8, ravi: 4 } }, next: V },
  ] },
  { id: "a3_ravi", arc: 3, quando: "semana19", when: T3, scene: { local: "rede", pessoas: ["ravi", "eu"] }, lines: [
    { q: "ravi", t: "A {rival} me chamou. Bolsa completa, tênis novo, almoço. Almoço todo dia." },
    { q: "ravi", t: "Minha mãe chorou quando leu a parte do almoço." },
    { q: "ravi", t: "Só começaria no ano que vem. Mas eu queria contar para você antes, na cara.", se: { relMin: { ravi: 60 } } },
    { q: "ravi", t: "Só começaria no ano que vem. Achei que você ia gostar de se livrar de mim.", se: { relMax: { ravi: 59 } } },
  ], choices: [
    { t: "\"Vai. Almoço é almoço.\"", dica: "Certo para ele, ruim para a escola", ef: { rel: { ravi: 10, tecnico: -4 }, attr: { lideranca: 1 } }, marca: "liberou_ravi", next: V },
    { t: "\"Fica. Esta quadra vai precisar de você.\"", dica: "Pede muito a um garoto de quinze anos", ef: { rel: { ravi: 3, tecnico: 6 } }, marca: "pediu_ravi", next: V },
    { t: "Falar com a mãe do Dudu sobre a padaria", dica: "Almoço, um turno curto e ninguém precisa sair", ef: { rel: { ravi: 12, amigo: 5 }, attr: { lideranca: 2 }, estado: { energia: -4 } }, marca: "almoco_padaria", next: V },
  ] },
  { id: "a3_ferias", arc: 3, quando: "semana21", when: T3, scene: { local: "quadra", pessoas: ["capitao", "eu"] }, lines: [
    { q: "capitao", t: "Últimas férias, hein? Eu passei as minhas dormindo. Me arrependo até hoje. Do sono, não." },
    { q: "capitao", t: "Saí do posto. Estou dando treino para uns meninos na praça. Dezesseis meninos, duas bolas e um cachorro que recepciona melhor que o Dudu." },
    { q: "capitao", t: "Usei a sua taça de exemplo. A que você segurou comigo. Falei que era pesada. Era leve.", se: { marca: "dividiu_taca" } },
    { q: "capitao", t: "Eles têm medo de você, sabia? Conhecem você do jornal." },
  ], choices: [
    { t: "Passar as férias treinando os meninos com ele", dica: "Ensina e aprende. Descansa pouco", ef: { rel: { capitao: 14 }, attr: { lideranca: 3, leitura: 1 }, estado: { energia: -5, moral: 8 } }, marca: "treinou_meninos", next: V },
    { t: "Ir para o sítio com o pai e a avó", dica: "O último julho com todo mundo", ef: { rel: { pai: 13 }, estado: { energia: 24, moral: 10, forma: -7 } }, marca: "ultimo_sitio", next: V },
    { t: "Treinar sozinho, duas vezes por dia", dica: "Chega voando em agosto", ef: { attr: { ataque: 1, saque: 1, impulsao: 1, defesa: 1 }, rel: { pai: -5, amigo: -4 }, estado: { forma: 14, energia: -10 } }, marca: "treino_solitario", next: V },
  ] },
  { id: "a3_vitor", arc: 3, quando: "semana24", when: T3, scene: { local: "rede", pessoas: ["rival", "eu"] }, lines: [
    { q: "", t: "Quadra do bairro, onze da noite. O Vítor não está sacando. Está sentado em cima da bola." },
    { q: "rival", t: "Eu vomito antes de todo jogo. Desde os doze. Meu tio diz que é frescura e me dá uma bala de hortelã." },
    { q: "rival", t: "Todo mundo já me vê no Cais. Se eu jogar mal nos Jogos, eles cancelam. Se eu jogar bem, eu tenho que ir." },
    { q: "rival", t: "Você me disse que também teve medo. Foi a única vez que alguém falou isso para mim.", se: { marca: "confessou_medo" } },
    { q: "rival", t: "Não sei por que estou contando isso logo para você. Você já me entregou uma vez.", se: { marca: "espalhou_vitor" } },
  ], choices: [
    { t: "\"Vinte e um pontos. Quem perder apaga a luz.\"", dica: "Devolve a ele o jogo de que ele gosta", ef: { rel: { rival: 14 }, attr: { defesa: 1 }, estado: { energia: -6 } }, marca: "devolveu_jogo", next: V },
    { t: "\"Conta para o seu pai. Hoje.\"", dica: "Difícil de ouvir. Talvez mude tudo", ef: { rel: { rival: 9 }, attr: { lideranca: 2 } }, marca: "conta_pai", next: V },
    { t: "Ficar quieto e guardar isso para o jogo", dica: "Você sabe onde dói. Agora decide se usa", ef: { rel: { rival: -6 }, attr: { leitura: 2, frieza: 1 } }, marca: "guardou_fraqueza", next: V },
  ] },
  { id: "a3_mun", arc: 3, quando: "antes:mun", when: T3, scene: { local: "quadra", pessoas: ["tecnico", "amigo", "eu"] }, lines: [
    { q: "tecnico", t: "Últimos Jogos Escolares. Meus e de vocês dois." },
    { q: "amigo", t: "Espera. Seus?", se: { marca: "guardou_segredo" } },
    { q: "tecnico", t: "Saiu. Pronto. Vou me aposentar. Este aqui sabia desde fevereiro e não contou nem para você.", se: { marca: "guardou_segredo" } },
    { q: "amigo", t: "Você disse que a gente saía ganhando. Eu ouvi, estava atrás da porta.", se: { marca: "sair_ganhando" } },
    { q: "tecnico", t: "Não quero discurso. Quero passe na mão. O resto a gente chora em novembro." },
  ], choices: [
    { t: "Juntar o time e falar pouco", dica: "Três frases. Bastam", ef: { attr: { lideranca: 2 }, estado: { moral: 7 } }, marca: "tres_frases", next: V },
    { t: "Deixar o Dudu falar", dica: "Ele fala onze minutos. Todo mundo entra rindo", ef: { rel: { amigo: 8, ravi: 3 }, estado: { moral: 9, energia: -2 } }, marca: "dudu_falou", next: V },
  ] },
  { id: "a3_reg", arc: 3, quando: "antes:reg", when: T3, scene: { local: "arquibancada", pessoas: ["ravi", "eu"] }, lines: [
    { q: "ravi", t: "Contei a torcida. Seiscentas. Desta vez eu contei até o fim." },
    { q: "ravi", t: "No ano passado você aqueceu comigo de costas para eles. Hoje eu quero de frente.", se: { marca: "acalmou_ravi" } },
    { q: "ravi", t: "Você me contou dos cento e doze garotos. Eu pensei: ele passou por cento e doze, eu passo por seiscentas.", se: { marca: "contou_peneira" } },
    { q: "ravi", t: "Eu nunca mais deixei uma bola minha cair sem gritar. Desde aquele dia embaixo da rede.", se: { marca: "sentou_ravi" } },
  ], next: V },
  { id: "a3_dudu", arc: 3, quando: "semana33", when: T3, scene: { local: "porta", pessoas: ["amigo", "eu"] }, lines: [
    { q: "amigo", t: "Preciso contar uma coisa e você não pode rir. Nem ficar com aquela cara." },
    { q: "amigo", t: "O Esporte Clube Serra Azul me quer. É pequeno. Joga em ginásio de goteira. Mas é clube, tem carteirinha." },
    { q: "amigo", t: "Só que minha mãe quer abrir a segunda padaria. Comigo dentro. E eu sei fazer pão, cara. Eu sou bom nisso." },
    { q: "amigo", t: "Naquela semana em que eu quis parar, você foi falar com o técnico. Se não fosse isso, ninguém estaria me chamando para nada.", se: { marca: "salvou_dudu" } },
    { q: "amigo", t: "Você apareceu às quatro da manhã na padaria e queimou uma fornada inteira. Minha mãe ainda fala disso.", se: { marca: "ajudou_padaria" } },
  ], choices: [
    { t: "\"Joga. Padaria não tem idade.\"", dica: "Empurra o amigo para a quadra", ef: { rel: { amigo: 8 } }, marca: "dudu_clube", next: V },
    { t: "\"Faz pão. E joga comigo na praça até os oitenta.\"", dica: "Nem todo final feliz é em ginásio", ef: { rel: { amigo: 10 }, estado: { moral: 3 } }, marca: "dudu_pao", next: V },
    { t: "\"O que você quer? Não ela. Nem eu.\"", dica: "Ele senta na calçada para pensar", ef: { rel: { amigo: 12 }, attr: { leitura: 1 } }, marca: "dudu_escolhe", next: V },
  ] },
  { id: "a3_est", arc: 3, quando: "antes:est", when: T3, scene: { local: "quadra", pessoas: ["capitao", "eu"] }, lines: [
    { q: "capitao", t: "Trouxe os dezesseis meninos. Num ônibus de doze lugares. Não conta para ninguém." },
    { q: "capitao", t: "Fizeram uma faixa. Está escrito \"{camisa}\". Um deles esqueceu uma letra e colou por cima." },
    { q: "capitao", t: "Aquele de óculos é o que você ensinou em julho. Ele amarra o tênis igual a você agora.", se: { marca: "treinou_meninos" } },
  ], next: V },
  { id: "a3_nac", arc: 3, quando: "antes:nac", when: T3, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Vinte e dois anos para chegar nesta porta. Eu trouxe a camisa que usei no primeiro treino. Não fecha mais." },
    { q: "tecnico", t: "Ganhando ou perdendo, na segunda-feira eu vou acordar às seis e não vou ter para onde ir. Então demora hoje. Joga tudo em cinco sets, se der." },
    { q: "tecnico", t: "Eu sei que são três. Deixa eu sonhar.", a: "win" },
    { q: "", t: "Na arquibancada, o Dudu abre o papel com a lista. Item sessenta e um.", se: { marca: "item_nacional" } },
  ], next: V },
  { id: "a3_titulo", arc: 3, quando: "titulo", when: T3, scene: { local: "quadra", pessoas: ["tecnico", "ravi", "eu"] }, lines: [
    { q: "", t: "O técnico não comemora. Ele anda até o fundo da quadra, encosta a mão na parede e fica lá um tempo." },
    { q: "ravi", t: "Ele está bem?" },
    { q: "tecnico", t: "Você disse que a gente ia sair ganhando. Eu achei que era coisa de garoto.", se: { marca: "sair_ganhando" } },
    { q: "tecnico", t: "Estou. Estou decorando." },
  ], choices: [
    { t: "Dar a taça para ele levantar", dica: "Vinte e dois anos sobem junto", ef: { rel: { tecnico: 15 }, attr: { lideranca: 2 }, estado: { moral: 6 } }, marca: "taca_tecnico", next: V },
    { t: "Dar a taça para o Ravi", dica: "Ela vai ficar com quem fica", ef: { rel: { ravi: 14 }, attr: { lideranca: 2 } }, marca: "taca_ravi", next: V },
    { t: "Levar a taça até a sua avó", dica: "Terceira fila, manta xadrez", ef: { rel: { pai: 15 }, estado: { moral: 10 } }, marca: "taca_avo", next: V },
  ] },
  { id: "a3_fora", arc: 3, quando: "fora", when: T3, scene: { local: "quadra", pessoas: ["amigo", "eu"] }, lines: [
    { q: "", t: "Acabou. Você sabe que acabou porque ninguém apaga a luz. O zelador está esperando vocês saírem." },
    { q: "amigo", t: "Três anos. A gente podia ter passado naquele saque. Você viu? Podia." },
    { q: "amigo", t: "O item sessenta e um fica para outra vida.", se: { marca: "item_nacional" } },
    { q: "amigo", t: "Não quero tirar o uniforme. Se eu tirar, eu sou só um cara." },
  ], choices: [
    { t: "Ficar os dois de uniforme até o ônibus sair", dica: "Ninguém tem pressa hoje", ef: { rel: { amigo: 14 }, estado: { moral: 4 } }, marca: "ficou_uniforme", next: V },
    { t: "Ir cumprimentar o outro time, um por um", dica: "Seu pai filma. O técnico vê", ef: { rel: { tecnico: 8, pai: 5 }, attr: { lideranca: 2 } }, marca: "cumprimentou", next: V },
    { t: "Chorar", dica: "Já não era sem tempo", ef: { rel: { amigo: 10, ravi: 6 }, attr: { frieza: -1 }, estado: { moral: 8 } }, marca: "chorou", next: V },
  ] },
  { id: "a3_niver", arc: 3, quando: "aniversario", when: T3, scene: { local: "arquibancada", pessoas: ["amigo", "ravi", "pai", "eu"] }, lines: [
    { q: "amigo", t: "Três andares de bolo. O de cima é a rede. O poste da esquerda é de chocolate amargo.", a: "win" },
    { q: "pai", t: "{idade} anos e {altura}. Você cabia na pia." },
    { q: "ravi", t: "Discurso! Discurso!" },
    { q: "pai", t: "Dessa vez eu trouxe três pães. Aprendi com a peneira.", se: { marca: "pediu_pao" } },
  ], next: V },
  { id: "a3_vespera", arc: 3, quando: "semana39", when: T3, scene: { local: "quadra", pessoas: ["tecnico", "ravi", "amigo", "eu"] }, lines: [
    { q: "tecnico", t: "Último treino. Eu tinha preparado um negócio bonito para falar. Esqueci em casa." },
    { q: "ravi", t: "Eu fico, professor. Já avisei a {rival}. Eu almoço na padaria.", se: { marca: "almoco_padaria" } },
    { q: "ravi", t: "Eu fico. Ele me pediu. Alguém tem que ensinar os novatos a não perder a unha.", se: { marca: "pediu_ravi" } },
    { q: "ravi", t: "Ano que vem eu vou estar do outro lado da rede. Mas hoje eu sou daqui.", se: { marca: "liberou_ravi" } },
    { q: "tecnico", t: "O apito. É de metal, tem vinte e dois anos e uma mordida que não é minha. Quem apita o último coletivo?" },
  ], choices: [
    { t: "Pegar o apito", dica: "Você comanda o último treino", ef: { attr: { lideranca: 3 }, rel: { tecnico: 6 } }, marca: "apitou", next: V },
    { t: "Entregar o apito ao Ravi", dica: "Ele apita forte demais e todos riem", ef: { rel: { ravi: 11, tecnico: 5 } }, marca: "ravi_apitou", next: V },
    { t: "\"Apita o senhor. A gente corre.\"", dica: "Ele vira de costas antes de apitar", ef: { rel: { tecnico: 13 } }, marca: "tecnico_apitou", next: V },
  ] },
  // ------------------------------------------------ despedida: três cenas de abertura possíveis, escolha do futuro, a rede e a porta
  { id: "a3_fim_titulo", arc: 3, quando: "fim", when: { temporada: 3, titulosMin: 1 }, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "O bebedouro não aguentou. A direção comprou uma estante. Eu pedi para deixarem o bebedouro do lado, por respeito." },
    { q: "tecnico", t: "Uma taça no último ano. Tem gente que treina a vida inteira e não sai assim." },
    { q: "tecnico", t: "Toma a chave. Tranca você hoje. Eu vou na frente, senão não vou." },
  ], next: "a3_vitor_fim" },
  { id: "a3_fim_antes", arc: 3, quando: "fim", when: { temporada: 3, titulosMax: 0, campeaoMin: 1 }, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "A última não veio. A que está no bebedouro continua lá. Eu passei um pano nela hoje cedo." },
    { q: "tecnico", t: "Sabe o que eu vou lembrar? Não é a taça. É você perguntando onde ficava o lado certo da quadra." },
    { q: "tecnico", t: "Toma a chave. Tranca você hoje. Eu vou na frente, senão não vou." },
  ], next: "a3_vitor_fim" },
  { id: "a3_fim_nunca", arc: 3, quando: "fim", when: { temporada: 3, campeaoMax: 0 }, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Três anos e nenhuma taça. O bebedouro venceu. Pode rir, eu deixo." },
    { q: "tecnico", t: "Eu contei outra coisa. Quarenta e um garotos passaram por este time desde que você chegou. Nenhum largou a escola." },
    { q: "tecnico", t: "Isso não cabe em estante. Toma a chave. Tranca você hoje." },
  ], next: "a3_vitor_fim" },
  { id: "a3_vitor_fim", arc: 3, scene: { local: "porta", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "Vim devolver isto. É seu. Ficou comigo desde a peneira." },
    { q: "", t: "É um colete azul, amassado. Não é seu. Ele sabe que não é seu." },
    { q: "rival", t: "Contei para o meu pai. Ele ficou quieto e depois comprou um remédio para o estômago. Foi melhor do que eu esperava.", se: { marca: "conta_pai" } },
    { q: "rival", t: "Não vomitei no último jogo. Fiquei pensando em quem ia apagar a luz.", se: { marca: "devolveu_jogo" } },
    { q: "rival", t: "Você sabia do meu estômago e não usou contra mim. Eu esperei o ano inteiro. Você não usou.", se: { marca: "guardou_fraqueza" } },
    { q: "rival", t: "Eu vou para o Cais na segunda. Lá não tem ninguém que me irrite do jeito certo." },
  ], choices: [
    { t: "Abraçar o Vítor", dica: "Dura um segundo. Os dois negam depois", ef: { rel: { rival: 15 } }, marca: "abracou_vitor", next: "a3_portas" },
    { t: "\"Guarda. Você me devolve na próxima.\"", dica: "Vai ter uma próxima", ef: { rel: { rival: 12 }, attr: { frieza: 1 } }, marca: "colete_vitor", next: "a3_portas" },
    { t: "\"Boa sorte lá dentro.\"", dica: "As mesmas palavras da fila da peneira", ef: { rel: { rival: 10 } }, marca: "sorte_final", next: "a3_portas" },
  ] },
  { id: "a3_portas", arc: 3, scene: { local: "mesa", pessoas: ["pai", "olheiro", "nivaldo", "eu"] }, lines: [
    { q: "", t: "A mesma mesa da peneira. Seu pai pediu emprestada. Em cima dela tem três envelopes e uma garrafa de café." },
    { q: "olheiro", t: "Atlético do Cais. Base, alojamento, camisa pesada. Você e o Vítor no mesmo quarto, se ninguém morrer." },
    { q: "olheiro", t: "Esporte Clube Serra Azul. Pequeno, com goteira. Mas ali você joga todo sábado.", },
    { q: "nivaldo", t: "E a bolsa. Você passou. Eu corrigi duas vezes, porque não acreditei na primeira.", se: { marca: "quer_bolsa" } },
    { q: "nivaldo", t: "E a bolsa. Ainda dá para pedir na segunda chamada. Eu guardei um papel, por teimosia.", se: { semMarca: "quer_bolsa" } },
    { q: "pai", t: "Eu não vou dizer nada. Prometi para a sua avó. Está me custando muito." },
  ], choices: [
    { t: "Atlético do Cais", dica: "O caminho grande: mais disputa, menos quadra no começo", ef: { rel: { olheiro: 12, rival: 5 } }, marca: "futuro_cais", next: "a3_rede" },
    { t: "Esporte Clube Serra Azul", dica: "O caminho de casa: joga cedo, perto de todos", ef: { rel: { amigo: 10, pai: 6, olheiro: -3 } }, marca: "futuro_serra", next: "a3_rede" },
    { t: "A bolsa: faculdade e time", dica: "O caminho duplo: um segundo caderno", ef: { rel: { nivaldo: 14, pai: 10, olheiro: -6 } }, marca: "futuro_bolsa", next: "a3_rede" },
  ] },
  { id: "a3_rede", arc: 3, scene: { local: "rede", pessoas: ["ravi", "amigo", "eu"] }, lines: [
    { q: "", t: "Os três desmontam a rede pela última vez. Você segura o poste da esquerda. Ele morde." },
    { q: "amigo", t: "Item sessenta e um. Montar e desmontar, os dois, no último dia. Risca você.", se: { marca: "item_rede" } },
    { q: "amigo", t: "O item sessenta e um continua em branco. Acho que era isto aqui.", se: { marca: "item_branco" } },
    { q: "amigo", t: "Assinei com o Serra Azul. Minha mãe disse que o pão espera. Vou jogar, cara. Eu vou jogar!", a: "win", se: { marca: "dudu_clube" } },
    { q: "amigo", t: "A segunda padaria abre em janeiro. Vai chamar \"Manchete\". A quadra da praça fica em frente. Não foi coincidência.", se: { marca: "dudu_pao" } },
    { q: "amigo", t: "Decidi. Jogo um ano. Se eu não gostar, faço pão. Se eu gostar, faço pão mais tarde.", se: { marca: "dudu_escolhe" } },
    { q: "ravi", t: "E a faixa? Fica com quem?", se: { marca: "capitao_eu" } },
    { q: "ravi", t: "O Dudu me deu a faixa. Está com cheiro de fermento.", se: { marca: "capitao_dudu" } },
  ], choices: [
    { t: "Entregar ao Ravi o que o Caíque deixou para você", dica: "\"Não é para usar. É para lembrar de devolver para alguém\"", ef: { rel: { ravi: 15, capitao: 8 }, attr: { lideranca: 2 } }, marca: "passou_faixa", next: "a3_ultima" },
    { t: "\"O poste morde. Conta isso para o próximo.\"", dica: "A única herança que importa", ef: { rel: { ravi: 12, amigo: 5 } }, marca: "passou_poste", next: "a3_ultima" },
  ] },
  { id: "a3_ultima", arc: 3, scene: { local: "porta", pessoas: ["pai", "eu"] }, lines: [
    { q: "", t: "Você tranca a porta. A chave gira duas vezes. Do lado de dentro, alguém esqueceu uma bola. Dá para ouvir ela parar." },
    { q: "pai", t: "Pronto?" },
    { q: "pai", t: "Na peneira você me disse que tinha comido. Eu sabia que era mentira. Trouxe pão.", se: { marca: "mentiu_cafe" } },
    { q: "pai", t: "Na peneira você me pediu um pão. Trouxe outro.", se: { marca: "pediu_pao" } },
    { q: "pai", t: "Na peneira você não me respondeu. Fiquei com o celular na mão a manhã inteira. Hoje eu vim pessoalmente. Trouxe pão.", se: { marca: "ignorou_pai" } },
    { q: "pai", t: "O Cais fica a seis horas. Eu já vi a tabela do ônibus. Desta vez não foi só ver.", se: { marca: "futuro_cais" } },
    { q: "pai", t: "Serra Azul. Dá para ir a pé. Eu fingi que tanto fazia, mas quase abracei o Caio.", se: { marca: "futuro_serra" } },
    { q: "pai", t: "Faculdade. O primeiro da família. Sua avó já contou para as enfermeiras.", se: { marca: "futuro_bolsa" } },
    { q: "", t: "Vocês descem a rua devagar. Atrás, pela janela, o Ravi acende a luz de novo." },
  ], next: V },
  // ------------------------------------------------ eventos do último ano
  { id: "e3_foto", quando: "evento", when: T3, scene: { local: "quadra", pessoas: ["amigo", "ravi", "eu"] }, lines: [{ q: "amigo", t: "Foto de formatura do time. Todo mundo sério. Ravi, isso é sério para você?" }, { q: "ravi", t: "É a minha cara de sério!" }], choices: [
    { t: "Ficar sério", dica: "Uma foto para a parede", ef: { estado: { moral: 4 }, rel: { tecnico: 3 } }, next: V }, { t: "Pular no último segundo", dica: "Uma foto para a vida", ef: { estado: { moral: 8 }, rel: { amigo: 4, ravi: 4 } }, next: V }] },
  { id: "e3_novato", quando: "evento", when: T3, scene: { local: "arquibancada", pessoas: ["ravi", "eu"] }, lines: [{ q: "ravi", t: "Um novato perguntou como foi a sua peneira. Eu contei. Acho que aumentei um pouco. Na minha versão tem chuva." }], choices: [
    { t: "Contar a versão verdadeira para eles", dica: "Os novatos ouvem sem piscar", ef: { attr: { lideranca: 2 } }, next: V }, { t: "\"Tinha chuva sim. E raio.\"", dica: "A lenda cresce", ef: { estado: { moral: 7 }, rel: { ravi: 5 } }, next: V }] },
  { id: "e3_chave", quando: "evento", when: T3, scene: { local: "porta", pessoas: ["tecnico", "eu"] }, lines: [{ q: "tecnico", t: "Perdi a chave do ginásio. Vinte e dois anos e nunca perdi. Estava na minha mão." }], choices: [
    { t: "Procurar com ele, sem comentar", dica: "Ele agradece com a cabeça", ef: { rel: { tecnico: 7 } }, next: V }, { t: "\"Então o treino é na rua.\"", dica: "Treino no asfalto. Os vizinhos torcem", ef: { attr: { recepcao: 1 }, estado: { moral: 5, energia: -4 } }, next: V }] },
  { id: "e3_camisa", quando: "evento", when: T3, scene: { local: "porta", pessoas: ["pai", "eu"] }, lines: [{ q: "pai", t: "Achei o seu colete da peneira atrás da máquina de lavar. Encolheu. Ou você que não." }], choices: [
    { t: "Guardar", dica: "Vai para a gaveta das coisas que ficam", ef: { rel: { pai: 6 }, estado: { moral: 4 } }, next: V }, { t: "Dar para o menino mais novo da praça", dica: "Ele dorme com ela", ef: { rel: { capitao: 6 }, attr: { lideranca: 1 } }, next: V }] },
  { id: "e3_insonia", quando: "evento", when: T3, scene: { local: "arquibancada", pessoas: ["amigo", "eu"] }, lines: [{ q: "amigo", t: "Você também não está dormindo? Fico pensando: e se a melhor parte for esta?" }], choices: [
    { t: "\"Então a gente presta atenção.\"", dica: "Os dois ficam ouvindo a chuva no telhado", ef: { rel: { amigo: 8 }, estado: { moral: 5 } }, next: V }, { t: "\"Não é. Vai dormir.\"", dica: "Alguém precisava dizer", ef: { estado: { energia: 6 }, rel: { amigo: 2 } }, next: V }] },
];
