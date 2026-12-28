// Origem do atleta: o que muda nos atributos e nas relações
export const ORIGENS = {
  rua: { nome: "Talento da rua", frase: "Aprendeu na praça, com rede de varal. Bate forte e todo mundo gosta dele.", muda: { ataque: 7, potencia: 4, lideranca: 6, leitura: -7, recepcao: -5, bloqueio: -3 }, mostra: "Mais ataque e carisma, menos tática", rel: { amigo: 10 } },
  ex: { nome: "Filho de ex-atleta", frase: "Cresceu dentro de ginásio. Em casa, todo jogo vira conversa longa.", muda: { saque: 4, recepcao: 4, defesa: 3, levantamento: 4, ataque: 3, bloqueio: 3, frieza: -7, resistencia: -4 }, mostra: "Mais técnica, com cobrança em casa", rel: { pai: -10 } },
  outro: { nome: "Veio de outro esporte", frase: "Trocou de esporte faz seis meses. O corpo está pronto, a mão ainda não.", muda: { impulsao: 7, velocidade: 6, potencia: 5, resistencia: 7, recepcao: -5, levantamento: -6, saque: -4, defesa: -3 }, mostra: "Mais físico, menos técnica", rel: {} },
  estudioso: { nome: "Estudioso do jogo", frase: "Tem um caderno com o rodízio de times que nunca viu ao vivo.", muda: { leitura: 11, levantamento: 4, defesa: 4, frieza: 3, potencia: -6, impulsao: -5, resistencia: -4 }, mostra: "Mais leitura e tática, menos físico", rel: {} },
};
export const POSICOES = {
  setter: { nome: "Levantador", frase: "Toca em quase toda bola e decide quem ataca." }, outside: { nome: "Ponteiro", frase: "Passa, defende e ataca pela ponta. Faz de tudo." }, middle: { nome: "Central", frase: "Ataca bola rápida e comanda o bloqueio." },
  opposite: { nome: "Oposto", frase: "Recebe pouco e ataca muito. É para quem quer a bola difícil." }, libero: { nome: "Líbero", frase: "Só passa e defende. Não ataca, não bloqueia e não saca." },
};
