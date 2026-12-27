'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Ponte Vella, saída cara a Santa Clara e barcas
   A ponte segue as fotos de Oscar: catro arcos desiguais que medran cara á banda
   da praza (o maior pisa xa a herba), dovelas longas, contrafortes que soben ata
   o pretil, tallamares en cuña co remate en costa e con brión, pedra entre gris e
   ocre, liques brancos no pretil e farois negros altos por parellas en cada pía,
   dentro dos apartadoiros. O chan é de laxes pequenas, con beirarrúa só ao norte.
   Na saída, rúa de adoquín, taberna con parra, casas con galerías brancas e o
   convento de Santa Clara co seu adro, cruceiro e magnolio.
   A altura do taboleiro é vellaLombo() (core.js).
   ========================================================== */
/* arcos: [centro ao longo da ponte, luz], de Santa Clara cara á praza. Os tres grandes pásanse nadando (tamén os usa xacia.js) */
const VELLA_VANS = [[-17.3, 4.6], [-8, 7.6], [4.2, 10], [18, 10.4]], VELLA_AUGA = -1.35;
/* pías: [centro, medio ancho, canto sae o tallamar] */
const VELLA_PIAS = [[-13.4, 1.6, 1.7], [-2.5, 1.7, 2], [11, 1.8, 2.2], [24.9, 1.6, 0]];
function vellaLotes(B) {
  const pedra = pbrMat(cantariaMat(new THREE.Color(0.66, 0.59, 0.485), [new THREE.Color(1, 0.46, 0), 0.17], true), 'granito', [CANT_LADO, CANT_LADO]); if (pbrOn()) { pedra.normalMap = TEX.cantariaN; pedra.normalScale.set(2.2, 2.2); }      // no móbil, a mesma que xa leva a torre
  return Object.assign({}, B, { vellaPedra: new Batch(pedra, { solta: true }), vellaChan: new Batch(vellaChanMat(), { cast: false, solta: true }), vellaLuz: new Batch(nightMat(std({ color: 0xf7e8c4, emissive: 0xffc266, emissiveIntensity: 0, roughness: 0.4 }), 0.05, 2.2), { solta: true }) });     // soltas: as cinemáticas en sepia recoñecen a ponte polo seu sitio (js/epoca.js)
}
function buildPonteVella(B, b) {
  const half = b.half, W = b.hw * 2, len = half * 2 + 2, dk = z => vellaLombo(half, z), FONDO = -7.2, SPR = VELLA_AUGA, h = (i, k) => cenHash(i * 3.7, 170, k);
  const pedra = B.vellaPedra, luz = B.vellaLuz;   // lotes de vellaLotes()
  const fre = (c, l) => Math.min(l / 2, dk(c) - 0.6 - SPR);      // da liña da auga á clave
  const rail = (k, x0, x1, z0, z1) => { const m = Math.max(...[0, 0.5, 1].map(f => dk(lerp(z0, z1, f)))); addBoxCol(Math.min(k * (W / 2 + x0), k * (W / 2 + x1)), z0, Math.max(k * (W / 2 + x0), k * (W / 2 + x1)), z1, Math.max(2.7, m + 1.2) + 5, 'rail', -5); };
  // corpo da ponte cos ollos abertos (o debuxo vai en x = -z). Os ocos van ao revés ca o contorno: se non, a bóveda queda sen debuxar
  const s = new THREE.Shape(), N = 40; s.moveTo(-len / 2, FONDO); for (let i = 0; i <= N; i++) { const x = -len / 2 + len * i / N; s.lineTo(x, dk(-x) - 0.06 + (i % N ? 0 : 0.08)); } s.lineTo(len / 2, FONDO);
  for (const [z, l] of VELLA_VANS) { const c = -z, r = l / 2, p = new THREE.Path(); p.moveTo(c + r, FONDO + 0.1); p.lineTo(c + r, SPR); p.absellipse(c, SPR, r, fre(z, l), 0, Math.PI, false); p.lineTo(c - r, FONDO + 0.1); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: W, bevelEnabled: false, curveSegments: 20 }), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) if (Math.abs(n.getZ(i)) > 0.5) u.setXY(i, p.getX(i) / 4, p.getY(i) / 4); else u.setXY(i, p.getZ(i) / 4, (Math.abs(n.getY(i)) > Math.abs(n.getX(i)) ? p.getX(i) : p.getY(i)) / 4);
  g.rotateY(Math.PI / 2); g.translate(-W / 2, 0, 0); pedra.add(g);
  let sem = 400;      // cada bloco é un perpiaño distinto
  const bloco = (w, a, d, x, y, z, cis = 0) => { const q = cantariaPeza(boxGeo(w, a, d), w, a, d, sem++); if (cis) { const t = q.attributes.position; for (let i = 0; i < t.count; i++) t.setY(i, t.getY(i) + t.getZ(i) * cis); } q.translate(x, y, z); pedra.add(q); };
  // dovelas: cuñas longas, unha a unha, da liña do arco cara a fóra
  for (const [c, l] of VELLA_VANS) { const r = l / 2, f = fre(c, l), e = l > 6 ? 0.86 : 0.6, nd = Math.round(Math.PI * (r + f) / 2 / 0.46) | 1, P = []; 
    for (let i = 0, a = 0; i <= nd; i++) { const t = Math.PI * i / nd; a = t; const nx = Math.cos(a) / r, ny = Math.sin(a) / f, m = Math.hypot(nx, ny); P.push([c + Math.cos(a) * r, SPR + Math.sin(a) * f, nx / m, ny / m]); }
    for (const k of [-1, 1]) for (let i = 0; i < nd; i++) { const A = P[i], D = P[i + 1], an = Math.hypot(A[0] - D[0], A[1] - D[1]), eo = e * (0.92 + h(i, c + k) * 0.16), sae = 0.07 + h(i, c + k * 3) * 0.05, q = cantariaPeza(boxGeo(1, 1, 1), 0.2, eo, an, sem++), v = q.attributes.position;
      for (let j = 0; j < v.count; j++) { const X = v.getX(j), o = v.getY(j) > 0 ? eo : -0.015, Q = v.getZ(j) > 0 ? A : D, R_ = v.getZ(j) > 0 ? D : A, j0 = 0.012; v.setXYZ(j, k * (W / 2 - 0.1) + (X > 0 === k > 0 ? k * (0.1 + sae) : 0), Q[1] + Q[3] * o + (R_[1] - Q[1]) * j0 / an, Q[0] + Q[2] * o + (R_[0] - Q[0]) * j0 / an); }
      pedra.add(q); } }
  // contrafortes ata o pretil e, diante, o tallamar en cuña co remate en costa
  const cuna = (k, c, x0, bw, sae, ya, yb) => { const V = [[0, FONDO, -bw], [sae, FONDO, -0.16], [sae, FONDO, 0.16], [0, FONDO, bw], [0, ya, -bw], [sae, yb, -0.16], [sae, yb, 0.16], [0, ya, bw]], o = [], uv = [], cara = (a, b2, c2, d, U) => { for (const i of [a, b2, c2, a, c2, d]) { const q = V[i]; o.push(k * (x0 + q[0]), q[1], c + k * q[2]); uv.push(...U(q)); } }, le = Math.hypot(sae, bw - 0.16) / sae;
    cara(0, 4, 5, 1, q => [(c + q[0] * le) / 4, q[1] / 4]); cara(2, 6, 7, 3, q => [(c + 1 - q[0] * le) / 4, q[1] / 4]); cara(1, 5, 6, 2, q => [q[2] / 4 + 0.3, q[1] / 4]); cara(5, 4, 7, 6, q => [q[2] / 4, q[0] / 4]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(o.length ? Array.from({ length: o.length / 3 }, (_, i) => i) : []); g.computeVertexNormals(); pedra.add(g); };
  for (const [c, a, sae] of VELLA_PIAS) { const top = Math.max(dk(c - a), dk(c + a)) + 1.12, B0 = 0.85, alto = top + 1.05; for (const k of [-1, 1]) {
      const pe = Math.min(dk(c - a), dk(c + a)) - 0.1, q = boxGeo(B0 + 0.55, pe - FONDO, a * 2, [4, 4]), v = q.attributes.uv, d = h(c, k); for (let i = 0; i < v.count; i++) v.setXY(i, v.getX(i) + d, v.getY(i) + FONDO / 4); q.translate(k * (W / 2 + B0 - (B0 + 0.55) / 2), (pe + FONDO) / 2, c); pedra.add(q);
      // enriba da pía o pretil dá a volta e deixa un apartadoiro: dous muros curtos, un longo por fóra e a lousa que os cobre
      const xf = k * (W / 2 + B0 - 0.25), hm = (top - pe) / 2; for (let f = 0; f < 2; f++) { const y = pe + hm * (f + 0.5), nb = 3 - f; for (let i = 0; i < nb; i++) bloco(0.5 + h(i, c + f) * 0.05, hm, a * 2 / nb, xf, y, c - a + a * 2 * (i + 0.5) / nb); for (const e of [-1, 1]) bloco(B0 + 0.55 - 0.5, hm, 0.5 + h(f, c + e) * 0.05, k * (W / 2 + (B0 - 0.55 - 0.5) / 2), y, c + e * (a - 0.25)); }
      for (let i = 0; i < 3; i++) bloco(0.64, 0.17, a * 2 / 3 + 0.02, xf, top + 0.07 + h(i, c + k) * 0.03, c + (i - 1) * (a * 2 / 3 + 0.02)); for (const e of [-1, 1]) bloco(B0 + 0.05, 0.17, 0.62, k * (W / 2 + (B0 - 1.16) / 2), top + 0.075, c + e * (a - 0.25));
      // esquinas de perpiaños grandes, a paus e testas
      for (const e of [-1, 1]) for (let yy = -1.6, i = 0; yy < top - 0.3; i++) { const al = Math.min(top - yy, 0.4 + h(i, c + e) * 0.16), L = i % 2, dz = L ? 0.95 + h(i, 4) * 0.2 : 0.5, dx = L ? 0.45 : 0.8; bloco(dx, al - 0.012, dz, k * (W / 2 + B0 + 0.03 - dx / 2 + h(i, 6) * 0.03), yy + al / 2, c + e * (a + 0.03 - dz / 2 + h(i, 7) * 0.03)); yy += al; }
      if (sae) cuna(k, c, W / 2 + B0 - 0.02, a * 0.72, sae, -1.05 + alto * 0.57, -1.05 + alto * 0.36);
      addCircCol(k * (W / 2 + 0.6), c, a * 0.85, top - 1.9 + 8, 'pía', -8); if (sae) addCircCol(k * (W / 2 + B0 + sae * 0.5), c, 0.7, -1.05 + alto * 0.5 + 8, 'pía', -8); } }
  // pretís entre apartadoiro e apartadoiro: dúas fiadas de perpiaños que seguen o lombo, algo desiguais, e lousa por riba
  const TR = []; { let z = -len / 2; for (const [c, a] of VELLA_PIAS) { TR.push([z, c - a]); z = c + a; } TR.push([z, len / 2]); }
  for (const k of [-1, 1]) { const x = k * (W / 2 - 0.28); TR.forEach(([a0, b0], t) => { const L = b0 - a0, np = Math.max(1, Math.round(L / 1.15)), id = i => i + t * 17, pend = (z0, z1) => (dk(z1) - dk(z0)) / (z1 - z0);
      for (let i = 0; i < np; i++) { const z0 = a0 + L * i / np, z1 = z0 + L / np, a = pend(z0, z1), y = (dk(z0) + dk(z1)) / 2, w = 0.5 + h(id(i), k) * 0.07; bloco(w, 0.62, L / np, x, y + 0.08, (z0 + z1) / 2, a); bloco(w + 0.12, 0.16, L / np - 0.02, x, y + 1.03 + h(id(i), k + 5) * 0.04, (z0 + z1) / 2, a); }
      for (let i = 0; i <= np; i++) { const z0 = Math.max(a0, a0 + L * (i - 0.5) / np), z1 = Math.min(b0, a0 + L * (i + 0.5) / np); bloco(0.5 + h(id(i), k + 9) * 0.07, 0.6, z1 - z0, x, (dk(z0) + dk(z1)) / 2 + 0.68, (z0 + z1) / 2, pend(z0, z1)); }      // segunda fiada, a xunta corrida
      const nc = Math.max(1, Math.round(L / 6)); for (let i = 0; i < nc; i++) rail(k, -0.6, 0.1, a0 + L * i / nc, a0 + L * (i + 1) / nc); });
    for (const [c, a] of VELLA_PIAS) { rail(k, 0.35, 0.85, c - a, c + a); for (const e of [-1, 1]) rail(k, -0.55, 0.85, c + e * (a - 0.25) - 0.25, c + e * (a - 0.25) + 0.25); } }
  vellaChan(B.vellaChan, half, W, dk);
  // herbas e fentos nas xuntas, sobre todo nas esquinas das pías e por riba dos arcos
  for (let i = 0; i < 64; i++) { const k = i % 2 ? 1 : -1, P = VELLA_PIAS[i % 4], pia = h(i, 1) < 0.6, e = h(i, 8) < 0.5 ? -1 : 1, c = pia ? P[0] + e * (P[1] + 0.04) : P[0] + e * (P[1] + 0.3 + h(i, 5) * 3), y = -0.7 + h(i, 2) * (dk(c) + 1.2); if (!pia && VELLA_VANS.some(([a, l]) => Math.abs(c - a) < l / 2 + 0.3 && y < SPR + fre(a, l) + 0.5)) continue;
    for (let j = 0; j < 3; j++) { const q = new THREE.IcosahedronGeometry(0.09 + h(i, 3 + j) * 0.16, 0); q.scale(0.6, 0.8 + h(i, 20 + j), 1); q.translate(k * (W / 2 + 0.08 + (pia ? 0.5 * h(i, 9) : 0)), y - j * 0.13, c + (h(i, 12 + j) - 0.5) * 0.4); B.vcol.add(colorize(q, ['#5d7a34', '#7c8f3c', '#4c6a2e', '#8a9a44'][(i + j) % 4])); } }
  // brión e fentos no remate dos tallamares, e matas que tapan o arco pequeno, que cae na herba
  VELLA_PIAS.forEach(([c, a, sae], n) => { if (!sae) return; const al = Math.max(dk(c - a), dk(c + a)) + 2.17; for (const k of [-1, 1]) for (let i = 0; i < 9; i++) { const f = h(i, n + 30 * k), m = (h(i, n + 50 * k) - 0.5) * 1.5 * a * 0.72 * (1 - f * 0.85), r = 0.1 + h(i, n + 70 * k) * 0.13, q = new THREE.IcosahedronGeometry(r, 0); q.scale(1.5, 0.55, 1.5); q.translate(k * (W / 2 + 0.85 + f * sae), -1.05 + al * lerp(0.57, 0.36, f) + 0.02, c + m); B.vcol.add(colorize(q, ['#6f7f2a', '#8d9434', '#5b6d26'][i % 3])); } });
  { const co = new THREE.Color().setHSL(0.24, 0.45, 0.3).convertSRGBToLinear(); for (const k of [-1, 1]) for (const [a, e] of [[-18.6, 0.7], [-16.4, 0.55]]) { const [X, Z] = fpt(k * (W / 2 + 0.7), a); arbore('mata', X, terrainH(X, Z) + e * 0.4, Z, e, a, co, e * 0.9); } }
  // farois negros de fuste alto: un en cada apartadoiro, de pé no chan e arrimado ao pretil de fóra
  for (const [c] of VELLA_PIAS) for (const k of [-1, 1]) { const x = k * (W / 2 + 0.12), y = dk(c) + 0.19; vellaFarol(B, luz, x, y, c); addCircCol(x, c, 0.14, 4, 'farol', y - 0.3); pushLamp({ x, y: y + 4.35, z: c }); }
  // na herba, a carón da ponte, os postes de volutas cos dous focos que a alumean
  for (const [x, z] of [[-8.6, 19.5], [13, -15.5]]) { const [X, Z] = fpt(x, z); vellaFoco(B, x, terrainH(X, Z), z, x > 0 ? 1 : -1); addCircCol(x, z, 0.24, 5, 'poste', terrainH(X, Z) - 0.2); }
}
/* ---------- o chan, segundo as fotos: calzada de laxes pequenas e longas atravesadas, gastadas e con herba nas xuntas; beirarrúa de lousas
   de granito co seu bordo, só pola banda norte; e o mesmo enlousado nos apartadoiros. Todo nunha textura: a calzada ocupa dende u = 0 ata uCal ---------- */
const VELLA_CHAN = { px: 116, cal: 6.55, bordo: 0.24, lousa: 2.03 };      // puntos por metro e anchos en metros
function vellaChanMat() {
  const { px, cal, bordo, lousa } = VELLA_CHAN, S = 1024, H = appMode() ? 512 : 1024, az = mulberry32(1583), rr = (a, b) => a + (b - a) * az(), c = cnv(S, H), x = c.getContext('2d', { willReadFrequently: true }), hc = cnv(S, H), y = hc.getContext('2d'), C = cal * px;
  x.fillStyle = '#6b6656'; x.fillRect(0, 0, S, H); y.fillStyle = '#000'; y.fillRect(0, 0, S, H);
  for (let i = 0; i < 900 * H / 512; i++) { const a = az() * C, b = az() * H, v = az(), beira = Math.min(a, C - a) < 60; x.fillStyle = v < (beira ? 0.6 : 0.28) ? `rgba(${70 + az() * 40 | 0},${84 + az() * 36 | 0},40,.55)` : v < 0.7 ? 'rgba(52,48,40,.5)' : 'rgba(132,124,104,.45)'; x.beginPath(); x.ellipse(a, b, rr(3, 11), rr(2, 5), 0, 0, 7); x.fill(); }
  const pedra = (a, b, w, h, r, P, q) => { q.beginPath(); const e = (i, u, v) => [a + u * w + P[i] * r * 0.5, b + v * h + P[i + 4] * r * 0.35], [A, B, D, E] = [e(0, 0, 0), e(1, 1, 0), e(2, 1, 1), e(3, 0, 1)]; q.moveTo(A[0] + r, A[1]); q.quadraticCurveTo((A[0] + B[0]) / 2, A[1] + P[0] * 1.5, B[0] - r, B[1]); q.quadraticCurveTo(B[0], B[1], B[0], (B[1] + D[1]) / 2); q.quadraticCurveTo(D[0], D[1], D[0] - r, D[1]); q.quadraticCurveTo((D[0] + E[0]) / 2, D[1] + P[1] * 1.5, E[0] + r, E[1]); q.quadraticCurveTo(E[0], E[1], E[0], (E[1] + A[1]) / 2); q.quadraticCurveTo(A[0], A[1], A[0] + r, A[1]); q.closePath(); };
  const TON = [[176, 172, 158], [186, 180, 162], [168, 166, 156], [182, 172, 156], [160, 158, 150], [190, 186, 172], [172, 160, 146]], n = Math.round(H / 20.5), al = H / n;
  for (let f = 0; f < n; f++) { let a = -rr(0, 30); while (a < C) { const w = rr(32, 54), t = TON[az() * TON.length | 0], k = rr(0.86, 1.1), P = Array.from({ length: 8 }, () => rr(-1, 1)), alto = rr(150, 225) | 0, b = Math.max(a, 2), W = Math.min(a + w, C - 1) - b - rr(2, 5), h = al - rr(2.2, 4.4), v = f * al + (al - h) / 2; a += w; if (W < 9) continue;
      const cor = q => `rgb(${t.map(m => Math.min(255, m * k * q) | 0)})`; x.fillStyle = 'rgba(30,27,20,.5)'; pedra(b, v + 1.6, W, h, 5, P, x); x.fill(); x.fillStyle = cor(0.8); pedra(b, v, W, h, 5, P, x); x.fill(); x.fillStyle = cor(1); pedra(b + 1.5, v + 1, W - 3, h - 3, 4.5, P, x); x.fill(); x.fillStyle = cor(1.07); pedra(b + 4, v + 2, W - 9, h - 7.5, 3, P, x); x.fill();
      for (const [g, l] of [[0, 0.55], [1.5, 0.8], [3.5, 1]]) { const m = alto * l | 0; y.fillStyle = `rgb(${m},${m},${m})`; pedra(b + g, v + g * 0.7, W - g * 2, h - g * 1.4, 5 - g * 0.6, P, y); y.fill(); } } }
  // bordo da beirarrúa, en pezas longas, e lousas grandes lisas
  const laxe = (a, b, w, h, q) => { const t = [188, 182, 168].map(m => m * q | 0); x.fillStyle = '#5f5a4d'; x.fillRect(a, b, w, h); x.fillStyle = `rgb(${t})`; x.fillRect(a + 1, b + 1, w - 2, h - 2); y.fillStyle = '#c8c8c8'; y.fillRect(a + 1.5, b + 1.5, w - 3, h - 3); };
  const B0 = bordo * px, L0 = C + B0, m = H / 512; for (let i = 0; i < 4 * m; i++) laxe(C, i * 128, B0, 128, rr(0.93, 1.02)); { const cols = [0, 0.52, 1]; for (let j = 0; j < 2; j++) for (let i = 0; i < 4 * m; i++) laxe(L0 + cols[j] * (S - L0), ((i + j * 0.5) * 128) % H, (cols[j + 1] - cols[j]) * (S - L0), 128, rr(0.9, 1.04)); laxe(L0 + 0.52 * (S - L0), 0, 0.48 * (S - L0), 64, 0.97); }
  for (let i = 0; i < 90 * m; i++) { x.fillStyle = az() < 0.5 ? 'rgba(80,74,58,.09)' : 'rgba(228,224,208,.1)'; x.beginPath(); x.arc(C + az() * (S - C), az() * H, rr(6, 34), 0, 7); x.fill(); }
  const im = x.getImageData(0, 0, S, H), D = im.data; for (let i = 0; i < D.length; i += 4) { const g = (az() - 0.5) * 30 + (az() < 0.05 ? -20 : 0); D[i] += g; D[i + 1] += g; D[i + 2] += g; } x.putImageData(im, 0, 0);
  const map = toTex(c); map.nitida = appMode(); return pbrMat(std({ map, normalMap: appMode() ? null : normalFrom(hc, 1.6), roughness: 0.9, color: 0xe8e4da, envMapIntensity: 0.4 }), 'granito', [S / px, H / px], { forza: 0.8 });
}
function vellaChan(lote, half, W, dk) {
  const { px, cal, bordo, lousa } = VELLA_CHAN, u = m => m * px / 1024, larg = appMode() ? 512 / px : 1024 / px, xb = VELLA_BEIRA.dende, xi = W / 2 - 0.5, fin = half - 0.45, be = z => vellaBeira(half, z);
  /* tira ao longo da ponte: P(z) dá os puntos [x, altura sobre o taboleiro, u] dun corte; cada par seguido é unha cara */
  const tira = (z0, z1, n, corte) => { const o = [], t = [], I = []; for (let i = 0; i <= n; i++) { const z = lerp(z0, z1, i / n); for (const [a, b, c] of corte(z)) { o.push(a, dk(z) + 0.055 + b, z); t.push(c, z / larg); } } const m = o.length / 3 / (n + 1); for (let i = 0; i < n; i++) for (let j = 0; j < m; j += 2) { const a = i * m + j, b = a + 1, c = a + m, d = c + 1; I.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.setIndex(I); g.computeVertexNormals(); lote.add(g); }, C = u(cal), E = u(cal + bordo);
  tira(-fin, fin, 72, z => [[-xi, 0, u(cal - (xb + xi))], [xb, 0, C - 0.002], [xb, -0.02, E - 0.002], [xb, be(z), C + 0.004], [xb, be(z), C + 0.002], [xb + bordo, be(z), E], [xb + bordo, be(z), E], [xi, be(z), 1]]);
  for (const [c, a] of VELLA_PIAS) { const x1 = W / 2 + 0.38, q = a - 0.46; tira(c - q, c + q, 4, () => [[xi - 0.02, VELLA_BEIRA.alto, E + 0.01], [x1, VELLA_BEIRA.alto, E + 0.01 + u(x1 - xi)]]); tira(c - q, c + q, 4, () => [[-x1, VELLA_BEIRA.alto, 1 - u(x1 - xi)], [-xi + 0.08, VELLA_BEIRA.alto, 1], [-xi + 0.08, VELLA_BEIRA.alto, C + 0.002], [-xi + 0.3, VELLA_BEIRA.alto, E], [-xi + 0.3, VELLA_BEIRA.alto, C + 0.004], [-xi + 0.3, -0.02, E - 0.002]]); }
}
function vellaFoco(B, x, y, z, lado) {
  const pon = (q, u, v, m = B.metalDark) => { q.translate(x, y + v, z + u); m.add(q); }, cil = (a, b, h, v) => pon(new THREE.CylinderGeometry(a, b, h, 10), 0, v);
  pon(boxGeo(0.7, 0.14, 0.7), 0, 0.03, B.concrete); cil(0.17, 0.23, 0.35, 0.27); cil(0.12, 0.16, 0.6, 0.74); cil(0.17, 0.17, 0.08, 1.07); cil(0.07, 0.11, 2.9, 2.5); cil(0.12, 0.12, 0.07, 2); cil(0.12, 0.08, 0.2, 3.95); cil(0.05, 0.05, 0.5, 4.2);
  for (const s of [-1, 1]) { for (const [r, u, v] of [[0.27, 0.36, 3.72], [0.17, 0.72, 3.68], [0.1, 0.36, 3.72]]) { const t = new THREE.TorusGeometry(r, 0.022, 5, 14); t.rotateY(Math.PI / 2); pon(t, s * u, v); } pon(boxGeo(0.05, 0.05, 0.95), s * 0.5, 4.02);
    const f = boxGeo(0.16, 0.62, 0.42); f.rotateZ(lado * 0.12); pon(f, s * 0.86, 4.4); }
}
/* farol das fotos: pé torneado, fuste fino con aneis e lanterna de seis vidros con coroa */
function vellaFarol(B, luz, x, y, z) {
  const pon = (q, v, m = B.metalDark) => { q.translate(x, y + v, z); m.add(q); }, cil = (a, b, h, v, n = 8, m) => pon(new THREE.CylinderGeometry(a, b, h, n), v, m);
  cil(0.15, 0.19, 0.22, 0.11); cil(0.09, 0.14, 0.5, 0.47); cil(0.12, 0.12, 0.06, 0.74); cil(0.045, 0.075, 2.9, 2.2); cil(0.09, 0.09, 0.05, 2.55); cil(0.11, 0.05, 0.2, 3.74); cil(0.17, 0.17, 0.04, 3.86, 6);
  cil(0.23, 0.14, 0.52, 4.14, 6, luz); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, g = boxGeo(0.025, 0.54, 0.025); g.rotateX(0.17); g.translate(0, 0, 0.19); g.rotateY(a); pon(g, 4.14); }
  cil(0.27, 0.27, 0.05, 4.42, 6); cil(0.08, 0.25, 0.22, 4.55, 6); cil(0.09, 0.06, 0.1, 4.7, 6); pon(new THREE.SphereGeometry(0.045, 6, 5), 4.79);
}

/* ---------- barcas: botes de remos e unha lancha vermella, río abaixo da ponte ---------- */
function buildBarcas(scene) {
  const casco = (L, W, H, cor, dentro) => { const pos = [], idx = [], n = 10, out = []; for (let i = 0; i <= n; i++) { const t = i / n, z = (t - 0.5) * L, w = W / 2 * Math.pow(Math.sin(Math.PI * (0.12 + t * 0.88)), 0.6), al = H * (0.42 + 0.35 * Math.abs(t - 0.45) ** 1.5 * 2); pos.push(-w, al, z, -w * 0.62, -H * 0.35, z * 0.93, w * 0.62, -H * 0.35, z * 0.93, w, al, z); } for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const a = i * 4 + k; idx.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); } idx.push(0, 1, 3, 1, 2, 3); const e = n * 4; idx.push(e, e + 3, e + 1, e + 1, e + 3, e + 2);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2)); g.setIndex(idx); g.computeVertexNormals(); out.push(colorize(g, cor)); const d = new THREE.CircleGeometry(1, 16); d.rotateX(-Math.PI / 2); d.scale(W * 0.42, 1, L * 0.44); d.translate(0, H * 0.02, 0); out.push(colorize(d, dentro)); for (const z of [-0.22, 0.05, 0.3]) { const b = boxGeo(W * 0.82, 0.06, 0.28); b.translate(0, H * 0.32, z * L); out.push(colorize(b, dentro)); } return out; };
  const xente = (out, x, z, y, cab, cor, pucha, cara = 1) => { const put = (g, c, a, b, d) => { g.translate(x + a, y + b, z + d * cara); out.push(colorize(g, c)); }; put(new THREE.CylinderGeometry(0.17, 0.2, 0.56, 8), cor, 0, 0.3, 0); put(new THREE.SphereGeometry(0.13, 9, 7), '#d9a884', 0, 0.74, 0); put(new THREE.SphereGeometry(0.14, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), cab, 0, 0.76, -0.01); if (pucha) put(new THREE.CylinderGeometry(0.22, 0.24, 0.03, 10), pucha, 0, 0.8, 0); put(boxGeo(0.32, 0.13, 0.42), '#39485c', 0, 0.06, 0.26); for (const s of [-1, 1]) { const b = new THREE.CylinderGeometry(0.045, 0.045, 0.46, 6); b.rotateX(-1.15 * cara); b.translate(s * 0.19, 0, 0.17); put(b, cor, 0, 0.4, 0); } };
  const M = std({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide }), L = [], D = [[193, 5.5, 'branca', 0.25], [214, -5.2, 'lancha', 2.6], [236, 5.6, 'amarela', 3.3], [262, -5.4, 'branca', 0.1], [287, 5.2, 'amarela', 2.9]];
  for (const [z0, lado, tipo, xiro] of D) { const near = z => { let x = -170, r = null; for (let i = 0; i < 6; i++) { r = riverNear(x, z); x = r.px; } return [r.px, r.pz, r.hw]; }, a = near(z0), b = near(z0 + 6), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, x = a[0] - uz * lado, z = a[1] + ux * lado, g = new THREE.Group(), o = [], lancha = tipo === 'lancha';
    if (lancha) { for (const s of [-1, 1]) { const t = new THREE.CylinderGeometry(0.24, 0.24, 2.9, 9); t.rotateX(Math.PI / 2); t.translate(s * 0.62, 0.18, -0.15); o.push(colorize(t, '#a8242a')); const p = new THREE.CylinderGeometry(0.2, 0.24, 1, 9); p.rotateX(Math.PI / 2); p.rotateY(-s * 0.75); p.translate(s * 0.36, 0.22, 1.55); o.push(colorize(p, '#a8242a')); } const f = boxGeo(1.1, 0.08, 2.9); f.translate(0, 0.06, 0); o.push(colorize(f, '#3a3d40')); const m = boxGeo(0.32, 0.6, 0.3); m.translate(0, 0.45, -1.7); o.push(colorize(m, '#24272a')); xente(o, 0.1, -1.05, 0.22, '#4a3324', '#d8d4c8', null); xente(o, -0.15, 0.6, 0.22, '#2a2220', '#c9782e', null, -1); }
    else { o.push(...casco(3.9, 1.5, 0.62, tipo === 'amarela' ? '#d8b52c' : '#e4e2da', tipo === 'amarela' ? '#c9c3b2' : '#7fa39a')); xente(o, 0, -0.35, 0.2, '#6a4a30', tipo === 'amarela' ? '#e2cf5a' : '#e6e6e2', '#ece7d8'); xente(o, 0.2, 0.95, 0.2, '#2c211c', '#a5485a', null, -1); if (tipo === 'branca') xente(o, -0.3, -1.25, 0.2, '#8a6a3c', '#3c6a86', null); }
    const m = new THREE.Mesh(mergeGeos(o), M); m.castShadow = true; g.add(m); const remos = []; if (!lancha) for (const s of [-1, 1]) { const q = [new THREE.CylinderGeometry(0.03, 0.035, 2.5, 6), boxGeo(0.2, 0.5, 0.04)]; q[0].translate(0, -0.65, 0); q[1].translate(0, -1.95, 0); const r = new THREE.Mesh(mergeGeos(q.map(k => colorize(k, '#a9854f'))), M), e = new THREE.Group(); r.rotation.z = s * 1.18; e.add(r); e.position.set(s * 0.72, 0.42, 0.1); g.add(e); remos.push([e, s]); }
    g.position.set(x, VELLA_AUGA + 0.3, z); g.rotation.y = Math.atan2(ux, uz) + xiro; g.traverse(q => { q.userData.vivo = true; }); scene.add(g); addCircCol(x, z, 1.3, 1.6, 'barca', VELLA_AUGA - 0.5); L.push({ g, remos, y: g.position.y, r: g.rotation.y, f: z0 }); }
  G.anims.push(t => { for (const b of L) { b.g.position.y = b.y + Math.sin(t * 1.2 + b.f) * 0.04; b.g.rotation.z = Math.sin(t * 0.9 + b.f) * 0.035; b.g.rotation.y = b.r + Math.sin(t * 0.25 + b.f) * 0.08; for (const [e, s] of b.remos) { e.rotation.y = s * Math.sin(t * 1.5 + b.f) * 0.45; e.rotation.z = s * (0.1 + Math.cos(t * 1.5 + b.f) * 0.13); } } });
}
/* bidueiros nos noiros, como na vista desde a ponte nova */
function buildBidueiros(scene) {
  const T = []; for (let z = 186; z < 322; z += 7.5) { let x = -175, r = null; for (let i = 0; i < 6; i++) { r = riverNear(x, z); x = r.px; } const c = [r.px, r.pz, r.hw]; for (const s of [-1, 1]) { const d = c[2] + 2.6 + cenHash(z, s) * 1.6, tx = c[0] + s * d, tz = c[1] + (cenHash(z, s, 2) - 0.5) * 3; if (cenHash(z, s, 4) < 0.25 || terrainH(tx, tz) < -0.7 || inStreet(tx, tz, 1) || inRoad(tx, tz, 1.2, true) || bridgeAt(tx, tz) || obbOverlaps(tx, tz, 1, 1, 0, 0.3)) continue; T.push([tx, tz]); } }
  const k = new THREE.Color(); T.forEach(([x, z]) => { const e = 0.85 + cenHash(x, z) * 0.4; k.setHSL(0.19 + cenHash(x, z, 3) * 0.05, 0.5, 0.36 + cenHash(x, z, 5) * 0.08).convertSRGBToLinear(); arbore('bidueiro', x, terrainH(x, z) - 0.1, z, e * 0.92, cenHash(x, z, 1) * 6, k); addCircCol(x, z, 0.18, 6, 'arbore', terrainH(x, z) - 1); });
}

/* ---------- saída da ponte e convento de Santa Clara ---------- */
const enClara = (x, z) => x > -236 && x < -168 && z > 84 && z < 205;
(function () {
  const Z = CENTRO.prazas, cal = (x, z, o) => CENTRO.casas.push([[x, z], Object.assign({ est: 'cal', arcos: false, toldo: null }, o)]);
  Z['Rúa de Santa Clara'] = [[-172, 160], [-172, 172], [-183, 171.5], [-189, 168], [-196, 159], [-216, 160], [-212, 150], [-206, 144], [-201, 136], [-193, 121], [-184, 101], [-178, 95], [-174, 98], [-181, 116], [-185, 140], [-186.5, 158]];
  Z['Rúa de Méndez Casal'] = [[-190, 161], [-186, 167], [-202, 182], [-215, 196], [-222, 203], [-228, 201], [-214, 185], [-200, 170], [-195, 161]];
  Z['Travesía de Santa Clara'] = [[-207, 152], [-213, 152], [-219, 166], [-224, 180], [-221, 184], [-217, 177]];
  cal(-184, 178, { liso: 1, cor: '#d9d6cb', pisos: ['balcons'], marco: '#8f8b80', carp: '#7d97a3', baixo: 'tenda', toldo: '#7a1a2a', rotulo: 'TRES COLLERES', banda: '#2b2a28', H: 5.8, todo: 1 });
  cal(-193, 173.5, { est: 'soar', cor: 0, pisos: ['corrido', 'galarcos'], baixo: 'portas', H: 10.2, todo: 1 });
  cal(-205, 166, { cor: '#a8947c', pisos: ['galarcos'], baixo: 'portas', H: 7.4, todo: 1, zocolo: true });
  cal(-195, 179.5, { cor: '#b9ad93', pisos: ['galeria', 'galeria'], baixo: 'portas' }); cal(-194, 186, { cor: '#b3a78c', pisos: ['galeria', 'balcons'], baixo: 'portas' });
  cal(-183.5, 153, { liso: 1, cor: '#dedbd2', pisos: ['galeria'], gal: '#7e2822', carp: '#7e2822', marco: '#7e2822', baixo: 'vivenda', H: 6.4, todo: 1 });
  cal(-176, 155, { liso: 1, cor: '#dedbd2', pisos: ['fiestras'], carp: '#7e2822', marco: '#7e2822', baixo: 'vivenda', H: 3.7, todo: 1 });
  for (const [x, z, H, t] of [[-216, 150, 6.2], [-202, 128.5, 6.2], [-240, 120, 7.6], [-190, 105, 10], [-223, 166, 6.2]]) CENTRO.casas.push([[x, z], { est: 'convento', H, toldo: null, arcos: false }]);
})();
/* portas, cruces e fiestras do convento, segundo a parede; u e y en metros */
function conventoDebuxa(F, L, H, { R_, x, e, az, vidro, cerco }) {
  const [mx, mz] = F.q.m, luz = '#c9bea4', cruz = (u, y, k = 1) => { R_(u - 0.09 * k, y, 0.18 * k, 1.5 * k, '#2c241c'); R_(u - 0.5 * k, y + 0.85 * k, 1 * k, 0.18 * k, '#2c241c'); R_(u - 0.09 * k, y, 0.03, 1.5 * k, 'rgba(255,240,210,.2)'); };
  const porta = (u, y, w, h) => { cerco(u - w / 2, y, w, h, 0.26, luz); R_(u - w / 2, y, w, h, '#6b3c26'); for (let k = 1; k < 4; k++) R_(u - w / 2 + w * k / 4, y, 0.025, h, 'rgba(0,0,0,.45)'); for (const f of [0.12, 0.5, 0.88]) R_(u - w / 2, y + h * f, w, 0.05, 'rgba(0,0,0,.3)'); }, reixa = (u, y, w, h, g = 0.24) => { cerco(u - w / 2, y, w, h, g, luz); vidro(u - w / 2, y, w, h, { col: '#4a3a2c', fol: 2, ban: 3 }); for (let a = u - w / 2; a <= u + w / 2; a += 0.16) R_(a, y, 0.028, h, '#1d1c1a'); for (let v = y + 0.25; v < y + h; v += 0.3) R_(u - w / 2, v, w, 0.028, '#1d1c1a'); };
  const xeminada = (u, y) => { R_(u - 0.75, y - 0.12, 1.5, 0.12, luz); for (const s of [-0.34, 0.34]) { x.fillStyle = luz; x.beginPath(); x.moveTo(u + s - 0.34, y); x.lineTo(u + s - 0.34, y + 1.25); x.arc(u + s, y + 1.25, 0.34, Math.PI, 0, true); x.lineTo(u + s + 0.34, y); x.fill(); vidro(u + s - 0.23, y, 0.46, 1.5, { col: '#3a3028', fol: 1, ban: 3, arco: true }); } };
  const moldura = y => { R_(0, y, L, 0.16, '#b5aa91'); R_(0, y - 0.05, L, 0.05, 'rgba(30,22,12,.45)'); };
  if (L < 4) return; if (H > 9) { moldura(5.2); if (L < 12) { xeminada(L / 2, 6); return; } porta(3.6, 0.8, 1.35, 3.1); porta(17.4, 0.8, 1.35, 3.1); cruz(10.6, 2.2); cruz(L - 1.6, 2); xeminada(1.3, 6.1); xeminada(5.6, 6.1); xeminada(15.6, 6.1); xeminada(21, 6.1); R_(1.8, 1.9, 0.6, 0.8, '#3a2c20'); return; }
  moldura(4.35); if (H > 7) { if (L > 12) { cruz(1.3, 2.2); reixa(5, 2, 1.1, 1.3, 0.4); cruz(8.4, 2); R_(11.2, 0, 0.09, H, 'rgba(30,22,12,.4)'); R_(11.3, 0, 0.5, H, 'rgba(255,240,205,.14)'); cruz(13, 2); reixa(13.6, 4.9, 1.35, 1.8); reixa(16, 5, 0.6, 0.9); } return; }
  if (mz > 147 && L > 10) { porta(L * 0.5, 0.35, 1.3, 2.9); R_(L * 0.5 - 2.6, 3, 1.5, 0.38, luz); { const u = L * 0.5 + 0.9, y = 4.65; R_(u - 0.5, y, 1, 1.1, '#cfc5ad'); R_(u - 0.36, y + 0.15, 0.72, 0.8, '#a89d84'); R_(u - 0.03, y + 0.15, 0.06, 0.8, '#cfc5ad'); R_(u - 0.36, y + 0.52, 0.72, 0.06, '#cfc5ad'); } reixa(L * 0.82, 1.9, 0.8, 1.1); }
  else { reixa(L * 0.35, 2, 0.9, 1.2); if (L > 6) cruz(L * 0.75, 2.1); }
}
function buildSantaClara(B, scene) {
  const F0 = { pt: (x, z) => [x, z] }, T = (x, z) => terrainH(x, z), lo = new Batch(centroMat(), { cast: false }), ad = new Batch(std({ ...texLousas([98, 93, 86], 26, 16, 26), roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }), { cast: false }), tex = toTex(centroPinceis().pedra), pe = new Batch(std({ map: tex, color: new THREE.Color(0.66, 0.6, 0.48), roughness: 0.95 }));
  // adro e patio da taberna de lousas; calzadas de adoquín
  chanCosta(F0, [[-181.5, 97], [-183.7, 100.8], [-194.9, 121.6], [-193.7, 122.5], [-201.6, 137.5], [-207, 145.2], [-215, 160.2], [-213, 163], [-205, 155.5], [-193.5, 158.5], [-193.2, 141], [-187, 114.5], [-183.4, 99]], lo, 0.06, 4, 4);
  chanCosta(F0, [[-174, 167.5], [-190.5, 167], [-186.6, 171.4], [-180.3, 175.3], [-183.6, 186.5], [-180, 187.5], [-175.5, 176]], lo, 0.05, 4, 4);
  const calzada = P => { const p = pathOf(P); centroTira(p, 0, 12, ad); }; calzada([[-172.8, 164.9], [-189.6, 162]]); calzada([[-189.6, 162], [-193.3, 163.8], [-205.5, 179.4], [-213.5, 188], [-224, 199]]); calzada([[-189.6, 162], [-190.6, 158.4], [-188.7, 140.6], [-182.7, 114.2], [-179, 98.3]]); calzada([[-208.4, 152.8], [-189.6, 162]]);
  // murete, cruceiro, magnolio e xardineira
  const muro = (a, b, h, w) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 1.5), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let i = 0; i < n; i++) { const f = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f, g = boxGeo(L / n + 0.01, h + 0.4, w, [4, 4]), t = boxGeo(L / n - 0.02, 0.14, w + 0.1, [4, 4]); xform(g, x, T(x, z) + h / 2 - 0.2, z, ry); xform(t, x, T(x, z) + h + 0.05, z, ry); pe.add(g); pe.add(t); } const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; addOBB(mx, mz, L / 2, w / 2, ry, h + 1.1, 'murete', T(mx, mz) - 1); };
  muro([-196.6, 154.4], [-195.4, 142.8], 0.72, 0.42); muro([-176.4, 169.6], [-181, 169], 1, 0.5);
  { const x = -199.6, z = 148.6, y = T(x, z), c = (w, h, v) => { const g = boxGeo(w, h, w, [4, 4]); xform(g, x, y + v + h / 2, z, 0.5); pe.add(g); }; c(2.3, 0.4, -0.12); c(1.6, 0.28, 0.28); c(0.95, 0.75, 0.56); c(1.05, 0.12, 1.31); const f = new THREE.CylinderGeometry(0.16, 0.2, 2.9, 8); xform(f, x, y + 2.85, z); pe.add(f); c(0.5, 0.22, 4.28); for (const [w, h, v] of [[0.18, 1.35, 5.15], [0.95, 0.18, 5.35]]) { const g = boxGeo(w, h, 0.16, [4, 4]); xform(g, x, y + v, z, 1.08); pe.add(g); } addCircCol(x, z, 1.05, 2, 'cruceiro', y - 1); addCircCol(x, z, 0.3, 6.5, 'cruceiro', y - 1); }
  { const x = -197.6, z = 139.6, y = T(x, z); arbore('magnolio', x, y, z, 1.08, 0.7, new THREE.Color().setHSL(0.26, 0.45, 0.2).convertSRGBToLinear()); addCircCol(x, z, 0.3, 7, 'magnolio', y - 1); }
  muro([-204.6, 150.4], [-203.4, 148.2], 0.5, 1.3); centroMagnolios(scene, [[-204, 149.3]]);
  // bolardos de aceiro ao longo da rúa e colector verde
  for (const [a, b] of [[[-193.1, 140.6], [-187.1, 114.4]], [[-187.1, 114.4], [-183.6, 100]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < L; s += 1.9) { const x = a[0] + (b[0] - a[0]) * s / L, z = a[1] + (b[1] - a[1]) * s / L, g = new THREE.CylinderGeometry(0.07, 0.07, 0.95, 10); xform(g, x, T(x, z) + 0.48, z); B.metal.add(g); addCircCol(x, z, 0.12, 1.1, 'bolardo', T(x, z) - 0.1); } }
  { const x = -194.9, z = 149, y = T(x, z), g = boxGeo(0.6, 0.95, 0.6), t = boxGeo(0.66, 0.1, 0.7); xform(g, x, y + 0.55, z, 0.1); xform(t, x, y + 1.08, z, 0.1); B.vcol.add(colorize(g, '#2f6a45')); B.vcol.add(colorize(t, '#3a7a50')); addCircCol(x, z, 0.4, 1.2, 'colector', y - 0.1); }
  // escalinata da igrexa e espadana, no marco da fachada (x cara ao norte, z cara á rúa)
  const C = { ox: -193.7, oz: 122.5, rot: 1.077 }, LB = Object.assign({}, B, { pe }), casa = OSM.bldgs.find(b => b.cat && inPoly(-240, 120, b.p)), ref = centroPlano().find(q => q.b === casa), y0 = T(C.ox, C.oz);
  inFrame(LB, scene, C.ox, C.oz, C.rot, L => {
    for (let k = 0; k < 4; k++) { const d = 2.9 - k * 0.42, h = 0.2 * (k + 1), g = boxGeo(20.5 - k * 0.7, h + 0.4, d, [4, 4]); xform(g, 11.4, y0 + h / 2 - 0.2, -1.5 + d / 2); L.pe.add(g); addSWRect(11.4 - 10.25 + k * 0.35, -1.5, 11.4 + 10.25 - k * 0.35, -1.5 + d, h); }
    for (const x of [1.5, 21.4]) for (let k = 0; k < 4; k++) { const p = boxGeo(0.05, 0.95, 0.05); xform(p, x, y0 + 0.95 - k * 0.2, k * 0.42 - 0.2); L.metalDark.add(p); }
    const e = [], w = 4.3, H0 = 7.4, sh = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, 4.7], [1.25, 4.9], [1.15, 6.1], [0.75, 6.75], [0, 7.05], [-0.75, 6.75], [-1.15, 6.1], [-1.25, 4.9], [-w / 2, 4.7]].map(q => new THREE.Vector2(...q))), van = (u, y, a, h) => { const p = new THREE.Path(); p.moveTo(u - a, y); p.lineTo(u - a, y + h); p.absarc(u, y + h, a, Math.PI, 0, true); p.lineTo(u + a, y); p.lineTo(u - a, y); sh.holes.push(p); }; van(-0.95, 2, 0.56, 1.35); van(0.95, 2, 0.56, 1.35); van(0, 5.15, 0.33, 0.5);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.95, bevelEnabled: false, curveSegments: 10 }), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 4, u.getY(i) / 4); g.translate(0, 0, -0.95); e.push(g);
    const cx = (a, h, d, x, y) => { const q = boxGeo(a, h, d, [4, 4]); q.translate(x, y, -0.47); e.push(q); }; cx(w + 0.4, 0.22, 1.35, 0, 1.6); cx(w + 0.4, 0.22, 1.35, 0, 4.72); cx(2.7, 0.16, 1.2, 0, 6); for (const s of [-1, 1]) { const p = new THREE.ConeGeometry(0.2, 0.8, 6); p.translate(s * (w / 2 - 0.25), 5.25, -0.47); e.push(p); } cx(0.1, 0.9, 0.1, 0, 7.45); cx(0.5, 0.1, 0.1, 0, 7.55);
    const fin = (q, b) => { q.translate(-2.4, y0 + H0 - 0.05, 0); const M = new THREE.Matrix4().makeRotationY(C.rot).setPosition(C.ox, 0, C.oz), I = M.clone().invert(); if (typeof relRigid === 'function' && ref) { q.applyMatrix4(M); relRigid(q, ...ref.m); q.applyMatrix4(I); } L[b].add(q); }; e.forEach(q => fin(q, 'pe'));
    for (const s of [-0.95, 0.95]) { const b = new THREE.CylinderGeometry(0.16, 0.42, 0.66, 12); b.translate(s, 2.95, -0.47); fin(b, 'bronze'); }
    addBoxCol(-2.4 - w / 2, -1, -2.4 + w / 2, 0.05, H0 + 4.8 + 5, 'igrexa', y0 - 5);
  });
  // parra da taberna sobre esteos de madeira
  { const a = [-180.3, 175.3], b = [-183.3, 185.6], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = -uz * -1, nz = -ux, y = T(...a), ry = -Math.atan2(uz, ux); for (let s = 0.4; s < L; s += 2.9) { const x = a[0] + ux * s + nx * 3, z = a[1] + uz * s + nz * 3, p = boxGeo(0.13, 2.6, 0.13), v = boxGeo(0.1, 0.12, 3.2); xform(p, x, y + 1.3, z, ry); xform(v, x - nx * 1.5, y + 2.62, z - nz * 1.5, ry); B.wood.add(p); B.wood.add(v); addCircCol(x, z, 0.12, 2.6, 'esteo', y - 0.1); }
    for (let i = 0; i < 46; i++) { const s = cenHash(i, 61) * L, d = 0.3 + cenHash(i, 62) * 3, g = new THREE.IcosahedronGeometry(0.34 + cenHash(i, 63) * 0.3, 0); g.scale(1.2, 0.5, 1.2); xform(g, a[0] + ux * s + nx * d, y + 2.75 + cenHash(i, 64) * 0.25 - (d > 2.7 ? 0.35 : 0), a[1] + uz * s + nz * d, i); B.vcol.add(colorize(g, ['#5f7a30', '#8a8f3a', '#75702c', '#4d6a2a', '#9a7f36'][i % 5])); }
    for (const s of [2.6, 6.2, 9]) centroMesa(B, a[0] + ux * s + nx * 1.5, a[1] + uz * s + nz * 1.5, '#6a1a26'); }
  pe.build(scene); lo.build(scene); ad.build(scene);
}
