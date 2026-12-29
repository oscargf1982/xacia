/* A lenda da Xacia do Cabe · service worker: rede primeiro (sempre a última versión) e,
   se non hai conexión, o que quedou gardado da última partida */
// GTA Lemos vive no mesmo enderezo (github.io): só se tocan as cachés que comezan por este prefixo
const PREFIXO = 'xacia-cabe-', CACHE = PREFIXO + 'v104', MODELOS = PREFIXO + 'modelos';   // MODELOS énchea js/modelos.js e consérvase entre versións
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.json', './manifest.es.json', './img/app/icon-192.png', './img/app/icon-512.png'].map(u => new Request(u, { cache: 'reload' }))).catch(() => {}))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIXO) && k !== CACHE && k !== MODELOS).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const vale = u => (u.origin === location.origin && !/\/models\//.test(u.pathname)) || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
self.addEventListener('message', e => {   // a páxina manda a lista do que xa cargou: gárdase o que falte
  const l = e.data && e.data.gardar; if (!Array.isArray(l)) return;
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(l.filter(u => vale(new URL(u))).map(async u => { if (!await c.match(u)) await c.add(new URL(u).origin === location.origin ? u : new Request(u, { mode: 'no-cors' })).catch(() => { }); }))));
});
/* GitHub Pages deixa gardar a portada dez minutos: sen preguntar sempre se cambiou (no-cache), a app seguía abrindo a versión vella */
/* se a rede falla nun intre, vólvese pedir antes de tirar do gardado. A portada só se devolve cando se pide unha páxina:
   se se dese no canto dun .js, o xogo non arrancaría (Unexpected token '<') */
const pausa = ms => new Promise(ok => setTimeout(ok, ms));
async function pedir(r, tentos) {
  for (let i = 0; ; i++) {
    try { const q = await fetch(r.clone()); if (q.status < 500 || i >= tentos) return q; } catch (e) { if (i >= tentos || !navigator.onLine) throw e; }
    await pausa(300 * 2 ** i);
  }
}
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (!vale(u) || r.cache === 'no-store') return;      // no-store: js/app.js pregunta que versión hai publicada
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try { const res = await pedir(r.mode === 'navigate' ? new Request(r, { cache: 'no-cache' }) : r, 3); if (res.ok || res.type === 'opaque') { const cp = res.clone(); e.waitUntil(c.put(r, cp).catch(() => { })); } return res; }
    catch (_) { return await c.match(r) || await c.match(r, { ignoreSearch: u.origin === location.origin }) || (r.mode === 'navigate' && await c.match('./index.html')) || Response.error(); }
  })());
});
