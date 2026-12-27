'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · estatua de Manuel María na prazoleta de Correos
   Escultura pública de bronce, modelada a partir de fotos: o poeta sentado a unha
   mesa redonda cuberta cun pano, co libro aberto entre as mans e un tallo baleiro diante.
   Marco propio: orixe no centro da mesa, a figura en +z mirando cara a -z. Metros.
   ========================================================== */
const _estG = (d, s) => Math.exp(-(d * d) / (2 * s * s));
const _estS = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/* bronce vello: escuro nos altos, verdello onde escorre a auga. v: 0 escuro … 1 verde */
function _estPatina(g, verde) {
  g.computeVertexNormals(); if (g.userData.costura) _estCostura(g, g.userData.costura);
  const a = new THREE.Color('#605e53'), b = new THREE.Color('#829c91'), c = new THREE.Color('#9a917c'), w = g.userData.fila, p = g.attributes.position, n = g.attributes.normal, C = new Float32Array(p.count * 3), k = new THREE.Color();
  // altos gastados e claros, ocos escuros: así lese o relevo tamén á sombra
  const E = new Float32Array(p.count), D = p.count; let me = 0;
  if (w) { for (let i = 0; i < D; i++) { const f = i % w; let tx = 0, ty = 0, tz = 0, m = 0; for (const s of [1, 2]) for (const j of [i - (f >= s ? s : s - w + 1), i + (f + s < w ? s : s - w + 1), i - s * w, i + s * w]) if (j >= 0 && j < D) { tx += p.getX(j); ty += p.getY(j); tz += p.getZ(j); m++; } E[i] = (p.getX(i) - tx / m) * n.getX(i) + (p.getY(i) - ty / m) * n.getY(i) + (p.getZ(i) - tz / m) * n.getZ(i); me += E[i] / D; } }
  for (let i = 0; i < D; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), e = w ? clamp((E[i] - me) / g.userData.fondo, -1, 1) : 0, r = 0.5 + 0.25 * Math.sin(x * 61 + z * 23 + Math.sin(y * 7)) + 0.25 * Math.sin(z * 67 - x * 29 + y * 3);
    // regos: a auga deixou bandas claras e escuras pano abaixo
    let claro = g.userData.claro || 1; if (g.userData.regos) { const A = Math.atan2(z, x), q = Math.sin(A * 37 + Math.sin(y * 6) * 0.9) * 0.5 + Math.sin(A * 53 + 2 + Math.sin(y * 9 + A) * 0.8) * 0.5; claro *= 0.86 + 0.42 * q * (0.55 + 0.45 * Math.sin(y * 8 + A * 5)); }
    k.copy(a).lerp(b, clamp(verde * (0.35 + r) - n.getY(i) * 0.12, 0, 1)).lerp(c, clamp(n.getY(i), 0, 1) * 0.28 * (0.5 + r)).multiplyScalar(claro * (e > 0 ? 1 + e * 0.55 : 1 + e * 0.72)); C[i * 3] = k.r; C[i * 3 + 1] = k.g; C[i * 3 + 2] = k.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g;
}
/* iguala as normais das dúas beiras dunha malla que pecha en redondo (w = vértices por fila) */
function _estCostura(g, w) { const n = g.attributes.normal; for (let i = 0; i + w - 1 < n.count; i += w) { const j = i + w - 1, x = n.getX(i) + n.getX(j), y = n.getY(i) + n.getY(j), z = n.getZ(i) + n.getZ(j), l = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / l, y / l, z / l); n.setXYZ(j, x / l, y / l, z / l); } }
/* superficie de aneis: f(u 0…1 ao redor, v 0…1 de abaixo arriba) → [x, y, z] */
function _estMalla(nu, nv, f, redondo = true, fino = false) {
  if (!fino && Q === 'low') { nu = Math.max(6, Math.round(nu * 0.72)); nv = Math.max(2, Math.round(nv * 0.72)); }   // en calidade baixa, menos malla (a cara queda igual)
  const P = [], U = [], I = [], w = nu + 1;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { P.push(...f(redondo && i === nu ? 0 : i / nu, j / nv)); U.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.userData.fila = w; g.userData.fondo = 0.006; if (redondo) g.userData.costura = w; return g;
}
/* tubo por puntos [x, y, z, raio], con engurras da tea */
function _estTubo(pts, nu, nv, eng = 0, sem = 0) {
  const V = pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), K = new THREE.CatmullRomCurve3(V, false, 'centripetal'), q = new THREE.Vector3(), t = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), up = new THREE.Vector3(0.05, 1, 0.12).normalize();
  return _estMalla(nu, nv, (u, v) => {
    K.getPoint(v, q); K.getTangent(v, t); a.crossVectors(Math.abs(t.y) > 0.92 ? new THREE.Vector3(1, 0, 0) : up, t).normalize(); b.crossVectors(t, a);
    const s = v * (pts.length - 1), i = Math.min(pts.length - 2, s | 0), A = u * Math.PI * 2, r = lerp(pts[i][3], pts[i + 1][3], _estS(0, 1, s - i)) * (1 + eng * Math.sin(v * 34 + sem + Math.sin(A + sem) * 1.7) * (0.5 + 0.5 * Math.cos(A - 2)));
    return [q.x + (a.x * Math.cos(A) + b.x * Math.sin(A)) * r, q.y + (a.y * Math.cos(A) + b.y * Math.sin(A)) * r, q.z + (a.z * Math.cos(A) + b.z * Math.sin(A)) * r];
  });
}
/* cabeza: fronte ampla, pelo curto cara atrás, cellas, bigote e barba curta. Fronte en +z */
function _estCabeza() {
  const g2 = (x, y, x0, y0, sx, sy) => _estG(x - x0, sx) * _estG(y - y0, sy);
  const g = _estMalla(56, 44, (u, v) => {
    // máis malla na cara ca na caluga
    let A = u * Math.PI * 2 - Math.PI; A -= 0.55 * Math.sin(A); const h = (v - 0.5) * Math.PI, ch = Math.cos(h), sx = Math.sin(A) * ch, sy = Math.sin(h), sz = Math.cos(A) * ch;
    const y = sy * 0.128, baixo = _estS(0, -0.12, y), fr = _estS(0.05, 0.45, sz);
    let x = sx * 0.081 * (1 - 0.06 * baixo) * (1 + 0.03 * _estS(0.02, 0.08, y)), z = sz * (sz > 0 ? 0.092 - 0.004 * baixo : 0.108 - 0.035 * baixo);
    const X = Math.abs(x); let d = 0, n = 0;
    d += 0.0075 * g2(X, y, 0.03, 0.019 - X * 0.08, 0.02, 0.0065);                                   // cellas
    d -= 0.013 * g2(X, y, 0.031, 0.001, 0.0135, 0.009); d += 0.009 * g2(X, y, 0.031, 0, 0.0085, 0.0048);      // cuncas e pálpebras
    d -= 0.004 * g2(X, y, 0.031, -0.014, 0.015, 0.004);                                                // bolsas
    d += lerp(0.009, 0.027, _estS(0.014, -0.036, y)) * _estG(x, lerp(0.0075, 0.0115, _estS(0, -0.036, y))) * _estS(0.026, 0.008, y) * _estS(-0.051, -0.042, y);   // nariz
    d += 0.009 * g2(X, y, 0.0135, -0.039, 0.0055, 0.0055);
    d += 0.006 * g2(X, y, 0.046, -0.02, 0.014, 0.013); d -= 0.0025 * g2(X, y, 0.046, -0.044, 0.012, 0.012);     // pómulos e meixelas
    d -= 0.0014 * (Math.sin(y * 420) > 0.6 ? 1 : 0) * _estS(0.036, 0.045, y) * _estS(0.084, 0.07, y) * _estS(0.05, 0.03, X);
    const yb = -0.0605 - X * X * 8.5; d += (0.0125 + 0.0012 * Math.sin(x * 900)) * _estG(y - yb, 0.0068) * _estS(0.047, 0.034, X);   // bigote
    d -= 0.004 * g2(X, y, 0, -0.076, 0.014, 0.0028); d += 0.005 * g2(X, y, 0, -0.0805, 0.013, 0.0035);
    // barba curta: queixo e queixada ata a orella
    const bar = Math.max(_estS(-0.079, -0.093, y) * fr, _estS(-0.026, -0.064, y) * _estS(0.034, 0.062, X) * _estS(-0.12, 0.12, sz)); n += bar * (0.0125 + 0.0024 * Math.sin(x * 620 + y * 260) * Math.cos(y * 430)); d += 0.007 * g2(X, y, 0, -0.106, 0.022, 0.014);
    // pelo: entradas altas, máis baixo nas sens e na caluga
    const lin = sz > 0 ? lerp(0.012, 0.091, _estS(0.1, 0.62, sz)) + 0.012 * _estG(X - 0.045, 0.014) - 0.01 * _estG(x, 0.02) : lerp(0.012, -0.075, _estS(0, -0.5, sz)), pel = _estS(lin - 0.003, lin + 0.006, y);
    n += pel * (0.0065 + 0.0017 * Math.sin(Math.atan2(sx, sy + 0.4) * 46 + sz * 4));
    x += sx * n; z += sz * n + d * fr; return [x, y + sy * n, z];
  }, true, true);
  g.userData.fondo = 0.0028; g.userData.claro = 1.3; const L = [g];
  for (const s of [-1, 1]) { const o = _estMalla(12, 8, (u, v) => { const A = u * Math.PI * 2, h = (v - 0.5) * Math.PI, c = Math.cos(h), r = 1 - 0.0; return [s * (0.008 * Math.sin(A) * c * r + 0.004 * _estS(0.3, 1, Math.hypot(Math.cos(A) * c, Math.sin(h)))), 0.031 * Math.sin(h), 0.0185 * Math.cos(A) * c * (1 + 0.25 * Math.sin(h))]; }); if (s < 0) { const I = o.index.array; for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } } o.rotateY(s * -0.35); o.translate(s * 0.083, -0.009, -0.012); L.push(o); }
  return L;
}
/* man pousada sobre o libro: dorso, catro dedos algo separados e polgar. s: lado */
function _estMan(s) {
  const L = [_estTubo([[0, 0, 0.055, 0.024], [0, 0.004, 0.02, 0.031], [0, 0.002, -0.025, 0.034], [0, -0.004, -0.05, 0.022]], 10, 6)]; L[0].scale(1.12, 0.62, 1);
  for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.0185, l = [0.058, 0.068, 0.064, 0.048][i], a = (i - 1.5) * 0.13; L.push(_estTubo([[x, 0.003, -0.036, 0.0102], [x + Math.sin(a) * l * 0.5, 0.006, -0.036 - l * 0.55, 0.0096], [x + Math.sin(a) * l, -0.008, -0.036 - l, 0.0078], [x + Math.sin(a) * l * 1.05, -0.011, -0.04 - l, 0.001]], 7, 6)); }
  L.push(_estTubo([[-s * 0.024, -0.003, 0.012, 0.0125], [-s * 0.047, -0.003, -0.018, 0.0115], [-s * 0.053, -0.008, -0.047, 0.0088], [-s * 0.053, -0.01, -0.052, 0.001]], 7, 6)); return L;
}
function estatuaManuelMaria(L, F, X, Z) {
  const y0 = 0.16, pon = (g, verde = 0.3) => { _estPatina(g, verde).translate(X, y0, Z); L.vcol.add(g); }, vara = (a, b, r) => pon(_estTubo([[...a, r], [...a.map((v, i) => (v + b[i]) / 2), r], [...b, r]], 6, 2), 0.35);
  // mesa e pano, con pregas fondas que abren ao chegar ao chan
  const prega = (A, t) => Math.pow(t, 0.75) * (0.05 * (1.25 - 2.1 * Math.pow(Math.abs(Math.sin(A * 6 + Math.sin(A * 3) * 0.8)), 0.8)) + 0.028 * Math.sin(A * 7 + 2) + 0.02 * Math.sin(A * 19 + 1 + t * 2));
  { const g = _estMalla(110, 10, (u, v) => { const A = -u * Math.PI * 2, t = 1 - v, r = 0.37 + 0.01 * _estS(0, 0.06, t) + 0.085 * t * t + prega(A, t) * 0.85; return [Math.cos(A) * r, 0.752 * v + 0.022 * t * (1 + Math.sin(A * 5 + 1)) * _estS(0.8, 1, t), Math.sin(A) * r]; }); g.userData.regos = true; pon(g, 0.62); }
  { const g = _estMalla(44, 4, (u, v) => { const A = -u * Math.PI * 2, r = 0.376 * (1 - v); return [Math.cos(A) * r, 0.752 + 0.008 * _estS(0, 0.25, v) + 0.0018 * Math.sin(r * 40 + A * 3), Math.sin(A) * r]; }); pon(g, 0.25); }
  // tallos: o seu e o baleiro, de chapa con patas finas
  const tallo = (cx, cz, ry, h) => { const c = Math.cos(ry), s = Math.sin(ry), P = (x, y, z) => [cx + x * c + z * s, y, cz - x * s + z * c]; for (const [w, a, b, k] of [[0.42, h - 0.055, h, 0.12], [0.33, h, h + 0.003, 0.75]]) { const g = boxGeo(w, b - a, w, 0, 0, 0); g.rotateY(ry); g.translate(cx, (a + b) / 2, cz); g.userData.claro = k > 0.5 ? 0.62 : 0.8; { const q = g.index ? g.toNonIndexed() : g; q.userData.claro = g.userData.claro; pon(q, k); }; }
    for (const a of [-1, 1]) for (const d of [-1, 1]) vara(P(a * 0.2, 0, d * 0.2), P(a * 0.17, h - 0.05, d * 0.17), 0.011); for (const a of [-1, 1]) { vara(P(a * 0.185, h * 0.5, -0.185), P(a * 0.185, h * 0.5, 0.185), 0.006); vara(P(-0.185, h * 0.5, a * 0.185), P(0.185, h * 0.5, a * 0.185), 0.006); } };
  tallo(0, 0.93, 0, 0.46); tallo(-0.42, -1.12, 0.35, 0.47);
  // pernas baixo a mesa e saia da chaqueta sobre o tallo
  for (const s of [-1, 1]) { pon(_estTubo([[s * 0.1, 0.54, 0.98, 0.1], [s * 0.115, 0.545, 0.72, 0.085], [s * 0.12, 0.51, 0.52, 0.074], [s * 0.125, 0.3, 0.5, 0.062], [s * 0.13, 0.07, 0.53, 0.06]], 14, 14, 0.05, s), 0.5); pon(_estTubo([[s * 0.13, 0.05, 0.57, 0.04], [s * 0.13, 0.045, 0.48, 0.05], [s * 0.135, 0.035, 0.36, 0.042], [s * 0.135, 0.03, 0.3, 0.005]], 10, 6), 0.3); }
  // tronco: de costas a peito, con lapelas, camisa e botóns
  const an = [[0.43, 0.235, 0.17, 0.96], [0.5, 0.235, 0.172, 0.95], [0.64, 0.2, 0.142, 0.93], [0.8, 0.207, 0.135, 0.905], [0.95, 0.225, 0.134, 0.885], [1.05, 0.222, 0.122, 0.878], [1.105, 0.182, 0.098, 0.876], [1.14, 0.115, 0.078, 0.872], [1.165, 0.07, 0.066, 0.866]];
  pon(_estMalla(72, 40, (u, v) => {
    const t = v * (an.length - 1), i = Math.min(an.length - 2, t | 0), f = t - i, m = k => lerp(an[i][k], an[i + 1][k], f), A0 = u * Math.PI * 2, A = A0 - 0.62 * Math.sin(A0 + Math.PI / 2), c = Math.cos(A), s = Math.sin(A), y = m(0); let rx = m(1), rz = m(2), x = -c * Math.pow(Math.abs(c), -0.12) * rx, z = m(3) + (Math.abs(s) < 1e-6 ? 0 : s * Math.pow(Math.abs(s), -0.1) * rz), D = 0;
    if (s < 0) { const X = Math.abs(x), ab = 0.014 + 0.068 * _estS(0.78, 1.13, y), diante = _estS(0, -0.5, s); if (y > 0.76) { D += -0.02 * _estS(ab, ab - 0.012, X); } else D += 0.006 * _estS(-0.004, 0.006, x); D *= diante; }
    D += 0.0045 * Math.sin(y * 52 + x * 26 * Math.sign(x)) * _estS(0.05, 0.16, Math.abs(x)) * _estS(1.08, 0.95, y);
    const l = Math.hypot(c, s) || 1; return [x + -c / l * D, y, z + s / l * D];
  }), 0.3);
  // lapelas: dúas tiras superpostas ao peito, con peteiro
  const peito = (x, y) => { let i = 0; while (i < an.length - 2 && y > an[i + 1][0]) i++; const f = (y - an[i][0]) / (an[i + 1][0] - an[i][0]), m = k => lerp(an[i][k], an[i + 1][k], f), c = Math.min(1, Math.pow(Math.abs(x) / m(1), 1 / 0.88)); return m(3) - Math.pow(1 - c * c, 0.45) * m(2); };
  for (const s of [-1, 1]) pon(_estMalla(8, 22, (u, v) => { const q = s < 0 ? 1 - u : u, y = 0.75 + v * 0.365, b = 0.068 * _estS(0.78, 1.13, y), l = 0.012 + 0.052 * _estS(0, 0.62, v) - 0.02 * _estS(0.66, 0.7, v) + 0.012 * _estS(0.72, 0.9, v), x = s * (b + l * q); return [-x, y, peito(x, y) - 0.004 - 0.011 * Math.sin(Math.min(1, q * 1.2) * Math.PI) - 0.003]; }, false), 0.2);
  for (const y of [0.72, 0.62]) { const g = new THREE.SphereGeometry(0.009, 8, 6); g.translate(0.012, y, 0.775); pon(g, 0.1); }
  // colo da camisa e pescozo
  pon(_estTubo([[0, 1.1, 0.872, 0.064], [0, 1.17, 0.858, 0.058], [0, 1.25, 0.85, 0.06]], 16, 5), 0.25);
  for (const s of [-1, 1]) pon(_estTubo([[s * 0.012, 1.09, 0.782, 0.005], [s * 0.04, 1.135, 0.79, 0.015], [s * 0.064, 1.172, 0.85, 0.014], [s * 0.04, 1.176, 0.915, 0.012]], 8, 8), 0.2);
  // cabeza un pouco baixa, cara ao libro
  for (const g of _estCabeza()) { g.rotateX(0.13); g.scale(1.04, 1.04, 1.04); g.rotateY(Math.PI); g.translate(0, 1.318, 0.845); pon(g, 0.16); }
  // brazos cos cóbados abertos e mans no libro
  for (const s of [-1, 1]) {
    pon(_estTubo([[s * 0.15, 1.055, 0.885, 0.06], [s * 0.212, 1.03, 0.88, 0.076], [s * 0.26, 0.93, 0.83, 0.064], [s * 0.292, 0.835, 0.7, 0.06], [s * 0.272, 0.812, 0.55, 0.06], [s * 0.2, 0.81, 0.43, 0.05], [s * 0.178, 0.81, 0.4, 0.047], [s * 0.175, 0.81, 0.397, 0.02]], 16, 26, 0.055, s * 2 + 1), 0.32);
    pon(_estTubo([[s * 0.19, 0.81, 0.415, 0.036], [s * 0.172, 0.81, 0.385, 0.038], [s * 0.168, 0.81, 0.378, 0.02]], 12, 4), 0.2);
    for (const g of _estMan(s)) { g.rotateY(s * 0.45); g.rotateX(-0.06); g.translate(s * 0.15, 0.812, 0.325); pon(g, 0.14); }
  }
  // libro aberto: dúas follas algo curvas
  pon(_estMalla(20, 6, (u, v) => { const x = (u - 0.5) * 0.36, a = Math.abs(x) / 0.18; return [x, 0.778 + 0.02 * Math.sin(Math.min(1, a * 1.15 + 0.12) * 2.6) + 0.006 * (1 - v), 0.33 - v * 0.235]; }, false), 0.2);
  { const g = boxGeo(0.37, 0.022, 0.245); g.translate(0, 0.768, 0.212); pon(g, 0.1); }
  addCircCol0(...F.pt(X, Z), 0.48, 1, 'estatua'); addCircCol0(...F.pt(X, Z + 0.93), 0.35, 1.7, 'estatua'); addCircCol0(...F.pt(X - 0.42, Z - 1.12), 0.28, 0.63, 'estatua');
}
/* pedra baixa de granito coa placa do nome */
function estatuaPlaca(L, F, g, x, z, ry) {
  const T = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0.16, z), s = new THREE.Shape([[-0.17, 0], [0.17, 0], [0.17, 0.3], [-0.17, 0.5]].map(p => new THREE.Vector2(...p))), b = new THREE.ExtrudeGeometry(s, { depth: 0.86, bevelEnabled: false }); b.translate(0, 0, -0.43); b.rotateY(-Math.PI / 2); b.applyMatrix4(T); L.pedra.add(colorize(b, '#cfccc4'));
  const c = cnv(768, 256), q = c.getContext('2d'); q.fillStyle = '#4b4a3e'; q.fillRect(0, 0, 768, 256); for (let i = 0; i < 900; i++) { q.fillStyle = i % 2 ? 'rgba(130,160,140,.06)' : 'rgba(20,18,12,.08)'; q.fillRect(R() * 768, R() * 256, 4 + R() * 40, 1 + R() * 3); }
  q.strokeStyle = '#c9b98a'; q.lineWidth = 6; q.strokeRect(16, 16, 736, 224); q.fillStyle = '#ecdfb4'; q.font = '600 104px Georgia, "Times New Roman", serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('Manuel María', 384, 134, 690);
  const t = toTex(c); t.nitida = true; t.anisotropy = 4; const p = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.26), std({ map: t, roughness: 0.55 })), a = Math.atan2(0.2, 0.34); p.geometry.rotateX(-(Math.PI / 2 - a)); p.geometry.translate(0, 0.406, 0.003); p.geometry.applyMatrix4(T); g.add(p);
  addCircCol0(...F.pt(x, z), 0.4, 0.5, 'placa');
}
