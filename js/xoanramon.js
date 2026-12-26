'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Rúa de Juan Ramón Jiménez arredor do mural
   Parede medianeira do 9 co mural de Lois Pereiro (js/mural.js) e tellado a dúas augas, solar de
   terra cos seus postes e tapias, casas da beira leste e bloque de franxas laranxas de
   Jacinto Benavente. Forma segundo as fotos de Oscar, que só serven de referencia.
   Marco XOAN.casas: x corre ao longo da rúa cara ao solar, z sae cara á rúa, 0 na liña de fachada.
   ========================================================== */
const XOAN = {
  casas: { o: [496.9, -104.8], rot: Math.atan2(-0.79, -0.614) }, parede: { o: [459.7, -93], rot: Math.atan2(-0.6, 0.8), L: 12.5, fondo: 20.55, H: 14, cume: 16.7, cx: 5.9 },
  bloque: { o: [430.1, -106], rot: Math.atan2(0.783, 0.622), L: 36.4 },
  // solar: vértices interiores das beirarrúas e pé das tapias
  solar: [[453.7, -65.2], [468, -84], [469.7, -85.5], [459.7, -93], [455.6, -96.2], [461.1, -103.3], [447.4, -114.2], [434.6, -97.1]],
};
{ // edificios do Catastro que teñen aquí modelo propio, e alturas ata o beiril (a medida do LiDAR chega ao cume)
  const en = (x, z) => OSM.bldgs.find(b => b.cat && Math.abs(b.p[0][0] - x) < 0.08 && Math.abs(b.p[0][1] - z) < 0.08);
  for (const q of [[483.9, -74.1], [477.4, -79.8], [481.5, -76.1], [487, -92.2], [491.9, -98.4], [430.1, -106], [437.4, -116.8], [438.2, -116.2], [442.1, -122.8], [442.9, -122.2], [447.3, -129.4], [451.9, -135.2]]) { const b = en(...q); if (b) b.modelo = 1; }
  for (const [x, z, h] of [[459.7, -93, 14], [465.6, -100.6, 14], [501.3, -91.2, 12]]) { const b = en(x, z); if (b) { b.mh = h; b.roof = 0; } }
}

/* a treitos: entre un e outro a pantalla de carga pode respirar; cada treito leva o seu azar */
function* buildXoanRamon(B, scene) {
  const con = (s, fn) => { const vila = _rng; _rng = mulberry32(s); fn(); _rng = vila; };
  const P9 = XOAN.parede, F9 = frameAt(0, 0, ...P9.o, P9.rot), C = LM.xoanramon = frameAt(0, 0, ...XOAN.casas.o, XOAN.casas.rot), BL = frameAt(0, 0, ...XOAN.bloque.o, XOAN.bloque.rot);
  const M = { chapa: loteChapa(), vidro: loteVidro() };
  con(2011, () => rixido(B, scene, F9, 6.2, -4.7, (L, g) => xoanParede(L, g))); yield 'mural';
  con(2012, () => rixido(B, scene, C, 20, -7, (L, g) => xoanCasas(L, g))); yield 'casas do solar';
  con(2013, () => rixido(B, scene, BL, 18, -1, (L, g) => xoanBloque(L, g))); yield 'bloque laranxa';
  con(2014, () => xoanSolar(B, scene, M)); for (const k in M) M[k].build(scene);
}

/* ---------- axudas: panos pintados, caixas e tellados por perfil ---------- */
const xoanTex = (L, H, px, draw) => std({ map: fachadaTex({ draw, px }, L, H), roughness: 0.85 });
/* pano vertical con contorno propio; pts en metros sobre un lenzo de L × H */
function xoanPano(g, pts, L, H, mat, x, z, ry) {
  const q = new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p)))), a = q.attributes.position, u = q.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, a.getX(i) / L, a.getY(i) / H);
  const m = new THREE.Mesh(q, mat); m.position.set(x, 0, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m;
}
const xoanCaixa = B => (sx, sy, sz, x, y, z, c, ry = 0) => { const g = boxGeo(sx, sy, sz); xform(g, x, y, z, ry); B.vcol.add(colorize(g, c)); };
/* tellado entre x0 e x1 que segue un perfil [z, y] de diante a atrás */
function xoanTeito(lote, x0, x1, perfil, cor, xiro = 0) {
  const pos = [], uv = [], idx = []; let s = 0;
  for (let i = 0; i < perfil.length - 1; i++) { const [za, ya] = perfil[i], [zb, yb] = perfil[i + 1], l = Math.hypot(zb - za, yb - ya), v = pos.length / 3; pos.push(x0, ya, za, x1, ya, za, x1, yb, zb, x0, yb, zb); uv.push(x0 / 4, s / 4, x1 / 4, s / 4, x1 / 4, (s + l) / 4, x0 / 4, (s + l) / 4); idx.push(v, v + 1, v + 2, v, v + 2, v + 3); s += l; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); if (xiro) g.rotateY(xiro); lote.add(cor ? colorize(g, cor) : g);
}
/* chorróns e manchas de humidade dunha parede vella */
function xoanMancha(P, n, y0, y1, forza, cor = '34,31,26') { const x = P.x; for (let i = 0; i < n; i++) { const a = R() * P.L, b = y0 + R() * (y1 - y0), l = 0.5 + R() * 3, w = 0.04 + R() * R() * 0.45, g = x.createLinearGradient(0, b, 0, b - l), f = forza * (0.3 + R() * 0.7); g.addColorStop(0, `rgba(${cor},0)`); g.addColorStop(0.15, `rgba(${cor},${f})`); g.addColorStop(1, `rgba(${cor},0)`); x.fillStyle = g; x.fillRect(a, b - l, w, l); } }

/* ---------- parede do mural: cemento gastado, hastial e tellado ---------- */
function xoanParede(B, g) {
  const { L, H, cume, cx, fondo } = XOAN.parede, vc = xoanCaixa(B);
  const mat = xoanTex(L, cume, 150, P => { const x = P.x;
    { const q = x.createLinearGradient(0, 0, 0, cume); q.addColorStop(0, '#a3a6a8'); q.addColorStop(0.25, '#9a9c9b'); q.addColorStop(0.55, '#8b8a84'); q.addColorStop(0.8, '#76736b'); q.addColorStop(1, '#67645c'); x.fillStyle = q; x.fillRect(0, 0, L, cume); }
    P.x.save(); for (let i = 0; i < 5200; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '226,224,214' : '38,35,30'},${0.03 + R() * 0.09})`; const t = 0.012 + R() * 0.035; x.fillRect(R() * L, R() * cume, t, t); }
    // tendeis do encintado, máis marcados arriba
    for (let y = 0.6, k = 0; y < cume; y += 0.62 + R() * 0.12, k++) { const f = clamp((y - 5) / 11, 0, 1); for (let u = 0; u < L; u += 0.5) { const w = 0.5 + R() * 0.8; x.fillStyle = `rgba(38,35,30,${(0.04 + f * 0.16) * R()})`; x.fillRect(u, y + R() * 0.05, w, 0.03 + R() * 0.1); x.fillStyle = `rgba(214,210,196,${(0.03 + f * 0.09) * R()})`; x.fillRect(u, y - 0.09, w, 0.03 + R() * 0.05); } }
    xoanMancha(P, 170, 9, cume, 0.13); xoanMancha(P, 60, 7, 15, 0.13, '206,202,190'); xoanMancha(P, 34, 0, 9, 0.07); x.restore();
    x.save(); x.translate(0, 13.45); x.scale(L / 1250, -13.45 / 1300); muralLois(x); x.restore();
    // a pintura tamén envellece: poros e chorróns moi suaves por riba, e o pé salpicado de terra
    for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(150,150,146,${R() * 0.3})`; const t = 0.01 + R() * 0.03; x.fillRect(R() * L, R() * 10, t, t * (1 + R() * 2)); }
    { const q = x.createLinearGradient(0, 0, 0, 0.7); q.addColorStop(0, 'rgba(92,78,54,.75)'); q.addColorStop(1, 'rgba(92,78,54,0)'); x.fillStyle = q; x.fillRect(0, 0, L, 0.7); }
  });
  xoanPano(g, [[0, -2], [L, -2], [L, H], [cx, cume], [0, H]], L, cume, mat, 0, 0.07, 0);
  // hastial do outro extremo e as dúas augas de tella, con beiril e cumio
  const gris = std({ color: 0x8f8c84, roughness: 0.95 }); xoanPano(g, [[-L, H - 1], [0, H - 1], [0, H], [-cx, cume], [-L, H]], L, cume, gris, 0, -fondo - 0.05, Math.PI);
  { const cai = (cume - H) / cx, cai2 = (cume - H) / (L - cx); xoanTeito(B.tile, -0.28, fondo + 0.25, [[L + 0.42, H - 0.42 * cai2 + 0.1], [cx, cume + 0.12], [-0.42, H - 0.42 * cai + 0.1]], null, Math.PI / 2);
    for (const [u, w, k] of [[-0.42, cx + 0.42, 1], [L + 0.42, L - cx + 0.42, -1]]) { vc(0.46, 0.12, fondo + 0.4, u - k * -0.21, H - 0.1, -fondo / 2 + 0.05, '#6b655c'); const a = Math.atan2(cume - H, w - 0.42), q = boxGeo(Math.hypot(w, w * Math.tan(a)), 0.13, 0.06); q.rotateZ(k * a); q.translate(u + k * w / 2, cume + 0.02 - w * Math.tan(a) / 2, 0.25); B.vcol.add(colorize(q, '#7d5140')); } }
  vc(0.34, 0.12, fondo + 0.42, cx, cume + 0.16, -fondo / 2 + 0.08, '#8e4a33');
  addBoxCol(0, -fondo, L, 0, H + 2, 'tellado', -2);   // coa etiqueta «tellado» a casa do Catastro segue e mídese o tellado que se ve (js/xacia.js)
  // caixas e cables pola esquina da rúa
  vc(0.05, 6.6, 0.05, L - 0.12, 5.3, 0.1, '#26282a'); vc(0.42, 0.62, 0.2, L - 0.35, 6.2, 0.17, '#3b3e40'); vc(0.05, 2.4, 0.04, L - 0.62, 5.0, 0.1, '#26282a'); vc(0.52, 0.04, 0.04, L - 0.38, 3.85, 0.1, '#26282a');
}

/* ---------- casas da beira leste, do fondo (esquerda) ao solar (dereita) ---------- */
function xoanCasas(B, g) {
  const vc = xoanCaixa(B), xan = (P, a, b, w, h, marco, persiana, o = {}) => { P.rect(a - 0.16, b - 0.16, w + 0.32, h + 0.32, marco); P.rect(a, b, w, h, 'rgba(0,0,0,.45)'); P.fiestra(a + 0.05, b + 0.03, w - 0.1, h - 0.06, { follas: 2, marco: '#e6e3da', vidro: '#59686f', persiana, ...o }); };
  /* corpo: caixa ata g, corpo voado v por riba e tellado; lado: material da parede que mira ao solar */
  const corpo = (x0, x1, fondo, g0, v, perfil, fronte, baixo, lado, cor, teito) => { const w = x1 - x0, Hf = perfil[0][1];
    xoanPano(g, [[0, -1.5], [w, -1.5], [w, g0], [0, g0]], w, g0, baixo, x0, 0.02, 0); xoanPano(g, [[0, 0], [w, 0], [w, Hf - g0], [0, Hf - g0]], w, Hf - g0, fronte, x0, v + 0.01, 0).position.y = g0;
    vc(w, Hf - g0, v, (x0 + x1) / 2, (Hf + g0) / 2, v / 2 - 0.005, cor); vc(w, Hf - g0, 0.2, (x0 + x1) / 2, (Hf + g0) / 2, -0.1, cor);
    vc(w + 0.1, 0.13, 0.4, (x0 + x1) / 2, Hf - 0.03, v + 0.1, '#6a5a4b');
    const [z0, y0] = perfil[0], [z1, y1] = perfil[1], yf = y0 + (y1 - y0) * z0 / (z0 - z1), lim = [[0, yf], ...perfil.slice(1).map(([z, y]) => [-z, y])], alto = Math.max(...perfil.map(q => q[1])), D = fondo;
    // paredes laterais e traseira: a dereita vese de fronte desde o solar
    xoanPano(g, [[0, -1.5], [D, -1.5], ...lim.slice().reverse()], D, alto, lado, x1, 0, Math.PI / 2); xoanPano(g, [[-D, -1.5], [0, -1.5], ...lim.map(([z, y]) => [-z, y])], D, alto, std({ color: new THREE.Color(cor), roughness: 0.92 }), x0, 0, -Math.PI / 2);
    for (const [a, k] of [[x1, 1], [x0, -1]]) xoanPano(g, [[-k * z0, y0], [0, y0], [0, yf]], D, alto, k > 0 ? lado : std({ color: new THREE.Color(cor), roughness: 0.92 }), a, 0, k * Math.PI / 2);
    const yt = perfil[perfil.length - 1][1]; xoanPano(g, [[-w, -1.5], [0, -1.5], [0, yt], [-w, yt]], w, yt, std({ color: 0xa39f96, roughness: 0.95 }), x0, -D, Math.PI);
    xoanTeito(teito, x0 - 0.05, x1 + 0.05, perfil.map(([z, y], i) => [z + (i === 0 ? 0.25 : i === perfil.length - 1 ? -0.3 : 0), y + 0.06])); addBoxCol(x0, -D, x1, 0, Hf + 2, 'tellado', -2); };
  const lisa = (L, H, cor, k = 1) => xoanTex(L, H, 40, P => { P.gran(0, 0, L, H, cor, 0.4); xoanMancha(P, 40 * k, 1, H, 0.13); });

  // 1) casa branca de tres andares, co hastial escuro da seguinte asomando por riba
  corpo(8.1, 16, 13.5, 3.5, 0.45, [[0.45, 9.4], [-9.5, 11.7], [-13.5, 10.9]], xoanTex(7.9, 5.9, 70, P => { P.gran(0, 0, P.L, P.H, '#c9bfb4', 0.4); xoanMancha(P, 16, 1, 5.9, 0.07); for (const y of [0.9, 3.8]) for (const a of [0.9, 3.4, 5.7]) xan(P, a, y, a === 3.4 ? 1.1 : 1.35, 1.35, '#8d7565', a === 3.4 ? 0.35 : 0.97); P.rect(0, 2.9, P.L, 0.06, 'rgba(70,55,45,.4)'); }),
    xoanTex(7.9, 3.5, 70, P => { P.gran(0, 0, P.L, P.H, '#a08a7a', 0.6); P.rect(0, 0, P.L, 0.35, '#6e655c'); P.portalon(0.6, 0.05, 1.2, 2.5, '#4a3324', [[0.05, 0.45], [0.52, 0.94]]); P.rect(2.4, 0.05, 2.5, 2.7, '#8f9294'); for (let y = 0.1; y < 2.7; y += 0.11) P.rect(2.4, y, 2.5, 0.02, 'rgba(0,0,0,.22)'); P.fiestra(5.4, 0.5, 2.1, 2.2, { follas: 3, barras: [0.33, 0.66], marco: '#cfcac0', vidro: '#5d6a6c' }); }),
    lisa(13.5, 11.7, '#908b86'), '#b9afa4', B.slate);
  { const D = 11.9, esc = xoanTex(D, 15, 60, P => { P.gran(0, 0, D, 15, '#4b4a42', 0.4); for (let u = 0; u < D; u += 0.18) P.rect(u, 0, 0.05, 15, 'rgba(0,0,0,.16)'); xoanMancha(P, 40, 6, 15, 0.12, '130,126,110'); P.fiestra(4.9, 12.35, 1.2, 0.62, { follas: 2, marco: '#cfd0cb', vidro: '#44505a' }); });
    xoanPano(g, [[0, 9], [D, 9], [D, 12], [5.4, 14.6], [0, 12]], D, 15, esc, 8.14, 0, Math.PI / 2); xoanPano(g, [[-D, 11.5], [0, 11.5], [0, 12], [-5.4, 14.6], [-D, 12]], D, 15, esc, -0.04, 0, -Math.PI / 2); xoanTeito(B.slate, -0.1, 8.25, [[0.35, 11.95], [-5.4, 14.7], [-12.2, 11.95]]); addBoxCol(0, -D, 8.1, 0, 14, 'tellado', -2); }

  // 2) casa ocre dun andar sobre o baixo, con tella e fiestras brancas de cuarteiróns
  const OC = '#a16c28';
  corpo(16, 23.9, 16, 3.35, 0.55, [[0.55, 6.35], [-7.5, 9.1], [-16, 6.4]], xoanTex(7.9, 3, 80, P => { P.gran(0, 0, P.L, 3, OC, 0.5); xoanMancha(P, 18, 0.5, 3, 0.09); const b = [0.25, 0.5, 0.75]; xan(P, 1.0, 0.85, 1.35, 1.35, '#6d5f49', 0, { barras: b }); xan(P, 4.1, 0.8, 2.3, 1.45, '#6d5f49', 0, { follas: 3, barras: b }); P.rect(7.25, 0, 0.09, 3, '#4a3420'); P.rect(0, 0, P.L, 0.08, 'rgba(60,30,5,.5)'); }),
    xoanTex(7.9, 3.35, 80, P => { P.gran(0, 0, P.L, P.H, '#6f675b', 0.9); const vid = (a, w, h, f) => { P.rect(a - 0.12, 0, w + 0.24, h + 0.12, '#2f2b27'); P.fiestra(a, 0.05, w, h - 0.05, { follas: f, barras: [0.36, 0.68], marco: '#d4cdc6', vidro: '#4f5a5c' }); P.rect(a, 0.05, w, h * 0.36, '#c9c1ba'); for (let k = 0; k < f; k++) P.canto(a + k * w / f + 0.06, 0.12, w / f - 0.12, h * 0.36 - 0.15); };
      vid(0.35, 1.9, 2.75, 3); P.gran(2.6, 0, 0.35, 3.0, '#857c6d', 0.8); P.rect(3.1, 0.05, 1.0, 2.7, '#1c1a19'); P.fiestra(3.4, 0.05, 0.62, 2.1, { follas: 1, marco: '#cbc4bd', vidro: '#4a5557' }); P.gran(4.3, 0, 0.8, 3.0, '#8f8778', 0.8); xoanMancha(P, 10, 1, 3, 0.2); vid(5.55, 2.1, 2.85, 3); }),
    lisa(16, 9.1, '#9d6a2a'), OC, B.tile);

  // 3) casa gris da esquina: baixo negro e portón branco, galería escura e mansarda de lousa; ao solar, chapa granate
  const G0 = 3.75, BR = '#4f352c', FR = '#2b363b', x0 = 23.9, x1 = 31.95, D = 13.7, w = x1 - x0, perf = [[0.6, 9.75], [-0.75, 12.05], [-9, 13.7], [-13.7, 10.9]];
  corpo(x0, x1, D, G0, 0.6, perf, xoanTex(w, 6, 90, P => { P.gran(0, 0, w, 6, '#9a8b78', 0.3); for (let y = 0.5; y < 6; y += 0.5) P.rect(0, y, 6.3, 0.012, 'rgba(60,48,36,.28)'); for (let u = 0.7; u < 6.3; u += 0.7) P.rect(u, 0, 0.012, 6, 'rgba(60,48,36,.2)'); xoanMancha(P, 22, 0.8, 6, 0.09);
      for (const [y, h] of [[0, 0.32], [2.85, 0.3], [5.35, 0.2]]) P.gran(0, y, 6.35, h, BR, 0.5);
      [[0.65, 0.95, 0.52], [3.4, 0.95, 0.62], [0.65, 3.75, 0.16], [3.4, 3.75, 0.3]].forEach(([a, y, p]) => xan(P, a, y, 1.95, 1.45, BR, p));
      P.rect(6.3, 0, w - 6.3, 6, FR); for (const [y, h] of [[0.2, 2.45], [2.95, 2.2], [5.35, 0.5]]) for (const [a, q] of [[6.5, 0.62], [7.36, 0.52]]) { const l = P.x.createLinearGradient(0, y, 0, y + h); l.addColorStop(0, '#7f8a8c'); l.addColorStop(1, '#a9b0ae'); P.x.fillStyle = l; P.x.fillRect(a, y, q, h); P.rect(a + 0.07, y + 0.1, 0.1, h - 0.2, 'rgba(255,255,255,.16)'); } }),
    xoanTex(w, G0, 90, P => { P.rect(0, 0, w, G0, '#17191b'); P.rect(0, G0 - 0.3, w, 0.3, '#23282b'); const cl = '#b3aea6'; P.gran(0.25, 0.75, 0.3, 2.65, cl, 0.3); P.gran(0.85, 0.75, 1.15, 2.65, cl, 0.3); P.gran(2.35, 0.55, 1.6, 2.85, cl, 0.3); P.rect(1.15, 1.35, 0.55, 0.35, '#1a1c1e'); for (let k = 0; k < 4; k++) P.rect(1.18, 1.4 + k * 0.08, 0.49, 0.025, '#5b6062');
      P.rect(4.5, 0.03, 2.75, 3.4, '#cfc6c6'); P.rect(4.62, 2.25, 2.5, 1.1, '#2b2d2f'); for (let u = 4.68; u < 7.1; u += 0.2) P.rect(u, 2.25, 0.08, 1.1, '#cfc9c4'); P.canto(4.62, 0.1, 2.5, 2.1, 0.02); P.rect(5.55, 0.15, 0.015, 1.9, 'rgba(0,0,0,.3)'); P.rect(5.62, 1.0, 0.07, 0.1, '#444'); P.rect(5.75, 1.65, 0.3, 0.42, '#ece8e2'); P.x.fillStyle = '#a5262a'; P.x.beginPath(); P.x.arc(5.9, 1.9, 0.11, 0, 7); P.x.fill(); P.x.fillStyle = '#24407c'; P.x.beginPath(); P.x.arc(5.9, 1.9, 0.075, 0, 7); P.x.fill(); P.rect(7.5, 0.6, 0.26, 2.8, '#9aa19f'); }),
    xoanTex(D, 13.7, 60, P => { P.rect(0, 0, D, 13.7, '#43191b'); for (let u = 0; u < D; u += 0.22) { P.rect(u, 3.6, 0.07, 10.1, 'rgba(0,0,0,.26)'); P.rect(u + 0.1, 3.6, 0.04, 10.1, 'rgba(255,190,180,.07)'); } for (let y = 6.4; y < 13; y += 2.8) P.rect(0, y, D, 0.03, 'rgba(0,0,0,.35)'); xoanMancha(P, 30, 5, 13.5, 0.14, '20,6,6');
      P.gran(0, 0, D, 3.6, '#8f7d79', 0.5); xoanMancha(P, 26, 0.5, 3.6, 0.12); P.rect(0, 3.55, D, 0.1, '#241012'); const a = 8.3; P.rect(a, 4.6, 1.5, 8.6, '#a98a50'); for (let u = 0; u < 1.5; u += 0.25) P.rect(a + u, 4.6, 0.04, 8.6, 'rgba(60,40,10,.25)'); P.rect(a + 0.35, 5.2, 0.8, 0.9, '#6d5f45'); P.rect(a + 0.42, 5.27, 0.66, 0.76, '#39444a'); }),
    '#8d7f6e', B.slate);
  vc(0.06, 6, 0.62, x1 + 0.0, 6.75, 0.3, FR); vc(0.22, 6.02, 0.12, x0 + 6.4, 6.75, 0.62, FR); vc(0.14, 6.02, 0.12, x0 + 7.24, 6.75, 0.62, FR); for (const y of [G0 + 2.8, G0 + 5.25]) vc(1.7, 0.18, 0.12, x0 + 7.2, y, 0.62, FR);
  for (const [a, y] of [[0.65, 0.95], [3.4, 0.95], [0.65, 3.75], [3.4, 3.75]]) { const cx = x0 + a + 0.975, cy = G0 + y; vc(2.3, 0.14, 0.12, cx, cy - 0.09, 0.66, BR); vc(2.3, 0.14, 0.12, cx, cy + 1.54, 0.66, BR); for (const s of [-1, 1]) vc(0.14, 1.75, 0.12, cx + s * 1.07, cy + 0.72, 0.66, BR); }
  for (const a of [2, 5.6]) { vc(1.05, 1.35, 1.0, x0 + a, 10.95, -0.28, '#1f2427'); vc(1.2, 0.1, 1.25, x0 + a, 11.66, -0.24, '#3a4348'); vc(0.86, 0.5, 0.03, x0 + a, 11.32, 0.23, '#8a5a2a'); vc(0.86, 0.6, 0.03, x0 + a, 10.72, 0.23, '#46545c'); }
  // antenas dos tellados
  for (const [a, y, z] of [[22.6, 8.6, -7], [12, 11.3, -9], [27, 13.4, -8.6]]) { vc(0.04, 2.2, 0.04, a, y + 1, z, '#6b7073'); for (let k = 0; k < 4; k++) vc(0.9 - k * 0.16, 0.02, 0.02, a, y + 2 - k * 0.2, z, '#7d8285', 0.6); }
}

/* ---------- bloque de franxas laranxas ao outro lado de Jacinto Benavente ---------- */
function xoanBloque(B, g) {
  const L = XOAN.bloque.L, H = 15.8, vc = xoanCaixa(B), LA = '#96482f', BL = '#c9c7c0';
  const mat = xoanTex(L, H, 56, P => { P.gran(0, 0, L, H, BL, 0.15); P.rect(0, 0, L, 3.5, '#a9a8a2'); let k = 0;
    for (let a = 0.4; a < L - 3.6; a += 4.45, k++) { if (k % 4 === 2) { P.rect(a + 0.5, 0.05, 1.7, 2.75, '#5d6568'); P.fiestra(a + 0.6, 0.05, 1.5, 2.6, { follas: 2, marco: '#c7cac8', vidro: '#4b5a60' }); } else { P.rect(a, 0.05, 3.7, 2.85, '#8a8f91'); for (let y = 0.1; y < 2.85; y += 0.12) P.rect(a, y, 3.7, 0.025, 'rgba(0,0,0,.2)'); } }
    for (let i = 0; i < 4; i++) { const y = 3.6 + i * 3.05; P.gran(0, y + 1.0, L, 1.5, LA, 0.3); P.rect(0, y + 0.96, L, 0.05, 'rgba(0,0,0,.35)'); P.rect(0, y + 2.5, L, 0.06, 'rgba(0,0,0,.25)'); let n = 0;
      for (let a = 0.7; a < L - 2; a += 2.95, n++) { const p = [0.25, 0.9, 0.55, 0.4, 0.75][(n * 3 + i * 2) % 5]; P.rect(a - 0.06, y + 0.98, 1.82, 1.54, '#d9d7d0'); P.fiestra(a, y + 1.03, 1.7, 1.44, { follas: 2, marco: '#e2e0d9', vidro: '#55656e', persiana: p }); } }
    xoanMancha(P, 70, 3, H, 0.07); });
  xoanPano(g, [[0, -1.5], [L, -1.5], [L, H], [0, H]], L, H, mat, 0, 0.02, 0); vc(L, H + 1.5, 1.45, L / 2, (H - 1.5) / 2, -0.74, BL);
  for (let i = 0; i < 4; i++) { const y = 3.6 + i * 3.05; vc(L + 0.06, 0.95, 0.35, L / 2, y + 0.45, 0.12, BL); vc(L + 0.1, 0.07, 0.42, L / 2, y + 0.95, 0.13, '#9c9a93'); }
  vc(L + 0.3, 0.2, 0.75, L / 2, H + 0.05, 0.1, '#a9a7a0');
  // mansarda de lousa con bufardas laranxas
  xoanTeito(B.slate, 0, L, [[0.3, H + 0.15], [-0.9, H + 3], [-1.6, H + 3.1]]); for (const a of [0, L]) { const s = new THREE.Shape([[0.3, H], [-0.9, H + 3], [-1.6, H + 3.1], [-1.6, H]].map(([z, y]) => new THREE.Vector2(a ? -z : z, y))), q = new THREE.ShapeGeometry(s); q.rotateY(a ? Math.PI / 2 : -Math.PI / 2); q.translate(a, 0, 0); B.vcol.add(colorize(q, '#4a5054')); }
  for (let a = 2.2; a < L - 1; a += 4.4) { vc(1.7, 1.75, 1.0, a, H + 1.2, -0.25, LA); vc(1.9, 0.12, 1.25, a, H + 2.12, -0.2, '#4a5054'); vc(1.3, 1.05, 0.03, a, H + 1.25, 0.26, '#dcdad3'); vc(1.12, 0.88, 0.03, a, H + 1.25, 0.275, '#46555d'); vc(0.06, 0.9, 0.03, a, H + 1.25, 0.29, '#dcdad3'); }
  addBoxCol(0, -1.5, L, 0.3, H + 2, 'tellado', -2);
}

/* ---------- solar: terra pisada con herba, postes, tapias e coches ---------- */
function xoanSolar(B, scene, M) {
  const S = XOAN.solar, W0 = { pt: (x, z) => [x, z], rot: 0 }, of = k => ({ polygonOffset: true, polygonOffsetFactor: k, polygonOffsetUnits: k }), dentro = (x, z, r = 0) => inPoly(x, z, S) && S.every((a, i) => { const b = S[(i + 1) % S.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return Math.abs((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / l > r; });
  G.namedZones.push({ n: 'Solar do mural', p: S }); (G.semArbores = G.semArbores || []).push(S);
  const N = 1024, c = cnv(N, N), x = c.getContext('2d'), rolda = fn => { for (const a of [-N, 0, N]) for (const b of [-N, 0, N]) { x.save(); x.translate(a, b); fn(); x.restore(); } };
  x.fillStyle = '#8f8471'; x.fillRect(0, 0, N, N);
  for (let i = 0; i < 46; i++) { const a = R() * N, b = R() * N, r = RR(50, 200), q = i % 3 ? '70,58,42' : '196,186,166', f = RR(0.08, 0.22); rolda(() => { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(${q},${f})`); g.addColorStop(1, `rgba(${q},0)`); x.fillStyle = g; x.fillRect(a - r, b - r, 2 * r, 2 * r); }); }
  for (let i = 0; i < 24000; i++) { const v = RI(60, 215); x.fillStyle = `rgba(${v},${v - 8},${v - 24},${RR(0.12, 0.5)})`; const t = RR(1, 3.4); x.fillRect(R() * N, R() * N, t, t); }
  const terra = new Batch(std({ map: toTex(c), roughness: 1, ...of(-3) }), { cast: false }); chanCosta(W0, S, terra, 0.05, 8, 3); terra.build(scene);
  // manchas de herba rala e pozas secas: catro debuxos nunha soa lámina
  { const k = 512, h = cnv(k * 2, k * 2), y = h.getContext('2d'); for (let q = 0; q < 4; q++) { const ox = (q % 2) * k + k / 2, oy = (q >> 1) * k + k / 2; if (q === 3) { for (let i = 0; i < 26; i++) { const g = y.createRadialGradient(ox + RR(-90, 90), oy + RR(-60, 60), 0, ox, oy, 230); g.addColorStop(0, 'rgba(66,56,42,.05)'); g.addColorStop(1, 'rgba(66,56,42,0)'); y.fillStyle = g; y.fillRect(ox - 256, oy - 256, k, k); } continue; }
      const illas = Array.from({ length: 9 }, () => [ox + RR(-120, 120), oy + RR(-120, 120), RR(30, 105)]); for (let i = 0; i < 5200; i++) { const [a, b, r] = illas[i % 9], t = R() * 6.28, d = Math.sqrt(R()) * r * RR(0.5, 1.1), u = a + Math.cos(t) * d, v = b + Math.sin(t) * d, l = RR(5, 15), e = RR(-0.9, 0.9); y.strokeStyle = `rgba(${RI(62, 122)},${RI(74, 112)},${RI(36, 58)},${RR(0.35, 0.85)})`; y.lineWidth = RR(1, 2.4); y.beginPath(); y.moveTo(u, v); y.lineTo(u + Math.sin(e) * l, v - Math.cos(e) * l); y.stroke(); } }
    const lam = new Batch(std({ map: toTex(h, false), transparent: true, depthWrite: false, roughness: 1, ...of(-6) }), { cast: false });
    for (let i = 0, n = 0; i < 600 && n < 40; i++) { const u = RR(434, 470), v = RR(-114, -68), t = RR(4.5, 8.5), q = i % 9 === 8 ? 3 : i % 3; if (!dentro(u, v, t * 0.36)) continue; n++; const g = new THREE.PlaneGeometry(t, t, 3, 3); g.rotateX(-Math.PI / 2); g.rotateY(R() * 6.28); g.translate(u, 0, v); const uv = g.attributes.uv, p = g.attributes.position; for (let j = 0; j < uv.count; j++) { uv.setXY(j, (uv.getX(j) + q % 2) / 2, (uv.getY(j) + 1 - (q >> 1)) / 2); p.setY(j, terrainH(p.getX(j), p.getZ(j)) + 0.07); } lam.add(g); }
    lam.build(scene); }
  // herbas altas ao pé das paredes e dos postes, e matas xunto á parede granate
  const verde = () => ({ r: RR(0.08, 0.15), g: RR(0.12, 0.19), b: RR(0.025, 0.05) }), planta = (t, u, v, s, y = -0.03, sy) => arbore(t, u, terrainH(u, v) + y, v, s, R() * 6.28, verde(), sy);
  S.forEach((a, i) => { const b = S[(i + 1) % S.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (let d = 0.4; d < l; d += RR(0.7, 1.9)) { if (i === 1 || i === 2 && R() < 0.35) continue; const k = RR(0.25, 0.7), u = a[0] + (b[0] - a[0]) * d / l, v = a[1] + (b[1] - a[1]) * d / l, s = inPoly(u + nx, v + nz, S) ? 1 : -1; planta(R() < 0.6 ? 'fento' : 'xunco', u + nx * k * s, v + nz * k * s, RR(0.22, 0.5)); } });
  { const C = LM.xoanramon; for (const [a, b, s] of [[33, -2.2, 0.95], [33.1, -3.6, 1.15], [32.9, -5.1, 0.8], [33.2, -8.4, 1.05], [33, -10, 0.85]]) { const [u, v] = C.pt(a, b); planta('mata', u, v, s, s * 0.55, s * 0.9); } }
  // postes de ferro galvanizado cun arame, nas dúas beiras de rúa
  const vc = xoanCaixa(B), poste = (u, v, h, c, t = 0.12) => { const y = terrainH(u, v), g = boxGeo(t, h + 0.4, t); g.translate(u, y + h / 2 - 0.2, v); relRigid(g, u, v); B.vcol.add(colorize(g, c)); addCircCol(u, v, t * 0.7, h, 'poste'); };
  for (const [a, b] of [[S[0], S[1]], [S[S.length - 1], S[0]]]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 3.4), nx = -(b[1] - a[1]) / l * 0.3, nz = (b[0] - a[0]) / l * 0.3, s = inPoly((a[0] + b[0]) / 2 + nx, (a[1] + b[1]) / 2 + nz, S) ? 1 : -1; let ant = null;
    for (let i = 1; i < n; i++) { const u = a[0] + (b[0] - a[0]) * i / n + nx * s, v = a[1] + (b[1] - a[1]) * i / n + nz * s; if (i === Math.round(n * 0.55) || i === Math.round(n * 0.55) + 1) { ant = null; continue; }   // paso dos coches
      poste(u, v, 0.98, '#8d9396'); if (ant) { const [p, q] = ant, d = Math.hypot(u - p, v - q); for (const y of [0.55, 0.9]) { const g = boxGeo(d, 0.014, 0.014); g.rotateY(-Math.atan2(v - q, u - p)); g.translate((u + p) / 2, (terrainH(u, v) + terrainH(p, q)) / 2 + y, (v + q) / 2); B.vcol.add(colorize(g, '#5a5e60')); } } ant = [u, v]; } }
  // tapia branca do fondo e parede baixa pegada ao mural (sobre as naves do Catastro)
  const tapia = (a, b, H, cor, n) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), F = frameAt(0, 0, ...a, Math.atan2(-(b[1] - a[1]) / l, (b[0] - a[0]) / l)), mat = xoanTex(l, H, 60, P => { P.gran(0, 0, l, H, cor, 0.4); xoanMancha(P, l * 7, H * 0.4, H, 0.09); xoanMancha(P, l * 2, 0, H * 0.7, 0.1, '214,212,204'); if (n) { P.rect(0, H * 0.62, l, H * 0.38, 'rgba(74,70,62,.42)'); xoanMancha(P, l * 6, H * 0.55, H * 0.8, 0.13); } P.rect(0, H - 0.16, l, 0.16, '#6d6a63'); P.rect(0, 0, l, 0.25, 'rgba(92,78,54,.45)'); });
    rixido(B, scene, F, l / 2, -3, (L, g) => { xoanPano(g, [[0, -1.5], [l, -1.5], [l, H], [0, H]], l, H, mat, 0, 0.06, 0); xoanCaixa(L)(l + 0.1, 0.14, 0.34, l / 2, H + 0.02, 0, '#77746d'); }); };
  tapia([447.4, -114.2], [461.1, -103.3], 3.55, '#bdbab2'); tapia([461.5, -103.8], [455.6, -96.2], 6.2, '#a9a7a0', 1); tapia([455.6, -96.2], [459.7, -93], 6.2, '#a9a7a0', 1);
  // poste da luz de formigón, con dúas cintas vermellas
  { const [u, v] = [444.6, -84.9]; if (dentro(u, v)) { const y = terrainH(u, v); for (const [h, t, c, b] of [[9.4, 0.26, '#a3a097', 4.4], [0.14, 0.29, '#a03a2c', 2.6], [0.14, 0.29, '#a03a2c', 3.3]]) { const g = boxGeo(t, h, t); g.translate(u, y + b, v); relRigid(g, u, v); B.vcol.add(colorize(g, c)); } for (const s of [8.3, 8.8]) { const g = boxGeo(1.1, 0.09, 0.09); g.rotateY(1); g.translate(u, y + s, v); relRigid(g, u, v); B.vcol.add(colorize(g, '#7c7a73')); } addCircCol(u, v, 0.2, 9, 'poste'); } }
  // coches: a furgoneta branca ao pé do mural e algúns máis no fondo, coma nas fotos
  const pon = (b, g, a, z, col) => { g.translate(a, terrainH(a, z), z); relRigid(g, a, z); b.add(col ? colorize(g, col) : g); };
  for (const [a, z, ry, k] of [[464.6, -83.6, 2.45, 27], [452.3, -104.6, -0.68, 4], [449.9, -106.8, -0.62, 1], [446.6, -109, -0.72, 6], [440.4, -98.3, 0.9, 2]]) cocheFixo(B, M, W0, pon, a, z, ry, k, 0.05);
}
