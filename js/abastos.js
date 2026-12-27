'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Praza de Abastos
   Segundo as fotos de Oscar, sobre a planta do mapa: a fachada de 1900 e pico en branco e
   vermello, co gran arco enreixado, o rótulo en curva e o ático ondulado; a mesma fachada
   repetida na rúa de atrás, sobre un podio; a nave de tella; o corpo novo de madeira e
   recebo branco; as gradas e o quiosco vermello. A rúa de atrás é máis alta na realidade:
   aquí o terreo é chan e o podio sálvao cunha escaleira.
   ========================================================== */
const ABASTOS = {
  mapa: OSM.bldgs.find(b => /Abastos/.test(b.n || '') || inPoly(b.p.reduce((s, q) => s + q[0] / b.p.length, 0), b.p.reduce((s, q) => s + q[1] / b.p.length, 0), [[41, 330], [46, 330], [62, 350], [58, 354], [42, 349]])),
  nave: [[37.3, 338.5], [34.8, 350.6], [41.6, 352.5], [67.3, 357.1], [69.8, 345], [50, 340.8]], H: 9.1,
  novo: [[41.1, 320], [37.3, 338.5], [50, 340.8], [54, 322.5]], HN: 8.2, podio: 2.9,
  verm: '#84302a', bran: '#e6e0d0', creme: '#d8cfb8',
};
if (ABASTOS.mapa) ABASTOS.mapa.modelo = 1;

function buildAbastos(B, scene) {
  const S = ABASTOS; if (!S.mapa) return; const vila = _rng; _rng = mulberry32(1908); const M = emblemaLotes(), A = Object.assign({}, B, M);
  G.namedZones.push({ n: 'Praza de Abastos', p: [...S.novo.slice(0, 1), [28.6, 345], [28, 351], [41, 354], [67.3, 360], [73, 345], [54, 340], [54, 322.5]] });
  rixido(A, scene, EMBLEMA.W, 36, 344.5, (L, g) => { abastosNave(L, g); abastosFronte(L, g, obraCara([37.3, 338.5], [34.8, 350.6]), 0); abastosPraza(L, g, obraCara([37.3, 338.5], [34.8, 350.6])); });
  rixido(A, scene, EMBLEMA.W, 68.6, 351, (L, g) => { const K = obraCara([67.3, 357.1], [69.8, 345]); abastosFronte(L, g, K, S.podio); abastosPodio(L, K); }); rixido(A, scene, EMBLEMA.W, 39, 329, (L, g) => abastosNovo(L, g));
  chanCosta(EMBLEMA.W, [[39.7, 316], [36.2, 334.8], [32.6, 345], [31, 349.2], [32.6, 353], [41, 355.6], [41.6, 352.5], [34.8, 350.6], [37.3, 338.5], [41, 320.4]], M.chan, 0.07, 3, 2);
  for (const k in M) M[k].build(scene); _rng = vila;
}
/* nave: muros laterais vermellos con marcos brancos e tellado a dúas augas entre as dúas fachadas */
function abastosNave(L, g) {
  const S = ABASTOS, P = S.nave, H = S.H, C = 11.9, r0 = [36.4, 344.6], r1 = [68.2, 351]; malePlanta(L, 'cal', P, 0, H, '#9a3a33'); malePlanta(L, 'pedra', P, -2, 0, '#8b8375');
  const e = 0.55, q = (p, dx, dz, y = H) => [p[0] + dx, y, p[1] + dz], a = q(P[0], 0.5 + e * 0.2, -e + 0.1), b = q([69.4, 345], e * 0.2, -e), c = q(P[1], 0.5 - e * 0.2, e), m = q(P[2], -e * 0.2, e), d = q([66.9, 357.1], -e * 0.2, e), u = [r0[0], C, r0[1]], v = [r1[0], C, r1[1]];
  emblemaTeito(L.tella, [[b, a, u], [b, u, v], [c, m, u], [m, d, v], [m, v, u]], '#c2b6b0'); emblemaBarra(L.tella, obraCara(r0, r1), [0, C + 0.05, 0], [32.4, C + 0.05, 0], 0.26, '#b3a69f');
  for (const [k, l] of [[P[1], P[2]], [P[2], P[3]], [P[4], P[5]]]) { const K = obraCara(k, l), w = K.L, n = Math.max(1, Math.round(w / 4)); prPlano(g, K, goypPano(w, H, Q => { Q.Q(0, 0, w, H, S.verm); Q.Q(0, 0, w, 1.1, '#8b8375'); Q.Q(0, H - 0.75, w, 0.75, S.creme); for (let i = 0; i < n; i++) { const x = (i + 0.5) * w / n; Q.Q(x - 1.02, 5, 2.04, 2.9, S.bran); Q.Q(x - 0.85, 5.15, 1.7, 2.55, '#c9c4b4'); for (let y = 5.2; y < 7.65; y += 0.12) Q.Q(x - 0.83, y, 1.66, 0.03, 'rgba(70,62,48,.45)'); Q.Q(i * w / n - 0.16, 1.1, 0.32, H - 1.8, S.bran); } Q.lixo(60, '40,24,18', 0.13); }, 34), w, H, w / 2, H / 2, 0.03); K.pon(L.vcol, obraCaixa(w, 0.14, 0.18, w / 2, H - 0.05, e + 0.02), '#8a8f91'); }
  { const K = obraCara(P[1], P[2]); K.pon(L.vcol, obraCaixa(0.12, H, 0.12, 0.5, H / 2, 0.12), '#cfcabb'); }
  maleCol(P, H, 'abastos', false); const o = [[37.8, 340.2], [36, 349], [66.6, 355.2], [68.4, 346.4]], t = minRect(o); addOBB(t.cx, t.cz, t.w / 2 - 0.4, t.d / 2 - 0.4, -t.ang, H + 6.2, 'abastos');
}
/* contorno do ático ondulado, igual nas dúas fachadas; `w` é o ancho */
function abastosSilueta(w) {
  const m = w / 2, d = [[0, 0], [w, 0], [w, 9.4], [w, 10.55]]; for (let i = 1; i <= 6; i++) { const a = Math.PI * i / 6; d.push([w - 0.55 + Math.cos(a) * 0.55, 10.55 + Math.sin(a) * 0.45]); } d.push([w - 1.1, 10.2]);
  for (let i = 1; i <= 8; i++) { const t = i / 8; d.push([lerp(w - 1.1, m + 2.35, t), 10.2 + 1.45 * t * t]); } d.push([m + 2.35, 11.85], [m + 1.75, 11.85]); for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 20; d.push([m + Math.cos(a) * 1.6, 12.05 + Math.sin(a) * 1.55]); }
  const e = d.slice(4, -1).reverse().map(([x, y]) => [w - x, y]); return [...d, ...e, [0, 10.55], [0, 9.4]];
}
/* `y0` é o chan da porta: 0 na praza (baixo de pedra e gran fiestra), o podio na rúa de atrás (arco que chega ao chan) */
function abastosFronte(L, g, K, y0) {
  const S = ABASTOS, w = K.L, m = w / 2, H = 13.6, praza = !y0, c = prCx(L, K), ve = S.verm, br = S.bran, P = abastosSilueta(w), yb = praza ? 4.4 : y0, ya = 7.05, r = praza ? 1.55 : 1.45, fi = praza ? 4.95 : y0;
  const pano = goypPano(w, H, Q => {
    const x = Q.x, disco = (a, b, q, col, luz) => { const p = []; for (let i = 0; i < 28; i++) p.push([a + Math.cos(i / 14 * Math.PI) * q, b + Math.sin(i / 14 * Math.PI) * q * 0.86]); Q.forma(p, col, luz); }, anel = (q, col, f) => { const p = []; for (let i = 0; i <= 20; i++) { const a = Math.PI * i / 20; p.push([m + Math.cos(a) * q, ya + Math.sin(a) * q]); } p.push([m - q, f], [m + q, f]); Q.forma(p, col); };
    Q.Q(0, 0, w, H, br); Q.Q(1.15, yb, w - 2.3, 8.05 - yb, ve); Q.Q(0.34, yb + 0.4, 0.46, 7.4 - yb, ve); Q.Q(w - 0.8, yb + 0.4, 0.46, 7.4 - yb, ve); for (const [a, b] of [[0.3, 0.55], [1.55, 1.25], [3.05, 0.25 + 0.6]]) for (const s of [0, 1]) Q.Q(s ? w - a - b : a, 8.5, b, 0.45, ve);
    { const p = [[m + 3.85, 9.6]]; for (let i = 0; i <= 14; i++) { const t = i / 14; p.push([m + 3.85 - 2.65 * t, 9.6 + 1.7 * t ** 1.4]); } for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; p.push([m + Math.cos(a) * 1.2, 12.05 + Math.sin(a) * 1.1]); } for (let i = 14; i >= 0; i--) { const t = i / 14; p.push([m - 3.85 + 2.65 * t, 9.6 + 1.7 * t ** 1.4]); } Q.forma(p, ve); disco(m, 12.15, 0.72, br); }
    for (const s of [0.55, w - 0.55]) { Q.Q(s - 0.12, 9.95, 0.24, 1, ve); disco(s, 9.95, 0.21, ve); }
    anel(2.95, br, yb); anel(r + 0.14, '#b9b2a0', fi - 0.1); anel(r, '#20282d', fi); { const p = []; for (let i = 0; i <= 20; i++) { const a = Math.PI * i / 20; p.push([m + Math.cos(a) * (r - 0.1), ya + Math.sin(a) * (r - 0.1)]); } p.push([m - r + 0.1, fi + 0.1], [m + r - 0.1, fi + 0.1]); Q.forma(p, '#7c8f9b', 'rgba(255,220,165,.5)'); for (let u = -r + 0.2; u < r - 0.1; u += 0.13) Q.Q(m + u, fi + 0.15, 0.06, ya - fi, 'rgba(235,240,242,.28)'); }
    // letras en curva
    { const t = 'PLAZA DE ABASTOS', q = 2.3, a0 = 2.32, col = ve; x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 ${0.44 * Q.k}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`; [...t].forEach((l, i) => { const a = lerp(a0, Math.PI - a0, (i + 0.5) / t.length); x.save(); x.translate(Q.X(m + Math.cos(a) * q), Q.Y(ya + Math.sin(a) * q)); x.rotate(Math.PI / 2 - a); x.fillText(l, 0, 0); x.restore(); }); }
    for (const a of [2.15, w - 2.15]) { const b = praza ? 4.95 : y0 + 0.35, f = praza ? 2.35 : 3.05; Q.forma(Q.arco(a - 0.62, b - 0.25, 1.24, f + 0.55, 0.62), br); Q.forma(Q.arco(a - 0.38, b, 0.76, f, 0.38), '#6d1f1c'); Q.forma(Q.arco(a - 0.33, b + f - 0.95, 0.66, 0.9, 0.33), '#66757d', 'rgba(255,220,165,.45)'); Q.Q(a - 0.38, b + f - 1, 0.76, 0.06, br); Q.Q(a - 0.02, b + f - 0.95, 0.04, 0.9, br); }
    if (praza) { Q.pedra(0, 0, w, 4.4, 0.55, 1.35, [146, 134, 114], 0.09); Q.Q(0, 3.32, w, 0.16, br); Q.forma(Q.arco(m - 2.25, 0, 4.5, 3.32, 0.8), ve); Q.forma(Q.arco(m - 2, 0, 4, 2.95, 0.85), br); Q.forma(Q.arco(m - 1.72, 0, 3.44, 2.65, 0.75), '#1d2326'); for (let i = 0; i < 4; i++) Q.V(m - 1.62 + i * 0.82, 0.12, 0.76, 1.72, 'rgba(255,226,175,.75)'); Q.forma(Q.arco(m - 1.5, 1.92, 3, 0.62, 0.55), '#5c6c74', 'rgba(255,226,175,.55)'); for (const u of [m - 0.09, m + 0.05]) Q.Q(u, 0.9, 0.04, 0.5, '#d8dadb'); }
    else { Q.Q(0, 0, w, y0, '#7f2723'); Q.Q(m - r + 0.12, y0 + 2.35, 2 * r - 0.24, 0.12, '#20282d'); for (const u of [m - 0.95, m - 0.02, m + 0.9]) Q.Q(u, y0, 0.08, 2.4, '#20282d'); Q.Q(m + r + 1.05, y0 + 1.75, 0.55, 0.36, '#b49a55'); }
    Q.lixo(110, '48,42,32', 0.16); for (let i = 0; i < 40; i++) Q.Q(R() * w, 9.4 - R() * 0.6, 0.06 + R() * 0.2, 0.6, `rgba(60,56,44,${0.04 + R() * 0.1})`);
  }, 64);
  const s = new THREE.Shape(P.map(p => new THREE.Vector2(...p))); { const f = new THREE.ShapeGeometry(s), u = f.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / w, u.getY(i) / H); f.applyMatrix4(new THREE.Matrix4().multiplyMatrices(K.M, new THREE.Matrix4().makeTranslation(0, 0, 0.3))); const o = new THREE.Mesh(f, pano); o.castShadow = o.receiveShadow = true; g.add(o); }
  { const f = new THREE.ExtrudeGeometry(s, { depth: 0.55, bevelEnabled: false }); f.translate(0, 0, -0.26); K.pon(L.cal, f, S.creme); }
  // molduras: cornixa partida polo arco, arquivolta, peitorís, ático e remates
  const z = 0.36, bo = (a, b, e, f = 0.24, cor = br) => emblemaBarra(L.cal, K, [a[0], a[1], z], [b[0], b[1], z], e, cor, f), arc = (cx, cy, q, a0, a1, n, e, f, ky = 1) => { for (let i = 0; i < n; i++) { const p = t => { const a = lerp(a0, a1, t); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q * ky]; }; bo(p(i / n), p((i + 1.06) / n), e, f); } };
  const k0 = Math.asin((9.4 - ya) / 2.95), xc = Math.cos(k0) * 2.95; for (const [a, b] of [[-0.12, m - xc], [m + xc, w + 0.12]]) { c('cal', b - a, 0.16, 0.6, (a + b) / 2, 9.4, z, br); c('cal', b - a, 0.12, 0.34, (a + b) / 2, 9.25, z, S.creme); } arc(m, ya, 2.95, k0, Math.PI - k0, 14, 0.16, 0.55); arc(m, ya, r + 0.2, 0, Math.PI, 14, 0.18, 0.2);
  for (const q of [-1, 1]) { bo([m + q * (r + 0.2), fi - 0.05], [m + q * (r + 0.2), ya], 0.18, 0.2); c('cal', 0.36, 9.1 - yb, 0.1, m + q * 2.78, (9.1 + yb) / 2, z - 0.02, br); c('cal', 1.1, 9.1 - yb, 0.08, m + q * (m - 0.55), (9.1 + yb) / 2, 0.24, br); } if (praza) c('cal', 6, 0.16, 0.36, m, fi - 0.12, z, br);
  for (const a of [2.15, w - 2.15]) { const b = praza ? 4.95 : y0 + 0.35, f = praza ? 2.35 : 3.05; c('cal', 1.45, 0.12, 0.26, a, b - 0.2, z, br); for (const q of [-1, 1]) bo([a + q * 0.5, b - 0.15], [a + q * 0.5, b + f - 0.38], 0.2, 0.16); arc(a, b + f - 0.38, 0.5, 0, Math.PI, 8, 0.2, 0.16); }
  for (let i = 4; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.05) emblemaBarra(L.cal, K, [a[0], a[1], 0.05], [b[0], b[1], 0.05], 0.12, '#cfc8b6', 0.75); }
  for (const a of [0.55, w - 0.55]) { c('cal', 1.1, 1.1, 0.95, a, 10, -0.1, br); const o = new THREE.CylinderGeometry(0.55, 0.55, 0.95, 14, 1, false, -Math.PI / 2, Math.PI); o.rotateX(Math.PI / 2); o.rotateZ(Math.PI); o.scale(1, 0.82, 1); o.translate(a, 10.55, -0.1); K.pon(L.cal, o.toNonIndexed(), br); c('vcol', 0.24, 0.85, 0.03, a, 10.35, 0.4, ve); const d = new THREE.CylinderGeometry(0.2, 0.2, 0.03, 12); d.rotateX(Math.PI / 2); d.translate(a, 9.93, 0.4); K.pon(L.vcol, d, ve); }
  { const o = new THREE.LatheGeometry([[0, 0], [0.42, 0], [0.42, 0.14], [0.16, 0.2], [0.13, 0.34], [0.4, 0.5], [0.44, 0.62], [0.2, 0.72], [0.1, 0.84], [0, 0.9]].map(p => new THREE.Vector2(...p)), 10); o.translate(m, 13.6, 0); K.pon(L.cal, o.toNonIndexed(), '#8c5a4c'); }
  // reixa en abano e barrotes
  { const n = 15, q = r - 0.02; for (let i = 0; i <= n; i++) { const u = -q + 2 * q * i / n; if (praza || i % 2) c('vcol', 0.028, ya - (praza ? fi : y0 + 2.45), 0.03, m + u, (ya + (praza ? fi : y0 + 2.45)) / 2, z + 0.02, '#2b3034'); const a = Math.PI * i / n; emblemaBarra(L.vcol, K, [m + Math.cos(a) * 0.3, ya + Math.sin(a) * 0.3, z + 0.02], [m + Math.cos(a) * q, ya + Math.sin(a) * q, z + 0.02], 0.028, '#2b3034'); } for (const y of [praza ? fi + 0.4 : y0 + 2.5, ya - 0.5, ya]) c('vcol', 2 * q, 0.05, 0.04, m, y, z + 0.02, '#2b3034'); }
  for (const a of [0.9, 2.6, w - 2.6, w - 0.9]) { c('vcol', 0.3, 0.22, 0.24, a, 9.72, 0.62, '#24272a'); if (praza) c('vcol', 0.5, 0.08, 0.3, a, 3.62, 0.48, '#24272a'); } if (praza) { c('cal', w + 0.1, 0.16, 0.12, m, 4.42, 0.32, '#a79c88'); for (const a of [0.12, w - 0.12]) c('vcol', 0.1, 9.2, 0.1, a, 4.6, 0.38, '#cfcabb'); }
  { const o = [[0, 0.3], [w, 0.3], [w, -0.3], [0, -0.3]].map(([a, b]) => { const p = goypPunto(K, a, 0, b); return [p.x, p.z]; }), q = polyCentroid(o); addOBB(q[0], q[1], w / 2, 0.3, K.ry, 18.6, 'fronte'); }
}
/* praza: gradas longas, quiosco vermello e xardineiras de madeira */
function abastosPraza(L, g, K) {
  const c = prCx(L, K), q = (x, z) => { const p = goypPunto(K, x, 0, z); return [p.x, p.z]; };
  for (let k = 0; k < 2; k++) { const h = 0.32 - k * 0.16, z = 1.25 + k * 0.42; c('pedra', 7.2 + k * 0.8, h + 0.5, z, 5.9, h / 2 - 0.25, 0.3 + z / 2, ['#a9a496', '#9b968a'][k]); emblemaChan(K, 2.3 - k * 0.4, 9.5 + k * 0.4, 0.3, 0.3 + z, h); }
  const x = 11.1, z = 2.75, r = 1.08, oct = (R0, R1, h, y, cor, lote = 'vcol', n = 8) => { const o = new THREE.CylinderGeometry(R0, R1, h, n); o.rotateY(Math.PI / n); o.translate(x, y, z); K.pon(L[lote], lote === 'cal' ? o.toNonIndexed() : o, cor); };
  oct(r, r, 1.0, 0.5, '#7e1f20'); oct(r - 0.05, r - 0.05, 1.25, 1.6, '#7f939b'); oct(r + 0.04, r + 0.04, 0.1, 1.04, '#5f1718'); oct(1.5, 1.5, 0.3, 2.35, '#d9a92c'); oct(0.1, 1.62, 0.78, 2.88, '#a02a27'); oct(0.05, 0.09, 0.35, 3.4, '#a02a27');
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; c('vcol', 0.12, 2.25, 0.12, x + Math.cos(a) * r, 1.12, z + Math.sin(a) * r, '#6d1a1b'); }
  { const s = goypPano(1.05, 0.26, Q => { Q.Q(0, 0, 1.05, 0.26, '#d9a92c'); Q.T('CHUCHES E PRENSA', 0.52, 0.13, 0.17, '#7e1f20', 0.98); }, 160); for (const a of [Math.PI / 2, Math.PI * 3 / 4, Math.PI / 4]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.26), s); o.applyMatrix4(new THREE.Matrix4().multiplyMatrices(K.M, new THREE.Matrix4().makeRotationY(Math.PI / 2 - a).setPosition(x + Math.cos(a) * 1.4, 2.35, z + Math.sin(a) * 1.4))); g.add(o); } }
  { const [a, b] = q(x, z); addCircCol(a, b, 1.15, 8.2, 'quiosco'); }
  const v = new THREE.Color(); for (const [a, b] of [[0.8, 1.05]]) { c('vcol', 2, 0.62, 0.8, a, 0.31, b, '#5d4a36'); for (const y of [0.12, 0.32, 0.52]) c('vcol', 2.04, 0.15, 0.84, a, y, b, '#6d5840'); const [s, t] = q(a, b); addOBB(s, t, 1.02, 0.42, K.ry, 5.62, 'xardineira'); for (const [u, k, h] of [[-0.6, 0.62, 0.21], [0.1, 0.4, 0.27], [0.68, 0.5, 0.29]]) { const [m, n] = q(a + u, b); v.setHSL(h, 0.5, 0.32).convertSRGBToLinear(); arbore('mata', m, terrainH(m, n) + 0.75, n, k, u * 5, v.clone(), k * 1.35); } }
}
/* podio da rúa de atrás, con varanda negra e escaleira ao costado */
function abastosPodio(L, K) {
  const S = ABASTOS, w = K.L, y = S.podio, p = 1.55, c = prCx(L, K), n = 16, x0 = 0.1, x1 = 4.1, caixa = (a, b, h) => { c('cal', b - a, h + 0.6, p, (a + b) / 2, h / 2 - 0.3, 0.3 + p / 2, '#8a3029'); c('pedra', b - a + 0.02, 0.06, p + 0.04, (a + b) / 2, h - 0.02, 0.3 + p / 2, '#a7a295'); emblemaChan(K, a, b, 0.3, 0.3 + p, h); emblemaFreo(K, a, p + 0.3, b, p + 0.3, h + 0.95); };
  caixa(x1, w, y); for (let i = 0; i < n; i++) caixa(lerp(x0, x1, i / n), lerp(x0, x1, (i + 1) / n), y * (i + 1) / (n + 1)); const z = p + 0.24; emblemaVaranda(L, K, x1, z, w, z, y, 0.95); emblemaVaranda(L, K, w - 0.05, 0.4, w - 0.05, z, y, 0.95);
  for (const v of [0.1, 0.95]) emblemaBarra(L.vcol, K, [x0, v + 0.15, z], [x1, y + v, z], 0.045, '#22252a'); for (let i = 0; i <= 28; i++) { const t = i / 28; emblemaBarra(L.vcol, K, [lerp(x0, x1, t), 0.15 + (y - 0.15) * t, z], [lerp(x0, x1, t), 1.1 + (y - 0.15) * t, z], 0.02, '#22252a'); }
  emblemaFreo(K, w - 0.05, 0.3, w - 0.05, p + 0.3, y + 0.95);
}
/* corpo novo: táboas de madeira abaixo, recebo branco arriba, volume de persianas voado e fiestra corrida */
function abastosNovo(L, g) {
  const S = ABASTOS, P = S.novo, H = S.HN; malePlanta(L, 'cal', P, -2, H, '#cfcabd'); L.vcol.add(colorize(obraPlanta(P, H, H + 0.05), '#8d8f8e'));
  const taboa = (Q, a, b, h) => { for (let y = 0.35; y < h; y += 0.13) { let x = a; while (x < b) { const l = Math.min(b - x, 1.2 + R() * 2.4), t = 0.8 + R() * 0.4; Q.Q(x, y, l - 0.012, 0.118, `rgb(${128 * t | 0},${72 * t | 0},${40 * t | 0})`); x += l; } } Q.Q(a, 0, b - a, 0.35, '#8c8a84'); };
  const K = obraCara(P[0], P[1]), w = K.L, c = prCx(L, K);
  prPlano(g, K, goypPano(w, H, Q => { Q.Q(0, 0, w, H, '#dedad0'); Q.Q(0, 0, w, 4, '#3b2415'); taboa(Q, 0, w, 3.95); Q.Q(9.2, 0, 1.7, 2.75, '#17130f'); Q.V(9.35, 0.05, 1.4, 2.6, 'rgba(255,220,165,.6)'); for (let x = 9.2; x < 10.9; x += 0.09) Q.Q(x, 2.75, 0.05, 1.2, '#5a3018'); Q.T('PRAZA DE ABASTOS', 13.6, 2.35, 0.26, '#e6dfcf', 2.8); Q.V(13.2, 6, 4.6, 1.15, 'rgba(255,226,175,.45)'); for (const x of [14.7, 16.2]) Q.Q(x, 6, 0.06, 1.15, '#41464a'); Q.Q(10.6, 4.55, 1.7, 2.3, '#eae7de'); for (let y = 4.6; y < 6.8; y += 0.1) Q.Q(10.65, y, 1.6, 0.02, 'rgba(90,86,76,.4)'); Q.V(10.7, 4.6, 0.75, 0.6); Q.lixo(50, '60,54,42', 0.1); }, 52), w, H, w / 2, H / 2, 0.03);
  c('cal', 9.4, 3, 0.95, 4.9, 5.75, 0.45, '#dedad0'); { const n = 9; for (let i = 0; i < n; i++) { c('vcol', 0.92, 2.1, 0.05, 0.85 + i * 1.0, 5.75, 0.95, '#d5d8d8'); for (let k = 0; k < 9; k++) c('vcol', 0.92, 0.03, 0.07, 0.85 + i * 1.0, 4.85 + k * 0.23, 0.95, '#b4b9ba'); } }
  c('vcol', w + 0.3, 0.7, 0.35, w / 2, H + 0.05, 0.12, '#dedfdb'); for (let i = 0; i < w / 0.2; i++) c('vcol', 0.07, 0.66, 0.04, 0.1 + i * 0.2, H + 0.05, 0.31, '#c0c3c0');
  for (const [a, b] of [[P[3], P[0]], [P[2], P[3]]]) { const J = obraCara(a, b), l = J.L; prPlano(g, J, goypPano(l, H, Q => { Q.Q(0, 0, l, H, '#d6d2c6'); taboa(Q, 0, l, 2.6); for (let i = 0; i < 3; i++) Q.V((i + 0.5) * l / 3 - 1, 5.1, 2, 1.1, 'rgba(255,226,175,.4)'); Q.lixo(50, '60,54,42', 0.12); }, 34), l, H, l / 2, H / 2, 0.03); J.pon(L.vcol, obraCaixa(l + 0.3, 0.7, 0.35, l / 2, H + 0.05, 0.12), '#dedfdb'); }
  maleCol(P, H, 'abastos', false); { const t = minRect(P); addOBB(t.cx, t.cz, t.w / 2 - 0.8, t.d / 2 - 0.8, -t.ang, H + 5, 'abastos'); } { const o = [[0.2, 0], [9.6, 0], [9.6, 0.95], [0.2, 0.95]].map(([a, b]) => { const p = goypPunto(K, a, 0, b); return [p.x, p.z]; }); addTeito(o, 4.25, 7.2, polyCentroid(o)); }
}
