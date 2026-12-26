'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · memoria no iPhone e no iPad
   O iPhone pecha a páxina sen avisar cando pasa dun tope de memoria, e a vila enteira pasábao ao rematar a carga.
   Só alí (en Android non fai falta e non se toca nada):
   · os lenzos grandes quedan á metade e gárdanse comprimidos; ábrense cando se van ver, e mentres levan a súa cor media;
   · os vértices dos lotes ocupan menos, e o que xa está na tarxeta gráfica non se garda tamén na páxina;
   · se aínda así a páxina cae a media carga, a seguinte vez ábrese en calidade baixa e di onde caeu.
   ========================================================== */
const MEM = {
  ios: /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1),
  on: false, nivel: 0,          // nivel: 0 normal, 1 e 2 despois de caer a páxina cargando
  lista: false,                 // a vila xa está: o que se pinte xogando é cousa de quen o pinta
  novas: [], lenzos: new WeakMap(), dormen: new Set(), espertas: new Set(), abrindo: 0, gardando: [], T: 0,
  CHAVE: 'xaciacabe_carga', LEVE: 'xaciacabe_leve2', FASE: 'xaciacabe_fase',
};
const memLe = k => { try { return localStorage.getItem(k) || 0; } catch (e) { return 0; } }, memPon = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { } };

/* ao abrir: se a carga anterior quedou a medias sen que ninguén saíse da páxina, é que caeu */
function memArranque() {
  MEM.on = MEM.ios; if (!MEM.on) return;
  if (+memLe(MEM.CHAVE)) {
    memPon(MEM.LEVE, Math.min(2, +memLe(MEM.LEVE) + 1));
    const os = (navigator.userAgent.match(/OS (\d+[_\d]*)/) || [])[1] || '?', d = document.createElement('div'); d.id = 'memAviso'; d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99998;padding:3px 8px;background:rgba(0,0,0,.6);color:#fff;font:11px/1.3 monospace;text-align:center;pointer-events:none';
    d.textContent = `${trad('A última vez pechouse en')}: ${memLe(MEM.FASE) || '?'} · iOS ${os.replace(/_/g, '.')} · ${innerWidth}×${innerHeight} · ${memLe(MEM.LEVE)}`; document.body.appendChild(d); setTimeout(() => d.remove(), 60000);
  }
  MEM.nivel = +memLe(MEM.LEVE); MEM.cargando = true;
  const marca = () => memPon(MEM.CHAVE, MEM.cargando && !document.hidden ? 1 : 0); marca();
  document.addEventListener('visibilitychange', marca); addEventListener('pagehide', () => memPon(MEM.CHAVE, 0)); addEventListener('pageshow', marca);
}
/* por onde vai a carga, por se cae */
function memFase(f) { if (MEM.on && MEM.cargando) memPon(MEM.FASE, f); }
/* co menú aberto e uns segundos de marxe, a carga dáse por boa */
function memCargou() {
  memRepasa(); MEM.lista = true; if (!MEM.on) return; memFase('menú');
  setTimeout(() => { MEM.cargando = false; memPon(MEM.CHAVE, 0); }, 8000);
}

/* toTex() apunta aquí cada textura; ao rematar o treito no que se pintou, memRepasa() déixaa lista.
   Un lenzo que despois se usa de pincel para pintar outros leva c.fonte e non se toca */
function memTextura(t) { if (MEM.on && !MEM.lista) MEM.novas.push(t); else delete t.__orixe; }
function memRepasa() {
  if (MEM.on) for (const B of memLotes) if (B.list.length > 600) B.aperta();
  if (!MEM.novas.length) return;
  for (const t of MEM.novas) {
    const c = t.image; if (!c || !c.getContext || t.viva) continue;
    let q = MEM.lenzos.get(c);
    if (!q) {
      const f = memFactor(t, c.width * c.height); q = { c, T: [], faltan: 0 };
      if (f < 1) { const n = cnv(Math.max(1, Math.round(c.width * f)), Math.max(1, Math.round(c.height * f))), x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, n.width, n.height); q.c = n; }
      MEM.lenzos.set(c, q); MEM.lenzos.set(q.c, q); if (!q.c.fonte && q.c.width * q.c.height > 96 * 96) memGarda(q);
    }
    t.image = q.blob ? q.mini : q.c; memUne(q, t);
  }
  for (const t of MEM.novas) { const c = t.__orixe; if (c && c !== t.image && !c.fonte) c.width = c.height = 0; delete t.__orixe; }
  MEM.novas.length = 0;
}
/* canto encolle un lenzo. O que xa vén xusto para o móbil (as láminas das fachadas do centro e das casas, o bus e os rótulos) leva t.nitida e queda como está */
function memFactor(t, px) { return (t.nitida && MEM.nivel < 2) || px <= 256 * 256 ? 1 : 0.5; }
function memUne(q, t) { q.T.push(t); q.faltan++; if (!q.blob) t.onUpdate = memSubida; }
/* o debuxo xa está na tarxeta gráfica: cando non queda ningunha outra textura por subilo, sóltase */
function memSubida(t) {
  t.onUpdate = null; const q = MEM.lenzos.get(t.image); if (!q || --q.faltan > 0) return;
  if (q.img) memPecha(q); else if (!q.gardando && !q.c.fonte) { q.feito = true; q.c.width = q.c.height = 0; }
}
function memPecha(q) { if (q.img) { URL.revokeObjectURL(q.img.src); q.img.removeAttribute('src'); q.img = null; } }

/* ---------- texturas durmidas ----------
   O lenzo pasa a JPEG (ou PNG, se ten partes transparentes), e na textura queda unha miniatura de 64 × 64, que de lonxe se ve igual.
   O debuxo enteiro ábrese ao achegarse a cámara e vólvese pechar cando queda moi lonxe */
const MEM_PRETO = 100, MEM_LONXE = 420;
function memGarda(q) {
  const m = cnv(64, 64), x = m.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(q.c, 0, 0, 64, 64); const mini = x.getImageData(0, 0, 64, 64), a = mini.data; m.width = m.height = 0;
  let opaco = true; for (let i = 3; i < a.length; i += 4) if (a[i] < 255) { opaco = false; break; }
  q.gardando = true;
  MEM.gardando.push(new Promise(ok => q.c.toBlob(b => {
    q.gardando = false; if (b) { q.blob = b; q.mini = mini; MEM.lenzos.set(mini, q); memDurme(q); q.c.width = q.c.height = 0; } ok();
  }, opaco ? 'image/jpeg' : 'image/png', 0.9)));
}
function memDurme(q) { MEM.espertas.delete(q); MEM.dormen.add(q); for (const t of q.T) { t.image = q.mini; t.onUpdate = null; t.needsUpdate = true; } }
function memAbre(q) {
  if (q.abre) return q.abre; MEM.dormen.delete(q); MEM.abrindo++;
  const i = q.img = new Image(); i.src = URL.createObjectURL(q.blob);
  return q.abre = i.decode().catch(() => { }).then(() => {
    MEM.abrindo--; q.abre = null; if (!i.naturalWidth) { memPecha(q); return; }     // non se deu aberto: queda a miniatura
    MEM.lenzos.set(i, q); q.faltan = q.T.length; MEM.espertas.add(q); for (const t of q.T) { t.image = i; t.onUpdate = memSubida; t.needsUpdate = true; renderer.initTexture(t); }
  });
}
/* agarda a que todos os lenzos estean gardados */
async function memGardado() { memRepasa(); while (MEM.gardando.length) await Promise.all(MEM.gardando.splice(0)); }
/* distancia da cámara ao obxecto máis próximo que a leva; se non se sabe onde está, como se estivese diante */
const _memV = new THREE.Vector3();
function memDista(q) {
  if (!q.onde) return 0; let d = 1e9;
  for (const o of q.onde) { if (o.isInstancedMesh || o.isSkinnedMesh) return 0; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const s = g.boundingSphere; d = Math.min(d, _memV.copy(s.center).applyMatrix4(o.matrixWorld).distanceTo(camera.position) - s.radius * o.matrixWorld.getMaxScaleOnAxis()); }
  return d;
}
/* apunta quen leva cada unha e abre as que están preto, antes de debuxar */
async function memPrepara() {
  scene.updateMatrixWorld();
  scene.traverse(o => { if (o.material && o.geometry) for (const m of [].concat(o.material)) for (const k in m) { const t = m[k], q = t && t.isTexture && MEM.lenzos.get(t.image); if (q && q.blob) (q.onde = q.onde || new Set()).add(o); } });
  for (const q of [...MEM.dormen]) if (memDista(q) < MEM_PRETO) await memAbre(q);
}
function memPasa(dt) {
  if (!MEM.on || (MEM.T += dt) < 0.1) return; MEM.T = 0;
  if (MEM.abrindo < 6) { const L = []; for (const q of MEM.dormen) { const d = memDista(q); if (d < MEM_PRETO) L.push([d, q]); } L.sort((a, b) => a[0] - b[0]); for (const [, q] of L.slice(0, 6 - MEM.abrindo)) memAbre(q); }     // primeiro as máis próximas
  for (const q of MEM.espertas) if (!q.faltan && memDista(q) > MEM_LONXE) { memDurme(q); break; }
}
/* unha copia dunha textura usa o mesmo lenzo: tamén conta */
{ const copia = THREE.Texture.prototype.copy; THREE.Texture.prototype.copy = function (o) { copia.call(this, o); if (o.__orixe) { this.__orixe = o.__orixe; memTextura(this); return this; } const q = MEM.lenzos.get(this.image); if (q && !q.feito) { memUne(q, this); if (q.blob) { this.image = q.mini; this.onUpdate = null; MEM.espertas.delete(q); MEM.dormen.add(q); } } return this; }; }

/* ---------- vértices ----------
   normais e cores nun byte por compoñente (de catro en catro, que é como as quere a tarxeta) e, despois de subilos, fóra da páxina: ninguén os volve ler */
function memSolta() { this.array = new this.array.constructor(0); }
function memXeometria(g, mat) {
  if (!MEM.on) return;
  chanMarca(g, mat); g.userData.marcada = true;     // onde non pode nacer herba nin árbores: despois xa non haberá vértices que ler (js/natureza.js)
  for (const [k, T, e] of [['normal', Int8Array, 127], ['color', Uint8Array, 255]]) {
    const A = g.attributes[k]; if (!A || !(A.array instanceof Float32Array) || A.itemSize !== 3) continue; const a = A.array, n = A.count, b = new T(n * 4);
    for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) b[i * 4 + c] = clamp(Math.round(a[i * 3 + c] * e), -e, e);
    g.setAttribute(k, new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(b, 4), 3, 0, true));     // de tres compoñentes: con catro, three.js tomaría a cor por transparente
  }
  if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox();     // despois de subir xa non hai vértices que medir
  for (const k in g.attributes) { const a = g.attributes[k]; (a.data || a).onUpload(memSolta); } if (g.index) g.index.onUpload(memSolta);
  // súbense xa, cun debuxo de mentira: canto menos garda a páxina, menos lixo deixa o navegador acumular
  if (!MEM.sobe) { const m = new THREE.ShaderMaterial({ vertexShader: 'void main(){ gl_Position = vec4(position * 0., 1.); }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.); }' }), o = new THREE.Mesh(g, m), s = new THREE.Scene(); o.frustumCulled = false; s.add(o); MEM.sobe = { o, s, c: new THREE.Camera(), rt: new THREE.WebGLRenderTarget(1, 1) }; }
  const S = MEM.sobe, { start, count } = g.drawRange, rt = renderer.getRenderTarget(); S.o.geometry = g; g.setDrawRange(0, 3); renderer.setRenderTarget(S.rt); renderer.render(S.s, S.c); renderer.setRenderTarget(rt); g.setDrawRange(start, count);
}
