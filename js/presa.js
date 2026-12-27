'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · a presa do Club Fluvial
   Segundo as fotos de Oscar: un muro baixo de beira a beira, co lombo
   en rampla escura pola que esvara a auga e unha cortiña branca ao pé.
   Está onde o regato que baixa de Rioseco se xunta co Cabe: alí corta
   OpenStreetMap a lámina de auga do río. Augas arriba o río vai máis
   alto e augas abaixo máis baixo; aos 95 m xa volve á altura de sempre.
   ========================================================== */
const PRESA = {
  x: 332.2, z: -523, dx: 0.5248, dz: 0.8512, nx: -0.8512, nz: 0.5248,      // centro, dirección da coroa e dirección da corrente
  L: 14.6, muro: 12.9, fondo: 4.2, sube: 0.55, baixa: 0.55, raio: 95,       // medio longo, onde empezan os estribos, longo da rampla, desnivel
  perfil: [[-0.35, -0.6], [0, -0.53], [0.45, -0.52], [1.3, -0.64], [2.6, -0.88], [3.9, -1.12], [4.2, -1.15]],
  s: 612,      // onde cae, en metros ao longo do río (rioS)
};
/* coordenadas da presa: u ao longo da coroa, v augas abaixo */
function presaLocal(x, z) { const a = x - PRESA.x, b = z - PRESA.z; return [a * PRESA.dx + b * PRESA.dz, a * PRESA.nx + b * PRESA.nz]; }
function presaPunto(u, v) { return [PRESA.x + PRESA.dx * u + PRESA.nx * v, PRESA.z + PRESA.dz * u + PRESA.nz * v]; }
/* altura da obra en (x, z), ou null fóra dela */
function presaY(x, z, m = 0) {
  if (Math.abs(x - PRESA.x) > 18 || Math.abs(z - PRESA.z) > 18) return null;
  const [u, v] = presaLocal(x, z), P = PRESA.perfil, n = P.length - 1; if (Math.abs(u) > PRESA.L + m || v < P[0][0] - m || v > P[n][0] + m) return null;
  if (Math.abs(u) > PRESA.muro) return 0.08; let i = 1; while (i < n && P[i][0] < v) i++;
  return lerp(P[i - 1][1], P[i][1], clamp((v - P[i - 1][0]) / (P[i][0] - P[i - 1][0]), 0, 1));
}
/* altura da superficie do Cabe: XA_AUGA en todas partes agás a carón da presa */
function nivelRio(x, z) {
  const a = x - PRESA.x, b = z - PRESA.z; if (Math.abs(a) > PRESA.raio || Math.abs(b) > PRESA.raio) return XA_AUGA;
  const k = 1 - sstep(8, PRESA.raio, Math.hypot(a, b)); return XA_AUGA + (a * PRESA.nx + b * PRESA.nz < 0.3 ? PRESA.sube : -PRESA.baixa) * k;
}
/* onde aboia o que vai pola auga: a superficie ou, ao pasar a presa, o seu lombo */
function augaY(x, z) { const p = presaY(x, z); return p === null ? nivelRio(x, z) : Math.max(p, nivelRio(x, z)); }
/* os cortes da lámina de auga: na presa van dous paralelos á coroa, un a cada altura, e o salto entre eles queda dentro da obra */
function presaCortes(S) {
  const fóra = S.map(p => { const [u, v] = presaLocal(p[0], p[1]); return Math.abs(u) < 20 && v > -2.6 && v < 5.4; }), i = fóra.indexOf(true); if (i < 0) return S;
  const corte = (u, v, w, y) => { const p = presaPunto(u, v); return [p[0], p[1], w, y, PRESA.nx, PRESA.nz]; };
  return [...S.slice(0, i), corte(0, 0.25, 13, XA_AUGA + PRESA.sube), corte(0.4, 2, 12.4, XA_AUGA - PRESA.baixa), ...S.slice(i).filter((_, k) => !fóra[i + k])];
}

/* ---------- a obra ---------- */
function buildPresa(scene) {
  const V = [], N = [], A = [], I = [], n = 40, P = [[-0.9, -5.5, 0], [-0.45, -1.1, 0], ...PRESA.perfil.map(p => [...p, 1]), [4.3, -1.2, 2], [4.4, -1.38, 2], [4.44, -1.95, 2], [4.2, -5.5, 0]];
  let s = 0; P.forEach((p, i) => {
    if (i) s += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nv = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    for (let k = 0; k <= n; k++) {
      const u = (k / n * 2 - 1) * (PRESA.muro + 0.1), on = i > 3 && i < P.length - 1 ? 0.014 * Math.sin(u * 2.3) + 0.01 * Math.sin(u * 5.1 + i) : 0, q = presaPunto(u, p[0] + on * 2); V.push(q[0], p[1] + on, q[1]); N.push(PRESA.nx * nv, ny, PRESA.nz * nv); A.push(u, s, p[2]);
      if (i && k) { const o = i * (n + 1) + k, w = o - n - 1; I.push(w - 1, w, o - 1, w, o, o - 1); }
    }
  });
  const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', V], ['normal', N], ['aPre', A]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); g.setIndex(I);
  // formigón escuro de verdín; a auga baixa por riba en fíos e rompe branca no labio
  const mat = parcheMaterial(std({ color: 0xffffff, roughness: 0.3, side: THREE.DoubleSide, envMapIntensity: 0.22 }), 'presa', sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aPre; varying vec3 vPre;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPre = aPre;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPre; uniform sampler2D uTrama; uniform float uT, uNoite;')
      .replace('#include <color_fragment>', `#include <color_fragment>
vec2 pP = vPre.xy; float pM = texture2D(uTrama, pP * vec2(.09, .16)).b, pG = texture2D(uTrama, pP * vec2(.7, .5)).b;
float pF = texture2D(uTrama, vec2(pP.x * .62, pP.y * .07 - uT * .16)).g, pF2 = texture2D(uTrama, vec2(pP.x * 1.7 + .3, pP.y * .11 - uT * .27)).g;      // fíos de auga que baixan
vec3 pC = mix(vec3(.052, .050, .040), vec3(.125, .118, .092), pG) * (.7 + .7 * pM); pC = mix(pC, vec3(.035, .055, .016), smoothstep(.5, .75, pM) * .6);
float pR = smoothstep(.5, 1., vPre.z), pL = smoothstep(1.1, 2., vPre.z), pE = pR * smoothstep(.42, .85, pF * .65 + pF2 * .5) * .34;
pE = max(pE, pL * (.62 + .38 * smoothstep(.12, .5, pF * .5 + pF2 * .6)));
diffuseColor.rgb = mix(pC, vec3(.86, .91, .9), pE);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(.38 + .25 * pF, .8, pE);');
  });
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m);
  // estribos: un muro de pedra en cada beira
  const E = []; for (const l of [-1, 1]) { const u = l * (PRESA.muro + PRESA.L) / 2, [x, z] = presaPunto(u, 1.95), q = boxGeo(PRESA.L - PRESA.muro + 0.1, 5.6, 5.1, [2, 2]); xform(q, x, 0.08 - 2.8, z, Math.atan2(PRESA.nx, PRESA.nz)); E.push(q); }
  const e = new THREE.Mesh(mergeGeos(E), std({ map: TEX.stone, normalMap: TEX.stoneN, roughness: 0.95, color: 0x9c968a })); e.receiveShadow = true; e.castShadow = true; scene.add(e);
  // a escuma ao pé da cortiña, que se desfai río abaixo
  { const V = [], U = [], I = [], nu = 24, L = [0, 0.7, 2, 4.6]; L.forEach((d, i) => { for (let k = 0; k <= nu; k++) { const u = (k / nu * 2 - 1) * (PRESA.muro - 0.1), q = presaPunto(u, 4.2 + d); V.push(q[0], nivelRio(q[0], q[1]) + 0.025, q[1]); U.push(u, d); if (i && k) { const o = i * (nu + 1) + k, w = o - nu - 1; I.push(w - 1, w, o - 1, w, o, o - 1); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); g.userData.noTess = true;
    const k = new THREE.Mesh(g, parcheMaterial(std({ color: 0xdfe8e4, roughness: 0.8, transparent: true, depthWrite: false, side: THREE.DoubleSide }), 'presaEscuma', sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vEs;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEs = uv;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vEs; uniform sampler2D uTrama; uniform float uT;').replace('#include <color_fragment>', `#include <color_fragment>
float eA = texture2D(uTrama, vEs * vec2(.33, .26) + vec2(sin(vEs.x * .8) * .03, -uT * .07)).g, eB = texture2D(uTrama, vEs * vec2(.8, .6) + vec2(.4, -uT * .12)).g, eD = 1. - vEs.y / 4.6;
diffuseColor.a = clamp(smoothstep(.95 - eD * .95, 1.15 - eD * .7, eA * .7 + eB * .5) * .92, 0., 1.) * smoothstep(0., .25, eD);`);
    })); k.renderOrder = 3; scene.add(k); }
  (G.ocosTarde = G.ocosTarde || []).push([[-15, -2], [15, -2], [15, 6.5], [-15, 6.5]].map(q => presaPunto(...q)));      // sen árbores enriba
  G.namedZones.push({ n: 'Presa do Club Fluvial', p: [[-15, -7], [15, -7], [15, 11], [-15, 11]].map(q => presaPunto(...q)) });
  (G.mapExtra = G.mapExtra || []).push([[[-13, 0], [13, 0], [13, 4], [-13, 4]].map(q => presaPunto(...q)), '#dfe9ea']);
}
