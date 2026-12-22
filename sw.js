/* A lenda da Xacia do Cabe · service worker: rede primeiro (sempre a última versión) e,
   se non hai conexión, o que quedou gardado da última partida */
// GTA Lemos vive no mesmo enderezo (github.io): só se tocan as cachés que comezan por este prefixo
const PREFIXO = 'xacia-cabe-', CACHE = PREFIXO + 'v2';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.json', './manifest.es.json', './img/app/icon-192.png', './img/app/icon-512.png']).catch(() => {}))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIXO) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  e.respondWith(fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })
    .catch(() => caches.open(CACHE).then(c => c.match(r, { ignoreSearch: u.origin === location.origin })
      .then(m => m || c.match('./index.html')))));
});
