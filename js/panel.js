'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · panel de medición
   Só sae se se acende en Opcións ou se o enderezo leva ?debug=1; sen iso, este ficheiro non toca nada. Serve para mandar unha captura cando o xogo vai mal.
   Cárgase antes de game.js, para contar tamén o que se sobe á tarxeta gráfica durante a carga.
   ========================================================== */
const PANEL = {
  on: /[?&]debug=1\b/.test(location.search) || !!+memLe('xaciacabe_panel'),
  completo: false,                    // aceso dende o principio: ten a conta da memoria e dos tempos de carga
  tex: 0, xeo: 0,                     // bytes subidos á tarxeta: texturas (coas súas versións reducidas) e xeometría
  T: [], cpu: 0, cadros: 0, gpu: 0, gpuN: 0,           // tempos entre fotogramas do último tramo
  parons: 0, peores: [], xogado: 0,   // parons de máis de 100 ms xogando, e os tres peores co sitio
  lecturas: 0, lerMs: 0,              // na carga: veces que se leu un lenzo e canto levou
  fases: [], erros: 0, erro: '', aberto: false,
};
function panelMemoria() {
  const P = (window.WebGL2RenderingContext || window.WebGLRenderingContext).prototype, tex = new WeakMap(), buf = new WeakMap();
  const suma = o => { let n = 0; for (const k in o) n += o[k]; return n; };
  const troca = (nome, fn) => { const vello = P[nome]; if (vello) P[nome] = function (...a) { const r = vello.apply(this, a); fn(this, a); return r; }; };
  // só se mira ao subir ou soltar, que é de cando en vez: o debuxo de cada fotograma non leva nada engadido
  const cubo = (gl, cara) => cara !== gl.TEXTURE_2D, atada = (gl, cara) => gl.getParameter(cubo(gl, cara) ? gl.TEXTURE_BINDING_CUBE_MAP : gl.TEXTURE_BINDING_2D);
  const porPunto = (gl, formato, tipo) => { const c = { [gl.RGBA]: 4, [gl.RGB]: 3, [gl.LUMINANCE_ALPHA]: 2, [gl.LUMINANCE]: 1, [gl.ALPHA]: 1, [gl.RED]: 1, [gl.DEPTH_COMPONENT]: 1 }[formato] || 4; return c * (tipo === gl.FLOAT || tipo === gl.UNSIGNED_INT ? 4 : tipo === gl.UNSIGNED_BYTE ? 1 : 2); };
  troca('texImage2D', (gl, a) => {
    const curta = a.length < 8, s = a[5], w = curta ? s.naturalWidth || s.videoWidth || s.width : a[3], h = curta ? s.naturalHeight || s.videoHeight || s.height : a[4], t = atada(gl, a[0]); if (!t) return;
    let q = tex.get(t); if (!q) tex.set(t, q = {}); const k = a[0] + '·' + a[1], n = w * h * (curta ? porPunto(gl, a[3], a[4]) : porPunto(gl, a[6], a[7]));
    if (a[1] === 0 && q.mip) { PANEL.tex -= q.mip; delete q.mip; }
    PANEL.tex += n - (q[k] || 0); q[k] = n;
  });
  troca('generateMipmap', (gl, a) => { const q = tex.get(atada(gl, a[0])); if (!q) return; const antes = q.mip || 0; delete q.mip; q.mip = suma(q) / 3; PANEL.tex += q.mip - antes; });
  troca('deleteTexture', (gl, [t]) => { const q = t && tex.get(t); if (q) { PANEL.tex -= suma(q); tex.delete(t); } });
  troca('bufferData', (gl, a) => { const b = gl.getParameter(a[0] === gl.ELEMENT_ARRAY_BUFFER ? gl.ELEMENT_ARRAY_BUFFER_BINDING : gl.ARRAY_BUFFER_BINDING); if (!b) return; const n = typeof a[1] === 'number' ? a[1] : a[1] ? a[1].byteLength : 0; PANEL.xeo += n - (buf.get(b) || 0); buf.set(b, n); });
  troca('deleteBuffer', (gl, [b]) => { if (b && buf.has(b)) { PANEL.xeo -= buf.get(b); buf.delete(b); } });
}
function panelLenzos() { const P = CanvasRenderingContext2D.prototype, le = P.getImageData; P.getImageData = function (...a) { const t = performance.now(), r = le.apply(this, a); PANEL.lecturas++; PANEL.lerMs += performance.now() - t; return r; }; }
function panelErro(m) { PANEL.erros++; PANEL.erro = String(m).slice(0, 160); }
function panelFases() {
  const vella = memFase; let nome = trad('Descarga'), t0 = 0;
  memFase = f => { const t = performance.now(); if (f !== nome) { PANEL.fases.push([nome, t - t0]); nome = f; t0 = t; } return vella(f); };
  const cargou = memCargou; memCargou = () => { const r = cargou(); PANEL.fases.push([nome, performance.now() - t0]); PANEL.carga = performance.now(); memFase = vella; return r; };
}
/* canto traballa a tarxeta gráfica nun fotograma, se o navegador o di: un de cada oito, e o resultado chega uns fotogramas despois */
function panelGpu() {
  const gl = renderer.getContext(), P = PANEL; if (P.gpuExt === undefined) P.gpuExt = (gl.createQuery && gl.getExtension('EXT_disjoint_timer_query_webgl2')) || null;
  const e = P.gpuExt; if (!e) return null;
  if (P.gpuQ) { if (!gl.getQueryParameter(P.gpuQ, gl.QUERY_RESULT_AVAILABLE)) return null; const ns = gl.getQueryParameter(P.gpuQ, gl.QUERY_RESULT); if (!gl.getParameter(e.GPU_DISJOINT_EXT) && ns > 0) { P.gpu += ns / 1e6; P.gpuN++; } gl.deleteQuery(P.gpuQ); P.gpuQ = null; }
  if ((P.gpuC = (P.gpuC || 0) + 1) % 8) return null;
  const q = gl.createQuery(); gl.beginQuery(e.TIME_ELAPSED_EXT, q); return () => { gl.endQuery(e.TIME_ELAPSED_EXT); P.gpuQ = q; };
}
/* sempre a mesma conta: canto tarda di se o móbil vai a toda máquina ou se baixou a marcha (calor, aforro de batería). Quédase coa mellor de tres */
function panelProba() { let mellor = 1e9; for (let v = 0; v < 3; v++) { const t = performance.now(); let a = 1.1; for (let i = 0; i < 120000; i++) a = Math.sqrt(a * 1.7 + i) + Math.sin(a); PANEL.nada = a; mellor = Math.min(mellor, performance.now() - t); } return mellor; }
/* mide cada fotograma arredor do bucle do xogo, sen cambialo */
function panelBucle() {
  const vello = loop; let antes = 0, valía = false;
  loop = function loop(now) {
    if (!PANEL.on) { renderer.info.autoReset = true; valía = false; return vello(now); }
    const I = renderer.info; if (I.autoReset) I.autoReset = false;     // con varias pasadas por fotograma (escenas, reflexos), cóntanse todas
    I.reset(); const t = performance.now(), q = panelGpu(); vello(now); if (q) q(); PANEL.cpu += performance.now() - t; PANEL.cadros++;
    PANEL.debuxos = I.render.calls; PANEL.tri = I.render.triangles;
    const val = G.started && !G.paused && !G.mapOpen && !document.hidden, d = now - antes; antes = now;
    if (valía && val && d > 0) {
      PANEL.T.push(d); PANEL.xogado += d;
      if (d > 100) { PANEL.parons++; const p = G.player.ped; PANEL.peores.push([d, ($('zone').textContent || '').trim() || Math.round(p.x) + ', ' + Math.round(p.z)]); PANEL.peores.sort((a, b) => b[0] - a[0]); PANEL.peores.length = Math.min(3, PANEL.peores.length); }
    }
    valía = val;
  };
}
function panelTexto() {
  const n = (v, d = 0) => v.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d }), mb = b => n(b / 1048576) + ' MB', L = [];
  const T = PANEL.T.splice(0).sort((a, b) => a - b), media = T.reduce((a, b) => a + b, 0) / T.length, cpu = PANEL.cpu / Math.max(1, PANEL.cadros), gpu = PANEL.gpuN ? PANEL.gpu / PANEL.gpuN : 0; PANEL.cpu = PANEL.cadros = PANEL.gpu = PANEL.gpuN = 0;
  if (T.length) PANEL.liña = `${n(1000 / media)} FPS · ${n(media, 1)} ms · ${trad('peor')} ${n(T[T.length - 1])} ms`;
  L.push((!MEM.lista ? trad('Cargando…') : PANEL.liña || trad('Sen medir ata que se xogue')) + (PANEL.erros ? ` · ${trad('erros')}: ${PANEL.erros}` : ''));
  if (!PANEL.aberto) return L[0] + ' ▾';
  if (typeof renderer !== 'undefined' && renderer) {
    const c = renderer.domElement, I = renderer.info;
    if (MEM.lista) L.push(`${trad('Procesador')}: ${n(cpu, 1)} ms · ${trad('gráfica')}: ${gpu ? n(gpu, 1) + ' ms' : '?'} · ${trad('debuxos')}: ${n(PANEL.debuxos || 0)} · ${trad('triángulos')}: ${n(PANEL.tri || 0)}`);
    L.push(PANEL.completo ? `${trad('Texturas')}: ${mb(PANEL.tex)} (${I.memory.textures}) · ${trad('formas')}: ${mb(PANEL.xeo)} (${I.memory.geometries})` : trad('Pecha e abre o xogo para ver tamén a memoria e a carga'));
    if (MEM.android) L.push(`${trad('Fachadas abertas')}: ${mb(MEM.abertos)} / ${mb(MEM.tope)}`);
    L.push(`${trad('Calidade')}: ${trad(MINIMA.on ? 'Mínima' : { low: 'Baixa', med: 'Media', high: 'Alta' }[Q])}${MEM.nivel ? ' −' + MEM.nivel : ''} · ${c.width}×${c.height} (${n(renderer.getPixelRatio(), 2)} / ${n(devicePixelRatio, 2)})`);
    if (MEM.lista && world.crowd) L.push(`${trad('Xente')}: ${world.crowd.peds.filter(p => p.visible && p !== G.player.ped).length} · ${trad('vehículos')}: ${world.vehicles.filter(v => v.root.visible).length}`);
    if (G.started) L.push(`${trad('Parons')}: ${PANEL.parons} ${trad('en')} ${n(PANEL.xogado / 60000, 1)} min${PANEL.peores.map(([d, s]) => ` · ${n(d)} ms ${s}`).join('')}`);
    PANEL.placa = PANEL.placa || (() => { const gl = renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return (e && gl.getParameter(e.UNMASKED_RENDERER_WEBGL)) || '?'; })();
    L.push(`${trad('Gráfica')}: ${PANEL.placa}`);
  }
  if (PANEL.carga) L.push(`${trad('Carga')}: ${n(PANEL.carga / 1000, 1)} s = ${PANEL.fases.filter(f => f[1] >= 100).map(([f, t]) => `${trad(f).replace(/…$/, '')} ${n(t / 1000, 1)}`).join(' + ')}`);
  if (PANEL.carga) { const T = Object.entries(ARR.tempos).sort((a, b) => b[1] - a[1]); L.push(`${trad('Construír')}: ${n(T.reduce((a, t) => a + t[1], 0) / 1000, 1)} s = ${T.slice(0, 9).map(([k, t]) => `${k === 'undefined' ? '?' : k} ${n(t / 1000, 1)}`).join(' + ')}… · ${trad('lecturas de lenzo')}: ${PANEL.lecturas} (${n(PANEL.lerMs / 1000, 1)} s)`); }
  { const v = panelProba(), b = PANEL.bat; PANEL.proba0 = PANEL.proba0 || v; L.push(`${trad('Proba fixa')}: ${n(v, 1)} ms (${trad('ao abrir')} ${n(PANEL.proba0, 1)})${b ? ` · ${trad('batería')} ${n(b.level * 100)} %${b.charging ? ' ' + trad('cargando') : ''}` : ''}`); }
  if (PANEL.erro) L.push(`${trad('Último erro')}: ${PANEL.erro}`);
  L.push(`${trad('Pedra dos monumentos')}: ${trad(pbrOn() ? 'con relevo' : 'sinxela')}`);
  if (RELEVO.cpu) L.push(trad('relevo real en probas'));
  L.push(`v${(document.querySelector('script[src*="game.js"]').src.match(/v=(\d+)/) || [])[1] || '?'} · ${trad('toca para encoller')}`);
  return L.join('\n');
}
/* o recadro. Pódese acender e apagar xogando: a memoria e a carga só se saben se xa estaba aceso ao abrir o xogo */
function panelPon(si) {
  PANEL.on = si; if (!si) { clearInterval(PANEL.reloxo); if (PANEL.caixa) PANEL.caixa.remove(); PANEL.caixa = null; return; }
  if (navigator.getBattery) navigator.getBattery().then(b => { PANEL.bat = b; }, () => { });
  if (PANEL.caixa) return; if (!PANEL.bucle) { PANEL.bucle = true; panelErros(); panelBucle(); }
  const d = PANEL.caixa = document.createElement('button'); d.type = 'button'; d.id = 'panel'; const dedo = matchMedia('(pointer: coarse)').matches;     // no móbil, entre o mapa e os botóns de arriba
  d.style.cssText = 'position:fixed;' + (dedo ? 'left:calc(max(16px,env(safe-area-inset-left,0px)) + 124px);' : 'left:50%;transform:translateX(-50%);') + 'top:max(4px,env(safe-area-inset-top,0px));z-index:99990;max-width:min(390px,46vw);margin:0;padding:5px 8px;border:0;border-radius:6px;background:#071418e6;color:#e8efe9;font:11px/1.35 monospace;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;pointer-events:auto;cursor:pointer';
  const pinta = () => { d.textContent = panelTexto(); };
  d.onclick = () => { PANEL.aberto = !PANEL.aberto; d.blur(); pinta(); };
  document.body.appendChild(d); pinta(); PANEL.reloxo = setInterval(pinta, 1000);
}
function panelErros() {
  addEventListener('error', e => panelErro(e.message || (e.target && e.target.src) || e.type), true);
  addEventListener('unhandledrejection', e => panelErro((e.reason && e.reason.message) || e.reason));
  document.addEventListener('webglcontextlost', () => panelErro(trad('Perdeuse a tarxeta gráfica')), true);
  const vello = console.error; console.error = function (...a) { panelErro(a.join(' ')); return vello.apply(console, a); };
}
if (PANEL.on) { PANEL.completo = true; PANEL.proba0 = panelProba(); panelMemoria(); panelLenzos(); panelFases(); }
addEventListener('DOMContentLoaded', () => {
  const o = $('optPanel'); o.value = PANEL.on ? '1' : '0'; if (PANEL.on) panelPon(true);
  o.onchange = () => { localPon('xaciacabe_panel', o.value); panelPon(o.value === '1'); };
});
