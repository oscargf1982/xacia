'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Rúa da Ponte da Virxe
   As casas, muros e remates da rúa, segundo as fotos de rúa que mandou Oscar (do cruce co Morín ata o fondo, onde está o banco).
   As plantas son as do Catastro. Carga xusto despois de core.js: aquí arriba só se marcan as casas que levan modelo propio e se estreita a rúa,
   que na realidade vai case de parede a parede e sen beirarrúas. Constrúese dende js/regato.js (pvConstrue).
   ========================================================== */
const VIRXE = {
  // plantas: sueste no segundo punto e, de aí, contra as agullas do reloxo: [suroeste, sueste, nordés, noroeste]. Caras: 0 sur, 1 leste, 2 norte, 3 oeste
  esquina: [[487.1, -677.5], [494.1, -677], [495.4, -680.4], [487.9, -683]], esquina2: [[484.5, -684.1], [495.4, -680.4], [498.3, -689.2], [487.5, -693.1]],
  tres: [[473.5, -678.7], [487.1, -677.5], [487.9, -683], [474.6, -687.4]], branca: [[440.7, -681], [449, -680.5], [449.9, -692.3], [441.2, -693.2]],
  crema: [[429.7, -682], [440.7, -681], [441.1, -691.3], [429.4, -691.5]], pedra: [[421.8, -684.3], [429.6, -684.7], [429.3, -695.3], [421.3, -694.9]],
  cochera: [[417.6, -683.2], [421.9, -682.7], [421.3, -693.5], [417.1, -693.3]], amarela: [[410.1, -683.9], [417.6, -683.2], [417, -695.4], [409.7, -695]],
  verde: [[474.4, -668.5], [477.8, -667.8], [479.2, -673.8], [474.2, -674.4]], ladrillo: [[465, -667.5], [469.3, -666.8], [470.7, -674.9], [466.6, -675.7]], vella: [[453.2, -666.4], [459.2, -666.3], [459.4, -676.5], [453.6, -676.4]],
  vermella: [[436.6, -660.2], [444.3, -659.8], [445, -673.7], [436.2, -674.2]], vermella2: [[428.1, -661.2], [436.4, -661], [436.2, -674.2], [428.7, -674.8]], alta: [[418.3, -660.4], [427.8, -662.5], [424.9, -673.4], [415.3, -674.1]],
  // primeiro vértice das pezas do Catastro que se substitúen
  fora: [[487.5, -693.1], [487.1, -677.5], [477.4, -678.4], [477.6, -679.9], [473.5, -678.7], [440.7, -681], [441.1, -691.3], [421.3, -693.5], [421.9, -682.7], [410.1, -683.9], [474.2, -674.4], [470.7, -674.9], [459.4, -676.5], [459.2, -666.3], [435.8, -665.7], [428.1, -661.2], [424.9, -673.4], [415.3, -674.1], [417.2, -665.7], [418.3, -660.4], [398.5, -682.8], [397.6, -677.2]],
  eixo: [[407.9, -681.3], [411, -679.9], [415.7, -678.9], [424, -678.3], [436, -677.7], [445.5, -677.1], [450, -677.9], [453.5, -678.85], [460, -678.9], [466.6, -678.1], [472, -676.9], [479, -676.05], [486, -675.2], [492, -674.6], [495.5, -673.3], [500.5, -670.9]], ancho: 2.1,
};
for (const b of OSM.bldgs) if (b.cat && !b.modelo && VIRXE.fora.some(q => Math.abs(b.p[0][0] - q[0]) < 0.08 && Math.abs(b.p[0][1] - q[1]) < 0.08)) b.modelo = 1;
{ const r = ROADS.find(r => r.name === 'Rúa da Ponte da Virxe' && r.type === 'car'); if (r) { const P = VIRXE.eixo; r.pts = P; r.cum = [0]; for (let i = 1; i < P.length; i++) r.cum.push(r.cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); r.len = r.cum[P.length - 1]; r.hw = VIRXE.ancho; r.w = r.hw * 2; r.sw = 0; r.libre = 0; } }

/* tellado a dúas augas: o cume vai do medio da cara `i` ao medio da oposta, con triángulos de parede nos testeiros */
function vxCume(L, P, H, alto, i, cor, cal, voo = 0.35) {
  const q = k => P[(i + k) % 4], me = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l * d, (b[1] - a[1]) / l * d]; }, m0 = me(q(0), q(1)), m1 = me(q(2), q(3)), f = u(m1, m0, voo), v = (p, d, y) => [p[0] + d[0], y, p[1] + d[1]], n = [-f[0], -f[1]];
  const ca = (a, b) => u(b, a, voo), su = (a, b) => [a[0] + b[0], a[1] + b[1]], dy = voo * alto / (Math.hypot(q(1)[0] - q(0)[0], q(1)[1] - q(0)[1]) / 2), y = H + 0.06 - dy, e0 = v(q(0), su(f, ca(q(0), q(1))), y), e1 = v(q(1), su(f, ca(q(1), q(0))), y), e2 = v(q(2), su(n, ca(q(2), q(3))), y), e3 = v(q(3), su(n, ca(q(3), q(2))), y), r0 = v(m0, f, H + alto + 0.06), r1 = v(m1, n, H + alto + 0.06);
  emblemaTeito(L.tella, [[e0, r0, r1], [e0, r1, e3], [e1, r0, r1], [e1, r1, e2]], cor);
  for (const k of [0, 2]) { const K = obraCara(q(k), q(k + 1)), g = new THREE.ShapeGeometry(new THREE.Shape([[0, H - 0.01], [K.L, H - 0.01], [K.L / 2, H + alto]].map(p => new THREE.Vector2(...p)))), U = g.attributes.uv; for (let j = 0; j < U.count; j++) U.setXY(j, U.getX(j) / 4, U.getY(j) / 4); K.pon(L.cal, g, cal); const s = Math.hypot(K.L / 2, alto) + 0.3, a = Math.atan2(alto, K.L / 2); for (const d of [-1, 1]) { const b = boxGeo(s, 0.12, 0.5); b.rotateZ(d < 0 ? a : -a); b.translate(K.L / 2 + d * K.L / 4, H + alto / 2 - 0.05, 0.1); K.pon(L.vcol, b, '#6c5a4c'); } }
}
/* fiestra con marco ancho de cor, persiana a medio baixar e peitoril */
function vxFies(L, K, x, y, w, h, o = {}) {
  const c = prCx(L, K), b = o.b ?? 0.14, m = o.m; if (m) { c('vcol', w + 2 * b, h + 2 * b, 0.07, x, y, 0.01, m); c('vcol', w + 2 * b + 0.1, 0.08, 0.16, x, y - h / 2 - b, 0.05, m); }
  const z = m ? 0.05 : 0.02, pe = o.p ?? 0.55; c('vidro', w, h, 0.04, x, y, z, '#37434a'); c('vcol', w, 0.07, 0.07, x, y + h / 2 - 0.035, z, o.f || '#dfe0dc'); c('vcol', w, 0.07, 0.07, x, y - h / 2 + 0.035, z, o.f || '#dfe0dc'); for (const u of w > 0.8 ? [-w / 2 + 0.035, 0, w / 2 - 0.035] : [-w / 2 + 0.03, w / 2 - 0.03]) c('vcol', 0.06, h, 0.07, x + u, y, z, o.f || '#dfe0dc');
  if (o.q) for (let k = 1; k < 4; k++) { c('vcol', w, 0.025, 0.06, x, y - h / 2 + k * h / 4, z, '#dfe0dc'); } if (o.q) for (const u of [-0.25, 0.25]) c('vcol', 0.025, h, 0.06, x + u * w, y, z, '#dfe0dc');
  if (pe) { c('vcol', w - 0.06, h * pe, 0.06, x, y + h / 2 * (1 - pe), z + 0.012, o.c || '#c9bfa4'); for (let k = 1; k < h * pe / 0.14; k++) c('vcol', w - 0.06, 0.012, 0.064, x, y + h / 2 - k * 0.14, z + 0.014, '#9a917b'); }
}
/* porta de chapa ou de garaxe con ranuras; `hor`: lamas horizontais */
function vxPorta(L, K, x, w, h, cor, o = {}) { const c = prCx(L, K), m = o.m; if (m) c('vcol', w + 0.3, h + 0.16, 0.06, x, h / 2 + 0.08, 0.01, m); c('vcol', w, h, 0.06, x, h / 2, 0.04, cor); const s = '#' + new THREE.Color(cor).multiplyScalar(0.62).getHexString(), n = Math.round((o.hor ? h : w) / (o.paso || 0.25)); for (let k = 1; k < n; k++) o.hor ? c('vcol', w, 0.02, 0.066, x, k * h / n, 0.042, s) : c('vcol', 0.02, h, 0.066, x - w / 2 + k * w / n, h / 2, 0.042, s); if (o.v) c('vidro', w - 0.16, o.v, 0.08, x, h - o.v / 2 - 0.1, 0.045, '#5c676a'); }
/* regueiros e humidade nunha cara */
function vxLama(L, K, H, n, cor, s) { const c = prCx(L, K); for (let i = 0; i < n; i++) { const h = 0.4 + cenHash(i, s, 2) * 1.3; c('vcol', 0.06 + cenHash(i, s, 3) * 0.16, h, 0.006, 0.2 + cenHash(i, s, 1) * (K.L - 0.4), i % 3 ? H - 0.1 - h / 2 : h / 2, 0.002, cor); } }
const vxCaras = P => P.map((a, i) => obraCara(a, P[(i + 1) % 4]));

/* colisión aliñada coa cara que dá á rúa: a caixa mínima pisaría a calzada, que vai case rozando as casas. Tamén entra no mapa */
const VX_RUA = { esquina: 0, esquina2: 1, tres: 0, branca: 0, crema: 0, pedra: 0, cochera: 0, amarela: 0 };
function vxCol(P, H, i) { if (i === undefined) { const k = Object.keys(VIRXE).find(k => VIRXE[k] === P); i = VX_RUA[k] ?? 2; } const K = obraCara(P[i], P[(i + 1) % 4]), f = k => { const q = P[(i + k) % 4], a = P[i], b = P[(i + 1) % 4]; return Math.abs((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) / K.L; }, d = (f(2) + f(3)) / 2, c = goypPunto(K, K.L / 2, 0, -d / 2), [cx, cz] = polyCentroid(P); addOBB(c.x, c.z, K.L / 2, d / 2, K.ry, H + 5, 'edif'); G.buildingsList.push({ cx, cz, poly: P, H, y0: 0, use: 1 }); }
function virxeConstrue(A, scene, M) {
  const V = VIRXE, W = RD.W, casa = (k, fn) => rixido(A, scene, W, ...polyCentroid(V[k]), L => fn(L, V[k], vxCaras(V[k])));
  vxChan(A, M); casa('tres', vxTres); casa('branca', vxBranca); casa('crema', vxCrema); casa('pedra', vxPedra); casa('cochera', vxCochera); casa('amarela', vxAmarela);
  casa('esquina', (L, P, [S, E]) => { const H = 6.2, c = prCx(L, S); malePlanta(L, 'cal', P, -1, H, '#b9b8b2'); L.vcol.add(colorize(obraPlanta(P, H, H + 0.16), '#8b5a45')); c('pedra', S.L + 0.06, 1, 0.08, S.L / 2, 0.5, 0.02, '#b5b0a2'); for (const x of [1.5, 5]) { vxFies(L, S, x, 4.5, 1.1, 1.3, { p: 0.3, c: '#d5d5cf' }); vxFies(L, S, x, 1.75, 1, 1.1, { q: 1, p: 0 }); } vxFies(L, E, E.L / 2, 4.5, 1.2, 1.3, { p: 0.5, c: '#d5d5cf' }); vxPorta(L, E, E.L / 2, 1, 2.2, '#5a4a3c', { m: '#a7a294' }); vxCol(P, H); });
  casa('esquina2', (L, P, [S, E, N, O]) => { const H = 6.2; malePlanta(L, 'cal', P, -1, H, '#bcbbb5'); pvTeito(L, P, H, 1.9, '#d0a590', 0.5); prCx(L, E)('pedra', E.L + 0.06, 1, 0.08, E.L / 2, 0.5, 0.02, '#b5b0a2'); for (const x of [1.5, 4.6, 7.7]) { vxFies(L, E, x, 4.5, 1.1, 1.35, { p: 0.35, c: '#d5d5cf' }); if (x !== 4.6) vxFies(L, E, x, 1.8, 1.1, 1.2, { q: 1, p: 0 }); } vxPorta(L, E, 4.6, 1.1, 2.3, '#6a3d2a', { m: '#a7a294', v: 0.5 }); for (const x of [2.5, 7.5]) vxFies(L, N, x, 4.5, 1, 1.2, {}); for (const x of [3, 6]) vxFies(L, O, x, 4.5, 1, 1.2, {}); vxCol(P, H); });
  // esquerda da rúa
  casa('verde', (L, P, [S, E, N, O]) => { const H = 2.7, c = prCx(L, N); malePlanta(L, 'cal', P, -1, H, '#b9b9b3'); pvTeito(L, P, H, 0.5, '#cf9f86', 0.2); c('vcol', N.L, 0.6, 0.03, N.L / 2, 0.3, 0.01, '#85857f'); vxPorta(L, E, E.L / 2 + 0.2, 3.1, 2.15, '#1f4a30', { m: '#a5a59e', paso: 0.16 }); vxLama(L, N, H, 9, '#8d8d85', 1901);
    // parra que rube pola parede
    emblemaBarra(L.vcol, N, [3.4, 0, 0.15], [3.2, 2.5, 0.12], 0.07, '#4b3a2c'); for (let i = 0; i < 130; i++) { const g = new THREE.IcosahedronGeometry(0.07 + cenHash(i, 1903, 1) * 0.07, 0); g.scale(1, 0.7, 0.6); g.translate(2.6 + (cenHash(i, 1903, 2) - 0.3) * 3, 2.2 + (cenHash(i, 1903, 3) - 0.5) * 1.2 - (i % 7 === 0 ? 0.9 : 0), 0.16); N.pon(L.vcol, g, ['#8a4f1e', '#6d6a27', '#a0691f', '#57602a'][i % 4]); } vxCol(P, H); });
  casa('ladrillo', (L, P, [S, E, N, O]) => { const H = 5.3; malePlanta(L, 'cal', P, -1, H, '#c0bfb7'); vxCume(L, P, H, 1.1, 1, '#b5a48e', '#a5654a'); const c = prCx(L, E); c('vcol', E.L, H, 0.05, E.L / 2, H / 2, 0.01, '#a5654a'); for (let k = 1; k < H / 0.2; k++) c('vcol', E.L, 0.022, 0.055, E.L / 2, k * 0.2, 0.011, '#bfa58f'); for (let k = 0; k < 60; k++) c('vcol', 0.3, 0.16, 0.056, 0.3 + cenHash(k, 1905, 1) * (E.L - 0.6), (Math.floor(cenHash(k, 1905, 2) * 26) + 0.5) * 0.2, 0.011, k % 2 ? '#8f4630' : '#b96a48');
    const n = prCx(L, N); n('vcol', 0.85, 1.35, 0.05, 1.6, 3.9, 0.01, '#4d4640'); n('vcol', 0.7, 1.2, 0.06, 1.6, 3.9, 0.012, '#6f675b'); n('vcol', 0.55, 1.1, 0.05, 2.2, 1.2, 0.01, '#3b3632'); vxLama(L, N, H, 12, '#8f8c80', 1907); n('vcol', N.L + 0.2, 0.12, 0.14, N.L / 2, H - 0.05, 0.12, '#8b8d8a'); vxCol(P, H); });
  casa('vella', (L, P, [S, E, N, O]) => { const H = 3.9; malePlanta(L, 'cal', P, -1, H, '#86837a'); pvTeito(L, P, H, 1.3, '#948d70', 0.45); const e = prCx(L, E), n = prCx(L, N); e('vcol', 2.6, H - 0.1, 0.05, E.L - 1.3, H / 2, 0.01, '#bdbbb2'); e('vcol', 0.95, 2, 0.07, E.L - 1.6, 1, 0.012, '#7a8488'); e('vcol', 0.6, 0.6, 0.07, E.L - 1.5, 3, 0.012, '#2c2a27'); n('vcol', 0.34, 0.5, 0.2, 0.3, 1.45, 0.1, '#2f6a3c'); n('vcol', 0.38, 0.06, 0.24, 0.3, 1.72, 0.1, '#25552f'); vxLama(L, N, H, 20, '#6d6a61', 1909); vxLama(L, O, H, 14, '#6d6a61', 1910); vxCol(P, H); });
  casa('vermella', (L, P, K) => { const [S, E, N] = K, H = 6, tr = '#9a7355', c = prCx(L, N); malePlanta(L, 'cal', P, -1, H, '#8a4440'); pvTeito(L, P, H, 1.6, '#c39a85', 0.4); vxZocolo(L, N, 0.95); for (const x of [2, 4, 7]) vxFies(L, N, x, 4.35, 0.75, 1.5, { m: tr, b: 0.1, p: 0.25, c: '#b98f66' }); vxPorta(L, N, 1.4, 1, 2.35, '#7d5136', { m: tr, v: 0.4 }); vxPorta(L, N, 4.6, 2.5, 2.5, '#4b6159', { m: tr, hor: 1, paso: 0.16 }); vxPorta(L, N, 7.6, 1, 2.35, '#52564f', { m: tr, v: 1 }); c('vcol', N.L, 0.03, 0.05, N.L / 2, 3.1, 0.02, '#33292a'); for (const x of [3, 8]) vxFies(L, E, E.L - x, 4.3, 0.9, 1.2, { m: tr, b: 0.1 }); vxCol(P, H); });
  casa('vermella2', (L, P, K) => { const N = K[2], H = 5, tr = '#9a7355'; malePlanta(L, 'cal', P, -1, H, '#8a4440'); pvTeito(L, P, H, 1.3, '#c39a85', 0.35); vxZocolo(L, N, 0.95); vxFies(L, N, 3.8, 4, 0.85, 1.1, { m: tr, b: 0.1, p: 0.3, c: '#b98f66' }); vxPorta(L, N, 2, 1.9, 2.4, '#4b6159', { m: tr, v: 0.9 }); vxPorta(L, N, 5.6, 1.9, 2.4, '#4d5650', { m: tr, v: 0.9 }); vxCol(P, H); });
  casa('alta', vxAlta); casa('ladrillo', L => vxMuros(L)); vxFondo(A, scene, M);
  if (!MINIMA.on) { const pon = obraPon(W), T = { chapa: loteChapa(), vidro: loteVidro() }; [[448.4, -673.35, 1.57, 3], [470.9, -682.1, 0.15, 5]].forEach(q => cocheFixo(A, T, W, pon, ...q, 0.06)); T.chapa.build(scene); T.vidro.build(scene); }
}
/* zócolo de cachote con xuntas */
function vxZocolo(L, K, h) { const c = prCx(L, K); c('vcol', K.L, h, 0.06, K.L / 2, h / 2, 0.02, '#7d6c58'); for (let i = 0; i < K.L * 7; i++) { const w = 0.16 + cenHash(i, 1913, 1) * 0.24; c('vcol', w, 0.13, 0.07, w / 2 + cenHash(i, 1913, 2) * (K.L - w), 0.09 + (i % Math.floor(h / 0.16)) * 0.16, 0.022, ['#96785a', '#a68c6b', '#857663', '#b09a78'][i % 4]); } }
/* número 3: chapado de granito rosado en perpiaños, galería branca e portal de garaxe con vidros */
function vxTres(L, P, [S, E, N, O]) {
  const H = 6.3, cor = '#9a8d82', c = prCx(L, S), l = S.L, X = d => l - d; malePlanta(L, 'cal', P, -1, H, cor); pvTeito(L, P, H, 1.8, '#d0a590', 0.1);
  for (const y of [0.75, 1.75, 2.75, 3.3, 4.2, 5.2]) { c('vcol', l, 0.02, 0.02, l / 2, y, 0.004, '#6f645b'); } for (let i = 0; i < 24; i++) c('vcol', 0.02, 1, 0.02, 0.4 + (i % 8) * 1.75 + (i >> 3) * 0.6, 0.75 + (i >> 3) * 1.95, 0.004, '#7b7067');
  c('vcol', l + 0.3, 0.16, 0.75, l / 2, H + 0.02, 0.36, '#8d8a84'); c('vcol', l + 0.3, 0.12, 0.14, l / 2, H + 0.06, 0.76, '#3f4446');
  vxFies(L, S, X(1.6), 1.75, 1.35, 1.35, { q: 1, p: 0 }); vxFies(L, S, X(4.1), 1.75, 1.05, 1.25, { q: 1, p: 0 }); vxFies(L, S, X(5.6), 1.85, 0.35, 1.2, { p: 0 }); vxPorta(L, S, X(6.8), 1, 2.3, '#8b5d41', { m: '#776b62', v: 0.5 }); vxPorta(L, S, X(8.5), 1, 2.3, '#c9cbc8', { m: '#776b62', v: 1 });
  vxPorta(L, S, X(11.4), 2.7, 2.6, '#cfd0cc', { m: '#776b62', paso: 0.22, v: 1.25 }); for (let k = 0; k < 13; k++) c('vcol', 0.025, 1.25, 0.03, X(12.65) + k * 0.21, 1.88, 0.1, '#e2e3df'); c('vcol', 2.7, 0.06, 0.04, X(11.4), 1.9, 0.1, '#e2e3df');
  vxFies(L, S, X(1.7), 4.75, 1.6, 1.5, { q: 1, p: 0 }); vxFies(L, S, X(4.3), 4.75, 1.1, 1.4, { q: 1, p: 0 }); vxFies(L, S, X(12.3), 4.75, 1.8, 1.45, { q: 1, p: 0 });
  // galería sobre a súa base de granito
  { const a = X(8.9), b = X(5.5), m = (a + b) / 2, w = b - a; c('vcol', w + 0.16, 0.35, 0.82, m, 3.25, 0.4, cor); c('vcol', w, 0.85, 0.7, m, 3.85, 0.35, '#d9dad6'); c('vidro', w - 0.04, 1.75, 0.66, m, 5.15, 0.34, '#4f6068'); c('vcol', w, 0.14, 0.72, m, 6.1, 0.35, '#d9dad6'); for (let k = 0; k <= 5; k++) c('vcol', 0.08, 2.7, 0.06, a + 0.04 + k * (w - 0.08) / 5, 4.8, 0.68, '#dddeda'); for (const y of [4.75, 5.45]) c('vcol', w, 0.05, 0.05, m, y, 0.69, '#dddeda'); for (const x of [a, b]) for (const y of [4.3, 4.75, 5.45]) c('vcol', 0.05, 0.05, 0.7, x, y, 0.35, '#dddeda'); for (let k = 0; k < 5; k++) c('vcol', (w - 0.6) / 5, 0.55, 0.03, a + 0.06 + (k + 0.5) * (w - 0.1) / 5, 3.85, 0.7, '#c5c7c3'); }
  // balcón pequeno de formigón
  c('vcol', 1.5, 0.16, 0.85, X(10.1), 3.28, 0.42, '#8a8782'); c('vcol', 1.5, 0.8, 0.08, X(10.1), 3.72, 0.82, '#938f89'); for (const d of [-0.72, 0.72]) c('vcol', 0.08, 0.8, 0.8, X(10.1) + d, 3.72, 0.42, '#938f89'); c('vcol', 0.9, 2.1, 0.05, X(10.1), 4.5, 0.01, '#cfd0cc'); c('vidro', 0.7, 1.6, 0.06, X(10.1), 4.6, 0.012, '#4f6068');
  for (const x of [2, 5.5]) vxFies(L, O, x, 4.7, 1, 1.2, { p: 0.4 }); for (const x of [3, 7, 11]) vxFies(L, N, x, 4.7, 1, 1.2, { p: 0.4 }); vxCol(P, H);
}
/* a casa branca alta: testeiro cara ao cruce con fiestras de faiado, baixo de granito escuro */
function vxBranca(L, P, [S, E, N, O]) {
  const H = 8.5, pe = '#7e8384', c = prCx(L, S), e = prCx(L, E); malePlanta(L, 'cal', P, -1, H, '#c9c9c4'); vxCume(L, P, H, 2.5, 1, '#c79c86', '#c9c9c4', 0.5);
  c('cal', S.L, H - 3.1, 0.04, S.L / 2, (H + 3.1) / 2, 0.01, '#c3bfb3'); c('vcol', S.L + 0.05, 3.1, 0.07, S.L / 2, 1.55, 0.02, '#5f6567'); for (let i = 0; i < 5; i++) c('vcol', 0.015, 3.1, 0.075, 1.4 + i * 1.4, 1.55, 0.021, '#4b5052'); for (const y of [1, 2.1]) c('vcol', S.L, 0.015, 0.075, S.L / 2, y, 0.021, '#4b5052');
  vxPorta(L, S, 6.3, 1.05, 2.35, '#d5d6d3', { m: '#4b5052' }); for (let i = 0; i < 8; i++) c('vidro', 0.14, 0.34, 0.09, 6.05 + (i % 3) * 0.25, 0.5 + (i * 0.26), 0.045, '#2b3336'); vxPorta(L, S, 2.6, 2.7, 2.55, '#a7abaa', { m: '#4b5052', hor: 1, paso: 0.35 });
  for (const y of [4.6, 7.15]) for (const x of [1.7, 4.3, 6.8]) vxFies(L, S, x, y, 1.25, 1.35, { m: pe, p: 0.75 });
  // testeiro: banda gris abaixo, dúas fiestras por andar e dous ventanucos no faiado
  e('vcol', E.L, 2.5, 0.05, E.L / 2, 1.25, 0.01, '#9c9c97'); e('vcol', E.L, 0.45, 0.055, E.L / 2, 0.22, 0.012, '#a89c86'); e('vcol', E.L, 0.5, 0.055, E.L / 2, 2.75, 0.01, '#aeb5bd'); for (const x of [5.3, 7.3]) { e('vcol', 0.95, 2, 0.08, x, 1.05, 0.02, '#d3d4d1'); vxFies(L, E, x + (x < 6 ? 0.2 : -0.4), 4.5, 0.75, 1.15, { m: '#a3a8ac', b: 0.08, p: 0 }); }
  for (const x of [4.3, 8]) vxFies(L, E, x, 7.1, 1.05, 1.1, { m: '#8d9499', p: 0.9 }); for (const x of [5.3, 6.6]) { e('vcol', 0.8, 1.05, 0.06, x, 9.2, 0.012, '#8d9499'); e('vcol', 0.66, 0.9, 0.07, x, 9.2, 0.013, '#77828a'); } vxLama(L, E, H, 22, '#b3b3ad', 1917); pvCano(L, S, S.L - 0.05, H);
  { const g = (a, b, w) => emblemaBarra(L.vcol, E, a, b, w, '#8d9090'); g([5.9, H + 2, -0.6], [5.9, H + 4.6, -0.6], 0.05); g([5.1, H + 4.4, -0.6], [6.7, H + 4.4, -0.6], 0.03); g([5.4, H + 3.8, -0.6], [6.4, H + 3.8, -0.6], 0.03); }
  for (const y of [4.6, 7.1]) for (const x of [2.5, 6]) vxFies(L, N, x, y, 1.1, 1.2, { m: pe }); vxCol(P, H);
}
/* casa crema de marcos cor terra, do número 10 */
function vxCrema(L, P, [S, E, N, O]) {
  const H = 5.7, te = '#a67c64', c = prCx(L, S), l = S.L, X = d => l - d; malePlanta(L, 'cal', P, -1, H, '#cdbd98'); vxCume(L, P, H, 2, 1, '#c79c86', '#cdbd98', 0.45); c('vcol', l, 1.05, 0.05, l / 2, 0.52, 0.01, te); c('vcol', l + 0.3, 0.14, 0.14, l / 2, H - 0.1, 0.46, '#77736c');
  for (const [d, w, h, v] of [[1.15, 1, 2.45, 0.5], [3.7, 1.9, 2.6, 0.55], [7.2, 2.2, 2.5, 0.75], [9.8, 1, 2.4, 0.5]]) vxPorta(L, S, X(d), w, h, d === 1.15 || d === 9.8 ? '#6b4a38' : '#8b9492', { m: te, v, paso: 0.2 });
  for (const [d, w, h] of [[1.7, 1.45, 1.35], [4, 0.5, 1.25], [6, 1.1, 1.3], [8.9, 1.1, 1.3]]) { vxFies(L, S, X(d), 4.25, w, h, { m: te, b: 0.13, p: 0.85, c: '#c4b9ac' }); for (const y of [3.7, 3.85, 4]) c('vcol', w + 0.1, 0.03, 0.03, X(d), y, 0.22, '#4f4a45'); for (const s of [-1, 1]) c('vcol', 0.03, 0.36, 0.2, X(d) + s * (w / 2 + 0.04), 3.85, 0.13, '#4f4a45'); }
  c('vcol', l, 0.03, 0.05, l / 2, 3.05, 0.03, '#3b3835'); for (const d of [2.45, 2.3]) c('vcol', 0.35, 0.45, 0.05, X(d), d > 2.4 ? 1.9 : 0.8, 0.02, '#b9b5a8');
  for (let i = 0; i < 40; i++) { const g = new THREE.IcosahedronGeometry(0.13 + cenHash(i, 1919, 1) * 0.1, 0); g.scale(1, 1, 0.55); g.translate(0.15 + cenHash(i, 1919, 2) * 0.45, 0.3 + i * 0.105, 0.1); S.pon(L.vcol, g, ['#4f6a2b', '#64792f', '#3f5a26'][i % 3]); }
  // banco e pedra á porta
  const B = X(6.1); for (const z of [0.5, 0.66, 0.82]) c('vcol', 1.5, 0.05, 0.13, B, 0.52, z, '#5b4634'); for (const y of [0.72, 0.9]) c('vcol', 1.5, 0.12, 0.05, B, y, 0.42, '#5b4634'); for (const s of [-0.6, 0.6]) { c('vcol', 0.06, 0.5, 0.5, B + s, 0.26, 0.64, '#2d3032'); c('vcol', 0.06, 0.5, 0.05, B + s, 0.75, 0.39, '#2d3032'); } { const g = new THREE.IcosahedronGeometry(0.3, 1); g.scale(1.1, 0.7, 0.9); g.translate(X(2.6), 0.24, 0.6); S.pon(L.vcol, g, '#77736a'); }
  for (const x of [3, 7]) vxFies(L, N, x, 4.2, 1.1, 1.2, { m: te, b: 0.1 }); vxCol(P, H);
}
/* casa de pedra retirada, con peche baixo e táboas */
function vxPedra(L, P, [S, E, N, O]) {
  const H = 5.2, c = prCx(L, S), cor = '#aaa391'; malePlanta(L, 'cal', P, -1, H, cor); pvTeito(L, P, H, 1.9, '#cf9f86', 0.55); c('vcol', S.L + 0.9, 0.2, 0.5, S.L / 2, H - 0.06, 0.3, '#945f45'); for (const y of [0.9, 1.8, 2.7, 3.6, 4.5]) c('vcol', S.L, 0.02, 0.02, S.L / 2, y, 0.004, '#857f70');
  for (const x of [2.1, 5.4]) vxFies(L, S, x, 4, 1.15, 1.15, { m: '#bdb7a6', b: 0.12, p: 0.55, c: '#744a33' }); vxFies(L, S, 2.1, 1.5, 1.15, 1.25, { m: '#bdb7a6', b: 0.12, p: 0.2, c: '#744a33' }); vxPorta(L, S, 5.4, 1, 2.3, '#6b422e', { m: '#bdb7a6' }); for (const x of [3, 7]) vxFies(L, N, x, 4, 1, 1.1, { c: '#744a33' });
  const K = obraCara([421.9, -682.55], [429.6, -682.2]), m = prCx(L, K); m('vcol', K.L, 0.45, 0.25, K.L / 2, 0.22, 0, '#938d7d'); for (const x of [0.15, 2.8, 3.9, K.L - 0.15]) { m('vcol', 0.34, 1.65, 0.34, x, 0.82, 0, '#a29b8a'); m('vcol', 0.42, 0.08, 0.42, x, 1.68, 0, '#8d8676'); } for (const [a, b] of [[0.3, 2.65], [2.95, 3.75], [4.05, K.L - 0.3]]) for (const y of [0.65, 0.95, 1.25]) m('vcol', b - a, 0.2, 0.05, (a + b) / 2, y, 0, '#8d5b3b'); emblemaFreo(K, 0, 0, K.L, 0, 1.7, 'muro'); vxCol(P, H);
}
function vxCochera(L, P, [S, E, N, O]) { const H = 3.5, c = prCx(L, S); malePlanta(L, 'cal', P, -1, H, '#aba493'); L.vcol.add(colorize(obraPlanta(P, H, H + 0.14), '#7f7a6e')); c('vcol', S.L + 0.1, 0.24, 0.16, S.L / 2, H - 0.1, 0.06, '#8d8778'); c('vcol', S.L, 0.02, 0.02, S.L / 2, 2.95, 0.004, '#857f70'); vxPorta(L, S, S.L / 2, 2.9, 2.55, '#86674b', { m: '#99927f', hor: 1, paso: 0.3 }); vxCol(P, H); }
/* a casa amarela do fondo, con testeiro á rúa */
function vxAmarela(L, P, [S, E, N, O]) {
  const H = 4.4, am = '#b98f45', c = prCx(L, S), l = S.L; malePlanta(L, 'cal', P, -1, H, am); vxCume(L, P, H, 1.9, 0, '#c39a85', am, 0.4); c('vcol', l, 0.2, 0.04, l / 2, 3.15, 0.01, '#bdb6a6'); vxFies(L, S, 1.3, 1.75, 0.85, 1.15, { m: '#dedfdb', b: 0.07, q: 1, p: 0 }); vxPorta(L, S, 3.3, 0.95, 2.3, '#d5d6d3', { m: '#dedfdb' }); vxFies(L, S, 5.4, 1.8, 0.95, 1.2, { m: '#dedfdb', b: 0.07, q: 1, p: 0 }); pvCano(L, S, 0.06, H - 0.1, 0.1); c('vcol', 0.3, 0.3, 0.06, 1.9, 0.5, 0.02, '#c9c9c4');
  for (const x of [3, 7.5]) vxFies(L, O, x, 1.8, 1, 1.15, { m: '#dedfdb', b: 0.07, q: 1, p: 0 }); vxFies(L, N, l / 2, 1.8, 1, 1.15, { m: '#dedfdb', b: 0.07, p: 0 });
  for (let i = 0; i < 26; i++) { const r = 0.2 + cenHash(i, 1921, 1) * 0.16, g = new THREE.IcosahedronGeometry(r, 0); g.translate(5.3 + cenHash(i, 1921, 2) * 2, 0.2 + cenHash(i, 1921, 3) * 0.55, 0.35 + cenHash(i, 1921, 4) * 0.35); S.pon(L.vcol, g, i % 6 ? ['#39541f', '#4a6527', '#2f4a1d'][i % 3] : '#b7a5a8'); } vxCol(P, H);
}
/* o bloque alto do lado esquerdo, coa galería de vidro voada no último andar */
function vxAlta(L, P, [S, E, N, O]) {
  const H = 10.6, cor = '#b5b2a8', c = prCx(L, N), l = N.L; malePlanta(L, 'cal', P, -1, H, cor); pvTeito(L, P, H, 1.5, '#c39a85', 0.3);
  for (const x of [0.25, l / 2, l - 0.25]) c('vcol', 0.35, H, 0.3, x, H / 2, 0.14, '#a5a298'); for (const y of [3.05, 5.9]) c('vcol', l, 0.25, 0.34, l / 2, y, 0.16, '#a5a298'); for (const x of [2.6, 7]) { vxPorta(L, N, x, 2.9, 2.6, '#a4a9a8', { hor: 1, paso: 0.3 }); vxFies(L, N, x, 4.5, 2.2, 1.3, { p: 0.4, c: '#bdb9aa' }); vxFies(L, N, x, 7.1, 2.2, 1.2, { p: 0.4, c: '#bdb9aa' }); }
  c('vcol', l + 0.1, 1.1, 1.25, l / 2, 8.5, 0.6, '#a39f94'); c('vidro', l, 1.1, 1.1, l / 2, 9.6, 0.55, '#59676c'); c('vcol', l + 0.2, 0.16, 1.4, l / 2, 10.2, 0.6, '#8c8980'); for (let k = 0; k <= 12; k++) c('vcol', 0.07, 1.1, 0.06, 0.05 + k * (l - 0.1) / 12, 9.6, 1.12, '#c9cac5');
  vxFies(L, E, E.L - 1.2, 9.4, 0.9, 1, { p: 0 }); vxLama(L, E, H, 26, '#8f8c81', 1923); for (const y of [4.5, 7.1]) for (const x of [3, 7]) { vxFies(L, O, x, y, 1.1, 1.2, { c: '#bdb9aa' }); vxFies(L, S, x, y, 1.1, 1.2, { c: '#bdb9aa' }); } vxCol(P, H);
}
/* portóns de chapa e tapias entre as casas da esquerda, e a tapia da horta con parra á dereita */
function vxMuros(L) {
  const chapa = (c, x0, x1, h) => { c('vcol', x1 - x0, h, 0.05, (x0 + x1) / 2, h / 2, 0, '#77858b'); for (let x = x0 + 0.08; x < x1; x += 0.16) c('vcol', 0.05, h, 0.08, x, h / 2, 0, '#8b999f'); }, la = (K, x0, x1, h, s) => { const c = prCx(L, K); c('vcol', x1 - x0, h, 0.16, (x0 + x1) / 2, h / 2, 0, '#9a5239'); for (let y = 0.14; y < h; y += 0.14) c('vcol', x1 - x0, 0.02, 0.17, (x0 + x1) / 2, y, 0, '#b39b88'); for (let i = 0; i < (x1 - x0) * 5; i++) c('vcol', 0.26, 0.11, 0.172, x0 + 0.15 + cenHash(i, s, 1) * (x1 - x0 - 0.3), (Math.floor(cenHash(i, s, 2) * (h / 0.14 - 1)) + 0.5) * 0.14, 0, i % 2 ? '#84432e' : '#b06545'); };
  { const K = obraCara([474.2, -674.5], [470.8, -674.95]), c = prCx(L, K); chapa(c, 0.5, K.L - 0.1, 2); c('vcol', 0.45, 2.1, 0.3, 0.22, 1.05, 0, '#6c6a57'); c('vcol', K.L, 0.3, 0.3, K.L / 2, 2.2, 0, '#5f6343'); emblemaFreo(K, 0, 0, K.L, 0, 2.3, 'muro'); }
  { const K = obraCara([466.6, -675.8], [459.4, -676.45]), c = prCx(L, K); c('vcol', K.L, 2.3, 0.25, K.L / 2, 1.15, -0.02, '#b3b1a8'); chapa(c, 1, 3.4, 2.1); c('vcol', 2.5, 0.2, 0.3, 2.2, 2.2, 0, '#5f6343'); emblemaFreo(K, 0, 0, K.L, 0, 2.4, 'muro'); }
  // horta
  { const K = obraCara([456.2, -681.9], [466.2, -681.2]); la(K, 0, K.L, 1.45, 1927); la(obraCara([466.2, -681.2], [467, -687]), 0, 5.8, 1, 1928); la(obraCara([449.9, -688], [466.8, -686.6]), 0, 16.9, 1.1, 1929); emblemaFreo(K, 0, 0, K.L, 0, 1.5, 'muro'); }
  { const K = obraCara([449.1, -680.9], [456.2, -681.9]), c = prCx(L, K); chapa(c, 2.6, K.L - 0.3, 1.9); c('cal', 0.4, 2.4, 0.4, 0.25, 1.2, 0, '#b9b19b'); c('cal', 0.4, 2.4, 0.4, 1.75, 1.2, 0, '#b9b19b'); c('vcol', 2.1, 0.16, 0.6, 1, 2.45, 0, '#8d8570'); for (let k = 0; k < 8; k++) c('vcol', 0.03, 2, 0.03, 0.52 + k * 0.14, 1.1, 0, '#22262a'); la(K, 1.98, 2.5, 1.9, 1931); la(K, K.L - 0.3, K.L, 1.9, 1932); emblemaFreo(K, 0, 0, K.L, 0, 2, 'muro'); }
  // parra sobre postes
  { const K = obraCara([450, -684.6], [465.5, -683.6]), c = prCx(L, K); for (let x = 0.6; x < K.L; x += 3.6) c('vcol', 0.08, 2.3, 0.08, x, 1.15, 0, '#6b3f34'); c('vcol', K.L, 0.05, 0.05, K.L / 2, 2.25, 0, '#3b3835'); const n = MINIMA.on ? 90 : 300; for (let i = 0; i < n; i++) { const g = new THREE.IcosahedronGeometry((MINIMA.on ? 0.14 : 0.08) + cenHash(i, 1933, 1) * 0.09, 0); g.scale(1.3, 0.7, 1); g.translate(cenHash(i, 1933, 2) * K.L, 2.3 + (cenHash(i, 1933, 3) - 0.6) * 0.6, (cenHash(i, 1933, 4) - 0.5) * 0.9); K.pon(L.vcol, g, ['#8f7a2a', '#6f7c31', '#a5691f', '#5d6c2c'][i % 4]); } }
}
/* asfalto que se abre ao pasar a horta, beirarrúas de lousa soltas e liñas descontinuas do bordo */
function vxChan(A, M) {
  const asf = [[451.2, -679.4], [449, -679.2], [441, -679.6], [430, -680.6], [422, -680.95], [417.4, -680.85], [411, -681.5], [406.2, -682], [405.9, -675.4], [415, -675.2], [428.7, -675.9], [436.2, -675.3], [445.2, -674.8], [445.2, -672.4], [451.6, -672.3], [452, -676.2]].reverse();
  rdChan(M.asfalto, asf, 0.075, null, 12, 5); const lousa = (P, cor) => rdChan(M.paseo, P, 0.1, cor, 3, 3); lousa([[487, -677.05], [494.5, -676.35], [494.1, -677], [487.1, -677.5]].reverse());
  lousa([[441, -679.7], [449, -679.25], [449, -680.5], [440.7, -681]].reverse()); lousa([[429.9, -680.7], [441, -679.7], [440.7, -681], [429.7, -682]].reverse()); lousa([[410.2, -681.6], [417.4, -680.85], [422, -680.95], [429.9, -680.7], [429.7, -682.1], [421.9, -682.7], [417.6, -683.2], [410.1, -683.9]].reverse()); lousa([[473.6, -678.2], [487, -677.1], [487.1, -677.5], [473.5, -678.7]].reverse());
  lousa([[436.2, -674.2], [445, -673.7], [445.1, -674.7], [436.2, -675.2]].reverse()); lousa([[415.3, -674.1], [428.7, -674.8], [436.2, -674.2], [436.2, -675.2], [428.7, -675.8], [415.2, -675.1]].reverse());
  lousa([[447.6, -674.6], [449.2, -674.6], [449.2, -675.9], [447.6, -675.9]].reverse());
  // paso de peóns na boca da rúa
  for (let k = -2; k <= 2; k++) { const x = 495.2 + 0.3 * k * 0.92, z = -674.1 - 0.95 * k * 0.92; rdLina(M.raia, [[x - 1.7, z - 0.45], [x + 1.7, z + 0.45]], 0.48, 0.1); }
  const c = [1.5, 1.1]; rdLina(M.raia, [[473.7, -678.05], [486.9, -676.95]], 0.13, 0.11, '#cfcfc8', [6, 0.5]); rdLina(M.raia, [[411.5, -681.3], [417.4, -680.7], [422, -680.8], [430, -680.5], [441, -679.5], [449, -679.1], [452.5, -680], [457.5, -680.9], [466.8, -680.2], [473.6, -678.95]], 0.13, 0.11, '#cfcfc8', c); rdLina(M.raia, [[407.5, -675.6], [428.7, -676.05], [436.2, -675.45], [445, -674.95]], 0.13, 0.11, '#cfcfc8', c); rdLina(M.raia, [[453.3, -676.75], [460, -676.85], [466.7, -676.05], [474, -674.8], [479.2, -674.1], [485, -673.3]], 0.13, 0.11, '#cfcfc8', c);
}
/* o fondo da rúa: varanda, banco, papeleira, muro de bloque, sebe e a árbore grande */
function vxFondo(A, scene, M) {
  rixido(A, scene, RD.W, 407, -680, L => {
    const K = obraCara([404.9, -681.2], [404.9, -674.9]), ne = '#3c4144'; { const k = obraCara([404.9, -674.9], [404.9, -681.2]), c = prCx(L, k); void c; emblemaVaranda(L, k, 0, 0, k.L, 0, 0, 1.05, ne, MINIMA.on ? 0.3 : 0.16); emblemaFreo(k, 0, 0, k.L, 0, 1.1); }
    const c = prCx(L, obraCara([405.7, -675.4], [405.7, -678])); void K; const C = obraCara([405.8, -678.2], [405.8, -675.8]), b = prCx(L, C); for (const z of [-0.2, 0, 0.2]) b('vcol', 2.2, 0.05, 0.16, 1.2, 0.46, z, '#5f4431'); for (const y of [0.66, 0.84]) b('vcol', 2.2, 0.13, 0.05, 1.2, y, C.ry > 0 ? -0.34 : 0.34, '#5f4431'); for (const x of [0.35, 2.05]) { b('vcol', 0.06, 0.46, 0.5, x, 0.23, 0, '#26292b'); b('vcol', 0.05, 0.5, 0.05, x, 0.7, C.ry > 0 ? -0.34 : 0.34, '#26292b'); } addOBB(405.8, -677, 1.1, 0.25, C.ry, 0.5, 'banco', 0); void c;
    { const g = new THREE.CylinderGeometry(0.22, 0.2, 0.85, 10); g.translate(405.5, 0.55, -680.2); L.vcol.add(colorize(g, '#454b4e')); addCircCol0(405.5, -680.2, 0.22, 1, 'papeleira', 0); }
    for (const [p, q] of [[[407.5, -686.2], [409.8, -684.6]], [[404.9, -692.5], [407.5, -686.2]]]) { const k = obraCara(p, q), m = prCx(L, k); m('cal', k.L, 1.15, 0.22, k.L / 2, 0.55, 0, '#8b8a84'); for (const y of [0.3, 0.55, 0.8]) m('vcol', k.L, 0.02, 0.23, k.L / 2, y, 0, '#73726c'); m('vcol', k.L, 0.08, 0.34, k.L / 2, 1.15, 0, '#77685a'); emblemaFreo(k, 0, 0, k.L, 0, 1.2, 'muro'); }
    // peche de ferro verde sobre murete, á esquerda
    { const k = obraCara([415, -674.3], [405.2, -674.6]), m = prCx(L, k); m('cal', k.L, 0.6, 0.25, k.L / 2, 0.3, 0, '#8d8b80'); for (let x = 0; x <= k.L; x += 2.4) m('vcol', 0.2, 1.9, 0.2, Math.min(x, k.L - 0.1), 0.95, 0, '#8d8b80'); emblemaVaranda(L, k, 0, 0, k.L, 0, 0.6, 1.1, '#2b4a3c', MINIMA.on ? 0.3 : 0.18); emblemaFreo(k, 0, 0, k.L, 0, 1.8, 'muro'); }
    { const k = obraCara([428.7, -674.7], [424.9, -673.5]), m = prCx(L, k); m('cal', k.L, 2.3, 0.2, k.L / 2, 1.15, 0, '#a9a79d'); vxPorta(L, k, k.L / 2, 1, 2, '#6f7774'); emblemaFreo(k, 0, 0, k.L, 0, 2.3, 'muro'); }
  });
  const ou = new THREE.Color(0.42, 0.31, 0.07), ve = new THREE.Color(0.11, 0.155, 0.05), fe = new THREE.Color(0.3, 0.17, 0.05), po = (t, x, z, s, c, r) => { arbore(t, x, 0, z, s, x * 1.7, c, s); if (r) addCircCol0(x, z, r, 6, 'arbore'); };
  po('carballo', 390, -681.5, 1.75, ou, 0.6); po('bidueiro', 399.5, -671.5, 1.1, fe, 0.3); po('ameneiro', 408.5, -669, 1.2, ve, 0.3); po('ameneiro', 401.5, -667, 1.15, fe, 0.3); po('bidueiro', 482.4, -668.9, 0.75, fe, 0.25);
  for (const [x, z, c] of [[403.3, -679.5, ve], [403.2, -676.5, fe], [402.9, -674.3, ve], [408.7, -688.5, ve], [407.2, -690.5, fe], [408, -692.5, ve], [412, -672.8, ve], [409.5, -672.7, ve], [464.8, -684.8, ve], [458, -685.3, ve], [453, -684, ve], [468.5, -684.6, ve]]) arbore('mata', x, 0, z, 0.9, x, c);
}
