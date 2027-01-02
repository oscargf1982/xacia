'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · construción da cidade
   ========================================================== */
const MAT = {};
G.nightMats = [];     // {mat, base, k}: emissiveIntensity = base + night*k
G.lamps = [];          // posicións de farolas (para luces dinámicas)
G.parking = [];        // prazas de aparcamento {x,z,yaw}
G.seats = [];          // asentos de terrazas {x,z,yaw,y}
G.bars = [];           // bares do Cardeal
G.bottles = [];        // coleccionables
G.parkPoints = [];     // puntos de paseo do parque
G.anims = [];          // obxectos animados (fonte, bandeira...)

function nightMat(mat, base, k) { G.nightMats.push({ mat, base, k }); return mat; }
function std(o) { return new THREE.MeshStandardMaterial(o); }

function makeMaterials(Q) {
  // polygonOffset dos chans: canto máis alto vai un, máis negativo. Ao revés, de lonxe vese o de abaixo e de preto o de arriba
  MAT.road = std({ map: TEX.road, normalMap: TEX.asphaltN, roughness: 0.9, metalness: 0 });
  MAT.asphRoad = std({ map: TEX.asphaltPlain, normalMap: TEX.asphaltN, roughness: 0.9 });
  MAT.paving = std({ map: TEX.sidewalk, normalMap: TEX.sidewalkN, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  MAT.curb = std({ color: 0x9a968d, roughness: 0.8 });
  MAT.asphalt = std({ map: TEX.asphaltPlain, normalMap: TEX.asphaltN, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  MAT.sidewalk = std({ map: TEX.sidewalk, normalMap: TEX.sidewalkN, roughness: 0.85 });
  MAT.cobble = std({ map: TEX.cobble, normalMap: TEX.cobbleN, roughness: 0.75, normalScale: new THREE.Vector2(1.2, 1.2) });
  MAT.grass = std({ map: TEX.grass, normalMap: TEX.grassN, roughness: 1, vertexColors: true });
  MAT.parkGrass = std({ map: TEX.grass, normalMap: TEX.grassN, roughness: 1, color: 0xb8e09a, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  MAT.gravel = std({ map: TEX.gravel, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -1.5 });
  MAT.stone = std({ map: TEX.stone, normalMap: TEX.stoneN, roughness: 0.88 });
  MAT.tile = std({ map: TEX.tile, normalMap: TEX.tileN, roughness: 0.8 });
  MAT.slate = std({ map: TEX.slate, roughness: 0.55, metalness: 0.15 });
  MAT.flatRoof = std({ color: 0x6d6a66, roughness: 0.95 });
  MAT.facades = TEX.facades.map(f => nightMat(std({ map: f.map, normalMap: f.normal, emissiveMap: f.emissive, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.82 }), 0, 1.15));
  MAT.shop = nightMat(std({ map: TEX.shops.map, emissiveMap: TEX.shops.emissive, emissive: 0xffffff, roughness: 0.6 }), 0.05, 1.1);
  MAT.bar = nightMat(std({ map: TEX.bars.map, emissiveMap: TEX.bars.emissive, emissive: 0xffffff, roughness: 0.6 }), 0.35, 1.3);
  MAT.station = nightMat(std({ map: TEX.estacion.map, emissiveMap: TEX.estacion.emissive, emissive: 0xffffff, roughness: 0.8 }), 0, 1.1);
  MAT.colegio = nightMat(std({ map: TEX.colegio.map, normalMap: TEX.colegio.normal, emissiveMap: TEX.colegio.emissive, emissive: 0xffffff, roughness: 0.85 }), 0, 0.7);
  MAT.metalDark = std({ color: 0x2b2e33, roughness: 0.45, metalness: 0.7 });
  MAT.metal = std({ color: 0x9aa0a6, roughness: 0.3, metalness: 0.9 });
  MAT.rail = std({ color: 0x8a8580, roughness: 0.35, metalness: 0.9 });
  MAT.wood = std({ color: 0x6b4a2e, roughness: 0.8 });
  MAT.white = std({ color: 0xf2f0ea, roughness: 0.6 });
  MAT.concrete = std({ color: 0xa8a49b, roughness: 0.95 });
  MAT.ballast = std({ map: TEX.gravel, color: 0x6e6a64, roughness: 1 });
  MAT.lampHead = nightMat(std({ color: 0xfff1d0, emissive: 0xffc77a, emissiveIntensity: 0.1, roughness: 0.4 }), 0.05, 3.2);
  MAT.bulb = nightMat(std({ color: 0xfff1c4, emissive: 0xffd08a, emissiveIntensity: 0.2, roughness: 0.4 }), 0.25, 4);
  MAT.bronze = std({ color: 0x4f5a40, roughness: 0.45, metalness: 0.85 });
  MAT.canvas = std({ color: 0xffffff, roughness: 0.9, side: THREE.DoubleSide, vertexColors: false });
  MAT.water = std({ color: 0x26423c, roughness: 0.06, metalness: 0.25, normalMap: TEX.waterN, normalScale: new THREE.Vector2(0.35, 0.35), transparent: true, opacity: 0.92 });
  MAT.waterJet = std({ color: 0xcfe8f0, roughness: 0.1, transparent: true, opacity: 0.55 });
  MAT.glassDark = std({ color: 0x1b2228, roughness: 0.08, metalness: 0.6 });
  MAT.vertexCol = std({ vertexColors: true, roughness: 0.8 });
  const all = Object.values(MAT).flat(); for (const m of all) if (m && m.isMaterial && m !== MAT.water) m.envMapIntensity = 0.35;
}

/* ---------- Cinta que segue o chan ---------- */
function ribbon(pts, w, { step = 4, vScale = 12, yFn = null, yOff = 0.03, closed = false, miter = false } = {}) {
  // reamostraxe da polilínea
  const S = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / step));
    for (let k = 0; k < n; k++) S.push([lerp(ax, bx, k / n), lerp(az, bz, k / n)]);
  }
  S.push(pts[pts.length - 1]);
  const P = [], U = [], I = []; let acc = 0;
  for (let i = 0; i < S.length; i++) {
    const p = S[i], a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)];
    let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    let nx = -tz, nz = tx;
    if (miter && i > 0 && i < S.length - 1) { const l1 = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, k = 1 / Math.max(0.6, ((p[0] - a[0]) * tx + (p[1] - a[1]) * tz) / l1); nx *= k; nz *= k; }   // nas curvas non perde ancho
    if (i > 0) acc += Math.hypot(p[0] - S[i - 1][0], p[1] - S[i - 1][1]);
    for (const s of [-1, 1]) {
      const x = p[0] + nx * w / 2 * s, z = p[1] + nz * w / 2 * s;
      const y = (yFn ? yFn(x, z) : 0) + yOff;
      P.push(x, y, z); U.push(s < 0 ? 0 : 1, acc / vScale);
    }
    if (i > 0) { const o = (i - 1) * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I); g.computeVertexNormals();
  return g;
}
const surfY = (x, z) => { const b = bridgeAt(x, z); if (b) return bridgeDeck(b, x, z); return Math.max(terrainH(x, z), 0); };

/* ======================================================== */
/* a vila vaise erguendo a treitos: cada yield é un sitio onde a pantalla de carga pode respirar. A orde non se toca:
   as tiradas do azar van encadeadas, e se cambiase mudarían as casas e as árbores de toda a vila */
function* buildWorld(scene, Q) {
  makeMaterials(Q); yield 'materiais';
  const B = {
    road: new Batch(MAT.road, { cast: false }), asphRoad: new Batch(MAT.asphRoad, { cast: false }), asphalt: new Batch(MAT.asphalt, { cast: false }), sidewalk: new Batch(MAT.sidewalk), curb: new Batch(MAT.curb, { cast: false }), paving: new Batch(MAT.paving, { cast: false }),
    cobble: new Batch(MAT.cobble, { cast: false }), stone: new Batch(MAT.stone), tile: new Batch(MAT.tile), slate: new Batch(MAT.slate),
    flat: new Batch(MAT.flatRoof), shop: new Batch(MAT.shop), bar: new Batch(MAT.bar), station: new Batch(MAT.station), colegio: new Batch(MAT.colegio),
    metalDark: new Batch(MAT.metalDark), metal: new Batch(MAT.metal), rail: new Batch(MAT.rail, { cast: false }), wood: new Batch(MAT.wood), white: new Batch(MAT.white),
    concrete: new Batch(MAT.concrete), ballast: new Batch(MAT.ballast, { cast: false }), gravel: new Batch(MAT.gravel, { cast: false }), park: new Batch(MAT.parkGrass, { cast: false }),
    bronze: new Batch(MAT.bronze), vcol: new Batch(MAT.vertexCol), glass: new Batch(MAT.glassDark),
  };
  const F = MAT.facades.map(m => new Batch(m));
  const T0 = performance.now(), lap = n => { if (window.__test) console.log('build', n, Math.round(performance.now() - T0)); };
  computeLandmarks(); lap('landmarks'); yield 'marcos';
  yield* buildGround(scene, Q); lap('ground'); yield 'chan';
  buildRiverOSM(scene); buildPresa(scene); yield 'rio';
  buildLagoa(B, scene); yield 'lagoa'; regatoAuga(scene); yield 'regato';
  yield* buildRoadsOSM(B); lap('roads'); yield 'rúas';
  buildBridgesOSM(B, scene); if (typeof fixBridgeRails === 'function') fixBridgeRails(); yield 'pontes';
  yield* castelo(B, scene, Q); lap('castle'); yield 'castelo';
  // monumentos deseñados nas súas coordenadas propias e colocados no plano real (OSM)
  yield* colexioMarco(B, scene, Q); yield 'colexio';
  buildPinguela(B, scene); yield 'pinguela';
  { const C = LM.station; inFrame(B, scene, C.ox, C.oz, C.rot, (LB, g) => { buildStation(LB, g); buildRailYard(LB, g); buildStationPlaza(LB, g); });
    G.stationCenter = (([x, z]) => ({ x, z }))(C.pt(315, 0)); } yield 'estación';
  { const C = LM.ferro; inFrame(B, scene, C.ox, C.oz, C.rot, (LB, g) => buildFerroviario(LB, g)); }
  { const C = LM.cons; inFrame(B, scene, C.ox, C.oz, C.rot, (LB, g) => buildConservatorio(LB, g)); } yield 'conservatorio';
  buildClubFluvial(B, scene); yield 'fluvial';
  buildArenal(B, scene); yield 'arenal';
  buildPulperia(B, scene); yield 'pulpería';
  buildPrazaEdificios(B, scene); yield 'praza';
  if (typeof buildConcello === 'function') { yield* buildConcello(B, scene); yield 'concello'; }
  for (let i = ABEL.azar(Q); i > 0; i--) R(); buildAbeledos(B, scene); yield 'abeledos';   // js/zonas.js
  buildGoyanes(B, scene); yield 'goyanes';
  for (let i = 0; i < 21484; i++) R();   // o mesmo cos dous edificios que a praza do Doutor Goyanes tiña de máis
  if (typeof buildCEIP === 'function') buildCEIP(B, scene); yield 'ceip';
  // a pista de volei que houbo no parque gastaba estas tiradas do azar: sen elas cambiarían as casas e as árbores de toda a vila
  for (let i = 0; i < 54200; i++) R();
  buildRailsOSM(B, scene, (x, z) => { const [lx, lz] = LM.station.inv(x, z); return lx > 330 && lx < 432 && Math.abs(lz) < 176; });
  buildPasoFlorida(B, scene);
  yield 'vías'; yield* buildMuseo(B, scene, Q);   // js/museo.js
  lap('monuments'); yield 'museo'; yield* buildRibas(B, scene);   // js/ribasaltas.js
  buildParkOSM(B, scene); yield 'parque';
  yield* buildCardealOSM(B, F, scene); yield 'cardeal';
  yield* buildDetails(B, scene); lap('details'); yield 'detalles';
  buildAreasOSM(B, scene); yield 'áreas'; escolapiosParque(B, scene, Q); colexioPatio(B, scene); lap('areas'); yield 'aparcadoiro';
  yield* buildOSMBuildings(B, F); lap('osm bldgs'); yield 'casas';
  buildFrontage(B, F, Q); lap('frontage ' + G.nFrontage); yield 'frontes';
  buildStreetProps(B, scene, Q); yield 'mobiliario';
  buildTrees(scene, Q); lap('trees ' + G.nTrees); yield 'árbores';
  yield* buildRueiro(B, scene); yield 'rueiro'; yield* buildVilanova(B, scene);
  buildChemineas(scene);
  buildGlows(scene); yield 'chemineas';
  for (const k in B) { B[k].build(scene); yield 'lote ' + k; }
  for (const b of F) { b.build(scene); yield 'lote de fachadas'; }
  yield* migas.remata(scene);
  lap('batches');
  charcosMarca(scene); yield 'antes do relevo'; if (typeof relevoInit === 'function') relevoInit();
}

/* ---------- Monte e Castelo de San Vicente ---------- */
function bench(B, x, y, z, yaw) {
  const s = boxGeo(1.8, 0.08, 0.45); xform(s, x, y + 0.45, z, yaw); B.wood.add(s);
  const b = boxGeo(1.8, 0.4, 0.06); xform(b, x - Math.sin(yaw) * 0.22, y + 0.72, z - Math.cos(yaw) * 0.22, yaw); B.wood.add(b);
  for (const s2 of [-1, 1]) { const l = boxGeo(0.06, 0.45, 0.45); xform(l, x + Math.cos(yaw) * s2 * 0.8, y + 0.22, z - Math.sin(yaw) * s2 * 0.8, yaw); B.metalDark.add(l); }
}

/* ---------- Edificios ---------- */
G.buildingsList = [];
/* ---------- Rúa do Cardeal: bares, terrazas, galerías ---------- */
const BAR_COLORS = ['#ff4f6d', '#ffb347', '#62e0ff', '#9dff7a', '#ff7ae0', '#ffd75e', '#ff8a5c', '#7ab8ff', '#ff5e5e', '#5effc4', '#e0b0ff', '#ffe08a'];
/* ---------- Estación de tren (o Museo do Ferrocarril está no seu sitio, en js/museo.js) ---------- */
function buildStation(B, scene) {
  buildEstacion(B, scene); buildReloxoEstacion(scene);   // js/estacion.js
  // andéns
  const plat = (xa, xb, za, zb) => { const g = boxGeo(xb - xa, 1.3, zb - za, [3, 3]); xform(g, (xa + xb) / 2, 0.05, (za + zb) / 2); B.sidewalk.add(g); const e = boxGeo(0.35, 0.02, zb - za); xform(e, xb - 0.5, 0.71, (za + zb) / 2); B.vcol.add(colorize(e, '#e8c22a')); addSidewalkPlat(xa, za, xb, zb); };
  plat(333.5, 346.7, -95, 95); plat(352.6, 357.6, -75, 75);
  const e2 = boxGeo(0.35, 0.02, 150); xform(e2, 353.1, 0.71, 0); B.vcol.add(colorize(e2, '#e8c22a'));
  // marquesiñas de ferro fundido
  const canopy = (xa, xb, za, zb) => { addTeito([[xa, za], [xb, za], [xb, zb], [xa, zb]], 4.71, 4.89, null, 0.05); const g = boxGeo(xb - xa, 0.18, zb - za); xform(g, (xa + xb) / 2, 4.8, (za + zb) / 2, 0, 0, 0.05); B.metalDark.add(g); for (let z = za + 3; z < zb; z += 9) { const c = new THREE.CylinderGeometry(0.12, 0.16, 4.1, 8); xform(c, (xa + xb) / 2, 2.75, z); B.metalDark.add(c); addCircCol((xa + xb) / 2, z, 0.25, 5, 'columna'); for (const s of [-1, 1]) { const br = boxGeo(0.08, 0.08, 2.2); xform(br, (xa + xb) / 2, 4.3, z + s * 0.9, 0, s * 0.6); B.metalDark.add(br); } } };
  canopy(336, 345.5, -50, 50); canopy(353.2, 357, -40, 40);
  // vías: balasto, travesas e carrís (ancho ibérico 1668 mm)
  const tracks = [348.5, 361.5, 368, 374.5, 381];
  G.tracks = tracks;
  const sleepers = [];
  for (const tx of tracks) {
    const bal = boxGeo(3.4, 0.35, 360, [3, 3]); xform(bal, tx, 0.05, 0); B.ballast.add(bal);
    for (const s of [-1, 1]) { const rl = boxGeo(0.08, 0.16, 360); xform(rl, tx + s * 0.834, 0.3, 0); B.rail.add(rl); }
    for (let z = -180; z < 180; z += 0.75) sleepers.push([tx, z]);
  }
  const sm = new THREE.InstancedMesh(boxGeo(2.6, 0.14, 0.28), MAT.concrete, sleepers.length); const o = new THREE.Object3D();
  sleepers.forEach(([x, z], i) => { o.position.set(x, 0.24, z); o.updateMatrix(); sm.setMatrixAt(i, o.matrix); }); sm.receiveShadow = true; scene.add(sm);
}
function addSidewalkPlat(x0, z0, x1, z1) { const s = addSWRect(x0, z0, x1, z1, 0.7); G.platforms = G.platforms || []; G.platforms.push(s); }

