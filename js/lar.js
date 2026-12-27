'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · a vida das casas
   As fiestras acéndense e apáganse por quendas, as persianas baixan pola noite e soben pola mañá, hai roupa tendida que move
   o vento e fume nas chemineas cando refresca. Faino todo a tarxeta gráfica: cada cousa é unha soa malla e o xogo só lle di a hora.
   Os sitios apúntaos casaParede (js/casas.js) e buildChemineas (js/natureza.js) mentres se ergue a vila; aquí non se usa R().
   ========================================================== */
const LAR = { zonas: [], t: 0, persianas: [], tendais: [], chemineas: [], U: { uLarH: { value: 19 }, uFumeF: { value: 0 } },
  /* canta luz teñen as fiestras de cada quenda: 0 ningunha, 1 tendas, 2 bares, 3 a 7 casas */
  luz: { value: new Float32Array(8) } };
/* cada quenda das casas: [a partir de canta escuridade acende, hora de apagar, hora de erguerse (ou 0)] */
const LAR_QUENDAS = [null, [0.05, 21.6, 0], [0.1, 25.4, 0], [0.12, 23.2, 7.2], [0.34, 23.9, 0], [0.56, 24.6, 6.6], [0.75, 26.6, 0], [0.22, 22.6, 5.9]];
/* a quenda dunha fiestra que garda luz, segundo un número de 0 a 1 */
const larQuenda = q => 3 + Math.floor(q * 4.999);
/* unha persiana de lamas: centro do van, a parede e canto vai baixada de día */
function larPersiana(X, c, y, w, h, per, q) { const p = X.pt(c, 0.035); LAR.persianas.push({ x: p[0], z: p[1], y: y + h, w, h, per, q, yaw: Math.atan2(X.ox, X.oz), cx: X.cx, cz: X.cz }); }
function larTendal(X, c, y, w, q) { const p = X.pt(c, 0.36); LAR.tendais.push({ x: p[0], z: p[1], y, w, q, yaw: Math.atan2(X.ox, X.oz), cx: X.cx, cz: X.cz }); }

const LAR_ROUPA = ['#f2efe6', '#f2efe6', '#e9e4d6', '#7fa3bd', '#b8473c', '#2f4560', '#d9b45c', '#8a9a6a', '#d59aa6', '#4a4a52', '#cfd8dc'];
function* larConstrue(scene) {
  const o = new THREE.Object3D(), c = new THREE.Color(), alto = q => q.cx === undefined ? 0 : relW(q.cx, q.cz) - relW(q.x, q.z);
  // por zonas de 160 m: só se debuxan as que están preto e diante (LAR.zonas, updateLar)
  const zonas = L => { const Z = new Map(); for (const q of L) { const k = Math.floor(q.x / 160) + ',' + Math.floor(q.z / 160); let l = Z.get(k); if (!l) Z.set(k, l = []); l.push(q); } return [...Z.values()]; };
  const malla = (g, m, n, L, ata) => { const M = new THREE.InstancedMesh(g, m, n), x0 = Math.min(...L.map(q => q.x)), x1 = Math.max(...L.map(q => q.x)), z0 = Math.min(...L.map(q => q.z)), z1 = Math.max(...L.map(q => q.z)), y1 = Math.max(...L.map(q => q.y)), x = (x0 + x1) / 2, z = (z0 + z1) / 2, r = Math.hypot(x1 - x0, z1 - z0) / 2 + 2;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, y1 / 2 + relH(x, z), z), r + y1 / 2 + 14); M.receiveShadow = true; M.visible = false; scene.add(M); LAR.zonas.push({ M, x, z, r: r + ata }); return M; };
  const copia = g => { const n = new THREE.BufferGeometry(); for (const k in g.attributes) n.setAttribute(k, g.attributes[k]); n.setIndex(g.index); return n; };
  if (LAR.persianas.length) {
    const g0 = new THREE.PlaneGeometry(1, 1); g0.translate(0, -0.5, 0);
    const m = parcheMaterial(std({ roughness: 0.75, envMapIntensity: 0.3 }), 'persiana', sh => {
      Object.assign(sh.uniforms, LAR.U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aPer; uniform float uLarH; varying float vLama;').replace('#include <begin_vertex>', `#include <begin_vertex>
{ float hb = uLarH < 12. ? uLarH + 24. : uLarH, ba = 20.8 + aPer.y * 3.4, su = 31. + fract(aPer.y * 7.3) * 2.6, k = smoothstep(ba, ba + .09, hb) * (1. - smoothstep(su, su + .09, hb));
  float d = distance((modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xyz, cameraPosition), cub = mix(aPer.x, 1., k) * (1. - smoothstep(95., 140., d)); transformed.y *= cub; vLama = position.y * cub * aPer.z; }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLama;').replace('#include <color_fragment>', '#include <color_fragment>\n{ float l = fract(vLama / .055); diffuseColor.rgb *= .8 + .2 * smoothstep(0., .25, l) - .16 * smoothstep(.86, 1., l); }');
    });
    for (const L of zonas(LAR.persianas)) { const g = copia(g0), a = new Float32Array(L.length * 3); L.forEach((q, i) => { a[i * 3] = q.per; a[i * 3 + 1] = q.q; a[i * 3 + 2] = q.h; }); g.setAttribute('aPer', new THREE.InstancedBufferAttribute(a, 3));
      const M = malla(g, m, L.length, L, 142); L.forEach((q, i) => { o.position.set(q.x, q.y + alto(q), q.z); o.rotation.set(0, q.yaw, 0); o.scale.set(q.w, q.h, 1); o.updateMatrix(); M.setMatrixAt(i, o.matrix); M.setColorAt(i, c.set(['#e6e3da', '#d8d5ca', '#8d8f90', '#6a4f38'][Math.floor(q.q * 37) % 4])); }); } LAR.nP = LAR.persianas.length; LAR.persianas.length = 0; yield 'persianas';
  }
  if (LAR.tendais.length) {
    const roupa = L => { const P = []; for (const q of L) { let u = -q.w / 2 + 0.1, k = 0; while (u < q.w / 2 - 0.25) { const r = cenHash(q.x * 3.1 + k, q.z * 1.7, 61), t = Math.floor(cenHash(q.z + k * 2.3, q.x, 62) * 4), w = [0.42, 0.3, 0.62, 0.2][t], h = [0.55, 0.72, 0.8, 0.26][t]; if (u + w > q.w / 2) break; P.push({ q, u: u + w / 2, w, h, r, t }); u += w + 0.05 + r * 0.08; k++; } } return P; };
    const g0 = new THREE.PlaneGeometry(1, 1, 2, 4); g0.translate(0, -0.5, 0); { const n = g0.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 0.35, 0.94); }
    const m = parcheMaterial(std({ roughness: 0.95, side: THREE.DoubleSide, envMapIntensity: 0.3 }), 'tendal', sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; uniform float uVento;').replace('#include <begin_vertex>', `#include <begin_vertex>
{ vec3 cT = (modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xyz; float f = uT * (1.6 + uVento) + cT.x * 1.7 + cT.z * 1.3 + position.x * 1.4, b = position.y * position.y; transformed.z += b * uVento * (.16 + .2 * sin(f) + .07 * sin(f * 2.3)); transformed.x += b * .06 * sin(f * .7); transformed *= smoothstep(210., 170., distance(cT, cameraPosition)); }`); });
    const mf = std({ color: 0xd8d8d2, roughness: 0.6 }), gf = boxGeo(1, 1, 1); LAR.nR = 0;
    for (const L of zonas(LAR.tendais)) { const P = roupa(L), M = malla(copia(g0), m, Math.max(1, P.length), L, 210); M.count = P.length; LAR.nR += P.length;
    P.forEach((p, i) => { const q = p.q, s = Math.sin(q.yaw), k = Math.cos(q.yaw), y = q.y + alto(q); o.position.set(q.x + k * p.u, y, q.z - s * p.u); o.rotation.set(0, q.yaw, 0); o.scale.set(p.w, p.h, 1); o.updateMatrix(); M.setMatrixAt(i, o.matrix); M.setColorAt(i, c.set(LAR_ROUPA[Math.floor(p.r * LAR_ROUPA.length)])); });
    const F = malla(copia(gf), mf, L.length * 3, L, 120); let i = 0;
    for (const q of L) { const s = Math.sin(q.yaw), k = Math.cos(q.yaw), y = q.y + alto(q); o.rotation.set(0, q.yaw, 0); o.position.set(q.x, y + 0.005, q.z); o.scale.set(q.w, 0.014, 0.014); o.updateMatrix(); F.setMatrixAt(i++, o.matrix); for (const l of [-1, 1]) { o.position.set(q.x + k * l * q.w / 2 - s * 0.17, y, q.z - s * l * q.w / 2 - k * 0.17); o.scale.set(0.025, 0.025, 0.36); o.updateMatrix(); F.setMatrixAt(i++, o.matrix); } } }
    LAR.nT = LAR.tendais.length; LAR.tendais.length = 0; yield 'roupa tendida';
  }
  // fume: unhas poucas nubes por cheminea que soben, medran e se desfán
  { const L = LAR.chemineas.filter(q => q.k < 0.42 || q.k > 0.86).slice(0, Q === 'high' ? 260 : Q === 'med' ? 180 : 90), n = 5; if (!L.length) return;
    const b = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(), a = new Float32Array(L.length * n * 4); g.setAttribute('position', b.attributes.position); g.setIndex(b.index);
    L.forEach((q, i) => { for (let k = 0; k < n; k++) a.set([q.x, q.y + 1.75 + relH(q.x, q.z), q.z, k / n + q.k * 9], (i * n + k) * 4); }); g.setAttribute('aCh', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = L.length * n;
    const m = LAR.fume = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: RIO.U.uT, uVento: RIO.U.uVento, uFumeF: LAR.U.uFumeF, uCor: { value: new THREE.Color() } },
      vertexShader: `attribute vec4 aCh; uniform float uT; uniform float uVento; uniform float uFumeF; varying vec2 vP; varying float vA;
void main(){ float t = fract(uT * .085 + aCh.w), d = distance(aCh.xyz, cameraPosition), ve = smoothstep(270., 190., d) * smoothstep(2., 7., d) * step(.01, uFumeF);
  vec3 c = aCh.xyz + vec3((.5 + uVento * 3.) * t * t + sin(aCh.w * 40. + t * 5.) * .16 * t, t * 4.2, (.3 + uVento * 1.6) * t * t); float s = (.28 + t * 1.5) * ve;
  vP = position.xy * 2.; vA = uFumeF * ve * smoothstep(0., .12, t) * (1. - t) * (1. - t); vec4 q = viewMatrix * vec4(c, 1.); q.xy += position.xy * s; gl_Position = projectionMatrix * q; }`,
      fragmentShader: 'uniform vec3 uCor; varying vec2 vP; varying float vA; void main(){ float r = dot(vP, vP); if (r > 1.) discard; gl_FragColor = vec4(uCor, vA * (1. - r) * (1. - r) * .55); }' }));
    m.frustumCulled = false; m.renderOrder = 4; m.visible = false; scene.add(m); LAR.nF = L.length; LAR.chemineas.length = 0; yield 'fume';
  }
}
/* cada fotograma: só di a hora ás mallas */
function updateLar() {
  if (LAR.zonas.length && (LAR.t = (LAR.t + 1) % 12) === 0) { const c = camera.position; for (const q of LAR.zonas) q.M.visible = Math.hypot(q.x - c.x, q.z - c.z) < q.r; }
  const h = G.hour; LAR.U.uLarH.value = h; const hn = h < 12 ? h + 24 : h, V = LAR.luz.value;
  for (let k = 1; k < 8; k++) { const [s, ap, er] = LAR_QUENDAS[k], noite = sstep(s, s + 0.12, G.luces) * (1 - sstep(ap, ap + 0.06, hn)), mañá = er ? sstep(er, er + 0.05, h) * (h < 12 ? 1 : 0) : 0; V[k] = Math.max(noite, mañá, k === 1 ? 0.22 : 0); }
  if (LAR.fume) { const f = (h > 17.5 || h < 1 ? 1 : h > 6 && h < 11 ? 0.8 : h < 6 ? 0.25 : 0.35) * (1 - TEMPO.chu * 0.4), U = LAR.fume.material.uniforms; U.uFumeF.value = lerp(U.uFumeF.value, f, 0.02); LAR.fume.visible = !CAM.baixo; U.uCor.value.setRGB(0.82, 0.83, 0.86).multiplyScalar(lerp(1, 0.2, G.night)); }
}
