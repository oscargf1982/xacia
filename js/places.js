'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · lugares e monumentos colocados no plano real
   (posicións e orientacións tiradas de OpenStreetMap)
   ========================================================== */
const LM = {}; // marcos (frames) e puntos clave
G.monumentZones = [];

function osmBldg(name) { return OSM.bldgs.find(b => b.n === name); }
function osmArea(name, t) { return AREAS.find(a => a.n === name && (!t || a.t === t)); }
function norm2(x, z) { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; }
/* une os anacos dunha rúa (mesmo nome) nunha soa polilínea */
function chainRoads(list) {
  const segs = list.map(r => r.pts.slice());
  if (!segs.length) return [];
  const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.5;
  let best = [];
  for (let st = 0; st < segs.length; st++) {
    const used = new Set([st]); let line = segs[st].slice(), grow = true;
    while (grow) {
      grow = false;
      for (let i = 0; i < segs.length; i++) {
        if (used.has(i)) continue; const s = segs[i];
        if (near(line[line.length - 1], s[0])) { line = line.concat(s.slice(1)); used.add(i); grow = true; }
        else if (near(line[line.length - 1], s[s.length - 1])) { line = line.concat(s.slice(0, -1).reverse()); used.add(i); grow = true; }
        else if (near(line[0], s[s.length - 1])) { line = s.slice(0, -1).concat(line); used.add(i); grow = true; }
        else if (near(line[0], s[0])) { line = s.slice(1).reverse().concat(line); used.add(i); grow = true; }
      }
    }
    const L = polyLen(line); if (L > polyLen(best)) best = line;
  }
  return best;
}
function polyLen(P) { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; }
/* percorrido parametrizado dunha polilínea */
function pathOf(P) {
  const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const len = cum[cum.length - 1];
  const at = s => { s = clamp(s, 0, len); let k = 1; while (k < P.length - 1 && cum[k] < s) k++; const a = P[k - 1], b = P[k], L = (cum[k] - cum[k - 1]) || 1, t = (s - cum[k - 1]) / L; return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, ux: (b[0] - a[0]) / L, uz: (b[1] - a[1]) / L }; };
  return { pts: P, len, cum, at };
}
function nearestOnPath(path, x, z) { let bs = 0, bd = 1e9; for (let s = 0; s <= path.len; s += 1) { const p = path.at(s), d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; bs = s; } } return { s: bs, d: bd }; }

function computeLandmarks() {
  // --- Colexio da Compañía (Escolapios): fachada cara á praza do Campo da Compañía ---
  {
    const b = osmBldg('Colexio da Nosa Señora da Antiga'), r = minRect(b.p);
    const pl = osmArea('Campo da Compañía', 'plaza'), pc = pl ? polyCentroid(pl.p) : [r.cx + 50, r.cz];
    const ux = Math.cos(r.w >= r.d ? r.ang : r.ang + Math.PI / 2), uz = Math.sin(r.w >= r.d ? r.ang : r.ang + Math.PI / 2);
    let nx = pc[0] - r.cx, nz = pc[1] - r.cz; const k = nx * ux + nz * uz; nx -= k * ux; nz -= k * uz; [nx, nz] = norm2(nx, nz);
    // axuste á planta real do Catastro: o modelo quedaba desprazado e xirado (mellor encaixe: xiro −4,5° e desprazamento 13, 7 m)
    const th = -4.5 * Math.PI / 180, mx = -337.49, mz = 675.75, px = r.cx - mx, pz = r.cz - mz;
    LM.comp = frameAt(-35, 188, mx + px * Math.cos(th) - pz * Math.sin(th) + 13, mz + px * Math.sin(th) + pz * Math.cos(th) + 7, Math.atan2(-nx, -nz) - th);
    // antigas coordenadas de deseño (marco anterior: +70, −41)
    LM.compOld = (x, z) => LM.comp.pt(x - 70, z + 41);
    pl.skip = true; reserve(pl.p, 'Campo da Compañía'); G.foraModelo = [frameRectPoly(LM.comp, -91, 160, 21, 212), frameRectPoly(LM.comp, -94, 205, -74, 243)]; G.foraHerba = [[-85, 164], [-83, 103], [-35, 107.4], [22, 110], [21, 164]].map(q => LM.comp.pt(...q));   // a explanada constrúea js/colexio.js
    G.semArbores = [[[-72, 77], [18, 77], [18, 108], [24, 108], [24, 132], [-88, 132], [-86, 98], [-72, 96]].map(q => LM.comp.pt(...q)), [[-108, 168], [-72, 168], [-72, 243], [-108, 243]].map(q => LM.comp.pt(...q))];
    G.monumentZones.push(frameRectPoly(LM.comp, -95, 125, 25, 214));
    G.namedZones.push({ n: 'Praza da Compañía', p: frameRectPoly(LM.comp, -95, 125, 25, 166) });
    G.namedZones.push({ n: 'Colexio da Compañía (Escolapios)', p: frameRectPoly(LM.comp, -95, 166, 25, 214) });
  }
  // --- Mosteiro de Santa Clara: igrexa mirando cara á Ponte Vella ---
  {
    const b = osmBldg('Convento das Clarisas'), C = polyCentroid(b.p);
    const pv = ROADS.find(r => r.name === 'A Ponte Vella'), ends = [pv.pts[0], pv.pts[pv.pts.length - 1]];
    const E = ends.reduce((a, e) => Math.hypot(e[0] - C[0], e[1] - C[1]) < Math.hypot(a[0] - C[0], a[1] - C[1]) ? e : a);
    const [nx, nz] = norm2(E[0] - C[0], E[1] - C[1]);
    LM.clara = frameAt(-57, -50, C[0], C[1], Math.atan2(nx, nz));
    G.namedZones.push({ n: 'Mosteiro de Santa Clara', p: b.p });
  }
  // --- Estación: edificio ao oeste das vías, o andén 1 diante ---
  {
    const b = osmBldg('Monforte de Lemos'), r = minRect(b.p), pl = osmArea('Andén 1', 'platform'), pc = pl ? polyCentroid(pl.p) : [r.cx + 20, r.cz];
    const ax = Math.cos(r.w >= r.d ? r.ang : r.ang + Math.PI / 2), az = Math.sin(r.w >= r.d ? r.ang : r.ang + Math.PI / 2);
    let nx = pc[0] - r.cx, nz = pc[1] - r.cz; const k = nx * ax + nz * az; nx -= k * ax; nz -= k * az; [nx, nz] = norm2(nx, nz);
    const rot = Math.atan2(-nz, nx); // local +x -> cara ás vías
    let F = frameAt(328, 0, r.cx, r.cz, rot);
    // axustar para que a vía 1 (local x = 348.5) quede sobre a liña principal real
    const [tx, tz] = F.pt(348.5, 0); let bd = 1e9, bp = null;
    for (let i = 0; i < TRAIN_PATH.length - 1; i++) { const a = TRAIN_PATH[i], c = TRAIN_PATH[i + 1], dx = c[0] - a[0], dz = c[1] - a[1], L2 = dx * dx + dz * dz || 1; let t = ((tx - a[0]) * dx + (tz - a[1]) * dz) / L2; t = clamp(t, 0, 1); const px = a[0] + dx * t, pz = a[1] + dz * t, d = Math.hypot(px - tx, pz - tz); if (d < bd) { bd = d; bp = [px, pz]; } }
    if (bp && bd < 30) { const lx = F.inv(bp[0], bp[1])[0], dl = lx - 348.5; F = makeFrame(F.ox + dl * nx, F.oz + dl * nz, rot); }
    LM.station = F;
    LM.stationOld = (x, z) => F.pt(x + 111, z + 228); // coordenadas antigas do xogo (marco −111, −228)
    G.monumentZones.push(frameRectPoly(F, 300, -200, 440, 200)); G.foraModelo.push(frameRectPoly(F, 319, -66, 336, 66));
    G.namedZones.push({ n: 'Estación de Monforte', p: frameRectPoly(F, 318, -96, 362, 96) });
    G.namedZones.push({ n: 'Praza da Estación', p: frameRectPoly(F, 300, -60, 321, 60) });
  }
  // --- Colexio Privado Ferroviario, na Rúa da Coruña ---
  {
    const b = osmBldg('Colexio Privado Ferroviario'), C = polyCentroid(b.p);
    const nr = nearRoad(C[0], C[1], r => r.name === 'Rúa da Coruña'), r = nr.r;
    let nx = C[0] - nr.px, nz = C[1] - nr.pz; [nx, nz] = norm2(nx, nz); // da rúa cara ao colexio
    const k = nx * nr.ux + nz * nr.uz; nx -= k * nr.ux; nz -= k * nr.uz; [nx, nz] = norm2(nx, nz);
    const d = r.hw + r.sw + 5.6; // a reixa queda na beira da beirarrúa
    LM.ferro = makeFrame(nr.px + nx * d, nr.pz + nz * d, Math.atan2(nx, nz));
    G.monumentZones.push(frameRectPoly(LM.ferro, -18, -5.5, 18, 17));
    G.namedZones.push({ n: 'Colexio Ferroviario', p: frameRectPoly(LM.ferro, -18, -5.5, 18, 17) });
  }
  // --- Gasolineira na Rúa do Doutor Casares: zona reservada (o modelo está en gasolineira.js, no marco LM.gasolineira) ---
  {
    // no Catastro: o anaco industrial dunha planta xusto despois da zapataría (Doutor Casares, beira dos pares), e a pista cara ao cruce
    const P0 = { p: [457, -497] };
    let nr = nearRoad(P0.p[0], P0.p[1], r => r.type === 'car' && r.name === 'Rúa do Doutor Casares'); if (!nr.r) nr = nearRoad(P0.p[0], P0.p[1], r => r.type === 'car' && r.cls !== 'service'); const r = nr.r;
    let nx = P0.p[0] - nr.px, nz = P0.p[1] - nr.pz; if (Math.hypot(nx, nz) < 0.5) { nx = -nr.uz; nz = nr.ux; } [nx, nz] = norm2(nx, nz);
    const d = r.hw + r.sw + 7.5, rot = Math.atan2(-nr.uz, nr.ux);
    let F = makeFrame(nr.px + nx * d, nr.pz + nz * d, rot);
    if (F.inv(nr.px, nr.pz)[1] > 0) F = makeFrame(F.ox, F.oz, rot + Math.PI); // a rúa queda en local −z
    LM.gas = F;
    G.monumentZones.push(frameRectPoly(F, -13, -6.5, 13, 11));
  }
  // --- Glorieta Pablo Iglesias: fonte de aceiro corten e escultura aos ferroviarios ---
  {
    const f = AREAS.find(a => a.t === 'fountain' && a.p[0][0] > 600); LM.stFountain = f ? minRect(f.p) : null;
    if (LM.stFountain) { const r = LM.stFountain; G.monumentZones.push([[r.cx - 6, r.cz - 6], [r.cx + 6, r.cz - 6], [r.cx + 6, r.cz + 6], [r.cx - 6, r.cz + 6]]); }
  }
  // --- Auditorio e Conservatorio Municipal Mestre Ibáñez (fronte ao CEIP Plurilingüe) ---
  {
    const b = osmBldg('Edificio Multiúsos de Monforte de Lemos'), C = polyCentroid(b.p);
    const nr = nearRoad(C[0], C[1], r => r.name === 'Rúa María Emilia Casas Baamonde' && r.type === 'car'), r = nr.r;
    let nx = C[0] - nr.px, nz = C[1] - nr.pz; const k = nx * nr.ux + nz * nr.uz; nx -= k * nr.ux; nz -= k * nr.uz; [nx, nz] = norm2(nx, nz);
    const d = r.hw + r.sw + 11.5;
    LM.cons = makeFrame(nr.px + nx * d, nr.pz + nz * d, Math.atan2(nx, nz));
    G.monumentZones.push(frameRectPoly(LM.cons, -31, -11.5, 31, 26));
    G.namedZones.push({ n: 'Auditorio e Conservatorio Mestre Ibáñez', p: frameRectPoly(LM.cons, -31, -11.5, 31, 26) });
  }
  // --- Club Fluvial (piscinas e pistas á beira do Cabe) ---
  if (typeof fluvialLandmarks === 'function') fluvialLandmarks();
  if (typeof arenalLandmarks === 'function') arenalLandmarks();
  if (typeof pulperiaLandmarks === 'function') pulperiaLandmarks();
  if (typeof prazaLandmarks === 'function') prazaLandmarks();
  if (typeof goyanesLandmarks === 'function') goyanesLandmarks();
  if (typeof concelloLandmarks === 'function') concelloLandmarks();
  if (typeof zonasLandmarks === 'function') zonasLandmarks(); if (typeof ceipLandmarks === 'function') ceipLandmarks();
  // --- Torre da Homenaxe e Mosteiro de San Vicente ---
  {
    const t = polyCentroid(osmBldg('Torre da Homenaxe').p), m = polyCentroid(osmBldg('Castelo de Monforte de Lemos').p);
    const lt = [-112, -160], lm = [-73 + 18, -152 + 15]; // centro aprox. do claustro no deseño
    const aw = Math.atan2(m[1] - t[1], m[0] - t[0]), al = Math.atan2(lm[1] - lt[1], lm[0] - lt[0]);
    LM.castle = frameAt(lt[0], lt[1], t[0], t[1], -(aw - al));
  }
  // --- Campo da Pinguela ---
  {
    const a = osmArea('Estadio da Pinguela', 'stadium'), r = minRect(a.p);
    let ang = r.w >= r.d ? r.ang : r.ang + Math.PI / 2;
    const tryF = an => frameAt(-195, 278, r.cx, r.cz, Math.atan2(-Math.sin(an), Math.cos(an)));
    // a porta (local −z) cara á rúa máis próxima
    const gate = F => { const [x, z] = F.pt(-195, 278 - 40); const nr = nearRoad(x, z, q => q.type === 'car'); return nr.r ? nr.d : 999; };
    const F1 = tryF(ang), F2 = tryF(ang + Math.PI);
    LM.ping = gate(F1) <= gate(F2) ? F1 : F2;
    G.monumentZones.push(frameRectPoly(LM.ping, -250, 240, -140, 316));
    G.namedZones.push({ n: 'Campo da Pinguela', p: a.p });
  }
  // --- Parque dos Condes: a gran fonte no punto máis amplo do parque ---
  {
    const a = osmArea('Parque dos Condes', 'park'); LM.parkPoly = a.p;
    const bb = polyBox(a.p); let best = null, bv = -1;
    const edgeD = (x, z) => { let m = 1e9; for (let i = 0, j = a.p.length - 1; i < a.p.length; j = i++) { const p = a.p[i], q = a.p[j], dx = q[0] - p[0], dz = q[1] - p[1], L2 = dx * dx + dz * dz || 1; let t = clamp(((x - p[0]) * dx + (z - p[1]) * dz) / L2, 0, 1); m = Math.min(m, Math.hypot(p[0] + dx * t - x, p[1] + dz * t - z)); } return m; };
    for (let x = bb.x0; x < bb.x1; x += 3) for (let z = bb.z0; z < bb.z1; z += 3) {
      if (!inPoly(x, z, a.p)) continue;
      const v = Math.min(edgeD(x, z), riverRaw(x, z) - 4, inStreet(x, z, 0) ? 0 : 99, nearRoad(x, z, q => q.type === 'path').d + 6);
      if (v > bv) { bv = v; best = [x, z]; }
    }
    // a fonte está no seu sitio real, xunto á rúa; o punto de antes segue contando para o azar do mundo e para o claro
    LM.parkV = { x: best[0], z: best[1] }; LM.parkC = { x: PRAZA.x, z: PRAZA.z };
    // claro de herba sen árbores ao nornoroeste da fonte: alí toca Sofía
    { const b = -20 * Math.PI / 180, C = LM.claro = makeFrame(best[0] + Math.sin(b) * 30, best[1] - Math.cos(b) * 30, 30 * Math.PI / 180);
      C.poly = frameRectPoly(C, -11.5, -6.5, 11.5, 6.5); (G.noTrees = G.noTrees || []).push(frameRectPoly(C, -14, -9, 14, 9)); }
    G.namedZones.push({ n: 'Parque dos Condes', p: a.p });
  }
  // --- Ponte Vella ---
  LM.vella = BRIDGES.find(b => b.type === 'vella');
  if (LM.vella) POZAS.push({ x: LM.vella.x, z: LM.vella.z, r: 42, h: 6.5 });
  for (const [x, z, h] of [[-135, 75, 5.8], [-213, 338, 5.6], [-300, 433, 5.4]]) POZAS.push({ x, z, r: 26, h });
  // --- Rúa do Cardeal (tramo peonil) ---
  LM.cardeal = pathOf(chainRoads(ROADS.filter(r => r.name === 'Rúa do Cardeal Rodrigo de Castro' && r.type === 'ped')));
  // --- Paseo do Malecón: tramo xunto ao río ata a Ponte Vella ---
  {
    const all = chainRoads(ROADS.filter(r => r.name === 'Paseo do Malecón' && r.type === 'car'));
    // conserva o tramo na beira entre z = 20 e a Praza do Doutor Goyanes
    let P = all.filter(p => p[1] > 10 && p[1] < 178);
    if (P.length < 2) P = all;
    if (P[0][1] > P[P.length - 1][1]) P.reverse();
    const path = pathOf(P), mid = path.at(path.len / 2), rn = riverNear(mid.x, mid.z);
    const side = ((rn.px - mid.x) * -mid.uz + (rn.pz - mid.z) * mid.ux) > 0 ? 1 : -1; // lado do río (+1 = esquerda)
    LM.malecon = { path, side, road: ROADS.find(r => r.name === 'Paseo do Malecón' && r.pts.some(p => Math.abs(p[1] - mid.z) < 30)) };
    // zona: entre a beira da rúa e o río
    const poly = [];
    for (let s = 0; s <= path.len; s += 4) { const p = path.at(s); poly.push([p.x - p.uz * side * 3.5, p.z + p.ux * side * 3.5]); }
    for (let s = path.len; s >= 0; s -= 4) { const p = path.at(s), r2 = riverNear(p.x, p.z), d = Math.max(6, Math.hypot(r2.px - p.x, r2.pz - p.z) - r2.hw); poly.push([p.x - p.uz * side * d, p.z + p.ux * side * d]); }
    LM.malecon.poly = poly; G.monumentZones.push(poly); G.namedZones.push({ n: 'Paseo do Malecón', p: poly });
  }
}

/* ---------- Pontes (en calquera ángulo) ---------- */
function buildRoadBridge(B, b) {
  const half = b.half, hw = b.hw;
  const g = boxGeo(hw * 2, 1.2, half * 2, [3, 3]); xform(g, 0, -0.58, 0); B.concrete.add(g);
  for (const s2 of [-1, 1]) {
    const p = boxGeo(0.25, 1.0, half * 2); xform(p, s2 * (hw - 0.2), 0.6, 0); B.metal.add(p);
    const k = boxGeo(0.5, 0.25, half * 2); xform(k, s2 * (hw - 0.2), 0.12, 0); B.concrete.add(k);
    addBoxCol(s2 * hw - 0.4, -half, s2 * hw + 0.4, half, 2, 'rail', -5);
  }
  const pil = boxGeo(hw * 1.6, 6, 2, [3, 3]); xform(pil, 0, -3.9, 0); B.concrete.add(pil);
}
function buildBridgesOSM(B, scene) {
  for (const b of BRIDGES) {
    if (b.pasarela) { const V = pasarelaLotes(B); inFrame(V, scene, b.x, b.z, b.rot, LB => buildPasarela(LB, { ...b, x: 0, z: 0, ux: 0, uz: 1 })); buildPasarelaPaseo(V, scene, b); V.pasMad.build(scene); V.pasLuz.build(scene); continue; }
    const lb = { dir: 'ns', x: 0, z: 0, c: 0, ux: 0, uz: 1, hw: b.hw, half: b.half, type: b.type };
    const fn = b.type === 'vella' ? buildPonteVella : b.type === 'wood' ? buildWoodBridge : b.type === 'parque' ? buildPonteParque : buildRoadBridge;
    const V = b.type === 'vella' ? vellaLotes(B) : b.type === 'parque' ? Object.assign({}, B, { lagoaPedra: lagoaPedra(), terraPonte: new Batch(std({ map: TEX.gravel, roughness: 1 }), { cast: false }), lousaPonte: new Batch(std({ map: TEX.stone, color: 0x8d9090, roughness: 0.8 })) }) : B;
    inFrame(V, scene, b.x, b.z, b.rot, LB => fn(LB, lb)); if (V !== B) for (const k in V) if (!B[k]) V[k].build(scene);
  }
}

/* ---------- Chan e montañas ---------- */
/* o chan do norte engádese detrás da malla cadrada de sempre, co mesmo paso e pegado ao seu bordo (rio.js le a grella por índice: non se toca).
   Remata á mesma distancia da vila ca o outro, para que o bordo non asome por riba dos montes */
function chanNorte(g, size, seg, cx0, cz0) {
  const c = size / seg, i0 = Math.floor((NORTE_BB.x0 - 360 - (cx0 - size / 2)) / c), nx = Math.ceil((NORTE_BB.x1 + 420 - (cx0 - size / 2)) / c) - i0, nz = Math.ceil((cz0 - size / 2 - NORTE_BB.z0 + 460) / c), a = g.attributes.position.array, b = a.length / 3;
  const P = [], N = [], U = [], I = Array.from(g.index.array);
  // os vértices que pasan do límite lévanse a el, para que o bordo saia liso
  const alen = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    let x = cx0 - size / 2 + (i0 + i) * c, z = cz0 - size / 2 - (nz - j) * c; const lim = 315 + clamp((nz - j) * c / 2, 0, 125), d = foraD(x, z); alen.push(d > lim);
    if (d > lim) { const qx = _fora.n ? _fora.x : clamp(x, MAP.minX, MAP.maxX), qz = _fora.n ? _fora.z : clamp(z, MAP.minZ, MAP.maxZ); x = qx + (x - qx) * lim / d; z = qz + (z - qz) * lim / d; }
    P.push(x - cx0, 0, z - cz0); N.push(0, 1, 0); U.push(0, 0); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i, o = b + k; if (alen[k] && alen[k + 1] && alen[k + nx + 1] && alen[k + nx + 2]) continue; const lo = (a, b) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 2] - P[b * 3 + 2]) > 4 * c; if (lo(k, k + nx + 2) || lo(k + 1, k + nx + 1) || lo(k, k + 1)) continue; /* onde o bordo dá un chimpo non se estira */ I.push(o, o + nx + 1, o + 1, o + nx + 1, o + nx + 2, o + 1); }
  const une = (v, l) => { const r = new Float32Array(v.length + l.length); r.set(v); r.set(l, v.length); return r; };
  G.chanNorte = { b, x0: cx0 - size / 2 + i0 * c, z0: cz0 - size / 2 - nz * c, c, n: nx + 1, m: nz + 1, ix: g.index.count };
  for (const [k, l, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2]]) g.setAttribute(k, new THREE.BufferAttribute(une(g.attributes[k].array, l), s)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1));
}
function* buildGround(scene, Q) {
  const cx0 = (MAP.minX + MAP.maxX) / 2, cz0 = (MAP.minZ + MAP.maxZ) / 2;
  const size = 3000, seg = Q === 'high' ? 460 : Q === 'med' ? 380 : 300;
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
  if (NORTE) chanNorte(g, size, seg, cx0, cz0);
  const p = g.attributes.position, uv = g.attributes.uv, col = new Float32Array(p.count * 3), hL = new Float32Array(p.count); G.groundGrid = { x0: cx0 - size / 2, z0: cz0 - size / 2, c: size / seg, n: seg + 1, norte: G.chanNorte };
  for (let i = 0; i < p.count; i++) {
    if (i % 16000 === 15999) yield 'chan';
    const x = p.getX(i) + cx0, z = p.getZ(i) + cz0; p.setX(i, x); p.setZ(i, z);
    MURALLA.off = true; const h = terrainH(x, z); MURALLA.off = false; p.setY(i, h); hL[i] = h;
    uv.setXY(i, x / 14, z / 14);
    let r = 1, gg = 1, b = 1;
    if (h > 3) { const t = clamp(h / 60, 0, 1); r = lerp(.9, .55, t); gg = lerp(.95, .7, t); b = lerp(.85, .55, t); }
    if (h < -0.5) { r = .75; gg = .68; b = .5; }
    if (isUrban(x, z) && h > -0.5 && h < 3) { r *= 0.92; gg *= 0.9; b *= 0.86; }
    const n = 0.9 + 0.2 * Math.max(0, noise2(x * 3, z * 3));
    col[i * 3] = r * n; col[i * 3 + 1] = gg * n; col[i * 3 + 2] = b * n;
  }
  yield 'chan cor'; yield* firmeBaixaChan(p, G.groundGrid); yield* firmeBaixaChan(p, G.chanNorte); yield 'chan baixo as rúas';
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('altura', new THREE.BufferAttribute(hL, 1));   // altura lóxica: di que parte é fondo do río
  g.computeVertexNormals(); yield 'chan normais'; fondoDoRio(MAT.grass); yield 'fondo do río';
  const m = new THREE.Mesh(g, MAT.grass); m.receiveShadow = true; scene.add(m);
  G.groundMesh = m;
  const mg = new THREE.CylinderGeometry(NORTE ? 2650 : 2300, NORTE ? 2650 : 2300, 1, 180, 6, true);
  const mp = mg.attributes.position, mc = new Float32Array(mp.count * 3);
  for (let i = 0; i < mp.count; i++) {
    const x = mp.getX(i), z = mp.getZ(i), a = Math.atan2(z, x), yN = mp.getY(i) + 0.5;
    let hh = 120 + 170 * Math.abs(Math.sin(a * 3) * Math.cos(a * 5 + 1)) + 50 * Math.sin(a * 17);
    if (NORTE) hh += 190 * Math.exp(-(((a - 2.2) / 0.16) ** 2));   // pecha o oco que deixa o corredor do tren xusto onde se pon o sol
    mp.setY(i, yN < 0.01 ? -140 : yN * hh - 20);
    const s = 1 - yN * 0.25; mc[i * 3] = .36 * s; mc[i * 3 + 1] = .45 * s; mc[i * 3 + 2] = .42 * s;
  }
  mg.setAttribute('color', new THREE.BufferAttribute(mc, 3)); mg.computeVertexNormals();
  const mm = new THREE.Mesh(mg, std({ vertexColors: true, roughness: 1, side: THREE.BackSide }));
  mm.position.set(150, 0, -350); mm.userData.vivo = true; G.montes = mm; scene.add(mm);      // cara ao norte van coa cámara (ribasCada)
}

/* ---------- Rúa do Cardeal: bares e terrazas ao longo do tramo peonil real ---------- */
function* buildCardealOSM(B, F, scene) {
  const P = LM.cardeal; if (!P.len) return;
  const hw = 3.5, front = hw + 0.35;
  let bi = 0;
  const tables = [], chairs = [], umbrellas = [], barrels = [], awnings = [];
  // a rúa é ancha: os edificios son só os do Catastro. Mídese a que distancia do eixo está cada fachada
  const facade = (x, z, nx, nz) => { let best = 99; for (const b of OSM.bldgs) { if (!b.cat) continue; const Q = b.p; let bx = 1e9, bz = 1e9; for (const q of Q) { bx = Math.min(bx, Math.abs(q[0] - x)); bz = Math.min(bz, Math.abs(q[1] - z)); } if (bx > 40 || bz > 40) continue;
    for (let i = 0; i < Q.length; i++) { const a = Q[i], c = Q[(i + 1) % Q.length], ex = c[0] - a[0], ez = c[1] - a[1], den = nx * ez - nz * ex; if (Math.abs(den) < 1e-6) continue; const t = ((a[0] - x) * ez - (a[1] - z) * ex) / den, u = ((a[0] - x) * nz - (a[1] - z) * nx) / den; if (t > 0 && t < best && u >= 0 && u <= 1) best = t; } } return best; };
  // pavimento de beirarrúa a beirarrúa (lousas de granito ata as fachadas)
  { const lo = new Batch(centroMat(), { cast: false }); centroLousar(P, lo, 13); lo.build(scene); } yield 'lousas';
  // un bar por casa: escóllense casas da rúa sen outro comercio
  const casas = centroPlano().filter(q => q.rua === 'Rúa do Cardeal Rodrigo de Castro' && q.L > 5 && q.L < 26 && !FACHADAS.some(F => F.at && Math.hypot(F.at[0] - q.m[0], F.at[1] - q.m[1]) < 8) && !COMERCIOS.some(c => Math.hypot(c[2] - q.m[0], c[3] - q.m[1]) < 6 && !POI_BAR.has(c[0])));
  casas.forEach(q => { let bd = 1e9; for (let s = 0; s <= P.len; s += 1) { const p = P.at(s), d = Math.hypot(p.x - q.m[0], p.z - q.m[1]); if (d < bd) { bd = d; q.s = s; q.lado = (q.m[0] - p.x) * -p.uz + (q.m[1] - p.z) * p.ux > 0 ? 1 : -1; } } }); casas.sort((u, v) => u.s - v.s);
  for (const side of [-1, 1]) {
    let ultimo = -9;
    for (const casa of casas) {
      if (casa.lado !== side || casa.s < 6 || casa.s > P.len - 8 || casa.s - ultimo < 13) continue;
      if (bi >= BAR_NAMES.length) break;
      const lw = Math.min(12, casa.L - 0.4), p = P.at(casa.s), nx = -casa.o[0], nz = -casa.o[1], d = Math.hypot(casa.m[0] - p.x, casa.m[1] - p.z);   // n mira cara á parede
      {
        casa.bar = true; ultimo = casa.s;
        const name = BAR_NAMES[bi], col = BAR_COLORS[bi]; bi++;
        const fx = casa.m[0] - nx * 0.2, fz = casa.m[1] - nz * 0.2, yaw = Math.atan2(-nx, -nz), y = terrainH(fx, fz);
        const tex = textTex(name.toUpperCase(), { w: 512, h: 72, bg: '#17130f', fg: '#f3e4bd', size: 44, border: '#8a7442', font: 'Georgia, serif' });
        const sm = nightMat(std({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.4, roughness: 0.5 }), 0.25, 1.6);
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(lw - 0.6, 5), 0.62), sm);
        sign.position.set(fx - nx * 0.03, y + 3.3, fz - nz * 0.03); sign.rotation.y = yaw; scene.add(sign);
        awnings.push({ x: fx - nx * 0.9, z: fz - nz * 0.9, y, w: lw - 1.2, yaw, col });
        // terraza: dúas ou tres mesas diante do local, deixando libre o centro da rúa
        const nT = d > 8 ? 3 : 2, td = Math.max(2.4, d - 2.6);
        for (let k = 0; k < nT; k++) {
          const off = (k - (nT - 1) / 2) * 2.6, q = P.at(casa.s + off), tx = q.x - q.uz * side * td, tz = q.z + q.ux * side * td, ty = terrainH(tx, tz);
          if (R() < 0.3) {
            barrels.push([tx, ty, tz]);
            G.seats.push({ x: tx + q.ux * 0.75, z: tz + q.uz * 0.75, yaw: Math.atan2(-q.ux, -q.uz), y: ty, stand: true });
            G.seats.push({ x: tx - q.ux * 0.75, z: tz - q.uz * 0.75, yaw: Math.atan2(q.ux, q.uz), y: ty, stand: true });
          } else {
            tables.push([tx, ty, tz]); if (k % 2 === 0) umbrellas.push([tx, ty, tz, col]);
            for (const [ox, oz] of [[q.ux, q.uz], [-q.ux, -q.uz], [-q.uz, q.ux], [q.uz, -q.ux]]) { const sx = tx + ox * 0.8, sz = tz + oz * 0.8, ya = Math.atan2(-ox, -oz); chairs.push([sx, ty, sz, ya + Math.PI]); if (R() < 0.7) G.seats.push({ x: sx, z: sz, yaw: ya, y: ty, sit: true }); }
          }
          addCircCol(tx, tz, 0.7, 1.2, 'mesa', -1);
        }
        G.bars.push({ name, color: col, door: { x: fx - nx * 1.6, z: fz - nz * 1.6 }, side });
      }
    }
  }
  const inst = (geo, mat, list, fn) => { if (!list.length) return; const m = new THREE.InstancedMesh(geo, mat, list.length); const o = new THREE.Object3D(); list.forEach((it, i) => { fn(o, it); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; };
  const tableG = mergeGeos([xform(new THREE.CylinderGeometry(0.45, 0.45, 0.04, 16), 0, 0.74, 0), xform(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 6), 0, 0.36, 0), xform(new THREE.CylinderGeometry(0.25, 0.25, 0.03, 12), 0, 0.02, 0)]);
  inst(tableG, MAT.metal, tables, (o, [x, y, z]) => { o.position.set(x, y + 0.06, z); o.rotation.set(0, 0, 0); });
  const chairG = mergeGeos([xform(boxGeo(0.42, 0.04, 0.42), 0, 0.45, 0), xform(boxGeo(0.42, 0.42, 0.04), 0, 0.68, -0.2), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => xform(new THREE.CylinderGeometry(0.018, 0.018, 0.45, 5), a * 0.19, 0.22, b * 0.19))]);
  inst(chairG, MAT.metalDark, chairs, (o, [x, y, z, ya]) => { o.position.set(x, y + 0.06, z); o.rotation.set(0, ya, 0); });
  const barrelG = new THREE.CylinderGeometry(0.42, 0.42, 1.05, 16); barrelG.translate(0, 0.53, 0);
  inst(barrelG, MAT.wood, barrels, (o, [x, y, z]) => { o.position.set(x, y + 0.06, z); });
  for (const [x, y, z, col] of umbrellas) {
    const u = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.55, 8, 1, true), std({ color: new THREE.Color(col).lerp(new THREE.Color('#d9cfb8'), 0.9), roughness: 0.9, side: THREE.DoubleSide }));
    u.position.set(x, y + 2.45, z); u.castShadow = true; scene.add(u);
    const pp = boxGeo(0.05, 2.4, 0.05); xform(pp, x, y + 1.2, z); B.metal.add(pp);
  }
  for (const a of awnings) {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(a.w, 1.8), std({ color: new THREE.Color(['#7c1c26', '#6a1a22', '#c9b98a', '#1f4a36'][awnings.indexOf(a) % 4]).convertSRGBToLinear(), roughness: .95, side: THREE.DoubleSide }));
    g.position.set(a.x, a.y + 2.7, a.z); g.rotation.set(0, a.yaw, 0); g.rotateX(-1.2); g.castShadow = true; scene.add(g);
  }
  // festóns de luces que cruzan a rúa
  const bulbs = [], wire = [];
  for (let s = 9; s < P.len - 20; s += 15) {
    const p = P.at(s), q = P.at(s + 3.5), xa = p.x + p.uz * front, za = p.z - p.ux * front, xb = q.x - q.uz * front, zb = q.z + q.ux * front, y0 = terrainH(p.x, p.z) + 6.6;
    let prev = null;
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, x = lerp(xa, xb, t), zz = lerp(za, zb, t), y = y0 - Math.sin(t * Math.PI) * 1.1;
      if (prev) wire.push(prev[0], prev[1], prev[2], x, y, zz); prev = [x, y, zz];
      if (i > 0 && i < 14) bulbs.push([x, y - 0.12, zz]);
    }
  }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(wire, 3));
  scene.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x1a1a1a })));
  const bm = inst(new THREE.SphereGeometry(0.09, 8, 6), MAT.bulb, bulbs, (o, [x, y, z]) => o.position.set(x, y, z)); if (bm) bm.castShadow = false;
  G.cardealLights = bulbs.filter((_, i) => i % 13 === 6).map(([x, y, z]) => ({ x, y, z }));
  // placas co nome da rúa
  const plTex = textTex('Rúa do Cardeal', { w: 512, h: 128, bg: '#1f3f73', fg: '#f4f1e8', size: 66, border: '#f4f1e8', font: 'Barlow, sans-serif', weight: 600 });
  for (const [s, side] of [[3, -1], [P.len - 3, 1]]) { const p = P.at(s), nx = -p.uz * side, nz = p.ux * side, pl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.42), std({ map: plTex, roughness: .5 })); pl.position.set(p.x + nx * (front - 0.1), terrainH(p.x, p.z) + 4.3, p.z + nz * (front - 0.1)); pl.rotation.y = Math.atan2(-nx, -nz); scene.add(pl); }
  G.cardealPath = P;
}

/* ---------- Parque dos Condes ---------- */
function buildParkOSM(B, scene) {
  const P = LM.parkPoly, cx = LM.parkC.x, cz = LM.parkC.z, vx = LM.parkV.x, vz = LM.parkV.z;
  // a céspede xa a pon buildAreasOSM; aquí: fonte, anel, bancos, farolas, embarcadoiro
  buildGrandFountain(B, scene, cx, cz);
  buildPrazaFonte(B, scene, cx, cz);
  G.parkLampPts = G.parkLampPts || [];
  for (const [u, v] of PRAZA.farois) G.parkLampPts.push(PRAZA.pt(u, v));
  // farolas e bancos ao longo dos camiños do parque
  for (const r of ROADS) {
    if (r.type !== 'path') continue; const m = roadPoint(r, r.len / 2); if (!inPoly(m.x, m.z, P)) continue;
    for (let s = 6; s < r.len - 3; s += 22) { const p = roadPoint(r, s), x = p.x - p.uz * (r.hw + 0.8), z = p.z + p.ux * (r.hw + 0.8); if (inPoly(x, z, P) && Math.hypot(x - vx, z - vz) > 24 && !(LM.claro && inPoly(x, z, LM.claro.poly))) { const seco = LAGOA.e(x, z) > 4 && !bridgeAt(x, z) && !inPoly(x, z, PRAZA.zona); if (seco) G.parkLampPts.push([x, z]); if (R() < 0.5 && seco && LAGOA.e(x + p.ux * 3, z + p.uz * 3) > 3) bench(B, x + p.ux * 3, terrainH(x, z) + 0.03, z + p.uz * 3, Math.atan2(p.uz, -p.ux)); } }
  }
  // cartel de entrada xunto á rúa máis próxima
  {
    const nr = nearRoad(cx, cz, r => r.type === 'car' && r.urban); let bs = null, bd = 1e9;
    for (const q of P) { const n2 = nearRoad(q[0], q[1], r => r.type === 'car'); if (n2.r && n2.d < bd) { bd = n2.d; bs = q; } }
    if (bs) {
      const yaw = Math.atan2(cx - bs[0], cz - bs[1]) + Math.PI, x = bs[0] + Math.sin(yaw + Math.PI) * 2, z = bs[1] + Math.cos(yaw + Math.PI) * 2;
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.3), std({ map: textTex('PARQUE DOS CONDES', { w: 512, h: 112, bg: '#2a3a2a', fg: '#f1e6c8', size: 60, border: '#c9b98a' }), roughness: .7, side: THREE.DoubleSide }));
      sg.position.set(x, terrainH(x, z) + 3.2, z); sg.rotation.y = yaw; scene.add(sg);
      for (const s2 of [-1, 1]) { const px = x + Math.cos(yaw) * s2 * 3.4, pzz = z - Math.sin(yaw) * s2 * 3.4, p = boxGeo(0.5, 4, 0.5, [3, 3]); xform(p, px, terrainH(px, pzz) + 2, pzz); B.stone.add(p); addCircCol(px, pzz, 0.4, 4); }
      G.parkGate = { x: x + Math.sin(yaw + Math.PI) * 3, z: z + Math.cos(yaw + Math.PI) * 3 };
    }
  }
  // embarcadoiro (posición de OSM)
  {
    const ej = [-323, 467], rn = riverNear(ej[0], ej[1]); let nx = ej[0] - rn.px, nz = ej[1] - rn.pz; const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
    const bx = rn.px + nx * (rn.hw - 1.5), bz = rn.pz + nz * (rn.hw - 1.5), th = Math.atan2(nx, nz);
    inFrame(B, scene, bx, bz, th, (LB, g) => buildEmbarcadoiro(LB, g));
    G.jetty = { x: bx + Math.sin(th) * -1.0, z: bz + Math.cos(th) * -1.0 };
  }
  for (let i = 0; i < 600 && G.parkPoints.length < 70; i++) { const bb = polyBox(P), x = RR(bb.x0, bb.x1), z = RR(bb.z0, bb.z1); if (inPoly(x, z, P) && riverDistRaw(x, z) > RIVER_HW + 3 && Math.hypot(x - vx, z - vz) > 14.5 && !inStreet(x, z, 0.5) && !(LM.claro && inPoly(x, z, LM.claro.poly))) G.parkPoints.push([x, z]); }
  G.parkPoints = G.parkPoints.filter(([x, z]) => LAGOA.e(x, z) > 2.5 && Math.hypot(x - cx, z - cz) > 17.5);
  G.parkCenter = { x: cx, z: cz };
}

/* ---------- Árbores ---------- */
// ningunha árbore na calzada nin metida nun edificio
const TREE_EDIF = new Set(['torre', 'mosteiro', 'igrexa', 'colexio', 'clarisas', 'estacion', 'museo', 'ferroviario', 'conservatorio', 'edificio', 'hostal', 'hotel', 'concello', 'pabellon']);
function treeInBuilding(x, z, m) {
  if (!treeInBuilding.grid) {
    const g = treeInBuilding.grid = new Map();
    for (const b of G.buildingsList) { const bb = polyBox(b.poly);
      for (let i = Math.floor((bb.x0 - 3) / 32); i <= Math.floor((bb.x1 + 3) / 32); i++) for (let j = Math.floor((bb.z0 - 3) / 32); j <= Math.floor((bb.z1 + 3) / 32); j++) { const k = i + ',' + j; if (!g.has(k)) g.set(k, []); g.get(k).push(b.poly); } }
  }
  for (const P of treeInBuilding.grid.get(Math.floor(x / 32) + ',' + Math.floor(z / 32)) || []) {
    if (inPoly(x, z, P)) return true;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const ax = P[j][0], az = P[j][1], ex = P[i][0] - ax, ez = P[i][1] - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1), 0, 1);
      if (Math.hypot(x - ax - ex * t, z - az - ez * t) < m) return true;
    }
  }
  return (G.colGrid.get(x, z) || []).some(o => {
    if (!TREE_EDIF.has(o.tag)) return false;
    if (o.k === 'b') return x > o.x0 - m && x < o.x1 + m && z > o.z0 - m && z < o.z1 + m;
    if (o.k === 'o') { const [lx, lz] = obbLocal(o, x, z); return Math.abs(lx) < o.hx + m && Math.abs(lz) < o.hz + m; }
    return Math.hypot(x - o.x, z - o.z) < o.r + m;
  });
}
function treeBlocked(x, z, s = 1) { return !!inRoad(x, z, 0.6) || treeInBuilding(x, z, 1.6 * s); }
/* árbores da zona norte: parques, avenidas, campo e ladeiras de arredor, co seu propio azar */
function arboresNorte(trees, Q) {
  azar({ norte: 1 }); const k = Q === 'low' ? 0.4 : Q === 'med' ? 0.7 : 1, bb = NORTEV_BB, pon = (x, z, s, h) => { const t = [x, z, s]; if (h !== undefined) t.push(h); t.norte = 1; trees.push(t); };
  const libre = (x, z) => !(inStreet(x, z, 1.5) || inRoad(x, z, 1.5, true) || obbOverlaps(x, z, 1.5, 1.5, 0, 0) || inPoly(x, z, MUSEO.recinto) || AREAS.some(o => (o.t === 'pitch' || o.t === 'play' || o.t === 'parking') && inPoly(x, z, o.p)) || viaPreto(x, z, 4.5));
  for (const a of AREAS) if (a.norte === 1 && (a.t === 'park' || a.t === 'grass')) { const b = polyBox(a.p), n = polyArea(a.p) / 260; if (inPoly(...polyCentroid(a.p), MUSEO.recinto)) continue; for (let i = 0, q = 0; i < n * 4 && q < n; i++) { const x = RR(b.x0, b.x1), z = RR(b.z0, b.z1); if (inPoly(x, z, a.p) && libre(x, z)) { pon(x, z, RR(0.8, 1.2)); q++; } } }
  for (let i = 0, q = 0; i < 3000 && q < 420 * k; i++) { const x = RR(bb.x0, bb.x1), z = RR(bb.z0, -725); if (!inPoly(x, z, OSM.norteV) || isUrban(x, z) && R() < 0.85 || !libre(x, z) || reservedAt(x, z)) continue; pon(x, z, RR(0.8, 1.4)); q++; }
  for (let i = 0, q = 0; i < 2000 && q < 260 * k; i++) { const x = RR(bb.x0 - 260, bb.x1 + 260), z = RR(bb.z0 - 260, -740), d = foraD(x, z); if (d < 12 || d > 250 || viaPreto(x, z, 8) || inPoly(x, z, OSM.norteV)) continue; pon(x, z, RR(1.1, 1.9), terrainH(x, z)); q++; }
  for (const t of MUSEO.arbores) pon(...t);
  ribasArbores(trees, k, libre); azar();      // js/ribasaltas.js
}
/* ¿hai unha vía do norte a menos de m metros? */
function viaPreto(x, z, m) { return OSM.rails.some(r => { const P = r.p; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (Math.min(a[1], b[1]) - m > z || Math.max(a[1], b[1]) + m < z || Math.min(a[0], b[0]) - m > x || Math.max(a[0], b[0]) + m < x) continue; const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) < m) return true; } return false; }); }
function buildTrees(scene, Q) {
  treeInBuilding.grid = null;
  // rúas que se estreitaron despois (`folga`, metros por banda): as árbores bótanse coma se seguisen co ancho de antes, para que o resto da vila non cambie
  const folgas = ROADS.filter(r => r.folga), enRua = (x, z, m) => inStreet(x, z, m) || inRoad(x, z, m, true) || folgas.some(r => r.pts.some((q, i) => { if (!i) return false; const a = r.pts[i - 1], ux = q[0] - a[0], uz = q[1] - a[1], t = clamp(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz), 0, 1); return Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t) < r.hw + r.folga + m; }));
  const trees = [], marca = sitio => { for (const t of trees) if (!t.sitio) t.sitio = sitio; };   // cada sitio leva as súas especies (js/arbores.js)
  // parques e xardíns de OSM
  for (const a of AREAS) {
    if (a.t !== 'park' && a.t !== 'grass' && a.t !== 'cemetery' || a.norte) continue;
    const bb = polyBox(a.p), area = polyArea(a.p), n = Math.min(160, area / (a.t === 'park' ? 260 : 600));
    for (let i = 0, k = 0; i < n * 4 && k < n; i++) {
      const x = RR(bb.x0, bb.x1), z = RR(bb.z0, bb.z1);
      if (!inPoly(x, z, a.p) || riverDistRaw(x, z) < RIVER_HW + 5 || enRua(x, z, 1.5)) continue;
      if (LM.parkV && Math.hypot(x - LM.parkV.x, z - LM.parkV.z) < 30) continue;
      if ((G.noTrees || []).some(q => inPoly(x, z, q))) continue;
      if (AREAS.some(o => (o.t === 'pitch' || o.t === 'play' || o.t === 'parking') && inPoly(x, z, o.p))) continue;
      trees.push([x, z, RR(0.8, 1.25)]); k++;
    }
  }
  marca('parque'); for (const t of G.extraTrees || []) trees.push(t);
  marca('campo');
  // beiras do río
  for (const s of [-1, 1]) for (let i = OSM.rio0; i < RIVER.length - 1; i++) {
    const a = RIVER[i], b2 = RIVER[i + 1], L = Math.hypot(b2[0] - a[0], b2[1] - a[1]) || 1, tx = (b2[0] - a[0]) / L, tz = (b2[1] - a[1]) / L;
    for (let f = 0; f < L; f += 11) {
      const cx = a[0] + tx * f, cz = a[1] + tz * f, hw = lerp(RIVER_W[i], RIVER_W[i + 1], f / L) + RR(3, 6), x = cx - tz * s * hw, z = cz + tx * s * hw;
      if (x < MAP.minX || x > MAP.maxX || z < MAP.minZ || z > MAP.maxZ) continue;
      if (BRIDGES.some(b => Math.hypot(x - b.x, z - b.z) < b.half + 4) || enRua(x, z, 1.5) || obbOverlaps(x, z, 1, 1, 0, 0)) continue;
      if (LM.malecon && inPoly(x, z, LM.malecon.poly)) continue;
      if ((G.noTrees || []).some(q => inPoly(x, z, q))) continue;
      trees.push([x, z, RR(0.8, 1.25)]);
    }
  }
  marca('rio');
  // avenidas arboradas
  for (const r of ROADS) if (r.type === 'car' && r.major && r.urban && !r.bridge && !r.norte) for (let s = 10; s < r.len - 6; s += 16) {
    const p = roadPoint(r, s), side = (Math.floor(s / 16) % 2) ? 1 : -1, off = r.hw0 + Math.max(1.2, r.sw0 * 0.7), x = p.x - p.uz * side * off, z = p.z + p.ux * side * off;
    const bx = p.x - p.uz * side * (off + 4), bz = p.z + p.ux * side * (off + 4);
    if (!inRoad(x, z, 0.4) && !obbOverlaps(x, z, 0.8, 0.8, 0, 0) && !G.lamps.some(l => Math.abs(l.x - x) < 4 && Math.abs(l.z - z) < 4) && !G.monumentZones.some(q => inPoly(bx, bz, q))) trees.push([x, z, RR(0.7, 0.95)]);
  }
  marca('rua');
  // campo: arboredo e carballeiras alen do núcleo urbano
  const nOut = Q === 'low' ? 500 : Q === 'med' ? 900 : 1400;
  for (let i = 0, k = 0; i < nOut * 3 && k < nOut; i++) {
    const x = RR(MAP.minX + 10, MAP.maxX - 10), z = RR(MAP.minZ + 10, MAP.maxZ - 10);
    if (isUrban(x, z) && R() < 0.85) continue;
    if (riverDistRaw(x, z) < RIVER_HW + 3 || enRua(x, z, 2) || reservedAt(x, z) || obbOverlaps(x, z, 1.5, 1.5, 0, 0) || trainDist(x, z) < 8) continue;
    if (Math.hypot(x - HILL.x, z - HILL.z) < HILL.r1) continue;
    trees.push([x, z, RR(0.8, 1.4)]); k++;
  }
  for (let i = 0; i < (Q === 'low' ? 200 : 500); i++) { const a = R() * Math.PI * 2, d = RR(80, 380), x = (MAP.minX + MAP.maxX) / 2 + Math.cos(a) * ((MAP.maxX - MAP.minX) / 2 + d), z = (MAP.minZ + MAP.maxZ) / 2 + Math.sin(a) * ((MAP.maxZ - MAP.minZ) / 2 + d); if (trainDist(x, z) < 20 && z > -1002) continue; const h = terrainH(x, z), k = RR(1.2, 2); if (enRibas(x, z)) trees.push(Object.assign([x, z, k, h], { fora: true })); else if (foraD(x, z) > 2) trees.push([x, z, k, h]); }
  const nVila = trees.length; if (NORTE) arboresNorte(trees, Q); marca('campo');
  // unha árbore que tapa unha fachada propia trasládase ao oco que indique a fachada (F.arbore)
  if (typeof FACHADAS !== 'undefined') for (const F of FACHADAS) if (F.arbore) for (const t of trees) if (Math.hypot(t[0] - F.at[0], t[1] - F.at[1]) < F.arbore.r) { [t[0], t[1]] = F.arbore.a; break; }
  { const n = trees.length; let k = 0; let nV = 0; for (const t of trees) if (!(G.semArbores || []).some(q => inPoly(t[0], t[1], q)) && (t.fora || !treeBlocked(t[0], t[1], t[2]))) { trees[k++] = t; if (!t.norte) nV++; } trees.length = k; G.nTreesOff = n - k; trees.nV = nV; }
  lagoaArbores(trees); prazaArbores();
  const c = new THREE.Color();
  trees.forEach((t, i) => { const [x, z, s, h] = t; if (i === trees.nV) azar({ norte: 1 }); if (t.norte === 2 && trees[i - 1].norte !== 2) azar(t);
    const y = h !== undefined ? h : Math.max(0, terrainH(x, z)), xiro = R() * 6.28, alto = s * RR(0.9, 1.15), k = LAGOA.magnolios.has(t) ? 'magnolio' : t.tipo || arbEspecie(t.sitio, x, z);
    c.setHSL(RR(0.2, 0.3), RR(0.35, 0.55), RR(0.22, 0.34)).convertSRGBToLinear(); if (ARB_TON[k]) ARB_TON[k](c, cenHash(x, z, 5), cenHash(x, z, 6));
    if (t.fora || (G.ocosTarde || []).some(q => inPoly(x, z, q))) return;      // gasta as súas tiradas pero non se planta: así o resto da vila non cambia
    arbore(k, x, y, z, s, xiro, c, alto);
    if (h === undefined) addCircCol(x, z, 0.35 * s, 6, 'arbore');
  }); azar();
  const pines = G.hillPines.filter(([x, , z]) => !(G.semArbores || []).some(q => inPoly(x, z, q)) && !treeBlocked(x, z, 1)); G.nTreesOff += G.hillPines.length - pines.length; G.hillPines = pines;
  pines.forEach(([x, y, z]) => { const s = RR(0.8, 1.3); RR(-0.05, 0.05); ARB_TON.pineiro(c, cenHash(x, z, 5), cenHash(x, z, 6)); arbore('pineiro', x, y - 0.2, z, s, R() * 6, c); addCircCol(x, z, 0.4 * s, 8, 'pino'); });
  G.nTrees = trees.length;
}

/* ---------- datos de xogo dependentes do plano (chamado tras construír o mundo e o grafo) ---------- */
function roadSide(x, z, off = 1.2, filter = r => r.type === 'car' && r.cls !== 'service') {
  const nr = nearRoad(x, z, filter); if (!nr.r) return { x, z, yaw: 0 };
  const r = nr.r, side = nr.side, ux = nr.ux, uz = nr.uz, o = r.hw - off;
  return { x: nr.px - uz * side * o, z: nr.pz + ux * side * o, yaw: Math.atan2(ux, uz) + (side > 0 ? Math.PI : 0), road: r };
}
function onRoad(x, z) { const nr = nearRoad(x, z, r => r.type === 'car' && r.cls !== 'service'); return nr.r ? { x: nr.px, z: nr.pz } : { x, z }; }
function initPlaces() {
  const co = LM.compOld, so = LM.stationOld, V = LM.vella, cd = LM.cardeal, M = LM.malecon, pc = LM.parkC;
  G.stationStop = (([x, z]) => ({ x, z }))(LM.station.pt(348.5, 0));
  // a Xacia sae da poza, xunto á Ponte Vella
  G.startPos = { x: XA_START.x, z: XA_START.z, yaw: Math.PI };
  // parada de taxis diante da estación
  { const [a, b] = LM.station.pt(312, -22), [c, d] = LM.station.pt(312, -29); G.taxiStand = [{ x: a, z: b, yaw: LM.station.yaw(Math.PI) }, { x: c, z: d, yaw: LM.station.yaw(Math.PI) }]; }
  const vW = { x: V.x - V.ux * (V.half + 6), z: V.z - V.uz * (V.half + 6) }, vE = { x: V.x + V.ux * (V.half + 6), z: V.z + V.uz * (V.half + 6) };
  const stationFront = (([x, z]) => ({ x, z }))(LM.station.pt(300, 0));
  const pinguela = G.pinguela.gate, gate = G.castleOut || { x: HILL.x, z: HILL.z + 80 };
  const park = G.parkGate || pc, cdA = cd.at(4), cdB = cd.at(cd.len - 4), comp = (([x, z]) => ({ x, z }))(co(35, 82));
  const mal = M.path.at(M.path.len / 2);
  // menú: voo polos monumentos
  const cam = (px, pz, ph, lx, lz, lh, n) => ({ p: [px, Math.max(terrainH(px, pz), 0) + ph, pz], l: [lx, Math.max(terrainH(lx, lz), 0) + lh, lz], n });
  { const [a, b] = co(8, 83), [c, d] = co(35, 131); const [e, f] = co(35, 71), [g2, h] = co(35, 134); const [s1, s2] = so(179, -288), [s3, s4] = so(229, -218);
    TOUR = [
      cam(a, b, 9, c, d, 16, 'Colexio da Compañía'),
      cam(HILL.x + Math.sin(G.castleGate.yaw) * 120, HILL.z + Math.cos(G.castleGate.yaw) * 120, 22, HILL.x, HILL.z, 14, 'Castelo de San Vicente'),
      cam(V.x - V.uz * 32 + V.ux * 10, V.z + V.ux * 32 + V.uz * 10, 6, V.x, V.z, 2, 'Ponte Vella sobre o Cabe'),
      cam(cd.at(2).x, cd.at(2).z, 9, cd.at(60).x, cd.at(60).z, 4, 'Rúa do Cardeal'),
      cam(pc.x - 17, pc.z + 33, 12, pc.x, pc.z, 2, 'Parque dos Condes'),
      cam(mal.x - mal.uz * M.side * -20, mal.z + mal.ux * M.side * -20, 8, mal.x - mal.uz * M.side * 6, mal.z + mal.ux * M.side * 6, 2, 'Paseo do Malecón'),
      cam(e, f, 12, g2, h, 14, 'Colexio da Compañía'),
      cam(s1, s2, 14, s3, s4, 3, 'Estación de Monforte'),
    ]; }
  // etiquetas do mapa
  const mid = P => P.at(P.len / 2);
  G.mapLabels = [['CASTELO', HILL.x, HILL.z], ['PARQUE DOS CONDES', LM.parkV.x, LM.parkV.z + 30], ['MALECÓN', mal.x, mal.z], ['ESTACIÓN', stationFront.x - 40, stationFront.z], ['MUSEO DO FERROCARRIL', 1072, -1577], ['ROTONDA', 1229, -2025],
    ['RÚA DO CARDEAL', mid(cd).x + 30, mid(cd).z], ['COMPAÑÍA', comp.x - 60, comp.z], ['PONTE VELLA', V.x, V.z - 14], ['SANTA CLARA', LM.clara.ox - 30, LM.clara.oz], ['A PINGUELA', G.pinguela.x, G.pinguela.z],
    ['RÍO CABE', -40, -200], ['PRAZA DE ESPAÑA', 54, 255], ['HOSPITAL', -513, -311], ['CONCELLO', -315, 183], ['EMBARCADOIRO', G.jetty.x - 30, G.jetty.z]];
  // botóns do mapa
  const wp = { 'Castelo': gate, 'Ponte Vella': V, 'Rúa do Cardeal': mid(cd), 'Parque dos Condes': park, 'Estación': stationFront, 'Compañía': comp, 'A Pinguela': pinguela };
  document.querySelectorAll('[data-wp]').forEach(b => { const q = wp[b.dataset.lugar]; if (q) b.dataset.wp = q.x.toFixed(1) + ',' + q.z.toFixed(1); });
  // viaxe rápida
  const F = (n, d, p, yaw) => ({ n, d, x: p.x, z: p.z, yaw });
  const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
  const compP = (([x, z]) => ({ x, z }))(co(35, 100)), pkP = { x: pc.x + 0, z: pc.z }, pkStand = (([x, z]) => ({ x, z }))(PRAZA.pt(1352, 1122));
  const malP = (() => { const q = M.path.at(M.path.len * 0.5); return { x: q.x - q.uz * M.side * 5.5, z: q.z + q.ux * M.side * 5.5 }; })();
  const stationView = (([x, z]) => ({ x, z }))(LM.station.pt(303, 34)), stationDoor = (([x, z]) => ({ x, z }))(LM.station.pt(326, 0));   // chégase vendo a fachada enteira
  FT_DESTS.length = 0;
  FT_DESTS.push(
    F('Praza da Compañía', 'Colexio dos Escolapios', compP, LM.comp.yaw(0)),
    F('Castelo de San Vicente', 'Torre da Homenaxe e Mosteiro', G.castleGate, G.castleGate.yaw),
    F('Ponte Vella', 'Santa Clara e Praza Dr. Goyanes', vW, yawTo(vW, V)),
    F('Rúa do Cardeal', 'Bares e terrazas', cdA, yawTo(cdA, cd.at(20))),
    F('Paseo do Malecón', 'Plataneiros e varanda sobre o Cabe', malP, yawTo(malP, M.path.at(M.path.len * 0.5))),
    F('Parque dos Condes', 'A gran fonte', pkStand, yawTo(pkStand, pkP)),
    F('Campo da Pinguela', 'Campo de fútbol', pinguela, yawTo(pinguela, G.pinguela)),
    F('Estación de Monforte', 'Praza e andéns', stationView, yawTo(stationView, stationDoor)),
    F('Museo do Ferrocarril', 'Naves, xardín e tren pequeno', MUSEO.chegada, yawTo(MUSEO.chegada, MUSEO.porta)),
    F('Rotonda das Locomotoras', 'Ponte xiratoria do museo', MUSEO.miradoiro, yawTo(MUSEO.miradoiro, MUSEO.rotonda)),
    F('Camiño de Vilanova', 'Paseo a carón do río', VILA.chegada, VILA.chegada.yaw),
    F('Área recreativa de Ribasaltas', 'Mesas, sombra e o Cabe', RIBAS.chegada, yawTo(RIBAS.chegada, RIBAS.medio)),
  );
}
