'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · os traxes
   Como vai vestido e que cara ten cada un dos oito veciños (TRAXES) e a xente que pasea (PASEANTES).
   As cores principais veñen de ELENCO.cores (personaxes.js): 'pel', 'pelo', 'roupa', 'baixo' e 'zapato'.
   Para cambiar unha cara, tócase `cara`; para cambiar unha prenda, a función `extra`.
   ========================================================== */
const PI2 = 6.28318530718;
/* sombreiro de palla, pucha, boina... pegados á cabeza */
const GORRO = {
  palla(H, cor, cinta) { H.disco('punto', cor, 0.062, [[0.09, 0.004, 0.7], [0.13, -0.004], [0.17, -0.006], [0.215, -0.016], [0.222, -0.012, 0.8], [0.215, -0.008], [0.16, 0.003], [0.118, 0.008], [0.112, 0.03], [0.106, 0.075], [0.09, 0.094], [0.05, 0.1], [0.0001, 0.101]], { inclina: -0.12, mod: (a, r) => r > 0.13 ? 0.012 * Math.sin(a * 2 + 0.6) * (r - 0.12) * 10 : 0 }); H.disco('tea', cinta, 0.062, [[0.1195, 0.008], [0.118, 0.022], [0.1145, 0.034], [0.11, 0.035]], { inclina: -0.12 }); },
  lazo(B, H, cor) { for (const [x, y, rz] of [[0.02, 0.012, 0.5], [0.024, -0.02, -0.4]]) B.bola('tea', ...H.pon(0.125 + x * 0.3, 0.082 + y, -0.03 + x), 0.008, 0.03, 0.017, H.T1, cor, { seg: 10, xira: [0, 0.2, rz] }); },
  boina(H, cor, lado = 1) { H.disco('tea', cor, 0.07, [[0.1, -0.022, 0.6], [0.112, -0.02, 0.8], [0.113, -0.004, 0.85], [0.13, 0.004], [0.146, 0.02], [0.142, 0.038], [0.115, 0.054], [0.06, 0.063], [0.0001, 0.065]], { inclina: -0.1, mod: (a, r) => (r - 0.09) * 0.42 * -Math.sin(a) * lado * (r > 0.12 ? 1 : 0.3) + 0.0015 * Math.sin(a * 11) * (r > 0.1 ? 1 : 0) }); H.disco('tea', cor, 0.13, [[0.005, 0.0], [0.004, 0.018], [0.0001, 0.02]], { inclina: -0.1 }); },
  /* gorro de la: canelado, con volta e pompón */
  la(B, H, cor, cor2, pom) { H.casco('punto', cor, (az, v) => { const e = lerp(0.42 - 0.12 * Math.abs(az) / 3.14, 1.5708, v), n = Math.cos(az * 26); return [e, H.tope + 0.012 + 0.022 * v * v + n * 0.0018, 0.012 * v, 0.92 + n * 0.1]; }, { nu: 104, ku: 16, kv: 5 }); H.casco('punto', cor2 || cor, (az, v) => { const e0 = 0.24 - 0.1 * Math.abs(az) / 3.14, n = Math.cos(az * 26); return [e0 + v * 0.34, H.tope + 0.012 + 0.012 * Math.sin(Math.min(1, v * 1.1 + 0.05) * 3) + n * 0.0022, 0, 0.88 + n * 0.12]; }, { nu: 104, nv: 7, ku: 16, kv: 2 }); if (pom) B.bola('punto', ...H.pon(0, 0.186, -0.012), 0.036, 0.034, 0.036, H.T1, pom, { seg: 20, mod: (a, f) => 0.1 * Math.sin(a * 9) * Math.sin(f * 11), tom: (a, f) => 0.88 + 0.14 * Math.sin(a * 9) * Math.sin(f * 11) }); },
  gorra(B, H, cor, cor2) { H.disco('tea', cor, 0.066, [[0.1, -0.014, 0.6], [0.115, -0.01, 0.85], [0.117, 0.01], [0.114, 0.035], [0.096, 0.06], [0.055, 0.075], [0.0001, 0.079]], { inclina: -0.06, fondo: 1.14 }); GORRO.viseira(B, H, 'tea', cor2 || cor, 0.054, 0.108, 0.062, 0.3, 1.0); H.disco('tea', cor2 || cor, 0.144, [[0.008, 0], [0.0001, 0.005]], { inclina: -0.06 }); },
  /* cinta de correr */
  cinta(H, cor) { H.disco('punto', cor, 0.052, [[0.1, -0.012, 0.7], [0.1135, -0.01], [0.1155, 0.002], [0.1135, 0.014], [0.1, 0.016, 0.7]], { inclina: -0.16, fondo: 1.13 }); },
  viseira(B, H, mat, cor, y, r, l, cae, ancho = 1.15) { B.rella(mat, B.n(22, 10), 5, (u, v) => { const a = (u - 0.5) * 2 * ancho, k = Math.cos((u - 0.5) * 3.1416) ** 0.7, q = v < 0.5 ? v * 2 : (1 - v) * 2, R = r + l * k * q, z = Math.cos(a) * R * 1.1; return [...H.pon(Math.sin(a) * R, y - cae * q * k * l * 10 * 0.1 - Math.abs(Math.sin(a)) * 0.004 + (v < 0.5 ? 0.003 : -0.002), z - 0.006), H.T1, cor, v < 0.5 ? 1 : 0.6]; }); },
};
const TRAXES = {
  /* ---- Dona Teresiña: neta de lavandeiras. Sombreiro de palla, blusa, toquilla, saia longa e mandil ---- */
  sabela: {
    cores: { iris: '#5f7a4a', saia: '#6a2f3f', mandil: '#efe6d2', toca: '#d8c39a' }, repouso: [-0.3, 0.4, 0.8, -0.34, -0.42, 0.8],
    garra: tr => { const y = 1.04, z = tr(0, y, 0)[2] + 0.045; return [{ p: [0.0, y + 0.008, z + 0.034], d: [1, -0.12, 0.05], n: [0, 0, -1], cobado: [-1, -0.7, -0.35], man: 'collida' }, { p: [0.005, y, z], d: [-1, -0.12, 0.05], n: [0, 0, -1], cobado: [1, -0.7, -0.35], man: 'collida' }]; },
    muller: 1, idade: 1, barriga: 0.45, peito: 1.15, encorvado: 0.5, cara: { ancho: 1.02, queixada: 0.55, queixo: 0.9, nariz: 1.0, narizA: 1.12, meixela: 1.5, riso: 1.0, idade: 1, beizo: 0.8, ollo: 1.0 },
    pelo: { lina: 'muller', grosor: 0.013, raia: 0.01, mono: [-0.035, -0.128, 0.042] }, corCella: 'pelo', pendentes: '#d9b45a', metida: 1, coloAlto: 0.02, saia: [0.17, 0.115, 11, 0.013], corS: 'saia', cenefa: [[0.27, 0.008, '#d9b566'], [0.235, 0.005, '#d9b566']], medias: '#3d2a2c', zapato: 'zoco', semCordons: 1, sola: '#8a5a30', tacon: 0.018,
    extra(B, H, U) {
      GORRO.palla(H, '#e0bf72', '#6a2f3f'); GORRO.lazo(B, H, '#6a2f3f'); PRENDA.camisa(U, 'tea', 'roupa', { tapeta: 1 });
      // toquilla de punto cruzada ao peito
      U.pano('punto', 'toca', 0, PI2, u => 1.3 - 0.1 * Math.abs(Math.sin(u * Math.PI)) + 0.05 * gau(Math.min(u, 1 - u), 0.12), u => 1.555 - 0.09 * gau(Math.min(u, 1 - u), 0.09), (u, v) => 0.034 + 0.012 * (1 - v) + 0.003 * Math.sin(u * PI2 * 11), { nu: 64, nv: 14, bordo: 1, tom: (th, y, u, v) => v < 0.12 ? 0.82 : 0.96 + 0.05 * Math.sin(v * 24) });
      for (let k = 0; k < 40; k++) { const u = (k + 0.5) / 40, y = 1.3 - 0.1 * Math.abs(Math.sin(u * Math.PI)) + 0.05 * gau(Math.min(u, 1 - u), 0.12), p = U.tr(u * PI2, y, 0.045); B.tubo('punto', [[p[0], p[1] + 0.005, p[2], 0.004, 0.004], [p[0] * 1.03, p[1] - 0.034, p[2] * 1.03, 0.0055, 0.0055]], pesoTronco(y), 'toca', { seg: 5, sub: 1, tapa: 2 }); }
      B.bola('lis', ...U.tr(0, 1.45, 0.048), 0.017, 0.013, 0.007, pesoTronco(1.45), '#3f8fa6', { seg: 14 }); B.bola('lis', ...U.tr(0, 1.45, 0.044), 0.021, 0.017, 0.006, pesoTronco(1.45), '#d9b45a', { seg: 14 });
      // mandil con peto e lazo ás costas
      B.rella('tea', B.n(20, 8), B.n(26, 12), (u, v) => { const y = lerp(1.0, 0.33, v), th = (0.5 - u) * -1.5 * (1 - v * 0.12), p = U.enSaia(th, y, 0.017 - 0.008 * Math.abs(u * 2 - 1) ** 10); return [p[0], p[1], p[2], pesoSaia(p[0], y), 'mandil', (v > 0.93 || Math.abs(u - 0.5) > 0.47) ? 0.86 : 1 - 0.06 * Math.sin(u * 19)]; });
      for (const s of [-1, 1]) B.rella('tea', 8, 7, (u, v) => { const y = lerp(0.8, 0.66, v), th = s * 0.34 + (u - 0.5) * 0.4, p = U.enSaia(th, y, 0.026 - 0.009 * Math.max(Math.abs(u * 2 - 1), v * 2 - 1) ** 8); return [p[0], p[1], p[2], pesoSaia(p[0], y), 'mandil', v < 0.18 ? 0.8 : 0.93]; });
      U.pano('tea', 'mandil', 0, PI2, 0.985, 1.024, 0.024, { nu: 40, nv: 4, bordo: 1, w: [[OSO.cadeira, 1]], tom: () => 0.9 }); for (const s of [-1, 1]) B.bola('tea', s * 0.04, 1.0, -0.142, 0.042, 0.022, 0.012, [[OSO.cadeira, 1]], 'mandil', { seg: 12, xira: [0, 0, s * 0.35] });
    },
  },
  /* ---- Breixo o Gaiteiro: camisa ancha, chaleco, faixa e a gaita ---- */
  breixo: {
    cores: { iris: '#3f6a8a', chaleco: '#3f5638', faixa: '#7a1f33', veludo: '#7a1f33' }, repouso: [-0.25, 0.42, 0.78, -0.3, -0.4, 0.96],
    // unha man enriba da outra no punteiro, co fol baixo o brazo
    garra: () => [{ p: [-0.011, 1.065, 0.313], d: [0.75, 0.05, 0.65], n: [0.65, 0, -0.75], r: 0.0125, cobado: [-1, -0.8, -0.2], man: 'frauta', fixa: 1 }, { p: [0.007, 1.155, 0.287], d: [-0.75, 0.05, 0.65], n: [-0.65, 0, -0.75], r: 0.0125, cobado: [1, -0.35, -0.2], man: 'frauta', fixa: 1 }],
    cara: { ancho: 0.96, queixada: 0.4, queixo: 1.15, nariz: 1.12, narizA: 0.95, meixela: 1.15, riso: 0.7, iris: '', cellaG: 1.15 }, corCella: 'pelo',
    pelo: { grosor: 0.016, rizo: 0.024 }, barba: { grosor: 0.007, longa: 0.008 }, bigote: { g: 0.75 }, folgada: 1.2, metida: 1, bota: 0.2, sola: '#5a3a22',
    extra(B, H, U) {
      PRENDA.camisa(U, 'tea', 'roupa'); PRENDA.chaleco(U, 'tea', 'chaleco', { botons: 5 });
      U.pano('tea', 'faixa', 0, PI2, 0.94, 1.035, (u, v) => 0.0295 + 0.0025 * Math.sin(v * 22), { nu: 44, nv: 12, bordo: 1, tom: (a, y, u, v) => 0.9 + 0.12 * Math.sin(v * 22) }); B.rella('tea', 5, 10, (u, v) => { const p = U.tr(1.15 + (u - 0.5) * 0.36, 0.96, 0.036); return [p[0] + v * 0.01, 0.98 - v * 0.27, p[2] + v * 0.012, mestura(OSO.cadeira, OSO.coxa[1], v * 0.6), 'faixa', v > 0.86 ? 1.5 : 0.95]; });
      // a gaita: fol de veludo con flocos, ronco ao ombreiro, ronquillo, punteiro e soprete
      const W = [[OSO.torso, 1]], buxo = '#3a2016', oso = '#eadfc4';
      B.bola('tea', 0.115, 1.265, 0.195, 0.175, 0.112, 0.088, W, 'veludo', { seg: 30, xira: [0.1, 0.15, 0.42], mod: (a, f) => 0.035 * Math.sin(f * 9 + a), tom: (a, f) => 0.92 + 0.12 * Math.sin(f * 9 + a) });
      const pau = (P, aneis, cor = buxo) => { B.tubo('lis', P, W, cor, { seg: 12, sub: 2, tapa: 3 }); for (const [t, r, h, c] of aneis) { const n = P.length - 1, f = t * n, i = Math.min(n - 1, f | 0), k = f - i, q = P[i].map((v, j) => lerp(v, P[i + 1][j], k)), D = [0, 1, 2].map(j => P[n][j] - P[0][j]), l = Math.hypot(...D); B.tubo('lis', [-1, -0.7, 0.7, 1].map((e, j) => [...[0, 1, 2].map(m => q[m] + D[m] / l * e * h), j % 3 ? r : r * 0.82, j % 3 ? r : r * 0.82]), W, c || oso, { seg: 14, sub: 1, tapa: 3 }); } };
      pau([[0.2, 1.33, 0.15, 0.017, 0.017], [0.245, 1.52, 0.07, 0.0165, 0.0165], [0.28, 1.68, -0.02, 0.0185, 0.0185], [0.315, 1.84, -0.11, 0.015, 0.015], [0.345, 1.98, -0.19, 0.027, 0.027], [0.355, 2.03, -0.215, 0.03, 0.03]], [[0.03, 0.028, 0.018], [0.4, 0.026, 0.012], [0.62, 0.026, 0.012], [0.97, 0.036, 0.014]]);
      pau([[0.03, 1.3, 0.27, 0.011, 0.011], [-0.06, 1.27, 0.3, 0.012, 0.012], [-0.17, 1.235, 0.32, 0.017, 0.017]], [[0.05, 0.02, 0.012], [0.95, 0.023, 0.008]]);
      pau([[0.02, 1.215, 0.27, 0.0125, 0.0125], [-0.005, 1.1, 0.305, 0.0125, 0.0125], [-0.028, 0.985, 0.335, 0.019, 0.019]], [[0.04, 0.022, 0.014], [0.97, 0.024, 0.008]]);
      pau([[0.05, 1.37, 0.235, 0.011, 0.011], [0.03, 1.5, 0.2, 0.0085, 0.0085], [0.012, 1.655, 0.148, 0.006, 0.006]], [[0.03, 0.018, 0.01]]);
      for (let k = 0; k < 22; k++) { const t = k / 21, x = lerp(0.215, 0.268, t), y = lerp(1.42, 1.655, t), z = lerp(0.115, 0.0, t); B.tubo('tea', [[x, y - 0.012, z, 0.003, 0.003], [x + 0.012, y - 0.075, z + 0.012, 0.005, 0.005]], W, k % 2 ? '#e8c34a' : 'veludo', { seg: 5, sub: 1, tapa: 2 }); }
    },
  },
  /* ---- Uxío Centella: ciclista. Maillot, casco con buracos, luvas e a mochila do anaco ---- */
  iago: {
    cores: { iris: '#3a2416' }, luvas: '#24262e', cara: { ancho: 0.96, queixada: 0.42, queixo: 1.0, nariz: 0.92, narizA: 1.1, riso: 0.9, ollo: 1.1, beizo: 1.15, meixela: 1.05 }, pelo: { grosor: 0.012, tupe: 0.014 }, manga: 'curta', bordo: 0.93, coloAlto: 0.035, corColo: 'raia', corPuno: 'raia', perna: 0.93, sola: '#f4f1ea', cordon: '#ffffff',
    extra(B, H, U) {
      for (const [y, h, c] of [[1.335, 0.026, 'raia'], [1.292, 0.008, '#e8622a']]) U.pano('tea', c, 0, PI2, y - h, y + h, 0.0125, { nu: 48, nv: 4 });
      U.pano('lis', '#d8dde0', -0.02, 0.02, 1.33, 1.575, 0.0145, { nu: 2, nv: 12 });
      // casco: cuncha con aletas e fitas
      const C = '#e8622a', E = '#24262e';
      H.casco('lis', C, (az, v) => { const A = Math.abs(az), e = lerp(0.5 - 0.24 * sstep(0.4, 2.2, A), 1.5708, v), x = Math.sin(az) * Math.cos(e), lom = Math.abs(((x * 5.2 + 9.5) % 1) - 0.5) * 2, fr = sstep(0.55, 0.8, e) * sstep(1.56, 1.3, e), k = sstep(0.62, 0.3, lom) * fr, f = k > 0.55; return [e, 0.034 + 0.007 - 0.02 * k, 0, 1, 0, -0.012 * v - (Math.cos(az) < 0 ? 0.012 * (1 - v) : 0), f ? E : C]; }, { nu: 170, nv: 34 });
      H.casco('lis', E, (az, v) => { const A = Math.abs(az), e = 0.5 - 0.24 * sstep(0.4, 2.2, A); return [e - 0.02 + v * 0.05, 0.034 - v * 0.004 + 0.004 * Math.sin(v * 3.1)]; }, { nv: 5 });
      GORRO.viseira(B, H, 'lis', E, 0.079, 0.108, 0.036, 0.3, 0.9);
      for (const s of [-1, 1]) for (const z0 of [0.045, -0.055]) B.tubo('tea', [[s * 0.112, 0.05, z0, 0.006, 0.002], [s * 0.11, -0.03, z0 * 0.45 + 0.004, 0.006, 0.002], [s * 0.088, -0.092, 0.022, 0.006, 0.002], [s * 0.03, -0.14, 0.04, 0.006, 0.002], [0, -0.143, 0.042, 0.006, 0.002]].map(q => [...H.pon(q[0], q[1], q[2]), q[3], q[4]]), H.T1, E, { seg: 6, sub: 3, ref: [1, 0, 0] });
      PRENDA.mochila(U, '#e8c34a', E, 0.27, 0.36, 0.13); B.tubo('lis', [[-0.06, 1.24, -0.295, 0.006, 0.006], [0.06, 1.24, -0.295, 0.006, 0.006]], [[OSO.torso, 1]], '#dfe5e8', { seg: 8, tapa: 3 });
      for (const s of [-1, 1]) B.tubo('tea', [[s * 0.1505, 0.6, 0.006, 0.0025, 0.03], [s * 0.147, 0.3, -0.004, 0.0025, 0.022]].map(q => q), (x, y) => pesoPerna(s, y), 'raia', { seg: 6, sub: 5, tapa: 0 });
    },
  },
  /* ---- Nuno o Retratista: pucha, lentes redondas, bigote, chaleco, gravata de lazo e chaqueta ---- */
  nuno: {
    cores: { iris: '#6a4a2a', camisa: '#f0e8d6', pucha: '#6a4a34', chaleco: '#7a3b2c' }, repouso: [-0.05, 0, 0.3, -0.22, -0.42, 1.5],
    garra: tr => [null, { p: tr(0.42, 1.155, 0.082), d: [-0.55, 0.5, 0.8], n: [-0.62, -0.5, -0.6], r: 0.011, cobado: [0.6, -1, -0.4], man: 'correa' }],      // colle a correa da carteira
    barriga: 1.15, corA: 'camisa', corManga: 'roupa', corPuno: 'roupa', brazo: 1.1, folgada: 1.08, metida: 1, perna: 1.1, cara: { ancho: 1.09, queixada: 0.75, queixo: 0.7, papo: 0.8, nariz: 1.12, narizA: 1.35, meixela: 1.45, riso: 0.5, ollo: 0.96, cellaG: 1.35 },
    pelo: { grosor: 0.011, lina: 'curto' }, bigote: { g: 1.25, punta: 1 }, lentes: ['#2a2a2a', 0.0275], sola: '#3a2a20', brillo: 1, cinto: '#3a2a20',
    extra(B, H, U) {
      PRENDA.camisa(U, 'tea', 'camisa'); PRENDA.chaleco(U, 'cadros', 'chaleco', { botons: 5 }); PRENDA.chaqueta(U, 'tea', 'roupa', { aberta: 0.72, baixo: 0.84, off: 0.026, petos: 1, petosA: 1.12, corLapela: 'roupa' });
      for (const s of [-1, 1]) B.bola('tea', ...U.tr(s * 0.215, 1.523, 0.043), 0.029, 0.018, 0.012, pesoTronco(1.53), '#2f5f6a', { seg: 12, xira: [0, s * 0.3, s * 0.12], mod: th => 0.1 * Math.sin(th * 3) }); B.bola('tea', ...U.tr(0, 1.523, 0.046), 0.012, 0.013, 0.011, pesoTronco(1.53), '#2f5f6a', { seg: 10 });
      // cadea do reloxo e correa da carteira
      B.tubo('lis', Array.from({ length: 9 }, (_, i) => { const t = i / 8, p = U.tr(lerp(0.05, 0.62, t), 1.09 - 0.045 * Math.sin(t * Math.PI), 0.026); return [...p, 0.0028, 0.0028]; }), pesoTronco(1.09), '#d9b45a', { seg: 6, sub: 2 });
      U.cintaS('tea', '#4a2f1e', [[-0.72, 1.535], [-0.45, 1.42], [0.1, 1.24], [0.72, 1.07], [1.35, 0.96]], 0.017, 0.05, 0.006); U.cintaS('tea', '#4a2f1e', [[-1.0, 1.57], [-2.2, 1.5], [-3.14, 1.33], [-4.2, 1.1], [-4.9, 0.97]], 0.017, 0.05, 0.006);
      const W = [[OSO.cadeira, 1]]; B.tubo('tea', [[0.235, 0.93, 0.0, 0.034, 0.085], [0.24, 0.83, 0.0, 0.042, 0.092], [0.238, 0.75, 0.0, 0.038, 0.088]], W, '#6a4228', { seg: 16, e: 4, tapa: 3 }); B.tubo('tea', [[0.252, 0.935, 0, 0.036, 0.088], [0.262, 0.86, 0, 0.034, 0.088], [0.264, 0.83, 0, 0.02, 0.07]], W, '#7d5236', { seg: 16, e: 4, tapa: 3 }); B.bola('lis', 0.297, 0.845, 0, 0.004, 0.01, 0.01, W, '#d9b45a', { seg: 8 });
      // pucha de cadros
      H.disco('cadros', 'pucha', 0.066, [[0.1, -0.018, 0.6], [0.117, -0.014, 0.8], [0.13, 0.006], [0.136, 0.026], [0.122, 0.045], [0.07, 0.058], [0.0001, 0.061]], { inclina: 0.1, fondo: 1.16, plano: 14, mod: (a, r) => 0.0012 * Math.sin(a * 8) + (Math.cos(a) > 0 ? -0.02 * Math.cos(a) * (r > 0.1 ? 1 : r * 9) : 0) }); GORRO.viseira(B, H, 'cadros', 'pucha', 0.052, 0.108, 0.05, 0.35, 1.05); B.bola('tea', ...H.pon(0, 0.127, 0.0), 0.007, 0.005, 0.007, H.T1, 'pucha', { seg: 8 });
    },
  },
  /* ---- Brais o Recolledor: camiñante. Gorro de la, barba, camisa de cadros e mochilón ---- */
  brais: {
    cores: { iris: '#3f7a6a', gorro: '#4f7a3f', chaleco: '#5a4632' }, repouso: [0.15, 0.3, 2.3, 0.15, -0.3, 2.3],
    garra: tr => [-1, 1].map(s => ({ p: tr(s * 0.84, 1.265, 0.072), d: [-s * 0.6, 0.12, 0.8], n: [-s * 0.8, 0, -0.6], r: 0.011, cobado: [s * 0.7, -1, -0.1], man: 'correa' })),      // as mans nas correas do mochilón
    brazo: 1.1, teaManga: 'cadros', tea: 'cadros', bordo: 0.9, perna: 1.04, cara: { ancho: 1.05, queixada: 0.8, queixo: 1.1, nariz: 1.25, narizA: 1.2, meixela: 1.15, riso: 0.8, cellaG: 1.45, ollo: 0.95 },
    pelo: { grosor: 0.016, lina: 'curto' }, barba: { grosor: 0.019, longa: 0.055 }, bigote: { g: 1.35 }, bota: 0.19, sola: '#2a2a2a', cinto: '#3a2a20',
    extra(B, H, U) {
      PRENDA.camisa(U, 'cadros', 'roupa'); PRENDA.chaqueta(U, 'tea', 'chaleco', { aberta: 0.62, baixo: 0.92, off: 0.019, lapela: 0, petos: 1, petosA: 1.02 });
      GORRO.la(B, H, 'gorro', '#efe8d8', '#efe8d8'); PRENDA.mochila(U, '#a8482c', '#3a2a20', 0.36, 0.56, 0.2, 1.27);
      // manta enrolada, cazo e o caderno de contos no peto
      const W = [[OSO.torso, 1]], zm = U.tr(Math.PI, 1.3)[2] - 0.12; B.tubo('punto', [[-0.215, 1.625, zm, 0.066, 0.066], [0.215, 1.625, zm, 0.066, 0.066]], W, '#5a7a9c', { seg: 20, sub: 2, tapa: 3, ref: [0, 1, 0] }); for (const s of [-1, 1]) { B.tubo('tea', [[s * 0.12 - 0.012, 1.625, zm, 0.069, 0.069], [s * 0.12 + 0.012, 1.625, zm, 0.069, 0.069]], W, '#3a2a20', { seg: 18, sub: 1, ref: [0, 1, 0] }); B.rella('punto', 20, 5, (u, v) => { const a = u * PI2, r = 0.06 * v; return [s * 0.2165, 1.625 + Math.sin(a) * r, zm + Math.cos(a) * r * s, W, '#5a7a9c', Math.round(v * 5) % 2 ? 0.6 : 1]; }); }
      B.tubo('lis', [[0.225, 1.12, zm, 0.045, 0.045], [0.235, 1.05, zm, 0.043, 0.043]], W, '#c9ced2', { seg: 16, sub: 2, tapa: 3 }); B.xeo('lis', xform(new THREE.TorusGeometry(0.024, 0.0045, 6, 14), 0.285, 1.085, zm), W, '#c9ced2');
      const p = U.tr(0.62, 1.36, 0.034); B.xeo('tea', xform(new THREE.BoxGeometry(0.066, 0.085, 0.016), p[0], p[1], p[2], 0.62), W, '#7a2f2a'); B.xeo('tea', xform(new THREE.BoxGeometry(0.06, 0.079, 0.018), p[0] + 0.003, p[1] + 0.003, p[2], 0.62), W, '#f2ead4');
    },
  },
  /* ---- Pablo O Ferroviario: pucha de visera, pano ao pescozo, buzo de peto e reloxo ---- */
  pablo: {
    cores: { iris: '#4a6f96', camisa: '#93a9c4', pano: '#b8322e' }, repouso: [-0.3, 0.42, 1.0, -0.34, -0.44, 1.0],
    garra: tr => { const y = 1.04, z = tr(0, y, 0)[2] + 0.045; return [{ p: [0.0, y + 0.008, z + 0.034], d: [1, -0.12, 0.05], n: [0, 0, -1], cobado: [-1, -0.7, -0.35], man: 'collida' }, { p: [0.005, y, z], d: [-1, -0.12, 0.05], n: [0, 0, -1], cobado: [1, -0.7, -0.35], man: 'collida' }]; },
    idade: 1, barriga: 0.55, encorvado: 0.35, corA: 'camisa', corManga: 'camisa', metida: 1, folgada: 1.12, perna: 1.12, cara: { ancho: 1.0, queixada: 0.6, queixo: 0.9, nariz: 1.18, narizA: 1.25, meixela: 1.5, riso: 0.9, idade: 0.9, cella: 0.6, cellaG: 1.7 },
    pelo: { grosor: 0.013, lina: 'entradas' }, barba: { grosor: 0.017, longa: 0.085 }, bigote: { g: 1.45, punta: 0.4 }, bota: 0.17, sola: '#2a2622',
    extra(B, H, U) {
      PRENDA.camisa(U, 'tea', 'camisa');
      // buzo: peto, costas e tirantes
      U.pano('tea', 'roupa', 0, PI2, 0.84, 1.06, 0.022, { nu: 48, nv: 14, tom: U.sombraT }); U.pano('tea', 'roupa', v => -0.86 + v * 0.22, v => 0.86 - v * 0.22, 1.04, 1.4, 0.0225, { nu: 24, nv: 22, bordo: 1, tom: (a, y, u, v) => v > 0.94 || Math.abs(u - 0.5) > 0.46 ? 0.8 : 1 }); U.pano('tea', 'roupa', v => Math.PI - 0.8 + v * 0.5, v => Math.PI + 0.8 - v * 0.5, 1.04, 1.34, 0.0225, { nu: 16, nv: 16 });
      for (const s of [-1, 1]) { U.cintaS('tea', 'roupa', [[s * 0.5, 1.385], [s * 0.62, 1.49], [s * 0.95, 1.56], [s * 2.0, 1.55], [s * 2.75, 1.45], [s * 3.0, 1.32]], 0.021, 0.028, 0.006); U.boton(s * 0.5, 1.375, 0.036, '#d9b45a', 0.0135); U.pano('tea', 'roupa', s * 1.45 - 0.05, s * 1.45 + 0.05, 0.86, 1.05, 0.026, { nu: 3, nv: 8, tom: () => 0.78 }); }
      U.pano('tea', 'roupa', -0.34, 0.34, 1.17, 1.31, 0.03, { nu: 10, nv: 8, bordo: 1, tom: (a, y, u, v) => v > 0.86 ? 0.72 : 0.9 }); U.pano('tea', '#e8dcc0', -0.2, -0.1, 1.25, 1.35, 0.033, { nu: 3, nv: 5 }); U.pano('lis', '#d9b45a', 0.02, 0.05, 1.27, 1.345, 0.036, { nu: 2, nv: 5 });
      B.tubo('lis', Array.from({ length: 9 }, (_, i) => { const t = i / 8, p = U.tr(lerp(0.18, 0.55, t), 1.27 + t * 0.09 - 0.05 * Math.sin(t * Math.PI), 0.037); return [...p, 0.0028, 0.0028]; }), pesoTronco(1.3), '#d9b45a', { seg: 6, sub: 2 });
      // pano ao pescozo, con nó e puntas
      PRENDA.bufanda(U, 'tea', 'pano', { cabos: 0 }); B.bola('tea', ...U.tr(0, 1.525, 0.052), 0.019, 0.017, 0.014, pesoTronco(1.52), 'pano', { seg: 12 }); for (const s of [-1, 1]) B.tubo('tea', [[...U.tr(s * 0.06, 1.515, 0.05), 0.01, 0.006], [...U.tr(s * 0.22, 1.47, 0.046), 0.023, 0.005], [...U.tr(s * 0.26, 1.425, 0.04), 0.004, 0.003]], pesoTronco(1.48), 'pano', { seg: 8, sub: 2, tapa: 3 });
      // pucha de xefe de estación
      H.disco('tea', '#1f2430', 0.066, [[0.1, -0.012, 0.6], [0.116, -0.01], [0.118, 0.004], [0.119, 0.03], [0.128, 0.044], [0.139, 0.056], [0.136, 0.063], [0.09, 0.068], [0.0001, 0.069]], { inclina: -0.1, fondo: 1.12 }); H.disco('tea', 'pano', 0.066, [[0.1185, 0.004], [0.1205, 0.006], [0.1205, 0.024], [0.1185, 0.026]], { inclina: -0.1, fondo: 1.12 }); GORRO.viseira(B, H, 'lis', '#0e0f12', 0.05, 0.111, 0.045, 0.42, 1.1);
      B.xeo('lis', xform(new THREE.CylinderGeometry(0.019, 0.019, 0.006, 20), ...H.pon(0, 0.094, 0.133), 0, 1.45), H.T1, '#d9b45a'); B.xeo('lis', xform(new THREE.TorusGeometry(0.0105, 0.0026, 6, 16), ...H.pon(0, 0.094, 0.137), 0, -0.1), H.T1, '#8a6420'); for (const s of [-1, 1]) B.bola('lis', ...H.pon(s * 0.103, 0.056, 0.068), 0.006, 0.006, 0.006, H.T1, '#d9b45a', { seg: 8 });
    },
  },
  /* ---- Dona Herminia: quiosqueira. Rizos con moño, lentes turquesa, chaqueta de punto e saia de lunares ---- */
  herminia: {
    cores: { iris: '#4a7a5a', blusa: '#f6e9ee', toca: '#ead9b4' }, repouso: [-0.16, 0.12, 1.35, -0.3, -0.42, 1.1],
    // o xornal do día, enrolado e collido coas dúas mans
    garra: () => [{ p: [-0.105, 1.062, 0.31], d: [0.25, 0.1, 1], n: [0, 1, -0.1], r: 0.031, cobado: [-1, -0.8, -0.3], man: 'tubo' }, { p: [0.105, 1.088, 0.31], d: [-0.3, -0.1, 1], n: [0, -1, -0.1], r: 0.031, cobado: [1, -0.6, -0.3], man: 'tubo' }],
    leva: { man: 0, peza(m) { const g = r => new THREE.CylinderGeometry(r, r, 0.44, 22, 1, true); m(g(0.027), '#cdc6b2', 0, 1.075, 0.31, 0, 0, -1.45); m(g(0.02), '#b8b09c', 0, 1.075, 0.31, 0, 0, -1.45); m(g(0.012), '#cdc6b2', 0, 1.075, 0.31, 0, 0, -1.45); for (const [x, w] of [[-0.02, 0.05], [0.035, 0.012], [0.052, 0.012]]) m(new THREE.CylinderGeometry(0.0276, 0.0276, w * 0.6, 22, 1, true, -0.7, 2.2), '#5a5650', x, 1.075 + x * 0.12, 0.31, 0, 0, -1.45); } },
    muller: 1, idade: 0.4, barriga: 0.9, peito: 1.5, brazo: 1.12, corA: 'blusa', tea: 'tea', teaManga: 'punto', corManga: 'roupa', corPuno: 'roupa', metida: 1, cara: { ancho: 1.08, queixada: 0.6, queixo: 0.8, papo: 0.6, nariz: 0.88, narizA: 1.2, meixela: 1.55, riso: 1.1, idade: 0.35, beizo: 1.15, ollo: 1.08 },
    pelo: { lina: 'muller', grosor: 0.018, rizo: 0.02, mono: [0.142, -0.035, 0.056] }, lentes: ['#1fa6a0', 0.029, 1], pendentes: '#e8c34a', saia: [0.42, 0.1, 8, 0.012], medias: '#8a6a5c', semCordons: 1, tacon: 0.028, sola: '#2a2a30', brillo: 1,
    extra(B, H, U) {
      PRENDA.camisa(U, 'tea', 'blusa'); PRENDA.chaqueta(U, 'punto', 'roupa', { aberta: 0.5, baixo: 0.89, off: 0.021, lapela: 0, petos: 1, petosA: 0.98, botons: 3, corBoton: '#f4e6ec' });
      for (const s of [-1, 1]) U.pano('punto', 'roupa', v => s > 0 ? 0.5 * lerp(1.1, 0.75, v) - 0.01 : PI2 - 0.5 * lerp(1.1, 0.75, v) - 0.13, v => s > 0 ? 0.5 * lerp(1.1, 0.75, v) + 0.13 : PI2 - 0.5 * lerp(1.1, 0.75, v) + 0.01, 0.89, 1.55, (u, v) => 0.034 + 0.01 * sstep(0.45, 0, v), { nu: 4, nv: 24, tom: () => 0.84 });
      // colar de contas grandes
      for (let i = 0; i < 15; i++) { const t = i / 14, a = lerp(-0.8, 0.8, t), p = U.tr(a, 1.54 - 0.115 * Math.sin(t * Math.PI) ** 0.8, 0.024); B.bola('lis', ...p, 0.0125, 0.0125, 0.0125, pesoTronco(p[1]), ['#1fa6a0', '#e8c34a', '#d8553a'][i % 3], { seg: 9 }); }
      // lunares e volante
      for (let j = 0; j < 6; j++) for (let i = 0; i < 16; i++) { const a = (i + (j % 2) / 2) / 16 * PI2, y = 0.92 - j * 0.082, c = U.enSaia(a, y, 0.0045), r = 0.0125; B.rella('tea', 8, 1, (u, v) => { const t = u * PI2, da = Math.cos(t) * r * v / 0.2, q = U.enSaia(a + da, y + Math.sin(t) * r * v, 0.005); return [...q, pesoSaia(q[0], q[1]), '#f1d9a8']; }); }
      // lapis no moño
      B.tubo('lis', [[-0.06, 0.175, -0.01, 0.0045, 0.0045], [0.1, 0.12, -0.05, 0.0045, 0.0045]].map(q => [...H.pon(q[0], q[1], q[2]), q[3], q[4]]), H.T1, '#e8a22a', { seg: 6, sub: 1, tapa: 3 }); B.bola('lis', ...H.pon(-0.064, 0.176, -0.009), 0.006, 0.006, 0.006, H.T1, '#d86a7a', { seg: 8 });
    },
  },
  /* ---- Ramiro: varredor de noite. Boina, bufanda, chaquetón con banda reflectora e luvas ---- */
  ramiro: {
    cores: { iris: '#2f1c12', bufanda: '#b07a2e', xersei: '#c9bfa6' }, repouso: [-0.1, 0.06, 0.3, -0.72, 0.12, 0.75],
    // vasoira de xesta, collida polo pau
    garra: () => [null, { p: [0.324, 1.14, 0.3], d: [-0.3, 0.2, 1], n: [-1, 0, -0.3], r: 0.0145, cobado: [0.7, -1, -0.4], man: 'pau', fixa: 1 }],
    leva: { man: 1, peza(m) {
      const X = 0.32, Z = 0.3, d = dado(9); m(new THREE.CylinderGeometry(0.0135, 0.0155, 1.36, 10), '#a87c42', X, 0.98, Z, 0, 0, -0.03); for (let k = 0; k < 46; k++) { const a = k * 2.4, r = Math.sqrt(k / 46), s = 0.09 * r; m(new THREE.CylinderGeometry(0.004, 0.0065, 0.36 + d() * 0.06, 5), ['#a8843c', '#8f6c2c', '#c09a4c'][k % 3], X + 0.02 + Math.cos(a) * s, 0.19, Z + Math.sin(a) * s * 0.75, Math.sin(a) * -r * 0.27, 0, Math.cos(a) * r * 0.36); } for (const y of [0.32, 0.36, 0.4]) m(new THREE.TorusGeometry(0.034, 0.0055, 7, 24), '#7a2f2a', X + 0.019, y, Z, Math.PI / 2);
    } },
    idade: 0.7, luvas: '#b98a4a', corA: 'xersei', tea: 'punto', teaManga: 'tea', corManga: 'roupa', corPuno: 'roupa', folgada: 1.15, brazo: 1.08, coloAlto: 0.03, perna: 1.06, cara: { ancho: 0.93, queixada: 0.62, queixo: 1.25, nariz: 1.15, narizA: 1.4, meixela: 1.2, riso: 0.65, idade: 0.8, beizo: 1.35, cellaG: 1.25 },
    pelo: { grosor: 0.01, rizo: 0.006, lina: 'curto' }, bigote: { g: 1.0 }, barbeado: 0.3, bota: 0.2, sola: '#101010',
    extra(B, H, U) {
      PRENDA.chaqueta(U, 'tea', 'roupa', { aberta: 0.34, baixo: 0.82, off: 0.026, petos: 1, petosA: 0.92, botons: 4, corBoton: '#d9b45a' }); PRENDA.bufanda(U, 'punto', 'bufanda', { cabos: 0.24 });
      const ab = 0.4; U.pano('lis', '#dfe4d0', ab, PI2 - ab, 1.085, 1.125, 0.041, { nu: 44, nv: 3 }); U.pano('lis', '#e2a53a', ab, PI2 - ab, 1.128, 1.138, 0.041, { nu: 44, nv: 1 }); U.pano('lis', '#e2a53a', ab, PI2 - ab, 1.072, 1.082, 0.041, { nu: 44, nv: 1 });
      for (const s of [-1, 1]) B.tubo('lis', [[s * 0.2135, 1.36, 0, 0.0625, 0.0655], [s * 0.2145, 1.32, 0, 0.0625, 0.0645]], pesoBrazo, '#dfe4d0', { seg: 18, sub: 1 });
      GORRO.boina(H, '#1f3f30', 1);
    },
  },
};

/* ---------- a xente que pasea: patróns que se reparten e se tinguen coas cores de cada quen ----------
   curta: manga curta (coincide co que se ve de lonxe) */
const _pz = (o, extra) => ({ ...o, extra });
/* raias a todo o redor do tronco */
const raias = (U, cor, y0, y1, n, h = 0.011) => { for (let k = 0; k < n; k++) { const y = lerp(y0, y1, k / (n - 1)); U.pano('punto', cor, 0, PI2, y - h, y + h, 0.0135, { nu: 34, nv: 2 }); } };
/* cazadora acolchada: aneis de plumas */
const plumas = (U, cor, ab = 0.16) => { U.pano('tea', cor, ab, PI2 - ab, 0.87, 1.565, (u, v, th, y) => 0.026 + 0.011 * Math.sqrt(Math.abs(Math.sin(y * 37))) + (U.saiaR ? 0.03 * sstep(1.1, 0.98, y) : 0), { nu: 44, nv: 46, tom: (th, y) => 0.78 + 0.24 * Math.sqrt(Math.abs(Math.sin(y * 37))) }); U.pano('tea', cor, 0.34, PI2 - 0.34, 1.54, 1.625, 0.032, { nu: 34, nv: 5, bordo: 1, tom: () => 0.82 }); };
/* sudadeira: carapucha caída, peto de diante e cordóns */
const sudadeira = (U, cor) => { PRENDA.bufanda(U, 'feltro', cor, { cabos: 0 }); U.pano('feltro', cor, 2.15, 4.13, 1.4, 1.56, (u, v) => 0.03 + 0.03 * Math.sin(v * 3.1), { nu: 18, nv: 8, bordo: 1, tom: () => 0.84 }); U.pano('feltro', cor, -0.62, 0.62, 0.955, 1.085, 0.021, { nu: 14, nv: 6, bordo: 1, tom: () => 0.86 }); for (const s of [-1, 1]) U.B.tubo('tea', [[...U.tr(s * 0.13, 1.52, 0.03), 0.003, 0.003], [...U.tr(s * 0.15, 1.4, 0.021), 0.003, 0.003]], pesoTronco(1.46), '#f2f2f2', { seg: 5, sub: 1, tapa: 2 }); };
/* bolso de ombreiro */
const bolso = (U, cor) => { U.cintaS('tea', cor, [[-0.9, 1.56], [-0.3, 1.38], [0.4, 1.18], [1.2, 1.02]], 0.011, 0.024, 0.005); U.B.tubo('tea', [[0.23, 0.97, 0.02, 0.028, 0.09], [0.24, 0.87, 0.02, 0.036, 0.105], [0.236, 0.8, 0.02, 0.03, 0.095]], [[OSO.cadeira, 1]], cor, { seg: 14, e: 4, tapa: 3 }); };
/* lunares na saia */
const lunares = (U, cor, y0, n, m = 13) => { for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = (i + (j % 2) / 2) / m * PI2, y = y0 - j * 0.085; U.B.rella('tea', 6, 1, (u, v) => { const t = u * PI2, q = U.enSaia(a + Math.cos(t) * 0.062 * v, y + Math.sin(t) * 0.0125 * v, 0.006); return [...q, pesoSaia(q[0], q[1]), cor]; }); } };
const PASEANTES = {
  home: [
    _pz({ cara: { queixada: 0.6 }, pelo: { grosor: 0.013, raia: 0.8 }, cinto: '#3a2a20', metida: 1 }, (B, H, U) => PRENDA.camisa(U, 'tea', 'roupa')),
    _pz({ cara: { ancho: 1.03, queixada: 0.75, nariz: 1.15 }, tea: 'punto', pelo: { grosor: 0.011, tupe: 0.012 }, barba: { grosor: 0.008, longa: 0.006 }, bigote: { g: 0.8 }, coloAlto: 0.035 }),
    _pz({ cara: { ancho: 0.96, nariz: 0.95, narizA: 1.1 }, corA: 'outra', corManga: 'roupa', corPuno: 'roupa', pelo: { grosor: 0.014, rizo: 0.018 }, folgada: 1.1 }, (B, H, U) => PRENDA.chaqueta(U, 'tea', 'roupa', { aberta: 0.36, off: 0.022, petos: 1, lapela: 0 })),
    _pz({ barriga: 0.8, cara: { ancho: 1.06, queixada: 0.8, papo: 0.7, nariz: 1.2, narizA: 1.2 }, corA: 'outra', corManga: 'roupa', corPuno: 'roupa', pelo: { grosor: 0.01, lina: 'entradas' }, lentes: ['#2a2a2e', 0.026, 1], cinto: '#2a1d14', metida: 1 }, (B, H, U) => { PRENDA.camisa(U, 'tea', 'outra'); PRENDA.chaqueta(U, 'tea', 'roupa', { aberta: 0.46, off: 0.021, petos: 1 }); }),
    _pz({ curta: 1, manga: 'curta', cara: { queixada: 0.55 }, pelo: { grosor: 0.012, tupe: 0.018 }, barbeado: 0.6 }),
    _pz({ curta: 1, manga: 'curta', cara: { ancho: 1.02, queixada: 0.7, nariz: 1.1 }, pelo: { grosor: 0.01 }, barba: { grosor: 0.013, longa: 0.02 }, bigote: { g: 1 }, metida: 0 }, (B, H, U) => PRENDA.mochila(U, 'outra', '#24262e', 0.26, 0.36, 0.12)),
    _pz({ curta: 1, manga: 'curta', barriga: 0.6, metida: 1, cinto: '#3a2a20', cara: { ancho: 1.04, nariz: 1.2 }, pelo: { grosor: 0.011, lina: 'entradas' }, bigote: { g: 1.05 } }, (B, H, U) => PRENDA.camisa(U, 'tea', 'roupa')),
    _pz({ cara: { ancho: 0.98, queixada: 0.55, nariz: 1.05 }, tea: 'punto', pelo: { grosor: 0.013, raia: -0.6 }, barbeado: 0.5, coloAlto: 0.02 }, (B, H, U) => raias(U, 'outra', 1.0, 1.42, 7)),
    _pz({ cara: { ancho: 0.97, queixada: 0.5, nariz: 0.95 }, tea: 'feltro', folgada: 1.18, perna: 1.05, pelo: { grosor: 0.011 }, sola: '#f4f1ea' }, (B, H, U) => { sudadeira(U, 'roupa'); GORRO.gorra(B, H, 'outra'); }),
    _pz({ cara: { ancho: 1.03, queixada: 0.7, nariz: 1.15 }, corA: 'outra', corManga: 'roupa', corPuno: 'roupa', folgada: 1.3, brazo: 1.1, pelo: { grosor: 0.01 }, barba: { grosor: 0.01, longa: 0.01 }, bigote: { g: 0.9 }, bota: 0.16 }, (B, H, U) => { plumas(U, 'roupa'); GORRO.la(B, H, 'outra', 'baixo'); }),
    _pz({ cara: { ancho: 0.98, queixada: 0.6, nariz: 1.05 }, corA: '#f0efe9', corManga: 'roupa', corPuno: 'roupa', pelo: { grosor: 0.011, raia: 0.7 }, metida: 1, cinto: '#1d1512', brillo: 1, sola: '#1a1512' }, (B, H, U) => { PRENDA.camisa(U, 'tea', '#f0efe9'); U.pano('lis', 'outra', v => -0.03 - 0.045 * (1 - v), v => 0.03 + 0.045 * (1 - v), 1.08, 1.53, 0.0175, { nu: 4, nv: 14 }); PRENDA.chaqueta(U, 'tea', 'roupa', { aberta: 0.36, off: 0.021, petos: 1, baixo: 0.85 }); }),
    _pz({ curta: 1, manga: 'curta', baixo: 'curto', cara: { ancho: 1.0, queixada: 0.5 }, pelo: { grosor: 0.012 }, sola: '#f4f1ea' }, (B, H, U) => { GORRO.gorra(B, H, 'baixo', 'outra'); U.pano('tea', 'outra', -0.55, 0.55, 1.22, 1.36, 0.0125, { nu: 10, nv: 5 }); }),
    _pz({ curta: 1, manga: 'curta', cara: { ancho: 1.05, queixada: 0.8, nariz: 1.2 }, barbeado: 0.7, pelo: { grosor: 0.01 }, bota: 0.2, perna: 1.08, sola: '#1c1c1c' }, (B, H, U) => { PRENDA.chaleco(U, 'tea', '#d9e233', { botons: 0 }); for (const y of [1.08, 1.2]) U.pano('lis', '#dfe4d0', 0.05, PI2 - 0.05, y - 0.02, y + 0.02, 0.0235, { nu: 40, nv: 2 }); }),
    _pz({ curta: 1, manga: 'curta', tea: 'cadros', teaManga: 'cadros', cara: { queixada: 0.6, nariz: 1.05 }, pelo: { grosor: 0.014, rizo: 0.014 }, lentes: ['#2a2a2e', 0.026] }, (B, H, U) => PRENDA.camisa(U, 'cadros', 'roupa')),
    _pz({ deporte: 1, curta: 1, manga: 'curta', baixo: 'curto', perna: 0.95, cara: { ancho: 0.95, queixada: 0.55 }, pelo: { grosor: 0.01 }, sola: '#f0f0f0' }, (B, H, U) => { GORRO.cinta(H, 'outra'); for (const s of [-1, 1]) U.pano('tea', 'outra', s * 1.45 - 0.12, s * 1.45 + 0.12, 0.93, 1.38, 0.013, { nu: 4, nv: 14 }); }),
  ],
  muller: [
    _pz({ muller: 1, cara: { ancho: 0.95, queixada: 0.35, queixo: 0.85, nariz: 0.85 }, tea: 'punto', pelo: { grosor: 0.014, raia: 0.5, melena: 0.17 }, coloAlto: 0.03 }),
    _pz({ muller: 1, cara: { ancho: 0.98, queixada: 0.4, nariz: 0.9, beizo: 1.15 }, corA: 'outra', corManga: 'roupa', corPuno: 'roupa', pelo: { grosor: 0.013, coleta: 0.13 }, pendentes: '#d9b45a' }, (B, H, U) => PRENDA.chaqueta(U, 'tea', 'roupa', { aberta: 0.44, off: 0.019, baixo: 0.86 })),
    _pz({ muller: 1, metida: 1, cara: { ancho: 0.97, nariz: 0.88, meixela: 1.2 }, pelo: { grosor: 0.016, raia: -0.6, melena: 0.1, recta: 1 }, saia: [0.4, 0.09, 8, 0.012], medias: '#3a3034', semCordons: 1, bota: 0.24 }, (B, H, U) => PRENDA.camisa(U, 'tea', 'roupa')),
    _pz({ muller: 1, cara: { ancho: 1.0, queixada: 0.45, nariz: 0.95 }, pelo: { grosor: 0.017, rizo: 0.026, melena: 0.09, ondas: 1 }, solta: 0.5, lentes: ['#7a2f3a', 0.0265], perna: 1.02 }, (B, H, U) => PRENDA.bufanda(U, 'punto', 'outra', { cabos: 0.22 })),
    _pz({ curta: 1, manga: 'curta', muller: 1, cara: { ancho: 0.95, queixada: 0.35, nariz: 0.85 }, pelo: { grosor: 0.013, raia: 0.7, melena: 0.2, ondas: 1 } }),
    _pz({ curta: 1, manga: 'curta', muller: 1, metida: 1, cara: { nariz: 0.9, beizo: 1.2 }, pelo: { grosor: 0.012, mono: [0.11, -0.09, 0.04] }, saia: [0.36, 0.13, 10, 0.014], corS: 'roupa', medias: null, semCordons: 1, pendentes: '#e8e4dc' }, (B, H, U) => U.pano('tea', 'outra', 0, PI2, 0.99, 1.03, 0.019, { nu: 36, nv: 3, bordo: 1 })),
    _pz({ curta: 1, manga: 'curta', muller: 1, cara: { ancho: 1.02, meixela: 1.2 }, pelo: { grosor: 0.013, trenza: 1, raia: 0.01 }, barriga: 0.3 }, (B, H, U) => { U.cintaS('tea', 'outra', [[-0.9, 1.56], [-0.3, 1.38], [0.4, 1.18], [1.2, 1.02]], 0.012, 0.018, 0.005); B.tubo('tea', [[0.225, 0.96, 0.02, 0.03, 0.085], [0.235, 0.84, 0.02, 0.038, 0.1], [0.23, 0.78, 0.02, 0.03, 0.09]], [[OSO.cadeira, 1]], 'outra', { seg: 14, e: 4, tapa: 3 }); }),
    _pz({ muller: 1, metida: 1, cara: { ancho: 0.96, queixada: 0.38, nariz: 0.9 }, tea: 'punto', corA: 'outra', corManga: 'roupa', corPuno: 'roupa', folgada: 1.08, pelo: { grosor: 0.014, raia: 0.6, melena: 0.13, recta: 1 }, saia: [0.5, 0.055, 4, 0.008], corS: 'roupa', medias: '#26242a', semCordons: 1, bota: 0.3 }, (B, H, U) => { PRENDA.chaqueta(U, 'tea', 'roupa', { aberta: 0.24, off: 0.02, baixo: 0.98, botons: 3, corBoton: '#2a2018' }); U.pano('lis', '#3a2a20', 0, PI2, 1.0, 1.035, 0.042, { nu: 40, nv: 3, bordo: 1 }); }),
    _pz({ muller: 1, cara: { ancho: 0.98, queixada: 0.4, nariz: 0.92, meixela: 1.15 }, corA: 'outra', corManga: 'roupa', corPuno: 'roupa', folgada: 1.28, pelo: { grosor: 0.013, melena: 0.15 }, bota: 0.24 }, (B, H, U) => { plumas(U, 'roupa'); GORRO.la(B, H, 'outra', 'outra', '#f0ebe0'); }),
    _pz({ muller: 1, cara: { ancho: 0.96, queixada: 0.42, beizo: 1.2 }, corA: '#f0ebe0', corManga: 'roupa', corPuno: 'roupa', teaManga: 'lis', perna: 0.96, pelo: { grosor: 0.012, raia: 0.7, melena: 0.08, recta: 1 }, bota: 0.17, pendentes: '#d8dce0' }, (B, H, U) => { PRENDA.chaqueta(U, 'lis', 'roupa', { aberta: 0.46, off: 0.018, baixo: 0.965 }); bolso(U, 'outra'); }),
    _pz({ muller: 1, tea: 'punto', cara: { ancho: 0.97, queixada: 0.36, nariz: 0.86 }, pelo: { grosor: 0.013, coleta: 0.15 }, campa: 1.25, sola: '#f4f1ea' }, (B, H, U) => { raias(U, 'outra', 1.0, 1.42, 8, 0.009); bolso(U, '#6a4228'); }),
    _pz({ curta: 1, manga: 'curta', muller: 1, metida: 1, cara: { ancho: 0.97, queixada: 0.36, nariz: 0.88, meixela: 1.2 }, pelo: { grosor: 0.014, melena: 0.16, ondas: 1 }, saia: [0.34, 0.14, 11, 0.014], corS: 'roupa', medias: null, semCordons: 1, sola: '#c8a878' }, (B, H, U) => { lunares(U, 'outra', 0.9, 6); U.pano('tea', 'outra', 0, PI2, 1.0, 1.03, 0.022, { nu: 36, nv: 3, bordo: 1 }); GORRO.palla(H, '#e6cf94', 'outra'); }),
    _pz({ curta: 1, manga: 'curta', muller: 1, baixo: 'curto', cara: { ancho: 0.96, queixada: 0.36, nariz: 0.86 }, pelo: { grosor: 0.013, mono: [0.12, -0.08, 0.042] }, lentes: ['#1c1c22', 0.029, 1], sola: '#f4f1ea' }, (B, H, U) => bolso(U, 'outra')),
    _pz({ curta: 1, manga: 'curta', muller: 1, corA: 'outra', corManga: 'outra', corPuno: 'outra', corB: 'roupa', cara: { ancho: 0.98, queixada: 0.38, nariz: 0.9 }, pelo: { grosor: 0.015, rizo: 0.022, melena: 0.05 }, folgada: 1.05, perna: 1.04 }, (B, H, U) => { U.pano('tea', 'roupa', 0, PI2, 0.88, 1.05, 0.017, { nu: 40, nv: 8 }); U.pano('tea', 'roupa', -0.72, 0.72, 1.04, 1.34, 0.019, { nu: 18, nv: 14, bordo: 1 }); for (const s of [-1, 1]) { U.cintaS('tea', 'roupa', [[s * 0.5, 1.33], [s * 0.66, 1.47], [s * 0.98, 1.56], [s * 2.1, 1.54], [s * 2.7, 1.4], [s * 2.9, 1.05]], 0.018, 0.018, 0.005); U.boton(s * 0.48, 1.31, 0.03, '#d9b45a', 0.011); } }),
    _pz({ deporte: 1, curta: 1, manga: 'curta', muller: 1, perna: 0.92, cara: { ancho: 0.95, queixada: 0.36, nariz: 0.86 }, pelo: { grosor: 0.012, coleta: 0.16 }, sola: '#f0f0f0' }, (B, H, U) => { GORRO.cinta(H, 'outra'); for (const s of [-1, 1]) U.pano('tea', 'outra', s * 1.45 - 0.1, s * 1.45 + 0.1, 0.93, 1.38, 0.013, { nu: 4, nv: 14 }); }),
  ],
  avo: [
    _pz({ idade: 1, encorvado: 0.7, barriga: 0.5, tea: 'punto', cara: { idade: 1, nariz: 1.2, narizA: 1.2, meixela: 1.2, cellaG: 1.4 }, pelo: { grosor: 0.01, lina: 'entradas' }, perna: 1.06 }, (B, H, U) => { PRENDA.chaqueta(U, 'punto', 'roupa', { aberta: 0.3, off: 0.019, lapela: 0, petos: 1, botons: 4 }); GORRO.boina(H, '#24262c', -1); }),
    _pz({ idade: 1, encorvado: 0.5, corA: 'outra', corManga: 'roupa', corPuno: 'roupa', cara: { ancho: 0.97, idade: 1, nariz: 1.25, cellaG: 1.5 }, pelo: { grosor: 0.012, lina: 'calvo' }, bigote: { g: 1.2 }, lentes: ['#6a5a3a', 0.0255] }, (B, H, U) => { PRENDA.camisa(U, 'tea', 'outra'); PRENDA.chaqueta(U, 'tea', 'roupa', { aberta: 0.44, off: 0.021, petos: 1 }); }),
    _pz({ curta: 1, manga: 'curta', idade: 1, encorvado: 0.4, barriga: 0.9, metida: 1, cinto: '#3a2a20', cara: { ancho: 1.05, idade: 0.9, nariz: 1.2, papo: 0.7 }, pelo: { grosor: 0.01, lina: 'calvo' } }, (B, H, U) => PRENDA.camisa(U, 'cadros', 'roupa')),
    _pz({ idade: 1, encorvado: 0.5, corA: 'outra', corManga: 'roupa', corPuno: 'roupa', folgada: 1.1, cara: { idade: 1, ancho: 1.02, nariz: 1.25, cellaG: 1.4 }, pelo: { grosor: 0.01, lina: 'calvo' }, bigote: { g: 1.1 } }, (B, H, U) => { PRENDA.chaqueta(U, 'tea', 'roupa', { aberta: 0.26, off: 0.026, baixo: 0.83, petos: 1, botons: 3 }); PRENDA.bufanda(U, 'punto', 'outra', { cabos: 0.2 }); H.disco('cadros', 'baixo', 0.066, [[0.1, -0.018, 0.6], [0.117, -0.014, 0.8], [0.13, 0.006], [0.134, 0.024], [0.12, 0.042], [0.07, 0.055], [0.0001, 0.058]], { inclina: 0.1, fondo: 1.14, plano: 14 }); GORRO.viseira(B, H, 'cadros', 'baixo', 0.052, 0.108, 0.045, 0.35, 1.05); }),
    _pz({ curta: 1, manga: 'curta', idade: 1, encorvado: 0.5, barriga: 0.6, metida: 1, cinto: '#3a2a20', cara: { idade: 1, nariz: 1.2 }, pelo: { grosor: 0.01, lina: 'entradas' }, lentes: ['#6a5a3a', 0.0255] }, (B, H, U) => { PRENDA.camisa(U, 'tea', 'roupa'); GORRO.palla(H, '#d9c08a', '#3a2a20'); }),
  ],
  avoa: [
    _pz({ muller: 1, idade: 1, encorvado: 0.7, barriga: 0.5, tea: 'punto', cara: { ancho: 1.02, idade: 1, meixela: 1.4, nariz: 1.0, narizA: 1.1, beizo: 0.8 }, pelo: { grosor: 0.016, rizo: 0.016 }, saia: [0.38, 0.05, 6, 0.008], medias: '#8a7468', semCordons: 1, pendentes: '#d9b45a' }, (B, H, U) => PRENDA.chaqueta(U, 'punto', 'roupa', { aberta: 0.36, off: 0.018, lapela: 0, petos: 1 })),
    _pz({ muller: 1, idade: 1, encorvado: 0.4, cara: { idade: 0.9, meixela: 1.3, beizo: 0.85 }, pelo: { grosor: 0.014, raia: 0.5, mono: [-0.02, -0.13, 0.036] }, lentes: ['#7a5a3a', 0.026], solta: 0.4 }, (B, H, U) => PRENDA.bufanda(U, 'tea', 'outra', { cabos: 0.2 })),
    _pz({ curta: 1, manga: 'curta', muller: 1, idade: 1, encorvado: 0.5, barriga: 0.6, metida: 1, cara: { ancho: 1.04, idade: 0.9, meixela: 1.4 }, pelo: { grosor: 0.015, rizo: 0.014 }, saia: [0.36, 0.08, 9, 0.012], corS: 'roupa', medias: '#a58a78', semCordons: 1 }),
    _pz({ muller: 1, idade: 1, encorvado: 0.5, barriga: 0.4, corA: 'outra', corManga: 'roupa', corPuno: 'roupa', folgada: 1.12, cara: { ancho: 1.0, idade: 1, meixela: 1.3, beizo: 0.9 }, pelo: { grosor: 0.017, rizo: 0.012 }, saia: [0.4, 0.05, 4, 0.006], corS: 'roupa', metida: 1, medias: '#6a5850', semCordons: 1, bota: 0.16, pendentes: '#e8e4dc' }, (B, H, U) => { PRENDA.chaqueta(U, 'tea', 'roupa', { aberta: 0.2, off: 0.022, baixo: 0.94, botons: 3 }); PRENDA.bufanda(U, 'tea', 'outra', { cabos: 0.16 }); }),
  ],
  neno: [
    _pz({ neno: 1, testa: 1.42, curta: 1, manga: 'curta', cara: { ancho: 1.02, queixada: 0.45, queixo: 0.6, nariz: 0.62, meixela: 1.6, ollo: 1.18, riso: 1, cellaG: 0.8 }, pelo: { grosor: 0.014, tupe: 0.012 } }, (B, H, U) => U.pano('tea', 'outra', 0, PI2, 1.25, 1.32, 0.0125, { nu: 40, nv: 3 })),
    _pz({ neno: 1, muller: 1, testa: 1.42, cara: { ancho: 1.02, queixada: 0.4, queixo: 0.6, nariz: 0.6, meixela: 1.6, ollo: 1.18, riso: 1 }, pelo: { grosor: 0.013, raia: 0.01, trenza: 2 }, saia: [0.44, 0.1, 9, 0.014], medias: '#e8dccf', semCordons: 1 }),
    _pz({ neno: 1, testa: 1.42, tea: 'punto', cara: { ancho: 1.03, queixo: 0.6, nariz: 0.65, meixela: 1.6, ollo: 1.15, riso: 1, cellaG: 0.8 }, pelo: { grosor: 0.015, rizo: 0.02 } }),
    _pz({ neno: 1, testa: 1.42, tea: 'feltro', folgada: 1.15, cara: { ancho: 1.02, queixo: 0.6, nariz: 0.62, meixela: 1.6, ollo: 1.16, riso: 1, cellaG: 0.8 }, pelo: { grosor: 0.014, raia: 0.6 }, sola: '#f4f1ea' }, (B, H, U) => { sudadeira(U, 'roupa'); PRENDA.mochila(U, 'outra', '#24262e', 0.3, 0.38, 0.14); }),
    _pz({ neno: 1, muller: 1, testa: 1.42, curta: 1, manga: 'curta', baixo: 'curto', cara: { ancho: 1.02, queixada: 0.4, queixo: 0.6, nariz: 0.6, meixela: 1.6, ollo: 1.18, riso: 1 }, pelo: { grosor: 0.013, coleta: 0.13 }, sola: '#f4f1ea' }, (B, H, U) => { GORRO.gorra(B, H, 'outra'); raias(U, 'outra', 1.02, 1.4, 5); }),
  ],
};
