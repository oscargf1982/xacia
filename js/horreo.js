'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Rotonda do hórreo, no cruce da ronda de María Emilia Casas Baamonde coa Rúa de Chantada
   Segundo fotos: hórreo de pedra con cruz e pináculo sobre un parterre de berberis, marcas da calzada, sinais,
   gasolineira de esquina e os tres edificios que o rodean. A gasolineira leva nome e logotipo INVENTADOS (comercios.js).
   Aquí están tamén as ferramentas que comparten js/ronda.js e js/hospital.js (as que empezan por rd).
   ========================================================== */
const HORREO = {
  F: makeFrame(-1035.55, -105.95, 1.107), l: 4.7, a: 2.05,     // x do marco: de sur a norte, ao longo do hórreo; a cruz vai no extremo norte
  // eixo do anel da rotonda no plano
  anel: [[-1036.3, -95], [-1029.9, -96.3], [-1022.7, -99.4], [-1018.8, -105.4], [-1020.1, -110.1], [-1022.7, -113.3], [-1029.4, -116.6], [-1039.1, -117.1], [-1047.2, -114.1], [-1052.9, -106], [-1050, -99.8], [-1043.3, -96]],
  // cuñas pintadas entre a entrada e a saída de cada rúa
  cunas: [[[-1015.6, -118.4], [-1012.6, -113.2], [-985, -135.2]], [[-1024.4, -93], [-1019.4, -93.2], [-1012.6, -87.2]], [[-1055.6, -110.4], [-1054.2, -116.4], [-1077, -121.6]], [[-1052, -95.6], [-1055.4, -100], [-1079, -84.6]]],
  pasos: [[-998.5, -79.4, -0.471, 9], [-1090.6, -128.2, -0.573, 8]],       // pasos de peóns: centro, xiro da rúa e ancho
  torre: [[-973.1, -75.1], [-990, -84.7], [-1000.2, -91.3], [-1001.3, -92.6], [-1001.3, -94.5], [-999.6, -96.6], [-996.8, -97.4], [-963.5, -93.7]],
  verde: [[-1080, -147.7], [-1069.7, -162.1], [-1046.4, -138.7], [-1055.3, -130.2]],
  branco: [[-1097.4, -100], [-1088.8, -113.8], [-1070.9, -102.7], [-1072.7, -99.7]],
  laranxa: [[-1094.7, -112.9], [-1099.9, -105], [-1120.7, -105.8], [-1110.2, -122.9]],
  gas: { F: makeFrame(-968.2, -112.6, 1.48), l: 15.6, a: 9.4, y0: 4.6, y1: 5.7 },       // x do marco: de sur a norte
};
{ const H = HORREO, en = (x, z) => inPoly(x, z, H.laranxa) || inPoly(x, z, H.torre) || inPoly(x, z, H.verde) || inPoly(x, z, H.branco) || Math.hypot(x + 990, z + 86) < 1.6 || Math.hypot(x + 977, z + 96) < 2 || Math.hypot(x + 1116, z + 115) < 1.6 || Math.hypot(x + 963.4, z + 122.8) < 2 || Math.hypot(x + 967, z + 113) < 2 || Math.hypot(x + 1035.5, z + 106) < 2;
  for (const b of OSM.bldgs) if (!b.modelo) { const c = polyCentroid(b.p); if (Math.hypot(c[0] + 1040, c[1] + 110) < 110 && en(...c)) b.modelo = 1; } }

/* ---------- ferramentas comúns ---------- */
const RD = { W: EMBLEMA.W };
function rondaLotes() {
  const po = n => ({ polygonOffset: true, polygonOffsetFactor: n, polygonOffsetUnits: n }), m = RD.m || (RD.m = { fies: sanpFiestras(), vidro: std({ vertexColors: true, roughness: 0.12, metalness: 0.35 }),
    ceo: std({ map: TEX.grass, color: 0xa4bf80, roughness: 1, ...po(-3) }), grava: std({ map: TEX.gravel, color: 0xb9b6b0, roughness: 1, ...po(-4) }), raia: std({ vertexColors: true, roughness: 0.85, ...po(-6) }), asfalto: MAT.asphalt,
    paseo: std({ map: TEX.sidewalk, color: 0xd9c9a6, roughness: 0.95, ...po(-2.5) }), sinal: std({ map: rdAtlas(), roughness: 0.45, alphaTest: 0.5, side: THREE.DoubleSide }) });
  const M = emblemaLotes(); for (const k in m) M[k] = new Batch(m[k], ['ceo', 'grava', 'raia', 'asfalto', 'paseo', 'sinal'].includes(k) ? { cast: false } : {}); return M;
}
const rdRemata = (M, scene) => { for (const k in M) M[k].build(scene); };
/* sinais nun só lenzo, en oito cadros: xiro obrigado, ceda o paso, peóns, 40, e catro carteis */
function rdAtlas() {
  const c = cnv(1024, 512), x = c.getContext('2d'), o = i => [(i % 4) * 256 + 128, 128 + (i >> 2) * 256]; x.clearRect(0, 0, 1024, 512); x.lineCap = 'butt';
  const disco = (i, r, col) => { x.fillStyle = col; x.beginPath(); x.arc(...o(i), r, 0, 7); x.fill(); };
  disco(0, 124, '#f4f5f4'); disco(0, 114, '#1c57a8'); { const [a, b] = o(0); x.strokeStyle = x.fillStyle = '#f4f5f4'; x.lineWidth = 20; for (let k = 0; k < 3; k++) { const t = k * 2.0944 + 0.35; x.beginPath(); x.arc(a, b, 62, t + 0.42, t + 1.75); x.stroke(); const q = t + 0.42, p = [a + 62 * Math.cos(q), b + 62 * Math.sin(q)], d = [Math.sin(q), -Math.cos(q)], n = [Math.cos(q), Math.sin(q)]; x.beginPath(); x.moveTo(p[0] + d[0] * 36, p[1] + d[1] * 36); x.lineTo(p[0] + n[0] * 24, p[1] + n[1] * 24); x.lineTo(p[0] - n[0] * 24, p[1] - n[1] * 24); x.fill(); } }
  { const [a, b] = o(1), t = (r, col) => { x.fillStyle = col; x.beginPath(); for (let k = 0; k < 3; k++) { const q = Math.PI / 2 + k * 2.0944; x.lineTo(a + r * Math.cos(q), b - 22 + r * Math.sin(q)); } x.fill(); }; t(140, '#c0262b'); t(88, '#f4f5f4'); }
  { const [a, b] = o(2); x.fillStyle = '#f4f5f4'; x.fillRect(a - 118, b - 118, 236, 236); x.fillStyle = '#1c57a8'; x.fillRect(a - 110, b - 110, 220, 220); x.fillStyle = '#f4f5f4'; x.beginPath(); x.moveTo(a, b - 92); x.lineTo(a + 96, b + 84); x.lineTo(a - 96, b + 84); x.fill(); x.strokeStyle = x.fillStyle = '#15181b'; x.lineWidth = 13; x.beginPath(); x.arc(a + 4, b - 34, 11, 0, 7); x.fill(); x.beginPath(); x.moveTo(a + 2, b - 20); x.lineTo(a - 2, b + 22); x.lineTo(a - 26, b + 62); x.moveTo(a - 2, b + 22); x.lineTo(a + 26, b + 62); x.moveTo(a - 24, b + 10); x.lineTo(a + 2, b - 12); x.lineTo(a + 26, b + 8); x.stroke(); for (let k = -3; k < 4; k++) x.fillRect(a + k * 24 - 8, b + 68, 15, 12); }
  disco(3, 124, '#c0262b'); disco(3, 92, '#f4f5f4'); x.fillStyle = '#15181b'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 120px "Barlow Condensed", "Arial Narrow", Arial, sans-serif'; x.fillText('40', o(3)[0], o(3)[1] + 6);
  const cartel = (i, bg, L) => { const [a, b] = o(i); x.fillStyle = '#f4f5f4'; x.fillRect(a - 126, b - 120, 252, 240); x.fillStyle = bg; x.fillRect(a - 119, b - 113, 238, 226); x.fillStyle = bg === '#e9eae6' ? '#20242a' : '#f4f5f4'; L.forEach(([t, s, y]) => { x.font = `700 ${s}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`; x.fillText(t, a, b + y, 222); }); };
  cartel(4, '#e9eae6', [['Hospital', 54, -62], ['Centro cidade', 46, 0], ['Estación', 46, 58]]); cartel(5, '#1d7a4a', [['Lugo', 62, -46], ['Chantada', 56, 34]]); cartel(6, '#e9eae6', [['Parque do', 56, -36], ['Hospital', 56, 30]]);
  // panel de aproximación á rotonda
  cartel(7, '#e9eae6', []); { const [a, b] = o(7); x.strokeStyle = '#20242a'; x.lineWidth = 15; x.beginPath(); x.arc(a, b - 8, 36, 0, 7); x.moveTo(a, b + 104); x.lineTo(a, b + 28); x.moveTo(a, b - 44); x.lineTo(a, b - 84); x.moveTo(a + 36, b - 8); x.lineTo(a + 84, b - 8); x.moveTo(a - 36, b - 8); x.lineTo(a - 84, b - 8); x.stroke(); x.fillStyle = '#20242a'; x.font = '700 30px "Barlow Condensed", "Arial Narrow", Arial, sans-serif'; x.fillText('Lugo', a + 78, b - 40); x.fillText('Centro', a - 78, b - 40); x.fillText('Estación', a, b - 98); }
  return toTex(c, false);
}
/* polígono pintado ou tendido no chan do mapa, seguindo o terreo; os grandes córtanse en cadros de 8 m, que chanCosta partiríaos en miles de triángulos */
function rdChan(lote, P, y, cor, uvm = 4, lado = 4) { const b = polyBox(P); if (b.x1 - b.x0 + b.z1 - b.z0 > 16) return fillPoly(P, cor ? { add: g => lote.add(colorize(g, cor)) } : lote, { step: 8, yOff: y, uv: uvm || 4 }); chanCosta(RD.W, P, cor ? { add: g => lote.add(colorize(g, cor)) } : lote, y, uvm, lado); }
/* liña no chan; `corta` = [trazo, oco] */
function rdLina(lote, P, w, y = 0.1, cor = '#d9d9d3', corta) {
  const pos = [], v = (x, z) => pos.push(x, terrainH(x, z) + y, z); let s0 = 0;
  const tr = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.02) return; const nx = -(b[1] - a[1]) / l * w / 2, nz = (b[0] - a[0]) / l * w / 2, n = Math.ceil(l / 4); for (let i = 0; i < n; i++) { const p = [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)], q = [lerp(a[0], b[0], (i + 1) / n), lerp(a[1], b[1], (i + 1) / n)]; v(p[0] - nx, p[1] - nz); v(p[0] + nx, p[1] + nz); v(q[0] + nx, q[1] + nz); v(p[0] - nx, p[1] - nz); v(q[0] + nx, q[1] + nz); v(q[0] - nx, q[1] - nz); } };
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!corta) { tr(a, b); continue; } const T = corta[0] + corta[1]; for (let s = -(s0 % T); s < l; s += T) { const u = Math.max(0, s) / l, t = Math.min(l, s + corta[0]) / l; if (t > u) tr([lerp(a[0], b[0], u), lerp(a[1], b[1], u)], [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); } s0 += l; }
  if (!pos.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.computeVertexNormals(); { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); if (pos.length) { const a = pos; if ((a[5] - a[2]) * (a[6] - a[0]) - (a[3] - a[0]) * (a[8] - a[2]) < 0) for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) { const t = a[i + 3 + k]; a[i + 3 + k] = a[i + 6 + k]; a[i + 6 + k] = t; } g.attributes.position.array.set(a); } } lote.add(colorize(g, cor));
}
/* liña paralela a unha poligonal, a `d` metros á dereita do sentido en que vai */
function rdLado(P, d) { return P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], u = (m, n) => { const l = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1; return [(n[0] - m[0]) / l, (n[1] - m[1]) / l]; }, e = i ? u(a, p) : u(p, b), f = i < P.length - 1 ? u(p, b) : e, n = [-(e[1] + f[1]) / 2, (e[0] + f[0]) / 2], k = d / Math.max(0.35, n[0] * n[0] + n[1] * n[1]); return [p[0] + n[0] * k, p[1] + n[1] * k]; }); }
/* poligonal con puntos cada `paso` metros: [x, z, xiro] */
function rdPasos(P, paso, ini = 0) { const o = []; let s = -ini; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; s <= l; s += paso) if (s >= 0) o.push([lerp(a[0], b[0], s / l), lerp(a[1], b[1], s / l), -Math.atan2(b[1] - a[1], b[0] - a[0])]); s -= l; } return o; }
/* beirarrúa arredor dunha casa: planta P aberta `d` metros cara a fóra, sen pisar as calzadas; o que se pisa vai en franxas por cada cara */
function rdBeira(A, P, d = 2.3, h = 0.15) {
  const c = polyCentroid(P), n = P.length, fn = P.map((p, i) => { const b = P[(i + 1) % n], l = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, q = [(b[1] - p[1]) / l, -(b[0] - p[0]) / l], m = [(p[0] + b[0]) / 2 - c[0], (p[1] + b[1]) / 2 - c[1]]; return q[0] * m[0] + q[1] * m[1] < 0 ? [-q[0], -q[1]] : q; }), E = P.map((p, i) => { const a = fn[(i + n - 1) % n], b = fn[i], m = [a[0] + b[0], a[1] + b[1]], k = d * 2 / Math.max(0.9, m[0] * m[0] + m[1] * m[1]); return [p[0] + m[0] * k, p[1] + m[1] * k]; });
  P.forEach((p, i) => { const j = (i + 1) % n, F = [p, P[j], E[j], E[i]]; for (const T of firmeTri(F)) for (const V of firmeResta(T, firmePreto(FIRME.calzada, T))) { firmeMete(FIRME.beira, V, null); A.sidewalk.add(firmeXeo([V], ([x, z]) => [x, surfY(x, z) + h, z, x / 4, z / 4])); }
    const K = caneTramo(p, P[j]); if (K.l < 0.8) return; const nx = Math.sin(K.ry), nz = Math.cos(K.ry), s = nx * fn[i][0] + nz * fn[i][1] > 0 ? 1 : -1, v = G._frame; G._frame = { ox: p[0], oz: p[1], rot: K.ry }; addSWRect(0, 0, K.l, s * d, h); G._frame = v;
    const O = caneTramo(E[i], E[j]), m = Math.ceil(O.l / 3), pon = obraPon(RD.W); for (let k = 0; k < m; k++) { const [x, z] = O.at((k + 0.5) * O.l / m); if (!inRoad(x, z, 0)) pon(A.pedra, obraCaixa(O.l / m, h + 0.14, 0.16, 0, h / 2 - 0.05, 0, [2, 2]), x, z, '#a5a29a', O.ry); } });
}
/* cuña con cebreado branco e bolardos verdes */
function rdCuna(M, P, bolos = true) {
  rdChan(M.asfalto, P, 0.078, null, 12, 5); rdLina(M.raia, [...P, P[0]], 0.16, 0.1);
  const [a, b, c] = P, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(c[0] - m[0], c[1] - m[1]); for (let s = 1; s < l - 2; s += 2.2) { const t = s / l, u = Math.max(0, (s - 1.1) / l), p = [lerp(a[0], c[0], t), lerp(a[1], c[1], t)], q = [lerp(b[0], c[0], u), lerp(b[1], c[1], u)]; rdLina(M.raia, [p, q], 0.42, 0.1); }
  if (bolos) for (const [i, j] of [[a, c], [b, c]]) { const n = Math.min(6, Math.floor(l / 2.6)); for (let k = 0; k < n; k++) { const t = 0.05 + k * 0.62 / n, x = lerp(lerp(i[0], j[0], t), m[0], 0.12), z = lerp(lerp(i[1], j[1], t), m[1], 0.12); rdBolardo(M, x, z); } }
}
function rdBolardo(M, x, z) { const p = obraPon(RD.W), c = (r, h, y, cor) => { const g = new THREE.CylinderGeometry(r, r, h, 9); g.translate(0, y, 0); p(M.vcol, g, x, z, cor); }; c(0.1, 0.78, 0.44, '#1c6b4c'); c(0.104, 0.1, 0.5, '#dfe5e0'); c(0.104, 0.1, 0.68, '#dfe5e0'); c(0.13, 0.05, 0.09, '#174f3a'); addCircCol0(x, z, 0.12, 0.85, 'bolardo', 0); }
/* sinal nun poste; `yaw`: cara a onde mira. i: cadro do atlas */
function rdSinal(M, x, z, yaw, i, o = {}) {
  const w = o.w || 0.72, h = o.h || w, y = o.y || 2.25, p = obraPon(RD.W), n = o.pes || 1; for (let k = 0; k < n; k++) { const g = new THREE.CylinderGeometry(0.035, 0.035, y + h / 2, 7); g.translate(n > 1 ? (k - 0.5) * w * 0.7 : 0, (y + h / 2) / 2, -0.05); p(M.vcol, g, x, z, '#9b9f9f', yaw); }
  const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let k = 0; k < 4; k++) u.setXY(k, ((i % 4) + u.getX(k)) / 4, (1 - (i >> 2) + u.getY(k)) / 2); g.translate(0, y, 0.03); p(M.sinal, g, x, z, null, yaw);
  // dorso gris
  const d = i === 1 ? new THREE.CylinderGeometry(w * 0.54, w * 0.54, 0.02, 3) : i === 0 || i === 3 ? new THREE.CylinderGeometry(w * 0.485, w * 0.485, 0.02, 18) : null; if (d) { d.rotateX(Math.PI / 2); if (i === 1) d.rotateZ(Math.PI); d.translate(0, y + (i === 1 ? w * 0.086 : 0), 0); } p(M.vcol, d || obraCaixa(w * 0.97, h * 0.95, 0.03, 0, y, 0), x, z, '#8e9393', yaw);
  addCircCol0(x, z, 0.08, y + h / 2, 'sinal', 0);
}
/* farola alta de brazo, coma as da ronda; `yaw`: cara a onde vai o brazo */
function rdFarola(M, x, z, yaw, h = 9, cor = '#8b9092') { const p = obraPon(RD.W), g = new THREE.CylinderGeometry(0.06, 0.11, h, 8); g.translate(0, h / 2, 0); p(M.vcol, g, x, z, cor, yaw); p(M.vcol, xform(boxGeo(0.07, 0.07, 1.7), 0, h - 0.02, 0.8, 0, -0.1), x, z, cor, yaw); p(M.vcol, obraCaixa(0.24, 0.1, 0.62, 0, h + 0.05, 1.75), x, z, '#5f6466', yaw); p(M.luz, obraCaixa(0.18, 0.03, 0.46, 0, h - 0.01, 1.75), x, z, '#ffffff', yaw); G.lamps.push({ x: x + Math.sin(yaw) * 1.75, y: h - 0.1, z: z + Math.cos(yaw) * 1.75 }); addCircCol0(x, z, 0.13, h, 'farola'); }
/* fiestra: marco, dúas follas do atlas e peitoril */
function rdFies(L, K, x, y, w, h, k = 0, marco = '#d9d9d4', z = 0.03) { const c = prCx(L, K); c('vcol', w + 0.14, h + 0.14, 0.06, x, y, z, marco); const m = Math.max(1, Math.round(w / 1.3)); for (let q = 0; q < m; q++) K.pon(L.fies, obraCadro(w / m - 0.05, h, (k + q) % 6, 6, x - w / 2 + (q + 0.5) * w / m, y, z + 0.05)); c('vcol', w + 0.2, 0.06, 0.14, x, y - h / 2 - 0.1, z + 0.05, '#c4c0b6'); }
/* baixo comercial: piares, vidro e franxa */
function rdBaixo(L, K, l, h, cor, franxa, paso = 4.4) { const c = prCx(L, K), n = Math.max(1, Math.round(l / paso)), w = l / n; for (let i = 0; i < n; i++) { const x = (i + 0.5) * w; if (i % 4 === 3) { c('vcol', w * 0.7, h - 0.7, 0.06, x, (h - 0.7) / 2, 0.02, '#77726a'); continue; } c('vidro', w * 0.78, h - 1.25, 0.05, x, 0.45 + (h - 1.25) / 2, 0.02, '#3c4a52'); c('vcol', 0.06, h - 1.25, 0.07, x, 0.45 + (h - 1.25) / 2, 0.03, '#c9ccc9'); c('vcol', w * 0.8, 0.09, 0.09, x, h - 0.78, 0.03, '#c9ccc9'); } c('vcol', l, 0.42, 0.08, l / 2, 0.21, 0.02, cor); c('vcol', l, 0.42, 0.14, l / 2, h - 0.22, 0.03, franxa); }
const rdPlana = (L, P, H, cor = '#8f8c86', bordo = '#d6d4cd') => { L.vcol.add(colorize(obraPlanta(P, H, H + 0.06), cor)); P.forEach((a, i) => { const b = P[(i + 1) % P.length], K = obraCara(a, b); if (K.L > 0.4) K.pon(L.vcol, obraCaixa(K.L + 0.24, 0.42, 0.26, K.L / 2, H + 0.1, 0), bordo); }); };
/* colisión: unha caixa polo eixo de cada par de caras, segundo a planta */
const rdCol = (P, H, tag = 'edif') => { const r = minRect(P); addOBB(r.cx, r.cz, r.w / 2, r.d / 2, -r.ang, H + 5, tag); };

/* rotondas: eixo do anel suavizado (con centro C); `des(d)` dá o contorno a `d` metros cara a dentro */
function rdAnel(anel, C) {
  const c = new THREE.CatmullRomCurve3(anel.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal'), N = 72, eixo = Array.from({ length: N }, (_, i) => { const p = c.getPointAt(i / N); return [p.x, p.z]; });
  return d => eixo.map((p, i) => { const a = eixo[(i + N - 1) % N], b = eixo[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], s = n[0] * (C[0] - p[0]) + n[1] * (C[1] - p[1]) > 0 ? 1 : -1; return [p[0] + n[0] * d * s, p[1] + n[1] * d * s]; });
}
/* que se poida pisar unha illa: franxas de lado a lado */
function rdPisa(I, h = 0.17) { const x0 = Math.min(...I.map(p => p[0])), x1 = Math.max(...I.map(p => p[0])), n = 13, w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * w, z = []; I.forEach((a, k) => { const b = I[(k + 1) % I.length]; if ((a[0] - x) * (b[0] - x) < 0) z.push(lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0]))); }); if (z.length > 1) addSWRect(x - w / 2, Math.min(...z), x + w / 2, Math.max(...z), h); } }
/* bordo de pedra arredor dun polígono */
const rdBordo = (M, Q, e, h, y, cor) => Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length], T = caneTramo(a, b), [x, z] = T.at(T.l / 2); obraPon(RD.W)(M.pedra, obraCaixa(T.l + 0.04, h, e, 0, y, 0, [2, 2]), x, z, cor[i % cor.length], T.ry); });
/* banco de táboas; `ry`: cara a onde mira */
function rdBanco(A, x, z, ry) { const pon = obraPon(RD.W); for (const [sy, sz, y, zz, rx] of [[0.05, 0.13, 0.46, -0.16, 0], [0.05, 0.13, 0.46, 0, 0], [0.05, 0.13, 0.46, 0.16, 0], [0.13, 0.05, 0.66, -0.27, 0.15], [0.13, 0.05, 0.84, -0.3, 0.15]]) { const g = boxGeo(1.8, sy, sz); g.rotateX(-rx); g.translate(0, y, zz); pon(A.vcol, g, x, z, '#6e4a30', ry); } for (const s of [-0.75, 0.75]) { pon(A.vcol, obraCaixa(0.06, 0.46, 0.4, s, 0.22, 0), x, z, '#24282a', ry); pon(A.vcol, obraCaixa(0.05, 0.5, 0.05, s, 0.68, -0.3), x, z, '#24282a', ry); } addOBB(x, z, 0.9, 0.28, ry, 0.5, 'banco', 0); G.seats.push({ x: x + Math.sin(ry) * 0.05, z: z + Math.cos(ry) * 0.05, yaw: ry, y: 0, sit: true }); }

/* ---------- a rotonda ---------- */
function buildHorreo(B, scene) {
  const vila = _rng; _rng = mulberry32(1664); const M = rondaLotes(), A = Object.assign({}, B, M), H = HORREO, W = RD.W;
  for (const [P, d] of [[H.torre, 2.6], [H.branco, 2.2], [H.verde, 1.8]]) rdBeira(A, P, d); horreoIlla(A, scene); rixido(A, scene, H.F, 0, 0, L => horreoPedra(L));
  for (const c of H.cunas) rdCuna(A, c);
  for (const [x, z, ry, w] of H.pasos) { const F = makeFrame(x, z, ry); for (let v = -w / 2 + 0.5; v < w / 2 - 0.2; v += 1) { const q = [[-1.6, v], [1.6, v], [1.6, v + 0.5], [-1.6, v + 0.5]].map(p => F.pt(...p)); rdChan(M.raia, q, 0.1, '#dcdcd6', 4, 4); } }
  // sinais: tres de xiro obrigado na illa, ceda o paso e peóns nas entradas, carteis de dirección
  for (const [x, z, i] of [[-1026.6, -109.6, 0], [-1046.4, -106.6, 0], [-1033.6, -101.2, 0], [-1015.6, -124.6, 1], [-1014.2, -95.6, 1], [-1057.2, -106.2, 1], [-1050.6, -89.6, 1], [-992.4, -73.6, 2], [-1091.6, -122.2, 2]]) rdSinal(A, x, z, i ? Math.atan2(x + 1036, z + 106) + (i === 2 ? -0.2 : 0.3) : Math.atan2(x + 1036, z + 106), i, i ? {} : { w: 0.92, y: 1.9 });
  rdSinal(A, -1060.6, -111.6, Math.atan2(24, 5), 5, { w: 1.7, h: 1, y: 2.2, pes: 2 }); rdSinal(A, -1013.6, -110.6, -1.4, 4, { w: 1.7, h: 1.5, y: 2.2, pes: 2 });
  for (const [x, z] of [[-1061.5, -124.6], [-1008.6, -131.6], [-1012, -78.6], [-1057, -86]]) rdFarola(A, x, z, Math.atan2(-1036 - x, -106 - z));
  rixido(A, scene, W, -985, -88, (L, g) => horreoTorre(L, g)); rixido(A, scene, W, -1062, -146, (L, g) => horreoVerde(L, g)); rixido(A, scene, W, -1084, -104, (L, g) => horreoBranco(L, g)); rixido(A, scene, W, -1107, -112, (L, g) => horreoLaranxa(L, g));
  rdChan(M.asfalto, [[-981, -103.4], [-972, -100.2], [-959.5, -99.2], [-957, -127.4], [-970.4, -128.6], [-978.4, -122.4], [-987.4, -114.6]], 0.066, null, 12, 5); (G.semArbores = G.semArbores || []).push([[-985, -103], [-958, -99], [-956, -129], [-974, -130], [-990, -114]]);
  G.namedZones.push({ n: 'Gasolineira ' + ROTULOS.gasRonda, p: [[-981, -103.4], [-959.5, -99.2], [-957, -127.4], [-972, -129]] });
  rixido(A, scene, H.gas.F, 0, 0, (L, g) => horreoGas(L, g));
  rdRemata(M, scene); _rng = vila;
}
/* illa: bordo de pedra, herba, parterre ovalado de grava, berberis granates e matas verdes */
function horreoIlla(M, scene) {
  const des = rdAnel(HORREO.anel, [-1036, -106]);
  const I = des(3.8), N = I.length, C = [-1036, -106.1], P = I.map(([x, z]) => [lerp(C[0], x, 0.62), lerp(C[1], z, 0.66)]), pon = obraPon(RD.W), W = RD.W;
  HORREO.illa = I; (G.semArbores = G.semArbores || []).push(des(3)); (G.ocosTarde = G.ocosTarde || []).push(I); G.namedZones.push({ n: 'Rotonda do hórreo', p: I });
  rdChan(M.ceo, des(3.9), 0.17, null, 5, 2.5); rdChan(M.grava, P, 0.2, null, 2, 2);
  rdBordo(M, I, 0.2, 0.34, 0.03, ['#a9a69e', '#a19e96']); rdBordo(M, P, 0.16, 0.16, 0.18, ['#c9c4b8', '#bdb7aa', '#d1ccc0']);
  rdLina(M.raia, [...des(3.25), des(3.25)[0]], 0.13, 0.1);
  rdPisa(I);
  // matas: granates por fóra, verdes redondas arredor do hórreo
  const F = HORREO.F, libre = (x, z, m) => { const [u, v] = F.inv(x, z); return Math.abs(u) > HORREO.l / 2 + m || Math.abs(v) > HORREO.a / 2 + m; };
  for (let i = 0; i < 210; i++) { const a = R() * 6.283, r = 0.56 + 0.36 * R(), q = P[Math.floor(a / 6.283 * N) % N], x = lerp(C[0], q[0], r) + RR(-0.2, 0.2), z = lerp(C[1], q[1], r) + RR(-0.2, 0.2); if (!libre(x, z, 0.35)) continue; const v = R(), s = RR(0.27, 0.45); arbore('mata', x, terrainH(x, z) + 0.34, z, s, v * 6, new THREE.Color().setRGB(0.055 + v * 0.05, 0.013 + v * 0.01, 0.018 + v * 0.012), s * RR(0.75, 1)); }
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, d = RR(0.5, 1.05), u = Math.cos(a) * (HORREO.l / 2 + d), v = Math.sin(a) * (HORREO.a / 2 + d), [x, z] = F.pt(u, v), s = RR(0.26, 0.4), k = RR(0.85, 1.2); if (inPoly(x, z, P)) arbore('mata', x, terrainH(x, z) + 0.3, z, s, a, new THREE.Color().setRGB(0.09 * k, 0.15 * k, 0.065 * k), s * 0.8); }
}
/* hórreo de pedra: tres pares de pés, lousa voada, paredes de doelas con rendixas, tella e remates */
function horreoPedra(L) {
  const { l, a } = HORREO, K = obraCara([0, 0], [1, 0]), c = prCx(L, K), g1 = '#cbc5b8', g2 = '#bcb5a6', g3 = '#d6d0c3', y0 = 1.02, y1 = 1.26, y2 = 3.02, m = a / 2;
  for (const x of [-l / 2 + 0.55, 0, l / 2 - 0.55]) { c('pedra', 0.62, y0 + 0.3, a - 0.7, x, y0 / 2 - 0.15, 0, g2); c('pedra', 0.72, 0.16, a - 0.42, x, y0 - 0.22, 0, g1); c('pedra', 0.86, 0.16, a - 0.12, x, y0 - 0.08, 0, g3); }
  c('pedra', l + 0.5, 0.16, a + 0.5, 0, y0 + 0.08, 0, g3); c('pedra', l + 0.24, 0.1, a + 0.24, 0, y0 + 0.2, 0, g2);
  c('vcol', l - 0.3, y2 - y1, a - 0.34, 0, (y1 + y2) / 2, 0, '#2f2b26');      // o escuro que se ve polas rendixas
  for (const s of [-1, 1]) { const z = s * (m - 0.09); for (const x of [-l / 2 + 0.11, 0, l / 2 - 0.11]) c('pedra', 0.24, y2 - y1, 0.22, x, (y1 + y2) / 2, z, g3); c('pedra', l, 0.13, 0.22, 0, y1 + 0.06, z, g1); c('pedra', l, 0.16, 0.22, 0, y2 - 0.08, z, g1);
    const n = 7, p = (y2 - y1 - 0.29) / n; for (const e of [-1, 1]) for (let i = 0; i < n; i++) c('pedra', l / 2 - 0.3, p - 0.024, 0.13, e * l / 4, y1 + 0.13 + p * (i + 0.5), z, [g1, g3, g2][(i + e + 3) % 3]); }
  // testeiros: a porta de madeira ao norte, panel labrado ao sur
  for (const e of [-1, 1]) { const x = e * (l / 2 - 0.09); c('pedra', 0.2, y2 - y1, a, x, (y1 + y2) / 2, 0, g1); for (const s of [-1, 1]) c('pedra', 0.26, y2 - y1, 0.24, x, (y1 + y2) / 2, s * (m - 0.1), g3); const f = x + e * 0.115;
    if (e > 0) { c('vcol', 0.04, 1.3, 0.72, f, y1 + 0.72, 0, '#3b2f25'); { const q = new THREE.CylinderGeometry(0.36, 0.36, 0.04, 14, 1, false, 0, Math.PI); q.rotateZ(Math.PI / 2); q.rotateX(-Math.PI / 2 * 0); q.translate(f, y1 + 1.37, 0); K.pon(L.vcol, q, '#3b2f25'); } for (const z of [-0.18, 0, 0.18]) c('vcol', 0.05, 1.3, 0.02, f + 0.005, y1 + 0.72, z, '#1f1813'); c('vcol', 0.05, 0.05, 0.6, f + 0.01, y1 + 0.4, 0, '#191715'); c('vcol', 0.05, 0.05, 0.6, f + 0.01, y1 + 1.1, 0, '#191715'); }
    else { c('vcol', 0.02, 0.95, 0.7, f, y1 + 0.8, 0, '#8f8877'); for (const [w, h, y, z] of [[0.8, 0.06, 0.32, 0], [0.8, 0.06, 1.3, 0], [0.06, 1, 0.8, -0.38], [0.06, 1, 0.8, 0.38], [0.05, 0.8, 0.8, -0.12], [0.05, 0.8, 0.8, 0.12]]) c('pedra', 0.05, h, w, f, y1 + y, z, g3); } }
  // cornixa, frontóns e tellado de tella vella
  for (const s of [-1, 1]) c('pedra', l + 0.3, 0.13, 0.36, 0, y2 + 0.06, s * (m - 0.02), g3);
  const hc = 0.68, ye = y2 + 0.12, yc = ye + hc, v = m + 0.2; for (const e of [-1, 1]) { const S = new THREE.Shape([[-m - 0.22, 0], [m + 0.22, 0], [0, hc + 0.12]].map(p => new THREE.Vector2(...p))), q = new THREE.ExtrudeGeometry(S, { depth: 0.3, bevelEnabled: false }); q.rotateY(Math.PI / 2); q.translate(e * (l / 2) - 0.15 + e * 0.02, y2 + 0.02, 0); K.pon(L.pedra, q, g1); for (const s of [-1, 1]) { const t = obraCaixa(0.42, 0.11, Math.hypot(m + 0.26, hc + 0.12), 0, 0, 0, [2, 2]); t.rotateX(s * Math.atan2(hc + 0.12, m + 0.26)); t.translate(e * (l / 2) + e * 0.02, y2 + 0.09 + (hc + 0.12) / 2, s * (m + 0.26) / 2); K.pon(L.pedra, t, g3); } }
  const x0 = l / 2 - 0.2; emblemaTeito(L.vcol, [[[-x0, ye, v], [x0, ye, v], [x0, yc, 0]], [[-x0, ye, v], [x0, yc, 0], [-x0, yc, 0]], [[-x0, ye, -v], [x0, ye, -v], [x0, yc, 0]], [[-x0, ye, -v], [x0, yc, 0], [-x0, yc, 0]]], '#8a4430');
  const nt = 19, lt = Math.hypot(v, hc) + 0.05, an = Math.atan2(hc, v), K3 = ['#b5583c', '#a64c33', '#c0664a', '#9c4a35']; for (const s of [-1, 1]) for (let i = 0; i < nt; i++) { const q = new THREE.CylinderGeometry(0.075, 0.085, lt, 6, 1, false, -Math.PI / 2, Math.PI); q.rotateX(Math.PI / 2); q.rotateX(s > 0 ? 0 : Math.PI); if (s < 0) q.rotateZ(Math.PI); q.rotateX(s * an); q.translate(-x0 + (i + 0.5) * 2 * x0 / nt, (ye + yc) / 2 + 0.02, s * v / 2); K.pon(L.vcol, q, K3[(i * 7 + (s > 0 ? 2 : 0)) % 4]); }
  { const q = new THREE.CylinderGeometry(0.1, 0.1, 2 * x0, 7); q.rotateZ(Math.PI / 2); q.translate(0, yc + 0.02, 0); K.pon(L.vcol, q, '#a9523a'); }
  // remates: cruz ao norte, pináculo torneado ao sur
  const torno = (P, x, y, cor) => { const q = new THREE.LatheGeometry(P.map(p => new THREE.Vector2(...p)), 12); q.translate(x, y, 0); K.pon(L.pedra, q, cor); }, yr = y2 + hc + 0.14, xn = l / 2 + 0.02;
  c('pedra', 0.4, 0.18, 0.4, xn, yr + 0.05, 0, g3); torno([[0.17, 0], [0.12, 0.1], [0.07, 0.24], [0.12, 0.3], [0.06, 0.38]], xn, yr + 0.14, g1); c('pedra', 0.11, 0.78, 0.11, xn, yr + 0.88, 0, g3); c('pedra', 0.1, 0.11, 0.52, xn, yr + 1.0, 0, g3); c('pedra', 0.13, 0.13, 0.13, xn, yr + 1.0, 0, g1);
  c('pedra', 0.44, 0.2, 0.44, -xn, yr + 0.06, 0, g3); torno([[0.2, 0], [0.12, 0.12], [0.08, 0.22], [0.19, 0.3], [0.19, 0.36], [0.08, 0.46], [0.07, 0.56], [0.16, 0.64], [0.16, 0.7], [0.06, 0.8], [0.055, 0.9], [0.12, 0.97], [0.12, 1.02], [0.04, 1.12], [0.03, 1.32], [0, 1.4]], -xn, yr + 0.16, g1);
  c('vcol', 0.02, 0.22, 0.3, -l / 2 + 0.23, 0.55, 0, '#6d6a62');
  addOBB(HORREO.F.ox, HORREO.F.oz, l / 2 + 0.1, a / 2 + 0.1, HORREO.F.rot, yc - 0.15, 'hórreo', 0);
}

/* ---------- os edificios ---------- */
/* torre branca da esquina entre Manuel María e Chantada: proa redonda acristalada, balcóns negros e coroa curva */
function horreoTorre(L, g) {
  const Q = HORREO.torre, H = 21.6, gb = 4, n = 6, fh = (H - gb) / n, S = [Q[2], Q[0]], N = [Q[7], Q[6]], u = ([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, us = u(S), un = u(N), ns = [-us[1], us[0]], nn = [-un[1], un[0]], r = 3.5;
  // centro da proa: a `r` metros das dúas caras (as normais saen cara a fóra)
  const cs = S[0][0] * ns[0] + S[0][1] * ns[1] - r, cn = N[0][0] * nn[0] + N[0][1] * nn[1] - r, D = ns[0] * nn[1] - ns[1] * nn[0], C = [(cs * nn[1] - cn * ns[1]) / D, (ns[0] * cn - nn[0] * cs) / D];
  let t0 = Math.atan2(ns[0], ns[1]), t1 = Math.atan2(nn[0], nn[1]); if (t1 > t0) t1 -= 6.28319; const arc = (R0, m = 12) => Array.from({ length: m + 1 }, (_, i) => { const t = lerp(t1, t0, i / m); return [C[0] + Math.sin(t) * R0, C[1] + Math.cos(t) * R0]; });
  const P = [...arc(r), Q[0], Q[7]], cor = '#dedbd2', gris = '#8b8f90'; L.cal.add(colorize(obraPlanta(P, -1.5, gb), '#a9a49a')); L.cal.add(colorize(obraPlanta(P, gb, H), cor)); rdPlana(L, P, H, '#8f8c86', '#e4e2da');
  const A = [C[0] + ns[0] * r, C[1] + ns[1] * r], Z = [C[0] + nn[0] * r, C[1] + nn[1] * r], KS = obraCara(A, Q[0]), KN = obraCara(Q[7], Z);
  rdBaixo(L, KS, KS.L, gb, '#6f6a62', '#4b4f52'); rdBaixo(L, KN, KN.L, gb, '#6f6a62', '#4b4f52');
  const cil = (R0, y, h, cor, lote = 'vcol') => { const q = new THREE.CylinderGeometry(R0, R0, h, 18, 1, false, t1, t0 - t1); q.translate(C[0], y, C[1]); L[lote].add(colorize(q, cor)); };
  // proa: vidro en cada andar, antepeito rosado e montantes brancos
  { const c = cnv(512, 160), x = c.getContext('2d'), e = cnv(512, 160), y = e.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0, 0, 512, 160); x.fillStyle = '#d9d8d2'; x.fillRect(0, 0, 512, 160); for (let k = 0; k < 8; k++) { const v = x.createLinearGradient(0, 0, 0, 120); v.addColorStop(0, k % 3 ? '#a9b4b8' : '#cfd3d2'); v.addColorStop(1, '#5d6b72'); x.fillStyle = v; x.fillRect(k * 64 + 4, 6, 56, 108); y.fillStyle = `rgba(255,214,150,${[0.7, 0.1, 0.5, 0, 0.6, 0.15, 0, 0.4][k]})`; y.fillRect(k * 64 + 4, 6, 56, 108); x.fillStyle = '#b99a90'; x.fillRect(k * 64 + 4, 120, 56, 34); }
    const mat = nightMat(std({ map: toTex(c, false), emissiveMap: toTex(e, false), emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.3 }), 0, 0.5); for (let i = 0; i < n; i++) { const q = new THREE.CylinderGeometry(r + 0.1, r + 0.1, fh - 0.42, 18, 1, true, t1, t0 - t1); q.translate(C[0], gb + (i + 0.5) * fh, C[1]); const m = new THREE.Mesh(q, mat); g.add(m); cil(r + 0.2, gb + i * fh, 0.42, '#d5d2c8'); } cil(r + 0.1, gb / 2, gb - 0.8, '#46545b', 'vidro'); }
  // coroa: peto alto e curvo e torreta recuada con varanda
  cil(r + 0.3, H + 0.55, 1.5, '#dcd9d0'); { const q = new THREE.CylinderGeometry(2.6, 2.6, 2.6, 16); q.translate(C[0] + 1.5, H + 1.3, C[1] + 0.2); L.vcol.add(colorize(q, '#cfccc3')); const t = new THREE.CylinderGeometry(2.75, 2.75, 0.2, 16); t.translate(C[0] + 1.5, H + 2.65, C[1] + 0.2); L.vcol.add(colorize(t, '#3d4043')); }
  { const E = [[3, 1.5], [30, 1.5], [30, 10.5], [3, 6]].map(([a, d]) => [A[0] + us[0] * a - ns[0] * d, A[1] + us[1] * a - ns[1] * d]); L.cal.add(colorize(obraPlanta(E, H, H + 2.7), '#d2cfc6')); L.vcol.add(colorize(obraPlanta(E, H + 2.7, H + 2.86), '#7f7c76')); }
  // Chantada: fiestras longas con banda gris; Manuel María: balcóns negros xunto á proa, pano cego e costelas de cor terra
  for (let i = 0; i < n; i++) { const y = gb + (i + 0.55) * fh; const cS = prCx(L, KS); cS('vcol', KS.L - 0.3, 0.12, 0.08, KS.L / 2, gb + i * fh, 0.03, '#c5c2b8'); [2.2, 5.6, 9, 12.4, 15.8, 19.2, 22.6, 26].forEach((x, j) => { if (x > KS.L - 1.2) return; if (j % 3 === 1) sanpBalcon(L, KS, x, gb + i * fh + 0.1, 2.8, 0.8, 0, '#b9b5aa'); rdFies(L, KS, x, y + (j % 3 === 1 ? -0.15 : 0), 1.9, j % 3 === 1 ? 1.9 : 1.4, (i * 2 + j) % 6); });
    const l = KN.L, cN = prCx(L, KN); sanpBalcon(L, KN, l - 2.5, gb + i * fh + 0.1, 4.4, 1.05, 0, '#cfccc2'); rdFies(L, KN, l - 3.2, y - 0.12, 2, 1.95, (i * 3) % 6); rdFies(L, KN, l - 1.2, y, 1, 1.4, (i + 1) % 6); for (const x of [2.4, 6.2, 10, 13.8, 17.6]) if (x < l - 12) rdFies(L, KN, x, y, 1.7, 1.35, (i + x * 5 | 0) % 6); }
  { const l = KN.L, c = prCx(L, KN); for (let x = 1; x < l - 11; x += 3.8) for (const d of [-0.4, 0.4]) c('vcol', 0.22, H - gb, 0.4, x + d - 0.5, (H + gb) / 2, 0.16, '#9d7a69'); }
  { const K = obraCara(Q[0], Q[7]); for (let i = 0; i < n; i++) for (const x of [4, 9, 15]) rdFies(L, K, x, gb + (i + 0.55) * fh, 1.5, 1.35, (i * 3 + x) % 6 | 0); }
  // letreiros inventados dos baixos
  for (const [K, x, t, bg] of [[KS, 4.4, ROTULOS.rotonda[0], '#234a63'], [KN, KN.L - 5, ROTULOS.rotonda[1], '#6d3326']]) prPlano(g, K, sanpBaixo(4.2, 0.6, (Q2, T) => { Q2(0, 0, 4.2, 0.6, bg, 'rgba(120,110,90,.5)'); T(t, 2.1, 0.3, 0.4, '#f2ead8', 3.9, 'rgba(255,240,205,.8)'); }, 50), 4.2, 0.6, x, gb - 0.4, 0.13);
  obraMuroCol(RD.W, A, Q[0], 11, H, 'edif'); obraMuroCol(RD.W, Q[7], Z, 7, H, 'edif'); addCircCol0(C[0], C[1], r, H + 5, 'edif');
}
/* bloque branco con carpintería verde e buhardilla de lousa, sobre o noiro */
function horreoVerde(L) {
  const P = HORREO.verde, b0 = 3, H = 17.4, n = 5, fh = (H - b0) / n, cor = '#dcd6c6', ve = '#2f6e4c'; L.cal.add(colorize(obraPlanta(P, -1.5, H), cor)); rdCol(P, H + 2);
  const c0 = polyCentroid(P), E = P.map(([x, z]) => { const d = Math.hypot(x - c0[0], z - c0[1]); return [x + (x - c0[0]) / d * 0.6, z + (z - c0[1]) / d * 0.6]; }), I = P.map(([x, z]) => [lerp(c0[0], x, 0.72), lerp(c0[1], z, 0.72)]), T = []; L.vcol.add(colorize(obraPlanta(E, H, H + 0.22), '#e6e2d6'));
  E.forEach((a, i) => { const j = (i + 1) % 4, A = [a[0], H + 0.2, a[1]], B2 = [E[j][0], H + 0.2, E[j][1]], C = [I[j][0], H + 3.4, I[j][1]], D = [I[i][0], H + 3.4, I[i][1]]; T.push([A, B2, C], [A, C, D]); }); emblemaTeito(L.vcol, T, '#4d5157'); L.vcol.add(colorize(obraPlanta(I, H + 3.38, H + 3.46), '#565a60'));
  // testeiro sueste: fiestras pequenas, medianas e balcóns verdes na dereita
  { const K = obraCara(P[3], P[2]), c = prCx(L, K); for (let i = 0; i < n; i++) { const y = b0 + (i + 0.55) * fh; rdFies(L, K, 3.4, y, 1.35, 1.1, i % 2 ? 4 : 1, ve); rdFies(L, K, 7, y, 1, 1.05, (i + 3) % 6, ve); rdFies(L, K, 10.4, y - 0.18, 1.35, 1.75, (i * 2) % 6, ve); c('vcol', 1.8, 0.1, 0.4, 10.4, y - 1.1, 0.2, '#d8d4c8'); for (const h of [0.35, 0.95]) c('vcol', 1.8, 0.05, 0.05, 10.4, y - 1.05 + h, 0.38, ve); for (let k = 0; k <= 10; k++) c('vcol', 0.03, 0.9, 0.03, 9.5 + k * 0.18, y - 0.6, 0.38, ve); }
    const d = I[2][0] - I[3][0], e = I[2][1] - I[3][1]; for (const t of [0.2, 0.36, 0.62, 0.78]) { const m = (a, b, q) => lerp(a, b, q), p = [m(m(E[3][0], E[2][0], t), I[3][0] + d * t, 0.55), H + 0.2 + 3.2 * 0.55 + 0.05, m(m(E[3][1], E[2][1], t), I[3][1] + e * t, 0.55)]; const q = obraCaixa(1, 0.06, 0.9, 0, 0, 0); q.rotateX(0.75); q.rotateY(K.ry); q.translate(...p); L.vidro.add(colorize(q, '#93a7b2')); } }
  // fachada longa: corpos voados con miradores verdes
  { const K = obraCara(P[0], P[3]), c = prCx(L, K); for (const x of [5, 14.5, 24]) { c('cal', 5, H - b0, 1.1, x, (H + b0) / 2, 0.55, cor); for (let i = 0; i < n; i++) { const y = b0 + (i + 0.55) * fh; rdFies(L, K, x - 0.9, y, 1.9, 1.35, (i + x | 0) % 6, ve, 1.13); c('vcol', 0.9, 1.7, 0.9, x + 2.1, y, 0.75, ve); c('vidro', 0.74, 1.3, 0.92, x + 2.1, y, 0.76, '#7d9094'); } } for (let i = 0; i < n; i++) for (const x of [9.7, 19.3, 28.2]) rdFies(L, K, x, b0 + (i + 0.55) * fh, 0.9, 0.8, (i + 2) % 6, ve); c('vcol', K.L, 2.7, 0.05, K.L / 2, 1.1, 0.005, '#c4bfb2'); for (const x of [3, 9, 15, 21, 27]) c('vcol', 2.6, 1.9, 0.05, x, 1, 0.02, '#8d938f'); }
  for (const [a, b, xs] of [[P[2], P[1], [3, 8, 13, 18, 23, 29]], [P[1], P[0], [4, 9, 14]]]) { const K = obraCara(a, b); for (let i = 0; i < n; i++) xs.forEach((x, j) => { if (x < K.L - 1) rdFies(L, K, x, b0 + (i + 0.55) * fh, 1.4, 1.2, (i * 2 + j) % 6, ve); }); }
}
/* bloque branco en cuña, co baixo gris de portas */
function horreoBranco(L) {
  const P = HORREO.branco, gb = 3.5, H = 16.2, n = 4, fh = (H - gb) / n, cor = '#dfdfdb'; L.cal.add(colorize(obraPlanta(P, -1.5, gb), '#b9b7b1')); L.cal.add(colorize(obraPlanta(P, gb, H), cor)); rdPlana(L, P, H, '#8c8781', '#e8e7e2'); rdCol(P, H);
  const K = obraCara(P[2], P[1]), c = prCx(L, K), l = K.L; for (let i = 0; i < n; i++) { const y = gb + (i + 0.55) * fh; [[1.9, 1.7], [4.7, 1.7], [7.6, 1.7]].forEach(([x, w], j) => rdFies(L, K, x, y, w, 1.35, (i * 2 + j) % 6, '#a9aba8')); rdFies(L, K, 10.6, y - 0.1, 1.4, 1.9, 0, '#e6e6e2'); c('vcol', 2, 0.1, 0.5, 10.6, gb + i * fh + 0.15, 0.25, '#d0cec8'); c('vcol', 2, 0.05, 0.05, 10.6, gb + i * fh + 1.1, 0.47, '#8f9290'); for (let k = 0; k <= 10; k++) c('vcol', 0.025, 0.95, 0.025, 9.6 + k * 0.2, gb + i * fh + 0.65, 0.47, '#8f9290'); for (const [x, j] of [[14, 1], [17.6, 3]]) rdFies(L, K, x, y, 1.9, 1.3, (i + j) % 6, '#a9aba8'); }
  for (const x of [1.8, 5.4, 9, 12.6, 16.2, 19.4]) { if (x > l - 1) continue; c('vcol', 2.4, 2.6, 0.06, x, 1.3, 0.02, '#6f7476'); c('vidro', 1.9, 1.5, 0.08, x, 1.6, 0.03, '#46535a'); } c('vcol', l, 0.24, 0.2, l / 2, gb, 0.05, '#cfcdc7');
  { const E = obraCara(P[3], P[2]); for (let i = 0; i < n; i++) rdFies(L, E, 1.7, gb + (i + 0.55) * fh, 1, 1, i % 6, '#a9aba8'); const S = obraCara(P[0], P[3]); for (let i = 0; i < n; i++) for (const x of [2.5, 6.5, 10.5, 14.5, 18.5, 22.5]) if (x < S.L - 1) rdFies(L, S, x, gb + (i + 0.55) * fh, 1.7, 1.35, (i + x | 0) % 6, '#a9aba8'); }
}
/* bloque laranxa con soportal gris e tellado baixo */
function horreoLaranxa(L) {
  const P = HORREO.laranxa, gb = 3.8, H = 14.4, n = 3, fh = (H - gb) / n, cor = '#c98545'; L.cal.add(colorize(obraPlanta(P, -1.5, gb), '#a5a49e')); L.cal.add(colorize(obraPlanta(P, gb, H), cor)); L.vcol.add(colorize(obraPlanta(P, H, H + 0.2), '#d9d3c4')); rdCol(P, H); { const t = hipRoofPoly(P, 1, 2, H + 0.2); if (t) L.vcol.add(colorize(t, '#5c5754')); }
  for (const [a, b] of [[P[0], P[3]], [P[1], P[0]], [P[2], P[1]], [P[3], P[2]]]) { const K = obraCara(a, b), c = prCx(L, K), l = K.L, m = Math.floor((l - 1.2) / 3.2); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = l / 2 + (j - (m - 1) / 2) * 3.2, y = gb + (i + 0.55) * fh; rdFies(L, K, x, y - (j % 3 === 1 ? 0.2 : 0), j % 3 === 1 ? 1.2 : 1.5, j % 3 === 1 ? 1.8 : 1.35, (i * 2 + j) % 6, '#d8d4c6'); }
    c('vcol', l, 0.35, 0.25, l / 2, gb, 0.05, '#c9c7c0'); for (let x = 1.2; x < l - 0.5; x += 3.2) { c('vcol', 2.2, 2.8, 0.05, x + 1, 1.4, 0.02, '#4a4d4e'); c('vcol', 0.6, gb, 0.18, x - 0.6, gb / 2, 0.06, '#b9b8b2'); } }
}
/* gasolineira automática: marquesiña azul noite, piares laranxas, tótem luminoso e caseta */
function horreoGas(L, g) {
  const o = HORREO.gas, { l, a, y0, y1 } = o, K = obraCara([0, 0], [1, 0]), c = prCx(L, K), azul = '#17265c', la = '#d9682a', nome = ROTULOS.gasRonda, Fg = o.F;
  const mk = (w, h, fn, k = 56) => sanpBaixo(w, h, fn, k), logo = (Q, T, w, h) => { Q(0, 0, w, h, azul, 'rgba(30,50,130,.8)'); Q(0, 0, w, h * 0.13, la, 'rgba(217,104,42,.7)'); T(nome, w / 2, h * 0.57, h * 0.62, '#f2d84a', w * 0.9, 'rgba(255,225,90,1)'); };
  c('vcol', l, y1 - y0 - 0.2, a, 0, (y0 + y1) / 2 + 0.08, 0, azul); c('vcol', l + 0.04, 0.16, a + 0.04, 0, y0 + 0.1, 0, la); c('vcol', l - 0.2, 0.05, a - 0.2, 0, y0, 0, '#dcdedc'); for (const x of [-4.6, 0, 4.6]) for (const z of [-2.4, 2.4]) c('luz', 1.1, 0.03, 0.4, x, y0 - 0.03, z, '#ffffff');
  addTeito([[-l / 2, -a / 2], [l / 2, -a / 2], [l / 2, a / 2], [-l / 2, a / 2]], y0, y1, [Fg.ox, Fg.oz]);
  { const m = mk(6, 0.8, (Q, T) => logo(Q, T, 6, 0.8)); for (const [x, z, ry] of [[-3.4, -a / 2 - 0.02, Math.PI], [3.4, a / 2 + 0.02, 0], [-l / 2 - 0.02, 0, -Math.PI / 2], [l / 2 + 0.02, 0, Math.PI / 2]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.8), m); q.position.set(x, (y0 + y1) / 2 + 0.1, z); q.rotation.y = ry; g.add(q); } }
  for (const x of [-5.6, 0, 5.6]) for (const z of [-3.2, 3.2]) { for (const d of [-0.22, 0.22]) c('vcol', 0.16, y0, 0.16, x + d, y0 / 2, z, la); for (const y of [0.6, 2.2, 3.8]) c('vcol', 0.5, 0.1, 0.12, x, y, z, la); addCircCol(x, z, 0.32, y0, 'columna'); }
  for (const x of [-2.8, 2.8]) { c('vcol', 3.4, 0.2, 1.2, x, 0.1, 0, '#a9a69c'); for (const d of [-0.8, 0.8]) { c('vcol', 0.9, 1.5, 0.5, x + d, 0.9, 0, '#e2e3df'); c('vcol', 0.92, 0.4, 0.52, x + d, 1.82, 0, azul); c('vidro', 0.6, 0.34, 0.54, x + d, 1.35, 0, '#1b2a30'); for (const s of [-1, 1]) for (let k = -1; k < 2; k++) c('vcol', 0.08, 0.3, 0.1, x + d + k * 0.2, 0.95, s * 0.28, ['#1f2326', '#2e8a4e', '#d9682a'][k + 1]); } addBoxCol(x - 1.4, -0.35, x + 1.4, 0.35, 2.1, 'surtidor'); }
  // caseta técnica e peche de barrotes ao fondo
  c('vcol', 6, 2.7, 2.5, l / 2 + 4.6, 1.35, 3.6, '#d5d6d2'); c('vcol', 6.2, 0.35, 2.7, l / 2 + 4.6, 2.8, 3.6, azul); c('vcol', 0.9, 2, 0.05, l / 2 + 3.4, 1, 2.33, '#6d7577'); addBoxCol(l / 2 + 1.6, 2.35, l / 2 + 7.6, 4.85, 3, 'caseta');
  for (let x = -l / 2; x <= l / 2 + 1; x += 0.3) c('vcol', 0.035, 1.8, 0.035, x, 0.9, a / 2 + 0.9, '#6f7678'); for (const y of [0.15, 1.75]) c('vcol', l + 1.2, 0.06, 0.05, 0.5, y, a / 2 + 0.9, '#6f7678'); addBoxCol(-l / 2, a / 2 + 0.85, l / 2 + 1, a / 2 + 0.95, 1.9, 'reixa');
  // tótem de prezos, na esquina que dá á rotonda
  { const x = 5.4, z = -a / 2 - 2.6, m = mk(1.7, 3.1, (Q, T) => { Q(0, 0, 1.7, 3.1, azul, 'rgba(26,42,110,.8)'); T(nome, 0.85, 2.75, 0.36, '#f2d84a', 1.5, 'rgba(255,225,90,1)'); [['GASÓLEO A', '1.389', '#ff4a36'], ['SEN CHUMBO', '1.459', '#ff4a36']].forEach(([n, p, k], i) => { const y = 1.62 - i * 1.05; Q(0.1, y - 0.32, 1.5, 0.85, '#07090d'); T(p, 0.85, y, 0.52, k, 1.4, 'rgba(255,80,60,1)'); T(n, 0.85, y + 0.39, 0.17, '#e8eaee', 1.4, 'rgba(200,205,215,.7)'); }); Q(0, 0, 1.7, 0.14, la, 'rgba(217,104,42,.8)'); }, 90); c('vcol', 1.74, 3.14, 0.34, x, 6.1, z, azul); for (const s of [-0.5, 0.5]) c('vcol', 0.16, 4.6, 0.16, x + s, 2.3, z, '#c9ccca'); for (const s of [-1, 1]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 3.1), m); q.position.set(x, 6.1, z + s * 0.18); q.rotation.y = s > 0 ? 0 : Math.PI; g.add(q); } addBoxCol(x - 0.7, z - 0.2, x + 0.7, z + 0.2, 7.6, 'totem'); }
  pushLamp({ x: -3, y: y0 - 0.1, z: 0 }); pushLamp({ x: 3.6, y: y0 - 0.1, z: 0 });
}
