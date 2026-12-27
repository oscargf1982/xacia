'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Prazoleta de Correos, ao final de Roberto Baamonde
   e da Rúa do Conde: pérgolas de cores, bancos corridos, a estatua de bronce
   sentada á mesa, Correos, o bloque rosa e a rotonda pequena de diante do parque.
   Segundo fotos; rótulos inventados e estatua sen o retrato de ninguén.
   Marco F: x cara ás casas dende a Rúa do Cardeal, z ao longo dela cara aos Escolapios.
   ========================================================== */
const CORREOS = {
  F: makeFrame(-194, 551, -0.564),
  // pérgolas: centro, lado, altura, xiro e cor
  pergolas: [[-2.1, -6.6, 3.3, 3.05, 0.16, '#c47a3c'], [-1.9, -1.3, 4, 2.9, -0.06, '#55824a'], [3.1, -3.4, 3.5, 2.85, 0.1, '#c0a0a8'], [2.3, 3.9, 3.2, 3.2, 0.3, '#41608f'], [6.4, 0.6, 3.6, 2.65, -0.12, '#8da3a4']],
  muro: [[-4.7, -9.6], [-5.2, -6.8], [-5.35, -4], [-5.4, -1.2], [-5.3, 1.6], [-5, 4.3], [-4.2, 6.8]], muroSur: [[1.6, 7.5], [4.4, 6.5], [7.2, 4.9]],
  chan: [[-6.8, -11.2], [-1.2, -13.6], [0, -10.3], [15, -0.7], [15, 0.6], [5.6, 7.7], [-3, 9.4], [-6.2, 9.4]],
  oficina: { P: [[-185.2, 568.4], [-163.4, 566.4], [-162, 579.7], [-184.1, 581.6]], H: 10.2, g: 3.7 },
  rosa: { P: [[-209.5, 570.2], [-193.6, 569.1], [-192.4, 577.6], [-212.6, 579.1]], H: 17, g: 5.7, n: 4 },
  rotonda: [-196.3, 531],
};
{ const f = P => { for (const b of OSM.bldgs) if (b.cat && !b.modelo) { let x = 0, z = 0; for (const q of b.p) { x += q[0] / b.p.length; z += q[1] / b.p.length; } if (inPoly(x, z, P)) b.modelo = 1; } }; f(CORREOS.oficina.P); f([[-210, 569], [-193, 568], [-192, 577.8], [-213, 579.3]]); }

function buildCorreos(B, scene) {
  const vila = _rng; _rng = mulberry32(2711); const C = CORREOS, F = C.F, W = { ox: 0, oz: 0, rot: 0, pt: (x, z) => [x, z], inv: (x, z) => [x, z] }, of = k => ({ polygonOffset: true, polygonOffsetFactor: k, polygonOffsetUnits: k });
  (G.semArbores = G.semArbores || []).push([...C.chan.map(p => F.pt(...p))]);
  const M = { cal: new Batch(std({ map: obraRecebo(), color: new THREE.Color(1.2, 1.19, 1.16), vertexColors: true, roughness: 0.95 })), fies: new Batch(sanpFiestras(), { cast: false }), pedra: new Batch(std({ map: prGranito(), vertexColors: true, roughness: 0.95 })), lanza: new Batch(std({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 })),
    ladrillo: new Batch(std({ map: TEX.cobble, normalMap: TEX.cobbleN, color: 0x93867a, roughness: 0.95, ...of(-4) }), { cast: false }), adoquin: new Batch(std({ map: TEX.cobble, normalMap: TEX.cobbleN, color: 0xb4b2ac, roughness: 0.95, ...of(-5) }), { cast: false }), herba: new Batch(std({ map: TEX.grass, color: 0xa9bf86, roughness: 1, ...of(-5) }), { cast: false }), lousa: new Batch(std({ map: MAT.sidewalk.map, normalMap: MAT.sidewalk.normalMap, color: MAT.sidewalk.color, roughness: 0.9, ...of(-4) }), { cast: false }), pinta: new Batch(std({ vertexColors: true, roughness: 0.9, ...of(-6) }), { cast: false }) };
  const A = Object.assign({}, B, M), en = (x, z, fn) => rixido(A, scene, F, x, z, fn);
  corrChan(M, F, W); for (const p of C.pergolas) en(p[0], p[1], L => corrPergola(L, F, ...p)); en(1.6, 1, L => corrEstatua(L, F)); corrMuros(en, F);
  rixido(A, scene, W, -174, 566, (L, g) => corrOficina(L, g)); rixido(A, scene, W, -201, 569, (L, g) => corrRosa(L, g)); corrRotonda(A, scene, M, W);
  for (const [x, z, ry] of [[-207.6, 536.5, -0.56], [-203.6, 520.2, -0.56]]) rixido(A, scene, { ...makeFrame(x, z, ry) }, 0, 0, L => { const c = (sx, sy, sz, a, b, d, col) => L.vcol.add(colorize(obraCaixa(sx, sy, sz, a, b, d), col)); c(0.17, 7.8, 0.17, 0, 4, 0, '#8b8a84'); c(1.9, 0.07, 0.09, 0.8, 7.7, 0, '#8b8a84'); c(0.8, 0.07, 0.3, 1.5, 7.64, 0, '#9a9992'); const l = new THREE.PlaneGeometry(0.7, 0.24); l.rotateX(Math.PI / 2); l.translate(1.5, 7.6, 0); L.white.add(l); pushLamp({ x: 1.5, y: 7.4, z: 0 }); addCircCol(0, 0, 0.18, 8, 'farola'); });
  for (const [x, z, s] of [[-189.2, 577, 1], [-187.6, 584, 1.1]]) arbore('bidueiro', x, terrainH(x, z), z, s * 1.25, x, new THREE.Color(0.5, 0.42, 0.08), s * 1.5);
  { const [x, z] = [-200.5, 566.6]; arbore('magnolio', x, terrainH(x, z) + 0.1, z, 0.55, 1, new THREE.Color(0.1, 0.2, 0.07), 0.55); addCircCol0(x, z, 0.16, 3, 'árbore'); }
  for (const k in M) M[k].build(scene); _rng = vila;
}
function corrChan(M, F, W) {
  const C = CORREOS; chanCosta(F, C.chan, M.ladrillo, 0.16, 1.5, 3, true);
  // franxa de herba entre o muro e o bordo da rúa, con lavandas
  const m = C.muro, P = [...m.map(([x, z]) => [x - 0.25, z]), [-6.4, 7.6], [-6.75, 3], [-6.8, -4], [-6.7, -9.9]]; chanCosta(F, P, M.herba, 0.19, 3, 2, true);
  const bordo = [[-4.9, -9.9], [-6.8, -9.9], [-6.85, -4], [-6.8, 3], [-6.45, 7.6], [-4.2, 7]]; for (let i = 1; i < bordo.length; i++) { const T = caneTramo(bordo[i - 1], bordo[i]), n = Math.ceil(T.l / 2.5); for (let k = 0; k < n; k++) { const [x, z] = T.at((k + 0.5) * T.l / n); obraPon(F)(M.pedra, obraCaixa(T.l / n + 0.03, 0.34, 0.15, 0, 0.09, 0, [2, 2]), x, z, '#d8d5cd', T.ry); } }
  // beirarrúa diante do bloque rosa e de Correos
  chanCosta(W, [[-211.5, 567.4], [-207, 566.3], [-193.5, 567.4], [-163, 565.4], [-163.2, 566.8], [-185.2, 568.6], [-193.6, 569.3], [-209.6, 570.4], [-213, 579], [-215, 578]], M.lousa, 0.158, 2.4, 3);
  const f = G._frame; G._frame = { ox: F.ox, oz: F.oz, rot: F.rot }; addSWRect(-6.8, -11, 0.5, 9.2, 0.16); addSWRect(0.5, -7.5, 7, 6.6, 0.16); addSWRect(7, -4, 14, 2.4, 0.16); G._frame = f;
}
/* pérgola cadrada: catro pés, marco e taboíñas inclinadas */
function corrPergola(L, F, x, z, l, h, ry, cor) {
  const T = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0.16, z), c = (sx, sy, sz, a, b, d, k = 1, rz = 0) => { const g = boxGeo(sx, sy, sz); if (rz) g.rotateZ(rz); g.translate(a, b, d); g.applyMatrix4(T); L.vcol.add(colorize(g, '#' + [1, 3, 5].map(i => clamp(parseInt(cor.slice(i, i + 2), 16) * k | 0, 0, 255).toString(16).padStart(2, '0')).join(''))); }, m = l / 2, at = (a, d) => F.pt(x + a * Math.cos(ry) + d * Math.sin(ry), z - a * Math.sin(ry) + d * Math.cos(ry));
  for (const a of [-1, 1]) for (const d of [-1, 1]) { c(0.19, h, 0.19, a * (m - 0.1), h / 2, d * (m - 0.1), 0.9 + cenHash(a + 2, d + 2, l * 10) * 0.2); c(0.23, 0.03, 0.23, a * (m - 0.1), 0.015, d * (m - 0.1), 0.35); addCircCol0(...at(a * (m - 0.1), d * (m - 0.1)), 0.14, h, 'pérgola'); }
  for (const s of [-1, 1]) { c(l + 0.06, 0.26, 0.12, 0, h, s * (m - 0.05)); c(0.12, 0.26, l - 0.1, s * (m - 0.05), h, 0, 0.92); }
  const n = Math.round(l / 0.27); for (let k = 1; k < n; k++) c(0.2, 0.035, l - 0.2, -m + k * l / n, h + 0.03, 0, 0.62 + cenHash(k, l * 10, 3) * 0.25, 0.6);
  addTeito([[-m, -m], [m, -m], [m, m], [-m, m]].map(([a, d]) => [x + a * Math.cos(ry) + d * Math.sin(ry), z - a * Math.sin(ry) + d * Math.cos(ry)]), h - 0.1, h + 0.3, F.pt(x, z));
}
/* bronce: figura sentada á mesa, cos brazos apoiados, e un tallo baleiro enfronte. A cara queda lisa a propósito */
function corrEstatua(L, F) {
  const X = 1.6, Z = 1, y0 = 0.16, br = ['#6d7468', '#5a6158', '#7b867a'], p = (g, k = 0) => { g.translate(X, y0, Z); L.vcol.add(colorize(g, br[k])); }, t = (a, b, r0, r1, k = 0, n = 9) => { const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), g = new THREE.CylinderGeometry(r1, r0, D.length(), n); g.translate(0, D.length() / 2, 0); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.clone().normalize()))); g.translate(A.x, A.y, A.z); p(g, k); }, e = (r, x, y, z, s = [1, 1, 1], k = 0) => { const g = new THREE.SphereGeometry(r, 14, 10); g.scale(...s); g.translate(x, y, z); p(g, k); };
  // mesa redonda cuberta cun pano que cae en pregas
  { const g = new THREE.CylinderGeometry(0.46, 0.5, 0.74, 36, 5, true), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)), b = (0.37 - q.getY(i)) / 0.74, f = 1 + b * 0.09 * Math.sin(a * 9) + b * 0.05 * Math.sin(a * 5 + 1); q.setX(i, q.getX(i) * f); q.setZ(i, q.getZ(i) * f); } g.computeVertexNormals(); g.translate(0, 0.37, 0); p(g, 2); const m = new THREE.CylinderGeometry(0.47, 0.46, 0.04, 28); m.translate(0, 0.75, 0); p(m, 2); }
  for (const [z, k] of [[1.02, 0], [-1.25, 1]]) { const g = boxGeo(0.44, 0.05, 0.4); g.translate(0, 0.45, z); p(g, 1); for (const a of [-1, 1]) for (const d of [-1, 1]) t([a * 0.2, 0, z + d * 0.18], [a * 0.18, 0.44, z + d * 0.16], 0.016, 0.016, 1, 6); for (const a of [-1, 1]) t([a * 0.19, 0.17, z - 0.17], [a * 0.19, 0.17, z + 0.17], 0.01, 0.01, 1, 5); }
  // corpo: pernas, chaqueta, brazos sobre a mesa e cabeza un pouco baixa
  for (const s of [-1, 1]) { t([s * 0.1, 0.53, 1], [s * 0.12, 0.52, 0.58], 0.095, 0.075); t([s * 0.12, 0.52, 0.58], [s * 0.13, 0.08, 0.62], 0.07, 0.055); e(0.075, s * 0.12, 0.52, 0.58); { const g = boxGeo(0.1, 0.08, 0.25); g.translate(s * 0.13, 0.04, 0.54); p(g, 1); } t([s * 0.21, 1.02, 0.95], [s * 0.27, 0.82, 0.68], 0.07, 0.06); e(0.062, s * 0.27, 0.82, 0.68); t([s * 0.27, 0.82, 0.68], [s * 0.1, 0.81, 0.36], 0.058, 0.04); e(0.05, s * 0.08, 0.81, 0.31, [1, 0.55, 1.4]); e(0.09, s * 0.2, 1.05, 0.95); }
  { const g = new THREE.CylinderGeometry(0.2, 0.23, 0.6, 16, 3); g.scale(1, 1, 0.68); g.rotateX(-0.12); g.translate(0, 0.79, 0.98); p(g); } e(0.21, 0, 1.06, 0.94, [1, 0.42, 0.66]); { const g = new THREE.CylinderGeometry(0.26, 0.29, 0.2, 16); g.scale(1, 1, 0.76); g.translate(0, 0.54, 1); p(g, 1); }
  t([0, 1.1, 0.93], [0, 1.24, 0.9], 0.062, 0.055); e(0.115, 0, 1.33, 0.88, [0.88, 1.16, 1]); e(0.118, 0, 1.36, 0.905, [0.92, 1.04, 0.96], 1); e(0.02, 0, 1.32, 0.765, [0.8, 1.4, 1]); { const g = boxGeo(0.24, 0.015, 0.17); g.rotateY(0.1); g.translate(0, 0.785, 0.2); p(g, 1); }
  addCircCol0(...F.pt(X, Z), 0.55, 1, 'estatua'); addCircCol0(...F.pt(X, Z + 1), 0.35, 1.7, 'estatua'); addCircCol0(...F.pt(X, Z - 1.25), 0.3, 0.6, 'estatua');
}
/* bancos corridos: bloques de granito con asento de madeira e caixóns de madeira nas xuntas */
function corrMuros(en, F) {
  const C = CORREOS; [C.muro, C.muroSur].forEach((P, q) => { for (let i = 1; i < P.length; i++) { const T = caneTramo(P[i - 1], P[i]), [x, z] = T.at(T.l / 2), [wx, wz] = F.pt(x, z); en(x, z, L => { const c = (lote, sx, sy, sz, u, y, w, cor) => { const g = obraCaixa(sx, sy, sz, u, y, w, lote === 'pedra' ? [2, 2] : undefined); g.rotateY(T.ry); g.translate(x, 0, z); L[lote].add(colorize(g, cor)); };
      for (const s of [-1, 1]) c('pedra', T.l / 2 - 0.14, 0.5, 0.42, s * T.l / 4, 0.36, 0, '#b9b9b7'); for (const w of [-0.16, 0, 0.16]) c('vcol', T.l - 0.03, 0.06, 0.15, 0, 0.64, w, ['#6d3d2b', '#7a4632', '#643826'][(w * 6 + 1) | 0]); });
    addOBB(wx, wz, T.l / 2, 0.24, F.rot + T.ry, 0.68, 'banco'); }
    if (!q) for (const i of [2, 4]) { const [x, z] = P[i]; en(x, z, L => { const c = (sx, sy, sz, a, b, d, cor) => L.vcol.add(colorize(obraCaixa(sx, sy, sz, x + a, b, z + d), cor)); for (let k = -2; k <= 2; k++) for (const s of [-1, 1]) { c(0.1, 0.72, 0.03, k * 0.115, 0.5, s * 0.28, '#6b382c'); c(0.03, 0.72, 0.1, s * 0.28, 0.5, k * 0.115, '#6b382c'); } c(0.5, 0.05, 0.5, 0, 0.7, 0, '#2c211c'); }); } });
  // lavandas na franxa de herba
  for (const [x, z] of [[-6, -9], [-5.9, -8.2], [-6.2, -5.4], [-6.1, -4.4], [-6.2, -2.6], [-6, 0.5], [-6.1, 1.3], [-6, 3.6], [-5.8, 4.6], [-5.6, 6.2], [-5.3, 7]]) en(x, z, L => { prMata(L, x, 0.18, z, 60, RR(0.45, 0.65), 0.024, ['#7d8a68', '#8f9a7c', '#6c7a58', '#84799a'], 0.7, 0.22); });
  // papeleira e dous sinais vistos de costas
  en(-3.4, -10.8, L => { const c = (g, cor) => { g.translate(-3.4, 0, -10.8); L.vcol.add(colorize(g, cor)); }; c(obraCaixa(0.07, 1.25, 0.07, 0.24, 0.75, 0), '#3f4447'); const g = new THREE.CylinderGeometry(0.21, 0.17, 0.72, 12); g.translate(0, 0.78, 0); c(g, '#3f4447'); addCircCol0(...F.pt(-3.4, -10.8), 0.25, 1.4, 'papeleira'); });
  for (const [x, z] of [[-6.1, -7], [-5.2, 7.8]]) en(x, z, L => { const p = new THREE.CylinderGeometry(0.035, 0.035, 2.7, 7); p.translate(x, 1.5, z); L.vcol.add(colorize(p, '#9b9f9f')); const t = new THREE.CylinderGeometry(0.42, 0.42, 0.03, 3); t.rotateX(Math.PI / 2); t.rotateZ(Math.PI / 3 * 0); t.rotateY(Math.PI); t.translate(x, 2.6, z - 0.05); L.vcol.add(colorize(t, '#8f9494')); addCircCol0(...F.pt(x, z), 0.08, 2.8, 'sinal'); });
}

/* ---------- edificios ---------- */
/* Correos: baixo de pedra coa franxa amarela, dous andares e tellado a catro augas */
function corrOficina(L, g) {
  const o = CORREOS.oficina, [a, b, c0, d] = o.P, cor = '#b3a594', pal = '#cfc6bb'; L.cal.add(colorize(obraPlanta(o.P, -1.5, o.g + 3), cor)); L.cal.add(colorize(obraPlanta(o.P, o.g + 3, o.H), pal));
  // obraCara pide os extremos de esquerda a dereita vistos desde fóra: a cara á rúa mira ao norte
  const N = obraCara(b, a), l = N.L, c = prCx(L, N); prFiestras(L, N, { H: o.g + 3.1, g: o.g, n: 1 }, [2, 5, 8, 11, 14, 17, 20].map((x, i) => [x, 1.7, i])); for (const x of [3.5, 6.5, 12.5, 15.5, 19]) N.pon(L.fies, obraCadro(0.7, 1.1, (x | 0) % 6, 6, x, o.H - 1.6, 0.04)); c('vcol', l, 0.12, 0.1, l / 2, o.g + 3, 0.02, '#a79d90');
  prPlano(g, N, sanpBaixo(l, o.g, (Q, T, V) => { Q(0, 0, l, o.g, '#a99b8a'); for (let k = 0; k < o.g; k += 0.6) Q(0, k, l, 0.02, 'rgba(60,52,44,.35)'); for (let k = 0; k < l; k += 1.2) Q(k, 0, 0.015, o.g, 'rgba(60,52,44,.25)'); for (const x of [1, 4.4, 7.8, 13.6]) { Q(x - 0.08, 0.95, 2.5, 1.7, '#dcdcd6'); V(x, 1.03, 2.34, 1.54); for (let k = 0.2; k < 2.3; k += 0.24) Q(x + k, 1.03, 0.03, 1.54, 'rgba(230,230,226,.8)'); } Q(11, 0, 1.9, 2.7, '#8f8d86');
    Q(l - 3.9, 0, 2.2, 2.85, '#e4e4df'); V(l - 3.8, 0.1, 2, 2.6, 'rgba(255,224,170,.8)'); for (let k = 0; k <= 8; k++) Q(l - 3.8 + k * 0.245, 0.1, 0.05, 2.6, '#e4e4df'); for (const y of [0.9, 1.7, 2.3]) Q(l - 3.8, y, 2, 0.05, '#e4e4df'); Q(0, 2.98, l, 0.62, '#d8ab22', 'rgba(216,171,34,.55)'); Q(l - 5.2, 2.98, 3.6, 0.62, '#274a80', 'rgba(60,100,170,.6)'); for (const x of [3, 9, 15]) T('CORREOS', x, 3.28, 0.4, '#27406c', 3); T('CORREOS', l - 3.4, 3.28, 0.42, '#f0d25a', 3, 'rgba(255,225,110,.9)'); }, 46), l, o.g, l / 2, o.g / 2, 0.05); c('vcol', l + 0.1, 0.08, 0.14, l / 2, 3.64, 0.06, '#c79c1e');
  { const O = obraCara(a, d); prFiestras(L, O, { H: o.g + 3.1, g: o.g, n: 1 }, [[3, 1.5, 1], [7, 1.5, 4], [10.5, 1.5, 2]]); for (const x of [4.2, 5.4]) O.pon(L.fies, obraCadro(0.7, 1.2, 3, 6, x, o.H - 1.6, 0.04)); }
  // tellado
  { const y = o.H, h = 3, v = 0.7, cx = (a[0] + b[0] + c0[0] + d[0]) / 4, cz = (a[1] + b[1] + c0[1] + d[1]) / 4, E = o.P.map(([x, z]) => { const k = Math.hypot(x - cx, z - cz); return [x + (x - cx) / k * v * 1.3, y, z + (z - cz) / k * v * 1.3]; }), m1 = [lerp((a[0] + d[0]) / 2, cx, 0.62), y + h, lerp((a[1] + d[1]) / 2, cz, 0.62)], m2 = [lerp((b[0] + c0[0]) / 2, cx, 0.62), y + h, lerp((b[1] + c0[1]) / 2, cz, 0.62)], pos = [], tri = (...T) => { for (const q of T) pos.push(...q); }; const [A, Bq, Cq, D] = E;
    tri(A, m1, Bq); tri(Bq, m1, m2); tri(Bq, m2, Cq); tri(Cq, m2, D); tri(D, m2, m1); tri(D, m1, A); const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); t.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); t.computeVertexNormals(); { const n = t.attributes.normal; let ab = 0; for (let i = 0; i < n.count; i++) ab += n.getY(i); if (ab < 0) { const q = t.attributes.position; for (let i = 0; i < q.count; i += 3) { const x = [q.getX(i + 1), q.getY(i + 1), q.getZ(i + 1)]; q.setXYZ(i + 1, q.getX(i + 2), q.getY(i + 2), q.getZ(i + 2)); q.setXYZ(i + 2, ...x); } t.computeVertexNormals(); } } L.vcol.add(colorize(t, '#5d5753')); L.vcol.add(colorize(obraPlanta(E.map(q => [q[0], q[2]]), y - 0.14, y + 0.02), '#8d857a')); }
  obraMuroCol({ pt: (x, z) => [x, z] }, b, a, 13.4, o.H + 4, 'tellado');
}
/* bloque rosa da esquina: dúas columnas de balcóns, dúas de fiestras, entreplanta e tendas */
function corrRosa(L, g) {
  const o = CORREOS.rosa, [a, b, c0, d] = o.P, cor = '#d6bbae', fh = (o.H - o.g) / o.n; L.cal.add(colorize(obraPlanta(o.P, -1.5, o.g), '#a89884')); L.cal.add(colorize(obraPlanta(o.P, o.g, o.H), cor));
  const N = obraCara(b, a), l = N.L, c = prCx(L, N);
  for (const [E, xs, bx] of [[N, [[6.7, 1.7, 0], [9.6, 1.7, 3]], [2.7, 13.2]], [obraCara(a, d), [[5.6, 1.5, 2]], [2.3]], [obraCara(c0, b), [[2.2, 1.4, 1], [6.4, 1.4, 4]], []]]) { const k = prCx(L, E); prFiestras(L, E, o, xs); for (let i = 0; i < o.n; i++) { const y = o.g + i * fh; k('vcol', E.L, 0.07, 0.03, E.L / 2, y + 0.06, 0.01, '#d8c0b0'); for (const x of bx) { const w = E.L < 11 ? 3.8 : 4.6; sanpBalcon(L, E, x, y + 0.1, w, 1.05, 0, '#b9ada0'); E.pon(L.fies, obraCadro(1.9, 1.45, (i * 2 + 1) % 6, 6, x - 0.75, y + 1.55, 0.05)); k('vcol', 1, 2.2, 0.05, x + 1.25, y + 1.25, 0.02, '#e2e0da'); E.pon(L.fies, obraCadro(0.8, 1.9, (i * 2) % 6, 6, x + 1.25, y + 1.25, 0.06)); } } }
  // aleiro e cuberta baixa
  { const cx = (a[0] + c0[0]) / 2, cz = (a[1] + c0[1]) / 2, E = o.P.map(([x, z]) => [x + (x - cx) * 0.09, z + (z - cz) * 0.13]); L.vcol.add(colorize(obraPlanta(E, o.H, o.H + 0.2), '#8c7f73')); L.vcol.add(colorize(obraPlanta(E.map(([x, z]) => [cx + (x - cx) * 0.86, cz + (z - cz) * 0.8]), o.H + 0.2, o.H + 0.75), '#6f5b50')); }
  const R2 = ROTULOS.prazaCorreos; prPlano(g, N, sanpBaixo(l, o.g, (Q, T, V) => { Q(0, 0, l, o.g, '#a59681'); for (let k = 0; k < o.g; k += 0.55) Q(0, k, l, 0.02, 'rgba(60,52,44,.35)'); for (let k = 0; k < l; k += 1.1) Q(k, 0, 0.015, o.g, 'rgba(60,52,44,.2)'); for (const x of [0.6, 4.2, 8.2, 12]) { Q(x - 0.06, 3.75, 3.2, 1.5, '#6f665b'); V(x, 3.82, 1.5, 1.36, 'rgba(255,224,170,.3)'); V(x + 1.58, 3.82, 1.5, 1.36, 'rgba(255,224,170,.3)'); }
    for (const [x, w, k, bg] of [[0.5, 4.6, 0, '#2d4f7c'], [6.6, 4.6, 1, '#6d4a2c'], [11.9, 3.6, 2, '#3f6b54']]) { V(x, 0.4, w * 0.62, 2.35); Q(x + w * 0.66, 0, w * 0.3, 2.75, '#d9d9d4'); V(x + w * 0.66 + 0.08, 0.1, w * 0.3 - 0.16, 2.55); Q(x, 2.85, w, 0.62, bg); T(R2[k], x + w / 2, 3.16, 0.36, '#f2ead8', w - 0.3, 'rgba(255,240,205,.8)'); } Q(5.4, 0, 1, 2.8, '#4a3a2e'); }, 56), l, o.g, l / 2, o.g / 2, 0.05); c('vcol', l + 0.1, 0.18, 0.2, l / 2, o.g, 0.03, '#b7a793');
  obraMuroCol({ pt: (x, z) => [x, z] }, b, a, 9, o.H + 4, 'tellado');
}

/* ---------- rotonda pequena: illa de granito con palmeira de abano e coroa de adoquín que se pode pisar ---------- */
function corrRotonda(A, scene, M, W) {
  const [cx, cz] = CORREOS.rotonda, r0 = 1.9, r1 = 4.2, N = 40, at = (r, a) => [cx + Math.cos(a) * r, cz + Math.sin(a) * r], pos = [], uv = [], v = (r, a, y) => { const [x, z] = at(r, a); pos.push(x, terrainH(x, z) + y, z); uv.push(a * 3.2 / 1.7 * 1, r / 1.7); };
  // coroa: os adoquíns seguen os círculos
  for (let j = 0; j < 3; j++) { const ra = lerp(r0 - 0.2, r1, j / 3), rb = lerp(r0 - 0.2, r1, (j + 1) / 3), ya = lerp(0.2, 0.095, j / 3), yb = lerp(0.2, 0.095, (j + 1) / 3); for (let i = 0; i < N; i++) { const a = i / N * 6.28319, b = (i + 1) / N * 6.28319; v(ra, a, ya); v(rb, b, yb); v(rb, a, yb); v(ra, a, ya); v(ra, b, ya); v(rb, b, yb); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); M.adoquin.add(g);
  rixido(A, scene, W, cx, cz, L => {
    for (let i = 0; i < 14; i++) { const a = (i + 0.5) / 14 * 6.28319, b = obraCaixa(0.24, 0.5, 2 * r0 * Math.tan(Math.PI / 14) + 0.01, 0, 0.22, 0, [2, 2]); b.rotateY(-a); const [x, z] = at(r0 - 0.12, a); b.translate(x, 0, z); L.pedra.add(colorize(b, '#cfccc4')); }
    { const d = new THREE.CylinderGeometry(r0 - 0.2, r0 - 0.2, 0.1, 20); d.translate(cx, 0.36, cz); L.pedra.add(colorize(d, '#a99a88')); } for (let i = 0; i < 90; i++) { const a = R() * 6.283, r = Math.sqrt(R()) * 1.6, [x, z] = at(r, a), s = new THREE.IcosahedronGeometry(RR(0.04, 0.09), 0); s.scale(1, 0.6, 1); s.translate(x, 0.43, z); L.pedra.add(colorize(s, ['#e2dccf', '#c9bda9', '#b5a590', '#eee9df'][i % 4])); }
    for (let i = 0; i < 7; i++) { const [x, z] = at(1.15, i * 0.9 + 0.3); prMata(L, x, 0.4, z, 60, 0.42, 0.035, ['#6e3a30', '#84493a', '#5c4632', '#7a5a3c'], 0.9, 0.26); }
    // palmeira: tronco curto e follas en abano
    const t = new THREE.CylinderGeometry(0.13, 0.18, 0.6, 9); t.translate(cx, 0.65, cz); L.vcol.add(colorize(t, '#5f4a34')); corrPalma(L, cx, 0.9, cz);
  });
  addCircCol0(cx, cz, r0, 0.5, 'rotonda'); addCircCol0(cx, cz, 0.35, 1.9, 'palmeira');
  // triángulo de ceda o paso e cuña branca na entrada do Cardeal
  const li = (a, b, w) => { const T = caneTramo(a, b), g = new THREE.PlaneGeometry(T.l, w, Math.max(1, Math.ceil(T.l / 1.5)), 1); g.rotateX(-Math.PI / 2); g.rotateY(T.ry); const [mx, mz] = T.at(T.l / 2); g.translate(mx, 0, mz); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, terrainH(p.getX(i), p.getZ(i)) + 0.09); M.pinta.add(colorize(g, '#d6d6d0')); }, E = caneTramo([-191.5, 514.5], [-181.9, 499]);
  { const q = (u, v) => E.at(u + 4.4, v), T = [q(1.2, -3.1), q(1.2, -1.3), q(4.6, -2.2)]; li(T[0], T[1], 0.2); li(T[1], T[2], 0.2); li(T[2], T[0], 0.2); for (let k = 0; k < 8; k++) li(q(1.5 + k * 0.45, -0.75 + k * 0.08), q(1.5 + k * 0.45, 0.75 - k * 0.09), 0.46); }
}
/* follas de palmito: pecíolo e dedos en abano */
function corrPalma(L, x, y, z) {
  const pos = [], nor = [], cor = [], K = ['#5d7d3a', '#6f8f44', '#4d6c30', '#84994e'].map(c => new THREE.Color(c)), U = new THREE.Vector3(0, 1, 0), V = (...a) => new THREE.Vector3(...a), tri = (a, b, c, k, f) => { for (const [q, s] of [[a, 0.6], [b, 0.9], [c, 1.1]]) { pos.push(q.x, q.y, q.z); nor.push(f.x * 0.4, 0.85, f.z * 0.4); cor.push(k.r * s, k.g * s, k.b * s); } };
  for (let i = 0; i < 26; i++) { const a = i * 2.4, e = lerp(1.25, -0.05, i / 25), d = V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), o = V(x, y, z), m = o.clone().addScaledVector(d, RR(0.55, 0.8)), s = d.clone().cross(U).normalize(), n = s.clone().cross(d).normalize(), k = K[i % 4], h = s.clone().multiplyScalar(0.012); tri(o.clone().sub(h), o.clone().add(h), m, k, d);
    for (let j = -7; j <= 7; j++) { const t = j * 0.2, u = d.clone().multiplyScalar(Math.cos(t)).addScaledVector(s, Math.sin(t)), w = s.clone().multiplyScalar(Math.cos(t)).addScaledVector(d, -Math.sin(t)).multiplyScalar(0.034), l = 0.8 * (1 - Math.abs(j) * 0.03), p = m.clone().addScaledVector(u, l * 0.55), f = m.clone().addScaledVector(u, l).addScaledVector(U, -0.1).addScaledVector(n, 0.03); tri(m, p.clone().sub(w), p.clone().add(w), k, d); tri(p.clone().sub(w), f, p.clone().add(w), k, d); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); L.lanza.add(g);
}
