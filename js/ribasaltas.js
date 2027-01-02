'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · río arriba: a área recreativa de Ribasaltas, a igrexa de San Pedro e o cemiterio
   Os sitios, as plantas e o campo saen do mapa (js/ribas.js). O reparto da área recreativa (mesas, grellas, fonte, aparcadoiro, letreiro)
   e o alzado da igrexa son proposta do xogo: da igrexa só se sabe que é románica, cunha nave, ábsida redonda, porta de arquivoltas ao oeste e seteiras.
   ========================================================== */
const RIBAS = { F: makeFrame(1041.3, -2982.4, 0.764), chegada: { x: 1108, z: -2982 }, medio: { x: 1116, z: -3016 } };      // F: u río arriba pola beira, v do río cara á pista
{ const F = RIBAS.F; RIBAS.W = P => P.map(q => F.pt(...q)); const [x, z] = F.pt(62, 34), [a, b] = F.pt(84, 18); RIBAS.chegada = { x, z }; RIBAS.medio = { x: a, z: b };
  RIBAS.mesas = [[64, 22], [78, 24.5], [92, 22], [106, 24], [119, 21.5], [72, 15.8], [99, 15.4], [131, 18.5]]; RIBAS.grellas = [[85, 31], [112, 30]]; RIBAS.fonte = [70, 32];
  RIBAS.parking = [[43, 50.5], [73, 36.5], [76.5, 42.6], [46.5, 57]]; }

/* ---------- árbores da zona nova: beiras, soutos, a sombra das mesas e as ladeiras; co seu propio azar ---------- */
function ribasArbores(trees, k, libre) {
  azar({ norte: 2 }); const bb = NORTE_BB, pon = (x, z, s, sitio, h) => { const t = [x, z, s]; if (h !== undefined) t.push(h); t.norte = 2; t.sitio = sitio; trees.push(t); }, F = RIBAS.F, garda = [...RIBAS.mesas, ...RIBAS.grellas, RIBAS.fonte].map(q => F.pt(...q)), pk = RIBAS.W(RIBAS.parking);
  const lonxe = (x, z) => !G.noTrees.some(q => inPoly(x, z, q)) && riverDistRaw(x, z) > RIVER_HW + 2 && !garda.some(q => Math.hypot(q[0] - x, q[1] - z) < 3.2) && !inPoly(x, z, pk) && !inPoly(x, z, RIBAS.igrexa.zona);
  for (const s of [-1, 1]) for (let i = 0; i < RIVER.length - 1; i++) { const a = RIVER[i], b = RIVER[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L;
    for (let f = 0; f < L; f += 9) { const w = lerp(RIVER_W[i], RIVER_W[i + 1], f / L) + RR(3, 7), x = a[0] + tx * f - tz * s * w, z = a[1] + tz * f + tx * s * w, t = RR(0.85, 1.35); if (rioFora(x, z, true) || R() < 0.15 || BRIDGES.some(q => Math.hypot(x - q.x, z - q.z) < q.half + 4) || !libre(x, z) || !lonxe(x, z)) continue; pon(x, z, t, 'rio'); } }
  for (let u = 46; u < 140; u += 8.5) for (const v of [19, 28, 35]) { const [x, z] = F.pt(u + RR(-2.5, 2.5), v + RR(-2, 2)); if (libre(x, z) && lonxe(x, z) && inPoly(x, z, OSM.areas.find(a => a.n === 'Área recreativa de Ribasaltas').p)) pon(x, z, RR(1, 1.35), 'rio'); }
  for (let i = 0, q = 0; i < 6000 && q < 1100 * k; i++) { const x = RR(bb.x0, bb.x1), z = RR(bb.z0, -725); if (!enRibas(x, z) || isUrban(x, z) && R() < 0.8 || riverDistRaw(x, z) < RIVER_HW + 5 || !lonxe(x, z) || !libre(x, z)) continue; pon(x, z, RR(0.8, 1.45), 'campo'); q++; }
  for (let i = 0, q = 0; i < 4000 && q < 480 * k; i++) { const x = RR(bb.x0 - 260, bb.x1 + 260), z = RR(bb.z0 - 260, -1000), d = foraD(x, z); if (d < 12 || d > 250 || trainDist(x, z) < 20 || riverDistRaw(x, z) < RIVER_HW + 6) continue; pon(x, z, RR(1.1, 1.9), 'campo', terrainH(x, z)); q++; }
  vilaArbores(pon, k, (x, z) => libre(x, z) && lonxe(x, z));      // js/vilanova.js
}

/* ---------- a igrexa de San Pedro ---------- */
RIBAS.igrexa = { F: makeFrame(1329, -2741.4, 0.1), zona: [[1300, -2767], [1346, -2767], [1348, -2730], [1300, -2730]] };
function ribasIgrexa(B, scene) {
  const F = RIBAS.igrexa.F, L0 = 8.9, W = 4.6, H = 6.4, C = 2.6, r = 3.3, H2 = 5.2;
  rixido(B, scene, F, 0, 0, L => {
    const p = (sx, sy, sz, x, y, z) => L.stone.add(obraCaixa(sx, sy, sz, x, y, z, [2.4, 2.4])), ne = (g, c = '#15130f') => L.vcol.add(colorize(g, c));
    p(2 * L0, H + 1, 2 * W, 0, H / 2 - 0.5, 0); p(2 * L0 + 0.3, 0.35, 2 * W + 0.3, 0, 0.17, 0); p(C, H2 + 1, 2 * r + 0.3, L0 + C / 2, H2 / 2 - 0.5, 0);
    { const g = new THREE.CylinderGeometry(r, r, H2 + 1, 22, 1, true, 0, Math.PI), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 4.3, u.getY(i) * 2.6); g.translate(L0 + C, H2 / 2 - 0.5, 0); L.stone.add(g); const t = new THREE.ConeGeometry(r + 0.35, 1.9, 22, 1, true, 0, Math.PI); t.translate(L0 + C, H2 + 0.95, 0); L.slate.add(t); }
    // tellados de lousa a dúas augas e os testeiros
    const augas = (x0, x1, w, y, h, v = 0.35) => { const P = [], U = [], q = (a, b, c, d) => { for (const k of [a, b, c, a, c, d]) { P.push(...k); U.push(k[0] / 3, k[2] / 3); } }; for (const s of [1, -1]) { const e = [[x0, y - v * h / w, s * (w + v)], [x1, y - v * h / w, s * (w + v)], [x1, y + h, 0], [x0, y + h, 0]]; s > 0 ? q(...e) : q(...e.reverse()); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); L.slate.add(g); };
    const testeiro = (x, w, y, h, f) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape([[-w, 0], [w, 0], [0, h]].map(q => new THREE.Vector2(...q))), { depth: f, bevelEnabled: false }), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 2.4, u.getY(i) / 2.4); g.rotateY(Math.PI / 2); g.translate(x, y, 0); L.stone.add(g); };
    augas(-L0 - 0.1, L0 + 0.25, W, H, 2.5); augas(L0, L0 + C + 0.1, r + 0.15, H2, 1.9); testeiro(-L0, W, H, 2.5, 0.6); testeiro(L0 - 0.6, W, H, 2.5, 0.6);
    // espadana de dous ocos sobre a porta
    const X = -L0 + 0.35; p(0.7, 1.5, 3.3, X, H + 2.2, 0); for (const z of [-1.4, 0, 1.4]) p(0.7, 1.5, 0.5, X, H + 3.7, z); p(0.8, 0.45, 3.5, X, H + 4.65, 0); testeiro(X - 0.35, 1.65, H + 4.87, 0.8, 0.7); ne(obraCaixa(0.1, 0.7, 0.1, X, H + 5.95, 0), '#8d887c'); ne(obraCaixa(0.1, 0.1, 0.42, X, H + 6.05, 0), '#8d887c');
    for (const z of [-0.7, 0.7]) { const g = new THREE.CylinderGeometry(0.16, 0.34, 0.6, 12); g.translate(X, H + 3.75, z); ne(g, '#6e5f38'); }
    // porta ao oeste: tres arquivoltas de medio punto, cada unha un chanzo máis adentro
    const arco = (r0, r1, f, x, y) => { const s = new THREE.Shape(); s.moveTo(-r1, 0); s.lineTo(-r1, y); s.absarc(0, y, r1, Math.PI, 0, true); s.lineTo(r1, 0); s.lineTo(r0, 0); s.lineTo(r0, y); s.absarc(0, y, r0, 0, Math.PI, false); s.lineTo(-r0, 0); const g = new THREE.ExtrudeGeometry(s, { depth: f, bevelEnabled: false, curveSegments: 12 }), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 2.4, u.getY(i) / 2.4); g.rotateY(-Math.PI / 2); g.translate(x, 0, 0); L.stone.add(g); };
    arco(0.85, 1.15, 0.12, -L0, 2); arco(1.15, 1.45, 0.26, -L0, 2); arco(1.45, 1.75, 0.4, -L0, 2);
    { const s = new THREE.Shape(); s.moveTo(-0.86, 0); s.lineTo(-0.86, 2); s.absarc(0, 2, 0.86, Math.PI, 0, true); s.lineTo(0.86, 0); const g = new THREE.ShapeGeometry(s, 12); g.rotateY(-Math.PI / 2); g.translate(-L0 - 0.03, 0, 0); ne(g, '#4a2f1c'); ne(obraCaixa(0.03, 2.8, 0.04, -L0 - 0.05, 1.42, 0), '#2a1a10'); }
    // seteiras e canzorros
    const set = (x, y, z, ry) => { const g = obraCaixa(0.34, 1.35, 0.05, 0, 0, 0); g.rotateY(ry); g.translate(x, y, z); ne(g); const d = obraCaixa(0.62, 0.16, 0.1, 0, 0.78, 0); d.rotateY(ry); d.translate(x, y, z); ne(d, '#a9a294'); };
    for (const s of [-1, 1]) { for (const x of [-4.6, 0.4, 5.4]) set(x, 4, s * (W + 0.01), 0); for (let x = -8.3; x < 8.6; x += 1.18) p(0.24, 0.3, 0.34, x, H - 0.22, s * (W + 0.14)); }
    set(-L0 - 0.01, 5.4, 0, Math.PI / 2); for (const a of [0.55, Math.PI / 2, Math.PI - 0.55]) set(L0 + C + Math.sin(a) * (r + 0.01), 3.1, Math.cos(a) * (r + 0.01), a);
    p(6.4, 3.6, 4, 6.2, 1.3, W + 1.9); { const g = obraCaixa(6.8, 0.12, 4.5, 0, 0, 0, [3, 3]); g.rotateX(0.2); g.translate(6.2, 3.35, W + 2); L.slate.add(g); }      // sancristía
  });
  const [x, z] = F.pt(1.3, 0), [a, b] = F.pt(6.2, W + 1.9), [c, d] = F.pt(L0 + C, 0); addOBB(x, z, L0 + 1.3, W, F.rot, H + 1.6, 'igrexa', -2); addOBB(a, b, 3.2, 2, F.rot, 3.3, 'igrexa', -2); addCircCol(c, d, r, H2 + 1, 'igrexa', -2);
  G.namedZones.push({ n: 'Igrexa de San Pedro de Ribas Altas', p: RIBAS.igrexa.zona }); G.monumentZones.push(RIBAS.igrexa.zona.slice(0));
}
/* o cemiterio de arredor: filas de nichos, tres andares, coa súa cornixa. Sen nomes */
function ribasCemiterio(B) {
  const c = cnv(256, 256), x = c.getContext('2d'), h = mulberry32(77), ton = ['#8f9093', '#b9b6ae', '#6f7073', '#a59d90', '#55585c']; x.fillStyle = '#d9d5ca'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const u = i * 85 + 8, v = j * 85 + 9; x.fillStyle = ton[Math.floor(h() * 5)]; x.fillRect(u, v, 70, 66); x.strokeStyle = 'rgba(30,30,30,.5)'; x.strokeRect(u + 0.5, v + 0.5, 69, 65); x.fillStyle = 'rgba(245,240,225,.55)'; x.fillRect(u + 33, v + 10, 4, 22); x.fillRect(u + 27, v + 16, 16, 4); if (h() < 0.7) for (let k = 0; k < 7; k++) { x.fillStyle = ['#c8324a', '#e9c93a', '#f2efe6', '#4f7d3a'][k % 4]; x.beginPath(); x.arc(u + 12 + h() * 46, v + 52 + h() * 9, 4, 0, 7); x.fill(); } }
  const lote = new Batch(std({ map: toTex(c), roughness: 0.7 })), W = RD.W;
  RIBAS_DATOS.nichos.forEach((P, k) => { if (k === 3) return; const [cx, cz] = polyCentroid(P), Q = P.map(q => [q[0] - cx, q[1] - cz]), pon = obraPon(W); pon(lote, obraPlanta(Q, -0.6, 2.4, 2.4), cx, cz); pon(B.slate, obraPlanta(Q.map(([a, b]) => { const l = Math.hypot(a, b) || 1; return [a + a / l * 0.2, b + b / l * 0.2]; }), 2.4, 2.56, 3), cx, cz);
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > 0.3) addOBB((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L / 2, 0.15, -Math.atan2(b[1] - a[1], b[0] - a[0]), 2.5, 'nichos', -1); } });
  lote.build(G.scene);
}

/* ---------- a área recreativa ---------- */
function ribasArea(B, scene) {
  const F = RIBAS.F, pon = obraPon(F), caixa = obraCaixa, pz = [2, 2], col = (u, v, hx, hz, h, tag, ry = 0) => { const [x, z] = F.pt(u, v); addOBB(x, z, hx, hz, F.rot + ry, h, tag, 0); };
  const camiño = (P, w) => B.gravel.add(ribbon(RIBAS.W(P), w, { step: 2, vScale: 3, yOff: 0.07 }));
  camiño([[56, 46], [60, 34], [61, 19], [50, 17.5], [20, 18], [-8, 20], [-30, 22]], 1.9); camiño([[61, 19], [85, 18.6], [110, 18.4], [136, 17.5], [150, 21], [154, 30]], 1.9); { const P = RIBAS.parking; chanCosta({ pt: (x, z) => F.pt(x, z) }, P, B.gravel, 0.06, 4, 3); }
  // mesas de granito con dous bancos
  for (const [i, [u, v]] of RIBAS.mesas.entries()) { const ry = cenHash(i, 3, 9) * 0.9 - 0.45, p = (...a) => pon(B.stone, caixa(...a, pz), u, v, null, ry); p(2.1, 0.13, 0.85, 0, 0.76, 0); for (const s of [-0.68, 0.68]) p(0.22, 0.72, 0.6, s, 0.35, 0); for (const e of [-0.82, 0.82]) { p(2, 0.12, 0.36, 0, 0.45, e); for (const s of [-0.7, 0.7]) p(0.2, 0.4, 0.28, s, 0.2, e); } col(u, v, 1.05, 0.43, 0.83, 'mesa', ry); for (const e of [-0.82, 0.82]) { const [x, z] = F.pt(u + Math.sin(ry) * e, v + Math.cos(ry) * e); addOBB(x, z, 1, 0.18, F.rot + ry, 0.51, 'banco', 0); } }
  // grellas de pedra con cheminea
  for (const [u, v] of RIBAS.grellas) { const p = (...a) => pon(B.stone, caixa(...a, pz), u, v), q = (sx, sy, sz, x, y, z, c) => pon(B.vcol, caixa(sx, sy, sz, x, y, z), u, v, c); p(2.6, 0.85, 1, 0, 0.42, 0); p(2.6, 1.1, 0.22, 0, 1.35, 0.4); for (const s of [-1.19, 0, 1.19]) p(0.22, 0.9, 0.8, s, 1.25, -0.02); p(2.7, 0.16, 1.05, 0, 1.78, 0); p(0.75, 1.2, 0.6, 0, 2.4, 0.15); q(0.95, 0.04, 0.6, -0.6, 1.02, -0.08, '#2b2927'); q(0.95, 0.04, 0.6, 0.6, 1.02, -0.08, '#2b2927'); q(0.95, 0.5, 0.03, -0.6, 1.3, 0.27, '#171513'); q(0.95, 0.5, 0.03, 0.6, 1.3, 0.27, '#171513'); col(u, v, 1.35, 0.52, 2, 'grella'); }
  // fonte de granito coa súa pía
  { const [u, v] = RIBAS.fonte, p = (...a) => pon(B.stone, caixa(...a, pz), u, v); p(0.6, 1.5, 0.5, 0, 0.75, 0.35); p(0.72, 0.16, 0.62, 0, 1.56, 0.35); p(1.1, 0.42, 0.16, 0, 0.21, -0.62); for (const s of [-0.48, 0.48]) p(0.14, 0.42, 0.8, s, 0.21, -0.2); pon(B.vcol, caixa(0.84, 0.03, 0.7, 0, 0.33, -0.2), u, v, '#27424a'); pon(B.vcol, caixa(0.05, 0.05, 0.24, 0, 0.95, 0), u, v, '#8d7a3a'); col(u, v, 0.55, 0.65, 1.5, 'fonte'); }
  // papeleiras de madeira
  for (const [u, v] of [[68, 27.5], [96, 28], [124, 26], [57, 40]]) { const g = new THREE.CylinderGeometry(0.27, 0.24, 0.75, 9); g.translate(0, 0.47, 0); pon(B.vcol, g, u, v, '#6a4a2c'); pon(B.vcol, caixa(0.07, 1, 0.07, 0, 0.5, 0.28), u, v, '#4e3721'); col(u, v, 0.27, 0.27, 0.9, 'papeleira'); }
  // letreiro na entrada, das dúas caras
  { const u = 48, v = 47, ry = -0.44, t = textTex('ÁREA RECREATIVA DE RIBASALTAS', { w: 1024, h: 160, bg: '#5b3b20', fg: '#f4e6c4', size: 62, border: '#c9a86a', font: 'Georgia, serif' }), b = new Batch(std({ map: t, roughness: 0.8 })); for (const e of [0, Math.PI]) { const g = new THREE.PlaneGeometry(3.4, 0.53); g.translate(0, 1.75, 0.065); pon(b, g, u, v, null, ry + e); } for (const s of [-1.55, 1.55]) pon(B.vcol, caixa(0.16, 2.3, 0.16, s, 1.1, 0), u, v, '#5a3d22', ry); pon(B.vcol, caixa(3.5, 0.62, 0.1, 0, 1.75, 0), u, v, '#4a301a', ry); pon(B.vcol, caixa(3.8, 0.08, 0.5, 0, 2.3, 0), u, v, '#4a301a', ry); b.build(scene); col(u, v, 1.7, 0.1, 2.3, 'letreiro', ry); }
  // valado de paus entre o aparcadoiro e as mesas
  for (let i = 0; i < 13; i++) { const f = i / 13, u = lerp(43, 73, f), v = lerp(50.5, 36.5, f) - 0.8, ry = Math.atan2(14, 30); if (i > 3 && i < 7) continue; pon(B.vcol, caixa(0.13, 0.95, 0.13, -1.2, 0.45, 0), u + 1.2, v - 0.55, '#6b4c2c', ry); pon(B.vcol, caixa(2.5, 0.09, 0.09, 0, 0.85, 0), u + 1.2, v - 0.55, '#7a5833', ry); col(u + 1.2, v - 0.55, 1.25, 0.07, 0.9, 'valado', ry); }
  // porterías do campo
  const K = [[1081.2, -2933.7], [1109.1, -2965.2], [1091, -2981], [1063.1, -2949.5]], med = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], w = obraPon(RD.W);
  for (const [a, b] of [[med(K[0], K[3]), 1], [med(K[1], K[2]), -1]]) { const ry = Math.atan2(-31.5, 27.9) * -1, [x, z] = [a[0] + 27.9 / 42 * b * 1.2, a[1] - 31.5 / 42 * b * 1.2], q = (...g) => w(B.vcol, caixa(...g), x, z, '#eceee9', ry); for (const s of [-1.5, 1.5]) { q(0.1, 2, 0.1, 0, 1, s); const [e, f] = [x + Math.sin(ry) * s, z + Math.cos(ry) * s]; addCircCol(e, f, 0.09, 2, 'portaría', 0); } q(0.1, 0.1, 3.1, 0, 2.02, 0); }
  G.noTrees = (G.noTrees || []).concat([RIBAS.W(RIBAS.parking)]); for (const [u, v] of [[50, 50.5], [56, 47.6], [68, 42]]) { const [x, z] = F.pt(u, v); G.parking.push({ x, z, yaw: F.rot + Math.atan2(14, 30), norte: 0 }); }
}
/* a ponte do tren sobre o Cabe: taboleiro de formigón, varandas e dous piares */
function ribasPonteTren(B) {
  const a = [1339.8, -3249.1], b = [1337.5, -3176.4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), F = makeFrame(a[0], a[1], Math.atan2(b[0] - a[0], b[1] - a[1])), pon = (g, c) => { g.rotateY(F.rot); g.translate(a[0], 0, a[1]); (c ? B.vcol : B.concrete).add(c ? colorize(g, c) : g); };
  let s0 = 1e9, s1 = -1e9; for (let s = 0; s < L; s++) if (riverDistRaw(...F.pt(0, s)) < RIVER_HW + 2) { s0 = Math.min(s0, s); s1 = Math.max(s1, s); } s0 -= 4; s1 += 4; RIBAS.ponteTren = [F.pt(0, s0), F.pt(0, s1)];
  const n = Math.ceil((s1 - s0) / 3), w = (s1 - s0) / n; for (let i = 0; i < n; i++) { const s = s0 + (i + 0.5) * w; pon(obraCaixa(5.4, 0.55, w + 0.02, 0, -0.18, s, [3, 3])); for (const e of [-2.6, 2.6]) { pon(obraCaixa(0.06, 0.06, w + 0.02, e, 1.1, s), '#5f6a6c'); pon(obraCaixa(0.05, 0.05, w + 0.02, e, 0.65, s), '#5f6a6c'); pon(obraCaixa(0.07, 1.1, 0.07, e, 0.6, s), '#5f6a6c'); } }
  for (const f of [0.34, 0.66]) { const s = lerp(s0, s1, f); pon(obraCaixa(5, 5, 1, 0, -2.7, s, [3, 3])); const [x, z] = F.pt(0, s); addOBB(x, z, 2.5, 0.5, F.rot, -0.2, 'piar', -8); }
  const [x, z] = F.pt(0, (s0 + s1) / 2); addOBB(x, z, 2.7, (s1 - s0) / 2, F.rot, 0.12, 'ponte', -0.45);
}
function* buildRibas(B, scene) {
  const d = _rng; _rng = mulberry32(6120);
  ribasIgrexa(B, scene); yield 'igrexa de Ribas Altas'; ribasCemiterio(B); ribasArea(B, scene); ribasPonteTren(B); _rng = d; yield 'área recreativa'; vilaPrepara();   // js/vilanova.js
}
/* os montes do fondo: cara ao norte acompañan á cámara, para non chegar nunca a eles */
function ribasMontes(c) { const m = G.montes; if (!m) return; const t = sstep(-1000, -2000, c.z); m.position.x = lerp(150, c.x, t); m.position.z = lerp(-350, c.z, t); }
