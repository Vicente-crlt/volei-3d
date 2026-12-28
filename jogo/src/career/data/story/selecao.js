// Arco 6, "A convocação", e arco 7, "O Mundial". Valem em qualquer fase; o momento vem das regras da seleção (national.js).
const V = "CENTRAL", sel = (o) => ({ fase: "profissional", ...o });
export const SELECAO = [
  // ------------------------------------------------ base
  { id: "s_sub_sim", fase: "base", arc: 6, quando: "sel:sub_sim", scene: { local: "porta", pessoas: ["tecnico", "rival", "eu"] }, lines: [
    { q: "tecnico", t: "Chegou um papel com brasão. Li duas vezes para ter certeza. É a seleção de base. É o seu nome. Escreveram certo." },
    { q: "rival", t: "O meu chegou ontem. Vamos no mesmo quarto. Eu ronco baixo e com classe." },
  ], choices: [
    { t: "\"Do mesmo lado, então.\"", dica: "Ele estende a mão. Estranho para os dois", ef: { rel: { rival: 9 }, estado: { moral: 6 } }, marca: "mesmo_quarto", next: V },
    { t: "Ligar para o seu pai antes de responder", dica: "Ele grita. O vizinho grita junto", ef: { rel: { pai: 9 }, estado: { moral: 7 } }, next: V },
  ] },
  { id: "s_sub_nao", fase: "base", arc: 6, quando: "sel:sub_nao", scene: { local: "arquibancada", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "Saiu a lista da base. Você não está. Procurei duas vezes. Achei que tinham errado a ordem das letras." },
  ], choices: [
    { t: "\"Traz uma camisa para mim.\"", dica: "Ele traz. É a de treino, usada", ef: { rel: { rival: 7 }, attr: { frieza: 1 } }, marca: "camisa_treino", next: V },
    { t: "Voltar para o treino", dica: "Ele fica olhando você ir", ef: { attr: { resistencia: 1 }, estado: { forma: 4 } }, next: V },
  ] },
  // ------------------------------------------------ arco 6
  sel({ id: "c6_pre", arc: 6, quando: "sel:pre_sim", when: { semMarca: "foi_selecao" }, scene: { local: "vestiario", pessoas: ["selecionador", "eu"] }, lines: [
    { q: "", t: "Número desconhecido. Você quase não atendeu." },
    { q: "selecionador", t: "Aurélio Sant'Ana. Seu nome está em uma lista de vinte e quatro. Eu levo doze. Prefiro contar a parte ruim primeiro." },
    { q: "selecionador", t: "O Lacerda também está. Ele perguntou de você antes de perguntar o dia da apresentação." },
  ], choices: [
    { t: "\"O que falta para os doze?\"", dica: "Ele gosta. Responde com uma lista", ef: { rel: { selecionador: 8 }, attr: { leitura: 1 } }, marca: "perguntou_doze", next: V },
    { t: "\"Eu estarei nos doze.\"", dica: "Silêncio do outro lado. Depois um \"veremos\"", ef: { attr: { frieza: 2 }, rel: { selecionador: 2 } }, marca: "prometeu_doze", next: V },
    { t: "Agradecer e desligar tremendo", dica: "Normal. Ele também tremeu, em 1994", ef: { estado: { moral: 9 }, rel: { selecionador: 4 } }, next: V },
  ] }),
  sel({ id: "c6_pre_nao", arc: 6, quando: "sel:pre_nao", when: { semMarca: "foi_selecao", geralMin: 74 }, scene: { local: "arquibancada", pessoas: ["reporter", "eu"] }, lines: [
    { q: "reporter", t: "Saiu a pré-lista. Vinte e quatro nomes. Quer que eu leia ou você já leu?" },
    { q: "", t: "Você já leu. Duas vezes. De baixo para cima também." },
  ], choices: [
    { t: "\"No ano que vem você lê para mim.\"", dica: "Ele publica a frase inteira", ef: { rep: { nacional: 3 }, attr: { frieza: 1 } }, marca: "ano_que_vem", next: V },
    { t: "\"Eles são melhores hoje.\"", dica: "Dói. É verdade. Ajuda", ef: { attr: { leitura: 2 }, estado: { moral: -3 } }, next: V },
  ] }),
  sel({ id: "c6_lista", arc: 6, quando: "sel:lista_sim", when: { semMarca: "c6_dentro" }, scene: { local: "quadra", pessoas: ["selecionador", "rival", "eu"] }, lines: [
    { q: "selecionador", t: "Doze. O senhor é o décimo primeiro que eu anuncio. A ordem é alfabética, não precisa interpretar." },
    { q: "rival", t: "Eu decorei o hino em outra língua, sem querer. Agora misturo as duas.", se: { marca: "vitor_vai" } },
    { q: "rival", t: "Quando a gente tinha catorze anos eu não te dei a mão. Lembra? Eu lembro toda semana." },
    { q: "selecionador", t: "Você disse que estaria. Está. Não faça disso um hábito.", se: { marca: "prometeu_doze" } },
    { q: "", t: "Camisa nova. O brasão pesa mais do que o resto do tecido." },
  ], choices: [
    { t: "Apertar a mão do Vítor agora", dica: "Seis anos depois. Ainda serve", ef: { rel: { rival: 15 }, estado: { moral: 9 } }, marca: "c6_dentro", next: "c6_mao" },
    { t: "\"Guarda para depois do primeiro jogo.\"", dica: "Ele ri. Treinam até tarde", ef: { rel: { rival: 9 }, attr: { frieza: 2 } }, marca: "c6_dentro", next: V },
  ] }),
  sel({ id: "c6_mao", arc: 6, scene: { local: "rede", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "Pronto. Era isso? Eu achei que ia ser mais difícil." },
    { q: "rival", t: "Agora saca. Se você sacar no meu peito eu retiro a mão." },
  ], next: V }),
  sel({ id: "c6_cortado", arc: 6, quando: "sel:lista_nao", when: { semMarca: "c6_dentro" }, scene: { local: "vestiario", pessoas: ["selecionador", "eu"] }, lines: [
    { q: "selecionador", t: "Eu corto pessoalmente. Por telefone é mais fácil, e não devia ser fácil." },
    { q: "selecionador", t: "O senhor foi o décimo terceiro. Alguém sempre é. Eu fui, em 1998. Ainda sei o nome do décimo segundo." },
  ], choices: [
    { t: "\"O que ele tinha que eu não tenho?\"", dica: "Ele responde. Você anota na mão", ef: { attr: { leitura: 2 }, rel: { selecionador: 8 } }, marca: "decimo_terceiro", next: V },
    { t: "Apertar a mão dele e sair", dica: "Ele olha você ir até o fim do corredor", ef: { attr: { frieza: 2 }, rel: { selecionador: 6 } }, marca: "decimo_terceiro", next: V },
  ] }),
  sel({ id: "c6_estreia", arc: 6, quando: "antes:slg", when: { marca: "c6_dentro" }, scene: { local: "vestiario", pessoas: ["rival", "pai", "eu"] }, lines: [
    { q: "", t: "Seu pai conseguiu entrar no vestiário. Ninguém sabe como. Ele está segurando um pão." },
    { q: "pai", t: "Eu só vim ver a camisa de perto. Já vi. Pode jogar." },
    { q: "rival", t: "Seu pai me deu metade do pão. O meu nunca me deu metade de nada." },
  ], next: V }),
  sel({ id: "c6_fim_liga", arc: 6, quando: "fora:sel", when: { semMarcas: ["jogou_mundial"], semMarca: "c6_perdeu" }, scene: { local: "arquibancada", pessoas: ["selecionador", "rival", "eu"] }, lines: [
    { q: "selecionador", t: "Perdemos. Eu assumo na entrevista. Aqui dentro cada um assume a sua parte." },
    { q: "rival", t: "A minha parte foi o quarto set. Qual foi a sua?" },
  ], choices: [
    { t: "Dizer qual foi", dica: "Os outros dez falam depois de você", ef: { attr: { lideranca: 3 }, rel: { rival: 6, selecionador: 7 } }, marca: "c6_perdeu", next: V },
    { t: "\"Ainda estou contando.\"", dica: "Alguém ri. Ajuda", ef: { estado: { moral: 6 }, rel: { rival: 5 } }, marca: "c6_perdeu", next: V },
  ] }),
  sel({ id: "c6_titulo", arc: 6, quando: "titulo:sel", when: { semMarcas: ["campeao_mundial", "ouro_jogos"] }, scene: { local: "quadra", pessoas: ["rival", "selecionador", "eu"] }, lines: [
    { q: "rival", t: "Ganhei com você. Que frase esquisita. Ganhei com você.", a: "win" },
    { q: "selecionador", t: "Comemorem até a meia-noite. À meia-noite e um eu começo a pensar no próximo." },
  ], next: V }),
  sel({ id: "c6_volta_lista", arc: 6, quando: "sel:lista_sim", when: { marca: "decimo_terceiro" }, scene: { local: "vestiario", pessoas: ["selecionador", "eu"] }, lines: [
    { q: "selecionador", t: "O décimo terceiro voltou. Isso não acontece sempre. O senhor ainda tem a mão anotada?" },
  ], choices: [
    { t: "Mostrar a mão limpa", dica: "\"Decorei.\"", ef: { rel: { selecionador: 9 }, estado: { moral: 7 } }, next: V },
    { t: "\"Quem é o décimo terceiro este ano?\"", dica: "Ele diz o nome. Você liga para o rapaz", ef: { attr: { lideranca: 3 }, rel: { selecionador: 7 } }, marca: "ligou_decimo", next: V },
  ] }),
  sel({ id: "c6_continental", arc: 6, quando: "sel:continental_sim", scene: { local: "quadra", pessoas: ["selecionador", "eu"] }, lines: [
    { q: "selecionador", t: "Copa das Nações. Os vizinhos conhecem a gente bem demais. É como jogar contra primos: ninguém respeita e todo mundo se machuca." },
  ], next: V }),
  sel({ id: "c6_jogos", arc: 6, quando: "sel:jogos_sim", scene: { local: "vestiario", pessoas: ["rival", "selecionador", "eu"] }, lines: [
    { q: "selecionador", t: "Jogos Mundiais. Quarenta esportes, um refeitório. Não comam a comida da ginástica. Eles precisam dela e vocês não." },
    { q: "rival", t: "Dividi o elevador com um halterofilista. O elevador parou. Conversamos. Ele chora com novela." },
  ], choices: [
    { t: "Ir à abertura", dica: "Sete horas em pé que você vai contar aos netos", ef: { estado: { moral: 12, energia: -8 } }, next: V },
    { t: "Ver a abertura pela janela, com gelo no joelho", dica: "Dá para ouvir tudo", ef: { estado: { energia: 6 }, rel: { selecionador: 5 } }, next: V },
  ] }),
  sel({ id: "c6_ouro", arc: 6, quando: "titulo:sel", when: { marca: "ouro_jogos", semMarca: "campeao_mundial" }, scene: { local: "quadra", pessoas: ["rival", "pai", "eu"] }, lines: [
    { q: "pai", t: "Mordi a medalha. Todo mundo morde. É dura mesmo.", a: "win" },
    { q: "rival", t: "O halterofilista estava na arquibancada. Chorando. Eu disse a você." },
  ], next: V }),
  sel({ id: "c6_lista2_nao", arc: 6, quando: "sel:lista2_nao", when: { geralMin: 76 }, scene: { local: "vestiario", pessoas: ["reporter", "eu"] }, lines: [
    { q: "reporter", t: "Lista do torneio saiu sem você. Tenho espaço para uma frase. Pequena, porque o anunciante comprou o resto da página." },
  ], choices: [
    { t: "\"Boa sorte aos doze.\"", dica: "Cabe na página", ef: { rel: { selecionador: 5, reporter: 3 } }, next: V },
    { t: "\"Sábado tem jogo. Venham.\"", dica: "O ginásio enche um pouco mais", ef: { rep: { nacional: 3 }, attr: { frieza: 1 } }, next: V },
  ] }),
  // ------------------------------------------------ arco 7: O Mundial
  sel({ id: "c7_lista", arc: 7, quando: "sel:mundial_sim", scene: { local: "quadra", pessoas: ["selecionador", "rival", "eu"] }, lines: [
    { q: "selecionador", t: "Vinte e quatro países. Nove jogos até o fim, se houver fim. Quatro anos cabem em dezoito dias. É péssimo planejamento, mas é assim." },
    { q: "rival", t: "Eu tinha um pôster do Mundial no quarto. Meu pai tirou para pintar a parede e não devolveu. Quero outro." },
    { q: "selecionador", t: "Tenho uma pergunta para cada um. A sua: o que o senhor faz quando estiver dois sets a zero para eles?" },
  ], choices: [
    { t: "\"Saco no melhor deles.\"", dica: "Ele fecha o caderno", ef: { attr: { frieza: 2, saque: 1 }, rel: { selecionador: 6 } }, marca: "resposta_saque", next: V },
    { t: "\"Procuro quem está com medo do nosso lado.\"", dica: "Ele não fecha o caderno. Escreve", ef: { attr: { lideranca: 3 }, rel: { selecionador: 8 } }, marca: "resposta_medo", next: V },
    { t: "\"Não sei. Nunca estive lá.\"", dica: "\"Primeira resposta honesta do dia\"", ef: { attr: { leitura: 2 }, rel: { selecionador: 9 } }, marca: "resposta_honesta", next: V },
  ] }),
  sel({ id: "c7_abertura", arc: 7, quando: "antes:smg", scene: { local: "vestiario", pessoas: ["rival", "pai", "eu"] }, lines: [
    { q: "", t: "Na mala tem a etiqueta de um armário, uma foto do Ginásio Municipal e um pão embrulhado em guardanapo." },
    { q: "pai", t: "Trouxe a lata. A primeira. Se der sorte, deu. Se não der, tem ingresso para ler no avião." },
    { q: "pai", t: "O guardanapo é aquele do Caio. Achei que merecia viajar.", se: { marca: "guardanapo" } },
    { q: "rival", t: "Catorze anos, colete amarelo de um lado e azul do outro. Se alguém dissesse, eu ia embora da quadra." },
  ], next: V }),
  sel({ id: "c7_mata", arc: 7, quando: "antes:smf", scene: { local: "rede", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "Não dormi. Contei as lâmpadas do corredor. São quarenta e uma. Uma pisca." },
    { q: "rival", t: "Se a bola do fim for para mim eu quero. Se for para você, eu também quero. Entendeu?" },
  ], choices: [
    { t: "\"Se for para mim, fica perto.\"", dica: "Ele fica. No jogo inteiro", ef: { rel: { rival: 10 }, attr: { frieza: 1 } }, marca: "fica_perto", next: V },
    { t: "\"Vai dormir. Eu vigio a lâmpada.\"", dica: "Ele dorme no banco. Você vigia", ef: { rel: { rival: 13 }, estado: { energia: -3, moral: 7 } }, marca: "vigiou_lampada", next: V },
  ] }),
  sel({ id: "c7_campeao", arc: 7, quando: "titulo:sel", when: { marca: "campeao_mundial" }, scene: { local: "quadra", pessoas: ["rival", "pai", "selecionador", "eu"] }, lines: [
    { q: "", t: "A última bola caiu e ninguém se mexeu. Um segundo. Depois todo mundo ao mesmo tempo." },
    { q: "rival", t: "Campeão do mundo. Fala você. Quando eu falo não parece verdade.", a: "win" },
    { q: "selecionador", t: "Esqueci o que eu ia dizer. Treinei esse discurso desde 1998 e esqueci." },
    { q: "pai", t: "Eu estava de olho fechado. O moço do lado me contou. Me conta você também.", se: { relMin: { pai: 60 } } },
    { q: "pai", t: "Vi tudo. Dessa vez eu não fechei o olho.", se: { relMax: { pai: 59 } } },
  ], choices: [
    { t: "Contar ao seu pai, ponto por ponto", dica: "Ele já sabe. Quer ouvir de novo", ef: { rel: { pai: 15 }, estado: { moral: 20 } }, marca: "c7_contou_pai", next: "c7_vestiario" },
    { t: "Procurar o Vítor no meio da festa", dica: "Ele está sentado na linha de fundo, sozinho", ef: { rel: { rival: 15 }, estado: { moral: 18 } }, marca: "c7_achou_vitor", next: "c7_vestiario" },
    { t: "Ficar deitado na quadra olhando o teto", dica: "Tem um balão preso lá em cima", ef: { estado: { moral: 20 }, attr: { frieza: 1 } }, marca: "c7_deitou", next: "c7_vestiario" },
  ] }),
  sel({ id: "c7_vestiario", arc: 7, scene: { local: "vestiario", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "Tenho uma coisa sua. Da peneira. Você deixou a fita da mão no banco e eu guardei para jogar fora. Não joguei." },
    { q: "", t: "Uma fita encardida, dobrada em quatro. Faz nove anos ou mais. Ainda cola." },
  ], next: V }),
  sel({ id: "c7_vice", arc: 7, quando: "fora:sel", when: { marca: "final_mundial", semMarca: "campeao_mundial" }, scene: { local: "quadra", pessoas: ["rival", "selecionador", "eu"] }, lines: [
    { q: "", t: "A prata é mais leve do que você imaginava. Talvez seja o jeito de pôr no pescoço." },
    { q: "selecionador", t: "Vinte e dois países dariam tudo para estar tristes desse jeito." },
    { q: "rival", t: "Eu quero de volta. Não a medalha. O quinto dia. Aquele saque." },
  ], choices: [
    { t: "\"Daqui a quatro anos.\"", dica: "Ele estende a mão primeiro", ef: { rel: { rival: 14 }, attr: { frieza: 2 } }, marca: "c7_quatro_anos", next: V },
    { t: "Aplaudir os campeões", dica: "Um por um. O último para e aplaude de volta", ef: { attr: { lideranca: 3 }, rep: { mundial: 5 } }, marca: "c7_aplaudiu", next: V },
  ] }),
  sel({ id: "c7_caiu", arc: 7, quando: "fora:sel", when: { marca: "jogou_mundial", semMarcas: ["campeao_mundial", "final_mundial"] }, scene: { local: "vestiario", pessoas: ["selecionador", "rival", "eu"] }, lines: [
    { q: "selecionador", t: "O avião é amanhã às seis. Hoje ninguém precisa ser forte." },
    { q: "rival", t: "A lâmpada parou de piscar. Fui olhar. Queimou.", se: { marca: "vigiou_lampada" } },
    { q: "rival", t: "Você ficou perto o jogo inteiro. Eu reparei. Mesmo quando deu errado.", se: { marca: "fica_perto" } },
    { q: "rival", t: "Catorze anos querendo isto. Durou alguns jogos. Quero de novo. Que raiva, eu quero de novo." },
  ], choices: [
    { t: "Ficar por último e apagar a luz", dica: "Você sabe o lugar de cada coisa agora", ef: { attr: { lideranca: 2, leitura: 1 }, rel: { selecionador: 7 } }, marca: "c7_apagou_luz", next: V },
    { t: "Sentar ao lado do Vítor", dica: "Meia hora sem falar", ef: { rel: { rival: 13 }, estado: { moral: 5 } }, marca: "c7_sentou", next: V },
  ] }),
  sel({ id: "c7_casa", arc: 7, quando: "sel:mundial_nao", scene: { local: "arquibancada", pessoas: ["pai", "amigo", "eu"] }, lines: [
    { q: "", t: "Mundial na televisão. Seu pai abaixou o som quando mostraram a lista. Depois aumentou de novo." },
    { q: "amigo", t: "Trouxe pão, trouxe bandeira, trouxe uma cadeira. O Vítor está no banco deles! No banco! Eu gritei com a tela." },
    { q: "pai", t: "Você quer ver ou quer sair? As duas respostas estão boas." },
  ], choices: [
    { t: "Assistir a todos os jogos", dica: "Com um caderno no colo", ef: { attr: { leitura: 3 }, rel: { pai: 5 } }, marca: "c7_caderno", next: V },
    { t: "Ir para a quadra com a TV ligada em casa", dica: "O Dudu recolhe as bolas e narra", ef: { attr: { saque: 1, frieza: 1 }, rel: { amigo: 8 } }, marca: "c7_treinou", next: V },
  ] }),
  sel({ id: "c7_fim", arc: 7, quando: "fim", when: { marca: "jogou_mundial" }, scene: { local: "arquibancada", pessoas: ["mestre", "pai", "eu"] }, lines: [
    { q: "", t: "Ginásio Municipal de Serra Azul. A tinta é nova. A goteira é a mesma." },
    { q: "mestre", t: "Pus a sua foto do Mundial na parede. Ao lado do quadro de avisos. O quadro fala do bingo." },
    { q: "mestre", t: "Campeão do mundo saiu daqui. Eu digo isso para a goteira todo dia de manhã.", se: { marca: "campeao_mundial" } },
    { q: "mestre", t: "Quando perguntam o resultado, eu digo que você foi. Quase ninguém vai.", se: { semMarca: "campeao_mundial" } },
    { q: "pai", t: "O colete amarelo ainda está no armário do almoxarifado. Fui conferir. Está menor." },
  ], choices: [
    { t: "Vestir o colete", dica: "Rasga no ombro. Ninguém liga", ef: { rel: { mestre: 10, pai: 8 }, estado: { moral: 12 } }, marca: "fim7_colete", next: V },
    { t: "Sacar três bolas na quadra vazia", dica: "A terceira acerta a goteira", ef: { rel: { mestre: 8 }, attr: { saque: 1 }, estado: { moral: 10 } }, marca: "fim7_saque", next: V },
  ] }),
];
