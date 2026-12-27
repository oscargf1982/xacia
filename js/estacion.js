'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Estación de Monforte: edificio de viaxeiros e praza
   Paredes brancas, cantería de granito e carpintería azul. Planta segundo o Catastro;
   fachada da praza a partir de fotos de referencia. O lado dos andéns é imaxinado.
   Coordenadas do marco LM.station: a praza queda cara a x menores e as vías cara a x maiores;
   mirando a fachada dende a praza, a dereita é z maior.
   ========================================================== */
// [z inicial, z final, x da fachada, alto, vans do baixo (P porta, V fiestra)]
const ESTACION = [[-64.2, -43.5, 323.6, 8.2, 'VVPVV'], [-43.5, -21.3, 322.3, 8.7, 'PVPVP'], [-21.3, -10, 323.4, 8.2, 'VPV'], [-10, 8.5, 323.1, 12.6, 'VPPPV'],
  [8.5, 19.6, 323.4, 8.2, 'VPV'], [19.6, 41.6, 322.1, 8.7, 'PVPVP'], [41.6, 62.7, 323.5, 8.2, 'VVPVV']];
const EST_FONDO = 333.5, EST_AZUL = '#1d4aa8';

function estVan(x, ex, P, c, b, w, h, porta, luz) { // van con arco rebaixado, recercado de granito e carpintería azul
  const arco = (q, a, y0, l, k, s) => { q.beginPath(); q.moveTo(P.X(a - l / 2), P.Y(y0)); q.lineTo(P.X(a - l / 2), P.Y(y0 + k - s)); q.quadraticCurveTo(P.X(a), P.Y(y0 + k + s * 0.8), P.X(a + l / 2), P.Y(y0 + k - s)); q.lineTo(P.X(a + l / 2), P.Y(y0)); q.closePath(); };
  x.fillStyle = '#a3957c'; arco(x, c, b, w + 0.62, h + 0.34, 0.14); x.fill(); x.fillStyle = 'rgba(70,56,36,.28)'; for (let y = b + 0.5; y < b + h; y += 0.55) { x.fillRect(P.X(c - w / 2 - 0.31), P.Y(y), P.S(0.31), 1); x.fillRect(P.X(c + w / 2), P.Y(y), P.S(0.31), 1); }
  if (!porta) { x.fillStyle = '#968970'; x.fillRect(P.X(c - w / 2 - 0.42), P.Y(b), P.S(w + 0.84), P.S(0.24)); }
  const g = x.createLinearGradient(0, P.Y(b + h), 0, P.Y(b)); g.addColorStop(0, '#1c2328'); g.addColorStop(1, '#5a6b76'); x.fillStyle = g; arco(x, c, b, w, h, 0.12); x.fill();
  if (luz) { ex.fillStyle = `rgba(255,220,160,${luz})`; arco(ex, c, b, w, h, 0.12); ex.fill(); }
  for (const q of [x, ex]) { q.fillStyle = q === x ? EST_AZUL : '#02050c'; const t = P.S(0.09), v = (a, k = t) => q.fillRect(P.X(a) - k / 2, P.Y(b + h - 0.1), k, P.S(h - 0.1)), f = (y, k = t) => q.fillRect(P.X(c - w / 2), P.Y(b + y) - k / 2, P.S(w), k); v(c - w / 2 + 0.05); v(c + w / 2 - 0.05); v(c); f(h * 0.7, t * 1.3); f(porta ? h * 0.36 : h * 0.02); if (porta) q.fillRect(P.X(c - w / 2), P.Y(b + 0.75), P.S(w), P.S(0.75)); }
}
/* alzado dun corpo: baixo, banda de cantería, andar (e segundo andar no corpo central) */
function estAlzado(w, H, vans, letreiros) {
  const n = vans.length, bw = w / n, alto = H > 10;
  return elevMat(elevTex(w, H, 26, (x, P, ex) => {
    x.fillStyle = '#d6d5cf'; x.fillRect(0, 0, P.W, P.H); noiseFill(x, P.W, P.H, 0, 8); blotches(x, P.W, P.H, 26, 10, 70, '#8f8a7c', 0.02, 0.07);
    for (let i = 0; i < n; i++) { const c = bw * (i + 0.5), p = vans[i] === 'P'; estVan(x, ex, P, c, p ? 0 : 0.95, p ? 1.75 : 1.6, p ? 3.35 : 2.35, p, R() < 0.5 ? 0.8 : 0); if (!(alto && i === 2)) estVan(x, ex, P, c, 5.35, 1.15, 1.95, false, R() < 0.25 ? 0.7 : 0); }
    if (alto) { for (let i = 0; i < 6; i++) estVan(x, ex, P, w / 2 + (i - 2.5) * 2.3, 9.25, 0.95, 1.55, false, 0); shield(x, P, w / 2, 6.6, 1.9, '#a3957c'); shield(x, P, w / 2, 6.6, 1.25, '#7d705a'); }
    ashlar(x, P, 0, 0, w, 0.55, [150, 137, 112], 0.55, { long: true }); ashlar(x, P, 0, 4.15, w, 0.6, [156, 143, 118], 0.3, { long: true }); ashlar(x, P, 0, H - 0.55, w, 0.55, [156, 143, 118], 0.28, { long: true });
    for (const a of [0, w - 0.75]) ashlar(x, P, a, 0, 0.75, H, [156, 143, 118], 0.5);
    x.fillStyle = '#6b1f1c'; x.fillRect(P.X(w * 0.4), 0, P.S(0.1), P.H);    // baixante
    for (const [t, c, y, a, h, cor] of letreiros || []) { x.fillStyle = cor; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 ${P.S(h)}px Barlow, sans-serif`; x.fillText(t, P.X(c), P.Y(y), P.S(a)); }
  }, { emissive: true, normal: 1 }), 0.9);
}

function buildEstacion(B, scene) {
  const vila = _rng; _rng = mulberry32(1883);   // azar propio: o resto da vila non cambia
  const gra = new Batch(std({ map: TEX.stone, normalMap: TEX.stoneN, color: new THREE.Color(1.1, 0.98, 0.8), roughness: 0.9 }));
  const pon = (sx, sy, sz, x, y, z, ry = 0) => { const g = boxGeo(sx, sy, sz, [3, 3]); xform(g, x, y, z, ry); gra.add(g); };
  const branco = std({ color: 0x94938e, roughness: 0.92 }), tella = (w, d, h, x, y, z) => { const r = hipRoof(w, d, h, 4, 0.55); xform(r, x, y, z); B.tile.add(r); };
  ESTACION.forEach(([z0, z1, x0, H, vans], i) => { const w = z1 - z0, d = EST_FONDO - x0, cx = x0 + d / 2, cz = (z0 + z1) / 2, alto = H > 10;
    const praza = estAlzado(w, H, vans, i === 1 ? [['MUSEO', w * 0.6 - 0.05, 2.7, 1.5, 0.42, '#8a5a2a'], ['DO XOGUETE', w * 0.6 - 0.05, 2.3, 1.5, 0.24, '#8a5a2a']] : null), anden = i > 3 ? null : estAlzado(w, H, vans);
    if (anden) ESTACION[i].anden = anden; const mb = anden || ESTACION[6 - i].anden;
    elevBox(scene, d, H, w, { nx: praza, px: mb }, cx, 0, cz, 0, branco); tella(d, w, alto ? 3.4 : 2.7, cx, H, cz); addBoxCol(x0, z0, EST_FONDO, z1, H + 4, 'estacion');
    // esquinais, zócalo, banda e cornixa en volume, nas dúas caras longas
    for (const [xf, s] of [[x0, -1], [EST_FONDO, 1]]) { pon(0.16, 0.55, w, xf + s * 0.05, 0.27, cz); pon(0.24, 0.3, w + 0.1, xf + s * 0.09, 4.5, cz); pon(0.14, 0.32, w + 0.06, xf + s * 0.05, 4.2, cz); pon(0.42, 0.24, w + 0.3, xf + s * 0.16, H - 0.1, cz); pon(0.22, 0.32, w + 0.2, xf + s * 0.08, H - 0.38, cz); for (const z of [z0 + 0.37, z1 - 0.37]) pon(0.18, H - 0.5, 0.76, xf + s * 0.05, H / 2, z); }
    if (alto) { for (const z of [z0, z1]) for (const x of [x0, EST_FONDO]) { pon(0.75, 0.9, 0.75, x + (x === x0 ? 0.35 : -0.35), H + 0.45, z + (z === z0 ? 0.35 : -0.35)); const c = new THREE.ConeGeometry(0.42, 1.5, 8); xform(c, x + (x === x0 ? 0.35 : -0.35), H + 1.6, z + (z === z0 ? 0.35 : -0.35)); gra.add(c); }
      for (const z of [cz - 4.6, cz + 4.6]) { pon(0.95, 3.6, 0.95, cx - 1.6, H + 3.2, z); pon(1.3, 0.25, 1.3, cx - 1.6, H + 5, z); const c = new THREE.ConeGeometry(0.95, 0.8, 4); c.rotateY(Math.PI / 4); xform(c, cx - 1.6, H + 5.7, z); B.tile.add(c); for (const a of [-1, 1]) for (const b of [-1, 1]) pon(0.16, 0.35, 0.16, cx - 1.6 + a * 0.4, H + 5.25, z + b * 0.4); } } });
  // letreiro de letras brancas sobre a banda do pavillón, e o do andén
  const letras = (t, w, h, x, y, z, ry) => { const c = cnv(1024, Math.round(1024 * h / w)), q = c.getContext('2d'); q.font = `800 ${c.height * 0.92}px "Barlow Condensed", Barlow, "Arial Narrow", sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#f4f4f0'; q.fillText(t, 512, c.height * 0.53, 1010); const tx = toTex(c, false); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), nightMat(std({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0, alphaTest: 0.4, roughness: 0.5 }), 0, 0.9)); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); };
  letras('MONFORTE DE LEMOS', 9.4, 0.95, 322.02, 4.52, -34.4, -Math.PI / 2); letras('MONFORTE DE LEMOS', 9.4, 0.95, EST_FONDO + 0.3, 7.7 + 1.1, -0.75, Math.PI / 2);
  { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.7), std({ map: textTex('O APEADEIRO', { w: 512, h: 208, bg: '#a62a1e', fg: '#ffd75e', size: 62, border: '#ffd75e' }), roughness: 0.6 })); s.position.set(322.24, 2.75, -23.5); s.rotation.y = -Math.PI / 2; scene.add(s); }
  // marquesiña verde da entrada principal
  { const g = new THREE.CylinderGeometry(1.5, 1.5, 4.6, 12, 1, true, Math.PI, Math.PI / 2); g.rotateX(Math.PI / 2); g.scale(1, 0.75, 1); const m = new THREE.Mesh(g, std({ color: 0x1f5a3a, side: THREE.DoubleSide, roughness: 0.8 })); m.position.set(323.05, 3.45, -0.75); m.castShadow = true; scene.add(m); }
  gra.build(scene); _rng = vila;
}
/* reloxo que marca a hora do xogo, no lado dos andéns */
function buildReloxoEstacion(scene) {
  const cc = cnv(256, 256), clockTex = toTex(cc, false); clockTex.viva = true;
  const drawClock = (hh, mm) => { const x = cc.getContext('2d'); x.clearRect(0, 0, 256, 256); x.fillStyle = '#f6f1e2'; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); x.lineWidth = 10; x.strokeStyle = '#2b2b2b'; x.stroke(); x.fillStyle = '#222'; for (let i = 0; i < 12; i++) { x.save(); x.translate(128, 128); x.rotate(i / 12 * Math.PI * 2); x.fillRect(-3, -110, 6, 18); x.restore(); } const hand = (a, l, w) => { x.save(); x.translate(128, 128); x.rotate(a); x.fillRect(-w / 2, -l, w, l + 10); x.restore(); }; hand((hh % 12 + mm / 60) / 12 * Math.PI * 2, 60, 9); hand(mm / 60 * Math.PI * 2, 95, 6); clockTex.needsUpdate = true; };
  G.drawClock = drawClock; drawClock(10, 10);
  const c = new THREE.Mesh(new THREE.CircleGeometry(0.95, 32), nightMat(std({ map: clockTex, emissiveMap: clockTex, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.5 }), 0, 0.6)); c.position.set(EST_FONDO + 0.12, 6.6, -0.75); c.rotation.y = Math.PI / 2; scene.add(c);
}

/* ---------- praza: adoquín escuro, beirarrúa de lousa con bandas rosadas, colectores e farolas ---------- */
function buildStationPlaza(B, scene) {
  const xf = 322.2, liso = (x0, x1, z0, z1, y, mat, s) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2); const u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / s, p.getZ(i) / s); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m); return m; };
  const of = k => ({ polygonOffset: true, polygonOffsetFactor: k, polygonOffsetUnits: k });
  liso(304, 319, -64, 63, 0.08, std({ map: TEX.cobble, normalMap: TEX.cobbleN, color: 0x7f8286, roughness: 0.8, ...of(-7) }), 2.4);
  const lousa = std({ map: TEX.sidewalk, normalMap: TEX.sidewalkN, color: 0xb9b5b0, roughness: 0.85, ...of(-3) }), rosa = std({ map: TEX.sidewalk, normalMap: TEX.sidewalkN, color: 0xa56e68, roughness: 0.85, ...of(-9) }), amarela = std({ color: 0xc9a32c, roughness: 0.8, ...of(-9) });
  { const g = boxGeo(4.6, 0.3, 127, [3, 3]); xform(g, 321.3, 0, -0.7); B.stone.add(g); addSWRect(319, -64.2, 323.6, 62.8, 0.15); }
  liso(319, 323.6, -64.2, 62.8, 0.155, lousa, 2); for (const [a, b] of [[319.05, 319.5], [321.4, 321.75]]) liso(a, b, -64.2, 62.8, 0.165, rosa, 2); for (let z = -60; z < 62; z += 6) liso(319.5, 322.2, z, z + 0.4, 0.165, rosa, 2);
  liso(318.6, 318.75, -43, 62, 0.095, amarela, 1);
  // prazas de aparcamento en batería, agás diante do pavillón do letreiro e da entrada
  const branca = new THREE.MeshBasicMaterial({ color: 0xd8d8d2, ...of(-9) }); for (let k = 0; k <= 15; k++) { const z = 14 + k * 2.8; if (z < 60) liso(314, 318.4, z, z + 0.1, 0.095, branca, 1); } for (let z = -62; z < -46; z += 2.8) liso(314.5, 318.4, z, z + 0.1, 0.095, branca, 1);
  liso(314, 318.4, 11.3, 13.9, 0.095, std({ color: 0x2f62b8, roughness: 0.8, ...of(-9) }), 1);
  // colectores soterrados: cinco bocas grises con tapa
  for (const [z, cor] of [[-31, '#c9b23a'], [-29.4, '#c9b23a'], [-27.8, '#c9b23a'], [-25, '#b9bcc0'], [-23, '#b9bcc0']]) { const c = boxGeo(0.75, 0.95, 0.85); xform(c, 320, 0.62, z); B.vcol.add(colorize(c, '#4a4d52')); const t = new THREE.CylinderGeometry(0.43, 0.43, 0.75, 10, 1, false, 0, Math.PI); t.rotateZ(Math.PI / 2); xform(t, 320, 1.08, z, Math.PI / 2 * 0); B.vcol.add(colorize(t, '#5a5d62')); const b = boxGeo(0.1, 0.22, 0.6); xform(b, 319.64, 1.12, z, 0, 0, 0.5); B.vcol.add(colorize(b, cor)); addCircCol(320, z, 0.5, 1.4, 'colector'); }
  estMediana(B, liso, branca);
  for (const dz of [-3.9, 2.4]) { const g = new THREE.CylinderGeometry(0.35, 0.3, 0.7, 10); xform(g, xf - 0.2, 0.5, dz); B.vcol.add(colorize(g, '#3b3d40')); const b = new THREE.IcosahedronGeometry(0.42, 1); xform(b, xf - 0.2, 1.1, dz); B.vcol.add(colorize(b, '#2f5a24')); addCircCol(xf - 0.2, dz, 0.4, 1.2, 'macetón'); }
}

/* Os coches van nas prazas pintadas, coa roda antes da raia amarela; quítanse as que o mapa xeraba enriba da beirarrúa e do carril */
function estPrazas() {
  const C = LM.station; G.parking = G.parking.filter(s => { const [x, z] = C.inv(s.x, s.z); return !(x > 303 && x < 326 && z > -76 && z < 66); });
  const pon = (z, i) => { if (cenHash(i, 57) < 0.6) { const [x, y] = C.pt(316.1, z); G.parking.push({ x, z: y, yaw: C.yaw(cenHash(i, 58) < 0.75 ? Math.PI / 2 : -Math.PI / 2) }); } };
  for (let k = 0; k < 15; k++) pon(15.45 + k * 2.8, k); for (let k = 0; k < 5; k++) pon(-60.55 + k * 2.8, 20 + k);
}

/* ---------- o medio da praza: catro farolas clásicas de catro focos e xardineiras longas con abetos ----------
   Van na franxa que deixan libre os dous carrís; entre a terceira e a cuarta queda a entrada da glorieta. */
const EST_MEDIO = { x: 311.3, farolas: [27, 0, -26.5, -45], xardineiras: [[32.5, 44], [7, 20.5], [-20, -6], [-53.2, -48.2]] };
function estFarola(B, x, z) {
  const azul = '#34548f', claro = '#b9bbb4', gris = '#a7aba9', p = (g, cor) => { g.translate(x, 0, z); B.vcol.add(colorize(g, cor)); }, cil = (a, b, h, y, cor, n = 8) => { const g = new THREE.CylinderGeometry(a, b, h, n); g.rotateY(Math.PI / n); g.translate(0, y + h / 2, 0); p(g, cor); };
  { const g = new THREE.CylinderGeometry(0.98, 1.04, 0.24, 14); g.scale(1, 1, 1.25); g.translate(0, 0.12, 0); p(g, '#85827a'); }
  cil(0.62, 0.68, 0.5, 0.22, '#2f4a7c'); cil(0.52, 0.62, 0.1, 0.72, '#6d7580');
  // dous corpos acanalados: alma clara e oito costelas azuis, máis anchas no de abaixo
  for (const [r, y, h, w] of [[0.4, 0.82, 1.2, 0.17], [0.29, 2.0, 2.35, 0.125]]) { cil(r, r, h, y, claro); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, b = boxGeo(w, h, 0.12); b.translate(0, y + h / 2, r + 0.02); b.rotateY(a); p(b, azul); const t = boxGeo(w * 0.8, 0.12, 0.1); t.rotateX(-0.6); t.translate(0, y + h + 0.03, r); t.rotateY(a); p(t, azul); } }
  cil(0.31, 0.33, 0.08, 4.35, '#7f8a98'); cil(0.13, 0.19, 3.5, 4.4, gris); cil(0.17, 0.17, 0.06, 6.3, '#c3c6c4'); cil(0.21, 0.17, 0.5, 7.85, gris); cil(0.3, 0.24, 0.14, 8.3, '#9a9f9e', 12); cil(0.13, 0.17, 0.75, 8.4, gris); cil(0.08, 0.1, 0.25, 9.1, '#8d9291');
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 + Math.PI / 4, q = g => { g.rotateY(a); return g; };
    // brazo en curva de ese: baixa un pouco, sobe e remata plano
    const C = [[0.12, 8.42], [0.42, 8.46], [0.72, 8.78], [0.98, 9.2], [1.28, 9.38]]; for (let i = 1; i < C.length; i++) { const [r0, y0] = C[i - 1], [r1, y1] = C[i], l = Math.hypot(r1 - r0, y1 - y0), b = boxGeo(0.17, 0.2, l + 0.05); b.rotateX(-Math.atan2(y1 - y0, r1 - r0)); b.translate(0, (y0 + y1) / 2, (r0 + r1) / 2); p(q(b), i % 2 ? '#a4a8a5' : '#969b99'); }
    const c = (w, h, y, cor) => { const b = boxGeo(w, h, w); b.translate(0, y + h / 2, 1.45); p(q(b), cor); }; c(0.36, 0.62, 8.98, '#3a5c98'); c(0.42, 0.14, 9.6, '#8f9290'); c(0.3, 0.07, 8.88, '#2c4577'); c(0.24, 0.07, 8.78, '#2c4577'); c(0.06, 0.16, 8.64, '#54585a');
    const s = new THREE.SphereGeometry(0.42, 12, 5, 0, 6.2832, 0, Math.PI / 2); s.scale(1, 0.85, 1); s.translate(0, 8.3, 1.45); p(q(s), '#4c4f50'); const an = new THREE.CylinderGeometry(0.45, 0.45, 0.07, 12); an.translate(0, 8.29, 1.45); p(q(an), '#3b3e40');
    const l = new THREE.SphereGeometry(0.37, 12, 4, 0, 6.2832, Math.PI / 2, Math.PI / 2); l.scale(1, 0.5, 1); l.translate(0, 8.26, 1.45); q(l); l.translate(x, 0, z); B.white.add(l);
  }
  pushLamp({ x, y: 8.2, z }); addCircCol(x, z, 0.72, 9.4, 'farola');
}
function estMediana(B, liso, branca) {
  const M = EST_MEDIO, x = M.x, w = 0.95; for (const z of M.farolas) estFarola(B, x, z);
  for (let k = 0; k < 9; k++) if (k !== 4) liso(305.2 + k * 1.45, 305.95 + k * 1.45, -4.6, -2.2, 0.095, branca, 1);      // paso de peóns á beira da segunda farola
  const cor = new THREE.Color();
  for (const [z0, z1] of M.xardineiras) {
    const l = z1 - z0, m = (z0 + z1) / 2, S = (r, y0, y1, c, lote) => { const f = new THREE.Shape(), a = l / 2 - w; f.moveTo(-r, -a); f.absarc(0, -a, r, Math.PI, 2 * Math.PI, false); f.absarc(0, a, r, 0, Math.PI, false); const g = new THREE.ExtrudeGeometry(f, { depth: y1 - y0, bevelEnabled: false, curveSegments: 7 }); g.rotateX(-Math.PI / 2); g.translate(x, y0, m); lote.add(colorize(g, c)); };
    S(w, -0.1, 0.3, '#8b8982', B.vcol); S(w - 0.17, 0.3, 0.33, '#7a5a3e', B.vcol); addBoxCol(x - w, z0, x + w, z1, 0.32, 'xardineira');
    const n = Math.max(2, Math.round((l - 2.2) / 3.1)); for (let i = 0; i < n; i++) { const z = z0 + 1.7 + (l - 3.4) * i / (n - 1), [a, b] = fpt(x + (cenHash(i, z, 1) - 0.5) * 0.3, z), h = cenHash(i, z, 2), t = cenHash(i, z, 3), s = 0.5 + h * 0.13; if (ARB_TON.cedro) ARB_TON.cedro(cor, h, t); else cor.setHSL(0.3 + h * 0.05, 0.34, 0.25 + t * 0.06).convertSRGBToLinear(); arbore('cedro', a, terrainH(a, b) + 1.15, b, s, t * 6.28, cor.clone(), s * (1.15 + t * 0.25)); { const g = new THREE.CylinderGeometry(0.13, 0.19, 2.1, 7); g.translate(x + (cenHash(i, z, 1) - 0.5) * 0.3, 1.2, z); B.vcol.add(colorize(g, '#5d4a3c')); } addCircCol0(a, b, 0.22, 6, 'abeto'); }
    for (let i = 0; i < l / 1.5; i++) { const z = z0 + 0.7 + i * 1.5; if (z > z1 - 0.5) break; const h = cenHash(i, z, 7), [a, b] = fpt(x + (h - 0.5) * 0.7, z), s = 0.3 + h * 0.18; cor.setHSL(0.24 + h * 0.08, 0.4, 0.26 + cenHash(i, z, 8) * 0.1).convertSRGBToLinear(); arbore('mata', a, terrainH(a, b) + 0.42, b, s, h * 6, cor.clone(), s * 0.9); }
  }
}
