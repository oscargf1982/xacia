'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · calidade Mínima, para móbiles modestos
   É a Baixa (Q segue valendo 'low': a mesma vila, os mesmos sitios e a mesma historia) quitándolle o que máis custa nun móbil frouxo:
   · a néboa está máis preto e o que queda detrás non se debuxa: preparar cada debuxo é o que máis traballo lle dá ao procesador;
   · o chan vai en cachos, e só se debuxan os que se ven;
   · paredes sen relevo pintado, texturas á metade e menos memoria gráfica;
   · menos paseantes e coches, e o minimapa refaise un fotograma si e outro non.
   Os aros, sinais e guías da historia (materiais sen néboa) seguen véndose de lonxe.
   ========================================================== */
const MINIMA = { on: false, AUTO: 'xaciacabe_q_auto', tope: 160, cacho: 250, anxo: 110, vecinos: 60,
  QS: { pr: 0.7, peds: 14, mais: 4, traffic: 5, parked: 8, rain: 400, neboa: 0.0062, lonxe: 280 } };
/* canto se ve de lonxe un obxecto pequeno, segundo o seu raio */
const minimaLonxe = r => Math.max(110 + r * 10, 90 + r * 26);

/* a calidade da primeira vez, segundo a tarxeta gráfica que di ter o móbil. As que non se coñecen quedan como estaban: se van amodo, xa se verá xogando (minimaAmodo) */
const MINIMA_FROUXAS = /Adreno \(TM\) ([1-5]\d\d|6[0-2]\d|70\d|710)\b|Mali-(4\d\d|T\d+|G3\d|G5\d)\b|PowerVR (Rogue|SGX)/i, MINIMA_XUSTAS = /Adreno \(TM\) (6[34]\d|72\d)L?\b|Mali-G(6\d|7[0-2])\b/i;
function minimaGrafica() {
  try {
    const gl = document.createElement('canvas').getContext('webgl'), e = gl.getExtension('WEBGL_debug_renderer_info'), n = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    const s = gl.getExtension('WEBGL_lose_context'); if (s) s.loseContext(); return n;
  } catch (e) { return ''; }
}
function minimaDetecta(sempre) {
  const n = minimaGrafica(); if (MINIMA_FROUXAS.test(n) || (navigator.deviceMemory && navigator.deviceMemory <= 3)) return 'min';
  return MINIMA_XUSTAS.test(n) ? 'low' : sempre;
}
/* vai amodo de seguido: dise que calidade probar. A quen nunca escolleu ningunha, a seguinte vez ábreselle xa con ela */
function minimaAmodo() {
  const menos = { high: 'med', med: 'low', low: 'min' }[Q]; if (MINIMA.on || !menos) return;
  let escolleu = 1; try { escolleu = localStorage.getItem(QUALITY_KEY); } catch (e) { }
  if (!escolleu) memPon(MINIMA.AUTO, menos);
  toast(escolleu ? 'Vai amodo? En Pausa, Opcións, proba a calidade ' + { med: 'media', low: 'baixa', min: 'mínima' }[menos] : 'O xogo vai amodo neste aparello. A próxima vez abrirase máis lixeiro', 7);
}

/* o chan é unha soa peza de 180.000 triángulos: aquí repártese en cachos que comparten os mesmos vértices */
function minimaChan() {
  const M = G.groundMesh, g = M.geometry, I = g.index && g.index.array, P = g.attributes.position.array; if (!I || !I.length || !P.length) return;
  const L = new Map(), T = MINIMA.cacho;
  for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, k = Math.floor(P[a] / T) + ',' + Math.floor(P[a + 2] / T); let l = L.get(k); if (!l) L.set(k, l = []); l.push(I[i], I[i + 1], I[i + 2]); }
  const c = new THREE.Box3(), v = new THREE.Vector3();
  for (const l of L.values()) {
    const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new THREE.BufferAttribute(new Uint32Array(l), 1)); q.userData = g.userData;
    c.makeEmpty(); for (const i of l) c.expandByPoint(v.fromArray(P, i * 3)); q.boundingBox = c.clone(); q.boundingSphere = c.getBoundingSphere(new THREE.Sphere());
    const m = new THREE.Mesh(q, M.material); m.receiveShadow = M.receiveShadow; m.renderOrder = M.renderOrder; scene.add(m);
  }
  M.visible = false; MINIMA.cachos = L.size;
  // máis aló dos cachos, un chan liso que é todo néboa: sen el, desde o alto víase un oco branco antes dos montes
  const f = new THREE.Mesh(new THREE.PlaneGeometry(6400, 6400), new THREE.MeshBasicMaterial({ color: 0 })); f.rotation.x = -Math.PI / 2; f.position.set((MAP.minX + MAP.maxX) / 2, -12, (MAP.minZ + MAP.maxZ) / 2); f.frustumCulled = false; scene.add(f);
}
/* as travesas da vía son miles de copias nunha soa peza que se debuxaba sempre enteira: tamén por cachos */
function minimaTravesas() {
  const m = new THREE.Matrix4(), T = MINIMA.cacho, c = new THREE.Box3(), v = new THREE.Vector3();
  const F = []; scene.updateMatrixWorld(); scene.traverse(o => { if (o.isInstancedMesh && o.material === MAT.concrete && o.count > 200) F.push(o); });
  for (const o of F) {
    const L = new Map(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); const k = Math.floor(m.elements[12] / T) + ',' + Math.floor(m.elements[14] / T); let l = L.get(k); if (!l) L.set(k, l = []); l.push(m.clone()); }
    const b = o.geometry;
    for (const l of L.values()) {
      const g = new THREE.BufferGeometry(); for (const k in b.attributes) g.setAttribute(k, b.attributes[k]); g.setIndex(b.index); g.userData = b.userData;
      c.makeEmpty(); for (const q of l) c.expandByPoint(v.setFromMatrixPosition(q)); g.boundingSphere = c.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 2;
      const n = new THREE.InstancedMesh(g, o.material, l.length); l.forEach((q, i) => n.setMatrixAt(i, q)); n.receiveShadow = o.receiveShadow; n.frustumCulled = true; scene.add(n);
    }
    o.visible = false;
  }
}

/* A escena ten uns tres mil obxectos, e só mirar un por un cales se ven xa lle leva tempo a un procesador frouxo. Aquí lévase unha lista curta cos que están
   ao alcance, que se refai cada poucos metros; os que non se moven e quedan lonxe nin se miran. Os grupos grandes e quietos (museo, estación) van enteiros */
const MINI_L = { L: null, x: 0, z: 0, n: -1, c: 0, t: 0, grupos: null }, MINI_MARXE = 20;
function minimaGrupos() {
  const b = new THREE.Box3(), v = new THREE.Vector3(), M = MINI_L.grupos = new Map(); scene.updateMatrixWorld();
  for (const o of scene.children) {
    if (!o.children.length || o === ANXO.g || o === XAM.root || (world.train && Object.values(world.train).includes(o)) || world.vehicles.some(q => q.root === o)) continue;
    b.setFromObject(o); b.getSize(v); if (!(Math.hypot(v.x, v.z) > 15) || !(v.x + v.z < 1500)) continue;
    M.set(o, { e: b.getBoundingSphere(new THREE.Sphere()), p: o.position.clone() });
  }
}
function minimaLista() {
  const c = camera.position, S = MINI_L, E = scene.children; if (!S.grupos) minimaGrupos();
  if (S.L && S.n === QUIETO.n && S.c === E.length && Math.hypot(c.x - S.x, c.z - S.z) < MINI_MARXE && G.t - S.t < 2 && G.t >= S.t) return S.L;
  S.n = QUIETO.n; S.c = E.length; S.x = c.x; S.z = c.z; S.t = G.t; const L = S.L = [], lonxe = QS.lonxe * 1.4 + MINI_MARXE;
  for (const o of E) {
    const g = S.grupos.get(o); o.minimaFora = false;
    if (g) { if (!g.p.equals(o.position)) S.grupos.delete(o); else if (Math.hypot(g.e.center.x - c.x, g.e.center.z - c.z) - g.e.radius > lonxe) { o.minimaFora = true; continue; } }
    else if (o.quieto && o.frustumCulled && !(o.material && o.material.fog === false)) {
      const e = o.geometry.boundingSphere; if (e) { const d = Math.hypot(e.center.x - c.x, e.center.z - c.z);
        if (d - e.radius > (o.material === MAT.verdeLonxe ? lonxe : QS.lonxe + MINI_MARXE) || (e.radius < 14 && !o.isInstancedMesh && d > minimaLonxe(e.radius) + MINI_MARXE)) continue; }
    }
    L.push(o);
  }
  return L;
}
function minimaDebuxa() {
  if (!QUIETO.vila) return renderer.render(scene, camera); const E = scene.children;
  scene.updateMatrixWorld(); const auto = scene.autoUpdate; scene.autoUpdate = false; scene.children = minimaLista();
  try { renderer.render(scene, camera); } finally { scene.children = E; scene.autoUpdate = auto; }
}
