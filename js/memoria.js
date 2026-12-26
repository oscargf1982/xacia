'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · memoria no móbil
   O iPhone pecha a páxina sen avisar cando pasa dun tope de memoria, e a vila enteira pasábao ao rematar a carga.
   Nos móbiles, o que xa está na tarxeta gráfica non se garda tamén na páxina: sóltanse os lenzos das texturas e os
   vértices dos lotes. No iPhone e no iPad, ademais, os lenzos grandes quedan á metade segundo se van pintando.
   Se aínda así a páxina cae a media carga, a seguinte vez ábrese máis lixeira ela soa.
   ========================================================== */
const MEM = {
  ios: /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1),
  on: false, nivel: 0,          // nivel: 0 normal, 1 e 2 despois de caer a páxina cargando
  lista: false,                 // a vila xa está: o que se pinte xogando é cousa de quen o pinta
  novas: [], lenzos: new WeakMap(), CHAVE: 'xaciacabe_carga', LEVE: 'xaciacabe_leve',
};
const memLe = k => { try { return +localStorage.getItem(k) || 0; } catch (e) { return 0; } }, memPon = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { } };

/* ao abrir: se a carga anterior quedou a medias sen que ninguén saíse da páxina, é que caeu */
function memArranque() {
  MEM.on = MEM.ios || appMode(); if (!MEM.on) return;
  if (memLe(MEM.CHAVE)) memPon(MEM.LEVE, Math.min(2, memLe(MEM.LEVE) + 1));
  MEM.nivel = memLe(MEM.LEVE); MEM.cargando = true;
  const marca = () => memPon(MEM.CHAVE, MEM.cargando && !document.hidden ? 1 : 0); marca();
  document.addEventListener('visibilitychange', marca); addEventListener('pagehide', () => memPon(MEM.CHAVE, 0)); addEventListener('pageshow', marca);
}
/* co menú aberto e uns segundos de marxe, a carga dáse por boa */
function memCargou() { memRepasa(); MEM.lista = true; if (MEM.on) setTimeout(() => { MEM.cargando = false; memPon(MEM.CHAVE, 0); }, 8000); }

/* toTex() apunta aquí cada textura; ao rematar o treito no que se pintou, memRepasa() déixaa lista.
   Un lenzo que despois se usa de pincel para pintar outros leva c.fonte e non se toca */
function memTextura(t) { if (MEM.on && !MEM.lista) MEM.novas.push(t); else delete t.__orixe; }
function memRepasa() {
  if (!MEM.novas.length) return;
  for (const t of MEM.novas) {
    const c = t.image; if (!c || !c.getContext || t.viva) continue;
    let q = MEM.lenzos.get(c);
    if (!q) {
      const f = memFactor(t, c.width * c.height); q = { c, faltan: 0 };
      if (f < 1) { const n = cnv(Math.max(1, Math.round(c.width * f)), Math.max(1, Math.round(c.height * f))), x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, n.width, n.height); q.c = n; }
      MEM.lenzos.set(c, q); MEM.lenzos.set(q.c, q);
    }
    t.image = q.c; q.faltan++; t.onUpdate = memSubida;
  }
  for (const t of MEM.novas) { const c = t.__orixe; if (c && c !== t.image && !c.fonte) c.width = c.height = 0; delete t.__orixe; }
  MEM.novas.length = 0;
}
/* canto encolle un lenzo. O que xa vén xusto para o móbil (as láminas das fachadas do centro e das casas, o bus e os rótulos) leva t.nitida e queda como está */
function memFactor(t, px) {
  if ((!MEM.ios && !MEM.nivel) || (t.nitida && MEM.nivel < 2)) return 1;
  return px > 256 * 256 ? 0.5 : 1;
}
/* a textura xa está na tarxeta gráfica: cando non queda ningunha outra por subir co mesmo lenzo, sóltase */
function memSubida(t) { const q = MEM.lenzos.get(t.image); t.onUpdate = null; if (q && --q.faltan <= 0 && !q.c.fonte) q.c.width = q.c.height = 0; }
/* unha copia dunha textura usa o mesmo lenzo: tamén conta */
{ const copia = THREE.Texture.prototype.copy; THREE.Texture.prototype.copy = function (o) { copia.call(this, o); if (o.__orixe) { this.__orixe = o.__orixe; memTextura(this); return this; } const q = MEM.lenzos.get(this.image); if (q) { q.faltan++; this.onUpdate = memSubida; } return this; }; }

/* xeometría que non volve ler ninguén: despois de subila, fóra da páxina */
function memSolta() { this.array = new this.array.constructor(0); }
function memXeometria(g) { if (!MEM.on) return; for (const k in g.attributes) g.attributes[k].onUpload(memSolta); if (g.index) g.index.onUpload(memSolta); }
