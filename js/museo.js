'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Museo do Ferrocarril, no seu sitio (Rúa Padre Feijóo)
   Dúas naves amarelas unidas, explanada con vías, xardín co tren pequeno, porta con arco,
   valado de travesas, automotor amarelo e, máis ao norte, a rotonda das locomotoras.
   Plantas e vías segundo OpenStreetMap e o Catastro (js/norte.js); alzados e trens, recreación
   propia a partir das fotos de Oscar: sen escudos, logotipos nin marcas.
   Marco LM.museo: fachada das naves en z = 0 mirando a z maiores; x corre de oeste a leste.
   ========================================================== */
const MUSEO = {
  recinto: NORTE_DATOS.vias, arbores: [[1043, -1494.5, 0.75], [1036, -1427.5, 0.8]],
  chegada: { x: 1023.2, z: -1405.5 }, porta: { x: 1026.1, z: -1422.5 }, miradoiro: { x: 1197, z: -2019 }, rotonda: { x: 1228.8, z: -2025 },
  L: 41.3, fondo: 70, xm: 24, H: 11.5, Hb: 9.8,       // ancho e fondo das naves, medianeira e aleiros
  cume: [[0, 11.5], [10.4, 16.7], [10.4, 17.3], [13.6, 17.3], [13.6, 16.7], [24, 11.5]], cumeB: [[24, 9.8], [31, 12.9], [31, 13.5], [33.6, 13.5], [33.6, 12.9], [41.3, 9.8]],
  // rotonda: 38 vías en abano; as 20 primeiras (de norte a sur polo leste) quedan baixo a cuberta
  vias: 38, cubertas: 20, a0: 5, r: { foxo: 13.4, dentro: 26, cume: 44, fora: 54 },
  // o relevo real está medido cada 8 m: baixo as naves e a rotonda alísase, para que ningún edificio quede coxo
  relevo(w, D) {
    const alisa = (P, y, m) => { const b = polyBox(P); for (let j = Math.floor((b.z0 - m - D.z0) / D.step); j <= (b.z1 + m - D.z0) / D.step; j++) for (let i = Math.floor((b.x0 - m - D.x0) / D.step); i <= (b.x1 + m - D.x0) / D.step; i++) {
      const x = D.x0 + i * D.step, z = D.z0 + j * D.step, d = inPoly(x, z, P) ? 0 : museoLonxe(x, z, P); if (d < m) w[j * D.nx + i] = lerp(y - terrainH(x, z), w[j * D.nx + i], sstep(9, m, d)); } };
    alisa([[1064, -1617], [1103, -1603.5], [1080, -1537], [1062, -1490], [1042, -1420], [1013, -1425], [1041, -1551]], 9.9, 28);
    alisa(Array.from({ length: 24 }, (_, k) => [1228.8 + Math.cos(k * Math.PI / 12) * 54, -2025 + Math.sin(k * Math.PI / 12) * 54]), 12.2, 34);
  },
};
/* distancia dun punto ao bordo dun polígono */
function museoLonxe(x, z, P) { return P.reduce((m, a, i) => { const b = P[(i + 1) % P.length], u = b[0] - a[0], v = b[1] - a[1], t = clamp(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1), 0, 1); return Math.min(m, Math.hypot(a[0] + u * t - x, a[1] + v * t - z)); }, 1e9); }
/* punto e rumbo a s metros do comezo dunha liña */
function museoEn(P, s) { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= L || i === P.length - 1) { const t = s / (L || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[0] - a[0], b[1] - a[1])]; } s -= L; } }
const MU = { amarelo: '#d29a2c', granate: '#6e1f1a', branco: '#c9c6bc', negro: '#1b1c1e' };

function buildMuseo(B, scene, Q) {
  if (typeof NORTE === 'undefined' || !NORTE) return; const vila = _rng; _rng = mulberry32(3819);
  const of = k => ({ polygonOffset: true, polygonOffsetFactor: k, polygonOffsetUnits: k }), F = LM.museo = frameAt(0, 0, 1041.2, -1550.9, Math.atan2(-0.322, 0.947));
  const M = {
    muro: new Batch(std({ map: museoCal(), roughness: 0.95 })), pedra: new Batch(std({ map: campoGranito(), color: 0xcfc7b8, roughness: 0.96 })),
    cuberta: new Batch(std({ map: museoOndulada(), color: 0x9a938a, roughness: 0.85 })), grava: new Batch(std({ map: TEX.gravel, color: 0x787b82, roughness: 1, ...of(-2) }), { cast: false }),
    losa: new Batch(std({ ...texLousas([120, 118, 112], 9, 60, 120), roughness: 0.9, ...of(-4) }), { cast: false }), formigon: new Batch(std({ map: museoFormigon(), roughness: 0.95, ...of(-4) }), { cast: false }),
    ferro: new Batch(std({ vertexColors: true, roughness: 0.38, metalness: 0.45 })), casca: new Batch(std({ map: campoCasca(), roughness: 0.95, vertexColors: true })),
    luz: new Batch(nightMat(std({ color: 0xf3e6c4, emissive: 0xffc878, emissiveIntensity: 0, roughness: 0.5 }), 0.05, 1.6)) };
  const T = (x, z) => terrainH(x, z), W0 = { pt: (x, z) => [x, z] };
  // peza solta en coordenadas do mundo: sobe enteira co terreo do seu pé
  const pon = (bat, g, x, z, yaw = 0, cor = null, y = 0) => { xform(g, x, T(x, z) + y, z, yaw); relRigid(g, x, z); bat.add(cor ? colorize(g, cor) : g); };
  const Z = { B, M, F, W0, T, pon, scene, Q, cx: (w, h, d, u, v, t, ry = 0, rx = 0, rz = 0) => xform(boxGeo(w, h, d), u, v, t, ry, rx, rz), cil: (r0, r1, h, n, u, v, t, rx = 0, rz = 0) => xform(new THREE.CylinderGeometry(r1, r0, h, n), u, v, t, 0, rx, rz) };
  museoNaves(Z); museoPatio(Z); museoXardin(Z); museoPorta(Z); museoTrenNeno(Z); museoRotonda(Z); museoCatenaria(Z);
  G.namedZones.push({ n: 'Museo do Ferrocarril', p: MUSEO.zona = [[1008, -1430], [1014, -1421], [1043, -1416], [1083, -1534], [1106, -1603], [1064, -1620], [1034, -1553]] });
  // plantas para o mapa: as naves e a ferradura
  { const { a0, cubertas, vias, r } = MUSEO, arco = (R, i) => { const a = (a0 + i * 360 / vias) * Math.PI / 180; return [1228.8 + Math.sin(a) * R, -2025 - Math.cos(a) * R]; }, k = Array.from({ length: cubertas + 1 }, (_, i) => i);
    MUSEO.plantas = [[F.pt(0, 0), F.pt(MUSEO.L, 0), F.pt(MUSEO.L, -MUSEO.fondo), F.pt(0, -MUSEO.fondo)], [...k.map(i => arco(r.fora, i)), ...k.reverse().map(i => arco(r.dentro, i))]]; }
  G.namedZones.push({ n: 'Rotonda das Locomotoras', p: Array.from({ length: 24 }, (_, k) => [1228.8 + Math.cos(k * Math.PI / 12) * 58, -2025 + Math.sin(k * Math.PI / 12) * 58]) });
  (G.tesouros = G.tesouros || {}).mferr = [MUSEO.zona, 3]; (G.semArbores = G.semArbores || []).push([[1041, -1551], [1080, -1537], [1103, -1603], [1064, -1617]]);
  for (const k in M) M[k].build(scene); _rng = vila;
}

/* ---------- texturas ---------- */
function museoCal() { const c = cnv(256, 256), x = c.getContext('2d'); x.fillStyle = MU.amarelo; x.fillRect(0, 0, 256, 256); blotches(x, 256, 256, 30, 14, 60, '#e8b850', 0.05, 0.16); blotches(x, 256, 256, 22, 8, 40, '#8a5f1a', 0.03, 0.1); noiseFill(x, 256, 256, 0, 14); return toTex(c); }
function museoOndulada() { const c = cnv(256, 256), x = c.getContext('2d'); for (let i = 0; i < 256; i++) { const v = 150 + Math.sin(i / 256 * Math.PI * 24) * 34; x.fillStyle = `rgb(${v},${v - 2},${v - 6})`; x.fillRect(i, 0, 1, 256); } x.fillStyle = 'rgba(40,36,30,.35)'; for (const y of [0, 128]) x.fillRect(0, y, 256, 3); blotches(x, 256, 256, 26, 10, 60, '#4a4636', 0.05, 0.2); noiseFill(x, 256, 256, 0, 14); return toTex(c); }
function museoFormigon() { const c = cnv(512, 512), x = c.getContext('2d'); x.fillStyle = '#8f897c'; x.fillRect(0, 0, 512, 512); blotches(x, 512, 512, 50, 20, 110, '#b7b0a0', 0.05, 0.2); blotches(x, 512, 512, 46, 12, 80, '#544e42', 0.04, 0.16); x.strokeStyle = 'rgba(50,46,40,.35)'; for (let i = 0; i < 9; i++) { let a = R() * 512, b = R() * 512; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 7; k++) x.lineTo(a += RR(-40, 40), b += RR(-40, 40)); x.stroke(); } noiseFill(x, 512, 512, 0, 16); return toTex(c); }

/* ---------- as dúas naves ---------- */
function museoFachada(x, P, ex) {
  const R_ = (u, y, a, b, c) => { x.fillStyle = c; x.fillRect(P.X(u), P.Y(y + b), P.S(a), P.S(b)); }, { L, xm } = MUSEO, H = P.H / P.ppm, g = MU.granate;
  R_(0, 0, L, H, MU.amarelo); blotches(x, P.W, P.H, 70, 30, 190, '#e8b850', 0.04, 0.12); blotches(x, P.W, P.H, 40, 16, 90, '#8a5f1a', 0.03, 0.08); noiseFill(x, P.W, P.H, 0, 12);
  for (let i = 0; i < 46; i++) { const u = R() * L, y0 = u < xm ? 11.6 : 9.8, l = RR(0.6, 3), q = x.createLinearGradient(0, P.Y(y0), 0, P.Y(y0 - l)); q.addColorStop(0, 'rgba(70,46,14,.12)'); q.addColorStop(1, 'rgba(70,46,14,0)'); x.fillStyle = q; x.fillRect(P.X(u), P.Y(y0), P.S(RR(0.06, 0.3)), P.S(l)); }
  ashlar(x, P, 0, 0, L, 1.3, [146, 130, 102], 0.36); R_(0, 1.27, L, 0.06, 'rgba(50,34,12,.45)'); R_(xm - 0.04, 0, 0.08, 9.8, 'rgba(70,46,14,.4)');
  const persiana = (u, w, h) => { R_(u, 0, w, h, '#8f979f'); for (let y = 0; y < h; y += 0.115) { R_(u, y, w, 0.03, 'rgba(40,46,54,.42)'); R_(u, y + 0.05, w, 0.03, 'rgba(235,242,250,.2)'); } R_(u, h - 0.5, w, 0.5, 'rgba(0,0,0,.28)'); };
  for (const u of [3.15, 9.7, 16.6]) { R_(u - 0.42, 0, 4.24, 5.1, g); persiana(u, 3.4, 4.65); }
  const reixa = (u, y, w, h, n, m) => { R_(u, y, w, h, '#1d262c'); const q = x.createLinearGradient(0, P.Y(y + h), 0, P.Y(y)); q.addColorStop(0, 'rgba(130,160,178,.5)'); q.addColorStop(1, 'rgba(30,40,46,.2)'); x.fillStyle = q; x.fillRect(P.X(u), P.Y(y + h), P.S(w), P.S(h)); if (ex) { ex.fillStyle = 'rgba(255,205,140,.5)'; ex.fillRect(P.X(u), P.Y(y + h), P.S(w), P.S(h)); }
    for (let k = 0; k <= n; k++) R_(u + w * k / n - 0.035, y, 0.07, h, '#d8d8d2'); for (let k = 0; k <= m; k++) R_(u, y + h * k / m - 0.035, w, 0.07, '#d8d8d2'); };
  R_(2.85, 7.1, 18, 1.95, g); for (const u of [3.35, 9.95, 16.75]) { R_(u - 0.12, 7.1, 3.34, 1.95, MU.amarelo); reixa(u, 7.25, 3.1, 1.62, 6, 3); }
  // nave do obradoiro: porta gris no medio e dúas fiestras estreitas
  R_(29.8, 0, 5, 5, g); persiana(30.4, 3.8, 4.5); for (let k = 0; k < 8; k++) R_(30.4 + k * 0.475, 0, 0.05, 4.5, 'rgba(40,46,54,.4)'); R_(31.9, 0, 0.85, 1.95, '#101214');
  for (const u of [26.1, 37.7]) { R_(u - 0.1, 4.45, 1.3, 0.5, g); reixa(u, 2.75, 1.1, 1.7, 2, 4); }
  R_(24.9, 6.9, 15.6, 1.45, '#1f55a6'); R_(24.9, 7.3, 15.6, 0.05, '#e0b23a'); x.textAlign = 'center'; x.textBaseline = 'middle';
  const txt = (t, u, y, h, w, c, f) => { x.fillStyle = c; x.font = `700 ${P.S(h)}px ${f}`; x.fillText(t, P.X(u), P.Y(y), P.S(w)); };
  txt('MUSEO DO FERROCARRIL', 32.7, 7.82, 0.86, 14.6, '#e2b43c', 'Georgia, "Times New Roman", serif'); txt('OBRADOIRO', 32.7, 7.08, 0.36, 5, '#e2b43c', 'Arial, sans-serif');
  txt('MUSEO DO FERROCARRIL DE GALICIA', 12, 10.35, 0.98, 19, '#2f3d52', '"Big Shoulders Display", "Arial Narrow", Arial, sans-serif');
  x.fillStyle = '#2f3d52'; for (const u of [10.9, 13.1]) R_(u - 0.02, 12.6, 0.04, 0.9, '#2f3d52');   // unha roda de locomotora no canto do escudo
  x.strokeStyle = '#2f3d52'; x.lineWidth = P.S(0.12); x.beginPath(); x.arc(P.X(12), P.Y(13.6), P.S(0.95), 0, 7); x.stroke(); x.lineWidth = P.S(0.07); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 6; x.beginPath(); x.moveTo(P.X(12 + Math.cos(a) * 0.95), P.Y(13.6 + Math.sin(a) * 0.95)); x.lineTo(P.X(12 - Math.cos(a) * 0.95), P.Y(13.6 - Math.sin(a) * 0.95)); x.stroke(); }
}
function museoNaves({ B, M, F, T, cx, cil, scene }) {
  const { L, fondo, xm, H, Hb, cume, cumeB } = MUSEO, [ccx, ccz] = F.pt(L / 2, -fondo / 2), y0 = T(ccx, ccz), hT = 17.4;
  const pon = (b, g, cor) => { xform(g, F.ox, y0, F.oz, F.rot); relRigid(g, ccx, ccz); b.add(cor ? colorize(g, cor) : g); return g; };
  const pano = (P, k) => { const g = new THREE.ShapeGeometry(new THREE.Shape(P.map(([a, b]) => new THREE.Vector2(a, b)))), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * k[0], u.getY(i) * k[1]); return g; };
  const perfil = [[0, -0.6], [L, -0.6], ...[...cumeB].reverse(), ...[...cume].reverse()];
  { const g = pano(perfil, [1 / L, 1 / hT]); pon({ add: q => { const m = new THREE.Mesh(q, elevMat(alzadoIluminado(L, hT, 46, museoFachada, [5, 12, 18, 32]), 0.8)); m.castShadow = m.receiveShadow = true; scene.add(m); } }, g); }
  { const g = pano(perfil.map(([a, b]) => [L - a, b]).reverse(), [0.25, 0.25]); g.rotateY(Math.PI); g.translate(L, 0, -fondo); pon(M.muro, g); }
  for (const [x, h, s] of [[0, H, -1], [L, Hb, 1]]) { const g = new THREE.PlaneGeometry(fondo, h + 0.6), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * fondo / 4, u.getY(i) * h / 4); g.rotateY(s * Math.PI / 2); g.translate(x, h / 2 - 0.3, -fondo / 2); pon(M.muro, g);
    pon(M.pedra, cx(0.12, 1.9, fondo, x + s * 0.04, 0.35, -fondo / 2)); for (let k = 0; k < 9; k++) { const z = -5 - k * 7.4; pon(B.vcol, cx(0.1, 1.7, 3.1, x + s * 0.02, h - 3.1, z), '#262f35'); for (let v = -1; v <= 1; v++) pon(B.vcol, cx(0.06, 1.7, 0.07, x + s * 0.09, h - 3.1, z + v * 0.78), MU.branco); pon(B.vcol, cx(0.06, 0.07, 3.1, x + s * 0.09, h - 3.1, z), MU.branco); pon(B.vcol, cx(0.24, 0.16, 3.4, x + s * 0.06, h - 4.05, z), MU.granate); } }
  // cubertas a dúas augas, por debaixo do remate da fachada, co aleiro voando sobre os muros laterais
  const agua = (xa, ya, xb, yb) => { const l = Math.hypot(xb - xa, yb - ya), g = new THREE.PlaneGeometry(l, fondo + 0.1), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getY(i) * fondo / 4, u.getX(i) * l / 4); g.rotateX(-Math.PI / 2); g.rotateZ(Math.atan2(yb - ya, xb - xa)); g.translate((xa + xb) / 2, (ya + yb) / 2, -fondo / 2 - 0.05); pon(M.cuberta, g); };
  agua(-0.4, 10.95, 12, 16.6); agua(12, 16.6, 24.1, 10.95); agua(24, 9.4, 32.3, 12.75); agua(32.3, 12.75, L + 0.4, 9.25);
  pon(M.muro, cx(0.2, 1.8, fondo, 24, 10.2, -fondo / 2)); pon(B.metalDark, cx(1, 0.5, fondo - 6, 12, 16.85, -fondo / 2)); pon(B.metalDark, cx(0.8, 0.4, fondo - 6, 32.3, 12.95, -fondo / 2));
  pon(B.metal, cil(0.28, 0.28, 0.9, 10, 12, 17.7, -0.8));
  // remate granate que segue os dous perfís, diante e detrás
  for (const z of [0.02, -fondo - 0.02]) for (const P of [cume, cumeB]) for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], l = Math.hypot(c - a, d - b); if (Math.abs(c - a) < 0.01) continue; pon(B.vcol, cx(l + 0.18, 0.24, 0.5, (a + c) / 2, (b + d) / 2 + 0.08, z, 0, 0, Math.atan2(d - b, c - a)), MU.granate); }
  for (const x of [0, xm]) pon(M.muro, cx(0.4, x ? 1.9 : 0.6, 0.4, x + (x ? 0 : 0.2), x ? 10.6 : 11.1, -0.22));
  // marcos en relevo, focos sobre as portas e farolas de parede
  for (const [u, w, h] of [[3.15, 3.4, 4.65], [9.7, 3.4, 4.65], [16.6, 3.4, 4.65], [30.4, 3.8, 4.5]]) { for (const s of [-1, 1]) pon(B.vcol, cx(0.42, h + 0.45, 0.16, u + w / 2 + s * (w / 2 + 0.21), (h + 0.45) / 2, 0.08), MU.granate); pon(B.vcol, cx(w, 0.45, 0.16, u + w / 2, h + 0.22, 0.08), MU.granate); }
  for (const u of [4.85, 11.4, 18.3, 32.3]) { pon(B.vcol, cx(0.16, 0.55, 0.14, u, 6, 0.08), MU.granate); pon(B.metalDark, cx(0.3, 0.2, 0.4, u, 5.95, 0.32)); pon(M.luz, cx(0.24, 0.05, 0.3, u, 5.83, 0.34)); const [a, b] = F.pt(u, 1.4); G.lamps.push({ x: a, y: y0 + 5.8, z: b }); }
  for (const u of [29.4, 35.2]) pon(M.luz, cx(0.22, 0.4, 0.22, u, 3, 0.16)); pon(B.vcol, cx(0.9, 1.05, 0.7, 38.6, 0.5, 0.8), '#2b6a3a');
  for (const [a, b, h] of [[0, xm, H], [xm, L, Hb]]) { const [x, z] = F.pt((a + b) / 2, -fondo / 2); addOBB(x, z, (b - a) / 2, fondo / 2, F.rot, h + 0.5, 'museo', y0 - 1); }
}

/* ---------- explanada: asfalto, grava, sinais e panca ---------- */
function museoPatio({ B, M, F, W0, pon, cx, cil, T, scene }) {
  chanCosta(F, [[20.6, 0], [41.2, 0], [41, 20], [38.9, 44], [34.2, 44], [28.5, 30], [22.6, 14]], B.asphalt, 0.05, 6, 5, true);
  B.asphalt.add(ribbon(NORTE_DATOS.paseo.slice(0, -1), 4.4, { step: 4, yOff: 0.05 }));
  chanCosta(W0, [[1041, -1551], [1060.6, -1544.2], [1052.6, -1521], [1043.9, -1499.8], [1040.6, -1491.4], [1036.6, -1482.6], [1025, -1449.7], [1017.6, -1425.2], [1007.5, -1425.2], [1031, -1551]], M.grava, 0.045, 3, 5);
  const bot = (g, x, z, yaw, cor, b = B.vcol) => pon(b, g, x, z, yaw, cor), ob = (x, z, r, h, t) => addCircCol0(x, z, r, h + 0.3, t, T(x, z) - 0.3);
  // sinal anano de luces, sinal mecánico de disco e agullas con contrapeso
  for (const [x, z] of [[1040.6, -1497], [1047.4, -1505], [1034.6, -1500]]) { bot(cx(0.5, 0.12, 0.4, 0, 0.1, 0), x, z, 0.3, '#a9a59a'); bot(cx(0.34, 0.62, 0.24, 0, 0.46, 0), x, z, 0.3, '#8d959a'); bot(cil(0.17, 0.17, 0.24, 10, 0, 0.77, 0, Math.PI / 2), x, z, 0.3, '#8d959a'); for (const y of [0.42, 0.68]) bot(cil(0.07, 0.07, 0.03, 8, 0, y, 0.14, Math.PI / 2), x, z, 0.3, '#d8d5c8'); ob(x, z, 0.3, 0.9, 'sinal'); }
  for (const [x, z] of [[1036.2, -1512], [1043.9, -1520.5], [1052, -1531]]) { bot(cx(1.5, 0.12, 0.3, 0, 0.12, 0), x, z, 0.4, '#3a332a'); bot(cx(0.3, 0.22, 0.3, 0.3, 0.26, 0), x, z, 0.4, MU.negro); bot(cil(0.025, 0.025, 1.1, 6, 0.55, 0.6, 0, 0, -0.75), x, z, 0.4, MU.negro); bot(cil(0.2, 0.2, 0.14, 12, 0.86, 0.36, 0, Math.PI / 2), x, z, 0.4, MU.negro); bot(cil(0.035, 0.035, 1.3, 8, -0.5, 0.75, 0), x, z, 0.4, MU.branco); bot(cx(0.3, 0.3, 0.05, -0.5, 1.45, 0, 0, 0, Math.PI / 4), x, z, 0.4, MU.negro); ob(x, z, 0.5, 1, 'agulla'); }
  // panca de manobras: bastidor gris con pancas e rodas de garganta
  { const x = 1055.2, z = -1512.6, y = 0.35; bot(cx(2.1, 0.16, 0.3, 0, 0.1, -0.35), x, z, y, '#2e271f'); bot(cx(2.1, 0.16, 0.3, 0, 0.1, 0.35), x, z, y, '#2e271f'); for (const s of [-1, 1]) for (const k of [-1, 1]) bot(cx(0.13, 1.5, 0.13, s * 0.33, 0.85, k * 0.24, 0, k * -0.16), x, z, y, '#7f8a92'); bot(cx(0.95, 0.4, 0.4, 0, 1.6, 0), x, z, y, '#87929a');
    for (let k = 0; k < 4; k++) bot(cil(0.022, 0.022, 0.95, 6, -0.3 + k * 0.2, 2.05, 0.05 * k, 0.2 - k * 0.14), x, z, y, '#a4adb3'); bot(xform(new THREE.TorusGeometry(0.42, 0.05, 6, 20), 0.62, 1.2, 0, Math.PI / 2), x, z, y, '#59636a'); for (let k = 0; k < 3; k++) bot(cx(0.04, 0.82, 0.05, 0.62, 1.2, 0, 0, k * 1.05), x, z, y, '#59636a'); addOBB(x, z, 1, 0.5, y, 2, 'panca', T(x, z) - 0.3); }
  for (const [x, z] of [[1059.4, -1521.5]]) { bot(cil(0.13, 0.1, 1.1, 10, 0, 0.55, 0), x, z, 0, '#8d959a'); bot(cil(0.2, 0.2, 0.2, 10, 0, 1.2, 0), x, z, 0, '#8d959a'); ob(x, z, 0.22, 1.3, 'sinal'); }
  // caseta amarela con porta en arco e tellado de lousa
  { const x = 1037.6, z = -1537, y = F.rot, q = (g, c, b) => bot(g, x, z, y, c, b); q(cx(2.4, 2.9, 2.4, 0, 1.45, 0), null, M.muro); q(cx(2.6, 0.45, 2.6, 0, 0.22, 0), MU.granate); q(cx(1.05, 1.7, 0.08, 0, 1.2, 1.21), '#17191b'); q(xform(new THREE.CylinderGeometry(0.525, 0.525, 0.08, 16, 1, false, 0, Math.PI), 0, 2.05, 1.21, 0, Math.PI / 2, Math.PI / 2), '#17191b'); q(xform(new THREE.TorusGeometry(0.62, 0.1, 6, 14, Math.PI), 0, 2.05, 1.22), MU.granate); for (const s of [-1, 1]) q(cx(0.18, 1.7, 0.12, s * 0.62, 1.2, 1.22), MU.granate);
    { const g = new THREE.BufferGeometry(), V = [[-1.2, 2.9, 1.2], [1.2, 2.9, 1.2], [0, 3.75, 1.2], [1.2, 2.9, -1.2], [-1.2, 2.9, -1.2], [0, 3.75, -1.2]]; g.setAttribute('position', new THREE.Float32BufferAttribute(V.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(V.flatMap(v => [v[0] / 4, v[1] / 4]), 2)); g.setIndex([0, 1, 2, 3, 4, 5]); g.computeVertexNormals(); q(g, null, M.muro); }
    for (const s of [-1, 1]) q(xform(boxGeo(1.95, 0.12, 3.1, [3, 3]), s * 0.78, 3.28, 0, 0, 0, -s * 0.62), null, B.slate); addOBB(x, z, 1.3, 1.3, y, 3, 'caseta', T(x, z) - 0.3); }
  // cartel amarelo do quilómetro cero, na farola da entrada
  { const x = 1024.4, z = -1436.5, y = 0.3, t = textTex('MUSEO DO FERROCARRIL', { w: 256, h: 192, bg: '#c99318', size: 1 }), c = t.image, k = c.getContext('2d'); k.strokeStyle = '#e8e6de'; k.lineWidth = 12; k.strokeRect(6, 6, 244, 180); k.strokeStyle = '#1b1c1e'; k.lineWidth = 8; k.strokeRect(17, 17, 222, 158); k.fillStyle = '#1b1c1e'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = '700 31px Arial, sans-serif'; ['MUSEO DO', 'FERROCARRIL', '00 · METROS'].forEach((s, i) => k.fillText(s, 128, 56 + i * 41, 200)); t.needsUpdate = true;
    const b = new Batch(std({ map: t, roughness: 0.6 })); pon(b, cx(1.1, 0.82, 0.05, 0.62, 2.5, 0), x, z, y); b.build(scene); museoFarol({ B, M, pon, T }, x, z, y); }
}
/* farola negra de forxa con lanterna, como as do andén */
function museoFarol({ B, M, pon, T }, x, z, yaw = 0, y0 = 0) {
  const p = (g, b = B.vcol, c = '#17191a') => pon(b, g, x, z, yaw, b === B.vcol ? c : null, y0), cil = (r0, r1, h, y, n = 10) => xform(new THREE.CylinderGeometry(r1, r0, h, n), 0, y + h / 2, 0);
  p(cil(0.2, 0.15, 0.6, 0, 8)); p(cil(0.17, 0.17, 0.08, 0.6)); p(cil(0.075, 0.05, 2.9, 0.65)); p(cil(0.1, 0.1, 0.06, 2.2)); p(cil(0.05, 0.14, 0.14, 3.55, 6)); p(cil(0.13, 0.22, 0.42, 3.69, 4), M.luz); p(cil(0.27, 0.05, 0.22, 4.11, 4)); p(cil(0.03, 0.02, 0.16, 4.32));
  addCircCol0(x, z, 0.17, 4, 'farola', T(x, z) - 0.2); G.lamps.push({ x, y: T(x, z) + y0 + 3.9, z });
}

/* ---------- xardín: céspede, andén, apeadeiro, chopos vellos e bancos ---------- */
function museoXardin(Z) {
  const { B, M, W0, pon, cx, cil, T } = Z, a = [1019.4, -1424.6], b = [1038.4, -1481.7], ux = b[0] - a[0], uz = b[1] - a[1], L = Math.hypot(ux, uz), yaw = Math.atan2(ux, uz);
  chanCosta(W0, NORTE_DATOS.xardin, B.park, 0.06, 4, 4);
  // o andén é unha lousa de 35 cm con bordo branco: marco propio, con z ao longo
  const A = makeFrame(a[0], a[1], yaw), prev = G._frame; G._frame = { ox: A.ox, oz: A.oz, rot: yaw }; addSWRect(-1.25, 0, 1.25, L, 0.35); G._frame = prev;
  chanCosta(A, [[-1.2, 0], [1.2, 0], [1.2, L], [-1.2, L]], M.losa, 0.36, 4, 4, true);
  for (let s = 0; s < L; s += 4) { const l = Math.min(4, L - s); for (const u of [-1, 1]) { const [x, z] = A.pt(u * 1.22, s + l / 2); pon(B.vcol, cx(0.22, 0.6, l + 0.02, 0, 0.09, 0), x, z, yaw, MU.branco); } } for (const s of [0, L]) { const [x, z] = A.pt(0, s); pon(B.vcol, cx(2.6, 0.6, 0.2, 0, 0.085, 0), x, z, yaw, MU.branco); }
  for (const s of [4, 18, 32, 46]) { const [x, z] = A.pt(0.75, s); museoFarol(Z, x, z, yaw, 0.35); }
  // apeadeiro: cuarto amarelo, pés dereitos de madeira e tellado dunha auga, moi tendido
  { const F = LM.apeadeiro = frameAt(0, 0, 1043.2, -1483.9, -0.325), c = F.pt(0, 0), q = (g, k, b = B.vcol) => { xform(g, c[0], T(...c), c[1], F.rot); relRigid(g, ...c); b.add(k ? colorize(g, k) : g); };
    q(cx(5.2, 3.1, 4.6, -3.4, 1.45, 0), null, M.muro); q(cx(5.4, 0.5, 4.8, -3.4, 0.2, 0), null, M.pedra); q(cx(1, 2.1, 0.1, -3.4, 1.2, 2.31), '#5a3a22'); q(cx(0.1, 1, 1.4, -0.78, 1.75, 0), '#1f262a');
    for (const [x, z] of [[-6.4, 3.3], [-0.6, 3.3], [2.6, 3.3], [6.2, 3.3], [-6.4, -3.3], [-0.6, -3.3], [2.6, -3.3], [6.2, -3.3]]) { const h = 3.55 - x * 0.09; q(cx(0.24, h + 0.3, 0.24, x, h / 2 - 0.15, z), '#4a3322'); q(cx(0.5, 0.3, 0.5, x, 0.1, z), null, M.pedra); const [u, v] = F.pt(x, z); addCircCol0(u, v, 0.2, h, 'poste', T(u, v) - 0.3); }
    for (const z of [-3.3, 0, 3.3]) q(cx(13.4, 0.26, 0.2, 0, 3.55, z, 0, 0, -0.09), '#4a3322'); for (let x = -6.6; x <= 6.7; x += 0.95) q(cx(0.12, 0.14, 7.8, x, 3.74 - x * 0.09, 0), '#5a4028');
    { const g = boxGeo(13.9, 0.14, 8, [3, 3]); xform(g, 0, 3.92, 0, 0, 0, -0.09); q(g, null, B.tile); q(cx(13.9, 0.05, 8, 0, 3.8, 0, 0, 0, -0.09), '#5a4028'); }
    { const [x, z] = F.pt(-3.4, 0); addOBB(x, z, 2.65, 2.35, F.rot, 3.3, 'caseta', T(x, z) - 0.3); } G.lamps.push({ x: c[0], y: T(...c) + 3.2, z: c[1] }); }
  // chopos de tronco groso
  const copas = [];
  for (const [x, z, s, m] of [[1027.2, -1437.6, 1.1, 1], [1035.8, -1447.2, 1, 0], [1038.7, -1456, 1.08, 0], [1043.5, -1464.5, 0.95, 0], [1034.7, -1462, 0.9, 1]]) museoChopo(Z, x, z, s, m, copas);
  { const g = new THREE.IcosahedronGeometry(1, 1), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const f = 0.8 + Math.abs(Math.sin(q.getX(i) * 9 + q.getY(i) * 13 + q.getZ(i) * 11)) * 0.36; q.setXYZ(i, q.getX(i) * f * 2.4, 6.2 + q.getY(i) * f * 2.1, q.getZ(i) * f * 2.4); } g.computeVertexNormals();   // á mesma altura ca as outras copas: o sombreado das follas depende dela
    const m = new THREE.InstancedMesh(g, MAT.leaves, copas.length), o = new THREE.Object3D(), c = new THREE.Color(); copas.forEach(([x, y, z, e, h], i) => { e /= 2.4; o.position.set(x, y - 6.2 * e, z); o.rotation.set(0, h * 6.28, 0); o.scale.set(e, e, e); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHSL(0.21 + h * 0.06, 0.4, 0.24 + h * 0.08).convertSRGBToLinear()); }); m.castShadow = m.receiveShadow = true; Z.scene.add(m); }
  // bancos de travesas e mesa
  for (const [x, z, r] of [[1038.9, -1450.6, 0.5], [1040.8, -1460.4, 0.4], [1047.2, -1474, 0.35], [1024.8, -1431, 2.2]]) { for (const s of [-1, 1]) pon(B.vcol, cx(0.24, 0.42, 0.4, s * 0.75, 0.21, 0), x, z, r, '#3b2d20'); pon(B.vcol, cx(2.1, 0.14, 0.46, 0, 0.48, 0), x, z, r, '#5a4028'); addOBB(x, z, 1.05, 0.25, r, 0.85, 'banco', T(x, z) - 0.3); G.seats.push({ x, z, yaw: r, y: T(x, z), sit: true }); }
  // sinal de luces branco e negro no medio do céspede
  { const x = 1041.2, z = -1470.2; pon(B.vcol, cil(0.16, 0.16, 0.5, 10, 0, 0.25, 0), x, z, 0, MU.negro); pon(B.vcol, cil(0.11, 0.09, 2.4, 10, 0, 1.6, 0), x, z, 0, MU.branco); pon(B.vcol, cx(0.4, 1.1, 0.26, 0, 3.1, 0), x, z, -0.3, '#9ba1a4'); for (const y of [2.8, 3.1, 3.4]) pon(B.vcol, cil(0.09, 0.09, 0.04, 10, 0, y, 0.14, Math.PI / 2), x, z, -0.3, y > 3.3 ? '#2f8a4a' : y > 3 ? '#b8862a' : '#a32a22'); addCircCol0(x, z, 0.2, 3.6, 'sinal', T(x, z) - 0.2); }
}
/* chopo vello: tronco groso e retorto; m = 1 é o tronco seco, case sen follas */
function museoChopo({ M, pon, T }, x, z, s, seco, copas) {
  let n = 0; const h = () => cenHash(x, z, n++), V = (a, b, c) => new THREE.Vector3(a, b, c), up = V(0, 1, 0), poe = (b, g, c) => { g.scale(s, s, s); pon(b, g, x, z, 0, c); }, cor = seco ? '#94694a' : '#c9bda4';
  const cana = (a, b, r0, r1, l = 9) => { const d = b.clone().sub(a), k = d.length(), g = new THREE.CylinderGeometry(r1, r0, k * 1.05, l, 2), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const f = 1 + Math.sin(Math.atan2(q.getZ(i), q.getX(i)) * 5 + q.getY(i) * 1.3) * 0.09; q.setX(i, q.getX(i) * f); q.setZ(i, q.getZ(i) * f); } g.computeVertexNormals(); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize()))); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); poe(M.casca, g, cor); };
  cana(V(0, -0.3, 0), V(0.05, 0.6, 0), 1, 0.66, 11); cana(V(0.05, 0.5, 0), V((h() - 0.5) * 0.4, 3.4, (h() - 0.5) * 0.4), 0.66, 0.52, 11);
  const puntas = []; for (let k = 0; k < 4; k++) { const a = k * 1.57 + h(), p = V(0, 3.1, 0), q = V(Math.cos(a) * 1.3, 5 + h(), Math.sin(a) * 1.3), t = V(Math.cos(a) * 2, 7 + h() * 1.4, Math.sin(a) * 2); cana(p, q, 0.34, 0.2, 7); cana(q, t, 0.2, 0.07, 6); puntas.push(q, t); }
  // a copa vai coas follas das demais árbores do xogo (MAT.leaves), en mallas instanciadas
  for (let k = 0; k < (seco ? 6 : 22); k++) { const p = puntas[k % 8], a = h() * 6.28, r = seco ? 0.4 : 1.6; copas.push([x + (p.x + Math.cos(a) * r) * s, T(x, z) + (p.y + (h() - 0.35) * (seco ? 1 : 2.6)) * s, z + (p.z + Math.sin(a) * r) * s, ((seco ? 0.6 : 1.05) + h() * 0.75) * s, h()]); }
  addCircCol0(x, z, 0.72 * s, 5, 'arbore', T(x, z) - 0.5);
}

/* ---------- porta con arco, valado de travesas, barreira, caseta verde e automotor ---------- */
function museoPorta(Z) {
  const { B, M, pon, cx, cil, T, scene } = Z, a = [1013.5, -1424.5], b = [1042.5, -1419.5], F = LM.museoPorta = makeFrame(MUSEO.porta.x, MUSEO.porta.z, Math.atan2(-0.17, 0.985)), W = 5.4;
  const loc = p => F.inv(...p)[0], x0 = loc(a), x1 = loc(b), en = (g, u, v, c, bat = B.vcol, y = 0) => { const [x, z] = F.pt(u, v); pon(bat, g, x, z, F.rot, c, y); };
  chanCosta(Z.W0, [[1008, -1405], [1016, -1423.6], [1042, -1419.2], [1038.5, -1408], [1033, -1402], [1018, -1403]], B.asphalt, 0.02, 6, 4);
  // travesas vellas de punta, cada unha dun alto e dun castaño; á esquerda da porta queda un paso para a xente
  let k = 0; for (let u = x0; u <= x1; u += 0.275, k++) { if (Math.abs(u) < W / 2 + 0.25 || u > -W / 2 - 1.9 && u < 0) continue; const h = 1.1 + cenHash(k, 3) * 0.22, c = ['#3a2f26', '#2b2621', '#4a392c', '#352b25', '#5a4536', '#2f2b28'][Math.floor(cenHash(k, 5) * 6)];
    en(cx(0.24, h, 0.15, 0, h / 2, 0, 0, (cenHash(k, 7) - 0.5) * 0.06, (cenHash(k, 9) - 0.5) * 0.05), u, 0, c); const g = new THREE.ConeGeometry(0.165, 0.22, 4); g.rotateY(Math.PI / 4); g.scale(1, 1, 0.65); g.translate(0, h + 0.1, 0); en(g, u, 0, c); }
  for (const [p, q] of [[x0 - 0.1, -W / 2 - 1.9], [W / 2 + 0.2, x1 + 0.1]]) { const [x, z] = F.pt((p + q) / 2, 0); addOBB(x, z, (q - p) / 2, 0.15, F.rot, 1.6, 'valado', T(x, z) - 0.3); }
  for (let u = x0; u <= x1; u += 2.9) if (Math.abs(u) > W / 2 + 0.3 && !(u > -W / 2 - 1.9 && u < 0)) en(cil(0.035, 0.035, 2.2, 6, 0, 1.1, 0), u, 0.24, '#8d9496');
  // porta: un só lenzo recortado, con letras só pola cara de fóra
  const lenzo = fóra => { const S = 220, w = W * S, h = 3 * S, c = cnv(w, h), x = c.getContext('2d'), X = u => (u + W / 2) * S, Y = y => h - y * S, R0 = 3.72, cy = 2.32 - R0, r = R0 * S, X0 = X(0), Yc = Y(cy), a0 = Math.asin((W / 2 - 0.08) / (R0 + 0.21));
    x.lineCap = 'butt'; const liña = (u0, y0, u1, y1, g, cor) => { x.strokeStyle = cor; x.lineWidth = g * S; x.beginPath(); x.moveTo(X(u0), Y(y0)); x.lineTo(X(u1), Y(y1)); x.stroke(); };
    for (let u = -2.6; u <= 2.6; u += 0.085) { const t = cy + Math.sqrt(Math.max(0, (R0 - 0.2) ** 2 - u * u)); if (t > 1.24) liña(u, 1.24, u, t, 0.012, '#a9adad'); } for (let y = 1.3; y < 2.2; y += 0.085) { const m = Math.sqrt(Math.max(0, (R0 - 0.2) ** 2 - (y - cy) ** 2)); liña(-Math.min(m, 2.6), y, Math.min(m, 2.6), y, 0.012, '#a9adad'); }
    for (let i = -16; i <= 16; i++) { x.save(); x.beginPath(); x.rect(X(-2.62), Y(1.2), 5.24 * S, 1.12 * S); x.clip(); const u = i * 0.29, c1 = i % 4 === 0 ? '#e2e2dc' : '#191a1c', c2 = i % 4 === 2 ? '#e2e2dc' : '#191a1c'; liña(u, 0.1, u + 1.1, 1.2, 0.035, c1); liña(u + 1.1, 0.1, u, 1.2, 0.035, c2); x.restore(); }
    for (const y of [0.1, 1.22]) liña(-W / 2 + 0.05, y, W / 2 - 0.05, y, 0.07, '#191a1c'); for (const u of [-W / 2 + 0.08, 0, W / 2 - 0.08]) liña(u, 0.02, u, Math.abs(u) < 1 ? 2.2 : 1.6, 0.07, '#191a1c'); for (const u of [-W / 2 + 0.17, 0.02, W / 2 - 0.17]) liña(u, 0.7, u, 1.1, 0.07, '#e2e2dc');
    for (let i = -13; i <= 13; i++) { const q = i / 13 * a0, ox = Math.sin(q), oy = Math.cos(q), g = R0 + 0.2; x.fillStyle = '#ecebe4'; x.save(); x.translate(X0 + ox * g * S, Yc - oy * g * S); x.rotate(q); x.fillRect(-0.012 * S, -0.1 * S, 0.024 * S, 0.1 * S); x.beginPath(); x.moveTo(0, -0.2 * S); x.lineTo(0.035 * S, -0.09 * S); x.lineTo(-0.035 * S, -0.09 * S); x.fill(); x.restore(); }
    x.strokeStyle = '#141517'; x.lineWidth = 0.42 * S; x.beginPath(); x.arc(X0, Yc, r, -Math.PI / 2 - a0, -Math.PI / 2 + a0); x.stroke();
    if (fóra) { x.fillStyle = '#f2f1ea'; x.font = `700 ${0.31 * S}px "Times New Roman", Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; const t = 'Museo do Ferrocarril de Galicia', an = [...t].map(l => x.measureText(l).width), tot = an.reduce((m, v) => m + v, 0), f = Math.min(1.12, 2 * a0 * 0.93 * r / tot); let q = -tot * f / r / 2; [...t].forEach((l, i) => { q += an[i] * f / r / 2; x.save(); x.translate(X0 + Math.sin(q) * r, Yc - Math.cos(q) * r); x.rotate(q); x.fillText(l, 0, 0.01 * S); x.restore(); q += an[i] * f / r / 2; }); }
    const tx = toTex(c, false), m = new THREE.Mesh(new THREE.PlaneGeometry(W, 3), std({ map: tx, alphaTest: 0.45, roughness: 0.6 })); return m; };
  for (const s of [1, -1]) { const m = lenzo(s > 0), g = m.geometry; if (s < 0) g.rotateY(Math.PI); g.translate(0, 1.5, s * 0.02); const [x, z] = F.pt(0, 0); xform(g, x, T(x, z), z, F.rot); relRigid(g, x, z); m.castShadow = s > 0; m.receiveShadow = true; scene.add(m); }
  for (const s of [-1, 1]) { const u = s * (W / 2 + 0.1); en(cil(0.11, 0.09, 2.05, 10, 0, 1.02, 0), u, 0, MU.negro); en(cil(0.16, 0.13, 0.35, 10, 0, 0.17, 0), u, 0, MU.negro); if (s > 0) { en(cil(0.1, 0.1, 0.3, 10, 0, 1.75, 0), u, 0, MU.branco); en(xform(new THREE.SphereGeometry(0.15, 12, 8), 0, 2.18, 0), u, 0, MU.negro); } }
  { const [x, z] = F.pt(0, 0); addOBB(x, z, W / 2 + 0.2, 0.12, F.rot, 2.6, 'porta-museo', T(x, z) - 0.3); }
  // barreira ergueita, a bandas brancas e vermellas
  for (let i = 0; i < 9; i++) en(xform(cil(0.075 - i * 0.004, 0.071 - i * 0.004, 0.64, 8, 0, 0.32 + i * 0.63, 0), 2.5, 1.1, -1.1, 0, 0, 0.3), 0, 0, i % 2 ? '#a5231e' : '#dedcd4'); en(cx(0.4, 1.1, 0.4, 2.55, 0.55, -1.1), 0, 0, MU.negro);
  // caseta verde do garda, con tellado gris de chapa
  { const u = 4.7, v = -1.9; en(cx(2.1, 2.15, 1.7, 0, 1.07, 0), u, v, '#17693c'); for (let i = 0; i < 8; i++) en(cx(0.03, 2.1, 1.74, -0.95 + i * 0.27, 1.07, 0), u, v, '#125430'); en(cx(0.72, 1.7, 0.06, 0.35, 0.9, 0.87), u, v, '#1d7a48'); en(cx(0.6, 0.5, 0.06, -0.5, 1.45, 0.87), u, v, '#22292c'); en(cx(2.6, 0.09, 1.35, 0, 2.42, 0.6, 0, 0.42), u, v, '#59656b'); en(cx(2.6, 0.09, 1.35, 0, 2.42, -0.6, 0, -0.42), u, v, '#59656b'); const [x, z] = F.pt(u, v); addOBB(x, z, 1.1, 0.9, F.rot, 2.5, 'caseta', T(x, z) - 0.3); }
  // muro branco vello ao longo da rúa, polo lado do museo
  { const eixo = [[1048.6, -1439], [1061.2, -1471], [1064.7, -1480.9], [1082.6, -1531.6]], P = [[1042.4, -1420.4], ...offsetLine(eixo, 2.9).some(p => p[0] < 1046) ? offsetLine(eixo, 2.9) : offsetLine(eixo, -2.9)]; MUSEO.muro = P;
    for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(l / 4), yaw = Math.atan2(q[0] - p[0], q[1] - p[1]); for (let j = 0; j < n; j++) { const f = (j + 0.5) / n, x = lerp(p[0], q[0], f), z = lerp(p[1], q[1], f); pon(B.vcol, cx(0.22, 2.3, l / n + 0.03, 0, 0.95, 0), x, z, yaw, '#cfccc2'); pon(B.vcol, cx(0.34, 0.1, l / n + 0.03, 0, 2.14, 0), x, z, yaw, '#8f8a7d'); addOBB(x, z, 0.14, l / n / 2, yaw, 2.4, 'muro', T(x, z) - 0.3); } } }
  // automotor amarelo de tres coches, parado na vía da entrada
  const via = [[1016.7, -1426.6], [1023.8, -1450.4], [1026.9, -1460.1], [1030.7, -1470.4], [1039, -1492.9], [1045, -1507.7]];
  for (let i = 0; i < 3; i++) { const [x, z, r] = museoEn(via, 11 + i * 17.4), yaw = r + Math.PI; museoCoche(Z, x, z, yaw, { L: 16.8, cor: '#c98f12', lados: '#b5b0a2', teito: '#6d7376', testa: i === 0 ? 1 : i === 2 ? -1 : 0, tipo: 'automotor' }); }
}

/* ---------- material rodante ---------- */
/* coche, automotor ou locomotora: orixe no centro da vía, z cara á testa; y = 0 no chan (o carril vai a 0,36 m) */
function museoCoche(Z, x, z, yaw, o) {
  const { B, M, pon, cx, cil, T } = Z, b = o.brillo === false ? B.vcol : M.ferro, p = (g, c) => pon(b, g, x, z, yaw, c), { L, cor } = o, w = 2.8, y0 = 1.15, h = 2.45, top = y0 + h, lados = o.lados || cor, bo = '#17181a';
  p(cx(w, h, L, 0, y0 + h / 2, 0), lados); { const g = new THREE.CylinderGeometry(w / 2, w / 2, L + 0.1, 14, 1, false, -Math.PI / 2, Math.PI); g.rotateX(Math.PI / 2); g.scale(1, 0.42, 1); g.translate(0, top, 0); p(g, o.teito || '#8f9190'); }
  p(cx(w - 0.3, 0.6, L - 0.6, 0, 0.95, 0), bo); for (const s of [-1, 1]) { const c = s * (L / 2 - 3); p(cx(2.2, 0.35, 2.7, 0, 0.8, c), bo); for (const u of [-1, 1]) for (const k of [-0.95, 0.95]) p(cil(0.44, 0.44, 0.14, 14, u * 0.84, 0.8, c + k, 0, Math.PI / 2), '#3a3634'); for (const u of [-0.85, 0.85]) p(cil(0.2, 0.2, 0.5, 10, u, 1.12, s * (L / 2 + 0.2), Math.PI / 2), bo); }
  const fiestras = (n, a, h0, hh, f = 0.62) => { for (const s of [-1, 1]) for (let k = 0; k < n; k++) p(cx(0.05, hh, L / n * f, s * (w / 2 + 0.005), h0, -L / 2 + (k + 0.5) * L / n), '#1a2126'); };
  if (o.tipo === 'automotor') { // costados crema con portas amarelas e testa redondeada
    fiestras(8, 0, 2.55, 0.85, 0.72); for (const s of [-1, 1]) { p(cx(0.04, 0.5, L, s * (w / 2 + 0.01), 1.4, 0), '#4d5254'); for (const c of [-0.36, 0.05, 0.38]) p(cx(0.07, 2.25, 1.15, s * (w / 2 + 0.01), 2.35, c * L), cor); }
    for (const c of [-0.25, 0.22]) p(cx(1.7, 0.5, 2.6, 0, top + 0.75, c * L), '#50575b');
    if (o.testa) { const t = o.testa * (L / 2), q = o.testa; p(cx(w + 0.04, h + 0.05, 0.9, 0, y0 + h / 2, t), cor); { const g = new THREE.CylinderGeometry(w / 2 + 0.02, w / 2 + 0.02, 0.9, 14, 1, false, -Math.PI / 2, Math.PI); g.rotateX(Math.PI / 2); g.scale(1, 0.44, 1); g.translate(0, top, t); p(g, cor); } p(cx(w - 0.1, 0.35, 0.3, 0, 1, t + q * 0.4), '#8c1f1a');
      const f = t + q * 0.46; for (const u of [-0.86, 0.86]) { p(cx(0.86, 0.8, 0.06, u, 2.75, f), '#1c2327'); p(cx(0.74, 0.68, 0.04, u, 2.75, f + q * 0.03), '#6d7f86'); for (const v of [0, 0.22]) p(cil(0.09, 0.09, 0.06, 10, u + (v - 0.11), 1.55, f, Math.PI / 2), v ? '#a32a22' : '#e8e2c8'); p(cil(0.1, 0.1, 0.06, 10, u * 0.12, top + 0.2, f, Math.PI / 2), '#e8e2c8'); } p(cx(0.72, 1.05, 0.05, 0, 2.6, f), '#3b4347'); p(cx(0.5, 0.65, 0.04, 0, 2.75, f + q * 0.03), '#6d7f86'); p(cx(w - 0.2, 0.1, 0.05, 0, 2.2, f), '#3b4347'); }
  } else if (o.tipo === 'maquina') { // locomotora de dúas cabinas: faixas, fiestras de cabina e focos
    for (const s of [-1, 1]) { for (const c of [-0.36, 0.36]) p(cx(0.06, 0.7, 0.9, s * (w / 2 + 0.01), 2.95, c * L), '#1a2126'); for (let k = 0; k < 4; k++) p(cx(0.06, 0.7, 1.2, s * (w / 2 + 0.01), 2.9, (k - 1.5) * 1.9), '#2f3a34'); p(cx(0.05, 0.16, L, s * (w / 2 + 0.01), 1.75, 0), o.faixa); }
    for (const q of [-1, 1]) { const f = q * (L / 2 + 0.03); for (const u of [-0.62, 0.62]) p(cx(1.05, 0.72, 0.06, u, 3, f), '#1a2126'); p(cx(w, 0.16, 0.05, 0, 1.75, f), o.faixa); p(cx(w - 0.1, 0.45, 0.25, 0, 1, f), o.parachoques || '#8c1f1a'); for (const u of [-0.95, 0.95]) p(cil(0.14, 0.14, 0.08, 12, u, 2.1, f, Math.PI / 2), '#efe9cc'); p(cil(0.17, 0.17, 0.1, 12, 0, top + 0.15, f, Math.PI / 2), '#efe9cc'); }
    if (o.panto) for (const c of [-3.5, 3.5]) { p(cx(1.5, 0.1, 1.2, 0, top + 0.7, c), '#7a3a30'); for (const u of [-0.6, 0.6]) { p(cx(0.05, 0.05, 1.7, u, top + 1, c + 0.3, 0, -0.5), '#3a3d3f'); } p(cx(1.8, 0.05, 0.12, 0, top + 1.42, c + 0.95), '#3a3d3f'); }
  } else { // coche de viaxeiros visto de testa: porta entre dúas fiestras e fol
    fiestras(o.n || 9, 0, 2.65, 0.85, 0.6); for (const s of [-1, 1]) if (o.faixa) p(cx(0.05, 0.12, L, s * (w / 2 + 0.01), 3.35, 0), o.faixa);
    for (const q of [-1, 1]) { const f = q * (L / 2 + 0.03); p(cx(0.95, 2.05, 0.08, 0, 2.25, f), o.porta || '#c8c5b8'); for (const u of [-0.24, 0.24]) p(cx(0.34, 0.8, 0.05, u, 2.65, f + q * 0.04), '#1a2126'); for (const u of [-1, 1]) p(cx(0.5, 0.75, 0.05, u, 2.65, f), '#1a2126'); for (const u of [-0.55, 0.55]) p(cx(0.08, 2.2, 0.16, u, 2.3, f), bo); }
  }
  addOBB(x, z, 1.5, L / 2, yaw, 4.4, 'tren', T(x, z) - 0.3);
}
/* locomotora de vapor co seu ténder: caldeira con cintas de latón, faixa vermella e catro rodas motrices por banda */
function museoVapor(Z, x, z, yaw, o) {
  const { M, pon, cx, cil, T } = Z, y0 = o.y || 0, p = (g, c = '#1c1d20') => pon(M.ferro, g, x, z, yaw, c, y0), ver = '#a3211b', lat = '#a8842c', PI2 = Math.PI / 2, tubo = (r, l, y, c, k = 20) => cil(r, r, l, k, 0, y, c, PI2);
  // máquina: do parachoques (z = 12) ao final da cabina (z = −2,2)
  p(tubo(0.98, 9.6, 2.95, 5.2)); p(tubo(1.02, 1.9, 2.95, 9.9)); p(tubo(0.86, 0.12, 2.95, 10.9), '#26282b'); p(cx(0.08, 1.5, 0.06, 0, 2.95, 10.98), '#3a3d40'); p(cx(1.5, 0.08, 0.06, 0, 2.95, 10.98), '#3a3d40'); p(cil(0.17, 0.17, 0.12, 12, 0, 2.95, 11, PI2), '#8f8a78');
  for (const c of [0.8, 2.3, 3.8, 5.3, 6.8, 8.6]) p(tubo(1.005, 0.09, 2.95, c), lat); p(cil(0.34, 0.42, 0.6, 14, 0, 4.1, 10), '#141517'); p(cil(0.44, 0.4, 0.1, 14, 0, 4.4, 10), '#141517');
  { const g = new THREE.SphereGeometry(0.5, 14, 8); g.scale(1, 0.62, 2.9); g.translate(0, 3.95, 5.4); p(g, '#232528'); } p(cx(1.5, 0.12, 0.1, 0, 4.25, 8.3), '#2a2c2f');
  p(cx(2.5, 0.3, 13.6, 0, 1.55, 5), '#1c1d20'); for (const s of [-1, 1]) { p(cx(0.62, 0.08, 10.6, s * 1.13, 2.15, 5.9), '#25272a'); p(cx(0.05, 0.16, 10.6, s * 1.45, 2.12, 5.9), ver); p(cx(0.05, 0.16, 1.6, s * 1.45, 1.85, 11.5, 0, 0.36), ver); p(cil(0.42, 0.42, 1.5, 14, s * 1.22, 1.2, 9.6, PI2)); p(cil(0.44, 0.44, 0.08, 14, s * 1.22, 1.2, 10.38, PI2), '#8f8a78');
    for (let k = 0; k < 4; k++) { const c = 1.2 + k * 1.82; p(cil(0.82, 0.82, 0.16, 22, s * 0.84, 1.18, c, 0, PI2), '#2a2c2f'); p(cil(0.7, 0.7, 0.18, 22, s * 0.84, 1.18, c, 0, PI2), '#121315'); for (let r = 0; r < 4; r++) p(cx(0.2, 1.4, 0.07, s * 0.84, 1.18, c, 0, r * Math.PI / 4), '#34373a'); p(cil(0.16, 0.16, 0.26, 10, s * 0.92, 1.18, c, 0, PI2), '#8f8a78'); }
    p(cx(0.08, 0.16, 5.7, s * 1.06, 0.98, 3.95), ver); p(cx(0.08, 0.13, 3.2, s * 1.14, 1.1, 8), '#8f8a78'); for (const c of [10.4, 11.5, -0.9]) p(cil(0.46, 0.46, 0.14, 16, s * 0.84, 0.82, c, 0, PI2), '#2a2c2f'); p(cil(0.03, 0.03, 9.4, 6, s * 1.06, 3.4, 6, PI2), lat); p(cil(0.24, 0.24, 0.4, 12, s * 0.85, 1.3, 12.45, PI2), '#141517'); }
  p(cx(2.8, 0.42, 0.22, 0, 1.3, 12.1), ver); p(cx(2.75, 2.1, 2.3, 0, 2.95, -1.05)); { const g = new THREE.CylinderGeometry(1.5, 1.5, 3, 16, 1, false, -PI2, Math.PI); g.rotateX(PI2); g.scale(1, 0.34, 1); g.translate(0, 3.98, -1.2); p(g, '#232528'); } for (const s of [-1, 1]) { p(cx(0.05, 0.75, 1.1, s * 1.39, 3.3, -0.9), '#0b0c0d'); p(cx(0.06, 0.2, 0.5, s * 1.39, 2.45, -0.9), ver); for (const y of [0.75, 1.2, 1.65]) p(cx(0.35, 0.07, 0.45, s * 1.3, y, -2.35), '#7a5630'); }
  // ténder
  p(cx(2.8, 1.9, 8.2, 0, 2.45, -7.1)); p(cx(2.3, 0.75, 6, 0, 3.7, -6.6), '#232528'); p(cx(1.7, 0.1, 3.2, 0, 4.1, -5.9), '#0c0d0e'); for (const s of [-1, 1]) { p(cx(0.05, 0.16, 8.2, s * 1.43, 1.55, -7.1), ver); p(cx(0.05, 0.22, 0.6, s * 1.43, 2.6, -7.1), ver); for (const c of [-4.2, -5.7, -8.6, -10.1]) p(cil(0.48, 0.48, 0.14, 16, s * 0.84, 0.84, c, 0, PI2), '#2a2c2f'); for (const c of [-4.95, -9.35]) p(cx(0.12, 0.34, 2.5, s * 1.02, 0.95, c), '#141517'); p(cil(0.24, 0.24, 0.4, 12, s * 0.85, 1.3, -11.4, PI2)); } p(cx(2.7, 0.36, 0.2, 0, 1.3, -11.2), ver);
  addOBB(x + Math.sin(yaw) * 0.4, z + Math.cos(yaw) * 0.4, 1.7, 12, yaw, 5.2, 'tren', T(x, z) - 0.5);
}

/* ---------- tren pequeno do xardín: dá voltas ao circuíto e para no apeadeiro ---------- */
function museoTrenNeno({ B, M, T, scene, cx, cil }) {
  const P = NORTE_DATOS.neno, S = []; let L = 0; P.forEach((p, i) => { if (i) L += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); S.push(L); });
  const at = s => { s = ((s % L) + L) % L; let k = 1; while (k < S.length - 1 && S[k] < s) k++; const t = (s - S[k - 1]) / ((S[k] - S[k - 1]) || 1), a = P[k - 1], b = P[k]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  // traza suavizada, leito escuro, travesiñas e carrís
  const C = Array.from({ length: Math.ceil(L / 0.9) }, (_, i) => { const s = i * 0.9, a = at(s - 0.8), b = at(s), c = at(s + 0.8); return [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]; }); C.push(C[0]);
  { const g = ribbon(C, 0.62, { step: 2, yOff: 0.085 }); M.grava.add(g); } for (const s of [-1, 1]) B.rail.add(wallStrip(offsetLine(C, s * 0.15), 0.07, 0.15, T));
  const tr = [], o = new THREE.Object3D(); for (let i = 0; i < C.length - 1; i++) { const [a, b] = C[i], [c, d] = C[i + 1]; for (const f of [0, 0.5]) tr.push([lerp(a, c, f), lerp(b, d, f), Math.atan2(c - a, d - b)]); }
  const sm = new THREE.InstancedMesh(boxGeo(0.46, 0.05, 0.09), MAT.wood, tr.length); tr.forEach(([x, z, r], i) => { o.position.set(x, T(x, z) + 0.1, z); o.rotation.set(0, r, 0); o.updateMatrix(); sm.setMatrixAt(i, o.matrix); }); sm.receiveShadow = true; scene.add(sm);
  const ve = '#1b7d34', am = '#c9a02a', peza = L => { const g = mergeGeos(L.map(([q, c]) => colorize(q, c))), m = new THREE.Mesh(g, MAT.vertexCol), k = new THREE.Group(); m.castShadow = true; k.add(m); scene.add(k); return k; }, rodas = (l, z) => { for (const s of [-1, 1]) for (const c of z) l.push([cil(0.09, 0.09, 0.05, 10, s * 0.16, 0.09, c, 0, Math.PI / 2), MU.negro]); return l; };
  const maq = rodas([[cx(0.5, 0.14, 1.75, 0, 0.22, 0), MU.negro], [cx(0.44, 0.42, 1.1, 0, 0.5, 0.3), ve], [cx(0.52, 0.72, 0.55, 0, 0.65, -0.5), ve], [cx(0.58, 0.05, 0.66, 0, 1.03, -0.5), ve], [cx(0.3, 0.22, 0.04, 0, 0.8, -0.21), '#1a2126'], [cx(0.54, 0.2, 0.34, 0, 0.82, -0.5), '#1a2126'], [cx(0.46, 0.035, 1.12, 0, 0.42, 0.3), am], [cx(0.28, 0.3, 0.03, 0, 0.5, 0.86), '#9aa0a2'], [cx(0.5, 0.16, 0.08, 0, 0.2, 0.9), am], [cil(0.05, 0.05, 0.06, 10, 0, 0.77, 0.84, Math.PI / 2), '#f2ecd0']], [-0.55, 0, 0.55]); for (let k = 0; k < 4; k++) maq.push([cx(0.06, 0.17, 0.02, -0.18 + k * 0.12, 0.2, 0.945, 0, 0, 0.5), MU.negro]);
  const ten = rodas([[cx(0.46, 0.1, 0.95, 0, 0.2, 0), MU.negro], [cx(0.46, 0.4, 0.85, 0, 0.45, 0), ve], [xform(new THREE.CylinderGeometry(0.23, 0.23, 0.85, 12), 0, 0.64, 0, 0, Math.PI / 2), ve], [cx(0.47, 0.035, 0.87, 0, 0.42, 0), am]], [-0.28, 0.28]);
  const vag = () => rodas([[cx(0.5, 0.12, 1.75, 0, 0.2, 0), '#1c2f6a'], [cx(0.4, 0.34, 1.6, 0, 0.42, 0), '#c9c7be'], [cx(0.42, 0.05, 1.62, 0, 0.28, 0), '#1c2f6a'], [cx(0.36, 0.09, 1.55, 0, 0.64, 0), '#b9701c'], ...[-0.8, 0.8].flatMap(z => [[cx(0.4, 0.03, 0.03, 0, 0.92, z), MU.negro], [cx(0.03, 0.34, 0.03, -0.19, 0.76, z), MU.negro], [cx(0.03, 0.34, 0.03, 0.19, 0.76, z), MU.negro]])], [-0.6, 0.6]);
  const T0 = [[peza(maq), 0], [peza(ten), -1.5], [peza(vag()), -3], [peza(vag()), -4.95], [peza(vag()), -6.9]], TV = MUSEO.tren = { s: 12, v: 0, para: 6, L, t: 0 };
  const pon = () => { for (const [g, d] of T0) { const a = at(TV.s + d + 0.5), b = at(TV.s + d - 0.5), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; g.position.set(x, T(x, z) + 0.13, z); g.rotation.y = Math.atan2(a[0] - b[0], a[1] - b[1]); } }; pon();
  const parada = 3; G.anims.push(t => { const dt = clamp(t - TV.t, 0, 0.1); TV.t = t; const p = G.player && G.player.ped; if (p && Math.abs(p.x - 1040) + Math.abs(p.z + 1480) > 420) return;
    if (TV.para > 0) { TV.para -= dt; TV.v = 0; } else { const falta = ((parada - TV.s) % L + L) % L, diante = p && T0.length && (() => { const a = at(TV.s + 2), b = at(TV.s + 3.4); return Math.min(Math.hypot(a[0] - p.x, a[1] - p.z), Math.hypot(b[0] - p.x, b[1] - p.z)) < 1.1 && p.y < T(p.x, p.z) + 1.2; })(), v = diante ? 0 : Math.min(2.2, 0.25 + Math.sqrt(2 * 0.35 * falta)); TV.v += clamp(v - TV.v, -3 * dt, 0.5 * dt); if (falta < 0.12 && TV.v < 0.6) { TV.para = 9; TV.s += 0.2; } }
    TV.s = (TV.s + TV.v * dt) % L; pon(); });
}

/* ---------- a rotonda ---------- */
function museoRotonda(Z) {
  const { B, M, W0, T, scene, pon, cx, cil } = Z, { x: X0, z: Z0 } = MUSEO.rotonda, { vias, cubertas, a0, r: { foxo, dentro, cume, fora } } = MUSEO, da = 360 / vias, rad = Math.PI / 180, y0 = T(X0, Z0);
  const dir = a => [Math.sin(a * rad), -Math.cos(a * rad)], pt = (a, r, l = 0) => { const [u, v] = dir(a); return [X0 + u * r - v * l, Z0 + v * r + u * l]; };
  const add = (b, g, c) => { relRigid(g, X0, Z0); b.add(c ? colorize(g, c) : g); }, caixa = (w, h, l, a, r, y, lat = 0) => { const [x, z] = pt(a, r, lat); return xform(boxGeo(w, h, l), x, y0 + y, z, Math.atan2(...dir(a))); };
  const corvo = (r0, r1, a, b, n) => { const P = []; for (let k = 0; k <= n; k++) P.push(pt(lerp(a, b, k / n), r1)); for (let k = n; k >= 0; k--) P.push(pt(lerp(a, b, k / n), r0)); return P; };
  // chan: grava, foxo de formigón e bordo de cantería
  for (let k = 0; k < 8; k++) chanCosta(W0, corvo(foxo, k < 5 ? fora - 0.2 : 24.5, a0 + (k < 5 ? k * 190 / 5 : 190 + (k - 5) * 170 / 3), a0 + (k < 5 ? (k + 1) * 190 / 5 : 190 + (k - 4) * 170 / 3), 8), M.grava, 0.05, 3, 6);
  chanCosta(W0, corvo(0, foxo, 0, 360, 48).slice(0, 48), M.formigon, 0.06, 9, 5);
  for (let k = 0; k < 76; k++) add(M.pedra, caixa(1.1, 0.34, 0.62, k * 360 / 76, foxo + 0.05, 0)); { const g = new THREE.TorusGeometry(12.5, 0.09, 5, 90); g.rotateX(Math.PI / 2); g.translate(X0, y0 + 0.12, Z0); add(B.rail, g); }
  // vías en abano, con travesas
  const tr = [], o = new THREE.Object3D(); for (let k = 0; k < vias; k++) { if (k === cubertas) continue; /* por aí entra a vía do museo, que xa vén no plano */ const a = a0 + (k + 0.5) * da, r1 = k < cubertas ? fora - 1.4 : k > 35 ? 50 : 19.4 + (k * 7 % 5) * 0.6; for (const s of [-1, 1]) add(B.rail, caixa(0.09, 0.18, r1 - foxo - 0.3, a, (foxo + 0.3 + r1) / 2, 0.27, s * 0.834)); for (let r = 17.2; r < r1; r += 0.95) { const [x, z] = pt(a, r); tr.push([x, z, Math.atan2(...dir(a)), r < 21 ? 0.82 : 1]); }
    if (k >= cubertas) { add(B.vcol, caixa(2.4, 0.4, 0.3, a, r1 + 0.1, 0.78), MU.granate); for (const u of [-0.83, 0.83]) add(B.vcol, caixa(0.26, 0.9, 0.5, a, r1 + 0.3, 0.3, u), MU.negro); } }
  const sm = new THREE.InstancedMesh(boxGeo(2.5, 0.13, 0.26), MAT.wood, tr.length); tr.forEach(([x, z, yaw, e], i) => { o.position.set(x, y0 + 0.19, z); o.rotation.set(0, yaw, 0); o.scale.set(e, 1, 1); o.updateMatrix(); sm.setMatrixAt(i, o.matrix); }); sm.receiveShadow = true; scene.add(sm);
  // cuberta: dúas augas de tella con chanzo de fiestras no medio; por dentro, táboa escura
  const quad = (b, A, C, D, E, uv, cor) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...A, ...C, ...D, ...E], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv || [0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); add(b, g, cor); };
  const p3 = (a, r, y) => { const [x, z] = pt(a, r); return [x, y0 + y, z]; }, an = r => r * da * rad / 4, hi = 5.3, hc = 9.3, hs = 10.2, he = 6.6, ri = dentro - 0.7;
  for (let k = 0; k < cubertas; k++) { const a = a0 + k * da, b = a + da, l1 = (cume - ri) / 4, l2 = (fora + 0.6 - cume) / 4;
    quad(B.tile, p3(a, ri, hi), p3(b, ri, hi), p3(b, cume, hc), p3(a, cume, hc), [0, 0, an(ri), 0, an(cume), l1, 0, l1]); quad(B.tile, p3(b, fora + 0.6, he), p3(a, fora + 0.6, he), p3(a, cume, hs), p3(b, cume, hs), [0, 0, an(fora), 0, an(cume), l2, 0, l2]);
    quad(B.vcol, p3(a, cume, hc), p3(b, cume, hc), p3(b, cume, hs), p3(a, cume, hs), null, '#4a5358'); quad(B.vcol, p3(b, ri, hi - 0.12), p3(a, ri, hi - 0.12), p3(a, cume, hc - 0.12), p3(b, cume, hc - 0.12), null, '#3a2e24'); quad(B.vcol, p3(a, fora, he), p3(b, fora, he), p3(b, cume, hs - 0.14), p3(a, cume, hs - 0.14), null, '#3a2e24');
    quad(B.vcol, p3(b, fora, -0.5), p3(a, fora, -0.5), p3(a, fora, he), p3(b, fora, he), null, '#a8a294'); quad(B.vcol, p3(a, fora - 0.3, -0.5), p3(b, fora - 0.3, -0.5), p3(b, fora - 0.3, he), p3(a, fora - 0.3, he), null, '#57524a');
    add(B.vcol, caixa(4.6, 0.32, 0.4, a + da / 2, dentro + 0.05, hi - 0.28), MU.branco); add(B.vcol, caixa(1.9, 1.9, 0.08, a + da / 2, fora + 0.02, 4), '#2a3338'); for (const u of [-0.5, 0.5]) add(B.vcol, caixa(0.08, 1.9, 0.12, a + da / 2, fora + 0.03, 4, u), MU.branco); add(B.vcol, caixa(1.96, 0.08, 0.12, a + da / 2, fora + 0.03, 4), MU.branco);
    { const [x, z] = pt(a + da / 2, (fora + 29.5) / 2); addOBB(x, z, fora * Math.tan(da / 2 * rad), (fora - 29.5) / 2, Math.atan2(...dir(a + da / 2)), 6.4, 'museo', y0 - 1); } }
  for (let k = 0; k <= cubertas; k++) { const a = a0 + k * da; add(B.vcol, caixa(0.42, hi, 0.42, a, dentro + 0.1, hi / 2), MU.branco); add(B.vcol, caixa(0.7, 0.5, 0.7, a, dentro + 0.1, 0.2), '#a8a294'); for (const r of [33, 40, 47]) add(B.vcol, caixa(0.3, hi + (r - 26) * 0.21, 0.3, a, r, (hi + (r - 26) * 0.21) / 2), '#8f8b80'); add(B.vcol, xform(xform(boxGeo(0.24, 0.3, cume - dentro), 0, 0, 0, 0, Math.atan2(hi - hc, cume - ri)), ...p3(a, (cume + dentro) / 2, (hi + hc) / 2 - 0.35), Math.atan2(...dir(a))), MU.branco); add(B.vcol, xform(xform(boxGeo(0.34, 0.14, cume - ri + 0.1), 0, 0, 0, 0, Math.atan2(hi - hc, cume - ri)), ...p3(a, (cume + ri) / 2, (hi + hc) / 2 + 0.02), Math.atan2(...dir(a))), '#7d3a26'); const [x, z] = pt(a, dentro + 0.1); addCircCol0(x, z, 0.3, 5, 'piar', y0 - 0.3); }
  for (const f of [a0, a0 + cubertas * da]) { const A = p3(f, dentro + 0.3, -0.5), C = p3(f, fora, -0.5), P = [A, C, p3(f, fora, he), p3(f, cume, hs - 0.1), p3(f, cume, hc - 0.1), p3(f, dentro + 0.3, hi - 0.1)], g = new THREE.BufferGeometry(), dobre = new THREE.BufferGeometry(); for (const [q, I] of [[g, [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5]], [dobre, [0, 2, 1, 0, 3, 2, 0, 4, 3, 0, 5, 4]]]) { q.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(P.flatMap((_, i) => [i, 0]), 2)); q.setIndex(I); q.computeVertexNormals(); add(B.vcol, q, '#a8a294'); } const [x, z] = pt(f, 41.5); addOBB(x, z, 0.3, 12.6, Math.atan2(...dir(f)), 6.4, 'museo', y0 - 1); }
  // ponte xiratoria verde coa locomotora de vapor enriba e a garita de mandos
  { const a = a0 + 0.5 * da, yaw = Math.atan2(...dir(a)), v = '#1d5a34', q = (g, c = v, b = B.vcol) => add(b, xform(g, X0, y0, Z0, yaw), c); q(cx(4.6, 0.22, 26.2, 0, 0.3, 0)); for (const s of [-1, 1]) { q(cx(0.12, 0.42, 26.2, s * 2.3, 0.26, 0)); for (let z = -13; z <= 13.01; z += 2) q(cil(0.028, 0.028, 1, 6, s * 2.25, 0.9, z)); for (const y of [0.9, 1.4]) q(cil(0.025, 0.025, 26, 6, s * 2.25, y, 0, Math.PI / 2)); q(cx(0.09, 0.14, 26.2, s * 0.834, 0.47, 0), null, B.rail); }
    q(cx(1.9, 2.3, 1.7, 3.1, 1.4, -11.4)); q(cx(1.6, 0.9, 1.74, 3.1, 1.95, -11.4), '#26332f'); q(cx(1.94, 0.9, 1.4, 3.1, 1.95, -11.4), '#26332f'); q(cx(2.2, 0.12, 2, 3.1, 2.62, -11.4), '#2f3a34');
    const t = new Batch(std({ map: textTex('GARITA DE MANDOS', { w: 512, h: 96, bg: '#1b1c1e', fg: '#d8ab2e', size: 54 }), roughness: 0.7 })), g = new THREE.PlaneGeometry(1.8, 0.34); g.rotateY(Math.PI / 2); g.translate(4.08, 2.42, -11.4); xform(g, X0, y0, Z0, yaw); relRigid(g, X0, Z0); t.add(g); t.build(scene);
    museoVapor(Z, X0, Z0, yaw, { y: 0.18 }); for (const s of [-1, 1]) { const [x, z] = [X0 + Math.cos(yaw) * s * 2.25, Z0 - Math.sin(yaw) * s * 2.25]; addOBB(x, z, 0.08, 13.1, yaw, 1.8, 'varanda', y0 - 0.3); } { const [x, z] = [X0 + Math.cos(yaw) * 3.1 - Math.sin(yaw) * 11.4, Z0 - Math.sin(yaw) * 3.1 - Math.cos(yaw) * 11.4]; addOBB(x, z, 1, 0.9, yaw, 3, 'caseta', y0 - 0.3); } }
  // coches e máquinas nas cocheiras; algúns asoman ao sol
  const co = (k, r, o) => { const a = a0 + (k + 0.5) * da, [x, z] = pt(a, r + o.L / 2); museoCoche(Z, x, z, Math.atan2(...dir(a)) + Math.PI, o); }, vi = c => ({ L: 20, teito: '#c4c2ba', ...c });
  co(1, 28.4, vi({ cor: '#1c2c55', faixa: '#b8983a' })); co(2, 28, vi({ cor: '#1c2c55', faixa: '#b8983a' })); co(3, 27.6, vi({ cor: '#a8603c', teito: '#8c5a40', porta: '#b8781c' })); co(4, 28.2, vi({ cor: '#1f2f63', faixa: '#c9c7be' }));
  co(6, 22, { L: 17, tipo: 'maquina', cor: '#175c3a', faixa: '#a3b8a8', teito: '#5c6a62', panto: 1 }); co(9, 28, vi({ cor: '#bfc2c0', faixa: '#1f55a6', porta: '#1f3f7a' })); co(10, 24, { L: 9, tipo: 'maquina', cor: '#1f5c2c', faixa: '#c9a42a', teito: '#2c6a38', parachoques: '#c9a42a' });
  co(11, 27.8, vi({ cor: '#9c2020', faixa: '#c9c7be', porta: '#c9c7be' })); co(13, 28.2, vi({ cor: '#5a3420', faixa: '#b8983a', teito: '#6d6a62' })); co(15, 22.5, { L: 17, tipo: 'maquina', cor: '#b9bdb8', faixa: '#1f7a48', teito: '#8f9594' }); co(16, 28, vi({ cor: '#7a4522', porta: '#b8983a', teito: '#8f8b80' })); co(18, 28.2, vi({ cor: '#1c2c55', faixa: '#b8983a' }));
  for (const k of [0, 5, 10, 15, 19]) { const [x, z] = pt(a0 + (k + 0.5) * da, 25); G.lamps.push({ x, y: y0 + 4.6, z }); add(M.luz, caixa(0.5, 0.14, 0.3, a0 + (k + 0.5) * da, 25.7, hi - 0.45)); }
}

/* ---------- catenaria da liña principal, de porta a rotonda ---------- */
function museoCatenaria({ B, pon, cx, cil, T }) {
  const a = [964.8, -1261.7], b = [1196, -2267.7], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, yaw = Math.atan2(ux, uz), gris = '#7f878b', at = (s, l = 0) => [a[0] + ux * s + uz * l, a[1] + uz * s - ux * l];
  let ant = null; for (let s = 40; s < L - 20; s += 50) { const [x, z] = at(s, 3); if (inRoad(x, z, 0.5, true)) continue; const p = (g, c = gris) => pon(B.vcol, g, x, z, yaw, c); // celosía: catro cantos e riostras
    for (const u of [-0.16, 0.16]) for (const v of [-0.16, 0.16]) p(cx(0.05, 7.6, 0.05, u, 3.8, v)); for (let k = 0; k < 9; k++) for (const u of [-0.16, 0.16]) p(cx(0.03, 0.9, 0.03, u, 0.6 + k * 0.82, 0, 0, k % 2 ? 0.36 : -0.36)); p(cx(0.5, 0.4, 0.5, 0, 0.1, 0), '#a9a59a');
    p(cil(0.035, 0.035, 3.3, 6, -1.55, 7, 0, 0, Math.PI / 2 + 0.12)); p(cil(0.03, 0.03, 3.1, 6, -1.5, 5.95, 0, 0, Math.PI / 2)); addCircCol0(x, z, 0.3, 7.6, 'poste', T(x, z) - 0.3); }
  for (const y of [5.7, 6.8]) for (let s = 40; s < L - 20; s += 6) { const [x, z] = at(s + 3); B.metalDark.add(xform(boxGeo(0.03, 0.03, 6.02), x, T(x, z) + y, z, yaw)); }
}
