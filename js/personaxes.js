'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · personaxes, diálogos e retratos
   Todos os personaxes son INVENTADOS. Para cambiar un nome, a roupa
   ou o retrato abonda con tocar a táboa ELENCO: a historia
   (xaciahistoria.js) usa sempre o «id», nunca o nome escrito a man.
   ========================================================== */
const ELENCO = {
  sabela: {
    nome: 'Dona Sabela', dito: 'O río fala baixiño, pero fala.',
    corpo: { scale: 0.94, fat: 1.12 }, look: { female: 1, old: 1, smile: 1 },
    cores: { skin: '#e6b592', hair: '#8d8580', shirt: '#3f7f6a', pants: '#6a2f3f', shoe: '#3a2a20', sleeve: false },
    retrato: { skin: '#e6b592', skinD: '#c48f6e', hair: '#8d8580', shirt: '#3f7f6a', collar: '#f1ece0', hat: '#d9b566', hatBand: '#6a2f3f', smile: true, bg: '#1f4a4a', bg2: '#4f8a8b' },
  },
  breixo: {
    nome: 'Breixo o Malabarista', dito: 'Tres mazas no aire e ningunha no chan. De momento.',
    corpo: { scale: 0.99, fat: 0.88 }, look: { smile: 1, brow: 0.8 },
    cores: { skin: '#c98e65', hair: '#8a3a1c', shirt: '#6d4a9c', pants: '#c98a2c', shoe: '#2a2a2e', sleeve: true },
    retrato: { skin: '#c98e65', skinD: '#a06d49', hair: '#8a3a1c', hairStyle: 'curly', shirt: '#6d4a9c', lapel: '#c98a2c', bowler: '#1f6a68', smile: true, bg: '#4a2f1a', bg2: '#a8743a' },
  },
  iago: {
    nome: 'Iago Centella', dito: 'Aparta, que levo présa!',
    corpo: { scale: 0.95, fat: 0.9 }, look: { smile: 1 },
    cores: { skin: '#b97a52', hair: '#1a1512', shirt: '#1f9fb0', pants: '#24262e', shoe: '#e05a2a', sleeve: true },
    retrato: { skin: '#b97a52', skinD: '#935d3c', hair: '#1a1512', shirt: '#1f9fb0', stripe: '#f2f2f2', helmet: '#e8622a', smile: true, bg: '#1d3a4a', bg2: '#3f8aa6' },
  },
  nuno: {
    nome: 'Nuno Flash', dito: 'Agardo por unha curuxa. As curuxas non teñen horario.',
    corpo: { scale: 1.0, fat: 1.28 }, look: { moustache: '#2e221a', brow: 1.2 },
    cores: { skin: '#e9bb95', hair: '#2e221a', shirt: '#9c8258', pants: '#4b4f3a', shoe: '#5a3a22', sleeve: false },
    retrato: { skin: '#e9bb95', skinD: '#c8936c', hair: '#2e221a', shirt: '#9c8258', lapel: '#7d6641', fat: true, glasses: '#2a2a2a', moustache: '#2e221a', flat: '#6a4a34', bg: '#2a2f3a', bg2: '#66738a' },
  },
  brais: {
    nome: 'Brais', dito: 'O meu tren vén con retraso. O teu tamén?',
    corpo: { scale: 1.12, fat: 1.05 }, look: { smile: 1, brow: 1.1 },
    cores: { skin: '#f1c9a5', hair: '#b5562a', shirt: '#35507a', pants: '#77705f', shoe: '#4a3426', sleeve: false },
    retrato: { skin: '#f1c9a5', skinD: '#d09f7c', hair: '#b5562a', shirt: '#35507a', beard: '#b5562a', beanie: '#4f7a3f', smile: true, bg: '#3a3440', bg2: '#7d7288' },
  },
  anxo: {
    nome: 'Anxo o Ferroviario', dito: 'As vías lembran todos os trens que pasaron.',
    corpo: { scale: 0.97, fat: 1.1 }, look: { old: 1, smile: 1, browCol: '#e6e2da' },
    cores: { skin: '#dba17c', hair: '#e6e2da', shirt: '#2c4a78', pants: '#2c4a78', shoe: '#1a1a1a', sleeve: false },
    retrato: { skin: '#dba17c', skinD: '#b87f5c', hair: '#e6e2da', shirt: '#2c4a78', collar: '#b8322e', beard: '#e6e2da', brow: '#e6e2da', cap: '#1c1e24', hatBand: '#b8322e', smile: true, bg: '#3a2a22', bg2: '#8a6a50' },
  },
  herminia: {
    nome: 'Dona Herminia', dito: 'Xornal, caramelos ou conversa? A conversa é de balde.',
    corpo: { scale: 0.91, fat: 1.24 }, look: { female: 1, smile: 1 },
    cores: { skin: '#eec3a2', hair: '#a8482c', shirt: '#b8437a', pants: '#2f3550', shoe: '#2f3550', sleeve: false },
    retrato: { skin: '#eec3a2', skinD: '#cf9a78', hair: '#a8482c', hairStyle: 'curly', shirt: '#b8437a', collar: '#f4e6ec', glasses: '#1fa6a0', fat: true, smile: true, bg: '#4a2440', bg2: '#a0608a' },
  },
  ramiro: {
    nome: 'Ramiro', dito: 'De noite varro as follas. De día volven caer.',
    corpo: { scale: 1.09, fat: 0.86 }, look: { smile: 1, old: 1 },
    cores: { skin: '#7a4b31', hair: '#9a9a96', shirt: '#2f5a3c', pants: '#2a3a30', shoe: '#1d1d1d', sleeve: false },
    retrato: { skin: '#7a4b31', skinD: '#5a3522', hair: '#9a9a96', shirt: '#2f5a3c', stripe: '#d8dcc8', beret: '#1f3a2a', brow: '#9a9a96', smile: true, bg: '#2a2a40', bg2: '#5a5a86' },
  },
};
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
    case 'breixo': { const [x, z] = LM.volei ? LM.volei.pt(0, 9) : [LM.parkC.x + 16, LM.parkC.z]; return [x, z, Math.atan2(LM.parkC.x - x, LM.parkC.z - z)]; }
    case 'iago': return [LM.parkC.x + RONDA.r, LM.parkC.z, 0];
    case 'nuno': return [28, 267, -Math.PI / 2];
    case 'brais': { const [x, z] = LM.stationOld(229.5, -222); return [x, z, S.yaw(-Math.PI / 2)]; }
    case 'anxo': { const [x, z] = S.pt(313, -9); return [x, z, S.yaw(-Math.PI / 2)]; }
    case 'herminia': { const q = G.quiosco; return [q.x + Math.sin(q.yaw) * 1.3 + Math.cos(q.yaw) * 2.3, q.z + Math.cos(q.yaw) * 1.3 - Math.sin(q.yaw) * 2.3, q.yaw]; }
    case 'ramiro': { const [x, z] = LM.compOld(18, 104); return [x, z, LM.comp.yaw(Math.PI)]; }
  }
}
function spawnPersonaxes() {
  buildQuiosco();
  for (const id in ELENCO) {
    const E = ELENCO[id], C = world.crowd, [x0, z0, yaw] = lugarDe(id), [x, z] = id === 'iago' ? [x0, z0] : sitioLibre(x0, z0);
    const p = C.peds.find(q => q.state === 'walk' && !q.npc); if (!p) return;
    Object.assign(p, { state: 'npc', home: 'npc', npc: id, immune: true, visible: true, walk: 0, run: 0, sit: 0, lie: 0, armUp: 0, edge: null, target: null, x, z, y: groundH(x, z), yaw, homeYaw: yaw, scale: E.corpo.scale, fat: E.corpo.fat });
    Object.assign(p.col, E.cores); C.paint(p);
    const n = { id, name: E.nome, p, tag: null, props: [], ditoT: 0 }; nomeNoLetreiro(n); NPCS.push(n);
    if (ROUPA[id]) ROUPA[id](n);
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

/* ---------- roupa e obxectos (pezas pegadas ao corpo) ---------- */
// parte: head, torso, hips, uarm, farm... · lado: 0/1 nos brazos · a peza segue a pose do corpo
function peza(n, parte, geo, cor, lado = 0, mat = {}) {
  const m = new THREE.Mesh(geo, std({ color: cor, roughness: 0.8, ...mat })); m.matrixAutoUpdate = false; m.castShadow = true; m.frustumCulled = false; G.scene.add(m);
  n.props.push({ m, parte, i: ['torso', 'hips', 'head', 'hair'].includes(parte) ? n.p.idx : n.p.idx * 2 + lado }); return m;
}
const cil = (r0, r1, h, seg = 20, aberto = false) => new THREE.CylinderGeometry(r0, r1, h, seg, 1, aberto);
const esf = (r, t0 = 0, t1 = Math.PI) => new THREE.SphereGeometry(r, 22, 14, 0, Math.PI * 2, t0, t1);
const barba = longo => xform(new THREE.SphereGeometry(0.088, 18, 12), 0, -0.085 - longo * 0.4, 0.066, 0, 0, 0, 1, 0.75 + longo * 8, 0.85);
const lentes = (n, cor) => { for (const s of [-1, 1]) peza(n, 'head', xform(new THREE.TorusGeometry(0.031, 0.006, 6, 18), s * 0.038, 0.016, 0.112), cor); peza(n, 'head', xform(new THREE.BoxGeometry(0.018, 0.006, 0.006), 0, 0.018, 0.116), cor); };
const mochila = (n, w, h, d, cor, cor2) => { peza(n, 'torso', xform(new THREE.BoxGeometry(w, h, d), 0, 0.02, -0.13 - d / 2), cor); for (const s of [-1, 1]) peza(n, 'torso', xform(new THREE.BoxGeometry(0.045, 0.46, 0.012), s * 0.105, 0.06, 0.137), cor2); };
function solto(n, fn) { const g = new THREE.Group(); g.position.set(n.p.x, n.p.y, n.p.z); g.rotation.y = n.p.yaw; fn(g, (geo, cor, x, y, z, o = {}) => { const m = new THREE.Mesh(geo, std({ color: cor, roughness: 0.75, ...o })); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; }); G.scene.add(g); return g; }
const ROUPA = {
  sabela(n) { // sombreiro de palla, saia longa, mandil e cesta de flores
    peza(n, 'head', xform(cil(0.25, 0.27, 0.018, 28), 0, 0.075, -0.01, 0, -0.08), '#d9b566'); peza(n, 'head', xform(cil(0.1, 0.13, 0.1, 24), 0, 0.125, -0.015, 0, -0.08), '#d9b566'); peza(n, 'head', xform(cil(0.133, 0.135, 0.03, 24), 0, 0.09, -0.012, 0, -0.08), '#6a2f3f');
    peza(n, 'hips', xform(cil(0.185, 0.33, 0.72, 26, true), 0, -0.3, 0, 0, 0, 0, 1, 1, 0.82), '#6a2f3f', 0, { side: THREE.DoubleSide });
    peza(n, 'hips', xform(new THREE.BoxGeometry(0.26, 0.5, 0.015), 0, -0.2, 0.195, 0, -0.17), '#efe8d8');
    solto(n, (g, m) => { m(cil(0.24, 0.17, 0.2, 18), '#a8793f', 0.62, 0.1, 0.1); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.05 + (i % 4) * 0.045; m(new THREE.IcosahedronGeometry(0.05, 0), pick(['#e8d24a', '#c85a8a', '#8a6ad0', '#f0efe6']), 0.62 + Math.cos(a) * r, 0.24 + (i % 3) * 0.03, 0.1 + Math.sin(a) * r); } });
  },
  breixo(n) { // bombín, tirantes e tres mazas no aire
    peza(n, 'head', xform(cil(0.175, 0.175, 0.012, 26), 0, 0.085, 0), '#1f6a68'); peza(n, 'head', xform(esf(0.125, 0, Math.PI / 2), 0, 0.085, 0, 0, 0, 0, 1, 1.05, 1.05), '#1f6a68');
    for (const s of [-1, 1]) peza(n, 'torso', xform(new THREE.BoxGeometry(0.035, 0.5, 0.012), s * 0.085, 0.02, 0.135), '#c98a2c');
    const geo = mergeGeos([xform(cil(0.05, 0.022, 0.24, 12), 0, 0.06, 0), xform(cil(0.014, 0.014, 0.18, 8), 0, -0.13, 0), xform(esf(0.05, 0, Math.PI / 2), 0, 0.18, 0)]);
    n.mazas = ['#e8622a', '#f0efe6', '#1fa6a0'].map(c => { const m = new THREE.Mesh(geo, std({ color: c, roughness: 0.4 })); m.castShadow = true; G.scene.add(m); return m; });
  },
  iago(n) { // casco, mochila de mensaxeiro e bicicleta
    peza(n, 'head', xform(esf(0.142, 0, Math.PI * 0.5), 0, 0.03, -0.012, 0, -0.12, 0, 0.92, 0.95, 1.15), '#e8622a', 0, { roughness: 0.35 }); peza(n, 'head', xform(new THREE.BoxGeometry(0.03, 0.05, 0.24), 0, 0.15, -0.01), '#24262e');
    mochila(n, 0.28, 0.34, 0.13, '#e8c34a', '#24262e');
    n.p.manual = true; n.ang = 0; n.vel = 0; n.bici = makeBike(); G.scene.add(n.bici);
  },
  nuno(n) { // pucha, lentes e cámara vella cun trípode
    peza(n, 'head', xform(esf(0.142, 0, Math.PI * 0.42), 0, 0.045, -0.012, 0, 0.1, 0, 1, 0.72, 1.12), '#6a4a34'); peza(n, 'head', xform(cil(0.085, 0.085, 0.014, 18), 0, 0.085, 0.1, 0, 0.16), '#6a4a34');
    lentes(n, '#2a2a2a');
    peza(n, 'torso', xform(new THREE.BoxGeometry(0.03, 0.42, 0.012), 0.02, 0.05, 0.145, 0, 0, 0.6), '#3a2a20');
    solto(n, (g, m) => { for (let k = 0; k < 3; k++) { const a = k / 3 * 6.283, l = m(cil(0.014, 0.014, 1.32, 6), '#2a2a2e', 0.75 + Math.sin(a) * 0.2, 0.62, 0.15 + Math.cos(a) * 0.2); l.rotation.set(-Math.cos(a) * 0.31, 0, Math.sin(a) * 0.31); } m(new THREE.BoxGeometry(0.22, 0.17, 0.13), '#5a3a22', 0.75, 1.32, 0.15); const o = m(cil(0.055, 0.065, 0.14, 16), '#1b1b1d', 0.75, 1.32, 0.28, { roughness: 0.3 }); o.rotation.x = Math.PI / 2; });
  },
  brais(n) { // viaxeiro: gorro de la, barba e mochilón
    peza(n, 'head', xform(esf(0.134, 0, Math.PI * 0.48), 0, 0.03, -0.012, 0, -0.1, 0, 0.97, 1.12, 1.05), '#4f7a3f', 0, { roughness: 1 }); peza(n, 'head', xform(esf(0.035), 0, 0.185, -0.02), '#efe8d8');
    peza(n, 'head', barba(0.02), '#b5562a', 0, { roughness: 1 });
    mochila(n, 0.36, 0.62, 0.22, '#a8482c', '#3a2a20'); peza(n, 'torso', xform(cil(0.085, 0.085, 0.42, 14), 0, 0.42, -0.23, 0, 0, Math.PI / 2), '#5a7a9c');
  },
  anxo(n) { // ferroviario xubilado da época do vapor: pucha con viseira, pano e farol
    peza(n, 'head', xform(cil(0.145, 0.13, 0.07, 24), 0, 0.1, -0.005, 0, -0.06), '#1c1e24'); peza(n, 'head', xform(cil(0.132, 0.132, 0.02, 24), 0, 0.072, -0.004, 0, -0.06), '#b8322e'); peza(n, 'head', xform(cil(0.09, 0.09, 0.012, 18), 0, 0.066, 0.085, 0, 0.12), '#0e0f12');
    peza(n, 'head', barba(0.07), '#e6e2da', 0, { roughness: 1 });
    peza(n, 'torso', xform(new THREE.TorusGeometry(0.075, 0.026, 8, 20), 0, 0.31, 0.012, 0, Math.PI / 2), '#b8322e');
    for (const s of [-1, 1]) peza(n, 'torso', xform(new THREE.BoxGeometry(0.04, 0.4, 0.012), s * 0.08, 0.1, 0.137), '#1f3558');
    solto(n, (g, m) => { m(cil(0.08, 0.1, 0.05, 14), '#2a2a2e', 0.55, 0.03, 0.15); m(cil(0.06, 0.06, 0.18, 14), '#ffcf7a', 0.55, 0.15, 0.15, { emissive: 0xffa040, emissiveIntensity: 0.9 }); m(new THREE.ConeGeometry(0.09, 0.08, 14), '#2a2a2e', 0.55, 0.28, 0.15); const h = m(new THREE.TorusGeometry(0.06, 0.008, 6, 16, Math.PI), '#2a2a2e', 0.55, 0.32, 0.15); h.castShadow = false; });
  },
  herminia(n) { // moño, lentes turquesa e toquiña
    peza(n, 'head', xform(esf(0.07), 0, 0.15, -0.05), '#a8482c', 0, { roughness: 1 }); lentes(n, '#1fa6a0');
    peza(n, 'torso', xform(cil(0.13, 0.275, 0.3, 24, true), 0, 0.17, 0, 0, 0, 0, 1, 1, 0.72), '#e6d3b0', 0, { side: THREE.DoubleSide, roughness: 1 });
    peza(n, 'hips', xform(cil(0.185, 0.27, 0.5, 24, true), 0, -0.2, 0, 0, 0, 0, 1, 1, 0.8), '#2f3550', 0, { side: THREE.DoubleSide });
  },
  ramiro(n) { // varredor de noite: boina e vasoira
    peza(n, 'head', xform(esf(0.155, 0, Math.PI * 0.5), 0.02, 0.065, -0.01, 0, 0, -0.12, 1, 0.42, 1.02), '#1f3a2a');
    peza(n, 'torso', xform(cil(0.196, 0.19, 0.045, 24, true), 0, 0.02, 0, 0, 0, 0, 1, 1, 0.68), '#d8dcc8', 0, { emissive: 0x555a48, emissiveIntensity: 0.4 });
    solto(n, (g, m) => { const s = m(cil(0.016, 0.016, 1.5, 8), '#a8793f', 0.42, 0.85, 0.16); s.rotation.z = -0.06; m(new THREE.ConeGeometry(0.15, 0.36, 10), '#c9a24a', 0.38, 0.18, 0.16); });
  },
};

/* ---------- quiosco de Dona Herminia, na Praza da Estación ---------- */
function buildQuiosco() {
  const S = LM.station, [x, z] = sitioLibre(...S.pt(304, 14)), yaw = S.yaw(Math.PI / 2), y = groundH(x, z), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw; G.scene.add(g);
  const mk = (geo, cor, px, py, pz, o = {}) => { const m = new THREE.Mesh(geo, std({ color: cor, roughness: 0.6, ...o })); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  // caseta de oito lados con cúpula
  const oct = (a, b, h) => { const c = new THREE.CylinderGeometry(a, b, h, 8); c.rotateY(Math.PI / 8); return c; };
  mk(oct(1.45, 1.5, 0.95), '#2a6a70', 0, 0.48, 0); mk(oct(1.3, 1.3, 1.3), '#16343a', 0, 1.6, 0); mk(oct(1.9, 1.75, 0.16), '#e9dfc8', 0, 2.33, 0);
  mk(new THREE.SphereGeometry(1.55, 8, 6, Math.PI / 8, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1), '#2a6a70', 0, 2.4, 0, { flatShading: true }); mk(new THREE.SphereGeometry(0.14, 12, 8), '#d9b566', 0, 3.32, 0, { metalness: 0.5 });
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; mk(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 6), '#e9dfc8', Math.sin(a) * 1.42, 1.6, Math.cos(a) * 1.42); }
  // mostrador con xornais e caramelos
  mk(new THREE.BoxGeometry(1.5, 0.08, 0.5), '#8a6a45', 0, 0.98, 1.45);
  const c = cnv(256, 80), k = c.getContext('2d'); k.fillStyle = '#efe8d8'; k.fillRect(0, 0, 256, 80);
  for (let i = 0; i < 6; i++) { k.fillStyle = ['#2a6a70', '#c85a8a', '#d9b566', '#3f7f6a', '#6d4a9c', '#e8622a'][i]; k.fillRect(6 + i * 42, 6, 36, 68); k.fillStyle = 'rgba(255,255,255,.8)'; k.fillRect(10 + i * 42, 12, 28, 8); }
  const rev = mk(new THREE.PlaneGeometry(1.3, 0.42), '#ffffff', 0, 1.05, 1.5, { map: toTex(c, false) }); rev.rotation.x = -Math.PI / 2 + 0.5;
  const sg = mk(new THREE.PlaneGeometry(1.7, 0.3), '#ffffff', 0, 2.1, 1.62, { map: textTex('XORNAIS · CARAMELOS', { w: 512, h: 90, bg: '#16343a', fg: '#f1e6c8', size: 44 }) }); sg.castShadow = false;
  addCircCol(x, z, 1.55, 3.2, 'quiosco');
  G.quiosco = { x, z, yaw };
}

/* ---------- Iago dando voltas en bicicleta arredor da fonte ---------- */
const RONDA = { r: 36 };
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
// volta arredor da fonte, bordeando a pista de volei polo lado da fonte
function rondaPt(a) {
  const C = LM.parkC, V = LM.volei; let x = C.x + Math.cos(a) * RONDA.r, z = C.z + Math.sin(a) * RONDA.r;
  if (V) { let [lx, lz] = V.inv(x, z); const k = Math.max(0, 1 - Math.max(0, Math.abs(lx) - 13) / 6);
    if (k > 0) { const lado = V.inv(C.x, C.z)[1] > 0 ? 1 : -1, tz = lado * 9; if (lado > 0 ? lz < tz : lz > tz) { lz = lerp(lz, tz, k); [x, z] = V.pt(lx, lz); } } }
  return [x, z];
}
function updateIago(n, dt) {
  const p = n.p, me = G.player.ped, preto = Math.hypot(me.x - p.x, me.z - p.z) < 7.5, X = XA.mission, S = X && X.started && X.def.steps[X.s];
  const quere = S && S.t === 'chase' && S.npc === 'iago' ? 7.5 : preto || p.talking ? 0 : 3.6;
  n.vel = lerp(n.vel, quere, Math.min(1, dt * 2)); n.ang += dt * n.vel / RONDA.r;
  const [x, z] = rondaPt(n.ang), [x2, z2] = rondaPt(n.ang + 0.02), yaw = Math.atan2(x2 - x, z2 - z), y = groundH(x, z);
  n.bici.position.set(x, y, z); n.bici.rotation.set(0, yaw, n.vel < 0.3 ? 0.12 : 0); for (const w of n.bici.userData.wheels) w.rotation.x += dt * n.vel / 0.34;
  p.x = x - Math.sin(yaw) * 0.16; p.z = z - Math.cos(yaw) * 0.16; p.y = y + 0.3; p.yaw = yaw;
  p.sit = 0.72; p.walk = n.vel > 0.3 ? 1 : 0.15; p.run = 0; p.phase += dt * n.vel * 2.2; p.armUp = 0.45;
  p.look = preto ? clamp(angDiff(yaw, Math.atan2(me.x - p.x, me.z - p.z)), -1, 1) : 0;
}
function updateBreixo(n) {
  const p = n.p, T = 1.5, fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), rx = Math.cos(p.yaw), rz = -Math.sin(p.yaw), xoga = !p.talking && !n.festa; p.armUp = xoga ? 0.35 : 0;
  n.mazas.forEach((m, i) => {
    if (!xoga) { m.position.set(p.x + rx * (0.45 + i * 0.14), p.y + 0.2, p.z + rz * (0.45 + i * 0.14)); m.rotation.set(0, 0, 0); return; }
    const u = (G.t / T + i / 3) % 1, s = Math.floor(G.t / T + i / 3) % 2 ? 1 : -1, lat = s * lerp(-0.28, 0.28, u);
    m.position.set(p.x + fx * 0.62 + rx * lat, p.y + 1.1 + 4 * u * (1 - u) * 1.45, p.z + fz * 0.62 + rz * lat); m.rotation.set(u * 12.57, p.yaw, 0, 'YXZ');
  });
}
const _pm = new THREE.Matrix4();
function updatePersonaxes(dt) {
  updateDialog(dt); updateEscena(dt);
  const me = G.player.ped, X = XA.mission, conta = !G.dialog && !G.cine && !ESC.on && !(X && !X.started);
  for (const n of NPCS) {
    const p = n.p; if (n.id === 'iago' && !n.festa) updateIago(n, dt); if (n.id === 'breixo') updateBreixo(n);
    const d = Math.hypot(camera.position.x - p.x, camera.position.z - p.z), ve = p.visible && d < 130;
    for (const q of n.props) { q.m.visible = ve; if (ve) { pedMatrix(q.parte, q.i, _pm); q.m.matrix.copy(_pm); q.m.matrixWorldNeedsUpdate = true; } }
    n.tag.visible = d < (n.festa ? EPI.man.length ? 0 : 7 : 40) && !(ESC.on && n.festa); n.tag.position.set(p.x, p.y + 1.95 * p.scale + 0.4, p.z);
    // fóra da historia, cada un di o seu ao pasar preto
    n.ditoT -= dt; const S = X && X.def.steps[X.s];
    if (conta && n.ditoT < 0 && !(n.festa && X && S && S.t === 'farol') && !(S && S.npc === n.id) && Math.hypot(me.x - p.x, me.z - p.z) < 4 && Math.abs(me.y - p.y) < 3) { n.ditoT = 45; toast(`${nomeDe(n.id)}: «${trad(n.festa ? EPI_DITO[n.id][0] : ELENCO[n.id].dito)}»`, 4); }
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

/* ---------- retratos: caras pixeladas de 32×32, debuxadas por código ---------- */
const PORTRAITS = { 'A Xacia': 'img/xacia-face.png' }, PORTRAITS_FIXOS = new Set(Object.keys(PORTRAITS));   // os que son unha imaxe non cambian de cara
const RETRATOS = {
  'Narrador': { skin: '#5fb8c8', skinD: '#3a8a9a', hairStyle: 'bald', hair: '#3a8a9a', shirt: '#0f2a34', collar: '#d9b566', bg: '#0b1e24', bg2: '#1f5a68' },
  'O Secaño': { skin: '#3a2f28', skinD: '#1d1612', hair: '#0c0a08', shirt: '#14100c', collar: '#ff3b30', angry: true, eye: '#ff3b30', bg: '#1a0f0c', bg2: '#5a2014' },
};
// emo: riso, sorpresa, pena ou serio · boca aberta ao falar · ollos pechados ao pestanexar
function portraitFor(who, emo, boca, pisco) {
  if (PORTRAITS_FIXOS.has(who)) return PORTRAITS[who];
  const k = [who, emo || '', boca ? 1 : 0, pisco ? 1 : 0].join('|'); if (PORTRAITS[k]) return PORTRAITS[k];
  const id = Object.keys(ELENCO).find(k => ELENCO[k].nome === who), D = id ? ELENCO[id].retrato : RETRATOS[who];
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
