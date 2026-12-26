'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Igrexa do Sagrado Corazón, na Rúa da Coruña
   Dous corpos lisos de cantería, fornela fonda baixo un beirado en punta, imaxe de pedra,
   pórtico con reixas azuladas, nave caleada con luces altas, naves baixas e adro con cadea.
   Planta segundo OpenStreetMap; alzados, recreación propia a partir da foto de Oscar.
   Marco LM.sagrado: fachada en z = 0 mirando á rúa (z maiores); x corre de leste a oeste.
   ========================================================== */
const SAGRADO = {
  igrexa: OSM.bldgs.find(b => b.n === 'Igrexa do Sagrado Corazón de Xesús'),
  w: 6.5, v: 2.2, h: 11.2, hv: 11.75, hc: 13.3, fondo: 3.8, nave: 9.1,   // media anchura, medio van da fornela, alturas do beirado
  adro: [[-7.4, -0.1], [-7.4, 6.6], [10.7, 7.9], [10.9, -4], [6.8, -4], [6.6, -0.1]],
};
if (SAGRADO.igrexa) SAGRADO.igrexa.modelo = 1;

/* placas de granito gris torrado, a fiadas, cada unha do seu ton (4,2 × 4,2 m) */
function sagradoPedra() {
  const S = 512, c = cnv(S, S), x = c.getContext('2d'), n = 7, f = S / n; x.fillStyle = '#9d907c'; x.fillRect(0, 0, S, S);
  for (let r = 0; r < n; r++) { const d = RI(0, S), cs = []; for (let u = 0; u < S - 40;) { const w = RI(62, 128); cs.push([u, Math.min(w, S - u)]); u += w; } if (cs.length) { const q = cs[cs.length - 1]; q[1] = S - q[0]; }
    for (const [u, w] of cs) { const v = RR(-10, 10), t = RR(-3, 5); x.fillStyle = `rgb(${166 + v + t | 0},${157 + v | 0},${143 + v - t | 0})`; for (const o of [0, -S]) { x.fillRect(u + d + o, r * f, w, f); } x.fillStyle = 'rgba(70,58,42,.42)'; for (const o of [0, -S]) x.fillRect(u + d + o, r * f, 1.6, f); }
    x.fillStyle = 'rgba(70,58,42,.42)'; x.fillRect(0, r * f, S, 1.6); x.fillStyle = 'rgba(255,248,232,.16)'; x.fillRect(0, r * f + 2, S, 1.2); }
  for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '255,248,235' : '44,34,22'},${0.03 + R() * 0.08})`; x.fillRect(R() * S, R() * S, RR(1, 3), RR(1, 3)); }
  return toTex(c);
}
/* cal crema vella con regueiros */
function sagradoCal() {
  const S = 512, c = cnv(S, S), x = c.getContext('2d'); x.fillStyle = '#c3bba6'; x.fillRect(0, 0, S, S);
  for (let r = 0; r < 12; r++) { x.fillStyle = 'rgba(90,80,60,.13)'; x.fillRect(0, r * S / 12, S, 1.4); }
  for (let i = 0; i < 60; i++) { const a = R() * S, b = R() * S, l = RR(40, 200), g = x.createLinearGradient(0, b, 0, b + l); g.addColorStop(0, `rgba(80,72,54,${RR(0.04, 0.14)})`); g.addColorStop(1, 'rgba(80,72,54,0)'); x.fillStyle = g; for (const o of [0, -S]) x.fillRect(a, b + o, RR(3, 18), l); }
  for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '255,250,236' : '60,50,34'},${R() * 0.08})`; x.fillRect(R() * S, R() * S, 2, 2); }
  return toTex(c);
}
/* reixas do pórtico: barrotes gris azulado, marcos e dous taboleiros de anuncios sen texto lexible */
function sagradoReixa(w, h) {
  const k = 90, c = cnv(w * k, h * k), x = c.getContext('2d'), R_ = (a, b, u, v, col) => { x.fillStyle = col; x.fillRect(a * k, (h - b - v) * k, u * k, v * k); };
  R_(0, 0, w, h, '#12161a'); for (let u = 0.05; u < w; u += 0.115) { R_(u, 0, 0.06, h, '#66798a'); R_(u, 0, 0.018, h, '#90a2b0'); }
  for (const u of [0, w * 0.33 - 0.05, w * 0.665 - 0.05, w - 0.1]) R_(u, 0, 0.1, h, '#6f8291'); for (const y of [0, 0.95, 2.62, h - 0.12]) { R_(0, y, w, 0.12, '#6f8291'); R_(0, y, w, 0.025, '#28313a'); }
  for (const a of [w * 0.4, w * 0.71]) { R_(a, 1.3, 0.82, 0.85, '#5a4a3a'); R_(a + 0.05, 1.35, 0.72, 0.75, '#b9b8ae'); [[0.1, 1.72, 0.24, 0.32, '#e6e3d6'], [0.42, 1.68, 0.26, 0.36, '#c9d3d6'], [0.1, 1.4, 0.3, 0.25, '#ddcfae'], [0.46, 1.4, 0.22, 0.22, '#e8e6de']].forEach(([u, y, p, q, col]) => { R_(a + u, y, p, q, col); for (let j = 1; j < 5; j++) R_(a + u + 0.03, y + q * j / 5.5, p - 0.07, 0.012, 'rgba(60,60,60,.45)'); }); }
  return std({ map: toTex(c, false), roughness: 0.55, metalness: 0.15 });
}

function buildSagrado(B, scene) {
  if (!SAGRADO.igrexa) return; const vila = _rng; _rng = mulberry32(4611);
  const M = LM.sagrado = frameAt(0, 0, 479.6, -473.65, Math.atan2(-0.484, -0.875)), of = k => ({ polygonOffset: true, polygonOffsetFactor: k, polygonOffsetUnits: k });
  const pe = new Batch(std({ map: sagradoPedra(), color: new THREE.Color(1.55, 1.48, 1.4), roughness: 0.93 })), cal = new Batch(std({ map: sagradoCal(), color: new THREE.Color(1.25, 1.25, 1.22), roughness: 0.95 })), laxa = new Batch(std({ ...texLaxas(9, [2, -6, -18], 0.12), color: 0xd2ccbe, roughness: 0.95, ...of(-4) }), { cast: false });
  G.namedZones.push({ n: SAGRADO.igrexa.n, p: SAGRADO.igrexa.p }); G.namedZones.push({ n: SAGRADO.igrexa.n, p: SAGRADO.adro.map(q => M.pt(...q)) });
  (G.semArbores = G.semArbores || []).push([[-12, -36], [-12, 7], [12, 9], [14, -36]].map(q => M.pt(...q)));
  rixido(Object.assign({}, B, { pe, cal }), scene, M, 0, -8, (L, g) => sagradoCorpo(L, g));
  chanCosta(M, SAGRADO.adro, laxa, 0.13, 3, 3, true);
  chanCosta(M, [[6.8, -4], [10.9, -4], [11.4, -23], [10.3, -23]], laxa, 0.05, 3, 3, true);
  { const pv = G._frame; G._frame = { ox: M.ox, oz: M.oz, rot: M.rot }; addSWRect(-7.4, 0, 10.7, 7.2, 0.13); addSWRect(-7.6, 0, 7, 1.35, 0.2); addSWRect(-7.3, -2.8, 6.8, 0.85, 0.38); G._frame = pv; }
  // piares e cadea do adro: a beira segue a da beirarrúa; queda un paso libre diante da porta
  const T = (x, z) => { const [a, b] = M.pt(x, z); return terrainH(a, b); }, pon = (b, g, x, z, col) => { const [a, c] = M.pt(x, z); g.rotateY(M.rot); g.translate(a, T(x, z), c); relRigid(g, a, c); b.add(col ? colorize(g, col) : g); };
  const beira = x => 6.45 + (x + 7.4) * 0.072, P = [-7.1, -3.7, -1.5, 1.7, 5.2, 8.7];
  P.forEach((x, i) => { const z = beira(x), [a, c] = M.pt(x, z); let g = boxGeo(0.36, 1.05, 0.36, [4.2, 4.2]); g.translate(0, 0.5, 0); pon(pe, g, x, z); g = boxGeo(0.42, 0.09, 0.42, [4.2, 4.2]); g.translate(0, 1.05, 0); pon(pe, g, x, z); addOBB(a, c, 0.18, 0.18, M.rot, 1.1, 'piar', T(x, z) - 0.5);
    if (i === P.length - 1 || i === 2) return; const x1 = P[i + 1], n = Math.round((x1 - x) / 0.105), eslavon = MOBIL_LEVE() ? [3, 5] : [4, 8];
    for (let k = 0; k <= n; k++) { const f = k / n, u = lerp(x + 0.18, x1 - 0.18, f), cae = 0.34 * 4 * f * (1 - f), q = new THREE.TorusGeometry(0.052, 0.014, ...eslavon); q.scale(1.35, 1, 1); if (k % 2) q.rotateX(Math.PI / 2); q.rotateZ(Math.atan(-0.34 * 4 * (1 - 2 * f) / (x1 - x))); q.translate(0, 0.9 - cae, 0); pon(B.vcol, q, u, beira(u), '#3b2f28'); }
    const m = (x + x1) / 2, [e, f] = M.pt(m, beira(m)); addOBB(e, f, (x1 - x) / 2, 0.05, M.rot - 0.072, 0.75, 'cadea', T(m, beira(m)) - 0.5); });
  // bordo de granito do adro
  for (let x = -7.4; x < 10.6; x += 1.5) { const m = x + 0.75, g = boxGeo(1.52, 0.3, 0.3, [4.2, 4.2]); g.rotateY(-0.072); g.translate(0, 0.02, 0); pon(pe, g, m, beira(m) + 0.12); }
  // plátano podado
  { const x = 8.9, z = 3.6, [a, c] = M.pt(x, z), tr = (r0, r1, l, px, py, pz, rx, rz, col) => { const g = new THREE.CylinderGeometry(r0, r1, l, 8); g.translate(0, l / 2, 0); g.rotateX(rx); g.rotateZ(rz); g.translate(px, py, pz); pon(B.vcol, g, x, z, col); }, bola = (r, px, py, pz) => { const g = new THREE.IcosahedronGeometry(r, 1); g.translate(px, py, pz); pon(B.vcol, g, x, z, '#6d6250'); };
    tr(0.2, 0.3, 3.1, 0, 0, 0, 0, 0.04, '#8b806a'); for (let k = 0; k < 6; k++) { const an = k * 1.05 + 0.3, l = 1.5 + (k % 3) * 0.35, rx = Math.cos(an) * 0.95, rz = Math.sin(an) * 0.95; tr(0.09, 0.15, l, -0.12, 2.95, 0, rx, rz, '#7d725d'); const e = new THREE.Vector3(0, l, 0).applyEuler(new THREE.Euler(rx, 0, 0)).applyAxisAngle(new THREE.Vector3(0, 0, 1), rz); bola(0.19, e.x - 0.12, e.y + 2.95, e.z); for (let j = 0; j < 3; j++) tr(0.012, 0.03, 0.8 + j * 0.2, e.x - 0.12, e.y + 3, e.z, (j - 1) * 0.45, (j % 2 ? 0.35 : -0.3), '#6a5d4a'); }
    addCircCol0(a, c, 0.3, 4, 'platano', T(x, z) - 1); }
  for (const b of [pe, cal, laxa]) b.build(scene); _rng = vila;
}
const MOBIL_LEVE = () => typeof appMode === 'function' && appMode();

function sagradoCorpo(B, scene) {
  const { w, v, h, hv, hc, fondo, nave } = SAGRADO, U = 4.2, PEDRA = '#5f594e';
  const pon = (b, sx, sy, sz, x, y, z, col, rz = 0, rx = 0) => { const g = boxGeo(sx, sy, sz, [U, U]); xform(g, x, y, z, 0, rx, rz); B[b].add(col ? colorize(g, col) : g); };
  const peza = (P, d, z, b = 'pe', col) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(P.map(q => new THREE.Vector2(...q))), { depth: d, bevelEnabled: false }), t = g.attributes.uv; for (let i = 0; i < t.count; i++) t.setXY(i, t.getX(i) / U, t.getY(i) / U); g.translate(0, 0, z); B[b].add(col ? colorize(g, col) : g); return g; };
  // corpos laterais, fondo da fornela e lintel do pórtico
  for (const s of [-1, 1]) { const P = [[s * w, -1.5], [s * v, -1.5], [s * v, hv], [s * w, h]]; peza(s < 0 ? P : P.reverse(), fondo, -fondo); }
  peza([[-v, 4.35], [v, 4.35], [v, hv], [0, hc], [-v, hv]], fondo - 2.2, -fondo); pon('pe', 2 * v, 4.4, 0.9, 0, 2.2, -fondo + 0.45); pon('pe', 2 * v, 0.5, 2.9, 0, 4.15, -1.5); pon('pe', 2 * v, 2, fondo, 0, -0.62, -fondo / 2);
  pon('vcol', 2 * v, 0.02, 2.75, 0, 3.89, -1.45, '#8a8071'); pon('vcol', 1.1, 0.06, 0.16, 0, 3.86, -1.2, '#dcdad0');
  // beirado de formigón: dúas follas case horizontais e a punta do centro
  { const g = 0.3, P = [[-w - 0.12, h], [-v, hv], [0, hc], [v, hv], [w + 0.12, h]], a = P.concat([...P].reverse().map(([x, y]) => [x, y + g])); peza(a, fondo + 0.3, -fondo - 0.05, 'vcol', '#a09885'); peza(a.map(([x, y]) => [x * 1.005, y + (y > hc + 0.1 || P.every(q => q[1] !== y) ? 0.06 : 0.2)]), 0.1, 0.2, 'vcol', '#8a8474'); }
  // faixa a media altura e xuntas verticais que enmarcan os panos
  for (const s of [-1, 1]) { const m = s * (w + v) / 2, l = w - v; pon('vcol', l - 0.5, 0.045, 0.02, m, 4.3, 0.005, PEDRA); pon('pe', l, 0.12, 0.05, m, 4.42, 0.01); for (const x of [v + 0.25, w - 0.25]) pon('vcol', 0.022, h - 0.1, 0.014, s * x, h / 2, 0.003, '#6f6656'); pon('vcol', 0.02, 0.045, fondo, s * (w + 0.003), 4.3, -fondo / 2, PEDRA); }
  // chanzos escuros a todo o longo
  pon('vcol', 14.6, 0.5, 1.4, -0.3, -0.05, 0.65, '#7b766a'); pon('vcol', 14.1, 0.7, 0.95, -0.25, 0.03, 0.4, '#878173');
  // reixas e fiestra estreita do costado
  { const W = 2 * v, H = 3.5, m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), sagradoReixa(W, H)); m.position.set(0, 0.38 + H / 2, -2.72); m.receiveShadow = true; scene.add(m); for (const x of [-0.75, 0.73]) pon('vcol', 0.1, H, 0.1, x, 0.38 + H / 2, -2.68, '#4a5863'); }
  pon('vcol', 0.03, 1.5, 0.55, w + 0.005, 1.95, -2.4, '#1d2226'); pon('pe', 0.14, 0.1, 0.75, w + 0.04, 1.15, -2.4); pon('pe', 0.1, 0.1, 0.75, w + 0.03, 2.75, -2.4);
  // cruz e torreta escura
  pon('pe', 0.2, 1.25, 0.2, 0, hc + 0.85, -0.25); pon('pe', 0.78, 0.2, 0.2, 0, hc + 1.05, -0.25); for (const [x, y] of [[0, 1.5], [-0.4, 1.05], [0.4, 1.05]]) pon('pe', x ? 0.1 : 0.28, x ? 0.28 : 0.1, 0.24, x, hc + y, -0.25); pon('pe', 0.42, 0.25, 0.42, 0, hc + 0.3, -0.25);
  pon('pe', 1.2, 1.3, 1.2, w - 0.75, h + 0.75, -2.3); pon('vcol', 1.05, 0.3, 1.25, w - 0.75, h + 1.2, -2.3, '#1c1d1e'); { const c = new THREE.ConeGeometry(1.15, 0.55, 4); xform(c, w - 0.75, h + 1.7, -2.3, Math.PI / 4); B.vcol.add(colorize(c, '#34312d')); }
  sagradoImaxe(B, pon, peza);
  // nave caleada con tellado a dúas augas, luces altas e baixantes
  const z0 = -fondo, z1 = -34, l = z0 - z1, zm = (z0 + z1) / 2, wn = 6.3, H = nave, cume = 11.1;
  pon('cal', 2 * wn, H + 1.5, l, 0, (H - 1.5) / 2, zm); { const g = peza([[-wn, H], [wn, H], [0, cume - 0.15]], 0.3, z1, 'cal'); g; }
  const faldon = (a, b, lz, zc, k = 'tile') => { const L2 = Math.hypot(b[0] - a[0], b[1] - a[1]), g = boxGeo(L2, 0.12, lz, [4, 4]); const uv = g.attributes.uv; for (let i = 8; i < 16; i++) { const t = uv.getX(i); uv.setXY(i, uv.getY(i), t); } xform(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, zc, 0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])); B[k].add(g); };
  faldon([-wn - 0.45, H - 0.08], [0, cume], l + 0.2, zm); faldon([0, cume], [wn + 0.45, H - 0.08], l + 0.2, zm); pon('vcol', 0.3, 0.12, l + 0.2, 0, cume + 0.06, zm, '#8a4a36');
  const gris = '#555a5c'; for (const s of [-1, 1]) { pon('vcol', 0.14, 0.12, l, s * (wn + 0.5), H - 0.14, zm, gris); pon('vcol', 0.12, 0.3, l, s * (wn + 0.05), H - 0.25, zm, '#8d8573');
    for (let z = z0 - 2.4; z > z1 + 2.5; z -= 5.2) { if (s > 0 && z < -24) break; for (let k = 0; k < 4; k++) { pon('vcol', 0.04, 1.35, 0.42, s * (wn + 0.02), 7.35, z - k * 0.68, '#262d32'); pon('cal', 0.14, 1.5, 0.12, s * (wn + 0.05), 7.35, z - k * 0.68 - 0.34); } pon('pe', 0.18, 0.1, 2.9, s * (wn + 0.06), 6.6, z - 1.02); pon('vcol', 0.09, 2.6, 0.09, s * (wn + 0.08), 7.75, z + 0.75, gris); } }
  // naves baixas: unha cega a cada lado, con tella a unha auga; ao fondo, a casa parroquial
  const baixa = (s, x1, a, b) => { const q = Math.abs(x1) - wn, c = s * (wn + q / 2), L = a - b, m = (a + b) / 2; pon('cal', q, 6.4, L, c, 1.7, m); pon('pe', q + 0.06, 0.9, L + 0.06, c, -0.05, m); { const P = [[s * wn, 4.9], [x1, 4.9], [s * wn, 6]]; for (const z of [a - 0.2, b]) peza(s > 0 ? P : [P[1], P[0], P[2]], 0.2, z, 'cal'); }
    s > 0 ? faldon([wn, 6.12], [x1 + 0.4, 4.82], L + 0.3, m) : faldon([x1 - 0.4, 4.82], [-wn, 6.12], L + 0.3, m); pon('vcol', 0.13, 0.12, L, x1 + s * 0.42, 4.78, m, gris); pon('vcol', 0.09, 4.8, 0.09, x1 + s * 0.06, 2.4, a - 0.3, gris);
    for (let z = a - 2.4; z > b + 1.5; z -= 4.6) { pon('pe', 0.12, 1.75, 1.35, x1 + s * 0.01, 2.75, z); pon('vcol', 0.12, 1.45, 1.05, x1 + s * 0.03, 2.75, z, '#2a3238'); for (let k = -2; k <= 2; k++) pon('vcol', 0.03, 1.45, 0.03, x1 + s * 0.1, 2.75, z + k * 0.21, '#4a4e50'); } };
  baixa(1, 10.1, -4.2, -22.6); baixa(-1, -10.4, -4.1, z1);
  { const x0 = wn, x1 = 12.8, a = -22.6, b = -33.9, c = (x0 + x1) / 2, m = (a + b) / 2, y = 6.2; pon('cal', x1 - x0, y + 1.5, a - b, c, (y - 1.5) / 2, m); const r = hipRoof(x1 - x0, a - b, 1.7, 4, 0.4); xform(r, c, y, m); B.tile.add(r); for (const yy of [1.7, 4.5]) for (let z = a - 1.6; z > b + 1; z -= 2.6) { pon('pe', 0.1, 1.5, 1.2, x1, yy, z); pon('vcol', 0.1, 1.25, 0.95, x1 + 0.03, yy, z, '#2d363c'); pon('vcol', 0.11, 1.25, 0.06, x1 + 0.05, yy, z, '#d5d2c6'); } for (const yy of [1.4, 4.5]) { pon('pe', 1.2, yy < 2 ? 2.4 : 1.4, 0.1, 11.6, yy, a + 0.02); pon('vcol', 0.95, yy < 2 ? 2.3 : 1.15, 0.1, 11.6, yy, a + 0.05, yy < 2 ? '#3f2c20' : '#2d363c'); } }
  // colisións: corpos macizos e o pórtico aberto, onde se pode entrar ata a reixa
  for (const s of [-1, 1]) addBoxCol(Math.min(s * v, s * w), -fondo, Math.max(s * v, s * w), 0, h + 4, 'igrexa', -5); addBoxCol(-v, -fondo, v, -2.7, h + 4, 'igrexa', -5);
  addBoxCol(-wn, z1, wn, z0, H + 5, 'igrexa', -5); addBoxCol(wn, -22.6, 10.1, -4.2, 4.9 + 5, 'igrexa', -5); addBoxCol(-10.4, z1, -wn, -4.1, 4.9 + 5, 'igrexa', -5); addBoxCol(wn, -33.9, 12.8, -22.6, 6.2 + 5, 'igrexa', -5);
}
/* imaxe de pedra: figura con manto, sen rostro definido, sobre ménsula */
function sagradoImaxe(B, pon, peza) {
  const z = -1.15, C = '#c4bba9', y = 6.35, add = (g, c = C) => B.vcol.add(colorize(g, c));
  pon('pe', 1.35, 1.75, 0.9, 0, 5.15, -1.75); pon('pe', 2.0, 0.14, 1.0, 0, 4.47, -1.65); pon('pe', 2.0, 0.34, 1.75, 0, 6.15, -1.35); pon('vcol', 2.1, 0.07, 1.85, 0, 6.33, -1.33, '#7a7263');
  // túnica con pregas: torno de perfil suave, ondulado arredor
  const pre = (perfil, n, k, amp, sz) => { const g = new THREE.LatheGeometry(perfil.map(q => new THREE.Vector2(...q)), n), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), h = p.getY(i), f = 1 + amp * Math.sin(a * k + h * 0.8) * clamp(1.6 - h * 0.55, 0.15, 1); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f * sz); } g.computeVertexNormals(); return g; };
  let g = pre([[0.5, 0], [0.47, 0.25], [0.42, 0.9], [0.4, 1.5], [0.43, 1.95], [0.44, 2.25], [0.36, 2.5], [0.16, 2.64], [0.13, 2.78]], 30, 9, 0.09, 0.78); g.translate(0, y, z); add(g);
  // manto: media capa aberta por diante, que cae do ombreiro
  g = pre([[0.6, 0.12], [0.57, 0.7], [0.52, 1.4], [0.53, 1.95], [0.5, 2.3], [0.38, 2.56], [0.17, 2.7]], 30, 7, 0.07, 0.82); { const ix = g.index.array, p = g.attributes.position, o = []; for (let i = 0; i < ix.length; i += 3) { const a = (ix[i] + ix[i + 1] + ix[i + 2]), mx = (p.getX(ix[i]) + p.getX(ix[i + 1]) + p.getX(ix[i + 2])) / 3, mz = (p.getZ(ix[i]) + p.getZ(ix[i + 1]) + p.getZ(ix[i + 2])) / 3; if (!(mz > 0.12 && Math.abs(mx - 0.06) < 0.2)) o.push(ix[i], ix[i + 1], ix[i + 2]); } g.setIndex(o); } g.translate(0, y, z); add(g, '#b5ac9a');
  // cabeza, melena e barba nunha soa masa, sen faccións
  g = new THREE.SphereGeometry(0.2, 14, 12); g.scale(0.86, 1.18, 0.95); g.translate(0, y + 2.98, z + 0.03); add(g); g = new THREE.SphereGeometry(0.25, 14, 10, 0, 6.2832, 0, 2.2); g.scale(0.95, 1.25, 0.9); g.translate(0, y + 2.97, z - 0.06); add(g, '#aea593'); g = new THREE.ConeGeometry(0.12, 0.26, 8); g.rotateX(Math.PI); g.translate(0, y + 2.72, z + 0.12); add(g, '#b5ac9a');
  // brazos dobrados cara ao peito
  const brazo = (a, b, r0, r1) => { const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), q = new THREE.CylinderGeometry(r1, r0, D.length(), 9); q.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.clone().normalize()))); q.translate(A.x + D.x / 2, y + A.y + D.y / 2, z + A.z + D.z / 2); add(q); };
  for (const s of [-1, 1]) { brazo([s * 0.42, 2.35, 0.02], [s * 0.5, 1.72, 0.2], 0.13, 0.15); brazo([s * 0.5, 1.72, 0.2], [s * 0.13, s > 0 ? 2.1 : 1.95, 0.44], 0.15, 0.09); const m = new THREE.SphereGeometry(0.085, 8, 7); m.scale(1.1, 1.3, 0.7); m.translate(s * 0.1, y + (s > 0 ? 2.15 : 2), z + 0.46); add(m); }
}
