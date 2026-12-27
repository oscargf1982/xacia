'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · o Monforte de antes
   Xente, casas e trebellos para as cinemáticas en sepia. A xente é da mesma factura ca os veciños (corpos.js e figuras.js):
   cara modelada, pelo, mans con dedos e roupa por capas. Os traxes van en EPOCA e feitos ao empezar a escena.
   epocaPon() agocha a vila de hoxe mentres dura o plano: quedan o río, o monte, as árbores e a pedra vella.
   As casas son decorados inventados: xeitos da terra (cachote, cal, tella e solaina), non casas concretas.
   ========================================================== */
const EPOCA_XEO = {};
/* ---------- pezas de roupa ---------- */
/* pano á cabeza: cobre o pelo e ata na caluga ou baixo o queixo */
function epPano(B, H, cor, baixoQueixo) {
  const T = H.T1, K = H.K, p = q => [...H.pon(q[0], q[1], q[2]), q[3] * K, q[4] * K];
  H.casco('tea', cor, (az, v) => { const A = Math.abs(az), e0 = taboa([[0, 0.72], [0.6, 0.6], [1.05, 0.2], [1.45, -0.42], [2.1, -0.72], [3.14, -0.86]], A), n = Math.sin(az * 9 + v * 5) * 0.5 + Math.sin(az * 17 - v * 3) * 0.3; return [lerp(e0, 1.5708, v), H.tope + 0.013 + 0.0028 * n * (1 - v) + (v < 0.06 ? -0.004 : 0), 0, v < 0.05 ? 0.8 : 0.97 + n * 0.07, 0, -0.006 * sstep(1.8, 3, A) * (1 - v)]; }, { nu: 72, nv: 18, ku: 8, kv: 3 });
  if (baixoQueixo) { for (const s of [-1, 1]) { B.tubo('tea', [[s * 0.118, 0.01, 0.03, 0.03, 0.006], [s * 0.106, -0.07, 0.046, 0.026, 0.007], [s * 0.05, -0.142, 0.07, 0.016, 0.008], [0, -0.158, 0.078, 0.01, 0.008]].map(p), T, cor, { seg: 10, sub: 3, ref: [s, 0, 0.3], tom: (th, v) => 0.9 + 0.08 * Math.sin(v * 9) }); B.tubo('tea', [[0, -0.158, 0.082, 0.009, 0.006], [s * 0.022, -0.185, 0.088, 0.02, 0.006], [s * 0.034, -0.222, 0.082, 0.026, 0.004]].map(p), T, cor, { seg: 8, sub: 2, tapa: 2, tom: () => 0.92 }); } B.bola('tea', ...H.pon(0, -0.158, 0.084), 0.016, 0.014, 0.012, T, cor, { seg: 10 }); }
  else { B.bola('tea', ...H.pon(0, -0.085, -0.128), 0.021, 0.017, 0.015, T, cor, { seg: 12 }); B.tubo('tea', [[0, -0.05, -0.132, 0.06, 0.012], [0, -0.11, -0.142, 0.052, 0.01], [0, -0.18, -0.14, 0.03, 0.007], [0, -0.215, -0.136, 0.004, 0.004]].map(p), T, cor, { seg: 14, sub: 3, tapa: 2, tom: (th, v) => 0.86 + 0.12 * Math.abs(Math.sin(th * 3)) }); for (const s of [-1, 1]) B.tubo('tea', [[0, -0.085, -0.138, 0.007, 0.006], [s * 0.035, -0.105, -0.15, 0.017, 0.005], [s * 0.052, -0.155, -0.146, 0.012, 0.004]].map(p), T, cor, { seg: 8, sub: 2, tapa: 2, tom: () => 0.9 }); }
}
/* toquilla cruzada ao peito, con flocos */
function epToquilla(B, U, cor) {
  U.pano('punto', cor, 0, PI2, u => 1.27 - 0.12 * Math.abs(Math.sin(u * Math.PI)) + 0.05 * gau(Math.min(u, 1 - u), 0.12), u => 1.558 - 0.09 * gau(Math.min(u, 1 - u), 0.09), (u, v) => 0.034 + 0.012 * (1 - v) + 0.003 * Math.sin(u * PI2 * 11), { nu: 60, nv: 14, bordo: 1, tom: (th, y, u, v) => v < 0.12 ? 0.8 : 0.95 + 0.06 * Math.sin(v * 24) });
  for (let k = 0; k < 36; k++) { const u = (k + 0.5) / 36, y = 1.27 - 0.12 * Math.abs(Math.sin(u * Math.PI)) + 0.05 * gau(Math.min(u, 1 - u), 0.12), p = U.tr(u * PI2, y, 0.045); B.tubo('punto', [[p[0], p[1] + 0.005, p[2], 0.004, 0.004], [p[0] * 1.03, p[1] - 0.04, p[2] * 1.03, 0.0055, 0.0055]], pesoTronco(y), cor, { seg: 5, sub: 1, tapa: 2 }); }
}
/* mandil sobre a saia */
function epMandil(B, U, cor, longo, ancho = 1.5) {
  B.rella('tea', B.n(20, 8), B.n(26, 12), (u, v) => { const y = lerp(1.0, longo, v), th = (0.5 - u) * -ancho * (1 - v * 0.12), p = U.enSaia(th, y, 0.017 - 0.008 * Math.abs(u * 2 - 1) ** 10 + 0.004 * Math.sin(u * 21) * v); return [p[0], p[1], p[2], pesoSaia(p[0], y), cor, (v > 0.94 || Math.abs(u - 0.5) > 0.47) ? 0.84 : 1 - 0.08 * Math.sin(u * 21) * v]; });
  U.pano('tea', cor, 0, PI2, 0.985, 1.022, 0.024, { nu: 40, nv: 4, bordo: 1, w: [[OSO.cadeira, 1]], tom: () => 0.88 }); for (const s of [-1, 1]) B.bola('tea', s * 0.04, 1.0, -0.142, 0.042, 0.022, 0.012, [[OSO.cadeira, 1]], cor, { seg: 12, xira: [0, 0, s * 0.35] });
}
/* mandil de coiro con peto, atado ás costas */
function epCoiro(B, U, cor, y0 = 0.5) {
  U.pano('lis', cor, v => -0.72 + v * 0.2, v => 0.72 - v * 0.2, 1.0, 1.42, 0.03, { nu: 22, nv: 18, bordo: 1, tom: (th, y, u, v) => (Math.abs(u - 0.5) > 0.46 || v > 0.95 ? 0.7 : 0.9 + 0.1 * Math.sin(y * 31 + u * 9)) });
  B.rella('lis', B.n(20, 8), B.n(18, 8), (u, v) => { const y = lerp(1.02, y0, v), a = (u - 0.5) * 1.5, x = Math.sin(a) * (0.215 + v * 0.03), z = 0.142 + Math.cos(a) * 0.03 - 0.03 + v * 0.012 + 0.004 * Math.sin(u * 14) * v; return [x, y, z, pesoSaia(x, y), cor, (v > 0.95 || Math.abs(u - 0.5) > 0.46) ? 0.7 : 0.95 - 0.1 * Math.sin(u * 14) * v]; });
  U.pano('lis', cor, 0, PI2, 0.985, 1.012, 0.034, { nu: 40, nv: 3, bordo: 1, w: [[OSO.cadeira, 1]], tom: () => 0.66 }); for (const s of [-1, 1]) U.cintaS('lis', cor, [[s * 0.5, 1.41], [s * 0.62, 1.5], [s * 1.0, 1.565], [s * 2.0, 1.56], [s * 2.8, 1.5]], 0.013, 0.03, 0.005);
}
/* mangas arremangadas: un rolo por riba do cóbado */
const epRolo = (B, cor) => { for (const s of [-1, 1]) for (const [y, r] of [[1.262, 0.056], [1.238, 0.054]]) B.tubo('tea', [[s * 0.24, y + 0.014, 0, r * 0.88, r * 0.88], [s * 0.24, y + 0.006, 0, r, r], [s * 0.24, y - 0.008, 0, r, r], [s * 0.24, y - 0.014, 0, r * 0.86, r * 0.86]], pesoBrazo, cor, { seg: 16, sub: 2, tom: (th, v) => 0.86 + 0.1 * Math.sin(th * 3) }); };
/* a saia de quen está de xeonllos: o que cae por riba das pernas dobradas */
const epCola = (B, cor) => B.tubo('tea', [[0, 0.6, -0.01, 0.21, 0.17], [0, 0.46, -0.03, 0.225, 0.17], [0, 0.3, -0.05, 0.215, 0.13], [0, 0.14, -0.055, 0.225, 0.1], [0, 0.07, -0.05, 0.23, 0.085]], (x, y) => { const s = sstep(-0.09, 0.09, x), k = sstep(0.42, 0.56, y); return [[OSO.perna[0], (1 - s) * (1 - k)], [OSO.perna[1], s * (1 - k)], [OSO.coxa[0], (1 - s) * k], [OSO.coxa[1], s * k]]; }, cor, { seg: 36, sub: 3, mod: (th, v) => 0.012 * Math.sin(th * 9 + v * 3) * (0.4 + v), tom: (th, v) => 0.9 + 0.12 * Math.sin(th * 9 + v * 3) });

const _EP = {
  moza: { ancho: 0.97, queixada: 0.4, queixo: 0.8, nariz: 0.82, narizA: 0.95, meixela: 1.35, riso: 0.85, beizo: 1.05, ollo: 1.12 },
  nai: { ancho: 1.02, queixada: 0.52, queixo: 0.9, nariz: 0.95, narizA: 1.08, meixela: 1.3, riso: 0.6, idade: 0.3, beizo: 0.95, ollo: 1.02 },
  avoa: { ancho: 1.02, queixada: 0.55, queixo: 0.95, nariz: 1.12, narizA: 1.15, meixela: 1.5, riso: 0.85, idade: 1, beizo: 0.75, ollo: 0.98 },
};
const _zocos = { zapato: 'zoco', semCordons: 1, sola: '#4a3220', tacon: 0.02 };
const _muller = { muller: 1, metida: 1, coloAlto: 0.018, corS: 'saia', corCella: 'pelo', ..._zocos };
const EPOCA = {
  /* ---- mulleres ---- */
  lavandeira: { ..._muller, manga: 'curta', cores: { pel: '#dba886', pelo: '#2a1b12', roupa: '#efe8d8', saia: '#3b3440', mandil: '#cfc4ac', pano: '#e9dfc8', zapato: '#4a3424' }, cara: _EP.moza, pelo: { lina: 'muller', grosor: 0.01, raia: 0.01 }, saia: [0.47, 0.2, 13, 0.016], medias: '#3a3030',
    extra(B, H, U) { PRENDA.camisa(U, 'tea', 'roupa', { tapeta: 1 }); epRolo(B, 'roupa'); epPano(B, H, 'pano'); epMandil(B, U, 'mandil', 0.52); epCola(B, 'saia'); } },
  lavandeiraVella: { ..._muller, manga: 'curta', idade: 1, encorvado: 0.6, barriga: 0.4, cores: { pel: '#cf9c78', pelo: '#b9b2a8', roupa: '#8c8378', saia: '#26222a', mandil: '#6d6258', pano: '#2c262a', toca: '#5c5148', zapato: '#3a2a20' }, cara: _EP.avoa, pelo: { lina: 'muller', grosor: 0.01, raia: 0.01 }, saia: [0.47, 0.2, 13, 0.016], medias: '#2a2424',
    extra(B, H, U) { epRolo(B, 'roupa'); epToquilla(B, U, 'toca'); epPano(B, H, 'pano', 1); epMandil(B, U, 'mandil', 0.52); epCola(B, 'saia'); } },
  nai: { ..._muller, peito: 1.15, cores: { pel: '#d6a27e', pelo: '#33221a', roupa: '#e4dac6', saia: '#4a3330', mandil: '#d8cdb6', pano: '#7b5a48', toca: '#a08a6c', zapato: '#4a3424' }, cara: _EP.nai, pelo: { lina: 'muller', grosor: 0.012, raia: 0.01, mono: [-0.035, -0.128, 0.04] }, saia: [0.15, 0.125, 12, 0.014], cenefa: [[0.25, 0.009, '#1e1816'], [0.215, 0.005, '#1e1816']], medias: '#2e2624',
    extra(B, H, U) { PRENDA.camisa(U, 'tea', 'roupa', { tapeta: 1 }); epToquilla(B, U, 'toca'); epPano(B, H, 'pano'); epMandil(B, U, 'mandil', 0.36); } },
  avoa: { ..._muller, idade: 1, encorvado: 0.85, barriga: 0.45, cores: { pel: '#cc9874', pelo: '#c9c3ba', roupa: '#4a4248', saia: '#221e24', mandil: '#4c443e', pano: '#1f1a1e', toca: '#6c6054', zapato: '#30231a' }, cara: _EP.avoa, pelo: { lina: 'muller', grosor: 0.011, raia: 0.01 }, saia: [0.14, 0.12, 12, 0.014], medias: '#1e1a1a',
    extra(B, H, U) { epToquilla(B, U, 'toca'); epPano(B, H, 'pano', 1); epMandil(B, U, 'mandil', 0.34); } },
  moza: { ..._muller, cores: { pel: '#e2b190', pelo: '#3a2416', roupa: '#f2ecdf', saia: '#5a3a34', mandil: '#2c2630', pano: '#c9b694', dengue: '#33282c', zapato: '#4a3424' }, cara: _EP.moza, pelo: { lina: 'muller', grosor: 0.013, raia: 0.01, trenza: 2 }, saia: [0.2, 0.15, 13, 0.016], cenefa: [[0.31, 0.011, '#1c1618'], [0.27, 0.006, '#1c1618']], medias: '#e4dccb', folgada: 1.15, pendentes: '#d9b45a',
    extra(B, H, U) { PRENDA.camisa(U, 'tea', 'roupa', { tapeta: 1 });      // dengue cruzado e pano á cabeza
      U.pano('feltro', 'dengue', 0, PI2, u => 1.31 - 0.1 * Math.abs(Math.sin(u * Math.PI)), u => 1.54 - 0.1 * gau(Math.min(u, 1 - u), 0.1), 0.03, { nu: 54, nv: 10, bordo: 1, tom: (th, y, u, v) => v < 0.14 ? 0.6 : 1 }); for (const s of [-1, 1]) U.cintaS('feltro', 'dengue', [[s * 0.5, 1.45], [s * -0.1, 1.28], [s * -0.9, 1.1], [s * -2, 1.04]], 0.026, 0.03, 0.007); B.bola('lis', ...U.tr(0, 1.32, 0.042), 0.014, 0.014, 0.007, pesoTronco(1.32), '#d9b45a', { seg: 12 });
      epPano(B, H, 'pano'); epMandil(B, U, 'mandil', 0.42); } },
  nena: { ..._muller, neno: 1, testa: 1.42, cores: { pel: '#e6b796', pelo: '#4a2f1c', roupa: '#e9e0cc', saia: '#6a5346', mandil: '#e6dcc6', zapato: '#4a3424' }, cara: { ancho: 1.02, queixada: 0.4, queixo: 0.6, nariz: 0.6, meixela: 1.6, ollo: 1.18, riso: 0.95 }, pelo: { grosor: 0.013, raia: 0.01, trenza: 2 }, saia: [0.36, 0.13, 10, 0.015], medias: '#cfc4b0',
    extra(B, H, U) { PRENDA.camisa(U, 'tea', 'roupa'); epMandil(B, U, 'mandil', 0.46); } },
  /* ---- homes ---- */
  neno: { neno: 1, testa: 1.42, folgada: 1.1, cores: { pel: '#ddab88', pelo: '#33211a', roupa: '#d9cdb4', baixo: '#4c4038', chaleco: '#5d4a3a', pucha: '#5a4c40', zapato: '#3c2b20' }, cara: { ancho: 1.02, queixada: 0.45, queixo: 0.6, nariz: 0.64, meixela: 1.6, ollo: 1.18, riso: 1, cellaG: 0.8 }, pelo: { grosor: 0.014, tupe: 0.012 }, metida: 1, ..._zocos,
    extra(B, H, U) { PRENDA.camisa(U, 'tea', 'roupa'); PRENDA.chaleco(U, 'pana', 'chaleco', { botons: 3 }); GORRO.boina(H, 'pucha', -1); } },
  canteiro: { folgada: 1.15, metida: 1, brazo: 1.1, perna: 1.08, manga: 'curta', cores: { pel: '#c58f68', pelo: '#2a1c14', roupa: '#e6dcc6', baixo: '#4a3f36', coiro: '#6a4a30', pucha: '#3b332e', zapato: '#33261c' }, cara: { ancho: 1.04, queixada: 0.78, queixo: 1.1, nariz: 1.15, narizA: 1.2, meixela: 1.1, riso: 0.35, cellaG: 1.4, idade: 0.25 }, pelo: { grosor: 0.012, lina: 'curto' }, bigote: { g: 1.4, punta: 0.8 }, barbeado: 0.7, teaB: 'pana', bota: 0.16, sola: '#2a2018',
    extra(B, H, U) { PRENDA.camisa(U, 'tea', 'roupa'); epRolo(B, 'roupa'); epCoiro(B, U, 'coiro', 0.56); GORRO.boina(H, 'pucha', 1); } },
  mestre: { idade: 0.6, barriga: 0.5, folgada: 1.1, metida: 1, brazo: 1.05, perna: 1.06, corA: 'camisa', corManga: 'camisa', cores: { pel: '#c9956f', pelo: '#8d857a', camisa: '#efe7d6', chaleco: '#3e342e', roupa: '#efe7d6', baixo: '#3a332e', zapato: '#2c2019' }, cara: { ancho: 1.03, queixada: 0.7, queixo: 1, nariz: 1.2, narizA: 1.25, meixela: 1.25, riso: 0.4, idade: 0.7, cellaG: 1.5 }, pelo: { grosor: 0.012, lina: 'entradas' }, barba: { grosor: 0.016, longa: 0.05 }, bigote: { g: 1.35 }, bota: 0.2, sola: '#2a2018',
    extra(B, H, U) { PRENDA.camisa(U, 'tea', 'camisa'); PRENDA.chaleco(U, 'pana', 'chaleco', { botons: 5 }); GORRO.palla(H, '#cdb27a', '#2c2420'); } },
  ferreiro: { folgada: 1.12, metida: 1, brazo: 1.26, perna: 1.12, barriga: 0.7, manga: 'curta', cores: { pel: '#b9805a', pelo: '#241812', roupa: '#cfc2a8', baixo: '#352c28', coiro: '#5a3a24', pano: '#8c6a4c', zapato: '#281c14' }, cara: { ancho: 1.08, queixada: 0.85, queixo: 1.1, nariz: 1.25, narizA: 1.3, meixela: 1.25, riso: 0.25, cellaG: 1.7, idade: 0.45 }, pelo: { grosor: 0.01, lina: 'entradas' }, barba: { grosor: 0.021, longa: 0.075 }, bigote: { g: 1.6 }, bota: 0.2, sola: '#1e1610',
    extra(B, H, U) { PRENDA.camisa(U, 'tea', 'roupa', { tapeta: 0 }); epRolo(B, 'roupa'); epCoiro(B, U, 'coiro', 0.42); PRENDA.bufanda(U, 'tea', 'pano', { cabos: 0 }); } },
  aprendiz: { folgada: 1.15, metida: 1, brazo: 0.92, perna: 0.96, manga: 'curta', cores: { pel: '#cf9b76', pelo: '#3a281c', roupa: '#d8ccb4', baixo: '#463a32', coiro: '#6a4a32', pucha: '#4a4038', zapato: '#30231a' }, cara: { ancho: 0.98, queixada: 0.45, queixo: 0.85, nariz: 0.9, meixela: 1.3, riso: 0.7, ollo: 1.12, cellaG: 0.9 }, pelo: { grosor: 0.015, tupe: 0.014 }, ..._zocos,
    extra(B, H, U) { PRENDA.camisa(U, 'tea', 'roupa'); epRolo(B, 'roupa'); epCoiro(B, U, 'coiro', 0.6); GORRO.gorra(B, H, 'pucha'); } },
  muineiro: { folgada: 1.15, metida: 1, brazo: 1.08, perna: 1.08, barriga: 0.35, cores: { pel: '#d3a27e', pelo: '#5a4a3e', roupa: '#eee6d6', baixo: '#8a7c6a', chaleco: '#6d6052', faixa: '#2f2628', pucha: '#d9cfbc', zapato: '#4a3828' }, cara: { ancho: 1.03, queixada: 0.65, queixo: 0.95, nariz: 1.08, narizA: 1.15, meixela: 1.4, riso: 0.95, idade: 0.35, cellaG: 1.2 }, pelo: { grosor: 0.012, lina: 'curto' }, bigote: { g: 1.25 }, teaB: 'pana', ..._zocos,
    extra(B, H, U) { PRENDA.camisa(U, 'tea', 'roupa'); PRENDA.chaleco(U, 'pana', 'chaleco', { botons: 4 }); U.pano('tea', 'faixa', 0, PI2, 0.97, 1.09, 0.029, { nu: 44, nv: 8, bordo: 1, tom: (th, y) => 0.88 + 0.12 * Math.sin(y * 170) }); GORRO.boina(H, 'pucha', 1); } },
  /* o home da ponte, de hai douscentos anos: monteira, capa, calzón curto e polainas */
  dacapa: { folgada: 1.12, metida: 1, brazo: 1.05, perna: 1.02, corA: 'camisa', corManga: 'camisa', cores: { pel: '#cc9a74', pelo: '#2c1d15', camisa: '#efe7d4', roupa: '#efe7d4', baixo: '#3a2f2a', chaleco: '#6b3a30', capa: '#2f2723', monteira: '#2a221f', polaina: '#cfc4ae', zapato: '#241a14' }, cara: { ancho: 0.98, queixada: 0.66, queixo: 1.12, nariz: 1.12, narizA: 1.05, meixela: 1.0, riso: 0.1, cellaG: 1.45, cellaX: 0.12, idade: 0.3 }, pelo: { lina: 'curto', grosor: 0.015, melena: 0.09, aberta: 1.5 }, barba: { grosor: 0.011, longa: 0.02 }, bigote: { g: 1.15, punta: 0.5 }, sola: '#1e1610', semCordons: 1,
    extra(B, H, U) {
      PRENDA.camisa(U, 'tea', 'camisa'); PRENDA.chaleco(U, 'feltro', 'chaleco', { botons: 6 });
      // capa: dos ombreiros ás pantorrillas, aberta por diante
      B.rella('feltro', B.n(56, 24), B.n(34, 16), (u, v) => { const a = lerp(0.62 + v * 0.1, PI2 - 0.62 - v * 0.1, u), y = lerp(1.57, 0.32, v), k = sstep(0, 0.12, v), n = Math.sin(a * 9 + Math.sin(a * 3)) * 0.022 * sstep(0.1, 1, v), rx = lerp(0.085, 0.29, Math.min(1, k)) + v * 0.1 + n, rz = lerp(0.085, 0.185, k) + v * 0.13 + n; const w = y > 1.3 ? [[OSO.torso, 1]] : mestura(OSO.cadeira, OSO.torso, sstep(0.75, 1.3, y)); return [Math.sin(a) * rx, y, Math.cos(a) * rz - 0.02, w, 'capa', 0.92 + n * 11]; });
      U.pano('feltro', 'capa', 0.5, PI2 - 0.5, 1.53, 1.615, (u, v) => 0.05 + v * 0.012, { nu: 34, nv: 6, bordo: 1, tom: () => 0.8 });
      // monteira de tres picos
      H.disco('feltro', 'monteira', 0.064, [[0.1, -0.012, 0.6], [0.119, -0.008], [0.128, 0.03], [0.131, 0.062], [0.122, 0.066], [0.114, 0.045], [0.1, 0.075], [0.055, 0.112], [0.0001, 0.124]], { inclina: -0.08, fondo: 1.12, mod: (a, r) => r > 0.116 ? 0.03 * Math.max(0, Math.cos(a * 3)) * sstep(0.118, 0.13, r) : 0 });
      for (const s of [-1, 1]) B.tubo('tea', [[s * 0.1, 0.5, 0.004, 0.066, 0.07], [s * 0.1, 0.36, -0.006, 0.066, 0.072], [s * 0.1, 0.2, -0.006, 0.06, 0.065], [s * 0.1, 0.1, 0.006, 0.056, 0.074]], (x, y) => pesoPerna(s, y), 'polaina', { seg: 16, sub: 2, tom: (th, v) => 0.94 + 0.05 * Math.sin(v * 40) });
    } },
};

/* ---------- poñer a figura ---------- */
/* o: { traxe, tons } de EPOCA, ou sen traxe: alguén da rúa de hoxe */
const _cxRua = {};
function epocaXeo(k) { return EPOCA_XEO[k] || (EPOCA_XEO[k] = facerCorpo(EPOCA[k], Q === 'low' ? 0.62 : Q === 'med' ? 0.85 : 1)); }
function epocaFigura(p, C, o) {
  if (!o.traxe) { const k = p.idx + '|' + traxeDe(p)[1] + '|' + Object.values(p.col).join(); return _cxRua[k] || (_cxRua[k] = new Figura(p, C, patronDe(p), figCores(p))); }
  const T = EPOCA[o.traxe], F = new Figura(p, C, epocaXeo(o.traxe), figCores(p, { ...T.cores, ...o.tons })); F.manTam = T.muller ? 0.92 : 1.04; F.epoca = true; return F;
}
function epocaFora(L) {      // ao rematar: os corpos de época non fan falta máis
  for (const F of L) { F.agocha(); if (F.epoca) { G.scene.remove(F.malla); F.malla.geometry.dispose(); F.malla.skeleton.dispose(); } }
  for (const k in EPOCA_XEO) { EPOCA_XEO[k].dispose(); delete EPOCA_XEO[k]; }
}
/* unha cousa pegada a un óso. Vai feita coas medidas do corpo de pé; a man dereita (0) pecha arredor de epMan(0) */
const epMan = i => [(i ? 1 : -1) * 0.176, 0.905, 0.006];
function cLeva(p, oso, fn) {
  const m = cPon(pezaSolta(fn)), I = FIG_INV[oso]; m.matrixAutoUpdate = false; m.frustumCulled = false;
  (CINE.on.vivos = CINE.on.vivos || []).push(() => { m.visible = p.visible && p.fig.ve; if (m.visible) { m.matrix.multiplyMatrices(p.fig.osos[oso].matrixWorld, I); m.matrixWorldNeedsUpdate = true; } }); return m;
}

/* ---------- agochar a vila de hoxe ---------- */
/* fica(malla, esfera): que máis queda á vista. Vai por capas: non toca o `visible` de ninguén */
function epocaPon(fica) {
  const C = CINE.on; epocaTira(C); const L = C.epoca = [], K = new Set([MAT.rio, MAT.grass, MAT.gravel, MAT.stone, MAT.verde, MAT.verdeLonxe]), V = LM.vella, meu = new Set(C.cousas); if (C.figs) for (const F of C.figs) meu.add(F.malla); if (XAM.root) meu.add(XAM.root); if (ESC.peza) meu.add(ESC.peza);
  for (const o of G.scene.children) {
    if (o.isLight || o.isSprite || meu.has(o)) continue;
    o.traverse(m => {
      if (!m.geometry || m.isSprite || m.isPoints || m.layers.mask !== 1) return; const M = [].concat(m.material), e = m.geometry.boundingSphere, s = e && m.userData.r ? { center: e.center, radius: m.userData.r } : e;
      if (M.some(t => t && (K.has(t) || t.isShaderMaterial))) return; if (s && (s.radius > 2000 || Math.hypot(s.center.x - V.x, s.center.z - V.z) < 9 && s.radius > 24 && s.radius < 60)) return;
      if (fica && s && fica(m, s, M)) return; m.layers.mask = 32; L.push(m);
    });
  }
  const T = world.crowd.meshes.torso; C.epocaXente = T.visible; T.visible = false;
}
function epocaTira(C) { if (!C || !C.epoca) return; for (const m of C.epoca) m.layers.mask = 1; C.epoca = null; world.crowd.meshes.torso.visible = C.epocaXente; }

/* ---------- decorados ---------- */
let _epTex = null;
function epMateriais() {
  if (!_epTex) { const d = dado(21), c = cnv(128, 128), x = c.getContext('2d'); x.fillStyle = '#eceae4'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${['60,54,46', '255,253,246', '110,98,82'][i % 3]},${d() * 0.24})`; x.fillRect(d() * 128, d() * 128, 1 + d() * 2, 1 + d() * 2); } _epTex = toTex(c); }
  return { pedra: std({ map: TEX.stone, normalMap: TEX.stoneN, vertexColors: true, roughness: 0.95 }), liso: std({ map: _epTex, vertexColors: true, roughness: 0.92 }), tella: std({ map: TEX.tile, normalMap: TEX.tileN, vertexColors: true, roughness: 0.9 }), luz: std({ color: 0xffd9a0, emissive: 0xffb050, emissiveIntensity: 1.6 }) };
}
/* xunta pezas por material: P('liso', xeometría, cor); remata en 3 ou 4 debuxos haxa as casas que haxa */
function epLote(sombra = true) {
  const M = epMateriais(), L = {}; const P = (k, g, cor = '#ffffff') => { (L[k] = L[k] || []).push(colorize(g, cor)); return g; };
  P.remata = () => { const g = cPon(new THREE.Group()); for (const k in L) { const m = new THREE.Mesh(mergeGeos(L[k]), M[k]); m.castShadow = sombra && k !== 'luz'; m.receiveShadow = true; g.add(m); } return g; }; return P;
}
/* unha casa da terra: baixo de cachote, alto de cal, solaina de madeira e tella. luz: fiestras acesas */
function epCasa(P, x, z, yaw, w, d, altos, sem, o = {}) {
  const r = dado(sem), y0 = o.y ?? Math.min(...[[0, 0], [-1, -1], [1, 1], [-1, 1], [1, -1]].map(([a, b]) => groundH(x + (Math.cos(yaw) * a * w + Math.sin(yaw) * b * d) / 2, z + (-Math.sin(yaw) * a * w + Math.cos(yaw) * b * d) / 2))) - 0.3, c = Math.cos(yaw), s = Math.sin(yaw);
  const pon = (k, g, cor) => { g.rotateY(yaw); g.translate(x, y0, z); P(k, g, cor); }, B = (k, a, b, e, px, py, pz, cor, t) => pon(k, xform(boxGeo(a, b, e, t || [1.6, 1.6]), px, py, pz), cor);
  const hb = 2.9, ha = 2.6, H = hb + altos * ha, cal = ['#e6dfd0', '#d8ccb6', '#efe9dc', '#c9bda6'][r() * 4 | 0], pau = ['#4a3626', '#5a4632', '#3c2c20'][r() * 3 | 0], gr = '#b7ad9c', nu = r() < 0.35 || o.pedra;
  B('pedra', w, hb, d, 0, hb / 2, 0, '#c4b8a4', [3, 3]); if (altos) B(nu ? 'pedra' : 'liso', w - 0.04, altos * ha, d - 0.04, 0, hb + altos * ha / 2, 0, nu ? '#cbbfab' : cal, [3, 3]);
  if (altos && !nu) for (const a of [-1, 1]) for (let i = 0; i < altos * 6; i++) B('liso', i % 2 ? 0.5 : 0.34, 0.41, 0.1, a * (w / 2 - (i % 2 ? 0.25 : 0.17)), hb + 0.21 + i * 0.433, d / 2, gr);
  const oco = (a, b, an, al, pz, sg, porta) => { const z1 = sg * d / 2; B('liso', an + 0.36, al + 0.3, 0.12, a, b, z1, gr); const lum = !porta && o.luz && r() < 0.55; B(lum ? 'luz' : 'liso', an, al, 0.14, a, b, z1 + sg * 0.006, porta ? pau : '#1d1916'); if (porta) { for (let i = 1; i < 5; i++) B('liso', 0.025, al, 0.15, a - an / 2 + an * i / 5, b, z1 + sg * 0.01, '#2a1e16'); } else { B('liso', 0.05, al, 0.17, a, b, z1 + sg * 0.01, '#cfc3ae'); B('liso', an, 0.05, 0.17, a, b + al * 0.1, z1 + sg * 0.01, '#cfc3ae'); if (r() < 0.5) for (const q of [-1, 1]) B('liso', an * 0.48, al, 0.05, a + q * (an * 0.76), b, z1 + sg * 0.09, pau); } };
  const n = Math.max(2, Math.round(w / 2.6)), sol = altos && r() < 0.6;
  for (const sg of [1, -1]) for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * w - w / 2; if (i === (sem % n)) oco(a, 1.15, 1.15, 2.2, 0, sg, 1); else oco(a, 1.7, 0.8, 1.0, 0, sg); for (let k = 0; k < altos; k++) oco(a, hb + k * ha + (sol && !k ? 1.15 : 1.35), 0.85, sol && !k ? 1.9 : 1.25, 0, sg); }
  if (sol) { const f = 1.1, zc = d / 2 + f / 2; B('liso', w * 0.94, 0.12, f, 0, hb + 0.02, zc, pau); B('liso', w * 0.94, 0.08, 0.09, 0, hb + 0.98, d / 2 + f - 0.06, pau); for (let i = 0; i <= w * 0.94 / 0.24; i++) B('liso', 0.05, 0.92, 0.05, -w * 0.47 + i * 0.24, hb + 0.5, d / 2 + f - 0.06, pau); for (let i = 0; i <= n; i++) { const a = (i / n - 0.5) * w * 0.92; B('liso', 0.13, ha, 0.13, a, hb + ha / 2, d / 2 + f - 0.07, pau); B('liso', 0.16, hb, 0.16, a, hb / 2, d / 2 + f - 0.07, gr); } }
  // tellado a dúas augas, con beirís
  const v = (sol ? 1.35 : 0.5), ph = d / 2 + 0.2, al = w > 0 ? d * 0.27 : 0; for (const sg of [1, -1]) { const e = sg > 0 ? v : 0.5, l = Math.hypot(d / 2 + e, al * (d / 2 + e) / (d / 2)), g = boxGeo(w + 0.7, 0.13, l, [2.4, 2.4]), inc = Math.atan2(al, d / 2); g.translate(0, 0.06, l / 2); g.rotateX(inc); if (sg < 0) g.rotateY(Math.PI); g.translate(0, H + al, 0); pon('tella', g, ['#b98f78', '#a37c68', '#c79c80'][sem % 3]); }
  for (const a of [-1, 1]) { const t = new THREE.Shape(); t.moveTo(-d / 2, 0); t.lineTo(d / 2, 0); t.lineTo(0, al); const g = new THREE.ShapeGeometry(t); g.rotateY(a * Math.PI / 2); g.translate(a * (w / 2 - 0.02), H, 0); pon(nu || !altos ? 'pedra' : 'liso', g, nu || !altos ? '#cbbfab' : cal); }
  B('pedra', 0.7, 1.7, 0.7, w * (r() < 0.5 ? 0.3 : -0.3), H + al * 0.75 + 0.4, -d * 0.12, '#a99d8b', [2, 2]); return [x, y0 + H + al + 1.3, z];
}
/* tendal con sabas que move o vento: de [x, z] a [x, z] */
function cTendal(a, b, n, alto = 1.95, vento = 1) {
  const g = cPon(new THREE.Group()), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, ya = groundH(...a), yb = groundH(...b), pau = std({ color: 0x5a4632, roughness: 1 }), tea = std({ color: 0xf6f1e6, roughness: 1, side: THREE.DoubleSide, emissive: 0xf6e8cc, emissiveIntensity: 0.1 }), T = [];
  for (const [q, y] of [[a, ya], [b, yb]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, alto + 0.5, 7), pau); m.position.set(q[0], y + alto / 2, q[1]); m.rotation.z = 0.04; m.castShadow = true; g.add(m); }
  const cae = t => lerp(ya, yb, t) + alto - Math.sin(t * Math.PI) * 0.14, cu = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => new THREE.Vector3(a[0] + dx * i / 8, cae(i / 8), a[1] + dz * i / 8))), 16, 0.008, 4), pau); g.add(cu);
  for (let i = 0; i < n; i++) { const w = l / n * 0.84, h = 1.05 + (i * 7 % 3) * 0.17, q = new THREE.PlaneGeometry(w, h, 9, 7), m = new THREE.Mesh(q, tea); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); T.push([m, (i + 0.5) / n, w, h]); }
  (CINE.on.vivos = CINE.on.vivos || []).push((dt, s) => { if (!g.visible) return; for (const [m, t, w, h] of T) { const P = m.geometry.attributes.position; for (let j = 0; j <= 7; j++) for (let k = 0; k <= 9; k++) { const u = k / 9 - 0.5, v = j / 7, e = t + u * w / l, f = v * v * vento, o = f * (0.26 + 0.2 * Math.sin(s * 1.7 + t * 9 + u * 3 - v * 2)) + 0.05 * v * Math.sin(u * 17 + s * 2.3); P.setXYZ(j * 10 + k, a[0] + dx * e - uz * o, cae(e) - v * h * (1 - f * 0.05), a[1] + dz * e + ux * o); } P.needsUpdate = true; m.geometry.computeVertexNormals(); } }); return g;
}
/* cesto de vimbio; roupa: cheo de panos */
const epCesto = (m, x, y, z, r = 0.27, roupa = 1) => { m(cil(r, r * 0.74, r * 0.8, 20, true), '#a88455', x, y + r * 0.4, z); m(cil(r * 0.72, r * 0.72, 0.012, 18), '#7a5c38', x, y + 0.01, z); for (let k = 0; k < 6; k++) m(aro(r * (0.76 + k * 0.045), 0.011), k % 2 ? '#c49a64' : '#8c6a40', x, y + 0.03 + k * r * 0.145, z, Math.PI / 2); m(aro(r * 1.03, 0.018), '#c8a068', x, y + r * 0.8, z, Math.PI / 2); if (roupa) for (let k = 0; k < 7; k++) { const a = k * 2.4, q = k ? r * 0.55 : 0; m(new THREE.SphereGeometry(r * 0.5, 9, 6).scale(1.1, 0.5, 0.9), k % 3 ? '#f1eadb' : '#d9cfba', x + Math.cos(a) * q, y + r * 0.86 + (k % 2) * 0.03, z + Math.sin(a) * q, 0.3 * Math.sin(a), a); } };

/* ---------- xestos: as mans van buscar as cousas ---------- */
const epDir = p => { const S = Math.sin(p.yaw), K = Math.cos(p.yaw); return { S, K, pt: (a, b, c) => [p.x + S * a + K * b, p.y + c * p.scale, p.z + K * a - S * b], v: (a, b, c) => [S * a + K * b, c, K * a - S * b] }; };   // adiante, á esquerda, arriba
/* bate cun martelo de mango `h` (pegado á man dereita con epMartelo) no punto T = [adiante, esquerda, arriba]. Devolve por onde vai o golpe: 0,72 é cando toca */
function epBate(p, f, T, h, forte = 1) {
  const D = epDir(p), e = f < 0.6 ? _suave(f / 0.6) : f < 0.72 ? 1 - ((f - 0.6) / 0.12) ** 2 : 0, a = lerp(-0.12, 1.5, e) * forte, t = [Math.cos(a), Math.sin(a)], q = D.pt(T[0] - t[0] * h - e * 0.16 * forte, T[1] - 0.02 - e * 0.1, T[2] + 0.05 - t[1] * h * 0.4 + e * 0.42 * forte);
  return { mundo: 1, man: 'pau', r: 0.014, p: q, d: D.v(t[1], 0, -t[0]), n: D.v(0, 1, 0), cobado: D.v(-0.6, -0.9, -0.4) };
}
const epColle = (p, T, d = [0.25, 0, -1], man = 'pau') => { const D = epDir(p); return { mundo: 1, man, r: 0.012, p: D.pt(...T), d: D.v(...d), n: D.v(0, -1, 0), cobado: D.v(-0.4, 0.8, -0.5) }; };
/* maza ou martelo: mango cara adiante e cabeza na punta */
const epMartelo = (p, h, [a, b, c], ferro = '#54565a') => cLeva(p, MAN_OSO.man[0], m => { const [x, y, z] = epMan(0); m(cil(0.013, 0.016, h + 0.12, 10), '#7a5a3a', x, y, z + h / 2 - 0.04, Math.PI / 2); m(new THREE.BoxGeometry(a, b, c), ferro, x, y, z + h); m(new THREE.BoxGeometry(a * 1.06, b * 0.14, c * 1.06), '#8a8d92', x, y + b * 0.46, z + h); m(new THREE.BoxGeometry(a * 1.06, b * 0.14, c * 1.06), '#8a8d92', x, y - b * 0.46, z + h); });

/* ---------- as lavandeiras ---------- */
/* cada unha co seu lavadoiro inclinado, a peza que fretan e un cesto ao lado */
function epLavadoiro(p, i) {
  const D = epDir(p), w = 0.52, m = (g, c, a, b, y, rx = 0) => { const q = cPon(new THREE.Mesh(g, std({ color: c, roughness: 0.96, map: epMateriais.gran || null }))); q.position.set(...D.pt(a, b, y)); q.rotation.order = 'YXZ'; q.rotation.y = p.yaw; q.rotation.x = rx; q.castShadow = q.receiveShadow = true; q.frustumCulled = false; return q; };
  const L = [xform(new THREE.BoxGeometry(w, 0.045, 0.92), 0, 0, 0)]; for (let k = 0; k < 9; k++) L.push(xform(new THREE.CylinderGeometry(0.013, 0.013, w * 0.9, 6), 0, 0.026, -0.2 + k * 0.07, 0, 0, Math.PI / 2)); for (const s of [-1, 1]) L.push(xform(new THREE.BoxGeometry(0.03, 0.09, 0.94), s * w / 2, 0.01, 0)); L.push(xform(new THREE.BoxGeometry(w * 0.9, 0.34, 0.05), 0, -0.16, -0.36, 0, 0.1));
  m(mergeGeos(L), 0xa08a6c, 0.72, 0, 0.27, 0.3);
  const c = cPon(pezaSolta(q => epCesto(q, 0, 0, 0, 0.26))), k = D.pt(-0.02 - (i % 2) * 0.2, 0.78, 0); c.position.set(k[0], groundH(k[0], k[2]), k[2]);
  const T = cPon(new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 12, 18), std({ color: [0xf4eee0, 0xe6dcc6, 0xf7f2e8, 0xd6c8ae][i % 4], roughness: 0.85, side: THREE.DoubleSide }))); T.castShadow = T.receiveShadow = true; T.frustumCulled = false; p.tea = T; p.D = D; p.sem = i * 1.9;
}
const _epAlto = a => 0.27 + 0.045 - (a - 0.72) * 0.31;        // altura do lavadoiro a `a` metros do corpo
function epLava(p, s) {
  const t = s * 3.7 + p.sem, st = Math.sin(t), a = 0.56 + st * 0.13, D = p.D = epDir(p), y = _epAlto(a) + 0.055 + Math.max(0, Math.cos(t)) * 0.03; p.inclina = 0.5 + st * 0.13; p.nod = -0.1;
  const G_ = [-1, 1].map(q => ({ mundo: 1, man: 'puno', r: 0.004, p: D.pt(a + q * 0.02, q * 0.085, y), d: D.v(0.85, -q * 0.25, -0.45), n: D.v(-0.2, 0, -1), cobado: D.v(-0.3, q * 0.9, -0.3) })); p.garra = G_;
  const P = p.tea.geometry.attributes.position; for (let j = 0; j <= 18; j++) for (let k = 0; k <= 12; k++) {
    const u = k / 12 - 0.5, v = j / 18, e = a - 0.2 + v * 0.85, cae = sstep(1.1, 1.25, e), an = 0.36 + 0.1 * v + 0.05 * Math.sin(v * 9 + p.sem), m = gau(e - a, 0.09), n = Math.sin(u * 23 + v * 6 + st * 1.2) * Math.sin(v * 21 - u * 7 + p.sem);
    const q = D.pt(e, u * an * (1 - m * 0.45), lerp(_epAlto(e) + 0.012 + 0.02 * (1 + n) + m * 0.03, 0.045 + 0.02 * Math.sin(s * 3 + v * 9 + u * 6), cae)); P.setXYZ(j * 13 + k, q[0], q[1], q[2]);
  } P.needsUpdate = true; p.tea.geometry.computeVertexNormals();
  if (Math.random() < 0.22 && st > 0.2) { const q = D.pt(a + 0.25, (Math.random() - 0.5) * 0.4, y); world.smoke.emit(q[0], q[1], q[2], D.S * 0.7 + (Math.random() - 0.5) * 0.5, 0.7 + Math.random() * 0.6, D.K * 0.7 + (Math.random() - 0.5) * 0.5, 0.035, 0.5, 0xffffff, 0.8); }
}
/* cesto na cabeza, suxeito cunha man */
function epCargaCabeza(p) { cLeva(p, OSO.testa, m => { m(aro(0.075, 0.03), '#d9cfba', 0, 1.905, 0.0, Math.PI / 2); epCesto(m, 0, 1.92, 0, 0.3); }); }
function epAnda(p, dt, v = 0.95) { p.walk = 1; p.phase += dt * v * 4.3; p.x += Math.sin(p.yaw) * v * dt; p.z += Math.cos(p.yaw) * v * dt; p.y = groundH(p.x, p.z); }

/* a vila vella á beira do río: casas nas dúas bandas entre z0 e z1. lados: 1 a do Malecón, -1 a outra */
function epVila(L, o = {}) { const P = epLote(o.sombra !== false), F = L.map(([x, z, yaw, w, d, h, k]) => epCasa(P, x, z, yaw, w, d, h, k, o)), g = P.remata(); if (o.fume !== false) (CINE.on.vivos = CINE.on.vivos || []).push(() => { if (g.visible && Math.random() < 0.2) { const f = F[Math.random() * F.length | 0]; world.smoke.emit(f[0], f[1] + 0.3, f[2], 0.35, 0.8, 0.15, 0.9, 4, o.luz ? 0x6a6660 : 0xd8d0c4, 0.3); } }); return g; }
