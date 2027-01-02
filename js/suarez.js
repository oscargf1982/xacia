'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Parque do Doutor López Suárez, cuartel da Garda Civil e murete de Rosalía de Castro
   Segundo o plano sobre a vista aérea e fotos: sendeiros arredor dunha praza redonda, parque infantil co valado de cores,
   pista cuberta de piares brancos e granates, céspede con aparellos vermellos e amarelos, bancos de pedra e plátanos podados.
   Enfronte, os bloques cremes do cuartel co seu alpendre. En Rosalía de Castro, o murete de pedra que separa a rúa da vía
   e, detrás, o cuberto longo da estación. Os xogos son de deseño propio e os letreiros non levan escudos.
   Ferramentas rd* en js/horreo.js; o que se retira do mapa, ao final de js/norte.js.
   ========================================================== */
const SUAREZ = {
  // punto do plano ampliado (22,52 por metro) ao mundo
  w: ([u, v]) => [748 + (u - 1002) / 22.52, -839 + (v - 838) / 22.52],
  S: [[626.5, -924.1], [696.7, -892.2], [744.4, -872.5], [800.3, -849]],      // eixo da rúa, de oeste a leste
  F: makeFrame(718.5, -866.1, -0.409), pista: { l: 45, a: 26.4, n: 6 },         // esquina nordés da pista cuberta: x cara ao leste, z cara ao río
  // aparcadoiro en liña do lado do parque, en metros ao longo da rúa; no medio, os pasos de peóns
  bandas: [[12, 66], [88, 103], [113.5, 128.5], [140, 176]], paso: 108.3,
  bordo: [[704, -831.2], [725.6, -819.6], [738.4, -818.2], [758.8, -825.4], [779, -840], [789.5, -845.6]], sur: [[636.9, -909.9], [643, -876.6], [668.6, -856.6]],
  sendeiros: [[412, 30], [472, 58], [418, 185], [808, 350], [860, 225], [967, 270], [913, 395], [1097, 475], [1150, 348], [1255, 392], [1200, 520], [1387, 600], [1440, 472], [1547, 518], [1490, 643], [1668, 717], [1686, 778], [1240, 1098], [780, 1272], [545, 1245], [58, 1042], [25, 985], [345, 232], [330, 215]],
  praza: [1002, 838, 108 / 22.52],
  patio: [[398, 250], [780, 408], [796, 450], [588, 942], [542, 960], [165, 798]],
  verdes: [[[868, 455], [1090, 545], [985, 785], [765, 692]], [[1150, 572], [1380, 665], [1228, 1032], [1135, 1068], [1050, 860], [1050, 826]], [[735, 757], [960, 850], [985, 885], [1062, 1092], [945, 1135], [632, 998]], [[1442, 700], [1583, 752], [1583, 770], [1385, 915], [1355, 895]], [[135, 860], [540, 1030], [492, 1155], [80, 985]], [[600, 1062], [825, 1158], [828, 1178], [765, 1202], [560, 1182]]],
  xogos: [[435, 350], [703, 458], [530, 893], [250, 770]],
};
{ const o = SUAREZ; o.W = P => P.map(o.w); { const [a, b] = o.W(o.xogos); o.X = makeFrame(a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0])); }
  // `s` metros ao longo da rúa e `d` metros cara ao parque: [x, z, xiro]
  const T = o.S.slice(1).map((b, i) => { const a = o.S[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, l, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; });
  o.at = (s, d = 0) => { let t = T[0]; for (const q of T) { t = q; if (s <= q.l || q === T[2]) break; s -= q.l; } return [t.a[0] + t.u[0] * s - t.u[1] * d, t.a[1] + t.u[1] * s + t.u[0] * d, -Math.atan2(t.u[1], t.u[0])]; };
  o.fila = (s0, s1, d, p = 6) => { const n = Math.max(1, Math.ceil((s1 - s0) / p)), Q = Array.from({ length: n + 1 }, (_, i) => lerp(s0, s1, i / n)); for (const v of [T[0].l, T[0].l + T[1].l]) if (v > s0 + 0.1 && v < s1 - 0.1) Q.push(v); return Q.sort((a, b) => a - b).map(s => o.at(s, d).slice(0, 2)); };
  o.franxa = (s0, s1, d0, d1) => [...o.fila(s0, s1, d0), ...o.fila(s0, s1, d1).reverse()];
  o.P = [...o.fila(14.9, 178, 7.4), ...o.bordo.slice().reverse(), ...o.sur.slice().reverse()]; o.R = o.F.pt; }
/* aparcadoiro e beirarrúa ancha do lado do parque, para js/firme.js. O paso automático de xunto ao cuartel vai onde o das fotos */
SUAREZ.esquinas = () => SUAREZ.bandas.map(([a, b], i) => { const o = SUAREZ, f = [5, 87, 108.3, 134][i], t = [87, 108.3, 134, 180][i]; return { asfalto: o.franxa(a, b, 3, 5.3), beira: o.franxa(f, t, 5.25, 7.45), senPaso: i === 2 ? [739.3, -874.6] : [1e5, 1e5] }; });
/* a xente vai por detrás dos coches; as farolas da rúa que caerían no aparcadoiro non se poñen: o parque leva as súas */
SUAREZ.lado = (A, B, side) => side * (B.x - A.x) > 0 ? 6.35 : 0;
SUAREZ.dentro = (x, z) => x > 628 && x < 797 && (() => { const o = SUAREZ; for (let s = 5; s < 180; s += 2) { const [a, b, r] = o.at(s); const dx = x - a, dz = z - b, c = Math.cos(r), n = Math.sin(r); if (Math.abs(dx * c - dz * n) < 1.01 && dx * n + dz * c > 2.2 && dx * n + dz * c < 8) return true; } return false; })();

function suaCarteis() {      // oito letreiros nun só lenzo: placa do cuartel, prohibido estacionar, excepto, parque sen fume, aparellos, atril, normas e stop
  const c = cnv(1024, 512), x = c.getContext('2d'), f = (s, p = 700) => { x.font = `${p} ${s}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`; }, T = (t, a, b, s, col, m = 240) => { x.fillStyle = col; f(s); x.fillText(t, a, b, m); }, q = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); }, d = (a, b, r, col) => { x.fillStyle = col; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
  x.clearRect(0, 0, 1024, 512); x.textAlign = 'center'; x.textBaseline = 'middle';
  q(4, 4, 248, 248, '#e2b32e'); q(150, 4, 102, 248, '#f0efe9'); T('GARDA', 78, 100, 60, '#2b2a24', 136); T('CIVIL', 78, 160, 60, '#2b2a24', 136); T('Casa', 201, 104, 44, '#2f5a3a', 92); T('cuartel', 201, 152, 44, '#2f5a3a', 92);
  d(384, 128, 122, '#c0262b'); d(384, 128, 92, '#1c57a8'); x.strokeStyle = '#c0262b'; x.lineWidth = 26; x.beginPath(); x.moveTo(320, 64); x.lineTo(448, 192); x.stroke();
  q(516, 4, 248, 248, '#f2f2ee'); x.strokeStyle = '#23262a'; x.lineWidth = 8; x.strokeRect(524, 12, 232, 232); T('EXCEPTO', 640, 74, 62, '#23262a', 214); T('GARDA', 640, 130, 62, '#23262a', 214); T('CIVIL', 640, 186, 62, '#23262a', 214);
  q(772, 4, 248, 248, '#3fa65a'); d(896, 84, 62, '#f4f5f2'); q(858, 78, 64, 13, '#2b2f31'); q(922, 78, 12, 13, '#d86a2a'); x.strokeStyle = '#c0262b'; x.lineWidth = 11; x.beginPath(); x.arc(896, 84, 56, 0, 7); x.moveTo(857, 45); x.lineTo(935, 123); x.stroke(); T('Parque', 896, 176, 44, '#f4f5f2'); T('sen fume', 896, 218, 44, '#f4f5f2');
  q(4, 260, 248, 248, '#e3b32a'); q(18, 304, 220, 190, '#e9ecec'); T('EXERCICIO', 128, 283, 34, '#23262a'); for (let i = 0; i < 9; i++) { const a = 55 + (i % 3) * 73, b = 336 + (i / 3 | 0) * 62; q(a - 31, b - 25, 62, 50, '#2d6aa8'); d(a, b - 12, 7, '#f4f5f2'); x.strokeStyle = '#f4f5f2'; x.lineWidth = 6; x.beginPath(); x.moveTo(a, b - 5); x.lineTo(a, b + 8); x.lineTo(a - 11 + (i % 3) * 5, b + 20); x.moveTo(a, b + 8); x.lineTo(a + 12, b + 18); x.moveTo(a - 16, b - 6 + (i % 4) * 4); x.lineTo(a + 16, b + 2 - (i % 4) * 4); x.stroke(); }
  q(260, 260, 248, 248, '#dfe3e0'); q(272, 272, 224, 60, '#58804c'); T('As árbores do parque', 384, 302, 32, '#f4f5f2', 212); for (let i = 0; i < 6; i++) q(276, 350 + i * 24, 130 + (i * 37 % 60), 8, '#8f9691'); d(452, 408, 32, '#4f7a3c'); q(447, 430, 10, 44, '#6b513a');
  q(516, 260, 248, 248, '#eef0ec'); T('PARQUE INFANTIL', 640, 292, 38, '#23262a', 226); for (let i = 0; i < 6; i++) { const a = 572 + (i % 3) * 68, b = 356 + (i / 3 | 0) * 82; d(a, b, 27, i % 2 ? '#c0262b' : '#1c57a8'); d(a, b, 18, '#f4f5f2'); q(a - 5, b - 11, 10, 22, '#23262a'); }
  x.fillStyle = '#f4f5f4'; const oct = r => { x.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; x.lineTo(896 + r * Math.cos(a), 384 + r * Math.sin(a)); } x.fill(); }; oct(126); x.fillStyle = '#c0262b'; oct(116); T('STOP', 896, 388, 92, '#f4f5f4', 200);
  return std({ map: toTex(c, false), roughness: 0.5, alphaTest: 0.5 });
}
/* letreiro i no marco K dunha parede ou solto: ancho, alto e centro */
function suaCartel(i, w, h, x, y, z) { const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let k = 0; k < 4; k++) u.setXY(k, ((i % 4) + 0.01 + u.getX(k) * 0.98) / 4, (1 - (i >> 2) + 0.01 + u.getY(k) * 0.98) / 2); g.translate(x, y, z); return g; }

function* buildSuarez(B, scene) {
  const vila = _rng; _rng = mulberry32(1802); const o = SUAREZ, M = rondaLotes(), po = n => ({ polygonOffset: true, polygonOffsetFactor: n, polygonOffsetUnits: n });
  M.terra = new Batch(std({ map: TEX.gravel, color: 0xdcc3a2, roughness: 1, ...po(-2) }), { cast: false }); M.casca = new Batch(std({ map: TEX.gravel, color: 0x8a6b50, roughness: 1, ...po(-2) }), { cast: false }); M.cart = new Batch(suaCarteis()); M.malla = new Batch(obraMalla(), { cast: false }); M.muro = lagoaPedra();
  M.chapa = new Batch(std({ map: suaUralita(), vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })); M.roda = new Batch(std({ map: suaRoda(), roughness: 0.95, transparent: true, ...po(-6) }), { cast: false });
  M.autos = loteChapa(); M.lunas = loteVidro(); const A = Object.assign({}, B, M); suaChan(A, scene); suaRua(A); yield 'suarez chan';
  suaPista(A, scene); yield 'suarez pista'; suaXogos(A, scene); suaVerde(A, scene); yield 'suarez parque';
  suaCuartel(A, scene); yield 'suarez cuartel'; suaMurete(A); suaCuberto(A, scene); rdRemata(M, scene); _rng = vila;
}
/* fibrocemento ondulado, 2 × 2 m */
function suaUralita() { const c = cnv(256, 256), x = c.getContext('2d'); for (let i = 0; i < 256; i++) { const v = 196 + Math.sin(i / 256 * 6.2832 * 12) * 34; x.fillStyle = `rgb(${v},${v - 3},${v - 9})`; x.fillRect(i, 0, 1, 256); } for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(60,58,44,${R() * 0.13})`; x.fillRect(R() * 256, R() * 256, 4 + R() * 30, 10 + R() * 60); } x.fillStyle = 'rgba(40,38,32,.45)'; x.fillRect(0, 0, 256, 4); return toTex(c); }
/* roda de baldosa vermella das beirarrúas: aneis concéntricos */
function suaRoda() { const c = cnv(128, 128), x = c.getContext('2d'); x.clearRect(0, 0, 128, 128); x.fillStyle = 'rgba(150,86,74,.8)'; x.beginPath(); x.arc(64, 64, 61, 0, 7); x.fill(); x.strokeStyle = 'rgba(86,50,44,.85)'; x.lineWidth = 3; for (let r = 8; r < 62; r += 11) { x.beginPath(); x.arc(64, 64, r, 0, 7); x.stroke(); } for (let k = 0; k < 12; k++) { x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + 60 * Math.cos(k * 0.5236), 64 + 60 * Math.sin(k * 0.5236)); x.lineWidth = 1.2; x.stroke(); } return toTex(c, false); }

/* ---------- chan: primeiro o que manda, e o resto recórtase arredor ---------- */
function suaChan(A, scene) {
  const o = SUAREZ, W = o.W, fora = [], [u, v, r] = o.praza, [px, pz] = o.w([u, v]), P = o.pista, losa = [[-P.l, 0], [0, 0], [0, P.a], [-P.l, P.a]].map(q => o.F.pt(...q));
  (G.ocosTarde = G.ocosTarde || []).push(o.P, o.franxa(-2, 188, 0, 9)); G.namedZones.push({ n: 'Parque do Doutor López Suárez', p: o.P });
  fora.push(...firmeCortes(losa), ...firmeCortes(W(o.xogos)));
  compaChan(A.terra, Array.from({ length: 28 }, (_, i) => [px + Math.cos(i / 28 * 6.2832) * r, pz + Math.sin(i / 28 * 6.2832) * r]), 0.075, 5, fora);
  for (const Q of o.verdes) compaChan(A.park, W(Q), 0.07, 10, fora);
  // patio dos xogos: herba con casca arredor do valado
  { const X = o.X.pt; compaChan(A.casca, [[-1.7, -1.6], [14.2, -1.6], [14.2, 22.2], [-2.2, 22.2]].map(q => X(...q)), 0.066, 5, fora); } compaChan(A.park, W(o.patio), 0.062, 10, fora);
  compaChan(A.terra, W(o.sendeiros), 0.075, 5, fora); compaChan(A.park, o.P, 0.05, 10, fora);
  // bordos finos de formigón dos céspedes do plano
  for (const Q of [...o.verdes.map(Q => [Q, 1]), [o.patio, 0]]) { const E = W(Q[0]); E.forEach((a, i) => { const b = E[(i + 1) % E.length], T = caneTramo(a, b), n = Math.ceil(T.l / 4); for (let k = 0; k < n; k++) { const [x, z] = T.at((k + 0.5) * T.l / n); if (Math.hypot(x - px, z - pz) < r + 0.4) continue; obraPon(RD.W)(A.pedra, obraCaixa(T.l / n + 0.02, 0.16, 0.1, 0, 0.03, 0, [2, 2]), x, z, '#b7b2a6', T.ry); } }); }
  for (const a of [losa, W(o.xogos)]) AREAS.push({ t: 'pitch', p: a, n: '', sp: '', oculto: 1, norte: 1 });      // sen matas de herba enriba (js/natureza.js)
}

/* ---------- rúa: aparcadoiro, raias, paso, rodas vermellas, farolas e contedores ---------- */
function suaRua(A) {
  const o = SUAREZ, at = o.at, br = '#d9d9d3', pon = obraPon(RD.W); G.parking = G.parking.filter(p => !(p.norte !== 0 && p.x > 630 && p.x < 797 && Math.abs((() => { let m = 99; for (let s = 5; s < 180; s += 3) { const [x, z] = at(s); m = Math.min(m, Math.hypot(p.x - x, p.z - z)); } return m; })()) < 4.2));
  o.bandas.forEach(([a, b], k) => { rdLina(A.raia, o.fila(a + 0.5, b - 0.5, 3.15), 0.13, 0.1, br, [1.6, 1.5]);
    const n = Math.floor((b - a - 1) / 5.6); for (let i = 0; i < n; i++) { const s = a + 0.5 + (i + 0.5) * (b - a - 1) / n; if (k === 3 && i === n - 1 || cenHash(i, k, 71) > 0.74) continue; const [x, z, r] = at(s, 4.25), yaw = r + (cenHash(i, k, 72) < 0.8 ? -1 : 1) * Math.PI / 2;
      // unha de cada dúas prazas leva coche fixo: nas fotos a ringleira está sempre chea
      if ((i + k) % (MINIMA.on ? 4 : 2) === 0) cocheFixo(A, { chapa: A.autos, vidro: A.lunas }, RD.W, pon, x, z, yaw, i * 5 + k * 3, 0.06); else G.parking.push({ x, z, yaw }); } });
  rdLina(A.raia, o.fila(87, 124, -3), 0.12, 0.1, '#c9a53a');
  // paso de peóns diante do cuartel
  for (let d = -2.9; d < 2.9; d += 0.98) rdChan(A.raia, [at(o.paso - 1.7, d), at(o.paso + 1.7, d), at(o.paso + 1.7, d + 0.5), at(o.paso - 1.7, d + 0.5)].map(q => q.slice(0, 2)), 0.105, br, 4, 4);
  FIRME.pasos.push({ x: at(o.paso)[0], z: at(o.paso)[1], r: ROADS.find(r => r.name === 'Rúa do Doutor López Suárez' && Math.abs(r.pts[0][0] - 744.4) < 1 && r.pts.length > 2) });
  for (let s = 8; s < 178; s += 3.6) { const [x, z, r] = at(s, 6.45), g = new THREE.PlaneGeometry(1.15, 1.15); g.rotateX(-Math.PI / 2); g.translate(0, 0.168, 0); pon(A.roda, g, x, z, null, r); }
  // farolas altas verdes de brazo
  for (const s of [21, 48, 74, 106, 131, 158]) { const [x, z, r] = at(s, 5.75); rdFarola(A, x, z, r + Math.PI, 8.4, '#7f9b74'); }
  for (let i = 0; i < 4; i++) { const [x, z, r] = at(168.2 + i * 1.75, 4.2), c = (sx, sy, sz, a, y, d, q) => pon(A.vcol, obraCaixa(sx, sy, sz, a, y, d), x, z, q, r); c(1.5, 1.25, 1.35, 0, 0.75, 0, '#6d7876'); c(1.34, 0.3, 1.2, 0, 1.5, 0, '#5d6866'); c(1.0, 0.14, 0.9, 0, 1.7, 0, '#525c5a'); c(0.62, 0.5, 0.04, 0, 0.92, -0.69, ['#7cb342', '#e2a32c', '#e2a32c', '#2f7fc4'][i]); c(0.5, 0.16, 0.05, 0, 1.45, -0.62, '#1d2222'); for (const e of [-0.6, 0.6]) c(0.1, 0.4, 0.04, e, 0.5, -0.69, '#d8dcd8'); addOBB(x, z, 0.75, 0.68, r, 1.8, 'contedor', 0); }
  { const [x, z] = [810.2, -838.6], g = (h => { const q = new THREE.CylinderGeometry(0.035, 0.035, h, 7); q.translate(0, h / 2, -0.04); return q; })(2.7); if (!inRoad(x, z, 0)) { const y = Math.atan2(-0.92, -0.39); pon(A.vcol, g, x, z, '#9b9f9f', y); pon(A.cart, suaCartel(7, 0.8, 0.8, 0, 2.35, 0.02), x, z, null, y); addCircCol0(x, z, 0.08, 2.8, 'sinal', 0); } }
}

/* ---------- pista cuberta ---------- */
function suaPista(A, scene) {
  const o = SUAREZ, F = o.F, { l, a, n } = o.pista, k = 14, c = cnv(Math.round(l * k), Math.round(a * k)), x = c.getContext('2d'), X = v => v * k;
  // asfalto coas liñas da pista: un só lenzo
  x.fillStyle = '#4f4c4b'; x.fillRect(0, 0, c.width, c.height); for (let i = 0; i < 9000; i++) { x.fillStyle = i % 2 ? 'rgba(20,18,16,.12)' : 'rgba(255,250,240,.08)'; x.fillRect(R() * c.width, R() * c.height, 2, 2); } for (let i = 0; i < 26; i++) { const u = R() * c.width, v = R() * c.height, r = 20 + R() * 60, g = x.createRadialGradient(u, v, 0, u, v, r); g.addColorStop(0, 'rgba(38,34,32,.2)'); g.addColorStop(1, 'rgba(38,34,32,0)'); x.fillStyle = g; x.fillRect(u - r, v - r, 2 * r, 2 * r); }
  const li = (col, f) => { x.strokeStyle = col; x.lineWidth = 1.5; x.beginPath(); f(); x.stroke(); }, xa = 3.5, xb = l - 3.5, za = 3.4, zb = a - 3.4, cx = l / 2, cz = a / 2;
  li('#e8e8e2', () => { x.rect(X(xa), X(za), X(xb - xa), X(zb - za)); x.moveTo(X(cx), X(za)); x.lineTo(X(cx), X(zb)); x.moveTo(X(cx + 3), X(cz)); x.arc(X(cx), X(cz), X(3), 0, 7); for (const [g, s] of [[xa, 1], [xb, -1]]) { x.moveTo(X(g), X(cz - 7.5)); x.quadraticCurveTo(X(g + s * 6), X(cz - 7), X(g + s * 6), X(cz - 1.5)); x.lineTo(X(g + s * 6), X(cz + 1.5)); x.quadraticCurveTo(X(g + s * 6), X(cz + 7), X(g), X(cz + 7.5)); } });
  li('#d9b13a', () => { for (const [g, s] of [[xa, 1], [xb, -1]]) { x.rect(X(Math.min(g, g + s * 5.8)), X(cz - 2.4), X(5.8), X(4.8)); x.moveTo(X(g + s * 5.8), X(cz - 1.8)); x.arc(X(g + s * 5.8), X(cz), X(1.8), 0, 7); } });
  { const pos = [], uv = [], m = 9, q = (u, v) => { const [e, f] = F.pt(-l + u * l, v * a); pos.push(e, terrainH(e, f) + 0.08, f); uv.push(u, 1 - v); }; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) for (const [e, f] of [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]]) q((i + e) / m, (j + f) / m); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); const b = new Batch(std({ map: toTex(c, false), roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), { cast: false }); b.add(g); b.build(scene); }
  rixido(A, scene, F, -l / 2, a / 2, L => {
    const K = { M: new THREE.Matrix4(), ry: 0, pon: (lote, g, cor) => lote.add(cor ? colorize(g, cor) : g) }, cx3 = prCx(L, K), H = 6.1, alto = 1.55, m = a / 2, f = '#c9c6bd', dy = z => H + 0.75 + alto * (1 - Math.abs(z - m) / m), barra = (p, q, e, cor = f, w = e) => emblemaBarra(L.vcol, K, p, q, e, cor, w);
    for (let i = 0; i <= n; i++) { const u = -l + 0.35 + i * (l - 0.7) / n;
      for (const z of [0.35, a - 0.35]) { cx3('cal', 0.6, H - 1.9, 0.6, u, 1.9 + (H - 1.9) / 2, z, '#d3d2cb'); cx3('cal', 0.64, 2.3, 0.64, u, 0.8, z, '#7c3a34'); cx3('cal', 0.8, 0.35, 0.8, u, H - 0.1, z, f); const [p, q] = F.pt(u, z); addOBB(p, q, 0.32, 0.32, F.rot, 7, 'piar', 0); if (i % 2) { const t = new THREE.CylinderGeometry(0.055, 0.055, H, 7); t.translate(u + 0.36, H / 2, z); L.vcol.add(colorize(t, '#b9bcb9')); } }
      // cercha de formigón: cordóns e celosía
      barra([u, H + 0.1, 0.1], [u, H + 0.1, a - 0.1], 0.26); barra([u, dy(0.1), 0.1], [u, dy(m), m], 0.26); barra([u, dy(m), m], [u, dy(a - 0.1), a - 0.1], 0.26); const nz = 10; for (let j = 0; j <= nz; j++) { const z = lerp(0.3, a - 0.3, j / nz); barra([u, H + 0.1, z], [u, dy(z), z], 0.14, '#bdb9af'); if (j < nz) { const y = lerp(0.3, a - 0.3, (j + 1) / nz), d = j < nz / 2; barra([u, d ? H + 0.1 : dy(z), z], [u, d ? dy(y) : H + 0.1, y], 0.12, '#b4b0a5'); } }
    }
    for (const z of [0.35, a - 0.35]) cx3('cal', l, 0.34, 0.4, -l / 2, H + 0.42, z, f); for (let j = 1; j < 10; j++) { const z = a * j / 10; cx3('vcol', l + 0.6, 0.14, 0.12, -l / 2, dy(z) + 0.18, z, '#a7a49b'); }
    // cuberta de fibrocemento a dúas augas, con placas máis claras que deixan pasar a luz, e canlóns
    const v = 0.9, e = 0.7, y0 = z => dy(z) + 0.3, faldra = (u0, u1, cor, dz = 0) => { for (const [z0, z1] of [[-v, m], [a + v, m]]) emblemaTeito(L.chapa, [[[u0, y0(z0) + dz, z0], [u1, y0(z0) + dz, z0], [u1, y0(z1) + dz, z1]], [[u0, y0(z0) + dz, z0], [u1, y0(z1) + dz, z1], [u0, y0(z1) + dz, z1]]], cor, 2); }; faldra(-l - e, e, '#8f8c84'); for (let i = 0; i < n; i++) faldra(-l + (i + 0.42) * l / n, -l + (i + 0.58) * l / n, '#cfcdbd', 0.03);
    for (const z of [-v, a + v]) cx3('vcol', l + 2 * e, 0.14, 0.16, -l / 2, y0(z) - 0.02, z, '#85837c'); cx3('vcol', l + 2 * e, 0.1, 0.5, -l / 2, y0(m) + 0.03, m, '#7f7c75');
    const nf = 12; for (let j = 0; j < nf; j++) { const z0 = lerp(-v, a + v, j / nf), z1 = lerp(-v, a + v, (j + 1) / nf), y = y0((z0 + z1) / 2); addTeito([[-l - e, z0], [e, z0], [e, z1], [-l - e, z1]], H + 0.3, y, F.pt(-l / 2, m)); }
    // porterías e canastras
    for (const s of [-1, 1]) { const g = s < 0 ? -l + xa : -xa, r = s < 0 ? 0 : Math.PI, q = (sx, sy, sz, u, y, z, cor) => { const b = obraCaixa(sx, sy, sz, u, y, z); b.rotateY(r); b.translate(g, 0, cz); L.vcol.add(colorize(b, cor)); };
      for (const z of [-1.5, 1.5]) { for (let j = 0; j < 5; j++) q(0.1, 0.4, 0.1, 0, 0.28 + j * 0.4, z, j % 2 ? '#e9ebe8' : '#b3261e'); q(0.95, 0.05, 0.05, -0.5, 0.12, z, '#cfd2cf'); q(0.04, 1.9, 0.04, -0.95, 1, z, '#cfd2cf'); q(0.95, 0.04, 0.04, -0.5, 1.98, z, '#cfd2cf'); } for (let j = 0; j < 8; j++) q(0.1, 0.1, 0.4, 0, 2.08, -1.4 + j * 0.4, j % 2 ? '#e9ebe8' : '#b3261e'); { const t = new THREE.PlaneGeometry(3, 1.9), w = t.attributes.uv; for (let j = 0; j < 4; j++) w.setXY(j, w.getX(j) * 12, w.getY(j) * 7.6); t.rotateY(Math.PI / 2); t.translate(-0.95, 1, 0); t.rotateY(r); t.translate(g, 0, cz); L.malla.add(t); }
      const [p1, p2] = F.pt(g + s * 0.47, cz); addOBB(p1, p2, 0.5, 1.55, F.rot, 2.1, 'portaría', 0); }
    for (const [u, z, r] of [[-l + 1.4, 6, 0], [-l + 1.4, a - 6, 0], [-1.4, 6, Math.PI], [-1.4, a - 6, Math.PI]]) { const q = (g, cor) => { g.rotateY(r); g.translate(u, 0, z); L.vcol.add(colorize(g, cor)); }; const br = '#e6e8e6', b = (p, t, e2, cor = br) => { const d = new THREE.Vector3(t[0] - p[0], t[1] - p[1], t[2] - p[2]), g = new THREE.CylinderGeometry(e2, e2, d.length(), 7); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()))); g.translate((p[0] + t[0]) / 2, (p[1] + t[1]) / 2, (p[2] + t[2]) / 2); q(g, cor); };
      b([0, 0, 0], [0, 2.3, 0], 0.08); b([0, 2.3, 0], [0.5, 3.1, 0], 0.075); b([0.5, 3.1, 0], [1.5, 3.4, 0], 0.07); b([0, 0.1, 0], [0.4, 2.2, 0], 0.04); q(obraCaixa(0.05, 1.05, 1.8, 1.55, 3.45, 0), '#eceeeb'); q(obraCaixa(0.02, 0.45, 0.6, 1.585, 3.25, 0), '#3a3f42'); const t = new THREE.TorusGeometry(0.23, 0.02, 5, 14); t.rotateX(Math.PI / 2); t.translate(1.85, 3.05, 0); q(t, '#c8441c'); const [p1, p2] = F.pt(u, z); addCircCol0(p1, p2, 0.14, 3, 'poste', 0); }
  });
  // valado de malla verde arredor, con dúas entradas: a da rúa e a do parque infantil
  const pon = obraPon(F), vd = '#24523a', h = 2.0, tr = (p, q, oco) => { const T = caneTramo(p, q); for (const [s0, s1] of oco ? [[0, oco[0]], [oco[1], T.l]] : [[0, T.l]]) { const nn = Math.max(1, Math.round((s1 - s0) / 2.8)), w = (s1 - s0) / nn; for (let i = 0; i < nn; i++) { const [u, z] = T.at(s0 + (i + 0.5) * w), g = new THREE.PlaneGeometry(w, h), t = g.attributes.uv; for (let j = 0; j < 4; j++) t.setXY(j, t.getX(j) * w / 0.36, t.getY(j) * h / 0.36); g.translate(0, h / 2 + 0.05, 0); pon(A.malla, g, u, z, vd, T.ry); pon(A.vcol, obraCaixa(w, 0.05, 0.05, 0, h + 0.05, 0), u, z, vd, T.ry); for (const e of i === nn - 1 ? [-w / 2, w / 2] : [-w / 2]) pon(A.vcol, obraCaixa(0.07, h + 0.12, 0.07, e, h / 2, 0), u, z, vd, T.ry); const [a1, b1] = F.pt(u, z); addOBB(a1, b1, w / 2, 0.06, F.rot + T.ry, h, 'valado', 0); } } };
  const g = 0.1; tr([-l - g, -g], [g, -g], [27, 30]); tr([g, -g], [g, a + g], [15.7, 18.7]); tr([g, a + g], [-l - g, a + g]); tr([-l - g, a + g], [-l - g, -g], [7.9, 10.9]);
}

/* ---------- parque infantil: caucho de cores, valado de taboíñas, xogo grande azul, bambáns, comboio laranxa e verde ---------- */
function suaXogos(A, scene) {
  const o = SUAREZ, X = o.X, an = 12.8, lo = 20.7, pon = obraPon(X), k = 40, c = cnv(an * k, lo * k), x = c.getContext('2d'), az = '#2458a8', ve = '#b8292a', vd = '#4f9a3f', la = '#dd6a2c', am = '#e0ae2c', mad = '#c69a58', ne = '#2b2f32', ac = '#a9b0b4';
  { const m = (u, v, r, q) => { x.fillStyle = q; x.beginPath(); x.arc(u * k, v * k, r * k, 0, 7); x.fill(); }; x.fillStyle = '#b08a74'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#7d8b76'; x.fillRect(5.6 * k, 0, 7.2 * k, 8.4 * k); m(3.6, 16, 3.4, '#5f7690'); m(8.6, 15.6, 4, '#5f7690'); m(6, 18, 3, '#5f7690'); m(3.4, 7, 2.4, '#c06a3f'); m(9.4, 3.6, 2.1, '#8fa37c'); m(6.2, 11, 1.5, '#cfa650'); m(8.8, 15.8, 1.7, '#7f93aa'); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${i % 2 ? '20,24,20' : '255,250,230'},${R() * 0.14})`; x.fillRect(R() * c.width, R() * c.height, 1.6, 1.6); }
    const pos = [], uv = [], n = 4, q = (u, v) => { const [e, f] = X.pt(lerp(0, an, u) - v * 0.5, v * lo); pos.push(e, terrainH(e, f) + 0.085, f); uv.push(u, 1 - v); }; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const [e, f] of [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]]) q((i + e) / n, (j + f) / n); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); const b = new Batch(std({ map: toTex(c, false), roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), { cast: false }); b.add(g); b.build(scene); }
  G.namedZones.unshift({ n: 'Parque infantil de López Suárez', p: o.W(o.xogos) });
  // valado: taboíñas azuis, laranxas e verdes entre postes negros; porta cara á rúa e cara aos sendeiros
  const V = [[-0.15, -0.15], [an + 0.15, -0.15], [an - 0.35, lo + 0.15], [-0.65, lo + 0.15]], ton = [az, la, vd];
  V.forEach((a, i) => { const T = caneTramo(a, V[(i + 1) % 4]), oco = i === 1 ? [9, 10.6] : null; for (const [s0, s1] of oco ? [[0, oco[0]], [oco[1], T.l]] : [[0, T.l]]) { const n = Math.max(1, Math.round((s1 - s0) / 2.2)), w = (s1 - s0) / n; for (let j = 0; j < n; j++) { const [u, v] = T.at(s0 + (j + 0.5) * w), q = (sx, sy, sz, a2, y, z, col) => pon(A.vcol, obraCaixa(sx, sy, sz, a2, y, z), u, v, col, T.ry); for (const y of [0.22, 0.92]) q(w, 0.05, 0.04, 0, y, 0, ne); q(0.07, 1.06, 0.07, -w / 2, 0.52, 0, ne); if (j === n - 1) q(0.07, 1.06, 0.07, w / 2, 0.52, 0, ne); const m = Math.round(w / 0.2); for (let f = 0; f < m; f++) q(0.12, 0.8, 0.025, -w / 2 + (f + 0.5) * w / m, 0.58, 0.03, ton[(f + j) % 3]); const [p, r] = X.pt(u, v); addOBB(p, r, w / 2, 0.07, X.rot + T.ry, 1.05, 'valado', 0); } } });
  const up = new THREE.Vector3(0, 1, 0), pau = (a, e, r, n = 6) => { const p = new THREE.Vector3(...a), d = new THREE.Vector3(...e).sub(p), g = new THREE.CylinderGeometry(r, r, d.length(), n); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize()))); g.translate(p.x + d.x / 2, p.y + d.y / 2, p.z + d.z / 2); return g; };
  const en = (u, v, ry, fn) => rixido(A, scene, makeFrame(...X.pt(u, v), X.rot + ry), 0, 0, L => { const c1 = (g, q) => L.vcol.add(colorize(g, q)); fn((sx, sy, sz, a, y, d, q, r = 0) => c1(xform(boxGeo(sx, sy, sz), a, y, d, r), q), c1); });
  const tobo = (c1, x0, y0, z0, dir, l, cor) => { const n = 6, f = t => [y0 * (1 - Math.sin(Math.min(1, t * 1.08) * Math.PI / 2) ** 1.25) + 0.22, t * l]; for (let i = 0; i < n; i++) { const [ya, za] = f(i / n), [yb, zb] = f((i + 1) / n), e = Math.hypot(yb - ya, zb - za), g0 = Math.atan2(ya - yb, zb - za); for (const [w, h, dx, dy] of [[0.55, 0.05, 0, 0], [0.05, 0.22, -0.29, 0.1], [0.05, 0.22, 0.29, 0.1]]) { const g = boxGeo(w, h, e + 0.04); g.translate(0, dy, 0); g.rotateX(g0); g.translate(dx, (ya + yb) / 2, (za + zb) / 2); g.rotateY(dir); g.translate(x0, 0, z0); c1(g, cor); } } };
  // xogo grande: tres torres de madeira con paneis azuis, túnel amarelo e tobogáns
  en(6.6, 15.6, 0.05, (q, c1) => { const T = [[-3, 0, 1.4], [0.2, -0.6, 1.9], [3.2, 0.4, 1.4]]; T.forEach(([u, v, y], i) => { q(1.4, 0.1, 1.4, u, y, v, '#5a4a3c'); for (const a of [-0.65, 0.65]) for (const e of [-0.65, 0.65]) q(0.11, y + 1.6, 0.11, u + a, (y + 1.6) / 2, v + e, mad); q(1.2, 0.8, 0.05, u, y + 0.5, v - 0.67, az); if (i !== 1) q(0.05, 0.8, 1.2, u + (i ? 0.67 : -0.67), y + 0.5, v, az); q(1.3, 0.5, 0.05, u, y - 0.5, v - 0.67, i % 2 ? am : az); addBoxCol(u - 0.7, v - 0.7, u + 0.7, v + 0.7, y + 0.05, 'xogo', y - 0.2); });
    for (const s of [-1, 1]) { const g = boxGeo(1.15, 0.06, 1.7); g.rotateZ(-s * 0.65); g.translate(0.2 + s * 0.42, 3.75, -0.6); c1(g, az); } { const g = new THREE.CylinderGeometry(0.5, 0.5, 2, 12, 1, true); g.rotateZ(Math.PI / 2 - 0.2); g.translate(1.75, 2.15, -0.15); c1(g, am); const h = new THREE.CylinderGeometry(0.47, 0.47, 2, 12, 1, true); h.scale(-1, 1, 1); h.rotateZ(Math.PI / 2 - 0.2); h.translate(1.75, 2.15, -0.15); c1(h, '#8a6a1c'); }
    for (let n = 0; n < 7; n++) q(0.2, 0.05, 0.8, lerp(-2.2, -0.6, (n + 0.5) / 7), lerp(1.4, 1.9, (n + 0.5) / 7) - 0.1, lerp(0, -0.6, (n + 0.5) / 7), mad); tobo(c1, -3, 1.4, 0.7, 0, 2.8, ve); tobo(c1, 0.2, 1.9, 0.1, 0.15, 3.6, az); for (let i = 0; i < 5; i++) q(0.8, 0.05, 0.2, 3.2, 0.25 + i * 0.26, 2 - i * 0.2, mad); for (const s of [-0.4, 0.4]) c1(pau([3.2 + s, 0.05, 2.1], [3.2 + s, 1.5, 1.05], 0.04), mad); });
  // bambáns de madeira
  en(3.2, 7.2, 0.1, (q, c1) => { for (const s of [-1.8, 1.8]) { for (const t of [-1, 1]) c1(pau([s, 2.4, 0], [s * 1.08, 0, t], 0.06, 7), mad); addBoxCol(s - 0.12, -1, s + 0.12, 1, 2.2, 'xogo', 0); } c1(pau([-1.95, 2.4, 0], [1.95, 2.4, 0], 0.07, 8), mad); for (const a of [-0.8, 0.8]) { for (const s of [-0.24, 0.24]) c1(pau([a + s, 2.38, 0], [a + s, 0.55, 0], 0.012, 4), '#8f9598'); q(0.5, 0.05, 0.22, a, 0.55, 0, a < 0 ? ne : ve); } });
  // comboio laranxa e verde, coa súa roda, un arco azul e un tobogán pequeno
  en(9.1, 3.7, 0.1, (q, c1) => { q(1.4, 1.1, 1.1, 0.9, 0.7, 0, la); q(1.2, 1, 1.14, -0.5, 0.65, 0, vd); q(1.5, 0.1, 1.3, 0.9, 1.3, 0, la); for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(0.42, 0.42, 0.06, 16); g.rotateX(Math.PI / 2); g.translate(-0.5, 0.75, s * 0.6); c1(g, '#6fbf4e'); const h = new THREE.CylinderGeometry(0.17, 0.17, 0.08, 12); h.rotateX(Math.PI / 2); h.translate(-0.5, 0.75, s * 0.61); c1(h, ne); q(0.5, 0.5, 0.06, 0.9, 0.85, s * 0.56, '#3a2a1e'); } const g = new THREE.TorusGeometry(0.55, 0.1, 6, 14, Math.PI); g.translate(-0.5, 1.15, 0); c1(g, az); tobo(c1, -1.1, 0.75, 0, -Math.PI / 2, 1.5, '#d7dde0'); addBoxCol(-1.15, -0.65, 1.65, 0.65, 1.3, 'xogo', 0); });
  // bichos de resorte, balancín e mesa vermella
  for (const [u, v, t, i] of [[10.6, 9.6, ve, 0], [9, 11, am, 1], [2, 12, vd, 2]]) en(u, v, i * 1.3, (q, c1) => { const g = new THREE.CylinderGeometry(0.13, 0.13, 0.38, 9); g.translate(0, 0.2, 0); c1(g, ne); q(0.95, 0.44, 0.09, 0, 0.65, 0, t); q(0.34, 0.42, 0.1, 0.36, 0.96, 0, t); q(0.4, 0.06, 0.34, -0.1, 0.8, 0, ne); q(0.05, 0.05, 0.5, 0.2, 1, 0, ne); addCircCol(0, 0, 0.35, 0.9, 'xogo', 0); });
  en(3.4, 2.6, 0.5, (q, c1) => { const g = boxGeo(3, 0.1, 0.22); g.rotateZ(0.13); g.translate(0, 0.58, 0); c1(g, ve); q(0.24, 0.55, 0.3, 0, 0.28, 0, ne); for (const s of [-1, 1]) q(0.05, 0.3, 0.34, s * 1.2, 0.78 + s * 0.16, 0, am); addBoxCol(-1.45, -0.15, 1.45, 0.15, 0.65, 'xogo', 0); });
  { const [u, v] = X.pt(-1, -1.1), y = X.rot + Math.PI; const p = obraPon(RD.W); for (const s of [-0.33, 0.33]) p(A.vcol, obraCaixa(0.06, 1.9, 0.05, s, 0.95, -0.04), u, v, '#7a5a3a', y); p(A.vcol, obraCaixa(0.74, 0.98, 0.03, 0, 1.35, -0.02), u, v, '#d5d8d4', y); p(A.cart, suaCartel(6, 0.7, 0.94, 0, 1.35, 0), u, v, null, y); addCircCol0(u, v, 0.35, 1.9, 'cartel', 0); }
}

/* banco de formigón con respaldo e costados de voluta; `ry`: cara a onde mira */
function suaBanco(A, x, z, ry) {
  const pon = obraPon(RD.W), c = (sx, sy, sz, a, y, d, q = '#aaa69b') => pon(A.pedra, obraCaixa(sx, sy, sz, a, y, d, [2, 2]), x, z, q, ry); c(1.75, 0.09, 0.46, 0, 0.45, 0.02); { const g = obraCaixa(1.75, 0.42, 0.09, 0, 0, 0, [2, 2]); g.rotateX(-0.16); g.translate(0, 0.74, -0.25); pon(A.pedra, g, x, z, '#a19d91', ry); }
  for (const s of [-0.8, 0.8]) { c(0.13, 0.46, 0.5, s, 0.22, 0, '#98948a'); c(0.13, 0.55, 0.14, s, 0.68, -0.24, '#98948a'); const g = new THREE.CylinderGeometry(0.1, 0.1, 0.15, 9); g.rotateZ(Math.PI / 2); g.translate(s, 0.96, -0.29); pon(A.pedra, g, x, z, '#98948a', ry); } addOBB(x, z, 0.9, 0.28, ry, 0.5, 'banco', 0); G.seats.push({ x: x + Math.sin(ry) * 0.05, z: z + Math.cos(ry) * 0.05, yaw: ry, y: 0, sit: true });
}
/* ---------- árbores, sebe, bancos, farolas de globo e aparellos ---------- */
function suaVerde(A, scene) {
  const pouco = MINIMA.on, cp = pouco ? 2 : 4, o = SUAREZ,      // na calidade Mínima, menos árbores
    F = o.F, w = o.w, pon = obraPon(RD.W), h = (x, z, k) => cenHash(Math.round(x * 10), Math.round(z * 10), k), cil = (r0, r1, a, y, n = 8) => { const g = new THREE.CylinderGeometry(r1, r0, a, n); g.translate(0, y, 0); return g; };
  const planta = (t, x, z, s, cor, alto, r) => { const q = 0.88 + h(x, z, 1) * 0.26; arbore(t, x, terrainH(x, z), z, s, h(x, z, 2) * 6.28, new THREE.Color(cor[0] * q, cor[1] * q, cor[2] * q), s * (alto || 1)); addCircCol0(x, z, r || 0.32, 6, 'arbore'); };
  const alig = [0.1, 0.125, 0.045], roxo = [0.17, 0.115, 0.055], plat = [0.12, 0.17, 0.045], ouro = [0.4, 0.28, 0.035];
  // ringleira da rúa: aligustres de copa redonda e escura, con algún plátano
  for (let s = 14, i = 0; s < 177; s += 9.2, i++) { if (Math.abs(s - o.paso) < 3) continue; const [x, z] = o.at(s, 9.4 + (i % 3) * 0.4); if (inPoly(x, z, o.W(o.sendeiros))) continue; if (i % 5 === 3) planta('platano', x, z, 0.86, plat, 0.92, 0.36); else planta('magnolio', x, z, 1.02 + h(x, z, 4) * 0.2, i % 3 ? alig : roxo, 0.86, 0.3); }
  // céspedes do plano e patio dos xogos: abetos altos arredor do valado
  for (const [u, v, t, s, c, a] of [[960, 575, 'castineiro', 0.8, plat], [1240, 660, 'magnolio', 1, alig], [1200, 850, 'florida', 0.75, [0.3, 0.09, 0.1]], [950, 1000, 'magnolio', 0.95, alig], [780, 900, 'platano', 0.7, plat], [1455, 790, 'bidueiro', 0.8, plat], [240, 925, 'magnolio', 0.9, alig], [330, 965, 'castineiro', 0.75, plat], [650, 1125, 'florida', 0.6, [0.3, 0.09, 0.1]]]) { const [x, z] = w([u, v]); planta(t, x, z, s, c, a); }
  for (const [u, v, t, s] of [[330, 480, 'cedro', 1.1], [270, 640, 'cedro', 1.2], [215, 770, 'cedro', 1.05], [395, 300, 'pineiro', 0.8], [600, 372, 'cedro', 0.95], [705, 560, 'cedro', 0.95], [637, 730, 'pineiro', 0.85], [380, 868, 'cedro', 1.25], [500, 912, 'pineiro', 0.9], [590, 840, 'cedro', 0.95]]) { const [x, z] = w([u, v]); planta(t, x, z, s, [0.055, 0.1, 0.05], 1.08, 0.34); }
  for (const [u, v] of [[640, 1330], [330, 1230], [900, 1290], [1120, 1200], [1400, 1040], [150, 1130]]) { const [x, z] = w([u, v]); planta(u % 3 ? 'ameneiro' : 'castineiro', x, z, 0.85, plat, 1, 0.3); }
  // arboredo entre o parque e o río: o que pecha a vista polo sur nas fotos
  for (const [x, z, t] of [[640, -868, 0], [650, -860, 1], [661, -852, 2], [672, -845, 0], [683, -838, 1], [694, -829, 2], [706, -822, 0], [646, -852, 2], [664, -839, 1], [680, -826, 0], [698, -814, 1], [716, -812, 2], [729, -810, 0], [745, -811, 1], [760, -816, 2], [630, -884, 1]].filter((_, i) => !pouco || i % 3 === 0)) if (!inRoad(x, z, 2) && !inPoly(x, z, o.P) && REGATO.e(x, z) > 3.4) planta(['ameneiro', 'carballo', 'bidueiro'][t], x, z, 0.95 + h(x, z, 7) * 0.25, t === 2 ? ouro : plat, 1.05, 0.34);
  // céspede do oeste: plátanos podados cos nós ao aire na beira do sur, sebe por detrás e tileiros soltos
  const casca = new Batch(std({ map: campoCasca(), roughness: 0.95, vertexColors: true })), M = { casca }; const L = o.sur, ts = caneTramo(L[1], L[2]), to = caneTramo(L[0], L[1]);
  const pod = []; for (let s = 3; s < ts.l - 1; s += 7.4) pod.push(ts.at(s, -3.4)); for (let s = 9; s < to.l - 3; s += 8) pod.push(to.at(s, -3.4)); pod.filter(([x, z]) => inPoly(x, z, o.P)).forEach(([x, z], i) => { if (i < cp) campoPlatano(M, pon, x, z, i); else planta('platano', x, z, 0.8, plat, 0.85, 0.36); if (i < cp) addCircCol0(x, z, 0.42, 4, 'arbore'); }); casca.build(scene);
  for (const T of [ts, to]) { const n = Math.ceil(T.l / 2.4), l = T.l / n; for (let i = 0; i < n; i++) { const [x, z] = T.at((i + 0.5) * l, -0.7); pon(A.vcol, obraCaixa(l + 0.05, 1.45, 0.75, 0, 0.7, 0), x, z, ['#2f3f1f', '#34461f', '#2b3a1e'][i % 3], T.ry); addOBB(x, z, l / 2, 0.42, T.ry, 1.6, 'sebe', 0); for (const e of pouco ? [0] : [-0.6, 0.6]) { const [a, b] = T.at((i + 0.5) * l + e, -0.7); arbore('mata', a, terrainH(a, b) + 1.2, b, 0.62, i + e, new THREE.Color(0.055 + h(a, b, 5) * 0.03, 0.095 + h(a, b, 6) * 0.03, 0.03), 0.5); } } }
  for (const [x, z, t, s] of [[-58, 5, 'castineiro', 0.8], [-66, 13, 'platano', 0.75], [-54, 17, 'castineiro', 0.7], [-78, 6, 'magnolio', 0.95]]) { const [a, b] = F.pt(x, z); if (inPoly(a, b, o.P)) planta(t, a, b, s, plat); }
  // bancos: de pedra na rúa e no céspede do oeste, verdes na zona dos xogos e na praza
  for (const s of [30, 52, 79, 96, 121, 150]) { const [x, z, r] = o.at(s, 8.3); if (!inPoly(x, z, o.W(o.sendeiros))) suaBanco(A, x, z, r + Math.PI); } for (let s = 6; s < ts.l; s += 7.4) { const [x, z] = ts.at(s, -2.2); if (inPoly(x, z, o.P)) suaBanco(A, x, z, ts.ry + (inPoly(...ts.at(s, -5), o.P) ? Math.PI : 0)); }
  const [px, pz] = w([1002, 838]); for (const a of [0.55, 2.2, 3.4, 5.6]) { const x = px + Math.cos(a) * 4, z = pz + Math.sin(a) * 4; rdBanco(A, x, z, Math.atan2(px - x, pz - z)); } for (const [u, v, r] of [[800, 640, -1.2], [470, 300, Math.PI], [1110, 760, 1.9], [690, 1010, 2.75]]) { const [x, z] = w([u, v]); rdBanco(A, x, z, F.rot + r); }
  // farolas de globo sobre poste verde
  const farol = (x, z) => { pon(A.vcol, cil(0.09, 0.055, 3.7, 1.85, 8), x, z, '#2c6a58'); pon(A.vcol, cil(0.13, 0.12, 0.5, 0.25, 8), x, z, '#24574a'); pon(A.vcol, cil(0.13, 0.09, 0.1, 3.72, 8), x, z, '#24574a'); const g = new THREE.SphereGeometry(0.23, 10, 8); g.translate(0, 3.98, 0); pon(A.luz, g, x, z, '#e9dcae'); G.lamps.push({ x, y: 4, z }); addCircCol0(x, z, 0.12, 4.2, 'farola'); };
  for (const q of [[905, 760], [1120, 905], [842, 480], [1165, 545], [1400, 690], [1590, 735], [640, 965], [870, 1140], [1190, 1090], [560, 1045], [118, 830], [330, 1155], [385, 225], [815, 560]]) farol(...w(q)); for (const q of [[-52, 8], [-60, 20], [-70, 9], [-40, -5], [-22, -5], [-6, -5]]) { const [x, z] = F.pt(...q); if (inPoly(x, z, o.P)) farol(x, z); }
  for (const [s, d] of [[62, 8.1], [90, 8.1], [146, 8.1]]) { const [x, z] = o.at(s, d); pon(A.vcol, cil(0.19, 0.22, 0.66, 0.72, 10), x, z, '#2f3a38'); pon(A.vcol, obraCaixa(0.06, 1.1, 0.06, 0.26, 0.55, 0), x, z, '#2f3a38'); addCircCol0(x, z, 0.25, 1.1, 'papeleira', 0); }
  // letreiros: parque sen fume, aparellos e atril das árbores
  { const [x, z, r] = o.at(84, 8.2), y = r + Math.PI; for (const s of [-0.58, 0.58]) pon(A.vcol, obraCaixa(0.07, 2.3, 0.07, s, 1.15, -0.04), x, z, '#e6e8e5', y); pon(A.vcol, obraCaixa(1.14, 1.6, 0.04, 0, 1.4, -0.03), x, z, '#dfe2de', y); pon(A.cart, suaCartel(3, 1.08, 1.54, 0, 1.4, 0), x, z, null, y); addOBB(x, z, 0.62, 0.08, y, 2.2, 'cartel', 0); }
  { const [x, z, r] = o.at(24, 9.2), y = r + Math.PI; for (const s of [-0.42, 0.42]) pon(A.vcol, obraCaixa(0.09, 1.75, 0.08, s, 0.88, -0.05), x, z, '#d9ab28', y); pon(A.cart, suaCartel(4, 0.78, 0.98, 0, 1.2, 0), x, z, null, y); pon(A.vcol, obraCaixa(0.78, 0.98, 0.03, 0, 1.2, -0.02), x, z, '#a9adac', y); addOBB(x, z, 0.45, 0.08, y, 1.7, 'cartel', 0); }
  for (const [s, d] of [[19, 9.8], [156, 9.4]]) { const [x, z, r] = o.at(s, d), y = r + Math.PI, g = suaCartel(5, 0.62, 0.42, 0, 0, 0), t = obraCaixa(0.68, 0.48, 0.04, 0, 0, -0.03); for (const q of [g, t]) { q.rotateX(-0.95); q.translate(0, 1.12, 0); } pon(A.cart, g, x, z, null, y); pon(A.vcol, t, x, z, '#25302c', y); pon(A.vcol, obraCaixa(0.09, 1.1, 0.09, 0, 0.55, -0.04), x, z, '#25302c', y); addCircCol0(x, z, 0.2, 1.1, 'atril', 0); }
  suaAparellos(A);
}
/* aparellos de exercicio: poste vermello e pezas amarelas, como os das fotos */
function suaAparellos(A) {
  const F = SUAREZ.F, pon = obraPon(F), ve = '#c02a22', am = '#e2b41f';
  [[-51, 7, 0], [-56, 12, 1], [-50, 20, 2], [-62, 9, 3], [-65, 17, 0], [-57, 23, 1], [-71, 13, 2], [-73, 4, 3], [-48.6, 13.5, 3], [-80, 9, 1]].forEach(([u, v, t], i) => {
    const [px, pz] = F.pt(u, v); if (!inPoly(px, pz, SUAREZ.P)) return; const r = i * 1.3, c = (sx, sy, sz, x, y, z, q) => pon(A.vcol, obraCaixa(sx, sy, sz, x, y, z), u, v, q, r), g1 = (g, q) => pon(A.vcol, g, u, v, q, r), poste = (x, h) => { const g = new THREE.CylinderGeometry(0.085, 0.085, h, 9); g.translate(x, h / 2, 0); g1(g, ve); const k = new THREE.CylinderGeometry(0.09, 0.09, 0.07, 9); k.translate(x, h, 0); g1(k, am); c(0.34, 0.03, 0.34, x, 0.09, 0, '#8f9492'); };
    const aro = (x, y, z, R0, e, ry = 0) => { const g = new THREE.TorusGeometry(R0, 0.028, 6, 20); g.rotateY(ry); g.translate(x, y, z); g1(g, am); for (let k = 0; k < 3; k++) { const b = boxGeo(R0 * 2, 0.035, 0.035); b.rotateZ(k * 1.047); b.rotateY(ry); b.translate(x, y, z); g1(b, am); } };
    if (t === 0) { poste(0, 1.6); for (const s of [-1, 1]) aro(0, 1.35, s * 0.17, 0.46, s); }      // volantes grandes
    else if (t === 1) { poste(0, 1.7); c(1.5, 0.07, 0.07, 0, 1.55, 0, am); for (const s of [-1, 1]) { c(0.06, 1.15, 0.06, s * 0.5, 0.98, 0.1 * s, am); c(0.2, 0.05, 0.42, s * 0.5, 0.36, 0.1 * s, '#2a2e30'); c(0.06, 0.5, 0.06, s * 0.72, 1.3, 0.28, am); } }      // camiñante
    else if (t === 2) { poste(0, 1.75); for (const s of [-1, 1]) { c(0.5, 0.06, 0.06, s * 0.35, 0.42, 0, am); c(0.42, 0.05, 0.42, s * 0.7, 0.47, 0, am); c(0.05, 0.6, 0.42, s * 0.93, 0.78, 0, am); c(0.05, 0.05, 0.9, s * 0.62, 1.5, 0, am); c(0.05, 0.62, 0.05, s * 0.62, 1.2, 0.42, am); } c(1.3, 0.06, 0.06, 0, 1.6, 0, am); }      // pectoral con asentos
    else { poste(0, 1.15); for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(0.26, 0.26, 0.05, 14); g.translate(s * 0.55, 0.24, 0); g1(g, am); c(0.55, 0.06, 0.06, s * 0.28, 0.16, 0, ve); const h = new THREE.TorusGeometry(0.3, 0.025, 5, 14, Math.PI); h.translate(s * 0.45, 1.05, 0); g1(h, am); } }      // discos de cintura
    addCircCol0(px, pz, 0.55, 1.6, 'aparello', 0); });
}

/* ---------- cuartel da Garda Civil ---------- */
const CUARTEL = {      // plantas do Catastro, coa primeira cara ao sur ou cara ao oeste: [planta, columnas de fiestras por cara]
  H: 12.9, cor: '#cfc4ae',
  diante: [[705.6, -894.5], [725.4, -886.2], [728.8, -893.9], [708.9, -902.1]],
  outros: [[[713.1, -911.5], [732.7, -903.2], [735.9, -910.7], [716.2, -919]], [[720.1, -928.2], [739.8, -919.8], [743, -927.4], [723.6, -935.7]]],
  longo: [[735, -882.2], [743, -878.8], [767.9, -937.6], [760.3, -940.7]],
  baixos: [[[713.1, -911.5], [708.9, -902.1], [713.8, -900.1], [717.8, -909.6]], [[720.1, -928.2], [716.2, -919], [720.9, -917.1], [724.8, -926.2]], [[728.6, -946.1], [723.6, -935.7], [728.2, -933.7], [732.7, -944.4]]],
};
/* bloque de catro andares: zócolo, imposta, fiestras e tellado a catro augas. `van`: por cara, columnas [x, ancho, andar inicial] ou null para a parede cega */
function suaBloque(L, P, van) {
  const H = CUARTEL.H, cor = CUARTEL.cor; malePlanta(L, 'cal', P, -1, H, cor);
  P.forEach((a, i) => { const K = obraCara(a, P[(i + 1) % 4]), c = prCx(L, K), l = K.L; c('cal', l + 0.1, 1.5, 0.1, l / 2, 0.35, 0.02, '#8f8672'); c('vcol', l + 0.08, 0.09, 0.12, l / 2, 3.75, 0.03, '#d8d0bd'); c('vcol', l + 0.16, 0.2, 0.2, l / 2, H - 0.12, 0.06, '#d6cebc');
    if (l > 15) for (const x of [0.5, l - 0.5]) { const g = new THREE.CylinderGeometry(0.06, 0.06, H, 7); g.translate(x, H / 2, 0.12); K.pon(L.vcol, g, '#dfe0da'); }
    for (const [x, w, n0 = 0] of van[i] || []) for (let n = n0; n < 4; n++) { const h = w < 0.7 ? 0.62 : n ? 1.3 : 1.15, y = [2.35, 5.35, 8.4, 11.3][n]; if (n % 4 === 0 && w > 1.2 && x < l / 2) for (let k = 0; k < 7; k++) c('vcol', 0.025, h, 0.03, x - w / 2 + (k + 0.5) * w / 7, y, 0.16, '#d9dbd6'); rdFies(L, K, x, y, w, h, (n * 5 + x * 3 | 0) % 6, '#dcd4c2'); } });
  // tellado
  const [A, B, C, D] = P, l1 = Math.hypot(B[0] - A[0], B[1] - A[1]), l2 = Math.hypot(C[0] - B[0], C[1] - B[1]), Q = l1 >= l2 ? P : [B, C, D, A], ce = polyCentroid(P), E = Q.map(([x, z]) => { const d = Math.hypot(x - ce[0], z - ce[1]); return [x + (x - ce[0]) / d * 0.6, z + (z - ce[1]) / d * 0.6]; }), me = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], m0 = me(E[0], E[3]), m1 = me(E[1], E[2]), lg = Math.hypot(m1[0] - m0[0], m1[1] - m0[1]), t = Math.min(0.45, Math.min(l1, l2) / 2 / lg), y = H + 0.05, yr = H + 1.75, v = ([x, z], h) => [x, h, z], r0 = v([lerp(m0[0], m1[0], t), lerp(m0[1], m1[1], t)], yr), r1 = v([lerp(m1[0], m0[0], t), lerp(m1[1], m0[1], t)], yr), e = E.map(p => v(p, y));
  emblemaTeito(L.tella, [[e[0], e[1], r1], [e[0], r1, r0], [e[2], e[3], r0], [e[2], r0, r1], [e[1], e[2], r1], [e[3], e[0], r0]], '#d3a792'); L.vcol.add(colorize(obraPlanta(E, y - 0.2, y - 0.02), '#cfc8b8')); const n = Math.max(1, Math.round(lg / 14)); for (let i = 0; i < n; i++) { const f = (i + 0.5) / n, x = lerp(m0[0], m1[0], f) + 0.8, z = lerp(m0[1], m1[1], f) + 0.8; for (const [s, h, a, q] of [[0.7, 1.5, H + 2, '#e0dccf'], [0.78, 0.4, H + 2.95, '#8a5a46'], [0.9, 0.08, H + 3.2, '#77736b']]) { const g = boxGeo(s, h, s); g.translate(x, a, z); L.vcol.add(colorize(g, q)); } }
  rdCol(P, H);
}
function suaCuartel(A, scene) {
  const C = CUARTEL, W = RD.W, cols = (l, p, w, x0 = 1.8) => { const n = Math.max(1, Math.round((l - 2 * x0) / p)); return Array.from({ length: n + 1 }, (_, i) => [lerp(x0, l - x0, i / n), i % 3 === 1 ? 0.8 : w]); };
  { const c = polyCentroid(C.diante); rixido(A, scene, W, ...c, L => { suaBloque(L, C.diante, [[[2, 1.3], [5, 0.8], [7.2, 0.8], [10.2, 1.3], [13, 0.8], [15.2, 0.8], [17.6, 1.2], [19.8, 0.8, 1]], null, cols(21.4, 3.6, 1.2), [[4.2, 1.2]]]);
    // placa, prohibido estacionar e antena, na cara da rúa
    const K = obraCara(C.diante[0], C.diante[1]), c1 = prCx(L, K); c1('vcol', 1.34, 0.7, 0.04, 19.4, 1.55, 0.1, '#c9c6ba'); K.pon(L.cart, suaCartel(0, 1.28, 0.64, 19.4, 1.55, 0.13)); K.pon(L.cart, suaCartel(1, 0.62, 0.62, 20.6, 2.65, 0.1)); K.pon(L.cart, suaCartel(2, 0.56, 0.42, 20.6, 2.08, 0.1)); c1('vcol', 0.07, 6, 0.07, 20.9, 12.6, 0.3, '#d9dcda'); c1('vcol', 0.9, 0.05, 0.05, 20.9, 14.6, 0.3, '#c5c8c6'); c1('vcol', 0.05, 0.05, 0.5, 20.9, 11.4, 0.12, '#c5c8c6'); }); }
  for (const P of C.outros) rixido(A, scene, W, ...polyCentroid(P), L => suaBloque(L, P, [cols(21.4, 3.6, 1.2), [[4.1, 1.1]], cols(21.4, 3.6, 1.2), [[4.1, 1.1]]]));
  // o bloque longo de Ramón y Cajal: testeiro cego á rúa e, cara ao alpendre, unha columna de fiestras cos seus ventanucos
  rixido(A, scene, W, ...polyCentroid(C.longo), L => suaBloque(L, C.longo, [null, cols(63.8, 3.9, 1.2, 3), [[4.1, 1.1]], cols(63.8, 3.9, 1.2, 3).slice(0, -1).concat([[60.4, 1.1, 1], [57.6, 0.5, 1]])]));
  for (const P of C.baixos) rixido(A, scene, W, ...polyCentroid(P), L => { malePlanta(L, 'cal', P, -1, 3.3, '#c6bba6'); rdPlana(L, P, 3.3); rdCol(P, 3.3); });
  rixido(A, scene, W, 730.2, -886, (L, g) => suaAlpendre(L, g));
}
/* alpendre entre os dous bloques: lousa sobre piares, reixas negras, farol, escaleira, porta e bandeira */
function suaAlpendre(L) {
  const a = [725.5, -886.1], b = [734.9, -882.3], K = obraCara(a, b), l = K.L, c = prCx(L, K), pi = '#8d8168', ne = '#202326'; const Z = (x, z) => { const v = goypPunto(K, x, 0, z); return [v.x, v.z]; };
  // patio de formigón ata o bloque de atrás
  L.vcol.add(colorize(obraPlanta([Z(0, 0), Z(l, 0), Z(l, -18.5), Z(4.6, -18.5), Z(3.4, -9)], -0.3, 0.12), '#8f8c84')); emblemaChan(K, 0, l, -18.5, 0, 0.12);
  c('vcol', l, 0.24, 5, l / 2, 3.5, -2.2, '#b7b0a0'); c('vcol', l + 0.1, 0.1, 5.3, l / 2, 3.66, -2.15, '#7f7b72'); c('vcol', l, 0.2, 0.3, l / 2, 3.28, -0.2, pi); c('vcol', l, 0.2, 0.3, l / 2, 3.28, -4.4, pi);
  for (const [x, z] of [[0.18, -0.2], [2.7, -0.2], [4.6, -0.2], [l - 0.18, -0.2], [3.9, -4.4], [7, -4.4], [l - 0.18, -4.4]]) { c('vcol', 0.3, 3.3, 0.3, x, 1.65, z, pi); const [u, v] = Z(x, z); addOBB(u, v, 0.16, 0.16, K.ry, 3.4, 'piar', 0); }
  addTeito([Z(0, 0.4), Z(l, 0.4), Z(l, -4.8), Z(0, -4.8)], 3.25, 3.72, [730.2, -886]);
  for (const [x0, x1] of [[0.35, 2.5], [4.8, l - 0.35]]) { emblemaVaranda(L, K, x0, -0.2, x1, -0.2, 0.12, 1.3, ne, 0.15); emblemaFreo(K, x0, -0.2, x1, -0.2, 1.4, 'reixa'); } emblemaVaranda(L, K, 2.85, -0.2, 2.85, -1.5, 0.12, 1.3, ne, 0.15);      // porta aberta cara a dentro
  // escaleira cara á porta do bloque de diante
  for (let i = 0; i < 8; i++) { const x0 = 3.2 - i * 0.28, h = 0.12 + (i + 1) * 0.17; c('vcol', 0.29, h, 1.5, x0 - 0.14, h / 2, -2.6, i % 2 ? '#98948a' : '#a19d92'); emblemaChan(K, x0 - 0.28, x0, -3.35, -1.85, h); } c('vcol', 0.95, 1.48, 1.7, 0.48, 0.74, -2.6, '#98948a'); emblemaChan(K, 0, 0.96, -3.45, -1.75, 1.48);
  for (const z of [-1.86, -3.34]) { emblemaBarra(L.vcol, K, [3.2, 1.15, z], [0.96, 2.4, z], 0.05, ne); for (let i = 0; i < 5; i++) emblemaBarra(L.vcol, K, [3.1 - i * 0.52, 0.25 + i * 0.3, z], [3.1 - i * 0.52, 1.2 + i * 0.29, z], 0.03, ne); }
  c('vcol', 0.06, 1.75, 1.1, 0.06, 2.35, -2.6, '#4a3527'); c('vidro', 0.05, 0.8, 0.9, 0.06, 1.9, -0.95, '#3c4a52');
  { const h = new THREE.CylinderGeometry(0.2, 0.12, 0.4, 6); h.translate(5.6, 2.75, -1.9); K.pon(L.luz, h, '#ffe9bd'); c('vcol', 0.03, 0.4, 0.03, 5.6, 3.15, -1.9, ne); for (const y of [2.54, 2.96]) { const t = new THREE.CylinderGeometry(0.22, 0.22, 0.04, 6); t.translate(5.6, y, -1.9); K.pon(L.vcol, t, ne); } const [u, v] = Z(5.6, -1.9); G.lamps.push({ x: u, y: 2.7, z: v }); }
  // bandeira sen escudo no seu mastro inclinado
  emblemaBarra(L.vcol, K, [4.6, 1.9, 0.02], [3.7, 6.3, 1.0], 0.055, '#3f6b4c'); [['#a92a2a', 0.2], ['#dfb02e', 0.45], ['#a92a2a', 0.7]].forEach(([q, d], i) => { const g = boxGeo(i === 1 ? 0.3 : 0.16, 1.45, 0.03); g.rotateZ(0.06); g.translate(3.72 + d * 0.85, 5.35 - d * 0.25, 0.98); K.pon(L.vcol, g, q); });
}

/* ---------- murete de pedra de Rosalía de Castro ---------- */
function suaMurete(A) {
  const E = [[782.1, -739.1], [794.3, -768.9], [814.1, -832.2], [817.5, -841.7], [841.5, -924.4], [845.3, -940], [849.8, -953.3], [867.4, -1019]], L = rdLado(E, 0), pon = obraPon(RD.W), casas = OSM.bldgs.filter(b => !b.modelo && b.p.some(p => p[0] > 780 && p[0] < 890 && p[1] > -1030 && p[1] < -700)), h = (i, k) => cenHash(i, 1947, k);
  const libre = (x, z, m) => !inRoad(x, z, 0.2) && !casas.some(b => { for (let k = 0; k < 8; k++) if (inPoly(x + Math.cos(k * 0.785) * m, z + Math.sin(k * 0.785) * m, b.p)) return true; return inPoly(x, z, b.p); }); let n = 0;
  for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], T = caneTramo(a, b), ux = (b[0] - a[0]) / T.l, uz = (b[1] - a[1]) / T.l, d = i < 4 ? 8.0 : 7.7, m = Math.max(1, Math.round(T.l / 2.6)), l = T.l / m;
    for (let k = 0; k < m; k++, n++) { const s = (k + 0.5) * l, x = a[0] + ux * s - uz * d, z = a[1] + uz * s + ux * d; if (z > -750.5 || z < -1006 || !libre(x, z, 1.5)) continue;
      const al = 1.42 + h(n, 1) * 0.12, g = obraCaixa(l + 0.12, al + 0.5, 0.46, 0, al / 2 - 0.25, 0, [3, 3]), u = g.attributes.uv, ox = h(n, 2); for (let j = 0; j < u.count; j++) u.setX(j, u.getX(j) + ox); pon(A.muro, g, x, z, null, T.ry);
      // lousas de coroación, cada unha á súa altura
      for (let j = 0; j < 4; j++) { const w = l / 4; pon(A.pedra, obraCaixa(w * 1.02, 0.09 + h(n * 4 + j, 3) * 0.07, 0.56 + h(n * 4 + j, 4) * 0.08, -l / 2 + (j + 0.5) * w, al + 0.05, 0, [2, 2]), x, z, ['#77736a', '#6b685e', '#837e72', '#5f5d54'][(n + j) % 4], T.ry); }
      addOBB(x, z, l / 2 + 0.06, 0.26, T.ry, 1.55, 'muro', 0);
      if (n % (MINIMA.on ? 4 : 2) === 0) { const e = h(n, 5) * 1.2; arbore('mata', x + uz * 0.55 + ux * e, terrainH(x, z) + 0.12, z - ux * 0.55 + uz * e, 0.32 + h(n, 6) * 0.22, n, new THREE.Color(0.075, 0.115, 0.035), 0.3); }
      // árbores amarelas por detrás, no terreo da estación
      if (n % 4 === 1 && (z > -826 || z < -868)) { const y = 2.6 + h(n, 7), p = x - uz * y, q = z + ux * y, c = h(n, 8), t = z > -826 && c < 0.75; if (libre(p, q, 1.2)) { arbore(c < 0.5 ? 'platano' : 'ameneiro', p, terrainH(p, q), q, 0.72 + c * 0.2, n, t ? new THREE.Color(0.42, 0.29, 0.035) : new THREE.Color(0.17, 0.18, 0.04), 0.8); addCircCol0(p, q, 0.3, 6, 'arbore'); } } } }
  // caseta de rexistro, poste de formigón e cables diante de López Suárez
  const [px, pz] = [828.4, -847.2], c = (sx, sy, sz, x, y, z, q, w = [px, pz]) => pon(A.vcol, obraCaixa(sx, sy, sz, x, y, z), ...w, q, -1.29 + Math.PI); if (!inRoad(px, pz, 0.2)) { c(0.9, 1.7, 0.6, 1.6, 0.85, 0.1, '#a7a398'); c(1.0, 0.1, 0.7, 1.6, 1.72, 0.1, '#8d897f'); c(0.7, 1.1, 0.03, 1.6, 0.85, 0.42, '#7c8078'); c(0.28, 8.4, 0.24, 0, 4.2, -0.1, '#a5a195'); c(1.1, 0.1, 0.1, 0, 7.9, -0.1, '#6d6a62'); addCircCol0(px, pz, 0.2, 8.4, 'poste', 0); }
}

/* ---------- cuberto longo da estación: tella parda nun tramo e lousa no outro, sobre postes, sen paredes ---------- */
function suaCuberto(A, scene) {
  const a = [838, -847.3], d = [796.8, -661.5], T = caneTramo(a, d), F = makeFrame(a[0], a[1], T.ry), l = T.l, s = F.inv(853.5, -843.9)[1] < 0 ? -1 : 1, an = 15.8, me = an / 2, H = 4.7, alto = 3.1, esc = '#4a4038', K = { M: new THREE.Matrix4(), ry: 0, pon: (lote, g, c) => lote.add(c ? colorize(g, c) : g) }, tr = 6, m = l / tr;
  rdChan(A.grava, [[0.6, 0.3], [l - 0.6, 0.3], [l - 0.6, an - 0.3], [0.6, an - 0.3]].map(([x, z]) => F.pt(x, s * z)), 0.05, '#c9bfae', 6, 2);
  for (let q = 0; q < tr; q++) rixido(A, scene, F, (q + 0.5) * m, s * me, L => {
    const x0 = q * m, x1 = x0 + m, b = (p, r, e) => emblemaBarra(L.vcol, K, [p[0], p[1], s * p[2]], [r[0], r[1], s * r[2]], e, esc), y = z => H + alto * (1 - Math.abs(z - me) / me), lote = q < 3 ? L.tella : L.slate || L.tella, cor = q < 3 ? '#7f6250' : '#6e7072';
    for (const [z0, z1] of [[0, me], [an, me]]) emblemaTeito(lote, [[[x0, y(z0), s * z0], [x1, y(z0), s * z0], [x1, y(z1), s * z1]], [[x0, y(z0), s * z0], [x1, y(z1), s * z1], [x0, y(z1), s * z1]]], cor);
    // por dentro vese a táboa escura
    emblemaDebaixo(L.vcol, [[x0, y(0) - 0.12, 0], [x1, y(0) - 0.12, 0], [x1, y(me) - 0.12, s * me], [x0, y(me) - 0.12, s * me]], '#5b4d40'); emblemaDebaixo(L.vcol, [[x0, y(an) - 0.12, s * an], [x1, y(an) - 0.12, s * an], [x1, y(me) - 0.12, s * me], [x0, y(me) - 0.12, s * me]], '#5b4d40');
    for (const z of [0.02, an - 0.02]) b([x0, y(z) - 0.08, z], [x1, y(z) - 0.08, z], 0.2); b([x0, H + alto - 0.1, me], [x1, H + alto - 0.1, me], 0.2);
    const n = 4; for (let i = 0; i < n + (q === tr - 1 ? 1 : 0); i++) { const x = x0 + (q || i ? 0 : 0.3) + i * m / n - (i === n ? 0.3 : 0); for (const z of [2.6, an - 2.6]) { b([x, -0.3, z], [x, y(z) - 0.15, z], 0.24); const e = z < me ? 1 : -1; b([x, H - 1.1, z], [x, y(z - e * 2.2) - 0.2, z - e * 2.2], 0.14); b([x, H - 1.1, z], [x, H - 0.05, z + e * 1.5], 0.14); const [u, v] = F.pt(x, s * z); addCircCol0(u, v, 0.18, 5, 'poste', 0); } b([x, H + 0.1, 1.2], [x, H + 0.1, an - 1.2], 0.2); b([x, H + 0.1, me], [x, H + alto - 0.1, me], 0.16); b([x, y(0) - 0.15, 0], [x, y(me) - 0.2, me], 0.16); b([x, y(an) - 0.15, an], [x, y(me) - 0.2, me], 0.16); }
    for (let j = 0; j < 8; j++) { const z0 = an * j / 8, z1 = an * (j + 1) / 8; addTeito([[x0, s * z0], [x1, s * z0], [x1, s * z1], [x0, s * z1]], y((z0 + z1) / 2) - 0.5, y((z0 + z1) / 2) + 0.1, F.pt((q + 0.5) * m, s * me)); }
  });
}
/* cadro que mira cara abaixo */
function emblemaDebaixo(lote, Q, cor) { const p = []; for (const t of [[0, 1, 2], [0, 2, 3]]) { const [a, b, c] = t.map(i => Q[i]), n = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]); for (const q of n < 0 ? [a, b, c] : [a, c, b]) p.push(...q); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(12), 2)); g.computeVertexNormals(); lote.add(colorize(g, cor)); }
