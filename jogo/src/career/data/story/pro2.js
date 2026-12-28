// Arco 5, "A queda": o segundo ano. O ombro avisa, a pessoa decide o que fazer com o aviso, e a volta depende disso. Depois, eventos soltos do profissional.
const V = "CENTRAL", P2 = { proAno: 2 }, com = (o) => ({ proAno: 2, ...o }), PRO = {};
export const PRO2 = [
  { id: "c5_inicio", arc: 5, quando: "semana0", when: P2, scene: { local: "vestiario", pessoas: ["fisio", "eu"] }, lines: [
    { q: "fisio", t: "Exame de começo de ano. Respira. Agora levanta o braço. Agora levanta sem fazer essa cara." },
    { q: "", t: "Você não sabia que estava fazendo uma cara." },
  ], choices: [
    { t: "\"É só frio.\"", dica: "Está trinta e um graus", ef: { rel: { fisio: -3 }, estado: { moral: 2 } }, marca: "so_frio", next: V },
    { t: "\"Dói quando saco.\"", dica: "Ele escreve devagar, com letra de médico", ef: { rel: { fisio: 6 }, attr: { resistencia: 1 } }, marca: "contou_cedo", next: V },
  ] },
  { id: "c5_dor", arc: 5, quando: "semana5", when: P2, scene: { local: "quadra", pessoas: ["fisio", "tecnico", "eu"] }, lines: [
    { q: "", t: "Quarta-feira, saque número quarenta. O ombro faz um barulho que só você escuta." },
    { q: "tecnico", t: "Sábado é jogo grande. Está inteiro?" },
    { q: "fisio", t: "Eu não perguntei nada. Estou só parado aqui, com uma bolsa de gelo, por acaso." },
    { q: "fisio", t: "Você me contou em fevereiro. Conta de novo.", se: { marca: "contou_cedo" } },
  ], choices: [
    { t: "Contar ao médico agora", dica: "Umas cinco semanas parado. Sara direito", ef: { lesao: { ombro: 34 }, rel: { fisio: 9 } }, marca: "tratou_ombro", next: V },
    { t: "\"Estou inteiro.\"", dica: "Joga sábado. O ombro guarda a conta", ef: { rel: { tecnico: 5 }, estado: { energia: -8 }, attr: { potencia: -1 } }, marca: "escondeu_dor", next: V },
  ] },
  { id: "c5_conta", arc: 5, quando: "semana9", when: com({ marca: "escondeu_dor" }), scene: { local: "vestiario", pessoas: ["fisio", "veterano", "eu"] }, lines: [
    { q: "", t: "Você não conseguiu tirar a camisa sozinho. O Túlio ajudou e não falou nada. Depois falou com o médico." },
    { q: "fisio", t: "Agora são sete semanas. Eram cinco. A dor cobra juros, eu devia pôr isso na parede." },
    { q: "veterano", t: "Fica com raiva de mim uns dias. Eu aguento. Fiquei com raiva do meu também." },
  ], choices: [
    { t: "\"Obrigado.\"", dica: "Custa mais do que parece", ef: { lesao: { ombro: 50 }, rel: { veterano: 12, fisio: 5 } }, marca: "agradeceu_tulio", next: V },
    { t: "Não falar com ninguém", dica: "O vestiário respeita e conta os dias", ef: { lesao: { ombro: 50 }, rel: { veterano: -6 }, attr: { frieza: 1 } }, marca: "ficou_calado", next: V },
  ] },
  { id: "c5_piscina", arc: 5, quando: "semana7", when: com({ marca: "tratou_ombro" }), scene: { local: "vestiario", pessoas: ["fisio", "eu"] }, lines: [
    { q: "fisio", t: "Elástico amarelo. Depois o verde. O verde é daqui a duas semanas. Não olha para o verde." },
    { q: "", t: "O time viajou. Do ginásio vazio só vem o barulho do ventilador e o seu elástico." },
  ], choices: [
    { t: "Contar cada repetição", dica: "Quatro mil e duzentas, no fim", ef: { attr: { resistencia: 2 }, rel: { fisio: 5 } }, next: V },
    { t: "Assistir ao jogo no celular, fazendo elástico", dica: "Grita sozinho na cobertura do quinto ponto", ef: { attr: { leitura: 2 }, estado: { moral: 3 } }, next: V },
    { t: "Pegar o elástico verde escondido", dica: "Ele sabia. Tinha escondido o verde de verdade", ef: { rel: { fisio: 3 }, estado: { moral: 6 } }, next: V },
  ] },
  { id: "c5_pai", arc: 5, quando: "semana12", when: P2, scene: { local: "arquibancada", pessoas: ["pai", "eu"] }, lines: [
    { q: "pai", t: "Vim sem avisar. Se eu avisasse você ia dizer que estava tudo bem." },
    { q: "pai", t: "Eu quebrei o braço no serviço, em dois mil e três. Seis semanas em casa com você no colo. Foi o melhor ano ruim que eu tive." },
    { q: "pai", t: "O telhado continua sem pingar. Só para você saber que alguma coisa ficou no lugar.", se: { marca: "contrato_dinheiro" } },
  ], choices: [
    { t: "\"E se eu não voltar igual?\"", dica: "Ele pensa antes de responder. Isso ajuda", ef: { rel: { pai: 12 }, estado: { moral: 10 } }, marca: "perguntou_pai", next: V },
    { t: "Pedir para ele jogar a bola", dica: "Ele joga mal. Vocês ficam até escurecer", ef: { rel: { pai: 10 }, estado: { moral: 12 } }, marca: "bola_pai", next: V },
  ] },
  { id: "c5_vaga", arc: 5, quando: "semana14", when: P2, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "{concorrente} jogou bem. Não vou mentir para você ficar confortável." },
    { q: "tecnico", t: "O jornal lembrou que você achava pouco. Eu recortei. Está na minha gaveta, não na parede.", se: { marca: "falou_jornal" } },
    { q: "tecnico", t: "A vaga é dele hoje. \"Hoje\" é uma palavra curta." },
  ], choices: [
    { t: "\"Curta mesmo.\"", dica: "Ele quase ri", ef: { attr: { frieza: 2 }, rel: { tecnico: 5 } }, next: V },
    { t: "Dar os parabéns a {concorrente}", dica: "Ele não esperava. Você também não", ef: { attr: { lideranca: 3 }, estado: { moral: 4 } }, marca: "parabens_vaga", next: V },
  ] },
  { id: "c5_tulio", arc: 5, quando: "semana17", when: P2, scene: { local: "vestiario", pessoas: ["veterano", "eu"] }, lines: [
    { q: "veterano", t: "Vou parar no fim do ano. Contei para você antes da diretoria. A minha mulher já sabia. Ela sabia desde 2019." },
    { q: "veterano", t: "Você me perguntou o que eu ia fazer depois. Achei a resposta. Vou dormir até as nove.", se: { marca: "depois_tulio" } },
    { q: "veterano", t: "A faixa vai ficar sem dono. Eu tenho um voto. É um voto pesado." },
  ], choices: [
    { t: "\"Eu quero a faixa.\"", dica: "Dito assim, vira compromisso", ef: { attr: { lideranca: 3 }, rel: { veterano: 7 } }, marca: "capitao_pro", next: V },
    { t: "\"Dá para quem grita menos.\"", dica: "Ele anota outro nome, contente", ef: { rel: { veterano: 8, tecnico: 3 }, attr: { leitura: 1 } }, marca: "recusou_faixa", next: V },
  ] },
  { id: "c5_volta", arc: 5, quando: "volta", when: P2, scene: { local: "quadra", pessoas: ["fisio", "tecnico", "eu"] }, lines: [
    { q: "fisio", t: "Assinei o papel. Se doer, a culpa é sua. Se não doer, foi trabalho meu." },
    { q: "tecnico", t: "Dez saques. Eu conto, você não." },
    { q: "", t: "No sétimo você para de pensar no ombro. No oitavo percebe que parou." },
  ], choices: [
    { t: "Sacar o décimo com força", dica: "O barulho certo desta vez", ef: { attr: { frieza: 2, saque: 1 }, estado: { moral: 9 } }, marca: "voltou_forte", next: V },
    { t: "Sacar o décimo no alvo", dica: "Menos bonito. Mais seu", ef: { attr: { saque: 2, leitura: 1 }, rel: { tecnico: 5 } }, marca: "voltou_outro", next: V },
  ] },
  { id: "c5_fora", arc: 5, quando: "fora", when: P2, scene: { local: "vestiario", pessoas: ["veterano", "eu"] }, lines: [
    { q: "veterano", t: "Minha última copa. Sentei no chuveiro e fiquei lá. A água acabou e eu continuei." },
  ], choices: [
    { t: "Sentar no chuveiro do lado", dica: "Molha o uniforme. Vale", ef: { rel: { veterano: 10 }, attr: { lideranca: 1 } }, next: V },
    { t: "\"Ainda falta o resto do ano.\"", dica: "Ele levanta. Os dois joelhos reclamam", ef: { rel: { veterano: 6 }, estado: { moral: 4 } }, next: V },
  ] },
  { id: "c5_titulo", arc: 5, quando: "titulo", when: P2, scene: { local: "vestiario", pessoas: ["veterano", "fisio", "eu"] }, lines: [
    { q: "veterano", t: "Vou me aposentar com uma taça na mão e outra no joelho. O doutor diz que é cartilagem. Eu digo que é taça.", a: "win" },
    { q: "fisio", t: "É cartilagem." },
  ], next: V },
  { id: "c5_ravi", arc: 5, quando: "semana25", when: P2, scene: { local: "porta", pessoas: ["ravi", "eu"] }, lines: [
    { q: "ravi", t: "Li que você estava machucado. Escrevi três mensagens e apaguei. A quarta dizia \"força\". Achei pouco. Vim." },
    { q: "ravi", t: "Joguei doze partidas no adulto. Em uma eu esqueci de tirar o agasalho." },
    { q: "ravi", t: "A sua lista de \"nãos\" está no armário. Já acrescentei cinco meus.", se: { marca: "lista_naos" } },
  ], choices: [
    { t: "Pôr mais um \"não\" na lista", dica: "O do ombro", ef: { rel: { ravi: 9 }, estado: { moral: 7 } }, next: V },
    { t: "Ensinar a ele o elástico verde", dica: "Prevenir é mais barato", ef: { rel: { ravi: 10, fisio: 3 }, attr: { lideranca: 1 } }, next: V },
  ] },
  { id: "c5_fim_bom", arc: 5, quando: "fim", when: com({ anoNotaMin: 6.4 }), scene: { local: "vestiario", pessoas: ["veterano", "eu"] }, lines: [
    { q: "", t: "O Túlio esvazia o armário. Sai fita, sai meia, sai uma foto de 2012 com alguém cortado." },
    { q: "veterano", t: "Você caiu em março e terminou em pé. Eu conheço gente que caiu em março e ainda está em março." },
    { q: "veterano", t: "Ele voltou mandando. Foi o que o jornal escreveu. Eu guardei esse também.", se: { marca: "voltou_forte" } },
    { q: "veterano", t: "Você voltou diferente. Menos barulho e mais ponto. Eu levei dez anos para aprender isso.", se: { marca: "voltou_outro" } },
  ], choices: [
    { t: "Colar a etiqueta dele embaixo da sua", dica: "Dá sorte. Ele jurava que dava azar", ef: { rel: { veterano: 13 }, estado: { moral: 10 } }, marca: "fim5_etiqueta", next: V },
    { t: "\"Almoça comigo em janeiro?\"", dica: "Às nove e meia. Ele vai estar acordado", ef: { rel: { veterano: 11 }, attr: { lideranca: 1 } }, marca: "fim5_almoco", next: V },
  ] },
  { id: "c5_fim_duro", arc: 5, quando: "fim", when: com({ anoNotaMax: 6.3 }), scene: { local: "vestiario", pessoas: ["veterano", "eu"] }, lines: [
    { q: "", t: "O Túlio esvazia o armário. O seu, ao lado, tem um elástico verde pendurado na porta." },
    { q: "veterano", t: "Ano feio. Tive um igual em 2014. Queria dizer que passa depressa. Passa em um ano, mais ou menos." },
    { q: "veterano", t: "Sabe o que eu fiz no seguinte? A mesma coisa, com menos pressa. Foi quando eu ganhei a primeira." },
  ], choices: [
    { t: "Levar o elástico para as férias", dica: "Doze minutos por dia. Todo dia", ef: { attr: { resistencia: 2 }, estado: { energia: -3 }, rel: { fisio: 5 } }, marca: "fim5_elastico", next: V },
    { t: "Deixar o elástico e ir para casa", dica: "O corpo e a cabeça descansam juntos", ef: { rel: { pai: 8 }, estado: { moral: 13 } }, marca: "fim5_descanso", next: V },
  ] },
  // ------------------------------------------------ depois dos dois primeiros anos
  { id: "p_capitao", quando: "semana0", when: { proAnoMin: 3, marca: "capitao_pro" }, scene: { local: "vestiario", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "O voto do Túlio pesou. Os outros também. A faixa é sua. Ela escorrega quando a gente sua, então não sue. Brincadeira. Sue." },
  ], choices: [
    { t: "Falar com o mais novo do time primeiro", dica: "Ele estava escondido atrás do armário", ef: { attr: { lideranca: 2 }, estado: { moral: 5 } }, next: V },
    { t: "Falar com {concorrente} primeiro", dica: "Era quem mais precisava ouvir", ef: { attr: { lideranca: 2 }, rel: { tecnico: 5 } }, next: V },
  ] },
  { id: "p_tulio_visita", quando: "semana12", when: { proAnoMin: 3 }, scene: { local: "arquibancada", pessoas: ["veterano", "eu"] }, lines: [
    { q: "veterano", t: "Durmo até as nove. Às nove e cinco não sei o que fazer. Virei técnico de um time de doze anos. Eles não me ouvem. É maravilhoso." },
  ], choices: [
    { t: "Aparecer no treino dele", dica: "Dezoito crianças e uma bola", ef: { rel: { veterano: 8 }, rep: { local: 3 }, estado: { moral: 8, energia: -4 } }, next: V },
    { t: "Mandar camisas para a turma", dica: "Todas grandes demais. Todas usadas no dia seguinte", ef: { rel: { veterano: 6 }, dinheiro: -600, estado: { moral: 6 } }, next: V },
  ] },
  { id: "p_subiu", quando: "semana0", when: { proAnoMin: 2, marca: "subiu_serie" }, scene: { local: "vestiario", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Subimos. Parabéns. Agora todos os adversários também subiram. Ninguém me avisou que funcionava assim." },
  ], next: V },
  { id: "p_caiu", quando: "semana0", when: { proAnoMin: 2, marca: "caiu_serie" }, scene: { local: "vestiario", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Caímos. O orçamento caiu junto e o ônibus agora é o antigo. O antigo tem nome. Chama Gerson." },
  ], choices: [
    { t: "\"O Gerson conhece o caminho de volta.\"", dica: "Vira frase de vestiário", ef: { attr: { lideranca: 2 }, estado: { moral: 6 } }, next: V },
    { t: "Sentar no banco da frente do Gerson", dica: "Sem ar. Com vista", ef: { rel: { tecnico: 5 }, attr: { frieza: 1 } }, next: V },
  ] },
  { id: "p_fora", quando: "semana1", when: { proAnoMin: 2, serie: "E" }, scene: { local: "vestiario", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "Bem-vindo. Aqui treino é às sete. Às sete, seis e cinquenta. Entende seis e cinquenta?" },
    { q: "", t: "Você entendeu \"sete\", \"seis\" e a cara." },
  ], choices: [
    { t: "Chegar às seis e meia", dica: "Entendido em qualquer língua", ef: { rel: { tecnico: 9 }, estado: { energia: -5 } }, next: V },
    { t: "Aprender a dizer \"minha bola\" primeiro", dica: "A única palavra que importa", ef: { attr: { leitura: 1, lideranca: 1 }, estado: { moral: 5 } }, next: V },
  ] },
  { id: "p_titulo", quando: "titulo", when: { proAnoMin: 3 }, scene: { local: "vestiario", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "A taça vai no banco da frente do ônibus. Com cinto. Vocês vão atrás, sem reclamar." , a: "win" },
  ], next: V },
  { id: "p_fim", quando: "fim", when: { proAnoMin: 3 }, scene: { local: "arquibancada", pessoas: ["pai", "eu"] }, lines: [
    { q: "pai", t: "Mais um ano. Eu guardo todos os ingressos numa lata. A lata era de biscoito. Agora são três latas." },
  ], choices: [
    { t: "Abrir a primeira lata com ele", dica: "O de cima é do Ginásio Municipal", ef: { rel: { pai: 9 }, estado: { moral: 9 } }, next: V },
    { t: "Comprar uma lata maior", dica: "Ele mede a prateleira antes", ef: { rel: { pai: 7 }, dinheiro: -100, estado: { moral: 6 } }, next: V },
  ] },
  // ------------------------------------------------ eventos soltos
  { id: "ep_autografo", quando: "evento", when: PRO, scene: { local: "porta", pessoas: ["reporter", "eu"] }, lines: [{ q: "reporter", t: "Tem uma fila de crianças lá fora e um pai tentando furar. Isso é notícia ou é terça-feira?" }], choices: [
    { t: "Atender a fila toda", dica: "Uma hora e meia em pé", ef: { rep: { local: 4 }, estado: { energia: -6, moral: 6 } }, next: V }, { t: "Começar pelo fim da fila", dica: "O pai apressado fica por último", ef: { rep: { local: 3 }, estado: { moral: 8, energia: -5 } }, next: V }] },
  { id: "ep_gerador", quando: "evento", when: PRO, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [{ q: "tecnico", t: "Faltou luz. O gerador liga em dez minutos ou em dez anos. Treino de ouvido." }], choices: [
    { t: "Passar a bola no escuro", dica: "Dois narizes. Boa manchete", ef: { attr: { recepcao: 1, defesa: 1 }, estado: { energia: -4 } }, next: V }, { t: "Alongar e contar história", dica: "O time fica até a luz voltar", ef: { attr: { lideranca: 1 }, estado: { energia: 6 } }, next: V }] },
  { id: "ep_marca", quando: "evento", when: { proAnoMin: 1, temPatro: true }, scene: { local: "escritorio", pessoas: ["olheiro", "eu"] }, lines: [{ q: "olheiro", t: "A marca quer que você sorria na foto. Mandaram três exemplos de sorriso. Um deles é seu, com quinze anos." }], choices: [
    { t: "Fazer o sorriso dos quinze", dica: "A foto vira cartaz de ônibus", ef: { rep: { nacional: 3 }, estado: { moral: 4 } }, next: V }, { t: "Fazer cara de saque", dica: "Eles gostam mais", ef: { attr: { frieza: 1 }, rep: { nacional: 2 } }, next: V }] },
  { id: "ep_dudu", quando: "evento", when: PRO, scene: { local: "arquibancada", pessoas: ["amigo", "eu"] }, lines: [{ q: "amigo", t: "Fundei o seu fã-clube. Somos nove. Minha mãe conta como duas porque grita por duas." }], choices: [
    { t: "Pedir a carteirinha", dica: "Número dez. O nove é do seu pai", ef: { rel: { amigo: 8 }, estado: { moral: 7 } }, next: V }, { t: "Mandar ingressos para os nove", dica: "Onze lugares, por segurança", ef: { rel: { amigo: 10 }, dinheiro: -400, estado: { moral: 6 } }, next: V }] },
  { id: "ep_video", quando: "evento", when: PRO, scene: { local: "escritorio", pessoas: ["tecnico", "eu"] }, lines: [{ q: "tecnico", t: "O próximo adversário saca em você. Sempre. Eu contei: trinta e uma vezes em quarenta. Eles acham que você é a porta." }], choices: [
    { t: "Treinar passe até cansar", dica: "A porta ganha tranca", ef: { attr: { recepcao: 2 }, estado: { energia: -8 } }, next: V }, { t: "Estudar quem saca", dica: "Ele olha para onde vai sacar. Todos olham", ef: { attr: { leitura: 2 } }, next: V }] },
  { id: "ep_aviao", quando: "evento", when: PRO, scene: { local: "porta", pessoas: ["colega", "eu"] }, lines: [{ q: "colega", t: "Encontrei você no aeroporto! Estamos indo para lados contrários. Tenho catorze minutos e metade de um sanduíche de queijo." }], choices: [
    { t: "Dividir a metade", dica: "Um quarto para cada um", ef: { rel: { colega: 8 }, estado: { moral: 8 } }, next: V }, { t: "Trocar de camisa com ele", dica: "A dele dá em dois de você", ef: { rel: { colega: 9 }, estado: { moral: 6 } }, next: V }] },
  { id: "ep_novato", quando: "evento", when: { proAnoMin: 3 }, scene: { local: "vestiario", pessoas: ["tecnico", "eu"] }, lines: [{ q: "tecnico", t: "O garoto novo está sentado no carro desde as sete. São nove. Acho que ele não sabe que pode entrar." }], choices: [
    { t: "Bater no vidro com um café", dica: "Ele derruba o café. Entra", ef: { attr: { lideranca: 2 }, estado: { moral: 5 } }, next: V }, { t: "Sentar no banco do carona", dica: "Quinze minutos sem falar. Funciona", ef: { attr: { lideranca: 2 }, rel: { tecnico: 3 } }, next: V }] },
  { id: "ep_vaia", quando: "evento", when: { moralMax: 45 }, scene: { local: "vestiario", pessoas: ["veterano", "eu"] }, lines: [{ q: "veterano", t: "Vaiaram você no aquecimento. Quer saber um segredo? Eles pagam ingresso para vaiar quem conhecem. Desconhecido ninguém vaia." }], choices: [
    { t: "Aplaudir a vaia no próximo jogo", dica: "Metade ri. A outra vaia mais", ef: { attr: { frieza: 2 }, estado: { moral: 6 } }, next: V }, { t: "Desligar o celular por uma semana", dica: "O mundo continua. Que descanso", ef: { estado: { moral: 12, energia: 4 } }, next: V }] },
  { id: "ep_avo", quando: "evento", when: PRO, scene: { local: "arquibancada", pessoas: ["pai", "eu"] }, lines: [{ q: "pai", t: "Sua avó aprendeu a ver jogo no celular. Ela liga para o locutor. Não sei onde ela achou o número." }], choices: [
    { t: "Ligar para ela depois do jogo", dica: "Ela dá a sua nota. É dura", ef: { rel: { pai: 6 }, estado: { moral: 10 } }, next: V }, { t: "Mandar um abraço pela transmissão", dica: "O locutor já a conhece pelo nome", ef: { rel: { pai: 8 }, rep: { local: 2 }, estado: { moral: 7 } }, next: V }] },
  { id: "ep_cansado", quando: "evento", when: { energiaMax: 38 }, scene: { local: "vestiario", pessoas: ["fisio", "eu"] }, lines: [{ q: "fisio", t: "Seus exames dizem que você tem quarenta e seis anos. Eu conferi o nome na etiqueta." }], choices: [
    { t: "Tirar dois dias", dica: "O sofá agradece", ef: { estado: { energia: 17 }, rel: { fisio: 5 } }, next: V }, { t: "\"Depois do jogo.\"", dica: "Sempre tem um jogo", ef: { rel: { tecnico: 4, fisio: -4 }, attr: { resistencia: 1 } }, next: V }] },
  { id: "ep_vitor", quando: "evento", when: { proAnoMin: 2 }, scene: { local: "arquibancada", pessoas: ["rival", "eu"] }, lines: [{ q: "rival", t: "Perguntaram numa entrevista quem foi o adversário mais difícil. Eu disse o nome errado de propósito. Queria ver se você ligava." }], choices: [
    { t: "\"Liguei. Era engano.\"", dica: "Ele desliga rindo. Você ouviu", ef: { rel: { rival: 8 }, estado: { moral: 5 } }, next: V }, { t: "Dizer o nome certo na sua entrevista", dica: "O dele. Ele manda um ponto final por mensagem", ef: { rel: { rival: 11 }, rep: { nacional: 2 } }, next: V }] },
  { id: "ep_mestre", quando: "evento", when: PRO, scene: { local: "porta", pessoas: ["mestre", "eu"] }, lines: [{ q: "mestre", t: "Mostrei um jogo seu para a turma da escola. Perguntaram se era antigo. Eu disse que era de ontem. Não acreditaram que eu conhecia você." }], choices: [
    { t: "Ligar de vídeo no meio da aula", dica: "Trinta gritos e um pedido de bola", ef: { rel: { mestre: 10 }, rep: { local: 3 }, estado: { moral: 9 } }, next: V }, { t: "Mandar dez bolas para a escola", dica: "Elas chegam murchas. Ele enche uma por uma", ef: { rel: { mestre: 11 }, dinheiro: -800, estado: { moral: 6 } }, next: V }] },
  { id: "ep_lesao", quando: "evento", when: { lesionado: true }, scene: { local: "vestiario", pessoas: ["fisio", "eu"] }, lines: [{ q: "fisio", t: "Repouso não é castigo. É treino com nome feio." }], choices: [
    { t: "Fazer tudo o que ele manda", dica: "Inclusive dormir", ef: { rel: { fisio: 6 }, estado: { energia: 8 } }, next: V }, { t: "Virar analista por uns dias", dica: "A prancheta tem o seu nome agora", ef: { attr: { leitura: 2 }, rel: { tecnico: 4 } }, next: V }] },
  { id: "lp_dia", quando: "lesao", scene: { local: "quadra", pessoas: ["fisio", "tecnico", "eu"] }, lines: [{ q: "fisio", t: "Fica aí. Não levanta para agradecer ninguém. A torcida bate palma do mesmo jeito." }, { q: "tecnico", t: "O contrato continua valendo. O lugar no ônibus também." }], choices: [
    { t: "Levantar a mão para a arquibancada", dica: "O ginásio inteiro responde", ef: { estado: { moral: 7 }, rep: { local: 2 } }, next: V }, { t: "\"Quantos dias?\"", dica: "Ele responde com uma faixa de gelo", ef: { attr: { frieza: 1 }, rel: { fisio: 4 } }, next: V }] },
  { id: "lp_volta", quando: "volta", scene: { local: "quadra", pessoas: ["fisio", "eu"] }, lines: [{ q: "fisio", t: "Liberado. Se eu não vir você na minha sala por seis meses, eu mando flores." }], next: V },
];
