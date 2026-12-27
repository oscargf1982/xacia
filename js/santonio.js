'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Igrexa parroquial de Santo Antonio de Padua
   Segundo a foto de Oscar, sobre a planta de OpenStreetMap: torre de formigón visto co
   campanario aberto e a cruz de ferro, nave baixa de sillares de granito cunha cinta de vidro
   baixo o beirado, tellado verde de cobre que remata en proa, a gran cruz vermella do xardín
   e a verxa sobre o murete. Alzados laterais e traseiros, supostos.
   ========================================================== */
const SANTONIO = {
  igrexa: OSM.bldgs.find(b => b.n === 'Igrexa de San Antón'), y: 0.95, H: 4.9,        // chan da igrexa e beirado
  a: [-768.7, -91.1], b: [-750.7, -92.3], cumio: [-760.5, 8.6, -104.5],
  peche: [[-772.2, -83.2], [-743, -77.9], [-731, -75.2], [-734.5, -92], [-740, -112]],
};
if (SANTONIO.igrexa) SANTONIO.igrexa.modelo = 1;

/* cobre patinado en bandexas: xuntas cada medio metro no sentido da auga */
function santonioCobre() { const c = cnv(256, 64), x = c.getContext('2d'); x.fillStyle = '#8fc0ae'; x.fillRect(0, 0, 256, 64); for (let i = 0; i < 5; i++) { const o = i * 51.2; x.fillStyle = `rgba(${i % 2 ? '255,255,255' : '40,90,76'},.07)`; x.fillRect(o, 0, 51, 64); x.fillStyle = 'rgba(30,70,58,.5)'; x.fillRect(o, 0, 2.5, 64); x.fillStyle = 'rgba(230,255,246,.4)'; x.fillRect(o + 3, 0, 1.6, 64); } return std({ map: toTex(c), vertexColors: true, roughness: 0.55, metalness: 0.15, side: THREE.DoubleSide }); }

function buildSantonio(B, scene) {
  const S = SANTONIO; if (!S.igrexa) return; const vila = _rng; _rng = mulberry32(1313); const M = emblemaLotes(); M.cobre = new Batch(santonioCobre()); const A = Object.assign({}, B, M);
  G.namedZones.push({ n: 'Igrexa de Santo Antonio de Padua', p: [...S.peche.slice(0, 3), [-735, -118], [-758, -138], [-780, -96]] }); (G.ocosTarde = G.ocosTarde || []).push([...S.peche.slice(0, 3), [-736, -118], [-757, -138], [-781, -96]]);
  rixido(A, scene, EMBLEMA.W, -758, -112, (L, g) => { santonioNave(L, g); santonioTorre(L, g); });
  santonioXardin(A, scene, M); for (const k in M) M[k].build(scene); _rng = vila;
}
function santonioNave(L, g) {
  const S = SANTONIO, P = S.igrexa.p, H = S.H, y0 = S.y, F = obraCara(S.a, S.b), l = F.L, c = prCx(L, F), gr = [172, 168, 160];
  malePlanta(L, 'pedra', P, -1, H - 0.05, '#aeaaa2');
  // tellado: abano desde o cumio ao beirado voado, coa proa saída cara á rúa
  { const m = polyCentroid(P), E = P.map(([x, z]) => { const d = Math.hypot(x - m[0], z - m[1]), v = x === -750.7 && z === -92.3 ? 4.2 : 1.25; return [x + (x - m[0]) / d * v, x === -750.7 && z === -92.3 ? H + 0.25 : H, z + (z - m[1]) / d * v]; }), T = E.map((a, i) => [a, E[(i + 1) % E.length], S.cumio]);
    emblemaTeito(L.cobre, T, '#ffffff'); { const G2 = obraPlanta(E.map(q => [q[0], q[2]]), H - 0.12, H - 0.06); L.vcol.add(colorize(G2, '#6d3427')); } for (let i = 0; i < E.length; i++) { const a = E[i], b = E[(i + 1) % E.length], K = obraCara([a[0], a[2]], [b[0], b[2]]); emblemaBarra(L.vcol, K, [0, a[1] - 0.02, 0], [K.L, b[1] - 0.02, 0], 0.1, '#4d7f70', 0.24); }
    const q = E.map(p => [p[0], p[2]]); addTeito(q, H - 0.15, H + 0.4, m); }
  const pano = (K, w, van) => prPlano(g, K, goypPano(w, H, Q => { Q.pedra(0, 0, w, 3.2, 0.52, 1.25, gr, 0.07); Q.Q(0, 3.2, w, H - 3.2, '#d3d0c6'); Q.lixo(30, '60,56,46', 0.1); van(Q); }, 46), w, H, w / 2, H / 2, 0.03);
  const cinta = (Q, a, b, n) => { Q.Q(a, 3.3, b - a, 1.25, '#272b2e'); for (let i = 0; i < n; i++) { const w = (b - a) / n; Q.V(a + i * w + 0.04, i % 3 === 1 ? 3.36 : 3.62, w - 0.08, i % 3 === 1 ? 1.12 : 0.86, 'rgba(255,214,150,.5)'); } };
  pano(F, l, Q => { cinta(Q, 5.2, l, 9); Q.Q(1.9 + 0.7, 3.5, 1, 1, '#c9cbca'); Q.V(2.68, 3.58, 0.84, 0.84, 'rgba(255,220,160,.4)'); Q.Q(10.6, y0, 2, 2.6, '#3a1512'); for (const x of [10.68, 11.64]) { Q.Q(x, y0 + 0.05, 0.9, 2.45, '#6a2620'); for (let k = 0; k < 6; k++) Q.Q(x + 0.05 + k * 0.145, y0 + 0.1, 0.02, 2.3, 'rgba(30,8,6,.5)'); } Q.Q(11.5, y0 + 1, 0.08, 0.3, '#c9b27a'); });
  { const K = obraCara(P[0], P[8]); pano(K, K.L, Q => { Q.Q(1.3, 3.55, 1.1, 0.95, '#c9cbca'); Q.V(1.38, 3.63, 0.94, 0.79, 'rgba(255,220,160,.35)'); Q.Q(4.6, 0, 2.5, 2.7, '#8f8b80'); Q.Q(4.75, 0, 2.2, 2.55, '#b98a2c'); for (let k = 1; k < 4; k++) Q.Q(4.75 + k * 0.55, 0, 0.02, 2.55, 'rgba(70,46,8,.5)'); Q.Q(5.5, 1.35, 0.55, 0.4, '#e8e4d6'); }); }
  { const K = obraCara(P[7], P[6]); pano(K, K.L, Q => cinta(Q, 0, K.L * 0.7, 9)); } { const K = obraCara(P[1], P[0]); pano(K, K.L, Q => cinta(Q, 3, 12, 5)); }
  for (const x of [5.1, 9.7, 13.3, l]) c('vcol', 0.12, H, 0.12, x, H / 2, 0.55, '#3c4448');      // columnas finas baixo o beirado
  // adro alto coas gradas ao costado e varanda negra
  const caixa = (x0, x1, z, h) => { c('pedra', x1 - x0, h + 0.5, z, (x0 + x1) / 2, h / 2 - 0.25, z / 2, '#b9b5ab'); emblemaChan(F, x0, x1, 0, z, h); }; caixa(8.4, 14, 2.4, y0); for (let k = 1; k < 5; k++) caixa(14 + (k - 1) * 0.34, 14 + k * 0.34, 2.4, y0 * (5 - k) / 5);
  emblemaFreo(F, 8.4, 2.36, 15.4, 2.36, y0 + 1); emblemaFreo(F, 8.4, 0, 8.4, 2.36, y0 + 1);
  emblemaVaranda(L, F, 8.4, 2.32, 14, 2.32, y0, 1); emblemaVaranda(L, F, 8.44, 0.1, 8.44, 2.32, y0, 1); emblemaBarra(L.vcol, F, [14, y0 + 1, 2.32], [15.4, 1.05, 2.32], 0.05, '#22252a'); emblemaBarra(L.vcol, F, [15.4, 0, 2.32], [15.4, 1.05, 2.32], 0.05, '#22252a');
  maleCol(P, H, 'igrexa', false); { const r = minRect([[-768, -93], [-752, -94], [-745, -113], [-762, -122]]); addOBB(r.cx, r.cz, r.w / 2 - 1.4, r.d / 2 - 1.4, -r.ang, H + 6.6, 'igrexa'); }
}
/* torre de formigón: caras coas marcas do encofrado, corpo de campás aberto, lousa e cruz */
function santonioTorre(L, g) {
  const F = obraCara(SANTONIO.a, SANTONIO.b), w = 3.5, d = 3.1, x = 0.15, z = 1.5, H = 14.1, T = 17.5, c = prCx(L, F), cor = '#b3afa4', esq = (a, b) => { const p = goypPunto(F, a, 0, b); return [p.x, p.z]; };
  const Q4 = [[x - w / 2, z + d / 2], [x + w / 2, z + d / 2], [x + w / 2, z - d / 2], [x - w / 2, z - d / 2]].map(q => esq(...q)); c('cal', w - 0.02, H + 1, d - 0.02, x, H / 2 - 0.5, z, cor);
  for (let i = 0; i < 4; i++) { const K = obraCara(Q4[i], Q4[(i + 1) % 4]); prPlano(g, K, goypPano(K.L, H, Q => { Q.Q(0, 0, K.L, H, '#b9b5a9'); for (let y = 0; y < H; y += 0.19) { const v = (cenHash(y, i, 3) - 0.5) * 0.16; Q.Q(0, y, K.L, 0.19, v > 0 ? `rgba(255,250,235,${v})` : `rgba(50,46,36,${-v})`); Q.Q(0, y, K.L, 0.012, 'rgba(60,54,42,.16)'); } Q.lixo(50, '56,52,42', 0.13); for (const y of [2.95, 5.75, 8.55, 11.35]) { Q.Q(0, y, K.L, 0.07, '#6f6b61'); Q.Q(0, y + 0.07, K.L, 0.03, '#d2cec1'); } for (let y = 0.6; y < H; y += 1.4) for (let u = 0.4; u < K.L; u += (K.L - 0.8) / 2) Q.Q(u - 0.035, y, 0.07, 0.07, '#6b675c'); }, 46), K.L, H, K.L / 2, H / 2, 0.015); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) c('cal', 0.42, T - H, 0.5, x + sx * (w / 2 - 0.21), (H + T) / 2, z + sz * (d / 2 - 0.25), cor); for (const s of [-1, 1]) { c('cal', 1.15, T - H, 0.4, x + 0.1, (H + T) / 2, z + s * (d / 2 - 0.2), '#bcb8ac'); c('cal', 0.35, T - H, 1, x + s * (w / 2 - 0.18), (H + T) / 2, z, cor); }
  c('cal', w - 0.5, T - H, d - 1.2, x, (H + T) / 2, z, '#4b4a45'); c('cal', w + 0.12, 0.62, d + 0.12, x, T + 0.3, z, cor); c('vcol', w + 0.3, 0.12, d + 0.3, x, T + 0.67, z, '#585c5c'); c('vcol', 0.13, 2.5, 0.13, x, T + 1.9, z, '#2c2f31'); c('vcol', 1.55, 0.13, 0.13, x, T + 2.4, z, '#2c2f31');
  { const [a, b] = esq(x, z); addOBB(a, b, w / 2, d / 2, F.ry, T + 5.7, 'torre'); }
}
function santonioXardin(A, scene, M) {
  const S = SANTONIO, W = EMBLEMA.W, w = obraPon(W), F = obraCara(S.a, S.b), P = S.peche;
  // beirarrúa de lousa ao pé do murete e camiño ás gradas
  { const o = P.slice(0, 3).map(([x, z]) => [x - 0.4, z + 2.3]); chanCosta(W, [[-782, -85], ...P.slice(0, 3), ...o.reverse(), [-782, -82.6]], M.chan, 0.09, 3, 2); chanCosta(W, [[-778, -92], [-772.5, -89], [-772.2, -83.2], [-781, -85]], M.chan, 0.07, 3, 2); }
  { const q = (x, z) => { const p = goypPunto(F, x, 0, z); return [p.x, p.z]; }; chanCosta(W, [q(13.8, 0), q(16.8, 0), q(17.6, 12.6), q(15.6, 12.9)], M.chan, 0.07, 3, 2); }
  // murete de granito e verxa, cun portón aberto fronte ás gradas
  for (let i = 1; i < P.length; i++) { const T = caneTramo(P[i - 1], P[i]); let tramos = [[0, T.l]]; if (i === 1) { const u = [P[1][0] - P[0][0], P[1][1] - P[0][1]].map(v => v / T.l), p = goypPunto(F, 16.6, 0, 12), s = (p.x - P[0][0]) * u[0] + (p.z - P[0][1]) * u[1]; tramos = [[0, s - 1.1], [s + 1.1, T.l]]; }
    for (const [a, b] of tramos) { const n = Math.max(1, Math.round((b - a) / 1.7)), p = (b - a) / n; for (let j = 0; j < n; j++) { const [x, z] = T.at(a + (j + 0.5) * p); w(A.pedra, obraCaixa(p - 0.02, 0.9, 0.42, 0, 0.18, 0, [2, 2]), x, z, ['#b9b4a8', '#aea99e', '#c2bdb1'][(j * 7 + i) % 3], T.ry); const g = [boxGeo(p, 0.05, 0.05).translate(0, 1.72, 0), boxGeo(p, 0.05, 0.05).translate(0, 0.78, 0), boxGeo(0.07, 1.25, 0.07).translate(-p / 2, 1.25, 0)], m = Math.round(p / 0.15); for (let k = 0; k < m; k++) g.push(boxGeo(0.022, 1.14, 0.022).translate(-p / 2 + (k + 0.5) * p / m, 1.27, 0)); w(A.vcol, mergeGeos(g), x, z, '#1f2225', T.ry); } const [mx, mz] = T.at((a + b) / 2); addOBB(mx, mz, (b - a) / 2, 0.21, T.ry, 1.8 + 1, 'verxa', -1); } }
  // cruz grande de aceiro vermello: a figura do Cristo é só un trazo de barras
  { const o = [-748.2, -83.4], K = obraCara(o, [o[0] + 18, o[1] - 0.6]), r = '#a8503c', b = (p, q, e = 0.2) => emblemaBarra(A.vcol, K, p, q, e, r); b([0, -0.3, 0], [0, 11.6, 0], 0.27); b([-1.75, 10.7, 0], [1.75, 10.45, 0], 0.2); b([-1.55, 10.6, 0.12], [-0.8, 9.6, 0.3], 0.17); b([-0.8, 9.6, 0.3], [0.05, 9.35, 0.32], 0.2); b([1.6, 10.4, 0.12], [0.85, 9.55, 0.3], 0.17); b([0.85, 9.55, 0.3], [0.05, 9.2, 0.32], 0.2); b([-0.12, 10.1, 0.3], [0.05, 9.3, 0.32], 0.24); b([0.05, 9.3, 0.32], [0.3, 8.1, 0.3], 0.22); b([0.3, 8.1, 0.3], [0.16, 6.9, 0.42], 0.18); b([0.16, 6.9, 0.42], [0.05, 5.8, 0.16], 0.16); addCircCol(o[0], o[1], 0.25, 11.6, 'cruz'); }
  const c = new THREE.Color(), pl = (t, x, z, s, sy, y = 0) => { const h = cenHash(x, z, 4); c.setHSL(t === 'matafl' ? 0.02 + h * 0.05 : 0.24 + h * 0.07, 0.4, 0.27 + h * 0.08).convertSRGBToLinear(); arbore(t, x, terrainH(x, z) + y, z, s, h * 6, c.clone(), sy); };
  for (const [x, z, s, y] of [[-764.2, -85.2, 1.05, 1.0], [-760.4, -85.6, 0.85, 0.9], [-757.6, -86.2, 1.0, 1.15], [-745.6, -81.2, 0.75, 0.7], [-743.5, -81, 0.8, 0.75], [-741.5, -80.6, 0.7, 0.65], [-737.5, -79.8, 0.7, 0.6], [-734.9, -79.2, 0.6, 0.55]]) pl('mata', x, z, s, s * 1.15, y); for (const [x, z] of [[-750.6, -81.5], [-749.2, -81.2], [-758.8, -84], [-739.4, -80]]) pl('matafl', x, z, 0.62, 0.62, 0.5); for (const [x, z] of [[-744.6, -92], [-743.6, -94], [-742.7, -96.2]]) { pl('cedro', x, z, 0.24, 0.48); addCircCol(x, z, 0.3, 5, 'ciprés'); }
}
