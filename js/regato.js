'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · o regato de Rioseco
   Baixa por detrás do parque de López Suárez, pasa por baixo da Ponte da Virxe, na Rúa Morín, e desemboca no Cabe onda a presa do Club Fluvial.
   O trazado sae de OpenStreetMap ("Rego do Torbido"), apartado das casas que o pisaban. Oscar avisou de que o que alí se pintaba coma un camiño é este regato.
   Cárgase antes ca core.js: aquí arriba só hai cálculo do terreo. Nada deste ficheiro gasta azar do mundo (R).
   ========================================================== */
const REGATO = {
  // dous treitos, augas abaixo: da Rúa do Doutor López Suárez a Doutor Casares, e de alí ao Cabe. Entre un e outro vai soterrado
  treitos: [[[795,-844],[787.2,-837.4],[760.6,-816.6],[752.5,-811.2],[749.7,-809.7],[743.7,-807.4],[737.3,-805.9],[730.7,-805],[716.8,-804.4],[691.9,-804.5],[684.7,-803.9],[677.6,-802.7],[667.2,-800],[657.3,-796.3],[647.9,-791.7],[636.3,-785.3],[630.7,-783.1],[625.2,-782],[613.9,-781.8],[605,-780.9],[596,-778.4],[590.4,-775.8],[587.8,-774.1],[583.1,-770.1],[580.9,-767.6],[577.1,-762.1],[573.9,-756],[567.3,-739.6],[562.9,-730.4],[547.5,-707.8],[539.9,-695.8],[535,-686.5],[529.6,-674.2],[526.8,-668.7],[523.3,-664.4],[519,-661.5],[516.5,-660.5],[513.9,-660],[508.6,-659.5],[504.6,-660.1]],[[490,-661.8],[486,-662.5],[479.6,-662.8],[470.2,-661.6],[464.4,-659.6],[459.1,-656.6],[456.7,-654.7],[452.4,-650.3],[448.5,-645.2],[435.6,-625.6],[431.3,-620.3],[424.2,-612.6],[420.5,-606.4],[417,-596.2],[415.4,-575.4],[413.3,-565.5],[409.9,-556.2],[405.3,-547.5],[401.7,-541.9],[395.9,-533.8],[391.7,-528.6],[387.2,-523.8],[382.4,-519.8],[377.1,-516.9],[371.4,-515.4],[368.5,-515.2],[362.5,-515.8],[356.3,-517.5],[350,-520],[340.4,-524.9]]],
  leito: 1.0, beira: 2.9, fondo: 0.8,        // medio ancho do leito, ata onde baixa a herba e canto afonda
  altura: 1.6, paso: 1.43, nome: 'Regato de Rioseco',
};
{ const o = REGATO, C = 12, M = new Map(), r = { e: 99, px: 0, pz: 0, tx: 1, tz: 0 }; let X0 = 1e9, X1 = -1e9, Z0 = 1e9, Z1 = -1e9;
  o.treitos.forEach((P, k) => { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = { a, L, ux: (b[0] - a[0]) / L, uz: (b[1] - a[1]) / L, ini: i === 1, fin: i === P.length - 1 && k === 0 };
    const x0 = Math.min(a[0], b[0]) - 11, x1 = Math.max(a[0], b[0]) + 11, z0 = Math.min(a[1], b[1]) - 11, z1 = Math.max(a[1], b[1]) + 11; X0 = Math.min(X0, x0); X1 = Math.max(X1, x1); Z0 = Math.min(Z0, z0); Z1 = Math.max(Z1, z1);
    for (let u = Math.floor(x0 / C); u <= Math.floor(x1 / C); u++) for (let v = Math.floor(z0 / C); v <= Math.floor(z1 / C); v++) { const q = u * 1e4 + v; if (!M.has(q)) M.set(q, []); M.get(q).push(s); } } });
  o.caixa = [X0, X1, Z0, Z1];
  // baixo a Ponte da Virxe non hai cauce á vista: a rúa e as beirarrúas (8,05 m a cada lado do eixo) van enteiras
  o.ponte = (x, z) => Math.abs((498.8 - x) * 0.955 - (z + 665.8) * 0.296) < 8.05 && Math.abs(z + 660) < 14;
  /* e: metros ata o eixo; 99 lonxe del ou alén das bocas dos canos */
  o.e = (x, z) => { if (x < X0 || x > X1 || z < Z0 || z > Z1 || o.ponte(x, z)) return 99; const l = M.get(Math.floor(x / C) * 1e4 + Math.floor(z / C)); if (!l) return 99; let m = 99;
    for (const s of l) { const dx = x - s.a[0], dz = z - s.a[1], t = dx * s.ux + dz * s.uz; if (s.ini && t < 0 || s.fin && t > s.L) continue; const c = t < 0 ? 0 : t > s.L ? s.L : t, e = Math.hypot(dx - s.ux * c, dz - s.uz * c); if (e < m) m = e; } return m; };
  o.chan = (x, z, h) => { const e = o.e(x, z); return e >= o.beira ? h : Math.min(h, h - o.fondo * (1 - sstep(o.leito, o.beira, e))); };
  o.cadro = (cx, cz) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (o.e(cx + i * 2.5, cz + j * 2.5) < o.beira + 1.2) return true; return false; };
  o.lado = (P, d) => offsetLine(P, d);
}
/* puntos cada `p` metros polo eixo: [x, z, tx, tz] */
function regatoPuntos(P, p) { const S = []; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / p)); for (let k = i > 1 ? 1 : 0; k <= n; k++) S.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); } return S.map((q, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [...q, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; }); }
/* chan fino e auga: en world.js, xusto despois da lagoa (comparten materiais) */
function regatoAuga(scene) {
  lagoaChan(scene, REGATO); const K = 4, w = 2.05;
  for (const P of REGATO.treitos) { let S = regatoPuntos(P, 2.4); S = S.filter(([x, z]) => rioNear(x, z).d > RIVER_HW - 1.8); const fin = S[S.length - 1], mar = P === REGATO.treitos[1] ? nivelRio(fin[0], fin[1]) + 0.02 : -0.5, V = [], N = [], U = [], A = [], LA = [], I = []; let along = 0;
    S.forEach(([x, z, tx, tz], i) => { if (i) along += Math.hypot(x - S[i - 1][0], z - S[i - 1][1]); const y = lerp(-0.5, mar, sstep(S.length - 9, S.length - 1, i)); for (let k = 0; k <= K; k++) { const s = (k / K * 2 - 1) * w, a = x - tz * s, b = z + tx * s; V.push(a, y, b); N.push(0, 1, 0); U.push(a / 22, b / 22); A.push(Math.max(0, 1.95 - Math.abs(s)) * 2.6, -1 - along, s); LA.push(-tz, tx); if (i && k) { const o = i * (K + 1) + k, q = o - K - 1; I.push(q - 1, q, o - 1, q, o, o - 1); } } });
    const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', V, 3); f('normal', N, 3); f('uv', U, 2); f('aRio', A, 3); f('aLado', LA, 2); g.setIndex(I); g.userData.noTess = true; const m = new THREE.Mesh(g, MAT.rio); m.receiveShadow = !appMode(); m.renderOrder = 2; scene.add(m); }
}
/* bocas dos canos, pedras e arboredo das ribeiras: en details.js */
function buildRegato(B, scene) {
  const o = REGATO, pouco = MINIMA.on, M = { pedra: lagoaPedra(), coio: new Batch(std({ vertexColors: true, roughness: 0.95 })) }, A = Object.assign({}, B, M), pon = obraPon(RD.W), h = (i, k) => cenHash(i, 1871, k);
  for (const P of o.treitos) { const c = o.lado(P, 4.2), d = o.lado(P, -4.2); (G.ocosTarde = G.ocosTarde || []).push([...c, ...d.reverse()]); G.namedZones.push({ n: o.nome, p: [...o.lado(P, 6), ...o.lado(P, -6).reverse()] }); HERBA.regato = (HERBA.regato || []).concat([[...o.lado(P, 1.9), ...o.lado(P, -1.9).reverse()]]); }
  // unha boca de pedra en cada extremo soterrado: [punto, dirección cara á auga]
  const [a] = o.treitos, boca = (p, q) => { const T = caneTramo(p, q), [x, z] = T.at(1.9), ry = T.ry + Math.PI / 2, y0 = -terrainH(x, z);      // obraPon conta dende o chan, que aquí é o leito
    pon(A.pedra, obraCaixa(6.4, 1.55, 0.5, 0, y0 - 0.32, 0, [3, 3]), x, z, null, ry); pon(A.coio, obraCaixa(6.6, 0.14, 0.66, 0, y0 + 0.5, 0), x, z, '#8b877b', ry);
    const s = new THREE.Shape(); s.absarc(0, 0, 0.72, 0, Math.PI); s.lineTo(-0.72, -0.55); s.lineTo(0.72, -0.55); const g = new THREE.ShapeGeometry(s, 8), v = new THREE.RingGeometry(0.72, 0.94, 14, 1, 0, Math.PI); g.translate(0, y0 - 0.42, 0.262); v.translate(0, y0 - 0.42, 0.264); pon(A.coio, g, x, z, '#0d100c', ry); pon(A.coio, v, x, z, '#8f8a7c', ry); addOBB(x, z, 3.2, 0.25, ry, 0.5, 'muro', 0); };
  boca(a[0], a[1]); pvConstrue(A, scene);
  const libre = (x, z, m) => !inRoad(x, z, m + 0.6) && !inStreet(x, z, 1) && !obbOverlaps(x, z, m, m, 0, 0) && riverNear(x, z).d > RIVER_HW + 2.5; let n = 0;
  for (const P of o.treitos) for (const [x, z, tx, tz] of regatoPuntos(P, pouco ? 4.4 : 2.2)) { n++; const cabo = o.treitos.some(t => [t[0], t[t.length - 1]].some(q => Math.hypot(q[0] - x, q[1] - z) < 4)); if (cabo) continue;
    // coios na beira
    for (const s of [-1, 1]) { if (h(n, s + 2) > 0.62) continue; const d = s * (1.35 + h(n, s + 5) * 0.6), p = x - tz * d, q = z + tx * d, r = 0.14 + h(n, s + 8) ** 2 * 0.36, g = new THREE.IcosahedronGeometry(r, 0); g.scale(1, 0.62, 0.8 + h(n, s + 11) * 0.5); g.computeVertexNormals(); pon(A.coio, g.translate(0, r * 0.2, 0), p, q, ['#4f4d46', '#5f5c52', '#43423b', '#4a4d40'][n % 4], n); }
    // fentos, xuncos e matas polo noiro
    for (const s of [-1, 1]) { const c = h(n, s + 15); if (c > (Q === 'low' ? 0.55 : 0.72)) continue; const d = s * (c < 0.3 ? 1.55 : 2.1 + h(n, s + 18) * 1.3), p = x - tz * d, q = z + tx * d; if (!libre(p, q, 0.5)) continue; arbore(c < 0.3 ? 'xunco' : c < 0.55 ? 'fento' : 'mata', p, terrainH(p, q), q, 0.55 + h(n, s + 21) * 0.45, n, new THREE.Color(0.08 + c * 0.05, 0.13 + c * 0.05, 0.035)); }
    // ameneiros, salgueiros e bidueiros: o arboredo mesto da foto aérea vai detrás do parque
    const mesto = x > 560; if (n % (pouco ? 3 : mesto ? 3 : 5)) continue; const s = h(n, 31) < 0.5 ? -1 : 1, d = s * (4 + h(n, 32) * (mesto ? 5 : 1.6)), p = x - tz * d, q = z + tx * d, k = 0.85 + h(n, 33) * 0.35, f = h(n, 34); if (!libre(p, q, 2) || inPoly(p, q, SUAREZ.P)) continue;
    arbore(f < 0.5 ? 'ameneiro' : f < 0.78 ? 'salgueiro' : 'bidueiro', p, terrainH(p, q), q, k, f * 6.28, f > 0.9 ? new THREE.Color(0.38, 0.27, 0.04) : new THREE.Color(0.1 + f * 0.05, 0.155, 0.045), k * 1.05); addCircCol0(p, q, 0.3, 6, 'arbore'); }
  for (const k in M) M[k].build(scene);
}

/* ---------- a Ponte da Virxe ----------
   Segundo dúas fotos de Oscar (rúa Morín): beirarrúa con varanda gris aos dous lados, pilar de pedra co seu nicho, a casa ocre do 255,
   o garaxe branco da esquina, as casas vellas de enfronte e as marcas da calzada.
   PV.pt(s, d): s metros cara ao sur pola rúa dende o cruce, d metros cara ao oeste do eixo (negativo: leste). */
const PV = {
  pt: (s, d) => [498.8 - 0.296 * s - 0.955 * d, -665.8 + 0.955 * s - 0.296 * d], sul: [2.35, 12.6], leste: [-1.2, 8.35], d: 8.2,
  casa: [[484.3, -647.1], [487.1, -656.1], [474, -658.5], [471.8, -651.3]], garaxe: [[490.3, -666], [492.2, -672.6], [487.2, -673.1], [485.8, -666.4]], vellas: [[[502.9, -655.7], [500.1, -648], [510.1, -644.5], [512.7, -651.9]], [[500.5, -648.15], [497.75, -640.55], [508.6, -640], [510.1, -644.5]]],
};
for (const b of OSM.bldgs) if (b.cat && !b.modelo && [[487.1, -656.1], [490.3, -666], [511.7, -649.1], [507.3, -636.6]].some(q => Math.abs(b.p[0][0] - q[0]) < 0.08 && Math.abs(b.p[0][1] - q[1]) < 0.08)) b.modelo = 1;
/* tellado a catro augas sobre unha planta de catro puntos, con canlón */
function pvTeito(L, P, H, alto, cor, voo = 0.35) {
  const ce = polyCentroid(P), E = P.map(([x, z]) => { const d = Math.hypot(x - ce[0], z - ce[1]); return [x + (x - ce[0]) / d * voo, z + (z - ce[1]) / d * voo]; }), l = i => Math.hypot(E[(i + 1) % 4][0] - E[i][0], E[(i + 1) % 4][1] - E[i][1]), Q = l(0) + l(2) > l(1) + l(3) ? E : [E[1], E[2], E[3], E[0]], e = Q.map(p => [p[0], H + 0.04, p[1]]);
  const m0 = [(e[0][0] + e[3][0]) / 2, (e[0][2] + e[3][2]) / 2], m1 = [(e[1][0] + e[2][0]) / 2, (e[1][2] + e[2][2]) / 2], t = 0.36, r = f => [lerp(m0[0], m1[0], f), H + alto, lerp(m0[1], m1[1], f)], r0 = r(t), r1 = r(1 - t);
  emblemaTeito(L.tella, [[e[0], e[1], r1], [e[0], r1, r0], [e[2], e[3], r0], [e[2], r0, r1], [e[1], e[2], r1], [e[3], e[0], r0]], cor); L.vcol.add(colorize(obraPlanta(Q, H - 0.1, H + 0.03), '#b9b7ae'));
}
function pvConstrue(A, scene) {
  const o = PV, W = RD.W, M = rondaLotes(), B = Object.assign({}, A, M, { muro: A.pedra }), pt = o.pt, cr = '#8f9698';
  rixido(B, scene, W, ...pt(6, 0), L => {
    for (const [lado, [s0, s1]] of [[1, o.sul], [-1, o.leste]]) {
      // cara do muro cara a fóra da ponte; x medra cara ao sur no oeste e cara ao norte no leste
      const a = pt(lado > 0 ? s0 : s1, lado * o.d), b = pt(lado > 0 ? s1 : s0, lado * o.d), K = obraCara(a, b), c = prCx(L, K), l = K.L, S = s => lado > 0 ? s - s0 : s1 - s, xs = S(lado > 0 ? 6.5 : 4.3);
      // beiril: o muro queda debaixo da lousa. A auga corre polo lado de fóra, que no marco é +z se a cara mira cara a fóra
      const w0 = Math.max(0.1, xs - 3.9), w1 = Math.min(l - 0.1, xs + 3.9); L.muro.add(obraCaixa(w1 - w0, 1.15, 0.4, (w0 + w1) / 2, -0.48, 0.85, [3, 3]).applyMatrix4(K.M));
      c('vcol', l, 0.2, 1.72, l / 2, 0.06, 0.28, '#a9a69d'); emblemaChan(K, 0, l, -0.58, 1.14, 0.16);
      const ar = (r, k) => { const s = new THREE.Shape(); s.moveTo(-r, -0.85); s.lineTo(-r, -0.42); s.quadraticCurveTo(-r * 0.62, k, 0, k); s.quadraticCurveTo(r * 0.62, k, r, -0.42); s.lineTo(r, -0.85); return new THREE.ShapeGeometry(s, 8); };
      for (const [r, k, z, q] of [[2.12, -0.02, 1.056, '#8b8475'], [1.85, -0.14, 1.06, '#0c0f0c']]) { const g = ar(r, k); g.translate(xs, 0, z); K.pon(L.vcol, g, q); }
      // varandas: barrotes verticais entre postes; no oeste, pártense no pilar
      const tr = lado > 0 ? [[0.05, S(6.9) - 0.46], [S(6.9) + 0.46, l - 0.05]] : [[0.05, l - 0.9]];
      for (const [x0, x1] of tr) { const n = Math.max(1, Math.round((x1 - x0) / 1.7)); emblemaVaranda(L, K, x0, 0, x1, 0, 0.18, 1.02, cr, MINIMA.on ? 0.26 : 0.13); for (let i = 0; i <= n; i++) c('vcol', 0.06, 1.1, 0.06, lerp(x0, x1, i / n), 0.7, 0, '#7f8688'); emblemaFreo(K, x0, 0, x1, 0, 1.2, 'varanda'); }
      if (lado > 0) pvPilar(L, K, c, S(6.9));
      else { // muro de bloque e espello do cruce
        const Kb = obraCara(pt(-7.5, -o.d), pt(-0.35, -o.d)), cb = prCx(L, Kb); cb('cal', Kb.L, 1.5, 0.2, Kb.L / 2, 0.7, 0, '#8d8a80'); for (let y = 0.3; y < 1.4; y += 0.26) cb('vcol', Kb.L, 0.02, 0.215, Kb.L / 2, y, 0, '#77746b'); emblemaFreo(Kb, 0, 0, Kb.L, 0, 1.5, 'muro');
        const x = 4.5; cb('vcol', 0.06, 2.9, 0.06, x, 1.45, 0.45, '#2b3134'); const e = (r, h, z, lote, q) => { const g = new THREE.CylinderGeometry(r, r, h, 18); g.rotateX(Math.PI / 2); g.translate(x, 2.75, z); Kb.pon(L[lote], g, q); }; e(0.36, 0.06, 0.52, 'vcol', '#2f5d4a'); e(0.32, 0.02, 0.56, 'vidro', '#aebac0'); }
    }
  });
  rixido(B, scene, W, ...polyCentroid(o.casa), L => pvCasa(L));
  rixido(B, scene, W, ...polyCentroid(o.garaxe), L => { const P = o.garaxe, H = 2.9; malePlanta(L, 'cal', P, -1, H, '#c3c2ba'); L.vcol.add(colorize(obraPlanta(P.map(([x, z]) => { const c = polyCentroid(P); return [x + (x - c[0]) * 0.05, z + (z - c[1]) * 0.05]; }), H, H + 0.12), '#6d6c66'));
    P.forEach((a, i) => { const K = obraCara(a, P[(i + 1) % 4]), c = prCx(L, K); for (let k = 0; k < 9; k++) c('vcol', 0.12 + cenHash(k, 1877, i) * 0.5, 0.2 + cenHash(k, 1878, i) * 0.35, 0.012, 0.4 + cenHash(k, 1879, i) * (K.L - 0.8), 0.16, 0.002, '#9d9c90'); if (i === 1) { c('vcol', 2.5, 2.2, 0.06, K.L / 2, 1.1, 0, '#6b4630'); for (const x of [-0.02, -1.24, 1.24]) c('vcol', 0.04, 2.2, 0.08, K.L / 2 + x, 1.1, 0.01, '#4b2f20'); } }); vxCol(P, H, 1); });
  o.vellas.forEach((P, i) => rixido(B, scene, W, ...polyCentroid(P), L => pvVella(L, P, i)));
  G.namedZones.push({ n: 'Ponte da Virxe', p: [pt(-1, 9.5), pt(12.6, 9.5), pt(12.6, -9.5), pt(-1, -9.5)] }); pvRua(B); virxeConstrue(B, scene, M); rdRemata(M, scene);
}
/* pilar de granito con remate a dúas augas e nicho en relevo cara á beirarrúa */
function pvPilar(L, K, c, x) {
  const gr = '#8a8272', cl = '#b3a892', peza = (pts, d, z, q, lote = 'cal') => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(x, 0.16, z); K.pon(L[lote], g, q); };
  c('vcol', 0.98, 0.2, 0.84, x, 0.25, 0, '#77705f'); peza([[-0.4, 0.18], [0.4, 0.18], [0.4, 1.28], [0, 1.58], [-0.4, 1.28]], 0.64, -0.32, '#837c6b'); peza([[-0.5, 1.24], [0, 1.6], [0.5, 1.24], [0.5, 1.34], [0, 1.72], [-0.5, 1.34]], 0.78, -0.39, '#6f6a5b', 'vcol');
  const nicho = (w, y0, y1, d, q) => { const s = new THREE.Shape(); s.moveTo(-w, y0); s.lineTo(w, y0); s.lineTo(w, y1); s.quadraticCurveTo(w, y1 + w * 0.75, 0, y1 + w * 1.35); s.quadraticCurveTo(-w, y1 + w * 0.75, -w, y1); const g = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false, curveSegments: 6 }); g.translate(x, 0.16, -0.34 - d); K.pon(L.vcol, g, q); };
  nicho(0.27, 0.34, 1.0, 0, gr); nicho(0.215, 0.4, 0.98, 0.014, cl);
  const t = new THREE.TorusGeometry(0.1, 0.02, 6, 14); t.scale(0.8, 1.15, 1); t.translate(x, 1.08, -0.365); K.pon(L.vcol, t, '#8d836e'); const n = new THREE.SphereGeometry(0.055, 8, 6); n.scale(0.8, 1.3, 0.4); n.translate(x, 1.08, -0.36); K.pon(L.vcol, n, '#978c76');
  const p = goypPunto(K, x, 0, 0); addOBB(p.x, p.z, 0.46, 0.4, K.ry, 1.85, 'pilar', 0);
}
/* persiana branca baixada, con vista gris; `ladrillo`: faixa de ladrillo á vista por riba ou ao lado */
function pvOco(L, K, x, y, w, h, o = {}) {
  const c = prCx(L, K); if (o.vella) { c('vcol', w + 0.16, h + 0.14, 0.02, x, y + 0.02, 0.006, '#8d5440'); for (let k = 0; k < h / 0.11; k++) c('vcol', w + 0.16, 0.014, 0.022, x, y - h / 2 + k * 0.11, 0.008, '#b0a595'); }
  if (o.tapiada) { c('vcol', w, h, 0.02, x, y, 0.01, o.tapiada); if (o.tapiada === '#85483a') for (let k = 0; k < h / 0.1; k++) c('vcol', w, 0.016, 0.024, x, y - h / 2 + k * 0.1, 0.012, '#b3a99a'); return; }
  c('vcol', w, h, 0.05, x, y, 0.005, '#d5d6d3'); for (let k = 1; k < h / 0.16; k++) c('vcol', w - 0.06, 0.012, 0.054, x, y - h / 2 + k * 0.16, 0.006, '#aeb1af'); c('vcol', w, 0.24, 0.1, x, y + h / 2 - 0.12, 0.01, '#dfe0dc'); c('vcol', w + 0.14, 0.05, 0.14, x, y - h / 2 - 0.03, 0.04, '#9a968b');
}
function pvCano(L, K, x, H, z = 0.1) { const g = new THREE.CylinderGeometry(0.05, 0.05, H, 7); g.translate(x, H / 2, z); K.pon(L.vcol, g, '#cfd1cc'); }
/* a casa do 255: recebo ocre, dous miradoiros pechados á rúa e o lateral cego cara ao regato */
function pvCasa(L) {
  const P = PV.casa, H = 6.5, oc = '#aa9668', os = '#c6b793', gris = '#8a887f'; malePlanta(L, 'cal', P, -1.2, H, os); pvTeito(L, P, H, 2.2, '#9a7f6c');
  { const K = obraCara(P[0], P[1]), c = prCx(L, K), l = K.L; c('cal', l, H + 0.6, 0.04, l / 2, H / 2 - 0.3, 0.02, oc); c('vcol', l, 0.4, 0.06, l / 2, 0.2, 0.03, '#8f8a7c');
    // baixo: porta branca e estreita e dúas fiestras con remendo de cemento
    for (const x of [1.5, 7.85]) { c('vcol', 0.95, 2.95, 0.02, x, 1.5, 0.045, gris); rdFies(L, K, x, 1.75, 0.72, 1.5, 2, '#e0e0da', 0.06); } c('vcol', 1.0, 2.35, 0.08, 5.3, 1.2, 0.04, '#d9dad5'); c('vcol', 0.1, 0.03, 0.05, 5.65, 1.1, 0.1, '#55585a'); c('vcol', 0.74, 0.5, 0.09, 5.3, 1.95, 0.04, '#b9c0c0');
    for (const [x0, x1] of [[0.35, 3.7], [5.55, 9.1]]) { const m = (x0 + x1) / 2, w = x1 - x0; c('cal', w, 3.0, 0.85, m, 4.72, 0.42, oc); c('vcol', w + 0.12, 0.2, 0.98, m, 3.16, 0.45, '#b6a47f'); c('vcol', w - 0.3, 0.14, 0.7, m, 3.0, 0.35, '#93866a');
      const F = { L: w, ry: K.ry, M: K.M.clone().multiply(new THREE.Matrix4().makeTranslation(x0, 0, 0.85)) }; F.pon = (lo, g, q) => { g.applyMatrix4(F.M); lo.add(q ? colorize(g, q) : g); return g; }; pvOco(L, F, w / 2, 4.75, 1.75, 1.75);
      // plástico gris que tapa o miradoiro
      const g = new THREE.SphereGeometry(1, 14, 7, 0, 6.2832, 0, Math.PI / 2), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const k = 1 + (cenHash(Math.round(q.getX(i) * 9), 1881, Math.round(q.getZ(i) * 9)) - 0.5) * 0.07; q.setXYZ(i, q.getX(i) * k, q.getY(i) * k, q.getZ(i) * k); } g.scale(w / 2 + 0.22, 0.62, 0.86); g.computeVertexNormals(); g.translate(m, 6.2, 0.28); K.pon(L.vcol, g, '#70756f'); }
    pvCano(L, K, l - 0.06, H - 0.1, 0.1); }
  { const K = obraCara(P[1], P[2]), c = prCx(L, K); pvOco(L, K, 3.4, 4.75, 0.85, 1.45, { vella: 1 }); pvOco(L, K, 6.5, 4.7, 1.7, 1.55); pvOco(L, K, 7.85, 4.6, 0.7, 1.5, { tapiada: '#85483a' }); pvOco(L, K, 9.35, 4.55, 0.45, 0.85, { vella: 1 }); pvOco(L, K, 10.9, 4.55, 0.65, 1.35, { tapiada: '#7d6a5b' });
    for (const [x, w] of [[3.4, 1.0], [6.5, 1.9], [10.1, 2.0]]) c('vcol', w, 0.55, 0.02, x, 2.62, 0.01, gris); pvOco(L, K, 7.95, 1.75, 0.75, 1.75, { tapiada: gris }); pvOco(L, K, 3.4, 1.65, 0.8, 1.15); rdFies(L, K, 6.5, 1.72, 1.6, 1.25, 1, '#e0e0da'); rdFies(L, K, 9.65, 1.72, 0.75, 1.2, 3, '#e0e0da'); rdFies(L, K, 10.55, 1.72, 0.75, 1.2, 4, '#e0e0da');
    for (const x of [0.12, 8.5, K.L - 0.12]) pvCano(L, K, x, H - 0.05); for (let i = 0; i < 26; i++) { const x = cenHash(i, 1883, 1) * K.L, h = 0.5 + cenHash(i, 1883, 2) * 1.4; c('vcol', 0.05 + cenHash(i, 1883, 3) * 0.1, h, 0.006, x, (i % 3 ? H - 0.15 : 3.9) - h / 2, 0.002, '#b7a783'); }
    c('vcol', 0.7, 1.5, 0.06, -0.12, 0.85, -0.02, '#23272a'); }
  { const K = obraCara(P[2], P[3]); for (const y of [1.7, 4.7]) for (const x of [2, 5.4]) rdFies(L, K, x, y, 1.1, 1.25, 2, '#e0e0da'); }
  const K = obraCara(P[1], P[2]), c = prCx(L, K); c('vcol', 0.5, 1.3, 0.5, 11.2, H + 0.75, -1.5, '#d8d6cc'); c('vcol', 0.66, 0.09, 0.66, 11.2, H + 1.45, -1.5, '#c5c2b6'); vxCol(P, H, 1);
}
/* as casas vellas de enfronte: cal gastada, fiestras altas e estreitas e tella con musgo */
function pvVella(L, P, i) {
  const H = [5.3, 6.9][i], tenda = i === 1; malePlanta(L, 'cal', P, -1.2, H, ['#c0b290', '#cfc8b6'][i]); pvTeito(L, P, H, 1.6, ['#8d7a5c', '#9a7460'][i], 0.5); const K = obraCara(P[0], P[1]), c = prCx(L, K), l = K.L; c('cal', l, H + 0.5, 0.05, l / 2, H / 2 - 0.25, 0.02, ['#c4bda9', '#d2cbb9'][i]); c('vcol', l, 0.5, 0.07, l / 2, 0.25, 0.03, '#8b8678');
  const n = tenda ? 3 : 5; for (let k = 0; k < n; k++) { const x = 0.95 + k * (l - 1.9) / (n - 1), y = tenda ? 4.9 : 3.85; c('vcol', 0.86, 1.62, 0.03, x, y, 0.04, '#ddd8c8'); c('vcol', 0.62, 1.42, 0.05, x, y, 0.04, '#5b6569'); c('vcol', 0.05, 1.42, 0.06, x, y, 0.045, '#d5d2c6'); c('vcol', 0.62, 0.05, 0.06, x, y + 0.25, 0.045, '#d5d2c6'); c('vcol', 0.9, 0.34, 0.16, x, y - 0.83, 0.08, '#555a5b');
    if (!tenda) { c('vcol', 0.96, 2.3, 0.03, x, 1.2, 0.04, '#d6d0be'); c('vcol', 0.76, 2.12, 0.06, x, 1.1, 0.04, ['#5b2a25', '#4c4a45', '#6c7c8e', '#566779', '#7d8489'][k]); } }
  // baixo comercial pechado, sen rótulo
  if (tenda) { c('vcol', l - 0.6, 2.9, 0.06, l / 2, 1.5, 0.03, '#b9b8b2'); for (const [x, w, q] of [[1.7, 1.9, '#33434b'], [3.9, 1.0, '#42484b'], [6.2, 2.0, '#33434b']]) c('vidro', w, 2.1, 0.08, x, 1.4, 0.03, q); c('vcol', l - 0.6, 0.45, 0.12, l / 2, 2.85, 0.05, '#3b4650'); }
  if (tenda) { const E = obraCara([497.38, -640.35], [497.29, -637.1]), m = prCx(L, E); m('vcol', 1.1, 1.72, 0.03, 1.65, 4.9, 0.03, '#e3dece'); m('vcol', 0.86, 1.5, 0.05, 1.65, 4.9, 0.03, '#5b6569'); m('vidro', 1.9, 2.1, 0.08, 1.65, 1.4, 0.03, '#33434b'); m('vcol', 3.2, 0.45, 0.12, 1.65, 2.85, 0.03, '#3b4650'); }
  else { const N = obraCara(P[3], P[0]), m = prCx(L, N); for (const x of [3.2, 7.2]) { m('vcol', 1.1, 1.75, 0.04, x, 3.7, 0.01, '#6d6250'); m('vcol', 0.86, 1.5, 0.05, x, 3.7, 0.02, '#4a463d'); } for (let k = 0; k < 18; k++) { const h = 0.5 + cenHash(k, 1889, 2) * 1.6; m('vcol', 0.1 + cenHash(k, 1889, 3) * 0.2, h, 0.006, cenHash(k, 1889, 1) * N.L, H - 0.1 - h / 2, 0.002, '#a89874'); } }
  const q = goypPunto(K, l / 2, 0, -4.6); addOBB(q.x, q.z, l / 2, 4.6, K.ry, H + 5, 'edif'); G.buildingsList.push({ cx: q.x, cz: q.z, poly: P, H, y0: 0, use: 1 });      // á rúa, a ras da fachada: entre ela e o farol hai que poder pasar
}
/* cebreados das dúas beiras, beirarrúa vermella do cruce e sinal de resalto */
function pvRua(M) {
  const pt = PV.pt, cu = (P, Q) => { rdChan(M.asfalto, [...P].reverse(), 0.078, null, 12, 5); rdLina(M.raia, P, 0.16, 0.1); for (const [a, b] of Q) rdLina(M.raia, [a, b], 0.4, 0.1); };
  cu([[1.6, 4.75], [4, 4.1], [6.5, 3.6], [9, 3.4], [20.5, 3.4], [22.3, 3.7], [23.4, 4.75]].map(q => pt(...q)), Array.from({ length: 12 }, (_, i) => { const s = 5.4 + i * 1.45, d = s < 9 ? lerp(4.0, 3.5, (s - 5) / 4) : 3.5; return [pt(s, d + 0.1), pt(s + 0.9, 4.7)]; }));
  // ao norte do cruce, na Rúa Morín
  const n = (s, d) => [500.5 + 0.325 * s - 0.946 * d, -670.9 - 0.946 * s - 0.325 * d]; cu([[11.6, 4.3], [12.2, 3.3], [13, 3.0], [25, 3.0], [28, 4.3]].map(q => n(...q)), Array.from({ length: 9 }, (_, i) => [n(13.2 + i * 1.5, 3.1), n(12.5 + i * 1.5, 4.25)]));
  rdChan(M.vcol, [pt(0.9, 5.3), pt(3.6, 5.3), pt(3.6, 7.5), pt(0.9, 7.5)], 0.165, '#a8685c');
  const p = obraPon(RD.W), [x, z] = pt(18, 5.5), yaw = Math.atan2(0.296, -0.955), tri = (r, q, d) => { const s = new THREE.Shape(); for (let k = 0; k < 3; k++) { const a = Math.PI / 2 + k * 2.0944; s.lineTo(r * Math.cos(a), r * Math.sin(a)); } const g = new THREE.ShapeGeometry(s); g.translate(0, 2.5, d); p(M.vcol, g, x, z, q, yaw); };
  { const s = new THREE.CylinderGeometry(0.035, 0.035, 2.95, 7); s.translate(0, 1.47, -0.04); p(M.vcol, s, x, z, '#9b9f9f', yaw); tri(0.5, '#b8282c', 0.02); tri(0.34, '#e9e9e2', 0.03); const r = new THREE.Shape(); r.moveTo(-0.2, 0); r.quadraticCurveTo(-0.1, 0.02, -0.07, 0.1); r.quadraticCurveTo(0, 0.16, 0.07, 0.1); r.quadraticCurveTo(0.1, 0.02, 0.2, 0); const g = new THREE.ShapeGeometry(r, 5); g.translate(0, 2.38, 0.04); p(M.vcol, g, x, z, '#1a1c1e', yaw);
    const d = new THREE.CylinderGeometry(0.5, 0.5, 0.02, 3); d.rotateX(Math.PI / 2); d.rotateZ(Math.PI); d.translate(0, 2.5, 0); p(M.vcol, d, x, z, '#8e9393', yaw); addCircCol0(x, z, 0.08, 2.9, 'sinal', 0); }
}
