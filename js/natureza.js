'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · verde e tellados
   Copas con follas que abanan, herba e flores arredor da Xacia,
   e chemineas nos tellados. Todo instanciado: poucas chamadas.
   ========================================================== */
RIO.U.uVento = { value: 0.5 };
const VENTO_GLSL = `
{ vec3 wp = (instanceMatrix * vec4(position, 1.)).xyz; float wa = max(0., position.y - 2.5) * .02 * (.4 + uVento * 1.3);
  transformed.x += (sin(uT * 1.25 + wp.x * .13 + wp.z * .09) + .45 * sin(uT * 3.1 + wp.z * .9 + position.y)) * wa;
  transformed.z += (cos(uT * 1.05 + wp.z * .12) + .45 * sin(uT * 2.7 + wp.x * .9)) * wa * .8; }`;
/* as copas deixan de ser bólas lisas: masas de follas con luz por riba, sombra por dentro e bordo recortado */
function follaxe(mat, chave, tam, corte) {
  mat.flatShading = false;
  parcheMaterial(mat, chave, sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT, uVento; varying vec3 vFo; varying vec3 vFoC;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFo = position; vFoC = vec3(0.);\n#ifdef USE_INSTANCING\nvFoC = instanceMatrix[3].xyz;' + VENTO_GLSL + '\n#endif');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vFo; varying vec3 vFoC;
float foH(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
vec4 foCel(vec3 p){ vec3 c = floor(p), f = fract(p); float m = 9.; vec3 id = c; for (int i = 0; i < 8; i++) { vec3 g = vec3(mod(float(i), 2.), mod(floor(float(i) / 2.), 2.), floor(float(i) / 4.)) - step(f, vec3(.5)); vec3 q = c + g; vec3 o = vec3(foH(q), foH(q + 19.), foH(q + 47.)); float d = length((g + o * .7 + .15 - f) * vec3(1., 1.5, 1.)); if (d < m) { m = d; id = q; } } return vec4(id, m); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float foD = length(vViewPosition), foP = 1. - smoothstep(35., 90., foD);
vec4 foA = foCel(vFo * ${tam.toFixed(1)}); float foR = foH(foA.xyz + floor(vFoC.x)), foG = foH(floor(vFo * .9) + 5.);
diffuseColor.rgb *= mix(1., (.55 + .75 * foR) * (1.15 - .45 * smoothstep(.25, .75, foA.w)), foP) * (.86 + .28 * foG) * mix(.62, 1.18, smoothstep(2.5, 9., vFo.y));
diffuseColor.rgb *= mix(vec3(1.), vec3(1.18, 1.05, .72), foH(floor(vFoC.xzx)) * .55);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 foN = vec3(foH(foA.xyz + 3.), foH(foA.xyz + 11.), foH(foA.xyz + 29.)) - .5; normal = normalize(normal + foN * 1.05 * foP); if (${corte.toFixed(2)} > 0. && foD < 90. && abs(dot(normalize(vNormal), normalize(vViewPosition))) < ${corte.toFixed(2)} * (.35 + foR) * foP && foA.w > .28) discard; }`);
  });
  mat.needsUpdate = true;
}

/* ---------- herba e flores preto da Xacia ---------- */
const HERBA = { c: 2.5, m: null, cel: new Map(), px: 1e9, pz: 1e9 };
const _hq = [];
/* que chan está cuberto (lousas, asfalto, area, pistas...): lese das propias mallas do chan, casas de 1 m */
function mascaraChan(scene) {
  const bb = NORTE_BB || { x1: MAP.maxX, z0: MAP.minZ }, x0 = MAP.minX - 5, z0 = Math.min(MAP.minZ, bb.z0) - 5, w = Math.ceil(Math.max(MAP.maxX, bb.x1) - x0 + 5), h = Math.ceil(MAP.maxZ - z0 + 5), M = new Uint8Array(w * h), v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], I4 = new THREE.Matrix4();
  const marca = (x, z) => { const i = Math.floor(x - x0), j = Math.floor(z - z0); if (i >= 0 && j >= 0 && i < w && j < h) M[j * w + i] = 1; };
  scene.updateMatrixWorld(true);
  scene.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o === G.groundMesh || o === G.water || !o.geometry.attributes.position || [MAT.grass, MAT.parkGrass, MAT.rio, MAT.lagoa].includes(o.material)) return;
    const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count, id = o.matrixWorld.equals(I4);
    for (let k = 0; k + 2 < n; k += 3) {
      const [a, b, c] = v; for (let q = 0; q < 3; q++) { v[q].fromBufferAttribute(p, ix ? ix.getX(k + q) : k + q); if (!id) v[q].applyMatrix4(o.matrixWorld); }
      if (Math.max(a.y, b.y, c.y) - Math.min(a.y, b.y, c.y) > 0.8) continue; const cr = (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x); if (Math.abs(cr) < 0.01) continue;
      const mx = (a.x + b.x + c.x) / 3, mz = (a.z + b.z + c.z) / 3, my = (a.y + b.y + c.y) / 3, t = Math.max(0, terrainH(mx, mz)); if (my > t + 1 || my < t - 0.6) continue;
      const L = Math.max(Math.abs(b.x - a.x), Math.abs(c.x - a.x), Math.abs(c.x - b.x), Math.abs(b.z - a.z), Math.abs(c.z - a.z), Math.abs(c.z - b.z)), m = Math.max(1, Math.ceil(L / 0.8));
      for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const f = i / m, g = j / m; marca(a.x + (b.x - a.x) * f + (c.x - a.x) * g, a.z + (b.z - a.z) * f + (c.z - a.z) * g); }
    }
  });
  HERBA.mask = { M, x0, z0, w, h };
}
function cuberto(x, z) { const q = HERBA.mask; if (!q) return false; const i = Math.floor(x - q.x0), j = Math.floor(z - q.z0); return i < 0 || j < 0 || i >= q.w || j >= q.h || q.M[j * q.w + i] === 1; }
function ehHerba(x, z) {
  if (cuberto(x, z)) return false;
  if (riverDist(x, z) < RIVER_HW + 1 || inStreet(x, z, 0.5) || inRoad(x, z, 0.5, true) || trainDist(x, z) < 6) return false;
  if (groundH(x, z) > terrainH(x, z) + 0.04) return false;
  let parque = false; for (const a of HERBA.areas) if (x > a.b.x0 && x < a.b.x1 && z > a.b.z0 && z < a.b.z1 && inPoly(x, z, a.p)) { if (!a.verde) return false; parque = true; }
  if (!parque && (reservedAt(x, z) || G.monumentZones.some(q => inPoly(x, z, q)))) return false;
  for (const b of xaNear(x, z, 0.6)) { const q = b._bb; if (x > q.x0 - 0.3 && x < q.x1 + 0.3 && z > q.z0 - 0.3 && z < q.z1 + 0.3 && (b.hm || inPoly(x, z, b.poly))) return false; }
  G.colGrid.query(x, z, 0.4, _hq);
  for (const o of _hq) { if (o.off || o.base > 1) continue; if (o.k === 'c' ? Math.hypot(x - o.x, z - o.z) < o.r + 0.2 : o.k === 'b' ? x > o.x0 - 0.2 && x < o.x1 + 0.2 && z > o.z0 - 0.2 && z < o.z1 + 0.2 : (() => { const [a, b] = obbLocal(o, x, z); return Math.abs(a) < o.hx + 0.2 && Math.abs(b) < o.hz + 0.2; })()) return false; }
  return true;
}
function initHerba(scene) {
  mascaraChan(scene);
  HERBA.areas = AREAS.filter(a => a.p.length > 2 && ['park', 'grass', 'cemetery', 'wood', 'pitch', 'parking', 'plaza', 'play', 'water', 'fountain', 'platform', 'stadium'].includes(a.t)).map(a => ({ p: a.p, b: polyBox(a.p), verde: a.t === 'park' || a.t === 'grass' || a.t === 'wood' }));
  HERBA.R = Q === 'high' ? 26 : Q === 'med' ? 18 : 0; if (!HERBA.R) return;
  HERBA.por = Q === 'high' ? 13 : 7;
  const V = [], N = [], C = [], I = [], F = [];
  for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.3, x = Math.cos(a) * 0.1, z = Math.sin(a) * 0.1, dx = Math.sin(a) * 0.04, dz = -Math.cos(a) * 0.04, h = 0.6 + 0.4 * Math.sin(k * 2.7) ** 2, o = V.length / 3; V.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x * 2.4, h, z * 2.4); N.push(0, 1, 0, 0, 1, 0, 0, 1, 0); C.push(0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1.15, 1.15, 0.9); F.push(0, 0, 0); I.push(o, o + 1, o + 2); }
  { const o = V.length / 3, h = 0.95; for (let k = 0; k < 5; k++) { const a = k * 1.257; V.push(Math.cos(a) * 0.09, h + 0.03, Math.sin(a) * 0.09); N.push(0, 1, 0); C.push(1, 1, 1); F.push(1); } V.push(0, h, 0); N.push(0, 1, 0); C.push(1, 1, 1); F.push(1.5); for (let k = 0; k < 5; k++) I.push(o + 5, o + (k + 1) % 5, o + k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aFlor', new THREE.Float32BufferAttribute(F, 1)); g.setIndex(I);
  const lado = Math.ceil(HERBA.R / HERBA.c), max = Math.ceil(Math.PI * (lado + 1) ** 2) * HERBA.por;
  const cor = new THREE.InstancedBufferAttribute(new Float32Array(max), 1); cor.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aCor', cor);
  RIO.U.uCentro = { value: new THREE.Vector3(0, 0, HERBA.R) };
  const m = parcheMaterial(std({ roughness: 1, vertexColors: true, side: THREE.DoubleSide, envMapIntensity: 0.35 }), 'mata', sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aFlor, aCor; uniform float uT, uVento; uniform vec4 uXac; uniform vec3 uCentro; varying float vFlor, vCor;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
{ vec2 hp = instanceMatrix[3].xz; vFlor = aFlor; vCor = aCor; float hy = position.y * position.y;
  if (aFlor > .5 && aCor < .72) transformed *= 0.;
  transformed.x += sin(uT * 1.7 + hp.x * .5 + hp.y * .3) * .16 * hy * (.4 + uVento); transformed.z += cos(uT * 1.4 + hp.y * .5) * .12 * hy * (.4 + uVento);
  vec2 d = hp - uXac.xy; float l = length(d); transformed.xz += d / max(l, .1) * smoothstep(1.1, .2, l) * .55 * hy; transformed.y *= 1. - .5 * smoothstep(.9, .1, l);
  transformed *= smoothstep(uCentro.z, uCentro.z * .72, length(hp - uCentro.xy)); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFlor, vCor;').replace('#include <color_fragment>', `#include <color_fragment>
if (vFlor > .5) { float k = fract(vCor * 37.); diffuseColor.rgb = vFlor > 1.25 ? vec3(.8, .55, .05) : k < .4 ? vec3(.85, .85, .8) : k < .7 ? vec3(.85, .62, .06) : vec3(.45, .2, .6); }
else diffuseColor.rgb *= mix(vec3(.075, .17, .03), vec3(.17, .25, .055), fract(vCor * 13.));`);
  });
  HERBA.m = new THREE.InstancedMesh(g, m, max); HERBA.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); HERBA.m.count = 0; HERBA.m.frustumCulled = false; HERBA.m.receiveShadow = true; HERBA.m.userData.vivo = true; scene.add(HERBA.m); HERBA.cor = cor;
}
function herbaCela(i, j) {
  const k = i * 100003 + j; let L = HERBA.cel.get(k); if (L) return L;
  if (HERBA.cel.size > 4000) HERBA.cel.clear();
  L = []; const rnd = mulberry32(((i * 73856093) ^ (j * 19349663)) >>> 0), c = HERBA.c, denso = 0.35 + 0.65 * Math.abs(Math.sin(i * 0.31) * Math.cos(j * 0.27));
  for (let q = 0; q < HERBA.por; q++) { const x = (i + rnd()) * c, z = (j + rnd()) * c, s = 0.16 + rnd() * 0.24, a = rnd() * 6.28, f = rnd(); if (rnd() < denso && ehHerba(x, z)) L.push([x, Math.max(0, terrainH(x, z)) + 0.02, z, s, a, f]); }
  HERBA.cel.set(k, L); return L;
}
function updateHerba() {
  const H = HERBA; if (!H.m) return; const me = G.player.ped, alto = me.y - groundH(me.x, me.z) > 25; H.m.visible = !alto && !CAM.baixo && G.started; if (!H.m.visible) return;
  RIO.U.uCentro.value.set(me.x, me.z, H.R);
  if (Math.hypot(me.x - H.px, me.z - H.pz) < 1.5) return; H.px = me.x; H.pz = me.z;
  const c = H.c, i0 = Math.floor(me.x / c), j0 = Math.floor(me.z / c), n = Math.ceil(H.R / c), A = H.m.instanceMatrix.array, K = H.cor.array; let w = 0;
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    if (Math.hypot(i, j) > n) continue;
    for (const [x, y, z, s, a, f] of herbaCela(i0 + i, j0 + j)) { if (w >= K.length) break; const o = w * 16, co = Math.cos(a) * s, si = Math.sin(a) * s; A[o] = co; A[o + 1] = 0; A[o + 2] = -si; A[o + 3] = 0; A[o + 4] = 0; A[o + 5] = s * 1.1; A[o + 6] = 0; A[o + 7] = 0; A[o + 8] = si; A[o + 9] = 0; A[o + 10] = co; A[o + 11] = 0; A[o + 12] = x; A[o + 13] = y; A[o + 14] = z; A[o + 15] = 1; K[w++] = f; }
  }
  H.m.count = w; H.m.instanceMatrix.needsUpdate = true; H.cor.needsUpdate = true;
}

/* ---------- chemineas nos tellados de tella (con colisión de verdade) ---------- */
function buildChemineas(scene) {
  const rnd = mulberry32(9177), L = [];
  for (const b of G.buildingsList) {
    if (!b.roof || b.use === 3 || b.use === 2 || b.H < 5 || b.H > 24) continue;
    const bb = polyBox(b.poly), n = rnd() < 0.55 ? 1 : rnd() < 0.5 ? 2 : 0;
    for (let k = 0, t = 0; k < n && t < 8; t++) {
      const x = lerp(bb.x0, bb.x1, 0.2 + rnd() * 0.6), z = lerp(bb.z0, bb.z1, 0.2 + rnd() * 0.6);
      if (![[0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]].every(([a, c]) => inPoly(x + a, z + c, b.poly))) continue;
      const y = b.y0 + b.H + xaRoofH(b, x, z) + relW(b.cx, b.cz) - relW(x, z), r = minRect(b.poly), an = -r.ang; if (G.colGrid.query(x, z, 1, []).some(o => o.tag !== 'edif' && o.base + o.h > y)) continue;
      L.push({ x, y, z, an, s: 0.85 + rnd() * 0.4, k: rnd() }); addOBB(x, z, 0.36, 0.28, an, 1.75, 'cheminea', y - 0.4); k++;
    }
  }
  const g = mergeGeos([colorize(xform(boxGeo(0.7, 1.7, 0.52), 0, 0.45, 0), '#ffffff'), colorize(xform(boxGeo(0.86, 0.12, 0.68), 0, 1.32, 0), '#b8b0a4'), colorize(xform(new THREE.CylinderGeometry(0.11, 0.14, 0.34, 8), -0.17, 1.54, 0), '#c07048'), colorize(xform(new THREE.CylinderGeometry(0.11, 0.14, 0.34, 8), 0.17, 1.54, 0), '#c07048')]);
  if (!L.length) return; const m = new THREE.InstancedMesh(g, std({ vertexColors: true, roughness: 0.92, envMapIntensity: 0.35 }), L.length), o = new THREE.Object3D(), c = new THREE.Color();
  L.forEach((q, i) => { o.position.set(q.x, q.y, q.z); o.rotation.set(0, q.an, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, q.k < 0.35 ? c.setHex(0x9c5a40) : q.k < 0.75 ? c.setHex(0xd8d2c6) : c.setHex(0x9b968c)); });
  m.castShadow = m.receiveShadow = true; scene.add(m); G.nChemineas = L.length;
}
function initNatureza(scene) { follaxe(MAT.leaves, 'folla', 4.2, 0.55); follaxe(MAT.pine, 'pino', 4.6, 0.4); initHerba(scene); }
function updateNatureza(dt) {
  RIO.U.uVento.value = lerp(RIO.U.uVento.value, 0.25 + TEMPO.nub * 0.3 + TEMPO.chu * 0.55 + 0.2 * Math.sin(G.t * 0.21), Math.min(1, dt * 0.5)); updateHerba();
}
