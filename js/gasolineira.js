'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Gasolineira de Doutor Casares, fronte á casa vermella do 211
   Marquesiña azul noite de cinco lados con teito de lamas, dúas illas de surtidores, tenda
   baixa pegada ás casas, tótem de prezos nunha illa de bordo amarelo e chan de formigón gretado.
   Forma segundo a foto de Oscar; nomes, cores e logotipos INVENTADOS (ROTULOS, comercios.js).
   Marco LM.gasolineira: fachada da tenda en z = 0 mirando ao cruce; x corre de oeste a leste.
   ========================================================== */
const GASOL = {
  teito: [[3.4, 11.4], [16.4, 11.4], [22.3, 3.6], [20.3, -0.25], [1.2, -0.25]], y0: 4.75, y1: 5.25, y2: 6.3,   // planta da marquesiña; teito, faldrón branco e franxa escura
  illas: [3.95, 7.9], col: [7, 14.6], bombas: [9.3, 12.2], totem: [455.3, -482.2],
  // explanada en metros do mapa: das beirarrúas á tenda e ás medianeiras
  chan: [[452.5, -503.4], [447.1, -487.2], [443.6, -476.6], [452.9, -480.6], [462.6, -485.1], [473.7, -490.5], [477.4, -492.4], [471.9, -503.4], [468.2, -510.6], [466.9, -510.2], [463.4, -500.8], [453.7, -504.3]],
  marca: { noite: '#0e1826', auga: '#19a398', lua: '#f3e7b4', branco: '#eef0ee' },
};
{ const b = OSM.bldgs.find(q => q.cat && q.lv === 1 && inPoly(460, -506, q.p)) || OSM.bldgs.find(q => q.cat && inPoly(460, -506, q.p)); if (b) b.modelo = 1; }   // a tenda ten modelo propio

/* emblema: pinga de auga con lúa minguante e dúas ondas */
function gasolEmblema(x, cx, cy, r) {
  const M = GASOL.marca; x.save(); x.translate(cx, cy); x.beginPath(); x.moveTo(0, -r * 1.25); x.bezierCurveTo(r * 0.35, -r * 0.6, r * 0.95, -r * 0.2, r * 0.95, r * 0.3); x.arc(0, r * 0.3, r * 0.95, 0, Math.PI); x.bezierCurveTo(-r * 0.95, -r * 0.2, -r * 0.35, -r * 0.6, 0, -r * 1.25); x.closePath(); x.fillStyle = M.auga; x.fill(); x.clip();
  x.fillStyle = M.lua; x.beginPath(); x.arc(0, r * 0.12, r * 0.5, 0, 7); x.fill(); x.fillStyle = M.auga; x.beginPath(); x.arc(r * 0.24, r * 0.02, r * 0.44, 0, 7); x.fill();
  x.fillStyle = M.branco; for (const [y, h] of [[0.72, 0.13], [0.98, 0.13]]) { x.beginPath(); for (let k = 0; k <= 20; k++) x.lineTo(-r + k * r / 10, r * (y + 0.07 * Math.sin(k * 0.95))); for (let k = 20; k >= 0; k--) x.lineTo(-r + k * r / 10, r * (y + h + 0.07 * Math.sin(k * 0.95))); x.fill(); } x.restore();
}
const gasolMat = (c, k = 0.9, o = {}) => { const map = toTex(c, false); return nightMat(std({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.04, roughness: 0.55, ...o }), 0.04, k); };
/* franxa da marquesiña: emblema e nome, ou só cor */
function gasolFranxa(l, h, nome) {
  const k = 60, c = cnv(l * k, h * k), x = c.getContext('2d'), M = GASOL.marca; x.fillStyle = M.noite; x.fillRect(0, 0, c.width, c.height); x.fillStyle = M.auga; x.fillRect(0, c.height - 5, c.width, 5);
  if (nome) { gasolEmblema(x, k * 1.05, c.height * 0.5, c.height * 0.36); x.fillStyle = M.branco; x.textBaseline = 'middle'; x.font = `900 italic ${c.height * 0.66}px "Big Shoulders Display", "Arial Narrow", Impact, sans-serif`; x.fillText(ROTULOS.gasolineira, k * 2.1, c.height * 0.53, c.width - k * 2.8); }
  return gasolMat(c, 0.75);
}
/* tótem de prezos: dúas caras iguais */
function gasolTotem() {
  const c = cnv(220, 768), x = c.getContext('2d'), M = GASOL.marca, T = (t, a, b, s, col, al = 'left', f = '700') => { x.fillStyle = col; x.textAlign = al; x.textBaseline = 'middle'; x.font = `${f} ${s}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`; x.fillText(t, a, b, 200); };
  x.fillStyle = M.noite; x.fillRect(0, 0, 220, 768); gasolEmblema(x, 110, 72, 38); T(ROTULOS.gasolineira, 110, 146, 40, M.branco, 'center', '900 italic');
  x.fillStyle = M.auga; x.fillRect(16, 182, 188, 44); T(ROTULOS.tendaGas, 110, 205, 25, M.branco, 'center', '800'); x.fillStyle = '#27405c'; x.fillRect(16, 236, 188, 34); T('LAVADO · AIRE · AUGA', 110, 254, 19, '#dfe8ee', 'center');
  [['SEN CHUMBO 95', '1,529'], ['SEN CHUMBO 98', '1,679'], ['GASÓLEO A', '1,449'], ['GASÓLEO +', '1,539']].forEach(([n, p], i) => { const y = 312 + i * 66; x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(16, y + 29, 188, 2); x.fillStyle = [M.auga, '#4f7fc0', '#d8b43c', '#7a9a4a'][i]; x.fillRect(16, y - 17, 10, 34); T(n, 34, y, 19, '#dfe6ea'); x.fillStyle = '#05080c'; x.fillRect(142, y - 18, 64, 36); T(p, 202, y + 1, 31, '#ffd27a', 'right', '800'); });
  T('ABERTO 6 A 23 h', 110, 586, 23, '#ffd27a', 'center'); for (let k = 0; k < 8; k++) { const a = 22 + (k % 4) * 46, b = 622 + (k >> 2) * 42; x.fillStyle = ['#e9ebe8', '#3a5f8a', '#e9ebe8', '#8a6a3a', '#4a7a5a', '#e9ebe8', '#6a4a7a', '#e9ebe8'][k]; x.fillRect(a, b, 38, 32); x.fillStyle = 'rgba(20,30,40,.45)'; x.fillRect(a + 7, b + 8, 24, 5); x.fillRect(a + 7, b + 18, 16, 5); }
  return gasolMat(c, 0.85);
}
/* formigón gretado da explanada (9 × 9 m) */
function gasolChan() {
  const S = 1024, c = cnv(S, S), x = c.getContext('2d'); x.fillStyle = '#8b8982'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 26; i++) { const a = R() * S, b = R() * S, r = RR(40, 200); for (const o of [-S, 0, S]) for (const q of [-S, 0, S]) { const g = x.createRadialGradient(a + o, b + q, 0, a + o, b + q, r); g.addColorStop(0, i % 3 ? 'rgba(46,43,38,.13)' : 'rgba(205,198,182,.16)'); g.addColorStop(1, 'rgba(90,88,80,0)'); x.fillStyle = g; x.fillRect(a + o - r, b + q - r, 2 * r, 2 * r); } }
  for (let i = 0; i < 26000; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '232,226,212' : '30,28,24'},${R() * 0.14})`; x.fillRect(R() * S, R() * S, RR(1, 3), RR(1, 3)); }
  x.lineJoin = 'round'; const greta = (a, b, an, n, w) => { const P = [[a, b]]; for (let k = 0; k < n; k++) { an += RR(-0.55, 0.55); a += Math.cos(an) * RR(14, 34); b += Math.sin(an) * RR(14, 34); P.push([a, b]); if (w > 1.4 && R() < 0.12) greta(a, b, an + (R() < 0.5 ? 1 : -1) * RR(0.6, 1.3), RI(4, 12), w * 0.55); }
    for (const o of [-S, 0, S]) for (const q of [-S, 0, S]) for (const [d, col, lw] of [[1, 'rgba(210,205,190,.25)', w], [0, 'rgba(34,31,26,.62)', w]]) { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); P.forEach(([u, v]) => x.lineTo(u + o + d, v + q + d)); x.stroke(); } };
  for (let i = 0; i < 9; i++) greta(R() * S, R() * S, R() * 6.28, RI(14, 34), RR(1.5, 3)); x.fillStyle = 'rgba(40,37,31,.5)'; x.fillRect(0, 0, S, 3); x.fillRect(0, 0, 3, S); x.fillRect(S / 2, 0, 2.5, S);
  return { map: toTex(c) };
}

function buildGasolineira(B, scene) {
  const vila = _rng; _rng = mulberry32(5107);
  const F = LM.gasolineira = frameAt(0, 0, 453.7, -504.3, -Math.atan2(0.332, 0.943)), C = GASOL.marca, of = k => ({ polygonOffset: true, polygonOffsetFactor: k, polygonOffsetUnits: k });
  const W0 = { pt: (x, z) => [x, z] }, chan = new Batch(std({ ...gasolChan(), color: 0xc9c5bb, roughness: 0.95, ...of(-4) }), { cast: false }), M = { chapa: loteChapa(), vidro: loteVidro() };
  G.namedZones.push({ n: 'Gasolineira ' + ROTULOS.gasolineira, p: GASOL.chan });
  (G.semArbores = G.semArbores || []).push(GASOL.chan);
  chanCosta(W0, GASOL.chan, chan, 0.075, 9, 3);
  // marcas do chan: frechas brancas gastadas, tapas e parche de formigón máis escuro
  { const c = cnv(1024, 256), x = c.getContext('2d'); x.fillStyle = 'rgba(232,232,224,.86)'; x.beginPath(); [[6, 118], [180, 118], [180, 84], [250, 128], [180, 172], [180, 138], [6, 138]].forEach(q => x.lineTo(...q)); x.fill(); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(0,0,0,${R() * 0.8})`; x.fillRect(R() * 256, 80 + R() * 96, RR(1, 7), RR(1, 3)); } x.globalCompositeOperation = 'source-over';
    x.fillStyle = 'rgba(70,68,62,.55)'; x.fillRect(262, 6, 244, 244); x.fillStyle = '#34342f'; x.beginPath(); x.arc(384, 128, 84, 0, 7); x.fill(); x.strokeStyle = '#77756c'; x.lineWidth = 6; x.stroke(); x.fillStyle = '#5d5b53'; for (let a = -70; a <= 70; a += 20) for (let b = -70; b <= 70; b += 20) if (a * a + b * b < 5000) x.fillRect(384 + a - 6, 128 + b - 6, 12, 12);
    x.fillStyle = '#4a3f37'; x.fillRect(530, 60, 220, 136); x.strokeStyle = '#8a8478'; x.lineWidth = 6; x.strokeRect(533, 63, 214, 130); x.fillStyle = '#6a5c50'; for (let a = 0; a < 13; a++) x.fillRect(546 + a * 15.5, 74, 7, 108);
    x.fillStyle = 'rgba(28,25,21,.30)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.ellipse(896 + RR(-60, 60), 128 + RR(-50, 50), RR(8, 44), RR(5, 24), R() * 3, 0, 7); x.fill(); }
    const lam = new Batch(std({ map: toTex(c, false), transparent: true, depthWrite: false, roughness: 0.9, ...of(-8) }), { cast: false }), peza = (x0, z0, an, l, w, a, b) => { const g = new THREE.PlaneGeometry(l, w, Math.ceil(l / 2), 1); g.rotateX(-Math.PI / 2); const t = g.attributes.uv; for (let i = 0; i < t.count; i++) t.setX(i, a + t.getX(i) * (b - a)); g.rotateY(an); g.translate(x0, 0, z0); g.rotateY(F.rot); g.translate(F.ox, 0, F.oz); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, terrainH(p.getX(i), p.getZ(i)) + 0.1); lam.add(g); };
    for (const [x0, z0, an] of [[19.6, 9.4, Math.PI - 0.25], [20.6, 6, Math.PI], [19.4, 2.2, Math.PI + 0.12], [14.6, 13.2, Math.PI + 0.1], [2.6, 5.9, Math.PI], [2.4, 2.4, Math.PI]]) peza(x0, z0, an, 3.8, 1.9, 0, 0.25);
    for (const [x0, z0] of [[17.6, 8.2], [19.2, 1.2], [4.2, 9.6]]) peza(x0, z0, 0.3, 1.9, 1.9, 0.255, 0.495); for (const [x0, z0, an] of [[21.6, 8, 0.2], [15.5, 1.9, 0], [6.4, 12.3, 0]]) peza(x0, z0, an, 1.1, 1, 0.515, 0.735); for (const [x0, z0] of [[9.2, 5.9], [12.4, 5.9], [9.6, 2.4], [12.3, 9.7]]) peza(x0, z0, z0, 3, 1.8, 0.77, 0.98); lam.build(scene); }
  rixido(Object.assign({}, B, M), scene, F, 11, 6, (L, g) => { gasolMarquesina(L, g); gasolTenda(L, g); });
  // tótem na illa entre os dous carrís do cruce
  { const [x, z] = GASOL.totem, T = LM.totem = frameAt(0, 0, x, z, F.rot + 0.95); rixido(B, scene, T, 0, 0, (L, g) => { const b = (sx, sy, sz, a, y, c, col) => { const q = boxGeo(sx, sy, sz); xform(q, a, y, c); L.vcol.add(colorize(q, col)); };
      const illa = (r, y, h, k, col) => { const s = new THREE.Shape(); s.absellipse(0, 0, 2 * k, 1.05 * r, 0, 6.2832); const q = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 14 }); q.rotateX(-Math.PI / 2); q.translate(0, y, 0); L.vcol.add(colorize(q, col)); }; illa(1, -0.2, 0.36, 1, '#b8962e'); illa(0.84, 0, 0.175, 0.92, '#8e8a80');
      b(1.95, 7, 0.42, 0, 3.6, 0, C.noite); b(2.02, 0.1, 0.5, 0, 7.12, 0, C.auga); b(2.1, 0.3, 0.6, 0, 0.3, 0, '#2a2d31'); const m = gasolTotem(); for (const s of [-1, 1]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 6.46), m); q.position.set(0, 3.8, s * 0.216); q.rotation.y = s > 0 ? 0 : Math.PI; g.add(q); }
      // panel pequeno de avisos e papeleira
      b(0.06, 2.7, 0.06, 1.55, 1.4, 0, '#777b7d'); b(0.7, 1.05, 0.05, 1.55, 2.3, 0, C.auga); b(0.56, 0.3, 0.07, 1.55, 2.52, 0, C.lua); b(0.5, 0.1, 0.07, 1.55, 2.15, 0, C.branco); addBoxCol(-1, -0.25, 1, 0.25, 7.2, 'totem', -1); }); addSWRect(x - 1, z - 0.8, x + 1, z + 0.8, 0.17); }
  // un coche repostando, coma na foto
  { const pon = (b, g, x, z, col) => { const [a, c] = F.pt(x, z); g.rotateY(F.rot); g.translate(a, terrainH(a, c), c); relRigid(g, a, c); b.add(col ? colorize(g, col) : g); }; cocheFixo(B, M, F, pon, 11.2, 5.95, -Math.PI / 2, 1, 0.08); }
  for (const b of [chan, M.chapa, M.vidro]) b.build(scene); _rng = vila;
}

function gasolMarquesina(B, scene) {
  const { teito: P, y0, y1, y2, illas, col, bombas, marca: C } = GASOL, vc = (sx, sy, sz, x, y, z, c, ry = 0) => { const g = boxGeo(sx, sy, sz); xform(g, x, y, z, ry); B.vcol.add(colorize(g, c)); };
  const placa = (Q, a, b, c) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(Q.map(([x, z]) => new THREE.Vector2(x, -z))), { depth: b - a, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, a, 0); if (c) B.vcol.add(colorize(g, c)); return g; };
  addTeito(P, y0, y2, fpt(11, 6));
  const cx = 12.5, cz = 4.8, dentro = k => P.map(([x, z]) => [cx + (x - cx) * k, cz + (z - cz) * k]);
  placa(P, y1, y2, C.noite); placa(dentro(0.985), y0 + 0.01, y1, '#dcdedb'); placa(dentro(0.99), y2, y2 + 0.04, '#8b8f92');
  // teito de lamas brancas con luces encaixadas
  { const c = cnv(512, 512), x = c.getContext('2d'), e = cnv(512, 512), y = e.getContext('2d'); x.fillStyle = '#e3e4e0'; x.fillRect(0, 0, 512, 512); for (let k = 0; k < 20; k++) { x.fillStyle = 'rgba(40,46,50,.34)'; x.fillRect(0, k * 25.6, 512, 2.4); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(0, k * 25.6 + 3, 512, 2); } for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(90,84,70,${R() * 0.07})`; x.fillRect(R() * 512, RI(0, 19) * 25.6 + 3, RR(40, 300), 22); }
    y.fillStyle = '#2b2a24'; y.fillRect(0, 0, 512, 512); x.fillStyle = '#6b6f70'; x.fillRect(222, 230, 68, 52); x.fillStyle = '#fbfaf2'; x.fillRect(229, 237, 54, 38); y.fillStyle = '#fff'; y.fillRect(229, 237, 54, 38);
    const g = new THREE.ShapeGeometry(new THREE.Shape(dentro(0.985).map(([a, b]) => new THREE.Vector2(a, b)))), t = g.attributes.uv; for (let i = 0; i < t.count; i++) t.setXY(i, t.getX(i) / 4, t.getY(i) / 4); g.rotateX(Math.PI / 2); g.translate(0, y0, 0); const m = new THREE.Mesh(g, nightMat(std({ map: toTex(c), emissiveMap: toTex(e), emissive: 0xfff2d8, emissiveIntensity: 0.12, roughness: 0.6 }), 0.12, 2.1)); m.receiveShadow = true; scene.add(m); }
  // faldrón branco con lamas verticais e franxa escura cos rótulos nas caras que dan ás rúas
  P.forEach((a, i) => { const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, nx = Math.sin(ry), nz = Math.cos(ry); for (let u = 0.25; u < l; u += 0.25) vc(0.025, y1 - y0, 0.02, a[0] + (b[0] - a[0]) * u / l - nx * 0.07, (y0 + y1) / 2, a[1] + (b[1] - a[1]) * u / l - nz * 0.07, '#a6aaaa', ry);
    if (i > 1 && i < 4) return; const m = new THREE.Mesh(new THREE.PlaneGeometry(l, y2 - y1), gasolFranxa(l, y2 - y1, true)); m.position.set(mx + nx * 0.025, (y1 + y2) / 2, mz + nz * 0.025); m.rotation.y = ry; scene.add(m); });
  // columnas cadradas cos seus carteis, illas de bordo amarelo e surtidores
  const cartel = (() => { const c = cnv(64, 320), x = c.getContext('2d'); x.fillStyle = '#e9eae6'; x.fillRect(0, 0, 64, 320); gasolEmblema(x, 32, 40, 14); x.fillStyle = '#7d8688'; for (const y of [70, 80]) x.fillRect(12, y, 40, 4); x.fillStyle = C.noite; x.fillRect(4, 104, 27, 20); x.fillStyle = '#d99a3c'; x.fillRect(33, 104, 27, 20); x.fillStyle = C.auga; x.fillRect(4, 140, 56, 40); x.fillStyle = C.branco; x.fillRect(10, 148, 34, 6); x.fillRect(10, 160, 24, 6); x.fillStyle = C.lua; x.fillRect(4, 188, 56, 34); x.fillStyle = '#51605f'; x.fillRect(10, 196, 40, 5); x.fillRect(10, 206, 30, 5); return std({ map: toTex(c, false), roughness: 0.6 }); })();
  const dial = (() => { const c = cnv(128, 96), x = c.getContext('2d'); x.fillStyle = '#10161b'; x.fillRect(0, 0, 128, 96); x.fillStyle = '#b8c9b0'; x.fillRect(8, 8, 112, 50); x.fillStyle = '#1d2a20'; x.font = '700 22px "Courier New", monospace'; x.textAlign = 'right'; x.fillText('20,00', 114, 30); x.fillText('13,08', 114, 52); ['#19a398', '#4f7fc0', '#d8b43c'].forEach((q, i) => { x.fillStyle = q; x.fillRect(10 + i * 38, 66, 32, 22); }); return gasolMat(c, 0.7); })();
  for (const z of illas) { vc(11.4, 0.3, 1.15, 10.8, 0.02, z, '#b8962e'); vc(11.2, 0.3, 0.95, 10.8, 0.035, z, '#99958b'); addSWRect(5.1, z - 0.57, 16.5, z + 0.57, 0.17);
    for (const x of col) { vc(0.52, y0, 0.52, x, y0 / 2, z, '#dfe0dc'); vc(0.6, 0.3, 0.6, x, 0.28, z, '#55595b'); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 2.1), cartel); m.position.set(x + s * 0.266, 1.55, z); m.rotation.y = s * Math.PI / 2; scene.add(m); } addCircCol(x, z, 0.36, y0, 'columna'); }
    for (const x of bombas) { vc(0.95, 1.7, 0.5, x, 1.02, z, '#d9dbd8'); vc(0.97, 0.42, 0.52, x, 0.5, z, C.noite); vc(1.0, 0.36, 0.55, x, 2.05, z, C.noite); vc(1.0, 0.05, 0.56, x, 1.86, z, C.auga); addBoxCol(x - 0.5, z - 0.28, x + 0.5, z + 0.28, 2.2, 'surtidor');
      for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.4), dial); m.position.set(x - 0.14, 1.5, z + s * 0.256); m.rotation.y = s > 0 ? 0 : Math.PI; scene.add(m);
        for (let k = 0; k < 3; k++) { const u = x - 0.3 + k * 0.17, c = ['#19a398', '#4f7fc0', '#d8b43c'][k]; vc(0.09, 0.28, 0.1, u, 1.08, z + s * 0.28, '#1b1e20'); vc(0.05, 0.1, 0.13, u, 1.2, z + s * 0.31, c); }
        const q = new THREE.CatmullRomCurve3([[0.46, 1.85, 0.2], [0.56, 1.2, 0.36], [0.5, 0.45, 0.38], [0.28, 0.55, 0.34], [0.06, 1.0, 0.3]].map(([a, b, d]) => new THREE.Vector3(x + a, b, z + s * d))); B.vcol.add(colorize(new THREE.TubeGeometry(q, 12, 0.02, 5), '#16181a')); } }
    vc(0.5, 0.85, 0.5, 5.75, 0.6, z, '#4b5358'); vc(0.52, 0.05, 0.52, 5.75, 1.04, z, C.auga); vc(0.3, 0.55, 0.3, 15.7, 0.45, z, '#a5312b'); }
  pushLamp({ x: 10.8, y: y0 - 0.2, z: 5.9 }); pushLamp({ x: 17, y: y0 - 0.2, z: 5 });
}

function gasolTenda(B, scene) {
  const { marca: C } = GASOL, H = 4.55, w = 10.3, vc = (sx, sy, sz, x, y, z, c, ry = 0) => { const g = boxGeo(sx, sy, sz); xform(g, x, y, z, ry); B.vcol.add(colorize(g, c)); };
  const cor = '#cfccc2'; vc(w, H + 1.2, 5.2, w / 2, (H - 1.2) / 2, -2.6, cor); vc(w - 1.6, H + 1.2, 4.7, (w + 1.6) / 2, (H - 1.2) / 2, -7.5, cor); vc(w + 0.1, 0.16, 5.3, w / 2, H + 0.05, -2.6, '#8d8f8e'); vc(w - 1.5, 0.16, 4.75, (w + 1.6) / 2, H + 0.05, -7.5, '#8d8f8e');
  addBoxCol(0, -5.2, w, 0, H + 4, 'tenda'); addBoxCol(1.6, -9.9, w, -5.2, H + 4, 'tenda');
  // fachada: caixa acristalada, taboleiro, porta corredía e escaparate grande
  const k = 72, c = cnv(w * k, H * k), x = c.getContext('2d'), e = cnv(w * k, H * k), y = e.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0, 0, e.width, e.height);
  const Q = (a, b, u, v, col, luz) => { x.fillStyle = col; x.fillRect(a * k, (H - b - v) * k, u * k, v * k); if (luz !== undefined) { y.fillStyle = luz; y.fillRect(a * k, (H - b - v) * k, u * k, v * k); } }, T = (t, a, b, s, col, m, al = 'center') => { for (const [q, f] of [[x, col], [y, col]]) { q.fillStyle = f; q.textAlign = al; q.textBaseline = 'middle'; q.font = `800 ${s * k}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`; q.fillText(t, a * k, (H - b) * k, m * k); } };
  Q(0, 0, w, H, cor); for (let i = 0; i < 900; i++) Q(R() * w, R() * H, 0.03, 0.03 + R() * 0.12, `rgba(60,54,40,${R() * 0.09})`); Q(0, 0, w, 0.22, '#6c6a63');
  const vidro = (a, b, u, v) => { const g = x.createLinearGradient(a * k, 0, (a + u) * k, c.height); g.addColorStop(0, '#2c3a42'); g.addColorStop(0.5, '#566a70'); g.addColorStop(1, '#27333a'); x.fillStyle = g; x.fillRect(a * k, (H - b - v) * k, u * k, v * k); y.fillStyle = 'rgba(255,226,176,.42)'; y.fillRect(a * k, (H - b - v) * k, u * k, v * k); };
  vidro(0.08, 0.2, 2.7, 2.75); for (const u of [0.05, 0.72, 1.4, 2.08, 2.74]) Q(u, 0.2, 0.07, 2.78, '#23282d', '#000'); for (const v of [0.2, 1.1, 2.92]) Q(0.05, v, 2.76, 0.07, '#23282d', '#000');
  Q(3.05, 0.45, 0.85, 2.2, '#20262c', '#111'); Q(3.12, 1.55, 0.71, 1.0, C.auga, '#0c4a44'); Q(3.2, 1.7, 0.55, 0.3, C.lua); Q(3.12, 0.55, 0.71, 0.9, '#c9a878'); Q(3.25, 0.7, 0.45, 0.4, '#7a4a2a');
  Q(4.15, 0.05, 1.95, 2.75, '#a9adad'); for (const a of [4.24, 5.15]) { vidro(a, 0.12, 0.86, 2.4); for (let q = 0; q < 5; q++) { Q(a + 0.08, 0.4 + q * 0.38, 0.7, 0.04, '#d9d4c4', '#4a4436'); for (let j = 0; j < 6; j++) Q(a + 0.1 + j * 0.11, 0.44 + q * 0.38, 0.08, 0.14 + (j * 7 % 5) * 0.025, ['#a8483a', '#c9a23a', '#4a7a8a', '#6a8a4a', '#d9d4c4'][(j + q * 2) % 5], '#5a4a36'); } } Q(5.09, 0.12, 0.07, 2.4, '#d5d8d6', '#111'); Q(4.15, 2.58, 1.95, 0.22, '#d5d8d6', '#222'); T('ENTRADA', 5.12, 2.69, 0.15, '#33444a', 1.4);
  vidro(6.4, 0.75, 3.15, 2.15); Q(6.34, 0.7, 3.27, 0.07, '#dfe1de', '#000'); Q(6.34, 2.86, 3.27, 0.07, '#dfe1de', '#000'); Q(7.95, 0.75, 0.06, 2.15, '#dfe1de', '#000'); for (let q = 0; q < 3; q++) { Q(6.5, 0.95 + q * 0.42, 2.95, 0.045, '#e2ddcc', '#5a523e'); for (let j = 0; j < 17; j++) Q(6.55 + j * 0.17, 1 + q * 0.42, 0.12, 0.13 + (j * 5 % 7) * 0.02, ['#b5543a', '#d0aa3c', '#3f7a84', '#7a9a4c', '#e6e0d0', '#8a5a7a'][(j * 3 + q) % 6], '#6a563c'); } T('PAN QUENTE · CAFÉ', 7.95, 2.5, 0.26, '#f3e7b4', 2.7);
  Q(0, 3.12, w, 0.52, C.noite, '#04070b'); Q(0, 3.12, w, 0.05, C.auga, '#0b4a45'); T(ROTULOS.tendaGas, 6.7, 3.4, 0.42, C.branco, 4.6); T('TENDA', 1.4, 3.4, 0.22, '#9fd8d2', 2.2);
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), nightMat(std({ map: toTex(c, false), emissiveMap: toTex(e, false), emissive: 0xffffff, emissiveIntensity: 0.05, roughness: 0.55 }), 0.05, 1)); m.position.set(w / 2, H / 2, 0.012); m.receiveShadow = true; scene.add(m); }
  vc(w + 0.05, 0.5, 0.18, w / 2, 3.39, -0.085, C.noite); vc(0.7, H, 0.34, 9.95, H / 2, 0.02, '#c4c1b7'); vc(0.32, H, 0.34, 2.95, H / 2, -0.03, '#c4c1b7'); vc(w, 0.24, 1.25, w / 2, 0.02, 0.62, '#96928a'); vc(w, 0.24, 0.12, w / 2, 0.025, 1.24, '#b8962e'); addSWRect(0, 0, w, 1.28, 0.14);
  vc(0.06, 0.5, 5.2, w + 0.02, 3.39, -2.6, C.noite); vc(0.06, 2.3, 1.05, w + 0.02, 1.2, -4.2, '#6d757a'); vc(0.08, 0.6, 1.3, w + 0.02, 2.1, -1.8, '#4a5054'); for (let j = 0; j < 5; j++) vc(0.1, 0.05, 1.2, w + 0.03, 1.88 + j * 0.11, -1.8, '#9aa0a2'); vc(0.12, H, 0.12, w + 0.06, H / 2, -0.4, '#7a7f80');
  // diante da tenda: arca de xeo, gaiola de bombonas, leña, colectores e conos
  vc(1.0, 0.95, 0.65, 6.95, 0.6, 0.42, '#dfe5e8'); vc(1.02, 0.08, 0.67, 6.95, 1.1, 0.42, '#3b6fa0'); vc(0.7, 0.3, 0.02, 6.95, 0.7, 0.76, '#3b6fa0'); addBoxCol(6.4, 0, 7.5, 0.8, 1.2, 'arca');
  for (let j = 0; j < 5; j++) { const q = new THREE.CylinderGeometry(0.14, 0.14, 0.58, 9); xform(q, 8 + j * 0.31, 0.45, 0.4); B.vcol.add(colorize(q, '#7f9a9c')); vc(0.09, 0.09, 0.09, 8 + j * 0.31, 0.79, 0.4, '#3b3f41'); } for (let j = 0; j <= 8; j++) vc(0.025, 1.0, 0.025, 7.82 + j * 0.2, 0.62, 0.66, '#3a3f42'); for (const q of [0.16, 0.62, 1.12]) vc(1.65, 0.03, 0.03, 8.62, q, 0.66, '#3a3f42'); addBoxCol(7.8, 0, 9.45, 0.7, 1.2, 'gaiola');
  for (const [a, q] of [[0.4, '#2f5f49'], [0.95, '#3a4046']]) { vc(0.46, 0.8, 0.46, a, 0.55, 0.4, q); vc(0.5, 0.07, 0.5, a, 0.98, 0.4, '#23282a'); addCircCol(a, 0.4, 0.3, 1.1, 'colector'); }
  for (const [a, b] of [[2.2, 1.75], [3.6, 1.8], [1.1, 2]]) { const q = new THREE.ConeGeometry(0.15, 0.55, 10); xform(q, a, 0.36, b); B.vcol.add(colorize(q, '#c8452a')); const r = new THREE.CylinderGeometry(0.075, 0.1, 0.1, 10); xform(r, a, 0.4, b); B.vcol.add(colorize(r, '#eef0ee')); vc(0.36, 0.04, 0.36, a, 0.1, b, '#2c2c2c'); }
}
