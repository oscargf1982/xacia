'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · memoria nos móbiles
   O iPhone pecha a páxina sen avisar cando pasa dun tope de memoria, e a vila enteira pasábao ao rematar a carga. En Android a
   tarxeta gráfica esgotábase xogando: cada fachada que se achegaba quedaba dentro para sempre. Nos dous (no ordenador non se toca nada):
   · os lenzos grandes gárdanse comprimidos (no iPhone, á metade; en Android, enteiros); ábrense cando se van ver, e mentres levan unha miniatura;
   · en Android hai un tope: están abertas as máis próximas que caiban nel, e as máis afastadas péchanse;
   · os vértices dos lotes ocupan menos, e o que xa está na tarxeta gráfica non se garda tamén na páxina;
   · se aínda así a páxina cae a media carga, a seguinte vez ábrese en calidade baixa e di onde caeu.
   ========================================================== */
const MEM = {
  ios: /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1),
  android: false, tope: 0, abertos: 0,       // en Android: bytes de texturas grandes que poden estar abertas á vez, e as que o están
  on: false, nivel: 0,          // nivel: 0 normal, 1 e 2 despois de caer a páxina cargando
  lista: false,                 // a vila xa está: o que se pinte xogando é cousa de quen o pinta
  novas: [], lenzos: new WeakMap(), dormen: new Set(), espertas: new Set(), abrindo: 0, gardando: [], T: 0,
  CHAVE: 'xaciacabe_carga', LEVE: 'xaciacabe_leve2', FASE: 'xaciacabe_fase', MEDIAS: 'xaciacabe_medias', ALIVIO: 'xaciacabe_alivio', FIRME: 'xaciacabe_firme',
};
/* nas probas do relevo (?relevo=proba, js/ergue.js) o que o xogo apunta só (caídas, calidade e nitidez medidas) vai noutras chaves: se a proba sae mal, a partida normal non o nota.
   Ata que a proba teña as súas, le as de sempre */
const MEM_PROBA = /[?&]relevo=proba\b/.test(location.search), memChave = k => MEM_PROBA && /_(carga|leve\d|fase|medias|alivio|firme|caeu|q_auto|nitidez_(auto|teito|proba))$/.test(k) ? k + '_relevo' : k;
const memLe = k => { try { const q = memChave(k); let v = localStorage.getItem(q); if (q !== k) v = v === null && !/_(carga|fase|medias|caeu)$/.test(k) ? localStorage.getItem(k) : v === '0' ? 0 : v; return v || 0; } catch (e) { return 0; } };
const memPon = (k, v) => { try { const q = memChave(k); if (v) localStorage.setItem(q, v); else if (q !== k) localStorage.setItem(q, '0'); else localStorage.removeItem(k); } catch (e) { } };

/* ao abrir: se a carga anterior quedou a medias sen que ninguén saíse da páxina, é que caeu */
function memArranque() {
  MEM.android = !MEM.ios && (/Android|Mobi/i.test(navigator.userAgent) || (matchMedia('(pointer: coarse)').matches && innerWidth < 1100));
  MEM.on = MEM.ios || MEM.android; if (!MEM.on) return;
  if (MEM.android) MEM.LEVE = 'xaciacabe_leve3';     // o de antes quedaba posto para sempre: empézase de cero
  const caeu = +memLe(MEM.CHAVE), medias = MEM.android && caeu && !+memLe(MEM.MEDIAS);     // en Android, pechar a app a media carga parece unha caída: só conta se pasa dúas veces seguidas
  if (MEM.android) memPon(MEM.MEDIAS, caeu ? 1 : 0);
  if (caeu && !medias) {
    memTropeza();
    memPon(MEM.LEVE, Math.min(2, +memLe(MEM.LEVE) + 1));
    const os = MEM.ios ? 'iOS ' + ((navigator.userAgent.match(/OS (\d+[_\d]*)/) || [])[1] || '?').replace(/_/g, '.') : 'Android', d = document.createElement('div'); d.id = 'memAviso'; d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99998;padding:3px 8px;background:rgba(0,0,0,.6);color:#fff;font:11px/1.3 monospace;text-align:center;pointer-events:none';
    d.textContent = `${trad('A última vez pechouse en')}: ${memLe(MEM.FASE) || '?'} · ${os} · ${innerWidth}×${innerHeight} · ${memLe(MEM.LEVE)}`; document.body.appendChild(d); setTimeout(() => d.remove(), 60000);
  }
  MEM.nivel = +memLe(MEM.LEVE); MEM.cargando = true;
  const marca = () => memPon(MEM.CHAVE, MEM.cargando && !document.hidden ? 1 : 0); marca();
  document.addEventListener('visibilitychange', marca); addEventListener('pagehide', () => memPon(MEM.CHAVE, 0)); addEventListener('pageshow', marca);
}
/* Android: despois de cinco minutos xogados sen problemas, a seguinte vez ábrese cun paso menos de lixeireza. Se ao volver a máis calidade cae de novo, queda lixeiro */
function memAlivia() { if (!MEM.android || !MEM.nivel || MEM.perdida || +memLe(MEM.FIRME)) return; memPon(MEM.LEVE, MEM.nivel - 1); memPon(MEM.ALIVIO, 1); }
function memTropeza() { if (+memLe(MEM.ALIVIO)) memPon(MEM.FIRME, 1); }
/* por onde vai a carga, por se cae */
function memFase(f) { if (MEM.on && MEM.cargando) memPon(MEM.FASE, f); }
/* co menú aberto e uns segundos de marxe, a carga dáse por boa */
function memCargou() {
  memRepasa(); MEM.lista = true; if (!MEM.on) return; memFase('menú');
  setTimeout(() => { MEM.cargando = false; memPon(MEM.CHAVE, 0); memPon(MEM.MEDIAS, 0); }, 8000);
}

/* o teléfono quitoulle ao xogo a tarxeta gráfica. Se foi por estar noutra app, ábrese de novo tal cal; se foi xogando, é que non chegou a memoria:
   gárdase a partida e volve abrirse máis lixeiro. Se iso xa pasou hai nada, en vez de repetir sen fin, agarda a que se toque o botón */
const MEM_CAEU = 'xaciacabe_caeu'; let memVista = -1e9;
document.addEventListener('visibilitychange', () => { if (!document.hidden) memVista = performance.now(); });
function memPerdida() {
  if (MEM.perdida) return true; if (!MEM.on) return false; MEM.perdida = true;
  try { if (G.started) gardaSitio(true); } catch (e) { }
  const abre = () => location.reload(); if (document.hidden || performance.now() - memVista < 5000) {
    if (document.hidden) document.addEventListener('visibilitychange', () => { if (!document.hidden) abre(); }); else setTimeout(abre, 600); return true;
  }
  const xa = Date.now() - +memLe(MEM_CAEU) < 120000; memPon(MEM_CAEU, Date.now()); memTropeza(); memPon(MEM.LEVE, Math.min(2, +memLe(MEM.LEVE) + 1));
  const d = document.createElement('div'); d.id = 'memCaeu'; d.style.cssText = 'position:fixed;inset:0;z-index:99997;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;background:#0b2229;color:#f3ead8;font:18px/1.45 sans-serif;text-align:center';
  const p = document.createElement('p'); p.style.cssText = 'margin:0;max-width:30em'; p.textContent = trad('O teléfono quedou sen memoria gráfica. A partida está gardada e o xogo volve abrirse máis lixeiro.'); d.appendChild(p);
  if (xa) { const b = document.createElement('button'); b.type = 'button'; b.textContent = trad('Volver abrir'); b.style.cssText = 'min-height:48px;padding:10px 26px;border:0;border-radius:10px;background:#f3ead8;color:#0b2229;font:600 18px sans-serif'; b.onclick = abre; d.appendChild(b); } else setTimeout(abre, 3500);
  document.body.appendChild(d); return true;
}

/* o navegador non dá gráficos 3D (aparello vello, aceleración apagada, memoria chea): dise claro, en vez de quedar na pantalla de carga */
function memSenGrafica() {
  memPon(MEM.CHAVE, 0); MEM.cargando = false;     // non foi unha caída: a seguinte vez ábrese coa calidade de sempre
  const d = document.createElement('div'), pon = (e, t, css) => { const q = document.createElement(e); q.textContent = trad(t); q.style.cssText = css; d.appendChild(q); return q; };
  d.id = 'senGrafica'; d.setAttribute('role', 'alert'); d.style.cssText = 'position:fixed;inset:0;z-index:99997;overflow:auto;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:14px;padding:24px;background:#0b2229;color:#f3ead8;font:17px/1.45 sans-serif;text-align:center';
  pon('h2', 'Este aparello non puido abrir os gráficos 3D', 'margin:0;font-size:22px;max-width:26em');
  pon('p', 'O xogo non pode empezar sen eles. Pecha outras apps ou pestanas e proba de novo.', 'margin:0;max-width:34em');
  pon('p', 'Se segue igual, actualiza o navegador ou abre o xogo noutro. Nun ordenador, mira que a aceleración por hardware estea activada na configuración do navegador.', 'margin:0;max-width:34em');
  const b = pon('button', 'Tentar de novo', 'min-height:48px;padding:10px 26px;border:0;border-radius:10px;background:#f3ead8;color:#0b2229;font:600 18px sans-serif;cursor:pointer'); b.type = 'button'; b.onclick = () => location.reload();
  document.body.appendChild(d); b.focus();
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
function memFactor(t, px) { if (MEM.android && !MEM.nivel && !MINIMA.on) return 1; return (t.nitida && MEM.nivel < 2) || px <= 256 * 256 ? 1 : 0.5; }
function memUne(q, t) { q.T.push(t); q.faltan++; if (!q.blob) t.onUpdate = memSubida; }
/* o debuxo xa está na tarxeta gráfica: cando non queda ningunha outra textura por subilo, sóltase */
function memSubida(t) {
  t.onUpdate = null; const q = MEM.lenzos.get(t.image); if (!q || --q.faltan > 0) return;
  if (q.img) memPecha(q); else if (!q.gardando && !q.c.fonte) { q.feito = true; q.c.width = q.c.height = 0; }
}
function memPecha(q) { if (q.img && q.img.close) { q.img.close(); q.img = null; } else if (q.img) { URL.revokeObjectURL(q.img.src); q.img.removeAttribute('src'); q.img = null; } }

/* ---------- texturas durmidas ----------
   O lenzo pasa a JPEG (ou PNG, se ten partes transparentes), e na textura queda unha miniatura de 64 × 64, que de lonxe se ve igual.
   O debuxo enteiro ábrese ao achegarse a cámara e vólvese pechar cando queda moi lonxe */
const MEM_PRETO = 100, MEM_LONXE = 420;
/* en Android a miniatura e a compresión fanas varios fíos á parte: no do xogo alongaban a carga varios segundos */
const MEM_FIO = `${normalPinta}
onmessage = async e => {
  let { n, i, l, normal } = e.data; try {
    const c = new OffscreenCanvas(i.width, i.height); c.getContext('2d', normal ? { willReadFrequently: true } : undefined).drawImage(i, 0, 0); if (normal) { normalPinta(c, normal); i.close(); i = c; }
    const m = new OffscreenCanvas(l, l), x = m.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, l, l); if (i.close) i.close();
    const mini = x.getImageData(0, 0, l, l), a = mini.data; let opaco = true; for (let k = 3; k < a.length; k += 4) if (a[k] < 255) { opaco = false; break; }
    postMessage({ n, mini, b: await c.convertToBlob({ type: opaco ? 'image/jpeg' : 'image/png', quality: 0.9 }) });
  } catch (_) { postMessage({ n }); } }`;
const memFios = { L: null, n: 0, pend: new Map() };
function memFioDe() {
  if (memFios.L) return memFios.L[memFios.n % memFios.L.length];
  const u = URL.createObjectURL(new Blob([MEM_FIO], { type: 'text/javascript' }));
  memFios.L = Array.from({ length: (navigator.hardwareConcurrency || 4) >= 8 ? 4 : 2 }, () => { const w = new Worker(u); w.onmessage = e => { const f = memFios.pend.get(e.data.n); memFios.pend.delete(e.data.n); f(e.data); };
    w.onerror = () => { for (const f of memFios.pend.values()) f({}); memFios.pend.clear(); }; return w; });
  return memFios.L[0];
}
/* as normais dun lenzo deste tamaño pódense deixar para o fío? Só na carga e se o lenzo vai pasar por alí enteiro (véxase memRepasa) */
function memNormalFio(px) { return MEM.android && !MEM.nivel && !MEM.lista && px > 96 * 96 && !!window.Worker && !!window.OffscreenCanvas; }
function memGardaFio(q, l) {
  q.gardando = true; q.px = q.c.width * q.c.height;
  MEM.gardando.push(createImageBitmap(q.c).then(i => new Promise(ok => { const w = memFioDe(), n = ++memFios.n; memFios.pend.set(n, ok); w.postMessage({ n, i, l, normal: q.c.normal }, [i]); })).catch(() => ({})).then(({ b, mini }) => {
    q.gardando = false; if (b) { q.blob = b; q.mini = mini; MEM.lenzos.set(mini, q); memDurme(q); q.c.width = q.c.height = 0; } else if (q.c.normal) { normalPinta(q.c, q.c.normal); for (const t of q.T) t.needsUpdate = true; }     // se non se puido, queda o lenzo, como no ordenador
  }));
}
function memGarda(q) {
  if (MEM.android && window.Worker && window.OffscreenCanvas) return memGardaFio(q, q.c.width * q.c.height > 400000 ? 128 : 64);
  const l = 64, m = cnv(l, l), x = m.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(q.c, 0, 0, l, l); const mini = x.getImageData(0, 0, l, l), a = mini.data; m.width = m.height = 0;
  let opaco = true; for (let i = 3; i < a.length; i += 4) if (a[i] < 255) { opaco = false; break; }
  q.gardando = true; q.px = q.c.width * q.c.height;
  MEM.gardando.push(new Promise(ok => q.c.toBlob(b => {
    q.gardando = false; if (b) { q.blob = b; q.mini = mini; MEM.lenzos.set(mini, q); memDurme(q); q.c.width = q.c.height = 0; } ok();
  }, opaco ? 'image/jpeg' : 'image/png', 0.9)));
}
const memPeso = q => q.px * 5.33 * q.T.length;     // catro bytes por punto e un terzo máis polas versións reducidas
function memDurme(q) {
  const estaba = MEM.espertas.delete(q); if (estaba) MEM.abertos -= q.peso || 0; MEM.dormen.add(q);
  for (const t of q.T) { t.image = q.mini; t.onUpdate = null; t.needsUpdate = true; if (estaba) renderer.initTexture(t); }     // a miniatura sobe xa: se se agardase a debuxala, a grande seguiría na tarxeta mentres non se volvese por alí
}
function memAbre(q) {
  if (q.abre) return q.abre; MEM.dormen.delete(q); MEM.abrindo++;
  if (MEM.android) return q.abre = memAbreBitmap(q);
  const i = q.img = new Image(); i.src = URL.createObjectURL(q.blob);
  return q.abre = i.decode().catch(() => { }).then(() => {
    MEM.abrindo--; q.abre = null; if (!i.naturalWidth) { memPecha(q); return; }     // non se deu aberto: queda a miniatura
    MEM.lenzos.set(i, q); q.faltan = q.T.length; MEM.espertas.add(q); for (const t of q.T) { t.image = i; t.onUpdate = memSubida; t.needsUpdate = true; renderer.initTexture(t); }
  });
}
/* en Android ábrese fóra do fío do xogo e xa dado a volta, para que subila non dea tiróns */
function memAbreBitmap(q) {
  q.peso = memPeso(q); MEM.abertos += q.peso;     // conta dende que se pide
  return createImageBitmap(q.blob, { imageOrientation: q.T[0].flipY ? 'flipY' : 'none', premultiplyAlpha: 'none' }).catch(() => null).then(i => {
    MEM.abrindo--; q.abre = null; if (!i) { MEM.abertos -= q.peso; q.falla = true; return; }     // non se deu aberto: queda a miniatura
    q.img = i; MEM.lenzos.set(i, q); q.faltan = q.T.length; MEM.espertas.add(q); for (const t of q.T) { t.image = i; t.onUpdate = memSubida; t.needsUpdate = true; renderer.initTexture(t); }
  });
}
/* agarda a que todos os lenzos estean gardados */
async function memGardado() { memRepasa(); while (MEM.gardando.length) await Promise.all(MEM.gardando.splice(0)); if (memFios.L) { for (const w of memFios.L) w.terminate(); memFios.L = null; } }
/* distancia da cámara ao obxecto máis próximo que a leva; se non se sabe onde está, como se estivese diante */
const _memV = new THREE.Vector3();
function memDista(q) {
  if (!q.onde) return 0; let d = 1e9;
  for (const o of q.onde) { if (o.isInstancedMesh || o.isSkinnedMesh) return 0; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const s = g.boundingSphere; _memV.copy(s.center).applyMatrix4(o.matrixWorld); if (RELEVO.cpu && g.attributes.position && g.attributes.position.relevo) _memV.y -= relH(_memV.x, _memV.z); d = Math.min(d, _memV.distanceTo(camera.position) - s.radius * o.matrixWorld.getMaxScaleOnAxis()); }
  return d;
}
/* apunta quen leva cada unha e abre as que están preto, antes de debuxar */
async function memPrepara() {
  scene.updateMatrixWorld();
  scene.traverse(o => { if (o.material && o.geometry) for (const m of [].concat(o.material)) for (const k in m) { const t = m[k], q = t && t.isTexture && MEM.lenzos.get(t.image); if (q && q.blob) (q.onde = q.onde || new Set()).add(o); } });
  const L = [...MEM.dormen].filter(q => (q.onde || MEM.ios) && memDista(q) < MEM_PRETO).sort((a, b) => memDista(a) - memDista(b));
  if (MEM.ios) { for (const q of L) await memAbre(q); return; }
  const abre = async () => { for (let q; (q = L.shift());) if (MEM.abertos + memPeso(q) < MEM.tope) await memAbre(q); }; await Promise.all([abre(), abre(), abre(), abre()]);     // de catro en catro
}
/* Android: abertas as máis próximas ata o tope. Para que non anden abrindo e pechando, unha só bota fóra a outra se está 40 m máis preto */
const MEM_VE = 700, MEM_MARXE = 40;
function memReparte() {
  const parado = !G.started || G.paused || CINE.on || !!G.dialog, tope = parado ? 4 : 1; if (MEM.abrindo >= tope) return;
  const L = []; for (const q of MEM.dormen) { if (q.falla || (!q.onde && !q.T.some(texturaSubida))) continue; const d = memDista(q);     // unha que non leva ninguén e que nunca se debuxou non se abre
    if (d < MEM_VE) L.push([d, q]); } if (!L.length) return;
  L.sort((a, b) => a[0] - b[0]); let F = null, n = tope - MEM.abrindo;
  for (const [d, q] of L) {
    if (!n) return; const p = memPeso(q);
    if (MEM.abertos + p > MEM.tope) {
      F = F || [...MEM.espertas].filter(o => !o.faltan).map(o => [memDista(o), o]).sort((a, b) => a[0] - b[0]);
      while (MEM.abertos + p > MEM.tope && F.length && F[F.length - 1][0] > d + MEM_MARXE) memDurme(F.pop()[1]);
      if (MEM.abertos + p > MEM.tope && d > 0) return;
    }
    memAbre(q); n--;
  }
}
function memPasa(dt) {
  if (!MEM.on || (MEM.T += dt) < 0.1) return; MEM.T = 0;
  if (MEM.android) { if (MEM.lista) memReparte(); return; }
  if (MEM.abrindo < 6) { const L = []; for (const q of MEM.dormen) { const d = memDista(q); if (d < MEM_PRETO) L.push([d, q]); } L.sort((a, b) => a[0] - b[0]); for (const [, q] of L.slice(0, 6 - MEM.abrindo)) memAbre(q); }     // primeiro as máis próximas
  for (const q of MEM.espertas) if (!q.faltan && memDista(q) > MEM_LONXE) { memDurme(q); break; }
}
/* unha copia dunha textura usa o mesmo lenzo: tamén conta */
{ const copia = THREE.Texture.prototype.copy; THREE.Texture.prototype.copy = function (o) { copia.call(this, o); if (o.__orixe) { this.__orixe = o.__orixe; memTextura(this); return this; } const q = MEM.lenzos.get(this.image); if (q && !q.feito) { memUne(q, this); if (q.blob) { this.image = q.mini; this.onUpdate = null; MEM.espertas.delete(q); MEM.dormen.add(q); } } return this; }; }

/* ---------- vértices ----------
   normais e cores nun byte por compoñente (de catro en catro, que é como as quere a tarxeta) e, despois de subilos, fóra da páxina: ninguén os volve ler */
/* os triángulos que non son parede, soltos: con eles mide xaAlturasReais (js/xacia.js) os tellados dos monumentos cando os vértices xa non están.
   Sen isto a Xacia non podía pousarse neles, e o capítulo 6, que remata no alto do Colexio, non se podía acabar. Bórranse en canto se miden */
function memTellas(g) {
  const p = g.attributes.position.array, ix = g.index && g.index.array, n = Math.min(g.drawRange.count, ix ? ix.length : p.length / 3), V = (i, c) => p[(ix ? ix[i] : i) * 3 + c], plana = i => {
    const cx = V(i + 2, 0), cz = V(i + 2, 2); return Math.abs((V(i + 1, 2) - cz) * (V(i, 0) - cx) + (cx - V(i + 1, 0)) * (V(i, 2) - cz)) >= 1e-6; };
  let k = 0; for (let i = 0; i + 2 < n; i += 3) if (plana(i)) k++;
  const o = new Float32Array(k * 9); k = 0; for (let i = 0; i + 2 < n; i += 3) if (plana(i)) for (let q = 0; q < 3; q++) for (let c = 0; c < 3; c++) o[k++] = V(i + q, c);
  return o;
}
function memSolta() { this.array = new this.array.constructor(0); }
function memXeometria(g, mat, W) {     // W: onde está o grupo que a leva, se non é a escena
  if (!MEM.on) return;
  chanMarca(g, mat); g.userData.marcada = true;     // onde non pode nacer herba nin árbores: despois xa non haberá vértices que ler (js/natureza.js)
  if (RELEVO.cpu && mat === MAT.parkGrass) relevoHerba(g);
  for (const [k, T, e] of [['normal', Int8Array, 127], ['color', Uint8Array, 255]]) {
    const A = g.attributes[k]; if (!A || !(A.array instanceof Float32Array) || A.itemSize !== 3) continue; const a = A.array, n = A.count, b = new T(n * 4);
    for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) b[i * 4 + c] = clamp(Math.round(a[i * 3 + c] * e), -e, e);
    g.setAttribute(k, new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(b, 4), 3, 0, true));     // de tres compoñentes: con catro, three.js tomaría a cor por transparente
  }
  if (!XA.grid && !(mat && mat.isShaderMaterial)) g.userData.tellas = memTellas(g);
  if (RELEVO.cpu && !ergueFora(mat)) ergueXeometria(g, W, mat); if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox();     // despois de subir xa non hai vértices que medir
  for (const k in g.attributes) { const a = g.attributes[k]; (a.data || a).onUpload(memSolta); } if (g.index && !g.index.comun) g.index.onUpload(memSolta);
  // súbense xa, cun debuxo de mentira: canto menos garda a páxina, menos lixo deixa o navegador acumular
  if (!MEM.sobe) { const m = new THREE.ShaderMaterial({ vertexShader: 'void main(){ gl_Position = vec4(position * 0., 1.); }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.); }' }), o = new THREE.Mesh(g, m), s = new THREE.Scene(); o.frustumCulled = false; s.add(o); MEM.sobe = { o, s, c: new THREE.Camera(), rt: new THREE.WebGLRenderTarget(1, 1) }; }
  const S = MEM.sobe, { start, count } = g.drawRange, rt = renderer.getRenderTarget(); S.o.geometry = g; g.setDrawRange(0, 3); renderer.setRenderTarget(S.rt); renderer.render(S.s, S.c); renderer.setRenderTarget(rt); g.setDrawRange(start, count);
}
