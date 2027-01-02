/* A lenda da Xacia do Cabe · service worker: rede primeiro (sempre a última versión) e,
   se non hai conexión, o que quedou gardado da última partida */
// GTA Lemos vive no mesmo enderezo (github.io): só se tocan as cachés que comezan por este prefixo
const PREFIXO = 'xacia-cabe-', CACHE = PREFIXO + 'v117', MODELOS = PREFIXO + 'modelos', FICHEIROS = PREFIXO + 'ficheiros';   // estas dúas consérvanse entre versións: MODELOS énchea js/modelos.js; FICHEIROS, este ficheiro
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.json', './manifest.es.json', './img/app/icon-192.png', './img/app/icon-512.png'].map(u => new Request(u, { cache: 'reload' }))).catch(() => {}))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIXO) && k !== CACHE && k !== MODELOS && k !== FICHEIROS).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const vale = u => (u.origin === location.origin && !/\/models\//.test(u.pathname)) || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
const pausa = ms => new Promise(ok => setTimeout(ok, ms));
/* ---------- o código do xogo: báixase só o que cambiou ----------
   pegadas.json (faino probas/version.js) di a pegada de cada ficheiro de js/ e vendor/. O que xa está no teléfono coa mesma pegada non se pide
   outra vez, aínda que mude o ?v=; o que falta báixase, compróbase e gárdase. Se pegadas.json non é desta versión, vaise á rede coma sempre. */
const PARADA = 8000, TENTOS = 5;      // ms sen que chegue nada de nada para dar a conexión por parada · veces que se pide
let chegou = 0; const listas = new Map(), baixando = new Map();
/* baixa un ficheiro enteiro. Unha petición pode quedar colgada sen dar erro, e daquela o xogo non arrincaba nunca: córtase e vólvese pedir.
   O reloxo é común: se outros ficheiros seguen chegando, a conexión só vai amodo */
async function baixa(url, tentos = TENTOS, fresco = false) {
  for (let i = 1; ; i++) {
    const corta = new AbortController(), ini = Date.now(), garda = setInterval(() => { if (Date.now() - Math.max(ini, chegou) > PARADA) corta.abort(); }, 500);
    try {
      const r = await fetch(url, { signal: corta.signal, cache: fresco || i > 1 ? 'reload' : 'default' }); chegou = Date.now();
      if (r.status >= 500) throw new Error('HTTP ' + r.status); if (!r.ok) return { r };
      const P = [], l = r.body.getReader(); for (;;) { const { done, value } = await l.read(); if (done) break; chegou = Date.now(); P.push(value); }
      return { r, d: await new Blob(P).arrayBuffer() };
    } catch (e) { if (i >= tentos || !navigator.onLine) throw e; } finally { clearInterval(garda); }
    await pausa(300 * 2 ** (i - 1));
  }
}
const resposta = ({ r, d }) => d ? new Response(d, { headers: { 'content-type': r.headers.get('content-type') || 'text/javascript' } }) : r;
const pegada = async d => [...new Uint8Array(await crypto.subtle.digest('SHA-256', d))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
const raiz = new URL('./', self.location).pathname, codigo = u => u.origin === location.origin && u.searchParams.has('v') && /^(js|vendor)\/[^/]+\.js$/.test(u.pathname.slice(raiz.length));
function lista(v) {      // as pegadas da versión v, ou null se non as hai
  if (!listas.has(v)) listas.set(v, (async () => {
    const c = await caches.open(CACHE), url = `./pegadas.json?v=${v}`, g = await c.match(url); if (g) return (await g.json()).f;
    const q = await baixa(url, 2), j = JSON.parse(new TextDecoder().decode(q.d)); if (j.v !== +v) return null;
    await c.put(url, resposta(q)).catch(() => { }); return j.f;
  })().catch(() => { listas.delete(v); return null; }));
  return listas.get(v);
}
async function trae(u) {
  const nome = u.pathname.slice(raiz.length), L = await lista(u.searchParams.get('v')), h = L && L[nome], c = await caches.open(FICHEIROS), chave = `./${nome}?h=${h}`;
  const g = h && await c.match(chave).catch(() => null); if (g) return g;
  try {
    let q = await baixa(u.href); if (!h || !q.d) return resposta(q);
    let ben = await pegada(q.d) === h; if (!ben) { q = await baixa(u.href, TENTOS, true); ben = !!q.d && await pegada(q.d) === h; }      // o que chegou non é o desta versión: pídese fresco e, se segue sen cadrar, úsase pero non se garda
    const r = resposta(q); if (ben) await c.put(chave, r.clone()).catch(() => { }); return r;
  } catch (e) { return await c.match(`./${nome}`, { ignoreSearch: true }) || await caches.match(u.href, { ignoreSearch: true }) || Response.error(); }
}
async function daCodigo(u) {       // se dous piden o mesmo á vez, báixase unha soa
  let p = baixando.get(u.href); if (!p) { p = trae(u); baixando.set(u.href, p); const fin = () => baixando.delete(u.href); p.then(fin, fin); }
  return (await p).clone();
}
self.addEventListener('message', e => {   // a páxina manda a lista do que xa cargou: gárdase o que falte e tírase o código de versións vellas
  const l = e.data && e.data.gardar; if (!Array.isArray(l)) return;
  e.waitUntil((async () => {
    const c = await caches.open(CACHE), U = l.map(u => new URL(u)).filter(vale);
    await Promise.all(U.map(async u => { if (codigo(u)) return daCodigo(u).catch(() => { }); if (!await c.match(u.href)) await c.add(u.origin === location.origin ? u.href : new Request(u.href, { mode: 'no-cors' })).catch(() => { }); }));
    const un = U.find(codigo), L = un && await lista(un.searchParams.get('v')); if (!L) return;
    const f = await caches.open(FICHEIROS); for (const k of await f.keys()) { const u = new URL(k.url); if (L[u.pathname.slice(raiz.length)] !== u.searchParams.get('h')) await f.delete(k); }
  })());
});
/* GitHub Pages deixa gardar a portada dez minutos: sen preguntar sempre se cambiou (no-cache), a app seguía abrindo a versión vella */
/* se a rede falla nun intre, vólvese pedir antes de tirar do gardado. A portada só se devolve cando se pide unha páxina:
   se se dese no canto dun .js, o xogo non arrancaría (Unexpected token '<') */
async function pedir(r, tentos) {
  for (let i = 0; ; i++) {
    try { const q = await fetch(r.clone()); if (q.status < 500 || i >= tentos) return q; } catch (e) { if (i >= tentos || !navigator.onLine) throw e; }
    await pausa(300 * 2 ** i);
  }
}
/* a portada, sempre a última; se a rede queda calada e hai unha gardada, ábrese esa en vez de agardar sen fin */
async function portada(r, c) {
  const p = pedir(new Request(r, { cache: 'no-cache' }), 3); if (!await c.match(r, { ignoreSearch: true })) return p;
  p.catch(() => { }); return Promise.race([p, pausa(PARADA).then(() => { throw new Error('parada'); })]);
}
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (!vale(u) || r.cache === 'no-store') return;      // no-store: js/app.js pregunta que versión hai publicada
  if (codigo(u)) return e.respondWith(daCodigo(u));
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try { const res = await (r.mode === 'navigate' ? portada(r, c) : pedir(r, 3)); if (res.ok || res.type === 'opaque') { const cp = res.clone(); e.waitUntil(c.put(r, cp).catch(() => { })); } return res; }
    catch (_) { return await c.match(r) || await c.match(r, { ignoreSearch: u.origin === location.origin }) || (r.mode === 'navigate' && await c.match('./index.html')) || Response.error(); }
  })());
});
