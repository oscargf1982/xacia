'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · «A Xacia do Cabe»
   Unha xacia (ser de auga doce do folclore da Ribeira Sacra) sae
   da poza da Ponte Vella para defender o río Cabe. Móvese pola
   vila cabalgando ondas de auga que ela mesma chama.
   Control dunha soa tecla (Espazo / botón AUGA):
     · premer no aire = fórmase unha onda baixo ela
     · manter = a onda lévaa en arco cara adiante e cara arriba
     · soltar = sae lanzada coa inercia que leve (preto da crista, máis)
     · volver premer = outra onda; encadeadas, cada unha corre máis
   E no aire, coa cola mantida: picado; ao soltala, remontada (xaPicado)
   ========================================================== */
const XA = {
  st: 'ground', vx: 0, vy: 0, vz: 0, prevJump: false,
  grid: null, ringMesh: null, mission: null, t: 0,
};
const XA_G = 15.5;              // gravidade un chisco máis forte ca a real: saltos con máis ritmo
const XA_RUN = 9.5, XA_JUMP = 8.2, XA_MAX = 34;
const XA_AUGA = -1.05;          // altura da superficie do Cabe
const XA_PASO = 1 / 90;         // a física avanza en pasos curtos: responde igual a 30 ca a 120 fotogramas por segundo

/* ---------- grella de edificios para tellados e cornixas ---------- */
// os monumentos (torre da homenaxe, igrexas, mosteiro...) non están no catastro: tómanse dos seus colisores
const XA_MONUM = new Set(['torre', 'torreon', 'porta', 'mosteiro', 'igrexa', 'colexio', 'clarisas', 'estacion', 'museo', 'ferroviario', 'conservatorio', 'edificio', 'hostal', 'hotel', 'concello', 'ruína', 'pabellon', 'tellado']);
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
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.visible || o === G.groundMesh || o.userData.chan) return;   // o chan xa leva o relevo sumado: no monte taparía os tellados
    const geo = o.geometry, te = geo.userData.tellas, pos = te ? new THREE.BufferAttribute(te, 3) : geo.attributes && geo.attributes.position; delete geo.userData.tellas; if (!pos || o.material.isShaderMaterial) return;
    if (!geo.boundingBox) geo.computeBoundingBox(); box.copy(geo.boundingBox).applyMatrix4(o.matrixWorld);
    const C = L.filter(b => !(box.max.x < b.hx0 || box.min.x > b.hx1 || box.max.z < b.hz0 || box.min.z > b.hz1)); if (!C.length) return;
    const idx = te ? null : geo.index, n = idx ? idx.count : pos.count;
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
// co relevo, a casa é ríxida e debúxase á altura dun só punto, pero a Xacia á do sitio que pisa: réstase a diferenza, para que non afunda no tellado nin flote
const xaTeito = (b, x, z) => b._top + (b.rx === undefined ? 0 : relW(b.rx, b.rz) - relW(x, z));
// altura á que remata unha fachada, mirando cara a dentro desde o punto de contacto
function xaTop(b, hx, hz, nx, nz) {
  if (!b.hm) return xaTeito(b, hx, hz);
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
/* chan baixo os pés: rúa ou tellado (se xa estamos por riba del) */
// ¿o movemento (x0,z0)→(x1,z1) á altura y atravesa a fachada dun edificio máis alto ca nós?
function xaWallHit(x0, z0, x1, z1, y, salvo) {
  const mx = Math.min(x0, x1) - 1, Mx = Math.max(x0, x1) + 1, mz = Math.min(z0, z1) - 1, Mz = Math.max(z0, z1) + 1;
  let best = null, bt = 2;
  for (const b of xaNear((x0 + x1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0) / 2 + 2)) {
    const bb = b._bb; if (b === salvo || bb.x1 < mx || bb.x0 > Mx || bb.z1 < mz || bb.z0 > Mz) continue;
    if (!(y < xaTeito(b, x0, z0) - 0.3) || y + 1.8 < (b.y0 || 0) - 2) continue;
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
const XA_ALTO = 1.8;    // o que mide de pé
const XA_WALLD = 0.6;   // distancia á fachada mentres trepa
function xaEnterWall(p, w) {
  if (xaTop(w.b, w.hx, w.hz, w.nx, w.nz) - p.y < 1.4) { xaVault(p, w.b, w.hx - w.nx * 0.9, w.hz - w.nz * 0.9); return; }   // un muro baixo: súbese dun chimpo
  const onda = XA.st === 'onda' ? 1 : 0; XA.onda = null; XA.st = 'wall'; XA.wall = { b: w.b, nx: w.nx, nz: w.nz, px: w.hx, pz: w.hz };
  XA.vx = XA.vz = 0; XA.vy = Math.max(0, Math.min(XA.vy, 4)); if (onda) { XA.vy = 13; XA.trepa = 0.4; XA.cadeaT = 1.6; }   // a onda rompe contra a fachada e lánzaa parede arriba
  XA.colaGasta = false; XA.glide = false;
  if (G.sfx && G.sfx.whoosh) G.sfx.whoosh();
}
function xaVault(p, b, x, z) {
  let top = xaTeito(b, x, z); if (b.hm) { top = xaHM(b, x, z); if (top < -1e8) top = p.y; }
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
// ollos da Ponte Vella polos que se pasa: [centro, luz] ao longo da ponte (js/pontevella.js)
function xaVan(b, x, z) {
  const a = bridgeLocal(b, x, z)[0];
  if (b.type === 'road') return Math.abs(a) > 1.5;            // unha pía no medio
  if (b.type === 'vella') return VELLA_VANS.some(([c, luz]) => Math.abs(a - c) < luz / 2 - 0.45);
  if (b.type === 'parque') return PARQUE_VANS.some(([c, luz]) => Math.abs(a - c) < luz / 2 - 0.35);
  return true;
}
// ¿hai auga en (x,z) para quen está á altura y? Por debaixo das pontes tamén se nada
function xaAuga(x, z, y) {
  if (presaY(x, z) !== null) return false;                    // o lombo da presa písase
  const b = bridgeAt(x, z); if (riverDist(x, z) >= RIVER_HW - 2 && !(b && b.type === 'vella' && terrainH(x, z) < -0.6)) return false;      // baixo a Ponte Vella tamén na beira, que é baixa pero mollada
  return !b || (y < bridgeDeck(b, x, z) - 0.4 && xaVan(b, x, z));
}
/* edificio do catastro que nos ten dentro á altura y (non debería pasar nunca: úsase para saír) */
function xaDentro(x, z, y, salvo) {
  for (const b of xaNear(x, z, 0.5)) {
    const bb = b._bb; if (b === salvo || b.hm || x < bb.x0 || x > bb.x1 || z < bb.z0 || z > bb.z1) continue;
    if (y < xaTeito(b, x, z) - 1 && y + 1.8 > (b.y0 || 0) - 1 && inPoly(x, z, b.poly) && !xaTapado(x, z, b._top)) return b;
  }
  return null;
}
function xaSaca(p, b) {   // ao punto da fachada máis próximo, por fóra; se o tellado está á man, ao tellado
  if (xaTeito(b, p.x, p.z) - p.y < 2.5) { p.y = xaTeito(b, p.x, p.z) + xaRoofH(b, p.x, p.z); return; }
  let bd = 1e9, bx = p.x, bz = p.z; const P = b.poly;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], c = P[(i + 1) % P.length], ex = c[0] - a[0], ez = c[1] - a[1], L2 = ex * ex + ez * ez || 1;
    const t = clamp(((p.x - a[0]) * ex + (p.z - a[1]) * ez) / L2, 0, 1), qx = a[0] + ex * t, qz = a[1] + ez * t, d = Math.hypot(qx - p.x, qz - p.z) || 1e-3;
    const ox = qx + (qx - p.x) / d * XA_WALLD, oz = qz + (qz - p.z) / d * XA_WALLD;
    if (d < bd && !xaDentro(ox, oz, p.y)) { bd = d; bx = ox; bz = oz; }
  }
  if (bd < 1e8) { p.x = bx; p.z = bz; } else p.y = xaTeito(b, p.x, p.z) + xaRoofH(b, p.x, p.z);
}
function xaFloor(x, z, y) {
  let f = xaAuga(x, z, y) ? nivelRio(x, z) : Math.max(groundH(x, z), zamChan(x, z));   // a xacia vai pola superficie da auga
  for (const b of xaNear(x, z, 1)) {
    const bb = b._bb; if (x < bb.x0 || x > bb.x1 || z < bb.z0 || z > bb.z1) continue;
    if (b.hm) { const h = xaHM(b, x, z); if (h > f && y >= h - 0.9) f = h; continue; }
    const t = xaTeito(b, x, z); if (t > f && y >= t - 0.9 && inPoly(x, z, b.poly)) { const h = t + xaRoofH(b, x, z); if (!xaTapado(x, z, h)) f = Math.max(f, h); }
  }
  for (const t of TEITOS) if (teitoEn(t, x, z)) { const h = t.y1 + teitoDy(t, x, z); if (h > f && y >= h - 0.6) f = h; }
  return f;
}
/* baixo unha marquesiña a cabeza dá no teito: altura máxima dos pés en (x,z) para quen vén por debaixo */
function xaBaixoTeito(x, z, y) {
  for (const t of TEITOS) if (teitoEn(t, x, z)) { const d = teitoDy(t, x, z); if (y < t.y1 + d - 1.2) y = Math.min(y, Math.max(groundH(x, z), t.y0 + d - XA_ALTO)); }
  return y;
}
/* ---------- a onda ----------
   No aire, premer chama a auga: unha onda fórmase baixo a Xacia e lévaa en arco, primeiro a rentes e despois
   cara arriba. Ao soltar (ou ao rematar a onda) sae coa inercia que leve; soltar preto da crista dá máis pulo.
   Encadealas sen tocar o chan fai que cada unha corra máis. */
const ONDA_T = 1.3, ONDA_V = 17, ONDA_TEITO = 24;      // segundos, velocidade da primeira, altura máxima sobre o que hai debaixo
const ondaCrista = u => u > 0.55 && u < 0.97;
function xaOnda(p) {
  const hs = Math.hypot(XA.vx, XA.vz); let dx = -Math.sin(camYaw), dz = -Math.cos(camYaw);
  if (XV.mag) { dx = XV.x; dz = XV.z; } else if (hs > 3) { dx = XA.vx / hs; dz = XA.vz / hs; }
  XA.cadea = XA.cadeaT > 0 ? Math.min(6, (XA.cadea || 0) + 1) : 0;
  XA.onda = { t: 0, ux: dx, uz: dz, v: Math.max(ONDA_V + XA.cadea * 1.6, Math.min(hs, 28)) };
  XA.st = 'onda'; XA.salto = true; XA.glide = false; XA.colaGasta = 0; XA.jbuf = 0;
  const y = p.y - 0.6; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; world.smoke.emit(p.x + Math.cos(a) * 0.5, y, p.z + Math.sin(a) * 0.5, Math.cos(a) * 2.5 + dx * 4, 0.5 + Math.random() * 1.5, Math.sin(a) * 2.5 + dz * 4, 0.24, 0.6, 0xd8f7ff, 0.75); }
  if (G.sfx.voz) G.sfx.voz('onda', p, 1);
}
function xaOndaPaso(p, h) {
  const W = XA.onda, u = (W.t += h) / ONDA_T, k = 1 - Math.exp(-h * 7);
  if (XV.mag) { const cur = Math.atan2(W.ux, W.uz), na = cur + clamp(angDiff(cur, Math.atan2(XV.x, XV.z)), -1, 1) * 2.4 * h; W.ux = Math.sin(na); W.uz = Math.cos(na); }
  XA.vx = lerp(XA.vx, W.ux * W.v, k); XA.vz = lerp(XA.vz, W.uz * W.v, k);
  // arco: baixa un chisco, colle pulo e sobe; canto máis preto do teito, menos empurra cara arriba
  const chan = xaFloor(p.x, p.z, p.y + 0.6), alto = p.y - chan; let vy = -4 + 18 * sstep(0.08, 0.8, u); vy = Math.min(vy, Math.max((ONDA_TEITO - alto) * 1.3, 0.3));   // por riba do teito (gáñase a picados) a onda non a sube, pero sostena
  if (alto < 1.4) vy = Math.max(vy, 1.5);
  XA.vy = lerp(XA.vy, vy, k); if (u >= 1) xaOndaFin(p);
}
function xaOndaFin(p) {
  const u = XA.onda ? XA.onda.t / ONDA_T : 0, ben = ondaCrista(u); XA.onda = null; XA.st = 'air'; XA.airT = 0; XA.coiote = 0; if (u > 0.45) XA.cadeaT = 1.6; else XA.cadea = 0;   // os toques curtos non contan para encadear
 
  if (u > 0.3 && XA.vy > 0) XA.vy += ben ? 3.5 : 1.5;
  if (ben) { XA.vx *= 1.12; XA.vz *= 1.12; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; world.smoke.emit(p.x, p.y + 0.6, p.z, Math.cos(a) * 4 + XA.vx * 0.4, Math.sin(a) * 4 + 2, Math.sin(a * 2) * 2 + XA.vz * 0.4, 0.16, 0.7, 0xffffff, 0.85); } if (G.sfx.voz) G.sfx.voz('crista', p, 1 + (XA.cadea || 0) * 0.12); }
}
/* ---------- picado e remontada ----------
   No aire, coa COLA mantida, lánzase cara abaixo e colle velocidade; ao soltala, remonta.
   Soltar mentres brilla (a tempo) lévaa máis arriba de onde empezou, e cada acerto seguido sobe máis que o anterior.
   Fóra de tempo volve case á altura de antes. Se non solta, remonta soa antes de tocar o chan; sobre auga fonda, mergúllase. */
const PIC = { alto: 7, man: 0.22, vy: -31, brilla: 0.45, dura: 0.6, curva: 0.32, gana: 6, mais: 3, teito: 160, metros: 5 };      // metros, segundos e metros por segundo
const picAlto = p => p.y - xaFloor(p.x, p.z, p.y + 0.6);
const picPode = p => XA.st === 'air' && !RET.senOnda && picAlto(p) > PIC.alto;
const picBrilla = () => { const Q = XA.pic; return !!Q && !Q.sobe && Q.t >= PIC.brilla && Q.t < PIC.brilla + PIC.dura - 0.05 * Math.min(5, XA.ritmo || 0); };      // canto mellor vai, menos marxe
function picAnel(p, n, v, cor) { for (let i = 0; i < n; i++) { const a = i / n * 6.283, s = Math.hypot(XA.vx, XA.vz) || 1, c = Math.cos(a) * v; world.smoke.emit(p.x, p.y + 0.6, p.z, XA.vz / s * c + XA.vx * 0.5, Math.sin(a) * v + XA.vy * 0.5, -XA.vx / s * c + XA.vz * 0.5, 0.17, 0.6, cor, 0.9); } }
function xaPicEntra(p) {
  XA.pic = { t: 0, y0: p.y, sobe: 0, alto: Math.max(p.y, Math.min(XA.cume || 0, p.y + 12)) - groundH(p.x, p.z) }; XA.pic.alta = XA.pic.alto >= ZAM.alto; XA.colaMan = -1; XA.glide = false; XA.salto = true; XA.jhold = 0; XA.colaT = 0;
  if (G.sfx.whoosh) G.sfx.whoosh();
}
function xaPicSolta(p, ben) {
  const Q = XA.pic, cae = Math.max(0, Q.y0 - p.y); Q.v0 = XA.vy; XA.ritmo = ben ? (XA.ritmo || 0) + 1 : 0; XA.picT = 3; save.picado = 1;
  Q.meta = ben ? Q.y0 + (PIC.gana + PIC.mais * Math.min(4, XA.ritmo - 1)) * clamp((PIC.teito - (Q.y0 - groundH(p.x, p.z))) / 50, 0, 1) : Q.y0 - (picBrilla() ? 0 : cae * 0.08);      // se a tempo lle chega antes o chan, non perde nada
  Q.sobe = 1e-6; if (ben) { XA.vx *= 1.1; XA.vz *= 1.1; picAnel(p, 24, 6, 0xffe9a8); if (G.sfx.voz) G.sfx.voz('onda', p, 1); } else if (G.sfx.whoosh) G.sfx.whoosh();
}
const picPulo = (Q, p) => clamp(Math.sqrt(2 * XA_G * Math.max(0, Q.meta - p.y)), 6, 36);        // o pulo xusto para chegar á altura gañada
function xaPicado(p, h) {
  const Q = XA.pic; Q.t += h;
  const fonte = Q.sobe ? 0 : zamGuia(p, h);      // dende máis de cen metros, a fonte grande non se esquiva
  let hs = Math.hypot(XA.vx, XA.vz), a = hs > 0.5 ? Math.atan2(XA.vx, XA.vz) : p.yaw; if (XV.mag) a += clamp(angDiff(a, Math.atan2(XV.x, XV.z)), -1, 1) * 2.6 * h;
  if (!Q.sobe) {
    hs = lerp(hs, XV.mag ? 24 : 5, 1 - Math.exp(-h * 2)); XA.vy = lerp(XA.vy, PIC.vy, 1 - Math.exp(-h * 2.4));
    if (!Q.luz && picBrilla()) { Q.luz = true; picAnel(p, 16, 3, 0xffd54a); if (G.sfx.voz) G.sfx.voz('crista', p, 1 + Math.min(5, XA.ritmo || 0) * 0.12); }
    const vai = fonte || zamCae(p), tarde = Q.alta && fonte;      // xa vai cara á fonte dende moi arriba: soltar tarde a cola non a bota a perder
    if (!IN.tail && !tarde) xaPicSolta(p, picBrilla());
    else {      // o chan (ou o tellado de diante) chega: remonta soa
      const dx = Math.sin(a) * hs * 0.3, dz = Math.cos(a) * hs * 0.3, chan = Math.max(xaFloor(p.x, p.z, p.y + 0.6), xaFloor(p.x + dx, p.z + dz, p.y + 0.6));
      if (p.y - chan < 1.5 - XA.vy * 0.11 && vai < 2 && !(xaAuga(p.x, p.z, p.y) && rioFondo(p.x, p.z) < nivelRio(p.x, p.z) - 1.3)) xaPicSolta(p, false);
    }
  } else {
    const u = Math.min(1, (Q.sobe += h) / PIC.curva), V = picPulo(Q, p); XA.vy = lerp(Q.v0, V, u);
    const chan = xaFloor(p.x, p.z, p.y + 0.6); if (p.y < chan + 1) XA.vy = Math.max(XA.vy, 2);
    if (u >= 1) XA.pic = null;
  }
  if (!fonte) { XA.vx = Math.sin(a) * hs; XA.vz = Math.cos(a) * hs; }
}
/* o corpo da onda: unha lámina de auga cos bordos levantados que queda atrás do seu paso e se desfai */
const ON_N = 30, ON_K = 7, ON_VIDA = 0.85;
function xaOndaMalla() {
  if (XA.ondaM) return XA.ondaM;
  const g = new THREE.BufferGeometry(), ix = [], n = ON_N * ON_K, uv = new Float32Array(n * 2), din = k => new THREE.BufferAttribute(new Float32Array(n * k), k).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position', din(3)); g.setAttribute('color', din(4)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  for (let i = 0; i < ON_N; i++) for (let k = 0; k < ON_K; k++) { uv[(i * ON_K + k) * 2] = k / (ON_K - 1); uv[(i * ON_K + k) * 2 + 1] = i / 9; if (i < ON_N - 1 && k < ON_K - 1) { const a = i * ON_K + k; ix.push(a, a + ON_K, a + 1, a + 1, a + ON_K, a + ON_K + 1); } }
  g.setIndex(ix);
  // vetas de auga e escuma nos bordos, debuxadas nunha textura que se repite
  const c = cnv(128, 256), x = c.getContext('2d'), r = mulberry32(77); x.fillStyle = '#8c8c8c'; x.fillRect(0, 0, 128, 256); x.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const X = r() * 128, Y = r() * 256, L = 30 + r() * 90, v = 95 + r() * 160 | 0; x.strokeStyle = `rgba(${v},${v},${v},.55)`; x.lineWidth = 1 + r() * 4; for (const o of [-256, 0, 256]) { x.beginPath(); x.moveTo(X, Y + o); x.bezierCurveTo(X + 8, Y + o + L / 3, X - 8, Y + o + L * 2 / 3, X, Y + o + L); x.stroke(); } }
  for (let i = 0; i < 260; i++) { const b = r() < 0.5 ? r() * 16 : 128 - r() * 16; x.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.6})`; x.beginPath(); x.arc(b, r() * 256, 1 + r() * 4, 0, 7); x.fill(); }
  const t = toTex(c, true); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  XA.ondaM = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, vertexColors: true, color: 0x8fe6ff, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  XA.ondaM.visible = false; XA.ondaM.frustumCulled = false; XA.rastro = []; G.scene.add(XA.ondaM); return XA.ondaM;
}
function xaDrawOnda(p) {
  const m = xaOndaMalla(), R0 = XA.rastro, vai = XA.st === 'onda' || !!XA.pic;
  if (vai) { const s = Math.hypot(XA.vx, XA.vz) || 1, l = R0[0]; if (!l || Math.hypot(p.x - l.x, p.y - l.y, p.z - l.z) > 0.5) { if (l && Math.hypot(p.x - l.x, p.z - l.z) > 6) R0.length = 0; R0.unshift({ x: p.x, y: p.y, z: p.z, lx: XA.vz / s, lz: -XA.vx / s, t: XA.t, w: XA.onda ? 0.75 + sstep(0, 0.4, XA.onda.t) * 0.9 : 0.3, pic: !XA.onda }); } }
  while (R0.length && (XA.t - R0[R0.length - 1].t > ON_VIDA || R0.length > ON_N - 1)) R0.pop();
  if (R0.length < 2) { if (!vai) R0.length = 0; m.visible = false; return; }
  const P = m.geometry.attributes.position, C = m.geometry.attributes.color, a = P.array, c = C.array, n = R0.length;
  // as catro primeiras filas son a proa: sae por diante dela, estreita e ergueita, e vai abrindo
  const s0 = Math.hypot(XA.vx, XA.vz) || 1, ux = XA.vx / s0, uz = XA.vz / s0, proa = vai ? 4 : 0;
  for (let i = 0, o = 0, t = 0; i < ON_N; i++) {
    const cab = i < proa, q = R0[clamp(i - proa, 0, n - 1)], g = cab ? (3 - i) / 3 : 0, id = cab ? 0 : clamp((XA.t - q.t) / ON_VIDA, 0, 1), f = (i - proa >= n - 1 ? 0 : (1 - id) ** 1.2) * (q.pic ? clamp((Math.hypot(q.x - camera.position.x, q.y - camera.position.y, q.z - camera.position.z) - 2.5) / 3, 0, 1) : 1);      // no picado a estela pasa a rentes da cámara: alí esvaece
   
    const lx = cab ? uz : q.lx, lz = cab ? -ux : q.lz, w = q.w * (0.75 + id * (q.pic ? 0.3 : 0.9)) * (cab ? 0.12 + 0.88 * Math.sqrt(1 - g) : 1), av = 0.25 + g * 1.5, x = cab ? p.x + ux * av : q.x, z = cab ? p.z + uz * av : q.z, y = (cab ? p.y + XA.vy * 0.03 * g + g * g * 0.5 : q.y) - 0.45 - id * id * 2.4;
    for (let k = 0; k < ON_K; k++, o += 3, t += 4) {
      const s = k / (ON_K - 1) * 2 - 1, e = Math.abs(s), br = Math.sin(q.t * 23 + s * 5 + XA.t * 9) * 0.09, rizo = e * e * e * 0.95 * (1 - id * 0.6) * (1 - g * 0.8), dentro = e > 0.9 ? 0.86 : 1;   // o bordo ergue e vólvese cara a dentro
      a[o] = x + lx * s * w * dentro; a[o + 1] = y + rizo + br; a[o + 2] = z + lz * s * w * dentro;
      const l = 0.75 + e * 0.55 + g * 0.3; c[t] = l * (0.55 + e * 0.4); c[t + 1] = l * 0.95; c[t + 2] = l; c[t + 3] = f * (0.5 + e * 0.42 + g * 0.2);
    }
  }
  if (RELEVO.cpu) { P.relevo = true; for (let o = 0; o < a.length; o += 3) a[o + 1] += relH(a[o], a[o + 2]); }
  P.needsUpdate = C.needsUpdate = true; m.visible = true; m.material.map.offset.y = (XA.t * 1.6) % 1;
  if (vai) for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, l = R0[0]; world.smoke.emit(p.x + l.lx * s * l.w, p.y + 0.1, p.z + l.lz * s * l.w, l.lx * s * 2.5 - XA.vx * 0.05, 1 + Math.random() * 1.5, l.lz * s * 2.5 - XA.vz * 0.05, 0.13, 0.55, 0xe8fbff, 0.7); }
}

/* ---------- movemento (substitúe a updatePlayerFoot no modo Xacia) ----------
   Estados: ground (chan, tellado ou superficie do río) · air · onda · wall · dive (baixo a auga) */
const XV = { x: 0, z: 0, mag: 0 };        // cara a onde pide ir o xogador
const xaChega = (v, q, paso) => v < q ? Math.min(q, v + paso) : Math.max(q, v - paso);
function xaciaFoot(dt) {
  const p = G.player.ped; XA.t += dt;
  XA.press = IN.jump && !XA.prevJump; XA.prevJump = IN.jump;
  XA.colaPress = IN.tail && !XA.prevTail; XA.prevTail = IN.tail;
  if (XA.press) XA.jbuf = 0.14;            // un salto pedido un intre antes de tocar o chan tamén vale
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx, wx = fx * IN.my + rx * IN.mx, wz = fz * IN.my + rz * IN.mx, wl = Math.hypot(wx, wz);
  XV.mag = Math.min(1, Math.hypot(IN.mx, IN.my)); if (XV.mag < 0.06) XV.mag = 0; if (wl > 1e-4) { XV.x = wx / wl; XV.z = wz / wl; }
  vehPerto(p); vehLeva(p); vehSegue(p);
  const O = XA.off || (XA.off = { x: 0, y: 0, z: 0 }), n = Math.max(1, Math.ceil(dt / XA_PASO - 0.01)), h = dt / n;
  for (let i = 0; i < n; i++) {
    const x0 = p.x, y0 = p.y, z0 = p.z; VEH.v = null; xaPaso(p, h, rx, rz); XA.press = XA.colaPress = false;
    { const v = XA.st === 'ground' ? VEH.v : null; if (XA.monta && XA.monta.v !== v) vehBaixa(); if (v && !XA.monta) vehMonta(v); }
    // o que se move de máis nun paso (subir a un tellado, virar unha esquina) reparte en varios fotogramas o que se VE
    const dx = p.x - x0, dy = p.y - y0, dz = p.z - z0, d = Math.hypot(dx, dy, dz), lim = Math.max(8, Math.hypot(XA.vx, XA.vy, XA.vz)) * h * 1.6;
    if (d > lim && d < 6) { const k = 1 - lim / d; O.x -= dx * k; O.y -= dy * k; O.z -= dz * k; }
    const q = Math.exp(-h * 11); O.x *= q; O.y *= q; O.z *= q;
  }
  vehAnota(p); xaPost(p, dt); updateAxuda(p, dt);
}
/* golpe de cola: sempre empurra cara arriba e, se se pide unha dirección, tamén cara a ela. No aire, un só ata pousarse ou coller unha onda */
function xaCola(p) {
  if (XA.colaCd > 0) return;
  const st = XA.st, fx = XV.mag ? XV.x : Math.sin(p.yaw), fz = XV.mag ? XV.z : Math.cos(p.yaw), hs = Math.hypot(XA.vx, XA.vz);
  if (st === 'air') {
    if (XA.colaGasta >= (segPremio('lax') ? 2 : 1)) return; XA.colaGasta = (+XA.colaGasta || 0) + 1; XA.glide = false;   // coas catro laxes lidas, dous impulsos
    if (XV.mag) { const v = clamp(hs + 3, 15, 24); XA.vx = fx * v; XA.vz = fz * v; XA.vy = Math.max(XA.vy, 0) * 0.35 + 9.5; p.yaw += angDiff(p.yaw, Math.atan2(fx, fz)) * 0.7; }
    else XA.vy = Math.max(XA.vy, 0) * 0.35 + 11.5;
  } else if (st === 'onda') { XA.onda.v = Math.min(30, XA.onda.v + 4); XA.vy += 5; }
  else if (st === 'wall') { XA.vy = 13; XA.trepa = 0.3; }
  else {
    if (XV.mag) { const v = Math.max(hs, 15); XA.vx = fx * v; XA.vz = fz * v; XA.vy = 8.5; } else XA.vy = 12;
    XA.st = 'air'; XA.airT = 0; XA.jhold = 0; XA.coiote = 0; XA.salto = false; XA.colaGasta = 1;
  }
  XA.colaCd = 0.8; XA.colaT = 0.45;
  if (G.sfx.tail) G.sfx.tail();
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; world.smoke.emit(p.x + Math.cos(a) * 0.4, p.y + 0.5, p.z + Math.sin(a) * 0.4, Math.cos(a) * 3 - XA.vx * 0.12, 0.6 + Math.random(), Math.sin(a) * 3 - XA.vz * 0.12, 0.28, 0.5, 0xaeeeff, 0.75); }
}
function xaSalta(p, auga) {
  XA.vy = XA_JUMP + (auga ? 2.2 : 0); XA.st = 'air'; XA.salto = false; XA.glide = false; XA.jbuf = XA.coiote = 0; XA.airT = 0; XA.jhold = 0.26;
  if (auga) { xaSplash(p, 14); G.sfx.splash(p); } else if (G.sfx.jump) G.sfx.jump();
}
function xaMergulla(p) {
  if (rioFondo(p.x, p.z) > nivelRio(p.x, p.z) - 1.3) return false;       // aquí non cubre
  XA.st = 'dive'; XA.vy = -4.5; XA.mergT = 0; xaSplash(p, 16); G.sfx.splash(p); return true;
}
function xaPaso(p, h, rx, rz) {
  const st0 = XA.st, mag = XV.mag;
  for (const k of ['colaCd', 'colaT', 'jbuf', 'coiote', 'wallCd', 'sube', 'golpe', 'trepa', 'jhold', 'landT', 'cadeaT', 'picT']) XA[k] = Math.max(0, (XA[k] || 0) - h);
  XA.colaMan = !IN.tail ? 0 : XA.st === 'dive' ? -1 : XA.colaMan >= 0 ? XA.colaMan + h : -1;      // tempo coa cola mantida; -1: xa se usou, hai que soltala
  if (XA.vy >= 0 || (XA.st !== 'air' && XA.st !== 'onda')) XA.cume = p.y;      // o punto máis alto do último voo: conta como altura do picado
  if (XA.st !== 'air') XA.pic = null; if (XA.st === 'ground' || XA.st === 'wall' || XA.st === 'dive') XA.ritmo = 0;
  if (XA.st === 'dive') return xaBaixoAuga(p, h);
  const auga = xaAuga(p.x, p.z, p.y);
  if (XA.colaPress && !(auga && XA.st === 'ground')) xaCola(p);
  if (XA.st === 'ground') {
    if (auga && XA.colaPress && xaMergulla(p)) return;
    // velocidade cara á pedida, con arrancada e freada: responde axiña pero non é instantánea
    const run = IN.run || isTouch, top = (auga ? 8.5 : XA.monta ? 3.4 : run ? XA_RUN : 4.2) * mag * (XA.golpe > 0 ? 0.35 : 1);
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
    // no aire: cada pulsación chama unha onda, que dura mentres se manteña premido
    if (XA.st === 'air' && XA.press) { if (XA.coiote > 0) xaSalta(p, false); else if (RET.senOnda) retNonHaiOnda(); else xaOnda(p); }
    if (XA.st === 'air' && !XA.pic && XA.colaMan > PIC.man && picPode(p)) xaPicEntra(p);
    // quen segue premendo dende o salto (ou dende a onda) planea ao empezar a caer
    if (XA.st === 'air' && !XA.pic && IN.jump && !XA.glide && XA.vy < -2 && XA.airT > 0.3) XA.glide = true;
    if (XA.glide && (!IN.jump || XA.st !== 'air')) XA.glide = false;
    if (XA.pic && XA.st === 'air') xaPicado(p, h);
    else if (XA.glide) {
      // planear: brazos abertos, caída lenta; adiante gaña avance, atrás frea
      XA.vy = XA.vy > 0 ? XA.vy - XA_G * h : lerp(XA.vy, -2.2, 1 - Math.exp(-h * 3.5));
      let hs = Math.hypot(XA.vx, XA.vz), hx = hs > 0.5 ? XA.vx / hs : Math.sin(p.yaw), hz = hs > 0.5 ? XA.vz / hs : Math.cos(p.yaw), quer = 11;
      if (mag) {
        const cur = Math.atan2(hx, hz), dif = angDiff(cur, Math.atan2(XV.x, XV.z)), freo = Math.cos(dif) < -0.5;
        if (freo) quer = 5; else { const na = cur + clamp(dif, -1, 1) * 2.1 * h; hx = Math.sin(na); hz = Math.cos(na); quer = 11 + 2.5 * mag * Math.max(0, Math.cos(dif)); }
      }
      hs = lerp(hs, quer, 1 - Math.exp(-h * (hs > quer ? (quer < 10 ? 1.6 : 0.25) : 0.9))); XA.vx = hx * hs; XA.vz = hz * hs;
    } else if (XA.st === 'air') {
      XA.vy -= XA_G * (IN.jump && XA.jhold > 0 && XA.vy > 0 ? 0.45 : XA.vy < 0 ? 1.12 : 1) * h;     // manter premido: salto máis alto
      if (mag) {
        // control no aire: gaña velocidade só ata a de carreira; se xa vai máis rápido, vira sen perdela
        const hs = Math.hypot(XA.vx, XA.vz), nx = XA.vx + XV.x * 17 * mag * h, nz = XA.vz + XV.z * 17 * mag * h, ns = Math.hypot(nx, nz), lim = Math.max(hs, XA_RUN), k = ns > lim ? lim / ns : 1;
        XA.vx = nx * k; XA.vz = nz * k;
      }
    }
  }
  if (XA.st === 'onda') { if (IN.jump) xaOndaPaso(p, h); else xaOndaFin(p); }          // soltar a tecla: deixar a onda
  // integrar
  { const s3 = Math.hypot(XA.vx, XA.vy, XA.vz); const max = XA.pic || XA.picT > 0 ? 48 : XA_MAX; if (s3 > max) { const k = max / s3; XA.vx *= k; XA.vy *= k; XA.vz *= k; } }
  let nx = p.x + XA.vx * h, ny = p.y + XA.vy * h, nz = p.z + XA.vz * h;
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
  // outros obstáculos: empurrar fóra (enriba do bus non: o seu percorrido xa vai libre)
  const q = p._q || (p._q = { x: 0, z: 0 }), o = p._o || (p._o = {}); q.x = nx; q.z = nz;
  // por riba do chan (tellados, saltos): os muros finos das beiras dos edificios non frean; as fachadas máis altas xa se trepan
  const elev = ny > groundH(nx, nz) + 1.5 ? 2.2 : 0;
  G.colBaixo = ny < -0.5 && (auga || xaAuga(nx + XA.vx * 0.12, nz + XA.vz * 0.12, ny));                          // baixo unha ponte non molestan as súas varandas
  const bate = !(XA.monta && XA.monta.v === BUS.v) && collideCircle(q, 0.32, ny + 0.4 + elev, o); G.colBaixo = false;
  if (bate) {
    // o colisor dunha casa irregular é unha caixa que pode saír ata 2 m da fachada: se vai cara a ela, agárrase igual
    if (o.edif && !(XA.wallCd > 0) && ml > 1e-5 && mdx * o.x + mdz * o.z < -0.4 * ml) {
      const w = xaWallHit(p.x, p.z, p.x + mdx / ml * 2.6, p.z + mdz / ml * 2.6, Math.max(p.y, ny) + 0.3);
      if (w) { const gx = w.hx + w.nx * XA_WALLD, gz = w.hz + w.nz * XA_WALLD; if (!xaDentro(gx, gz, p.y + 0.3, w.b)) { p.x = gx; p.z = gz; } p.y = XA.st === 'ground' ? p.y : ny; xaEnterWall(p, w); return; }
    }
    nx = q.x; nz = q.z;
    if (o.x || o.z) { const l = Math.hypot(o.x, o.z) || 1, ux = o.x / l, uz = o.z / l, vn = XA.vx * ux + XA.vz * uz; if (vn < 0) { XA.vx -= vn * ux; XA.vz -= vn * uz; } }
  }
  // coches e bus: non se atravesan
  if (VEH.L.length) { q.x = nx; q.z = nz; if (vehCostado(p, q, ny)) return; nx = q.x; nz = q.z; }
  if (XA.monta && XA.st === 'ground') [nx, nz] = vehBordo(nx, nz, ny);
  // nunca dentro dunha casa
  const dentro = xaDentro(nx, nz, ny + 0.3);
  if (dentro) {
    if (!xaDentro(p.x, p.z, p.y + 0.3)) { nx = p.x; nz = p.z; XA.vx = XA.vz = 0; if (XA.st === 'onda') xaOndaFin(p); }
    else { p.x = nx; p.z = nz; p.y = ny; xaSaca(p, dentro); nx = p.x; nz = p.z; ny = p.y; }
  }
  { const y = xaBaixoTeito(nx, nz, ny); if (y < ny) { ny = y; XA.vy = Math.min(XA.vy, 0); } }
  p.x = nx; p.z = nz; p.y = ny;
  // aterrar
  let floor = xaFloor(p.x, p.z, p.y + 0.6); { const v = vehChan(p.x, p.z, p.y, XA.st === 'onda' ? 1.6 : VEH_CHANZO); if (v > floor) floor = v; else VEH.v = null; }
  if (XA.st === 'onda') { if (p.y < floor + 0.35) { p.y = floor + 0.35; XA.vy = Math.max(XA.vy, 0); } }   // a onda pode ir a rentes do chan
  else if (XA.st !== 'ground' && p.y <= floor && XA.vy <= 0) {
    if (XA.pic && !XA.pic.sobe && !ZAM.on && zamPerto(p.x, p.z, 12)) { if (XA.pic.alta && !EPI.on && !RET.on) zambulle(p); else zamPouco(p); }
    p.y = floor; const hit = -XA.vy, molla = xaAuga(p.x, p.z, p.y); XA.vy = 0; XA.st = 'ground'; XA.glide = XA.salto = false; XA.land = hit; if (VEH.v && !XA.monta) vehMonta(VEH.v);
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
  { const y = xaBaixoTeito(nx, nz, ny); if (y < ny) { ny = y; XA.vy = Math.min(XA.vy, 0); } }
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
  if (XV.mag && presaY(nx, nz) !== null) XA.vy = Math.max(XA.vy, 5);      // contra a presa, sobe para pasala por riba
  if (!xaAuga(nx, nz, p.y)) { if (xaAuga(nx, p.z, p.y)) { nz = p.z; XA.vz = 0; } else if (xaAuga(p.x, nz, p.y)) { nx = p.x; XA.vx = 0; } else { nx = p.x; nz = p.z; XA.vx = XA.vz = 0; } }
  const nivel = nivelRio(nx, nz), fondo = Math.min(nivel, rioFondo(nx, nz) + 0.75); if (ny < fondo) { ny = fondo; XA.vy = Math.max(0, XA.vy); }
  p.x = nx; p.z = nz; p.y = ny;
  if (ny >= nivel) {
    p.y = nivel; xaSplash(p, 14); G.sfx.splash(p);
    if (IN.jump && XA.vy > 4 && !bridgeAt(p.x, p.z)) { XA.st = 'air'; XA.vy = 12; XA.vx *= 1.15; XA.vz *= 1.15; XA.airT = 0; XA.jhold = 0; } else { XA.st = 'ground'; XA.vy = 0; }
  }
}
function xaPost(p, dt) {
  // pose e orientación
  const hs = XA.st === 'wall' ? Math.abs(XA.vy) : Math.hypot(XA.vx, XA.vz), auga = xaAuga(p.x, p.z, p.y); XA.agua = auga && XA.st === 'ground';
  if ((XA.st === 'air' || XA.st === 'onda') && hs > 1) p.yaw += angDiff(p.yaw, Math.atan2(XA.vx, XA.vz)) * (1 - Math.exp(-dt * 8));
  p.speed = hs;
  p.walk = lerp(p.walk, XA.st === 'ground' && hs > 0.2 ? 1 : XA.st === 'air' ? 0.4 : 0, dt * 8);
  p.run = lerp(p.run, hs > 3 ? 1 : 0, dt * 6); p.phase += dt * (XA.st === 'ground' ? hs * 2.4 : 6);
  p.armUp = lerp(p.armUp || 0, XA.st === 'onda' ? 1 : 0, Math.min(1, dt * 14));
  xaDrawOnda(p);
  // pasos, ronsel e burbullas
  if (XA.st === 'ground' && !auga && hs > 1) { XA.paso = (XA.paso || 0) + hs * dt; const L = hs > 5 ? 2.1 : 1.1; if (XA.paso > L) { XA.paso -= L; if (G.sfx.step) G.sfx.step(p.y > groundH(p.x, p.z) + 1.5 ? 'tella' : groundH(p.x, p.z) > terrainH(p.x, p.z) || inRoad(p.x, p.z) ? 'pedra' : 'herba', clamp(hs / 9, 0.35, 1)); } }
  if (auga && XA.st === 'ground' && hs > 2 && Math.random() < dt * 24) world.smoke.emit(p.x, nivelRio(p.x, p.z) + 0.15, p.z, 0, 1, 0, 0.5, 0.6, 0xbfefff, 0.5);
  if (XA.st === 'dive' && Math.random() < dt * (4 + hs)) world.smoke.emit(p.x + (Math.random() - 0.5) * 0.5, p.y + 0.3, p.z + (Math.random() - 0.5) * 0.5, 0, 1.4, 0, 0.07 + Math.random() * 0.08, 0.9, 0xe6fbff, 0.8);
}
function xaSplash(p, n) { const y = augaY(p.x, p.z) + 0.25; for (let i = 0; i < n; i++) world.smoke.emit(p.x + (Math.random() - 0.5), y, p.z + (Math.random() - 0.5), (Math.random() - 0.5) * 4, 3 + Math.random() * 3, (Math.random() - 0.5) * 4, 0.35, 0.9, 0xcff4ff, 0.7); }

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
/* columna de luz sobre un aro, para atopalo dende lonxe */
function xaRingLuz(k, x, y, z) {
  let m = XA.ringLuz; if (!m) { if (!k) return; m = XA.ringLuz = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.2, 90, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0x8ff0ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.frustumCulled = false; G.scene.add(m); }
  m.visible = k > 0.01; m.position.set(x, y + 30, z); m.material.opacity = k * 0.32;
}
// panel de obxectivo (arriba á esquerda): capítulo e paso actual
function xaHud(txt) {
  $('mission').hidden = !txt; if (!txt) return;
  const nome = trad(XA.mission.def.name); if ($('mName').textContent !== nome) $('mName').textContent = nome;
  if ($('mText').textContent !== txt) $('mText').textContent = txt; escObxectivo();
}
function xaSay(lines, then) {
  if (XA.st === 'air' || XA.st === 'onda') { Object.assign(XA, { st: 'air', onda: null, pic: null, glide: false, vx: 0, vz: 0, vy: Math.min(XA.vy, 0) }); }      // en pleno voo: déixase caer dereita, sen seguir subindo mentres fala
  openDialog(lines.map(([w, t, e]) => ({ who: w, text: t, emo: e })), then);
}

/* ---------- primeiros pasos: cada consello agarda a que se faga; tocalo quítao todo ---------- */
const AXUDAS = [
  ['Nada con W A S D; o rato xira a cámara', 'Nada coa panca; arrastra o dedo para xirar a cámara', (p, A) => (A.m = (A.m || 0) + (p.speed || 0) / 60) > 6],
  ['Mantén E para mergullarte', 'Mantén COLA para mergullarte', () => XA.st === 'dive'],
  ['Mantén Espazo para subir: se vas con présa, saes da auga dun chimpo', 'Mantén AUGA para subir: se vas con présa, saes da auga dun chimpo', () => XA.st !== 'dive'],
  ['Vai á beira e salta con Espazo', 'Vai á beira e salta con AUGA', p => XA.st === 'air' && !xaAuga(p.x, p.z, XA_AUGA)],
  ['No aire, preme Espazo outra vez e mantén: unha onda lévate', 'No aire, preme AUGA outra vez e mantén: unha onda lévate', () => XA.st === 'onda' && XA.onda.t > 0.5],
  ['Solta na crista e volve premer: encadea ondas', 'Solta na crista e volve premer: encadea ondas', () => XA.cadea > 1],
  ['E no aire: impulso da cola. Sen dirección, vai cara arriba', 'COLA no aire: impulso. Sen dirección, vai cara arriba', () => XA.colaT > 0 && XA.st === 'air'],
  ['Mantén Espazo ao caer e planearás', 'Mantén AUGA ao caer e planearás', () => XA.glide],
  ['Desde o alto, mantén E no aire: picado', 'Desde o alto, mantén COLA no aire: picado', () => !!XA.pic],
  ['Solta E cando brille e subirás máis ca antes', 'Solta COLA cando brille e subirás máis ca antes', () => XA.ritmo > 0],
];
const AXUDA_PIC = 8;      // onde empezan os consellos do picado
function updateAxuda(p, dt) {
  // quen xa pasou os primeiros pasos antes de que houbese picado: cóntaselle a primeira vez que anda alta
  if (!XA.axuda && save.guia && !save.picado && !RET.on && !G.dialog && !G.cine && XA.st === 'air' && XA.vy < 0 && picAlto(p) > 14) XA.axuda = { i: AXUDA_PIC, t: 0 };
  const A = XA.axuda, el = $('axuda'); if (!A) { if (!el.hidden) el.hidden = true; return; }
  if (XA.mission && !XA.mission.started) { el.hidden = true; return; }        // mentres se conta a historia, agarda
  const d = AXUDAS[A.i]; A.t += dt; const t = trad(d[isTouch ? 1 : 0]); el.hidden = false; if ($('axudaTxt').textContent !== t) $('axudaTxt').textContent = t;
  if (A.t > 0.6 && d[2](p, A)) { A.i++; A.t = 0; G.sfx.ding(); } else if (A.t > 60) { A.i++; A.t = 0; }
  if (A.i >= (A.ata || AXUDAS.length)) pechaAxuda();
}
function pechaAxuda() { if (XA.axuda && XA.axuda.i >= AXUDA_PIC) save.picado = 1; XA.axuda = null; $('axuda').hidden = true; save.guia = 1; persist(); }

/* ---------- menú e arranque ---------- */
// quen xa rematara a historia antes de que houbese epílogo aínda o ten por vivir
const xaGardada = () => { const x = save.xacia; if (!x || x.v !== XAH_V || !(x.step > 0 || x.s > 0)) return null; if (x.step >= 99 && !x.festa) { x.step = EPI_CAP; x.s = 0; } return x; };
function initXaciaMenu() {
  $('axuda').onclick = pechaAxuda;
  $('btnPlay').onclick = () => startXacia(false);
  // comezar de novo borra o progreso: pide un segundo toque
  $('btnNew').onclick = () => { const b = $('btnNew'); if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = trad('Perderás o progreso. Seguro?'); return; } startXacia(true); };
  updateMenuStats();
}
function updateMenuStats() {
  const x = xaGardada(), n = EPI_CAP;
  $('btnPlay').textContent = trad(!x ? 'Xogar' : x.step >= 99 ? 'Nadar en liberdade' : 'Seguir a historia');
  $('btnNew').hidden = !x || G.started;
  const L = [[!x ? trad('Unha historia en {0} capítulos', n) : x.step >= 99 ? trad('Historia rematada') : escNome(x.step, n) + ' · ' + trad(xaMissions()[x.step].name)]], d = Object.keys(save.segredos || {}).length;
  if (d) L.push([x && x.festa ? trad('Descubrimentos: {0} de {1}', d, SEG_LISTA.length) : trad('Achados polo camiño: {0}', d)]); if (x || G.started) L.push([trad('A partida gárdase soa neste navegador'), 'st-g']); $('menuV').textContent = (APP.v ? 'Versión ' + APP.v : '') + (RELEVO.cpu ? ' · ' + trad('relevo real en probas') : '');
  $('menuStats').replaceChildren(...L.map(([t, c]) => { const e = document.createElement('span'); e.textContent = t; if (c) e.className = c; return e; }));
}
/* o xogador cambiou de idioma no menú (ou na pausa): refacer o que xa estaba escrito */
function idiomaCambiado() {
  IFZ.salto = IFZ.cola = IFZ.ts = IFZ.tc = '';
  updateMenuStats(); $('btnNew').textContent = trad('Comezar de novo'); delete $('btnNew').dataset.ok; appInstallBtn();
  lastZone = null; $('toast').classList.remove('show'); $('big').classList.remove('show'); if ($('navCard')) $('navCard')._k = null; if (!$('travel').hidden) openTravel();
  for (const n of NPCS) nomeNoLetreiro(n);
  const X = XA.mission, D = G.dialog; if (X) X.def = xaMissions()[X.i];     // os obxectivos levan nomes dentro
  if (D && D.i >= 0) { const L = D.lines[D.i]; D.full = trad(L.text); D.shown = D.typing ? 0 : D.full.length; $('dlgName').textContent = trad(L.who); $('dlgText').textContent = D.typing ? '' : D.full; }
}
function startXacia(fresh) {
  if (fresh || !xaGardada()) { save.xacia = { step: 0, v: XAH_V }; delete save.sitio; }
  startGame();
  const p = G.player.ped, i = save.xacia.step; XA.st = 'ground'; XA.vx = XA.vy = XA.vz = 0;
  if (!volveSitio(p)) { p.x = G.startPos.x; p.z = G.startPos.z; p.y = xaFloor(p.x, p.z, 0); }
  if (i >= 99) { toast('A Xacia do Cabe · modo libre: percorre a vila ao teu xeito', 4); return; }
  if (i === 0 && !save.guia) XA.axuda = { i: 0, t: 0 };
  setTimeout(() => xaStartMission(i, save.xacia.s), i === 0 && !cineToca('apertura') ? 2600 : i ? 600 : 60);
}
