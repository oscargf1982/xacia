'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · a cidade real a partir de OpenStreetMap
   rúas con trazado real, beirarrúas, cruces, edificios ao longo
   das rúas, parques, aparcadoiros, vías do tren
   © colaboradores de OpenStreetMap (ODbL)
   ========================================================== */
G.reserved = [];   // polígonos onde non se xeran edificios (monumentos, prazas...)
G.namedZones = []; // polígonos con nome para o HUD
function reserve(P, name) { G.reserved.push({ p: P, bb: polyBox(P) }); if (name) G.namedZones.push({ n: name, p: P }); }
function reservedAt(x, z) { for (const q of G.reserved) if (x > q.bb.x0 && x < q.bb.x1 && z > q.bb.z0 && z < q.bb.z1 && inPoly(x, z, q.p)) return true; return false; }
/* rectángulo orientado (marco) como polígono */
function frameRectPoly(F, x0, z0, x1, z1) { return [F.pt(x0, z0), F.pt(x1, z0), F.pt(x1, z1), F.pt(x0, z1)]; }

/* ---------- xeometría auxiliar ---------- */
/* parede vertical que segue unha polilínea (bordos, muretes) */
function wallStrip(pts, y0, y1, yFn) {
  const P = [], U = [], I = []; let acc = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x, z] = pts[i]; if (i) acc += Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1]);
    const g = yFn ? yFn(x, z) : 0; P.push(x, g + y0, z, x, g + y1, z); U.push(acc / 3, 0, acc / 3, (y1 - y0) / 3);
    if (i) { const o = (i - 1) * 2; I.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const g2 = g.clone(); const ix = g2.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g2.computeVertexNormals();
  return mergeGeos([g, g2]);
}
/* teselas que enchen un polígono seguindo o terreo */
function fillPoly(P, batch, { step = 5, yOff = 0.03, uv = 8, skip = null, menos = null } = {}) {   // menos(anaco): polígonos convexos que hai que descontar (js/firme.js)
  const bb = polyBox(P), T = firmeCortes(P);
  for (let x = Math.floor(bb.x0 / step) * step; x < bb.x1; x += step) for (let z = Math.floor(bb.z0 / step) * step; z < bb.z1; z += step) {
    const cx = x + step / 2, cz = z + step / 2;
    if (riverDistRaw(cx, cz) < RIVER_HW + 0.5) continue;
    if (skip && skip(cx, cz)) continue;
    const C = firmeOrde([[x, z], [x + step, z], [x + step, z + step], [x, z + step]]), cb = { x0: x, x1: x + step, z0: z, z1: z + step }; let V = [];
    for (const t of T) if (firmeToca(t, cb)) { let q = C; for (let i = 0; i < 3 && q; i++) q = firmeParte(q, t.P[i], t.P[(i + 1) % 3])[0]; if (q) V.push(q); }
    if (menos) V = V.flatMap(q => firmeResta(q, menos(q)));
    if (V.length) batch.add(firmeXeo(V, ([px, pz]) => [px, Math.max(terrainH(px, pz), -0.5) + yOff, pz, px / uv, pz / uv]));
  }
}
/* edificio rotado: cx,cz centro, rot (marco), w ao longo de local x, d en local z */
G.buildingsList = [];
function addBuildingRot(B, F, cx, cz, rot, w, d, opts = {}) {
  const floors = opts.floors || 3, style = opts.style !== undefined ? opts.style : RI(0, 6);
  const c = Math.cos(rot), s = Math.sin(rot);
  const corners = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([lx, lz]) => [cx + lx * c + lz * s, cz - lx * s + lz * c]);
  let y0 = 1e9; for (const [x, z] of corners) y0 = Math.min(y0, terrainH(x, z)); y0 = Math.max(y0, 0) ; const base = y0 - 2.2;
  const gh = 3.6, uh = floors * 3.1, H = gh + uh;
  const ry = rot; // xform: rotación arredor de Y co mesmo convenio que os marcos
  const gb = boxGeo(w, gh + 2.2, d, SHOP_TILE); xform(gb, cx, base + (gh + 2.2) / 2, cz, ry); (opts.bar ? B.bar : opts.noShop ? F[style] : B.shop).add(gb);
  const ub = boxGeo(w, uh, d, FAC_TILE);
  const uvA = ub.attributes.uv, off = RI(0, 3) * 0.25, offv = RI(0, 3) * 0.25; for (let i = 0; i < uvA.count; i++) uvA.setXY(i, uvA.getX(i) + off, uvA.getY(i) + offv);
  xform(ub, cx, y0 + gh + uh / 2, cz, ry); F[style].add(ub);
  const modern = TEX.facades[style].style === 'moderno';
  if (modern || opts.flat) {
    const cap = boxGeo(w + 0.2, 0.5, d + 0.2); xform(cap, cx, y0 + H + 0.25, cz, ry); B.flat.add(cap);
  } else {
    const r = hipRoof(w, d, Math.min(w, d) * RR(0.24, 0.32), 4); xform(r, cx, y0 + H, cz, ry); (R() < 0.75 ? B.tile : B.slate).add(r);
    if (R() < 0.4) { const ch = boxGeo(0.8, 2, 0.8, [3, 3]); xform(ch, cx + RR(-w / 4, w / 4) * c, y0 + H + 1.2, cz - RR(-w / 4, w / 4) * s, ry); B.concrete.add(ch); }
  }
  const zg = boxGeo(w + 0.08, 0.6, d + 0.08, [3, 3]); xform(zg, cx, y0 + 0.3, cz, ry); B.stone.add(zg);
  const o = addOBB(cx, cz, w / 2, d / 2, rot, H + 2.2, opts.tag || 'edif', base);
  G.buildingsList.push({ cx, cz, w, d, rot, H, y0, poly: corners });
  return o;
}
/* ¿solápase un rectángulo orientado con edificios xa postos? (SAT con OBB e caixas) */
/* un anaco do Catastro omítese se tapa boa parte dun modelo feito a man (quedaría dentro del) ou se o modelo o cubre en máis dun 25 % */
/* tellado a catro augas sobre o rectángulo que mellor encaixa coa planta (tipo 1: cumio no eixo longo; 2: no curto) */
function hipRoofPoly(P, type, rise, y) {
  let cx = 0, cz = 0; for (const [x, z] of P) { cx += x; cz += z; } cx /= P.length; cz /= P.length;
  let sxx = 0, szz = 0, sxz = 0; for (const [x, z] of P) { const dx = x - cx, dz = z - cz; sxx += dx * dx; szz += dz * dz; sxz += dx * dz; }
  const th = 0.5 * Math.atan2(2 * sxz, sxx - szz), ux = Math.cos(th), uz = Math.sin(th), vx = -uz, vz = ux;
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
  for (const [x, z] of P) { const u = (x - cx) * ux + (z - cz) * uz, v = (x - cx) * vx + (z - cz) * vz; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  const ov = 0.3; u0 -= ov; u1 += ov; v0 -= ov; v1 += ov;
  const uc = (u0 + u1) / 2, vc = (v0 + v1) / 2; let a = (u1 - u0) / 2, bb = (v1 - v0) / 2;
  if (a < 1.5 || bb < 1.5) return null;
  // eixo do cumio: A (lonxitude a) ; B perpendicular
  let Ax = ux, Az = uz, Bx = vx, Bz = vz;
  const longU = a >= bb; if ((type === 1) !== longU) { [Ax, Az, Bx, Bz] = [vx, vz, ux, uz]; const t = a; a = bb; bb = t; }
  const ox = cx + uc * ux + vc * vx, oz = cz + uc * uz + vc * vz;
  const r = Math.max(0, a - bb * 0.9), h = Math.min(rise, Math.max(1, bb * 0.75));
  const W = (sa, sb, yy) => [ox + Ax * sa + Bx * sb, yy, oz + Az * sa + Bz * sb];
  const c1 = W(-a, -bb, y), c2 = W(a, -bb, y), c3 = W(a, bb, y), c4 = W(-a, bb, y), e1 = W(-r, 0, y + h), e2 = W(r, 0, y + h);
  const pos = [], uv = [];
  const tri = (p, q, s) => { // orde antihoraria vista desde arriba (normal cara arriba)
    const ax = q[0] - p[0], az = q[2] - p[2], bx = s[0] - p[0], bz = s[2] - p[2]; if (ax * bz - az * bx > 0) { const t = q; q = s; s = t; }
    for (const v of [p, q, s]) { pos.push(v[0], v[1], v[2]); uv.push(v[0] / 4, v[2] / 4); }
  };
  tri(c1, c2, e2); tri(c1, e2, e1); tri(c3, c4, e1); tri(c3, e1, e2); tri(c2, c3, e2); tri(c4, c1, e1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  return g;
}
function customCover(P) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const q = G.colGrid.query((x0 + x1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0) / 2 + 2, []).filter(o => o.k !== 'c' && o.h >= 3 && o.tag !== 'edif' && o.tag !== 'igrexa' && o.tag !== 'tellado');
  if (!q.length) return 0;
  const inO = (o, x, z) => { if (o.k === 'o') { const dx = x - o.x, dz = z - o.z, lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c; return Math.abs(lx) < o.hx && Math.abs(lz) < o.hz; } return x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1; };
  // ¿algún modelo quedaría tragado polo anaco?
  for (const o of q) {
    let n = 0, hit = 0; const ox0 = o.x0, ox1 = o.x1, oz0 = o.z0, oz1 = o.z1, st = Math.max(0.8, Math.min(ox1 - ox0, oz1 - oz0) / 5);
    for (let x = ox0 + st / 2; x < ox1; x += st) for (let z = oz0 + st / 2; z < oz1; z += st) { if (!inO(o, x, z)) continue; n++; if (inPoly(x, z, P)) hit++; }
    if (n && hit / n > 0.5) return 1;
  }
  const st = Math.max(1, Math.min(x1 - x0, z1 - z0) / 6); let n = 0, hit = 0;
  for (let x = x0 + st / 2; x < x1; x += st) for (let z = z0 + st / 2; z < z1; z += st) { if (!inPoly(x, z, P)) continue; n++; if (q.some(o => inO(o, x, z))) hit++; }
  return n ? hit / n : 0;
}
function obbOverlaps(cx, cz, hx, hz, rot, pad = 0.2, skip = null) {
  const q = G.colGrid.query(cx, cz, Math.hypot(hx, hz) + 2, []);
  const c = Math.cos(rot), s = Math.sin(rot);
  const axA = [[c, -s], [s, c]];
  for (const o of q) {
    if (o.k === 'c' || o.h < 3 || (skip && skip(o))) continue;
    let oc, os, ohx, ohz, ox, oz;
    if (o.k === 'o') { oc = o.c; os = o.s; ohx = o.hx; ohz = o.hz; ox = o.x; oz = o.z; }
    else { oc = 1; os = 0; ohx = (o.x1 - o.x0) / 2; ohz = (o.z1 - o.z0) / 2; ox = (o.x0 + o.x1) / 2; oz = (o.z0 + o.z1) / 2; }
    const axB = [[oc, -os], [os, oc]], dx = ox - cx, dz = oz - cz;
    let sep = false;
    for (const [ax, az] of [...axA, ...axB]) {
      const rA = Math.abs(hx * (axA[0][0] * ax + axA[0][1] * az)) + Math.abs(hz * (axA[1][0] * ax + axA[1][1] * az));
      const rB = Math.abs(ohx * (axB[0][0] * ax + axB[0][1] * az)) + Math.abs(ohz * (axB[1][0] * ax + axB[1][1] * az));
      if (Math.abs(dx * ax + dz * az) > rA + rB + pad) { sep = true; break; }
    }
    if (!sep) return true;
  }
  return false;
}

/* ---------- Rúas ---------- */
function* buildRoadsOSM(B) {
  firmeInicio();
  const yo = r => r.major ? 0.06 : r.cls === 'service' ? 0.04 : 0.05;
  const markedB = B.road, plainB = B.asphRoad;
  yield 'firme'; let n0 = 0; for (const r of ROADS) {
    if (++n0 % 40 === 0) yield 'calzadas'; const yF = surfY;
    if (r.bridge && (r.bridge.type === 'wood' || r.bridge.type === 'parque')) continue;
    if (r.type === 'car') {
      const marked = !r.liso && r.w >= 7.5 && !r.ow && r.cls !== 'service';
      const g = ribbon(r.pts, r.w, { step: 3, vScale: 12, yFn: yF, yOff: yo(r), miter: true });
      if (!marked) { plainB.add(g); continue; }
      // onde se mete na calzada doutra rúa, asfalto liso: se non, as liñas pintadas crúzanse
      const { queda, quitado } = firmeRecorta(g, FIRME.calzada, q => q && q !== r && q.type === 'car' && q.cls !== 'service' && !(r.bridge || q.bridge));
      if (queda) markedB.add(queda); if (quitado) plainB.add(quitado);
    } else if (r.type === 'ped') {
      if (r.bridge && r.bridge.type === 'vella') continue;      // o empedrado e a beirarrúa da Ponte Vella están en pontevella.js
      const w = r.w;
      const g = ribbon(r.pts, w, { step: 0.75, vScale: 6, yFn: yF, yOff: 0.055 });
      const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 4, p.getZ(i) / 4);
      const c = r.bridge ? g : firmeRecorta(g, FIRME.calzada, q => !q || q.type === 'car').queda; if (c) B.cobble.add(c);
    } else if (r.type === 'path') {
      if (r.liso) continue;      // o paseo da ronda constrúeo js/rondavia.js
      const m = roadPoint(r, r.len / 2), green = AREAS.some(a => (a.t === 'park' || a.t === 'grass' || a.t === 'wood') && inPoly(m.x, m.z, a.p)) || !r.urban;
      const g = ribbon(r.pts, r.w, { step: 2, vScale: 4, yFn: yF, yOff: green && !r.lousa ? 0.05 : 0.07 });
      if (!r.bridge) { const P = g.attributes.position, I = Array.from(g.index.array), q = []; for (let i = 0; i < I.length; i += 3) { const t = I.slice(i, i + 3); if (!t.some(j => { const b = bridgeAt(P.getX(j), P.getZ(j)); return b && b.type === 'vella'; })) q.push(...t); } if (q.length < I.length) g.setIndex(q); }      // o empedrado da Ponte Vella xa leva o seu chan
      const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 4, p.getZ(i) / 4);
      const c = r.bridge ? g : firmeRecorta(g, FIRME.rua, q => !q || q.type === 'car').queda; if (c) (green && !r.lousa ? B.gravel : B.paving).add(c);   // os sendeiros paran na beirarrúa
    } else if (r.type === 'track') {
      if (r.liso) continue;      // era o regato (js/regato.js)
      const g = ribbon(r.pts, r.w, { step: 3, vScale: 5, yFn: yF, yOff: 0.04 }), c = r.bridge ? g : firmeRecorta(g, FIRME.rua, q => !q || q.type === 'car').queda; if (c) B.gravel.add(c);
    }
  }
  yield* firmeBeirarruas(B);
  for (const k of ['paving', 'gravel', 'asphalt']) B[k].list = B[k].list.map(firmeSenBeira).filter(Boolean);   // o que se puxo antes de haber beirarrúas
  // cruces: parche de asfalto (tapa as liñas) e pasos de peóns
  const crosswalkTex = (() => { const c = cnv(256, 64), x = c.getContext('2d'); x.clearRect(0, 0, 256, 64); x.fillStyle = 'rgba(240,240,232,.92)'; for (let i = 0; i < 8; i++) x.fillRect(i * 32 + 6, 4, 18, 56); return toTex(c, false); })();
  const cwB = new Batch(std({ map: crosswalkTex, transparent: true, roughness: .7, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), { cast: false });
  for (const [k, list] of JUNC) {
    const cars = list.filter(o => o.r.type === 'car');
    if (cars.length < 2) continue;
    const p = cars[0].end ? cars[0].r.pts[cars[0].r.pts.length - 1] : cars[0].r.pts[0];
    let mh = 0; for (const o of cars) mh = Math.max(mh, o.r.hw);
    const nodo = FIRME.nodos.get(k);
    if (cars.length >= 3 || cars.some(o => o.r.w >= 7.5) || nodo && nodo.rua) {
      const disc = new THREE.CircleGeometry(nodo ? nodo.hw : mh, 20); disc.rotateX(-Math.PI / 2);
      const dp = disc.attributes.position, du = disc.attributes.uv;
      for (let i = 0; i < dp.count; i++) { const x = dp.getX(i) + p[0], z = dp.getZ(i) + p[1]; dp.setXYZ(i, x, surfY(x, z) + 0.075, z); du.setXY(i, x / 12, z / 12); }
      disc.computeVertexNormals(); B.asphalt.add(disc);
    }
    if (cars.length >= 3) for (const o of cars) {
      const r = o.r; if (!r.urban || r.w < 6 || r.cls === 'service' || r.bridge) continue;
      const q = firmePaso(r, o.end); if (!q) continue;
      const cw = new THREE.PlaneGeometry(r.w - 0.6, 3, 4, 1); cw.rotateX(-Math.PI / 2); cw.rotateY(Math.atan2(q.ux, q.uz)); cw.translate(q.x, 0, q.z);
      const cp = cw.attributes.position; for (let i = 0; i < cp.count; i++) cp.setY(i, surfY(cp.getX(i), cp.getZ(i)) + 0.085); cwB.add(cw);
    }
  }
  for (const e of G.esquinas) for (const T of firmeTri(e.asfalto)) B.asphalt.add(firmeXeo([T], ([x, z]) => [x, surfY(x, z) + 0.075, z, x / 12, z / 12]));
  cwB.build(G.scene);
}

/* ---------- Río (ancho real variable) ---------- */
/* a lámina de auga do Cabe constrúese en js/rio.js (buildRiverOSM) */

/* ---------- Áreas: parques, céspede, prazas, aparcadoiros, campos ---------- */
function pitchTex(L, W, color = '#3f8a3a') {
  const c = cnv(512, 320), x = c.getContext('2d');
  for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? color : '#4a9a42'; x.fillRect(i * 512 / 12, 0, 512 / 12 + 1, 320); }
  x.strokeStyle = 'rgba(244,244,238,.9)'; x.lineWidth = 3; const sx = 512 / L, sz = 320 / W, m = 1.5;
  x.strokeRect(m * sx, m * sz, (L - 2 * m) * sx, (W - 2 * m) * sz); x.beginPath(); x.moveTo(256, m * sz); x.lineTo(256, 320 - m * sz); x.stroke();
  x.beginPath(); x.arc(256, 160, Math.min(9, W / 6) * sx, 0, 7); x.stroke();
  const pa = Math.min(16, L / 6), pw = Math.min(40, W * 0.6);
  x.strokeRect(m * sx, 160 - pw / 2 * sz, pa * sx, pw * sz); x.strokeRect(512 - (m + pa) * sx, 160 - pw / 2 * sz, pa * sx, pw * sz);
  return toTex(c, false);
}
function buildAreasOSM(B, scene) {
  // o que non é herba dentro dun parque: rúas enteiras, aparcadoiros e prazas
  const duras = AREAS.filter(o => (o.t === 'parking' && !o.adro || o.t === 'plaza') && o.p.length > 2).map(o => ({ o, T: firmeCortes(o.p) })); for (const P of [COMPA.P, ...COMPA.union.map(COMPA.W)]) duras.push({ T: firmeCortes(P) });      // o chan do Parque da Compañía vai en js/compania.js
  // (as rúas que se chaman coma a praza son a propia praza: seguen de adoquín)
  const rua = q => firmePreto(FIRME.rua, q), coche = q => firmePreto(FIRME.calzada, q, r => r && r.type === 'car' && r.cls !== 'service' && !/^Praza/.test(r.name)), lin = new Batch(std({ color: 0xf2f0ea, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), { cast: false });
  for (const a of AREAS) {
    azar(a); const P = a.p; if (P.length < 3) continue;
    const bb = polyBox(P), cx = (bb.x0 + bb.x1) / 2, cz = (bb.z0 + bb.z1) / 2;
    if (a.skip) continue;
    switch (a.t) {
      case 'park': case 'grass': case 'cemetery': case 'play':
        if (!a.horto) fillPoly(P, B.park, { step: 5, yOff: a.t === 'play' ? 0.05 : 0.035, uv: 10, menos: q => { const b = polyBox(q); return rua(q).concat(a.t === 'play' ? [] : duras.flatMap(d => d.o === a ? [] : d.T.filter(t => firmeToca(t, b)))); }, skip: (x, z) => LAGOA.cadro(x, z) || G.foraHerba && inPoly(x, z, G.foraHerba) || (a.t !== 'play' && AREAS.some(o => o !== a && o.t === 'pitch' && inPoly(x, z, o.p))) });
        if (a.t !== 'play' && a.t !== 'cemetery' && polyArea(P) > 400) reserve(P, a.n || null);
        if (a.t === 'play') { reserve(P); const r = minRect(P); if (!a.horto) buildPlayground(B, r.cx, r.cz, -r.ang); }
        break;
      case 'plaza': {
        if (a.n === 'Praza de Carude' || a.n === 'Praza do Campo de San Antonio') { reserve(P, a.n); break; }   // o chan constrúeno carude.js e campo.js
        fillPoly(P, B.cobble, { step: 4, yOff: 0.06, uv: 4, menos: coche }); reserve(P, a.n || null); break;
      }
      case 'parking': {
        // nas que van en ringleira pola rúa case todo cae na calzada: a franxa que sobra detrás da beirarrúa é beirarrúa tamén
        let sobra = 0; fillPoly(P, { add: g => { sobra += firmeSuperficie(g); } }, { step: 4, menos: rua }); const tira = sobra < polyArea(P) * 0.4;
        if (!a.adro && !a.horto) fillPoly(P, tira ? B.paving : B.asphalt, { step: 4, yOff: tira ? 0.07 : 0.05, uv: tira ? 4 : 12, menos: rua }); reserve(P);
        // prazas: filas ao longo do eixo longo
        const r = minRect(P), c = Math.cos(r.ang), s = Math.sin(r.ang);
        if (r.w > 12 && r.d > 10) {
          const rows = Math.floor((r.d - 2) / 5.5);
          for (let j = 0; j < rows; j++) for (let u = -r.w / 2 + 2; u < r.w / 2 - 2; u += 2.6) {
            const v = -r.d / 2 + 3 + j * 5.5, x = r.cx + u * c - v * s, z = r.cz + u * s + v * c;
            if (!inPoly(x, z, P) || inRoad(x, z, 0.5)) continue;
            if (R() < 0.6 && !a.adro) G.parking.push({ x, z, yaw: -r.ang + (j % 2 ? Math.PI : 0), area: P, tira });
            if (a.adro || tira) continue; // a raia de cada praza, só ata onde chega o asfalto
            const lx = x + 1.3 * c, lz = z + 1.3 * s, raia = firmeOrde(firmeTramo([lx + s * 2.4, lz - c * 2.4], [lx - s * 2.4, lz + c * 2.4], -0.05, 0.05)), V = firmeCortes(P).map(t => { let q = raia; for (let i = 0; i < 3 && q; i++) q = firmeParte(q, t.P[i], t.P[(i + 1) % 3])[0]; return q; }).filter(Boolean).flatMap(q => firmeResta(q, rua(q)));
            if (V.length) lin.add(firmeXeo(V, ([px, pz]) => [px, terrainH(px, pz) + 0.07, pz, 0, 0]));
          }
        }
        break;
      }
      case 'pitch': {
        const r = minRect(P); if (r.w < 8 || r.d < 6) break;
        const L = Math.max(r.w, r.d), W = Math.min(r.w, r.d), ang = r.w >= r.d ? r.ang : r.ang + Math.PI / 2;
        const sport = a.sp || 'soccer';
        const col = sport === 'tennis' ? '#2f6aa3' : sport === 'basketball' ? '#a8553a' : sport === 'soccer' ? '#3f8a3a' : '#4f7f5f';
        const m = new THREE.Mesh(new THREE.PlaneGeometry(L, W), new THREE.MeshStandardMaterial({ map: pitchTex(L, W, col), roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
        m.rotation.set(-Math.PI / 2, 0, -ang); m.position.set(r.cx, terrainH(r.cx, r.cz) + 0.06, r.cz); m.receiveShadow = true; if (!a.oculto) scene.add(m);      // oculto: xa ten modelo propio (js/pinguela.js)
        reserve(P, a.n || null);
        if (sport === 'soccer' && L > 30 && !a.oculto) for (const sg of [-1, 1]) {
          const gx = r.cx + Math.cos(ang) * sg * (L / 2 - 1.5), gz = r.cz + Math.sin(ang) * sg * (L / 2 - 1.5), gw = Math.min(7.32, W * 0.2);
          for (const k of [-1, 1]) { const px = gx - Math.sin(ang) * k * gw / 2, pz = gz + Math.cos(ang) * k * gw / 2, p = new THREE.CylinderGeometry(0.06, 0.06, 2.44, 8); xform(p, px, 1.22, pz); B.white.add(p); addCircCol(px, pz, 0.12, 2.5, 'poste'); }
          const bar = new THREE.CylinderGeometry(0.06, 0.06, gw, 8); bar.rotateX(Math.PI / 2); xform(bar, gx, 2.44, gz, -ang); B.white.add(bar);
        }
        break;
      }
      case 'wood': fillPoly(P, B.park, { step: 6, yOff: 0.03, uv: 10, menos: rua }); for (let i = 0; i < polyArea(P) / 120; i++) { const x = RR(bb.x0, bb.x1), z = RR(bb.z0, bb.z1); if (inPoly(x, z, P) && !inStreet(x, z, 1)) G.extraTrees.push([x, z, RR(0.9, 1.3)]); } break;
    }
  }
  lin.build(scene);
  azar();
}
function buildPlayground(B, cx, cz, rot) {
  const c = Math.cos(rot), s = Math.sin(rot), P = (lx, lz) => [cx + lx * c + lz * s, cz - lx * s + lz * c];
  for (let i = 0; i < 2; i++) for (const [ox, oz] of [[-1.2, -0.8], [1.2, -0.8], [-1.2, 0.8], [1.2, 0.8]]) { const [x, z] = P(ox + i * 4 - 4, oz * 0.4); const l = boxGeo(0.08, 2.5, 0.08); xform(l, x, 1.2, z, rot, oz * 0.3); B.vcol.add(colorize(l, '#d23b2a')); }
  const [sx, sz] = P(4, 0); const slide = boxGeo(0.7, 0.08, 3.5); xform(slide, sx, 1.1, sz, rot, 0.55); B.vcol.add(colorize(slide, '#f0b323'));
  const [tx, tz] = P(4, -2); const tower = boxGeo(1.4, 2, 1.4); xform(tower, tx, 1, tz, rot); B.vcol.add(colorize(tower, '#2f8a4b')); addCircCol(tx, tz, 1, 2);
}

/* ---------- Edificios de OSM (planta real) ---------- */
const OSM_SKIP = new Set(['Castelo de Monforte de Lemos', 'Igrexa de San Vicente do Pino', 'Torre da Homenaxe', 'Torre Pequena', 'Colexio da Nosa Señora da Antiga', 'Convento das Clarisas', 'Monforte de Lemos', 'Colexio Privado Ferroviario', 'Edificio Multiúsos de Monforte de Lemos']);
const POI_LABEL = { pharmacy: 'FARMACIA', chemist: 'DROGARÍA', bakery: 'PANADARÍA', cafe: 'CAFETARÍA', bar: 'BAR', pub: 'PUB', restaurant: 'RESTAURANTE', fast_food: 'COMIDA RÁPIDA', supermarket: 'SUPERMERCADO', hairdresser: 'PERRUQUERÍA', butcher: 'CARNICERÍA', greengrocer: 'FROITERÍA', bank: 'BANCO', books: 'LIBRARÍA', clothes: 'MODA', shoes: 'ZAPATARÍA', optician: 'ÓPTICA', florist: 'FLORISTERÍA', hardware: 'FERRETERÍA', confectionery: 'PASTELARÍA', stationery: 'PAPELARÍA', laundry: 'LAVANDARÍA', dentist: 'CLÍNICA DENTAL', tattoo: 'TATTOO', deli: 'ULTRAMARINOS', variety_store: 'BAZAR', computer: 'INFORMÁTICA', copyshop: 'COPISTERÍA', furniture: 'MOBLES', second_hand: 'SEGUNDA MAN', motorcycle: 'MOTOS', bicycle: 'BICICLETAS', car_parts: 'RECAMBIOS', fitness_centre: 'XIMNASIO', kiosk: 'QUIOSCO', car: 'CONCESIONARIO', car_repair: 'TALLER', convenience: 'ALIMENTACIÓN', association: 'ASOCIACIÓN', employment_agency: 'AXENCIA DE EMPREGO', advertising_agency: 'PUBLICIDADE', it: 'INFORMÁTICA', key_cutter: 'CHAVES', shoemaker: 'ZAPATEIRO', winery: 'ADEGA', post_office: 'CORREOS', doors: 'PORTAS', doityourself: 'BRICOLAXE', clinic: 'CLÍNICA', ticket: 'BILLETES', funeral_directors: 'FUNERARIA', music_school: 'ESCOLA DE MÚSICA', cinema: 'CINE', ice_cream: 'XEADOS', veterinary: 'VETERINARIO', doctors: 'CONSULTA MÉDICA', insurance: 'SEGUROS', estate_agent: 'INMOBILIARIA', lawyer: 'AVOGADOS', jewelry: 'XOIARÍA', gift: 'AGASALLOS', beauty: 'ESTÉTICA', mobile_phone: 'TELEFONÍA', electronics: 'ELECTRÓNICA', pet: 'MASCOTAS', toys: 'XOGUETES', sports: 'DEPORTES', travel_agency: 'VIAXES', photo: 'FOTOGRAFÍA', wine: 'VIÑOS', alcohol: 'BEBIDAS', seafood: 'PESCADARÍA', tobacco: 'ESTANCO', lottery: 'LOTARÍAS', newsagent: 'PRENSA' };
/* categorías de baixo comercial: cada unha co seu escaparate, en versión tradicional (edificio vello) ou moderna */
const SHOP_CAT = t => /^(cafe|bar|pub|restaurant|fast_food|ice_cream|winery)$/.test(t) ? 'bar' : /^(greengrocer|butcher|bakery|confectionery|deli|convenience|supermarket|seafood|wine|alcohol)$/.test(t) ? 'comida'
  : /^(pharmacy|chemist|optician|dentist|clinic|doctors|veterinary)$/.test(t) ? 'saude' : /^(bank|association|employment_agency|advertising_agency|it|post_office|insurance|estate_agent|lawyer|travel_agency|music_school)$/.test(t) ? 'oficina'
  : /^(clothes|shoes|hairdresser|tattoo|florist|jewelry|gift|beauty|shoemaker|toys|sports|mobile_phone|photo)$/.test(t) ? 'moda' : /^(car|motorcycle|car_repair|car_parts|bicycle|hardware|doors|doityourself|furniture|key_cutter)$/.test(t) ? 'taller' : 'tenda';
const POI_BAR = new Set(['cafe', 'bar', 'pub', 'restaurant', 'fast_food']);
const SHOP_STREETS = new Set(['Rúa do Doutor Casares', 'Rúa do Cardeal Rodrigo de Castro', 'Rúa do Comercio', 'Rúa de Ourense', 'Rúa de Chantada', 'Rúa de Roberto Baamonde', 'Rúa de Concepción Arenal', 'Rúa de Abelardo Baanante', 'Rúa da Duquesa de Alba', 'Rúa de Leopoldo Calvo Sotelo', 'Rúa de Curros Enríquez', 'Rúa da Coruña', 'Rúa de San Pedro', 'Rúa de Pontevedra', 'Rúa de Ricardo Quiroga', 'Rúa Zapaterías', 'Rúa de Santo Domingo', 'Rúa Pescaderías', 'Rúa Bailén', 'Rúa Teceláns', 'Rúa do Burato', 'Praza de España', 'Rúa de Armando Cotarelo']);
function* buildOSMBuildings(B, F) {
  casasLamina(typeof Q === 'string' ? Q : 'med'); yield 'láminas';
  // as láminas de antes gastaban estas tiradas do azar ao debuxarse: sen elas cambiarían as casas, as árbores e a xente de toda a vila
  const TIRADAS = { bar: 98318, comida: 98330, saude: 98306, oficina: 98310, moda: 98316, taller: 98304, tenda: 98326 }, gastado = new Set(), gasta = n => { for (let i = 0; i < n; i++) R(); }; gasta(1316);
  const BC = new Batch(CASAS.mat, { solta: true }), BV = new Batch(CASAS.ferro), BF = MEM.on ? new CasaFluxo(CASAS.mat) : null;   // casas (casas.js): paredes e varandas
  G.useStats_portas = 0;
  // números de portal (enderezos.js): índice espacial e atlas de placas
  const ADR = [], AG = new Map(), akey = (x, z) => Math.floor(x / 20) + ',' + Math.floor(z / 20);
  if (typeof ENDEREZOS !== 'undefined') for (const [x, z, n, si, e] of ENDEREZOS.a) { const o = { x: x / 10, z: z / 10, n, s: ENDEREZOS.r[si], e, used: false }; ADR.push(o); const k = akey(o.x, o.z); let l = AG.get(k); if (!l) AG.set(k, l = []); l.push(o); }
  G.addrGrid = AG; G.addrKey = akey;
  const labels = [...new Set(ADR.map(o => o.n))], LBI = new Map(labels.map((l, i) => [l, i]));
  const PCOLS = 16, prow = Math.ceil(Math.max(1, labels.length) / PCOLS), PH = 1 << Math.ceil(Math.log2(Math.max(32, prow * 32)));
  const pc = cnv(1024, PH), px = pc.getContext('2d');
  labels.forEach((l, i) => { const ox = (i % PCOLS) * 64, oy = Math.floor(i / PCOLS) * 32;
    px.fillStyle = '#f2f2ee'; px.fillRect(ox + 1, oy + 1, 62, 30); px.fillStyle = '#1f4f8f'; px.fillRect(ox + 4, oy + 4, 56, 24);
    px.fillStyle = '#fff'; px.font = `bold ${l.length > 3 ? 15 : 20}px Arial`; px.textAlign = 'center'; px.textBaseline = 'middle'; px.fillText(l, ox + 32, oy + 17); });
  const plateTex = toTex(pc, false); plateTex.nitida = true; const BP = new Batch(nightMat(std({ map: plateTex, emissiveMap: plateTex, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.4 }), 0, 0.25));
  const plateUV = l => { const i = LBI.get(l), ox = (i % PCOLS) * 64, oy = Math.floor(i / PCOLS) * 32; return [ox / 1024, (ox + 64) / 1024, 1 - (oy + 32) / PH, 1 - oy / PH]; };
  const addrNear = (x0, z0, x1, z1) => { const out = []; for (let gx = Math.floor(x0 / 20); gx <= Math.floor(x1 / 20); gx++) for (let gz = Math.floor(z0 / 20); gz <= Math.floor(z1 / 20); gz++) for (const o of AG.get(gx + ',' + gz) || []) if (!o.used && o.x > x0 && o.x < x1 && o.z > z0 && o.z < z1) out.push(o); return out; };
  G.useStats_numeros = 0;
  // todos os comercios (comercios.js); se teñen rúa e número, vanse ao portal do Catastro
  const shopPois = COMERCIOS.map(([t, n, x, z, st, num]) => ({ t, n, p: [x, z], st, num })).filter(q => POI_LABEL[q.t]);
  if (typeof ENDEREZOS !== 'undefined') for (const q of shopPois) if (q.st && q.num) { const si = ENDEREZOS.r.indexOf(q.st); if (si < 0) continue; for (const [x, z, n, s2] of ENDEREZOS.a) if (s2 === si && n === q.num) { q.p = [x / 10, z / 10]; break; } }
  G.useStats_poisTot = shopPois.length;
  G.useStats = { shop: 0, bar: 0, poi: 0, nave: 0, alpendre: 0, oficina: 0, publico: 0 };
  const signs = [];
  // cada tenda de OSM vai a un só edificio: o que a contén ou o de parede máis próxima
  const poiOf = new Map(), segD = (x, z, a, c) => { const dx = c[0] - a[0], dz = c[1] - a[1], L2 = dx * dx + dz * dz || 1, t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / L2, 0, 1); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
  // cada comercio ao edificio que o contén ou ao máis próximo; se xa está ocupado, ao veciño libre máis próximo (ata 12 m)
  const CAIXA = OSM.bldgs.map(b => polyBox(b.p || []));
  for (const q of shopPois) {
    const cand = [];
    for (let i = 0; i < OSM.bldgs.length; i++) { const b = OSM.bldgs[i]; if (!b.cat || b.p.length < 3) continue; const P = b.p, { x0, x1, z0, z1 } = CAIXA[i]; if (q.p[0] < x0 - 12 || q.p[0] > x1 + 12 || q.p[1] < z0 - 12 || q.p[1] > z1 + 12) continue;
      let d = inPoly(q.p[0], q.p[1], P) ? -1 : 1e9; if (d > 0) for (let i = 0; i < P.length; i++) d = Math.min(d, segD(q.p[0], q.p[1], P[i], P[(i + 1) % P.length])); if (d < 12) cand.push([d, b]); }
    cand.sort((u, v) => u[0] - v[0]);
    const free = cand.find(([d, b]) => !poiOf.has(b) && (b.lv || 1) >= 1 && b.use !== 3 && b.use !== 2);
    if (free) poiOf.set(free[1], q); else G.useStats_poisSen = (G.useStats_poisSen || 0) + 1;
  }
  // fachadas singulares (fachadas.js): edificio e panos que dan á rúa
  yield 'comercios'; const SPEC = new Map(), SPEC_SEGS = [];
  // parede doutro edificio que coincide (paralela e a menos de 1,6 m) cunha fachada singular: non se debuxa, para que esta se vexa
  const underSpec = (b, a, c) => { const mx = (a[0] + c[0]) / 2, mz = (a[1] + c[1]) / 2, dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz) || 1;
    for (const S of SPEC_SEGS) { if (S.b === b) continue; if (S.r === undefined) { S.mx = (S.a[0] + S.c[0]) / 2; S.mz = (S.a[1] + S.c[1]) / 2; S.r = Math.hypot(S.c[0] - S.a[0], S.c[1] - S.a[1]) * 0.61 + 2; } if (Math.abs(mx - S.mx) > S.r || Math.abs(mz - S.mz) > S.r) continue; const sx = S.c[0] - S.a[0], sz = S.c[1] - S.a[1], SL = Math.hypot(sx, sz) || 1; if (Math.abs(dx * sz - dz * sx) / (L * SL) > 0.25) continue;
      const t = ((mx - S.a[0]) * sx + (mz - S.a[1]) * sz) / (SL * SL); if (t < -0.1 || t > 1.1) continue; if (Math.abs((mx - S.a[0]) * sz - (mz - S.a[1]) * sx) / SL < 1.6) return S; } return null; };
  const facingOf = (P, A2, i) => { let a = P[i], c = P[(i + 1) % P.length]; if (A2 > 0) { const t = a; a = c; c = t; } const dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz); if (L < 2) return 0; for (const o of [3.5, 7]) { const px = (a[0] + c[0]) / 2 - dz / L * o, pz = (a[1] + c[1]) / 2 + dx / L * o; if (inStreet(px, pz, 1) || inRoad(px, pz, 1, true)) return L; } return 0; };
  const area2 = P => { let A2 = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) A2 += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return A2; };
  // unha fachada pode cubrir varios anacos do Catastro (F.tramos: un punto preto da parede de cada un, de esquerda a dereita)
  const tramosDe = F => { const T = []; for (const [ax, az] of F.tramos) { let best = null, bd = 1.5;
      for (const b of OSM.bldgs) { const P = b.p; if (!P || P.length < 3 || Math.hypot(P[0][0] - ax, P[0][1] - az) > 60) continue; const A2 = area2(P);
        for (let i = 0; i < P.length; i++) { const d = segD(ax, az, P[i], P[(i + 1) % P.length]); if (d < bd && facingOf(P, A2, i)) { bd = d; best = { b, i, L: Math.hypot(P[(i + 1) % P.length][0] - P[i][0], P[(i + 1) % P.length][1] - P[i][1]) }; } } }
      if (!best) return null; T.push(best); } return T; };
  if (typeof FACHADAS !== 'undefined') for (const F of FACHADAS) {
    yield 'fachada singular';
    if (F.tramos) { const T = tramosDe(F); if (!T) continue; const Lt = T.reduce((u, q) => u + q.L, 0); let acc = 0;
      for (const { b, i, L } of T) { const e = SPEC.get(b) || new Map(); e.set(i, { F, Lt, u0: acc / Lt, u1: (acc + L) / Lt }); acc += L; SPEC.set(b, e); SPEC_SEGS.push({ b, a: b.p[i], c: b.p[(i + 1) % b.p.length] }); }
      G.fachadasOK = (G.fachadasOK || 0) + 1; continue; }
    let best = null, bd = F.r || 9;
    for (let n = 0; n < OSM.bldgs.length; n++) {
      const b = OSM.bldgs[n]; if (!b.p || b.p.length < 3) continue; const P = b.p;
      const [ax, az] = F.at, { x0, x1, z0, z1 } = CAIXA[n];
      if (ax < x0 - bd || ax > x1 + bd || az < z0 - bd || az > z1 + bd) continue;
      const A2 = area2(P);
      if ((F.multi || F.inside || F.side) && inPoly(ax, az, P)) { best = { b, i: -1 }; bd = 0; break; }
      for (let i = 0; i < P.length; i++) { const a = P[i], c = P[(i + 1) % P.length], dx = c[0] - a[0], dz = c[1] - a[1], L2 = dx * dx + dz * dz; if (L2 < 4) continue;
        const t = ((ax - a[0]) * dx + (az - a[1]) * dz) / L2; if (t < -0.05 || t > 1.05) continue; const d = Math.hypot(a[0] + dx * t - ax, a[1] + dz * t - az); if (d < bd && (F.side || facingOf(P, A2, i))) { bd = d; best = { b, i }; } }
    }
    if (!best) continue;
    const b = best.b, P = b.p, A2 = area2(P), facing = i => facingOf(P, A2, i);
    let list = [];
    if (F.all) { for (let i = 0; i < P.length; i++) if (Math.hypot(P[(i + 1) % P.length][0] - P[i][0], P[(i + 1) % P.length][1] - P[i][1]) >= 2) list.push(i); }
    else if (F.side) { // medianeira cara a un rumbo (S = sur, +z)
      const want = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0] }[F.side]; let bi = -1, bv = 0.5;
      for (let i = 0; i < P.length; i++) { let a = P[i], c = P[(i + 1) % P.length]; if (A2 > 0) { const t = a; a = c; c = t; } const dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz); if (L < 5) continue; const v = (-dz / L) * want[0] + (dx / L) * want[1]; if (v > bv) { bv = v; bi = i; } }
      if (bi >= 0) list = [bi];
    } else if (best.i >= 0 && !F.multi) list = [best.i];
    else { const all = P.map((_, i) => [i, facing(i)]).filter(q => q[1] > 0); if (F.multi) list = all.map(q => q[0]); else if (all.length) list = [all.sort((u, v) => v[1] - u[1])[0][0]]; }
    if (!list.length) { // sen rúa diante: a parede máis próxima a unha rúa
      let bi = -1, bdd = 1e9; for (let i = 0; i < P.length; i++) { const a = P[i], c = P[(i + 1) % P.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 3) continue; const mx = (a[0] + c[0]) / 2, mz = (a[1] + c[1]) / 2, nr = nearRoad(mx, mz, r => r.type === 'car'); if (nr.r && nr.d < bdd) { bdd = nr.d; bi = i; } }
      if (bi >= 0) list = [bi]; }
    if (!list.length) continue;
    const taken = SPEC.get(b); if (taken) list = list.filter(i => !taken.has(i)); if (!list.length) continue;
    const ord = A2 > 0 ? list.slice().sort((u, v) => v - u) : list.slice().sort((u, v) => u - v);
    const lens = ord.map(i => Math.hypot(P[(i + 1) % P.length][0] - P[i][0], P[(i + 1) % P.length][1] - P[i][1])), Lt = lens.reduce((u, v) => u + v, 0);
    const edges = taken || new Map(); let acc = 0; ord.forEach((i, k) => { edges.set(i, { F, Lt, u0: acc / Lt, u1: (acc + lens[k]) / Lt }); acc += lens[k]; });
    SPEC.set(b, edges); G.fachadasOK = (G.fachadasOK || 0) + 1; for (const i of ord) SPEC_SEGS.push({ b, a: P[i], c: P[(i + 1) % P.length] }); (G.specDbg = G.specDbg || {})[F.id] = { b, list };
  }
  if (typeof centroPon === 'function') centroPon(SPEC, SPEC_SEGS, poiOf);   // casco antigo (centro.js)
  const tenis = AREAS.filter(a => a.t === 'pitch' && a.sp === 'tennis').map(a => a.p);
  const onTennis = (P, cx, cz) => tenis.some(q => { const [a, b] = polyCentroid(q); return inPoly(cx, cz, q) || inPoly(a, b, P); });
  const alturaDe = b => { const lv = b.lv || (b.b === 'church' || b.b === 'chapel' ? 3 : b.b === 'industrial' || b.b === 'retail' ? 2 : b.b === 'apartments' ? 5 : 3);
    let H = b.h || (b.b === 'church' ? 14 : 3.6 + Math.max(0, lv - 1) * 3.1);
    if (b.mh) { const tol = Math.max(2.5, H * 0.25); H = clamp(b.mh, H - tol, H + tol); } // altura medida co LiDAR
    return { lv, H }; };
  // casa pegada nun punto (medianeiras): grella de 30 m; devolve ata que altura tapa
  const VEC = new Map(); for (const b of OSM.bldgs) { if (b.p.length < 3 || b.modelo || b.b === 'roof' || b.b === 'ruins') continue; const bb = polyBox(b.p); for (let i = Math.floor(bb.x0 / 30); i <= Math.floor(bb.x1 / 30); i++) for (let j = Math.floor(bb.z0 / 30); j <= Math.floor(bb.z1 / 30); j++) { const k = i * 1e4 + j; let l = VEC.get(k); if (!l) VEC.set(k, l = []); l.push([b, bb]); } }
  const teito = new Map(), pegada = (b0, x, z) => { for (const [b, q] of VEC.get(Math.floor(x / 30) * 1e4 + Math.floor(z / 30)) || []) if (b !== b0 && x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && inPoly(x, z, b.p)) { let t = teito.get(b); if (t === undefined) { let y = 1e9; for (const [u, v] of b.p) y = Math.min(y, terrainH(u, v)); const c = polyCentroid(b.p); teito.set(b, t = Math.max(0, y) + alturaDe(b).H + (typeof relW === 'function' ? relW(c[0], c[1]) : 0)); } return t; } return null; };
  let n0 = 0; yield 'centro'; for (const b of OSM.bldgs) {
    if (++n0 % 25 === 0) yield 'casas'; azar(b); const P = b.p; if (P.length < 3) continue;
    const [cx, cz] = polyCentroid(P);
    if (b.cat && enAbeledos(cx, cz)) _rng = ABEL.dado;   // estas casas non estaban: tiran doutro dado para non cambiar as demais
    if (OSM_SKIP.has(b.n)) continue;
    if (Math.hypot(cx - HILL.x, cz - HILL.z) < HILL.r0 + 3) continue;
    if (b.cat) {
      // edificios do Catastro: só se omiten se pisan un edificio feito a man (ou nas zonas que deben quedar baleiras)
      if ((G.keepEmpty || []).some(q => inPoly(cx, cz, q))) continue;
      if (onTennis(P, cx, cz)) continue;   // nas pistas de tenis non hai casas
      const forced = SPEC.has(b) && [...SPEC.get(b).values()].some(e => e.F.force);
      if (!forced && customCover(P) > 0.25) continue;
    } else if (reservedAt(cx, cz) || G.monumentZones.some(q => inPoly(cx, cz, q))) continue;
    if (b.b === 'roof' || b.b === 'ruins') continue;
    const { lv, H: H0 } = alturaDe(b); let H = H0;
    let y0 = 1e9; for (const [x, z] of P) y0 = Math.min(y0, terrainH(x, z)); y0 = Math.max(0, y0);
    // fachada propia: F.H fixa a altura, F.ref o punto de apoio común das casas pegadas, F.muro a cor das outras paredes
    const spF = SPEC.has(b) ? [...SPEC.get(b).values()][0].F : null; let [rx, rz] = spF && spF.ref || [cx, cz];
    if (spF && spF.H) H = spF.H; if (spF && spF.ref) y0 = Math.max(0, terrainH(rx, rz)) + (spF.alza || 0);
    // aspecto segundo o uso
    const use = b.use || (b.b === 'industrial' ? 3 : 0);
    const nave = use === 3 || (use === 0 && b.b === 'industrial'), alpendre = use === 2;
    let style = b.b === 'church' || b.b === 'chapel' || b.a === 'manor' || (b.y && b.y < 1930) ? 3 : nave ? 5 : RI(0, 6);
    if (use === 4) style = 5;                        // oficinas: fachada moderna
    if (use === 6) style = b.y && b.y < 1970 ? 3 : 1; // servizos públicos: pedra ou crema
    const LOOK = { colegio: B.colegio, pedra: B.stone, moderno: F[5], estacion: B.station };
    if (b.modelo || b.cat && G.foraModelo.some(q => inPoly(cx, cz, q))) continue;   // anacos que o modelo do Colexio xa inclúe (despois do azar, para non cambiar as demais casas)
    if (b.look === 'moderno') style = 5;
    const wallBatch = b.look && LOOK[b.look] ? LOOK[b.look] : b.b === 'church' || b.b === 'chapel' ? B.stone : F[style];
    const propia = !(b.look && LOOK[b.look]) && b.b !== 'church' && b.b !== 'chapel';   // casa montada con pezas (casas.js)
    if (nave) G.useStats.nave++; if (alpendre) G.useStats.alpendre++; if (use === 4) G.useStats.oficina++; if (use === 6) G.useStats.publico++;
    // baixos comerciais: comercio do Catastro, tendas de OSM ou rúas comerciais
    const poi = !nave && !alpendre ? poiOf.get(b) || null : null;
    let shopMode = null;
    if (b.look) shopMode = null; // edificio singular: sen baixos comerciais
    else if (poi) shopMode = SHOP_CAT(poi.t);
    else if (use === 4) shopMode = 'oficina';
    else if (use === 5) shopMode = 'tenda';
    else if (b.cat && use === 1 && lv >= 3) { const h = (Math.abs(Math.sin(cx * 12.9898 + cz * 78.233)) * 43758.5453) % 1; if (h < 0.8) shopMode = h < 0.12 ? 'bar' : h < 0.24 ? 'comida' : h < 0.34 ? 'moda' : h < 0.4 ? 'saude' : h < 0.46 ? 'taller' : 'tenda'; }
    const D = propia ? casaDeseno(b, cx, cz, H, use || (nave ? 3 : 0), style === 5 && !b.roof) : null, X = propia ? Object.assign(new CasaXeo(BF), { cx, cz }) : null;
    const shopOld0 = !!(b.y && b.y < 1950) || style === 3, shopOld = shopOld0 || D && (D.fam === 'soar' || D.fam === 'eclectica');
    // paredes, aresta a aresta (as que dan á rúa levan baixo comercial)
    let A2 = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) A2 += P[j][0] * P[i][1] - P[i][0] * P[j][1];
    const geo = { wall: { pos: [], uv: [], idx: [] }, plate: { pos: [], uv: [], idx: [] }, muro: { pos: [], uv: [], idx: [] } };
    const spB = SPEC.get(b), specG = new Map();
    const quad = (g, a, c, yA, yB, u0, u1, vA, vB) => { const v = g.pos.length / 3; g.pos.push(a[0], yA, a[1], c[0], yA, c[1], c[0], yB, c[1], a[0], yB, a[1]); g.uv.push(u0, vA, u1, vA, u1, vB, u0, vB); g.idx.push(v, v + 1, v + 2, v, v + 2, v + 3); };
    const toGeo = g => { const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3)); w.setAttribute('uv', new THREE.Float32BufferAttribute(g.uv, 2)); w.setIndex(g.idx); w.computeVertexNormals(); return typeof relRigid === 'function' ? relRigid(w, rx, rz) : w; };
    let acc = 0, bestL = 0, signEdge = null, nTendas = 0;
    // vivendas: planta baixa de granito con portal na fachada que dá á rúa (ou na máis longa)
    const resid = !nave && !alpendre && !b.look && b.b !== 'church' && b.b !== 'chapel' && use !== 6;
    let doorI = -1;
    if (resid) { let best = -1; for (let i = 0; i < P.length; i++) { let a = P[i], c = P[(i + 1) % P.length]; if (A2 > 0) { const t = a; a = c; c = t; } const dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz); if (L < 2.2) continue;
      const px = (a[0] + c[0]) / 2 - dz / L * 3, pz = (a[1] + c[1]) / 2 + dx / L * 3, sc = L + (inStreet(px, pz, 1) || inRoad(px, pz, 1, true) ? 1000 : 0); if (sc > best) { best = sc; doorI = i; } } }
    // portais reais do Catastro: a porta vai onde está o portal e leva o seu número
    const doors = new Map(); let parcelNum = null;
    if (resid && ADR.length) {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      for (const o of addrNear(x0 - 4, z0 - 4, x1 + 4, z1 + 4)) {
        if (o.e) { let bd = 3, bi = -1, bt = 0;
          for (let i = 0; i < P.length; i++) { let a = P[i], c = P[(i + 1) % P.length]; if (A2 > 0) { const t = a; a = c; c = t; } const dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz); if (L < 1.8) continue;
            const tr = ((o.x - a[0]) * dx + (o.z - a[1]) * dz) / (L * L); if (tr < -0.02 || tr > 1.02) continue; const d = Math.hypot(a[0] + dx * tr - o.x, a[1] + dz * tr - o.z); if (d < bd) { bd = d; bi = i; bt = clamp(tr, 0.9 / L, 1 - 0.9 / L); } }
          if (bi >= 0 && doors.size < 4) { o.used = true; if (!doors.has(bi)) doors.set(bi, []); doors.get(bi).push({ t: bt, n: o.n }); }
        } else if (!parcelNum && inPoly(o.x, o.z, P)) { o.used = true; parcelNum = o.n; }
      }
      if (doors.size) doorI = -1;
      else if (doorI >= 0) doors.set(doorI, [{ t: 0.5, n: parcelNum }]);
    } else if (doorI >= 0) doors.set(doorI, [{ t: 0.5, n: null }]);
    // relevo: o edificio queda ríxido (horizontal) á altura do punto (rx, rz): o centro, ou o bordo que mellor cadra co chan da porta; as paredes baixan ata o chan polo lado de embaixo
    if (propia && !spF) { [rx, rz] = casaApoio(P, cx, cz, doors, A2); X.cx = rx; X.cz = rz; }
    const wc = relW(rx, rz); let drop = 0, sobe = 0; for (const [x, z] of P) { drop = Math.max(drop, wc - relW(x, z)); sobe = Math.max(sobe, relW(x, z) - wc); }
    const yb = y0 - 2 - drop;
    if (D && b.cat && enAbeledos(cx, cz)) { shopMode = null; abelCasa(D, cx, cz); }
    if (D && b.paso) pasoCasa(D, b.paso);   // js/pasonivel.js
    for (let i = 0; i < P.length; i++) {
      let a = P[i], c = P[(i + 1) % P.length]; if (A2 > 0) { const t = a; a = c; c = t; } // percorrido horario: a cara frontal (esquerda) mira cara a fóra
      const dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz); if (L < 0.05) continue;
      const ox = -dz / L, oz = dx / L, mx = (a[0] + c[0]) / 2, mz = (a[1] + c[1]) / 2;
      const S = !spB && SPEC_SEGS.length ? underSpec(b, a, c) : null;
      if (S) {   // a fachada singular só tapa o seu anaco: o que sobra aos lados e por riba desta parede péchase liso (se non, a casa quedaba aberta)
        const e = [S.a, S.c].map(q => clamp(((q[0] - a[0]) * dx + (q[1] - a[1]) * dz) / L, 0, L)), u0 = Math.min(...e), u1 = Math.max(...e), f = [...SPEC.get(S.b).values()][0].F, Q = S.b.p, r = f.ref || polyCentroid(Q);
        let y1 = f.ref ? Math.max(0, terrainH(...r)) + (f.alza || 0) : Math.max(0, Math.min(...Q.map(q => terrainH(...q)))); y1 += (f.H || alturaDe(S.b).H) + relW(...r) - wc - 0.05;
        for (const [p, q, y] of [[0, u0, yb], [u0, u1, Math.max(yb, y1)], [u1, L, yb]]) { if (q - p < 0.15 || y > y0 + H - 0.05) continue; const A = [a[0] + dx * p / L, a[1] + dz * p / L], C = [a[0] + dx * q / L, a[1] + dz * q / L];
          if (propia) { X.marco(A, dx / L, dz / L, y0); casaMedianeira(X, D, q - p, H, y, y); } else quad(geo.wall, A, C, y, y0 + H, (acc + p) / FAC_TILE[0], (acc + q) / FAC_TILE[0], (y - y0) / FAC_TILE[1], H / FAC_TILE[1]); }
        acc += L; continue; }
      if (spB && spB.has(i)) { const sp = spB.get(i); let sg = specG.get(sp.F); if (!sg) specG.set(sp.F, sg = { pos: [], uv: [], idx: [], Lt: sp.Lt }); if (sp.F.centro) quad(sg, [a[0] + ox * 0.06, a[1] + oz * 0.06], [c[0] + ox * 0.06, c[1] + oz * 0.06], yb, y0, sp.u0, sp.u1, 0.001, 0.001); quad(sg, [a[0] + ox * 0.06, a[1] + oz * 0.06], [c[0] + ox * 0.06, c[1] + oz * 0.06], sp.F.centro ? y0 : yb, y0 + H, sp.u0, sp.u1, sp.F.centro ? 0 : (yb - y0) / (H + fachadaExtra(sp.F)), H / (H + fachadaExtra(sp.F)));
        (G.fachadaEdge = G.fachadaEdge || {})[sp.F.id] = { ax: a[0], az: a[1], ux: dx / L, uz: dz / L, ox, oz, L, mx, mz, door: L * 0.875, H, y0 };
        if (sp.F.relevo && sp.u0 === 0) sg.vol = fachadaRelevo(sp.F, sp.Lt, H, sg.E = { ax: a[0], az: a[1], ux: dx / L, uz: dz / L, ox, oz, y0 });
        acc += L; continue; }
      if (spF && spF.muro) { quad(geo.muro, a, c, yb, y0 + H, 0, L, yb - y0, H); acc += L; continue; }
      if (spF && spF.centro && b.medianeiras.has(i)) { const w = { pos: [], uv: [], idx: [] }; quad(w, a, c, yb, y0 + H, 0, L, 0, 1); G.scene && B.vcol.add(colorize(toGeo(w), spF.medianeira)); acc += L; continue; }
      let street = null; if (shopMode && L >= 2.5) { const pr = poi ? 6 : 3, px = mx + ox * pr, pz = mz + oz * pr; street = inStreet(px, pz, 1) || inRoad(px, pz, 1, true); if (street && !poi && use === 1 && !SHOP_STREETS.has(street.name)) street = null; }
      if (!propia) { quad(geo.wall, a, c, yb, y0 + H, acc / FAC_TILE[0], (acc + L) / FAC_TILE[0], (yb - y0) / FAC_TILE[1], H / FAC_TILE[1]); acc += L; continue; }
      X.marco(a, dx / L, dz / L, y0);
      const portas = doors.get(i) || [], w0 = typeof relW === 'function' ? relW(rx, rz) : 0;
      // parede contra outra casa: só se traballa o que asoma por riba
      const vec = portas.length || street ? [null] : (L < 1 ? [0.5] : [0.15, 0.5, 0.85]).map(t => pegada(b, a[0] + dx * t + ox * 0.6, a[1] + dz * t + oz * 0.6));
      if (vec.every(t => t !== null)) { casaMedianeira(X, D, L, H, yb, Math.min(...vec) - w0 - 0.4); acc += L; continue; }
      const tenda = !!street && H > 4.5, fronte = portas.length > 0 || tenda || facingOf(P, A2, i) > 0;
      if (tenda && L > bestL) { bestL = L; signEdge = { a, c, ox, oz, L }; }
      if (tenda) nTendas++;
      if (fronte) G.frontes.push({ a, c, ox, oz, L, y0, cx: rx, cz: rz, modo: tenda ? shopMode : null, poi: tenda ? poi : null });      // para js/rueiro.js
      for (const [u, num] of casaParede(X, D, L, H, { fronte, portas, tenda: tenda ? shopMode : null, poi, vello: shopOld, yb, terra: sobe > 0.6 ? u => relW(a[0] + dx * u / L + ox * 0.3, a[1] + dz * u / L + oz * 0.3) - wc : null, acTenda: Math.floor(cenHash(cx, cz, 299) * 4) })) { G.useStats_portas++;
        if (LBI.has(num)) { const [u0, u1, v0, v1] = plateUV(num), p = k => { const t = clamp(u + k, 0, L) / L; return [a[0] + dx * t + ox * 0.03, a[1] + dz * t + oz * 0.03]; }; quad(geo.plate, p(-0.2), p(0.2), y0 + 2.92, y0 + 3.12, u0, u1, v0, v1); G.useStats_numeros++; } }
      acc += L;
    }
    if (geo.wall.idx.length) wallBatch.add(toGeo(geo.wall));
    if (nTendas) { const k = shopMode + shopOld0; if (!gastado.has(k)) { gastado.add(k); gasta(TIRADAS[shopMode]); } if (shopMode === 'bar') G.useStats.bar++; else G.useStats.shop++; (G.useStats.cat = G.useStats.cat || {})[shopMode] = (G.useStats.cat[shopMode] || 0) + 1; }
    if (X && BF) BF.casa(rx, rz); else if (X && X.i.length) BC.add(relRigid(X.xeo(), rx, rz)); if (X && X.fi.length) BV.add(relRigid(X.xeoFerro(), rx, rz));
    if (geo.plate.idx.length) BP.add(toGeo(geo.plate));
    if (geo.muro.idx.length) { const m = new THREE.Mesh(toGeo(geo.muro), std({ color: new THREE.Color(spF.muro).convertSRGBToLinear(), roughness: 0.9 })); m.castShadow = m.receiveShadow = true; G.scene.add(m); }
    for (const [F, sg] of specG) { if (F.centro) { const g = toGeo(sg), v = sg.vol && (typeof relRigid === 'function' ? relRigid(sg.vol, rx, rz) : sg.vol), t = v ? mergeGeos([g, v]) : g; t.userData.noTess = true; centroMalla(F, sg, H, y0, t, rx, rz); continue; }
      let map; if (F.mapa) map = F.mapa; else if (F.img) { map = new THREE.TextureLoader().load(F.img); map.magFilter = THREE.NearestFilter; map.encoding = THREE.sRGBEncoding; map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping; } else map = fachadaTex(F, sg.Lt, H); if (F.tramos) F.mapa = map; let ge = toGeo(sg); if (sg.vol) { ge = mergeGeos([ge, typeof relRigid === 'function' ? relRigid(sg.vol, rx, rz) : sg.vol]); ge.userData.noTess = true; } const m = new THREE.Mesh(ge, std({ map, roughness: 0.8 })); m.castShadow = m.receiveShadow = true; G.scene.add(m); }
    // rótulo co nome do comercio (inventado, comercios.js)
    if (poi && signEdge) { const { a, c, ox, oz, L } = signEdge; const sx = (a[0] + c[0]) / 2 + ox * 0.08, sz = (a[1] + c[1]) / 2 + oz * 0.08; signs.push({ x: sx, z: sz, y: y0 + 3.35 + relW(rx, rz) - relW(sx, sz), yaw: Math.atan2(ox, oz), w: Math.min(L - 0.4, 4.2), text: (poi.n || POI_LABEL[poi.t]).toUpperCase().slice(0, 26), bar: POI_BAR.has(poi.t), t: poi.t }); G.useStats.poi++; }
    // tellado
    const sh = new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z)));
    let hip = b.roof && b !== CARUDE.casa.pedra && b !== CARUDE.casa.galerias ? hipRoofPoly(P, b.roof, b.rise, y0 + H) : null; if (hip && typeof relRigid === 'function') relRigid(hip, rx, rz);
    if (hip) { (nave || spF && spF.chapa ? B.flat : !enClara(cx, cz) && (b.look === 'pedra' || style === 3 && use !== 1) ? B.slate : B.tile).add(hip); G.useStats.hip = (G.useStats.hip || 0) + 1; }
    else {
    const rg = new THREE.ShapeGeometry(sh); rg.rotateX(-Math.PI / 2); rg.translate(0, y0 + H + 0.02, 0);
    const ru = rg.attributes.uv, rp = rg.attributes.position; for (let i = 0; i < ru.count; i++) ru.setXY(i, rp.getX(i) / 4, rp.getZ(i) / 4);
    if (typeof relRigid === 'function') relRigid(rg, rx, rz);
    (nave || b.b === 'industrial' || b.b === 'retail' || use === 4 || style === 5 || spF && (spF.terraza || b === CARUDE.casa.pedra || b === CARUDE.casa.galerias) ? B.flat : B.tile).add(rg);
    }
    const r = minRect(P);
    if (b.cat && polyArea(P) < r.w * r.d * 0.82 || b.cat && enAbeledos(cx, cz) || spF && spF.centro && polyArea(P) < r.w * r.d * 0.95) { // planta en L/U: colisión parede a parede para non invadir a rúa
      for (let i = 0; i < P.length; i++) { const a = P[i], c = P[(i + 1) % P.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.3) continue; addOBB((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, L / 2, 0.25, -Math.atan2(c[1] - a[1], c[0] - a[0]), H + 4, 'edif', y0 - 2); }
    } else addOBB(r.cx, r.cz, r.w / 2, r.d / 2, -r.ang, H + 2, b.b === 'church' ? 'igrexa' : 'edif', y0 - 2);
    G.buildingsList.push({ cx, cz, rx, rz, poly: P, H, y0, name: b.n, use, shop: shopMode, roof: b.roof, rise: b.rise, fam: D && D.fam });
    if (b.n) G.namedZones.push({ n: b.n, p: P });
  }
  azar();
  if (typeof centroFin === 'function') centroFin(G.scene);
  carudeTellados(B);
  casasCompacta(BC.build(G.scene)); if (BF) yield* BF.build(G.scene); BV.build(G.scene); BP.build(G.scene);
  // rótulos (unha soa textura atlas para todos)
  if (signs.length) {
    const per = 4, rows = Math.ceil(signs.length / per), cw = 1024, rh = 64, c = cnv(cw, rows * rh), x = c.getContext('2d');
    const cols = { pharmacy: ['#1f8a3a', '#ffffff'], bank: ['#1f3a8a', '#ffffff'] };
    signs.forEach((s, i) => { const X = (i % per) * 256, Y = Math.floor(i / per) * rh, [bg, fg] = cols[s.t] || (s.bar ? ['#5a1a1a', '#ffd98a'] : [pick(['#24425e', '#7a1f3d', '#2f5a3a', '#3a3a3a', '#8a5a1c']), '#f4f0e6']);
      x.fillStyle = bg; x.fillRect(X, Y, 256, rh); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(X, Y, 256, 3); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
      let fs = 34; x.font = `800 ${fs}px "Barlow Condensed", sans-serif`; while (x.measureText(s.text).width > 240 && fs > 14) { fs -= 2; x.font = `800 ${fs}px "Barlow Condensed", sans-serif`; } x.fillText(s.text, X + 128, Y + rh / 2 + 2); });
    const tex = toTex(c, false); tex.nitida = true; const mat = nightMat(std({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.6 }), 0.05, 0.7);
    const pos = [], uv = [], idx = [];
    signs.forEach((s, i) => { const u0 = (i % per) / per, u1 = u0 + 1 / per, v1 = 1 - Math.floor(i / per) / rows, v0 = v1 - 1 / rows, hw = s.w / 2, rx = Math.cos(s.yaw), rz = -Math.sin(s.yaw), v = pos.length / 3;
      pos.push(s.x - rx * hw, s.y - 0.24, s.z - rz * hw, s.x + rx * hw, s.y - 0.24, s.z + rz * hw, s.x + rx * hw, s.y + 0.24, s.z + rz * hw, s.x - rx * hw, s.y + 0.24, s.z - rz * hw);
      uv.push(u0, v0, u1, v0, u1, v1, u0, v1); idx.push(v, v + 1, v + 2, v, v + 2, v + 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    G.scene.add(new THREE.Mesh(g, mat));
  }
}

/* ---------- Edificios ao longo das rúas (onde OSM non ten plantas) ---------- */
const OLDTOWN = { x: -40, z: 290, r: 260 };
function buildFrontage(B, F, Q) {
  if (OSM.catastro) { G.nFrontage = 0; return; } // cos edificios do Catastro xa están todas as fachadas reais
  const density = Q === 'low' ? 0.55 : Q === 'med' ? 0.8 : 1;
  let n = 0;
  const lotOK = (cx, cz, hx, hz, rot) => {
    const c = Math.cos(rot), s = Math.sin(rot);
    const pts = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz], [0, -hz], [0, hz], [-hx, 0], [hx, 0], [0, 0]].map(([lx, lz]) => [cx + lx * c + lz * s, cz - lx * s + lz * c]);
    let hmin = 1e9, hmax = -1e9;
    for (const [x, z] of pts) {
      if (x < MAP.minX + 5 || x > MAP.maxX - 5 || z < MAP.minZ + 5 || z > MAP.maxZ - 5) return false;
      if (inStreet(x, z, 0.3) || inRoad(x, z, 0.6, true)) return false;
      if (riverDistRaw(x, z) < RIVER_HW + 4) return false;
      if (reservedAt(x, z)) return false;
      if (Math.hypot(x - HILL.x, z - HILL.z) < HILL.r0 + 12) return false;
      const h = terrainH(x, z); hmin = Math.min(hmin, h); hmax = Math.max(hmax, h);
    }
    if (hmax - hmin > 5) return false;
    if (G.monumentZones.some(q => pts.some(([x, z]) => inPoly(x, z, q)))) return false;
    return !obbOverlaps(cx, cz, hx, hz, rot, 0.15);
  };
  const roads = ROADS.filter(r => r.urban && (r.type === 'car' || r.type === 'ped') && !r.bridge && r.cls !== 'service' && r.len > 8);
  // as principais primeiro (fachadas continuas), logo as demais
  roads.sort((a, b) => (b.major - a.major) || (b.len - a.len));
  for (const r of roads) {
    const t0 = juncAt(r, 0).length > 1 ? endTrim(r, 0) : 0, t1 = juncAt(r, 1).length > 1 ? endTrim(r, 1) : 0;
    for (const side of [-1, 1]) {
      let s = t0 + RR(0.5, 3);
      while (s < r.len - t1 - 5) {
        const m = roadPoint(r, s), dOld = Math.hypot(m.x - OLDTOWN.x, m.z - OLDTOWN.z), old = dOld < OLDTOWN.r;
        const lw = old ? RR(6, 10) : RR(8, 15), dp = old ? RR(9, 14) : RR(11, 17);
        const p = roadPoint(r, s + lw / 2);
        const nx = -p.uz * side, nz = p.ux * side, fo = r.hw + r.sw + 0.35;
        const cx = p.x + nx * (fo + dp / 2), cz = p.z + nz * (fo + dp / 2), rot = Math.atan2(-p.uz, p.ux);
        if (R() < density && lotOK(cx, cz, lw / 2, dp / 2, rot)) {
          let floors, style;
          const station = Math.hypot(cx - 560, cz + 380) < 330;
          if (old) { floors = RI(2, 4); style = pick([3, 4, 4, 0, 1, 2]); }
          else if (r.major || station) { floors = RI(3, 6); if (R() < 0.15) floors = RI(6, 8); style = floors >= 6 ? pick([5, 1, 6, 0]) : RI(0, 6); }
          else { floors = isUrban(cx, cz) && dOld < 700 ? RI(2, 4) : RI(1, 3); style = RI(0, 6); }
          addBuildingRot(B, F, cx, cz, rot, lw, dp, { floors, style, noShop: floors <= 2 && !old && R() < 0.5 });
          n++;
          s += lw + (old ? 0 : R() < 0.25 ? RR(2, 7) : 0);
        } else s += 2;
      }
    }
  }
  G.nFrontage = n;
}

/* ---------- Vías do tren (OSM) ---------- */
function buildRailsOSM(B, scene, skipFn) {
  const sleepers = [], placas = new Batch(pasoPlacas(), { cast: false }), H = (x, z) => Math.max(terrainH(x, z), 0);   // nos cruces coas rúas: js/pasonivel.js
  for (const rl of OSM.rails) {
    // anaco a anaco, saltando a zona da estación (as vías da estación constrúense no seu marco)
    let cur = [];
    const flush = () => {
      if (cur.length > 1) {
        const bal = ribbon(cur, 3.2, { step: 4, vScale: 4, yFn: H, yOff: 0.12 }); viaCinta(bal, B, placas);
        for (const s of [-1, 1]) for (const l2 of viaFora(offsetLine(cur, s * 0.834))) B.rail.add(wallStrip(l2, 0.22, 0.36, (x, z) => H(x, z) - viaBaixa(x, z)));
        for (let i = 0; i < cur.length - 1; i++) { const a = cur[i], b = cur[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(b[0] - a[0], b[1] - a[1]); for (let t = 0; t < L; t += 0.9) { const x = lerp(a[0], b[0], t / L), z = lerp(a[1], b[1], t / L); if (foraD(x, z) < 300 && viaRua(x, z) > 0.3) sleepers.push([x, H(x, z) - viaBaixa(x, z), z, yaw]); } }
      }
      cur = [];
    };
    // máis aló dos montes xa non se ven: sen cortalas alí, subían polo ceo coma un fío escuro
    const lonxe = q => foraD(q[0], q[1]) > 330, bordo = (a, b) => { for (let i = 0; i < 12; i++) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (lonxe(m)) b = m; else a = m; } return a; };   // a dentro, b fóra
    let ant = null;
    for (const p of rl.p) {
      const f = lonxe(p); if (ant && f !== lonxe(ant)) { const m = f ? bordo(ant, p) : bordo(p, ant); if (!skipFn(m[0], m[1])) cur.push(m); if (f) flush(); }
      if (skipFn(p[0], p[1])) flush(); else if (!f) cur.push(p); ant = p;
    }
    flush();
  }
  placas.build(scene);
  if (sleepers.length > 90000) sleepers.length = 90000;
  const sm = new THREE.InstancedMesh(boxGeo(2.6, 0.14, 0.28), MAT.concrete, sleepers.length), o = new THREE.Object3D();
  sleepers.forEach(([x, y, z, yaw], i) => { o.position.set(x, y + 0.24, z); o.rotation.set(0, yaw, 0); o.updateMatrix(); sm.setMatrixAt(i, o.matrix); });
  sm.receiveShadow = true; scene.add(sm);
}

/* ---------- Farolas, aparcamento en liña, varandas do río ---------- */
function buildStreetProps(B, scene, Q) {
  const poles = [];
  for (const r of ROADS) {
    azar(r); if (r.type !== 'car' || !r.urban || r.cls === 'service' || r.bridge || r.name === 'Rúa da Costa da Pena' && !r.sw || r.sen) continue;
    let k = 0;
    for (let s = 8; s < r.len - 4; s += r.major ? 26 : 32, k++) {
      const side = k % 2 ? 1 : -1, off = r.hw + (r.sw > 0 ? Math.min(0.6, r.sw * 0.3) : 0.6); let p, nx, nz, x, z;
      for (const c of [0, 3, -3, 6, -6]) { p = roadPoint(r, s + c); nx = -p.uz * side; nz = p.ux * side; x = p.x + nx * off; z = p.z + nz * off; if (!viaPreto(x, z, 3.4)) break; }
      if (Math.hypot(x - PASO.illa[0], z - PASO.illa[1]) < 6) continue;   // alí están as farolas altas da Florida   // ningunha no medio da vía
      if (inRoad(x, z, -0.2) || r.glorieta || r.norte && SUAREZ.dentro(x, z) || r.name === 'Campo da Compañía' && TERRA.dentro(x, z) || CRUCE.dentro(x, z)) continue;
      const yaw = Math.atan2(-nx, -nz), y = terrainH(x, z) + (r.sw > 0 ? 0.16 : 0);
      poles.push([x, y, z, yaw]); G.lamps.push({ x: x + Math.sin(yaw) * 1.7, y: y + 7.4, z: z + Math.cos(yaw) * 1.7 });
      addCircCol(x, z, 0.2, 7, 'farola');
    }
    // aparcamento en liña nas rúas residenciais
    if (!r.major && !r.senAp && (r.hw0 >= 3 || r.glorieta) && r.len > 30) for (let s = 12; s < (r.len0 || r.len) - 12; s += RR(14, 40)) {   // len0: o longo de antes de partir a rúa, para gastar o mesmo azar
      const side = r.ow ? 1 : (R() < 0.5 ? -1 : 1), p = roadPoint(r, s), off = r.hw - 1.1;
      const x = p.x - p.uz * side * off, z = p.z + p.ux * side * off;
      if (s > r.len - 12 || r.hw < (r.ow ? 2.9 : 3.2) && r.hw < r.hw0 || bridgeAt(x, z) || juncAt(r, 0).length > 1 && s < 14 || juncAt(r, 1).length > 1 && s > r.len - 14 || r.glorieta) continue;
      G.parking.push({ x, z, yaw: Math.atan2(p.ux, p.uz) + (side > 0 ? Math.PI : 0) });
    }
  }
  azar();
  for (const [x, z] of (G.parkLampPts || [])) { poles.push([x, terrainH(x, z), z, 0, 'park']); G.lamps.push({ x, y: terrainH(x, z) + 4, z }); }
  const pole = mergeGeos([xform(new THREE.CylinderGeometry(0.08, 0.13, 8, 8), 0, 4, 0), xform(boxGeo(0.1, 0.1, 1.8), 0, 7.85, 0.9)]);
  const head = boxGeo(0.5, 0.18, 0.9); head.translate(0, 7.75, 1.7);
  const parkPole = mergeGeos([xform(new THREE.CylinderGeometry(0.07, 0.12, 3.6, 8), 0, 1.8, 0)]);
  const parkHead = new THREE.SphereGeometry(0.32, 12, 10); parkHead.translate(0, 3.9, 0);
  const sp = poles.filter(p => !p[4]), pp = poles.filter(p => p[4]);
  const mk = (geo, mat, list, shadow) => { if (!list.length) return; const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D(); list.forEach(([x, y, z, yaw], i) => { o.position.set(x, y, z); o.rotation.set(0, yaw, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = shadow; scene.add(m); };
  mk(pole, MAT.metalDark, sp, true); mk(head, MAT.lampHead, sp, false); const pc = pp.filter(p => inPoly(p[0], p[2], LM.parkPoly)), po = pp.filter(p => !pc.includes(p)), fv = farolVermello(); pc.forEach((p, i) => { p[3] = i * 1.1; });
  mk(parkPole, MAT.metalDark, po, true); mk(parkHead, MAT.lampHead, po, false); mk(fv.pe, fv.mat, pc, true); mk(fv.luz, MAT.lampHead, pc, false);
  // varanda de madeira nas beiras urbanas do río
  const posts = [];
  for (const s of [-1, 1]) {
    let prev = null;
    for (let i = 0; i < RIVER.length - 1; i++) {
      const a = RIVER[i], b2 = RIVER[i + 1], L = Math.hypot(b2[0] - a[0], b2[1] - a[1]) || 1, tx = (b2[0] - a[0]) / L, tz = (b2[1] - a[1]) / L, n = Math.ceil(L / 2.5);
      for (let k = 0; k < n; k++) {
        const f = k / n, cx = lerp(a[0], b2[0], f), cz = lerp(a[1], b2[1], f), hw = lerp(RIVER_W[i], RIVER_W[i + 1], f) + 0.8;
        const x = cx - tz * s * hw, z = cz + tx * s * hw;
        if (!isUrban(x, z) || x < MAP.minX + 4 || x > MAP.maxX - 4 || z < MAP.minZ || z > MAP.maxZ || bridgeAt(x, z) || REGATO.e(x, z) < 3.6 || BRIDGES.some(bb => Math.hypot(x - bb.x, z - bb.z) < bb.half + 2) || inRoad(x, z, 0.5, true) || reservedAt(x, z) && !AREAS.some(q => q.t === 'park' && inPoly(x, z, q.p))) { prev = null; continue; }
        const y = Math.max(0, terrainH(x, z));
        posts.push([x, y, z]);
        if (prev) { const L2 = Math.hypot(x - prev[0], z - prev[2]), yaw = Math.atan2(x - prev[0], z - prev[2]); if (L2 < 4) for (const h of [0.55, 1.0]) { const rl = boxGeo(0.07, 0.09, L2); xform(rl, (x + prev[0]) / 2, (y + prev[1]) / 2 + h, (z + prev[2]) / 2, yaw); B.wood.add(rl); } }
        prev = [x, y, z];
      }
    }
  }
  const pm = new THREE.InstancedMesh(boxGeo(0.12, 1.1, 0.12), MAT.wood, posts.length), o = new THREE.Object3D();
  posts.forEach(([x, y, z], i) => { o.position.set(x, y + 0.55, z); o.updateMatrix(); pm.setMatrixAt(i, o.matrix); }); pm.castShadow = true; scene.add(pm);
}
