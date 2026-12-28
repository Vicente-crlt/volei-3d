<p align="center"><img src="docs/imagens/logo.png" width="180" alt="Logo do Vôlei 3D: jogador atacando uma bola"></p>

<h1 align="center">Vôlei 3D</h1>

Jogo de vôlei em 3D, gratuito e de código aberto, para Windows, Android e Android TV. A versão de PlayStation 2 ainda está em testes. Tem quadra, praia, copa, liga e duas carreiras: a de atleta, da peneira da escola até a seleção, e a de técnico.

## Apoie o projeto

<!-- APOIO -->
Criado por **Vicente/Croma**. O jogo é gratuito. Se quiser apoiar, aceito qualquer valor por Pix:

<img src="docs/imagens/pix.svg" width="220" alt="QR Code do Pix para apoiar o projeto">

Pix copia e cola:

```text
00020126580014br.gov.bcb.pix0136bf9e9538-f240-4382-8a2f-f9b2dd6e2a935204000053039865802BR5925Vicente Davi Chagas Perei6006Iguatu62070503***6304D322
```
<!-- /APOIO -->

## Como ele é

### PC

| Quadra | Futmesa | Menu |
| --- | --- | --- |
| ![Partida na quadra no PC](docs/imagens/pc_quadra.jpg) | ![Futmesa no PC](docs/imagens/pc_mesa.jpg) | ![Menu no PC](docs/imagens/pc_menu.jpg) |

### Celular

| Quadra | Praia | Futmesa |
| --- | --- | --- |
| ![Partida na quadra no celular](docs/imagens/cel_quadra.jpg) | ![Praia no celular](docs/imagens/cel_areia.jpg) | ![Futmesa no celular](docs/imagens/cel_mesa.jpg) |

### PlayStation 2 (em testes)

| Quadra | Praia | Futmesa |
| --- | --- | --- |
| ![Partida na quadra no PS2](docs/imagens/ps2_quadra.jpg) | ![Praia no PS2](docs/imagens/ps2_areia.jpg) | ![Futmesa no PS2](docs/imagens/ps2_futmesa.jpg) |

| Menu | Carreira | Contrato |
| --- | --- | --- |
| ![Menu no PS2](docs/imagens/ps2_menu.jpg) | ![Central da carreira no PS2](docs/imagens/ps2_carreira.jpg) | ![Assinatura de contrato no PS2](docs/imagens/ps2_contrato.jpg) |

## Baixar

Os arquivos prontos ficam em **Releases**, na página do projeto:

- **Windows:** `Volei-3D.exe`. Abra e jogue, sem instalar. O Windows pode avisar que não conhece o programa, porque ele não tem certificado pago.
- **Android:** `Volei-3D.apk`, do Android 7 em diante. É preciso permitir a instalação de fora da loja.
- **Android TV:** `Volei-3D-TV.apk`, para TVs e aparelhos com Android 7 em diante. Copie por pendrive ou por um aplicativo de envio de arquivos e permita a instalação de fora da loja. Joga com o controle remoto ou com controles sem fio.
- **PS2:** ainda em testes, sem arquivo para baixar por enquanto.

## O que tem no jogo

| | PC | Android | PS2 |
| --- | --- | --- | --- |
| Quadra 6 contra 6, com rodízio, líbero e formações | Sim | Sim | Sim |
| Praia: dupla, altinha, ataque e defesa, futevôlei, futmesa e voleimesa | Sim | Sim | Sim |
| Carreira de atleta: escola, base, profissional e seleção | Sim | Sim | Sim |
| Redes sociais, jornal, entrevistas e assinatura de contrato em cena | Sim | Sim | Sim |
| Carreira de técnico | Sim | Sim | Não |
| Copa e liga | Sim | Sim | Não |
| Juízes, cartões e desafio de vídeo | Sim | Sim | Não |
| Tempo técnico, trocas, estratégia e lesões | Sim | Sim | Não |
| Tutorial, gráficos avançados e comemorações | Sim | Sim | Não |
| Jogar com mais gente | Sim | Sim | Não |

### Na TV

O controle remoto joga sozinho: as setas andam e miram, o OK faz o que a jogada pede (saca, recebe, levanta, ataca, bloqueia ou pede a bola) e Voltar pausa. Com um controle sem fio, cada golpe tem o seu botão.

### Jogar com mais gente

- **No mesmo aparelho:** até 6 pessoas, com teclado e controles, no mesmo time ou uma contra a outra.
- **Pela mesma rede Wi-Fi ou por cabo:** até 12 pessoas, 6 por time. PC joga com celular.
- **Por Bluetooth:** entre celulares e computadores com Windows que tenham Bluetooth.
- **De longe:** quem está no PC cria um servidor, e os amigos entram com o IP e a porta. O jogo pede ao roteador para liberar a porta só se você permitir. A conversa entre os aparelhos não é criptografada: não use no servidor uma senha que você usa em outro lugar.

Um servidor oficial, para jogar sem ninguém precisar criar o seu, talvez venha no futuro. Antes preciso ver se tenho condições de manter um.

## Controles principais

| Ação | Teclado | Controle | PS2 | Celular |
| --- | --- | --- | --- | --- |
| Andar | WASD | Alavanca esquerda | Alavanca esquerda | Direcional |
| Mirar | Mouse | Alavanca direita | Alavanca direita | Arrastar na tela |

O resto, com os botões que dá para trocar, está em **Controles**, dentro do jogo. No celular são dois botões principais, e o desenho deles muda conforme a jogada. O **Tutorial** ensina cada golpe com três bolas.

## Rodar no computador sem o EXE

Precisa de Python 3 e de um navegador:

```bash
python -I jogo/tools/serve.py 8770
```

Depois abra `http://127.0.0.1:8770/jogo.html`.

## Compilar

O GitHub compila todos sozinho a cada mudança (pasta [`.github/workflows`](.github/workflows)). Uma etiqueta como `v1.0.0` cria a página de download com o EXE, os dois APKs e a ISO.

No seu computador:

| Versão | Precisa de | Comandos |
| --- | --- | --- |
| Windows | Node 26 | `cd exe`, `npm ci`, `npm run exe` |
| Android | JDK 17, Gradle 8.11 e Android SDK 35 | `cd apk`, `gradle assembleRelease` |
| PS2 | Node 26, Python 3 e bash | `cd ps2`, `npm ci`, `bash tools/iso.sh` |

Sem uma chave sua, o APK sai com uma chave de teste, que muda a cada compilação: o Android só aceita a versão nova depois de remover a antiga. Para evitar isso, guarde nos segredos do repositório `CHAVE_BASE64` (o arquivo da chave em base64) e `CHAVE_SENHA`. O nome da chave é achado sozinho.

### Abrir no PS2

Esta versão ainda está em testes e pode ter falhas. Por enquanto, só dá para usar compilando a ISO.

O console precisa estar preparado para jogos feitos por fãs. Com o Open PS2 Loader, copie a ISO para a pasta `CD` do pendrive e as pastas de `ps2/opl` para a raiz. No emulador PCSX2, abra a ISO. O jogo não traz BIOS: use a do seu próprio console.

## Pastas

- [`jogo`](jogo): o jogo, em JavaScript com three.js. É o mesmo código no PC e no Android.
- [`exe`](exe), [`apk`](apk) e [`ps2`](ps2): o que cada aparelho precisa.
- [`apoio`](apoio): créditos e Pix assinados.
- [`docs`](docs): documentação da [carreira](docs/CARREIRA.md) e do [PS2](docs/PS2.md).

Cada pasta tem um `LEIA.md` explicando o que há nela. As que têm `LEIA_CRIADOR.trancado` guardam anotações do criador, abertas só com a senha.

## Ajudar

Mudanças são bem-vindas. Antes de mandar, rode as conferências da parte que você mexeu, como `node jogo/tools/check_career.mjs`. Nomes de times, atletas e marcas são inventados, e devem continuar assim.

## Licença

[Apache 2.0](LICENSE). Você pode usar, mudar e distribuir, até vender, desde que mantenha os créditos do [NOTICE](NOTICE) e avise o que mudou. Partes de outros autores estão em [licencas](licencas).

Tudo pode ser mudado sem chave nem senha, menos os créditos do criador e o Pix. Esses dois são assinados: só mudam no terminal, com `node apoio/assina.mjs` e a senha do criador. Se alguém mexer neles por fora, o jogo e a conferência automática acusam. [O mesmo aviso em outros idiomas](docs/AVISO.md).
