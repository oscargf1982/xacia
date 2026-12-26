'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Estación de autobuses, na Rúa de San Pedro
   Nave de chapa crema con hastial gris e letras azuis, fronte de vidro escuro baixo a marquesiña,
   cuberta longa das dársenas ao fondo, patio de formigón e muro branco con reixa granate.
   Planta segundo OpenStreetMap; alzados, recreación propia a partir das fotos de Oscar. Autocares sen marca.
   Marco LM.estbus: fronte en z = 0 mirando a San Pedro; x corre de oeste a leste.
   ========================================================== */
const ESTBUS = {
  F: frameAt(0, 0, 351, -261.6, -Math.atan2(0.583, 0.813)), osm: OSM.bldgs.find(b => /Estación de Autobuses/.test(b.n || '')),
  w: 20.4, fondo: 25.4, y0: 3.15, y1: 4.7,
  // cuberta das dársenas; a punta de leste recortada para non invadir Carlos Casares
  darsenas: [[0.9, -30.4], [0.9, -25.2], [20.5, -25.4], [52.6, -24.2], [60, -16.4], [70.2, -32.2], [59.4, -43], [14.8, -43.7]],
  patio: [[-0.5, 0.95], [48.6, 2.4], [50.7, -1.3], [70.4, -31.8], [59.4, -43], [14.8, -43.7], [0.9, -30.4]],
  verxa: x => 0.98 + 0.0298 * x,
  cor: { crema: '#cdc6a6', granate: '#3a1e1d', branco: '#d8d6cd', pardo: '#2b211c', azul: '#3d62b4' },
};
if (ESTBUS.osm) ESTBUS.osm.modelo = 1;

/* chapa nervada crema, 2 × 2 m */
function estbusChapa() {
  const S = 256, c = cnv(S, S), x = c.getContext('2d'); x.fillStyle = '#e6e4de'; x.fillRect(0, 0, S, S); for (let k = 0; k < 8; k++) { const a = k * 32; x.fillStyle = 'rgba(40,38,28,.30)'; x.fillRect(a, 0, 3, S); x.fillStyle = 'rgba(40,38,28,.12)'; x.fillRect(a + 3, 0, 9, S); x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(a + 14, 0, 4, S); }
  for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(80,64,36,${R() * 0.08})`; x.fillRect(R() * S, R() * S, RR(2, 10), RR(30, 140)); } return toTex(c);
}
/* hastial de paneis grises con xuntas claras, ventilador e fiestra pequena */
function estbusHastial(w, h) {
  const k = 60, c = cnv(w * k, h * k), x = c.getContext('2d'), Q = (a, b, u, v, col) => { x.fillStyle = col; x.fillRect(a * k, (h - b - v) * k, u * k, v * k); }; const g = x.createLinearGradient(0, 0, 0, h * k); g.addColorStop(0, '#7c8183'); g.addColorStop(1, '#93989a'); x.fillStyle = g; x.fillRect(0, 0, w * k, h * k);
  for (let i = 0; i < 260; i++) Q(R() * w, R() * h, 0.03 + R() * 0.3, 0.2 + R() * 0.8, `rgba(${R() < 0.5 ? '50,54,56' : '200,206,206'},${R() * 0.06})`); const m = w / 2; for (let u = 1.35; u < m; u += 1.42) for (const s of [-1, 1]) { Q(m + s * u - 0.03, 0, 0.06, h, '#c3c2b4'); Q(m + s * u + 0.03, 0, 0.02, h, 'rgba(20,24,26,.4)'); } for (const s of [-1, 1]) Q(m + s * 0.62 - 0.04, 0, 0.08, h, '#cdcab6');
  x.fillStyle = '#17191a'; x.beginPath(); x.arc(m * k, (h - 2.35) * k, 0.42 * k, 0, 7); x.fill(); x.save(); x.translate(m * k, (h - 2.35) * k); for (let i = 0; i < 6; i++) { x.rotate(Math.PI / 3); x.fillStyle = '#a3432f'; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 0.37 * k, -0.26, 0.26); x.fill(); } x.fillStyle = '#3a1c16'; x.beginPath(); x.arc(0, 0, 0.09 * k, 0, 7); x.fill(); x.restore(); x.strokeStyle = '#a9a99f'; x.lineWidth = 3; x.beginPath(); x.arc(m * k, (h - 2.35) * k, 0.43 * k, 0, 7); x.stroke();
  Q(m - 0.5, 0.05, 1, 0.42, '#e2e2dc'); Q(m - 0.43, 0.1, 0.4, 0.32, '#4e5d66'); Q(m + 0.03, 0.1, 0.4, 0.32, '#4e5d66'); return toTex(c, false);
}
/* fronte de vidro con carpintería parda; `o.porta`: van aberto [x0, x1] */
function estbusVidro(w, h, o = {}) {
  const k = 64, c = cnv(w * k, h * k), x = c.getContext('2d'), e = cnv(w * k, h * k), y = e.getContext('2d'), Q = (a, b, u, v, col, luz = '#000') => { x.fillStyle = col; x.fillRect(a * k, (h - b - v) * k, u * k, v * k); y.fillStyle = luz; y.fillRect(a * k, (h - b - v) * k, u * k, v * k); }; Q(0, 0, w, h, '#2a201b');
  const n = Math.round(w / 1.75), p = w / n; for (let i = 0; i < n; i++) { const a = i * p + 0.05; for (const [b, v] of [[0.12, 1.95], [2.13, h - 2.2]]) { Q(a, b, p - 0.1, v, '#2f3a3f', 'rgba(255,226,176,.62)'); const g = x.createLinearGradient(a * k, 0, (a + p) * k, h * k); g.addColorStop(0, 'rgba(150,170,176,.10)'); g.addColorStop(0.45, 'rgba(180,196,200,.32)'); g.addColorStop(0.55, 'rgba(120,136,140,.06)'); g.addColorStop(1, 'rgba(10,14,16,.35)'); x.fillStyle = g; x.fillRect(a * k, (h - b - v) * k, (p - 0.1) * k, v * k); }
    if (i % 4 === 1) { Q(a + 0.3, 1.1, 0.42, 0.58, '#e6e4da', '#8a826c'); for (let j = 1; j < 6; j++) Q(a + 0.35, 1.1 + j * 0.09, 0.32, 0.02, 'rgba(50,50,50,.5)', '#4a4436'); } if (i % 3 === 2) { Q(a + 0.1, 0.35, p - 0.3, 0.42, '#5b3a2c', '#3a2418'); Q(a + 0.1, 0.78, p - 0.3, 0.5, '#6b4634', '#3f281b'); } }
  if (o.panel) { Q(0.5, 0.4, 1.5, 1.9, '#1f3f78', '#0a1830'); Q(0.6, 1.6, 1.3, 0.5, '#dfe6ee', '#6a7078'); for (let i = 0; i < 6; i++) Q(0.65, 0.5 + i * 0.16, 1.2, 0.07, 'rgba(225,232,240,.7)', '#3a4048'); }
  return nightMat(std({ map: toTex(c, false), emissiveMap: toTex(e, false), emissive: 0xffffff, emissiveIntensity: 0.04, roughness: 0.28, metalness: 0.1 }), 0.04, 0.4);
}

function buildEstacionBus(B, scene) {
  if (!ESTBUS.osm) return; const vila = _rng; _rng = mulberry32(7411);
  const F = LM.estbus = ESTBUS.F, of = k => ({ polygonOffset: true, polygonOffsetFactor: k, polygonOffsetUnits: k }), gris = concFormigon(0);
  const M = { cal: new Batch(std({ map: obraRecebo(), vertexColors: true, roughness: 0.95 })), chapaC: new Batch(std({ map: estbusChapa(), vertexColors: true, roughness: 0.6, side: THREE.DoubleSide })), chan: new Batch(std({ map: gris, color: 0xd0cbbf, roughness: 0.95, ...of(-4) }), { cast: false }), chapa: loteChapa(), vidro: loteVidro(), globo: new Batch(nightMat(std({ color: 0xe6e8e4, emissive: 0xfff0cc, emissiveIntensity: 0, roughness: 0.35 }), 0, 1.5), { cast: false }) };
  G.namedZones.push({ n: 'Estación de Autobuses de Monforte de Lemos', p: ESTBUS.patio.map(q => F.pt(...q)) });
  (G.semArbores = G.semArbores || []).push([[-2, 4], [50, 5.4], [53, -1], [71, -31], [60, -45], [14, -45], [-1, -30]].map(q => F.pt(...q)));
  chanCosta(F, ESTBUS.patio, M.chan, 0.06, 6, 3); chanCosta(F, [[30.6, 1.5], [43.4, 1.9], [43.4, 2.75], [30.6, 2.35]], M.chan, 0.055, 6, 3);
  rixido(Object.assign({}, B, M), scene, F, 10, -12, (L, g) => estbusNave(L, g)); rixido(Object.assign({}, B, M), scene, F, 40, -30, (L, g) => estbusCuberta(L, g));
  const pon = obraPon(F); estbusVerxa(B, M, F, pon); estbusPatio(B, M, F, pon);
  for (const k in M) M[k].build(scene); _rng = vila;
}

function estbusNave(L, scene) {
  const { w, fondo, y0, y1, cor: C } = ESTBUS, cx = (bat, sx, sy, sz, x, y, z, cor, t, rz = 0) => { const q = boxGeo(sx, sy, sz, t); xform(q, x, y, z, 0, 0, rz); L[bat].add(cor ? colorize(q, cor) : q); }, T2 = [2, 2];
  addTeito([[0, 0], [w, 0], [w, -fondo], [0, -fondo]], y0, y1 - 0.1, fpt(10, -12));
  // faldrón de chapa arredor, teito plano e falso teito escuro
  for (const [a, b] of [[[0, 0], [w, 0]], [[w, 0], [w, -fondo]], [[0, -fondo], [0, 0]]]) { const K = obraCara(a, b); K.pon(L.chapaC, obraCaixa(K.L, y1 - y0, 0.1, K.L / 2, (y0 + y1) / 2, -0.05, T2), C.crema); K.pon(L.vcol, obraCaixa(K.L + 0.1, 0.1, 0.18, K.L / 2, y1 + 0.02, -0.05), '#aba68c'); K.pon(L.vcol, obraCaixa(K.L + 0.04, 0.07, 0.16, K.L / 2, y0, -0.05), '#8d8973'); }
  cx('vcol', w - 0.2, 0.12, fondo - 0.1, w / 2, y1 - 0.2, -fondo / 2, '#8f8f88'); cx('vcol', w - 0.2, 0.1, fondo - 0.1, w / 2, y0 + 0.28, -fondo / 2, '#4d4a43');
  for (let z = -1.2; z > -fondo; z -= 3.4) cx('vcol', w - 0.3, 0.22, 0.14, w / 2, y0 + 0.13, z, '#5a3a34');
  // letras azuis en relevo
  { const c = cnv(1280, 128), x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 104px "Barlow Condensed", "Arial Narrow", Arial, sans-serif'; x.letterSpacing = '9px'; x.fillStyle = '#24407e'; x.fillText('ESTACIÓN DE AUTOBUSES', 645, 71, 1250); const s = toTex(c, false), d = cnv(1280, 128), y = d.getContext('2d'); y.textAlign = 'center'; y.textBaseline = 'middle'; y.font = x.font; y.letterSpacing = '9px'; y.fillStyle = '#6284c6'; y.fillText('ESTACIÓN DE AUTOBUSES', 640, 66, 1250);
    [[s, 0.03], [s, 0.07], [toTex(d, false), 0.12]].forEach(([map, z]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 1.14), std({ map, transparent: true, alphaTest: 0.4, roughness: 0.6 })); m.position.set(11.4, (y0 + y1) / 2 + 0.02, z); scene.add(m); }); }
  // nave alta: hastiais, luces altas aos lados e tellado de chapa a dúas augas
  const a = 2.7, b = 17.1, ym = 5.75, yc = 9.0, m = (a + b) / 2, z0 = -1.5, z1 = -fondo + 0.8;
  { const s = new THREE.Shape([[a, y1 - 0.3], [b, y1 - 0.3], [b, ym], [m, yc], [a, ym]].map(q => new THREE.Vector2(...q))); const h = yc - y1 + 0.3, map = estbusHastial(b - a, h); for (const [z, f] of [[z0, 1], [z1, -1]]) { const g = new THREE.ShapeGeometry(s), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) - a) / (b - a), (u.getY(i) - y1 + 0.3) / h); if (f < 0) { g.translate(-m, 0, 0); g.rotateY(Math.PI); g.translate(m, 0, 0); } g.translate(0, 0, z); const o = new THREE.Mesh(g, std({ map, roughness: 0.5, metalness: 0.1 })); o.castShadow = o.receiveShadow = true; scene.add(o); } }
  const lz = z0 - z1, zm = (z0 + z1) / 2, lt = Math.hypot(m - a + 0.4, yc - ym + 0.17), an = Math.atan2(yc - ym, m - a);
  for (const s of [-1, 1]) { const x = m + s * (m - a) / 2; { const g = boxGeo(lt, 0.1, lz + 0.7, T2), u = g.attributes.uv; for (let i = 8; i < 16; i++) { const q = u.getX(i); u.setXY(i, u.getY(i), q); } xform(g, x + s * 0.18, (ym + yc) / 2 + 0.0, zm, 0, 0, -s * an); L.chapaC.add(colorize(g, '#d5cfb0')); }
    cx('vcol', lt, 0.26, 0.1, x + s * 0.18, (ym + yc) / 2 + 0.02, z0 + 0.36, C.crema, 0, -s * an); cx('chapaC', 0.12, ym - y1 + 0.4, lz, m + s * (b - m), (ym + y1) / 2, zm, '#8f9698', T2); for (let z = z0 - 2.6; z > z1 + 1; z -= 4.2) { cx('vcol', 0.2, 0.62, 1.1, m + s * (b - m), 5.25, z, '#e6e6e0'); for (const d of [-0.25, 0.25]) cx('glass', 0.23, 0.46, 0.4, m + s * (b - m), 5.25, z + d); } }
  cx('vcol', 0.8, 0.28, lz + 0.8, m, yc + 0.14, zm, '#c5c0a4');
  // corpo de baixo: muros de vidro recuados, entrada fonda e portas
  const xa = 1.2, xb = 17.6, zf = -3.1, pa = 9.0, pb = 12.9, zp = -6.2, h = y0 + 0.25;
  const vidro = (A, D, o) => { const K = obraCara(A, D), g = new THREE.PlaneGeometry(K.L, h); g.translate(K.L / 2, h / 2, 0.02); g.applyMatrix4(K.M); const q = new THREE.Mesh(g, estbusVidro(K.L, h, o)); q.receiveShadow = true; scene.add(q); };
  L.vcol.add(colorize(obraPlanta([[xa, zf], [pa, zf], [pa, zp], [pb, zp], [pb, zf], [xb, zf], [xb, -fondo + 0.4], [xa, -fondo + 0.4]], -1, h), '#2b2420'));
  vidro([xa, zf], [pa, zf], { panel: 1 }); vidro([pb, zf], [xb, zf]); vidro([pa, zp], [pb, zp]); vidro([xb, zf], [xb, -fondo + 0.4]); vidro([xa, -fondo + 0.4], [xa, zf]); vidro([pa, zf], [pa, zp]); vidro([pb, zp], [pb, zf]);
  for (const x of [10.1, 10.95, 11.8]) cx('vcol', 0.08, 2.5, 0.1, x, 1.3, zp + 0.05, '#8d9396'); cx('vcol', 1.8, 0.1, 0.1, 10.95, 2.55, zp + 0.05, '#8d9396');
  // piso escuro, piares granates, focos e papeleiras
  cx('vcol', w - 0.2, 0.3, fondo - 0.2, w / 2, 0.0, -fondo / 2, '#4c4b48'); addSWRect(0.1, -fondo, w - 0.1, -0.1, 0.15); for (let x = 1; x < w; x += 1.25) cx('vcol', 0.03, 0.305, 3, x, 0.0, -1.6, '#6a6862');
  const piar = (x, z) => { cx('vcol', 0.17, y0 + 0.2, 0.17, x, y0 / 2, z, C.granate); addCircCol(x, z, 0.14, 4, 'piar'); }; for (const x of [0.4, 5, 9.0, 13.1, 16.8, 20]) piar(x, -0.45); for (let z = -4.5; z > -fondo; z -= 4.1) piar(20, z);
  for (const x of [3, 7, 15]) { const g = new THREE.SphereGeometry(0.16, 10, 8); g.translate(x, y0 - 0.12, -1.2); L.globo.add(g); } pushLamp({ x: 11, y: y0, z: -1.6 }); pushLamp({ x: 18.6, y: y0, z: -14 });
  // torre de celosía vermella ao lado da nave
  { const x = 1.2, z = -7, r = 0.36, yt = 11.2; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) cx('vcol', 0.07, yt - y1, 0.07, x + i * r, (yt + y1) / 2, z + j * r, '#7c2a24'); for (let y = y1 + 0.3, k = 0; y < yt; y += 0.72, k++) for (const [sx, sz, ox, oz, q] of [[2 * r, 0.05, 0, r, 0], [2 * r, 0.05, 0, -r, 0], [0.05, 2 * r, r, 0, 1], [0.05, 2 * r, -r, 0, 1]]) { cx('vcol', sx, 0.05, sz, x + ox, y, z + oz, '#7c2a24'); const g = boxGeo(q ? 0.04 : 1.0, 0.04, q ? 1.0 : 0.04); q ? g.rotateX(k % 2 ? 0.79 : -0.79) : g.rotateZ(k % 2 ? 0.79 : -0.79); g.translate(x + ox, y + 0.36, z + oz); L.vcol.add(colorize(g, '#7c2a24')); } const c = new THREE.ConeGeometry(0.55, 0.8, 4); c.rotateY(Math.PI / 4); c.translate(x, yt + 0.4, z); L.vcol.add(colorize(c, '#7c2a24')); }
  addBoxCol(xa, -fondo + 0.4, pa, zf, 13, 'tellado'); addBoxCol(pb, -fondo + 0.4, xb, zf, 13, 'tellado'); addBoxCol(pa, -fondo + 0.4, pb, zp, 13, 'tellado');
}

/* cuberta das dársenas: faldrón crema, canto claro, piares finos e muro ao fondo */
function estbusCuberta(L, scene) {
  const P = ESTBUS.darsenas, C = ESTBUS.cor, ya = 3.75, yb = 4.75, cx = (bat, sx, sy, sz, x, y, z, cor, t, ry = 0) => { const q = boxGeo(sx, sy, sz, t); xform(q, x, y, z, ry); L[bat].add(cor ? colorize(q, cor) : q); };
  addTeito(P, ya, yb - 0.1, fpt(40, -30));
  L.vcol.add(colorize(obraPlanta(P, yb - 0.25, yb - 0.1), '#b9bcb8')); L.vcol.add(colorize(obraPlanta(P, ya + 0.3, ya + 0.36), '#5d5f5c'));
  P.forEach((a, i) => { if (i === 1 || i === 0) return; const b = P[(i + 1) % P.length], K = obraCara(a, b), l = K.L; K.pon(L.chapaC, obraCaixa(l, yb - ya, 0.1, l / 2, (ya + yb) / 2, -0.05, [2, 2]), C.crema); K.pon(L.vcol, obraCaixa(l + 0.05, 0.09, 0.16, l / 2, ya, -0.05), '#8d8973');
    // franxa translúcida que asoma por riba, algo inclinada
    { const g = boxGeo(l, 0.05, 2.6, [2, 2]); g.rotateX(0.2); g.translate(l / 2, yb + 0.22, -1.35); K.pon(L.chapaC, g, '#dfe0da'); }
    if (i < 5) return;
    // muro do fondo: bloque pintado abaixo e chapa escura arriba
    K.pon(L.cal, obraCaixa(l, 2.6, 0.2, l / 2, 0.9, -0.3, [4, 4]), '#bdbbb1'); K.pon(L.chapaC, obraCaixa(l, 1.7, 0.08, l / 2, 3.0, -0.3, [2, 2]), '#5e6664'); obraMuroCol(ESTBUS.F, a, b, 0.5, 5, 'muro'); });
  // lombo central
  L.chapaC.add(colorize(obraCaixa(44, 0.1, 5, 38, yb + 0.5, -34, [2, 2]), '#cfd1cb'));
  const piar = (x, z) => { cx('vcol', 0.14, ya + 0.3, 0.14, x, ya / 2, z, '#4d3230'); addCircCol(x, z, 0.12, 4.4, 'piar'); }; for (const x of [21.2, 27.5, 34, 40.5, 47, 52]) { const z = -25 + (x - 20.5) * 0.037; piar(x, z); piar(x + 0.3, -35); } for (const [x, z] of [[56.4, -20.8], [59.8, -17], [64.4, -24], [69.4, -31.8], [60, -31], [8, -30], [15, -36]]) piar(x, z);
  for (let x = 22; x < 58; x += 6.2) cx('vcol', 0.14, 0.24, 17, x, ya + 0.2, -34, '#46423f'); for (const z of [-28, -34, -40]) cx('vcol', 34, 0.05, 0.16, 40, ya + 0.27, z, '#e9e6d6');
  // tabique de chapa cara ao leste e pequeno rótulo oficial
  cx('chapaC', 0.12, ya, 9, 56, ya / 2, -36, '#6b7472', [2, 2]); addBoxCol(55.9, -40.5, 56.1, -31.5, 5, 'tabique');
  { const c = cnv(512, 96), x = c.getContext('2d'); x.fillStyle = '#e9ecee'; x.fillRect(0, 0, 512, 96); x.fillStyle = '#5fa5da'; x.fillRect(10, 14, 56, 68); x.fillStyle = '#e9ecee'; x.fillRect(30, 26, 16, 44); x.fillStyle = '#2d4a7c'; x.textBaseline = 'middle'; x.font = '700 42px "Barlow Condensed", Arial, sans-serif'; x.fillText('ESTACIÓN DE AUTOBUSES', 82, 36, 415); x.font = '600 26px "Barlow Condensed", Arial, sans-serif'; x.fillText('MONFORTE DE LEMOS', 82, 73, 300); const m = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.86), std({ map: toTex(c, false), roughness: 0.5 })); m.position.set(29, 4.28, -25.0); m.rotation.y = -0.037; scene.add(m); }
  // bancos e números das dársenas
  for (let k = 0; k < 5; k++) { const x = 24 + k * 6.4; for (const d of [-0.8, 0.8]) { cx('vcol', 1.4, 0.07, 0.42, x + d, 0.5, -41.6, '#7a2f2a'); cx('vcol', 1.4, 0.4, 0.06, x + d, 0.85, -41.85, '#7a2f2a'); } cx('vcol', 0.1, 0.5, 0.36, x, 0.25, -41.6, '#3c3f40'); addBoxCol(x - 1.5, -41.9, x + 1.5, -41.3, 0.7, 'banco'); }
  for (const x of [26, 40, 54]) pushLamp({ x, y: ya, z: -30 });
}

/* muro baixo branco con piares de remate en punta e reixa granate de arcos */
function estbusVerxa(B, M, F, pon) {
  const C = ESTBUS.cor, v = ESTBUS.verxa, cx = (bat, sx, sy, sz, x, y, z, c, t, ry) => pon(bat, obraCaixa(sx, sy, sz, 0, y, 0, t), x, z, c, ry);
  const piar = (x, z, ry, h = 1.35, e = 0.38) => { cx(M.cal, e, h + 0.4, e, x, h / 2 - 0.2, z, C.branco, [4, 4], ry); cx(B.vcol, e + 0.08, 0.07, e + 0.08, x, h + 0.03, z, '#bcb9ae', 0, ry); const g = new THREE.ConeGeometry((e + 0.05) * 0.707, 0.17, 4); g.rotateY(Math.PI / 4); g.translate(0, h + 0.15, 0); pon(B.vcol, g, x, z, '#c9c6bb', ry); const [a, b] = F.pt(x, z); addOBB(a, b, e / 2, e / 2, F.rot + ry, h + 0.5, 'piar', terrainH(a, b) - 0.4); };
  const tramo = (a, b, reixa = 1) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]), n = Math.max(1, Math.round(l / 3.1)), s = l / n, P = f => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; for (let k = 0; k <= n; k++) piar(...P(k / n), ry);
    for (let k = 0; k < n; k++) { const [x, z] = P((k + 0.5) / n), m = s - 0.38; cx(M.cal, s, 0.85, 0.24, x, 0.02, z, C.branco, [4, 4], ry); if (!reixa) continue; for (const y of [0.62, 1.02]) cx(B.vcol, m, 0.035, 0.03, x, y, z, C.granate, 0, ry); const q = Math.round(m / 0.34), p = m / q; for (let j = 0; j < q; j++) { const u = -m / 2 + (j + 0.5) * p, w = p * 0.3, g = new THREE.TorusGeometry(w, 0.014, 4, 7, Math.PI); g.translate(u, 1.2, 0); pon(B.vcol, g, x, z, C.granate, ry); for (const e of [-1, 1]) { const h = boxGeo(0.026, 0.78, 0.026); h.translate(u + e * w, 0.82, 0); pon(B.vcol, h, x, z, C.granate, ry); } } }
    const [ax, az] = F.pt(...a), [bx, bz] = F.pt(...b); addOBB((ax + bx) / 2, (az + bz) / 2, l / 2, 0.13, -Math.atan2(bz - az, bx - ax), 1.6, 'muro', terrainH((ax + bx) / 2, (az + bz) / 2) - 0.4); };
  piar(-0.35, v(-0.35), 0, 1.7, 0.62); tramo([0.3, v(0.3)], [5.6, v(5.6)]); tramo([6.9, v(6.9)], [9, v(9)]); tramo([13.1, v(13.1)], [30.4, v(30.4)]); tramo([43.6, v(43.6)], [47.8, v(47.8)]); tramo([47.8, v(47.8)], [50.7, -1.2]); tramo([50.7, -1.2], [59.4, -14.2]); piar(59.9, -15, 0.98, 1.75, 0.66);
  // portiñas abertas da entrada
  for (const [x, s] of [[9.2, -1], [12.9, 1]]) { for (const y of [0.25, 1.1]) cx(B.vcol, 0.03, 0.04, 1.3, x, y, v(x) - 0.75, C.granate); for (let k = 0; k <= 8; k++) cx(B.vcol, 0.024, 0.9, 0.024, x, 0.66, v(x) - 0.12 - k * 0.158, C.granate); }
}

/* autocar branco sen marca: caixa redondeada, vidro escuro corrido e franxas de cor */
function estbusAutocar(B, M, F, pon, x, z, ry, cor, L = 11.8) {
  const W = 2.5, H = 3.3, y0 = 0.32, poe = (bat, g, c) => { g.rotateY(ry); pon(bat, g, x, z, c); }, cx = (bat, sx, sy, sz, a, y, c, col) => poe(bat, obraCaixa(sx, sy, sz, a, y, c), col);
  { const a = L / 2, s = new THREE.Shape([[-a, y0], [a - 0.1, y0], [a + 0.08, 1.2], [a - 0.05, 2], [a - 0.45, H - 0.12], [a - 0.75, H], [-a + 0.2, H], [-a, H - 0.25]].map(q => new THREE.Vector2(...q))); const g = new THREE.ExtrudeGeometry(s, { depth: W - 0.16, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }); g.translate(0, 0, -W / 2 + 0.08); g.rotateY(-Math.PI / 2); poe(M.chapa, g, '#d9dad6'); }
  for (const s of [-1, 1]) { cx(M.vidro, 0.03, 1.12, L - 1.1, s * (W / 2 + 0.005), 2.35, -0.05, '#10161b'); for (let k = -L / 2 + 1.6; k < L / 2 - 1.2; k += 1.55) cx(B.vcol, 0.04, 1.12, 0.05, s * (W / 2 + 0.008), 2.35, k, '#23282c'); cx(B.vcol, 0.03, 0.22, L - 0.6, s * (W / 2 + 0.006), 1.38, -0.1, cor[0]); cx(B.vcol, 0.03, 0.1, L - 0.6, s * (W / 2 + 0.006), 1.15, -0.1, cor[1]);
    for (const c of [L / 2 - 2.6, -L / 2 + 3.1]) { const g = new THREE.CylinderGeometry(0.5, 0.5, 0.3, 16); g.rotateZ(Math.PI / 2); g.translate(s * (W / 2 - 0.13), 0.5, c); poe(B.vcol, g, '#15171a'); const d = new THREE.CylinderGeometry(0.27, 0.27, 0.32, 12); d.rotateZ(Math.PI / 2); d.translate(s * (W / 2 - 0.12), 0.5, c); poe(B.vcol, d, '#8f9598'); } cx(B.vcol, 0.1, 0.5, 0.22, s * (W / 2 + 0.16), 2.45, L / 2 - 0.05, '#1a1d20'); cx(B.vcol, 0.36, 0.2, 0.06, s * 0.85, 0.85, L / 2 + 0.09, '#dfe6ea'); cx(B.vcol, 0.18, 0.5, 0.05, s * 1.08, 1.1, -L / 2 - 0.09, '#8a1b18'); }
  { const g = boxGeo(W - 0.3, 1.62, 0.04); g.rotateX(-0.17); g.translate(0, 2.22, L / 2 + 0.0); poe(M.vidro, g, '#10161b'); } cx(M.vidro, W - 0.5, 0.95, 0.04, 0, 2.4, -L / 2 - 0.08, '#10161b'); cx(B.vcol, W - 0.6, 0.2, 0.05, 0, 0.55, L / 2 + 0.07, '#33383b'); cx(B.vcol, W - 0.9, 0.24, 2.2, 0, H + 0.12, -0.6, '#c9cbc7');
  const [a, b] = F.pt(x, z); addOBB(a, b, W / 2, L / 2, F.rot + ry, H + 0.3, 'autocar', terrainH(a, b) - 0.4);
}

function estbusPatio(B, M, F, pon) {
  const C = ESTBUS.cor, cil = (r, h, x, z, c, n = 10) => { const g = new THREE.CylinderGeometry(r, r * 1.15, h, n); g.translate(0, h / 2, 0); pon(B.vcol, g, x, z, c); };
  estbusAutocar(B, M, F, pon, 26.6, -30.2, 0.02, ['#2b5a8a', '#d9a83a']); estbusAutocar(B, M, F, pon, 34.6, -30.6, 0.02, ['#a8433a', '#c9c4b4']); estbusAutocar(B, M, F, pon, 38.4, -31.2, 0.02, ['#c08a2c', '#3f6a4a'], 9.4);
  for (const [x, z, ry] of [[43.6, -28.4, 0.05], [50.2, -29.6, 0.4], [63.5, -27.5, 0.75]]) cocheFixo(B, M, F, pon, x, z, ry, 27, 0.05); cocheFixo(B, M, F, pon, 47, -34, 0.1, 3, 0.05);
  // farois de globo granates
  for (const [x, z] of [[22.6, 0.1], [29.4, -8], [45.2, 1.3], [57.6, -14.6], [40, -20.5]]) { cil(0.07, 4.4, x, z, '#5a2320'); const g = new THREE.SphereGeometry(0.33, 14, 10); g.scale(1, 0.85, 1); g.translate(0, 4.62, 0); pon(M.globo, g, x, z); const [a, b] = F.pt(x, z), y = terrainH(a, b); addCircCol0(a, b, 0.13, 4.6, 'farol', y - 0.3); G.lamps.push({ x: a, y: y + 4.5, z: b }); }
  // sinal de dirección prohibida na saída, boca de incendios e aparcabicis
  { const x = 43.1, z = ESTBUS.verxa(43) + 0.1; cil(0.035, 2.5, x, z, '#8f9594', 6); for (const [r, d, c] of [[0.32, 0.05, '#a8252a']]) { const g = new THREE.CylinderGeometry(r, r, 0.03, 20); g.rotateX(Math.PI / 2); g.translate(0, 2.3, d); pon(B.vcol, g, x, z, c); } pon(B.vcol, obraCaixa(0.46, 0.1, 0.02, 0, 2.3, 0.075), x, z, '#eceeec'); }
  { const x = 4.4, z = 0.35; cil(0.11, 0.75, x, z, '#a8241f'); cil(0.15, 0.12, x, z, '#a8241f'); const g = new THREE.SphereGeometry(0.13, 10, 8); g.translate(0, 0.78, 0); pon(B.vcol, g, x, z, '#a8241f'); pon(B.vcol, obraCaixa(0.42, 0.13, 0.13, 0, 0.55, 0), x, z, '#8f1d19'); }
  // herba ao pé das árbores podadas da beirarrúa
  const c = new THREE.Color(); for (const [x, alto, f] of [[4.6, 4.4, 0], [15.4, 4, 0], [26.4, 3.8, 0], [45.6, 5, 1]]) { const z = ESTBUS.verxa(x) + 1.55; escArbore(B, pon, x, z, alto, 0); const [a, b] = F.pt(x, z), y = terrainH(a, b); addCircCol0(a, b, 0.16, 3, 'arbore', y); for (let k = 0; k < 4; k++) arbore('mata', a + Math.cos(k * 1.6) * 0.3, y + 0.1, b + Math.sin(k * 1.6) * 0.3, 0.38, k, c.setHSL(0.26, 0.5, 0.28).convertSRGBToLinear(), 0.2); }
}
