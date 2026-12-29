'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · o que está quieto non se recalcula
   A maior parte da vila son pezas soltas da escena xa postas no seu sitio: sen mover, xirar nin escalar e sen nada dentro.
   three.js refai a matriz de todas en cada fotograma, e sempre sae a mesma. Aquí sáltanse, e o resto segue igual ca sempre.
   Só entran as pezas feitas durante a carga. Se unha recibe algo dentro, volve coas demais; se se move, nótase en medio segundo como moito,
   así que unha peza da carga que se vaia mover xogando e non estea feita arredor da orixe debe levar userData.vivo.
   ========================================================== */
const QUIETO = { vivos: [], quietos: [], suxo: true, n: 0, i: 0, vila: null };     // vila: as pezas feitas na carga xa no seu sitio
function quietoVale(o) {     // no sitio e sen nada dentro: a súa matriz é a identidade
  const p = o.position, q = o.quaternion, s = o.scale;
  return p.x === 0 && p.y === 0 && p.z === 0 && q._x === 0 && q._y === 0 && q._z === 0 && q._w === 1 && s.x === 1 && s.y === 1 && s.z === 1 && o.children.length === 0;
}
function quietoReparte(E) {
  QUIETO.suxo = false; QUIETO.n++; const V = QUIETO.vivos = [], Q = QUIETO.quietos = [];
  for (const o of E.children) {
    if (!o.quieto) {
      if (!QUIETO.vila.has(o) || o.userData.vivo || !quietoVale(o)) { V.push(o); continue; }
      o.updateMatrixWorld(true); o.quieto = true;
    }
    Q.push(o);
  }
}
/* só contan as da carga. Unha peza que se vai mover está feita arredor da orixe e lévase logo ao seu sitio: esas quedan fóra */
function quietoDaVila(o) {
  if (!o.isMesh || o.isSkinnedMesh || !o.matrixAutoUpdate || !quietoVale(o)) return false;
  const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const b = g.boundingSphere; return Math.hypot(b.center.x, b.center.z) > 5 || b.radius > 60;
}
function quietoEscena(E) {
  QUIETO.vila = new WeakSet(E.children.filter(quietoDaVila));
  const O = THREE.Object3D.prototype, mete = O.add, saca = O.remove, vello = O.updateMatrixWorld;
  const solta = o => { if (o && o.quieto) o.quieto = false; };
  O.add = function (...a) { if (this === E) { a.forEach(solta); QUIETO.suxo = true; } else if (this.quieto) { this.quieto = false; QUIETO.suxo = true; } return mete.apply(this, a); };
  O.remove = function (...a) { if (this === E) { a.forEach(solta); QUIETO.suxo = true; } return saca.apply(this, a); };
  E.updateMatrixWorld = function (forza) {
    if (forza || !quietoIdentidade(this)) return vello.call(this, forza);
    if (QUIETO.suxo) quietoReparte(this);
    const Q = QUIETO.quietos, V = QUIETO.vivos;
    for (let k = Math.ceil(Q.length / 30); k > 0 && Q.length; k--) { const o = Q[QUIETO.i = (QUIETO.i + 1) % Q.length]; if (!quietoVale(o)) { o.quieto = false; o.userData.vivo = true; QUIETO.suxo = true; o.updateMatrixWorld(true); } }     // un repaso por quendas
    for (let i = 0, n = V.length; i < n; i++) if (!V[i].minimaFora) V[i].updateMatrixWorld(false);     // minimaFora: grupos quietos e lonxe (js/minima.js)
  };
}
const quietoIdentidade = E => { const e = E.matrixWorld.elements, p = E.position; return e[0] === 1 && e[5] === 1 && e[10] === 1 && e[12] === 0 && e[13] === 0 && e[14] === 0 && p.x === 0 && p.y === 0 && p.z === 0; };
/* as mallas de copias pequenas (macetas, flores, bancos) debuxábanse sempre, mesmo detrás da cámara: mídese canto ocupan e descártanse coma o resto */
function quietoCopias(E) {
  const caixa = new THREE.Box3(), e = new THREE.Sphere(), m = new THREE.Matrix4(), v = new THREE.Vector3();
  for (const o of E.children) {
    if (!o.isInstancedMesh || o.frustumCulled || o.userData.vivo || !o.count || o.instanceMatrix.usage !== THREE.StaticDrawUsage || !quietoVale(o)) continue;
    const g = o.geometry, p = g.attributes.position; if (!p || !p.array || !p.array.length || p.isInterleavedBufferAttribute) continue;
    const base = new THREE.Box3().setFromBufferAttribute(p).getBoundingSphere(new THREE.Sphere()); caixa.makeEmpty();
    for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); e.copy(base).applyMatrix4(m); caixa.expandByPoint(v.copy(e.center).addScalar(e.radius)); caixa.expandByPoint(v.copy(e.center).addScalar(-e.radius)); }
    const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(g.index); for (const u of g.groups) q.addGroup(u.start, u.count, u.materialIndex); q.userData = g.userData; q.morphAttributes = g.morphAttributes;
    q.boundingSphere = caixa.getBoundingSphere(new THREE.Sphere()); q.boundingSphere.radius += 2; o.userData.r = o.userData.r || (g.boundingSphere || base).radius; o.geometry = q; o.frustumCulled = true;     // dous metros de marxe para o que abanea
  }
}
