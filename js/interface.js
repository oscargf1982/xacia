'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · interface
   Apartados do menú, indicadores do que fai cada botón segundo onde
   está a Xacia, e gardado do lugar exacto da partida.
   ========================================================== */
const IFZ = { salto: '', cola: '', garda: 0, lento: 0, n: 0, avisado: false };
function menuVista(v) { const m = $('menuMain'); if (v) m.dataset.vista = v; else delete m.dataset.vista; m.scrollTop = 0; }
function initInterface() {
  $('btnOpc').onclick = () => { menuVista('opc'); document.querySelector('#pOpc .volta').focus(); };
  $('btnCtl').onclick = () => { menuVista('ctl'); document.querySelector('#pCtl .volta').focus(); };
  document.querySelectorAll('.volta').forEach(b => b.onclick = () => { const o = $('menuMain').dataset.vista === 'ctl' ? 'btnCtl' : 'btnOpc'; menuVista(''); $(o).focus(); });
  $('qAplica').onclick = () => { gardaSitio(true); location.reload(); };
}
/* ---------- que fai cada botón ---------- */
function habilSalto(p) {
  if (XA.st === 'dive') return 'Subir';
  if (XA.st === 'onda') return 'Soltar';
  if (XA.st === 'air') return XA.glide || RET.senOnda ? 'Planear' : 'Onda';
  return 'Saltar';
}
function habilCola(p) { return XA.st === 'ground' && XA.agua && rioFondo(p.x, p.z) <= nivelRio(p.x, p.z) - 1.3 ? 'Mergullar' : XA.st === 'dive' ? 'Impulso' : picBrilla() ? 'Solta!' : XA.pic || picPode(p) ? 'Picado' : 'Cola'; }
function updateHabil() {
  const p = G.player.ped, s = trad(habilSalto(p)) + (XA.cadea > 1 && (XA.st === 'air' || XA.st === 'onda') ? ' ×' + XA.cadea : ''), c = trad(habilCola(p)) + (XA.ritmo > 1 && (XA.st === 'air' || XA.st === 'onda') ? ' ×' + XA.ritmo : '');
  if (s !== IFZ.salto) { IFZ.salto = s; $('hbSalto').lastChild.textContent = s; }
  if (c !== IFZ.cola) { IFZ.cola = c; $('hbCola').lastChild.textContent = c; }
  if (isTouch) {      // mentres dura a axuda, os botóns levan o nome co que ela os chama
    const a = XA.axuda ? trad('auga') : s.toLowerCase(), b = XA.axuda && !picBrilla() ? trad('cola') : c.toLowerCase();
    if (a !== IFZ.ts) $('tbHand').querySelector('i').textContent = IFZ.ts = a; if (b !== IFZ.tc) $('tbTail').querySelector('i').textContent = IFZ.tc = b;
  }
  // dende o quinto picado seguido, os metros que hai ata o chan ou o río (os tellados non contan)
  const alta = XA.ritmo >= PIC.metros && (XA.st === 'air' || XA.st === 'onda'), mt = alta ? '×' + XA.ritmo + ' ' + Math.max(0, Math.round(p.y - (xaAuga(p.x, p.z, p.y) ? nivelRio(p.x, p.z) : groundH(p.x, p.z)))) + ' m' : '';
  if (mt !== IFZ.metros) { IFZ.metros = mt; const e = $('metros'), i = mt.indexOf(' '); e.hidden = !alta; if (alta) { e.firstChild.textContent = mt.slice(0, i); e.lastChild.textContent = mt.slice(i + 1); } }
  // a cola descansa un momento e, no aire, non se repite ata pousarse ou coller unha onda
  const brilla = picBrilla(); if (brilla !== IFZ.brilla) { IFZ.brilla = brilla; for (const id of ['hbCola', 'tbTail']) $(id).classList.toggle('brilla', brilla); }
  const gasta = XA.st === 'air' && !XA.pic && !picPode(p) && (+XA.colaGasta || 0) >= (segPremio('lax') ? 2 : 1), cd = Math.round(clamp(1 - (XA.colaCd || 0) / 0.8, 0, 1) * 10) * 10, k = gasta + '/' + cd;
  if (k !== IFZ.k) { IFZ.k = k; for (const id of ['hbCola', 'tbTail']) $(id).classList.toggle('gasta', gasta || cd < 100); $('hbCola').style.setProperty('--c', (gasta ? 0 : cd) + '%'); }
}
/* ---------- gardar o lugar exacto ---------- */
function gardaSitio(xa) {
  const p = G.player.ped; if (!G.started || !p || !save.xacia || XA.st !== 'ground' || G.cine || (typeof ESC !== 'undefined' && ESC.on) || XH.boss) return;
  const n = [+p.x.toFixed(1), +(XA.monta ? xaFloor(p.x, p.z, groundH(p.x, p.z) + 0.5) : p.y).toFixed(1), +p.z.toFixed(1), +p.yaw.toFixed(2)], a = save.sitio; if (!xa && a && Math.hypot(a[0] - n[0], a[2] - n[2]) < 3) return;
  save.sitio = n; persist();
}
/* devolve á Xacia onde quedou; se ese lugar xa non vale (o mapa cambiou), falso */
function volveSitio(p) {
  const a = save.sitio; if (!Array.isArray(a) || a.length !== 4 || !a.every(Number.isFinite)) return false;
  const y = xaFloor(a[0], a[2], a[1] + 0.5); if (!Number.isFinite(y) || Math.abs(y - a[1]) > 1.5) return false;
  p.x = a[0]; p.z = a[2]; p.y = y; p.yaw = a[3]; camYaw = a[3] + Math.PI; camera._init = 0; return true;
}
function updateInterface(dt) {
  updateHabil();
  if ((IFZ.garda -= dt) < 0) { IFZ.garda = 6; gardaSitio(); }
  // se o equipo vai moi xusto, dise unha soa vez onde se arranxa
  if (!IFZ.avisado && !window.__test) { IFZ.lento += dt; IFZ.n++; if (IFZ.lento > 12) { if (IFZ.lento / IFZ.n > 0.042 && Q !== 'low' && !G.dialog) { IFZ.avisado = true; toast('Vai amodo? En Pausa, Opcións, proba a calidade ' + (Q === 'high' ? 'media' : 'baixa'), 7); } IFZ.lento = IFZ.n = 0; } }
}
