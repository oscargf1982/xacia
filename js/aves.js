'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · aves do río: garzas e martiños peixeiros
   Cada ave vive no seu sitio do Cabe dende que comeza a partida: non aparecen
   nin desaparecen diante da Xacia. Se se achega moito, marchan voando río
   arriba ou río abaixo ata outro sitio, e pódense seguir coa vista.
   As posturas (de pé, voando, picando) van gardadas en cada vértice e
   mestúranse na tarxeta gráfica: unha soa chamada de debuxo por especie.
   ========================================================== */
const AVES = { on: false, VE: 300 };
const _aCor = new THREE.Color();
/* punto do contorno en t (0-1), con curva suave entre medidas: [y, z, medio ancho, medio alto] */
function avAnel(P, t) {
  const n = P.length - 1, k = clamp(Math.floor(t * n), 0, n - 1), f = t * n - k, at = (i, c) => { const q = P[clamp(i, 0, n)]; return q[c] ?? q[2]; };
  return [0, 1, 2, 3].map(c => { const a = at(k - 1, c), b = at(k, c), d = at(k + 1, c), e = at(k + 2, c), v = b + 0.5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a))); return c < 2 ? v : Math.max(v, Math.min(b, d) * 0.9); });
}
/* tubo no plano YZ: P = [[y, z, medio ancho, medio alto]...], cor(t, a) con a = 0 no lombo e π na barriga; x: desvío lateral */
function avTubo(P, cor, seg = 8, x = 0, sub = 3) {
  const n = (P.length - 1) * sub, V = [], N = [], C = [], I = [], t = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    const u = i / n, [cy, cz, rx, ry] = avAnel(P, u), q0 = avAnel(P, Math.max(0, u - 0.01)), q1 = avAnel(P, Math.min(1, u + 0.01)); t.set(0, q1[0] - q0[0], q1[1] - q0[1]).normalize();
    for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2, s = Math.sin(a), q = Math.cos(a), ny = t.z, nz = -t.y; V.push(x + s * rx, cy + ny * q * ry, cz + nz * q * ry); const l = Math.hypot(s / rx, q / ry); N.push(s / rx / l, ny * q / ry / l, nz * q / ry / l); _aCor.set(cor(u, a > Math.PI ? Math.PI * 2 - a : a)); C.push(_aCor.r, _aCor.g, _aCor.b); if (i && j) { const o = i * (seg + 1) + j, w = o - seg - 1; I.push(w - 1, w, o - 1, w, o, o - 1); } }
  }
  const g = new THREE.BufferGeometry(); for (const [k, a, m] of [['position', V, 3], ['normal', N, 3], ['color', C, 3], ['uv', new Array(V.length / 3 * 2).fill(0), 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, m)); g.setIndex(I); return g;
}
/* á: unha grella de puntos [x, y, z] = punto(t ao longo, v de adiante a atrás) */
function avAla(lado, nt, nv, punto, cor) {
  const V = [], C = [], I = []; for (let i = 0; i <= nt; i++) for (let j = 0; j <= nv; j++) { const [x, y, z] = punto(i / nt, j / nv); V.push(lado * x, y, z); _aCor.set(cor(i / nt, j / nv)); C.push(_aCor.r, _aCor.g, _aCor.b); if (i && j) { const o = i * (nv + 1) + j, w = o - nv - 1; if (lado > 0) I.push(w - 1, o - 1, w, w, o - 1, o); else I.push(w - 1, w, o - 1, w, o, o - 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(V.length / 3 * 2).fill(0), 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const avOllo = (y, z, x, r, c) => [-1, 1].flatMap(s => [colorize(xform(new THREE.SphereGeometry(r, 7, 5), s * x, y, z, 0, 0, 0, 0.5, 1, 1), c), colorize(xform(new THREE.SphereGeometry(r * 0.6, 6, 4), s * (x + r * 0.32), y, z, 0, 0, 0, 0.5, 1, 1), '#0b0a08')]);
/* a garza real: lombo gris, colo branco con pingas negras, cella negra con pluma, peteiro amarelo e patas longas. Pés en y = 0 */
function garzaXeo(p, fino) {
  const S = fino ? 10 : 7, sub = fino ? 3 : 2, L = [], pon = (g, t = 0) => L.push([g, t]);
  const B = [[[0.47, -0.36, 0.012, 0.008], [0.515, -0.25, 0.05, 0.04], [0.565, -0.1, 0.088, 0.092], [0.625, 0.04, 0.092, 0.108], [0.685, 0.13, 0.062, 0.075], [0.73, 0.185, 0.034, 0.042]],
    [[0.565, -0.38, 0.05, 0.007], [0.565, -0.25, 0.05, 0.035], [0.56, -0.09, 0.088, 0.085], [0.56, 0.06, 0.09, 0.095], [0.555, 0.16, 0.062, 0.075], [0.545, 0.23, 0.036, 0.055]],
    [[0.6, -0.36, 0.012, 0.008], [0.6, -0.25, 0.05, 0.04], [0.6, -0.1, 0.088, 0.092], [0.585, 0.05, 0.092, 0.105], [0.565, 0.15, 0.062, 0.072], [0.535, 0.22, 0.034, 0.042]]][p];
  pon(avTubo(B, (u, a) => a > 2.2 ? u > 0.75 ? '#d8d6cc' : '#8f979d' : u > 0.8 ? '#a9b0b4' : '#5f6e7c', S, 0, sub));
  const K = [[[0.715, 0.17, 0.036, 0.045], [0.785, 0.215, 0.027], [0.865, 0.19, 0.022], [0.935, 0.135, 0.02], [1.01, 0.115, 0.019], [1.07, 0.15, 0.021], [1.092, 0.2, 0.029, 0.03], [1.088, 0.25, 0.021, 0.022], [1.08, 0.285, 0.012, 0.013]],
    [[0.55, 0.21, 0.036, 0.055], [0.5, 0.275, 0.03, 0.045], [0.5, 0.345, 0.027, 0.035], [0.555, 0.365, 0.024, 0.03], [0.6, 0.325, 0.022, 0.026], [0.635, 0.33, 0.023], [0.645, 0.38, 0.029, 0.03], [0.64, 0.43, 0.021, 0.022], [0.632, 0.465, 0.012, 0.013]],
    [[0.545, 0.2, 0.036, 0.045], [0.51, 0.28, 0.027], [0.455, 0.355, 0.022], [0.39, 0.415, 0.02], [0.32, 0.465, 0.019], [0.26, 0.5, 0.021], [0.215, 0.525, 0.029, 0.03], [0.17, 0.547, 0.021, 0.022], [0.138, 0.562, 0.012, 0.013]]][p];
  pon(avTubo(K, (u, a) => u > 0.68 ? a < 1.4 && a > 0.5 && u < 0.93 ? '#15171c' : '#eeeee8' : a > 2.5 ? Math.sin(u * 55) > 0.1 ? '#23252b' : '#efeee6' : a < 1.2 ? '#c3c6c6' : '#e4e3dc', S, 0, sub + 1));
  const [h, z] = K[6], dir = [[-0.07, 1], [-0.09, 1], [-0.9, 0.43]][p], v = (a, b) => [h + dir[0] * a + dir[1] * b, z + dir[1] * a - dir[0] * b];      // a: cara ao peteiro, b: cara a arriba
  pon(avTubo([[...v(0.07, -0.002), 0.012, 0.014], [...v(0.13, -0.004), 0.009, 0.011], [...v(0.225, -0.012), 0.002, 0.002]], (u, a) => a < 1 ? '#a88a3a' : '#e0a22c', 6, 0, 2));
  for (const s of [-1, 1]) pon(avTubo([[...v(0.0, 0.02), 0.007, 0.01], [...v(-0.07, 0.012), 0.006, 0.006], [...v(-0.2, -0.05), 0.001, 0.001]], () => '#14161b', 4, s * 0.012, 2));
  { const [a, b] = v(0.045, 0.006); for (const g of avOllo(a, b, 0.022, 0.0085, '#e8c22a')) pon(g); }
  // á pregada: vai pegada ao corpo; aberta: longa, redonda na punta e escura polo bordo de atrás
  const anel = t => avAnel(B, t);
  for (const s of [-1, 1]) pon(avAla(s, fino ? 9 : 6, fino ? 4 : 3, (t, w) => {
    if (p !== 1) { const q = anel(0.86 - t * 0.83), a = 0.12 + w * (1.75 - t * 0.6), e = 1.07; return [Math.sin(a) * q[2] * e + 0.004, q[0] + Math.cos(a) * q[3] * e + 0.004, q[1]]; }
    const ch = 0.33 * (1 - 0.3 * t * t) * Math.sqrt(Math.max(0.04, 1 - Math.max(0, t - 0.72) ** 2 * 11)), fr = 0.13 + 0.09 * Math.sin(Math.min(1, t * 1.7) * Math.PI / 1.4) - 0.2 * t * t; return [0.05 + t * 0.86, 0.6 + 0.03 * Math.sin(w * 2.6) - 0.02 * w, fr - w * ch - (w === 1 && t > 0.2 ? 0.018 * (Math.round(t * 9) % 2) : 0)];
  }, (t, w) => t > 0.74 ? '#1b1f27' : w > 0.7 ? '#39424e' : w < 0.2 && t < 0.25 ? '#15181e' : w < 0.3 ? '#7f8c98' : '#5d6c7b'), 1);
  for (const s of [-1, 1]) {
    const J = p === 1 ? [[0.535, -0.1, 0.03, 0.034], [0.535, -0.2, 0.013], [0.53, -0.36, 0.01], [0.525, -0.38, 0.011], [0.515, -0.66, 0.007], [0.5, -0.74, 0.004]] : [[0.56, -0.05, 0.03, 0.036], [0.45, -0.015, 0.013], [0.27, -0.04, 0.01], [0.245, -0.042, 0.012], [0.015, 0, 0.008], [0.006, 0.07, 0.004]];
    pon(avTubo(J, u => u < 0.16 ? '#aab0b2' : '#7d7048', 5, s * 0.042, 1), s > 0 ? 2 : 3);
  }
  return L;
}
/* o martiño peixeiro: lombo turquesa, barriga laranxa, fazulas brancas e peteiro longo. Algo máis grande ca de verdade, para que se vexa */
function martinoXeo(p, fino) {
  const S = fino ? 12 : 8, sub = fino ? 3 : 2, L = [], pon = (g, t = 0) => L.push([g, t]);
  const T = [[-0.04, -0.085, 0.012, 0.006], [0.01, -0.062, 0.02, 0.016], [0.05, -0.034, 0.041, 0.04], [0.1, -0.008, 0.052, 0.054], [0.145, 0.006, 0.047, 0.05], [0.172, 0.014, 0.043, 0.044], [0.2, 0.028, 0.045, 0.046], [0.226, 0.044, 0.033, 0.034], [0.24, 0.054, 0.008, 0.008]], P = p ? T.map((q, i) => [0.09 + (i > 5 ? 0.004 : 0), -0.15 + i * 0.036 + (i > 7 ? -0.012 : 0), q[2], q[3]]) : T;
  pon(avTubo(P, (u, a) => { if (u > 0.6 && u < 0.72) return a > 2.3 ? '#f4efe2' : a > 1.25 && a < 1.9 ? '#f6f2e8' : a < 1.25 ? '#1583b0' : '#e0782a'; if (u >= 0.72) return a > 2.5 ? '#f4efe2' : a > 1.5 ? '#d9702a' : Math.sin(u * 90) * Math.cos(a * 9) > 0.3 ? '#5cc6de' : '#1673a6'; return a > 1.45 && u > 0.18 ? '#e8822e' : a < 0.55 ? '#2fd0ea' : '#167fae'; }, S, 0, sub));
  const [h, z] = p ? [0.092, 0.105] : [0.206, 0.066]; pon(avTubo([[h, z, 0.013, 0.014], [h - 0.002, z + 0.045, 0.009, 0.01], [h - 0.006, z + 0.115, 0.0015, 0.0015]], (u, a) => a > 2 ? '#5a3a2c' : '#16181c', 6, 0, 2));
  for (const g of avOllo(h + 0.012, z - 0.012, 0.031, 0.0085, '#1a1410')) pon(g);
  const anel = t => avAnel(P, t);
  for (const s of [-1, 1]) pon(avAla(s, fino ? 6 : 4, 3, (t, w) => {
    if (!p) { const q = anel(0.55 - t * 0.47), a = 0.3 + w * (1.55 - t * 0.7); return [Math.sin(a) * q[2] * 1.1, q[0] + Math.cos(a) * q[3] * 0.94, q[1] - Math.cos(a) * q[3] * 0.5]; }
    const fr = 0.055 + 0.02 * Math.sin(t * 2.4) - 0.06 * t * t - (p === 2 ? t * 0.13 : 0), ch = 0.1 * Math.sqrt(Math.max(0.05, 1 - t * t * 0.9)); return [0.03 + t * (p === 2 ? 0.075 : 0.18), 0.112, fr - w * ch];
  }, (t, w) => w > 0.7 || t > 0.8 ? '#0f5c86' : w < 0.35 ? '#1c90bd' : '#1679a5'), 1);
  for (const s of [-1, 1]) pon(avTubo(p ? [[0.05, -0.05, 0.006], [0.045, -0.07, 0.005], [0.045, -0.085, 0.003]] : [[0.045, -0.012, 0.006], [0.012, 0, 0.006], [0, 0.018, 0.004]], () => '#d8432a', 4, s * 0.017, 1));
  return L;
}
/* as tres posturas nunha soa xeometría: position (pousada), aV (voando) e aB (picando) */
function avXeo(fn, fino) {
  const xeo = p => mergeGeos(fn(p, fino).map(q => q[0])), g = xeo(0), v = xeo(1), b = xeo(2), z = []; for (const [q, t] of fn(0, fino)) for (let i = 0; i < q.attributes.position.count; i++) z.push(typeof t === 'function' ? t(q.attributes.position.getY(i)) : t);
  g.setAttribute('aV', v.attributes.position); g.setAttribute('aVn', v.attributes.normal); g.setAttribute('aB', b.attributes.position); g.setAttribute('aPeza', new THREE.Float32BufferAttribute(z, 1)); g.deleteAttribute('uv'); return g;
}
/* aPose = (ángulo das ás, voando 0-1, picando 0-1, paso das patas) */
class Ave {
  constructor(scene, geo, n, mat) {
    this.pose = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.pose.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aPose', this.pose); this.o = new THREE.Object3D(); this.o.rotation.order = 'YXZ';
    const m = this.m = new THREE.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.receiveShadow = true; m.userData.vivo = true; m.count = 0; scene.add(m);
  }
  static mat() {
    return parcheMaterial(std({ vertexColors: true, roughness: 0.78, side: THREE.DoubleSide, envMapIntensity: 0.4 }), 'ave', sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aV, aVn, aB; attribute float aPeza; attribute vec4 aPose;')
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
objectNormal = normalize(mix(objectNormal, aVn, aPose.y) + vec3(0., .0001, 0.));
if (aPeza > .5 && aPeza < 1.5) objectNormal.x -= sign(position.x) * sin(aPose.x) * objectNormal.y * aPose.y;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
transformed = mix(mix(transformed, aB, aPose.z), aV, aPose.y);
if (aPeza > .5 && aPeza < 1.5) { float s = abs(transformed.x), g = sign(transformed.x), a = aPose.x * aPose.y; transformed.y += s * sin(a) - s * s * .35 * cos(a) * aPose.y * aPose.x; transformed.x = g * s * cos(a * .85); }
if (aPeza > 3.999) transformed.y += sin(aPose.w - position.z * 5.) * aPose.x * (.62 - position.z) * (.62 - position.z);      // a lontra ondea da cabeza ao rabo
else if (aPeza > 1.5) { float f = aPose.w * (aPeza > 2.999 ? -1. : 1.), q = fract(aPeza), k = (q > .01 ? q : max(0., .5 - transformed.y) * 2.) * (1. - aPose.y); transformed.z += sin(f) * .1 * k * step(.001, abs(aPose.w)); transformed.y += max(0., cos(f)) * .07 * k * step(.001, abs(aPose.w)); }`);
    });
  }
  pon(i, a, s) { const o = this.o; o.position.set(a.x, a.y, a.z); o.rotation.set(a.rx || 0, a.yaw, a.rz || 0); o.scale.setScalar(s); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix); this.pose.array.set([a.ang || 0, a.voo || 0, a.pico || 0, a.paso || 0], i * 4); }
  listo(n) { this.m.count = n; this.m.visible = n > 0; this.m.instanceMatrix.needsUpdate = true; this.pose.needsUpdate = true; }
}
/* o camiño polo aire: o eixo do río alisado e, en cada punto, a altura das pontes que hai que saltar */
const AV_PASO = 4;
function avCamino() {
  const o = AVES.o = Math.ceil(-RIO.cum[0] / AV_PASO), n = Math.floor(RIO.cum[RIO.cum.length - 1] / AV_PASO) + o, C = [], H = new Float32Array(n + 1).fill(-9);
  for (let i = 0; i <= n; i++) { let x = 0, z = 0, k = 0; for (let d = -14; d <= 14; d += 3.5) { const q = rioPunto((i - o) * AV_PASO + d); x += q.x; z += q.z; k++; } C.push([x / k, z / k]); const q = rioPunto((i - o) * AV_PASO); for (let u = -1; u <= 1; u += 0.2) for (const v of [0, 2]) { const a = q.x - q.tz * u * q.w + q.tx * v, b = q.z + q.tx * u * q.w + q.tz * v; if (bridgeAt(a, b)) H[i] = Math.max(H[i], groundH(a, b)); } }
  const dil = H.map((_, i) => { let m = -9; for (let d = -5; d <= 5; d++) m = Math.max(m, H[clamp(i + d, 0, n)]); return m; });      // cinco puntos antes e despois xa vai alta
  AVES.C = C; AVES.H = dil;
}
function avLinha(s) { const C = AVES.C, f = clamp(s / AV_PASO + AVES.o, 0, C.length - 1.001), i = Math.floor(f), k = f - i; return [lerp(C[i][0], C[i + 1][0], k), lerp(C[i][1], C[i + 1][1], k)]; }
function avAlto(s, min, sobre) { let a = 0, n = 0; for (let d = -8; d <= 8; d += 4) { a += Math.max(min, AVES.H[clamp(Math.round((s + d) / AV_PASO) + AVES.o, 0, AVES.H.length - 1)] + sobre); n++; } return a / n; }
/* onde pousan. Garza: auga de menos dun palmo preto da beira. Martiño: a punta dunha póla seca que sae da beira sobre a auga */
function avSitios() {
  const rnd = mulberry32(8123), G_ = [], M = [], fin = RIO.cum[RIO.cum.length - 1], libre = (x, z, r) => !bridgeAt(x, z) && presaY(x, z, 7) === null && !BRIDGES.some(b => Math.hypot(x - b.x, z - b.z) < b.half * 0.6 + r) && !G.colGrid.query(x, z, r, []).some(o => !o.off && o.base < 1.5 && (o.k === 'b' ? x > o.x0 - r && x < o.x1 + r && z > o.z0 - r && z < o.z1 + r : Math.hypot(x - o.x, z - o.z) < (o.k === 'c' ? o.r : Math.hypot(o.hx, o.hz)) + r)) && Math.hypot(x - G.jetty.x, z - G.jetty.z) > 18 && ![[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([a, b]) => cuberto(x + a, z + b) || xaDentro(x + a, z + b, 0.2));      // nin baixo pasarelas nin embarcadoiros
  for (let s = 8; s < fin - 8; s += 11) {
    if (AVES.H[Math.round(s / AV_PASO) + AVES.o] > -9) { rnd(); rnd(); continue; }      // tan preto dunha ponte non collerían altura a tempo
    const l = rnd() < 0.5 ? 1 : -1, q = rioPunto(s + rnd() * 6), p = d => [q.x - q.tz * l * (q.w - d), q.z + q.tx * l * (q.w - d)]; if (q.x < MAP.minX + 25 || q.x > MAP.maxX - 25 || q.z < MAP.minZ + 25 || q.z > MAP.maxZ - 25 || (q.z > 52 && q.z < 170 && Math.abs(q.x + 140) < 60)) continue;      // o treito da escena dos farois queda limpo
   
    const xuntos = L => L.length && s - L[L.length - 1].s < 26;
    if (!xuntos(G_)) for (let d = 1.3; d < 4; d += 0.15) { const [x, z] = p(d), y = rioFondo(x, z); if (y > nivelRio(x, z) - 0.12) continue; if (y > nivelRio(x, z) - 0.42 && libre(x, z, 1.6)) G_.push({ s, x, z, y, l, d, yaw: Math.atan2(q.tz * l, -q.tx * l) }); break; }
    if (!xuntos(M) && (!G_.length || G_[G_.length - 1].s !== s)) { let w = 1.3; while (w < 5 && rioFondo(...p(w)) > nivelRio(...p(w)) - 0.1) w += 0.15; const [bx, bz] = p(w - 0.5), by = rioFondo(bx, bz); if (w < 5 && by > nivelRio(bx, bz) - 0.9 && by < 0.4 && libre(bx, bz, 1.2)) { const L = 1.7 + rnd() * 0.8, [x, z] = p(w - 0.5 + L), y = Math.max(nivelRio(x, z) + 0.75 + rnd() * 0.45, by + 0.35); if (libre(x, z, 1)) M.push({ s, x, z, y, l, L, bx, bz, by, yaw: Math.atan2(q.tz * l, -q.tx * l), t: rnd() }); } }
  }
  AVES.sg = G_; AVES.sm = M;
}
function avPolas(scene) {      // pólas secas: do pé, en (0,0,0), á punta, en (0,1,1)
  const g = mergeGeos([avTubo([[-0.5, -0.12, 0.045], [0, 0, 0.04], [0.55, 0.32, 0.032], [0.86, 0.66, 0.022], [0.985, 1, 0.014], [0.99, 1.16, 0.006]], (u, a) => a < 1 ? '#8c7c64' : '#5f523f', 6, 0, 2), ...[[-0.5, 0.45, 0.68, 0.5], [0.7, 0.68, 0.88, 0.42]].map(([s, z, y, l]) => { const q = avTubo([[0, 0, 0.016], [l * 0.45, l * 0.4, 0.011], [l * 0.7, l, 0.003]], () => '#6b5d48', 4, 0, 2); q.rotateY(s * 1.6); q.translate(0, y - 0.04, z); return q; })]);
  rioInst(scene, g, std({ vertexColors: true, roughness: 0.95 }), AVES.sm.map(q => ({ x: q.bx, y: q.by, z: q.bz, ry: q.yaw, sx: 1, sy: q.y - q.by, sz: q.L, cor: [0.1, 0.05, 0.75 + q.t * 0.25] })), Q === 'high');
}
function initAves(scene) {
  const rnd = mulberry32(4471), mat = Ave.mat(); avCamino(); avSitios(); avPolas(scene);
  // repartidas ao longo do río: unha cada poucos sitios, e sempre queda algún libre para marchar a el
  const pon = (S, cada, L) => { for (let i = 1; i < S.length; i += cada) { S[i].oc = true; L.push({ k: i, x: S[i].x, y: S[i].y, z: S[i].z, yaw: S[i].yaw + (rnd() - 0.5), st: 'pousa', t: 3 + rnd() * 9, f: rnd() * 6, tam: 0.94 + rnd() * 0.12, voo: 0, pico: 0, v: 0, u: 0 }); } return L; };
  AVES.g = { S: AVES.sg, L: pon(AVES.sg, 2, []), alto: 4.6, vel: 8.5, medo: 7, tam: 1.38, zona: 20 }; AVES.m = { S: AVES.sm, L: pon(AVES.sm, 2, []), alto: 0.1, vel: 12, medo: 5, tam: 1.5, zona: 15 };
  AVES.g.b = new Ave(scene, avXeo(garzaXeo, Q !== 'low'), AVES.g.L.length, mat); AVES.m.b = new Ave(scene, avXeo(martinoXeo, Q !== 'low'), AVES.m.L.length, mat); AVES.on = true;
  for (const E of [AVES.g, AVES.m]) { E.L.forEach((a, i) => E.b.pon(i, a, a.tam * E.tam)); E.b.listo(E.L.length); }
}
/* marcha a outro sitio libre, mellor afastándose da Xacia */
function avMarcha(E, a, sMe) {
  const S = E.S, d = Math.sign(S[a.k].s - sMe) || 1; let mellor = -1, nota = 1e9;
  for (let k = 0; k < S.length; k++) { const q = S[k]; if (q.oc) continue; const l = q.s - S[a.k].s, al = Math.abs(l); if (al < 24 || al > 420 || Math.abs(q.s - sMe) < 24) continue; const n = Math.abs(al - 85) + (Math.sign(l) === d ? 0 : 160) + Math.random() * 40; if (n < nota) { nota = n; mellor = k; } }
  if (mellor < 0) return false; const o = S[a.k], q = S[mellor]; o.oc = false; q.oc = true; Object.assign(a, { st: 'voa', s0: o.s, s1: q.s, x0: a.x, y0: a.y, z0: a.z, k: mellor, u: 0, lon: Math.abs(q.s - o.s) + 6, v: E.vel * 0.45, la: (Math.random() - 0.5) * 4, pico: 0, paso: 0 }); return true;
}
function avVoa(E, a, dt) {
  const q = E.S[a.k], Z = Math.min(E.zona, a.lon * 0.45), falta = a.lon - a.u; a.v = lerp(a.v, falta < Z ? Math.max(E.vel * 0.3, E.vel * falta / Z) : E.vel, Math.min(1, dt * 1.8)); a.u = Math.min(a.lon, a.u + a.v * dt);
  const f = a.u / a.lon, s = lerp(a.s0, a.s1, f), e1 = sstep(0, Z, a.u), e2 = sstep(a.lon - Z, a.lon, a.u), c = avLinha(s), i = avLinha(a.s0), d = avLinha(a.s1), on = Math.sin(f * Math.PI) * a.la, x = c[0] + (a.x0 - i[0]) * (1 - e1) + (q.x - d[0]) * e2 + on, z = c[1] + (a.z0 - i[1]) * (1 - e1) + (q.z - d[1]) * e2;
  const C = avAlto(s, XA_AUGA + 0.9 + E.alto, E === AVES.g ? 2.6 : 1.6), y = lerp(lerp(a.y0, C, e1), q.y, e2), hx = x - a.x, hz = z - a.z, h = Math.hypot(hx, hz), g = h > 1e-4 ? angDiff(a.yaw, Math.atan2(hx, hz)) : 0, w = Math.min(1, dt * 5);
  a.yaw += g * w; a.rz = lerp(a.rz || 0, clamp(-g * 1.6, -0.6, 0.6), w); a.rx = lerp(a.rx || 0, h > 1e-4 ? -Math.atan2(y - a.y, h) * 0.6 : 0, w); a.x = x; a.y = y; a.z = z; a.voo = Math.min(1, a.voo + dt * 4);
  if (a.u >= a.lon - 0.01) { a.st = 'pousa'; a.t = 4 + Math.random() * 10; a.x = q.x; a.y = q.y; a.z = q.z; }
}
function avGarza(a, dt, l, v, dy, sMe) {
  const E = AVES.g; if (a.st === 'voa') { avVoa(E, a, dt); const pl = Math.sin(a.f * 0.6) > 0.55 && a.v > E.vel * 0.8 ? 0.15 : 1; a.fa = (a.fa || 0) + dt * 9; a.plan = lerp(a.plan || 1, pl, Math.min(1, dt * 3)); a.ang = 0.12 + Math.sin(a.fa) * 0.6 * a.plan; return; }
  a.voo = Math.max(0, a.voo - dt * 2.2); a.rx = lerp(a.rx || 0, 0, Math.min(1, dt * 5)); a.rz = lerp(a.rz || 0, 0, Math.min(1, dt * 5)); a.ang = 0.5 * a.voo;
  if (l < E.medo + v * 0.45 && dy < 9 && (v > 1 || l < 4) && avMarcha(E, a, sMe)) { a.f = 0; vVoz('garza', a, 1); vVoz('aleteo', a, 0.8); xaSplash({ x: a.x, z: a.z }, 4); return; }
  a.t -= dt; const S = E.S[a.k];
  if (a.st === 'pousa') { a.pico = lerp(a.pico, 0, Math.min(1, dt * 3)); if (a.t < 0) { if (Math.random() < 0.5) { a.st = 'asexa'; a.t = 1.8 + Math.random() * 2; } else { a.st = 'anda'; a.t = 2.5 + Math.random() * 3; a.dir = Math.random() < 0.5 ? 1 : -1; } } }
  else if (a.st === 'asexa') { a.pico = lerp(a.pico, 0.3, Math.min(1, dt * 1.6)); if (a.t < 0) { a.st = 'pica'; a.t = 0.34; } }      // agáchase amodo...
  else if (a.st === 'pica') { const p = a.pico; a.pico = Math.min(1, a.pico + dt * 7); if (p < 0.9 && a.pico >= 0.9 && l < 60) xaSplash({ x: a.x + Math.sin(a.yaw) * 0.8, z: a.z + Math.cos(a.yaw) * 0.8 }, 2); if (a.t < 0) { a.st = 'pousa'; a.t = 5 + Math.random() * 10; } }   // ...e o golpe é un lóstrego
  else if (a.st === 'anda') {      // pasos longos e lentos pola auga baixa, sen se afastar do seu sitio
    const r = rioPunto(S.s), rumbo = Math.atan2(r.tx * a.dir, r.tz * a.dir), g = angDiff(a.yaw, rumbo); a.yaw += clamp(g, -1, 1) * Math.min(1, dt * 1.5); a.paso = (a.paso || 0.01) + dt * 3.4;
    const nx = a.x + Math.sin(a.yaw) * dt * 0.28, nz = a.z + Math.cos(a.yaw) * dt * 0.28, y = rioFondo(nx, nz); if (Math.abs(g) < 0.8) { if (y > nivelRio(nx, nz) - 0.46 && y < nivelRio(nx, nz) - 0.05 && Math.hypot(nx - S.x, nz - S.z) < 3 && riverDist(nx, nz) < RIVER_HW) { a.x = nx; a.z = nz; a.y = y; } else a.t = -1; } if (a.t < 0) { a.st = 'pousa'; a.paso = 0; a.t = 3 + Math.random() * 8; }
  }
}
function avMartino(a, dt, l, v, dy, sMe) {
  const E = AVES.m, S = E.S[a.k]; if (a.st === 'voa') { avVoa(E, a, dt); a.ang = Math.sin(a.f * 48) * 0.95; return; }
  if (a.st === 'pica') {      // déixase caer de cabeza, entra na auga e volve á póla
    a.u += dt; const u = a.u; let k, y; a.voo = 1;
    if (u < 0.5) { k = u / 0.5; y = lerp(S.y + 0.25 * Math.sin(k * 3.1), nivelRio(a.tx, a.tz) - 0.1, k * k); a.rx = lerp(a.rx || 0, 1.15, Math.min(1, dt * 9)); a.ang = -0.7; a.yaw += angDiff(a.yaw, a.ry) * Math.min(1, dt * 9); if (k > 0.94 && !a.sp) { a.sp = 1; if (l < 60) { xaSplash({ x: a.tx, z: a.tz }, 5); vVoz('pinga', a, 0.7); } } }
    else if (u < 0.95) { k = 1; y = nivelRio(a.tx, a.tz) - 0.35; }
    else { if (a.sp === 1) { a.sp = 2; if (l < 60) xaSplash({ x: a.tx, z: a.tz }, 4); } k = 1 - Math.min(1, (u - 0.95) / 0.95); y = lerp(nivelRio(a.tx, a.tz) - 0.3, S.y, sstep(0, 0.85, 1 - k)); a.rx = lerp(a.rx, -0.45, Math.min(1, dt * 9)); a.ang = Math.sin(a.f * 48) * 0.95; a.yaw += angDiff(a.yaw, a.ry + Math.PI) * Math.min(1, dt * 10); if (k <= 0) { a.st = 'pousa'; a.t = 6 + Math.random() * 9; } }
    a.x = lerp(S.x, a.tx, k); a.z = lerp(S.z, a.tz, k); a.y = y; return;
  }
  a.voo = Math.max(0, a.voo - dt * 5); a.ang = 0.6 * a.voo; a.rz = lerp(a.rz || 0, 0, Math.min(1, dt * 8)); a.rx = lerp(a.rx || 0, Math.sin(a.f * 0.9) > 0.86 ? 0.22 : 0, Math.min(1, dt * 10)); if (Math.sin(a.f * 0.37 + a.k) > 0.6) a.yaw += angDiff(a.yaw, S.yaw + Math.sin(a.f * 0.21) * 1.1) * Math.min(1, dt * 7);
  if (l < E.medo + v * 0.4 && dy < 6 && (v > 1 || l < 2.5) && avMarcha(E, a, sMe)) { vVoz('chif', a, 1); return; }
  a.t -= dt; if (a.t < 0) {
    if (G.night > 0.6) a.t = 5;      // de noite dorme na póla
    else if (Math.random() < 0.72 || !avMarcha(E, a, sMe)) { const g = S.yaw + (Math.random() - 0.5) * 1.6, r = 1.1 + Math.random() * 1.1; a.tx = S.x + Math.sin(g) * r; a.tz = S.z + Math.cos(g) * r; if (rioFondo(a.tx, a.tz) < nivelRio(a.tx, a.tz) - 0.4 && riverDist(a.tx, a.tz) < RIVER_HW - 1) Object.assign(a, { st: 'pica', u: 0, sp: 0, ry: g }); else a.t = 0.5; } else vVoz('chif', a, 0.8);
  }
}
function updateAves(dt) {
  if (!AVES.on) return; const me = G.player.ped, v = Math.hypot(XA.vx, XA.vy, XA.vz), c = camera.position;
  if (CINE.on) { AVES.g.b.m.visible = AVES.m.b.m.visible = false; return; }      // as escenas teñen a súa propia composición
  const sMe = rioS(me.x, me.z);
  for (const E of [AVES.g, AVES.m]) { let n = 0; for (const a of E.L) {
    a.f += dt; const l = Math.hypot(a.x - me.x, a.z - me.z); if (l > AVES.VE && a.st !== 'voa') continue; (E === AVES.g ? avGarza : avMartino)(a, dt, l, v, Math.abs(a.y - me.y), sMe);
    if (Math.hypot(a.x - c.x, a.z - c.z) < AVES.VE) E.b.pon(n++, a, a.tam * E.tam);      // a 300 m xa non ocupan nin un punto da pantalla
  } E.b.listo(n); }
}
