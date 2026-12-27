'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · casas da Praza do Doutor Goyanes e saída da Ponte Vella
   Sobre as plantas do Catastro e segundo as fotos de Oscar: a clínica auditiva á dereita
   ao saír da ponte, a óptica no medio, a Oficina do Peregrino, o hostal de galerías
   brancas e azuis na esquina do Malecón e a casa do estanco ao seu carón.
   Rótulos inventados (ROTULOS.goyanes). As caras que non saen nas fotos son supostas.
   ========================================================== */
const GOYP = {
  clinica: { P: [[-128.8, 196.7], [-126.4, 188.3], [-116.9, 191.1], [-119.6, 199.7]], g: 3.4, H: 12.4 },
  optica: { P: [[-102.7, 202.3], [-108.5, 198.3], [-100.3, 189.9], [-94.9, 198.8], [-99.1, 202.4], [-100.7, 200.3]], g: 3.5, H: 15.7 },
  peregrino: { P: [[-82.5, 189.2], [-78.8, 194.1], [-78.8, 194.7], [-89.2, 206.8], [-91.5, 204.5], [-94.2, 201.7], [-96.1, 199.8]], g: 5.2, H: 13.9 },
  hostal: { P: [[-97.4, 173.6], [-102.7, 173.6], [-102.2, 156.8], [-96.8, 156.8]], g: 3.9, H: 16.7 },
  estanco: { P: [[-89.9, 173.6], [-97.4, 173.6], [-96.8, 156.8], [-89.9, 156.8]], g: 3.7, H: 10.6 },
  // saída da ponte: calzada de adoquín, beirarrúas e o muro que remata o pretil diante da clínica
  calzada: [[-121.6, 180.3], [-119.9, 173.3], [-115.6, 173.4], [-112.9, 172.3], [-111.2, 170.6], [-111.15, 178], [-112.3, 181.6], [-114.3, 183.2], [-116, 181.9], [-118.6, 180.9]],
  sur: [[-121.5, 180.3], [-118.6, 180.9], [-116, 181.9], [-114.4, 183.4], [-113.3, 184.6], [-115.9, 191.4], [-116.7, 191.1], [-116.5, 189.7], [-117.5, 188.3], [-119.4, 185.9], [-120.7, 183.2]],
  norte: [[-119.8, 173.2], [-115.6, 173.3], [-112.9, 172.2], [-112.9, 168.6], [-118.6, 169.4], [-121.2, 169.8]],
  hortas: [[-100.3, 189.8], [-108.5, 198.3], [-102.8, 202.5], [-107, 207.6], [-108.7, 206], [-113.4, 211], [-115, 211.5], [-105, 181.4], [-102, 185.5]],      // entre a beirarrúa das Hortas e as casas
  muro: [[-121.8, 180.6], [-120.8, 183.2], [-119.5, 185.9], [-117.6, 188.3], [-116.6, 189.7]],
};
{ const f = P => { for (const b of OSM.bldgs) if (b.cat && !b.modelo) { let x = 0, z = 0; for (const q of b.p) { x += q[0] / b.p.length; z += q[1] / b.p.length; } if (inPoly(x, z, P)) b.modelo = 1; } }; for (const k of ['clinica', 'optica', 'peregrino', 'hostal', 'estanco']) f(GOYP[k].P); }

/* pano pintado: `fn(P)` en metros, orixe abaixo á esquerda; `luz` vai no lenzo que se acende de noite */
function goypPano(l, h, fn, k = 56) {
  const mk = () => { const c = cnv(Math.round(l * k), Math.round(h * k)), x = c.getContext('2d'); return [c, x]; }, [c, x] = mk(), [e, y] = mk(); y.fillStyle = '#000'; y.fillRect(0, 0, e.width, e.height);
  const Q = (a, b, u, v, col, luz) => { x.fillStyle = col; x.fillRect(a * k, (h - b - v) * k, u * k, v * k); if (luz) { y.fillStyle = luz; y.fillRect(a * k, (h - b - v) * k, u * k, v * k); } };
  const T = (t, a, b, s, col, m, luz) => { for (const [q, f] of luz ? [[x, col], [y, luz]] : [[x, col]]) { q.fillStyle = f; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `800 ${s * k}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`; q.fillText(t, a * k, (h - b) * k, m * k); } };
  // forma: puntos en metros; oco con arco rebaixado ou de medio punto
  const forma = (pts, col, luz) => { for (const [q, f] of luz ? [[x, col], [y, luz]] : [[x, col]]) { q.fillStyle = f; q.beginPath(); pts.forEach(([a, b], i) => q[i ? 'lineTo' : 'moveTo'](a * k, (h - b) * k)); q.closePath(); q.fill(); } };
  const arco = (a, b, u, v, f) => { const r = [[a, b]]; for (let i = 0; i <= 12; i++) { const t = i / 12; r.push([a + u * t, b + v - f + f * Math.sin(Math.PI * t) ** (f > u * 0.35 ? 0.7 : 1)]); } r.push([a + u, b]); return r; };
  const V = (a, b, u, v, luz = 'rgba(255,222,170,.45)', cl = 1) => { const g = x.createLinearGradient(a * k, (h - b - v) * k, (a + u) * k, (h - b) * k); [[0, '#8ea0a8'], [0.42, '#5d6e77'], [0.55, '#7f9098'], [1, '#33414a']].forEach(([s, q]) => g.addColorStop(s, q)); Q(a, b, u, v, '#39464d', luz); x.globalAlpha = cl; x.fillStyle = g; x.fillRect(a * k, (h - b - v) * k, u * k, v * k); x.globalAlpha = 1; };
  // perpiaños: fiadas de alto `f` coas xuntas ao fío
  const pedra = (a, b, u, v, f, w, cor, vari = 0.08) => { const [r, g, z] = cor; for (let j = 0, yy = b; yy < b + v - 0.01; yy += f, j++) for (let i = -1, xx = a - (j % 2) * w / 2; xx < a + u; xx += w) { const q = 1 + (R() - 0.5) * 2 * vari, x0 = Math.max(a, xx), x1 = Math.min(a + u, xx + w), al = Math.min(f, b + v - yy); if (x1 - x0 < 0.02) continue; Q(x0, yy, x1 - x0, al, `rgb(${r * q | 0},${g * q | 0},${z * q | 0})`); Q(x0, yy, x1 - x0, 0.018, 'rgba(40,32,22,.34)'); Q(x0, yy, 0.015, al, 'rgba(40,32,22,.26)'); Q(x0, yy + al - 0.03, x1 - x0, 0.02, 'rgba(255,248,230,.1)'); } };
  const lixo = (n, cor = '30,26,20', m = 0.07) => { for (let i = 0; i < n; i++) { const a = R() * l, b = R() * h, v = 0.3 + R() * 2; const g = x.createLinearGradient(0, (h - b) * k, 0, (h - b + v) * k); g.addColorStop(0, `rgba(${cor},${m * R()})`); g.addColorStop(1, `rgba(${cor},0)`); x.fillStyle = g; x.fillRect(a * k, (h - b) * k, (0.04 + R() * 0.3) * k, v * k); } };
  fn({ x, y, k, l, h, Q, T, V, forma, arco, pedra, lixo, X: a => a * k, Y: b => (h - b) * k });
  return nightMat(std({ map: toTex(c, false), emissiveMap: toTex(e, false), emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.75 }), 0, 0.75);
}
/* tellado: anel de beirado, faldróns ata o anel de arriba (fracción `f` da planta) e tapa */
function goypTellado(L, P, y, h, v, f, cor, c = polyCentroid(P)) {
  const E = P.map(([x, z]) => { const d = Math.hypot(x - c[0], z - c[1]); return [x + (x - c[0]) / d * v, z + (z - c[1]) / d * v]; }), I = P.map(([x, z]) => [lerp(c[0], x, f), lerp(c[1], z, f)]), pos = [], uv = [], t = 2.6;
  const tri = (A, B, C, U) => { const n = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]); for (const i of n >= 0 ? [0, 1, 2] : [0, 2, 1]) { pos.push(...[A, B, C][i]); uv.push(...U[i]); } };
  P.forEach((_, i) => { const j = (i + 1) % P.length, a = [E[i][0], y, E[i][1]], b = [E[j][0], y, E[j][1]], d = [I[j][0], y + h, I[j][1]], e = [I[i][0], y + h, I[i][1]], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, ux = (b[0] - a[0]) / l, uz = (b[2] - a[2]) / l, U = q => [((q[0] - a[0]) * ux + (q[2] - a[2]) * uz) / t, Math.hypot(Math.abs((q[0] - a[0]) * uz - (q[2] - a[2]) * ux), q[1] - y) / t]; tri(a, b, d, [U(a), U(b), U(d)]); tri(a, d, e, [U(a), U(d), U(e)]); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); L.tella.add(colorize(g, cor));
  L.tella.add(colorize(obraPlanta(I, y + h - 0.02, y + h), cor)); L.vcol.add(colorize(obraPlanta(E, y - 0.16, y), '#a59c8d'));
}
const goypPunto = (K, x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(K.M);      // dun punto da cara ao mundo
/* farol de parede cos brazos de ferro */
function goypFarol(L, K, x, y) {
  const c = prCx(L, K); c('vcol', 0.04, 0.5, 0.05, x, y, 0.03, '#191a1c'); c('vcol', 0.035, 0.035, 0.62, x, y + 0.1, 0.32, '#191a1c');
  const pon = (g, b, cor) => { g.translate(x, y + b, 0.62); K.pon(cor ? L.vcol : L.luz, g, cor || '#ffffff'); };
  pon(new THREE.CylinderGeometry(0.17, 0.1, 0.4, 6), 0.4); pon(new THREE.CylinderGeometry(0.05, 0.22, 0.2, 6), 0.7, '#191a1c'); pon(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 6), 0.18, '#191a1c'); for (let i = 0; i < 6; i++) { const b = boxGeo(0.02, 0.41, 0.02); b.rotateX(0.17); b.translate(0, 0, 0.145); b.rotateY(i / 6 * 6.283); pon(b, 0.4, '#191a1c'); }
  const q = goypPunto(K, x, y + 0.4, 0.62); pushLamp({ x: q.x, y: q.y, z: q.z });
}
/* varanda de ferro labrado sobre unha lousa con molduras */
function goypVaranda(L, K, x, y, w, f, z, cor, ton) {
  const c = (sx, sy, sz, a, b, d) => K.pon(L.vcol, obraCaixa(sx, sy, sz, a, b, d), cor), n = Math.round(w / 0.15); K.pon(L.vcol, obraCaixa(w + 0.12, 0.2, f, x, y - 0.1, z + f / 2), ton); K.pon(L.vcol, obraCaixa(w - 0.2, 0.18, f * 0.7, x, y - 0.27, z + f * 0.35), ton);
  for (const h of [0.08, 0.5, 0.98]) { c(w, 0.045, 0.045, x, y + h, z + f - 0.05); for (const s of [-1, 1]) c(0.045, 0.045, f, x + s * (w / 2 - 0.02), y + h, z + f / 2); }
  for (let i = 0; i <= n; i++) c(0.022, 0.96, 0.022, x - w / 2 + i * w / n, y + 0.5, z + f - 0.05); for (let i = 0; i < n; i++) { const a = new THREE.TorusGeometry(0.055, 0.012, 3, 6); a.translate(x - w / 2 + (i + 0.5) * w / n, y + (i % 2 ? 0.3 : 0.74), z + f - 0.05); K.pon(L.vcol, a, cor); }
}

function buildGoyanesPraza(B, scene) {
  const vila = _rng; _rng = mulberry32(6127); const C = GOYP, W = { ox: 0, oz: 0, rot: 0, pt: (x, z) => [x, z], inv: (x, z) => [x, z] }, of = k => ({ polygonOffset: true, polygonOffsetFactor: k, polygonOffsetUnits: k });
  const M = { cal: new Batch(std({ map: obraRecebo(), color: new THREE.Color(1.15, 1.14, 1.12), vertexColors: true, roughness: 0.95 })), fies: new Batch(sanpFiestras(), { cast: false }), pedra: new Batch(std({ map: prGranito(), vertexColors: true, roughness: 0.95 })), tella: new Batch(std({ map: TEX.tile, normalMap: TEX.tileN, vertexColors: true, roughness: 0.9 })), luz: new Batch(nightMat(std({ color: 0xf7e8c4, vertexColors: true, emissive: 0xffc266, emissiveIntensity: 0, roughness: 0.4 }), 0.05, 2.2), { cast: false }),
    brion: new Batch(cantariaMat(new THREE.Color(0.5, 0.5, 0.42), [new THREE.Color(0.8, 0.62, 0), 0.4], true)), adoquin: new Batch(std({ map: TEX.cobble, normalMap: TEX.cobbleN, color: 0xb4b2ac, roughness: 0.95, ...of(-5) }), { cast: false }), lousa: new Batch(centroMat(), { cast: false }), pinta: new Batch(std({ vertexColors: true, roughness: 0.9, ...of(-7) }), { cast: false }) };
  const A = Object.assign({}, B, M), en = (k, fn) => { const c = polyCentroid(C[k].P); rixido(A, scene, W, c[0], c[1], (L, g) => fn(L, g, C[k])); };
  en('clinica', goypClinica); en('optica', goypOptica); en('peregrino', goypPeregrino); en('hostal', goypHostal); en('estanco', goypEstanco);
  goypSaida(A, scene, M, W); goypMobles(A, scene, M, W);
  for (const k in M) M[k].build(scene); _rng = vila;
}
const goypMuro = (a, b, fondo, h) => obraMuroCol({ pt: (x, z) => [x, z] }, a, b, fondo, h, 'tellado');

/* clínica auditiva: lousas de granito claro, dous andares de galerías que saen e balconciños no medio */
function goypClinica(L, g, o) {
  const [w0, n0, e0, s0] = o.P, H = o.H, N = obraCara(e0, n0), E = obraCara(s0, e0), O = obraCara(n0, w0), RT = ROTULOS.goyanes, cor = [188, 184, 173], y1 = 6.6, fh = (H - y1) / 2;
  L.cal.add(colorize(obraPlanta(o.P, -5, H), '#a9a599'));
  const ferro = (P, x, y, w) => { for (const b of [0.05, 0.42]) P.Q(x, y + b, w, 0.035, '#1d2220'); for (let k = 0; k <= w; k += 0.1) P.Q(x + k, y + 0.05, 0.022, 0.4, '#1d2220'); };
  const oco = (P, x, y, w, h, per = 0.35) => { P.Q(x - 0.07, y - 0.07, w + 0.14, h + 0.14, '#8d897f'); P.Q(x, y, w, h, '#e9e9e5'); P.V(x + 0.06, y + 0.06, w / 2 - 0.08, h - 0.12); P.V(x + w / 2 + 0.02, y + 0.06, w / 2 - 0.08, h - 0.12); if (per) { P.Q(x, y + h * (1 - per), w, h * per, '#dedfdb', '#000'); for (let k = 0.08; k < h * per; k += 0.09) P.Q(x, y + h - k, w, 0.012, 'rgba(90,90,86,.35)'); } };
  const cara = (K, baixo, alto, rot, k = 56) => prPlano(g, K, goypPano(K.L, H, P => { P.pedra(0, 0, P.l, P.h, 0.42, 0.95, cor, 0.045); P.Q(0, 0, P.l, 0.5, 'rgba(90,86,74,.25)'); for (const [x, w, y = 0.5, h = 2.05] of baixo) { P.Q(x - 0.1, y - 0.08, w + 0.2, h + 0.16, '#9a968b'); P.V(x, y, w, h, 'rgba(255,232,190,.7)'); P.Q(x, y, w, h, 'rgba(214,224,218,.28)'); P.Q(x + w / 2 - 0.02, y, 0.04, h, '#c9c9c4'); }
    for (const [x, w = 0.95] of alto) { oco(P, x, 3.95, w, 1.75); ferro(P, x - 0.04, 3.95, w + 0.08); } if (rot) rot(P); P.lixo(90); }, k), K.L, H, K.L / 2, H / 2, 0.03);
  cara(N, [[0.95, 1.15], [2.25, 1.15], [4.75, 0.85, 0.9, 1.5], [7.1, 1.1], [8.4, 0.75]], [[0.85], [2.15], [4.7, 0.9], [7.05], [8.25, 0.9]], P => { P.Q(0.8, 2.72, 2.75, 0.5, '#a92a2f', 'rgba(170,40,46,.8)'); P.T(RT.clinica, 2.17, 2.97, 0.34, '#f4efe6', 2.6, 'rgba(255,240,225,.9)'); });
  cara(E, [[1, 2], [4, 1.1, 0, 2.6], [6.3, 1.9]], [[1.2], [3.6], [5.4], [7.4]]);
  cara(O, [[2, 1, 1, 1.3], [5.5, 1, 1, 1.3]], [[1.4], [4], [6.6]], null, 40);
  // galerías de aluminio branco: dúas ao norte que dobran as esquinas e unha a cada lado
  const gal = (K, x, w, f, y, h) => { const c = prCx(L, K), n = Math.max(1, Math.round(w / 0.95)); c('vcol', w + 0.1, 0.28, f + 0.08, x + w / 2, y + 0.14, f / 2, '#b3afa4'); c('vcol', w, h - 0.28, f, x + w / 2, y + 0.28 + (h - 0.28) / 2, f / 2, '#e6e6e2'); for (let i = 0; i < n; i++) { const p = w / n, k = (i + (y > 8 ? 3 : 0) + (x | 0)) % 4; c('vcol', p - 0.12, h - 0.62, 0.03, x + (i + 0.5) * p, y + 0.42 + (h - 0.62) / 2, f + 0.01, '#d3d5d2'); if (k === 1) K.pon(L.fies, obraCadro(p - 0.22, 1.25, i % 6, 6, x + (i + 0.5) * p, y + 1.35, f + 0.035)); else for (let q = 0.5; q < h - 0.3; q += 0.16) c('vcol', p - 0.14, 0.014, 0.012, x + (i + 0.5) * p, y + q, f + 0.03, '#b9bbb7'); } };
  for (const y of [y1, y1 + fh]) { const h = fh - 0.05; gal(N, 0, 3.3, 0.75, y, h); gal(N, N.L - 3.3, 3.3, 0.75, y, h); gal(E, E.L - 1.9, 1.95, 0.55, y, h); gal(E, 0.3, 3, 0.55, y, h); gal(O, 0, 1.9, 0.55, y, h);
    const c = prCx(L, N), x = N.L / 2; sanpBalcon(L, N, x, y + 0.14, 2.2, 0.85, 0.03, '#b3afa4'); c('vcol', 1.15, 2.25, 0.06, x - 0.1, y + 1.35, 0.06, '#e2e2de'); for (let q = 0.3; q < 2.3; q += 0.16) c('vcol', 1, 0.014, 0.02, x - 0.1, y + 0.2 + q, 0.095, '#b9bbb7'); const k = prCx(L, E); sanpBalcon(L, E, 5.2, y + 0.14, 2, 0.6, 0.03, '#b3afa4'); k('vcol', 1.1, 2.25, 0.06, 5.2, y + 1.35, 0.06, '#e2e2de'); }
  goypTellado(L, o.P, H, 2.1, 1.35, 0.3, '#8f7a6c'); for (const [x, z] of [[-122.4, 192.6], [-121, 195.2]]) { L.vcol.add(colorize(obraCaixa(0.6, 1.8, 0.6, x, H + 2, z), '#5e5a55')); L.vcol.add(colorize(obraCaixa(0.7, 0.12, 0.7, x, H + 2.95, z), '#3a3a3a')); }
  { const c = prCx(L, E), x = E.L - 1; c('vcol', 0.06, 0.7, 0.95, x, 3.05, 0.5, '#a92a2f'); goypFarol(L, N, 0.35, 3.5); }
  goypMuro(e0, n0, 8.6, H + 4);
}

/* óptica: formigón gris a lousas, dúas columnas de fiestras, esquina con galerías e baixo beis */
function goypOptica(L, g, o) {
  const [sB, sA, nn, eA] = o.P, H = o.H, N = obraCara(nn, sA), E = obraCara(eA, nn), S = obraCara(sA, sB), RT = ROTULOS.goyanes, fh = (H - o.g) / 4, gris = [161, 160, 155];
  L.cal.add(colorize(obraPlanta(o.P, -1.5, H), '#989791'));
  const branca = (P, x, y, w, h, n, per) => { P.Q(x - 0.06, y - 0.06, w + 0.12, h + 0.12, '#7d7f82'); P.Q(x, y, w, h, '#e6e6e3'); for (let i = 0; i < n; i++) P.V(x + 0.06 + i * (w - 0.06) / n, y + 0.07, (w - 0.06) / n - 0.06, h - 0.14, i % 2 ? 'rgba(255,214,150,.6)' : 'rgba(255,214,150,.12)'); if (per) { P.Q(x, y + h * (1 - per), w, h * per, '#dcdcd8', '#000'); for (let k = 0.09; k < h * per; k += 0.1) P.Q(x, y + h - k, w, 0.012, 'rgba(80,80,78,.35)'); } };
  const base = P => { P.pedra(0, o.g, P.l, H - o.g - 0.75, 0.56, 3.2, gris, 0.035); P.lixo(170, '34,36,38', 0.2); P.Q(0, H - 0.78, P.l, 0.78, '#8a4a3e'); P.Q(0, H - 0.8, P.l, 0.05, 'rgba(30,20,16,.5)'); P.Q(0, 0, P.l, o.g, '#c2b49c'); P.Q(0, 0, P.l, 0.3, '#a39782'); P.Q(0, o.g - 0.06, P.l, 0.08, '#6d6a64'); };
  const escap = (P, x, w) => { P.Q(x - 0.09, 0.52, w + 0.18, 2.26, '#25241f'); P.V(x, 0.6, w, 2.1, 'rgba(255,238,205,.9)'); for (let i = 0; i < 3; i++) { const a = x + 0.25 + i * (w - 0.5) / 3; P.Q(a, 0.62, (w - 0.9) / 3, 0.55 + i % 2 * 0.2, '#d8d3c8', 'rgba(255,240,215,.9)'); }
    // lentes no escaparate
    P.x.strokeStyle = '#1c1c1e'; P.x.lineWidth = 0.035 * P.k; for (let i = 0; i < 3; i++) for (const s of [-0.13, 0.13]) { P.x.beginPath(); P.x.arc(P.X(x + 0.5 + i * (w - 1) / 2 + s), P.Y(1.45 + (i % 2) * 0.25), 0.1 * P.k, 0, 7); P.x.stroke(); } };
  prPlano(g, N, goypPano(N.L, H, P => { base(P); for (let i = 0; i < 4; i++) { const y = o.g + i * fh + 1.05; branca(P, 4.7, y, 2.1, 1.35, 4, [0.95, 0.75, 0.82, 0][i]); branca(P, 7.9, y, 1.9, 1.35, 4, [0.85, 0, 0.8, 0][i]); branca(P, 10.7, y, 0.8, 1.35, 1, [0.9, 0.6, 0, 0.4][i]); }
    escap(P, 0.9, 3.4); escap(P, 6.9, 2.6); P.Q(5, 0, 1.25, 2.75, '#1f1f1f'); P.V(5.1, 0.1, 1.05, 2.5, 'rgba(255,230,180,.8)'); P.T(RT.optica, 2.6, 3.12, 0.36, '#4a3f33', 3.4); P.T(RT.optica, 8.2, 3.12, 0.3, '#4a3f33', 2.6); }), N.L, H, N.L / 2, H / 2, 0.03);
  prPlano(g, E, goypPano(E.L, H, P => { base(P); for (let i = 0; i < 4; i++) { const y = o.g + i * fh + 0.95; branca(P, 4, y, 2.3, 1.45, 3, [0, 0.4, 0, 0][i]); branca(P, 1.1, i === 3 ? y - 0.8 : y, 1.5, i === 3 ? 2.25 : 1.45, 2, [0.8, 0.3, 0, 0][i]); } P.Q(0.5, 0, 1.7, 2.7, '#4a4640'); P.V(0.6, 0.1, 1.5, 1.7, 'rgba(255,230,180,.6)'); P.V(0.6, 1.9, 1.5, 0.75, 'rgba(255,230,180,.6)'); escap(P, 3.2, 3.2); escap(P, 7.4, 2.5); P.T(RT.optica, 4.8, 3.12, 0.36, '#4a3f33', 3.2); }), E.L, H, E.L / 2, H / 2, 0.03);
  prPlano(g, S, goypPano(S.L, H, P => { P.pedra(0, 0, P.l, H, 0.56, 3.2, gris, 0.035); P.lixo(110, '34,36,38', 0.2); P.Q(0, H - 0.78, P.l, 0.78, '#8a4a3e'); P.Q(0, 0, P.l, o.g, '#c2b49c'); for (let i = 0; i < 4; i++) branca(P, 0.5, o.g + i * fh + 1.05, 0.8, 1.35, 1, [0.9, 0.6, 0, 0.4][i]); }, 40), S.L, H, S.L / 2, H / 2, 0.03);
  // galerías da esquina, que saen da fachada, e terrazas con varanda xunto á casa de pedra
  for (let i = 0; i < 4; i++) { const y = o.g + i * fh, k = prCx(L, E); k('vcol', 2.5, 0.9, 0.55, E.L - 1.25, y + 0.5, 0.27, '#a6a5a0'); k('vcol', 2.5, 0.12, 0.6, E.L - 1.25, y + fh - 0.1, 0.3, '#a6a5a0'); k('vcol', 2.44, fh - 1.05, 0.48, E.L - 1.25, y + 0.95 + (fh - 1.05) / 2, 0.25, '#e3e3df'); for (let q = 0; q < 3; q++) E.pon(L.fies, obraCadro(0.74, 1.55, (q + i * 2) % 6, 6, E.L - 2.05 + q * 0.8, y + 1.85, 0.51)); { const f = obraCadro(0.44, 1.55, i % 6, 6, 0.25, y + 1.85, 0.02); N.pon(L.fies, f); }
    if (i) goypVaranda(L, E, 1.85, y + 0.12, 2.2, 0.8, 0.03, i === 3 ? '#202224' : '#c9cbca', '#a6a5a0'); }
  // peitoril granate e tellado baixo cun testeiro que sobresae
  goypTellado(L, o.P.slice(0, 4), H, 1.9, 0.45, 0.35, '#8a4a3e'); { const c = prCx(L, N); c('vcol', N.L + 0.3, 0.7, 0.3, N.L / 2, H - 0.35, 0.12, '#8a4a3e'); }
  { const k = prCx(L, E); k('vcol', E.L + 0.2, 0.7, 0.3, E.L / 2, H - 0.35, 0.12, '#8a4a3e'); } goypFarol(L, N, 0.3, 4.1);
  for (const x of [4.6, 6.65]) { const c = new THREE.CylinderGeometry(0.2, 0.15, 0.4, 10); c.translate(x, 0.24, 0.42); N.pon(L.vcol, c, '#2a2a2b'); const f = new THREE.ConeGeometry(0.2, 0.95, 8); f.translate(x, 0.88, 0.42); N.pon(L.vcol, f, '#3d5a34'); }
  goypMuro(nn, sA, 6.4, H + 2); goypMuro(eA, nn, 5.4, H + 2);
}

/* Oficina do Peregrino: cinco ocos en arco, cinco balcóns de ferro branco, galería corrida e bufarda */
function goypPeregrino(L, g, o) {
  const a = o.P[0], b = o.P[6], N = obraCara(a, b), l = N.L, H = o.H, X = [0, 1, 2, 3, 4].map(i => 2.35 + i * (l - 4.7) / 4), cor = [146, 127, 102], c = prCx(L, N), yg = 10.15, ye = 13.05;
  L.cal.add(colorize(obraPlanta(o.P, -1.5, H), '#927f66'));
  const cadro = P => { P.pedra(0, 0, P.l, yg, 0.52, 1.15, cor, 0.09); P.lixo(260, '34,26,16', 0.22); P.Q(0, 0, P.l, 0.45, 'rgba(44,38,28,.25)'); };
  prPlano(g, N, goypPano(l, yg, P => { cadro(P); const { x: q, k } = P;
    X.forEach((x, i) => { const w = 1.8, h = 3.95, x0 = x - w / 2; P.forma(P.arco(x0 - 0.24, 0.1, w + 0.48, h + 0.24, 0.42), '#a08867'); P.forma(P.arco(x0, 0.1, w, h, 0.36), '#e4e4df'); P.forma(P.arco(x0 + 0.07, 3.08, w - 0.14, h - 3.05, 0.34), '#b9bfbf', 'rgba(255,226,180,.4)'); P.Q(x0 + 0.07, 3, w - 0.14, 0.12, '#f0f0ec');
      const esc = i > 1; P.Q(x0 + 0.07, 0.2, w - 0.14, 2.8, esc ? '#3b4748' : '#9fb0ae', esc ? 'rgba(255,214,150,.5)' : 'rgba(255,232,190,.75)'); q.save(); q.beginPath(); q.rect(P.X(x0 + 0.07), P.Y(3), (w - 0.14) * k, 2.8 * k); q.clip(); q.strokeStyle = q.fillStyle = esc ? 'rgba(206,216,212,.85)' : 'rgba(232,240,236,.75)'; q.lineWidth = 0.05 * k; const cx = P.X(x), cy = b => P.Y(b), r = v => v * k;
      if (i === 0) { q.lineWidth = r(0.09); for (const [b, v] of [[1, 0.58], [2.05, 0.36]]) { q.beginPath(); q.arc(cx, cy(b), r(v), 0, 7); q.stroke(); } q.fillRect(cx - r(0.06), cy(1.35), r(0.12), r(0.75)); q.fillRect(cx - r(0.24), cy(1.2), r(0.48), r(0.12)); q.fillRect(cx - r(0.12), cy(2.65), r(0.24), r(0.22)); }
      if (i === 1) { q.beginPath(); q.moveTo(P.X(x0), cy(2.4)); q.bezierCurveTo(cx, cy(2.9), cx - r(0.2), cy(1.4), cx + r(0.7), cy(0.9)); q.lineTo(cx + r(0.9), cy(0.2)); q.lineTo(P.X(x0), cy(0.2)); q.globalAlpha = 0.4; q.fill(); q.globalAlpha = 1; q.stroke(); }
      if (i === 2) { q.save(); q.beginPath(); q.arc(cx, cy(1.65), r(0.74), 0, 7); q.clip(); for (let s = -5; s <= 5; s++) { const t = s * 0.29; q.beginPath(); q.moveTo(cx - r(0.72), cy(1.6)); q.lineTo(cx + r(1.5) * Math.cos(t - 0.09) - r(0.72), cy(1.6) + r(1.5) * Math.sin(t - 0.09)); q.lineTo(cx + r(1.5) * Math.cos(t + 0.07) - r(0.72), cy(1.6) + r(1.5) * Math.sin(t + 0.07)); q.fill(); } q.restore(); }
      if (i === 3) { q.beginPath(); q.moveTo(cx - r(0.42), cy(0.75)); q.quadraticCurveTo(cx - r(0.62), cy(1.5), cx - r(0.24), cy(1.75)); q.lineTo(cx - r(0.24), cy(2.05)); q.quadraticCurveTo(cx, cy(2.55), cx + r(0.24), cy(2.05)); q.lineTo(cx + r(0.24), cy(1.75)); q.quadraticCurveTo(cx + r(0.62), cy(1.5), cx + r(0.42), cy(0.75)); q.closePath(); q.stroke(); for (const v of [1, 1.4, 1.75, 2.05]) q.fillRect(cx - r(0.46), cy(v), r(0.92), r(0.035)); q.fillRect(cx - r(0.02), cy(2.95), r(0.04), r(0.6)); }
      if (i === 4) { for (let s = 0; s < 6; s++) { q.beginPath(); q.moveTo(cx - r(0.75 - s * 0.25), cy(0.6)); q.lineTo(cx - r(0.62 - s * 0.25), cy(1.2 + (s * 7 % 4) * 0.3)); q.lineTo(cx - r(0.5 - s * 0.25), cy(0.6)); q.stroke(); } q.fillRect(cx - r(0.8), cy(0.62), r(1.6), r(0.05)); }
      q.restore(); P.Q(x - 0.02, 3.1, 0.04, 0.7, '#e4e4df');
      // porta alta do balcón, co seu lintel
      const y = o.g + 0.1, dw = 1.5, dh = 3.35, d0 = x - dw / 2; P.Q(d0 - 0.26, y, dw + 0.52, dh + 0.3, '#99815f'); P.Q(d0 - 0.26, y + dh + 0.24, dw + 0.52, 0.06, 'rgba(40,30,18,.4)'); P.Q(d0, y, dw, dh, '#ecece8'); P.V(d0 + 0.09, y + dh - 0.72, dw - 0.18, 0.62); for (const s of [0, 1]) { P.V(d0 + 0.1 + s * (dw / 2 - 0.03), y + 0.95, dw / 2 - 0.17, dh - 1.8, i % 2 ? 'rgba(255,214,150,.65)' : 'rgba(255,214,150,.12)'); if (i % 2 === 0) P.Q(d0 + 0.1 + s * (dw / 2 - 0.03), y + 0.95, dw / 2 - 0.17, dh - 1.8, 'rgba(236,236,230,.4)'); P.Q(d0 + 0.12 + s * (dw / 2 - 0.03), y + 0.15, dw / 2 - 0.21, 0.6, '#d6d6d1'); } });
  }, 60), l, yg, l / 2, yg / 2, 0.03);
  // resaltes de pedra: zócolo, imposta, lintéis, pilastras e cornixa
  const pd = '#9a8362'; c('pedra', l, 0.42, 0.1, l / 2, 0.21, 0.05, '#7f6c52'); for (const [y, h, f] of [[o.g - 0.32, 0.22, 0.14], [4.42, 0.1, 0.08], [yg - 0.55, 0.14, 0.12]]) c('pedra', l, h, f, l / 2, y, f / 2, pd); for (const x of [0.3, l - 0.3]) { c('pedra', 0.6, yg, 0.12, x, yg / 2, 0.06, '#8c775b'); }
  for (const x of X) { c('pedra', 2.3, 0.12, 0.26, x, o.g + 3.86, 0.13, pd); c('pedra', 2.1, 0.1, 0.16, x, o.g + 3.74, 0.08, pd); goypVaranda(L, N, x, o.g + 0.06, 2.2, 0.55, 0.03, '#e3e3dd', '#85724f'); }
  // galería: caixa branca pintada, con montantes e ménsulas
  const F = 0.75, n = 12, gl = l - 0.5, mod = gl / n, pinta = (w, m) => goypPano(w, ye - yg + 0.9, P => { P.Q(0, 0, P.l, P.h, '#dfe1de'); for (let i = 0; i < m; i++) { const p = w / m, x0 = i * p; P.Q(x0, 0, 0.13, P.h - 0.85, '#eceeeb'); P.Q(x0 + 0.13, 0, 0.02, P.h - 0.85, 'rgba(60,66,66,.35)'); P.Q(x0 + 0.2, 0.18, p - 0.28, 0.72, '#c4d2d1', 'rgba(255,220,165,.25)'); for (const s of [0, 1]) { const w2 = (p - 0.32) / 2, a0 = x0 + 0.2 + s * (w2 + 0.04), v = P.arco(a0, 1.02, w2, 1.95, w2 * 0.55); P.forma(v, ['#59686f', '#8b7f93', '#6e7e85', '#97a2a4'][(i * 3 + 1) % 4], ['rgba(255,214,150,.55)', 'rgba(255,214,150,.1)', 'rgba(255,214,150,.3)'][i % 3]); P.Q(a0, 1.95, w2, 0.05, '#e9ebe8'); } }
    for (let x = 0; x < w; x += 0.13) { P.Q(x, P.h - 0.82, 0.045, 0.82, 'rgba(70,78,78,.28)'); } P.Q(0, P.h - 0.86, P.l, 0.06, '#f2f3f0'); P.Q(0, 0, P.l, 0.08, '#aab0ad'); P.lixo(50, '60,66,60', 0.1); }, 60), hg = ye - yg + 0.9;
  c('vcol', gl, hg, F - 0.02, l / 2, yg + hg / 2, F / 2 - 0.01, '#d9dbd8'); prPlano(g, N, pinta(gl, n), gl, hg, l / 2, yg + hg / 2, F); c('vcol', gl + 0.16, 0.2, F + 0.12, l / 2, yg - 0.06, F / 2 + 0.03, '#e6e8e5'); for (let i = 0; i <= n; i++) { c('vcol', 0.12, hg - 0.85, 0.08, 0.25 + i * mod, yg + (hg - 0.85) / 2, F + 0.03, '#eef0ed'); c('vcol', 0.09, 0.32, 0.14, 0.25 + i * mod, yg + 1.05, F + 0.09, '#eef0ed'); }
  // tellado, bufarda cos dous arcos e as súas chemineas
  const Q = [0, l].map(x => { const q = goypPunto(N, x, 0, 0.7); return [q.x, q.z]; }); Q.splice(1, 0, [-78.8, 194.5], [-89.2, 206.8]);
  goypTellado(L, Q, H + 0.05, 2.9, 0.35, 0.34, '#7a4a3c');
  { const w = 3.1, y = H - 0.35, h = 2.75, x = l / 2, d = 4.4; c('vcol', w, h, d, x, y + h / 2, 0.55 - d / 2, '#d5d8d5'); prPlano(g, N, goypPano(w, h + 1.35, P => { P.x.clearRect(0, 0, P.x.canvas.width, P.x.canvas.height); P.Q(0, 0, w, P.h, '#dde0dd'); for (const s of [-1, 1]) { const x0 = w / 2 + s * 0.62 - 0.5; P.Q(x0 - 0.07, 0.35, 1.14, 2.25, '#f1f2ef'); for (const q of [0, 1]) { P.forma(P.arco(x0 + q * 0.52, 1.3, 0.46, 1.25, 0.24), '#5a6db0', 'rgba(255,214,150,.4)'); P.forma(P.arco(x0 + q * 0.52, 0.45, 0.46, 0.75, 0.01), '#6172a8', 'rgba(255,214,150,.4)'); P.Q(x0 + q * 0.52 + 0.21, 0.45, 0.03, 2, '#f1f2ef'); } } P.forma([[w / 2 - 0.8, h + 0.12], [w / 2 + 0.8, h + 0.12], [w / 2, h + 0.95]], '#c3c8c6'); P.forma([[w / 2 - 0.5, h + 0.2], [w / 2 + 0.5, h + 0.2], [w / 2, h + 0.72]], '#e4e7e4'); }, 70), w, h, x, y + h / 2, 0.56);
    // testeiro triangular e as dúas augas
    const s = new THREE.Shape([[-w / 2 - 0.12, 0], [w / 2 + 0.12, 0], [0, 1.4]].map(q => new THREE.Vector2(...q))), t = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); t.translate(x, y + h, 0.6 - d); N.pon(L.vcol, t, '#dadddc'); const s2 = new THREE.Shape([[-0.75, 0.16], [0.75, 0.16], [0, 0.92]].map(q => new THREE.Vector2(...q))), t2 = new THREE.ExtrudeGeometry(s2, { depth: 0.04, bevelEnabled: false }); t2.translate(x, y + h, 0.6); N.pon(L.vcol, t2, '#b9bfbc');
    for (const k of [-1, 1]) { const q = boxGeo(2.2, 0.1, d + 0.35); q.rotateZ(-k * Math.atan2(1.4, w / 2 + 0.12)); q.translate(x + k * (w / 4 + 0.06), y + h + 0.76, 0.75 - d / 2 - 0.1); N.pon(L.vcol, q, '#e8eae7'); }
    for (const k of [-3.9, 3.2]) { c('vcol', 0.55, 2, 0.55, x + k, H + 1.5, -1.5, '#c9cdd0'); c('vcol', 0.7, 0.1, 0.7, x + k, H + 2.6, -1.5, '#8e9396'); } }
  // cara que dá á Rúa do Comercio
  { const E = obraCara(o.P[1], a), k = prCx(L, E); prPlano(g, E, goypPano(E.L, H, P => { P.pedra(0, 0, P.l, P.h, 0.52, 1.15, cor, 0.09); P.lixo(110, '34,26,16', 0.22); for (const x of [1.6, 4.45]) { P.forma(P.arco(x - 0.95, 0.1, 1.9, 3.9, 0.36), '#a08867'); P.forma(P.arco(x - 0.75, 0.1, 1.5, 3.7, 0.34), '#dfe0dc'); P.Q(x - 0.68, 0.2, 1.36, 2.8, '#43504f', 'rgba(255,214,150,.45)'); P.Q(x - 0.95, 5.3, 1.9, 3.65, '#99815f'); P.Q(x - 0.7, 5.3, 1.4, 3.35, '#ecece8'); P.V(x - 0.6, 6.2, 0.55, 2.3); P.V(x + 0.05, 6.2, 0.55, 2.3); P.Q(x - 0.7, 10.3, 1.4, 2.2, '#ecece8'); P.V(x - 0.6, 10.45, 0.55, 1.9); P.V(x + 0.05, 10.45, 0.55, 1.9); } }, 48), E.L, H, E.L / 2, H / 2, 0.03); for (const x of [1.6, 4.45]) goypVaranda(L, E, x, o.g + 0.06, 2, 0.5, 0.03, '#e3e3dd', '#85724f'); k('pedra', E.L, 0.22, 0.14, E.L / 2, o.g - 0.32, 0.07, pd); }
  goypFarol(L, N, (X[3] + X[4]) / 2, 4.1); goypFarol(L, N, (X[0] + X[1]) / 2, 4.1);
  goypMuro(a, b, 9, H + 3.4);
}

/* hostal: catro andares de galería branca e azul na banda do Malecón e na da praza, frontón e baixo de granito */
function goypHostal(L, g, o) {
  const [se, sw, nw, ne] = o.P, H = o.H, O = obraCara(nw, sw), S = obraCara(sw, se), E = obraCara(se, ne), RT = ROTULOS.goyanes, fh = (H - o.g) / 4, crema = '#d3c8a8';
  L.cal.add(colorize(obraPlanta(o.P, -1.5, H), crema));
  const tex = n => goypPano(n * 0.92, fh - 0.42, P => { P.Q(0, 0, P.l, P.h, '#e4e5e1'); for (let i = 0; i < n; i++) { const x = i * 0.92 + 0.06, w = 0.8, v = [0, 0, 1, 0, 2, 0, 0, 1, 0, 0, 2][(i * 7 + n) % 11]; P.Q(x, P.h - 0.42, w, 0.34, '#33509f'); P.Q(x, 0.06, w, 0.3, '#33509f'); P.V(x, 0.42, w, P.h - 0.9, v === 1 ? 'rgba(255,214,150,.75)' : i % 3 ? 'rgba(255,214,150,.08)' : 'rgba(255,214,150,.4)', 0.9); if (v !== 1) P.Q(x, 0.42, w, P.h - 0.9, v === 2 ? 'rgba(38,44,78,.55)' : 'rgba(196,212,208,.5)'); P.Q(x, 1.12, w, 0.06, '#e4e5e1'); P.Q(x - 0.06, 0, 0.03, P.h, 'rgba(60,66,70,.3)'); } }, 48), tO = tex(17), tS = tex(5), tL = tex(1);
  const F = 0.85, gO = [0.35, O.L - 1.25], gS = [0.75, S.L - 0.05];
  for (let i = 0; i < 4; i++) { const y = o.g + i * fh, hv = fh - 0.42; for (const [K, [a, b], t] of [[O, gO, tO], [S, gS, tS]]) { const c = prCx(L, K), w = b - a, m = (a + b) / 2; c('cal', w + 0.12, 0.42, F + 0.12, m, y + 0.21, F / 2 + 0.02, '#d6cbab'); c('vcol', w - 0.02, hv, F - 0.03, m, y + 0.42 + hv / 2, F / 2 - 0.015, '#dedfda'); prPlano(g, K, t, w, hv, m, y + 0.42 + hv / 2, F);
      // costados acristalados
      for (const [x, s] of [[a, -1], [b, 1]]) { const q = new THREE.PlaneGeometry(F, hv); q.rotateY(s * Math.PI / 2); q.translate(x + s * 0.012, y + 0.42 + hv / 2, F / 2); g.add(new THREE.Mesh(q.applyMatrix4(K.M), tL)); }
      const n = Math.round(w / 0.92); for (let k = 0; k <= n; k++) c('vcol', 0.075, hv, 0.07, a + k * w / n, y + 0.42 + hv / 2, F + 0.02, '#eceeea'); } }
  for (const [K, [a, b]] of [[O, gO], [S, gS]]) { const c = prCx(L, K); c('cal', b - a + 0.3, 0.22, F + 0.35, (a + b) / 2, H + 0.05, F / 2 + 0.05, '#cfc4a4'); c('tella', b - a + 0.36, 0.08, F + 0.42, (a + b) / 2, H + 0.2, F / 2 + 0.05, '#6b4a3e'); }
  // frontón cara ao río e tellado a dúas augas
  { const hz = 3.1, l = O.L, D = 5.2, s = new THREE.Shape([[0, 0], [l, 0], [l, 0.55], [l * 0.56, hz], [l * 0.44, hz], [0, 0.55]].map(q => new THREE.Vector2(...q))), t = new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false }); t.translate(0, H + 0.1, -D); O.pon(L.cal, t, crema); const an = Math.atan2(hz - 0.55, l * 0.44), lw = Math.hypot(hz - 0.55, l * 0.44) + 0.4; for (const k of [0, 1]) { const q = boxGeo(lw, 0.14, D + 0.5, [2.6, 2.6]); q.rotateZ(k ? -an : an); q.translate(k ? l * 0.78 + 0.1 : l * 0.22 - 0.1, H + 0.1 + (hz + 0.55) / 2 + 0.06, -D / 2); O.pon(L.tella, q, '#7d5546'); } O.pon(L.tella, obraCaixa(l * 0.13, 0.14, D + 0.5, l / 2, H + hz + 0.16, -D / 2), '#7d5546');
    const c = prCx(L, O); for (const x of [5.2, 8.4, 11.6]) { c('vcol', 1.1, 0.8, 0.05, x, H + 1.15, 0.03, '#b7ae95'); O.pon(L.fies, obraCadro(0.95, 0.65, (x | 0) % 6, 6, x, H + 1.15, 0.07)); } }
  // baixo: granito e recebo, ventás escuras e toldos a raias
  const baixo = (K, fn) => prPlano(g, K, goypPano(K.L, o.g, P => { P.Q(0, 0, P.l, P.h, '#d3c8a8'); P.pedra(0, 0, P.l, 1.05, 0.52, 1.3, [154, 151, 142], 0.04); fn(P); P.lixo(50); }), K.L, o.g, K.L / 2, o.g / 2, 0.03);
  const vent = (P, x, w, y = 1.05, h = 2) => { P.Q(x - 0.1, y - 0.1, w + 0.2, h + 0.2, '#dadad4'); P.V(x, y, w, h, 'rgba(255,220,165,.75)', 0.45); };
  baixo(O, P => { vent(P, 1.2, 2.6); vent(P, 5, 2.4, 0.05, 3); P.Q(6.15, 0.05, 0.08, 3, '#dadad4'); vent(P, 8.8, 4.2); P.pedra(P.l - 1, 0, 1, P.h, 0.65, 1, [154, 151, 142], 0.04); });
  baixo(S, P => { P.pedra(0, 0, 0.9, P.h, 0.65, 0.9, [154, 151, 142], 0.04); vent(P, 1.2, 1.3, 0.05, 2.8); vent(P, 2.8, 2.1, 0.9, 1.95); });
  { const awT = goypPano(8, 0.5, P => { for (let i = 0; i < 40; i++) P.Q(i * 0.2, 0, 0.2, 0.5, i % 2 ? '#d9dad2' : '#33473f'); P.Q(2.6, 0.08, 2.8, 0.34, '#33473f'); P.T(RT.cafe, 4, 0.25, 0.28, '#e9e6d8', 2.6); }, 48), toldo = (K, x, w) => { { const q = new THREE.BoxGeometry(w, 0.05, 1.35); q.rotateX(0.38); q.translate(x, 3.3, 0.65); K.pon(L.vcol, q, '#b5bcb0'); for (let i = 0; i < w / 0.4; i++) { const r = new THREE.BoxGeometry(0.2, 0.055, 1.352); r.rotateX(0.38); r.translate(x - w / 2 + 0.1 + i * 0.4, 3.303, 0.65); K.pon(L.vcol, r, '#33473f'); } } prPlano(g, K, awT, w, 0.36, x, 2.87, 1.3); }; toldo(O, 4.6, 7.4); toldo(O, 11, 4.8); toldo(S, 2.95, 4.2); }
  // letreiro vertical de luz, no seu bastidor
  { const c = cnv(96, 512), x = c.getContext('2d'); x.fillStyle = '#dfe2e2'; x.fillRect(0, 0, 96, 512); x.fillStyle = '#2f4fb0'; x.font = '900 78px "Barlow Condensed", Arial, sans-serif'; x.textAlign = 'center'; 'HOSTAL'.split('').forEach((q, i) => x.fillText(q, 48, 76 + i * 82)); const t = toTex(c, false), m = nightMat(std({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0, side: THREE.DoubleSide }), 0.05, 0.75), k = prCx(L, S), y = 8.2; k('vcol', 0.14, 3.9, 0.78, 0.35, y, 1.75, '#c9cccc'); for (const s of [-1.5, 1.5]) k('vcol', 0.04, 0.04, 1.6, 0.35, y + s, 0.7, '#8b6f58');
    for (const s of [-1, 1]) { const q = new THREE.PlaneGeometry(0.74, 3.84); q.rotateY(s * Math.PI / 2); q.translate(0.35 + s * 0.08, y, 1.75); g.add(new THREE.Mesh(q.applyMatrix4(S.M), m)); } }
  // medianeira de ladrillo sobre a casa do lado
  { const c = prCx(L, E); c('vcol', E.L, H - 10.6, 0.05, E.L / 2, (H + 10.6) / 2, 0.03, '#a9583f'); }
  goypMuro(nw, sw, 5.2, H + 3);
}

/* casa do estanco: tres plantas de recebo claro, galería de faixas verdes */
function goypEstanco(L, g, o) {
  const [se, sw] = o.P, H = o.H, S = obraCara(sw, se), l = S.L, c = prCx(L, S); L.cal.add(colorize(obraPlanta(o.P, -1.5, H), '#d9d2c0'));
  prPlano(g, S, goypPano(l, H, P => { P.Q(0, 0, l, H, '#ddd6c4'); P.lixo(120, '50,44,32', 0.14); P.Q(0, 0, l, 0.8, '#aaa497'); P.Q(0, o.g - 0.12, l, 0.14, '#bdb5a2'); P.Q(0.4, 0.45, 3.9, 2.25, '#6b6961'); P.V(0.5, 0.55, 3.7, 2.05, 'rgba(255,230,185,.85)', 0.8); P.Q(4.9, 0, 1.6, 2.75, '#5a3a24'); P.V(5.05, 0.1, 1.3, 2.4, 'rgba(255,220,165,.8)', 0.7); P.T('TABACOS', 2.4, 3.1, 0.5, '#8a2a2a', 3.6, 'rgba(255,120,90,.8)');
    for (const x of [1.3, 3.75, 6.2]) { P.Q(x - 0.62, 4.4, 1.24, 1.85, '#c4bca9'); P.Q(x - 0.52, 4.5, 1.04, 1.65, '#e9e9e4'); P.V(x - 0.46, 4.56, 0.43, 1.5); P.V(x + 0.03, 4.56, 0.43, 1.5); } }), l, H, l / 2, H / 2, 0.03);
  const F = 0.65, y = 7, h = 3.1, w = l - 0.7; c('vcol', w + 0.1, 0.22, F + 0.1, l / 2, y, F / 2, '#cfc8b6'); c('vcol', w, h, F - 0.02, l / 2, y + h / 2 + 0.1, F / 2 - 0.01, '#dfe2dd'); prPlano(g, S, goypPano(w, h, P => { P.Q(0, 0, w, h, '#e3e5e0'); for (let i = 0; i < 7; i++) { const p = w / 7, x = i * p + 0.06; P.Q(x, 0.12, p - 0.12, 0.62, '#3f7d5b'); P.V(x, 0.85, p - 0.12, 1.45, i % 2 ? 'rgba(255,214,150,.6)' : 'rgba(255,214,150,.1)'); P.V(x, 2.38, p - 0.12, 0.55); } }, 50), w, h, l / 2, y + h / 2 + 0.1, F);
  { const k = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 0.6), nightMat(std({ map: textTex('T', { w: 128, h: 128, bg: '#7a1f2a', fg: '#f2c21b', size: 100 }), emissive: 0xffffff, emissiveMap: textTex('T', { w: 128, h: 128, bg: '#000', fg: '#f2c21b', size: 100 }), emissiveIntensity: 0 }), 0.1, 1)); k.position.set(-93, 3.1, 174); g.add(k); }
  goypTellado(L, o.P, H, 1.7, 0.75, 0.3, '#8a5a46'); goypMuro(sw, se, 16.5, H + 1.5);
}

/* ---------- saída da ponte: adoquín, pasos, beirarrúas, muro con brión, escaleira e sinais ---------- */
function goypSaida(A, scene, M, W) {
  const C = GOYP; chanCosta(W, C.calzada, M.adoquin, 0.075, 1.7, 2); chanCosta(W, C.sur, M.lousa, 0.17, 4, 2); chanCosta(W, C.norte, M.lousa, 0.17, 4, 2); chanCosta(W, C.hortas, M.lousa, 0.12, 4, 3);
  const bordo = P => { for (let i = 1; i < P.length; i++) { const T = caneTramo(P[i - 1], P[i]), n = Math.ceil(T.l / 1.6); for (let k = 0; k < n; k++) { const [x, z] = T.at((k + 0.5) * T.l / n); obraPon(W)(M.pedra, obraCaixa(T.l / n + 0.02, 0.3, 0.17, 0, 0.055, 0, [2, 2]), x, z, '#c9c6be', T.ry); } } }; bordo([C.sur[0], ...C.sur.slice(1, 5)]); bordo(C.norte.slice(0, 3));
  // raias dos pasos: na boca da ponte, na da praza e sobre o asfalto do Malecón
  const raia = (a, b, w) => { const T = caneTramo(a, b), g = new THREE.PlaneGeometry(T.l, w, 2, 1); g.rotateX(-Math.PI / 2); g.rotateY(T.ry); const [mx, mz] = T.at(T.l / 2); g.translate(mx, 0, mz); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, terrainH(p.getX(i), p.getZ(i)) + 0.09); M.pinta.add(colorize(g, '#cfcfca')); };
  for (let i = 0; i < 7; i++) { const z = 174.4 + i * 1.05; raia([-115.6 + i * 0.12, z + 0.3], [-112.6 - i * 0.05, z + 0.85], 0.5); } for (let i = 0; i < 4; i++) raia([-104.4, 177.3 + i * 0.95], [-101.9, 177.3 + i * 0.95], 0.48); for (let i = 0; i < 6; i++) raia([-110.5 + i * 1.05, 171], [-110.5 + i * 1.05, 173.7], 0.5);
  // muro baixo que segue o pretil en curva
  for (let i = 1; i < C.muro.length; i++) { const T = caneTramo(C.muro[i - 1], C.muro[i]), n = Math.ceil(T.l / 1.1); for (let k = 0; k < n; k++) { const [x, z] = T.at((k + 0.5) * T.l / n), h = 1.05 - 0.05 * i + cenHash(x, z) * 0.05, w = 0.5 + cenHash(x, z, 1) * 0.06; obraPon(W)(M.brion, obraCaixa(T.l / n + 0.05, h + 0.5, w, 0, h / 2 - 0.25, 0, [4, 4]), x, z, '#ffffff', T.ry); obraPon(W)(M.brion, obraCaixa(T.l / n - 0.02, 0.15, w + 0.12, 0, h + 0.07, 0, [4, 4]), x, z, '#ffffff', T.ry); } const [mx, mz] = T.at(T.l / 2); addOBB(mx, mz, T.l / 2, 0.28, T.ry, 1.15, 'pretil'); }
  // escaleira ao carón da clínica, cara á ribeira, con pasamáns
  { const T = caneTramo([-126.9, 186.9], [-131.4, 185.6]); rixido(A, scene, W, -128.5, 186.4, L => { const at = (L2, g, x, y, z, cor) => { g.rotateY(T.ry); g.translate(x, y, z); L2.add(colorize(g, cor)); }; for (let k = 0; k < 9; k++) { const [x, z] = T.at(0.2 + k * 0.4); at(L.pedra, boxGeo(0.44, 0.5, 1.5, [2, 2]), x, terrainH(x, z) - terrainH(-128.5, 186.4) - 0.13, z, k % 2 ? '#c2beb2' : '#cbc7bc'); if (k % 2 === 0) for (const s of [-0.7, 0.7]) { const [a, b] = T.at(0.2 + k * 0.4, s); at(L.vcol, boxGeo(0.04, 1, 0.04), a, terrainH(a, b) - terrainH(-128.5, 186.4) + 0.55, b, '#8f9393'); } }
      for (const s of [-0.7, 0.7]) { const p = [0.2, 3.4].map(u => { const [a, b] = T.at(u, s); return [a, terrainH(a, b) - terrainH(-128.5, 186.4) + 1.05, b]; }), l = Math.hypot(...p[0].map((v, i) => v - p[1][i])), g = boxGeo(l, 0.05, 0.05); g.rotateZ(Math.atan2(p[1][1] - p[0][1], Math.hypot(p[1][0] - p[0][0], p[1][2] - p[0][2]))); at(L.vcol, g, (p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2, (p[0][2] + p[1][2]) / 2, '#8f9393'); } }); }
  for (const [x, z, s] of [[-122.6, 184.2, 0.8], [-121.4, 187, 0.6], [-124.6, 185.3, 0.7]]) arbore('mata', x, terrainH(x, z) + s * 0.5, z, s, x, new THREE.Color(0.09, 0.2, 0.05), s * 0.9);
  // sinais: stop cara á ponte e prohibido o paso cara á praza
  { const c = cnv(256, 128), x = c.getContext('2d'); x.fillStyle = '#c3262c'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#fff'; x.font = '900 46px Barlow, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('STOP', 64, 66); x.fillRect(148, 52, 88, 24); const t = toTex(c, false), m = std({ map: t, roughness: 0.6 });
    rixido(A, scene, W, -116.7, 182.4, (L, g) => { const p = new THREE.CylinderGeometry(0.035, 0.035, 2.9, 7); p.translate(-116.7, 1.55, 182.4); L.vcol.add(colorize(p, '#9b9f9f')); for (const [n, d, u0] of [[8, -1, 0], [24, 1, 0.5]]) { const q = new THREE.CircleGeometry(0.4, n, Math.PI / 8), uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, u0 + uv.getX(i) * 0.5); q.rotateY(d * Math.PI / 2); q.translate(-116.7 + d * 0.05, 2.7, 182.4); g.add(new THREE.Mesh(q, m)); } }); addCircCol0(-116.7, 182.4, 0.08, 2.9, 'sinal'); }
}

/* ---------- bolardos, bancos de granito, árbores, frechas azuis, farol alto e panel ---------- */
function goypMobles(A, scene, M, W) {
  const en = (x, z, fn) => rixido(A, scene, W, x, z, L => fn(L, (g, cor, lote = 'vcol') => { g.translate(x, 0, z); L[lote].add(colorize(g, cor)); })), cil = (r0, r1, h, y, n = 10) => { const g = new THREE.CylinderGeometry(r0, r1, h, n); g.translate(0, y, 0); return g; };
  const fino = (x, z) => { en(x, z, (L, p) => { p(cil(0.05, 0.05, 0.95, 0.5, 8), '#a7a9a7'); p(cil(0.052, 0.052, 0.03, 0.98, 8), '#c6c8c6'); }); addCircCol0(x, z, 0.1, 1.05, 'bolardo'); }, groso = (x, z) => { en(x, z, (L, p) => { p(cil(0.1, 0.11, 0.88, 0.46), '#46494c'); p(cil(0.115, 0.115, 0.08, 0.93), '#8f9395'); }); addCircCol0(x, z, 0.14, 1.05, 'bolardo'); };
  for (let i = 0; i < 13; i++) (i % 2 ? groso : fino)(-102.6 + i * 1.95, 182.1); for (let x = -101; x < -83; x += 2.4) fino(x, 176.3);
  for (const s of [9, 11.4, 13.8, 16.2, 18.6]) fino(-108.1 - 3.6 * 0.95 - 0.311 * s, 178.6 - 3.6 * 0.311 + 0.95 * s); for (const [x, z] of [[-103.8, 184.2], [-104.7, 186.6], [-105.5, 189], [-106.3, 191.4]]) fino(x - 0.4, z);
  for (const x of [-98.7, -92.9, -87.1]) { en(x, 183.6, (L, p) => { p(obraCaixa(2.4, 0.2, 0.5, 0, 0.42, 0, [2, 2]), '#cfccc4', 'pedra'); for (const s of [-1, 1]) p(obraCaixa(0.28, 0.34, 0.46, s * 0.95, 0.16, 0, [2, 2]), '#c2bfb7', 'pedra'); }); addOBB(x, 183.6, 1.2, 0.25, 0, 0.55, 'banco'); }
  // dúas árbores de copa redonda diante da óptica e arboriñas novas na praza
  for (const [x, z, s] of [[-105.1, 189.3, 1.5], [-108.2, 194.6, 1.3]]) { const y = terrainH(x, z); en(x, z, (L, p) => { p(cil(0.13, 0.17, 2.7, 1.35, 8), '#6a6156'); for (let i = 0; i < 5; i++) { const g = cil(0.04, 0.08, 1.5, 0.7, 5); g.rotateZ(0.65); g.rotateY(i * 1.26); g.translate(0, 2.5, 0); p(g, '#6a6156'); } }); const c = new THREE.Color(0.24, 0.34, 0.06); for (const [a, b, h, r] of [[0, 0, 3.95, 1], [0.75, 0.2, 3.7, 0.72], [-0.7, 0.35, 3.75, 0.74], [0.1, -0.8, 3.7, 0.7], [0, 0.8, 3.65, 0.7]]) arbore('mata', x + a * s * 0.8, y + h, z + b * s * 0.8, r * s, a * 3 + b, c, r * s * 0.78); addCircCol0(x, z, 0.2, 5, 'arbore'); }
  for (const [x, z, k] of [[-96.2, 185.6, 0], [-90, 186, 1], [-84.6, 184.8, 2]]) { const y = terrainH(x, z); en(x, z, (L, p) => { p(cil(0.03, 0.05, 2.1, 1.05, 6), '#5b4a3c'); for (let i = 0; i < 6; i++) { const g = cil(0.01, 0.025, 1.1, 0.5, 4); g.rotateZ(0.5); g.rotateY(i * 1.05 + k); g.translate(0, 1.9, 0); p(g, '#5b4a3c'); } }); for (let i = 0; i < 4; i++) arbore('mata', x + Math.cos(i * 1.6 + k) * 0.35, y + 2.7 + (i % 2) * 0.35, z + Math.sin(i * 1.6 + k) * 0.35, 0.42, i, new THREE.Color(0.2, 0.11, 0.05), 0.4); addCircCol0(x, z, 0.12, 2.6, 'arbore'); }
  // frechas azuis
  { const c = cnv(256, 256), x = c.getContext('2d'), N = ['Oficina do Peregrino', 'Casco vello', 'Ponte Vella', 'Santa Clara']; N.forEach((t, i) => { x.fillStyle = '#24489b'; x.fillRect(0, i * 64, 256, 62); x.strokeStyle = '#e8ecf4'; x.lineWidth = 3; x.strokeRect(4, i * 64 + 4, 248, 54); x.fillStyle = '#fff'; x.font = '700 25px Barlow, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 128, i * 64 + 32); }); const m = std({ map: toTex(c, false), roughness: 0.6, side: THREE.DoubleSide });
    rixido(A, scene, W, -103, 184.6, (L, g) => { const p = cil(0.045, 0.045, 3.5, 1.75, 8); p.translate(-103, 0, 184.6); L.vcol.add(colorize(p, '#8f9598')); [[3.25, 0, 0.6], [2.98, 1, 0.6], [2.95, 2, -2.3], [2.68, 3, -2.3]].forEach(([y, i, r]) => { const q = new THREE.PlaneGeometry(1.15, 0.25), u = q.attributes.uv; for (let k = 0; k < 4; k++) u.setY(k, 1 - (i + 1 - u.getY(k)) * 0.25); q.translate(0.6, 0, 0); q.rotateY(r); q.translate(-103, y, 184.6); g.add(new THREE.Mesh(q, m)); }); }); addCircCol0(-103, 184.6, 0.09, 3.4, 'sinal'); }
  // farol moderno, alto e gris
  for (const [x, z, r] of [[-104, 187.4, 2.6]]) { en(x, z, (L, p) => { const c = (g, k) => { g.rotateY(r); p(g, k); }; c(cil(0.06, 0.1, 7.6, 3.8, 8), '#8d9296'); c(obraCaixa(1.1, 0.07, 0.16, 0.45, 7.6, 0), '#8d9296'); c(obraCaixa(0.7, 0.08, 0.3, 1, 7.58, 0), '#a4a9ac'); }); addCircCol0(x, z, 0.14, 7, 'farola'); pushLamp({ x: x + Math.cos(r) * 1, y: terrainH(x, z) + 7.4, z: z - Math.sin(r) * 1 }); }
  // papeleiras e panel de información da Oficina do Peregrino
  for (const [x, z] of [[-91.6, 194.6], [-104.6, 192.2]]) { en(x, z, (L, p) => { p(cil(0.24, 0.22, 0.95, 0.5, 12), '#2f3335'); p(cil(0.26, 0.26, 0.06, 1, 12), '#3e4346'); }); addCircCol0(x, z, 0.28, 1.1, 'papeleira'); }
  { const N = obraCara(GOYP.peregrino.P[0], GOYP.peregrino.P[6]); const P0 = goypPunto(N, 4, 0, 0.6); rixido(A, scene, W, P0.x, P0.z, (L, g) => { const c = prCx(L, N); for (const s of [-0.52, 0.52]) c('vcol', 0.11, 2.3, 0.11, 4 + s, 1.2, 0.6, '#8a5f38'); prPlano(g, N, goypPano(0.95, 1.5, Q => { Q.Q(0, 0, 0.95, 1.5, '#d8e4e6'); Q.Q(0, 1.22, 0.95, 0.28, '#24489b'); Q.T('CAMIÑO DE INVERNO', 0.475, 1.36, 0.11, '#fff', 0.9); Q.Q(0.08, 0.5, 0.4, 0.6, '#8fb7bf'); Q.Q(0.54, 0.62, 0.33, 0.48, '#e9e3cf'); Q.Q(0.08, 0.1, 0.8, 0.3, '#6aa0a8'); for (let i = 0; i < 9; i++) Q.Q(0.56, 0.68 + i * 0.045, 0.28, 0.012, '#7a7a74'); }, 160), 0.95, 1.5, 4, 1.5, 0.66); }); addCircCol0(P0.x, P0.z, 0.5, 2.3, 'panel'); }
}
