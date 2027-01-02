'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · o regato de Rioseco
   Baixa por detrás do parque de López Suárez, pasa por baixo da Rúa do Doutor Casares e desemboca no Cabe onda a presa do Club Fluvial.
   O trazado sae de OpenStreetMap ("Rego do Torbido"), apartado das casas que o pisaban. Oscar avisou de que o que alí se pintaba coma un camiño é este regato.
   Cárgase antes ca core.js: aquí arriba só hai cálculo do terreo. Nada deste ficheiro gasta azar do mundo (R).
   ========================================================== */
const REGATO = {
  // dous treitos, augas abaixo: da Rúa do Doutor López Suárez a Doutor Casares, e de alí ao Cabe. Entre un e outro vai soterrado
  treitos: [[[795,-844],[787.2,-837.4],[760.6,-816.6],[752.5,-811.2],[749.7,-809.7],[743.7,-807.4],[737.3,-805.9],[730.7,-805],[716.8,-804.4],[691.9,-804.5],[684.7,-803.9],[677.6,-802.7],[667.2,-800],[657.3,-796.3],[647.9,-791.7],[636.3,-785.3],[630.7,-783.1],[625.2,-782],[613.9,-781.8],[605,-780.9],[596,-778.4],[590.4,-775.8],[587.8,-774.1],[583.1,-770.1],[580.9,-767.6],[577.1,-762.1],[573.9,-756],[567.3,-739.6],[562.9,-730.4],[547.5,-707.8],[539.9,-695.8],[535,-686.5],[529.6,-674.2],[526.8,-668.7],[523.3,-664.4],[519,-661.5],[516.5,-660.5],[513.9,-660],[508.1,-659.7]],[[486,-662.5],[479.6,-662.8],[470.2,-661.6],[464.4,-659.6],[459.1,-656.6],[456.7,-654.7],[452.4,-650.3],[448.5,-645.2],[435.6,-625.6],[431.3,-620.3],[424.2,-612.6],[420.5,-606.4],[417,-596.2],[415.4,-575.4],[413.3,-565.5],[409.9,-556.2],[405.3,-547.5],[401.7,-541.9],[395.9,-533.8],[391.7,-528.6],[387.2,-523.8],[382.4,-519.8],[377.1,-516.9],[371.4,-515.4],[368.5,-515.2],[362.5,-515.8],[356.3,-517.5],[350,-520],[340.4,-524.9]]],
  leito: 1.0, beira: 2.9, fondo: 0.8,        // medio ancho do leito, ata onde baixa a herba e canto afonda
  altura: 1.6, paso: 1.43, nome: 'Regato de Rioseco',
};
{ const o = REGATO, C = 12, M = new Map(), r = { e: 99, px: 0, pz: 0, tx: 1, tz: 0 }; let X0 = 1e9, X1 = -1e9, Z0 = 1e9, Z1 = -1e9;
  o.treitos.forEach((P, k) => { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = { a, L, ux: (b[0] - a[0]) / L, uz: (b[1] - a[1]) / L, ini: i === 1, fin: i === P.length - 1 && k === 0 };
    const x0 = Math.min(a[0], b[0]) - 11, x1 = Math.max(a[0], b[0]) + 11, z0 = Math.min(a[1], b[1]) - 11, z1 = Math.max(a[1], b[1]) + 11; X0 = Math.min(X0, x0); X1 = Math.max(X1, x1); Z0 = Math.min(Z0, z0); Z1 = Math.max(Z1, z1);
    for (let u = Math.floor(x0 / C); u <= Math.floor(x1 / C); u++) for (let v = Math.floor(z0 / C); v <= Math.floor(z1 / C); v++) { const q = u * 1e4 + v; if (!M.has(q)) M.set(q, []); M.get(q).push(s); } } });
  o.caixa = [X0, X1, Z0, Z1];
  /* e: metros ata o eixo; 99 lonxe del ou alén das bocas dos canos */
  o.e = (x, z) => { if (x < X0 || x > X1 || z < Z0 || z > Z1) return 99; const l = M.get(Math.floor(x / C) * 1e4 + Math.floor(z / C)); if (!l) return 99; let m = 99;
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
  const [a, b] = o.treitos, boca = (p, q) => { const T = caneTramo(p, q), [x, z] = T.at(1.9), ry = T.ry + Math.PI / 2, y0 = -terrainH(x, z);      // obraPon conta dende o chan, que aquí é o leito
    pon(A.pedra, obraCaixa(6.4, 1.55, 0.5, 0, y0 - 0.32, 0, [3, 3]), x, z, null, ry); pon(A.coio, obraCaixa(6.6, 0.14, 0.66, 0, y0 + 0.5, 0), x, z, '#8b877b', ry);
    const s = new THREE.Shape(); s.absarc(0, 0, 0.72, 0, Math.PI); s.lineTo(-0.72, -0.55); s.lineTo(0.72, -0.55); const g = new THREE.ShapeGeometry(s, 8), v = new THREE.RingGeometry(0.72, 0.94, 14, 1, 0, Math.PI); g.translate(0, y0 - 0.42, 0.262); v.translate(0, y0 - 0.42, 0.264); pon(A.coio, g, x, z, '#0d100c', ry); pon(A.coio, v, x, z, '#8f8a7c', ry); addOBB(x, z, 3.2, 0.25, ry, 0.5, 'muro', 0); };
  boca(a[0], a[1]); boca(a[a.length - 1], a[a.length - 2]); boca(b[0], b[1]);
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
