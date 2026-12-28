// Especialidades: cada uma muda algo de verdade na partida (o efeito está em src/match.js, procure por tem(p, "id")).
// pede = atributo treinado mínimo. roles = quem pode aprender (sem isso, todos). custo em pontos de crescimento.
const ATACA = ["setter", "outside", "middle", "opposite"];
export const ESPECIALIDADES = [
  { id: "viagem", nome: "Viagem pesado", txt: "Seu saque viagem sai mais forte e erra menos.", custo: 6, pede: { saque: 60, potencia: 50 }, roles: ATACA },
  { id: "flutuante", praia: ["areia", "voleimesa"], uso: "saque", nome: "Flutuante venenoso", txt: "Seus saques flutuantes balançam 50% mais no ar.", custo: 4, pede: { saque: 48 }, roles: ATACA },
  { id: "china", antes: "g_china", nome: "China forte", txt: "Ataque na china mais forte e mais certeiro.", custo: 5, pede: { ataque: 52, velocidade: 45 }, roles: ["middle"] },
  { id: "pipe", antes: "g_fundo", nome: "Pipe forte", txt: "Ataque do fundo mais forte e mais certeiro.", custo: 5, pede: { ataque: 55, impulsao: 48 }, roles: ["outside", "opposite"] },
  { id: "rapida", nome: "Bola rápida forte", txt: "Chutada e cabeça saem mais fortes e mais certeiras.", custo: 5, pede: { ataque: 52 }, roles: ["outside", "middle", "opposite"] },
  { id: "largada", praia: ["voleimesa"], uso: "ataque", nome: "Largada disfarçada", txt: "A largada cai mais depressa e a defesa demora a perceber.", custo: 4, pede: { ataque: 48, leitura: 45 }, roles: ATACA },
  { id: "explora", praia: ["areia"], uso: "ataque", nome: "Explorar o bloqueio", txt: "Quando o bloqueio toca no seu ataque, a bola sai mais vezes para fora.", custo: 5, pede: { ataque: 55, leitura: 48 }, roles: ["outside", "middle", "opposite"] },
  { id: "rolamento", praia: ["areia", "atadef"], uso: "salva", nome: "Defesa de rolamento", txt: "Alcança mais longe rolando e o passe sai limpo.", custo: 4, pede: { defesa: 48 } },
  { id: "peixinho", praia: ["areia", "atadef"], uso: "salva", nome: "Peixinho longo", txt: "Seu mergulho alcança bolas mais longe.", custo: 4, pede: { defesa: 45, velocidade: 42 } },
  { id: "manchete", praia: ["areia", "voleimesa", "atadef"], uso: "salva", nome: "Passe de veludo", txt: "Recepção de saque espirra menos e chega mais perto do levantador.", custo: 5, pede: { recepcao: 52 }, roles: ["outside", "opposite", "libero"] },
  { id: "costas", praia: ["voleimesa", "atadef"], uso: "levanta", nome: "Levantamento de costas", txt: "Bolas de costas e china saem quase no lugar certo.", custo: 4, pede: { levantamento: 50 }, roles: ["setter"] },
  { id: "maorapida", nome: "Mão rápida", txt: "Chutada e bola de central saem quase no lugar certo.", custo: 5, pede: { levantamento: 56 }, roles: ["setter"] },
  { id: "maos", praia: ["areia"], uso: "bloqueio", nome: "Mãos firmes", txt: "Seu bloqueio cobre mais espaço e devolve mais bolas.", custo: 5, pede: { bloqueio: 52 }, roles: ATACA },
  { id: "olho", nome: "Olho no levantador", txt: "Na rede, você lê antes qual bola o adversário levantou.", custo: 4, pede: { leitura: 52 }, roles: ATACA },
  { id: "frio", nome: "Sangue frio", txt: "No fim do set apertado, tudo o que você faz melhora.", custo: 5, pede: { frieza: 50 } },
  { id: "folego", nome: "Segundo fôlego", txt: "Você cansa 30% menos durante a partida.", custo: 4, pede: { resistencia: 50 } },
  { id: "voz", nome: "Voz de comando", txt: "Com você em quadra, a moral do time cai menos quando perde ponto.", custo: 4, pede: { lideranca: 50 } },
];
// Bolas que precisam ser liberadas para o levantador mandar para você. Bola alta e bola de costas todo mundo já sabe; o central também já sabe a cabeça.
export const GOLPES = [
  { id: "g_chutada", nome: "Chutada", txt: "Bola rápida na ponta e de costas na saída. Chega antes do bloqueio.", da: ["shoot", "shootB"], custo: 3, pede: { ataque: 44, velocidade: 40 }, roles: ATACA },
  { id: "g_cabeca", nome: "Cabeça", txt: "Bola rápida de meio, colada no levantador.", da: ["quick"], custo: 3, pede: { ataque: 46, impulsao: 42 }, roles: ["setter", "outside", "opposite"] },
  { id: "g_menos", nome: "Central de minus tempo", txt: "Você já está no ar quando o levantador solta a bola. Quase não dá tempo de bloquear.", da: ["quick0"], custo: 4, pede: { ataque: 50, impulsao: 46 }, roles: ["middle"] },
  { id: "g_cabchu", nome: "Cabeça chutada", txt: "Bola de meio longe do levantador. Abre espaço no bloqueio.", da: ["shootM"], custo: 3, pede: { ataque: 44, velocidade: 40 }, roles: ["middle"] },
  { id: "g_cabcos", nome: "Cabeça de costas", txt: "Bola de meio atrás do levantador.", da: ["quickB"], custo: 3, pede: { ataque: 45, leitura: 40 }, roles: ["middle"] },
  { id: "g_china", nome: "China", txt: "Você corre por trás do levantador e salta em um pé só.", da: ["china"], custo: 4, pede: { ataque: 46, velocidade: 42 }, roles: ["middle"] },
  { id: "g_chinaf", nome: "China na frente", txt: "A mesma corrida, pela frente do levantador.", da: ["chinaF"], custo: 3, pede: { ataque: 48, velocidade: 43 }, roles: ["middle"], antes: "g_china" },
  { id: "g_fundo", nome: "Ataque do fundo", txt: "Pipe e fundo direita: salta atrás da linha dos 3 metros.", da: ["pipe", "right"], custo: 4, pede: { ataque: 48, impulsao: 44 }, roles: ["outside", "opposite"] },
  { id: "g_pipem", nome: "Pipe de minus tempo", txt: "Pipe bem rápida: você salta do fundo antes de a bola sair da mão do levantador.", da: ["pipe0"], custo: 4, pede: { ataque: 54, impulsao: 50 }, roles: ["outside", "opposite"], antes: "g_fundo" },
];
export const golpesDe = (role, esp) => ["high", "back", "safe", "safeR", ...(role === "middle" ? ["quick"] : []), ...GOLPES.filter((g) => esp.includes(g.id)).flatMap((g) => g.da)];
// Golpes que se aprendem nos jogos de fim de semana (weekend.js). em = jogos que ensinam; clip = animação na partida; golpe = nome na praia.
// uso: "salva" = sai sozinho quando a manchete não chega; "improviso" = bola nas costas ou fora de jeito; "ataque" = levantamento baixo demais para cortar
// praia = especialidade da quadra que também se pratica num jogo de mãos do fim de semana, sem gastar pontos (mais devagar)
export const PRAIA = [
  { id: "p_pe", nome: "Pé calibrado", txt: "Salvar e levantar com o pé alcança mais longe e sai mais certo.", em: ["futmesa", "altinha"], uso: "salva" },
  { id: "p_areia", nome: "Pernas de areia", txt: "Você alcança bolas um pouco mais longe em qualquer defesa.", em: ["areia", "atadef"], uso: "salva" },
  { id: "p_reflexo", nome: "Reflexo de mesa", txt: "Bola forte em cima de você espirra menos.", em: ["voleimesa", "atadef"], uso: "salva" },
  { id: "p_peito", nome: "Salvar de peito", txt: "Mata no peito a bola que a manchete não alcança a tempo.", em: ["futvolei", "altinha"], clip: "ft_peito", uso: "salva" },
  { id: "p_ombro", nome: "Salvar de ombro", txt: "Levanta com o ombro a bola que vem alta e rápida.", em: ["futvolei", "futmesa"], clip: "ft_ombro", uso: "salva" },
  { id: "p_coxa", nome: "Salvar de coxa", txt: "Amortece com a coxa a bola que cai perto do corpo.", em: ["futvolei", "futmesa", "altinha"], clip: "ft_coxa", uso: "salva" },
  { id: "p_cabeca", nome: "Salvar de cabeça", txt: "Usa a cabeça para salvar e até para levantar.", em: ["futvolei", "futmesa"], clip: "ft_cabeca_lev", uso: "salva" },
  { id: "p_letra", nome: "Letra", golpe: "letra", txt: "Salva de letra a bola que passou do lado.", em: ["futvolei", "futmesa", "altinha"], clip: "ft_letra", uso: "improviso" },
  { id: "p_calcanhar", nome: "Calcanhar", golpe: "calcanhar", txt: "Salva de calcanhar a bola que ficou para trás.", em: ["altinha"], clip: "al_calcanhar", uso: "improviso", tras: 1 },
  { id: "p_escorpiao", nome: "Escorpião", golpe: "escorpiao", txt: "Salva por cima das costas a bola que ia passar.", em: ["altinha"], clip: "al_escorpiao", uso: "improviso", tras: 1 },
  { id: "p_bicicleta", nome: "Bicicleta", golpe: "bicicleta", txt: "Manda para o outro lado, de bicicleta, um levantamento ruim.", em: ["futmesa", "altinha"], clip: "al_bicicleta", uso: "ataque", tras: 1, roles: ATACA },
  { id: "p_shark", nome: "Shark", golpe: "shark", txt: "Ataca com o pé o levantamento baixo demais para cortar.", em: ["futvolei", "altinha"], clip: "ft_shark", uso: "ataque", roles: ATACA },
  { id: "p_aguia", nome: "Voo da águia", golpe: "aguia", txt: "Ataca com o pé, virado no ar, o levantamento baixo demais para cortar.", em: ["futvolei", "altinha"], clip: "ft_aguia", uso: "ataque", roles: ATACA },
];
export const ESP = Object.fromEntries([...ESPECIALIDADES, ...GOLPES, ...PRAIA].map((e) => [e.id, e]));
