'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · viaxe rápida pola auga
   A Xacia mergúllase e sae noutro lugar da vila: fundido da cor do
   río, cambio de sitio e volta. Os destinos énchese en places.js.
   ========================================================== */
const FT_DESTS = [];
G.cine = null;
function openTravel() {
  if (G.dialog || G.cine || ESC.on) return;
  const box = $('travelList'), me = G.player.ped; box.innerHTML = '';
  for (const d of FT_DESTS) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ft-dest';
    b.innerHTML = `<span class="ft-n">${trad(d.n)}</span><span class="ft-d">${trad(d.d)}</span><span class="ft-m">${Math.round(Math.hypot(d.x - me.x, d.z - me.z) / 0.65)} m</span>`;
    b.onclick = () => { closeTravel(); toggleMap(false); viaxar(d); };
    box.appendChild(b);
  }
  $('travel').hidden = false;
}
function quickTravel() { if (G.cine || G.dialog || ESC.on) return; toggleMap(true); openTravel(); }
function closeTravel() { $('travel').hidden = true; }
function viaxar(d) {
  if (G.cine || G.dialog || ESC.on) return;
  G.cine = { t: 0, d, feito: false }; $('fade').classList.add('on'); G.sfx.splash(G.player.ped); xaSplash(G.player.ped, 18);
}
function updateViaxe(dt) {
  const C = G.cine; C.t += dt; const p = G.player.ped;
  if (!C.feito && C.t > 0.7) {
    C.feito = true;
    Object.assign(XA, { st: 'ground', vx: 0, vy: 0, vz: 0, onda: null, wall: null, salto: false, glide: false, off: null }); xaDrawOnda(p);
    p.x = C.d.x; p.z = C.d.z; p.y = xaFloor(p.x, p.z, groundH(p.x, p.z)); p.yaw = C.d.yaw || 0; p.speed = 0;
    camYaw = p.yaw + Math.PI; camPitch = 0.22; camIdle = 0; camera._init = 0; if (G.waypoint) setWaypoint(null);
  }
  if (C.feito && C.t > 1.1) { G.cine = null; $('fade').classList.remove('on'); xaSplash(p, 18); toast(C.d.n, 2.4); }
}
