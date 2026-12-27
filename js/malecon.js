'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Paseo do Malecón, de Doutor Casares á Praza de Doutor Goyanes
   Segundo as fotos de Oscar, sobre as plantas do Catastro: a casa gris do cruce, o bloque
   amarelo dos miradoiros, a casa do hastial granate, a caseta pintada, o muíño vello, o paseo
   de árbores co quiosco Anchoas, a rúa que sobe a Doutor Casares, as traseiras do centro de
   saúde, a casa do mural e as casas do final.
   MALE.P(s, d): s ao longo da rúa desde Doutor Casares; d > 0 cara ao río, d < 0 cara á vila.
   ========================================================== */
const MALE = {
  eixo: [[168, -148.6], [129.3, -162], [112.5, -165.8], [101.5, -166.4], [91.4, -165.3], [41.5, -154.3], [32.8, -151.8], [15.2, -143.7], [1.7, -133.1], [-4.4, -127], [-9.7, -119], [-31.2, -75.7], [-88.9, 15.7], [-99, 36], [-101.7, 45.3], [-104.1, 75.9], [-107.7, 173.8]],
  s0: 196, s1: 315,                            // o treito arborado: sen beirarrúas de rúa, con herba dun lado e aparcadoiro do outro
  quiosco: 262,
  gris: [[150.1, -136.7], [142.3, -140.2], [146.7, -149.4], [164.6, -142], [165, -139.9], [159.1, -132.8]],
  bloque: [[77.3, -146.8], [75.7, -150.9], [75.1, -155.3], [100.8, -160.8], [108.5, -159.5], [106.8, -151], [103.9, -143.9], [97.2, -137.4], [88.3, -131.3]],
  granate: [[34.4, -136.4], [31.6, -144.4], [42.5, -148.6], [46.9, -142.1]],
  caseta: [[33, -162], [41.7, -163.5], [42.4, -159.2], [34, -157]],
  muino: [[8.6, -128.4], [11.6, -133.8], [19.6, -129.4], [16, -121.8]], ruina: [[15.3, -122.3], [19.5, -130.6], [23.4, -128.6], [19.7, -120.3]],
  saude: [[-87.5, 79.6], [-81.7, 63.7], [-87.5, 60.9], [-76.6, 37.5], [-55.8, 46.2], [-71.5, 86.4]],
  mural: [[-99.9, 85.6], [-97.7, 80.7], [-82.8, 86.6], [-85, 90.7]],
  garaxe: [[-99.95, 86.1], [-85.2, 91.3], [-85.6, 95.6], [-100.1, 91.4]],
  ladrillo: [[-100.2, 91.7], [-85.3, 96], [-88.3, 105.1], [-94.4, 102.4], [-100.5, 100.7]],
  hotel: [[-92, 153.1], [-100.1, 153.5], [-102.2, 152.6], [-101.2, 136.3], [-74.9, 141.4], [-77.7, 161], [-80.6, 160.7], [-79.9, 153.4], [-90, 152.7]], alboio: [[-99.6, 136.6], [-98.5, 132.9], [-94.2, 133.8], [-95.1, 137.4]],
};
{ const E = MALE.eixo; let l = 0; MALE.T = E.slice(1).map((b, i) => { const a = E[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = { a, u: [(b[0] - a[0]) / L, (b[1] - a[1]) / L], s: l, L }; l += L; return t; }); MALE.longo = l;
  const nor = i => { const p = MALE.T[Math.max(0, i - 1)].u, q = MALE.T[Math.min(MALE.T.length - 1, i)].u, x = p[0] + q[0], z = p[1] + q[1], m = 2 / (x * x + z * z); return [-z * m, x * m]; };      // normal no vértice, coa fuga do canto
  MALE.P = (s, d = 0) => { let i = 0; while (i < MALE.T.length - 1 && s > MALE.T[i].s + MALE.T[i].L) i++; const t = MALE.T[i], f = (s - t.s) / t.L, n0 = nor(i), n1 = nor(i + 1), k = clamp(f, 0, 1); return [t.a[0] + t.u[0] * (s - t.s) + d * lerp(n0[0], n1[0], k), t.a[1] + t.u[1] * (s - t.s) + d * lerp(n0[1], n1[1], k)]; };
  MALE.ry = s => { const [a, b] = MALE.P(s - 0.5), [c, e] = MALE.P(s + 0.5); return -Math.atan2(e - b, c - a); };
  const den = k => { for (const b of OSM.bldgs) { let x = 0, z = 0; for (const q of b.p) { x += q[0] / b.p.length; z += q[1] / b.p.length; } if (!b.modelo && MALE[k].length && inPoly(x, z, MALE[k])) b.modelo = 1; } }; for (const k of ['gris', 'bloque', 'granate', 'caseta', 'muino', 'ruina', 'saude', 'mural', 'ladrillo', 'hotel', 'alboio']) den(k);
  for (const b of OSM.bldgs) if (/^Muíño de Acea da Pena|^Centro de Saúde de Monforte/.test(b.n || '') || b.cat && b.p[0][0] === -18.5 && b.p[0][1] === -57.8) b.modelo = 1; }

function buildMalecon(B, scene) {
  const vila = _rng; _rng = mulberry32(3417); const W = { ox: 0, oz: 0, rot: 0, pt: (x, z) => [x, z], inv: (x, z) => [x, z] }, lo = hogarLotes();
  const M = { cal: new Batch(std({ map: obraRecebo(), color: new THREE.Color(1.1, 1.1, 1.08), vertexColors: true, roughness: 0.95 })), fies: new Batch(sanpFiestras(), { cast: false }), pedra: new Batch(std({ map: prGranito(), vertexColors: true, roughness: 0.95 })), tella: new Batch(std({ map: TEX.tile, normalMap: TEX.tileN, vertexColors: true, roughness: 0.9 })), lousa: new Batch(std({ map: TEX.slate, color: new THREE.Color(2.4, 2.45, 2.6), vertexColors: true, roughness: 0.75 })), lad: new Batch(std({ map: obraLadrillo([146, 76, 56]), roughness: 0.95 })), ocre: new Batch(lo.ocre), vello: new Batch(maleVella()), formigon: new Batch(std({ map: concFormigon(0), color: new THREE.Color(0.74, 0.76, 0.78), roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), { cast: false }), pinta: new Batch(std({ vertexColors: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -7, polygonOffsetUnits: -7 }), { cast: false }) };
  const A = Object.assign({}, B, M), en = (k, fn) => { const c = polyCentroid(MALE[k]); rixido(A, scene, W, c[0], c[1], (L, g) => fn(L, g)); };
  en('gris', maleGris); en('bloque', maleBloque); en('granate', maleGranate); en('caseta', maleCaseta); en('muino', maleMuino); en('saude', maleSaude); en('mural', maleMural); en('garaxe', maleGaraxe); en('ladrillo', maleLadrillo); en('hotel', maleHotel);
  malePeches(A, M, W); malePaseo(A, scene, M, W);
  for (const k in M) M[k].build(scene); _rng = vila;
}
/* cachote vello do muíño: laxas finas e terra */
function maleVella() { const t = texLaxas(17, [6, -14, -40], 0.12); return std({ ...t, color: new THREE.Color(1.25, 1.12, 0.94), vertexColors: true, roughness: 1 }); }

/* ---------- pezas comúns ---------- */
const malePlanta = (L, lote, P, y0, y1, cor) => L[lote].add(colorize(obraPlanta(P, y0, y1), cor));
const maleFies = (L, K, x, y, w, h, s, z = 0.03, ton = '#c9c4b8') => { K.pon(L.fies, obraCadro(w, h, ((s % 6) + 6) % 6, 6, x, y, z)); K.pon(L.vcol, obraCaixa(w + 0.14, 0.07, 0.14, x, y - h / 2 - 0.03, z + 0.03), ton); };
/* galería branca voada: antepeito, vidros e montantes */
function maleGaleria(L, K, x0, x1, y0, h, f = 0.4, s = 0) {
  const c = prCx(L, K), w = x1 - x0, n = Math.max(2, Math.round(w / 0.95)), b = '#e3e4e1'; c('vcol', w, h, f, (x0 + x1) / 2, y0 + h / 2, f / 2, b);
  for (let i = 0; i < n; i++) K.pon(L.fies, obraCadro(w / n - 0.06, h - 0.85, (i * 5 + s) % 6, 6, x0 + (i + 0.5) * w / n, y0 + 0.62 + (h - 0.85) / 2, f + 0.02)); for (let i = 0; i <= n; i++) c('vcol', 0.07, h, 0.05, x0 + i * w / n, y0 + h / 2, f + 0.03, b); c('vcol', w + 0.1, 0.1, f + 0.1, (x0 + x1) / 2, y0 + 0.02, f / 2, '#c8c9c5');
}
/* colisión dun volume calquera: un muro por cara e, se é case rectangular, a caixa enteira para poder pisar o tellado */
function maleCol(P, h, tag = 'tellado', enteira = true) {
  let a2 = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; a2 += p[0] * q[1] - q[0] * p[1]; }); const D = a2 > 0 ? P : P.slice().reverse(), W = { pt: (x, z) => [x, z] };
  D.forEach((p, i) => obraMuroCol(W, D[(i + 1) % D.length], p, -0.5, h + 5, tag)); if (enteira) { const r = minRect(P); addOBB(r.cx, r.cz, r.w / 2 - 0.5, r.d / 2 - 0.5, -r.ang, h + 5, tag); }
}
const maleBaixo = (g, K, l, h, x, z, fn, k = 52) => prPlano(g, K, goypPano(l, h, fn, k), l, h, x, h / 2, z);
const maleReixa = (P, x, y, w, h, vidro = 'rgba(255,214,150,.4)') => { P.V(x, y, w, h, vidro); for (let i = 1; i < w / 0.14; i++) P.Q(x + i * 0.14, y, 0.025, h, '#3a3d40'); };

/* ---------- a casa gris do cruce: dous andares de lousa gris con persianas crema sobre un baixo salmón ---------- */
function maleGris(L, g) {
  const P = MALE.gris, H = 10.6, y1 = 4.1; malePlanta(L, 'cal', P, -1, y1, '#cf9f86'); const E = P.map(([x, z]) => { const c = polyCentroid(P), d = Math.hypot(x - c[0], z - c[1]); return [x + (x - c[0]) / d * 0.35, z + (z - c[1]) / d * 0.35]; }); malePlanta(L, 'cal', E, y1, H, '#9b9d9e'); malePlanta(L, 'vcol', E, y1 - 0.1, y1 + 0.02, '#6e6f6e');
  goypTellado(L, E, H, 1.7, 0.5, 0.12, '#7b5a4c'); for (const y of [0, 1]) malePlanta(L, 'vcol', P.map(([x, z], i) => [lerp(E[i][0], x, -0.02), lerp(E[i][1], z, -0.02)]), y1 + 3.2 * (y + 0.5) - 0.6 + y * 0.1, y1 + 3.2 * (y + 0.5) - 0.57 + y * 0.1, '#838586');
  const cara = (a, b, xs, baixo) => { const K = obraCara(E[a], E[b]), k = obraCara(P[a], P[b]); for (const f of [0, 1]) xs.forEach(([x, w], i) => { const y = y1 + 1.75 + f * 3.15; K.pon(L.vcol, obraCaixa(w + 0.24, 1.75, 0.08, x * K.L, y, 0.02), '#77797a'); if ((i + f) % 3) { K.pon(L.vcol, obraCaixa(w, 1.5, 0.06, x * K.L, y, 0.06), '#d8c9a4'); for (let j = -4; j < 5; j++) K.pon(L.vcol, obraCaixa(w, 0.015, 0.02, x * K.L, y + j * 0.165, 0.095), '#b5a67f'); } else K.pon(L.fies, obraCadro(w, 1.5, i + f, 6, x * K.L, y, 0.075)); });
    maleBaixo(g, k, k.L, y1, k.L / 2, 0.02, Q => { Q.Q(0, 0, k.L, y1, '#d3a389'); Q.Q(0, 0, k.L, 0.75, '#6f6d6b'); Q.lixo(40); baixo && baixo(Q, k.L); }, 40); return K; };
  const vidro = (Q, x, y) => { Q.Q(x - 0.06, y - 0.06, 1.12, 1.12, '#a88470'); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) Q.V(x + i * 0.25 + 0.02, y + j * 0.25 + 0.02, 0.21, 0.21, 'rgba(255,220,170,.35)'); };
  cara(3, 2, [[0.13, 2.5], [0.36, 2.5], [0.62, 1.6], [0.86, 1.5]], (Q, l) => { for (const x of [0.12, 0.45, 0.82]) vidro(Q, x * l, 2.4); }); cara(2, 1, [[0.25, 1.5], [0.72, 1.5]], (Q, l) => vidro(Q, l * 0.4, 2.4)); cara(1, 0, [[0.3, 1.5], [0.7, 1.5]]); cara(0, 5, [[0.2, 1.5], [0.7, 1.5]]);
  cara(5, 4, [[0.25, 2.2], [0.72, 2.2]], (Q, l) => { Q.Q(l * 0.12, 0, 2.9, 2.9, '#8b8f90'); for (let i = 1; i < 14; i++) Q.Q(l * 0.12, i * 0.2, 2.9, 0.02, '#6c7071'); Q.Q(l * 0.62, 0, 1.2, 2.4, '#4a3a30'); Q.V(l * 0.62 + 0.15, 0.9, 0.9, 1.3); });
  // balcón que asoma polo lado do Malecón
  { const K = obraCara(E[2], E[1]); sanpBalcon(L, K, K.L * 0.72, y1 + 3.6, 3.2, 1.1, 0, '#a5a7a7'); } maleCol(P, H - 0.2);
}

/* ---------- bloque amarelo: baixo sobre columnas, dous andares con galerías brancas, ático amarelo e beiril de madeira ---------- */
function maleBloque(L, g) {
  const P = MALE.bloque, c0 = polyCentroid(P), f = d => P.map(([x, z]) => { const l = Math.hypot(x - c0[0], z - c0[1]); return [x + (x - c0[0]) / l * d, z + (z - c0[1]) / l * d]; }), y1 = 3.5, y3 = 9.7, H = 12.7;
  // baixo recuado, columnas e chan
  const In = f(-2.7); malePlanta(L, 'cal', In, -1, y1, '#cdb6a4'); malePlanta(L, 'cal', P, y1 - 0.25, y3, '#b9b19c'); malePlanta(L, 'cal', f(0.02), y3, H, '#d8b978'); malePlanta(L, 'cal', f(0.06), y3 - 0.12, y3 + 0.05, '#a8a08c'); malePlanta(L, 'pedra', f(0.1), -0.5, 0.12, '#b7b2a7');
  malePlanta(L, 'wood', f(1.15), H - 0.05, H + 0.14, '#ffffff'); malePlanta(L, 'vcol', f(1.2), H + 0.12, H + 0.26, '#6a625b'); { const T = f(1.25), I = f(0).map(([x, z]) => [lerp(c0[0], x, 0.12), lerp(c0[1], z, 0.12)]); hogarAnel(L.tella, T.slice().reverse(), H + 0.24, I.slice().reverse(), H + 3.7, '#6b625c'); malePlanta(L, 'cal', [[c0[0] - 0.7, c0[1] - 0.5], [c0[0] + 0.7, c0[1] - 0.5], [c0[0] + 0.7, c0[1] + 0.5], [c0[0] - 0.7, c0[1] + 0.5]], H + 2.5, H + 4.6, '#8d8378'); }
  // caras de esquerda a dereita: a do Malecón e as tres do lado de arriba
  const N = obraCara(P[3], P[2]), cara = (a, b) => obraCara(P[a], P[b]), col = (K, n) => { for (let i = 0; i <= n; i++) { K.pon(L.cal, obraCaixa(0.42, y1, 0.42, 0.3 + i * (K.L - 0.6) / n, y1 / 2, -0.3, [4, 4]), '#c4bcaa'); const q = goypPunto(K, 0.3 + i * (K.L - 0.6) / n, 0, -0.3); addCircCol0(q.x, q.z, 0.3, 5 + y1, 'columna'); } };
  col(N, 6); for (const [y, s] of [[y1 + 0.15, 0], [y1 + 3.2, 2]]) { maleGaleria(L, N, 1.6, 8.6, y + 0.3, 2.3, 0.7, s); maleGaleria(L, N, 15.6, 22.6, y + 0.3, 2.3, 0.7, s + 1); for (const x of [10.6, 13.4]) maleFies(L, N, x, y + 1.6, 1.4, 1.35, s + x | 0); } for (const x of [2.6, 5, 7.6, 10.6, 13.4, 16.6, 19, 21.6]) maleFies(L, N, x, y3 + 1.45, 1.8, 1.35, x | 0, 0.05, '#c1a263');
  for (const [a, b] of [[5, 4], [6, 5], [7, 6], [8, 7]]) { const K = cara(a, b), l = K.L; col(K, 2); for (const y of [y1 + 0.15, y1 + 3.2]) maleGaleria(L, K, 0.7, l * 0.86, y + 0.3, 2.3, 0.45, a); const n = Math.floor(l / 2.6); for (let i = 0; i < n; i++) maleFies(L, K, (i + 0.5) * l / n, y3 + 1.45, 1.6, 1.3, i + a, 0.05, '#c1a263'); }
  { const K = obraCara(P[4], P[3]); for (const y of [y1 + 1.8, y1 + 4.9]) maleFies(L, K, K.L * 0.3, y, 1, 1.35, 3); } for (const [a, b] of [[2, 1], [1, 0]]) { const K = cara(a, b); for (const y of [y1 + 1.8, y1 + 4.9, y3 + 1.4]) maleFies(L, K, K.L / 2, y, 1.4, 1.35, a + (y | 0)); }
  // baixantes e portas do soportal
  for (const [K, x] of [[N, 9.4], [N, 14.6], [cara(5, 4), 0.2]]) K.pon(L.vcol, obraCaixa(0.09, H, 0.09, x, H / 2, 0.06), '#8a8378');
  { const K = obraCara(In[3], In[2]), l = K.L; maleBaixo(g, K, l, y1 - 0.3, l / 2, 0.03, Q => { Q.Q(0, 0, l, y1, '#d0b8a6'); Q.Q(0, 0, l, 0.6, '#9c8c80'); for (const x of [1.5, 9.5, 17]) { Q.Q(x, 0, 2.2, 2.6, '#5b3226'); Q.V(x + 0.15, 0.3, 0.85, 2.1, 'rgba(255,220,165,.7)'); Q.V(x + 1.18, 0.3, 0.85, 2.1, 'rgba(255,220,165,.7)'); } for (const x of [5, 7, 13, 15]) maleReixa(Q, x, 1.1, 1.3, 1.2); Q.T('RESIDENCIA DA TERCEIRA IDADE', 11.6, 2.86, 0.3, '#4a3d34', 5.6); }, 44); }
  // rampla de acceso con varanda de madeira, diante das columnas
  { const K = N, c = prCx(L, K); c('pedra', 7, 0.3, 1.1, 12, 0.1, 0.75, '#a9a59b'); for (let i = 0; i <= 7; i++) c('vcol', 0.08, 1, 0.08, 8.5 + i, 0.72, 1.25, '#8a4a33'); for (const y of [0.55, 0.85, 1.18]) c('vcol', 7.1, 0.09, 0.05, 12, y, 1.25, '#96543b'); const q = goypPunto(K, 12, 0, 1.25); addOBB(q.x, q.z, 3.55, 0.08, K.ry, 6.2, 'varanda'); const [m] = [goypPunto(K, 12, 2.9, -1.2)]; pushLamp({ x: m.x, y: m.y, z: m.z }); }
  maleCol(In, y1, 'tellado', false); { const r = minRect(P); addOBB(r.cx, r.cz, r.w / 2 - 3.2, r.d / 2 - 3.2, -r.ang, H + 6.2, 'tellado'); } addTeito(P, y1 - 0.25, H + 0.2, polyCentroid(P));
}

/* ---------- casa do hastial granate: chapa ondulada no lado, fachada rosa con galerías e mansarda ---------- */
function maleGranate(L, g) {
  const P = MALE.granate, H = 9.7, cume = 12.4; malePlanta(L, 'cal', P, -1, H, '#d6a893'); const E = obraCara(P[3], P[2]), O = obraCara(P[1], P[0]), l = E.L;
  const tri = K => { const s = new THREE.Shape([[0, 0], [K.L, 0], [K.L, H], [K.L / 2, cume], [0, H]].map(q => new THREE.Vector2(...q))), q = new THREE.ShapeGeometry(s); return q; };
  { const q = tri(E); q.translate(0, 0, 0.06); const m = goypPano(l, cume, Q => { Q.Q(0, 0, l, cume, '#6e1f22'); for (let x = 0; x < l; x += 0.19) { Q.Q(x, 0, 0.07, cume, 'rgba(24,4,6,.36)'); Q.Q(x + 0.1, 0, 0.04, cume, 'rgba(255,170,160,.1)'); } for (const y of [2.9, 5.2, 7.6, 9.9]) Q.Q(0, y, l, 0.05, 'rgba(20,4,6,.5)'); Q.Q(0, 0, l, 2.7, '#cda08c'); Q.lixo(30); }, 48), u = q.attributes.uv, p = q.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / l, p.getY(i) / cume); q.applyMatrix4(E.M); g.add(new THREE.Mesh(q, m)); }
  { const q = tri(O); q.translate(0, 0, 0.02); O.pon(L.cal, q, '#cf9f8a'); }
  // tellado a dúas augas, co cume paralelo á rúa
  const m = (a, b) => [(P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2], C0 = m(2, 3), C1 = m(0, 1); for (const [a, b, s] of [[P[2], P[1], 1], [P[0], P[3], 1]]) { const [c, d] = a === P[2] ? [C1, C0] : [C0, C1], q = new THREE.BufferGeometry(), v = [[a[0], H - 0.05, a[1]], [b[0], H - 0.05, b[1]], [c[0], cume + 0.08, c[1]], [d[0], cume + 0.08, d[1]]]; q.setAttribute('position', new THREE.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap(i => v[i]), 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 4, 0, 4, 1.7, 0, 0, 4, 1.7, 0, 1.7], 2)); q.computeVertexNormals(); const n = q.attributes.normal; if (n.getY(0) < 0) { const p = q.attributes.position; for (const t of [0, 3]) { const x = [p.getX(t), p.getY(t), p.getZ(t)]; p.setXYZ(t, p.getX(t + 1), p.getY(t + 1), p.getZ(t + 1)); p.setXYZ(t + 1, ...x); } q.computeVertexNormals(); } L.lousa.add(colorize(q, '#9aa0a8')); }
  const N = obraCara(P[2], P[1]), c = prCx(L, N); c('cal', N.L + 0.2, 0.18, 0.7, N.L / 2, H, 0.25, '#e2ddd2'); for (const x of [1.5, 5.8, 10.1]) { c('cal', 1.5, 1.7, 1.5, x, H + 1, -0.6, '#d6a893'); N.pon(L.fies, obraCadro(1.1, 1.2, x | 0, 6, x, H + 1.05, 0.17)); c('vcol', 1.7, 0.1, 1.7, x, H + 1.9, -0.55, '#5d646c'); }
  for (const y of [3.5, 6.6]) { maleGaleria(L, N, 0.5, 3.9, y + 0.15, 2.4, 0.6, y | 0); maleGaleria(L, N, 7.8, 11.2, y + 0.15, 2.4, 0.6, (y | 0) + 2); maleFies(L, N, 5.8, y + 1.35, 1.5, 1.35, y | 0); } c('cal', N.L, 0.14, 0.16, N.L / 2, 3.35, 0.05, '#e2ddd2');
  maleBaixo(g, N, N.L, 3.2, N.L / 2, 0.03, Q => { Q.Q(0, 0, Q.l, 3.2, '#c99d89'); Q.Q(0, 0, Q.l, 0.5, '#7f756c'); for (const [x, w] of [[0.6, 3], [7.6, 3.2]]) { Q.Q(x, 0, w, 2.7, '#7d8284'); for (let i = 1; i < 13; i++) Q.Q(x, i * 0.2, w, 0.02, '#62676a'); } Q.Q(4.6, 0, 1.9, 2.7, '#5c3424'); Q.V(4.75, 0.3, 0.72, 2.2, 'rgba(255,220,165,.7)'); Q.V(5.62, 0.3, 0.72, 2.2, 'rgba(255,220,165,.7)'); });
  maleCol(P, H - 0.1);
}

/* ---------- caseta do fondo do muro, pintada cun peixe de conto (debuxo propio) ---------- */
function maleCaseta(L, g) {
  const P = MALE.caseta, H = 3.05; malePlanta(L, 'cal', P, -1, H, '#c9a79c'); const c = polyCentroid(P), E = P.map(([x, z]) => { const d = Math.hypot(x - c[0], z - c[1]); return [x + (x - c[0]) / d * 0.3, z + (z - c[1]) / d * 0.3]; }); malePlanta(L, 'vcol', E, H, H + 0.2, '#7d3730');
  const K = obraCara(P[3], P[2]), l = K.L; maleBaixo(g, K, l, H, l / 2, 0.03, Q => {
    const x = Q.x, X = Q.X, Y = Q.Y, k = Q.k, el = (a, b, rx, ry, cor) => { x.fillStyle = cor; x.beginPath(); x.ellipse(X(a), Y(b), rx * k, ry * k, 0, 0, 7); x.fill(); }, liña = (P2, w, cor) => { x.strokeStyle = cor; x.lineWidth = w * k; x.lineCap = 'round'; x.beginPath(); P2.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](X(a), Y(b))); x.stroke(); };
    Q.Q(0, 0, l, H, '#d9aca4'); Q.lixo(50); Q.Q(0, 0, l, 0.3, '#8c6f68');
    // ondas, peixe de fronte: ollos grandes, ventrechas a riscas e un sorriso con burbullas
    for (let j = 0; j < 3; j++) liña(Array.from({ length: 40 }, (_, i) => [i * l / 39, 0.55 + j * 0.2 + Math.sin(i * 0.8 + j) * 0.07]), 0.05, ['#4f8d96', '#6fa9ac', '#3f7480'][j]);
    const m = l / 2; for (const s of [-1, 1]) { Q.forma([[m + s * 2.1, 1.7], [m + s * 3.5, 2.5], [m + s * 3.2, 1.65], [m + s * 3.5, 0.85]], '#4f8d96'); for (let i = 0; i < 4; i++) liña([[m + s * 2.3, 1.68 + (i - 1.5) * 0.12], [m + s * 3.3, 1.65 + (i - 1.5) * 0.4]], 0.035, '#2f5f69'); }
    el(m, 1.62, 2.3, 1.2, '#6fa9ac'); el(m, 1.35, 1.9, 0.82, '#a7cfc4'); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.35 + (i % 7) * 0.24; el(m + Math.cos(a) * r * 1.25, 2.15 + Math.sin(a) * r * 0.22, 0.06, 0.05, '#c65a3e'); }
    for (const s of [-1, 1]) { el(m + s * 0.95, 2.1, 0.43, 0.43, '#f4f1e6'); el(m + s * 0.88, 2.08, 0.24, 0.26, '#d9a531'); el(m + s * 0.86, 2.06, 0.13, 0.15, '#1d2124'); el(m + s * 0.82, 2.13, 0.04, 0.04, '#ffffff'); el(m + s * 0.14, 1.62, 0.05, 0.08, '#2f5f69'); }
    liña(Array.from({ length: 21 }, (_, i) => { const a = (i / 20 - 0.5) * 2; return [m + a * 1.15, 0.98 + a * a * 0.28]; }), 0.1, '#8d3b34'); for (const [a, b, r] of [[0.7, 2.3, 0.14], [0.45, 2.65, 0.09], [l - 0.6, 2.2, 0.12], [l - 0.9, 2.62, 0.17], [1.1, 1.2, 0.08]]) { x.strokeStyle = '#eef4f2'; x.lineWidth = 0.03 * k; x.beginPath(); x.arc(X(a), Y(b), r * k, 0, 7); x.stroke(); }
  }, 90);
  { const E2 = obraCara(P[2], P[1]); maleBaixo(g, E2, E2.L, H, E2.L / 2, 0.03, Q => { Q.Q(0, 0, Q.l, H, '#c9a79c'); Q.Q(0, 0, Q.l, 0.3, '#8c6f68'); Q.Q(1.4, 0, 1.2, 2.1, '#6d5a50'); for (let i = 1; i < 8; i++) Q.Q(1.4 + i * 0.15, 0, 0.015, 2.1, '#4d3f38'); Q.lixo(20); }); } maleCol(P, H + 0.1);
}

/* ---------- o muíño vello: cachote, tella do país, porta baixa e a parte caída coas hedras ---------- */
function maleMuino(L, g) {
  const P = MALE.muino, H = 2.85, k = '#ffffff', c0 = polyCentroid(P); L.vello.add(colorize(obraPlanta(P, -0.8, H, 2.5), k));
  { const S = [[17.1, -125], [16.1, -121.6], [11.8, -124], [12.7, -127]]; malePlanta(L, 'cal', S.map(([x, z]) => [lerp(x, 14.4, -0.02), lerp(z, -124.4, -0.02)]), -0.6, 2.4, '#a5957c'); }
  goypTellado(L, P, H, 1.75, 0.45, 0.16, '#a08572'); for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], K = obraCara(b, a), n = Math.round(K.L / 0.3); for (let j = 0; j < n; j++) { const t = new THREE.CylinderGeometry(0.085, 0.1, 0.42, 6, 1, false, 0, Math.PI); t.rotateX(-Math.PI / 2 + 0.3); t.translate((j + 0.5) * K.L / n, H + 0.09, 0.36); K.pon(L.tella, t, j % 3 ? '#a58a76' : '#8c7462'); } }
  const oco = (K, x, y, w, h, porta) => { const c = prCx(L, K); c('wood', w + 0.36, 0.2, 0.1, x, y + h + 0.1, 0.03, '#ffffff'); for (const s of [-1, 1]) c('wood', 0.13, h, 0.1, x + s * (w / 2 + 0.05), y + h / 2, 0.03, '#ffffff'); c('vcol', w, h, 0.05, x, y + h / 2, 0.0, porta ? '#6f6a5e' : '#4a443b'); const n = Math.round(w / 0.17); for (let i = 1; i < n; i++) c('vcol', 0.018, h, 0.02, x - w / 2 + i * w / n, y + h / 2, 0.035, '#35312a'); };
  const N = obraCara(P[2], P[1]), O = obraCara(P[1], P[0]), S = obraCara(P[0], P[3]); oco(N, 3.9, 0, 0.95, 1.9, 1); oco(N, 7.3, 0.95, 0.95, 1.15); oco(O, 1.7, 0.9, 0.85, 1.1); oco(O, 4.5, 0.85, 0.85, 1.2); oco(S, 2.2, 0, 0.95, 1.85, 1); oco(S, 5.4, 0.9, 0.8, 1); maleCol(P, H);
  // manchas de recebo vello sobre a cara do oeste
  for (const [K, x, y, w, h] of [[O, 3.1, 1.9, 1.5, 1.2], [O, 5.4, 1.4, 0.8, 1.8], [S, 3.8, 1.6, 1.3, 1.6]]) { const s = new THREE.Shape(), n = 11; for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = 0.75 + cenHash(i, x) * 0.35; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * w / 2 * r, Math.sin(a) * h / 2 * r); } const q = new THREE.ShapeGeometry(s); q.translate(x, y, 0.012); K.pon(L.cal, q, '#b5a78f'); }
  // muros caídos do anexo, trabes ao aire e hedra
  const R2 = MALE.ruina, alt = [[1.9, 1.1, 0.7], [0.8, 1.7, 2.3, 2.7], [2.5, 2], [2.2, 1.3, 1.6, 2]]; R2.forEach((a, i) => { const b = R2[(i + 1) % 4]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = alt[i].length, r = -Math.atan2(b[1] - a[1], b[0] - a[0]); if (i === 0) return; for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, h = alt[i][j]; L.vello.add(colorize(xform(boxGeo(l / n + 0.1, h + 0.6, 0.5, [2.5, 2.5]), lerp(a[0], b[0], t), h / 2 - 0.3, lerp(a[1], b[1], t), r), '#ffffff')); } });
  for (const [x, z, r, y, t] of [[18.4, -127.2, 0.5, 2.3, 0.12], [20.2, -124.8, 0.6, 1.9, -0.2], [19.2, -123.4, 0.4, 1.2, 0.35]]) L.wood.add(xform(boxGeo(4.4, 0.18, 0.18), x, y, z, r, 0, t));
  { const r = minRect(R2); addOBB(r.cx, r.cz, r.w / 2, r.d / 2, -r.ang, 7.4, 'ruína'); }
  const hedra = new THREE.Color(0.09, 0.17, 0.04); for (const [x, z, y, s] of [[20.4, -130.1, 1.2, 0.55], [22.3, -129.1, 1.8, 0.5], [23.3, -127.9, 0.8, 0.75], [22.4, -126, 1.3, 0.6], [20.6, -122.2, 0.8, 0.8], [18.8, -126, 0.5, 0.9], [20.8, -126.4, 0.6, 0.8]]) arbore('mata', x, y, z, s, x * 3, hedra, s * 0.85);
}

/* ---------- traseiras do centro de saúde: baixo gris corrido e tres andares ocres recuados ---------- */
function maleSaude(L, g) {
  const P = MALE.saude, y1 = 4.1, H = 14.2, gr = '#a4a6a7', oc = '#d3bb90', A2 = [[-84.6, 78.4], [-78.6, 62.4], [-84, 59.4], [-74.6, 39.6], [-55.8, 46.2], [-71.5, 86.4]];
  malePlanta(L, 'cal', P, -1, y1, gr); malePlanta(L, 'vcol', P, y1, y1 + 0.12, '#85888a'); malePlanta(L, 'cal', A2, y1, H, oc); malePlanta(L, 'vcol', A2, H, H + 0.35, '#9c7a50'); malePlanta(L, 'cal', [[-74, 70], [-66, 50], [-60, 52], [-68, 74]], H, H + 1.9, '#a9a9a5');
  // baixo: banda de ventás alongadas con lamas e zócolo
  const banda = (a, b, portas = []) => { const K = obraCara(P[a], P[b]), l = K.L; maleBaixo(g, K, l, y1, l / 2, 0.03, Q => { Q.Q(0, 0, l, y1, '#a9abac'); for (let x = 0; x < l; x += 2.4) Q.Q(x, 0, 0.02, y1, 'rgba(40,44,46,.28)'); Q.Q(0, 2.35, l, 0.05, '#7f8385'); Q.Q(0, 0, l, 0.35, '#83868a'); for (let x = 0.4; x < l - 1.6; x += 2.15) { if (portas.some(p => Math.abs(p - x - 1) < 1.6)) continue; Q.Q(x, 1.05, 1.95, 1.2, '#7f8587'); Q.V(x + 0.07, 1.12, 0.86, 1.06, 'rgba(235,240,230,.6)'); Q.V(x + 1.02, 1.12, 0.86, 1.06, 'rgba(235,240,230,.35)'); } for (const p of portas) { Q.Q(p - 1.1, 0, 2.2, 2.3, '#6d8c88'); Q.V(p - 1, 0.1, 0.92, 2.1, 'rgba(235,240,230,.5)'); Q.V(p + 0.08, 0.1, 0.92, 2.1, 'rgba(235,240,230,.5)'); } }, 40); return K; };
  // o baixo ocupa todo o soar; as caras do Malecón son 3-2, 2-1 e 1-0 da planta
  banda(1, 0, [6]); banda(2, 1); banda(3, 2, [15]); banda(4, 3); banda(0, 5);
  // andares: ventás anchas en dúas follas, un ventanal alto e lamas de madeira
  const alto = (a, b, o = {}) => { const K = obraCara(A2[a], A2[b]), l = K.L, n = Math.max(1, Math.floor((l - 0.8) / 3.3)); for (let f = 0; f < 3; f++) for (let i = 0; i < n; i++) { if (o.alto === i) continue; const x = 0.4 + (i + 0.5) * (l - 0.8) / n, y = y1 + 1.8 + f * 3.25; for (const s of [-0.5, 0.5]) K.pon(L.fies, obraCadro(1.15, 1.1, (i * 2 + f * 3 + (s > 0 ? 1 : 0)) % 6, 6, x + s * 1.18, y, 0.03)); K.pon(L.vcol, obraCaixa(2.5, 0.07, 0.12, x, y - 0.6, 0.05), '#8f8a80'); }
    if (o.alto != null) { const x = 0.4 + (o.alto + 0.5) * (l - 0.8) / n; for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) K.pon(L.fies, obraCadro(1.3, 1.9, (i + j) % 2 * 3, 6, x - 0.67 + i * 1.34, y1 + 1.4 + j * 2, 0.03)); K.pon(L.vcol, obraCaixa(2.9, 0.12, 0.14, x, H - 1.2, 0.05), '#8f8a80'); }
    if (o.lamas) for (let j = 0; j < 6; j++) K.pon(L.vcol, obraCaixa(l * 0.62, 0.12, 0.08, l * 0.36, y1 + 0.7 + j * 0.42, 0.6), '#a07a4c'); if (o.lamas) for (const u of [0.08, 0.28, 0.48, 0.66]) K.pon(L.vcol, obraCaixa(0.1, 2.9, 0.1, l * u, y1 + 1.5, 0.5), '#8c6a42'); return K; };
  alto(1, 0, { alto: 2 }); alto(2, 1); alto(3, 2, { alto: 3, lamas: 1 }); alto(4, 3, { alto: 1 }); alto(0, 5);
  // fachada de Doutor Casares: entrada con marquesiña e rótulo
  { const K = obraCara(P[5], P[4]), l = K.L, c = prCx(L, K); maleBaixo(g, K, l, y1, l / 2, 0.03, Q => { Q.Q(0, 0, l, y1, '#a9abac'); Q.Q(0, 0, l, 0.35, '#83868a'); for (let x = 0.8; x < l - 3; x += 3.2) { if (Math.abs(x - l / 2) < 4) continue; Q.V(x, 1, 2.6, 1.7, 'rgba(235,240,230,.6)'); Q.Q(x + 1.27, 1, 0.06, 1.7, '#d5d8d6'); } Q.Q(l / 2 - 3, 0, 6, 2.9, '#7f8587'); for (let i = 0; i < 4; i++) Q.V(l / 2 - 2.9 + i * 1.47, 0.08, 1.38, 2.7, 'rgba(255,240,205,.85)'); Q.T('CENTRO DE SAÚDE', l / 2, 3.5, 0.55, '#24506d', 8); }, 40); c('cal', 7.4, 0.25, 2, l / 2, 3.1, 1, '#c8cac8'); const q = goypPunto(K, l / 2, 2.8, 1); pushLamp({ x: q.x, y: q.y, z: q.z }); alto(5, 4, { alto: 5 }); }
  maleCol(P, y1, 'tellado', false); const W = { pt: (x, z) => [x, z] }; obraMuroCol(W, A2[4], A2[5], -15.8, H + 5, 'tellado'); obraMuroCol(W, A2[5], A2[4], 0, H + 5, 'tellado'); { const m = [[-74.6, 39.6], [-55.8, 46.2], [-62.5, 63], [-83, 59.6]], n = [[-78.6, 62.4], [-62.5, 63], [-71.5, 86.4], [-84.6, 78.4]]; for (const q of [m, n]) { const r = minRect(q); addOBB(r.cx, r.cz, r.w / 2 - 1.2, r.d / 2 - 1.2, -r.ang, H + 5.3, 'tellado'); } const r = minRect([[-87.5, 60.9], [-76.6, 37.5], [-74, 39.5], [-84, 61]]); addOBB(r.cx, r.cz, r.w / 2 - 0.3, r.d / 2 - 0.2, -r.ang, y1 + 5, 'tellado'); }
}

/* ---------- a casa do mural: recebo crema que se pela, balcóns voados e a ventá pintada no lado ---------- */
function maleMural(L, g) {
  const P = MALE.mural, H = 10.1, cr = '#d9bf95'; malePlanta(L, 'cal', P, -1, H, cr); const F = obraCara(P[1], P[0]), l = F.L, N = obraCara(P[2], P[1]), n = N.L;
  // tellado: beirado voado e inclinado cara á rúa, faldrón de tella detrás
  { const S = [[0, H - 0.1], [0, H + 0.35], [n * 0.45, H + 1.5], [n - 0.4, H + 0.75], [n + 1.6, H + 1.35], [n + 1.6, H + 0.55], [n, H - 0.1]], s = new THREE.Shape(S.map(q => new THREE.Vector2(...q))), w = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), q = new THREE.ExtrudeGeometry(s, { depth: w + 0.16, bevelEnabled: false }); q.translate(0, 0, -w - 0.08); N.pon(L.cal, q, '#cdb48b'); const t = [[0, H + 0.4, n * 0.45, H + 1.55], [n * 0.45, H + 1.55, n - 0.4, H + 0.8]]; for (const [a, b, c, d] of t) { const lo = Math.hypot(c - a, d - b), q2 = boxGeo(lo, 0.09, w + 0.3, [1.6, 1.6]); q2.rotateZ(Math.atan2(d - b, c - a)); q2.translate((a + c) / 2, (b + d) / 2, -w / 2); N.pon(L.tella, q2, '#8a6a58'); } }
  // balcóns cos seus antepeitos en ángulo e varanda branca
  const c = prCx(L, F); for (const y of [3.7, 6.85]) { const s = new THREE.Shape([[-0.1, 0], [l + 0.1, 0], [l + 0.1, 0.75], [l * 0.5, 1.5], [-0.1, 1.15]].map(q => new THREE.Vector2(q[0], -q[1]))), q = new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: false }); q.rotateX(-Math.PI / 2); q.translate(0, y - 0.34, 0); F.pon(L.cal, q, '#cdb48b'); const b = [[-0.05, 1.1], [l * 0.5, 1.44], [l + 0.05, 0.7]]; for (let i = 1; i < 3; i++) { const [p, r] = [b[i - 1], b[i]], lo = Math.hypot(r[0] - p[0], r[1] - p[1]), a = -Math.atan2(r[1] - p[1], r[0] - p[0]); for (const h of [0.1, 0.98]) { const v = boxGeo(lo, 0.05, 0.05); v.rotateY(a); v.translate((p[0] + r[0]) / 2, y + h, (p[1] + r[1]) / 2); F.pon(L.vcol, v, '#e2e2de'); } for (let k = 0; k < lo / 0.14; k++) { const t = (k + 0.5) / (lo / 0.14); c('vcol', 0.025, 0.9, 0.025, lerp(p[0], r[0], t), y + 0.54, lerp(p[1], r[1], t), '#e2e2de'); } }
    for (const x of [1.35, l - 1.35]) { F.pon(L.fies, obraCadro(1.45, 2.05, x | 0, 6, x, y + 1.1, 0.03)); c('vcol', 1.5, 0.35, 0.12, x, y + 2.2, 0.05, '#cfcbbf'); } for (const [x, k] of [[0.5, 0], [2.6, 1], [4.4, 2]]) F.pon(L.vcol, new THREE.SphereGeometry(0.2, 7, 5).translate(x, y + 0.2, 0.62), ['#4b6b2c', '#5d7a34', '#a34a3a'][k]); }
  maleBaixo(g, F, l, 3.3, l / 2, 0.03, Q => { Q.Q(0, 0, l, 3.3, '#d3b98f'); Q.Q(0, 0, l, 0.3, '#8f7f68'); Q.Q(0.4, 0.2, 2.9, 2.8, '#7c8284'); Q.V(0.5, 0.3, 2.7, 2.6, 'rgba(255,224,170,.5)'); Q.Q(3.9, 0, 1.1, 2.7, '#5f4636'); Q.V(4.02, 1, 0.86, 1.5); Q.lixo(20); });
  // lado norte: recebo pelado, ventás de celosía e o mural: ventá aberta a un val con río, enmarcada en ladrillo roto
  prPlano(g, N, goypPano(n, H, Q => { const x = Q.x, k = Q.k; Q.Q(0, 0, n, H, '#d9bf95'); Q.lixo(120, '60,50,40', 0.12); for (let i = 0; i < 46; i++) { const a = R() * n, b = 5.4 + R() * 4.4, w = 0.2 + R() * 1.1; x.fillStyle = ['rgba(150,146,138,.75)', 'rgba(196,186,166,.8)', 'rgba(120,114,104,.5)'][i % 3]; x.beginPath(); for (let j = 0; j < 9; j++) { const t = j / 9 * 6.283, r = 0.5 + R() * 0.6; x[j ? 'lineTo' : 'moveTo'](Q.X(a + Math.cos(t) * w * r), Q.Y(b + Math.sin(t) * w * 0.55 * r)); } x.closePath(); x.fill(); }
    for (const a of [6.3, 9.4]) { Q.Q(a, 2.5, 1.2, 0.95, '#8d7c62'); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) Q.Q(a + 0.05 + i * 0.23, 2.55 + j * 0.23, 0.17, 0.17, '#3d3a34', 'rgba(255,220,165,.25)'); } Q.Q(0, 0, n, 0.5, '#a5a29a'); for (let i = 0; i < 30; i++) Q.Q(R() * n, 0, 0.5 + R(), 0.2 + R() * 0.4, `rgba(70,84,48,${0.12 + R() * 0.2})`);
    // mural propio
    const mx = n - 3.35, my = 2.35, mw = 2.2, mh = 3.1; for (let i = 0; i < 16; i++) for (const [s, o] of [[-1, mx], [1, mx + mw]]) Q.Q(o + (s < 0 ? -0.42 : 0) + (i % 2) * 0.12, my + i * 0.2, 0.42 - (i * 7 % 5) * 0.05, 0.17, ['#8f3f30', '#a65443', '#7b3428'][i % 3]); for (let i = 0; i < 6; i++) for (const y of [my - 0.2, my + mh + 0.02]) Q.Q(mx - 0.1 + i * 0.4, y, 0.36, 0.17, ['#a65443', '#8f3f30'][i % 2]);
    const g2 = x.createLinearGradient(0, Q.Y(my + mh), 0, Q.Y(my + 1)); g2.addColorStop(0, '#3f78b8'); g2.addColorStop(1, '#bfdcec'); x.save(); x.beginPath(); x.rect(Q.X(mx), Q.Y(my + mh), mw * k, mh * k); x.clip(); x.fillStyle = g2; x.fillRect(Q.X(mx), Q.Y(my + mh), mw * k, mh * k); x.fillStyle = 'rgba(255,255,255,.85)'; for (const [a, b, r] of [[0.5, 2.55, 0.2], [0.72, 2.62, 0.26], [0.98, 2.54, 0.19], [1.6, 2.15, 0.16], [1.78, 2.2, 0.2]]) { x.beginPath(); x.ellipse(Q.X(mx + a), Q.Y(my + b), r * k, r * 0.6 * k, 0, 0, 7); x.fill(); }
    Q.forma([[mx, my + 1.15], [mx + 0.6, my + 1.6], [mx + 1.2, my + 1.25], [mx + 1.75, my + 1.55], [mx + mw, my + 1.2], [mx + mw, my], [mx, my]], '#6f93a4'); Q.forma([[mx, my + 0.95], [mx + 0.9, my + 1.2], [mx + mw, my + 0.9], [mx + mw, my], [mx, my]], '#4f7d49'); Q.forma([[mx + 1.15, my + 1.03], [mx + 1.25, my + 1.03], [mx + 1.05, my + 0.6], [mx + 1.7, my], [mx + 0.5, my], [mx + 0.8, my + 0.6]], '#7fb4c9'); x.restore();
  }, 60), n, H, n / 2, H / 2, 0.03);
  const S2 = obraCara(P[0], P[3]); for (const y of [5.6, 8.5]) for (const x of [4, 8.5, 12.5]) maleFies(L, S2, x, y, 1.2, 1.2, x | 0); maleCol(P, H); { const q = [goypPunto(F, -0.1, 0, 0), goypPunto(F, l + 0.1, 0, 0), goypPunto(F, l + 0.1, 0, 0.8), goypPunto(F, l / 2, 0, 1.5), goypPunto(F, -0.1, 0, 1.2)].map(v => [v.x, v.z]); addTeito(q, 3.3, 10.8, polyCentroid(P)); }
}
/* garaxe rosa e baixo, coa porta de madeira */
function maleGaraxe(L, g) {
  const P = MALE.garaxe, H = 3.3; malePlanta(L, 'cal', P, -1, H, '#cda394'); goypTellado(L, P, H, 0.9, 0.25, 0.3, '#8a6250'); const K = obraCara(P[0], P[3]); maleBaixo(g, K, K.L, H, K.L / 2, 0.03, Q => { Q.Q(0, 0, Q.l, H, '#d0a898'); Q.Q(0, 0, Q.l, 0.3, '#8f7a70'); Q.lixo(24); Q.Q(2.4, 0, 2.35, 2.55, '#5e3b28'); for (let i = 0; i < 4; i++) { Q.Q(2.46 + i * 0.57, 0.06, 0.52, 1.5, '#73492f'); Q.V(2.5 + i * 0.57, 1.7, 0.44, 0.66); } Q.Q(0.6, 1, 1.05, 1.2, '#eadfd2'); Q.V(0.68, 1.08, 0.88, 1.04); }); maleCol(P, H);
}
/* casa gris co lado de ladrillo visto */
function maleLadrillo(L, g) {
  const P = MALE.ladrillo, H = 9.9; malePlanta(L, 'cal', P, -1, H, '#8f9190'); goypTellado(L, P, H, 1.4, 0.4, 0.2, '#8a6250'); const F = obraCara(P[0], P[4]), l = F.L, N = obraCara(P[1], P[0]);
  { const q = new THREE.PlaneGeometry(N.L, H); const u = q.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * N.L / 2, u.getY(i) * H / 2); q.translate(N.L / 2, H / 2, 0.03); N.pon(L.lad, q); }
  for (const f of [0, 1]) for (const x of [1.6, 4.5, 7.4]) { const y = 4.9 + f * 3.1; if (x === 4.5) { F.pon(L.fies, obraCadro(1.1, 1.3, f + 1, 6, x, y, 0.03)); continue; } F.pon(L.vcol, obraCaixa(1.62, 1.72, 0.06, x, y, 0.02), '#d9dad6'); F.pon(L.fies, obraCadro(1.4, 1.5, f * 2 + (x | 0), 6, x, y, 0.06)); if (!f) { F.pon(L.vcol, obraCaixa(1.7, 0.05, 0.3, x, y - 0.72, 0.18), '#2a2d2f'); for (let i = 0; i < 9; i++) F.pon(L.vcol, obraCaixa(0.02, 0.5, 0.02, x - 0.8 + i * 0.2, y - 0.5, 0.32), '#2a2d2f'); F.pon(L.vcol, obraCaixa(1.7, 0.03, 0.03, x, y - 0.26, 0.32), '#2a2d2f'); } }
  F.pon(L.cal, obraCaixa(l + 0.2, 0.14, 0.2, l / 2, 3.35, 0.06, [4, 4]), '#c9cac6'); maleBaixo(g, F, l, 3.25, l / 2, 0.03, Q => { Q.Q(0, 0, l, 3.25, '#c4c6c2'); Q.Q(0, 0, l, 0.4, '#7d807f'); Q.Q(0.5, 0, 3, 2.7, '#e0e1dd'); for (let i = 1; i < 14; i++) Q.Q(0.5, i * 0.2, 3, 0.015, '#a9aba7'); Q.Q(4.1, 0, 1.1, 2.6, '#5a4334'); Q.V(4.22, 1, 0.86, 1.4); Q.Q(5.8, 0.4, 2.7, 2.3, '#6b7072'); maleReixa(Q, 5.9, 0.5, 2.5, 2.1); Q.lixo(16); });
  maleCol(P, H);
}
/* o hotel de pedra clara: hastial de placas cunha fiestra tapiada, miradoiros brancos e rótulo vertical (nome inventado) */
function maleHotel(L, g) {
  const P = MALE.hotel, H = 17.6, cr = '#c9bd9c'; malePlanta(L, 'cal', P, -1, H, cr); goypTellado(L, [P[1], P[2], P[3], P[4], P[5], P[6]], H, 1.9, 0.55, 0.2, '#7d6a5c'); const F = obraCara(P[3], P[2]), N = obraCara(P[4], P[3]), l = F.L, c = prCx(L, F);
  prPlano(g, N, goypPano(N.L, H, Q => { Q.Q(0, 0, Q.l, H, '#c4b791'); for (let y = 0; y < H; y += 1.55) for (let x = (Math.round(y / 1.55) % 2) * 0.6; x < Q.l; x += 1.2) { Q.Q(x, y, 0.03, 1.55, 'rgba(90,80,60,.35)'); Q.Q(x, y, 1.2, 0.03, 'rgba(90,80,60,.4)'); if (R() < 0.35) Q.Q(x, y, 1.2, 1.55, `rgba(${R() < 0.5 ? '90,84,66' : '236,226,196'},.14)`); } Q.lixo(120, '50,46,34', 0.16); Q.Q(Q.l - 7.5, 15.2, 1.3, 1.9, '#8a4032'); }, 34), N.L, H, N.L / 2, H / 2, 0.03);
  for (let f = 0; f < 4; f++) { const y = 4.1 + f * 3.3; for (const x of [2.7, 8.2, 13.6]) maleGaleria(L, F, x - 1.35, x + 1.35, y + 0.35, 2.55, 0.75, f * 2 + (x | 0)); for (const x of [5.45, 10.9]) { F.pon(L.vcol, obraCaixa(1.32, 1.72, 0.06, x, y + 1.6, 0.02), '#e1ddcf'); F.pon(L.fies, obraCadro(1.12, 1.52, f + (x | 0), 6, x, y + 1.6, 0.06)); } c('cal', l, 0.1, 0.12, l / 2, y, 0.04, '#e0d6ba'); }
  maleBaixo(g, F, l, 4, l / 2, 0.03, Q => { Q.pedra(0, 0, l, 4, 0.5, 1.1, [196, 188, 168]); for (const [x, w] of [[0.7, 3.4], [11.8, 3.6]]) { Q.Q(x, 0, w, 3, '#5d6163'); maleReixa(Q, x + 0.1, 0.25, w - 0.2, 2.5); } Q.Q(5.2, 0, 5, 3.2, '#3c3f42'); for (let i = 0; i < 4; i++) Q.V(5.32 + i * 1.2, 0.08, 1.12, 2.5, 'rgba(255,226,170,.9)'); Q.T('HOTEL ' + ROTULOS.hotelMalecon, 7.7, 2.88, 0.42, '#f1e6c4', 4.6, 'rgba(255,226,160,.9)'); });
  c('cal', 5.6, 0.2, 1.5, 7.7, 3.4, 0.75, '#e0d6ba'); { const q = goypPunto(F, 7.7, 3, 1); pushLamp({ x: q.x, y: q.y, z: q.z }); } for (const [x, cor] of [[6.2, ['#d8d8d4', '#4a86b8']], [9.2, ['#3d5f9e', '#d9b13a']]]) { c('vcol', 0.04, 0.04, 1.5, x, 4.1, 0.9, '#8d9092'); for (const s of [0, 1]) c('vcol', 0.02, 0.45, 0.9, x, 3.95 - s * 0.42, 1.15, cor[s]); }
  { const t = goypPano(0.7, 3.2, Q => { Q.Q(0, 0, 0.7, 3.2, '#1c1f24'); [...'HOTEL'].forEach((q, i) => Q.T(q, 0.35, 2.78 - i * 0.59, 0.56, '#f3efe0', 0.6, 'rgba(255,240,205,.95)')); }, 90); for (const s of [-1, 1]) { const q = new THREE.PlaneGeometry(0.7, 3.2); q.rotateY(s * Math.PI / 2); q.translate(1 + s * 0.06, 6.6, 0.55 + 0.35 + 0.75); g.add(new THREE.Mesh(q.applyMatrix4(F.M), t)); } c('vcol', 0.1, 3.3, 0.78, 1, 6.6, 1.65, '#2a2d31'); }
  // alboio de tella ao pé do hastial
  { const A3 = MALE.alboio; malePlanta(L, 'vcol', A3, -0.5, 2.6, '#3a332c'); goypTellado(L, A3, 2.6, 0.7, 0.5, 0.35, '#a8624a'); const K = obraCara(A3[1], A3[0]); maleBaixo(g, K, K.L, 2.6, K.L / 2, 0.04, Q => { Q.Q(0, 0, Q.l, 2.6, '#2b2723'); for (const x of [0, Q.l / 2 - 0.08, Q.l - 0.16]) Q.Q(x, 0, 0.16, 2.6, '#7a5a40'); Q.Q(0, 2.35, Q.l, 0.25, '#7a5a40'); }); maleCol(A3, 2.7); }
  maleCol([P[1], P[2], P[3], P[4], P[5]], H, 'tellado', false); { const r = minRect([[-101.5, 137], [-75.5, 142], [-77, 152], [-101.8, 152]]); addOBB(r.cx, r.cz, r.w / 2 - 0.6, r.d / 2 - 0.6, -r.ang, H + 5, 'tellado'); }
}

/* ---------- peches: muro salmón con balaústres, muro branco, a baranda negra do muíño e o muro pintado da costa ---------- */
function malePeches(A, M, W) {
  const w = obraPon(W), P = MALE.P, tramo = (s0, s1, d, paso, fn, h, tag = 'muro', e = 0.16) => { const n = Math.max(1, Math.round((s1 - s0) / paso)); for (let i = 0; i < n; i++) { const a = P(lerp(s0, s1, i / n), d), b = P(lerp(s0, s1, (i + 1) / n), d), T = caneTramo(a, b), [x, z] = T.at(T.l / 2); fn((lote, sx, sy, sz, dx, y, dz, cor, t) => w(lote, obraCaixa(sx, sy, sz, dx, y, dz, t), x, z, cor, T.ry), T.l, i, T); addOBB(x, z, T.l / 2, e, T.ry, 5 + h, tag); } };
  // entre a casa gris e o bloque: muro salmón, piares e balaústres brancos, portal marrón
  tramo(27.5, 46, -5.9, 3.1, (c, l, i) => { c(M.cal, l, 1.1, 0.24, 0, 0.35, 0, '#cf9f86', [4, 4]); c(M.cal, l, 0.1, 0.36, 0, 0.95, 0, '#e3ddd0', [4, 4]); c(M.cal, l, 0.12, 0.36, 0, 1.72, 0, '#e3ddd0', [4, 4]); c(M.cal, 0.36, 2.1, 0.36, -l / 2, 0.85, 0, '#cf9f86', [4, 4]); c(M.cal, 0.44, 0.1, 0.44, -l / 2, 1.93, 0, '#e3ddd0'); for (let u = -l / 2 + 0.4; u < l / 2 - 0.1; u += 0.27) c(A.vcol, 0.1, 0.68, 0.1, u, 1.33, 0, '#e6e1d6'); }, 1.8);
  tramo(46, 49.6, -5.9, 3.6, (c, l) => { c(A.vcol, l - 0.3, 1.8, 0.08, 0, 0.95, 0, '#5f4a38'); for (const s of [-1, 1]) c(M.cal, 0.42, 2.2, 0.42, s * l / 2, 0.9, 0, '#cf9f86', [4, 4]); }, 1.9);
  // muro branco entre o bloque amarelo e a casa granate, detrás das prazas en batería
  tramo(98.5, 122, -9.6, 4.6, (c, l) => { c(M.cal, l, 1.95, 0.24, 0, 0.75, 0, '#d9d3c4', [4, 4]); c(M.cal, l, 0.1, 0.34, 0, 1.76, 0, '#a8a294', [4, 4]); }, 1.8);
  // baranda negra a carón do muíño
  tramo(168, 187, -5.9, 2.4, (c, l) => { const k = '#1d1f21'; c(A.vcol, l, 0.05, 0.05, 0, 1.05, 0, k); c(A.vcol, l, 0.04, 0.04, 0, 0.18, 0, k); c(A.vcol, 0.07, 1.2, 0.07, -l / 2, 0.55, 0, k); for (let u = -l / 2 + 0.14; u < l / 2; u += 0.14) c(A.vcol, 0.022, 0.86, 0.022, u, 0.62, 0, k); }, 1.1, 'varanda', 0.08);
  // muro gris con reixa verde detrás do aparcadoiro
  tramo(MALE.s0 + 6, MALE.s1 - 8, -10.4, 3.4, (c, l) => { const k = '#2f3a34'; c(M.cal, l, 1.3, 0.24, 0, 0.35, 0, '#97968f', [4, 4]); c(M.cal, 0.34, 2.3, 0.34, -l / 2, 0.85, 0, '#a3a29a', [4, 4]); for (const y of [1.12, 1.85]) c(A.vcol, l, 0.05, 0.05, 0, y, 0, k); for (let u = -l / 2 + 0.24; u < l / 2; u += 0.2) c(A.vcol, 0.03, 0.95, 0.03, u, 1.48, 0, k); }, 2);
  // muro da costa: pintadas de cores e valado de madeira por riba
  { const T = caneTramo([-79.3, 14.6], [-63.6, 27.2]), n = 6, p = T.l / n, cor = ['#7c8f8a', '#96876f', '#7f8b9c', '#9c8272', '#7b9177', '#8f8494']; for (let i = 0; i < n; i++) { const [x, z] = T.at((i + 0.5) * p), c = (lote, sx, sy, sz, dx, y, dz, k, t) => w(lote, obraCaixa(sx, sy, sz, dx, y, dz, t), x, z, k, T.ry); c(M.cal, p + 0.02, 2, 0.3, 0, 0.7, 0, '#a19f97', [4, 4]); c(A.vcol, p, 0.07, 0.4, 0, 1.73, 0, '#8a887f'); for (let j = 0; j < 9; j++) { const q = new THREE.TorusGeometry(0.16 + cenHash(i, j) * 0.3, 0.05 + cenHash(j, i) * 0.05, 3, 12, 2 + cenHash(i + j, 3) * 4); q.scale(1, 1, 0.12); q.rotateZ(j * 1.3); q.translate(-p / 2 + 0.4 + j * p / 9.5, 0.8 + (j % 3) * 0.24, 0.155); w(A.vcol, q, x, z, cor[(i * 2 + j) % 6], T.ry); } for (let u = -p / 2 + 0.12; u < p / 2; u += 0.22) c(A.vcol, 0.16, 0.75 + cenHash(i, u * 9 | 0) * 0.1, 0.04, u, 2.1, 0, '#6b5c4a'); } const [mx, mz] = T.at(T.l / 2); addOBB(mx, mz, T.l / 2, 0.18, T.ry, 7.4, 'muro'); }
  // alboio de pedra detrás do muro gris
  { const P2 = [[-18.5, -57.8], [-23.9, -62.6], [-22, -65.1], [-16.4, -60]]; M.vello.add(colorize(obraPlanta(P2, -0.5, 2.3), '#ffffff')); goypTellado(Object.assign({ vcol: A.vcol }, M), P2, 2.3, 0.8, 0.3, 0.2, '#9a7f6d'); maleCol(P2, 2.4); }
}

/* ---------- chan, árbores, bancos, farois, prazas e sinais ---------- */
function malePaseo(A, scene, M, W) {
  const P = MALE.P, { s0, s1 } = MALE, w = obraPon(W), banda = (a, b, d0, d1, lote, y, uv, paso = 4) => { const n = Math.max(1, Math.ceil((b - a) / paso)); for (let i = 0; i < n; i++) { const s = lerp(a, b, i / n), e = lerp(a, b, (i + 1) / n); chanCosta(W, [P(s, d0), P(e, d0), P(e, d1), P(s, d1)], lote, y, uv, 5); } };
  const raia = (a, b, g, cor = '#d6d6d0', y = 0.095) => { const T = caneTramo(a, b), q = new THREE.PlaneGeometry(T.l, g, Math.max(1, Math.ceil(T.l / 3)), 1); q.rotateX(-Math.PI / 2); q.rotateY(T.ry); const [x, z] = T.at(T.l / 2); q.translate(x, 0, z); const p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, terrainH(p.getX(i), p.getZ(i)) + y); M.pinta.add(colorize(q, cor)); };
  const bordo = (a, b, d, h = 0.32) => { const n = Math.ceil((b - a) / 2.4); for (let i = 0; i < n; i++) { const T = caneTramo(P(lerp(a, b, i / n), d), P(lerp(a, b, (i + 1) / n), d)), [x, z] = T.at(T.l / 2); w(M.pedra, obraCaixa(T.l + 0.02, h, 0.18, 0, 0.14 - h / 2, 0, [2, 2]), x, z, i % 2 ? '#a5a096' : '#aea99f', T.ry); } };
  // a calzada é de formigón claro en todo o paseo
  banda(5, 498, -3.2, 3.2, M.formigon, 0.078, 9, 5);
  // treito arborado: herba e paseo de lousa do lado do río, aparcadoiro en espiga e beirarrúa do lado da vila
  banda(s0 - 2, s1 + 2, 3.3, 5.6, A.park, 0.05, 10); banda(s0 - 2, s1 + 2, 5.6, 9.3, A.paving, 0.07, 4); bordo(s0 - 2, s1 + 2, 3.35); banda(s0 + 6, s1, -3.2, -8.1, M.formigon, 0.074, 9); bordo(s0 + 6, s1, -8.15); banda(s0 - 2, s1 + 2, -8.2, -10.2, A.paving, 0.07, 4); banda(s0 - 2, s0 + 6, -3.3, -8.2, A.paving, 0.07, 4);
  for (let s = s0 + 7; s < s1 - 3; s += 3) raia(P(s, -3.45), P(s + 2.6, -8), 0.11); for (let s = s0 + 8, i = 0; s < s1 - 6; s += 3, i++) if (cenHash(i, 41) < 0.62) { const [x, z] = P(s + 2.5, -5.85), [a, b] = P(s + 1, -3.45), [c, d] = P(s + 3.6, -8); G.parking.push({ x, z, yaw: Math.atan2(c - a, d - b) }); }
  for (let s = s0 + 2; s < s1; s += 5.6) { raia(P(s, 1.35), P(s, 3.1), 0.1); }
  // prazas en batería diante do muro branco
  banda(98.5, 122, -5.2, -9.4, M.formigon, 0.074, 9); bordo(98.5, 122, -9.42, 0.3); for (let s = 98.8; s < 122; s += 2.75) raia(P(s, -5.3), P(s, -9.3), 0.11); for (const s of [100.2, 105.7, 108.4, 113.9, 116.7]) { const [x, z] = P(s, -7.2), [a, b] = P(s, -9); G.parking.push({ x, z, yaw: Math.atan2(a - x, b - z) }); }
  // o paseo antes do treito: desde a caseta ata o muíño, e bancos ao longo
  const ceibe = (x, z, r) => riverDistRaw(x, z) > RIVER_HW + 2.5 && !inRoad(x, z, r) && !treeBlocked(x, z, r); const banco = (s, d) => { const [x, z] = P(s, d), [a, b] = P(s, 0); maleBanco(M, w, x, z, Math.atan2(a - x, b - z)); };
  for (let s = 150; s < s1 + 2; s += 8.5) { if (Math.abs(s - MALE.quiosco) < 6) continue; banco(s, s < s0 ? 8.6 : 9.1); }
  // árbores do bordo, cos tons do outono das fotos, e detrás os chopos amarelos
  const cor = [[0.13, 0.62, 0.42], [0.2, 0.5, 0.36], [0.07, 0.62, 0.38], [0.25, 0.42, 0.32], [0.16, 0.6, 0.4], [0.02, 0.45, 0.25]], arb = (x, z, t, s, c, sy = s) => { arbore(t, x, terrainH(x, z), z, s, cenHash(x, z) * 6.28, c, sy); addCircCol0(x, z, 0.26 * s, 9, 'arbore'); }, ton = i => { const [h, q, l] = cor[i % 6]; return new THREE.Color().setHSL(h + (cenHash(i, 6) - 0.5) * 0.04, q, l).convertSRGBToLinear(); }, roxo = new THREE.Color(0.085, 0.018, 0.035);
  (G.ocosTarde = G.ocosTarde || []).push([P(140, 3), ...Array.from({ length: 24 }, (_, i) => P(lerp(145, s1 + 4, i / 23), 3.2)), ...Array.from({ length: 24 }, (_, i) => P(lerp(s1 + 4, 145, i / 23), 17))], Array.from({ length: 12 }, (_, i) => P(lerp(s0 - 4, s1 + 4, i / 11), -3)).concat(Array.from({ length: 12 }, (_, i) => P(lerp(s1 + 4, s0 - 4, i / 11), -11.5))), [[-98, 38], [-90, 38], [-78, 34], [-88, 62], [-90, 80], [-98, 78]]);
  for (let s = 156, i = 0; s < s1; s += 6.2, i++) { if (Math.abs(s - MALE.quiosco) < 4.5) continue; const [x, z] = P(s, s < s0 - 2 ? 6.3 : 4.5); if (i % 5 === 3) arb(x, z, 'ameneiro', 0.6, roxo, 0.62); else arb(x, z, ['carballo', 'ameneiro', 'castineiro'][i % 3], 0.62 + cenHash(i, 2) * 0.16, ton(i)); }
  for (let s = 152, i = 0; s < s1 + 4; s += 9, i++) { if (Math.abs(s - MALE.quiosco) < 7) continue; const [x, z] = P(s, 13.4 + (i % 3) * 1.4); if (ceibe(x, z, 1)) arb(x, z, i % 2 ? 'bidueiro' : 'ameneiro', 1.15 + cenHash(i, 9) * 0.3, ton(i * 5 % 3 === 0 ? 0 : i % 2 ? 4 : 1), 1.35 + cenHash(i, 9) * 0.25); }
  { const [x, z] = P(141.5, 12.5); arb(x, z, 'magnolio', 1.5, new THREE.Color(0.035, 0.07, 0.025), 1.35); }
  // farois negros do paseo e farolas da rúa
  G.parkLampPts = G.parkLampPts || []; for (let s = 158; s < s1; s += 17) if (Math.abs(s - MALE.quiosco) > 4) G.parkLampPts.push(P(s, 9.9)); for (let s = s0 + 12; s < s1; s += 26) G.parkLampPts.push(P(s, -9.7));
  // o muíño: herba, ameixeira vermella e o seu farol
  arb(13.9, -134.6, 'ameneiro', 0.62, roxo, 0.66); arb(4.2, -130.4, 'carballo', 0.55, ton(0)); G.parkLampPts.push([21.8, -132.4]);
  // lado do centro de saúde: céspede, matas redondas e árbores
  chanCosta(W, [[-97, 48], [-91.5, 39], [-78, 37.5], [-87.8, 60.6], [-82.2, 63.7], [-87.9, 79.4], [-97.3, 76]], A.park, 0.045, 10, 5); const V = new THREE.Color(0.06, 0.13, 0.035); for (const [x, z] of [[-84.5, 50.8], [-85.7, 53.6], [-88.6, 58.4], [-89.8, 60.8], [-86.2, 67.5], [-87.6, 71.2], [-88.8, 74.6]]) arbore('mata', x, 0.62, z, 0.85, x + z, V, 0.88);
  arb(-90.4, 47, 'magnolio', 0.95, new THREE.Color(0.06, 0.11, 0.035)); arb(-92.2, 56, 'salgueiro', 0.8, new THREE.Color(0.16, 0.2, 0.06)); arb(-92.6, 65.5, 'ameneiro', 0.85, roxo, 0.8); arb(-92.8, 74, 'carballo', 0.62, ton(0)); arb(-84.4, 43.2, 'cedro', 0.72, new THREE.Color(0.05, 0.11, 0.05));
  // árbores da costa e sinal de stop na boca
  arb(-74.6, 12.4, 'castineiro', 0.72, ton(2)); arb(-68.4, 17.6, 'castineiro', 0.66, ton(2)); { const [x, z] = [-80.4, 13.2]; rixido(A, scene, W, x, z, L => { const p = (q, y, k, dz = 0) => { q.rotateY(0.9); q.translate(x + Math.sin(0.9) * dz, y, z + Math.cos(0.9) * dz); L.vcol.add(colorize(q, k)); }; p(new THREE.CylinderGeometry(0.04, 0.04, 3.1, 7), 1.55, '#969a9b'); for (const [n, y, k] of [[20, 2.85, '#b8bbb9'], [8, 2.15, '#b8bbb9']]) { const q = new THREE.CylinderGeometry(0.36, 0.36, 0.03, n); if (n === 8) q.rotateY(Math.PI / 8); q.rotateX(Math.PI / 2); p(q, y, k, 0.05); const r = new THREE.CylinderGeometry(n === 8 ? 0.31 : 0.29, n === 8 ? 0.31 : 0.29, 0.02, n); if (n === 8) r.rotateY(Math.PI / 8); r.rotateX(Math.PI / 2); p(r, y, n === 8 ? '#b3282c' : '#c8cac7', 0.075); } }); addCircCol0(x, z, 0.08, 3, 'sinal'); }
  // colectores e panel de parada diante do bloque amarelo
  for (const [s, k] of [[50.6, '#2f3234'], [52.8, '#33463a'], [55, '#9db9b4']]) { const [x, z] = P(s, -6.1), r = MALE.ry(s); w(A.vcol, obraCaixa(1.9, 1.45, 1.15, 0, 0.95, 0), x, z, k, r); w(A.vcol, obraCaixa(1.6, 0.3, 0.95, 0, 1.8, 0), x, z, k, r); addOBB(x, z, 0.95, 0.58, r, 6.9, 'colector'); }
}
/* banco de granito de lousa grosa: unha mesa baixa sobre dous dados */
function maleBanco(M, w, x, z, ry) { w(M.pedra, obraCaixa(2, 0.2, 0.55, 0, 0.45, 0, [2, 2]), x, z, '#c3beb2', ry); for (const s of [-1, 1]) w(M.pedra, obraCaixa(0.4, 0.42, 0.45, s * 0.68, 0.17, 0, [2, 2]), x, z, '#b3aea3', ry); addOBB(x, z, 1, 0.28, ry, 5.6, 'banco'); G.seats.push({ x: x + Math.sin(ry) * 0.05, z: z + Math.cos(ry) * 0.05, yaw: ry, y: 0, sit: true }); }
