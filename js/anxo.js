'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Anxo O dos Contos
   Contacontos da bibliobicicleta, PERSONAXE DE FICCIÓN. Sae tres veces: abre a historia, dá voltas
   polo Parque dos Condes e péchaa na noite dos farois (cinematicas.js e epilogo.js). Non dá misións,
   obxectos nin recompensas, nin leva marca no mapa.
   models/anxo.glb é o modelo do autor (clips Anxo_Idle, Anxo_Pedalar, Anxo_Saudar, Anxo_Contar_Conto).
   Aquí arránxase ao cargalo: cores, normais, raios das rodas, pedais, asento e remolque no seu sitio, e o
   andel de libros. Del quedan as articulacións e os clips; o corpo e o traxe cósense en anxocorpo.js. O ficheiro non se toca.
   Eixos do modelo: X adiante, Y esquerda, Z arriba. Todo o de aquí dentro vai neses eixos; ANX_BASE pásao aos do xogo.
   ========================================================== */
const ANXO = { ok: false, loading: false, volta: 0, g: null, falou: false, modo: 'monta', xesto: 'idle', v: 0, dist: 0, fala: 0, mira: 0, miraY: 0, volante: 0, cine: false, pisco: 2, peso: {}, sitios: null };
const ANXO_NOME = 'Anxo O dos Contos', ANX_K = 0.8;             // o modelo mide 2,33 co sombreiro: queda en 1,86 m
const ANX_BASE = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)).scale(new THREE.Vector3(ANX_K, ANX_K, ANX_K));
const ANX_EIXO = 0.35, ANX_SELA = [0.62, 0, 0.0], ANX_REM = -0.3;   // eixe traseiro · onde vai sentado · canto se recúa o remolque
const ANX_LINK = 1.1 * ANX_K;                                        // do enganche ao eixe do remolque


/* ---------- xeometría ---------- */
const anxLin = c => new THREE.Color(c);
/* normais suaves nas formas redondas e aresta viva nas caixas */
function anxNormais(g, corte = 0.72) {
  g = g.index ? g.toNonIndexed() : g; const P = g.attributes.position, n = P.count, F = [], V = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), out = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1).sub(a); c.fromBufferAttribute(P, i + 2).sub(a); const m = b.clone().cross(c), l = m.length(); F.push([m.divideScalar(l || 1), l]); }
  const k = i => `${Math.round(P.getX(i) * 2e3)},${Math.round(P.getY(i) * 2e3)},${Math.round(P.getZ(i) * 2e3)}`;
  for (let i = 0; i < n; i++) { const q = k(i); (V.get(q) || V.set(q, []).get(q)).push(i / 3 | 0); }
  for (let i = 0; i < n; i++) { const f = F[i / 3 | 0][0]; a.set(0, 0, 0); for (const j of V.get(k(i))) if (F[j][0].dot(f) > corte) a.addScaledVector(F[j][0], F[j][1]); a.normalize(); out.set([a.x, a.y, a.z], i * 3); }
  g.setAttribute('normal', new THREE.BufferAttribute(out, 3)); return g;
}
const anxCor = (g, c) => { if (g.index) g = g.toNonIndexed(); return colorize(g, anxLin(c)); };
const anxEsf = (x, y, z, rx, ry, rz, c, seg = 18) => anxCor(xform(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)), x, y, z, 0, 0, 0, rx, ry, rz), c);
const anxCaixa = (x, y, z, sx, sy, sz, c, rz = 0, ry = 0) => anxCor(xform(new THREE.BoxGeometry(sx, sy, sz), x, y, z, ry, 0, rz), c);
function anxTubo(p, r, c, seg = 8) { const V = p.map(q => new THREE.Vector3(...q)); return anxCor(new THREE.TubeGeometry(V.length > 2 ? new THREE.CatmullRomCurve3(V) : new THREE.LineCurve3(...V), V.length > 2 ? 18 : 1, r, seg, false), c); }
const anxAro = (x, y, z, r, t, c) => anxCor(xform(new THREE.TorusGeometry(r, t, 8, 26), x, y, z, Math.PI / 2), c);   // aro virado cara adiante

/* debuxos: tapas de contos, letreiro e o libro aberto */
function anxDebuxos() {
  const c = cnv(1024, 1024), x = c.getContext('2d'), T = 256, ce = (i, j, f) => { x.save(); x.beginPath(); x.rect(i * T, j * T, T, T); x.clip(); x.translate(i * T, j * T); f(); x.restore(); };
  const bola = (a, b, r, k) => { x.fillStyle = k; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }, onda = (y, k, h = 10) => { x.fillStyle = k; x.beginPath(); x.moveTo(0, 256); for (let u = 0; u <= 256; u += 8) x.lineTo(u, y + Math.sin(u / 20) * h); x.lineTo(256, 256); x.fill(); };
  const tri = (a, b, w, h, k) => { x.fillStyle = k; x.beginPath(); x.moveTo(a - w, b); x.lineTo(a, b - h); x.lineTo(a + w, b); x.fill(); };
  const L = [
    ['#1f5f7a', () => { onda(150, '#2f8fa8'); onda(190, '#174a63'); x.fillStyle = '#ffd98a'; x.beginPath(); x.ellipse(120, 140, 46, 22, 0, 0, 7); x.fill(); tri(182, 168, 0, 0, '#fff'); x.beginPath(); x.moveTo(160, 140); x.lineTo(200, 116); x.lineTo(200, 164); x.fill(); bola(98, 134, 5, '#123'); }],            // peixe
    ['#23294a', () => { bola(170, 80, 40, '#ffe9a8'); bola(186, 70, 36, '#23294a'); for (let i = 0; i < 12; i++) bola(20 + i * 53 % 220, 30 + i * 37 % 120, 3, '#fff'); x.fillStyle = '#6d77a8'; x.fillRect(70, 120, 60, 110); for (let i = 0; i < 3; i++) x.fillRect(70 + i * 23, 104, 14, 18); bola(100, 160, 10, '#ffcf6a'); onda(225, '#2f5a3c', 6); }],   // torre e lúa
    ['#e2a53a', () => { bola(128, 130, 62, '#b8442e'); tri(84, 92, 22, 46, '#b8442e'); tri(172, 92, 22, 46, '#b8442e'); bola(104, 120, 9, '#fff'); bola(152, 120, 9, '#fff'); bola(104, 122, 4, '#111'); bola(152, 122, 4, '#111'); tri(128, 142, 12, -14, '#2a1512'); }],   // raposo
    ['#3f7f4a', () => { x.fillStyle = '#5a3a22'; x.fillRect(116, 130, 24, 100); bola(128, 100, 54, '#7fc06a'); bola(90, 124, 34, '#6ab058'); bola(168, 124, 34, '#6ab058'); for (let i = 0; i < 7; i++) bola(86 + i * 14, 90 + i * 29 % 50, 6, '#d8433a'); }],     // árbore
    ['#a83a4a', () => { bola(128, 128, 30, '#ffd23a'); for (let i = 0; i < 8; i++) bola(128 + Math.cos(i * 0.785) * 56, 128 + Math.sin(i * 0.785) * 56, 24, '#fff'); }],   // flor
    ['#5fb0b8', () => { tri(128, 150, 70, 80, '#fff'); x.fillStyle = '#8a4a2a'; x.beginPath(); x.moveTo(40, 160); x.lineTo(216, 160); x.lineTo(180, 200); x.lineTo(76, 200); x.fill(); onda(196, '#1f5f7a', 8); }],   // barca
    ['#6a4a8a', () => { x.fillStyle = '#ffd98a'; for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57; tri(128 + Math.cos(a) * 22, 128 + Math.sin(a) * 22 + 16, 22, 52, '#ffd98a'); } bola(128, 128, 34, '#ffe9b8'); }],   // estrela
    ['#2f6b8a', () => { onda(170, '#1c4660', 12); x.strokeStyle = '#8fe0c8'; x.lineWidth = 20; x.lineCap = 'round'; x.beginPath(); x.moveTo(90, 210); x.quadraticCurveTo(110, 110, 170, 130); x.stroke(); tri(186, 150, 26, 50, '#8fe0c8'); tri(196, 112, 26, -36, '#8fe0c8'); }],   // cola de xacia
  ];
  L.forEach(([f, d], i) => ce(i % 4, i >> 2, () => { x.fillStyle = f; x.fillRect(0, 0, T, T); d(); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 6; x.strokeRect(12, 12, T - 24, T - 24); x.fillStyle = 'rgba(255,248,230,.92)'; x.fillRect(40, 20, 176, 26); x.fillStyle = f; for (let k = 0; k < 5; k++) x.fillRect(54 + k * 32, 29, 22, 8); }));
  // letreiro pintado a man
  x.fillStyle = '#e9dcb8'; x.fillRect(0, 512, 1024, 200); x.strokeStyle = '#3f6b3a'; x.lineWidth = 12; x.strokeRect(14, 526, 996, 172); x.fillStyle = '#7a2a22'; x.font = '900 118px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CONTOS', 500, 616);
  for (const [u, s] of [[130, 1], [880, -1]]) { x.strokeStyle = '#3f6b3a'; x.lineWidth = 7; x.beginPath(); x.moveTo(u, 670); x.quadraticCurveTo(u + 14 * s, 610, u, 556); x.stroke(); x.fillStyle = '#5a934a'; for (let k = 0; k < 4; k++) for (const l of [-1, 1]) { x.beginPath(); x.ellipse(u + l * 26, 646 - k * 26, 24, 10, l * -0.6, 0, 7); x.fill(); } }
  // libro aberto: texto á esquerda, e á dereita o río, a ponte e o castelo
  x.fillStyle = '#f1e7cd'; x.fillRect(0, 712, 1024, 312); x.fillStyle = 'rgba(60,45,35,.6)'; for (let k = 0; k < 9; k++) x.fillRect(56, 760 + k * 25, k % 4 === 3 ? 230 : 390, 8);
  x.save(); x.beginPath(); x.rect(560, 742, 420, 256); x.clip(); const gr = x.createLinearGradient(0, 742, 0, 998); gr.addColorStop(0, '#f3c98a'); gr.addColorStop(1, '#7fb0b8'); x.fillStyle = gr; x.fillRect(560, 742, 420, 256);
  x.fillStyle = '#5f8a5a'; x.beginPath(); x.moveTo(560, 890); x.quadraticCurveTo(760, 730, 980, 890); x.fill(); x.fillStyle = '#7a5a44'; x.fillRect(742, 760, 40, 64); x.fillStyle = '#2f7f94'; x.fillRect(560, 890, 420, 110); x.fillStyle = '#9a8468'; x.fillRect(560, 862, 420, 30); for (let k = 0; k < 4; k++) { x.fillStyle = '#9a8468'; x.fillRect(570 + k * 110, 880, 70, 50); x.fillStyle = '#1f5f74'; x.beginPath(); x.arc(660 + k * 110, 930, 32, Math.PI, 0); x.fill(); } x.restore();
  const g = x.createLinearGradient(470, 0, 554, 0); g.addColorStop(0, 'rgba(60,40,20,0)'); g.addColorStop(0.5, 'rgba(60,40,20,.5)'); g.addColorStop(1, 'rgba(60,40,20,0)'); x.fillStyle = g; x.fillRect(470, 712, 84, 312);
  const t = toTex(c); t.anisotropy = 4; return t;
}
/* lámina cun anaco da folla de debuxos: u,v en píxeles */
function anxLamina(w, h, u0, v0, u1, v1) { const g = new THREE.PlaneGeometry(w, h), U = g.attributes.uv; for (let i = 0; i < 4; i++) U.setXY(i, lerp(u0, u1, U.getX(i)) / 1024, 1 - lerp(v1, v0, U.getY(i)) / 1024); return g; }
const anxTapa = (w, h, i) => anxLamina(w, h, i % 4 * 256, (i >> 2) * 256, i % 4 * 256 + 256, (i >> 2) * 256 + 256);

/* ---------- montaxe ---------- */
function anxoLoad() {
  if (ANXO.ok || ANXO.loading || performance.now() < ANXO.volta) return; ANXO.loading = true;
  // se non chega, a historia segue sen el e vólvese probar ao cabo dun anaco
  modeloTrae('models/anxo.glb?v=1').then(anxoMonta).catch(e => { console.warn('anxo 3D', e); ANXO.volta = performance.now() + 20000; }).then(() => { ANXO.loading = false; });
}
async function anxoMonta(gl) {
  const sc = gl.scene, N = {}; sc.traverse(o => { N[o.name] = o; }); sc.updateMatrixWorld(true);
  const mat = ANXO.mat = std({ vertexColors: true, roughness: 0.78 }), metal = ANXO.metal = std({ vertexColors: true, roughness: 0.38, metalness: 0.35 }), papel = ANXO.papel = std({ map: anxDebuxos(), roughness: 0.85, side: THREE.DoubleSide });
  const PEZ = new Map(), mete = (nodo, g, m = mat) => { const k = nodo.uuid + m.uuid; if (!PEZ.has(k)) PEZ.set(k, { nodo, m, l: [] }); PEZ.get(k).l.push(g); };
  const J = n => N[THREE.PropertyBinding.sanitizeNodeName(n)];
  // a xeometría dunha peza do modelo, nas coordenadas dunha articulación
  const inv = new THREE.Matrix4(), tira = (geo, mw, nodo) => { const g = geo.clone(); g.applyMatrix4(mw); g.applyMatrix4(inv.copy(nodo.matrixWorld).invert()); for (const k in g.attributes) if (k !== 'position') g.deleteAttribute(k); const s = anxNormais(g); s.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(s.attributes.position.count * 2), 2)); return s; };
  const corDe = m => { const c = m.material.color; return c.clone().setRGB(c.r ** 2.3, c.g ** 2.3, c.b ** 2.3); };
  // tres corpos soltos: el, a bicicleta e o remolque
  const A = J('Anxo_Armature'), corpo = {}; ANXO.g = new THREE.Group(); ANXO.g.name = 'anxo'; ANXO.g.visible = false;
  for (const k of ['home', 'bici', 'remol', 'libro']) { const o = corpo[k] = ANXO[k] = new THREE.Group(), b = new THREE.Group(); b.matrixAutoUpdate = false; b.matrix.copy(ANX_BASE); o.add(b); o.base = b; ANXO.g.add(o); }
  const adentro = { home: new THREE.Group(), bici: new THREE.Group(), remol: new THREE.Group() }; for (const k in adentro) corpo[k].base.add(adentro[k]);
  adentro.bici.position.set(-ANX_EIXO, 0.02, 0.01); adentro.remol.position.set(ANX_REM - ANX_EIXO, 0.02, 0.045);
  // pezas soltas do modelo
  const V = ANXO.J = {}, soltas = [];
  sc.traverse(o => { if (o.isMesh) soltas.push(o); });
  const RODA = { front: J('joint_rotate_front_wheel'), rear: J('joint_rotate_rear_wheel'), left: J('joint_rotate_trailer_wheel_left'), right: J('joint_rotate_trailer_wheel_right') }, crank = J('joint_rotate_crank'), lombo = J('joint_spine'), testa = J('joint_head');
  const marco = { bici: new THREE.Group(), dir: new THREE.Group(), remol: new THREE.Group() }; for (const k in marco) { marco[k].name = 'anx_' + k; marco[k].updateMatrixWorld(true); }
  const dela = o => { while ((o = o.parent)) if (/^joint_(hip|shoulder|head|spine)/.test(o.name)) return true; return false; };      // o corpo vello non se usa
  const fora = /^(handlebar|seat|book_|tow_bar|crank|flag_pole|trailer_wheel_(left|right)_hub)/;
  for (const o of soltas) {
    const n = o.name, c = corDe(o); if (fora.test(n) || dela(o)) continue;
    let nodo = o.parent, m = mat;
    if (/^front_wheel_(hub|spoke)/.test(n)) nodo = RODA.front; else if (/^rear_wheel_(hub|spoke)/.test(n)) nodo = RODA.rear; else if (/^trailer_wheel_left/.test(n)) nodo = RODA.left; else if (/^trailer_wheel_right/.test(n)) nodo = RODA.right;
    else if (/^frame/.test(n)) nodo = marco.bici; else if (/^trailer_/.test(n)) nodo = marco.remol; else if (/^seat_post/.test(n)) nodo = marco.bici;
    if (/frame|post|hub|spoke/.test(n)) m = metal; 
    if (/^trailer_/.test(n) && /side|front|back|base/.test(n)) c.copy(anxLin(/base/.test(n) ? '#7a5030' : '#916138'));
    mete(nodo, colorize(tira(o.geometry, o.matrixWorld, nodo), c), m);
  }
  // raios: o ficheiro tráeos todos, pero só un por roda estaba colocado
  const raios = [[29, 40, RODA.front], [43, 54, RODA.rear], [66, 77, RODA.left], [80, 91, RODA.right]], I = new THREE.Matrix4();
  await Promise.all(raios.map(async ([a, b, r]) => { for (let i = a; i <= b; i++) { const q = await gl.parser.getDependency('mesh', i).catch(() => null); if (q && q.geometry) mete(r, colorize(tira(q.geometry, I, r), anxLin('#b9c2c4')), metal); } }));
  const x = o => new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
  // ---- bicicleta: sela, guiador curvo cara atrás, cesta, manivelas e pedais
  const B = g => mete(marco.bici, g), Bm = g => mete(marco.bici, g, metal), D = g => mete(marco.dir, g), Dm = g => mete(marco.dir, g, metal);
  B(anxEsf(0.63, -0.02, 0.87, 0.15, 0.085, 0.045, '#5a3220')); B(anxEsf(0.75, -0.02, 0.87, 0.09, 0.04, 0.035, '#5a3220')); Bm(anxTubo([[0.69, -0.02, 0.76], [0.66, -0.02, 0.86]], 0.022, '#9aa4a6'));
  Bm(anxTubo([[0.35, -0.02, 0.47], [0.62, -0.02, 0.72]], 0.02, '#5c6866')); Bm(anxTubo([[0.33, -0.02, 1.0], [-0.02, -0.02, 0.93]], 0.012, '#9aa4a6')); Bm(anxTubo([[0.05, -0.02, 0.94], [0.33, -0.02, 0.5]], 0.012, '#9aa4a6'));   // gardalamas e portapaquetes
  for (const s of [-1, 1]) Bm(anxTubo([[0.8, -0.02, 0.66], [1.04, -0.02 + s * 0.06, 0.8], [1.25, -0.02 + s * 0.06, 0.47]], 0.016, '#5c6866'));
  Dm(anxTubo([[0.98, -0.02, 0.76], [1.09, -0.02, 1.12]], 0.02, '#b9c2c4')); for (const s of [-1, 1]) { Dm(anxTubo([[1.09, -0.02, 1.12], [1.12, s * 0.16, 1.17], [1.08, s * 0.31, 1.22], [0.93, s * 0.33, 1.25]], 0.015, '#b9c2c4')); D(anxTubo([[1.0, s * 0.33, 1.243], [0.89, s * 0.33, 1.255]], 0.024, '#5a3220')); }
  D(anxCor(xform(new THREE.CylinderGeometry(0.15, 0.115, 0.2, 14, 1, true), 1.3, -0.02, 1.08, 0, Math.PI / 2), '#a8793f')); D(anxCor(xform(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 14), 1.3, -0.02, 1.13, 0, Math.PI / 2), '#4a3018')); D(anxCor(xform(new THREE.TorusGeometry(0.15, 0.014, 6, 20), 1.3, -0.02, 1.18), '#8a5f2f'));
  { const F = ['#e8d24a', '#e07a9a', '#f4efe2', '#8a6ad0', '#e8762a']; for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.03 + (i % 5) * 0.026, fx = 1.3 + Math.cos(a) * r, fy = -0.02 + Math.sin(a) * r, z = 1.22 + (i * 7 % 5) * 0.022; D(anxTubo([[fx, fy, 1.13], [fx, fy, z]], 0.005, '#4f8a4a', 4)); D(anxEsf(fx, fy, z, 0.026, 0.026, 0.018, F[i % 5], 8)); if (i % 2) D(anxEsf(fx + 0.03, fy, z - 0.05, 0.03, 0.014, 0.022, '#5a934a', 7)); } }
  { const c0 = x(crank), pon = (g, m) => { g.translate(-c0.x, -0.05, -c0.z); mete(crank, g, m); }; for (const s of [-1, 1]) pon(anxTubo([[0.75, s * 0.075, 0.43], [0.75, s * 0.09, 0.43 - s * 0.14]], 0.014, '#b9c2c4'), metal); pon(anxTubo([[0.75, -0.08, 0.43], [0.75, 0.08, 0.43]], 0.022, '#b9c2c4'), metal); pon(anxCor(xform(new THREE.TorusGeometry(0.095, 0.012, 6, 26), 0.75, -0.05, 0.43, 0, Math.PI / 2), '#7d8789'), metal); }
  ANXO.pedal = [-1, 1].map(() => { const m = new THREE.Mesh(anxCaixa(0, 0, 0, 0.11, 0.09, 0.024, '#2a2826'), mat); m.castShadow = true; return m; });
  for (const z of [0.385, 0.475]) Bm(anxTubo([[0.35, -0.05, z], [0.75, -0.05, z + 0.0]], 0.005, '#4a5052', 4));
  // ---- remolque: lanza que abraza a roda, andeis, contos coas tapas á vista e o letreiro
  const T = g => mete(marco.remol, g), Tm = g => mete(marco.remol, g, metal), Tp = g => mete(marco.remol, g, papel);
  { const h = ANX_EIXO - ANX_REM; for (const s of [-1, 1]) Tm(anxTubo([[h, -0.02 + s * 0.085, 0.47], [h - 0.5, -0.02 + s * 0.085, 0.5], [-0.12, -0.02 + s * 0.04, 0.52]], 0.014, '#8d989a')); }
  Tm(anxTubo([[-0.45, -0.4, 0.25], [-0.45, 0.36, 0.25]], 0.02, '#8d989a')); for (const s of [-1, 1]) Tm(anxTubo([[-0.45, -0.02 + s * 0.2, 0.25], [-0.45, -0.02 + s * 0.2, 0.47]], 0.018, '#8d989a'));
  T(anxCaixa(-0.52, -0.02, 0.965, 0.84, 0.62, 0.03, '#7a5230')); for (const s of [-1, 1]) { T(anxCaixa(-0.52, -0.02 + s * 0.33, 0.62, 0.8, 0.09, 0.02, '#7a5230')); T(anxCaixa(-0.52, -0.02 + s * 0.375, 0.655, 0.8, 0.012, 0.05, '#c9964f')); }
  { let k = 0; for (const s of [-1, 1]) for (let i = 0; i < 4; i++, k++) { const w = 0.165, h = 0.225, bx = -0.815 + i * 0.197, by = -0.02 + s * 0.342, g = anxTapa(w, h, k % 8); g.rotateX(Math.PI / 2); if (s > 0) g.rotateZ(Math.PI); g.rotateX(s * 0.08); g.translate(bx, by + s * 0.0145, 0.748); Tp(g); const lomo = anxCaixa(0, 0, 0, w, 0.026, h, ['#1f5f7a', '#23294a', '#e2a53a', '#3f7f4a', '#a83a4a', '#5fb0b8', '#6a4a8a', '#2f6b8a'][k % 8]); lomo.rotateX(s * 0.08); lomo.translate(bx, by, 0.748); T(lomo); } }
  { const C = ['#b5362f', '#2f5f94', '#d8a13a', '#3f7f4a', '#7a4a8a', '#e8762a', '#2f8a94', '#f0e6cc', '#a83a5a']; for (const s of [-1, 1]) for (let px = -0.9, k = s > 0 ? 3 : 0; px < -0.18; k++) { const w = 0.026 + (k * 7 % 4) * 0.007, h = 0.15 + (k * 5 % 6) * 0.017, by = -0.02 + s * 0.215; T(anxCaixa(px + w / 2, by, 0.98 + h / 2, w - 0.003, 0.14, h, C[(k * 4 + (s > 0 ? 2 : 0)) % 9])); T(anxCaixa(px + w / 2, by + s * 0.071, 0.98 + h * 0.75, w - 0.002, 0.003, 0.014, '#f0dc9a')); T(anxCaixa(px + w / 2, by, 0.982 + h, w * 0.6, 0.12, 0.004, '#f3ead0')); px += w; } }
  for (const o of soltas) if (/^book_/.test(o.name)) { const g = tira(o.geometry, o.matrixWorld, marco.remol); g.scale(1, 0.72, 1); g.translate(0, 0, 0.015); T(colorize(g, corDe(o))); }
  { const g = anxLamina(0.72, 0.142, 0, 512, 1024, 712), h = g.clone(); for (const [q, r, px] of [[g, Math.PI / 2, -0.932], [h, -Math.PI / 2, -0.112]]) { q.rotateX(Math.PI / 2); q.rotateZ(-r); q.scale(1, 0.78, 0.95); q.translate(px, -0.02, 0.78); Tp(q); } }
  { const P = [[-0.9, 0.27], [-0.14, -0.31], [-0.9, -0.31], [-0.14, 0.27]]; for (const [px, py] of P) T(anxTubo([[px, py, 0.96], [px, py, 1.44]], 0.011, '#c9964f', 6)); const C = ['#b5362f', '#e2b64a', '#3f7f4a', '#2f5f94', '#f0e6cc'];
    for (const [a, b] of [[P[0], P[3]], [P[2], P[1]], [P[0], P[2]], [P[3], P[1]]]) { const q = [0, 0.25, 0.5, 0.75, 1].map(t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), 1.43 - 0.07 * Math.sin(t * Math.PI)]); T(anxTubo(q, 0.004, '#efe5cb', 4)); const n = 6; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, z = 1.427 - 0.07 * Math.sin(t * Math.PI), g = new THREE.BufferGeometry(), dx = (b[0] - a[0]) / n * 0.38, dy = (b[1] - a[1]) / n * 0.38, cx = lerp(a[0], b[0], t), cy = lerp(a[1], b[1], t); const e = 0.004; const f = [cx - dx, cy - dy, z, cx + dx, cy + dy, z, cx, cy, z - 0.085], r = [f[3], f[4], f[5], f[0], f[1], f[2], f[6], f[7], f[8]]; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...f, ...r]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(12), 2)); g.computeVertexNormals(); T(anxCor(g, C[i % 5])); } } }
  for (const [px, py] of [[-0.87, -0.02], [-0.17, -0.02]]) { T(anxCor(xform(new THREE.CylinderGeometry(0.055, 0.04, 0.08, 12), px + (px < -0.5 ? 0.02 : -0.02), py, 1.02, 0, Math.PI / 2), '#b5653a')); for (let i = 0; i < 9; i++) { const a = i * 2.4; T(anxCor(xform(new THREE.SphereGeometry(1, 7, 5), px + (px < -0.5 ? 0.02 : -0.02) + Math.cos(a) * 0.035, py + Math.sin(a) * 0.035, 1.09 + (i % 3) * 0.03, 0, Math.sin(a) * 0.6, Math.cos(a) * 0.5, 0.018, 0.012, 0.045), i % 4 ? '#5a934a' : '#7fb35f')); } }
  { const hed = (a, n) => { for (let i = 0; i < n; i++) { const t = i / n, q = a(t), r = i * 2.4; T(anxCor(xform(new THREE.SphereGeometry(1, 6, 4), q[0] + Math.sin(r) * 0.022, q[1], q[2] + Math.cos(r) * 0.02, r, 0.5, r * 0.4, 0.034, 0.01, 0.036), ['#4f8a3a', '#6fae45', '#3d7330'][i % 3])); } };
    for (const s of [-1, 1]) { hed(t => [-0.9 + t * 0.1, -0.02 + s * 0.35, 1.0 - t * 0.42], 16); hed(t => [-0.15, -0.02 + s * 0.35, 1.0 - t * 0.25], 10); hed(t => [-0.9, -0.02 + s * 0.29, 0.98 + t * 0.44], 12); } }
  // ---- o libro aberto
  { const b = ANXO.libro.base, pg = s => { const g = new THREE.PlaneGeometry(0.2, 0.27, 8, 1), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) { const u = P.getX(i) / 0.2 + 0.5, q = s > 0 ? 1 - u : u; P.setZ(i, Math.sin(q * Math.PI * 0.8) * 0.022 + 0.008); U.setXY(i, (s > 0 ? u * 0.5 : 0.5 + u * 0.5), 1 - lerp(1024, 712, U.getY(i)) / 1024); } g.translate(-s * 0.1, 0, 0); g.computeVertexNormals(); return g; };
    const p = new THREE.Mesh(mergeGeos([pg(1), pg(-1)]), papel), c = new THREE.Mesh(mergeGeos([anxCaixa(-0.104, 0, -0.004, 0.21, 0.29, 0.012, '#7a2a22'), anxCaixa(0.104, 0, -0.004, 0.21, 0.29, 0.012, '#7a2a22'), anxCaixa(-0.1, 0, 0.004, 0.19, 0.265, 0.012, '#f3ead0'), anxCaixa(0.1, 0, 0.004, 0.19, 0.265, 0.012, '#f3ead0')]), mat); const h = ANXO.pax = new THREE.Group(), t = new THREE.Mesh(anxTapa(0.19, 0.27, 7).rotateY(Math.PI).translate(0.104, 0, -0.0115), papel); h.add(p, c, t); b.add(h); ANXO.lam = p; }
  // ---- luces de noite: o faro da bici e unha guirnalda de lampadiñas nos paus do remolque
  { const L = ANXO.luces = [], luz = (pai, px, py, pz, r, h) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe2a0 })), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: world.smoke.tex, color: 0xffb850, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); b.position.set(px, py, pz); s.position.copy(b.position); s.scale.setScalar(h); pai.add(b, s); L.push([b, s]); };
    luz(marco.dir, 1.14, -0.02, 0.98, 0.045, 0.9); for (const s of [-1, 1]) for (const px of [-0.9, -0.52, -0.14]) luz(marco.remol, px, -0.02 + s * 0.31, 1.43, 0.028, 0.5); }
  // cada corpo coas súas articulacións; o mesturador atópaas polo nome
  for (const n of ['joint_hip_-1', 'joint_hip_1', 'joint_shoulder-1', 'joint_shoulder1', 'joint_head', 'joint_spine']) adentro.home.add(J(n));
  adentro.bici.add(marco.bici, RODA.rear, crank); const dir = ANXO.dir = new THREE.Group(); dir.position.set(1.04, 0, 0); const di = new THREE.Group(); di.position.x = -1.04; dir.add(di); di.add(marco.dir, RODA.front); adentro.bici.add(dir);
  adentro.remol.add(marco.remol, RODA.left, RODA.right); RODA.left.position.y = -0.385; RODA.right.position.y = 0.345; for (const p of ANXO.pedal) adentro.bici.add(p);
  crank.position.y = 0; 
  for (const { nodo, m, l } of PEZ.values()) { const q = new THREE.Mesh(mergeGeos(l.map(g => g.index ? g.toNonIndexed() : g)), m); q.castShadow = true; q.receiveShadow = true; q.name = 'anxm'; nodo.add(q); }
  for (const o of soltas) if (o.parent) o.parent.remove(o);
  ANXO.g.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  Object.assign(V, { hip: [J('joint_hip_-1'), J('joint_hip_1')], knee: [J('joint_knee_-1'), J('joint_knee_1')], ank: [J('joint_ankle_-1'), J('joint_ankle_1')], sho: [J('joint_shoulder-1'), J('joint_shoulder1')], elb: [J('joint_elbow-1'), J('joint_elbow1')], wri: [J('joint_wrist-1'), J('joint_wrist1')], head: testa, spine: lombo, crank, RODA });
  anxoViste(adentro.home);
  ANXO.adentro = adentro; ANXO.mix = new THREE.AnimationMixer(ANXO.g); ANXO.act = {};
  for (const c of gl.animations) { c.tracks = c.tracks.filter(t => !/wheel|crank/.test(t.name)); const a = ANXO.act[c.name.replace('Anxo_', '')] = ANXO.mix.clipAction(c); a.play(); a.setEffectiveWeight(0); }   // as rodas móveas a distancia percorrida
  const bl = new THREE.CircleGeometry(0.5, 18); bl.rotateX(-Math.PI / 2); ANXO.sombra = [[0.42, 1.0], [0.42, 0.6], [0.34, 0.34]].map(([w, h]) => { const m = new THREE.Mesh(bl, new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.26, depthWrite: false })); m.scale.set(w * 1.6, 1, h * 1.9); ANXO.g.add(m); return m; });
  ANXO.tag = anxoLetreiro(); ANXO.tagS = ANXO.tag.scale.clone(); ANXO.tag.visible = false; G.scene.add(ANXO.g, ANXO.tag); ANXO.ok = true; anxoColoca(...anxoRuta(0), 'monta');
}

/* pon as articulacións do modelo onde as pide o corpo novo e pégao a elas */
function anxoViste(casa) {
  const V = ANXO.J, K = ANXC_K / ANX_K, X = ANXC_XUNTA, en = i => new THREE.Vector3(X[i][2], X[i][0], X[i][1]).multiplyScalar(K), novo = (pai, i) => { const o = new THREE.Object3D(); pai.add(o); return [o, i]; };
  const L = [[casa, -1], [V.spine, OSO.torso], [V.head, OSO.testa]]; for (const s of [0, 1]) L.push([V.hip[s], OSO.coxa[s]], [V.knee[s], OSO.perna[s]], [V.ank[s], OSO.pe[s]], [V.sho[s], OSO.brazo[s]], [V.elb[s], OSO.antebrazo[s]], [V.wri[s], ANXO_OSO.man[s]]);
  V.dedo = [0, 1].map(s => { const q = novo(V.wri[s], ANXO_OSO.dedo[s]); L.push(q); return q[0]; }); V.punta = [0, 1].map(s => { const q = novo(V.dedo[s], ANXO_OSO.punta[s]); L.push(q); return q[0]; });
  const xeo = anxoCorpo(Q === 'low' ? 0.72 : 1), leve = anxoCorpo(0.42), { y, z } = xeo.userData.ollos;
  for (const [k, i] of [['palp', OSO.palpebra], ['queixo', OSO.queixo], ['cella', OSO.cella]]) { const q = novo(V.head, i); V[k] = q[0]; L.push(q); }
  // a xunta da pálpebra está no ollo; as outras dúas, na da testa
  const abs = i => i < 0 ? new THREE.Vector3() : i === OSO.palpebra ? new THREE.Vector3(z, 0, y).multiplyScalar(K) : en(i), de = new Map(L.map(([o, i]) => [o, abs(i)])), osos = [], inv = [], S = new THREE.Matrix4().makeScale(ANXC_K, ANXC_K, ANXC_K);
  for (const [o, i] of L) { const p = de.get(o), pai = de.get(o.parent); o.position.copy(p); if (pai) o.position.sub(pai); osos[Math.max(0, i)] = o; inv[Math.max(0, i)] = new THREE.Matrix4().multiplyMatrices(ANX_BASE, new THREE.Matrix4().makeTranslation(p.x, p.y, p.z)).invert().multiply(S); }
  V.rep = { spine: de.get(V.spine), head: de.get(V.head), sho: V.sho.map(o => de.get(o)) };
  const E = new THREE.Skeleton(osos, inv), M = teas(), malla = g => { const m = new THREE.SkinnedMesh(tingue(g, ANXC_CORES), g.userData.mats.map(k => M[k])); m.bind(E, new THREE.Matrix4()); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.name = 'anxcorpo'; ANXO.g.add(m); return m; };
  ANXO.corpo = malla(xeo); ANXO.leve = malla(leve); ANXO.leve.visible = false;
}

/* o nome sobre fondo escuro: pola fonte adiante, as letras soltas pérdense entre os chorros */
function anxoLetreiro() {
  const s = nameSprite(ANXO_NOME), c = cnv(512, 96), x = c.getContext('2d'), t = toTex(c, false); s.material.map.dispose();
  x.fillStyle = 'rgba(6,16,22,.78)'; x.fillRect(20, 8, 472, 80); x.fillStyle = '#e8c35a'; x.fillRect(20, 82, 472, 6); x.font = '800 60px "Big Shoulders Display", "Arial Narrow", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffe9b8'; x.fillText(ANXO_NOME, 256, 47, 448);
  t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; s.material.map = t; return s;
}

/* ---------- pose ---------- */
const _ax = new THREE.Vector3(), _ay = new THREE.Vector3(), _az = new THREE.Vector3(), _ae = new THREE.Vector3(), _aq = new THREE.Quaternion(), _ar = new THREE.Quaternion();
/* membro de dous ósos ata un punto (nas coordenadas do pai do primeiro), co cóbado ou xeonllo cara a «polo» */
function anxAlcanza(a, b, c, tx, ty, tz, px, py, pz, k = 1) {
  if (k <= 0) return; const l1 = b.position.length(), l2 = c.position.length(); _ax.set(tx, ty, tz).sub(a.position); const d = clamp(_ax.length(), Math.abs(l1 - l2) + 0.01, (l1 + l2) * 0.999); _ax.normalize();
  _ay.set(px, py, pz); _ay.addScaledVector(_ax, -_ay.dot(_ax)).normalize(); const u = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - u * u));
  _ae.copy(_ax).multiplyScalar(u).addScaledVector(_ay, h); _az.copy(_ax).multiplyScalar(d).sub(_ae);         // cóbado, e do cóbado á man
  _aq.setFromUnitVectors(_ay.copy(b.position).normalize(), _ae.normalize()); a.quaternion.slerp(_aq, k);
  _ar.copy(_aq).invert(); _az.applyQuaternion(_ar).normalize(); _aq.setFromUnitVectors(_ay.copy(c.position).normalize(), _az); b.quaternion.slerp(_aq, k);
}
/* orienta a man: `f` cara a onde van os dedos e `p` cara a onde mira a palma (adiante, esquerda, arriba) */
const _mA = new THREE.Matrix4(), _mB = new THREE.Matrix4(), _mq = new THREE.Quaternion();
function anxMan(i, f, p, k = 1) {
  if (k <= 0) return; const J = ANXO.J, s = i ? 1 : -1; _ax.set(...f).normalize(); _ay.set(...p); _ay.addScaledVector(_ax, -_ay.dot(_ax)).normalize(); _mA.makeBasis(_ax, _ay, _az.crossVectors(_ax, _ay));
  _ax.set(0, 0, -1); _ay.set(0, -s, 0); _mB.makeBasis(_ax, _ay, _az.crossVectors(_ax, _ay)).transpose(); _mq.setFromRotationMatrix(_mA.multiply(_mB)); _ar.copy(J.sho[i].quaternion).multiply(J.elb[i].quaternion).invert(); J.wri[i].quaternion.slerp(_ar.multiply(_mq), k);
}
const anxPeso = (k, quere, dt, v = 5) => ANXO.peso[k] = dt ? lerp(ANXO.peso[k] || 0, quere, 1 - Math.exp(-dt * v)) : quere;
function anxoPose(dt) {
  const J = ANXO.J, T = G.t, monta = ANXO.modo === 'monta', X = ANXO.xesto, A = ANXO.act, w = (k, q) => anxPeso(k, q, dt), ha = ANXO.adentro.home;
  const wS = w('saudo', X === 'saudo' ? 1 : 0), wC = w('conta', X === 'conta' ? 1 : 0), wL = w('le', X === 'le' || X === 'ensina' ? 1 : 0), wE = w('ensina', X === 'ensina' ? 1 : 0), wG = w('guia', X === 'guia' ? 1 : 0);
  A.Pedalar.setEffectiveWeight(monta ? 0.35 : 0); A.Idle.setEffectiveWeight(1 - Math.max(wS, wC) * 0.9); A.Saudar.setEffectiveWeight(wS); A.Contar_Conto.setEffectiveWeight(wC); A.Pedalar.timeScale = ANXO.v * 0.6; A.Saudar.timeScale = 0.9; ANXO.mix.update(dt);
  // rodas pola distancia; as do remolque son máis pequenas
  const R = J.RODA, g = ANXO.dist / (0.43 * ANX_K), pd = ANXO.dist * 1.25; R.front.quaternion.setFromAxisAngle(_ax.set(0, 1, 0), g); R.rear.quaternion.copy(R.front.quaternion); R.left.quaternion.setFromAxisAngle(_ax, g * 1.72); R.right.quaternion.copy(R.left.quaternion); J.crank.quaternion.setFromAxisAngle(_ax, pd); ANXO.dir.rotation.z = ANXO.volante;
  const P = [-1, 1].map(s => { const a = pd + (s > 0 ? Math.PI : 0); return [0.75 + Math.sin(a) * -0.14 * -1 * 1, s * 0.135, 0.43 + Math.cos(a) * 0.14]; }); P.forEach((q, i) => ANXO.pedal[i].position.set(...q));
  // corpo: sentado na sela ou de pé
  const abala = Math.sin(pd) * 0.02 * Math.min(1, ANXO.v); if (monta) ha.position.set(ANX_SELA[0] - ANX_EIXO, 0, ANX_SELA[2]); else ha.position.set(0, 0, 0);
  J.spine.rotation.set(abala, monta ? 0.17 : 0.012 * Math.sin(T * 1.4) + wL * 0.03, 0); 
  for (const [o, r] of [[J.head, J.rep.head], [J.sho[0], J.rep.sho[0]], [J.sho[1], J.rep.sho[1]]]) o.position.copy(r).sub(J.rep.spine).applyQuaternion(J.spine.quaternion).add(J.rep.spine);
  // pernas: aos pedais ou firmes
  J.hip.forEach((h, i) => {
    const s = i ? 1 : -1; if (monta) anxAlcanza(h, J.knee[i], J.ank[i], P[i][0] - ANX_SELA[0] - 0.06, s * 0.13, P[i][2] - ANX_SELA[2] + 0.095, 1, s * 0.22, 0.4);
    else { const m = Math.min(1, ANXO.v / 1.2), f = ANXO.dist * 3.4 + (i ? Math.PI : 0), b = Math.sin(f) * 0.16 * m; anxAlcanza(h, J.knee[i], J.ank[i], 0.01 + b, s * 0.14, 0.078 + Math.max(0, Math.cos(f)) * 0.07 * m, 1, 0, 0.1); }
    J.ank[i].quaternion.copy(J.hip[i].quaternion).multiply(J.knee[i].quaternion).invert(); if (monta) J.ank[i].quaternion.multiply(_aq.setFromAxisAngle(_ax.set(0, 1, 0), 0.12 + Math.sin(pd + i * Math.PI) * 0.15));
  });
  // brazos: guiador, libro ou libres (saudar e contar, dos clips, con máis vida nas mans)
  const cv = Math.cos(ANXO.volante), sv = Math.sin(ANXO.volante), man = s => { const dx = 0.93 - 1.04, dy = s * 0.33; return [1.04 + dx * cv - dy * sv - ANX_SELA[0], dx * sv + dy * cv, 1.255 - ANX_SELA[2]]; };
  J.sho.forEach((h, i) => {
    const s = i ? 1 : -1; if (monta) { const [x, y, z] = man(s); anxAlcanza(h, J.elb[i], J.wri[i], x - 0.02, y + s * 0.03, z + 0.09, -0.5, s * 1, -0.5, i && wS > 0.02 ? 1 - wS : 1); }
    else {
      const z = 1.2 + Math.sin(T * 1.3 + i) * 0.01; anxAlcanza(h, J.elb[i], J.wri[i], 0.13, s * 0.36, z - 0.03, -1, s * 0.6, 0, i && wS > 0.02 ? 1 - wS : 1);
      if (wC > 0.01) { const f = T * 1.9 + i * 1.9, a = Math.sin(f), b = Math.sin(f * 0.53 + 1); anxAlcanza(h, J.elb[i], J.wri[i], 0.36 + a * 0.05, s * (0.34 + b * 0.09), 1.42 + a * 0.13 + b * 0.06, -0.2, s, -0.7, wC); }
      if (wL > 0.01) { const L = anxoLibroPos(wE); anxAlcanza(h, J.elb[i], J.wri[i], L[0] + lerp(-0.085, 0.1, wE), L[1] + s * lerp(0.13, 0.15, wE), L[2] - lerp(0.125, 0.2, wE), -0.1, s, -0.9, wL); }
      if (wG > 0.01 && i) anxAlcanza(h, J.elb[i], J.wri[i], 0.2, 0.62, 1.32, -0.5, 0.6, -0.8, wG);
    }
    if (i && wS > 0.01) anxAlcanza(h, J.elb[i], J.wri[i], 0.2, 0.56 + Math.sin(T * 6.5) * 0.05, 1.9, 0, 1, -0.6, wS);     // man en alto: o clip só estira o brazo
    // mans: agarran o guiador, sosteñen o libro, abren a palma ao contar e saúdan
    J.wri[i].quaternion.identity(); let pecha = 0.5; const da = (k, f, p, c) => { anxMan(i, f, p, k); pecha = lerp(pecha, c, k); };
    if (monta) da(1, [0.25, 0, -1], [0, -s, 0], 1.45); else {
      da(wC, [0.8, s * 0.35, 0.35 + Math.sin(T * 2.1 + i) * 0.25], [-0.25, -s * 0.45, 1], 0.22); da(wL, [lerp(0.8, -0.62, wE), -s * 0.3, lerp(0.6, 0.72, wE)], [lerp(-0.6, 0.73, wE), 0, lerp(0.8, 0.68, wE)], 0.04); if (i) da(wG, [0.8, 0, -0.5], [0, 0, -1], 1.3); }
    if (i) da(wS, [0, Math.sin(T * 6.5) * 0.3, 1], [1, -0.2, 0], 0.06);
    J.dedo[i].rotation.x = -s * pecha * 0.9; J.punta[i].rotation.x = -s * pecha;
  });
  { const v = wL > 0.35 && !monta, L = anxoLibroPos(wE), h = ANXO.pax; ANXO.libro.visible = v; if (v) { h.position.set(...L); if (wE > 0.5) { _ax.set(0, 1, 0); _ay.set(-0.68, 0, 0.733); } else { _ax.set(0, -1, 0); _ay.set(0.8, 0, 0.6); } h.quaternion.setFromRotationMatrix(_anM.makeBasis(_ax, _ay, _az.crossVectors(_ax, _ay)));      // cara a el para ler, cara a quen mira para ensinar
  } }
  // cabeza, pestanexo e boca
  const mira = clamp(ANXO.mira, -1.1, 1.1); ANXO._m = dt ? lerp(ANXO._m || 0, mira, 1 - Math.exp(-dt * 5)) : mira; ANXO._my = dt ? lerp(ANXO._my || 0, ANXO.miraY, 1 - Math.exp(-dt * 5)) : ANXO.miraY; const nod = ANXO.fala ? Math.sin(T * 5.1) * 0.035 + Math.sin(T * 2.3) * 0.03 : Math.sin(T * 1.1) * 0.012;
  J.head.rotation.set(Math.sin(T * 0.9) * 0.02 + (ANXO.fala ? Math.sin(T * 1.7) * 0.05 : 0), nod + wL * (1 - wE) * 0.3 - ANXO._my, ANXO._m, 'ZYX');
  ANXO.pisco -= dt; if (ANXO.pisco < -0.14) ANXO.pisco = 2 + Math.random() * 3; const pe = ANXO.pisco < 0 || !!ANXO.durme; J.palp.rotation.y = pe ? 1 : ANXO.xesto === 'le' ? 0.25 : 0;
  const ab = ANXO.fala ? 0.35 + 0.65 * Math.abs(Math.sin(T * 11) * Math.sin(T * 6.3 + 1)) : 0; ANXO._b = dt ? lerp(ANXO._b || 0, ab, 1 - Math.exp(-dt * 22)) : ab; J.queixo.rotation.y = ANXO._b * 0.15; J.cella.position.z = ANXO.fala ? 0.004 * Math.sin(T * 2.1) : 0;
  // de lonxe, o mesmo corpo con menos puntos
  { const c = camera.position, h = ANXO.home.position, l = Math.hypot(c.x - h.x, c.z - h.z) > 24; ANXO.leve.visible = l; ANXO.corpo.visible = !l; }
}
const _anM = new THREE.Matrix4(), anxoLibroPos = e => [0.43 + e * 0.04, 0, 1.4 - e * 0.02];
// o chan que pisa: o lousado do paseo da fonte vai 7 cm por riba do terreo
const anxoChan = (x, z) => groundH(x, z) + (Math.hypot(x - LM.parkC.x, z - LM.parkC.z) < PRAZA.r ? 0.075 : 0);
/* coloca a bicicleta (eixe traseiro), o remolque detrás e el enriba ou a carón */
function anxoColoca(x, z, yaw, modo) {
  ANXO.modo = modo; const b = ANXO.bici; b.position.set(x, anxoChan(x, z), z); b.rotation.set(0, yaw, 0); ANXO.ry = yaw; anxoSegue(0, true);
}
function anxoSegue(dt, seco) {   // o remolque xira polo enganche
  const b = ANXO.bici, r = ANXO.remol, yaw = b.rotation.y; if (seco) ANXO.ry = yaw; r.position.copy(b.position); r.rotation.y = ANXO.ry; const ex = b.position.x - Math.sin(ANXO.ry) * ANX_LINK, ez = b.position.z - Math.cos(ANXO.ry) * ANX_LINK; r.rotation.set(-Math.atan2(b.position.y - anxoChan(ex, ez), ANX_LINK) , ANXO.ry, 0, 'YXZ');
  if (ANXO.modo === 'monta') { ANXO.home.position.copy(b.position); ANXO.home.rotation.copy(b.rotation); ANXO.adentro.home.position.x = ANX_SELA[0] - ANX_EIXO; }
  ANXO.libro.position.copy(ANXO.home.position); ANXO.libro.rotation.copy(ANXO.home.rotation);
  const [s0, s1, s2] = ANXO.sombra, y = b.position.y + 0.03, f = 0.36; s0.position.set(b.position.x + Math.sin(yaw) * f, y, b.position.z + Math.cos(yaw) * f); s0.rotation.y = yaw; s1.position.set(ex, y, ez); s1.rotation.y = ANXO.ry; s2.visible = ANXO.modo !== 'monta'; s2.position.set(ANXO.home.position.x, ANXO.home.position.y + 0.032, ANXO.home.position.z);
}
/* avanza montado: v en m/s, cara a yaw */
function anxoPedalea(yaw, v, dt) {
  const b = ANXO.bici, d = angDiff(b.rotation.y, yaw), xi = clamp(d, -1.6 * dt * Math.max(0.25, v), 1.6 * dt * Math.max(0.25, v)), n = b.rotation.y + xi, m = v * dt; ANXO.v = v; ANXO.dist += m; ANXO.volante = lerp(ANXO.volante, clamp(d * 1.4, -0.55, 0.55), 1 - Math.exp(-dt * 6));
  b.rotation.set(0, n, 0); b.rotation.z = -clamp(xi / Math.max(dt, 1e-3) * v * 0.03, -0.12, 0.12); b.position.x += Math.sin(n) * m; b.position.z += Math.cos(n) * m; b.position.y = anxoChan(b.position.x, b.position.z); ANXO.ry += Math.sin(angDiff(ANXO.ry, n)) * m / ANX_LINK; anxoSegue(dt);
}

/* ---------- no Parque dos Condes ---------- */
/* dá voltas polo paseo da fonte grande: é onde chega todo o mundo, sen árbores que o tapen */
const ANX_PASEO = () => Array.from({ length: 24 }, (_, i) => { const a = Math.PI / 2 - i / 24 * Math.PI * 2; return new THREE.Vector3(LM.parkC.x + Math.cos(a) * 15.8, 0, LM.parkC.z + Math.sin(a) * 15.8); });
function anxoRuta(s) {
  if (!ANXO.curva) { ANXO.curva = new THREE.CatmullRomCurve3(ANX_PASEO(), true, 'centripetal'); ANXO.longo = ANXO.curva.getLength(); }
  const u = (((s / ANXO.longo) % 1) + 1) % 1, p = ANXO.curva.getPointAt(u), t = ANXO.curva.getTangentAt(u); return [p.x, p.z, Math.atan2(t.x, t.z)];
}
/* liñas do encontro: unha vez a conversa; despois, só un dito ao pasar */
const ANX_CONVERSA = [
  [ANXO_NOME, 'Alto aí, moza mollada! Tranquila, que esta bicicleta non corre: vai cargada de contos, e os contos non levan présa.', 'riso'],
  ['A Xacia', 'E a quen llos levas?', 'sorpresa'],
  [ANXO_NOME, 'A quen os queira. A min contoumos unha avoa, a ela contoullos a súa, e á primeira... á primeira contoullos o río. Por iso, se o río enferma, os contos quedan sen voz.'],
  [ANXO_NOME, 'Hai cousas que non se poden gardar nun caixón. Hai que contalas, para que non desaparezan. E ao río pásalle igual: non abonda con querelo, hai que coidalo tamén os días que ninguén mira.'],
  ['A Xacia', 'Sabes algún conto de xacias?', 'riso'],
  [ANXO_NOME, 'Sei un que aínda non rematou. Vai, vai, que che toca a ti contalo.', 'riso'],
];
const ANX_DITOS = ['Un conto contado dúas veces xa ten dous donos.', 'Shhh... Escoita. O Cabe está a contar un dos longos.', 'Os libros tamén beben: sen río non hai papel, nin sombra onde ler.', 'Se atopas lixo na beira, recólleo. É a maneira máis curta de contar un bo final.', 'Os maiores contan, os nenos preguntan. Así é como non se perde nada.'];
Object.assign(CASTELAN, {
  [ANX_CONVERSA[0][1]]: '¡Alto ahí, moza mojada! Tranquila, que esta bicicleta no corre: va cargada de cuentos, y los cuentos no llevan prisa.',
  [ANX_CONVERSA[1][1]]: '¿Y a quién se los llevas?',
  [ANX_CONVERSA[2][1]]: 'A quien los quiera. A mí me los contó una abuela, a ella se los contó la suya, y a la primera... a la primera se los contó el río. Por eso, si el río enferma, los cuentos se quedan sin voz.',
  [ANX_CONVERSA[3][1]]: 'Hay cosas que no se pueden guardar en un cajón. Hay que contarlas, para que no desaparezcan. Y al río le pasa igual: no basta con quererlo, hay que cuidarlo también los días que nadie mira.',
  [ANX_CONVERSA[4][1]]: '¿Sabes algún cuento de xacias?',
  [ANX_CONVERSA[5][1]]: 'Sé uno que aún no ha terminado. Anda, anda, que te toca a ti contarlo.',
  [ANX_DITOS[0]]: 'Un cuento contado dos veces ya tiene dos dueños.', [ANX_DITOS[1]]: 'Shhh... Escucha. El Cabe está contando uno de los largos.', [ANX_DITOS[2]]: 'Los libros también beben: sin río no hay papel, ni sombra donde leer.',
  [ANX_DITOS[3]]: 'Si encuentras basura en la orilla, recógela. Es la manera más corta de contar un buen final.', [ANX_DITOS[4]]: 'Los mayores cuentan, los niños preguntan. Así es como no se pierde nada.',
});
/* fala el en persoa só na conversa do parque; no resto de diálogos é a voz que narra */
const anxoConversa = () => !!G.dialog && G.dialog.lines[0].text === ANX_CONVERSA[0][1];
const quenFala = nome => nome === ANXO_NOME ? (anxoConversa() && ANXO.ok && ANXO.g.visible ? ANXO.actor : null) : NPCS.find(q => q.name === nome);
ANXO.actor = { id: 'contos', name: ANXO_NOME, p: { scale: 1.12, get x() { return ANXO.pe().x; }, get y() { return ANXO.pe().y + (ANXO.modo === 'monta' ? 0.05 : 0); }, get z() { return ANXO.pe().z; }, get yaw() { return ANXO.home.rotation.y; }, set yaw(v) { } } };
const _ap = new THREE.Vector3(); ANXO.pe = () => { const h = ANXO.home, f = ANXO.modo === 'monta' ? 0.55 : 0.05; return _ap.set(h.position.x + Math.sin(h.rotation.y) * f, h.position.y, h.position.z + Math.cos(h.rotation.y) * f); };
ANXO.s = 0; ANXO.descanso = 0; ANXO.ditoT = 0; ANXO.nd = 0;
const anxoVisto = () => save.xacia && save.xacia.contos;
function anxoTimbre(b) {
  const ac = G.sfx.ac; if (!ac) return; try {
    cineSonsPaso(); const p = cPanner(b.x, b.y + 1, b.z), g = ac.createGain(), t = ac.currentTime; g.gain.value = 1; g.connect(p); p.connect(G.sfx.out);
    for (const q of [0, 0.17]) for (const [f, v, dur] of [[2093, 0.16, 0.9], [4240, 0.07, 0.5], [5610, 0.03, 0.3]]) { const o = ac.createOscillator(), e = ac.createGain(); o.frequency.value = f; e.gain.setValueAtTime(0, t + q); e.gain.linearRampToValueAtTime(v, t + q + 0.004); e.gain.exponentialRampToValueAtTime(0.0004, t + q + dur); o.connect(e); e.connect(g); o.start(t + q); o.stop(t + q + dur + 0.05); }
    setTimeout(() => { g.disconnect(); p.disconnect(); }, 1600);
  } catch (e) { }
}
function updateAnxo(dt) {
  if (!ANXO.ok) { if (G.started) anxoLoad(); return; }
  if (ANXO.cine) { ANXO.tag.visible = false; anxoPose(dt); return; }              // lévao unha cinemática
  const X = XA.mission, S = X && X.started && X.def.steps[X.s], me = G.player.ped, c = camera.position, fóra = S && S.t === 'boss' || EPI.on;
  const b = ANXO.bici.position, dc = Math.hypot(c.x - b.x, c.z - b.z); ANXO.g.visible = G.started && !fóra && !(ESC.on && ESC.on.real) && dc < (MINIMA.on ? MINIMA.anxo : 230); if (!ANXO.g.visible) { ANXO.fala = 0; ANXO.tag.visible = false; return; }
  const nt = G.night || 0; for (const [q, s] of ANXO.luces) { q.visible = s.visible = nt > 0.05; s.material.opacity = nt * 0.55; }
  const h = ANXO.pe(), d = Math.hypot(me.x - h.x, me.z - h.z), alto = Math.abs(me.y - h.y) < 3, D = G.dialog, conv = anxoConversa(), el = conv && D.i >= 0 && D.lines[D.i].who === ANXO_NOME, livre = !D && !(S && S.t === 'chase') && !G.cine && !ESC.on && !(X && !X.started) && alto;
  ANXO.fala = el && D.typing ? 1 : 0; ANXO.ditoT -= dt; ANXO.descanso -= dt;
  // pasea amodo; para a ler nun par de sitios e cando alguén se achega
  const para = conv || (d < 5.5 && alto) || ANXO.descanso > 0, quere = para ? 0 : 1.9; let v = lerp(ANXO.v, quere, 1 - Math.exp(-dt * (para ? 2.4 : 1.1))); if (v < 0.04 && !quere) v = 0;
  if (v > 0) { ANXO.s += v * dt; const [tx, tz] = anxoRuta(ANXO.s + 2.2), dx = tx - b.x, dz = tz - b.z; anxoPedalea(Math.atan2(dx, dz), v * clamp(Math.hypot(dx, dz) / 2.2, 0.6, 1.35), dt); if (v > 1.5 && Math.floor(ANXO.s / (ANXO.longo / 2)) !== ANXO.parada) { ANXO.parada = Math.floor(ANXO.s / (ANXO.longo / 2)); ANXO.descanso = 22; } }
  else { ANXO.v = 0; ANXO.modo = 'monta'; anxoSegue(dt); }
  ANXO.xesto = conv ? 'idle' : d < 8 && alto && ANXO.ditoT < 0.1 ? 'saudo' : 'idle'; const ang = angDiff(ANXO.home.rotation.y, Math.atan2(me.x - h.x, me.z - h.z)); ANXO.mira = d < 14 ? ang : Math.sin(G.t * 0.4) * 0.35; ANXO.miraY = 0;
  if (conv && el && D.typing) ANXO.xesto = D.i % 2 ? 'saudo' : 'idle';
  // tócalle ao timbre de cando en vez, se hai alguén preto: óese de que lado vén
  if ((ANXO.timbreT = (ANXO.timbreT || 0) - dt) < 0 && d > 7 && d < 70 && !D && !G.cine && !ESC.on) { ANXO.timbreT = 13 + Math.random() * 6; anxoTimbre(b); }
  ANXO.tag.material.opacity = sstep(45, 36, d); ANXO.tag.visible = d < 45 && !conv && !ESC.on && !CINE.on; { const f = Math.max(1, dc / 9); ANXO.tag.scale.copy(ANXO.tagS).multiplyScalar(f); ANXO.tag.position.set(h.x, h.y + 2.05 + 0.3 * f, h.z); }      // o nome, como o resto da xente da historia; de lonxe medra para que se poida ler
  if (d < 1.15 && alto && XA.st === 'ground') { const k = (1.15 - d) / Math.max(d, 0.05); me.x += (me.x - h.x) * k; me.z += (me.z - h.z) * k; }
  // conversa curta, unha soa vez; despois, un dito
  if (livre && d < 3.6 && XA.st === 'ground' && ANXO.ditoT < 0) {
    if (!anxoVisto() && save.xacia) { save.xacia.contos = 1; persist(); XA.vx = XA.vz = 0; me.yaw = Math.atan2(h.x - me.x, h.z - me.z); ANXO.ditoT = 50; xaSay(ANX_CONVERSA); }
    else { ANXO.ditoT = 45; toast(`${trad(ANXO_NOME)}: «${trad(ANX_DITOS[ANXO.nd++ % ANX_DITOS.length])}»`, 5); }
  }
  anxoPose(dt);
}
