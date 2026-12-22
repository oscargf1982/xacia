'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · «A Xacia do Cabe»
   Unha xacia (ser de auga doce do folclore da Ribeira Sacra) sae
   da poza da Ponte Vella para defender o río Cabe. Móvese pola
   vila balanceándose con cordas de auga enganchadas ás cornixas.
   Control dunha soa tecla (Espazo / botón AUGA):
     · premer = enganchar a corda de auga na cornixa, árbore, farola ou
       calquera obxecto alto máis axeitado
     · manter = balancearse e subir ata a altura do agarre
     · soltar = soltar a corda; se vai subindo, a inercia impúlsaa máis arriba
     · volver premer = enganchar outra cornixa
   (se non hai ningunha cornixa a tiro, premer fai un salto alto)
   ========================================================== */
const XA = {
  st: 'ground', vx: 0, vy: 0, vz: 0, anchor: null, L: 0, held: 0, prevJump: false,
  grid: null, rope: null, ringMesh: null, mission: null, t: 0,
};
const XA_G = 15.5;              // gravidade un chisco máis forte ca a real: balanceo con máis ritmo
const XA_RUN = 9.5, XA_JUMP = 8.2, XA_MAX = 34;
const XA_AUGA = -1.05;          // altura da superficie do Cabe
const XA_PASO = 1 / 90;         // a física avanza en pasos curtos: responde igual a 30 ca a 120 fotogramas por segundo

/* ---------- grella de edificios para tellados e cornixas ---------- */
// os monumentos (torre da homenaxe, igrexas, mosteiro...) non están no catastro: tómanse dos seus colisores
const XA_MONUM = new Set(['torre', 'torreon', 'porta', 'mosteiro', 'igrexa', 'colexio', 'clarisas', 'estacion', 'museo', 'ferroviario', 'conservatorio', 'edificio', 'hostal', 'hotel', 'concello', 'ruína', 'pabellon']);
function xaMonumentos() {
  const out = [];
  for (const o of COLLIDERS) {
    if (o.off || !XA_MONUM.has(o.tag)) continue;
    let poly;
    if (o.k === 'b') poly = [[o.x0, o.z0], [o.x1, o.z0], [o.x1, o.z1], [o.x0, o.z1]];
    else if (o.k === 'o') poly = [[-o.hx, -o.hz], [o.hx, -o.hz], [o.hx, o.hz], [-o.hx, o.hz]].map(([x, z]) => [o.x + x * o.c + z * o.s, o.z - x * o.s + z * o.c]);
    else poly = Array.from({ length: 10 }, (_, i) => [o.x + Math.cos(i * Math.PI / 5) * o.r, o.z + Math.sin(i * Math.PI / 5) * o.r]);
    let top = o.base + o.h;
    if (o.tag === 'torre' && G.torre && Math.hypot(poly[0][0] - G.torre.x, poly[0][1] - G.torre.z) < 20) top = G.torre.top + 0.2;   // a terraza da homenaxe
    out.push({ poly, y0: o.base, H: top - o.base, plano: o.tag === 'torre' && top !== o.base + o.h });   // a homenaxe xa ten a súa terraza
  }
  return out;
}
/* os colisores dos monumentos quedan curtos respecto do que se ve: mídese o tellado real do modelo 3D
   (unha grella de alturas por monumento, percorrendo unha soa vez os triángulos da escena) */
const XA_HM = 0.8;
function xaAlturasReais(monum) {
  const L = monum.filter(b => !b.plano);
  for (const b of L) {
    const bb = polyBox(b.poly); b.hx0 = bb.x0 - 0.8; b.hz0 = bb.z0 - 0.8; b.hx1 = bb.x1 + 0.8; b.hz1 = bb.z1 + 0.8;
    b.nx = Math.ceil((b.hx1 - b.hx0) / XA_HM) + 1; b.nz = Math.ceil((b.hz1 - b.hz0) / XA_HM) + 1;
    b.hm = new Float32Array(b.nx * b.nz).fill(-1e9); b.lim = b.y0 + b.H + 22;
  }
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], box = new THREE.Box3();
  G.scene.updateMatrixWorld(true);
  G.scene.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.visible) return;
    const geo = o.geometry, pos = geo.attributes && geo.attributes.position; if (!pos || o.material.isShaderMaterial) return;
    if (!geo.boundingBox) geo.computeBoundingBox(); box.copy(geo.boundingBox).applyMatrix4(o.matrixWorld);
    const C = L.filter(b => !(box.max.x < b.hx0 || box.min.x > b.hx1 || box.max.z < b.hz0 || box.min.z > b.hz1)); if (!C.length) return;
    const idx = geo.index, n = idx ? idx.count : pos.count;
    for (let i = 0; i + 2 < n; i += 3) {
      for (let k = 0; k < 3; k++) v[k].fromBufferAttribute(pos, idx ? idx.getX(i + k) : i + k).applyMatrix4(o.matrixWorld);
      const [a, b1, c] = v, x0 = Math.min(a.x, b1.x, c.x), x1 = Math.max(a.x, b1.x, c.x), z0 = Math.min(a.z, b1.z, c.z), z1 = Math.max(a.z, b1.z, c.z);
      const den = (b1.z - c.z) * (a.x - c.x) + (c.x - b1.x) * (a.z - c.z); if (Math.abs(den) < 1e-6) continue;   // paredes verticais
      for (const m of C) {
        if (x1 < m.hx0 || x0 > m.hx1 || z1 < m.hz0 || z0 > m.hz1) continue;
        const i0 = Math.max(0, Math.ceil((x0 - m.hx0) / XA_HM)), i1 = Math.min(m.nx - 1, Math.floor((x1 - m.hx0) / XA_HM));
        const j0 = Math.max(0, Math.ceil((z0 - m.hz0) / XA_HM)), j1 = Math.min(m.nz - 1, Math.floor((z1 - m.hz0) / XA_HM));
        for (let ii = i0; ii <= i1; ii++) for (let j = j0; j <= j1; j++) {
          const x = m.hx0 + ii * XA_HM, z = m.hz0 + j * XA_HM;
          const u = ((b1.z - c.z) * (x - c.x) + (c.x - b1.x) * (z - c.z)) / den, w = ((c.z - a.z) * (x - c.x) + (a.x - c.x) * (z - c.z)) / den;
          if (u < -0.01 || w < -0.01 || u + w > 1.01) continue;
          const y = u * a.y + w * b1.y + (1 - u - w) * c.y, q = ii * m.nz + j;
          if (y <= m.lim && y > m.hm[q]) m.hm[q] = y;
        }
      }
    }
  });
  for (const b of L) { let mx = -1e9; for (const h of b.hm) if (h > mx) mx = h; b.hmax = mx; if (!(mx > b.y0)) b.hm = null; }
}
// altura do tellado nun punto (-1e9 se alí non hai nada debuxado): varios monumentos pódense solapar, manda o máis alto
function xaHM(b, x, z) {
  let h = xaHMde(b, x, z);
  for (const m of XA.monum || []) if (m !== b && x > m.hx0 && x < m.hx1 && z > m.hz0 && z < m.hz1) h = Math.max(h, xaHMde(m, x, z));
  return h;
}
function xaHMde(b, x, z) {
  const i = Math.round((x - b.hx0) / XA_HM), j = Math.round((z - b.hz0) / XA_HM);
  return i < 0 || j < 0 || i >= b.nx || j >= b.nz ? -1e9 : b.hm[i * b.nz + j];
}
// un punto do catastro que queda por baixo do que se ve dun monumento non é un tellado onde pousarse
function xaTapado(x, z, h) { return (XA.monum || []).some(m => x > m.hx0 && x < m.hx1 && z > m.hz0 && z < m.hz1 && xaHM(m, x, z) > h + 1); }
// altura á que remata unha fachada, mirando cara a dentro desde o punto de contacto
function xaTop(b, hx, hz, nx, nz) {
  if (!b.hm) return b._top;
  let h = -1e9; for (const d of [0.6, 1.3, 2.2]) h = Math.max(h, xaHM(b, hx - nx * d, hz - nz * d));
  return h;
}
function xaGrid() {
  if (XA.grid) return XA.grid;
  const cell = 32, g = new Map(), monum = xaMonumentos();
  xaAlturasReais(monum); XA.monum = monum.filter(m => m.hm);
  // casas do catastro que quedan tapadas por un monumento (non se ven): se contasen, a xacia quedaría dentro del
  const tapada = b => monum.some(m => m.hm && inPoly(b.cx, b.cz, m.poly) && xaHM(m, b.cx, b.cz) > (b.y0 || 0) + b.H + 1);
  for (const b of (G.buildingsList || []).filter(b => !tapada(b)).concat(monum)) {
    if (!b.poly || b.poly.length < 3 || !(b.H > 2)) continue;
    const bb = polyBox(b.poly); b._bb = bb; b._top = b.hm ? b.hmax : (b.y0 || 0) + b.H;
    for (let i = Math.floor(bb.x0 / cell); i <= Math.floor(bb.x1 / cell); i++)
      for (let j = Math.floor(bb.z0 / cell); j <= Math.floor(bb.z1 / cell); j++) { const k = i + ',' + j; if (!g.has(k)) g.set(k, []); g.get(k).push(b); }
  }
  XA.grid = { cell, g }; return XA.grid;
}
function xaNear(x, z, r) {
  const { cell, g } = xaGrid(), out = new Set();
  for (let i = Math.floor((x - r) / cell); i <= Math.floor((x + r) / cell); i++)
    for (let j = Math.floor((z - r) / cell); j <= Math.floor((z + r) / cell); j++) { const l = g.get(i + ',' + j); if (l) for (const b of l) out.add(b); }
  return out;
}
/* puntos de enganche que non son cornixas: copas de árbores, farolas, postes, monumentos...
   Calcúlanse unha vez a partir das mallas instanciadas estáticas e dos colisores. */
function xaPoints() {
  if (XA.pts) return XA.pts;
  const cell = 32, g = new Map(), add = (x, y, z) => { if (!(y > groundH(x, z) + 3)) return; const k = Math.floor(x / cell) + ',' + Math.floor(z / cell); if (!g.has(k)) g.set(k, []); g.get(k).push({ x, y, z }); };
  const crowdMeshes = new Set(world.crowd && world.crowd.meshes ? Object.values(world.crowd.meshes) : []);
  const m4 = new THREE.Matrix4(), v = new THREE.Vector3();
  G.scene.traverse(o => {
    if (!o.isInstancedMesh || o.userData.vivo || crowdMeshes.has(o) || o === (typeof GUIA !== 'undefined' && GUIA.mesh) || o.count > 30000) return;
    if (o.instanceMatrix.usage === THREE.DynamicDrawUsage) return;
    const geo = o.geometry; if (!geo.boundingBox) geo.computeBoundingBox(); const bb = geo.boundingBox;
    if (bb.max.y < 2.2 || bb.max.y - bb.min.y < 1.5) return;              // só obxectos que se levantan do chan
    o.updateMatrixWorld();
    const cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, m4); m4.premultiply(o.matrixWorld); v.set(cx, bb.max.y * 0.92, cz).applyMatrix4(m4);
      if (Math.abs(v.x) < 1e5 && v.y > -50) add(v.x, v.y, v.z);
    }
  });
  // colisores altos que non son edificios do catastro (monumentos, piares, columnas...)
  for (const c of (typeof COLLIDERS !== 'undefined' ? COLLIDERS : [])) {
    const top = c.base + c.h; if (c.tag === 'edif' || !(top > 4)) continue;
    if (c.k === 'c') add(c.x, top, c.z);
    else { const x0 = c.x0, x1 = c.x1, z0 = c.z0, z1 = c.z1; for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [(x0 + x1) / 2, (z0 + z1) / 2]]) add(x, top, z); }
  }
  XA.pts = { cell, g }; return XA.pts;
}
function xaPointsNear(x, z, r) {
  const { cell, g } = xaPoints(), out = [];
  for (let i = Math.floor((x - r) / cell); i <= Math.floor((x + r) / cell); i++)
    for (let j = Math.floor((z - r) / cell); j <= Math.floor((z + r) / cell); j++) { const l = g.get(i + ',' + j); if (l) out.push(...l); }
  return out;
}
/* chan baixo os pés: rúa ou tellado (se xa estamos por riba del) */
// ¿o movemento (x0,z0)→(x1,z1) á altura y atravesa a fachada dun edificio máis alto ca nós?
function xaWallHit(x0, z0, x1, z1, y, salvo) {
  const mx = Math.min(x0, x1) - 1, Mx = Math.max(x0, x1) + 1, mz = Math.min(z0, z1) - 1, Mz = Math.max(z0, z1) + 1;
  let best = null, bt = 2;
  for (const b of xaNear((x0 + x1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0) / 2 + 2)) {
    const bb = b._bb; if (b === salvo || bb.x1 < mx || bb.x0 > Mx || bb.z1 < mz || bb.z0 > Mz) continue;
    if (!(y < b._top - 0.3) || y + 1.8 < (b.y0 || 0) - 2) continue;
    const P = b.poly;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], c = P[(i + 1) % P.length], ex = c[0] - a[0], ez = c[1] - a[1];
      const dx = x1 - x0, dz = z1 - z0, den = dx * ez - dz * ex; if (Math.abs(den) < 1e-9) continue;
      const t = ((a[0] - x0) * ez - (a[1] - z0) * ex) / den, u = ((a[0] - x0) * dz - (a[1] - z0) * dx) / den;
      if (t < 0 || t > 1 || u < 0 || u > 1 || t >= bt) continue;
      const el = Math.hypot(ex, ez) || 1; let nx = ez / el, nz = -ex / el;
      if ((x0 - a[0]) * nx + (z0 - a[1]) * nz < 0) { nx = -nx; nz = -nz; }     // normal cara a fóra (onde estabamos)
      if (b.hm && !(y < xaTop(b, x0 + dx * t, z0 + dz * t, nx, nz) - 0.3)) continue;
      if (!b.hm && xaTapado(x0 + dx * t - nx * 0.6, z0 + dz * t - nz * 0.6, b._top)) continue;   // casa tapada polo monumento
      bt = t; best = { b, nx, nz, hx: x0 + dx * t, hz: z0 + dz * t };
    }
  }
  return best;
}
const XA_WALLD = 0.6;   // distancia á fachada mentres trepa
function xaEnterWall(p, w) {
  if (xaTop(w.b, w.hx, w.hz, w.nx, w.nz) - p.y < 1.4) { xaVault(p, w.b, w.hx - w.nx * 0.9, w.hz - w.nz * 0.9); return; }   // un muro baixo: súbese dun chimpo
  XA.st = 'wall'; XA.anchor = null; XA.wall = { b: w.b, nx: w.nx, nz: w.nz, px: w.hx, pz: w.hz };
  XA.vx = XA.vz = 0; XA.vy = Math.max(0, Math.min(XA.vy, 4)); XA.colaGasta = false; XA.glide = false;
  if (G.sfx && G.sfx.whoosh) G.sfx.whoosh();
}
function xaVault(p, b, x, z) {
  let top = b._top; if (b.hm) { top = xaHM(b, x, z); if (top < -1e8) top = p.y; }
  p.x = x; p.z = z; p.y = top; XA.st = 'ground'; XA.wall = null; XA.vy = 0; XA.vx *= 0.3; XA.vz *= 0.3; XA.sube = 0.35; XA.colaGasta = false;
}
// tellado a catro augas (o mesmo cálculo que hipRoofPoly en city.js): altura sobre a cornixa no punto x,z
function xaHip(b) {
  if (b._hip !== undefined) return b._hip;
  b._hip = null; if (!b.roof) return null;
  const P = b.poly; let cx = 0, cz = 0; for (const [x, z] of P) { cx += x; cz += z; } cx /= P.length; cz /= P.length;
  let sxx = 0, szz = 0, sxz = 0; for (const [x, z] of P) { const dx = x - cx, dz = z - cz; sxx += dx * dx; szz += dz * dz; sxz += dx * dz; }
  const th = 0.5 * Math.atan2(2 * sxz, sxx - szz), ux = Math.cos(th), uz = Math.sin(th), vx = -uz, vz = ux;
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
  for (const [x, z] of P) { const u = (x - cx) * ux + (z - cz) * uz, v = (x - cx) * vx + (z - cz) * vz; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  u0 -= 0.3; u1 += 0.3; v0 -= 0.3; v1 += 0.3;
  const uc = (u0 + u1) / 2, vc = (v0 + v1) / 2; let a = (u1 - u0) / 2, bb = (v1 - v0) / 2;
  if (a < 1.5 || bb < 1.5) return null;
  let Ax = ux, Az = uz, Bx = vx, Bz = vz;
  if ((b.roof === 1) !== (a >= bb)) { [Ax, Az, Bx, Bz] = [vx, vz, ux, uz]; const t = a; a = bb; bb = t; }
  const r = Math.max(0, a - bb * 0.9), h = Math.min(b.rise, Math.max(1, bb * 0.75));
  b._hip = { ox: cx + uc * ux + vc * vx, oz: cz + uc * uz + vc * vz, Ax, Az, Bx, Bz, a, bb, r, h };
  return b._hip;
}
function xaRoofH(b, x, z) {
  const R = xaHip(b); if (!R || !(R.h > 0)) return 0;
  const dx = x - R.ox, dz = z - R.oz, sa = Math.abs(dx * R.Ax + dz * R.Az), sb = Math.abs(dx * R.Bx + dz * R.Bz);
  const k = Math.min(1 - sb / R.bb, R.a > R.r + 1e-3 ? (R.a - sa) / (R.a - R.r) : 1);
  return clamp(k, 0, 1) * R.h;
}
/* ---------- o río: por onde se nada ---------- */
// ollos da Ponte Vella polos que se pasa: [centro, luz] ao longo da ponte (as mesmas medidas ca buildPonteVella)
function xaVan(b, x, z) {
  const a = bridgeLocal(b, x, z)[0];
  if (b.type === 'road') return Math.abs(a) > 1.5;            // unha pía no medio
  if (b.type === 'vella') return VELLA_VANS(b.half).some(([c, luz]) => Math.abs(Math.abs(a) - c) < luz / 2 - 0.45);
  return true;
}
// ¿hai auga en (x,z) para quen está á altura y? Por debaixo das pontes tamén se nada
function xaAuga(x, z, y) {
  if (riverDist(x, z) >= RIVER_HW - 2) return false;
  const b = bridgeAt(x, z); return !b || (y < bridgeDeck(b, x, z) - 0.4 && xaVan(b, x, z));
}
/* edificio do catastro que nos ten dentro á altura y (non debería pasar nunca: úsase para saír) */
function xaDentro(x, z, y, salvo) {
  for (const b of xaNear(x, z, 0.5)) {
    const bb = b._bb; if (b === salvo || b.hm || x < bb.x0 || x > bb.x1 || z < bb.z0 || z > bb.z1) continue;
    if (y < b._top - 1 && y + 1.8 > (b.y0 || 0) - 1 && inPoly(x, z, b.poly) && !xaTapado(x, z, b._top)) return b;
  }
  return null;
}
function xaSaca(p, b) {   // ao punto da fachada máis próximo, por fóra; se o tellado está á man, ao tellado
  if (b._top - p.y < 2.5) { p.y = b._top + xaRoofH(b, p.x, p.z); return; }
  let bd = 1e9, bx = p.x, bz = p.z; const P = b.poly;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], c = P[(i + 1) % P.length], ex = c[0] - a[0], ez = c[1] - a[1], L2 = ex * ex + ez * ez || 1;
    const t = clamp(((p.x - a[0]) * ex + (p.z - a[1]) * ez) / L2, 0, 1), qx = a[0] + ex * t, qz = a[1] + ez * t, d = Math.hypot(qx - p.x, qz - p.z) || 1e-3;
    const ox = qx + (qx - p.x) / d * XA_WALLD, oz = qz + (qz - p.z) / d * XA_WALLD;
    if (d < bd && !xaDentro(ox, oz, p.y)) { bd = d; bx = ox; bz = oz; }
  }
  if (bd < 1e8) { p.x = bx; p.z = bz; } else p.y = b._top + xaRoofH(b, p.x, p.z);
}
function xaFloor(x, z, y) {
  let f = xaAuga(x, z, y) ? XA_AUGA : groundH(x, z);   // a xacia vai pola superficie da auga
  for (const b of xaNear(x, z, 1)) {
    const bb = b._bb; if (x < bb.x0 || x > bb.x1 || z < bb.z0 || z > bb.z1) continue;
    if (b.hm) { const h = xaHM(b, x, z); if (h > f && y >= h - 0.9) f = h; continue; }
    if (b._top > f && y >= b._top - 0.9 && inPoly(x, z, b.poly)) { const h = b._top + xaRoofH(b, x, z); if (!xaTapado(x, z, h)) f = Math.max(f, h); }
  }
  return f;
}
/* mellor punto de enganche: unha cornixa por riba e por diante */
function xaAnchor(p) {
  const sp = Math.hypot(XA.vx, XA.vz);
  // dirección de avance: a da velocidade se imos rápido; se non, cara a onde mira a cámara (e o stick a corrixe)
  let dx = sp > 3 ? XA.vx / sp : -Math.sin(camYaw), dz = sp > 3 ? XA.vz / sp : -Math.cos(camYaw);
  if (Math.hypot(IN.mx, IN.my) > 0.2) { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), wx = fx * IN.my - fz * IN.mx, wz = fz * IN.my + fx * IN.mx, l = Math.hypot(wx, wz) || 1; dx = dx * 0.4 + wx / l * 0.6; dz = dz * 0.4 + wz / l * 0.6; const l2 = Math.hypot(dx, dz) || 1; dx /= l2; dz /= l2; }
  XA.fwd = { x: dx, z: dz };
  let best = null, bs = -1e9;
  // ideal: unha cornixa ALTA a un lado (4-14 m) e un pouco por diante (6-14 m); nada de enganchar de fronte
  // se o agarre queda case de fronte (menos de 30°) só vale cando non hai outro; e alterna de lado en cada balanceo
  const score = (x, y, z) => {
    const ox = x - p.x, oz = z - p.z, fa = ox * dx + oz * dz, ls = ox * dz - oz * dx, fs = Math.abs(ls);
    if (fa < 1.5 || fa > 30 || fs > 30) return;
    const up = y - p.y; if (up < 3 || y - groundH(x, z) < 5.5) return;
    const s = -Math.abs(fa - 10) * 0.15 - Math.max(0, 3.5 - fs) * 1.2 - Math.max(0, fs - 12) * 0.25 + Math.min(up, 22) * 0.14 + Math.min(fs, 8) * 0.05
      - Math.max(0, 0.52 - Math.atan2(fs, fa)) * 9 - (ls * (XA.lado || 0) > 0 ? 1.2 : 0);
    if (s > bs) { bs = s; best = { x, y, z }; }
  };
  for (const q of xaPointsNear(p.x + dx * 10, p.z + dz * 10, 26)) score(q.x, q.y, q.z);
  for (const b of xaNear(p.x + dx * 10, p.z + dz * 10, 26)) {
    if (b.hm) continue;   // nos monumentos as cornixas non son planas: xa dan puntos de agarre as copas e torres
    const top = b._top, P = b.poly;
    if (top < p.y + 3.5) continue;                         // ten que quedar por riba
    for (let i = 0; i < P.length; i++) {
      const a = P[i], c = P[(i + 1) % P.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(L / 3));
      for (let k = 0; k <= n; k++) { const t = k / n; score(a[0] + (c[0] - a[0]) * t, top + 0.2, a[1] + (c[1] - a[1]) * t); }
    }
  }
  return best;
}

function xaAttach(p, fromGround) {
  const a = xaAnchor(p); if (!a) return false;
  // o balanceo faise cara adiante: o péndulo vive no plano vertical que pasa por nós na dirección de avance;
  // o punto de enganche real (de lado) proxéctase nese plano e a corda debúxase ata o punto real
  const ux = XA.fwd.x, uz = XA.fwd.z, nx = -uz, nz = ux;
  const lat = (a.x - p.x) * nx + (a.z - p.z) * nz, vx = a.x - nx * lat, vz = a.z - nz * lat;   // agarre virtual no plano
  const hd = (p.x - vx) * ux + (p.z - vz) * uz, dy = a.y - (p.y + 1.7);
  const d = Math.hypot(hd, dy), maxL = a.y - groundH(a.x, a.z) - 2.2;       // o punto máis baixo do arco non toca o chan
  const L = Math.max(4, Math.min(d, maxL));
  // a corda empeza coa distancia real e vaise recollendo ata a lonxitude boa: así a Xacia non dá un chimpo ao enganchar
  const th = Math.atan2(hd, Math.max(0.3, dy)), L0 = Math.max(1.5, Math.hypot(hd, Math.max(0.3, dy)));
  const tx = Math.cos(th), ty = Math.sin(th);
  let om = ((XA.vx * ux + XA.vz * uz) * tx + XA.vy * ty) / L0;
  if (fromGround) om = Math.max(om, 1.6 / Math.sqrt(L));                 // dende o chan: arrinque cara adiante
  om = Math.max(om, 0.4);
  const vA = { x: vx, y: p.y + 1.7 + L0 * Math.cos(th), z: vz };
  XA.anchor = a; XA.vanchor = vA; XA.lado = lat < 0 ? 1 : -1; XA.ropeT = XA.t; XA.colaGasta = false; XA.glide = false;
  XA.sw = { th, om, L: L0, Lq: Math.min(L, L0), ay: a.y, ux, uz };
  XA.st = 'swing';
  if (G.sfx && G.sfx.whoosh) G.sfx.whoosh();
  return true;
}
function xaRelease() {
  // conservar o avance: aínda que se solte arriba de todo (subindo en vertical), segue cara adiante
  if (XA.sw) { const f = XA.sw, v = Math.hypot(XA.vx, XA.vy, XA.vz), hs = XA.vx * f.ux + XA.vz * f.uz, want = 0.75 * v + 3; if (hs < want) { XA.vx += f.ux * (want - hs); XA.vz += f.uz * (want - hs); } }
  XA.st = 'air'; XA.anchor = null; XA.vanchor = null;
  if (XA.vy > 0) XA.vy = XA.vy * 1.35 + 4;          // fase ascendente: a inercia lánzaa máis arriba
  else XA.vy += 1.5;
  XA.vx *= 1.1; XA.vz *= 1.1;
  const s3 = Math.hypot(XA.vx, XA.vy, XA.vz); if (s3 > XA_MAX) { const k = XA_MAX / s3; XA.vx *= k; XA.vy *= k; XA.vz *= k; }
}
/* ---------- corda de auga ----------
   Sae da man como un chorro que serpentea ata o agarre e vai tensando; tensa, segue un pouco viva. */
const XR_N = 22, XR_S = 5, XR_LANZA = 0.13, XR_TENSA = 0.45;   // tramos, lados, segundos en chegar e en tensar
function xaRope() {
  if (XA.rope) return XA.rope;
  const g = new THREE.BufferGeometry(), ix = [];
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((XR_N + 1) * XR_S * 3), 3).setUsage(THREE.DynamicDrawUsage));
  for (let i = 0; i < XR_N; i++) for (let k = 0; k < XR_S; k++) { const a = i * XR_S + k, b = i * XR_S + (k + 1) % XR_S; ix.push(a, a + XR_S, b, b, a + XR_S, b + XR_S); }
  g.setIndex(ix);
  const m = new THREE.MeshBasicMaterial({ color: 0x7fe3ff, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide });
  XA.rope = new THREE.Mesh(g, m); XA.rope.visible = false; XA.rope.frustumCulled = false; G.scene.add(XA.rope); return XA.rope;
}
const _xa1 = new THREE.Vector3(), _xa2 = new THREE.Vector3(), _xaD = new THREE.Vector3(), _xaU = new THREE.Vector3(), _xaV = new THREE.Vector3();
function xaDrawRope(p) {
  const r = xaRope();
  if (XA.st !== 'swing' || !XA.anchor) { r.visible = false; return; }
  const hx = p.x + Math.cos(p.yaw) * 0.25, hz = p.z - Math.sin(p.yaw) * 0.25;
  if (typeof xamActive === 'function' && xamActive()) _xa1.copy(XAM.hand); else _xa1.set(hx, p.y + 1.75, hz); _xa2.set(XA.anchor.x, XA.anchor.y, XA.anchor.z);
  const t = XA.t - (XA.ropeT || 0), chega = Math.min(1, (t + 0.03) / XR_LANZA), solta = 1 - sstep(0, XR_TENSA, t);
  _xaD.subVectors(_xa2, _xa1); const L = _xaD.length() || 1; _xaD.divideScalar(L);
  _xaU.set(-_xaD.z, 0, _xaD.x); if (_xaU.lengthSq() < 1e-4) _xaU.set(1, 0, 0); _xaU.normalize(); _xaV.crossVectors(_xaU, _xaD);
  const amp = Math.min(1.5, L * 0.09) * solta + 0.05, arco = Math.min(2.2, L * 0.13) * solta, pos = r.geometry.attributes.position, P = pos.array;
  for (let i = 0, o = 0; i <= XR_N; i++) {
    const f = i / XR_N, s = f * chega * L, env = Math.sin(Math.PI * f), w = f * 11 - XA.t * 16;
    const u = Math.sin(w) * amp * env, v = Math.cos(w * 0.8) * amp * 0.6 * env + arco * env, gr = (0.075 - 0.035 * f) * (1 + Math.sin(f * 26 - XA.t * 30) * 0.3);
    for (let k = 0; k < XR_S; k++) {
      const a = k / XR_S * Math.PI * 2, cu = u + Math.cos(a) * gr, cv = v + Math.sin(a) * gr;
      P[o++] = _xa1.x + _xaD.x * s + _xaU.x * cu + _xaV.x * cv; P[o++] = _xa1.y + _xaD.y * s + _xaU.y * cu + _xaV.y * cv; P[o++] = _xa1.z + _xaD.z * s + _xaU.z * cu + _xaV.z * cv;
    }
  }
  pos.needsUpdate = true; r.visible = true;
  r.material.opacity = 0.75 + Math.sin(XA.t * 18) * 0.12;
  if (Math.random() < 0.35) { const k = Math.random() * chega; world.smoke.emit(_xa1.x + (_xa2.x - _xa1.x) * k, _xa1.y + (_xa2.y - _xa1.y) * k, _xa1.z + (_xa2.z - _xa1.z) * k, 0, -1.5, 0, 0.18, 0.5, 0x9be8ff, 0.5); }
}

/* ---------- movemento (substitúe a updatePlayerFoot no modo Xacia) ----------
   Estados: ground (chan, tellado ou superficie do río) · air · swing · wall · dive (baixo a auga) */
const XV = { x: 0, z: 0, mag: 0 };        // cara a onde pide ir o xogador
const xaChega = (v, q, paso) => v < q ? Math.min(q, v + paso) : Math.max(q, v - paso);
function xaciaFoot(dt) {
  const p = G.player.ped; XA.t += dt;
  XA.press = IN.jump && !XA.prevJump; XA.prevJump = IN.jump;
  XA.colaPress = IN.tail && !XA.prevTail; XA.prevTail = IN.tail;
  if (XA.press) XA.jbuf = 0.14;            // un salto pedido un intre antes de tocar o chan tamén vale
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx, wx = fx * IN.my + rx * IN.mx, wz = fz * IN.my + rz * IN.mx, wl = Math.hypot(wx, wz);
  XV.mag = Math.min(1, Math.hypot(IN.mx, IN.my)); if (XV.mag < 0.06) XV.mag = 0; if (wl > 1e-4) { XV.x = wx / wl; XV.z = wz / wl; }
  const O = XA.off || (XA.off = { x: 0, y: 0, z: 0 }), n = Math.max(1, Math.ceil(dt / XA_PASO - 0.01)), h = dt / n;
  for (let i = 0; i < n; i++) {
    const x0 = p.x, y0 = p.y, z0 = p.z; xaPaso(p, h, rx, rz); XA.press = XA.colaPress = false;
    // o que se move de máis nun paso (subir a un tellado, virar unha esquina) reparte en varios fotogramas o que se VE
    const dx = p.x - x0, dy = p.y - y0, dz = p.z - z0, d = Math.hypot(dx, dy, dz), lim = Math.max(8, Math.hypot(XA.vx, XA.vy, XA.vz)) * h * 1.6;
    if (d > lim && d < 6) { const k = 1 - lim / d; O.x -= dx * k; O.y -= dy * k; O.z -= dz * k; }
    const q = Math.exp(-h * 11); O.x *= q; O.y *= q; O.z *= q;
  }
  xaPost(p, dt); updateAxuda(p, dt);
}
/* impulso da cola: en chan é unha arrancada; no aire, un só segundo impulso (cara a onde se pide ou, sen dirección, cara arriba) */
function xaCola(p) {
  if (XA.colaCd > 0) return;
  const st = XA.st, fx = XV.mag ? XV.x : Math.sin(p.yaw), fz = XV.mag ? XV.z : Math.cos(p.yaw), hs = Math.hypot(XA.vx, XA.vz);
  if (st === 'air') {
    if (XA.colaGasta >= (segPremio('lax') ? 2 : 1)) return; XA.colaGasta = (+XA.colaGasta || 0) + 1; XA.glide = false;   // coas catro laxes lidas, dous impulsos
    if (XV.mag) { const v = clamp(hs + 5, 15, 24); XA.vx = fx * v; XA.vz = fz * v; XA.vy = Math.max(XA.vy, 3.4); p.yaw += angDiff(p.yaw, Math.atan2(fx, fz)) * 0.7; }
    else XA.vy = Math.max(XA.vy, 0) * 0.35 + 9.8;
  } else if (st === 'swing') { XA.sw.om += (XA.sw.om < 0 ? -1 : 1) * 5 / XA.sw.L; }
  else if (st === 'wall') { XA.vy = 13; XA.trepa = 0.3; }
  else { const v = Math.max(hs, 17); XA.vx = fx * v; XA.vz = fz * v; }
  XA.colaCd = 0.8; XA.colaT = 0.45;
  if (G.sfx.tail) G.sfx.tail();
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; world.smoke.emit(p.x + Math.cos(a) * 0.4, p.y + 0.5, p.z + Math.sin(a) * 0.4, Math.cos(a) * 3 - XA.vx * 0.12, 0.6 + Math.random(), Math.sin(a) * 3 - XA.vz * 0.12, 0.28, 0.5, 0xaeeeff, 0.75); }
}
function xaSalta(p, auga) {
  XA.vy = XA_JUMP + (auga ? 2.2 : 0); XA.st = 'air'; XA.glide = false; XA.jbuf = XA.coiote = 0; XA.airT = 0; XA.jhold = 0.26;
  if (auga) { xaSplash(p, 14); G.sfx.splash(p); } else if (G.sfx.jump) G.sfx.jump();
}
function xaMergulla(p) {
  if (rioFondo(p.x, p.z) > XA_AUGA - 1.3) return false;       // aquí non cubre
  XA.st = 'dive'; XA.vy = -4.5; XA.mergT = 0; xaSplash(p, 16); G.sfx.splash(p); return true;
}
function xaPaso(p, h, rx, rz) {
  const st0 = XA.st, mag = XV.mag;
  for (const k of ['colaCd', 'colaT', 'jbuf', 'coiote', 'wallCd', 'sube', 'golpe', 'trepa', 'jhold', 'landT']) XA[k] = Math.max(0, (XA[k] || 0) - h);
  if (XA.st === 'dive') return xaBaixoAuga(p, h);
  const auga = xaAuga(p.x, p.z, p.y);
  if (XA.colaPress && !(auga && XA.st === 'ground')) xaCola(p);
  if (XA.st === 'ground') {
    if (auga && XA.colaPress && xaMergulla(p)) return;
    // velocidade cara á pedida, con arrancada e freada: responde axiña pero non é instantánea
    const run = IN.run || isTouch, top = (auga ? 8.5 : run ? XA_RUN : 4.2) * mag * (XA.golpe > 0 ? 0.35 : 1);
    const cur = Math.hypot(XA.vx, XA.vz), ex = XV.x * top - XA.vx, ez = XV.z * top - XA.vz, e = Math.hypot(ex, ez);
    const contra = mag && cur > 1 && XA.vx * XV.x + XA.vz * XV.z < 0;
    let a = !mag ? 28 : contra ? 46 : 32; if (cur > top + 1.5 && mag) a = 20; if (auga) a *= 0.42;
    if (e > 1e-4) { const k = Math.min(1, a * h / e); XA.vx += ex * k; XA.vz += ez * k; }
    if (mag) p.yaw += angDiff(p.yaw, Math.atan2(XV.x, XV.z)) * (1 - Math.exp(-h * (auga ? 8 : 13)));
    XA.vy = 0; XA.coiote = 0.12; XA.airT = 0; XA.colaGasta = false;
    if (XA.jbuf > 0) xaSalta(p, auga);
  } else if (XA.st === 'wall') {
    // trepar: adiante/atrás sobe e baixa, os lados móvense pola fachada; premer salta fóra da parede
    const W = XA.wall, tx = -W.nz, tz = W.nx, rgt = (rx * tx + rz * tz) >= 0 ? 1 : -1, fast = IN.run || isTouch;
    if (!(XA.trepa > 0)) XA.vy = xaChega(XA.vy, IN.my * (fast ? 7 : 4.5), h * 45);
    XA.vlat = xaChega(XA.vlat || 0, IN.mx * (fast ? 4.5 : 3) * rgt, h * 30); XA.vx = tx * XA.vlat; XA.vz = tz * XA.vlat;
    p.yaw += angDiff(p.yaw, Math.atan2(-W.nx, -W.nz)) * (1 - Math.exp(-h * 14));
    if (XA.press) { XA.st = 'air'; XA.wallB = W.b; XA.wall = null; XA.vx = W.nx * 7 + tx * XA.vlat; XA.vz = W.nz * 7 + tz * XA.vlat; XA.vy = 9.5; XA.wallCd = 0.35; XA.jbuf = 0; XA.airT = 0; if (G.sfx.jump) G.sfx.jump(); }
  } else {
    XA.airT = (XA.airT || 0) + h;
    // no aire: cada pulsación engancha a corda; se non hai onde, planea mentres se manteña premido
    if (XA.st === 'air' && XA.press) { if (XA.coiote > 0) xaSalta(p, false); else { XA.glide = !xaAttach(p, false); XA.glideBusca = XA.glide; XA.glideT = 0; } }
    // quen segue premendo dende o salto (ou dende a corda) planea ao empezar a caer
    if (XA.st === 'air' && IN.jump && !XA.glide && XA.vy < -2 && XA.airT > 0.3) { XA.glide = true; XA.glideBusca = false; }
    if (XA.glide && (!IN.jump || XA.st !== 'air')) XA.glide = false;
    if (XA.glide) {
      // planear: brazos abertos, caída lenta; adiante gaña avance, atrás frea
      XA.vy = XA.vy > 0 ? XA.vy - XA_G * h : lerp(XA.vy, -2.2, 1 - Math.exp(-h * 3.5));
      let hs = Math.hypot(XA.vx, XA.vz), hx = hs > 0.5 ? XA.vx / hs : Math.sin(p.yaw), hz = hs > 0.5 ? XA.vz / hs : Math.cos(p.yaw), quer = 11;
      if (mag) {
        const cur = Math.atan2(hx, hz), dif = angDiff(cur, Math.atan2(XV.x, XV.z)), freo = Math.cos(dif) < -0.5;
        if (freo) quer = 5; else { const na = cur + clamp(dif, -1, 1) * 2.1 * h; hx = Math.sin(na); hz = Math.cos(na); quer = 11 + 2.5 * mag * Math.max(0, Math.cos(dif)); }
      }
      hs = lerp(hs, quer, 1 - Math.exp(-h * (hs > quer ? (quer < 10 ? 1.6 : 0.25) : 0.9))); XA.vx = hx * hs; XA.vz = hz * hs;
      if (XA.glideBusca) { XA.glideT = (XA.glideT || 0) + h; if (XA.glideT > 0.25) { XA.glideT = 0; xaAttach(p, false); } }
    } else if (XA.st === 'air') {
      XA.vy -= XA_G * (IN.jump && XA.jhold > 0 && XA.vy > 0 ? 0.45 : XA.vy < 0 ? 1.12 : 1) * h;     // manter premido: salto máis alto
      if (mag) {
        // control no aire: gaña velocidade só ata a de carreira; se xa vai máis rápido, vira sen perdela
        const hs = Math.hypot(XA.vx, XA.vz), nx = XA.vx + XV.x * 17 * mag * h, nz = XA.vz + XV.z * 17 * mag * h, ns = Math.hypot(nx, nz), lim = Math.max(hs, XA_RUN), k = ns > lim ? lim / ns : 1;
        XA.vx = nx * k; XA.vz = nz * k;
      }
    }
  }
  if (XA.st === 'swing' && !IN.jump) xaRelease();          // soltar a tecla: soltar a corda
  // integrar
  let nx, ny, nz;
  if (XA.st === 'swing' && XA.anchor) {
    // manter premido: o balanceo bombea enerxía ata chegar á altura do agarre (θ = 90°)
    const W = XA.sw, A = XA.vanchor;
    W.L = xaChega(W.L, W.Lq, 9 * h); A.y = xaChega(A.y, W.ay, 9 * h);                       // a corda recolle
    W.om += -(XA_G / W.L) * Math.sin(W.th) * h;
    // bombeo: a velocidade angular vai cara á xusta para chegar ata θ≈90° (altura do agarre)
    const req = Math.sqrt(Math.max(0, 2 * XA_G / W.L * (Math.cos(W.th) - Math.cos(1.52))));
    if (W.om > -0.2 && W.th < 1.5) W.om += (Math.max(req, 0.8) - W.om) * Math.min(1, h * 3.5);
    // a dirección pódese ir curvando co stick
    if (mag) { const cur = Math.atan2(W.ux, W.uz), na = cur + clamp(angDiff(cur, Math.atan2(XV.x, XV.z)), -1, 1) * 1.1 * h; W.ux = Math.sin(na); W.uz = Math.cos(na); const R = XA.anchor, ax = -W.uz, az = W.ux, lat = (R.x - p.x) * ax + (R.z - p.z) * az, k = Math.min(1, h * 3); A.x = lerp(A.x, R.x - ax * lat, k); A.z = lerp(A.z, R.z - az * lat, k); }
    W.th += W.om * h;
    const sn = Math.sin(W.th), cs = Math.cos(W.th), v = W.L * W.om;
    nx = A.x + W.ux * W.L * sn; ny = A.y - W.L * cs - 1.7; nz = A.z + W.uz * W.L * sn;
    XA.vx = W.ux * cs * v; XA.vz = W.uz * cs * v; XA.vy = sn * v;
    // nunca se move máis do que pide a súa velocidade: o que sobra corríxese no punto de xiro
    const mv = Math.hypot(nx - p.x, ny - p.y, nz - p.z), lim = Math.max(6, Math.abs(v)) * 1.3 * h;
    if (mv > lim) { const k = 1 - lim / mv, qx = (nx - p.x) * k, qy = (ny - p.y) * k, qz = (nz - p.z) * k; nx -= qx; ny -= qy; nz -= qz; A.x -= qx; A.y -= qy; A.z -= qz; }
    // chegou á altura do agarre: soltase soa e sae lanzada cara arriba
    if (W.th >= 1.5 || W.th <= -1.55) xaRelease();
  } else {
    const s3 = Math.hypot(XA.vx, XA.vy, XA.vz); if (s3 > XA_MAX) { const k = XA_MAX / s3; XA.vx *= k; XA.vy *= k; XA.vz *= k; }
    nx = p.x + XA.vx * h; ny = p.y + XA.vy * h; nz = p.z + XA.vz * h;
  }
  if (XA.st === 'wall') return xaParede(p, nx, ny, nz);
  // nadando: as pías e os estribos das pontes paran; por debaixo dun ollo hai teito
  if (auga && p.y < 0) {
    if (!xaAuga(nx, nz, Math.min(ny, p.y)) && bridgeAt(nx, nz)) {
      if (xaAuga(nx, p.z, p.y)) { nz = p.z; XA.vz = 0; } else if (xaAuga(p.x, nz, p.y)) { nx = p.x; XA.vx = 0; } else { nx = p.x; nz = p.z; XA.vx = XA.vz = 0; }
    }
    const b = bridgeAt(nx, nz); if (b) { const teito = Math.max(XA_AUGA, bridgeDeck(b, nx, nz) - 2.4); if (ny > teito) { ny = teito; XA.vy = Math.min(XA.vy, 0); } }
  }
  // fachadas: no canto de atravesalas, agárrase e trepa (vale a calquera velocidade)
  const salvo = XA.wallCd > 0 ? XA.wallB : null, mdx = nx - p.x, mdz = nz - p.z, ml = Math.hypot(mdx, mdz);
  if (ml > 1e-5) {
    const la = XA_WALLD + 0.05;   // mirar un pouco por diante (o colisor para antes de tocar a beira)
    const w = xaWallHit(p.x, p.z, nx + mdx / ml * la, nz + mdz / ml * la, Math.max(p.y, ny) + 0.3, salvo);
    if (w) {
      nx = w.hx + w.nx * XA_WALLD; nz = w.hz + w.nz * XA_WALLD; if (XA.st === 'ground') ny = p.y;
      if (!xaDentro(nx, nz, ny + 0.3, w.b)) { p.x = nx; p.z = nz; }
      p.y = ny; xaEnterWall(p, w); return;
    }
    // dentro dun monumento: unha parte máis alta (torre, nave) tamén é unha parede que se trepa
    if (!(XA.wallCd > 0)) for (const b of xaNear(nx, nz, 1)) {
      if (!b.hm) continue;
      const ax = nx + mdx / ml * 0.5, az = nz + mdz / ml * 0.5, y = Math.max(p.y, ny), t = xaHM(b, ax, az);
      if (!(t > y + 0.9) || xaHM(b, p.x, p.z) > y + 0.9 || !inPoly(p.x, p.z, b.poly)) continue;
      xaEnterWall(p, { b, nx: -mdx / ml, nz: -mdz / ml, hx: ax, hz: az }); return;
    }
  }
  // outros obstáculos: empurrar fóra
  const q = p._q || (p._q = { x: 0, z: 0 }), o = p._o || (p._o = {}); q.x = nx; q.z = nz;
  // por riba do chan (tellados, saltos): os muros finos das beiras dos edificios non frean; as fachadas máis altas xa se trepan
  const elev = ny > groundH(nx, nz) + 1.5 ? 2.2 : 0;
  G.colBaixo = auga && ny < -0.5;                          // baixo unha ponte non molestan as súas varandas
  const bate = collideCircle(q, 0.32, ny + 0.4 + elev, o); G.colBaixo = false;
  if (bate) {
    // o colisor dunha casa irregular é unha caixa que pode saír ata 2 m da fachada: se vai cara a ela, agárrase igual
    if (o.edif && !(XA.wallCd > 0) && ml > 1e-5 && mdx * o.x + mdz * o.z < -0.4 * ml) {
      const w = xaWallHit(p.x, p.z, p.x + mdx / ml * 2.6, p.z + mdz / ml * 2.6, Math.max(p.y, ny) + 0.3);
      if (w) { const gx = w.hx + w.nx * XA_WALLD, gz = w.hz + w.nz * XA_WALLD; if (!xaDentro(gx, gz, p.y + 0.3, w.b)) { p.x = gx; p.z = gz; } p.y = XA.st === 'ground' ? p.y : ny; xaEnterWall(p, w); return; }
    }
    nx = q.x; nz = q.z;
    if (o.x || o.z) { const l = Math.hypot(o.x, o.z) || 1, ux = o.x / l, uz = o.z / l, vn = XA.vx * ux + XA.vz * uz; if (vn < 0) { XA.vx -= vn * ux; XA.vz -= vn * uz; } }
    if (XA.st === 'swing' && XA.sw) { XA.sw.om *= Math.exp(-h * 30); XA.vanchor.x += q.x - (p.x + mdx); XA.vanchor.z += q.z - (p.z + mdz); }   // bater: perde velocidade
  }
  // nunca dentro dunha casa
  const dentro = xaDentro(nx, nz, ny + 0.3);
  if (dentro) {
    if (!xaDentro(p.x, p.z, p.y + 0.3)) { nx = p.x; nz = p.z; XA.vx = XA.vz = 0; if (XA.st === 'swing') xaRelease(); }
    else { p.x = nx; p.z = nz; p.y = ny; xaSaca(p, dentro); nx = p.x; nz = p.z; ny = p.y; }
  }
  p.x = nx; p.z = nz; p.y = ny;
  // aterrar
  const floor = xaFloor(p.x, p.z, p.y + 0.6);
  if (XA.st === 'swing' && p.y < floor) { p.y = floor; }   // rozar o chan sen soltar a corda
  else if (XA.st !== 'ground' && p.y <= floor && XA.vy <= 0) {
    p.y = floor; const hit = -XA.vy, molla = xaAuga(p.x, p.z, p.y); XA.vy = 0; XA.st = 'ground'; XA.anchor = null; XA.glide = false; XA.land = hit;
    // aterrar correndo conserva a carreira; unha caída forte frea
    const k = molla ? 0.8 : mag && hit < 17 ? 0.94 : hit < 17 ? 0.7 : 0.35; XA.vx *= k; XA.vz *= k;
    XA.landT = molla ? 0 : clamp(hit / 40, 0.12, 0.4); if (hit > 17 && !molla) XA.golpe = 0.28;
    if (hit > 9 && !molla) G.shake = Math.min(0.7, hit / 40);
    if (molla) { xaSplash(p, 20); G.sfx.splash(p); if (hit > 13) xaMergulla(p); } else if (G.sfx.land) G.sfx.land(clamp(hit / 16, 0.15, 1));
  } else if (XA.st === 'ground') {
    if (p.y > floor + 0.5) { XA.st = 'air'; XA.vy = 0; XA.airT = 0; }       // saír por un bordo do tellado
    else p.y = lerp(p.y, floor, Math.min(1, h * 20));
  }
}
/* pegada á fachada; ao chegar arriba, sobe ao tellado; se a parede se acaba de lado, cae */
function xaParede(p, nx, ny, nz) {
  const W = XA.wall, d = (nx - W.px) * W.nx + (nz - W.pz) * W.nz; nx += (XA_WALLD - d) * W.nx; nz += (XA_WALLD - d) * W.nz;
  if (xaDentro(nx, nz, ny + 0.3, W.b)) { nx = p.x; nz = p.z; XA.vlat = 0; }          // outra casa pegada: por aí non se pasa
  { const b = xaDentro(p.x, p.z, ny + 0.3); if (b) { xaSaca(p, b); XA.st = 'air'; XA.wallB = W.b; XA.wall = null; XA.vy = Math.max(XA.vy, 0); XA.airT = 0; return; } }   // recuncho entre dúas casas: sácase fóra e sóltase
  const bx = nx - W.nx * (XA_WALLD + 0.4), bz = nz - W.nz * (XA_WALLD + 0.4);
  if (ny + 0.2 >= xaTop(W.b, nx - W.nx * XA_WALLD, nz - W.nz * XA_WALLD, W.nx, W.nz)) { xaVault(p, W.b, bx - W.nx * 0.5, bz - W.nz * 0.5); return; }
  if (!inPoly(bx, bz, W.b.poly)) {
    // esquina: se hai outra fachada ao lado, xira con ela; se non, sóltase
    const w2 = xaWallHit(nx, nz, bx - W.nx * 0.2, bz - W.nz * 0.2, ny) || xaWallHit(nx, nz, nx + XA.vx * 0.3 - W.nx, nz + XA.vz * 0.3 - W.nz, ny);
    if (w2) XA.wall = { b: w2.b, nx: w2.nx, nz: w2.nz, px: w2.hx, pz: w2.hz };
    else { XA.st = 'air'; XA.wallB = W.b; XA.wall = null; XA.vy = Math.max(XA.vy, 0); XA.airT = 0; }
  }
  const chan = xaFloor(nx, nz, ny + 0.3);
  if (XA.st === 'wall' && ny <= chan && XA.vy <= 0) { XA.st = 'ground'; XA.wall = null; }
  p.x = nx; p.z = nz; p.y = Math.max(ny, chan);
}
/* baixo a auga: a cola (mantida) baixa, o salto sobe, a palanca move; saír á présa é saltar fóra */
function xaBaixoAuga(p, h) {
  XA.mergT = (XA.mergT || 0) + h; XA.colaGasta = false;
  if (XA.colaPress && !(XA.colaCd > 0) && XV.mag) { XA.vx = XV.x * 15; XA.vz = XV.z * 15; XA.colaCd = 0.8; XA.colaT = 0.45; if (G.sfx.tail) G.sfx.tail(); }
  const tv = 8.5 * XV.mag, cur = Math.hypot(XA.vx, XA.vz), a = (cur > tv + 1 ? 9 : 15) * h, ex = XV.x * tv - XA.vx, ez = XV.z * tv - XA.vz, e = Math.hypot(ex, ez);
  if (e > 1e-4) { const k = Math.min(1, a / e); XA.vx += ex * k; XA.vz += ez * k; }
  XA.vy = xaChega(XA.vy, IN.tail ? -4.5 : IN.jump ? 7 : XV.mag ? 0 : 0.7, h * (IN.jump ? 20 : 13));
  if (XV.mag) p.yaw += angDiff(p.yaw, Math.atan2(XV.x, XV.z)) * (1 - Math.exp(-h * 8));
  let nx = p.x + XA.vx * h, nz = p.z + XA.vz * h, ny = p.y + XA.vy * h;
  if (!xaAuga(nx, nz, p.y)) { if (xaAuga(nx, p.z, p.y)) { nz = p.z; XA.vz = 0; } else if (xaAuga(p.x, nz, p.y)) { nx = p.x; XA.vx = 0; } else { nx = p.x; nz = p.z; XA.vx = XA.vz = 0; } }
  const fondo = Math.min(XA_AUGA, rioFondo(nx, nz) + 0.75); if (ny < fondo) { ny = fondo; XA.vy = Math.max(0, XA.vy); }
  p.x = nx; p.z = nz; p.y = ny;
  if (ny >= XA_AUGA) {
    p.y = XA_AUGA; xaSplash(p, 14); G.sfx.splash(p);
    if (IN.jump && XA.vy > 4 && !bridgeAt(p.x, p.z)) { XA.st = 'air'; XA.vy = 12; XA.vx *= 1.15; XA.vz *= 1.15; XA.airT = 0; XA.jhold = 0; } else { XA.st = 'ground'; XA.vy = 0; }
  }
}
function xaPost(p, dt) {
  // pose e orientación
  const hs = XA.st === 'wall' ? Math.abs(XA.vy) : Math.hypot(XA.vx, XA.vz), auga = xaAuga(p.x, p.z, p.y); XA.agua = auga && XA.st === 'ground';
  if ((XA.st === 'air' || XA.st === 'swing') && hs > 1) p.yaw += angDiff(p.yaw, Math.atan2(XA.vx, XA.vz)) * (1 - Math.exp(-dt * 8));
  p.speed = hs;
  p.walk = lerp(p.walk, XA.st === 'ground' && hs > 0.2 ? 1 : XA.st === 'air' ? 0.4 : 0, dt * 8);
  p.run = lerp(p.run, hs > 3 ? 1 : 0, dt * 6); p.phase += dt * (XA.st === 'ground' ? hs * 2.4 : 6);
  p.armUp = lerp(p.armUp || 0, XA.st === 'swing' ? 1 : 0, Math.min(1, dt * 14));
  xaDrawRope(p);
  // pasos, ronsel e burbullas
  if (XA.st === 'ground' && !auga && hs > 1) { XA.paso = (XA.paso || 0) + hs * dt; const L = hs > 5 ? 2.1 : 1.1; if (XA.paso > L) { XA.paso -= L; if (G.sfx.step) G.sfx.step(p.y > groundH(p.x, p.z) + 1.5 ? 'tella' : groundH(p.x, p.z) > terrainH(p.x, p.z) || inRoad(p.x, p.z) ? 'pedra' : 'herba', clamp(hs / 9, 0.35, 1)); } }
  if (auga && XA.st === 'ground' && hs > 2 && Math.random() < dt * 24) world.smoke.emit(p.x, -0.9, p.z, 0, 1, 0, 0.5, 0.6, 0xbfefff, 0.5);
  if (XA.st === 'dive' && Math.random() < dt * (4 + hs)) world.smoke.emit(p.x + (Math.random() - 0.5) * 0.5, p.y + 0.3, p.z + (Math.random() - 0.5) * 0.5, 0, 1.4, 0, 0.07 + Math.random() * 0.08, 0.9, 0xe6fbff, 0.8);
}
function xaSplash(p, n) { for (let i = 0; i < n; i++) world.smoke.emit(p.x + (Math.random() - 0.5), -0.8, p.z + (Math.random() - 0.5), (Math.random() - 0.5) * 4, 3 + Math.random() * 3, (Math.random() - 0.5) * 4, 0.35, 0.9, 0xcff4ff, 0.7); }

/* ==========================================================
   HISTORIA E MISIÓNS
   ========================================================== */
const XA_START = { x: -134, z: 148 };      // poza do Cabe, augas arriba da Ponte Vella
function xaRingY(x, z, tag) {
  if (tag === 'torre' && G.torre) return G.torre.top + 3;
  let top = groundH(x, z) + 6;
  for (const b of xaNear(x, z, 14)) { const c = polyCentroid(b.poly); if (Math.hypot(c[0] - x, c[1] - z) < 18) top = Math.max(top, b._top + 3); }
  return top;
}
function xaRingMesh() {
  if (XA.ringMesh) return XA.ringMesh;
  const m = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.32, 10, 36), new THREE.MeshBasicMaterial({ color: 0x5fe0ff, transparent: true, opacity: 0.85 }));
  m.frustumCulled = false; G.scene.add(m); XA.ringMesh = m; return m;
}
// panel de obxectivo (arriba á esquerda): capítulo e paso actual
function xaHud(txt) {
  $('mission').hidden = !txt; if (!txt) return;
  const nome = trad(XA.mission.def.name); if ($('mName').textContent !== nome) $('mName').textContent = nome;
  if ($('mText').textContent !== txt) $('mText').textContent = txt;
}
function xaSay(lines, then) { openDialog(lines.map(([w, t]) => ({ who: w, text: t })), then); }

/* ---------- primeiros pasos: cada consello agarda a que se faga; tocalo quítao todo ---------- */
const AXUDAS = [
  ['Nada con W A S D; o rato xira a cámara', 'Nada coa panca; arrastra o dedo para xirar a cámara', (p, A) => (A.m = (A.m || 0) + (p.speed || 0) / 60) > 6],
  ['Mantén E para mergullarte', 'Mantén COLA para mergullarte', () => XA.st === 'dive'],
  ['Mantén Espazo para subir: se vas con présa, saes da auga dun chimpo', 'Mantén AUGA para subir: se vas con présa, saes da auga dun chimpo', () => XA.st !== 'dive'],
  ['Vai á beira e salta con Espazo', 'Vai á beira e salta con AUGA', p => XA.st === 'air' && !xaAuga(p.x, p.z, XA_AUGA)],
  ['No aire, preme Espazo outra vez e mantén: corda de auga', 'No aire, preme AUGA outra vez e mantén: corda de auga', () => XA.st === 'swing'],
  ['Solta cando vaias cara arriba e sairás lanzada', 'Solta cando vaias cara arriba e sairás lanzada', () => XA.st !== 'swing'],
  ['E no aire: impulso da cola. Sen dirección, vai cara arriba', 'COLA no aire: impulso. Sen dirección, vai cara arriba', () => XA.colaT > 0 && XA.st === 'air'],
  ['Mantén Espazo ao caer e planearás', 'Mantén AUGA ao caer e planearás', () => XA.glide],
];
function updateAxuda(p, dt) {
  const A = XA.axuda, el = $('axuda'); if (!A) { if (!el.hidden) el.hidden = true; return; }
  if (XA.mission && !XA.mission.started) { el.hidden = true; return; }        // mentres se conta a historia, agarda
  const d = AXUDAS[A.i]; A.t += dt; const t = trad(d[isTouch ? 1 : 0]); el.hidden = false; if ($('axudaTxt').textContent !== t) $('axudaTxt').textContent = t;
  if (A.t > 0.6 && d[2](p, A)) { A.i++; A.t = 0; G.sfx.ding(); } else if (A.t > 60) { A.i++; A.t = 0; }
  if (A.i >= AXUDAS.length) pechaAxuda();
}
function pechaAxuda() { XA.axuda = null; $('axuda').hidden = true; save.guia = 1; persist(); }

/* ---------- menú e arranque ---------- */
const xaGardada = () => { const x = save.xacia; return x && x.v === XAH_V && x.step > 0 ? x : null; };
function initXaciaMenu() {
  $('axuda').onclick = pechaAxuda;
  $('btnPlay').onclick = () => startXacia(false);
  // comezar de novo borra o progreso: pide un segundo toque
  $('btnNew').onclick = () => { const b = $('btnNew'); if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = trad('Perderás o progreso. Seguro?'); return; } startXacia(true); };
  updateMenuStats();
}
function updateMenuStats() {
  const x = xaGardada(), n = xaMissions().length;
  $('btnPlay').textContent = trad(!x ? 'Xogar' : x.step >= 99 ? 'Nadar en liberdade' : 'Seguir a historia');
  $('btnNew').hidden = !x || G.started;
  $('menuStats').textContent = !x ? trad('Unha historia en {0} capítulos', n) : x.step >= 99 ? trad('Historia rematada') : trad('Capítulo {0} de {1}', x.step + 1, n);
}
/* o xogador cambiou de idioma no menú (ou na pausa): refacer o que xa estaba escrito */
function idiomaCambiado() {
  updateMenuStats(); $('btnNew').textContent = trad('Comezar de novo'); delete $('btnNew').dataset.ok; appInstallBtn();
  lastZone = null; $('toast').classList.remove('show'); $('big').classList.remove('show'); if ($('navCard')) $('navCard')._k = null; if (!$('travel').hidden) openTravel();
  for (const n of NPCS) nomeNoLetreiro(n);
  const X = XA.mission, D = G.dialog; if (X) X.def = xaMissions()[X.i];     // os obxectivos levan nomes dentro
  if (D && D.i >= 0) { const L = D.lines[D.i]; D.full = trad(L.text); D.shown = D.typing ? 0 : D.full.length; $('dlgName').textContent = trad(L.who); $('dlgText').textContent = D.typing ? '' : D.full; }
}
function startXacia(fresh) {
  if (fresh || !xaGardada()) save.xacia = { step: 0, v: XAH_V };
  startGame();
  const p = G.player.ped, i = save.xacia.step; XA.st = 'ground'; XA.vx = XA.vy = XA.vz = 0;
  p.x = G.startPos.x; p.z = G.startPos.z; p.y = xaFloor(p.x, p.z, 0);
  if (i >= 99) { toast('A Xacia do Cabe · modo libre: percorre a vila ao teu xeito', 4); return; }
  if (i === 0) bigMsg('A XACIA DO CABE', 'A Cuncha do Pacto');
  if (i === 0 && !save.guia) XA.axuda = { i: 0, t: 0 };
  setTimeout(() => xaStartMission(i), i === 0 ? 2600 : 600);
}
