'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Relevo real do terreo (MDT02 do IGN)
   O xogo (físicas, colisións, persoas, coches) segue no plano
   "lóxico" de sempre; ao debuxar, cada vértice érguese a diferenza
   entre o relevo real e o terreo lóxico nese punto (RELEVO.w).
   Así todo — edificios, rúas, monumentos, persoas — senta sobre
   as costas, o monte de San Vicente e a veiga do Cabe reais.
   ========================================================== */
const RELEVO = { on: false, w: null, nx: 0, nz: 0, x0: 0, z0: 0, st: 8, lods: [] };
function relevoRaw(i, j) { // relevo real (m) no nodo i,j
  const R = RELEVO; i = i < 0 ? 0 : i >= R.nx ? R.nx - 1 : i; j = j < 0 ? 0 : j >= R.nz ? R.nz - 1 : j;
  return R.w[j * R.nx + i];
}
/* desprazamento vertical (m) entre o mundo lóxico e o real */
function relH(x, z) {
  const R = RELEVO; if (!R.on) return 0;
  const gx = (x - R.x0) / R.st, gz = (z - R.z0) / R.st, i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j;
  const a = relevoRaw(i, j), b = relevoRaw(i + 1, j), c = relevoRaw(i, j + 1), d = relevoRaw(i + 1, j + 1);
  return (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + d * fx) * fz;
}
/* desprazamento dispoñible xa durante a construción (para edificios ríxidos) */
function relW(x, z) {
  const R = RELEVO; if (typeof RELEVO_DATA === 'undefined') return 0; if (R.gpu === undefined) relevoCheck(); if (!R.gpu) return 0;
  const gx = (x - R.x0) / R.st, gz = (z - R.z0) / R.st, i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j;
  const a = relevoRaw(i, j), b = relevoRaw(i + 1, j), c = relevoRaw(i, j + 1), d = relevoRaw(i + 1, j + 1);
  return (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + d * fx) * fz;
}
/* xeometría que debe quedar ríxida (edificios): compénsase o desprazamento vértice a vértice co do punto (cx,cz) */
function relRigid(g, cx, cz) {
  if (typeof RELEVO_DATA === 'undefined' || !g) return g;
  const p = g.attributes.position, w0 = relW(cx, cz);
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + w0 - relW(p.getX(i), p.getZ(i)));
  g.userData.noTess = true; return g;
}
/* engade ao relevo a zona norte (js/norte.js): a grella medra cara ao norte e ao leste; onde non hai medidas repítese o bordo, e na costura mestúranse os dous */
function relevoNorte(D, q) {
  if (typeof RELEVO_NORTE === 'undefined' || D.norte) return q;
  const N = RELEVO_NORTE, bin = atob(N.b64), n = new Int16Array(N.nx * N.nz), st = D.step; for (let k = 0; k < n.length; k++) { const v = bin.charCodeAt(2 * k) | (bin.charCodeAt(2 * k + 1) << 8); n[k] = v > 32767 ? v - 65536 : v; }
  const ci = (N.x0 - D.x0) / st, cj = (D.z0 - N.z0) / st, nx = ci + N.nx, nz = D.nz + cj, o = new Int16Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const v = q[Math.max(0, j - cj) * D.nx + Math.min(i, D.nx - 1)]; let r = v;
    if (j < cj && i >= ci) r = lerp(v, n[j * N.nx + i - ci], Math.min(sstep(0, 10, i - ci), sstep(0, i < D.nx ? 4 : 14, cj - j)));
    o[j * nx + i] = Math.round(r);
  }
  D.nx = nx; D.nz = nz; D.z0 = N.z0; D.norte = true; return relevoRibas(D, o);
}
/* e máis arriba, o río e Ribas Altas (js/ribas.js), medido a 16 m: onde xa había medidas de 8 m quedan esas, mesturadas no bordo */
function relevoRibas(D, v) {
  const N = RELEVO_RIBAS, V = RELEVO_NORTE, st = D.step, bin = atob(N.b64), n = (i, j) => { const k = (clamp(j, 0, N.nz - 1) * N.nx + clamp(i, 0, N.nx - 1)) * 2, u = bin.charCodeAt(k) | bin.charCodeAt(k + 1) << 8; return u > 32767 ? u - 65536 : u; };
  const cj = (D.z0 - N.z0) / st, nx = Math.max(D.nx, (N.x0 + (N.nx - 1) * N.st - D.x0) / st + 1), nz = D.nz + cj, o = new Int16Array(nx * nz), z1 = V.z0 + V.nz * st, x1 = V.x0 + (V.nx - 1) * st;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = D.x0 + i * st, z = N.z0 + j * st, a = v[Math.max(0, j - cj) * D.nx + Math.min(i, D.nx - 1)]; if (z >= z1) { o[j * nx + i] = a; continue; }
    const u = (x - N.x0) / N.st, w = (z - N.z0) / N.st, p = Math.floor(u), q = Math.floor(w), f = u - p, g = w - q, b = lerp(lerp(n(p, q), n(p + 1, q), f), lerp(n(p, q + 1), n(p + 1, q + 1), f), g);
    o[j * nx + i] = Math.round(lerp(b, a, Math.max(sstep(112, 0, z1 - z), Math.min(sstep(0, 80, x - V.x0), sstep(0, 80, x1 - x), sstep(0, 48, z - V.z0)))));
  }
  D.nx = nx; D.nz = nz; D.z0 = N.z0; return o;
}
function relevoPrep() {
  if (RELEVO.w || typeof RELEVO_DATA === 'undefined') return;
  const D = RELEVO_DATA, bin = atob(D.b64); let q = new Int16Array(D.nx * D.nz);
  for (let k = 0; k < q.length; k++) { const v = bin.charCodeAt(2 * k) | (bin.charCodeAt(2 * k + 1) << 8); q[k] = v > 32767 ? v - 65536 : v; }
  q = relevoNorte(D, q);
  Object.assign(RELEVO, { nx: D.nx, nz: D.nz, x0: D.x0, z0: D.z0, st: D.step });
  // w = relevo real − terreo lóxico (o monte e as montañas de fóra xa están no terreo do xogo)
  const w = new Float32Array(q.length);
  const M = 60; // fóra do mapa avalíase no bordo para que o desprazamento siga liso
  for (let j = 0; j < D.nz; j++) for (let i = 0; i < D.nx; i++) {
    const x = D.x0 + i * D.step, z = D.z0 + j * D.step;
    let lx = clamp(x, MAP.minX - M, MAP.maxX + M), lz = clamp(z, MAP.minZ - M, MAP.maxZ + M);
    if (z < MAP.minZ || x > MAP.maxX) { const d = foraD(x, z); if (d <= M) { lx = x; lz = z; } else if (_fora.n) { lx = _fora.x + (x - _fora.x) * M / d; lz = _fora.z + (z - _fora.z) * M / d; } }
    w[j * D.nx + i] = q[j * D.nx + i] / 10 - Math.max(hillH(lx, lz), outerH(lx, lz));
  }
  if (typeof REGOA !== 'undefined') REGOA.relevo(w, RELEVO_DATA);   // adro da Régoa, case chairo
  if (typeof MUSEO !== 'undefined') MUSEO.relevo(w, RELEVO_DATA);   // explanada do museo e rotonda, chairas
  RELEVO.w = w;
}
function relevoGPUtest() {
  try {
    if (typeof renderer === 'undefined' || !renderer) return true;
    const gl = renderer.getContext(); if (!(gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) > 0)) return false;
    // nodos da malla con desniveis distintos (dentro de ±45 m) e o valor que debería dar o sombreador
    const D = RELEVO_DATA, w = RELEVO.w, pts = [], exp = [];
    const want = [-30, -12, -4, 0, 4, 12, 30, 0];
    for (const t of want) { let bk = -1, bd = 1e9; for (let k = 0; k < w.length; k += 7) { const d = Math.abs(w[k] - t); if (d < bd) { bd = d; bk = k; } } if (bk < 0) continue;
      const i = bk % D.nx, j = Math.floor(bk / D.nx); pts.push(D.x0 + i * D.step, 0, D.z0 + j * D.step); exp.push(Math.round(w[bk] * 100) / 100); }
    const N = exp.length, ix = new Float32Array(N); for (let k = 0; k < N; k++) ix[k] = k;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setAttribute('pidx', new THREE.Float32BufferAttribute(ix, 1));
    const m = new THREE.ShaderMaterial({ uniforms: RELEVO.U, depthTest: false, depthWrite: false,
      vertexShader: RELEVO_GLSL + 'attribute float pidx; varying float vH; void main(){ vH = relieveH(position.xz); gl_Position = vec4((pidx + 0.5) / ' + N.toFixed(1) + ' * 2.0 - 1.0, 0.0, 0.0, 1.0); gl_PointSize = 1.0; }',
      fragmentShader: 'varying float vH; void main(){ float v = clamp((vH + 50.0) / 100.0, 0.0, 1.0); gl_FragColor = vec4(v, 0.0, 0.0, 1.0); }' });
    const sc = new THREE.Scene(), cam = new THREE.Camera(), pt = new THREE.Points(g, m); pt.frustumCulled = false; sc.add(pt);
    const rt = new THREE.WebGLRenderTarget(N, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    const prev = renderer.getRenderTarget(), cc = new THREE.Color(), ca = renderer.getClearAlpha(); renderer.getClearColor(cc); renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(sc, cam);
    const px = new Uint8Array(N * 4); renderer.readRenderTargetPixels(rt, 0, 0, N, 1, px); renderer.setRenderTarget(prev); renderer.setClearColor(cc, ca);
    rt.dispose(); g.dispose(); m.dispose();
    let bad = 0; const got = []; for (let k = 0; k < N; k++) { const h = px[k * 4] / 255 * 100 - 50; got.push(h.toFixed(1)); if (px[k * 4 + 3] < 128 || Math.abs(h - Math.max(-50, Math.min(50, exp[k]))) > 1.2) bad++; }
    RELEVO.test = { exp, got, bad };
    return bad === 0;
  } catch (e) { console.warn('relevo: proba GPU fallou', e); return false; }
}
function relevoCheck() {
  if (RELEVO.gpu !== undefined) return RELEVO.gpu;
  if (!RELEVO.w) relevoPrep(); const D = RELEVO_DATA, w = RELEVO.w;
  // textura RGBA (16 bits en R,G) para o sombreador
  const px = new Uint8Array(w.length * 4);
  for (let k = 0; k < w.length; k++) { const u = clamp(Math.round(w[k] * 100) + 32768, 0, 65535); px[k * 4] = u >> 8; px[k * 4 + 1] = u & 255; px[k * 4 + 3] = 255; }
  const tex = new THREE.DataTexture(px, D.nx, D.nz, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
  RELEVO.U = { relTex: { value: tex }, relO: { value: new THREE.Vector2(D.x0, D.z0) }, relStep: { value: D.step }, relN: { value: new THREE.Vector2(D.nx, D.nz) } };
  // hai GPUs (sobre todo de móbil) que non len texturas no sombreador de vértices ou o fan con pouca precisión:
  // compróbase cunha proba diminuta; se falla, o xogo segue co terreo de sempre (sen relevo) en vez de verse negro
  // móbil: sempre sen relevo. A proba pode saír ben e aínda así algunhas GPU len mal a textura en cadros soltos: os vértices saen
  // disparados e tapan a pantalla en branco ou en negro. Para comparar: ?relevo=on ou ?relevo=off na ligazón
  if (ERGUE.pide && !MINIMA.on) { LUCES.Y0 = -16; LUCES.YK = 150; return RELEVO.gpu = RELEVO.cpu = true; }     // as alturas súmaas o procesador: js/ergue.js
  const pide = (/[?&]relevo=(on|off)\b/.exec(location.search) || [])[1], ok = pide !== 'off' && (pide === 'on' || !appMode()) && relevoGPUtest();
  RELEVO.gpu = ok; if (!ok && RELEVO.test) { console.warn('relevo desactivado', JSON.stringify(RELEVO.test)); if (window.__diag && RELEVO.test.bad) window.__diag('Aviso: esta GPU non le ben o relevo (' + RELEVO.test.got.join(' ') + '); xógase co terreo sen relevo. Toca para pechar.'); }
  return ok;
}
/* unha caixa con seis caras e só dous ou tres materiais debuxábase en seis chamadas: xúntanse as caras que comparten material */
function agruparCaras(scene) {
  scene.traverse(o => {
    if (!o.isMesh || o.isSkinnedMesh || !Array.isArray(o.material) || !o.geometry.index) return; const L = o.material, u = [...new Set(L)], g = o.geometry, ix = g.index; if (u.length >= g.groups.length) return;
    const n = new THREE.BufferGeometry(), I = []; for (const k in g.attributes) n.setAttribute(k, g.attributes[k]); n.userData = { ...g.userData };
    u.forEach((m, k) => { const ini = I.length; for (const q of g.groups) if (L[q.materialIndex] === m) for (let i = q.start; i < q.start + q.count; i++) I.push(ix.getX(i)); n.addGroup(ini, I.length - ini, k); });
    n.setIndex(I); o.geometry = n; o.material = u;
  });
}
/* o chan do norte é grande e case nunca se ve: vai en cachos que comparten os vértices do resto, para debuxar só os que tocan */
function chanCachos() {
  const M = G.groundMesh, N = G.chanNorte; if (!M || !N || !G.scene) return; const g = M.geometry, I = g.index.array, P = g.attributes.position.array, L = new Map(), T = 500;
  for (let i = N.ix; i < I.length; i += 3) { const a = I[i] * 3, k = Math.floor(P[a] / T) + ',' + Math.floor(P[a + 2] / T); let l = L.get(k); if (!l) L.set(k, l = []); l.push(I[i], I[i + 1], I[i + 2]); }
  const c = new THREE.Box3(), v = new THREE.Vector3();
  for (const l of L.values()) {
    const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new THREE.BufferAttribute(new Uint32Array(l), 1)); q.userData = { ...g.userData, relTess: true, noTess: true };
    c.makeEmpty(); for (const i of l) c.expandByPoint(v.fromArray(P, i * 3)); q.boundingBox = c.clone(); q.boundingSphere = c.getBoundingSphere(new THREE.Sphere());
    const m = new THREE.Mesh(q, M.material); m.receiveShadow = true; m.userData.chan = true; G.scene.add(m);
  }
  // vistos dende Ribas Altas, os montes do norte da vila acababan no aire (a malla remata alí): péchanse por ese lado cunha saia ata o chan
  { const n = G.groundGrid.n, A = g.attributes, W = { position: [], normal: [], uv: [], color: [], altura: [] }, ix = [];
    for (let i = 0; i < n; i++) for (const b of [0, 1]) { const y = A.position.getY(i); W.position.push(A.position.getX(i), b ? Math.min(y, -4) : y, A.position.getZ(i)); W.normal.push(0, 0.5, -0.86); W.uv.push(A.uv.getX(i), A.uv.getY(i) + (b ? (y + 4) / 14 : 0)); W.color.push(A.color.getX(i), A.color.getY(i), A.color.getZ(i)); W.altura.push(1); if (i && b) { const k = i * 2; ix.push(k, k + 1, k - 2, k - 2, k + 1, k - 1); } }
    const q = new THREE.BufferGeometry(); for (const k in W) q.setAttribute(k, new THREE.Float32BufferAttribute(W[k], k === 'uv' ? 2 : k === 'altura' ? 1 : 3)); q.setIndex(ix); q.userData = { relTess: true, noTess: true }; const m = new THREE.Mesh(q, M.material); m.userData.chan = true; G.scene.add(m); }
  g.setIndex(new THREE.BufferAttribute(I.slice(0, N.ix), 1)); G.chanNorte.cachos = L.size;
}
function relevoHerba(g) {
  const q = g.attributes.position, n = g.attributes.normal; if (!n || !q.array.length) return;
  for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), y = n.getY(i) || 1, a = n.getX(i) / y + (relW(x - 4, z) - relW(x + 4, z)) / 8, b = n.getZ(i) / y + (relW(x, z - 4) - relW(x, z + 4)) / 8, l = Math.hypot(a, 1, b); n.setXYZ(i, a / l, 1 / l, b / l); }
  n.needsUpdate = true;
}
function relevoInit() {
  if (G.scene) agruparCaras(G.scene);
  if (typeof RELEVO_DATA === 'undefined' || RELEVO.on) return;
  RELEVO.on = relevoCheck();      // sen relevo séguese igual: a partición por zonas e o nivel de detalle fan falta nos dous casos
  // o chan bákease na xeometría (para ter normais boas nas costas)
  if (RELEVO.on && G.groundMesh) {
    const g = G.groundMesh.geometry, p = g.attributes.position;
    const sp = 6; // o chan (malla grosa) báixase onde o relevo é cóncavo, para que a interpolación non tape rúas nin prazas
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), c = relH(x, z); let k = 0;
      for (const [dx, dz] of [[sp, 0], [0, sp], [sp * .7, sp * .7], [sp * .7, -sp * .7], [sp * 1.6, 0], [0, sp * 1.6]]) k = Math.max(k, (relH(x + dx, z + dz) + relH(x - dx, z - dz)) / 2 - c);
      p.setY(i, p.getY(i) + c - k * 1.2 - 0.05); }
    p.needsUpdate = p.relevo = true; g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox();
    G.groundMesh.material.userData.noRelief = true;
    // a herba dos parques érguea a tarxeta gráfica, pero coa normal de chan chairo: ao solpor a aba en sombra brillaba coma un areal. Dáselle a pendente real
    if (G.scene) G.scene.traverse(o => { if (o.isMesh && o.material === MAT.parkGrass) relevoHerba(o.geometry); });
  } else if (G.groundMesh) { // sen relevo: nas ladeiras do monte a malla grosa tapaba as rúas; báixase só ao pé delas
    const g = G.groundMesh.geometry, p = g.attributes.position, sp = G.groundGrid.c * 0.6;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), c = hillH(x, z); if (!inStreet(x, z, G.groundGrid.c)) continue; let k = 0; for (const [dx, dz] of [[sp, 0], [0, sp], [sp * .7, sp * .7], [sp * .7, -sp * .7]]) k = Math.max(k, (hillH(x + dx, z + dz) + hillH(x - dx, z - dz)) / 2 - c); if (k > 0.005) p.setY(i, p.getY(i) - k * 1.2 - 0.03); }
    p.needsUpdate = true; g.computeVertexNormals();
  }
  chanCachos();
  // mallas instanciadas estáticas (árbores, travesas, arbustos, postes...): por zonas, cada unha coa súa esfera, para que se descarten as que non se ven
  if (G.scene) { const ims = []; G.scene.traverse(o => { if (o.isInstancedMesh && o.parent === G.scene) ims.push(o); });
    const m4 = new THREE.Matrix4(), v = new THREE.Vector3();
    for (const im of ims) {
      const geo = im.geometry; if (!geo.boundingSphere) geo.computeBoundingSphere(); const gr = geo.boundingSphere.radius + geo.boundingSphere.center.length();
      const tiles = new Map();
      const lixeira = geo.index ? geo.index.count : geo.attributes.position.count, T = (gr < 2.2 && !im.castShadow) || lixeira * im.count > 180000 ? 320 : 640;     // as de poucos triángulos, en zonas máis grandes: cada zona é un debuxo
      for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m4); v.setFromMatrixPosition(m4); const k = Math.floor(v.x / T) + ',' + Math.floor(v.z / T); let l = tiles.get(k); if (!l) tiles.set(k, l = []); l.push(i); }
      for (const l of tiles.values()) {
        const g2 = new THREE.BufferGeometry(); for (const k in geo.attributes) g2.setAttribute(k, geo.attributes[k]); if (geo.index) g2.setIndex(geo.index); for (const gg of geo.groups) g2.addGroup(gg.start, gg.count, gg.materialIndex);
        const n = new THREE.InstancedMesh(g2, im.material, l.length); n.frustumCulled = true; n.castShadow = im.castShadow; n.receiveShadow = im.receiveShadow; n.renderOrder = im.renderOrder;
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9, sc = 1;
        l.forEach((i, j) => { im.getMatrixAt(i, m4); n.setMatrixAt(j, m4); v.setFromMatrixPosition(m4); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z); sc = Math.max(sc, m4.getMaxScaleOnAxis());
          if (im.instanceColor) { const c = new THREE.Color().fromArray(im.instanceColor.array, i * 3); n.setColorAt(j, c); } });
        g2.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + gr * sc);
        n.instanceMatrix.needsUpdate = true; if (n.instanceColor) n.instanceColor.needsUpdate = true;
        G.scene.add(n);
        // nivel de detalle: pezas miúdas (travesas, postes, arbustos) só preto. As árbores levan o seu propio reparto en js/arbores.js
        const C = g2.boundingSphere.center, R0 = g2.boundingSphere.radius;
        if (gr < 2.2 && !n.castShadow) RELEVO.lods.push({ hi: n, lo: null, c: C, r: R0, d: 260 });
      }
      G.scene.remove(im);
    }
  }
  if (RELEVO.on && G.scene) G.scene.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o === G.groundMesh || !o.geometry || o.geometry.userData.relTess || (o.geometry.attributes.position && !o.geometry.attributes.position.array.length)) return;
    o.updateMatrix(); const g2 = o.geometry.clone(); g2.applyMatrix4(o.matrix);
    const ng = relevoTess(g2, 5);
    if (ng !== g2) { ng.applyMatrix4(new THREE.Matrix4().copy(o.matrix).invert()); ng.userData.relTess = true; o.geometry = ng; } else g2.dispose();
  });
}
/* xeometría chan e grande (prazas, parques, lousas): subdivídese para que siga o relevo en vez de cortalo en liña recta */
function relevoTess(g, maxLen = 6, scale = 1) {
  if (typeof RELEVO_DATA === 'undefined' || !relevoCheck() || g.userData.noTess) return g;
  const P = g.attributes.position; if (!P || P.count < 3) return g;
  const a = P.array; let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (let i = 0; i < a.length; i += 3) { const x = a[i], y = a[i + 1], z = a[i + 2]; if (y < y0) y0 = y; if (y > y1) y1 = y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  if ((y1 - y0) * scale > 2 || Math.max(x1 - x0, z1 - z0) * scale <= maxLen) return g;
  const idx = g.index ? g.index.array : null, nT = (idx ? idx.length : P.count) / 3;
  const atts = Object.keys(g.attributes).filter(k => ['position', 'normal', 'uv', 'color'].includes(k)).map(k => ({ k, A: g.attributes[k], s: g.attributes[k].itemSize, out: [] }));
  // bisección pola aresta máis longa: as tiras finas (carrís, bordos) só se cortan ao longo, as prazas en malla
  let any = false; const ns = atts.map(at => at.s);
  const vert = i => atts.map(at => { const A = at.A.array, s = at.s, o = []; for (let c = 0; c < s; c++) o.push(A[i * s + c]); return o; });
  const mid = (p, q) => p.map((arr, k) => arr.map((v, c) => (v + q[k][c]) / 2));
  const hl = (p, q) => Math.hypot(p[0][0] - q[0][0], p[0][2] - q[0][2]) * scale;
  const emit = v => atts.forEach((at, k) => { for (const x of v[k]) at.out.push(x); });
  for (let t = 0; t < nT; t++) {
    const i0 = idx ? idx[t * 3] : t * 3, i1 = idx ? idx[t * 3 + 1] : t * 3 + 1, i2 = idx ? idx[t * 3 + 2] : t * 3 + 2;
    const stk = [[vert(i0), vert(i1), vert(i2)]];
    while (stk.length) {
    const V = stk.pop();
    const e = [hl(V[1], V[2]), hl(V[2], V[0]), hl(V[0], V[1])], L = Math.max(...e), sh = Math.min(...e);
    if (L <= maxLen) { emit(V[0]); emit(V[1]); emit(V[2]); continue; }
    any = true;
    const lerpV = (p, q, f) => p.map((arr, k) => arr.map((v, c) => v + (q[k][c] - v) * f));
    const kL = e.indexOf(L), ar = Math.abs((V[1][0][0] - V[0][0][0]) * (V[2][0][2] - V[0][0][2]) - (V[2][0][0] - V[0][0][0]) * (V[1][0][2] - V[0][0][2])) * scale * scale, alt = ar / L;
    if (sh > maxLen && alt <= maxLen) { // agulla obtusa: pártese polo pé da altura
      const O = V[kL], P0 = V[(kL + 1) % 3], Q0 = V[(kL + 2) % 3], dx = Q0[0][0] - P0[0][0], dz = Q0[0][2] - P0[0][2];
      const f = clamp(((O[0][0] - P0[0][0]) * dx + (O[0][2] - P0[0][2]) * dz) / (dx * dx + dz * dz || 1), 0.05, 0.95), M = lerpV(P0, Q0, f);
      stk.push([O, P0, M], [O, M, Q0]); continue;
    }
    if (sh <= maxLen) { // agulla: tira dende o lado curto ata o vértice oposto
      const k = e.indexOf(sh), A = V[k], P0 = V[(k + 1) % 3], Q0 = V[(k + 2) % 3], n = Math.min(60, Math.ceil(L / maxLen));
      for (let j = 0; j < n; j++) {
        const p0 = lerpV(P0, A, j / n), q0 = lerpV(Q0, A, j / n), p1 = lerpV(P0, A, (j + 1) / n), q1 = lerpV(Q0, A, (j + 1) / n);
        emit(p0); emit(q0); emit(p1);
        if (j < n - 1) { emit(q0); emit(q1); emit(p1); }
      }
    } else { // triángulo grande: malla regular
      const n = Math.min(24, Math.ceil(L / maxLen));
      for (let r = 0; r < n; r++) for (let q = 0; q < n - r; q++) {
        const P = (u, v) => V[0].map((arr, kk) => arr.map((x, c) => x * (1 - u - v) + V[1][kk][c] * u + V[2][kk][c] * v));
        emit(P(q / n, r / n)); emit(P((q + 1) / n, r / n)); emit(P(q / n, (r + 1) / n));
        if (q < n - r - 1) { emit(P((q + 1) / n, r / n)); emit(P((q + 1) / n, (r + 1) / n)); emit(P(q / n, (r + 1) / n)); }
      }
    }
    }
  }
  if (!any) return g;
  const out = new THREE.BufferGeometry();
  for (const at of atts) out.setAttribute(at.k, new THREE.Float32BufferAttribute(at.out, at.s));
  out.computeBoundingSphere(); out.computeBoundingBox();
  return out;
}
/* ---- sombreadores: todo material érguese co relevo ---- */
const RELEVO_GLSL = `
uniform highp sampler2D relTex; uniform vec2 relO; uniform float relStep; uniform vec2 relN;
float relS(vec2 ij){ ij = clamp(ij, vec2(0.0), relN - 1.0); vec4 t = texture2D(relTex, (ij + 0.5) / relN); return ((t.r * 65280.0 + t.g * 255.0) - 32768.0) * 0.01; }
float relieveH(vec2 p){ vec2 g = (p - relO) / relStep; vec2 i = floor(g); vec2 f = g - i;
  return mix(mix(relS(i), relS(i + vec2(1.0, 0.0)), f.x), mix(relS(i + vec2(0.0, 1.0)), relS(i + vec2(1.0, 1.0)), f.x), f.y); }
`;
/* o mapa de sombras só cobre un cadrado arredor da Xacia: cara ao bordo as sombras esvaécense, en vez de cortarse */
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace('return shadow;', 'vec2 bordo = abs( shadowCoord.xy - 0.5 ) * 2.0; shadow = mix( shadow, 1.0, smoothstep( 0.74, 0.98, max( bordo.x, bordo.y ) ) ); return shadow;');
THREE.Material.prototype.customProgramCacheKey = function () { return ((this.userData && this.userData.noRelief) ? 'flat' : RELEVO.on && !RELEVO.cpu ? 'relevo' : 'plain') + (this.userData && this.userData.molla ? 'molla' : ''); };
THREE.Material.prototype.onBeforeCompile = function (sh) {
  if (this.isShaderMaterial) return; if (typeof lucesMaterial === 'function') lucesMaterial(this, sh);
  if (!RELEVO.on || RELEVO.cpu || (this.userData && this.userData.noRelief)) return;
  Object.assign(sh.uniforms, RELEVO.U);
  if (this.isSpriteMaterial || this.isPointsMaterial || this.isLineBasicMaterial || this.isMeshDepthMaterial || this.isMeshDistanceMaterial) this.skinning = true;   // three só lles manda a viewMatrix se levan esta marca; sen ela, fume, halos e sombras quedaban sen debuxar
  let v = sh.vertexShader;
  if (v.indexOf('#include <common>') < 0) return;
  v = v.replace('#include <common>', '#include <common>\n' + RELEVO_GLSL);
  v = v.replace('#include <project_vertex>', `vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
#endif
{ vec4 rwp = modelMatrix * mvPosition; rwp.y += relieveH(rwp.xz); mvPosition = viewMatrix * rwp; }
gl_Position = projectionMatrix * mvPosition;`);
  v = v.replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP )
  worldPosition.y += relieveH(worldPosition.xz);
#endif`);
  v = v.replace('vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );', 'vec4 rwp = modelMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ); rwp.y += relieveH(rwp.xz); vec4 mvPosition = viewMatrix * rwp;');
  sh.vertexShader = v;
  // as sombras do sol, sen chegar a negras
  if (sh.fragmentShader.indexOf('#include <shadowmap_pars_fragment>') >= 0) sh.fragmentShader = sh.fragmentShader.replace('#include <shadowmap_pars_fragment>', THREE.ShaderChunk.shadowmap_pars_fragment.replace('return shadow;', 'return mix( 0.34, 1.0, shadow );'));
};
/* recorte de visibilidade tendo en conta o relevo */
(function () {
  const sp = new THREE.Sphere();
  THREE.Frustum.prototype.intersectsObject = function (o) {
    if (o.isSkinnedMesh && MINIMA.on) { sp.center.setFromMatrixPosition(o.skeleton.bones[1].matrixWorld); sp.radius = 2.5; return this.intersectsSphere(sp); }     // a xente: está onde están os seus ósos (só na calidade Mínima)
    const g = o.geometry; if (g.boundingSphere === null) g.computeBoundingSphere();
    sp.copy(g.boundingSphere); if (!o.quieto) sp.applyMatrix4(o.matrixWorld);     // js/quieto.js: xa está no seu sitio
    if (RELEVO.on && (!RELEVO.cpu || o.isInstancedMesh) && !(o.material && o.material.userData && o.material.userData.noRelief)) { sp.center.y += relH(sp.center.x, sp.center.z); if (sp.radius > 40) sp.radius += 40; }
    // os obxectos pequenos deixan de debuxarse cando xa só ocupan uns 10 píxeles no móbil (aforra moitas chamadas de debuxo)
    // nada máis aló da néboa (QS.lonxe metros, segundo a calidade): o que queda tan lonxe xa non se distingue
    if (RELEVO.cam && (!o.userData.chan || MINIMA.on)) { const c = RELEVO.cam, dd = Math.hypot(sp.center.x - c.x, sp.center.z - c.z) - sp.radius; if (dd > (o.material === MAT.verdeLonxe ? QS.lonxe * 1.4 : MINIMA.on && o.material.fog === false ? 680 : QS.lonxe)) return false; }     // as árbores do horizonte aínda se adiviñan na néboa
    if (sp.radius < 14 && !o.isInstancedMesh && RELEVO.cam) { const c = RELEVO.cam, dx = sp.center.x - c.x, dz = sp.center.z - c.z, lim = MINIMA.on && o.material.fog !== false ? minimaLonxe(sp.radius) : Math.max(170 + sp.radius * 14, 130 + sp.radius * 45); if (dx * dx + dz * dz > lim * lim) return false; }
    return this.intersectsSphere(sp);
  };
  THREE.Frustum.prototype.intersectsSprite = function (s) {
    sp.center.set(0, 0, 0); sp.radius = 0.7071067811865476; sp.applyMatrix4(s.matrixWorld);
    if (RELEVO.on && !RELEVO.cpu) sp.center.y += relH(sp.center.x, sp.center.z);
    return this.intersectsSphere(sp);
  };
})();
/* cámara e luces: érguense só mentres se debuxa */
const _relSaved = [];
let _relLights = [], _relLightT = -1;
function relevoBegin(scene, camera) {
  ribasMontes(camera.position);
  // sombras: se o equipo vai xusto (fotogramas de máis de 20 ms), o mapa de sombras recalcúlase un fotograma si e outro non
  if (typeof renderer !== 'undefined' && renderer.shadowMap.enabled) { const now = performance.now(), ft = now - (RELEVO.lastT || now); RELEVO.lastT = now; RELEVO.ft = lerp(RELEVO.ft || 16, ft, 0.1); RELEVO.fr = (RELEVO.fr || 0) + 1;
    renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = RELEVO.ft < 20 || RELEVO.fr % 2 === 0; }
  const now = performance.now();
  if (now - _relLightT > 2000) { _relLightT = now; _relLights = []; scene.traverse(o => { if (o.isPointLight || o.isSpotLight || o.isDirectionalLight) _relLights.push(o); }); }
  for (const L of RELEVO.lods) { const d = Math.hypot(L.c.x - camera.position.x, L.c.z - camera.position.z) - L.r, near = d < L.d; L.hi.visible = near; if (L.lo) L.lo.visible = !near; }
  if (typeof arbRepartir === 'function') arbRepartir(camera.position);
  _relSaved.length = 0; RELEVO.cam = camera.position; if (!RELEVO.on) return;
  const lift = (o, dy) => { _relSaved.push(o, o.position.y); o.position.y += dy; o.updateMatrixWorld(); };
  lift(camera, relH(camera.position.x, camera.position.z));
  const wp = new THREE.Vector3();
  for (const l of _relLights) {
    if (l.isDirectionalLight) { const t = l.target.position, dy = relH(t.x, t.z); lift(l, dy); lift(l.target, dy); }
    else { l.getWorldPosition(wp); lift(l, relH(wp.x, wp.z)); }
  }
  if (RELEVO.cpu) ergueComeza(scene);
}
function relevoEnd() {
  if (RELEVO.cpu) ergueRemata(scene);
  for (let k = _relSaved.length - 2; k >= 0; k -= 2) { const o = _relSaved[k]; o.position.y = _relSaved[k + 1]; o.updateMatrixWorld(); }
  _relSaved.length = 0;
}
