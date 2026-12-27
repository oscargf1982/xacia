'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · pasarela de madeira do Malecón
   Segundo as fotos: dous arcos de madeira laminada que nacen
   baixo o taboleiro, en dados de formigón a carón da auga, e
   soben por riba del; pendurais, trabes entre arcos con catro
   focos, varanda de catro táboas e o taboleiro en lombo, que
   baixa en costa ata a beirarrúa nas dúas bandas.
   Coordenadas propias: z ao longo (+ cara ao Malecón), x a través.
   ========================================================== */
const PASARELA = {
  pe: 13.4, peY: -0.95, frecha: 7.35,        // arcos: onde pousan, a que altura e canto soben
  arcoX: 1.98, pend: [-9.8, -3.5, 3.5, 9.8], trabes: [-7.2, -3.5, 0, 3.5, 7.2], focos: [-5.3, -1.8, 1.8, 5.3],
};
PASARELA.R = (PASARELA.pe ** 2 + PASARELA.frecha ** 2) / (2 * PASARELA.frecha);
PASARELA.arco = z => PASARELA.peY + PASARELA.frecha - PASARELA.R + Math.sqrt(Math.max(0, PASARELA.R ** 2 - z * z));   // eixe do arco

/* madeira laminada escura: láminas ao longo, veta e auga escorrida */
function pasarelaMadeira() {
  const c = cnv(512, 128), x = c.getContext('2d'), az = mulberry32(2207), rr = (a, b) => a + (b - a) * az();
  x.fillStyle = '#cfc8c2'; x.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 8; i++) { x.fillStyle = `rgba(${az() < 0.5 ? '70,52,44' : '255,246,236'},${rr(0.05, 0.22)})`; x.fillRect(0, i * 16, 512, 16); x.fillStyle = 'rgba(30,20,16,.5)'; x.fillRect(0, i * 16, 512, 1.2); }
  for (let i = 0; i < 420; i++) { const w = rr(30, 170), a = az() * 512, b = az() * 128; x.fillStyle = `rgba(${az() < 0.6 ? '40,28,22' : '255,250,244'},${rr(0.04, 0.17)})`; for (const d of [0, -512]) x.fillRect(a + d, b, w, rr(0.6, 1.8)); }
  const t = toTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return std({ map: t, vertexColors: true, roughness: 0.78, envMapIntensity: 0.5 });
}
/* peza de sección rectangular que segue unha liña de puntos [z, y]; x é o seu centro a través */
function pasarelaViga(lote, P, x, w, h, cor, corAlto = cor) {
  const n = P.length, N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const pos = [], nor = [], uv = [], col = [], I = [], A = new THREE.Color(cor), T = new THREE.Color(corAlto); let s = 0; const S = P.map((p, i) => s += i ? Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0);
  const pt = (i, sx, sy) => [x + sx * w / 2, P[i][1] + N[i][1] * sy * h / 2, P[i][0] + N[i][0] * sy * h / 2];
  for (const [a, b, nx, ny, C, v] of [[[1, -1], [1, 1], 1, 0, A, h], [[-1, 1], [-1, -1], -1, 0, A, h], [[1, 1], [-1, 1], 0, 1, T, w], [[-1, -1], [1, -1], 0, -1, A, w]]) {
    const o = pos.length / 3;
    for (let i = 0; i < n; i++) for (const [q, vv] of [[a, 0], [b, v]]) { pos.push(...pt(i, ...q)); nor.push(nx, N[i][1] * ny, N[i][0] * ny); uv.push(S[i] / 2.6, vv / 0.9); col.push(C.r, C.g, C.b); }
    for (let i = 0; i < n - 1; i++) { const k = o + i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  for (const [i, d] of [[0, -1], [n - 1, 1]]) { const o = pos.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(...pt(i, a, b)); nor.push(0, -N[i][0] * d, N[i][1] * d); uv.push(a * w / 5, b * h / 1.8); col.push(A.r, A.g, A.b); } d > 0 ? I.push(o, o + 1, o + 2, o, o + 2, o + 3) : I.push(o, o + 2, o + 1, o, o + 3, o + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(I); lote.add(g);
}
const pasarelaLotes = B => Object.assign({}, B, { pasMad: new Batch(pasarelaMadeira()), pasLuz: new Batch(nightMat(std({ color: 0xf0e6d0, emissive: 0xffcf8a, emissiveIntensity: 0, roughness: 0.5 }), 0.05, 1.6)) });

function buildPasarela(B, b) {
  const { arco, pe, peY, arcoX, pend, trabes, focos } = PASARELA, M = B.pasMad, W = b.hw * 2, fin = b.half - 0.4, dk = z => bridgeDeck(b, 0, z);
  const ESC = '#57443a', ARC = '#614c43', ALT = '#86655a', VAR = '#66503f', TAB = ['#8a7d70', '#93877a', '#81756a', '#8d8073'];
  const curva = (z0, z1, n, f) => Array.from({ length: n + 1 }, (_, i) => { const z = lerp(z0, z1, i / n); return [z, f(z)]; });
  const cx = (sx, sy, sz, x, y, z, cor, rx = 0) => M.add(colorize(xform(boxGeo(sx, sy, sz, [2.6, 0.9]), x, y, z, 0, rx), cor));
  // taboleiro: táboas a través, cunha regaña entre elas, sobre dúas vigas curvas de canto alto
  const nT = Math.round(fin * 2 / 0.3); for (let i = 0; i < nT; i++) { const z = -fin + (i + 0.5) * fin * 2 / nT, i1 = (dk(z + 0.1) - dk(z - 0.1)) / 0.2; cx(W - 0.1, 0.07, fin * 2 / nT - 0.018, 0, dk(z) - 0.035, z, TAB[(i * 7 + (i >> 2)) % 4], -Math.atan(i1)); }
  for (const s of [-1, 1]) pasarelaViga(M, curva(-fin, fin, 36, z => dk(z) - 0.36), s * (W / 2 - 0.1), 0.2, 0.66, ESC);
  pasarelaViga(M, curva(-fin, fin, 24, z => dk(z) - 0.3), 0, 0.16, 0.44, ESC);
  for (let i = 0; i <= 10; i++) { const z = lerp(-fin + 0.5, fin - 0.5, i / 10); cx(W - 0.35, 0.3, 0.14, 0, dk(z) - 0.3, z, ESC); }
  // varanda: postes e catro táboas por banda, por dentro dos arcos
  const xV = W / 2 - 0.09, nP = 16;
  for (const s of [-1, 1]) {
    for (let i = 0; i <= nP; i++) { const z = lerp(-fin + 0.12, fin - 0.12, i / nP), g = i === 0 || i === nP; cx(g ? 0.2 : 0.1, g ? 1.24 : 1.12, g ? 0.2 : 0.13, s * xV, dk(z) + (g ? 0.5 : 0.46), z, g ? ESC : VAR); }
    for (const [y, h] of [[0.3, 0.09], [0.55, 0.09], [0.8, 0.09], [1.03, 0.12]]) pasarelaViga(M, curva(-fin + 0.1, fin - 0.1, 30, z => dk(z) + y), s * (xV - 0.07), 0.06, h, VAR, y > 1 ? '#76604f' : VAR);
    // cada tramo do pasamáns ten a súa altura: brincando pásase por riba
    for (let i = 0; i < 9; i++) { const z0 = lerp(-b.half, b.half, i / 9), z1 = lerp(-b.half, b.half, (i + 1) / 9); addBoxCol(s * b.hw - 0.2, z0, s * b.hw + 0.2, z1, 5 + Math.max(dk(clamp(z0, -fin, fin)), dk(clamp(z1, -fin, fin)), z0 * z1 < 0 ? dk(0) : 0) + 1.1, 'rail', -5); }
    // arco, co lombo máis claro de tanto sol; o dado de formigón e o tornapuntas que aguanta o taboleiro
    pasarelaViga(M, Array.from({ length: 41 }, (_, i) => { const a = Math.asin(pe / PASARELA.R) * (i / 20 - 1), y0 = PASARELA.peY + PASARELA.frecha - PASARELA.R; return [Math.sin(a) * PASARELA.R, y0 + Math.cos(a) * PASARELA.R]; }), s * arcoX, 0.34, 0.74, ARC, ALT);
    for (const z of pend) { const y0 = dk(z) - 0.62, y1 = arco(z) - 0.3; cx(0.14, y1 - y0, 0.2, s * (arcoX - 0.12), (y0 + y1) / 2, z, ESC); }
    for (const e of [-1, 1]) pasarelaViga(M, [[e * (pe - 0.1), peY], [e * 10.4, dk(10.4) - 0.66]].sort((p, q) => p[0] - q[0]), s * (arcoX - 0.42), 0.26, 0.3, ESC);
  }
  // trabes planas entre os dous arcos, e os focos brancos en prato que penduran delas
  for (const z of trabes) { const t = -Math.asin(clamp(-z / PASARELA.R, -1, 1)); cx(arcoX * 2 - 0.3, 0.12, 0.62, 0, arco(z) - 0.12, z, ESC, t); }
  { const y = z => arco(z) - 0.62; for (const z of focos) { const c = new THREE.CylinderGeometry(0.07, 0.3, 0.17, 14, 1); B.vcol.add(colorize(xform(c, 0, y(z), z), '#d6d8d6')); B.pasLuz.add(xform(new THREE.SphereGeometry(0.12, 10, 7), 0, y(z) - 0.08, z)); cx(0.05, 0.36, 0.05, 0, y(z) + 0.24, z, ESC); }
    pasarelaViga(M, curva(-7.2, 7.2, 20, z => arco(z) - 0.22), 0, 0.1, 0.12, ESC); for (const z of [-3.5, 3.5]) pushLamp({ x: 0, y: y(z) - 0.1, z }); }
  // as trabes contan coma un teito, para que a cámara vaia por debaixo e non quede unha diante
  for (let i = 0; i < 8; i++) { const z0 = -8 + i * 2, z1 = z0 + 2, y = Math.min(arco(z0), arco(z1)); addTeito([[-arcoX, z0], [arcoX, z0], [arcoX, z1], [-arcoX, z1]], y - 0.45, y + 0.35); }
  // dados de formigón e estribos nas dúas beiras
  for (const e of [-1, 1]) {
    B.concrete.add(xform(boxGeo(W + 1.7, 1.9, 1.5, [3, 3]), 0, peY - 0.4, e * (pe + 0.1))); addBoxCol(-W / 2 - 0.85, e * (pe + 0.1) - 0.75, W / 2 + 0.85, e * (pe + 0.1) + 0.75, 5 + peY + 0.55, 'estribo', -5);
    B.stone.add(xform(boxGeo(W + 0.5, 1.1, 1.9, [3, 3]), 0, -0.52, e * (fin - 0.7)));
  }
}

/* o arredor na banda do Malecón: paseo enlousado con murete e bancos de granito, a fonte de beber, a varanda da rúa e os chopos */
function buildPasarelaPaseo(B, scene, b) {
  const pt = (l, q) => [b.x + b.ux * l - b.uz * q, b.z + b.uz * l + b.ux * q], ry = b.rot, fin = b.half - 0.5;
  const lousa = (l0, l1, q0, q1) => { const g = new THREE.PlaneGeometry(q1 - q0, l1 - l0, Math.ceil(q1 - q0), Math.ceil(l1 - l0)); g.rotateX(-Math.PI / 2); g.rotateY(ry); const [x, z] = pt((l0 + l1) / 2, (q0 + q1) / 2); g.translate(x, 0.07, z); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 4, p.getZ(i) / 4); B.paving.add(g); };
  const caixa = (lote, sl, h, sq, l, y, q, cor) => { const [x, z] = pt(l, q), g = xform(boxGeo(sq, h, sl, [2.6, 0.9]), x, y, z, ry); lote.add(cor ? colorize(g, cor) : g); };
  const cil = (r0, r1, h, l, q, y, n = 10) => { const [x, z] = pt(l, q), g = new THREE.CylinderGeometry(r0, r1, h, n); g.translate(x, y, z); B.vcol.add(colorize(g, '#5b625f')); };
  // explanada entre o murete e o paseo, cara á Ponte Vella
  lousa(fin, 20.4, -2.3, 13.6); lousa(20.4, 24.2, -14.6, 13.6);
  { const q0 = 2.15, q1 = 13.6; caixa(B.stone, 0.42, 0.62, q1 - q0, fin - 0.1, 0.18, (q0 + q1) / 2); const [x, z] = pt(fin - 0.1, (q0 + q1) / 2); addOBB(x, z, (q1 - q0) / 2, 0.21, ry, 5.5, 'peitoril'); }
  for (const q of [4.4, 11.2]) { caixa(B.concrete, 0.6, 0.18, 2.3, fin + 0.7, 0.5, q); for (const d of [-0.75, 0.75]) caixa(B.concrete, 0.46, 0.4, 0.42, fin + 0.7, 0.22, q + d); const [x, z] = pt(fin + 0.7, q); addOBB(x, z, 1.15, 0.3, ry, 5.6, 'banco'); G.seats.push({ x: x + b.ux * 0.05, z: z + b.uz * 0.05, yaw: Math.atan2(b.ux, b.uz), y: 0, sit: true }); }
  // fonte de ferro fundido, coa súa pía de pedra
  { const l = fin + 0.9, q = 7.7; caixa(B.stone, 0.9, 0.26, 0.9, l, 0.13, q); cil(0.15, 0.19, 0.16, l, q, 0.33); cil(0.115, 0.14, 0.72, l, q, 0.76); cil(0.16, 0.16, 0.07, l, q, 1.13); cil(0.14, 0.14, 0.2, l, q, 1.26); cil(0.03, 0.16, 0.14, l, q, 1.43); cil(0.035, 0.035, 0.08, l, q, 1.52, 6); cil(0.03, 0.03, 0.16, l + 0.17, q, 1.0, 6); const [x, z] = pt(l, q); addCircCol(x, z, 0.42, 5.9, 'fonte'); }
  // varanda de madeira a carón da calzada, cun murete baixo: deixa o paso libre diante da pasarela
  { const M = B.pasMad, L = 24.75, q0 = -14.4, q1 = -2.4, n = 6;
    for (let i = 0; i <= n; i++) caixa(M, 0.14, 1.0, 0.16, L, 0.64, lerp(q0, q1, i / n), '#4a3830');
    for (const [y, h] of [[0.42, 0.12], [0.72, 0.12], [1.12, 0.1]]) caixa(M, y > 1 ? 0.18 : 0.07, h, q1 - q0 + 0.16, L, y, (q0 + q1) / 2, '#5a463b');
    caixa(B.concrete, 0.3, 0.26, q1 - q0 + 0.3, L, 0.2, (q0 + q1) / 2); const [x, z] = pt(L, (q0 + q1) / 2); addOBB(x, z, (q1 - q0) / 2, 0.14, ry, 6.15, 'varanda'); }
  // chopos da beira
  for (const [l, q, e] of [[15.6, 6.2, 1.15], [15.4, -7.4, 1.25], [15.8, 12.8, 1.05], [-15.8, 8.6, 1.1], [-15.6, -9, 1.2]]) { const [x, z] = pt(l, q), y = terrainH(x, z), k = new THREE.Color().setHSL(0.2, 0.46, 0.36).convertSRGBToLinear(); arbore('ameneiro', x, y, z, e, q, k, e * 1.05); addCircCol(x, z, 0.25, 9, 'arbore', y - 1); }
}
