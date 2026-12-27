'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Hogar San José
   No cruce da Rúa do Doutor Casares co Paseo do Malecón, sobre a planta do Catastro e
   segundo as fotos de Oscar: dous andares de sillaría clara, un de formigón con miradoiros
   voados e a mansarda de lousa cortada por terrazas brancas; a torre xirada co seu capacete
   de lousa; o peche de pedra e ferro; e detrás a horta grande pechada cun muro, co pavillón
   de oito lados que se ve desde o aire.
   Marco HOGAR.F: x ao longo da fachada, do Malecón cara arriba; z cara á rúa.
   ========================================================== */
const HOGAR = {
  F: makeFrame(159.3, -159.9, -Math.atan2(-35.1, 24.9)),
  u: 46.6, fondo: 41, pav: 33.5, y1: 6.7, y2: 9.8, y3: 13.4, y4: 15.6,          // longo, fondo, onde remata a mansarda, e alturas de cornixa, beirado e cumio
  cor: { silla: '#c3bcb0', cornixa: '#c9c4b8', formigon: '#a3a4a2', lousa: '#c4ccd8', branco: '#dedfdc', negro: '#1b1d1f' },
  terrazas: { fronte: [[4.4, 16.4], [21.2, 26.8], [30.8, 41.4]], malecon: [[2.6, 13.8], [17.2, 27.2]], arriba: [[10.6, 22.4]] },
  torre: [18.65, -0.75, 2.3], porta: 24.2, cancela: [18.4, 21.8],               // centro e medio lado da torre; a porta e a cancela
  // o muro da horta, en coordenadas da vila, coas aberturas do patio
  muro: [[33, -163], [24.5, -169.5], [18.3, -205.4], [16.9, -237.5], [22.5, -246], [35.2, -256.2], [61.3, -270], [70, -272.8], [100.3, -278.8], [104.5, -276.5], [132.3, -233], [136.3, -229.5]],
  leste: [[136.3, -229.5], [119.9, -209.4], [117.4, -206.3], [95, -172]],
  malecon: [[42, -160.9], [90.6, -171.1], [101.4, -172.2], [113.3, -171.7], [131.1, -167.4], [151, -160.5]],
  cenador: [65.9, -225.4],
};
HOGAR.horta = [[42, -161], ...HOGAR.muro.slice(0, 11), ...HOGAR.leste, [90.6, -171.1]];
{ const f = HOGAR.F, P = [[-7, 6], [48, 6], [92, 6], [92, -14], [52, -14], [52, -48], [-7, -48]].map(q => f.pt(...q)); for (const b of OSM.bldgs) if (b.cat && !b.modelo) { let x = 0, z = 0; for (const q of b.p) { x += q[0] / b.p.length; z += q[1] / b.p.length; } if (inPoly(x, z, P) && Math.abs(x - 205.5) > 9.5) { b.modelo = 1; (HOGAR.pezas = HOGAR.pezas || []).push(b.p); } } }

/* sillaría clara a fiadas, 4 × 4 m */
function hogarSillaria() {
  const S = 512, c = cnv(S, S), x = c.getContext('2d'); let y = 0, r = 0;
  for (const h of [58, 58, 34, 58, 58, 34, 58, 58, 38, 58]) { const n = 3 + (r * 2) % 3; for (let k = 0; k < n; k++) { const v = (cenHash(r, k, 5) - 0.5) * 26, t = (cenHash(r, k, 8) - 0.5) * 14, w = S / n, o = (r % 2) * w / 2; x.fillStyle = `rgb(${214 + v + t | 0},${206 + v | 0},${192 + v - t | 0})`; for (const d of [0, -S]) { x.fillRect(k * w + o + d, y, w, h); } x.fillStyle = 'rgba(70,60,46,.32)'; for (const d of [0, -S]) x.fillRect(k * w + o + d, y, 1.6, h); } x.fillStyle = 'rgba(70,60,46,.36)'; x.fillRect(0, y, S, 1.8); y += h; r++; }
  for (let i = 0; i < 60; i++) { const a = R() * S, b = R() * S, l = RR(40, 200), g = x.createLinearGradient(0, b, 0, b + l); g.addColorStop(0, `rgba(60,54,44,${RR(0.03, 0.1)})`); g.addColorStop(1, 'rgba(60,54,44,0)'); x.fillStyle = g; for (const o of [0, -S]) x.fillRect(a, b + o, RR(4, 26), l); }
  for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '255,250,238' : '60,50,38'},${R() * 0.1})`; x.fillRect(R() * S, R() * S, 2, 2); }
  return toTex(c);
}
/* cachotería ocre do muro do Malecón: pedras irregulares coas xuntas claras, 2,4 × 2,4 m */
const hogarLotes = () => HOGAR.lotes || (HOGAR.lotes = {
  ocre: std({ ...texLaxas(13, [26, 2, -30], 0.04), color: new THREE.Color(0.86, 0.79, 0.68), roughness: 0.95 }),
  laxe: std({ ...texLaxas(6, [-4, 0, 3], 0.25), color: new THREE.Color(0.8, 0.84, 0.88), roughness: 0.8 }),
});
/* anel inclinado entre dous contornos de igual número de puntos: `A` a altura y0, `C` a y1 */
function hogarAnel(lote, A, y0, C, y1, cor, t = 2.6) {
  const pos = [], uv = [], n = A.length;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = [A[i][0], y0, A[i][1]], b = [A[j][0], y0, A[j][1]], c = [C[j][0], y1, C[j][1]], d = [C[i][0], y1, C[i][1]], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, ux = (b[0] - a[0]) / l, uz = (b[2] - a[2]) / l, U = q => [((q[0] - a[0]) * ux + (q[2] - a[2]) * uz) / t, Math.hypot((q[0] - a[0]) * uz - (q[2] - a[2]) * ux, q[1] - y0) / t]; for (const T of [[a, b, c], [a, c, d]]) for (const q of T) { pos.push(...q); uv.push(...U(q)); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); lote.add(colorize(g, cor));
}
/* faldrón da mansarda sobre a cara a-b, cos ocos das terrazas (máis estreitos arriba) */
function hogarFaldron(lote, a, b, ocos, cor) {
  const H = HOGAR, l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, pt = (x, y, z) => [a[0] + ux * x - uz * z, y, a[1] + uz * x + ux * z], pos = [], uv = [], e = 0.38, i = 0.95;
  const B = [-e, ...ocos.flatMap(([p, q]) => [p + 0.2, q - 0.2]), l + e], T = [i, ...ocos.flatMap(([p, q]) => [p + 0.85, q - 0.85]), l - i]; for (let k = 0; k < B.length; k += 2) { const q = [[B[k], H.y2, e], [B[k + 1], H.y2, e], [T[k + 1], H.y3, -i], [T[k], H.y3, -i]]; for (const n of [0, 1, 2, 0, 2, 3]) { pos.push(...pt(...q[n])); uv.push(q[n][0] / 2.6, n > 1 ? 1.5 : 0); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); lote.add(colorize(g, cor));
}
/* rectángulo contra as agullas do reloxo visto desde arriba, para que os aneis miren cara a fóra */
const hogarRect = (x0, z0, x1, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];

function buildHogar(B, scene) {
  const vila = _rng; _rng = mulberry32(1970); const H = HOGAR, F = H.F, lo = hogarLotes(), W = { ox: 0, oz: 0, rot: 0, pt: (x, z) => [x, z], inv: (x, z) => [x, z] };
  const M = { silla: new Batch(std({ map: hogarSillaria(), vertexColors: true, roughness: 0.92 })), cal: new Batch(std({ map: obraRecebo(), color: new THREE.Color(1.1, 1.1, 1.08), vertexColors: true, roughness: 0.95 })), lousa: new Batch(std({ map: TEX.slate, color: new THREE.Color(2.6, 2.7, 2.9), vertexColors: true, roughness: 0.75 })), fies: new Batch(iesFiestras(), { cast: false }), vidro: new Batch(sanpFiestras(), { cast: false }), pedra: new Batch(std({ map: prGranito(), vertexColors: true, roughness: 0.95 })), ocre: new Batch(lo.ocre), laxe: new Batch(lo.laxe) };
  const A = Object.assign({}, B, M);
  rixido(A, scene, F, 23, -17, (L, g) => { hogarCorpo(L); hogarFachada(L, g); hogarLados(L); hogarTorre(L, g); hogarPavillon(L); });
  hogarPeche(A, M, W); hogarXardin(A, scene, W); hogarHorta(A, scene, W);
  // colisións: o corpo, as ás de atrás, a torre e o pavillón baixo
  const mu = (a, b, f, h, tag = 'tellado', base) => obraMuroCol(F, a, b, f, h, tag, base);
  mu([0, 0], [H.u, 0], H.pav, H.y3 + 4.1); mu([0, -H.pav], [H.u, -H.pav], H.fondo - H.pav, 16); mu([-5.3, -33.5], [9.6, -33.5], 11.6, 17.4); mu([35, -40], [50.2, -40], 5.8, 17.4); mu([46, -34], [50.2, -34], 6.5, 17.4); mu([47, 0], [90, 0], 6, 8.6);
  { const [x, z] = F.pt(H.torre[0], H.torre[1]); addOBB(x, z, H.torre[2], H.torre[2], F.rot + 0.92, 23, 'torre'); }
  G.namedZones.push({ n: 'Hogar San José', p: [[-1, 13], [52, 12], [50, -46], [-6, -46]].map(q => F.pt(...q)) }, { n: 'Horta do Hogar San José', p: H.horta });
  for (const k in M) M[k].build(scene); _rng = vila;
}

/* volumes: sillaría, formigón, mansarda e o tellado en anel ao redor do patio */
function hogarCorpo(L) {
  const H = HOGAR, k = H.cor, r = (d, x1 = H.u, z0 = -H.pav) => hogarRect(-d, z0 - d, x1 + d, d), p = (lote, P, y0, y1, cor) => L[lote].add(colorize(obraPlanta(P, y0, y1), cor));
  p('silla', r(0), -1, H.y1, k.silla); p('cal', r(0.32), H.y1 - 0.12, H.y1 + 0.12, k.cornixa); p('cal', r(0.02), H.y1 + 0.1, H.y2, k.formigon); p('cal', r(0.42), H.y2 - 0.16, H.y2 + 0.02, k.cornixa);
  // mansarda, aberta onde van as terrazas brancas
  for (const [a, b, T] of [[[0, 0], [H.u, 0], H.terrazas.fronte], [[H.u, 0], [H.u, -H.pav], H.terrazas.arriba], [[H.u, -H.pav], [0, -H.pav], []], [[0, -H.pav], [0, 0], H.terrazas.malecon]]) hogarFaldron(L.lousa, a, b, T, k.lousa); p('vcol', r(-0.8), H.y3 - 0.05, H.y3 + 0.12, '#80868a');
  hogarAnel(L.lousa, r(-0.75), H.y3 + 0.1, r(-5.6), H.y4, k.lousa); hogarAnel(L.lousa, r(-5.6), H.y4, r(-10.4), H.y3 + 0.5, k.lousa); p('cal', r(-10.2), H.y3 + 0.2, H.y3 + 0.55, '#8d8f8c');
  for (const [x, z, s] of [[17, -14, 3.4], [29, -20, 2.6]]) { p('cal', hogarRect(x - s, z - 1.2, x + s, z + 1.2), H.y3 + 0.5, H.y3 + 1.4, '#a5a6a1'); p('vcol', hogarRect(x - s + 0.1, z - 1.1, x + s - 0.1, z + 1.1), H.y3 + 1.38, H.y3 + 1.44, '#5d6e76'); }
  for (const [x, z] of [[6, -8], [38, -9], [40, -27], [8, -26]]) { p('cal', hogarRect(x - 0.5, z - 0.4, x + 0.5, z + 0.4), H.y4 - 0.8, H.y4 + 1.1, '#9b9993'); p('vcol', hogarRect(x - 0.62, z - 0.52, x + 0.62, z + 0.52), H.y4 + 1.1, H.y4 + 1.2, '#6d6f6e'); }
  // corpo de atrás, máis baixo, e as dúas ás de catro andares
  p('cal', hogarRect(0, -H.fondo, H.u, -H.pav), -1, 10.9, '#a3a39e'); p('vcol', hogarRect(-0.2, -H.fondo - 0.2, H.u + 0.2, -H.pav), 10.8, 11.05, '#6f7477');
  for (const [x0, z0, x1, z1] of [[-5.3, -45.1, 9.6, -33.5], [35, -45.8, 50.2, -34]]) { p('cal', hogarRect(x0, z0, x1, z1), -1, 11.6, k.formigon); for (const y of [3, 5.9, 8.8]) p('cal', hogarRect(x0 - 0.04, z0 - 0.04, x1 + 0.04, z1 + 0.04), y, y + 0.12, '#959590'); hogarAnel(L.lousa, hogarRect(x0 - 0.25, z0 - 0.25, x1 + 0.25, z1 + 0.25), 11.4, hogarRect(x0 + 0.5, z0 + 0.5, x1 - 0.5, z1 - 0.5), 12.4, k.lousa); p('vcol', hogarRect(x0 + 0.45, z0 + 0.45, x1 - 0.45, z1 - 0.45), 12.3, 12.45, '#7d8487'); }
}
/* ventá con persiana, peitoril e lintel; `s`: estado da persiana */
function hogarVenta(L, K, x, y, w, h, s, z = 0.03) { s % 4 === 3 ? K.pon(L.vidro, obraCadro(w, h, (s + Math.round(x)) % 6, 6, x, y, z)) : K.pon(L.fies, obraCadro(w, h, s % 4, 4, x, y, z)); K.pon(L.vcol, obraCaixa(w + 0.14, 0.07, 0.14, x, y - h / 2 - 0.03, z + 0.04), '#bcb8ae'); }
/* caixa branca trapezoidal que corta a mansarda: marco voado, terraza, portas e varanda */
function hogarTerraza(L, K, [x0, x1], portas) {
  const H = HOGAR, w = x1 - x0, y0 = H.y2, h = H.y3 - H.y2 + 0.1, m = 0.75, b = '#e2e3e0', c = prCx(L, K), F = (o, i) => { const s = new THREE.Shape(o.map(q => new THREE.Vector2(...q))); if (i) s.holes.push(new THREE.Path(i.map(q => new THREE.Vector2(...q)))); return s; };
  const cor = new THREE.ExtrudeGeometry(F([[0, 0], [w, 0], [w - m, h], [m, h]], [[0.32, 0.16], [m + 0.16, h - 0.3], [w - m - 0.16, h - 0.3], [w - 0.32, 0.16]]), { depth: 1.65, bevelEnabled: false }); cor.translate(x0, y0, -1.1); K.pon(L.cal, cor, b);
  c('cal', w - 1, h, 0.1, (x0 + x1) / 2, y0 + h / 2, -1.02, '#c3c4c0'); for (const [x, u] of portas) { const n = Math.round(u / 0.95); K.pon(L.vidro, obraCadro(u, 2.05, (n + (x | 0)) % 6, 6, x0 + x, y0 + 1.2, -0.95)); }
  for (const y of [0.42, 0.68, 0.94]) c('vcol', w - 0.75, 0.05, 0.05, (x0 + x1) / 2, y0 + y, 0.4, '#e9eae8'); for (let u = 0.6; u < w - 0.5; u += 0.62) c('vcol', 0.045, 0.86, 0.045, x0 + u, y0 + 0.52, 0.4, '#e9eae8');
}
/* miradoiro voado do segundo andar, coa ventá longa de persiana */
function hogarMiradoiro(L, K, x0, x1, v0, v1, s) {
  const H = HOGAR, c = prCx(L, K), h = H.y2 - H.y1 - 0.25, y = H.y1 + 0.12 + h / 2, x = (x0 + x1) / 2; c('cal', x1 - x0, h, 0.75, x, y, 0.37, H.cor.formigon); c('cal', x1 - x0 + 0.08, 0.14, 0.86, x, H.y1 + 0.16, 0.4, H.cor.cornixa);
  const n = Math.max(1, Math.round((v1 - v0) / 1.55)), w = (v1 - v0) / n; c('vcol', v1 - v0 + 0.3, 2.02, 0.07, (v0 + v1) / 2, y - 0.02, 0.77, '#dcdcd7'); for (let i = 0; i < n; i++) K.pon(L.fies, obraCadro(w - 0.06, 1.72, s ? (i * 3 + s) % 4 : 1, 4, v0 + (i + 0.5) * w, y - 0.02, 0.82));
}
function hogarFachada(L, g) {
  const H = HOGAR, K = obraCara([0, 0], [H.u, 0]), c = prCx(L, K), y0 = 1.75, y1 = 4.95;
  for (const x of [2, 8, 11, 14, 32.5, 35.5, 39, 43]) { const w = x === 2 ? 2.3 : 1.5; hogarVenta(L, K, x, y0, w, 1.45, (x * 7) | 0); hogarVenta(L, K, x, y1, w, 1.45, (x * 5 + 1) | 0); }
  hogarVenta(L, K, 29.4, y0, 1.1, 1.3, 2); hogarVenta(L, K, 23, y1 - 0.1, 1.05, 1.3, 1); hogarVenta(L, K, 25.6, y1 - 0.1, 1.05, 1.3, 0);
  hogarVenta(L, K, 6.4, 8.3, 1.05, 1.35, 2); hogarVenta(L, K, 29.6, 8.3, 1.2, 1.35, 3); hogarVenta(L, K, 44, 8.3, 1.2, 1.35, 1);
  hogarMiradoiro(L, K, 7.7, 16.3, 8.3, 14.5, 1); hogarMiradoiro(L, K, 21.6, 26.8, 22.4, 26, 0); hogarMiradoiro(L, K, 31, 41.2, 32.2, 40, 2);
  hogarTerraza(L, K, H.terrazas.fronte[0], [[3.2, 1.9], [6, 1.1], [9, 1.9]]); hogarTerraza(L, K, H.terrazas.fronte[1], [[1.9, 1], [3.8, 1]]); hogarTerraza(L, K, H.terrazas.fronte[2], [[2.6, 1.9], [5.4, 1.1], [8.2, 1.9]]);
  // baixantes
  for (const x of [0.25, 16.45, 27.3, 46.2]) c('vcol', 0.1, H.y2, 0.1, x, H.y2 / 2, 0.08, '#8f9290');
  // entrada: portas de madeira, marquesiña, chanzo, rótulo, escudo e azulexo
  const X = H.porta; prPlano(g, K, goypPano(4.2, 2.7, P => { P.Q(0, 0, 4.2, 2.7, '#3b1f16'); for (let i = 0; i < 4; i++) { const x = 0.12 + i * 1.01; P.Q(x, 0.05, 0.93, 2.05, '#6e3624'); P.Q(x + 0.1, 0.12, 0.73, 0.62, '#5a2a1b'); P.V(x + 0.12, 0.86, 0.69, 1.1, 'rgba(255,214,150,.75)'); P.Q(x + 0.44, 0.86, 0.05, 1.1, '#6e3624'); P.V(x, 2.18, 0.93, 0.42, 'rgba(255,214,150,.6)'); } }, 70), 4.2, 2.7, X, 1.45, 0.05);
  c('cal', 5.4, 0.22, 2.1, X, 2.98, 1.05, '#a3a19a'); c('vcol', 5.5, 0.08, 2.2, X, 3.13, 1.08, '#6a6e70'); c('pedra', 5, 0.14, 2.2, X, 0.05, 1.1, '#b6b1a6'); for (const s of [-1, 1]) c('pedra', 0.32, 2.9, 0.32, X + s * 2.4, 1.45, 1.8, '#b9b4a9'); { const q = goypPunto(K, X, 2.7, 1.2); pushLamp({ x: q.x, y: q.y, z: q.z }); }
  { const t = cnv(1024, 128), x = t.getContext('2d'); x.font = '800 104px "Barlow Condensed", "Arial Narrow", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(245,238,222,.5)'; x.fillText('HOGAR SAN JOSÉ', 515, 68, 1000); x.fillStyle = '#2b2622'; x.fillText('HOGAR SAN JOSÉ', 511, 64, 1000); const m = std({ map: toTex(t, false), transparent: true, alphaTest: 0.25, roughness: 0.6 }); prPlano(g, K, m, 4.4, 0.55, X, 6.15, 0.07); }
  { const s = new THREE.Shape(); s.moveTo(-0.42, 0.5); s.lineTo(0.42, 0.5); s.lineTo(0.42, -0.1); s.quadraticCurveTo(0.38, -0.5, 0, -0.66); s.quadraticCurveTo(-0.38, -0.5, -0.42, -0.1); const o = new THREE.ShapeGeometry(s), i = o.clone(); o.translate(X + 0.1, 4.95, 0.05); K.pon(L.vcol, o, '#e6e2d6'); i.scale(0.8, 0.8, 1); i.translate(X + 0.1, 4.94, 0.06); K.pon(L.vcol, i, '#4b7fa8'); c('vcol', 0.5, 0.07, 0.03, X + 0.1, 5.05, 0.07, '#e0b44c'); c('vcol', 0.07, 0.62, 0.03, X + 0.1, 4.95, 0.07, '#e0b44c'); }
  prPlano(g, K, goypPano(0.8, 1.2, P => { P.Q(0, 0, 0.8, 1.2, '#e9e5d6'); P.Q(0.07, 0.07, 0.66, 1.06, '#5d8bb0'); P.Q(0.12, 0.12, 0.56, 0.96, '#efe9d8'); P.forma([[0.4, 0.3], [0.36, 0.7], [0.44, 0.7]], '#5b7a3c'); for (let i = 0; i < 6; i++) { const a = i * 1.05; P.forma([[0.4, 0.8], [0.4 + Math.cos(a - 0.4) * 0.14, 0.8 + Math.sin(a - 0.4) * 0.16], [0.4 + Math.cos(a) * 0.2, 0.8 + Math.sin(a) * 0.22], [0.4 + Math.cos(a + 0.4) * 0.14, 0.8 + Math.sin(a + 0.4) * 0.16]], '#fdfcf6'); } P.Q(0.37, 0.77, 0.06, 0.06, '#d9a93a'); }, 90), 0.8, 1.2, 28, 4.95, 0.05);
}
/* cara do Malecón, cara de arriba, traseira e as ás */
function hogarLados(L) {
  const H = HOGAR, fila = (a, b, ys, paso, o = {}) => { const K = obraCara(a, b), n = Math.max(1, Math.floor((K.L - 1.2) / paso)), p = (K.L - 1.2) / n; ys.forEach((y, i) => { for (let k = 0; k < n; k++) if (!o.salta || !o.salta(i, k, n)) hogarVenta(L, K, 0.6 + (k + 0.5) * p, y, (k + i * 2) % 4 === 1 ? 2.2 : o.w || 1.5, 1.45, (i * 3 + k * 5 + (o.s || 0)) % 4); }); return K; };
  const E = fila([0, -H.pav], [0, 0], [1.75, 4.95], 3.3); hogarMiradoiro(L, E, 3, 13.5, 4, 12.4, 3); hogarMiradoiro(L, E, 17.5, 27, 18.4, 26, 1); hogarVenta(L, E, 15.5, 8.3, 1.2, 1.35, 2); hogarTerraza(L, E, H.terrazas.malecon[0], [[2.6, 1.9], [5.6, 1.1], [8.6, 1.9]]); hogarTerraza(L, E, H.terrazas.malecon[1], [[2.4, 1.9], [5, 1.1], [7.6, 1.9]]);
  const D = fila([H.u, -7], [H.u, -H.pav], [1.75, 4.95], 3.4, { s: 1 }); hogarMiradoiro(L, D, 4, 15, 5, 14, 2); hogarTerraza(L, D, H.terrazas.arriba[0].map(x => x - 7), [[3, 1.9], [6, 1.1], [9, 1.9]]);
  fila([H.u, -H.fondo], [0, -H.fondo], [1.7, 4.6, 7.5, 9.7].slice(0, 3), 3.4, { salta: (i, k, n) => k < 3 || k > n - 4 });
  const Y = [1.6, 4.5, 7.4, 10.3]; for (const [x0, z0, x1, z1] of [[-5.3, -45.1, 9.6, -33.5], [35, -45.8, 50.2, -34]]) { fila([x0, z0], [x0, z1], Y, 3.6, { s: 2 }); fila([x1, z1], [x1, z0], Y, 3.6, { s: 3 }); fila([x1, z0], [x0, z0], Y, 3.6, { s: 1 }); } fila([-5.3, -33.5], [0, -33.5], Y, 4, { w: 1.3 }); fila([46.7, -34], [50.2, -34], Y, 3, { w: 1.3 });
}
/* torre xirada: fuste de formigón, capacete de lousa con marcos brancos e agulla coa cruz */
function hogarTorre(L, g) {
  const H = HOGAR, [cx, cz, m] = H.torre, ang = 0.92, q = (r, i) => { const a = -ang + Math.PI / 4 + i * Math.PI / 2; return [cx + Math.cos(a) * r * 1.4142, cz + Math.sin(a) * r * 1.4142]; }, P = r => [3, 2, 1, 0].map(i => q(r, i)), y0 = 18.2;
  L.cal.add(colorize(obraPlanta(P(m), -1, y0), '#b3b3ae')); for (let y = 2.6; y < y0; y += 2.6) L.cal.add(colorize(obraPlanta(P(m + 0.012), y, y + 0.035), '#7f807c'));
  const lados = P(m).map((a, i, T) => obraCara(a, T[(i + 1) % 4])); lados.forEach((K, i) => { for (const y of [5, 8, 11, 14, 17]) { if (i % 2 && y === 5) continue; K.pon(L.fies, obraCadro(0.75, 1.15, (i + y) % 4, 4, K.L * (i % 2 ? 0.5 : 0.42), y - 0.3, 0.03)); K.pon(L.vcol, obraCaixa(0.9, 0.07, 0.1, K.L * (i % 2 ? 0.5 : 0.42), y - 0.92, 0.05), '#8e8e89'); } });
  hogarAnel(L.lousa, P(m), y0 - 0.05, P(m + 1.15), y0 + 1.15, '#b4bcc8'); hogarAnel(L.lousa, P(m + 1.15), y0 + 1.15, P(m - 0.55), y0 + 4.6, '#c4ccd8'); hogarAnel(L.lousa, P(m - 0.55), y0 + 4.6, P(0.02), y0 + 7.4, '#b4bcc8');
  P(m + 1.15).forEach((a, i, T) => { const K = obraCara(a, T[(i + 1) % 4]), x = K.L / 2, b = y0 + 1.25, hh = 3.3, S = (w0, w1, h0, h1) => [[-w0, h0], [w0, h0], [w1, h1], [-w1, h1]].map(v => new THREE.Vector2(...v)), s = new THREE.Shape(S(2.1, 0.75, 0, hh)); s.holes.push(new THREE.Path(S(1.72, 0.5, 0.3, hh - 0.32).reverse()));
    const c = new THREE.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: false }); c.translate(x, b, -1.65); K.pon(L.cal, c, '#e4e5e1'); const f = new THREE.ShapeGeometry(new THREE.Shape(S(1.75, 0.52, 0.28, hh - 0.3))); f.translate(x, b, -1.25); K.pon(L.vcol, f, '#59606a'); K.pon(L.vcol, obraCaixa(0.8, 1.7, 0.06, x, b + 1.3, -1.2), '#2d3338');
    for (const y of [0.55, 0.95]) K.pon(L.vcol, obraCaixa(3, 0.05, 0.05, x, b + y, -0.12), '#e8e9e6'); for (let u = -1.4; u <= 1.41; u += 0.35) K.pon(L.vcol, obraCaixa(0.05, 0.7, 0.05, x + u, b + 0.6, -0.12), '#e8e9e6'); });
  const cor = '#2a2c2e', top = y0 + 7.3, p = (sx, sy, sz, y) => L.vcol.add(colorize(xform(boxGeo(sx, sy, sz), cx, y, cz, ang), cor)); p(0.06, 1.7, 0.06, top + 0.75); p(0.7, 0.06, 0.06, top + 1.15); { const e = new THREE.SphereGeometry(0.14, 8, 6); e.translate(cx, top + 0.25, cz); L.vcol.add(colorize(e, cor)); }
}
/* pavillón baixo e longo que sae cara a arriba */
function hogarPavillon(L) {
  const H = HOGAR, P = hogarRect(47, -6, 88, 0), n = 11; L.cal.add(colorize(obraPlanta(P, -1, 3.3), '#b8b0a1')); hogarAnel(L.lousa, hogarRect(46.7, -6.4, 88.4, 0.4), 3.25, hogarRect(47.2, -3.1, 87.9, -2.9), 4.9, H.cor.lousa); L.vcol.add(colorize(obraPlanta(hogarRect(46.7, -6.4, 88.4, 0.4), 3.15, 3.28), '#a59c8d'));
  for (const K of [obraCara([47, 0], [88, 0]), obraCara([88, -6], [47, -6])]) for (let i = 0; i < n; i++) hogarVenta(L, K, 2 + i * 3.7, 1.75, 1.5, 1.3, (i * 3) % 4);
}

/* ---------- peche: zócolo de cachote e laxas, postes de granito e reixa; e o muro ocre do Malecón ---------- */
function hogarPeche(A, M, W) {
  const H = HOGAR, F = H.F, w = obraPon(W), k = H.cor.negro;
  const tramo = (a, b, o = {}) => { const T = caneTramo(a, b), n = Math.max(1, Math.round(T.l / 4.4)), p = T.l / n; for (let i = 0; i < n; i++) { const [x, z] = T.at((i + 0.5) * p), c = (lote, sx, sy, sz, dx, y, dz, cor, t) => w(lote, obraCaixa(sx, sy, sz, dx, y, dz, t), x, z, cor, T.ry);
      c(M.ocre, p, 0.7, 0.46, 0, 0.1, 0, '#d9cfbd', [2, 2]); c(M.laxe, p, 0.72, 0.38, 0, 0.8, 0, '#ffffff', [1.8, 1.8]); c(M.pedra, p, 0.08, 0.46, 0, 1.2, 0, '#a7a39a', [2, 2]);
      for (const y of [1.36, 2.55, 2.8]) c(A.vcol, p - 0.3, 0.05, 0.05, 0, y, 0, k); const m = Math.round((p - 0.4) / 0.155), v = i2 => -p / 2 + 0.2 + (i2 + 0.5) * (p - 0.4) / m; for (let j = 0; j < m; j++) c(A.vcol, 0.024, j % 2 ? 1.85 : 1.6, 0.024, v(j), j % 2 ? 2.2 : 2.06, 0, k);
      for (const s of [-1, 1]) { const q = new THREE.TorusGeometry(0.34, 0.018, 4, 18); q.translate(s * p * 0.24, 2.05, 0); w(A.vcol, q, x, z, k, T.ry); const e = new THREE.TorusGeometry(0.13, 0.014, 4, 12); e.translate(s * p * 0.24, 2.05, 0); w(A.vcol, e, x, z, k, T.ry); } }
    for (let i = o.sen0 ? 1 : 0; i <= n; i++) { if (o.sen1 && i === n) break; hogarPoste(M, w, ...T.at(i * p), 2.65, 0.44, T.ry); } const [mx, mz] = T.at(T.l / 2); addOBB(mx, mz, T.l / 2, 0.23, T.ry, 8.1, 'reixa'); };
  const f = q => F.pt(...q), [c0, c1] = H.cancela, P = [[151, -160.5], [158.5, -157.9], [164.5, -157.3], [170.5, -159.2], f([12, 11.8])]; for (let i = 1; i < P.length; i++) tramo(P[i - 1], P[i], { sen0: i > 1 });
  tramo(P[4], f([c0 - 0.3, 12]), { sen0: 1, sen1: 1 }); tramo(f([c1 + 0.3, 12]), f([52, 12]), { sen0: 1 }); tramo(f([52, 12]), f([52, 0.4]), { sen0: 1 });
  // cancela aberta, entre dous postes altos, co arco de ferro
  for (const x of [c0 - 0.25, c1 + 0.25]) { const [a, b] = f([x, 12]); hogarPoste(M, w, a, b, 3.35, 0.6, F.rot); addOBB(a, b, 0.32, 0.32, F.rot, 8.5, 'poste'); }
  { const m = (c0 + c1) / 2, l = c1 - c0, pn = obraPon(F), c = (sx, sy, sz, x, y, z, ry = 0) => pn(A.vcol, obraCaixa(sx, sy, sz, 0, y, 0), x, z, k, ry); for (const y of [2.72, 2.95]) c(l, 0.05, 0.05, m, y, 12); for (let i = 0; i < 22; i++) c(0.022, i % 2 ? 0.5 : 0.38, 0.022, c0 + (i + 0.5) * l / 22, 2.95, 12); addTeito([f([c0, 11.9]), f([c1, 11.9]), f([c1, 12.1]), f([c0, 12.1])], 2.65, 3.2);
    for (const [x, s] of [[c0 + 0.08, 1], [c1 - 0.08, -1]]) { const lo = l / 2 - 0.12; c(0.05, 0.7, lo, x, 0.45, 12 - lo / 2 - 0.1); for (const y of [0.1, 1.5, 2.5]) c(0.05, 0.06, lo, x, y, 12 - lo / 2 - 0.1); for (let i = 0; i <= 9; i++) c(0.03, 2.4, 0.03, x, 1.3, 12 - 0.1 - i * lo / 9); const q = new THREE.TorusGeometry(0.4, 0.02, 4, 18); q.rotateY(Math.PI / 2); q.translate(0, 1.95, 0); pn(A.vcol, q, x, 12 - lo / 2 - 0.1, k); const [a, b] = f([x, 12 - lo / 2 - 0.1]); addOBB(a, b, lo / 2, 0.06, F.rot + Math.PI / 2, 7.6, 'reixa'); } }
  // muro do Malecón: cachote ocre e tella de lousa
  hogarMuro(M, A, w, H.malecon, 2.15, 0.42); hogarMuro(M, A, w, H.muro, 2, 0.4); hogarMuro(M, A, w, [H.leste[0], H.leste[1]], 2, 0.38); hogarMuro(M, A, w, [H.leste[2], H.leste[3]], 2, 0.38);
  { const v = f([-5.3, -45]), u = f([49.5, -45.6]); hogarMuro(M, A, w, [H.leste[0], u], 2, 0.38); }
}
function hogarPoste(M, w, x, z, h, s, ry) { w(M.pedra, obraCaixa(s, h + 0.4, s, 0, h / 2 - 0.2, 0, [2, 2]), x, z, '#b7b1a5', ry); w(M.pedra, obraCaixa(s + 0.12, 0.12, s + 0.12, 0, h + 0.05, 0, [2, 2]), x, z, '#c3beb3', ry); }
function hogarMuro(M, A, w, P, h, e) {
  let s = 0; for (let i = 1; i < P.length; i++) { const T = caneTramo(P[i - 1], P[i]), n = Math.max(1, Math.ceil(T.l / 6)), p = T.l / n;
    for (let j = 0; j < n; j++) { const [x, z] = T.at((j + 0.5) * p), c = obraCaixa(p + e * 0.55, h + 0.6, e, 0, h / 2 - 0.3, 0, [2.6, 2.6]), u = c.attributes.uv; for (let q = 0; q < u.count; q++) u.setX(q, u.getX(q) + s / 2.6); s += p; w(M.ocre, c, x, z, '#ffffff', T.ry); for (const [d, a] of [[-1, 0.3], [1, -0.3]]) { const q = boxGeo(p + e * 0.6, 0.05, e * 0.72, [1.2, 1.2]); q.rotateX(-a); q.translate(0, h + 0.07, d * e * 0.31); w(M.lousa, q, x, z, '#b9c0ca', T.ry); } }
    const [mx, mz] = T.at(T.l / 2); addOBB(mx, mz, T.l / 2 + e * 0.25, e / 2 + 0.05, T.ry, 5 + h, 'muro'); }
}

/* ---------- diante: beirarrúa ancha de lousa, camiño, parterres e flores ---------- */
function hogarXardin(A, scene, W) {
  const H = HOGAR, F = H.F, f = q => F.pt(...q), of = k => ({ polygonOffset: true, polygonOffsetFactor: k, polygonOffsetUnits: k }), pon = obraPon(F), [c0, c1] = H.cancela;
  chanCosta(W, [[150.4, -158.9], [169.3, -152.4], [174.4, -148.6], [202, -180.6], [211.5, -191.2], f([52, 12.3]), f([12, 12.1]), [170.5, -158.9], [164.5, -157], [158.5, -157.6], [151, -160.2]], A.paving, 0.07, 4, 4);
  const lousa = P => chanCosta(W, P.map(f), A.paving, 0.07, 4, 3); lousa([[c0, 12], [c1, 12], [27.6, 0], [18.6, 0], [18.6, 4]]); lousa([[-1.2, 1.4], [18.6, 1.4], [18.6, 0], [-1.2, 0]]); lousa([[27.6, 0], [27.6, 1.4], [51.6, 1.4], [51.6, 0]]); lousa([[-1.6, 1.4], [0, 1.4], [0, -33.5], [-1.6, -33.5]]); lousa([[-7.2, -31], [-1.6, -31], [-1.6, -33.4], [-5.4, -33.4], [-5.4, -45.2], [-7.2, -45.2]]);
  // herba dos parterres
  chanCosta(W, [f([12, 11.8]), f([c0, 11.8]), f([18.6, 4]), f([18.6, 1.4]), f([-1.6, 1.4]), f([-1.6, -31]), [131, -167.2], [151, -160.3], [158.5, -157.9], [164.5, -157.3], [170.5, -159.2]], A.park, 0.04, 10, 5); chanCosta(W, [[c1, 11.8], [51.8, 11.8], [51.8, 1.4], [27.6, 1.4], [27.4, 0.4]].map(f), A.park, 0.04, 10, 5);
  // beiras de granito, sebes recortadas, roseiras e arbustos
  const verde = (a, b) => new THREE.Color().setHSL(0.24 + a * 0.05, 0.42, 0.19 + b * 0.06).convertSRGBToLinear(), mata = (u, v, r, tipo = 'mata', c = verde(cenHash(u, v), cenHash(v, u)), sy = r) => { const [x, z] = f([u, v]); arbore(tipo, x, terrainH(x, z) + sy * 0.55, z, r, u * 3 + v, c, sy); };
  const sebe = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 0.55); for (let i = 0; i <= n; i++) mata(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), 0.42, 'mata', verde(0.3, cenHash(i, l) * 0.5), 0.42); };
  sebe([17.2, 10.8], [17.2, 4.2]); sebe([17.2, 4.2], [4, 4.2]); sebe([23.6, 10.2], [28.4, 2.8]); sebe([29.4, 2.8], [50.5, 2.8]); sebe([31, 6.6], [49, 6.6]);
  const FL = [[0.86, 0.12, 0.2], [0.93, 0.55, 0.68], [0.95, 0.88, 0.8], [0.9, 0.62, 0.1]]; for (let i = 0; i < 34; i++) { const d = i < 14, u = d ? 3 + i * 1.05 : 30 + (i - 14) * 1.02, v = (d ? 6.2 : 9.6) + (cenHash(i, 3) - 0.5) * 1.6; mata(u, v, 0.45 + cenHash(i, 5) * 0.3, 'matafl', new THREE.Color(...FL[i % 4])); }
  for (const [u, v, r] of [[8, 10.2, 1.3], [3.2, 9.4, 1.1], [13.6, 9.6, 1], [42, 10.4, 1.7], [44.4, 9.8, 1.5], [35, 10.3, 0.9], [48.8, 4.6, 1.2], [-3, -4, 1.1], [-4, -14, 1.3], [-3.6, -22, 1.2]]) mata(u, v, r);
  for (const [u, v, t, s] of [[-6.5, -9, 'salgueiro', 0.62], [-8, -18, 'magnolio', 0.8], [-9.5, -27, 'ameneiro', 0.8], [43.4, 8.6, 'magnolio', 0.62]]) hogarArbore(...f([u, v]), t, s);
  // bancos do xardín
  for (const [u, v, r] of [[10, 2.2, 0], [37, 2.1, 0]]) { const [x, z] = f([u, v]); graniteBench(scene, x, z, F.rot + r); }
  // árbores novas da beirarrúa, nos seus cadros de adoquín
  for (const [x, z] of [[176, -158.6], [187.4, -171], [198.8, -183.2]]) { pon(A.cobble, obraCaixa(1.3, 0.05, 1.3, 0, 0.07, 0, [2, 2]), ...F.inv(x, z)); hogarArbore(x, z, 'platano', 0.6); }
}
function hogarArbore(x, z, tipo, s, sy = s * 1.02) { const a = cenHash(x, z, 1), b = cenHash(x, z, 2), c = new THREE.Color().setHSL(0.22 + a * 0.07, 0.42, 0.3 + b * 0.08).convertSRGBToLinear(); if (ARB_TON[tipo]) ARB_TON[tipo](c, a, b); arbore(tipo, x, terrainH(x, z), z, s, a * 6.28, c, sy); addCircCol(x, z, 0.28 * s, 9, 'arbore'); }

/* ---------- a horta de atrás: herba, camiños, pavillón de oito lados, sebe en rectángulo e árbores ---------- */
function hogarHorta(A, scene, W) {
  const H = HOGAR, w = obraPon(W), [cx, cz] = H.cenador; (G.ocosTarde = G.ocosTarde || []).push(H.horta, [[95, -172], [136.3, -229.5], H.F.pt(50, -46), H.F.pt(-6, -46), H.F.pt(0, 0), [151, -160]]);
  chanCosta(W, H.horta, A.park, 0.035, 10, 6); chanCosta(W, [[95, -172.2], [136.3, -229.5], H.F.pt(50, -46), H.F.pt(-7.2, -45.6), H.F.pt(-7.2, -31), [131, -167.6], [113.3, -171.7], [101.4, -172.2]], A.park, 0.035, 10, 6);
  const cam = (P, l = 1.5) => { const s = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / d * l / 2, (b[0] - a[0]) / d * l / 2]; return [[p[0] + n[0], p[1] + n[1]], [p[0] - n[0], p[1] - n[1]]]; }); for (let i = 1; i < s.length; i++) chanCosta(W, [s[i - 1][0], s[i][0], s[i][1], s[i - 1][1]], A.gravel, 0.06, 4, 4); };
  cam([[31, -213.6], [44, -218.2], [57, -223]]); cam([[74.6, -223], [84, -219.8], [93.2, -216.7], [106, -212], [118.6, -207.9]], 1.7); cam([[64, -234], [61.3, -241.9], [59.7, -260.2]]); cam([[118.6, -207.9], [117.6, -199], H.F.pt(-8, -48), H.F.pt(-7.6, -40), H.F.pt(-6.4, -31)], 1.8);
  chanCosta(W, [[55.8, -262], [62, -261.6], [62.2, -268], [56, -266]], A.paving, 0.07, 4, 4);
  // pavillón: chan, oito piares, tellado gris de chapa con costelas e lanterna
  const R0 = 8.4, O = r => Array.from({ length: 8 }, (_, i) => { const a = -(i + 0.5) * Math.PI / 4; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; }); rixido(A, scene, W, cx, cz, L => {
    L.concrete.add(obraPlanta(O(7.6), -0.4, 0.14)); hogarAnel(L.vcol, O(R0), 2.95, O(0.7), 5.3, '#8b9094'); hogarAnel(L.vcol, O(R0 - 0.05).reverse(), 2.9, O(0.7).reverse(), 5.2, '#6b625a'); L.vcol.add(colorize(obraPlanta(O(R0 + 0.04), 2.78, 2.95), '#6f7579')); hogarAnel(L.vcol, O(0.9), 5.25, O(0.05), 5.95, '#767c80');
    O(R0).forEach(([x, z], i) => { const p = [new THREE.Vector3(x, 3, z), new THREE.Vector3(lerp(cx, x, 0.08), 5.34, lerp(cz, z, 0.08))], d = p[0].distanceTo(p[1]), g = boxGeo(0.12, 0.08, d), m = new THREE.Matrix4().lookAt(p[0], p[1], new THREE.Vector3(0, 1, 0)); m.setPosition(p[0].clone().add(p[1]).multiplyScalar(0.5)); g.applyMatrix4(m); L.vcol.add(colorize(g, '#a2a7aa')); });
    O(7).forEach(([x, z]) => { L.pedra.add(colorize(obraCaixa(0.4, 2.9, 0.4, x, 1.42, z, [2, 2]), '#b7b1a5')); addCircCol(x, z, 0.26, 7.9, 'piar'); });
    for (let i = 0; i < 8; i++) if (i % 2) { const [a, b] = [O(6.4)[i], O(6.4)[(i + 1) % 8]], x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, r = Math.atan2(cx - x, cz - z); L.wood.add(xform(boxGeo(2.6, 0.09, 0.5), x, 0.6, z, r)); for (const s of [-1, 1]) L.pedra.add(colorize(xform(boxGeo(0.3, 0.42, 0.42), x + Math.cos(r) * s, 0.34, z - Math.sin(r) * s, r), '#a9a498')); addOBB(x, z, 1.3, 0.27, r, 5.65, 'banco'); G.seats.push({ x, z, yaw: r, y: 0.14, sit: true }); } });
  addSWRect(cx - 6.6, cz - 6.6, cx + 6.6, cz + 6.6, 0.14); addTeito(O(R0), 2.8, 3.1); addTeito(O(R0 * 0.62), 3.1, 4.3); addTeito(O(R0 * 0.3), 4.3, 5.4); pushLamp({ x: cx, y: 2.7, z: cz });
  // sebe en rectángulo co seu macizo de rosas, e a pérgola branca do fondo
  { const P = [[85.1, -206.5], [90.2, -213.6], [102.2, -205.1], [97.1, -198]], c = new THREE.Color(0.05, 0.12, 0.035); P.forEach((a, i) => { const b = P[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 0.75); for (let j = 0; j < n; j++) { if (i === 3 && Math.abs(j - n / 2) < 1.6) continue; arbore('mata', lerp(a[0], b[0], j / n), 0.42 + terrainH(...a), lerp(a[1], b[1], j / n), 0.62, j + i, c, 0.62); } }); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; arbore('matafl', 93.6 + Math.cos(a) * 3, 0.3, -205.8 + Math.sin(a) * 2.4, 0.5, i, new THREE.Color(...[[0.86, 0.12, 0.2], [0.95, 0.85, 0.8], [0.93, 0.5, 0.65]][i % 3]), 0.5); } }
  graniteBench(scene, 79, -219.2, 2.8); graniteBench(scene, 46, -221, 0.35); graniteBench(scene, 62.8, -252, 1.6);
  for (const [i, [x, z]] of [[29.6, -206.9], [32.5, -198.8], [30.2, -185.9], [33.4, -180.7], [39.8, -244.2], [54.2, -233.1], [72.2, -254.8], [75.8, -250.2], [78.4, -268.4], [77.6, -238.4], [69.9, -245.6], [88.6, -246.5], [96.2, -252.3], [104, -256.2], [101, -243.6], [107, -235.1], [110.7, -252.3], [65.3, -206.4], [56.7, -189.4], [64, -196.2], [74.6, -199], [80.8, -212.6], [87.4, -190.6], [30, -230], [47, -209], [48, -182], [66, -183], [40, -193], [99, -224], [116, -233], [90, -262], [52, -248]].entries()) { const fr = i % 3 === 2, t = i < 16 && i > 9 ? ['cedro', 'magnolio', 'carballo'][i % 3] : fr ? 'florida' : ['carballo', 'castineiro', 'ameneiro', 'bidueiro'][i % 4]; hogarArbore(x, z, t, fr ? 0.6 : 0.72 + cenHash(i, 4) * 0.5); }
}
