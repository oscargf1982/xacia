'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · as figuras en escena
   Pon en marcha os corpos de corpos.js vestidos por traxes.js: os oito veciños sempre, e a xente da rúa
   e da noite dos farois cando está preto da cámara (FIG_PRETO). De lonxe, a multitude instanciada.
   Cada figura copia a pose de Crowd.pose; aquí engádense o pestanexo, a boca ao falar e as cellas.
   ========================================================== */
const FIG = { lista: [], xeo: {}, veciños: 130, n: 0, outra: null, outraT: 0 };
const FIG_PRETO = { high: [24, 60], med: [16, 50], low: [7, 28], min: [4, 20] };   // [cantas figuras detalladas á vez, ata cantos metros]
const FIG_LEVE = 22;
const FIG_INV = FIG_XUNTA.map(([x, y, z]) => new THREE.Matrix4().makeTranslation(-x, -y, -z));
const FIG_PARTES = [['hips', 1, 0], ['torso', 1, 1], ['head', 1, 2], ['uarm', 2, 3], ['farm', 2, 5], ['thigh', 2, 7], ['shin', 2, 9], ['shoe', 2, 11]];
const _fa = new THREE.Matrix4(), _fb = new THREE.Matrix4();
class Figura {
  /* `leve`: a mesma figura con menos puntos, para cando está a máis de FIG_LEVE metros */
  constructor(p, C, geo, cores, leve) {
    const M = teas(); this.p = p; this.C = C; this.ollos = geo.userData.ollos; this.osos = FIG_XUNTA.map(() => ({ matrixWorld: new THREE.Matrix4() }));
    const S = new THREE.Skeleton(this.osos, FIG_INV), I = new THREE.Matrix4(), fai = g => { const m = new THREE.SkinnedMesh(tingue(g, cores), g.userData.mats.map(k => M[k])); m.bind(S, I); m.frustumCulled = MINIMA.on; m.matrixAutoUpdate = false; m.receiveShadow = true; m.visible = false; m.userData.vivo = true; G.scene.add(m); return m; };
    this.malla = fai(geo); this.leve = leve ? fai(leve) : null;
    this.boca = 0; this.cella = 0; this.fase = p.idx * 1.37; this.pisca = 1 + p.idx % 5; this.ve = false;
  }
  /* copia a pose do peón e agocha as súas instancias */
  pon(sombra, d = 0) {
    const C = this.C, i = this.p.idx, O = this.osos, z = C.zero;
    for (const [k, n, o] of FIG_PARTES) for (let s = 0; s < n; s++) { C.meshes[k].getMatrixAt(i * n + s, O[o + s].matrixWorld); C.meshes[k].setMatrixAt(i * n + s, z); }
    C.meshes.hair.setMatrixAt(i, z); if (C.meshes.man) for (const s of [0, 1]) C.meshes.man.setMatrixAt(i * 2 + s, z);
    figMans(this, this.garra); figLeva(this, true); this.cara(); const l = this.leve && d > FIG_LEVE, m = l ? this.leve : this.malla; if (this.leve) (l ? this.malla : this.leve).visible = false; m.visible = true; m.castShadow = sombra; this.ve = true;
  }
  cara() {
    const p = this.p, H = this.osos[OSO.testa].matrixWorld, t = G.t + this.fase, dt = Math.min(0.05, Math.max(0, t - (this.t0 || t))); this.t0 = t;
    // pestanexo
    if ((this.pisca -= dt) < -0.16) this.pisca = 1.6 + Math.random() * 3.4; const k = this.pisca < 0 ? Math.sin(Math.min(1, -this.pisca / 0.16) * Math.PI) : 0;
    const { y, z } = this.ollos, cy = y - OSO_XUNTA[2][1], cz = z - OSO_XUNTA[2][2];
    this.oso(OSO.palpebra, H, cy, cz, k * 1.0);
    // boca: ábrese e péchase ao falar
    const D = G.dialog, fala = p.talking && (!D || D.typing), q = fala ? 0.35 + 0.65 * Math.abs(Math.sin(t * 9.5) * Math.sin(t * 5.3 + 1)) : 0; this.boca += (q - this.boca) * Math.min(1, dt * 22);
    this.oso(OSO.queixo, H, -0.03, 0, this.boca * 0.13);
    const e = p.emo === 'sorpresa' ? 0.009 : p.emo === 'pena' ? 0.004 : p.emo === 'serio' ? -0.005 : fala ? 0.003 * Math.sin(t * 2.1) : 0; this.cella += (e - this.cella) * Math.min(1, dt * 8);
    this.osos[OSO.cella].matrixWorld.multiplyMatrices(H, _fa.makeTranslation(0, this.cella, 0));
  }
  oso(o, H, y, z, a) { _fa.makeRotationX(a); _fb.makeTranslation(0, -y, -z); _fa.multiply(_fb); _fb.makeTranslation(0, y, z).multiply(_fa); this.osos[o].matrixWorld.multiplyMatrices(H, _fb); }
  agocha() { if (this.ve) { this.malla.visible = false; if (this.leve) this.leve.visible = false; figLeva(this, false); this.ve = false; } }
}
/* cores do corpo a partir das do peón; `outra` é a segunda prenda, sempre a mesma para cada persoa */
const FIG_OUTRA = ['#e8e4dc', '#f0ebe0', '#c9b48a', '#8aa2b8', '#b8564a', '#d9a441', '#5f7f6a', '#3a3f4c'], FIG_IRIS = ['#5a3a22', '#4a2f1c', '#6a4a2a', '#4a6a3a', '#3f6480', '#2f2119'];
function figCores(p, mais = {}) {
  const c = p.col, iris = mais.iris || FIG_IRIS[p.idx * 5 % FIG_IRIS.length], [r, g, b] = [1, 3, 5].map(i => parseInt(iris.substr(i, 2), 16));
  return { pel: c.skin, pelo: c.hair, roupa: c.shirt, baixo: c.pants, zapato: c.shoe, outra: FIG_OUTRA[p.idx * 3 % FIG_OUTRA.length], raia: '#f2f2f2', negro: '#0b0a0c', ...mais, iris, iris2: `rgb(${r * 0.5 | 0},${g * 0.5 | 0},${b * 0.5 | 0})` };
}
/* un dos oito: corpo propio, a todo detalle */
function facerVecino(n) {
  const T = TRAXES[n.id], p = n.p, geo = facerCorpo(T, Q === 'low' ? 0.72 : 1), leve = facerCorpo(T, 0.42); p.female = !!T.muller; p.old = !!T.idade; p.repouso = T.repouso || null;
  p.fig = new Figura(p, n.crowd || world.crowd, geo, figCores(p, T.cores), leve); p.fig.garra = T.garra ? T.garra((a, y, off) => facerTronco(T)(a, y, off)) : null; p.fig.manTam = T.muller ? 0.92 : 1.04; if (T.leva) p.fig.leva = facerLeva(T.leva); FIG.lista.push(p.fig); return p.fig;
}
/* alguén da rúa: patrón segundo a idade, o sexo e a manga */
function traxeDe(p) {
  if (p.patron) return [AD_TRAXES[p.patron], 'ad_' + p.patron];      // os do campo de terra (adestramento.js)
  const g = p.scale < 0.8 ? 'neno' : p.old ? p.female ? 'avoa' : 'avo' : p.female ? 'muller' : 'home', L = PASEANTES[g], A = g === 'neno' ? L : L.filter(q => !!q.curta === !!p.col.sleeve && !!q.deporte === !!p.corre), T = A[(p.idx * 7 + (p.idx >> 2)) % A.length];
  return [T, g + L.indexOf(T)];
}
function patronDe(p) { const [T, k] = traxeDe(p); return FIG.xeo[k] || (FIG.xeo[k] = facerCorpo(T, Q === 'low' ? 0.42 : 0.56)); }   // na carga quedan feitos todos (js/arranque.js)
function facerPaseante(p, C) { return p.fig = new Figura(p, C, patronDe(p), figCores(p)); }
/* os oito veciños: despois da pose e antes de Crowd.flush */
function updateFiguras() {
  if (typeof NPCS === 'undefined' || !NPCS.length) return;
  for (const n of NPCS) if (!n.p.fig) facerVecino(n);
  const c = camera.position, sombra = QS.shadow > 0;
  for (const n of NPCS) { const p = n.p, d = Math.hypot(p.x - c.x, p.z - c.z); if (p.visible && d < (MINIMA.on ? MINIMA.vecinos : FIG.veciños)) p.fig.pon(sombra && d < 60, d); else p.fig.agocha(); }
}
/* a xente máis próxima de cada multitude. Chámase dende Crowd.flush, coa pose recén feita */
const _fl = [], _fd = new THREE.Vector3();
function figXente(C) {
  if (typeof NPCS === 'undefined' || !NPCS.length) return;
  const c = camera.position, sombra = QS.shadow > 0, [max, lonxe] = MINIMA.on ? FIG_PRETO.min : FIG_PRETO[Q] || FIG_PRETO.med, mundo = C === world.crowd, ve = C.meshes.torso.visible; _fl.length = 0; camera.getWorldDirection(_fd);
  for (const p of C.peds) {
    if (p.npc || p === G.player.ped) continue; const x = p.x - c.x, z = p.z - c.z, d = Math.hypot(x, z, p.y + 1 - c.y);
    if (ve && p.visible && p.state !== 'hidden' && d < lonxe && (d < 4 || x * _fd.x + z * _fd.z > -2)) { p._fd = d; _fl.push(p); } else if (p.fig) p.fig.agocha();
  }
  _fl.sort((a, b) => a._fd - b._fd); const cabe = mundo ? max : Math.max(max >> 1, max - FIG.n); let novas = 0;
  _fl.forEach((p, i) => {
    if (i < cabe && !p.fig && novas < (CINE.on || !G.started ? 9 : 1)) { facerPaseante(p, C); novas++; }      // de unha en unha, que non se note
    if (i < cabe && p.fig) p.fig.pon(sombra && p._fd < 26); else if (p.fig) p.fig.agocha();
  });
  if (mundo) { FIG.n = Math.min(max, _fl.length); if (FIG.outra && G.t - FIG.outraT > 0.25) { for (const p of FIG.outra.peds) if (p.fig) p.fig.agocha(); FIG.outra = null; } } else { FIG.outra = C; FIG.outraT = G.t; }
}
