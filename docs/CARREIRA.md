# Modo carreira: o que existe e o que foi decidido

## Fase 1: base técnica

| Parte | Onde |
|---|---|
| Atributos no motor (`sk`, `dif`, `media`, `salto`) e súmula por atleta (`p.box`) | `src/match.js` |
| Atributos, pesos do geral e geração de atletas | `src/career/attributes.js` |
| Forma dos dados de um time, geração de time e uniforme reserva | `src/career/teams.js` |
| Nota de 0 a 10 | `src/career/stats.js` |
| Sorteio com semente | `src/career/rng.js` |
| Estado da carreira e validação | `src/career/state.js` |
| Três saves, cópia anterior, migração, exportar e importar | `src/career/save.js` |
| IndexedDB do navegador | `src/ui/storage.js` |
| Altura da rede por categoria | `data/categorias.js` |
| Times do jogo rápido | `data/times_rapido.js` |

### Testes

- `node tools/check_career.mjs`: sorteio, save, validação, súmula. Com `sumula` no fim, mostra uma súmula.
- `bash tools/base/gerar.sh tools/base/agora; diff -r tools/base/saida tools/base/agora`: o jogo rápido continua igual ao de antes da carreira (não pode aparecer diferença).
- `node tools/calibra.mjs 50 60,50 80,70`: chance de vitória por diferença de geral.
- `node tools/sim_golpe.mjs`: o que cada atributo muda num golpe isolado, no computador e no controlado.
- `node tools/sim_folego.mjs 50 80 3`: fôlego ao fim de cada set e moral média (resistência, liderança do time A, sets para vencer).
- `ATR=lideranca node tools/calibra.mjs 60 90,30`: times iguais em que só esse atributo muda.
- `node tools/sim_attrs.mjs atributo ataque outside 80 4 player`: súmula de um atleta com o atributo nesse valor. Modos: `ia`, `player`.

### Decisões

- Atributo vira a escala do motor por uma reta em `escala()`. A inclinação foi ajustada medindo partidas, para 10 pontos de geral valerem de 70% a 85% de vitórias.
- O atleta controlado sente o atributo inteiro; nos do computador a diferença é menor (`ESCALA_PC`, `TEC`, `FORCA`). Sem isso, ou o atributo não aparecia na mão do jogador, ou 10 pontos de geral decidiam o jogo sozinhos.
- Mais potência e técnica põem mais efeito na bola: ela passa a rede na mesma altura e cai mais rápido. Só aumentar a força não funcionava, porque a rede limita a velocidade.
- Levantamento preciso dá um ataque melhor a quem bate; impreciso, pior.
- Sem atributos o motor usa a habilidade do time e não sorteia nenhum número a mais: por isso a saída é idêntica à antiga.
- Recepção vale no primeiro toque depois do saque; Defesa vale nos outros.
- No atleta controlado o atributo muda a tolerância do tempo, a força e a dispersão. Tempo certo continua pesando mais.
- Impulsão sobe ou desce o salto inteiro (corpo e ponto de contato juntos), até cerca de 10 cm, para a mão não sair da bola.
- Frieza só age na reta final de set equilibrado (a 2 pontos do fim, diferença de até 2).
- Leitura do time é a média de quem está em quadra; no bloqueio, de quem está na rede.
- **Resistência**: cada atleta tem fôlego de 0 a 1, gasto com corrida, salto e queda. Volta um pouco entre os pontos, mais no banco e entre os sets. Sem fôlego, perde até 26 pontos em potência, impulsão e velocidade e até 12 no resto.
- **Liderança**: vale a do capitão em quadra (o mais líder, fora o líbero, ou `capitao` nos dados do time). A moral sobe e desce a cada ponto e vale até 15 pontos de atributo para o time todo; um bom líder faz subir mais e cair menos.
- A partida aceita `energia` por atleta e `moral` por time no início, para as próximas fases.
- Saques difíceis pedem atributo: flutuante 35, flutuante saltando 48, viagem 60. No jogo rápido todos continuam liberados.
- Erro do adversário não conta como ponto de atleta. Bloqueio conta como ponto de quem bloqueou e erro de quem atacou.
- Medido em cerca de 9.500 pontos, já com cansaço e moral: 10 pontos de geral a mais vencem melhor de 5 em 89% (60 x 50), 85% (80 x 70) e 73% (45 x 35), cerca de 83% juntando tudo. Margem de uns 5 pontos em cada faixa.
- Só Liderança 90 contra 30 vence cerca de 61%. Só Resistência 90 contra 30, no fim de partida longa, cerca de 88% (medido antes do último ajuste da escala).
- Nota começa em 6. Levantador ganha por assistência e líbero por passe e defesa.
- Altura em centímetros vira a escala do modelo: 1,90 m = 1,00.
- Uniformes parecidos: o visitante usa o reserva. Se o time não tem reserva, o jogo monta um.
- Rede por categoria em `data/categorias.js`: escola até 14 anos 2,24 m, escola de 15 a 17 anos 2,35 m, base em diante 2,43 m.
- Para experimentar a partida da escola: `jogo.html?escola` (14 anos) ou `jogo.html?escola=16`.
- O save guarda o estado do sorteio. Se o save atual estiver corrompido, abre a cópia anterior e avisa.

## Fase 2: peneira, criação do atleta, escolas e uniforme

Como abrir: `/jogo.html`, item Carreira. Conferir as regras: `node tools/check_career.mjs`.

- A carreira abre com a história da peneira (`src/career/data/story/peneira.js`): 4 cenas, ficha do atleta, 4 cenas, coletivo de 12 pontos, 4 cenas, escolha da escola, uniforme, 2 cenas e a central.
- `src/career/story.js` guarda condições, textos, efeitos e o verificador das cenas. `src/career/start.js` cuida da ficha, dos times, das escolas e do uniforme. `src/ui/palco.js` desenha as cenas e a prévia, `src/ui/carreira.js` monta as telas.
- Antes de entregar a ficha nada é salvo, porque ainda não existe atleta. Depois, salva a cada resposta, jogo e uniforme.
- Sair no meio de um jogo recomeça aquele jogo do zero. O aviso aparece na pausa.
- A nota da peneira define quem convida. Sem convite, dá para insistir e começar com menos confiança do técnico (35 em vez de 50).
- Perder a peneira não trava: duas escolas sempre convidam.
- Quem toca menos de duas vezes na bola fica com nota máxima 5.
- Atleta de 14 anos: 1,55 m a 2,00 m, geral de 35 a 45.
- Até a fase 3, a central só oferece amistosos contra a escola rival, onde joga o Vítor.
- As cenas usam o modelo médio do atleta no PC e o leve no celular.
- Líbero controlado pela pessoa não ataca nem bloqueia. No celular, os botões Ataque e Saque somem.
- Corrigido no motor: travamento quando o levantador e os colegas estavam ocupados na hora de escolher o segundo toque.
- Os elencos de todas as escolas são criados uma vez, ao entrar na escola, e ficam no save (`c.times`, versão 2). `trocasDaTemporada` muda no máximo um atleta por time na virada; a fase 3 deve chamá-la ao fim de cada temporada.
- Nomes digitados perdem símbolos de código (`< > & { }` e aspas duplas).

## Fase 3: primeira temporada escolar

Conferir: `node tools/check_career.mjs` e `node tools/sim_career.mjs 8 0 misto` (carreiras de 4 anos sem tela; perfis `misto`, `bom`, `preguica`).

- `season.js` monta o ano e anda dia a dia; `calendar.js` cuida das datas; `competitions.js` de tabela e chave; `quicksim.js` dos jogos que ninguém joga; `evolve.js` da altura, dos pontos e do treino. Telas em `src/ui/temporada.js`. História em `data/story/ano1.js`.
- O ano tem 40 semanas, a partir da primeira segunda de fevereiro. Liga (8 times, 7 rodadas), Copa de Inverno (mata-mata), férias, Jogos Escolares: municipal (2 grupos de 4 por região), regional, estadual (final em melhor de 3) e nacional (4 times). São 32 escolas em 4 regiões e 2 estados.
- A fila `c.ano.fila` guarda o que precisa de decisão: semana, cena, jogo, prova, aniversário, fim de competição, fim do ano. `avanca` anda até ter algo nela.
- Simulação rápida: chance por ponto com K = 0,0158 por ponto de diferença. Medido em 27 mil pontos no motor, diferenças de 4, 8, 12, 16 e 19: a chance em melhor de 3 fica a até 4 pontos percentuais.
- Partida de 1 set: vencer por 3 ou mais conta 2 x 0; por 2, conta 2 x 1.
- Reserva: os dois primeiros sets são simulados sem ele; se der 1 x 1, joga o decisivo até 15. Quem fica de recuperação perde 2 jogos.
- Sair no meio da partida não conta nada: o jogo recomeça do zero, com o mesmo adversário.
- Altura (pedido do dono do jogo): de 1,55 m a 1,85 m aos 14; limite de 1,92, 1,98, 2,03 e 2,12 m dos 15 aos 18. 10 pontos na criação e a cada aniversário, para atributos (1 ponto; 2 acima de 65; 3 acima de 80) ou altura (1 por cm, até 8 cm por ano).
- Efeito da altura, a cada 10 cm da média da idade: bloqueio +4, ataque +3, saque +1,5, velocidade -4, defesa -3, recepção -2, resistência -1,5. Baixo recebe o contrário.
- Na virada do ano todos evoluem 2 pontos; Vítor evolui 4 e Dudu 3. Cada time troca no máximo um atleta.
- A escola dura 3 anos (pedido do dono do jogo). No fim do terceiro há despedida e escolha do futuro (marcas `futuro_cais`, `futuro_serra`, `futuro_bolsa`), que a fase 5 deve usar. A carreira para no resumo até lá.
- História por ano: `ano1.js` (Primeiro saque), `ano2.js` (O ano do meio), `ano3.js` (A última rede). Escolhas de um ano voltam nos seguintes por `marca`. Eventos com Caíque só no primeiro ano (`temporadaMax`).
- Caíque é o central do time no primeiro ano; quando se forma, Ravi entra na vaga (a única troca daquele ano). No segundo ano a história define o capitão (`capitao_eu` ou `capitao_dudu`), que vale na moral da partida.
- Botão de pedir a bola (tecla E, botão Pedir): só no modo de um jogador. O levantador do time obedece; com passe ruim a bola pedida vira a de segurança.

## Fase 4: treino e evolução

Conferir: `node tools/check_career.mjs` (44 verificações), `node tools/sim_treino.mjs 4` (os sete treinos com um dedo automático) e `node tools/mede_esp.mjs 14 0 1` (efeito de cada especialidade).

- `src/treino.js` são os sete treinos, feitos em cima do motor da partida; `career/training.js` cuida da nota e do ganho. Nota: A com 78% ou mais, B com 58%, C com 36%, D abaixo.
- Por semana: um treino técnico (o do foco escolhido) e um físico. A nota muda o quanto o bloco rende: A +60%, B +30%, C +5%, D -5%. Sem jogar, vale a média das três últimas notas, nunca menos que o normal.
- Repetir o mesmo treino técnico por semanas rende cada vez menos (até 75%); trocar o foco recupera. O físico não perde, porque só há um.
- Selos: A vale 2 e B vale 1; com 8, a pessoa ganha 1 ponto para distribuir.
- Líbero não treina saque, ataque nem bloqueio em quadra.
- 17 especialidades em `data/specialties.js`, de 4 a 6 pontos, com atributo mínimo. O efeito fica em `match.js` (`tem(p, "id")`); sem especialidade a partida é idêntica à de antes. No jogo simulado cada uma soma 0,8 de geral ao atleta.
- Lesões em `injuries.js`: risco sobe com pouca energia e bloco físico; nada no primeiro mês. De 7 a 95 dias. Blocos de treino viram fisioterapia (até 2 dias por semana). Nas de 10 dias ou mais, perto do fim, a pessoa escolhe: esperar ou voltar já (28 dias com físico -7 e risco triplo).
- Lesão termina na virada do ano.
- Saque: S (ou o círculo para trás) recua até 15 m do centro; W volta até a linha. De mais longe a bola demora um pouco mais. Vale também no jogo rápido.
- Save versão 4: `esp`, `lesao` e `treino`. Saves antigos abrem com tudo vazio.

## Fase 5: categoria de base

- Depois do terceiro ano da escola abre a janela de clubes: a proposta escolhida na despedida, convites e peneiras. Sempre há ao menos um clube aberto.
- São 3 anos (sub-19, sub-19 e sub-21) em 16 clubes inventados, 8 por estado, com contrato de formação de 1 ano. No fim de cada ano dá para renovar ou trocar de clube.
- O sub-17 entra só como peneira no terceiro ano da escola, no mesmo sábado das quartas da Copa de Inverno: o jogador escolhe uma das duas.
- Partidas em melhor de 5 e rede a 2,43 m. Na tabela, 3 x 0 e 3 x 1 valem 3 pontos; 3 x 2 vale 2 e 1. As partidas curtas são convertidas.
- Calendário: amistoso, Estadual, Copa das Bases, Nacional e Taça de Prata para quem não passa do grupo.
- Vítor joga no Cais, Dudu no Serra Azul (menos se ficou na padaria) e Bento é seu colega, que muda de clube junto com você.
- Elencos fixos no ano e no máximo uma troca por time na virada, como na escola.
- Ajuda de custo a cada 4 semanas, gasta em passagem, massagista, nutricionista e tênis. Reprovar na prova tira de 1 jogo.
- Para começar jogando na base, o geral pode ficar até 2 abaixo do concorrente (na escola eram 6).
- Subir para o adulto antes da hora fica para a fase 6. A carreira para no fim do sub-21.
- Saves da versão 4 são convertidos para a 5 ao abrir.

## Jogar com o pé (vale também no jogo rápido)

- `dig_foot`: defesa correndo, com o peito do pé, caindo sentado. `set_foot`: levantamento de chapa, com a parte de dentro do pé. Referências vistas só em vídeo.
- O jogo escolhe sozinho, na mesma tecla de recepção ou de levantamento, só quando a manchete e o peixinho não chegam. Tem mais erro que a manchete e a defesa gasta fôlego de queda.
- `node tools/sim_pe.mjs 1 900`: quanto o pé é usado e se o time continua a jogada.
- `node tools/sim_career.mjs 8 500 bom`: 8 carreiras de 6 anos. `BASE=1 node tools/calibra_escola.mjs 40 60,52`: simulação rápida contra o jogo de verdade na base.
- Dificuldade da base (aumentada a pedido): clubes entre 58 e 66 de geral, colegas crescem 3 por ano e adversários 6. Nas simulações de carreira, quem treina bem ganha cerca de 58% dos jogos, o mediano 50% e quem não treina 27%.

## Fase 6: profissional

- Depois do sub-21 abre a janela adulta: Séries A, B e C, com acesso e queda, e a Liga do Exterior mais tarde. Contrato tem salário, duração, multa e papel no time, e aceita contraproposta.
- No profissional o time tem banco. Quem começa na reserva pode ser chamado no meio do jogo, e cada time tem 6 trocas e 2 tempos por set.
- Patrocínio vale um ano e tem meta. Levantador e líbero têm meta de jogos no lugar de pontos.
- Reputação tem três níveis: local, nacional e mundial.

## Fase 7: seleção e Mundial

- A convocação compara a nota do atleta com a dos outros da mesma posição: pré-lista, corte e lista final. Dá para recusar.
- Países, times e uniformes são inventados. Há Liga das Seleções e Campeonato Mundial, e a seleção tem chance de título perto de 6% nas simulações.

## Partida: botão cedo, insistência, olhar e rodízio (vale também no jogo rápido)

- O botão vale se apertado até meio segundo antes da hora. Mais cedo que isso não fica guardado nem atrapalha: é só apertar de novo. Se a pessoa não joga a bola, um colega tenta. A exceção é o ataque: Espaço vale desde que o levantamento sai (1,5 s). Na praia, onde a bola voa mais, R e L valem 1,2 s.
- Iniciante: o jogo só leva a pessoa até a bola. Sacar, receber, levantar, atacar e bloquear saem só com o botão, em todos os jogos (`node tools/check_iniciante.mjs`). Na tela de toque, o ataque mira sozinho no melhor ponto (`node tools/mede_mira.mjs`). Na bola rápida do central, Espaço na hora da corrida.
- Os jogadores correm atrás de qualquer bola que ainda dê para salvar. Salvar no limite sai mais torto.
- O mouse (ou o dedo) gira a visão a volta toda, sem tecla.
- Quando o time recupera o saque, todos trotam para a posição seguinte, inclusive o sacador, e só depois sai o apito.
- Formações novas: 6x6, 3x3 e 4x2 simples (arma o levantador da rede). No 6x6 e no 3x3 ninguém troca de lugar: quem cai na posição 3 joga de central (no 6x6, levanta). Nas outras, espera o saque ali e depois troca.
- Na carreira, a formação de cada time depende do nível e da fase e não muda durante o ano. Time de escola usa as básicas.

## Pedir a bola e liberar ataques

- Bola de ponta só do lado em que a pessoa está: entrada na entrada, saída na saída. No fundo, direita só na direita e pipe só no meio ou na esquerda. Se ela muda de lado depois de pedir, vale a bola igual do lado novo.
- O botão de pedir junta as bolas da função com as do lugar no rodízio. O primeiro toque repete o último pedido, o próximo troca.
- Central: cabeça, cabeça chutada, cabeça de costas, china e china na frente. Posição 4: alta e chutada. Posição 2: de costas e chutada de costas.
- Na carreira, alta e de costas já vêm liberadas, e o central também tem a cabeça. As outras custam pontos de crescimento, na aba Atleta. No jogo rápido está tudo liberado.
- Save versão 7: quem já passou do primeiro ano recebe as bolas que a posição usava.

## Outra posição

- O técnico pode pedir outra posição: cerca de 8% dos jogos no clube ou escola e 35% na seleção. Dá para recusar. Vale só para aquele jogo.
- Aceitar garante a vaga de titular e soma 2 de confiança; recusar tira 1 (na seleção não muda).
- `node tools/check_botao.mjs`: botão cedo. `node tools/mede_form.mjs 26 5x1,6x6`: pontos de uma formação contra outra.

## Fase 8: fim da carreira

- Regras em `legacy.js`, telas em `src/ui/legado.js`, história em `data/story/legado.js` (arco 8, dos 33 anos em diante).
- Corpo: de 30 a 37 anos Leitura, Frieza e Liderança sobem 1 por ano. O físico cai 1 por ano aos 32, 2 aos 34 e 3 aos 37. Quem comprou o preparador perde 1 a menos em Velocidade e Resistência. O risco de lesão sobe 6% por ano depois dos 30.
- Novas gerações: atletas param a partir dos 36 (no máximo um por time ao ano); Vítor, Bento e Túlio aos 38. O Juca chega quando a pessoa tem 33, joga na mesma posição e muda de clube junto.
- Prêmios do ano: média de notas com bônus pela força da liga. Melhor do mundo, atleta do ano, revelação (até 21 anos) e melhor de cada posição.
- Parar: no fim de qualquer ano como profissional. Dos 33 em diante dá para anunciar o último ano e voltar atrás. Aos 40 é obrigatório.
- Legado: soma de taças, prêmios, jogos, pontos e reputação. O hall tem 14 nomes fixos por carreira, o Vítor e a pessoa.
- Anos antigos guardam só os números. Uma carreira de 26 anos ocupa uns 620 KB.
- Conferir: `node tools/check_legado.mjs` joga carreiras dos 14 anos até parar.

## Fim de semana na praia (vale também no menu, em "Jogos na praia")

- Regras do jogo em `src/lazer.js`, telas em `src/ui/lazer.js`, golpes em `src/career/data/lazer.js`, areia e mesa em `src/areia.js`, efeito na carreira em `src/career/weekend.js`.
- Carreira: todo sábado ou domingo sem jogo abre "Fim de semana livre". Jogar dá 4 de energia, 2 a 6 de moral e aproxima o amigo. Ficar em casa ou sair no meio dá 3 de energia.
- Aprender: a pessoa escolhe um golpe para praticar. Cada ida soma até 45 de 100, conforme o desempenho; abaixo de 2,5 não soma. Golpe aprendido entra sozinho na partida, quando a bola pede. Só se aprende na praia, não com pontos. Líbero não aprende golpe de ataque.
- Cada jogo ensina o que combina com ele: areia e vôlei de mesa treinam especialidades da quadra (até 25 por ida), futevôlei, futmesa e altinha ensinam os golpes de pé, peito, ombro e cabeça.
- Na tela, durante o lance, os avisos são dois: a bola pedida ("Pediu: cortada") e, embaixo, o botão da hora. O tipo de saque aparece antes de sacar e o motivo do ponto, depois.
- Vôlei de areia: comandos, saques, ataques e defesas da quadra, com dois de cada lado. O bloqueio só sai perto da rede e conta como o primeiro dos três toques. O ataque só sai com Espaço.
- Futevôlei: recebe e levanta conforme a situação; o E escolhe o ataque. Bloqueio de shark, bicicleta ou voo da águia.
- Futmesa e vôlei de mesa: a bola quica na mesa deles. Espaço no segundo toque ataca de segunda. No vôlei de mesa os golpes do futmesa só saem quando nenhum golpe de mão alcança a bola.
- Bola que quica e volta (jogos de mesa): segurar S ao bater puxa a bola; ela quica na mesa deles e volta, e quem defende dá a volta na mesa correndo. Os adversários também usam. Medido: pegam perto de 85% e devolvem perto da metade. Se quicar dos dois lados, o ponto é de quem bateu.
- Bola deles que não bateu na mesa: sem apertar ela passa e o ponto é seu; apertando, você tenta jogar, com mais chance de errar. Vale também para bola fora no futevôlei e na areia.
- Conferir a mesa: `node tools/check_mesa.mjs` e `node tools/mede_volta.mjs futmesa`.
- Força: no futevôlei, no futmesa e no vôlei de mesa o tempo segurando Espaço decide (toque rápido larga, segurar bate forte). Virar o mouse no meio do golpe engana o lado. Na areia vale o da quadra: segundo Espaço no golpe bate forte; olhando para baixo, larga.
- Voleio, shark, voo da águia e a pancada no vôlei de mesa são exagerados de propósito (perto de 45 km/h). Medido entre times iguais: a defesa toca em 49% no futmesa, 55% no futevôlei e 36% no vôlei de mesa (`node tools/mede_forca.mjs futmesa`).
- Altinha: roda aberta (3,1 m), todos atacam e se jogam em qualquer bola. R segura no simples, L faz um golpe bonito, Espaço ataca, e segurar solta a pancada; o jogo escolhe o golpe. As teclas de cada golpe continuam na tela. Segurar uma pancada vale 20 pontos.
- P sempre mergulha (nos jogos de pé, salva com o pé). Com a bola em cima, defende como der. Bloqueio: Espaço sempre salta; atrasado, só não pega a bola. `node tools/check_teclas.mjs`.
- Futevôlei: rivais reforçados (0,05 + metade do nível) e que aprendem o golpe repetido. Uma pessoa que mira bem vence cerca de metade no médio (`node tools/mede_dific.mjs futvolei 0.55 0.325 6 aguia`).
- Mesa: dá para passar para o outro lado pelos lados dela, a qualquer hora; antes do saque a pessoa volta sozinha (`node tools/check_volta.mjs`). Os outros contornam a mesa, e quem não vai na bola sai do caminho de quem vai, colega ou rival, em todos os jogos com rede ou mesa (`node tools/mede_caminho.mjs futmesa`).
- Altinha, Espaço: depois do aperto o jogo ajeita a passada. Apertou em cima da hora, vira chute forte do chão. Medido em `node tools/mede_ataque_roda.mjs`.
- Conferência da carreira em partes: `PARTE=0/4 node tools/check_career.mjs`, até 3/4.
- Todos correm atrás de qualquer bola e salvam com o pé.
- Save versão 9: guarda o progresso, os jogos e a escolha de camisa.
- Ver sem jogar: `jogo.html?praia=areia` (ou futvolei, voleimesa, futmesa, altinha).
- Conferir: `node tools/check_lazer.mjs 3 areia`, `node tools/sim_lazer.mjs 4 1 areia` e `node tools/check_fds.mjs`.
- Não confirmado em regra oficial: bloqueio proibido na mesa e pontuação do futmesa.

## Fase 9: acabamento (vale também no jogo rápido e na praia)
- Equilíbrio medido em 99 carreiras de 20 temporadas, três perfis (`node tools/sim_mundo.mjs 99 20`, cerca de 20 minutos; `sim_mundo.mjs 9 10` é a versão curta): nenhum erro, profissional aos 20 em média, média de cada série variando no máximo 0,3 ponto. Quem treina bem chega à seleção aos 23; no perfil misto, 20 de 33 chegam; sem treinar, 1 de 33. Nada precisou mudar nas regras.
- Diferença de 10 pontos de geral: 83% em melhor de 5 (`node tools/calibra.mjs 45 60,50`).
- Sons em `src/sons.js`, todos feitos na hora. Torcida só durante a partida: silêncio nos menus, na pausa e com a aba escondida. Cresce com o público do ginásio e no fim do set; ponto do adversário só tem murmúrio.
- Na praia, o fundo é o mar e a bola cai na areia com som abafado. Cortada forte tem som próprio.
- Telas da carreira: toque nos botões, vitória, derrota, prova, classificação e título. Obedecem ao volume de Efeitos.
- Transições: 0,2 s ao trocar de tela na carreira e 0,4 s ao entrar e sair da quadra. Desligadas para quem pede menos movimento no aparelho.
- Celular, altinha: cinco golpes por vez, trocando a cada bola, longe do direcional. O computador continua com todos.
- O teste da carreira agora confere também as opções e as dicas das cenas.

## Pequeno gigante (passiva)
- Vale sozinha, sem gastar pontos, para quem tem pelo menos 6 cm a menos que a média da idade: até 1,68 m com 14 anos, 1,73 com 15, 1,77 com 16, 1,80 com 17 e 1,82 de 18 em diante. Crescer além disso tira a passiva.
- Evolui em cinco níveis pela Impulsão treinada: nível 1 no começo, 2 com 45, 3 com 55, 4 com 65 e 5 com 75. Cada nível dá 35, 50, 65, 82 e 100% do salto cheio. Se a Impulsão cair com a idade ou lesão longa, o nível cai junto.
- Salto cheio: de 13 a 42 cm a mais no ataque e no bloqueio, quanto mais baixo, maior, mais até 14 pontos de Impulsão. É forte de propósito: no nível 5, um atleta de 1,65 m bate na altura de um de 1,98 m (medido: 2,83 e 2,84 m).
- Ao subir de nível aparece um aviso na central.
- Com ela, a Impulsão puxa Ataque e Bloqueio: 1 ponto a cada 12 de Impulsão acima de 45, no máximo 4. O resto vem do treino.
- Os outros atletas baixos também têm o salto, pela altura e pela rede da categoria, menos no jogo rápido, que não usa atributos. Nos jogos na praia não vale.
- Regra em `src/career/attributes.js` (gigante) e `src/career/evolve.js` (passiva, puxa). Medir: `node tools/mede_gigante.mjs 20`.

## Ataque, Potência e Saque ligados
- A partir de 40 de Ataque treinado, a Potência ganha 1 ponto a cada 6 de Ataque (até 8) e o Saque 1 a cada 8 (até 6). Vale para o atleta da pessoa e aparece ao lado do atributo na hora de distribuir pontos.
- Regra em `src/career/evolve.js` (ligados, bonus).

## Bloqueio que pontua
- Antes o bloqueio encostava em uns 80 ataques por set, mas quem atacou salvava quase tudo: 0,5 ponto por set. Agora parte das bolas desce seca, reta e rápida, sem tempo de cobertura: perto de 4 pontos por set, somando os dois times.
- A chance sobe com o Bloqueio de quem saltou, com estar bem na frente da bola e com a especialidade de mãos firmes. Cai pela metade contra quem sabe explorar o bloqueio.
- Vale também no jogo rápido. Não vale nos jogos de praia, que têm regra própria. Medir: `node tools/mede_bloqueio.mjs 40 65` (segundos, nível, e `player` para simular uma pessoa).

## Passe quebrado e ataque fora de alcance (vale também no jogo rápido e no PS2)
- Passe quebrado (cai a mais de 2,6 m do ponto do levantador ou vem baixo): R também levanta, além do L. No PS2 é o quadrado, além do círculo. Conferência: `node tools/check_r.mjs`.
- Apertou o ataque e não chega na bola: larga a passada e só passa, de toque ou manchete. A máquina faz igual quando não dá para atacar. A bola vai longe de todo mundo, em quem recebe pior ou em cima do levantador, e o passe deles sai pior (`quebra` em `match.js`). Bola rápida (de meio e china) continua valendo mesmo apertada em cima da hora. Conferência: `node tools/check_passa.mjs longe|longe_ini|perto|maquina`.

## Força do ataque (vale também no jogo rápido e no PS2)
- A bola de ataque precisa passar por cima da rede; com pouco efeito o jogo a freava. A queda subiu de 13 para 24 (pessoa) e 18 (máquina), e atributo abaixo do ponto neutro tira só metade da força de quem joga. Medido: Ataque 43 e Potência 48 passaram de 43 para 66 km/h; jogo rápido de 55 para 77; nível 95 de 88 para 111. Medir: `node tools/mede_ataque.mjs`.

## Jogos da escola fora do campeonato (save versão 10)
- `school.js`: 5 jogos-treino (quinta-feira; sempre titular, cansa metade, não entra nos números do ano), 3 amistosos além do amistoso da semana 2, e o interclasse uma vez por ano (semanas 15 e 16: 3 jogos no grupo de 4 turmas; as duas primeiras fazem a final). Dudu joga na turma da pessoa; os outros colegas do time ficam espalhados pelas turmas adversárias.
- Save antigo ganha só o que ainda cabe no ano: se o interclasse já passou, ele vai para a semana 24; depois disso, só no ano seguinte. Conferência: `node tools/check_escola.mjs`.

## Caixinha: atacar de primeira
- Bola de graça (o outro time devolveu sem atacar; não vale em saque nem ataque): o botão de ataque salta e bate no primeiro toque, na quadra e na areia. Do fundo, só atrás da linha dos 3. Longe demais, o jogador não salta à toa. Líbero não pode. Conferência: `node tools/check_caixinha.mjs quadra|areia`.
- A bola de graça ficou mais alta, na quadra e na areia. Espaço perto da rede só vira bloqueio se a bola passa baixa e perto.
- **Só perto da rede:** a caixinha vale quando a bola passa pela altura do ataque a até 2 m da rede (`CAIXA` em match.js, `pertoRede` em lazer.js). Os NPCs também fazem, em cerca de metade dessas bolas. Conferência: `check_cxnpc.mjs` (quadra) e `check_cxareia.mjs`.

## Minus tempo e finta
- `quick0` (central) e `pipe0` (pipe): o atacante já está no ar quando a bola sai da mão do levantador, e bate com ela subindo. Se ele não saiu na hora, o levantador troca por outra bola. PC: segure o levantamento mirando para baixo (central) ou para trás (pipe); quem ataca pede com E. PS2: L2+R2 e L1+R1; quem ataca pede com R2.
- Carreira: "Central de minus tempo" e "Pipe de minus tempo" são ataques que se aprendem com pontos.
- Finta: em toda pipe e fundo direita, um atacante da rede sobe antes fingindo a bola rápida. O bloqueador que lê mal o jogo sobe com ele; quem lê bem espera. Se a finta é da pessoa, ela aperta o ataque.
- Medir: `node tools/check_minus.mjs ia|central|fundo|levantador|finta`.

## Mira direta (controle)
- `input.alvo = [-1 a 1, -1 a 1]` é o ponto da quadra deles (para cima é o fundo). Sem ele, vale a mira por câmera do PC. No PS2 o analógico direito move esse ponto no saque e no ataque, como o mouse; fora disso ele gira a câmera.

## Forçar o saque ou o ataque
- Liga e desliga antes da jogada: F no PC, L3 no PS2, botão Forçar no celular (`input.forca`; ao desligar, chamar `soltaForca()`). Ligado, na batida: a bola sai ~12% mais rápida, com mais efeito, mas abre mais e erra mais (`FORCADO` em match.js). Os NPCs forçam cerca de 1 em cada 10, mais quem tem Potência alta. Largada não força.
- Vale na quadra e no vôlei de areia. Futevôlei e jogos de mesa já têm a força pelo tempo do botão segurado.
- Medir: `node tools/check_forca.mjs normal|forca opposite 1500 1`. Pessoa: normal 22% de ponto e 5% de erro; forçado 23% e 10%.
- **O que não foi liberado:** com o forçar ligado, a troca de saque e o pedido de bola incluem os saques e ataques ainda bloqueados (na praia, também os golpes não aprendidos). Eles saem sem ganho de velocidade e com mais erro (`FORCADO.novo` e `solta`; na praia a qualidade cai para 60%). Não conta como aprendido. Conferência: `node tools/check_novo.mjs`.

## Prancheta: formação e sugestões ao técnico
- Regras em `src/career/tactics.js`, tela `prancheta()` em `src/ui/temporada.js`. Abre no dia de jogo e na aba Time.
- A pessoa sugere formação, quem começa sacando e, no profissional, um reserva no lugar de um titular (nunca na posição dela nem com personagens da história). Uma ideia por semana; recusa tira 1 de confiança.
- A chance depende da confiança, da liderança, do jeito do técnico e de a formação combinar com o time (`encaixe`). Com confiança 80, ou 65 e liderança 65 ou braçadeira, ela decide sozinha.
- Formação nova é julgada em 3 jogos: maioria de vitórias dá +3 de confiança; senão, -2 e o técnico volta à dele (se a pessoa decide sozinha, fica).
- Guardado em `c.ano.tat` (campo opcional, saves antigos continuam valendo). Acaba com o ano ou a troca de clube. Não vale na seleção nem no interclasse.
- Em quadra: `teams[0].inicio` gira a ordem do começo de cada set. No jogo simulado, `encaixe` soma até 2,4 no geral do time, para mais ou para menos.
- Conferência: `node tools/check_tatica.mjs`.

## Simular até uma data (calendário)

- Aba Calendário: toque num dia à frente (ou num atalho: próximo jogo, 4 semanas, prova, férias, fim do ano) e em "Simular até".
- Regras em `src/career/skip.js`: `comeca`, `passo` (um passo por vez), `encerra` (resumo) e `atalhos`. A tela é `corre` e `resumo` em `src/ui/temporada.js`.
- Chega na manhã do dia escolhido: o jogo daquele dia fica para a pessoa.
- Treina com o plano da semana e troca treino por descanso com energia abaixo de 45. Perto da recuperação, põe um bloco de estudo.
- "Cenas importantes" são as que deixam marca na história; as outras são respondidas sozinhas, com a resposta que mais soma. Parar também vale para convocação e para voltar cedo da lesão.
- Peneira do sub-17 e fim do ano sempre param. Depois de resolver a parada, o caminho continua sozinho.
- Fim de semana livre é passado em casa. Pontos de aniversário ficam guardados.
- Conferir: `node tools/check_simula.mjs`.

## Ataque e defesa (praia) e simulação rápida
- Jogo `atadef` em `src/career/data/lazer.js`: roda de quatro (`roda`), com as mãos (`maos`) e em ritmo (`ritmo`): bola atacada pede defesa, passe pede levantamento, levantamento pede ataque (`fase`).
- `opRitmo` escolhe o gesto: mão da vez, outro de mão, salvamento de mão e, só se nada alcança, o repertório da altinha. Pé e corpo dão perto de 7% dos toques.
- R defende, L levanta, Espaço ataca (segurar bate forte), P mergulha. Quem deixa passar a hora do ataque ainda pode passar de manchete.
- Forçar (F, L3 no PS2, botão no celular) aqui troca as mãos pelos movimentos da altinha: R segura, L golpe bonito, Espaço ataca (`resenha`, `atalho`). Inclui os golpes ainda não aprendidos, com menos precisão.
- Pontos: defesa, levantamento e ataque em sequência valem 30 a mais; defender um ataque vale 15 a mais.
- No fim de semana ensina rolamento, peixinho, passe de veludo, levantamento de costas, reflexo de mesa e pernas de areia.
- Medir: `node tools/mede_atadef.mjs [partidas]`.
- `quicksim.js` sorteia só com inteiros e conta os toques do rali de uma vez. Os placares são os mesmos de antes; os números dos atletas têm as mesmas médias e a mesma variação. No PS2 emulado, 28 dias da carreira profissional caíram de 15,1 s para 5,1 s de conta.
- No PS2 a simulação calcula 260 ms por quadro antes de desenhar (`tools/build_car.mjs`).
