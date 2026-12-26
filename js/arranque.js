'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · arranque a treitos
   Erguer a vila leva uns segundos. Faise en anacos curtos, deixando respirar a páxina entre un e outro, para que
   na pantalla de carga (js/voo.js) a Xacia siga obedecendo ao dedo. A orde é sempre a mesma.
   Ademais, os programas da tarxeta gráfica pídense todos dunha vez, para que o teléfono os prepare á par e non un tras outro.
   ========================================================== */
const ARR = { longos: [], n: 0, pasos: { low: 1632, med: 1652, high: 1686 } };   // pasos: cantos treitos leva a vila, para a barra
const respira = (() => { const c = new MessageChannel(), cola = []; c.port1.onmessage = () => cola.shift()(); return () => new Promise(ok => { cola.push(ok); c.port2.postMessage(0); }); })();
/* percorre un xerador en anacos duns 12 ms; `nota` recibe canto vai andado. Os treitos longos apúntanse, por se hai que partilos máis */
async function anacos(xer, nota) {
  let t = performance.now(), a = t;
  for (;;) {
    const { done, value } = xer.next(), b = performance.now(); ARR.n++; if (b - a > 40) ARR.longos.push([String(value), Math.round(b - a)]); a = b;
    if (done) return value;
    if (b - t > 12) { if (nota) nota(); await respira(); t = a = performance.now(); }
  }
}

/* ---------- programas da tarxeta gráfica ----------
   three.js pide cada programa e queda parado ata que está feito, un por un. Se o navegador sabe facelos á par, aquí pídense todos sen agardar:
   córtase a preparación de cada material xusto cando ía preguntar polo resultado, e acábaa three.js cando lle toque debuxar. */
const PROG = { feitos: new Set(), pend: [] };
function progObxectos(raiz, todos) {   // un obxecto por cada mestura de material e xeito de debuxar
  const L = [], mira = o => { if (!todos && !o.visible) return; if (o.material && o.geometry) for (const m of [].concat(o.material)) { const g = o.geometry.attributes, k = [m.uuid, m.version, !!o.isInstancedMesh, !!o.instanceColor, !!o.isSkinnedMesh, o.receiveShadow, !!g.color, !!g.tangent, !!o.morphTargetInfluences, o.type].join(); if (!PROG.feitos.has(k)) { PROG.feitos.add(k); L.push([o, m]); } } for (const c of o.children) mira(c); };
  mira(raiz); return L;
}
function* progPide(lista) {
  const gl = renderer.getContext(); if (!gl.fenceSync) return;
  for (const [o, m] of lista) {
    const n = renderer.info.programs.length, erros = renderer.debug.checkShaderErrors, le = gl.getProgramParameter, uno = Object.create(o, { material: { value: m } });
    renderer.debug.checkShaderErrors = false; gl.getProgramParameter = function (p, q) { if (q === gl.ACTIVE_UNIFORMS) throw PROG; return le.call(gl, p, q); };
    scene.traverse = f => f(uno);                 // compile() só ve este obxecto, pero coas luces e a néboa da escena
    try { renderer.compile(scene, camera); } catch (e) { if (e !== PROG) console.warn('programa', m.name || m.type, e); }
    finally { delete scene.traverse; delete gl.getProgramParameter; renderer.debug.checkShaderErrors = erros; }
    for (const p of renderer.info.programs.slice(n)) PROG.pend.push(p.program);
    yield 'programa';
  }
}
/* agarda sen parar a páxina a que a tarxeta gráfica remate todo o que ten pedido */
async function graficaRemata(nota) {
  const gl = renderer.getContext(); if (!gl.fenceSync) return; const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), T = performance.now(); gl.flush();
  while (gl.getSyncParameter(s, gl.SYNC_STATUS) !== gl.SIGNALED && performance.now() - T < 20000) { if (nota) nota(Math.min(0.9, (performance.now() - T) / 5000)); await new Promise(ok => setTimeout(ok, 8)); }
  gl.deleteSync(s);
}
async function progAgarda(nota) {
  const gl = renderer.getContext(), ext = gl.getExtension('KHR_parallel_shader_compile'), total = PROG.pend.length, T = performance.now(); if (!total) return;
  if (!ext) await graficaRemata(nota);
  else for (let falta; (falta = PROG.pend.filter(p => !gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)).length) && performance.now() - T < 30000;) { if (nota) nota(1 - falta / total); await new Promise(ok => setTimeout(ok, 15)); }
  for (const p of PROG.pend) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error('programa gráfico', gl.getProgramInfoLog(p));
  PROG.pend = [];
}
/* o primeiro debuxo tamén se parte: uns poucos materiais cada vez, nun lenzo pequeno que non se ve, e entre un e outro a tarxeta gráfica
   queda libre para a pantalla de carga */
async function debuxaPorPartes(nota) {
  const G_ = new Map(), mira = o => { if (!o.visible) return; if (o.material && o.geometry) { const k = [].concat(o.material)[0].uuid; if (!G_.has(k)) G_.set(k, []); G_.get(k).push([o, o.layers.mask]); } for (const c of o.children) mira(c); }; mira(scene);
  const L = [...G_.values()], rt = new THREE.WebGLRenderTarget(160, 90); rt.texture.encoding = renderer.outputEncoding; axustarVisor();
  for (const g of L) for (const [o] of g) o.layers.mask = 0;
  try {
    for (let i = 0; i < L.length;) {
      const t = performance.now(), dende = i; do { for (const [o, m] of L[i]) o.layers.mask = m; i++; } while (i < L.length && i - dende < 14);
      renderer.setRenderTarget(rt); try { draw(); } finally { renderer.setRenderTarget(null); }
      for (let j = dende; j < i; j++) for (const [o] of L[j]) o.layers.mask = 0;
      if (performance.now() - t > 40) ARR.longos.push(['debuxo', Math.round(performance.now() - t)]);
      await graficaRemata(); if (nota) nota(i / L.length);
    }
  } finally { for (const g of L) for (const [o, m] of g) o.layers.mask = m; rt.dispose(); }
}
/* as texturas do que se vai ver desde a cámara, unha a unha: se non, súbense todas no primeiro debuxo */
function* texturasDaVista() {
  camera.updateMatrixWorld(); const f = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)), T = new Set(), L = [];
  const mira = o => { if (!o.visible) return; if (o.material && o.geometry && (!o.frustumCulled || f.intersectsObject(o))) L.push(...[].concat(o.material)); for (const c of o.children) mira(c); };
  scene.updateMatrixWorld(); mira(scene); yield 'vista';
  for (const m of L) for (const k in m) { const t = m[k]; if (t && t.isTexture && t.image && t.version > 0 && !t.isRenderTargetTexture && !T.has(t)) { T.add(t); renderer.initTexture(t); yield 'textura'; } }
}
