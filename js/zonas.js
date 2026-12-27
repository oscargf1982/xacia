'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Rúa dos Abeledos
   As súas casas son as do Catastro, como no resto da vila (js/city.js).
   Ata a versión 79 era unha rúa en ruínas inventada para o xogo antigo.
   ========================================================== */
const ABEL = { pts: [[-338, 132], [-357, 112], [-378, 95], [-417, 67], [-531, 5], [-539, -1], [-584, -36], [-604, -48]], half: 24,
  // as ruínas gastaban estas tiradas do azar: sen elas cambiarían as casas e as árbores do resto da vila
  azar: q => q === 'low' ? 104060 : 106872, dado: mulberry32(1467), zonas: [] };
function corridorPoly(pts, w) {
  const L = [], Rt = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
    L.push([pts[i][0] + nx * w, pts[i][1] + nz * w]); Rt.push([pts[i][0] - nx * w, pts[i][1] - nz * w]);
  }
  return L.concat(Rt.reverse());
}
function zonasLandmarks() {
  // en tramos para que o polígono non se cruce consigo mesmo
  for (let i = 0; i < ABEL.pts.length - 1; i++) { const P = corridorPoly([ABEL.pts[i], ABEL.pts[i + 1]], ABEL.half); reserve(P); ABEL.zonas.push(P); (G.noTrees = G.noTrees || []).push(P); }
  G.namedZones.push({ n: 'Rúa dos Abeledos', p: corridorPoly(ABEL.pts, 14) });
}
const enAbeledos = (x, z) => ABEL.zonas.some(q => inPoly(x, z, q));

/* ---------- casas con foto, polo número do portal: o que cambia do deseño que lles tocaría (js/casas.js) ----------
   pisos: de abaixo arriba; 'corredor' é o balcón cuberto de madeira. voo: metros que saen os andares sobre a rúa.
   zocalo: cor da franxa baixa; med: [muro, cor] da medianeira que asoma. */
const ABEL_CASAS = (() => {
  const cal = (cor, pisos, o) => Object.assign({ fam: 'encalada', muro: 'cal', cor, baixoMuro: 'cal', baixoCor: cor, pisos, imposta: false, esq: false, segunda: null, saca: null, patr: 'todos', banda: false, corn: 0.36, mar: '#b9b4a8' }, o), rexa = o => Object.assign({ fam: 'sesenta', ww: 3.1 }, o);
  return {
    // á dereita, cara ao norte
    4: cal('#c9c4b6', ['fiestra'], { baixoMuro: 'cachote', baixoCor: '#8c8474' }),
    6: cal('#a59a84', ['galeria'], { galeria: 2, baixoMuro: 'pedra', baixoCor: '#a0957c', acPorta: 0, voo: 0.35, mar: '#8f8d86' }),
    8: cal('#b7b3a8', ['galeria', 'galeria'], { galeria: 1, baixoCor: '#c8b47e', zocalo: '#5a2f28', acPorta: 0, mar: '#a8a69e' }),
    10: cal('#c4beb0', ['galeria'], { galeria: 0 }),
    12: cal('#a9a59b', ['persiana'], rexa({ voo: 0.75, soAlto: 1, mar: '#8f8c84', rail: 1 })),
    18: cal('#b5a88e', ['corredor'], { madeira: '#5c4334', baixoMuro: 'cachote', baixoCor: '#99907e', acPorta: 0, mar: '#6b5446' }),
    20: cal('#c9c8c2', ['fiestra', 'fiestra', 'galeria'], { galeria: 1, med: ['ladrillo', '#bd9078'], acPorta: 0 }),
    22: cal('#a8916a', ['persiana', 'galeria'], rexa({ muro: 'ladrillo', cor: '#a8916a', galeria: 1, baixoCor: '#c2ab7e', med: ['ladrillo', '#bd9078'] })),
    24: cal('#c0bbae', ['fiestra'], { baixoCor: '#a8a08e', acPorta: 5, zocalo: '#878175' }),
    26: cal('#bfc4c5', ['persiana', 'persiana', 'persiana', 'persiana', 'galeria'], rexa({ muro: 'azulexo', galeria: 1, voo: 0.5, esq: true, mar: '#a5705c', baixoCor: '#a9abab', acPorta: 7, med: ['cal', '#c6c5bf'], corn: 0.25 })),
    28: cal('#d2cfc6', ['galeria'], { galeria: 0 }),
    30: cal('#c9bcaa', ['fiestra'], { voo: 0.6, saca: 'miradoiro', patr: 'laterais', galeria: 0, baixoCor: '#d3cec4', acPorta: 0, variante: 1 }),
    32: cal('#d6d2c8', ['corredor'], { madeira: '#5b352b', zocalo: '#c28560', acPorta: 0, mar: '#6a463a' }),
    34: cal('#c3bdb0', ['galeria'], { galeria: 1, mar: '#8f9395', acPorta: 6 }),
    38: cal('#c3b48f', ['corredor'], { madeira: '#b0792f', acPorta: 6, baixoMuro: 'cachote', baixoCor: '#a0967f', mar: '#8a6236' }),
    40: cal('#cfcac0', ['contras'], { acento: 1, acPorta: 1 }),
    42: cal('#d4d1c9', ['galeria'], { galeria: 0 }),
    44: cal('#cbc6bb', ['fiestra'], { zocalo: '#9a968c' }),
    46: cal('#d5d2ca', ['galeria'], { galeria: 0, acPorta: 3, zocalo: '#96999c' }),
    48: cal('#a39c8c', ['balcon', 'galeria'], { muro: 'pedra', galeria: 0, voo2: 0.4, baixoCor: '#b4b0a6', rail: 1, mar: '#7e4a3c', acPorta: 5 }),
    50: cal('#d3d1ca', ['galeria'], { galeria: 0, acPorta: 3, zocalo: '#9da0a2' }),
    52: cal('#d8d6d0', ['pequena'], { voo: 0.55, zocalo: '#a0897a', mar: '#80503f', acPorta: 4 }),
    54: cal('#bcab8c', ['fiestra'], { baixoMuro: 'cachote', baixoCor: '#a1937a', acPorta: 0 }),
    56: cal('#d0ccc2', ['fiestra'], { acPorta: 4 }),
    60: cal('#d2cfc7', ['galeria'], { galeria: 2 }),
    62: cal('#aeaca6', ['persiana', 'persiana', 'persiana'], rexa({ saca: 'miradoiro', patr: 'laterais', galeria: 1, med: ['cal', '#9c9b96'], voo: 0.45, mar: '#97958f' })),
    // á esquerda, cara ao sur
    3: cal('#a9aaa6', ['persiana'], rexa({ med: ['cal', '#8d908c'], rail: 1, saca: 'balconada', patr: 'alterna' })),
    5: cal('#d6d5d1', ['fiestra'], { zocalo: '#a85a4c', acPorta: 2 }),
    7: cal('#d6d5d1', ['balcon'], { zocalo: '#a85a4c', acPorta: 2, rail: 1 }),
    9: cal('#cbbb98', ['persiana'], rexa({ saca: 'miradoiro', patr: 'alterna', galeria: 1, mar: '#b88a58', med: ['cal', '#c48f74'], baixoCor: '#cbbf9f', acPorta: 4 })),
    11: { cor: '#a7a9a9', muro: 'bloque', acento: 5 },
    13: cal('#bda684', ['balcon'], { baixoCor: '#b7ac97', rail: 1, mar: '#a89a82' }),
    15: cal('#cbc6ba', ['balcon'], { rail: 0, acPorta: 0 }),
    19: cal('#c4b89e', ['fiestra'], { zocalo: '#99917f' }),
    21: cal('#c9c5ba', ['fiestra', 'galeria'], { galeria: 0 }),
    29: cal('#a9a9a4', ['fiestra'], { muro: 'pedra', cor: '#a9a9a4', baixoMuro: 'pedra', baixoCor: '#a9a9a4', mar: '#b5b4ae', acPorta: 5 }),
    37: cal('#a3a29c', ['persiana', 'persiana'], rexa({ rail: 1, med: ['cal', '#a3a29c'] })),
    41: cal('#d3b69c', ['corredor'], { madeira: '#dedcd5', acPorta: 5, zocalo: '#b79a82' }),
    43: cal('#b58a72', ['balcon'], { rail: 1, mar: '#8a5a48' }),
  };
})();
/* centro de cada unha no plano (os portais do Catastro non sempre caen na casa que dá á rúa) */
const ABEL_PORTAL = { 3: [[-342.4, 132.7], [-347.6, 133.4]], 5: [[-352.8, 125.1]], 7: [[-356.2, 122.3]], 9: [[-361.2, 114.5], [-366.8, 124.4]], 11: [[-378.4, 117.1]], 13: [[-379.1, 106.5]], 15: [[-381.1, 98.8]], 19: [[-389.2, 101.7]], 21: [[-393, 98.1]], 29: [[-415.5, 73], [-420, 80.3]], 37: [[-445.3, 66]], 41: [[-456, 57.8]], 43: [[-463.2, 55.8]],
  4: [[-334.9, 116.4]], 6: [[-337.4, 115]], 8: [[-340.2, 112.7]], 10: [[-342.5, 109.7]], 12: [[-344.2, 105.8]], 18: [[-356.1, 95.6]], 20: [[-360.1, 91.6]], 22: [[-361.1, 84.7]], 24: [[-365.9, 84.3]], 26: [[-367.2, 77.3]], 28: [[-374.4, 77.3]], 30: [[-381.7, 77.6]], 32: [[-387, 74.5]], 34: [[-389.7, 69.3]], 38: [[-400.1, 63.4]], 40: [[-402.8, 62.1]], 42: [[-405, 59.5]], 44: [[-408.9, 59]],
  46: [[-413.8, 55.9]], 48: [[-418.8, 52.9]], 50: [[-427.5, 56.1], [-423.8, 49.3]], 52: [[-429.2, 46.5]], 54: [[-429, 39.5]], 56: [[-436.8, 43.5]], 60: [[-444.6, 39]], 62: [[-451.9, 36.5]] };
/* deseño da casa do portal n; as demais da rúa quedan co aire das de arredor (CASAS.refs) */
function abelCasa(D, x, z) {
  const n = Object.keys(ABEL_PORTAL).find(k => ABEL_PORTAL[k].some(q => Math.hypot(q[0] - x, q[1] - z) < 0.6)), c = ABEL_CASAS[n]; if (!c) return; const { pisos, ...o } = c; Object.assign(D, o);
  if (pisos) D.pisos = Array.from({ length: D.n }, (_, i) => i === D.n - 1 ? pisos[pisos.length - 1] : pisos[Math.min(i, pisos.length - 1)]);
}

/* ---------- a rúa: liñas brancas, árbores redondas, farois negros e aparcamento á esquerda ---------- */
function buildAbeledos(B, scene) {
  const rs = ROADS.filter(r => r.abel); if (!rs.length) return;
  const P = []; for (const r of rs) for (const q of r.pts) if (!P.length || Math.hypot(q[0] - P[P.length - 1][0], q[1] - P[P.length - 1][1]) > 0.1) P.push(q);
  let L = 0; const cum = P.map((q, i) => L += i ? Math.hypot(q[0] - P[i - 1][0], q[1] - P[i - 1][1]) : 0), V = { pts: P, cum, len: L };
  const en = (s, d) => { const p = roadPoint(V, s); return [p.x - p.uz * d, p.z + p.ux * d, Math.atan2(p.ux, p.uz)]; };   // d: cara á dereita segundo se circula
  const ap = [[43, 73], [92, 106], [128, 164], [214, 238], [264, 296]], hw = rs[0].hw, cruce = s => s > 240 && s < 262;
  const pinta = new Batch(std({ color: 0xd9d9d3, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), { cast: false });
  const raia = (a, b, d, w = 0.11) => { const q = []; for (let s = a; s < b; s += 1.5) q.push(en(s, d).slice(0, 2)); q.push(en(b, d).slice(0, 2)); pinta.add(ribbon(q, w, { step: 1.5, vScale: 4, yFn: surfY, yOff: 0.068, miter: true })); };
  for (const [a, b] of [[7, 240], [262, L - 8]]) raia(a, b, hw - 0.22);
  let s0 = 7; for (const [a, b] of [...ap, [L - 8, L - 8]]) { for (const [c, d] of cruce(s0) || s0 < 240 && a > 262 ? [[s0, 240], [262, a]] : [[s0, a]]) if (d - c > 1) raia(c, d, 0.22 - hw); for (let s = a; s + 1 < b; s += 2) raia(s, s + 1, -0.62); s0 = b; }
  pinta.build(scene);
  for (const [a, b] of ap) for (let s = a + 3, i = 0; s < b - 2; s += 5.6, i++) if (cenHash(i, a, 61) < 0.62) { const [x, z, yaw] = en(s, 0.98 - hw); G.parking.push({ x, z, yaw }); }
  // muro vello do 14, coa hedra que rube pola casa do balcón de madeira
  { const h = 2.7, muro = [], a = 35, b = 45.6; for (let s = a; s < b - 0.1; s += (b - a) / 6) { const p = en(s, 4), q = en(s + (b - a) / 6, 4), l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2, ry = -Math.atan2(q[1] - p[1], q[0] - p[0]), g = boxGeo(l + 0.04, h + 1, 0.28, [2.4, 2.4]), y = terrainH(x, z); xform(g, x, y + h / 2 - 0.5, z, ry); muro.push(g); const t = boxGeo(l + 0.06, 0.1, 0.4); xform(t, x, y + h + 0.04, z, ry); B.vcol.add(colorize(t, '#8b867a')); addOBB(x, z, l / 2, 0.16, ry, y + h, 'muro', y - 1); }
    const M = new Batch(std({ map: TEX.stone, color: 0x9a9484, roughness: 1 })); for (const g of muro) M.add(g); M.build(scene);
    const c = new THREE.Color(); for (let i = 0; i < 46; i++) { const u = cenHash(i, 1, 71), v = cenHash(i, 2, 71), alto = 2.2 + 3.1 * Math.pow(v, 0.8), s = 45.3 - 1.1 * cenHash(i, 5, 71) - (alto < 3.2 ? u * 7 * (1 - v) : 0), [x, z] = en(s, 4.1 + u * 4.2 * (alto > 3.2 ? 1 : 0.1)); c.setHSL(0.2 + cenHash(i, 3, 71) * 0.07, 0.4, 0.17 + cenHash(i, 4, 71) * 0.09).convertSRGBToLinear(); arbore('mata', x, terrainH(x, z) + alto - 0.5, z, 0.5 + u * 0.18, i, c); } }
  const luz = new Batch(nightMat(std({ color: 0xe9e2cc, emissive: 0xffd9a0, emissiveIntensity: 0, roughness: 0.5 }), 0, 1.4), { cast: false });
  const livre = (x, z) => !inRoad(x, z, 0);
  for (const [s, d] of [[16, -1], [39, -1], [62, 1], [88, -1], [116, 1], [146, 1], [178, -1], [208, 1], [232, -1], [272, 1], [300, -1]]) { const [x, z] = en(s, d * (hw + 0.24)); if (!livre(x, z)) continue; const y = groundH(x, z); vellaFarol(B, luz, x, y, z); G.lamps.push({ x, y: y + 4.15, z }); addCircCol(x, z, 0.16, 4.5, 'farola'); }
  luz.build(scene);
  const c = new THREE.Color(); for (const s of [21, 33, 41, 76, 83, 90, 108, 126]) { const [x, z] = en(s, -hw - 0.3); if (!livre(x, z)) continue; const y = groundH(x, z), k = 0.42 + cenHash(s, 7) * 0.08; c.setHSL(0.25 + cenHash(s, 2) * 0.04, 0.42, 0.2 + cenHash(s, 3) * 0.05).convertSRGBToLinear(); arbore('magnoliza', x, y, z, k, s, c); addCircCol(x, z, 0.14, 3.2, 'árbore'); }
}
