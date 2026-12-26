'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · o corpo e o traxe de Anxo O dos Contos
   Cósese no mesmo obradoiro ca os veciños (corpos.js), pero leva o seu: sombreiro verde de feltro con
   hedra, lentes redondas, barba e melena crechas feitas guecho a guecho, chaleco vermello, camisa de liño,
   pantalón de pana con remendo e botas. anxo.js pon as articulacións e móveo; aquí só se dá forma.
   PERSONAXE DE FICCIÓN: a cara é inventada e segue o debuxo de img/anxo-contos.jpg.
   Medidas en metros, de pé e mirando a +z; ANXC_K axústao á bicicleta.
   ========================================================== */
const ANXC_K = 0.88;
// ósos de máis: pulso, nós dos dedos e media dos dedos (esquerda e dereita da pantalla)
const ANXO_OSO = { man: [16, 17], dedo: [18, 19], punta: [20, 21] };
const ANXC_MAN = 1.12, anxcMan = (s, x, y, z) => [s * (0.215 - x * ANXC_MAN), 0.985 - y * ANXC_MAN, 0.004 + z * ANXC_MAN];
// onde nace cada óso. O tronco dobra pola cintura, non polo peito
const ANXC_XUNTA = [...OSO_XUNTA.map((q, i) => i === OSO.torso ? [0, 1.02, 0] : q), ...[-1, 1].map(s => anxcMan(s, 0, 0, 0)), ...[-1, 1].map(s => anxcMan(s, 0.004, 0.074, 0)), ...[-1, 1].map(s => anxcMan(s, 0.008, 0.107, 0))];
const ANXC_CORES = { pel: '#dfa07c', pelo: '#837c76', cana: '#c9c3ba', cinza: '#a19a91', escuro: '#615953', cellas: '#4a423d', roupa: '#ece0c6', baixo: '#59633f', zapato: '#6b3f26', chaleco: '#a8241f', forro: '#7c1a19', feltro: '#4a7330', cinta: '#4a2b1c', pano: '#d39a35', negro: '#0b0a0c', iris: '#6a4426', iris2: '#35210f' };

/* superficie da barba: canto sobresae en horizontal na dirección `az` e á altura `y` (medidas da cabeza) */
function anxcBarba(H) {
  const A = [[-0.3, 0.02], [-0.275, 0.05], [-0.24, 0.083], [-0.19, 0.111], [-0.13, 0.122], [-0.08, 0.116], [-0.02, 0.107], [0.05, 0.104]], F = [[-0.3, 0.1], [-0.275, 0.128], [-0.24, 0.146], [-0.19, 0.157], [-0.13, 0.15], [-0.09, 0.133], [-0.05, 0.105], [0.05, 0.09]];
  const pel = (az, y) => { const S = Math.sin(az), C = Math.cos(az); let a = 0.02, b = 0.17; for (let i = 0; i < 14; i++) { const r = (a + b) / 2, l = Math.hypot(r, y); l < H.R(S * r / l, y / l, C * r / l) ? a = r : b = r; } return (a + b) / 2; };
  const alto = az => taboa([[0, -0.083], [0.2, -0.081], [0.4, -0.06], [0.62, -0.044], [0.95, -0.028], [1.25, 0.0], [1.5, 0.03]], Math.abs(az)), baixo = az => -0.292 + 0.15 * Math.pow(Math.min(1, Math.abs(az) / 1.75), 1.7);
  return { alto, baixo, r(az, v) { const y = lerp(alto(az), baixo(az), v), a = taboa(A, y), f = taboa(F, y), e = 1 / Math.hypot(Math.sin(az) / a, Math.cos(az) / f), p = y > -0.128 ? pel(az, y) : 0; return [y, lerp(p + 0.001, Math.max(p + 0.009, e), sstep(0, 0.2, v))]; } };
}
/* guecho: tubo que se afina, ondulado, por onde diga `en(t)` → [x, y, z] nas medidas da cabeza */
function anxcGuecho(B, H, en, r, w, cor, fase, onda = 0.006, voltas = 1.6) {
  const n = 6, P = []; for (let i = 0; i <= n; i++) { const t = i / n, [x, y, z] = en(t), f = fase + t * voltas * PI2, l = Math.hypot(x, z) || 1, o = onda * (0.3 + t * 0.9), g = r * (0.45 + 0.75 * Math.sin(Math.min(1, t * 1.15 + 0.12) * 2.7)) * (1 - 0.5 * t * t); P.push([...H.pon(x + z / l * Math.sin(f) * o + x / l * Math.cos(f) * o * 0.7, y + Math.cos(f) * o * 0.4, z - x / l * Math.sin(f) * o + z / l * Math.cos(f) * o * 0.7), g * H.K, g * H.K * 0.8]); }
  B.tubo('pelo', P, w, cor, { seg: 7, sub: B.d > 0.8 ? 2 : 1, tapa: 3, ref: [0.2, 0.1, 1], uv: 30, tom: (th, v) => 0.8 + 0.26 * Math.abs(Math.sin(th * 1.5 + v * 5)) - 0.12 * (1 - v) });
}
function anxcPeloBarba(B, H) {
  const S = anxcBarba(H), d = dado(41), T1 = H.T1, gris = v => { const q = d() + v * 0.45; return q < 0.22 ? 'escuro' : q < 0.52 ? 'pelo' : q < 0.95 ? 'cinza' : 'cana'; };
  const peso = (az, v) => { const k = 0.75 * sstep(1.2, 0.3, Math.abs(az)) * sstep(0, 0.12, v); return k > 0.01 ? [[OSO.testa, 1 - k], [OSO.queixo, k]] : T1; }, pt = (az, v, o = 0) => { const [y, r] = S.r(az, v), q = r + o; return [Math.sin(az) * q, y, Math.cos(az) * q]; };
  // o groso, para que non se vexa pel entre guechos
  B.rella('pelo', B.n(60, 26), B.n(26, 12), (u, v) => { const az = (u - 0.5) * 3.5, n = Math.sin(az * 13 + v * 6) * Math.sin(v * 17 + az * 5), p = pt(az, v, 0.004 * n * sstep(0, 0.2, v) - 0.004); return [...H.pon(...p), peso(az, v), v > 0.55 ? 'pelo' : 'escuro', 0.8 + n * 0.18]; }, { ku: 6, kv: 2 });
  // guechos por filas, de abaixo arriba: cada fila tapa o nacemento da de embaixo
  for (let f = 0; f < 7; f++) { const v0 = 0.8 - f * 0.125, n = B.n([13, 18, 22, 25, 26, 25, 22][f], 7); for (let k = 0; k < n; k++) {
    const az = ((k + 0.5 + (f % 2) * 0.35 + (d() - 0.5) * 0.5) / n - 0.5) * lerp(2.3, 3.35, Math.min(1, f / 3)), l = 0.24 + d() * 0.13, xiro = (d() - 0.5) * 0.24 - az * 0.05, V = v0 + (d() - 0.5) * 0.06, fa = d() * PI2;
    anxcGuecho(B, H, t => { const p = pt(az + xiro * t, Math.min(1.02, Math.max(0.02, V + l * t)), 0.002 + 0.008 * Math.sin(t * 2.6)); p[1] -= Math.max(0, V + l * t - 1.02) * 0.09; return p; }, 0.0078 + d() * 0.0036, peso(az, V + 0.1), gris(V), fa, 0.0068, 1.3 + d() * 1.1);
  } }
  // bigote: mesto, cae cara aos lados e deixa ver a boca
  for (const s of [-1, 1]) for (let k = 0; k < 13; k++) { const c = k / 12, y0 = -0.046 - 0.008 * (k % 3) / 2, L = 0.036 + 0.04 * c, x0 = s * (0.002 + c * 0.021), cae = 0.008 + 0.028 * (1 - c * 0.35) + d() * 0.006; anxcGuecho(B, H, t => { const x = x0 + s * L * t, y = y0 - cae * t * t + 0.004 * Math.sin(t * 3); return [x, y, H.surf(Math.min(0.088, Math.abs(x)), Math.max(-0.1, y)) + 0.0085 + 0.0075 * Math.sin(Math.min(1, t + 0.2) * 2.6) - (k % 3) * 0.0012]; }, 0.0072, T1, k % 4 === 0 ? 'cana' : k % 3 ? 'pelo' : 'escuro', d() * 6, 0.0018, 0.8); }
  // mosca baixo o beizo
  for (let k = 0; k < 7; k++) { const x0 = (k - 3) * 0.0065; anxcGuecho(B, H, t => [x0 * (1 + t * 0.6), -0.0835 - t * 0.045, H.surf(Math.abs(x0), -0.0835 - t * 0.02) + 0.003 + t * 0.028], 0.0068, [[OSO.queixo, 0.8], [OSO.testa, 0.2]], k % 2 ? 'cinza' : 'pelo', k, 0.002, 1); }
  // melena crecha arredor das orellas e pola caluga
  for (let f = 0; f < 5; f++) { const n = B.n(40, 18); for (let k = 0; k < n; k++) {
    const q = (k + 0.5 + (f % 2) * 0.4 + (d() - 0.5) * 0.5) / n, az = 1.32 + q * (PI2 - 2.64), a = Math.min(az, PI2 - az), y0 = 0.078 - f * 0.028 + (d() - 0.5) * 0.014, l = 0.062 + d() * 0.035 + 0.034 * sstep(1.6, 2.6, a), sae = 0.022 + 0.017 * Math.sin(Math.min(1, f / 4 + 0.25) * 2.4) + d() * 0.012, xi = (d() - 0.5) * 0.25;
    anxcGuecho(B, H, t => { const y = y0 - l * t, A = az + xi * t, h = Math.hypot(1, y / 0.11), b = H.base(Math.sin(A) / h, y / 0.11 / h, Math.cos(A) / h) / h, r = Math.max(b, 0.094) + sae * Math.sin(Math.min(1, t * 0.75 + 0.18) * 2.5); return [Math.sin(A) * r, y, Math.cos(A) * r]; }, 0.0088 + d() * 0.004, T1, gris(f * 0.2), d() * 6, 0.0075, 1.4 + d());
  } }
  // cellas mestas
  for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const c = k / 8, x0 = s * lerp(0.0125, 0.056, c), y0 = 0.041 + 0.0085 * Math.sin(c * 2.5 + 0.2) + (k % 2) * 0.0025; anxcGuecho(B, H, t => { const x = x0 + s * 0.019 * t, y = y0 + 0.004 * Math.sin(t * 3) - 0.004 * t * c; return [x, y, H.surf(Math.abs(x), y) + 0.0035 + 0.002 * Math.sin(t * 3)]; }, 0.0042, [[OSO.cella, 1]], k % 4 === 1 ? 'pelo' : 'cellas', k, 0.0006, 0.6); }
}
/* folla de hedra de cinco puntas; `c` é o pé, `f` a dirección da punta e `n` cara a onde mira */
function anxcFolla(B, c, f, n, l, w, cor) {
  const F = new THREE.Vector3(...f).normalize(), N = new THREE.Vector3(...n), S = new THREE.Vector3().crossVectors(F, N.addScaledVector(F, -N.dot(F)).normalize()), puntas = [[0, 1], [0.95, 0.78], [-0.95, 0.78], [2.0, 0.56], [-2.0, 0.56]];
  B.rella('tea', B.n(50, 20), 3, (u, v) => { const a = (u - 0.5) * PI2; let r = 0.5; for (const [p, k] of puntas) r = Math.max(r, k * (1.06 - Math.min(1, Math.abs(a - p) * 1.15) ** 0.85 * 0.62)); const q = r * v * l * 0.62, x = Math.sin(a) * q, y = Math.cos(a) * q + l * 0.38, z = -0.9 * x * x / l + 0.004 * v * Math.sin(a * 5) + 0.22 * Math.abs(x) - 0.35 * y * y / l; return [0, 1, 2].map(i => c[i] + S.getComponent(i) * x + F.getComponent(i) * y + N.getComponent(i) * z).concat([w, cor, 0.78 + 0.34 * v - 0.3 * gau(x, l * 0.03) * v]); });
}
/* sombreiro de feltro: á ancha ondulada, copa cunha fendedura e cinta de coiro */
function anxcSombreiro(B, H) {
  const inc = -0.13, ci = Math.cos(inc), si = Math.sin(inc), y0 = 0.066;
  const pon = (az, r, h) => { const x = Math.sin(az) * r, z = Math.cos(az) * r * 1.12; return H.pon(x, y0 + h * ci - z * si, z * ci + h * si - 0.008); };
  const forma = (az, r, h) => { const k = sstep(0.128, 0.215, r), lado = Math.sin(az) ** 2, diante = Math.max(0, Math.cos(az)); let H_ = h + k * (0.032 * lado - 0.02 * diante * diante + 0.012 * Math.max(0, -Math.cos(az)) + 0.0045 * Math.sin(az * 3 + 0.7)), R_ = r * (1 + 0.035 * k * Math.sin(az * 2 + 0.5));
    if (h > 0.05) { const t = sstep(0.05, 0.115, h); R_ *= 1 - 0.13 * t * gau(Math.abs(az > Math.PI ? az - PI2 : az) - 0.62, 0.36); const x = Math.sin(az) * r; H_ -= 0.03 * t * gau(x, 0.03) * sstep(-0.1, 0.03, Math.cos(az) * r + 0.02); }        // beliscos de diante e fendedura
    return pon(az, R_, H_); };
  const anel = (mat, cor, P, uv = 1) => B.rella(mat, B.n(64, 28), P.length - 1, (u, v) => { const [r, h, t = 1] = P[Math.round(v * (P.length - 1))], az = u * PI2; return [...forma(az, r, h), H.T1, cor, t * (1 + 0.05 * Math.sin(az * 7 + h * 60) * Math.sin(az * 3))]; }, { pecha: true, ku: 9 * uv, kv: 5 * uv });
  anel('feltro', 'feltro', [[0.112, -0.004, 0.5], [0.13, -0.007, 0.55], [0.16, -0.009, 0.62], [0.19, -0.01, 0.7], [0.214, -0.0105, 0.78], [0.2215, -0.008, 0.9], [0.224, -0.0035, 1.12], [0.221, 0.0005, 1.16], [0.213, 0.001, 0.98], [0.19, 0.0005], [0.16, 0.002], [0.14, 0.005], [0.131, 0.011, 0.9], [0.128, 0.02, 0.85], [0.1265, 0.045, 0.95], [0.1235, 0.07], [0.119, 0.092], [0.111, 0.112, 1.04], [0.097, 0.128, 1.08], [0.075, 0.137, 1.08], [0.045, 0.14, 1.05], [0.02, 0.141], [0.0001, 0.141]]);
  anel('tea', 'cinta', [[0.129, 0.0085, 0.7], [0.1335, 0.0105], [0.1325, 0.022, 1.1], [0.1315, 0.036, 1.1], [0.13, 0.0465], [0.126, 0.048, 0.7]], 2);
  // galla de hedra na cinta, ao lado esquerdo do rostro que se ve
  const az = -0.95, c = pon(az, 0.135, 0.03), fóra = [Math.sin(az), 0.25, Math.cos(az)];
  for (const [dx, dy, dz, l, k, m] of [[-0.35, 1, 0.1, 0.082, '#6fae45', 0], [-0.9, 0.35, 0.35, 0.076, '#5a973a', 0.008], [0.75, 0.55, 0.25, 0.07, '#82bd55', 0.006], [-0.55, -0.35, 0.7, 0.058, '#4f8a35', 0.012], [0.5, -0.1, 0.8, 0.05, '#6fae45', 0.014]]) anxcFolla(B, c.map((v, i) => v + fóra[i] * (0.006 + m)), [dx, dy, dz], fóra, l * H.K, H.T1, k);
  B.tubo('tea', [[...c, 0.003, 0.003], [c[0] - 0.02, c[1] + 0.03, c[2] + 0.004, 0.0022, 0.0022], [c[0] - 0.034, c[1] + 0.066, c[2] - 0.004, 0.0014, 0.0014]], H.T1, '#5a7a3a', { seg: 5, sub: 2, tapa: 3 });
  for (let k = 0; k < 4; k++) B.bola('lis', c[0] + 0.012 + (k % 2) * 0.011, c[1] - 0.004 + (k >> 1) * 0.011, c[2] + 0.016, 0.0058, 0.0058, 0.0058, H.T1, '#2b2336', { seg: 7 });
}
/* mans de contar contos: palma, polgar e catro dedos que se pechan */
function anxcMans(B, s) {
  const i = s > 0 ? 1 : 0, w0 = ANXO_OSO.man[i], w1 = ANXO_OSO.dedo[i], w2 = ANXO_OSO.punta[i], fo = OSO.antebrazo[i], m = ANXC_MAN, M = (x, y, z, a, b) => [...anxcMan(s, x, y, z), a * m, b * m];
  const peso = (x, y) => { const Y = (0.985 - y) / m; return Y < 0.012 ? mestura(fo, w0, sstep(-0.03, 0.012, Y)) : Y < 0.09 ? mestura(w0, w1, sstep(0.066, 0.084, Y)) : mestura(w1, w2, sstep(0.1, 0.114, Y)); };
  B.tubo('pel', [M(0, -0.045, 0, 0.022, 0.025), M(0, -0.01, 0.001, 0.02, 0.026), M(0.001, 0.02, 0.002, 0.019, 0.034), M(0.003, 0.05, 0.003, 0.0175, 0.041), M(0.005, 0.076, 0.003, 0.013, 0.039)], peso, 'pel', { seg: 14, tapa: 2, e: 2.4, tom: (th, v) => v > 0.8 ? [0.97, 0.9, 0.88] : 1 });
  for (let k = 0; k < 4; k++) { const z = 0.031 - k * 0.0195, l = [0.92, 1.05, 1, 0.8][k], r = [0.0104, 0.0106, 0.0102, 0.0092][k]; B.tubo('pel', [M(0.004, 0.066, z, r, r), M(0.004, 0.074 + 0.018 * l, z * 1.03, r, r), M(0.008, 0.074 + 0.036 * l, z * 1.05, r * 1.04, r * 1.02), M(0.012, 0.074 + 0.056 * l, z * 1.03, r * 0.94, r * 0.94), M(0.016, 0.074 + 0.072 * l, z, r * 0.76, r * 0.76)], peso, 'pel', { seg: 9, sub: 2, tapa: 2, tom: (th, v) => v > 0.93 ? [1, 0.9, 0.87] : 1 - 0.1 * gau(v - 0.5, 0.05) }); }
  B.tubo('pel', [M(0.004, 0.012, 0.022, 0.0135, 0.013), M(0.011, 0.034, 0.042, 0.0128, 0.0124), M(0.017, 0.056, 0.053, 0.0112, 0.0112), M(0.021, 0.076, 0.056, 0.009, 0.009)], [[w0, 1]], 'pel', { seg: 9, sub: 2, tapa: 3 });
}

const ANXC_TRAXE = {
  cores: ANXC_CORES, testa: 1.27, barriga: 1.3, metida: 1, folgada: 1.22, brazo: 1.08, perna: 1.08, campa: 1.12, teaB: 'pana', sola: '#3a2418', cordon: '#d8c39a', pe: 1.04, corPuno: 'roupa',
  cara: { ancho: 1.05, queixada: 0.62, queixo: 0.7, nariz: 1.55, narizA: 1.6, narizY: 0.002, meixela: 1.75, ollo: 1.13, cella: 1.2, cellaG: 0.5, riso: 1.25, boca: 1.08, beizo: 1.05, idade: 0.25 },
  corCella: 'cellas', pelo: { lina: 'entradas', grosor: 0.012, rizo: 0.016 }, lentes: ['#241d1a', 0.0305], mans: anxcMans, punoR: 0.0315,
  extra(B, H, U) {
    anxcPeloBarba(B, H); anxcSombreiro(B, H); PRENDA.camisa(U, 'tea', 'roupa', { tapeta: 0 });
    PRENDA.bufanda(U, 'tea', 'pano', { cabos: 0 });
    // chaleco: dúas pezas, con lapelas, petos e remate
    const cor = (th, y) => U.sombraT(th, y) * (1 + 0.05 * Math.sin(th * 40)), abre = v => 0.015 + 0.5 * sstep(0.62, 1, v);
    U.pano('punto', 'chaleco', v => abre(v) - 0.05 * sstep(0.7, 0.6, v), v => PI2 - abre(v) + 0.02, u => 0.945 - 0.05 * gau(Math.min(u, 1 - u) - 0.045, 0.05), 1.53, (u, v, th, y) => 0.023 + U.pregas(th, y) * 0.7, { nu: 60, nv: 30, bordo: 1, tom: cor, uv: 20 });
    for (const s of [-1, 1]) {
      const a = s > 0 ? 0 : PI2; U.pano('tea', 'forro', v => s > 0 ? abre(lerp(0.6, 1, v)) : a - abre(lerp(0.6, 1, v)) - 0.3 * Math.sin(v * 2.6 + 0.2), v => s > 0 ? abre(lerp(0.6, 1, v)) + 0.3 * Math.sin(v * 2.6 + 0.2) : a - abre(lerp(0.6, 1, v)), 1.3, 1.535, 0.031, { nu: 8, nv: 14 });
      U.pano('punto', 'chaleco', s * 0.72 - 0.25, s * 0.72 + 0.25, 1.0, 1.1, 0.031, { nu: 8, nv: 6, bordo: 1, tom: () => 0.94 }); U.pano('tea', 'forro', s * 0.72 - 0.265, s * 0.72 + 0.265, 1.092, 1.114, 0.034, { nu: 8, nv: 3, bordo: 1 });
    }
    U.pano('tea', 'forro', 0.02, PI2 - 0.02, u => 0.94 - 0.05 * gau(Math.min(u, 1 - u) - 0.045, 0.05), u => 0.956 - 0.05 * gau(Math.min(u, 1 - u) - 0.045, 0.05), 0.0265, { nu: 60, nv: 3, bordo: 1 });
    U.pano('tea', 'forro', Math.PI - 0.75, Math.PI + 0.75, 1.1, 1.125, 0.028, { nu: 14, nv: 3, bordo: 1 }); B.bola('lis', ...U.tr(Math.PI, 1.1125, 0.031), 0.02, 0.016, 0.005, pesoTronco(1.11), '#d8b45a', { seg: 8 });
    for (let k = 0; k < 5; k++) U.boton(0.012, 1.31 - k * 0.075, 0.029, '#e0b84e', 0.0115);
    // cadea do reloxo e lapis no peto
    const W = (x, y) => pesoTronco(y); B.tubo('lis', Array.from({ length: 9 }, (_, i) => { const t = i / 8, p = U.tr(lerp(0.03, 0.62, t), 1.16 - 0.055 * t - 0.05 * Math.sin(t * Math.PI), 0.038); return [...p, 0.0032, 0.0032]; }), W, '#e0b84e', { seg: 6, sub: 2, mod: (th, v) => 0.0013 * Math.sin(v * 120) });
    { const p = U.tr(-0.8, 1.09, 0.036), q = U.tr(-0.84, 1.165, 0.042); B.tubo('lis', [[...p, 0.0055, 0.0055], [...q, 0.0055, 0.0055]], W, '#e8a92e', { seg: 6, sub: 1, tapa: 3 }); B.tubo('lis', [[...q, 0.0055, 0.0055], [q[0] - 0.002, q[1] + 0.014, q[2], 0.001, 0.001]], W, '#ecd2a0', { seg: 6, sub: 1 }); }
    anxcFolla(B, U.tr(0.62, 1.4, 0.036), [0.1, 1, 0.1], U.tr(0.62, 1.4, 1), 0.058, pesoTronco(1.4), '#6fae45');
    U.pano('lis', 'zapato', 0, PI2, 0.925, 0.962, 0.0165, { nu: 40, nv: 3, bordo: 1, w: [[OSO.cadeira, 1]] });
    // pernas: volta do pantalón, remendo e cana da bota
    for (const s of [-1, 1]) {
      B.tubo('pana', [[s * 0.1, 0.128, -0.004, 0.064, 0.07], [s * 0.1, 0.124, -0.004, 0.068, 0.074], [s * 0.1, 0.085, -0.003, 0.068, 0.0745], [s * 0.1, 0.078, -0.003, 0.062, 0.068]], (x, y) => pesoPerna(s, Math.max(y, 0.12)), 'baixo', { seg: 20, sub: 2, tom: () => 1.22 });
      B.tubo('tea', [[s * 0.1, 0.05, -0.012, 0.044, 0.053], [s * 0.1, 0.1, -0.009, 0.045, 0.054], [s * 0.1, 0.16, -0.007, 0.048, 0.055]], (x, y) => pesoPerna(s, y), 'zapato', { seg: 14, sub: 2 });
    }
    B.rella('cadros', 7, 7, (u, v) => { const a = (u - 0.5) * 1.35, y = lerp(0.405, 0.535, v), o = 1 - 0.1 * Math.max(Math.abs(u * 2 - 1), Math.abs(v * 2 - 1)) ** 8; return [0.1 + Math.sin(a) * 0.074 * o, y, 0.004 + Math.cos(a) * 0.079 * o, pesoPerna(1, y), '#b9853c', 1]; });
  },
};
const anxoCorpo = d => facerCorpo(ANXC_TRAXE, d);
