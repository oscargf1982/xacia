'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · A Xacia do Cabe en 3D, versión 3
   models/xacia.glb: un só corpo e un só esqueleto, con dúas pezas que se alternan: Terra (saia, mallas e botas) e
   Auga (cola de peixe). Clips: Idle, Walk, Run, Jump, Attack, SwimIdle, Swim, AttackAuga. Y arriba, +Z adiante, e
   todos os ósos sen xiro en repouso. Trepar, planear, caer, a cola, aterrar, saudar... non teñen clip: esas poses fanse
   por código por riba do clip de repouso, e todo cambio de movemento pasa por xamFunde para que non haxa saltos.
   O pelo, as trenzas e a saia móvense sós (xamSolto) e os ollos pestanexan (xamPisca).
   ========================================================== */
const XAM = { F: null, loading: false, ok: false, fallo: false, amodo: false, baixado: 0, auga: null, root: null, shadow: null, tilt: 0, pitch: 0, atk: 0, wantAtk: false, ph: 0, roll: 0, baixa: 0, pose: null, festaT: 0, malT: 0, opa: 1, yawA: 0, spA: 0, onda: 0, pisca: 2 };

/* de noite a lúa ilumina a Xacia e reflicte nas súas escamas. Vai dentro do material dela: non engade luces á escena nin cambia a vila */
const XAM_LUA = { uLua: { value: 0 }, uLuaD: { value: new THREE.Vector3(-140, 220, -240).normalize() } };   // canta lúa lle dá, e de onde vén (a mesma dirección que `moon` en game.js)
const XAM_ESCAMA = [[/escama|aleta/i, 1], [/seda/i, 0.6], [/bronce|concha/i, 0.35]];                       // canto reflicte cada material do modelo; o resto (pel, pelo) só recibe luz
function xamLuar(m) {
  const e = XAM_ESCAMA.find(q => q[0].test(m.name)), k = e ? e[1] : 0;
  m.extensions = { derivatives: true };
  parcheMaterial(m, 'luar' + k, sh => {
    Object.assign(sh.uniforms, XAM_LUA);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLuaP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLuaP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uLua; uniform vec3 uLuaD; varying vec3 vLuaP;
vec3 luaAz(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (uLua > .001) {
  const float ES = ${k.toFixed(2)}; const vec3 LUA = vec3(.62, .8, 1.);
  vec3 lv = normalize(vViewPosition), ll = normalize((viewMatrix * vec4(uLuaD, 0.)).xyz), lh = normalize(lv + ll);
  float cara = clamp(dot(normal, ll) * .6 + .4, 0., 1.), canto = pow(1. - clamp(dot(normal, lv), 0., 1.), 2.5);
  vec3 lua = diffuseColor.rgb * LUA * (.4 + cara * mix(.8, 1.9, ES)) + LUA * canto * (.04 + .2 * cara) * mix(.3, 1., ES);
  if (ES > 0.) {
    lua += LUA * vec3(.3, .9, 1.) * ES * .13 * pow(max(dot(normal, lh), 0.), 14.);
    // cada escama mira un pouco para outro lado: ao moverse, van collendo a lúa unhas e outras. De lonxe esvaécese para que non escintile
    vec3 lc = vLuaP * 60.; float fino = 1. - smoothstep(.35, 1.1, length(fwidth(lc)));
    if (fino > 0.) { vec3 r = luaAz(floor(lc)) - .5, f = fract(lc) - .5; lua += LUA * ES * 2.2 * fino * smoothstep(.55, .2, length(f)) * pow(max(dot(normalize(normal + r * .9), lh), 0.), 40.); }
  }
  totalEmissiveRadiance += lua * uLua;
}`);
  });
}
function xamLuaPon(dt, voa) {   // no aire dálle de cheo; con nubes ou néboa, menos, pero sempre se distingue
  const U = XAM_LUA.uLua, ceo = 1 - 0.4 * Math.max(TEMPO.nub, TEMPO.neb), quer = G.night * ceo * (CAM.baixo ? 0.4 : voa ? 1 : 0.6);
  U.value = dt > 0 ? lerp(U.value, quer, 1 - Math.exp(-dt * 4)) : quer;
}

const XAM_FICHA = ['models/xacia.glb?v=1', 3853640];   // dirección e bytes
/* a descarga comeza co arranque; a partida non se abre ata que XAM.ok (agardaXacia en game.js) */
async function xamLoad() {
  if (XAM.loading || XAM.ok) return; XAM.loading = true; XAM.fallo = XAM.amodo = false;
  try {
    const m = XAM.F ? null : await modeloTrae(XAM_FICHA[0], { avance: n => { XAM.baixado = n; }, tropezo: () => { XAM.amodo = true; } });
    if (!XAM.F) XAM.F = xamForm(m);
    xamMonta();
  } catch (e) { console.warn('xacia 3D', e); XAM.fallo = true; }
  XAM.loading = false;
}
function xamMonta() { if (!XAM.ok && G.vilaLista && XAM.F) xamBuild(); }   // a escena ten que estar feita
function xamAvance() { return XAM.F ? 1 : Math.min(XAM.baixado / XAM_FICHA[1], 1); }
function xamForm(gl) {
  const sc = gl.scene, F = { sc, bones: {}, rest: {}, mixer: new THREE.AnimationMixer(sc), act: {}, now: null, terra: sc.getObjectByName('Terra'), auga: sc.getObjectByName('Auga'), palpebras: [] };
  sc.traverse(o => {
    if (o.isBone) { F.bones[o.name] = o; F.rest[o.name] = o.quaternion.clone(); }
    if (o.isMesh) {
      o.frustumCulled = false; if (o.morphTargetInfluences && o.morphTargetInfluences.length) F.palpebras.push(o.morphTargetInfluences);
      const m = o.material; if (!m.userData.lista) { m.userData.lista = true; m.metalness = Math.min(m.metalness, 0.4); if (m.name === 'Pelo') m.envMapIntensity = 0.4; xamLuar(m); m.needsUpdate = true; }
    }
  });
  for (const c of gl.animations) {
    // o salto vertical xa o fai o xogo: quítase o desprazamento do corpo do clip Jump
    if (c.name === 'Jump') c.tracks = c.tracks.filter(t => !/^Hips\.position$/.test(t.name));
    const a = F.mixer.clipAction(c);
    if (/^(Jump|Attack)/.test(c.name)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
    F.act[c.name] = a;
  }
  F.solto = XAM_SOLTO.map(([n, fillo, o]) => ({ b: F.bones[n], n, eixo: F.bones[fillo] ? F.bones[fillo].position.clone() : new THREE.Vector3(...fillo), ...o, p: new THREE.Vector3(), a: new THREE.Vector3(), o: new THREE.Vector3(), vai: false }));
  for (const q of F.solto) { q.l = q.eixo.length(); q.eixo.normalize(); }
  return F;
}
function xamBuild() {
  XAM.root = new THREE.Group(); XAM.root.add(XAM.F.sc);
  const sg = new THREE.CircleGeometry(0.45, 16); sg.rotateX(-Math.PI / 2);
  XAM.shadow = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32, depthWrite: false })); XAM.shadow.scale.set(1, 1, 0.7);
  XAM.root.visible = XAM.shadow.visible = false;
  G.scene.add(XAM.root, XAM.shadow); XAM.ok = true;
}
function xamActive() { return !!(XAM.ok && G.started && G.player.ped); }
function xamAttack() { XAM.wantAtk = true; }

function xamPlay(F, name, speed) {
  const a = F.act[name]; if (!a) return;
  a.timeScale = speed || 1;
  if (F.now === name) return;
  if (F.now) F.act[F.now].stop();
  a.reset().setEffectiveWeight(1).play(); F.now = name;      // o paso dun movemento a outro suavízao xamFunde
}
/* fusión entre movementos: cando cambia o que fai, a pose vai da que se VÍA á nova en dúas décimas */
const XAM_FUNDE = 0.2;
function xamFunde(F, chave, dt) {
  if (!F.vista) { F.vista = {}; F.desde = {}; for (const n in F.bones) { F.vista[n] = F.bones[n].quaternion.clone(); F.desde[n] = F.vista[n].clone(); } F.chave = chave; F.ft = 1; F.hp = F.bones.Hips ? F.bones.Hips.position.clone() : null; F.hd = F.hp && F.hp.clone(); }
  if (F.chave === null) { F.chave = chave; F.ft = 1; }          // acaba de cambiar de forma (terra ou auga): entra directa
  if (F.chave !== chave) { F.chave = chave; F.ft = 0; for (const n in F.bones) F.desde[n].copy(F.vista[n]); if (F.hp) F.hd.copy(F.hp); }
  F.ft += dt; const w = F.ft >= XAM_FUNDE ? 1 : sstep(0, XAM_FUNDE, F.ft);
  for (const n in F.bones) { const b = F.bones[n]; if (w < 1) { _qa.copy(b.quaternion); b.quaternion.copy(F.desde[n]).slerp(_qa, w); } F.vista[n].copy(b.quaternion); }
  if (F.hp) { const h = F.bones.Hips.position; if (w < 1) { _va.copy(h); h.copy(F.hd).lerp(_va, w); } F.hp.copy(h); }
}
const _xe = new THREE.Euler(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _va = new THREE.Vector3(), _vb = new THREE.Vector3(), _qr = new THREE.Quaternion();
// apuntar un óso (cara ao seu fillo) nunha dirección en coordenadas do personaxe: x esquerda, y arriba, z adiante
function xamAim(F, n, child, x, y, z, k) {
  const b = F.bones[n], c = F.bones[child]; if (!b || !c) return;
  b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(_qb).invert();
  XAM.root.getWorldQuaternion(_qr);
  _va.set(x, y, z).normalize().applyQuaternion(_qr).applyQuaternion(_qb);
  _vb.copy(c.position).normalize().applyQuaternion(F.rest[n]);
  _qa.setFromUnitVectors(_vb, _va).multiply(F.rest[n]);
  b.quaternion.slerp(_qa, k);
}
function xamLimbs(F, P, k) {
  // P: [brazo E, antebrazo E, brazo D, antebrazo D, coxa E, perna E, coxa D, perna D]; E = esquerda (+X)
  const S = F.bones.UpperArmL && F.bones.UpperArmL.getWorldPosition(_va).clone(), T = F.bones.UpperArmR && F.bones.UpperArmR.getWorldPosition(_vb).clone();
  XAM.root.getWorldQuaternion(_qr);
  const lIsL = !S || !T || S.sub(T).dot(_va.set(1, 0, 0).applyQuaternion(_qr)) >= 0;   // que sufixo cae á esquerda
  const a = lIsL ? 'L' : 'R', b = lIsL ? 'R' : 'L';
  [['UpperArm' + a, 'Forearm' + a], ['Forearm' + a, 'Hand' + a], ['UpperArm' + b, 'Forearm' + b], ['Forearm' + b, 'Hand' + b],
   ['Thigh' + a, 'Shin' + a], ['Shin' + a, 'Foot' + a], ['Thigh' + b, 'Shin' + b], ['Shin' + b, 'Foot' + b]]
    .forEach(([n, c], i) => { if (P[i]) xamAim(F, n, c, P[i][0], P[i][1], P[i][2], k); });
  return b;   // sufixo da man dereita
}

/* o que vai solto: cada óso ten na punta un peso con inercia, tirado pola súa postura de repouso (forza), o aire (freo) e a gravidade.
   [óso, óso seguinte ou punta, axustes]; cola: só en terra, que na auga a cola móvea o clip */
const XAM_SOLTO = [
  ['Hair01', 'Hair02', { forza: 1.5, freo: 0.34, peso: 0.6, costas: true }], ['Hair02', 'Hair03', { forza: 0.9, freo: 0.3, peso: 0.7, costas: true }], ['Hair03', [0, -0.16, -0.01], { forza: 0.6, freo: 0.26, peso: 0.7, costas: true }],
  ['Braid01L', 'Braid02L', { forza: 1.4, freo: 0.34, peso: 0.6, peito: true }], ['Braid02L', [-0.02, -0.26, 0.05], { forza: 0.8, freo: 0.28, peso: 0.9, peito: true }],
  ['Braid01R', 'Braid02R', { forza: 1.4, freo: 0.34, peso: 0.6, peito: true }], ['Braid02R', [0.02, -0.26, 0.05], { forza: 0.8, freo: 0.28, peso: 0.9, peito: true }],
  ['Tail01', 'Tail02', { forza: 2.2, freo: 0.34, peso: 0.3, cola: true }], ['Tail02', 'Tail03', { forza: 1.5, freo: 0.3, peso: 0.4, cola: true }], ['Tail03', 'Tail04', { forza: 1.1, freo: 0.27, peso: 0.4, cola: true }], ['Tail04', 'Tail05', { forza: 0.9, freo: 0.25, peso: 0.4, cola: true }], ['Tail05', [0, -0.2, -0.05], { forza: 0.8, freo: 0.22, peso: 0.4, cola: true }],
];
const _sa = new THREE.Vector3(), _sb = new THREE.Vector3(), _sc = new THREE.Vector3(), _sq = new THREE.Quaternion(), _sp = new THREE.Quaternion(), _sm = new THREE.Matrix4();
function xamSolto(F, dt, auga) {
  const B = F.bones, k = Math.min(dt * 60, 2);
  // a saia acompaña ás coxas; por detrás só ábrese cando unha perna vai atrás
  let atras = 0;
  for (const l of ['L', 'R']) { const c = B['Thigh' + l].quaternion, s = B['Skirt' + l].quaternion; if (auga) { s.identity(); continue; } const x = 2 * Math.asin(clamp(c.x, -1, 1)); atras = Math.max(atras, x); s.setFromAxisAngle(_sa.set(1, 0, 0), clamp(x * (x < 0 ? 0.92 : 0.6), -1.5, 0.7)); }
  const chest = B.Chest, peito = _sm.copy(chest.matrixWorld).invert();
  for (const q of F.solto) {
    const b = q.b; if (q.cola && auga) continue;
    _sq.setFromRotationMatrix(b.parent.matrixWorld); _sa.copy(b.position).applyMatrix4(b.parent.matrixWorld);      // orixe do óso no mundo
    _sb.copy(q.eixo); if (q.n === 'Tail01') _sb.applyQuaternion(_sp.setFromAxisAngle(_sc.set(1, 0, 0), atras * 0.75)); _sb.applyQuaternion(_sq);
    if (q.vai) { _sc.copy(_sa).sub(q.o).multiplyScalar(0.75); q.p.add(_sc); q.a.add(_sc); } q.o.copy(_sa);      // vai case coa Xacia: do avance só nota unha cuarta parte, que fai de vento
    if (!q.vai || dt <= 0 || q.p.distanceToSquared(_sa) > 4) { q.p.copy(_sa).addScaledVector(_sb, q.l); q.a.copy(q.p); q.vai = true; }
    _sc.copy(q.p).sub(q.a).multiplyScalar(Math.pow(1 - q.freo * (auga ? 1.5 : 1), k)); q.a.copy(q.p);
    q.p.add(_sc).addScaledVector(_sb, q.forza * q.l * 0.16 * k); q.p.y -= q.peso * q.l * 0.05 * k * (auga ? 0.15 : 1);
    q.p.sub(_sa).normalize().multiplyScalar(q.l).add(_sa);
    if (q.costas || q.peito) {      // nin o pelo entra nas costas nin as trenzas no peito
      _sc.copy(q.p).applyMatrix4(peito); const z = q.costas ? Math.min(_sc.z, _sc.y > 0.27 ? -0.075 : -0.115) : Math.max(_sc.z, _sc.y > 0.27 ? 0.03 : 0.098);
      if (z !== _sc.z) { _sc.z = z; q.p.copy(_sc.applyMatrix4(chest.matrixWorld)).sub(_sa).normalize().multiplyScalar(q.l).add(_sa); }
    }
    _sc.copy(q.p).sub(_sa).normalize().applyQuaternion(_sq.invert()); b.quaternion.setFromUnitVectors(q.eixo, _sc); b.updateWorldMatrix(false, false);
  }
  XAM.root.updateMatrixWorld(true);
}
/* pestanexo: a pálpebra vai como deformación da malla */
function xamPisca(F, dt) {
  XAM.pisca -= dt; if (XAM.pisca < -0.16) XAM.pisca = Math.random() < 0.15 ? 0.12 : 2 + Math.random() * 3.5;
  const v = XAM.malT > 0 ? 0.8 : XAM.pisca < 0 ? Math.sin(-XAM.pisca / 0.16 * Math.PI) : 0; for (const p of F.palpebras) p[0] = v;
}

/* poses feitas por código: [brazo E, antebrazo E, brazo D, antebrazo D, coxa E, perna E, coxa D, perna D]; x = esquerda, y = arriba, z = adiante */
const XAM_POSES = {
  trepa: s => [[0.55, 0.55 + s * 0.35, 0.45], [0.1, 1, 0.3], [-0.55, 0.55 - s * 0.35, 0.45], [-0.1, 1, 0.3], [0.25, -0.5 + s * 0.4, 0.75], [0, -1, -0.35], [-0.25, -0.5 - s * 0.4, 0.75], [0, -1, -0.35]],
  planea: f => [[1, 0.08 + f, 0], [1, 0.08 + f, 0], [-1, 0.08 - f, 0], [-1, 0.08 - f, 0], [0.08, -1, -0.12], [0, -1, -0.15], [-0.08, -1, -0.12], [0, -1, -0.15]],
  cae: f => [[0.85, 0.35 + f, 0.05], [0.7, 0.7 - f, 0.1], [-0.85, 0.3 - f, 0.05], [-0.7, 0.75 + f, 0.1], [0.14, -0.85, 0.5], [0, -0.9, -0.45], [-0.1, -1, -0.1 + f * 0.5], [0, -0.85, -0.55]],
  cola: f => [[0.3, -0.55, -0.75], [0.2, -0.6, -0.75], [-0.3, -0.55, -0.75], [-0.2, -0.6, -0.75], [0.05, -1, -0.15 + f], [0, -1, -0.3 + f], [-0.05, -1, -0.15 + f], [0, -1, -0.3 + f]],
  agacha: () => [[0.7, -0.6, 0.25], [0.3, -0.5, 0.8], [-0.7, -0.6, 0.25], [-0.3, -0.5, 0.8], [0.28, -0.6, 0.75], [0, -0.85, -0.55], [-0.28, -0.6, 0.75], [0, -0.85, -0.55]],
  saudo: f => [null, null, [-0.65, 0.65, 0.2], [-0.25 + f, 1, 0.15], null, null, null, null],
  festa: f => [[0.45, 1, 0.1], [0.15 - f, 1, 0.1], [-0.45, 1, 0.1], [-0.15 - f, 1, 0.1], null, null, null, null],
  ofrece: f => [[0.4, -0.85, 0.35], [-0.05, 0.1 + f * 0.08, 1], [-0.4, -0.85, 0.35], [0.05, 0.1 + f * 0.08, 1], null, null, null, null],
  ergue: f => [[0.3, 0.75, 0.55], [0.05, 1, 0.3 + f * 0.2], [-0.3, 0.75, 0.55], [-0.05, 1, 0.3 + f * 0.2], null, null, null, null],
  brazos: () => [[0.8, -0.62, -0.2], [-0.72, -0.5, 0.42], [-0.8, -0.62, -0.2], [0.72, -0.5, 0.42], null, null, null, null],
  conta: f => [[0.5, -0.75, 0.45], [0.35 + f, 0.1 + f, 0.9], [-0.5, -0.75, 0.45], [-0.35 - f, 0.1 - f, 0.9], null, null, null, null],
  abre: f => [[0.75, -0.55, 0.3], [0.7, 0.45 + f, 0.5], [-0.75, -0.55, 0.3], [-0.7, 0.45 + f, 0.5], null, null, null, null],
  peito: f => [null, null, [-0.4, -0.85, 0.35], [0.75, 0.35 + f * 0.3, 0.55], null, null, null, null],
  sinala: f => [null, null, [-0.35, -0.35, 0.85], [-0.15, 0.12 + f * 0.5, 1], null, null, null, null],
  fala: f => [null, null, [-0.35, -0.9, 0.25], [-0.25 + f, 0.15 + f, 0.9], null, null, null, null],
  mal: f => [[0.9, 0.2 + f, 0.3], [0.5, 0.8, 0.4], [-0.9, 0.3 - f, 0.3], [-0.5, 0.7, 0.4], [0.2, -0.95, 0.25], [0, -0.95, -0.3], [-0.2, -0.95, -0.1], [0, -0.95, -0.35]],
};
function xamFesta(t) { XAM.festaT = t || 1.6; }        // celebrar un achado (só se ve se está de pé e quieta)
function xamMal() { XAM.malT = 0.55; }                  // recibir un golpe
function xamOpacidade(o) {   // coa cámara enriba, a Xacia vólvese translúcida no canto de tapar a pantalla
  o = Math.round(o * 20) / 20; if (o === XAM.opa) return; XAM.opa = o;
  XAM.F.sc.traverse(m => { if (m.isMesh) for (const t of (Array.isArray(m.material) ? m.material : [m.material])) { if (t.userData.tr === undefined) { t.userData.tr = t.transparent; t.userData.op = t.opacity; } t.transparent = o < 1 || t.userData.tr; t.opacity = t.userData.op * o; t.needsUpdate = true; } });
}
function updateXaciaModel(dt) {
  if (!XAM.ok) return;
  const act = xamActive() && !(CINE.on && !CINE.xacia); XAM.root.visible = XAM.shadow.visible = act; if (!act) return;
  dt = Math.min(0.05, dt || 0);
  const p = G.player.ped, st = XA.st, T = XA.t, O = XA.off || { x: 0, y: 0, z: 0 }, sp = Math.hypot(XA.vx, XA.vz), sua = k => 1 - Math.exp(-dt * k);
  XAM.festaT = Math.max(0, XAM.festaT - dt); XAM.malT = Math.max(0, XAM.malT - dt); XAM.onda += dt;
  const salta = st === 'onda' || (st === 'air' && XA.salto && !XA.glide), merg = st === 'dive' || salta, gy = Math.max(xaFloor(p.x, p.z, p.y), vehChan(p.x, p.z, p.y)), water = merg || (st === 'ground' && xaAuga(p.x, p.z, p.y));
  const F = XAM.F;
  if (XAM.auga !== water) { XAM.auga = water; F.terra.visible = !water; F.auga.visible = water; F.chave = null; for (const q of F.solto) q.vai = false; }
  if (XAM.wantAtk) { XAM.wantAtk = false; XAM.atk = 1.05; if (F.now) F.act[F.now].stop(); F.now = null; }   // hai que parar o de antes: se non, segue mesturado co golpe e co que veña detrás
  XAM.atk = Math.max(0, XAM.atk - dt);
  const glide = st === 'air' && XA.glide, cola = XA.colaT > 0 && (st === 'air' || st === 'ground') && !water;

  // que está a facer: clip de base e pose por riba
  const xesto = escXesto(); let clip = 'Idle', vel = 1, pose = null, forza = 1;
  if (water) { clip = sp > 0.6 || Math.abs(XA.vy) > 1.5 ? 'Swim' : 'SwimIdle'; vel = clip === 'Swim' ? clamp((sp + Math.abs(XA.vy) * 0.5) / 4.5, 0.8, 2.2) : 1; if (XAM.atk) { clip = 'AttackAuga'; vel = 1; }
    const g = XAM.pose || xesto; if (clip === 'SwimIdle' && st === 'ground' && g) pose = XAM_POSES[g](Math.sin(XAM.onda * (XAM.pose ? 9 : 4)) * (XAM.pose ? 0.28 : 0.16)).slice(0, 4); }     // na auga os brazos tamén falan; a cola segue co seu nado
  else if (XAM.atk) clip = 'Attack';
  else if (XAM.malT > 0) pose = XAM_POSES.mal(Math.sin(T * 30) * 0.2);
  else if (st === 'wall') { XAM.ph += dt * (Math.abs(XA.vy) * 1.6 + sp * 2); pose = XAM_POSES.trepa(Math.sin(XAM.ph)); }
  else if (glide) pose = XAM_POSES.planea(Math.sin(T * 5) * 0.12);
  else if (cola) { pose = XAM_POSES.cola(Math.sin(XA.colaT * 14) * 0.18); }
  else if (st === 'air') { if (XA.vy > 1.5 && XA.airT < 0.6) clip = 'Jump', vel = 1.2; else pose = XAM_POSES.cae(Math.sin(T * 9) * 0.1); }
  else if (sp > 0.35) { clip = sp < 3.2 ? 'Walk' : 'Run'; vel = sp < 3.2 ? clamp(sp / 1.6, 0.6, 1.9) : clamp(sp / 5, 0.8, 2); }
  else if (XAM.pose) pose = XAM_POSES[XAM.pose](Math.sin(XAM.onda * 9) * 0.28);
  else if (XAM.festaT > 0) pose = XAM_POSES.festa(Math.sin(XAM.onda * 12) * 0.2);
  else if (xesto) pose = XAM_POSES[xesto](Math.sin(XAM.onda * 4) * 0.16);
  const chave = pose ? (st === 'ground' ? (water ? 'a' : 'p') + (XAM.pose || (XAM.malT > 0 ? 'mal' : cola ? 'cola' : XAM.festaT > 0 ? 'festa' : xesto)) : XAM.malT > 0 ? 'mal' : st + (glide ? 'g' : cola ? 'c' : '')) : clip;

  // inclinación do corpo: planear, balancearse, mergullarse; ao correr, tómbase nas curvas e bótase adiante ao arrincar
  const k1 = Math.max(dt, 1e-3), xiro = dt ? clamp(angDiff(XAM.yawA, p.yaw) / k1, -6, 6) : 0, ac = dt ? clamp((sp - XAM.spA) / k1, -40, 40) : 0; XAM.yawA = p.yaw; XAM.spA = sp;
  const wantPitch = XA.pic ? clamp(-Math.atan2(XA.vy, sp), -1.2, 1.2) : merg ? clamp(-XA.vy * 0.13, -0.9, 0.9) * (0.4 + Math.min(1, sp / 6) * 0.6) : water ? 0 : glide ? 1.15 : cola && st === 'air' ? 0.95 : st === 'ground' ? clamp(ac * 0.008 + sp * 0.008, -0.2, 0.26) : 0;
  const wantRoll = st === 'ground' || glide || merg ? clamp(-xiro * Math.min(sp, 12) * (glide ? 0.03 : 0.011), -0.5, 0.5) : 0;
  XAM.pitch = lerp(XAM.pitch, wantPitch, sua(XA.pic ? 14 : 9)); XAM.roll = lerp(XAM.roll, wantRoll, sua(7));
  _qa.setFromAxisAngle(_va.set(0, 1, 0), p.yaw); _qb.setFromAxisAngle(_va.set(1, 0, 0), XAM.pitch); XAM.root.quaternion.copy(_qa).multiply(_qb).multiply(_qb.setFromAxisAngle(_va.set(0, 0, 1), XAM.roll));
  if (CINE.on && CINE.xacia && CINE.xacia.xiro) XAM.root.quaternion.multiply(_qb.setFromEuler(_xe.set(...CINE.xacia.xiro)));
  // aterrar: flexiona as pernas; canto máis forte a caída, máis baixa
  const flexa = st === 'ground' && !water && XA.landT > 0 ? Math.min(1, XA.landT * 3.2) : 0; XAM.baixa = lerp(XAM.baixa, flexa, sua(flexa > XAM.baixa ? 30 : 10));
  const hip = 0.92; _va.set(0, hip, 0).applyQuaternion(XAM.root.quaternion);
  XAM.root.position.set(p.x + O.x - _va.x, p.y + O.y + hip - _va.y - XAM.baixa * 0.3 + (XAM.festaT > 0 && chave === 'pfesta' ? Math.abs(Math.sin(XAM.onda * 9)) * 0.12 : 0), p.z + O.z - _va.z);
  if (water) XAM.root.position.y -= merg ? 0.5 : (clip === 'Swim' ? 0.78 : 0.92) + Math.sin(T * 1.8) * 0.04;     // medio corpo baixo a superficie

  // o mesturador só escribe os ósos que cambian: antes devólveselle a pose limpa do clip, sen o que se lle engadiu no fotograma anterior
  if (F.limpa) for (const n in F.bones) F.bones[n].quaternion.copy(F.limpa[n]); else { F.limpa = {}; for (const n in F.bones) F.limpa[n] = F.bones[n].quaternion.clone(); }
  if (F.limpaH) F.bones.Hips.position.copy(F.limpaH);
  xamPlay(F, clip, vel); F.mixer.update(dt);
  for (const n in F.bones) F.limpa[n].copy(F.bones[n].quaternion); if (F.bones.Hips) (F.limpaH || (F.limpaH = new THREE.Vector3())).copy(F.bones.Hips.position);
  XAM.root.updateMatrixWorld(true);
  if (pose) xamLimbs(F, pose, forza);
  if (XAM.baixa > 0.02) xamLimbs(F, XAM_POSES.agacha(), Math.min(1, XAM.baixa));
  xamFunde(F, chave, dt); XAM.root.updateMatrixWorld(true); xamSolto(F, dt, water); xamPisca(F, dt);
  xamOpacidade(clamp((CAM.preto - 0.7) / 0.9, 0, 1)); XAM.root.visible = XAM.opa > 0.05;
  xamLuaPon(dt, st === 'air' || st === 'onda');
  XAM.shadow.visible = !water || salta;
  XAM.shadow.position.set(p.x + O.x, gy + 0.03, p.z + O.z);
  const hgt = Math.max(0, p.y - gy); XAM.shadow.material.opacity = 0.32 * Math.max(0.15, 1 - hgt / 12); XAM.shadow.scale.set(1 + hgt * 0.03, 1, 0.7 + hgt * 0.02);
}
