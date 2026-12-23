/* A lenda da Xacia do Cabe · service worker: rede primeiro (sempre a última versión) e,
   se non hai conexión, o que quedou gardado da última partida */
// GTA Lemos vive no mesmo enderezo (github.io): só se tocan as cachés que comezan por este prefixo
const PREFIXO = 'xacia-cabe-', CACHE = PREFIXO + 'v16';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.json', './manifest.es.json', './img/app/icon-192.png', './img/app/icon-512.png']).catch(() => {}))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIXO) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const vale = u => u.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
self.addEventListener('message', e => {   // a páxina manda a lista do que xa cargou: gárdase o que falte
  const l = e.data && e.data.gardar; if (!Array.isArray(l)) return;
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(l.filter(u => vale(new URL(u))).map(async u => { if (!await c.match(u)) await c.add(new URL(u).origin === location.origin ? u : new Request(u, { mode: 'no-cors' })).catch(() => { }); }))));
});
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (!vale(u)) return;
  e.respondWith(fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })
    .catch(() => caches.open(CACHE).then(c => c.match(r, { ignoreSearch: u.origin === location.origin })
      .then(m => m || c.match('./index.html')))));
});
