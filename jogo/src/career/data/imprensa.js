// Textos da imprensa e da rede social. {camisa} {time} {adv} {placar} {nota} {pts} {comp} {fase} {cidade} {tecnico} {serie} viram nomes da carreira.
// quando = condições separadas por espaço (veja "cabe" em midia.js); todas precisam valer.
export const JORNAL = "Diário da Quadra";
const r = (humilde, confiante, polemico) => [{ tom: "humilde", t: humilde }, { tom: "confiante", t: confiante }, { tom: "polemico", t: polemico }];
export const PERGUNTAS = [
  { id: "p_brilho", quando: "brilho vitoria", t: "Nota {nota} hoje, {camisa}. Dá para dizer que o jogo foi seu?", r: r("O passe chegou redondo. Eu só terminei o serviço.", "Hoje deu tudo certo. Quero repetir na próxima.", "Dá. Quem marcou de verdade fui eu.") },
  { id: "p_brilho2", quando: "brilho ataca", t: "Você fez {pts} pontos. O que muda quando a bola está caindo assim?", r: r("Nada. O levantador é que enxerga antes de mim.", "Muda que eu peço todas. E ele me dá.", "Muda que ninguém deste campeonato me segura.") },
  { id: "p_brilho_perdeu", quando: "brilho derrota", t: "Você foi o melhor em quadra e o time perdeu. Como se explica isso?", r: r("Perdemos juntos. Faltou bola minha também.", "Fiz a minha parte. Na próxima a gente vence.", "Pergunta para os outros seis.") },
  { id: "p_vit", quando: "vitoria", t: "{placar} em cima do {adv}. Qual foi a chave?", r: r("O treino da semana. O {tecnico} avisou tudo.", "A gente entrou para ganhar e ganhou.", "O {adv} é que não jogou nada.") },
  { id: "p_vit2", quando: "vitoria", t: "O {time} pode sonhar mais alto depois de hoje?", r: r("Sonhar pode. Treinar é obrigatório.", "Pode anotar: a gente briga lá em cima.", "Quem duvidou devia ligar pedindo desculpa.") },
  { id: "p_der", quando: "derrota", t: "Derrota para o {adv}. O que faltou?", r: r("Faltou regularidade. A minha, inclusive.", "Faltou pouco. Eles sabem que faltou pouco.", "Faltou arbitragem.") },
  { id: "p_der2", quando: "derrota", t: "A torcida saiu cedo hoje. O que você diz para ela?", r: r("Que ela tem razão. E que a gente volta melhor.", "Que volte na próxima. Vai valer o ingresso.", "Que torcedor de verdade fica até o fim.") },
  { id: "p_mal", quando: "mal", t: "Não foi a sua noite, {camisa}. O que aconteceu?", r: r("Joguei mal. Amanhã eu chego mais cedo no treino.", "Acontece. Uma noite não diz quem eu sou.", "Aconteceu que a bola não veio boa uma vez sequer.") },
  { id: "p_mal_vit", quando: "mal vitoria", t: "O time venceu, mas você apareceu pouco. Incomoda?", r: r("Incomoda zero. O placar é do time.", "Um pouco. Eu sei o que posso dar.", "Incomoda quem perguntou.") },
  { id: "p_final_v", quando: "titulo", t: "Campeão! O que passa pela cabeça agora?", r: r("Meu pai na arquibancada. E a vontade de abraçar todo mundo.", "Que essa é só a primeira da prateleira.", "Que os outros times escolheram o ano errado.") },
  { id: "p_final_d", quando: "final derrota", t: "Tão perto da taça. Dá para tirar algo bom?", r: r("Dá. Chegar aqui custou muito. Vamos de novo.", "Dá. Guardar a imagem deles comemorando.", "Não. Segundo lugar é o primeiro dos que perdem.") },
  { id: "p_rival", quando: "rival", t: "Do outro lado estava o Vítor Lacerda. Ainda é pessoal?", r: r("Ele me faz treinar mais. Devo isso a ele.", "É um bom duelo. Hoje eu estou contando os pontos.", "Pessoal é para ele. Eu nem reparei que ele jogou.") },
  { id: "p_banco", quando: "banco", t: "Você não entrou hoje. Como fica a cabeça?", r: r("Fica pronta. Quando chamarem, eu vou.", "Fica com vontade. O meu lugar é lá dentro.", "Pergunta para o {tecnico} por que eu fiquei sentado.") },
  { id: "p_seq", quando: "sequencia", t: "Três vitórias seguidas. O {time} achou o time ideal?", r: r("Achou um caminho. O resto é repetição.", "Achou. E ainda tem espaço para melhorar.", "Achou quando resolveu jogar para mim.") },
  { id: "p_jejum", quando: "jejum", t: "Três derrotas seguidas. O vestiário está rachado?", r: r("Está calado. Mas está junto.", "Está com raiva. E raiva ajuda.", "Tem gente lá que não corre o que devia.") },
  { id: "p_contrato", quando: "contrato", t: "Seu contrato acaba no fim do ano. Você fica no {time}?", r: r("Penso no próximo treino. O resto vem depois.", "Quero ficar, por um projeto grande.", "Fica quem paga o que eu valho.") },
  { id: "p_vet", quando: "veterano", t: "A palavra aposentadoria já apareceu em casa?", r: r("Apareceu. Eu pedi mais um cafezinho e mudei de assunto.", "Apareceu e foi embora. Ainda salto.", "Só na boca de quem quer a minha vaga.") },
  { id: "p_pro", quando: "pro", t: "Jogar na {serie} é tão diferente assim da base?", r: r("É. Aqui o erro aparece no placar na hora.", "É mais forte. Eu também fiquei.", "Diferente é o preço do ingresso. O jogo é o mesmo.") },
  { id: "p_escola", quando: "escola", t: "Aqui é da rádio da escola! Tem prova amanhã, {camisa}?", r: r("Tem. E o Nivaldo não aceita atestado de vôlei.", "Tem, e eu vou tirar dez também.", "Tem? Desliga isso aí.") },
  { id: "p_escola2", quando: "escola vitoria", t: "Dedica essa vitória para alguém?", r: r("Para quem varre a quadra antes da gente chegar.", "Para quem disse que eu era baixo, magro ou cedo demais.", "Para o {adv}. Sem eles não teria sido tão fácil.") },
];
// jornal. t = manchete, s = linha de apoio
export const NOTAS = [
  { k: "jogo", quando: "titulo", t: "{time} é campeão", s: "{placar} contra o {adv} na decisão. {camisa} dormiu com a medalha no pescoço." },
  { k: "jogo", quando: "final derrota", t: "{adv} fica com a taça", s: "O {time} caiu por {placar} na decisão e aplaudiu de pé quem venceu." },
  { k: "jogo", quando: "brilho vitoria ataca", t: "{camisa} resolve para o {time}", s: "Nota {nota} e {pts} pontos no {placar} contra o {adv}." },
  { k: "jogo", quando: "brilho vitoria ataca", t: "Noite de {camisa}", s: "{pts} pontos, {placar} no placar e um {adv} sem resposta." },
  { k: "jogo", quando: "brilho vitoria levanta", t: "{camisa} põe o {time} para jogar", s: "Nota {nota} para quem levantou o jogo inteiro. {placar} contra o {adv}." },
  { k: "jogo", quando: "brilho vitoria defende", t: "Nada caiu perto de {camisa}", s: "Nota {nota} para o líbero no {placar} contra o {adv}." },
  { k: "jogo", quando: "brilho vitoria", t: "{camisa} manda no jogo", s: "Nota {nota} no {placar} contra o {adv}." },
  { k: "jogo", quando: "brilho derrota", t: "{camisa} faz tudo, menos vencer", s: "Atuação de nota {nota} não evitou o {placar} para o {adv}." },
  { k: "jogo", quando: "mal vitoria", t: "{time} vence sem o melhor {camisa}", s: "Nota {nota} para o atleta, dois braços para cima para o time: {placar}." },
  { k: "jogo", quando: "mal derrota", t: "{time} para, {camisa} também", s: "{placar} para o {adv} em jogo para esquecer." },
  { k: "jogo", quando: "banco", t: "{camisa} assiste do banco", s: "{placar} contra o {adv}, sem ele em quadra." },
  { k: "jogo", quando: "vitoria", t: "{time} passa pelo {adv}", s: "{placar}, com paciência no passe e braço no fim." },
  { k: "jogo", quando: "vitoria", t: "{adv} não segura o {time}", s: "O {placar} saiu do saque: foi ali que o jogo virou." },
  { k: "jogo", quando: "derrota", t: "{adv} vence o {time}", s: "{placar}. O {tecnico} pediu calma e mais bloqueio." },
  { k: "jogo", quando: "derrota", t: "Dia ruim para o {time}", s: "O {adv} fez {placar} e saiu cantando." },
  { k: "lesao", t: "{camisa} no departamento médico", s: "O Doutor Elton não arrisca data. O {time} treina sem ele." },
  { k: "fala", t: "\"{fala}\"", s: "{camisa}, na saída da quadra." },
  { k: "lider", t: "{time} olha todo mundo de cima", s: "Primeiro lugar na {comp}. Os outros fazem conta." },
  { k: "tabela", t: "{lider} lidera a {comp}", s: "O {time} aparece em {lugar}º e ainda tem jogo pela frente." },
  { k: "outros", t: "{a} bate o {b}", s: "{pl} pela {comp}." },
  { k: "outros", t: "{pl} no jogo entre {a} e {b}", s: "Melhor para o {a}, pela {comp}." },
  { k: "proximo", t: "Vem aí: {adv}", s: "É o próximo compromisso do {time}, pela {comp}." },
  { k: "mercado", t: "Telefone toca na janela", s: "Dirigentes juram que não negociam agora. Ninguém acredita." },
  { k: "mercado", t: "Quem sobe também contrata", s: "Clubes da {serie} já fazem lista para o ano que vem." },
  { k: "cidade", t: "Ginásio ganha rede nova", s: "A antiga vira proteção de horta em {cidade}." },
  { k: "cidade", t: "Bola some no telhado, de novo", s: "Prefeitura de {cidade} promete escada até sexta." },
  { k: "cidade", t: "Pastel da arquibancada sobe de preço", s: "Torcida protesta de boca cheia." },
];
// o que você pode postar. risco = chance de dar errado
export const PODE_POSTAR = [
  { id: "treino", quando: "sempre", t: "Seis da manhã e a quadra só minha.", dica: "Seguro. O técnico vê", seg: 0.02, confianca: 1 },
  { id: "torcida", quando: "vitoria", t: "Obrigado a quem gritou até o último ponto. Essa é de vocês.", dica: "A torcida gosta", seg: 0.035, moral: 1.5 },
  { id: "desculpa", quando: "derrota", t: "Hoje não deu. Segunda-feira a gente começa de novo.", dica: "Seguro. Acalma a torcida", seg: 0.02, moral: 1 },
  { id: "provoca", quando: "vitoria", t: "Alguém viu o bloqueio do {adv}? Eu procurei e não achei.", dica: "Pode viralizar ou pegar mal", seg: 0.09, moral: 2, confianca: -1.5, risco: 0.4 },
  { id: "reclama", quando: "derrota", t: "Tem coisa que a câmera não mostra. Fica a dica.", dica: "Arriscado. O técnico vai ler", seg: 0.07, moral: 1, confianca: -3, risco: 0.5 },
  { id: "familia", quando: "sempre", t: "Domingo é dia do macarrão do meu pai. Sem conversa.", dica: "Seguro. Faz bem", seg: 0.025, moral: 2 },
  { id: "video", quando: "sempre", t: "Tentei o passinho no aquecimento. Resultado no vídeo.", dica: "Pode viralizar ou virar piada", seg: 0.08, moral: 2, risco: 0.3 },
  { id: "banco", quando: "banco", t: "Do banco também se joga. Bora, {time}!", dica: "O técnico gosta", seg: 0.015, confianca: 2 },
];
export const COMENTA = {
  bem: ["Monstro!", "Que fase!", "Assina a minha camisa?", "Esse é da minha cidade.", "Vou estar lá na próxima."],
  mal: ["Apaga que dá tempo.", "Menos rede, mais treino.", "Meu primo joga mais.", "Isso envelheceu mal."],
  outros: [
    { de: "pai", quando: "vitoria", t: "Meu filho. Eu que levava no treino de ônibus." }, { de: "pai", quando: "derrota", t: "Tem janta te esperando. Placar não senta à mesa." }, { de: "amigo", quando: "brilho", t: "Nota {nota}. Eu ensinei tudo que ele sabe, menos o que deu certo." }, { de: "amigo", quando: "mal", t: "Relaxa. Eu já errei saque por cima do ginásio." },
    { de: "rival", quando: "derrota", t: "{placar}. Só li o placar e já valeu o dia." }, { de: "rival", quando: "brilho", t: "Tá bom. Hoje foi bom. Hoje." }, { de: "clube", quando: "vitoria", t: "Fim de jogo: {placar} contra o {adv}. Vamos, {time}!" }, { de: "clube", quando: "derrota", t: "Fim de jogo. {adv} vence por {placar}. Seguimos juntos." },
    { de: "fa", quando: "brilho", t: "{camisa} hoje jogou por três. Alguém dá água para esse homem." }, { de: "fa", quando: "mal", t: "{camisa}, a gente te ama, mas o que foi aquilo?" }, { de: "fa", quando: "banco", t: "Por que o {camisa} ficou sentado, {tecnico}?" }, { de: "colega", quando: "vitoria", t: "Vestiário cantando até agora. Ninguém sabe a letra." }, { de: "colega", quando: "derrota", t: "Silêncio no ônibus. Amanhã muda." }, { de: "fa", quando: "titulo", t: "É CAMPEÃO! Perdi a voz e não me arrependo." },
  ],
  soltos: [{ de: "jornal", t: "Quem você colocaria na seleção do campeonato? Responda aqui." }, { de: "amigo", t: "Quem topa altinha no sábado? Levo a bola, vocês levam o fôlego." }, { de: "clube", t: "Treino aberto na quinta em {cidade}. Entrada: um sorriso." }, { de: "fa", t: "Rede da pracinha rasgou de novo. A gente jogou por cima do varal." }, { de: "colega", t: "Gelo no tornozelo e série no sofá. Vida de atleta." }],
};
