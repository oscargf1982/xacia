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
  luces: [[-13.6, -7.2], [11.8, 5.2], [-5.3, 5.4]],                    // sinais de dúas luces redondas
  aviso: 300, baixa: 4.5,                                              // metros aos que avisa o tren; segundos que tarda o brazo
  illa: [573.5, 256.8],                                                // farolas altas entre Calvo Sotelo, Baamonde e A Florida
  caseta: [[-8.9, 9.7], [-8.9, 2.65], [-14.2, 2.65], [-14.2, 9.7]],     // [s, d] das esquinas; a parede de atrás vai paralela á vía e preto dela
  curva: [[582.55, 246.9], [582.95, 248.6], [583.75, 250.2], [584.75, 251.4], [585.9, 252.4], [587.3, 253.4], [588.8, 254.3], [590.4, 255], [592.2, 255.4], [594.6, 255.51]],      // bordo da beirarrúa diante da caseta
  pecha: false, k: 0, son: 0, pe: null, s: 0,
};
PASO.pt = (s, d) => [PASO.x + PASO.u[0] * s + PASO.n[0] * d, PASO.z + PASO.u[1] * s + PASO.n[1] * d];
PASO.loc = (x, z) => [(x - PASO.x) * PASO.u[0] + (z - PASO.z) * PASO.u[1], (x - PASO.x) * PASO.n[0] + (z - PASO.z) * PASO.n[1]];
PASO.caseta = PASO.caseta.map(([s, d]) => PASO.pt(s, d));
/* liña paralela á curva da beirarrúa: m metros cara á caseta (negativo: cara á calzada); m pode ser unha función do punto (0 a 1) */
function pasoCurva(m) {
  const C = PASO.curva, n = C.length - 1;
  return C.map((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(n, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = typeof m === 'function' ? m(i / n) : m; return [p[0] + (b[1] - a[1]) / L * k, p[1] - (b[0] - a[0]) / L * k]; });
}
/* a esquina de Calvo Sotelo con Benito Vicetto (firme.js): diante da caseta a beirarrúa vai en curva, sen pico. O asfalto métese un pouco nas dúas rúas para tapar a liña branca do bordo */
function pasoEsquina() {
  const C = PASO.curva, f = PASO.pt(-8.8, 2.2);
  return { asfalto: [...C, [594.2, 256.5], [580.8, 262.1], [583, 258.5], [581.4, 247]], beira: [...C, f, PASO.pt(-8.8, 9.8), [586.6, 247.9], [585, 245.6], [582.4, 245.8]], senPaso: [579.2, 255.8] };
}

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
for (const b of OSM.bldgs) if (b.cat) { const n = b.p.length; let x = 0, z = 0; for (const q of b.p) { x += q[0] / n; z += q[1] / n; } if (Math.hypot(x - 587, z - 258) > 60) continue; const c = PASO_CASAS.find(q => Math.hypot(q[0] - x, q[1] - z) < 0.6); if (c) b.paso = c[2]; if (Math.hypot(x - 589.2, z - 248.7) < 0.6 || ['581.2,221.6', '584.9,213.4', '583,236.6'].includes(b.p[0].join())) b.modelo = 1; if (Math.hypot(x - 564.7, z - 287.3) < 0.6) { b.roof = 1; b.rise = 2.3; } }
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
  pasoVarandas(scene, V); pasoCatenaria(B, scene, V); pasoCaseta(B, scene); pasoVecina(B, scene); pasoIlla(scene, V);
  G.namedZones.push({ n: 'Paso a nivel da Florida', p: [P.pt(-14, -5), P.pt(13, -5), P.pt(13, 5), P.pt(-14, 5)] });
  { const e = (s, d) => { const q = P.via(s, d); return [q.x, q.z]; }; (G.semArbores = G.semArbores || []).push([e(-60, -5), e(-60, 5), P.pt(-14, 7), P.pt(-3, 9), P.pt(13, 9), P.pt(22, 7), e(50, 5), e(50, -5), P.pt(20, -7), P.pt(-10, -9), P.pt(-16, -9)]); }
  _rng = vila; pasoPon(0);
}
/* punto da liña do tren a s metros do cruce, d a través */
PASO.via = (() => { const T = TRAIN_PATH, C = [0]; for (let i = 1; i < T.length; i++) C.push(C[i - 1] + Math.hypot(T[i][0] - T[i - 1][0], T[i][1] - T[i - 1][1])); const k0 = T.findIndex(q => Math.hypot(q[0] - PASO.x, q[1] - PASO.z) < 1);
  return (s, d) => { const t = C[k0] + s; let k = 1; while (k < T.length - 1 && C[k] < t) k++; const a = T[k - 1], b = T[k], L = C[k] - C[k - 1], f = (t - C[k - 1]) / L, ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; return { x: lerp(a[0], b[0], f) - uz * d, z: lerp(a[1], b[1], f) + ux * d, ry: Math.atan2(-uz, ux) }; }; })();

function pasoVarandas(scene, V) {
  const c = cnv(128, 128), x = c.getContext('2d'); x.fillStyle = '#5a4038'; x.fillRect(0, 6, 128, 8); x.fillRect(0, 108, 128, 8); for (let i = 0; i < 8; i++) x.fillRect(i * 16 + 5, 6, 6, 122); const t = toTex(c), L = new Batch(std({ map: t, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.8 }), { cast: false });
  for (const [a, b, d] of [[-52, -13.5, -3.3], [-52, -15, 3.9], [8.2, 46, -3.3], [15.2, 46, 3.9]]) { const n = Math.round((b - a) / 2.2), p = (b - a) / n;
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
  const [a, b, c, d] = PASO.caseta, y = terrainH(592.3, 247.8), K = obraCara(a, b, y), W = K.L, F = Math.hypot(c[0] - b[0], c[1] - b[1]), M = emblemaLotes(), H = 4.45, R = 6.2, cor = '#cdbd8e', pe = PASO_COR.pedra, v = 0.65, T4 = [3, 3];
  const cx = (sx, sy, sz, x, h, z, k, t) => K.pon(t ? M.cal : B.vcol, obraCaixa(sx, sy, sz, x, h, z, t), k), p3 = (x, h, z) => { const q = new THREE.Vector3(x, h, z).applyMatrix4(K.M); return [q.x, q.y, q.z]; };
  cx(W, H + 0.8, F, W / 2, H / 2 - 0.4, -F / 2, cor, T4); cx(W + 0.12, 0.9, F + 0.12, W / 2, 0.1, -F / 2, pe); cx(W + 0.08, 0.2, F + 0.08, W / 2, 2.85, -F / 2, pe);
  for (const x of [0.12, W - 0.12]) { const g = new THREE.ExtrudeGeometry(new THREE.Shape([[0, H], [F, H], [F / 2, R - 0.12]].map(q => new THREE.Vector2(...q))), { depth: 0.24, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(x - 0.12, 0, 0); K.pon(M.cal, g, cor); }
  for (let i = 0; i < 8; i++) for (const x of [0, W]) for (const z of [0, -F]) { const l = i % 2 ? 0.62 : 0.4, m = i % 2 ? 0.4 : 0.62, sx = x ? -1 : 1, sz = z ? 1 : -1; cx(l, 0.4, m, x + sx * (l / 2 - 0.045), 0.75 + i * 0.41, z + sz * (m / 2 - 0.045), i % 3 ? pe : '#97907f'); }
  // ocos con marco de pedra e lintel en arco rebaixado; caras 0 rúa, 1 a vía, 2 atrás, 3 poñente
  const caras = PASO.caseta.map((p, i, P) => obraCara(p, P[(i + 1) % 4], y)), arco = (Kf, u, h, w, f, z, g, k) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.quadraticCurveTo(0, f * 2, w / 2, 0); s.lineTo(-w / 2, 0); const q = new THREE.ExtrudeGeometry(s, { depth: g, bevelEnabled: false, curveSegments: 6 }); q.translate(u, h, z); Kf.pon(B.vcol, q, k); };
  const oco = (cara, t, h, w, al, cr = '#4a3222', cego = false) => {
    const Kf = caras[cara], u = Kf.L * t, f = (sx, sy, sz, a, b, k) => Kf.pon(B.vcol, obraCaixa(sx, sy, sz, a, b, 0), k);
    if (cego) { f(w + 0.3, al, 0.1, u, h + al / 2, '#a99f86'); arco(Kf, u, h + al, w + 0.3, 0.2, 0, 0.05, '#a99f86'); f(w, al - 0.04, 0.13, u, h + al / 2, cor); arco(Kf, u, h + al - 0.02, w, 0.14, 0, 0.066, cor); return; }
    f(w + 0.4, al + 0.12, 0.12, u, h + al / 2 + 0.02, pe); arco(Kf, u, h + al + 0.06, w + 0.4, 0.27, 0, 0.06, pe); f(w, al, 0.17, u, h + al / 2, cr); arco(Kf, u, h + al - 0.01, w, 0.15, 0, 0.085, cr);
    f(0.04, al, 0.2, u, h + al / 2, '#33221a'); for (const e of [0.3, 0.66]) f(w, 0.05, 0.19, u, h + al * e, '#33221a'); if (h) f(w + 0.46, 0.12, 0.26, u, h - 0.1, pe);
  };
  // arriba só hai xanela nos testeiros; no lado da rúa, xanela pequena, porta e un arco cego
  for (const k of [1, 3]) { oco(k, 0.5, 3.15, 0.75, 1.4); oco(k, 0.5, 0.9, 0.85, 1.25); } oco(0, 0.2, 1, 0.55, 1.15); oco(0, 0.5, 0, 0.85, 2.05, '#2a1f19'); oco(0, 0.76, 0, 0.8, 2.05, null, true); for (const t of [0.25, 0.75]) oco(2, t, 1, 0.6, 1.15);
  for (const [u0, u1, z] of [[0.55, 0.78, 2.3], [0.84, 1.06, 2.5]]) emblemaVaranda({ vcol: B.vcol }, K, W * u0, z, W * u1, z, 0, 1, '#55585a', 0.16);
  const e = (R - H) / (F / 2), yv = H - v * e, A = p3(-v, yv, v), Bb = p3(W + v, yv, v), C = p3(W + v, R, -F / 2), D = p3(-v, R, -F / 2), E = p3(W + v, yv, -F - v), G_ = p3(-v, yv, -F - v);
  M.vella = new Batch(std({ map: TEX.tile, normalMap: TEX.tileN, color: new THREE.Color(0.62, 1.5, 1.7), vertexColors: true, roughness: 0.95 })); emblemaTeito(M.vella, [[A, Bb, C], [A, C, D], [E, G_, D], [E, D, C]], '#b0a89c');
  for (const x of [-v, W + v]) for (const z of [v, -F - v]) emblemaBarra(B.vcol, K, [x, yv - 0.1, z], [x, R - 0.1, -F / 2], 0.09, PASO_COR.verde, 0.24); for (const z of [v, -F - v]) emblemaBarra(B.vcol, K, [-v, yv - 0.09, z], [W + v, yv - 0.09, z], 0.16, PASO_COR.verde, 0.07);
  cx(0.5, 0.8, 0.5, W * 0.3, R + 0.05, -F / 2 - 0.5, '#a08a70');
  for (const k in M) M[k].build(scene); maleCol(PASO.caseta, H + 0.6);
}
const pasoPretoCaseta = (x, z) => { const [s, d] = PASO.loc(x, z); return s > -15.3 && d < 10.8; };
/* casa sen rematar ao norte da caseta (cemento e ladrillo á vista, tellado a catro augas), alpendre de ladrillo e o muro da horta */
function pasoVecina(B, scene) {
  const h = mulberry32(2260), M = emblemaLotes(), cem = '#85827a', mar = '#c9c0ae', c = cnv(128, 128), x = c.getContext('2d'); x.fillStyle = '#b9ab98'; x.fillRect(0, 0, 128, 128);
  for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const v = 0.82 + h() * 0.3; x.fillStyle = `rgb(${168 * v | 0},${92 * v | 0},${64 * v | 0})`; x.fillRect(i * 32 + (j % 2) * 16 + 1, j * 16 + 1, 30, 14); }
  M.tixolo = new Batch(std({ map: toTex(c), vertexColors: true, roughness: 0.95 }));
  // casa: planta de poñente a levante polo sur; cada cara mira cara a fóra
  const P = [[582.1, 230.8], [593.3, 229.5], [587.3, 221.2], [584.9, 213.4], [580.5, 213.7]], y0 = Math.min(...P.map(q => terrainH(...q))), H = 6.1, F = 3.05;
  const caixa = (K, L, sx, sy, sz, a, b, z, cor, t) => K.pon(L, obraCaixa(sx, sy, sz, a, b, z, t), cor), T1 = [1, 1], T3 = [3, 3];
  const xan = (K, u, b, w, al, pat) => { if (pat) caixa(K, M.tixolo, w + 0.9, al + 0.8, 0.06, u - 0.15, b + al / 2, 0, '#ffffff', T1); caixa(K, B.vcol, w + 0.16, al + 0.16, 0.1, u, b + al / 2, 0, '#6d6a62'); caixa(K, B.vcol, w, al, 0.14, u, b + al / 2, 0, '#171b1e'); caixa(K, B.vcol, 0.05, al, 0.17, u, b + al / 2, 0, '#3b3d3e'); };
  P.forEach((a, i) => { const b = P[(i + 1) % P.length], K = obraCara(a, b, y0), L = K.L, rua = i === 4, sur = i === 0;
    caixa(K, M.cal, L, F + 1, 0.3, L / 2, F / 2 - 0.5, -0.15, cem, T3); caixa(K, rua ? M.tixolo : M.cal, L, H - F, 0.3, L / 2, (H + F) / 2, -0.15, rua ? '#ffffff' : '#918e85', rua ? T1 : T3);
    if (rua) { caixa(K, M.cal, L, 0.28, 0.95, L / 2, F, 0.2, cem, T3); for (const u of [0.2, L / 3, L * 2 / 3, L - 0.2]) caixa(K, M.cal, 0.4, H, 0.12, u, H / 2, 0.02, cem, T3); for (const t of [0.18, 0.5, 0.82]) xan(K, L * t, F + 0.35, 1.1, 1.9); for (const t of [0.17, 0.5]) { caixa(K, B.vcol, 2.3, 2.4, 0.12, L * t, 1.2, 0, '#5b4335'); } xan(K, L * 0.83, 0, 1, 2.2); }
    else if (sur) { xan(K, L * 0.52, F + 0.75, 0.75, 1.15, true); xan(K, L * 0.78, F + 0.65, 1.05, 1.35); caixa(K, M.tixolo, 1.7, 0.45, 0.06, L * 0.3, H - 0.32, 0, '#ffffff', T1); }
    else if (i === 1) { xan(K, L * 0.35, F + 0.7, 1, 1.3); xan(K, L * 0.7, F + 0.7, 1, 1.3); } });
  const ce = polyCentroid(P), E = P.map(([a, b]) => { const l = Math.hypot(a - ce[0], b - ce[1]); return [a + (a - ce[0]) / l * 0.75, y0 + H + 0.1, b + (b - ce[1]) / l * 0.75]; }), C1 = [586, y0 + H + 2.9, 225], C0 = [582.9, y0 + H + 2.9, 215.6];
  emblemaTeito(M.tella, [[E[0], E[1], C1], [E[1], E[2], C1], [E[2], C0, C1], [E[2], E[3], C0], [E[3], E[4], C0], [E[4], E[0], C1], [E[4], C1, C0]], '#f0c8a4');
  E.forEach((a, i) => { const b = E[(i + 1) % E.length], K = obraCara([a[0], a[2]], [b[0], b[2]], y0); caixa(K, M.cal, K.L, 0.3, 0.8, K.L / 2, H, -0.38, mar, T3); });
  maleCol(P, H + 0.4);
  // alpendre baixo de ladrillo, con portalón, pegado ao muro
  const Q = [[583.2, 235], [588.4, 234.6], [588.2, 231.2], [582.8, 231.6]], yq = Math.min(...Q.map(q => terrainH(...q)));
  Q.forEach((a, i) => { const K = obraCara(a, Q[(i + 1) % 4], yq); caixa(K, M.tixolo, K.L, 3, 0.2, K.L / 2, 1, -0.1, '#e6dcd2', T1); if (i === 3) caixa(K, B.vcol, 2.4, 2.1, 0.1, K.L / 2, 1.05, 0.02, '#4e3a2f'); });
  emblemaTeito(M.tella, [[0, 1, 2], [0, 2, 3]].map(t => t.map(i => [Q[i][0], yq + (i < 2 ? 2.35 : 3), Q[i][1]])), '#8a6a56'); maleCol(Q, 2.6);
  // muro: lousas de pedra de pé e, enriba, bloque rosado
  const W = [[583.2, 235], [584.1, 238.8], [585, 242.6], [585.6, 245.6], [586.5, 247.6], [588.3, 247.9]];
  for (let i = 1; i < W.length; i++) { const a = W[i - 1], b = W[i], y = Math.min(groundH(...a), groundH(...b)), K = obraCara(a, b, y), L = K.L; caixa(K, M.pedra, L, 1.75, 0.2, L / 2, 0.42, -0.16, '#e4d8c8', T3);
    for (let u = 0, k = 0; u < L - 0.1; k++) { const w = Math.min(0.42 + h() * 0.3, L - u); caixa(K, M.pedra, w - 0.05, 1.4 + h() * 0.1, 0.14, u + w / 2, 0.55, -0.08, ['#d0b9a2', '#bfa994', '#dcc8b2', '#c7b09a'][Math.floor(h() * 4)], T3); u += w; }
    caixa(K, M.cal, L + 0.04, 0.78, 0.22, L / 2, 1.62, -0.14, '#b7958a', T3); caixa(K, M.cal, L + 0.06, 0.07, 0.3, L / 2, 2.03, -0.14, '#a5867b', T3); emblemaFreo(K, 0, -0.14, L, -0.14, 2.1, 'muro'); }
  // horta medrada detrás do muro, e matas arredor da caseta
  const cr = new THREE.Color(), mata = (a, b, e, al) => { cr.setHSL(0.2 + h() * 0.09, 0.4, 0.12 + h() * 0.08).convertSRGBToLinear(); arbore('mata', a, terrainH(a, b), b, e, h() * 6, cr, al); };
  for (let a = 585; a < 595; a += 1.15) for (let b = 235.6; b < 248; b += 1.15) { const u = a + h() * 0.7, v = b + h() * 0.7; if (h() < 0.3 || inPoly(u, v, Q) || u < 584.6 + (v - 235) * 0.27 || pasoPretoCaseta(u, v) || v > 243 && u < 586.6 + (v - 243) * 0.3 || Math.abs(PASO.loc(u, v)[1]) < 4.4) continue; const e = 0.7 + h() * 0.75; mata(u, v, e, e * (0.9 + h() * 0.5)); }
  // canteiro entre a beirarrúa e a calzada: segue a curva, con bordo de granito
  { const bordo = pasoCurva(0.4), dentro = pasoCurva(t => 1.3 + 1.1 * Math.sin(Math.PI * clamp(t, 0.1, 0.95))), P = [...bordo.slice(1, -1), ...dentro.slice(1, -1).reverse()], y = 0.16;
    B.vcol.add(colorize(firmeXeo(firmeTri(P), ([a, b]) => [a, terrainH(a, b) + y + 0.1, b, a, b]), '#6b5c45'));
    P.forEach((a, i) => { const b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); B.vcol.add(colorize(xform(boxGeo(L + 0.1, 0.24, 0.14), (a[0] + b[0]) / 2, terrainH(...a) + y + 0.06, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0])), '#aaa69b')); });
    for (let a = 582; a < 595; a += 0.5) for (let b = 247; b < 256; b += 0.5) { const u = a + h() * 0.35, v = b + h() * 0.35, e = 0.48 + h() * 0.24; if (!inPoly(u, v, P) || P.some((q, i) => { const w = P[(i + 1) % P.length], lx = w[0] - q[0], lz = w[1] - q[1], t = clamp(((u - q[0]) * lx + (v - q[1]) * lz) / (lx * lx + lz * lz), 0, 1); return Math.hypot(u - q[0] - lx * t, v - q[1] - lz * t) < 0.36; })) continue; mata(u, v, e, e); } }
  // raia amarela pintada a carón do bordo
  { const Q = [[580.75, 233.5], [582.1, 243.6], ...PASO.curva.slice(0, -1)], L = new Batch(std({ color: 0xc99a3a, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }), { cast: false }), beiraDe = (p, k) => { const i = Q.indexOf(p), a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / l * k, p[1] + (b[0] - a[0]) / l * k]; };
    for (let i = 2; i < Q.length; i++) L.add(firmeXeo([firmeOrde([beiraDe(Q[i - 1], 0.2), beiraDe(Q[i], 0.2), beiraDe(Q[i], 0.32), beiraDe(Q[i - 1], 0.32)])], ([a, b]) => [a, surfY(a, b) + 0.09, b, 0, 0])); L.build(scene); }
  for (const k in M) M[k].build(scene);
}
/* isleta: matas e un feixe de nove farolas altas que se abren coma un surtidor */
function pasoIlla(scene, V) {
  const [x0, z0] = PASO.illa, y = groundH(x0, z0), luz = new Batch(nightMat(std({ color: 0xf2ead6, emissive: 0xffdfa8, emissiveIntensity: 0, roughness: 0.5 }), 0, 2.2), { cast: false }), h = mulberry32(174), c = new THREE.Color();
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.4, H = [11.6, 9.4, 10.6, 7.4, 9.9, 8.2, 11, 6.8, 8.8][i], r = 1.6 + (i * 5 % 9) * 0.17, ca = Math.cos(a), sa = Math.sin(a), at = t => new THREE.Vector3(x0 + ca * (0.38 + r * Math.pow(t, 2.6)), y - 0.1 + H * t, z0 + sa * (0.38 + r * Math.pow(t, 2.6)));
    V.add(colorize(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.7, 0.85, 1].map(at)), 14, 0.075, 6, false), '#c3c8ca'));
    const q = at(0.84), ry = -a; for (const [lote, sy, dy, cor] of [[V, 0.09, 0, '#6d7376'], [luz, 0.03, -0.06, null]]) { const g = boxGeo(0.62, sy, 0.26); g.translate(0.36, dy, 0); g.rotateY(ry); g.translate(q.x, q.y, q.z); lote.add(cor ? colorize(g, cor) : g); } }
  luz.build(scene); addCircCol(x0, z0, 0.55, 7, 'farola'); for (const [a, b] of [[2, 0], [-2, 1]]) G.lamps.push({ x: x0 + a, y: y + 7.6, z: z0 + b });
  const libre = (a, b, m) => !inRoad(a, b, m) && Math.hypot(a - x0, b - z0) < 6.5;
  // grava entre as matas, deixando á vista o bordo de granito
  { const g = [], paso = 0.4; for (let x = 570.6; x < 577; x += paso) for (let z = 247.5; z < 263; z += paso) if (libre(x, z, 0.5)) { const q = new THREE.PlaneGeometry(paso, paso); q.rotateX(-Math.PI / 2); q.translate(x, groundH(x, z) + 0.05, z); g.push(colorize(q, ['#8d8468', '#7b7258', '#9a9176'][Math.floor(h() * 3)])); } if (g.length) V.add(mergeGeos(g)); }
  for (let x = 570.6; x < 577; x += 0.62) for (let z = 247.5; z < 263; z += 0.62) { const a = x + h() * 0.4, b = z + h() * 0.4, k = h(); if (!libre(a, b, 0.62)) continue; c.setHSL(0.17 + h() * 0.1, 0.42, 0.13 + h() * 0.08).convertSRGBToLinear(); arbore('mata', a, groundH(a, b) + 0.1, b, 0.5 + k * 0.26, k * 6, c, 0.44 + k * 0.24); }
  // tres uves brancas pintadas diante da punta
  { const m = [], d1 = [0.133, 0.991], d2 = [-0.429, 0.903], P0 = [574.45, 254.26]; for (let i = 0; i < 3; i++) for (const d of [d1, d2]) { const g = new THREE.PlaneGeometry(0.32, 1.5 - i * 0.2, 1, 2); g.rotateX(-Math.PI / 2); g.translate(0, 0, 0.75 - i * 0.1); g.rotateY(Math.atan2(d[0], d[1]) + (d === d1 ? 0.45 : -0.45)); g.translate(P0[0] + 0.15 * (i + 1.2), 0, P0[1] - 1.6 - i * 1.15); const q = g.attributes.position; for (let k = 0; k < q.count; k++) q.setY(k, surfY(q.getX(k), q.getZ(k)) + 0.09); m.push(g); }
    const o = new Batch(std({ color: 0xd9d8d2, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }), { cast: false }); for (const g of m) { const q = firmeRecorta(g, FIRME.calzada).quitado; if (q) o.add(q); } o.build(scene); }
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
