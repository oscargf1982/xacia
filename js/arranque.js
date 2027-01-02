'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · arranque a treitos
   Erguer a vila leva uns segundos. Faise en anacos curtos, deixando respirar a páxina entre un e outro, para que
   na pantalla de carga (js/voo.js) a Xacia siga obedecendo ao dedo. A orde é sempre a mesma.
   Ademais, os programas da tarxeta gráfica pídense todos dunha vez, para que o teléfono os prepare á par e non un tras outro.
   ========================================================== */
const ARR = { longos: [], tempos: {}, n: 0, pasos: { low: 1632, med: 1652, high: 1686 } };   // pasos: cantos treitos leva a vila, para a barra
const respira = (() => { const c = new MessageChannel(), cola = []; c.port1.onmessage = () => cola.shift()(); return () => new Promise(ok => { cola.push(ok); c.port2.postMessage(0); }); })();
/* percorre un xerador en anacos duns 12 ms; `nota` recibe canto vai andado. Os treitos longos apúntanse, por se hai que partilos máis */
async function anacos(xer, nota) {
  let t = performance.now(), a = t;
  for (;;) {
    const { done, value } = xer.next(), b = performance.now(); memRepasa(); ARR.n++; ARR.tempos[value] = (ARR.tempos[value] || 0) + b - a; if (b - a > 40) ARR.longos.push([String(value), Math.round(b - a)]); a = b;
    if (done) return value;
    if (b - t > 12) { if (nota) nota(); if (MEM.ios && b - (MEM.alento || 0) > 700) { await new Promise(ok => setTimeout(ok, 150)); MEM.alento = performance.now(); } else await respira();     // no iPhone, un respiro de cando en vez para que o navegador recolla o lixo
      t = a = performance.now(); }
  }
}

/* ---------- programas da tarxeta gráfica ----------
   three.js pide cada programa e queda parado ata que está feito, un por un. Se o navegador sabe facelos á par, aquí pídense todos sen agardar:
   córtase a preparación de cada material xusto cando ía preguntar polo resultado, e acábaa three.js cando lle toque debuxar. */
const PROG = { feitos: new Set(), pend: [] };
function progObxectos(raiz, todos) {   // un obxecto por cada mestura de material e xeito de debuxar
  const L = [], mira = o => { if (!todos && !o.visible) return; if (o.material && o.geometry) for (const m of [].concat(o.material)) { const g = o.geometry.attributes, k = [m.uuid, !!o.isInstancedMesh, !!o.instanceColor, !!o.isSkinnedMesh, o.receiveShadow, !!g.color, !!g.tangent, !!o.morphTargetInfluences, o.type].join(); if (!PROG.feitos.has(k)) { PROG.feitos.add(k); L.push([o, m]); } } for (const c of o.children) mira(c); };
  mira(raiz); return L;
}
function* progPide(lista) {
  const gl = renderer.getContext(); if (!gl.fenceSync) return;
  if (MEM.ios) { for (const [o, m] of lista) { const uno = Object.create(o, { material: { value: m } }); scene.traverse = f => f(uno); try { renderer.compile(scene, camera); } finally { delete scene.traverse; } yield 'programa'; } return; }   // no iPhone, un a un: todos á vez gastan moita memoria
  for (const [o, m] of lista) {
    const n = renderer.info.programs.length, erros = renderer.debug.checkShaderErrors, le = gl.getProgramParameter, uno = Object.create(o, { material: { value: m } });
    renderer.debug.checkShaderErrors = false; gl.getProgramParameter = function (p, q) { if (q === gl.ACTIVE_UNIFORMS) throw PROG; return le.call(gl, p, q); };
    scene.traverse = f => f(uno);                 // compile() só ve este obxecto, pero coas luces e a néboa da escena
    try { renderer.compile(scene, camera); } catch (e) { if (e !== PROG) console.warn('programa', m.name || m.type, e); }
    finally { delete scene.traverse; delete gl.getProgramParameter; renderer.debug.checkShaderErrors = erros;
      m.needsUpdate = true; }   // ao cortala, three.js apunta o programa novo pero queda co de antes: o ceo saía na pantalla co dos reflexos (aneis no sol, nubes recortadas). Así volve escoller
    for (const p of renderer.info.programs.slice(n)) PROG.pend.push(p.program);
    yield 'programa';
  }
}
/* co menú xa aberto, os programas do que aínda non se viu porque está agochado ou lonxe: persianas, tendais, bichos, pingotas, a Xacia… Se se deixan
   para cando saen por primeira vez, cada un para o xogo un bo anaco nun móbil */
function* progAgochados() { guiaInit(); yield* progPide(progObxectos(scene, true)); PROG.pend = []; if (MEM.android) { PROG.estreados = 0; PROG.estrea = progEstreas(); } }
/* pedir un programa non abonda: moitos móbiles rematan de preparalo a primeira vez que debuxan con el, e iso tamén para o xogo. Co menú aberto debúxase un
   triángulo con cada un, nun recanto dun punto e xusto antes do cadro de verdade, que o tapa todo */
function* progEstreas() {
  const V = new Set(), L = []; scene.traverse(o => {
    if (!o.material || !o.geometry || !o.geometry.attributes.position || o.isSprite) return; const g = o.geometry.attributes;
    for (const m of [].concat(o.material)) {     // un por cada xeito distinto de debuxar, non por cada material: así tampouco se soben texturas de máis
      const k = [m.type, m.isShaderMaterial ? m.vertexShader.length + '/' + m.fragmentShader.length : m.onBeforeCompile.toString().length + m.customProgramCacheKey(), !!m.map, !!m.normalMap, !!m.emissiveMap, !!m.roughnessMap, !!m.aoMap, !!m.alphaMap, !!m.envMap, m.alphaTest > 0, m.vertexColors, m.flatShading, m.fog, m.transparent, m.blending, m.side, m.depthWrite, m.depthTest, m.stencilWrite, m.polygonOffset, !!o.isInstancedMesh, !!o.instanceColor, !!o.isSkinnedMesh, !!o.morphTargetInfluences, !!g.color, o.receiveShadow, o.type].join();
      if (!V.has(k)) { V.add(k); L.push([o, m]); }
    }
  }); yield* L;
}
function progEstrea() {
  const t = performance.now(), nenos = scene.children, luces = nenos.filter(o => o.isLight || (o.isObject3D && o.type === 'Object3D' && !o.children.length)), auto = scene.autoUpdate, limpa = renderer.autoClear, v = renderer.getViewport(new THREE.Vector4()), cor = scene.background; let feitos = 0;
  scene.autoUpdate = false; renderer.autoClear = false; scene.background = null; renderer.setViewport(0, 0, 1, 1);
  try {
    while (performance.now() - t < 3 && feitos < 3) {
      const { done, value } = PROG.estrea.next(); if (done) { PROG.estrea = null; break; }
      const [o, m] = value; feitos++; PROG.estreados++;
      const g = o.geometry, { start, count } = g.drawRange, uno = Object.create(o, { material: { value: m }, visible: { value: true }, frustumCulled: { value: false }, children: { value: [] }, layers: { value: new THREE.Layers() } }); if (o.isInstancedMesh) Object.defineProperty(uno, 'count', { value: 1 });
      g.setDrawRange(0, 3); scene.children = [...luces, uno]; try { renderer.render(scene, camera); } finally { g.setDrawRange(start, count); }
    }
  } finally { scene.children = nenos; scene.autoUpdate = auto; scene.background = cor; renderer.autoClear = limpa; renderer.setViewport(v); }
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
/* as texturas do que se vai ver desde a cámara, unha a unha: se non, súbense todas no primeiro debuxo */
function vistaTexturas() {
  const dy = RELEVO.cpu ? relH(camera.position.x, camera.position.z) : 0; camera.position.y += dy; camera.updateMatrixWorld(); camera.position.y -= dy; const f = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)), T = new Set(), L = [];
  const mira = o => { if (!o.visible) return; if (o.material && o.geometry && (!o.frustumCulled || f.intersectsObject(o))) L.push(...[].concat(o.material)); for (const c of o.children) mira(c); };
  scene.updateMatrixWorld(); mira(scene);
  for (const m of L) for (const k in m) { const t = m[k]; if (t && t.isTexture && t.image && t.version > 0 && !t.isRenderTargetTexture) T.add(t); }
  return [...T];
}
function* sobeTexturas(L) { for (const t of L) { renderer.initTexture(t); yield 'textura'; } }

/* ---------- o que se prepara antes de que faga falta ----------
   Facer un corpo ou subir unha textura grande leva uns milisegundos: se se deixa para cando xa se está a ver, o xogo dá un tirón. */
/* os patróns de roupa de toda a xente da vila: antes facíanse na rúa, cando alguén se achegaba por primeira vez */
function* patronsXente(C) { for (const p of C.peds) if (!p.npc && p !== G.player.ped) { const n = Object.keys(FIG.xeo).length; patronDe(p); if (Object.keys(FIG.xeo).length > n) yield 'patrón de roupa'; } }
/* as texturas das zonas ás que aínda non se chegou, coa esfera que as contén: van subindo de unha en unha ao achegarse.
   Nos móbiles non: alí ábrense e pechan segundo o preto que están (js/memoria.js) */
const CHEGA = { L: [], t: 0, R: 700 };   // ata onde se distinguen as casas dende o fondo dunha rúa
function* chegaLista() {
  if (MEM.on) return; const T = new Map(), e = new THREE.Sphere(); let n = 0; scene.updateMatrixWorld();
  const L = []; scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.frustumCulled && o.geometry.attributes.position) L.push(o); });
  for (const o of L) {
    if (++n % 300 === 0) yield 'texturas da vila'; const S = new Set(); for (const m of [].concat(o.material)) for (const k in m) { const t = m[k]; if (t && t.isTexture && t.image && t.version > 0 && !t.isRenderTargetTexture && !texturaSubida(t)) S.add(t); }
    if (!S.size) continue; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); e.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); if (!(e.radius < 400)) continue;
    for (const t of S) { let l = T.get(t); if (!l) T.set(t, l = []); l.push([e.center.x, e.center.z, e.radius]); }
  }
  CHEGA.L = [...T];
}
const texturaSubida = t => renderer.properties.get(t).__version !== undefined;
/* a máis próxima primeiro; en cada quenda, unha grande ou varias pequenas. Coa partida parada ou nunha conversa, máis á présa */
function chegaTexturas(dt, parado) {
  if (!CHEGA.L.length || (CHEGA.t -= dt) > 0) return; CHEGA.t = parado ? 0.03 : 0.08;
  const c = camera.position, P = []; CHEGA.L = CHEGA.L.filter(([t]) => !texturaSubida(t));
  for (const [t, E] of CHEGA.L) { let d = CHEGA.R; for (const [x, z, r] of E) d = Math.min(d, Math.hypot(x - c.x, z - c.z) - r); if (d < CHEGA.R) P.push([d, t]); }
  P.sort((a, b) => a[0] - b[0]); let queda = 300000;
  for (const [, t] of P) { const px = (t.image.width || 256) * (t.image.height || 256); if (px > queda && queda < 300000) break; renderer.initTexture(t); queda -= px; }
}
