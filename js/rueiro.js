'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · o que hai polas rúas
   Bancos, xardineiras e papeleiras na beira das beirarrúas anchas; mesas, parasoles e lousas co menú diante dos bares;
   bandeirolas colgadas nas tendas, carteis de festas e a placa co nome de cada rúa nas esquinas.
   Colócase todo só, medindo o sitio que hai entre a parede e a calzada (G.frontes, que enche buildOSMBuildings), e nunca onde
   hai unha fachada copiada de foto. Os debuxos e as festas son inventados. Non se usa R(): a vila non cambia por culpa disto.
   ========================================================== */
G.frontes = [];      // paredes que dan á rúa: { a, c, ox, oz, L, y0, cx, cz, modo, poi }
G.asentos = [];      // cadeiras e bancos da rúa (xente.js senta aí a quen pasea)
const RUEIRO = { n: {} };
const RU_ATLAS = 1024;
/* debuxos do atlas: [x, y, ancho, alto] en puntos */
const RU_CELA = {}; ['cunca', 'xerra', 'garfo', 'peixe', 'pan', 'froita', 'tesoiras', 'libro', 'flor', 'cruz', 'zapato', 'camisa', 'chave', 'dente', 'reloxo', 'cesta'].forEach((k, i) => RU_CELA[k] = [(i % 8) * 128, (i >> 3) * 128, 128, 128]);
for (let i = 0; i < 4; i++) RU_CELA['menu' + i] = [i * 200, 256, 200, 300]; for (let i = 0; i < 6; i++) RU_CELA['festa' + i] = [i * 170, 560, 170, 256];
const RU_TIPO = { cafe: ['cunca'], bar: ['xerra', 'cunca'], pub: ['xerra'], restaurant: ['garfo', 'peixe'], fast_food: ['garfo'], pharmacy: ['cruz'], chemist: ['cruz'], bakery: ['pan'], confectionery: ['pan'], supermarket: ['cesta'], convenience: ['cesta'], deli: ['cesta'], greengrocer: ['froita'], butcher: ['garfo'], hairdresser: ['tesoiras'], books: ['libro'], stationery: ['libro'], copyshop: ['libro'], florist: ['flor'], shoes: ['zapato'], clothes: ['camisa'], hardware: ['chave'], car_repair: ['chave'], dentist: ['dente'], jewelry: ['reloxo'] };
const RU_MODO = { bar: ['xerra', 'cunca', 'garfo', 'peixe'], comida: ['pan', 'froita', 'cesta'], moda: ['camisa', 'zapato'], saude: ['cruz'], tenda: ['libro', 'flor', 'reloxo', 'tesoiras', 'cesta'], taller: ['chave'] };

function rueiroAtlas() {
  const c = cnv(RU_ATLAS, RU_ATLAS), x = c.getContext('2d'); x.fillStyle = '#26211c'; x.fillRect(0, 0, RU_ATLAS, RU_ATLAS); x.lineCap = x.lineJoin = 'round';
  const F = ['#7a1f33', '#1f4a3a', '#22405f', '#2a2a2e', '#8a4a1c', '#3f5a2a', '#5a2a4a', '#1f6a5a'], cr = '#f3e4bd';
  const D = {
    cunca() { x.fillRect(34, 56, 48, 34); x.beginPath(); x.arc(58, 86, 24, 0, Math.PI); x.fill(); x.beginPath(); x.arc(86, 70, 12, -1.4, 1.4); x.stroke(); x.fillRect(28, 108, 62, 6); for (const u of [46, 60, 74]) { x.beginPath(); x.moveTo(u, 46); x.bezierCurveTo(u - 8, 38, u + 8, 32, u, 22); x.stroke(); } },
    xerra() { x.fillRect(38, 44, 42, 62); x.beginPath(); x.arc(84, 74, 16, -1.5, 1.5); x.stroke(); for (const [u, r] of [[42, 12], [58, 15], [74, 12]]) { x.beginPath(); x.arc(u, 40, r, 0, 7); x.fill(); } },
    garfo() { x.fillRect(42, 24, 5, 32); x.fillRect(51, 24, 5, 32); x.fillRect(33, 24, 5, 32); x.beginPath(); x.arc(44.5, 56, 12, 0, Math.PI); x.fill(); x.fillRect(41, 60, 7, 46); x.beginPath(); x.moveTo(78, 24); x.quadraticCurveTo(96, 40, 90, 68); x.lineTo(78, 68); x.fill(); x.fillRect(78, 60, 7, 46); },
    peixe() { x.beginPath(); x.ellipse(56, 64, 34, 18, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(82, 64); x.lineTo(106, 44); x.lineTo(106, 84); x.fill(); x.fillStyle = '#26211c'; x.beginPath(); x.arc(38, 60, 4, 0, 7); x.fill(); },
    pan() { x.save(); x.translate(64, 64); x.rotate(-0.6); x.beginPath(); x.ellipse(0, 0, 44, 17, 0, 0, 7); x.fill(); x.strokeStyle = '#26211c'; for (const u of [-22, -4, 14]) { x.beginPath(); x.moveTo(u, -9); x.lineTo(u + 9, 7); x.stroke(); } x.restore(); },
    froita() { x.beginPath(); x.arc(50, 74, 24, 0, 7); x.arc(76, 74, 24, 0, 7); x.fill(); x.beginPath(); x.moveTo(63, 54); x.quadraticCurveTo(64, 38, 74, 28); x.stroke(); x.beginPath(); x.ellipse(82, 38, 15, 7, -0.4, 0, 7); x.fill(); },
    tesoiras() { x.lineWidth = 8; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(64 + s * 24, 22); x.lineTo(64 - s * 15, 82); x.stroke(); x.beginPath(); x.arc(64 - s * 20, 94, 12, 0, 7); x.stroke(); } },
    libro() { x.beginPath(); x.moveTo(64, 40); x.quadraticCurveTo(44, 26, 20, 36); x.lineTo(20, 94); x.quadraticCurveTo(44, 84, 64, 98); x.quadraticCurveTo(84, 84, 108, 94); x.lineTo(108, 36); x.quadraticCurveTo(84, 26, 64, 40); x.fill(); x.strokeStyle = '#26211c'; x.lineWidth = 4; x.beginPath(); x.moveTo(64, 42); x.lineTo(64, 96); x.stroke(); },
    flor() { for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; x.beginPath(); x.arc(64 + Math.cos(a) * 20, 50 + Math.sin(a) * 20, 12, 0, 7); x.fill(); } x.fillRect(61, 66, 6, 44); x.beginPath(); x.ellipse(80, 92, 15, 6, -0.5, 0, 7); x.fill(); x.fillStyle = '#c8862a'; x.beginPath(); x.arc(64, 50, 10, 0, 7); x.fill(); },
    cruz() { x.fillStyle = '#2fc46a'; x.fillRect(50, 24, 28, 80); x.fillRect(24, 50, 80, 28); },
    zapato() { x.beginPath(); x.moveTo(26, 44); x.lineTo(52, 44); x.quadraticCurveTo(62, 68, 102, 74); x.quadraticCurveTo(110, 82, 106, 90); x.lineTo(26, 90); x.fill(); x.fillRect(26, 94, 80, 7); },
    camisa() { x.beginPath(); for (const [a, b] of [[46, 28], [22, 42], [32, 64], [42, 58], [42, 104], [86, 104], [86, 58], [96, 64], [106, 42], [82, 28], [64, 42]]) x.lineTo(a, b); x.fill(); },
    chave() { x.lineWidth = 13; x.beginPath(); x.moveTo(42, 90); x.lineTo(82, 46); x.stroke(); x.lineWidth = 10; x.beginPath(); x.arc(90, 38, 15, -0.2, 4.4); x.stroke(); x.beginPath(); x.arc(38, 94, 9, 0, 7); x.stroke(); },
    dente() { x.beginPath(); x.moveTo(34, 40); x.quadraticCurveTo(48, 22, 64, 36); x.quadraticCurveTo(80, 22, 94, 40); x.quadraticCurveTo(98, 62, 86, 78); x.lineTo(80, 106); x.lineTo(70, 78); x.lineTo(58, 78); x.lineTo(48, 106); x.lineTo(42, 78); x.quadraticCurveTo(30, 62, 34, 40); x.fill(); },
    reloxo() { x.lineWidth = 7; x.beginPath(); x.arc(64, 64, 36, 0, 7); x.stroke(); x.beginPath(); x.moveTo(64, 40); x.lineTo(64, 66); x.lineTo(80, 76); x.stroke(); },
    cesta() { x.beginPath(); x.moveTo(24, 58); x.lineTo(104, 58); x.lineTo(92, 102); x.lineTo(36, 102); x.fill(); x.lineWidth = 6; x.beginPath(); x.arc(64, 58, 28, Math.PI, 0); x.stroke(); },
  };
  Object.keys(D).forEach((k, i) => { const [X, Y] = RU_CELA[k]; x.save(); x.translate(X, Y); x.beginPath(); x.rect(0, 0, 128, 128); x.clip(); x.fillStyle = F[i % 8]; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#d9b45a'; x.lineWidth = 5; x.strokeRect(7, 7, 114, 114); x.fillStyle = x.strokeStyle = cr; x.lineWidth = 6; D[k](); x.restore(); });
  // lousas co menú, escritas con xiz
  const M = [['MENÚ', 'Caldo galego', 'Troita do río', 'Tarta da avoa', 'Pan e viño'], ['HOXE', 'Empanada', 'Polbo á feira', 'Queixo con mel', 'Café'], ['TAPAS', 'Tortilla', 'Pementos', 'Zorza', 'Viño da ribeira'], ['ALMORZOS', 'Café con leite', 'Torradas', 'Churros', 'Zume']];
  M.forEach((L, i) => { const [X, Y, w, h] = RU_CELA['menu' + i], d = dado(40 + i); x.fillStyle = '#5a3d26'; x.fillRect(X, Y, w, h); x.fillStyle = '#20262a'; x.fillRect(X + 10, Y + 10, w - 20, h - 20); for (let k = 0; k < 40; k++) { x.fillStyle = `rgba(255,255,255,${d() * 0.05})`; x.fillRect(X + 12 + d() * (w - 80), Y + 12 + d() * (h - 40), 60 * d(), 14 * d()); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffe28a'; x.font = '700 38px "Barlow Condensed", "Arial Narrow", sans-serif'; x.fillText(L[0], X + w / 2, Y + 44, w - 40); x.fillStyle = '#f2f0ea'; x.font = '500 27px "Barlow Condensed", "Arial Narrow", sans-serif'; for (let k = 1; k < 5; k++) x.fillText(L[k], X + w / 2, Y + 56 + k * 46, w - 40); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 2; x.beginPath(); x.moveTo(X + 40, Y + 72); x.lineTo(X + w - 40, Y + 70); x.stroke(); });
  // carteis de festas e avisos, todos inventados
  const C = [['#1d3f6e', '#f4d58a', ['CONTOS', 'NA PRAZA'], 'domingos ás 12', 'lua'], ['#b8452a', '#fff0d0', ['FEIRA', 'DO QUEIXO'], 'na praza maior', 'sol'], ['#1f6a5a', '#e8f4e0', ['COIDA', 'O CABE'], 'o río é de todos', 'onda'], ['#5a2a5a', '#f7d9e8', ['MÚSICA', 'NO MALECÓN'], 'noites de verán', 'nota'], ['#e0b53a', '#3a2416', ['TREN', 'E MEMORIA'], 'exposición', 'tren'], ['#2f5a2f', '#f3e4bd', ['FESTA DA', 'VENDIMA'], 'bodegas abertas', 'uva']];
  C.forEach(([bg, fg, T, s, k], i) => { const [X, Y, w, h] = RU_CELA['festa' + i]; x.save(); x.translate(X, Y); x.beginPath(); x.rect(0, 0, w, h); x.clip(); x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = x.strokeStyle = fg; x.lineWidth = 6; const m = w / 2;
    if (k === 'lua') { x.beginPath(); x.arc(m, 80, 40, 0, 7); x.fill(); x.fillStyle = bg; x.beginPath(); x.arc(m + 18, 70, 34, 0, 7); x.fill(); x.fillStyle = fg; for (const [a, b] of [[30, 40], [140, 30], [146, 110], [24, 118]]) { x.beginPath(); x.arc(a, b, 3, 0, 7); x.fill(); } }
    if (k === 'sol') { x.beginPath(); x.moveTo(m - 50, 110); x.lineTo(m + 54, 110); x.lineTo(m + 54, 78); x.lineTo(m - 50, 50); x.fill(); x.fillStyle = bg; for (const [a, b, r] of [[m - 20, 88, 9], [m + 14, 94, 7], [m + 34, 84, 5]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } }
    if (k === 'onda') for (let j = 0; j < 4; j++) { x.beginPath(); for (let a = 0; a <= w; a += 6) x.lineTo(a, 50 + j * 24 + Math.sin(a * 0.07 + j) * 8); x.stroke(); }
    if (k === 'nota') { x.beginPath(); x.ellipse(m - 26, 104, 15, 11, -0.3, 0, 7); x.ellipse(m + 30, 94, 15, 11, -0.3, 0, 7); x.fill(); x.lineWidth = 7; x.beginPath(); x.moveTo(m - 13, 100); x.lineTo(m - 13, 42); x.lineTo(m + 43, 32); x.lineTo(m + 43, 90); x.stroke(); }
    if (k === 'tren') { x.fillRect(m - 50, 62, 68, 34); x.fillRect(m + 14, 38, 34, 58); x.fillRect(m - 42, 40, 12, 24); for (const a of [-36, -8, 30]) { x.beginPath(); x.arc(m + a, 104, 12, 0, 7); x.fill(); } }
    if (k === 'uva') for (let j = 0; j < 5; j++) for (let a = 0; a < 5 - j; a++) { x.beginPath(); x.arc(m + (a - (4 - j) / 2) * 23, 46 + j * 19, 11, 0, 7); x.fill(); }
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 38px "Barlow Condensed", "Arial Narrow", sans-serif'; T.forEach((t, j) => x.fillText(t, m, 154 + j * 36, w - 18)); x.font = '600 20px "Barlow Condensed", "Arial Narrow", sans-serif'; x.fillText(s, m, 230, w - 18); x.restore(); });
  return toTex(c, false);
}
/* pon nas caras dun plano un anaco do atlas de W × H puntos */
function ruUV(g, [X, Y, w, h], W = RU_ATLAS, H = RU_ATLAS) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (X + 1.5 + u.getX(i) * (w - 3)) / W, 1 - (Y + 1.5 + (1 - u.getY(i)) * (h - 3)) / H); return g; }

/* ---------- onde hai sitio ---------- */
/* sitios que xa teñen o seu: fachadas de foto, prazas e rúas feitas á man, o quiosco, a fuga de Uxío e as paradas do bus */
function rueiroVedado() {
  const V = []; for (const F of FACHADAS) for (const q of F.tramos || [F.at]) if (q) V.push([q[0], q[1], 13]);
  if (G.quiosco) V.push([G.quiosco.x, G.quiosco.z, 48]); for (const p of [G.stationCenter, G.parkCenter]) if (p) V.push([p.x, p.z, 40]);
  for (const k in BUS_PARADAS) { const p = BUS_PARADAS[k]; if (p[0]) V.push([+p[1], +p[2], 13]); } for (const [x, z] of [...FUGA_SAE, ...FUGA_RUAS]) V.push([x, z, 7]);
  const g = new Grid(32); for (const [x, z, r] of V) if (isFinite(x) && isFinite(z)) g.insert({ x, z, r }, x - r, z - r, x + r, z + r);
  return (x, z, m = 0) => (g.get(x, z) || []).some(o => Math.hypot(o.x - x, o.z - z) < o.r + m) || (x > -112 && x < -72 && z > 180 && z < 201) || enCarude(x, z) || enClara(x, z) || enCasares(x, z) || enCampo(x, z);
}
const _ruq = [];
/* nin colisores (farolas, árbores, muros), nin calzada, nin outra casa, nin o río */
/* as plantas das casas, para saber se un sitio cae dentro dunha: fanse para colocar cousas e sóltanse ao acabar */
function ruCasas() { RUEIRO.casas = new Grid(24); for (const b of OSM.bldgs) if (b.p && b.p.length > 2) { const q = polyBox(b.p); RUEIRO.casas.insert(b, q.x0, q.z0, q.x1, q.z1); } }
function ruLibre(x, z, r) {
  if (inRoad(x, z, r * 0.6) && nearRoad(x, z, q => q.type === 'car').d < 40 && inRoad(x, z, r * 0.6).type === 'car') return false; if (riverDist(x, z) < RIVER_HW + 1 || bridgeAt(x, z)) return false;
  G.colGrid.query(x, z, r + 0.6, _ruq); const y = terrainH(x, z);
  for (const o of _ruq) { if (o.off || o.tag === 'edif' || o.base > y + 2) continue; const d = o.k === 'c' ? Math.hypot(x - o.x, z - o.z) - o.r : o.k === 'b' ? Math.hypot(Math.max(o.x0 - x, 0, x - o.x1), Math.max(o.z0 - z, 0, z - o.z1)) : (() => { const [a, b] = obbLocal(o, x, z); return Math.hypot(Math.max(Math.abs(a) - o.hx, 0), Math.max(Math.abs(b) - o.hz, 0)); })(); if (d < r) return false; }
  for (const b of RUEIRO.casas && RUEIRO.casas.get(x, z) || []) if (inPoly(x, z, b.p)) return false;
  return true;
}
/* metros libres dende a parede ata a calzada (ou ata o medio dunha rúa peonil), como moito 12 */
function ruFondo(x, z, ox, oz) {
  for (let d = 0.6; d < 12; d += 0.25) { const X = x + ox * d, Z = z + oz * d, r = inRoad(X, Z, 0); if (r && (r.type !== 'ped' || nearRoad(X, Z, q => q === r).d < 1.7)) return d; if ((RUEIRO.casas.get(X, Z) || []).some(b => inPoly(X, Z, b.p)) || AREAS.some(q => q.t !== 'parking' && inPoly(X, Z, q.p))) return d; }
  return 12;
}
/* distancia ao carreiro polo que anda a xente (o medio da beirarrúa) */
const ruCarreiro = (x, z) => { const q = nearRoad(x, z, r => r.type === 'car'); return q.r ? Math.abs(q.d - pedOffset(q.r)) : 9; };

/* ---------- as pezas ---------- */
const RU_VERDES = ['#3f6a2c', '#587d34', '#4a7a3a', '#35582a'], RU_FLORES = ['#c8364a', '#e0a83a', '#d86a9a', '#e8e2d2', '#7a4aa0'];
function ruPon(L, x, y, z, yaw) { const c = Math.cos(yaw), s = Math.sin(yaw); return (g, cor, u = 0, v = 0, w = 0, rx = 0, rz = 0, ry = 0) => { xform(g, 0, 0, 0, ry, rx, rz); xform(g, x + u * c + w * s, y + v, z - u * s + w * c, yaw); L.add(colorize(g, cor)); }; }
function ruBanco(L, x, z, yaw, k) {
  const y = groundH(x, z), p = ruPon(L, x, y, z, yaw), m = ['#8a5a34', '#7a4a2a', '#9a6a3e'][k % 3], f = '#24272b';
  for (const w of [-0.16, -0.02, 0.12]) p(boxGeo(1.75, 0.035, 0.11), m, 0, 0.45, w); for (const v of [0.62, 0.77]) p(boxGeo(1.75, 0.11, 0.03), m, 0, v, -0.27 - (v - 0.62) * 0.2, -0.16);
  for (const u of [-0.74, 0.74]) { p(boxGeo(0.05, 0.43, 0.05), f, u, 0.215, 0.15); p(boxGeo(0.05, 0.86, 0.05), f, u, 0.42, -0.25, -0.1); p(boxGeo(0.05, 0.04, 0.46), f, u, 0.42, -0.04); p(boxGeo(0.05, 0.035, 0.4), f, u, 0.63, -0.05); }
  addOBB(x, z, 0.92, 0.28, yaw, 0.7, 'banco', y - 0.2); const c = Math.cos(yaw), s = Math.sin(yaw); for (const u of [-0.42, 0.42]) G.asentos.push({ x: x + u * c - 0.05 * s, z: z - u * s - 0.05 * c, yaw, y, sit: true, rua: true });
}
function ruXardineira(L, x, z, yaw, k) {
  const y = groundH(x, z), p = ruPon(L, x, y, z, yaw), cor = ['#8f8a80', '#4a4440', '#a3654a'][k % 3];
  p(boxGeo(1.2, 0.46, 0.44), cor, 0, 0.25); p(boxGeo(1.28, 0.06, 0.52), cor, 0, 0.47); for (let j = 0; j < 5; j++) { const h = cenHash(x, z, 20 + j); p(new THREE.IcosahedronGeometry(0.17 + h * 0.08, 0), RU_VERDES[(j + k) % 4], -0.46 + j * 0.23, 0.6, 0); for (let i = 0; i < 2; i++) p(new THREE.IcosahedronGeometry(0.05, 0), RU_FLORES[(k + (j >> 2)) % 5], -0.5 + j * 0.23 + i * 0.12, 0.76 + cenHash(j, i, k) * 0.1, (i - 0.5) * 0.2); }
  addOBB(x, z, 0.64, 0.26, yaw, 0.8, 'xardineira', y - 0.2);
}
function ruPapeleira(L, x, z, yaw) { const y = groundH(x, z), p = ruPon(L, x, y, z, yaw); p(new THREE.CylinderGeometry(0.03, 0.03, 1.05, 6), '#24272b', 0, 0.52, -0.17); p(new THREE.CylinderGeometry(0.19, 0.16, 0.5, 10), '#2f5a45', 0, 0.68); p(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 10), '#24272b', 0, 0.94); addCircCol(x, z, 0.22, 1, 'papeleira', y - 0.2); }
const RU_SILLAS = ['#8a2f2a', '#2f5a6a', '#c9a24a', '#e6e0d2', '#3f5a34'], RU_PARASOL = ['#efe6d2', '#8a2430', '#2f5a4a', '#d9a83a', '#e8e2d6'];
function ruSilla(L, x, y, z, yaw, cor, sombra) {      // yaw: cara a onde mira quen senta
  const p = ruPon(L, x, y, z, yaw), f = '#4a4d52'; p(boxGeo(0.42, 0.035, 0.42), cor, 0, 0.45); p(boxGeo(0.42, 0.26, 0.03), cor, 0, 0.75, -0.21, -0.12); for (const u of [-0.19, 0.19]) { p(boxGeo(0.03, 0.45, 0.03), f, u, 0.225, 0.18); p(boxGeo(0.03, 0.88, 0.03), f, u, 0.44, -0.2, -0.05); }
  G.asentos.push({ x, z, yaw, y, sit: true, rua: true, cuberto: sombra });
}
/* mesa coas súas cadeiras; `parasol`, coa sombriña. `anda`: ángulo da liña das cadeiras */
function ruMesa(L, x, z, anda, n, k, parasol) {
  const y = groundH(x, z), p = ruPon(L, x, y, z, anda), cor = RU_SILLAS[k % 5], cu = cenHash(x, z, 31); p(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 14), '#c9ccce', 0, 0.73); p(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 6), '#4a4d52', 0, 0.36); p(new THREE.CylinderGeometry(0.2, 0.22, 0.03, 10), '#4a4d52', 0, 0.02);
  if (cu < 0.7) { p(new THREE.CylinderGeometry(0.04, 0.03, 0.06, 8), '#f4f1ea', 0.14, 0.775, 0.05); p(new THREE.CylinderGeometry(0.07, 0.07, 0.01, 10), '#f4f1ea', 0.14, 0.75, 0.05); } if (cu > 0.4) p(new THREE.CylinderGeometry(0.03, 0.025, 0.13, 8), '#c8862a', -0.13, 0.81, -0.06); p(boxGeo(0.09, 0.09, 0.06), '#d8d4c8', 0, 0.79, 0.16);
  for (let i = 0; i < n; i++) { const a = n === 2 ? anda + Math.PI / 2 + i * Math.PI : anda + 0.4 + i / n * Math.PI * 2, r = 0.66; ruSilla(L, x + Math.sin(a) * r, y, z + Math.cos(a) * r, a + Math.PI, cor, !!parasol); }
  if (parasol) { const c = RU_PARASOL[(k * 3 + 1) % 5]; p(new THREE.CylinderGeometry(0.025, 0.025, 2.45, 6), '#e8e4da', 0, 1.22); p(new THREE.ConeGeometry(1.45, 0.42, 8), c, 0, 2.5); p(new THREE.CylinderGeometry(1.45, 1.45, 0.14, 8, 1, true), c, 0, 2.23); }
  if (n === 2) addOBB(x, z, 0.85, 0.3, anda, 1, 'mesa', y - 0.3); else addCircCol(x, z, 0.75, 1, 'mesa', y - 0.3);
}
function ruPizarra(L, A, x, z, yaw, k) { const y = groundH(x, z), p = ruPon(L, x, y, z, yaw); for (const s of [-1, 1]) { const g = ruUV(new THREE.PlaneGeometry(0.6, 0.9), RU_CELA['menu' + k % 4]); xform(g, 0, 0.46, s * 0.165, s > 0 ? 0 : Math.PI, 0); const q = g.attributes.position; for (let i = 0; i < 4; i++) q.setZ(i, q.getZ(i) - s * (q.getY(i) - 0.01) * 0.15); g.computeVertexNormals(); xform(g, x, y, z, yaw); A.add(g); p(boxGeo(0.62, 0.92, 0.02), '#5a3d26', 0, 0.46, s * 0.083, -s * 0.15); } addCircCol(x, z, 0.3, 0.95, 'lousa', y - 0.2); }
/* cartel de rúa con dúas caras: [festa, festa] */
function ruMupi(L, A, x, z, yaw, k) { const y = groundH(x, z), p = ruPon(L, x, y, z, yaw), f = '#3a3f44'; p(boxGeo(1.16, 1.72, 0.12), f, 0, 1.45); p(boxGeo(0.3, 0.6, 0.1), f, 0, 0.3); p(boxGeo(0.7, 0.04, 0.3), f, 0, 0.02); for (const s of [0, 1]) A.add(xform(ruUV(new THREE.PlaneGeometry(1.04, 1.58), RU_CELA['festa' + (k + s * 3) % 6]), x + Math.sin(yaw + s * Math.PI) * 0.066, y + 1.46, z + Math.cos(yaw + s * Math.PI) * 0.066, yaw + s * Math.PI)); addOBB(x, z, 0.6, 0.12, yaw, 2.4, 'cartel', y - 0.2); }
/* bandeirola: brazo de ferro e táboa con debuxo, perpendicular á parede */
function ruBandeirola(L, A, q, u, icona, V) {
  const f = u / q.L, x = q.a[0] + (q.c[0] - q.a[0]) * f, z = q.a[1] + (q.c[1] - q.a[1]) * f, y = q.y0 + 2.86 + V(q, x, z), yaw = Math.atan2(q.ox, q.oz), p = ruPon(L, x, y, z, yaw); p(boxGeo(0.03, 0.03, 0.78), '#1d1f22', 0, 0.36, 0.4); p(boxGeo(0.02, 0.02, 0.5), '#1d1f22', 0, 0.2, 0.2, 0.7); p(boxGeo(0.045, 0.56, 0.56), '#1d1f22', 0, 0.04, 0.46);
  for (const s of [-1, 1]) { const g = ruUV(new THREE.PlaneGeometry(0.52, 0.52), RU_CELA[icona]); xform(g, s * 0.026, 0.04, 0.46, s * Math.PI / 2); xform(g, x, y, z, yaw); A.add(g); }
}

/* ---------- reparto ---------- */
function* buildRueiro(B, scene) {
  const L = new Batch(MAT.vertexCol), at = rueiroAtlas(), A = new Batch(nightMat(std({ map: at, emissiveMap: at, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.6 }), 0, 0.42), { cast: false }), n = RUEIRO.n = { bancos: 0, xardineiras: 0, papeleiras: 0, mesas: 0, parasoles: 0, lousas: 0, bandeirolas: 0, carteis: 0, placas: 0 };
  ruCasas();
  const vedado = rueiroVedado(), V = (q, x, z) => typeof relW === 'function' ? relW(q.cx, q.cz) - relW(x, z) : 0; yield 'rueiro';
  // diante das tendas e dos bares
  let k = 0;
  for (const q of G.frontes) {
    if (!q.modo || q.L < 3) continue; if (++k % 40 === 0) yield 'tendas'; const mx = (q.a[0] + q.c[0]) / 2, mz = (q.a[1] + q.c[1]) / 2, h = i => cenHash(mx, mz, 400 + i); if (vedado(mx, mz)) continue;
    const ux = (q.c[0] - q.a[0]) / q.L, uz = (q.c[1] - q.a[1]) / q.L, bar = q.poi ? POI_BAR.has(q.poi.t) : q.modo === 'bar', I = q.poi && RU_TIPO[q.poi.t] || RU_MODO[q.modo];
    if (I && h(0) < (q.poi ? 0.85 : 0.42)) { ruBandeirola(L, A, q, h(1) < 0.5 ? 0.45 : q.L - 0.45, I[Math.floor(h(2) * I.length)], V); n.bandeirolas++; }
    if (!bar && q.modo !== 'comida') continue; const pt = (u, d) => [q.a[0] + ux * u + q.ox * d, q.a[1] + uz * u + q.oz * d], fondo = ruFondo(mx, mz, q.ox, q.oz), anda = Math.atan2(-uz, ux);
    if (Math.abs(terrainH(...pt(0.5, 1)) - terrainH(...pt(q.L - 0.5, 1))) > q.L * 0.07) continue;      // en costa, nin mesas nin lousas
    let mesas = 0; if (bar) {
      if (fondo > 5.2) { // hai praza: terraza con parasoles, deixando paso pegado á parede
        const m = Math.min(4, Math.max(1, Math.floor(q.L / 3.1))); for (let i = 0; i < m; i++) for (const d of fondo > 8.4 ? [3, 6] : [Math.min(3.2, fondo - 1.7)]) { const [x, z] = pt(q.L * (i + 0.5) / m, d); if (vedado(x, z) || !ruLibre(x, z, 1.05) || ruCarreiro(x, z) < 1.15) continue; const s = cenHash(x, z, 33) < 0.8; ruMesa(L, x, z, anda, 4, Math.floor(h(4) * 15), s); mesas++; n.mesas++; if (s) n.parasoles++; }
      } else if (fondo > 2.1) { // na beirarrúa: mesiñas de dous arrimadas á parede, a cada lado da porta
        const us = q.L > 6.5 ? [1.25, q.L - 1.25, q.L / 2 - 2.05 > 2.6 ? 3.2 : 0] : q.L > 3.6 ? [1.25] : []; for (const u of us) { if (!u) continue; const [x, z] = pt(u, 0.44); if (vedado(x, z) || !ruLibre(x, z, 0.36) || ruCarreiro(x, z) < 0.7) continue; ruMesa(L, x, z, anda, 2, Math.floor(h(4) * 15), false); mesas++; n.mesas++; }
      }
    }
    if (fondo > 1.9 && h(5) < (bar ? 0.75 : 0.3)) { const u = mesas ? q.L / 2 + 0.95 : h(6) < 0.5 ? 0.8 : q.L - 0.8, [x, z] = pt(u, Math.min(0.5, fondo - 1.6)); if (ruLibre(x, z, 0.3) && ruCarreiro(x, z) > 0.55) { ruPizarra(L, A, x, z, anda + Math.PI / 2 + (h(7) - 0.5) * 0.7, Math.floor(h(8) * 4)); n.lousas++; } }
  }
  // nas prazas, terrazas con parasoles preto dun bar ou dun café
  const bares = G.frontes.filter(q => q.modo && (q.poi ? POI_BAR.has(q.poi.t) : q.modo === 'bar')).map(q => [(q.a[0] + q.c[0]) / 2, (q.a[1] + q.c[1]) / 2]);
  for (const a of AREAS) {
    if (a.t !== 'plaza') continue; yield 'terrazas'; const q = polyBox(a.p), C = []; let postas = [];
    for (let x = q.x0 + 1.7; x < q.x1; x += 1.6) for (let z = q.z0 + 1.7; z < q.z1; z += 1.6) {
      if (vedado(x, z) || [[0, 0], [1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].some(o => !inPoly(x + o[0], z + o[1], a.p))) continue;
      const b = Math.min(...bares.map(o => Math.hypot(o[0] - x, o[1] - z))); if (b < 75) C.push([b, x, z]); }
    for (const [, x, z] of C.sort((p, q) => p[0] - q[0])) { if (postas.length > 5) break; if (postas.length && Math.hypot(postas[0][0] - x, postas[0][1] - z) > 13) continue; if (postas.some(o => Math.hypot(o[0] - x, o[1] - z) < 3.1) || !ruLibre(x, z, 1.35)) continue; const w = nearRoad(x, z, r => r.type === 'ped'); if (w.r && w.d < 2.4) continue; if (ruCarreiro(x, z) < 1.7 || FIRME.pasos.some(o => Math.hypot(o.x - x, o.z - z) < 6.5)) continue; let parede = false; for (let i = 0; i < 8; i++) { const X = x + Math.sin(i * 0.785) * 2.5, Z = z + Math.cos(i * 0.785) * 2.5; if ((RUEIRO.casas.get(X, Z) || []).some(b => inPoly(X, Z, b.p))) { parede = true; break; } } if (parede) continue; if (Math.abs(terrainH(x + 1.2, z) - terrainH(x - 1.2, z)) + Math.abs(terrainH(x, z + 1.2) - terrainH(x, z - 1.2)) > 0.22) continue; postas.push([x, z]); }
    if (postas.length < 2) continue; const k = Math.floor(cenHash(postas[0][0], postas[0][1], 77) * 15); for (const [x, z] of postas) { ruMesa(L, x, z, cenHash(x, z, 5) * 1.5, 4, k, true); n.mesas++; n.parasoles++; (RUEIRO.terrazas = RUEIRO.terrazas || []).push([x, z]); }
  }
  // na beira das beirarrúas anchas: bancos mirando ás casas, xardineiras, papeleiras e carteis
  for (const r of ROADS) {
    if (r.type !== 'car' || !r.urban || r.cls === 'service' || r.bridge || r.sen || r.glorieta || r.sw0 < 2.4 || r.len < 34 || /Caneiro|San Pedro/.test(r.name || '')) continue; yield 'beirarrúas';
    let j = Math.floor(cenHash(r.pts[0][0], r.pts[0][1], 50) * 4); for (let s = 13; s < r.len - 11; s += 9.5, j++) {
      const lado = cenHash(r.id, j, 51) < 0.5 ? -1 : 1, p = roadPoint(r, s), nx = -p.uz * lado, nz = p.ux * lado, x = p.x + nx * (r.hw + 0.43), z = p.z + nz * (r.hw + 0.43), yaw = Math.atan2(nx, nz);
      if (vedado(x, z) || !onSidewalk(x, z) || [-0.9, 0, 0.9].some(d => !ruLibre(x + p.ux * d, z + p.uz * d, 0.32) || inRoad(x + p.ux * d, z + p.uz * d, 0.08)) || FIRME.pasos.some(o => Math.hypot(o.x - x, o.z - z) < r.hw + 4)) continue;
      const q = j % 8; if (q === 0 || q === 4) { ruBanco(L, x, z, yaw, r.id); n.bancos++; } else if (q === 2 || q === 6) { ruXardineira(L, x, z, yaw, r.id + j); n.xardineiras++; } else if (q === 1) { ruPapeleira(L, x - nx * 0.08, z - nz * 0.08, yaw); n.papeleiras++; }
      else if (q === 7 && n.carteis < 40) { ruMupi(L, A, x, z, yaw + Math.PI / 2, n.carteis); n.carteis++; }
    }
  }
  rueiroPlacas(scene, V, n); yield 'placas';
  L.build(scene); yield 'lote do rueiro'; A.build(scene); G.frontes.length = 0; RUEIRO.casas = null;
}
/* nomes das rúas nas esquinas: a primeira parede que se atopa preto de cada extremo */
function rueiroPlacas(scene, V, n) {
  const g = new Grid(24), S = new Map(); for (const q of G.frontes) if (q.L > 1.4) g.insert(q, Math.min(q.a[0], q.c[0]) - 1, Math.min(q.a[1], q.c[1]) - 1, Math.max(q.a[0], q.c[0]) + 1, Math.max(q.a[1], q.c[1]) + 1);
  const P = [], nomes = new Map(), postas = []; for (const r of ROADS) {
    if (!r.name || !r.urban || r.bridge || r.type !== 'car' && r.type !== 'ped' || r.len < 24) continue;
    for (const end of [0, 1]) { if (juncAt(r, end).length < 2) continue; let feito = false;
      for (const lado of end ? [1, -1] : [-1, 1]) for (const s of [6, 9, 13]) { if (feito) break; const p = roadPoint(r, end ? r.len - s : s), nx = -p.uz * lado, nz = p.ux * lado; let bd = r.hw + 7, best = null;
        for (let d = 2; d < bd + 2; d += 6) for (const q of g.get(p.x + nx * d, p.z + nz * d) || []) { const ex = q.c[0] - q.a[0], ez = q.c[1] - q.a[1], den = nx * ez - nz * ex; if (Math.abs(den) < 0.75 * q.L) continue; const t = ((q.a[0] - p.x) * ez - (q.a[1] - p.z) * ex) / den, u = ((q.a[0] - p.x) * nz - (q.a[1] - p.z) * nx) / den; if (t > 0 && t < bd && u * q.L > 0.5 && (1 - u) * q.L > 0.5) { bd = t; best = [q, u]; } }
        if (!best) continue; const [q, u] = best, x = q.a[0] + (q.c[0] - q.a[0]) * u, z = q.a[1] + (q.c[1] - q.a[1]) * u; if (postas.some(o => o[2] === r.name && Math.hypot(o[0] - x, o[1] - z) < 40)) { feito = true; break; }
        if (!nomes.has(r.name)) nomes.set(r.name, nomes.size); postas.push([x, z, r.name]); P.push([q, x, z, r.name]); feito = true; } }
  }
  if (!P.length) return; const W = 1024, cw = 256, ch = 64, col = W / cw, H = 1 << Math.ceil(Math.log2(Math.ceil(nomes.size / col) * ch)), c = cnv(W, H), x = c.getContext('2d');
  for (const [t, i] of nomes) { const X = i % col * cw, Y = Math.floor(i / col) * ch; x.fillStyle = '#f4f1e8'; x.fillRect(X, Y, cw, ch); x.fillStyle = '#1f3f73'; x.fillRect(X + 3, Y + 3, cw - 6, ch - 6); x.fillStyle = '#f4f1e8'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const m = /^(\S+(?: (?:do|da|dos|das|de))?) (.+)$/.exec(t) || [0, '', t]; let f = 32; const fonte = () => x.font = `700 ${f}px "Barlow Condensed", "Arial Narrow", sans-serif`; fonte(); while (x.measureText(m[2]).width > cw - 22 && f > 17) { f--; fonte(); } x.fillText(m[2], X + cw / 2, Y + 42, cw - 16); x.font = '600 17px "Barlow Condensed", "Arial Narrow", sans-serif'; x.fillText(m[1], X + cw / 2, Y + 16, cw - 16); }
  const tex = toTex(c, false), b = new Batch(std({ map: tex, roughness: 0.45 }), { cast: false });
  for (const [q, X, Z, t] of P) { const i = nomes.get(t); b.add(xform(ruUV(new THREE.PlaneGeometry(1.0, 0.27), [i % col * cw, Math.floor(i / col) * ch, cw, ch], W, H), X + q.ox * 0.1, q.y0 + 2.62 + V(q, X, Z), Z + q.oz * 0.1, Math.atan2(q.ox, q.oz))); }
  b.build(scene); n.placas = P.length; RUEIRO.nomes = nomes.size;
}
