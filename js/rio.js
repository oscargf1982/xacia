'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · o río Cabe
   A lámina de auga (transparencia, reflexos das ribeiras, corrente,
   escuma nas beiras, choiva, ronsel da Xacia), o fondo de area, coios
   e algas con luz que baila, e a vida de baixo: penedos, pólas
   afundidas, herbas de río, flores de auga e bancos de peixes.
   ========================================================== */
const RIO = { U: { uT: { value: 0 }, uChuvia: { value: 0 }, uXac: { value: new THREE.Vector4(0, 0, 0, 0) }, uNoite: { value: 0 }, uChorro: { value: new THREE.Vector3(0, 0, 0) } }, peixes: null, baixo: 0 };
const _rc = new THREE.Color();
/* engadir código a un material sen perder o do relevo (relevo.js usa o onBeforeCompile de todos) */
function parcheMaterial(mat, chave, fn) {
  mat.onBeforeCompile = function (sh, r) { THREE.Material.prototype.onBeforeCompile.call(this, sh, r); Object.assign(sh.uniforms, RIO.U); fn(sh); };
  mat.customProgramCacheKey = function () { return chave + THREE.Material.prototype.customProgramCacheKey.call(this); };
  return mat;
}
/* altura lóxica do fondo tal como se ve (a malla do chan é máis grosa ca o cálculo) */
function rioFondo(x, z) {
  if (LAGOA.e(x, z) < LAGOA.beira || REGATO.e(x, z) < REGATO.beira) return terrainH(x, z);      // a lagoa ten malla fina propia
  let q = G.groundGrid; if (!q || !G.groundMesh) return terrainH(x, z); let o = 0; if (z < q.z0 && q.norte) { q = q.norte; o = q.b; }
  const a = G.groundMesh.geometry.attributes.position.array, gx = (x - q.x0) / q.c, gz = (z - q.z0) / q.c, i = clamp(Math.floor(gx), 0, q.n - 2), j = clamp(Math.floor(gz), 0, (q.m || q.n) - 2), fx = gx - i, fz = gz - j;
  const h = (ii, jj) => a[(o + jj * q.n + ii) * 3 + 1], c = h(i + 1, j), d = h(i, j + 1);     // cada cela son dous triángulos coa diagonal (i+1,j)-(i,j+1)
  const y = fx + fz <= 1 ? h(i, j) * (1 - fx - fz) + c * fx + d * fz : h(i + 1, j + 1) * (fx + fz - 1) + c * (1 - fz) + d * (1 - fx);
  return y - relH(x, z);
}

/* ---------- debuxos que comparten a auga e o fondo ----------
   Fanse unha soa vez ao arrancar: no móbil sae moito máis barato ler unha textura ca calcular coios e luz en cada punto.
   leito: coios e areíña vistos de enriba (3 × 3 m). trama: R luz que baila, G escuma, B manchas brandas */
function rioTexturas() {
  if (TEX.leito) return;
  const rnd = mulberry32(6021), S = 512, c = cnv(S, S), x = c.getContext('2d'), TON = [[128, 118, 98], [104, 100, 90], [146, 132, 106], [88, 84, 74], [116, 98, 74], [166, 158, 140], [96, 102, 92]];
  x.fillStyle = '#5b5341'; x.fillRect(0, 0, S, S); for (let i = 0; i < 9000; i++) { const v = 60 + rnd() * 90 | 0; x.fillStyle = `rgba(${v + 10},${v},${v - 18},.5)`; x.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 2, 1 + rnd() * 2); }
  for (let i = 0; i < 1500; i++) {      // dos grandes aos miúdos, cada un coa súa sombra e a súa luz
    const f = i / 1500, r = 4 + 21 * (1 - f) ** 3 * (0.5 + rnd() * 0.5) + rnd() * 3, k = 0.58 + rnd() * 0.38, g = rnd() * 3.14, a = rnd() * S, b = rnd() * S, t = TON[Math.floor(rnd() * TON.length)], v = 0.72 + rnd() * 0.45;
    for (const ox of [-S, 0, S]) for (const oz of [-S, 0, S]) { const X = a + ox, Y = b + oz; if (X < -40 || Y < -40 || X > S + 40 || Y > S + 40) continue;
      x.fillStyle = 'rgba(18,16,10,.55)'; x.beginPath(); x.ellipse(X + r * 0.16, Y + r * 0.2, r * 1.06, r * k * 1.08, g, 0, 7); x.fill();
      const q = x.createRadialGradient(X - r * 0.3, Y - r * 0.35, r * 0.1, X, Y, r * 1.05), cor = m => `rgb(${t.map(n => Math.min(255, n * v * m) | 0)})`; q.addColorStop(0, cor(1.28)); q.addColorStop(0.6, cor(0.98)); q.addColorStop(1, cor(0.55)); x.fillStyle = q; x.beginPath(); x.ellipse(X, Y, r, r * k, g, 0, 7); x.fill(); }
  }
  TEX.leito = toTex(c, true, false);
  const N = 256, d = cnv(N, N), y = d.getContext('2d'), im = y.createImageData(N, N), D = im.data;
  const celas = (n, sem) => { const az = mulberry32(sem), P = Array.from({ length: n * n }, () => [az(), az()]); return (u, v) => { const i = Math.floor(u * n), j = Math.floor(v * n); let a = 9, b = 9; for (let q = -1; q <= 1; q++) for (let w = -1; w <= 1; w++) { const p = P[((j + q + n) % n) * n + (i + w + n) % n], e = Math.hypot(i + w + p[0] - u * n, j + q + p[1] - v * n); if (e < a) { b = a; a = e; } else if (e < b) b = e; } return [a, b]; }; };
  const ruido = (n, sem) => { const az = mulberry32(sem), P = Array.from({ length: n * n }, () => az()); return (u, v) => { const X = u * n, Y = v * n, i = Math.floor(X), j = Math.floor(Y), f = sstep(0, 1, X - i), g = sstep(0, 1, Y - j), h = (a, b) => P[((b % n + n) % n) * n + (a % n + n) % n]; return lerp(lerp(h(i, j), h(i + 1, j), f), lerp(h(i, j + 1), h(i + 1, j + 1), f), g); }; };
  const LU = celas(6, 11), ES = celas(15, 23), n1 = ruido(4, 5), n2 = ruido(9, 6), n3 = ruido(20, 7), frac = v => v - Math.floor(v);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = i / N, v = j / N, k = (j * N + i) * 4, pi = Math.PI * 2, [a, b] = LU(frac(u + 0.022 * Math.sin(pi * (2 * v + u))), frac(v + 0.022 * Math.sin(pi * (2 * u - v)))), [e] = ES(u, v);
    D[k] = 255 * Math.min(1, Math.exp(-(b - a) * 9) * 0.95 + 0.05); D[k + 1] = 255 * clamp(sstep(0.35, 0.75, e) * 0.75 + n3(u, v) * 0.4 - 0.1, 0, 1); D[k + 2] = 255 * clamp(n1(u, v) * 0.55 + n2(u, v) * 0.3 + n3(u, v) * 0.15, 0, 1); D[k + 3] = 255;
  }
  y.putImageData(im, 0, 0); TEX.trama = toTex(d, true, false); RIO.U.uLeito = { value: TEX.leito }; RIO.U.uTrama = { value: TEX.trama };
}
/* o que se ve nas ribeiras, para reflectilo: ao longo do río, un punto cada RIB_PASO metros.
   Filas 0 e 1: cor e altura do máis alto a cada lado; filas 2 e 3: farois. Sae das casas e árbores que hai de verdade no xogo */
const RIB_PASO = 2.2, RIB_ALTO = 25;
function rioRibeiras() {
  const s0 = RIO.cum[0], n = Math.ceil((RIO.cum[RIO.cum.length - 1] - s0) / RIB_PASO) + 1, D = new Uint8Array(n * 4 * 4), H = new Float32Array(n * 2), P = [[92, 86, 74], [128, 116, 96], [112, 96, 76], [136, 130, 118]];
  for (let i = 0; i < n * 2; i++) { H[i] = 1.6; D.set([44, 62, 24], i * 4); }
  COLLIDERS.forEach((c, k) => {
    const casa = c.tag === 'edif' || c.tag === 'edificio', arb = c.tag === 'arbore', luz = c.tag === 'farola'; if (!casa && !arb && !luz) return;
    const x = c.k === 'b' ? (c.x0 + c.x1) / 2 : c.x, z = c.k === 'b' ? (c.z0 + c.z1) / 2 : c.z; if (riverDistRaw(x, z) > RIVER_HW + 48) return;
    const q = rioPunto(rioS(x, z)), s = rioS(x, z) - s0, lat = (x - q.x) * -q.tz + (z - q.z) * q.tx, fila = lat > 0 ? 1 : 0, lonxe = Math.max(1, Math.abs(lat) / (q.w + 6)), r = arb ? 3.2 : luz ? 1.6 : (c.hx ? Math.abs((c.c * c.hx) * q.tx - (c.s * c.hx) * q.tz) + Math.abs((c.s * c.hz) * q.tx + (c.c * c.hz) * q.tz) : 6);
    for (let i = Math.max(0, Math.round((s - r) / RIB_PASO)); i <= Math.min(n - 1, Math.round((s + r) / RIB_PASO)); i++) {
      const o = fila * n + i; if (luz) { const v = 255 / lonxe; D[(o + 2 * n) * 4] = Math.max(D[(o + 2 * n) * 4], Math.abs(i * RIB_PASO - s) < RIB_PASO * 0.6 ? v : 0); continue; }
      const h = (arb ? 8.2 * (1 - 0.3 * Math.abs(i * RIB_PASO - s) / r) : c.h) / lonxe; if (h <= H[o]) continue; H[o] = h; D.set(arb ? [34, 58 + k % 5 * 5, 20] : P[k % 4], o * 4);
    }
  });
  for (let i = 0; i < n * 2; i++) D[i * 4 + 3] = clamp(H[i] / RIB_ALTO, 0, 1) * 255;
  const t = new THREE.DataTexture(D, n, 4, THREE.RGBAFormat, THREE.UnsignedByteType); t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
  RIO.U.uRib.value = t; RIO.U.uRibL.value = n * RIB_PASO;
}

/* ---------- lámina de auga ---------- */
function buildRiverOSM(scene) {
  const P = [], N = [], U = [], A = [], LA = [], I = [], C = 8; let S = []; rioTexturas();
  for (let i = 0; i < RIVER.length - 1; i++) { const a = RIVER[i], b = RIVER[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 5)); for (let k = 0; k < n; k++) S.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n), lerp(RIVER_W[i], RIVER_W[i + 1], k / n)]); }
  S.push([...RIVER[RIVER.length - 1], RIVER_W[RIVER_W.length - 1]]); S = presaCortes(S);
  let along = 0;
  for (let i = 0; i < S.length; i++) {
    const p = S[i], a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)];
    let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l; if (p[4]) { tx = p[4]; tz = p[5]; }
    if (i) along += Math.hypot(p[0] - S[i - 1][0], p[1] - S[i - 1][1]);
    const w = p[2] - 1.0;
    for (let k = 0; k <= C; k++) {
      const s = k / C * 2 - 1, x = p[0] - tz * w * s, z = p[1] + tx * w * s; P.push(x, p[3] ?? nivelRio(x, z), z); N.push(0, 1, 0); U.push(x / 22, z / 22); A.push(w * (1 - Math.abs(s)), along, w * s); LA.push(-tz, tx);
      if (i && k) { const o = i * (C + 1) + k, q = o - C - 1; I.push(q - 1, q, o - 1, q, o, o - 1); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aRio', new THREE.Float32BufferAttribute(A, 3)); g.setAttribute('aLado', new THREE.Float32BufferAttribute(LA, 2)); g.setIndex(I);
  g.userData.noTess = true;
  Object.assign(RIO.U, { uOndas: { value: TEX.waterN }, uRib: { value: null }, uRibL: { value: 1 }, uRibLuz: { value: new THREE.Color(0.5, 0.5, 0.5) } });
  MAT.rio = parcheMaterial(std({ color: 0xffffff, roughness: 0.09, metalness: 0, transparent: true, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1 }), 'rio', sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aRio; attribute vec2 aLado; varying vec3 vRio; varying vec2 vXZ; varying vec2 vLado;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRio = aRio; vXZ = position.xz; vLado = aLado;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vRio; varying vec2 vXZ; varying vec2 vLado; uniform sampler2D uOndas, uTrama, uRib; uniform float uT, uChuvia, uNoite, uRibL; uniform vec3 uRibLuz; uniform vec4 uXac; uniform vec3 uChorro;
float rH(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
vec2 rGota(vec2 p, float t){ vec2 c = floor(p), f = fract(p) - .5; float h = rH(c), k = fract(t + h); vec2 o = (vec2(rH(c + 7.), rH(c + 13.)) - .5) * .5, d = f - o; float r = length(d); return d / max(r, .02) * sin((r - k * .5) * 40.) * smoothstep(.09, 0., abs(r - k * .45)) * (1. - k); }`)
      .replace('#include <color_fragment>', `
vec2 rUV = vec2(vRio.z, vRio.y); float rLag = step(vRio.y, -.5);      // a lagoa do parque leva a distancia en negativo: auga mansa e turba, sen escuma
float rLonxe = length(vViewPosition);
// a corrente: vai máis viva polo medio, con linguas lisas e linguas rizadas que baixan estiradas
float rVea = mix(texture2D(uTrama, vec2(rUV.x * .055, rUV.y * .011 - uT * .012)).b, .4, rLag);
vec2 rN1 = texture2D(uOndas, rUV * .085 + vec2(sin(vRio.y * .05) * .06, -uT * .055)).xy * 2. - 1.;
vec2 rN2 = texture2D(uOndas, rUV * .031 + vec2(uT * .009, -uT * .027)).xy * 2. - 1.;
vec2 rN3 = texture2D(uOndas, rUV * vec2(.31, .22) + vec2(-uT * .02, -uT * .13)).xy * 2. - 1.;
vec2 rOnda = (rN1 * .5 + rN2 * .5) * (.55 + .9 * rVea) + rN3 * .42 * smoothstep(.3, .62, rVea) * smoothstep(45., 6., rLonxe);
if (uChuvia > .01) rOnda += (rGota(vXZ * 1.3, uT * 1.6) + rGota(vXZ * 2.1 + 3.7, uT * 1.9)) * 1.4 * uChuvia;
{ vec2 d = vXZ - uXac.xy; float r = length(d); if (r < 9.) rOnda += d / max(r, .1) * sin(r * 5. - uT * 9.) * exp(-r * .42) * uXac.z; }
{ vec2 d = vXZ - uChorro.xy; float r = length(d); if (r < 16.) rOnda = rOnda * smoothstep(-2., 14., r) + d / max(r, .1) * sin(r * 4.2 - uT * 6.) * exp(-r * .16) * .75 * uChorro.z; }
float rFondo = smoothstep(.3, 6.5, vRio.x);
diffuseColor.rgb = mix(vec3(.085, .105, .055), vec3(.014, .042, .03), rFondo) * (.85 + .3 * rVea);
diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.075, .085, .06), vec3(.03, .05, .042), rFondo), rLag);
// escuma: unha beira fina que vai e vén, e freixas soltas que leva a corrente
float rEspuma = 0.;
if (rLag < .5) {
  float e = texture2D(uTrama, rUV * vec2(.42, .3) + vec2(0., -uT * .03)).g, v = .55 + .4 * sin(vRio.y * .35 + uT * .5) * sin(vRio.y * .11 - uT * .23);
  rEspuma = smoothstep(v + .35, 0., vRio.x) * smoothstep(.28, .7, e + .3 * (1. - smoothstep(0., .5, vRio.x)));
  rEspuma = max(rEspuma, smoothstep(.7, .95, texture2D(uTrama, rUV * vec2(1.3, .8) + vec2(0., -uT * .05)).g * (.5 + e)) * smoothstep(.62, .78, rVea) * .3 * smoothstep(40., 12., rLonxe));
}
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.6, .64, .58), rEspuma * .8);`)
      .replace('#include <normal_fragment_maps>', `
vec3 rNW = normalize(vec3(rOnda.x, 3.6 + rLonxe * .03, rOnda.y)); if (vLado != vec2(0.)) rNW.xz = vLado * rNW.x + vec2(vLado.y, -vLado.x) * rNW.z;
normal = normalize((viewMatrix * vec4(rNW, 0.)).xyz); if (!gl_FrontFacing) normal = -normal;`)
      // o reflexo: o ceo e, por diante del, as casas, as árbores e os farois da ribeira á que mira cada onda
      .replace('#include <aomap_fragment>', `
vec3 rV = normalize((vec4(vViewPosition, 0.) * viewMatrix).xyz); float rCos = clamp(abs(dot(rV, rNW)), 0., 1.), rF = pow(1. - rCos, 4.);
#if defined( RE_IndirectSpecular )
if (gl_FrontFacing) {
  vec3 rD = reflect(-rV, rNW), rCeo = radiance; rD.y = max(rD.y, .02); float rTapa, rLuz = 0.; vec3 rCor;
  if (rLag > .5) { float a = atan(rD.z, rD.x) * .9549; rTapa = smoothstep(.05, -.03, rD.y - .1 - .3 * texture2D(uTrama, vec2(a * .67, .3)).b); rCor = vec3(.05, .085, .03); }
  else {
    float c = dot(rD.xz, vLado); c = c < 0. ? min(c, -.04) : max(c, .04); float m = vRio.x + abs(vRio.z) + 6., t = min((sign(c) * m - vRio.z) / c, 160.), l = (vRio.y + dot(rD.xz, vec2(vLado.y, -vLado.x)) * t) / uRibL, h = rD.y * t, f = c > 0. ? .375 : .125;
    vec4 q = texture2D(uRib, vec2(l, f)); float H = q.a * ${RIB_ALTO.toFixed(1)}; rTapa = smoothstep(H + .8, H - .8, h); rCor = q.rgb * q.rgb * (.55 + .45 * smoothstep(0., 5., h));
    if (uNoite > .05) rLuz = smoothstep(150., 60., t) * pow(texture2D(uRib, vec2(l, f + .5)).r, 2.2) * smoothstep(.4, 2.5, h) * smoothstep(9., 4., h);
  }
  reflectedLight.indirectSpecular = (mix(rCeo, rCor * uRibLuz, rTapa * .92) + vec3(1., .55, .2) * rLuz * uNoite * 1.3) * (.03 + .9 * rF) * (1. - rEspuma);
}
#endif`)
      .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `
float rA = mix(max(mix(.36, .84, rFondo), rLag * smoothstep(0., 1.2, vRio.x) * .84), .98, smoothstep(0., .55, rF)); vec3 rSae = outgoingLight;
if (!gl_FrontFacing) {      // dende abaixo: polo medio vese o ceo tremelar e, cara aos lados, a auga devolve o verde do fondo
  float l = texture2D(uTrama, vXZ * .09 + rOnda * .05 + vec2(uT * .012, 0.)).r * texture2D(uTrama, vXZ * .071 - vec2(0., uT * .015)).r, w = smoothstep(.5, .85, rCos + (rOnda.x + rOnda.y) * .16), d = 1. - uNoite * .88;
  rSae = (mix(vec3(.02, .10, .085), vec3(.30, .52, .46), w) + vec3(.5, .62, .5) * l * (.35 + w) * (1. - uChuvia * .6)) * d; rA = mix(.93, .62, w);
}
gl_FragColor = vec4(rSae, max(rA, rEspuma * .9));`);
  });
  // o treito novo, río arriba, vai á parte: desde a vila non se debuxa
  { const A = [], B = [], c = new THREE.Box3(), v = new THREE.Vector3(); for (let k = 0; k < I.length; k += 3) (P[I[k] * 3 + 2] < MAP.minZ - 20 ? B : A).push(I[k], I[k + 1], I[k + 2]); g.setIndex(A);
    const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(B); q.userData.noTess = true;
    for (const [x, L] of [[g, A], [q, B]]) { c.makeEmpty(); for (const i of L) c.expandByPoint(v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])); x.boundingSphere = c.getBoundingSphere(new THREE.Sphere()); }
    const n = new THREE.Mesh(q, MAT.rio); n.receiveShadow = !appMode(); n.renderOrder = 2; scene.add(n); }
  const m = new THREE.Mesh(g, MAT.rio); m.receiveShadow = !appMode(); m.renderOrder = 2; scene.add(m); G.water = m;
}
/* o fondo: linguas de area con ondiñas, treitos de coios, algas onde a auga vai mansa, e a luz do sol que tremela */
function fondoDoRio(mat) {
  rioTexturas();
  parcheMaterial(mat, 'fondo', sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float altura; varying vec3 vFondo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFondo = vec3(position.x, altura, position.z);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vFondo; uniform float uT, uNoite, uChuvia; uniform sampler2D uLeito, uTrama;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
if (vFondo.y < -.04) {      // a beira: a herba vai clareando e deixa ver a terra húmida e os coios antes da auga
  vec2 p = vFondo.xz; float m = texture2D(uTrama, p * .047).b, m2 = texture2D(uTrama, p.yx * .19 + .4).b, q = -vFondo.y + (m - .5) * .8 + (m2 - .5) * .5;
  vec3 co = texture2D(uLeito, p * .31).rgb; co *= co; vec3 te = mix(vec3(.115, .082, .045), vec3(.17, .135, .085), m2) * (.7 + .9 * co.g);
  te = mix(te, co * 1.05, smoothstep(.45, .62, m2 + (q - .6) * .35)); te *= mix(1., .55, smoothstep(.75, 1.02, -vFondo.y));
  diffuseColor.rgb = mix(diffuseColor.rgb, te, smoothstep(.34, .6, q));
}
if (vFondo.y < -.7) {
  vec2 p = vFondo.xz; float k = smoothstep(-.7, -1.5, vFondo.y), m = texture2D(uTrama, p * .017).b, m2 = texture2D(uTrama, p.yx * .061 + .4).b;
  vec3 co = texture2D(uLeito, p * .33).rgb, c2 = texture2D(uLeito, p.yx * vec2(-.121, .121)).rgb; co *= .45 + 1.1 * c2.g;                 // dúas medidas de pedra, para que non se repita
  float ond = sin(dot(p, vec2(2.6, 4.1)) + m2 * 9. + sin(p.x * .7) * 1.2); vec3 ar = vec3(.60, .53, .39) * (.80 + .11 * ond + .28 * (co.g - .4));
  float area = smoothstep(.47, .56, m + (m2 - .5) * .35), alga = smoothstep(.5, .72, m2 + (1. - m) * .22) * smoothstep(-1.6, -2.6, vFondo.y);
  vec3 l = mix(co, ar, area * .92); l *= l * .62; l = mix(l, l * vec3(.45, .74, .26) + vec3(.004, .012, .002), alga * .8); l *= mix(1., .55, smoothstep(-2.2, -5.5, vFondo.y));
  diffuseColor.rgb = mix(diffuseColor.rgb, l, k);
  vec2 q = p * .16; float luz = min(texture2D(uTrama, q + vec2(uT * .021, uT * .012)).r, texture2D(uTrama, q * 1.13 + vec2(-uT * .017, uT * .019) + .37).r);
  diffuseColor.rgb *= 1. + (luz * luz * 5. - .12) * k * (1. - uNoite) * (1. - uChuvia * .7);
}`);
  });
}

/* ---------- pedras, herbas e peixes ---------- */
function rioInst(scene, geo, mat, L, sombra, ata = 170) {      // por treitos, para non debuxar o que non se ve
  const T = 130, m = new Map(), o = new THREE.Object3D(), c = new THREE.Color(); if (!geo.boundingSphere) geo.computeBoundingSphere(); const r0 = geo.boundingSphere.radius + geo.boundingSphere.center.length();
  for (const q of L) { const k = Math.floor(q.x / T) + ',' + Math.floor(q.z / T); if (!m.has(k)) m.set(k, []); m.get(k).push(q); }
  for (const l of m.values()) {
    const g = geo.clone(), im = new THREE.InstancedMesh(g, mat, l.length); let cx = 0, cz = 0; for (const q of l) { cx += q.x / l.length; cz += q.z / l.length; }
    let r = 0; l.forEach((q, i) => { o.position.set(q.x, q.y, q.z); o.rotation.set(q.rx || 0, q.ry || 0, 0); o.scale.set(q.sx, q.sy, q.sz || q.sx); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setHSL(...q.cor)); r = Math.max(r, Math.hypot(q.x - cx, q.z - cz) + r0 * Math.max(q.sx, q.sy)); });
    if (RELEVO.cpu) g.setAttribute('aErgue', new THREE.InstancedBufferAttribute(Float32Array.from(l, q => relW(q.x, q.z)), 1));      // para saber que pedras quedan fóra da auga
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, -3, cz), r + 3); im.receiveShadow = true; im.castShadow = !!sombra; scene.add(im);
    (RIO.trozos = RIO.trozos || []).push({ m: im, x: cx, z: cz, r, ata });
  }
}
function penedoXeo(det) {      // pedra rodada: lisa, sen facetas
  const g = new THREE.IcosahedronGeometry(1, det), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), t = new THREE.Vector3(), q = new THREE.Vector3();
  const F = w => { const k = 1 + 0.12 * Math.sin(w.x * 4 + w.z * 3) + 0.09 * Math.sin(w.y * 5 + w.x * 2.6) + 0.05 * Math.sin(w.z * 9 + w.y * 4); return w.multiplyScalar(k); };
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); t.set(Math.abs(v.z) > 0.9 ? 1 : 0, 0, Math.abs(v.z) > 0.9 ? 0 : 1).cross(v).normalize(); q.crossVectors(v, t); const e = 0.05, o = v.clone(); a.copy(o).addScaledVector(t, e).normalize(); b.copy(o).addScaledVector(q, e).normalize(); F(v); F(a).sub(v); F(b).sub(v); a.cross(b).normalize(); if (a.dot(o) < 0) a.negate(); p.setXYZ(i, v.x, v.y, v.z); n.setXYZ(i, a.x, a.y, a.z); }
  return g;
}
function polaXeo() {      // póla afundida: un tronco torto con tres garfos
  const L = [], pau = (x, y, z, ry, rx, r0, r1, l) => { const g = new THREE.CylinderGeometry(r1, r0, l, 6, 3); g.translate(0, l / 2, 0); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + Math.sin(p.getY(i) * 1.8) * 0.09); } g.computeVertexNormals(); g.rotateX(rx); g.rotateY(ry); g.translate(x, y, z); L.push(colorize(g, r0 > 0.09 ? '#6b5a40' : '#5a5236')); };
  pau(0, 0.05, -1.5, 0, 1.5, 0.15, 0.08, 3); pau(0.06, 0.12, -0.2, 0.7, 1.0, 0.07, 0.025, 1.3); pau(0, 0.16, 0.5, -0.8, 0.8, 0.06, 0.02, 1.1); pau(0.05, 0.15, 1.1, 0.4, 0.6, 0.05, 0.015, 0.7);
  return mergeGeos(L);
}
function fitaXeo(nf) {      // fitas de herba, escuras no pé e claras na punta
  const V = [], N = [], C = [], ix = [], J = 5, az = mulberry32(44);
  for (let k = 0; k < nf; k++) { const a = k / nf * 6.28 + az(), r = 0.06 + az() * 0.22, x = Math.cos(a) * r, z = Math.sin(a) * r, g = az() * 3.1, dx = Math.cos(g), dz = Math.sin(g), alto = 0.55 + az() * 0.45, W = 0.016 + az() * 0.018, o = V.length / 3;
    for (let j = 0; j <= J; j++) { const t = j / J, w = W * Math.sin(Math.PI * Math.min(0.97, 0.22 + t * 0.78)) * 1.15, y = t * alto, c = 0.35 + 0.95 * t; for (const s of [-1, 1]) { V.push(x + dx * w * s, y, z + dz * w * s); N.push(0, 0.9, 0.3); C.push(c, c, c * (1 - 0.25 * t)); } if (j) { const q = o + j * 2; ix.push(q - 2, q - 1, q, q - 1, q + 1, q); } } }
  const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', V], ['normal', N], ['color', C]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); g.setIndex(ix); g.computeBoundingSphere(); g.boundingSphere.radius += 0.9; return g;
}
/* a orela: grupos de pedras medio saídas da auga e coios soltos na terra da beira. Só o debuxo, sen colisión: son baixas */
function rioOrela(scene, Q) {
  const az = mulberry32(6607), f = appMode() ? 0.35 : Q === 'high' ? 1 : Q === 'med' ? 0.6 : 0.3, L = [];
  orelaPercorre(1.1, (x0, z0, tx, tz, s, i) => {
    const m = 0.5 + 0.5 * Math.sin(i * 0.37 + s * 2) * Math.cos(i * 0.113 + s * 5), n = az() < f ? (m > 0.72 ? 3 : m > 0.4 ? 1 : az() < 0.3 ? 1 : 0) : 0;
    for (let k = 0; k < n; k++) { const e = az(), t = 0.09 + 0.42 * e * e * e * (0.5 + m), d = (az() - 0.5) * 2.2, u = (az() - 0.5) * 1.6, x = x0 - tz * s * d + tx * u, z = z0 + tx * s * d + tz * u, y = rioFondo(x, z); if (y < -1.6 || y > -0.42 || !orelaCeibe(x, z)) continue;
      L.push({ x, y: y + t * 0.1, z, ry: az() * 6.3, rx: (az() - 0.5) * 0.5, sx: t, sy: t * (0.45 + az() * 0.35), sz: t * (0.7 + az() * 0.5), cor: [0.09 + az() * 0.05, 0.08 + az() * 0.1, 0.11 + az() * 0.13] }); }
  });
  rioInst(scene, penedoXeo(Q === 'high' && !appMode() ? 2 : 1), RIO.pedra, L, false, appMode() ? 60 : 150);      // no móbil, menos e só as de preto
}
/* ¿queda fóra do treito que toca? O da vila é o do mapa de sempre; o novo, todo o que vai por riba del */
const rioFora = (x, z, nova) => nova ? z >= MAP.minZ || foraD(x, z) > 0 : x < MAP.minX || x > MAP.maxX || z < MAP.minZ || z > MAP.maxZ;
/* vai polas dúas beiras cada `paso` metros e chama coa liña da auga: (x, z, dirección do río, lado, número) */
function orelaPercorre(paso, fn) {
  let n = 0; for (const nova of [false, true]) for (const s of [-1, 1]) for (let i = nova ? 0 : OSM.rio0; i < RIVER.length - 1; i++) {      // primeiro a vila; despois, río arriba
    const a = RIVER[i], b = RIVER[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L;
    for (let f = 0; f < L; f += paso, n++) { const w0 = lerp(RIVER_W[i], RIVER_W[i + 1], f / L), X = a[0] + tx * f, Z = a[1] + tz * f; if (rioFora(X, Z, nova)) continue;
      for (let w = w0 + 1.5; w > w0 - 6; w -= 0.4) { const x = X - tz * s * w, z = Z + tx * s * w; if (rioFondo(x, z) < XA_AUGA) { fn(x, z, tx, tz, s, n); break; } } }
  }
}
/* onde a beira é de terra: nin pontes, nin rúas, nin embarcadoiro, nin o sitio no que empeza a historia */
function orelaCeibe(x, z) {
  return !bridgeAt(x, z) && presaY(x, z, 0.6) === null && !cuberto(x, z) && !inStreet(x, z, 0.6) && !inRoad(x, z, 0.6, true) && Math.hypot(x - G.jetty.x, z - G.jetty.z) > 9 && Math.hypot(x - XA_START.x, z - XA_START.z) > 6 && !BRIDGES.some(q => Math.hypot(x - q.x, z - q.z) < q.hw + 3);
}
function florTex() {
  const L = 256, c = cnv(L, L), x = c.getContext('2d'), az = mulberry32(58); x.lineCap = 'round';
  for (let i = 0; i < 260; i++) { const a = L / 2 + (az() + az() - 1) * L * 0.42, b = L * (0.1 + az() * 0.7), g = 40 + az() * 60 | 0; if (Math.hypot(a - L / 2, (b - L / 2) * 0.9) > L * 0.44) continue; x.strokeStyle = `rgb(${g + 10},${g + 48},${g * 0.45 | 0})`; x.lineWidth = 1.5 + az() * 2.5; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + (az() - 0.5) * 24, b + 16, a + (az() - 0.5) * 26, b + 22 + az() * 26); x.stroke(); }
  for (let i = 0; i < 30; i++) { const a = L / 2 + (az() + az() - 1) * L * 0.36, b = L / 2 + (az() + az() - 1) * L * 0.36, r = 3.6 + az() * 2.6, g = az() * 6; x.fillStyle = '#f7f7ee'; for (let k = 0; k < 5; k++) { const q = g + k * 1.257; x.beginPath(); x.ellipse(a + Math.cos(q) * r, b + Math.sin(q) * r, r, r * 0.72, q, 0, 7); x.fill(); } x.fillStyle = '#e9c22c'; x.beginPath(); x.arc(a, b, r * 0.62, 0, 7); x.fill(); }
  return toTex(c, false);
}
function peixeXeo(leve) {      // corpo afiado de lombo escuro e barriga clara, con pintas, ollos e aletas
  const V = [], C = [], ix = [], n = leve ? 6 : 9, m = leve ? 6 : 8, az = mulberry32(12), tri = (P, c) => { const o = V.length / 3; for (const p of P) { V.push(...p); C.push(...c); } for (let k = 2; k < P.length; k++) ix.push(o, o + k - 1, o + k); };
  for (let i = 0; i <= n; i++) { const t = i / n, z = 0.5 - t * 0.92, r = Math.pow(Math.sin(Math.PI * Math.min(1, 0.04 + Math.pow(t, 0.72) * 0.9)), 0.8);
    for (let k = 0; k <= m; k++) { const a = k / m * Math.PI * 2, y = Math.cos(a), pinta = y > -0.1 && i > 1 && az() < 0.25 ? 0.6 : 1, c = lerp(0.95, 0.2, sstep(-0.45, 0.75, y)) * pinta; V.push(Math.sin(a) * 0.082 * r, y * (y > 0 ? 0.135 : 0.15) * r, z); C.push(c, c * lerp(1, 1.08, sstep(-0.2, 0.6, y)), c * lerp(1.02, 0.7, sstep(-0.2, 0.6, y))); if (i && k) { const q = i * (m + 1) + k, w = q - m - 1; ix.push(w - 1, q - 1, w, w, q - 1, q); } } }
  const al = [0.42, 0.4, 0.3]; tri([[0, 0.035, -0.4], [0, 0.17, -0.66], [0, 0.04, -0.57], [0, -0.04, -0.57], [0, -0.17, -0.66], [0, -0.035, -0.4]], al); tri([[0, 0.12, 0.12], [0, 0.23, -0.02], [0, 0.17, -0.12], [0, 0.1, -0.12]], al); tri([[0, -0.11, -0.12], [0, -0.19, -0.22], [0, -0.07, -0.25]], al); for (const s of [-1, 1]) { tri([[s * 0.07, -0.05, 0.24], [s * 0.17, -0.12, 0.1], [s * 0.08, -0.08, 0.13]], al);
    tri(Array.from({ length: 6 }, (_, k) => [s * 0.066, 0.035 + Math.cos(k * 1.047) * 0.022, 0.385 + Math.sin(k * 1.047) * 0.022]), [0.9, 0.8, 0.4]); tri(Array.from({ length: 6 }, (_, k) => [s * 0.07, 0.035 + Math.cos(k * 1.047) * 0.012, 0.385 + Math.sin(k * 1.047) * 0.012]), [0.01, 0.01, 0.01]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
/* os raios de sol que entran na auga: láminas brandas arredor da cámara, só ao mergullarse e de día */
function raiosDeLuz(scene, Q) {
  const n = Q === 'high' ? 22 : Q === 'med' ? 12 : 6, g = new THREE.InstancedBufferGeometry(), az = mulberry32(303); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aAz', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 3 }, az), 3)); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: RIO.U.uT, uForza: { value: 0 }, uSup: { value: XA_AUGA }, uSol: { value: new THREE.Vector2() } },
    vertexShader: `attribute vec3 aAz; uniform float uT, uSup; uniform vec2 uSol; varying vec2 vP; varying float vA;
void main(){ vec2 q = mod(aAz.xy * 26. - cameraPosition.xz, 26.) - 13.; float d = length(q); vec2 l = normalize(vec2(-q.y, q.x) + .001); float w = .3 + aAz.z * .75;
  vec3 p = vec3(cameraPosition.x + q.x, uSup, cameraPosition.z + q.y); p.y -= position.y * 5.5; p.xz += uSol * position.y * 5.5 + l * position.x * w * (.7 + position.y * .7);
  vP = position.xy; vA = smoothstep(13., 8., d) * smoothstep(1.5, 4., d) * (.55 + .45 * sin(uT * (.5 + aAz.z * .6) + aAz.x * 40.)); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: 'uniform float uForza; varying vec2 vP; varying float vA; void main(){ float b = 1. - vP.x * vP.x; gl_FragColor = vec4(vec3(.55, .85, .66) * b * b * (1. - vP.y) * smoothstep(0., .05, vP.y) * vA * uForza, 1.); }' }));
  m.frustumCulled = false; m.visible = false; m.renderOrder = 5; m.userData.noTess = true; g.userData.noTess = true; scene.add(m); return m;
}
/* a auga das pías das fontes: clara, co azulexo do fondo, a luz que baila e os aros que fan os chorros ao caer. x, z: centro do vaso */
function augaDaPia(cor, x, z, op = 0.9) {
  rioTexturas();
  const m = parcheMaterial(std({ color: cor, roughness: 0.1, transparent: true, opacity: op, envMapIntensity: 0.9 }), 'pia', sh => {
    sh.uniforms.uPia = { value: new THREE.Vector2(x, z) };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPi;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPi = (modelMatrix * vec4(position, 1.)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPi; uniform vec2 uPia; uniform sampler2D uOndas, uTrama; uniform float uT, uNoite;')
      .replace('#include <color_fragment>', `#include <color_fragment>
vec2 pD = vPi - uPia; float pR = length(pD), pL = length(vViewPosition);
vec2 pO = (texture2D(uOndas, vPi * .21 + vec2(uT * .05, uT * .031)).xy + texture2D(uOndas, vPi * .34 - vec2(uT * .043, uT * .06)).xy - 1.) * .9 + pD / max(pR, .1) * sin(pR * 5. - uT * 5.) * exp(-pR * .2) * .5;
vec2 pQ = vPi + pO * .12, pG = abs(fract(pQ * 1.6) - .5); float pX = smoothstep(.44, .5, max(pG.x, pG.y)) * smoothstep(34., 10., pL);
float pC = min(texture2D(uTrama, pQ * .24 + vec2(uT * .024, uT * .014)).r, texture2D(uTrama, pQ * .27 + vec2(-uT * .019, uT * .022)).r);
diffuseColor.rgb *= (.62 + .22 * texture2D(uTrama, floor(pQ * 1.6 + .5) * .137).b - .16 * pX) * (1. + 2.4 * pC * pC * (1. - uNoite * .7)) * (.86 + .14 * smoothstep(12., 5., pR));`)
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(normalize(vec3(pO.x, 4.5, pO.y)), 0.)).xyz);');
  });
  return m;
}
/* a tarxeta gráfica só prepara un material cando o ve por primeira vez, e no móbil iso pode parar o xogo un bo anaco ao chegar ás fontes
   ou ao mergullarse. Por iso debúxase unha vez cada auga onde non se ve: coa vila xa aberta, mentres se está no menú, e o que falte ao premer Xogar */
const QUENTA = { falta: null, t: 1.2, rt: null };
const rioAgochado = () => [...RIO.trozos.map(t => t.m), RIO.raios, RIO.peixes.im];
function rioQuentaVistas() {
  const mira = (x, y, z, a, b, c) => { camera.position.set(x, y, z); camera.lookAt(a, b, c); camera.updateMatrixWorld(); draw(); }, [lx, lz] = LAGOA.chorro;
  return [() => mira(PRAZA.x, 4, PRAZA.z + 30, PRAZA.x, 1, PRAZA.z), () => mira(lx + 24, 3, lz - 10, lx, 2, lz), () => {
    const ver = RIO.trozos.map(t => t.m.visible), an = [RIO.raios, RIO.peixes.im].map(m => [m, m.visible]), r = rioPunto(rioS(-135, 90));
    for (const t of RIO.trozos) t.m.visible = Math.hypot(t.x - r.x, t.z - r.z) - t.r < 90; for (const [m] of an) m.visible = true; mira(r.x, -2.2, r.z, r.x + r.tx * 9, -2.8, r.z + r.tz * 9);
    RIO.trozos.forEach((t, i) => { t.m.visible = ver[i]; }); for (const [m, v] of an) m.visible = v; }];
}
/* unha das vistas pendentes, nun lenzo pequeno que non se amosa */
function rioQuentaUnha() {
  if (!QUENTA.falta) { QUENTA.falta = rioQuentaVistas(); QUENTA.rt = new THREE.WebGLRenderTarget(160, 90); QUENTA.rt.texture.encoding = renderer.outputEncoding; }
  const v = QUENTA.falta.shift(); if (!v) return false;
  const p = camera.position.clone(), q = camera.quaternion.clone(); axustarVisor(); renderer.setRenderTarget(QUENTA.rt);
  try { v(); } finally { renderer.setRenderTarget(null); camera.position.copy(p); camera.quaternion.copy(q); camera.updateMatrixWorld(); }
  if (!QUENTA.falta.length) QUENTA.rt.dispose(); return true;
}
function rioQuenta(dt) { if ((QUENTA.t -= dt) < 0 && (!QUENTA.falta || QUENTA.falta.length)) { QUENTA.t = 0.6; rioQuentaUnha(); } }      // no menú, de cando en cando
function rioQuentaXa() { while (rioQuentaUnha()); }
function rioVida(scene, Q) {
  let az, rnd; const f = Q === 'high' ? 1 : Q === 'med' ? 0.6 : 0.35, pedras = [], herbas = [], polas = [], flores = [];
  // percórrese o río; en cada punto: poza (penedos), treito de herbas ou treito de coios
  for (const nova of [true, false]) { az = mulberry32(nova ? 978 : 977); rnd = mulberry32(nova ? 5814 : 5813); for (let i = 0; i < RIVER.length - 1; i++) {
    const ii = i - OSM.rio0, a = RIVER[i], b = RIVER[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, rio = Math.atan2(tx, tz);
    for (let s = 0; s < L; s += 2.2) {
      const mx = a[0] + tx * s, mz = a[1] + tz * s, w = lerp(RIVER_W[i], RIVER_W[i + 1], s / L) - 2.5; if (rioFora(mx, mz, nova)) continue;
      const poza = POZAS.some(q => Math.hypot(q.x - mx, q.z - mz) < q.r), prado = !poza && Math.sin(mx * 0.021 + mz * 0.027) > -0.1;
      const pon = (n, fn) => { for (let k = 0; k < n; k++) if (rnd() < f) { const u = (rnd() * 2 - 1) * w, v = rnd() * 2.2, x = mx - tz * u + tx * v, z = mz + tx * u + tz * v, y = rioFondo(x, z); if (y < -2 && !bridgeAt(x, z)) fn(x, y, z); } };
      pon(poza ? 1.4 : prado ? 0.3 : 1, (x, y, z) => { const t = (poza ? 0.5 + rnd() * rnd() * 1.7 : 0.25 + rnd() * 0.55); if (y + t * 0.8 < XA_AUGA - 0.5) pedras.push({ x, y: y + t * 0.12, z, ry: rnd() * 6.3, rx: (rnd() - 0.5) * 0.5, sx: t, sy: t * (0.5 + rnd() * 0.4), sz: t * (0.7 + rnd() * 0.5), cor: [0.1 + rnd() * 0.06, 0.1 + rnd() * 0.12, 0.13 + rnd() * 0.12] }); });
      if (prado) pon(5, (x, y, z) => { const t = Math.min(XA_AUGA - 0.35 - y, 0.7 + rnd() * 1.5); herbas.push({ x, y: y - 0.05, z, ry: rio + (rnd() - 0.5) * 0.9, sx: 0.8 + rnd() * 0.7, sy: t, sz: t, cor: [0.2 + rnd() * 0.1, 0.62, 0.075 + rnd() * 0.075] }); });
      else if (poza) pon(1.2, (x, y, z) => { herbas.push({ x, y: y - 0.05, z, ry: rio + (rnd() - 0.5) * 1.6, sx: 0.7, sy: 0.4 + rnd() * 0.5, cor: [0.33, 0.4, 0.07 + rnd() * 0.05] }); });
      if (az() < 0.05 * f) { const u = (az() * 2 - 1) * w * 0.8, x = mx - tz * u, z = mz + tx * u, y = rioFondo(x, z); if (y < -2.6 && !bridgeAt(x, z)) polas.push({ x, y: y + 0.06, z, ry: rio + (az() - 0.5) * 1.8, rx: (az() - 0.5) * 0.2, sx: 0.8 + az() * 0.7, sy: 0.8 + az() * 0.6, cor: [0.08, 0.1, 0.55 + az() * 0.3] }); }
      // as flores, en colonias preto das beiras; o treito da escena dos farois (z 55-170) queda limpo
      if (prado && !(mz > 55 && mz < 170) && Math.sin(s * 0.09 + ii * 1.7) > 0.45) for (let k = 0; k < 2; k++) if (az() < f) { const lado = Math.sin(ii * 2.3 + s * 0.031) > 0 ? 1 : -1, u = lado * w * (0.55 + az() * 0.45), v = az() * 2.2, x = mx - tz * u + tx * v, z = mz + tx * u + tz * v; if (riverDistRaw(x, z) < RIVER_HW - 1.6 && !bridgeAt(x, z)) flores.push({ x, y: nivelRio(x, z) + 0.012 + az() * 0.012, z, ry: rio + (az() - 0.5) * 0.7, sx: 0.9 + az() * 0.8, sy: 1, sz: 1.5 + az() * 1.5, cor: [0.2, 0.1, 0.8 + az() * 0.2] }); }
    }
  } }
  rioInst(scene, penedoXeo(Q === 'low' ? 1 : 2), RIO.pedra = parcheMaterial(std({ roughness: 0.92, color: 0xffffff }), 'penedo', sh => {      // pedra con betas e brión por riba, coa luz que baila
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vPe; varying float vPeN;${RELEVO.cpu ? ' attribute float aErgue;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvPe = (instanceMatrix * vec4(position, 1.)).xyz;${RELEVO.cpu ? ' vPe.y -= aErgue;' : ''} vPeN = normalize(mat3(instanceMatrix) * normal).y;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPe; varying float vPeN; uniform sampler2D uTrama; uniform float uT, uNoite, uChuvia;').replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 pedraSeca = diffuseColor.rgb; float a = texture2D(uTrama, vPe.xz * .3 + vPe.y * vec2(.37, .21)).b, b = texture2D(uTrama, vPe.zx * .9 + vPe.y * vec2(.8, 1.1)).g, l = min(texture2D(uTrama, vPe.xz * .16 + vec2(uT * .021, uT * .012)).r, texture2D(uTrama, vPe.xz * .18 + vec2(-uT * .017, uT * .019) + .37).r);
  diffuseColor.rgb *= .55 + .7 * a + .3 * b; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.05, .085, .022) * (.6 + b), smoothstep(.25, .8, vPeN + (a - .5) * 1.2) * .8);
  diffuseColor.rgb *= 1. + l * l * 4.5 * max(vPeN, 0.) * (1. - uNoite) * (1. - uChuvia * .7) * smoothstep(-1., -1.3, vPe.y); float s = smoothstep(-1.05, -.85, vPe.y), n = texture2D(uTrama, vPe.xz * 3.1 + vPe.y * vec2(2.3, 1.7)).b, o = texture2D(uTrama, vPe.zx * 9. + vPe.y * 7.).b; diffuseColor.rgb = mix(diffuseColor.rgb * mix(1., .6, smoothstep(-1.3, -1.05, vPe.y)), pedraSeca * (.35 + .8 * a + .5 * n) * (.6 + .8 * o), s * .85); }`);      // fóra da auga, seca e clara
  }), pedras, false);
  rioInst(scene, polaXeo(), std({ roughness: 0.95, vertexColors: true }), polas, false);
  // mata de fitas longas: van deitadas río abaixo e ondean de punta a punta
  const hm = parcheMaterial(std({ roughness: 0.75, side: THREE.DoubleSide, vertexColors: true }), 'herba', sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>
{ vec2 hp = (instanceMatrix * vec4(0., 0., 0., 1.)).xz; float hy = position.y, h2 = hy * hy, fa = hp.x * .7 + hp.y * .5 + position.x * 3.;
  transformed.z += h2 * (.75 + .16 * sin(uT * .6 + hp.x * .13 + hp.y * .17)) + sin(uT * 1.7 - hy * 4.5 + fa) * .13 * hy; transformed.x += sin(uT * 1.25 - hy * 3.6 + fa * 1.3) * .15 * hy; transformed.y -= h2 * .16; }`);
  });
  rioInst(scene, fitaXeo(Q === 'low' ? 6 : 12), hm, herbas, false);
  // herba da lama florida: tapíns que aboian, con floriñas brancas
  const fg = new THREE.PlaneGeometry(1, 1, 1, 1); fg.rotateX(-Math.PI / 2); const fm = new THREE.MeshStandardMaterial({ map: florTex(), alphaTest: 0.45, roughness: 0.8, side: THREE.DoubleSide });
  rioInst(scene, fg, fm, flores, false); RIO.raios = raiosDeLuz(scene, Q);
  // peixes: bancos que van e veñen polo seu treito e foxen se a Xacia se achega moito
  const pz = peixeXeo(Q === 'low'), nP = Q === 'high' ? 84 : Q === 'med' ? 56 : 28; pz.setAttribute('aNado', new THREE.InstancedBufferAttribute(Float32Array.from({ length: nP }, () => rnd() * 6.3), 1));
  const im = new THREE.InstancedMesh(pz, parcheMaterial(std({ roughness: 0.35, metalness: 0.15, vertexColors: true, side: THREE.DoubleSide }), 'peixe', sh => {      // o corpo ondea da cabeza á cola
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aNado; uniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float a = .5 - position.z; transformed.x += sin(uT * 8. + aNado + position.z * 4.5) * .07 * a * a; }');
  }), nP); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; scene.add(im);
  const cum = [0]; for (let i = 1; i < RIVER.length; i++) cum.push(cum[i - 1] + Math.hypot(RIVER[i][0] - RIVER[i - 1][0], RIVER[i][1] - RIVER[i - 1][1]));
  { const s0 = cum[OSM.rio0]; for (let i = 0; i < cum.length; i++) cum[i] -= s0; }      // o metro 0 é onde empezaba o río antes: río arriba van en negativo
  RIO.cum = cum; const P = [], c = new THREE.Color();
  for (let i = 0; i < nP; i++) { const b = Math.floor(i / 7); P.push({ b, u: 0, w: 0, x: 0, y: -3, z: 0, vx: 0, vy: 0, vz: 0, f: rnd() * 6.3, ox: (rnd() - 0.5) * 5, oz: (rnd() - 0.5) * 3, oy: rnd(), t: b % 3 === 0 ? 0.62 + rnd() * 0.25 : 0.3 + rnd() * 0.15, novo: true }); im.setColorAt(i, b % 3 === 0 ? c.setHSL(0.09 + rnd() * 0.03, 0.45, 0.3) : c.setHSL(0.3, 0.12, 0.3 + rnd() * 0.14)); }
  RIO.peixes = { im, P, B: Array.from({ length: Math.ceil(nP / 7) }, (_, k) => ({ s: 0, base: null, dir: k % 2 ? 1 : -1, lat: rnd() * 1.4 - 0.7 })), o: new THREE.Object3D(), agocho: true };
}
function rioPunto(s) { const C = RIO.cum; s = clamp(s, C[0], C[C.length - 1] - 0.01); let i = 1; while (i < C.length - 1 && C[i] < s) i++; const f = (s - C[i - 1]) / (C[i] - C[i - 1]), a = RIVER[i - 1], b = RIVER[i], L = C[i] - C[i - 1]; return { x: lerp(a[0], b[0], f), z: lerp(a[1], b[1], f), tx: (b[0] - a[0]) / L, tz: (b[1] - a[1]) / L, w: lerp(RIVER_W[i - 1], RIVER_W[i], f) }; }
function rioS(x, z) { let bd = 1e12, bs = 0; for (let i = 1; i < RIVER.length; i++) { const a = RIVER[i - 1], b = RIVER[i], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = (a[0] + dx * t - x) ** 2 + (a[1] + dz * t - z) ** 2; if (d < bd) { bd = d; bs = RIO.cum[i - 1] + t * (RIO.cum[i] - RIO.cum[i - 1]); } } return bs; }

function updateRio(dt) {
  const U = RIO.U, me = G.player.ped, F = RIO.peixes; U.uT.value = G.t % 3600; U.uNoite.value = G.night; U.uChuvia.value = TEMPO.chu;
  { const c = U.uRibLuz.value, d = 1 - G.night; c.copy(sun.color).multiplyScalar(sun.intensity * 0.36).add(_rc.copy(hemi.color).multiplyScalar(hemi.intensity * (0.35 + 0.35 * d))); }      // a luz que lles dá ás ribeiras reflectidas
  const molla = G.started && (XA.st === 'dive' ? me.y > -2.2 : XA.st === 'ground' && XA.agua); U.uXac.value.set(me.x, me.z, lerp(U.uXac.value.z, molla ? 0.35 + Math.min(1, (me.speed || 0) / 8) * 0.9 : 0, Math.min(1, dt * 4)), 0);
  if (RIO.trozos) for (const t of RIO.trozos) t.m.visible = Math.hypot(t.x - camera.position.x, t.z - camera.position.z) - t.r < (CAM.baixo ? Math.min(70, t.ata) : t.ata);
  if (!F) return;
  const preto = Math.abs(riverDist(me.x, me.z)) < 90; F.im.visible = preto; if (!preto || !(dt > 0)) return;
  const s0 = rioS(me.x, me.z), o = F.o, amb = Math.min(1, dt * 2.2);
  F.B.forEach((B, k) => {
    if (B.base === null || Math.abs(B.base - s0) > 95) { B.base = s0 + (k / F.B.length * 2 - 1) * 70 + 6; B.s = B.base; B.novo = true; }
    B.s += B.dir * dt * 1.1; if (Math.abs(B.s - B.base) > 13) B.dir = Math.sign(B.base - B.s); const q = rioPunto(B.s); B.q = q; B.x = q.x - q.tz * B.lat * (q.w - 5); B.z = q.z + q.tx * B.lat * (q.w - 5);
  });
  F.P.forEach((p, i) => {
    const B = F.B[p.b], q = B.q, tx = B.x + q.tx * p.ox - q.tz * p.oz, tz = B.z + q.tz * p.ox + q.tx * p.oz; if (p.novo || B.novo) { p.x = tx; p.z = tz; p.novo = false; p.y = -3; p.hy = Math.atan2(q.tx, q.tz); }
    const nivel = nivelRio(p.x, p.z), fondo = rioFondo(p.x, p.z) + 0.35, ty = clamp(lerp(fondo, nivel - 0.5, p.oy * 0.75), fondo, nivel - 0.3);
    let vx = (tx - p.x) * 0.9 + q.tx * B.dir, vz = (tz - p.z) * 0.9 + q.tz * B.dir, vy = ty - p.y; const dx = p.x - me.x, dz = p.z - me.z, d = Math.hypot(dx, dz, p.y - me.y), v = me.speed || 0, R = 1.6 + v * 0.35;
    if (d < 2.2 && XA.st === 'dive') segCriatura('peixe');
    if (d < R && d > 0.01) { const k = (1 - d / R) * 9; vx += dx / d * k; vz += dz / d * k; }
    p.vx = lerp(p.vx, vx, amb); p.vz = lerp(p.vz, vz, amb); p.vy = lerp(p.vy, vy, amb);
    let nx = p.x + p.vx * dt, nz = p.z + p.vz * dt; if (riverDist(nx, nz) > RIVER_HW - 2.5) { const r = riverNear(nx, nz), ex = r.px - nx, ez = r.pz - nz, l = Math.hypot(ex, ez) || 1; nx += ex / l * dt * 6; nz += ez / l * dt * 6; }
    p.x = nx; p.z = nz; p.y = clamp(p.y + p.vy * dt, fondo - 0.1, nivel - 0.2); const sp = Math.hypot(p.vx, p.vz); if (sp > 0.15) p.hy += angDiff(p.hy, Math.atan2(p.vx, p.vz)) * Math.min(1, dt * 6);
    p.f += dt * (6 + sp * 5); o.position.set(p.x, p.y, p.z); o.rotation.set(0, p.hy + Math.sin(p.f) * 0.09, 0); o.scale.setScalar(p.t); o.updateMatrix(); F.im.setMatrixAt(i, o.matrix);
  });
  for (const B of F.B) B.novo = false; F.im.instanceMatrix.needsUpdate = true;
}
/* baixo a auga: néboa verde, luz coada e o ceo que desaparece */
function rioAtmosfera(dt) {
  const b = CAM.baixo; if (b !== RIO.estaba) { RIO.estaba = b; sky.visible = !b; RIO.baixo = b ? 0.6 : 0; scene.background = null; }
  const R = RIO.raios, sol = (1 - G.night) * (1 - TEMPO.nub * 0.75) * (1 - TEMPO.neb * 0.6); R.visible = b && sol > 0.05; if (R.visible) { const u = R.material.uniforms; u.uForza.value = 0.2 * sol; u.uSup.value = nivelRio(camera.position.x, camera.position.z) + relH(camera.position.x, camera.position.z); u.uSol.value.set(-_sunDir.x, -_sunDir.z).multiplyScalar(0.55); }
  if (!b) return;
  RIO.baixo = lerp(RIO.baixo, 1, Math.min(1, dt * 3)); const dia = 1 - G.night * 0.8, f = clamp((-camera.position.y - 1) / 5, 0, 1);
  _rc.setRGB(0.05 * dia, lerp(0.27, 0.15, f) * dia, lerp(0.25, 0.17, f) * dia); scene.fog.color.copy(_rc); scene.fog.density = lerp(0.03, 0.062, RIO.baixo) * (segPremio('mar') ? 0.5 : 1); scene.background = scene.fog.color;
}
