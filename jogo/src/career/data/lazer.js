// manual = o ataque só sai com Espaço, mesmo no modo iniciante.
// aperto = o tempo segurando Espaço decide a força do ataque. semE = não escolhe o ataque. bruta (nos golpes) = batido com força sai bem mais rápido.
// ritmo = roda com as mãos: defesa, levantamento e ataque. raio = tamanho da roda.
// Jogos de fim de semana: vôlei de areia, futevôlei, vôlei de mesa, futmesa, altinha e ataque e defesa. Medidas em metros.
// L = meia largura, C = meio comprimento da quadra; rede = altura do bordo de cima.
export const JOGOS = {
  areia: { nome: "Vôlei de areia", curto: "Areia", como: "Dois contra dois na areia, com as mãos. Três toques, e o bloqueio conta como o primeiro.", L: 4, C: 8, rede: 2.43, pontos: 11, manual: true, maos: true },
  futvolei: { nome: "Futevôlei", curto: "Futevôlei", como: "Dois contra dois, sem usar as mãos. Rede de 2,20 m e três toques.", L: 4, C: 8, rede: 2.2, pontos: 11, aperto: true },
  voleimesa: { nome: "Vôlei de mesa", curto: "Vôlei de mesa", como: "Com as mãos numa mesa curva, e com o corpo quando precisar. A bola tem que quicar na mesa do outro lado.", L: 5, C: 6.5, pontos: 11, maos: true, mesa: true, aperto: true, manual: true, semE: true },
  futmesa: { nome: "Futmesa", curto: "Futmesa", como: "Sem as mãos, numa mesa curva. A bola tem que quicar na mesa do outro lado.", L: 5, C: 6.5, pontos: 11, aperto: true, mesa: true },
  altinha: { nome: "Altinha", curto: "Altinha", como: "Uma roda aberta de quatro. A bola não pode cair, golpe diferente vale mais, e quem ataca forte obriga o outro a receber.", roda: true, tempo: 75, botoes: true },
  atadef: { nome: "Ataque e defesa", curto: "Ataque e defesa", como: "Uma roda de quatro com as mãos: um defende, outro levanta, outro ataca. Pé e corpo só para salvar. Defesa, levantamento e ataque seguidos valem mais.", roda: true, maos: true, ritmo: true, semE: true, raio: 3.5, tempo: 75 },
};
export const MESA = { L: 0.85, C: 1.5, alto: 0.76, ponta: 0.565, rede: 0.14 };
// Golpes. onde: r recepção, l levantamento, a ataque, t altinha. pontos = valor na altinha. longe = distância da rede em que o ataque rende.
// tras: o corpo fica de costas para onde a bola vai. engana = quanto a defesa demora a mais para reagir. esp = golpe que se aprende jogando. s = salvar uma bola perdida, qualquer um que alcance
export const TOQUES = {
  manchete: { clip: "bump", nome: "Manchete", maos: 1, onde: "rl", peso: 1 }, toque: { clip: "set", nome: "Toque", maos: 1, onde: "l", peso: 1.2 }, defesa: { clip: "dig_set", nome: "Defesa de toque", maos: 1, onde: "r", peso: 0.1 },
  peixinho: { clip: "dive", nome: "Peixinho", maos: 1, onde: "rs", peso: -1.2, solo: 1 }, lado_d: { clip: "dig_R", nome: "Defesa de lado", maos: 1, onde: "r", peso: 0.2 }, lado_e: { clip: "dig_L", nome: "Defesa de lado", maos: 1, onde: "r", peso: 0.2 },
  cortada: { clip: "spike_run_diag", nome: "Cortada", maos: 1, onde: "a", longe: 0.9, peso: 1.3, forca: 1 }, cortada_seca: { clip: "spike_quick_diag", nome: "Cortada sem passada", maos: 1, onde: "a", longe: 0.8, peso: 0.9, forca: 0.92 },
  largada: { clip: "spike_quick_line", nome: "Largada", maos: 1, onde: "a", longe: 0.8, peso: 0.35, forca: 0.12, engana: 0.3, curta: 1 },
  // lado = onde a bola vai em relação a quem levanta: negativo na frente, positivo nas costas
  // so = "areia": o resto do repertório da quadra
  rolamento: { clip: "dig_roll", nome: "Rolamento", maos: 1, onde: "r", peso: 0, solo: 1 }, de_costas: { clip: "set_back", nome: "Levantamento de costas", maos: 1, so: "areia", onde: "l", peso: 0.7, tras: 1 }, lev_manchete: { clip: "set_bump", nome: "Levantamento de manchete", maos: 1, so: "areia", onde: "l", peso: 0.7 },
  uma_mao: { clip: "set_onehand", nome: "Levantamento de uma mão", maos: 1, so: "areia", onde: "l", peso: 0.1 }, quebrado: { clip: "set_broken", nome: "Levantamento virando o corpo", maos: 1, so: "areia", onde: "l", peso: 0.2 }, lev_peixinho: { clip: "set_dive", nome: "Levantamento de peixinho", maos: 1, so: "areia", onde: "l", peso: -0.8, solo: 1 },
  chutada: { clip: "spike_shoot_diag", par: "spike_shoot_line", nome: "Chutada", maos: 1, so: "areia", onde: "a", lado: -3, longe: 0.9, peso: 0.8, forca: 0.95, engana: 0.08, voo: 0.85 }, chutada_costas: { clip: "spike_shoot_diag", par: "spike_shoot_line", nome: "Chutada de costas", maos: 1, so: "areia", onde: "a", lado: 2.8, longe: 0.9, peso: 0.6, forca: 0.95, engana: 0.12, voo: 0.85 },
  cabeca_meio: { clip: "spike_middle_diag", par: "spike_middle_line", nome: "Cabeça", maos: 1, so: "areia", onde: "a", lado: -0.7, longe: 0.8, peso: 0.6, forca: 0.9, engana: 0.12, voo: 0.7 },
  cabeca_chutada: { clip: "spike_middle_diag", par: "spike_middle_line", nome: "Cabeça chutada", maos: 1, so: "areia", onde: "a", lado: -2, longe: 0.8, peso: 0.5, forca: 0.9, engana: 0.12, voo: 0.7 }, cabeca_costas: { clip: "spike_middle_diag", par: "spike_middle_line", nome: "Cabeça de costas", maos: 1, so: "areia", onde: "a", lado: 1.3, longe: 0.8, peso: 0.5, forca: 0.9, engana: 0.15, voo: 0.7 },
  china_frente: { clip: "spike_china_diag", par: "spike_china_line", nome: "China na frente", maos: 1, so: "areia", onde: "a", lado: -0.9, longe: 0.8, peso: 0.35, forca: 0.85, engana: 0.12 },
  china: { clip: "spike_china_diag", par: "spike_china_line", nome: "China", maos: 1, so: "areia", onde: "a", lado: 2.3, longe: 0.8, peso: 0.4, forca: 0.85, engana: 0.12 }, fundo: { clip: "spike_pipe_diag", par: "spike_pipe_line", nome: "Ataque do fundo", maos: 1, so: "areia", onde: "a", longe: 2.3, peso: 0.5, forca: 0.95 },
  pe: { clip: "ft_pe", nome: "Peito do pé", onde: "rlt", peso: 0.5, pontos: 1 }, chapa: { clip: "set_foot", nome: "Chapa", onde: "rlat", longe: 1.7, peso: 1, pontos: 1, forca: 0.35 },
  salva_pe: { clip: "dig_foot", nome: "Salva com o pé", onde: "rs", pontos: 1, peso: -0.3, solo: 1 }, coxa: { clip: "ft_coxa", nome: "Coxa", onde: "rlt", peso: 0.7, pontos: 1 },
  peito: { clip: "ft_peito", nome: "Peitada", onde: "rlat", longe: 1.6, peso: 1.1, pontos: 1, forca: 0.3, engana: 0.12 }, ombro: { clip: "ft_ombro", nome: "Ombrada", onde: "rlat", longe: 1.5, peso: 0.7, pontos: 2, forca: 0.35, engana: 0.2 },
  cintura: { clip: "ft_cintura", nome: "Cintura", onde: "rlt", peso: 0.35, pontos: 3 }, cabeca_parada: { clip: "ft_cabeca_lev", nome: "Cabeça parada", onde: "rlat", longe: 1.4, peso: 1.1, pontos: 1, forca: 0.45 },
  cabeca: { clip: "ft_cabeca", nome: "Cabeceio", pontos: 2, onde: "at", longe: 0.95, peso: 1.2, forca: 0.7 }, finta: { clip: "ft_finta_e", par: "ft_finta_d", nome: "Cabeceio de finta", onde: "a", longe: 0.9, peso: 0.9, forca: 0.6, engana: 0.34 },
  pinga_ombro: { clip: "ft_pinga_ombro", nome: "Finge a cabeça, pinga de ombro", onde: "a", longe: 0.75, peso: 0.7, forca: 0.05, engana: 0.4, curta: 1 },
  voleio: { clip: "ft_voleio", nome: "Voleio", bruta: 1, pontos: 3, onde: "at", longe: 1.85, peso: 1.6, forca: 1, mesa: 1 },
  letra: { clip: "ft_letra", nome: "Letra", onde: "at", longe: 1.7, peso: 0.4, pontos: 3, forca: 0.4, engana: 0.3, esp: 1 }, shark: { clip: "ft_shark", nome: "Shark", bruta: 1, pontos: 4, onde: "at", longe: 0.75, peso: 1.1, forca: 1, esp: 1 },
  aguia: { clip: "ft_aguia", nome: "Voo da águia", bruta: 1, pontos: 5, onde: "at", longe: 0.75, peso: 0.5, forca: 0.95, engana: 0.15, esp: 1 }, bicicleta: { clip: "al_bicicleta", nome: "Bicicleta", onde: "at", longe: 0.9, peso: 0.5, pontos: 6, forca: 0.9, engana: 0.1, tras: 1, esp: 1 },
  calcanhar: { clip: "al_calcanhar", nome: "Calcanhar", onde: "t", peso: 0.4, pontos: 2, tras: 1, esp: 1 }, dorme_peito: { clip: "al_dorme_peito", nome: "Dorme no peito", onde: "t", peso: 0.5, pontos: 3 }, dorme_pe: { clip: "al_dorme_pe", nome: "Dorme no pé", onde: "t", peso: 0.4, pontos: 4 },
  coxas: { clip: "al_entre_coxas", nome: "Prende nas coxas e vira", onde: "t", peso: 0.3, pontos: 5 }, eclipse: { clip: "al_eclipse", nome: "Eclipse", onde: "t", peso: 0.3, pontos: 5 }, escorpiao: { clip: "al_escorpiao", nome: "Escorpião", onde: "t", peso: 0.3, pontos: 6, tras: 1, esp: 1 }, cambalhota: { clip: "al_cambalhota", nome: "Cambalhota", onde: "t", peso: 0.2, pontos: 7 },
};
// futevôlei: a peitada é a recepção mais comum; ombro, chapa e coxa saem conforme a bola
export const RECEBE = { peito: 1.2, ombro: 0.5, chapa: -0.1, pe: -0.1 };
// bloqueio do futevôlei: com o pé, conforme o golpe do outro. Cabeçada desce na frente: shark. Shark vem reto e forte: voo da águia. O resto: bicicleta
export const BLOQUEIO = { cabeca: "shark", finta: "shark", cabeca_parada: "shark", shark: "aguia", bicicleta: "aguia", aguia: "bicicleta", letra: "bicicleta" };
