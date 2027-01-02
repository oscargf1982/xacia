'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · o camiño de Vilanova
   O paseo de toda a vida a carón do Cabe: de Vilanova ao campo de golf e, polo camiño de Ribas Altas, ata a área recreativa de Ribasaltas.
   O trazado, o río, as casas e o contorno do campo de golf saen do mapa (js/ribas.js). As beiras de terra, os bancos, os valados, os letreiros,
   o reparto dos hoyos e a terraza do restaurante son proposta do xogo. A xente é inventada e só existe preto da cámara.
   ========================================================== */
const VILA = {
  paso: 2, P: [], s: 0, on: false, C: null, fala: 4,
  // por onde vai, de cruce en cruce
  fitos: [[384.4, -930.2], [184.9, -1617.5], [322.2, -2078.4], [595.1, -2723.9], [886.6, -2652.3], [914.5, -2647.2], [1029.8, -2656.8], [1079.5, -2686.8], [1098, -2696.3], [1122.2, -2744], [1130.3, -2783.4], [1119.3, -2952.7]],
  golf: [[391, -3097], [376, -3021], [373, -2890], [536, -2841], [542, -2852], [532, -2805], [570, -2787], [564, -2821], [568, -2882], [547, -2940], [541, -2968], [563, -2980], [559, -3020], [502, -3083], [476, -3052]],
  // cada hoyo: saída, bandeira e raio do green
  hoyos: [[545, -2822, 505, -2872, 7], [492, -2866, 412, -2893, 8], [400, -2905, 404, -2965, 7], [416, -2972, 470, -2925, 8], [482, -2915, 532, -2925, 7], [528, -2940, 458, -2985, 8], [446, -2990, 410, -3045, 7], [424, -3050, 495, -3040, 8]],
  terraza: { F: makeFrame(549.5, -2759.5, Math.atan2(27.4, 11.9)), L: 29, W: 7.5 },      // F: u ao longo da casa, v cara ao campo de golf (negativo)
};
{ const t = VILA.terraza; t.pt = (u, v) => { const l = Math.hypot(11.9, 27.4), ux = 11.9 / l, uz = -27.4 / l; return [549.5 + ux * u + uz * v, -2759.5 + uz * u - ux * v]; }; t.P = [[1, 0.3], [t.L, 0.3], [t.L, t.W], [1, t.W]].map(q => t.pt(...q)); t.ry = Math.atan2(27.4, 11.9); }

/* ---------- o camiño: un punto cada dous metros, sen picos nas curvas ---------- */
function vilaTraza() {
  const V = VILA, L = [], e = (q, p) => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) < 1.5;
  for (let i = 1; i < V.fitos.length; i++) { const a = V.fitos[i - 1], b = V.fitos[i]; let P = null; for (const r of OSM.roads) { if (r.norte !== 2) continue; const u = r.p[0], w = r.p[r.p.length - 1]; if (e(u, a) && e(w, b)) P = r.p; else if (e(u, b) && e(w, a)) P = r.p.slice().reverse(); } if (!P) { console.warn('camiño de Vilanova: falta o treito', i); return; } for (const q of P.slice(i > 1 ? 1 : 3)) L.push({ x: q[0], z: q[1] }); }
  const A = []; let falta = 0; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], l = Math.hypot(b.x - a.x, b.z - a.z); for (; falta < l; falta += V.paso) A.push([lerp(a.x, b.x, falta / l), lerp(a.z, b.z, falta / l)]); falta -= l; }
  V.P = A.map((q, i) => { let x = 0, z = 0, n = 0; for (let k = -2; k <= 2; k++) { const e = A[clamp(i + k, 0, A.length - 1)]; x += e[0]; z += e[1]; n++; } return { x: x / n, z: z / n }; });
  V.P.forEach((p, i) => { const a = V.P[Math.max(0, i - 1)], b = V.P[Math.min(A.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, r = nearRoad(p.x, p.z, q => q.type === 'car').r; p.ux = (b.x - a.x) / l; p.uz = (b.z - a.z) / l; p.hw = r ? r.hw : 2.5; });
  V.len = (A.length - 1) * V.paso; const q = vilaAt(300); V.chegada = { x: q.x, z: q.z, yaw: Math.atan2(q.ux, q.uz) };
}
/* punto do camiño: metro s, d metros á esquerda (río) se é negativo */
function vilaAt(s, d = 0) { const P = VILA.P, f = clamp(s / VILA.paso, 0, P.length - 1.001), i = Math.floor(f), k = f - i, a = P[i], b = P[i + 1], ux = lerp(a.ux, b.ux, k), uz = lerp(a.uz, b.uz, k); return { x: lerp(a.x, b.x, k) - uz * d, z: lerp(a.z, b.z, k) + ux * d, ux, uz, hw: a.hw, i }; }

/* antes das árbores: o que non se pode plantar e os nomes dos sitios */
function vilaPrepara() {
  const V = VILA; vilaTraza(); G.noTrees = (G.noTrees || []).concat([V.terraza.P]);
  for (const [a, b, c, d, r] of V.hoyos) { const l = Math.hypot(c - a, d - b), ux = (c - a) / l, uz = (d - b) / l, w = 8; G.noTrees.push([[a - uz * w, b + ux * w], [a + uz * w, b - ux * w], [c + ux * r + uz * w, d + uz * r - ux * w], [c + ux * r - uz * w, d + uz * r + ux * w]]); }
  G.namedZones.push({ n: 'Restaurante do campo de golf', p: [[541, -2753], [552, -2748], [588, -2750], [584, -2790], [560, -2792]] }, { n: 'Campo de golf Río Cabe', p: V.golf });
}
/* a ribeira entre o camiño e o río: amieiros, salgueiros e freixos */
function vilaArbores(pon, k, libre) {
  const V = VILA; if (!V.P.length) return; for (let s = 40; s < V.len; s += 7) { const a = vilaAt(s); if (a.z < -2690 || R() > 0.45 + k * 0.5) { continue; } const d = a.hw + RR(3.2, 22), q = vilaAt(s + RR(-3, 3), -d), rio = riverDistRaw(q.x, q.z); if (rio > 400 || rio < RIVER_HW + 3 || !libre(q.x, q.z) || G.noTrees.some(z => inPoly(q.x, q.z, z))) continue; pon(q.x, q.z, RR(0.75, 1.3), 'rio'); }
}

/* ---------- o que se constrúe ---------- */
const vilaLibre = (x, z, r) => !collideCircle({ x, z }, r, groundH(x, z) + 0.3, {}) && !inRoad(x, z, 0.15);
function vilaLetreiro(B, x, z, ry, L) {
  const pon = obraPon(RD.W), h = 1.25 + L.length * 0.5; for (const e of [-1.35, 1.35]) pon(B.vcol, obraCaixa(0.13, h, 0.13, e, h / 2, 0), x, z, '#5a3d22', ry); pon(B.vcol, obraCaixa(3.1, 0.07, 0.34, 0, h + 0.02, 0), x, z, '#4a3220', ry);
  L.forEach((t, i) => { const b = new Batch(std({ map: textTex(t, { w: 768, h: 120, bg: '#5b3b20', fg: '#f4e6c4', size: 58, border: '#c9a86a', font: 'Georgia, serif' }), roughness: 0.8 })); for (const e of [0, Math.PI]) { const g = new THREE.PlaneGeometry(2.56, 0.4); g.translate(0, h - 0.3 - i * 0.48, 0.045); g.rotateY(e); pon(b, g, x, z, null, ry); } pon(B.vcol, obraCaixa(2.6, 0.44, 0.07, 0, h - 0.3 - i * 0.48, 0), x, z, '#4e3721', ry); b.build(G.scene); });
  addOBB(x, z, 1.45, 0.12, ry, h, 'letreiro', groundH(x, z) - 0.2);
}
function* buildVilanova(B, scene) {
  const V = VILA; if (!V.P.length) return; const vila = _rng, asentos = G.asentos; _rng = mulberry32(2116); G.asentos = [];
  const L0 = [], chanPiso = (L, f) => { const b = new Batch(std({ vertexColors: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: f, polygonOffsetUnits: f }), { cast: false }); for (const g of L) b.add(g); b.build(scene); };
  // as beiras de terra pisada, unha por banda
  for (const e of [-1, 1]) { const w = e < 0 ? 1.1 : 0.7; let T = []; const pecha = () => { if (T.length > 2) L0.push(colorize(ribbon(T, w, { step: 2, yOff: 0.045 }), e < 0 ? '#a08a62' : '#8f8257')); T = []; };
    V.P.forEach((p, i) => { const q = vilaAt(i * V.paso, e * (p.hw + w / 2 - 0.04)), r = vilaAt(i * V.paso, e * (p.hw + w)); if (inRoad(r.x, r.z, 0.25)) pecha(); else T.push([q.x, q.z]); }); pecha(); }
  L0.push(colorize(ribbon([[571, -2713.5], [569, -2722], [560, -2738], [553, -2750], V.terraza.pt(1, 4)], 2.4, { step: 2, yOff: 0.05 }), '#a08a62')); chanPiso(L0, -1.5);
  // onde o río vai a carón, un valado de paus con portelos; cada tanto, un banco mirando á auga
  const perto = s => { let m = 1e9; for (let d = 3; d < 16; d++) { const q = vilaAt(s, -d); if (riverDistRaw(q.x, q.z) < RIVER_HW) { m = d; break; } } return m; }, pon = obraPon(RD.W); let banco = 60, n = 0;
  for (let s = 12, k = 0; s < V.len - 8; s += 2.4, k++) { const a = vilaAt(s + 1.2, -vilaAt(s).hw - 1.75), ry = Math.atan2(-a.uz, a.ux); if (perto(s) > 14 || k % 9 > 5 || !vilaLibre(a.x, a.z, 0.5)) continue; for (const e of [-1.2, 1.2]) pon(B.vcol, obraCaixa(0.11, 1, 0.11, e, 0.45, 0), a.x, a.z, '#6b4c2c', ry); for (const y of [0.45, 0.85]) pon(B.vcol, obraCaixa(2.42, 0.08, 0.07, 0, y, 0), a.x, a.z, '#7a5833', ry); addOBB(a.x, a.z, 1.22, 0.07, ry, 0.9, 'valado', groundH(a.x, a.z) - 0.1); }
  yield 'valado do camiño';
  for (let s = 60; s < V.len - 30; s += 4) { if (s < banco) continue; const a = vilaAt(s, -vilaAt(s).hw - 2.1); if (!vilaLibre(a.x, a.z, 1)) continue; ruBanco(B.vcol, a.x, a.z, Math.atan2(a.uz, -a.ux), n++); if (n % 2) { const q = vilaAt(s + 2.2, -vilaAt(s).hw - 2.2); if (vilaLibre(q.x, q.z, 0.4)) ruPapeleira(B.vcol, q.x, q.z, Math.atan2(a.uz, -a.ux)); } banco = s + 150; }
  for (const [s, L] of [[34, ['CAMIÑO DE VILANOVA', 'CAMPO DE GOLF · 2 km']], [V.len - 130, ['CAMIÑO DE RIBAS ALTAS', 'ÁREA RECREATIVA']]]) for (let d = 0; d < 40; d += 2) { const a = vilaAt(s + d, vilaAt(s + d).hw + 2.6); if (!vilaLibre(a.x, a.z, 1.5)) continue; vilaLetreiro(B, a.x, a.z, Math.atan2(-a.ux, -a.uz), L); break; }
  vilaLetreiro(B, 566, -2724, -0.89, ['CAMPO DE GOLF RÍO CABE', 'RESTAURANTE']); yield 'bancos do camiño';
  // o campo de golf: rúas de herba curta, greens, bunkers e bandeiras
  const L = [], chan = (x, z, a, b, rot, cor, y) => { const g = new THREE.CircleGeometry(1, 26, 0, PI2), p = g.attributes.position, c = Math.cos(rot), s = Math.sin(rot); for (let i = 0; i < p.count; i++) { const u = p.getX(i) * a * (1 + 0.09 * Math.sin(Math.atan2(p.getY(i), p.getX(i)) * 3 + x)), v = p.getY(i) * b, X = x + u * c + v * s, Z = z - u * s + v * c; p.setXYZ(i, X, terrainH(X, Z) + y, Z); } const q = g.index.array; for (let i = 0; i < q.length; i += 3) { const t = q[i + 1]; q[i + 1] = q[i + 2]; q[i + 2] = t; } g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < q.length; i += 3) { const t = q[i + 1]; q[i + 1] = q[i + 2]; q[i + 2] = t; } g.computeVertexNormals(); } L.push(colorize(g, cor)); };
  for (const [i, [a, b, c, d, r]] of V.hoyos.entries()) {
    const l = Math.hypot(c - a, d - b), ux = (c - a) / l, uz = (d - b) / l, rot = Math.atan2(-uz, ux); L.push(colorize(ribbon([[a + ux * 7, b + uz * 7], [c - ux * r * 0.8, d - uz * r * 0.8]], 13, { step: 4, yOff: 0.05 }), '#4f7a2c')); chan(a + ux * 7, b + uz * 7, 6.5, 6.5, rot, '#4f7a2c', 0.045);
    chan(c, d, r * 1.45, r * 1.25, rot, '#4a7628', 0.07); chan(c, d, r, r * 0.82, rot, '#66953a', 0.1); chan(a, b, 2.6, 1.7, rot, '#5c8a34', 0.08); for (const e of i % 3 ? [1] : [1, -1]) chan(c - ux * r * 0.3 - uz * e * (r * 1.75), d - uz * r * 0.3 + ux * e * (r * 1.75), 3.3, 2.1, rot + 0.5 * e, '#c9b888', 0.09);
    const y = [boxGeo(0.045, 2.2, 0.045), 0, 1.15, 0], f = new THREE.PlaneGeometry(0.6, 0.38), cor = ['#d3302f', '#f0d23c', '#f4f1ea'][i % 3]; pon(B.vcol, xform(...y), c + 1, d, '#f4f1ea', 0); f.translate(0.32, 2.03, 0); pon(B.vcol, f, c + 1, d, cor, 0.5); const g = new THREE.PlaneGeometry(0.6, 0.38); g.rotateY(Math.PI); g.translate(0.32, 2.03, -0.01); pon(B.vcol, g, c + 1, d, cor, 0.5);
    for (const e of [-1, 1]) pon(B.vcol, obraCaixa(0.16, 0.14, 0.16, 0, 0.12, 0), a - uz * e * 1.2, b + ux * e * 1.2, '#f4f1ea'); addCircCol(c + 1, d, 0.06, 2.2, 'bandeira', groundH(c, d) - 0.1);
  }
  chanPiso(L, -2); yield 'campo de golf';
  // a terraza do restaurante, cara ao campo: táboas, pérgola e mesas
  const T = V.terraza, tab = (u, v, w, h, d, y, cor, lote = B.vcol) => { const [x, z] = T.pt(u, v); pon(lote, obraCaixa(w, h, d, 0, y, 0), x, z, cor, T.ry); return [x, z]; };
  for (let i = 0; i < 24; i++) tab(1 + (i + 0.5) * (T.L - 1) / 24, T.W / 2 + 0.1, (T.L - 1) / 24 - 0.03, 0.1, T.W - 0.2, 0.03, i % 2 ? '#8a6a48' : '#80623f'); for (let i = 0; i < 6; i++) { const u = 1.6 + i * (T.L - 2.4) / 5, [x, z] = tab(u, 3.6, 0.15, 2.7, 0.15, 1.35, '#5a3d22'); addCircCol(x, z, 0.1, 2.7, 'poste', 0); tab(u, 1.9, 0.1, 0.16, 3.9, 2.75, '#5a3d22'); } for (let v = 0.5; v < 4; v += 0.55) tab((T.L + 1) / 2, v, T.L - 1, 0.07, 0.07, 2.87, '#6b4a2b');
  G.asentos = []; for (let i = 0; i < 5; i++) { const [x, z] = T.pt(3.6 + i * 5.6, 2); ruMesa(B.vcol, x, z, T.ry, 4, i, false); } for (let i = 0; i < 4; i++) { const [x, z] = T.pt(6.2 + i * 5.6, 5.7); ruMesa(B.vcol, x, z, T.ry + 0.6, 4, i + 1, true); }
  { const t = new Batch(std({ map: textTex('RESTAURANTE', { w: 768, h: 120, bg: '#3a2618', fg: '#f4e6c4', size: 74, font: 'Georgia, serif' }), roughness: 0.7 })), g = new THREE.PlaneGeometry(4.6, 0.72), [x, z] = T.pt(T.L / 2, 3.98); g.rotateY(Math.PI); g.translate(0, 3.2, 0); pon(t, g, x, z, null, T.ry); t.build(scene); for (const e of [-2.1, 2.1]) { const [a, b] = T.pt(T.L / 2 + e, 3.93); pon(B.vcol, obraCaixa(0.08, 0.9, 0.08, 0, 3.15, 0), a, b, '#3a2618', T.ry); } }
  V.mesas = G.asentos; G.asentos = asentos; _rng = vila; yield 'terraza do golf';
}

/* ---------- a xente do camiño ---------- */
const _vlB = (cor, ancho = 0.12) => (B, H, U) => { for (const s of [-1, 1]) U.pano('tea', cor, s * 1.45 - ancho, s * 1.45 + ancho, 0.93, 1.38, 0.013, { nu: 4, nv: 14 }); };
AD_TRAXES.corredor = _pz({ deporte: 1, curta: 1, manga: 'curta', baixo: 'curto', perna: 0.95, cara: { ancho: 1.0, queixada: 0.62, nariz: 1.08 }, pelo: { grosor: 0.01 }, barba: { grosor: 0.007, longa: 0.004 }, sola: '#f0f0f0' }, (B, H, U) => { GORRO.gorra(B, H, '#23262e', '#d8e04a'); _vlB('#f4f1ea')(B, H, U); });
AD_TRAXES.corredora = _pz({ deporte: 1, curta: 1, manga: 'curta', muller: 1, perna: 0.92, cara: { ancho: 0.97, queixada: 0.4, nariz: 0.9 }, pelo: { grosor: 0.013, raia: 0.01, trenza: 1 }, sola: '#f0f0f0' }, _vlB('#23262e'));
/* [que fai, sexo, maior, patrón, acompaña ao anterior] */
const VILA_XENTE = [
  ['corre', 0, 0, 'corredor'], ['anda', 1, 0], ['anda', 1, 0, null, 1], ['corre', 1, 0, 'corredora'], ['anda', 0, 1], ['anda', 1, 1, null, 1], ['corre', 1, 0], ['corre', 0, 0, null, 1], ['anda', 0, 0], ['mesa', 1, 0], ['mesa', 0, 0],
  ['anda', 0, 1], ['corre', 0, 0], ['anda', 1, 0], ['anda', 0, 0, null, 1], ['corre', 1, 0], ['anda', 1, 0], ['mesa', 0, 1], ['mesa', 1, 1]];
const VILA_DITOS = [['Hoxe chego ata o golf e volvo.', 'Hoy llego hasta el golf y vuelvo.'], ['Que ben se vai a carón do río!', '¡Qué bien se va pegado al río!'], ['Bo día para camiñar!', '¡Buen día para caminar!'], ['Imos ata Ribasaltas?', '¿Vamos hasta Ribasaltas?'], ['Mira que claro baixa o Cabe.', 'Mira qué claro baja el Cabe.']],
  VILA_CORRE = [['Veña, que xa queda pouco!', '¡Venga, que ya queda poco!'], ['Outro quilómetro máis!', '¡Otro kilómetro más!'], ['Paso, paso!', '¡Paso, paso!'], ['Ti nadando e eu correndo!', '¡Tú nadando y yo corriendo!']];
function* initVilanova(scene) {
  const V = VILA; if (!V.P.length) return; const vila = _rng; _rng = mulberry32(2117);
  // por cada banda, a cantos metros do eixo se pode camiñar sen dar cun poste, un muro ou unha árbore
  V.pasa = [-1, 1].map(e => { const A = V.P.map((p, i) => { for (const d of [0.55, 0.25, 0.95, -0.2, -0.55, -0.9, -1.3]) { const q = vilaAt(i * V.paso, e * (p.hw + d)); if (!collideCircle({ x: q.x, z: q.z }, 0.42, groundH(q.x, q.z) + 0.4, {})) return p.hw + d; } return p.hw - 1.3; }), m = A.map((v, i) => Math.min(v, A[i - 1] ?? v, A[i + 1] ?? v, A[i - 2] ?? v, A[i + 2] ?? v)); return m.map((v, i) => { let s = 0; for (let k = -2; k <= 2; k++) s += m[clamp(i + k, 0, m.length - 1)]; return s / 5; }); });
  const X = VILA_XENTE.slice(0, Q === 'low' ? 11 : Q === 'med' ? 15 : VILA_XENTE.length), C = V.C = new Crowd(scene, X.length), de = (a, i, k) => a[Math.floor(cenHash(i, k, 21) * a.length)]; let mesa = 0;
  X.forEach(([que, f, old, patron, par], i) => {
    const corre = que === 'corre', p = C.add({ state: 'vilanova', immune: true, female: !!f, old: !!old, scale: (f ? 0.95 : 1.02) + cenHash(i, 2, 5) * 0.05, que, colors: { skin: de(AD_PEL, i, 1), hair: old ? '#cfcfcf' : de(AD_PELO, i, 2), shirt: corre ? ['#e2483a', '#2f9bd0', '#f0c02e', '#e0578f', '#4bb36a'][i % 5] : de(ROUPA_CORES, i, 3), pants: corre ? ['#1c1e26', '#2b3350'][i % 2] : de(BAIXO_CORES, i, 4), shoe: corre ? '#e9e9e9' : de(ZAPATO_CORES, i, 5), sleeve: corre || cenHash(i, 6, 1) < 0.4 } });
    if (patron) p.patron = patron; p.corre = corre; p.xeito = XEITOS[corre ? 'correr' : old ? (f ? 'velliño' : 'costas') : ['normal', 'tranquilo', 'garboso', 'presa'][i % 4]]; p.ritmo = corre ? RR(2.75, 3.3) : (old ? 0.95 : 1.3) * RR(0.92, 1.08); p.dir = i % 2 ? 1 : -1; p.s = 0; p.desvio = RR(-0.15, 0.15);
    if (par) { p.par0 = C.peds[i - 1]; p.ritmo = p.par0.ritmo = Math.min(p.ritmo, p.par0.ritmo); p.dir = p.par0.dir; } if (que === 'mesa') p.mesa = V.mesas[[2, 0, 9, 11][mesa++]];
    const T = traxeDe(p)[0]; p.col.shin = T.baixo === 'curto' ? p.col.skin : null; C.paint(p);
  });
  _rng = vila; yield 'xente do camiño'; for (const p of C.peds) { const n = Object.keys(FIG.xeo).length; patronDe(p); if (Object.keys(FIG.xeo).length > n) yield 'xente do camiño'; }
  vilaVer(false);
}
function vilaVer(v) { const V = VILA; V.on = v; for (const k in V.C.meshes) V.C.meshes[k].visible = v; if (!v) for (const p of V.C.peds) if (p.fig) p.fig.agocha(); }
/* canta xente hai segundo a hora e o tempo (de 0 a 1) */
const vilaCanta = () => { const h = G.hour; return (h < 6.5 || h > 23 ? 0 : h < 9 ? 0.6 : h < 13 ? 0.95 : h < 16.5 ? 0.55 : h < 21.3 ? 1 : 0.35) * (TEMPO.chu > 0.35 ? 0.3 : TEMPO.chu > 0.1 ? 0.6 : 1); };
const VILA_R = 125;
/* ponlle sitio a alguén na xanela de camiño que rodea a cámara; `novo`, sen mirar se se ve (ao chegar) */
function vilaPon(p, novo) {
  const V = VILA, a = Math.max(0, V.s - VILA_R), b = Math.min(V.len, V.s + VILA_R), corre = vilaCanta() > cenHash(p.idx, 9, 4) * (p.corre ? 0.8 : 1) + 0.02;
  if (!corre) { p.fora = true; return; } if (novo) { p.s = lerp(a, b, (p.idx * 0.618) % 1); p.fora = false; return; }
  const ante = V.s + p.dir * -VILA_R, s = ante < 0 || ante > V.len ? V.s + p.dir * VILA_R : ante; if (s < 0 || s > V.len) { p.fora = true; return; }
  const q = vilaAt(s); if (naVista(q.x, q.z, 120)) return; p.s = s; if (s !== ante) p.dir *= -1; p.fora = false;
}
function updateVilanova(dt) {
  const V = VILA; if (!V.C) return; const c = camera.position, me = G.player.ped;
  if ((V.busca = (V.busca || 0) - dt) < 0 || dt <= 0) { V.busca = 0.4; let m = 1e9; for (let i = 0; i < V.P.length; i += 4) { const p = V.P[i], d = (p.x - c.x) ** 2 + (p.z - c.z) ** 2; if (d < m) { m = d; V.s = i * V.paso; } } V.d = Math.sqrt(m); if (V.on && Math.abs(V.s - V.ante) > 70) vilaVer(false); V.ante = V.s; }      // se a viaxe foi dun salto, a xente colócase de novo
  const pode = V.d < (V.on ? 150 : 135) && !CINE.on && !G.cine && !estFinal(); if (pode !== V.on) { vilaVer(pode); if (pode) for (const p of V.C.peds) { if (!p.par0) vilaPon(p, true); p._sm = null; } } if (!V.on || dt <= 0) return;
  dt = Math.min(dt, 0.05);
  for (const p of V.C.peds) {
    if (p.que === 'mesa') { const h = G.hour, hai = (h > 12 && h < 17.5 || h > 19.5 && h < 23.3) && TEMPO.chu < 0.2, t = p.mesa; if (t && hai !== !!p.hai && (!naVista(t.x, t.z, 90) || p.hai === undefined)) p.hai = hai; p.visible = !!(t && p.hai); if (p.visible) { p.x = t.x; p.z = t.z; p.yaw = t.yaw; p.sit = 1; p.walk = p.run = 0; p.y = groundH(t.x, t.z) + 0.07; p.drinkT = (p.drinkT ?? p.idx) - dt; if (p.drinkT < 0) p.drinkT = 7 + p.idx % 5; p.armUp = p.drinkT < 2 ? 1 : 0; } V.C.pose(p); continue; }
    const g = p.par0; if (g) { p.s = g.s - (p.corre ? g.dir * 1.1 : 0); p.dir = g.dir; p.fora = g.fora; } else {
      if (Math.abs(p.s - V.s) > VILA_R + 6 || p.fora) { p.vez = (p.vez ?? 0) - dt; if (p.vez < 0) { p.vez = 1 + cenHash(p.idx, 3, 3) * 5; vilaPon(p); } }
      if (!p.fora) { p.s += p.dir * p.ritmo * dt; if (p.s < 3 || p.s > V.len - 3) { p.dir = p.s < 3 ? 1 : -1; p.s = clamp(p.s, 3, V.len - 3); } } }
    p.visible = !p.fora && Math.abs(p.s - V.s) < VILA_R + 30; if (!p.visible) { V.C.pose(p); if (p.fig) p.fig.agocha(); continue; }
    // quen anda vai pola banda do río; quen corre, pola outra
    const e = p.corre ? 1 : -1, i = clamp(Math.round(p.s / V.paso), 0, V.P.length - 1), lado = V.pasa[p.corre ? 1 : 0][i], alvo = lado + p.desvio - (g ? 0.72 : 0) - (!g && p.dir < 0 ? 0.3 : 0); p.d = p.d === undefined || p._sm === null ? alvo : lerp(p.d, alvo, Math.min(1, dt * 1.6));
    const q = vilaAt(p.s, e * p.d); let { x, z } = q; const a = x - me.x, b = z - me.z, l = Math.hypot(a, b), perto = Math.abs(me.y - (p.y || 0)) < 1.6; if (perto && l < 0.85) { const k = 0.85 / Math.max(0.05, l); x = me.x + a * k; z = me.z + b * k; }
    p.x = x; p.z = z; p.y = groundH(x, z) + 0.05; p.yaw = Math.atan2(q.ux * p.dir, q.uz * p.dir); p.speed = p.ritmo; p.walk = 1; p.run = p.corre ? 0.62 : 0; p.phase += dt * p.ritmo * (p.corre ? 3.3 : 4.3) / p.scale;
    const gi = l < 9 && perto ? angDiff(p.yaw, Math.atan2(-a, -b)) : 9, olla = Math.abs(gi) < 1.5 ? clamp(gi, -0.9, 0.9) : g && !p.corre ? 0.35 * Math.sin(G.t * 0.5 + p.idx) : 0; p.look = lerp(p.look || 0, olla, Math.min(1, dt * 4));
    if (l < 7 && perto && !p.corre && !(p.saudou > G.t) && Math.abs(gi) < 1.2) { p.saudou = G.t + 40; p.saudaT = G.t + 1.8; } p.wave = p.saudaT > G.t;
    V.C.pose(p);
  }
  V.C.flush();
  if ((V.fala -= dt) < 0) { V.fala = 6 + Math.random() * 6; if (!poboPodeFalar()) return; const P = V.C.peds.filter(p => p.visible && p.que !== 'mesa' && Math.hypot(p.x - me.x, p.z - me.z) < 16 && naVista(p.x, p.z, 30)); if (P.length) { const p = P[Math.floor(Math.random() * P.length)], L = p.corre ? VILA_CORRE : VILA_DITOS, q = L[Math.floor(Math.random() * L.length)]; poboGlobo(p, LANG === 'es' ? q[1] : q[0], 2.8); } }
}
