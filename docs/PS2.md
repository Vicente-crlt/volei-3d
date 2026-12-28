# Vôlei 3D no PS2
- Gerar o disco: `bash tools/iso.sh` (cria `volei_ps2.iso`). O motor e as regras vêm de `../jogo/src`; as telas da carreira são montadas em `disc/carreira.js`.
- Entrou: jogo rápido, os cinco jogos de praia e a carreira inteira (história, escolas, base, profissional, seleção, aposentadoria, treinos em quadra, banco, uniformes, fim de semana na praia). Três carreiras no cartão de memória, cada uma com cópia anterior; uma de 25 temporadas ocupa 642 KB por arquivo.
- Ficou diferente do PC: ginásio único (sem as variações por tamanho do clube), sem exportar e importar save, sem foto no espaço de save e com o escudo simplificado na camisa.
- Memória medida no emulador: de 17 a 23 MB dos 32 MB.
- Banco: SELECT durante o jogo, quando se controla o time todo. START pausa.
- OPL: copiar `opl/CD`, `opl/ART` e `opl/CFG` para a raiz do pendrive ou HD. As artes saem de `python tools/make_opl.py`; as versões grandes ficam em `opl/artes_grandes`. Depois de gerar disco novo, copiar para `opl/CD/ATHA_000.01.Volei 3D.iso`.
- Tempo por quadro no emulador (26/12/2026): quadra 20 a 28 ms (lógica 5 a 10, cena 11 a 16, placar 2), piores casos perto de 50; futevôlei 6 a 7 ms. Para 60 quadros o limite é 16,7 ms.

## Regras novas da escola no PS2
- Um ano escolar inteiro, com jogos-treino, amistosos e interclasse, dá o mesmo resultado no PS2 emulado e no PC (mesma soma de conferência, 26/12/2026). X em bola de graça bate de primeira.

## Mira e câmera
- Sacando ou atacando, o analógico direito move só a mira e ela fica onde a pessoa deixar. Toda para baixo no golpe é a largada. Fora disso, ele gira a câmera.
- A câmera não atravessa mais a rede ao olhar para trás, e o giro completo não trava. Do outro lado da mesa, ela fica por cima, vendo a mesa e a pessoa.
- Minus tempo: L2+R2 (central) e L1+R1 (pipe). Caixinha: X com a bola de graça a até 2 m da rede.
- Forçar: L3 (apertar o analógico esquerdo) liga e desliga antes da jogada. Sai mais rápido e erra mais, e deixa tentar saques e ataques ainda não liberados.
- Corrigido: na areia, um quadro lento na hora do saque travava o jogo. Conferência: `node tools/check_quadro.mjs` em `jogo`.

## Tela azul ao abrir no PS2 real (26/12/2026)
- Pela foto, a falha foi dentro de `init_screen` -> `SetGsCrt`, na primeira troca de modo de vídeo, antes de o jogo carregar, com o bit ERL ligado: sinal de ponto de parada do processador, usado pelo GSM e pelos cheats do OPL. É dedução: o PCSX2 não imita esses pontos, então a falha não foi repetida aqui.
- `tools/conserta_motor.py` gera `ps2/motor/athena_video.elf` (usado por `iso.sh`): desliga os pontos de parada antes e depois de `SetGsCrt`.
- `opl/CFG/ATHA_000.01.cfg` desliga GSM e cheats só para este jogo.
- Ao copiar para o pendrive, conferir que o arquivo ficou num pedaço só: `fsutil file queryextents`.
- Confirmado no console do usuário: com a correção do vídeo o jogo abre.

## Letras embaralhadas e menu travado no PS2 real (26/12/2026)
- Letras: depois de `Screen.setMode` o primeiro quadro ainda sai no tamanho antigo (24 bits) e escreve por cima das imagens já carregadas. `src/volei.js` gasta 3 quadros vazios antes de desenhar qualquer imagem. A espera no envio de texturas (primeira tentativa) não era a causa e foi retirada.
- Só aparece no PCSX2 com o vídeo em modo Software (`Renderer = 13`); a cópia de teste agora fica nesse modo. O modo normal esconde.
- Menu travado e, com os quadros vazios logo na abertura, tela preta: nos dois casos o jogo parava na primeira vez que precisava **dormir** até o aviso de tela (`WaitSema`/`GS_CSR`). `tools/conserta_motor.py` (parte 2) troca todas essas esperas por perguntas com limite. Teste: um terceiro argumento gera um motor em que o aviso nunca chega, e o jogo continua. Falta confirmar no console.

- Praia: sombra da mesa (também no PC) e morros que acompanham a parede do céu. Para fotografar partidas de verdade, o robô não deve mudar a posição do jogador.

## Carreira nova no PS2 (28/12/2026)
- Entraram a central, o jornal, as redes, as entrevistas, os empresários e a assinatura de contrato. Seis animações de cena vão junto (`tools/cenas.mjs`). A assinatura usa a sala da diretoria, porque aqui não há móveis próprios.
- Ficaram de fora do PS2: carreira de técnico, copa e liga, juiz e desafio, tempo e lesões, comemorações, tutorial e jogar com mais gente. As opções de amigo não aparecem na carreira.
- Conferido no emulador: abrir um save, janela de transferências, assinatura, central, jornal e uma partida da carreira do começo ao resultado.
- Para testar, não trocar funções do motor (como `Screen.flip`) por funções em JavaScript: isso estraga a memória e parece defeito do jogo.
