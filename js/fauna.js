'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · cisnes, ocas, corvos mariños, lontras e cangrexos
   Segundo as fotos de Oscar: cisnes e ocas no Malecón, corvos mariños
   pousados en troncos no Parque dos Condes e dúas lontras no río,
   a carón do Club Fluvial, con cangrexos americanos ao pé da presa (js/presa.js). Coma as garzas (js/aves.js), viven sempre no
   seu sitio: non aparecen nin desaparecen á vista.
   ========================================================== */
const FAUNA = { on: false };
/* unha ave de auga. D trae as medidas de cada postura p (0, 1 e 2) */
function palmipede(p, fino, D) {
  const S = fino ? 12 : 8, sub = fino ? 3 : 2, L = [], pon = (g, t = 0) => L.push([g, t]), B = D.B[p], K = D.K[p], dir = D.dir[p], [h, z] = K[K.length - 3], v = (a, b) => [h + dir[0] * a + dir[1] * b, z + dir[1] * a - dir[0] * b];
  pon(avTubo(B, D.corB, S, 0, sub)); pon(avTubo(K, D.corK, S, 0, sub + 1));
  for (const [P, cor] of D.peteiro) pon(avTubo(P.map(([a, b, rx, ry]) => [...v(a, b), rx, ry]), cor, 8, 0, 2));
  { const [a, b] = v(...D.ollo); for (const g of avOllo(a, b, D.ollo[2], D.ollo[3], D.ollo[4])) pon(g); }
  const anel = t => avAnel(B, t), A = D.ala;
  for (const s of [-1, 1]) pon(avAla(s, fino ? 9 : 6, fino ? 5 : 3, (t, w) => {
    if (p === A.aberta) return A.punto(t, w);
    const q = anel(lerp(A.t0, A.t1, t)), a = 0.06 + w * (A.baixa - t * 0.75), e = A.e || 1.08; return [Math.sin(a) * q[2] * e + 0.004, q[0] + Math.cos(a) * q[3] * e + 0.006 + (A.alza || 0) * Math.sin(t * 2.6), q[1]];
  }, A.cor), 1);
  for (const s of [-1, 1]) pon(avTubo(D.patas[p], () => D.corPata, 6, s * D.pataX, 1), y => (s > 0 ? 2 : 3) + 0.9 * clamp(1 - y / D.pataY, 0.02, 1));
  return L;
}
const abertaAla = (y, z, L, ch) => (t, w) => { const c = ch * (1 - 0.35 * t * t) * Math.sqrt(Math.max(0.05, 1 - Math.max(0, t - 0.7) ** 2 * 10)); return [0.07 + t * L, y + 0.03 * Math.sin(w * 2.6), z + 0.1 * Math.sin(Math.min(1, t * 1.7) * 2.2) - 0.2 * t * t - w * c]; };
/* cisne: y = 0 é a liña da auga. 0 aboiando · 1 coas ás abertas · 2 coa cabeza na auga */
const CISNE = {
  B: [[[0.25, -0.68, 0.02, 0.012], [0.19, -0.52, 0.1, 0.07], [0.14, -0.26, 0.2, 0.17], [0.13, 0.04, 0.235, 0.205], [0.15, 0.28, 0.17, 0.165], [0.22, 0.4, 0.085, 0.1]], [[0.2, -0.68, 0.02, 0.012], [0.17, -0.52, 0.1, 0.07], [0.17, -0.26, 0.2, 0.17], [0.22, 0.02, 0.235, 0.205], [0.32, 0.23, 0.17, 0.165], [0.42, 0.34, 0.085, 0.1]], [[0.25, -0.68, 0.02, 0.012], [0.19, -0.52, 0.1, 0.07], [0.14, -0.26, 0.2, 0.17], [0.13, 0.04, 0.235, 0.205], [0.14, 0.28, 0.17, 0.165], [0.17, 0.41, 0.085, 0.1]]],
  K: [[[0.19, 0.35, 0.09, 0.11], [0.36, 0.46, 0.058], [0.52, 0.43, 0.046], [0.68, 0.34, 0.041], [0.82, 0.32, 0.04], [0.905, 0.385, 0.044], [0.905, 0.465, 0.05, 0.048], [0.88, 0.53, 0.036, 0.034], [0.865, 0.56, 0.026, 0.024]], [[0.39, 0.29, 0.09, 0.11], [0.55, 0.42, 0.058], [0.68, 0.49, 0.046], [0.8, 0.53, 0.041], [0.92, 0.56, 0.04], [1, 0.62, 0.044], [1.01, 0.7, 0.05, 0.048], [0.99, 0.765, 0.036, 0.034], [0.98, 0.795, 0.026, 0.024]], [[0.16, 0.36, 0.09, 0.11], [0.27, 0.54, 0.058], [0.22, 0.69, 0.046], [0.08, 0.79, 0.041], [-0.08, 0.84, 0.04], [-0.2, 0.86, 0.044], [-0.27, 0.89, 0.05, 0.048], [-0.33, 0.93, 0.036, 0.034], [-0.355, 0.95, 0.026, 0.024]]],
  dir: [[-0.36, 0.93], [-0.28, 0.96], [-0.86, 0.5]], corB: (u, a) => a > 2 ? '#c9cac4' : '#efeee8', corK: u => u > 0.93 ? '#1a1918' : '#f0efe8',
  peteiro: [[[[0.06, 0.004, 0.026, 0.026], [0.1, 0.004, 0.022, 0.019], [0.17, 0, 0.021, 0.01], [0.195, -0.004, 0.012, 0.006]], (u, a) => u > 0.88 ? '#2a211c' : a > 2.4 ? '#a8491c' : '#e8722a'], [[[0.05, 0.02, 0.014, 0.012], [0.07, 0.036, 0.017, 0.016], [0.09, 0.024, 0.008, 0.006]], () => '#1a1918']],
  ollo: [0.035, 0.014, 0.04, 0.009, '#1c1712'], pataX: 0.08, pataY: 0.1, corPata: '#2a2a2a', patas: [0, 1, 2].map(() => [[0.02, -0.2, 0.02], [-0.12, -0.3, 0.014], [-0.2, -0.36, 0.05, 0.01]]),
  ala: { aberta: 1, t0: 0.84, t1: 0.03, baixa: 1.55, e: 1.12, alza: 0.035, punto: abertaAla(0.34, 0.16, 1.05, 0.4), cor: (t, w) => w > 0.7 ? '#d8d8d2' : t > 0.8 ? '#dfdfd9' : '#f2f1ec' },
};
/* oca: pés en y = 0. 0 de pé · 1 coas ás abertas e o pescozo estirado · 2 pacendo */
const oca = gris => ({
  B: [[[0.4, -0.43, 0.02, 0.012], [0.35, -0.31, 0.09, 0.075], [0.3, -0.08, 0.158, 0.155], [0.32, 0.12, 0.15, 0.155], [0.38, 0.25, 0.09, 0.105]], [[0.36, -0.43, 0.02, 0.012], [0.34, -0.31, 0.09, 0.075], [0.32, -0.08, 0.158, 0.155], [0.35, 0.12, 0.15, 0.155], [0.4, 0.25, 0.09, 0.105]], [[0.44, -0.41, 0.02, 0.012], [0.4, -0.3, 0.09, 0.075], [0.33, -0.08, 0.158, 0.155], [0.3, 0.12, 0.15, 0.155], [0.29, 0.25, 0.09, 0.105]]],
  K: [[[0.36, 0.21, 0.09, 0.105], [0.47, 0.29, 0.056], [0.58, 0.3, 0.044], [0.68, 0.29, 0.041], [0.77, 0.3, 0.043], [0.815, 0.35, 0.05, 0.049], [0.805, 0.4, 0.043, 0.041], [0.795, 0.43, 0.032, 0.032]], [[0.39, 0.21, 0.09, 0.105], [0.46, 0.33, 0.056], [0.52, 0.43, 0.044], [0.57, 0.53, 0.041], [0.62, 0.61, 0.043], [0.64, 0.67, 0.05, 0.049], [0.625, 0.72, 0.043, 0.041], [0.615, 0.75, 0.032, 0.032]], [[0.29, 0.21, 0.09, 0.105], [0.29, 0.35, 0.056], [0.24, 0.45, 0.044], [0.17, 0.51, 0.041], [0.115, 0.55, 0.043], [0.085, 0.6, 0.05, 0.049], [0.06, 0.65, 0.043, 0.041], [0.045, 0.675, 0.032, 0.032]]],
  dir: [[-0.2, 0.98], [-0.2, 0.98], [-0.42, 0.91]], corB: gris ? (u, a) => u < 0.24 || a > 2.5 && u < 0.6 ? '#dcd8ce' : a > 1.9 ? '#8d8375' : Math.sin(u * 60) > 0.2 ? '#5d5348' : '#75695b' : (u, a) => a > 2.2 ? '#cfcec7' : '#efeee8', corK: gris ? (u, a) => Math.sin(a * 9 + u * 6) > 0.4 && u < 0.7 ? '#7d7061' : '#685c4f' : () => '#f0efe8',
  peteiro: [[[[0.035, 0, 0.032, 0.035], [0.075, -0.001, 0.027, 0.027], [0.125, -0.006, 0.022, 0.014], [0.15, -0.012, 0.012, 0.006]], (u, a) => a > 2.5 ? '#c65f1c' : '#ee7f28']],
  ollo: [0.012, 0.016, 0.043, 0.0095, gris ? '#d9762a' : '#5b7fa0'], pataX: 0.065, pataY: 0.2, corPata: '#ea7a26', patas: [0, 1, 2].map(p => p === 1 ? [[0.2, -0.02, 0.026], [0.09, -0.03, 0.016], [0.014, -0.01, 0.015], [0.008, 0.09, 0.045, 0.006]] : [[0.2, -0.02, 0.026], [0.09, -0.02, 0.016], [0.014, 0, 0.015], [0.008, 0.1, 0.045, 0.006]]),
  ala: { aberta: 1, t0: 0.8, t1: 0.02, baixa: 1.5, e: 1.07, punto: abertaAla(0.45, 0.16, 0.72, 0.32), cor: gris ? (t, w) => w > 0.75 || t > 0.8 ? '#3f3730' : Math.round(t * 9) % 2 ? '#6d6153' : '#54493e' : (t, w) => w > 0.7 ? '#d6d6cf' : '#f0efe9' },
});
/* corvo mariño: 0 pousado ergueito · 1 nadando (y = 0, a auga) · 2 pousado coas ás abertas, secándoas ao sol */
const CORVO = (() => {
  const B0 = [[0.0, -0.35, 0.055, 0.012], [0.12, -0.23, 0.062, 0.03], [0.24, -0.11, 0.1, 0.085], [0.37, 0.0, 0.115, 0.115], [0.48, 0.08, 0.085, 0.09], [0.56, 0.12, 0.05, 0.056]], K0 = [[0.54, 0.11, 0.05, 0.058], [0.64, 0.15, 0.038], [0.73, 0.135, 0.033], [0.81, 0.125, 0.031], [0.875, 0.15, 0.034], [0.9, 0.2, 0.037], [0.895, 0.245, 0.03], [0.89, 0.27, 0.021]];
  return {
    B: [B0, [[0.03, -0.52, 0.055, 0.012], [0.02, -0.38, 0.062, 0.03], [0.0, -0.2, 0.1, 0.075], [-0.01, 0.0, 0.115, 0.1], [0.01, 0.15, 0.085, 0.085], [0.05, 0.24, 0.05, 0.056]], B0], K: [K0, [[0.04, 0.22, 0.05, 0.058], [0.14, 0.29, 0.038], [0.24, 0.285, 0.033], [0.33, 0.275, 0.031], [0.4, 0.3, 0.034], [0.425, 0.35, 0.037], [0.425, 0.395, 0.03], [0.42, 0.42, 0.021]], K0],
    dir: [[0.1, 0.99], [0.06, 1], [0.1, 0.99]], corB: (u, a) => a > 2 ? '#171b20' : Math.sin(u * 40) * Math.cos(a * 7) > 0.35 ? '#4a5256' : '#2a3238', corK: (u, a) => u > 0.8 && a > 1.7 ? '#e88a22' : u > 0.72 && a > 2.2 ? '#cfc8b6' : '#222a31',
    peteiro: [[[[0.03, -0.002, 0.021, 0.023], [0.07, 0, 0.014, 0.014], [0.135, 0.002, 0.009, 0.009], [0.155, -0.004, 0.006, 0.01], [0.157, -0.018, 0.002, 0.003]], (u, a) => u < 0.3 ? '#e88a22' : a < 1.2 ? '#5c5a56' : '#b9b3a4']],
    ollo: [0.0, 0.013, 0.031, 0.0085, '#2fa58c'], pataX: 0.05, pataY: 0.2, corPata: '#16181a', patas: [[[0.22, 0, 0.03], [0.1, 0.01, 0.015], [0.014, 0.02, 0.013], [0.008, 0.1, 0.035, 0.006]], [[-0.05, -0.2, 0.03], [-0.1, -0.3, 0.015], [-0.13, -0.36, 0.013], [-0.14, -0.44, 0.035, 0.006]], [[0.22, 0, 0.03], [0.1, 0.01, 0.015], [0.014, 0.02, 0.013], [0.008, 0.1, 0.035, 0.006]]],
    ala: { aberta: 2, t0: 0.82, t1: 0.12, baixa: 1.7, e: 1.08, punto: (t, w) => { const c = 0.31 * (1 - 0.3 * t * t) * (w === 1 ? 1 - 0.1 * (Math.round(t * 9) % 2) : 1); return [0.06 + t * 0.58, 0.5 + 0.13 * Math.sin(t * 2.3) - 0.07 * t - w * c, 0.07 - w * 0.09 - t * 0.05]; }, cor: (t, w) => w > 0.75 ? '#1d2024' : (Math.round(t * 9) + Math.round(w * 5)) % 2 ? '#675c4c' : '#40392f' },
  };
})();
function lontraXeo(p, fino) {
  const L = [], P = [[0, -0.8, 0.012, 0.01], [0, -0.62, 0.03, 0.022], [0, -0.44, 0.05, 0.04], [0, -0.31, 0.078, 0.07], [0, -0.15, 0.115, 0.1], [0, 0.05, 0.116, 0.105], [0.012, 0.22, 0.095, 0.088], [0.028, 0.33, 0.076, 0.07], [0.046, 0.42, 0.081, 0.066], [0.042, 0.49, 0.068, 0.052], [0.024, 0.55, 0.045, 0.034], [0.018, 0.578, 0.014, 0.014]];
  const alza = (y, z) => p === 2 ? y + Math.max(0, z - 0.12) * 0.42 - Math.max(0, -0.2 - z) * 0.22 : y;      // 2: coa cabeza fóra da auga
  for (const q of P) q[0] = alza(q[0], q[1]);
  L.push([avTubo(P, (u, a) => u > 0.985 ? '#15100e' : a > (u > 0.72 ? 1.75 : 2.2) && u > 0.3 ? '#a98a68' : a < 0.8 ? '#5f422e' : '#755339', fino ? 12 : 8, 0, fino ? 3 : 2), 4]);
  for (const g of avOllo(alza(0.075, 0.5), 0.5, 0.05, 0.011, '#120c0a')) L.push([g, 4]);
  for (const s of [-1, 1]) {
    L.push([colorize(xform(new THREE.SphereGeometry(0.02, 7, 5), s * 0.072, alza(0.092, 0.4), 0.4, 0, 0, 0, 0.9, 1, 0.5), '#3d291d'), 4]);
    for (const [z, x] of [[0.2, 0.085], [-0.2, 0.09]]) L.push([avTubo([[-0.04, z, 0.034], [-0.1, z - 0.06, 0.025], [-0.13, z - 0.13, 0.036, 0.01]], () => '#46301f', 6, s * x, 1), 4]);
    if (fino) for (let i = 0; i < 2; i++) L.push([xform(avTubo([[0, 0, 0.0018], [0.012 - i * 0.02, 0.12, 0.0008]], () => '#d8ccb8', 3, 0, 1), s * 0.04, alza(0.02 - i * 0.01, 0.53), 0.53, s * (1.15 + i * 0.25)), 4]);
  }
  return L;
}
/* tubo por puntos calquera [x, y, z, raio, esmagado] */
function faTubo(P, cor, seg = 6) {
  const V = [], N = [], C = [], I = [], t = new THREE.Vector3(), l = new THREE.Vector3(), a = new THREE.Vector3(), n = P.length - 1;
  P.forEach((p, i) => {
    const q = P[Math.max(0, i - 1)], w = P[Math.min(n, i + 1)]; t.set(w[0] - q[0], w[1] - q[1], w[2] - q[2]).normalize(); l.set(t.z, 0, -t.x); if (l.lengthSq() < 0.01) l.set(1, 0, 0); l.normalize(); a.crossVectors(t, l);
    for (let j = 0; j <= seg; j++) { const g = j / seg * Math.PI * 2, s = Math.sin(g), c = Math.cos(g), k = p[4] || 1; V.push(p[0] + (l.x * s + a.x * c * k) * p[3], p[1] + (l.y * s + a.y * c * k) * p[3], p[2] + (l.z * s + a.z * c * k) * p[3]); N.push(l.x * s + a.x * c, l.y * s + a.y * c, l.z * s + a.z * c); _aCor.set(cor(i / n, g)); C.push(_aCor.r, _aCor.g, _aCor.b); if (i && j) { const o = i * (seg + 1) + j, e = o - seg - 1; I.push(e - 1, e, o - 1, e, o, o - 1); } }
  });
  const g = new THREE.BufferGeometry(); for (const [k, q, m] of [['position', V, 3], ['normal', N, 3], ['color', C, 3], ['uv', new Array(V.length / 3 * 2).fill(0), 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(q, m)); g.setIndex(I); return g;
}
/* cangrexo americano: pés en y = 0. 0 quedo · 1 ergueito coas pinzas en alto · 2 co rabo encollido, fuxindo de recú */
function cangrexoXeo(p, fino) {
  const L = [], pon = (g, t = 0) => L.push([g, t]), S = fino ? 10 : 7, alto = p === 1, foxe = p === 2;
  const e = z => alto ? 0.075 + Math.max(0, z + 0.02) * 0.62 : 0.075;      // canto se ergue o peito
  const T = [[e(-0.02), -0.02, 0.05, 0.044], [e(0.04) + 0.006, 0.04, 0.06, 0.054], [e(0.12) + 0.006, 0.12, 0.057, 0.052], [e(0.19), 0.19, 0.04, 0.038], [e(0.235) + 0.012, 0.235, 0.018, 0.016], [e(0.275) + 0.022, 0.275, 0.003, 0.003]];
  pon(avTubo(T, (u, a) => a > 2.1 ? '#a5432c' : Math.sin(u * 47) * Math.sin(a * 13) > 0.72 ? '#b8452f' : a < 0.7 ? '#3f1210' : '#6d1913', S, 0, fino ? 3 : 2));
  const R = foxe ? [[0.075, 0.0], [0.082, -0.06], [0.07, -0.115], [0.035, -0.14], [0.008, -0.11], [0.004, -0.06]] : [[0.075, 0.0], [0.078, -0.06], [0.07, -0.12], [0.058, -0.175], [0.045, -0.225], [0.036, -0.26]];
  pon(avTubo(R.map(([y, z], i) => [y, z, 0.048 - i * 0.0042, 0.038 - i * 0.0052]), (u, a) => a > 2.1 ? '#9a4230' : Math.sin(u * 34) > 0.35 ? '#2c0f0e' : '#741c15', S, 0, 3));
  { const [y, z] = R[5], d = foxe ? 1 : -1; for (const [g, l] of [[0, 0.085], [0.5, 0.08], [-0.5, 0.08], [0.95, 0.068], [-0.95, 0.068]]) pon(faTubo([[Math.sin(g) * 0.012, y, z, 0.013, 0.4], [Math.sin(g) * l * 0.6, y - 0.006, z + d * Math.cos(g) * l * 0.6, 0.024, 0.22], [Math.sin(g) * l, y - 0.012, z + d * Math.cos(g) * l, 0.013, 0.2]], u => u > 0.8 ? '#b3513a' : '#5a1713', 6)); }      // o abano do rabo
  for (const g of avOllo(e(0.215) + 0.035, 0.215, 0.032, 0.0105, '#1a1210')) pon(g);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) { const z = 0.135 - i * 0.042, f = 0.075 - i * 0.05, y = e(z) - 0.02, k = foxe ? 0.55 : 1, w = (i + (s > 0 ? 1 : 0)) % 2 ? 2.4 : 3.4;      // patas de andar, dúas a dúas
      pon(faTubo([[s * 0.035, y, z, 0.012], [s * 0.105 * k, y + 0.045, z + f * 0.4, 0.0095], [s * 0.155 * k, 0.045, z + f * 0.8 + (foxe ? 0.06 : 0), 0.0075], [s * 0.195 * k, 0, z + f * 1.1 + (foxe ? 0.1 : 0), 0.003]], u => u > 0.6 ? '#c2603c' : '#8b2c1c', 5), w); }
    // brazo e pinza: a palma grosa, un dedo fixo e outro que abre
    const B = alto ? [[0.04, e(0.17), 0.17], [0.115, 0.2, 0.2], [0.15, 0.27, 0.215], [0.17, 0.34, 0.225], [0.178, 0.395, 0.235]] : foxe ? [[0.04, 0.07, 0.17], [0.07, 0.07, 0.235], [0.066, 0.066, 0.3], [0.058, 0.062, 0.365], [0.054, 0.06, 0.42]] : [[0.04, 0.07, 0.17], [0.115, 0.095, 0.2], [0.135, 0.075, 0.265], [0.125, 0.055, 0.33], [0.112, 0.05, 0.385]];
    pon(faTubo(B.map(([x, y, z], i) => [s * x, y, z, [0.014, 0.017, 0.015, 0.034, 0.03][i], i > 2 ? 0.62 : 1]), (u, a) => u > 0.55 && Math.sin(a * 5 + u * 40) > 0.6 ? '#d8573a' : u > 0.6 ? '#a51f17' : '#7a1d15', fino ? 8 : 6));
    const [x, y, z] = B[4], q = B[3], l = Math.hypot(x - q[0], y - q[1], z - q[2]), dx = (x - q[0]) / l, dy = (y - q[1]) / l, dz = (z - q[2]) / l, ab = alto ? 0.05 : 0.024, dedo = (o, m) => pon(faTubo([[0, 0.013], [0.45, 0.012], [0.8, 0.008], [1, 0.002]].map(([t, r]) => { const c = o * (0.016 + ab * Math.sin(t * 2.2) * 0.6); return [s * (x + dx * m * t + c * (alto ? 1 : 0.9)), y + dy * m * t, z + dz * m * t, r]; }), u => u > 0.8 ? '#3b1511' : '#b3271b', 5));
    dedo(1, 0.115); dedo(-1, 0.125);
    pon(faTubo([[0.012, e(0.24) + 0.02, 0.24, 0.0045], [0.05, e(0.3) + (alto ? 0.12 : 0.07), foxe ? 0.3 : 0.34, 0.003], [0.13, e(0.3) + (alto ? 0.2 : 0.1), foxe ? 0.2 : 0.44, 0.002], [0.24, e(0.3) + (alto ? 0.22 : 0.08), foxe ? 0.05 : 0.5, 0.0012]].map(([x, y, z, r]) => [s * x, y, z, r]), () => '#a8472f', 4));      // antenas
  }
  return L;
}
/* tronco caído, medio na auga: ao longo de z, cos garfos rotos */
function troncoXeo() {
  const cor = (u, a) => u > 0.96 ? '#c9b293' : a < 0.9 ? '#a39581' : a < 1.9 ? '#7d6d5a' : '#4d4234', g = [avTubo([[0, -2.5, 0.23], [0.03, -1.2, 0.25], [-0.02, 0.2, 0.235], [0.03, 1.5, 0.21], [0.02, 2.5, 0.19]], cor, 9, 0, 2)];
  for (const [z, r] of [[-2.5, 0.23], [2.5, 0.19]]) { const q = new THREE.CircleGeometry(r * 1.01, 9); if (z < 0) q.rotateY(Math.PI); q.translate(0, z < 0 ? 0 : 0.02, z); g.push(colorize(q, '#cdb797')); }
  for (const [z, l, i, r] of [[-1.9, 0.34, 0.5, 0.055], [0.45, 0.3, -0.35, 0.05], [2.05, 0.4, 0.25, 0.045]]) { const q = new THREE.CylinderGeometry(r * 0.8, r, l, 7); q.translate(0, l / 2, 0); q.rotateZ(i); q.translate(-i * 0.2, 0.16, z); g.push(colorize(q, '#8d7c67')); }
  { const q = avTubo([[0, 0, 0.05], [0.3, 0.7, 0.032], [0.75, 1.3, 0.012]], () => '#85755f', 5, 0, 2); q.rotateY(1.9); q.translate(0.1, 0.1, -1); g.push(q); } return mergeGeos(g);
}
const FA_MALECON = [1366, 1500], FA_CLUB = [626, 740];
const faRio = (s, u, m = 3) => { const q = rioPunto(s), w = Math.max(1, q.w - m); return [q.x - q.tz * u * w, q.z + q.tx * u * w]; }, faAuga = (x, z, m = 2.6) => riverDist(x, z) < RIVER_HW - m && !bridgeAt(x, z) && presaY(x, z, 1.2) === null;
/* os cangrexos andan polo fondo baixo, polas pedras da beira e polo lombo da presa */
const faCanY = (x, z) => { const p = presaY(x, z); return p === null ? rioFondo(x, z) : p; }, faCan = (x, z, f = 0.6) => { const [u, v] = presaLocal(x, z); if (Math.abs(u) > 17 || v < 0.6 || v > 21 || Math.abs(u) > PRESA.muro - 0.4 && v < 4.6) return false; if (v < 4.1) return true; if (cuberto(x, z)) return false; const y = faCanY(x, z), n = nivelRio(x, z); return v > 4.6 && y > n - f && y < n + 0.4; };
function initFauna(scene) {
  const rnd = mulberry32(6607), fino = Q !== 'low', mat = AVES.g.b.m.material, novo = (fn, L, tam) => { const b = new Ave(scene, avXeo(fn, fino), L.length, mat); L.forEach((a, i) => { a.tam = tam * (0.93 + rnd() * 0.14); a.f = rnd() * 50; b.pon(i, a, a.tam); }); b.listo(L.length); return { b, L }; };
  const est = (x, z, y) => ({ x, y, z, yaw: rnd() * 6.28, v: 0, voo: 0, pico: 0, paso: 0, ang: 0, t: rnd() * 6, st: '' });
  // cisnes e ocas da auga: cada bandada pasea pola súa conta
  const naAuga = (n, s, u) => { const G_ = { s, u, t: 10 + rnd() * 20 }; return Array.from({ length: n }, (_, i) => { const [x, z] = faRio(s + (i - n / 2) * 2.6, u + (rnd() - 0.5) * 0.35); return Object.assign(est(x, z, XA_AUGA), { G: G_, i }); }); };
  FAUNA.cisne = novo((p, f) => palmipede(p, f, CISNE), [...naAuga(3, 1445, -0.35), ...naAuga(2, 1396, 0.3)], 1.3);
  const auga = naAuga(4, 1464, -0.6); auga.forEach(a => { a.auga = true; a.y = XA_AUGA - 0.2; });
  // ocas da herba: puntos de céspede libre da beira do Malecón; quedan coa mancha máis grande
  const V = []; for (let s = FA_MALECON[0]; s < FA_MALECON[1]; s += 1.5) for (const l of [-1, 1]) for (let d = 1.6; d < 8; d += 1.1) { const q = rioPunto(s), x = q.x - q.tz * l * (q.w + d), z = q.z + q.tx * l * (q.w + d); if (ehHerba(x, z) && vLibre(x, z, groundH(x, z))) V.push([x, z]); }
  let c = null, mb = 0; for (const p of V) { const n = V.filter(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 7).length; if (n > mb) { mb = n; c = p; } } FAUNA.prado = c ? V.filter(q => Math.hypot(q[0] - c[0], q[1] - c[1]) < 11) : [];
  const terra = FAUNA.prado.length > 8 ? Array.from({ length: 8 }, (_, i) => { const [x, z] = FAUNA.prado[Math.floor((i + rnd() * 0.7) / 8 * FAUNA.prado.length)]; return est(x, z, groundH(x, z)); }) : [], todas = [...auga, ...terra], ehGris = (a, i) => i % 3 === 1;
  FAUNA.oca = novo((p, f) => palmipede(p, f, oca(false)), todas.filter((a, i) => !ehGris(a, i)), 1.3); FAUNA.ocag = novo((p, f) => palmipede(p, f, oca(true)), todas.filter(ehGris), 1.33);
  // troncos e corvos mariños: dous troncos na lagoa e outro no Cabe, na beira do parque
  const q = rioPunto(1962), T = FAUNA.troncos = [[-279, 535.4, 1.35], [-259, 537.4, 1.75], [q.x + q.tz * (q.w - 2.3), q.z - q.tx * (q.w - 2.3), Math.atan2(q.tx, q.tz)]].map(([x, z, a]) => ({ x, z, a }));
  rioInst(scene, troncoXeo(), std({ vertexColors: true, roughness: 0.95 }), T.map((t, i) => ({ x: t.x, y: XA_AUGA + 0.03, z: t.z, ry: t.a, sx: 1, sy: 1, sz: 0.95 + i * 0.05, cor: [0.09, 0.06, 0.85] })), Q === 'high'); RIO.trozos.splice(-new Set(T.map(t => Math.floor(t.x / 130) + ',' + Math.floor(t.z / 130))).size);      // vense sempre: sen tronco, os corvos quedarían no aire
  for (const t of T) addOBB(t.x, t.z, 0.22, 2.4, t.a, 0.75, 'tronco', XA_AUGA - 0.5);
  FAUNA.pousos = T.flatMap(t => [-1.25, 1.1].map(d => { const x = t.x + Math.sin(t.a) * d, z = t.z + Math.cos(t.a) * d, r = riverNear(x, z); return { x, z, y: XA_AUGA + 0.26, yaw: Math.atan2(r.px - x, r.pz - z), oc: -1 }; }));
  FAUNA.corvo = novo((p, f) => palmipede(p, f, CORVO), [0, 1, 2, 4].map((k, i) => { const P = FAUNA.pousos[k]; P.oc = i; return Object.assign(est(P.x, P.z, P.y), { yaw: P.yaw + (rnd() - 0.5), st: i % 2 ? 'mira' : 'seca', pico: i % 2 ? 0 : 1, k, i, t: 4 + rnd() * 12 }); }), 1.22);
  FAUNA.lontra = novo(lontraXeo, [0, 1].map(i => { const [x, z] = faRio(640 + i * 2.5, 0.1 + i * 0.2); return Object.assign(est(x, z, nivelRio(x, z) - 0.05), { st: 'cima', i, t: 3 + i * 1.3 }); }), 1.5);
  // cangrexos: catro en cada beira, augas abaixo da presa, e dous no lombo
  const K = [], D = []; for (let v = 5; v < 19; v += 0.6) for (let u = -16; u < 16; u += 0.6) { const [x, z] = presaPunto(u, v); if (faCan(x, z, 0.35)) K.push([x, z, u]); }
  for (const l of [-1, 1]) { const S = K.filter(q => q[2] * l > 0).sort((a, b) => rnd() - 0.5); for (const q of S) { if (D.filter(e => e[2] * l > 0).length > 3) break; if (!D.some(e => Math.hypot(e[0] - q[0], e[1] - q[1]) < 2)) D.push(q); } }
  D.push([...presaPunto(-7.5, 2.6)], [...presaPunto(9, 1.6)]);
  FAUNA.cangrexo = novo(cangrexoXeo, D.map(([x, z]) => Object.assign(est(x, z, faCanY(x, z)), { st: 'quedo', cx: x, cz: z })), 1.15);
  FAUNA.on = true;
}
/* nadar cara a un punto, xirando de vagar e sen saír da auga */
function faNada(a, dt, tx, tz, vel, xiro, marxe) {
  const dx = tx - a.x, dz = tz - a.z, l = Math.hypot(dx, dz); if (l < 0.5) vel = 0; else a.yaw += clamp(angDiff(a.yaw, Math.atan2(dx, dz)), -1, 1) * Math.min(1, dt * xiro);
  a.v = lerp(a.v, vel, Math.min(1, dt * 1.8)); const nx = a.x + Math.sin(a.yaw) * a.v * dt, nz = a.z + Math.cos(a.yaw) * a.v * dt; if (faAuga(nx, nz, marxe)) { a.x = nx; a.z = nz; return l; }
  const r = riverNear(a.x, a.z), g = Math.atan2(r.px - a.x, r.pz - a.z), e = Math.hypot(r.px - a.x, r.pz - a.z) || 1, m = Math.min(1, a.v) * dt; a.yaw += angDiff(a.yaw, g) * Math.min(1, dt * 3); a.x += (r.px - a.x) / e * m; a.z += (r.pz - a.z) / e * m; a.tx = undefined; return l;
}
function faSepara(a, L, dt, r) { for (const b of L) if (b !== a) { const x = a.x - b.x, z = a.z - b.z, l = Math.hypot(x, z); if (l < r && l > 0.01) { const nx = a.x + x / l * dt * 0.35, nz = a.z + z / l * dt * 0.35; if (a.terra ? vLibre(nx, nz, a.y) : faAuga(nx, nz)) { a.x = nx; a.z = nz; } } } }
function faAboia(a, dt, me, l, v, dy, F) {      // cisnes e ocas na auga
  const B = a.G; if (a.i === 0) { B.t -= dt; if (B.t < 0 && G.night < 0.7) { B.t = 25 + Math.random() * 35; B.s = clamp(B.s + (Math.random() - 0.5) * 60, ...FA_MALECON); B.u = (Math.random() * 2 - 1) * 0.65; } }
  a.t -= dt; if (a.t < 0 || a.tx === undefined) { a.t = 5 + Math.random() * 9; [a.tx, a.tz] = faRio(B.s + (Math.random() - 0.5) * 9, clamp(B.u + (Math.random() - 0.5) * 0.45, -0.8, 0.8)); a.come = Math.random() < 0.4; }
  let vel = Math.hypot(a.tx - a.x, a.tz - a.z) > 10 ? 0.75 : 0.42, tx = a.tx, tz = a.tz, xiro = 1; const medo = 2.6 + v * 0.42;
  if (l < medo && dy < 4) { tx = a.x + (a.x - me.x) / l * 6; tz = a.z + (a.z - me.z) / l * 6; const q = rioPunto(rioS(a.x, a.z)), sg = Math.sign((a.x - me.x) * q.tx + (a.z - me.z) * q.tz) || 1; tx += q.tx * sg * 5; tz += q.tz * sg * 5; vel = 0.9 + v * 0.4; xiro = 3; if (v > 5 && !(a.bate > 0)) { a.bate = 1.6; if (F !== FAUNA.cisne) faVoz(a, 1); xaSplash(a, 4); } }
  faNada(a, dt, tx, tz, a.come && a.v < 0.5 && l > medo && a.t < 5 ? 0.02 : vel, xiro, 2.6); faSepara(a, F.L, dt, 1.3);
  a.bate = Math.max(0, (a.bate || 0) - dt); a.voo = lerp(a.voo, a.bate > 0.25 ? 0.95 : 0, Math.min(1, dt * 5)); a.ang = 0.35 + Math.sin(a.f * 15) * 0.55; a.pico = lerp(a.pico, a.come && a.t < 4.5 && a.t > 0.8 && a.bate <= 0 && l > medo ? 1 : 0, Math.min(1, dt * 2.4)); a.paso = 0;
  a.y = XA_AUGA - (a.auga ? 0.2 * a.tam : 0.02) + Math.sin(a.f * 1.7) * 0.014;
}
function faVoz(a, k) { if (!(FAUNA.vt > G.t)) { FAUNA.vt = G.t + 1.2; vVoz('oca', a, k); } }
function faPace(a, dt, me, l, v, dy, F) {      // ocas na herba
  a.terra = true; a.t -= dt; const preto = l < 7 && dy < 3, foxe = dy < 3 && (l < 2.6 || l < 6.5 && v > 4);
  if (foxe && a.st !== 'corre') { let m = null, n = -1e9; for (let k = 0; k < 12; k++) { const p = FAUNA.prado[Math.floor(Math.random() * FAUNA.prado.length)], d = Math.hypot(p[0] - me.x, p[1] - me.z) - Math.hypot(p[0] - a.x, p[1] - a.z) * 0.3; if (d > n) { n = d; m = p; } } a.st = 'corre'; a.t = 3; [a.tx, a.tz] = m; faVoz(a, 1); }
  else if (a.t < 0) { const r = Math.random(); a.st = G.night > 0.7 ? 'mira' : r < 0.5 ? 'pace' : r < 0.7 ? 'mira' : 'anda'; a.t = 2.5 + Math.random() * 6; if (a.st === 'anda') { const p = FAUNA.prado[Math.floor(Math.random() * FAUNA.prado.length)], d = Math.hypot(p[0] - a.x, p[1] - a.z), k = Math.min(1, 5 / (d || 1)); a.tx = a.x + (p[0] - a.x) * k; a.tz = a.z + (p[1] - a.z) * k; } if (l < 30 && Math.random() < 0.08) faVoz(a, 0.6); }
  const corre = a.st === 'corre', anda = corre || a.st === 'anda'; let vel = 0;
  if (anda) { const dx = a.tx - a.x, dz = a.tz - a.z, d = Math.hypot(dx, dz); if (d < 0.4) a.t = Math.min(a.t, 0); else { a.yaw += angDiff(a.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * (corre ? 7 : 2.5)); vel = corre ? 2.8 : 0.45; } }
  else if (preto && a.st !== 'pace') a.yaw += angDiff(a.yaw, Math.atan2(me.x - a.x, me.z - a.z)) * Math.min(1, dt * 1.6);
  a.v = lerp(a.v, vel, Math.min(1, dt * 5)); if (a.v > 0.03) { const nx = a.x + Math.sin(a.yaw) * a.v * dt, nz = a.z + Math.cos(a.yaw) * a.v * dt; if (vLibre(nx, nz, a.y) && !cuberto(nx, nz) && FAUNA.prado.some(p => Math.hypot(p[0] - nx, p[1] - nz) < 1.7)) { a.x = nx; a.z = nz; a.paso = (a.paso || 0.01) + a.v * dt * 11; } else { a.t = Math.min(a.t, 0); a.v = 0; } } else a.paso = 0;
  faSepara(a, F.L, dt, 1); a.y = groundH(a.x, a.z) + 0.01; a.pico = lerp(a.pico, a.st === 'pace' && !preto ? 0.93 + Math.sin(a.f * 5) * 0.07 : 0, Math.min(1, dt * 3)); a.voo = lerp(a.voo, corre ? 0.95 : 0, Math.min(1, dt * 5)); a.ang = 0.4 + Math.sin(a.f * 14) * 0.5; a.rz = Math.sin(a.paso) * 0.05 * (1 - a.pico);
}
function faCorvo(a, dt, me, l, v, dy) {
  const P = FAUNA.pousos, S = P[a.k], salta = (x, y, z, st) => { Object.assign(a, { x0: a.x, y0: a.y, z0: a.z, x1: x, y1: y, z1: z, u: 0, st: 'salta', logo: st }); vVoz('aleteo', a, 0.5); }; a.t -= dt;
  const aoRio = susto => { const r = riverNear(a.x, a.z), g = Math.atan2(r.px - a.x, r.pz - a.z) + (Math.random() - 0.5) * 0.7; for (const d of [3, 2.4, 1.8]) { const x = a.x + Math.sin(g) * d, z = a.z + Math.cos(g) * d; if (faAuga(x, z, 1.6)) { S.oc = -1; a.susto = susto; salta(x, XA_AUGA, z, 'nada'); return; } } a.t = 3; };
  if (a.st === 'mira' || a.st === 'seca') {
    a.pico = lerp(a.pico, a.st === 'seca' ? 0.97 + Math.sin(a.f * 3) * 0.03 : 0, Math.min(1, dt * 2)); a.voo = lerp(a.voo, 0, Math.min(1, dt * 5)); a.v = 0; a.paso = 0; a.rx = lerp(a.rx || 0, 0, Math.min(1, dt * 5)); if (a.st === 'mira' && Math.sin(a.f * 0.5) > 0.3) a.yaw += angDiff(a.yaw, S.yaw + Math.sin(a.f * 0.23) * 1.2) * Math.min(1, dt * 2);
    if (dy < 5 && l < 3.2 + v * 0.4 && (v > 1 || l < 2)) aoRio(true); else if (a.t < 0) { if (Math.random() < 0.3 && G.night < 0.6) aoRio(false); else { a.st = a.st === 'mira' && TEMPO.chu < 0.2 && G.night < 0.6 ? 'seca' : 'mira'; a.t = 8 + Math.random() * 14; } }
  } else if (a.st === 'salta') {
    a.u = Math.min(1, a.u + dt / 0.9); const u = a.u, dentro = a.logo === 'nada'; a.x = lerp(a.x0, a.x1, u); a.z = lerp(a.z0, a.z1, u); a.y = lerp(a.y0, a.y1, u) + Math.sin(Math.PI * u) * 0.45; a.yaw += angDiff(a.yaw, Math.atan2(a.x1 - a.x0, a.z1 - a.z0)) * Math.min(1, dt * 7); a.voo = lerp(a.voo, dentro && u > 0.6 ? 1 : 0, Math.min(1, dt * 9)); a.pico = u < 0.75 ? 0.6 + Math.sin(a.f * 26) * 0.4 : lerp(a.pico, 0, Math.min(1, dt * 12));
    if (u >= 1) { if (dentro) { xaSplash(a, 3); a.st = 'nada'; a.t = a.susto ? 0.4 : 5 + Math.random() * 5; a.saidas = 2 + Math.random() * 3 | 0; a.tx = undefined; a.v = 0.6; } else { a.st = 'seca'; a.t = 14 + Math.random() * 14; } }
  } else {
    const baixo = a.st === 'baixo'; a.pico = lerp(a.pico, 0, Math.min(1, dt * 6)); a.voo = lerp(a.voo, 1, Math.min(1, dt * 6));
    if (a.tx === undefined) { const q = riverNear(a.x, a.z), g = Math.random() * 6.28, r = 3 + Math.random() * 6; a.tx = q.px + Math.sin(g) * r; a.tz = q.pz + Math.cos(g) * r; if (!faAuga(a.tx, a.tz, 2)) { a.tx = q.px; a.tz = q.pz; } }
    let tx = a.tx, tz = a.tz; if (!baixo && l < 3 + v * 0.3 && dy < 3) a.t = Math.min(a.t, 0.01); if (l < 6 && baixo) { tx = a.x + (a.x - me.x); tz = a.z + (a.z - me.z); }
    if (a.st === 'volve') { tx = S.x + Math.sin(S.yaw) * 2; tz = S.z + Math.cos(S.yaw) * 2; if (Math.hypot(tx - a.x, tz - a.z) < 0.9 || a.t < -25 && Math.hypot(tx - a.x, tz - a.z) < 4) { salta(S.x, S.y, S.z, 'seca'); return; } }
    if (faNada(a, dt, tx, tz, baixo ? 1.9 : 0.55, baixo ? 3 : 1.6, 1.6) < 0.8) a.tx = undefined;
    const fondo = Math.max(rioFondo(a.x, a.z) + 0.3, XA_AUGA - 1.5), y0 = a.y; a.y = lerp(a.y, baixo ? fondo : XA_AUGA - 0.01, Math.min(1, dt * 2.2)); a.rx = lerp(a.rx || 0, clamp((y0 - a.y) / Math.max(dt, 0.001) * 0.6, -0.7, 1), Math.min(1, dt * 7));
    if (baixo && Math.random() < dt * 5 && l < 40) world.smoke.emit(a.x, a.y, a.z, 0, 0.8, 0, 0.05, 0.8, 0xeafcff, 0.6);
    if (a.t < 0 && a.st !== 'volve') {
      if (baixo) { a.st = 'nada'; a.t = 4 + Math.random() * 6; a.saidas--; if (a.saidas <= 0 && l > 9) { let k = -1, d = 40; P.forEach((p, i) => { const e = Math.hypot(p.x - a.x, p.z - a.z); if (p.oc < 0 && e < d && Math.hypot(p.x - me.x, p.z - me.z) > 8) { d = e; k = i; } }); if (k >= 0) { a.k = k; P[k].oc = a.i; a.st = 'volve'; } else a.saidas = 1; } }
      else { a.st = 'baixo'; a.t = 3 + Math.random() * 3.5; a.tx = undefined; if (l < 50) xaSplash(a, 2); }
    }
  }
}
function faLontra(a, dt, me, l, v, dy) {
  const F = FAUNA.lontra, o = F.L[1 - a.i], baixo = a.st === 'baixo', susto = l < 3.5 + v * 0.3 && v > 4; a.t -= dt;
  if (a.t < 0 || susto && !baixo) {
    if (baixo) { a.st = 'cima'; a.t = 5 + Math.random() * 6; a.sae = true; } else { a.st = 'baixo'; a.t = 4 + Math.random() * 4; a.tx = undefined; a.pf = Math.random(); a.rola = Math.random() < 0.5 ? (Math.random() < 0.5 ? 1 : -1) : 0; if (l < 60) xaSplash(a, 3); if (l < 25) vVoz('lontra', a, 0.8); }
  }
  if (a.tx === undefined || Math.hypot(a.tx - a.x, a.tz - a.z) < 1.2) { a.s = clamp(rioS(a.x, a.z) + (Math.random() - 0.5) * 44, ...FA_CLUB); [a.tx, a.tz] = faRio(a.s, Math.random() * 1.6 - 0.8); }
  let tx = a.tx, tz = a.tz, vel = baixo ? 2.5 : 1.25; const d = Math.hypot(o.x - a.x, o.z - a.z);
  if (a.i === 1 && d > 5) { tx = o.x; tz = o.z; vel += 0.7; } else if (d < 1.1) { tx = a.x + (a.x - o.x) * 4; tz = a.z + (a.z - o.z) * 4; }
  if (susto) { tx = a.x + (a.x - me.x) * 3; tz = a.z + (a.z - me.z) * 3; vel = 4.2; } else if (l < 9 && v < 4 && dy < 3 && XA.agua) { const g = Math.atan2(a.x - me.x, a.z - me.z) + 0.7; tx = me.x + Math.sin(g) * 3; tz = me.z + Math.cos(g) * 3; }      // curiosas: se a Xacia vai amodo, danlle voltas
  faNada(a, dt, tx, tz, vel, baixo ? 2.8 : 1.9, 2);
  const nivel = nivelRio(a.x, a.z), fondo = rioFondo(a.x, a.z) + 0.45, ty = baixo ? lerp(fondo, nivel - 0.8, (a.pf || 0.3) * 0.8) : nivel - 0.03 + Math.sin(a.f * 2.3) * 0.02, vy = clamp((ty - a.y) * 1.8, -1.6, 1.3); a.y = Math.max(fondo - 0.2, a.y + vy * dt); if (a.sae && a.y > nivel - 0.12) { a.sae = false; if (l < 60) xaSplash(a, 2); }
  a.rx = lerp(a.rx || 0, -Math.atan2(vy, Math.max(0.9, a.v)) * 0.85, Math.min(1, dt * 5)); a.rz = baixo && a.rola && a.t > 1.5 && a.t < 3 ? (3 - a.t) / 1.5 * Math.PI * 2 * a.rola : 0; a.paso += dt * (4 + a.v * 2.6); a.pico = lerp(a.pico, baixo ? 0 : 1, Math.min(1, dt * 3)); a.ang = 0.018 + (baixo ? 0.05 : 0.012) * Math.min(1, a.v);
  if (baixo && l < 45 && Math.random() < dt * 9) world.smoke.emit(a.x, a.y + 0.05, a.z, 0, 0.9, 0, 0.045, 0.9, 0xeafcff, 0.7);
}
/* cangrexo: anda amodo e de lado, para, ergue as pinzas a quen se achega e, se o espantan, foxe de recú a golpes de rabo */
function faCangrexo(a, dt, me, l, v, dy) {
  a.t -= dt; const susto = dy < 2.2 && (l < 1.1 || l < 3 && v > 5), cara = Math.atan2(me.x - a.x, me.z - a.z), w = Math.min(1, dt * 6);
  if (susto && a.st !== 'foxe') { a.st = 'foxe'; a.t = 0.9 + Math.random() * 0.5; a.g = cara + Math.PI + (Math.random() - 0.5) * 0.8; if (a.y < nivelRio(a.x, a.z) + 0.05) xaSplash(a, 2); }
  else if (a.st !== 'foxe' && dy < 2.2 && l < 4.5) { a.st = 'ameaza'; a.t = 1.2; }
  else if (a.t < 0) { if (a.st !== 'anda' && Math.random() < 0.6) { a.st = 'anda'; a.t = 2 + Math.random() * 4; const g = Math.hypot(a.x - a.cx, a.z - a.cz) > 1.8 ? Math.atan2(a.cx - a.x, a.cz - a.z) : Math.random() * 6.28; a.g = g; } else { a.st = 'quedo'; a.t = 2 + Math.random() * 6; } }
  let vel = 0, rumbo = a.yaw; if (a.st === 'anda') { vel = 0.17; rumbo = a.g; a.yaw += angDiff(a.yaw, a.g) * Math.min(1, dt * 1.6); } else if (a.st === 'foxe') { vel = 0.5 + 3 * Math.max(0, Math.sin(a.t * 16)); rumbo = a.g; a.yaw += angDiff(a.yaw, a.g + Math.PI) * Math.min(1, dt * 12); } else if (a.st === 'ameaza') a.yaw += angDiff(a.yaw, cara) * Math.min(1, dt * 4);
  if (vel > 0) { const s = Math.sin(rumbo), c = Math.cos(rumbo), nx = a.x + s * vel * dt, nz = a.z + c * vel * dt; if (faCan(nx, nz, a.st === 'foxe' ? 1 : 0.6) && Math.abs(faCanY(a.x + s * 0.2, a.z + c * 0.2) - faCanY(a.x, a.z)) < 0.28) { a.x = nx; a.z = nz; } else if (a.st === 'foxe') a.g += dt * 9; else a.g = rumbo + 2 + Math.random(); }
  a.paso = a.st === 'anda' ? (a.paso || 0.01) + dt * 9 : 0; a.voo = lerp(a.voo, a.st === 'ameaza' ? 0.93 + Math.sin(a.f * 4) * 0.07 : 0, w); a.pico = lerp(a.pico, a.st === 'foxe' ? 0.5 + 0.5 * Math.sin(a.t * 16) : 0, Math.min(1, dt * 16));
  // axéitase á costa do chan
  const s = Math.sin(a.yaw), c = Math.cos(a.yaw), y = (d, e) => faCanY(a.x + s * d + c * e, a.z + c * d - s * e), inc = (p, q) => clamp(Math.atan2(p - q, 0.4), -0.6, 0.6); a.y = Math.max(faCanY(a.x, a.z), (y(0.2, 0) + y(-0.2, 0)) / 2) + 0.012; a.rx = lerp(a.rx || 0, -inc(y(0.2, 0), y(-0.2, 0)), w); a.rz = lerp(a.rz || 0, inc(y(0, 0.2), y(0, -0.2)), w);
}
const _faE = new THREE.Sphere(), _faF = new THREE.Frustum(), _faM = new THREE.Matrix4();
function updateFauna(dt) {
  if (!FAUNA.on) return; const E = [FAUNA.cisne, FAUNA.oca, FAUNA.ocag, FAUNA.corvo, FAUNA.lontra, FAUNA.cangrexo]; if (CINE.on) { for (const F of E) F.b.m.visible = false; return; }
  const me = G.player.ped, v = Math.hypot(XA.vx, XA.vy, XA.vz), c = camera.position; let fr = false;
  for (const F of E) { let n = 0; for (const a of F.L) {
    if (Math.hypot(a.x - c.x, a.z - c.z) > AVES.VE) continue; a.f += dt; const l = Math.hypot(a.x - me.x, a.z - me.z) || 0.01, dy = Math.abs(a.y - me.y);
    (F === FAUNA.corvo ? faCorvo : F === FAUNA.lontra ? faLontra : F === FAUNA.cangrexo ? faCangrexo : a.G ? faAboia : faPace)(a, dt, me, l, v, dy, F);
    // na noite dos farois a auga do Malecón queda libre: marchan e volven cando ninguén os mira
    if (a.G && !!a.fóra !== EPI.on) { if (!fr) { fr = true; _faF.setFromProjectionMatrix(_faM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); } _faE.center.set(a.x, a.y + relH(a.x, a.z), a.z); _faE.radius = 8; if (!_faF.intersectsSphere(_faE)) a.fóra = EPI.on; }
    if (!a.fóra) F.b.pon(n++, a, a.tam);
  } F.b.listo(n); }
}
