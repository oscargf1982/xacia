'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Casco antigo: Rúa do Cardeal, Praza de España,
   Doutor Teixeiro, Rúa do Comercio e Praza do Doutor Goyanes
   Cada casa do Catastro que dá a estas rúas leva fachada propia: cantería
   dourada, cal de cores, balcóns de forxa, galerías brancas e miradoiros.
   O aspecto sae dunha semente fixa por casa; CENTRO.casas fixa as que se
   recoñecen nas fotos de referencia de Oscar.
   Todas as fachadas comparten unhas poucas láminas (atlas) para gastar pouco.
   ========================================================== */
const CENTRO = {
  publicos: ['Casa da Cultura', 'Hospital do Santo Espírito'],
  ruas: ['Rúa do Cardeal Rodrigo de Castro', 'Rúa do Doutor Teixeiro', 'Rúa do Comercio'],
  prazas: { 'Praza de España': [[-24, 262], [-19, 258.5], [4, 259], [30, 261.5], [40, 259], [40, 268], [31, 272], [15, 279], [-11, 285], [-14, 281], [-17, 274]],
    'Praza do Doutor Goyanes': [[-97, 175], [-76, 175], [-71, 177], [-71, 184], [-67.5, 188.5], [-72, 195], [-78.5, 193.5], [-83, 187], [-95, 197], [-98, 188]] },
  chans: { 'Praza de España': [[-28, 256], [-5, 249], [3, 254], [38, 258], [38, 268], [33, 274], [24, 280], [8, 284], [-10, 291], [-20, 288], [-28, 276], [-30, 262]],
    'Praza do Doutor Goyanes': [[-104.5, 172], [-76, 171.5], [-69, 173], [-65, 186], [-70, 197], [-79, 199], [-97, 203], [-102, 196], [-105.5, 183]] },
  // [punto dentro da casa, aspecto]
  casas: [
    [[-147, 405], { est: 'rosado', todo: 1 }], [[-118, 432], { est: 'branco', todo: 1, toldo: null, baixo: 'tenda', rotulo: 'BANCO DO CABE' }],
    [[-81, 361], { est: 'soar', cor: 0, pisos: ['corrido'], baixo: 'portas' }], [[-86, 372], { est: 'cal', cor: '#c49a80', pisos: ['balcons', 'galeria'] }],
    [[-93, 385], { est: 'cal', cor: '#d8d2c4', pisos: ['galeria'] }], [[-103, 390], { est: 'soar', cor: 1, pisos: ['balcons', 'galeria'] }],
    [[-103, 402], { est: 'cal', cor: '#b39c74', pisos: ['fiestras'] }], [[-106, 407], { est: 'cal', cor: '#c9913f', pisos: ['miradoiro'] }],
    [[-112, 413], { est: 'soar', cor: 2, pisos: ['fiestras'] }], [[-111, 421], { est: 'soar', cor: 1, pisos: ['corrido'] }],
    [[-114, 338], { est: 'soar', cor: 0, pisos: ['abanos', 'balcons'], toldo: '#7c1c26' }], [[-117, 347], { est: 'cal', cor: '#dcd8cf', pisos: ['balcons', 'galarcos'] }],
    [[-120, 360], { est: 'soar', cor: 2, pisos: ['galeria', 'balcons'] }], [[-128, 379], { est: 'soar', cor: 1, pisos: ['balcons', 'galeria'] }],
    // Praza do Doutor Goyanes e entrada da Rúa do Comercio
    ...[[-82.5, 192], [-88, 195], [-93, 198]].map(p => [p, { est: 'peregrino', H: 10.6, todo: 1 }]), [[-60, 176], { est: 'cal', cor: '#bfb183', pisos: ['corrido', 'galeria'], baixo: 'tenda', arcos: false, toldo: null, rotulo: 'HERBAS A MENCIÑEIRA', todo: 1 }],
    [[-62, 191], { est: 'cal', cor: '#7f9fc0', pisos: ['anchas'], marco: '#dfe5e8', baixo: 'tenda', arcos: false, toldo: null, rotulo: 'FARMACIA', banda: '#e9ecec', letra: '#1d6b3a', zocolo: true, todo: 1 }],
    [[-80, 203], { est: 'soar', cor: 2, pisos: ['balcons', 'galeria', 'fiestras'], baixo: 'portas', arcos: false }],
    // Praza de España
    ...[[-22, 254], [-20, 250.5], [-25, 247]].map(p => [p, { est: 'cal', cor: '#cdb688', pisos: ['fiestras', 'galeria'], arcos: true, baixo: 'tenda', toldo: '#7c1c30', rotulo: 'TABERNA DA PRAZA' }]),
    [[-12, 249], { est: 'moderno', rotulo: 'LIBRARÍA O FACHO', baixo: 'tenda', arcos: false, toldo: null }], [[-2, 240], { est: 'cultura', rotulo: 'CASA DA CULTURA' }],
    ...[[5, 253], [3, 251], [10, 245], [7, 249], [11, 250], [2, 247]].map(p => [p, { est: 'amarelo', rotulo: 'TECIDOS A PRAZA', arcos: false, toldo: '#6a1a24' }]),
    [[16, 253], { est: 'cal', cor: '#86847e', pisos: ['balcons', 'fiestras'], baixo: 'portas' }], [[24, 252], { est: 'soar', cor: 2, pisos: ['balcons', 'galeria'], baixo: 'portas', arcos: true }],
    [[0, 288], { est: 'cal', cor: '#cf9f8c', pisos: ['balaustres', 'anchas'], baixo: 'tenda', arcos: false, toldo: null, rotulo: 'SEGUROS O PARAUGAS', banda: '#1f5fa8', marco: '#cfc3b0' }],
    [[-24, 274], { est: 'cal', cor: '#d3bd97', pisos: ['balcons', 'fiestras', 'galeria'], baixo: 'tenda', arcos: false, rotulo: 'BAZAR A PRAZA' }], [[-29, 263], { est: 'cal', cor: '#d3bd97', pisos: ['fiestras'], baixo: 'tenda' }],
    // Rúa do Doutor Teixeiro
    ...[[-11, 293], [-9, 298]].map(p => [p, { est: 'cal', cor: '#c48a22', pisos: ['franceses'], marco: '#ece8dc', baixo: 'tenda', arcos: false, toldo: null, zocolo: true }]), [[-5, 302], { est: 'cal', cor: '#c48a22', pisos: ['franceses'], marco: '#ece8dc', baixo: 'tenda', arcos: false, zocolo: true }],
    [[0, 295], { est: 'cal', cor: '#bd8a78', pisos: ['fiestras'], baixo: 'tenda', arcos: false, zocolo: true }],
  ],
  nomes: ['MODA A LÚA', 'CALZADOS O PASO', 'TECIDOS A AGULLA', 'REGALOS O FARO', 'XOIERÍA BRILO', 'BAZAR O TRINQUE', 'MERCERÍA O DEDAL', 'XOGUETES TROULA', 'ULTRAMARINOS DO CABE', 'PAPELARÍA O TINTEIRO', 'CONFITERÍA A MEL', 'CAFÉS O GRAN', 'BOLSOS A FIBELA', 'FLORES A XESTA', 'VIÑOS RIBEIRA', 'DISCOS A VOLTA'],
  rotulos: [[[-15, 283], 'A GACETA DO CABE']],
  todas: [], plano: null,
};
const cenHash = (x, z, k = 0) => { const v = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };

/* paredes que dan ás rúas do centro: [{ b, is, a, c, L, m, n, rua }], de esquerda a dereita vistas dende fóra */
function centroPlano() {
  if (CENTRO.plano) return CENTRO.plano;
  const S = []; for (const r of ROADS) if (r.type === 'ped' && CENTRO.ruas.includes(r.name)) for (let i = 1; i < r.pts.length; i++) S.push([r.pts[i - 1], r.pts[i], r.name]);
  // tiras de menos dun metro que o Catastro pon diante doutras casas (marquesiñas, voos): non se constrúen
  for (const b of OSM.bldgs) if (b.cat && !b.modelo && S.some(s => Math.hypot(b.p[0][0] - s[0][0], b.p[0][1] - s[0][1]) < 90)) { let per = 0; b.p.forEach((q, i) => { const w = b.p[(i + 1) % b.p.length]; per += Math.hypot(w[0] - q[0], w[1] - q[1]); }); if (2 * Math.abs(polyArea(b.p)) / per < 1.1) b.modelo = 1; }
  const casas = OSM.bldgs.filter(b => (b.cat || CENTRO.publicos.includes(b.n)) && b.p.length > 2 && !b.modelo && (enCarude(b.p[0][0], b.p[0][1]) || enClara(b.p[0][0], b.p[0][1]) || enCasares(b.p[0][0], b.p[0][1]) || enCampo(b.p[0][0], b.p[0][1]) || S.some(s => Math.min(Math.abs(b.p[0][0] - s[0][0]), Math.abs(b.p[0][0] - s[1][0])) < 90 && Math.min(Math.abs(b.p[0][1] - s[0][1]), Math.abs(b.p[0][1] - s[1][1])) < 90)));
  const dentro = (x, z, b0) => casas.some(b => b !== b0 && inPoly(x, z, b.p));
  const cal = (mx, mz, nx, nz) => {
    let best = null, bd = 14; for (const [p, q, n] of S) { const dx = q[0] - p[0], dz = q[1] - p[1], t = clamp(((mx - p[0]) * dx + (mz - p[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), ex = p[0] + dx * t - mx, ez = p[1] + dz * t - mz, d = Math.hypot(ex, ez); if (d < bd && (ex * nx + ez * nz) / (d || 1) > 0.5) { bd = d; best = n; } }
    for (const k in CENTRO.prazas) for (const o of [3, 7, 12]) if (!best && inPoly(mx + nx * o, mz + nz * o, CENTRO.prazas[k])) best = k;
    return best; };
  const out = [];
  for (const b of casas) {
    const P = b.p, n = P.length; let A2 = 0; for (let i = 0, j = n - 1; i < n; j = i++) A2 += P[j][0] * P[i][1] - P[i][0] * P[j][1];
    const E = []; for (let k = 0; k < n; k++) { const i = A2 > 0 ? n - 1 - k : k; let a = P[i], c = P[(i + 1) % n]; if (A2 > 0) [a, c] = [c, a]; const dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz); if (L < 0.05) continue;
      const o = [-dz / L, dx / L], m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], peg = dentro(m[0] + o[0] * 0.9, m[1] + o[1] * 0.9, b) || dentro(m[0] + o[0] * 2.2, m[1] + o[1] * 2.2, b); E.push({ i, a, c, L, o, m, peg, rua: peg || L < 0.6 ? null : cal(m[0], m[1], o[0], o[1]) }); }
    b.medianeiras = new Set(E.filter(e => e.peg).map(e => e.i));
    if (CENTRO.casas.some(q => q[1].todo && inPoly(q[0][0], q[0][1], P))) for (const e of E) if (!e.peg && !e.rua && e.L >= 0.6) e.rua = 'esquina';   // casas de esquina: todas as caras
    let g = null; const G0 = [];
    for (const e of E) { if (!e.rua) { g = null; continue; } if (g && g.o[0] * e.o[0] + g.o[1] * e.o[1] > 0.997 && Math.hypot(g.c[0] - e.a[0], g.c[1] - e.a[1]) < 0.1) { g.is.push(e.i); g.Ls.push(e.L); g.c = e.c; g.L += e.L; } else G0.push(g = { b, is: [e.i], Ls: [e.L], a: e.a, c: e.c, L: e.L, o: e.o, rua: e.rua }); }
    for (const q of G0) { q.m = [(q.a[0] + q.c[0]) / 2, (q.a[1] + q.c[1]) / 2]; out.push(q); }
  }
  return CENTRO.plano = out;
}
/* aspecto dunha casa: o das fotos ou un sorteado coa súa semente */
function centroAspecto(b) {
  if (b.aspecto) return b.aspecto;
  const [cx, cz] = polyCentroid(b.p), h = k => cenHash(cx, cz, k), de = (l, k) => l[Math.floor(h(k) * l.length)], fixo = CENTRO.casas.find(q => inPoly(q[0][0], q[0][1], b.p));
  const A = { est: h(1) < 0.45 ? 'soar' : 'cal', carp: h(4) < 0.78 ? '#efece2' : de(['#5a3a24', '#2f4a3a', '#6e2a22'], 5), baixo: h(6) < 0.72 ? 'tenda' : 'portas', arcos: h(7) < 0.2, toldo: h(8) < 0.4 ? de(['#7c1c26', '#1f5a3a', '#c9b98a', '#24425e', '#a86a1c'], 9) : null, nome: Math.floor(h(10) * CENTRO.nomes.length) };
  A.cor = A.est === 'soar' ? Math.floor(h(2) * 3) : de(['#d9d4c6', '#cdb27c', '#c49a80', '#c9a15a', '#93a7b0', '#d5cbb0', '#a9b49a'], 3);
  A.pisos = [de(['balcons', 'balcons', 'corrido', 'fiestras'], 11), de(['galeria', 'balcons', 'fiestras', 'miradoiro', 'galeria'], 12)];
  if (enCarude(cx, cz)) Object.assign(A, { est: 'cal', liso: 1, arcos: false, toldo: null, carp: '#e2dfd5', marco: '#c4bfb2', cor: de(['#d9d5ca', '#cfc3a8', '#dcdad2', '#c2b08e', '#d2c8b8'], 13), baixo: h(14) < 0.5 ? 'garaxe' : 'vivenda', pisos: [de(['persianas', 'persianas', 'balcons'], 15), 'persianas'] });
  if (enCasares(cx, cz)) Object.assign(A, { arcos: false, toldo: null });
  if (enClara(cx, cz)) Object.assign(A, { baixo: 'portas', toldo: null, arcos: false });
  return b.aspecto = Object.assign(A, fixo && fixo[1]);
}

/* apunta as fachadas do centro na lista de fachadas propias de city.js (as que xa teñen dono respéctanse) */
function centroPon(SPEC, SEGS, poiOf) {
  const usado = new Set();
  for (const q of centroPlano()) {
    const { b, is, L } = q, prev = SPEC.get(b); if (prev && is.some(i => prev.has(i))) continue; if (prev && ![...prev.values()][0].F.centro) continue;
    const A = centroAspecto(b), poi = poiOf.get(b), F = { id: 'centro', centro: true, A, q, H: A.H || null, ref: q.m, alza: centroAlza(q.m), poi: poi && !usado.has(b) && L > 3 ? poi : null, medianeira: A.est === 'soar' ? '#8d8472' : { rosado: '#b89a88', branco: '#cfccc2', moderno: '#b9b6ac', cultura: '#b5a88e', convento: '#9a9079', amarelo: '#bba06a', peregrino: '#8f7a55' }[A.est] || A.cor, relevo: V => centroRelevo(F, V) };
    const D = L > 3.4 && (F.poi || A.baixo === 'tenda' || A.baixo === 'escaparate') && A.est !== 'rosado' && A.est !== 'cultura' && A.est !== 'peregrino'; F.tendas = D ? [0.35, L - 0.7] : null; F.rotulo = A.rotulo ? A.rotulo : F.poi ? F.poi.n.toUpperCase().slice(0, 26) : CENTRO.nomes[(A.nome + (usado.size % 3)) % CENTRO.nomes.length]; F.bar = !!q.bar; for (const [p, t] of CENTRO.rotulos) if (Math.hypot(p[0] - q.m[0], p[1] - q.m[1]) < 3) F.rotulo = t;
    if (F.poi) usado.add(b); const M = prev || new Map(); let acc = 0; is.forEach((i, k) => { M.set(i, { F, Lt: L, u0: acc / L, u1: (acc + q.Ls[k]) / L }); acc += q.Ls[k]; }); SPEC.set(b, M); SEGS.push({ b, a: q.a, c: q.c }); q.F = F;
  }
}

/* ---------- reparto da fachada en metros: vale para o debuxo e para o relevo ---------- */
function centroReparto(F, L, H) {
  const A = F.A, n = H < 5.2 || A.est === 'convento' ? 0 : Math.max(1, Math.round((H - 3.7) / 3.1)), g = n ? Math.min(3.8, H * 0.55) : H, cor = n ? 0.32 : 0.25, fh = n ? (H - g - cor) / n : 0;
  const nb = Math.max(1, Math.round(L / (A.est === 'branco' ? 3.6 : A.est === 'rosado' ? 3.4 : A.est === 'cultura' ? 2.4 : A.est === 'amarelo' ? 3 : A.pisos.includes('miradores') ? 4.05 : A.liso ? 3.2 : 2.75))), sp = L / nb, pisos = [];
  for (let i = 0; i < n; i++) { let t = { rosado: 'rosado', moderno: 'cintas', cultura: 'cultura', amarelo: 'amarelo', peregrino: i ? 'galarcos' : 'balcons' }[A.est] || (A.est === 'branco' ? (i ? 'altas' : 'balcons') : A.pisos[Math.min(i, A.pisos.length - 1)]); if (L < 3.2 && !['rosado', 'cintas', 'cultura', 'amarelo'].includes(t)) t = L < 1.7 ? 'cego' : t === 'corrido' || t === 'miradoiro' || t === 'balaustres' ? 'balcons' : t; if (t === 'miradoiro' && nb < 2) t = 'galeria'; pisos.push({ t, y: g + i * fh, h: fh }); }
  return { n, g, cor, fh, nb, sp, pisos, mir: Math.floor(nb / 2) };
}
const CEN_W = 1.02;
function centroRelevo(F, V) {
  const { L, H } = V, A = F.A, D = centroReparto(F, L, H), fe = F.ferro = []; F.D = D; if (L < 1.7) return V.peza(0, 0, H - 0.22, L, 0.22, 0.2);
  V.peza(0, -0.02, H - 0.2, L + 0.04, 0.2, 0.38); V.saca(0, H - D.cor, L, 0.14, 0.16); if (D.n) V.saca(0, D.g - 0.14, L, 0.2, 0.1);
  const balcon = (u, w, y, d = 0.62) => { V.peza(0, u, y - 0.14, w, 0.14, d); if (w < 3.4) for (const c of [u + 0.18, u + w - 0.34]) V.peza(0, c, y - 0.42, 0.16, 0.28, d * 0.6); else for (let c = u + 0.3; c < u + w - 0.2; c += 1.3) V.peza(0, c, y - 0.42, 0.16, 0.28, d * 0.6); fe.push([u + 0.03, w - 0.06, y, d - 0.04]); };
  for (const { t, y, h } of D.pisos) {
    if (t === 'balcons' || t === 'abanos') for (let k = 0; k < D.nb; k++) { const w = Math.min(1.75, D.sp - 0.2); balcon((k + 0.5) * D.sp - w / 2, w, y + 0.1); }
    else if (t === 'corrido') balcon(0.3, L - 0.6, y + 0.1, 0.8);
    else if (t === 'balaustres') { const w = Math.min(L * 0.5, 7), u = (L - w) / 2; V.peza(0, u, y - 0.12, w, 0.2, 0.95); V.balaustrada(0, u + 0.08, u + w - 0.08, y + 0.08, 0.72, 0.85); V.peza(0, u, y + 0.8, w, 0.12, 0.95, 0.75); for (const c of [u, u + w - 0.2]) V.peza(0, c, y + 0.08, 0.2, 0.84, 0.95); }
    else if (t === 'miradores') for (let k = 0; k < D.nb; k++) { const w = D.sp * 0.62; V.saca((k + 0.5) * D.sp - w / 2, y + 0.05, w, h - 0.1, 0.6); }
    else if (t === 'cintas') V.saca(0, y - 0.1, L, 1.05, 0.14);
    else if (t === 'amarelo') { const p = L > 3.2 ? 0.5 : 0.28; for (const u of [0, L - p]) V.saca(u, y, p, h, 0.16); V.peza(0, 0, y - 0.08, L, 0.12, 0.2); if (L > 3.2) for (let k = 0; k < D.nb; k++) fe.push([(k + 0.5) * D.sp - 0.95, 1.9, y + 0.35, 0.22]); }
    else if (t === 'franceses') for (let k = 0; k < D.nb; k++) fe.push([(k + 0.5) * D.sp - 0.58, 1.16, y + 0.2, 0.16]);
    else if (A.soportal && t === 'galeria' && y === D.g) { const n = Math.max(2, Math.round(L / 2.6)); V.saca(0.04, y + 0.04, L - 0.08, h - 0.08, 1.6); V.peza(0, 0, y - 0.22, L, 0.26, 1.7); V.peza(0, 0, y + h - 0.1, L, 0.12, 1.72); for (let k = 0; k <= n; k++) V.peza(0, k * (L - 0.24) / n, 0, 0.24, y - 0.2, 1.6, 1.36); }
    else if (t === 'galeria' || t === 'galarcos') { V.saca(0.12, y + 0.04, L - 0.24, h - 0.08, 0.55); V.peza(0, 0.06, y + h - 0.1, L - 0.12, 0.1, 0.66); V.peza(0, 0.06, y - 0.02, L - 0.12, 0.12, 0.62); }
    else if (t === 'miradoiro') { const w = Math.min(D.sp * 1.1, 3.2), u = (D.mir + 0.5) * D.sp - w / 2; V.saca(clamp(u, 0.1, L - w - 0.1), y + 0.02, w, h - 0.04, 0.75); V.peza(0, clamp(u, 0.1, L - w - 0.1) - 0.05, y - 0.05, w + 0.1, 0.13, 0.85); }
    else if (t === 'rosado' && L > 3.2) for (let k = 0; k <= D.nb; k++) { const w = 0.62, u = clamp(k * D.sp - w / 2, 0, L - w); V.saca(u, y, w, h, 0.22); }
  }
  if (A.baixo === 'columnas' && D.n) for (let k = 0; k <= D.nb; k++) { const u = clamp(k * D.sp - 0.3, 0, L - 0.6); V.peza(0, u, 0, 0.6, D.g - 0.1, 0.45); }
  const estreita = F.q.rua === 'Rúa do Doutor Teixeiro';
  if (D.n && A.est === 'rosado') V.peza(3, 0, D.g - 0.55, L, 0.42, 0.95);
  else if (F.tendas && D.n) { V.saca(F.tendas[0], 2.98, F.tendas[1], 0.5, 0.12); if (A.toldo && !F.bar && !estreita) V.toldo(3, F.tendas[0], 2.95, F.tendas[1], 1.2, 0.55); }
}

/* ---------- debuxo ---------- */
const CEN_TINTA = ['#a58c5f', '#96835f', '#8d8776'];
function centroPinceis() {
  if (CENTRO.tex) return CENTRO.tex;
  const az = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), gra = (x, W, H, n, f) => { for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${az() < 0.5 ? '255,250,240' : '30,22,12'},${az() * f})`; x.fillRect(az() * W, az() * H, 1 + az() * 2, 1 + az() * 2); } };
  const pedra = cnv(512, 512), p = pedra.getContext('2d'); p.fillStyle = '#d9d6ce'; p.fillRect(0, 0, 512, 512);   // 4 × 4 m de perpiaños
  for (let r = 0; r < 9; r++) { const y0 = Math.round(r * 512 / 9), h = Math.round((r + 1) * 512 / 9) - y0; let u = -az() * 90; const u0 = u; while (u < 512) { let w = 70 + az() * 75; if (u + w > 470 + u0 + 60) w = 512 + u0 - u; const v = 190 + az() * 60, k = az(); for (const o of [0, 512]) { p.fillStyle = `rgb(${v + 4},${v - k * 6},${v - k * 18})`; p.fillRect(u + o, y0, w, h); p.fillStyle = 'rgba(40,30,18,.5)'; p.fillRect(u + o, y0 + h - 2, w, 2); p.fillRect(u + o, y0, 2, h); p.fillStyle = 'rgba(255,250,238,.35)'; p.fillRect(u + o + 2, y0, w - 2, 2); } u += w; if (u >= 512 + u0 - 1) break; } }
  gra(p, 512, 512, 9000, 0.14); for (let i = 0; i < 40; i++) { p.fillStyle = `rgba(50,40,24,${az() * 0.07})`; p.fillRect(az() * 512, az() * 512, 20 + az() * 60, 60 + az() * 160); }
  const cal = cnv(256, 256), c = cal.getContext('2d'); c.fillStyle = '#e6e4de'; c.fillRect(0, 0, 256, 256); gra(c, 256, 256, 3500, 0.07); for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(70,60,40,${az() * 0.06})`; c.fillRect(az() * 256, az() * 256, 6 + az() * 20, 40 + az() * 140); }
  return CENTRO.tex = { pedra, cal };
}
function centroDebuxa(F, L, H, x, e) {
  const A = F.A, D = F.D || centroReparto(F, L, H), T = centroPinceis(), [mx, mz] = F.q.m, az = (() => { let k = 40; return () => cenHash(mx, mz, k++); })();
  const R_ = (a, b, w, h, c, q = x) => { q.fillStyle = c; q.fillRect(a, b, w, h); }, txt = (cx, cy, s, t, c, mw) => { x.save(); x.translate(cx, cy); x.scale(0.01, -0.01); x.fillStyle = c; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `bold ${Math.round(s * 100)}px Georgia, serif`; x.fillText(t, 0, 0, mw ? mw * 100 : undefined); x.restore(); };
  const pano = (a, b, w, h, im, m, tin) => { const q = x.createPattern(im, 'repeat'); q.setTransform(new DOMMatrix([m / im.width, 0, 0, -m / im.width, a + az() * 4, b])); x.fillStyle = q; x.fillRect(a, b, w, h); x.globalCompositeOperation = 'multiply'; R_(a, b, w, h, tin); x.globalCompositeOperation = 'source-over'; };
  const pedra = (a, b, w, h, tin) => pano(a, b, w, h, T.pedra, 4, tin), cal = (a, b, w, h, tin) => pano(a, b, w, h, T.cal, 5, tin);
  const per = A.est === 'peregrino', soar = A.est === 'soar' || per, tp = per ? CEN_TINTA[0] : soar ? CEN_TINTA[A.cor] : A.est === 'branco' ? '#a3906c' : '#9a917e', mar = A.marco || { moderno: '#b9b6ac', cultura: '#b5a88e', amarelo: '#dcd7c8' }[A.est] || (soar ? '#b09a70' : '#a89d86'), carp = A.carp;
  const cerco = (a, b, w, h, g = 0.2, col = mar) => { R_(a - g, b - (b > 0.3 ? 0.12 : 0), w + 2 * g, h + g + (b > 0.3 ? 0.12 : 0), col); R_(a - g, b + h + g - 0.03, w + 2 * g, 0.03, 'rgba(255,248,230,.35)'); R_(a - g, b, 0.03, h + g, 'rgba(255,248,230,.25)'); R_(a + w + g - 0.03, b, 0.03, h + g, 'rgba(30,20,10,.35)'); R_(a - 0.04, b, w + 0.08, h + 0.04, 'rgba(30,20,10,.45)'); };
  // vidro con folla dobre; medio punto se arco
  const vidro = (a, b, w, h, o = {}) => { const { col = carp, fol = 2, ban = 3, arco = false, zoc = 0, lz = az() < 0.34, per = 0 } = o, forma = (q, g) => { q.beginPath(); if (arco) { q.moveTo(a + g, b); q.lineTo(a + w - g, b); q.lineTo(a + w - g, b + h - w / 2); q.arc(a + w / 2, b + h - w / 2, w / 2 - g, 0, Math.PI); q.closePath(); } else q.rect(a + g, b, w - 2 * g, h - g); };
    x.save(); forma(x, 0); x.fillStyle = col; x.fill(); forma(x, 0.05); x.clip(); const gr = x.createLinearGradient(0, b, 0, b + h); gr.addColorStop(0, '#262e33'); gr.addColorStop(1, '#6f838f'); x.fillStyle = gr; x.fillRect(a, b, w, h); R_(a + w * 0.1, b + h * 0.2, w * 0.22, h * 0.6, 'rgba(255,255,255,.1)');
    if (lz) { e.save(); forma(e, 0.05); e.clip(); R_(a, b + zoc, w, h - zoc, `rgba(255,${196 + az() * 30 | 0},${120 + az() * 40 | 0},${0.7 + az() * 0.3})`, e); }
    for (const q of lz ? [x, e] : [x]) { const c = q === x ? col : '#000'; for (let k = 1; k < fol; k++) R_(a + w * k / fol - 0.045, b, 0.09, h, c, q); const y1 = arco ? b + h - w / 2 : b + h; for (let k = arco ? ban : 1; k > 0 && k <= ban - (arco ? 0 : 1); k--) R_(a, b + zoc + (y1 - b - zoc) * k / ban - 0.022, w, 0.045, c, q); if (!arco) for (let k = 2; k < ban; k++) R_(a, b + zoc + (h - zoc) * k / ban - 0.022, w, 0.045, c, q); if (zoc) R_(a, b, w, zoc, c, q);
      if (arco) { q.strokeStyle = c; q.lineWidth = 0.045; for (let k = 1; k < 5; k++) { q.beginPath(); q.moveTo(a + w / 2, b + h - w / 2); q.lineTo(a + w / 2 + Math.cos(k * Math.PI / 5) * w, b + h - w / 2 + Math.sin(k * Math.PI / 5) * w); q.stroke(); } } }
    if (per) { R_(a, b + h * (1 - per), w, h * per, '#c9c3b2'); for (let k = b + h * (1 - per); k < b + h; k += 0.09) R_(a, k, w, 0.02, 'rgba(0,0,0,.22)'); if (lz) R_(a, b + h * (1 - per), w, h * per, '#000', e); }
    if (lz) e.restore(); x.restore(); };
  // galería de madeira branca: antepeito e follas de vidro
  const galeria = (a, b, w, h, arcos) => { const cb = A.gal || (soar || A.est === 'cal' ? '#e4e1d6' : carp), n = Math.max(2, Math.round(w / (arcos ? 0.95 : 0.7))), q = w / n; R_(a, b, w, h, cb); const lz = az() < 0.45;
    for (let k = 0; k < n; k++) { R_(a + k * q + 0.08, b + 0.12, q - 0.16, 0.5, A.gal ? '#d6d2c6' : '#cfcbbd'); R_(a + k * q + 0.08, b + 0.12, q - 0.16, 0.03, 'rgba(0,0,0,.25)'); vidro(a + k * q + 0.05, b + 0.72, q - 0.1, h - 0.95, { col: A.gal || '#ebe8de', fol: arcos ? 2 : 1, ban: arcos ? 2 : 4, arco: arcos, lz: lz && az() < 0.8 }); }
    R_(a, b + h - 0.2, w, 0.04, 'rgba(0,0,0,.3)'); R_(a, b + 0.66, w, 0.03, 'rgba(0,0,0,.25)'); };
  // muro
  if (A.est === 'convento') pedra(0, 0, L, H, '#a3987f'); else if (soar) pedra(0, 0, L, H, tp); else { cal(0, 0, L, H, { rosado: '#bd9a86', branco: '#dedbd0', moderno: '#bdbab0', cultura: '#b5a88e', amarelo: '#c9a653' }[A.est] || A.cor); if (A.zocolo) R_(0, 0, L, 0.8, '#6e5a3a'); else if (A.liso) { if (A.perp) pedra(0, 0, L, H, A.cor); if (A.chanCor && D.n) cal(0, 0, L, D.g, A.chanCor); R_(0, 0, L, 0.5, 'rgba(60,54,46,.35)'); } else if (!['rosado', 'moderno', 'cultura', 'amarelo'].includes(A.est)) { pedra(0, 0, L, D.n ? D.g : 0.8, tp); if (D.n) for (const u of [0, L - 0.45]) pedra(u, D.g, 0.45, H - D.g, '#a2967c'); } }
  { const gr = x.createLinearGradient(0, H - 1.1, 0, H); gr.addColorStop(0, 'rgba(35,26,14,0)'); gr.addColorStop(1, 'rgba(35,26,14,.32)'); x.fillStyle = gr; x.fillRect(0, H - 1.1, L, 1.1); const g2 = x.createLinearGradient(0, 0, 0, 0.9); g2.addColorStop(0, 'rgba(30,26,18,.38)'); g2.addColorStop(1, 'rgba(30,26,18,0)'); x.fillStyle = g2; x.fillRect(0, 0, L, 0.9); }
  R_(0, H - D.cor, L, D.cor, mar); R_(0, H - D.cor, L, 0.04, 'rgba(30,20,10,.4)'); if (D.n) { R_(0, D.g - 0.14, L, 0.2, mar); R_(0, D.g - 0.18, L, 0.04, 'rgba(30,20,10,.35)'); }
  if (per) for (const u of [0, L - 0.75]) for (let v = 0, j = 0; v < H - D.cor; v += 0.46, j++) { const w = j % 2 ? 0.55 : 0.75, a = u ? L - w : 0; R_(a, v, w, 0.46, 'rgba(255,240,205,.12)'); R_(a, v, w, 0.05, 'rgba(25,18,8,.55)'); R_(a, v + 0.42, w, 0.03, 'rgba(255,245,220,.3)'); }   // almofadado da esquina
  // pisos
  for (const { t, y, h } of D.pisos) {
    const alto = Math.min(2.35, h - 0.55);
    if (t === 'galeria' || t === 'galarcos') { galeria(0.12, y + 0.04, L - 0.24, h - 0.08, t === 'galarcos'); continue; }
    if (t === 'cintas') { R_(0, y + 0.95, L, h - 1.2, '#17191b'); const n = Math.max(1, Math.round(L / 1.25)); for (let k = 0; k < n; k++) vidro(k * L / n + 0.05, y + 1, L / n - 0.1, h - 1.3, { col: '#1d1f22', fol: 1, ban: 2 }); R_(0, y + 0.9, L, 0.05, 'rgba(0,0,0,.35)'); continue; }
    if (t === 'cultura') { for (let k = 0; k < D.nb; k++) { const w = D.sp * (k % 2 ? 0.45 : 0.72), a = (k + 0.5) * D.sp - w / 2; vidro(a, y + 0.35, w, h - 0.6, { col: '#d9d8d2', fol: k % 2 ? 2 : 3, ban: 4 }); } for (let u = 1.2; u < L; u += 1.2) R_(u, y, 0.02, h, 'rgba(50,40,24,.25)'); R_(0, y + h - 0.02, L, 0.02, 'rgba(50,40,24,.3)'); continue; }
    if (t === 'amarelo') { const p = L > 3.2 ? 0.5 : 0.28; for (let v = y; v < y + h; v += 0.11) R_(p, v, L - 2 * p, 0.012, 'rgba(110,70,20,.22)'); for (const u of [0, L - p]) { R_(u, y, p, h, '#d9d4c4'); for (let v = y; v < y + h; v += 0.38) R_(u, v, p, 0.03, 'rgba(60,50,30,.3)'); }
      if (L <= 3.2) vidro(p + 0.05, y + 0.35, L - 2 * p - 0.1, h - 0.75, { col: '#efede5', fol: Math.max(1, Math.round(L / 0.8)), ban: 3 }); else for (let k = 0; k < D.nb; k++) { const c = (k + 0.5) * D.sp; vidro(c - 0.9, y + 0.35, 1.8, h - 0.75, { col: '#efede5', fol: 4, ban: 3 }); } R_(0, y - 0.05, L, 0.1, '#cfc9b8'); continue; }
    const mw = Math.min(D.sp * 1.1, 3.2), mu = clamp((D.mir + 0.5) * D.sp - mw / 2, 0.1, L - mw - 0.1);
    if (t === 'rosado') { const gr = 0.31; if (L < 3.2) { vidro(0.06, y + 0.75, L - 0.12, h - 1.05, { col: '#5a4030', fol: Math.max(1, Math.round(L / 0.8)), ban: 1, per: 0.3 + az() * 0.4 }); continue; }
      for (let k = 0; k < D.nb; k++) { const u = k * D.sp + gr, w = D.sp - 2 * gr; R_(u, y, w, h, 'rgba(120,64,40,.22)'); for (const s of [0, 1]) { const a = u + 0.12 + s * (w / 2), q = w / 2 - 0.24; R_(a - 0.06, y + 0.72, q + 0.12, h - 1, 'rgba(50,28,18,.5)'); vidro(a, y + 0.78, q, h - 1.12, { col: '#5a4030', ban: 1, per: 0.25 + az() * 0.6 }); } }
      R_(0, y, L, 0.05, 'rgba(60,30,20,.25)'); continue; }
    for (let k = 0; k < D.nb && t !== 'cego'; k++) { const c = (k + 0.5) * D.sp, w = Math.min(CEN_W, D.sp - 0.75);
      if (t === 'miradoiro' && c > mu - 0.5 && c < mu + mw + 0.5) continue;
      if (t === 'altas') { R_(c - 0.5, y + 0.1, 1, h - 0.2, '#f0eee6'); vidro(c - 0.44, y + 0.35, 0.88, h - 0.75, { col: '#e9e7df', fol: 1, ban: 3 }); continue; }
      if (t === 'anchas' || t === 'balaustres') { const an = Math.min(2, D.sp - 0.6), b0 = t === 'anchas' ? 0.85 : 0.75; cerco(c - an / 2, y + b0, an, 1.5, 0.1); vidro(c - an / 2, y + b0, an, 1.5, { col: '#efede6', fol: 3, ban: 1 }); continue; }
      if (t === 'persianas') { const an = k % 3 === 1 && D.nb > 2 ? 0.95 : Math.min(1.75, D.sp - 0.7), hh = Math.min(1.45, h - 1.2), b0 = y + 0.95, per = az() < 0.45 ? 0.15 + az() * 0.85 : 0; cerco(c - an / 2, b0, an, hh, 0.12); vidro(c - an / 2, b0, an, hh, { col: A.persiana ? '#3a2a22' : carp, fol: an > 1.2 ? 2 : 1, ban: 1 }); if (per) { R_(c - an / 2, b0 + hh * (1 - per), an, hh * per, A.persiana || '#e2dfd6'); for (let v = b0 + hh * (1 - per); v < b0 + hh; v += 0.07) R_(c - an / 2, v, an, 0.015, 'rgba(0,0,0,.25)'); R_(c - an / 2, b0 + hh * (1 - per), an, hh * per, '#000', e); } continue; }
      if (t === 'miradores') { const w = D.sp * 0.62, a = c - w / 2, tap = (k * 3 + D.pisos.findIndex(q => q.y === y)) % 4 === 1; R_(a, y + 0.05, w, h - 0.1, '#9b9a95'); if (tap) { R_(a + 0.12, y + 0.8, w - 0.24, h - 1.15, '#dddcd6'); for (let v = y + 0.8; v < y + h - 0.35; v += 0.09) R_(a + 0.12, v, w - 0.24, 0.02, 'rgba(0,0,0,.2)'); } else vidro(a + 0.12, y + 0.8, w - 0.24, h - 1.15, { col: '#eceae4', fol: 6, ban: 5 }); for (const u of [a, a + w - 0.06]) R_(u, y + 0.05, 0.06, h - 0.1, '#77766f'); const q = (D.sp - w) / 2 - 0.55; if (q > 0.1) vidro(k * D.sp + 0.12, y + 1.1, 0.4, 1.1, { col: carp, fol: 1, ban: 1 }); continue; }
      if (t === 'franceses') { R_(c - 0.66, y + 0.12, 1.32, h - 0.55, '#ece8dc'); vidro(c - 0.48, y + 0.2, 0.96, h - 0.8, { col: '#e6e3da', fol: 2, ban: 3 }); continue; }
      if (t === 'fiestras' || t === 'miradoiro') { const hh = Math.min(1.65, h - 1.1); cerco(c - w / 2, y + 0.85, w, hh); vidro(c - w / 2, y + 0.85, w, hh, { ban: 3, per: az() < 0.3 ? 0.4 : 0 }); }
      else { const ab = t === 'abanos', br = A.est === 'branco'; cerco(c - w / 2, y + 0.1, w, ab || br ? alto - w / 2 + 0.05 : alto); if (ab || br) { x.fillStyle = mar; x.beginPath(); x.arc(c, y + 0.1 + alto - w / 2, w / 2 + 0.2, 0, Math.PI); x.fill(); } vidro(c - w / 2, y + 0.1, w, alto, { ban: 4, zoc: 0.45, arco: ab || br, per: !ab && !br && az() < 0.25 ? 0.35 : 0 }); } }
    if (t === 'miradoiro') galeria(mu, y + 0.02, mw, h - 0.04, false);
  }
  // planta baixa
  if (L < 1.7) { /* chafrán estreito: só pedra */ } else if (A.est === 'convento') conventoDebuxa(F, L, H, { R_, x, e, az, vidro, cerco }); else if (['vivenda', 'garaxe', 'columnas', 'escaparate'].includes(A.baixo) && !F.poi) centroBaixo(F, L, H, D, { R_, x, e, az, vidro, cerco, txt, mar, carp }); else if (A.est === 'cultura') { const n = Math.max(1, Math.round(L / 2.6)); for (let k = 0; k < n; k++) { const c = (k + 0.5) * L / n; R_(c - 0.95, 0, 1.9, 2.5, '#5d3320'); for (let u = c - 0.9; u < c + 0.9; u += 0.15) R_(u, 0, 0.02, 2.5, 'rgba(0,0,0,.4)'); R_(c - 0.02, 0, 0.04, 2.5, '#1a0f08'); } if (L > 5) txt(L / 2, 3.1, 0.42, A.rotulo, '#3a3226', L - 0.8); } else if (A.est === 'rosado') { R_(0, 0, L, D.g - 0.1, '#4b4d4e'); for (let u = 0; u < L; u += 0.9) R_(u, 0, 0.02, D.g, 'rgba(255,255,255,.1)'); for (let k = 0; k < D.nb; k++) { const w = Math.min(2.5, D.sp - 0.5), a = (k + 0.5) * D.sp - w / 2; R_(a, 0.1, w, 2.75, '#1b2023'); R_(a + 0.08, 0.2, w - 0.16, 2.55, '#39464d'); R_(a + 0.3, 0.2, w * 0.25, 2.55, 'rgba(255,255,255,.09)'); if (az() < 0.5) R_(a + 0.08, 0.2, w - 0.16, 2.55, 'rgba(255,226,180,.4)', e); } }
  else { const tenda = F.tendas, top = Math.min(2.75, (D.n ? D.g : H) - 0.7), arcos = A.arcos || A.est === 'branco' || per, porta = Math.floor(az() * D.nb), verdes = ['#2e4a36', '#4a3020', '#5c2620', '#3a3f44'], madeira = verdes[Math.floor(az() * 4)];
    for (let k = 0; k < D.nb; k++) { const c = (k + 0.5) * D.sp, portal = per ? false : !tenda || (k === porta && D.nb > 2), w = portal ? Math.min(1.15, D.sp - 0.5) : Math.min(D.sp - 0.55, 2.5), a = c - w / 2, hh = arcos ? Math.min(top + 0.45, D.g - 0.75) : top;
      if (arcos) { const r = w / 2; x.fillStyle = mar; x.beginPath(); x.moveTo(a - 0.25, 0); x.lineTo(a - 0.25, hh - r); x.arc(c, hh - r, r + 0.25, Math.PI, 0, true); x.lineTo(a + w + 0.25, 0); x.fill(); x.strokeStyle = 'rgba(40,28,14,.4)'; x.lineWidth = 0.025; for (let j = 1; j < 9; j++) { const an = Math.PI * j / 9; x.beginPath(); x.moveTo(c + Math.cos(an) * r, hh - r + Math.sin(an) * r); x.lineTo(c + Math.cos(an) * (r + 0.25), hh - r + Math.sin(an) * (r + 0.25)); x.stroke(); } } else cerco(a, 0.02, w, hh, 0.22);
      if (portal) { x.save(); x.beginPath(); if (arcos) { x.moveTo(a, 0); x.lineTo(a, hh - w / 2); x.arc(c, hh - w / 2, w / 2, Math.PI, 0, true); x.lineTo(a + w, 0); } else x.rect(a, 0, w, hh); x.clip(); R_(a, 0, w, hh, madeira); for (const s of [0, 1]) for (const [p0, p1] of [[0.05, 0.3], [0.36, 0.78]]) { R_(a + 0.08 + s * w / 2, hh * p0, w / 2 - 0.16, hh * (p1 - p0), 'rgba(0,0,0,.28)'); R_(a + 0.12 + s * w / 2, hh * p0 + 0.05, w / 2 - 0.24, hh * (p1 - p0) - 0.1, madeira); } R_(a, hh * 0.83, w, hh * 0.17, '#222a2e'); R_(c - 0.02, 0, 0.04, hh * 0.83, 'rgba(0,0,0,.45)'); R_(c + 0.08, 1.05, 0.06, 0.06, '#c9a54a'); x.restore(); }
      else if (per) { x.save(); x.beginPath(); x.moveTo(a, 0); x.lineTo(a, hh - w / 2); x.arc(c, hh - w / 2, w / 2, Math.PI, 0, true); x.lineTo(a + w, 0); x.clip(); R_(a, 0, w, hh, '#e4e2d8'); R_(a + 0.09, 0.12, w - 0.18, hh - w / 2 - 0.2, '#7f9a9a'); R_(a + 0.09, hh - w / 2 + 0.02, w - 0.18, w / 2, '#5f7478'); R_(a + 0.09, 0.12, w - 0.18, hh - w / 2 - 0.2, 'rgba(255,226,180,.55)', e); R_(c - 0.03, 0, 0.06, hh - w / 2, '#e4e2d8');
        if (k % 2 === 0) { x.strokeStyle = 'rgba(235,240,236,.75)'; x.lineWidth = 0.035; for (let j = 0; j <= 8; j++) { const an = Math.PI * (0.1 + j * 0.1); x.beginPath(); x.moveTo(c, 0.75); x.lineTo(c + Math.cos(an) * 0.42, 0.75 + Math.sin(an) * 0.62); x.stroke(); } x.beginPath(); x.ellipse(c, 0.95, 0.44, 0.44, 0, 0.1, Math.PI - 0.1); x.stroke(); } x.restore(); }
      else { const lz = 'rgba(255,218,160,.75)'; x.save(); x.beginPath(); if (arcos) { x.moveTo(a, 0); x.lineTo(a, hh - w / 2); x.arc(c, hh - w / 2, w / 2, Math.PI, 0, true); x.lineTo(a + w, 0); } else x.rect(a, 0, w, hh); x.clip(); R_(a, 0, w, hh, madeira); const gr = x.createLinearGradient(a, 0, a + w, hh); gr.addColorStop(0, '#2a2622'); gr.addColorStop(0.55, '#6d5f4a'); gr.addColorStop(1, '#2c3438'); x.fillStyle = gr; const pw = w > 1.7 ? 0.85 : 0; x.fillRect(a + 0.07, 0.5, w - 0.14 - pw, hh - 0.6); R_(a + 0.07, 0.5, w - 0.14 - pw, Math.min(hh - 0.6, 2.1), lz, e); if (pw) { x.fillStyle = gr; x.fillRect(a + w - pw + 0.05, 0.35, pw - 0.14, hh - 0.5); R_(a + w - pw + 0.05, 0.35, pw - 0.14, 1.9, lz, e); }
        const cs = ['#a83a2c', '#d0a13a', '#3b6a80', '#e6dcc4', '#577a46', '#87526e']; for (let j = 0, u = a + 0.16; u < a + w - pw - 0.35; j++) { const q = 0.16 + az() * 0.22, z = 0.25 + az() * 0.65; R_(u, 0.52, q, z, cs[Math.floor(az() * 6)]); u += q + 0.08; } R_(a + 0.07, 1.62, w - 0.14 - pw, 0.03, 'rgba(230,220,200,.5)'); x.restore(); } }
    if (tenda) { const cat = F.poi && F.poi.t, col = A.banda ? A.banda : cat === 'pharmacy' ? '#1d6b3a' : ['#3a2418', '#1f3f33', '#4e1a20', '#22303f', '#2a2a2a'][Math.floor(az() * 5)]; if (!F.bar) { R_(tenda[0], 2.98, tenda[1], 0.5, col); R_(tenda[0] + 0.04, 3.02, tenda[1] - 0.08, 0.02, '#c9b27a'); R_(tenda[0] + 0.04, 3.42, tenda[1] - 0.08, 0.02, '#c9b27a'); txt(tenda[0] + tenda[1] / 2, 3.23, 0.3, F.rotulo, A.letra || '#f1e6c8', tenda[1] - 0.4); } } }
  // mostras de cor das pezas en relevo
  [mar, '#1a1b1d', '#e4e1d6', A.est === 'rosado' ? '#17181a' : A.toldo || '#7c1c26'].forEach((c, i) => { const w = Math.min(0.6, L / 4); R_(i * 0.6, H, 0.62, 0.6, c); });
}

/* baixos sinxelos das casas de Carude: portal, xanela con reixa, garaxe, soportal con columnas ou escaparate corrido */
function centroBaixo(F, L, H, D, { R_, x, e, az, vidro, cerco, txt, mar, carp }) {
  const A = F.A, top = Math.min(2.6, (D.n ? D.g : H) - 0.65), n = Math.max(1, Math.round(L / 3.2)), sp = L / n, porta = Math.floor(az() * n);
  if (A.baixo === 'escaparate') { R_(0.3, 0, L - 0.6, D.g - 0.25, '#1d1f21'); for (let k = 0; k < n; k++) { const a = k * sp + 0.45, w = sp - 0.9; const g = x.createLinearGradient(a, 0, a + w, 2.8); g.addColorStop(0, '#22282b'); g.addColorStop(0.5, '#54625f'); g.addColorStop(1, '#262b2e'); x.fillStyle = g; x.fillRect(a, 0.12, w, 2.7); R_(a, 0.12, w, 2.7, 'rgba(255,220,170,.5)', e); R_(a + w / 2 - 0.03, 0.12, 0.06, 2.7, '#141617'); } for (let k = 0; k <= n; k++) { const u = Math.min(L - 0.5, Math.max(0, k * sp - 0.25)); R_(u, 0, 0.5, D.g - 0.2, '#c4bfb4'); R_(u + 0.44, 0, 0.06, D.g - 0.2, 'rgba(0,0,0,.3)'); } if (L > 6) txt(L * 0.5, 3.1, 0.36, F.rotulo, '#e9e6dc', L - 1.4); return; }
  if (A.baixo === 'columnas') { R_(0, 0, L, D.g - 0.2, 'rgba(40,38,34,.3)'); R_(0, D.g - 0.75, L, 0.55, 'rgba(30,28,24,.35)'); }
  for (let k = 0; k < n; k++) { const c = (k + 0.5) * sp, gar = A.baixo !== 'vivenda' && k !== porta && sp > 2.4;
    if (gar) { const w = Math.min(2.7, sp - 0.4), a = c - w / 2, col = A.chanCor ? '#b9683a' : ['#a9a69c', '#8f918e', '#b9b5a8'][Math.floor(az() * 3)]; cerco(a, 0, w, top, 0.08); R_(a, 0, w, top, col); for (let u = a; u < a + w; u += 0.16) R_(u, 0, 0.025, top, 'rgba(0,0,0,.22)'); R_(c - 0.02, 0, 0.04, top, 'rgba(0,0,0,.5)'); }
    else if (k === porta) { const w = 1.05, a = c - w / 2, m = A.carp === '#8c2f28' ? '#8c2f28' : ['#5a3a26', '#d9d6cc', '#3c4a44'][Math.floor(az() * 3)]; cerco(a, 0, w, 2.35, 0.14); R_(a, 0, w, 2.35, m); R_(a + 0.14, 1.15, w - 0.28, 1, '#46545a'); R_(a + 0.14, 0.2, w - 0.28, 0.75, 'rgba(0,0,0,.18)'); R_(a + w - 0.16, 1, 0.07, 0.07, '#c9a54a'); }
    else if (sp > 1.6) { const w = Math.min(1.2, sp - 0.6), a = c - w / 2; cerco(a, 0.95, w, 1.25, 0.12); vidro(a, 0.95, w, 1.25, { col: carp, fol: 2, ban: 1 }); for (let u = a + 0.1; u < a + w; u += 0.14) R_(u, 0.95, 0.025, 1.25, '#24282a'); } }
}

/* ---------- láminas compartidas ---------- */
function centroMalla(F, sg, H, y0, ge, rx, rz) { CENTRO.todas.push({ F, L: sg.Lt, H, ge, E: sg.E, rx, rz }); }
function centroFin(scene) {
  const X = CENTRO.todas; if (!X.length) return; const mob = typeof appMode === 'function' && appMode(), S = mob ? 24 : 40, N = 2048, M = 4, pax = [];
  for (const q of X) { q.w = Math.ceil(q.L * S) + 2 * M; q.h = Math.ceil((q.H + 0.6) * S) + 2 * M; if (q.w > N) q.w = N; } X.sort((a, b) => b.h - a.h);
  const nova = () => { const c = cnv(N, N), e = cnv(N / 2, N / 2), x = c.getContext('2d'), y = e.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0, 0, N, N); const p = { c, e, x, y, fil: [], top: 0, xeo: [] }; pax.push(p); return p; };
  for (const q of X) { let sitio = null; for (const p of pax) { for (const f of p.fil) if (f.h >= q.h && f.x + q.w <= N) { sitio = [p, f]; break; } if (!sitio && p.top + q.h <= N) { const f = { y: p.top, h: q.h, x: 0 }; p.top += q.h; p.fil.push(f); sitio = [p, f]; } if (sitio) break; }
    if (!sitio) { const p = nova(), f = { y: 0, h: q.h, x: 0 }; p.top = q.h; p.fil.push(f); sitio = [p, f]; }
    const [p, f] = sitio, X0 = f.x + M, Y0 = f.y + M, W = q.w - 2 * M, Hp = q.h - 2 * M; f.x += q.w;
    for (const [k, z] of [[p.x, 1], [p.y, 0.5]]) { k.save(); k.beginPath(); k.rect((X0 - M) * z, (Y0 - M) * z, q.w * z, q.h * z); k.clip(); k.setTransform(W / q.L * z, 0, 0, -Hp / (q.H + 0.6) * z, X0 * z, (Y0 + Hp) * z); }
    centroDebuxa(q.F, q.L, q.H, p.x, p.y); p.x.restore(); p.y.restore();
    const u = q.ge.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (X0 + clamp(u.getX(i), 0, 1) * W) / N, 1 - (Y0 + (1 - clamp(u.getY(i), 0, 1)) * Hp) / N); p.xeo.push(q.ge); }
  for (const p of pax) { const m = toTex(p.c, false), e = toTex(p.e, false); m.anisotropy = 8; const b = new Batch(nightMat(std({ map: m, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.85 }), 0, 1.05)); p.xeo.forEach(g => b.add(g)); b.build(scene); }
  centroFerro(X, scene); CENTRO.laminas = pax.length; CENTRO.todas = [];
}
/* balcóns de forxa: paneis cunha textura de barrotes e volutas */
function centroFerro(X, scene) { for (const cor of ['#1b1c1e', '#e6e4da']) centroFerroCor(X.filter(q => (q.F.A.est === 'peregrino') === (cor === '#e6e4da')), scene, cor); }
function centroFerroCor(X, scene, cor) {
  const c = cnv(256, 256), x = c.getContext('2d'); x.clearRect(0, 0, 256, 256); x.strokeStyle = x.fillStyle = cor; x.fillRect(0, 0, 256, 16); x.fillRect(0, 44, 256, 8); x.fillRect(0, 232, 256, 12); for (let k = 0; k < 8; k++) x.fillRect(k * 32 + 12, 0, 8, 244);
  x.lineWidth = 7; for (let k = 0; k < 4; k++) { const u = k * 64 + 32; x.beginPath(); x.arc(u, 88, 20, 0, 7); x.stroke(); x.beginPath(); x.arc(u - 12, 182, 14, 0, 5); x.stroke(); x.beginPath(); x.arc(u + 12, 182, 14, 2, 7); x.stroke(); }
  const t = toTex(c, true), pos = [], uv = [], idx = [];
  for (const { F, E, rx, rz } of X) for (const [u, w, y, d] of F.ferro || []) { const P = (a, h, q) => { const px = E.ax + E.ux * a + E.ox * q, pz = E.az + E.uz * a + E.oz * q; return [px, E.y0 + y + h + (typeof relW === 'function' ? relW(rx, rz) - relW(px, pz) : 0), pz]; };
    for (const [a, qa, b, qb] of [[u, d, u + w, d], [u, 0, u, d], [u + w, d, u + w, 0]]) { const v = pos.length / 3, l = Math.hypot(b - a, qb - qa); pos.push(...P(a, 0, qa), ...P(b, 0, qb), ...P(b, 0.95, qb), ...P(a, 0.95, qa)); uv.push(0, 0, l, 0, l, 1, 0, 1); idx.push(v, v + 1, v + 2, v, v + 2, v + 3); } }
  if (!idx.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, std({ map: t, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.3 })); m.castShadow = true; m.receiveShadow = true; scene.add(m);
}

/* ---------- chan e mobiliario das rúas peonís ---------- */
function texLousas(cor = [128, 124, 116], tiras = 8, lm = 95, lM = 185) {   // 4 × 4 m de lousas grandes de granito, a fiadas
  const S = 512, c = cnv(S, S), x = c.getContext('2d'), h = cnv(S, S), y = h.getContext('2d'), al = S / tiras; y.fillStyle = '#fff'; y.fillRect(0, 0, S, S);
  for (let r = 0; r < tiras; r++) { const cs = [0]; let u = 0; while (u < S - lM - 5) cs.push(u += RI(lm, lM)); cs.push(S); const d = RI(0, 200);
    for (let i = 0; i < cs.length - 1; i++) for (const o of [-S, 0]) { const X = cs[i] + d + o, w = cs[i + 1] - cs[i], v = i * 7 % 5 * 3 + (r * 5 + i * 3) % 7 * 3 - 14; x.fillStyle = `rgb(${cor.map(t => t + v).join()})`; x.fillRect(X, r * al, w, al); x.fillStyle = 'rgba(30,27,22,.75)'; x.fillRect(X, r * al, 2.5, al); y.fillStyle = '#333'; y.fillRect(X, r * al, 3, al); }
    x.fillStyle = 'rgba(30,27,22,.75)'; x.fillRect(0, r * al, S, 2.5); y.fillStyle = '#333'; y.fillRect(0, r * al, S, 3); }
  for (let i = 0; i < 7000; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,250' : '20,18,14'},${Math.random() * 0.11})`; x.fillRect(Math.random() * S, Math.random() * S, 2, 2); } for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(35,32,26,${Math.random() * 0.06})`; x.beginPath(); x.ellipse(Math.random() * S, Math.random() * S, 20 + Math.random() * 60, 14 + Math.random() * 40, 0, 0, 7); x.fill(); }
  return { map: toTex(c), normalMap: normalFrom(h, 1.2) };
}
function centroMat() { return CENTRO.lousa || (CENTRO.lousa = std({ ...texLousas(), roughness: 0.82, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); }
/* distancia do eixo á fachada máis próxima nunha dirección */
function centroLado(x, z, nx, nz, max) {
  let best = max; for (const b of OSM.bldgs) { if (!b.cat || b.modelo) continue; const Q = b.p; if (Math.abs(Q[0][0] - x) > 60 || Math.abs(Q[0][1] - z) > 60) continue;
    for (let i = 0; i < Q.length; i++) { const a = Q[i], c = Q[(i + 1) % Q.length], ex = c[0] - a[0], ez = c[1] - a[1], den = nx * ez - nz * ex; if (Math.abs(den) < 1e-6) continue; const t = ((a[0] - x) * ez - (a[1] - z) * ex) / den, u = ((a[0] - x) * nz - (a[1] - z) * nx) / den; if (t > 0 && t < best && u >= 0 && u <= 1) best = t; } }
  return best;
}
/* lousas de fachada a fachada ao longo dunha rúa */
function centroLousar(P, batch, max) {
  const pos = [], uv = [], idx = [], ult = [max * 0.6, max * 0.6]; let n = 0;
  for (let s = 0; ; s += 2) { const f = Math.min(s, P.len), p = P.at(f), nx = -p.uz, nz = p.ux; const d = [1, -1].map((g, k) => { const v = centroLado(p.x, p.z, nx * g, nz * g, max); return v < max ? ult[k] = v : ult[k]; });
    for (const t of [d[0], 0, -d[1]]) { const x = p.x + nx * t, z = p.z + nz * t; pos.push(x, Math.max(0, terrainH(x, z)) + 0.04, z); uv.push(t / 4, f / 4); }
    if (n) for (const k of [0, 1]) { const o = (n - 1) * 3 + k; idx.push(o, o + 1, o + 3, o + 1, o + 4, o + 3); } n++; if (s >= P.len) break; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); if (g.attributes.normal.array[1] < 0) { g.setIndex(idx.reverse()); g.computeVertexNormals(); } batch.add(g);
}
/* magnolios de copa escura e densa, como os da rúa */
function centroMagnolios(scene, L) {
  if (!L.length) return; const copa = new THREE.IcosahedronGeometry(1.7, 1), cp = copa.attributes.position; for (let i = 0; i < cp.count; i++) { const k = 0.88 + Math.abs(Math.sin(cp.getX(i) * 5.1 + cp.getY(i) * 3.7 + cp.getZ(i) * 4.3)) * 0.24; cp.setXYZ(i, cp.getX(i) * k, cp.getY(i) * k * 0.95, cp.getZ(i) * k); } copa.computeVertexNormals(); copa.translate(0, 4.1, 0); const c2 = new THREE.IcosahedronGeometry(1.15, 1); c2.translate(0.9, 3.4, 0.4); const c3 = new THREE.IcosahedronGeometry(1.1, 1); c3.translate(-0.8, 3.5, -0.5);
  const tr = new THREE.CylinderGeometry(0.1, 0.16, 3.2, 7); tr.translate(0, 1.6, 0);
  const ti = new THREE.InstancedMesh(tr, MAT.trunk, L.length), ci = new THREE.InstancedMesh(mergeGeos([copa, c2, c3]), MAT.leaves, L.length), o = new THREE.Object3D(), c = new THREE.Color();
  L.forEach(([x, z], i) => { const k = 0.85 + cenHash(x, z) * 0.35; o.position.set(x, terrainH(x, z), z); o.rotation.set(0, cenHash(x, z, 1) * 6, 0); o.scale.set(k, k, k); o.updateMatrix(); ti.setMatrixAt(i, o.matrix); ci.setMatrixAt(i, o.matrix); c.setHSL(0.24 + cenHash(x, z, 2) * 0.05, 0.42, 0.17 + cenHash(x, z, 3) * 0.05).convertSRGBToLinear(); ci.setColorAt(i, c); addCircCol(x, z, 0.22, 4.5, 'magnolio'); });
  ti.castShadow = ci.castShadow = true; ci.receiveShadow = true; scene.add(ti, ci);
}
/* banco de granito cunha xardineira detrás */
function centroBanco(LB, x, z, yaw) {
  const y = terrainH(x, z), c = Math.cos(yaw), s = Math.sin(yaw), pon = (b, w, h, d, u, v, q) => { const g = boxGeo(w, h, d, [2, 2]); xform(g, x + u * c + q * s, y + v, z - u * s + q * c, yaw); LB[b].add(g); };
  pon('granito', 2.6, 0.78, 0.8, 0, 0.39, -0.45); pon('granito', 2.6, 0.14, 0.62, 0, 0.45, 0.28); for (const u of [-0.95, 0.95]) pon('granito', 0.4, 0.4, 0.5, u, 0.2, 0.25);
  for (let k = 0; k < 5; k++) { const g = new THREE.IcosahedronGeometry(0.34 + cenHash(x, k) * 0.12, 0), u = -1 + k * 0.5; g.scale(1, 0.8, 0.8); xform(g, x + u * c - 0.45 * s, y + 0.88, z - u * s - 0.45 * c, k); LB.vcol.add(colorize(g, ['#3f6a2c', '#587d34', '#7a3a34', '#4a6e2e', '#35582a'][k])); }
  addOBB(x - 0.1 * s, z - 0.1 * c, 1.3, 0.75, yaw, 1, 'banco', y - 1); G.seats.push({ x: x + s * 0.3, z: z + c * 0.3, yaw, y, sit: true });
}
function centroCardeal(B, scene) {
  const P = LM.cardeal; if (!P.len) return;
  const LB = Object.assign({}, B, { granito: new Batch(std({ map: TEX.stone, color: new THREE.Color(1.25, 1.2, 1.1), roughness: 0.9 })) }), arb = [], lado = 1;   // a fila de magnolios vai do lado oeste, coma nas fotos
  const libre = (x, z, r) => !G.seats.some(q => Math.hypot(q.x - x, q.z - z) < r) && !G.bars.some(b => Math.hypot(b.door.x - x, b.door.z - z) < 2.2);
  for (let s = 13, k = 0; s < P.len - 7; s += 5.5, k++) { const p = P.at(s), nx = -p.uz * lado, nz = p.ux * lado, d = centroLado(p.x, p.z, nx, nz, 14); if (d > 13 || d < 4.6) continue; const o = Math.max(1.9, d - 4.2), x = p.x + nx * o, z = p.z + nz * o;
    if (k % 3 === 2) { if (libre(x, z, 2.2)) centroBanco(LB, x, z, Math.atan2(-nx, -nz)); } else if (libre(x, z, 1.5)) { arb.push([x, z]); const g = boxGeo(1.1, 0.05, 1.1); xform(g, x, terrainH(x, z) + 0.07, z, Math.atan2(nx, nz)); B.gravel.add(g); } }
  centroMagnolios(scene, arb);
  // bolardos e xardineiras no cruce coa Avenida de Galicia
  { const p = P.at(P.len - 4), nx = -p.uz, nz = p.ux; for (let k = -4; k <= 4; k++) { const x = p.x + nx * k * 1.7, z = p.z + nz * k * 1.7, y = terrainH(x, z); if (Math.abs(k) === 3) { const g = new THREE.CylinderGeometry(0.55, 0.45, 0.75, 14); xform(g, x, y + 0.42, z); B.vcol.add(colorize(g, '#4b3f7a')); const f = new THREE.IcosahedronGeometry(0.55, 0); xform(f, x, y + 1.05, z, k); B.vcol.add(colorize(f, '#6a4030')); addCircCol(x, z, 0.55, 1.6, 'macetón'); continue; }
      const g = new THREE.CylinderGeometry(0.1, 0.13, 0.8, 10), t = new THREE.SphereGeometry(0.12, 8, 6); xform(g, x, y + 0.45, z); xform(t, x, y + 0.87, z); B.metalDark.add(g); B.metalDark.add(t); addCircCol(x, z, 0.14, 1, 'bolardo'); } }
  LB.granito.build(scene);
  chanCosta({ pt: (x, z) => [x, z] }, [[-184, 424], [-152, 412], [-128, 428], [-112, 446], [-132, 458], [-158, 466], [-176, 446]], B.sidewalk, 0.02, 3, 4);   // beirarrúas do cruce
}
/* farois de parede */
function centroFarois(B, scene) {
  const luz = new Batch(nightMat(std({ color: 0xf3e6c4, emissive: 0xffc878, emissiveIntensity: 0, roughness: 0.5 }), 0.05, 1.6)); let n = 0;
  for (const q of centroPlano()) { if (q.rua === 'Praza de Carude' || enCarude(...q.m) || q.L < 5 || cenHash(q.m[0], q.m[1], 70) > 0.45) continue; const u = 0.45, [ox, oz] = q.o, x = q.a[0] + (q.c[0] - q.a[0]) / q.L * u, z = q.a[1] + (q.c[1] - q.a[1]) / q.L * u, y = terrainH(q.m[0], q.m[1]) + 4.15 + (typeof relW === 'function' ? relW(q.m[0], q.m[1]) - relW(x, z) : 0), yaw = Math.atan2(ox, oz), en = (g, d, v, b) => { xform(g, x + ox * d, y + v, z + oz * d, yaw); b.add(g); };
    en(boxGeo(0.05, 0.05, 0.75), 0.4, 0, B.metalDark); en(boxGeo(0.04, 0.4, 0.04), 0.1, -0.15, B.metalDark); en(new THREE.CylinderGeometry(0.19, 0.11, 0.4, 4), 0.72, -0.25, luz); en(new THREE.ConeGeometry(0.25, 0.2, 4), 0.72, 0.04, B.metalDark); n++; }
  luz.build(scene); CENTRO.farois = n;
}

/* ---------- Praza de España ----------
   ESCADA: tres tramos entre xardineiras que soben a unha terraza, camiño do casco vello; pola outra banda báixase á Rúa Bailén. */
const ESCADA = { x0: 15.2, x1: 18.2, x2: 32.6, x3: 35, h: 1.5, n: 8, z: [[18.2, 24, 257.5, 278.5], [24, 28.4, 260, 276.5], [28.4, 32.6, 261, 272.8]], w: [261.4, 277] };
const centroAlza = m => m[0] > ESCADA.x1 - 1.6 && m[0] < ESCADA.x3 && m[1] > 257 && m[1] < 281 ? ESCADA.h : 0;   // as casas da terraza levantan a planta baixa
function centroEspana(B, scene) {
  const E = ESCADA, gran = new Batch(std({ map: TEX.stone, color: new THREE.Color(1.2, 1.13, 1), roughness: 0.92 })), lo = new Batch(centroMat(), { cast: false }), F0 = { pt: (x, z) => [x, z] };
  chanCosta(F0, CENTRO.chans['Praza de España'], lo, 0.05, 4, 4);
  const caixa = (x0, x1, z0, z1, h, chan = true) => { const g = boxGeo(x1 - x0, h + 0.5, z1 - z0, [3, 3]); xform(g, (x0 + x1) / 2, h / 2 - 0.25, (z0 + z1) / 2); gran.add(g); if (chan) { chanCosta({ pt: (x, z) => [x, z] }, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], lo, h + 0.012, 4, 5); addSWRect(x0, z0, x1, z1, h); } };
  for (const [a, b, c, d] of E.z) caixa(a, b, c, d, E.h);
  const paso = (E.x1 - E.x0) / (E.n - 1), xardins = [[264.6, 267], [271, 273.4]];   // [z0, z1] das dúas xardineiras entre tramos
  for (const [z0, z1] of [[E.w[0], xardins[0][0]], [xardins[0][1], xardins[1][0]], [xardins[1][1], E.w[1]]]) for (let k = 1; k < E.n; k++) caixa(E.x0 + (k - 1) * paso, E.x0 + k * paso + 0.02, z0, z1, E.h * k / E.n);
  const p2 = (E.x3 - E.x2) / (E.n - 1); for (let k = 1; k < E.n; k++) caixa(E.x2 + (k - 1) * p2, E.x2 + k * p2, 262, 271, E.h * (E.n - k) / E.n);
  const verdes = ['#35582a', '#426a30', '#4f7a38', '#2f4c26'];
  for (const [z0, z1] of xardins) { for (const [k, h] of [[0, 0.75], [1, 1.35]]) { const a = E.x0 + k * 1.5, b = E.x0 + (k + 1) * 1.5; caixa(a, b, z0, z1, h, false); addBoxCol(a, z0, b, z1, h + 0.7, 'xardineira', -0.5); for (let j = 0; j < 7; j++) { const g = new THREE.IcosahedronGeometry(0.42 + cenHash(j, z0, k) * 0.22, 1); g.scale(1, 0.85, 1); xform(g, (a + b) / 2 + (cenHash(j, z0, 5) - 0.5) * 0.9, h + 0.55, z0 + 0.3 + j * (z1 - z0 - 0.6) / 6); B.vcol.add(colorize(g, verdes[(j + k) % 4])); } } }
  // árbores con alcorque empedrado, bancos de pedra e panel
  const arb = [[-9, 266.5], [2, 269.5], [-4, 277], [8, 274.8]]; for (const [x, z] of arb) { const g = boxGeo(1.5, 0.05, 1.5); xform(g, x, 0.07, z, 0.2); B.gravel.add(g); } centroMagnolios(scene, arb);
  const banco = (x, z, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw), g = boxGeo(2.1, 0.16, 0.6); xform(g, x, 0.5, z, yaw); gran.add(g); for (const u of [-0.7, 0.7]) { const q = boxGeo(0.35, 0.45, 0.45); xform(q, x + u * c, 0.22, z - u * s, yaw); gran.add(q); } addOBB(x, z, 1.05, 0.3, yaw, 0.6, 'banco', -0.5); G.seats.push({ x, z, yaw, y: 0, sit: true }); };
  banco(-3, 280, 3.35); banco(3.5, 278.8, 3.35); banco(9.5, 277.5, 3.35); banco(-3, 256.8, 0.15); banco(3.5, 262.6, 0.1);
  { const t = textTex('PRAZA DE ESPAÑA', { w: 256, h: 320, bg: '#d9d3c2', fg: '#5a1622', size: 26, border: '#5a1622' }), m = std({ map: t, roughness: 0.6, side: THREE.DoubleSide }), q = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.4), m); q.position.set(-12, 1.55, 271); q.rotation.y = -1.1; q.castShadow = true; scene.add(q); for (const u of [-0.5, 0.5]) { const g = boxGeo(0.07, 2.3, 0.07); xform(g, -12 + Math.cos(-1.1) * u, 1.15, 271 - Math.sin(-1.1) * u); B.metal.add(g); } addCircCol(-12, 271, 0.5, 2.3, 'panel'); }
  // terraza da taberna: parasoles granates
  for (const [x, z] of [[-19.5, 260.6], [-16.3, 260], [-13.1, 259.4]]) centroMesa(B, x, z, '#7c1c30');
  lo.build(scene); gran.build(scene);
}
function centroMesa(B, x, z, cor) {
  const y = terrainH(x, z), pon = (g, b) => b.add(g), c = xform(new THREE.ConeGeometry(1.55, 0.5, 8), x, y + 2.6, z); pon(colorize(c, cor), B.vcol); pon(xform(boxGeo(0.05, 2.5, 0.05), x, y + 1.25, z), B.metalDark); pon(xform(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 12), x, y + 0.75, z), B.metal);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4, sx = x + Math.sin(a) * 0.85, sz = z + Math.cos(a) * 0.85; pon(xform(boxGeo(0.42, 0.05, 0.42), sx, y + 0.46, sz, a), B.metalDark); pon(xform(boxGeo(0.42, 0.42, 0.04), sx + Math.sin(a) * 0.2, y + 0.7, sz + Math.cos(a) * 0.2, a), B.metalDark); for (const u of [-0.17, 0.17]) pon(xform(boxGeo(0.03, 0.45, 0.36), sx + Math.cos(a) * u, y + 0.22, sz - Math.sin(a) * u, a), B.metalDark); if (k % 2 === 0) G.seats.push({ x: sx, z: sz, yaw: a + Math.PI, y, sit: true }); }
  addCircCol(x, z, 0.7, 1.2, 'mesa', -1);
}
/* Doutor Teixeiro: lousa clara con dúas tiras de adoquín escuro. Comercio: lousa e unha tira no medio */
function centroTira(P, off, w, batch) { const L = []; for (let s = 0; s <= P.len; s += 2) { const p = P.at(Math.min(s, P.len)); L.push([p.x - p.uz * off, p.z + p.ux * off]); } const g = ribbon(L, w / 2, { step: 2, vScale: 2, yFn: (x, z) => terrainH(x, z), yOff: 0.06 }), p = g.attributes.position, u = g.attributes.uv; let v = 0; for (let i = 0; i < p.count; i++) u.setXY(i, i % 2 ? w / 2 : 0, u.getY(i)); batch.add(g); }
function centroOutrasRuas(B, scene) {
  const lo = new Batch(centroMat(), { cast: false }), ad = new Batch(std({ ...texLousas([84, 82, 80], 22, 20, 34), roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), { cast: false });
  for (const [n, max, tiras] of [['Rúa do Doutor Teixeiro', 6, [-1.05, 1.05]], ['Rúa do Comercio', 7.5, [0]]]) { const P = pathOf(chainRoads(ROADS.filter(r => r.name === n && r.type === 'ped'))); if (!P.len) continue; centroLousar(P, lo, max); for (const o of tiras) centroTira(P, o, 0.75, ad); }
  // Praza do Doutor Goyanes: lousas, carril estreito de adoquín, xardineiras negras, banco inclinado e cruz da farmacia
  chanCosta({ pt: (x, z) => [x, z] }, CENTRO.chans['Praza do Doutor Goyanes'], lo, 0.045, 4, 4);
  centroTira(pathOf([[-106.5, 178.6], [-90, 179.1], [-77.5, 179.4], [-75, 178.4], [-74.3, 174.5], [-73.9, 171]]), 0, 4.4, ad);
  for (const [x, z, k] of [[-77.5, 188.6, 1.1], [-73.6, 189.4, 0.8], [-79.6, 184.4, 0.7], [-71.6, 185.6, 1]]) { const y = terrainH(x, z), g = new THREE.CylinderGeometry(0.75 * k, 0.35 * k, 0.5, 14); xform(g, x, y + 0.3, z); B.metalDark.add(g); for (let j = 0; j < 5; j++) { const f = new THREE.IcosahedronGeometry((0.42 + cenHash(x, j) * 0.2) * k, 1); f.scale(1, 1.2, 1); xform(f, x + (cenHash(x, j, 1) - 0.5) * 0.8 * k, y + 0.75 + cenHash(x, j, 2) * 0.7 * k, z + (cenHash(x, j, 3) - 0.5) * 0.8 * k); B.vcol.add(colorize(f, ['#4f7a34', '#6b8f3e', '#6a4030', '#3f6a2c', '#5a8238'][j])); } addCircCol(x, z, 0.7 * k, 1.2, 'macetón', -1); }
  for (let x = -101; x < -77; x += 2.4) { const g = new THREE.CylinderGeometry(0.08, 0.1, 0.85, 8); xform(g, x, terrainH(x, 176.5) + 0.42, 176.5); B.metalDark.add(g); addCircCol(x, 176.5, 0.13, 1, 'bolardo'); }
  // bufarda da Oficina do Peregrino
  { const t = galleryTex(2, 2), w = std({ color: 0xe6e3d8, roughness: 0.8 }), f = std({ map: t, roughness: 0.4 }), yaw = Math.atan2(-0.635, -0.772), x = -89.4, z = 194.6, y = terrainH(-90.3, 193.6) + 10.6, m = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.9, 2.4), [w, w, w, w, f, w]); m.position.set(x, y + 0.95, z); m.rotation.y = yaw; m.castShadow = true; scene.add(m);
    const s = new THREE.Shape([[-1.6, 0], [1.6, 0], [0, 1.1]].map(q => new THREE.Vector2(...q))), c = new THREE.ExtrudeGeometry(s, { depth: 2.7, bevelEnabled: false }); c.translate(0, 0, -1.35); xform(c, x, y + 1.9, z, yaw); B.vcol.add(colorize(c, '#d9d4c6')); }
  { const s = new THREE.Shape([[-2.6, 0], [2.6, 0], [2.6, 0.12], [-2.6, 0.75]].map(q => new THREE.Vector2(...q))), g = new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: false }); g.translate(0, 0, -0.3); xform(g, -86.5, terrainH(-86.5, 186.6), 186.6, 0.08); B.concrete.add(g); addOBB(-86.5, 186.6, 2.6, 0.35, 0.08, 0.7, 'banco', -0.5); }
  { const c = cnv(128, 128), x = c.getContext('2d'); x.fillStyle = '#1fd06a'; x.fillRect(44, 8, 40, 112); x.fillRect(8, 44, 112, 40); const t = toTex(c, false), m = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), nightMat(std({ map: t, transparent: true, emissive: 0x1fd06a, emissiveMap: t, emissiveIntensity: 0.6, side: THREE.DoubleSide }), 0.6, 1.4)); m.position.set(-69.9, terrainH(-69.9, 189) + 4.5, 189); m.rotation.y = 0.35; scene.add(m); }
  lo.build(scene); ad.build(scene);
}
