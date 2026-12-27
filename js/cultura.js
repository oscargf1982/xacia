'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Casa da Cultura e a antiga libraría do lado, na Praza de España
   Segundo as fotos de Oscar, sobre a planta do mapa: a Casa da Cultura, de placas de pedra
   clara con dúas ventás altas de cuarteiróns brancos, marquesiña de aceiro e portas de táboas;
   e o edificio de formigón con dúas cintas de fiestras voadas sobre un baixo todo de vidro.
   ========================================================== */
const CULTURA = {
  casa: OSM.bldgs.find(b => b.n === 'Casa da Cultura' || /^Casa da Cultura/.test(b.n || '')), H: 12.6, a: [-5.6, 254.1], b: [2.3, 251.6],
  libraria: [[-7.1, 237.1], [-5.6, 254], [-16.2, 255.5], [-17.8, 246.8], [-12.6, 245.3], [-14.7, 239.8]], HL: 12.9,
};
if (CULTURA.casa) { CULTURA.casa.modelo = 1; for (const b of OSM.bldgs) if (b.cat && !b.modelo) { let x = 0, z = 0; for (const q of b.p) { x += q[0] / b.p.length; z += q[1] / b.p.length; } if (inPoly(x, z, CULTURA.libraria)) b.modelo = 1; } }

/* materiais que comparten os edificios de js/cultura.js, js/santonio.js, js/lazaro.js e js/abastos.js: fanse unha soa vez */
const EMBLEMA = { W: { ox: 0, oz: 0, rot: 0, pt: (x, z) => [x, z], inv: (x, z) => [x, z] } };
function emblemaLotes() {
  const m = EMBLEMA.m || (EMBLEMA.m = { cal: std({ map: obraRecebo(), color: new THREE.Color(1.1, 1.1, 1.08), vertexColors: true, roughness: 0.95 }), pedra: std({ map: prGranito(), vertexColors: true, roughness: 0.95 }), tella: std({ map: TEX.tile, normalMap: TEX.tileN, vertexColors: true, roughness: 0.9 }), vello: maleVella(), luz: nightMat(std({ color: 0xf7e8c4, vertexColors: true, emissive: 0xffc266, emissiveIntensity: 0, roughness: 0.4 }), 0.05, 2.2),
    chan: std({ map: TEX.sidewalk, normalMap: TEX.sidewalkN, color: 0xb9b6ae, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }) });
  const M = {}; for (const k in m) M[k] = new Batch(m[k], k === 'chan' ? { cast: false } : {}); return M;
}
/* barra de sección cadrada entre dous puntos do marco K */
function emblemaBarra(lote, K, a, b, e, cor, f = e) { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), l = d.length(), g = boxGeo(e, l, f); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()))); g.translate(A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2); K.pon(lote, g, cor); }
/* varanda de barrotes finos ao longo dunha recta do marco K, de (x0, z0) a (x1, z1), sobre a altura y */
function emblemaVaranda(L, K, x0, z0, x1, z1, y, h, cor = '#22252a', paso = 0.14) { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(l / paso)); for (const v of [0.1, h]) emblemaBarra(L.vcol, K, [x0, y + v, z0], [x1, y + v, z1], 0.045, cor); for (let i = 0; i <= n; i++) { const t = i / n, g = i % 12 ? 0.02 : 0.05; emblemaBarra(L.vcol, K, [lerp(x0, x1, t), y, lerp(z0, z1, t)], [lerp(x0, x1, t), y + h, lerp(z0, z1, t)], g, cor); } }
/* chan que se pisa (relanzo ou grada) e barreira fina, os dous no marco K */
function emblemaChan(K, x0, x1, z0, z1, h) { const p = goypPunto(K, 0, 0, 0), v = G._frame; G._frame = { ox: p.x, oz: p.z, rot: K.ry }; addSWRect(x0, z0, x1, z1, h); G._frame = v; }
function emblemaFreo(K, x0, z0, x1, z1, h, tag = 'varanda') { const p = goypPunto(K, (x0 + x1) / 2, 0, (z0 + z1) / 2); addOBB(p.x, p.z, Math.hypot(x1 - x0, z1 - z0) / 2, 0.05, K.ry - Math.atan2(z1 - z0, x1 - x0), h + 5, tag); }
/* tellado feito de triángulos soltos, sempre coa cara para arriba; as xuntas van no sentido da auga */
function emblemaTeito(lote, T, cor, t = 2.6) {
  const pos = [], uv = []; for (const q of T) { const [A, B, C] = q, n = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]), o = n >= 0 ? q : [A, C, B], l = Math.hypot(q[1][0] - A[0], q[1][2] - A[2]) || 1, ux = (q[1][0] - A[0]) / l, uz = (q[1][2] - A[2]) / l; for (const p of o) { pos.push(...p); const dx = p[0] - A[0], dz = p[2] - A[2]; uv.push((dx * ux + dz * uz) / t, Math.hypot(dx * uz - dz * ux, p[1] - A[1]) / t); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); lote.add(colorize(g, cor));
}

function buildCultura(B, scene) {
  if (!CULTURA.casa) return; const vila = _rng; _rng = mulberry32(2254); const M = emblemaLotes(), A = Object.assign({}, B, M);
  rixido(A, scene, EMBLEMA.W, -1.6, 253.4, (L, g) => culturaCasa(L, g)); rixido(A, scene, EMBLEMA.W, -11, 255.2, (L, g) => culturaLibraria(L, g));      // asentan co chan da praza
  for (const k in M) M[k].build(scene); _rng = vila;
}
function culturaCasa(L, g) {
  const C = CULTURA, H = C.H, P = C.casa.p, F = obraCara(C.a, C.b), l = F.L, c = prCx(L, F), ac = '#a9acae', br = '#dcdcd6';
  malePlanta(L, 'cal', P, -3, H, '#b8ab94'); L.vcol.add(colorize(obraPlanta(P, H, H + 0.06), '#77736b')); { const A = [P[P.length - 1], ...P]; for (let i = 1; i < A.length; i++) { const K = obraCara(A[i - 1], A[i]); K.pon(L.vcol, obraCaixa(K.L + 0.2, 0.5, 0.3, K.L / 2, H + 0.2, 0), '#a39a86'); } }
  const vans = [[1.35, 2.95, 3], [4.95, 1.75, 2]], alt = [[5.25, 3.1], [8.65, 3.1]];
  prPlano(g, F, goypPano(l, H, Q => {
    Q.pedra(0, 0, l, H, 0.42, 1.05, [178, 162, 136], 0.045); Q.lixo(70, '60,50,34', 0.12); for (let i = 0; i < 26; i++) Q.Q(R() * l, H - 0.9 - R() * 0.8, 0.1 + R() * 0.3, 0.9 + R() * 0.8, `rgba(70,62,48,${0.05 + R() * 0.08})`);
    for (const [x, w, n] of vans) for (const [y, h] of alt) { Q.Q(x - 0.06, y - 0.06, w + 0.12, h + 0.12, br); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const a = x + i * w / n + 0.05, b = y + j * h / 3 + 0.05, u = w / n - 0.1, v = h / 3 - 0.1; Q.V(a, b, u, v, 'rgba(255,226,175,.5)'); for (let k = 0.05; k < u; k += 0.11) Q.Q(a + k, b, 0.05, v, 'rgba(198,208,214,.33)'); } }
    // baixo: oco de táboas de madeira en catro follas; a da dereita, aberta, deixa ver a escaleira
    Q.Q(0.95, 0, 6.5, 3.15, '#2b221b'); Q.Q(6.55, 0, 0.9, 3.15, '#1c1a18', 'rgba(255,214,150,.65)'); for (let i = 0; i < 6; i++) Q.Q(6.55, 0.1 + i * 0.22, 0.9, 0.14, `rgb(${120 + i * 9},${112 + i * 8},${98 + i * 7})`, 'rgba(255,214,150,.3)');
    for (const [a, w] of [[1, 1.4], [2.45, 1.4], [4.45, 1.95]]) for (let k = 0; k * 0.125 < w; k++) { const t = 118 + (k * 37 % 5) * 8; Q.Q(a + k * 0.125, 0.12, 0.105, 2.95, `rgb(${t},${t * 0.5 | 0},${t * 0.27 | 0})`); Q.Q(a + k * 0.125, 0.12, 0.105, 0.55, 'rgba(60,50,42,.45)'); } for (const y of [0.35, 0.95, 2.75]) Q.Q(1, y, 5.4, 0.04, '#8d9092');
    Q.Q(0.3, 2.35, 0.72, 0.72, '#1f5a3c');
  }, 60), l, H, l / 2, H / 2, 0.03);
  for (const [x, w, n] of vans) for (const [y, h] of alt) { for (let i = 0; i <= n; i++) c('vcol', i % n ? 0.06 : 0.09, h + 0.1, 0.09, x + i * w / n, y + h / 2, 0.05, '#e6e6e1'); for (let j = 0; j <= 3; j++) c('vcol', w + 0.1, j % 3 ? 0.06 : 0.1, 0.09, x + w / 2, y + j * h / 3, 0.05, '#e6e6e1'); }
  c('metal', 8.0, 0.36, 0.42, 4.05, 3.35, 0.2, ac); { const q = new THREE.CylinderGeometry(0.17, 0.17, 3.2, 12); q.translate(4.2, 1.6, 0.12); F.pon(L.vcol, q, '#b4b7b8'); } for (const x of [0.97, 2.42, 3.9, 6.45, 7.42]) c('vcol', 0.06, 3.1, 0.08, x, 1.55, 0.06, '#8a8d90'); c('vcol', 0.8, 1.5, 0.35, l - 0.35, 0.75, 0.2, '#c6c8c5');
  { const t = goypPano(5.4, 0.62, Q => { Q.pedra(0, 0, 5.4, 0.62, 0.42, 1.05, [178, 162, 136], 0.04); Q.T('CASA DA CULTURA', 2.73, 0.29, 0.5, 'rgba(40,34,26,.45)', 5.1); Q.T('CASA DA CULTURA', 2.7, 0.32, 0.5, '#5b5d5e', 5.1, 'rgba(255,240,210,.35)'); }, 90); prPlano(g, F, t, 5.4, 0.62, 3.95, 4.25, 0.045); }
  goypFarol(L, F, 0.35, 4.0); for (const x of [1, 4.6, 7.3]) c('vcol', 0.22, 0.2, 0.2, x, 8.55, 0.12, '#8b8e90');
  // antenas do tellado
  for (const [x, z, h] of [[2, -3, 5.4], [5, -5, 3.6]]) { c('vcol', 0.05, h, 0.05, x, H + h / 2, z, '#6f7274'); for (let i = 0; i < 4; i++) c('vcol', 0.9 - i * 0.15, 0.025, 0.025, x, H + h - 0.3 - i * 0.22, z, '#6f7274'); }
  maleCol(P, H, 'tellado', false); { const r = minRect(P.filter(p => p[1] < 247)); addOBB(r.cx, r.cz, r.w / 2 - 1.7, r.d / 2 - 1.7, -r.ang, H + 5, 'tellado'); } G.namedZones.push({ n: 'Casa da Cultura', p: [F, F].flatMap((K, i) => (i ? [[l, 5], [0, 5]] : [[0, -14], [l, -14]]).map(([x, z]) => { const v = goypPunto(K, x, 0, z); return [v.x, v.z]; })) });
}
/* edificio de formigón da libraría: baixo de vidro con reixas negras e dúas cintas de fiestras que voan sobre a praza */
function culturaLibraria(L, g) {
  const P = CULTURA.libraria, H = CULTURA.HL, F = obraCara(P[2], P[1]), l = F.L, c = prCx(L, F), fo = '#b6b4ae', v = 0.85;
  malePlanta(L, 'cal', P, -3, H - 0.4, '#a8a69f'); L.vcol.add(colorize(obraPlanta(P, H - 0.4, H - 0.34), '#77756f'));
  prPlano(g, F, goypPano(l, 5.7, Q => { Q.Q(0, 0, l, 5.7, '#c9c6b8'); for (const [a, w] of [[0.45, 2.1], [2.9, 2.75], [5.95, 1.75], [8, 2.3]]) { for (const [y, h] of [[0.35, 2.55], [3.25, 2.05]]) { Q.Q(a - 0.05, y - 0.05, w + 0.1, h + 0.1, '#2b2d2e'); Q.V(a, y, w, h, 'rgba(255,224,170,.55)'); Q.Q(a, y, w, 0.04, '#1d1f20'); } for (let k = 0; k < w; k += 0.12) Q.Q(a + k, 3.27, 0.02, 0.72, '#17181a'); for (const y of [3.3, 3.62, 3.97]) Q.Q(a, y, w, 0.03, '#17181a'); } for (let k = 0; k < 1.75; k += 0.1) Q.Q(5.95 + k, 0.35, 0.03, 4.95, '#141517'); for (let y = 0.5; y < 5.2; y += 0.42) Q.Q(5.95, y, 1.75, 0.03, '#141517'); Q.Q(0, 0, l, 0.3, '#a9a698'); Q.T('LIBRARÍA O FACHO', 4.3, 2.55, 0.3, '#e8e2cf', 2.5, 'rgba(255,240,200,.8)'); Q.lixo(24); }, 56), l, 5.7, l / 2, 2.85, 0.03);
  for (const x of [0.2, 2.72, 5.8, 7.85, l - 0.2]) c('cal', 0.24, 5.7, 0.2, x, 2.85, 0.08, '#cfccbe'); for (const y of [3.06]) c('cal', l, 0.2, 0.16, l / 2, y, 0.06, '#cfccbe');
  for (const y of [5.7, 9.3]) {      // antepeito de formigón con regueiros e cinta de fiestras escuras
    prPlano(g, F, goypPano(l, 1.75, Q => { Q.Q(0, 0, l, 1.75, '#b3b1ab'); for (let i = 1; i < 9; i++) Q.Q(i * l / 9, 0, 0.02, 1.75, 'rgba(70,68,62,.35)'); Q.lixo(70, '46,44,38', 0.2); }, 40), l, 1.75, l / 2, y + 0.88, v + 0.01); c('cal', l, 1.75, v, l / 2, y + 0.875, v / 2 - 0.01, fo); c('vcol', l, 1.85, v - 0.12, l / 2, y + 2.67, (v - 0.12) / 2, '#22262a');
    prPlano(g, F, goypPano(l, 1.85, Q => { Q.Q(0, 0, l, 1.85, '#1f2327'); const n = 10, w = l / n; for (let i = 0; i < n; i++) { Q.V(i * w + 0.05, 0.08, w - 0.1, 1.25, i % 3 ? 'rgba(255,226,180,.35)' : null); Q.V(i * w + 0.05, 1.4, w - 0.1, 0.37); if (i % 4 === 1) Q.Q(i * w + 0.08, 0.6, w - 0.16, 0.72, 'rgba(226,226,218,.6)'); } }, 48), l, 1.85, l / 2, y + 2.67, v - 0.1);
  }
  c('cal', l + 0.1, 0.4, v + 0.4, l / 2, H - 0.2, v / 2 - 0.15, '#aaa8a2'); { const q = [[0, 0], [l, 0], [l, v], [0, v]].map(([x, z]) => { const p = goypPunto(F, x, 0, z); return [p.x, p.z]; }); addTeito(q, 5.7, H, polyCentroid(P)); }
  maleCol(P, H - 0.4, 'tellado', false); { const r = minRect([[-7.1, 239], [-5.6, 254], [-15.6, 255], [-12.8, 246]]); addOBB(r.cx, r.cz, r.w / 2 - 1.7, r.d / 2 - 1.7, -r.ang, H + 4.6, 'tellado'); }
}
