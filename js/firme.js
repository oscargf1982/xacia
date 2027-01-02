'use strict';
/* A lenda da Xacia do Cabe · o firme: que cada anaco de chan remate onde empeza o outro.
   As rúas do plano son liñas que se xuntan, se abren e van en paralelo; se cada unha debuxa a súa beirarrúa enteira,
   unhas pasan por riba da calzada das outras. Aquí recórtanse os polígonos: beirarrúa menos calzadas, herba menos rúas… */
const FIRME = { calzada: new Grid(24), rua: new Grid(24), beira: new Grid(24), nodos: new Map(), pasos: [] };   // calzada: só asfalto ou adoquín; rua: coa beirarrúa; beira: as beirarrúas tal como quedan

/* polígonos convexos en [x, z, …]: todos co mesmo sentido de xiro (área positiva) */
function firmeOrde(P) { let a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return a < 0 ? P.slice().reverse() : P; }
function firmeArea(P) { let a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return a / 2; }
/* parte P pola recta a→b: [o que queda dentro (á esquerda), o que queda fóra]. As compoñentes extra (altura, uv…) interpólanse */
function firmeParte(P, a, b) {
  const ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez) || 1, D = P.map(p => (ex * (p[1] - a[1]) - ez * (p[0] - a[0])) / L), E = 1e-4;
  if (D.every(d => d >= -E)) return [P, null]; if (D.every(d => d <= E)) return [null, P];
  const den = [], fora = [];
  for (let i = 0; i < P.length; i++) {
    const j = (i + 1) % P.length, p = P[i], q = P[j], d = D[i], e = D[j];
    if (d >= -E) den.push(p); if (d <= E) fora.push(p);
    if (d > E && e < -E || d < -E && e > E) { const f = d / (d - e), m = p.map((v, k) => v + (q[k] - v) * f); den.push(m); fora.push(m); }
  }
  return [den.length > 2 ? den : null, fora.length > 2 ? fora : null];
}
function firmeCaixa(o) { const b = polyBox(o.P); o.x0 = b.x0; o.x1 = b.x1; o.z0 = b.z0; o.z1 = b.z1; return o; }
function firmeMete(grid, P, r) { P = firmeOrde(P); if (P.length < 3 || firmeArea(P) < 1e-3) return; const o = firmeCaixa({ P, r }); grid.insert(o, o.x0, o.z0, o.x1, o.z1); }
/* recortadores da grade que tocan a caixa do polígono */
function firmePreto(grid, P, filtro, marxe = 0) {
  const b = polyBox(P), out = [], visto = new Set(), c = grid.c; b.x0 -= marxe; b.z0 -= marxe; b.x1 += marxe; b.z1 += marxe;
  for (let i = Math.floor(b.x0 / c); i <= Math.floor(b.x1 / c); i++) for (let j = Math.floor(b.z0 / c); j <= Math.floor(b.z1 / c); j++)
    for (const o of grid.m.get(grid.key(i, j)) || []) if (!visto.has(o)) { visto.add(o); if (o.x1 > b.x0 && o.x0 < b.x1 && o.z1 > b.z0 && o.z0 < b.z1 && (!filtro || filtro(o.r))) out.push(o); }
  return out;
}
/* P menos os recortadores: anacos convexos que quedan; o quitado vai a «fora» se se pide */
function firmeResta(P, cortes, fora = null) {
  let vivos = [P];
  for (const { P: C } of cortes) {
    const novos = [];
    for (const V of vivos) {
      let resto = V; const lascas = [];
      for (let i = 0; i < C.length && resto; i++) { const [d, f] = firmeParte(resto, C[i], C[(i + 1) % C.length]); if (f) lascas.push(f); resto = d; }
      if (!resto || firmeArea(resto) < 1e-4) { novos.push(V); continue; }   // non se tocan: queda enteiro
      novos.push(...lascas); if (fora) fora.push(resto);
    }
    vivos = novos; if (!vivos.length) break;
  }
  return vivos.filter(V => firmeArea(V) > 0.004);
}
/* polígono calquera → triángulos convexos, para recortar con el */
function firmeTri(P) { return THREE.ShapeUtils.triangulateShape(P.map(([x, z]) => new THREE.Vector2(x, z)), []).map(t => firmeOrde(t.map(i => P[i]))); }
function firmeCortes(P) { return firmeTri(P).map(T => firmeCaixa({ P: T })); }
function firmeToca(o, b) { return o.x1 > b.x0 && o.x0 < b.x1 && o.z1 > b.z0 && o.z0 < b.z1; }

/* anacos convexos → xeometría; vert(p) devolve [x, y, z, u, v] */
function firmeXeo(anacos, vert) {
  const P = [], U = [], I = [];
  for (const V of anacos) { const o = P.length / 3; for (const p of V) { const q = vert(p); P.push(q[0], q[1], q[2]); U.push(q[3], q[4]); } for (let i = 2; i < V.length; i++) I.push(o, o + i, o + i - 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function firmeSuperficie(g) { const p = g.attributes.position, I = g.index.array; let a = 0; for (let i = 0; i < I.length; i += 3) { const [m, n, o] = [I[i], I[i + 1], I[i + 2]]; a += Math.abs((p.getX(n) - p.getX(m)) * (p.getZ(o) - p.getZ(m)) - (p.getX(o) - p.getX(m)) * (p.getZ(n) - p.getZ(m))) / 2; } return a; }
/* recorta unha xeometría chan xa feita (cinta, prancha) conservando altura e textura: { queda, quitado } */
function firmeRecorta(g, grid, filtro, vale) {   // vale(triángulo): se di que non, queda enteiro
  const p = g.attributes.position, uv = g.attributes.uv, ix = g.index ? g.index.array : Array.from(p.array.subarray(0, p.count), (_, i) => i), queda = [], quitado = []; let algo = false;
  for (let i = 0; i < ix.length; i += 3) {
    const T = firmeOrde([0, 1, 2].map(k => { const n = ix[i + k]; return [p.getX(n), p.getZ(n), p.getY(n), uv.getX(n), uv.getY(n)]; })); if (firmeArea(T) < 1e-5) continue;
    const C = vale && !vale(T) ? [] : firmePreto(grid, T, filtro); if (!C.length) { queda.push(T); continue; }
    algo = true; queda.push(...firmeResta(T, C, quitado));
  }
  if (!algo) return { queda: g, quitado: null };
  const v = q => [q[0], q[2], q[1], q[3], q[4]]; return { queda: queda.length ? firmeXeo(queda, v) : null, quitado: quitado.length ? firmeXeo(quitado, v) : null };
}

/* Por baixo dunha beirarrúa non vai nada. Os chans que se pousan no terreo levan polygonOffset para non parpadear contra el, e de lonxe
   ese empurrón é máis grande ca o escalón: debuxábanse por riba da beirarrúa e ela «ía aparecendo» ao achegarse. Batch.add pasa por aquí todas
   as pezas con polygonOffset: así tamén quedan recortados os chans que se engadan máis adiante. null = quedaba toda debaixo */
function firmeSenBeira(g) {
  const p = g.attributes.position; if (!FIRME.beira.m.size || !g.attributes.uv || g.attributes.color) return g;
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  if (!firmePreto(FIRME.beira, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]).length) return g;
  let baixo = 0; for (let i = 0; i < p.count; i++) if (p.getY(i) - terrainH(p.getX(i), p.getZ(i)) <= 0.156) baixo++; if (!baixo) return g;   // vai todo por riba, ou non é un chan
  return firmeRecorta(g, FIRME.beira, null, T => T.every(([x, z, y]) => { const h = y - terrainH(x, z); return h > -0.5 && h <= 0.156; })).queda;
}

/* ---------- os recortadores: cada tramo de rúa é un rectángulo, máis unha cuña no lado de fóra das curvas e un disco nos cruces ---------- */
const firmeDisco = (x, z, r, n = 20) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * Math.PI * 2) * r, z + Math.sin(i / n * Math.PI * 2) * r]);
function firmeTramo(a, b, d0, d1) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L; return [[a[0] + nx * d0, a[1] + nz * d0], [b[0] + nx * d0, b[1] + nz * d0], [b[0] + nx * d1, b[1] + nz * d1], [a[0] + nx * d1, a[1] + nz * d1]]; }
function firmeCunha(a, v, b, R) {
  const A = Math.atan2(v[1] - a[1], v[0] - a[0]), B = Math.atan2(b[1] - v[1], b[0] - v[0]); let g = B - A; while (g > Math.PI) g -= 2 * Math.PI; while (g < -Math.PI) g += 2 * Math.PI;
  if (Math.abs(g) < 0.02) return null; const s = g > 0 ? -1 : 1, n = Math.max(1, Math.ceil(Math.abs(g) / 0.3)), P = [[v[0], v[1]]];
  for (let k = 0; k <= n; k++) { const t = A + g * k / n; P.push([v[0] - Math.sin(t) * s * R, v[1] + Math.cos(t) * s * R]); } return P;
}
function firmeInicio() {
  // nos cruces, o disco ten o ancho da segunda rúa máis ancha: tapa o oco entre as que seguen sen comerse a beirarrúa da que pasa por diante
  for (const [k, l] of JUNC) {
    const c = l.filter(o => o.r.type === 'car' && !o.r.bridge); if (c.length < 2) continue;
    const seg = f => c.map(f).sort((a, b) => b - a)[1], o = c[0], P = o.r.pts, p = o.end ? P[P.length - 1] : P[0], conBeira = c.filter(q => q.r.sw > 0);
    FIRME.nodos.set(k, { x: p[0], z: p[1], hw: seg(q => q.r.hw), rua: conBeira.length > 1 ? conBeira.map(q => q.r.hw + q.r.sw).sort((a, b) => b - a)[1] : 0 });
  }
  for (const r of ROADS) {
    if (r.type !== 'car' && r.type !== 'ped') continue; const P = r.pts;
    for (const [grid, R] of [[FIRME.calzada, r.hw], [FIRME.rua, r.hw + r.sw]]) for (let i = 1; i < P.length; i++) {
      firmeMete(grid, firmeTramo(P[i - 1], P[i], -R, R), r); if (i < P.length - 1) { const c = firmeCunha(P[i - 1], P[i], P[i + 1], R); if (c) firmeMete(grid, c, r); }
    }
  }
  for (const n of FIRME.nodos.values()) { firmeMete(FIRME.calzada, firmeDisco(n.x, n.z, n.hw), null); firmeMete(FIRME.rua, firmeDisco(n.x, n.z, Math.max(n.hw, n.rua)), null); }
  // esquinas en curva: o asfalto que lle come o pico á beirarrúa e a beirarrúa que o segue
  G.esquinas = [pasoEsquina(), ...COMPA.esquinas(), ...SUAREZ.esquinas(), ...TERRA.esquinas()].map(e => { for (const T of firmeTri(e.asfalto)) for (const g of [FIRME.calzada, FIRME.rua]) firmeMete(g, T, null); for (const T of firmeTri(e.beira)) firmeMete(FIRME.rua, T, null); const q = polyBox(e.asfalto.concat(e.beira)); return { ...e, ...q }; });
  // para as alturas ao camiñar (onSidewalk)
  for (const s of SEGS) { const r = s.r, P = r.pts, nodo = (p, extremo) => extremo && FIRME.nodos.get(jkey(p[0], p[1])) || null; s.n0 = nodo(P[0], s.ax === P[0][0] && s.az === P[0][1]); s.n1 = nodo(P[P.length - 1], s.bx === P[P.length - 1][0] && s.bz === P[P.length - 1][1]); }
}

/* ---------- beirarrúas: todas as da vila menos todas as calzadas, co bordo de pedra só onde hai escalón ---------- */
function firmeBeirarrua(P, B) {
  P = firmeOrde(P); if (firmeArea(P) < 1e-3) return;
  const C = firmePreto(FIRME.calzada, P, null, 0.1), V = firmeResta(P, C); if (!V.length) return;
  for (const v of V) firmeMete(FIRME.beira, v, null);
  B.sidewalk.add(firmeXeo(V, ([x, z]) => [x, terrainH(x, z) + 0.16, z, x / 3, z / 3]));
  // cada lado do que queda que coincide cun lado de calzada leva bordo
  for (const A of V) for (let i = 0; i < A.length; i++) {
    const a = A[i], b = A[(i + 1) % A.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue; const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, T = [];
    for (const { P: Q } of C) for (let j = 0; j < Q.length; j++) {
      const c = Q[j], d = Q[(j + 1) % Q.length], dc = Math.abs((c[0] - a[0]) * uz - (c[1] - a[1]) * ux), dd = Math.abs((d[0] - a[0]) * uz - (d[1] - a[1]) * ux); if (dc > 0.01 || dd > 0.01) continue;
      const s = (c[0] - a[0]) * ux + (c[1] - a[1]) * uz, t = (d[0] - a[0]) * ux + (d[1] - a[1]) * uz, m = Math.max(0, Math.min(s, t)), M = Math.min(L, Math.max(s, t)); if (M - m > 0.05) T.push([m, M]);
    }
    T.sort((p, q) => p[0] - q[0]); let ata = -1;
    for (const [m, M] of T) { const s = Math.max(m, ata); if (M - s > 0.05) B.curb.add(wallStrip([[a[0] + ux * s, a[1] + uz * s], [a[0] + ux * M, a[1] + uz * M]], -0.05, 0.16, terrainH)); ata = Math.max(ata, M); }
  }
}
function* firmeBeirarruas(B) {
  let n0 = 0; for (const r of ROADS) {
    if (r.type !== 'car' || !r.sw || r.bridge) continue; if (++n0 % 12 === 0) yield 'beirarrúas'; const P = r.pts, R = r.hw + r.sw;
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)), en = f => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
      for (let k = 0; k < n; k++) for (const s of [-1, 1]) firmeBeirarrua(firmeTramo(en(k / n), en((k + 1) / n), s * r.hw, s * R), B);
      if (i < P.length - 1) { const c = firmeCunha(a, b, P[i + 1], R); if (c) firmeBeirarrua(c, B); }
    }
  }
  for (const e of G.esquinas) for (const T of firmeTri(e.beira)) firmeBeirarrua(T, B);
  for (const n of FIRME.nodos.values()) if (n.rua > n.hw) firmeBeirarrua(firmeDisco(n.x, n.z, n.rua), B);
}

/* ---------- pasos de peóns: van de beirarrúa a beirarrúa, fóra do cruce, e nunca dous xuntos ---------- */
function firmePaso(r, end) {
  const livre = (x, z) => { const c = ROADGRID.get(x, z); if (c) for (const { r: q, ax, az, ux, uz, L } of c) { if (q === r || q.type !== 'car') continue; const t = clamp((x - ax) * ux + (z - az) * uz, 0, L); if (Math.hypot(x - ax - ux * t, z - az - uz * t) < q.hw + 0.3) return false; } return true; };
  for (let s = 3; s <= Math.min(20, r.len - 2.5); s += 0.5) {
    const q = roadPoint(r, end ? r.len - s : s), nx = -q.uz, nz = q.ux; let vale = true;
    for (let d = -1.5; vale && d <= 1.5; d += 1.5) for (let w = -1; vale && w <= 1; w += 0.25) vale = livre(q.x + q.ux * d + nx * r.hw * w, q.z + q.uz * d + nz * r.hw * w);
    for (const w of [-1, 1]) if (vale) vale = onSidewalk(q.x + nx * (r.hw + r.sw / 2) * w, q.z + nz * (r.hw + r.sw / 2) * w) > 0;
    if (!vale) continue;
    if (G.esquinas.some(e => Math.hypot(q.x - e.senPaso[0], q.z - e.senPaso[1]) < 6)) return null;      // a beirarrúa remata en curva: non hai onde chegar
    if (Math.hypot(q.x - PASO.x, q.z - PASO.z) < 8) return null;      // entre as barreiras da Florida non hai paso de peóns
    if (FIRME.pasos.some(o => Math.hypot(o.x - q.x, o.z - q.z) < (o.r === r ? 17 : 7.5))) return null;
    FIRME.pasos.push({ x: q.x, z: q.z, r }); return q;
  }
  return null;
}

/* o chan da vila é unha malla de cadros duns 7 m: nas costas, entre vértice e vértice, asomaba herba polo asfalto.
   Baixa os vértices xusto o que sobresaen das rúas (P: posicións da malla; n vértices por lado) */
function* firmeBaixaChan(P, { x0, z0, c, n }) {
  const A = P.array, baixa = (x, z, alto) => {
    const u = (x - x0) / c, v = (z - z0) / c, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= n - 1 || j >= n - 1) return;
    const f = u - i, g = v - j, a = j * n + i, b = a + n, d = a + 1, e = b + 1, y = k => A[k * 3 + 1];
    const T = f + g < 1 ? [[a, 1 - f - g], [b, g], [d, f]] : [[b, 1 - f], [e, f + g - 1], [d, 1 - g]], sobra = T.reduce((s, [k, w]) => s + y(k) * w, 0) - alto + 0.02;
    if (sobra > 0 && sobra < 1.5) for (const [k] of T) A[k * 3 + 1] -= sobra;
  };
  let n0 = 0; for (const r of ROADS) if ((r.type === 'car' || r.type === 'ped') && !r.bridge) for (let s = 0; s <= r.len; s += 2) {
    if (++n0 % 1000 === 0) yield 'chan baixo as rúas';
    const p = roadPoint(r, s), en = w => [p.x - p.uz * r.hw * w, p.z + p.ux * r.hw * w], e = terrainH(...en(-1)), d = terrainH(...en(1));
    for (const w of [-1, -0.5, 0, 0.5, 1]) { const [x, z] = en(w); baixa(x, z, Math.min(terrainH(x, z), lerp(e, d, (w + 1) / 2))); }   // o asfalto vai recto de beira a beira
  }
}
