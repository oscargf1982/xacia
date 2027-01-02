'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · a lagoa e a fonte grande do Parque dos Condes
   O regueiro das Malloadas entra no parque por baixo da rúa, fai a lagoa
   do chorro alto, pasa a ponte de pedra dos dous ollos e baixa ao Cabe.
   Segundo as fotos de Oscar. O trazado sae de OpenStreetMap.
   Cárgase antes ca core.js: aquí arriba só hai cálculo do terreo.
   Nada deste ficheiro gasta azar do mundo (R): se o gastase, cambiarían
   as casas e as árbores de toda a vila.
   ========================================================== */
const LAGOA = {
  // eixo da auga, do Cabe á rúa: [x, z, medio ancho]. A auga chega 2 m máis adentro ca o medio ancho
  eixo: [[-376.6, 491.9, 5], [-357.4, 507.3, 5], [-346.8, 509.1, 4.8], [-332.2, 514.3, 5], [-312, 526, 5.2], [-297, 535, 6], [-289, 538, 6.2], [-281, 540, 9.5], [-276, 541.3, 12.2], [-270, 543, 13], [-263, 544.5, 11.8], [-254, 543, 8.2], [-243, 542.3, 7], [-236, 542.6, 6.2], [-228, 542.9, 5.7], [-212, 542.6, 5.7]],
  caixa: [-395, -205, 470, 580],                // fóra de aquí nin se mira
  beira: 3.5,                                   // ata onde baixa a herba, medido dende o bordo
  chorro: [-269.5, 546, 10.5],                  // x, z, altura
  // liña do paseo xunto á rúa: alí remata o corte do terreo e, 1,3 m antes, está o muro cos ollos
  corte: { x: -231.7, z: 574.7, nx: 0.887, nz: 0.461, d: -1.7, muro: -3 },
};
{ const E = LAGOA.eixo, r = { e: 99, px: 0, pz: 0, tx: 1, tz: 0, hw: 5 }, C = LAGOA.corte;
  const alen = (x, z) => (x - C.x) * C.nx + (z - C.z) * C.nz;
  /* punto do eixo máis próximo; e = distancia á beira (negativa dentro) */
  LAGOA.preto = (x, z) => {
    r.e = 99; const b = LAGOA.caixa; if (x < b[0] || x > b[1] || z < b[2] || z > b[3] || alen(x, z) > C.d) return r;
    for (let i = 1; i < E.length; i++) { const a = E[i - 1], q = E[i], dx = q[0] - a[0], dz = q[1] - a[1], L2 = dx * dx + dz * dz; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t; const px = a[0] + dx * t, pz = a[1] + dz * t, hw = a[2] + (q[2] - a[2]) * t, e = Math.hypot(x - px, z - pz) - hw; if (e < r.e) { const L = Math.sqrt(L2); r.e = e; r.px = px; r.pz = pz; r.hw = hw; r.tx = dx / L; r.tz = dz / L; } }
    return r;
  };
  LAGOA.e = (x, z) => LAGOA.preto(x, z).e;
  LAGOA.alen = alen;
}
/* o terreo: a herba baixa suave ata a auga e logo afonda (auga a -1,05; fondo entre -3,2 e -4) */
LAGOA.chan = (x, z, h) => {
  const e = LAGOA.e(x, z); if (e >= LAGOA.beira) return h;
  const y = e > -2 ? -1.05 * Math.pow((LAGOA.beira - e) / (LAGOA.beira + 2), 1.4) : -1.05 - 2.2 * sstep(0, 3.5, -2 - e) - 0.8 * sstep(3, 9, -2 - e);
  return Math.min(h, h + y);
};
LAGOA.ponte = r => { const m = r.pts[Math.floor(r.pts.length / 2)], a = r.pts[0]; return LAGOA.e(m[0], m[1]) < 2 || LAGOA.e((a[0] + m[0]) / 2, (a[1] + m[1]) / 2) < 2; };
/* ¿a liña recta entre dous puntos pasa pola auga? (paseantes) */
LAGOA.corta = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 3); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n); if (LAGOA.e(x, z) < 0.5 && !bridgeAt(x, z)) return true; } return false; };
/* cadros de herba de 5 m (os de fillPoly) que pisa a beira: quítaos city.js e cóbreos a malla fina */
LAGOA.cadro = (cx, cz) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (LAGOA.e(cx + i * 2.5, cz + j * 2.5) < LAGOA.beira + 1.2) return true; return false; };

/* ---------- chan fino ---------- */
/* `L`: a lagoa ou o regato. altura: canto se esaxera o afondamento para a cor do fondo */
function lagoaChan(scene, L = LAGOA) {
  const q = G.groundGrid, gm = G.groundMesh.geometry, Y = gm.attributes.position.array, IX = gm.index.array, seg = q.n - 1, [x0, x1, z0, z1] = L.caixa, ka = L.altura || 1, marca = new Set();
  // celas da malla grosa que tocan algún cadro quitado
  for (let x = Math.floor(x0 / 5) * 5; x < x1; x += 5) for (let z = Math.floor(z0 / 5) * 5; z < z1; z += 5) if (L.cadro(x + 2.5, z + 2.5)) for (const a of [0.01, 4.99]) for (const b of [0.01, 4.99]) marca.add(Math.floor((z + b - q.z0) / q.c) * seg + Math.floor((x + a - q.x0) / q.c));
  for (const k of marca) IX.fill(0, k * 6, k * 6 + 6); gm.index.needsUpdate = true;      // fóra os triángulos grosos
  const n = Math.ceil(q.c / (MINIMA.on && L.paso ? 1.7 : L.paso || 1.15)), V = new Map(), P = [], C = [], U = [], A = [], I = [], S = [], parques = AREAS.filter(a => a.t === 'park' || a.t === 'grass');
  const grosa = (i, j) => Y[(j * q.n + i) * 3 + 1];
  const vert = (gi, gj, y) => { const k = gi + ',' + gj; let v = V.get(k); if (v !== undefined) return v; const x = q.x0 + gi * q.c / n, z = q.z0 + gj * q.c / n; v = P.length / 3; V.set(k, v); P.push(x, y, z); A.push(y * ka); U.push(x / 10, z / 10); let c = [0.9, 0.9, 0.86]; if (parques.some(a => inPoly(x, z, a.p))) c = [0.479, 0.745, 0.323]; const lama = sstep(-0.62, -1, y * ka); C.push(lerp(c[0], 0.3, lama), lerp(c[1], 0.27, lama), lerp(c[2], 0.17, lama)); return v; };
  for (const k of marca) {
    const j = Math.floor(k / seg), i = k % seg, ten = (a, b) => marca.has((j + b) * seg + i + a);
    const id = []; for (let b = 0; b <= n; b++) for (let a = 0; a <= n; a++) {
      // no bordo coa malla grosa hai que ir pola súa mesma recta, para que non quede fenda
      let y = null; const fa = a / n, fb = b / n; if (a === 0 && !ten(-1, 0)) y = lerp(grosa(i, j), grosa(i, j + 1), fb); else if (a === n && !ten(1, 0)) y = lerp(grosa(i + 1, j), grosa(i + 1, j + 1), fb); else if (b === 0 && !ten(0, -1)) y = lerp(grosa(i, j), grosa(i + 1, j), fa); else if (b === n && !ten(0, 1)) y = lerp(grosa(i, j + 1), grosa(i + 1, j + 1), fa);
      if (y === null) y = terrainH(q.x0 + (i + fa) * q.c, q.z0 + (j + fb) * q.c); id.push(vert(i * n + a, j * n + b, y)); }
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const o = b * (n + 1) + a; I.push(id[o], id[o + n + 1], id[o + 1], id[o + n + 1], id[o + n + 2], id[o + 1]); }
    for (const [da, db, f] of [[-1, 0, t => t * (n + 1)], [1, 0, t => t * (n + 1) + n], [0, -1, t => t], [0, 1, t => n * (n + 1) + t]]) if (!ten(da, db)) for (let t = 0; t < n; t++) S.push([id[f(t)], id[f(t + 1)]]);
  }
  // saia: tapa a fenda que poida abrir o relevo
  for (const [a, b] of S) { const o = P.length / 3; for (const v of [a, b]) { P.push(P[v * 3], P[v * 3 + 1] - 0.7, P[v * 3 + 2]); A.push(0); U.push(U[v * 2], U[v * 2 + 1]); C.push(C[v * 3], C[v * 3 + 1], C[v * 3 + 2]); } I.push(a, o, b, b, o, o + 1, a, b, o, b, o + 1, o); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('altura', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I); g.computeVertexNormals(); { const nn = g.attributes.normal; for (const v of new Set(S.flat())) nn.setXYZ(v, 0, 1, 0); } g.userData.noTess = true;
  if (!MAT.lagoa) { MAT.lagoa = std({ map: TEX.grass, normalMap: TEX.grassN, roughness: 1, vertexColors: true, envMapIntensity: 0.35 }); fondoDoRio(MAT.lagoa); }
  const poe = g => { const m = new THREE.Mesh(g, MAT.lagoa); m.receiveShadow = true; scene.add(m); return m; }; if (L === LAGOA) { LAGOA.malla = poe(g); return; }
  // o regato é longo: en anacos de 120 m, para non debuxar o que queda fóra da vista
  const por = new Map(); for (let i = 0; i < I.length; i += 3) { const c = Math.floor(P[I[i] * 3] / 120); if (!por.has(c)) por.set(c, []); por.get(c).push(I[i], I[i + 1], I[i + 2]); }
  for (const J of por.values()) { const h = new THREE.BufferGeometry(), b = new THREE.Box3(), v = new THREE.Vector3(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(J); for (const i of J) b.expandByPoint(v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])); h.boundingBox = b; h.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); h.boundingSphere.radius += 12; h.userData.noTess = true; poe(h); }
}
function lagoaAuga(scene) {
  const E = LAGOA.eixo, S = [], P = [], N = [], U = [], A = [], I = [], C = 12; let along = 0;
  for (let i = 1; i < E.length; i++) { const a = E[i - 1], b = E[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.5); for (let k = i > 1 ? 1 : 0; k <= n; k++) { const s = [0, 1, 2].map(q => lerp(a[q], b[q], k / n)); if (riverRaw(s[0], s[1]) > -1.4 && LAGOA.alen(s[0], s[1]) < LAGOA.corte.d - 0.3) S.push(s); } }
  for (let i = 0; i < S.length; i++) {
    const p = S[i], a = S[Math.max(0, i - 2)], b = S[Math.min(S.length - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l, w = p[2] - 0.4; if (i) along += Math.hypot(p[0] - S[i - 1][0], p[1] - S[i - 1][1]);
    for (let k = 0; k <= C; k++) { const s = k / C * 2 - 1, x = p[0] - tz * w * s, z = p[1] + tx * w * s; P.push(x, XA_AUGA, z); N.push(0, 1, 0); U.push(x / 22, z / 22); A.push(Math.max(0, p[2] - 2 - Math.abs(w * s)), -1 - along, w * s); if (i && k) { const o = i * (C + 1) + k, q = o - C - 1; I.push(q - 1, q, o - 1, q, o, o - 1); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aRio', new THREE.Float32BufferAttribute(A, 3)); g.setIndex(I); g.userData.noTess = true;
  const m = new THREE.Mesh(g, MAT.rio); m.receiveShadow = !appMode(); m.renderOrder = 2; scene.add(m); RIO.U.uChorro.value.set(LAGOA.chorro[0], LAGOA.chorro[1], 1);
}

/* ---------- auga que salta ----------
   Unha soa malla por fonte: cada chorro é unha superficie de revolución con pingas que corren pola textura.
   aChor = (altura do pé, fase, velocidade da textura) */
function chorroMat(quen = 'chorro') {
  if (MAT[quen]) return MAT[quen];
  const rnd = mulberry32(714), c = cnv(128, 256), x = c.getContext('2d'); x.fillStyle = '#4a4a4a'; x.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 90; i++) { const a = rnd() * 128, b = rnd() * 256, h = 14 + rnd() * 70, v = 60 + rnd() * 120 | 0; x.fillStyle = `rgb(${v},${v},${v})`; for (const o of [0, -256]) x.fillRect(a, b + o, 1 + rnd() * 1.6, h); }
  for (let i = 0; i < 620; i++) { const a = rnd() * 128, b = rnd() * 256, r = 0.6 + rnd() * 1.7, v = 170 + rnd() * 85 | 0; x.fillStyle = `rgb(${v},${v},${v})`; for (const o of [0, 256, -256]) { x.beginPath(); x.ellipse(a, b + o, r, r * 1.7, 0, 0, 7); x.fill(); } }
  const t = toTex(c, true, false); t.viva = true;     // pequena: nos móbiles queda sempre aberta, para que os chorros non cambien ao achegarse
  const m = parcheMaterial(std({ color: new THREE.Color(1.5, 1.56, 1.6), alphaMap: t, vertexColors: true, transparent: true, roughness: 0.35, emissive: 0xffc27a, emissiveIntensity: 0, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 0.6 }), 'chorro', sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aChor; uniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>
vUv.y -= fract(uT * aChor.z); transformed.y = aChor.x + (position.y - aChor.x) * (.93 + .05 * sin(uT * 1.7 + aChor.y) + .02 * sin(uT * 7.3 + aChor.y * 3.));`);
  });
  return MAT[quen] = nightMat(m, 0.03, 0.75);
}
class Chorros {
  constructor() { this.P = []; this.N = []; this.U = []; this.C = []; this.A = []; this.I = []; }
  /* perfil: lista de [altura, raio, opacidade] dende o pé ata o cumio */
  torre(x, z, y0, perfil, { lados = 10, vel = 1.2, fase = 0, ru = 2, rv = 0.35 } = {}) {
    const o = this.P.length / 3, w = lados + 1; perfil.forEach(([h, r, a], j) => { for (let i = 0; i <= lados; i++) { const g = i / lados * Math.PI * 2; this.P.push(x + Math.cos(g) * r, y0 + h, z + Math.sin(g) * r); this.N.push(Math.cos(g) * 0.6, 0.8, Math.sin(g) * 0.6); this.U.push(i / lados * ru, h * rv); this.C.push(1, 1, 1, a); this.A.push(y0, fase, vel); if (j && i) { const k = o + j * w + i; this.I.push(k - w - 1, k - w, k - 1, k - w, k, k - 1); } } });
  }
  /* fío de auga en arco, de a a b */
  arco(a, b, alto, r, { vel = 1.6, fase = 0, y0 = a[1] } = {}) {
    const o = this.P.length / 3, n = 9, L = 4, dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, sx = -dz / l, sz = dx / l;
    for (let j = 0; j <= n; j++) { const t = j / n, x = lerp(a[0], b[0], t), z = lerp(a[2], b[2], t), y = lerp(a[1], b[1], t) + 4 * alto * t * (1 - t); for (let i = 0; i <= L; i++) { const g = i / L * Math.PI * 2, R1 = r * (1 + t * 1.3); this.P.push(x + sx * Math.cos(g) * R1, y + Math.sin(g) * R1, z + sz * Math.cos(g) * R1); this.N.push(0, 1, 0); this.U.push(i / L * 0.5, t * 1.4); this.C.push(1, 1, 1, 0.95 - t * 0.35); this.A.push(y0, fase, vel); if (j && i) { const k = o + j * (L + 1) + i, w = L + 1; this.I.push(k - w - 1, k - w, k - 1, k - w, k, k - 1); } } }
  }
  malla(scene, mat = chorroMat()) {
    const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', this.P, 3); f('normal', this.N, 3); f('uv', this.U, 2); f('color', this.C, 4); f('aChor', this.A, 3); g.setIndex(this.I); g.userData.noTess = true;
    const m = new THREE.Mesh(g, mat); m.renderOrder = 4; scene.add(m); return m;
  }
}
function escumaMat() {
  if (MAT.escuma) return MAT.escuma; const c = cnv(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.45, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const rnd = mulberry32(99); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(0,0,0,${rnd() * 0.35})`; x.beginPath(); x.arc(rnd() * 128, rnd() * 128, 0.6 + rnd() * 1.8, 0, 7); x.fill(); }
  const t = toTex(c, false); t.viva = true; return MAT.escuma = std({ map: t, transparent: true, depthWrite: false, roughness: 0.8 });
}
function escumas(scene, L) {   // [x, y, z, raio]
  const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2); const l = L.map(([x, y, z, r], i) => { const q = g.clone(); q.rotateY(i * 1.3); q.scale(r, 1, r); q.translate(x, y, z); return q; }), m = new THREE.Mesh(mergeGeos(l), escumaMat()); m.geometry.userData.noTess = true; m.renderOrder = 3; scene.add(m); return m;
}

/* ---------- a lagoa ---------- */
function buildLagoa(B, scene) {
  lagoaChan(scene); lagoaAuga(scene);
  const [cx, cz, H] = LAGOA.chorro, h = (i, k = 0) => cenHash(i * 1.37 + 5, 41.3, k), Y = XA_AUGA;
  // o chorro alto: fío central denso e, arredor, o veo de pingas que caen
  const J = new Chorros();
  J.torre(cx, cz, Y, [[0, 0.16, 1], [H * 0.3, 0.17, 1], [H * 0.6, 0.18, 0.95], [H * 0.85, 0.16, 0.8], [H, 0.05, 0.3]], { lados: 7, vel: 2.1, ru: 1, rv: 0.16 });
  J.torre(cx, cz, Y, [[0, 0.62, 0.75], [H * 0.25, 0.55, 0.9], [H * 0.55, 0.43, 0.9], [H * 0.82, 0.27, 0.85], [H * 0.97, 0.1, 0.5]], { lados: 12, vel: -0.75, ru: 3, rv: 0.3, fase: 0.4 });
  J.torre(cx, cz, Y, [[0, 1.05, 0.35], [H * 0.2, 0.88, 0.5], [H * 0.5, 0.65, 0.45], [H * 0.8, 0.38, 0.3], [H * 0.93, 0.2, 0]], { lados: 14, vel: -0.55, ru: 4, rv: 0.26, fase: 0.4 });
  J.malla(scene); escumas(scene, [[cx, Y + 0.03, cz, 2.6], [cx, Y + 0.04, cz, 1.5]]);
  { const b = new THREE.CylinderGeometry(0.22, 0.3, 0.5, 10); xform(b, cx, Y - 0.12, cz); B.metalDark.add(b); G.lamps.push({ x: cx, y: 3, z: cz }); }
  let sp = 0; G.anims.push(() => { sp -= 0.016; if (sp > 0 || !world.smoke || G.started === undefined || Math.hypot(camera.position.x - cx, camera.position.z - cz) > 130) return; sp = 0.16; const a = Math.random() * 6.28, r = Math.random() * 0.5; world.smoke.emit(cx + Math.cos(a) * r, Y + H * (0.55 + Math.random() * 0.4), cz + Math.sin(a) * r, Math.cos(a) * 0.4, -1.2, Math.sin(a) * 0.4, 1.1, 1.2, 0xf4f8fa, 0.16); });
  lagoaEscollera(B, h); lagoaMuro(B, scene); lagoaPlantas(scene, h);
  // no mapa
  { const a = [], b = []; for (let i = 0; i < LAGOA.eixo.length; i++) { const E = LAGOA.eixo, p = E[i], q = E[Math.max(0, i - 1)], s = E[Math.min(E.length - 1, i + 1)], l = Math.hypot(s[0] - q[0], s[1] - q[1]), nx = -(s[1] - q[1]) / l, nz = (s[0] - q[0]) / l, w = p[2] - 1.6; a.push([p[0] + nx * w, p[1] + nz * w]); b.unshift([p[0] - nx * w, p[1] - nz * w]); } (G.mapExtra = G.mapExtra || []).push([a.concat(b), '#3f7d9c']); }
}
/* as pedras das ribeiras, no treito que vai da lagoa á rúa */
function lagoaEscollera(B, h) {
  const TON = ['#6f6b60', '#7f786a', '#625f56', '#878071', '#58574c', '#737058'], up = new THREE.Vector3(0, 1, 0), n = new THREE.Vector3(), qt = new THREE.Quaternion(), qy = new THREE.Quaternion(), M = new THREE.Matrix4(), E = LAGOA.eixo; let k = 0;
  const W = []; for (let i = 1; i < E.length; i++) { const a = E[i - 1], b = E[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < L; s += 0.95) W.push([lerp(a[0], b[0], s / L), lerp(a[1], b[1], s / L), lerp(a[2], b[2], s / L), (b[0] - a[0]) / L, (b[1] - a[1]) / L]); }
  for (const [x0, z0, hw, tx, tz] of W) for (const s of [-1, 1]) {      // s = -1 norte, 1 sur
    if (x0 < (s < 0 ? -249 : -240)) continue;
    const corre = sstep(s < 0 ? -249 : -240, s < 0 ? -240 : -233, x0);
    for (let e = -2.7, f = 0; e < 0.2 + 2.2 * corre; e += 0.72, f++) {
      k++; const u = (f % 2) * 0.45 + (h(k) - 0.5) * 0.35, d = hw + e + (h(k, 1) - 0.5) * 0.25, x = x0 - tz * s * d + tx * u, z = z0 + tx * s * d + tz * u; if (LAGOA.alen(x, z) > LAGOA.corte.muro - 0.5 || h(k, 2) > 0.94) continue;
      const y = terrainH(x, z), q = 0.3; n.set(terrainH(x - q, z) - terrainH(x + q, z), 2 * q, terrainH(x, z - q) - terrainH(x, z + q)).normalize(); qt.setFromUnitVectors(up, n); qy.setFromAxisAngle(up, Math.atan2(tx, tz) + (h(k, 3) - 0.5) * 0.7);
      const g = new THREE.IcosahedronGeometry(1, 0); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, clamp(p.getY(i), -0.5, 0.42)); g.computeVertexNormals(); }
      M.compose(new THREE.Vector3(x, y + 0.02, z), qt.multiply(qy), new THREE.Vector3(0.36 + h(k, 4) * 0.16, 0.24 + h(k, 5) * 0.14, 0.52 + h(k, 6) * 0.26)); g.applyMatrix4(M); B.vcol.add(colorize(g, TON[Math.floor(h(k, 7) * TON.length)]));
      if (h(k, 8) < 0.14) { const t = new THREE.IcosahedronGeometry(0.2 + h(k, 9) * 0.14, 0); t.scale(1, 0.6, 1); t.translate(x + 0.4, y + 0.1, z + 0.2); B.vcol.add(colorize(t, h(k, 9) < 0.5 ? '#5f8a35' : '#4c742c')); }
    }
  }
}
/* o paso por baixo da rúa: dous ollos de cantería e a varanda negra de balaústres */
function lagoaMuro(B, scene) {
  const C = LAGOA.corte, E = LAGOA.eixo, a = E[E.length - 2], b = E[E.length - 1], da = LAGOA.alen(a[0], a[1]), db = LAGOA.alen(b[0], b[1]), t = (C.muro - da) / (db - da), ox = lerp(a[0], b[0], t), oz = lerp(a[1], b[1], t), L = 20.5, rot = Math.atan2(-C.nx, -C.nz);    // z local cara á lagoa
  const pedra = lagoaPedra(); inFrame(Object.assign({}, B, { lagoaPedra: pedra }), scene, ox, oz, rot, LB => {
    const vans = [[-1.95, 3.1], [1.95, 3.1]], alto = 0.86;
    arcada(LB.lagoaPedra, L, 0.45, -4.6, () => 0.02, vans.map(([c, l]) => [c, l, alto]), 0.24); { const f = new THREE.PlaneGeometry(9, 5); f.translate(0, -2.4, -0.75); LB.vcol.add(colorize(f, '#14160f')); }   // escuro dentro
    dovelas(LB.lagoaPedra, vans.map(([c, l]) => [c, l, alto]), 0.24, 1);
    const lousa = boxGeo(L, 0.2, 2.6, [3, 3]); lousa.translate(0, -0.04, -0.93); LB.vcol.add(colorize(lousa, '#a39d90')); const bordo = boxGeo(L, 0.16, 0.5, [3, 3]); bordo.translate(0, 0.06, 0.1); LB.vcol.add(colorize(bordo, '#8f897c'));
    varandaNegra(LB, -L / 2, L / 2, 0.1, 0.13); addBoxCol(-L / 2, -0.15, L / 2, 0.35, 6.15, 'varanda', -5);
  }); pedra.build(scene);
}
function lagoaPedra() { return new Batch(std({ map: MAT.muroLagoa || (MAT.muroLagoa = lagoaCachote()), roughness: 0.96 })); }
/* cachote de lousa e granito en fiadas finas, con brión (3 × 3 m) */
function lagoaCachote() {
  const rnd = mulberry32(1995), c = cnv(512, 512), x = c.getContext('2d'); x.fillStyle = '#35332a'; x.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512;) { let a = Math.min(512 - y, 15 + rnd() * 24); if (512 - y - a < 12) a = 512 - y; for (let u = -rnd() * 60, u0 = u; u < 512;) { const w = Math.min(28 + rnd() * 74, 512 + u0 - u || 1), v = 88 + rnd() * 70, q = rnd() * 16; for (const o of [0, 512]) { x.fillStyle = `rgb(${v + 6 | 0},${v | 0},${v - 8 - q | 0})`; x.fillRect(u + o + 1.5, y + 1.5, w - 3, a - 3); x.fillStyle = 'rgba(255,250,230,.1)'; x.fillRect(u + o + 1.5, y + 1.5, w - 3, 2.5); } u += w; if (w < 2) break; } y += a; }
  for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${rnd() < 0.5 ? '235,230,215' : '20,20,12'},${rnd() * 0.16})`; x.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 2, 1 + rnd() * 2); }
  for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(${70 + rnd() * 30 | 0},${88 + rnd() * 30 | 0},38,${0.06 + rnd() * 0.16})`; x.beginPath(); x.ellipse(rnd() * 512, rnd() * 512, 8 + rnd() * 34, 5 + rnd() * 16, 0, 0, 7); x.fill(); }
  return toTex(c);
}
const LAG_UV = 3, LAG_SPR = -1.05;
/* corpo con ollos: no plano xy, grosor en z centrado en 0. vans = [centro, luz, frecha] */
function arcada(lote, L, W, fondo, deck, vans, sobe = 0) {
  const s = new THREE.Shape(), N = 28, S0 = LAG_SPR + sobe * 0; s.moveTo(-L / 2, fondo); for (let i = 0; i <= N; i++) { const u = -L / 2 + L * i / N; s.lineTo(u, deck(u)); } s.lineTo(L / 2, fondo);
  for (const [c, l, f] of vans) { const r = l / 2, p = new THREE.Path(); p.moveTo(c - r, fondo + 0.1); p.lineTo(c - r, S0); p.absellipse(c, S0, r, f, Math.PI, 0, true); p.lineTo(c + r, fondo + 0.1); p.lineTo(c - r, fondo + 0.1); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: W, bevelEnabled: false, curveSegments: 14 }), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; g.translate(0, 0, -W / 2);
  for (let i = 0; i < p.count; i++) if (Math.abs(n.getZ(i)) > 0.5) u.setXY(i, p.getX(i) / LAG_UV, p.getY(i) / LAG_UV); else u.setXY(i, p.getZ(i) / LAG_UV, (Math.abs(n.getY(i)) > Math.abs(n.getX(i)) ? p.getX(i) : p.getY(i)) / LAG_UV);
  lote.add(g); return g;
}
/* dovelas: lousas de canto arredor de cada ollo */
function dovelas(lote, vans, z, cara) {
  for (const [c, l, f] of vans) { const r = l / 2, nd = Math.round(Math.PI * (r + f) / 2 / 0.24) | 1; for (let i = 0; i < nd; i++) { const a = Math.PI * (i + 0.5) / nd, e = 0.36 + cenHash(i, c) * 0.1, q = boxGeo(0.19, e, 0.12, [3, 3]), v = q.attributes.uv, o = cenHash(i, c, 3); for (let j = 0; j < v.count; j++) v.setXY(j, v.getX(j) * 0.4 + o, v.getY(j) * 0.3 + o * 5); q.rotateZ(Math.atan2(-Math.cos(a) / r, Math.sin(a) / f)); q.translate(c + Math.cos(a) * (r + e / 2), LAG_SPR + Math.sin(a) * (f + e / 2), z + cara * 0.02); lote.add(q); } }
}
/* varanda de fundición: balaústres torneados e postes con bóla */
function varandaNegra(B, x0, x1, z, y) {
  const L = x1 - x0, pon = (g, x, yy) => { g.translate(x, y + yy, z); B.metalDark.add(g); }; for (const [yy, a] of [[0.1, 0.05], [0.95, 0.06]]) pon(boxGeo(L, a, 0.07), (x0 + x1) / 2, yy);
  const n = Math.round(L / 0.19), np = Math.round(L / 2.6); for (let i = 1; i < n; i++) { const x = x0 + L * i / n; pon(new THREE.CylinderGeometry(0.014, 0.014, 0.84, 5), x, 0.52); const q = new THREE.CylinderGeometry(0.03, 0.018, 0.26, 5); pon(q, x, 0.5); }
  for (let i = 0; i <= np; i++) { const x = x0 + L * i / np; pon(new THREE.CylinderGeometry(0.055, 0.075, 1.05, 8), x, 0.52); pon(boxGeo(0.16, 0.16, 0.16), x, 0.93); pon(boxGeo(0.18, 0.2, 0.18), x, 0.1); pon(new THREE.SphereGeometry(0.09, 10, 8), x, 1.12); }
}

/* ---------- ponte de pedra do parque ---------- */
const PARQUE_VANS = [[-0.9, 3.2, 1.3], [3.9, 4.4, 1.62]], PARQUE_ALTO = 1.1;   // [centro, luz, frecha] ao longo da ponte: dous ollos desiguais
function buildPonteParque(B, b, scene) {
  const half = b.half, W = b.hw * 2, len = half * 2, dk = z => 0.1 + PARQUE_ALTO * Math.max(0, 1 - (z / (half - 0.5)) ** 2), lote = B.lagoaPedra, H = (i, k) => cenHash(i * 2.9, 61, k);
  const LX = { list: [], add(g) { g.rotateY(-Math.PI / 2); lote.add(g); } };      // x do debuxo = z da ponte
  arcada(LX, len, W, -4.6, u => dk(u) - 0.02, PARQUE_VANS); for (const s of [-1, 1]) dovelas(LX, PARQUE_VANS, s * W / 2, s);
  // pretís con tapa de lousa
  const n = 14; for (const s of [-1, 1]) { for (let i = 0; i < n; i++) { const z0 = -half + len * i / n, z1 = z0 + len / n, y0 = dk(z0), y1 = dk(z1), cis = (y1 - y0) / (z1 - z0), pon = (w, a, y, L, m, uv) => { const q = boxGeo(w, a, L, [uv, uv]), p = q.attributes.position; for (let k = 0; k < p.count; k++) p.setY(k, p.getY(k) + p.getZ(k) * cis); q.translate(s * (W / 2 - 0.2), (y0 + y1) / 2 + y, (z0 + z1) / 2); m.add(q); };
      pon(0.4, 1.05, 0.26, len / n + 0.01, lote, LAG_UV); pon(0.56, 0.1, 0.82, len / n - 0.02, B.lousaPonte, 2); }
    for (let i = 0; i < 6; i++) { const z0 = -half + len * i / 6, z1 = z0 + len / 6; addBoxCol(s > 0 ? W / 2 - 0.45 : -W / 2 - 0.05, z0, s > 0 ? W / 2 + 0.05 : -W / 2 + 0.45, z1, 5 + Math.max(dk(z0), dk(z1), i === 2 || i === 3 ? dk(0) : 0) + 0.9, 'rail', -5); } }
  // piso de terra: cinta sobre o lombo
  for (let i = 0; i < 24; i++) { const z0 = -half + 0.3 + (len - 0.6) * i / 24, z1 = z0 + (len - 0.6) / 24, g = new THREE.PlaneGeometry(W - 0.8, z1 - z0), p = g.attributes.position, u = g.attributes.uv; g.rotateX(-Math.PI / 2); for (let k = 0; k < 4; k++) { const z = p.getZ(k) + (z0 + z1) / 2; p.setXYZ(k, p.getX(k), dk(z) + 0.02, z); u.setXY(k, p.getX(k) / 4, z / 4); } g.computeVertexNormals(); B.terraPonte.add(g); }
  // pía do medio e arranques: por alí non se pasa nadando
  const [[a, la], [c, lc]] = PARQUE_VANS, m = (a + la / 2 + c - lc / 2) / 2; for (const x of [-1.6, 0, 1.6]) addCircCol(x, m, 0.45, 5.5, 'pía', -6);
  for (const s of [-1, 1]) { const q = boxGeo(0.9, 3.2, 1.5, [LAG_UV, LAG_UV]); q.rotateY(Math.PI / 4); q.scale(1, 1, 0.72); q.translate(s * W / 2, LAG_SPR - 1.45, m); lote.add(q); }
  // hedra e brión na pedra, máis cara ao sur
  for (let i = 0; i < 70; i++) { const s = i % 2 ? 1 : -1, z = -5 + H(i, 1) ** 0.7 * 15.5, y = -0.6 + H(i, 2) * (dk(z) + 1.2); if (PARQUE_VANS.some(([k, l, f]) => Math.abs(z - k) < l / 2 + 0.25 && y < LAG_SPR + f * Math.sqrt(Math.max(0, 1 - ((z - k) / (l / 2 + 0.25)) ** 2)) + 0.45)) continue; const q = new THREE.IcosahedronGeometry(0.16 + H(i, 3) * 0.28, 0); q.scale(0.35, 0.8, 1.2); q.translate(s * (W / 2 + 0.03), y, z); B.vcol.add(colorize(q, ['#6a8438', '#7d9444', '#5a7632', '#8a9350'][i % 4])); }
  // a pedra labrada cun escudo gastado, do lado de abaixo
  { const q = boxGeo(0.1, 0.85, 0.8, [2, 2]); q.translate(-W / 2 - 0.04, 0.2, 7.3); B.vcol.add(colorize(q, '#7d7a6e')); const e = new THREE.CylinderGeometry(0.27, 0.27, 0.06, 5); e.rotateZ(Math.PI / 2); e.translate(-W / 2 - 0.1, 0.2, 7.3); B.vcol.add(colorize(e, '#8f8b7d')); }
}

/* ---------- árbores choronas, xuncos e patos ---------- */
function lagoaPlantas(scene, h) {
  const libre = (x, z) => inPoly(x, z, LM.parkPoly) && !inRoad(x, z, 1.6, true) && !bridgeAt(x, z);
  // choronas podadas en paraugas, coas pólas núas caendo ata case o chan
  const L = [[-272, 562], [-243.5, 559.2], [-239, 556.2], [-279.5, 525], [-246, 526.6], [-234.5, 533], [-305, 545]].filter(([x, z]) => libre(x, z));
  const g = [], V = (a, y, r) => new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); { const t = new THREE.CylinderGeometry(0.11, 0.17, 2.3, 7); t.translate(0, 1.15, 0); g.push(colorize(t, '#6e5b46')); }
  for (let i = 0; i < 96; i++) { const a = i * 2.4, R0 = 0.5 + h(i, 1) * 1.45, cae = 0.5 + h(i, 2) * 0.75, c = new THREE.CatmullRomCurve3([V(a, 2.2, 0.08), V(a + 0.1, 2.5 + h(i, 3) * 0.35, R0 * 0.5), V(a + 0.15, 2.4 + h(i, 3) * 0.2, R0), V(a + 0.17, 2.3 - cae * 0.5, R0 + 0.22), V(a + 0.17, 2.3 - cae, R0 + 0.24)]); g.push(colorize(new THREE.TubeGeometry(c, 7, 0.011 + h(i, 4) * 0.008, 3, false), ['#b49a80', '#a58b72', '#c0a88c', '#9a836c'][i % 4])); }
  const im = new THREE.InstancedMesh(mergeGeos(g), std({ vertexColors: true, roughness: 0.95 }), L.length), o = new THREE.Object3D(); L.forEach(([x, z], i) => { const s = 0.95 + h(i, 11) * 0.3; o.position.set(x, terrainH(x, z) - 0.05, z); o.rotation.set(0, i * 1.7, 0); o.scale.set(s * 1.1, s, s * 1.1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); addCircCol(x, z, 0.22, 3, 'arbore'); }); im.castShadow = true; im.receiveShadow = true; scene.add(im);
  // xuncos á beira da auga
  const J = [], P = []; for (let i = 0; i < 9; i++) { const a = i * 0.7, q = new THREE.PlaneGeometry(0.035, 1, 1, 2); q.translate(0, 0.5, 0); { const p = q.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, p.getY(k) ** 2 * 0.22); } q.rotateY(a); q.translate(Math.cos(a) * 0.16, 0, Math.sin(a) * 0.16); J.push(colorize(q, i % 3 ? '#6f7f3a' : '#93854c')); }
  for (let i = 0; i < 400 && P.length < 64; i++) { const x = -330 + h(i, 21) * 100, z = 510 + h(i, 22) * 52, e = LAGOA.e(x, z); if (e > -1.75 || e < -2.35 || bridgeAt(x, z) || riverRaw(x, z) < 3) continue; P.push([x, z]); }
  const jm = new THREE.InstancedMesh(mergeGeos(J), std({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }), P.length); P.forEach(([x, z], i) => { o.position.set(x, terrainH(x, z) - 0.05, z); o.rotation.set(0, i * 2.1, 0); o.scale.set(1.2, 0.6 + h(i, 23) * 0.6, 1.2); o.updateMatrix(); jm.setMatrixAt(i, o.matrix); }); jm.receiveShadow = true; scene.add(jm);
}
/* as árbores que caían na auga ou na beira pasan aos arredores: moverse non cambia o azar das demais. As do sur son magnolios */
function lagoaArbores(trees) {
  const fóra = trees.filter(t => LAGOA.e(t[0], t[1]) < 4.2), S = []; LAGOA.magnolios = new Set(); if (!fóra.length) return;
  const vale = (x, z) => inPoly(x, z, LM.parkPoly) && !inPoly(x, z, PRAZA.zona) && LAGOA.e(x, z) > 5 && !inRoad(x, z, 2.2, true) && !inStreet(x, z, 2) && !treeBlocked(x, z, 1) && !trees.some(t => !fóra.includes(t) && Math.hypot(t[0] - x, t[1] - z) < 5) && !S.some(q => Math.hypot(q[0] - x, q[1] - z) < 7) && !(G.parkLampPts || []).some(q => Math.hypot(q[0] - x, q[1] - z) < 3);
  for (let k = 0; k < 1400 && S.length < fóra.length; k++) { const x = -330 + cenHash(k, 3, 1) * 112, z = 512 + cenHash(k, 3, 2) * 70; if (LAGOA.e(x, z) < 22 && vale(x, z)) S.push([x, z]); }
  fóra.forEach((t, i) => { if (S[i]) { [t[0], t[1]] = S[i]; } else t[2] = 0.001; });
  // as que caían na praza nova da fonte pasan ao sitio onde estaba a de antes
  const V = LM.parkV, D = trees.filter(t => inPoly(t[0], t[1], PRAZA.zona)); S.length = 0;
  for (let k = 0; k < 900 && S.length < D.length; k++) { const a = cenHash(k, 7, 1) * 6.283, r = 30 * Math.sqrt(cenHash(k, 7, 2)), x = V.x + Math.cos(a) * r, z = V.z + Math.sin(a) * r; if (!inPoly(x, z, LM.claro.poly) && vale(x, z)) S.push([x, z]); }
  D.forEach((t, i) => { if (S[i]) { [t[0], t[1]] = S[i]; } else t[2] = 0.001; });
  for (const t of trees) if (t[1] > 548 && t[1] < 585 && t[0] > -285 && t[0] < -215 && inPoly(t[0], t[1], LM.parkPoly)) LAGOA.magnolios.add(t);
}
function lagoaPatos(dt, me, v) {
  let P = LAGOA.patos; if (!P) {
    const n = Q === 'low' ? 6 : 10, c = new THREE.Color(1, 1, 1); P = LAGOA.patos = { b: [VIDA.pato.b, VIDA.pato.b2].map(q => new Bando(G.scene, q.m.geometry.clone(), n / 2)), L: [] };
    for (let i = 0; i < n; i++) { const a = i / n * 6.28, r = 5 + (i * 7 % 5); P.L.push({ x: LAGOA.chorro[0] + Math.cos(a) * r * 1.6, z: LAGOA.chorro[1] + Math.sin(a) * r * 0.9, yaw: a, f: i * 1.7, t: 0, v: 0, s: 0.95 + (i % 4) * 0.05 }); P.b[i % 2].m.setColorAt(i >> 1, c); }
  }
  const [cx, cz] = LAGOA.chorro, preto = Math.hypot(me.x - cx, me.z - cz) < 95 || Math.hypot(camera.position.x - cx, camera.position.z - cz) < 95; for (const b of P.b) b.m.visible = preto; if (!preto) return;
  P.L.forEach((p, i) => {
    p.f += dt; p.t -= dt; const dx = p.x - me.x, dz = p.z - me.z, l = Math.hypot(dx, dz) || 1, dy = Math.abs(me.y - XA_AUGA);
    if (p.t < 0 || p.tx === undefined) { p.t = vRnd(5, 13); const a = vRnd(0, 6.28), r = vRnd(3.5, 10); p.tx = cx + Math.cos(a) * r * 1.5; p.tz = cz + Math.sin(a) * r * 0.85; p.q = Math.random() < 0.35; }
    if (l < 3 && dy < 1.5 && v < 4 && XA.agua) segCriatura('pato');
    let ax = p.tx - p.x, az = p.tz - p.z, m = Math.hypot(ax, az) || 1, vel = p.q || m < 0.6 ? 0.06 : 0.5; ax /= m; az /= m; const foxe = 2.6 + v * 0.45; if (l < foxe && dy < 4) { ax = dx / l; az = dz / l; vel = 0.7 + v * 0.35; }
    { const jx = p.x - cx, jz = p.z - cz, jl = Math.hypot(jx, jz) || 1; if (jl < 2.6) { ax += jx / jl * 2; az += jz / jl * 2; } }
    p.v = lerp(p.v, vel, Math.min(1, dt * 2)); p.yaw += angDiff(p.yaw, Math.atan2(ax, az)) * Math.min(1, dt * 1.6); const nx = p.x + Math.sin(p.yaw) * p.v * dt, nz = p.z + Math.cos(p.yaw) * p.v * dt, q = LAGOA.preto(nx, nz);
    if (q.e < -2.7) { p.x = nx; p.z = nz; } else { p.yaw += angDiff(p.yaw, Math.atan2(q.px - p.x, q.pz - p.z)) * Math.min(1, dt * 4); p.tx = cx + vRnd(-5, 5); p.tz = cz + vRnd(-3, 3); }
    P.b[i % 2].pon(i >> 1, p.x, XA_AUGA - 0.03 + Math.sin(p.f * 2) * 0.015, p.z, p.yaw + Math.sin(p.f * 5) * 0.04 * p.v, p.s);
    if (l < 26 && Math.random() < dt * 0.02) vVoz('cua', p, 0.5);
  });
  for (const b of P.b) b.listo();
}

/* ==========================================================
   A FONTE GRANDE DO PARQUE
   No seu sitio real, xunto á rúa: vaso redondo de pedra de 25 m de
   diámetro, paseo de 5 m arredor, catro accesos e catro xardíns.
   O sitio sae da vista aérea e as medidas, do plano da reforma: as
   coordenadas [u, v] desta parte son as do debuxo (238 = 20 m).
   O aspecto é o das fotos de Oscar. De noite, luces de cores.
   ========================================================== */
const PRAZA = {
  x: -221.1, z: 508.1, R: 12.5, r: 17.5,
  pt: (u, v) => [PRAZA.x + (u - 1142) * 20 / 238, PRAZA.z + (v - 988) * 20 / 238],
  // surtidores con cunca (abanos) e luces do chan
  cuncas: [[-35, -82, 2.5], [66, -60, 2.5], [76, 44, 2.5], [-20, 86, 2.5], [-88, 7, 2.5], [15, -65, 3.5], [66, -6, 3.5], [26, 60, 3.5], [-49, 43, 3.5], [-56, -34, 3.5]],
  // xardíns: «0» é o arco do paseo entre o punto de antes e o de despois
  xardins: [[[1053, 617], [1255, 735], [1215, 795], 0, [993, 840], [925, 795]], [[1325, 782], [1488, 876], [1385, 1065], [1345, 1040], 0, [1290, 840]],
    [[1320, 1180], [1280, 1240], [1150, 1236], [1026, 1240], [1067, 1182], 0, [1273, 1152]], [[875, 865], [947, 912], 0, [995, 1137], [925, 1240], [870, 1230], [815, 1205], [690, 1125]]],
  // accesos: cara ás gradas, á rúa peonil, ao paseo do parque e á rúa
  accesos: [[[925, 795], [1040, 868], [990, 940], [875, 865], [812, 822], [862, 755]], [[1265, 718], [1335, 765], [1255, 900], [1180, 855]], [[1035, 1075], [1105, 1120], [1012, 1262], [908, 1262]],
    [[1530, 862], [1300, 1262], [1270, 1256], [1320, 1180], [1225, 1123], [1290, 1005], [1385, 1065], [1498, 862]]],
  bancos: [[1013, 832], [1068, 798], [1131, 786], [1196, 793], [1297, 857], [1331, 913], [1343, 953], [1342, 1017], [1252, 1157], [1193, 1184], [1089, 1184], [986, 1117], [953, 1062], [940, 998], [947, 933]],
  bancosAcceso: [[1238, 778, 1], [1260, 742, 1], [1297, 812, -1], [1322, 772, -1], [974, 1180, 1], [950, 1218, 1], [1051, 1196, -1], [1028, 1231, -1]],
  papeleiras: [[1097, 786], [1339, 933], [1174, 1192], [939, 1032]],
  farois: [[930, 788], [868, 872], [986, 1147], [1072, 1192], [1277, 1165], [1358, 1040], [1299, 834], [1210, 785], [912, 1226], [1165, 1230], [1472, 878], [1070, 640]],
  // [u, v, tamaño, tinte HSL]; as coníferas van sen tinte
  arbores: [[985, 765, 0.75, 0.17, 0.5, 0.36], [1087, 752, 0.7, 0.98, 0.35, 0.2], [1190, 745, 1, 0.07, 0.5, 0.3], [1345, 842, 0.8, 0.95, 0.32, 0.52], [1390, 935, 0.75, 0.04, 0.5, 0.3], [1445, 898, 0.95, 0.3, 0.42, 0.17], [1395, 1010, 0.62, 0.2, 0.14, 0.36],
    [1273, 1212, 0.7, 0.3, 0.42, 0.17], [1163, 1218, 0.85, 0.08, 0.5, 0.3], [1080, 1214, 0.36, 0.32, 0.45, 0.18], [957, 1143, 0.75, 0.22, 0.42, 0.28], [771, 1140, 0.75, 0.25, 0.45, 0.3], [877, 1148, 0.7, 0.98, 0.35, 0.2], [860, 1212, 0.75, 0.25, 0.45, 0.3]],
  coniferas: [[893, 940, 1.15], [787, 1033, 1.2], [851, 1047, 1.1], [1033, 672, 0.9]],
};
PRAZA.zona = [[1053, 600], [1520, 862], [1300, 1270], [1010, 1270], [860, 1245], [680, 1130], [860, 755], [935, 785]].map(p => PRAZA.pt(...p));
/* contorno dun xardín en coordenadas do mundo, co arco do paseo */
PRAZA.contorno = P => {
  const Q = []; P.forEach((p, i) => { if (p) { Q.push(PRAZA.pt(...p)); return; }
    const ang = q => Math.atan2(q[1] - 988, q[0] - 1142), a = ang(P[i - 1]); let d = ang(P[(i + 1) % P.length]) - a; d = Math.atan2(Math.sin(d), Math.cos(d)); for (let k = 0; k <= 16; k++) { const g = a + d * k / 16; Q.push([PRAZA.x + Math.cos(g) * PRAZA.r, PRAZA.z + Math.sin(g) * PRAZA.r]); } });
  return Q;
};
function buildGrandFountain(B, scene, cx, cz) {
  for (let i = 0; i < 161; i++) R();   // o que gastaba a fonte anterior
  const R0 = PRAZA.R - 0.42, AU = 0.72, E = 20 / 238, D = new Batch(std({ map: toTex(centroPinceis().cal), color: 0xb0a48f, roughness: 0.95 }));
  const cil = (r, y0, y1, dentro) => { const g = new THREE.CylinderGeometry(r, r, y1 - y0, 80, 1, true), u = g.attributes.uv; if (dentro) g.scale(-1, 1, 1); g.translate(cx, (y0 + y1) / 2, cz); for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 16, u.getY(i) * 0.3); D.add(g); }, anel = (r0, r1, y) => { const g = new THREE.RingGeometry(r0, r1, 80, 1); g.rotateX(-Math.PI / 2); g.translate(cx, y, cz); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 4, p.getZ(i) / 4); D.add(g); };
  cil(R0 + 0.35, -0.1, 0.86); cil(R0 + 0.42, 0.86, 0.98); anel(R0 - 0.12, R0 + 0.42, 0.98); cil(R0 - 0.12, 0.3, 0.98, true); D.build(scene);
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, q = boxGeo(0.02, 0.1, 0.03); q.rotateY(-a); q.translate(cx + Math.cos(a) * (R0 + 0.42), 0.92, cz + Math.sin(a) * (R0 + 0.42)); B.vcol.add(colorize(q, '#8f8472')); }
  addCircCol(cx, cz, R0 + 0.6, 1.0, 'fonte', -1);
  const chan = new THREE.CircleGeometry(R0, 64); chan.rotateX(-Math.PI / 2); chan.translate(cx, 0.42, cz); B.vcol.add(colorize(chan, '#5fae9e'));
  const auga = new THREE.Mesh(new THREE.CircleGeometry(R0 - 0.1, 64), augaDaPia(0x4fb3a6, cx, cz)); auga.rotation.x = -Math.PI / 2; auga.position.set(cx, AU, cz); auga.receiveShadow = true; scene.add(auga);
  const J = new Chorros(), F = [], h = (i, k) => cenHash(i * 1.9, 77, k);
  // borbotón do medio: columna gorda de escuma
  for (const [r, v, a] of [[0.26, 1.5, 1], [0.4, 0.9, 0.95], [0.55, -0.7, 0.6]]) J.torre(cx, cz, AU, [[0, r * 1.15, a], [1.2, r * 0.95, a], [2.4, r * 0.95, a], [3.2, r * 0.8, a * 0.95], [3.6, r * 0.25, a * 0.7]], { lados: 10, vel: v, ru: 2, rv: 0.45 }); F.push([cx, AU + 0.02, cz, 1.9]);
  // cuncas con abano: os fíos soben abríndose e volven caer
  PRAZA.cuncas.forEach(([u, v, H], i) => {
    const x = cx + u * E, z = cz + v * E, y = AU + 0.24;
    const c = new THREE.CylinderGeometry(0.3, 0.1, 0.24, 12); c.translate(x, AU + 0.1, z); B.metalDark.add(c); for (const [k, h] of [[1, 0.3], [0.9, 0.27]]) { const q = new THREE.CylinderGeometry(0.06, 0.08, h, 6); q.translate(cx + u * E * k, 0.42 + h / 2, cz + v * E * k); B.metalDark.add(q); }      // o pé, que se ve cando a fonte queda baleira
    J.torre(x, z, y, [[0, 0.06, 1], [H * 0.35, 0.16, 0.95], [H * 0.7, 0.29, 0.8], [H * 0.92, 0.4, 0.5], [H, 0.46, 0]], { lados: 9, vel: 1.5, fase: i * 1.3, ru: 2, rv: 0.35 });
    J.torre(x, z, y, [[0, 0.04, 1], [H * 0.5, 0.08, 0.95], [H * 0.95, 0.12, 0.7], [H * 1.1, 0.05, 0]], { lados: 6, vel: 1.8, fase: i * 1.3, ru: 1, rv: 0.3 });
    J.torre(x, z, AU, [[0, 0.78, 0.25], [H * 0.4, 0.68, 0.45], [H * 0.8, 0.5, 0.4], [H, 0.38, 0]], { lados: 11, vel: -0.8, fase: i * 1.3, ru: 3, rv: 0.4 });
    for (let k = 0; k < 6; k++) { const g = k / 6 * Math.PI * 2 + i, R1 = 0.95 + h(i, k) * 0.35; J.arco([x, y, z], [x + Math.cos(g) * R1, AU, z + Math.sin(g) * R1], H * (0.62 + h(i, k + 9) * 0.25), 0.018, { fase: i * 1.3 }); }
    F.push([x, AU + 0.02, z, 1.15]);
  });
  // chorriños de escuma en estrela de cinco puntas arredor das cuncas, e arcos xunto ao borbotón
  for (let i = 0; i < 25; i++) { const a = i / 25 * Math.PI * 2, r = 6.35 + 1.3 * Math.cos(5 * (a + 1.34)), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, H = 0.75 + h(i, 30) * 0.25; J.torre(x, z, AU, [[0, 0.09, 1], [H * 0.6, 0.1, 1], [H, 0.04, 0.5]], { lados: 6, vel: 1.2, fase: i, ru: 1, rv: 0.6 }); F.push([x, AU + 0.02, z, 0.4]); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + 0.1, p = r => [cx + Math.cos(a) * r, AU, cz + Math.sin(a) * r]; J.arco(p(2.5), p(4), 1.35, 0.028, { fase: i * 0.8 }); }
  const mat = chorroMat('chorroCor'); const chorros = J.malla(scene, mat), esc = escumas(scene, F);
  const foco = nightMat(std({ color: 0x4a4a44, emissive: 0xffc070, emissiveIntensity: 0 }), 0, 2.4), fg = PRAZA.cuncas.map(([u, v]) => { const q = new THREE.CylinderGeometry(0.2, 0.2, 0.08, 10); q.translate(cx + u * E * 0.9, AU - 0.02, cz + v * E * 0.9); return q; }); scene.add(new THREE.Mesh(mergeGeos(fg), foco));
  const luz = new THREE.PointLight(0xffa640, 0, 34, 1.6); luz.position.set(cx, 4, cz); scene.add(luz); G.lamps.push({ x: cx, y: 5, z: cz }); ZAM.fonte = { auga, chorros, escumas: esc }; auga.userData.vivo = chorros.userData.vivo = true;      // a gran zambullida baléiraa (js/zambullida.js)
  // de noite as luces van mudando de cor, amodo
  const cor = new THREE.Color(), branco = mat.color.clone();
  G.anims.push(t => { luz.intensity = G.night * 2; cor.setHSL((t * 0.02) % 1, 0.8, 0.6); mat.emissive.copy(cor); luz.color.copy(cor); foco.emissive.copy(cor); auga.material.emissive.copy(cor); auga.material.emissiveIntensity = G.night * 0.3; mat.color.copy(branco).lerp(cor, Math.min(1, G.night) * 0.75); });
}
/* o paseo e os accesos de pedra clara, xardíns con bordo, bancos mirando á fonte e papeleiras */
function buildPrazaFonte(B, scene, cx, cz) {
  const L = new Batch(std({ map: toTex(centroPinceis().cal), color: 0xa59f94, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), { cast: false });
  const chan = (P, oco) => { const V = Q => Q.map(([x, z]) => new THREE.Vector2(x, -z)), f = new THREE.Shape(V(P)); if (oco) f.holes.push(new THREE.Path(V(oco))); const g = new THREE.ShapeGeometry(f); g.rotateX(-Math.PI / 2); g.translate(0, 0.07, 0); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 5, p.getZ(i) / 5); L.add(g); };
  const roda = r => Array.from({ length: 96 }, (_, i) => { const a = i / 96 * Math.PI * 2; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; }); chan(roda(PRAZA.r), roda(PRAZA.R - 0.3));     // sen chan debaixo da fonte: co polygonOffset, de lonxe e a rentes pintábase por riba da auga
  for (const A of PRAZA.accesos) chan(A.map(p => PRAZA.pt(...p))); L.build(scene);
  for (const X of PRAZA.xardins) { const Q = PRAZA.contorno(X); Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.05) return; const g = boxGeo(0.14, 0.2, l + 0.08); g.rotateY(Math.atan2(b[0] - a[0], b[1] - a[1])); g.translate((a[0] + b[0]) / 2, 0.06, (a[1] + b[1]) / 2); B.vcol.add(colorize(g, '#a8a297')); }); }
  for (const [u, v] of PRAZA.bancos) { const [x, z] = PRAZA.pt(u, v); bench(B, x, 0.06, z, Math.atan2(cx - x, cz - z)); }
  for (const [u, v, s] of PRAZA.bancosAcceso) { const [x, z] = PRAZA.pt(u, v); bench(B, x, 0.06, z, Math.atan2(0.85 * s, 0.53 * s)); }
  for (const [u, v] of PRAZA.papeleiras) { const [x, z] = PRAZA.pt(u, v), q = new THREE.CylinderGeometry(0.24, 0.2, 0.75, 10); q.translate(x, 0.5, z); B.vcol.add(colorize(q, '#6d7274')); addCircCol(x, z, 0.26, 1, 'papeleira'); }
}
/* as árbores do plano: cada especie co seu ton; cedros e ciprés, de agulla. Sen azar do mundo */
function prazaArbores() {
  const c = new THREE.Color(), pon = (k, p, i) => { const [x, z] = PRAZA.pt(p[0], p[1]), s = p[2]; arbore(k, x, terrainH(x, z), z, s, i * 2.3, c); addCircCol(x, z, 0.35 * s, 6, 'arbore'); };
  PRAZA.arbores.forEach((p, i) => { const rosa = p[3] > 0.9 && p[5] > 0.4, k = rosa ? 'florida' : p[5] < 0.19 ? 'magnolio' : ['platano', 'castineiro', 'carballo'][i % 3]; c.setHSL(p[3], p[4], p[5]).convertSRGBToLinear(); if (rosa) c.setRGB(...ARB_FLOR[0]); else c.multiplyScalar(1.35); pon(k, p, i); });
  PRAZA.coniferas.forEach((p, i) => { ARB_TON.cedro(c, cenHash(i, 5), cenHash(i, 6)); pon('cedro', p, i); });
}
/* o camiño de OpenStreetMap cruza a fonte polo medio: a xente dá a volta polo paseo */
function prazaDesvio() {
  const r = ROADS.find(q => q.type === 'path' && q.pts.length === 2 && Math.abs(q.pts[0][0] + 202.4) < 0.2 && Math.abs(q.pts[1][0] + 251.3) < 0.2); if (!r) return;
  const [a, b] = r.pts, g0 = Math.atan2(a[1] - PRAZA.z, a[0] - PRAZA.x), P = [a]; for (let i = 0; i <= 8; i++) { const g = g0 + Math.PI * i / 8; P.push([PRAZA.x + Math.cos(g) * 13.3, PRAZA.z + Math.sin(g) * 13.3]); } P.push(b);
  r.pts = P; r.cum = [0]; for (let i = 1; i < P.length; i++) r.cum.push(r.cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); r.len = r.cum[r.cum.length - 1];
}
/* farol vermello de fundición con dúas lanternas, coma os do parque */
function farolVermello() {
  const c = (r0, r1, a, y, n = 10) => xform(new THREE.CylinderGeometry(r1, r0, a, n), 0, y, 0), pe = [c(0.3, 0.26, 0.18, 0.09, 8), c(0.24, 0.17, 0.42, 0.39, 8), c(0.2, 0.2, 0.06, 0.62), c(0.1, 0.085, 1.5, 1.38), c(0.15, 0.15, 0.08, 2.15), c(0.075, 0.055, 1.9, 3.1), c(0.1, 0.1, 0.06, 3.5), c(0.03, 0.01, 0.3, 4.2, 6)], luz = [];
  for (const s of [-1, 1]) { const b = new THREE.TorusGeometry(0.24, 0.025, 5, 10, Math.PI); b.translate(s * 0.28, 3.62, 0); pe.push(b); pe.push(xform(new THREE.ConeGeometry(0.19, 0.2, 6), s * 0.52, 3.68, 0), xform(new THREE.CylinderGeometry(0.07, 0.03, 0.12, 6), s * 0.52, 3.2, 0)); luz.push(xform(new THREE.CylinderGeometry(0.15, 0.08, 0.34, 6), s * 0.52, 3.42, 0)); }
  return { pe: mergeGeos(pe), luz: mergeGeos(luz), mat: MAT.ferroVermello || (MAT.ferroVermello = std({ color: 0x8e2430, roughness: 0.5, metalness: 0.25 })) };
}
