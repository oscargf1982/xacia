'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · antigo Liceo, no Paseo do Malecón
   Sobre a planta do Catastro e segundo tres fotos de Oscar: pórtico de dous arcos coa
   escaleira por dentro, galería branca voada e, ao norte, o corpo baixo coa terraza.
   O pórtico é un triángulo: fondo do lado da escaleira e estreito cara ao sur.
   Marco LICEO.F: x ao longo da fachada (de norte a sur), z cara ao río. Traseiras supostas.
   ========================================================== */
const LICEO = {
  a: [-100.6, 105.3], b: [-101, 115.6], ia: [-97.6, 106.1], ib: [-99.7, 115.25], na: [-100.5, 100.7],
  casa: [[-99.7, 115.25], [-97.6, 106.1], [-96.5, 101.8], [-94.4, 102.4], [-74.3, 111.4], [-78.4, 122.3], [-101, 115.6]],
  baixo: [[-100.5, 100.7], [-96.5, 101.8], [-97.6, 106.1], [-100.6, 105.3]],
  pt: 2.3, cap: 4.4, y1: 7.35, H: 11.9,       // piso do pórtico, capiteis, arranque da galería e beirado
};
LICEO.F = (() => { const [a, b] = [LICEO.a, LICEO.b]; return makeFrame(a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0])); })();
{ const P = [[-101.2, 100.6], [-96.4, 101.6], [-94.4, 102.2], [-74, 111.3], [-78.2, 122.6], [-101.3, 115.9]]; for (const b of OSM.bldgs) if (b.cat && !b.modelo) { let x = 0, z = 0; for (const q of b.p) { x += q[0] / b.p.length; z += q[1] / b.p.length; } if (inPoly(x, z, P)) b.modelo = 1; } }

function buildLiceo(B, scene) {
  const vila = _rng; _rng = mulberry32(1909); const C = LICEO, W = { ox: 0, oz: 0, rot: 0, pt: (x, z) => [x, z], inv: (x, z) => [x, z] };
  const M = { cal: new Batch(std({ map: obraRecebo(), color: new THREE.Color(1.15, 1.13, 1.1), vertexColors: true, roughness: 0.95 })), fies: new Batch(sanpFiestras(), { cast: false }), pedra: new Batch(std({ map: prGranito(), vertexColors: true, roughness: 0.95 })), tella: new Batch(std({ map: TEX.tile, normalMap: TEX.tileN, vertexColors: true, roughness: 0.9 })) }, A = Object.assign({}, B, M);
  rixido(A, scene, W, -98, 109, (L, g) => { liceoCorpo(L, g); liceoPortico(L, g); liceoGaleria(L, g); liceoBaixo(L, g); });
  // colisións: a casa por detrás do pórtico, o corpo do norte, as columnas; o andar de riba, que voa sobre o pórtico, vai como teito
  const mu = (a, b, f, h, base) => obraMuroCol(W, a, b, f, h, 'tellado', base); mu(C.ia, C.ib, 17, C.H + 3); mu(C.na, C.a, 3.6, 7.9); mu([-97.2, 104], [-79, 112], 9, C.H + 3);
  const f = G._frame; G._frame = { ox: C.F.ox, oz: C.F.oz, rot: C.F.rot }; for (let i = 0; i < 13; i++) addSWRect(5.95 - (i + 1) * 0.3, -1.95, 5.95 - i * 0.3, -0.75, (i + 1) * C.pt / 13); addSWRect(0.1, -3, 2.05, -0.3, C.pt); addTeito([[0, 0.8], [10.3, 0.8], [10.3, -1.2], [0, -3]], C.y1 - 0.35, C.H + 0.1, W.pt(-98, 109)); G._frame = f;
  for (const u of [0.35, 5.15, 9.95]) addCircCol0(...C.F.pt(u, -0.22), 0.4, 7, 'columna'); { const [x, z] = C.F.pt(4, -0.72); addOBB(x, z, 1.95, 0.08, C.F.rot, 3.2, 'varanda'); const [p, q] = C.F.pt(1.9, -0.2); addOBB(p, q, 1.4, 0.12, C.F.rot, 0.95, 'varanda'); }
  G.namedZones.push({ n: 'Antigo Liceo', p: [C.na, [-94.4, 102.4], [-74.3, 111.4], [-78.4, 122.3], C.b] }); (G.tesouros = G.tesouros || {}).mlice = [[C.na, C.a, C.b, C.ib, [-96.5, 101.8]], 6];
  for (const k in M) M[k].build(scene); _rng = vila;
}
const LIC_COR = { muro: '#c6ad8b', claro: '#d5c09e', rosa: '#b08c70', branco: '#e6e7e3' };
/* fiestra de vidros pequenos pintada: `c` × `f` cadros */
function liceoVidros(P, x, y, w, h, c, f, marco = '#e4e5e0', luz = 'rgba(255,220,165,.55)') { P.Q(x - 0.07, y - 0.07, w + 0.14, h + 0.14, marco); for (let i = 0; i < c; i++) for (let j = 0; j < f; j++) P.V(x + 0.03 + i * w / c, y + 0.03 + j * h / f, w / c - 0.06, h / f - 0.06, luz); }

function liceoCorpo(L, g) {
  const C = LICEO, k = LIC_COR; L.cal.add(colorize(obraPlanta(C.casa, -1.5, C.H), k.muro)); L.cal.add(colorize(obraPlanta([C.a, [C.ia[0], C.ia[1]], C.ib, C.b], C.y1 - 0.3, C.H), k.muro));
  goypTellado(L, [[-100.7, 105.1], [-96.7, 101.6], [-94.4, 102.4], [-74.3, 111.4], [-78.4, 122.3], [-101.1, 115.7]], C.H, 2.6, 0.55, 0.45, '#8a5a48', [-88.5, 111.5]);
  // parede de dentro do pórtico: portas altas en arco, cachotería por baixo e porta de madeira
  const I = obraCara(C.ia, C.ib), l = I.L; prPlano(g, I, goypPano(l, C.y1, P => {
    P.Q(0, 0, l, C.y1, k.muro); for (let i = 0; i < 260; i++) { const x = 3.4 + R() * (l - 3.4), y = R() * 2.05, w = 0.18 + R() * 0.4; P.Q(x, y, w, 0.12 + R() * 0.2, ['#9a9484', '#aea690', '#86806f', '#b9af95', '#958a72'][i % 5]); } P.lixo(60);
    P.Q(0, 2.05, l, 0.22, k.rosa); P.Q(5.55, 0, 1.45, 2, '#6d3b22'); for (let i = 1; i < 7; i++) P.Q(5.55 + i * 0.207, 0, 0.02, 2, 'rgba(30,14,6,.6)');
    for (const x of [1.4, 3.15, 5.5, 7.25]) { const w = 1.05, y = C.pt + 0.05, h = 3.55; P.forma(P.arco(x - 0.12, y, w + 0.24, h + 0.12, 0.42), k.claro); P.forma(P.arco(x, y, w, h, 0.38), k.branco); P.forma(P.arco(x + 0.09, y + 2.55, w - 0.18, h - 2.64, 0.32), '#6f8088', 'rgba(255,220,165,.6)'); for (const s of [0, 1]) P.V(x + 0.1 + s * 0.45, y + 0.12, 0.4, 2.3, 'rgba(255,220,165,.5)'); P.Q(x - 0.05, y, w + 0.1, 1.05, 'rgba(150,140,136,.55)'); }
    for (const x of [2.8, 6.9]) { P.x.fillStyle = k.rosa; P.x.beginPath(); P.x.ellipse(P.X(x), P.Y(6.55), 0.42 * P.k, 0.27 * P.k, 0, 0, 7); P.x.fill(); } P.Q(0, 5.98, l, 0.1, k.rosa);
  }), l, C.y1, l / 2, C.y1 / 2, 0.03);
  // porta do rechán da escaleira, na parede do norte
  { const N = obraCara(C.a, C.ia), h = C.y1; prPlano(g, N, goypPano(N.L, h, P => { P.Q(0, 0, P.l, h, k.muro); P.Q(0, 2.05, P.l, 0.2, k.rosa); P.Q(1.3, C.pt, 1.2, 2.3, k.branco); P.V(1.4, C.pt + 0.1, 0.46, 2.1); P.V(1.93, C.pt + 0.1, 0.46, 2.1); P.Q(1.2, 0, 1, 1.85, '#7a4326'); }, 50), N.L, h, N.L / 2, h / 2, 0.03); }
}
/* dous arcos sobre columnas con pedestal, escaleira paralela á fachada e balaustradas */
function liceoPortico(L, g) {
  const C = LICEO, k = LIC_COR, N = obraCara(C.a, C.b), l = N.L, c = prCx(L, N), r = 2.1, X = [2.75, 7.55], h = C.y1 - C.cap;
  { const s = new THREE.Shape(); s.moveTo(0, 0); for (const x of X) { s.lineTo(x - r, 0); s.absarc(x, 0.25, r, Math.PI, 0, true); s.lineTo(x + r, 0); } s.lineTo(l, 0); s.lineTo(l, h); s.lineTo(0, h); const q = new THREE.ExtrudeGeometry(s, { depth: 0.44, bevelEnabled: false, curveSegments: 22 }); q.translate(0, C.cap, -0.44); N.pon(L.cal, q, k.muro);
    for (const x of X) for (const [a, b, cor, z] of [[r, r + 0.17, k.claro, 0.05], [r + 0.17, r + 0.27, k.rosa, 0.03]]) { const m = new THREE.Shape(); m.absarc(x, 0, b, 0, Math.PI, false); m.absarc(x, 0, a, Math.PI, 0, true); const e = new THREE.ExtrudeGeometry(m, { depth: z, bevelEnabled: false, curveSegments: 22 }); e.translate(0, C.cap + 0.25, 0); N.pon(L.vcol, e, cor); }
    for (const [x, w] of [[5.15, 0.42], [0.42, 0.3], [l - 0.42, 0.3]]) { const o = new THREE.CircleGeometry(1, 20); o.scale(w, 0.62, 1); o.translate(x, C.cap + 2.05, 0.02); N.pon(L.vcol, o, k.rosa); } }
  for (const x of [0.35, 5.15, 9.95]) { const p = (q, y, cor = k.claro) => { q.translate(x, y, -0.22); N.pon(L.cal, q, cor); }; p(boxGeo(0.78, 1.05, 0.78, [4, 4]), 0.52); p(boxGeo(0.88, 0.12, 0.88), 1.08); p(boxGeo(0.88, 0.16, 0.88), 0.08, k.rosa); p(new THREE.CylinderGeometry(0.3, 0.34, 0.16, 14), 1.22); p(new THREE.CylinderGeometry(0.21, 0.26, C.cap - 1.7, 14), 1.3 + (C.cap - 1.7) / 2); p(new THREE.CylinderGeometry(0.26, 0.26, 0.07, 14), C.cap - 0.42, k.rosa); p(new THREE.CylinderGeometry(0.4, 0.23, 0.24, 14), C.cap - 0.25); p(boxGeo(0.9, 0.14, 0.7), C.cap - 0.06); }
  // teito do pórtico e chan de lousa
  L.cal.add(colorize(obraPlanta([C.a, C.ia, C.ib, C.b], C.y1 - 0.42, C.y1 - 0.3), k.claro)); L.pedra.add(colorize(obraPlanta([C.a, C.ia, C.ib, C.b], -0.4, 0.06), '#c0bbb0'));
  // escaleira: trece chanzos que soben cara ao norte, e o rechán
  const n = 13, sube = C.pt / n; for (let i = 0; i < n; i++) c('pedra', 0.32, (i + 1) * sube, 1.25, 5.8 - i * 0.3, (i + 1) * sube / 2, -1.35, i % 2 ? '#b9b5ab' : '#c3bfb5'); { const p = (u, z) => { const q = goypPunto(N, u, 0, z); return [q.x, q.z]; }; L.cal.add(colorize(obraPlanta([p(0.05, -0.55), p(2.05, -0.55), p(2.05, -2.55), p(0.05, -2.85)], C.pt - 0.35, C.pt), k.claro)); }
  { const s = new THREE.Shape([[2.05, 0], [5.9, 0], [2.05, C.pt]].map(q => new THREE.Vector2(...q))), q = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }); q.translate(0, 0, -0.78); N.pon(L.cal, q, '#a98a64'); c('cal', 2, C.pt - 0.35, 0.1, 1.05, (C.pt - 0.35) / 2, -0.62, '#8f7452'); }
  // balaústres: perfil torneado, reto ou en costa
  const balde = (u, y, z, h) => { const q = new THREE.LatheGeometry([[0.06, 0], [0.06, 0.08], [0.035, 0.13], [0.075, 0.32], [0.04, 0.58], [0.035, 0.8], [0.06, 0.88], [0.06, 1]].map(([a, b]) => new THREE.Vector2(a, b * h)), 7); q.translate(u, y, z); N.pon(L.vcol, q, '#c9c2b2'); }, barra = (u0, y0, u1, y1, z, gr, cor) => { const lo = Math.hypot(u1 - u0, y1 - y0), q = boxGeo(lo, gr, 0.2); q.rotateZ(Math.atan2(y1 - y0, u1 - u0)); q.translate((u0 + u1) / 2, (y0 + y1) / 2, z); N.pon(L.vcol, q, cor); };
  for (let i = 0; i < 15; i++) { const u = 5.7 - i * 0.255; balde(u, (5.95 - u) / 0.3 * sube + 0.1, -0.72, 0.68); } barra(5.95, 0.9, 2.05, C.pt + 0.92, -0.72, 0.13, '#c9c2b2'); barra(5.95, 0.12, 2.05, C.pt + 0.1, -0.72, 0.12, '#c9c2b2'); c('vcol', 0.28, 1.15, 0.28, 6.05, 0.57, -0.72, '#c9c2b2'); for (let u = 0.3; u < 2.05; u += 0.25) balde(u, C.pt, -0.62, 0.8); barra(0.1, C.pt + 0.86, 2.1, C.pt + 0.86, -0.62, 0.13, '#c9c2b2');
  for (let u = 0.95; u < 3.2; u += 0.26) balde(u, 0.12, -0.2, 0.7); barra(0.7, 0.88, 3.3, 0.88, -0.2, 0.13, k.claro); barra(0.7, 0.08, 3.3, 0.08, -0.2, 0.14, k.claro); c('cal', 0.3, 1, 0.34, 3.35, 0.5, -0.2, k.claro);
}
/* galería voada sobre ménsulas: nove corpos con montante, folla alta e vidros baixos */
function liceoGaleria(L, g) {
  const C = LICEO, k = LIC_COR, N = obraCara(C.a, C.b), l = N.L, c = prCx(L, N), F = 0.85, x0 = 0.2, w = l - 0.4, y0 = C.y1 + 0.32, h = C.H - 0.35 - y0;
  const pano = n => goypPano(n * w / 9, h, P => { const m = w / 9; P.Q(0, 0, P.l, h, k.branco); for (let i = 0; i < n; i++) { const x = i * m + 0.17, v = m - 0.34, lu = ['rgba(255,214,150,.6)', 'rgba(255,214,150,.15)', 'rgba(255,214,150,.4)'][i % 3]; liceoVidros(P, x, h - 0.72, v, 0.5, 3, 1, '#d7d9d5', lu); liceoVidros(P, x, 1.15, v / 2 - 0.03, h - 2.05, 1, 2, '#d7d9d5', lu); liceoVidros(P, x + v / 2 + 0.03, 1.15, v / 2 - 0.03, h - 2.05, 1, 2, '#d7d9d5', lu); P.Q(x + v * 0.24, 1.15, 0.025, h - 2.05, '#e6e7e3'); P.Q(x + v * 0.76, 1.15, 0.025, h - 2.05, '#e6e7e3'); liceoVidros(P, x, 0.68, v, 0.3, 3, 1, '#d7d9d5', lu); P.Q(x - 0.02, 0.08, v + 0.04, 0.42, '#d5d8d4'); P.Q(x + 0.03, 0.12, v - 0.06, 0.34, '#eceeea'); P.Q(i * m, 0, 0.015, h, 'rgba(50,56,58,.35)'); } }, 62);
  c('vcol', w, h, F - 0.02, x0 + w / 2, y0 + h / 2, F / 2 - 0.01, k.branco); prPlano(g, N, pano(9), w, h, x0 + w / 2, y0 + h / 2, F); for (let i = 0; i <= 9; i++) c('vcol', 0.13, h, 0.09, x0 + i * w / 9, y0 + h / 2, F + 0.03, '#eff0ed');
  const lado = pano(1); for (const [x, s] of [[x0, -1], [x0 + w, 1]]) { const q = new THREE.PlaneGeometry(F - 0.08, h); q.rotateY(s * Math.PI / 2); q.translate(x + s * 0.015, y0 + h / 2, F / 2); g.add(new THREE.Mesh(q.applyMatrix4(N.M), lado)); }
  c('cal', w + 0.3, 0.2, F + 0.22, l / 2, y0 - 0.1, F / 2 + 0.03, k.claro); c('cal', w + 0.1, 0.16, F + 0.02, l / 2, y0 - 0.27, F / 2 - 0.02, k.muro); c('cal', w, 0.2, 0.3, l / 2, y0 - 0.42, 0.12, k.rosa);
  for (const x of [0.55, l / 2, l - 0.55]) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(F - 0.02, 0); s.lineTo(F - 0.02, -0.12); s.quadraticCurveTo(0.42, -0.16, 0.34, -0.42); s.quadraticCurveTo(0.24, -0.62, 0, -0.66); const q = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false }); q.rotateY(-Math.PI / 2); q.translate(x + 0.15, y0 - 0.3, 0); N.pon(L.cal, q, k.claro); }
  c('cal', l + 0.3, 0.16, F + 0.35, l / 2, C.H - 0.22, F / 2 + 0.05, k.claro); c('cal', l + 0.4, 0.14, F + 0.5, l / 2, C.H - 0.07, F / 2 + 0.05, k.rosa); c('tella', l + 0.44, 0.08, F + 0.6, l / 2, C.H + 0.05, F / 2 + 0.05, '#8a5a48');
}
/* corpo do norte: soto con portelos de madeira, fiestras de vidros pequenos e terraza con balaustrada */
function liceoBaixo(L, g) {
  const C = LICEO, k = LIC_COR, N = obraCara(C.na, C.a), l = N.L, c = prCx(L, N), H = 6.7; L.cal.add(colorize(obraPlanta(C.baixo, -1.5, H), k.muro));
  prPlano(g, N, goypPano(l, H, P => { P.Q(0, 0, l, H, '#cab493'); P.lixo(70, '60,40,20', 0.12); P.Q(0, 0, l, 0.35, '#b89a72'); const m = (l - 0.5) / 4; for (let i = 0; i < 4; i++) { const x = 0.25 + i * m; P.Q(x + 0.14, 0.75, m - 0.28, 1.2, k.claro); P.Q(x + 0.22, 0.82, m - 0.44, 1.05, '#7c4123'); P.V(x + 0.3, 0.92, m - 0.6, 0.85, 'rgba(255,214,150,.4)', 0.35); liceoVidros(P, x + 0.16, 3.15, m - 0.32, 2.55, 3, 5, '#d9d3c0'); P.Q(x + 0.05, 2.6, 0.03, 3.3, 'rgba(120,86,52,.6)'); P.Q(x + m - 0.08, 2.6, 0.03, 3.3, 'rgba(120,86,52,.6)'); } P.Q(0, 5.95, l, 0.1, 'rgba(120,86,52,.5)'); }, 64), l, H, l / 2, H / 2, 0.03);
  c('cal', l + 0.05, 0.22, 0.16, l / 2, 2.35, 0.07, k.rosa); c('cal', l + 0.1, 0.16, 0.34, l / 2, H - 0.1, 0.12, '#9a9890'); c('cal', l, 0.14, 0.22, l / 2, H - 0.3, 0.08, k.claro);
  for (let u = 0.35; u < l - 0.15; u += 0.27) { const q = new THREE.LatheGeometry([[0.07, 0], [0.04, 0.1], [0.085, 0.27], [0.045, 0.5], [0.07, 0.66]].map(p => new THREE.Vector2(...p)), 7); q.translate(u, H + 0.1, 0.02); N.pon(L.vcol, q, '#d3b98f'); } for (const y of [0.05, 0.82]) c('cal', l, 0.13, 0.24, l / 2, H + y, 0.02, k.claro); for (const x of [0.12, l / 2, l - 0.12]) c('cal', 0.26, 1, 0.28, x, H + 0.48, 0.02, k.claro);
  // andar de atrás, ao que dá a terraza
  const P2 = [[-98.7, 101.2], [-95, 102.2], [-96.4, 106.4], [-99, 105.7]]; L.cal.add(colorize(obraPlanta(P2, H, 10), k.muro)); goypTellado(L, P2, 10, 0.5, 0.35, 0.3, '#8a5a48'); const T = obraCara(P2[0], P2[3]); prPlano(g, T, goypPano(T.L, 3.3, P => { P.Q(0, 0, P.l, 3.3, k.muro); for (let i = 0; i < 3; i++) liceoVidros(P, 0.35 + i * 1.4, 0.75, 1.15, 1.85, 2, 3); P.Q(0, 3, P.l, 0.3, k.claro); }), T.L, 3.3, T.L / 2, H + 1.65, 0.03);
  // fiestra alta do corpo grande sobre a terraza
  const S = obraCara(C.ia, C.a); prPlano(g, S, goypPano(1.4, 3, P => { P.Q(0, 0, 1.4, 3, k.claro); liceoVidros(P, 0.15, 0.12, 1.1, 2.7, 2, 4); }), 1.4, 3, S.L - 1.1, 9.2, 0.04);
}
