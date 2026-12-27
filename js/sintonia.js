'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · música da pantalla de carga e do menú
   É a peza «poza» de js/musica.js (o tema da Xacia), xa gravada en son/sintonia.mp3. Mentres se ergue a vila non se pode
   tocar no momento coma no xogo: a páxina queda ocupada e a música iría a tiróns. Un ficheiro tócao o navegador pola súa conta.
   Os navegadores só deixan soar algo despois de tocar a pantalla: inténtase ao abrir e, se non deixan, co primeiro toque.
   ========================================================== */
const SINTONIA = (() => {
  const nada = { volume() { }, acaba() { } }; if (window.__test) return nada;
  const le = (k, d) => { try { const v = localStorage.getItem(k); return v === null || !isFinite(+v) ? d : Math.min(1, Math.max(0, +v)); } catch (e) { return d; } };
  const forza = () => le('xaciacabe_musica', 0.6) * le('xaciacabe_vol', 1), TOQUES = ['pointerup', 'touchend', 'click', 'keydown'];
  let son = null, url = '', pedida = false, tentos = 0, fin = false, reloxo = 0;
  // baixa enteira e de vagar, para non lle quitar sitio ao xogo; con son apagado non se baixa
  function pide() {
    if (pedida || fin || tentos > 2 || !forza()) return; pedida = true; tentos++;
    fetch('son/sintonia.mp3?v=1', { priority: 'low' }).then(r => { if (!r.ok) throw r.status; return r.blob(); }).then(b => {
      if (fin) return; url = URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' })); son = new Audio(); son.loop = true; son.src = url; toca();
    }).catch(() => { pedida = false; });      // sen música, o xogo segue igual
  }
  function toca() {
    if (fin || document.hidden) return; const v = forza(); if (!son) { pide(); return; }
    son.volume = v; if (!v) { son.pause(); return; } if (son.paused) son.play().catch(() => { });
  }
  function acaba() {
    if (fin) return; fin = true; for (const q of TOQUES) removeEventListener(q, toca, true); document.removeEventListener('visibilitychange', mira); if (!son) return;
    const v = son.volume, t = performance.now(), cala = () => { clearInterval(reloxo); son.pause(); son.removeAttribute('src'); son.load(); son = null; URL.revokeObjectURL(url); };
    reloxo = setInterval(() => { const k = 1 - (performance.now() - t) / 900; if (k <= 0) cala(); else son.volume = v * k; }, 40);
  }
  const mira = () => { if (document.hidden) { if (son) son.pause(); } else toca(); };
  for (const q of TOQUES) addEventListener(q, toca, { capture: true, passive: true });
  document.addEventListener('visibilitychange', mira); pide();
  /* volume(): cambiou en Opcións. acaba(): empeza a partida, baixa amodo e deixa sitio á música do xogo */
  return { volume: toca, acaba, get soa() { return !!son && !son.paused; } };
})();
