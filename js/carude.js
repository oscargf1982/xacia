'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Praza de Carude
   Explanada triangular entre tres rúas con tráfico: plátanos podados en
   ringleira con sebes e céspede, bancos, farois dobres e coches aparcados.
   Arredor: bloque rosado, edificio de pedra con ático ocre, edificio gris
   de galerías con tellado alto e casas baixas brancas e de cores.
   As fachadas van nas láminas de js/centro.js (CENTRO.casas).
   ========================================================== */
const CARUDE = {
  zona: [[-560, 953], [-549, 958], [-545, 970], [-536, 966], [-500, 942], [-486, 929], [-494, 920], [-531, 896], [-539, 897], [-541, 914]],
  chan: [[-561, 955.5], [-556.5, 947.7], [-547.6, 932.5], [-540, 918], [-535.2, 906], [-534.6, 895], [-530, 896], [-496.8, 921], [-491, 925], [-485, 926], [-487, 938], [-502, 947], [-534, 965], [-541, 973], [-550, 962]],
  eixos: { sur: [[-493.3, 930.6], [-514, 946.4], [-541.4, 964.2]], oeste: [[-549.9, 949.4], [-547.8, 941.9], [-531.3, 904]], norte: [[-531.3, 904], [-493.3, 930.6]] },
  alto: 0.3, casa: {},
};
(function () {
  const de = (x, z) => OSM.bldgs.find(b => b.cat && inPoly(x, z, b.p)), C = CARUDE.casa, move = (b, L) => { if (b) for (const [a, c] of L) { const i = b.p.findIndex(q => Math.hypot(q[0] - a[0], q[1] - a[1]) < 0.3); if (i >= 0) b.p.splice(i, 1, ...c); } };
  C.pedra = de(-560, 940); C.galerias = de(-546, 924); C.rosado = de(-558, 963); C.branca = de(-500, 914);
  // os voos que o Catastro debuxa como tiras soltas pasan a ser a propia fachada
  for (const b of OSM.bldgs) if (b.cat) { const [x, z] = polyCentroid(b.p); if (x > -556 && x < -494 && z > 908 && z < 948 && Math.abs(polyArea(b.p)) < 19 && b !== C.branca) { let per = 0; b.p.forEach((q, i) => { const w = b.p[(i + 1) % b.p.length]; per += Math.hypot(w[0] - q[0], w[1] - q[1]); }); if (2 * Math.abs(polyArea(b.p)) / per < 1.5) b.modelo = 1; } }
  move(C.pedra, [[[-552.2, 930.3], [[-547.9, 932.8], [-555.7, 947.7], [-560.1, 945.4]]]]);
  move(C.branca, [[[-495.8, 919.8], [[-497.3, 921.6]]], [[-505.3, 912.2], [[-506.9, 914.3]]]]);
  move(de(-500, 903), [[[-509.4, 910.2], [[-510.6, 911.7]]], [[-505.9, 913], [[-506.9, 914.3]]]]);
  CENTRO.prazas['Praza de Carude'] = CARUDE.zona;
  const cal = (x, z, o) => CENTRO.casas.push([[x, z], Object.assign({ est: 'cal', liso: 1, baixo: 'vivenda', arcos: false, toldo: null, marco: '#cfccc2', carp: '#e6e4dc' }, o)]);
  cal(-558, 963, { cor: '#cb9680', pisos: ['persianas'], marco: '#c9b8a4', H: 15.4, todo: 1, banda: '#8f5a46', rotulo: 'BAR O BALNEARIO' });
  cal(-560, 940, { cor: '#b3b0a8', perp: 1, pisos: ['persianas'], persiana: '#4a3429', marco: '#b7afa1', baixo: 'escaparate', rotulo: 'ESTUDIO A PRAZA', H: 12.6, todo: 1 });
  cal(-546, 924, { cor: '#96958f', pisos: ['miradores'], marco: '#a9a8a2', baixo: 'garaxe', H: 12.6 });
  cal(-500, 914, { cor: '#dedcd4', pisos: ['persianas'], baixo: 'columnas', H: 10.4 });
  cal(-500, 903, { cor: '#dbd9d0', pisos: ['persianas'], baixo: 'garaxe', H: 6.8 });
  cal(-507, 904, { cor: '#d8cdb4', pisos: ['persianas'], baixo: 'garaxe', chanCor: '#c8733c', H: 6.9 });
  cal(-510, 900, { cor: '#dcd9d0', pisos: ['balcons'], chanCor: '#8c2f28', carp: '#8c2f28', marco: '#a5382e', H: 6.8 });
  cal(-517, 904, { cor: '#cfcabb', pisos: ['galeria'], H: 6.8 }); cal(-518.5, 898, { cor: '#d9d5ca', pisos: ['galeria'], H: 7 });
  cal(-524, 901.6, { cor: '#dcdad2', pisos: ['persianas'] }); cal(-528, 898.6, { cor: '#cdb98e', pisos: ['persianas'] });
  cal(-493, 920, { cor: '#dedcd4', pisos: ['persianas'] }); cal(-487, 913, { cor: '#dedcd4', pisos: ['persianas'] }); cal(-485, 917, { cor: '#d6d2c6', pisos: ['persianas'] });
  cal(-545, 910, { cor: '#cfc5ae', pisos: ['persianas'] }); cal(-540, 906, { cor: '#b9a98a', pisos: ['balcons'] }); cal(-536, 902, { cor: '#dcd9d0', pisos: ['persianas'] });
})();
const enCarude = (x, z) => x > -600 && x < -455 && z > 870 && z < 1000;
/* corta tres rectas paralelas aos eixos das rúas: vértices da explanada, metida `m` metros. O = distancias ao eixo: [sur, oeste, norte] */
function carudeBorde(m, O = [6.6, 5.4, 4.9], romo = [5, 2.5, 3]) {
  const E = CARUDE.eixos, off = ([a, b], d, C) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); let nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L; if ((C[0] - a[0]) * nx + (C[1] - a[1]) * nz < 0) { nx = -nx; nz = -nz; } return [[a[0] + nx * d, a[1] + nz * d], [b[0] + nx * d, b[1] + nz * d]]; };
  const X = ([a, b], [c, d]) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / (r[0] * s[1] - r[1] * s[0]); return [a[0] + r[0] * t, a[1] + r[1] * t]; };
  const C = [-522, 931], s1 = off([E.sur[0], E.sur[1]], O[0] + m, C), s2 = off([E.sur[1], E.sur[2]], O[0] + m, C), w1 = off([E.oeste[0], E.oeste[1]], O[1] + m, C), w2 = off([E.oeste[1], E.oeste[2]], O[1] + m, C), n = off(E.norte, O[2] + m, C);
  const corta = (p, a, b, d) => { const f = q => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l]; }; return [f(a), f(b)]; };   // esquinas romas
  const A = X(n, s1), B = X(s1, s2), D = X(s2, w1), F = X(w1, w2), H = X(w2, n);
  return [...corta(A, H, B, romo[0]), B, ...corta(D, B, F, romo[1]), F, ...corta(H, F, A, romo[2])];
}
function carudePlatanos(scene, L) {
  // plátanos de copa podada, casca clara e nós escuros
  const casca = [], nos = [], h = (i, k) => cenHash(i * 7.3, 911, k), V = (x, y, z) => new THREE.Vector3(x, y, z), vara = (a, b, r0, r1) => { const d = V().subVectors(b, a), g = new THREE.CylinderGeometry(r1, r0, d.length(), 7); g.translate(0, d.length() / 2, 0); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()))); g.translate(a.x, a.y, a.z); casca.push(colorize(g, '#8d8874')); }, no = (p, r, c = '#5d4634') => { const g = new THREE.IcosahedronGeometry(r, 0); g.translate(p.x, p.y, p.z); nos.push(colorize(g, c)); };
  L.forEach(([x, z], i) => { const y = terrainH(x, z) + CARUDE.alto, k = 0.92 + h(i, 0) * 0.2, c = V(x, y + 2.7 * k, z); vara(V(x, y - 0.2, z), c, 0.36 * k, 0.27 * k); vara(V(x, y - 0.2, z), V(x, y + 0.5, z), 0.5 * k, 0.35 * k); no(c, 0.34 * k, '#8d8874');
    // brazos en tres anacos torcidos, cos nós das podas na punta e polo camiño
    for (let j = 0; j < 6; j++) { let a = j * 1.047 + h(i, j + 1) * 0.6, p = c, r = 0.18 * k; for (let s = 0; s < 3; s++) { a += (h(i, j * 3 + s + 20) - 0.5) * 0.9; const l = (0.85 - s * 0.12) * k, sobe = [0.12, 0.3, 0.75][s] + h(i, j * 3 + s + 50) * 0.55, q = V(p.x + Math.cos(a) * l, p.y + sobe * l, p.z + Math.sin(a) * l); vara(p, q, r, r * 0.8); no(q, r * 1.05, '#7f725c');
        if (s) { const b = a + (h(i, j + s * 7 + 80) < 0.5 ? 1.2 : -1.2), t = V(q.x + Math.cos(b) * 0.28, q.y + 0.3, q.z + Math.sin(b) * 0.28); vara(q, t, r * 0.6, r * 0.5); no(t, 0.14 * k, '#6e5743'); no(V(t.x, t.y + 0.12, t.z + 0.06), 0.1 * k, '#5d4634'); } p = q; r *= 0.8; }
      no(p, 0.2 * k, '#6e5743'); no(V(p.x + 0.08, p.y + 0.18, p.z - 0.05), 0.16 * k); no(V(p.x - 0.1, p.y + 0.1, p.z + 0.08), 0.13 * k); }
    addCircCol(x, z, 0.42, 4, 'arbore', y - 1); });
  const m = new THREE.Mesh(mergeGeos([...casca, ...nos]), std({ vertexColors: true, roughness: 1 })); m.castShadow = m.receiveShadow = true; scene.add(m);
}
function buildCarude(B, scene) {
  const F0 = { pt: (x, z) => [x, z] }, A = CARUDE.alto, T = (x, z) => terrainH(x, z), P = carudeBorde(0), E = CARUDE.eixos;
  const lo = new Batch(std({ ...texLousas([112, 106, 96], 6, 95, 185), roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { cast: false }), herba = new Batch(Object.assign(MAT.parkGrass.clone(), { polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), { cast: false }), cen = new Batch(nightMat(std({ color: 0xf1ead6, emissive: 0xffd9a0, emissiveIntensity: 0, roughness: 0.5 }), 0.05, 1.5));
  const chanRua = new Batch(std({ ...texLousas([104, 101, 95], 8, 80, 150), roughness: 0.9 }), { cast: false }); chanCosta(F0, CARUDE.chan, chanRua, 0.022, 4, 4);   // sen polygonOffset: o asfalto das rúas queda por riba
  chanCosta(F0, P, lo, A + 0.01, 4, 3);
  const R0 = carudeBorde(0, [4.04, 3.04, 3.04], [3, 2.2, 2.4]), bei = new Batch(std({ ...texLousas([120, 115, 106], 8, 60, 110), roughness: 0.9 }), { cast: false }); chanCosta(F0, R0, bei, 0.175, 4, 3); bei.build(scene);   // beirarrúa e aparcadoiro arredor da explanada
  for (const [Q, alto] of [[P, A], [R0, 0.165]]) Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 4), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f, g = boxGeo(L / n + 0.06, alto + 0.2, 0.2); xform(g, x, T(x, z) + alto / 2 - 0.08, z, ry); B.concrete.add(g); } });
  for (const [Q, alto] of [[P, A], [R0, 0.165]]) for (let z = 890; z < 970; z += 0.5) { const xs = []; Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length]; if ((a[1] > z + 0.25) !== (b[1] > z + 0.25)) xs.push(a[0] + (z + 0.25 - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }); if (xs.length === 2) { xs.sort((u, v) => u - v); addSWRect(xs[0], z, xs[1], z + 0.5, alto); } }
  (G.semArbores = G.semArbores || []).push(CARUDE.chan);
  // franxa de céspede con sebes e plátanos ao longo da estrada
  const nor = (a, b, d) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; let n = [-u[1], u[0]]; if ((-522 - a[0]) * n[0] + (931 - a[1]) * n[1] < 0) n = [-n[0], -n[1]]; return { L, u, n, at: (s, q) => [a[0] + u[0] * s + n[0] * q, a[1] + u[1] * s + n[1] * q], yaw: Math.atan2(n[0], n[1]) }; };
  const S1 = nor(P[1], P[2]), S2 = nor(P[2], P[3]), arb = [], q0 = 1.7, q1 = 4.6;
  const sebe = (x, z, r, i) => { const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const f = 0.86 + cenHash(p.getX(k) * 9 + i, p.getZ(k) * 7 + p.getY(k) * 5) * 0.26; p.setXYZ(k, p.getX(k) * f, p.getY(k) * f * 0.95, p.getZ(k) * f); } g.computeVertexNormals(); xform(g, x, T(x, z) + A + r * 0.72, z, i); B.vcol.add(colorize(g, ['#5b7a2c', '#6d8a34', '#4d6c28', '#7b8f3a'][i % 4])); };
  for (const [S, s0, s1] of [[S1, 1.5, S1.L - 3.5], [S1, S1.L - 1, S1.L + 0.4], [S2, 0.4, S2.L * 0.52], [S2, S2.L * 0.52 + 2.4, S2.L - 1.2]]) {
    const Q = [S.at(s0, q0), S.at(s1, q0), S.at(s1, q1), S.at(s0, q1)]; if (s1 - s0 > 1) { chanCosta(F0, Q, herba, A + 0.05, 10, 2); for (const [a, b] of [[Q[0], Q[1]], [Q[1], Q[2]], [Q[2], Q[3]], [Q[3], Q[0]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = boxGeo(L + 0.12, 0.16, 0.12), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; xform(g, x, T(x, z) + A + 0.05, z, -Math.atan2(b[1] - a[1], b[0] - a[0])); B.concrete.add(g); } }
    if (s1 - s0 < 5) continue; const n = Math.max(1, Math.round((s1 - s0) / 6.2)), d = (s1 - s0) / n;
    for (let k = 0; k < n; k++) { const c = s0 + (k + 0.5) * d; arb.push(S.at(c, 3.1)); for (const g of [-1, 1]) for (let j = 0; j < 3; j++) { const [x, z] = S.at(c + g * (1.05 + j * 0.72), 3.75); sebe(x, z, 0.52 + cenHash(k, j, g + 3) * 0.1, k * 6 + j + (g > 0 ? 3 : 0)); } for (const g of [-1, 1]) { const [x, z] = S.at(c + g * 1.8, 3.75); addOBB(x, z, 1.1, 0.4, S.yaw, 1, 'sebe', T(x, z) - 0.2); } }
    // bancos de madeira mirando á explanada
    for (let k = 0; k < n; k++) { const [x, z] = S.at(s0 + (k + 0.5) * d, q1 + 0.75); bench(B, x, T(x, z) + A, z, S.yaw); addOBB(x, z, 0.9, 0.25, S.yaw, 0.7, 'banco', T(x, z) - 0.2); G.seats.push({ x, z, yaw: S.yaw, y: T(x, z) + A, sit: true }); }
  }
  carudePlatanos(scene, arb);
  // árbores pequenas arredor da explanada: tres copas redondas escuras e as demais claras
  const I = carudeBorde(1.5), W = nor(I[5], I[6]), N = nor(I[7], I[0]), redonda = [], claras = [];
  for (let k = 0; k < 5; k++) (k % 2 ? claras : redonda).push(W.at((k + 0.6) * W.L / 5.3, 0)); for (let k = 0; k < 5; k++) (k === 2 ? redonda : claras).push(N.at((k + 0.5) * N.L / 5, 0));
  redonda.push([-519, 929]); centroMagnolios(scene, redonda);
  claras.forEach(([x, z], i) => { const y = T(x, z) + A, g = new THREE.CylinderGeometry(0.07, 0.1, 2.3, 6); xform(g, x, y + 1.1, z); B.vcol.add(colorize(g, '#6f6350')); for (let j = 0; j < 5; j++) { const a = j * 1.257, f = new THREE.IcosahedronGeometry(0.55 + cenHash(i, j) * 0.2, 1); f.scale(1, 0.6, 1); xform(f, x + Math.cos(a) * 0.62, y + 2.45 + cenHash(i, j, 2) * 0.35, z + Math.sin(a) * 0.62, a); B.vcol.add(colorize(f, ['#7f8f36', '#93983c', '#6c8430'][(i + j) % 3])); } addCircCol(x, z, 0.15, 2.4, 'arbore', y - 1); });
  // farois dobres e papeleiras
  for (const [x, z] of [W.at(W.L * 0.28, 1.6), W.at(W.L * 0.72, 1.6), N.at(N.L * 0.3, 1.8), N.at(N.L * 0.72, 1.8), S1.at(S1.L * 0.6, 7.6), S2.at(S2.L * 0.5, 8)]) { const y = T(x, z) + A, p = new THREE.CylinderGeometry(0.05, 0.08, 4.4, 8); xform(p, x, y + 2.2, z); B.metal.add(p); const b = boxGeo(1.1, 0.06, 0.06); xform(b, x, y + 4.2, z, W.yaw); B.metal.add(b);
    for (const s of [-0.5, 0.5]) { const lx = x + Math.cos(W.yaw) * s, lz = z - Math.sin(W.yaw) * s, g = new THREE.CylinderGeometry(0.16, 0.13, 0.42, 10); xform(g, lx, y + 4.45, lz); cen.add(g); const t = new THREE.CylinderGeometry(0.2, 0.2, 0.06, 10); xform(t, lx, y + 4.7, lz); B.metal.add(t); } pushLamp({ x, y: y + 4.4, z }); addCircCol(x, z, 0.12, 4.5, 'farola', y - 1);
    const c = new THREE.CylinderGeometry(0.22, 0.2, 0.8, 10); xform(c, x + 0.7, y + 0.42, z + 0.3); B.metalDark.add(c); addCircCol(x + 0.7, z + 0.3, 0.22, 0.9, 'papeleira', y - 0.2); }
  // colectores e sinal de paso de peóns no borde da estrada
  for (let k = 0; k < 3; k++) { const [x, z] = S2.at(S2.L * 0.62 + k * 1.5, -1.3), y = T(x, z), g = boxGeo(1.25, 1.35, 1.1); xform(g, x, y + 0.75, z, S2.yaw); B.vcol.add(colorize(g, '#4a4e50')); const l = boxGeo(1.3, 0.25, 1.15); xform(l, x, y + 1.5, z, S2.yaw); B.vcol.add(colorize(l, k === 2 ? '#c9a22c' : '#33383a')); addOBB(x, z, 0.65, 0.58, S2.yaw, 1.7, 'colector', y - 0.1); }
  { const [x, z] = S1.at(S1.L - 2.2, 0.35), y = T(x, z) + A, c = cnv(128, 128), q = c.getContext('2d'); q.fillStyle = '#1f5fa8'; q.fillRect(0, 0, 128, 128); q.fillStyle = '#fff'; q.beginPath(); q.moveTo(64, 14); q.lineTo(116, 112); q.lineTo(12, 112); q.fill(); q.fillStyle = '#16181a'; q.beginPath(); q.arc(66, 44, 7, 0, 7); q.fill(); q.lineWidth = 8; q.strokeStyle = '#16181a'; q.beginPath(); q.moveTo(66, 52); q.lineTo(62, 76); q.lineTo(50, 98); q.moveTo(62, 76); q.lineTo(76, 98); q.moveTo(48, 68); q.lineTo(66, 58); q.lineTo(80, 70); q.stroke();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), std({ map: toTex(c, false), roughness: 0.5, side: THREE.DoubleSide })); m.position.set(x, y + 2.35, z); m.rotation.y = Math.atan2(-S1.u[0], -S1.u[1]); scene.add(m); const p = new THREE.CylinderGeometry(0.035, 0.035, 2.7, 6); xform(p, x, y + 1.3, z); B.metal.add(p); addCircCol(x, z, 0.08, 2.7, 'sinal', y - 0.2); }
  // aparcadoiro: en liña xunto á estrada e á rúa das casas, en batería diante das galerías
  const liña = (S, d, a, b, paso, g = 0) => { for (let s = a; s <= b; s += paso) { const [x, z] = S.at(s, d); G.parking.push({ x, z, yaw: Math.atan2(S.u[0], S.u[1]) + g }); } };
  liña(S1, -1.25, 3, S1.L - 5, 5.6, Math.PI * 0); liña(S2, -1.25, 3.5, S2.L * 0.45, 5.6); liña(nor(P[5], P[6]), -1.2, 3, nor(P[5], P[6]).L - 3, 5.6);
  chanRua.build(scene); lo.build(scene); herba.build(scene); cen.build(scene);
}
/* tellado alto con xanelas das galerías e ático ocre do edificio de pedra */
function carudeTellados(B) {
  const C = CARUDE.casa, marco = (b, a, c) => { const e = G.buildingsList.find(q => q.poly === b.p), f = centroPlano().find(q => q.b === b && q.F); if (!e || !f) return null; const L = Math.hypot(c[0] - a[0], c[1] - a[1]), ux = (c[0] - a[0]) / L, uz = (c[1] - a[1]) / L, ox = -uz, oz = ux; // u de esquerda a dereita visto de fóra, d cara a dentro
    const M = new THREE.Matrix4().set(ux, 0, ox, a[0], 0, 1, 0, e.y0 + e.H, uz, 0, oz, a[1], 0, 0, 0, 1); return { L, add: (g, bat, cor) => { g.applyMatrix4(M); if (typeof relRigid === 'function') relRigid(g, f.m[0], f.m[1]); B[bat].add(cor ? colorize(g, cor) : g); } }; };
  const caixa = (w, h, d, u, y, z, rx = 0) => { const g = boxGeo(w, h, d); if (rx) g.rotateX(rx); g.translate(u, y, z); return g; };
  // auga inclinada: de (y0, z0) a (y1, z1), con z negativo cara a dentro
  const auga = (u0, u1, y0, z0, y1, z1, r0 = 0, r1 = 0) => { const g = new THREE.BufferGeometry(), n = Math.hypot(y1 - y0, z1 - z0) / 4; g.setAttribute('position', new THREE.Float32BufferAttribute([u0, y0, z0, u1, y0, z0, u1 - r1, y1, z1, u0 + r0, y1, z1], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([u0 / 4, 0, u1 / 4, 0, (u1 - r1) / 4, n, (u0 + r0) / 4, n], 2)); g.setIndex(z0 > z1 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]); g.computeVertexNormals(); return g; };
  const empena = (u, s, y, z0, z1, zc) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([u, 0, z0, u, 0, z1, u, y, zc], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2)); g.setIndex(s > 0 ? [0, 1, 2] : [0, 2, 1]); g.computeVertexNormals(); return g; };
  if (C.galerias) { const m = marco(C.galerias, [-547.9, 932.8], [-540.3, 918.5]); if (m) { const L = m.L, h = 4.9, zc = -6.2, z1 = -12.4; m.add(auga(-0.2, L + 0.2, -0.1, 0.5, h, zc), 'tile'); m.add(auga(-0.2, L + 0.2, -0.1, z1, h, zc), 'tile'); m.add(empena(0, -1, h, 0, z1, zc), 'vcol', '#8d8c86'); m.add(empena(L, 1, h, 0, z1, zc), 'vcol', '#8d8c86');
    const inc = Math.atan2(h, 6.7); for (let k = 0; k < 5; k++) { const u = (k + 0.5) * L / 5, z = -1.6, y = (0.5 - z) / 6.7 * h - 0.05; m.add(caixa(1, 1.4, 0.12, u, y, z, inc - Math.PI / 2), 'vcol', '#23282c'); }
    for (const [u, z] of [[L * 0.25, -7.2], [L * 0.7, -5.6]]) { m.add(caixa(0.8, 1.7, 0.6, u, h, z), 'vcol', '#b9b4a8'); m.add(caixa(1, 0.12, 0.8, u, h + 0.9, z), 'vcol', '#6b675f'); } } }
  if (C.pedra) { const m = marco(C.pedra, [-555.7, 947.7], [-547.9, 932.8]); if (m) { const L = m.L; // augas nos extremos e ático recuado no medio
    m.add(auga(-0.1, L * 0.3, -0.05, 0.4, 2.5, -2.2), 'tile'); m.add(auga(L * 0.78, L + 0.1, -0.05, 0.4, 2.5, -2.2), 'tile'); m.add(caixa(L, 2.5, 7.5, L / 2, 1.25, -6), 'vcol', '#c08a34'); m.add(caixa(L + 0.4, 0.16, 8.3, L / 2, 2.55, -5.9), 'vcol', '#8a5a40');
    for (const [a, b] of [[0, L * 0.3], [L * 0.78, L]]) { m.add(caixa(0.1, 2.4, 2.3, a + 0.05, 1.2, -1.1), 'vcol', '#c08a34'); m.add(caixa(0.1, 2.4, 2.3, b - 0.05, 1.2, -1.1), 'vcol', '#c08a34'); const u = (a + b) / 2; m.add(caixa(0.95, 1.3, 0.12, u, 1.2, -0.95, Math.atan2(2.55, 2.6) - Math.PI / 2), 'vcol', '#23282c'); }
    for (let u = L * 0.36; u < L * 0.76; u += 2.1) m.add(caixa(1.3, 1.8, 0.08, u, 1.1, -2.22), 'vcol', '#2c3236'); m.add(caixa(L * 0.48, 0.5, 0.12, L * 0.54, 0.25, 0), 'vcol', '#b7afa1'); m.add(caixa(L * 0.48, 0.05, 0.05, L * 0.54, 0.85, 0), 'metalDark');
    m.add(caixa(1, 2, 0.8, L * 0.62, 3.4, -4), 'vcol', '#d8d2c4'); } }
}
