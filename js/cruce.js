'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · o cruce do Paseo de Lugo con Carude e a Rúa Acea Nova
   Segundo dúas fotos de Oscar: a casa branca da esquina (baixo de pedra, seis balcóns e bufarda), o café do toldo vermello,
   o edificio branco estreito tras o muro dos Escolapios, o remate de formigón do muro, os colectores, os sinais e os dous pasos.
   As plantas son as do Catastro. Supostos: as caras que non se ven, os interiores e o nome do café (ROTULOS.cruce).
   ========================================================== */
const CRUCE = {
  casa: { P: [[-414.3, 831.5], [-408.8, 823.6], [-418.4, 816.9], [-421.2, 817], [-425.8, 821.8]], H: 9.75 },
  cafe: { P: [[-397.2, 835.2], [-403.1, 832.2], [-404.2, 832.4], [-413.2, 845.3], [-405.6, 849.2], [-402.5, 844.1]], H: 6.9 },
  atras: { P: [[-402.5, 844.1], [-405.6, 849.2], [-409.3, 856.9], [-404.4, 859.7], [-400, 862.2], [-395.9, 854.6], [-393.4, 855.9], [-392, 853.4], [-399.9, 846.2], [-399.5, 845.6]], H: 3.5 },
  nova: { P: [[-421.5, 806.4], [-419.7, 804.1], [-420.7, 803.2], [-430, 794.6], [-432.1, 797.2], [-433.1, 798.4], [-432.7, 799.9]], H: 11.3 },
  X: [-404.5, 824.3], u: [0.882, 0.471], a: [0.67, 0.742], cor: { cal: '#efede6', crema: '#cdc3a8', beixe: '#c0ae8b', gris: '#8d8a84', ferro: '#3c3f40' },
};
for (const b of OSM.bldgs) if (b.cat && !b.modelo) { let x = 0, z = 0; for (const q of b.p) { x += q[0] / b.p.length; z += q[1] / b.p.length; } const q = b.p[0], e = (a, c) => Math.abs(q[0] - a) < 0.1 && Math.abs(q[1] - c) < 0.1; if (e(-404.4, 859.7) || e(-425.8, 821.8) || e(-421.8, 804.5) || e(-432.3, 798.9)) b.modelo = 1; }
CRUCE.dentro = (x, z) => x > -408 && x < -388 && z > 815 && z < 840;      // aquí as farolas pónense a man
CRUCE.at = (s, d = 0) => { const { X, u } = CRUCE; return [X[0] + u[0] * s - u[1] * d, X[1] + u[1] * s + u[0] * d]; };      // polo Paseo de Lugo: metros dende o cruce e metros do eixo (d positivo, cara ao café)

/* ---------- debuxos: un só lenzo de 20 × 5 m ---------- */
const CRUCE_ATLAS = [20, 5];
function cruceAtlas() {
  return goypPano(...CRUCE_ATLAS, P => {
    const { Q, T, V, x, k, X, Y } = P, c = CRUCE.cor;
    // baixo da casa branca, 9,63 m: perpiaño claro e tres portas verdes con reixa labrada
    P.pedra(0, 0, 9.65, 3.5, 0.5, 1.05, [188, 180, 158], 0.06); for (const a of [1.55, 4.75, 7.95]) {
      Q(a - 0.82, 0, 1.64, 3, '#a79f8a'); Q(a - 0.62, 0, 1.24, 2.8, '#1a2622'); for (const s of [-0.55, 0.05]) { Q(a + s, 0.12, 0.5, 0.75, '#24352f'); V(a + s, 1, 0.5, 1.6, 'rgba(255,214,150,.5)', 0.6); }
      x.strokeStyle = '#0e1513'; x.lineWidth = 0.028 * k; for (const s of [-0.3, 0.3]) { for (const y of [1.25, 1.75, 2.25]) { x.beginPath(); x.arc(X(a + s), Y(y), 0.17 * k, 0, 7); x.stroke(); x.beginPath(); x.arc(X(a + s), Y(y), 0.07 * k, 0, 7); x.stroke(); } x.beginPath(); x.moveTo(X(a + s), Y(1)); x.lineTo(X(a + s), Y(2.6)); x.stroke(); } Q(a - 0.01, 0, 0.03, 2.8, '#0c1210'); }
    // costado: portal branco de dúas follas con vidro azulado
    Q(9.9, 0, 1.7, 2.9, c.crema); Q(10.05, 0, 1.4, 2.75, '#e4e6e6'); for (const s of [10.13, 10.8]) { Q(s, 0.15, 0.57, 0.85, '#cfd4d6'); V(s, 1.15, 0.57, 1.45, 'rgba(255,214,150,.4)', 0.5); Q(s, 1.15, 0.57, 1.45, 'rgba(130,160,196,.35)'); }
    // café, 6,6 m
    Q(11.8, 0, 6.65, 3.5, c.beixe); Q(11.8, 0, 6.65, 0.5, c.gris); for (const [a, w] of [[12.1, 2.35], [15.95, 2.25]]) { Q(a, 0, w, 2.75, '#2a211c'); V(a + 0.08, 0.5, w - 0.16, 2.15, 'rgba(255,206,140,.75)', 0.2); Q(a + 0.08, 0.06, w - 0.16, 0.4, '#3a2d25'); for (let i = 0; i < w / 0.16 - 2; i++) if (cenHash(a, i, 5) < 0.7) Q(a + 0.16 + i * 0.16, 1.5, 0.06, 0.2 + cenHash(a, i) * 0.14, ['#3c5a34', '#7a3a1c', '#c9a24a', '#5a2430'][i % 4]); Q(a + w / 2, 0, 0.06, 2.7, '#2a211c'); } Q(14.7, 0, 1, 2.6, '#2a211c'); V(14.82, 0.5, 0.76, 1.95, 'rgba(255,206,140,.75)', 0.25);
    // letras do toldo
    Q(0, 4.2, 5, 0.45, TERRA.cor.vermello, 'rgba(70,14,24,.5)'); T(ROTULOS.cruce, 2.5, 4.43, 0.32, '#efe6dc', 4.6, 'rgba(255,240,220,.55)');
    // sinais: prohibido entrar e alto
    Q(6, 3.9, 1, 1, '#b3252b'); Q(6.14, 4.3, 0.72, 0.2, '#f4f4f0'); Q(7.4, 3.9, 1, 1, '#f4f4f0'); x.fillStyle = '#b3252b'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4; x.lineTo(X(7.9) + Math.cos(a) * 0.47 * k, Y(4.4) + Math.sin(a) * 0.47 * k); } x.fill(); T('STOP', 7.9, 4.39, 0.42, '#f4f4f0', 0.8);
    // teas de aceiro dos colectores
    Q(9, 3.9, 1.4, 1, '#68716f'); for (let i = 0; i < 12; i++) Q(9 + i * 0.12, 3.9, 0.035, 1, 'rgba(20,24,24,.35)'); Q(9.45, 4.1, 0.5, 0.55, '#e6e8e4'); Q(9.52, 4.5, 0.36, 0.08, '#3f7f58');
  }, 44);
}
function crucePano(L, K, [a, b, w, h], sw, sh, x, y, z, g = new THREE.PlaneGeometry(1, 1)) { const u = g.attributes.uv, [W, H] = CRUCE_ATLAS; for (let i = 0; i < u.count; i++) u.setXY(i, (a + 0.01 + u.getX(i) * (w - 0.02)) / W, (b + 0.01 + u.getY(i) * (h - 0.02)) / H); g.scale(sw, sh, 1); g.translate(x, y, z); K.pon(L.cruce, g); }

function buildCruce(B, scene) {
  const vila = _rng; _rng = mulberry32(8243); const M = rondaLotes(), C = CRUCE; M.cruce = new Batch(cruceAtlas(), { cast: false }); const A = Object.assign({}, B, M);
  const casa = (o, fn) => { const c = polyCentroid(o.P); rixido(A, scene, RD.W, c[0], c[1], L => fn(L, o)); }; casa(C.casa, cruceCasa); casa(C.cafe, cruceCafe); casa(C.nova, cruceNova);
  cruceRua(A); rdRemata(M, scene); _rng = vila;
}

/* ---------- a casa branca da esquina ---------- */
function cruceCasa(L, o) {
  const c = CRUCE.cor, { P, H } = o; terraCorpo(L, o, c.cal, null, 0.3, '#e6c4b2', 2); const K = obraCara(P[0], P[1]), l = K.L, q = prCx(L, K), N = obraCara(P[1], P[2]), n = prCx(L, N), xs = [1.55, 4.75, 7.95].map(x => x * l / 9.65);
  crucePano(L, K, [0, 0, 9.65, 3.5], l, 3.5, l / 2, 1.75, 0.02);
  // impostas, cornixa dobre e cadeas de pedra, nas caras que dan á rúa
  for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 4]]) { const F = obraCara(P[i], P[j]), f = prCx(L, F); f('pedra', F.L + 0.08, 0.2, 0.14, F.L / 2, 3.6, 0.05, c.crema); f('cal', F.L + 0.2, 0.3, 0.24, F.L / 2, H - 0.12, 0.1, c.crema); f('cal', F.L + 0.5, 0.12, 0.46, F.L / 2, H + 0.08, 0.2, c.crema); if (i) f('pedra', F.L, 0.7, 0.06, F.L / 2, 0.3, 0.02, '#b9b2a0'); f('vcol', 0.09, H - 0.2, 0.09, F.L - 0.14, H / 2, 0.07, '#b9b8b0'); }
  const cerco = (F, x, y, w, h) => { const f = prCx(L, F); f('pedra', w + 0.44, h + 0.3, 0.06, x, y + 0.04, 0.02, c.crema); f('pedra', w + 0.62, 0.12, 0.16, x, y + h / 2 + 0.22, 0.06, c.crema); };
  for (const [i, y] of [[0, 3.85], [1, 6.85]]) {
    xs.forEach((x, k) => { cerco(K, x, y + 1.08, 1.05, 2.1); terraFies(L, K, x, y + 1.08, 1.05, 2.1, (k * 2 + i) % 6, 0.03); goypVaranda(L, K, x, y, 1.95, 0.72, 0.03, '#8d9192', c.crema); if ((k + i) % 2) for (const s of [-0.55, 0.45]) { q('vcol', 0.3, 0.2, 0.22, x + s, y + 0.1, 0.5, '#4d4a47'); K.pon(L.vcol, xform(new THREE.IcosahedronGeometry(0.17, 0), x + s, y + 0.28, 0.5), '#50692f'); } });
    for (const x of [3.3, 8.1]) { cerco(N, x, y + 1.02, 0.95, 1.95); terraFies(L, N, x, y + 1.02, 0.95, 1.95, (x + i * 3 | 0) % 6, 0.03); for (const h of [0.15, 0.6, 0.95]) n('vcol', 1.15, 0.04, 0.04, x, y + h, 0.2, c.ferro); for (let k = 0; k <= 8; k++) n('vcol', 0.02, 0.85, 0.02, x - 0.55 + k * 0.1375, y + 0.53, 0.2, c.ferro); if (x > 5 && !i) { n('vcol', 0.9, 0.16, 0.2, x, y + 0.08, 0.3, '#7a4a34'); for (const s of [-0.3, 0, 0.3]) N.pon(L.vcol, xform(new THREE.IcosahedronGeometry(0.15, 0), x + s, y + 0.25, 0.32), s ? '#b8344a' : '#55702f'); } }
  }
  crucePano(L, N, [9.9, 0, 1.7, 2.9], 1.7, 2.9, 7.2, 1.45, 0.05); terraFies(L, N, 10.2, 1.7, 0.6, 0.8, 1); n('pedra', 1, 0.5, 0.1, 1.5, 3.1, 0.03, c.crema); goypFarol(L, N, 1.5, 5.1);
  // galería branca no chafrán e fiestras sinxelas na outra cara
  const G2 = obraCara(P[2], P[3]); for (const y of [3.95, 6.9]) terraGal(L, G2, 0.2, G2.L - 0.2, y, 2.45, 0.6, 0.35, y | 0); terraTras(L, P, [[3, 3.2]], H, 3, 1);
  // bufarda de dúas augas, cheminea branca e antena
  { const x = 4.9, y = H + 0.75; q('cal', 1.45, 1.5, 2.6, x, y, -1.5, c.cal); terraFies(L, K, x, y + 0.12, 0.85, 0.85, 3, -0.18); for (const s of [-1, 1]) { const g = obraCaixa(1.25, 0.1, 3.2, 0, 0, 0, [1.4, 1.4]); g.rotateZ(-s * 0.62); g.translate(x + s * 0.48, y + 1.03, -1.35); K.pon(L.tella, g, '#d9a993'); } const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute([x - 0.72, y + 0.74, -0.19, x + 0.72, y + 0.74, -0.19, x, y + 1.28, -0.19], 3)); t.setAttribute('uv', new THREE.Float32BufferAttribute(Array(6).fill(0.3), 2)); t.computeVertexNormals(); K.pon(L.cal, t, '#a5624c'); }
  q('cal', 0.85, 2.9, 0.75, l - 1.1, H + 0.9, -1.7, c.cal); q('vcol', 1.05, 0.1, 0.95, l - 1.1, H + 2.4, -1.7, '#3a3d3f'); { const g = new THREE.ConeGeometry(0.72, 0.42, 4); g.rotateY(Math.PI / 4); g.translate(l - 1.1, H + 2.66, -1.7); K.pon(L.vcol, g, '#33373a'); } { const p = goypPunto(K, 3.1, 0, -2.2); terraAntena(L, p.x, p.z, H + 1.2, 3); }
  // dous cables de lado a lado da rúa
  const inv = new THREE.Matrix4().copy(N.M).invert(), b = new THREE.Vector3(CRUCE.nova.P[0][0], 0, CRUCE.nova.P[0][1]).applyMatrix4(inv); for (const h of [0, 0.35]) { const at = t => [lerp(0.5, b.x, t), lerp(6.5, 6.9, t) + h - Math.sin(t * Math.PI) * 0.35, lerp(0.1, b.z, t)]; for (let i = 0; i < 6; i++) emblemaBarra(L.vcol, N, at(i / 6), at((i + 1) / 6), 0.022, '#26282a'); }
}
/* ---------- o café da outra esquina ---------- */
function cruceCafe(L, o) {
  const c = CRUCE.cor, { P, H } = o, T = CRUCE.atras; terraCorpo(L, o, c.beixe, null, 0.3, '#e2c0ad', 1.5); L.cal.add(colorize(obraPlanta(T.P, -1, T.H), '#a79c86')); L.vcol.add(colorize(obraPlanta(T.P, T.H, T.H + 0.12), '#7d7a72')); maleCol(T.P, T.H, 'tellado', false); { const r = minRect(T.P.slice(1, 7)); addOBB(r.cx, r.cz, r.w / 2 - 1, r.d / 2 - 1, -r.ang, T.H + 5, 'tellado'); }
  const K = obraCara(P[0], P[1]), l = K.L, q = prCx(L, K), S = obraCara(P[2], P[3]), s = prCx(L, S); crucePano(L, K, [11.8, 0, 6.65, 3.5], l, 3.5, l / 2, 1.75, 0.02);
  for (const [F, f] of [[K, q], [S, s]]) { f('pedra', F.L, 0.16, 0.1, F.L / 2, 3.6, 0.04, c.crema); f('cal', F.L + 0.3, 0.22, 0.34, F.L / 2, H - 0.02, 0.14, c.crema); }
  const fies = (F, x, y, w, h, k) => { const f = prCx(L, F); f('pedra', w + 0.4, h + 0.4, 0.06, x, y, 0.02, c.crema); terraFies(L, F, x, y, w, h, k, 0.03); f('vcol', w - 0.06, h * (0.35 + 0.5 * cenHash(k, 3)), 0.03, x, y + h / 2 - h * (0.35 + 0.5 * cenHash(k, 3)) / 2, 0.1, '#e9eae6'); };      // persianas brancas a medio baixar
  [1.15, 3.35, 5.5].forEach((x, k) => fies(K, x, 5.1, 1.05, 1.45, k)); for (let i = 0; i < 5; i++) { fies(S, 1.6 + i * 3.05, 5.1, 1.05, 1.45, i + 3); if (i !== 2) fies(S, 1.6 + i * 3.05, 1.75, 1.05, 1.35, i + 1); } s('vcol', 1.15, 2.3, 0.08, 7.7, 1.15, 0.03, '#4a3526'); s('pedra', S.L, 0.5, 0.06, S.L / 2, 0.22, 0.02, c.gris);
  terraToldo(L, K, 0.1, l - 0.1, 3.3, 1.9, 0.7, [], '#a3232f', true); crucePano(L, K, [0, 4.2, 5, 0.45], 3.7, 0.33, l / 2, 2.42, 1.915); pushLampK(K, l / 2, 2.6, 1, 1);
}
/* ---------- o edificio branco e estreito, tras o muro ---------- */
function cruceNova(L, o) {
  const { P, H } = o, cal = '#f0f0ec'; L.cal.add(colorize(obraPlanta(P, -1, H), cal)); maleCol(P, H); L.vcol.add(colorize(obraPlanta(P, H, H + 0.03), '#a3a19a'));
  const m = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], at = [m(P[0], P[6], 0.24), m(P[1], P[3], 0.2), P[3], P[4], P[5], P[6]]; L.cal.add(colorize(obraPlanta(at, H, H + 2.5), cal)); L.vcol.add(colorize(obraPlanta(at, H + 2.5, H + 2.6), '#8f9290'));
  const K = obraCara(P[0], P[1]), q = prCx(L, K), l = K.L, y = i => 1.55 + i * 2.8, escuro = (F, x, h, w, a) => { const f = prCx(L, F); f('vcol', w + 0.1, a + 0.1, 0.04, x, h, 0.01, '#3d4143'); f('vidro', w, a, 0.04, x, h, 0.03, '#39444a'); f('vcol', 0.05, a, 0.05, x, h, 0.04, '#2f3335'); };
  const reixa = (F, x, h, w) => { const f = prCx(L, F); for (const v of [0, 0.85]) f('vcol', w, 0.04, 0.04, x, h + v, 0.16, '#5b6062'); for (let i = 0; i <= w / 0.14; i++) f('vcol', 0.018, 0.85, 0.018, x - w / 2 + i * 0.14, h + 0.43, 0.16, '#5b6062'); };
  for (let i = 0; i < 4; i++) { escuro(K, l * 0.52, y(i) + 0.2, 1.7, 2.05); if (i) reixa(K, l * 0.52, y(i) - 0.8, 1.9); }
  for (const [a, b, n] of [[6, 0, 4], [1, 3, 4]]) { const F = obraCara(P[a], P[b]), f = prCx(L, F); for (let i = 0; i < 4; i++) for (let k = 0; k < n; k++) { const x = (k + 0.5) * F.L / n; if (a === 1 && k % 2) continue; if (a === 6 && !i && k === 2) { f('vcol', 1.15, 2.3, 0.08, x, 1.15, 0.03, '#33383a'); continue; } const w = k % 2 ? 1.9 : 1.2; escuro(F, x, y(i) + 0.2, w, 1.9); if (i && a === 6) reixa(F, x, y(i) - 0.75, w + 0.16); } f('vcol', F.L, 0.1, 0.16, F.L / 2, H + 0.02, 0.02, '#c9cac5'); }
  // terraza cuberta a medias: peitoril de vidro e pasamáns
  for (const [a, b] of [[P[0], P[1]], [P[1], at[1]], [at[0], P[0]]]) { const F = obraCara(a, b), f = prCx(L, F); f('cal', F.L, 0.3, 0.12, F.L / 2, H + 0.14, -0.08, cal); f('vidro', F.L - 0.06, 0.65, 0.025, F.L / 2, H + 0.64, -0.08, '#a9bcc2'); f('vcol', F.L, 0.045, 0.06, F.L / 2, H + 0.99, -0.08, '#8f9496'); } const A2 = obraCara(at[0], at[1]); escuro(A2, A2.L / 2, H + 1.2, 1.9, 2);
}
/* ---------- a rúa ---------- */
function cruceRua(A) {
  const C = CRUCE, pon = obraPon(RD.W), br = '#dcdcd6', P = C.at, rdP = n => ROADS.find(r => r.name === n && r.pts.some(p => p[0] === C.X[0] && p[1] === C.X[1]));
  for (let d = -3; d <= 3; d++) rdChan(A.raia, [P(5, d - 0.27), P(8.1, d - 0.27), P(8.1, d + 0.27), P(5, d + 0.27)], 0.105, br, 4, 4); rdChan(A.raia, [P(9.3, -3.7), P(9.7, -3.7), P(9.7, -0.3), P(9.3, -0.3)], 0.105, br, 4, 4); { const [x, z] = P(6.5); FIRME.pasos.push({ x, z, r: rdP('Paseo de Lugo') }); }
  const o = [-409.5, 819.9], a = C.a, Z = (s, d) => [o[0] + a[0] * s - a[1] * d, o[1] + a[1] * s + a[0] * d]; for (const d of [-1.65, -0.55, 0.55, 1.65]) rdChan(A.raia, [Z(-1.3, d - 0.27), Z(1.3, d - 0.27), Z(1.3, d + 0.27), Z(-1.3, d + 0.27)], 0.105, br, 4, 4); FIRME.pasos.push({ x: o[0], z: o[1], r: rdP('Rúa Acea Nova') });
  G.parking = G.parking.filter(p => Math.hypot(p.x + 394.5, p.z - 822) > 3);      // a primeira praza en batería tapaba o paso
  // remate de formigón do muro
  const [mx, mz] = LM.comp.pt(...MURO_COLEXIO[2]), w = [0.599, -0.801], f = [0.801, 0.599], ym = -Math.atan2(w[1], w[0]); pon(A.cal, obraCaixa(1.7, 3.5, 0.8, 0, 1.55, 0, [3, 3]), mx + w[0] * 0.5, mz + w[1] * 0.5, '#8b857a', ym); pon(A.cal, obraCaixa(0.35, 3.62, 0.84, 0, 1.56, 0, [3, 3]), mx + w[0] * 1.35, mz + w[1] * 1.35, '#a09a8d', ym);
  // dous colectores grandes contra o muro
  [3.4, 5.5].forEach((s, i) => { const x = mx + w[0] * s + f[0] * 1.25, z = mz + w[1] * s + f[1] * 1.25, y = Math.atan2(f[0], f[1]), c = (sx, sy, sz, a, b, d, q) => pon(A.vcol, obraCaixa(sx, sy, sz, a, b, d), x, z, q, y); c(1.7, 1.2, 1.2, 0, 0.9, 0, '#66706e'); c(1.84, 0.12, 1.3, 0, 1.54, 0, '#48504f'); c(1.6, 0.26, 1.0, 0, 1.7, -0.05, '#59625f'); for (const e of [-0.7, 0.7]) c(0.16, 0.3, 1.0, e, 0.2, 0, '#2c3131'); c(1.5, 0.14, 0.04, 0, 1.42, 0.62, '#1f2424'); crucePano(A, { pon: (lote, g) => pon(lote, g, x, z, null, y) }, [9, 3.9, 1.4, 1], 1.6, 0.95, 0, 0.88, 0.615); addOBB(x, z, 0.86, 0.62, y, 1.8, 'contedor', 0); });
  // sinais: prohibido entrar na Acea Nova e alto para quen sae dela
  const sinal = (x, z, yaw, cadro, n) => { const c = new THREE.CylinderGeometry(0.035, 0.035, 2.6, 7); c.translate(0, 1.3, -0.04); pon(A.vcol, c, x, z, '#9b9f9f', yaw); crucePano(A, { pon: (lote, g) => pon(lote, g, x, z, null, yaw) }, cadro, 0.7, 0.7, 0, 2.3, 0.02, new THREE.CircleGeometry(0.5, n, Math.PI / 8)); const d = new THREE.CircleGeometry(0.35, n, Math.PI / 8); d.rotateY(Math.PI); d.translate(0, 2.3, 0.01); pon(A.vcol, d, x, z, '#8e9393', yaw); addCircCol0(x, z, 0.08, 2.6, 'sinal', 0); };
  { const [x, z] = Z(0.4, -2.75); sinal(x, z, Math.atan2(C.u[0], C.u[1]), [6, 3.9, 1, 1], 24); } { const [x, z] = Z(-2.2, 2.42); sinal(x, z, Math.atan2(-a[0], -a[1]), [7.4, 3.9, 1, 1], 8); }
  // farolas de columna negra con lanterna cilíndrica de vidro
  for (const [s, d] of [[4.4, 4.65], [20, 4.65]]) { const [x, z] = P(s, d), c = (r, h, y, q, l = A.vcol) => { const g = new THREE.CylinderGeometry(r, r, h, 10); g.translate(0, y, 0); pon(l, g, x, z, q); }; c(0.065, 4.5, 2.25, '#1b1d1f'); c(0.13, 0.5, 0.25, '#1b1d1f'); c(0.15, 0.16, 4.5, '#1b1d1f'); c(0.13, 0.55, 4.85, '#ffffff', A.luz); c(0.16, 0.07, 5.15, '#55595b'); addCircCol0(x, z, 0.14, 5.2, 'farola', 0); G.lamps.push({ x, y: 4.8, z }); }
  // mesas baixo o toldo, a carón da fachada, e o parasol branco pechado
  const K = obraCara(C.cafe.P[0], C.cafe.P[1]), en = (x, z) => { const q = goypPunto(K, x, 0, z); return [q.x, q.z]; }; for (const x of MINIMA.on ? [1.5] : [1.4, 5.3]) terraMesa(A.vcol, ...en(x, 0.55), K.ry + Math.PI / 2, 2, 1, true); terraPechado(A.vcol, ...en(6.1, 1.0), 1, '#d9d8d2');
}
