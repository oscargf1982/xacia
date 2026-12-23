'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Igrexa de Santa María da Régoa (Santo Domingo), na Costa da Pena
   Nave caleada con recantos e cornixa de cantería, portada con fornela, espadana,
   corpo alto con lanterna, anexo baixo e adro de laxas entre piares de pedra.
   Planta segundo OpenStreetMap; alzados, recreación propia a partir das fotos de Oscar.
   Marco LM.regoa: fachada da nave en z = 0 mirando a z maiores; x corre de oeste a leste.
   ========================================================== */
const REGOA = {
  H: 9.8, Ha: 13.4, Hb: 5.4, x1: 20.2, x2: 33.9, fondo: -12.7,   // cornixa da nave, do corpo alto e do anexo
  adro: [[20.6, 118.6], [22.8, 115.4], [42.6, 112.8], [43.4, 118.6], [51.6, 117.4], [50.4, 122], [48.8, 130], [44.6, 131.6], [36.4, 133.8], [31, 133.6], [23.6, 132.2], [20.6, 127]],
  igrexa: OSM.bldgs.find(b => b.n === 'Igrexa de Santa María da Régoa'),
  // o relevo real está suavizado a 8 m e deixaba o adro en costa: nos nodos do adro vólvese a unha chaira case horizontal
  relevo(w, D) { const n = (x, z, y) => { w[Math.round((z - D.z0) / D.step) * D.nx + Math.round((x - D.x0) / D.step)] = y - terrainH(x, z); };
    for (const z of [100, 108, 116, 124, 132]) for (const x of [24, 32, 40, 48]) n(x, z, 18.2 + (x - 24) * 0.1 - Math.max(0, z - 116) * 0.03);
    n(16, 116, 17.2); n(16, 124, 16.9); n(16, 132, 16.3); },
};
if (REGOA.igrexa) REGOA.igrexa.modelo = 1;

/* lenzo encalado: cal con humidade, cantería nas esquinas, faixa e cornixa */
function regoaLenzo(w, h, o, extra) {
  return elevMat(alzadoIluminado(w, h, o.ppm || 30, (x, P, ex) => {
    const R_ = (u, y, a, b, c) => { x.fillStyle = c; x.fillRect(P.X(u), P.Y(y + b), P.S(a), P.S(b)); }, gra = [150, 132, 104];
    R_(0, 0, w, h, '#cbc6ba'); noiseFill(x, P.W, P.H, 0, 12); blotches(x, P.W, P.H, 50, 8, 60, '#ece8de', 0.05, 0.16); blotches(x, P.W, P.H, 26, 6, 40, '#6d675a', 0.03, 0.09);
    for (let i = 0; i < w * 1.6; i++) { const u = R() * w, l = RR(0.6, 3.4), g = x.createLinearGradient(0, P.Y(h - 0.5), 0, P.Y(h - 0.5 - l)); g.addColorStop(0, 'rgba(74,68,54,.24)'); g.addColorStop(1, 'rgba(74,68,54,0)'); x.fillStyle = g; x.fillRect(P.X(u), P.Y(h - 0.5), P.S(RR(0.08, 0.4)), P.S(l)); }
    { const g = x.createLinearGradient(0, P.Y(1.1), 0, P.Y(0)); g.addColorStop(0, 'rgba(86,80,62,0)'); g.addColorStop(1, 'rgba(86,80,62,.42)'); x.fillStyle = g; x.fillRect(0, P.Y(1.1), P.W, P.S(1.1)); }
    const T = { R_, gra, ex, P, x,
      canto(u, a = 0.62, y0 = 0, y1 = h) { ashlar(x, P, u, y0, a, y1 - y0, gra, 0.42); R_(u + (u > w / 2 ? -0.03 : a), y0, 0.03, y1 - y0, 'rgba(50,42,30,.35)'); },
      faixa(y, b = 0.2) { ashlar(x, P, 0, y, w, b, gra, b); R_(0, y - 0.06, w, 0.06, 'rgba(50,42,30,.4)'); },
      baixante(u, y0 = 0) { R_(u + 0.09, y0, 0.07, h - 0.4 - y0, 'rgba(40,36,30,.22)'); R_(u, y0, 0.1, h - 0.4 - y0, '#3b4038'); },
      van(u, y, a, b, reixa) { ashlar(x, P, u - a / 2 - 0.26, y - 0.26, a + 0.52, b + 0.52, gra, 0.42); R_(u - a / 2, y, a, b, '#20242a'); const g = x.createLinearGradient(0, P.Y(y + b), 0, P.Y(y)); g.addColorStop(0, 'rgba(20,20,22,.7)'); g.addColorStop(0.35, 'rgba(120,138,148,.35)'); g.addColorStop(1, 'rgba(60,70,78,.2)'); x.fillStyle = g; x.fillRect(P.X(u - a / 2), P.Y(y + b), P.S(a), P.S(b));
        if (ex) { ex.fillStyle = 'rgba(255,196,120,.5)'; ex.fillRect(P.X(u - a / 2), P.Y(y + b), P.S(a), P.S(b)); } for (let k = u - a / 2 + 0.12; k < u + a / 2; k += 0.17) R_(k, y, 0.035, b, reixa || '#4a4438'); for (let k = y + 0.25; k < y + b; k += 0.34) R_(u - a / 2, k, a, 0.035, reixa || '#4a4438'); R_(u - a / 2, y + b - 0.12, a, 0.12, 'rgba(0,0,0,.45)'); } };
    extra(T); ashlar(x, P, 0, h - 0.5, w, 0.5, [140, 122, 94], 0.25); R_(0, h - 0.56, w, 0.07, 'rgba(40,32,22,.5)');
  }, o.foco || [1.5, w / 2, w - 1.5]), 0.8);
}

function buildRegoa(B, scene) {
  if (!REGOA.igrexa) return; const vila = _rng; _rng = mulberry32(7123);
  LM.regoa = frameAt(0, 0, 23, 115.6, 0.1306); const M = LM.regoa, T = (x, z) => terrainH(x, z), { H, Ha, Hb, x1, x2, fondo } = REGOA, F0 = { pt: (x, z) => [x, z] };
  G.namedZones.push({ n: 'Igrexa de Santa María da Régoa', p: REGOA.igrexa.p }); G.namedZones.push({ n: 'Rúa da Costa da Pena', p: REGOA.adro });
  (G.semArbores = G.semArbores || []).push([[14, 96], [58, 92], [54, 134], [30, 137], [15, 134]]);
  const tex = toTex(centroPinceis().pedra), pe = new Batch(std({ map: tex, color: new THREE.Color(0.62, 0.53, 0.4), roughness: 0.95 })), cal = new Batch(std({ color: 0xb9b3a6, roughness: 0.95 })), chan = new Batch(std({ ...texLaxas(10, [4, -2, -12], 0.2), color: 0xaaa396, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }), { cast: false });
  const rocha = new Batch(std({ ...texLaxas(12, [10, 0, -18], 0.03), color: 0xd8cbb2, roughness: 1 })), B2 = Object.assign({}, B, { pe, cal, rocha });
  rixido(B2, scene, M, 9, 2, (L, g) => regoaIgrexa(L, g));
  chanCosta(F0, REGOA.adro, chan, 0.1, 3.2);

  // pretil, piares da entrada e verxa verde: cada anaco senta no seu sitio
  const pon = (b, sx, sy, sz, x, y, z, ry = 0, col) => { const g = boxGeo(sx, sy, sz, [4, 4]); xform(g, x, T(x, z) + y, z, ry); relRigid(g, x, z); b.add(col ? colorize(g, col) : g); };
  const tramo = (a, b, paso, fn) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / paso)), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let i = 0; i < n; i++) { const f = (i + 0.5) / n; fn(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, L / n, ry); } };
  const muro = (a, b, h, w) => tramo(a, b, 1.6, (x, z, l, ry) => { pon(pe, l + 0.1, h + 1.6, w, x, h / 2 - 0.8, z, ry); pon(pe, l + 0.12, 0.16, w + 0.12, x, h + 0.06, z, ry); addOBB(x, z, l / 2, w / 2, ry, h + 0.15, 'murete', T(x, z) - 1); });
  const verxa = (a, b) => { muro(a, b, 0.5, 0.45); tramo(a, b, 1.6, (x, z, l, ry) => { for (const y of [0.72, 1.28]) pon(B.vcol, l + 0.02, 0.05, 0.05, x, y, z, ry, '#5d8a62'); const n = Math.round(l / 0.16); for (let k = 0; k < n; k++) { const u = (k + 0.5) / n * l - l / 2; pon(B.vcol, 0.03, 0.72, 0.03, x + Math.cos(ry) * u, 0.95, z - Math.sin(ry) * u, ry, '#5d8a62'); } }); };
  const piar = (x, z, ry) => { for (const [w, h, y] of [[1.45, 0.75, 0.3], [1.2, 0.35, 0.85], [0.95, 2.3, 2.15], [1.12, 0.16, 3.36], [1.36, 0.18, 3.53], [1.0, 0.32, 3.78], [0.66, 0.22, 4.03]]) pon(pe, w, h, w, x, y, z, ry); for (const [dx, dz] of [[0, 0.49], [0, -0.49], [0.49, 0], [-0.49, 0]]) { const c = Math.cos(ry), s = Math.sin(ry); pon(pe, dx ? 0.05 : 0.5, 1.75, dx ? 0.5 : 0.05, x + dx * c + dz * s, 2.15, z - dx * s + dz * c, ry); } addOBB(x, z, 0.7, 0.7, ry, 4.1, 'piar', T(x, z) - 1); };
  muro([20.2, 121.6], [20.2, 127.2], 0.85, 0.5); muro([20.2, 127.2], [23.4, 132.6], 0.85, 0.5); muro([23.4, 132.6], [30.6, 134], 0.85, 0.5); verxa([30.6, 134], [35.4, 134.2]); piar(36.2, 134.2, 0.12); piar(44.9, 132, 0.12); verxa([45.7, 131.8], [48.6, 130.8]);

  // muro de rocha que sostén a Rúa de Santo Domingo, con pretil e maleza por riba
  { const L = [[51.6, 116.6], [50.9, 121], [49.9, 126], [48.9, 131], [48.4, 136], [48.9, 141]], S = [];
    for (let i = 1; i < L.length; i++) for (let k = 0; k < 4; k++) S.push([lerp(L[i - 1][0], L[i][0], k / 4), lerp(L[i - 1][1], L[i][1], k / 4)]); S.push(L[L.length - 1]);
    const alto = S.map(([x, z], i) => { const r = nearRoad(x, z, q => q.name === 'Rúa de Santo Domingo'), ex = r.px + (x - r.px) * 3.1 / (r.d || 1), ez = r.pz + (z - r.pz) * 3.1 / (r.d || 1), cae = 1 - 0.55 * sstep(S.length * 0.72, S.length - 1, i); return Math.max(2.9, T(ex, ez) + relW(ex, ez) - relW(x, z) - T(x, z)) * cae; });
    const F = 5, pos = [], uv = [], idx = []; let acc = 0; S.forEach(([x, z], i) => { if (i) acc += Math.hypot(x - S[i - 1][0], z - S[i - 1][1]); for (let j = 0; j <= F; j++) { const v = j / F, b = (cenHash(i, j, 71) - 0.35) * 0.5 * (j < F ? 1 : 0.3), y = -0.8 + (alto[i] + 0.8) * v; pos.push(x - b + v * 0.35, T(x, z) + y, z - b * 0.2); uv.push(acc / 6, y / 6); } if (i) for (let j = 0; j < F; j++) { const a = (i - 1) * (F + 1) + j, c = i * (F + 1) + j; idx.push(a, a + 1, c, c, a + 1, c + 1); } });
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals(); g.userData.noTess = true; rocha.add(g);
    const herba = ['#4a5f2c', '#566a34', '#5f6232', '#40582a', '#6a5a36'];
    for (let i = 1; i < S.length; i++) { const [ax, az] = S[i - 1], [bx, bz] = S[i], x = (ax + bx) / 2, z = (az + bz) / 2, l = Math.hypot(bx - ax, bz - az), ry = -Math.atan2(bz - az, bx - ax), h = (alto[i] + alto[i - 1]) / 2;
      pon(pe, l + 0.12, 0.85, 0.42, x + 0.45, h + 0.3, z, ry); pon(pe, l + 0.14, 0.14, 0.56, x + 0.45, h + 0.78, z, ry); pon(rocha, l + 0.1, h + 1.2, 0.5, x + 0.62, h / 2 - 0.6, z, ry); addOBB(x + 0.4, z, l / 2 + 0.05, 0.42, ry, h + 0.85, 'muro', T(x, z) - 1);
      for (let k = 0; k < 2; k++) { const q = new THREE.IcosahedronGeometry(0.1 + cenHash(i, k, 5) * 0.2, 1); q.scale(0.7, 0.8, 1.2); const v = cenHash(i, k, 6), qx = x - 0.05 + v * 0.3, qz = z + (cenHash(i, k, 8) - 0.5) * l; xform(q, qx, T(x, z) + h * v, qz, i + k); relRigid(q, qx, qz); B.vcol.add(colorize(q, herba[(i + k) % 5])); }
      if (i % 2) { const q = new THREE.IcosahedronGeometry(0.75 + cenHash(i, 9) * 0.5, 1); xform(q, x + 1.5, T(x, z) + h + 0.35, z, i); relRigid(q, x + 1.5, z); B.vcol.add(colorize(q, herba[i % 4])); }
      { const q = new THREE.IcosahedronGeometry(0.22 + cenHash(i, 12) * 0.24, 1); xform(q, x - 0.5, T(x, z) + 0.15, z, i); relRigid(q, x - 0.5, z); if (cenHash(i, 13) < 0.7) B.vcol.add(colorize(q, herba[(i + 1) % 4])); } } }

  // plátanos de sombra do adro (casca clara, copa ancha) e tronco podado diante da portada
  { const P = [[23.4, 125.4], [25.4, 130.6], [30.8, 131.8]], copa = [], h = (i, k) => cenHash(i, 311, k); for (let i = 0; i < 22; i++) { const f = i / 21, a = i * 2.4, r = 2.1 * Math.sin(Math.PI * (0.16 + f * 0.8)), g = new THREE.IcosahedronGeometry(0.95 + h(i, 1) * 0.4, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const q = 0.85 + Math.abs(Math.sin(p.getX(k) * 7 + p.getY(k) * 5 + p.getZ(k) * 6)) * 0.3; p.setXYZ(k, p.getX(k) * q, p.getY(k) * q, p.getZ(k) * q); } g.computeVertexNormals(); g.translate(Math.cos(a) * r * 0.85, 4.1 + f * 3.1, Math.sin(a) * r * 0.85); copa.push(g); }
    const m = new THREE.InstancedMesh(mergeGeos(copa), MAT.leaves, P.length), o = new THREE.Object3D(), c = new THREE.Color();
    P.forEach(([x, z], i) => { const y = T(x, z), t = new THREE.CylinderGeometry(0.17, 0.27, 4, 9), k = 0.95 + h(i, 7) * 0.2; xform(t, x, y + 1.9, z); B.vcol.add(colorize(t, '#a39c86')); o.position.set(x, y, z); o.rotation.y = i * 2; o.scale.setScalar(k); o.updateMatrix(); m.setMatrixAt(i, o.matrix); c.setHSL(0.25 + h(i, 8) * 0.03, 0.5, 0.2 + h(i, 9) * 0.05).convertSRGBToLinear(); m.setColorAt(i, c); addCircCol(x, z, 0.3, 6.5, 'platano', y - 1); }); m.castShadow = m.receiveShadow = true; scene.add(m); }
  { const [x, z] = M.pt(6.2, 5.2), y = T(x, z); for (const [a, b, c, d, rz] of [[0.3, 0.42, 2.7, 1.3, 0.06], [0.22, 0.29, 1.1, 2.9, -0.3], [0.17, 0.22, 0.9, 3.1, 0.7]]) { const t = new THREE.CylinderGeometry(a, b, c, 9); xform(t, x - Math.sin(rz) * 0.5, y + d, z, 0, 0, rz); B.vcol.add(colorize(t, '#857a66')); } for (let k = 0; k < 4; k++) { const q = new THREE.IcosahedronGeometry(0.24, 0); xform(q, x + Math.cos(k * 1.7) * 0.5, y + 3.1 + k * 0.14, z + Math.sin(k * 1.7) * 0.35, k); B.vcol.add(colorize(q, '#6d5f4c')); } addCircCol(x, z, 0.5, 3.4, 'platano', y - 1); }
  { const [x, z] = M.pt(12, 1.2), y = T(x, z); const t = new THREE.CylinderGeometry(0.09, 0.14, 2.8, 7); xform(t, x, y + 1.4, z); B.vcol.add(colorize(t, '#7d705c')); for (let i = 0; i < 12; i++) { const q = new THREE.IcosahedronGeometry(0.42 + cenHash(i, 401) * 0.25, 0); xform(q, x + (cenHash(i, 402) - 0.5) * 1.3, y + 2.3 + cenHash(i, 403) * 2.1, z + (cenHash(i, 404) - 0.3) * 0.8, i); B.vcol.add(colorize(q, ['#5f7f38', '#7a8c3e', '#4f7030'][i % 3])); } addCircCol(x, z, 0.25, 3, 'rubideira', y - 1); }
  // sebe ao pé do anexo, papeleira e coches aparcados
  for (let i = 0; i < 15; i++) { const u = x1 + 1.8 + i * 0.62, [x, z] = M.pt(u, 6.5 + cenHash(i, 421) * 0.4), q = new THREE.IcosahedronGeometry(0.34 + cenHash(i, 422) * 0.32, 1); if (x > 50.4) break; xform(q, x, T(x, z) + 0.35, z, i); B.vcol.add(colorize(q, ['#4e6f30', '#63823a', '#3f6228'][i % 3])); if (i % 4 === 1) { const f = new THREE.IcosahedronGeometry(0.09, 0); xform(f, x, T(x, z) + 0.85, z + 0.2); B.vcol.add(colorize(f, '#d9a0b4')); } }
  { const x = 33.6, z = 132.6, g = new THREE.CylinderGeometry(0.26, 0.2, 0.75, 10); xform(g, x, T(x, z) + 0.6, z); B.metalDark.add(g); addCircCol(x, z, 0.28, 1, 'papeleira', T(x, z) - 0.2); }
  for (const [u, v, a] of [[-1.2, 9.4, 1.5], [14.6, 3.4, 0.2], [24.5, 9.4, 1.62], [2.6, 3, 0.1]]) { const [x, z] = M.pt(u, v); G.parking.push({ x, z, yaw: M.rot + a }); }
  for (const b of [pe, cal, chan, rocha]) b.build(scene); _rng = vila;
}

function regoaIgrexa(B, scene) {
  const { H, Ha, Hb, x1, x2, fondo } = REGOA, w = x1, wa = x2 - x1, pon = (b, sx, sy, sz, x, y, z, ry = 0, rx = 0, rz = 0) => { const g = boxGeo(sx, sy, sz, [4, 4]); xform(g, x, y, z, ry, rx, rz); B[b].add(g); }, u0 = 8.7;
  // nave: portada barroca de cantería, dúas fiestras altas, faixa e baixantes
  const nave = regoaLenzo(w, H, { ppm: 42, foco: [2, u0, 15] }, ({ R_, gra, canto, faixa, baixante, van, P, x }) => {
    faixa(4.75); canto(0); van(5, 6, 1.15, 1.55); van(12.8, 6, 1.15, 1.55); baixante(6.1); baixante(11.6);
    ashlar(x, P, u0 - 2.6, 0, 5.2, 4.95, gra, 0.42); for (const s of [-1, 1]) for (const [d, a, c] of [[2.45, 0.1, '#6d5d45'], [1.75, 0.09, '#6d5d45'], [1.3, 0.08, '#5b4c38']]) R_(u0 + s * d - a / 2, 0.5, a, 3.7, c);
    R_(u0 - 1.12, 0, 2.24, 3.5, '#1f4a35'); for (const s of [0, 1]) for (let j = 0; j < 4; j++) { const a = u0 - 1.04 + s * 1.08; R_(a, 0.14 + j * 0.84, 0.98, 0.72, '#17392a'); R_(a + 0.06, 0.2 + j * 0.84, 0.86, 0.6, '#2a5e45'); R_(a + 0.06, 0.74 + j * 0.84, 0.86, 0.05, 'rgba(200,230,210,.25)'); } R_(u0 - 0.025, 0, 0.05, 3.5, '#0f2219');
    R_(12.3, 1.2, 1, 1.05, '#4a5a4c'); R_(12.37, 1.27, 0.86, 0.9, '#c9cbc4'); for (let k = 0; k < 3; k++) R_(12.45 + k * 0.27, 1.4, 0.2, 0.6, ['#a9b4b8', '#c2b48e', '#b5a5a0'][k]);
    ashlar(x, P, u0 - 1.1, 4.9, 2.2, 3.4, gra, 0.4); });
  const cego = (W, Hh, van) => regoaLenzo(W, Hh, { ppm: 22 }, t => { t.canto(0); t.canto(W - 0.62); van && van(t); });
  elevBox(scene, w, H, -fondo, { pz: nave, nx: cego(-fondo, H, t => { t.faixa(4.75); t.van(6.3, 5.8, 1.4, 1.9); t.van(3, 1.8, 0.8, 1); t.van(9.7, 1.8, 0.8, 1); }) }, w / 2, 0, fondo / 2, 0, B.cal ? std({ color: 0xb9b3a6, roughness: 0.95 }) : null);
  const branco = std({ color: 0xb9b3a6, roughness: 0.95 });
  elevBox(scene, wa, Ha, -fondo, { pz: regoaLenzo(wa, Ha, { ppm: 30 }, t => { t.canto(0); t.canto(wa - 0.7, 0.7); t.van(5.2, 7.6, 1.15, 1.9); t.van(8, 7.6, 1.15, 1.9); }), px: cego(-fondo, Ha, t => { t.van(4, 8, 1.2, 1.9); t.van(8.6, 8, 1.2, 1.9); }), nx: cego(-fondo, Ha) }, x1 + wa / 2, 0, fondo / 2, 0, branco);
  // anexo baixo adiantado, con porta lateral e fiestra enreixada en verde
  const ax = 11.9, az = 5.7;
  elevBox(scene, ax, Hb, az, { pz: regoaLenzo(ax, Hb, { ppm: 34 }, t => { t.canto(0, 0.3); t.van(5.2, 0.95, 0.85, 1.35, '#3f7a52'); t.R_(9.6, 0, 1.3, 2.5, '#2f5a40'); t.R_(9.7, 0.1, 1.1, 2.3, '#1f3d2c'); for (let k = 0; k < 8; k++) t.R_(9.72 + k * 0.14, 0.1, 0.03, 2.3, '#4a8a60'); }), nx: regoaLenzo(az, Hb, { ppm: 34 }, t => { t.van(1.6, 2.6, 0.8, 1.3, '#3f7a52'); t.R_(3.2, 0, 1.15, 2.4, '#8d7a5c'); t.R_(3.32, 0, 0.9, 2.28, '#2a5e45'); }), px: branco }, x1 + 0.1 + ax / 2, 0, az / 2, 0, branco);
  // zócolos ata o chan de abaixo
  pon('pe', w + 0.1, 8, -fondo + 0.1, w / 2, -4, fondo / 2); pon('pe', wa + 0.1, 8, -fondo + 0.1, x1 + wa / 2, -4, fondo / 2); pon('pe', ax + 0.1, 8, az + 0.1, x1 + 0.1 + ax / 2, -4, az / 2);
  // cornixas e tellados
  pon('pe', w + 0.5, 0.3, -fondo + 0.6, w / 2 - 0.1, H - 0.12, fondo / 2); pon('pe', wa + 0.6, 0.32, -fondo + 0.6, x1 + wa / 2, Ha - 0.12, fondo / 2); pon('pe', ax + 0.4, 0.2, az + 0.3, x1 + 0.1 + ax / 2, Hb - 0.08, az / 2 + 0.1);
  { const r = hipRoof(w + 3, -fondo, 2.7, 4, 0.55); xform(r, w / 2 + 1.5, H + 0.03, fondo / 2); B.tile.add(r); const q = hipRoof(wa, -fondo, 2.6, 4, 0.55); xform(q, x1 + wa / 2, Ha + 0.04, fondo / 2); B.tile.add(q);
    const P = [], U = [], a = x1 - 0.3, b = x1 + ax + 0.4, y0 = Hb + 0.02, y1 = Hb + 1.35, z1 = az + 0.45, tri = (...v) => { for (const [x, y, z, s, t] of v) { P.push(x, y, z); U.push(s / 4, t / 4); } }; tri([a, y0, z1, a, 0], [b, y0, z1, b, 0], [b, y1, 0, b, 6.3]); tri([a, y0, z1, a, 0], [b, y1, 0, b, 6.3], [a + 1.6, y1, 0, a + 1.6, 6.3]); tri([a, y0, 0, 0, 0], [a, y0, z1, 6, 0], [a + 1.6, y1, 0, 0, 2]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); B.tile.add(g); }
  // contraforte entre a nave e o corpo alto, pináculo da esquina
  pon('pe', 1.5, 9.1, 0.8, x1 - 0.2, 4.55, 0.35); pon('pe', 1.7, 0.2, 1, x1 - 0.2, 9.1, 0.4);
  pon('pe', 0.6, 0.6, 0.6, 0.35, H + 0.35, -0.35); { const c = new THREE.ConeGeometry(0.3, 1.5, 4); xform(c, 0.35, H + 1.4, -0.35, Math.PI / 4); B.pe.add(c); const b = new THREE.SphereGeometry(0.14, 8, 6); xform(b, 0.35, H + 2.2, -0.35); B.pe.add(b); }
  // portada en volume: columnas, entaboamento partido con volutas, fornela con imaxe e fornela alta
  const bola = (r, x, y, z) => { const g = new THREE.SphereGeometry(r, 9, 7); xform(g, x, y, z); B.pe.add(g); }, arco = (x, y, a, h, z) => { const s = new THREE.Shape(); s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, h); s.absarc(0, h, a, 0, Math.PI, false); s.lineTo(-a, 0); const g = new THREE.ShapeGeometry(s, 10); g.translate(x, y, z); return g; };
  for (const s of [-1, 1]) { pon('pe', 0.75, 0.75, 0.6, u0 + s * 1.72, 0.37, 0.3); for (const d of [1.5, 1.95]) { const c = new THREE.CylinderGeometry(0.15, 0.18, 2.9, 10); xform(c, u0 + s * d, 2.2, 0.34); B.pe.add(c); } pon('pe', 0.85, 0.25, 0.62, u0 + s * 1.72, 3.75, 0.3); const v = new THREE.TorusGeometry(1.25, 0.17, 6, 14, 1.15); xform(v, u0 + s * 1.35, 3.95, 0.3, 0, 0, s > 0 ? 0.35 : Math.PI - 1.5); B.pe.add(v); bola(0.24, u0 + s * 0.85, 5.1, 0.32); pon('pe', 0.32, 2.1, 0.34, u0 + s * 0.9, 6.15, 0.17); bola(0.15, u0 + s * 1.15, 7.75, 0.25); bola(0.17, u0 + s * 2.3, 4.45, 0.3); }
  pon('pe', 5.1, 0.3, 0.75, u0, 4.02, 0.37); pon('pe', 5.4, 0.12, 0.9, u0, 4.22, 0.45); pon('pe', 2.7, 0.28, 0.62, u0, 5.05, 0.3); pon('pe', 2.4, 0.24, 0.6, u0, 7.25, 0.3); pon('pe', 2.7, 0.12, 0.72, u0, 7.42, 0.36); pon('pe', 1.5, 1.5, 0.3, u0, 8.2, 0.15); { const c = new THREE.CylinderGeometry(0.75, 0.75, 0.3, 14, 1, false, 0, Math.PI); c.rotateX(-Math.PI / 2); c.rotateZ(Math.PI / 2); xform(c, u0, 8.92, 0.15); B.pe.add(c); }
  const sombra = g => B.vcol.add(colorize(g, '#3d3428')); sombra(arco(u0, 5.25, 0.46, 1.15, 0.05)); sombra(arco(u0, 7.6, 0.36, 0.85, 0.32));
  const imaxe = (x, y, z, k, c) => { const a = new THREE.CylinderGeometry(0.13 * k, 0.26 * k, 1.05 * k, 9), b = new THREE.SphereGeometry(0.13 * k, 8, 7); xform(a, x, y + 0.52 * k, z); xform(b, x, y + 1.16 * k, z); B.vcol.add(colorize(a, c)); B.vcol.add(colorize(b, c)); }; imaxe(u0, 5.27, 0.24, 1, '#cfc4a8'); imaxe(u0, 7.62, 0.45, 0.72, '#bdb193');
  pon('pe', 5.2, 0.22, 1, u0, 0.02, 0.7);
  // espadana dunha campá sobre o hastial de poñente, co costado de ladrillo
  { const cx = 3.3, cz = -4.2, y = H + 0.6, s = new THREE.Shape([[-1.25, -1], [1.25, -1], [1.25, 1.9], [-1.25, 1.9]].map(q => new THREE.Vector2(...q))), o = new THREE.Path(); s.curves; const S2 = new THREE.Shape(); S2.moveTo(-1.25, -1); S2.lineTo(1.25, -1); S2.lineTo(1.25, 1.7); S2.absarc(0, 1.7, 1.25, 0, Math.PI, false); S2.lineTo(-1.25, -1); o.moveTo(-0.55, 0.3); o.lineTo(-0.55, 1.6); o.absarc(0, 1.6, 0.55, Math.PI, 0, true); o.lineTo(0.55, 0.3); o.lineTo(-0.55, 0.3); S2.holes.push(o);
    const g = new THREE.ExtrudeGeometry(S2, { depth: 0.9, bevelEnabled: false, curveSegments: 10 }), t = g.attributes.uv; for (let i = 0; i < t.count; i++) t.setXY(i, t.getX(i) / 4, t.getY(i) / 4); g.translate(cx, y, cz - 0.45); B.pe.add(g); pon('pe', 2.9, 0.2, 1.2, cx, y + 1.75, cz); pon('pe', 2.8, 0.22, 1.15, cx, y - 0.05, cz); bola(0.2, cx, y + 3.1, cz);
    const l = boxGeo(1.6, 1.7, 2.2); xform(l, cx + 1.9, y + 0.1, cz - 0.4); B.vcol.add(colorize(l, '#9a6a58')); const c = new THREE.CylinderGeometry(0.16, 0.38, 0.6, 12); xform(c, cx, y + 1.25, cz); B.bronze.add(c); pon('metalDark', 0.06, 1, 0.06, cx, y + 3.6, cz); pon('metalDark', 0.5, 0.06, 0.06, cx, y + 3.75, cz); addBoxCol(cx - 1.25, cz - 0.5, cx + 1.25, cz + 0.5, y + 2.6 + 5, 'igrexa', -5); }
  // lanterna oitavada do cruceiro, con pináculos e agulla
  { const cx = x1 + wa / 2, cz = fondo / 2, y = Ha + 2, oit = (a, b, h, v, k = 'pe') => { const g = new THREE.CylinderGeometry(a, b, h, 8); g.rotateY(Math.PI / 8); xform(g, cx, y + v, cz); B[k].add(g); }; oit(1.55, 1.65, 2.6, 0.5); oit(1.8, 1.7, 0.25, 1.9); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, g = boxGeo(0.7, 1.4, 0.12); xform(g, cx + Math.sin(a) * 1.47, y + 0.95, cz + Math.cos(a) * 1.47, a); B.glass.add(g); const b = a + Math.PI / 8; bola(0.17, cx + Math.sin(b) * 1.65, y + 2.5, cz + Math.cos(b) * 1.65); pon('pe', 0.2, 0.4, 0.2, cx + Math.sin(b) * 1.65, y + 2.2, cz + Math.cos(b) * 1.65); }
    const d = new THREE.SphereGeometry(1.45, 16, 8, 0, 6.2832, 0, Math.PI / 2); d.scale(1, 0.8, 1); xform(d, cx, y + 2, cz); B.pe.add(d); oit(0.32, 0.45, 0.8, 3.4); oit(0.08, 0.4, 0.9, 4.2); bola(0.16, cx, y + 4.75, cz); pon('metalDark', 0.07, 1.5, 0.07, cx, y + 5.5, cz); pon('metalDark', 0.7, 0.07, 0.07, cx, y + 5.8, cz); addBoxCol(cx - 1.5, cz - 1.5, cx + 1.5, cz + 1.5, y + 3 + 5, 'igrexa', -5); }
  addBoxCol(0, fondo, x1, 0, H + 4 + 1, 'igrexa', -5); addBoxCol(x1, fondo, x2, 0, Ha + 4 + 1, 'igrexa', -5); addBoxCol(x1 + 0.1, 0, x1 + 0.1 + ax, az, Hb + 5.6, 'igrexa', -5);
}
