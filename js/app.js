'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · app instalable (PWA) en Android
   - rexistra o service worker (só se a páxina se serve desde a súa propia web, p. ex. GitHub Pages)
   - botón «Instalar no móbil» no menú: abre a instalación de Chrome ou, se Chrome non a ofrece, explica como facelo
   - no navegador do móbil: ao premer Xogar pasa a pantalla completa e en horizontal
   ========================================================== */
const APP = { prompt: window.__instalar || null, android: /Android/.test(navigator.userAgent), standalone: matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true };
// en todos os móbiles (app ou navegador): sen capas mesturadas sobre o 3D e con resolución fixa, que en Android dan cadros negros e brancos
APP.mobil = APP.android || matchMedia('(pointer: coarse)').matches;
if (APP.standalone || APP.mobil) document.documentElement.classList.add('app');
if ('serviceWorker' in navigator && isSecureContext && !/claude|claudeusercontent/.test(location.hostname))
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => {
    // o que se cargou antes de haber service worker tamén se garda, para poder xogar sen conexión dende a primeira vez
    r.active.postMessage({ gardar: performance.getEntriesByType('resource').map(e => e.name) });
  }).catch(() => { }));
/* versión nova: a app instalada volve do segundo plano sen cargar de novo a páxina, así que se pregunta ao abrir e ao volver.
   Se aínda non se xoga, ábrese a nova soa; cunha partida aberta non se toca nada: sae un botón no menú de pausa */
APP.v = +((document.currentScript && document.currentScript.src.match(/[?&]v=(\d+)/)) || [])[1] || 0; APP.nova = 0;
function appVersion() {
  if (!APP.v || document.hidden || !navigator.onLine || Date.now() - (APP.mirou || 0) < 20000) return; APP.mirou = Date.now();
  fetch('index.html', { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(t => {
    const n = +(t.match(/js\/app\.js\?v=(\d+)/) || [])[1] || 0; if (n <= APP.v) return; APP.nova = n;
    let xa = true; try { xa = +sessionStorage.getItem('xaciacabe_nova') >= n; sessionStorage.setItem('xaciacabe_nova', n); } catch (e) { }      // unha soa vez por versión: nunca en bucle
    if (!xa && !(typeof G !== 'undefined' && G.started)) location.reload(); else appNova();
  }).catch(() => { });
}
function appNova() {
  const b = document.getElementById('btnNova'); if (!b || !APP.nova) return; b.hidden = false;
  b.onclick = () => { try { if (G.started) { gardaSitio(true); persist(); } } catch (e) { } location.reload(); };
}
document.addEventListener('visibilitychange', appVersion); addEventListener('pageshow', appVersion); appVersion();
addEventListener('beforeinstallprompt', e => { e.preventDefault(); APP.prompt = e; appInstallBtn(); });
addEventListener('appinstalled', () => { APP.prompt = null; for (const id of ['btnInstall', 'installHelp']) { const b = document.getElementById(id); if (b) b.hidden = true; } });
function appInstallBtn() {
  if (APP.standalone || !(APP.prompt || APP.android)) return;
  let b = document.getElementById('btnInstall'), h = document.getElementById('installHelp');
  if (!b) {
    const play = document.getElementById('btnPlay'); if (!play) return;
    b = document.createElement('button'); b.className = 'btn ghost'; b.id = 'btnInstall';
    b.style.lineHeight = '0.95';
    play.parentNode.insertBefore(b, document.getElementById('menuStats'));
    h = document.createElement('p'); h.id = 'installHelp'; h.setAttribute('role', 'status'); h.hidden = true; b.after(h);
    b.onclick = async () => {
      const p = APP.prompt; if (!p) { h.hidden = !h.hidden; return; }
      APP.prompt = null; p.prompt(); try { if ((await p.userChoice).outcome === 'accepted') b.hidden = true; } catch (e) { }
    };
  }
  b.innerHTML = `${trad('Instalar no móbil')}<br><small>${trad('como app, a pantalla completa')}</small>`;
  h.textContent = trad('Abre esta páxina en Chrome, toca o menú ⋮ e escolle «Instalar aplicación» ou «Engadir á pantalla de inicio». Se xa a instalaches, ábrea dende a súa icona.');
}
// pantalla completa e horizontal ao comezar a xogar nun móbil (se non está instalada)
function appFullscreen() {
  if (APP.standalone || !matchMedia('(pointer: coarse)').matches) return;
  const el = document.documentElement, rq = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!rq || document.fullscreenElement || document.webkitFullscreenElement) return;
  try {
    const pr = rq.call(el, { navigationUI: 'hide' });
    if (pr && pr.then) pr.then(() => { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => { }); }).catch(() => { });
  } catch (e) { }
}
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#menu button.btn'); if (t && t.id !== 'btnInstall') appFullscreen(); }, true);
if (APP.standalone && screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => { });
appInstallBtn();
