'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · cámara en terceira persoa
   Segue á Xacia con suavidade, non atravesa edificios nin terreo,
   busca un ángulo mellor nos sitios estreitos e adáptase ao que
   ela fai: correr, trepar, cabalgar ondas, planear ou mergullarse.
   Quen xoga manda: ao mover a cámara a man, o automático agarda.
   ========================================================== */
const CAM_KEY = 'xaciacabe_cam';
const CAM = { x: 0, y: 0, z: 0, d: 6, ay: 0, ap: 0, teito: 0, alt: null, altT: 0, sens: 1, auto: 1, preto: 9, baixo: false };
const CAM_DISTS = [4.2, 6.2, 9.5];               // preto · media · lonxe
let camDist = 6.2;
try { const c = JSON.parse(localStorage.getItem(CAM_KEY)); if (c) { camDist = clamp(+c.d || 6.2, 3, 14); CAM.sens = clamp(+c.s || 1, 0.4, 2); } } catch (e) { }
function camGarda() { try { localStorage.setItem(CAM_KEY, JSON.stringify({ d: +camDist.toFixed(1), s: CAM.sens })); } catch (e) { } }
function cycleCam() {
  let i = 0; for (let k = 1; k < 3; k++) if (Math.abs(CAM_DISTS[k] - camDist) < Math.abs(CAM_DISTS[i] - camDist)) i = k;
  i = (i + 1) % 3; camDist = CAM_DISTS[i]; camGarda(); toast(['Cámara: preto', 'Cámara: media', 'Cámara: lonxe'][i], 1.2);
}
// xirar a cámara a man (rato, dedo ou mando)
function camXira(dx, dy) { camYaw -= dx * CAM.sens; camPitch = clamp(camPitch + dy * CAM.sens, -0.35, 1.25); camIdle = 0; CAM.ay *= 0.9; CAM.ap *= 0.9; }

/* metros libres desde a Xacia cara á cámara (casas, monumentos, muros, terreo das pontes) */
const _cqi = [], _cbi = [], _cti = [];
// distancia en planta ata a fachada máis próxima dun edificio
const _cf = { d: 0, nx: 0, nz: 0 };
function camFachada(P, x, z) {
  _cf.d = 1e9;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], c = P[(i + 1) % P.length], ex = c[0] - a[0], ez = c[1] - a[1], t = clamp(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1), 0, 1);
    const dx = x - a[0] - ex * t, dz = z - a[1] - ez * t, d = Math.hypot(dx, dz); if (d < _cf.d) { _cf.d = d; _cf.nx = dx / (d || 1); _cf.nz = dz / (d || 1); }
  }
  return _cf;
}
// marquesiñas que toca o segmento en planta; deixa en _cti as que hai que mirar
function camTeitos(ax, az, bx, bz) {
  const x0 = Math.min(ax, bx), x1 = Math.max(ax, bx), z0 = Math.min(az, bz), z1 = Math.max(az, bz); _cti.length = 0;
  for (const t of TEITOS) if (t.b.x1 > x0 && t.b.x0 < x1 && t.b.z1 > z0 && t.b.z0 < z1) _cti.push(t);
  return _cti;
}
const CAM_BAIXO = 0.25;   // aire entre a cámara e a cara de abaixo do teito
/* baixo unha marquesiña a cámara achánzase para quedar tamén debaixo, sen achegarse: devolve canto hai que baixar o ángulo */
function camBaixa(yaw, pitch, d) {
  const sx = Math.sin(yaw), sz = Math.cos(yaw), h = Math.cos(pitch) * d, tg = Math.tan(pitch); let max = pitch;
  for (const t of camTeitos(CAM.x, CAM.z, CAM.x + sx * d, CAM.z + sz * d)) {
    const dy = teitoDy(t, CAM.x, CAM.z), y0 = t.y0 + dy - CAM_BAIXO - CAM.y, y1 = t.y1 + dy - CAM.y; if (y0 <= 0) continue;   // ela xa está á altura do teito ou por riba
    let ult = -1, tapa = false; for (let s = 0; s <= d; s += 0.3) if (teitoEn(t, CAM.x + sx * s, CAM.z + sz * s)) { ult = s; if (s <= h && tg * s > y0 && tg * s < y1 + 0.2) tapa = true; }
    if (tapa) max = Math.min(max, Math.max(Math.atan2(y0, ult + 0.3), Math.asin(Math.min(1, y0 / d))));
  }
  return max - pitch;
}
// aire: marxe que hai que deixar cos cantos das casas para que non tapen media Xacia
function camLibre(ax, ay, az, bx, by, bz, aire) {
  const L = Math.hypot(bx - ax, by - ay, bz - az); if (L < 0.1) return L;
  const n = Math.ceil(L / 0.28), x0 = Math.min(ax, bx) - 0.3, x1 = Math.max(ax, bx) + 0.3, z0 = Math.min(az, bz) - 0.3, z1 = Math.max(az, bz) + 0.3;
  _cbi.length = 0;
  for (const b of xaNear((ax + bx) / 2, (az + bz) / 2, L / 2 + 0.5)) { const q = b._bb; if (q.x1 > x0 && q.x0 < x1 && q.z1 > z0 && q.z0 < z1) _cbi.push(b); }
  G.colGrid.query((ax + bx) / 2, (az + bz) / 2, L / 2 + 0.5, _cqi);
  let m = 0;   // só estorba o que é grande de verdade: farolas, troncos e varandas non moven a cámara
  for (const o of _cqi) { if (o.off || o.tag === 'edif' || o.tag === 'rail' || XA_MONUM.has(o.tag)) continue; if (o.k === 'c' ? o.r < 0.7 : o.k === 'o' ? Math.min(o.hx, o.hz) < 0.25 : Math.min(o.x1 - o.x0, o.z1 - o.z0) < 0.5) continue; _cqi[m++] = o; }
  // enriba dun vehículo pásase a rentes dos beirís: só conta o corpo da casa (inPoly), non o que sobresae
  _cqi.length = m; camTeitos(ax, az, bx, bz); const bus = BUS.v && BUS.v.root.visible && Math.hypot(BUS.v.x - ax, BUS.v.z - az) < L + 6 ? BUS.v : null;
  for (let i = 1; i <= n; i++) {
    const t = i / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t, z = az + (bz - az) * t;
    for (const b of _cbi) {
      const q = b._bb; if (x < q.x0 - 0.35 || x > q.x1 + 0.35 || z < q.z0 - 0.35 || z > q.z1 + 0.35 || y < (b.y0 || 0) - 1) continue;
      if (b.hm ? y < xaHM(b, x, z) + 0.15 && !(XA.monta && !inPoly(x, z, b.poly)) : y < xaTeito(b, x, z) + (b.rise || 0) + 0.2 && inPoly(x, z, b.poly) && y < xaTeito(b, x, z) + xaRoofH(b, x, z) + 0.2 && !xaTapado(x, z, b._top)) return Math.max(0, L * (i - 1) / n - 0.3);
      if (aire && !b.hm && y < xaTeito(b, x, z) && camFachada(b.poly, x, z).d < Math.min(aire, L * t * 0.2)) return Math.max(0, L * (i - 1) / n - 0.3);
    }
    for (const o of _cqi) {
      if (y > o.base + o.h || y < o.base) continue;
      if (o.k === 'b' ? x > o.x0 - 0.15 && x < o.x1 + 0.15 && z > o.z0 - 0.15 && z < o.z1 + 0.15 : o.k === 'c' ? Math.hypot(x - o.x, z - o.z) < o.r + 0.15 : (() => { const [lx, lz] = obbLocal(o, x, z); return Math.abs(lx) < o.hx + 0.15 && Math.abs(lz) < o.hz + 0.15; })()) return Math.max(0, L * (i - 1) / n - 0.3);
    }
    if (bus) { const q = vehLocal(bus.x, bus.z, bus.yaw, x, z); if (Math.abs(q.x) < bus.t.W / 2 + 0.15 && Math.abs(q.z) < bus.t.L / 2 + 0.15 && y > bus.y && y < vehTeito(bus, q.x, q.z) + 0.1) return Math.max(0, L * (i - 1) / n - 0.3); }
    for (const e of _cti) { const yy = y - teitoDy(e, x, z); if (yy > e.y0 - 0.15 && yy < e.y1 + 0.15 && teitoEn(e, x, z)) return Math.max(0, L * (i - 1) / n - 0.3); }
    if (y > -1) { const b = bridgeAt(x, z); if (b) { const dk = bridgeDeck(b, x, z); if (y < dk + 0.1 && y > dk - 1.2) return Math.max(0, L * (i - 1) / n - 0.3); } }
  }
  return L;
}
/* arreda a cámara das fachadas para que a parede non encha a pantalla nin tape a Xacia */
const CAM_AIRE = 0.55;
function camAparta(q) {
  for (const b of xaNear(q.x, q.z, 1.2)) {
    if (q.y > b._top + 0.4 || q.y < (b.y0 || 0) - 1) continue;
    const { d: m, nx, nz } = camFachada(b.poly, q.x, q.z);
    if (m >= CAM_AIRE || m < 0.01 || inPoly(q.x, q.z, b.poly)) continue;
    const x = q.x + nx * (CAM_AIRE - m), z = q.z + nz * (CAM_AIRE - m);
    if (camLibre(CAM.x, CAM.y, CAM.z, x, q.y, z) > Math.hypot(x - CAM.x, q.y - CAM.y, z - CAM.z) - 0.05) { q.x = x; q.z = z; }
  }
  return q;
}
const _cpt = { x: 0, y: 0, z: 0 };
function camPunto(yaw, pitch, d) { const c = Math.cos(pitch); _cpt.x = CAM.x + Math.sin(yaw) * c * d; _cpt.y = CAM.y + Math.sin(pitch) * d; _cpt.z = CAM.z + Math.cos(yaw) * c * d; return _cpt; }
function camHueco(yaw, pitch, d) { const q = camPunto(yaw, clamp(pitch, -0.4, 1.4), d); return camLibre(CAM.x, CAM.y, CAM.z, q.x, q.y, q.z, 0.35); }
const CAM_ALT = [[0, 0.4], [0, 0.8], [0.6, 0.25], [-0.6, 0.25], [1.1, 0.3], [-1.1, 0.3], [0, 1.1], [1.6, 0.4], [-1.6, 0.4]];

function updateCamera(dt) {
  if (escCamara(dt)) return;
  const p = G.player.ped, off = XA.off || CAM, st = XA.st, sp = Math.hypot(XA.vx, XA.vy, XA.vz), novo = !camera._init;
  camIdle += dt; const auto = sstep(0.8, 2.2, camIdle), sua = k => 1 - Math.exp(-dt * k);
  // o que pide cada situación
  let dist = camDist, fov = 62, alto = 1.6;
  const mergulla = st === 'dive';
  if (st === 'wall' && XA.wall) {
    camYaw += angDiff(camYaw, Math.atan2(XA.wall.nx, XA.wall.nz) + clamp((XA.vlat || 0) * 0.05, -0.3, 0.3)) * auto * sua(2.2); camPitch = lerp(camPitch, clamp(0.16 - XA.vy * 0.035, -0.1, 0.45), auto * sua(2)); dist *= 1.25; fov = 65; alto = 1.8;
  } else if (st === 'onda' || st === 'air') {
    if (Math.hypot(XA.vx, XA.vz) > 4) camYaw += angDiff(camYaw, Math.atan2(XA.vx, XA.vz) + Math.PI) * auto * sua(st === 'onda' ? 2 : 1.4);
    camPitch = lerp(camPitch, XA.pic ? (XA.pic.sobe ? 0.2 : 0.62) : XA.glide ? 0.42 : 0.3, auto * sua(XA.pic ? 2.6 : 1.2)); dist = dist * 1.15 + Math.min(4.5, sp * 0.15); fov = 63 + Math.min(14, sp * 0.45); if (st === 'onda') alto = 2;
  } else if (mergulla) {
    if (sp > 1.5) camYaw += angDiff(camYaw, p.yaw + Math.PI) * auto * sua(1.6);
    camPitch = lerp(camPitch, clamp(0.12 - XA.vy * 0.05, -0.2, 0.4), auto * sua(1.5)); dist *= 0.72; fov = 68; alto = 0.7;
  } else {
    if (sp > 1.5) camYaw += angDiff(camYaw, p.yaw + Math.PI) * auto * sua(0.9) * Math.max(0, Math.cos(angDiff(camYaw, p.yaw + Math.PI) / 2));   // correr cara á cámara non a fai xirar
    if (camPitch < 0.05 || camPitch > 0.6) camPitch = lerp(camPitch, 0.26, auto * sua(0.8));
    fov = 62 + clamp((sp - XA_RUN) * 0.6, 0, 6); if (XA.monta) dist *= XA.monta.v === BUS.v ? 1.4 : 1.15; if (XA.agua) alto = 1.2;
  }
  if (XA.colaT > 0) fov += 5;
  if (ZAM.on && ZAM.t < 9 && st === 'ground') { dist = dist * 1.7 + 2; camPitch = lerp(camPitch, 0.06, auto * sua(1.5)); alto = 2.4; }      // que se vexa a auga caer e a xente chegar
  // punto que se mira: segue á Xacia cun chisco de atraso, máis brando en vertical ao andar por chanzos
  const gx = p.x + off.x, gy = p.y + off.y + alto, gz = p.z + off.z;
  if (novo || Math.hypot(gx - CAM.x, gz - CAM.z) > 12) { CAM.x = gx; CAM.y = gy; CAM.z = gz; CAM.ay = CAM.ap = CAM.teito = 0; CAM.alt = null; CAM.d = dist; }
  const kh = sua(16); CAM.x = lerp(CAM.x, gx, kh); CAM.z = lerp(CAM.z, gz, kh); CAM.y = lerp(CAM.y, gy, sua(st === 'ground' ? 9 : 14));
  { const dx = gx - CAM.x, dz = gz - CAM.z, l = Math.hypot(dx, dz); if (l > 1.3) { CAM.x = gx - dx / l * 1.3; CAM.z = gz - dz / l * 1.3; } CAM.y = clamp(CAM.y, gy - 1.6, gy + 1.6); }
  for (const t of TEITOS) if (teitoEn(t, CAM.x, CAM.z)) { const y0 = t.y0 + teitoDy(t, CAM.x, CAM.z); if (p.y < y0 - 1) CAM.y = Math.min(CAM.y, y0 - 0.35); }
  if (camLibre(gx, gy, gz, CAM.x, CAM.y, CAM.z) < Math.hypot(gx - CAM.x, gy - CAM.y, gz - CAM.z) - 0.05) { CAM.x = gx; CAM.y = gy; CAM.z = gz; }
  { const q = camBaixa(camYaw + CAM.ay, camPitch, dist); CAM.teito = lerp(CAM.teito, q, novo ? 1 : sua(q < CAM.teito ? 30 : 6)); } const base = camPitch + CAM.teito;
  // sitio estreito: buscar un ángulo con máis espazo e ir cara a el amodo
  CAM.altT -= dt;
  if (CAM.altT <= 0 || novo) {
    CAM.altT = 0.12;
    const L0 = camHueco(camYaw, base, dist), quere = Math.min(dist, 4.2);
    if (L0 >= quere || mergulla) CAM.alt = null;
    else {
      const nota = ([dy, dp]) => Math.min(quere, camHueco(camYaw + dy, base + dp, dist)) - Math.abs(dy) * 0.55 - dp * dp * 1.6;
      let best = null, bs = L0 + 0.4; if (CAM.alt) { bs = Math.max(bs, nota(CAM.alt) + 0.5); best = CAM.alt; }
      for (const a of CAM_ALT) { const s = nota(a); if (s > bs) { bs = s; best = a; } }
      CAM.alt = best;
    }
  }
  const k = novo ? 1 : sua(CAM.alt ? 4 : 2.2); CAM.ay = lerp(CAM.ay, CAM.alt ? CAM.alt[0] : 0, k); CAM.ap = lerp(CAM.ap, CAM.alt ? CAM.alt[1] : 0, k);
  const yaw = camYaw + CAM.ay, pit = clamp(base + CAM.ap, -0.4, 1.4), libre = camHueco(yaw, pit, dist);
  // achégase axiña se algo tapa; afástase amodo
  CAM.d = libre < CAM.d ? Math.max(0.35, Math.min(libre, lerp(CAM.d, libre, sua(20)))) : lerp(CAM.d, libre, sua(2.6));
  const q = camAparta(camPunto(yaw, pit, CAM.d)); let cx = q.x, cy = q.y, cz = q.z;
  // terreo e auga: a cámara vai enteira por riba ou por baixo da superficie, nunca a medias
  if (xaAuga(cx, cz, -2) || riverDist(cx, cz) < RIVER_HW) { const f = rioFondo(cx, cz) + 0.4; cy = mergulla ? Math.max(f, Math.min(cy, nivelRio(cx, cz) - 0.35)) : Math.max(f, cy, augaY(cx, cz) + 0.35); }
  else cy = Math.max(cy, groundH(cx, cz) + 0.35);
  CAM.preto = Math.hypot(cx - CAM.x, cy - CAM.y, cz - CAM.z); CAM.baixo = cy < nivelRio(cx, cz) && riverDist(cx, cz) < RIVER_HW;
  camera.position.set(cx, cy, cz);
  if (G.shake > 0.01) { const s = CAM.quieta ? 0 : G.shake; camera.position.x += Math.sin(G.t * 61) * s * 0.12; camera.position.y += Math.sin(G.t * 73) * s * 0.14; G.shake *= Math.pow(0.004, dt); }
  if (CAM.preto < 0.5) camLook.set(cx - Math.sin(yaw), cy - Math.sin(pit), cz - Math.cos(yaw)); else camLook.set(CAM.x, CAM.y, CAM.z);
  camera.lookAt(camLook);
  camera.fov = novo ? fov : lerp(camera.fov, fov, sua(3)); camera.updateProjectionMatrix(); camera._init = 1;
}
CAM.quieta = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================
   MODO FOTO: o mundo para, a cámara vai libre arredor da Xacia
   e a foto gárdase como imaxe no aparello.
   ========================================================== */
const FOTO = { on: false, yaw: 0, pit: 0, d: 5, x: 0, y: 0, z: 0, fov: 50, pose: 0 };
const FOTO_POSES = [null, 'saudo', 'festa', 'brazos'];
function abreFoto() {
  if (FOTO.on || !G.started || G.cine || ESC.on || G.dialog) return;
  if (G.mapOpen) toggleMap(false); if (G.paused) togglePause(false);
  const p = G.player.ped; Object.assign(FOTO, { on: true, yaw: camYaw + CAM.ay, pit: clamp(camPitch + CAM.ap, -0.3, 1.2), d: clamp(CAM.d, 2, 12), x: 0, y: XA.st === 'dive' ? 0.6 : 1.1, z: 0, fov: 50, pose: 0 });
  if (document.exitPointerLock) document.exitPointerLock();
  document.body.classList.add('foto'); $('foto').hidden = false;
}
function pechaFoto() { if (!FOTO.on) return; FOTO.on = false; XAM.pose = null; document.body.classList.remove('foto'); $('foto').hidden = true; $('marco').hidden = true; FOTO.marco = false; $('fotoMarco').setAttribute('aria-pressed', false); camIdle = 0; camera._init = 0; camYaw = FOTO.yaw; camPitch = clamp(FOTO.pit, -0.3, 1); }
function updateFoto(dt) {
  readInput(); const p = G.player.ped, v = 3 * dt, s = Math.sin(FOTO.yaw), c = Math.cos(FOTO.yaw);
  FOTO.x = clamp(FOTO.x + (c * IN.mx - s * IN.my) * v, -6, 6); FOTO.z = clamp(FOTO.z + (-s * IN.mx - c * IN.my) * v, -6, 6);
  FOTO.y = clamp(FOTO.y + ((keys.KeyE ? 1 : 0) - (keys.KeyQ ? 1 : 0)) * v, 0.2, 7);
  CAM.x = p.x + FOTO.x; CAM.y = p.y + FOTO.y; CAM.z = p.z + FOTO.z;
  const m = Math.hypot(FOTO.x, FOTO.y - 1.1, FOTO.z), lm = m > 0.1 ? camLibre(p.x, p.y + 1.1, p.z, CAM.x, CAM.y, CAM.z) : m;
  if (lm < m - 0.05) { const k = lm / m; CAM.x = p.x + FOTO.x * k; CAM.z = p.z + FOTO.z * k; CAM.y = p.y + 1.1 + (FOTO.y - 1.1) * k; }
  const d = Math.max(0.4, Math.min(FOTO.d, camHueco(FOTO.yaw, FOTO.pit, FOTO.d))), q = camPunto(FOTO.yaw, FOTO.pit, d); let y = q.y;
  if (riverDist(q.x, q.z) < RIVER_HW) { const f = rioFondo(q.x, q.z) + 0.4; y = XA.st === 'dive' ? Math.max(f, Math.min(y, nivelRio(q.x, q.z) - 0.35)) : Math.max(f, y, augaY(q.x, q.z) + 0.35); } else y = Math.max(y, groundH(q.x, q.z) + 0.25);
  CAM.preto = d; camera.position.set(q.x, y, q.z); camLook.set(CAM.x, CAM.y, CAM.z); camera.lookAt(camLook); camera.fov = FOTO.fov; camera.updateProjectionMatrix();
  XAM.pose = FOTO_POSES[FOTO.pose]; updateXaciaModel(dt);
}
function gardaFoto() {
  draw();   // no mesmo instante en que se debuxa, o lenzo aínda ten a imaxe
  (FOTO.marco && segPremio('obx') ? segMarco(renderer.domElement) : renderer.domElement).toBlob(b => {
    if (!b) { toast('Non se puido gardar a foto'); return; }
    const a = document.createElement('a'), d = new Date(), n = v => String(v).padStart(2, '0'); a.href = URL.createObjectURL(b); a.download = `xacia-do-cabe-${d.getFullYear()}${n(d.getMonth() + 1)}${n(d.getDate())}-${n(d.getHours())}${n(d.getMinutes())}${n(d.getSeconds())}.png`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000);
    const f = $('fotoFlash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); $('fotoAviso').textContent = trad('Foto gardada nas descargas'); clearTimeout(gardaFoto.t); gardaFoto.t = setTimeout(() => { $('fotoAviso').textContent = ''; }, 2500);
  }, 'image/png');
}
function initFoto() {
  $('fotoZin').onclick = () => { FOTO.fov = clamp(FOTO.fov - 6, 18, 80); }; $('fotoZout').onclick = () => { FOTO.fov = clamp(FOTO.fov + 6, 18, 80); };
  $('fotoPose').onclick = () => { FOTO.pose = (FOTO.pose + 1) % FOTO_POSES.length; };
  $('fotoSube').onclick = () => { FOTO.y = clamp(FOTO.y + 0.4, 0.2, 7); }; $('fotoBaixa').onclick = () => { FOTO.y = clamp(FOTO.y - 0.4, 0.2, 7); };
  $('fotoGarda').onclick = gardaFoto; $('fotoSae').onclick = pechaFoto; $('btnFoto').onclick = abreFoto;
}
