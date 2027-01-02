'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · o relevo sen pedirllo á tarxeta gráfica (en probas: ?relevo=proba)
   En js/relevo.js cada vértice le a súa altura dunha textura en cada fotograma, e nalgúns móbiles iso daba cadros en branco ou en negro.
   Aquí os sombreadores son os mesmos ca sen relevo e a altura súmaa o procesador:
   · o que non se move (rúas, casas, auga...), unha soa vez nos seus vértices, antes de subilos;
   · as copias (árbores, xente, travesas...), na matriz de cada copia;
   · o que se move (a Xacia, coches, tren, carteis), na súa matriz e só mentres se debuxa.
   A altura do relevo xa sumada márcase no propio atributo (`relevo`): varias mallas comparten vértices e non se poden erguer dúas veces.
   Sen ?relevo=proba nada disto actúa.
   ========================================================== */
const ERGUE = { pide: /[?&]relevo=proba\b/.test(location.search), h: 0, gx: 0, gz: 0, S: [], n: 0, auto: true, e: new Float64Array(16) };
/* altura (ERGUE.h) e pendente (gx, gz) do relevo nun punto */
function ergueEn(x, z) {
  const R = RELEVO, E = ERGUE, gx = (x - R.x0) / R.st, gz = (z - R.z0) / R.st, i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j;
  const a = relevoRaw(i, j), b = relevoRaw(i + 1, j), c = relevoRaw(i, j + 1), d = relevoRaw(i + 1, j + 1);
  E.h = (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + d * fx) * fz; E.gx = ((b - a) * (1 - fz) + (d - c) * fz) / R.st; E.gz = ((c - a) * (1 - fx) + (d - b) * fx) / R.st;
}
/* ergue (s = 1) ou devolve ao seu sitio (s = -1) unha matriz de copia escrita en A a partir de o; segue a pendente, coma se se erguesen os vértices */
function ergueCopia(A, o, s = 1) {
  ergueEn(A[o + 12], A[o + 14]); const { h, gx, gz } = ERGUE;
  A[o + 1] += s * (gx * A[o] + gz * A[o + 2]); A[o + 5] += s * (gx * A[o + 4] + gz * A[o + 6]); A[o + 9] += s * (gx * A[o + 8] + gz * A[o + 10]); A[o + 13] += s * h;
}
/* o mesmo para as copias dun grupo que non está na orixe: userData.grupo leva a matriz do grupo no mundo e a súa inversa */
const _erA = new THREE.Matrix4();
function ergueEnGrupo(m, A, o, s) { const q = m.userData.grupo; if (!q) return ergueCopia(A, o, s); _erA.fromArray(A, o).premultiply(q[0]); ergueCopia(_erA.elements, 0, s); _erA.premultiply(q[1]).toArray(A, o); }
const ergueFora = m => !m || (Array.isArray(m) ? m.some(ergueFora) : m.isShaderMaterial || !!(m.userData && m.userData.noRelief));     // os que tampouco ergue js/relevo.js
if (ERGUE.pide) {
  const P = THREE.InstancedMesh.prototype, pon = P.setMatrixAt, colle = P.getMatrixAt, vale = o => !ergueFora(o.material) && (relW(0, 0), RELEVO.cpu);
  P.setMatrixAt = function (i, m) { pon.call(this, i, m); if (vale(this)) ergueEnGrupo(this, this.instanceMatrix.array, i * 16, 1); };
  P.getMatrixAt = function (i, m) { colle.call(this, i, m); if (vale(this)) ergueEnGrupo(this, m.elements, 0, -1); };     // o resto do xogo segue a ver a altura lóxica
}
/* suma o relevo aos vértices. W: matriz do obxecto no mundo, se non está na orixe */
function ergueXeometria(g, W, mat) {
  const p = g.attributes.position; if (!RELEVO.cpu || !p || p.relevo || !p.array || !p.array.length || g.isInstancedBufferGeometry) return false;
  const pe = g.attributes.aChor; if (pe && !W) for (let i = 0; i < p.count; i++) pe.setX(i, pe.getX(i) + relW(p.getX(i), p.getZ(i)));     // altura do pé dos chorros (js/lagoa.js)
  if (mat && mat.userData && mat.userData.alturaLoxica) { const a = new Float32Array(p.count); for (let i = 0; i < a.length; i++) a[i] = relW(p.getX(i), p.getZ(i)); g.setAttribute('aErgue', new THREE.BufferAttribute(a, 1)); }      // o sombreador resta o que se ergueu
  const e = W && W.elements, v = e && new THREE.Matrix4().copy(W).invert().elements;     // v[4..6]: cara a onde cae o arriba do mundo visto desde o obxecto
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (!e) { p.setY(i, y + relW(x, z)); continue; }
    const h = relW(e[0] * x + e[4] * y + e[8] * z + e[12], e[2] * x + e[6] * y + e[10] * z + e[14]); p.setXYZ(i, x + v[4] * h, y + v[5] * h, z + v[6] * h);
  }
  p.relevo = true; if (p.version) p.needsUpdate = true; if (g.boundingBox) g.computeBoundingBox(); ergueEsfera(g); return true;
}
/* a esfera de cada malla: as que comparten vértices teñen a súa, feita a man, e non se pode volver medir con todos */
function ergueEsfera(g) {
  const s = g.boundingSphere, I = g.index, p = g.attributes.position; if (!s) return; if (!I || !I.array.length || I.comun) { g.computeBoundingSphere(); return; }
  const c = new THREE.Box3(), v = new THREE.Vector3(); for (let i = 0; i < I.count; i++) c.expandByPoint(v.fromBufferAttribute(p, I.getX(i))); c.getBoundingSphere(s);
}
const ergueOrixe = e => e[0] === 1 && e[5] === 1 && e[10] === 1 && e[12] === 0 && e[13] === 0 && e[14] === 0, _erD = new THREE.Vector3();
/* pódese sumar nos vértices? Si o que está feito xa no seu sitio e o que é tan grande que unha soa altura non lle abonda */
function ergueFixa(o) {
  const g = o.geometry, p = g && g.attributes.position; if (!p) return false; if (p.relevo && p.usage === THREE.DynamicDrawUsage) return true; if (p.usage === THREE.DynamicDrawUsage || o.isSkinnedMesh || o.isInstancedMesh || o.isSprite) return false; if (p.relevo) { if (g.boundingSphere && !g.userData.erguida && p.array.length) { ergueEsfera(g); g.userData.erguida = true; } return true; }
  if (o.userData.movel) return false;
  const e = o.matrixWorld.elements; if (!g.boundingSphere) g.computeBoundingSphere(); const s = g.boundingSphere, r = s.radius * o.matrixWorld.getMaxScaleOnAxis(), orixe = ergueOrixe(e);
  if (!(r > 40) && !(orixe && !o.userData.vivo && Math.hypot(s.center.x, s.center.z) > 5) && !(r > 7 && !o.userData.vivo && ergueQuieto(o))) { o.userData.movel = true; return false; }
  if (!p.array || !p.array.length) { o.userData.movel = true; return false; }
  if (!orixe) { const n = new THREE.BufferGeometry(); for (const k in g.attributes) n.setAttribute(k, g.attributes[k]); n.setAttribute('position', p.clone()); n.setIndex(g.index); for (const q of g.groups) n.addGroup(q.start, q.count, q.materialIndex); n.setDrawRange(g.drawRange.start, g.drawRange.count); n.userData = { ...g.userData }; n.boundingSphere = s.clone(); o.geometry = n; }
  ergueXeometria(o.geometry, orixe ? null : o.matrixWorld, o.material); o.geometry.userData.erguida = true; return true;
}
function ergueQuieto(o) { for (let p = o; p; p = p.parent) if (p.userData.vivo || (world.vehicles || []).some(v => v.root === p) || (world.train && Object.values(world.train).includes(p))) return false; return true; }
/* ao rematar a carga, cando xa ninguén ten que ler as alturas lóxicas nos vértices */
function ergueVilaEnteira(E) {
  if (!RELEVO.cpu) return; E.updateMatrixWorld(true);
  E.traverse(o => {
    if (!o.geometry || ergueFora(o.material)) return;
    if (o.isInstancedMesh) { if (!o.userData.grupo && !ergueOrixe(o.matrixWorld.elements)) ergueGrupo(o); return; }
    ergueFixa(o);
  });
}
/* copias dentro dun grupo que non está na orixe: a súa altura mediuse no sitio que non era; volve medirse no seu */
function ergueGrupo(o) {
  const A = o.instanceMatrix.array, n = A.length / 16; for (let i = 0; i < n; i++) ergueCopia(A, i * 16, -1);
  o.userData.grupo = [o.matrixWorld.clone(), o.matrixWorld.clone().invert()]; for (let i = 0; i < n; i++) ergueEnGrupo(o, A, i * 16, 1); o.instanceMatrix.needsUpdate = true;
}
/* o que se move: lévase na súa matriz desde xusto antes de debuxar ata xusto despois */
function ergueMovel(o, ax, az) {
  if (!o.visible) return; const e = o.matrixWorld.elements; let x = e[12], z = e[14];
  if (o.isSkinnedMesh) { const b = o.skeleton.bones[0].matrixWorld.elements; x = b[12]; z = b[14]; }
  if ((o.isMesh || o.isSprite || o.isLine || o.isPoints) && !ergueFora(o.material) && !o.isInstancedMesh && !(o.geometry && !o.isSprite && ergueFixa(o))) {
    // o pequeno que queda lonxe non se vai debuxar (js/relevo.js, intersectsObject): non hai que erguelo
    if (!o.children.length && o.frustumCulled && !o.isSprite && !o.isSkinnedMesh) { const s = o.geometry.boundingSphere, c = camera.position; if (s && s.radius < 14 && (x || z) && Math.abs(x - c.x) + Math.abs(z - c.z) > 1.5 * (200 + s.radius * 60)) return; }
    if (!o.isSkinnedMesh && !o.isSprite && x === 0 && z === 0) { const s = o.geometry.boundingSphere; if (s) { x = s.center.x; z = s.center.z; } }
    if (o.isSprite || !(Math.abs(x - ax) + Math.abs(z - az) < 8)) { ax = x; az = z; }
    ergueEn(ax, az); const E = ERGUE, S = E.S, n = E.n, { h, gx, gz } = E; E.n += 5; S[n] = o; S[n + 1] = e[1]; S[n + 2] = e[5]; S[n + 3] = e[9]; S[n + 4] = e[13];
    if (o.isSprite) e[13] += h; else { e[1] += gx * e[0] + gz * e[2]; e[5] += gx * e[4] + gz * e[6]; e[9] += gx * e[8] + gz * e[10]; e[13] += h + gx * (e[12] - ax) + gz * (e[14] - az); }
  } else if ((x !== 0 || z !== 0) && !(Math.abs(x - ax) + Math.abs(z - az) < 8)) { ax = x; az = z; }
  const C = o.children; for (let i = 0; i < C.length; i++) ergueMovel(C[i], ax, az);
}
function ergueComeza(E) {
  E.updateMatrixWorld(); ERGUE.auto = E.autoUpdate; E.autoUpdate = false; ERGUE.n = 0;
  const L = QUIETO.vila ? QUIETO.vivos : E.children; for (let i = 0; i < L.length; i++) ergueMovel(L[i], 1e9, 1e9);
}
function ergueRemata(E) {
  const S = ERGUE.S; for (let k = 0; k < ERGUE.n; k += 5) { const e = S[k].matrixWorld.elements; e[1] = S[k + 1]; e[5] = S[k + 2]; e[9] = S[k + 3]; e[13] = S[k + 4]; } ERGUE.n = 0; E.autoUpdate = ERGUE.auto;
}
