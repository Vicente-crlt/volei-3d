// Primeiro capítulo: a Peneira das Escolas. Formato da cena:
// { id, arc, when, scene: { local, pessoas, plano }, lines: [{ q: quem, t: texto, a: animação, se: condição }], choices: [{ t, dica, ef: efeitos, marca, next }], next }
// q: "" = narrador, "eu" = atleta. {nome} {sobrenome} {camisa} {numero} {posicao} {cidade} {altura} {escola} {tecnico} {placar} {nota} {rival} entram no texto.
export const PENEIRA = [
  // ------------------------------------------------ antes da ficha
  { id: "chegada", arc: 1, scene: { local: "porta", pessoas: [] }, lines: [
    { q: "", t: "Sábado, sete e dez da manhã. Ginásio Municipal de Serra Azul." },
    { q: "", t: "Cento e doze garotos para catorze coletes. Uma vez por ano, os técnicos das escolas vêm aqui escolher quem ganha vaga no time." },
    { q: "", t: "Seu celular vibra. É o seu pai: \"Saí do plantão agora. Chego antes do seu jogo. Comeu alguma coisa?\"" },
  ], choices: [
    { t: "\"Comi. Pode vir com calma.\"", dica: "É mentira. Acalma seu pai, cansa você", ef: { rel: { pai: 4 }, energia: -0.08 }, marca: "mentiu_cafe", next: "fila" },
    { t: "\"Não deu tempo. Traz um pão?\"", dica: "Seu pai corre para chegar", ef: { rel: { pai: 6 } }, marca: "pediu_pao", next: "fila" },
    { t: "Guardar o celular e não responder", dica: "Mais foco, seu pai fica sem resposta", ef: { rel: { pai: -6 }, attr: { frieza: 2 } }, marca: "ignorou_pai", next: "fila" },
  ] },
  { id: "fila", arc: 1, scene: { local: "fila", pessoas: ["amigo"] }, lines: [
    { q: "amigo", t: "Diz que esta é a fila do vôlei." },
    { q: "amigo", t: "Fiquei vinte minutos na do judô. Quase me deram um quimono.", a: "lose" },
    { q: "amigo", t: "Dudu. Sou pequeno, mas incomodo bastante." },
  ], choices: [
    { t: "\"É esta. Entra aqui na minha frente.\"", dica: "Dudu não esquece favor", ef: { rel: { amigo: 12 } }, marca: "cedeu_lugar", next: "furao" },
    { t: "\"É esta. O fim é lá atrás.\"", dica: "Justo com a fila, seco com ele", ef: { rel: { amigo: -4 }, attr: { lideranca: 1 } }, next: "furao" },
    { t: "\"Judô? Com esse tamanho você ia voar longe.\"", dica: "Ou ele ri, ou vai embora", ef: { rel: { amigo: 8 } }, marca: "zoou_dudu", next: "furao" },
  ] },
  { id: "furao", arc: 1, scene: { local: "fila", pessoas: ["rival", "amigo"] }, lines: [
    { q: "amigo", t: "Ei, a fila é aqui, campeão." , se: { semMarca: "zoou_dudu" } },
    { q: "amigo", t: "Eu ia voar bonito, tá? Ó, tem um cara furando a fila.", se: { marca: "zoou_dudu" } },
    { q: "rival", t: "Meu nome já está na lista." },
    { q: "amigo", t: "Que lista?" },
    { q: "rival", t: "A que vocês não estão." , a: "fist" },
    { q: "amigo", t: "Vítor Lacerda. O tio dele treinou metade dos técnicos lá de cima." },
  ], choices: [
    { t: "\"Lista ou não, a fila começa lá atrás.\"", dica: "Compra a briga, a fila gosta", ef: { rel: { rival: -10, amigo: 5 }, attr: { lideranca: 2 } }, marca: "peitou_vitor", next: "mesa" },
    { t: "\"Deixa. Na quadra não tem lista.\"", dica: "Guarda para o jogo", ef: { rel: { rival: -2 }, attr: { frieza: 2 } }, marca: "guardou", next: "mesa" },
    { t: "\"Boa sorte lá dentro.\"", dica: "Ele não esperava por essa", ef: { rel: { rival: 8, amigo: -3 } }, marca: "desejou_sorte", next: "mesa" },
  ] },
  { id: "mesa", arc: 1, scene: { local: "mesa", pessoas: ["mesario"] }, lines: [
    { q: "mesario", t: "Próximo." },
    { q: "mesario", t: "Ficha, caneta. Não encosta no carimbo, que o último encostou." },
    { q: "mesario", t: "Preenche tudo, com letra de gente. O que estiver aí é o que os técnicos vão ler." },
  ], next: "FICHA" },
  // ------------------------------------------------ depois da ficha
  { id: "carimbo", arc: 1, scene: { local: "mesa", pessoas: ["mesario", "eu"] }, lines: [
    { q: "mesario", t: "{nome} {sobrenome}, de {cidade}. Catorze anos, {altura}." },
    { q: "mesario", t: "Tudo isso com catorze? Sua mãe te rega?", se: { alturaMin: 182 } },
    { q: "mesario", t: "Baixinho. O melhor que eu vi passar por esta mesa também era.", se: { alturaMax: 165 } },
    { q: "mesario", t: "\"Aprendi na praça.\" Metade da fila escreveu isso. A outra metade mentiu.", se: { origem: "rua" } },
    { q: "mesario", t: "{sobrenome}... Seu pai jogava, não jogava? Eu carimbei a ficha dele. Com este carimbo.", se: { origem: "ex" } },
    { q: "mesario", t: "Seis meses de vôlei? Tem coragem. Ou alguém te expulsou do outro.", se: { origem: "outro" } },
    { q: "mesario", t: "O que é isto anexado? Um caderno? Menino, a ficha é só frente e verso.", se: { origem: "estudioso" } },
    { q: "mesario", t: "Líbero. Até que enfim um. Hoje só me aparece gente querendo cortar.", se: { role: "libero" } },
    { q: "mesario", t: "Levantador. Então você é dos que pensam.", se: { role: "setter" } },
    { q: "mesario", t: "{Posicao}. Entra na fila, que tem mais trinta.", se: { roles: ["outside", "opposite", "middle"] } },
    { q: "mesario", t: "Colete número {numero}. Devolve lavado.", a: "ritual_wipe" },
  ], next: "pai" },
  { id: "pai", arc: 1, scene: { local: "arquibancada", pessoas: ["pai", "eu"] }, lines: [
    { q: "pai", t: "Cheguei. Trouxe pão com ovo. Ainda está quente, se você não reparar.", se: { marca: "pediu_pao" } },
    { q: "pai", t: "Comeu mesmo? Porque a sua cara é de quem não comeu.", se: { marca: "mentiu_cafe" } },
    { q: "pai", t: "Mandei mensagem. Achei que o celular tinha caído no vaso de novo.", se: { marca: "ignorou_pai" } },
    { q: "pai", t: "Já falei com o Anselmo. Falei que você ainda atrasa a passada. É verdade, ué.", se: { origem: "ex" } },
    { q: "pai", t: "Este ginásio tem teto. Já é melhor que a praça.", se: { origem: "rua" } },
    { q: "pai", t: "Seu treinador antigo ligou de novo. Falei que você estava ocupado.", se: { origem: "outro" } },
    { q: "pai", t: "Trouxe o caderno, claro. Só não abre no meio do jogo.", se: { origem: "estudioso" } },
    { q: "pai", t: "Olha. Se passar, a gente dá um jeito no ônibus. Se não passar, segunda-feira tem aula igual." },
  ], choices: [
    { t: "\"Se eu passar, a escola continua em dia. Prometo.\"", dica: "Seu pai vai cobrar", ef: { rel: { pai: 10 } }, marca: "prometeu_estudar", next: "coletivo" },
    { t: "\"Eu vou passar.\"", dica: "Confiança, e mais peso nas costas", ef: { attr: { ataque: 1, lideranca: 1, frieza: -1 } }, marca: "garantiu", next: "coletivo" },
    { t: "\"Fica onde eu consiga te ver?\"", dica: "Vocês dois ficam mais calmos", ef: { rel: { pai: 6 }, attr: { frieza: 1 } }, marca: "pediu_pai_perto", next: "coletivo" },
  ] },
  { id: "coletivo", arc: 1, scene: { local: "quadra", pessoas: ["professor", "amigo", "rival", "eu"] }, lines: [
    { q: "professor", t: "Coletivo. Um set até doze, amarelo contra azul. É o único jogo de vocês hoje." },
    { q: "professor", t: "Tem técnico na arquibancada. Eles não batem palma e não fazem cara boa. É normal." },
    { q: "professor", t: "Eles não anotam só ponto. Anotam passe, defesa e o que você faz depois de errar." },
    { q: "amigo", t: "Depois de errar eu costumo pedir desculpa. Isso conta?", a: "lose" },
    { q: "professor", t: "Dudu e {camisa}, amarelo. Vítor, azul. Perguntas?" },
  ], choices: [
    { t: "\"O que o senhor olha primeiro num {posicao}?\"", dica: "Aprende algo útil", ef: { attr: { leitura: 3 }, rel: { professor: 5 } }, marca: "perguntou", next: "rede" },
    { t: "\"Quem é o capitão do amarelo?\"", dica: "Pode sobrar para você", ef: { attr: { lideranca: 4 } }, marca: "capitao", next: "rede" },
    { t: "Não falar nada e ir aquecer", dica: "Entra mais solto", ef: { moral: 0.15, attr: { velocidade: 1 } }, marca: "aqueceu", next: "rede" },
  ] },
  { id: "rede", arc: 1, scene: { local: "rede", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "Olha quem é. O fiscal da fila.", se: { marca: "peitou_vitor" } },
    { q: "rival", t: "\"Na quadra não tem lista\", né? Então. É a quadra.", se: { marca: "guardou" } },
    { q: "rival", t: "Aquele \"boa sorte\"... Era sério? Ninguém fala isso sério.", se: { marca: "desejou_sorte" } },
    { q: "rival", t: "Nós dois somos {posicao}. Lá em cima só tem uma vaga boa." },
  ], choices: [
    { t: "\"Então joga bem. Quero ganhar de você bem.\"", dica: "Ele respeita, e joga melhor", ef: { rel: { rival: 8 } }, marca: "respeitou_vitor", next: "JOGO" },
    { t: "\"Avisa seu tio para guardar o lugar.\"", dica: "Provoca. O time dele esquenta", ef: { rel: { rival: -8 }, moral: 0.1 }, marca: "provocou_vitor", next: "JOGO" },
    { t: "Só estender a mão por baixo da rede", dica: "Sem palavras", ef: { rel: { rival: 3 }, attr: { frieza: 1 } }, next: "JOGO" },
  ] },
  // ------------------------------------------------ depois do jogo
  { id: "fim_amigo", arc: 1, scene: { local: "quadra", pessoas: ["amigo", "eu"] }, lines: [
    { q: "amigo", t: "{placar}! A gente ganhou! Eu nem acredito que falei \"a gente\"!", a: "win", se: { venceu: true } },
    { q: "amigo", t: "{placar}. Perder, eu já sabia. Agora, perder assim, me deu raiva.", a: "lose", se: { venceu: false } },
    { q: "amigo", t: "E você jogou muito. Eu estava lá, eu vi, ninguém me contou.", se: { notaMin: 7 } },
    { q: "amigo", t: "Teve bola sua que doeu em mim. Mas você não parou de ir. Eu reparei.", se: { notaMax: 5.4 } },
    { q: "amigo", t: "E eu ainda te devo a fila, hein.", se: { marca: "cedeu_lugar" } },
    { q: "amigo", t: "Fica quieto que o professor está vindo com a prancheta." },
  ], next: "fim_professor" },
  { id: "fim_professor", arc: 1, scene: { local: "quadra", pessoas: ["professor", "eu"] }, lines: [
    { q: "professor", t: "{camisa}. Nota {nota}." },
    { q: "professor", t: "Tem três técnicos brigando por causa de você. Finge surpresa.", se: { notaMin: 7.3 } },
    { q: "professor", t: "Bom. Não foi perfeito, e eles gostam de ver onde podem consertar.", se: { notaMin: 5.5, notaMax: 7.2 } },
    { q: "professor", t: "Hoje não saiu. Acontece com gente boa. Mesmo assim, tem escola querendo falar com você.", se: { notaMax: 5.4 } },
    { q: "professor", t: "Você perguntou o que eu olho primeiro. É isto: quem pergunta.", se: { marca: "perguntou" } },
    { q: "professor", t: "E capitão é quem chama a bola no quinze a catorze. Hoje eu ouvi a sua voz.", se: { marca: "capitao" } },
  ], next: "fim_rival" },
  { id: "fim_rival", arc: 1, scene: { local: "porta", pessoas: ["rival", "eu"] }, lines: [
    { q: "rival", t: "Ganhou um coletivo de doze pontos. Quer uma placa?", se: { venceu: true, semMarca: "respeitou_vitor" } },
    { q: "rival", t: "Você falou que queria ganhar bem. Foi bem. Que saco.", se: { venceu: true, marca: "respeitou_vitor" } },
    { q: "rival", t: "Doze pontos. Agora imagina um ano inteiro.", se: { venceu: false } },
    { q: "rival", t: "Vou aceitar a primeira escola que me ligar. A gente se vê do outro lado da rede." },
  ], choices: [
    { t: "\"Vou estar lá.\"", dica: "Curto e direto", ef: { rel: { rival: 4 } }, next: "olheiro" },
    { t: "\"Tomara que você pegue a escola errada.\"", dica: "Ele vai lembrar disso", ef: { rel: { rival: -8 } }, marca: "praga_vitor", next: "olheiro" },
  ] },
  { id: "olheiro", arc: 1, scene: { local: "arquibancada", pessoas: ["olheiro", "eu"] }, lines: [
    { q: "olheiro", t: "Caio Brandt. Não sou de escola nenhuma. Eu só assisto." },
    { q: "olheiro", t: "Assisti você. Anotei o nome com caneta, não com lápis.", se: { notaMin: 7 } },
    { q: "olheiro", t: "Anotei seu nome a lápis. Daqui a um ano eu passo a caneta. Ou a borracha.", se: { notaMax: 6.9 } },
    { q: "olheiro", t: "Um conselho de graça, e é o último de graça: escola grande tem vitrine, escola pequena tem quadra. Você não vai ter as duas." },
  ], next: "ESCOLHA" },
  // ------------------------------------------------ escola escolhida
  { id: "bem_vindo", arc: 1, scene: { local: "quadra", pessoas: ["tecnico", "eu"] }, lines: [
    { q: "tecnico", t: "{tecnico}. Técnico da {escola}. Treino começa na hora. Na hora é dez minutos antes.", se: { jeito: "exigente" } },
    { q: "tecnico", t: "{tecnico}! Pode chamar de professor, de chefe, só não chama de tio que minha irmã já usa.", a: "win", se: { jeito: "brincalhao" } },
    { q: "tecnico", t: "Eu sou o {tecnico}. Aqui ninguém grita. Se eu falar baixo, chega mais perto.", se: { jeito: "calmo" } },
    { q: "tecnico", t: "{tecnico}. Já vi seu jogo duas vezes em vídeo. A segunda, sem som. Recomendo.", se: { jeito: "estudioso" } },
    { q: "tecnico", t: "Aqui tem oito querendo a sua posição. Você é o nono.", se: { nivelMin: 47 } },
    { q: "tecnico", t: "Vou ser honesto: você já chega titular. Não porque é pronto. Porque eu tenho sete.", se: { nivelMax: 39 } },
    { q: "tecnico", t: "Tem mais um novato, um tal de Dudu. Ele perguntou se tinha fila.", a: "stand" },
  ], choices: [
    { t: "\"Quando é o primeiro treino?\"", dica: "O técnico gosta", ef: { rel: { tecnico: 8 } }, next: "casa" },
    { t: "\"Eu quero jogar, não só treinar.\"", dica: "Mostra ambição, ele anota", ef: { rel: { tecnico: -3 }, attr: { lideranca: 1 } }, marca: "quer_jogar", next: "casa" },
  ] },
  { id: "casa", arc: 1, scene: { local: "porta", pessoas: ["pai", "eu"] }, lines: [
    { q: "pai", t: "{escola}, então. Já olhei: são dois ônibus." },
    { q: "pai", t: "E você prometeu a escola em dia. Eu tenho memória boa.", se: { marca: "prometeu_estudar" } },
    { q: "pai", t: "Você falou que ia passar. Eu fingi que não fiquei nervoso.", se: { marca: "garantiu" } },
    { q: "pai", t: "Viu que eu fiquei no mesmo lugar o jogo inteiro? Minha perna dormiu.", se: { marca: "pediu_pai_perto" } },
    { q: "pai", t: "O amistoso é contra a {rival}. O Vítor assinou com eles hoje de manhã." },
  ], next: "CENTRAL" },
];
