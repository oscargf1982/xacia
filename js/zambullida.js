'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · a gran zambullida
   Un picado dende máis de cen metros que remata na fonte grande do Parque dos Condes: a auga sae toda polos aires,
   a fonte queda baleira e éncese outra vez amodo mentres a xente acode a aplaudir e saen fogos de artificio.
   A primeira vez dá un logro (save.logros.fonte leva a conta). Pódese repetir cando a fonte volve estar chea.
   ========================================================== */
const ZAM = { alto: 100, r: 11.6, chan: 0.42, auga: 0.72, enche: 5, chea: 27, fin: 30, on: false, t: 0, quen: [], P: null };      // metros e segundos dende o golpe
const zamPerto = (x, z, r = ZAM.r) => Math.hypot(x - PRAZA.x, z - PRAZA.z) < r;
/* o fondo da fonte, para quen está dentro */
const zamChan = (x, z) => zamPerto(x, z, 12) ? ZAM.chan : -1e9;
/* ¿este picado vai á fonte? Quen mantén a cola máis aló do brillo (xa non quere remontar) e anda por riba dela, cae dentro: endereza a caída cara ao centro.
   Antes do brillo non se toca nada, para non estorbar a quen encadea picados sobre o parque */
function zamGuia(p, h) {
  const Q = XA.pic; if (!Q || ZAM.on || EPI.on || RET.on || Q.t < PIC.brilla + PIC.dura) return 0;
  const t = Math.max(0.05, (p.y - ZAM.auga) / Math.max(24, -XA.vy)), f = XV.mag ? 1 : 0.4, ata = Math.min(36, 9 + t * 11);      // canto máis arriba, de máis lonxe chega
  if (!Q.chama && !zamPerto(p.x, p.z, XV.mag ? ata * 0.7 : ata) && !zamPerto(p.x + XA.vx * t * f, p.z + XA.vz * t * f, ata * 0.8)) return 0; Q.chama = true;
  const k = 1 - Math.exp(-h * 5); XA.vx = lerp(XA.vx, (PRAZA.x - p.x) / Math.max(t, 0.25), k); XA.vz = lerp(XA.vz, (PRAZA.z - p.z) / Math.max(t, 0.25), k);
  return zamPerto(p.x + XA.vx * t, p.z + XA.vz * t) ? 2 : 1;      // 1: vai virando cara a ela; 2: xa cae dentro
}
/* calquera picado que acabe na fonte entra na auga, tamén os de menos altura */
function zamCae(p) { if (ZAM.on) return 0; const t = Math.max(0, (p.y - ZAM.auga) / Math.max(12, -XA.vy)); return zamPerto(p.x + XA.vx * t, p.z + XA.vz * t) ? 2 : 0; }
/* se non chega aos cen metros, só salpica (e di canto faltou, se xa era alto) */
function zamPouco(p) {
  for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, v = 1.5 + Math.random() * 3; world.smoke.emit(p.x + Math.cos(a) * 0.6, ZAM.auga + 0.2, p.z + Math.sin(a) * 0.6, Math.cos(a) * v, 4 + Math.random() * 4, Math.sin(a) * v, 0.5, 1, 0xeefaff, 0.8); }
  G.sfx.splash(p); G.shake = Math.max(G.shake || 0, 0.35);
  const m = Math.floor(XA.pic.alto); if (m >= 40 && !EPI.on && !RET.on) toast(`${trad('Picado dende')} ${Math.min(m, ZAM.alto - 1)} m. ${trad('Para baleirar a fonte fan falta 100')}`);
}
const ZAM_VOO = `
attribute vec3 aV; attribute vec3 aX; uniform float uA, uPx; uniform vec3 uO; varying float vA;   // aV: velocidade; aX: atraso, tamaño, azar
void main(){
  float a = uA - aX.x; vec3 p = uO + aV * a * (1. - .05 * a) - vec3(0., 6.2 * a * a, 0.); vA = a < 0. || p.y < uO.y - .6 ? 0. : smoothstep(0., .08, a) * smoothstep(4.6, 3., a) * (.55 + .4 * aX.z);
  vec4 mv = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = vA < .01 ? 0. : clamp(uPx * aX.y * (1. + a * .5) / -mv.z, 1.5, uPx * .16);
}`;
const ZAM_COR = `uniform vec3 uCor; varying float vA; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1. || vA < .01) discard; gl_FragColor = vec4(uCor * (.86 + .14 * (1. - r)), vA * (1. - r) * .9); }`;
/* todo feito na carga: xogando non se crea nada */
function initZambullida(scene) {
  const n = { low: 420, med: 800, high: 1200 }[Q], az = mulberry32(100), V = [], X = [], y = groundH(PRAZA.x, PRAZA.z);
  for (let i = 0; i < n; i++) { const a = az() * 6.283, coroa = i % 3, v = coroa ? 5 + az() * 9 : az() * 3, s = coroa ? 9 + az() * 10 : 14 + az() * 13; V.push(Math.cos(a) * v, s, Math.sin(a) * v); X.push(az() * (coroa ? 0.25 : 0.6), i % 5 ? 0.16 + az() * 0.3 : 0.9 + az() * 1.3, az()); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('aV', g.attributes.position); g.setAttribute('aX', new THREE.Float32BufferAttribute(X, 3));
  const U = ZAM.U = { uA: { value: 99 }, uPx: { value: 600 }, uO: { value: new THREE.Vector3(PRAZA.x, y + 0.6 + relH(PRAZA.x, PRAZA.z), PRAZA.z) }, uCor: { value: new THREE.Color(0xe4f6fb) } };
  const m = ZAM.gotas = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: ZAM_VOO, fragmentShader: ZAM_COR, transparent: true, depthWrite: false })); m.frustumCulled = false; m.visible = false; m.renderOrder = 5; scene.add(m);
  // o fondo mollado, coas súas lousas e o sumidoiro: só se ve sen auga
  const cv = cnv(512, 512), x = cv.getContext('2d'); x.fillStyle = '#8fb3a8'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 32; i++) for (let j = 0; j < 32; j++) { x.fillStyle = `rgba(${az() < 0.5 ? '30,60,58' : '225,240,232'},${az() * 0.16})`; x.fillRect(i * 16, j * 16, 16, 16); }
  x.fillStyle = 'rgba(52,84,80,.55)'; for (let i = 0; i <= 32; i++) { x.fillRect(i * 16 - 1, 0, 1.6, 512); x.fillRect(0, i * 16 - 1, 512, 1.6); }
  for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(48,92,92,${0.1 + az() * 0.16})`; x.beginPath(); x.ellipse(az() * 512, az() * 512, 14 + az() * 48, 9 + az() * 26, az() * 3, 0, 7); x.fill(); }
  x.fillStyle = '#39443f'; x.beginPath(); x.arc(256, 256, 11, 0, 7); x.fill();
  const tf = toTex(cv); tf.viva = true;
  const f = ZAM.fondo = new THREE.Mesh(new THREE.CircleGeometry(12, 48), std({ map: tf, color: 0xb4bdb8, roughness: 0.5, envMapIntensity: 0.5, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); f.rotation.x = -Math.PI / 2; f.position.set(PRAZA.x, ZAM.chan + 0.06, PRAZA.z); f.receiveShadow = true; f.visible = false; scene.add(f);
  // a columna e a coroa: medran e baixan coa escala vertical
  const J = new Chorros(), c = [PRAZA.x, PRAZA.z, 0];
  J.torre(...c, [[0, 3.4, 0.9], [0.25, 2.3, 0.95], [0.6, 1.7, 0.9], [0.85, 1.9, 0.6], [1, 2.6, 0]], { lados: 20, vel: 1.6, ru: 5, rv: 5 });
  J.torre(...c, [[0, 7, 0.85], [0.14, 8.2, 0.9], [0.28, 9.8, 0.7], [0.38, 11.6, 0]], { lados: 36, vel: 1.2, ru: 14, rv: 4 });
  const k = ZAM.columna = J.malla(scene, chorroMat('chorroCor')); k.userData.vivo = true; k.visible = false; k.renderOrder = 5;
}
function zambulle(p) {
  Object.assign(ZAM, { on: true, t: 0, son: 0, fogos: false, tarxeta: false }); XA.vx = XA.vz = 0; XA.golpe = 0.5; XA.salto = false; xamFesta(5); p.x = lerp(p.x, PRAZA.x, 0.5); p.z = lerp(p.z, PRAZA.z, 0.5);
  G.shake = 1; G.sfx.voz('fogo', p, 1); G.sfx.voz('onda', p, 1.6); G.sfx.splash(p);
  for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283, r = 5 + Math.random() * 6; world.smoke.emit(PRAZA.x + Math.cos(a) * r, 1 + Math.random() * 2, PRAZA.z + Math.sin(a) * r, Math.cos(a) * 7, 3 + Math.random() * 5, Math.sin(a) * 7, 2.2, 1.8, 0xeefaff, 0.4 - 0.22 * G.night); }
  $('toast').classList.remove('show'); const L = save.logros || (save.logros = {}); L.fonte = (L.fonte || 0) + 1; persist(); zamXente();
}
/* a xente que anda preto vén correndo ata o bordo; se hai pouca, chega máis de onde non se ve */
function zamXente() {
  const C = PRAZA, n = Q === 'low' ? 16 : 24, postos = [], fronte = Math.atan2(-Math.cos(camYaw), -Math.sin(camYaw));      // sobre todo, da banda cara á que se mira
  for (let i = 0; i < n; i++) { const a = fronte + ((i + 0.5) / n - 0.5) * 4.4, r = i % 2 ? 15.1 : 13.4; postos.push({ a, x: C.x + Math.cos(a) * r, z: C.z + Math.sin(a) * r }); }
  const L = (POBO.L || []).filter(p => !p.est && !p.par && !p.leva2 && (p.casa || ['walk', 'wander', 'paseo', 'seat'].includes(p.state))).map(p => ({ p, d: p.casa ? 1e3 : Math.hypot(p.x - C.x, p.z - C.z), a: Math.atan2(p.z - C.z, p.x - C.x) })).sort((a, b) => a.d - b.d);
  const mete = (p, s) => { poboFixa(p, p.x, p.z, 'estampa'); Object.assign(p, { est: ZAM, posto: s, chegou: false, casa: false, visible: true, sit: 0, immune: true, pg: 0, garra: null, arms: null, armUp: 0, speed: 2 }); ZAM.quen.push(p); };
  for (const q of L) {
    if (!postos.length) break; const { p } = q;
    if (q.d < 48 && !p.casa) { postos.sort((s, t) => Math.abs(angDiff(s.a, q.a)) - Math.abs(angDiff(t.a, q.a))); if (Math.abs(angDiff(postos[0].a, q.a)) < 0.9 && q.d > 13) { mete(p, postos.shift()); continue; } }
    if (q.d < 90 && !p.casa && naVista(p.x, p.z, 200)) continue;
    let best = null; for (const s of postos) for (const r of [24, 28, 33]) for (const g of [0, 0.15, -0.15]) { const x = C.x + Math.cos(s.a + g) * r, z = C.z + Math.sin(s.a + g) * r; if (!vLibre(x, z, groundH(x, z)) || riverDist(x, z) < RIVER_HW + 1) continue; const v = naVista(x, z, 200) ? 1 : 0; if (!best || v < best.v) best = { v, s, x, z }; }
    if (!best) break; p.x = best.x; p.z = best.z; p.yaw = Math.atan2(C.x - p.x, C.z - p.z); p._sm = null; postos.splice(postos.indexOf(best.s), 1); mete(p, best.s);
  }
}
/* chámao estPensa (js/estampas.js) por cada persoa */
ZAM.move = (p, i, t, dt) => {
  const s = p.posto, d = Math.hypot(s.x - p.x, s.z - p.z);
  if (!p.chegou) { if (d > 0.35) { steerPed(p, s.x, s.z, Math.min(4.4, 1 + d * 1.5), dt); p.y = groundH(p.x, p.z) + (zamPerto(p.x, p.z, PRAZA.r) ? 0.07 : 0); return; } p.chegou = true; p.fase = Math.random() * 6; }
  p.speed = 0; p.walk = lerp(p.walk, 0, Math.min(1, dt * 8)); p.run = 0; p.yaw += angDiff(p.yaw, Math.atan2(PRAZA.x - p.x, PRAZA.z - p.z)) * Math.min(1, dt * 7); p.y = groundH(p.x, p.z) + 0.07;
  const f = p.fase, viva = Math.sin(t * 0.8 + f * 3) > 0.72, a = 0.035 + Math.abs(Math.sin(t * 8.5 + f)) * 0.12;
  if (viva) { p.garra = null; p.arms = [-2.6, -0.3 + Math.sin(t * 9 + f) * 0.12, 0.4, -2.6, 0.3 - Math.sin(t * 9 + f) * 0.12, 0.4]; p.y += Math.abs(Math.sin(t * 7 + f)) * 0.1; }
  else { p.garra = garraDous(p, ...estF(p)(0.32, 0, 1.15 * p.scale), a, 'aberta'); p.arms = [-0.8, -0.25 + a, 1.3, -0.8, 0.25 - a, 1.3]; }
  p.look = 0; p.nod = -0.12 + Math.sin(t * 2 + f) * 0.05;
};
function zamSolta() { for (const p of ZAM.quen) if (p.est === ZAM) { estSolta(p); p.state = 'walk'; p.edge = null; p.target = null; } ZAM.quen = []; }
/* once fogos en vinte segundos, diante da Xacia, moi por baixo do límite de dous por segundo (js/fogos.js) */
function zamFogos() {
  const C = Object.keys(FOG_COR), T = ['bola', 'salgueiro', 'aro'], fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), P = [];
  for (let i = 0; i < 11; i++) { const l = (i % 3 - 1) * 26 + (Math.random() - 0.5) * 12, d = 85 + (i % 2) * 25; P.push([i * 1.75, T[i % 3], fx * d - fz * l, 36 + Math.random() * 12, C[i % C.length], 0.42, fz * d + fx * l]); }
  fogosPrograma(P);
}
function updateZambullida(dt) {
  if (!ZAM.on) return; const t = ZAM.t += dt, p = G.player.ped, F = ZAM.fonte, k = sstep(ZAM.enche, ZAM.chea, t);
  // o golpe
  const a = ZAM.U.uA; a.value = t; ZAM.U.uPx.value = renderer.domElement.height * 0.9; ZAM.gotas.visible = t < 4.8; ZAM.U.uCor.value.setHex(0xe4f6fb).multiplyScalar(1 - 0.55 * G.night);
  const c = ZAM.columna, u = t / 2.6; c.visible = u < 1; if (c.visible) { c.position.y = ZAM.chan; c.scale.y = Math.max(0.01, 24 * Math.sin(Math.min(1, u) ** 0.55 * Math.PI)); }
  // baleira de golpe e éncese amodo; os chorros volven cando xa hai auga
  const nivel = t < ZAM.enche ? lerp(ZAM.auga, ZAM.chan - 0.02, Math.min(1, t * 3)) : lerp(ZAM.chan + 0.08, ZAM.auga, k), q = Math.max(1 - Math.min(1, t * 6), sstep(0.55, 1, k)), y0 = ZAM.auga;
  F.auga.position.y = nivel; F.auga.visible = nivel > ZAM.chan + 0.1; ZAM.fondo.visible = true; F.chorros.visible = q > 0.02; F.chorros.scale.y = Math.max(0.02, q); F.chorros.position.y = y0 * (1 - q) + nivel - y0; F.escumas.visible = q > 0.9;
  if (t > ZAM.enche && t < ZAM.chea && p && Math.random() < dt * 5) { const g = Math.random() * 6.283, r = Math.random() * 9; world.smoke.emit(PRAZA.x + Math.cos(g) * r, nivel + 0.05, PRAZA.z + Math.sin(g) * r, 0, 0.7, 0, 0.3, 0.8, 0xe8fbff, 0.4); }
  if (!ZAM.tarxeta && t > 1.6) { ZAM.tarxeta = true; const n = save.logros.fonte; SEG.cola.unshift({ t: 7, k: trad('Logro') + (n > 1 ? ' ×' + n : ''), n: 'A gran zambullida', x: 'Un picado de máis de cen metros, e a fonte dos Condes, baleira. A praza enteira aplaude.', premio: true }); }
  if (!ZAM.fogos && t > 2.6) { ZAM.fogos = true; zamFogos(); }
  if ((ZAM.son -= dt) < 0 && t > 1.5 && t < ZAM.fin) { ZAM.son = 0.75; const n = ZAM.quen.filter(o => o.chegou).length; if (n) G.sfx.voz('aplauso', { x: PRAZA.x, z: PRAZA.z }, Math.min(1, 0.35 + n / 14)); }
  if (ZAM.quen.length && (t > ZAM.fin || !zamPerto(p.x, p.z, 170) || EPI.on)) zamSolta();
  if (t > ZAM.fin) { ZAM.on = ZAM.fondo.visible = false; F.auga.position.y = y0; F.auga.visible = F.chorros.visible = F.escumas.visible = true; F.chorros.scale.y = 1; F.chorros.position.y = 0; }
}
/* no Caderno só sae cando xa se conseguiu */
function zamCaderno(e, c) {
  const n = save.logros && save.logros.fonte; if (!n) return; const s = e('section'), u = e('ul'), li = e('li', 'si'); s.append(e('h3', '', trad('Logros')), u); li.append(e('strong', '', trad('A gran zambullida') + (n > 1 ? ' ×' + n : '')), e('span', '', trad('Un picado de máis de cen metros, e a fonte dos Condes, baleira. A praza enteira aplaude.'))); u.append(li); c.append(s);
}
