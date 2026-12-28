'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Hospital Público de Monforte de Lemos
   Fachada segundo as fotos: formigón visto a paneis, zócalo rosado, marquesiña escura co nome, dúas filas de fiestras
   en grupos, acceso en rampla, noiro axardinado con escaleira, aparcadoiros cubertos e plataneiros podados.
   As rúas e o aparcadoiro grande van segundo o plano. Servizo público: conserva o nome; os emblemas son xenéricos.
   Marco F: x ao longo da fachada, de norte a sur; z cara ao parque; a fachada está en z = 0.
   ========================================================== */
const HOSP = {
  osm: OSM.bldgs.find(b => /^Hopital P/.test(b.n || '')), a: [-533.8, -380.1], b: [-588.3, -291.2], l: 104.3, y: 2.1, muro: 12.4,      // y: canto sobe a entrada sobre a rúa
  dentro: [[-513.7, -300], [-505.3, -294.9], [-498.9, -305.8], [-507.8, -311.2]], ala: [[-475.4, -344.1], [-529.9, -254.8], [-508.1, -241.7], [-453.5, -330.8]], fronte: [[-533.8, -380.1], [-588.3, -291.2], [-537.8, -260.7], [-484, -350]],
  coches: [[-608.4, -281.6], [-534.6, -237.4], [-527.4, -231], [-528.2, -219.6], [-549.6, -184.4], [-590.4, -202.4], [-615, -217.8], [-633.4, -232]],       // aparcadoiro grande, entre as tres rúas
  escada: [57.6, 60.8], altura(s) { return HOSP.y * (s < 44 ? sstep(4, 44, s) : s < 82 ? 1 : 1 - sstep(82, 102, s)); },
};
if (HOSP.osm) { HOSP.osm.modelo = 1; for (const b of OSM.bldgs) if (b.cat && !b.modelo) { const c = polyCentroid(b.p); if (inPoly(...c, HOSP.osm.p) || Math.hypot(c[0] + 584.5, c[1] + 351) < 5) b.modelo = 1; } }
HOSP.F = (() => { const [a, b] = [HOSP.a, HOSP.b]; return makeFrame(a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0])); })();

/* formigón visto: paneis con xuntas, táboas do encofrado e regueiros escuros; 6 × 6 m */
function hospFormigon() {
  const S = 768, c = cnv(S, S), x = c.getContext('2d'), k = S / 6; x.fillStyle = '#e2dfd7'; x.fillRect(0, 0, S, S);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { x.fillStyle = `rgba(${cenHash(i, j, 3) < 0.5 ? '70,66,56' : '255,252,240'},${0.03 + cenHash(i, j, 5) * 0.09})`; x.fillRect(i * 1.5 * k, j * 2 * k, 1.5 * k, 2 * k); }
  for (let i = 0; i < 90; i++) { const a = R() * S, b = R() * S, l = RR(50, 300), g = x.createLinearGradient(0, b, 0, b + l); g.addColorStop(0, `rgba(58,54,46,${RR(0.04, 0.15)})`); g.addColorStop(1, 'rgba(58,54,46,0)'); x.fillStyle = g; for (const o of [0, -S]) x.fillRect(a, b + o, RR(3, 26), l); }
  for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '255,255,250' : '46,42,34'},${R() * 0.1})`; x.fillRect(R() * S, R() * S, 2, 2); }
  for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(58,54,46,.5)'; x.fillRect(i * 1.5 * k, 0, 2.5, S); } for (let j = 0; j < 3; j++) { x.fillStyle = 'rgba(58,54,46,.5)'; x.fillRect(0, j * 2 * k, S, 2.5); x.fillStyle = 'rgba(255,255,248,.35)'; x.fillRect(0, j * 2 * k + 2.5, S, 2); }
  return toTex(c);
}
/* fiestras do hospital: aluminio escuro, vidro azulado e persiana a distintas alturas; seis estados */
function hospFiestras() {
  const w = 128, h = 160, n = 6, c = cnv(w * n, h), x = c.getContext('2d'), e = cnv(w * n, h), y = e.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0, 0, w * n, h);
  for (let k = 0; k < n; k++) { const o = k * w; x.fillStyle = '#5b5d5b'; x.fillRect(o, 0, w, h); for (const a of [7, 66]) { const g = x.createLinearGradient(o + a, 0, o + a + 40, h); g.addColorStop(0, '#8fa6b2'); g.addColorStop(0.5, '#5c717c'); g.addColorStop(1, '#2f3c44'); x.fillStyle = g; x.fillRect(o + a, 7, 55, h - 14); if (k % 2 === 0) { y.fillStyle = 'rgba(232,240,236,.75)'; y.fillRect(o + a, 7, 55, h - 14); } const b = [0.25, 0.6, 0.12, 0.45, 0.3, 0.8][k] * (h - 14) * (a > 20 && k % 3 === 1 ? 0.5 : 1); x.fillStyle = '#d5d6d0'; x.fillRect(o + a, 7, 55, b); for (let j = 7; j < 7 + b; j += 7) { x.fillStyle = 'rgba(80,84,80,.35)'; x.fillRect(o + a, j, 55, 1.6); } y.fillStyle = 'rgba(0,0,0,.45)'; y.fillRect(o + a, 7, 55, b); } }
  return nightMat(std({ map: toTex(c, false), emissiveMap: toTex(e, false), emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.35 }), 0, 0.6);
}
function hospUV(g, t = 6) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 4 / t, u.getY(i) * 4 / t); return g; }

function buildHospital(B, scene) {
  if (!HOSP.osm) return; const vila = _rng; _rng = mulberry32(1987); const M = rondaLotes(); M.form = new Batch(std({ map: hospFormigon(), vertexColors: true, roughness: 0.95 })); M.fh = new Batch(hospFiestras(), { cast: false }); M.chapa = new Batch(std({ vertexColors: true, roughness: 0.6, metalness: 0.15, side: THREE.DoubleSide }));
  const A = Object.assign({}, B, M);
  hospAcceso(A, scene); rixido(A, scene, HOSP.F, 52, -20, (L, g) => hospFachada(L, g)); rixido(A, scene, RD.W, -510, -305, (L, g) => hospCorpos(L, g)); hospCuberto(A, scene); hospCoches(A);
  rdRemata(M, scene); _rng = vila;
}
/* grupo de fiestras soltas: n fiestras cada `p` metros dende x0 */
function hospGrupo(L, K, x0, n, y, w, h, z, p = 1.45, k0 = 0) { const c = prCx(L, K), l = (n - 1) * p + w; c('vcol', l + 0.3, 0.1, 0.16, x0 + l / 2, y - h / 2 - 0.05, z + 0.04, '#a9a498'); for (let i = 0; i < n; i++) { const x = x0 + w / 2 + i * p; c('vcol', w + 0.1, h + 0.1, 0.05, x, y, z, '#77746b'); K.pon(L.fh, obraCadro(w, h, (i * 5 + k0) % 6, 6, x, y, z + 0.04)); } }

function hospFachada(L, g) {
  const o = HOSP, K = obraCara([0, 0], [1, 0]), c = prCx(L, K), y0 = o.y, l = o.l, cor = '#e4e1d8', H1 = y0 + 5, H2 = y0 + 10.4, zu = -3.4, caixa = (x0, x1, y, h, z0, z1, col, lote = 'form') => { const q = obraPlanta([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y, y + h); if (lote === 'form') hospUV(q); L[lote].add(colorize(q, col)); };
  caixa(0, l, -1, y0 + 1, -16.6, 0, '#a07c70', 'cal'); caixa(0, l, y0, 5, -16.6, 0, cor); caixa(0, l, H1, H2 - H1, -20, zu, cor);
  c('vcol', l + 0.1, 0.16, 0.5, l / 2, H1 + 0.02, -0.2, '#a19c8e'); c('vcol', l + 0.1, 0.18, 0.5, l / 2, H2 + 0.02, zu - 0.2, '#a19c8e'); c('vcol', l + 0.04, 0.12, 0.1, l / 2, y0, 0.02, '#7d5548'); c('vcol', l, 0.06, zu * -1, l / 2, H1 + 0.03, zu / 2, '#8d897e');
  // fiestras dos andares altos, en grupos de dez
  for (const [x0, n] of [[2, 10], [19.6, 10], [37, 9], [55.2, 10], [73.4, 10], [90.6, 9]]) { hospGrupo(L, K, x0, n, H1 + 0.95, 1.12, 0.85, zu + 0.03, 1.45, n + x0 | 0); hospGrupo(L, K, x0, n, H1 + 3.35, 1.12, 1.4, zu + 0.03, 1.45, x0 | 0); }
  // baixo: bandas de fiestras con lamas
  for (const [x0, n] of [[2.4, 9], [18.6, 10], [35.6, 9], [75, 9], [90, 8]]) { c('vcol', n * 1.5 + 0.3, 1.75, 0.06, x0 + n * 0.75, y0 + 2.55, 0.01, '#6d6a62'); hospGrupo(L, K, x0 + 0.15, n, y0 + 2.55, 1.3, 1.45, 0.04, 1.5, x0 | 0); for (let i = 0; i <= n; i++) c('vcol', 0.1, 1.75, 0.3, x0 + 0.08 + i * 1.5, y0 + 2.55, 0.14, '#8f8b80'); }
  // respiradoiros do zócalo
  for (const x of [6, 12, 22, 28, 88, 94, 99]) { if (x < 50 && o.altura(x) > 1.2) continue; c('vcol', 1.5, 0.6, 0.05, x, 1.35, 0.02, '#3c3431'); for (let k = 0; k < 4; k++) c('vcol', 1.5, 0.05, 0.08, x, 1.14 + k * 0.14, 0.03, '#8b7a70'); }
  // entrada: marquesiña escura, nome, portas de vidro, letras vellas na parede e ventanal
  const cx = 62, w = 19.4, ym = y0 + 3.15; c('vcol', w, 1.0, 4.6, cx, ym + 0.5, 2.3, '#64605a'); c('vcol', w - 0.3, 0.05, 4.3, cx, ym - 0.02, 2.3, '#35322e'); for (let k = -4; k <= 4; k++) c('luz', 0.5, 0.03, 0.18, cx + k * 2, ym - 0.05, 2.6, '#ffffff'); addTeito([[cx - w / 2, 0], [cx + w / 2, 0], [cx + w / 2, 4.6], [cx - w / 2, 4.6]], ym, ym + 1, fpt(52, -20)); pushLamp({ x: cx, y: ym - 0.1, z: 3 });
  { const m = sanpBaixo(11, 0.9, (Q, T) => { Q(0, 0, 11, 0.9, '#64605a'); T('Hospital de Monforte', 5.4, 0.45, 0.78, '#e6eaec', 8, 'rgba(215,228,236,1)'); const az = '#3f9fd8', lz = 'rgba(70,165,225,1)'; Q(9.95, 0.14, 0.22, 0.62, az, lz); Q(9.75, 0.34, 0.62, 0.22, az, lz); Q(0.42, 0.12, 0.52, 0.66, az, lz); Q(0.62, 0.22, 0.12, 0.46, '#e8eef0', 'rgba(230,238,240,.9)'); Q(0.5, 0.42, 0.36, 0.1, '#e8eef0', 'rgba(230,238,240,.9)'); }, 90); prPlano(g, K, m, 11, 0.9, cx, ym + 0.5, 4.62); }
  c('vcol', w - 1.2, 0.16, 0.06, cx, y0 + 0.08, 0.02, '#8f8b80'); c('vcol', 9.6, 2.95, 0.05, 61.6, y0 + 1.5, 0.01, '#2b2f31');
  { const m = goypPano(9.4, 2.8, Q => { Q.Q(0, 0, 9.4, 2.8, '#2a2f32'); for (let i = 0; i < 6; i++) { Q.V(0.12 + i * 1.55, 0.08, 1.42, 2.6, 'rgba(255,236,200,.75)', 0.85); if (i > 1 && i < 4) { Q.Q(0.12 + i * 1.55 + 0.66, 0.08, 0.06, 2.6, '#c3c8c9'); Q.Q(0.12 + i * 1.55 + 0.5, 1.1, 0.05, 0.6, '#d9dddd'); } } Q.Q(0, 2.1, 9.4, 0.07, '#8d9494'); Q.T('ENTRADA', 4.7, 2.42, 0.24, '#e6eaea', 2, 'rgba(230,234,234,.8)'); }, 60); prPlano(g, K, m, 9.4, 2.8, 61.6, y0 + 1.42, 0.05); }
  { const m = goypPano(3.6, 1.7, Q => { Q.V(0, 0, 3.6, 1.7, 'rgba(120,190,110,.55)'); Q.Q(0, 0, 3.6, 0.35, 'rgba(70,140,58,.85)'); for (let i = 0; i < 40; i++) Q.Q(R() * 3.4, R() * 1.3, 0.12 + R() * 0.25, 0.08 + R() * 0.2, `rgba(${60 + R() * 60 | 0},${130 + R() * 60 | 0},58,.55)`); }, 60); c('vcol', 3.8, 1.9, 0.06, 69.2, y0 + 1.75, 0.01, '#2b2f31'); prPlano(g, K, m, 3.6, 1.7, 69.2, y0 + 1.75, 0.05); }
  { const cv = cnv(420, 200), x = cv.getContext('2d'); x.clearRect(0, 0, 420, 200); x.fillStyle = '#6d6455'; x.textAlign = 'center'; x.font = '700 46px "Barlow Condensed", "Arial Narrow", Arial, sans-serif'; ['HOSPITAL COMARCAL', 'DE', 'MONFORTE'].forEach((t, i) => x.fillText(t, 210, 50 + i * 60, 400)); prPlano(g, K, std({ map: toTex(cv, false), alphaTest: 0.4, roughness: 0.9 }), 2.8, 1.33, 54.6, y0 + 1.8, 0.03); }
  // mastros con bandeiras: a galega, a española e a europea
  [[55.5, ['#f1f2ef', '#f1f2ef'], '#5aa3d6'], [59.5, ['#b3262b', '#e3b52c', '#e3b52c', '#b3262b'], null], [63.5, ['#24458f'], '#e3c52c']].forEach(([x, F2, s], i) => { const p = new THREE.CylinderGeometry(0.04, 0.05, 9.4, 7); p.translate(x, H1 + 1, -0.35); L.vcol.add(colorize(p, '#c9cccb')); const n = F2.length; F2.forEach((q, k) => { const f = boxGeo(0.62, 1.3 / n, 0.03); f.rotateY(0.3); f.translate(x + 0.32, H1 + 4.6 - (k + 0.5) * 1.3 / n, -0.33); L.vcol.add(colorize(f, q)); }); if (s) { const f = boxGeo(i ? 0.24 : 0.16, i ? 0.24 : 1.35, 0.045); f.rotateZ(i ? 0.78 : 0.44); f.rotateY(0.3); f.translate(x + 0.32, H1 + 3.95, -0.33); L.vcol.add(colorize(f, s)); } });
  // cubertas: casetón, antenas e equipos
  L.vcol.add(colorize(obraPlanta([[0.3, -19.7], [l - 0.3, -19.7], [l - 0.3, zu - 0.4], [0.3, zu - 0.4]], H2, H2 + 0.05), '#a7a59d')); caixa(41, 51, H2, 2.3, -15, -9, '#b4bcba', 'vcol'); c('vcol', 10.4, 0.14, 6.4, 46, H2 + 2.35, -12, '#7f8683'); for (const [x, h] of [[34, 3.4], [42.4, 5.4], [47.8, 4.2]]) { c('vcol', 0.05, h, 0.05, x, H2 + (x > 40 ? 2.3 : 0) + h / 2, -11, '#8c9294'); for (const k of [0.55, 0.75, 0.92]) c('vcol', 0.9 - k * 0.5, 0.03, 0.03, x, H2 + (x > 40 ? 2.3 : 0) + h * k, -11, '#8c9294'); }
  for (const x of [12, 26, 70, 84, 97]) { caixa(x, x + 3, H2, 1.2, -13, -10, '#c4c6c2', 'vcol'); c('vcol', 2.6, 0.5, 0.05, x + 1.5, H2 + 0.6, -9.98, '#7d8482'); }
  // colisións: o corpo baixo e o alto
  addBoxCol(0, -16.6, l, 0, H1 + 5, 'edif', -5); addBoxCol(0, -20, l, zu, H2 + 5, 'edif', -5);
  // caras norte e sur do corpo dianteiro
  for (const [a, b] of [[[0, -16.6], [0, 0]], [[l, 0], [l, -16.6]]]) { const S = obraCara(a, b); hospGrupo(L, S, 2.4, 8, y0 + 2.55, 1.3, 1.4, 0.04, 1.5, 2); for (const y of [H1 + 0.95, H1 + 3.35]) hospGrupo(L, S, a[1] ? 1.4 : 5, 7, y, 1.12, y > H1 + 2 ? 1.4 : 0.85, 0.04, 1.45, 3); }
}
/* o resto das naves: corpo de consultas con lucernarios, galería de unión e á traseira de tres andares con teito metálico */
function hospCorpos(L) {
  const o = HOSP, F = o.F, cor = '#dedbd1', P = [[0, -16.4], [104.3, -16.4], [104.3, -59], [0, -59]].map(p => F.pt(...p)), H = 8.4, f = (Q, y0, y1, col) => L.form.add(colorize(hospUV(obraPlanta(Q, y0, y1)), col));
  f(P, -1, H, cor); L.vcol.add(colorize(obraPlanta(P, H, H + 0.05), '#b3b1a9')); f(o.dentro, -1, 6.5, cor); L.vcol.add(colorize(obraPlanta(o.dentro, 6.5, 6.6), '#a19d92'));
  const cs = (x0, x1, z0, z1, y, h, col, lote = 'vcol') => L[lote].add(colorize(obraPlanta([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(p => F.pt(...p)), y, y + h), col));
  for (let i = 0; i < 6; i++) { cs(12 + i * 7.4, 16.4 + i * 7.4, -27, -22.5, H, 1.1, '#6f7472'); cs(12.4 + i * 7.4, 16 + i * 7.4, -26.6, -22.9, H + 1.1, 0.1, '#d9dcd8'); } cs(60, 96, -42, -24, H, 1.7, '#d3d3cd'); cs(12, 48, -46, -34, H, 1.5, '#cfcfc9'); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) cs(60 + i * 7.6, 65.4 + i * 7.6, -56 + j * 4.2, -53.4 + j * 4.2, H, 0.75, '#9db8c4', 'vidro');
  for (const [a, b] of [[P[3], P[0]], [P[1], P[2]], [P[2], P[3]]]) { const K = obraCara(a, b); for (const y of [2.6, 6]) for (let x = 3; x + 13 < K.L; x += 16.5) hospGrupo(L, K, x, 9, y, 1.15, 1.35, 0.04, 1.45, x | 0); }
  addOBB(...F.pt(52.15, -37.7), 52.15, 21.3, F.rot, H + 5, 'edif'); rdCol(o.dentro, 6.6);
  // á traseira
  { const Q = o.ala, h = 11.6; f(Q, -1, h, cor); rdCol(Q, h + 1.5); Q.forEach((a, i) => { const b = Q[(i + 1) % 4], c = polyCentroid(Q), K = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0 ? obraCara(a, b) : obraCara(b, a); for (const y of [2.4, 5.8, 9.2]) for (let x = 3; x + 13 < K.L; x += 16.4) hospGrupo(L, K, x, 9, y, 1.15, 1.35, 0.04, 1.45, x + y | 0); K.pon(L.vcol, obraCaixa(K.L + 0.3, 0.3, 0.4, K.L / 2, h + 0.05, 0), '#a19c8e'); });
    const m = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], e = [m(Q[0], Q[3], 0.06), m(Q[1], Q[2], 0.06), m(Q[1], Q[2], 0.94), m(Q[0], Q[3], 0.94)], r = [m(Q[0], Q[3], 0.5), m(Q[1], Q[2], 0.5)], v = (p, y) => [p[0], y, p[1]], y0 = h + 0.2, y1 = h + 2.3; emblemaTeito(L.vcol, [[v(e[0], y0), v(e[1], y0), v(r[1], y1)], [v(e[0], y0), v(r[1], y1), v(r[0], y1)], [v(e[3], y0), v(e[2], y0), v(r[1], y1)], [v(e[3], y0), v(r[1], y1), v(r[0], y1)]], '#c9cac5'); L.vcol.add(colorize(obraPlanta(Q, h, h + 0.05), '#9a978d')); }
  { const c = polyCentroid(o.fronte); reserve(o.osm.p, 'Hopital Público de Monforte de Lemos'); G.hospital = c; }
}
/* rampla de acceso, beirarrúa, noiro de herba, muro rosado con escaleira e sebes */
function hospAcceso(A, scene) {
  const o = HOSP, F = o.F, h = o.altura, zm = o.muro, [e0, e1] = o.escada, l = o.l, W = RD.W, hz = (s, z) => z <= 8 ? h(s) : h(s) * lerp(1, 0.66, (z - 8) / (zm - 8));
  const malla = (lote, s0, s1, z0, z1, dy, uvm, nz, cor) => { const ns = Math.ceil((s1 - s0) / 2), pos = [], uv = [], v = (i, j) => { const s = lerp(s0, s1, i / ns), z = lerp(z0, z1, j / nz), [x, y] = F.pt(s, z); pos.push(x, terrainH(x, y) + Math.max(0.02, hz(s, z)) + dy, y); uv.push(s / uvm, z / uvm); }; for (let i = 0; i < ns; i++) for (let j = 0; j < nz; j++) { v(i, j); v(i, j + 1); v(i + 1, j); v(i + 1, j); v(i, j + 1); v(i + 1, j + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); lote.add(cor ? colorize(g, cor) : g); };
  malla(A.chan, 1, l, 0, 1.8, 0.16, 2.4, 1); malla(A.asfalto, 1, l, 1.8, 7.4, 0.06, 12, 2); malla(A.chan, 1, l, 7.4, 8, 0.14, 2.4, 1); for (const [a, b] of [[1, e0], [e1, l]]) malla(A.ceo, a, b, 8, zm, 0.1, 5, 2);
  malla(A.raia, 6, 52, 1.95, 2.07, 0.075, 4, 1, '#c9a52a'); malla(A.raia, 74, 101, 1.95, 2.07, 0.075, 4, 1, '#c9a52a');
  rdChan(A.chan, [[1, zm + 0.3], [l, zm + 0.3], [l, 13.9], [1, 13.9]].map(p => F.pt(...p)), 0.1, null, 2.4, 4);
  const pon = obraPon(F), cx = (lote, sx, sy, sz, x, y, z, cor) => pon(A[lote], obraCaixa(sx, sy, sz, 0, y, 0, [4, 4]), x, z, cor);
  // bordo da beirarrúa e muro rosado do noiro
  for (let s = 1; s < l - 0.5; s += 2) { const m = s + 1, y = h(m); cx('pedra', 2.02, 0.4, 0.14, m, y - 0.03, 1.84, '#aeaaa0'); if (m > e0 - 0.6 && m < e1 + 0.6) continue; const t = hz(m, zm) + 0.28; cx('cal', 2.02, t + 0.4, 0.3, m, t / 2 - 0.2, zm, '#a07c70'); cx('cal', 2.06, 0.08, 0.38, m, t + 0.03, zm, '#8a685c'); const [x, z] = F.pt(m, zm); addOBB(x, z, 1.02, 0.16, F.rot, t + 0.1, 'muro', 0); }
  // escaleira de catorce chanzos, con peitorís e pasamáns
  { const n = 14, Y = h(59), p = (zm + 0.2 - 7.9) / n; for (let i = 0; i < n; i++) { const z = zm + 0.2 - (i + 0.5) * p, y = (i + 1) * Y / n; cx('pedra', e1 - e0, y + 0.3, p + 0.01, (e0 + e1) / 2, y / 2 - 0.15, z, i % 2 ? '#aba799' : '#b5b1a3'); const v = G._frame; G._frame = { ox: F.ox, oz: F.oz, rot: F.rot }; addSWRect(e0, z - p / 2, e1, z + p / 2, y); G._frame = v; }
    for (const s of [e0 - 0.16, e1 + 0.16]) { const g = new THREE.ExtrudeGeometry(new THREE.Shape([[8, -0.3], [zm + 0.5, -0.3], [zm + 0.5, 0.75], [zm, 0.95], [8, Y + 0.75]].map(q => new THREE.Vector2(-q[0], q[1]))), { depth: 0.3, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-0.15, 0, 0); pon(A.cal, g, s, 0, '#a07c70'); for (let k = 0; k < 4; k++) { const z = 8.4 + k * 1.2; cx('vcol', 0.04, 0.6, 0.04, s, lerp(Y + 0.75, 0.95, (z - 8) / (zm - 8)) + 0.25, z, '#33383a'); } const b = boxGeo(0.05, 0.05, Math.hypot(4, Y - 0.2)); b.rotateX(Math.atan2(Y - 0.2, zm - 8)); b.translate(0, (Y + 1.7) / 2 + 0.5, 0); pon(A.vcol, b, s, (8 + zm) / 2, '#33383a'); const [x, z] = F.pt(s, (8 + zm) / 2 + 0.1); addOBB(x, z, 0.16, (zm - 8) / 2 + 0.2, F.rot, Y + 0.9, 'peitoril', 0); } }
  // o que se pisa: rampla en banzos baixos e noiro
  { const v = G._frame; G._frame = { ox: F.ox, oz: F.oz, rot: F.rot }; let s = 1; while (s < l) { let t = s + 0.25; if (h(s) === o.y && h(s + 30) === o.y) t = s + 30; else while (t < l && Math.abs(h(t) - h(s)) < 0.09 && t - s < 8) t += 0.25; t = Math.min(t, l); const y = (h(s) + h(t)) / 2; addSWRect(s, 1.8, t, 8, y + 0.06); addSWRect(s, 0, t, 1.8, y + 0.16); if (y > 0.05) for (const [a, b] of [[s, Math.min(t, e0)], [Math.max(s, e1), t]]) if (b - a > 0.05) for (let k = 0; k < 4; k++) { const z = 8 + k * (zm - 8) / 4; addSWRect(a, z, b, z + (zm - 8) / 4, hz((a + b) / 2, z + 0.5) + 0.1); } s = t; } G._frame = v; }
  const P = [[-3, -1], [l + 3, -1], [l + 3, 14.2], [-3, 14.2]].map(p => F.pt(...p)); (G.semArbores = G.semArbores || []).push([[-6, -1], [l + 30, -1], [l + 30, 34], [-6, 34]].map(p => F.pt(...p)), o.osm.p); (G.ocosTarde = G.ocosTarde || []).push(P, o.osm.p);
  // vexetación: conífera alta, sebes, arbustos e plataneiros podados diante dos coches
  const verde = (x, z, s, k, y = 0) => { const [a, b] = F.pt(x, z); arbore('mata', a, terrainH(a, b) + y, b, s, x, new THREE.Color(0.07 * k, 0.12 * k, 0.04 * k), s); }; for (const [x, z, s] of [[54.6, 9.6, 0.8], [56.2, 10.4, 0.7], [62.4, 9.4, 0.75], [30, 9.6, 1], [31.2, 9.8, 0.9], [76, 9.4, 1.1], [77.6, 9.6, 1], [84, 9.4, 0.8], [20, 9.6, 0.9]]) verde(x, z, s, 1 + (x % 3) * 0.2, hz(x, z) + s * 0.6); for (let x = 84; x < 102; x += 0.9) verde(x, 8.9, 0.6, 0.9, hz(x, 8.9) + 0.45);
  { const [x, z] = F.pt(86, 10.2); arbore('cedro', x, terrainH(x, z) + hz(86, 10.2), z, 1.25, 1, new THREE.Color(0.035, 0.07, 0.035), 1.7); addCircCol0(x, z, 0.35, 8, 'árbore'); const [u, v] = F.pt(96, 10.6); arbore('platano', u, terrainH(u, v) + 0.4, v, 0.75, 2, new THREE.Color(0.3, 0.26, 0.05), 0.75); addCircCol0(u, v, 0.2, 5, 'árbore'); }
  for (const x of [4, 18.5, 33, 46, 66, 80, 96, 110, 122]) { escArbore(A, pon, x, 30.5, 7.2, false); const [a, b] = F.pt(x, 30.5); addCircCol0(a, b, 0.3, 4, 'árbore'); }
  // farolas do acceso, sinais e aparcabicis
  for (const s of [10, 34, 50, 74, 92]) { const [x, z] = F.pt(s, 8.6), [a, b] = F.pt(s, 0); const g = new THREE.CylinderGeometry(0.045, 0.07, 5.2, 7); g.translate(0, 2.6 + h(s), 0); pon(A.vcol, g, s, 8.6, '#7d8486'); cx('vcol', 0.12, 0.08, 1, s, h(s) + 5.2, 8.2, '#7d8486'); cx('luz', 0.2, 0.05, 0.4, s, h(s) + 5.13, 7.8, '#ffffff'); G.lamps.push({ x: lerp(x, a, 0.1), y: h(s) + 5, z: lerp(z, b, 0.1) }); addCircCol0(x, z, 0.1, 6, 'farola'); }
  for (const s of [55.4, 56.6, 62, 63.2]) for (const d of [-0.4, 0.4]) { cx('vcol', 0.05, 0.85, 0.05, s + d, 0.5, 13.3, '#6f7678'); if (d > 0) cx('vcol', 0.85, 0.05, 0.05, s, 0.92, 13.3, '#6f7678'); }
  { const [x, z] = F.pt(-4, 12.4); rdSinal(A, x, z, F.rot + 0.5, 4, { w: 1.5, h: 1.4, y: 2, pes: 2 }); }
}
/* aparcadoiros cubertos con chapa clara, coches debaixo e caseta branca coa hedra seca */
function hospCuberto(A, scene) {
  const o = HOSP, W = RD.W, [n0, n1] = [caneTramo([-530.6, -407], [-505.3, -392.9]), null], corpo = (T, w, rot) => { const L0 = T.l, F2 = makeFrame(...T.at(0), T.ry); const cha = [[-1, -w / 2 - 0.4], [L0 + 1, -w / 2 - 0.4], [L0 + 1, w / 2 + 0.1], [-1, w / 2 + 0.1]].map(p => F2.pt(...p)); rdChan(A.asfalto, cha, 0.066, null, 12, 5); G.semArbores.push(cha); G.ocosTarde.push(cha);
    const tr = Math.ceil(L0 / 20); for (let q = 0; q < tr; q++) { const a = q * L0 / tr, b = (q + 1) * L0 / tr; rixido(A, scene, F2, (a + b) / 2, 0, L => { const K = obraCara([0, 0], [1, 0]), c = prCx(L, K), l = b - a, m = (a + b) / 2, inc = 0.05; const g = new THREE.PlaneGeometry(l, w, Math.round(l / 0.35), 1); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, i % 2 ? 0.035 : -0.035); } g.rotateX(-Math.PI / 2 + inc); g.translate(m, 2.75, 0); g.computeVertexNormals(); L.chapa.add(colorize(g.toNonIndexed(), '#a9b6a4')); c('vcol', l, 0.2, 0.06, m, 2.62, w / 2 - 0.02, '#c9cfc4'); c('vcol', l, 0.16, 0.06, m, 2.78, -w / 2 + 0.02, '#c9cfc4');
        for (let x = a + 2.5; x < b; x += 5) { c('vcol', 0.12, 2.7, 0.12, x, 1.35, w / 2 - 0.5, '#8d948f'); c('vcol', 0.09, 0.12, w - 0.3, x, 2.62, 0, '#8d948f'); addCircCol(x, w / 2 - 0.5, 0.1, 2.7, 'poste'); } addTeito([[a, -w / 2], [b, -w / 2], [b, w / 2], [a, w / 2]], 2.55, 2.86, F2.pt(m, 0)); }); }
    for (let x = 0; x <= L0; x += 2.5) { rdLina(A.raia, [F2.pt(x, -w / 2), F2.pt(x, w / 2)], 0.1, 0.09, '#cfcfc9'); if (x + 2.5 > L0) break; const [u, v] = F2.pt(x + 1.25, 0); if (cenHash(x | 0, rot, 7) < 0.7) G.parking.push({ x: u, z: v, yaw: F2.rot + (cenHash(x | 0, 9) < 0.6 ? 0 : Math.PI) }); } };
  corpo(caneTramo(o.F.pt(-5, 23.4), o.F.pt(128, 23.4)), 5.2, 1); corpo(n0, 5, 2);
  // caseta de instalacións, con cuberta de chapa e hedra seca
  rixido(A, scene, o.F, 51, 28.8, (L, g) => { const K = obraCara([0, 0], [1, 0]), c = prCx(L, K); c('cal', 6.4, 3.5, 4.6, 51, 1.55, 29, '#dedcd2'); c('vcol', 6.7, 0.12, 4.9, 51, 3.34, 29, '#b9beb8'); c('vcol', 1.3, 2, 0.05, 52.4, 1, 31.32, '#8f9478'); c('vcol', 0.04, 2, 0.07, 52.4, 1, 31.33, '#6f7460'); for (let i = 0; i < 90; i++) { const x = 47.9 + R() * 3.2, y = R() * 3.1, s = 0.3 + R() * 0.9, q = boxGeo(0.025, s, 0.025); q.rotateZ((R() - 0.5) * 1.8); if (i % 2) { q.translate(x, y, 31.33); } else { q.rotateY(Math.PI / 2); q.translate(47.78, y, 26.8 + R() * 4.4); } L.vcol.add(colorize(q, ['#6b5a48', '#7d6a55', '#54483c'][i % 3])); } addBoxCol(47.8, 26.7, 54.2, 31.3, 3.4, 'caseta'); });
}
/* aparcadoiro grande do sur: asfalto e fileiras dobres paralelas á rúa de diante */
function hospCoches(A) {
  const P = HOSP.coches, T = caneTramo(P[0], P[7]), F = makeFrame(...P[0], T.ry); G.semArbores.push(P); G.ocosTarde.push(P); rdChan(A.asfalto, P, 0.066, null, 12, 6); G.namedZones.push({ n: 'Aparcadoiro do Hospital', p: P });
  const den = (u, v) => { const [x, z] = F.pt(u, v); return inPoly(x, z, P) && !inRoad(x, z, 1.2); };
  const s = inPoly(...F.pt(T.l / 2, 8), P) ? 1 : -1; for (let f = 0; f < 6; f++) for (const lado of [0, 1]) { const v = s * (5 + f * 15.4 + lado * 4.9); for (let u = 3; u < 90; u += 2.6) { if (!den(u - 1.3, v - 2.4) || !den(u + 1.3, v + 2.4) || !den(u + 1.3, v - 2.4) || !den(u - 1.3, v + 2.4)) continue; rdLina(A.raia, [F.pt(u - 1.3, v - 2.35), F.pt(u - 1.3, v + 2.35)], 0.1, 0.09, '#cfcfc9'); if (cenHash(f * 2 + lado, u | 0, 13) < 0.72) { const [x, z] = F.pt(u, v); G.parking.push({ x, z, yaw: F.rot + (cenHash(u | 0, f, 3) < 0.6 ? 0 : Math.PI) }); } } }
  for (const [u, f] of [[12, 0], [38, 1], [20, 2], [44, 3], [14, 4]]) { const v = s * (7.45 + f * 15.4); if (!den(u, v)) continue; const [x, z] = F.pt(u, v); rdFarola(A, x, z, F.rot, 8); rdFarola(A, x + 0.01, z, F.rot + Math.PI, 8); }
}
