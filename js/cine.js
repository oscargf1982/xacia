'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · motor das cinemáticas
   As escenas fanse co propio xogo: mesma vila, mesmos personaxes e cámara en movemento. Aquí está
   o común (planos, transicións, subtítulos, actores, néboa, partículas, desenfoque, son e o que se
   garda e se devolve); o que pasa en cada unha está en cinematicas.js.

   cine({ id, planos, textos, feitos, musica, prepara }, fin)
     planos:  [{ t, cam(k), trans, hora, tempo, entra(C), cada(k, s, dt, C), foco: [x, z], nitido: [x, y, z], sepia }]
     trans:   'corte' (por defecto) · 'funde' · 'auga' · 'negro'
     textos:  [[segundo, dura, quen, texto en galego]]
     feitos:  [[segundo, C => ...]]
   Todo vai polo reloxo da escena, así que un equipo lento perde fotogramas pero non o fío.
   Ao rematar ou saltar, cineFin deixa a partida exactamente como estaba.
   ========================================================== */
const CINE = { on: null, xacia: null, foco: null, aviso: 0, foto: null, fotoT: 0, fotoD: 1, fotoTipo: '', sons: [] };
const cineVista = id => !!(save.xacia && save.xacia.vistas && save.xacia.vistas[id]);
const cineXaVista = id => !!(save.cine && save.cine[id]);     // vista algunha vez, nesta partida ou noutra
const _suave = k => k * k * (3 - 2 * k), _cl = (a, b, k) => clamp((k - a) / (b - a), 0, 1), _paso = (a, b, k) => _suave(_cl(a, b, k));

/* ---------- cámara ---------- */
const _sobre = (x, y, z) => Math.max(y, riverDist(x, z) < RIVER_HW ? XA_AUGA + 0.35 : groundH(x, z) + 0.35);
/* percorrido suave por varios puntos; P e M son listas de [x, y, z] (de onde e a onde mira). Vai sobre chan plano: o relevo súmase só */
function cVia(t, P, M, f0 = 45, f1 = f0, o = {}) {
  const cur = L => L.length > 1 ? new THREE.CatmullRomCurve3(L.map(q => new THREE.Vector3(...q)), false, 'centripetal') : { getPoint: () => _cA.set(...L[0]) }, A = cur(P), B = cur(M), a = new THREE.Vector3(), b = new THREE.Vector3(), az = (P[0][0] * 7 + P[0][2] * 3) % 6;
  return { t, cam: k => {
    const e = o.recto ? k : o.sae ? 1 - (1 - k) ** 2 : _suave(k), s = k * t; a.copy(A.getPoint(e)); b.copy(B.getPoint(o.mira ? _suave(clamp(k * o.mira, 0, 1)) : e));
    const v = CAM.quieta ? 0 : o.man ?? 0.012, x = a.x + Math.sin(s * 0.9 + az) * v, z = a.z + Math.cos(s * 0.7 + az) * v, y = (o.baixo ? a.y : _sobre(x, a.y, z)) + Math.sin(s * 1.1 + az * 2) * v;   // un chisco de vida, coma nunha cámara de verdade
    return { x, y, z, mx: b.x, my: b.y + relH(b.x, b.z) - relH(x, z), mz: b.z, fov: lerp(f0, f1, e) };
  }, ...o };
}
const _cA = new THREE.Vector3();
/* volta arredor dun punto: raio, altura e ángulo, do comezo ao final */
function cVolta(t, c, r0, r1, h0, h1, a0, a1, f0 = 45, f1 = f0, o = {}) {
  const n = 9, P = []; for (let i = 0; i < n; i++) { const k = i / (n - 1), a = lerp(a0, a1, k), r = lerp(r0, r1, k); P.push([c[0] + Math.sin(a) * r, c[1] + lerp(h0, h1, k), c[2] + Math.cos(a) * r]); } return cVia(t, P, [c], f0, f1, o);
}

/* ---------- arrincar e rematar ---------- */
const CINE_XA = ['st', 'vx', 'vy', 'vz', 'onda', 'wall', 'glide', 'salto', 'landT', 'colaT', 'agua', 'anchor', 'sw'];
function cine(D, fin) {
  escFin(true); const p = G.player.ped, C = { D, id: D.id, s: 0, i: -1, feito: 0, cousas: [], garda: [], dur: D.planos.reduce((a, q) => a + q.t, 0), xoga: [] };
  C.antes = { p: { x: p.x, y: p.y, z: p.z, yaw: p.yaw }, XA: Object.fromEntries(CINE_XA.map(k => [k, XA[k]])), camYaw, camPitch, h: G.hour, abs: G.absHour, T: { est: TEMPO.est, resta: TEMPO.resta, nub: TEMPO.nub, chu: TEMPO.chu, neb: TEMPO.neb, mollado: TEMPO.mollado }, pose: XAM.pose };
  C.vista = cineXaVista(D.id) || !!D.repite; CINE.on = C; CINE.xacia = null; CINE.foco = null; CINE.aviso = 0; camPitch = C.antes.camPitch;
  Object.assign(XA, { st: 'ground', vx: 0, vy: 0, vz: 0, onda: null, wall: null, glide: false, salto: false, colaT: 0 }); XAM.pose = null; XAM.festaT = 0;
  escena(D.planos, () => fin && fin()); ESC.on.real = true; ESC.on.cine = C; document.body.classList.add('cine'); cineDica(); cineMusica(D.musica, C.dur);
  $('cineVeo').style.transition = ''; if (D.prepara) D.prepara(C); updateCine(0);
}
function cineFin() {                                            // chámao escFin: tanto se remata coma se se salta
  const C = CINE.on; if (!C) return; CINE.on = null; const A = C.antes, p = G.player.ped; for (const f of C.xoga.reverse()) try { f(); } catch (e) { console.warn('cine', e); }
  for (const [o, v] of C.garda.reverse()) Object.assign(o, v); for (const o of C.cousas) cineTira(o); cineSonsFora();
  Object.assign(p, A.p); Object.assign(XA, A.XA); camYaw = A.camYaw; camPitch = A.camPitch; XAM.pose = A.pose; if (Math.abs(angDiff(G.hour / 12 * Math.PI, A.h / 12 * Math.PI)) > 0.02 || C.mudouHora) { G.hour = A.h; envTimer = 0; lastEnvHour = -99; } G.hour = A.h; G.absHour = A.abs; Object.assign(TEMPO, A.T);
  CINE.xacia = CINE.foco = null; ANXO.cine = false; ANXO.fala = 0; ANXO.durme = 0; ANXO.xesto = 'idle'; if (ANXO.ok) { ANXO.v = 0; anxoColoca(...anxoRuta(ANXO.s), 'monta'); }
  for (const o of C.ocultos || []) o.visible = true;
  if (_cx) { for (const q of _cx.peds) q.visible = false; _cxVer(false); }
  document.body.classList.remove('cine'); $('escTexto').hidden = true; $('cineVeo').style.transition = 'opacity .7s'; $('cineVeo').style.opacity = 0; $('cineTon').style.opacity = 0; cineFotoFora(); $('escDica').classList.remove('aviso'); $('escDica').textContent = trad('Toca ou preme Espazo para saltar'); musFinal(false); MUS.pausa = 1.5; camera._init = 0;
  if (C.D.id && save.xacia) { (save.xacia.vistas || (save.xacia.vistas = {}))[C.id] = 1; (save.cine || (save.cine = {}))[C.id] = 1; persist(); }
}
/* saltar: a primeira vez pide confirmación, para que un toque perdido non a coma; se xa se viu, abonda con un */
function cineSalta() {
  const C = CINE.on; if (!C) return false; if (C.s < 0.4) return true; if (C.vista || CINE.aviso > 0) { escFin(); return true; }
  CINE.aviso = 3.5; cineDica(); return true;
}
function cineDica() { const C = CINE.on, d = $('escDica'), a = CINE.aviso > 0; d.classList.toggle('aviso', a); d.textContent = trad(a ? 'Outra vez para saltar a escena' : C && !C.vista ? 'Espazo ou un toque: saltar' : 'Toca ou preme Espazo para saltar'); }
/* gardar como está algo do mundo que a escena vai mover */
function cGarda(o, ...claves) { const C = CINE.on, v = {}; for (const k of claves) v[k] = Array.isArray(o[k]) ? o[k].slice() : o[k]; C.garda.push([o, v]); return o; }
function cPon(o) { CINE.on.cousas.push(o); G.scene.add(o); return o; }
function cineTira(o) { G.scene.remove(o); o.traverse(m => { if (m.geometry && !m.userData.comun) m.geometry.dispose(); for (const t of [].concat(m.material || [])) if (!m.userData.comun) { if (t.map && t.map.userData2) t.map.dispose(); t.dispose(); } }); }

/* ---------- cada fotograma ---------- */
function updateCine(dt) {
  const C = CINE.on, E = ESC.on; if (!C || !E) return; let s = E.t; for (let i = 0; i < E.i; i++) s += E.L[i].t; C.s = s; const P = E.L[E.i], k = Math.min(1, E.t / P.t);
  if (C.i !== E.i) {
    const vai = P.trans || 'corte', antes = C.i >= 0 ? E.L[C.i] : null; if (antes && (vai === 'funde' || vai === 'auga') && !CAM.quieta) cineFotografa(antes, vai, P.dt || (vai === 'auga' ? 1.3 : 1)); else cineFotoFora();
    if (antes && typeof antes.fora === 'function') antes.fora(C); C.i = E.i; if (P.hora !== undefined && Math.abs(P.hora - G.hour) > 0.01) { G.hour = P.hora; C.mudouHora = true; envTimer = 0; lastEnvHour = -99; } if (P.tempo) tempoPon(P.tempo, true);
    if (P.xacia !== undefined) CINE.xacia = P.xacia; if (P.entra) P.entra(C); $('cineTon').style.opacity = P.sepia ? 0.34 : 0; $('cineTon').style.background = P.ton || '#8a5a24';
  }
  while (C.feito < (C.D.feitos || []).length && C.D.feitos[C.feito][0] <= s) C.D.feitos[C.feito++][1](C);
  if (P.cada) P.cada(k, s, dt, C); if (C.D.sempre) C.D.sempre(s, dt, C);
  // fundidos a negro, amodo: metade ao saír e metade ao entrar
  const N = E.L[E.i + 1], d = 0.55; let v = 0; if (P.trans === 'negro' || E.i === 0 && !C.D.xaNegro) v = 1 - _paso(0, E.i ? d : 1.1, E.t); if (N && N.trans === 'negro' || !N && C.D.negroFin) v = Math.max(v, _paso(P.t - (N ? d : 0.9), P.t - 0.03, E.t)); if (C.veo) v = Math.max(v, C.veo); $('cineVeo').style.opacity = v.toFixed(3);
  cineFotoPaso(dt); if (CINE.aviso > 0 && (CINE.aviso -= dt) <= 0) cineDica();
  // subtítulos: quen fala, co seu retrato e a súa voz de letras
  const L = (C.D.textos || []).find(q => s >= q[0] && s < q[0] + q[1]), el = $('escTexto'); if (L !== C.texto) { C.texto = L; el.hidden = !L; if (L) cineSubtitulo(el, L); }
  C.fala = L && s < L[0] + Math.min(L[1] - 0.4, L[3].length * 0.062) ? L[2] : null; if (C.fala && dt && (C.son = (C.son || 0) - dt) <= 0) { C.son = 0.1; const q = C.fala === ANXO_NOME ? ESC_TOM.contos : ESC_TOM[C.fala] || ESC_TOM[(NPCS.find(n => n.name === C.fala) || {}).id] || 0.85; G.sfx.voz('fala', null, q); }
  ANXO.fala = C.fala === ANXO_NOME ? 1 : 0; cineSonsPaso(); if (_cx && C.xente) { for (const q of _cx.peds) _cx.pose(q); _cx.flush(); }
  for (const f of C.vivos || []) f(dt, s);
  // que ninguén se pare diante da cámara nin tape a quen fala
  const q = P.cam(k), nz = P.nitido && (typeof P.nitido === 'function' ? P.nitido() : P.nitido), dx = nz ? nz[0] - q.x : 0, dz = nz ? nz[2] - q.z : 0, ll = dx * dx + dz * dz || 1; if (!C.ocultos) { C.ocultos = new Set(); C.seus = new Set(NPCS.map(n => n.p)); }
  for (const o of world.crowd.peds) if (o.visible && !C.seus.has(o)) { const u = nz ? clamp(((o.x - q.x) * dx + (o.z - q.z) * dz) / ll, 0, 1) : 0; if (Math.hypot(o.x - q.x - dx * u, o.z - q.z - dz * u) < 3.5) { o.visible = false; C.ocultos.add(o); } }
  // o lugar que levan o sol, as sombras e as farolas
  const p = G.player.ped, X = CINE.xacia; if (X) { if (typeof X === 'function') X(k, s, dt, C); } else { const f = P.foco || C.D.foco; if (f) { p.x = f[0]; p.z = f[1]; p.y = groundH(f[0], f[1]); } }
}
function cineSubtitulo(el, L) {
  el.textContent = ''; const s = portraitFor(L[2]), quen = L[2] && L[2] !== 'Narrador'; el.classList.toggle('con-cara', !!quen);
  if (quen) { if (s) { const i = document.createElement('img'); i.src = s; i.alt = ''; el.append(i); } const d = document.createElement('div'), b = document.createElement('b'); b.textContent = trad(L[2]); const t = document.createElement('span'); t.textContent = trad(L[3]); d.append(b, t); el.append(d); } else el.textContent = trad(L[3]);
  el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
}
/* a Xacia nas escenas: sitio, postura e nado. dive = baixo a auga */
function cXacia(o) { const p = G.player.ped; Object.assign(XA, { st: o.dive ? 'dive' : 'ground', vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0 }); if (o.x !== undefined) { p.x = o.x; p.z = o.z; p.y = o.y !== undefined ? o.y : xaFloor(o.x, o.z, o.auga ? XA_AUGA : 999); } if (o.yaw !== undefined) p.yaw = o.yaw; XAM.pose = o.pose || null; CINE.xacia = CINE.xacia || {}; CINE.xacia.xiro = o.xiro || null; return p; }
/* un personaxe da historia, no sitio que faga falta */
function cNpc(id, x, z, yaw, o = {}) { const n = npcDe(id); if (!n) return null; const p = n.p; if (!CINE.on.garda.some(q => q[0] === p)) { cGarda(p, 'x', 'y', 'z', 'yaw', 'manual', 'arms', 'armUp', 'nod', 'look', 'walk', 'run', 'sit', 'talking', 'phase', 'visible', 'kneel'); CINE.on.xoga.push(() => { p._sm = null; }); } Object.assign(p, { x, z, y: groundH(x, z), yaw, manual: true, visible: true, walk: 0, armUp: 0, ...o }); p._sm = null; return p; }

/* ---------- xente de máis: lavandeiras, canteiros, ferreiros... ---------- */
/* ollos, cellas e boca: a xente da rúa vese de lonxe e non os leva; estes si que saen de preto */
const _ollos = () => mergeGeos([-1, 1].flatMap(l => [xform(new THREE.SphereGeometry(0.0135, 8, 6), l * 0.043, 0.012, 0.106, 0, 0, 0, 1, 1.25, 0.6), xform(new THREE.BoxGeometry(0.036, 0.007, 0.008), l * 0.044, 0.042, 0.104, l * 0.4, 0, l * -0.12)]).concat([xform(new THREE.BoxGeometry(0.036, 0.006, 0.006), 0, -0.055, 0.1)]));
let _cx = null; const _cxVer = v => { for (const k in _cx.meshes) _cx.meshes[k].visible = v; };
function cXente(L) {
  if (!_cx) { const v = _rng; _rng = mulberry32(77); _cx = new Crowd(G.scene, 14); for (let i = 0; i < 14; i++) _cx.add({ immune: true, visible: false }); _rng = v; _cx.meshes.hair.geometry.rotateX(-0.72); }
  _cxVer(true); CINE.on.xente = true; _cx.peds.forEach((p, i) => { const o = L[i]; p.visible = !!o; if (!o) return; const { cores, ...r } = o; Object.assign(p, { walk: 0, run: 0, sit: 0, lie: 0, armUp: 0, kneel: 0, arms: null, nod: 0, look: 0, scale: 1, fat: 1, yaw: 0, _sm: null }, r); if (p.y === undefined || r.y === undefined) p.y = groundH(p.x, p.z); if (cores) { Object.assign(p.col, cores); _cx.paint(p); }
    cPeza(p, 'head', _ollos(), '#1c1310'); }); return _cx.peds.slice(0, L.length);
}
/* roupa pegada ao corpo da xente de máis: saias, panos, mandís */
function cPeza(p, parte, geo, cor, lado = 0) { const m = cPon(new THREE.Mesh(geo, std({ color: cor, roughness: 0.95, side: THREE.DoubleSide }))), i = ['torso', 'hips', 'head', 'hair'].includes(parte) ? p.idx : p.idx * 2 + lado; m.matrixAutoUpdate = false; m.castShadow = true; m.frustumCulled = false; (CINE.on.vivos = CINE.on.vivos || []).push(() => { m.visible = p.visible; _cx.meshes[parte].getMatrixAt(i, m.matrix); m.matrixWorldNeedsUpdate = true; }); return m; }
const CX_MOVE = {        // brazos: [ombro adiante, ombro fóra, cóbado] × 2
  lava: t => { const a = Math.sin(t * 4.4); return [-1.05 - a * 0.28, 0.1, 0.25 + a * 0.35, -1.05 - a * 0.28, -0.1, 0.25 + a * 0.35]; },
  martelo: t => { const f = (t * 0.95) % 1, a = f < 0.55 ? _suave(f / 0.55) : 1 - ((f - 0.55) / 0.13 > 1 ? 1 : ((f - 0.55) / 0.13) ** 2); return [-0.75, 0.25, 0.7, -0.7 - a * 1.75, -0.1, 0.5 + a * 0.75]; },
  cicel: t => { const f = (t * 1.7) % 1, a = f < 0.6 ? _suave(f / 0.6) : 1 - Math.min(1, (f - 0.6) / 0.18); return [-1.15, 0.2, 0.55, -0.95 - a * 0.55, -0.25, 0.55 + a * 0.85]; },
  sostén: () => [-1.0, 0.15, 0.75, -1.0, -0.15, 0.75], sinala: t => [0.1, -0.1, 0.2, -1.45, 0.15 + Math.sin(t) * 0.04, 0.1], conta: t => [-0.7 + Math.sin(t * 2.1) * 0.25, -0.35, 1, -0.7 + Math.cos(t * 1.8) * 0.25, 0.35, 1], gaita: t => [-0.45, 0.3, 1.25, -0.6 + Math.sin(t * 5) * 0.03, -0.32, 1.1],
};
const cBrazos = (p, k, t) => { const a = CX_MOVE[k](t); p.arms = [a[0], a[1], a[2], a[3], a[4], a[5]]; };

/* ---------- aire: néboa, raios de luz e motas ---------- */
/* bancos de néboa: planos brandos que derivan. L: [[x, y, z, tamaño]] */
function cBruma(L, cor = 0xdfe8ee, op = 0.3, v = 0.5) {
  const g = new THREE.Group(); L.forEach(([x, y, z, s], i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: world.smoke.tex, color: cor, transparent: true, opacity: 0, depthWrite: false, fog: false, rotation: i * 1.7 })); m.position.set(x, y, z); m.scale.set(s, s * 0.45, 1); m.userData = { x, z, i, comun: false }; g.add(m); }); cPon(g); g.userData.op = op;
  (CINE.on.vivos = CINE.on.vivos || []).push((dt, s) => { for (const m of g.children) { const u = m.userData, d = Math.hypot(camera.position.x - m.position.x, camera.position.z - m.position.z); m.position.x = u.x + Math.sin(s * 0.13 * v + u.i) * 2.4 + s * v * 0.3; m.position.z = u.z + Math.cos(s * 0.11 * v + u.i * 2) * 1.8; m.material.opacity = g.userData.op * (0.7 + 0.3 * Math.sin(s * 0.5 + u.i * 1.3)) * _cl(1.5, 9, d); } }); return g;
}
let _raioTex = null;
/* raios de luz: planos cruzados con degradado, dende [x,y,z] cara a [dx,dy,dz] */
function cRaios(x, y, z, dir, longo, ancho, cor = 0xffe2a8, op = 0.28, n = 5) {
  if (!_raioTex) { const c = cnv(64, 256), k = c.getContext('2d'), im = k.createImageData(64, 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 64; i++) { const u = i / 63 * 2 - 1, a = Math.cos(u * 1.5708) ** 2 * Math.min(1, j / 20) * (1 - j / 255) ** 1.3, o = (j * 64 + i) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = 255; im.data[o + 3] = a * 255; } k.putImageData(im, 0, 0); _raioTex = toTex(c, false); }
  const g = new THREE.Group(), D = new THREE.Vector3(...dir).normalize(), lado = new THREE.Vector3(0, 1, 0).cross(D).normalize(); g.position.set(x, y, z);
  for (let i = 0; i < n; i++) { const w = ancho * (0.16 + (i * 7 % 5) * 0.05), q = new THREE.PlaneGeometry(w, longo); q.translate(0, -longo / 2, 0); const m = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ map: _raioTex, color: cor, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), D); m.position.copy(lado).multiplyScalar((i / (n - 1) - 0.5) * ancho); m.frustumCulled = false; g.add(m); }
  cPon(g); g.userData.op = op; (CINE.on.vivos = CINE.on.vivos || []).push((dt, s) => g.children.forEach((m, i) => { m.material.opacity = g.userData.op * (0.65 + 0.35 * Math.sin(s * (0.35 + i * 0.07) + i * 2)); })); return g;
}
/* motas de luz ou po que flotan nunha caixa; faino todo a tarxeta gráfica */
function cMotas(c, r, n, cor = 0xffe2a0, tam = 0.05, sobe = 0.1) {
  n = Math.round(n * (Q === 'low' ? 0.4 : Q === 'med' ? 0.7 : 1)); const P = new Float32Array(n * 3), A = new Float32Array(n), az = mulberry32(n + 3); for (let i = 0; i < n; i++) { P.set([(az() * 2 - 1) * r[0], (az() * 2 - 1) * r[1], (az() * 2 - 1) * r[2]], i * 3); A[i] = az(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.BufferAttribute(A, 1)); const y0 = relH(c[0], c[2]);
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uC: { value: new THREE.Vector3(c[0], c[1] + y0, c[2]) }, uR: { value: new THREE.Vector3(...r) }, uK: { value: new THREE.Color(cor) }, uS: { value: tam }, uV: { value: sobe }, uO: { value: 1 }, uH: { value: 1 } },
    vertexShader: `attribute float aA; uniform float uT, uS, uV, uH; uniform vec3 uC, uR; varying float vA; void main(){ vec3 q = position; q.y = mod(q.y + uR.y + uT * uV * (.5 + aA), 2. * uR.y) - uR.y; q.x += sin(uT * (.3 + aA * .4) + aA * 40.) * .6; q.z += cos(uT * (.25 + aA * .3) + aA * 70.) * .6; vec3 e = abs(q) / uR; vA = (1. - smoothstep(.7, 1., max(e.x, max(e.y, e.z)))) * (.55 + .45 * sin(uT * (1. + aA) + aA * 90.)); vec4 mv = viewMatrix * vec4(uC + q, 1.); vA *= smoothstep(.3, 1.2, -mv.z); gl_PointSize = clamp(uS * (.5 + aA) * uH / max(.2, -mv.z), 1., 26.); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uK; uniform float uO; varying float vA; void main(){ float r = length(gl_PointCoord - .5) * 2.; if (r > 1.) discard; gl_FragColor = vec4(uK * pow(1. - r, 1.6) * vA * uO, 1.); }` }));
  m.frustumCulled = false; m.renderOrder = 4; cPon(m); (CINE.on.vivos = CINE.on.vivos || []).push((dt, s) => { const U = m.material.uniforms; U.uT.value = s; U.uH.value = renderer.domElement.height * projY(); }); return m;
}
const projY = () => camera.projectionMatrix.elements[5] * 0.5;

/* ---------- foto do que se ve: para fundir planos e para láminas e placas ---------- */
function cineFotografa(plano, tipo, d) {
  try { escPon(plano.cam(1)); draw(); const c = $('cineFoto'), v = renderer.domElement, w = c.width = Math.min(960, v.width), h = c.height = Math.round(w * v.height / v.width); if (!CINE.fonte) CINE.fonte = document.createElement('canvas'); CINE.fonte.width = w; CINE.fonte.height = h; CINE.fonte.getContext('2d').drawImage(v, 0, 0, w, h); c.getContext('2d').drawImage(CINE.fonte, 0, 0); c.style.opacity = 1; c.hidden = false; CINE.fotoT = 0; CINE.fotoD = d; CINE.fotoTipo = tipo; } catch (e) { cineFotoFora(); }
}
function cineFotoPaso(dt) {
  const c = $('cineFoto'); if (c.hidden) return; CINE.fotoT += dt; const k = CINE.fotoT / CINE.fotoD; if (k >= 1) { cineFotoFora(); return; } c.style.opacity = (1 - _suave(k)).toFixed(3);
  if (CINE.fotoTipo === 'auga') { const x = c.getContext('2d'), w = c.width, h = c.height, f = 6, a = _paso(0, 0.5, k) * w * 0.035; for (let y = 0; y < h; y += f) { const o = Math.sin(y * 0.035 + CINE.fotoT * 7) * a + Math.sin(y * 0.09 - CINE.fotoT * 5) * a * 0.4; x.drawImage(CINE.fonte, 0, y, w, f, o - w * 0.02, y, w * 1.04, f); } }
}
function cineFotoFora() { const c = $('cineFoto'); if (c) { c.hidden = true; c.style.opacity = 0; } }
/* textura co que se vería dende un plano; sepia para as placas de Nuno */
function cineLamina(cam, o = {}) {
  const w = o.w || 768, h = o.h || 432, c = cnv(w, h), x = c.getContext('2d'), v = renderer.domElement; const vai = ESC.on; escPon(cam); if (o.antes) o.antes(); draw(); const r = Math.min(v.width / w, v.height / h), sw = w * r, sh = h * r; x.drawImage(v, (v.width - sw) / 2, (v.height - sh) / 2, sw, sh, 0, 0, w, h); ESC.on = vai;
  if (o.sepia) { const im = x.getImageData(0, 0, w, h), d = im.data, az = mulberry32(4); for (let i = 0; i < d.length; i += 4) { let l = (d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15) / 255; l = clamp((l - 0.45) * 1.15 + 0.5, 0, 1); const q = i / 4, u = (q % w) / w - 0.5, y = (q / w | 0) / h - 0.5, vg = 1 - clamp((u * u + y * y) * 1.7 - 0.25, 0, 0.8), g = (az() - 0.5) * 0.09, t = clamp(l * vg + g, 0, 1); d[i] = 40 + t * 205; d[i + 1] = 26 + t * 186; d[i + 2] = 14 + t * 142; } x.putImageData(im, 0, 0); x.strokeStyle = 'rgba(235,215,170,.35)'; for (let i = 0; i < 9; i++) { const a = az() * w, b = az() * h; x.lineWidth = 0.6; x.beginPath(); x.moveTo(a, b); x.lineTo(a + (az() - 0.5) * 60, b + az() * 90); x.stroke(); } }
  if (o.acuarela) { const im = x.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) { const y = Math.round(d[i + k] / 26) * 26; d[i + k] = Math.min(255, y * 0.8 + [62, 54, 40][k]); } x.putImageData(im, 0, 0); }
  const t = toTex(c); t.userData2 = 1; return t;
}

/* ---------- desenfoque de lente (só en ordenador, e se vai sobrado) ---------- */
const LENTE = { rt: null, tex: null, q: null, lento: 0, off: false };
const lenteVale = () => { const C = CINE.on, E = ESC.on; return !!C && E && !LENTE.off && Q !== 'low' && !appMode() && !isTouch && E.L[E.i] && E.L[E.i].nitido; };
function lentePasa() {     // vai despois do debuxo normal: garda a cor, volve debuxar só a distancia e mestura
  const N = ESC.on.L[ESC.on.i].nitido, foco = typeof N === 'function' ? N() : N, v = renderer.domElement, w = v.width, h = v.height, L = LENTE;
  if (!L.q) {
    L.dm = new THREE.ShaderMaterial({ side: THREE.DoubleSide, skinning: true, blending: THREE.NoBlending, uniforms: { ...RELEVO.U, uRel: { value: 0 } },
      vertexShader: `#include <common>
#include <skinning_pars_vertex>
uniform float uRel; ${RELEVO_GLSL} varying float vZ;
void main(){
#include <skinbase_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec4 q = vec4(transformed, 1.);
#ifdef USE_INSTANCING
q = instanceMatrix * q;
#endif
q = modelMatrix * q; if (uRel > .5) q.y += relieveH(q.xz); q = viewMatrix * q; vZ = -q.z; gl_Position = projectionMatrix * q; }`,
      fragmentShader: '#include <packing>\nvarying float vZ; void main(){ gl_FragColor = packDepthToRGBA(clamp(vZ / 400., 0., .9999)); }' }); L.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); L.esc = new THREE.Scene();
    L.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { tC: { value: null }, tD: { value: null }, uD: { value: 5 }, uP: { value: new THREE.Vector2() }, uA: { value: 1 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `#include <packing>
uniform sampler2D tC, tD; uniform float uD, uA; uniform vec2 uP; varying vec2 vUv;
float lonxe(vec2 u){ return max(.05, unpackRGBAToDepth(texture2D(tD, u)) * 400.); }
float circulo(float d){ return clamp(abs(d - uD) / d * 1.25 - .09, 0., 1.) * (d < uD ? .75 : 1.); }
void main(){ float c = circulo(lonxe(vUv)); vec3 s = texture2D(tC, vUv).rgb * 1.; s *= s; float w = 1.; float R = c * 11. * uA;
  float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.283;
  for (int i = 0; i < 20; i++) { float f = float(i) + .5, r = sqrt(f / 20.) * R, a = f * 2.39996 + g * .25; vec2 u = vUv + vec2(cos(a), sin(a)) * r * uP; float q = circulo(lonxe(u)); float p = step(r / (11. * uA) - .06, q) * (q > .02 ? 1. : .0); vec3 t = texture2D(tC, u).rgb; t *= t; p *= 1. + dot(t, vec3(.6)); s += t * p; w += p; }
  gl_FragColor = vec4(sqrt(s / w), 1.); }` })); L.q.frustumCulled = false; L.esc.add(L.q);
  }
  if (L.w !== w || L.h !== h) { L.w = w; L.h = h; if (L.rt) { L.rt.dispose(); L.tex.dispose(); } L.rt = new THREE.WebGLRenderTarget(w >> 1, h >> 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); L.tex = new THREE.DataTexture(new Uint8Array(w * h * 3), w, h, THREE.RGBFormat); L.tex.minFilter = L.tex.magFilter = THREE.LinearFilter; }
  renderer.copyFramebufferToTexture(new THREE.Vector2(), L.tex);
  const fora = []; scene.traverseVisible(o => { if ((o.isMesh || o.isPoints || o.isSprite || o.isLine) && (o.isSprite || o.isPoints || o.isLine || [].concat(o.material).some(m => m.transparent || m.isShaderMaterial))) fora.push(o); }); for (const o of fora) o.visible = false;
  const sm = renderer.shadowMap, u0 = sm.needsUpdate; sm.needsUpdate = false; L.dm.uniforms.uRel.value = RELEVO.on ? 1 : 0; const om = scene.overrideMaterial, bg = scene.background; scene.overrideMaterial = L.dm; scene.background = null; const cc = new THREE.Color(); renderer.getClearColor(cc); const ca = renderer.getClearAlpha(); renderer.setClearColor(0xffffff, 1); renderer.setRenderTarget(L.rt); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.setClearColor(cc, ca); scene.overrideMaterial = om; scene.background = bg; sm.needsUpdate = u0; for (const o of fora) o.visible = true;
  const U = L.q.material.uniforms, dy = relH(foco[0], foco[2]); U.tC.value = L.tex; U.tD.value = L.rt.texture; U.uD.value = Math.max(0.3, Math.hypot(foco[0] - camera.position.x, foco[1] + dy - camera.position.y, foco[2] - camera.position.z)); U.uP.value.set(1 / w, 1 / h); U.uA.value = h / 720;
  const ac = renderer.autoClear; renderer.autoClear = false; renderer.render(L.esc, L.cam); renderer.autoClear = ac;
}
function cineDespois() { if (!lenteVale()) return; const L = LENTE; if (!window.__test) { L.lento = G.real > 0.045 ? L.lento + 1 : Math.max(0, L.lento - 0.5); if (L.lento > 25) { L.off = true; return; } } try { lentePasa(); } catch (e) { L.off = true; renderer.setRenderTarget(null); console.warn('lente', e); } }

/* ---------- son situado no espazo ---------- */
const CSON = { auga: ['bandpass', 850, 0.6, 0.5], regueiro: ['bandpass', 1700, 1.1, 0.4], vento: ['bandpass', 420, 0.8, 0.5], xente: ['bandpass', 520, 1.6, 0.35], lume: ['lowpass', 700, 0.4, 0.5], vapor: ['highpass', 2600, 0.5, 0.12] };
function cSon(tipo, x, y, z, vol = 1) {
  const ac = G.sfx.ac; if (!ac) return null; try {
    if (!CINE.ruido) { const b = CINE.ruido = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = b.getChannelData(0); let k = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; k = (k + 0.03 * w) / 1.03; d[i] = w * 0.35 + k * 3.2; } }
    const [t, f, q, v] = CSON[tipo], s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(), p = cPanner(x, y, z); s.buffer = CINE.ruido; s.loop = true; fl.type = t; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; g.gain.setTargetAtTime(v * vol, ac.currentTime, 0.6); s.connect(fl); fl.connect(g); g.connect(p); p.connect(G.sfx.out); s.start(0, Math.random() * 2);
    const o = { s, g, p }; if (tipo === 'xente' || tipo === 'auga') { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = tipo === 'xente' ? 3.1 : 0.4; lg.gain.value = v * vol * 0.3; l.connect(lg); lg.connect(g.gain); l.start(); o.l = l; } CINE.sons.push(o); return o;
  } catch (e) { return null; }
}
function cPanner(x, y, z) { const p = G.sfx.ac.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 6; p.rolloffFactor = 1.1; p.setPosition(x, y, z); return p; }
function cineSonsPaso() { const ac = G.sfx.ac; if (!ac) return; const l = ac.listener, c = camera.position; camera.getWorldDirection(_cA); if (l.positionX) { l.positionX.value = c.x; l.positionY.value = c.y; l.positionZ.value = c.z; l.forwardX.value = _cA.x; l.forwardY.value = _cA.y; l.forwardZ.value = _cA.z; l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0; } else { l.setPosition(c.x, c.y, c.z); l.setOrientation(_cA.x, _cA.y, _cA.z, 0, 1, 0); } }
function cineSonsFora() { const ac = G.sfx.ac; for (const o of CINE.sons) try { o.g.gain.cancelScheduledValues(ac.currentTime); o.g.gain.setTargetAtTime(0, ac.currentTime, 0.15); o.s.stop(ac.currentTime + 0.9); if (o.l) o.l.stop(ac.currentTime + 0.9); } catch (e) { } CINE.sons = []; }
/* golpes soltos: ferro, pedra, obturador, folla, campá, latexo. x,y,z: onde soa */
const CGOLPE = {
  ferro: [[1870, 0.5, 0.1, 'triangle'], [2790, 0.38, 0.06, 'sine'], [4410, 0.22, 0.04, 'sine']], pedra: [[1250, 0.05, 0.09, 'square'], [640, 0.07, 0.07, 'triangle']], obturador: [[2100, 0.025, 0.05, 'square'], [900, 0.04, 0.06, 'square']], folla: [], campa: [[392, 3.2, 0.1, 'sine'], [784, 2.2, 0.045, 'sine'], [1012, 1.4, 0.03, 'sine'], [1568, 0.9, 0.016, 'sine']], latexo: [[58, 0.32, 0.26, 'sine']], cristal: [[2350, 0.9, 0.035, 'sine'], [3520, 0.7, 0.025, 'sine'], [4699, 0.5, 0.015, 'sine']], racha: [[180, 0.25, 0.2, 'sawtooth'], [3100, 0.18, 0.07, 'square'], [5200, 0.3, 0.03, 'sine']],
};
function cGolpe(k, x, y, z, v = 1) {
  const ac = G.sfx.ac; if (!ac || G.paused) return; const p = x === undefined ? G.sfx.out : cPanner(x, y, z); if (x !== undefined) p.connect(G.sfx.out); const t = ac.currentTime;
  for (const [f, d, a, tipo] of CGOLPE[k]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(a * v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(p); o.start(t); o.stop(t + d + 0.05); }
  if (k === 'folla' || k === 'racha' || k === 'pedra') { if (!CINE.ruido) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), d = k === 'folla' ? 0.45 : 0.16; s.buffer = CINE.ruido; f.type = 'bandpass'; f.frequency.setValueAtTime(k === 'folla' ? 2600 : 1500, t); f.Q.value = 0.7; if (k === 'folla') f.frequency.linearRampToValueAtTime(5200, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16 * v, t + (k === 'folla' ? 0.18 : 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f); f.connect(g); g.connect(p); s.start(t, Math.random()); s.stop(t + d + 0.05); }
}
/* música da escena: as partes estíranse un chisco para que rematen a xeito co último plano */
function cineMusica(L, dur) { if (!L) return; const tot = L.reduce((a, S) => a + S.passo * (S.corch || MUS_COMP), 0), k = clamp((dur + 0.6) / tot, 0.82, 1.22); musFinal(true, L.map(S => ({ ...S, passo: S.passo * k, lida: false, subida: false, mais: (S.mais || []).map(m => m.slice(0, 4)) }))); }
/* a música e a Xacia obedecen ao reloxo da escena */
const cineReloxo = () => { if (CINE.on && MUSF.on) MUSF.t = CINE.on.s; };
