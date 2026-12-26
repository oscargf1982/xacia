'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Muralla medieval, Porta da Alcazaba e Porta Nova
   Lenzos de cachotería con hedra que seguen a costa, o torreón e o arco apuntado
   da Alcazaba (con bóveda detrás), os dous torreóns e o arco da Porta Nova.
   Recreación propia a partir das fotos de Oscar. O trazado vai segundo as descricións
   publicadas (portas, rúas ao pé, tramo ameado): entre os tramos vistos é aproximado.
   Todo se calcula coa altura que se ve (vH) e gárdase restándolle o relevo do punto,
   así vale igual con relevo e sen el.
   ========================================================== */
const MURALLA = {
  off: false,
  // camiños das portas: o chan faise chairo de lado a lado (na costa quedaría torto baixo o arco)
  chans: [{ p: [[65.9, 97.5], [67.6, 103.2], [70.5, 108.5], [72.8, 112.6], [72.9, 115.8]], m: 1.95, e: 3 }, { p: [[331.2, 116.6], [330, 118.4], [325.4, 125.1], [323.6, 131.5]], m: 2.2, e: 3 }],
  chan(x, z, h) {
    if (this.off || z < 94 || z > 135 || (x > 80 && x < 318) || x < 60 || x > 342) return h;
    for (const c of this.chans) {
      if (!c.L) { c.L = [0]; for (let i = 1; i < c.p.length; i++) c.L.push(c.L[i - 1] + Math.hypot(c.p[i][0] - c.p[i - 1][0], c.p[i][1] - c.p[i - 1][1])); }
      let b = null, bd = 1e9; for (let i = 1; i < c.p.length; i++) { const [ax, az] = c.p[i - 1], dx = c.p[i][0] - ax, dz = c.p[i][1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1), px = ax + dx * t, pz = az + dz * t, d = Math.hypot(x - px, z - pz); if (d < bd) { bd = d; const l = Math.hypot(dx, dz); b = [px, pz, -dz / l, dx / l, lerp(c.L[i - 1], c.L[i], t)]; } }
      if (bd > c.m + 1.5) continue;
      const [px, pz, nx, nz, s] = b, len = c.L[c.L.length - 1], f = sstep(0, c.e, s) * (1 - sstep(len - c.e, len, s)) * (1 - sstep(c.m, c.m + 1.5, bd)), v = k => { const X = px + nx * c.m * k, Z = pz + nz * c.m * k; return hillH(X, Z) + relW(X, Z); };
      const H = Math.max(v(1), v(-1)) - relW(x, z); if (H > h) h = lerp(h, H, f);
    }
    return h;
  },
};
const vH = (x, z) => terrainH(x, z) + relW(x, z);
/* da altura vista á lóxica, vértice a vértice */
function visto(g) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - relW(p.getX(i), p.getZ(i))); g.userData.noTess = true; return g; }

/* pedras irregulares en fiadas: nx × ny pedras por lámina, cunha paleta de cores */
function texCachote(nx, ny, cores, xunta = [70, 60, 46], forza = 1.15) {
  const S = 512, c = cnv(S, S), x = c.getContext('2d'), h = cnv(S, S), y = h.getContext('2d'), a = x.createImageData(S, S), b = y.createImageData(S, S), P = [], sx = S / nx, sy = S / ny;
  for (let i = 0; i < nx * ny; i++) { const q = cores[Math.floor(R() * cores.length)], v = RR(-20, 18); P.push([(i % nx + ((i / nx | 0) % 2 ? 0.5 : 0) + RR(0.08, 0.92)) * sx, ((i / nx | 0) + RR(0.22, 0.78)) * sy, q.map(t => t + v), RR(0.8, 1.25)]); }
  // as quince pedras veciñas búscanse unha vez por cela, non en cada punto
  let V = null, celaA = -1; for (const p of P) p[4] = p[0] % S;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const ci = i / sx | 0, cj = j / sy | 0; let d1 = 1e9, d2 = 1e9, q = null;
    if (celaA !== cj * nx + ci) { celaA = cj * nx + ci; V = []; for (let u = -2; u <= 2; u++) for (let w = -1; w <= 1; w++) V.push(P[((cj + w + ny) % ny) * nx + (ci + u + nx) % nx]); }
    for (let v = 0; v < 15; v++) { const p = V[v]; let dx = p[4] - i, dy = p[1] - j; if (dx < 0) dx = -dx; if (dy < 0) dy = -dy; if (dx > S - dx) dx = S - dx; if (dy > S - dy) dy = S - dy; dx /= sx; dy /= sy; const d = ((dx > dy ? dx : dy) * 0.55 + Math.sqrt(dx * dx + dy * dy) * 0.6) * p[3]; if (d < d1) { d2 = d1; d1 = d; q = p; } else if (d < d2) d2 = d; }
    const k = clamp((d2 - d1) / 0.13, 0, 1), n = (Math.random() - 0.5) * 22, o = (j * S + i) * 4, l = 1 - 0.16 * clamp((j / sy - q[1] / sy) * 2, -1, 1); for (let t = 0; t < 3; t++) { a.data[o + t] = lerp(xunta[t] + n * 0.4, (q[2][t] + n) * (2 - l), Math.sqrt(k)); b.data[o + t] = 255 * Math.sqrt(k) - Math.random() * 14; } a.data[o + 3] = b.data[o + 3] = 255; }
  x.putImageData(a, 0, 0); y.putImageData(b, 0, 0); blotches(x, S, S, 16, 30, 110, '#2e2a1c', 0.05, 0.2); blotches(x, S, S, 9, 20, 70, '#59602f', 0.05, 0.22);
  return { map: toTex(c), normalMap: normalFrom(h, forza) };
}
/* follas de hedra recortadas */
function texHedra() {
  const S = 512, c = cnv(S, S), x = c.getContext('2d'), tons = ['#2c4220', '#3a5528', '#486832', '#547438', '#31491f', '#5f7a3a']; x.clearRect(0, 0, S, S);
  for (let i = 0; i < 900; i++) { const px = R() * S, py = R() * S, r = RR(11, 22), g = R() * 7; for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { if (px + ox < -30 || px + ox > S + 30 || py + oy < -30 || py + oy > S + 30) continue; x.save(); x.translate(px + ox, py + oy); x.rotate(g); x.fillStyle = tons[(i * 7 + (i / 150 | 0)) % 6]; x.beginPath(); x.moveTo(0, r); for (const [u, v] of [[0.75, 0.55], [0.95, -0.1], [0.4, -0.25], [0, -1], [-0.4, -0.25], [-0.95, -0.1], [-0.75, 0.55]]) x.lineTo(u * r, v * r); x.closePath(); x.fill(); x.strokeStyle = 'rgba(190,205,140,.35)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(0, r * 0.8); x.lineTo(0, -r * 0.8); x.stroke(); x.restore(); } }
  return toTex(c);
}

/* tellas de cuadriláteros soltos: cada cara mira cara a onde se lle di */
function pezas() { const P = [], U = []; return { n: () => P.length,
  cara(a, b, c, d, ua, ub, uc, ud, fx, fy, fz) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2], s = (uy * vz - uz * vy) * fx + (uz * vx - ux * vz) * fy + (ux * vy - uy * vx) * fz; const Q = s >= 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c], T = s >= 0 ? [ua, ub, uc, ua, uc, ud] : [ua, uc, ub, ua, ud, uc]; for (const q of Q) P.push(...q); for (const t of T) U.push(...t); },
  xeo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g; } }; }
const murRuido = (s, k) => { const i = Math.floor(s), f = s - i, a = cenHash(i, k, 91), b = cenHash(i + 1, k, 91); return lerp(a, b, f * f * (3 - 2 * f)); };

/* lenzo de muralla. P: eixo; o: { t grosor, h(f, s) altura sobre o chan, cume(x, z) altura absoluta, ruina 0..1, ameas, hedra 0..1, pecho: torreón, cor } */
function murLenzo(M, P0, o) {
  const P = o.pecho ? [...P0, P0[0]] : P0, t = o.pecho ? 0 : o.t || 1.2, S = []; let ac = 0; const k0 = P0[0][0] * 3.7;
  for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 0.8)); for (let k = 0; k < n + (i === P.length - 1 && !o.pecho ? 1 : 0); k++) S.push({ x: lerp(ax, bx, k / n), z: lerp(az, bz, k / n), s: ac + L * k / n, nx: -(bz - az) / L, nz: (bx - ax) / L, c: k === 0 && i > 1 }); ac += L; }
  if (o.pecho) { let A = 0; P0.forEach((p, i) => { const q = P0[(i + 1) % P0.length]; A += p[0] * q[1] - q[0] * p[1]; }); if (A > 0) for (const q of S) { q.nx *= -1; q.nz *= -1; } }
  S.forEach((q, i) => { const a = S[i - 1] || (o.pecho ? S[S.length - 1] : null); if (a && (q.c || (o.pecho && !i))) { const x = a.nx + q.nx, z = a.nz + q.nz, l = Math.hypot(x, z) || 1, k = Math.min(1.5, 2 / l); q.mx = x / l * k; q.mz = z / l * k; } else { q.mx = q.nx; q.mz = q.nz; } });
  // treitos libres: nin riba de ruas e camiños nin dentro de casas
  const casas = OSM.bldgs.filter(b => Math.hypot(b.p[0][0] - P[0][0], b.p[0][1] - P[0][1]) < ac + 60), runs = []; let run = [];
  for (const q of S) { const mal = !o.pecho && !o.sempre && (inStreet(q.x, q.z, t / 2 + 0.25) || inRoad(q.x, q.z, t / 2 + 0.7, true) || casas.some(b => inPoly(q.x, q.z, b.p)) || (o.fendas && murRuido(q.s / 7, k0 + 5) < o.fendas)); if (mal) { if (run.length > 3) runs.push(run); run = []; } else run.push(q); } if (run.length > 3 || o.pecho) runs.push(run);
  for (const r of runs) {
    const n = r.length, seg = o.pecho ? n : n - 1, g = pezas(), ch = pezas(), lonx = r[n - 1].s - r[0].s;
    for (const q of r) { q.v = vH(q.x, q.z); q.h = o.cume ? o.cume(q.x, q.z) - q.v : o.h(q.s / ac, q.s); if (o.ruina) { q.h *= 1 - o.ruina * murRuido(q.s / 3.2, k0); q.h -= murRuido(q.s / 0.9, k0 + 2) * 0.55 * o.ruina; if (!o.pecho) q.h *= 0.35 + 0.65 * sstep(0, 3, Math.min(q.s - r[0].s, r[n - 1].s - q.s) + (o.firme ? 3 : 0)); } }
    r.forEach((q, i) => { let y = 0, c = 0; for (let k = -2; k <= 2; k++) { const w = r[o.pecho ? (i + k + n) % n : clamp(i + k, 0, n - 1)]; y += w.v + (o.cume ? w.h : 0); c++; } q.Y = o.cume ? q.v + q.h : y / c + q.h; });
    const F = Math.max(3, Math.round(Math.max(...r.map(q => q.h)) / 0.95));
    const punto = (q, lado, j) => { const v = j / F, e = cenHash(q.x * 1.7 + lado, q.z * 1.3, j) - 0.5, d = lado * t / 2 + (lado || 1) * ((o.talude === undefined ? 0.28 : o.talude) * (1 - v) + e * 0.09), X = q.x + q.mx * d, Z = q.z + q.mz * d, b = vH(X, Z) - 0.9; return [X, lerp(b, q.Y, v), Z]; };
    const lados = o.pecho ? [1] : [1, -1];
    for (const L of lados) { const G = r.map(q => Array.from({ length: F + 1 }, (_, j) => punto(q, L, j))); r.forEach((q, i) => { q[L > 0 ? 'a' : 'b'] = G[i]; });
      for (let i = 0; i < seg; i++) { const A = G[i], B = G[(i + 1) % n], q = r[i], u0 = q.s, u1 = i === n - 1 ? ac : r[i + 1].s; for (let j = 0; j < F; j++) g.cara(A[j], B[j], B[j + 1], A[j + 1], [u0 / 4, A[j][1] / 3.2], [u1 / 4, B[j][1] / 3.2], [u1 / 4, B[j + 1][1] / 3.2], [u0 / 4, A[j + 1][1] / 3.2], q.nx * L, 0.02, q.nz * L); } }
    if (o.pecho) { let cx = 0, cz = 0, cy = 0; for (const q of r) { cx += q.x / n; cz += q.z / n; cy += q.Y / n; } for (let i = 0; i < n; i++) { const a = r[i].a[F], b = r[(i + 1) % n].a[F], m = [cx, cy + (o.lombo || 0.15), cz]; ch.cara(a, b, m, m, [a[0] / 3, a[2] / 3], [b[0] / 3, b[2] / 3], [cx / 3, cz / 3], [cx / 3, cz / 3], 0, 1, 0); ch.cara(a, b, m, a, [a[0] / 3, a[2] / 3], [b[0] / 3, b[2] / 3], [cx / 3, cz / 3], [a[0] / 3, a[2] / 3], 0, 1, 0); } }
    else { for (let i = 0; i < seg; i++) { const a = r[i].a[F], b = r[i + 1].a[F], c = r[i + 1].b[F], d = r[i].b[F]; ch.cara(a, b, c, d, [a[0] / 3, a[2] / 3], [b[0] / 3, b[2] / 3], [c[0] / 3, c[2] / 3], [d[0] / 3, d[2] / 3], 0, 1, 0); }
      for (const [q, w, s] of [[r[0], r[1], -1], [r[n - 1], r[n - 2], 1]]) for (let j = 0; j < F; j++) g.cara(q.a[j], q.b[j], q.b[j + 1], q.a[j + 1], [0, q.a[j][1] / 4], [t / 5, q.b[j][1] / 4], [t / 5, q.b[j + 1][1] / 4], [0, q.a[j + 1][1] / 4], q.x - w.x, 0, q.z - w.z); }
    (o.lote || M.muro).add(visto(g.xeo())); (o.ameas || o.limpo ? o.lote || M.muro : M.musgo).add(visto(ch.xeo()));
    // ameas: prismas cada 2,2 m
    if (o.ameas) for (let s = r[0].s + 1, k = 0; s < r[n - 1].s - 0.6; s += 2.2, k++) { if (o.ruina && cenHash(k, k0, 3) < 0.22) continue; const i = r.findIndex(q => q.s >= s), q = r[i], h = 1.05 - cenHash(k, k0, 4) * 0.35 * (o.ruina ? 1 : 0.4), b = boxGeo(1.15, h, t * 0.96, [4, 3.2]); xform(b, q.x, q.Y + h / 2 - 0.03, q.z, -Math.atan2(-q.nx, q.nz)); (o.lote || M.muro).add(visto(b)); }
    // hedra que se derrama polo cume
    if (o.hedra) murHedra(M, r.map(q => ({ q, s: q.s, a: q.a[F], b: o.pecho ? [q.x - q.mx * 1.1, q.Y + 0.1, q.z - q.mz * 1.1] : q.b[F], h: q.h })), o, k0, o.pecho);
    if (!o.pecho && !o.senCol) for (let i = 0; i < seg; i += 3) { const a = r[i], b = r[Math.min(seg, i + 3)], x = (a.x + b.x) / 2, z = (a.z + b.z) / 2, L = Math.hypot(b.x - a.x, b.z - a.z), T = Math.min(terrainH(a.x + a.nx, a.z + a.nz), terrainH(a.x - a.nx, a.z - a.nz)) - 1.5; addOBB(x, z, L / 2 + 0.05, t / 2 + 0.12, -Math.atan2(b.z - a.z, b.x - a.x), Math.min(a.Y, b.Y) - relW(x, z) - T, 'muralla', T); }
  }
}
function murHedra(M, r, o, k0, pecho) {
  const g = pezas(), n = r.length, sel = r.map(q => murRuido(q.s / 4.5, k0 + 9) < o.hedra), seg = pecho ? n : n - 1, cai = r.map(q => Math.min(q.h * 0.75, (0.5 + 2.6 * murRuido(q.s / 2.1, k0 + 11) + 0.9 * cenHash(q.s * 3, k0, 12)) * (o.cae || 1)));
  const col = i => { const { q, a, b } = r[i], j = k => (cenHash(q.x * 5, q.z * 5, k) - 0.5), bul = 0.16 + 0.3 * murRuido(q.s / 1.3, k0 + 13), l = cai[i], P = [], nx = q.mx, nz = q.mz;
    P.push([b[0] - nx * 0.15, b[1] - (pecho ? 0 : 0.5 + l * 0.35), b[2] - nz * 0.15], [b[0] - nx * 0.08, b[1] + bul, b[2] - nz * 0.08], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + bul * 1.6 + 0.12, (a[2] + b[2]) / 2], [a[0] + nx * bul * 0.9, a[1] + bul, a[2] + nz * bul * 0.9]);
    for (const f of [0.3, 0.65, 1]) P.push([a[0] + nx * (0.2 + bul * (1.1 - f) + j(f * 9) * 0.16), a[1] - l * f, a[2] + nz * (0.2 + bul * (1.1 - f) + j(f * 7) * 0.16)]); return P; };
  const C = r.map((q, i) => col(i)); let v0 = [0, 0.5, 1, 1.5, 2.1, 2.8, 3.5];
  for (let i = 0; i < seg; i++) { const k = (i + 1) % n; if (!sel[i] || !sel[k]) continue; const u0 = r[i].s / 1.7, u1 = (k ? r[k].s : r[i].s + 0.8) / 1.7, q = r[i].q; for (let j = 0; j < 6; j++) g.cara(C[i][j], C[k][j], C[k][j + 1], C[i][j + 1], [u0, v0[j] / 1.7], [u1, v0[j] / 1.7], [u1, v0[j + 1] / 1.7], [u0, v0[j + 1] / 1.7], j < 1 ? -q.nx : j < 3 ? 0 : q.nx, j > 0 && j < 4 ? 1 : 0, j < 1 ? -q.nz : j < 3 ? 0 : q.nz); }
  if (g.n()) M.hedra.add(visto(g.xeo()));
  r.forEach(({ q, a, b }, i) => { if (!sel[i] || cenHash(i, k0, 14) > 0.34) return; const e = 0.35 + cenHash(i, k0, 15) * 0.5; murMata(M, (a[0] * 1.4 + b[0] * 0.6) / 2, Math.max(a[1], b[1]) + e * 0.35, (a[2] * 1.4 + b[2] * 0.6) / 2, e, i); });
}
/* mata redonda de follas */
function murMata(M, x, y, z, r, k = 0) { const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const f = 0.82 + 0.36 * cenHash(p.getX(i) * 9 + k, p.getY(i) * 9, p.getZ(i) * 9); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.85, p.getZ(i) * f); u.setXY(i, u.getX(i) * r * 4, u.getY(i) * r * 2.4); } g.computeVertexNormals(); xform(g, x, y, z, k); M.hedra.add(visto(g)); }

/* tira de chan ao longo dun eixo, entre dous desprazamentos laterais */
function murTira(lote, P, a, b, y, uw) {
  const S = []; let ac = 0; for (let i = 1; i < P.length; i++) { const L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]), n = Math.max(1, Math.round(L / 0.75)); for (let k = i > 1 ? 1 : 0; k <= n; k++) S.push([lerp(P[i - 1][0], P[i][0], k / n), lerp(P[i - 1][1], P[i][1], k / n), ac + L * k / n]); ac += L; }
  const m = Math.max(1, Math.round((b - a) / 0.7)), g = pezas(), F = S.map((q, i) => { const p = S[Math.max(0, i - 1)], w = S[Math.min(S.length - 1, i + 1)], l = Math.hypot(w[0] - p[0], w[1] - p[1]) || 1, nx = -(w[1] - p[1]) / l, nz = (w[0] - p[0]) / l; return Array.from({ length: m + 1 }, (_, j) => { const d = lerp(a, b, j / m), x = q[0] + nx * d, z = q[1] + nz * d; return [[x, terrainH(x, z) + y, z], [d / uw, q[2] / uw]]; }); });
  for (let i = 1; i < F.length; i++) for (let j = 0; j < m; j++) g.cara(F[i - 1][j][0], F[i][j][0], F[i][j + 1][0], F[i - 1][j + 1][0], F[i - 1][j][1], F[i][j][1], F[i][j + 1][1], F[i - 1][j + 1][1], 0, 1, 0);
  const q = g.xeo(); q.userData.noTess = true; lote.add(q);
}

/* peza ríxida nun marco: x cara á dereita de quen mira a porta desde fóra, z cara a fóra, y desde o chan do paso */
function murMarco(F, y0) { const T = new THREE.Matrix4().makeRotationY(F.rot).setPosition(F.ox, y0, F.oz); return (lote, g, cor) => { g.applyMatrix4(T); visto(g); lote.add(cor ? colorize(g, cor) : g); }; }
/* muro cun oco en arco: contorno (x, y) do oco de esquerda a dereita */
function murArco(x0, x1, y1, oco, z0, z1, cume) {
  const s = new THREE.Shape(); s.moveTo(x0, -2.5); s.lineTo(oco[0][0], -2.5); for (const [x, y] of oco) s.lineTo(x, y); s.lineTo(oco[oco.length - 1][0], -2.5); s.lineTo(x1, -2.5); (cume || [[x1, y1], [x0, y1]]).forEach(q => s.lineTo(...q)); s.lineTo(x0, -2.5);
  const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false, curveSegments: 4 }), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 4, u.getY(i) / 3.2); g.translate(0, 0, z0); return g;
}
const murMedio = (r, y, n = 14) => Array.from({ length: n + 1 }, (_, i) => [-r * Math.cos(Math.PI * i / n), y + r * Math.sin(Math.PI * i / n)]);
/* arco lixeiramente apuntado: dous arcos de raio maior ca a metade do van */
const murOxiva = (r, y, n = 8) => { const k = r * 0.32, q = r + k, a = Math.acos(k / q), l = []; for (let i = 0; i <= n; i++) { const t = a * i / n; l.push([k - q * Math.cos(t), y + q * Math.sin(t)]); } for (let i = n - 1; i >= 0; i--) { const t = a * i / n; l.push([-k + q * Math.cos(t), y + q * Math.sin(t)]); } return l; };
/* doelas finas ao redor do arco */
function murDoelas(pon, lote, oco, z, e, fondo, paso = 0.2) {
  const L = [0]; for (let i = 1; i < oco.length; i++) L.push(L[i - 1] + Math.hypot(oco[i][0] - oco[i - 1][0], oco[i][1] - oco[i - 1][1])); const n = Math.round(L[L.length - 1] / paso);
  for (let k = 0; k < n; k++) { const s = (k + 0.5) / n * L[L.length - 1], i = Math.max(1, L.findIndex(v => v >= s)), f = (s - L[i - 1]) / (L[i] - L[i - 1]), x = lerp(oco[i - 1][0], oco[i][0], f), y = lerp(oco[i - 1][1], oco[i][1], f), a = Math.atan2(oco[i][1] - oco[i - 1][1], oco[i][0] - oco[i - 1][0]), h = e * (0.85 + cenHash(k, z, 21) * 0.3), g = boxGeo(paso * 0.9, h, fondo, [2.2, 2.2]); { const u = g.attributes.uv, d = cenHash(k, z, 22); for (let q = 0; q < u.count; q++) u.setXY(q, u.getX(q) + d, u.getY(q) + d * 3); } xform(g, x - Math.sin(a) * (h / 2 - 0.03), y + Math.cos(a) * (h / 2 - 0.03), z, 0, 0, a); pon(lote, g); }
}
/* panel informativo de dous postes, con debuxos esquemáticos */
function murPanel(B, scene, x, z, yaw, titulo) {
  const c = cnv(160, 200), q = c.getContext('2d'); q.fillStyle = '#e9e6de'; q.fillRect(0, 0, 160, 200); q.fillStyle = '#7a2230'; q.fillRect(0, 0, 160, 26); q.fillStyle = '#fff'; q.font = 'bold 14px Georgia, serif'; q.textAlign = 'center'; q.fillText(titulo, 80, 18, 150); for (let i = 0; i < 3; i++) { q.fillStyle = ['#a98f66', '#7d8a72', '#9a8f80'][i]; q.fillRect(10 + i * 49, 36, 42, 54); q.fillStyle = 'rgba(40,30,20,.45)'; q.beginPath(); q.moveTo(14 + i * 49, 90); q.lineTo(20 + i * 49, 60); q.lineTo(34 + i * 49, 52); q.lineTo(48 + i * 49, 90); q.fill(); } q.fillStyle = '#8d8a84'; for (let i = 0; i < 9; i++) q.fillRect(12, 104 + i * 9, i % 4 === 3 ? 80 : 136, 3);
  const T = vH(x, z), pon = (lote, g, h, dx = 0, dz = 0) => { xform(g, x + Math.cos(yaw) * dx + Math.sin(yaw) * dz, T + h, z - Math.sin(yaw) * dx + Math.cos(yaw) * dz, yaw); visto(g); if (lote) lote.add(g); return g; };
  for (const s of [-0.42, 0.42]) pon(B.metal, new THREE.CylinderGeometry(0.035, 0.035, 2.3, 8), 0.95, s); pon(B.metal, boxGeo(0.86, 1.06, 0.03), 1.45); const m = new THREE.Mesh(pon(null, new THREE.PlaneGeometry(0.8, 1), 1.45, 0, 0.02), std({ map: toTex(c, false), roughness: 0.7 })); scene.add(m); addCircCol(x, z, 0.35, 3, 'panel', terrainH(x, z) - 1);
}

function* buildMuralla(B, scene) {
  const vila = _rng; _rng = mulberry32(1467); const of = k => ({ polygonOffset: true, polygonOffsetFactor: k, polygonOffsetUnits: k });
  const pedra = o => nightMat(std({ ...o, roughness: 0.96, emissiveMap: o.map, emissive: 0xffc070, emissiveIntensity: 0, envMapIntensity: 0.3 }), 0, 0.14);
  const ocre = [[136, 116, 86], [122, 104, 78], [150, 126, 90], [108, 96, 76], [142, 104, 66], [116, 108, 94], [128, 112, 92]], lousa = [[104, 96, 84], [90, 84, 76], [120, 104, 82], [98, 86, 70], [128, 108, 78]];
  const matPedra = pedra(texCachote(12, 18, ocre)), matLousa = pedra(texCachote(7, 26, lousa, [52, 45, 36])), M = {
    muro: new Batch(matPedra), lousa: new Batch(matLousa), doela: new Batch(pedra(texCachote(5, 5, [[132, 122, 102], [118, 108, 90], [146, 130, 100]], [90, 80, 62], 1.2))),
    musgo: new Batch(std({ map: TEX.grass, color: 0x8f8a5c, roughness: 1 })), hedra: new Batch(std({ map: texHedra(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85, color: 0xc9d2b0 })),
    formigon: new Batch(std({ ...texLousas([150, 147, 139], 3, 150, 250), roughness: 0.9, ...of(-7) }), { cast: false }), coios: new Batch(std({ color: 0xd2cdc0, ...texCachote(17, 17, [[128, 122, 108], [108, 104, 94], [140, 126, 102], [92, 100, 70]], [74, 84, 44], 2), roughness: 0.95, ...of(-6) }), { cast: false }),
    lousado: new Batch(std({ ...texLousas([128, 121, 110], 7, 80, 170), roughness: 0.88, ...of(-5) }), { cast: false }), };
  murAlcazaba(B, scene, M); yield 'muralla'; murPortaNova(B, scene, M); yield 'muralla';
  G.namedZones.push({ n: 'Porta da Alcazaba', p: [[62.6, 96.5], [73.5, 96.5], [77, 113], [70, 118], [61.5, 111.5]] }, { n: 'Porta Nova', p: [[322, 111], [336, 107], [340.5, 121], [333, 130.5], [321.5, 128]] });
  // lenzo da Alcazaba cara ao cárcere vello, pola beira de Santo Domingo: o tramo ameado
  murLenzo(M, [[60.45, 112], [60.3, 119], [60, 123], [59.65, 127.3]], { t: 0.62, h: () => 2.5, hedra: 0.62, cae: 0.5, talude: 0.12, sempre: 1 });
  murLenzo(M, [[59.65, 127], [59.7, 130.6]], { t: 1.2, h: () => 4.2, ameas: 1, hedra: 0.3, sempre: 1 });
  murTorreta(M, 59.7, 132.2, 1.75, 7.2, -0.1);
  murLenzo(M, [[59.5, 133.6], [58.9, 141], [58.7, 147], [60, 158], [61.8, 171], [63.6, 184], [65.6, 199], [68, 212], [71, 221.5]], { t: 1.2, h: () => 3.7, ameas: 1, hedra: 0.36 });
  // cara ao castelo, monte arriba: restos baixos
  murLenzo(M, [[72, 67.5], [74.6, 62.6], [82, 57.5], [93, 54.3], [106, 51.5], [118, 49.5], [130, 47.6], [141, 46]], { t: 1.3, h: f => 3.4 - f * 1.2, ruina: 0.6, hedra: 0.4 });
  // da Porta Nova polas hortas, por fóra da Falagueira: lenzos rotos
  murLenzo(M, [[334.2, 130], [338.6, 131.5], [338.4, 146], [328.5, 169], [312.5, 191], [293.5, 210.5], [271.5, 224.5], [250, 231.5], [228, 233.5]], { t: 1.4, h: f => 4.6 - f * 1.6, ruina: 0.62, hedra: 0.45, fendas: 0.3 });
  murLenzo(M, [[322, 111.6], [315.5, 109.6], [308, 108.4]], { t: 1.4, h: f => 6 - f * 3.4, ruina: 0.45, hedra: 0.5 });
  (G.semArbores = G.semArbores || []).push([[57, 60], [80, 52], [80, 112], [58, 150], [55, 100]], [[56, 125], [64, 125], [64, 150], [74, 222], [66, 222], [56, 150]], [[318, 104], [342, 104], [344, 135], [318, 135]]);
  // tesouros do Caderno: zona e marxe en metros
  Object.assign(G.tesouros = G.tesouros || {}, { malca: [[[64.6, 98.5], [70, 99.5], [73.6, 109], [71.4, 111.6], [67.5, 106]], 1], mnova: [[LM.portanova.pt(2, -1), LM.portanova.pt(-2, -1), LM.portanova.pt(-7, 12), LM.portanova.pt(7, 12)], 2] });
  for (const k in M) M[k].build(scene); _rng = vila;
}
/* torreta cadrada ameada */
function murTorreta(M, x, z, a, h, rot) {
  const c = Math.cos(rot), s = Math.sin(rot), P = [[-a, -a], [a, -a], [a, a], [-a, a]].map(([u, v]) => [x + u * c + v * s, z - u * s + v * c]), Y = vH(x, z) + h; murLenzo(M, P, { pecho: 1, cume: () => Y, talude: 0.2, hedra: 0, limpo: 1, lombo: -0.05 });
  for (const [u, v] of [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]]) { const g = boxGeo(0.72, 0.95, 0.72, [4, 3.2]); xform(g, x + (u * c + v * s) * (a - 0.36), Y + 0.42, z + (-u * s + v * c) * (a - 0.36), rot); M.muro.add(visto(g)); }
  const T = terrainH(x, z) - 3; addOBB(x, z, a + 0.05, a + 0.05, rot, Y - relW(x, z) - T, 'torreon', T);
}

/* ---------- Porta da Alcazaba ---------- */
function murAlcazaba(B, scene, M) {
  const F = LM.alcazaba = frameAt(0, 0, 70.5, 108.5, -2.618), y0 = vH(70.5, 108.5), pon = murMarco(F, y0), w = (x, z) => F.pt(x, z), cx = (x0, z0, x1, z1, h, tag = 'muralla') => { const [X, Z] = w((x0 + x1) / 2, (z0 + z1) / 2), T = terrainH(X, Z) - 4; addOBB(X, Z, (x1 - x0) / 2, (z1 - z0) / 2, F.rot, y0 + h - relW(X, Z) - T, tag, T); };
  // arco apuntado do lado de fóra e bóveda máis ancha detrás
  const arco = murOxiva(1.35, 2.35), boveda = murMedio(1.95, 2.55), cume = [[3, 5.5], [1.8, 5.75], [0.4, 5.6], [-1, 5.8], [-3, 5.6]];
  pon(M.muro, murArco(-3, 3, 5.6, arco, -0.95, 0, cume)); pon(M.lousa, murArco(-3, 3, 5.6, boveda, -4.4, -0.95, cume));
  murDoelas(pon, M.doela, arco, 0.02, 0.52, 0.14, 0.17); murDoelas(pon, M.doela, arco, -0.98, 0.5, 0.14, 0.3); murDoelas(pon, M.doela, boveda, -4.42, 0.6, 0.16, 0.2);
  for (const s of [-1, 1]) { const g = boxGeo(0.5, 0.28, 0.5, [2, 2]); xform(g, s * 1.62, 2.4, -1.12); pon(M.doela, g); for (let k = 0; k < 6; k++) { const q = boxGeo(0.42 + (k % 2) * 0.2, 0.4, 0.12, [2, 2]); xform(q, s * (1.57 + (k % 2) * 0.1), 0.15 + k * 0.42, 0.02); pon(M.doela, q); } }
  cx(-3.1, -4.4, -1.38, 0, 5.6);
  murLenzo(M, [w(-2.7, -3.2), w(-4.2, -3.1), w(-6.2, -2.4)], { t: 1.9, h: f => 5.3 - f * 2.2, hedra: 0.95, sempre: 1 });
  // torreón de esquina redondeada, entre o camiño e a baixada
  const alto = Math.max(y0 + 5.9, vH(64.2, 104.4) + 6.9), Pt = [w(1.5, -4.3), w(1.45, 0), w(1.5, 3.2), [66.3, 104.6], [64.8, 103.9], [63.4, 104.5], [62.3, 106.1], [61.5, 108.6], [60.6, 111.3], [61, 112.4], [69.1, 112.6]];
  murLenzo(M, Pt, { pecho: 1, cume: (x, z) => alto - 0.7 * murRuido((x + z) * 0.4, 3), talude: 0.3, hedra: 0.62, cae: 0.7, lombo: 0.5 });
  cx(1.45, -4.3, 3, 3.2, alto - y0, 'torreon'); for (const [x0, z0, x1, z1] of [[61.6, 106.3, 67, 112.3], [63, 104.2, 66.5, 106.3], [67, 109.5, 69, 112.3]]) { const X = (x0 + x1) / 2, Z = (z0 + z1) / 2, T = terrainH(x0, z1) - 2; addOBB(X, Z, (x1 - x0) / 2, (z1 - z0) / 2, 0, alto - relW(X, Z) - T, 'torreon', T); }
  for (const [x, z, r] of [[4, 2, 1.1], [5.6, 0.5, 0.9], [2.6, 3.4, 0.8], [7, -1, 1], [6.8, 2.4, 0.8], [3.2, -2, 0.9]]) { const [X, Z] = [69 - x, 110.5 - z]; murMata(M, X, alto + r * 0.55, Z, r, x * 3); }
  { const [X, Z] = [64.2, 107.6], t = new THREE.CylinderGeometry(0.07, 0.13, 3, 7); xform(t, X, alto + 1.4, Z, 0, 0, 0.1); B.vcol.add(colorize(visto(t), '#5d5140')); for (let k = 0; k < 9; k++) murMata(M, X + Math.cos(k * 2.4) * 0.9, alto + 2.3 + (k % 4) * 0.5, Z + Math.sin(k * 2.4) * 0.9, 0.6 + (k % 3) * 0.14, k); }
  for (const [u, v, h, r] of [[65.8, 105.9, 2.6, 1], [67, 111, 3.4, 1.15], [62.8, 110.2, 2.2, 0.85]]) { const X = u, Z = v, t = new THREE.CylinderGeometry(0.06, 0.14, h, 7); xform(t, X, alto + h / 2 - 0.2, Z, u, 0, 0.12); B.vcol.add(colorize(visto(t), '#5d5140')); for (let k = 0; k < 11; k++) { const e = r * (0.5 + cenHash(k, u, 33) * 0.9); murMata(M, X + Math.cos(k * 2.4) * e, alto + h * (0.55 + k * 0.06), Z + Math.sin(k * 2.4) * e, 0.45 + (k % 3) * 0.14, k + u); } }
  // hedra por riba do arco
  murHedra(M, [-3, -2.2, -1.4, -0.7, 0, 0.7, 1.5].map(x => { const [X, Z] = w(x, 0.02), [U, V] = w(x, -1.3); return { q: { x: X, z: Z, s: x + 3, mx: Math.sin(F.rot), mz: Math.cos(F.rot), nx: Math.sin(F.rot), nz: Math.cos(F.rot) }, s: x + 3, a: [X, y0 + 5.62, Z], b: [U, y0 + 5.7, V], h: 1.6 }; }), { hedra: 1, cae: 0.4 }, 7);
  // lenzo longo da esquerda, monte arriba
  const L = [w(-2.1, -0.4), w(-2.5, 2.8), [71.3, 101.5], [71, 95], [70.7, 88], [70.9, 80], [71.4, 73.5], [72, 67.5]];
  murLenzo(M, L, { t: 1.4, h: f => 5.5 - f * 2.4 - 0.25 * Math.sin(f * 17), hedra: 0.78, sempre: 1 });
  // placa e penedos ao pé do lenzo
  { const g = boxGeo(0.06, 0.55, 0.95, [2, 2]); xform(g, 70.86, vH(70.4, 99.6) + 1.9, 99.6, 0.14); M.doela.add(visto(g)); for (const [x, z, r] of [[70.9, 104.2, 0.55], [71, 102.6, 0.7], [70.6, 101.2, 0.5], [70.5, 98.4, 0.35]]) { const q = new THREE.IcosahedronGeometry(r, 1), u = q.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 1.2, u.getY(i) * 0.7); q.scale(0.75, 0.7, 1.35); xform(q, x, vH(x, z) + r * 0.15, z, r * 7); M.lousa.add(visto(q)); } }
  // murete con albardilla lavrada que separa o camiño da baixada
  { const P = [[65.6, 104.1], [65.2, 101.2], [64.5, 98.4]]; for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], l = Math.hypot(bx - ax, bz - az), n = Math.round(l / 1.1), ry = -Math.atan2(bz - az, bx - ax); for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, x = lerp(ax, bx, f), z = lerp(az, bz, f), e = [ax + (bx - ax) * k / n, az + (bz - az) * k / n], g2 = [ax + (bx - ax) * (k + 1) / n, az + (bz - az) * (k + 1) / n], ye = vH(e[0] + 0.9, e[1]) + 0.38, yf = vH(g2[0] + 0.9, g2[1]) + 0.38, Y = (ye + yf) / 2, rz = Math.atan2(yf - ye, l / n);
      const m = boxGeo(l / n + 0.12, 2.6, 0.42, [4, 3.2]); xform(m, x, Y - 1.3, z, ry, 0, rz); M.muro.add(visto(m)); const c = boxGeo(l / n + 0.02, 0.17, 0.56, [3, 3]); xform(c, x, Y + 0.05, z, ry, 0, rz); M.doela.add(visto(c)); const T = terrainH(x, z) - 1.5; addOBB(x, z, l / n / 2, 0.24, ry, Y + 0.1 - relW(x, z) - T, 'murete', T); } } }
  murPanel(B, scene, 64.9, 103.2, Math.PI + 0.2, 'PORTA DA ALCAZABA');
  // chan: carril de lousas de formigón, beiras de coios con herba e a baixada enlousada
  const eixe = [[62.6, 92.4], [65.9, 97.5], [67.6, 103.2], [70.5, 108.5], [72.8, 112.6], [73.6, 116.6], [79.4, 125.3], [91.4, 143.6]];
  murTira(M.lousado, [[67.9, 60.2], [62.1, 94.2]], -3.3, 3.3, 0.14, 4); murTira(M.lousado, [[62.1, 93.6], [59.4, 103], [58.3, 110], [57, 118], [54, 136.6], [51.8, 149.3]], -2.15, 2.15, 0.1, 4);
  murTira(M.coios, eixe.slice(0, 6), -3.1, 2, 0.09, 2.6); murTira(M.coios, eixe.slice(5), -3.4, 3.1, 0.09, 2.6); murTira(M.formigon, eixe, -1.05, 1.05, 0.12, 4);
  // farol de forxa na esquina do convento
  { const x = 55.35, z = 97.6, y = vH(x, z) + 4.3, p = (lote, g, dx, dy) => { xform(g, x + dx, y + dy, z); lote.add(visto(g)); }, luz = new Batch(nightMat(std({ color: 0xf0e2c0, emissive: 0xffcf8a, emissiveIntensity: 0, roughness: 0.5 }), 0.05, 1.6)); p(B.metalDark, boxGeo(0.95, 0.05, 0.05), 0.45, -0.42); { const a = new THREE.TorusGeometry(0.3, 0.022, 5, 12, Math.PI); xform(a, 0, 0, 0, 0, 0, Math.PI); p(B.metalDark, a, 0.4, -0.45); } const c = new THREE.CylinderGeometry(0.19, 0.12, 0.42, 6); p(luz, c, 0.85, -0.12); const t = new THREE.ConeGeometry(0.25, 0.2, 6); p(B.metalDark, t, 0.85, 0.2); p(B.metalDark, new THREE.CylinderGeometry(0.13, 0.05, 0.1, 6), 0.85, -0.37); luz.build(scene); G.lamps.push({ x: x + 0.85, y: y - 0.2 - relW(x, z), z }); }
  MURALLA.alcazaba = { x: 70.5, z: 108.5 };
}

/* ---------- Porta Nova ---------- */
function murPortaNova(B, scene, M) {
  const F = LM.portanova = frameAt(0, 0, 325.4, 125.1, Math.atan2(0.566, -0.824)), y0 = vH(325.4, 125.1), pon = murMarco(F, y0), w = (x, z) => F.pt(x, z), cx = (x0, z0, x1, z1, Y) => { const [X, Z] = w((x0 + x1) / 2, (z0 + z1) / 2), T = Math.min(...[[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(q => terrainH(...w(...q)))) - 3; addOBB(X, Z, (x1 - x0) / 2, (z1 - z0) / 2, F.rot, Y - relW(X, Z) - T, 'torreon', T); };
  const loc = (x, z) => F.inv(x, z), rot = (P, k) => (x, z) => { const [u, v] = loc(x, z); return P(u, v) - 0.75 * murRuido((u * 1.1 + v) * 0.8, k) - 0.4 * murRuido((u - v) * 2.3, k + 1); };
  // torreóns: o da dereita, máis alto e rachado en diagonal; o da esquerda baixa cara á porta
  const yr = vH(...w(2.6, 9.6)), yl = vH(...w(-2.6, 9.6));
  murLenzo(M, [w(2.15, -0.5), w(2.15, 9.3), w(8.9, 9.3), w(8.9, -0.5)], { pecho: 1, cume: rot((u, v) => yr + 8.2 + 3.6 * sstep(2, 8, u), 41), talude: 0.22, hedra: 0.3, cae: 0.7, lombo: 0.3 }); cx(2.15, -0.5, 8.9, 9.3, yr + 8.4);
  murLenzo(M, [w(-2.15, -0.5), w(-2.15, 9.3), w(-8.4, 9.3), w(-8.4, -0.5)], { pecho: 1, cume: rot((u, v) => yl + 6.3 + 2.4 * sstep(1, 8, v), 47), talude: 0.22, hedra: 0.26, cae: 0.5, lombo: 0.5 }); cx(-8.4, -0.5, -2.15, 9.3, yl + 6.8);
  // imposta corrida a media altura do torreón esquerdo
  for (const [a, b, c, d] of [[-8.6, 9.42, -2, 9.42], [-2.02, 9.4, -2.02, 0]]) { const l = Math.hypot(c - a, d - b), g = boxGeo(l, 0.13, 0.2, [3, 3]); xform(g, (a + c) / 2, yl - y0 + 3.3, (b + d) / 2, -Math.atan2(d - b, c - a)); pon(M.doela, g); }
  // lenzo do arco, con ameas gastadas
  const arco = murMedio(1.42, 1.75); pon(M.lousa, murArco(-2.6, 2.6, 6.6, arco, -1.3, 0, [[2.6, 6.5], [1.5, 6.55], [0.4, 6.4], [-1, 6.6], [-2.6, 6.45]])); murDoelas(pon, M.doela, arco, 0.02, 0.46, 0.14, 0.24); murDoelas(pon, M.doela, arco, -1.32, 0.46, 0.14, 0.24);
  for (const [x, h] of [[-1.55, 0.8], [0.1, 0.65], [1.6, 0.85]]) { const g = boxGeo(1, h, 0.9, [4, 3.2]); xform(g, x, 6.45 + h / 2, -0.6); pon(M.lousa, g); }
  // escudos dos condes, tan gastados que só queda a forma
  { const f = boxGeo(2.1, 1.5, 0.1, [3, 3]); xform(f, 0, 5, 0.03); pon(M.doela, f, null); for (const x of [-0.5, 0.5]) { const s = new THREE.Shape(); s.moveTo(-0.34, 0.45); s.lineTo(0.34, 0.45); s.lineTo(0.34, -0.05); s.quadraticCurveTo(0.3, -0.4, 0, -0.55); s.quadraticCurveTo(-0.3, -0.4, -0.34, -0.05); s.lineTo(-0.34, 0.45); const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 2 }); g.translate(x, 5.02, 0.08); pon(B.vcol, g, '#8f8a7c'); } for (const y of [4.22, 5.8]) { const g = boxGeo(2.3, 0.12, 0.2, [2, 2]); xform(g, 0, y, 0.06); pon(M.doela, g); } }
  // rocha e muro á dereita da praciña, panel e maleza
  murLenzo(M, [[334.9, 106.9], [331.4, 109.9], [327.4, 111.5], [323.6, 112]], { t: 1.5, h: f => 3 + f * 1.4, ruina: 0.25, hedra: 0.42, lote: M.lousa, talude: 0.5, sempre: 1 });
  { const [x, z] = w(6.4, 10.4); murPanel(B, scene, x, z, F.rot, 'PORTA NOVA'); }
  for (const [x, z, r] of [[-8.6, 9.6, 0.5], [-7.6, 9.9, 0.35], [-3, 9.8, 0.3], [2.6, 9.7, 0.28], [8.8, 9.8, 0.55], [-9, 6, 0.8], [-9.1, 3, 0.9], [-9, 8, 0.6]]) { const [X, Z] = w(x, z); murMata(M, X, vH(X, Z) + r * 0.4, Z, r, x); }
  // chan
  chanCosta({ pt: (x, z) => [x, z] }, [[342, 106.8], [336.4, 106.7], [331.9, 110.8], [324.4, 113], w(2.2, 9.4), w(-2.2, 9.4), w(-7, 9.6), [339.4, 114.4]], M.lousado, 0.1, 4, 1);
  const eixe = [w(0, 10.4), w(0, 0), w(0.1, -4), [323.4, 132.5], [321.6, 146]]; murTira(M.coios, eixe, -2.6, 2.6, 0.09, 2.6); murTira(M.formigon, eixe, -1.05, 1.05, 0.12, 4);
  // galería azul da casa que asoma tras o arco
  { const a = [326.1, 131.3], b = [324.5, 135.6], c = [332.1, 133.7], y = vH(...a) + 2.75, az = '#2f74b5', tramo = (p, q, s) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / l, dz = (q[1] - p[1]) / l, nx = dz * s, nz = -dx * s, ry = -Math.atan2(dz, dx), pz = (sx, sy, sz, u, h, d) => { const g = boxGeo(sx, sy, sz); xform(g, p[0] + dx * u + nx * d, y + h, p[1] + dz * u + nz * d, ry); B.vcol.add(colorize(visto(g), az)); };
      pz(l + 0.2, 0.14, 1.1, l / 2, 0, 0.5); pz(l + 0.2, 0.09, 0.09, l / 2, 1, 1); pz(l + 0.2, 0.07, 0.07, l / 2, 0.2, 1); pz(l + 0.4, 0.12, 1.3, l / 2, 2.45, 0.5); for (let u = 0.08; u < l; u += 0.17) pz(0.045, 0.8, 0.045, u, 0.6, 1); for (let k = 0; k < 4; k++) pz(0.12, 2.45, 0.12, 0.05 + k * (l - 0.1) / 3, 1.2, 1); for (const u of [0.06, l - 0.06]) pz(0.15, 3.6, 0.15, u, -1.75, 1); };
    tramo(a, b, -1); tramo(a, c, 1); }
  MURALLA.portanova = { x: 325.4, z: 125.1 };
}
