'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Óptica Optimauri (Rúa das Hortas, 25)
   Baixo de tesela laranxa segundo as fotos de Oscar: dous escaparates, entrada metida cara a dentro, letras
   en relevo, panel claro, focos negros e bandeirola. O nome é inventado (ROTULOS.optimauri).
   Planta do Catastro. O primeiro andar e o arranque do voado saen nas fotos; os andares de arriba e as traseiras son supostos.
   Marco K: x ao longo da fachada, de norte a sur; z cara á rúa.
   ========================================================== */
const OPTIM = {
  P: [[-139, 288.1], [-125.8, 293.5], [-130.7, 302], [-142.1, 297.2]], H: 19.1,
  yb: 3.75, yv: 6.75, voo: 0.8, fondo: 0.8,                      // remate do baixo, arranque do voado, canto sae e canto se mete a tenda
  cor: { granito: '#aaa59d', xunta: '#7d776f', aluminio: '#b9bcbc', gris: '#a3a4a1', ferro: '#17181a' },
};
{ const q = polyCentroid(OPTIM.P); for (const b of OSM.bldgs) if (b.cat && !b.modelo) { const c = polyCentroid(b.p); if (Math.hypot(c[0] - q[0], c[1] - q[1]) < 0.5) b.modelo = 1; } }

/* tesela de vidro laranxa: 20 × 20 pezas en medio metro */
function optimTesela() {
  const n = 20, S = 320, k = S / n, c = cnv(S, S), x = c.getContext('2d'); x.fillStyle = '#c98a68'; x.fillRect(0, 0, S, S);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = (cenHash(i, j, 7) - 0.5) * 34; x.fillStyle = `rgb(${204 + v | 0},${92 + v * 0.7 | 0},${50 + v * 0.5 | 0})`; x.fillRect(i * k + 1, j * k + 1, k - 2, k - 2); x.fillStyle = 'rgba(255,214,180,.16)'; x.fillRect(i * k + 1, j * k + 1, k - 2, 3); }
  return std({ map: toTex(c), roughness: 0.38, metalness: 0.05 });
}
/* unhas lentes de fronte, de ancho `w`, centradas en (a, b) */
function optimLentes(P, a, b, w, cor, cheas) {
  const { k } = P, r = w * 0.21; for (const x of [P.x, P.y]) { const noite = x === P.y; x.strokeStyle = noite ? 'rgba(0,0,0,.75)' : cor; x.lineWidth = Math.max(1.5, w * 0.055 * k); x.fillStyle = cheas || (noite ? 'rgba(0,0,0,0)' : 'rgba(190,214,222,.35)');
  for (const s of [-1, 1]) { x.beginPath(); x.ellipse(P.X(a + s * w * 0.26), P.Y(b), r * k, r * 0.82 * k, 0, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(P.X(a + s * w * 0.46), P.Y(b + r * 0.3)); x.lineTo(P.X(a + s * w * 0.52), P.Y(b + r * 0.45)); x.stroke(); }
  x.beginPath(); x.arc(P.X(a), P.Y(b - r * 0.05), w * 0.07 * k, Math.PI, 0); x.stroke(); }
}
/* fondo da tenda: os dous escaparates e, no medio, a porta. 7,1 × 2,85 m */
const optimTenda = () => goypPano(7.1, 2.85, P => {
  const { Q } = P, calor = 'rgba(150,120,80,.8)', foco = '#d8c49c', cores = ['#1c1c1e', '#7a3f22', '#2f4f6e', '#8a2f3a', '#3f5a40'];
  const andel = (a, b, w, n, s) => { Q(a, b, w, 0.045, '#b98a55', 'rgba(120,84,44,.9)'); Q(a, b - 0.03, w, 0.03, 'rgba(60,36,16,.55)', 'rgba(80,56,30,1)'); for (let i = 0; i < n; i++) optimLentes(P, a + (i + 0.5) * w / n, b + 0.12, 0.25, cores[(i + s) % 5]); };
  const cartel = (a, b, w, h, fondo, cor, lente) => { Q(a - 0.02, b - 0.02, w + 0.04, h + 0.04, '#e9e7e1', calor); Q(a, b, w, h, fondo, 'rgba(70,58,46,.9)'); optimLentes(P, a + w / 2, b + h * 0.58, w * 0.8, cor, lente); };
  Q(0, 0, P.l, P.h, '#8c7a64', 'rgba(90,70,48,.9)');
  // escaparate grande: cartel, andeis á esquerda e discos de terracota
  Q(0.25, 0, 2.35, P.h, '#d8c8ac', calor); Q(0.25, 2.5, 2.35, 0.35, '#efe6d3', foco); for (let i = 0; i < 5; i++) Q(0.45 + i * 0.45, 2.62, 0.14, 0.06, '#ffffff', '#ffffff');
  cartel(1.15, 1.35, 1.2, 1, '#54616a', '#101214', 'rgba(20,24,28,.75)'); for (const [y, s] of [[1.25, 0], [1.65, 2], [2.05, 4]]) andel(0.3, y, 0.75, 2, s); andel(1.1, 0.98, 1.4, 4, 1);
  for (const [a, b, r, c] of [[0.62, 0.72, 0.24, '#a4573f'], [0.95, 0.6, 0.18, '#c07a5e'], [2.2, 0.6, 0.2, '#a4573f']]) { P.x.fillStyle = c; P.x.beginPath(); P.x.arc(P.X(a), P.Y(b), r * P.k, 0, 7); P.x.fill(); P.x.strokeStyle = 'rgba(70,30,18,.5)'; P.x.lineWidth = 2; P.x.stroke(); }
  Q(1.15, 0.28, 0.9, 0.4, '#b98d52'); optimLentes(P, 1.6, 0.8, 0.34, '#1c1c1e');
  // porta de aluminio cun tirador alto e, detrás, a tenda acesa
  Q(2.6, 0, 1.5, P.h, '#a5502c'); for (let i = 0; i < 11; i++) Q(2.6 + i * 0.14, 0, 0.012, P.h, 'rgba(232,170,136,.35)'); Q(2.9, 0, 1.04, 2.55, '#c3c6c6'); P.V(2.98, 0.1, 0.88, 2.36, 'rgba(255,232,190,.9)', 0.75); Q(3.02, 0.5, 0.8, 0.5, 'rgba(205,176,134,.5)'); Q(3.05, 1.5, 0.3, 0.5, 'rgba(230,226,214,.5)'); Q(3.07, 0.22, 0.05, 2.1, '#e8eaea'); Q(3.45, 1.32, 0.3, 0.34, '#3f7fb5', 'rgba(70,130,180,.8)'); optimLentes(P, 3.6, 1.49, 0.24, '#ffffff'); Q(2.6, 2.55, 1.5, 0.3, '#8f4526');
  // escaparate pequeno: andeis de lentes e cartel
  Q(4.5, 0, 2.6, P.h, '#dccfb6', calor); Q(4.5, 2.5, 2.6, 0.35, '#efe6d3', foco); for (let i = 0; i < 5; i++) Q(4.7 + i * 0.45, 2.62, 0.14, 0.06, '#ffffff', '#ffffff');
  cartel(4.8, 1.45, 0.75, 0.95, '#c98f74', '#3a1f16'); for (const [y, s] of [[1.4, 3], [1.75, 0], [2.1, 2]]) andel(5.7, y, 1, 3, s); andel(4.75, 1.02, 1.95, 6, 4);
}, 110);
/* rótulos planos nun só lenzo de 3 × 3,4 m; `corta` colle un anaco */
const optimRotulos = () => goypPano(3, 3.4, P => {
  const { Q, T } = P, [a, b] = ROTULOS.optimauri, luz = 'rgba(232,236,240,.85)';
  Q(0, 2.7, 2.1, 0.7, '#d3d5d5', luz); T('ÓPTICOS', 1.05, 3.13, 0.36, '#1f2328', 1.75, '#14171b'); T('graduadas  ·  de sol  ·  infantís', 1.05, 2.84, 0.13, '#6b3a2c', 1.7, '#5a2a1c');
  Q(0, 1.9, 0.62, 0.62, '#d9dbdb', luz); T(a, 0.31, 2.38, 0.2, '#1f2328', 0.55, '#14171b'); T(b, 0.31, 2.19, 0.2, '#1f2328', 0.55, '#14171b'); optimLentes(P, 0.31, 2.01, 0.34, '#b8502c');
  Q(0, 1.2, 1.6, 0.55, '#eceae4', 'rgba(255,240,214,.8)'); T('LENTES DE CONTACTO', 0.95, 1.59, 0.19, '#8a2f3a', 1.2, '#7a2430'); T(a + b, 0.95, 1.36, 0.22, '#1f2328', 1.2, '#14171b'); optimLentes(P, 0.2, 1.47, 0.32, '#5f7f7a');
  Q(2.5, 0, 0.42, 3.4, '#b4b6b7'); T(a, 2.71, 2.98, 0.19, '#1f2328', 0.38); T(b, 2.71, 2.78, 0.19, '#1f2328', 0.38); for (const [y, c] of [[2.35, '#8a3a2c'], [2.05, '#3a4a55'], [1.75, '#6b6d6e']]) optimLentes(P, 2.71, y, 0.3, c); ['LENTES', 'DE', 'CONTACTO'].forEach((t, i) => T(t, 2.71, 1.3 - i * 0.14, 0.12, '#2a2e32', 0.38)); Q(2.5, 0, 0.42, 0.25, 'rgba(60,60,58,.3)');
}, 150);
function optimCorta(a, b, w, h) { const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (a + u.getX(i) * w) / 3, (b + u.getY(i) * h) / 3.4); return g; }

/* letras de pau groso cos cantos cortados: bordo claro que se acende de noite e alma negra */
const OPTIM_LETRAS = {
  O: [0.62, [[0.16, 0], [0.46, 0], [0.62, 0.2], [0.62, 0.8], [0.46, 1], [0.16, 1], [0, 0.8], [0, 0.2], [0.16, 0]]], P: [0.56, [[0, 0], [0, 1], [0.42, 1], [0.56, 0.84], [0.56, 0.58], [0.42, 0.42], [0, 0.42]]], T: [0.62, [[0, 1], [0.62, 1]], [[0.31, 0], [0.31, 1]]], I: [0.02, [[0.01, 0], [0.01, 1]]],
  M: [0.74, [[0, 0], [0, 1], [0.37, 0.4], [0.74, 1], [0.74, 0]]], A: [0.66, [[0, 0], [0.33, 1], [0.66, 0]], [[0.13, 0.32], [0.53, 0.32]]], U: [0.62, [[0, 1], [0, 0.2], [0.16, 0], [0.46, 0], [0.62, 0.2], [0.62, 1]]], R: [0.58, [[0, 0], [0, 1], [0.44, 1], [0.56, 0.86], [0.56, 0.6], [0.44, 0.46], [0, 0.46]], [[0.3, 0.46], [0.58, 0]]],
};
function optimLetreiro(L, K, txt, x0, w, y, h, z) {
  const oco = 0.36, tot = [...txt].reduce((s, q) => s + OPTIM_LETRAS[q][0] + oco, -oco), k = w / tot; let u = x0;
  for (const q of txt) { const [l, ...trazos] = OPTIM_LETRAS[q]; for (const t of trazos) for (let i = 1; i < t.length; i++) { const [a, b] = [t[i - 1], t[i]].map(([p, v]) => [u + p * k, y + v * h]), d = Math.hypot(b[0] - a[0], b[1] - a[1]), an = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (const [e, f, lote, cor] of [[0.115, 0.05, 'luz', '#f4f4f2'], [0.05, 0.075, 'vcol', '#191b1e']]) { const g = boxGeo(d + e * 0.8, e, f); g.rotateZ(an); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z + f / 2); K.pon(L[lote], g, cor); } } u += (l + oco) * k; }
}

function buildOptimauri(B, scene) {
  const vila = _rng; _rng = mulberry32(2525); const M = rondaLotes(), c = polyCentroid(OPTIM.P);
  M.tesela = new Batch(optimTesela()); M.cristal = new Batch(std({ color: 0xc4d8de, transparent: true, opacity: 0.17, roughness: 0.05, metalness: 0.5, depthWrite: false }), { cast: false });
  rixido(Object.assign({}, B, M), scene, RD.W, c[0], c[1], (L, g) => { optimBaixo(L, g); optimAndares(L); });
  rdRemata(M, scene); _rng = vila;
}
function optimBaixo(L, g) {
  const { P, yb, fondo: f, cor } = OPTIM, K = obraCara(P[0], P[3]), l = K.L, c = prCx(L, K), T5 = [0.5, 0.5];
  const te = (x0, x1, y0, y1, z0 = -f, z1 = 0.05) => K.pon(L.tesela, obraCaixa(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, T5)), gr = (x0, x1, y0, y1) => c('pedra', x1 - x0, y1 - y0, f, (x0 + x1) / 2, (y0 + y1) / 2, -f / 2, cor.granito);
  // corpo do baixo, metido cara a dentro
  const den = x => { const v = goypPunto(K, x, 0, -f); return [v.x, v.z]; }; L.cal.add(colorize(obraPlanta([den(0), P[1], P[2], den(l)], -1.2, yb), '#8f8478'));
  // tenda: marco de tesela, zócolos, escaparates de vidro e chanzo da entrada
  te(0.03, 7.15, 2.85, yb); te(0.03, 0.28, -0.3, 2.85); te(3.98, 4.6, -0.3, 2.85); te(6.72, 7.15, -0.3, 2.85); c('vcol', 2.3, 0.6, f, 1.42, 0, -f / 2, cor.gris); c('vcol', 2.14, 1.2, f, 5.66, 0.25, -f / 2 + 0.02, cor.gris); c('vcol', 1.45, 0.5, f + 0.04, 3.27, -0.07, -f / 2 + 0.02, '#8e8b85');
  prPlano(g, K, optimTenda(), 7.1, 2.85, 3.6, 1.425, -f + 0.03);
  const al = (x, y, w, h, z = 0) => c('vcol', w, h, 0.05, x, y, z, cor.aluminio); for (const y of [0.33, 2.82]) al(1.42, y, 2.3, 0.06); for (const x of [0.31, 2.55]) al(x, 1.57, 0.05, 2.5); for (const y of [0.88, 2.82]) al(5.66, y, 2.12, 0.06); for (const x of [4.63, 6.69]) al(x, 1.85, 0.05, 1.95);
  K.pon(L.cristal, new THREE.PlaneGeometry(2.24, 2.48).translate(1.42, 1.57, 0)); K.pon(L.cristal, new THREE.PlaneGeometry(2.06, 1.92).translate(5.66, 1.85, 0)); { const q = new THREE.PlaneGeometry(f - 0.05, 2.48); q.rotateY(Math.PI / 2); q.translate(2.56, 1.57, -f / 2); K.pon(L.cristal, q); }
  // rótulos: letras en relevo, panel claro, faixa do escaparate, bandeirola e panel do lado
  const [a, b] = ROTULOS.optimauri, rot = optimRotulos(), mete = q => { const m = new THREE.Mesh(q.applyMatrix4(K.M), rot); m.receiveShadow = true; g.add(m); }, pezas = [];
  optimLetreiro(L, K, a + b, 0.42, 3.95, 3.1, 0.42, 0.05);
  c('vcol', 2.16, 0.76, 0.1, 5.7, 3.29, 0.06, cor.aluminio); pezas.push(optimCorta(0, 2.7, 2.1, 0.7).translate(5.7, 3.29, 0.115), optimCorta(0, 1.2, 1.6, 0.55).translate(1.42, 0.65, 0.035));
  c('vcol', 0.14, 0.66, 0.66, 7.08, 3.3, 0.5, cor.aluminio); c('vcol', 0.05, 0.05, 0.2, 7.08, 3.3, 0.1, cor.ferro); for (const s of [-1, 1]) pezas.push(optimCorta(0, 1.9, 0.62, 0.62).rotateY(s * Math.PI / 2).translate(7.08 + s * 0.075, 3.3, 0.5));
  c('vcol', 0.05, 3.44, 0.44, 0.03, 1.85, 0.25, cor.aluminio); pezas.push(optimCorta(2.5, 0, 0.42, 3.4).rotateY(Math.PI / 2).translate(0.06, 1.85, 0.25)); mete(mergeGeos(pezas));
  // tres focos negros sobre o rótulo
  for (const x of [1.35, 3.75, 6.05]) { c('vcol', 0.1, 0.16, 0.05, x, yb + 0.28, 0.02, cor.ferro); c('vcol', 0.03, 0.03, 0.5, x, yb + 0.3, 0.27, cor.ferro); const q = boxGeo(0.3, 0.2, 0.16); q.rotateX(0.7); q.translate(x, yb + 0.33, 0.56); K.pon(L.vcol, q, cor.ferro); const v = boxGeo(0.24, 0.14, 0.02); v.translate(0, 0, -0.09); v.rotateX(0.7); v.translate(x, yb + 0.33, 0.56); K.pon(L.luz, v, '#ffffff'); }
  pushLampK(K, 3.6, 3.3, 0.9, 1);
  // portal da casa: granito, cancela branca de cadros e farol
  gr(7.15, 7.55, -1, yb); gr(9.25, l, -1, yb); gr(7.55, 9.25, 2.65, yb); c('vcol', 1.7, 2.65, 0.05, 8.4, 1.32, -0.3, '#2b2f32'); const br = '#dcdcd8'; for (const x of [7.6, 8, 8.37, 8.43, 8.8, 9.2]) c('vcol', 0.07, 2.6, 0.06, x, 1.35, -0.24, br); [[0.2, 0], [0.55, 1], [0.9, 2], [1.25, 0], [1.6, 1], [1.95, 2], [2.3, 0], [2.6, 0]].forEach(([y, s]) => { if (s !== 1) c('vcol', 0.8, 0.07, 0.06, 8, y, -0.24, br); if (s !== 2) c('vcol', 0.8, 0.07, 0.06, 8.8, y, -0.24, br); }); c('vcol', 0.04, 0.2, 0.08, 8.5, 1.1, -0.2, '#8d9092');
  goypFarol(L, K, 9.3, 3.85);
  // bolardos negros na beira da beirarrúa
  for (const x of [1, 4, 7]) { const p = goypPunto(K, x, 0, 1.02); for (const q of [xform(new THREE.CylinderGeometry(0.05, 0.07, 0.8, 8), x, 0.5, 1.02), xform(new THREE.SphereGeometry(0.075, 8, 6), x, 0.95, 1.02), xform(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 8), x, 0.8, 1.02)]) K.pon(L.vcol, q, cor.ferro); addCircCol0(p.x, p.z, 0.1, 1.05, 'bolardo'); }
}
function optimAndares(L) {
  const { P, H, yb, yv, voo: v, cor } = OPTIM, K = obraCara(P[0], P[3]), l = K.L, c = prCx(L, K), fh = (H - yv) / 4, lv = 6.2;
  L.pedra.add(colorize(obraPlanta(P, yb, H), cor.granito));
  const fies = (x, y, w, h, s, z) => { c('vcol', w + 0.16, h + 0.16, 0.04, x, y, z + 0.01, cor.xunta); K.pon(L.fies, obraCadro(w, h, s % 6, 6, x, y, z + 0.04)); c('pedra', w + 0.24, 0.07, 0.16, x, y - h / 2 - 0.07, z + 0.07, '#b8b2a9'); };
  // primeiro andar, coas persianas case baixadas, xuntas das placas e o cable que cruza a fachada
  for (const [x, s, w] of [[1.7, 5, 1.6], [4.9, 2, 1.4], [8.2, 5, 1.4]]) fies(x, yb + 1.75, w, 1.35, s, 0); for (const y of [yb + 0.95, yb + 2.55]) c('vcol', l, 0.015, 0.012, l / 2, y, 0, cor.xunta); for (let x = 1.2; x < l; x += 1.2) c('vcol', 0.012, yv - yb, 0.012, x, (yv + yb) / 2, 0, cor.xunta); c('vcol', l, 0.035, 0.035, l / 2, yv - 0.2, 0.04, cor.ferro);
  // voado con dúas fiestras por andar e, ao sur, balcón de ferro
  c('pedra', lv, H - yv, v, lv / 2, (H + yv) / 2, v / 2, cor.granito); for (let i = 0; i < 4; i++) { const y = yv + i * fh; fies(1.6, y + 1.65, 1.7, 1.4, i * 2 + 1, v); fies(4.5, y + 1.65, 1.5, 1.4, i * 5 + 2, v); if (i) c('vcol', lv, 0.03, 0.02, lv / 2, y, v, cor.xunta); goypVaranda(L, K, (lv + l) / 2, y + 0.2, l - lv - 0.14, v, 0, cor.ferro, '#8d8278'); fies(7.95, y + 1.35, 1.6, 2.1, i * 3 + 1, 0); }
  // traseiras: fiestras cara ao soar e ao patio
  const M = P.slice(1).reverse(); for (const [a, b, s] of [[M[0], M[1], 1], [M[1], M[2], 3]]) sanpCara(L, a, b, { H: H - 0.3, g: yb, n: 5, paso: 3.8, s });
  goypTellado(L, P, H, 1.8, 0.45, 0.3, '#b98a78'); c('pedra', lv + 0.1, 0.2, v + 0.35, lv / 2, H - 0.02, (v + 0.35) / 2, '#8d8278');
  goypMuro(P[0], P[3], 12.4, H + 4);
}
