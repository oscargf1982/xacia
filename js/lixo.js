'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · as manchas do capítulo 2
   Manchas de sucidade que aboian no Cabe, con latas, plásticos e a zapatilla da que fala
   Dona Sabela. Ao recollelas, a mancha desfaise, o lixo marcha e a auga queda limpa.
   É lixo da historia, inventado: non di nada do estado real do río.
   Van enriba da auga, nunha malla propia: MAT.rio non se toca.
   ========================================================== */
const LIXO = { tex: [], fan: [], mat: null, xeo: null };
/* mancha de bordo irregular: lama escura no medio, escuma clara no bordo para que destaque sobre a auga verde */
function lixoDebuxo(sem) {
  const L = 192, c = cnv(L, L), x = c.getContext('2d'), im = x.createImageData(L, L), D = im.data;
  const H = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7 + sem * 74.7) * 43758.5453; return s - Math.floor(s); };
  const V = (a, b) => { const i = Math.floor(a), j = Math.floor(b), u = _suave(a - i), v = _suave(b - j); return lerp(lerp(H(i, j), H(i + 1, j), u), lerp(H(i, j + 1), H(i + 1, j + 1), u), v); };
  const F = (a, b) => V(a, b) * 0.55 + V(a * 2.1, b * 2.1) * 0.29 + V(a * 4.3, b * 4.3) * 0.16;
  for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) {
    const u = i / L * 2 - 1, v = j / L * 2 - 1, r = Math.hypot(u, v), n = F(u * 2.4 + 9, v * 2.4 + 9), d = 0.86 - r - (n - 0.5) * 0.95, k = (j * L + i) * 4;   // d > 0: dentro
    const a = clamp(d / 0.05, 0, 1) * clamp((1 - r) / 0.08, 0, 1), esc = clamp(1 - Math.abs(d - 0.07) / 0.07, 0, 1) * (0.55 + V(u * 16, v * 16) * 0.6), q = F(u * 5 + 40, v * 5), aceite = clamp(Math.sin(n * 34) * 0.5 + 0.1, 0, 1) * 0.35;
    let R = lerp(38, 92, q), G_ = lerp(27, 66, q), B = lerp(16, 34, q); R += aceite * 60; G_ += aceite * 40; B += aceite * 95; if (V(u * 26, v * 26) > 0.86) { R += 70; G_ += 66; B += 44; }
    D[k] = lerp(R, 205, esc); D[k + 1] = lerp(G_, 192, esc); D[k + 2] = lerp(B, 142, esc); D[k + 3] = a * lerp(238, 225, esc);
  }
  x.putImageData(im, 0, 0); return toTex(c, false);
}
function lixoXeo() {   // cada peza, nunha soa malla con cores por vértice
  const cor = (g, h) => { const c = new THREE.Color(h), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  const cil = (r, R, h, y, col) => { const g = new THREE.CylinderGeometry(r, R, h, 14); g.translate(0, y, 0); return cor(g, col); }, cx = (a, b, d, X, y, z, col) => { const g = new THREE.BoxGeometry(a, b, d); g.translate(X, y, z); return cor(g, col); };
  const lata = h => mergeGeos([cil(0.2, 0.2, 0.52, 0, h), cil(0.203, 0.203, 0.12, 0.02, 0xf4efe0), cil(0.17, 0.2, 0.05, 0.285, 0xc9ced2), cil(0.2, 0.17, 0.05, -0.285, 0xc9ced2)]).rotateZ(1.45);
  const bolsa = () => { const g = new THREE.SphereGeometry(0.42, 12, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getZ(i), k = 1 + Math.sin(a * 13 + b * 7) * 0.12 + Math.sin(b * 17) * 0.09; p.setXYZ(i, a * k, p.getY(i) * 0.42 * k, b * k * 0.8); } g.computeVertexNormals(); const o = new THREE.TorusGeometry(0.13, 0.03, 5, 10); o.translate(0.46, 0.1, 0); return mergeGeos([cor(g, 0xe9edf0), cor(o, 0xe9edf0)]); };
  const zapato = () => { const c = new THREE.CylinderGeometry(0.2, 0.2, 0.2, 14); c.scale(1.3, 1, 0.95); c.translate(0.36, 0.06, 0); return mergeGeos([cx(1.02, 0.1, 0.38, 0, -0.08, 0, 0xf6f3ea), cor(c, 0xc63b2c), cx(0.6, 0.26, 0.34, -0.14, 0.09, 0, 0xc63b2c), cx(0.36, 0.2, 0.33, -0.27, 0.28, 0, 0xc63b2c), cx(0.24, 0.02, 0.2, -0.27, 0.385, 0, 0x2a1a18), cx(0.05, 0.03, 0.3, 0.08, 0.235, 0, 0xffffff), cx(0.05, 0.03, 0.3, 0.2, 0.2, 0, 0xffffff)]); };
  const botella = () => mergeGeos([cil(0.17, 0.17, 0.62, 0, 0x7cc4e6), cil(0.06, 0.17, 0.18, 0.4, 0x7cc4e6), cil(0.075, 0.075, 0.1, 0.53, 0x1f5fd0), cil(0.175, 0.175, 0.2, 0, 0xffffff)]).rotateZ(1.5);
  return { vermella: lata(0xd2261f), verde: lata(0x2f9a4a), botella: botella(), bolsa: bolsa(), zapato: zapato() };
}
const LIXO_XOGO = [['vermella', 'botella', 'bolsa'], ['botella', 'verde', 'vermella'], ['bolsa', 'vermella', 'botella'], ['zapato', 'botella'], ['verde', 'bolsa', 'vermella'], ['botella', 'bolsa', 'verde']];
function lixoMancha(pt, i) {
  if (!LIXO.mat) { LIXO.tex = [3, 11, 27].map(lixoDebuxo); LIXO.xeo = lixoXeo(); LIXO.mat = std({ vertexColors: true, roughness: 0.5, metalness: 0.05 }); LIXO.plano = new THREE.PlaneGeometry(5.4, 4.6, 4, 4).rotateX(-Math.PI / 2); }
  const g = new THREE.Group(), auga = XA_AUGA - pt[1], map = LIXO.tex[i % 3], m = new THREE.Mesh(LIXO.plano, std({ map, transparent: true, roughness: 0.95, color: 0x9a9a9a, envMapIntensity: 0.3, depthWrite: false, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.12 }));
  m.position.y = auga + 0.07; m.rotation.y = i * 2.4; m.renderOrder = 3; m.receiveShadow = true; g.add(m); g.userData.y = pt[1]; g.userData.auga = auga; g.userData.pezas = [];
  LIXO_XOGO[i % LIXO_XOGO.length].forEach((k, j, L) => { const a = i * 1.9 + j / L.length * 6.283, q = new THREE.Mesh(LIXO.xeo[k], LIXO.mat); q.position.set(Math.sin(a) * 0.95, auga + 0.12, Math.cos(a) * 0.8); q.rotation.y = a * 1.7; q.scale.setScalar(k === 'zapato' ? 1.05 : 1.25); q.castShadow = true; g.add(q); g.userData.pezas.push(q); });
  g.userData.mancha = m; g.position.set(...pt); G.scene.add(g); return g;
}
function lixoAboia(g) {   // aboia no sitio: as pezas cabecean e a mancha apenas xira
  const t = XA.t, u = g.userData; g.position.y = u.y; u.mancha.rotation.y += 0.0006; u.mancha.scale.setScalar(1 + Math.sin(t * 0.9 + g.position.z) * 0.03);
  u.pezas.forEach((q, j) => { q.position.y = u.auga + 0.12 + Math.sin(t * 1.7 + j * 2 + g.position.x) * 0.05; q.rotation.x = Math.sin(t * 1.3 + j * 1.7) * 0.14; });
}
function lixoLimpa(g, p) {   // xa non conta como pendente (sae de X.items); o que queda é só o efecto
  const f = new THREE.Group(); f.position.copy(g.position); while (g.children.length) f.add(g.children[0]); f.userData = Object.assign({}, g.userData, { t: 0, p }); G.scene.add(f); LIXO.fan.push(f);
  for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, r = 1 + Math.random() * 1.8; world.smoke.emit(g.position.x + Math.sin(a) * r, XA_AUGA + 0.2, g.position.z + Math.cos(a) * r, Math.sin(a) * 1.6, 1.6 + Math.random() * 2, Math.cos(a) * 1.6, 0.3, 1, 0xbdf4ff, 0.8); }
}
function updateLixo(dt) {
  for (let i = LIXO.fan.length - 1; i >= 0; i--) {
    const f = LIXO.fan[i], u = f.userData, k = Math.min(1, (u.t += dt) / 1.3), v = Math.min(1, u.t / 0.7);
    u.mancha.material.opacity = 1 - _suave(k); u.mancha.scale.setScalar(1 + k * 0.35);
    u.pezas.forEach((q, j) => { if (!q.userData.o) q.userData.o = [q.position.clone(), q.scale.x]; const [o, s] = q.userData.o, w = _suave(v); q.position.set(lerp(o.x, u.p.x - f.position.x, w), o.y + Math.sin(v * Math.PI) * 1.5 + w * 0.9, lerp(o.z, u.p.z - f.position.z, w)); q.rotation.y += dt * 7; q.scale.setScalar(Math.max(0.001, s * (1 - w))); });
    if (k >= 1) { G.scene.remove(f); u.mancha.material.dispose(); LIXO.fan.splice(i, 1); }
  }
}
