'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · o lixo do capítulo 2
   Seis montóns repartidos por uns 260 m do Cabe: dous aboian nunha mancha de sucidade e catro están
   no fondo, con latas, plásticos e a zapatilla da que fala Dona Teresiña. Os do fondo só se apañan
   mergullándose; por riba soben burbullas e a auga vai turbia, sen marcar o punto exacto.
   Ao recollelos, a mancha desfaise, o lixo marcha e a auga queda limpa.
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
function lixoNube() {   // auga turbia: nube branda, sen bordo, para que non se tome por unha mancha das que aboian
  const c = cnv(128, 128), x = c.getContext('2d'); for (const [a, b, r, o] of [[64, 64, 60, 0.55], [46, 52, 34, 0.45], [82, 74, 36, 0.45], [60, 86, 28, 0.35]]) { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(122,98,62,${o})`); g.addColorStop(0.5, `rgba(118,96,62,${o * 0.55})`); g.addColorStop(1, 'rgba(118,96,62,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  return toTex(c, false);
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
const LIXO_XOGO = [['vermella', 'botella', 'bolsa'], ['botella', 'verde', 'vermella'], ['bolsa', 'verde', 'botella'], ['zapato', 'botella', 'vermella'], ['verde', 'bolsa', 'vermella'], ['botella', 'bolsa', 'verde']];
/* onde vai cada montón: z do río, metros a un lado do eixe e se está no fondo. A Ponte Vella queda en z 170 e a pasarela en z -11 */
const LIXO_SITIOS = [[-95, 3, 1], [-45, -4, 0], [6, -4, 1], [47, 4, 1], [95, -3, 0], [145, 4, 1]];
function lixoSitios() {
  return LIXO_SITIOS.map(([z, lado, fondo]) => { const x0 = rX2(z), r = riverNear(x0, z), x = r.px - r.tz * lado, w = r.pz + r.tx * lado; return [x, fondo ? rioFondo(x, w) : -0.6, w, fondo]; });
}
function lixoMancha(pt, i) {
  if (!LIXO.mat) { LIXO.tex = [3, 11, 27].map(lixoDebuxo); LIXO.nube = lixoNube(); LIXO.xeo = lixoXeo(); LIXO.mat = std({ vertexColors: true, roughness: 0.5, metalness: 0.05 }); LIXO.matF = std({ vertexColors: true, roughness: 0.6, emissive: 0x30302c }); LIXO.plano = new THREE.PlaneGeometry(5.4, 4.6, 4, 4).rotateX(-Math.PI / 2); }
  const [X, Y, Z, fondo] = pt, g = new THREE.Group(), u = g.userData, auga = XA_AUGA - Y, map = LIXO.tex[i % 3]; u.y = Y; u.fondo = !!fondo; u.auga = auga; u.pezas = [];
  const plano = (y, cor, xeo = LIXO.plano) => { const m = new THREE.Mesh(xeo, std({ map, transparent: true, roughness: 0.95, color: cor, envMapIntensity: 0.3, depthWrite: false, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.12 })); m.position.y = y; m.renderOrder = 3; m.receiveShadow = true; g.add(m); return m; };
  if (fondo) {
    // lama pousada no chan do río, coa forma do leito, e unha turbidez feble na superficie, algo desprazada
    const q = new THREE.PlaneGeometry(5, 4.4, 10, 10).rotateX(-Math.PI / 2), a = q.attributes.position; for (let k = 0; k < a.count; k++) a.setY(k, rioFondo(X + a.getX(k), Z + a.getZ(k)) - Y + 0.1); q.computeVertexNormals(); u.mancha = plano(0, 0x9a9a9a, q); u.mancha.renderOrder = 1;
    const t = u.turbia = new THREE.Mesh(LIXO.plano, std({ map: LIXO.nube, transparent: true, roughness: 1, envMapIntensity: 0.2, depthWrite: false, side: THREE.DoubleSide, opacity: 0.75 })); t.position.y = auga + 0.05; t.renderOrder = 3; t.scale.setScalar(1.25); g.add(t); t.position.x = Math.sin(i * 2.7) * 2; t.position.z = Math.cos(i * 2.7) * 2.4; t.rotation.y = i * 1.7;
  } else { u.mancha = plano(auga + 0.07, 0x9a9a9a); u.mancha.rotation.y = i * 2.4; }
  LIXO_XOGO[i % LIXO_XOGO.length].forEach((k, j, L) => {
    const a = i * 1.9 + j / L.length * 6.283, q = new THREE.Mesh(LIXO.xeo[k], fondo ? LIXO.matF : LIXO.mat), x = Math.sin(a) * (fondo ? 1.25 : 0.95), z = Math.cos(a) * (fondo ? 1.15 : 0.8); q.position.set(x, fondo ? rioFondo(X + x, Z + z) - Y + 0.24 : auga + 0.12, z);
    q.rotation.set(fondo ? 0.25 : 0, a * 1.7, fondo ? 0.2 : 0); q.scale.setScalar((k === 'zapato' ? 1.05 : 1.25) * (fondo ? 1.15 : 1)); q.castShadow = true; g.add(q); u.pezas.push(q);
  });
  g.position.set(X, Y, Z); G.scene.add(g); return g;
}
function lixoAboia(g) {   // aboia no sitio: as pezas cabecean e a mancha apenas xira. No fondo, soben burbullas
  const t = XA.t, u = g.userData, X = g.position.x, Z = g.position.z;
  if (u.fondo) {
    u.turbia.scale.setScalar(1.25 + Math.sin(t * 0.7 + Z) * 0.05); return;
  }
  g.position.y = u.y; u.mancha.rotation.y += 0.0006; u.mancha.scale.setScalar(1 + Math.sin(t * 0.9 + Z) * 0.03);
  u.pezas.forEach((q, j) => { q.position.y = u.auga + 0.12 + Math.sin(t * 1.7 + j * 2 + X) * 0.05; q.rotation.x = Math.sin(t * 1.3 + j * 1.7) * 0.14; });
}
/* burbullas do montón afundido máis próximo: soben dende o fondo e quedan un intre na superficie. Unha soa malla */
function lixoBurbullas(m) {
  let B = LIXO.burb; if (!B) {
    if (!m) return; const c = cnv(64, 64), x = c.getContext('2d'), h = x.createRadialGradient(32, 32, 10, 32, 32, 30); h.addColorStop(0, 'rgba(225,250,255,.28)'); h.addColorStop(0.75, 'rgba(225,250,255,.4)'); h.addColorStop(0.9, 'rgba(255,255,255,1)'); h.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = h; x.fillRect(0, 0, 64, 64); x.fillStyle = '#fff'; x.beginPath(); x.arc(23, 22, 5, 0, 7); x.fill();
    B = LIXO.burb = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: toTex(c, false), transparent: true, depthWrite: false }), 34); B.frustumCulled = false; B.renderOrder = 4; B.userData.o = new THREE.Object3D(); B.userData.vivo = true; G.scene.add(B);
  }
  B.visible = !!m && !CINE.on; if (!B.visible) return; const o = B.userData.o, t = XA.t, X = m.position.x, Z = m.position.z, y0 = m.userData.y + 0.3, y1 = XA_AUGA + 0.1; o.quaternion.copy(camera.quaternion);
  for (let i = 0; i < 34; i++) {
    const h = i * 0.618 % 1, T = 3.4 + h * 1.6, k = (t / T + i * 0.377) % 1, a = i * 2.4, r = 0.3 + (i * 0.27 % 1) * 1.9, s = Math.min(1, k / 0.8), f = k > 0.8 ? 1 - (k - 0.8) / 0.2 : Math.min(1, k * 8);
    o.position.set(X + Math.sin(a) * r + Math.sin(t * 2.2 + i) * 0.12, lerp(y0, y1, s), Z + Math.cos(a) * r + Math.cos(t * 1.9 + i) * 0.12); o.scale.setScalar(Math.max(0.001, (0.14 + h * 0.2) * (0.6 + s * 0.7) * f)); o.updateMatrix(); B.setMatrixAt(i, o.matrix);
  }
  B.instanceMatrix.needsUpdate = true;
}
/* pistas do paso: nada de marca enriba do montón. Lonxe do río lévao ata el; preto dun montón dío; se pasa moito tempo, di cara a onde */
function lixoGuia(X, rest, p, dt, hud, n) {
  const d = m => Math.hypot(m.position.x - p.x, m.position.z - p.z), m = rest.reduce((a, b) => d(b) < d(a) ? b : a), l = d(m), u = m.userData, conta = ` · ${n - rest.length}/${n}`;
  X.busca = (X.busca || 0) + dt; G.curTarget = l > 130 || (riverDist(p.x, p.z) > RIVER_HW + 45 && l > 60) ? { x: m.position.x, y: XA_AUGA, z: m.position.z } : null;
  const fo = rest.filter(q => q.userData.fondo && d(q) < 75).sort((a, b) => d(a) - d(b))[0]; lixoBurbullas(fo);
  X.pista = l < 26 ? trad(u.fondo ? 'Hai algo no fondo, preto' : 'Hai algo aboiando, preto') : X.busca > 35 ? trad(m.position.z > p.z ? 'Proba cara á Ponte Vella' : 'Proba en sentido contrario á Ponte Vella') : trad('Busca burbullas e auga turbia'); hud(conta);
  // a primeira vez que pasa por riba dun montón afundido, os botóns para mergullarse e para subir
  if (XA.st === 'dive') X.mergullou = true; else if (!X.mergullou && XA.agua && u.fondo && l < 16 && !XA.axuda && G.t > (X.axudaT || 0)) { X.axudaT = G.t + 90; XA.axuda = { i: 1, t: 0, ata: 3 }; }
}
function lixoLimpa(g, p, rest) {   // xa non conta como pendente (sae de X.items); o que queda é só o efecto
  const f = new THREE.Group(), u = g.userData, X = XA.mission, q = rest.filter(m => m !== g && m.parent), b = q.filter(m => m.userData.fondo).length; f.position.copy(g.position); while (g.children.length) f.add(g.children[0]); f.userData = Object.assign({}, u, { t: 0, p }); G.scene.add(f); LIXO.fan.push(f); X.busca = 0;
  if (q.length) toast(b && b < q.length ? trad('Quedan {0}: {1} no fondo', q.length, b) : trad(b ? 'Quedan {0}, no fondo' : 'Quedan {0}, aboiando', q.length), 3);
  for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, r = 1 + Math.random() * 1.8, s = u.fondo ? 0.5 : 1; world.smoke.emit(g.position.x + Math.sin(a) * r, u.fondo ? u.y + 0.4 : XA_AUGA + 0.2, g.position.z + Math.cos(a) * r, Math.sin(a) * 1.6 * s, 1.6 + Math.random() * 2 * s, Math.cos(a) * 1.6 * s, u.fondo ? 0.13 : 0.3, 1, 0xbdf4ff, 0.8); }
}
function updateLixo(dt) {
  if (LIXO.burb && LIXO.burb.visible) { const X = XA.mission, S = X && X.def.steps[X.s]; if ((!S || !S.manchas) && !(ENC.E && encPaso().fondo) || CINE.on) LIXO.burb.visible = false; }
  for (let i = LIXO.fan.length - 1; i >= 0; i--) {
    const f = LIXO.fan[i], u = f.userData, k = Math.min(1, (u.t += dt) / 1.3), v = Math.min(1, u.t / 0.7);
    u.mancha.material.opacity = 1 - _suave(k); if (u.turbia) u.turbia.material.opacity = 0.75 * (1 - _suave(k)); else u.mancha.scale.setScalar(1 + k * 0.35);
    u.pezas.forEach((q, j) => { if (!q.userData.o) q.userData.o = [q.position.clone(), q.scale.x]; const [o, s] = q.userData.o, w = _suave(v); q.position.set(lerp(o.x, u.p.x - f.position.x, w), lerp(o.y, u.p.y + 0.7 - f.position.y, w) + Math.sin(v * Math.PI) * 0.9, lerp(o.z, u.p.z - f.position.z, w)); q.rotation.y += dt * 7; q.scale.setScalar(Math.max(0.001, s * (1 - w))); });
    if (k >= 1) { G.scene.remove(f); u.mancha.material.dispose(); if (u.turbia) { u.turbia.material.dispose(); u.mancha.geometry.dispose(); } LIXO.fan.splice(i, 1); }
  }
}
