'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · bus urbano: paradas e horario
   Pasado a limpo do cartel do Concello («Autobús urbano - Paradas», servizos de luns a venres).
   Cada parada: [nome do cartel, x, z, rúa]. As coordenadas son as do seu portal, elaboradas a partir dos
   enderezos INSPIRE da Dirección General del Catastro (CC BY 4.0), en metros do xogo; de que lado da rúa
   queda o portal di en que sentido para o bus. «norte» e «oeste» non son paradas: son os bordos do mapa
   por onde vai a Ribas Altas e ao cemiterio.
   Fóra do mapa: Ribas Altas, Transformador, Ribas Altas nº 5, Parada bus Ribas Altas, Espido nº 19 e nº 25,
   Chantada nº 206 e nº 253, Cemiterio e Piñeira. Sen situar: P. bus Xeriatros e Praza Doutor Casares.
   Aproximadas (o cartel non lles pon número): as que levan `~` diante da rúa. A do IES A Pinguela queda no
   remate da rúa de Sober que hai no mapa, a uns 140 m da súa porta.
   ========================================================== */
const BUS_PARADAS = {
  norte: ['', 1036.8, -2110, '', 1], oeste: ['', -1141, -160, '', 1],
  m203: ['Morín nº 203', 810, -1533, ''], m163: ['Morín nº 163', 755, -1378, ''], m121: ['Morín nº 121', 683, -1187, 'Morín'], m63: ['Morín nº 63', 583, -931, 'Morín'], m43: ['Morín nº 43', 555, -854, 'Morín'],
  m38: ['Morín nº 38', 551, -801, 'Morín'], m72: ['Morín nº 72', 593, -919, 'Morín'], m152: ['Morín nº 152', 711, -1207, 'Morín'], m194: ['Morín nº 194', 768, -1378, ''], m228: ['Morín nº 228', 822, -1525, ''],
  ca24: ['Concepción Arenal nº 24', 590.9, -618.8, 'Concepción Arenal'], ca19: ['Concepción Arenal nº 19', 587, -637.8, 'Concepción Arenal'],
  cs199: ['Calvo Sotelo nº 199', 712, -588, 'Calvo Sotelo'], cs53: ['Calvo Sotelo nº 53', 602.2, -8.8, 'Calvo Sotelo'], cs29: ['Calvo Sotelo nº 29', 561.2, 104, 'Calvo Sotelo'],
  cs76: ['Calvo Sotelo nº 76 (E. Idiomas)', 630.2, -88.6, 'Calvo Sotelo'], cs130: ['Calvo Sotelo nº 130', 675, -297.8, 'Calvo Sotelo'], cs200: ['Calvo Sotelo nº 200', 730.5, -589.7, 'Calvo Sotelo'],
  po57: ['Pontevedra nº 57', 644.8, -306.7, 'Pontevedra'], po1: ['Pontevedra nº 1', 544.4, -312.5, 'Pontevedra'],
  asilo: ['Asilo Doutor Casares', 77, -147, '~Doutor Casares'], ambu: ['Doutor Casares (Ambulatorio)', -87, 80, '~Doutor Casares'], sp8: ['San Pedro nº 8', 323.6, -251.2, 'San Pedro'],
  hosp: ['Circunvalación Hospital', -534, -380, '~María Emilia Casas'], corr: ['Corredoira (Bus Hospital)', -655, -265, '~Corredoira'],
  rb135: ['Roberto Baamonde nº 135', 493.3, 298.8, 'Roberto Baamonde'], rb63: ['Roberto Baamonde nº 63', 208.7, 415.5, 'Roberto Baamonde'], rb41: ['Roberto Baamonde nº 41', 82.8, 434.7, 'Roberto Baamonde'], rb7: ['Roberto Baamonde nº 7', -140.4, 510.8, 'Roberto Baamonde'],
  rb18: ['Roberto Baamonde nº 18', -118.3, 514.3, 'Roberto Baamonde'], rb54: ['Roberto Baamonde nº 54', 85.7, 446.1, 'Roberto Baamonde'], rb84: ['Roberto Baamonde nº 84', 241.3, 414.6, 'Roberto Baamonde'], rb156: ['Roberto Baamonde nº 156', 495.2, 310.2, 'Roberto Baamonde'],
  ag25: ['Avenida Galicia nº 25', -160.1, 410.8, 'Avenida de Galicia'], our13: ['Ourense nº 13', -270.3, 260.6, 'Ourense'], abe14: ['Abeledos nº 14 (Concello)', -352.4, 109.7, 'Abeledos'], abe116: ['Abeledos nº 116', -588.6, -46.8, 'Abeledos'],
  chpb: ['Chantada (Parada bus)', -1095, -150, '~'], gas: ['Chantada (Gasolineira)', -1100, -122, '~'], ch131: ['Chantada nº 131', -857.8, -0.7, 'Chantada'], ch69: ['Chantada nº 69', -644, 106.5, 'Chantada'], ch1: ['Chantada nº 1', -354.8, 266.3, 'Chantada'],
  card36: ['Cardeal nº 36', -172.6, 458, 'Cardeal'], lugo: ['Paseo de Lugo (fronte ao nº 2)', -382.1, 843.6, 'Paseo de Lugo', 2], carude: ['Carude (praza)', -523, 932, '~Carude'], sober: ['Estrada de Sober (Parada bus)', -870, 1270, '~Sober'], ies: ['IES A Pinguela', -985, 1343, '~Sober'],
  sl22: ['San Lázaro nº 22', -652.5, 1248, 'San Lázaro'], re93: ['Reboredo nº 93', -425.9, 1219.2, 'Reboredo'], re7: ['Reboredo nº 7', -259.4, 940, 'Reboredo'], moure: ['Escultor Francisco Moure nº 25', -151.1, 857, 'Escultor Francisco Moure'],
};
/* percorridos: paradas na orde en que as fai, e para cada un as súas saídas [hora base, minutos en cada parada dende esa hora].
   As horas con idéntico minutado van xuntas. */
const BUS_N = 'norte m203 m163 m121 m63 m43 ca24 cs199 po57 po1', BUS_C = 'cs53 cs29 rb135 rb63 rb41 rb7', BUS_O = 'ag25 our13 abe14 abe116 corr chpb oeste';
const BUS_P = 'lugo carude sober ies sl22 re93 re7 moure', BUS_V = 'oeste gas ch131 ch69 ch1 card36', BUS_R = 'rb18 rb54 rb84 rb156 cs76 cs130 cs200 ca19 m38 m72 m152 m194 m228 norte';
const BUS_LIÑAS = [
  { p: `${BUS_N} asilo oeste`, v: [[[8], '6 7 8 9 10 10 11 12 13 14 17 19']] },                                             // rutas 1 e 2
  { p: `oeste hosp sp8 ${BUS_C} ${BUS_P} ${BUS_O}`, v: [[[8], '20 24 30 31 31 32 33 34 35 38 39 40 41 46 47 48 49 50 51 51 52 52 53 54']] },
  { p: `${BUS_N} asilo ambu sp8 ${BUS_C} ${BUS_O}`, v: [[[9, 10], '26 27 28 29 30 30 31 31 33 34 37 38 39 40 41 42 43 43 44 45 46 46 47 50 51 52']] },      // 3 e 5
  { p: `${BUS_N} sp8 ${BUS_C} ${BUS_O}`, v: [[[11, 12, 16, 17, 18, 19], '26 28 28 29 30 30 31 31 33 33 35 35 36 36 37 37 38 40 41 41 41 43 44 45'],          // 7, 9, 14, 16, 18 e 20
    [[13], '26 28 28 29 30 30 31 31 33 33 35 35 36 36 36 37 38 40 41 41 41 43 44 45']] },                                        // 11
  { p: `${BUS_N} sp8 ${BUS_C} ${BUS_P} ${BUS_O}`, v: [[[15], '26 28 28 29 30 30 31 31 33 33 35 35 36 36 37 37 38 39 39 40 41 46 47 48 49 50 51 52 52 52 53 54']] },   // 13
  { p: `${BUS_V} ${BUS_P} ${BUS_O}`, v: [[[13], '56 57 57 57 58 60 62 63 64 80 82 83 83 84 85 86 87 88 89 90 91']] },                 // 12
  { p: `${BUS_V} ${BUS_R}`, v: [[[8], '56 56 57 58 59 60 61 62 63 65 66 67 70 70 71 72 73 74 75 78'],                               // volta da 1 e 2
    [[9, 11, 16, 17], '56 56 57 58 59 60 61 62 63 65 66 67 70 70 71 71 73 74 75 78'],                                            // 4, 8, 15 e 17
    [[14], '33 34 34 35 35 36 37 38 39 40 41 42 43 44 45 46 47 48 49 51'],                                                       // 12
    [[15], '56 57 58 58 59 60 61 62 63 65 66 67 70 71 72 73 74 75 77 79']] },                                                      // 13
  { p: `${BUS_V} ${BUS_P} ${BUS_R}`, v: [[[10, 12, 18], '56 56 57 58 59 60 62 62 63 67 70 71 71 72 73 75 76 78 79 79 80 80 81 81 82 82 83 84']] },    // 6, 10 e 19
  { p: `${BUS_V} rb18 rb54 rb84 rb156 cs76 cs130 cs200 ca19`, v: [[[19], '56 56 57 58 59 60 61 62 63 65 66 67 70 70']] },         // 21
];
