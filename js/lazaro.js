'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Capela de San Lázaro, na Praza da Capela
   Segundo as fotos de Oscar: nave de cachote con tellado de tella, fronte en pinche con
   remates de bólas, espadana dunha campá con frontón, pórtico de tella sobre dúas columnas,
   porta en arco, bancos vermellos, adro alto con gradas e murete curvo do lado da estrada.
   A planta do mapa pisaba a calzada: a capela xira uns 18 graos para caber na praza.
   Marco: x da esquerda á dereita mirando a fachada; z cara a quen mira (ao oeste).
   ========================================================== */
const LAZARO = { capela: OSM.bldgs.find(b => b.n === 'Capela de San Lázaro'), y: 0.6, w: 4.9, nave: 9.8, porto: 3 };
{ const d = [-0.872, 0.489], n = [-d[1], d[0]], c = [-710, 1158], h = LAZARO.w / 2; LAZARO.a = [c[0] - n[0] * -h, c[1] - n[1] * -h]; LAZARO.b = [c[0] + n[0] * -h, c[1] + n[1] * -h]; if (LAZARO.a[1] > LAZARO.b[1]) [LAZARO.a, LAZARO.b] = [LAZARO.b, LAZARO.a]; }
if (LAZARO.capela) LAZARO.capela.modelo = 1;

function buildLazaro(B, scene) {
  const S = LAZARO; if (!S.capela) return; const vila = _rng; _rng = mulberry32(1604); const M = emblemaLotes(), A = Object.assign({}, B, M), F = obraCara(S.a, S.b), q = (x, z) => { const p = goypPunto(F, x, 0, z); return [p.x, p.z]; };
  const soar = [q(-1.4, 7), q(S.w + 5.6, 7), q(S.w + 3.2, -S.nave - 6), q(-0.8, -S.nave - 4)]; (G.ocosTarde = G.ocosTarde || []).push(soar); (G.semArbores = G.semArbores || []).push(soar); G.namedZones.push({ n: 'Capela de San Lázaro', p: soar });
  rixido(A, scene, EMBLEMA.W, ...q(S.w / 2, 0), (L, g) => { lazaroNave(L, g, F, q); lazaroEspadana(L, F); lazaroPortico(L, g, F, q); lazaroAdro(L, g, F, q); });
  const c = new THREE.Color(), pl = (t, x, z, s, sy, y, [h0, sa, li]) => { const [a, b] = q(x, z), h = cenHash(x, z, 4); c.setHSL(h0 + h * 0.03, sa, li + h * 0.05).convertSRGBToLinear(); arbore(t, a, terrainH(a, b) + y, b, s, h * 6, c.clone(), sy); };
  for (let i = 0; i < 7; i++) pl('mata', S.w + 1.35 + i * 0.62, 1.2, 0.62, 0.62, 0.55, [0.25, 0.55, 0.3]); for (const [x, z, s] of [[S.w + 2.2, 3.6, 1.15], [S.w + 3.7, 3.2, 1], [S.w + 1.4, 4.7, 0.7], [S.w + 3.2, 4.8, 0.8]]) pl('mata', x, z, s, s * 0.8, 0.35, [0.28, 0.28, 0.33]);
  { const [x, z] = q(S.w + 4.2, 1.9); lazaroPlatano(A, x, z); } { const [x, z] = q(1.2, -S.nave - 5.6); c.setHSL(0.31, 0.3, 0.22).convertSRGBToLinear(); arbore('pineiro', x, terrainH(x, z) - 0.2, z, 0.85, 1.2, c.clone(), 0.95); addCircCol(x, z, 0.3, 8, 'pino'); }
  for (const k in M) M[k].build(scene); _rng = vila;
}
/* nave de cachote coas esquinas de cantería e tellado a dúas augas */
function lazaroNave(L, g, F, q) {
  const S = LAZARO, w = S.w, y = S.y, z1 = -S.porto, z0 = z1 - S.nave, H = y + 3.3, C = H + 1.45, c = prCx(L, F);
  const cx = (l, sx, sy, sz, x, b, z, cor, t = 2.4) => F.pon(L[l], obraCaixa(sx, sy, sz, x, b, z, [t, t]), cor); cx('vello', w, H + 1, S.nave, w / 2, H / 2 - 0.5, (z0 + z1) / 2, '#aab2bd');
  { const s = new THREE.Shape([[0, H - 0.1], [w, H - 0.1], [w / 2, C]].map(p => new THREE.Vector2(...p))), e = new THREE.ExtrudeGeometry(s, { depth: S.nave - 0.6, bevelEnabled: false }); const u = e.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 2.4, u.getY(i) / 2.4); e.translate(0, 0, z0); F.pon(L.vello, e, '#aab2bd'); }
  for (const s of [-1, 1]) { const l = Math.hypot(w / 2 + 0.35, C - H + 0.2), t = boxGeo(l, 0.1, S.nave - 0.3, [1.5, 1.5]); t.rotateZ(-s * Math.atan2(C - H + 0.2, w / 2 + 0.35)); t.translate(w / 2 + s * (w / 4 + 0.17), (H + C) / 2 - 0.02, (z0 + z1) / 2 - 0.3); F.pon(L.tella, t, '#c9a08a'); } c('tella', 0.28, 0.14, S.nave - 0.3, w / 2, C + 0.07, (z0 + z1) / 2 - 0.3, '#b98f7a');
  for (const x of [0.02, w - 0.02]) for (const z of [z0 + 0.02, z1 - 0.02]) for (let i = 0; i < 9; i++) cx('pedra', i % 2 ? 0.6 : 0.36, 0.41, i % 2 ? 0.36 : 0.6, x + (x < 1 ? 1 : -1) * (i % 2 ? 0.26 : 0.14), 0.2 + i * 0.43, z + (z < -6 ? 1 : -1) * (i % 2 ? 0.14 : 0.26), ['#a89c84', '#b3a78f', '#9d917a'][i % 3], 2);
  c('vcol', 0.09, H, 0.09, w + 0.08, H / 2, z1 - 0.35, '#dedfdc'); c('vcol', 0.09, H, 0.09, -0.08, H / 2, z1 - 0.35, '#dedfdc');      // baixantes brancas
  { const K = obraCara(q(w, z1), q(w, z0)); K.pon(L.vcol, obraCaixa(0.75, 0.95, 0.08, 6.2, y + 2, 0), '#8f846d'); K.pon(L.vcol, obraCaixa(0.5, 0.7, 0.1, 6.2, y + 2, 0.02), '#20262a'); for (let i = 0; i < 4; i++) K.pon(L.vcol, obraCaixa(0.03, 0.7, 0.05, 6.02 + i * 0.12, y + 2, 0.08), '#14161a'); }
  const m = q(w / 2, (z0 + z1) / 2); addOBB(m[0], m[1], w / 2, S.nave / 2, F.ry, C + 4.7, 'tellado');
}
/* pinche da fachada con cornixa, bólas nos extremos e a espadana coa súa campá */
function lazaroEspadana(L, F) {
  const S = LAZARO, w = S.w, z = -S.porto, y = S.y + 3.3, e = 0.62, m = w / 2, pe = '#b3a78e', cl = '#c0b59c', c = prCx(L, F), ex = (pts, d, z0, lote, cor, furo) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); if (furo) s.holes.push(furo); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 }), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 2.2, u.getY(i) / 2.2); g.translate(0, 0, z0); F.pon(L[lote], g, cor); };
  ex([[0, y - 0.2], [w, y - 0.2], [w, y + 0.35], [m + 1.35, y + 1.75], [m - 1.35, y + 1.75], [0, y + 0.35]], e, z - e + 0.05, 'vello', '#b2b9c2');
  for (const s of [-1, 1]) { emblemaBarra(L.pedra, F, [m + s * (m + 0.1), y + 0.35, z - e / 2 + 0.05], [m + s * 1.3, y + 1.82, z - e / 2 + 0.05], 0.16, pe, e + 0.2); c('pedra', 0.6, 0.2, e + 0.25, m + s * (m - 0.12), y + 0.4, z - e / 2 + 0.05, pe); c('pedra', 0.36, 0.34, 0.4, m + s * (m - 0.12), y + 0.65, z - e / 2, cl); const b = new THREE.SphereGeometry(0.25, 10, 8); b.translate(m + s * (m - 0.12), y + 1.04, z - e / 2); F.pon(L.pedra, b, '#a79c86'); }
  const b0 = y + 1.82, a = 0.95, h = 2.1, f = new THREE.Path(); f.moveTo(m - 0.36, b0 + 0.35); f.lineTo(m + 0.36, b0 + 0.35); f.lineTo(m + 0.36, b0 + 1.3); f.absarc(m, b0 + 1.3, 0.36, 0, Math.PI, false); f.lineTo(m - 0.36, b0 + 0.35);
  c('pedra', 2.75, 0.17, e + 0.25, m, b0 + 0.02, z - e / 2 + 0.05, pe); ex([[m - a, b0], [m + a, b0], [m + a, b0 + h], [m - a, b0 + h]], e - 0.08, z - e + 0.08, 'pedra', cl, f);
  for (const s of [-1, 1]) for (const zz of [z + 0.05, z - e + 0.02]) { c('pedra', 0.3, h - 0.15, 0.08, m + s * 0.72, b0 + h / 2, zz, '#c9bea6'); c('pedra', 0.4, 0.12, 0.12, m + s * 0.72, b0 + 1.72, zz, pe); }
  c('pedra', 2.2, 0.14, e + 0.22, m, b0 + h + 0.05, z - e / 2 + 0.05, pe); ex([[m - 1.12, b0 + h + 0.12], [m + 1.12, b0 + h + 0.12], [m, b0 + h + 0.72]], e, z - e + 0.05, 'pedra', cl); for (const s of [-1, 1]) emblemaBarra(L.pedra, F, [m + s * 1.2, b0 + h + 0.15, z - e / 2 + 0.05], [m, b0 + h + 0.8, z - e / 2 + 0.05], 0.13, pe, e + 0.22);
  for (const [x, v, r] of [[m - 0.92, b0 + h + 0.42, 0.13], [m + 0.92, b0 + h + 0.42, 0.13], [m, b0 + h + 0.95, 0.15]]) { const p = new THREE.CylinderGeometry(0.05, 0.13, 0.25, 6); p.translate(x, v, z - e / 2); F.pon(L.pedra, p, pe); const q = new THREE.SphereGeometry(r, 8, 6); q.scale(1, 1.25, 1); q.translate(x, v + 0.2, z - e / 2); F.pon(L.pedra, q, '#a79c86'); }
  { const p = [[0, 0.5], [0.07, 0.49], [0.13, 0.42], [0.16, 0.2], [0.21, 0.06], [0.25, 0]].map(q => new THREE.Vector2(...q)), k = new THREE.LatheGeometry(p, 10); k.translate(m, b0 + 0.72, z - e / 2); F.pon(L.vcol, k.toNonIndexed(), '#4c4a35'); c('vcol', 0.78, 0.12, 0.1, m, b0 + 1.27, z - e / 2, '#4a3524'); const j = new THREE.TorusGeometry(0.2, 0.02, 4, 12); j.translate(m, b0 + 1.38, z - e / 2); F.pon(L.vcol, j, '#2a2a2a'); }
}
/* pórtico: porta en arco, faldrón de tella sobre dúas columnas toscanas e bancos vermellos */
function lazaroPortico(L, g, F, q) {
  const S = LAZARO, w = S.w, y = S.y, z = -S.porto, c = prCx(L, F), pe = '#b9ae96', m = w / 2;
  prPlano(g, F, goypPano(2.5, 3.05, Q => { Q.forma(Q.arco(0, 0, 2.5, 3.0, 1.25), '#8d8069'); for (let i = 0; i < 9; i++) { const a = Math.PI * i / 8; Q.x.strokeStyle = 'rgba(50,40,26,.5)'; Q.x.lineWidth = 2; Q.x.beginPath(); Q.x.moveTo(Q.X(1.25 + Math.cos(a) * 0.85), Q.Y(1.7 + Math.sin(a) * 0.85)); Q.x.lineTo(Q.X(1.25 + Math.cos(a) * 1.25), Q.Y(1.7 + Math.sin(a) * 1.25)); Q.x.stroke(); } for (const u of [0, 2.1]) Q.pedra(u, 0, 0.4, 1.7, 0.42, 0.4, [152, 138, 112]); Q.forma(Q.arco(0.4, 0, 1.7, 2.55, 0.85), '#4a3420'); for (let i = 0; i < 8; i++) Q.Q(0.44 + i * 0.21, 0, 0.015, 2.2, 'rgba(20,12,6,.55)'); Q.Q(1.235, 0, 0.03, 2.5, '#20150c'); for (const u of [0.95, 1.55]) Q.Q(u - 0.04, 1.35, 0.08, 0.08, '#17120c'); Q.Q(1.45, 1.75, 0.24, 0.34, '#e4e0d2'); }, 90), 2.5, 3.05, m, y + 1.52, z + 0.02);
  const yp = y + 3.55, yb = y + 2.55, zf = 0.35, x0 = -0.75, x1 = w + 0.75; { const p = (x, h, zz) => { const v = goypPunto(F, x, h, zz); return [v.x, v.y, v.z]; }, T = [[p(x0, yb, zf), p(x1, yb, zf), p(w + 0.05, yp, z + 0.03)], [p(x0, yb, zf), p(w + 0.05, yp, z + 0.03), p(-0.05, yp, z + 0.03)], [p(x1, yb, zf), p(x1, yb + 0.05, z + 0.1), p(w + 0.05, yp, z + 0.03)], [p(x0, yb + 0.05, z + 0.1), p(x0, yb, zf), p(-0.05, yp, z + 0.03)]]; emblemaTeito(L.tella, T, '#cda48c', 1.7); }
  c('vcol', x1 - x0 - 0.1, 0.08, zf - z - 0.1, m, yb - 0.06, (zf + z) / 2, '#4d3b2c'); for (let i = 0; i < 26; i++) { const t = new THREE.CylinderGeometry(0.1, 0.1, 0.3, 6, 1, false, 0, Math.PI); t.rotateX(Math.PI / 2); t.rotateZ(-Math.PI / 2 + Math.PI / 2); t.translate(x0 + 0.12 + i * (x1 - x0 - 0.24) / 25, yb + 0.02, zf); F.pon(L.vcol, t, ['#b4694a', '#a35d42', '#bd7654'][i % 3]); }
  c('vcol', x1 - x0 - 0.5, 0.2, 0.2, m, yb - 0.2, -0.05, '#5a4430'); for (const x of [0.32, w - 0.32]) { c('vcol', 0.16, 0.18, -z, x, yb - 0.2, z / 2, '#5a4430'); c('pedra', 0.62, 0.5, 0.62, x, y + 0.25, -0.05, '#a99e87'); c('pedra', 0.5, 0.12, 0.5, x, y + 0.56, -0.05, pe); const k = new THREE.CylinderGeometry(0.17, 0.21, yb - y - 0.95, 10); k.translate(x, y + 0.6 + (yb - y - 0.95) / 2, -0.05); F.pon(L.pedra, k, pe); c('pedra', 0.52, 0.1, 0.52, x, yb - 0.33, -0.05, pe); const [a, b] = q(x, -0.05); addCircCol(a, b, 0.32, yb + 5, 'columna'); }
  addTeito([q(x0, zf), q(x1, zf), q(x1, z), q(x0, z)], yb - 0.15, yp + 0.1, polyCentroid([S.a, S.b]));
  for (const x of [0.78, w - 0.78]) { for (let i = 0; i < 3; i++) c('vcol', 1.35, 0.045, 0.13, x, y + 0.47, z + 0.22 + i * 0.15, '#8c2f2c'); for (const h of [0.68, 0.84]) c('vcol', 1.35, 0.12, 0.04, x, y + h, z + 0.12, '#8c2f2c'); for (const s of [-0.6, 0.6]) c('vcol', 0.05, 0.9, 0.42, x + s, y + 0.44, z + 0.28, '#2d2f33'); }
}
/* adro alto de lousa con catro gradas, murete branco en curva do lado da estrada e outro curto do lado do xardín */
function lazaroAdro(L, g, F, q) {
  const S = LAZARO, w = S.w, y = S.y, z1 = 3.6, x0 = -0.75, x1 = w + 0.75, c = prCx(L, F), chan = (a, b, z0, zz, h) => { F.pon(L.pedra, obraCaixa(b - a, h + 0.6, zz - z0, (a + b) / 2, h / 2 - 0.3, (z0 + zz) / 2, [1.2, 1.2]), '#b9b6ad'); emblemaChan(F, a, b, z0, zz, h); };
  chan(x0, x1, -S.porto, z1, y); for (let k = 1; k < 4; k++) chan(x0 + 0.4, 3.3, z1 + (k - 1) * 0.38, z1 + k * 0.38, y * (4 - k) / 4);
  const mu = (P, h, e = 0.24) => { for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [d, f] = P[i], l = Math.hypot(d - a, f - b), t = obraCaixa(l + 0.06, h + 0.6, e, 0, h / 2 - 0.3, 0, [2, 2]); t.rotateY(-Math.atan2(f - b, d - a)); t.translate((a + d) / 2, 0, (b + f) / 2); F.pon(L.cal, t, '#c4c2ba'); const m = q((a + d) / 2, (b + f) / 2); addOBB(m[0], m[1], l / 2, e / 2, F.ry - Math.atan2(f - b, d - a), h + 1, 'murete', -1); } };
  mu([[-0.62, -S.porto - 6], [-0.85, -S.porto - 1], [-0.95, 1], [-0.75, 3.4], [-0.45, 5.0]], 1.25); mu([[3.42, 3.5], [3.42, 4.95]], 1.15, 0.26); mu([[3.42, 3.62], [x1, 3.62]], y + 0.45, 0.2); mu([[x1, 3.6], [x1, -S.porto]], y + 0.1, 0.2);
  mu([[x1, 5.6], [x1 + 4.4, 5.2]], 0.2, 0.16); mu([[3.6, 5.05], [x1, 5.6]], 0.2, 0.16);
}
function lazaroPlatano(A, x, z) { const M = { casca: EMBLEMA.casca || (EMBLEMA.casca = new Batch(std({ map: campoCasca(), vertexColors: true, roughness: 0.95 }))) }; campoPlatano(M, obraPon(EMBLEMA.W), x, z, 1); EMBLEMA.casca.build(G.scene); EMBLEMA.casca = null; addCircCol(x, z, 0.4, 5, 'plátano'); const c = new THREE.Color(); for (let i = 0; i < 6; i++) { const a = i * 1.05; c.setHSL(0.24, 0.5, 0.36).convertSRGBToLinear(); arbore('mata', x + Math.cos(a) * 1.5, terrainH(x, z) + 4.2 + (i % 2) * 0.5, z + Math.sin(a) * 1.5, 0.42, a, c.clone(), 0.42); } }
