'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Colexio da Antiga: a á longa que mira ao Parque dos Condes
   Tres andares de cachotería con cercos de granito e, enriba, a galería de dezasete
   arcos con balaústres e bólas; ao pé, a sebe, as árbores e o aparcadoiro do parque.
   Recreación propia a partir dunha foto de Oscar. Marco LM.comp: a fachada está no plano
   x = −90 e s corre pola parede dende a esquina da praza (0) ata o extremo de atrás (75).
   ========================================================== */
const ESCOLAPIOS = { x: -90, ancho: 16, longo: 75, base: 3.2, cornixa: 9.95, andar: 3.3,
  arcos: Array.from({ length: 17 }, (_, i) => 13.5 + i * 2.93),
  // fiestras rectas da galería: [centro, ancho, cega]
  rectas: [[3.7, 1, 0], [6.1, 1.5, 0], [8.4, 1.1, 0], [11.1, 1.1, 1], [62.9, 1.25, 0], [66, 1.35, 0], [68.5, 2.1, 0], [71, 1.4, 0]],
  // columnas de fiestras dos andares de cachotería: b = con balcón, c = cega
  vans: [[3.3], [5.5, 'b'], [7.7], [10.9, 'c'], [12.9], [15.9], [17.9], [20.8], [22.8], [26.1], [28.2], [32.2], [34.1], [36.7, 'b'], [38.9], [41], [44.3], [46.4], [49.5], [51.6], [54.9], [57.1], [60.5], [62.6], [66.2], [68.6, 'b'], [71]],
  sebe: z => -106.6 - (z - 177.7) * 0.0997 };   // beira do aparcadoiro
const GRANITO_VELLO = [158, 142, 112], GRANITO_CLARO = '#a99b7d';

/* ---------- pinceis ---------- */
/* cachotería: pedras de lousa e granito, desiguais, con moito morteiro claro */
function escCachote(x, P, u, v, w, h, o = {}) {
  const cor = o.cor || [[108, 102, 90], [128, 116, 98], [96, 95, 92], [88, 92, 94], [140, 126, 102], [122, 102, 84], [106, 86, 70], [146, 134, 114]];
  x.save(); x.beginPath(); x.rect(P.X(u), P.Y(v + h), P.S(w), P.S(h)); x.clip(); x.fillStyle = o.mort || '#a3977f'; x.fillRect(P.X(u), P.Y(v + h), P.S(w), P.S(h));
  for (let y = v; y < v + h;) { const a = RR(0.13, 0.34); for (let s = u - R() * 0.4; s < u + w;) { const l = RR(0.18, 0.78), c = cor[RI(0, cor.length - 1)], d = RR(-14, 12), j = () => RR(0.01, 0.055), t = RR(0, a * 0.25);
    x.fillStyle = `rgb(${c[0] + d},${c[1] + d},${c[2] + d})`; x.beginPath(); [[j(), t + j()], [l * RR(0.3, 0.6), j()], [l - j(), j() + a * RR(0, 0.2)], [l - j(), a - j() - a * RR(0, 0.2)], [l * RR(0.4, 0.7), a - j()], [j(), a - j() - a * RR(0, 0.25)]].forEach(([p, q], i) => x[i ? 'lineTo' : 'moveTo'](P.X(s + p), P.Y(y + q))); x.fill();
    x.fillStyle = 'rgba(20,16,10,.16)'; x.fillRect(P.X(s + 0.05), P.Y(y + 0.055), P.S(l - 0.1), P.S(0.035)); s += l; } y += a; }
  for (let k = 0; k < w * h * 0.12; k++) { x.fillStyle = R() < 0.5 ? 'rgba(60,54,40,.10)' : 'rgba(200,190,160,.10)'; x.beginPath(); x.ellipse(P.X(u + R() * w), P.Y(v + R() * h), P.S(RR(0.4, 1.6)), P.S(RR(0.3, 1)), 0, 0, 7); x.fill(); }
  x.restore();
}
/* fiestra con cerco de granito; o = { cega, balcon, luz } */
function escFiestra(x, ex, P, c, b, w, h, o = {}) {
  const u = c - w / 2, r = (a, d, l, t, cor, q = x) => { q.fillStyle = cor; q.fillRect(P.X(a), P.Y(d + t), P.S(l), P.S(t)); };
  if (!o.lisa) { ashlar(x, P, u - 0.32, b - 0.3, w + 0.64, h + 0.62, GRANITO_VELLO, 0.46); r(u - 0.36, b - 0.34, w + 0.72, 0.05, 'rgba(30,24,14,.45)'); r(u + w + 0.32, b - 0.3, 0.04, h + 0.62, 'rgba(30,24,14,.35)'); }
  if (o.cega) { ashlar(x, P, u, b, w, h, [140, 126, 102], 0.5); r(u, b + h - 0.09, w, 0.09, 'rgba(20,16,10,.55)'); r(u, b, 0.07, h, 'rgba(20,16,10,.4)'); return; }
  const g = x.createLinearGradient(0, P.Y(b + h), 0, P.Y(b)); g.addColorStop(0, '#22282b'); g.addColorStop(1, '#566268'); x.fillStyle = g; x.fillRect(P.X(u), P.Y(b + h), P.S(w), P.S(h)); if (o.luz) r(u, b, w, h, `rgba(255,212,148,${o.luz})`, ex);
  const m = '#6a6048', n = Math.max(2, Math.round(w / 0.42)), k = Math.round(h / 0.45); for (let i = 1; i < n; i++) r(u + w * i / n - 0.02, b, 0.04, h, m); for (let i = 1; i < k; i++) r(u, b + h * i / k - 0.02, w, 0.04, m); for (const a of [u, u + w / 2 - 0.05, u + w - 0.08]) r(a, b, a === u + w / 2 - 0.05 ? 0.1 : 0.08, h, m); r(u, b + h - 0.08, w, 0.08, m); r(u, b, w, 0.08, m);
  r(u, b + h - 0.16, w, 0.16, 'rgba(12,10,8,.55)'); r(u, b, 0.09, h, 'rgba(12,10,8,.4)');
}
/* alzado con zócolo soterrado: as alturas contan dende o chan da praza */
function escAlzado(W, fn) {
  const { base, cornixa, andar } = ESCOLAPIOS, H = COLEXIO.H;
  const m = elevMat(elevTex(W, H + base, 32, (x, Q, ex) => { const P = { W: Q.W, H: Q.H, ppm: Q.ppm, X: Q.X, S: Q.S, Y: v => Q.Y(v + base) };
    escCachote(x, P, 0, -base, W, cornixa + base); ashlar(x, P, 0, cornixa, W, H - cornixa, GRANITO_VELLO, 0.46, { long: true });
    for (const v of [-0.05, andar - 0.1, andar * 2 - 0.1]) { ashlar(x, P, 0, v, W, 0.42, GRANITO_VELLO, 0.42, { long: true }); x.fillStyle = 'rgba(30,24,14,.4)'; x.fillRect(0, P.Y(v), P.S(W), P.S(0.05)); }
    ashlar(x, P, 0, cornixa - 0.62, W, 0.62, GRANITO_VELLO, 0.62, { long: true });
    fn(x, P, ex);
    cxImposta(x, P, W, cornixa, 0.42); cxImposta(x, P, W, H - 0.85, 0.85);
    // choiva e brión baixo as cornixas
    for (let k = 0; k < W * 1.6; k++) { const u = R() * W, y = R() < 0.5 ? cornixa : H - 0.85, l = RR(0.3, 1.5), g = x.createLinearGradient(0, P.Y(y), 0, P.Y(y - l)); g.addColorStop(0, 'rgba(44,42,28,.34)'); g.addColorStop(1, 'rgba(44,42,28,0)'); x.fillStyle = g; x.fillRect(P.X(u), P.Y(y), P.S(RR(0.08, 0.5)), P.S(l)); }
  }, { emissive: true, normal: 1.5 }), 0.9);
  m.color.setRGB(1.42, 1.44, 1.5); if (m.userData.pbrK) m.userData.pbrK.w = 0.02;      // aquí hai lousa gris, que non é vidro
  return m;   // esta cara mira ao norte e case nunca lle dá o sol
}

/* ---------- a á ---------- */
function escolapiosLado(B, scene, C) {
  const E = ESCOLAPIOS, { x: X, ancho: A, longo: L, base, cornixa, andar } = E, H = COLEXIO.H, z0 = COLEXIO.z0, z1 = z0 + L, luz = p => R() < p ? RR(0.5, 0.85) : 0;
  const pedra = std({ map: TEX.stone, normalMap: TEX.stoneN, roughness: 0.9, envMapIntensity: 0.35 }); pedra.color.setRGB(1.62, 1.5, 1.27); pbrMat(pedra, 'granito', [3, 3], { patina: true, fondo: 1.5 }); const B2 = Object.assign({}, B, { granito: new Batch(pedra) });
  // toda a peza segue o terreo da esquina da praza: a parede baixa ata o chan do aparcadoiro
  rixido(B2, scene, C, X, z0, (LB, grp) => {
    const pon = (bat, w, h, d, x, y, z, ry = 0) => { const g = boxGeo(w, h, d, [3, 3]); xform(g, x, y, z, ry); LB[bat].add(g); }, cara = (W, x, z, ry, fn) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H + base), escAlzado(W, fn)); m.position.set(x, (H - base) / 2, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; grp.add(m); };
    pon('granito', A - 0.1, H + base - 0.2, L - 14.1, X + A / 2, (H - base) / 2 - 0.1, z0 + 14 + (L - 14) / 2 - 0.05);
    const andares = (x, P, ex, c, tipo, cegos) => { for (let k = 0; k < 3; k++) { const v = k * andar, b = tipo === 'b'; if (b) escFiestra(x, ex, P, c, v + 0.42, 1.55, 2.42, { luz: luz(0.12) }); else escFiestra(x, ex, P, c, v + (k ? 0.95 : 1), 0.84, k ? 1.72 : 1.3, { luz: luz(0.12), cega: tipo === 'c' || cegos && cegos(k) }); } };
    const cantos = (x, P, W) => { for (const u of [0, W - 1.25]) { ashlar(x, P, u, -base, 1.25, cornixa + base, GRANITO_VELLO, 0.55); x.fillStyle = 'rgba(30,24,14,.35)'; x.fillRect(P.X(u ? u : 1.22), P.Y(cornixa), P.S(0.05), P.S(cornixa + base)); } };
    const recta = (x, P, ex, c, w, cega) => { escFiestra(x, ex, P, c, 11.85, w, 2, { cega, lisa: 1, luz: luz(0.15) }); x.fillStyle = '#3f3828'; x.fillRect(P.X(c - w / 2), P.Y(11.75), P.S(w), P.S(1)); x.fillStyle = GRANITO_CLARO; x.fillRect(P.X(c - w / 2 - 0.08), P.Y(11.85), P.S(w + 0.16), P.S(0.14)); const n = Math.round(w / 0.3); for (let k = 0; k < n; k++) { const u = c - w / 2 + w * (k + 0.5) / n; x.fillRect(P.X(u - 0.045), P.Y(11.72), P.S(0.09), P.S(0.94)); x.fillRect(P.X(u - 0.085), P.Y(11.35), P.S(0.17), P.S(0.3)); } };
    // cara ao parque
    cara(L, X - 0.03, z0 + L / 2, -Math.PI / 2, (x, P, ex) => { cantos(x, P, L);
      for (const [c, t] of E.vans) andares(x, P, ex, c, t, c < 8 ? k => k === 1 || k === 0 && c < 4 : null);
      for (const c of E.arcos) cxArco(x, ex, P, c, 10.78, 1.95, 3.6, luz(0.14), true, ['#454f54', '#8b979b'], '#5f573f');
      for (const [c, w, q] of E.rectas) recta(x, P, ex, c, w, q); });
    // testeiro de atrás, case cego, e cara aos patios
    cara(A, X + A / 2, z1 + 0.02, 0, (x, P, ex) => { cantos(x, P, A); ashlar(x, P, 1.25, cornixa + 0.42, 0.01, 1, GRANITO_VELLO, 0.5); escCachote(x, P, 1.25, cornixa + 0.42, A - 2.5, H - cornixa - 1.27); for (const c of [2.6, A - 2.6]) { escFiestra(x, ex, P, c, 11.4, 0.8, 2, { cega: 1 }); escFiestra(x, ex, P, c, andar * 2 + 0.8, 0.8, 1.8, { cega: 1 }); } });
    cara(L - 14, X + A + 0.02, z0 + 14 + (L - 14) / 2, Math.PI / 2, (x, P, ex) => { cantos(x, P, L - 14); for (let c = 3.4; c < L - 16; c += 3.6) { andares(x, P, ex, c); recta(x, P, ex, c, 1.2, 0); } });
    // cornixas, impostas e cantos en volume
    const zm = z0 + L / 2, volta = (y, h, s) => { pon('granito', s, h, L + s, X - s / 2, y, zm + s / 2); pon('granito', A + s, h, s, X + A / 2 + s / 2, y, z1 + s / 2); pon('granito', s, h, L - 14, X + A + s / 2, y, z0 + 14 + (L - 14) / 2); };
    volta(cornixa + 0.17, 0.24, 0.3); volta(cornixa + 0.36, 0.15, 0.5); volta(H - 0.6, 0.3, 0.26); volta(H - 0.3, 0.3, 0.55); volta(H - 0.07, 0.14, 0.75); volta(0.16, 0.42, 0.1); volta(andar + 0.11, 0.36, 0.09); volta(andar * 2 + 0.11, 0.36, 0.09);
    for (const z of [z0 + 0.62, z1 - 0.62]) pon('granito', 0.16, cornixa + base, 1.25, X - 0.04, (cornixa - base) / 2, z);
    // pilastras entre os arcos, cunha bóla enriba de cada unha
    const pil = [1.1, 2.4, 4.9, 7.3, 9.7, ...Array.from({ length: 18 }, (_, i) => 13.5 + (i - 0.5) * 2.93), 64.4, 67.1, 69.9, 72.3, 73.9];
    for (const s of pil) { pon('granito', 0.16, H - cornixa - 1.2, 0.42, X - 0.06, (H + cornixa) / 2 - 0.2, z0 + s); pon('granito', 0.44, 0.62, 0.44, X + 0.25, H + 0.31, z0 + s); pon('granito', 0.56, 0.12, 0.56, X + 0.25, H + 0.64, z0 + s); const g = new THREE.CylinderGeometry(0.12, 0.24, 0.3, 8), b = new THREE.SphereGeometry(0.27, 10, 8); xform(g, X + 0.25, H + 0.84, z0 + s); xform(b, X + 0.25, H + 1.18, z0 + s); LB.granito.add(g); LB.granito.add(b); }
    // balaústres e arquivoltas da galería, peitorís e balcóns de ferro
    for (const c of E.arcos) { pon('granito', 0.16, 0.14, 2.05, X - 0.08, 11.78, z0 + c); const g = new THREE.TorusGeometry(1.12, 0.09, 5, 16, Math.PI); xform(g, X - 0.05, 13.4, z0 + c, -Math.PI / 2); LB.granito.add(g); for (const s of [-1, 1]) pon('granito', 0.14, 0.16, 0.34, X - 0.06, 13.32, z0 + c + s * 1.12); }
    for (const [c, t] of E.vans) for (let k = 0; k < 3; k++) if (t === 'b') { const y = k * andar + 0.5, f = (h, d, v, s) => { const g = boxGeo(0.04, h, d); xform(g, X - 0.12, y + v, z0 + c + s); LB.metalDark.add(g); }; f(0.05, 1.6, 0.95, 0); f(0.04, 1.6, 0.1, 0); for (let q = -6; q <= 6; q++) f(0.9, 0.022, 0.5, q * 0.128); } else pon('granito', 0.14, 0.13, 1.45, X - 0.05, k * andar + (k ? 0.84 : 0.89), z0 + c);
    { const g = new THREE.CylinderGeometry(0.06, 0.06, 6, 8); xform(g, X + A / 2, 3.4 - base, z1 + 0.12); LB.metalDark.add(g); }
    { const r = hipRoof(A, L, 3.2, 4, 0.5); xform(r, X + A / 2, H, zm); LB.tile.add(r); } for (const [s, w, h] of [[37.5, 0.7, 2.2], [49, 1.5, 2]]) { pon('granito', w, h, w, X + 3, H + h / 2 + 0.6, z0 + s); pon('granito', w + 0.25, 0.14, w + 0.25, X + 3, H + h + 0.66, z0 + s); }
    addBoxCol(X, z0 + 14, X + A, z1, H + 4, 'colexio');
  });
  B2.granito.build(scene);
}

/* ---------- entre o Colexio e o parque: sebe, árbores e o aparcadoiro cheo ---------- */
function escolapiosParque(B, scene, Q) {
  const F = LM.comp, E = ESCOLAPIOS, vila = _rng; _rng = mulberry32(1995);
  const of = k => ({ polygonOffset: true, polygonOffsetFactor: k, polygonOffsetUnits: k }), M = { chapa: loteChapa(), vidro: loteVidro(), asfalto: new Batch(std({ map: MAT.asphRoad.map, normalMap: MAT.asphRoad.normalMap, color: MAT.asphRoad.color, roughness: 0.95, ...of(-2) }), { cast: false }), herba: new Batch(std({ map: TEX.grass, roughness: 1, ...of(-3) }), { cast: false }) };
  const pon = (bat, g, x, z, cor) => { const [a, b] = F.pt(x, z); xform(g, a, terrainH(a, b), b, F.rot); relRigid(g, a, b); bat.add(cor ? colorize(g, cor) : g); };
  // beira limpa entre o asfalto e a herba
  const e = E.sebe, tira = (za, zb, d0, d1, bat, y, uv) => chanCosta(F, [[e(za) + d0, za], [e(zb) + d0, zb], [e(zb) + d1, zb], [e(za) + d1, za]], bat, y, uv, 4);
  tira(177.7, 287, -5, 0.2, M.asfalto, 0.058, 12); tira(174, 287, 0.2, 5.5, M.herba, 0.064, 4);
  // sebe de ramallos secos cunha malla verde por tras
  const cores = ['#4a5230', '#3f4a2b', '#565434', '#4d4631', '#38432a'], vai = Q === 'low' ? 1.2 : 0.55;
  for (let z = 176; z < 268; z += vai) { const x = e(z) + 1.5; for (let k = 0; k < 3; k++) { const g = new THREE.IcosahedronGeometry(vai * 0.5 + 0.2, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = 0.8 + Math.abs(Math.sin(p.getX(i) * 13 + p.getY(i) * 11 + p.getZ(i) * 17 + z)) * 0.5; p.setXYZ(i, p.getX(i) * q * 0.75, p.getY(i) * q, p.getZ(i) * q); } g.computeVertexNormals(); g.translate(0, 0.35 + k * 0.5 + RR(-0.1, 0.14), 0); pon(B.vcol, g, x + RR(-0.15, 0.15), z, cores[RI(0, 4)]); } }
  for (let z = 176; z < 268; z += 4) { const g = boxGeo(0.05, 1.3, 4.02); g.translate(0, 0.7, 0); pon(B.vcol, g, e(z + 2) + 2.3, z + 2, '#2f5a48'); const [a, b] = F.pt(e(z + 2) + 1.7, z + 2); addOBB(a, b, 0.8, 2, F.rot + 0.1, 1.7, 'sebe', terrainH(a, b)); }
  // cerdeira do outono, de pólas retortas, e dúas árbores nuas
  escArbore(B, pon, -98.5, 209, 6.4, 1); escArbore(B, pon, -99.5, 226, 7, 0); escArbore(B, pon, -99, 235, 7.4, 0);
  for (const [x, z] of [[-98.5, 209], [-99.5, 226], [-99, 235]]) { const [a, b] = F.pt(x, z); addCircCol0(a, b, 0.3, 5, 'arbore', terrainH(a, b)); }
  // coches fixos nas prazas que quedan máis preto; esas prazas deixan de contar para os coches do xogo
  const max = Q === 'low' ? 12 : 20, libres = G.parking.map(q => [q, ...F.inv(q.x, q.z)]).filter(([, x, z]) => x > -122 && x < -106 && z > 178 && z < 262), usa = libres.filter((_, i) => i % Math.ceil(libres.length / max) === 0), fora = new Set(usa.map(q => q[0]));
  usa.forEach(([q, x, z], k) => cocheFixo(B, M, F, pon, x, z, q.yaw - F.rot, k * 5 + 2, 0.06)); G.parking = G.parking.filter(q => !fora.has(q));
  // farois altos e negros de foco plano
  for (const z of [186, 212, 238, 264]) { const x = e(z) + 0.6, poste = new THREE.CylinderGeometry(0.06, 0.1, 8.4, 8), foco = boxGeo(0.95, 0.1, 0.32); poste.translate(0, 4.2, 0); foco.translate(-0.4, 8.4, 0); pon(B.metalDark, poste, x, z); pon(B.metalDark, foco, x, z); const [a, b] = F.pt(x, z), [c, d] = F.pt(x - 0.6, z), y = terrainH(a, b); addCircCol0(a, b, 0.14, 8, 'farola', y); G.lamps.push({ x: c, y: y + 8.2, z: d }); }
  for (const k in M) M[k].build(scene); _rng = vila;
}
function escArbore(B, pon, x, z, alto, folla) {
  const up = new THREE.Vector3(0, 1, 0), casca = folla ? '#4a4a30' : '#5a5247', pola = (a, d, l, r, n) => { const b = a.clone().addScaledVector(d, l), g = new THREE.CylinderGeometry(r * 0.66, r, l * 1.05, n > 2 ? 7 : 4); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d))); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); pon(B.vcol, g, x, z, casca);
    if (folla && n < 3) for (let k = 0; k < 9; k++) { const h = new THREE.IcosahedronGeometry(RR(0.14, 0.3), 0); h.scale(1, 1.7, 1); h.translate(b.x + RR(-0.6, 0.6), b.y - RR(0, 1.5), b.z + RR(-0.6, 0.6)); pon(B.vcol, h, x, z, ['#b5792a', '#c08c34', '#9c6a28', '#8a7a34'][k % 4]); }
    if (n) for (let k = 0, m = n > 3 ? 4 : n > 1 ? 3 : 2; k < m; k++) { const t = k / m * 6.28 + R() * 1.4, s = RR(0.55, 0.95); pola(b, new THREE.Vector3(d.x * 0.6 + Math.cos(t) * s, d.y * (folla && n < 3 ? 0.1 : 0.55) + RR(0.1, 0.45), d.z * 0.6 + Math.sin(t) * s).normalize(), l * RR(0.6, 0.8), r * 0.62, n - 1); } };
  pola(new THREE.Vector3(0, -0.4, 0), new THREE.Vector3(0.12, 1, 0.1).normalize(), alto * 0.3, alto * 0.034, 4);
}
