'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · o río Cabe
   A lámina de auga (transparencia, reflexos, ondas, escuma nas
   beiras, choiva, ronsel da Xacia), o fondo con luz que baila,
   e a vida de baixo: pedras, herbas de río e bancos de peixes.
   ========================================================== */
const RIO = { U: { uT: { value: 0 }, uChuvia: { value: 0 }, uXac: { value: new THREE.Vector4(0, 0, 0, 0) }, uNoite: { value: 0 }, uChorro: { value: new THREE.Vector3(0, 0, 0) } }, peixes: null, baixo: 0 };
/* engadir código a un material sen perder o do relevo (relevo.js usa o onBeforeCompile de todos) */
function parcheMaterial(mat, chave, fn) {
  mat.onBeforeCompile = function (sh, r) { THREE.Material.prototype.onBeforeCompile.call(this, sh, r); Object.assign(sh.uniforms, RIO.U); fn(sh); };
  mat.customProgramCacheKey = function () { return chave + THREE.Material.prototype.customProgramCacheKey.call(this); };
  return mat;
}
/* altura lóxica do fondo tal como se ve (a malla do chan é máis grosa ca o cálculo) */
function rioFondo(x, z) {
  if (LAGOA.e(x, z) < LAGOA.beira) return terrainH(x, z);      // a lagoa ten malla fina propia
  const q = G.groundGrid; if (!q || !G.groundMesh) return terrainH(x, z);
  const a = G.groundMesh.geometry.attributes.position.array, gx = (x - q.x0) / q.c, gz = (z - q.z0) / q.c, i = clamp(Math.floor(gx), 0, q.n - 2), j = clamp(Math.floor(gz), 0, q.n - 2), fx = gx - i, fz = gz - j;
  const h = (ii, jj) => a[(jj * q.n + ii) * 3 + 1], c = h(i + 1, j), d = h(i, j + 1);     // cada cela son dous triángulos coa diagonal (i+1,j)-(i,j+1)
  const y = fx + fz <= 1 ? h(i, j) * (1 - fx - fz) + c * fx + d * fz : h(i + 1, j + 1) * (fx + fz - 1) + c * (1 - fz) + d * (1 - fx);
  return y - relH(x, z);
}

/* ---------- lámina de auga ---------- */
function buildRiverOSM(scene) {
  const P = [], N = [], U = [], A = [], I = [], S = [], C = 8;
  for (let i = 0; i < RIVER.length - 1; i++) { const a = RIVER[i], b = RIVER[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 5)); for (let k = 0; k < n; k++) S.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n), lerp(RIVER_W[i], RIVER_W[i + 1], k / n)]); }
  S.push([...RIVER[RIVER.length - 1], RIVER_W[RIVER_W.length - 1]]);
  let along = 0;
  for (let i = 0; i < S.length; i++) {
    const p = S[i], a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)];
    let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    if (i) along += Math.hypot(p[0] - S[i - 1][0], p[1] - S[i - 1][1]);
    const w = p[2] - 1.0;
    for (let k = 0; k <= C; k++) {
      const s = k / C * 2 - 1, x = p[0] - tz * w * s, z = p[1] + tx * w * s; P.push(x, XA_AUGA, z); N.push(0, 1, 0); U.push(x / 22, z / 22); A.push(w * (1 - Math.abs(s)), along, w * s);
      if (i && k) { const o = i * (C + 1) + k, q = o - C - 1; I.push(q - 1, q, o - 1, q, o, o - 1); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aRio', new THREE.Float32BufferAttribute(A, 3)); g.setIndex(I);
  g.userData.noTess = true;
  RIO.U.uOndas = { value: TEX.waterN };
  MAT.rio = parcheMaterial(std({ color: 0xffffff, roughness: 0.09, metalness: 0, transparent: true, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 0.4 }), 'rio', sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aRio; varying vec3 vRio; varying vec2 vXZ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRio = aRio; vXZ = position.xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vRio; varying vec2 vXZ; uniform sampler2D uOndas; uniform float uT, uChuvia, uNoite; uniform vec4 uXac; uniform vec3 uChorro;
float rH(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
vec2 rGota(vec2 p, float t){ vec2 c = floor(p), f = fract(p) - .5; float h = rH(c), k = fract(t + h); vec2 o = (vec2(rH(c + 7.), rH(c + 13.)) - .5) * .5, d = f - o; float r = length(d); return d / max(r, .02) * sin((r - k * .5) * 40.) * smoothstep(.09, 0., abs(r - k * .45)) * (1. - k); }`)
      .replace('#include <color_fragment>', `
vec2 rUV = vec2(vRio.z, vRio.y);
vec3 rN1 = texture2D(uOndas, rUV * .085 + vec2(sin(vRio.y * .05) * .06, -uT * .055)).xyz * 2. - 1.;
vec3 rN2 = texture2D(uOndas, rUV * .031 + vec2(uT * .009, -uT * .027)).xyz * 2. - 1.;
vec2 rOnda = rN1.xy * .5 + rN2.xy * .6;
if (uChuvia > .01) rOnda += (rGota(vXZ * 1.3, uT * 1.6) + rGota(vXZ * 2.1 + 3.7, uT * 1.9)) * 1.4 * uChuvia;
{ vec2 d = vXZ - uXac.xy; float r = length(d); if (r < 9.) rOnda += d / max(r, .1) * sin(r * 5. - uT * 9.) * exp(-r * .42) * uXac.z; }
{ vec2 d = vXZ - uChorro.xy; float r = length(d); if (r < 16.) rOnda = rOnda * smoothstep(-2., 14., r) + d / max(r, .1) * sin(r * 4.2 - uT * 6.) * exp(-r * .16) * .75 * uChorro.z; }
float rFondo = smoothstep(.3, 6.5, vRio.x);
diffuseColor.rgb = mix(vec3(.095, .14, .085), vec3(.018, .06, .046), rFondo);
float rEsc = texture2D(uOndas, rUV * vec2(.16, .07) + vec2(0., -uT * .05)).r * .6 + texture2D(uOndas, rUV * vec2(.33, .21) - vec2(uT * .02, uT * .07)).g * .6;
float rLag = step(vRio.y, -.5);      // a lagoa do parque leva a distancia en negativo: auga mansa e turba, sen escuma
diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.075, .085, .06), vec3(.03, .05, .042), rFondo), rLag);
float rEspuma = (1. - rLag) * smoothstep(.72, .86, rEsc + (1. - smoothstep(0., 1.5, vRio.x)) * .28 - .06) * (1. - smoothstep(.6, 2.6, vRio.x));
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .68, .64), rEspuma * .75);`)
      .replace('#include <normal_fragment_maps>', `
vec3 rNW = normalize(vec3(rOnda.x, 3.4, rOnda.y)); normal = normalize((viewMatrix * vec4(rNW, 0.)).xyz); if (!gl_FrontFacing) normal = -normal;`)
      .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `
float rF = pow(1. - clamp(abs(dot(normalize(vViewPosition), normal)), 0., 1.), 3.);
float rA = gl_FrontFacing ? mix(max(mix(.42, .8, rFondo), rLag * smoothstep(0., 1.2, vRio.x) * .84), .98, rF) : mix(.25, .9, rF);
gl_FragColor = vec4(outgoingLight + (gl_FrontFacing ? vec3(0.) : vec3(.05, .16, .15) * (1. - uNoite * .85)), max(rA, rEspuma * .9));`);
  });
  const m = new THREE.Mesh(g, MAT.rio); m.receiveShadow = true; m.renderOrder = 2; scene.add(m); G.water = m;
}
/* o fondo: area e coios en vez de herba, máis escuro canto máis fondo, coa luz do sol que tremela */
function fondoDoRio(mat) {
  RIO.U.uCoio = { value: TEX.gravel };
  parcheMaterial(mat, 'fondo', sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float altura; varying vec3 vFondo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFondo = vec3(position.x, altura, position.z);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vFondo; uniform float uT, uNoite, uChuvia; uniform sampler2D uCoio;
float fH(vec2 p){ return fract(sin(dot(p, vec2(12.7, 78.2))) * 43758.5); }
float fCoio(vec2 p){ vec2 c = floor(p), f = fract(p); float m = 1.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 g = vec2(float(i), float(j)), o = vec2(fH(c + g), fH(c + g + 31.)); m = min(m, length(g + o * .8 + .1 - f)); } return m; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
if (vFondo.y < -.7) {
  float k = smoothstep(-.7, -1.5, vFondo.y), c = fCoio(vFondo.xz * 2.3 + sin(vFondo.zx * .9) * .4), tn = .6 * texture2D(uCoio, vFondo.xz * .021).g + .4;
  vec3 area = mix(vec3(.19, .165, .10), vec3(.105, .115, .08), smoothstep(-2., -5., vFondo.y)) * (.6 + .55 * smoothstep(.6, .2, c)) * tn * (.35 + 1.5 * texture2D(uCoio, vFondo.xz * .3).rgb);
  diffuseColor.rgb = mix(diffuseColor.rgb, area, k);
  vec2 q = vFondo.xz * .8; float a = sin(q.x * 1.7 + uT * 1.1 + sin(q.y * 1.3 + uT * .7) * 1.4), b = sin(q.y * 1.9 - uT * .9 + sin(q.x * 1.5 - uT * .8) * 1.5);
  float luz = pow(1. - abs(a * .5 + b * .5), 5.); diffuseColor.rgb *= 1. + luz * 1.1 * k * (1. - uNoite) * (1. - uChuvia * .7);
}`);
  });
}

/* ---------- pedras, herbas e peixes ---------- */
function rioInst(scene, geo, mat, L, sombra) {      // por treitos, para non debuxar o que non se ve
  const T = 130, m = new Map(), o = new THREE.Object3D(), c = new THREE.Color(); if (!geo.boundingSphere) geo.computeBoundingSphere(); const r0 = geo.boundingSphere.radius + geo.boundingSphere.center.length();
  for (const q of L) { const k = Math.floor(q.x / T) + ',' + Math.floor(q.z / T); if (!m.has(k)) m.set(k, []); m.get(k).push(q); }
  for (const l of m.values()) {
    const g = geo.clone(), im = new THREE.InstancedMesh(g, mat, l.length); let cx = 0, cz = 0; for (const q of l) { cx += q.x / l.length; cz += q.z / l.length; }
    let r = 0; l.forEach((q, i) => { o.position.set(q.x, q.y, q.z); o.rotation.set(q.rx || 0, q.ry || 0, 0); o.scale.set(q.sx, q.sy, q.sz || q.sx); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setHSL(...q.cor)); r = Math.max(r, Math.hypot(q.x - cx, q.z - cz) + r0 * Math.max(q.sx, q.sy)); });
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, -3, cz), r + 3); im.receiveShadow = true; im.castShadow = !!sombra; scene.add(im);
    (RIO.trozos = RIO.trozos || []).push({ m: im, x: cx, z: cz, r });
  }
}
function rioVida(scene, Q) {
  const rnd = mulberry32(5813), f = Q === 'high' ? 1 : Q === 'med' ? 0.6 : 0.35, pedras = [], herbas = [];
  // percórrese o río; en cada punto: poza (penedos), treito de herbas ou treito de coios
  for (let i = 0; i < RIVER.length - 1; i++) {
    const a = RIVER[i], b = RIVER[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L;
    for (let s = 0; s < L; s += 2.2) {
      const mx = a[0] + tx * s, mz = a[1] + tz * s, w = lerp(RIVER_W[i], RIVER_W[i + 1], s / L) - 2.5; if (mx < MAP.minX || mx > MAP.maxX || mz < MAP.minZ || mz > MAP.maxZ) continue;
      const poza = POZAS.some(q => Math.hypot(q.x - mx, q.z - mz) < q.r), prado = !poza && Math.sin(mx * 0.021 + mz * 0.027) > -0.1;
      const pon = (n, fn) => { for (let k = 0; k < n; k++) if (rnd() < f || fn === 0) { const u = (rnd() * 2 - 1) * w, v = rnd() * 2.2, x = mx - tz * u + tx * v, z = mz + tx * u + tz * v, y = rioFondo(x, z); if (y < -2 && !bridgeAt(x, z)) fn(x, y, z); } };
      pon(poza ? 1.4 : prado ? 0.3 : 1, (x, y, z) => { const t = (poza ? 0.5 + rnd() * rnd() * 1.7 : 0.25 + rnd() * 0.55); if (y + t * 0.8 < XA_AUGA - 0.5) pedras.push({ x, y: y + t * 0.12, z, ry: rnd() * 6.3, rx: (rnd() - 0.5) * 0.5, sx: t, sy: t * (0.5 + rnd() * 0.4), sz: t * (0.7 + rnd() * 0.5), cor: [0.2 + rnd() * 0.12, 0.1 + rnd() * 0.1, 0.12 + rnd() * 0.12] }); });
      if (prado) pon(5, (x, y, z) => { const t = Math.min(XA_AUGA - 0.35 - y, 0.7 + rnd() * 1.5); herbas.push({ x, y: y - 0.05, z, ry: rnd() * 6.3, sx: 0.8 + rnd() * 0.7, sy: t, cor: [0.24 + rnd() * 0.12, 0.5, 0.18 + rnd() * 0.14] }); });
      else if (poza) pon(1.2, (x, y, z) => { herbas.push({ x, y: y - 0.05, z, ry: rnd() * 6.3, sx: 0.7, sy: 0.4 + rnd() * 0.5, cor: [0.4, 0.35, 0.16 + rnd() * 0.1] }); });
    }
  }
  const pg = new THREE.IcosahedronGeometry(1, 1); { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.13 * Math.sin(x * 5 + z * 3) + 0.1 * Math.sin(y * 7 + x * 2); p.setXYZ(i, x * k, y * k, z * k); } pg.computeVertexNormals(); }
  rioInst(scene, pg, std({ roughness: 0.9, color: 0xffffff }), pedras, false);
  // mata de 5 láminas que ondean coa corrente
  const V = [], NN = [], ix = []; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28, cx = Math.cos(a) * 0.16, cz = Math.sin(a) * 0.16, dx = Math.sin(a * 1.7) * 0.045, dz = Math.cos(a * 1.7) * 0.045, o = V.length / 3; for (let j = 0; j <= 4; j++) { const y = j / 4 * (0.75 + 0.25 * Math.sin(k * 2.3)), w = 1 - j / 4.4; V.push(cx - dx * w + cx * y * 0.9, y, cz - dz * w + cz * y * 0.9, cx + dx * w + cx * y * 0.9, y, cz + dz * w + cz * y * 0.9); NN.push(0, 1, 0, 0, 1, 0); if (j) { const q = o + j * 2; ix.push(q - 2, q - 1, q, q - 1, q + 1, q); } } }
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); hg.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); hg.setIndex(ix);
  const hm = parcheMaterial(std({ roughness: 0.8, side: THREE.DoubleSide }), 'herba', sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; uniform vec4 uXac;').replace('#include <begin_vertex>', `#include <begin_vertex>
{ vec2 hp = (instanceMatrix * vec4(0., 0., 0., 1.)).xz; float hy = position.y * position.y; transformed.x += (sin(uT * 1.3 + hp.x * .7 + position.y * 2.) * .22 + .12) * hy; transformed.z += cos(uT * 1.1 + hp.y * .6 + position.y * 2.) * .18 * hy; }`);
  });
  rioInst(scene, hg, hm, herbas, false);
  // peixes: bancos que van e veñen polo seu treito e foxen se a Xacia se achega moito
  const g1 = new THREE.SphereGeometry(0.5, 7, 5); g1.scale(0.2, 0.36, 1); { const p = g1.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z < 0) p.setX(i, p.getX(i) * (1 + z * 0.9)), p.setY(i, p.getY(i) * (1 + z * 0.9)); } }
  const cola = new THREE.BufferGeometry(); cola.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.42, 0, 0.2, -0.72, 0, -0.2, -0.72, 0, 0, -0.42, 0, -0.2, -0.72, 0, 0.2, -0.72], 3)); cola.setAttribute('normal', new THREE.Float32BufferAttribute([1, 0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0], 3)); cola.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2));
  const pz = mergeGeos([g1, cola]), nP = Q === 'high' ? 84 : Q === 'med' ? 56 : 28;
  const im = new THREE.InstancedMesh(pz, std({ roughness: 0.55 }), nP); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; scene.add(im);
  const cum = [0]; for (let i = 1; i < RIVER.length; i++) cum.push(cum[i - 1] + Math.hypot(RIVER[i][0] - RIVER[i - 1][0], RIVER[i][1] - RIVER[i - 1][1]));
  RIO.cum = cum; const P = [], c = new THREE.Color();
  for (let i = 0; i < nP; i++) { const b = Math.floor(i / 7); P.push({ b, u: 0, w: 0, x: 0, y: -3, z: 0, vx: 0, vy: 0, vz: 0, f: rnd() * 6.3, ox: (rnd() - 0.5) * 5, oz: (rnd() - 0.5) * 3, oy: rnd(), t: b % 3 === 0 ? 0.62 + rnd() * 0.25 : 0.3 + rnd() * 0.15, novo: true }); im.setColorAt(i, b % 3 === 0 ? c.setHSL(0.09 + rnd() * 0.03, 0.4, 0.17) : c.setHSL(0.42, 0.14, 0.2 + rnd() * 0.12)); }
  RIO.peixes = { im, P, B: Array.from({ length: Math.ceil(nP / 7) }, (_, k) => ({ s: 0, base: null, dir: k % 2 ? 1 : -1, lat: rnd() * 1.4 - 0.7 })), o: new THREE.Object3D(), agocho: true };
}
function rioPunto(s) { const C = RIO.cum; s = clamp(s, 0, C[C.length - 1] - 0.01); let i = 1; while (i < C.length - 1 && C[i] < s) i++; const f = (s - C[i - 1]) / (C[i] - C[i - 1]), a = RIVER[i - 1], b = RIVER[i], L = C[i] - C[i - 1]; return { x: lerp(a[0], b[0], f), z: lerp(a[1], b[1], f), tx: (b[0] - a[0]) / L, tz: (b[1] - a[1]) / L, w: lerp(RIVER_W[i - 1], RIVER_W[i], f) }; }
function rioS(x, z) { let bd = 1e12, bs = 0; for (let i = 1; i < RIVER.length; i++) { const a = RIVER[i - 1], b = RIVER[i], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = (a[0] + dx * t - x) ** 2 + (a[1] + dz * t - z) ** 2; if (d < bd) { bd = d; bs = RIO.cum[i - 1] + t * (RIO.cum[i] - RIO.cum[i - 1]); } } return bs; }

function updateRio(dt) {
  const U = RIO.U, me = G.player.ped, F = RIO.peixes; U.uT.value = G.t % 3600; U.uNoite.value = G.night; U.uChuvia.value = TEMPO.chu;
  const molla = G.started && (XA.st === 'dive' ? me.y > -2.2 : XA.st === 'ground' && XA.agua); U.uXac.value.set(me.x, me.z, lerp(U.uXac.value.z, molla ? 0.35 + Math.min(1, (me.speed || 0) / 8) * 0.9 : 0, Math.min(1, dt * 4)), 0);
  if (RIO.trozos) for (const t of RIO.trozos) t.m.visible = Math.hypot(t.x - camera.position.x, t.z - camera.position.z) - t.r < (CAM.baixo ? 70 : 90);
  if (!F) return;
  const preto = Math.abs(riverDist(me.x, me.z)) < 90; F.im.visible = preto; if (!preto || !(dt > 0)) return;
  const s0 = rioS(me.x, me.z), o = F.o, amb = Math.min(1, dt * 2.2);
  F.B.forEach((B, k) => {
    if (B.base === null || Math.abs(B.base - s0) > 95) { B.base = s0 + (k / F.B.length * 2 - 1) * 70 + 6; B.s = B.base; B.novo = true; }
    B.s += B.dir * dt * 1.1; if (Math.abs(B.s - B.base) > 13) B.dir = Math.sign(B.base - B.s); const q = rioPunto(B.s); B.q = q; B.x = q.x - q.tz * B.lat * (q.w - 5); B.z = q.z + q.tx * B.lat * (q.w - 5);
  });
  F.P.forEach((p, i) => {
    const B = F.B[p.b], q = B.q, tx = B.x + q.tx * p.ox - q.tz * p.oz, tz = B.z + q.tz * p.ox + q.tx * p.oz; if (p.novo || B.novo) { p.x = tx; p.z = tz; p.novo = false; p.y = -3; p.hy = Math.atan2(q.tx, q.tz); }
    const fondo = rioFondo(p.x, p.z) + 0.35, ty = clamp(lerp(fondo, XA_AUGA - 0.5, p.oy * 0.75), fondo, XA_AUGA - 0.3);
    let vx = (tx - p.x) * 0.9 + q.tx * B.dir, vz = (tz - p.z) * 0.9 + q.tz * B.dir, vy = ty - p.y; const dx = p.x - me.x, dz = p.z - me.z, d = Math.hypot(dx, dz, p.y - me.y), v = me.speed || 0, R = 1.6 + v * 0.35;
    if (d < 2.2 && XA.st === 'dive') segCriatura('peixe');
    if (d < R && d > 0.01) { const k = (1 - d / R) * 9; vx += dx / d * k; vz += dz / d * k; }
    p.vx = lerp(p.vx, vx, amb); p.vz = lerp(p.vz, vz, amb); p.vy = lerp(p.vy, vy, amb);
    let nx = p.x + p.vx * dt, nz = p.z + p.vz * dt; if (riverDist(nx, nz) > RIVER_HW - 2.5) { const r = riverNear(nx, nz), ex = r.px - nx, ez = r.pz - nz, l = Math.hypot(ex, ez) || 1; nx += ex / l * dt * 6; nz += ez / l * dt * 6; }
    p.x = nx; p.z = nz; p.y = clamp(p.y + p.vy * dt, fondo - 0.1, XA_AUGA - 0.2); const sp = Math.hypot(p.vx, p.vz); if (sp > 0.15) p.hy += angDiff(p.hy, Math.atan2(p.vx, p.vz)) * Math.min(1, dt * 6);
    p.f += dt * (6 + sp * 5); o.position.set(p.x, p.y, p.z); o.rotation.set(0, p.hy + Math.sin(p.f) * 0.22, 0); o.scale.setScalar(p.t); o.updateMatrix(); F.im.setMatrixAt(i, o.matrix);
  });
  for (const B of F.B) B.novo = false; F.im.instanceMatrix.needsUpdate = true;
}
/* baixo a auga: néboa verde, luz coada e o ceo que desaparece */
const _rc = new THREE.Color();
function rioAtmosfera(dt) {
  const b = CAM.baixo; if (b !== RIO.estaba) { RIO.estaba = b; sky.visible = !b; RIO.baixo = b ? 0.6 : 0; scene.background = null; }
  if (!b) return;
  RIO.baixo = lerp(RIO.baixo, 1, Math.min(1, dt * 3)); const dia = 1 - G.night * 0.8, f = clamp((-camera.position.y - 1) / 5, 0, 1);
  _rc.setRGB(0.05 * dia, lerp(0.27, 0.15, f) * dia, lerp(0.25, 0.17, f) * dia); scene.fog.color.copy(_rc); scene.fog.density = lerp(0.03, 0.062, RIO.baixo) * (segPremio('mar') ? 0.5 : 1); scene.background = scene.fog.color;
}
