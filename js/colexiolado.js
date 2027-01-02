'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Colexio da Antiga: o lado do muro
   A esquina alta de cachotería, a á baixa do claustro cunha fila de fiestras, o muro vello de pedra que
   separa a rúa da Compañía dos campos de fútbol e, tras el, o campo de terra, o pavillón e a bancada.
   Recreación propia a partir das fotos e da vista aérea que mandou Oscar. Medidas no marco LM.comp;
   plantas segundo o Catastro: a esquina ten 11 m de fondo e a á vai recuada 7 m.
   ========================================================== */
const COLEXIO_SUR = { fondo: 11.2, x: 13, ancho: 12, H: 10.2, z0: 177.2, z1: 210, longo: 32.8,
  // centros das fiestras, dende o extremo de atrás
  vans: [3.6, 9.4, 12.2, 15, 17.8, 20.5, 23.3, 26, 28.7, 31.3],
  campo: [[24, 170.6], [110, 178.3], [112, 187], [104, 215], [86, 221.5], [55, 220.5], [28, 216], [13.5, 229], [21.4, 211.5], [22.4, 178.4]],
  paso: [[13, 177.2], [22.4, 178.4], [21.4, 211.5], [13.5, 229], [2, 228.4], [-5, 222], [13, 210]],
  patio: [[-73, 212], [-45, 216], [-45, 210], [-35, 210], [13, 210], [-5, 222], [2, 228.4], [-12.9, 299], [-32, 299.5], [-52, 283], [-52, 232], [-43, 221.5], [-72, 220.5]],
  futbol: [67, 194.8, 66, 36, 0.093],      // campo de terra: centro, longo, ancho e xiro, a carón do muro
  pavillon: [-36.5, 257, 27, 44], bancada: [54, 231.3, 43, 5.6, -0.168] };
const SUR_PEDRA = { mort: '#c3b595', cor: [[150, 134, 108], [164, 146, 116], [128, 112, 92], [112, 106, 98], [142, 116, 84], [170, 156, 130], [120, 96, 72], [156, 138, 110], [98, 90, 82]] };

/* ---------- o muro vello ---------- */
/* cachotería vella: pedras desiguais encaixadas, pardas, ocres e de lousa, con remendos de cal; repítese sen costura cada 12 m × 3 m */
function texMuroVello() {
  const W = 1024, H = 256, NX = 46, NY = 19, c = cnv(W, H), x = c.getContext('2d'), h = cnv(W, H), y = h.getContext('2d'), a = x.createImageData(W, H), b = y.createImageData(W, H), T = 6.28318 / W, U = 6.28318 / H;
  const cor = [[146, 118, 86], [134, 114, 90], [118, 103, 86], [158, 133, 99], [106, 99, 91], [140, 103, 73], [124, 109, 90], [92, 87, 82], [166, 145, 114], [150, 110, 76], [112, 104, 96]];
  // sementes: unha por casa, movida; unhas poucas faltan e deixan sitio a pedras grandes
  const P = Array.from({ length: NX * NY }, (_, i) => { const q = pick(cor), v = RR(-15, 15); return R() < 0.24 ? null : [(i % NX + RR(0.05, 0.95) + (i / NX & 1) * 0.5) / NX * W, ((i / NX | 0) + RR(0.1, 0.9)) / NY * H, q.map(k => k + v), RR(0.82, 1.25), RR(-9, 9)]; });
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const u = i + 1.5 * Math.sin(j * U * 9 + 2 * Math.sin(i * T * 13)) + 0.8 * Math.sin(j * U * 31 + i * T * 40), w = j + 0.9 * Math.sin(i * T * 37 + 2 * Math.sin(j * U * 5)) + 0.6 * Math.sin(i * T * 101 + j * U * 12), ci = Math.floor(u / W * NX), cj = Math.floor(w / H * NY);
    let d1 = 1e9, d2 = 1e9, q = null; for (let k = -2; k <= 2; k++) for (let l = -2; l <= 2; l++) { const p = P[((cj + k + NY) % NY) * NX + (ci + l + 2 * NX) % NX]; if (!p) continue; let dx = Math.abs(p[0] - u), dy = Math.abs(p[1] - w); if (dx > W / 2) dx = Math.abs(W - dx); if (dy > H / 2) dy = Math.abs(H - dy); const d = Math.sqrt(dx * dx * 0.42 + dy * dy * 1.25) * p[3]; if (d < d1) { d2 = d1; d1 = d; q = p; } else if (d < d2) d2 = d; }
    // cal: as xuntas ensanchan e chegan a tapar a pedra
    const cal = clamp(0.5 + 0.62 * Math.sin(i * T * 2 + 1.1) * Math.sin(j * U + 0.6 + Math.sin(i * T * 3)) + 0.34 * Math.sin(i * T * 7 + 3 * Math.sin(j * U * 2)) * Math.sin(j * U * 3 + i * T * 5) - 0.24, 0, 1), xunta = 0.9 + cal * 3.4, k = clamp((d2 - d1 - xunta) / 2.6, 0, 1), n = (Math.random() - 0.5) * 20, o = (j * W + i) * 4, luz = (w - q[1]) * -0.9 + q[4], M = cal > 0.18 ? [160, 138, 104] : [70, 59, 46];
    for (let t = 0; t < 3; t++) { a.data[o + t] = lerp(M[t] + n * 0.7, q[2][t] + n + clamp(luz, -16, 16), k); b.data[o + t] = 255 * (k * (0.72 + 0.28 * Math.min(1, (d2 - d1) / 9)) * (1 - cal * 0.35) + cal * 0.3) * 0.95; } a.data[o + 3] = b.data[o + 3] = 255; }
  x.putImageData(a, 0, 0); y.putImageData(b, 0, 0); return { map: toTex(c), normalMap: normalFrom(h, 2.2) };
}
/* altura do muro a s metros do seu comezo, xunto á portada */
const surAlto = s => 2.74 + Math.sin(s * 0.31) * 0.09 + Math.sin(s * 0.83 + 1) * 0.05 + Math.min(0.2, s * 0.002);
function colexioMuroVello(B) {
  const C = LM.comp, M = MURO_COLEXIO, G2 = 0.32, pos = [], uv = [], col = []; let s0 = 0;
  const ton = s => { const k = 0.5 + 0.5 * Math.sin(s * 0.19 + 0.6), j = 0.5 + 0.5 * Math.sin(s * 0.071 + 2); return [lerp(0.94, 1.14, k), lerp(0.94, 1.06, k) * lerp(0.97, 1.03, j), lerp(0.97, 0.93, k) * lerp(0.95, 1.07, j)]; };
  const cara = (a, b, c, d, t) => { for (const [p, q] of [[a, 0], [c, 2], [b, 1], [a, 0], [d, 3], [c, 2]]) { pos.push(p[0], p[1], p[2]); uv.push(p[3] / 12, p[1] / 3); col.push(...t[q === 0 || q === 3 ? 0 : 1]); } };
  const lousa = (x, y, z, w, d, ry) => { const g = boxGeo(w, RR(0.05, 0.09), d); xform(g, x, y, z, ry + RR(-0.07, 0.07), RR(-0.05, 0.05), RR(-0.04, 0.04)); B.vcol.add(colorize(g, pick(['#5b574f', '#66604f', '#4f4d49', '#6d6454']))); };
  for (let i = 1; i < M.length; i++) { const [ax, az] = M[i - 1], [bx, bz] = M[i], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, nx = uz, nz = -ux, ry = Math.atan2(-uz, ux), n = Math.round(L / 1.5), at = (s, k) => [ax + ux * s + nx * k, az + uz * s + nz * k];
    for (let k = 0; k < n; k++) { const a = L * k / n, b = L * (k + 1) / n, sa = s0 + a, sb = s0 + b, ha = surAlto(sa), hb = surAlto(sb), e = (s, o, y, u) => { const [x, z] = at(s, o); return [x, y, z, u]; }, t = [ton(sa), ton(sb)];
      cara(e(a, G2, -1, sa), e(b, G2, -1, sb), e(b, G2, hb, sb), e(a, G2, ha, sa), t); cara(e(b, -G2, -1, -sb), e(a, -G2, -1, -sa), e(a, -G2, ha, -sa), e(b, -G2, hb, -sb), [t[1], t[0]]);
      // remate: lousas que voan un pouco, terra e herba seca enriba
      const [mx, mz] = at((a + b) / 2, 0), hm = (ha + hb) / 2; { const g = boxGeo(L / n + 0.04, 0.16, 0.62); xform(g, mx, hm + 0.04, mz, ry); B.vcol.add(colorize(g, '#5d543c')); }
      for (const o of [G2 - 0.02, -G2 + 0.02]) for (let q = 0; q < 2; q++) { const w = RR(0.55, 0.85), [x, z] = at(a + (q + 0.5) * L / n / 2, o); lousa(x, hm + 0.05, z, w, RR(0.26, 0.38), ry); }
    }
    const [wx, wz] = C.pt((ax + bx) / 2, (az + bz) / 2); addOBB(wx, wz, L / 2, G2, C.rot + ry, 3.9, 'muro', -1); s0 += L; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); g.setIndex(pos.slice(0, pos.length / 3).map((_, i) => i)); B.cachote.add(g);
  // pilar alto xunto á portada, coa súa lousa
  const pz = (w, h, d, x, z, ry) => { const g = boxGeo(w, h + 1, d, [12, 3]); xform(g, x, h / 2 - 0.5, z, ry); B.cachote.add(colorize(g, '#efe4d4')); }; pz(2.5, 3.75, 0.9, 28, 169.85, -0.09); for (const [x, w] of [[27.1, 1], [28, 1.1], [28.9, 1]]) lousa(x, 3.82, 169.8, w, 1.15, -0.09); { const [wx, wz] = C.pt(28, 169.85); addOBB(wx, wz, 1.25, 0.45, C.rot - 0.09, 4.9, 'muro', -1); }
}

/* ---------- as fachadas ---------- */
const surMadeira = (x, P, c, b, w, h, k, cor) => { const t = P.S(0.075), g = x.createLinearGradient(0, P.Y(b + h), 0, P.Y(b)); g.addColorStop(0, '#252c30'); g.addColorStop(1, '#5d6a70'); x.fillStyle = g; x.fillRect(P.X(c - w / 2), P.Y(b + h), P.S(w), P.S(h)); x.fillStyle = cor; for (const q of [0, 0.5, 1]) x.fillRect(P.X(c - w / 2 + w * q) - t * (q === 0.5 ? 0.8 : q), P.Y(b + h), t * (q === 0.5 ? 1.6 : 1), P.S(h)); for (const q of [0.25, 0.75]) x.fillRect(P.X(c - w / 2 + w * q) - t / 3, P.Y(b + h), t * 0.66, P.S(h)); for (let i = 0; i <= k; i++) x.fillRect(P.X(c - w / 2), P.Y(b + h * i / k) - t / 2, P.S(w), t); x.fillStyle = 'rgba(14,10,6,.5)'; x.fillRect(P.X(c - w / 2), P.Y(b + h), P.S(w), P.S(0.14)); x.fillRect(P.X(c - w / 2), P.Y(b + h), P.S(0.08), P.S(h)); };
const surCerco = (x, P, c, b, w, h, g = 0.3) => { ashlar(x, P, c - w / 2 - g, b - 0.24, w + 2 * g, h + 0.24 + g, [196, 178, 142], 0.5); x.fillStyle = 'rgba(40,30,16,.35)'; x.fillRect(P.X(c - w / 2 - g), P.Y(b - 0.24), P.S(w + 2 * g), P.S(0.05)); };
/* a esquina alta: u = 0 atrás, u = fondo na praza */
function surEsquina() {
  const W = COLEXIO_SUR.fondo, H = COLEXIO.H;
  return elevMat(elevTex(W, H, 40, (x, P, ex) => {
    escCachote(x, P, 0, 0, W, H, SUR_PEDRA); ashlar(x, P, 0, 0, 1, H, [196, 178, 142], 0.5); ashlar(x, P, W - 1.25, 0, 1.25, H, [192, 172, 134], 0.52, { long: true });
    x.fillStyle = 'rgba(30,22,12,.3)'; x.fillRect(P.X(W - 1.27), 0, P.S(0.05), P.H);
    cxImposta(x, P, W, 5.55, 0.34); cxImposta(x, P, W, 9.95, 0.42); cxImposta(x, P, W, H - 0.85, 0.85);
    const c = W * 0.47; surCerco(x, P, c, 10.95, 1.35, 2.75); surMadeira(x, P, c, 10.95, 1.35, 2.75, 5, '#7a4a30'); surCerco(x, P, c, 6.35, 1.35, 2.7); surMadeira(x, P, c, 6.35, 1.35, 2.7, 5, '#94603c');
    // paneis de madeira na metade de abaixo e varanda fina na de arriba
    x.fillStyle = '#94603c'; x.fillRect(P.X(c - 0.675), P.Y(7.3), P.S(1.35), P.S(0.95)); x.strokeStyle = 'rgba(40,20,8,.5)'; x.lineWidth = 2; for (const k of [-1, 1]) x.strokeRect(P.X(c + k * 0.33 - 0.24), P.Y(7.18), P.S(0.48), P.S(0.7)); x.fillStyle = '#5a3422'; for (let k = 0; k <= 9; k++) x.fillRect(P.X(c - 0.65 + k * 0.144), P.Y(11.85), 2, P.S(0.85)); x.fillRect(P.X(c - 0.675), P.Y(11.88), P.S(1.35), P.S(0.08));
    for (const k of [2.1]) { surCerco(x, P, c, k, 1, 1.6, 0.24); surMadeira(x, P, c, k, 1, 1.6, 3, '#5b3a28'); }
    if (R() < 0.6) { ex.fillStyle = 'rgba(255,212,148,.6)'; ex.fillRect(P.X(c - 0.6), P.Y(13.6), P.S(1.2), P.S(1.7)); }
    for (let k = 0; k < 26; k++) { const u = R() * W, y = pick([9.95, H - 0.85, 5.55]), l = RR(0.3, 1.3), g = x.createLinearGradient(0, P.Y(y), 0, P.Y(y - l)); g.addColorStop(0, 'rgba(60,48,28,.3)'); g.addColorStop(1, 'rgba(60,48,28,0)'); x.fillStyle = g; x.fillRect(P.X(u), P.Y(y), P.S(RR(0.08, 0.4)), P.S(l)); }
  }, { emissive: true, normal: 1.5 }), 0.9);
}
/* a á baixa: o debuxo vale para as tres caras do claustro e repítese ao longo delas */
function surAla() {
  const S = COLEXIO_SUR, W = S.longo, H = S.H, t = elevTex(W, H, 31, (x, P, ex) => {
    escCachote(x, P, 0, 0, W, H, SUR_PEDRA); ashlar(x, P, 0, 0, 0.7, H, [196, 178, 142], 0.5); ashlar(x, P, 0, 0, W, 0.5, [170, 152, 120], 0.5, { long: true }); cxImposta(x, P, W, H - 0.5, 0.5);
    S.vans.forEach((c, i) => { surCerco(x, P, c, 7.5, 1.05, 1.85, 0.24); surMadeira(x, P, c, 7.5, 1.05, 1.85, 3, '#6f7a70'); if (R() < 0.2) { ex.fillStyle = `rgba(255,212,148,${RR(0.45, 0.8)})`; ex.fillRect(P.X(c - 0.5), P.Y(9.35), P.S(1), P.S(1.85)); }
      if (i % 2) { surCerco(x, P, c, 3.1, 1, 1.5, 0.22); surMadeira(x, P, c, 3.1, 1, 1.5, 3, '#6f7a70'); } });
    for (const c of [7, 21.9]) { surCerco(x, P, c, 0.24, 1.3, 2.5, 0.28); x.fillStyle = '#5d3c28'; x.fillRect(P.X(c - 0.65), P.Y(2.74), P.S(1.3), P.S(2.74)); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(P.X(c) - 1, P.Y(2.74), 2, P.S(2.74)); }
  }, { emissive: true, normal: 1.5 }); for (const k of ['map', 'emissive', 'normal']) if (t[k]) t[k].wrapS = t[k].wrapT = THREE.RepeatWrapping;
  return elevMat(t, 0.9);
}
function colexioSur(B, scene) {
  const S = COLEXIO_SUR, { cx, z0, L, H } = COLEXIO, xb = cx + L / 2, zb = z0 + S.fondo, xi = S.x - S.ancho, pon = (w, h, d, x, y, z) => { const g = boxGeo(w, h, d, [3, 3]); xform(g, x, y, z); B.ouro.add(g); };
  // todas as caras da á nunha soa malla: [x0, z0, x1, z1, altura, avance do debuxo], vista dende fóra de esquerda a dereita
  const P = [], U = [], cara = (x0, za, x1, zc, h, u) => { const l = Math.hypot(x1 - x0, zc - za), a = [x0, 0, za, u], b = [x1, 0, zc, u + l], c = [x1, h, zc, u + l], d = [x0, h, za, u]; for (const q of [a, b, c, a, c, d]) { P.push(q[0], q[1], q[2]); U.push(q[3] / S.longo, q[1] / S.H); } };
  cara(S.x, S.z1, S.x, zb - 0.1, S.H, 0); cara(cx, S.z1, S.x, S.z1, S.H, 17.6); cara(xi, zb, xi, S.z1 - S.ancho, S.H, 0); cara(xi, S.z1 - S.ancho, cx, S.z1 - S.ancho, S.H, 8);
  cara(cx, zb + 0.03, xb, zb + 0.03, H, 3);      // as costas do corpo da praza
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); g.setIndex(P.slice(0, P.length / 3).map((_, i) => i)); const m = new THREE.Mesh(g, surAla()); m.castShadow = m.receiveShadow = true; scene.add(m);
  // tellados: o de atrás vai un dedo máis baixo para que as dúas augas da esquina non tremelen
  const lado = S.z1 - 171, r1 = hipRoof(S.ancho, lado, 2.7, 4, 0.5), r2 = hipRoof(S.x - cx + 5, S.ancho, 2.7, 4, 0.5); xform(r1, S.x - S.ancho / 2, S.H, 171 + lado / 2); xform(r2, (S.x + cx - 5) / 2, S.H - 0.04, S.z1 - S.ancho / 2); B.tile.add(r1); B.tile.add(r2);
  addBoxCol(xi, zb, S.x, S.z1, S.H + 2, 'colexio'); addBoxCol(cx, S.z1 - S.ancho, xi, S.z1, S.H + 2, 'colexio');
  const zm = (zb + S.z1) / 2, ll = S.z1 - zb; pon(0.5, 0.2, ll + 0.5, S.x + 0.22, S.H - 0.1, zm + 0.25); pon(0.26, 0.24, ll + 0.26, S.x + 0.12, S.H - 0.32, zm + 0.13); pon(S.x - cx, 0.2, 0.5, (S.x + cx) / 2, S.H - 0.1, S.z1 + 0.22); pon(S.x - cx, 0.24, 0.26, (S.x + cx) / 2, S.H - 0.32, S.z1 + 0.12);
  // cornixas, impostas, pilastra da esquina e peitorís da esquina alta
  const zc = z0 + S.fondo / 2; for (const [y, h, s] of [[5.72, 0.3, 0.14], [10.12, 0.24, 0.3], [10.31, 0.14, 0.42], [H - 0.6, 0.3, 0.32], [H - 0.3, 0.3, 0.6], [H - 0.07, 0.14, 0.8], [0.35, 0.7, 0.14]]) { pon(s, h, S.fondo + s, xb + s / 2, y, zc + s / 2); if (y > 6) pon(xb - S.x + s, h, s, (xb + S.x + s) / 2, y, zb + s / 2); }
  pon(0.16, H - 1, 1.2, xb + 0.07, (H - 1) / 2, z0 + 0.6); const v = zb - S.fondo * 0.47; for (const y of [10.86, 6.26]) pon(0.28, 0.16, 1.95, xb + 0.12, y, v);
}

/* ---------- tras o muro: paso, campo de terra, patio co pavillón e bancada do campo de fútbol ---------- */
function colexioPatio(B, scene) {
  const F = LM.comp, S = COLEXIO_SUR, vila = _rng; _rng = mulberry32(1919); const W = P => P.map(p => F.pt(...p)), of = n => ({ polygonOffset: true, polygonOffsetFactor: n, polygonOffsetUnits: n });
  const M = { terra: new Batch(std({ map: TEX.gravel, color: 0xe2cda4, roughness: 1, ...of(-2) }), { cast: false }), liso: new Batch(std({ map: TEX.sidewalk, color: 0xcfc8b8, roughness: 0.92, ...of(-2.5) }), { cast: false }), raia: new Batch(std({ color: 0xe9e6dc, roughness: 0.9, side: THREE.DoubleSide, ...of(-4) }), { cast: false }) }, fora = [];
  compaChan(M.liso, W(S.paso), 0.075, 4, fora); compaChan(M.liso, W(S.patio), 0.075, 4, fora); chanCosta(F, S.campo, M.terra, 0.065, 6, 8);      // dunha peza: recortado, asomaban liñas de herba entre os anacos
  (G.ocosTarde = G.ocosTarde || []).push(W(S.paso), W(S.patio), W(S.campo), W([[30, 224], [77, 231], [75, 239], [29, 231]]), W([[24, 166], [121, 175], [121, 182], [24, 173]]));
  // beirarrúa de lousa ao pé do muro
  { const [a, b, c] = MURO_COLEXIO, e = (p, d) => [p[0] + 0.09 * d, p[1] - d]; compaChan(M.liso, W([e([29, 169.95], 0.1), e(b, 0.1), e(c, 0.1), e(c, 2.5), e(b, 2.5), e([29, 169.95], 2.5)]), 0.125, 3, []); }
  const pon = (bat, g, x, y, z, ry = 0, cor) => { const [a, b] = F.pt(x, z); xform(g, a, y + terrainH(a, b), b, F.rot + ry); bat.add(cor ? colorize(g, cor) : g); };
  // pavillón de cuberta curva
  { const [x, z, w, d] = S.pavillon, h0 = 5, fr = 3.6, n = 14, [ox, oz] = F.pt(x, z), pz = (g, cor) => { xform(g, ox, terrainH(ox, oz), oz, F.rot); relRigid(g, ox, oz); B.vcol.add(colorize(g, cor)); }, arco = (w2, h) => { const s = new THREE.Shape(); s.moveTo(-w2, 0); s.lineTo(w2, 0); s.lineTo(w2, h); for (let i = 1; i <= n; i++) { const t = i / n * 2 - 1; s.lineTo(-w2 * t, h + fr * (1 - t * t)); } s.lineTo(-w2, 0); return s; };
    { const g = new THREE.ExtrudeGeometry(arco(w / 2, h0), { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); pz(g, '#c9c3b4'); }
    for (let i = 0; i < n; i++) { const t = i / n * 2 - 1, q = (i + 1) / n * 2 - 1, k = w / 2 + 0.5, a = [k * t, h0 + 0.12 + fr * (1 - t * t)], b = [k * q, h0 + 0.12 + fr * (1 - q * q)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = new THREE.BoxGeometry(l + 0.03, 0.14, d + 1.2); xform(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, 0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])); pz(g, i % 2 ? '#8b9093' : '#92979a'); }
    for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) { const g = boxGeo(0.08, 1.3, 4); xform(g, s * (w / 2 + 0.03), 3.7, -d / 2 + 3.3 + i * 5.35); pz(g, '#4a5960'); const p = boxGeo(0.24, h0, 0.4); xform(p, s * (w / 2 + 0.06), h0 / 2, -d / 2 + 0.6 + i * 6.1); pz(p, '#a7a294'); } const c = boxGeo(9, 2.2, 0.08); xform(c, 0, 5.4, s * (d / 2 + 0.03)); pz(c, '#4a5960'); const o = boxGeo(2.6, 2.7, 0.1); xform(o, 4, 1.35, s * (d / 2 + 0.04)); pz(o, '#56707f'); const zc = boxGeo(w + 0.1, 0.9, 0.14); xform(zc, 0, 0.45, s * d / 2); pz(zc, '#8f8a7c'); }
    for (let i = -2; i <= 2; i++) { const q = i * w / 5, [u, v] = F.pt(x + q, z); addOBB(u, v, w / 10, d / 2, F.rot, 1.2 + h0 + fr * (1 - (q * 2 / w) ** 2), 'pabellon', terrainH(ox, oz) - 1); } }
  // campo de fútbol de terra: cal medio borrada, zonas pisadas e porterías con rede
  { const [cx, cz, L, A, t] = S.futbol, l = L / 2, a = A / 2, c = Math.cos(t), s = Math.sin(t), q = (u, v) => F.pt(cx + u * c - v * s, cz + u * s + v * c), T = (P, k) => rdLina(M.cal, P.map(p => q(...p)), 0.11, 0.1, '#f2ead6', k || [RR(3.5, 6), RR(0.2, 0.5)]), arco = (u, v, r, t0, t1, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const k = lerp(t0, t1, i / n); return [u + Math.cos(k) * r, v + Math.sin(k) * r]; });
    M.cal = new Batch(std({ color: 0xe6dcc4, roughness: 1, side: THREE.DoubleSide, ...of(-4) }), { cast: false }); M.pisada = new Batch(std({ map: TEX.gravel, color: 0xf0dfbd, roughness: 1, ...of(-3) }), { cast: false });
    T([[-l, -a], [l, -a]]); T([[l, -a], [l, a]]); T([[l, a], [-l, a]]); T([[-l, a], [-l, -a]]); T([[0, -a], [0, a]]); T(arco(0, 0, 6.5, 0, 6.2832, 32), [40, 0.3]); T(arco(0, 0, 0.16, 0, 6.2832, 8), [9, 0.1]);
    fillPoly(arco(0, 0, 3.2, 0, 6.2, 18).map(p => q(p[0] * 1.4, p[1])), M.pisada, { step: 8, yOff: 0.075, uv: 5 });
    for (const k of [-1, 1]) { T([[k * l, -12], [k * (l - 10.5), -12], [k * (l - 10.5), 12], [k * l, 12]]); T([[k * l, -6], [k * (l - 4), -6], [k * (l - 4), 6], [k * l, 6]]); T(arco(k * (l - 7.5), 0, 0.14, 0, 6.2832, 8), [9, 0.1]); for (const v of [-1, 1]) T(arco(k * l, v * a, 1, k > 0 ? Math.PI : 0, (k > 0 ? Math.PI : 0) + k * v * Math.PI / 2, 6), [9, 0.1]);
      fillPoly(arco(k * (l - 2.1), 0, 1, 0, 6.2, 16).map(([u, v]) => q(k * (l - 2.1) + (u - k * (l - 2.1)) * 2, v * 4.2)), M.pisada, { step: 8, yOff: 0.075, uv: 5 });
      const pz = (g, u, y, v) => { const p = q(0, 0); g.translate(u, y, v); xform(g, p[0], terrainH(...q(k * l, 0)), p[1], F.rot - t); B.white.add(g); }, W2 = 3.4, H2 = 2.3, tubo = (r, h) => new THREE.CylinderGeometry(r, r, h, 8), liña = (A0, B0, r) => { const d = B0.clone().sub(A0), g = new THREE.CylinderGeometry(r, r, d.length(), 3, 1, true); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()))); const m = A0.clone().add(B0).multiplyScalar(0.5); pz(g, m.x, m.y, m.z); }, V = (u, y, v) => new THREE.Vector3(k * (l + u), y, v);
      for (const v of [-W2, W2]) { pz(tubo(0.06, H2), k * l, H2 / 2, v); const [x, z] = q(k * l, v); addCircCol(x, z, 0.12, H2, 'poste'); liña(V(0, H2, v), V(0.8, H2, v), 0.03); liña(V(0.8, H2, v), V(1.5, 0, v), 0.03); } { const g = tubo(0.06, W2 * 2 + 0.12); g.rotateX(Math.PI / 2); pz(g, k * l, H2, 0); }
      // rede, con malla ancha para que non custe
      for (let i = 0; i <= 14; i++) { const v = -W2 + i * W2 / 7; liña(V(0.8, H2, v), V(1.5, 0.05, v), 0.008); liña(V(0, H2, v), V(0.8, H2, v), 0.008); } for (let i = 0; i <= 5; i++) { const f = i / 5; liña(V(lerp(0.8, 1.5, f), H2 * (1 - f) + 0.03, -W2), V(lerp(0.8, 1.5, f), H2 * (1 - f) + 0.03, W2), 0.008); for (const v of [-W2, W2]) liña(V(0, H2 * (1 - f) + 0.03, v), V(lerp(0.8, 1.5, f), H2 * (1 - f) + 0.03, v), 0.008); } } }
  // pista no patio, coas súas canastras
  { const cx = -15.4, cz = 258, a = 5.6, l = 10.5, q = (x, z) => F.pt(cx + x, cz + z), c = (x, z, r, t0, t1) => Array.from({ length: 13 }, (_, i) => { const t = lerp(t0, t1, i / 12); return q(x + Math.cos(t) * r, z + Math.sin(t) * r); }), T = (P) => rdLina(M.raia, P, 0.07, 0.1, '#e9e6dc'); T([q(-a, -l), q(a, -l), q(a, l), q(-a, l), q(-a, -l)]); T([q(-a, 0), q(a, 0)]); T(c(0, 0, 1.6, 0, 6.2832));
    for (const s of [-1, 1]) { T([q(-1.8, s * l), q(-1.8, s * (l - 4.6)), q(1.8, s * (l - 4.6)), q(1.8, s * l)]); const p = new THREE.CylinderGeometry(0.08, 0.1, 3.3, 8); pon(B.metalDark, p, cx, 1.65, cz + s * (l + 0.9)); pon(B.metalDark, boxGeo(0.1, 0.1, 1.2), cx, 3.15, cz + s * (l + 0.35)); pon(B.white, boxGeo(1.6, 1, 0.06), cx, 3.4, cz + s * (l - 0.25)); const r = new THREE.TorusGeometry(0.24, 0.02, 5, 14); r.rotateX(Math.PI / 2); pon(B.vcol, r, cx, 3.05, cz + s * (l - 0.55), 0, '#c4572b'); const [u, v] = q(0, s * (l + 0.9)); addCircCol(u, v, 0.14, 3.3, 'poste'); } }
  // bancada cuberta do campo: cuberta parda dunha auga, parede de bloque ao campo de terra e chanzos cara ao céspede
  { const [x, z, l, d, ry] = S.bancada, c = Math.cos(ry), s = Math.sin(ry), [ox, oz] = F.pt(x, z), p = (bat, g, u, y, v, cor, rx = 0) => { if (rx) g.rotateX(rx); g.translate(u, y, v); xform(g, ox, terrainH(ox, oz), oz, F.rot + ry); relRigid(g, ox, oz); bat.add(cor ? colorize(g, cor) : g); };
    p(B.vcol, boxGeo(l, 2.9, 0.22), 0, 1.45, -d / 2, '#c8bfa9'); for (const k of [-1, 1]) p(B.vcol, boxGeo(0.22, 2.9, d * 0.7), k * l / 2, 1.45, -d * 0.15, '#c8bfa9'); for (let i = 0; i < 3; i++) p(B.vcol, boxGeo(l - 0.4, 0.42 * (i + 1), 0.9), 0, 0.21 * (i + 1), 0.55 - i * 0.9, '#b3ab9a');
    for (let i = 0; i <= 7; i++) p(B.metalDark, new THREE.CylinderGeometry(0.06, 0.06, 3.3, 6), -l / 2 + 0.3 + i * (l - 0.6) / 7, 1.65, d / 2 - 0.4); { const g = boxGeo(l + 0.6, 0.14, d + 0.7); p(B.vcol, g, 0, 3.12, 0, '#8c5238', -0.07); } for (const [u, w] of [[-l / 2 - 2.6, 4], [l / 2 - 5, 0]]) if (w) { p(B.vcol, boxGeo(w, 2.5, 3.2), u, 1.25, 0, '#dcd8cc'); p(B.vcol, boxGeo(w + 0.3, 0.12, 3.5), u, 2.55, 0, '#a8a498'); }
    addOBB(ox, oz, l / 2, d / 2, F.rot + ry, 4.2, 'tellado', terrainH(ox, oz) - 1); const q = F.pt(x - c * (l / 2 + 2.6), z + s * (l / 2 + 2.6)); addOBB(...q, 2, 1.6, F.rot + ry, 3.6, 'tellado', terrainH(...q) - 1); }
  // dous mastros de focos tras o muro e o poste de madeira, co seu cable ata a esquina
  for (const [x, z] of [[40, 172.5], [91, 177.2]]) { pon(B.metalDark, new THREE.CylinderGeometry(0.1, 0.17, 12, 8), x, 6, z); for (const [y, n] of [[11.8, 3], [10.9, 2]]) for (let i = 0; i < n; i++) { const g = boxGeo(0.5, 0.42, 0.3); g.rotateX(0.5); pon(B.metalDark, g, x + (i - (n - 1) / 2) * 0.62, y, z + 0.2); } const [a, b] = F.pt(x, z); addCircCol(a, b, 0.2, 12, 'poste'); }
  const P = [[33.5, 171.2, 8.2], [74, 175, 8.2], [113.5, 178.8, 8.2]]; for (const [x, z, h] of P) { const g = new THREE.CylinderGeometry(0.09, 0.15, h, 7); pon(B.vcol, g, x, h / 2, z, 0, '#6a5a48'); pon(B.vcol, boxGeo(1, 0.09, 0.09), x, h - 0.5, z, 1.48, '#6a5a48'); const [a, b] = F.pt(x, z); addCircCol(a, b, 0.17, h, 'poste'); }
  const cable = (a, b) => { const n = 10; for (const o of [-0.4, 0.4]) { const q = i => { const t = i / n; return new THREE.Vector3(lerp(a[0], b[0], t), lerp(a[1], b[1], t) - 1.1 * 4 * t * (1 - t), lerp(a[2], b[2], t) + o * (1 - (b[3] || 0) * t)); }; for (let i = 0; i < n; i++) { const u = q(i), v = q(i + 1), d = v.clone().sub(u), g = new THREE.CylinderGeometry(0.014, 0.014, d.length(), 3, 1, true); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()))); pon(B.metalDark, g, (u.x + v.x) / 2, (u.y + v.y) / 2, (u.z + v.z) / 2); } } };
  cable([P[0][0], 7.7, P[0][1]], [P[1][0], 7.7, P[1][1]]); cable([P[1][0], 7.7, P[1][1]], [P[2][0], 7.7, P[2][1]]); cable([P[0][0], 7.7, P[0][1]], [20.1, 6.6, 168, 1]);
  // herba seca enriba do muro
  { let s0 = 0; const V = MURO_COLEXIO; for (let i = 1; i < V.length; i++) { const [a, b] = [V[i - 1], V[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), paso = Q === 'low' ? 0.8 : 0.36; for (let s = 1; s < l; s += paso) { const t = (s + RR(-0.2, 0.2)) / l, [u, v] = F.pt(lerp(a[0], b[0], t), lerp(a[1], b[1], t) + RR(-0.12, 0.12)), e = RR(0.2, 0.42); arbore('xunco', u, terrainH(u, v) + surAlto(s0 + s) + 0.08, v, e * 1.5, R() * 6, new THREE.Color(RR(0.3, 0.46), RR(0.27, 0.36), 0.12), e); } s0 += l; } }
  // hedra que colga no extremo do Paseo de Lugo
  { const [, a, b] = MURO_COLEXIO, l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let k = 0; k < (Q === 'low' ? 38 : 70); k++) { const f = Math.sqrt(R()), s = l - 16 + 15.6 * f, cae = R() < 0.55 ? RR(0.05, 0.3 + f * 0.6) : 0, o = cae ? 0.36 : RR(-0.4, 0.35), [x, z] = F.pt(a[0] + u[0] * s + u[1] * o, a[1] + u[1] * s - u[0] * o), e = RR(0.3, 0.5); arbore('mata', x, terrainH(x, z) + surAlto(s + 42.8) + (cae ? 0.12 - cae : RR(0.15, 0.3)), z, e, R() * 6, new THREE.Color(RR(0.1, 0.2), RR(0.28, 0.42), 0.05), e * 0.8); } }
  // a mata que asoma por riba do muro, xunto á esquina
  for (const [x, z, s] of [[31.5, 173.4, 1.25], [33, 174.6, 1.6], [30.2, 174.2, 1.1]]) { const [a, b] = F.pt(x, z); arbore('mata', a, terrainH(a, b) + 0.1, b, s, x, new THREE.Color(0.1, 0.19, 0.05), s * 2.3); }
  for (const k in M) M[k].build(scene); _rng = vila;
}
