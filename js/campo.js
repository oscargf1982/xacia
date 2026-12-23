'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Praza do Campo de San Antonio
   Cruceiro no medio, lousas grandes e adoquín con herba, plátanos podados,
   quiosco, bancos vermellos, bolardos e as casas de galerías sobre soportais.
   Recreación propia a partir das fotos de Oscar; todos os rótulos son inventados.
   Usa o marco da Casa do Concello (LM.concello): a praza queda en x negativo.
   ========================================================== */
const enCampo = (x, z) => x > -312 && x < -230 && z > 130 && z < 246;
const CAMPO = {
  cruz: [-23.7, 17.1],
  // beiras da praza no marco local, segundo x
  sur: x => -0.3 - x * 0.21, norte: x => 34.6 + x * 0.194, rua: x => 38 + x * 0.142,
  platanos: [[-13, 5.6], [-20.5, 7.2], [-28, 8.8], [-35.5, 10.4], [-43, 14], [-46.2, 20], [-39.8, 21.6], [-32, 24.6], [-16.6, 26.2]],
  novas: [[-45, 24.4], [-24.5, 27.6], [-37, 25.9]],
};
(function () {
  const N = 'Praza do Campo de San Antonio', pon = (x, z, o) => CENTRO.casas.push([[x, z], Object.assign({ est: 'cal', arcos: false, toldo: null }, o)]);
  CENTRO.prazas[N] = [[-308, 151], [-238, 200.5], [-234, 206], [-240, 215], [-247, 227], [-262, 224.4], [-299, 215], [-312, 213], [-300, 208], [-288, 180], [-312, 160]];
  // beira norte, de leste a oeste: galerías brancas sobre soportais e casas de varias alturas
  for (const p of [[-233, 197], [-239.3, 195]]) pon(...p, { cor: '#cbaea6', pisos: ['galeria'], baixo: 'portas', H: 7.2, todo: 1 });
  pon(-241.5, 186, { cor: '#cfc3a2', pisos: ['galeria'], baixo: 'portas', H: 7.8, soportal: 1 });
  pon(-247, 184, { cor: '#d6d2c6', pisos: ['galeria', 'galeria'], baixo: 'portas', H: 10.4, soportal: 1 });
  pon(-251, 182, { cor: '#cfc9ba', pisos: ['galeria'], baixo: 'portas', H: 7.6, soportal: 1 });
  for (const p of [[-255, 178], [-258, 183]]) pon(...p, { liso: 1, cor: '#cbc1ab', pisos: ['persianas', 'balcons', 'persianas'], baixo: 'vivenda', H: 17.6 });
  pon(-260, 178, { liso: 1, cor: '#d5d3cc', pisos: ['persianas', 'galeria'], baixo: 'vivenda', H: 10.2 });
  pon(-265, 175, { liso: 1, cor: '#8f5f3c', pisos: ['galeria', 'persianas', 'galeria'], gal: '#7a4a2e', carp: '#7a4a2e', marco: '#a98a68', baixo: 'escaparate', H: 13.2, rotulo: 'PAPELARÍA O CAMPO' });
  for (const p of [[-269, 166], [-273.6, 173.1]]) pon(...p, { liso: 1, cor: '#bfb9ab', pisos: ['balcons', 'persianas'], baixo: 'garaxe', H: 13 }); pon(-272, 162, { liso: 1, cor: '#d8d6cf', pisos: ['persianas'], baixo: 'vivenda', H: 9.8 });
  pon(-304, 142, { liso: 1, cor: '#b99a6c', pisos: ['persianas', 'balcons'], baixo: 'garaxe', H: 15.5 }); pon(-278, 158, { liso: 1, cor: '#bda883', pisos: ['persianas', 'balcons'], baixo: 'vivenda', H: 13 }); pon(-292, 156, { est: 'soar', cor: 1, pisos: ['balcons'], baixo: 'portas', H: 7 });
  // beira sur: a casa salmón da esquina, a gris dos balcóns negros e as brancas
  for (const p of [[-266, 228], [-263, 225], [-263, 224.6], [-268, 236]]) pon(...p, { liso: 1, cor: '#c98a68', chanCor: '#b9683a', pisos: ['persianas', 'anchas'], marco: '#d8d2c4', carp: '#e8e5dc', baixo: 'escaparate', H: 10, todo: 1, rotulo: 'CAFÉ O CRUCEIRO' });
  pon(-279, 230, { liso: 1, cor: '#a7a398', pisos: ['corrido', 'balcons'], baixo: 'vivenda', H: 10.4 }); pon(-289, 227, { liso: 1, cor: '#c9c5bb', pisos: ['fiestras'], baixo: 'escaparate', H: 6.8, rotulo: 'BAR DO CAMPO' });
  pon(-295, 228, { liso: 1, cor: '#cdcac2', pisos: ['galeria', 'persianas'], baixo: 'garaxe', H: 12.8 }); for (const p of [[-305, 222], [-304.6, 216]]) pon(...p, { liso: 1, cor: '#a27a4a', pisos: ['fiestras'], baixo: 'garaxe', H: 8, todo: 1 });
})();

function buildCampo(B, scene) {
  const F = LM.concello, A = OSM.areas.find(a => a.n === 'Praza do Campo de San Antonio'); if (!F || !A) return; const vila = _rng; _rng = mulberry32(1503);
  const of = k => ({ polygonOffset: true, polygonOffsetFactor: k, polygonOffsetUnits: k }), M = {
    lousa: new Batch(std({ ...texLousas([146, 138, 122], 9, 90, 200), roughness: 0.88, ...of(-4) }), { cast: false }),
    adoq: new Batch(std({ ...campoAdoquin(), roughness: 0.95, ...of(-3) }), { cast: false }),
    pedra: new Batch(std({ map: campoGranito(), color: 0xcfc7b8, roughness: 0.96 })),
    casca: new Batch(std({ map: campoCasca(), roughness: 0.95, vertexColors: true })),
    luz: new Batch(nightMat(std({ color: 0xf3e6c4, emissive: 0xffc878, emissiveIntensity: 0, roughness: 0.5 }), 0.05, 1.6)) };
  const Pl = A.p.map(q => F.inv(...q)); chanCosta(F, Pl, M.adoq, 0.05, 2.4, 4, true); (G.semArbores = G.semArbores || []).push(A.p);
  // tapete de lousas no medio e cintas de pedra entre o adoquín
  const chan = P => chanCosta(F, P, M.lousa, 0.065, 4, 4, true), { sur, norte } = CAMPO;
  chan([[-3.5, 7], [-34, 13.2], [-38, 17.6], [-34, 22], [-3.5, 26]]); chan([[-0.6, 0], [-3.5, 0.8], [-3.5, 33.2], [-0.6, 33.8]]);
  chan([[-3.5, 31.2], [-49, 22.4], [-49, 24.6], [-3.5, 33.4]]); chan([[-3.5, 2.6], [-48, 11.9], [-48, 12.9], [-3.5, 3.6]]);
  for (const x of [-12, -21, -30]) { chan([[x, sur(x) + 1.9], [x, 8.6 - (x + 12) * 0.2], [x - 0.9, 8.8 - (x + 12) * 0.2], [x - 0.9, sur(x) + 2.1]]); chan([[x, 24.9 + (x + 12) * 0.13], [x, norte(x) - 3.4], [x - 0.9, norte(x) - 3.6], [x - 0.9, 24.7 + (x + 12) * 0.13]]); }
  chan([[-38, 17.1], [-52, 19.6], [-52, 20.7], [-38, 18.2]]);
  // beirarrúas ata o pé das casas
  for (const P of [[[-309.5, 147.6], [-285.7, 164.2], [-277.4, 170.8], [-241.7, 195.9], [-233.4, 200.4], [-236, 203.6], [-241.6, 199.5], [-278.2, 172.3], [-301.5, 156.6], [-309, 151.2]], [[-301, 217], [-285, 221], [-259, 226.5], [-255, 225], [-299, 215]]]) chanCosta({ pt: (x, z) => [x, z] }, P, M.lousa, 0.09, 4, 4);
  const en = (x, z) => { const [a, b] = F.pt(x, z); return [a, terrainH(a, b) + 0.05, b]; };
  // peza solta: sobe enteira co terreo do seu pé
  const pon = (bat, g, x, z, cor) => { const [a, y, b] = en(x, z); xform(g, a, y, b, F.rot); relRigid(g, a, b); bat.add(cor ? colorize(g, cor) : g); }, cx = (w, h, d, u, v, t, ry = 0, rx = 0) => xform(boxGeo(w, h, d), u, v, t, ry, rx), obst = (x, z, r, h, tag) => { const [a, y, b] = en(x, z); addCircCol0(a, b, r, h + 0.3, tag, y - 0.3); };
  campoCruceiro(M, pon, obst);
  CAMPO.platanos.forEach(([x, z], i) => { campoPlatano(M, pon, x, z, i); obst(x, z, 0.42, 6, 'platano'); });
  for (const [x, z] of CAMPO.novas) { pon(B.vcol, xform(new THREE.CylinderGeometry(0.05, 0.08, 3, 6), 0, 1.5, 0), x, z, '#6d5f4a'); for (let k = 0; k < 3; k++) { const a = k * 2.1 + 0.4; pon(B.vcol, xform(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 6), Math.sin(a) * 0.5, 0.85, Math.cos(a) * 0.5), x, z, '#a5763f'); pon(B.vcol, cx(0.03, 0.06, 0.5, Math.sin(a) * 0.25, 1.4, Math.cos(a) * 0.25, a), x, z, '#3a352c'); }
    for (let k = 0; k < 34; k++) { const g = new THREE.IcosahedronGeometry(0.2 + cenHash(x, k) * 0.2, 0); g.scale(1, 0.6, 1); pon(B.vcol, xform(g, (cenHash(x, k, 1) - 0.5) * 1.9, 2.5 + cenHash(x, k, 2) * 1.9, (cenHash(x, k, 3) - 0.5) * 1.9, k), x, z, ['#56692c', '#6d7634', '#7f7038', '#485e28'][k % 4]); } obst(x, z, 0.5, 3, 'arboriña'); }
  // bancos de listóns vermellos cos pés negros
  for (const [x, z, r] of [[-17, 9.4, 0], [-31.5, 12, 0.1], [-24.5, 24.2, Math.PI], [-12, 25.4, Math.PI], [-42, 17.4, -1.4], [-37.5, 24, 2.9]]) {
    const g = [], add = (q, c) => g.push([q, c]); for (let k = 0; k < 4; k++) add(cx(1.85, 0.045, 0.1, 0, 0.45, -0.17 + k * 0.125), '#8c2f22'); for (let k = 0; k < 3; k++) add(cx(1.85, 0.11, 0.045, 0, 0.58 + k * 0.14, -0.26 - k * 0.035, 0, -0.2), '#8c2f22'); for (const u of [-0.8, 0.8]) { add(cx(0.05, 0.45, 0.05, u, 0.22, 0.2), '#1d1f21'); add(cx(0.05, 0.95, 0.05, u, 0.46, -0.28, 0, -0.12), '#1d1f21'); add(cx(0.05, 0.05, 0.5, u, 0.4, -0.03), '#1d1f21'); add(cx(0.05, 0.04, 0.45, u, 0.64, 0), '#1d1f21'); }
    for (const [q, c] of g) { q.rotateY(r); pon(B.vcol, q, x, z, c); } const [a, y, b] = en(x, z); addOBB(a, b, 0.95, 0.3, F.rot + r, 0.75, 'banco', y - 0.3); G.seats.push({ x: a, z: b, yaw: F.yaw(r), y: y, sit: true }); }
  for (const [x, z] of [[-26.5, 23.8], [-19.6, 9], [-41.5, 24]]) { pon(B.vcol, xform(new THREE.CylinderGeometry(0.24, 0.24, 0.95, 12), 0, 0.5, 0), x, z, '#33393a'); pon(B.vcol, xform(new THREE.TorusGeometry(0.22, 0.03, 5, 12, Math.PI), 0, 0.97, 0), x, z, '#23282a'); obst(x, z, 0.26, 1, 'papeleira'); }
  // colectores soterrados e bloque de granito ao pé da estrada
  ['#c9a22c', '#c9a22c', '#2a4f9a', '#2f7a44'].forEach((c, k) => { const x = -40.6 - k * 1.5, z = sur(x) + 2.6; pon(B.vcol, xform(new THREE.CylinderGeometry(0.42, 0.42, 1.15, 14), 0, 0.57, 0), x, z, '#59625c'); pon(B.vcol, xform(new THREE.CylinderGeometry(0.45, 0.45, 0.07, 14), 0, 1.17, 0), x, z, c); pon(B.vcol, xform(new THREE.SphereGeometry(0.42, 12, 5, 0, 7, 0, 1.6), 0, 1.18, 0, 0, 0, 0, 1, 0.35, 1), x, z, '#4a524e'); obst(x, z, 0.46, 1.3, 'colector'); });
  { const x = -47.8, z = 15.4, g = boxGeo(2.1, 0.62, 0.75, [2, 2]); g.translate(0, 0.31, 0); g.rotateY(-1.2); pon(M.pedra, g, x, z); const [a, y, b] = en(x, z); addOBB(a, b, 1.05, 0.38, F.rot - 1.2, 0.62, 'banco', y - 0.3); }
  // bolardos de aceiro na beira da rúa norte
  for (let x = -47; x < 1; x += 2.5) { const z = CAMPO.rua(x) - 3.75; if (Math.abs(x + 20) < 1.6) continue; pon(B.metal, xform(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), 0, 0.6, 0), x, z); pon(B.metal, xform(new THREE.SphereGeometry(0.06, 8, 4), 0, 1.1, 0), x, z); obst(x, z, 0.09, 1.1, 'bolardo'); }
  campoQuiosco(B, scene, F, pon, obst, cx);
  // macetóns morados diante do Concello e na esquina
  for (const [x, z, c] of [[-2.4, 1.4, 0], [-4.4, 2.4, 1], [-6.6, 2.9, 2], [-2.2, 30.2, 0], [-4.6, 30, 1], [-7, 29.6, 0]]) { pon(B.vcol, xform(new THREE.CylinderGeometry(0.58, 0.46, 0.55, 14), 0, 0.28, 0), x, z, c === 2 ? '#3a3b3d' : '#4a3a86'); pon(B.vcol, xform(new THREE.CylinderGeometry(0.52, 0.52, 0.04, 14), 0, 0.54, 0), x, z, '#3b2f22'); for (let k = 0; k < (c === 1 ? 5 : 7); k++) { const g = new THREE.IcosahedronGeometry(c === 1 ? 0.42 - k * 0.07 : 0.3 + cenHash(x, k) * 0.12, 1); pon(B.vcol, xform(g, c === 1 ? 0 : (cenHash(x, k, 1) - 0.5) * 0.7, c === 1 ? 0.75 + k * 0.28 : 0.72 + cenHash(x, k, 2) * 0.28, c === 1 ? 0 : (cenHash(x, k, 3) - 0.5) * 0.7, k), x, z, ['#3a5426', '#46622c', '#2f4a22'][k % 3]); } obst(x, z, 0.55, 1, 'macetón'); }
  // coches aparcados: en liña na beira sur da praza e diante das casas do norte
  const fila = (x0, x1, z, r) => { for (let x = x0; x > x1; x -= 5.6) { const [a, b] = F.pt(x, z(x)); G.parking.push({ x: a, z: b, yaw: r }); } }, dir = (z, s) => { const [a, b] = F.pt(0, z(0)), [c, d] = F.pt(-10, z(-10)); return Math.atan2(c - a, d - b) + s; };
  const rs = x => -4 - x * 0.206 + 2.2; fila(-6, -40, rs, dir(rs, 0)); const rn = x => CAMPO.rua(x) + 2.2; fila(-4, -20, rn, dir(rn, Math.PI));
  // farois de forxa nas paredes das casas
  for (const q of centroPlano()) if (q.rua === 'Praza do Campo de San Antonio' && q.F && !q.F.A.soportal && q.L > 5) { const [ox, oz] = q.o, f = 0.5 / q.L, x = lerp(q.a[0], q.c[0], f), z = lerp(q.a[1], q.c[1], f), y = terrainH(x, z) + 4.1, yaw = Math.atan2(ox, oz); campoFarol(B, M.luz, (g, b) => { xform(g, x, y, z, yaw); relRigid(g, q.m[0], q.m[1]); b.add(g); }); G.lamps.push({ x: x + ox * 0.8, y: y - 0.3, z: z + oz * 0.8 }); }
  // piares dos soportais
  for (const q of centroPlano()) if (q.F && q.F.A.soportal && q.rua) { const n = Math.max(2, Math.round(q.L / 2.6)); for (let k = 0; k <= n; k++) { const f = (0.12 + k * (q.L - 0.24) / n) / q.L; addCircCol0(lerp(q.a[0], q.c[0], f) + q.o[0] * 1.48, lerp(q.a[1], q.c[1], f) + q.o[1] * 1.48, 0.17, 3.2, 'piar', -0.5); } }
  { const [a, , b] = en(...CAMPO.cruz); (G.tesouros = G.tesouros || {}).mcruc = [[[a, b]], 6]; CAMPO.punto = { x: a, z: b }; }
  for (const k in M) M[k].build(scene); _rng = vila;
}
/* farol de parede: orixe no muro, +z cara a fóra */
function campoFarol(B, luz, en) { en(xform(boxGeo(0.05, 0.05, 0.62), 0, 0, 0.32), B.metalDark); en(xform(boxGeo(0.05, 0.5, 0.05), 0, -0.12, 0.03), B.metalDark); en(xform(new THREE.TorusGeometry(0.17, 0.018, 4, 10, 4), 0, -0.17, 0.26, Math.PI / 2), B.metalDark); en(xform(new THREE.CylinderGeometry(0.19, 0.1, 0.4, 6), 0, 0.26, 0.6), luz); en(xform(new THREE.CylinderGeometry(0.04, 0.24, 0.2, 6), 0, 0.55, 0.6), B.metalDark); en(xform(new THREE.CylinderGeometry(0.11, 0.05, 0.06, 6), 0, 0.05, 0.6), B.metalDark); }
/* adoquín miúdo con herba nas xuntas: 2,4 × 2,4 m */
function campoAdoquin() {
  const S = 512, N = 14, q = S / N, c = cnv(S, S), x = c.getContext('2d'), h = cnv(S, S), y = h.getContext('2d'); x.fillStyle = '#45452f'; x.fillRect(0, 0, S, S); y.fillStyle = '#222'; y.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) { x.fillStyle = ['rgba(78,88,46,.5)', 'rgba(60,54,38,.5)', 'rgba(92,92,60,.4)'][i % 3]; x.fillRect(R() * S, R() * S, 3, 3); }
  for (let r = 0; r < N; r++) for (let k = 0; k < N; k++) { const v = RR(-16, 16), m = R() < 0.12 ? 8 : 0, a = k * q + (r % 2) * q / 2 + RR(1.5, 3.5), b = r * q + RR(1.5, 3.5), w = q - RR(4, 7), l = q - RR(4, 7); for (const o of [0, -S]) { x.fillStyle = `rgb(${116 + v - m},${110 + v},${99 + v - m})`; x.beginPath(); x.roundRect(a + o, b, w, l, 5); x.fill(); x.fillStyle = 'rgba(255,250,235,.1)'; x.fillRect(a + o + 3, b + 2, w - 6, 3); y.fillStyle = '#ddd'; y.beginPath(); y.roundRect(a + o, b, w, l, 6); y.fill(); } }
  for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '240,235,220' : '20,18,12'},${R() * 0.12})`; x.fillRect(R() * S, R() * S, 2, 2); }
  return { map: toTex(c), normalMap: normalFrom(h, 1.6) };
}
/* granito vello con liques e brión, sen xuntas */
function campoGranito() { const S = 256, c = cnv(S, S), x = c.getContext('2d'); x.fillStyle = '#8a8272'; x.fillRect(0, 0, S, S); for (let i = 0; i < 46; i++) { const a = R() * S, b = R() * S, r = RR(8, 34), k = ['rgba(70,72,50,', 'rgba(150,142,120,', 'rgba(60,56,46,', 'rgba(120,118,84,'][i % 4]; for (const o of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) { const g = x.createRadialGradient(a + o[0], b + o[1], 0, a + o[0], b + o[1], r); g.addColorStop(0, k + '.4)'); g.addColorStop(1, k + '0)'); x.fillStyle = g; x.fillRect(a + o[0] - r, b + o[1] - r, 2 * r, 2 * r); } } for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '235,230,215' : '25,22,16'},${R() * 0.2})`; x.fillRect(R() * S, R() * S, RR(1, 2.5), RR(1, 2.5)); } return toTex(c); }
/* casca de plátano: manchas claras, ocres e verdosas */
function campoCasca() { const c = cnv(256, 256), x = c.getContext('2d'); x.fillStyle = '#857f69'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 150; i++) { x.fillStyle = ['#989178', '#757058', '#66674f', '#a59e85', '#7b745b'][i % 5]; const a = R() * 256, b = R() * 256, r = RR(5, 20); for (const [o, p] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256]]) { x.beginPath(); x.ellipse(a + o, b + p, r * 0.6, r, R() * 0.6, 0, 7); x.fill(); } } for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(40,36,24,${R() * 0.2})`; x.fillRect(R() * 256, R() * 256, 2, 4); } return toTex(c); }
/* plátano podado: tronco groso, pólas tortas e nós nas puntas */
function campoPlatano(M, pon, x, z, i) {
  let n = 0; const h = () => cenHash(x, z, n++), V = (a, b, c) => new THREE.Vector3(a, b, c), up = V(0, 1, 0), k0 = 0.92 + h() * 0.2, poe = (g, cor) => { g.scale(k0, k0, k0); pon(M.casca, g, x, z, cor); };
  const cana = (a, b, r0, r1, cor = '#ffffff', lados = 7) => { const d = b.clone().sub(a), l = d.length(), g = new THREE.CylinderGeometry(r1, r0, l * 1.06, lados); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d.normalize()))); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); poe(g, cor); };
  const no = (p, r, m) => { for (let k = 0; k < m; k++) { const g = new THREE.IcosahedronGeometry(r * (0.42 + h() * 0.4), 1), q = g.attributes.position; for (let j = 0; j < q.count; j++) { const f = 0.82 + Math.abs(Math.sin(q.getX(j) * 31 + q.getY(j) * 27 + q.getZ(j) * 23)) * 0.36; q.setXYZ(j, q.getX(j) * f, q.getY(j) * f, q.getZ(j) * f); } g.computeVertexNormals(); g.translate(p.x + (h() - 0.5) * r * 1.4, p.y + (h() - 0.4) * r * 1.5, p.z + (h() - 0.5) * r * 1.4); poe(g, ['#9a8672', '#b09c86', '#85705c'][k % 3]); } };
  const rama = (p, d, r, l, m) => { for (let k = 0; k < m; k++) { const q = p.clone().addScaledVector(d, l); cana(p, q, r, r * 0.84); if (h() < 0.5) no(q, r * 0.75, 2); p = q; r *= 0.84; d = V(d.x * 0.62 + (h() - 0.5) * 0.5, d.y + 0.38, d.z * 0.62 + (h() - 0.5) * 0.5).normalize(); } return [p, d, r]; };
  cana(V(0, -0.3, 0), V(0, 0.35, 0), 0.5, 0.36, '#ffffff', 9); cana(V(0, 0.3, 0), V((h() - 0.5) * 0.2, 2.5, (h() - 0.5) * 0.2), 0.36, 0.33, '#ffffff', 9); no(V(0, 2.55, 0), 0.3, 4);
  const m = 4 + (i % 2); for (let k = 0; k < m; k++) { const a = i + k / m * 6.28 + (h() - 0.5) * 0.5; const [p, d, r] = rama(V(0, 2.4, 0), V(Math.cos(a) * 0.85, 0.5, Math.sin(a) * 0.85).normalize(), 0.22, 0.72, 3); no(p, 0.2, 3);
    for (const s of [-1, 1]) { const b = a + s * (0.7 + h() * 0.5), [q] = rama(p, V(Math.cos(b) * 0.55, 0.9, Math.sin(b) * 0.55).normalize(), r * 0.85, 0.5 + h() * 0.2, 2); no(q, 0.22, 7); } }
}
const CAMPO_XIRO = 1.95;   // a cara do Cristo mira ao sueste
/* cruceiro: gradería oitavada, fuste con chafráns, capitel e cruz con Cristo e a Virxe */
function campoCruceiro(M, pon, obst) {
  const [x, z] = CAMPO.cruz, p = g => { g.rotateY(-CAMPO_XIRO); pon(M.pedra, g, x, z); }, oct = (r0, r1, h, y, l = 8) => { const g = new THREE.CylinderGeometry(r1, r0, h, l); g.rotateY(Math.PI / l); g.translate(0, y + h / 2, 0); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * r0 * 3, u.getY(i) * Math.max(h, 0.3)); const f = g.toNonIndexed(); f.computeVertexNormals(); p(f); }, cx = (w, h, d, a, b, c, rz = 0) => { const g = boxGeo(w, h, d, [2, 2]); g.rotateZ(rz); g.translate(a, b, c); p(g); };
  oct(1.72, 1.7, 0.72, -0.3); oct(1.27, 1.25, 0.4, 0.42); oct(0.86, 0.84, 0.4, 0.82); obst(x, z, 1.62, 0.42, 'gradas'); obst(x, z, 1.2, 0.82, 'gradas'); obst(x, z, 0.82, 1.22, 'gradas'); obst(x, z, 0.24, 6.4, 'cruceiro');
  oct(0.3, 0.3, 0.16, 1.22, 4); oct(0.25, 0.17, 0.2, 1.38); oct(0.165, 0.15, 2.75, 1.58);
  oct(0.19, 0.19, 0.07, 4.3, 12); oct(0.16, 0.25, 0.24, 4.37); oct(0.28, 0.28, 0.08, 4.61); oct(0.22, 0.22, 0.12, 4.69, 4); oct(0.29, 0.29, 0.07, 4.81, 4);
  cx(0.16, 1.45, 0.16, 0, 5.6, 0); cx(0.92, 0.16, 0.16, 0, 5.88, 0); for (const [a, b] of [[-0.47, 5.88], [0.47, 5.88], [0, 6.36]]) { const g = new THREE.OctahedronGeometry(0.13, 0); g.translate(a, b, 0); p(g); }
  const bola = (r, a, b, c, sx = 1, sy = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, 8, 6); g.scale(sx, sy, sz); g.translate(a, b, c); p(g); };
  bola(0.07, 0, 6.02, 0.14); bola(0.1, 0, 5.74, 0.13, 0.9, 1.9, 0.6); bola(0.09, 0, 5.36, 0.13, 0.8, 2.6, 0.6); for (const s of [-1, 1]) cx(0.36, 0.055, 0.055, s * 0.22, 5.91, 0.12, s * 0.12);
  bola(0.065, 0, 5.62, -0.14); bola(0.13, 0, 5.3, -0.12, 0.85, 2.1, 0.7); cx(0.3, 0.1, 0.24, 0, 5.02, -0.12);
}
/* quiosco escuro oitavado con tellado de lousa */
function campoQuiosco(B, scene, F, pon, obst, cx) {
  const x = -10.4, z = 28.6, o = (r0, r1, h, y, b, cor) => { const g = new THREE.CylinderGeometry(r1, r0, h, 8); g.rotateY(Math.PI / 8); g.translate(0, y + h / 2, 0); pon(b, g, x, z, cor); };
  o(1.55, 1.55, 0.3, -0.12, B.vcol, '#6f6a60'); o(1.42, 1.42, 2.5, 0.15, B.vcol, '#2c3332'); o(1.5, 1.5, 0.22, 2.62, B.vcol, '#1f2525'); o(2.15, 0.45, 0.62, 2.84, B.slate); o(0.42, 0.42, 0.2, 3.44, B.vcol, '#2c3332'); o(0.6, 0.05, 0.36, 3.64, B.slate);
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = (g, c) => { g.rotateY(a); pon(B.vcol, g, x, z, c); }; q(cx(0.98, 1.9, 0.04, 0, 1.45, 1.33), k % 3 === 1 ? '#c9ccc9' : '#3a4442'); if (k % 3 !== 1) for (let v = 0; v < 5; v++) q(cx(0.9, 0.02, 0.05, 0, 0.8 + v * 0.36, 1.335), '#232a29'); else { q(cx(0.8, 0.5, 0.05, 0, 1.95, 1.335), '#3f6f86'); q(cx(0.8, 0.12, 0.05, 0, 1.55, 1.335), '#b98a4a'); q(cx(0.6, 0.06, 0.05, 0, 1.3, 1.335), '#6c6f6e'); } }
  obst(x, z, 1.5, 3.6, 'quiosco');
}
