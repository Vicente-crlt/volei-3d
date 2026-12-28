// Altura da rede (metros) por categoria do masculino. A carreira passa rede({ fase, idade }) para a partida em `net`
export const REDES = { mirim: 2.24, escolar: 2.35, adulto: 2.43 };
// escola: até 14 anos joga na mirim; dos 15 aos 17, na escolar. Base (sub-17 em diante), profissional e seleção: rede adulta
export const rede = ({ fase, idade }) => (fase !== "escola" ? REDES.adulto : idade <= 14 ? REDES.mirim : REDES.escolar);
