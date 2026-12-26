'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · carga segura dos modelos 3D
   Os modelos pesan e nun móbil a descarga pode cortarse, quedar parada ou traer outra cousa. Aquí vólvese pedir
   cando falla ou cando deixa de chegar, e unha vez comprobado gárdase no teléfono: non se baixa outra vez con cada
   versión nova do xogo. Se cambia un modelo, súbeselle o ?v= da súa dirección.
   ========================================================== */
const MODELOS_CACHE = 'xacia-cabe-modelos';      // sw.js non a borra: ten que chamarse igual alí
const MODELOS_TENTOS = 3, MODELOS_PARADA = 10;    // cantas veces se pide · segundos sen recibir nada para dala por parada

/* baixa un ficheiro; avance(bytes) vai dicindo canto chegou */
async function modeloBaixa(url, avance, recarga) {
  const corta = new AbortController(); let quedo = 0;
  // cóntanse voltas do reloxo e non tempo: mentres se ergue a vila a páxina non atende, e iso non é unha parada
  const garda = setInterval(() => { if (++quedo > MODELOS_PARADA) corta.abort(); }, 1000);
  try {
    const r = await fetch(url, { signal: corta.signal, cache: recarga ? 'reload' : 'default' }); if (!r.ok) throw new Error('HTTP ' + r.status);
    if (!r.body) return await r.arrayBuffer();
    const l = r.body.getReader(), P = []; let n = 0;
    for (;;) { const { done, value } = await l.read(); if (done) break; quedo = 0; P.push(value); n += value.length; if (avance) avance(n); }
    const o = new Uint8Array(n); n = 0; for (const p of P) { o.set(p, n); n += p.length; } return o.buffer;
  } finally { clearInterval(garda); }
}
const modeloLe = datos => new Promise((ok, mal) => new THREE.GLTFLoader().parse(datos, 'models/', ok, mal));
async function modeloGardado(url) { try { const r = await caches.match(url); return r && r.ok ? await r.arrayBuffer() : null; } catch (e) { return null; } }
async function modeloGarda(url, datos) {
  try {
    const c = await caches.open(MODELOS_CACHE), novo = new URL(url, location.href);
    for (const k of await c.keys()) { const u = new URL(k.url); if (u.pathname === novo.pathname && u.href !== novo.href || /xacia_(terra|auga)\.gltf/.test(u.pathname)) await c.delete(k); }     // os dous modelos vellos da Xacia xa non se usan
    await c.put(url, new Response(datos));
  } catch (e) { }       // sen sitio ou sen permiso: xógase igual, só que se baixará outra vez
}
/* devolve o modelo xa lido; só falla despois de esgotar os tentos */
async function modeloTrae(url, { avance, tropezo } = {}) {
  const g = await modeloGardado(url);
  if (g) try { const m = await modeloLe(g); modeloGarda(url, g); if (avance) avance(g.byteLength); return m; } catch (e) { console.warn('modelo gardado estragado', url, e); }
  for (let i = 1; ; i++) {
    try { const d = await modeloBaixa(url, avance, i > 1 || !!g), m = await modeloLe(d); modeloGarda(url, d); return m; }
    catch (e) { console.warn('modelo', url, 'tento ' + i, e); if (i >= MODELOS_TENTOS) throw e; if (tropezo) tropezo(); await new Promise(ok => setTimeout(ok, 700 * i)); }
  }
}
