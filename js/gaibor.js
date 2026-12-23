'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Casa dos Gaibor, na casa que se ve á esquerda nada máis cruzar a Porta da Alcazaba
   Dúas casas do Catastro cunha soa fachada: arco grande, tres portas con ménsulas e balcón corrido.
   Ao lado, a casa baixa de pedra con beiril de madeira. Recreación propia a partir da foto de Oscar.
   Marco LM.gaibor: fachada en z = 0 mirando á rúa; x sobe pola costa.
   ========================================================== */
const GAIBOR = {
  L: 13.8, L2: 14.1, D: 13.6, H: 7.9, H2: 6.5,
  casas: OSM.bldgs.filter(b => b.cat && [[85, 114], [88, 121], [91, 126], [95, 131]].some(([x, z]) => inPoly(x, z, b.p))),
};
for (const b of GAIBOR.casas) b.modelo = 1;

function buildGaibor(B, scene) {
  if (GAIBOR.casas.length !== 4) return; const vila = _rng; _rng = mulberry32(1492);
  const F = LM.gaibor = frameAt(0, 0, 76.7, 115.4, Math.atan2(-0.8495, 0.5276)), { L, L2, D, H, H2 } = GAIBOR, a0 = [76.7, 115.4], v0 = vH(...a0);
  const sobe = u => vH(...F.pt(u, 0.5)) - v0;   // canto vai subindo a rúa ao longo da fachada
  G.namedZones.push({ n: 'Casa dos Gaibor', p: [[-1, 5], [L + 0.3, 5], [L + 0.3, -D], [-1, -D]].map(q => F.pt(...q)) });
  const pe = new Batch(std({ map: toTex(centroPinceis().pedra), color: new THREE.Color(0.6, 0.5, 0.36), roughness: 0.95 })), B2 = Object.assign({}, B, { pe });
  const castano = '#3f261b', T0 = terrainH(...a0), y0 = T0;
  rixido(B2, scene, F, 0, 0, (LB, grp) => {
    const pon = (b, sx, sy, sz, x, y, z, cor, rx = 0) => { const g = boxGeo(sx, sy, sz, [4, 4]); xform(g, x, y0 + y, z, 0, rx); LB[b].add(cor ? colorize(g, cor) : g); }, lado = std({ color: 0xa58b5c, roughness: 0.95 }), pedraLado = std({ map: TEX.stone, normalMap: TEX.stoneN, color: 0xc9ad84, roughness: 0.95 });
    const Pt = [[5.75, 1.3], [8.75, 1.4], [11.85, 1.05]], corr = 4.45, fies = [1.6, 5.2, 8.6, 11.9];
    const front = elevMat(alzadoIluminado(L, H, 48, (x, P, ex) => gaiborFronte(x, P, ex, { L, H, corr, Pt, fies, sobe }), [2, 7, 12]), 0.75);
    elevBox(grp, L, H, D, { pz: front, px: lado, nx: lado, nz: lado }, L / 2, y0, -D / 2, 0, lado); pon('pe', L - 0.06, 5, D - 0.06, L / 2, -2.5, -D / 2);
    // balcón corrido: lousa de pedra e varanda de ferro torneado
    pon('pe', L - 0.5, 0.2, 1, L / 2 + 0.1, corr - 0.1, 0.5); pon('pe', L - 0.7, 0.14, 0.7, L / 2 + 0.1, corr - 0.27, 0.35);
    const x0 = 0.45, x1 = L - 0.25, ferro = '#2b2622', barra = (sx, sy, sz, x, y, z) => pon('vcol', sx, sy, sz, x, y, z, ferro);
    for (const y of [0.1, 1.02]) { barra(x1 - x0, 0.045, 0.05, (x0 + x1) / 2, corr + y, 0.93); for (const u of [x0, x1]) barra(0.045, 0.045, 0.93, u, corr + y, 0.47); }
    const vara = (x, z, k) => { const g = new THREE.CylinderGeometry(0.012, 0.012, 0.92, 4); xform(g, x, y0 + corr + 0.56, z); LB.vcol.add(colorize(g, ferro)); for (const h of k % 7 ? [0.4, 0.72] : [0.3, 0.56, 0.82]) { const b = new THREE.OctahedronGeometry(k % 7 ? 0.028 : 0.042, 0); xform(b, x, y0 + corr + h, z, 0, 0, 0, 1, 1.7, 1); LB.vcol.add(colorize(b, ferro)); } };
    const n = Math.round((x1 - x0) / 0.14); for (let k = 0; k <= n; k++) vara(lerp(x0, x1, k / n), 0.93, k); for (const u of [x0, x1]) for (let k = 1; k < 7; k++) vara(u, k * 0.135, k);
    for (const u of [0.22, L - 0.2]) { const g = new THREE.CylinderGeometry(0.055, 0.055, H + 0.3, 8); xform(g, u, y0 + H / 2, 0.1); LB.vcol.add(colorize(g, '#2f2b2a')); }
    // contras abertas
    for (const [k, u] of fies.entries()) for (const s of [-1, 1]) { const ab = k === 1, g = boxGeo(0.52, 2.35, 0.05); g.translate(s * 0.26, 0, 0); xform(g, u + s * 0.5, y0 + corr + 1.28, 0.05, ab ? -s * 1.1 : -s * 0.18); LB.vcol.add(colorize(g, castano)); }
    // ménsulas curvas nas esquinas das portas
    for (const [u, w] of Pt) for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(0.2, 0.2, 0.16, 10, 1, false, 0, Math.PI); g.rotateX(Math.PI / 2); g.rotateZ(s > 0 ? Math.PI : 0); xform(g, u + s * (w / 2 + 0.02), y0 + Math.min(corr - 0.75, sobe(u) + 2.45) - 0.18, 0.06); LB.pe.add(g); }
    // cornixa moldurada, canlón e tellado
    pon('pe', L + 0.2, 0.2, 0.34, L / 2, H - 0.32, 0.15); pon('pe', L + 0.3, 0.16, 0.5, L / 2, H - 0.12, 0.22); pon('vcol', L + 0.4, 0.09, 0.12, L / 2, H + 0.02, 0.58, '#3a322c');
    { const r = hipRoof(L, D, 2.5, 4, 0.55); xform(r, L / 2, y0 + H + 0.02, -D / 2); LB.tile.add(r); }
    { const g = boxGeo(1.1, 2.4, 0.9, [4, 4]); xform(g, 5.5, y0 + H + 1.9, -4); LB.pe.add(g); }
    addBoxCol(0, -D, L, 0, H + 4, 'edificio', y0 - 5);
    // casa baixa: cachotería, beiril de madeira con canzorros e baixante de cobre
    const h0 = sobe(L + 0.4), y2 = y0 + h0, X = L + L2 / 2, sobe2 = u => sobe(L + u) - h0, f2 = [1.1, 4, 6.9, 9.7, 12.5], cobre = '#a4562e';
    elevBox(grp, L2, H2, D, { pz: elevMat(alzadoIluminado(L2, H2, 40, (x, P, ex) => gaiborVecina(x, P, ex, { L: L2, H: H2, fies: f2, sobe: sobe2 }), [3, 10]), 0.7), px: pedraLado, nx: pedraLado, nz: pedraLado }, X, y2, -D / 2, 0, pedraLado); pon('pe', L2 - 0.06, 5, D - 0.06, X, h0 - 2.5, -D / 2);
    pon('vcol', L2 + 0.2, 0.07, 1.0, X, h0 + H2 + 0.06, 0.42, '#6b4630'); for (let u = 0.15; u < L2; u += 0.55) pon('vcol', 0.12, 0.16, 0.95, L + u, h0 + H2 - 0.05, 0.42, '#5a3a28'); { const r = hipRoof(L2, D, 2.4, 4, 0.95); xform(r, X, y2 + H2 + 0.1, -D / 2); LB.tile.add(r); }
    for (const [u, w] of [[L + 0.18, 0.055], [L + 0.42, 0.045]]) { const l = h0 + H2 - h0 + 0.2, g = new THREE.CylinderGeometry(w, w, l, 8); xform(g, u, y2 + l / 2 - 0.3, 0.12); LB.vcol.add(colorize(g, u < L + 0.2 ? cobre : '#4a4a48')); }
    addBoxCol(L, -D, L + L2, 0, h0 + H2 + 4, 'edificio', y0 - 5);
  });
  (G.tesouros = G.tesouros || {}).mgaib = [[[2, 0], [L, 0], [L, 5.5], [2, 5.5]].map(q => F.pt(...q)), 1];
  pe.build(scene); _rng = vila; GAIBOR.punto = { x: F.pt(L / 2, 3)[0], z: F.pt(L / 2, 3)[1] };
}
/* folla de madeira escura con cuarteróns */
function gaiborFolla(x, P, u, y, w, h, o = {}) {
  const R_ = (a, b, c, d, k) => { x.fillStyle = k; x.fillRect(P.X(a), P.Y(b + d), P.S(c), P.S(d)); }; R_(u, y, w, h, '#3f261b'); for (let a = u + 0.12; a < u + w; a += 0.13) R_(a, y, 0.012, h, 'rgba(0,0,0,.28)');
  for (const s of [0, 1]) for (const [b, c] of o.reixa ? [[0.05, 0.42]] : [[0.05, 0.36], [0.42, 0.52]]) { const a = u + 0.07 + s * w / 2, q = w / 2 - 0.14; R_(a, y + h * b, q, h * c, 'rgba(0,0,0,.3)'); R_(a + 0.04, y + h * b + 0.04, q - 0.08, h * c - 0.08, '#4b2e20'); R_(a + 0.04, y + h * (b + c) - 0.06, q - 0.08, 0.02, 'rgba(255,220,180,.16)'); }
  if (o.reixa) for (const s of [0, 1]) { const a = u + 0.1 + s * w / 2, q = w / 2 - 0.2; R_(a, y + h * 0.52, q, h * 0.4, '#171a1c'); for (let k = a; k <= a + q; k += 0.075) R_(k, y + h * 0.52, 0.016, h * 0.4, '#5a5149'); }
  if (o.montante) { R_(u, y + h - 0.42, w, 0.42, '#3a2318'); R_(u + 0.08, y + h - 0.34, w - 0.16, 0.26, '#15181a'); R_(u + w / 2 - 0.02, y + h - 0.34, 0.04, 0.26, '#3f261b'); } R_(u + w / 2 - 0.012, y, 0.024, h - (o.montante ? 0.42 : 0), 'rgba(0,0,0,.6)'); R_(u + w / 2 + 0.08, y + h * 0.42, 0.05, 0.05, '#b08a45');
}
function gaiborFronte(x, P, ex, { L, H, corr, Pt, fies, sobe }) {
  const R_ = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(P.X(a), P.Y(b + h), P.S(w), P.S(h)); }, gra = [156, 136, 104];
  // planta alta: revoco ocre raiado coma perpiaño
  R_(0, corr, L, H - corr, '#ab946a'); for (let y = corr + 0.4, r = 0; y < H; y += 0.42, r++) { R_(0, y, L, 0.014, 'rgba(90,64,28,.35)'); for (let u = r % 2 ? 0.5 : 1; u < L; u += 1.05) R_(u, y - 0.42, 0.012, 0.42, 'rgba(90,64,28,.22)'); }
  // planta baixa: sillares claros e, por riba, chapado de lousas irregulares
  ashlar(x, P, 0, 0, L, corr, gra, 0.56, { long: 1 });
  { const y1 = corr - 0.95; R_(0, y1, L, 0.95, '#988161'); x.strokeStyle = 'rgba(70,58,36,.6)'; x.lineWidth = P.S(0.022); for (let u = 0; u < L; u += 0.42) { x.beginPath(); x.moveTo(P.X(u + R() * 0.2), P.Y(y1)); x.lineTo(P.X(u + RR(-0.1, 0.4)), P.Y(y1 + RR(0.3, 0.6))); x.lineTo(P.X(u + RR(-0.2, 0.5)), P.Y(corr)); x.stroke(); x.beginPath(); x.moveTo(P.X(u), P.Y(y1 + RR(0.25, 0.7))); x.lineTo(P.X(u + 0.55), P.Y(y1 + RR(0.25, 0.7))); x.stroke(); } }
  noiseFill(x, P.W, P.H, 0, 14); blotches(x, P.W, P.H, 40, 10, 70, '#4a3a20', 0.03, 0.1); blotches(x, P.W, P.H, 30, 10, 60, '#f0dcae', 0.03, 0.1);
  // arco grande de medio punto con doelas anchas
  { const u = 1.75, r = 1.25, y = Math.max(0.9, sobe(u) + 1.35), X = P.X(u), Y = P.Y(y); x.fillStyle = '#a8926c'; x.beginPath(); x.arc(X, Y, P.S(r + 0.75), Math.PI, 0); x.fill(); x.strokeStyle = 'rgba(66,52,30,.7)'; x.lineWidth = P.S(0.025); x.beginPath(); x.arc(X, Y, P.S(r + 0.75), Math.PI, 0); x.stroke(); for (let k = 0; k <= 7; k++) { const a = Math.PI + Math.PI * k / 7; x.beginPath(); x.moveTo(X + Math.cos(a) * P.S(r), Y + Math.sin(a) * P.S(r)); x.lineTo(X + Math.cos(a) * P.S(r + 0.75), Y + Math.sin(a) * P.S(r + 0.75)); x.stroke(); }
    const oco = (c, m) => { c.beginPath(); c.moveTo(P.X(u - r + m), P.Y(0)); c.lineTo(P.X(u - r + m), Y); c.arc(X, Y, P.S(r - m), Math.PI, 0); c.lineTo(P.X(u + r - m), P.Y(0)); c.closePath(); }; x.fillStyle = '#2a1a12'; oco(x, 0); x.fill(); x.save(); oco(x, 0.12); x.clip(); R_(u - r, 0, 2 * r, y + r, '#1b2226'); R_(u - r, y - 0.1, 2 * r, r, 'rgba(120,140,150,.25)'); for (let k = 1; k < 6; k++) R_(u - r + k * r / 3 - 0.025, 0, 0.05, y + r, '#33211a'); for (let v = 0.5; v < y + r; v += 0.55) R_(u - r, v, 2 * r, 0.04, '#33211a'); x.restore();
    if (ex) { ex.save(); oco(ex, 0.14); ex.clip(); ex.fillStyle = 'rgba(255,196,120,.6)'; ex.fillRect(0, 0, P.W, P.H); ex.restore(); } }
  // portas con dintel: cada soleira á altura da rúa
  Pt.forEach(([u, w], k) => { const s = Math.max(-0.2, sobe(u)), t = Math.min(corr - 0.75, s + 2.45), a = u - w / 2; ashlar(x, P, a - 0.32, s, w + 0.64, t - s + 0.36, [168, 148, 116], 0.62); R_(a - 0.32, t, w + 0.64, 0.02, 'rgba(60,46,26,.5)'); R_(a - 0.05, s, w + 0.1, t - s + 0.03, 'rgba(24,14,8,.7)'); gaiborFolla(x, P, a, s, w, t - s, { reixa: k === 0, montante: k === 1 }); R_(a - 0.15, s - 0.14, w + 0.3, 0.14, '#9d9078'); });
  // fiestras do balcón
  for (const u of fies) { R_(u - 0.6, corr, 1.2, 2.5, '#33201a'); R_(u - 0.48, corr + 0.12, 0.96, 2.26, '#1c2327'); const lz = R() < 0.5; if (ex && lz) { ex.fillStyle = 'rgba(255,204,132,.8)'; ex.fillRect(P.X(u - 0.48), P.Y(corr + 2.38), P.S(0.96), P.S(1.7)); } for (const s of [0, 1]) { R_(u - 0.48 + s * 0.48, corr + 0.12, 0.48, 0.55, '#402619'); for (let v = 0; v < 4; v++) { R_(u - 0.42 + s * 0.48, corr + 0.72 + v * 0.42, 0.36, 0.36, `rgba(${150 + v * 16},${168 + v * 14},${176 + v * 12},.55)`); R_(u - 0.25 + s * 0.48, corr + 0.72, 0.022, 1.64, '#33201a'); } } R_(u - 0.03, corr + 0.1, 0.06, 2.3, '#33201a'); }
  { const g = x.createLinearGradient(0, P.Y(corr), 0, P.Y(corr - 1.3)); g.addColorStop(0, 'rgba(30,20,8,.4)'); g.addColorStop(1, 'rgba(30,20,8,0)'); x.fillStyle = g; x.fillRect(0, P.Y(corr), P.W, P.S(1.3)); }
}
function gaiborVecina(x, P, ex, { L, H, fies, sobe }) {
  const R_ = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(P.X(a), P.Y(b + h), P.S(w), P.S(h)); }; ashlar(x, P, 0, 0, L, 3.3, [142, 122, 92], 0.5, { long: 1 }); ashlar(x, P, 0, 3.3, L, H - 3.3, [134, 110, 80], 0.26); noiseFill(x, P.W, P.H, 0, 20); blotches(x, P.W, P.H, 50, 8, 60, '#3c2e18', 0.04, 0.14); blotches(x, P.W, P.H, 20, 10, 50, '#c49a5a', 0.05, 0.14);
  for (const [k, u] of fies.entries()) { const porta = k === 1, y = 3.65, h = 1.5; R_(u - 0.68, y - 0.14, 1.36, h + 0.42, '#b2966a'); R_(u - 0.5, y, 1, h, porta ? '#2a1c14' : '#ecebe4'); for (const s of [0, 1]) for (let v = 0; v < 3; v++) R_(u - 0.42 + s * 0.45, y + 0.08 + v * 0.46, 0.37, 0.4, porta ? '#15181a' : '#5d7280'); if (ex && k % 2) { ex.fillStyle = 'rgba(255,204,132,.75)'; ex.fillRect(P.X(u - 0.42), P.Y(y + h - 0.08), P.S(0.84), P.S(h - 0.16)); } }
  for (const u of [2.7, 8.6]) { const s = Math.max(0, sobe(u)), t = Math.min(3.2, s + 2.3), w = 1.15; ashlar(x, P, u - w / 2 - 0.3, s, w + 0.6, t - s + 0.4, [178, 150, 108], 0.6); x.fillStyle = '#b2966a'; x.beginPath(); x.moveTo(P.X(u - w / 2 - 0.3), P.Y(t + 0.36)); x.lineTo(P.X(u), P.Y(t + 0.62)); x.lineTo(P.X(u + w / 2 + 0.3), P.Y(t + 0.36)); x.fill(); gaiborFolla(x, P, u - w / 2, s, w, t - s); }
  { const g = x.createLinearGradient(0, P.Y(H), 0, P.Y(H - 1.2)); g.addColorStop(0, 'rgba(30,18,8,.5)'); g.addColorStop(1, 'rgba(30,18,8,0)'); x.fillStyle = g; x.fillRect(0, 0, P.W, P.S(1.2)); }
}
