'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Monte de San Vicente do Pino
   Torre da Homenaxe, mosteiro e igrexa, muralla con cubo, porta en arco, céspede con
   plátanos podados, escalinata e chan de laxas. Plantas segundo o Catastro e OpenStreetMap;
   alzados, recreación propia a partir de fotos de referencia.
   Dous marcos: LM.castle (torre e muralla) e LM.mosteiro, coa fachada en z = 0 mirando
   a z maiores; x corre ao longo dela, de norte (0) a sur (49,5, a igrexa).
   ========================================================== */
const CASTELO = { torre: [-112, -160], tw: 12.7, th: 30, W: 37, H: 14.5, xi: 37, xf: 49.5, hi: 16.5,
  // o trazado de sempre gastaba estes números ao azar: gástanse igual para que o resto da vila non cambie
  azar: q => q === 'low' ? 12952 : 12985, azarTorre: 12104 };
const OCRE = [172, 143, 100], CREMA = '#cdb994';

/* constrúe unha peza que non se dobra co relevo: toda ela sobe o mesmo ca o punto (px,pz) do marco */
function rixido(B, scene, F, px, pz, fn) {
  const [cx, cz] = F.pt(px, pz), B2 = {}; for (const k in B) B2[k] = { add: g => B[k].add(relRigid(g, cx, cz)) };
  const grp = inFrame(B2, scene, F.ox, F.oz, F.rot, fn); grp.updateMatrixWorld(true);
  for (const m of [...grp.children]) if (m.isMesh) { m.geometry.applyMatrix4(m.matrixWorld); relRigid(m.geometry, cx, cz); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1); scene.add(m); }
  scene.remove(grp);
}
/* laxas irregulares de lousa e granito, coma as do adro */
function texLaxas(N = 9, ton = [6, -2, -16], escuras = 0.09) {
  const S = 512, c = cnv(S, S), x = c.getContext('2d'), h = cnv(S, S), y = h.getContext('2d'), a = x.createImageData(S, S), b = y.createImageData(S, S), P = [];
  for (let i = 0; i < N * N; i++) { const v = RI(118, 168), esc = R() < escuras; P.push([(i % N + RR(0.12, 0.88)) / N * S, ((i / N | 0) + RR(0.12, 0.88)) / N * S, esc ? [84, 88, 92] : ton.map(t => v + t)]); }
  let V = null, celaA = -1;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const ci = i / S * N | 0, cj = j / S * N | 0; let d1 = 1e9, d2 = 1e9, q = null;
    if (celaA !== cj * N + ci) { celaA = cj * N + ci; V = []; for (let u = -1; u <= 1; u++) for (let w = -1; w <= 1; w++) V.push(P[((cj + w + N) % N) * N + (ci + u + N) % N]); }
    for (let v = 0; v < 9; v++) { const p = V[v]; let dx = p[0] - i, dy = p[1] - j; if (dx < 0) dx = -dx; if (dy < 0) dy = -dy; if (dx > S - dx) dx = S - dx; if (dy > S - dy) dy = S - dy; const d = dx * dx + dy * dy; if (d < d1) { d2 = d1; d1 = d; q = p; } else if (d < d2) d2 = d; }
    const k = clamp((Math.sqrt(d2) - Math.sqrt(d1)) / 5, 0, 1), n = (Math.random() - 0.5) * 16, o = (j * S + i) * 4; for (let t = 0; t < 3; t++) { a.data[o + t] = lerp(78 - t * 6, q[2][t] + n, k); b.data[o + t] = 255 * k; } a.data[o + 3] = b.data[o + 3] = 255; }
  x.putImageData(a, 0, 0); y.putImageData(b, 0, 0); return { map: toTex(c), normalMap: normalFrom(h, 2) };
}

function* castelo(B, scene, Q) {
  const vila = _rng, T = HILL.top, C = LM.castle; _rng = mulberry32(1104); PBR.obra = true;
  LM.mosteiro = frameAt(0, 0, ...C.pt(-90.6, -151), C.rot - 1.2222); const M = LM.mosteiro;
  const chan = off => ({ polygonOffset: true, polygonOffsetFactor: off, polygonOffsetUnits: off });
  const adoquin = new Batch(std({ ...texLaxas(11, [10, 0, -18], 0.12), color: 0xb9ae9c, roughness: 0.95, ...chan(-2) }), { cast: false });
  const ouro = new Batch(matOuro()), laxa = new Batch(std({ ...texLaxas(), color: 0xc9c0b2, roughness: 0.9, ...chan(-3) }), { cast: false }); yield 'castelo';
  const seca = new Batch(std({ map: TEX.grass, color: new THREE.Color(2.1, 1.15, 0.75), roughness: 1, ...chan(-2) }), { cast: false });
  const cal = new Batch(pbrMat(std({ color: 0xcbb698, roughness: 0.95 }), 'cal', [3.2, 3], { patina: true })), B2 = Object.assign({}, B, { ouro, laxa, seca, cal, adoquin, torre: new Batch(pbrMat(cantariaMat(new THREE.Color(0.75, 0.57, 0.34), [0xffbc66, 0.26]), 'granito', [CANT_LADO, CANT_LADO], { fondo: 2 })) }), tella = pbrTella(B2);
  casteloChan(B2, T, C, M); yield 'castelo';
  rixido(B2, scene, C, ...CASTELO.torre, (LB, g) => casteloTorre(LB, g, T, B2.torre.mat)); yield 'castelo';
  rixido(B2, scene, M, 25, -4, (LB, g) => { casteloMosteiro(LB, g, T); casteloIgrexa(LB, g, T); }); yield 'castelo';
  casteloPazo(B2, scene, C); yield 'castelo';
  casteloMuralla(B2, scene, T, C); inFrame(B2, scene, M.ox, M.oz, M.rot, (LB, g) => casteloXardin(LB, g, T)); yield 'castelo';
  for (const b of [ouro, laxa, seca, cal, adoquin, B2.torre, tella]) if (b) b.build(scene); PBR.obra = false;
  { const [x, z] = C.pt(...CASTELO.torre); G.torre = { x, z, top: T + CASTELO.th }; } yield 'castelo';
  casteloMonte(B, T, C, M);
  _rng = vila; for (let i = CASTELO.azar(Q); i > 0; i--) R();
}

/* ---------- a homenaxe: prisma liso de sillería, adarve voado sobre canzorros e ameas anchas ---------- */
function casteloTorre(B, scene, T, pm) {
  const [tx, tz] = CASTELO.torre, w = CASTELO.tw, th = CASTELO.th, h2 = w / 2;
  const pedra = B.torre; let sem = 1;
  const pano = (sx, sy, sz, x, y, z, ry = 0) => { const g = boxGeo(sx, sy, sz, [CANT_LADO, CANT_LADO]); xform(g, x, T + y, z, ry); pedra.add(g); };      // muro corrido
  const pon = (sx, sy, sz, x, y, z, ry = 0) => { const g = cantariaPeza(boxGeo(sx, sy, sz), sx, sy, sz, sem++); xform(g, x, T + y, z, ry); pedra.add(g); };      // un perpiaño
  const vila = _rng; _rng = mulberry32(2203);
  const LISOS = [[[w / 2 - 0.42, 8.1, w / 2 + 0.42, 10.4], [w / 2 + 1.6, 15.6, w / 2 + 3.35, 17]], [[w * 0.62 - 0.75, 22.1, w * 0.62 + 0.75, 24.9], [w * 0.3 - 0.42, 11.6, w * 0.3 + 0.42, 13.9]], [[w / 2 - 1.95, 16.9, w / 2 + 1.95, 22.2]], [[w * 0.35 - 0.75, 23.6, w * 0.35 + 0.75, 26.4], [w * 0.7 - 1.1, 5.6, w * 0.7 + 1.1, 9.1]]];
  const cara = k => alzadoIluminado(w, th, 24, (x, P, ex) => {
    x.fillStyle = `rgb(${OCRE})`; x.fillRect(0, 0, P.W, P.H);
    // faixas de pátina e liques laranxas, máis cara ás ameas; o pé, escuro da humidade
    for (let i = 0; i < 26; i++) { const u = R() * w, b = th - R() * R() * 14, l = RR(3, 11), g = x.createLinearGradient(0, P.Y(b), 0, P.Y(b - l)); g.addColorStop(0, 'rgba(66,44,24,.22)'); g.addColorStop(1, 'rgba(66,44,24,0)'); x.fillStyle = g; x.fillRect(P.X(u), P.Y(b), P.S(RR(0.3, 1.6)), P.S(l)); }
    blotches(x, P.W, P.H, 70, 4, 22, '#a8682a', 0.05, 0.16); { const g = x.createLinearGradient(0, P.Y(0), 0, P.Y(4)); g.addColorStop(0, 'rgba(46,48,24,.5)'); g.addColorStop(1, 'rgba(46,48,24,0)'); x.fillStyle = g; x.fillRect(0, P.Y(4), P.W, P.S(4)); }
    // cadro de pedra labrada arredor de cada van, coas súas xuntas
    for (const [a, b, c, d] of LISOS[k]) { x.fillStyle = CREMA; x.fillRect(P.X(a), P.Y(d), P.S(c - a), P.S(d - b)); x.fillStyle = 'rgba(70,50,28,.4)'; for (let v = b + 0.45; v < d - 0.2; v += 0.45) x.fillRect(P.X(a), P.Y(v), P.S(c - a), 1); }
    const van = (u, y, a, b) => { x.fillStyle = 'rgba(60,42,24,.55)'; x.fillRect(P.X(u - a / 2 - 0.09), P.Y(y + b + 0.09), P.S(a + 0.18), P.S(b + 0.18)); x.fillStyle = '#17130e'; x.fillRect(P.X(u - a / 2), P.Y(y + b), P.S(a), P.S(b)); };
    if (k === 0) { van(w / 2, 8.5, 0.22, 1.5); shield(x, P, w / 2 + 2.05, 16.35, 0.75, '#8d7650'); shield(x, P, w / 2 + 2.9, 16.35, 0.75, '#8d7650'); }
    if (k === 1) { van(w * 0.62, 22.5, 0.9, 2); van(w * 0.3, 12, 0.22, 1.5); }
    if (k === 2) { // Ventá da Raíña: dobre vano con parteluz
      for (const s of [-1, 1]) { x.fillStyle = '#17130e'; archPath(x, P, w / 2 + s * 0.68, 17.6, 1.1, 3); x.fill(); ex.fillStyle = 'rgba(255,190,120,.6)'; archPath(ex, P, w / 2 + s * 0.68, 17.6, 1.1, 3); ex.fill(); } shield(x, P, w / 2, 21.05, 0.7, '#8d7650'); }
    if (k === 3) { van(w * 0.35, 24, 0.9, 2); x.fillStyle = '#2b1c12'; archPath(x, P, w * 0.7, 5.6, 1.3, 2.7); x.fill(); }
  }, [1, w / 2, w - 1], 0);
  const m = [0, 1, 2, 3].map(k => pbrMat(cantariaAlzado(elevMat(cara(k), 0.95), w, th, LISOS[k], k * 1.37), 'granito', [w, th], { fondo: 2 })); pm.userData.cor = pm.color.toArray(); G.torreMats = [...m, pm];
  const muro = elevBox(scene, w, th, w, { pz: m[0], px: m[1], nx: m[2], nz: m[3] }, tx, T, tz, 0, pm); muro.material[2] = pm;      // a terraza, de lousas
  pano(w + 0.5, 9, w + 0.5, tx, -3.7, tz);
  // canzorros, antepeito e ameas
  const v = h2 + 0.75, L = 2 * v, az = mulberry32(88), DE = [0, 1, 3, 2];      // DE: que alzado cae en cada lado
  for (let f = 0; f < 4; f++) { const a = f * Math.PI / 2, s = Math.sin(a), c = Math.cos(a), en = (u, n) => [tx + u * c + n * s, tz - u * s + n * c], poe = (sx, sy, sz, u, y, n) => { const [x, z] = en(u, n); pon(sx, sy, sz, x, y, z, a); };
    for (let k = 0; k <= 12; k++) { const u = -h2 + 0.3 + k * (w - 0.6) / 12; for (const [y, n, q] of [[th - 1, 0.2, 0.45], [th - 0.6, 0.4, 0.8]]) poe(0.44 + az() * 0.05, 0.4, q + az() * 0.05, u, y, h2 + n); }
    { const [x, z] = en(0, v - 0.35); pano(L, 1.6, 0.75, x, th + 0.35, z, a); }
    // cada amea: tres fiadas de perpiaños e unha albardilla que voa un pouco
    for (let k = 0; k < 5; k++) { const u = -v + 0.95 + k * (L - 1.9) / 4; for (let j = 0; j < 3; j++) { const q = j % 2 ? 0.62 + az() * 0.2 : 1.05 + az() * 0.2, g = 0.75 + az() * 0.04; poe(q, 0.46, g, u - 0.875 + q / 2, th + 1.33 + j * 0.46, v - 0.35); poe(1.75 - q, 0.46, 0.75 + az() * 0.04, u + 0.875 - (1.75 - q) / 2, th + 1.33 + j * 0.46, v - 0.35); } poe(1.87, 0.14, 0.89, u, th + 2.55, v - 0.35);
      if (k < 4) poe((L - 1.9) / 4 - 1.89, 0.1, 0.85, u + (L - 1.9) / 8, th + 1.17, v - 0.35); }
    // esquinas de perpiaños grandes, alternando o lado longo, e molduras dos vans
    if (f % 2 === 0) for (const e of [-1, 1]) for (let y = 0.4, j = 0; y < th - 1.5; j++) { const q = 0.46 + az() * 0.16, l = j % 2, sx = l ? 1.15 + az() * 0.25 : 0.62 + az() * 0.1, sz = l ? 0.62 + az() * 0.1 : 1.15 + az() * 0.25, o = 0.03 + az() * 0.03; poe(sx, q, sz, e * (h2 + o - sx / 2), y + q / 2, h2 + o - sz / 2); y += q; }
    for (const [x0, y0, x1, y1] of LISOS[DE[f]]) { const o = h2 + 0.03, X = (x0 + x1) / 2 - h2, A = x1 - x0; poe(A + 0.36, 0.16, 0.24, X, y1 + 0.08, o); poe(A + 0.3, 0.14, 0.26, X, y0 - 0.07, o); if (y1 - y0 > 2) for (const e of [-1, 1]) for (let y = y0, n = Math.round((y1 - y0) / 0.6), i = 0; i < n; i++) poe(0.16, (y1 - y0) / n, 0.16 + az() * 0.03, X + e * (A / 2 + 0.05), y + (i + 0.5) * (y1 - y0) / n, o); } }
  // trapela de táboas da terraza
  { const g = boxGeo(1.3, 0.1, 1.3), q = boxGeo(1.6, 0.06, 1.6); xform(g, tx - 3.6, T + th + 0.06, tz - 3.6); B.wood.add(g); cantariaPeza(q, 1.6, 0.06, 1.6, 5); xform(q, tx - 3.6, T + th + 0.02, tz - 3.6); pedra.add(q); }
  // escaleira de fóra ata a porta alta, na cara norte
  for (let k = 0; k < 14; k++) pano(0.62, 0.4 * (k + 1) + 3, 1.7, tx + h2 - 0.2 - k * 0.62, (0.4 * (k + 1) - 3) / 2, tz - h2 - 1.05);
  _rng = vila; for (let i = CASTELO.azarTorre; i > 0; i--) R();
  addBoxCol(tx - 3, tz - h2 - 1.9, tx + h2, tz - h2, 9, 'muralla', T - 5);
  addBoxCol(tx - h2, tz - h2, tx + h2, tz + h2, th + 7, 'torre', T - 5);
}

/* ---------- mosteiro: tres andares arredor do claustro, portada de columnas con balcón ---------- */
function casteloMosteiro(B, scene, T) {
  const { W, H } = CASTELO, px = 17, vans = [2.4, 6, 9.6, 13, 21, 24.6, 28.2, 31.8, 35];
  const pon = (sx, sy, sz, x, y, z, ry = 0, rz = 0) => { const g = boxGeo(sx, sy, sz, [3, 3]); xform(g, x, T + y, z, ry, 0, rz); B.ouro.add(g); };
  const fronte = alzadoIluminado(W, H, 26, (x, P, ex) => {
    ashlar(x, P, 0, 0, W, H, OURO, 0.4, { long: true, moss: true });
    for (const u of vans) { cxFiestra(x, ex, P, u, 1.9, 1.05, 1.5, R() < 0.2 ? 0.8 : 0); cxFiestra(x, ex, P, u, 5.9, 1.2, 2.2, R() < 0.35 ? 0.85 : 0); cxFiestra(x, ex, P, u, 10.2, 1.2, 1.9, R() < 0.35 ? 0.85 : 0); }
    cxPorta(x, P, px, 2.4, 4.6); cxFiestra(x, ex, P, px, 6.1, 1.6, 2.7, 0.8); cxFiestra(x, ex, P, px, 10.4, 1.5, 2.2, 0.8);
    cxImposta(x, P, W, 5, 0.3); cxImposta(x, P, W, H - 0.7, 0.7);
  }, [2, 9, 13, 21, 28, 35]);
  const liso = matPedraVans();
  // [x0, x1, z0, z1]: tras a fachada, as outras tres alas pechan o claustro
  for (const [x0, x1, z0, z1, f] of [[0, W, -11, 0, 1], [0, 10, -39.5, -11], [25.5, W, -27, -11], [0, 33, -39.5, -27]]) {
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    elevBox(scene, w, H, d, f ? { pz: elevMat(fronte, 0.95) } : {}, cx, T, cz, 0, liso);
    pon(w + 0.1, 9, d + 0.1, cx, -4.5, cz);
    const r = hipRoof(w, d, 3.2, 4, 0.6); xform(r, cx, T + H, cz); B.tile.add(r); addBoxCol(x0, z0, x1, z1, H + 4, 'mosteiro', T - 5);
  }
  pon(W, 0.8, 0.3, W / 2, 0.4, 0.1); pon(W, 0.3, 0.35, W / 2, 5.15, 0.12); pon(W + 0.4, 0.35, 0.6, W / 2, H - 0.45, 0.25); pon(W + 0.8, 0.25, 1, W / 2, H - 0.1, 0.4);
  for (const u of vans) { pon(1.8, 0.16, 0.3, u, 8.45, 0.12); pon(1.7, 0.14, 0.28, u, 5.62, 0.1); pon(1.7, 0.14, 0.28, u, 9.95, 0.1); }
  // portada: dúas columnas por banda, entaboamento con balcón, segundo corpo e remate con escudo
  for (const s of [-1, 1]) for (const k of [1.9, 2.9]) { const c = new THREE.CylinderGeometry(0.34, 0.4, 4.2, 14); xform(c, px + s * k, T + 3.1, 0.75); B.ouro.add(c); pon(0.95, 1, 0.95, px + s * k, 0.5, 0.7); pon(0.95, 0.24, 0.95, px + s * k, 5.3, 0.75); }
  pon(7.4, 0.75, 1.5, px, 5.75, 0.65); pon(7.9, 0.22, 1.9, px, 6.2, 0.8);
  for (const s of [-1, 1]) { pon(0.6, 3.6, 0.35, px + s * 1.7, 8.1, 0.15); pon(0.5, 3, 0.35, px + s * 1.6, 11.6, 0.15); }
  pon(5, 0.4, 1.1, px, 10, 0.45); pon(5, 0.35, 0.8, px, 13.3, 0.3);
  for (const [y, w, n] of [[6.3, 7.2, 1.65], [10.2, 4.6, 0.95]]) { for (let k = 0; k <= w / 0.16; k++) { const b = boxGeo(0.035, 0.95, 0.035); xform(b, px - w / 2 + k * 0.16, T + y + 0.5, n); B.metalDark.add(b); } for (const q of [0.03, 0.98]) { const b = boxGeo(w, 0.06, 0.06); xform(b, px, T + y + q, n); B.metalDark.add(b); } }
  pon(3.4, 2.4, 0.8, px, H + 1.2, 0.2); pon(4, 0.3, 1, px, H + 2.5, 0.2); { const a = new THREE.TorusGeometry(1.3, 0.25, 6, 14, Math.PI); xform(a, px, T + H + 2.6, 0.3); B.ouro.add(a); }
  { const g = new THREE.SphereGeometry(0.75, 12, 8); g.scale(1, 1.2, 0.35); xform(g, px, T + H + 1.3, 0.65); B.stone.add(g); }
  for (const s of [-1, 1]) { pon(0.6, 0.8, 0.6, px + s * 2.4, H + 0.4, 0.2); const b = new THREE.SphereGeometry(0.36, 10, 8); xform(b, px + s * 2.4, T + H + 1.1, 0.2); B.ouro.add(b); }
  // claustro
  for (let k = 0; k <= 5; k++) for (const z of [-11.9, -26.1]) { const c = new THREE.CylinderGeometry(0.28, 0.32, 4, 8); xform(c, 11.5 + k * 2.6, T + 2, z); B.stone.add(c); }
}
/* pedra con fiestras para os lados que as fotos non amosan */
function matPedraVans() { const m = std({ map: TEX.colegio.map, normalMap: TEX.colegio.normal, color: 0xdcc08c, roughness: 0.88, envMapIntensity: 0.35, emissiveMap: TEX.colegio.map, emissive: 0xffb45c, emissiveIntensity: 0 }); return pbrMat(nightMat(m, 0, 0.22), 'granito', [4, 4], { vidro: true }); }

/* ---------- igrexa: portada renacentista, costado encalado con contrafortes, cruceiro, ábsida e campanario ---------- */
function casteloIgrexa(B, scene, T) {
  const { xi, xf, hi } = CASTELO, w = xf - xi, cx = (xi + xf) / 2, m = w / 2;
  const pon = (sx, sy, sz, x, y, z, ry = 0, rx = 0, rz = 0) => { const g = boxGeo(sx, sy, sz, [3, 3]); xform(g, x, T + y, z, ry, rx, rz); B.ouro.add(g); };
  const fronte = alzadoIluminado(w, hi, 30, (x, P, ex) => {
    ashlar(x, P, 0, 0, w, hi, OURO, 0.4, { long: true, moss: true });
    // arco con caixóns entre columnas pareadas, fornelas e segundo corpo coa imaxe
    x.fillStyle = CREMA; x.fillRect(P.X(m - 4.1), P.Y(8.2), P.S(8.2), P.S(8.2));
    for (let k = 0; k < 3; k++) { x.fillStyle = ['#a68e62', '#d9c69e', '#8f7850'][k]; archPath(x, P, m, 0, 4.4 - k * 0.45, 6.6 - k * 0.3); x.fill(); } cxPorta(x, P, m, 2.4, 4.2); x.fillStyle = '#7c6843'; x.beginPath(); x.arc(P.X(m), P.Y(4.7), P.S(1.35), Math.PI, 0); x.fill();
    for (const s of [-1, 1]) for (const y of [1.6, 4.6]) { x.fillStyle = '#6b5836'; archPath(x, P, m + s * 3.1, y, 0.75, 1.9); x.fill(); }
    for (let k = -8; k <= 8; k++) { x.strokeStyle = '#8f7850'; x.lineWidth = P.S(0.05); x.beginPath(); x.arc(P.X(m + k * 0.46), P.Y(7.7), P.S(0.17), 0, 7); x.stroke(); }
    x.fillStyle = CREMA; x.fillRect(P.X(m - 2.4), P.Y(12.4), P.S(4.8), P.S(3.6)); x.fillStyle = '#5f4d30'; archPath(x, P, m, 9.1, 1.3, 2.8); x.fill(); x.fillStyle = '#d8c69f'; x.beginPath(); x.ellipse(P.X(m), P.Y(10.2), P.S(0.32), P.S(0.95), 0, 0, 7); x.fill();
    x.fillStyle = CREMA; x.beginPath(); x.arc(P.X(m), P.Y(14.1), P.S(1.05), 0, 7); x.fill(); x.fillStyle = '#2a2d30'; x.beginPath(); x.arc(P.X(m), P.Y(14.1), P.S(0.75), 0, 7); x.fill(); ex.fillStyle = 'rgba(255,205,140,.8)'; ex.beginPath(); ex.arc(P.X(m), P.Y(14.1), P.S(0.72), 0, 7); ex.fill();
    cxImposta(x, P, w, hi - 0.6, 0.6);
  }, [1.5, m, w - 1.5]);
  // costados: caleado cremoso, fiestras en arco e portas vermellas
  const costado = (L, vans, portas) => elevMat(alzadoIluminado(L, hi, 22, (x, P, ex) => { x.fillStyle = '#b9a585'; x.fillRect(0, 0, P.W, P.H); noiseFill(x, P.W, P.H, 0, 14); blotches(x, P.W, P.H, 40, 10, 60, '#7d6a4c', 0.03, 0.1);
    ashlar(x, P, 0, 0, L, 1, OURO, 0.4); cxImposta(x, P, L, hi - 0.5, 0.5);
    for (const [u, y, a, h] of vans) { x.fillStyle = CREMA; archPath(x, P, u, y - 0.25, a + 0.6, h + 0.55); x.fill(); fillArch(x, ex, P, u, y, a, h, true); x.fillStyle = CREMA; x.fillRect(P.X(u) - P.S(0.07), P.Y(y + h - 0.3), P.S(0.14), P.S(h - 0.3)); }
    for (const [u, a, h] of portas) { x.fillStyle = CREMA; archPath(x, P, u, 0, a + 0.7, h + 0.4); x.fill(); x.fillStyle = '#7a2a20'; archPath(x, P, u, 0, a, h); x.fill(); } }, [2, L / 2, L - 2]), 0.95, 'cal');
  const zn = -24.6, zt = -38.5, xt = 55.2;
  elevBox(scene, w, hi, -zn, { pz: elevMat(fronte, 0.95), px: costado(-zn, [[3.6, 9.5, 1.3, 2.6], [10, 9.5, 1.3, 2.6], [16.3, 9.5, 1.3, 2.6], [3.4, 5, 0.7, 1]], [[10, 1.8, 3.2]]) }, cx, T, zn / 2, 0, MAT.ouro);
  elevBox(scene, xt - xi, hi, zn - zt, { px: costado(zn - zt, [[7, 7, 1.7, 6.4]], [[3, 1.5, 2.8]]), pz: costado(xt - xi, [], []), nz: costado(xt - xi, [[2.4, 7, 1.3, 4]], []) }, (xi + xt) / 2, T, (zn + zt) / 2, 0, MAT.ouro);
  { const a = new THREE.CylinderGeometry(6.2, 6.2, hi - 1.5, 8, 1); a.rotateY(Math.PI / 8); { const u = a.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 12, u.getY(i) * 5); } xform(a, 44.5, T + (hi - 1.5) / 2, zt - 0.6); B.cal.add(a); const r = new THREE.ConeGeometry(6.9, 3, 8); r.rotateY(Math.PI / 8); { const u = r.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 10, u.getY(i) * 2); } xform(r, 44.5, T + hi, zt - 0.6); B.tile.add(r); const q = new THREE.CylinderGeometry(6.3, 6.3, 9, 8); q.rotateY(Math.PI / 8); xform(q, 44.5, T - 4.5, zt - 0.6); B.ouro.add(q); }
  pon(w + 0.1, 9, -zn + 0.1, cx, -4.5, zn / 2); pon(xt - xi + 0.1, 9, zn - zt + 0.1, (xi + xt) / 2, -4.5, (zn + zt) / 2);
  { const r = hipRoof(w, 38, 4, 4, 0.5); xform(r, cx, T + hi, -19); B.tile.add(r); const r2 = hipRoof(xt - xi, 13.9, 4, 4, 0.5); xform(r2, (xi + xt) / 2, T + hi, (zn + zt) / 2); B.tile.add(r2); }
  // contrafortes con remate inclinado
  const cf = (x, z, sx, sz, ry) => { pon(sx, 13, sz, x, 6.5, z); pon(sx + 0.3, 1.2, sz + 0.3, x, 0.6, z); const g = boxGeo(sx + 0.1, 0.35, sz + 0.1, [3, 3]); xform(g, x, T + 13.4, z, 0, 0, ry); B.stone.add(g); };
  for (const z of [-0.7, -6.6, -13, -19.5]) cf(xf + 0.75, z, 1.6, 1.35, -0.45); for (const z of [zn - 1, zt + 0.8]) cf(xt + 0.6, z, 1.4, 1.4, -0.45);
  // portada en volume
  for (const s of [-1, 1]) { for (const k of [2.55, 3.7]) { const c = new THREE.CylinderGeometry(0.27, 0.32, 4.6, 12); xform(c, cx + s * k, T + 3.9, 0.65); B.ouro.add(c); pon(0.8, 1.6, 0.8, cx + s * k, 0.8, 0.55); pon(0.8, 0.22, 0.8, cx + s * k, 6.3, 0.6); } const c = new THREE.CylinderGeometry(0.22, 0.26, 3, 10); xform(c, cx + s * 1.5, T + 10.4, 0.45); B.ouro.add(c); pon(0.9, 11.5, 0.9, cx + s * (m - 0.45), 5.75, 0.3); pon(1.1, 0.4, 1.1, cx + s * (m - 0.45), 11.6, 0.3); }
  pon(9, 1.1, 1, cx, 6.95, 0.45); pon(9.4, 0.28, 1.4, cx, 7.65, 0.6); pon(4.4, 0.45, 0.9, cx, 12.2, 0.4); pon(4.8, 0.2, 1.1, cx, 12.5, 0.45); pon(w + 0.5, 0.35, 0.8, cx, hi - 0.2, 0.3);
  addBoxCol(xi, zn, xf, 0.2, hi + 4, 'igrexa', T - 5); addBoxCol(xi, zt, xt, zn, hi + 4, 'igrexa', T - 5); addBoxCol(39, zt - 6, 50, zt, hi + 2.5, 'igrexa', T - 5);
  // campanario barroco: corpo cadrado con vanos, oitavado, cúpula e lanterna
  { const x = 35.2, z = -9, vao = (y, n, a, h) => { for (let f = 0; f < 4; f++) { const q = f * Math.PI / 2, g = boxGeo(a, h, 0.14); xform(g, x + Math.sin(q) * n, T + y, z + Math.cos(q) * n, q); B.glass.add(g); const r = new THREE.CylinderGeometry(a / 2, a / 2, 0.14, 12); r.rotateX(Math.PI / 2); xform(r, x + Math.sin(q) * n, T + y + h / 2, z + Math.cos(q) * n, q); B.glass.add(r); } };
    const oit = (a, b, h, y) => { const g = new THREE.CylinderGeometry(a, b, h, 8); g.rotateY(Math.PI / 8); xform(g, x, T + y, z); B.ouro.add(g); }, bol = (r, X, y, Z) => { const g = new THREE.SphereGeometry(r, 9, 7); xform(g, X, T + y, Z); B.ouro.add(g); };
    pon(5, 9, 5, x, 17.5, z); pon(5.6, 0.4, 5.6, x, 21.9, z); pon(4.4, 5.6, 4.4, x, 24.9, z); vao(24.4, 2.16, 1.3, 2.9); for (const a of [-1, 1]) for (const b of [-1, 1]) { pon(0.75, 5.6, 0.75, x + a * 2.1, 24.9, z + b * 2.1); pon(0.5, 0.7, 0.5, x + a * 2.2, 28.5, z + b * 2.2); bol(0.3, x + a * 2.2, 29.1, z + b * 2.2); }
    pon(5.5, 0.4, 5.5, x, 27.9, z); oit(1.75, 1.85, 3.6, 29.9); vao(29.8, 1.66, 0.8, 1.7); oit(2.15, 2, 0.35, 31.8); const d = new THREE.SphereGeometry(1.8, 16, 8, 0, 6.2832, 0, Math.PI / 2); d.scale(1, 1.15, 1); xform(d, x, T + 32, z); B.stone.add(d); oit(0.5, 0.6, 1.3, 34.5); oit(0.1, 0.65, 0.9, 35.6); const v = boxGeo(0.09, 1.5, 0.09), h = boxGeo(0.7, 0.09, 0.09); xform(v, x, T + 36.7, z); xform(h, x, T + 37, z); B.metalDark.add(v); B.metalDark.add(h);
    addBoxCol(x - 2.5, z - 2.5, x + 2.5, z + 2.5, 32, 'igrexa', T - 5);
    for (const [q, bx, bz] of [[0, 0, 1.6], [0, 0, -1.6]]) { const b = new THREE.CylinderGeometry(0.22, 0.55, 0.8, 12); xform(b, x + bx, T + 25, z + bz * 1.4, q); B.bronze.add(b); } }
}

/* ---------- chan: laxas no adro e nos camiños ---------- */
const ADRO = [[-7, -1], [-7, 6.5], [1.5, 9], [37, 9], [47, 8], [53.5, 1], [66, -12], [70, -28], [62, -40], [55, -40], [48, -25], [48, -1]];
function casteloChan(B, T, C, M) {
  const plano = (F, P, bat, y, uvm) => { const s = new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z))), g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const [x, z] = F.pt(p.getX(i), p.getZ(i)); p.setXYZ(i, x, T + y, z); u.setXY(i, x / uvm, z / uvm); } B[bat].add(g); };
  const cinta = (P, hw, bat, y) => { const e = [], d = []; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; e.push([p[0] + nx * hw, p[1] + nz * hw]); d.unshift([p[0] - nx * hw, p[1] - nz * hw]); }); plano(C, e.concat(d), bat, y, 5); };
  plano(M, ADRO, 'laxa', 0.13, 5);
  cinta([[-124.4, -129.7], [-117.6, -127.7], [-110.5, -129.1], [-105.5, -123], [-100.2, -116.9], [-84, -108.5], [-71.1, -102.5], [-64.5, -99.9], [-57.4, -98.7]], 2.7, 'laxa', 0.14);
  cinta([[-110.5, -129.1], [-112, -136.9], [-110.2, -142.5], [-106.1, -147.2], [-95.3, -152.2]], 2.5, 'laxa', 0.15); cinta([[-95.3, -152.2], [-91.5, -158], [-89.8, -164.2], [-90, -181]], 1.5, 'laxa', 0.14);
  chanCosta(C, PRAZA_PAZO, B.adoquin, 0.16, 3.2); (G.semArbores = G.semArbores || []).push(PRAZA_PAZO.map(q => C.pt(...q)));
  for (const L of [[[-46.5, -66.5], [-66.5, -90]], [[-40.5, -72], [-57, -91.5]], [[-59.4, -79.1], [-42, -93.8]], [[-52, -70.6], [-36.5, -83.7]]]) { const [a, b] = L, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * 0.45, (b[0] - a[0]) / l * 0.45]; chanCosta(C, [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], B.laxa, 0.19, 5); }
  plano(C, [[-115.8, -137.5], [-121, -134], [-131, -143], [-131.5, -158], [-126, -169], [-117, -176], [-104, -178], [-106, -153], [-109.5, -150], [-113.6, -144]], 'seca', 0.08, 9);
}

/* ---------- muralla con cubo ameado, porta en arco e pretil ---------- */
function casteloMuralla(B, scene, T, C) {
  const local = fn => inFrame(B, scene, C.ox, C.oz, C.rot, fn);
  local(LB => {
    const pon = (sx, sy, sz, x, y, z, ry = 0) => { const g = boxGeo(sx, sy, sz, [2, 2]); xform(g, x, T + y, z, ry); LB.ouro.add(g); };
    const muro = (P, h, t, ameas) => { for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], L = Math.hypot(bx - ax, bz - az), ry = Math.atan2(az - bz, bx - ax), n = Math.max(1, Math.round(L / 3.2)), s = L / n;
      for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, x = ax + (bx - ax) * f, z = az + (bz - az) * f; pon(s + 0.15, h + 6, t, x, h / 2 - 3, z, ry); if (ameas) for (const o of [-s / 4, s / 4]) pon(s * 0.3, 0.95, t, x + Math.cos(ry) * o, h + 0.45, z - Math.sin(ry) * o, ry); }
      const [wx, wz] = C.pt((ax + bx) / 2, (az + bz) / 2); addOBB(wx, wz, L / 2, t / 2 + 0.05, C.rot + ry, h + 5, 'muralla', T - 5); } };
    muro([[-104.5, -178], [-117, -176.5], [-126, -169.5], [-132, -158]], 3.4, 1.3, true); muro([[-106.2, -176], [-107, -168.5]], 3.8, 1.1, true);
    muro([[-132, -158], [-131.2, -143], [-121.2, -134]], 1.6, 0.8); muro([[-115.3, -137.4], [-113.9, -143.6], [-109.6, -149.6], [-106.3, -152.6]], 1.6, 0.8);
    // porta en arco da liza, sempre aberta
    { const a = [-121.2, -134], b = [-115.3, -137.4], cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2, ry = Math.atan2(a[1] - b[1], b[0] - a[0]), en = u => [cx + Math.cos(ry) * u, cz - Math.sin(ry) * u];
      for (const s of [-1, 1]) { const [x, z] = en(s * 2.4); pon(2, 9.4, 1.1, x, -0.3, z, ry); const [wx, wz] = C.pt(x, z); addOBB(wx, wz, 1, 0.6, C.rot + ry, 10, 'muralla', T - 5); }
      { const s = new THREE.Shape(); s.moveTo(-1.5, 2.6); s.lineTo(-1.4, 2.6); s.absarc(0, 2.6, 1.4, Math.PI, 0, true); s.lineTo(1.5, 2.6); s.lineTo(1.5, 5); s.lineTo(-1.5, 5); s.lineTo(-1.5, 2.6); const g = new THREE.ExtrudeGeometry(s, { depth: 1.1, bevelEnabled: false, curveSegments: 10 }); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 3, u.getY(i) / 3); g.translate(0, 0, -0.55); xform(g, cx, T, cz, ry); LB.ouro.add(g); }
      for (const [o, h] of [[-1.7, 0.7], [0, 1.2], [1.7, 0.7]]) { const [x, z] = en(o); pon(1.1, h, 1.1, x, 4.9 + h / 2 - 0.2, z, ry); }
      for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const [x, z] = en(s * 1.35), n = 0.15 + k * 0.28, r = boxGeo(0.04, 3, 0.04); xform(r, x + Math.sin(ry) * -n, T + 1.55, z - Math.cos(ry) * n, ry); LB.metalDark.add(r); if (k === 2) for (const y of [0.5, 2.6]) { const q = boxGeo(0.05, 0.05, 1.3); xform(q, x + Math.sin(ry) * -n, T + y, z - Math.cos(ry) * n, ry); LB.metalDark.add(q); } } }
    // iúcas e pedras á beira do camiño
    for (const [x, z, s] of [[-104.5, -135, 1.2], [-103.2, -138, 1], [-125, -133.5, 1.1], [-101.5, -141, 0.9]]) for (let k = 0; k < 26; k++) { const a = k * 2.4, e = 0.25 + (k % 5) * 0.24, g = new THREE.ConeGeometry(0.05, 1.3 * s, 3); g.translate(0, 0.65 * s, 0); g.rotateX(e); g.rotateY(a); g.translate(x, T + 0.1, z); LB.vcol.add(colorize(g, k % 2 ? '#4d6b35' : '#3a5529')); }
  });
  // cubo (Torre Pequena): prisma ameado
  rixido(B, scene, C, -97, -181.8, LB => { const pon = (sx, sy, sz, x, y, z) => { const g = boxGeo(sx, sy, sz, [3, 3]); xform(g, x, T + y, z); LB.ouro.add(g); }, x = -97, z = -181.8, w = 6.8, d = 8.7;
    pon(w, 16, d, x, -0.5, z); for (const s of [-1, 1]) { pon(w + 0.5, 0.9, 0.7, x, 7.8, z + s * (d / 2 - 0.1)); pon(0.7, 0.9, d + 0.5, x + s * (w / 2 - 0.1), 7.8, z); for (const k of [-1, 0, 1]) { pon(1.35, 1.1, 0.7, x + k * 2.75, 8.75, z + s * (d / 2 - 0.1)); pon(0.7, 1.1, 1.35, x + s * (w / 2 - 0.1), 8.75, z + k * 3.6); } }
    addBoxCol(x - w / 2, z - d / 2, x + w / 2, z + d / 2, 13.5, 'torreon', T - 5); });
}

/* ---------- diante do mosteiro: céspede con pretil, plátanos podados e escalinata ---------- */
const CESPEDE = [[4, 10], [6, 18], [12, 21.5], [18, 21], [30, 15.6], [40, 10]];
function casteloXardin(B, scene, T) {
  const pon = (sx, sy, sz, x, y, z, ry = 0, bat = 'ouro') => { const g = boxGeo(sx, sy, sz, [3, 3]); xform(g, x, T + y, z, ry); B[bat].add(g); return g; };
  // pretil baixo arredor do céspede, con xardineiras de barro
  for (let i = 0; i < CESPEDE.length; i++) { const [ax, az] = CESPEDE[i], [bx, bz] = CESPEDE[(i + 1) % CESPEDE.length], L = Math.hypot(bx - ax, bz - az), ry = Math.atan2(az - bz, bx - ax), n = Math.max(1, Math.round(L / 3)); if (i === CESPEDE.length - 1) continue; // aberto cara á fachada
    for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, x = ax + (bx - ax) * f, z = az + (bz - az) * f; pon(L / n + 0.1, 1.4, 0.55, x, 0.05, z, ry); if (k % 2) { const g = boxGeo(0.7, 0.4, 0.4); xform(g, x, T + 0.95, z, ry); B.vcol.add(colorize(g, '#a5512f')); const h = new THREE.SphereGeometry(0.33, 7, 5); h.scale(1.1, 0.6, 0.7); xform(h, x, T + 1.2, z, ry); B.vcol.add(colorize(h, '#4c7a35')); } }
    const [wx, wz] = LM.mosteiro.pt((ax + bx) / 2, (az + bz) / 2); addOBB(wx, wz, L / 2, 0.3, LM.mosteiro.rot + ry, 5.75, 'muralla', T - 5); }
  // escalinata: sóbese polas dúas bandas ata o patamar da portada
  const alto = 0.9, n = 6, chanzo = (x0, x1, h) => { const q = boxGeo(x1 - x0, h + 0.6, 8.1, [3, 3]); xform(q, (x0 + x1) / 2, T + h / 2 - 0.3, 4.05); B.ouro.add(q); const l = new THREE.PlaneGeometry(x1 - x0, 8.1); l.rotateX(-Math.PI / 2); { const p = l.attributes.position, u = l.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 5, p.getZ(i) / 5); } xform(l, (x0 + x1) / 2, T + h + 0.012, 4.05); B.laxa.add(l); addSWRect(x0, 0, x1, 8.1, h); };
  chanzo(5.4, 21.6, alto); for (let k = 1; k < n; k++) { const h = alto * (n - k) / n, a = (k - 1) * 0.45; chanzo(21.6 + a, 22.05 + a, h); chanzo(4.95 - a, 5.4 - a, h); }
  pon(16.2, 0.7, 0.4, 13.5, alto + 0.35, 8.3); { const [x, z] = LM.mosteiro.pt(13.5, 8.3); addOBB(x, z, 8.1, 0.25, LM.mosteiro.rot, 5 + alto + 0.7, 'muralla', T - 5); }
  for (const x of [22.4, 23.9]) { const b = boxGeo(0.05, 0.95, 0.05); xform(b, x, T + (x < 23 ? 1.2 : 0.7), 1.2); B.metalDark.add(b); } { const b = boxGeo(1.7, 0.05, 0.05); xform(b, 23.15, T + 1.42, 1.2, 0, 0, -0.32); B.metalDark.add(b); }
  // plátanos de copa podada: tronco groso, brazos nodosos e varas novas
  const casca = std({ color: 0x6f5c45, roughness: 1, normalMap: TEX.grassN, envMapIntensity: 0.2 }), toros = [];
  const vara = (a, b, r0, r1) => { const d = new THREE.Vector3().subVectors(b, a), g = new THREE.CylinderGeometry(r1, r0, d.length(), 7); g.translate(0, d.length() / 2, 0); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()))); g.translate(a.x, a.y, a.z); toros.push(g); }, no = (p, r) => { const g = new THREE.SphereGeometry(r, 7, 6); g.scale(1, 0.85, 1); g.translate(p.x, p.y, p.z); toros.push(g); };
  for (const [x, z, k] of [[13, 15.8, 1.1], [22, 15, 1], [31, 11.8, 0.95]]) { const b = new THREE.Vector3(x, T, z), c = new THREE.Vector3(x + 0.1, T + 2.7 * k, z); vara(b, c, 0.52 * k, 0.36 * k); vara(b, new THREE.Vector3(x, T + 0.5, z), 0.72 * k, 0.5 * k); no(c, 0.55 * k);
    for (let i = 0; i < 5; i++) { const a = i * 1.257 + RR(-0.2, 0.2), d = new THREE.Vector3(c.x + Math.cos(a) * 1.3 * k, c.y + RR(0.3, 0.6), c.z + Math.sin(a) * 1.3 * k), e = new THREE.Vector3(d.x + Math.cos(a + RR(-0.5, 0.5)) * 1.1 * k, d.y + RR(0.1, 0.6), d.z + Math.sin(a + RR(-0.4, 0.4)) * 1.1 * k); vara(c, d, 0.3 * k, 0.23 * k); no(d, 0.3 * k); vara(d, e, 0.22 * k, 0.17 * k); no(e, 0.3 * k);
      for (let j = 0; j < 5; j++) { const q = a + RR(-1, 1), m = new THREE.Vector3(e.x + Math.cos(q) * 0.5, e.y + RR(0.5, 0.9), e.z + Math.sin(q) * 0.5), f = new THREE.Vector3(m.x + Math.cos(q) * 0.7, m.y + RR(-0.1, 0.6), m.z + Math.sin(q) * 0.7); vara(e, m, 0.05, 0.035); vara(m, f, 0.035, 0.015); } }
    addCircCol(x, z, 0.6, 4, 'arbore', T - 1); }
  { const m = new THREE.Mesh(mergeGeos(toros), casca); m.castShadow = m.receiveShadow = true; scene.add(m); }
  // panel de madeira e focos da torre
  for (const x of [41.4, 42.6]) { const b = boxGeo(0.1, 1.9, 0.1); xform(b, x, T + 0.95, 11.5); B.wood.add(b); } { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.8), std({ map: textTex('SAN VICENTE DO PINO', { w: 512, h: 300, bg: '#5a3a22', fg: '#f3e6c8', size: 40, border: '#d8c090' }), roughness: 0.8 })); const t = boxGeo(1.45, 0.9, 0.05); xform(t, 42, T + 1.5, 11.54); B.wood.add(t); s.position.set(42, T + 1.5, 11.58); scene.add(s); }
  for (const [x, z] of [[2, 11], [27, 8.8], [44.5, 9.5]]) { const p = new THREE.CylinderGeometry(0.06, 0.1, 3.6, 8); xform(p, x, T + 1.8, z); B.metalDark.add(p); const f = new THREE.CylinderGeometry(0.24, 0.15, 0.5, 6); xform(f, x, T + 3.8, z); B.white.add(f); const t = new THREE.ConeGeometry(0.28, 0.25, 6); xform(t, x, T + 4.17, z); B.metalDark.add(t); pushLamp({ x, y: T + 3.8, z }); addCircCol(x, z, 0.2, 5, 'farola', T - 1); }
}

/* ---------- ladeiras: piñeiros e frondosas, coa vista da torre despexada ---------- */
function casteloMonte(B, T, C, M) {
  const cx = HILL.x, cz = HILL.z; G.hillPines = [];
  for (let i = 0; i < 420; i++) { const a = R() * Math.PI * 2, r = RR(HILL.r0 + 5, HILL.r1 - 10), x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r, fol = R() < 0.55, k = RR(0.6, 1);
    if (inStreet(x, z, 3) || inRoad(x, z, 2, true) || obbOverlaps(x, z, 1.5, 1.5, 0, 0)) continue; if (fol) G.extraTrees.push([x, z, k]); else G.hillPines.push([x, terrainH(x, z), z]); }
  // punto de chegada: no camiño, coa torre e a fachada diante. A saída para os coches segue na rúa máis próxima
  let ga = 0, gd = 1e9; for (const r of ROADS) if (r.type === 'car' && r.name === 'Barrio de San Vicente') for (let s = 0; s <= r.len; s += 2) { const p = roadPoint(r, s), d = Math.hypot(p.x - cx, p.z - cz); if (d < gd) { gd = d; ga = Math.atan2(p.x - cx, p.z - cz); } }
  const [x, z] = M.pt(45, 6.5); G.castleGate = { x, z, yaw: M.yaw(-Math.PI / 2) }; G.castleOut = { x: cx + Math.sin(ga) * (HILL.r0 + 8.5), z: cz + Math.cos(ga) * (HILL.r0 + 8.5) };
  const [ax, az] = M.pt(47, 8.2); bench(B, ax, T, az, M.yaw(Math.PI));
}

/* chan que segue a costa do outeiro: pártese en triángulos pequenos e cada vértice baixa ao terreo */
function chanCosta(F, P, batch, y, uvm, lado = 3, local = false) {   // local: a textura segue o marco F, non os eixes do mapa
  const g0 = new THREE.ShapeGeometry(new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z)))), a = g0.attributes.position, ix = g0.index.array;
  let T = []; for (let i = 0; i < ix.length; i += 3) T.push([0, 1, 2].map(k => [a.getX(ix[i + k]), -a.getY(ix[i + k])]));
  const med = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], largo = () => T.reduce((m, [p, q, r]) => Math.max(m, Math.hypot(p[0] - q[0], p[1] - q[1]), Math.hypot(q[0] - r[0], q[1] - r[1]), Math.hypot(r[0] - p[0], r[1] - p[1])), 0);
  while (largo() > lado) T = T.flatMap(([p, q, r]) => { const m = med(p, q), n = med(q, r), o = med(r, p); return [[p, m, o], [m, q, n], [o, n, r], [m, n, o]]; });
  const pos = [], uv = []; for (const t of T) for (const q of t) { const [x, z] = F.pt(...q); pos.push(x, terrainH(x, z) + y, z); uv.push(...(local ? q : [x, z]).map(v => v / uvm)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  g.setIndex(pos.map((_, i) => i).slice(0, pos.length / 3)); batch.add(g);
}
const PRAZA_PAZO = [[-74.5, -96.6], [-76.1, -98.7], [-87.1, -105.2], [-84.7, -107.4], [-72.3, -103.5], [-64.5, -101], [-58.2, -98.5], [-48.8, -98.4], [-36, -92.6], [-34, -89], [-32.4, -82.3], [-32.4, -75.5], [-34.1, -70.6], [-37.7, -64.5], [-42.4, -59.9], [-52.9, -71.8]];
/* ---------- Pazo dos Condes: corpo alto con catro balcóns, corpo baixo coa portada en arco e o escudo ---------- */
function casteloPazo(B, scene, C) {
  const P0 = LM.pazo = frameAt(0, 0, ...C.pt(-53.1, -71.7), C.rot + 2.277), T = terrainH(...P0.pt(26, 0)), W1 = 20, W2 = 12.2, D1 = 26, D2 = 8.5, H1 = 10.4, H2 = 7.6;
  const pedras = texLaxas(13, [44, 16, -28], 0), escuras = texLaxas(12, [8, -14, -44], 0.07); for (const t of [pedras, escuras]) { t.map.pincel = t.map.image; t.map.image.fonte = true; }
  const cachote = t => std({ ...t, roughness: 0.95 }), claro = cachote(pedras), escuro = new Batch(cachote(escuras)), base = new Batch(claro), F = P0;
  const fondo = (x, P, w, h, t, k) => { const q = x.createPattern(t.map.pincel, 'repeat'), e = P.S(3.4) / t.map.pincel.width; q.setTransform(new DOMMatrix([e * 1.35, 0, 0, e, 0, 0])); x.fillStyle = q; x.fillRect(0, 0, P.W, P.H); blotches(x, P.W, P.H, 40, 10, 70, k, 0.04, 0.14); };
  const marco = (x, P, c, b, w, h, g = 0.3) => { ashlar(x, P, c - w / 2 - g, b - g, w + 2 * g, h + 2 * g, [158, 138, 106], 0.45); x.strokeStyle = 'rgba(50,36,18,.5)'; x.lineWidth = P.S(0.05); x.strokeRect(P.X(c - w / 2 - g), P.Y(b + h + g), P.S(w + 2 * g), P.S(h + 2 * g)); };
  const van = (x, ex, P, c, b, w, h, reixa, luz) => { marco(x, P, c, b, w, h); x.fillStyle = '#23292c'; x.fillRect(P.X(c - w / 2), P.Y(b + h), P.S(w), P.S(h)); if (luz) { ex.fillStyle = `rgba(255,214,150,${luz})`; ex.fillRect(P.X(c - w / 2), P.Y(b + h), P.S(w), P.S(h)); }
    for (const q of [x, ex]) { q.fillStyle = q === x ? '#d9d6cb' : '#000'; const t = P.S(0.07); for (const k of [0, 0.5, 1]) q.fillRect(P.X(c - w / 2 + w * k) - t / 2, P.Y(b + h), t, P.S(h)); for (let y = 0; y <= h + 0.01; y += h / Math.round(h / 0.55)) q.fillRect(P.X(c - w / 2), P.Y(b + y) - t / 2, P.S(w), t); if (reixa) { q.fillStyle = '#15171a'; for (let u = 0.12; u < w; u += 0.16) q.fillRect(P.X(c - w / 2 + u), P.Y(b + h), P.S(0.03), P.S(h)); } } };
  const esquinas = (x, P, w, h, a = 1) => { for (let y = 0, i = 0; y < h; y += 0.5, i++) { const q = i % 2 ? 0.55 : 0.95; if (a & 1) ashlar(x, P, 0, y, q, 0.5, [160, 142, 112], 0.5); if (a & 2) ashlar(x, P, w - q, y, q, 0.5, [160, 142, 112], 0.5); } };
  const vans = [4.3, 8.4, 11.9, 15.6];
  const alto = elevMat(elevTex(W1, H1, 26, (x, P, ex) => { fondo(x, P, W1, H1, pedras, '#a07a48'); esquinas(x, P, W1, H1, 3); for (const c of vans) { van(x, ex, P, c, 1.7, 1.25, 1.6, true, R() < 0.4 ? 0.8 : 0); van(x, ex, P, c, 4.75, 1.2, 2.5, false, R() < 0.5 ? 0.85 : 0); } x.fillStyle = 'rgba(74,58,34,.35)'; x.fillRect(0, 0, P.W, P.S(0.2)); }, { emissive: true, normal: 1.6 }), 0.9);
  const baixo = elevMat(elevTex(W2, H2, 28, (x, P, ex) => { fondo(x, P, W2, H2, escuras, '#4c3a24'); esquinas(x, P, W2, H2, 2); van(x, ex, P, 1.7, 5.05, 0.5, 1.15, false, 0.7); van(x, ex, P, 4.6, 5.05, 0.5, 1.15, false, 0); marco(x, P, 8.4, 5, 1.45, 1.2); for (const s of [-1, 1]) van(x, ex, P, 8.4 + s * 0.48, 5.05, 0.48, 1.15, false, s > 0 ? 0.8 : 0);
    // portada de sillares claros, arco e escudo
    x.fillStyle = '#b3a78f'; x.beginPath(); x.moveTo(P.X(2.4), P.Y(0)); x.lineTo(P.X(2.4), P.Y(3.9)); x.lineTo(P.X(7), P.Y(3.9)); x.lineTo(P.X(7), P.Y(0)); x.fill(); x.strokeStyle = 'rgba(60,46,26,.45)'; x.lineWidth = P.S(0.04); for (let k = 0; k <= 8; k++) { const a = Math.PI * k / 8; x.beginPath(); x.moveTo(P.X(4.7 + Math.cos(a) * 1.05), P.Y(1.75 + Math.sin(a) * 1.05)); x.lineTo(P.X(4.7 + Math.cos(a) * 2.2), P.Y(1.75 + Math.sin(a) * 2.1)); x.stroke(); }
    x.fillStyle = '#3d2015'; archPath(x, P, 4.7, 0, 2.1, 2.8); x.fill(); x.fillStyle = '#17110d'; x.fillRect(P.X(4.75), P.Y(2.4), P.S(0.95), P.S(2.4)); shield(x, P, 4.45, 3.4, 0.8, '#8f836c'); shield(x, P, 5.15, 3.4, 0.6, '#988c74'); }, { emissive: true, normal: 1.6 }), 0.9);
  const lado = elevMat(elevTex(D2, H2, 26, (x, P, ex) => { fondo(x, P, D2, H2, pedras, '#54401f'); esquinas(x, P, D2, H2, 3); van(x, ex, P, 2.9, 5, 0.7, 1.4, false, 0); van(x, ex, P, 6.4, 5, 0.6, 1.4, false, 0.6); }, { emissive: true, normal: 1.6 }), 0.9);
  // lados e costas do corpo alto: máis sobrios, con poucas fiestras
  const costas = (w, cs) => elevMat(elevTex(w, H1, 20, (x, P, ex) => { fondo(x, P, w, H1, pedras, '#a07a48'); esquinas(x, P, w, H1, 3); for (const c of cs) { van(x, ex, P, c, 5.2, 1.1, 1.7, false, R() < 0.4 ? 0.8 : 0); if (R() < 0.6) van(x, ex, P, c, 1.8, 0.9, 1.1, true, 0); } }, { emissive: true, normal: 1.6 }), 0.9);
  const tras = costas(W1, [3.5, 8, 12.5, 16.8]), flanco = costas(D1, [11, 15.5, 20, 23.6]);
  rixido(Object.assign({}, B, { escuro, base }), scene, F, 24, -4, (LB, g) => {
    const pon = (bat, sx, sy, sz, x, y, z, ry = 0, rz = 0) => { const q = boxGeo(sx, sy, sz, [3, 3]); xform(q, x, T + y, z, ry, 0, rz); LB[bat].add(q); };
    elevBox(g, W1, H1, D1, { pz: alto, nz: tras, nx: flanco, px: flanco }, W1 / 2, T, -D1 / 2, 0, claro); elevBox(g, W2, H2, D2, { pz: baixo, px: lado }, W1 + W2 / 2, T, -D2 / 2, 0, claro);
    pon('base', W1 - 0.04, 12, D1 - 0.04, W1 / 2, -5.98, -D1 / 2); pon('escuro', W2 - 0.04, 8, D2 - 0.04, W1 + W2 / 2, -3.98, -D2 / 2);
    { const r = hipRoof(W1, D1, 2.6, 4, 0.55); xform(r, W1 / 2, T + H1, -D1 / 2); LB.tile.add(r); const q = hipRoof(W2 + 0.6, D2, 1.7, 4, 0.5); xform(q, W1 + W2 / 2 - 0.3, T + H2, -D2 / 2); LB.tile.add(q); }
    pon('ouro', W1 + 0.5, 0.2, 0.5, W1 / 2, H1 - 0.1, 0.15); pon('ouro', W2 + 0.3, 0.16, 0.4, W1 + W2 / 2, H2 - 0.08, 0.12); pon('ouro', W2 + 0.3, 0.2, 0.42, W1 + W2 / 2 + 0.1, 4.25, 0.12);
    pon('tile', W1 + 1, 0.14, 0.5, W1 / 2, H1 + 0.06, 0.36); pon('tile', W2 + 0.9, 0.13, 0.45, W1 + W2 / 2 + 0.1, H2 + 0.05, 0.32);
    // farol con hedra entre os balcóns do medio
    for (let k = 0; k < 13; k++) { const q = new THREE.IcosahedronGeometry(RR(0.2, 0.42), 0); q.scale(1, 1, 0.5); xform(q, 10.15 + RR(-0.35, 0.35), T + RR(5.6, 7.9), 0.08, RR(-0.4, 0.4)); LB.vcol.add(colorize(q, pick(['#3f6a26', '#527f30', '#2f5420']))); }
    { const q = boxGeo(0.05, 0.05, 0.7), l = boxGeo(0.3, 0.45, 0.3), t = new THREE.ConeGeometry(0.28, 0.22, 4); xform(q, 10.15, T + 8.2, 0.35); xform(l, 10.15, T + 7.9, 0.7); xform(t, 10.15, T + 8.25, 0.7, Math.PI / 4); LB.metalDark.add(q); LB.metalDark.add(t); LB.vcol.add(colorize(l, '#e9dcb8')); }
    // balcóns de forxa sobre repisa de pedra
    for (const c of vans) { pon('ouro', 2, 0.16, 0.6, c, 4.6, 0.3); for (let k = 0; k <= 12; k++) { const b = boxGeo(0.03, 1, 0.03); xform(b, c - 0.95 + k * 1.9 / 12, T + 5.18, 0.56); LB.metalDark.add(b); } for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const b = boxGeo(0.03, 1, 0.03); xform(b, c + s * 0.95, T + 5.18, 0.1 + k * 0.17); LB.metalDark.add(b); } for (const y of [4.72, 5.68]) { const b = boxGeo(1.96, 0.05, 0.05); xform(b, c, T + y, 0.56); LB.metalDark.add(b); for (const s of [-1, 1]) { const q = boxGeo(0.04, 0.04, 0.56); xform(q, c + s * 0.95, T + y, 0.28); LB.metalDark.add(q); } } }
    // anexo baixo á esquerda, coa cheminea vella
    pon('escuro', 8.6, 12, 6, -4.3, -6.2, -3.2); { const r = hipRoof(8.8, 6, 1.5, 4, 0.3); xform(r, -4.3, T - 0.2, -3.2); LB.tile.add(r); } pon('escuro', 2.6, 3.4, 2.4, -6.4, 1.1, -2); pon('escuro', 1.9, 0.7, 1.8, -6.2, 3.1, -2); { const p = boxGeo(0.95, 2.1, 0.08); xform(p, -2, T - 1.75, -0.17); LB.vcol.add(colorize(p, '#c9c6bc')); }
    // hedra na esquina e no muro
    for (let k = 0; k < 46; k++) { const a = R(), s = RR(0.35, 0.8), q = new THREE.IcosahedronGeometry(s, 0); q.scale(1, 1, 0.55); const arriba = k < 24; xform(q, arriba ? W1 + W2 + RR(0, 0.5) : W1 + W2 + RR(-0.1, 0.35), T + (arriba ? 3.4 + a * 3.6 : 1.4 + a * 2.6), arriba ? -RR(0.3, 2.6) : -RR(2, D2 - 0.6), Math.PI / 2 + RR(-0.4, 0.4)); LB.vcol.add(colorize(q, pick(['#3f6a26', '#527f30', '#2f5420', '#5f8a38']))); }
    addBoxCol(0, -D1, W1, 0, H1 + 4, 'mosteiro', T - 5); addBoxCol(W1, -D2, W1 + W2, 0, H2 + 4, 'mosteiro', T - 5); addBoxCol(-8.6, -6.2, 0, -0.2, 3.8, 'mosteiro', T - 5);
  });
  escuro.build(scene); base.build(scene);
  // muro da dereita con reixa de lanzas; o adro de laxas chega ata a fachada
  const mur = new Batch(cachote(escuras)); inFrame(Object.assign({}, B, { mur }), scene, F.ox, F.oz, F.rot, LB => { const chan = (x, z) => terrainH(...F.pt(x, z)), pon = (bat, sx, sy, sz, x, y, z, ry) => { const q = boxGeo(sx, sy, sz, [3, 3]); xform(q, x, y, z, ry); LB[bat].add(q); };
    pon('mur', 3.2, 7, 0.7, 33.7, chan(33.7, 0) + 0.3, -0.45, 0); pon('ouro', 0.6, 5.4, 0.8, 35.3, chan(35.3, 0) + 0.2, -0.45, 0);
    const a = [35.6, -0.5], b = [47.5, -4.4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(a[1] - b[1], b[0] - a[0]), n = 4; for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, x = lerp(a[0], b[0], f), z = lerp(a[1], b[1], f), y = chan(x, z); pon('mur', L / n + 0.05, 4.4, 0.6, x, y - 0.8, z, ry); pon('ouro', L / n + 0.05, 0.14, 0.8, x, y + 1.45, z, ry); pon('metalDark', L / n, 0.05, 0.05, x, y + 2.65, z, ry); pon('metalDark', L / n, 0.05, 0.05, x, y + 1.65, z, ry);
      for (let j = 0; j < 12; j++) { const o = (j + 0.5) / 12 - 0.5, px = x + Math.cos(ry) * o * L / n, pz = z - Math.sin(ry) * o * L / n; pon('metalDark', 0.035, 1.25, 0.035, px, y + 2.1, pz, ry); const p = new THREE.ConeGeometry(0.06, 0.2, 4); xform(p, px, y + 2.83, pz); LB.metalDark.add(p); } }
    { const [x, z] = F.pt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); addOBB(x, z, L / 2, 0.35, F.rot + ry, 7.7, 'muralla', T - 5); const [u, v] = F.pt(33.8, -0.45); addOBB(u, v, 1.8, 0.4, F.rot, 8.8, 'muralla', T - 5); }
    // varanda baixa de ferro ao pé do corpo alto
    for (let k = 0; k < 64; k++) { const x = 0.4 + k * 0.3; pon('metalDark', 0.03, 0.85, 0.03, x, chan(x, 1.1) + 0.5, 1.1, 0); if (k % 8 === 4) pon('metalDark', 2.42, 0.05, 0.05, x - 0.15, chan(x, 1.1) + 0.93, 1.1, 0); }
    // maceteiros con arbustos xunto á portada
    for (const x of [22, 27.4]) { const y = chan(x, 1); pon('metalDark', 0.55, 0.9, 0.55, x, y + 0.45, 0.8, 0); const s = new THREE.SphereGeometry(0.42, 9, 7); xform(s, x, y + 1.2, 0.8); LB.vcol.add(colorize(s, '#3f6a2a')); addCircCol(x, 0.8, 0.4, 6, 'macetón', T - 5); } });
  mur.build(scene);
}
