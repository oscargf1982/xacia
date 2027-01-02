'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · árbores, matas e flores
   Cada especie ten tronco con casca, pólas e ramallos de follas.
   Preto da cámara debúxase completa (unha soa chamada por especie);
   lonxe, unha versión lixeira por zonas. Os dous niveis repártense
   polo mesmo círculo (uArb: centro, raio e banda): na banda do bordo vaise
   entrando un e saíndo o outro grao a grao, para que non se vexa o cambio.
   Nada disto gasta R(): o resto da vila queda igual.
   ========================================================== */
const ARB = { L: {}, hi: {}, U: { uCeoV: { value: new THREE.Vector3(2.5, 2.5, 2.8) }, uArb: { value: new THREE.Vector4(0, 0, 0, 0) } }, x: 1e9, z: 1e9, r: -1, n: 0, mata: 190 };
/* tipo, posición do pé, tamaño, xiro, cor das follas (lineal) e alto relativo */
function arbore(tipo, x, y, z, s, ry, cor, sy) { (ARB.L[tipo] = ARB.L[tipo] || []).push([x, y, z, s, ry || 0, cor.r, cor.g, cor.b, sy || s]); }

/* ---------- atlas: follas, cascas e flores (4 × 4 casas) ---------- */
const FO = { ancha: 0, platano: 1, chorona: 2, magnolio: 3, miuda: 4, cedro: 5, pino: 6, mata: 7, florida: 8, casca: 9, cascaPl: 10, cascaBi: 11, fento: 12, xunco: 13, prado: 14, prado2: 15 };
function arbAtlas() {
  const S = 1024, K = S / 4, c = cnv(S, S), x = c.getContext('2d', { willReadFrequently: true }), h = mulberry32(4711), rr = (a, b) => a + (b - a) * h();
  const gris = (v, t = 0) => `rgb(${clamp(v + t, 0, 255) | 0},${clamp(v + 4, 0, 255) | 0},${clamp(v - 26 - t, 0, 255) | 0})`;
  // unha folla: do pé á punta, con metade clara e metade escura e o nervio no medio
  const folla = (px, py, a, l, w, v, forma = 0) => {
    x.save(); x.translate(px, py); x.rotate(a); const t = rr(-10, 14), beira = s => { if (forma === 1) { x.lineTo(l * 0.18, s * w * 0.45); x.lineTo(l * 0.12, s * w); x.lineTo(l * 0.42, s * w * 0.62); x.lineTo(l * 0.62, s * w * 0.85); x.lineTo(l * 0.7, s * w * 0.35); x.lineTo(l, 0); } else if (forma === 2) { for (let i = 1; i <= 4; i++) { x.quadraticCurveTo(l * (i - 0.6) / 4, s * w * (i < 4 ? 1.1 : 0.7), l * i / 4, s * w * (i < 4 ? 0.62 : 0)); } } else x.bezierCurveTo(l * 0.25, s * w * 1.25, l * 0.72, s * w * 0.95, l, 0); };
    for (const s of [-1, 1]) { x.fillStyle = gris(v * (s < 0 ? 1 : 0.8), t); x.beginPath(); x.moveTo(0, 0); beira(s); x.closePath(); x.fill(); }
    x.strokeStyle = gris(v * 1.18, t); x.lineWidth = Math.max(1, w * 0.12); x.beginPath(); x.moveTo(0, 0); x.lineTo(l * 0.9, 0); x.stroke(); x.restore();
  };
  const flor = (px, py, r, petalos, cor, medio) => { x.fillStyle = cor; for (let i = 0; i < petalos; i++) { const a = i / petalos * 6.283 + px; x.beginPath(); x.ellipse(px + Math.cos(a) * r * 0.58, py + Math.sin(a) * r * 0.58, r * 0.5, r * (petalos > 6 ? 0.2 : 0.36), a, 0, 7); x.fill(); } x.fillStyle = medio; x.beginPath(); x.arc(px, py, r * 0.27, 0, 7); x.fill(); };
  const casa = (k, fn) => { x.save(); x.translate((k % 4) * K, Math.floor(k / 4) * K); x.beginPath(); x.rect(0, 0, K, K); x.clip(); fn(); x.restore(); };
  // ramallo redondo: follas de atrás (escuras) a adiante (claras), apuntando cara a fóra
  const ramo = (n, l, w, forma, R0 = 0.4) => { x.strokeStyle = gris(70); x.lineWidth = 3; for (let i = 0; i < 7; i++) { const a = i * 0.9; x.beginPath(); x.moveTo(K / 2, K / 2); x.lineTo(K / 2 + Math.cos(a) * K * 0.32, K / 2 + Math.sin(a) * K * 0.32); x.stroke(); } for (let i = 0; i < n; i++) { const f = i / n, a = rr(0, 6.283), r = Math.sqrt(h()) * K * R0 * (1 - f * 0.25), L = l * rr(0.8, 1.2), px = K / 2 + Math.cos(a) * r, py = K / 2 + Math.sin(a) * r, m = Math.max(0, Math.hypot(px - K / 2, py - K / 2) + L - K * 0.485); folla(px - Math.cos(a) * m, py - Math.sin(a) * m, a + rr(-0.7, 0.7), L, w * rr(0.85, 1.15), 105 + f * 125 + rr(-14, 14), forma); } };
  casa(FO.ancha, () => ramo(190, 31, 9, 2)); casa(FO.platano, () => ramo(150, 35, 17, 1)); casa(FO.magnolio, () => ramo(140, 38, 9, 0)); casa(FO.miuda, () => ramo(150, 21, 8, 0, 0.44)); casa(FO.mata, () => ramo(300, 22, 7, 0, 0.45));
  casa(FO.chorona, () => { for (let i = 0; i < 15; i++) { const px = 14 + i * (K - 28) / 14, L = K * rr(0.6, 0.96), d = rr(-9, 9); x.strokeStyle = gris(120); x.lineWidth = 1.6; x.beginPath(); x.moveTo(px, 0); x.quadraticCurveTo(px + d, L / 2, px + d * 0.5, L); x.stroke(); for (let y = 2; y < L - 16; y += 6.5) { const f = y / L; folla(px + d * f * (2 - 1.5 * f), y, 1.57 + (((y / 6.5) | 0) % 2 ? 0.45 : -0.45), 23, 3.6, rr(130, 225)); } } });
  casa(FO.cedro, () => { x.lineCap = 'round'; const pola = (px, py, a, L, w) => { x.strokeStyle = gris(75); x.lineWidth = w; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke(); for (let t = 0.06; t < 1; t += 3.4 / L) for (const s of [-1, 1]) { const u = px + Math.cos(a) * L * t, v = py + Math.sin(a) * L * t, b = a + s * rr(0.7, 1.05), l = 12 * (1.1 - t * 0.5); x.strokeStyle = gris(rr(110, 225)); x.lineWidth = 2; x.beginPath(); x.moveTo(u, v); x.lineTo(u + Math.cos(b) * l, v + Math.sin(b) * l); x.stroke(); } }; for (let i = 0; i < 13; i++) for (const s of [-1, 1]) { const t = i / 13, y = K - 8 - t * (K - 34); pola(K / 2, y, -1.57 + s * 1.02, Math.min(K * 0.46, (1 - t) * K * 0.5 + 20), 3); } pola(K / 2, K, -1.57, K - 16, 5); });
  casa(FO.pino, () => { x.lineCap = 'round'; for (let i = 0; i < 620; i++) { const a = rr(0, 6.283), r0 = rr(0, 0.2) * K, l = rr(34, 62), px = K / 2 + Math.cos(a + 0.5) * r0, py = K / 2 + Math.sin(a + 0.5) * r0; x.strokeStyle = gris(90 + i / 620 * 135 + rr(-15, 15)); x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * l * 0.6, py + Math.sin(a) * l * 0.6, px + Math.cos(a + 0.2) * l, py + Math.sin(a + 0.2) * l); x.stroke(); } });
  const verde = () => `rgb(${rr(50, 95) | 0},${rr(100, 150) | 0},${rr(25, 45) | 0})`;
  casa(FO.florida, () => { for (let i = 0; i < 110; i++) { const a = rr(0, 6.283), r = Math.sqrt(h()) * K * 0.36; x.save(); x.translate(K / 2 + Math.cos(a) * r, K / 2 + Math.sin(a) * r); x.rotate(a + rr(-0.8, 0.8)); x.fillStyle = verde(); x.beginPath(); x.ellipse(12, 0, 15, 6, 0, 0, 7); x.fill(); x.restore(); } for (let i = 0; i < 74; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / 74) * K * 0.42, v = rr(205, 255) | 0; flor(K / 2 + Math.cos(a) * r, K / 2 + Math.sin(a) * r, rr(11, 16), 5, `rgb(${v},${v},${v})`, 'rgb(225,170,40)'); } });
  // cascas: repítense polos catro lados
  const volta = fn => { for (const a of [0, K, -K]) for (const b of [0, K, -K]) { x.save(); x.translate(a, b); fn(); x.restore(); } }, cheo = v => { x.fillStyle = v; x.fillRect(0, 0, K, K); };
  casa(FO.casca, () => { cheo(gris(120)); for (let i = 0; i < 190; i++) { const px = h() * K, py = h() * K, l = rr(30, 90), w = rr(3, 8), v = i % 3 ? rr(45, 85) : rr(140, 190), d = rr(-7, 7); volta(() => { x.strokeStyle = gris(v); x.lineWidth = w * (i % 3 ? 0.6 : 0.8); x.beginPath(); x.moveTo(px, py); x.bezierCurveTo(px + d, py + l * 0.3, px - d, py + l * 0.7, px + d * 0.3, py + l); x.stroke(); }); } });
  casa(FO.cascaPl, () => { cheo('#b9b39a'); for (let i = 0; i < 95; i++) { const px = h() * K, py = h() * K, r = rr(9, 26), g = h(), cor = ['#d9d3bb', '#8f8f70', '#a39c80', '#767b5c', '#c9bf9d'][i % 5]; volta(() => { x.fillStyle = cor; x.beginPath(); x.ellipse(px, py, r * 0.65, r, g, 0, 7); x.fill(); }); } });
  casa(FO.cascaBi, () => { cheo('#e6e3da'); for (let i = 0; i < 70; i++) { const px = h() * K, py = h() * K, l = rr(12, 70), w = rr(1.5, 5), v = rr(40, 130); volta(() => { x.fillStyle = gris(v); x.beginPath(); x.ellipse(px, py, l / 2, w / 2, 0, 0, 7); x.fill(); }); } });
  casa(FO.fento, () => { x.strokeStyle = gris(120); x.lineWidth = 3; x.beginPath(); x.moveTo(K / 2, K); x.lineTo(K / 2, 12); x.stroke(); for (let i = 0; i < 17; i++) { const t = i / 17, y = K - 12 - t * (K - 30), L = K * 0.46 * Math.sin(Math.min(1, (1 - t) * 1.15 + 0.08) * 1.6) * (t < 0.12 ? 0.6 + t * 3 : 1); for (const s of [-1, 1]) for (let q = 0; q < L; q += 6) { const v = rr(130, 220); folla(K / 2 + s * q, y - q * 0.28, s > 0 ? -1.2 : -1.94, 9 * (1.1 - q / L * 0.7), 2.6, v); folla(K / 2 + s * q, y - q * 0.28, s > 0 ? 0.75 : 2.39, 9 * (1.1 - q / L * 0.7), 2.6, v * 0.85); } } });
  casa(FO.xunco, () => { for (let i = 0; i < 34; i++) { const px = rr(60, K - 60), t = px + (px - K / 2) * rr(0.2, 0.75), y = rr(8, 110), w = rr(3, 6), v = 100 + i / 34 * 120; x.fillStyle = gris(v, 8); x.beginPath(); x.moveTo(px - w, K); x.quadraticCurveTo(px - w * 0.6, K * 0.55, clamp(t, 6, K - 6), y); x.quadraticCurveTo(px + w * 1.1, K * 0.55, px + w, K); x.fill(); } });
  const prado = (n, fn) => { for (let i = 0; i < 40; i++) { const px = rr(20, K - 20); x.strokeStyle = verde(); x.lineWidth = rr(2, 4); x.beginPath(); x.moveTo(px, K); x.quadraticCurveTo(px, K * 0.75, px + rr(-22, 22), rr(K * 0.4, K * 0.8)); x.stroke(); } for (let i = 0; i < n; i++) { const px = 22 + (i + rr(0.1, 0.9)) * (K - 44) / n, y = rr(22, K * 0.55), b = K / 2 + (px - K / 2) * 0.75; x.strokeStyle = '#4d7a2a'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(b, K); x.quadraticCurveTo(b, y + 50, px, y); x.stroke(); fn(px, y); } };
  casa(FO.prado, () => prado(15, (px, y) => flor(px, y, rr(13, 18), 9, `rgb(${[255, 235, 245][(px | 0) % 3]},${[255, 235, 245][(px | 0) % 3]},${[255, 235, 245][(px | 0) % 3]})`, 'rgb(235,175,25)')));
  casa(FO.prado2, () => prado(17, (px, y) => { for (let k = 0; k < 17; k++) { const v = rr(180, 255) | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.arc(px + rr(-1, 1) * (3 + k * 0.32), y + k * 4.4, 4.6, 0, 7); x.fill(); } }));
  // a cor segue por baixo do bordo transparente (senón, ao afastarse, as follas collen un fío negro)
  const px = x.getImageData(0, 0, S, S), d = px.data;
  for (let q = 0; q < 16; q++) { const x0 = (q % 4) * K, y0 = Math.floor(q / 4) * K; let r = 0, g = 0, b = 0, n = 1; for (let j = 0; j < K; j += 3) for (let i = 0; i < K; i += 3) { const o = ((y0 + j) * S + x0 + i) * 4; if (d[o + 3] > 200) { r += d[o]; g += d[o + 1]; b += d[o + 2]; n++; } } r /= n; g /= n; b /= n; if (q === FO.florida || q >= FO.prado) { r = 75; g = 120; b = 40; } for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) { const o = ((y0 + j) * S + x0 + i) * 4; if (d[o + 3] < 128) { d[o] = r; d[o + 1] = g; d[o + 2] = b; } } }
  const t = new THREE.DataTexture(new Uint8Array(d.buffer), S, S, THREE.RGBAFormat); t.encoding = THREE.sRGBEncoding; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = Math.min(4, MAXANISO); t.needsUpdate = true; return t;
}

/* ---------- constrúe a malla dunha especie. aT: 0 folla, 1 casca, 2 flor (só se tingue o branco), 3 miolo opaco ---------- */
class Verde {
  constructor(semente) { this.P = []; this.N = []; this.U = []; this.C = []; this.T = []; this.I = []; this.h = mulberry32(semente); this.c = new THREE.Vector3(0, 6, 0); }
  rr(a, b) { return a + (b - a) * this.h(); }
  v(p, n, k, u, w, c, t) { const e = 0.012; this.P.push(p.x, p.y, p.z); this.N.push(n.x, n.y, n.z); this.U.push((k % 4 + e + u * (1 - 2 * e)) / 4, (Math.floor(k / 4) + e + (1 - w) * (1 - 2 * e)) / 4); this.C.push(c[0], c[1], c[2]); this.T.push(t); return this.T.length - 1; }
  /* tronco ou póla que pasa por unha lista de puntos [x, y, z, raio] */
  cana(Q, lados, k, cor) {
    const V = Q.map(q => new THREE.Vector3(q[0], q[1], q[2])), n = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), p = new THREE.Vector3(); let ant = null, w = 0;
    for (let i = 0; i < Q.length; i++) {
      const d = V[Math.min(i + 1, Q.length - 1)].clone().sub(V[Math.max(0, i - 1)]).normalize(); a.set(Math.abs(d.y) > 0.9 ? 1 : 0, Math.abs(d.y) > 0.9 ? 0 : 1, 0).cross(d).normalize(); b.crossVectors(d, a);
      const anel = f => { const o = []; for (let j = 0; j <= lados; j++) { const g = j / lados * 6.2832; n.copy(a).multiplyScalar(Math.cos(g)).addScaledVector(b, Math.sin(g)); p.copy(V[i]).addScaledVector(n, Q[i][3]); o.push(this.v(p, n, k, j / lados, f, cor, 1)); } return o; };
      const fin = anel(w); if (ant) for (let j = 0; j < lados; j++) this.I.push(ant[j], fin[j], ant[j + 1], ant[j + 1], fin[j], fin[j + 1]);
      w = w ? 0 : 1; ant = fin;
    }
  }
  /* ramallo: un cadro con follas; a luz recíbea coma se fose parte da copa redonda */
  cadro(p, dir, w, h, k, luz, t = 0, xiro = null, pendura = 0) {
    const d = dir.clone().normalize(), a = new THREE.Vector3(0, 1, 0).cross(d), g = xiro === null ? this.rr(0, 6.28) : xiro; if (a.lengthSq() < 0.01) a.set(1, 0, 0); a.normalize(); const b = new THREE.Vector3().crossVectors(d, a), e = a.clone().multiplyScalar(Math.cos(g)).addScaledVector(b, Math.sin(g)), f = b.clone().multiplyScalar(Math.cos(g)).addScaledVector(a, -Math.sin(g)), o = [], n = new THREE.Vector3(), q = new THREE.Vector3(), ton = [luz * this.rr(0.92, 1.1), luz, luz * this.rr(0.85, 1.05)];
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { q.copy(p).addScaledVector(e, (u - 0.5) * w).addScaledVector(f, (v - 0.5 - pendura) * h); n.copy(q).sub(this.c).normalize().multiplyScalar(0.8).addScaledVector(d, 0.35); n.y += 0.4; n.normalize(); o.push(this.v(q, n, k, u, v, ton, t)); }
    this.I.push(o[0], o[1], o[2], o[0], o[2], o[3]);
  }
  /* masa de follas: miolo escuro e ramallos repartidos por fóra; os que caerían dentro doutra masa (this.M) non se ven e sobran */
  masa(x, y, z, r, n, k, { alto = 0.85, tam = 1.25, miolo = 0.72, t = 0, det = 0 } = {}) {
    const c = new THREE.Vector3(x, y, z), d = new THREE.Vector3(), p = new THREE.Vector3();
    if (miolo) { const g = new THREE.IcosahedronGeometry(r * miolo, det), a = g.attributes.position; for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i); d.copy(p).normalize(); p.y *= alto; p.add(c); const q = p.clone().sub(this.c).normalize(), l = 0.5 + 0.14 * d.y; this.I.push(this.v(p, q, t ? FO.mata : k, [0.2, 0.8, 0.5][i % 3], [0.25, 0.25, 0.8][i % 3], t ? [l * 0.12, l * 0.24, l * 0.06] : [l, l, l], t ? 4 : 3)); } }
    const q = Q === 'high' ? 1 : Q === 'med' ? 0.72 : 0.55; n = Math.ceil(n * q); tam /= Math.sqrt(q);   // nos móbiles, menos ramallos e máis grandes
    const f0 = this.h() * 6.28; for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + 0.5) / n, s = Math.sqrt(1 - v * v), a = f0 + i * 2.39996; d.set(Math.cos(a) * s, v, Math.sin(a) * s); p.copy(d).multiplyScalar(r * this.rr(0.62, 0.86)); p.y *= alto; p.add(c); if (this.M && this.M.some(([u, v, w, R]) => (u !== x || v !== y || w !== z) && (p.x - u) ** 2 + (p.y - v) ** 2 + (p.z - w) ** 2 < R * R * 0.5)) continue; const luz = clamp(0.86 + 0.22 * d.y + 0.06 * (p.y - this.c.y), 0.6, 1.18); d.x += this.rr(-0.55, 0.55); d.y += this.rr(-0.35, 0.55); d.z += this.rr(-0.55, 0.55); this.cadro(p, d, r * tam, r * tam, k, luz, t); }
  }
  xeo() { const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', this.P, 3); f('normal', this.N, 3); f('uv', this.U, 2); f('color', this.C, 3); f('aT', this.T, 1); g.setIndex(this.I); g.computeBoundingSphere(); return g; }
}
/* tronco con raíces, algo torto, e pólas que chegan ata cada masa de follas */
function arbTronco(G, alto, r, k, cor, masas, lados = 8, torto = 0.16) {
  const a = G.rr(-torto, torto), b = G.rr(-torto, torto); G.cana([[0, -0.4, 0, r * 1.75], [0, 0.3, 0, r * 1.18], [a, alto * 0.5, b, r * 0.92], [a * 0.4, alto, b * 0.4, r * 0.74], [0, alto + (masas[0][1] - alto) * 0.75, 0, r * 0.35]], lados, k, cor);
  masas.slice(1).forEach(([x, y, z], i) => { const y0 = alto * (0.78 + 0.05 * (i % 5)), m = 0.5 + G.rr(-0.08, 0.08); G.cana([[a * 0.5, y0, b * 0.5, r * 0.5], [x * m + G.rr(-0.15, 0.15), lerp(y0, y, m * 0.72), z * m + G.rr(-0.15, 0.15), r * 0.34], [x * 0.95, y, z * 0.95, r * 0.12]], 5, k, cor); });
}
const arbRoda = (G, n, r, y, R0, dy = 0.4) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + G.rr(-0.25, 0.25), q = r * G.rr(0.85, 1.12); return [Math.cos(a) * q, y + G.rr(-dy, dy), Math.sin(a) * q, R0 * G.rr(0.9, 1.12)]; });
const ESPECIES = {
  carballo() { const G = new Verde(11), M = [[0, 6.9, 0, 1.75], ...arbRoda(G, 6, 1.75, 5.35, 1.4), [0.5, 8, -0.3, 1.2]]; arbTronco(G, 3.3, 0.27, FO.casca, [0.62, 0.52, 0.42], M); G.M = M; for (const [x, y, z, r] of M) G.masa(x, y, z, r, 12, FO.ancha); return G; },
  castineiro() { const G = new Verde(23), M = [[0, 7.4, 0, 1.6], ...arbRoda(G, 5, 1.35, 5.2, 1.4), ...arbRoda(G, 3, 0.9, 6.6, 1.2)]; arbTronco(G, 3, 0.31, FO.casca, [0.55, 0.48, 0.42], M); G.M = M; for (const [x, y, z, r] of M) G.masa(x, y, z, r, 11, FO.magnolio, { tam: 1.3 }); return G; },
  platano() { const G = new Verde(37), M = [[0, 7.3, 0, 1.75], ...arbRoda(G, 7, 2.1, 5.75, 1.35, 0.5), [-0.5, 8.4, 0.3, 1.2]]; arbTronco(G, 3.7, 0.27, FO.cascaPl, [0.55, 0.53, 0.46], M, 9, 0.1); G.M = M; for (const [x, y, z, r] of M) G.masa(x, y, z, r, 11, FO.platano, { tam: 1.35 }); return G; },
  ameneiro() { const G = new Verde(41), M = [[0, 7.7, 0, 1.25], ...arbRoda(G, 4, 1.15, 4.6, 1.2), ...arbRoda(G, 4, 0.95, 6.2, 1.15)]; arbTronco(G, 3, 0.2, FO.casca, [0.45, 0.42, 0.38], M); G.M = M; for (const [x, y, z, r] of M) G.masa(x, y, z, r, 11, FO.ancha, { alto: 1 }); return G; },
  bidueiro() { const G = new Verde(53), M = [[0, 7.1, 0, 0.95], ...arbRoda(G, 4, 0.85, 4.1, 0.85), ...arbRoda(G, 4, 0.7, 5.5, 0.85)]; arbTronco(G, 3.4, 0.12, FO.cascaBi, [0.85, 0.84, 0.8], M, 7, 0.2); G.M = M; for (const [x, y, z, r] of M) G.masa(x, y, z, r, 11, FO.miuda, { alto: 1.15, tam: 1.5, miolo: 0.45 }); return G; },
  salgueiro() { const G = new Verde(67), M = [[0, 5.7, 0, 1.5], ...arbRoda(G, 5, 1.35, 5.1, 1.05, 0.2)]; G.c.set(0, 4.2, 0); arbTronco(G, 2.6, 0.27, FO.casca, [0.55, 0.5, 0.4], M); G.M = M; for (const [x, y, z, r] of M) G.masa(x, y, z, r, 7, FO.miuda, { miolo: 0.7 }); const p = new THREE.Vector3(), d = new THREE.Vector3(); for (let i = 0; i < 34; i++) { const a = i * 2.4, r = 0.9 + 1.6 * Math.sqrt((i + 0.5) / 34), H = 2.7 + G.rr(0, 0.9); d.set(Math.cos(a), 0.12, Math.sin(a)); p.set(d.x * r, 6.1 - r * r * 0.2, d.z * r); G.cadro(p, d, 1.7, H, FO.chorona, 0.72 + 0.12 * r, 0, 0, 0.42); } return G; },
  magnolio(claro = 1.7, semente = 71) { const G = new Verde(semente), M = [[0, claro + 5.1, 0, 0.95], ...arbRoda(G, 5, 1.05, claro + 1.1, 1.2, 0.15), ...arbRoda(G, 5, 1.1, claro + 2.6, 1.2, 0.2), ...arbRoda(G, 3, 0.6, claro + 4, 1.05, 0.15)]; G.c.set(0, claro + 2.6, 0); arbTronco(G, claro, 0.19, FO.casca, [0.52, 0.47, 0.4], [M[0]]); G.M = M; for (const [x, y, z, r] of M) G.masa(x, y, z, r, 9, FO.magnolio, { tam: 1.35, alto: 0.95 }); return G; },
  magnoliza() { return ESPECIES.magnolio(3.1, 73); },
  florida() { const G = new Verde(83), M = [[0, 6.5, 0, 1.5], ...arbRoda(G, 6, 1.6, 5.1, 1.3)]; arbTronco(G, 2.9, 0.2, FO.casca, [0.42, 0.33, 0.3], M); G.M = M; for (const [x, y, z, r] of M) G.masa(x, y, z, r, 13, FO.florida, { t: 2 }); return G; },
  cedro() { const G = new Verde(97), d = new THREE.Vector3(), p = new THREE.Vector3(); G.c.set(0, 5, 0); G.cana([[0, -0.4, 0, 0.5], [0, 0.3, 0, 0.32], [0, 5, 0, 0.2], [0, 11, 0, 0.03]], 7, FO.casca, [0.5, 0.42, 0.36]); const n = 11; for (let i = 0; i < n; i++) { const f = i / (n - 1), y = 1.5 + f * 8.9, r = 3 * Math.pow(1 - f, 0.8) + 0.35, m = Math.round(9 - f * 4); for (let j = 0; j < m; j++) { const a = j / m * 6.283 + i * 0.7 + G.rr(-0.15, 0.15), L = r * G.rr(0.88, 1.1), cai = 0.32; d.set(Math.cos(a) * cai, 1, Math.sin(a) * cai).normalize(); p.set(Math.cos(a) * L * 0.5, y - L * cai * 0.5, Math.sin(a) * L * 0.5); const e = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)), g = new THREE.Vector3(Math.cos(a), -cai, Math.sin(a)).normalize(), q = new THREE.Vector3(), o = []; for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { q.copy(p).addScaledVector(e, (u - 0.5) * L * 0.95).addScaledVector(g, (v - 0.5) * L * 1.06); const nn = q.clone().sub(G.c); nn.y = nn.y * 0.3 + 1.6; nn.normalize(); const l = 0.62 + v * 0.42; o.push(G.v(q, nn, FO.cedro, u, v, [l, l, l], 0)); } G.I.push(o[0], o[1], o[2], o[0], o[2], o[3]); } }
    G.masaCono = [[2.1, 1.2, 5], [1.35, 4.4, 3.6], [0.7, 7.3, 2.8]]; for (const [r, y, h] of G.masaCono) { const g = new THREE.ConeGeometry(r, h, 7, 1, true).toNonIndexed(), a = g.attributes.position, b = g.attributes.normal; for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i); p.y += y + h / 2; d.fromBufferAttribute(b, i); G.I.push(G.v(p, d, FO.cedro, [0.4, 0.6, 0.5][i % 3], [0.3, 0.3, 0.6][i % 3], [0.36, 0.36, 0.36], 3)); } } return G; },
  pineiro() { const G = new Verde(101), M = [[0, 9.6, 0, 1.15], ...arbRoda(G, 5, 1.5, 7.2, 1.05, 0.4), ...arbRoda(G, 4, 0.95, 8.6, 1, 0.3), ...arbRoda(G, 3, 1.3, 5.9, 0.8, 0.4)]; G.c.set(0, 7.5, 0); arbTronco(G, 6.2, 0.2, FO.casca, [0.62, 0.42, 0.32], M, 7, 0.3); G.M = M; for (const [x, y, z, r] of M) G.masa(x, y, z, r, 10, FO.pino, { alto: 0.6, tam: 1.5, miolo: 0.55 }); return G; },
  mata() { const G = new Verde(113); G.c.set(0, -0.3, 0); G.masa(0, 0, 0, 1, 17, FO.mata, { alto: 1, tam: 1.12, miolo: 0.8, det: 1 }); return G; },
  matafl() { const G = new Verde(127); G.c.set(0, -0.3, 0); G.masa(0, 0, 0, 1, 24, FO.florida, { alto: 1, tam: 0.95, miolo: 0.62, t: 2, det: 1 }); return G; },
  fento() { const G = new Verde(131), e = new THREE.Vector3(), q = new THREE.Vector3(), up = new THREE.Vector3(); for (let i = 0; i < 8; i++) { const a = i * 0.785 + G.rr(-0.2, 0.2), L = G.rr(0.85, 1.1), F = [[0, 0], [0.42, 0.52], [0.98, 0.5]], c = Math.cos(a), s = Math.sin(a); e.set(-s, 0, c); let ant = null; F.forEach(([d, y], j) => { const o = [-1, 1].map(k => { q.set(c * d * L, y * L * (0.9 + 0.2 * (i % 2)), s * d * L).addScaledVector(e, k * 0.24 * L); up.set(c * 0.3, 1, s * 0.3).normalize(); const l = 0.62 + j * 0.2; return G.v(q, up, FO.fento, (k + 1) / 2, j / 2, [l, l, l], 0); }); if (ant) G.I.push(ant[0], ant[1], o[1], ant[0], o[1], o[0]); ant = o; }); } return G; },
  xunco() { return arbCruz(137, FO.xunco, 0, 0.95, 1.15); }, prado() { return arbCruz(139, FO.prado, 2, 0.8, 0.58); }, prado2() { return arbCruz(149, FO.prado2, 2, 0.8, 0.7); },
};
/* tres láminas cruzadas, para xuncos e flores */
function arbCruz(semente, k, t, w, h) { const G = new Verde(semente), q = new THREE.Vector3(), n = new THREE.Vector3(); for (let i = 0; i < 4; i++) { const a = i * 0.785 + 0.2, c = Math.cos(a), s = Math.sin(a), d = G.rr(-0.14, 0.14), o = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => { q.set(c * (u - 0.5) * w - s * d, v * h, s * (u - 0.5) * w + c * d); n.set(c * (u - 0.5) * 0.6, 1, s * (u - 0.5) * 0.6).normalize(); const l = 0.6 + v * 0.45; return G.v(q, n, k, u, v, [l, l, l], t); }); G.I.push(o[0], o[1], o[2], o[0], o[2], o[3]); } return G; }
/* de lonxe abonda con tres formas de árbore e a mata: cantas menos, menos chamadas de debuxo. [forma, ancho, alto] respecto da especie */
const LONXE = { carballo: ['redonda', 1, 1], castineiro: ['redonda', 0.86, 1.02], platano: ['redonda', 1.12, 1.05], ameneiro: ['redonda', 0.72, 1], bidueiro: ['redonda', 0.52, 0.91], salgueiro: ['redonda', 0.98, 0.84], magnolio: ['redonda', 0.72, 0.86], magnoliza: ['redonda', 0.72, 1.02], florida: ['redonda', 0.95, 0.92], cedro: ['agulla', 1, 1], pineiro: ['pino', 1, 1], mata: ['mata', 1, 1], matafl: ['mata', 1, 1] };
const FORMAS = {
  redonda() { const G = new Verde(211); G.cana([[0, -0.3, 0, 0.36], [0, 5, 0, 0.18]], 5, FO.casca, [0.55, 0.49, 0.42]); G.masa(0, 6.4, 0, 2.55, 11, FO.ancha, { alto: 0.92, tam: 1.3, miolo: 0.82 }); return G; },
  agulla() { const G = new Verde(227), p = new THREE.Vector3(), d = new THREE.Vector3(); G.cana([[0, -0.3, 0, 0.35], [0, 2.5, 0, 0.25]], 5, FO.casca, [0.5, 0.42, 0.36]); for (const [r, y, h] of [[3, 0.9, 4.2], [2.3, 3.4, 4], [1.5, 6, 3.4], [0.8, 8.4, 2.8]]) { const g = new THREE.ConeGeometry(r, h, 8, 1, true).toNonIndexed(), a = g.attributes.position, b = g.attributes.normal; for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i); const l = p.y > 0 ? 0.5 : 0.95; p.y += y + h / 2; d.fromBufferAttribute(b, i); d.y += 0.5; d.normalize(); G.I.push(G.v(p, d, FO.cedro, [0.2, 0.8, 0.5][i % 3], p.y > y + h * 0.5 ? 0.25 : 0.98, [l, l, l], 0)); } } return G; },
  pino() { const G = new Verde(229); G.c.set(0, 7.5, 0); G.cana([[0, -0.3, 0, 0.27], [0, 8, 0, 0.1]], 5, FO.casca, [0.62, 0.42, 0.32]); G.masa(0, 7.2, 0, 2.1, 11, FO.pino, { alto: 0.55, tam: 1.2 }); G.masa(0, 9, 0, 1.45, 8, FO.pino, { alto: 0.75, tam: 1.2 }); return G; },
  mata() { const G = new Verde(233); G.c.set(0, -0.3, 0); G.masa(0, 0, 0, 1, 6, FO.mata, { alto: 1, tam: 1.35, miolo: 0.9 }); return G; },
};
const SEN_SOMBRA = new Set(['fento', 'xunco', 'prado', 'prado2']);

/* ---------- material ---------- */
/* `ata`: distancia á que a versión de lonxe acaba de esvaecerse (só as matas) */
function arbMaterial(map, lonxe, ata = 0) {
  const pre = `#include <common>\nattribute float aT; varying float vT, vK; uniform float uT, uVento; uniform vec3 uCeoV; uniform vec4 uArb;`;
  const move = sombra => `#include <begin_vertex>\nvT = aT; vK = 0.;
#ifdef USE_INSTANCING
float aD = distance(instanceMatrix[3].xz, uArb.xy); vK = clamp((aD - uArb.z + uArb.w) / max(uArb.w, .01), 0., 1.) * 2. - 1.;
${lonxe ? `vK = -vK; ${ata ? `vK = max(vK, smoothstep(${(ata * 0.8).toFixed(1)}, ${ata.toFixed(1)}, aD));` : ''}` : ''}
if (vK >= 1.) transformed *= 0.; else
{ vec3 wp = (instanceMatrix * vec4(position, 1.)).xyz; float wa = max(0., position.y - 2.) * .018 * (.4 + uVento * 1.3);
  transformed.x += (sin(uT * 1.25 + wp.x * .13 + wp.z * .09) + .45 * sin(uT * 3.1 + wp.z * .9 + position.y)) * wa; transformed.z += (cos(uT * 1.05 + wp.z * .12) + .45 * sin(uT * 2.7 + wp.x * .9)) * wa * .8;
  ${lonxe || sombra ? '' : 'if (aT < .5 || (aT > 1.5 && aT < 2.5)) transformed += normal * sin(uT * 4.2 + wp.x * 2.1 + wp.y * 1.7 + wp.z * 2.6) * .022 * (.35 + uVento);'} }
#endif`;
  // de lonxe a transparencia media das follas baixa: súbese co nivel da textura para que a copa non rale
  const alfa = `vec4 aTx = texture2D(map, vUv); { vec2 dx = dFdx(vUv) * 1024., dy = dFdy(vUv) * 1024.; float lod = max(0., .5 * log2(max(dot(dx, dx), dot(dy, dy)))); aTx.a = vT > 2.5 || (vT > .5 && vT < 1.5) ? 1. : aTx.a * (1. + lod * .3); }`;
  // o cambio de nivel, por píxeles soltos: na metade de preto da banda vai entrando a versión lixeira e só despois vai saíndo a completa, así a árbore nunca se transparenta
  const funde = `if (vK > 0.) { float q = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); if (q < vK) discard; }`;
  // a luz calcúlase por vértice: coas normais redondeadas da copa queda igual de ben e nos móbiles aforra moito, que as follas píntanse unhas enriba doutras
  const m = parcheMaterial(new THREE.MeshLambertMaterial({ map, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), 'verde' + (lonxe ? 'L' + ata : 'P'), sh => {
    Object.assign(sh.uniforms, ARB.U);
    sh.vertexShader = '#undef DOUBLE_SIDED\n' + sh.vertexShader.replace('#include <common>', pre + ' varying vec3 vTin, vMira;').replace('#include <begin_vertex>', move(false)).replace('#include <color_vertex>', `vColor = color; vTin = vec3(1.);
#ifdef USE_INSTANCING_COLOR
vTin = instanceColor;
if (aT < .5 || (aT > 2.5 && aT < 3.5)) vColor *= instanceColor * 1.2 + .012;
#endif`).replace('#include <lights_lambert_vertex>', `#include <lights_lambert_vertex>
vMira = -mvPosition.xyz; vIndirectFront *= uCeoV;
#if NUM_DIR_LIGHTS > 0
if (aT < .5) vLightFront += vec3(1., 1., .6) * directionalLights[0].color * pow(max(0., dot(normalize(mvPosition.xyz), directionalLights[0].direction)), 3.) * .5;   // a contraluz as follas deixan pasar o sol
#endif`);
    sh.fragmentShader = '#undef DOUBLE_SIDED\n' + sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vT, vK; varying vec3 vTin, vMira;').replace('#include <map_fragment>', `${funde} ${alfa}
${lonxe ? '' : 'if (vT < .5) aTx.a *= smoothstep(.02, .22, abs(dot(normalize(cross(dFdx(vMira), dFdy(vMira))), normalize(vMira))));   // os ramallos vistos de canto non se debuxan'}
if (aTx.a < .5) discard;
aTx = mapTexelToLinear(aTx); if (vT > 1.5 && vT < 2.5) aTx.rgb *= .8 * mix(vTin, vec3(.8), smoothstep(.4, .75, (aTx.g - aTx.b) / (aTx.g + .01))); diffuseColor *= aTx;`);
  });
  const d = parcheMaterial(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 }), 'verdeS' + (lonxe ? 'L' + ata : 'P'), sh => {
    Object.assign(sh.uniforms, ARB.U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', pre).replace('#include <begin_vertex>', move(true));
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vT, vK;').replace('#include <map_fragment>', `${funde} ${alfa} diffuseColor *= aTx;`);
  });
  return { m, d };
}

/* ---------- posta en escena: chámase cando o mundo xa está construído ---------- */
const _arbM = new THREE.Matrix4(), _arbQ = new THREE.Quaternion(), _arbE = new THREE.Vector3(0, 1, 0), _arbP = new THREE.Vector3(), _arbS = new THREE.Vector3();
const arbMatriz = (t, k = 1, h = 1) => _arbM.compose(_arbP.set(t[0], t[1], t[2]), _arbQ.setFromAxisAngle(_arbE, t[4]), _arbS.set(t[3] * k, t[8] * h, t[3] * k));
function initArbores(scene) {
  const map = arbAtlas(), P = arbMaterial(map, false), F = arbMaterial(map, true), FM = arbMaterial(map, true, ARB.mata), tiles = new Map(), T = 440; MAT.verde = P.m; MAT.verdeLonxe = F.m;
  ARB.R = Q === 'high' ? 95 : Q === 'med' ? 68 : 34;
  for (const k in ARB.L) {
    const L = ARB.L[k], g = ESPECIES[k]().xeo(), m = new THREE.InstancedMesh(g, P.m, L.length); m.count = 0; m.frustumCulled = false; m.customDepthMaterial = P.d; m.castShadow = !SEN_SOMBRA.has(k); m.receiveShadow = true; m.userData.vivo = true;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(L.length * 3), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); scene.add(m); ARB.hi[k] = m; ARB.n += L.length;
    const f = LONXE[k]; if (f) for (const t of L) { const u = f[0] === 'mata' ? T / 3 : f[0] === 'agulla' ? T * 9 : T, q = f[0] + '|' + Math.floor(t[0] / u) + '|' + Math.floor(t[2] / u); let l = tiles.get(q); if (!l) tiles.set(q, l = []); l.push([t, f]); }
  }
  const X = {}, c = new THREE.Color();
  for (const [q, l] of tiles) {
    const k = q.split('|')[0], b = X[k] || (X[k] = FORMAS[k]().xeo()), g = new THREE.BufferGeometry(); for (const a in b.attributes) g.setAttribute(a, b.attributes[a]); g.setIndex(b.index);
    const m = new THREE.InstancedMesh(g, k === 'mata' ? FM.m : F.m, l.length); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9, s = 0;
    l.forEach(([t, f], i) => { m.setMatrixAt(i, arbMatriz(t, f[1], f[2])); m.setColorAt(i, c.setRGB(t[5], t[6], t[7])); x0 = Math.min(x0, t[0]); x1 = Math.max(x1, t[0]); y0 = Math.min(y0, t[1]); y1 = Math.max(y1, t[1]); z0 = Math.min(z0, t[2]); z1 = Math.max(z1, t[2]); s = Math.max(s, t[3], t[8]); });
    const e = b.boundingSphere, r = (e.radius + e.center.length()) * s * 1.15; g.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + r);
    m.customDepthMaterial = k === 'mata' ? FM.d : F.d; m.castShadow = m.receiveShadow = true; m.frustumCulled = true; scene.add(m);     // as mallas de copias, three.js debúxaas sempre, tamén as que quedan detrás da cámara, se non se lle di o contrario
    if (k === 'mata') RELEVO.lods.push({ hi: m, lo: null, c: g.boundingSphere.center, r: g.boundingSphere.radius, d: ARB.mata });
  }
}
/* chámao relevoBegin antes de cada debuxo: enche o círculo de preto cando a cámara se move uns metros */
function arbRepartir(cam) {
  { const v = lerp(4.2, 2.3, G.night); ARB.U.uCeoV.value.set(v, v, v * 1.08); }   // claridade do ceo nas follas en sombra
  if (!ARB.R) return; const h = Math.max(0, cam.y - Math.max(0, terrainH(cam.x, cam.z)) - 6), R = Math.sqrt(Math.max(0, ARB.R * ARB.R - h * h));
  ARB.U.uArb.value.set(cam.x, cam.z, R, R * 0.36);   // o círculo segue a cámara en cada imaxe; a lista leva 8 m de máis e só se refai de cando en vez
  if (Math.hypot(cam.x - ARB.x, cam.z - ARB.z) < 4 && Math.abs(R - ARB.r) < 4) return; ARB.x = cam.x; ARB.z = cam.z; ARB.r = R;
  for (const k in ARB.hi) {
    const m = ARB.hi[k], L = ARB.L[k], C = m.instanceColor, r = R > 0 ? R + 8 : 0; let n = 0; const S = [];
    for (const t of L) { const dx = t[0] - cam.x, dz = t[2] - cam.z; if (dx * dx + dz * dz >= r * r) continue; t.d = dx * dx + dz * dz; S.push(t); }
    S.sort((a, b) => a.d - b.d);   // de preto a lonxe: o que queda tapado non se pinta
    for (const t of S) { arbMatriz(t).toArray(m.instanceMatrix.array, n * 16); if (RELEVO.cpu) ergueCopia(m.instanceMatrix.array, n * 16); C.array[n * 3] = t[5]; C.array[n * 3 + 1] = t[6]; C.array[n * 3 + 2] = t[7]; n++; }
    m.count = n; m.visible = n > 0; m.instanceMatrix.updateRange.count = n * 16; C.updateRange.count = n * 3; m.instanceMatrix.needsUpdate = C.needsUpdate = true;
  }
}

/* ---------- as matas da vila (macetas, sebes, xardíns) facíanse con bólas de cor: aquí pasan a ser follas de verdade ---------- */
function mataDeBola(lote, g) {
  if (lote.mat !== MAT.vertexCol || !/^(Icosa|Sphere)/.test(g.type) || !g.attributes.color) return false;
  const a = g.attributes.color.array, r = a[0], v = a[1], b = a[2]; if (!(v > b * 1.15 && v > r * 0.9) && !(v < r * 0.72 && r < 0.52)) return false;   // verdes ou de folla vermella; os nós dos troncos e o brión da pedra non
  if (g.type[0] === 'S' && v < r * 1.1) return false;
  g.computeBoundingBox(); const q = g.boundingBox, w = (q.max.x - q.min.x) / 2, h = (q.max.y - q.min.y) / 2, d = (q.max.z - q.min.z) / 2, s = (w + d) / 2; if (s < 0.27 || h < 0.2 || Math.min(w, d) < s * 0.55) return false;
  const x = (q.min.x + q.max.x) / 2, z = (q.min.z + q.max.z) / 2; arbore('mata', x, (q.min.y + q.max.y) / 2, z, s * 1.08, cenHash(x, z) * 6.28, { r: r * 1.15, g: v * 1.15, b: b * 1.15 }, h * 1.08); return true;
}

/* ---------- que especie toca segundo o sitio ---------- */
const ARB_MESTURA = {
  parque: [['carballo', 0.3], ['platano', 0.2], ['castineiro', 0.14], ['bidueiro', 0.14], ['magnolio', 0.08], ['florida', 0.07], ['cedro', 0.07]],
  rio: [['ameneiro', 0.42], ['salgueiro', 0.26], ['bidueiro', 0.22], ['carballo', 0.1]],
  campo: [['carballo', 0.44], ['castineiro', 0.24], ['bidueiro', 0.12], ['pineiro', 0.12], ['ameneiro', 0.08]],
  rua: [['platano', 1]],
};
/* ton propio de cada especie, sobre a cor ao chou de cada árbore */
const ARB_TON = {
  carballo: c => c.multiplyScalar(1.25), platano: c => c.multiplyScalar(1.45), ameneiro: c => c.multiplyScalar(1.05),
  castineiro: (c, a, b) => c.setHSL(0.2 + a * 0.05, 0.5, 0.33 + b * 0.07).convertSRGBToLinear(),
  bidueiro: (c, a, b) => c.setHSL(0.18 + a * 0.06, 0.5, 0.38 + b * 0.08).convertSRGBToLinear(),
  salgueiro: (c, a, b) => c.setHSL(0.2 + a * 0.04, 0.42, 0.42 + b * 0.07).convertSRGBToLinear(),
  magnolio: (c, a, b) => c.setHSL(0.28 + a * 0.04, 0.42, 0.25 + b * 0.05).convertSRGBToLinear(),
  cedro: (c, a, b) => c.setHSL(0.34 + a * 0.08, 0.3, 0.27 + b * 0.06).convertSRGBToLinear(),
  pineiro: (c, a, b) => c.setHSL(0.27 + a * 0.05, 0.38, 0.29 + b * 0.06).convertSRGBToLinear(),
  florida: (c, a) => c.setRGB(...ARB_FLOR[Math.floor(a * 2.999)]),
};
const ARB_FLOR = [[0.82, 0.24, 0.42], [0.92, 0.6, 0.7], [0.76, 0.17, 0.34]];
function arbEspecie(sitio, x, z) { let h = cenHash(x, z, 77); for (const [k, p] of ARB_MESTURA[sitio] || ARB_MESTURA.campo) if ((h -= p) < 0) return k; return 'carballo'; }

/* ---------- beiras do Cabe, prados e sombras: matas, fentos, xuncos e flores silvestres ---------- */
const FLOR_PRADO = [['prado', 0.95, 0.95, 0.9], ['prado', 0.95, 0.7, 0.06], ['prado', 0.85, 0.05, 0.03], ['prado2', 0.36, 0.16, 0.75], ['prado2', 0.85, 0.2, 0.5], ['prado', 0.6, 0.35, 0.85]];
/* xunqueiras: manchas mestas co pé na auga, máis altas polo medio, e lirios amarelos nas puntas */
function plantarOrela() {
  const az = mulberry32(8831), rr = (a, b) => a + (b - a) * az(), c = new THREE.Color(), k = Q === 'low' || appMode() ? 0.35 : Q === 'med' ? 0.6 : 1;
  orelaPercorre(1, (x0, z0, tx, tz, s, i) => {
    const m = 0.6 * Math.sin(i * 0.117 + s) + 0.6 * Math.sin(i * 0.041 + s * 3) + 0.25 * Math.sin(i * 0.53); if (m < 0.42) return;
    if (z0 > 64 && z0 < 86 && x0 > -127 && x0 < -108) return;      // aí póñense os veciños nunha escena: que se vexan
    for (let q = 0; q < 4; q++) { if (az() > k) continue; const d = rr(-1.1, 0.9), u = rr(-0.6, 0.6), x = x0 - tz * s * d + tx * u, z = z0 + tx * s * d + tz * u, y = rioFondo(x, z); if (y < -1.7 || y > -0.35 || !orelaCeibe(x, z)) continue;
      if (az() < 0.07) { c.setRGB(0.95, 0.75, 0.05); arbore('prado2', x, Math.max(y, XA_AUGA - 0.1) - 0.05, z, rr(1.1, 1.5), az() * 6.28, c); continue; }
      const alto = rr(0.75, 1.15) + 0.75 * Math.min(1, m - 0.42); c.setHSL(rr(0.17, 0.24), rr(0.36, 0.5), rr(0.26, 0.4)).convertSRGBToLinear(); arbore('xunco', x, y - 0.06, z, rr(0.85, 1.2), az() * 6.28, c, alto); }
  });
}
function* plantarVerde() {
  const r0 = mulberry32(5519), r1 = mulberry32(5520); let rnd = r0; const rr = (a, b) => a + (b - a) * rnd(), c = new THREE.Color(), k = Q === 'low' ? 0.4 : Q === 'med' ? 0.75 : 1, verde = (t, s, l) => c.setHSL(t + rr(-0.03, 0.03), s, l + rr(-0.05, 0.05)).convertSRGBToLinear();
  const nada = [[XA_START.x, XA_START.z, 9], [G.jetty.x, G.jetty.z, 14]];   // onde hai que ver o chan ou a auga
  const limpo = (x, z) => nada.some(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < r * r), pon = (t, x, z, s, y = 0, sy) => arbore(t, x, terrainH(x, z) + y, z, s, rnd() * 6.28, c, sy);
  const flores = (x, z, q, n, r) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * r, u = x + Math.cos(a) * d, v = z + Math.sin(a) * d; if (!ehHerba(u, v) || limpo(u, v)) continue; c.setRGB(q[1], q[2], q[3]); pon(q[0], u, v, rr(0.6, 1), -0.03); } };
  // as dúas beiras do río: ao pé da auga xuncos e lirios; máis arriba fentos, matas e xestas
  for (const nova of [false, true]) for (const s of [-1, 1]) for (let i = nova ? 0 : OSM.rio0; i < RIVER.length - 1; i++) { rnd = nova ? r1 : r0;
    const a = RIVER[i], b = RIVER[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L;
    for (let f = 0; f < L; f += 1.5 / k) {
      const m = Math.abs(noise2((a[0] + tx * f) * 5 + s * 90, (a[1] + tz * f) * 5)), tira = rnd(), d = rnd() < 0.45 ? rr(-0.6, 0.7) : rr(1.4, 4), w = lerp(RIVER_W[i], RIVER_W[i + 1], f / L) + d, x = a[0] + tx * f - tz * s * w, z = a[1] + tz * f + tx * s * w; if (tira > 0.25 + m * 0.75) continue;
      const y = terrainH(x, z); if (rioFora(x, z, nova) || y < -1.35 || cuberto(x, z) || bridgeAt(x, z) || inStreet(x, z, 1) || inRoad(x, z, 0.9, true) || obbOverlaps(x, z, 0.8, 0.8, 0, 0.3) || limpo(x, z) || BRIDGES.some(q => Math.hypot(x - q.x, z - q.z) < q.half * 0.6 + 3)) continue;
      const q = rnd(); if (d < 1) { if (q < 0.72) { verde(0.2, 0.42, 0.36); pon('xunco', x, z, rr(0.75, 1.25), -0.12); } else { c.setRGB(0.95, 0.75, 0.05); pon('prado2', x, z, rr(0.9, 1.2), -0.05); } }
      else if (q < 0.36) { verde(0.25, 0.5, 0.36); pon('fento', x, z, rr(0.6, 1), -0.03); } else if (q < 0.6) { verde(0.25, 0.45, 0.3); const e = rr(0.45, 0.85); pon('mata', x, z, e, e * 0.5, e * rr(0.75, 1)); } else if (q < 0.7) { c.setRGB(...(rnd() < 0.6 ? [0.95, 0.66, 0.03] : [0.8, 0.25, 0.5])); const e = rr(0.4, 0.7); pon('matafl', x, z, e, e * 0.55, e); } else { const e = FLOR_PRADO[Math.floor(rnd() * 5.99)]; c.setRGB(e[1], e[2], e[3]); pon(e[0], x, z, rr(0.7, 1.05), -0.03); }
    }
  }
  rnd = r0;
  // parques, xardíns e campo: manchas de flores dunha mesma cor, coma nos prados
  for (const A of HERBA.areas) if (A.verde) { const n = Math.min(70, polyArea(A.p) / 170) * k; for (let i = 0; i < n; i++) { const x = rr(A.b.x0, A.b.x1), z = rr(A.b.z0, A.b.z1); if (inPoly(x, z, A.p)) flores(x, z, FLOR_PRADO[Math.floor(rnd() * 5.99)], Math.round(rr(7, 18) * k), rr(1.4, 3.4)); } yield 'flores'; }
  yield 'beiras'; for (let i = 0; i < 420 * k; i++) flores(rr(MAP.minX + 20, MAP.maxX - 20), rr(MAP.minZ + 20, MAP.maxZ - 20), FLOR_PRADO[Math.floor(rnd() * 5.99)], Math.round(rr(8, 18) * k), rr(1.5, 4));
  // ao pé das árbores do monte e do campo, fentos e matas
  for (const t of ['carballo', 'castineiro', 'pineiro', 'ameneiro']) for (const [x0, y0, z0] of (ARB.L[t] || []).slice()) if (rnd() < 0.5 * k) for (let i = 0, n = 1 + (rnd() * 2.4 | 0); i < n; i++) { const a = rnd() * 6.28, d = rr(0.8, 2.4), x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d; if (isUrban(x, z) && i || foraD(x, z) > 0 || limpo(x, z) || !ehHerba(x, z)) continue; if (rnd() < 0.7) { verde(0.24, 0.48, 0.33); pon('fento', x, z, rr(0.6, 1.05), -0.03); } else { verde(0.24, 0.42, 0.28); const e = rr(0.4, 0.75); pon('mata', x, z, e, e * 0.5, e * 0.9); } }
}
