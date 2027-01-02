'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · personaxes, diálogos e retratos
   Todos os personaxes son INVENTADOS. Para cambiar un nome, a roupa
   ou o retrato abonda con tocar a táboa ELENCO: a historia
   (xaciahistoria.js) usa sempre o «id», nunca o nome escrito a man.
   ========================================================== */
const ELENCO = {
  sabela: {
    nome: 'Dona Rosiña', dito: 'O río fala baixiño, pero fala.',
    corpo: { scale: 0.94, fat: 1.12 }, look: { female: 1, old: 1, smile: 1 },
    cores: { skin: '#e6b592', hair: '#8d8580', shirt: '#3f7f6a', pants: '#6a2f3f', shoe: '#3a2a20', sleeve: false },
    retrato: { skin: '#e6b592', skinD: '#c48f6e', hair: '#8d8580', shirt: '#3f7f6a', collar: '#f1ece0', hat: '#d9b566', hatBand: '#6a2f3f', smile: true, bg: '#1f4a4a', bg2: '#4f8a8b' },
  },
  breixo: {   // Sofía, a irmá de Uxío; o id é o antigo para que valgan as partidas gardadas
    nome: 'Sofía a Gaiteira', dito: 'Unha muiñeira sen río soa a zapato mollado.',
    corpo: { scale: 0.95, fat: 0.9 }, look: { female: 1, smile: 1 },
    cores: { skin: '#cf9870', hair: '#5a2f1a', shirt: '#f3ece0', pants: '#27355c', shoe: '#6a3a22', sleeve: false },
    retrato: { skin: '#cf9870', skinD: '#a87450', hair: '#5a2f1a', shirt: '#f3ece0', lapel: '#d8962c', smile: true, bg: '#2c2a4a', bg2: '#8a78a8' },
  },
  iago: {
    nome: 'Uxío Foguete', dito: 'Non podo parar! É longo de explicar!',
    corpo: { scale: 0.95, fat: 0.9 }, look: { smile: 1 },
    cores: { skin: '#b97a52', hair: '#1a1512', shirt: '#1f9fb0', pants: '#24262e', shoe: '#e05a2a', sleeve: true },
    retrato: { skin: '#b97a52', skinD: '#935d3c', hair: '#1a1512', shirt: '#1f9fb0', stripe: '#f2f2f2', helmet: '#e8622a', smile: true, bg: '#1d3a4a', bg2: '#3f8aa6' },
  },
  nuno: {
    nome: 'David o Retratista', dito: 'Unha foto é un río que se está quedo. Por iso hai que mirala amodo.',
    corpo: { scale: 1.0, fat: 1.28 }, look: { moustache: '#2e221a', brow: 1.2 },
    cores: { skin: '#e9bb95', hair: '#2e221a', shirt: '#9c8258', pants: '#4b4f3a', shoe: '#5a3a22', sleeve: false },
    retrato: { skin: '#e9bb95', skinD: '#c8936c', hair: '#2e221a', shirt: '#9c8258', lapel: '#7d6641', fat: true, glasses: '#2a2a2a', moustache: '#2e221a', flat: '#6a4a34', bg: '#2a2f3a', bg2: '#66738a' },
  },
  brais: {    // Carmiña; o id é o antigo para que valgan as partidas gardadas
    nome: 'Carmiña a Recolledora', dito: 'Un conto que non se conta dúas veces xa vai camiño de perderse.',
    corpo: { scale: 0.97, fat: 0.95 }, look: { female: 1, smile: 1 },
    cores: { skin: '#f1c9a5', hair: '#4a2a1e', shirt: '#2f6f73', pants: '#6a4a3a', shoe: '#4a3426', sleeve: false },
    retrato: { skin: '#f1c9a5', skinD: '#d09f7c', hair: '#4a2a1e', shirt: '#2f6f73', collar: '#f3ead6', smile: true, bg: '#3a3440', bg2: '#7d7288' },
  },
  pablo: {
    nome: 'Pablo O Ferroviario', dito: 'As vías lembran todos os trens que pasaron.',
    corpo: { scale: 0.97, fat: 1.1 }, look: { old: 1, smile: 1, browCol: '#e6e2da' },
    cores: { skin: '#dba17c', hair: '#e6e2da', shirt: '#2c4a78', pants: '#2c4a78', shoe: '#1a1a1a', sleeve: false },
    retrato: { skin: '#dba17c', skinD: '#b87f5c', hair: '#e6e2da', shirt: '#2c4a78', collar: '#b8322e', moustache: '#e6e2da', brow: '#e6e2da', cap: '#1c1e24', hatBand: '#b8322e', smile: true, bg: '#3a2a22', bg2: '#8a6a50' },
  },
  herminia: {
    nome: 'Dona Teresiña', dito: 'Xornal, caramelos ou conversa? A conversa págase con outra.',
    corpo: { scale: 0.91, fat: 1.24 }, look: { female: 1, smile: 1 },
    cores: { skin: '#eec3a2', hair: '#a8482c', shirt: '#b8437a', pants: '#2f3550', shoe: '#2f3550', sleeve: false },
    retrato: { skin: '#eec3a2', skinD: '#cf9a78', hair: '#a8482c', hairStyle: 'curly', shirt: '#b8437a', collar: '#f4e6ec', glasses: '#1fa6a0', fat: true, smile: true, bg: '#4a2440', bg2: '#a0608a' },
  },
  ramiro: {
    nome: 'Pedro', dito: 'De día poño pedras. Nas festas, tiro os foguetes.',
    corpo: { scale: 1.09, fat: 0.86 }, look: { smile: 1, old: 1 },
    cores: { skin: '#7a4b31', hair: '#9a9a96', shirt: '#a88f63', pants: '#46566b', shoe: '#5a4330', sleeve: false },
    retrato: { skin: '#7a4b31', skinD: '#5a3522', hair: '#9a9a96', shirt: '#a88f63', collar: '#2f6f8f', beret: '#1f3a2a', brow: '#9a9a96', smile: true, bg: '#2a2a40', bg2: '#5a5a86' },
  },
};
/* as fotos enmarcadas de David, penduradas na parede dos vestiarios que mira ao río. x: centro da fila, no marco da piscina olímpica */
const MARCOS = { F: () => FLUV.piscina, x: -7.5, z: 26.63, w: 1.56, h: 1.17, paso: 2.05, img: 'img/marcos.jpg' };      // img: catro fotos do propio xogo, 2 × 2
const NPCS = [];
const nomeDe = id => trad(ELENCO[id] ? ELENCO[id].nome : id);
const npcDe = id => NPCS.find(n => n.id === id);

/* ---------- onde está cada un ---------- */
// punto libre máis próximo: nin nun edificio, nin na calzada, nin no río
function sitioLibre(x, z) {
  // os colisores son caixas: a planta real do edificio pode saír delas, así que se mira tamén (cun metro de marxe)
  const o = {}, dentro = (a, b) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => G.buildingsList.some(e => e.poly && inPoly(a + i, b + j, e.poly)));
  const ok = (a, b) => { const q = { x: a, z: b }; return !dentro(a, b) && !collideCircle(q, 0.9, groundH(a, b) + 0.6, o) && !inRoad(a, b, 0.4) && !inRiver(a, b); };
  for (let r = 0; r < 26; r += 1.2) for (let k = 0; k < (r ? 12 : 1); k++) { const a = k / 12 * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (ok(px, pz)) return [px, pz]; }
  return [x, z];
}
function lugarDe(id) {
  const S = LM.station, M = LM.malecon;
  switch (id) {
    case 'sabela': { const p = maleconAt(M.path.len * 0.35, 6); return [p.x, p.z, Math.atan2(-p.nx, -p.nz)]; }
    case 'breixo': { const [x, z] = LM.claro ? LM.claro.pt(0, 9) : [LM.parkC.x + 16, LM.parkC.z]; return [x, z, Math.atan2(LM.parkC.x - x, LM.parkC.z - z)]; }
    case 'iago': return [LM.parkC.x + RONDA.r, LM.parkC.z, 0];
    case 'nuno': { const [x, z] = MARCOS.F().pt(MARCOS.x + 0.9, 30); return [x, z, MARCOS.F().yaw(0)]; }
    case 'brais': { const [[ax, az], [bx, bz]] = [CULTURA.a, CULTURA.b], l = Math.hypot(bx - ax, bz - az), n = [(az - bz) / l, (bx - ax) / l], k = 0.42; return [lerp(ax, bx, k) + n[0] * 3.6, lerp(az, bz, k) + n[1] * 3.6, Math.atan2(...n)]; }      // diante das portas da biblioteca, na Casa da Cultura
    case 'pablo': { const [x, z] = S.pt(320, -8); return [x, z, S.yaw(-Math.PI / 2)]; } // na beirarrúa, á beira da entrada: na mediana tapábao un abeto
    case 'herminia': { const q = G.quiosco; return [q.x + Math.sin(q.yaw) * 1.25 + Math.cos(q.yaw) * 3.4, q.z + Math.cos(q.yaw) * 1.25 - Math.sin(q.yaw) * 3.4, q.yaw]; }
    case 'ramiro': { const [x, z] = LM.compOld(18, 104); return [x, z, LM.comp.yaw(Math.PI)]; }
  }
}
const LOUSADO = { sabela: 0.07, pablo: 0.015, ramiro: 0.08 };      // o que sobe o lousado sobre o terreo onde está cada un: sen isto quedaban cos pés enterrados
function spawnPersonaxes() {
  cargaRetratos();
  for (const id in ELENCO) {
    if (ELENCO[id].propio) continue;      // Luca ponse só (balons.js)
    const E = ELENCO[id], C = world.crowd, [x0, z0, yaw] = lugarDe(id), [x, z] = id === 'iago' ? [x0, z0] : sitioLibre(x0, z0);
    const p = C.peds.find(q => q.state === 'walk' && !q.npc); if (!p) return;
    Object.assign(p, { state: 'npc', home: 'npc', npc: id, immune: true, visible: true, walk: 0, run: 0, sit: 0, lie: 0, armUp: 0, edge: null, target: null, x, z, alza: LOUSADO[id] || 0, y: groundH(x, z) + (LOUSADO[id] || 0), yaw, homeYaw: yaw, scale: E.corpo.scale, fat: E.corpo.fat });
    Object.assign(p.col, E.cores); C.paint(p);
    const n = { id, name: E.nome, p, tag: null, ditoT: 0 }; nomeNoLetreiro(n); NPCS.push(n);
    if (id === 'iago') { p.manual = true; n.ang = 0; n.vel = 0; n.bici = makeBike(); G.scene.add(n.bici); }
    if (AO_LADO[id]) AO_LADO[id](n);
  }
}

/* ---------- letreiro co nome ---------- */
function nomeNoLetreiro(n) { if (n.tag) { G.scene.remove(n.tag); n.tag.material.map.dispose(); n.tag.material.dispose(); } n.tag = nameSprite(nomeDe(n.id)); G.scene.add(n.tag); }
function nameSprite(text, color = '#9be8ff') {
  const W = text.length > 9 ? 512 : 256, c = cnv(W, 96), x = c.getContext('2d');
  x.font = `800 ${text.length > 16 ? 46 : 54}px "Big Shoulders Display", "Arial Narrow", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 10; x.strokeStyle = 'rgba(6,16,22,.85)'; x.strokeText(text, W / 2, 50, W - 14); x.fillStyle = color; x.fillText(text, W / 2, 50, W - 14);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: toTex(c, false), depthTest: false, transparent: true }));
  s.scale.set(1.9 * W / 256, 0.72, 1); s.renderOrder = 10; return s;
}

/* ---------- obxectos que levan ao lado (a roupa e as caras están en traxes.js) ---------- */
const cil = (r0, r1, h, seg = 20, aberto = false) => new THREE.CylinderGeometry(r0, r1, h, seg, 1, aberto);
const esf = (r, t0 = 0, t1 = Math.PI) => new THREE.SphereGeometry(r, 22, 14, 0, Math.PI * 2, t0, t1);
/* xunta todo nunha soa malla con cor por vértice */
function pezaSolta(fn) {
  const L = []; fn((geo, cor, x, y, z, rx = 0, ry = 0, rz = 0) => { geo = xform(geo.index ? geo.toNonIndexed() : geo, x, y, z, ry, rx, rz); const [r, g, b] = corLineal(cor), k = geo.attributes.position.count, a = new Float32Array(k * 3); for (let i = 0; i < k; i++) a.set([r, g, b], i * 3); geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); L.push(geo); });
  const m = new THREE.Mesh(mergeGeos(L), std({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; G.scene.add(m); return m;
}
// queda no chan, onde está cada un
function solto(n, fn) { const m = pezaSolta(fn); m.position.set(n.p.x, n.p.y, n.p.z); m.rotation.y = n.p.yaw; return m; }
// vai na man: figLeva (mans.js) lévaa co corpo
function facerLeva(L) { const m = pezaSolta(L.peza); m.userData.man = L.man; m.userData.vivo = true; m.matrixAutoUpdate = false; m.frustumCulled = false; m.visible = false; return m; }
const aro = (r, t, arco = Math.PI * 2, seg = 24) => new THREE.TorusGeometry(r, t, 7, seg, arco);
const AO_LADO = {
  sabela(n) { // cesta de vimbio con flores do río
    solto(n, m => {
      const X = 0.62, Z = 0.12, d = dado(3); m(cil(0.225, 0.165, 0.18, 22, true), '#9a6a34', X, 0.1, Z); m(cil(0.16, 0.16, 0.012, 22), '#7a5228', X, 0.015, Z); m(cil(0.2, 0.2, 0.01, 20), '#3f5a2c', X, 0.15, Z);
      for (let k = 0; k < 6; k++) m(aro(0.169 + k * 0.0115, 0.0085), k % 2 ? '#b98548' : '#8a5c2c', X, 0.025 + k * 0.033, Z, Math.PI / 2); m(aro(0.232, 0.014), '#c49254', X, 0.195, Z, Math.PI / 2); m(aro(0.215, 0.011, Math.PI), '#b98548', X, 0.195, Z);
      for (let i = 0; i < 17; i++) { const a = i * 2.4, r = 0.045 + (i % 5) * 0.032, x = X + Math.cos(a) * r, z = Z + Math.sin(a) * r, y = 0.25 + d() * 0.07 - r * 0.2, c = ['#e8c93a', '#c85a8a', '#8a6ad0', '#f4f1e6'][i % 4]; m(cil(0.004, 0.004, y - 0.14, 5), '#4f7a35', x, (y + 0.14) / 2, z); for (let k = 0; k < 6; k++) { const b = k / 6 * 6.283; m(new THREE.SphereGeometry(0.0155, 7, 5).scale(1, 0.45, 1), c, x + Math.cos(b) * 0.019, y, z + Math.sin(b) * 0.019); } m(new THREE.SphereGeometry(0.011, 7, 5), i % 4 ? '#f0c040' : '#a8642a', x, y + 0.006, z); if (i % 2) m(new THREE.SphereGeometry(0.03, 6, 4).scale(1, 0.25, 0.45), '#5a8a3c', x + 0.03, y - 0.04, z + 0.02, 0.3, a); }
    });
  },
  nuno(n) { // a cámara de placas do avó: trípode de madeira, fol e obxectivo de latón
    solto(n, m => {
      const X = 0.78, Z = 0.2, Y = 1.3; for (let k = 0; k < 3; k++) { const a = k / 3 * 6.283 + 0.5, s = Math.sin(a), c = Math.cos(a); for (const q of [-0.018, 0.018]) m(cil(0.009, 0.011, 1.26, 7), '#8a5a30', X + s * 0.2 + c * q, 0.6, Z + c * 0.2 - s * q, -c * 0.31, 0, s * 0.31); m(cil(0.017, 0.014, 0.05, 8), '#c9a24a', X + s * 0.385, 0.025, Z + c * 0.385); }
      m(cil(0.06, 0.07, 0.035, 16), '#c9a24a', X, Y - 0.115, Z); m(new THREE.BoxGeometry(0.2, 0.018, 0.27), '#6a4024', X, Y - 0.09, Z + 0.03); m(new THREE.BoxGeometry(0.21, 0.19, 0.045), '#7a4a2a', X, Y + 0.012, Z - 0.075); m(new THREE.BoxGeometry(0.165, 0.15, 0.03), '#7a4a2a', X, Y, Z + 0.125);
      for (let k = 0; k < 7; k++) { const t = k / 6, w = lerp(0.175, 0.135, t); m(new THREE.BoxGeometry(w * (k % 2 ? 0.9 : 1), w * 0.92 * (k % 2 ? 0.9 : 1), 0.024), k % 2 ? '#2a1414' : '#4a1f1f', X, Y + 0.002, Z - 0.04 + t * 0.145); }
      m(cil(0.034, 0.038, 0.06, 18), '#c9a24a', X, Y, Z + 0.165, Math.PI / 2); m(aro(0.036, 0.006), '#e8c878', X, Y, Z + 0.196); m(new THREE.SphereGeometry(0.03, 14, 8).scale(1, 1, 0.4), '#1c2c3c', X, Y, Z + 0.19); for (const s of [-1, 1]) m(cil(0.013, 0.013, 0.014, 10), '#c9a24a', X + s * 0.106, Y - 0.07, Z + 0.09, 0, 0, Math.PI / 2);
      m(new THREE.BoxGeometry(0.23, 0.02, 0.13), '#1c1c22', X, Y + 0.115, Z - 0.1); m(new THREE.BoxGeometry(0.235, 0.26, 0.016), '#1c1c22', X, Y + 0.0, Z - 0.165, 0.12);
    });
    marcosPon();
  },
  brais(n) { // a lousa da biblioteca, unha banqueta con libros e a gravadora dos contos
    const X = -1.15, Z = 0.1, A = 0.2;
    solto(n, m => {
      for (const s of [-1, 1]) { for (const q of [-0.3, 0.3]) m(new THREE.BoxGeometry(0.035, 1.06, 0.03), '#8a5a30', X + q, 0.52, Z + s * 0.105, -s * A); for (const y of [0.22, 0.99]) m(new THREE.BoxGeometry(0.6, 0.04, 0.026), '#8a5a30', X, y, Z + s * (0.21 - y * 0.2), -s * A); m(new THREE.BoxGeometry(0.57, 0.74, 0.012), '#20302b', X, 0.605, Z + s * 0.088, -s * A); }
      const U = 0.82, V = 0.12; m(cil(0.19, 0.19, 0.035, 22), '#a8743c', U, 0.46, V); for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.4; m(cil(0.013, 0.016, 0.46, 8), '#8a5a30', U + Math.sin(a) * 0.14, 0.23, V + Math.cos(a) * 0.14, -Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14); }
      let y = 0.478; for (const [c, h, r, w] of [['#8a2f3a', 0.04, 0.1, 0.24], ['#2f5f7a', 0.032, -0.15, 0.22], ['#c9952f', 0.028, 0.25, 0.2]]) { m(new THREE.BoxGeometry(w, h, w * 0.7), c, U - 0.02, y + h / 2, V, 0, r); m(new THREE.BoxGeometry(w * 0.97, h * 0.7, w * 0.71), '#f0e8d2', U - 0.016, y + h / 2, V + 0.003, 0, r); y += h; }
      m(new THREE.BoxGeometry(0.15, 0.035, 0.095), '#2a2c31', U, y + 0.018, V, 0, 0.3); m(new THREE.BoxGeometry(0.09, 0.004, 0.05), '#9aa0a6', U - 0.005, y + 0.037, V, 0, 0.3); for (const q of [-1, 1]) m(cil(0.012, 0.012, 0.006, 10), '#e8e2d2', U - 0.005 + q * 0.022, y + 0.04, V - q * 0.007); m(cil(0.004, 0.004, 0.006, 8), '#d8433a', U + 0.06, y + 0.037, V - 0.02);
    });
    const c = cnv(256, 332), x = c.getContext('2d'); x.fillStyle = '#20302b'; x.fillRect(0, 0, 256, 332); x.strokeStyle = 'rgba(240,235,220,.55)'; x.lineWidth = 3; x.strokeRect(12, 12, 232, 308); x.fillStyle = '#f4efe0'; x.textAlign = 'center'; x.font = '700 37px Georgia, serif'; x.fillText('BIBLIOTECA', 128, 76, 214); x.font = 'italic 29px Georgia, serif'; x.fillStyle = '#ffd98a'; ['Aquí tamén', 'se gardan', 'contos falados'].forEach((l, i) => x.fillText(l, 128, 142 + i * 38, 214)); x.strokeStyle = '#8fd0d8'; x.lineWidth = 4; x.beginPath(); for (let u = 0; u <= 150; u += 5) x.lineTo(53 + u, 284 + Math.sin(u / 11) * 7); x.stroke();
    const g = new THREE.PlaneGeometry(0.55, 0.71); g.rotateX(-A); g.translate(X, 0.606, Z + 0.096); const l = new THREE.Mesh(g, std({ map: toTex(c), roughness: 0.9 })); l.position.set(n.p.x, n.p.y, n.p.z); l.rotation.y = n.p.yaw; G.scene.add(l);
  },
  pablo(n) { // farol de ferroviario, sempre aceso
    solto(n, m => { const X = 0.52, Z = 0.16; m(cil(0.085, 0.095, 0.045, 18), '#23262c', X, 0.024, Z); m(cil(0.07, 0.08, 0.02, 18), '#b8322e', X, 0.055, Z); for (let k = 0; k < 4; k++) { const a = k * 1.5708 + 0.785; m(cil(0.005, 0.005, 0.17, 6), '#23262c', X + Math.sin(a) * 0.066, 0.145, Z + Math.cos(a) * 0.066); } for (const y of [0.1, 0.19]) m(aro(0.066, 0.004), '#23262c', X, y, Z, Math.PI / 2); m(cil(0.072, 0.07, 0.018, 18), '#23262c', X, 0.235, Z); m(new THREE.ConeGeometry(0.08, 0.06, 18), '#23262c', X, 0.272, Z); m(cil(0.024, 0.03, 0.035, 12), '#23262c', X, 0.31, Z); m(aro(0.07, 0.006, Math.PI), '#8a8f96', X, 0.31, Z); });
    const l = new THREE.Mesh(xform(cil(0.052, 0.052, 0.15, 14), 0.52, 0.145, 0.16), std({ color: '#ffcf7a', roughness: 0.4, emissive: 0xffa040, emissiveIntensity: 0.9 })); l.position.set(n.p.x, n.p.y, n.p.z); l.rotation.y = n.p.yaw; G.scene.add(l);
  },
  ramiro(n) { // o caldeiro da masa e a caixa cos foguetes da festa (a paleta lévaa na man: traxes.js)
    solto(n, m => {
      const d = dado(9), U = -0.52, V = 0.22, W = -0.86, Z = -0.05;
      m(cil(0.145, 0.11, 0.25, 20, true), '#2b2d31', U, 0.135, V); m(aro(0.146, 0.008), '#3a3d42', U, 0.26, V, Math.PI / 2); m(cil(0.134, 0.134, 0.02, 20), '#a9a59b', U, 0.215, V); m(new THREE.SphereGeometry(0.1, 12, 6).scale(1, 0.34, 0.8), '#b7b3a8', U + 0.01, 0.222, V - 0.01); m(aro(0.147, 0.005, Math.PI), '#9aa0a6', U, 0.255, V, 0.5);
      for (const s of [-1, 1]) { m(new THREE.BoxGeometry(0.34, 0.34, 0.016), '#9a6f3e', W, 0.18, Z + s * 0.1); m(new THREE.BoxGeometry(0.016, 0.34, 0.2), '#8a6236', W + s * 0.162, 0.18, Z); m(new THREE.BoxGeometry(0.36, 0.035, 0.022), '#7a5430', W, 0.31, Z + s * 0.103); } m(new THREE.BoxGeometry(0.32, 0.016, 0.2), '#7a5430', W, 0.02, Z);
      // foguetes de vara: cana longa, canudo de papel e mecha
      for (let k = 0; k < 9; k++) { const x = W - 0.115 + (k % 5) * 0.057 + (k > 4 ? 0.028 : 0), z = Z + (k > 4 ? 0.045 : -0.04), h = 1.12 + d() * 0.14, a = (d() - 0.5) * 0.12, b = (d() - 0.5) * 0.12, e = y => [x - Math.sin(b) * y, 0.03 + y, z + Math.sin(a) * y];
        m(cil(0.0045, 0.0055, h, 6), '#c9a86a', ...e(h / 2), a, 0, b); m(cil(0.019, 0.019, 0.17, 12), ['#b8322e', '#e6dcc4', '#2f6f8f'][k % 3], ...e(h - 0.03), a, 0, b); m(cil(0.0195, 0.0195, 0.022, 12), '#d9a83a', ...e(h + 0.02), a, 0, b); m(new THREE.ConeGeometry(0.019, 0.035, 12), '#e6dcc4', ...e(h + 0.072), a, 0, b); }
    });
  },
};

/* a folla coas fotos non se baixa ata que alguén as ten á vista e preto, ou ata o capítulo 4 */
function marcosPon() {
  const M = MARCOS, F = M.F(), yaw = F.yaw(0), [cx, cz] = F.pt(M.x, M.z), y = groundH(cx, cz) + 1.72, L = [];
  for (let i = 0; i < 4; i++) { const g = new THREE.PlaneGeometry(M.w, M.h), u = g.attributes.uv; for (let k = 0; k < 4; k++) u.setXY(k, (i % 2 + u.getX(k)) / 2, (1 - (i >> 1) + u.getY(k)) / 2); g.translate((i - 1.5) * M.paso, 0, 0.035); L.push(g); }
  const mat = std({ color: 0xcfc6b2, roughness: 0.55 }), f = new THREE.Mesh(mergeGeos(L), mat), m = pezaSolta(p => { for (let i = 0; i < 4; i++) { const x = (i - 1.5) * M.paso, w = M.w / 2 + 0.035, h = M.h / 2 + 0.035; for (const s of [-1, 1]) { p(new THREE.BoxGeometry(M.w + 0.15, 0.075, 0.07), '#5a3820', x, s * h, 0.035); p(new THREE.BoxGeometry(0.075, M.h + 0.15, 0.07), '#5a3820', x + s * w, 0, 0.035); } } });
  for (const q of [f, m]) { q.position.set(cx, y, cz); q.rotation.y = yaw; } G.scene.add(f);
  M.carga = () => { M.carga = null; new THREE.TextureLoader().load(M.img, q => { q.encoding = THREE.sRGBEncoding; q.anisotropy = 4; mat.map = q; mat.color.set(0xffffff); mat.needsUpdate = true; }); };
  f.onBeforeRender = () => { if (M.carga && Math.hypot(camera.position.x - cx, camera.position.z - cz) < 120) M.carga(); };
}

/* ---------- Uxío dando voltas en bicicleta arredor da fonte ---------- */
const RONDA = { r: 14.4 };     // polo paseo da fonte, entre o vaso e os bancos
function makeBike() {
  const g = new THREE.Group(), cadro = std({ color: 0xe8e4da, roughness: 0.35, metalness: 0.3 }), dark = std({ color: 0x151515, roughness: 0.6 }), chrome = std({ color: 0xcfd4d8, metalness: 1, roughness: 0.25 }), up = new THREE.Vector3(0, 1, 0);
  const tube = (a, b, r, mat) => { const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, D.length(), 8), mat); m.position.copy(A).addScaledVector(D, 0.5); m.quaternion.setFromUnitVectors(up, D.normalize()); m.castShadow = true; g.add(m); };
  const T = [0, 0.34, -0.55], F = [0, 0.34, 0.55], E = [0, 0.32, 0], S = [0, 0.9, -0.17], H = [0, 0.94, 0.4], K = [0, 0.74, 0.44];
  tube(S, E, 0.03, cadro); tube(K, E, 0.034, cadro); tube(S, H, 0.028, cadro); tube(K, H, 0.03, cadro);
  for (const s of [-0.06, 0.06]) { tube([s, E[1], E[2]], [s, T[1], T[2]], 0.016, cadro); tube([s, S[1], S[2]], [s, T[1], T[2]], 0.014, cadro); tube([s, K[1], K[2]], [s, F[1], F[2]], 0.017, chrome); }
  tube([-0.27, 1.02, 0.43], [0.27, 1.02, 0.43], 0.016, chrome); tube(H, [0, 1.02, 0.43], 0.018, chrome);
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.06, 0.28), dark); saddle.position.set(0, 0.95, -0.2); g.add(saddle);
  g.userData.wheels = [T, F].map(p => {
    const w = new THREE.Group(); w.position.set(...p); const tire = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.028, 8, 28), dark); tire.rotation.y = Math.PI / 2; w.add(tire);
    for (let k = 0; k < 8; k++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.64, 4), chrome); sp.rotation.x = k / 8 * Math.PI; w.add(sp); }
    g.add(w); return w;
  });
  return g;
}
// volta arredor da fonte
function rondaPt(a) { const C = LM.parkC; return [C.x + Math.cos(a) * RONDA.r, C.z + Math.sin(a) * RONDA.r]; }
const BICI_BRAZOS = [-0.64, 0.02, 0.8, -0.64, -0.02, 0.8];   // as dúas mans no guiador
// e o sitio xusto onde as collen, no propio manillar
function biciGarra(n) { n.bici.updateMatrixWorld(true); const M = n.bici.matrixWorld, v = (x, y, z) => new THREE.Vector3(x, y, z), d = v(0, -0.12, 1).transformDirection(M).toArray(), b = v(0, -1, -0.12).transformDirection(M).toArray(); return [-1, 1].map(s => ({ mundo: 1, man: 'pau', r: 0.016, p: v(s * 0.205, 1.02, 0.43).applyMatrix4(M).toArray(), d, n: b, cobado: [s, -0.5, -0.3] })); }
function updateIago(n, dt) {
  const p = n.p, me = G.player.ped, preto = Math.hypot(me.x - p.x, me.z - p.z) < 7.5;
  let x, z, y, yaw;
  if (fugaActiva(n)) [x, z, y, yaw] = fugaMove(n, dt);      // a persecución do capítulo 3: fuga.js
  else {
    n.vel = lerp(n.vel, CINE.on ? 5 : preto || p.talking ? 0 : 3.6, Math.min(1, dt * 2)); n.ang += dt * n.vel / RONDA.r;
    const [x2, z2] = rondaPt(n.ang + 0.02); [x, z] = rondaPt(n.ang); yaw = Math.atan2(x2 - x, z2 - z); y = groundH(x, z);
  }
  n.bici.position.set(x, y, z); n.bici.rotation.set(0, yaw, n.vel < 0.3 ? 0.12 : 0); for (const w of n.bici.userData.wheels) w.rotation.x += dt * n.vel / 0.34;
  p.x = x - Math.sin(yaw) * 0.16; p.z = z - Math.cos(yaw) * 0.16; p.y = y + 0.3; p.yaw = yaw;
  p.sit = 0.72; p.walk = n.vel > 0.3 ? 1 : 0.15; p.run = 0; p.phase += dt * n.vel * 2.2; p.armUp = 0; p.inclina = 0.45; p.arms = BICI_BRAZOS; p.garra = biciGarra(n);
  p.look = preto && !CINE.on ? clamp(angDiff(yaw, Math.atan2(me.x - p.x, me.z - p.z)), -1, 1) : 0;
  // a postura calculouse co sitio do fotograma anterior: a velocidade, as mans quedaban atrás do manillar
  const F = p.fig; if (F && F.ve) { const q = G.poseDt; G.poseDt = 1e-6; world.crowd.pose(p); G.poseDt = q; F.pon(F.malla.castShadow, F.leve && F.leve.visible ? 99 : 0); }
}
function updateBreixo(n) { // Sofía toca: os brazos na gaita e a cabeza levando o compás
  if (n.festa) return; const p = n.p, toca = !p.talking; p.armUp = toca ? 0 : 0.12; p.nod = toca ? Math.sin(G.t * 4.6) * 0.06 : 0;
}
function updatePersonaxes(dt) {
  if (MARCOS.carga && XA.mission && XA.mission.i === 3) MARCOS.carga();   // o capítulo 4 ábrese xa diante deles
  updateDialog(dt); updateEscena(dt); updateAnxo(dt);
  const me = G.player.ped, X = XA.mission, conta = !G.dialog && !G.cine && !ESC.on && !(X && !X.started);
  for (const n of NPCS) {
    const p = n.p; if (n.propio && !p.visible) { n.tag.visible = false; continue; }
    if (n.id === 'iago' && !n.festa) updateIago(n, dt); if (n.id === 'breixo') updateBreixo(n);
    const d = Math.hypot(camera.position.x - p.x, camera.position.z - p.z);
    n.tag.material.opacity = n.festa ? sstep(7, 5.5, d) : sstep(40, 32, d); n.tag.visible = !G.dialog && d < (n.festa ? EPI.man.length ? 0 : 7 : 40) && !(ESC.on && (n.festa || CINE.on)); n.tag.position.set(p.x, p.y + 1.95 * p.scale + 0.4, p.z);
    // fóra da historia, cada un di o seu ao pasar preto
    n.ditoT -= dt; const S = X && X.def.steps[X.s];
    if (conta && n.ditoT < 0 && !RET.on && !(n.festa && X && S && S.t === 'farol') && !(S && S.npc === n.id) && !encAgarda(n.id) && Math.hypot(me.x - p.x, me.z - p.z) < 4 && Math.abs(me.y - p.y) < 3) { n.ditoT = 45; toast(`${nomeDe(n.id)}: «${trad(n.festa ? EPI_DITO[n.id][0] : encDito(n.id) || ELENCO[n.id].dito)}»`, 4); }
  }
}

/* ---------- caixa de diálogo ---------- */
G.dialog = null;
function openDialog(lines, onEnd) {
  G.dialog = { lines, i: -1, onEnd }; $('dialog').hidden = false;
  if (document.exitPointerLock) document.exitPointerLock();
  nextLine();
}
function nextLine() {
  const D = G.dialog; if (!D) return;
  if (++D.i >= D.lines.length) return closeDialog();
  const L = D.lines[D.i], eu = L.who === 'A Xacia';
  $('dlgName').textContent = trad(L.who); $('dlgName').dataset.who = $('dlgFace').dataset.who = eu ? 'me' : 'npc';
  $('dlgConta').textContent = D.lines.length > 1 ? `${D.i + 1}/${D.lines.length}` : ''; $('dlgSalta').hidden = D.lines.length < 2;
  const src = portraitFor(L.who, L.emo), img = $('dlgFace'); img.hidden = !src; if (src && img.dataset.src !== src) { img.src = src; img.dataset.src = src; }
  D.full = trad(L.text); D.shown = 0; D.typing = true; $('dlgText').textContent = ''; $('dlgHint').hidden = true;
  for (const n of NPCS) n.p.talking = L.who === n.name;
}
function dialogAdvance() {
  const D = G.dialog; if (!D || G.paused) return;
  if (D.typing) { D.shown = D.full.length; return; }
  nextLine();
}
function closeDialog() {
  const D = G.dialog; G.dialog = null; $('dialog').hidden = true; camIdle = 0; camYaw = G.player.ped.yaw + Math.PI; document.body.classList.remove('conversa');
  for (const n of NPCS) { n.p.talking = false; n.p.armUp = 0; }
  if (D && D.onEnd) D.onEnd();
}
function updateDialog(dt) {
  const D = G.dialog; if (!D || !D.typing) return;
  D.shown = Math.min(D.full.length, D.shown + dt * 55); $('dlgText').textContent = D.full.slice(0, Math.floor(D.shown));
  if (D.shown >= D.full.length) { D.typing = false; $('dlgHint').hidden = false; }
}

/* ---------- retratos: caras pixeladas de 32×32, debuxadas por código (o Secaño, e os demais mentres non chega a súa folla) ---------- */
const PORTRAITS = { 'A Xacia': 'img/xacia-face.png', 'Anxo O dos Contos': 'img/anxo-contos.jpg' }, PORTRAITS_FIXOS = new Set(Object.keys(PORTRAITS));   // os que son unha imaxe non cambian de cara
const RETRATOS = {
  'O Secaño': { skin: '#3a2f28', skinD: '#1d1612', hair: '#0c0a08', shirt: '#14100c', collar: '#ff3b30', angry: true, eye: '#ff3b30', bg: '#1a0f0c', bg2: '#5a2014' },
};
/* retratos dos oito veciños: unha folla por personaxe (img/retratos), sacada dos seus propios corpos.
   Cinco columnas (RETRATO_EMO) e tres filas: boca pechada, boca aberta e ollos pechados.
   Se cambias a cara ou a roupa de alguén en traxes.js, hai que volver sacar a súa folla (README). */
const FOLLAS = {}, RETRATO_PX = 192, RETRATO_EMO = ['', 'riso', 'sorpresa', 'pena', 'serio'];
function cargaRetratos() { for (const id in ELENCO) { const f = FOLLAS[id] = new Image(); f.onerror = () => { f.fallou = true; }; f.src = `img/retratos/${id}.jpg`; } }
// emo: riso, sorpresa, pena ou serio · boca aberta ao falar · ollos pechados ao pestanexar
function portraitFor(who, emo, boca, pisco) {
  if (PORTRAITS_FIXOS.has(who)) return PORTRAITS[who];
  const k = [who, emo || '', boca ? 1 : 0, pisco ? 1 : 0].join('|'); if (PORTRAITS[k]) return PORTRAITS[k];
  const id = Object.keys(ELENCO).find(k => ELENCO[k].nome === who), D = id ? ELENCO[id].retrato : RETRATOS[who], F = id && FOLLAS[id];
  if (F && F.complete && F.naturalWidth) {      // o retrato bo: un recorte da súa folla
    const c = cnv(RETRATO_PX, RETRATO_PX); c.getContext('2d').drawImage(F, Math.max(0, RETRATO_EMO.indexOf(emo || '')) * RETRATO_PX, (pisco ? 2 : boca ? 1 : 0) * RETRATO_PX, RETRATO_PX, RETRATO_PX, 0, 0, RETRATO_PX, RETRATO_PX); return PORTRAITS[k] = c.toDataURL('image/jpeg', 0.9);
  }
  if (F && !F.fallou) return pixelFace({ ...D, emo, boca, pisco });      // aínda está a baixar: por agora, a cara pixelada
  return D ? PORTRAITS[k] = pixelFace({ ...D, emo, boca, pisco }) : null;
}
function pixelFace(o) {
  const c = cnv(32, 32), x = c.getContext('2d'), px = (X, Y, w, h, col) => { x.fillStyle = col; x.fillRect(X, Y, w, h); }, brow = o.brow || '#2a1d14', mouth = '#7a2a24';
  const g = x.createRadialGradient(16, 14, 2, 16, 16, 22); g.addColorStop(0, o.bg2); g.addColorStop(1, o.bg); x.fillStyle = g; x.fillRect(0, 0, 32, 32);
  // roupa
  px(5, 25, 22, 7, o.shirt); if (o.stripe) px(5, 28, 22, 1, o.stripe);
  if (o.collar) { px(12, 24, 3, 3, o.collar); px(17, 24, 3, 3, o.collar); }
  if (o.lapel) { px(9, 25, 3, 7, o.lapel); px(20, 25, 3, 7, o.lapel); }
  // pescozo, cabeza e orellas
  px(13, 21, 6, 5, o.skinD); px(10, 7, 12, 15, o.skin); px(9, 9, 1, 10, o.skin); px(22, 9, 1, 10, o.skin); px(11, 22, 10, 1, o.skin); px(9, 13, 1, 3, o.skinD); px(22, 13, 1, 3, o.skinD);
  if (o.fat) { px(8, 15, 2, 5, o.skin); px(22, 15, 2, 5, o.skin); px(10, 22, 12, 2, o.skin); }
  // pelo
  if (o.hairStyle !== 'bald') { px(10, 5, 12, 4, o.hair); px(9, 7, 2, 5, o.hair); px(21, 7, 2, 5, o.hair); }
  if (o.hairStyle === 'curly') for (let i = 0; i < 7; i++) { px(8 + i * 2 + (i > 3 ? 1 : 0), 3 + (i % 2), 3, 3, o.hair); if (i < 3) { px(7, 7 + i * 3, 3, 2, o.hair); px(22, 7 + i * 3, 3, 2, o.hair); } }
  if (o.beard) { px(10, 17, 12, 7, o.beard); px(9, 15, 2, 5, o.beard); px(21, 15, 2, 5, o.beard); px(12, 24, 8, 2, o.beard); px(13, 19, 6, 2, o.skin); }
  // cousas na cabeza
  if (o.hat) { px(10, 3, 12, 5, o.hat); px(4, 8, 24, 2, o.hat); px(10, 7, 12, 1, o.hatBand); }
  if (o.bowler) { px(11, 2, 10, 6, o.bowler); px(10, 4, 12, 4, o.bowler); px(7, 8, 18, 1, o.bowler); }
  if (o.helmet) { px(10, 3, 12, 5, o.helmet); px(8, 5, 16, 4, o.helmet); px(12, 4, 2, 4, '#24262e'); px(18, 4, 2, 4, '#24262e'); px(9, 9, 1, 12, '#24262e'); px(22, 9, 1, 12, '#24262e'); }
  if (o.flat) { px(9, 5, 14, 3, o.flat); px(8, 7, 17, 2, o.flat); }
  if (o.beanie) { px(10, 3, 12, 6, o.beanie); px(9, 7, 14, 2, '#efe8d8'); px(15, 1, 2, 2, '#efe8d8'); }
  if (o.cap) { px(9, 3, 14, 4, o.cap); px(10, 7, 12, 1, o.hatBand); px(9, 8, 14, 1, '#0e0f12'); }
  if (o.beret) { px(8, 4, 15, 4, o.beret); px(7, 6, 4, 2, o.beret); px(15, 3, 2, 1, o.beret); }
  // cellas, ollos, nariz e boca
  const cy = o.emo === 'sorpresa' ? 11 : 12; px(12, cy, 3, 1, brow); px(17, cy, 3, 1, brow); if (o.emo === 'pena') { px(12, 12, 1, 1, o.skin); px(19, 12, 1, 1, o.skin); px(12, 13, 1, 1, brow); px(19, 13, 1, 1, brow); } if (o.emo === 'serio') { px(14, 12, 1, 1, o.skin); px(17, 12, 1, 1, o.skin); px(14, 13, 1, 1, brow); px(17, 13, 1, 1, brow); }
  if (o.pisco) { px(13, 15, 2, 1, brow); px(17, 15, 2, 1, brow); } else {
  px(13, 14, 2, 2, '#f6f2ea'); px(17, 14, 2, 2, '#f6f2ea'); px(13, 14, 1, 2, o.eye || '#1b1b1d'); px(18, 14, 1, 2, o.eye || '#1b1b1d'); }
  if (o.glasses) for (const X of [11, 16]) { px(X, 13, 5, 1, o.glasses); px(X, 16, 5, 1, o.glasses); px(X, 13, 1, 4, o.glasses); px(X + 4, 13, 1, 4, o.glasses); }
  px(15, 16, 2, 3, o.skinD); if (o.moustache) px(12, 19, 8, 1, o.moustache);
  const ri = o.emo ? o.emo === 'riso' : o.smile;
  if (o.emo === 'sorpresa') px(14, 19, 4, 3, mouth); else if (o.boca) { px(ri ? 13 : 14, 20, ri ? 6 : 4, 2, mouth); if (ri) px(14, 20, 4, 1, '#f6f2ea'); } else px(ri ? 13 : 14, 20, ri ? 6 : 4, 1, mouth);
  if (o.emo === 'pena' && !o.boca) { px(13, 21, 1, 1, mouth); px(18, 21, 1, 1, mouth); }
  if (ri && !o.moustache) { px(13, 19, 1, 1, mouth); px(18, 19, 1, 1, mouth); }
  if (o.angry) { px(12, 11, 1, 1, brow); px(19, 11, 1, 1, brow); }
  x.strokeStyle = '#0d1013'; x.lineWidth = 1; x.strokeRect(0.5, 0.5, 31, 31);
  const big = cnv(128, 128), b = big.getContext('2d'); b.imageSmoothingEnabled = false; b.drawImage(c, 0, 0, 128, 128);
  return big.toDataURL();
}
