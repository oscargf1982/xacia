'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · retos de nado, voo e saltos
   Seis percorridos cronometrados, abertos cando a historia remata.
   Cada un empeza no seu banderín. Non se pode perder: quen chega ao
   final leva polo menos a medalla de bronce, e pódese repetir.
     nado    aros a rentes da auga e aros no fondo
     voo     aros no aire, enriba da vila
     saltos  aros sobre o río ou tellados; aquí non hai ondas, só
             salto, golpe de cola e planeo
   Para cambiar un, RETOS: `aros` dá os puntos e `ouro` e `prata`, os
   segundos de cada medalla. Se se move un aro hai que volver medilos.
   O mellor tempo de cada un gárdase en save.retos: { id: segundos }.
   ========================================================== */
const retRio = (s, l, h) => { const q = rioPunto(s), x = q.x - q.tz * l, z = q.z + q.tx * l; return [x, h === undefined ? rioFondo(x, z) + 1.5 : nivelRio(x, z) + h, z]; };
const retAire = (L, h = 3) => L.map(([x, z]) => [x, xaRingY(x, z) + h, z]);
const RETOS = [
  { id: 'nado1', tipo: 'nado', n: ['Do Malecón á Ponte Vella', 'Del Malecón a la Ponte Vella'], d: ['Nada por riba da auga dun aro a outro.', 'Nada por encima del agua de un aro a otro.'], ouro: 45, prata: 60,
    banda: () => [1396, 1], sae: () => retRio(1396, 0, 0), aros: () => [1420, 1446, 1472, 1498, 1530, 1560, 1588, 1616, 1644, 1672].map((s, i) => retRio(s, s === 1530 ? RET_VAN() : i % 2 ? 4.5 : -4.5, 0.7)) },
  { id: 'nado2', tipo: 'nado', n: ['O fondo do Cabe', 'El fondo del Cabe'], d: ['Un aro arriba e outro abaixo: hai que mergullarse e volver subir.', 'Un aro arriba y otro abajo: hay que bucear y volver a subir.'], ouro: 38, prata: 52,
    banda: () => [1240, -1], sae: () => retRio(1240, 0, 0), aros: () => [1264, 1290, 1316, 1366, 1392, 1418, 1444, 1470, 1496].map((s, i) => retRio(s, i % 2 ? 2 : -2, i % 2 ? undefined : 0.7)) },
  { id: 'voo1', tipo: 'voo', n: ['A volta a San Vicente', 'La vuelta a San Vicente'], d: ['Unha volta ao monte do castelo sen perder altura.', 'Una vuelta al monte del castillo sin perder altura.'], ouro: 68, prata: 92,
    chan: () => [-60, 130], sae: () => null, aros: () => retAire([[-10, 118], [45, 104], [110, 112], [170, 146], [228, 92], [212, -8], [130, -42], [42, -22], [-48, 38], [-60, 118]]) },
  { id: 'voo2', tipo: 'voo', n: ['Da estación ao Colexio', 'De la estación al Colegio'], d: ['Cruza Monforte de punta a punta polo aire.', 'Cruza Monforte de punta a punta por el aire.'], ouro: 115, prata: 155,
    chan: () => [FT_DESTS[7].x, FT_DESTS[7].z], sae: () => null, aros: () => retAire([[690, -485], [590, -410], [480, -330], [360, -238], [270, -140], [205, -30], [150, 90], [70, 185], [-20, 280], [-100, 385], [-170, 500], [-235, 595], [-285, 672]]) },
  { id: 'salto1', tipo: 'saltos', n: ['Chimpos de troita', 'Saltos de trucha'], d: ['Salta fóra da auga por dentro dos aros. Nos altos, axúdate do golpe de cola.', 'Salta fuera del agua por dentro de los aros. En los altos, ayúdate del golpe de cola.'], ouro: 24, prata: 36,
    banda: () => [1552, 1], sae: () => retRio(1552, 0, 0), aros: () => [[1572, 0, 3.2], [1592, 3, 3.6], [1612, -3, 3.6], [1632, 0, 6.4], [1652, 4, 3.8], [1672, -4, 3.8], [1692, 0, 6.8], [1714, 0, 4]].map(q => retRio(...q)) },
  { id: 'salto2', tipo: 'saltos', n: ['De tellado en tellado', 'De tejado en tejado'], d: ['Dez tellados do casco vello, un detrás doutro. Pousa os pés en cada un.', 'Diez tejados del casco viejo, uno detrás de otro. Pon los pies en cada uno.'], ouro: 45, prata: 65,
    chan: () => [-18.9, 244.1], sae: () => retTella(-18.9, 244.1), aros: () => [[-42.2, 261.4], [-36.3, 283.4], [-37.6, 310.8], [-49.1, 325.9], [-65.8, 340.1], [-78.6, 361.4], [-81.7, 383.5], [-90.2, 402.7], [-109.8, 413.6], [-115.7, 433]].map(q => retTella(...q)) },
];
const retTella = (x, z) => [x, xaFloor(x, z, 999), z];
/* o ollo da Ponte Vella máis ancho: por alí pasa o aro de debaixo da ponte */
function RET_VAN() { const V = LM.vella, q = rioPunto(1530), [c] = VELLA_VANS.reduce((a, b) => b[1] > a[1] ? b : a), a0 = bridgeLocal(bridgeAt(V.x, V.z), q.x, q.z)[0]; const x = q.x - q.tz, z = q.z + q.tx, a1 = bridgeLocal(bridgeAt(V.x, V.z), x, z)[0]; return clamp((c - a0) / ((a1 - a0) || 1), -9, 9); }
const RET_COR = { nado: 0x46c8f0, voo: 0xffc23a, saltos: 0x74e0a0 }, RET_TIPO = { nado: ['Nado', 'Nado'], voo: ['Voo', 'Vuelo'], saltos: ['Saltos', 'Saltos'] };
const RET_MED = [['', ''], ['Medalla de bronce', 'Medalla de bronce'], ['Medalla de prata', 'Medalla de plata'], ['Medalla de ouro', 'Medalla de oro']], RET_METAL = ['', '#c98a55', '#cfd8de', '#ffd54a'];
for (const [g, e] of [...RETOS.flatMap(r => [r.n, r.d]), ...Object.values(RET_TIPO), ...RET_MED.slice(1),
  ['Retos do Cabe', 'Retos del Cabe'], ['Empezar o reto · {0}', 'Empezar el reto · {0}'], ['Repetir o reto', 'Repetir el reto'], ['Deixar o reto', 'Dejar el reto'], ['Deixaches o reto', 'Has dejado el reto'], ['Ir ao banderín', 'Ir al banderín'],
  ['Prepárate', 'Prepárate'], ['Aro {0} de {1}', 'Aro {0} de {1}'], ['Tellado {0} de {1}', 'Tejado {0} de {1}'], ['Mellor tempo: {0}', 'Mejor tiempo: {0}'], ['Mellor tempo novo!', '¡Nuevo mejor tiempo!'], ['Prata en {0}', 'Plata en {0}'], ['Ouro en {0}', 'Oro en {0}'],
  ['Aquí non hai ondas: salta, usa a cola e planea', 'Aquí no hay olas: salta, usa la cola y planea'], ['Este está no fondo: mergúllate', 'Este está en el fondo: bucea'], ['Este está alto: salta e, no aire, golpe de cola', 'Este está alto: salta y, en el aire, golpe de cola'],
  ['Os seis retos con ouro', 'Los seis retos con oro'], ['A máis rápida do Cabe', 'La más rápida del Cabe'], ['Dende agora deixas unha estela de ouro cando vas á carreira.', 'Desde ahora dejas una estela de oro cuando vas deprisa.'], ['Seis medallas de ouro: estela dourada ao ir á carreira', 'Seis medallas de oro: estela dorada al ir deprisa'],
]) CASTELAN[g] = e;

const RET = { on: null, i: 0, t: 0, conta: 0, P: [], L: [], repite: null, aro: null, seg: null, senOnda: false, avisos: {} };
const retMellor = id => save.retos && +save.retos[id] || 0, retMedalla = (r, t) => !t ? 0 : t <= r.ouro ? 3 : t <= r.prata ? 2 : 1;
const retOuros = () => RETOS.filter(r => retMedalla(r, retMellor(r.id)) === 3).length;
/* 1:04,3 · redondo: sen décimas */
function retReloxo(t, redondo) { const d = redondo ? Math.ceil(t) * 10 : Math.round(t * 10), m = Math.floor(d / 600), s = Math.floor(d / 10) % 60; return `${m}:${String(s).padStart(2, '0')}${redondo ? '' : ',' + d % 10}`; }

/* ---------- banderíns e aros ---------- */
function initRetos(scene) {
  const pau = colorize(xform(new THREE.CylinderGeometry(0.05, 0.07, 3.6, 9), 0, 1.8, 0), '#e9e2d0'), bola = colorize(new THREE.SphereGeometry(0.11, 10, 8).translate(0, 3.64, 0), '#ffd54a'), pe = colorize(xform(new THREE.CylinderGeometry(0.34, 0.42, 0.18, 14), 0, 0.09, 0), '#8f8a80'), mat = std({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide }), xeo = {};
  for (const k in RET_COR) {   // bandeira de dúas puntas, algo ondeada, da cor da modalidade
    const g = new THREE.PlaneGeometry(1.7, 0.95, 10, 4).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 1.7 + 0.5, v = p.getY(i); p.setXYZ(i, u * 1.7 * (1 - 0.28 * (1 - Math.abs(v) / 0.475) * u), v * (1 - u * 0.12) + 3, Math.sin(u * 7) * 0.13 * u); } g.computeVertexNormals();
    xeo[k] = mergeGeos([pau, bola, pe].map(q => q.index ? q.toNonIndexed() : q).concat(colorize(g, new THREE.Color(RET_COR[k]).getStyle())));
  }
  for (const r of RETOS) {
    let x, z; if (r.banda) { const [s, l] = r.banda(), q = rioPunto(s), w = q.w + 3.5; x = q.x - q.tz * l * w; z = q.z + q.tx * l * w; } else[x, z] = r.chan();
    const c = segChan(x, z), m = new THREE.Mesh(xeo[r.tipo], mat); m.position.set(c.x, c.y, c.z); m.castShadow = true; m.visible = false; scene.add(m); RET.P.push({ r, x: c.x, y: c.y, z: c.z, m, tag: null });
  }
  const T = new THREE.TorusGeometry(1, 0.09, 10, 40), M = o => new THREE.Mesh(T, new THREE.MeshBasicMaterial({ transparent: true, opacity: o, depthWrite: false }));
  RET.aro = M(0.95); RET.seg = M(0.35); for (const m of [RET.aro, RET.seg]) { m.visible = false; m.frustumCulled = false; scene.add(m); }
}
function retLetreiro(P) { if (P.tag) { G.scene.remove(P.tag); P.tag.material.map.dispose(); P.tag.material.dispose(); } P.tag = nameSprite(trad(P.r.n[0]), '#ffe9b8'); P.tag.visible = false; P.tag.position.set(P.x, P.y + 4.5, P.z); G.scene.add(P.tag); P.lang = LANG; }
/* tellados: o aro vai deitado; os demais miran cara a onde se vén */
function retPonAro(m, i, forte) {
  const L = RET.L, q = L[i]; m.visible = !!q; if (!q) return; const r = RET.on, a = i ? L[i - 1] : RET.sae, tella = r.id === 'salto2', R0 = r.tipo === 'voo' ? 3.4 : 2.5;
  m.position.set(q[0], q[1] + (tella ? 0.35 : 0), q[2]); m.rotation.set(tella ? Math.PI / 2 : 0, tella ? 0 : Math.atan2(q[0] - a[0], q[2] - a[2]), 0); m.scale.setScalar(R0 * (forte ? 1 + Math.sin(G.t * 5) * 0.04 : 0.9)); m.material.color.setHex(forte ? 0xffe27a : RET_COR[r.tipo]);
}

/* ---------- marcha ---------- */
function retEmpeza(r) {
  const p = G.player.ped, P = RET.P.find(q => q.r === r); encSolta(); RET.on = r; RET.repite = null; RET.i = 0; RET.t = 0; RET.conta = 3.2; RET.son = 4; RET.avisos = {}; RET.L = r.aros(); RET.sae = r.sae() || [P.x, P.y, P.z]; RET.senOnda = r.tipo === 'saltos';
  const [x, , z] = RET.sae, q = RET.L[0], y = r.tipo === 'nado' || r.id === 'salto1' ? xaFloor(x, z, XA_AUGA) : r.id === 'salto2' ? RET.sae[1] : xaFloor(x, z, P.y + 0.5); if (XA.monta) vehBaixa();
  Object.assign(XA, { st: 'ground', vx: 0, vy: 0, vz: 0, onda: null, wall: null, glide: false, salto: false, colaGasta: 0, off: null }); p.x = x; p.z = z; p.y = y; p.yaw = Math.atan2(q[0] - x, q[2] - z); camYaw = p.yaw + Math.PI; camPitch = 0.22; camera._init = 0;
  RET.pin = [x, y, z]; if (G.waypoint) setWaypoint(null); G.curTarget = null; toast(RET.senOnda ? 'Aquí non hai ondas: salta, usa a cola e planea' : r.d[0], 4);
}
function encSolta() { if (ENC.E && encPaso().t === 'quente') ENC.t = 0; encLimpa(); if (ENC.E) { const id = ENC.E.id; ENC.E = null; RET.volve = id; } }     // o encargo en marcha agarda a que remate o reto
function retFora() { RET.on = null; RET.senOnda = false; RET.aro.visible = RET.seg.visible = false; xaRingLuz(0); sinalGuia(); actHud(null); if (RET.volve && !encFeito(RET.volve)) encPon(RET.volve); RET.volve = null; }
function retDeixa(cala) { RET.repite = null; if (!RET.on) return; retFora(); if (!cala) toast('Deixaches o reto', 2.6); }
function retRemata() {
  const r = RET.on, t = Math.round(RET.t * 10) / 10, vello = retMellor(r.id), k = retMedalla(r, t), antes = retOuros(), novo = !vello || t < vello; retFora();
  if (novo) { save.retos = save.retos || {}; save.retos[r.id] = t; persist(); } xamFesta(k); RET.repite = { r, t: 14 };
  SEG.cola = SEG.cola.filter(q => !q.reto); SEG.cola.push({ t: 5, k: `${trad(RET_MED[k][0])} · ${retReloxo(t)}`, n: r.n[0], x: k < 3 ? trad(k === 2 ? 'Ouro en {0}' : 'Prata en {0}', retReloxo(k === 2 ? r.ouro : r.prata, true)) : novo && vello ? 'Mellor tempo novo!' : trad('Mellor tempo: {0}', retReloxo(retMellor(r.id))), premio: true, reto: true });
  if (antes < RETOS.length && retOuros() === RETOS.length) SEG.cola.push({ t: 8, k: trad('Os seis retos con ouro'), n: 'A máis rápida do Cabe', x: 'Dende agora deixas unha estela de ouro cando vas á carreira.', premio: true });
}
/* xacia.js avisa cando se pide unha onda nun reto de saltos */
function retNonHaiOnda() { if (!RET.avisos.onda) { RET.avisos.onda = 1; toast('Aquí non hai ondas: salta, usa a cola e planea', 3.5); } }

function updateRetos(dt) {
  const libre = actLibre(), pausa = actPausa(), p = G.player.ped, cam = camera.position; RET.preme = null;
  for (const P of RET.P) {
    const d = Math.hypot(cam.x - P.x, cam.z - P.z); P.m.visible = libre && !CINE.on && d < 260; const v = P.m.visible && !pausa && !RET.on && d < 55; if (v && P.lang !== LANG) retLetreiro(P); if (P.tag) { P.tag.visible = v; P.tag.material.opacity = sstep(55, 44, d); }
    if (P.m.visible) P.m.rotation.y = -0.6 + Math.sin(G.t * 0.9 + P.x) * 0.16;
  }
  if (RET.on && (!libre || G.cine || ESC.on || EPI.on)) retDeixa(true);
  if (!libre || pausa || !(dt > 0)) return '';
  if (retEstela()) { const s = Math.hypot(XA.vx, XA.vy, XA.vz); if (s > 8 && XA.st !== 'wall' && Math.random() < dt * 26) world.smoke.emit(p.x + (Math.random() - 0.5) * 0.5, p.y + 0.7, p.z + (Math.random() - 0.5) * 0.5, -XA.vx * 0.06, 0.2, -XA.vz * 0.06, 0.14, 0.9, 0xffd54a, 0.9); }
  if (RET.on) { retPasa(dt); return ''; }
  if (RET.repite) { const r = RET.repite.r; if ((RET.repite.t -= dt) <= 0) RET.repite = null; else if (RET.repite.t < 13) { RET.preme = () => retEmpeza(r); return trad('Repetir o reto'); } }
  const P = XA.st === 'ground' && RET.P.find(q => Math.hypot(p.x - q.x, p.z - q.z) < 3.2 && Math.abs(p.y - q.y) < 2.5); if (!P) return '';
  RET.preme = () => retEmpeza(P.r); return trad('Empezar o reto · {0}', trad(P.r.n[0]));
}
let _retE = -1, _retEt = 0;
const retEstela = () => { if (_retEt <= G.t || _retEt > G.t + 2) { _retEt = G.t + 1; _retE = retOuros() === RETOS.length; } return _retE; };
function retPasa(dt) {
  const r = RET.on, p = G.player.ped, L = RET.L, N = L.length, q = L[RET.i], [x, y, z] = q, tella = r.id === 'salto2';
  retPonAro(RET.aro, RET.i, true); retPonAro(RET.seg, RET.i + 1, false); xaRingLuz(r.tipo === 'nado' ? 0.35 : 0.6, x, y, z); sinalGuia(x, y, z);
  const m = retMellor(r.id), txt = trad(tella ? 'Tellado {0} de {1}' : 'Aro {0} de {1}', RET.i + 1, N), hud = t => actHud(trad(r.n[0]), txt, t + (m ? ` · ${trad('Mellor tempo: {0}', retReloxo(m))}` : ''));
  if (RET.conta > 0) {   // tres, dous, un: quieta no sitio, coa cámara libre
    RET.conta -= dt; const n = Math.ceil(RET.conta); [p.x, p.y, p.z] = RET.pin; Object.assign(XA, { st: 'ground', vx: 0, vy: 0, vz: 0, onda: null, wall: null, jbuf: 0, colaCd: Math.max(XA.colaCd || 0, 0.05) }); hud(trad('Prepárate'));
    if (n !== RET.son && n < 4) { RET.son = n; if (n > 0) { bigMsg(String(n), ''); G.sfx.voz('brillo', p, 1); } else { $('big').classList.remove('show'); G.sfx.ding(); } } return;
  }
  RET.t += dt; hud(retReloxo(RET.t));
  const d = Math.hypot(p.x - x, p.z - z); let ben;
  if (r.tipo === 'nado') { ben = d < 3 && Math.abs(p.y + 0.6 - y) < 1.8; if (y < XA_AUGA - 1 && d < 16 && !RET.avisos.fondo && XA.st === 'ground') { RET.avisos.fondo = 1; toast('Este está no fondo: mergúllate', 3); } }
  else if (r.tipo === 'voo') ben = Math.hypot(d, p.y + 1 - y) < 4.8;
  else if (tella) ben = XA.st === 'ground' && d < 5.5 && Math.abs(p.y - y) < 3;
  else { ben = XA.st === 'air' && Math.hypot(d, p.y + 0.9 - y) < 2.7; if (y > XA_AUGA + 5 && d < 18 && !RET.avisos.alto) { RET.avisos.alto = 1; toast('Este está alto: salta e, no aire, golpe de cola', 3.5); } }
  if (!ben) return;
  RET.i++; G.sfx.ding(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; world.smoke.emit(p.x, p.y + 0.9, p.z, Math.cos(a) * 4, 1 + Math.random() * 3, Math.sin(a) * 4, 0.22, 0.7, RET_COR[r.tipo], 0.85); } if (RET.i >= N) retRemata();
}

/* ---------- botón de acción, mapas, pausa e caderno (encargos e retos xuntos) ---------- */
function updateActividades(dt) { const a = updateRetos(dt), b = RET.on ? (updateEncargos(0), '') : updateEncargos(dt); ENC.quen = a ? RET.preme : b ? ENC.preme : null; if (!EPI.on && !XA.mission) epiBoton(ENC.quen ? a || b : ''); }
function accionPreme() { if (epiPreme()) return true; if (actPausa() || G.paused || !ENC.quen) return false; const f = ENC.quen; ENC.quen = null; f(); return true; }
/* [x, z, cor]: o que se marca no mapa grande e, se está preto, no pequeno */
function actMarcas() { if (!actLibre()) return []; if (RET.on) { const q = RET.L[RET.i]; return q ? [[q[0], q[2], '#ffe27a']] : []; } return NPCS.filter(n => encTen(n.id)).map(n => [n.p.x, n.p.z, '#ffc94a']).concat(RET.P.map(P => [P.x, P.z, new THREE.Color(RET_COR[P.r.tipo]).getStyle(), 'sq'])); }
function actMenu() { const b = $('btnDeixa'), v = G.paused && (RET.on || ENC.E); b.hidden = !v; if (v) b.textContent = trad(RET.on ? 'Deixar o reto' : 'Deixar o encargo'); }
function initActividades() { $('btnDeixa').onclick = () => { togglePause(false); if (RET.on) retDeixa(); else encDeixa(); }; }
function retCaderno(e, c) {
  const s = e('section'), h = e('h3', '', trad('Retos do Cabe')), u = e('ul'), o = retOuros(), f = o === RETOS.length; h.append(e('b', '', `${RETOS.filter(r => retMellor(r.id)).length}/${RETOS.length}`)); s.append(h, e('p', 'cad-premio' + (f ? ' si' : ''), `${f ? '✓' : trad('Recompensa:')} ${trad('Seis medallas de ouro: estela dourada ao ir á carreira')}`), u);
  for (const r of RETOS) {
    const t = retMellor(r.id), k = retMedalla(r, t), li = e('li', t ? 'si' : ''), P = RET.P.find(q => q.r === r), m = e('b', 'cad-medalla', t ? `${trad(RET_MED[k][0])} · ${retReloxo(t)}` : ''), B = e('div', 'cad-bots'), b = e('button', '', trad('Ir ao banderín')); m.style.color = RET_METAL[k]; b.type = 'button'; b.onclick = () => { pechaCaderno(); togglePause(false); actVai({ x: P.x, y: P.y, z: P.z, yaw: 0 }, r.n[0], 2.4); };
    B.append(b); li.append(e('strong', '', `${trad(RET_TIPO[r.tipo][0])} · ${trad(r.n[0])}`), e('span', '', trad(r.d[0]))); if (t) li.append(m); if (k < 3) li.append(e('span', 'cad-meta', `${trad('Ouro en {0}', retReloxo(r.ouro, true))} · ${trad('Prata en {0}', retReloxo(r.prata, true))}`)); li.append(B); u.append(li);
  }
  s.append(u); c.append(s);
}
