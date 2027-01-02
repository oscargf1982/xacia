'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · os quioscos da Compañía e, enfronte, as casas das terrazas de toldos vermellos
   Segundo as fotos de Oscar. Plantas do Catastro: nº 39-40 (pedra gris con galerías brancas), 38 (mirador crema), 37 (ocre),
   36 (branca baixa), 13 e 9 (brancas), a tasca baixa pegada á medianeira de ladrillo do 32 e o portal do patio.
   As traseiras, o que tapan os coches e os interiores son supostos; os nomes dos locais son inventados (ROTULOS.terrazas).
   TERRA.at(s, d): punto a `s` metros ao longo da rúa (de norte a sur) e `d` do eixo; d positivo, cara ás casas; negativo, cara ao parque.
   ========================================================== */
const TERRA = {
  E: [[-227.7, 749.9], [-240, 819.7], [-252.6, 883.1]],
  coches: [42, 125], oeste: [40, 120],                                         // bandas de aparcadoiro en liña
  // a b: fachada, de norte a sur; P: planta; H: beirado
  galerias: { P: [[-231, 843.1], [-234.9, 856], [-237.3, 863.2], [-226.1, 866.7], [-223.5, 859.3], [-219.7, 850.1], [-218.3, 846.3]], H: 9.7 },
  crema: { P: [[-229.2, 837.4], [-231, 843.1], [-218.3, 846.3], [-215.7, 846.9], [-214, 841]], H: 7.5 },
  ocre: { P: [[-227, 830.3], [-229.2, 837.4], [-215.6, 840.6], [-214.1, 833.5]], H: 7.1 },
  baixa: { P: [[-224.2, 820.9], [-227, 830.3], [-213.6, 833.6], [-211.1, 824.2]], H: 6.3 },
  alta: { P: [[-220.7, 809.2], [-224.2, 820.9], [-209.3, 824.7], [-209.2, 824.4], [-206.1, 825.1], [-205.2, 821.6], [-208.2, 820.8], [-206.3, 813]], H: 9.6 },
  branca: { P: [[-217.2, 799.7], [-220.2, 807.8], [-211.6, 809.9], [-208.3, 810.8], [-206.4, 802.3], [-207.5, 802.1]], H: 7.4 },
  muro: [[-226.4, 793.2], [-205.9, 797.8]],                                     // medianeira do nº 32
  cor: { vermello: '#6e1526', vermello2: '#7d1a2c', pedra: '#bdbbb6', crema: '#cdbfa3', ocre: '#b59a62', branco: '#d3d2cc', cal: '#f2f1ec', marco: '#dfe0dc', pau: '#9a9c9a' },
};
{ const t = TERRA; t.patio = [[-212, 811.5], [-220.7, 809.2], [-220.2, 807.8], [-211.6, 809.9]];
  for (const b of OSM.bldgs) if (b.cat && !b.modelo) { let x = 0, z = 0; for (const q of b.p) { x += q[0] / b.p.length; z += q[1] / b.p.length; } if (x > -236 && x < -205 && z > 798 && z < 867 && [t.galerias, t.crema, t.ocre, t.baixa, t.alta, t.branca, { P: t.patio }].some(c => inPoly(x, z, c.P))) b.modelo = 1; }
  const T = t.E.slice(1).map((b, i) => { const a = t.E[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, l, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; }); t.L = T[0].l;
  t.at = (s, d = 0) => { const q = s <= T[0].l ? T[0] : T[1]; if (q === T[1]) s -= T[0].l; return [q.a[0] + q.u[0] * s + q.u[1] * d, q.a[1] + q.u[1] * s - q.u[0] * d, Math.atan2(q.u[0], q.u[1])]; };
  t.fila = (a, b, d, p = 6) => { const n = Math.max(1, Math.ceil((b - a) / p)), S = Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n)); if (T[0].l > a + 0.1 && T[0].l < b - 0.1) S.push(T[0].l); return S.sort((p, q) => p - q).map(s => t.at(s, d).slice(0, 2)); };
  t.franxa = (a, b, d0, d1) => [...t.fila(a, b, d0), ...t.fila(a, b, d1).reverse()]; }
/* aparcadoiros e beirarrúa ancha, para js/firme.js */
TERRA.esquinas = () => { const t = TERRA, [a, b] = t.coches, [c, d] = t.oeste;
  // a beirarrúa das terrazas chega ata dentro das fachadas: o que sobra queda debaixo das casas
  const casas = [[-226.2, 782.9], [-226.4, 793.2], [-214, 797.6], [-215.5, 801], [-219, 810], [-222.8, 821.5], [-226, 831.5], [-229.6, 843.8], [-233.6, 856.8], [-236, 864.4], [-241.4, 879.6]].reverse();
  return [{ asfalto: t.franxa(a, b, 3.5, 5.75), beira: [...t.fila(33.5, 132, 5.7), ...casas], senPaso: [1e5, 1e5] }, { asfalto: t.franxa(c, d, -3.5, -5.6), beira: t.franxa(38, 122, -5.55, -6.5), senPaso: [1e5, 1e5] }]; };
/* a xente: do lado das casas, entre os carballos e as mesas; do lado do parque, polo paseo dos quioscos */
TERRA.lado = (A, B, side) => { const dz = B.z - A.z; return -dz * side > 0 ? 7.5 : 11.2; };
TERRA.dentro = (x, z) => x > -262 && x < -214 && z > 776 && z < 876;

/* ---------- debuxos: un só lenzo de 24 × 11 m para todos os baixos, os quioscos e os letreiros ---------- */
const TERRA_ATLAS = [24, 11];
function terraAtlas() {
  return goypPano(...TERRA_ATLAS, P => {
    const { Q, T, V, x, k, X, Y } = P, c = TERRA.cor, [n1, n2, n3, n4] = ROTULOS.terrazas, calor = 'rgba(255,206,140,.75)';
    const fora = (a, b, w, h) => { Q(a, b, w, h, '#3a3a39'); V(a + 0.08, b + 0.08, w - 0.16, h - 0.16, calor, 0.8); };
    // vidreira de bar: vidro escuro, barra con botellas e lámpadas ao fondo
    const bar = (a, w, h = 2.6, marco = '#2b2521') => { Q(a, 0, w, h + 0.12, marco); V(a + 0.08, 0.5, w - 0.16, h - 0.5, calor, 0.45); Q(a + 0.08, 0.06, w - 0.16, 0.4, '#3a302a'); Q(a + 0.1, 0.55, w - 0.2, 0.55, 'rgba(46,26,16,.7)', 'rgba(60,30,12,.8)'); for (let i = 0; i < w / 0.16 - 2; i++) if (cenHash(a, i, 5) < 0.7) Q(a + 0.16 + i * 0.16, 1.5, 0.06, 0.2 + cenHash(a, i) * 0.14, ['#3c5a34', '#7a3a1c', '#c9a24a', '#5a2430'][i % 4]); for (let i = 0; i < w / 1.1; i++) Q(a + 0.5 + i * 1.1, h - 0.34, 0.16, 0.12, '#ffe6b0', '#fff0cc'); for (let u = a + 1.1; u < a + w - 0.5; u += 1.1) Q(u, 0, 0.06, h, marco); };
    const porta = (a, w, h, cor, vidro) => { Q(a, 0, w, h, cor); if (vidro) V(a + 0.12, 0.5, w - 0.24, h - 0.65, calor, 0.6); else for (const u of [0.1, w / 2 + 0.05]) for (const v of [0.15, h / 2]) { Q(a + u, v, w / 2 - 0.15, h / 2 - 0.25, 'rgba(0,0,0,.16)'); } Q(a + w - 0.16, h * 0.45, 0.05, 0.16, '#c9ccce'); };
    // fila 0: nº 39-40, 21,07 m: piares de pedra crema e cristaleiras
    P.pedra(0, 0, 21.1, 3.3, 0.42, 0.9, [186, 174, 150], 0.06); bar(0.7, 4.5); porta(5.7, 1.1, 2.5, '#2b2521', 1); bar(7.3, 5.3); Q(13, 0, 0.9, 2.3, '#4a3526'); bar(14.4, 3.6); porta(18.5, 1.3, 2.45, '#5b4630');
    // fila 1: crema, ocre e branca
    const o = P.Y, sube = (d, fn) => { x.save(); x.translate(0, -d * k); P.y.save(); P.y.translate(0, -d * k); fn(); x.restore(); P.y.restore(); };
    sube(3.3, () => { Q(0, 0, 24, 3.3, c.crema); Q(0, 0, 6, 3.3, '#a89b82'); bar(0.35, 3.9, 2.6); porta(4.6, 1, 2.35, '#d9dad6', 1); Q(6, 0, 7.5, 3.3, '#98815a'); Q(6, 0, 7.5, 0.6, '#77705f'); bar(6.4, 4.6, 2.55, '#4a2a1a'); porta(11.7, 1.15, 2.4, '#4a2a1a'); Q(13.5, 0, 10.5, 3.3, c.branco); Q(13.5, 0, 9.9, 0.55, '#8d8b85'); bar(14, 3.4, 2.5, '#38302a'); porta(18, 1.1, 2.3, '#6a4630'); fora(20, 0.95, 2.2, 1.35); });
    // fila 2: casa branca do mirador (8,7), casa alta (12,3) e fronte da tasca baixa
    sube(6.6, () => { Q(0, 0, 24, 2.9, c.branco); Q(0, 0, 21.2, 0.45, '#8f8d87'); bar(0.7, 2.2, 2.4, '#241f1d'); porta(3.4, 1.4, 2.4, '#241f1d', 1); bar(5.2, 2.6, 2.4, '#241f1d'); fora(9.8, 0.95, 1.3, 1.4); porta(11.9, 1.2, 2.4, '#5a4030'); fora(13.9, 0.95, 1.3, 1.4); Q(16.4, 0, 2.6, 2.5, '#b8bab6'); for (let i = 0; i < 13; i++) Q(16.4, i * 0.19, 2.6, 0.03, 'rgba(40,42,44,.3)');
      porta(21.4, 1, 2.2, '#2b2521', 1); fora(22.7, 1, 1, 1); });
    // fila 3: letreiros dos toldos, panos dos quioscos e carteis
    sube(9.5, () => {
      const faixa = (a, w, t) => { Q(a, 1, w, 0.45, c.vermello, 'rgba(70,14,24,.5)'); T(t, a + w / 2, 1.23, 0.3, '#efe6dc', w - 0.3, 'rgba(255,240,220,.55)'); }; faixa(0, 4.4, n1); faixa(4.4, 4.4, 'RESTAURANTE'); faixa(8.8, 4.4, n2); faixa(13.2, 4.4, n3); faixa(17.6, 4.4, n4);
      // panel do quiosco: vidro cos andeis baleiros detrás
      const pano = (a, tipo) => { Q(a, 0, 0.7, 1, '#23282a'); Q(a + 0.04, 0.04, 0.62, 0.92, '#b9c3c0', 'rgba(200,214,206,.22)'); for (let i = 1; i < 6; i++) Q(a + 0.04, i * 0.16, 0.62, 0.02, 'rgba(70,84,84,.5)'); if (tipo === 1) { Q(a + 0.1, 0.25, 0.5, 0.62, '#c0355f'); Q(a + 0.15, 0.42, 0.4, 0.24, '#f0c23a'); T('FESTA', a + 0.35, 0.77, 0.14, '#fff4dc', 0.44); T('do río', a + 0.35, 0.34, 0.1, '#fff4dc', 0.44); } if (tipo === 2) { Q(a + 0.14, 0.5, 0.26, 0.34, '#f2f0e8'); Q(a + 0.3, 0.2, 0.26, 0.24, '#e58a3a'); Q(a + 0.17, 0.72, 0.2, 0.08, '#2f6a5a'); } };
      pano(0, 0); pano(0.8, 1); pano(1.6, 2);
      Q(2.6, 0, 1.6, 0.98, '#b9bbb8', 'rgba(150,150,140,.15)'); for (let i = 0; i < 14; i++) Q(2.6, i * 0.07, 1.6, 0.012, 'rgba(50,54,56,.35)');      // persiana
      Q(4.4, 0, 1.5, 0.98, '#8f1f26', 'rgba(120,30,34,.5)'); x.fillStyle = '#efe2cc'; x.beginPath(); x.arc(X(5.15), o(0.62), 0.2 * k, 0, 7); x.fill(); Q(4.98, 0.2, 0.34, 0.3, '#efe2cc'); T('Mel do Val', 5.15, 0.9, 0.13, '#f6efe0', 1.3); T('sabor a monte', 5.15, 0.1, 0.1, '#f6efe0', 1.3);      // anuncio vermello, inventado
      Q(6.2, 0.5, 2.6, 0.34, '#2b2f30'); T('CHURRERÍA', 7.5, 0.67, 0.26, '#c9c4b2', 2.3, 'rgba(220,206,170,.4)');
      // lousa co menú
      Q(9.2, 0, 0.7, 0.98, '#23272a', 'rgba(60,60,60,.3)'); for (let i = 0; i < 7; i++) Q(9.3 + cenHash(i, 3) * 0.06, 0.1 + i * 0.1, 0.34 + cenHash(i, 4) * 0.16, 0.025, '#dfe0da'); T('MENÚ', 9.55, 0.87, 0.14, '#ffe28a', 0.6);
    });
  }, 44);
}
/* anaco (a, b, w, h) do lenzo nun plano de sw × sh, centrado en (x, y, z) e xirado */
function terraPano(L, K, [a, b, w, h], sw, sh, x, y, z, ry = 0) { const g = new THREE.PlaneGeometry(sw, sh), u = g.attributes.uv, [W, H] = TERRA_ATLAS; for (let i = 0; i < 4; i++) u.setXY(i, (a + 0.01 + u.getX(i) * (w - 0.02)) / W, (b + 0.01 + u.getY(i) * (h - 0.02)) / H); if (ry) g.rotateY(ry); g.translate(x, y, z); K.pon(L.pano, g); }

function buildQuioscosCompania(B, scene) {
  const vila = _rng; _rng = mulberry32(3940); const M = rondaLotes(), t = TERRA; M.pano = new Batch(terraAtlas(), { cast: false }); M.ladr = new Batch(std({ map: obraLadrillo([150, 80, 60], 15, 'rgba(150,134,116,1)'), roughness: 0.95 })); const A = Object.assign({}, B, M);
  (G.ocosTarde = G.ocosTarde || []).push([...t.fila(36, 132, 3), [-236, 864], [-222, 821], [-214, 797], [-226, 783]], t.franxa(38, 124, -14.5, -5)); G.namedZones.push({ n: 'Praza da Compañía', p: [...t.fila(36, 132, 0), [-230, 862], [-216, 820], [-208, 797], [-226, 783]] });
  const casa = (k, fn) => { const c = polyCentroid(t[k].P); rixido(A, scene, RD.W, c[0], c[1], L => fn(L, t[k])); };
  casa('galerias', terraGalerias); casa('crema', terraCrema); casa('ocre', terraOcre); casa('baixa', terraBaixa); casa('alta', terraAlta); casa('branca', terraBranca); rixido(A, scene, RD.W, -216, 797.5, L => terraTasca(L));
  terraMesas(A); terraRua(A); terraQuioscos(A, M); rdRemata(M, scene); _rng = vila;
}

/* ---------- pezas ---------- */
/* fiestra con marco, folla do atlas e peitoril */
function terraFies(L, K, x, y, w, h, s, z = 0, marco = TERRA.cor.marco) { const c = prCx(L, K); c('vcol', w + 0.16, h + 0.16, 0.06, x, y, z + 0.01, marco); K.pon(L.fies, obraCadro(w, h, s % 6, 6, x, y, z + 0.05)); c('pedra', w + 0.26, 0.08, 0.18, x, y - h / 2 - 0.1, z + 0.07, '#b3aea3'); }
/* traseiras e costados: fiestras sinxelas */
function terraTras(L, P, caras, H, n, s) { for (const [i, paso] of caras) sanpCara(L, P[i], P[(i + 1) % P.length], { H: H - 0.2, g: 0.5, n, paso, s: s + i }); }
/* galería de pau branco con costados en chafrán: antepeito, vidros a cadros e montantes */
function terraGal(L, K, x0, x1, y0, h, v, e, s, panos = true) {
  const c = TERRA.cor, p2 = (x, z) => { const q = goypPunto(K, x, 0, z); return [q.x, q.z]; }, loc = (a, y, b, cor, lote, m = 0) => { const g = obraPlanta([[x0 - m, -0.05], [x0 + e - m * 0.4, v + m], [x1 - e + m * 0.4, v + m], [x1 + m, -0.05]], y, b); K.pon(L[lote], g, cor); };
  loc(0, y0, y0 + h, c.marco, 'vcol'); loc(0, y0 - 0.22, y0, TERRA.cor.pedra, 'pedra', 0.07); loc(0, y0 + h, y0 + h + 0.16, TERRA.cor.pedra, 'pedra', 0.07);
  [[[x0, 0], [x0 + e, v]], [[x0 + e, v], [x1 - e, v]], [[x1 - e, v], [x1, 0]]].forEach(([a, b], f) => { const F = obraCara(p2(...a), p2(...b)), w = F.L, n = Math.max(1, Math.round(w / 0.95)), q = prCx(L, F), ab = 0.72, hv = h - ab - 0.12; for (let i = 0; i < n; i++) { const m = (i + 0.5) * w / n, u = w / n - 0.12; F.pon(L.fies, obraCadro(u, hv, (i * 5 + s + f * 2) % 6, 6, m, y0 + ab + hv / 2, 0.015)); if (!panos) continue; q('vcol', 0.035, hv, 0.03, m, y0 + ab + hv / 2, 0.03, c.marco); for (const r of [0.34, 0.68]) q('vcol', u, 0.035, 0.03, m, y0 + ab + hv * r, 0.03, c.marco); q('vcol', u - 0.1, ab - 0.24, 0.025, m, y0 + ab / 2 - 0.02, 0.02, '#c6c8c4'); } for (let i = 0; i <= n; i++) q('vcol', 0.08, h, 0.06, i * w / n, y0 + h / 2, 0.02, c.marco); });
}
/* toldo inclinado coa faldra e os brazos; letras: cadros do lenzo que van na faldra. Pódese pisar e a cámara conta con el */
function terraToldo(L, K, x0, x1, y, v, cae, letras = [], cor = TERRA.cor.vermello2, lados = false) {
  const w = x1 - x0, m = (x0 + x1) / 2, an = Math.atan2(cae, v), l = Math.hypot(v, cae), c = prCx(L, K), g = boxGeo(w, 0.04, l); g.rotateX(an); g.translate(m, y - cae / 2, v / 2); K.pon(L.vcol, g, cor); c('vcol', w, 0.14, 0.16, m, y + 0.06, 0.08, '#4a1019'); c('vcol', w, 0.05, 0.07, m, y - cae, v, TERRA.cor.pau); c('vcol', w, 0.34, 0.02, m, y - cae - 0.18, v, TERRA.cor.vermello);
  for (const x of [x0 + 0.1, m, x1 - 0.1]) emblemaBarra(L.vcol, K, [x, y - 0.55, 0.05], [x, y - cae - 0.03, v - 0.05], 0.035, TERRA.cor.pau); letras.forEach(([i, u]) => terraPano(L, K, [i * 4.4, 10.5, 4.4, 0.45], Math.min(3.3, w), 0.34, u, y - cae - 0.18, v + 0.015));
  if (lados) for (const s of [x0, x1]) { const t = new THREE.BufferGeometry(), p = [[s, y, 0], [s, y - cae, v], [s, y - cae - 0.34, v], [s, y, 0], [s, y - cae - 0.34, v], [s, y - 1.7, 0]]; t.setAttribute('position', new THREE.Float32BufferAttribute([...p, ...p.slice().reverse()].flat(), 3)); t.setAttribute('uv', new THREE.Float32BufferAttribute(Array(24).fill(0), 2)); t.computeVertexNormals(); K.pon(L.vcol, t, cor); }
  const q = [[x0, 0], [x1, 0], [x1, v], [x0, v]].map(([a, b]) => { const p = goypPunto(K, a, 0, b); return [p.x, p.z]; }), y0 = terrainH(...q[0]); addTeito(q, y0 + y - cae - 0.35, y0 + y - cae / 2, polyCentroid(q));
}
/* chemineas e antenas de tellado */
function terraAntena(L, x, z, y, h = 2.4) { const p = (g, a, b, c, cor = '#8d9192') => { g.translate(x + a, y + b, z + c); L.vcol.add(colorize(g, cor)); }; p(boxGeo(0.04, h, 0.04), 0, h / 2, 0); p(boxGeo(1, 0.03, 0.03), 0, h - 0.1, 0); for (let i = 0; i < 6; i++) p(boxGeo(0.02, 0.02, 0.5), -0.45 + i * 0.18, h - 0.1, 0); }
const terraCorpo = (L, o, cor, cornixa, f = 0.25, tella = '#ecd0c0', alto = 1.5) => { L.cal.add(colorize(obraPlanta(o.P, -1, o.H), cor)); const P = o.P; goypTellado(L, P, o.H + 0.16, alto, 0.45, f, tella); if (cornixa) { const K = obraCara(P[0], P[1]); K.pon(L.pedra, obraCaixa(K.L + 0.1, 0.22, 0.5, K.L / 2, o.H - 0.1, 0.18, [2, 2]), cornixa); } maleCol(P, o.H); };

/* ---------- nº 39 e 40: granito gris, dous andares de galerías brancas e o restaurante ---------- */
function terraGalerias(L, o) {
  const c = TERRA.cor, { P, H } = o; L.pedra.add(colorize(obraPlanta(P, -1, H), c.pedra)); goypTellado(L, P, H + 0.16, 2.1, 0.55, 0.3, '#e2c6b8'); maleCol(P, H); terraTras(L, P, [[2, 3.2], [3, 3.4], [4, 3.2]], H, 3, 2);
  const a = P[0], b = P[2], K = obraCara(a, b), l = K.L, q = prCx(L, K), y1 = 3.75, fh = 2.85, off = 0.18;      // a fachada fai unha creba mínima no medio: tápaa este forro
  q('pedra', l, H + 0.6, 0.3, l / 2, H / 2 - 0.3, off - 0.15, c.pedra); terraPano(L, K, [0, 0, 21.07, 3.3], l, 3.3, l / 2, 1.65, off + 0.01); q('pedra', l, 0.3, 0.16, l / 2, 3.42, off + 0.06, '#cfcdc7');
  const V = obraCara(...[0, l].map(x => { const p = goypPunto(K, x, 0, off); return [p.x, p.z]; }));
  for (let i = 0; i < 2; i++) { const y = y1 + i * (fh + 0.1); terraGal(L, V, 0.9, 5.3, y, fh - 0.42, 0.95, 0.7, i * 3); terraGal(L, V, 7, 12.7, y, fh - 0.42, 0.95, 0.7, i * 2 + 1); terraGal(L, V, 14.6, 20.2, y, fh - 0.42, 0.95, 0.7, i * 4 + 2); terraFies(L, V, 6.15, y + 1.2, 0.75, 1.5, i * 2); terraFies(L, V, 13.65, y + 1.2, 0.85, 1.5, i + 1); }
  q('vcol', l + 0.5, 0.12, 1.25, l / 2, H + 0.1, 0.72, '#a9a6a0'); q('pedra', l, 0.2, 0.3, l / 2, H - 0.06, off + 0.1, '#cfcdc7');
  // bufardas brancas no tellado
  for (const x of [3.1, 9.8, 17.4]) { q('cal', 1.9, 1.5, 2.6, x, H + 0.95, -1.9, c.cal); terraFies(L, K, x, H + 1.05, 1.25, 0.95, x | 0, -0.58); const g = obraCaixa(2.3, 0.1, 3, x, H + 1.76, -1.8); K.pon(L.tella, g, '#e2c6b8'); } q('cal', 0.8, 2.6, 0.8, 6.6, H + 2, -4, '#b8ad98'); { const p = goypPunto(K, 12, 0, -5); terraAntena(L, p.x, p.z, H + 2); }
  terraToldo(L, V, 0.35, 6.9, 3.3, 3, 0.62, [[0, 1.9], [1, 5.1]]); terraToldo(L, V, 7, 13.5, 3.3, 3, 0.62, [[0, 8.7], [1, 11.8]]); terraToldo(L, V, 14.1, 18.2, 3.25, 2.2, 0.5, [[2, 16.1]]); for (const x of [3.5, 10, 16]) pushLampK(K, x, 2.7, 1.2, 1);
}
/* ---------- nº 38: mirador crema de lado a lado ---------- */
function terraCrema(L, o) {
  const c = TERRA.cor; terraCorpo(L, o, c.crema); terraTras(L, o.P, [[3, 3]], o.H, 2, 1); const K = obraCara(o.P[0], o.P[1]), l = K.L, q = prCx(L, K); terraPano(L, K, [0, 3.3, 6, 3.3], l, 3.3, l / 2, 1.65, 0.02);
  const x0 = 0.35, x1 = l - 0.25, v = 0.95, e = 0.85, corpo = (y, b, m, cor) => K.pon(L.cal, obraPlanta([[x0 - m, -0.05], [x0 + e - m * 0.4, v + m], [x1 - e + m * 0.4, v + m], [x1 + m, -0.05]], y, b), cor); corpo(3.55, 6.55, 0, c.crema); corpo(3.4, 3.62, 0.1, '#a5987e'); corpo(6.55, 6.8, 0.16, '#a5987e'); corpo(6.8, 7.05, 0.05, c.crema);
  const p = (x, z) => { const s = goypPunto(K, x, 0, z); return [s.x, s.z]; }, F = obraCara(p(x0 + e, v), p(x1 - e, v)), f = prCx(L, F); for (let i = 0; i < 4; i++) { const w = F.L / 4; f('vcol', w - 0.06, 1.72, 0.06, (i + 0.5) * w, 5.45, 0.01, c.marco); F.pon(L.fies, obraCadro(w - 0.2, 1.55, [2, 5, 2, 1][i], 6, (i + 0.5) * w, 5.45, 0.05)); }
  for (const [a, b] of [[[x0, 0], [x0 + e, v]], [[x1 - e, v], [x1, 0]]]) { const S = obraCara(p(...a), p(...b)); terraFies(L, S, S.L / 2, 5.45, 0.62, 1.5, 4); } q('cal', l, 0.75, 0.35, l / 2, o.H - 0.2, 0.05, c.crema); q('cal', l + 0.16, 0.16, 0.55, l / 2, o.H + 0.16, 0.1, '#a5987e'); { const s = goypPunto(K, 2, 0, -3); terraAntena(L, s.x, s.z, o.H + 0.9, 3); }
  terraToldo(L, K, 0.3, l - 0.3, 3.25, 2.6, 0.95, [], '#8f1d2b', true); pushLampK(K, l / 2, 2.6, 1, 1);
}
/* ---------- nº 37: casa ocre cun balcón de balaústres ---------- */
function terraOcre(L, o) {
  const c = TERRA.cor; terraCorpo(L, o, c.ocre, '#9a8a66'); terraTras(L, o.P, [[2, 3]], o.H, 2, 4); const K = obraCara(o.P[0], o.P[1]), l = K.L, q = prCx(L, K); terraPano(L, K, [6, 3.3, 7.5, 3.3], l, 3.3, l / 2, 1.65, 0.02); q('pedra', l, 0.22, 0.14, l / 2, 3.45, 0.05, '#9a8a66');
  terraFies(L, K, 1.7, 5.2, 1.2, 1.5, 5); terraFies(L, K, 5.5, 5, 1.3, 2, 2); q('pedra', 2, 0.14, 0.6, 5.5, 3.9, 0.3, '#a89a7a'); q('pedra', 2, 0.1, 0.16, 5.5, 4.66, 0.52, '#a89a7a'); for (let i = 0; i < 9; i++) { const g = new THREE.CylinderGeometry(0.055, 0.075, 0.68, 6); g.translate(4.66 + i * 0.21, 4.3, 0.52); K.pon(L.pedra, g, '#a89a7a'); } for (const s of [4.56, 6.44]) q('pedra', 0.14, 0.76, 0.52, s, 4.33, 0.32, '#a89a7a');
  terraToldo(L, K, 0.3, 5.2, 3.3, 2.6, 0.75, [[3, 2.7]]); pushLampK(K, 2.8, 2.6, 1, 1);
}
/* ---------- nº 36: casa branca baixa ---------- */
function terraBaixa(L, o) {
  const c = TERRA.cor; terraCorpo(L, o, c.cal, '#c4c1b8'); terraTras(L, o.P, [[2, 3]], o.H, 2, 3); const K = obraCara(o.P[0], o.P[1]), l = K.L, q = prCx(L, K); terraPano(L, K, [13.5, 3.3, 9.9, 3.3], l, 3.3, l / 2, 1.65, 0.02); [[1.6, 2], [4.9, 1], [8.2, 5]].forEach(([x, s]) => terraFies(L, K, x, 4.75, 1.15, 1.4, s)); q('pedra', l, 0.14, 0.1, l / 2, 3.42, 0.04, '#c4c1b8');
  terraToldo(L, K, 0.35, 4.2, 3.2, 2.2, 0.65, [], '#8f1d2b');
}
/* ---------- nº 13: casa branca alta; asoman as súas fiestras sobre as dos lados ---------- */
function terraAlta(L, o) {
  const c = TERRA.cor; terraCorpo(L, o, c.cal, '#bdbab2', 0.3, '#f0cdbb', 1.9); const K = obraCara(o.P[0], o.P[1]), l = K.L, q = prCx(L, K); terraPano(L, K, [8.9, 6.6, 12.2, 2.9], l, 2.9, l / 2, 1.45, 0.02); for (let i = 0; i < 2; i++) for (const x of [1.7, 4.7, 7.6, 10.5]) terraFies(L, K, x, 4.6 + i * 2.9, 1.15, 1.45, (x * 3 + i * 2) | 0); q('pedra', l, 0.16, 0.1, l / 2, 3.1, 0.04, '#bdbab2');
  const S = obraCara(o.P[1], o.P[2]); for (const x of [3.4, 8.8]) terraFies(L, S, x, 8.15, 1, 1.05, x | 0); const N = obraCara(o.P[7], o.P[0]); N.pon(L.cal, obraCaixa(N.L - 0.1, o.H - 0.4, 0.06, N.L / 2, o.H / 2 - 0.2, 0.01, [4, 4]), '#8a8b88'); terraTras(L, o.P, [[6, 3.4]], o.H, 3, 2); const p = goypPunto(K, 6, 0, -5); terraAntena(L, p.x, p.z, o.H + 1.6, 3); terraAntena(L, p.x + 2.5, p.z + 2, o.H + 1.4, 2);
  // portal do patio, entre as dúas casas: folla branca de pau, tella enriba e o colector verde
  const t = TERRA.patio, G2 = obraCara(t[2], t[1]), g = prCx(L, G2); g('cal', G2.L + 0.1, 2.75, 0.3, G2.L / 2, 1.3, -0.6, '#c9c7c0'); g('vcol', G2.L - 0.16, 2.25, 0.08, G2.L / 2, 1.12, -0.42, '#d9d9d4'); for (let i = 1; i < 6; i++) g('vcol', 0.02, 2.2, 0.02, i * G2.L / 6, 1.12, -0.37, '#a9aaa5'); { const r = obraCaixa(G2.L + 0.1, 0.1, 0.9, 0, 0, 0, [1, 1]); r.rotateX(0.4); r.translate(G2.L / 2, 2.85, -0.45); G2.pon(L.tella, r, '#f0cdbb'); } { const p = [0, G2.L].map(x => { const s = goypPunto(G2, x, 0, -0.45); return [s.x, s.z]; }); goypMuro(p[0], p[1], 0.35, 7.9); }
}
/* ---------- nº 9: casa branca do mirador en chafrán ---------- */
function terraBranca(L, o) {
  const c = TERRA.cor; terraCorpo(L, o, c.cal, '#c9c7bf', 0.3, '#f0cdbb', 1.3); terraTras(L, o.P, [[3, 3]], o.H, 2, 2); const K = obraCara(o.P[0], o.P[1]), l = K.L, q = prCx(L, K); terraPano(L, K, [0, 6.6, 8.64, 2.9], l, 2.9, l / 2, 1.45, 0.02); q('pedra', l, 0.16, 0.12, l / 2, 3.25, 0.05, '#c9c7bf');
  const x0 = 2.3, x1 = 6.4, v = 0.7, e = 0.9, corpo = (y, b, m, cor) => K.pon(L.cal, obraPlanta([[x0 - m, -0.05], [x0 + e - m * 0.4, v + m], [x1 - e + m * 0.4, v + m], [x1 + m, -0.05]], y, b), cor), p = (x, z) => { const s = goypPunto(K, x, 0, z); return [s.x, s.z]; }; corpo(3.3, o.H, 0, c.cal); corpo(3.2, 3.4, 0.08, '#c9c7bf'); corpo(6.55, 6.72, 0.1, '#c9c7bf'); corpo(o.H, o.H + 0.22, 0.14, '#c9c7bf');
  const varanda = (S, x, w, z) => { const g = prCx(L, S); for (const y of [4.16, 4.62]) g('vcol', w, 0.035, 0.035, x, y, z, '#4a4d4e'); for (let i = 0; i <= 8; i++) g('vcol', 0.022, 0.5, 0.022, x - w / 2 + i * w / 8, 4.4, z, '#4a4d4e'); };
  for (const x of [1.2, 7.5]) { terraFies(L, K, x, 5.1, 1, 1.95, 2); varanda(K, x, 1.06, 0.14); } const F = obraCara(p(x0 + e, v), p(x1 - e, v)); terraFies(L, F, F.L / 2, 5.1, 1.5, 1.95, 5); for (const [a, b] of [[[x0, 0], [x0 + e, v]], [[x1 - e, v], [x1, 0]]]) { const S = obraCara(p(...a), p(...b)); S.pon(L.cal, obraCaixa(0.6, 1.9, 0.03, S.L / 2, 5.1, 0.01, [4, 4]), '#bfbdb6'); }
  // costado norte sobre a tasca, e a tenda vermella
  const N = obraCara(o.P[5], o.P[0]); terraFies(L, N, 4, 5.9, 0.9, 1, 1); terraToldo(L, K, 4.9, 8.5, 3.15, 2.4, 1, [], '#8f1d2b', true); terraToldo(L, K, 0.4, 4.6, 3.05, 2, 0.6, [[4, 2.5]]); pushLampK(K, 3.5, 2.5, 1, 1);
}
/* ---------- tasca baixa de tella, pegada á medianeira de ladrillo co esqueleto de formigón á vista ---------- */
function terraTasca(L) {
  const [a, b] = TERRA.muro, K = obraCara(a, b), l = K.L, q = prCx(L, K), c = TERRA.cor, H = 15.9, at = (x, z) => { const s = goypPunto(K, x, 0, z); return [s.x, s.z]; };
  // medianeira: pano de ladrillo por diante da casa do lado
  K.pon(L.ladr, obraCaixa(l - 0.1, H + 0.6, 0.2, l / 2, H / 2 - 0.3, 0.14, [2, 2])); { const s = new THREE.Shape([new THREE.Vector2(0.1, 0), new THREE.Vector2(l - 0.1, 0), new THREE.Vector2(l / 2, 2.6)]), g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false }), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 2, u.getY(i) / 2); g.translate(0, H, 0.04); K.pon(L.ladr, g); }
  for (const x of [0.2, 4.2, 8.4, 11, 15.6, l - 0.2]) q('cal', 0.28, H, 0.05, x, H / 2, 0.25, '#a8a397'); for (let y = 4.1; y < H + 0.2; y += 2.35) { q('cal', 8.2, 0.24, 0.05, 4.3, y, 0.25, '#a8a397'); q('cal', l - 11, 0.24, 0.05, (l + 11) / 2, y, 0.25, '#a8a397'); } for (let y = 5.3; y < H; y += 2.35) { q('cal', 2.5, 0.2, 0.05, 9.7, y - 0.4, 0.25, '#a8a397'); q('vcol', 1, 1.15, 0.03, 9.3, y + 0.55, 0.25, '#17191b'); }
  // corpo baixo
  const x0 = -0.2, x1 = l - 0.2, v = 4.2, h = 2.95, P = [at(x0, 0), at(x0, v), at(x1, v), at(x1, 0)]; L.cal.add(colorize(obraPlanta(P, -1, h), c.cal)); { const t = (x, y, z) => { const s = goypPunto(K, x, y, z); return [s.x, s.y, s.z]; }, A = t(x0 - 0.3, h, v + 0.4), B = t(x1, h, v + 0.4), C = t(x1, h + 1.5, 0.2), D = t(x0 - 0.3, h + 1.5, 0.2); emblemaTeito(L.tella, [[A, B, C], [A, C, D]], '#f0cdbb'); for (const x of [x0, x1]) { const s = t(x, h, 0.2), r = t(x, h, v), e = t(x, h + 1.37, 0.2), g = new THREE.BufferGeometry(), T = [s, r, e, s, e, r].flat(); g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Array(12).fill(0.3), 2)); g.computeVertexNormals(); L.cal.add(colorize(g, c.cal)); } q('vcol', l + 0.2, 0.12, 0.08, l / 2 - 0.15, h - 0.04, v + 0.4, '#8b5a46'); }
  const F = obraCara(at(x0, v), at(x1, v)), f = prCx(L, F); f('pedra', 10.4, 0.5, 0.05, 5.2, 0.2, 0.01, '#8f8d87'); terraPano(L, F, [21.3, 6.6, 1.2, 2.3], 1.2, 2.3, 1.5, 1.15, 0.03); terraPano(L, F, [21.3, 6.6, 1.2, 2.3], 1.2, 2.3, 3.6, 1.15, 0.03); terraPano(L, F, [22.65, 7.55, 1.1, 1.1], 1.1, 1.1, 7, 1.5, 0.03); terraToldo(L, F, 0.4, 5, 2.85, 1.9, 0.4); pushLampK(F, 2.5, 2.3, 0.8, 1);
  const W = obraCara(at(x0, 0), at(x0, v)); terraPano(L, W, [22.65, 7.55, 1.1, 1.1], 1.1, 1.1, 2.2, 1.5, 0.03); maleCol(P, h + 0.5, 'tellado', false); { const r = minRect(P); addOBB(r.cx, r.cz, r.w / 2 - 0.3, r.d / 2 - 0.3, -r.ang, h + 5.7, 'tellado'); }
}

/* ---------- terrazas ---------- */
const TERRA_PECHOS = ['#7c1a2c', '#6e1526'];
function terraParasol(L, x, z, ry, lado, i) {      // parasol cadrado aberto, de `lado` metros
  const y = groundH(x, z), p = ruPon(L, x, y, z, ry), c = TERRA_PECHOS[i % 2], g = new THREE.ConeGeometry(lado * 0.7071, 0.62, 4, 1, true); g.rotateY(Math.PI / 4); p(g, c, 0, 2.86); { const d = g.clone(); d.scale(0.995, 0.97, 0.995); d.index.array.reverse(); d.computeVertexNormals(); p(d, '#4f101b', 0, 0); }
  for (const s of [-1, 1]) { p(boxGeo(lado, 0.24, 0.02), c, 0, 2.44, s * lado / 2); p(boxGeo(0.02, 0.24, lado), c, s * lado / 2, 2.44, 0); } p(new THREE.CylinderGeometry(0.035, 0.035, 3.1, 7), '#a9acaa', 0, 1.55); p(new THREE.SphereGeometry(0.06, 7, 5), '#a9acaa', 0, 3.2); p(boxGeo(0.7, 0.09, 0.7), '#77777a', 0, 0.05);
}
function terraPechado(L, x, z, i, cor) {      // parasol recollido, atado á altura do van
  const p = ruPon(L, x, groundH(x, z), z, i), c = cor || TERRA_PECHOS[i % 2], cil = (a, b, h, y, n = 8, q = c) => p(new THREE.CylinderGeometry(a, b, h, n), q, 0, y); cil(0.035, 0.035, 3, 1.5, 6, '#a9acaa'); cil(0.05, 0.19, 1.1, 2.4); cil(0.19, 0.12, 0.34, 1.68); cil(0.13, 0.13, 0.08, 1.48, 8, cor ? '#8d8c86' : '#3f0c16'); cil(0.13, 0.27, 0.62, 1.14, 6); p(boxGeo(0.6, 0.09, 0.6), '#77777a', 0, 0.05); addCircCol0(x, z, 0.2, 2.9, 'parasol', 0);
}
/* mesa con cadeiras de aluminio ou de plástico; n cadeiras */
function terraMesa(L, x, z, ry, n, tipo, cuberto) {
  const y = groundH(x, z), p = ruPon(L, x, y, z, ry), a = ['#b9bdbe', '#2f3234', '#cfcabc'][tipo]; p(boxGeo(0.72, 0.035, 0.72), a, 0, 0.73); p(boxGeo(0.06, 0.7, 0.06), '#4a4d52', 0, 0.36); p(boxGeo(0.46, 0.03, 0.46), '#4a4d52', 0, 0.02); if (cenHash(x, z, 3) < 0.6) { p(new THREE.CylinderGeometry(0.035, 0.03, 0.13, 7), '#c8862a', 0.14, 0.81, 0.08); p(boxGeo(0.09, 0.09, 0.06), '#d8d4c8', -0.1, 0.79, -0.05); }
  for (let i = 0; i < n; i++) { const g = ry + (n === 2 ? i * Math.PI : i * Math.PI / 2) + (cenHash(x, z, 9 + i) - 0.5) * 0.3, r = 0.72; ruSilla(L, x + Math.sin(g) * r, y, z + Math.cos(g) * r, g + Math.PI, a, cuberto); } addCircCol0(x, z, 0.7, 1, 'mesa', 0);
}
function terraMesas(A) {
  const t = TERRA, L = A.vcol, pouco = MINIMA.on, en = (o, i, j) => { const K = obraCara(o.P[i], o.P[j]); return (x, z) => { const q = goypPunto(K, x, 0, z); return [q.x, q.z, K.ry]; }; };
  const fila = (f, xs, z, n, tipo, cub) => xs.forEach((x, i) => { if (pouco && i % 2) return; const [a, b, r] = f(x, z); terraMesa(L, a, b, r, n, tipo, cub); });
  // restaurante: unha fila baixo o toldo e outra diante, cos parasoles pechados
  { const f = en(t.galerias, 0, 2); fila(f, [1.5, 3.7, 8.2, 10.6, 12.8], 1.75, 4, 2, true); fila(f, [15.2, 17.4], 1.35, 2, 2, true); fila(f, [1.2, 4.1, 7.2], 4.2, 4, 2, false); [[2.7, 4.3], [5.6, 4.1], [8.6, 3.9]].forEach(([x, z], i) => terraPechado(L, ...f(x, z).slice(0, 2), i)); const [x, z, r] = f(6.3, 1.1); terraPlaca(A, x, z, r - 0.25); }
  // casas crema e ocre: parasol grande aberto
  { const f = en(t.crema, 0, 1); fila(f, [1.4, 4.3], 1.4, 4, 1, true); fila(f, [1.5, 4.4], 4.1, 4, 1, true); const [x, z, r] = f(2.95, 4.15); terraParasol(L, x, z, r, 3.6, 0); } { const f = en(t.ocre, 0, 1); fila(f, [1.4, 3.9], 1.4, 4, 1, true); fila(f, [1.9, 5], 4.1, 4, 1, true); const [x, z, r] = f(3.45, 4.15); terraParasol(L, x, z, r, 3.6, 1); } { const f = en(t.baixa, 0, 1); fila(f, [1.6, 4], 1.3, 2, 2, true); fila(f, [2.2, 5.2, 8.2], 4.4, 4, 2, false); terraPechado(L, ...f(3.7, 4.4).slice(0, 2), 3); }
  // praza entre a tasca e a casa do mirador
  { const f = en(t.branca, 0, 1); fila(f, [1.3, 3.7], 1.2, 2, 1, true); fila(f, [1.1, 3.9], 4.4, 4, 1, true); fila(f, [6.6, 8.2], 4.6, 4, 1, false); for (const [x, i] of [[2.5, 0]]) { const [a, b, r] = f(x, 4.5); terraParasol(L, a, b, r, 3.4, i); } { const [a, b, r] = f(2.3, 8.2); terraParasol(L, a, b, r, 3.4, 1); } fila(f, [0.9, 3.7], 8.1, 4, 0, true); terraPechado(L, ...f(5.3, 6.6).slice(0, 2), 2); const [x, z, r] = f(8.3, 1.6); terraPlaca(A, x, z, r + 0.2); }
  { const K = obraCara(...t.muro), f = (x, z) => { const q = goypPunto(K, x, 0, z); return [q.x, q.z, K.ry]; }; fila(f, [0.9, 3.3], 7.3, 4, 0, false); terraPechado(L, ...f(2.1, 8.9).slice(0, 2), 1); }
  // colector verde xunto ao portal
  { const [x, z, r] = en(t.alta, 0, 1)(0.9, 0.5), p = ruPon(L, x, groundH(x, z), z, r); p(boxGeo(0.58, 0.95, 0.6), '#3c4f40', 0, 0.55); p(boxGeo(0.62, 0.07, 0.68), '#33463a', 0, 1.06, 0, -0.06); addOBB(x, z, 0.3, 0.32, r, 1.1, 'colector', 0); }
}
/* lousa de pé co menú */
function terraPlaca(A, x, z, ry) { const y = groundH(x, z), K = { pon: (l, g, c) => { xform(g, x, y, z, ry); l.add(c ? colorize(g, c) : g); } }; K.pon(A.vcol, obraCaixa(0.68, 1.15, 0.05, 0, 0.62, 0), '#3a2a1e'); for (const s of [0, Math.PI]) terraPano(A, K, [9.2, 9.5, 0.7, 0.98], 0.6, 1, 0, 0.64, s ? -0.03 : 0.03, s); addCircCol0(x, z, 0.3, 1.1, 'lousa', 0); }

/* ---------- a rúa: coches, carballos, farolas de aluminio, matos e papeleiras ---------- */
function terraRua(A) {
  const t = TERRA, pon = obraPon(RD.W), [x0, z0, x1, z1] = [-262, 776, -214, 876];
  G.parking = G.parking.filter(q => !(q.x > x0 && q.x < x1 && q.z > z0 - 6 && q.z < z1 + 6 && Math.min(...Array.from({ length: 60 }, (_, i) => { const p = t.at(30 + i * 1.8); return Math.hypot(p[0] - q.x, p[1] - q.z); })) < 4.5));
  [[t.coches, 4.65], [t.oeste, -4.55]].forEach(([[a, b], d], k) => { const n = Math.floor((b - a - 1) / 5.4); for (let i = 0; i < n; i++) { const [x, z, y] = t.at(a + 0.5 + (i + 0.5) * 5.4, d); if (cenHash(i, k, 17) < 0.68) G.parking.push({ x, z, yaw: y + (cenHash(i, k, 18) < 0.85 ? 0 : Math.PI) }); for (const s of [0, 1]) if (s < 1 || i === n - 1) { const u = a + 0.5 + (i + s) * 5.4; rdLina(A.raia, [t.at(u, Math.sign(d) * 3.55).slice(0, 2), t.at(u, Math.sign(d) * 5.5).slice(0, 2)], 0.1, 0.1, '#d3d3cd'); } } });
  // carballos americanos novos, co ton de outono das fotos, no seu alcorque
  const tons = [[0.26, 0.085, 0.03], [0.3, 0.13, 0.03], [0.2, 0.15, 0.04], [0.28, 0.07, 0.03]]; [47, 55.5, 64, 72, 80.5, 89.5, 98.5, 107.5, 116].forEach((s, i) => { const [x, z, y] = t.at(s, 6.45), e = 0.54 + cenHash(i, 5) * 0.12; arbore('ameneiro', x, terrainH(x, z) + 0.12, z, e, i * 1.9, new THREE.Color(...tons[i % 4]), e * 0.92); addCircCol0(x, z, 0.16, 3, 'arbore'); pon(A.vcol, obraCaixa(0.95, 0.04, 0.95, 0, 0.155, 0), x, z, '#4a3a2c', y); });
  // farolas de aluminio na herba: brazo alto para a rúa e baixo para o paseo
  for (let s = 44; s < 122; s += 19) { const [x, z, y] = t.at(s, -7.3), r = y + Math.PI / 2, al = '#a9aeb0', c = (sx, sy, sz, h, w, q = al) => pon(A.vcol, obraCaixa(sx, sy, sz, 0, h, w), x, z, q, r); const g = new THREE.CylinderGeometry(0.07, 0.1, 8.2, 9); g.translate(0, 4.1, 0); pon(A.vcol, g, x, z, al); c(0.28, 0.09, 1.9, 8.12, 0.95); pon(A.luz, obraCaixa(0.2, 0.03, 0.7, 0, 8.06, 1.45), x, z, '#ffffff', r); c(0.2, 0.07, 1.3, 4.9, -0.65); pon(A.luz, obraCaixa(0.14, 0.03, 0.5, 0, 4.85, -0.95), x, z, '#ffffff', r); addCircCol0(x, z, 0.14, 8.2, 'farola', 0); G.lamps.push({ x: x + Math.sin(r) * 1.45, y: 7.9, z: z + Math.cos(r) * 1.45 }, { x: x - Math.sin(r) * 0.95, y: 4.7, z: z - Math.cos(r) * 0.95 }); }
  // matos redondos na herba
  for (let s = 49, i = 0; s < 120; s += 6.3, i++) { if ((s - 44) % 19 < 1.2) continue; const [x, z] = t.at(s, -8.1), e = 0.62 + cenHash(i, 7) * 0.2, k = cenHash(i, 8); arbore('mata', x, terrainH(x, z) + e * 0.62, z, e, i * 2.1, new THREE.Color(0.05 + k * 0.03, 0.1 + k * 0.04, 0.035), e * 0.95); addCircCol0(x, z, e * 0.8, 1.1, 'mato', 0); }
}

/* ---------- os tres quioscos ---------- */
function terraQuioscos(A, M) {
  const w = COMPA.w, T = caneTramo(w([1031.4, 428]), w([986, 303])), K = obraCara(w([1031.4, 428]), w([986, 303])), l = K.L, y0 = terrainH(...T.at(l / 2, -3));
  compaChan(M.liso2 || (M.liso2 = new Batch(std({ map: TEX.sidewalk, color: 0xcfcbc0, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2.5, polygonOffsetUnits: -2.5 }), { cast: false })), [T.at(-0.6, -1.6), T.at(l + 0.4, -1.6), T.at(l + 0.4, -4.75), T.at(-0.6, -4.75)], 0.072, 4, []);
  const K2 = { pon: (lote, g, c) => { g.translate(0, y0, 0); return K.pon(lote, g, c); } };
  terraQuiosco(A, K, K2, 2.5, 4.7, 0, y0); terraQuiosco(A, K, K2, 8.9, 3.3, 1, y0); terraQuiosco(A, K, K2, 15, 3.8, 2, y0);
  // papeleiras de aluminio diante dos ocos e un banco cara ao paseo
  for (const u of [6.1, 12.2]) { const [x, z] = T.at(u, -2.1), g = new THREE.CylinderGeometry(0.21, 0.19, 0.85, 10); g.translate(0, 0.5, 0); obraPon(RD.W)(A.vcol, g, x, z, '#8f9694'); addCircCol0(x, z, 0.23, 1, 'papeleira', 0); }
  for (const u of [-5, -15, 23]) { const [x, z] = T.at(u, -2.35); rdBanco(A, x, z, T.ry); }
}
/* caseta de chapa case negra, de cantos cortados, con tellado de lousa en chanzos e rebordo voado. tipo 0: catro follas de vidro e toldiño; 1: churrería pechada; 2: vidros e anuncio no costado */
function terraQuiosco(A, K0, K, m, l, tipo, y0) {
  const d = 2.55, zc = -3.15, c = 0.42, negro = '#26282a', anel = (u, v, e = c) => { const a = l / 2 + u, b = d / 2 + v; return [[-a, -b + e], [-a + e, -b], [a - e, -b], [a, -b + e], [a, b - e], [a - e, b], [-a + e, b], [-a, b - e]].map(([x, z]) => [x + m, z + zc]); }, caixa = (sx, sy, sz, x, y, z, q = negro) => K.pon(A.vcol, obraCaixa(sx, sy, sz, x, y, z), q), zf = zc + d / 2, h = 2.5;
  K.pon(A.vcol, obraPlanta(anel(0, 0), -0.3, h), negro); K.pon(A.vcol, obraPlanta(anel(0.06, 0.06), -0.3, 0.12), '#3a3d3e');
  // montantes dos cantos
  for (const s of [-1, 1]) for (const z of [zc - d / 2 + 0.03, zf - 0.03]) caixa(0.1, h, 0.1, m + s * (l / 2 - c), h / 2, z, '#333638');
  const P = (i, w, hh, x, y, z, r = 0) => terraPano(A, K, i, w, hh, x, y, z, r), folla = [[0, 9.5, 0.7, 0.99], [0.8, 9.5, 0.7, 0.99], [1.6, 9.5, 0.7, 0.99]], lado = (s, cadro, w = 1.25) => { const x = m + s * (l / 2 + 0.015); P(cadro, w, 1.55, x, 1.42, zc, s * Math.PI / 2); for (const v of [0.6, 2.23]) caixa(0.05, 0.06, w + 0.1, x, v, zc, '#3c4042'); };
  const n = tipo === 1 ? 0 : 4, an = l - 2 * c - 0.16; for (const s of [1, -1]) { const z = s > 0 ? zf + 0.015 : zc - d / 2 - 0.015, r = s > 0 ? 0 : Math.PI; for (let i = 0; i < n; i++) { const u = an / n; P(folla[s > 0 ? [2, 1, 0, 2][(i + tipo) % 4] : 0], u - 0.08, 2.0, m - an / 2 + (i + 0.5) * u, 1.2, z, r); } for (let i = 0; i <= n && n; i++) caixa(0.07, 2.1, 0.06, m - an / 2 + i * an / n, 1.18, z, '#33403a'); }
  if (tipo === 1) { P([2.6, 9.5, 1.6, 0.98], an, 1.2, m, 1.68, zf + 0.015); for (const s of [-1, 1]) caixa(an / 2 - 0.05, 0.82, 0.05, m + s * an / 4, 0.62, zf + 0.01, '#a3a6a3'); caixa(an + 0.1, 0.06, 0.26, m, 1.07, zf + 0.1, '#8f9492'); P([6.2, 10, 2.6, 0.34], an, 0.28, m, 2.42, zf + 0.05); P([2.6, 9.5, 1.6, 0.98], an, 1.5, m, 1.3, zc - d / 2 - 0.015, Math.PI); }
  lado(-1, tipo === 2 ? [4.4, 9.5, 1.5, 0.98] : folla[0]); lado(1, folla[0]);
  // toldiño recollido, de ondas
  if (tipo !== 1) { const q = tipo ? '#6b6a5c' : '#9c8b70'; caixa(an + 0.1, 0.14, 0.2, m, 2.42, zf + 0.12, q); const k = Math.round(an / 0.24); for (let i = 0; i < k; i++) { const g = new THREE.CircleGeometry(an / k / 2, 7, Math.PI, Math.PI); g.translate(m - an / 2 + (i + 0.5) * an / k, 2.36, zf + 0.225); K.pon(A.vcol, g, q); } }
  // rebordo e tellado en chanzos: cada faldrón monta un pouco sobre o de baixo
  K.pon(A.vcol, obraPlanta(anel(0.5, 0.5, 0.62), h, h + 0.1), '#2f3233'); const verde = tipo === 2, R = [[0.56, 0.02], [0.3, 0.2], [0.04, 0.42], [-0.22, 0.68], [-0.47, 0.98], [-0.7, 1.3]]; for (let i = 0; i < 5; i++) { const a = anel(R[i][0], R[i][0], 0.5), b = anel(R[i + 1][0] - 0.04, R[i + 1][0] - 0.04, 0.3), T = [], ya = h + 0.1 + R[i][1] - 0.02, yb = h + 0.1 + R[i + 1][1]; a.forEach((p, j) => { const q = (j + 1) % 8, v = (o, y) => { const s = goypPunto(K0, o[0], y + y0, o[1]); return [s.x, s.y, s.z]; }; T.push([v(a[j], ya), v(a[q], ya), v(b[q], yb)], [v(a[j], ya), v(b[q], yb), v(b[j], yb)]); }); emblemaTeito(A.vcol, T, (verde ? ['#4a5a50', '#55655a'] : ['#45484a', '#4f5253'])[i % 2]); K.pon(A.vcol, obraPlanta(a, ya - 0.05, ya), '#34373a'); }
  K.pon(A.vcol, obraPlanta(anel(-0.66, -0.66, 0.2), h + 1.3, h + 1.5), '#3a3d3f'); K.pon(A.vcol, obraPlanta(anel(-0.56, -0.56, 0.2), h + 1.5, h + 1.56), '#4c5052');
  const [x, z] = (p => [p.x, p.z])(goypPunto(K0, m, 0, zc)); addOBB(x, z, l / 2, d / 2, K0.ry, h + 0.3, 'pabellon', 0); addOBB(x, z, l / 2 - 0.5, d / 2 - 0.5, K0.ry, h + 1.4, 'pabellon', 0); const q = goypPunto(K0, m, 0, zf + 0.5); G.lamps.push({ x: q.x, y: 2.5, z: q.z });
}
