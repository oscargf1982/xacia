'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · pasos a nivel e cruce da Florida
   Onde unha vía cruza unha rúa ao mesmo nivel, as trabesas e o balasto paran no bordo, os carrís baixan ata o chan e
   o cruce énchese con placas de formigón (buildRailsOSM chama a viaCinta, viaFora e viaRua).
   O da Florida leva ademais barreiras, luces xemelgas e campá: pecha cando se achega o tren e para coches, bus e xente.
   Arredor: caseta do gardabarreira, isleta coas farolas altas, sinais, varandas e catenaria.
   Recreación propia a partir das capturas de Oscar; os letreiros son xenéricos.
   ========================================================== */
const PASO = {
  x: 593.8, z: 260.8, u: [-0.3613, 0.9324], n: [-0.9324, -0.3613],     // u: ao longo da vía, cara ao sur; n: a través, cara a Calvo Sotelo
  brazos: [[-9.9, -2.9, 1, 8.2], [9.4, 2.9, -1, 8.2]],                 // mastro [s, d], cara a onde abre o brazo (±1 en s) e o seu longo
  luces: [[-13.6, -7.2], [11.8, 5.2], [-4.6, 5.4]],                    // sinais de dúas luces redondas
  aviso: 300, baixa: 4.5,                                              // metros aos que avisa o tren; segundos que tarda o brazo
  illa: [573.5, 256.8],                                                // farolas altas entre Calvo Sotelo, Baamonde e A Florida
  caseta: [[583.6, 249.5], [590.9, 252.5], [593.2, 246.4], [585.8, 243.6]],
  pecha: false, k: 0, son: 0, pe: null, s: 0,
};
PASO.pt = (s, d) => [PASO.x + PASO.u[0] * s + PASO.n[0] * d, PASO.z + PASO.u[1] * s + PASO.n[1] * d];
PASO.loc = (x, z) => [(x - PASO.x) * PASO.u[0] + (z - PASO.z) * PASO.u[1], (x - PASO.x) * PASO.n[0] + (z - PASO.z) * PASO.n[1]];

/* ---------- a vía e as rúas ---------- */
const viaCruza = r => !r || (r.type === 'car' || r.type === 'ped') && !r.bridge;
/* metros ata o bordo da rúa máis próxima (negativo: dentro); de máis de 6 non se preocupa */
function viaRua(x, z) {
  let m = 6; const c = ROADGRID.get(x, z); if (c) for (const g of c) { if (!viaCruza(g.r)) continue; const t = clamp((x - g.ax) * g.ux + (z - g.az) * g.uz, 0, g.L); m = Math.min(m, Math.hypot(x - g.ax - g.ux * t, z - g.az - g.uz * t) - g.r.hw - g.r.sw); }
  return m;
}
/* canto baixan os carrís e as trabesas para chegar á rúa a rentes do chan */
const viaBaixa = (x, z) => 0.19 * (1 - clamp(viaRua(x, z) / 5, 0, 1));
/* os anacos dunha vía que quedan fóra das rúas, con puntos cada metro preto delas */
function viaFora(P) {
  const out = []; let cur = [];
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L)); if (i === 1 && viaRua(...a) > 0) cur.push(a);
    let antes = viaRua(...a);
    for (let k = 1; k <= n; k++) {
      const p = [lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)], d = viaRua(...p);
      if (d > 0 !== antes > 0) { const f = (k - 1 + antes / (antes - d)) / n; cur.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]); if (d <= 0) { out.push(cur); cur = []; } }
      if (d > 0 && (k === n || d < 5.99 || antes < 5.99)) cur.push(p); antes = d;
    }
  }
  if (cur.length) out.push(cur); return out.filter(l => l.length > 1);
}
/* placas do cruce co carril embutido: un só debuxo do ancho da vía */
function pasoPlacas() {
  const c = cnv(256, 256), x = c.getContext('2d'), k = 256 / 3.2, h = mulberry32(5931); x.fillStyle = '#8f8c84'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const v = 105 + h() * 70; x.fillStyle = `rgba(${v},${v},${v + 2},.5)`; x.fillRect(h() * 256, h() * 256, 1.6, 1.6); }
  const carris = [1.6 - 0.834, 1.6 + 0.834]; x.fillStyle = '#9b978d'; x.fillRect((carris[0] + 0.16) * k, 0, (1.668 - 0.32) * k, 256);
  x.fillStyle = 'rgba(40,38,34,.7)'; for (const y of [0, 128]) x.fillRect((carris[0] + 0.16) * k, y, (1.668 - 0.32) * k, 3); x.fillRect(127, 0, 2, 256);
  for (const u of carris) { const s = u < 1.6 ? 1 : -1; x.fillStyle = '#17171a'; x.fillRect((u - 0.11) * k, 0, 0.22 * k, 256); x.fillStyle = '#9a9c9f'; x.fillRect((u - 0.035 - s * 0.03) * k, 0, 0.07 * k, 256); x.fillStyle = '#d6d8da'; x.fillRect((u - 0.012 - s * 0.03) * k, 0, 0.024 * k, 256); }
  return std({ map: toTex(c), roughness: 0.75, metalness: 0.15, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 });
}
/* a cinta de balasto dunha vía: fóra das rúas queda; o que cae nelas, placas sobre a calzada ou sobre a beirarrúa */
function viaCinta(cinta, B, placas) {
  const { queda, quitado } = firmeRecorta(cinta, FIRME.rua, viaCruza); if (queda) B.ballast.add(queda); if (!quitado) return;
  const pon = (g, dy) => { if (!g) return; const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + dy); placas.add(g); }, q = firmeRecorta(quitado, FIRME.calzada, viaCruza);
  pon(q.quitado, -0.02); pon(q.queda, 0.055);          // a cinta vén a 0,12: calzada a 0,10 e beirarrúa a 0,175
}

/* ---------- edificios do cruce: centro da planta no mapa → aspecto (o resto, como sempre, en casas.js) ---------- */
const PASO_CASAS = (() => {
  const gris = { fam: 'bloque', muro: 'cal', baixoMuro: 'cal', cor: '#b4b7ba', baixoCor: '#77777a', mar: '#cfcfcb', patr: 'nunca', galeria: 0, acento: 5, banda: false, segunda: null, chaflan: 3.4, pisos: ['persiana'], corn: 0.3 },
    rosa = { fam: 'bloque', muro: 'cal', baixoMuro: 'cal', cor: '#cfae9a', baixoCor: '#a9a69f', mar: '#d6cabb', patr: 'laterais', saca: 'balconada', rail: 1, galeria: 0, acento: 4, banda: false, segunda: null, pisos: ['persiana'], corn: 0.3 },
    torre = { fam: 'bloque', muro: 'cal', baixoMuro: 'cal', cor: '#b5b3ac', baixoCor: '#86847f', mar: '#bdbbb4', patr: 'laterais', saca: 'miradoiro', galeria: 1, acento: 4, banda: false, segunda: null, pisos: ['persiana'], corn: 0.25 },
    crema = { fam: 'bloque', muro: 'cal', baixoMuro: 'pedra', cor: '#cfc4a9', baixoCor: '#b5a98f', mar: '#a79d88', patr: 'nunca', galeria: 0, acento: 5, banda: true, segunda: null, pisos: ['persiana'], corn: 0.4 },
    marron = { fam: 'sesenta', muro: 'cal', baixoMuro: 'cal', cor: '#c0a08c', baixoCor: '#a98873', mar: '#c9b09d', patr: 'nunca', saca: null, banda: false, imposta: true, pisos: ['fiestra'], corn: 0.55 };
  return [[613.7, 265.8, gris], [615.9, 284.5, rosa], [624.2, 280.4, rosa], [617.5, 284.3, rosa], [623.9, 281.8, rosa], [544.2, 259.8, torre], [564.7, 287.3, marron], [572.6, 284.4, { ...marron, pisos: ['galeria'], galeria: 0, acento: 6, corn: 0.3 }],
    [589.7, 294.6, { fam: 'encalada', muro: 'cal', baixoMuro: 'cal', cor: '#e2e1dc', baixoCor: '#b9b8b3', mar: '#bdbbb4', patr: 'nunca', saca: null, galeria: 0, acento: 4, imposta: false, pisos: ['fiestra'], chaflan: 7, corn: 0.35 }],
    [610.1, 242.9, { fam: 'encalada', muro: 'cal', baixoMuro: 'cal', cor: '#8f8a7e', baixoCor: '#8b9299', mar: '#77736a', saca: null, patr: 'nunca', pisos: ['fiestra'] }],
    ...[[541.3, 229.6], [545.4, 231.1], [553.9, 229.4], [554, 238.5], [560.6, 236.8], [566.6, 242.2], [565.9, 241.3], [566.7, 230.1], [559.9, 230.3]].map(q => [...q, crema])];
})();
for (const b of OSM.bldgs) if (b.cat) { const n = b.p.length; let x = 0, z = 0; for (const q of b.p) { x += q[0] / n; z += q[1] / n; } if (Math.hypot(x - 587, z - 258) > 60) continue; const c = PASO_CASAS.find(q => Math.hypot(q[0] - x, q[1] - z) < 0.6); if (c) b.paso = c[2]; if (Math.hypot(x - 589.2, z - 248.7) < 0.6) b.modelo = 1; if (Math.hypot(x - 564.7, z - 287.3) < 0.6) { b.roof = 1; b.rise = 2.3; } }
function pasoCasa(D, c) { const { pisos, ...o } = c; Object.assign(D, o); D.pisos = Array.from({ length: D.n }, (_, i) => pisos[Math.min(i, pisos.length - 1)]); }

/* ---------- cruce da Florida ---------- */
const PASO_COR = { gris: '#7f8486', ferro: '#5a4038', verde: '#2f4f3a', pedra: '#8c8576' };
function buildPasoFlorida(B, scene) {
  const P = PASO, ry = Math.atan2(-P.u[1], P.u[0]), V = B.vcol, vila = _rng; _rng = mulberry32(5930);
  // coloca unha peza no punto (s, d) do cruce: x local ao longo da vía, z local cara a Calvo Sotelo
  const pon = (g, s, d, cor, bat = V) => { const [x, z] = P.pt(s, d); g.rotateY(ry); g.translate(x, groundH(x, z), z); bat.add(cor ? colorize(g, cor) : g); };
  const cx = (s, d, sx, sy, sz, a, y, b, cor, rz = 0) => { const g = boxGeo(sx, sy, sz); if (rz) g.rotateZ(rz); g.translate(a, y, b); pon(g, s, d, cor); };
  const ci = (s, d, r0, r1, h, a, y, b, cor, n = 10, deitado = false) => { const g = new THREE.CylinderGeometry(r0, r1, h, n); if (deitado) g.rotateX(Math.PI / 2); g.translate(a, y, b); pon(g, s, d, cor); };

  // cuadrícula amarela aos dous lados da vía, só sobre a calzada
  { const c = cnv(128, 256), x = c.getContext('2d'); x.strokeStyle = x.fillStyle = '#d6a02c'; x.lineWidth = 9; for (const o of [-128, 0, 128]) { x.beginPath(); x.moveTo(o - 8, 264); x.lineTo(o + 136, -8); x.stroke(); } x.fillRect(0, 0, 128, 12); x.fillRect(0, 244, 128, 12);
    const m = new Batch(std({ map: toTex(c), transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }), { cast: false });
    for (const [a, b] of [[1.72, 4.7], [-4.7, -1.72]]) { const g = new THREE.PlaneGeometry(26, b - a, 13, 1); g.rotateX(-Math.PI / 2); g.translate(-0.5, 0, (a + b) / 2); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * 14); g.rotateY(ry); g.translate(P.x, 0, P.z);
      const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, surfY(p.getX(i), p.getZ(i)) + 0.088); const q = firmeRecorta(g, FIRME.calzada, viaCruza).quitado; if (q) m.add(q); } m.build(scene); }

  // barreiras
  { const c = cnv(256, 16), x = c.getContext('2d'); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#e6e3da' : '#b3262c'; x.fillRect(i * 16, 0, 16, 16); }
    const mB = std({ map: toTex(c, false), roughness: 0.45 });
    const contra = (...t) => { const g = boxGeo(...t), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, 0.09, 0.5); return g; };     // contrapeso liso
    P.pe = P.brazos.map(([s, d, m, l]) => {
      const f = Math.sign(d), [px, pz] = P.pt(s, d), y = groundH(px, pz);
      cx(s, d, 0.8, 0.14, 0.8, 0, 0.05, 0, '#8d8b85'); cx(s, d, 0.5, 1.05, 0.46, 0, 0.6, 0, PASO_COR.gris); cx(s, d, 0.42, 0.5, 0.3, -m * 0.4, 0.42, 0.1 * f, '#6d7375', m * 0.22); cx(s, d, 0.14, 1.1, 0.14, m * 0.55, 0.55, 0.34 * f, '#23241f');
      addCircCol(px, pz, 0.36, 1.2, 'poste');
      const pe = new THREE.Group(); pe.position.set(px, y + 1.05, pz); pe.rotation.order = 'YXZ'; pe.rotation.y = m > 0 ? ry : ry + Math.PI; scene.add(pe);
      const g = new THREE.Mesh(mergeGeos([boxGeo(l, 0.13, 0.06).translate(l / 2, 0, 0.29 * f * m), contra(0.9, 0.3, 0.1).translate(-0.45, 0, 0.29 * f * m)]), mB); g.castShadow = true; pe.add(g); return pe;
    }); }

  // sinais de dúas luces redondas co bordo branco e viseira
  { const mL = P.luz = [0, 1].map(() => new THREE.MeshBasicMaterial({ color: 0x3a0d0d })), lu = [[], []];
    for (const [s, d] of P.luces) { const f = Math.sign(d); ci(s, d, 0.06, 0.07, 2.9, 0, 1.45, 0, '#a9adae'); cx(s, d, 0.3, 0.1, 0.3, 0, 0.05, 0, '#8f9294'); cx(s, d, 0.9, 0.07, 0.07, 0, 2.95, 0, '#2a2b2c'); addCircCol(...P.pt(s, d), 0.14, 3, 'poste');
      [-1, 1].forEach((k, i) => { ci(s, d, 0.36, 0.36, 0.05, k * 0.43, 3.02, 0.05 * f, '#d9d9d4', 20, true); ci(s, d, 0.31, 0.31, 0.06, k * 0.43, 3.02, 0.06 * f, '#17181a', 20, true); ci(s, d, 0.17, 0.15, 0.3, k * 0.43, 3.1, 0.24 * f, '#1d1e20', 12, true); cx(s, d, 0.13, 0.1, 0.42, k * 0.43, 3.02, -0.2 * f, '#232425');
        for (const e of [f]) { const g = new THREE.CircleGeometry(0.15, 14); if (e < 0) g.rotateY(Math.PI); g.translate(k * 0.43, 3.02, 0.41 * e); g.rotateY(ry); const [x, z] = P.pt(s, d); g.translate(x, groundH(x, z), z); lu[i].push(g); } }); }
    lu.forEach((l, i) => scene.add(new THREE.Mesh(mergeGeos(l), mL[i]))); }

  // letreiros de dirección
  { const T = [['Sarria · Lugo', '#d8d4c6', '#35352f', -1], ['Chantada · Lalín', '#d8d4c6', '#35352f', -1], ['A Pobra do Brollón', '#d8d4c6', '#35352f', 1], ['Centro urbano', '#ece9df', '#2a2a28', -1], ['O Castelo', '#c9d0c4', '#2f4035', 1], ['Conxunto histórico', '#7a3b2c', '#f0e6da', -1], ['Museos', '#7a3b2c', '#f0e6da', -1], ['Río Cabe', '#7a3b2c', '#f0e6da', -1], ['Igrexas', '#7a3b2c', '#f0e6da', -1], ['Hoteis', '#c0708c', '#fbeef2', -1], ['Restaurantes', '#c0708c', '#fbeef2', -1]];
    const c = cnv(512, 768), x = c.getContext('2d'); T.forEach(([t, a, b, m], i) => { const y = i * 64; x.fillStyle = a; x.fillRect(0, y, 512, 64); x.strokeStyle = b; x.lineWidth = 3; x.strokeRect(6, y + 6, 500, 52); x.fillStyle = b; x.textBaseline = 'middle'; x.textAlign = 'center'; x.font = '700 36px "Barlow Condensed", sans-serif'; x.fillText(t, 256 - m * 26, y + 34, 400); const px = m > 0 ? 470 : 42; x.beginPath(); x.moveTo(px + m * 18, y + 32); x.lineTo(px - m * 12, y + 16); x.lineTo(px - m * 12, y + 48); x.fill(); });
    const L = new Batch(std({ map: toTex(c, false), roughness: 0.6 })), letra = (i, s, d, y, w, h, f) => { cx(s, d, w + 0.02, h + 0.02, 0.05, 0, y, 0, '#77756d'); const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let k = 0; k < 4; k++) u.setY(k, 1 - (i + 1 - u.getY(k)) * 64 / 768); if (f < 0) g.rotateY(Math.PI); g.translate(0, y, 0.032 * f); pon(g, s, d, null, L); };
    const poste = (s, d, h, cor) => { ci(s, d, 0.045, 0.045, h, 0, h / 2, 0, cor, 8); addCircCol(...P.pt(s, d), 0.08, h, 'poste'); };
    poste(-11.4, -4.2, 3.6, PASO_COR.ferro); [0, 1, 2, 3].forEach(i => letra(i, -11.4, -4.28, 3.4 - i * 0.42, 1.7, 0.36, -1)); letra(4, -11.4, -4.28, 1.62, 1.3, 0.32, -1);
    poste(-7.6, 4.4, 3.2, PASO_COR.ferro); [5, 6, 7, 8].forEach((k, i) => letra(k, -7.6, 4.32, 3.05 - i * 0.29, 1.15, 0.24, -1)); poste(-6.3, 4.9, 2.2, PASO_COR.ferro); [9, 10].forEach((k, i) => letra(k, -6.3, 4.82, 2.05 - i * 0.3, 1, 0.25, -1)); L.build(scene); }

  // buzón amarelo, armario branco e reixas; as varandas seguen a vía a cada lado
  ci(16.2, 7.4, 0.26, 0.26, 1, 0, 0.72, 0, '#d9a520', 14); ci(16.2, 7.4, 0.02, 0.28, 0.16, 0, 1.3, 0, '#d9a520', 14); ci(16.2, 7.4, 0.12, 0.16, 0.24, 0, 0.12, 0, '#4a4a48'); addCircCol(...P.pt(16.2, 7.4), 0.28, 1.3, 'poste');
  cx(13.6, 6.6, 1.1, 1.25, 0.45, 0, 0.62, 0, '#c4c6c2'); cx(13.6, 6.6, 1.16, 0.06, 0.52, 0, 1.27, 0, '#a7a9a6'); addOBB(...P.pt(13.6, 6.6), 0.55, 0.24, ry, 1.3, 'poste');
  pasoVarandas(scene, V); pasoCatenaria(B, scene, V); pasoCaseta(B, scene); pasoIlla(scene, V);
  G.namedZones.push({ n: 'Paso a nivel da Florida', p: [P.pt(-14, -5), P.pt(13, -5), P.pt(13, 5), P.pt(-14, 5)] });
  { const e = (s, d) => { const q = P.via(s, d); return [q.x, q.z]; }; (G.semArbores = G.semArbores || []).push([e(-60, -5), e(-60, 5), P.pt(-14, 7), P.pt(-3, 9), P.pt(13, 9), P.pt(22, 7), e(50, 5), e(50, -5), P.pt(20, -7), P.pt(-10, -9), P.pt(-16, -9)]); }
  _rng = vila; pasoPon(0);
}
/* punto da liña do tren a s metros do cruce, d a través */
PASO.via = (() => { const T = TRAIN_PATH, C = [0]; for (let i = 1; i < T.length; i++) C.push(C[i - 1] + Math.hypot(T[i][0] - T[i - 1][0], T[i][1] - T[i - 1][1])); const k0 = T.findIndex(q => Math.hypot(q[0] - PASO.x, q[1] - PASO.z) < 1);
  return (s, d) => { const t = C[k0] + s; let k = 1; while (k < T.length - 1 && C[k] < t) k++; const a = T[k - 1], b = T[k], L = C[k] - C[k - 1], f = (t - C[k - 1]) / L, ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; return { x: lerp(a[0], b[0], f) - uz * d, z: lerp(a[1], b[1], f) + ux * d, ry: Math.atan2(-uz, ux) }; }; })();

function pasoVarandas(scene, V) {
  const c = cnv(128, 128), x = c.getContext('2d'); x.fillStyle = '#5a4038'; x.fillRect(0, 6, 128, 8); x.fillRect(0, 108, 128, 8); for (let i = 0; i < 8; i++) x.fillRect(i * 16 + 5, 6, 6, 122); const t = toTex(c), L = new Batch(std({ map: t, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.8 }), { cast: false });
  for (const [a, b, d] of [[-52, -13.5, -3.3], [-52, -8.2, 3.9], [8.2, 46, -3.3], [15.2, 46, 3.9]]) { const n = Math.round((b - a) / 2.2), p = (b - a) / n;
    for (let i = 0; i <= n; i++) { const s = a + i * p, q = PASO.via(s, d), y = groundH(q.x, q.z); V.add(colorize(xform(boxGeo(0.06, 1.12, 0.06), q.x, y + 0.56, q.z, q.ry), PASO_COR.ferro)); if (i === n) break;
      const r = PASO.via(s + p, d), l = Math.hypot(r.x - q.x, r.z - q.z), ang = Math.atan2(-(r.z - q.z), r.x - q.x), g = new THREE.PlaneGeometry(l, 1), u = g.attributes.uv; for (let k = 0; k < 4; k++) u.setX(k, u.getX(k) * l / 1.1); L.add(xform(g, (q.x + r.x) / 2, y + 0.55, (q.z + r.z) / 2, ang)); addOBB((q.x + r.x) / 2, (q.z + r.z) / 2, l / 2, 0.05, ang, 1.1, 'valado'); } }
  L.build(scene);
}
/* mastros de celosía e fíos, da estación ata a Rúa da Estrela */
function pasoCatenaria(B, scene, V) {
  const gris = '#8b9396', P = []; for (let s = 14.5 - 47 * 16; s < 300; s += 47) {
    const q = PASO.via(s, 3.2); if (!q || inRoad(q.x, q.z, 0.4, true) || OSM.bldgs.some(b => Math.abs(b.p[0][0] - q.x) < 60 && Math.abs(b.p[0][1] - q.z) < 60 && inPoly(q.x, q.z, b.p))) continue;
    const y = Math.max(0, terrainH(q.x, q.z)), p = (sx, sy, sz, a, h, b, rx = 0, rz = 0, cor = gris) => { const g = boxGeo(sx, sy, sz); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(a, h, b); g.rotateY(q.ry); g.translate(q.x, y, q.z); V.add(colorize(g, cor)); };
    p(0.6, 0.4, 0.6, 0, 0.1, 0, 0, 0, '#a9a59a'); for (const a of [-0.17, 0.17]) for (const b of [-0.17, 0.17]) p(0.05, 7.8, 0.05, a, 3.9, b);
    for (let k = 0; k < 9; k++) { for (const b of [-0.17, 0.17]) p(0.03, 0.92, 0.03, 0, 0.7 + k * 0.83, b, 0, k % 2 ? 0.38 : -0.38); }
    p(0.06, 0.06, 3.4, 0, 6.95, -1.6, 0.08); p(0.05, 0.05, 3.2, 0, 5.75, -1.55); p(0.05, 1.2, 0.05, 0, 6.3, -3.1); addCircCol(q.x, q.z, 0.3, 7.6, 'poste');
  }
  for (const [d, h] of [[0, 5.7], [0, 6.85]]) for (let s = 14.5 - 47 * 16; s < 290; s += 6) { const a = PASO.via(s, d), b = PASO.via(s + 6, d), y = Math.max(0, terrainH(a.x, a.z)) + h; B.metalDark.add(xform(boxGeo(Math.hypot(b.x - a.x, b.z - a.z) + 0.02, 0.03, 0.03), (a.x + b.x) / 2, y, (a.z + b.z) / 2, Math.atan2(-(b.z - a.z), b.x - a.x))); }
}
/* caseta do gardabarreira: dous andares, esquinas e marcos de pedra, beiril verde */
function pasoCaseta(B, scene) {
  const [a, b, c, d] = PASO.caseta, y = terrainH(589, 248.7), K = obraCara(a, b, y), W = K.L, F = Math.hypot(c[0] - b[0], c[1] - b[1]), M = emblemaLotes(), H = 4.05, R = 6, cor = '#cdbd8e', pe = PASO_COR.pedra, v = 0.65, T4 = [3, 3];
  const cx = (sx, sy, sz, x, h, z, k, t) => K.pon(t ? M.cal : B.vcol, obraCaixa(sx, sy, sz, x, h, z, t), k), p3 = (x, h, z) => { const q = new THREE.Vector3(x, h, z).applyMatrix4(K.M); return [q.x, q.y, q.z]; };
  cx(W, H + 0.8, F, W / 2, H / 2 - 0.4, -F / 2, cor, T4); cx(W + 0.12, 0.9, F + 0.12, W / 2, 0.1, -F / 2, pe); cx(W + 0.08, 0.2, F + 0.08, W / 2, 2.85, -F / 2, pe);
  for (const x of [0.12, W - 0.12]) { const g = new THREE.ExtrudeGeometry(new THREE.Shape([[0, H], [F, H], [F / 2, R - 0.12]].map(q => new THREE.Vector2(...q))), { depth: 0.24, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(x - 0.12, 0, 0); K.pon(M.cal, g, cor); }
  for (let i = 0; i < 8; i++) for (const x of [0, W]) for (const z of [0, -F]) { const l = i % 2 ? 0.62 : 0.4, m = i % 2 ? 0.4 : 0.62, sx = x ? -1 : 1, sz = z ? 1 : -1; cx(l, 0.4, m, x + sx * (l / 2 - 0.045), 0.75 + i * 0.41, z + sz * (m / 2 - 0.045), i % 3 ? pe : '#97907f'); }
  // ocos: [cara, posición, altura do pé, ancho, alto]; caras 0 rúa, 1 atrás, 2 poñente, 3 a vía
  const oco = (cara, u, h, w, al, cr = '#4a3222') => { const f = (sx, sy, q, uu, hh, k) => cara < 2 ? cx(sx, sy, q, uu, hh, cara ? -F : 0, k) : cx(q, sy, sx, cara === 2 ? 0 : W, hh, -uu, k);
    f(w + 0.44, al + 0.4, 0.12, u, h + al / 2 + 0.05, pe); f(w + 0.2, 0.2, 0.12, u, h + al + 0.3, pe); f(w, al, 0.17, u, h + al / 2, cr); f(0.04, al, 0.2, u, h + al / 2, '#33221a'); for (const e of [0.3, 0.66]) f(w, 0.05, 0.19, u, h + al * e, '#33221a'); f(w + 0.5, 0.12, 0.26, u, h - 0.12, pe); };
  // arriba só hai xanela nos testeiros; no lado longo, a porta entre dúas xanelas pequenas
  for (const k of [2, 3]) { oco(k, F / 2, 3.1, 0.75, 1.5); oco(k, F / 2, 0.85, 0.85, 1.35); } for (const k of [0, 1]) { for (const u of [W * 0.2, W * 0.8]) oco(k, u, 0.95, 0.6, 1.2); oco(k, W * 0.5, 0, 1, 2.2, k ? PASO_COR.verde : '#3a2a20'); }
  const e = (R - H) / (F / 2), yv = H - v * e, A = p3(-v, yv, v), Bb = p3(W + v, yv, v), C = p3(W + v, R, -F / 2), D = p3(-v, R, -F / 2), E = p3(W + v, yv, -F - v), G_ = p3(-v, yv, -F - v);
  emblemaTeito(M.tella, [[A, Bb, C], [A, C, D], [E, G_, D], [E, D, C]], '7d6a58');
  for (const x of [-v, W + v]) for (const z of [v, -F - v]) emblemaBarra(B.vcol, K, [x, yv - 0.1, z], [x, R - 0.1, -F / 2], 0.09, PASO_COR.verde, 0.24); for (const z of [v, -F - v]) emblemaBarra(B.vcol, K, [-v, yv - 0.09, z], [W + v, yv - 0.09, z], 0.16, PASO_COR.verde, 0.07);
  cx(0.5, 0.8, 0.5, W * 0.3, R + 0.05, -F / 2 - 0.5, '#a08a70');
  for (const k in M) M[k].build(scene); maleCol(PASO.caseta, H + 0.6);
}
/* isleta: matas e un feixe de nove farolas altas que se abren coma un surtidor */
function pasoIlla(scene, V) {
  const [x0, z0] = PASO.illa, y = groundH(x0, z0), luz = new Batch(nightMat(std({ color: 0xf2ead6, emissive: 0xffdfa8, emissiveIntensity: 0, roughness: 0.5 }), 0, 2.2), { cast: false }), h = mulberry32(174), c = new THREE.Color();
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.4, H = [11.6, 9.4, 10.6, 7.4, 9.9, 8.2, 11, 6.8, 8.8][i], r = 1.6 + (i * 5 % 9) * 0.17, ca = Math.cos(a), sa = Math.sin(a), at = t => new THREE.Vector3(x0 + ca * (0.38 + r * Math.pow(t, 2.6)), y - 0.1 + H * t, z0 + sa * (0.38 + r * Math.pow(t, 2.6)));
    V.add(colorize(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.7, 0.85, 1].map(at)), 14, 0.075, 6, false), '#c3c8ca'));
    const q = at(0.84), ry = -a; for (const [lote, sy, dy, cor] of [[V, 0.09, 0, '#6d7376'], [luz, 0.03, -0.06, null]]) { const g = boxGeo(0.62, sy, 0.26); g.translate(0.36, dy, 0); g.rotateY(ry); g.translate(q.x, q.y, q.z); lote.add(cor ? colorize(g, cor) : g); } }
  luz.build(scene); addCircCol(x0, z0, 0.55, 7, 'farola'); for (const [a, b] of [[2, 0], [-2, 1]]) G.lamps.push({ x: x0 + a, y: y + 7.6, z: z0 + b });
  for (let x = 571; x < 576.5; x += 0.75) for (let z = 247.5; z < 263; z += 0.75) { const a = x + h() * 0.5, b = z + h() * 0.5, k = h(); if (inRoad(a, b, 0.42) || Math.hypot(a - x0, b - z0) > 6.5) continue; c.setHSL(0.2 + h() * 0.08, 0.36, 0.13 + h() * 0.08).convertSRGBToLinear(); arbore('mata', a, groundH(a, b) + 0.12, b, 0.42 + k * 0.22, k * 6, c, 0.36 + k * 0.16); }
}
function pasoPon(k) { for (const g of PASO.pe) g.rotation.z = (1 - k) * 1.42; }

/* pecha cando o tren vén cara aquí a menos de `aviso` metros e abre cando pasa a cola */
function updatePaso(dt) {
  const P = PASO, T = world.train; if (!P.pe) return;
  if (!P.s) { let bd = 1e9; for (let s = T.stopS; s < T.L && s < T.stopS + 1500; s++) { const q = T.at(s), d = Math.hypot(q.x - P.x, q.z - P.z); if (d < bd) { bd = d; P.s = s; } } }
  const falta = (P.s - T.s) * T.dir; P.pecha = (T.state === 'arriving' || T.state === 'departing') && falta < P.aviso && falta > -T.len / 2 - 8;
  const k = clamp(P.k + (P.pecha ? dt : -dt) / P.baixa, 0, 1); if (k !== P.k) { P.k = k; pasoPon(k * k * (3 - 2 * k)); }
  const on = P.pecha || k > 0.05, i = on ? Math.floor(G.t * 1.6) % 2 : -1; P.luz.forEach((m, j) => m.color.setHex(i === j ? 0xff3524 : 0x3a0d0d));
  if (P.pecha && G.started && G.sfx && (P.son -= dt) < 0) { P.son = 0.55; G.sfx.campa(P); }
}
const pasoPreto = () => { const p = G.player.ped; return !!p && Math.hypot(p.x - PASO.x, p.z - PASO.z) < 260; };
/* metros que lle quedan a un coche ata a liña, ou 99 se o paso está aberto, non vai cara a el ou xa o está cruzando */
function pasoFreo(x, z, yaw, L) {
  if (PASO.k < 0.05 && !PASO.pecha || Math.abs(x - PASO.x) > 45 || Math.abs(z - PASO.z) > 45) return 99;
  const [s, d] = PASO.loc(x, z), fx = Math.sin(yaw), fz = Math.cos(yaw), hd = fx * PASO.n[0] + fz * PASO.n[1], hs = fx * PASO.u[0] + fz * PASO.u[1]; if (d * hd >= 0 || Math.abs(hd) < 0.3) return 99;
  const liña = 5.2, morro = Math.abs(d) - L / 2 * Math.abs(hd); if (morro < 3) return 99;
  const sc = s + hs * Math.abs(d / hd); return sc > -12 && sc < 13 ? Math.max(0, (morro - liña) / Math.abs(hd)) : 99;
}
/* os peóns agardan antes da vía */
function pasoPeon(p, dt) {
  if (!PASO.pecha || Math.abs(p.x - PASO.x) > 16 || Math.abs(p.z - PASO.z) > 16) return false;
  const [s, d] = PASO.loc(p.x, p.z), hd = Math.sin(p.yaw) * PASO.n[0] + Math.cos(p.yaw) * PASO.n[1]; if (Math.abs(d) < 2.3 || Math.abs(d) > 3.6 || s < -14 || s > 15 || d * hd > -0.25 * Math.abs(d)) return false;
  p.walk = lerp(p.walk, 0, dt * 6); p.run = 0; p.speed = 0; p.look = Math.sin(G.t * 0.7 + p.idx) * 0.5; return true;
}
