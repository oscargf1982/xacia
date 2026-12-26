'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Glorieta Pablo Iglesias, na Praza da Estación:
   a fonte de aceiro corten na súa illa (escultura aos ferroviarios, xardineiras
   e busto), o quiosco de Dona Herminia na beirarrúa de enfronte e os catro
   edificios que a pechan. Segundo fotos; os rótulos son inventados.
   Marco GLORIETA: u ao longo da illa cara á estación, v cara ao sur; (0, 0) é o centro da fonte.
   ========================================================== */
const GLORIETA = {
  F: makeFrame(749.24, -608.12, -0.29),
  illa: [-15.6, -2.9, 13.4, 2.1],
  fonte: { pozo: [7.2, 2.7], pia: [5.6, 1.16], corpo: [4.7, 0.66] },
  quiosco: [2, 9.05],
  // plantas dos edificios en (u, v): baixo e corpo voado
  hostal: { baixo: [[-4, 12], [10.4, 12], [13.2, 14.8], [13.9, 26.6], [13.6, 36.8], [-4, 36.8]], alto: [[-4, 11.2], [10.4, 11.2], [11.8, 11.58], [12.82, 12.6], [13.2, 14], [13.9, 26.6], [13.6, 36.8], [-4, 36.8]], H: 16.2, g: 3.7, n: 4 },
  recanto: { baixo: [[-11.2, 14.3], [-10.7, 13], [-9.4, 12.5], [-4, 12.3], [-4, 33.6], [-11.7, 33.6]], alto: [[-11.2, 13.3], [-10.67, 12.03], [-9.4, 11.5], [-4, 11.5], [-4, 33.6], [-11.7, 33.6]], H: 17.4, g: 3.7, n: 4 },
  amarela: { a: [738.1, -627.5], b: [749.9, -622.8], P: [[738.1, -627.5], [749.9, -622.8], [755.1, -638], [744.2, -642.5]], H: 19.4, g: 4.4, n: 5 },
  hotel: { a: [749.9, -622.8], b: [761, -618.9], P: [[749.9, -622.8], [761, -618.9], [764.7, -634.1], [755.1, -638]], H: 19.4, g: 4.4, n: 5 },
};
/* a construción vella dos edificios e da fonte gastaba estas tiradas do azar: sen elas cambiaría o resto da vila */
const prazaTiradas = n => { for (let i = 0; i < n; i++) R(); };
function prazaLandmarks() {
  const S = LM.station; if (!S) return;
  const meus = [GLORIETA.hostal.baixo, GLORIETA.recanto.baixo].map(P => P.map(p => GLORIETA.F.pt(...p))).concat([GLORIETA.amarela.P, GLORIETA.hotel.P]);
  for (const b of OSM.bldgs) { const c = polyCentroid(b.p); if (Math.hypot(c[0] - 750, c[1] + 606) < 60 && meus.some(P => inPoly(c[0], c[1], P))) b.modelo = 1; }
  for (const [x0, z0, x1, z1, n] of [[275, -29, 301.5, -3, 'Hostal'], [275, -73, 303.5, -48, 'Hotel']]) { const P = frameRectPoly(S, x0, z0, x1, z1); reserve(P, n); (G.noTrees = G.noTrees || []).push(P); }
}

/* ---------- edificios ---------- */
function buildPrazaEdificios(B, scene) {
  const vila = _rng; _rng = mulberry32(6120); const W = { ox: 0, oz: 0, rot: 0, pt: (x, z) => [x, z], inv: (x, z) => [x, z] }, F = GLORIETA.F;
  const M = { cal: new Batch(std({ map: obraRecebo(), color: new THREE.Color(1.14, 1.13, 1.1), vertexColors: true, roughness: 0.95 })), fies: new Batch(sanpFiestras(), { cast: false }) }, A = Object.assign({}, B, M), at = p => F.pt(...p);
  rixido(A, scene, W, ...at([3, 10]), (L, g) => prazaHostal(L, g)); rixido(A, scene, W, ...at([-8, 10]), (L, g) => prazaRecanto(L, g));
  rixido(A, scene, W, 744, -624, (L, g) => prazaAmarela(L, g)); rixido(A, scene, W, 755.5, -620, (L, g) => prazaHotel(L, g));
  for (const k in M) M[k].build(scene); _rng = vila; prazaTiradas(29332);
}
const prCx = (L, K) => (lote, sx, sy, sz, x, y, z, cor) => K.pon(L[lote], obraCaixa(sx, sy, sz, x, y, z, [4, 4]), cor);
const prPlano = (g, K, mat, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(x, y, z).applyMatrix4(K.M), mat); m.receiveShadow = true; g.add(m); return m; };
/* corpo dun edificio: baixo, corpo voado e tellado; colisión en caixa */
function prVolume(L, baixo, alto, o) {
  L.cal.add(colorize(obraPlanta(baixo, -1.5, o.g + 0.05), o.corB || '#8f8a80')); L.cal.add(colorize(obraPlanta(alto, o.g, o.H), o.cor));
  L.vcol.add(colorize(obraPlanta(alto, o.H, o.H + 0.22), '#7b7468'));
}
/* fila de fiestras: `xs` = [x, ancho, clase]; a clase escolle a persiana do atlas */
function prFiestras(L, K, o, xs, z = 0.03) {
  const c = prCx(L, K), fh = (o.H - o.g) / o.n;
  for (let i = 0; i < o.n; i++) xs.forEach(([x, w, k = 0], j) => { const y = o.g + (i + 0.54) * fh; c('vcol', w + 0.18, 1.72, 0.06, x, y, z, '#d9d9d4'); const m = Math.max(1, Math.round(w / 1.15)); for (let q = 0; q < m; q++) K.pon(L.fies, obraCadro(w / m - 0.05, 1.54, (i * 5 + j * 3 + q + k) % 6, 6, x - w / 2 + (q + 0.5) * w / m, y, z + 0.05)); c('vcol', w + 0.28, 0.07, 0.16, x, y - 0.89, z + 0.05, '#c4c0b6'); if (o.reixa) c('vcol', w, 0.05, 0.03, x, y + 0.36, z + 0.06, '#e2e2de'); });
}
/* esquina redonda acristalada: unha volta de vidro por andar */
function prMirador(g, L, C, R, t0, o, azul) {
  const c = cnv(384, 160), x = c.getContext('2d'), e = cnv(384, 160), y = e.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0, 0, 384, 160); x.fillStyle = '#e4e4df'; x.fillRect(0, 0, 384, 160);
  for (let k = 0; k < 5; k++) for (const [b, h] of [[8, 30], [42, 66]]) { const v = x.createLinearGradient(0, b, 0, b + h); v.addColorStop(0, '#93a4ab'); v.addColorStop(1, '#55666f'); x.fillStyle = v; x.fillRect(k * 76.8 + 4, b, 69, h); y.fillStyle = k % 2 ? 'rgba(255,214,150,.75)' : 'rgba(255,214,150,.2)'; y.fillRect(k * 76.8 + 4, b, 69, h); }
  if (azul) for (let k = 0; k < 5; k++) { x.fillStyle = '#4f79b4'; x.fillRect(k * 76.8 + 4, 114, 69, 36); }
  const mat = nightMat(std({ map: toTex(c, false), emissiveMap: toTex(e, false), emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.3 }), 0, 0.5), fh = (o.H - o.g) / o.n, [cx, cz] = GLORIETA.F.pt(...C);
  for (let i = 0; i < o.n; i++) { const w = new THREE.CylinderGeometry(R + 0.06, R + 0.06, fh - 0.5, 14, 1, true, t0, Math.PI / 2); w.translate(cx, o.g + i * fh + fh / 2 + 0.1, cz); g.add(new THREE.Mesh(w, mat)); const b = new THREE.CylinderGeometry(R + 0.14, R + 0.14, 0.4, 14, 1, false, t0, Math.PI / 2); b.translate(cx, o.g + i * fh + 0.18, cz); L.vcol.add(colorize(b, azul ? '#d3a19f' : '#dadbd5')); }
}
function prColision(P, H, tag) { const u = P.map(p => p[0]), v = P.map(p => p[1]), a = Math.min(...u), b = Math.max(...u), c = Math.min(...v), d = Math.max(...v), [x, z] = GLORIETA.F.pt((a + b) / 2, (c + d) / 2); addOBB(x, z, (b - a) / 2, (d - c) / 2, GLORIETA.F.rot, H + 2, tag); }

/* hostal branco coas súas bandas rosas e a esquina redonda de cara á estación */
function prazaHostal(L, g) {
  const o = GLORIETA.hostal, F = GLORIETA.F, at = (u, v) => F.pt(u, v), rosa = '#c99492', fh = (o.H - o.g) / o.n; prVolume(L, o.baixo.map(p => at(...p)), o.alto.map(p => at(...p)), { ...o, cor: '#dfdedb', corB: '#6d5b4a' });
  // fachada á fonte: x medra cara ao poñente
  const K = obraCara(at(10.4, 11.2), at(-4, 11.2)), c = prCx(L, K), l = K.L; c('cal', 2.75, o.H - o.g, 0.05, 4.1, (o.H + o.g) / 2, 0.02, rosa); for (const x of [2.7, 5.5]) c('vcol', 0.05, o.H - o.g, 0.08, x, (o.H + o.g) / 2, 0.03, '#b9b5ae');
  prFiestras(L, K, { ...o, reixa: 1 }, [[1.35, 1.9, 1], [4.1, 1.9, 4], [8, 2, 0], [12.1, 2, 3]]);
  for (let i = 0; i < o.n; i++) { c('vcol', l - 5.5, 0.12, 0.05, (l + 5.5) / 2, o.g + i * fh + 0.12, 0.03, rosa); for (const x of [8, 12.1]) c('vcol', 2.35, 0.12, 0.1, x, o.g + (i + 0.54) * fh + 0.93, 0.05, rosa); } c('vcol', l, 0.2, 0.35, l / 2, o.g, 0.02, rosa); c('vcol', l + 0.3, 0.24, 0.4, l / 2, o.H, 0.05, '#d9d6cf');
  prMirador(g, L, [10.4, 14], 2.8, 1.281, o, true);
  // cara á estación e traseira
  { const E = obraCara(at(13.9, 26.6), at(13.2, 14)), d = prCx(L, E); prFiestras(L, E, { ...o, reixa: 1 }, [[2, 1.6, 2], [5.4, 1.6, 5], [8.8, 1.6, 0]]); d('cal', 2.4, o.H - o.g, 0.05, 5.4, (o.H + o.g) / 2, 0.02, rosa); d('vcol', E.L, 0.2, 0.3, E.L / 2, o.g, 0.02, rosa);
    prPlano(g, obraCara(at(13.9, 26.6), at(13.2, 14.8)), sanpBaixo(11.8, o.g, (Q, T, V) => { Q(0, 0, 11.8, o.g, '#6b4a34'); for (const x of [0.5, 4.2, 8]) { Q(x - 0.1, 0.35, 3.3, 2.75, '#3a2a20'); V(x, 0.45, 3.1, 2.55); } Q(0, 0, 11.8, 0.35, '#8b857a'); }, 48), 11.8, o.g, 5.9, o.g / 2, 0.06); }
  { const E = obraCara(at(13.6, 36.8), at(13.9, 26.6)); prFiestras(L, E, o, [[2.4, 1.5, 1], [7, 1.5, 3]]); }
  // baixo: escaparates escuros, portal de granito e o local pechado
  prPlano(g, obraCara(at(10.4, 12), at(-4, 12)), sanpBaixo(l, o.g, (Q, T, V) => { Q(0, 0, l, o.g, '#8b867d'); for (let k = 0; k < l; k += 1.2) Q(k, 0, 0.015, o.g, 'rgba(50,46,40,.4)'); Q(0, 0, 5.3, o.g, '#4a3527'); for (const x of [0.25, 2.8]) V(x, 0.4, 2.3, 2.6); T(ROTULOS.cafeteria, 2.7, 3.25, 0.34, '#e8d9b8', 4.8, 'rgba(255,220,160,.8)');
    Q(5.6, 0, 1.5, 2.8, '#2b2723'); V(5.72, 0.1, 1.26, 2.5, 'rgba(255,214,150,.7)'); T('HOSTAL', 6.35, 3.15, 0.3, '#2b2723', 1.5); Q(7.8, 0.5, 3, 2.6, '#33302c'); V(7.9, 0.6, 2.8, 2.4, 'rgba(255,214,150,.15)'); Q(9.25, 0.6, 0.08, 2.4, '#a5a29a'); Q(7.9, 2.2, 2.8, 0.08, '#a5a29a'); Q(11.6, 0, 2.2, 2.9, '#8f938f'); for (let k = 0; k < 2.9; k += 0.13) Q(11.6, k, 2.2, 0.02, '#6d706d'); }, 60), l, o.g, l / 2, o.g / 2, 0.05);
  // toldo vermello da esquina e bandeirola co nome
  { const E = obraCara(at(13.55, 21), at(13.2, 14.8)), t = boxGeo(6, 0.06, 1.7); t.rotateX(0.3); t.translate(3.1, 3.05, 0.9); E.pon(L.vcol, t, '#a3292c'); E.pon(L.vcol, obraCaixa(6, 0.3, 0.04, 3.1, 2.68, 1.7), '#a3292c'); }
  { const p = obraCara(at(11.9, 11.05), at(12.6, 10.35)), T = (txt, w, h, bg, fg, s) => nightMat(std({ map: textTex(txt, { w, h, bg, fg, size: s }), emissiveMap: textTex(txt, { w, h, bg: '#000', fg, size: s }), emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.6 }), 0.05, 0.9), dobre = (mat, w, h, y) => { prPlano(g, p, mat, w, h, 0.2, y, 0.02); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateY(Math.PI).translate(0.2, y, -0.02).applyMatrix4(p.M), mat); g.add(m); };
    dobre(T('HOSTAL', 256, 72, '#c9962c', '#3a1f16', 56), 1.5, 0.42, 6.6); const cv = cnv(80, 384), x = cv.getContext('2d'); x.fillStyle = '#efece4'; x.fillRect(0, 0, 80, 384); x.fillStyle = '#a3292c'; x.font = '800 54px "Barlow Condensed", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; [...ROTULOS.hostal.replace(/^HOSTAL /, '')].forEach((q, i, a) => x.fillText(q, 40, 30 + i * 324 / (a.length - 1))); dobre(std({ map: toTex(cv, false), roughness: 0.6 }), 0.55, 2.3, 5.2); p.pon(L.vcol, obraCaixa(1.3, 0.05, 0.05, 0.1, 6.36, 0), '#3a3c3e'); }
  prColision(o.baixo, o.H, 'hostal');
}
/* casa branca da esquina da rúa, co mirador redondo e o café do toldo crema */
function prazaRecanto(L, g) {
  const o = GLORIETA.recanto, F = GLORIETA.F, at = (u, v) => F.pt(u, v); prVolume(L, o.baixo.map(p => at(...p)), o.alto.map(p => at(...p)), { ...o, cor: '#d6dad3', corB: '#57534d' });
  const K = obraCara(at(-4, 11.5), at(-9.4, 11.5)), c = prCx(L, K); prFiestras(L, K, o, [[1.5, 1.5, 0], [4, 1.5, 3]]); c('vcol', 5.4, 0.2, 0.3, 2.7, o.g, 0.02, '#c9ccc5'); c('vcol', 5.6, 0.22, 0.4, 2.7, o.H, 0.05, '#c9ccc5'); prMirador(g, L, [-9.4, 13.3], 1.8, 2.852, o, false);
  { const E = obraCara(at(-11.2, 13.3), at(-11.7, 33.6)), d = prCx(L, E); prFiestras(L, E, o, [[2.2, 1.5, 1], [5.6, 1.5, 4], [9, 1.5, 0], [12.4, 1.5, 2], [15.8, 1.5, 5], [18.6, 1.5, 3]]); d('vcol', E.L, 0.2, 0.3, E.L / 2, o.g, 0.02, '#c9ccc5');
    prPlano(g, obraCara(at(-11.2, 14.4), at(-11.7, 33.6)), sanpBaixo(19.2, o.g, (Q, T, V) => { Q(0, 0, 19.2, o.g, '#6f6a62'); for (const x of [0.4, 3.7]) V(x, 0.5, 3, 2.5); Q(7.6, 0, 1.4, 2.7, '#4a3527'); for (const x of [10, 14.4]) { Q(x, 0, 3.6, 2.9, '#8d8f8b'); for (let k = 0; k < 2.9; k += 0.13) Q(x, k, 3.6, 0.02, '#70726f'); } }, 40), 19.2, o.g, 9.6, o.g / 2, 0.06); }
  const N = obraCara(at(-4, 12.3), at(-9.4, 12.5)); prPlano(g, N, sanpBaixo(5.4, o.g, (Q, T, V) => { Q(0, 0, 5.4, o.g, '#3a3835'); V(0.2, 0.5, 2.1, 2.7); V(3.3, 0.5, 1.9, 2.7); Q(2.45, 0, 0.7, 2.7, '#5b4636'); V(2.52, 0.9, 0.56, 1.7); }, 60), 5.4, o.g, 2.7, o.g / 2, 0.05);
  // toldo crema
  { const cv = textTex(ROTULOS.cafeteria, { w: 512, h: 48, bg: '#d8d0be', fg: '#7a3328', size: 34 }), t = boxGeo(5.6, 0.05, 3.1); t.rotateX(0.22); t.translate(2.8, 3.05, 1.5); N.pon(L.vcol, t, '#d8d0be'); prPlano(g, N, std({ map: cv, side: THREE.DoubleSide, roughness: 0.85 }), 5.6, 0.36, 2.8, 2.55, 3.03); for (const s of [0, 5.6]) { const q = new THREE.CylinderGeometry(0.02, 0.02, 3.1, 5); q.rotateX(Math.PI / 2 + 0.22); q.translate(s, 2.95, 1.5); N.pon(L.vcol, q, '#9a9c9a'); } addTeito([[-4, 9.3], [-9.6, 9.5], [-9.6, 12.5], [-4, 12.3]].map(p => at(...p)), 2.6, 3.45, at(-8, 10)); }
  prColision(o.baixo, o.H, 'hostal');
}
/* casa amarela con galerías brancas e baixo de vidro negro */
function prazaAmarela(L, g) {
  const o = GLORIETA.amarela, K = obraCara(o.a, o.b), c = prCx(L, K), l = K.L, fh = (o.H - o.g) / o.n, am = '#cdb37a'; prVolume(L, o.P, o.P, { ...o, cor: am, corB: '#77736b' }); c('cal', l + 0.5, o.H - o.g, 0.8, l / 2, (o.H + o.g) / 2, 0.4, am);
  const gal = (E, x, w, z) => { const d = prCx(L, E); d('cal', w, o.H - o.g - 0.3, 0.5, x, (o.H + o.g) / 2, z + 0.25, '#dfe0dc'); for (let i = 0; i < o.n; i++) for (const [dy, h, k] of [[0.36, 1.1, 1], [-0.66, 0.8, 4]]) { const m = 2; for (let q = 0; q < m; q++) E.pon(L.fies, obraCadro(w / m - 0.12, h, (i + q * 2 + k) % 6, 6, x - w / 2 + (q + 0.5) * w / m, o.g + (i + 0.5) * fh + dy, z + 0.52)); } };
  gal(K, 1.1, 2.2, 0.8); gal(K, 5.3, 2.5, 0.8); prFiestras(L, K, o, [[8.6, 1.35, 2], [11.3, 1.35, 5]], 0.82); c('vcol', l + 0.7, 0.24, 0.5, l / 2, o.H, 0.75, '#a9a69c');
  { const E = obraCara([744.2, -642.5], o.a), d = prCx(L, E); gal(E, E.L - 1.4, 2.4, 0); prFiestras(L, E, o, [[3, 1.4, 0], [7, 1.4, 3], [10.6, 1.4, 1]]); d('vcol', E.L, 0.24, 0.3, E.L / 2, o.H, 0.1, '#a9a69c'); }
  prPlano(g, K, sanpBaixo(l, o.g, (Q, T, V) => { Q(0, 0, l, o.g, '#a19c91'); Q(0, 0, 7.9, o.g, '#1f2123'); for (let k = 0; k < 4; k++) V(0.15 + k * 1.93, 0.35, 1.82, 3.7, 'rgba(255,214,150,.22)'); Q(0.15, 0.35, 7.6, 1.3, 'rgba(178,150,92,.55)'); for (let k = 0; k < o.g; k += 0.55) Q(8, k, l - 8, 0.02, 'rgba(60,56,50,.45)'); Q(8.6, 0, 2.3, 3.3, '#c2bcae'); Q(9, 0, 1.5, 2.3, '#26282a'); V(9.08, 0.1, 1.34, 2.1); Q(9, 2.3, 1.5, 0.08, '#c2bcae'); Q(9.05, 2.38, 1.4, 0.5, '#26282a'); }, 60), l, o.g, l / 2, o.g / 2, 0.05);
  { const e = new THREE.CircleGeometry(0.72, 16, 0, Math.PI); e.translate(9.75, 2.38, 0.08); K.pon(L.vcol, e, '#33414a'); }
  obraMuroCol({ pt: (x, z) => [x, z] }, o.a, o.b, 16, o.H + 2, 'hotel');
}
/* hotel gris de paneis escuros, co nome en vertical e balcóns redondos na esquina */
function prazaHotel(L, g) {
  const o = GLORIETA.hotel, K = obraCara(o.a, o.b), c = prCx(L, K), l = K.L, fh = (o.H - o.g) / o.n, gris = '#a2a5a8', esc = '#3b3f45'; prVolume(L, o.P, o.P, { ...o, cor: gris, corB: '#a8a59d' }); c('cal', l, o.H - o.g, 0.8, l / 2, (o.H + o.g) / 2, 0.4, gris); c('vcol', l + 0.2, 0.3, 0.1, l / 2, o.g + 0.15, 0.84, esc); c('vcol', l + 0.3, 0.3, 0.5, l / 2, o.H, 0.7, esc);
  const cols = (E, xs, z) => { const d = prCx(L, E); for (const x of xs) { d('vcol', 1.95, o.H - o.g - 0.5, 0.06, x, (o.H + o.g) / 2, z, esc); for (let i = 0; i < o.n; i++) { const y = o.g + (i + 0.5) * fh; d('vcol', 1.75, 2.35, 0.08, x, y, z + 0.03, '#dcdedd'); for (const s of [-1, 1]) for (const [dy, h] of [[0.42, 1.25], [-0.72, 0.85]]) E.pon(L.fies, obraCadro(0.8, h, (i * 3 + (s > 0) + (h > 1 ? 0 : 1) + (x | 0)) % 6, 6, x + s * 0.42, y + dy, z + 0.08)); } } };
  cols(K, [1.7, 4.4, 9], 0.83); { const E = obraCara(o.b, [764.7, -634.1]); cols(E, [4.4, 7.4, 10.4, 13.4], 0.03); prCx(L, E)('vcol', E.L, 0.3, 0.3, E.L / 2, o.H, 0.1, esc);
    prPlano(g, E, sanpBaixo(E.L, o.g, (Q, T, V) => { Q(0, 0, E.L, o.g, '#aaa79f'); for (let k = 0; k < o.g; k += 0.55) Q(0, k, E.L, 0.02, 'rgba(60,56,50,.4)'); Q(5.2, 0, 3, 3, '#33363a'); V(5.3, 0.1, 2.8, 2.7, 'rgba(255,224,170,.8)'); T('HOTEL', 6.7, 3.5, 0.6, '#33363a', 3, 'rgba(200,225,255,.9)'); for (const x of [1.6, 9.6, 12.4]) { Q(x - 0.08, 0.9, 1.9, 2.3, '#e2e2de'); V(x, 0.98, 1.74, 2.1); } }, 48), E.L, o.g, E.L / 2, o.g / 2, 0.05); }
  // nome en vertical
  { const h = 11, cv = cnv(96, 960), e = cnv(96, 960), T = [...ROTULOS.hotel]; for (const [k, bg, fg] of [[cv, '#c3c6c8', '#4a4f56'], [e, '#000', '#9fc4ea']]) { const x = k.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, 96, 960); x.fillStyle = fg; x.font = '600 64px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; T.forEach((q, i) => x.fillText(q, 48, 50 + i * 860 / (T.length - 1))); } prPlano(g, K, nightMat(std({ map: toTex(cv, false), emissiveMap: toTex(e, false), emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.7 }), 0, 0.8), 1.1, h, 6.7, o.g + 1.4 + h / 2, 0.86); }
  prPlano(g, K, sanpBaixo(l, o.g, (Q, T, V) => { Q(0, 0, l, o.g, '#aaa79f'); for (let k = 0; k < o.g; k += 0.55) Q(0, k, l, 0.02, 'rgba(60,56,50,.4)'); for (let k = 0; k < l; k += 1.1) Q(k, 0, 0.015, o.g, 'rgba(60,56,50,.25)'); Q(0, 0, l, 0.5, '#8f8b82'); for (const x of [1, 4.5, 8.4]) { Q(x - 0.1, 0.85, 2.1, 2.7, '#e2e2de'); for (const a of [0, 1]) for (const [b, h] of [[0.93, 1.1], [2.1, 1.35]]) V(x + a * 0.97, b, 0.92, h); } }, 60), l, o.g, l / 2, o.g / 2, 0.05);
  // balcóns redondos con letras
  const [bx, bz] = [o.b[0] - 0.2, o.b[1] + 0.1]; for (let i = 0; i < o.n; i++) { const y = o.g + i * fh, s = new THREE.CylinderGeometry(1.7, 1.7, 0.16, 20); s.translate(bx, y + 0.08, bz); L.vcol.add(colorize(s, '#c9cbca')); for (const h of [0.45, 0.8, 1.1]) { const t = new THREE.TorusGeometry(1.66, 0.022, 4, 24); t.rotateX(Math.PI / 2); t.translate(bx, y + h, bz); L.vcol.add(colorize(t, esc)); } for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283, p = new THREE.CylinderGeometry(0.014, 0.014, 1, 4); p.translate(bx + Math.cos(a) * 1.66, y + 0.62, bz + Math.sin(a) * 1.66); L.vcol.add(colorize(p, esc)); }
    const T = obraCara([bx - 0.7, bz + 1.5], [bx + 0.9, bz + 1.45]); const m = nightMat(new THREE.MeshStandardMaterial({ map: prLetra('HOTEL'[4 - i]), emissive: 0x9fc4ea, emissiveIntensity: 0, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 }), 0, 0.5); prPlano(g, T, m, 0.95, 1.1, 0.8, y + 0.85, 0.35); }
  obraMuroCol({ pt: (x, z) => [x, z] }, o.a, o.b, 15.5, o.H + 2, 'hotel');
}
function prLetra(t) { const c = cnv(96, 112), x = c.getContext('2d'); x.fillStyle = '#25282c'; x.font = '900 112px "Barlow Condensed", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 48, 60); return toTex(c, false); }

/* ---------- illa da fonte, beirarrúas e quiosco ---------- */
function buildPrazaIlla(B, scene) {
  const vila = _rng; _rng = mulberry32(6121); const F = GLORIETA.F, of = k => ({ polygonOffset: true, polygonOffsetFactor: k, polygonOffsetUnits: k });
  const M = { adoquin: new Batch(std({ map: TEX.cobble, normalMap: TEX.cobbleN, color: 0xb4b2ac, roughness: 0.95, ...of(-2) }), { cast: false }), lousa: new Batch(std({ map: MAT.sidewalk.map, normalMap: MAT.sidewalk.normalMap, color: MAT.sidewalk.color, roughness: 0.9, ...of(-4) }), { cast: false }), pinta: new Batch(std({ vertexColors: true, roughness: 0.9, ...of(-5) }), { cast: false }), pedra: new Batch(std({ map: prGranito(), vertexColors: true, roughness: 0.95 })), lanza: new Batch(std({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 })) };
  const A = Object.assign({}, B, M), centro = (u, v, fn) => rixido(A, scene, F, u, v, fn);
  prazaChan(M, B); centro(0, 0, (L, g) => prazaFonte(L, g, scene)); prazaXardineiras(centro, scene); prazaBusto(centro);
  prazaBeirarrua(B, centro); buildQuiosco(A, scene); for (const k in M) M[k].build(scene); _rng = vila; prazaTiradas(274);
}
function prazaChan(M, B) {
  const F = GLORIETA.F, [u0, v0, u1, v1] = GLORIETA.illa;
  // adoquín dos dous carrís, dende a rúa ata a praza
  chanCosta(F, [[-17.6, v1 - 0.1], [13, v1 - 0.1], [19, 2.4], [19.5, 7.6], [11, 7], [-13, 7.2], [-18, 8.4]], M.adoquin, 0.082, 1.7, 3, true); chanCosta(F, [[-17.6, v0 + 0.1], [-18.6, -9.6], [-13, -9.8], [11, -8.8], [18.5, -6.6], [19, 2.4], [13, v1 - 0.1], [13, v0 + 0.1]], M.adoquin, 0.082, 1.7, 3, true);
  const lousa = P => chanCosta(F, P, M.lousa, 0.158, 2.4, 3, true);
  const illa = [[u0 - 1.5, -2], [u0, v0 - 0.4], [0, v0 - 0.05], [11, v0 + 0.25], [15.2, -1.6], [16.4, -0.4], [16.4, 1.8], [15.4, 2.6], [11, v1], [-13, v1 + 0.15], [u0 - 0.6, v1 + 0.6], [u0 - 1.7, v1 - 0.2]]; lousa(illa);
  const sur = [[-13.8, 8.6], [-12.4, 7.1], [-10.6, 6.9], [11.2, 6.9], [14.5, 7.1], [16.8, 7.6], [17.6, 9], [17.6, 15], [13.3, 14.8], [10.4, 12], [-9.4, 12.5], [-11.2, 14.3], [-14, 14.3]]; lousa(sur); lousa([[-15.4, 11], [-13, 9], [-11, 14.3], [-11.7, 33.6], [-12.9, 33.6]]); lousa([[13.2, 14.8], [15.8, 13], [17.6, 15], [18.2, 37], [13.6, 37]]); lousa([[-17.4, -11.2], [-13, -9.6], [11, -8.6], [13.6, -8.4], [13.4, -13.4], [8.2, -13.6], [-3.4, -14.4], [-16.4, -15.8]]);
  const fr = G._frame; G._frame = { ox: F.ox, oz: F.oz, rot: F.rot }; addSWRect(u0 + 0.6, v0, u1 - 0.6, v1, 0.16); addSWRect(-13.6, 6.9, 15, 14.5, 0.16); addSWRect(13.2, 14.5, 17.6, 37, 0.16); G._frame = fr;
  // pasos de peóns gastados e raia amarela
  const tira = (a, b, w, cor) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l)), g = new THREE.PlaneGeometry(l, w, n, 1); g.rotateX(-Math.PI / 2); g.rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])); g.translate((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const [x, z] = F.pt(p.getX(i), p.getZ(i)); p.setXYZ(i, x, terrainH(x, z) + 0.092, z); } g.computeVertexNormals(); M.pinta.add(colorize(g, cor)); };
  for (let v = 2.7; v < 6.8; v += 0.95) tira([-14.6, v], [-11.8, v], 0.5, '#a9a79f'); tira([-10.6, 6.7], [11, 6.7], 0.1, '#b08a35');
}
/* fonte: pozo rectangular de granito, corpo de corten e pía alongada de extremos redondos, con surtidores no medio e chorros a cada lado */
function prazaFonte(L, g, scene) {
  const { pozo: [pl, pw], pia: [l, w], corpo: [cl, cw] } = GLORIETA.fonte, F = GLORIETA.F, y0 = 0.16, cx = (lote, sx, sy, sz, x, y, z, cor, t = [2, 2]) => L[lote].add(colorize(obraCaixa(sx, sy, sz, x, y, z, t), cor));
  for (const s of [-1, 1]) { cx('pedra', pl, 0.52, 0.34, 0, y0 + 0.2, s * (pw / 2 - 0.17), '#d5cdbf'); cx('pedra', 0.34, 0.52, pw - 0.68, s * (pl / 2 - 0.17), y0 + 0.2, 0, '#d5cdbf'); cx('vcol', pl - 0.7, 0.3, 0.02, 0, y0 + 0.22, s * (pw / 2 - 0.35), '#6f5f50'); }
  const corten = std({ map: prCorten(), color: 0xffffff, roughness: 0.75, metalness: 0.25 }), malla = (q, mat) => { const m = new THREE.Mesh(q, mat); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const est = (a, b, k = 14) => { const r = b / 2, x = a / 2 - r, P = []; for (const [s, t] of [[1, -Math.PI / 2], [-1, Math.PI / 2]]) for (let i = 0; i <= k; i++) { const q = t + Math.PI * i / k; P.push(new THREE.Vector2(s * x + Math.cos(q) * r, Math.sin(q) * r)); } return P; }, prisma = (P, h, y, buraco) => { const s = new THREE.Shape(P); if (buraco) s.holes.push(new THREE.Path(buraco)); const q = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); q.rotateX(-Math.PI / 2); q.translate(0, y, 0); return q; };
  malla(xform(boxGeo(cl, 0.72, cw), 0, y0 + 0.32, 0), corten); malla(prisma(est(l, w), 0.05, y0 + 0.68), corten); malla(prisma(est(l, w), 0.17, y0 + 0.7, est(l - 0.07, w - 0.07).reverse()), corten);
  const interior = prisma(est(l * 0.78, w * 0.42), 0.1, y0 + 0.72, est(l * 0.78 - 0.05, w * 0.42 - 0.05).reverse()); interior.translate(-l * 0.07, 0, 0); malla(interior, corten);
  const auga = augaDaPia(0x4a5a50, F.ox, F.oz, 0.86), plana = (q, y) => { const m = new THREE.Mesh(q, auga); m.rotation.x = -Math.PI / 2; m.position.y = y; g.add(m); }; plana(new THREE.PlaneGeometry(pl - 0.6, pw - 0.6), y0 + 0.16); plana(new THREE.ShapeGeometry(new THREE.Shape(est(l - 0.08, w - 0.08))), y0 + 0.82);
  const cano = [], N = 9; for (let k = 0; k < N; k++) { const x = -l / 2 + 0.55 + k * (l - 1.1) / (N - 1), t = new THREE.CylinderGeometry(0.018, 0.018, 0.2, 6); t.translate(x, y0 + 0.86, 0); L.vcol.add(colorize(t, '#5b3a26')); cano.push(x); }
  // auga: surtidores rectos e chorros en parábola que caen no pozo por fóra da pía
  const c = cnv(64, 16), x = c.getContext('2d'); for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(255,255,255,${0.35 + R() * 0.5})`; x.fillRect(R() * 64, R() * 16, 4 + R() * 14, 1 + R() * 2); } const tx = toTex(c); tx.repeat.set(3, 1);
  const mat = std({ color: 0xe6f2f6, map: tx, roughness: 0.15, transparent: true, opacity: 0.95, depthWrite: false }), pezas = [], tubo = (P, r) => pezas.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p))), P.length + 2, r, 5));
  const top = y0 + 0.94, fin = y0 + 0.17; for (const u of cano) { const h = 0.34 + R() * 0.1; tubo([[u, top, 0], [u, top + h * 0.6, 0.004], [u, top + h, 0.01]], 0.03); for (const s of [-1, 1]) { const D = 1.0 - w * 0.02, P = []; for (let i = 0; i <= 8; i++) { const t = i / 8, a = 0.3; P.push([u, top + 4 * a * t - (4 * a + top - fin) * t * t, s * D * t]); } tubo(P, 0.02); } }
  const chorro = new THREE.Mesh(mergeGeos(pezas), mat); chorro.userData.noTess = true; g.add(chorro);
  const escuma = []; for (const u of cano) for (const s of [-1, 1]) { const q = new THREE.CircleGeometry(0.11, 10); q.rotateX(-Math.PI / 2); q.translate(u, fin + 0.012, s * 0.98); escuma.push(q); } const em = new THREE.MeshStandardMaterial({ color: 0xf2f8fa, transparent: true, opacity: 0.4, depthWrite: false, roughness: 0.5 }); g.add(new THREE.Mesh(mergeGeos(escuma), em));
  G.anims.push(t => { tx.offset.x = -(t * 1.9 % 1); mat.opacity = 0.9 + 0.08 * Math.sin(t * 7); em.opacity = 0.3 + 0.14 * Math.sin(t * 9); });
  addOBB(F.ox, F.oz, pl / 2, pw / 2, F.rot, 0.85, 'fonte');
}
/* granito claro, gastado e sen xuntas */
function prGranito() { const c = cnv(256, 256), x = c.getContext('2d'); x.fillStyle = '#d6d1c7'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 5200; i++) { x.fillStyle = `rgba(${['70,66,60', '255,252,244', '120,104,86'][i % 3]},${R() * 0.22})`; x.fillRect(R() * 256, R() * 256, 1 + R() * 2, 1 + R() * 2); } for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(74,68,58,${R() * 0.06})`; x.fillRect(R() * 256, R() * 256, 8 + R() * 40, 20 + R() * 90); } return toTex(c); }
/* aceiro corten con regueiros */
function prCorten() { const c = cnv(256, 256), x = c.getContext('2d'); x.fillStyle = '#5e3822'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '44,22,14' : '176,98,52'},${R() * 0.16})`; x.fillRect(R() * 256, R() * 256, 2 + R() * 9, 20 + R() * 120); } for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '30,16,10' : '200,122,70'},${R() * 0.2})`; x.fillRect(R() * 256, R() * 256, 2, 2); } const t = toTex(c); t.repeat.set(0.5, 0.5); return t; }

/* mata de follas longas: `abre` 0 = dereitas, 1 = caídas */
function prMata(L, x, y, z, n, longo, largo, cores, abre, raio = 0.2) {
  const pos = [], nor = [], cor = [], K = cores.map(q => new THREE.Color(q)), T = 4;
  for (let i = 0; i < n; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * raio, h = longo * RR(0.65, 1.05), k = abre * RR(0.5, 1.15), c = K[(R() * K.length) | 0], s = Math.sin(a), q = Math.cos(a), bx = x + s * d, bz = z + q * d, pt = t => [bx + s * h * k * Math.pow(t, 1.5), y + h * (t * (1 - 0.18 * k) - 0.5 * k * t * t), bz + q * h * k * Math.pow(t, 1.5)], an = t => largo * (0.6 + 0.8 * t) * (1 - Math.pow(t, 3)) / 2 + 0.002;
    for (let j = 0; j < T; j++) { const t0 = j / T, t1 = (j + 1) / T, A = pt(t0), B = pt(t1), w0 = an(t0), w1 = an(t1), v = [[A, -w0, t0], [A, w0, t0], [B, w1, t1], [A, -w0, t0], [B, w1, t1], [B, -w1, t1]]; for (const [P, w, t] of v) { pos.push(P[0] + q * w, P[1], P[2] - s * w); nor.push(s * 0.45, 0.85, q * 0.45); const f = 0.55 + 0.5 * t; cor.push(c.r * f, c.g * f, c.b * f); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); L.lanza.add(g);
}
/* murete de granito dunha xardineira rectangular e a súa terra */
function prMurete(L, u0, v0, u1, v1, h, lados = 'NSLO') {
  const p = (sx, sz, x, z) => L.pedra.add(colorize(obraCaixa(sx, h + 0.3, sz, x, h / 2, z, [2, 2]), '#bdb6a8')), e = 0.26, um = (u0 + u1) / 2, vm = (v0 + v1) / 2; if (lados.includes('N')) p(u1 - u0, e, um, v0 + e / 2); if (lados.includes('S')) p(u1 - u0, e, um, v1 - e / 2); if (lados.includes('O')) p(e, v1 - v0, u0 + e / 2, vm); if (lados.includes('L')) p(e, v1 - v0, u1 - e / 2, vm);
  L.vcol.add(colorize(obraCaixa(u1 - u0 - 0.3, 0.1, v1 - v0 - 0.3, um, h, vm), '#3b2c20')); const [x, z] = GLORIETA.F.pt(um, vm); addOBB(x, z, (u1 - u0) / 2, (v1 - v0) / 2, GLORIETA.F.rot, h + 0.15, 'xardineira');
}
const PR_VERDE = ['#4c6b2c', '#5d7a34', '#6b8a3e', '#405c28'], PR_FORMIO = ['#6f7440', '#8a7a46', '#5c6236', '#93694a', '#7d8450'], PR_HERBA = ['#8d9a56', '#a3a766', '#75853f'];
function prazaXardineiras(centro, scene) {
  const y = 0.62; centro(-9.4, 0, L => {
    prMurete(L, -13.6, -1.5, -9.2, 1.55, 0.72, 'NSO'); prMurete(L, -9.35, -1.05, -6.8, 1.55, 0.74, 'NS'); prMurete(L, -6.95, -0.7, -4.5, 1.55, 0.76, 'NSL'); for (const [u, a, b] of [[-9.22, -1.5, -1.05], [-6.82, -1.05, -0.7]]) L.pedra.add(colorize(obraCaixa(0.26, 1, b - a + 0.26, u, 0.36, (a + b) / 2 + 0.02, [2, 2]), '#bdb6a8'));
    // tapiz baixo arredor da escultura, laxas, placa e formios detrás
    for (let i = 0; i < 210; i++) { const u = RR(-13.15, -9.4), v = RR(-1.1, 1.15); if (Math.hypot(u + 11.9, v) > 0.75) prMata(L, u, y + 0.05, v, 11, RR(0.24, 0.42), 0.09, ['#7d9a44', '#93a850', '#5f7f38', '#b0ab58'], 0.8, 0.16); }
    for (let i = 0; i < 7; i++) L.pedra.add(colorize(obraCaixa(0.24, 0.24, 0.3, -12.95 + (i % 2) * 0.08, y + 0.14, -0.95 + i * 0.32, [2, 2], i * 0.4), '#a79f92')); { const q = boxGeo(0.4, 0.36, 0.7); q.rotateZ(0.35); q.translate(-12.75, y + 0.32, 1.02); L.pedra.add(colorize(q, '#e2ddd2')); }
    for (const [u, v, s] of [[-8.6, 0.1, 1], [-7.5, 0.55, 0.85], [-8.2, 0.95, 0.75]]) prMata(L, u, y, v, 85, 1.55 * s, 0.075, PR_FORMIO, 0.62, 0.3);
    for (const [u, v] of [[-9.3, 1.05], [-9.7, -0.7], [-6.5, 1], [-5.4, 0.95], [-6.2, 0.1], [-5.2, 0], [-7.2, -0.2], [-8.9, -0.6], [-5.8, 0.9], [-6.9, 1.1]]) prMata(L, u, y, v, 110, RR(0.65, 0.9), 0.032, PR_HERBA, 1, 0.32); for (const [u, v] of [[-10.2, 0.95], [-6, 0.6], [-4.95, 0.6]]) prMata(L, u, y, v, 90, 0.7, 0.055, ['#8b9a8c', '#76877a', '#9aa79a'], 0.7, 0.3);
  });
  // «Monforte aos ferroviarios», de cara á rúa
  const [x, z] = GLORIETA.F.pt(-11.9, 0), e = esculturaFerroviarios(); e.scale.set(-1.12, 1.12, 1.12); e.position.set(x, terrainH(x, z) + y + 0.05, z); e.rotation.y = Math.atan2(-Math.cos(0.29), -Math.sin(0.29)) - 0.12; scene.add(e); addCircCol0(x, z, 0.95, 3.6, 'escultura');
}
/* xardineira do lado da estación, co busto de bronce sobre o seu pedestal: cabeza xenérica, sen retrato de ninguén */
function prazaBusto(centro) {
  centro(8.5, 0, L => {
    const y = 0.5, U = 8.7; prMurete(L, 4.7, -0.85, 6.6, 1.05, 0.5, 'NSO'); prMurete(L, 6.45, -1.2, 12.4, 1.2, 0.56, 'NSOL');
    for (const [u, v] of [[5.3, 0.1], [6, 0.45], [6.9, -0.4], [7.2, 0.6], [9.9, -0.55], [10.1, 0.5], [10.8, -0.1], [11.3, -0.65], [11.4, 0.55], [11.9, 0], [7.7, 0.9], [9.6, 0.95], [7.6, -0.8]]) prMata(L, u, y, v, 95, RR(0.75, 1), 0.06, PR_VERDE, 1, 0.3);
    const px = (sx, sy, sz, a, b, c, col) => L.pedra.add(colorize(obraCaixa(sx, sy, sz, a, b, c, [2, 2]), col)); { const t = new THREE.CylinderGeometry(0.62, 0.55, 1.75, 4, 3); t.rotateY(Math.PI / 4); const p = t.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), n = cenHash((a * 20) | 0, (b * 20) | 0, (c * 20) | 0) - 0.5; p.setXYZ(i, a + n * 0.07, b + n * 0.03, c * 0.86 + n * 0.05); } t.computeVertexNormals(); t.translate(U, y + 0.9, 0); L.pedra.add(colorize(t, '#ded5c3')); } px(0.62, 0.12, 0.56, U, y + 1.82, 0, '#bdb4a4');
    for (const [h, w, a] of [[0.5, 0.42, 0.62], [0.24, 0.32, 1.25]]) L.vcol.add(colorize(obraCaixa(0.03, h, w, U + 0.46, y + a + 0.1, 0), '#2b2a27'));
    const br = '#3a3a34', b = (q, x, h, z, s = [1, 1, 1]) => { q.scale(...s); q.translate(U + x, y + 1.88 + h, z); L.vcol.add(colorize(q, br)); }; b(new THREE.CylinderGeometry(0.2, 0.15, 0.22, 10), 0, 0.1, 0, [0.75, 1, 1.35]); b(new THREE.SphereGeometry(0.17, 10, 8), 0, 0.24, 0, [0.85, 0.8, 1.55]); b(new THREE.CylinderGeometry(0.075, 0.09, 0.2, 8), 0.01, 0.4, 0); b(new THREE.SphereGeometry(0.15, 14, 10), 0.02, 0.6, 0, [0.98, 1.18, 0.86]); b(new THREE.SphereGeometry(0.11, 10, 8), 0.07, 0.5, 0, [0.85, 0.9, 0.8]); b(new THREE.SphereGeometry(0.03, 6, 5), 0.17, 0.59, 0, [0.9, 1.3, 0.8]);
    const [x, z] = GLORIETA.F.pt(U, 0); addCircCol0(x, z, 0.5, 3, 'busto');
  });
}
/* árbores de copa redonda, farolas novas e terraza do café */
function prazaBeirarrua(B, centro) {
  const F = GLORIETA.F; for (const [u, v, s] of [[-3.7, 9.4, 1], [6.2, 8.9, 1.05], [9.2, 8.6, 0.95], [-9.6, 7.9, 1.05]]) centro(u, v, L => {
    const t = new THREE.CylinderGeometry(0.07, 0.11, 1.7, 7); t.translate(u, 1, v); L.vcol.add(colorize(t, '#6a5f50')); for (let k = 0; k < 5; k++) { const a = k * 1.256 + 0.4, q = new THREE.CylinderGeometry(0.03, 0.055, 1, 5); q.translate(0, 0.5, 0); q.rotateZ(-0.85); q.rotateY(a); q.translate(u, 1.75, v); L.vcol.add(colorize(q, '#6a5f50')); }
    const [x, z] = F.pt(u, v), y = terrainH(x, z), C = new THREE.Color(0.075, 0.15, 0.06); for (let k = 0; k < 6; k++) { const a = k * 1.047; arbore('mata', x + Math.cos(a) * 0.62 * s, y + 2.45 * s, z + Math.sin(a) * 0.62 * s, 0.86 * s, a, C, 0.7 * s); } arbore('mata', x, y + 2.8 * s, z, 1.05 * s, 0.5, C, 0.72 * s); addCircCol0(x, z, 0.18, 2.2, 'árbore'); });
  for (const [u, v, d] of [[5.9, 7.35, -1], [-7.2, 7.35, -1], [-9.5, -9.6, 1], [5.5, -9.6, 1]]) centro(u, v, L => { const c = (sx, sy, sz, x, y, z, col) => L.vcol.add(colorize(obraCaixa(sx, sy, sz, x, y, z), col)); c(0.17, 7.6, 0.17, u, 3.9, v, '#77736c'); c(0.09, 0.07, 1.9, u, 7.55, v + d * 0.8, '#77736c'); c(0.3, 0.07, 0.8, u, 7.5, v + d * 1.5, '#8a867e'); const l = new THREE.PlaneGeometry(0.24, 0.7); l.rotateX(Math.PI / 2); l.translate(u, 7.46, v + d * 1.5); L.white.add(l); pushLamp({ x: u, y: 7.3, z: v + d * 1.5 }); addCircCol(u, v, 0.18, 8, 'farola'); });
  centro(-6.8, 9.5, L => { const e = '#2e2d2c', c = (sx, sy, sz, x, y, z, col = e) => L.vcol.add(colorize(obraCaixa(sx, sy, sz, x, y, z), col)); for (const [u, v] of [[-5.4, 10.4], [-7.7, 10.4], [-6.5, 8.7], [-8.6, 9]]) { c(0.72, 0.04, 0.72, u, 0.9, v, '#c9c4b8'); c(0.06, 0.72, 0.06, u, 0.52, v); c(0.45, 0.03, 0.45, u, 0.18, v); { const [x, z] = F.pt(u, v); addCircCol0(x, z, 0.42, 1, 'mesa'); }
    for (const s of [-1, 1]) { const a = u + s * 0.68; c(0.44, 0.04, 0.44, a, 0.62, v); c(0.04, 0.45, 0.44, a + s * 0.21, 0.88, v); for (const q of [-0.19, 0.19]) for (const r of [-0.19, 0.19]) c(0.03, 0.46, 0.03, a + q, 0.39, v + r); } } });
}

/* ---------- quiosco de Dona Herminia: caseta escura, tellado de catro augas e expositores de revistas abertos aos lados ---------- */
function prRevistas() {
  const k = 64, c = cnv(12 * k, 5 * 88), x = c.getContext('2d'); x.fillStyle = '#e9e7e0'; x.fillRect(0, 0, c.width, c.height); const T = ['#b8433f', '#3f6fa8', '#d9b040', '#4f8f63', '#8a5a94', '#d98a94', '#e8e0cc', '#2f4660', '#d0703a', '#7fb0c0'], t = () => T[(R() * T.length) | 0];
  for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) { const a = i * k + 4, b = j * 88 + 5, w = k - 8, h = 77; x.fillStyle = t(); x.fillRect(a, b, w, h); x.fillStyle = t(); x.beginPath(); if (R() < 0.5) x.arc(a + w * RR(0.35, 0.65), b + h * RR(0.5, 0.7), RR(12, 21), 0, 7); else x.rect(a + 6, b + 24, w - 12, RR(22, 42)); x.fill(); x.fillStyle = 'rgba(255,255,255,.88)'; x.fillRect(a + 4, b + 5, w - 8 - R() * 12, 11); x.fillStyle = 'rgba(30,30,34,.6)'; for (let q = 0; q < 3; q++) x.fillRect(a + 5, b + h - 7 - q * 6, w * RR(0.3, 0.8), 2.5); }
  const m = toTex(c, false); return nightMat(std({ map: m, emissiveMap: m, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.45 }), 0.05, 0.3);
}
function buildQuiosco(B, scene) {
  const [x, z] = GLORIETA.F.pt(...GLORIETA.quiosco), yaw = Math.PI - 0.29, K = makeFrame(x, z, yaw), rev = prRevistas(), rl = new Batch(rev, { cast: false }), vidro = new Batch(std({ color: 0xbfd0d4, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.3, depthWrite: false }), { cast: false });
  rixido(Object.assign({ rev: rl, vidroQ: vidro }, B), scene, K, 0, 0, (L, g) => {
    const e = '#2f2b28', c = (sx, sy, sz, a, b, d, col = e, ry = 0) => L.vcol.add(colorize(obraCaixa(sx, sy, sz, a, b, d, undefined, ry), col)), y0 = 0.16;
    const capa = (w, h, c0, n, r0, r, M4) => { const q = new THREE.PlaneGeometry(w, h), u = q.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (c0 + u.getX(i) * n) / 12, (r0 + u.getY(i) * r) / 5); q.applyMatrix4(M4); L.rev.add(q); }, en = (a, b, d, rx = 0, ry = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')).setPosition(a, b, d);
    // caseta: zócolo, paredes e fronte aberta con luz dentro
    c(3.1, 0.14, 2.1, 0, y0 + 0.05, 0, '#8f897e'); c(3, 2.4, 0.06, 0, y0 + 1.3, -0.95); for (const s of [-1, 1]) { c(0.06, 2.4, 1.9, s * 1.47, y0 + 1.3, 0); c(0.14, 2.4, 0.12, s * 1.43, y0 + 1.3, 0.92); } c(3, 0.85, 0.06, 0, y0 + 0.52, 0.9); c(3, 0.34, 0.1, 0, y0 + 2.35, 0.92); c(2.9, 0.06, 1.8, 0, y0 + 2.3, -0.02, '#d9d2c2');
    { const m = nightMat(std({ color: 0x8d7a5e, emissive: 0xffd9a0, emissiveIntensity: 0.12, roughness: 0.9 }), 0.16, 0.6); const w = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.4), m); w.position.set(0, y0 + 1.6, -0.9); g.add(w); const f = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.05, 0.08), nightMat(std({ color: 0xffffff, emissive: 0xfff1d8, emissiveIntensity: 0.6 }), 0.6, 1.4)); f.position.set(0, y0 + 2.12, 0.75); g.add(f); }
    capa(2.8, 1.2, 0, 9, 0, 3, en(0, y0 + 1.5, -0.86)); // andeis do fondo
    // andel de arriba, ventá corredía e mostrador branco inclinado
    capa(2.68, 0.36, 0, 12, 4, 1, en(0, y0 + 2.0, 0.93)); c(2.72, 0.04, 0.12, 0, y0 + 1.8, 0.92, '#d9d7d0'); for (const a of [-0.45, 0.42]) c(0.04, 0.84, 0.05, a, y0 + 1.37, 0.92, '#c9c7c0'); capa(0.84, 0.8, 2, 4, 1, 2, en(-0.91, y0 + 1.37, 0.92)); L.vidroQ.add(xform(new THREE.PlaneGeometry(0.86, 0.82), 0.88, y0 + 1.37, 0.93)); c(2.86, 0.06, 0.34, 0, y0 + 0.94, 1.02, '#e6e4dd');
    c(2.5, 0.3, 0.62, 0, y0 + 0.24, 1.18, '#e6e4dd'); for (const s of [-1, 1]) c(0.05, 0.5, 0.62, s * 1.23, y0 + 0.56, 1.18, '#e6e4dd'); capa(2.4, 0.6, 0, 12, 2, 2, en(0, y0 + 0.62, 1.17, -0.95)); c(2.5, 0.05, 0.05, 0, y0 + 0.42, 1.49, '#e6e4dd'); { const v = new THREE.PlaneGeometry(2.46, 0.66); v.rotateX(-0.8); v.translate(0, y0 + 0.7, 1.22); L.vidroQ.add(v); }
    // expositores: dúas follas a cada lado, con bisagra na esquina
    for (const s of [-1, 1]) for (const [ax, az, a, w, k] of [[1.5, 0.98, 0.95, 0.62, 0], [1.87, 1.49, 0.06, 0.66, 6]]) { const dx = Math.cos(a), dz = Math.sin(a), mx = s * (ax + dx * w / 2), mz = az + dz * w / 2, ry = -s * a, nx = Math.sin(ry), nz = Math.cos(ry); c(w, 1.95, 0.09, mx, y0 + 1.05, mz, e, ry); for (const f of [1, -1]) capa(w - 0.12, 1.72, k + (f < 0 ? 3 : 0), 3, 0, 5, en(mx + nx * 0.05 * f, y0 + 1.08, mz + nz * 0.05 * f, 0, ry + (f < 0 ? Math.PI : 0))); const [wx, wz] = K.pt(mx, mz); addOBB(wx, wz, w / 2, 0.08, yaw + ry, 2.2, 'quiosco'); }
    // tellado: beiril fino que voa, lona caída e tronco de pirámide a fiadas
    c(4.5, 0.07, 3.7, 0, 2.86, 0.18, '#35342f'); for (const s of [-1, 1]) { c(4.5, 0.16, 0.03, 0, 2.77, 0.18 + s * 1.84, '#3b3a34'); c(0.03, 0.16, 3.7, s * 2.24, 2.77, 0.18, '#3b3a34'); } c(3.2, 0.3, 2.2, 0, 2.7, 0, '#4a3328');
    const n = 7; for (let i = 0; i < n; i++) { const t = i / n, w = lerp(3.5, 1.5, t), d = lerp(2.75, 0.8, t), q = new THREE.CylinderGeometry(0.93, 1, 0.15, 4, 1); q.rotateY(Math.PI / 4); q.scale(w / Math.SQRT2, 1, d / Math.SQRT2); q.translate(0, 2.95 + i * 0.125, 0.05); L.vcol.add(colorize(q, i % 2 ? '#4b4c42' : '#414239')); } c(1.35, 0.06, 0.62, 0, 3.8, 0.05, '#34342e');
    const T = textTex('XORNAIS · REVISTAS', { w: 512, h: 56, bg: '#2f2b28', fg: '#e9dfc8', size: 38 }), r = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.2), nightMat(std({ map: T, emissiveMap: T, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.7 }), 0, 0.5)); r.position.set(0, 2.44, 0.985); g.add(r);
    addTeito([[-2.25, -1.67], [2.25, -1.67], [2.25, 2.03], [-2.25, 2.03]], 2.68, 3.8, [x, z]); pushLamp({ x: 0, y: 2.6, z: 1.7 });
  });
  rl.build(scene); vidro.build(scene); addOBB(x, z, 1.5, 0.98, yaw, 3.7, 'quiosco'); { const [a, b] = K.pt(0, 1.2); addOBB(a, b, 1.27, 0.32, yaw, 1.1, 'quiosco'); }
  G.quiosco = { x, z, yaw };
}
