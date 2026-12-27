'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · a xente da rúa
   Cada paseante ten o seu xeito de andar (XEITOS): hai quen vai con présa, coas mans nos petos ou ás costas, mirando o móbil,
   coa compra, co bastón ou correndo. Tamén hai parellas e maiores con nenos da man, xente que senta nas terrazas e nos bancos
   (js/rueiro.js) e, cando chove, paraugas.
   Todo sae do número de cada persoa (xeNum), nunca de R(): o azar da vila non cambia por culpa disto.
   ========================================================== */
/* paso: longo da zancada · abano: canto moven os brazos · bambea: balance do tronco · bota: canto sobe e baixa · inclina: cara adiante
   v: velocidade · man: o que fai cada brazo [esquerdo, dereito] · leva: o que leva na man */
const XEITOS = {
  normal:   { paso: 1,    abano: 1,    bambea: 1,   bota: 1,   inclina: 0,     v: 1 },
  tranquilo:{ paso: 0.86, abano: 0.7,  bambea: 1.5, bota: 0.8, inclina: -0.02, v: 0.8 },
  presa:    { paso: 1.18, abano: 1.35, bambea: 0.7, bota: 1.3, inclina: 0.07,  v: 1.32 },
  garboso:  { paso: 1.06, abano: 1.15, bambea: 2.6, bota: 1.5, inclina: -0.03, v: 1.02 },
  petos:    { paso: 0.92, abano: 1,    bambea: 1.6, bota: 0.9, inclina: 0.03,  v: 0.9, man: ['peto', 'peto'] },
  costas:   { paso: 0.76, abano: 1,    bambea: 1.4, bota: 0.7, inclina: 0.05,  v: 0.7, man: ['costas', 'costas'] },
  mobil:    { paso: 0.78, abano: 0.6,  bambea: 0.8, bota: 0.7, inclina: 0.02,  v: 0.72, man: ['', 'mobil'], leva: 'mobil', cabeza: 0.32 },
  compra:   { paso: 0.92, abano: 0.8,  bambea: 1.8, bota: 0.9, inclina: 0.02,  v: 0.9, man: ['bolsa', ''], leva: 'bolsa' },
  bastón:   { paso: 0.58, abano: 0.45, bambea: 2.2, bota: 0.6, inclina: 0.14,  v: 0.55, man: ['', 'bastón'], leva: 'bastón' },
  velliño:  { paso: 0.66, abano: 0.55, bambea: 1.8, bota: 0.6, inclina: 0.1,   v: 0.65 },
  correr:   { paso: 0.9,  abano: 1,    bambea: 0.6, bota: 1.1, inclina: 0,     v: 1 },
  neno:     { paso: 1.1,  abano: 1.3,  bambea: 1.4, bota: 2.4, inclina: 0,     v: 1 },
};
/* postura de cada brazo: [cara atrás, cara a fóra, cóbado, canto segue abaneando] */
const XEITO_MAN = { peto: [0.34, 0.2, 0.62, 0.12], costas: [0.62, -0.2, 0.42, 0.05], mobil: [-0.5, -0.1, 1.65, 0.05], bolsa: [0.02, 0.1, 0.06, 0.25], 'bastón': [-0.18, 0.1, 0.42, 0.55], paraugas: [-0.42, 0.02, 1.75, 0.04], deLado: [0, 0.16, 0.05, 0.12], arriba: [0, 1.12, 0.1, 0.05] };
const XENTE = { pezas: {}, W: [], pares: 0, cadro: 0 };
const xeNum = (p, k) => cenHash(p.idx * 3.7 + 11, k * 5.3 + 2, k);
const ROUPA_CORES = ['#22405f', '#6e1f36', '#ece6da', '#355a40', '#c2622b', '#23242a', '#74808c', '#b59b72', '#8e2f2b', '#2b6f7b', '#d8c7a0', '#53426f', '#e3bf45', '#a9b8c4', '#c9828a', '#5e7a52', '#e8d7d0', '#3f5b8a', '#9a5a3a', '#7f9fb5'];
const BAIXO_CORES = ['#1f2a44', '#2b2b2e', '#5a4a3a', '#3c4d63', '#77705f', '#17181b', '#6a3d2a', '#4a5f7d', '#9a8e78', '#4d5340', '#50506a'], ZAPATO_CORES = ['#151515', '#3a2a1e', '#e9e9e9', '#5a1e14', '#8a6038', '#2f4866', '#a33a2e'];

/* paseantes de máis polas rúas (QS.mais), cos seus propios dados para non mudar os do resto da vila */
function xenteMais() {
  const C = world.crowd, me = G.player.ped, garda = _rng; _rng = mulberry32(1963);
  const N = NODES.filter(n => Math.hypot(n.x - me.x, n.z - me.z) < 230 && n.edges.some(e => e.road.urban && e.road.type !== 'track'));
  for (let i = 0; i < QS.mais && N.length; i++) {
    const n = pick(N), e = pick(n.edges.filter(q => q.road.urban && q.road.type !== 'track')), t = R(), p = C.add({ state: 'walk', home: 'walk', walkSpeed: RR(1.1, 1.55) }); if (!p) break;
    p.from = n; p.edge = e; p.side = R() < 0.5 ? -1 : 1; const off = pedOffset(e.road) * p.side, dx = e.to.x - n.x, dz = e.to.z - n.z, l = Math.hypot(dx, dz) || 1;
    p.x = n.x + dx * t - dz / l * off; p.z = n.z + dz * t + dx / l * off; p.y = groundH(p.x, p.z);
  }
  _rng = garda;
}
/* chámase despois de poñer aos veciños da historia */
function xenteComeza() {
  xenteMais(); const C = world.crowd, L = C.peds.filter(p => !p.npc && p !== G.player.ped), de = (a, p, k) => a[Math.floor(xeNum(p, k) * a.length)];
  // de dous en dous: parellas, amigas, e maiores cun neno da man
  const W = L.filter(p => p.state === 'walk').sort((a, b) => xeNum(a, 16) - xeNum(b, 16));
  for (let i = 0; i + 1 < W.length; i++) {
    const a = W[i], b = W[i + 1]; if (XENTE.pares * 4 >= W.length) continue; i++; b.from = a.from; b.edge = a.edge; b.side = a.side; b.x = a.x; b.z = a.z; b.y = a.y;
    b.par = a; a.leva2 = b; b.parLado = 1; a.lane = -0.3; XENTE.pares++;
    if (xeNum(a, 2) < 0.42 && !a.old) { b.scale = 0.62 + xeNum(b, 3) * 0.14; b.old = false; if (/^#[89c]/.test(b.col.hair)) b.col.hair = '#5a3a22'; b.neno = true; a.lane = -0.22; }
  }
  for (const p of L) {
    p.col.shirt = de(ROUPA_CORES, p, 5); p.col.shoe = de(ZAPATO_CORES, p, 6); if (!(p.female && xeNum(p, 7) < 0.25)) p.col.pants = de(BAIXO_CORES, p, 8); else p.col.pants = de(ROUPA_CORES, p, 9);
    const h = xeNum(p, 10), par = p.par || p.leva2; let x;
    if (p.neno) x = 'neno';
    else if (par) x = p.old ? 'velliño' : 'tranquilo';
    else if (p.old) x = h < 0.4 ? 'bastón' : h < 0.65 ? 'costas' : h < 0.82 ? 'compra' : 'velliño';
    else if (p.state === 'walk' && h < 0.09) x = 'correr';
    else x = h < 0.24 ? 'normal' : h < 0.38 ? 'presa' : h < 0.5 ? 'petos' : h < 0.62 ? 'mobil' : h < 0.76 ? 'compra' : h < 0.88 ? 'garboso' : 'tranquilo';
    p.xeito = XEITOS[x]; p.xeitoN = x; p.walkSpeed = (p.walkSpeed || 1.3) * p.xeito.v;
    if (x === 'correr') { p.corre = true; p.col.sleeve = true; p.walkSpeed = 3.15 + xeNum(p, 11) * 0.6; }
    p.paraugas = !p.neno && !p.par && !p.corre && xeNum(p, 12) < 0.82; p.pg = 0;
    const T = traxeDe(p)[0]; p.col.shin = T.baixo === 'curto' ? p.col.skin : null; C.paint(p);
  }
  xentePezas(); xenteSenta(L);
}
/* o seguinte brazo: cos dous collidos, a sombriña pásalle á man libre */
function xeMan(p, s) { if (p.pg > 0.02 && s === 1) return XEITO_MAN.paraugas; const m = (p.man || p.xeito.man || '')[s]; return m ? XEITO_MAN[m] : null; }

/* ---------- o que levan nas mans: unha malla instanciada por cousa ---------- */
function xentePezas() {
  const n = world.crowd.max, mat = std({ vertexColors: true, roughness: 0.75, envMapIntensity: 0.4 }), br = new THREE.Color(1, 1, 1);
  const fai = (k, L, sombra) => { const m = new THREE.InstancedMesh(mergeGeos(L.map(([g, c]) => colorize(g, c))), mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < n; i++) m.setColorAt(i, br); m.frustumCulled = false; m.castShadow = sombra; m.receiveShadow = true; m.userData.vivo = true; m.count = 0; G.scene.add(m); XENTE.pezas[k] = m; };
  const caixa = (a, b, c, x, y, z, ry = 0) => xform(boxGeo(a, b, c), x, y, z, ry), vara = (r, h, x, y, z) => xform(new THREE.CylinderGeometry(r, r, h, 6), x, y, z);
  // a bolsa da compra, cunha barra de pan e unhas follas de porro que asoman
  { const g = new THREE.CylinderGeometry(0.155, 0.125, 0.34, 4, 1); g.rotateY(Math.PI / 4); g.scale(1, 1, 0.55); g.translate(0, -0.42, 0); const asa = z => xform(new THREE.TorusGeometry(0.075, 0.008, 5, 10, Math.PI), 0, -0.25, z, 0, 0, 0, 1, 2.9, 1); fai('bolsa', [[g, '#ffffff'], [asa(0.05), '#d8cdb8'], [asa(-0.05), '#d8cdb8'], [xform(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 7), 0.05, -0.2, 0, 0, 0, -0.25), '#c98f4a'], [xform(new THREE.ConeGeometry(0.045, 0.2, 5), -0.06, -0.18, 0.01, 0, 0, 0.3), '#4f7a34']], false); }
  fai('bastón', [[vara(0.013, 0.84, 0, -0.42, 0), '#5a3a22'], [xform(new THREE.CylinderGeometry(0.016, 0.016, 0.13, 6), 0, 0.0, 0.02, 0, Math.PI / 2), '#3a2416'], [vara(0.017, 0.04, 0, -0.83, 0), '#1a1a1a']], false);
  fai('mobil', [[caixa(0.075, 0.15, 0.01, 0, 0.04, 0), '#17191d'], [caixa(0.066, 0.136, 0.002, 0, 0.04, -0.006), '#9fc6e8']], false);
  // paraugas: oito panos cos bordos un pouco caídos, varas e mango
  { const P = [], N = [], U = [], I = [], M = 16, R = [[0, 0.3], [0.24, 0.265], [0.44, 0.175], [0.6, 0.03]]; for (const cara of [1, -1]) { const o = P.length / 3; R.forEach(([r, y], j) => { for (let i = 0; i <= M; i++) { const a = i / M * Math.PI * 2, k = i % 2 ? 0.955 : 1; P.push(Math.sin(a) * r * k, y + (i % 2 ? 0.012 * j : 0) - (cara < 0 ? 0.006 : 0), Math.cos(a) * r * k); N.push(Math.sin(a) * 0.5 * cara, 0.86 * cara, Math.cos(a) * 0.5 * cara); U.push(0, 0); } }); for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < M; i++) { const a = o + j * (M + 1) + i, b = a + M + 1; cara > 0 ? I.push(a, b, a + 1, b, b + 1, a + 1) : I.push(a, a + 1, b, b, a + 1, b + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    fai('paraugas', [[g, '#ffffff'], [vara(0.009, 0.98, 0, -0.13, 0), '#555a60'], [vara(0.016, 0.12, 0, -0.62, 0), '#2a2018'], [vara(0.006, 0.07, 0, 0.33, 0), '#555a60']], true); }
}
const PARAUGAS_CORES = ['#1d1f26', '#1d1f26', '#7a1f33', '#22456b', '#2f5a45', '#c8962e', '#a83a2c', '#5a4a78', '#d8d2c4'], BOLSA_CORES = ['#e8ddc4', '#b8512f', '#3f6f58', '#d9b14a', '#4f6f98', '#e9e6df'];
/* cada fotograma, coas poses feitas (p.manP: onde lle queda a man que leva a cousa) */
const _xnm = new THREE.Matrix4(), _xnq = new THREE.Quaternion(), _xne = new THREE.Euler(), _xnp = new THREE.Vector3(), _xns = new THREE.Vector3(), _xnc = new THREE.Color();
function xentePasa(dt) {
  const Z = XENTE.pezas; if (!Z.bolsa) return; const c = camera.position, N = { bolsa: 0, 'bastón': 0, mobil: 0, paraugas: 0 };
  const pon = (k, P, yaw, rx, rz, s, sy, cor) => { const m = Z[k], i = N[k]++; _xne.set(rx, yaw, rz, 'YXZ'); _xnm.compose(_xnp.set(P.x, P.y, P.z), _xnq.setFromEuler(_xne), _xns.set(s, sy, s)); m.setMatrixAt(i, _xnm); m.setColorAt(i, _xnc.set(cor)); };
  for (const p of world.crowd.peds) {
    if (!p.xeito) continue; const fóra = p.visible && p.state !== 'seat' && p.state !== 'down' && p.state !== 'getup' && p.state !== 'hidden' && p.state !== 'npc';
    p.pg = clamp((p.pg || 0) + (p.paraugas && fóra && TEMPO.chu > 0.12 + xeNum(p, 13) * 0.4 ? dt : -dt) * 1.4, 0, 1);
    if (!fóra || !p.manP || Math.hypot(p.x - c.x, p.z - c.z) > (p.pg ? 170 : 70)) continue;
    const S = p._sm ? p._sm.yaw : p.yaw, e = p.scale;
    if (p.pg > 0.02) {   // ábrese de abaixo arriba; se van dous, a sombriña é grande e vai polo medio
      const a = p.pg, u = p.leva2 && p.leva2.state === 'walk' ? 1.3 : 1, P = p.manP[1]; pon('paraugas', { x: P.x, y: P.y + 0.58 * e, z: P.z }, S, 0.06, u > 1 ? 0.12 : 0.05, e * u * lerp(0.12, 1, a), e * lerp(1.5, 1, a), PARAUGAS_CORES[Math.floor(xeNum(p, 14) * PARAUGAS_CORES.length)]);
    }
    const k = p.xeito.leva; if (!k || k === 'mobil' && p.pg > 0.02 || p.state === 'flee') continue;
    if (k === 'bolsa') pon(k, p.manP[0], S, Math.sin(p.phase) * 0.12 * p.walk, 0.03, e, e, BOLSA_CORES[Math.floor(xeNum(p, 15) * BOLSA_CORES.length)]);
    else if (k === 'bastón') { if (p.pg < 0.02) { const P = p.manP[1]; pon(k, P, S, 0.05 + Math.sin(p.phase) * 0.2 * p.walk, 0, e, Math.max(0.7, (P.y - p.y) / 0.85), '#ffffff'); } }
    else pon(k, p.manP[1], S, -0.5, 0, e, e, '#ffffff');
  }
  for (const k in N) { const m = Z[k]; m.count = N[k]; m.visible = N[k] > 0; if (N[k]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } }
}

/* a xente de lonxe e a que queda ás costas da cámara non precisa pensar nin mover as pernas en cada fotograma: vai por quendas,
   co tempo que lle toca xunto. Devolve 0 se hoxe pasa quenda. Quen leva o corpo completo (js/figuras.js) vai sempre, e un fotograma máis ao deixalo */
function xenteQuenda(p, i, dt) {
  const ve = !!(p.fig && p.fig.ve), antes = p.veFig; p.veFig = ve; p.lonxe = (p.lonxe || 0) + dt;
  const dx = p.x - camera.position.x, dz = p.z - camera.position.z, d = Math.hypot(dx, dz), e = camera.matrixWorld.elements, tras = d > 14 && dx * e[8] + dz * e[10] > 0;
  const n = p.npc || ve || antes ? 1 : tras || d > 150 ? 4 : d > 75 ? 2 : 1; if (n > 1 && (i + XENTE.cadro) % n) return 0;
  const t = Math.min(p.lonxe, 0.15); p.lonxe = 0; return Math.max(t, dt);
}

/* ---------- ir de dous en dous ---------- */
const PAR_MAN = [['', 'arriba'], ['arriba', ''], ['deLado', ''], ['', 'deLado']], _parq = [];
const parEstorba = (x, z) => { G.colGrid.query(x, z, 0.35, _parq); return _parq.some(o => (o.tag === 'mesa' || o.tag === 'banco' || o.tag === 'lousa' || o.tag === 'xardineira') && Math.hypot(o.x - x, o.z - z) < (o.tag === 'lousa' ? 0.5 : 0.95)); };
/* o que acompaña vai ao carón do que guía, do lado das casas; se queda atrás, bule */
function parVai(p, dt) {
  const L = p.par; if (!L || L.state !== 'walk' || !L.edge || !L.visible) return false;
  const l = -L.side * (p.neno ? 0.5 : 0.6); let tx = L.x + Math.cos(L.yaw) * l, tz = L.z - Math.sin(L.yaw) * l;
  // se ao lado hai unha mesa ou un banco, pasa por detrás de quen guía
  if (parEstorba(tx + Math.sin(L.yaw) * 0.7, tz + Math.cos(L.yaw) * 0.7) || parEstorba(tx, tz) || parEstorba(p.x + Math.sin(L.yaw) * 0.6, p.z + Math.cos(L.yaw) * 0.6)) { tx = L.x - Math.sin(L.yaw) * 0.85; tz = L.z - Math.cos(L.yaw) * 0.85; }
  if (p.neno) { const libre = L.side > 0 || !(L.pg > 0.02), d = L.side > 0; p.man = libre ? PAR_MAN[d ? 0 : 1] : null; L.man = libre ? PAR_MAN[d ? 2 : 3] : null; }
  const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
  if (d > 30) { if (!naVista(p.x, p.z, 185) && !naVista(tx, tz, 185)) { p.x = tx; p.z = tz; p.yaw = L.yaw; p.y = groundH(tx, tz); return true; } }
  const fx = Math.sin(L.yaw), fz = Math.cos(L.yaw), diante = dx * fx + dz * fz, v = clamp(L.speed + diante * 1.4, 0, d > 2.5 ? 2.7 : 1.9);
  if (d > 1.2) { steerPed(p, tx, tz, Math.max(v, 0.8), dt); return true; }
  p.yaw += angDiff(p.yaw, L.yaw + clamp((dx * fz - dz * fx) * 0.7, -0.5, 0.5)) * Math.min(1, dt * 6); p.speed = lerp(p.speed, v, Math.min(1, dt * 5));
  const la = dx * fz - dz * fx, m = clamp(la * 2, -0.6, 0.6); p.x += (fx * p.speed + fz * m) * dt; p.z += (fz * p.speed - fx * m) * dt;
  p.walk = lerp(p.walk, 1, dt * 5); p.run = lerp(p.run, 0, dt * 4); p.phase += dt * p.speed * 4.3 / (p.xeito.paso * p.scale); return true;
}

/* ---------- sentar nas terrazas e nos bancos da rúa ---------- */
const asentoLibre = s => !(s.quen && s.quen.state === 'seat' && s.quen.seat === s);
function sentar(p, s) { p.state = 'seat'; p.seat = s; s.quen = p; p.x = s.x; p.z = s.z; p.yaw = s.yaw; p.y = groundH(s.x, s.z); p.walk = p.run = p.speed = 0; p.visible = true; p._sm = null; p.edge = p.target = null; }
function erguer(p) { p.seat = null; p.sit = 0; p.armUp = 0; p.look = 0; p.state = 'walk'; p.edge = null; }
/* ao empezar xa hai xente sentada preto; despois vai chegando coa que reaparece (recyclePeds) */
function xenteSenta(L) {
  const me = G.player.ped, A = (G.asentos || []).map((s, i) => [Math.hypot(s.x - me.x, s.z - me.z) + cenHash(i, 3) * 60, s]).filter(q => q[0] < 330).sort((a, b) => a[0] - b[0]), W = L.filter(p => p.state === 'walk' && !p.par && !p.leva2 && !p.corre);
  for (let i = 0; i < Math.min(A.length, Math.round(W.length * 0.3)); i++) sentar(W[W.length - 1 - i], A[i][1]);
}
/* sitio libre a unha distancia razoable e fóra da vista, para quen reaparece */
function asentoPerto(me) {
  if (!G.asentos || !G.asentos.length || TEMPO.chu > 0.2) return null;
  for (let k = 0; k < 40; k++) { const s = G.asentos[Math.floor(Math.random() * G.asentos.length)]; if (k < 26 && !s.cuberto) continue; const d = Math.hypot(s.x - me.x, s.z - me.z); if (d > 35 && d < 200 && asentoLibre(s) && !naVista(s.x, s.z, 185)) return s; }
  return null;
}
/* cada segundo: os que quedan moi lonxe volven andar (e a reaparecer); cando chove, os que non teñen parasol marchan */
function xenteRepasa(me) {
  for (const p of world.crowd.peds) {
    if (p.state !== 'seat' || !p.seat || !p.seat.rua) continue; const d = Math.hypot(p.x - me.x, p.z - me.z);
    if (d > 245 && !naVista(p.x, p.z, 185) || TEMPO.chu > 0.3 && !p.seat.cuberto && Math.random() < 0.3) erguer(p);
  }
}
