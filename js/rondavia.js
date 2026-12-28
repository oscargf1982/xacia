'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Ronda de María Emilia Casas Baamonde: o resto da vía, do conservatorio á rotonda do hórreo
   Marcas da calzada, frechas, pasos de peóns, liñas de ceda o paso, beirarrúa polo lado da vía de servizo, paseo polo
   outro, farolas de estrada e as dúas rotondas de céspede do medio. O tramo do Parque do Hospital está en js/ronda.js.
   Todas as liñas van de leste a oeste: a dereita é o norte. As ferramentas rd* están en js/horreo.js.
   ========================================================== */
const RVIA = {
  // eixo da ponte do Cabe á entrada das dúas calzadas do parque
  leste: [[186.3, -355], [129.8, -393.4], [96.5, -414], [85.5, -420.8], [41.3, -444.3], [10.2, -458.3], [-27.5, -473.3], [-78.6, -489.3], [-121.2, -499.5], [-151.4, -505.2], [-201.7, -511.7], [-251.9, -514.2], [-295.7, -513.8], [-331.7, -511], [-371.7, -505.9], [-415.4, -498.1], [-460, -486.8], [-515.3, -467.7], [-534.4, -460.4], [-576.7, -440.3], [-617.2, -416.6], [-626.9, -410.2]],
  cruces: [[41.3, -444.3], [-151.4, -505.2], [-515.3, -467.7]],      // Santa Clara, A Veiga e Codesos
  // entre as dúas rotondas: calzada que vai ao oeste e calzada que vén
  medioN: [[-728.7, -338], [-731.6, -333.5], [-751.6, -318], [-781.9, -296.6], [-788.8, -295.2]], medioS: [[-723.5, -329.5], [-731.6, -325.5], [-749.3, -311.1], [-764.6, -299], [-781.3, -285.8]],
  // da segunda rotonda á do hórreo: van xuntándose ata seren unha soa
  oesteN: [[-805.6, -278.9], [-822.7, -263.2], [-887.4, -210.5], [-976.7, -141.3], [-988.4, -136.7], [-1010.7, -123]], oesteS: [[-799.1, -272.1], [-818.3, -257.7], [-887.4, -210.5], [-976.7, -141.3], [-984.6, -133.2], [-1002.8, -119.7]],
  aneis: [{ C: [-716, -340], p: [[-703.7, -340.2], [-703.8, -342.2], [-706, -347], [-710.8, -351.1], [-715.7, -352.2], [-720.7, -351.4], [-725, -348.8], [-727.4, -345.6], [-728.7, -341.9], [-728.7, -338], [-727.4, -333.9], [-723.5, -329.5], [-718.6, -327.4], [-711.6, -328], [-708.5, -329.8], [-704.6, -334.8]] },
    { C: [-793.9, -283.6], p: [[-792.1, -296.1], [-799.3, -295], [-804.7, -290.2], [-806.2, -286.6], [-806.5, -282.7], [-805.6, -278.9], [-804, -276.1], [-799.1, -272.1], [-793.1, -271], [-786.2, -273.5], [-783.6, -276.2], [-781.2, -282.4], [-781.3, -285.8], [-782.7, -289.7], [-785.3, -293], [-788.8, -295.2]] }],
  branco: '#d3d3cd', acera: 1.9, verde: 2.4, paseo: 3,      // anchos: beirarrúa, franxa de herba entre a calzada e o paseo, e paseo
};
/* poligonal medida: at(s, d) → [x, z, xiro], con d cara á dereita; de(x, z) → s do punto máis próximo; tira(s0, s1) → anaco */
function rviaEixo(P) {
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = S[S.length - 1];
  const at = (s, d = 0) => { let i = 1; while (i < P.length - 1 && S[i] < s) i++; const a = P[i - 1], b = P[i], l = S[i] - S[i - 1], ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, t = s - S[i - 1]; return [a[0] + ux * t - uz * d, a[1] + uz * t + ux * d, -Math.atan2(uz, ux)]; };
  const de = (x, z) => { let m = 1e9, o = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = S[i] - S[i - 1], ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, t = clamp((x - a[0]) * ux + (z - a[1]) * uz, 0, l), e = Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t); if (e < m) { m = e; o = S[i - 1] + t; } } return o; };
  return { P, S, L, at, de, tira: (s0, s1) => [at(s0).slice(0, 2), ...P.filter((_, i) => S[i] > s0 + 0.05 && S[i] < s1 - 0.05), at(s1).slice(0, 2)] };
}
/* bordo da calzada: poligonal a `d` metros do eixo, ou con un `d` por vértice */
const rviaBordo = (P, d) => Array.isArray(d) ? P.map((_, i) => rdLado(P, d[i])[i]) : rdLado(P, d);

function buildRondaVia(B, scene) {
  const vila = _rng; _rng = mulberry32(1202); const M = rondaLotes(), A = Object.assign({}, B, M), V = RVIA, E = rviaEixo(V.leste), s96 = E.de(96.5, -414), sF = E.de(-515.3, -467.7);
  // de aquí en diante, `lado` +1 é o norte (dereita do sentido) e -1 o sur
  const N1 = [3.5, 3.5, 5, 5, 5, 5], bordos = {
    lN: rviaBordo(V.leste, 5), lS: rviaBordo(V.leste, -5), mN: rviaBordo(V.medioN, 3.2), mS: rviaBordo(V.medioS, -3.2), oN: rviaBordo(V.oesteN, N1), oS: rviaBordo(V.oesteS, N1.map(v => -v)) };
  // onde as dúas calzadas se xuntan quedaba un chanzo no asfalto: cuña que o enche
  for (const [Q, P] of [[bordos.oN, V.oesteN], [bordos.oS, V.oesteS]]) rdChan(A.asfalto, [P[1], P[2], Q[2], Q[1]], 0.062, null, 12, 5);
  rviaMarcas(A, E, s96, bordos); rviaMedianas(A);
  rviaAcera(A, bordos.lN, 1, s96, 1e9); for (const [k, l] of [['mN', 1], ['mS', -1]]) rviaAcera(A, bordos[k], l, 3, 1e9); rviaAcera(A, bordos.oS, -1, 3, rviaEixo(bordos.oS).L - 26);
  rviaPaseo(A, bordos.lS, -1, s96, rviaEixo(bordos.lS).de(-515.3, -463)); rviaPaseo(A, bordos.oN, 1, 6, rviaEixo(bordos.oN).L - 5);
  for (const g of V.aneis) rviaIlla(A, g);
  // farolas: ao tresbolillo, dentro da beirarrúa ou da franxa de herba
  rviaFarolas(A, bordos.lN, 1, s96 + 14, 1e9, 1.5); rviaFarolas(A, bordos.lS, -1, s96 + 32, sF - 6, 1.2, true); rviaFarolas(A, bordos.mN, 1, 16, 1e9, 1.5); rviaFarolas(A, bordos.mS, -1, 30, 1e9, 1.5); rviaFarolas(A, bordos.oN, 1, 14, 215, 1.2, true); rviaFarolas(A, bordos.oS, -1, 32, 176, 1.5);
  B.gravel.list = B.gravel.list.map(firmeSenBeira).filter(Boolean);
  rdRemata(M, scene); _rng = vila;
}

/* liña pintada que se interrompe onde `vale` di que non, metro a metro */
function rviaLina(A, P, w, vale, corta) {
  const E = rviaEixo(P), n = Math.max(1, Math.round(E.L)); let ini = -1; const pecha = s => { if (ini >= 0 && s - ini > 0.6) rdLina(A.raia, E.tira(ini, s), w, 0.105, RVIA.branco, corta); ini = -1; };
  for (let i = 0; i < n; i++) { const s = (i + 0.5) / n * E.L; if (vale(s, E)) { if (ini < 0) ini = i / n * E.L; } else pecha(i / n * E.L); } pecha(E.L);
}
/* paso de peóns de lado a lado; s e d do eixo E */
function rviaPaso(A, E, s, d0, d1) { for (let d = d0 + 0.3; d < d1 - 0.4; d += 1) rdChan(A.raia, [E.at(s - 1.6, d), E.at(s + 1.6, d), E.at(s + 1.6, d + 0.5), E.at(s - 1.6, d + 0.5)].map(p => p.slice(0, 2)), 0.108, RVIA.branco, 4, 4); }
/* frecha no chan que avanza cara a s crecente (sen = 1) ou decrecente (-1); `xira`: tamén á dereita */
function rviaFrecha(A, E, s, d, sen, xira) {
  const q = (u, v) => E.at(s + sen * u, d + sen * v).slice(0, 2), t = P => rdChan(A.raia, P.map(p => q(...p)), 0.108, RVIA.branco, 4, 4);
  t([[-2.4, -0.08], [1, -0.08], [1, 0.08], [-2.4, 0.08]]); t([[1, -0.34], [2.6, 0], [1, 0.34]]);
  if (xira) { t([[-1.5, 0.06], [-1.2, 0.06], [-0.35, 0.62], [-0.6, 0.74]]); t([[-0.95, 0.86], [0.35, 1.02], [-0.1, 0.36]]); }
}
/* ceda o paso pintado na boca dunha rúa: liña de trazos e triángulo, no carril que chega ao cruce */
function rviaCeda(A, r, end) {
  const libre = (x, z) => !(ROADGRID.get(x, z) || []).some(({ r: q, ax, az, ux, uz, L }) => { if (q === r || q.type !== 'car') return false; const t = clamp((x - ax) * ux + (z - az) * uz, 0, L); return Math.hypot(x - ax - ux * t, z - az - uz * t) < q.hw + 0.35; });
  for (let s = 2; s < Math.min(18, r.len - 5); s += 0.5) {
    const q = roadPoint(r, end ? r.len - s : s), k = end ? 1 : -1, ux = q.ux * k, uz = q.uz * k, pt = (a, b) => [q.x + ux * a - uz * b, q.z + uz * a + ux * b], b0 = r.ow ? 0.4 - r.hw : 0.2, b1 = r.hw - 0.4; if (![b0, 0, b1].every(b => libre(...pt(0, b)))) continue;
    for (let b = b0; b < b1 - 0.3; b += 0.95) rdChan(A.raia, [pt(-0.2, b), pt(0.2, b), pt(0.2, b + 0.6), pt(-0.2, b + 0.6)], 0.108, RVIA.branco, 4, 4);
    const m = (b0 + b1) / 2, T = [pt(-4.6, m), pt(-1.8, m - 0.62), pt(-1.8, m + 0.62)]; rdLina(A.raia, [...T, T[0]], 0.16, 0.105, RVIA.branco); return q;
  }
  return null;
}

function rviaMarcas(A, E, s96, b) {
  const V = RVIA, X = V.cruces.map(c => E.de(...c)), pasos = X.map(s => s + 15), noPaso = (x, z) => FIRME.pasos.some(o => Math.hypot(o.x - x, o.z - z) < 2.6), livre = lado => (s, F) => { const [x, z] = F.at(s, lado * 0.9), [u, v] = F.at(s); return !inRoad(x, z, 0) && !FIRME.pasos.some(o => Math.hypot(o.x - u, o.z - v) < 5.4 && Math.abs(E.de(o.x, o.z) - E.de(u, v)) < 2.2); };
  // eixo: trazos, e continua antes dos cruces
  const perto = s => Math.min(...X.map(c => Math.abs(s - c))), oco = s => perto(s) < 9 || pasos.some(p => Math.abs(s - p) < 2.4) || noPaso(...E.at(s)), fin = E.L - 7;
  for (const d of [-0.12, 0.12]) rviaLina(A, rdLado(V.leste, d), 0.1, (s) => !oco(s) && perto(s) < 38 && s < fin); rviaLina(A, V.leste, 0.12, s => !oco(s) && perto(s) >= 38 && s > 3 && s < fin, [4, 6]);
  // bordos: a 35 cm do canto do asfalto, abertos nas bocas das rúas
  for (const [P, l] of [[b.lN, 1], [b.lS, -1], [b.mN, 1], [b.mS, -1], [b.oN, 1], [b.oS, -1]]) rviaLina(A, rdLado(P, -l * 0.35), 0.14, livre(l));
  // a calzada única do oeste, ata a cuña da rotonda do hórreo
  { const U = rviaEixo([[-887.4, -210.5], [-976.7, -141.3]]); rdLina(A.raia, [U.at(0).slice(0, 2), U.at(U.L - 9).slice(0, 2)], 0.12, 0.105, V.branco, [4, 6]); }
  for (const p of pasos) { rviaPaso(A, E, p, -5, 5); rdChan(A.paseo, [E.at(p - 1.8, -4.95), E.at(p + 1.8, -4.95), E.at(p + 1.8, -7.5), E.at(p - 1.8, -7.5)].map(q => q.slice(0, 2)), 0.064, null, 3, 5); for (const [s, d, k] of [[p - 2.6, 5.5, -1], [p + 2.6, -5.8, 1]]) { const [x, z, ry] = E.at(s, d); rdSinal(A, x, z, ry + k * Math.PI / 2, 2); } }
  for (const c of X) { rviaFrecha(A, E, c - 19, 2.4, 1, true); rviaFrecha(A, E, c - 36, 2.4, 1, true); rviaFrecha(A, E, c + 24, -2.4, -1, true); rviaFrecha(A, E, c + 41, -2.4, -1, true); }
  // frechas cara ás rotondas
  for (const [P, s, sen] of [[V.medioN, 40, 1], [V.medioS, 34, -1], [V.oesteS, 30, -1]]) rviaFrecha(A, rviaEixo(P), s, 0, sen, false);
  // ceda o paso: nas bocas que dan á ronda e en todas as entradas das dúas rotondas
  const nodos = [...V.cruces, ...V.aneis.flatMap(g => g.p)].map(p => jkey(...p)), feitas = new Set(); for (const k of nodos) for (const { r, end } of JUNC.get(k) || []) {
    if (r.type !== 'car' || r.glorieta || feitas.has(r.id + '-' + end) || r.ow && !end || V.cruces.some(p => jkey(...p) === k) && /Casas Baamonde/.test(r.name)) continue; feitas.add(r.id + '-' + end); const q = rviaCeda(A, r, end); if (!q || r.cls === 'service') continue;
    const h = end ? 1 : -1, [x, z] = [q.x - q.uz * h * (r.hw + 0.7) - q.ux * h * 0.6, q.z + q.ux * h * (r.hw + 0.7) - q.uz * h * 0.6]; if (!inRoad(x, z, 0.15)) rdSinal(A, x, z, Math.atan2(-q.ux * h, -q.uz * h), 1); }
}

/* cebreado con bolardos entre as dúas calzadas do medio e na cuña da segunda rotonda */
function rviaMedianas(A) {
  const V = RVIA, n = rviaEixo(rdLado(V.medioN, -2.85)), s = rviaEixo(rdLado(V.medioS, 2.85)), i0 = 9, i1 = 62, m = 27, U = [], W = [];
  for (let i = 0; i <= m; i++) { const a = n.at(lerp(i0, i1, i / m)).slice(0, 2), b = s.at(s.de(...a)).slice(0, 2); U.push(a); W.push(b); }
  rdChan(A.asfalto, [...U, ...W.slice().reverse()], 0.064, null, 12, 5); for (const P of [U, W]) rdLina(A.raia, P, 0.14, 0.105, V.branco);
  for (let i = 0; i < m; i++) { rdLina(A.raia, [U[i], W[i + 1]], 0.36, 0.105, V.branco); if (i % 2) rdBolardo(A, (U[i][0] + W[i][0]) / 2, (U[i][1] + W[i][1]) / 2); }
  const on = rviaEixo(rdLado(V.oesteN, -2.9)), os = rviaEixo(rdLado(V.oesteS, 2.9)); rdCuna(A, [on.at(7).slice(0, 2), os.at(7).slice(0, 2), [-846, -240.9]]);
}

/* beirarrúa pegada á calzada, coma as da vila; recórtase coas rúas que a cruzan e coa vía de servizo */
function rviaAcera(A, P, lado, s0, s1) {
  const V = RVIA, E = rviaEixo(P), F = rdLado(P, lado * V.acera), H = rviaEixo(F), paso = (i, t) => [[lerp(P[i - 1][0], P[i][0], t), lerp(P[i - 1][1], P[i][1], t)], [lerp(F[i - 1][0], F[i][0], t), lerp(F[i - 1][1], F[i][1], t)]];
  for (let i = 1; i < P.length; i++) { const l = E.S[i] - E.S[i - 1], n = Math.ceil(l / 3); for (let k = 0; k < n; k++) {
    const s = E.S[i - 1] + (k + 0.5) * l / n; if (s < s0 || s > Math.min(s1, E.L - 3)) continue; const [a, c] = paso(i, k / n), [b, d] = paso(i, (k + 1) / n); firmeBeirarrua([a, b, d, c], A);
    // bordo onde a calzada é a cuña engadida, e altura ao camiñar
    if (!inRoad((a[0] + b[0]) / 2 + (a[0] - c[0]) * 0.03, (a[1] + b[1]) / 2 + (a[1] - c[1]) * 0.03, 0.02)) A.curb.add(wallStrip([a, b], -0.05, 0.16, terrainH));
    let m = 0; for (let d2 = 0.2; d2 <= V.acera; d2 += 0.2) { if ([-1, 0, 1].some(e => { const [x, z] = E.at(s + e * l / n * 0.45, lado * d2); return inRoad(x, z, 0); })) break; m = d2; }
    if (m > 0.3) { const [x, z, ry] = E.at(s), g = G._frame; G._frame = { ox: x, oz: z, rot: ry }; addSWRect(-l / n / 2, 0, l / n / 2, lado * m); G._frame = g; }
  } }
  rviaLimpa(E.tira(s0, Math.min(s1, E.L)), lado, -0.5, V.acera + 1.2);
}
/* paseo de area compactada separado da calzada por unha franxa de herba, con bordo de pedra e bancos */
function rviaPaseo(A, P, lado, s0, s1) {
  const V = RVIA, E = rviaEixo(P), D = [V.verde, V.verde + V.paseo].map(d => rviaEixo(rdLado(P, lado * d))), en = (Q, i, t) => [lerp(Q.P[i - 1][0], Q.P[i][0], t), lerp(Q.P[i - 1][1], Q.P[i][1], t)];
  for (let i = 1; i < P.length; i++) { const l = E.S[i] - E.S[i - 1], n = Math.ceil(l / 5); for (let k = 0; k < n; k++) {
    const s = E.S[i - 1] + (k + 0.5) * l / n; if (s < s0 || s > s1) continue; const [a, b, c, d] = [en(D[0], i, k / n), en(D[0], i, (k + 1) / n), en(D[1], i, (k + 1) / n), en(D[1], i, k / n)], T = firmeOrde([a, b, c, d]), Q = firmeResta(T, firmePreto(FIRME.calzada, T)); if (Q.length) A.paseo.add(firmeXeo(Q, ([x, z]) => [x, terrainH(x, z) + 0.06, z, x / 3, z / 3]));
    for (const [p, q] of [[a, b], [d, c]]) for (let j = 0; j < 4; j++) { const u = [lerp(p[0], q[0], j / 4), lerp(p[1], q[1], j / 4)], v = [lerp(p[0], q[0], (j + 1) / 4), lerp(p[1], q[1], (j + 1) / 4)]; if (!inRoad((u[0] + v[0]) / 2, (u[1] + v[1]) / 2, 0.1)) rdLina(A.raia, [u, v], 0.14, 0.075, '#aaa69b'); }
  } }
  for (let s = s0 + 34; s < s1 - 12; s += 68) { const [x, z, ry] = E.at(s, lado * (V.verde + V.paseo - 0.45)); if (!inRoad(x, z, 2)) rdBanco(A, x, z, ry + (lado > 0 ? 0 : Math.PI)); }
  rviaLimpa(E.tira(s0, Math.min(s1, E.L)), lado, -0.5, V.verde + V.paseo + 1);
}
/* nin árbores nin matas no corredor da vía; con ocosTarde gastan as súas tiradas e o resto da vila queda igual */
function rviaLimpa(P, lado, d0, d1) { const Q = [...rdLado(P, lado * d0), ...rdLado(P, lado * d1).reverse()]; (G.ocosTarde = G.ocosTarde || []).push(Q); }
/* farolas altas cada 36 m; `paseo`: cun segundo brazo máis baixo cara ao paseo */
function rviaFarolas(A, P, lado, s0, s1, d, paseo) {
  const E = rviaEixo(P), pon = obraPon(RD.W); for (let s = s0; s < Math.min(s1, E.L - 6); s += 36) {
    const q = [0, 4, -4, 8, -8].map(k => E.at(s + k, lado * d)).find(([x, z]) => !inRoad(x, z, 0.35) && !FIRME.pasos.some(o => Math.hypot(o.x - x, o.z - z) < 6) && !G.colGrid.query(x, z, 0.5, []).some(c => c.k === 'c' ? Math.hypot(c.x - x, c.z - z) < c.r + 0.4 : true)); if (!q) continue;
    const [x, z, ry] = q, yaw = lado > 0 ? ry : ry + Math.PI, y = yaw + 0; rdFarola(A, x, z, y, 9.5); if (!paseo) continue;
    pon(A.vcol, obraCaixa(0.06, 0.06, 1.2, 0, 5, -0.55), x, z, '#8b9092', y); pon(A.vcol, obraCaixa(0.22, 0.09, 0.46, 0, 5.04, -1.2), x, z, '#5f6466', y); pon(A.luz, obraCaixa(0.17, 0.03, 0.38, 0, 4.98, -1.2), x, z, '#ffffff', y); G.lamps.push({ x: x - Math.sin(y) * 1.2, y: 4.9, z: z - Math.cos(y) * 1.2 }); }
}
/* rotonda de céspede: bordo de pedra, liña arredor e sinais de xiro obrigado */
function rviaIlla(A, g) {
  const des = rdAnel(g.p, g.C), I = des(3.8); (G.ocosTarde = G.ocosTarde || []).push(des(2));
  rdChan(A.ceo, des(3.9), 0.17, null, 5, 2.5); rdBordo(A, I, 0.2, 0.34, 0.03, ['#a9a69e', '#a19e96']); rdLina(A.raia, [...des(3.25), des(3.25)[0]], 0.13, 0.1, RVIA.branco); rdPisa(I);
  for (let k = 0; k < 4; k++) { const p = des(4.7)[k * 18 + 6]; rdSinal(A, p[0], p[1], Math.atan2(p[0] - g.C[0], p[1] - g.C[1]), 0, { w: 0.92, y: 1.9 }); }
}
