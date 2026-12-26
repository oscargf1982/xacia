'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Corpos da xente: o obradoiro
   Aquí «cósense» as persoas: cara modelada (nariz, meixelas, queixo, beizos, pálpebras), pelo con
   volume, roupa por capas que segue a forma do corpo e mans con dedos. Todo por código, sen ficheiros.
   Cada corpo é unha soa malla con ósos: os cóbados, xeonllos e ombros dóbranse sen cortes. Os ósos
   móvense coas matrices de Crowd.pose (actors.js); figuras.js encárgase de poñelos en escena.
   Medidas en metros, de pé e mirando a +z. Non se usa R(): o azar do mundo non cambia por culpa disto.
   ========================================================== */
const OSO = { cadeira: 0, torso: 1, testa: 2, brazo: [3, 4], antebrazo: [5, 6], coxa: [7, 8], perna: [9, 10], pe: [11, 12], palpebra: 13, queixo: 14, cella: 15 };
// onde nace cada óso co corpo en repouso (as mesmas medidas ca Crowd.pose)
const OSO_XUNTA = [[0, 0.98, 0], [0, 1.3, 0], [0, 1.73, 0.01], [-0.235, 1.53, 0], [0.235, 1.53, 0], [-0.235, 1.23, 0], [0.235, 1.23, 0], [-0.1, 0.93, 0], [0.1, 0.93, 0], [-0.1, 0.49, 0], [0.1, 0.49, 0], [-0.1, 0.07, 0], [0.1, 0.07, 0], [0, 1.73, 0.01], [0, 1.73, 0.01], [0, 1.73, 0.01]];
const gau = (x, s) => Math.exp(-x * x / (s * s));
const mestura = (a, b, k) => k <= 0 ? [[a, 1]] : k >= 1 ? [[b, 1]] : [[a, 1 - k], [b, k]];
function dado(n) { let a = n * 7919 + 13 | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// valor nunha táboa [[x, v], ...], suave entre puntos
function taboa(T, x) { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x < T[i][0]) return lerp(T[i - 1][1], T[i][1], sstep(T[i - 1][0], T[i][0], x)); return T[T.length - 1][1]; }

/* ---------- a malla: rellas cosidas, un grupo por tecido ---------- */
class Talle {
  constructor(d = 1) { this.d = d; this.g = {}; this.cores = []; }
  n(k, min = 3) { return Math.max(min, Math.round(k * this.d)); }
  /* rella de nu × nv: fn(u, v) devolve [x, y, z, pesos, cor, ton, e se cómpre u, v da textura]; `pecha` cose o principio co final */
  rella(mat, nu, nv, fn, { pecha = false, ku = 1, kv = 1 } = {}) {
    const q = this.g[mat] || (this.g[mat] = { p: [], uv: [], c: [], t: [], bi: [], bw: [], I: [], cose: [] }), o = q.p.length / 3, W = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const [x, y, z, w, cor, ton = 1, U, V] = fn(i / nu, j / nv); q.p.push(x, y, z); if (U === undefined) q.uv.push(i / nu * ku, j / nv * kv); else q.uv.push(U, V);
      let c = this.cores.indexOf(cor); if (c < 0) c = this.cores.push(cor) - 1; q.c.push(c);
      if (typeof ton === 'number') q.t.push(ton, ton, ton); else q.t.push(ton[0], ton[1], ton[2]);
      for (let k = 0; k < 4; k++) { q.bi.push(w[k] ? w[k][0] : 0); q.bw.push(w[k] ? w[k][1] : 0); }
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * W + i, b = a + 1, c = a + W, d = c + 1; q.I.push(a, b, c, b, d, c); }
    for (let j = 0; j <= nv; j++) {
      const a = (o + j * W) * 3, m = (o + j * W + (nu >> 1)) * 3;
      if (Math.abs(q.p[a] - q.p[m]) + Math.abs(q.p[a + 1] - q.p[m + 1]) + Math.abs(q.p[a + 2] - q.p[m + 2]) < 1e-6) q.cose.push(Array.from({ length: W }, (_, i) => o + j * W + i));   // un polo
      else if (pecha) q.cose.push([o + j * W, o + j * W + nu]);
    }
  }
  /* tubo por uns puntos [x, y, z, a, b]: a = medio ancho, b = medio fondo (cara a `ref`) */
  tubo(mat, P, w, cor, { seg = 14, sub = 3, e = 2, ref = [0, 0, 1], mod, tom, tapa = 0, uv = 14 } = {}) {
    if (tapa & 1) P = [[P[0][0], P[0][1], P[0][2], 1e-4, 1e-4], P[0].map((v, i) => i < 3 ? lerp(v, P[1][i], 0.02) : v), ...P.slice(1)];
    if (tapa & 2) { const n = P.length - 1, u = P[n]; P = [...P.slice(0, n), u.map((v, i) => i < 3 ? lerp(v, P[n - 1][i], 0.02) : v), [u[0], u[1], u[2], 1e-4, 1e-4]]; }
    const n = P.length - 1, s = Math.max(1, Math.round(sub * Math.sqrt(this.d))), nv = n * s, sg = this.n(seg, 5);
    const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    const en = v => { const f = v * n, i = Math.min(n - 1, Math.floor(f)), t = f - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return b.map((_, k) => k < 3 ? cr(a[k], b[k], c[k], d[k], t) : lerp(b[k], c[k], t * t * (3 - 2 * t))); };
    const A = [], T = new THREE.Vector3(), Z = new THREE.Vector3(...ref); let L = 0, an;
    for (let j = 0; j <= nv; j++) {
      const c = en(j / nv), p = en(Math.max(0, j / nv - 0.01)), q = en(Math.min(1, j / nv + 0.01)); T.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize();
      const N2 = Z.clone().addScaledVector(T, -Z.dot(T)).normalize(), N1 = T.clone().cross(N2); if (an) L += Math.hypot(c[0] - an[0], c[1] - an[1], c[2] - an[2]); an = c; A.push([c, N1, N2]);
    }
    this.rella(mat, sg, nv, (u, v) => {
      const [c, N1, N2] = A[Math.round(v * nv)], th = u * Math.PI * 2, S = Math.sin(th), C = Math.cos(th), f = e === 2 ? 1 : Math.pow(Math.abs(S) ** e + Math.abs(C) ** e, -1 / e), m = mod ? mod(th, v, c) : 0;
      const a = (c[3] * f + m) * S, b = (c[4] * f + m) * C, x = c[0] + N1.x * a + N2.x * b, y = c[1] + N1.y * a + N2.y * b, z = c[2] + N1.z * a + N2.z * b;
      return [x, y, z, typeof w === 'function' ? w(x, y, z, v) : w, typeof cor === 'function' ? cor(v, th) : cor, tom ? tom(th, v, y) : 1];
    }, { pecha: true, ku: Math.max(1, Math.round(P[n >> 1][3] * 6.28 * uv)), kv: L * uv });
  }
  bola(mat, x, y, z, a, b, c, w, cor, { seg = 14, mod, tom, xira } = {}) {
    const nu = this.n(seg, 6), nv = this.n(seg * 0.65, 4), v3 = new THREE.Vector3(), eu = xira && new THREE.Euler(...xira);
    this.rella(mat, nu, nv, (u, v) => { const th = u * 6.28318530718, f = v * Math.PI, m = 1 + (mod ? mod(th, f) : 0); v3.set(Math.sin(th) * Math.sin(f) * a * m, -Math.cos(f) * b * m, Math.cos(th) * Math.sin(f) * c * m); if (eu) v3.applyEuler(eu); return [x + v3.x, y + v3.y, z + v3.z, typeof w === 'function' ? w(x + v3.x, y + v3.y, z + v3.z) : w, cor, tom ? tom(th, f) : 1]; }, { pecha: true, ku: 3, kv: 2 });
  }
  /* mete unha xeometría de three tal cal, pegada a un óso */
  xeo(mat, g, w, cor, ton = 1) { const P = g.attributes.position, I = g.index, q = this.g[mat] || (this.rella(mat, 1, 1, () => [0, -9, 0, [[0, 1]], cor]), this.g[mat]), o = q.p.length / 3; let c = this.cores.indexOf(cor); if (c < 0) c = this.cores.push(cor) - 1; q.fixas = q.fixas || [];
    for (let i = 0; i < P.count; i++) { q.p.push(P.getX(i), P.getY(i), P.getZ(i)); q.uv.push(g.attributes.uv ? g.attributes.uv.getX(i) : 0, g.attributes.uv ? g.attributes.uv.getY(i) : 0); q.c.push(c); q.t.push(ton, ton, ton); for (let k = 0; k < 4; k++) { q.bi.push(w[k] ? w[k][0] : 0); q.bw.push(w[k] ? w[k][1] : 0); } q.fixas.push([o + i, g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i)]); }
    for (let i = 0; i < (I ? I.count : P.count); i++) q.I.push(o + (I ? I.getX(i) : i)); }
  /* remata: xunta os grupos nunha xeometría e devolve tamén a lista de materiais */
  remata() {
    const G_ = new THREE.BufferGeometry(), p = [], n = [], uv = [], c = [], t = [], bi = [], bw = [], I = [], mats = []; let o = 0;
    for (const k in this.g) {
      const q = this.g[k], N = new Float32Array(q.p.length), P = q.p;
      for (let i = 0; i < q.I.length; i += 3) {
        const a = q.I[i] * 3, b = q.I[i + 1] * 3, d = q.I[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[a], vy = P[d + 1] - P[a + 1], vz = P[d + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
        for (const e of [a, b, d]) { N[e] += x; N[e + 1] += y; N[e + 2] += z; }
      }
      for (const L of q.cose) { let x = 0, y = 0, z = 0; for (const i of L) { x += N[i * 3]; y += N[i * 3 + 1]; z += N[i * 3 + 2]; } for (const i of L) { N[i * 3] = x; N[i * 3 + 1] = y; N[i * 3 + 2] = z; } }
      for (const [i, x, y, z] of q.fixas || []) { N[i * 3] = x; N[i * 3 + 1] = y; N[i * 3 + 2] = z; }
      for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]); if (l < 1e-12) n.push(0, 0, 1); else n.push(N[i] / l, N[i + 1] / l, N[i + 2] / l); }      // a boca pechada non ten superficie
      G_.addGroup(I.length, q.I.length, mats.length); mats.push(k); for (const i of q.I) I.push(i + o); o += P.length / 3;
      for (const [d, s] of [[p, P], [uv, q.uv], [c, q.c], [t, q.t], [bi, q.bi], [bw, q.bw]]) for (const v of s) d.push(v);
    }
    const f = (k, a, s, T = Float32Array) => G_.setAttribute(k, new THREE.BufferAttribute(new T(a), s));
    f('position', p, 3); f('normal', n, 3); f('uv', uv, 2); f('skinIndex', bi, 4, Uint8Array); f('skinWeight', bw, 4); G_.setIndex(new THREE.BufferAttribute(new (o > 65535 ? Uint32Array : Uint16Array)(I), 1));
    G_.userData = { cor: new Uint8Array(c), ton: new Float32Array(t), cores: this.cores, mats }; return G_;
  }
}
/* tingue unha copia: comparte a forma e leva cor propia. `cor` = { pel, pelo, roupa... } */
const _ct = new THREE.Color(); let _ctx = null;
// calquera cor CSS (tamén hsl) a [r, g, b] lineal (THREE.Color xa a converte)
function corLineal(c) { if (typeof c === 'string' && c.startsWith('rgb')) { _ctx = _ctx || cnv(1, 1).getContext('2d'); _ctx.fillStyle = c; c = _ctx.fillStyle; } _ct.set(c); return [_ct.r, _ct.g, _ct.b]; }
function tingue(geo, cores) {
  const { cor, ton, cores: L } = geo.userData, T = L.map(k => corLineal(k[0] === '#' ? k : cores[k] || '#ff00ff')), a = new Float32Array(ton.length);
  for (let i = 0; i < cor.length; i++) { const c = T[cor[i]]; a[i * 3] = c[0] * ton[i * 3]; a[i * 3 + 1] = c[1] * ton[i * 3 + 1]; a[i * 3 + 2] = c[2] * ton[i * 3 + 2]; }
  const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setIndex(geo.index); for (const q of geo.groups) g.addGroup(q.start, q.count, q.materialIndex);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}

/* ---------- tecidos: os mesmos materiais para toda a vila ---------- */
const TEAS = {};
function teas() {
  if (TEAS.tea) return TEAS; const d = dado(5);
  const debuxo = (n, f) => { const c = cnv(n, n), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, n, n); f(x, n); const t = toTex(c); return t; };
  const tea = debuxo(64, x => { for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { x.fillStyle = `rgba(0,0,0,${((i + j) % 2 ? 0.1 : 0.02) + d() * 0.07})`; x.fillRect(i * 2, j * 2, 2, 2); } });
  const punto = debuxo(64, x => { x.lineCap = 'round'; for (let j = -1; j < 9; j++) for (let i = 0; i < 8; i++) { x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = 1.6; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(i * 8 + 4, j * 8 + 8); x.lineTo(i * 8 + 4 + s * 4, j * 8 + 1); x.stroke(); } } });
  const cadros = debuxo(128, x => { x.fillStyle = 'rgba(0,0,0,.42)'; for (const k of [0, 64]) { x.fillRect(k, 0, 26, 128); x.fillRect(0, k, 128, 26); } x.fillStyle = 'rgba(255,240,200,.55)'; for (const k of [44, 108]) { x.fillRect(k, 0, 4, 128); x.fillRect(0, k, 128, 4); } for (let j = 0; j < 128; j += 2) { x.fillStyle = 'rgba(0,0,0,.05)'; x.fillRect(0, j, 128, 1); x.fillRect(j, 0, 1, 128); } });
  const pelo = debuxo(128, x => { for (let i = 0; i < 420; i++) { x.strokeStyle = d() < 0.6 ? `rgba(0,0,0,${0.04 + d() * 0.11})` : `rgba(255,255,255,${d() * 0.3})`; x.lineWidth = 0.7 + d() * 1.2; const u = d() * 128; x.beginPath(); x.moveTo(u, -4); x.bezierCurveTo(u + d() * 6 - 3, 40, u + d() * 6 - 3, 90, u, 132); x.stroke(); } });
  const feltro = debuxo(128, x => { for (let i = 0; i < 2600; i++) { x.strokeStyle = d() < 0.55 ? `rgba(0,0,0,${0.05 + d() * 0.12})` : `rgba(255,255,255,${d() * 0.4})`; x.lineWidth = 0.8; const u = d() * 128, v = d() * 128, a = d() * 6.28; x.beginPath(); x.moveTo(u, v); x.lineTo(u + Math.cos(a) * 5, v + Math.sin(a) * 5); x.stroke(); } });
  const pana = debuxo(64, x => { for (let i = 0; i < 8; i++) { const g = x.createLinearGradient(i * 8, 0, i * 8 + 8, 0); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(0.35, 'rgba(0,0,0,.02)'); g.addColorStop(0.65, 'rgba(0,0,0,.02)'); g.addColorStop(1, 'rgba(0,0,0,.42)'); x.fillStyle = g; x.fillRect(i * 8, 0, 8, 64); } });
  const M = (o, b) => { if (b && Q !== 'low') { o.bumpMap = o.map; o.bumpScale = b; } return new THREE.MeshStandardMaterial({ vertexColors: true, skinning: true, envMapIntensity: 0.45, side: THREE.DoubleSide, ...o }); };
  TEAS.tea = M({ map: tea, roughness: 0.92 }, 0.0012); TEAS.punto = M({ map: punto, roughness: 1 }, 0.004); TEAS.cadros = M({ map: cadros, roughness: 0.92 });
  TEAS.feltro = M({ map: feltro, roughness: 1 }, 0.004); TEAS.pana = M({ map: pana, roughness: 0.95 }, 0.004);
  TEAS.pel = M({ roughness: 0.56, side: THREE.FrontSide }); TEAS.pelo = M({ map: pelo, roughness: 0.62 }, 0.003); TEAS.pelo.color.setScalar(1.4); TEAS.lis = M({ roughness: 0.28 });
  return TEAS;
}

/* ==========================================================
   A CABEZA
   ========================================================== */
const CARA = { ancho: 1, queixada: 0.5, queixo: 1, nariz: 1, narizA: 1, narizY: 0, meixela: 1, ollo: 1, cella: 1, cellaG: 1, beizo: 1, boca: 1, riso: 0.6, idade: 0, iris: '#5a3a22', papo: 0 };
/* superficie da cara: a distancia do centro da cabeza á pel en cada dirección */
function facerTesta(o) {
  const F = { ...CARA, ...o }, ym = -0.066, eY = 0.012, eX = 0.0375;
  const base = (x, y, z) => {
    const b = y > 0 ? 0.128 : 0.134, a = 0.1 * F.ancho * (1 - (0.34 - 0.24 * F.queixada) * sstep(0.1, 0.95, -y)), c = z > 0 ? 0.108 - 0.006 * sstep(0.2, 0.9, y) : 0.12 * (1 - 0.42 * sstep(0.1, 0.9, -y));
    return 1 / Math.sqrt(x * x / (a * a) + y * y / (b * b) + z * z / (c * c));
  };
  const V = F.idade, N = F.nariz, A = F.narizA, ny = -0.03 + F.narizY;
  const R_ = (x, y, z) => {
    const r = base(x, y, z); if (z < -0.2) return r; const X = Math.abs(x * r), Y = y * r, k = sstep(-0.2, 0.25, z);
    let q = -0.0125 * gau(X - eX, 0.023) * gau(Y - eY, 0.0155) + 0.005 * gau(X - 0.034, 0.03) * gau(Y - 0.036, 0.011);                         // cuncas e arco das cellas
    q += N * (0.007 * gau(X, 0.0095) * gau(Y - 0.012, 0.018) + 0.0125 * gau(X, 0.0105 * A) * gau(Y + 0.01, 0.016) + 0.021 * gau(X, 0.0125 * A) * gau(Y - ny, 0.0105) + 0.0085 * gau(X - 0.0135 * A, 0.0075) * gau(Y - ny + 0.004, 0.0085));   // nariz
    q += F.meixela * 0.006 * gau(X - 0.05, 0.023) * gau(Y + 0.03, 0.021) + 0.005 * gau(X, 0.032) * gau(Y - ym, 0.02) - 0.004 * gau(X, 0.02) * gau(Y - ym + 0.021, 0.007);
    q += F.queixo * 0.0115 * gau(X, 0.024) * gau(Y + 0.113, 0.018) - 0.0022 * gau(X, 0.004) * gau(Y + 0.049, 0.007) + F.papo * 0.014 * gau(X, 0.05) * gau(Y + 0.128, 0.02);
    if (V) q -= V * (0.0032 * gau(X - 0.027 - 0.35 * Math.max(0, -Y - 0.035), 0.0042) * sstep(-0.03, -0.045, Y) * sstep(-0.092, -0.07, Y) + 0.002 * gau(X - eX, 0.02) * gau(Y + 0.014, 0.0035) + 0.0016 * (gau(Y - 0.062, 0.0028) + gau(Y - 0.075, 0.0028)) * gau(X, 0.045));   // pregas da idade
    return r + q * k;
  };
  const surf = (x, y) => { let a = 0.02, b = 0.17; for (let i = 0; i < 16; i++) { const z = (a + b) / 2, l = Math.hypot(x, y, z); l < R_(x / l, y / l, z / l) ? a = z : b = z; } return (a + b) / 2; };
  const queixoP = (x, y, z) => z < 0 ? 0 : sstep(ym + 0.0012, ym - 0.005 - 0.03 * sstep(0.35, 1.05, Math.abs(x) / (0.0265 * F.boca)), y) * sstep(0, 0.045, z) * (1 - 0.6 * sstep(0.05, 0.09, Math.abs(x)));
  return { F, base, R: R_, surf, queixoP, ym, eX, eY };
}
/* liña do pelo: ata onde baixa (ángulo) segundo se mira de fronte (0), á orella (1,57) ou á caluga (3,14) */
const LINA = { curto: [[0, 0.6], [0.55, 0.62], [0.95, 0.42], [1.2, 0.16], [1.36, -0.12], [1.46, 0.1], [1.75, 0.1], [2.0, -0.38], [3.14, -0.62]], muller: [[0, 0.66], [0.5, 0.58], [0.95, 0.3], [1.2, 0.05], [1.4, 0], [1.75, -0.1], [2.1, -0.5], [3.14, -0.68]], calvo: [[0, 1.75], [0.95, 1.3], [1.2, 0.42], [1.36, 0], [1.5, 0.12], [1.75, 0.1], [2.0, -0.38], [3.14, -0.6]], entradas: [[0, 0.72], [0.4, 0.86], [0.75, 0.84], [1.0, 0.5], [1.2, 0.16], [1.36, -0.05], [1.5, 0.1], [1.75, 0.1], [2.0, -0.38], [3.14, -0.6]] };

function poñerTesta(B, E) {
  const H = facerTesta(E.cara), { F, R: RR_, surf, queixoP, ym, eX, eY } = H, K = E.testa || 1.1, OY = 1.742, OZ = 0.01, d = B.d;
  const pon = (x, y, z) => [x * K, OY + y * K, OZ + z * K], T1 = [[OSO.testa, 1]];
  const wq = (x, y, z) => { const k = queixoP(x, y, z); return k > 0.001 ? [[OSO.testa, 1 - k], [OSO.queixo, k]] : T1; };
  const P = (x, y, z, w, cor, ton, U, V) => [...pon(x, y, z), w, cor, ton, U, V];
  const dir = (az, el) => [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
  const vello = F.idade, moza = E.muller, sombra = E.barbeado || 0;
  // pel: a rella aperta os puntos na cara
  B.rella('pel', B.n(76, 34), B.n(60, 28), (u, v) => {
    const t = u * 2 - 1, az = Math.PI * (0.4 * t + 0.6 * t * t * t), s = v * 2 - 1, el = clamp(-0.22 + (s < -0.0 ? (Math.PI / 2 - 0.22) : (Math.PI / 2 + 0.22)) * (0.42 * s + 0.58 * s * s * s), -Math.PI / 2, Math.PI / 2), D = dir(az, el), r = RR_(...D), x = D[0] * r, y = D[1] * r, z = D[2] * r, X = Math.abs(x), f = sstep(0, 0.05, z);
    const rub = f * ((moza ? 0.3 : 0.2) * gau(X - 0.052, 0.022) * gau(y + 0.028, 0.017) + 0.2 * gau(X, 0.017) * gau(y + 0.03, 0.013)), esc = f * 0.17 * gau(X - eX, 0.024) * gau(y - eY, 0.015) + 0.2 * sstep(-0.1, -0.135, y), bar = f * sombra * 0.3 * sstep(-0.045, -0.07, y + X * 0.28) * (1 - gau(X, 0.02) * gau(y - ym, 0.012));
    return P(x, y, z, wq(x, y, z), 'pel', [1 - esc - bar, 1 - esc - bar - rub * 0.75, 1 - esc - bar * 0.85 - rub * 0.62]);
  }, { pecha: true });
  // orellas
  for (const s of [-1, 1]) B.bola('pel', ...pon(s * 0.099 * F.ancho, -0.004, -0.006), 0.0115 * K, 0.029 * K * (1 + vello * 0.12), 0.0185 * K, T1, 'pel', { seg: 16, xira: [-0.15, s * -0.35, s * -0.12], mod: (th, f) => (s * Math.sin(th) > 0 ? -0.75 * gau(f - 1.65, 0.62) * gau(th - s * 1.45 - (s < 0 ? 6.2832 : 0), 0.75) : 0), tom: (th, f) => { const k = s * Math.sin(th) > 0 ? 0.34 * gau(f - 1.65, 0.55) : 0; return [1 - k * 0.6, 0.94 - k, 0.94 - k]; } });
  // ollos: globo, iris, pupila e brillo; pálpebras que se pechan xirando
  const re = 0.0178 * F.ollo, ez = surf(eX, eY) - re * 0.42, L = (E.ollos = { y: OY + eY * K, z: OZ + ez * K });
  for (const s of [-1, 1]) {
    const cx = s * eX, xo = s * 0.05, aneis = [[0, 'negro'], [0.2, 'negro'], [0.2, 'iris'], [0.34, 'iris'], [0.44, 'iris2'], [0.44, '#f7f3ec'], [0.9, '#f3ede4'], [1.5, '#e2d6cc']], na = aneis.length - 1;
    B.rella('lis', B.n(20, 10), na, (u, v) => { const [f, c] = aneis[Math.round(v * na)], th = -u * 6.28318530718, X = Math.sin(th) * Math.sin(f), Y = Math.cos(th) * Math.sin(f), Z = Math.cos(f), Xr = X * Math.cos(xo) + Z * Math.sin(xo), Zr = Z * Math.cos(xo) - X * Math.sin(xo); return P(cx + Xr * re, eY + Y * re, ez + Zr * re, T1, c); }, { pecha: true });
    B.bola('lis', ...pon(cx + 0.0042, eY + 0.0052, ez + re * 0.95), 0.0023 * K, 0.0023 * K, 0.0012 * K, T1, '#ffffff', { seg: 8 });
    const tapa = (a0, a1, w, k, cor, ton, gr) => B.rella('pel', B.n(18, 8), B.n(6, 3), (u, v) => { const az = (u - 0.5) * 2.75, el = lerp(a0, a1, v) * Math.cos((u - 0.5) * 2.5) ** 0.35, r = re * k * (1 + gr * gau(v - (a0 < 0 ? 1 : 0), 0.3)); return P(cx + Math.sin(az) * Math.cos(el) * r, eY + Math.sin(el) * r, ez + Math.cos(az) * Math.cos(el) * r, w, cor, ton); });
    const cae = 0.42 - vello * 0.12 + (moza ? 0.08 : 0); tapa(cae, 1.5, [[OSO.palpebra, 1]], 1.1, 'pel', [0.9, 0.82, 0.8], 0.035); tapa(-1.5, -0.52, T1, 1.08, 'pel', [0.93, 0.85, 0.83], 0.02);
    // pestanas
    B.rella('pelo', B.n(16, 8), 2, (u, v) => { const az = (u - 0.5) * 2.75, el = (cae - 0.02 + v * (moza ? 0.13 : 0.08)) * Math.cos((u - 0.5) * 2.5) ** 0.35, r = re * (1.13 + (v < 0.4 ? (moza ? 0.12 + 0.16 * Math.max(0, s * (u - 0.4)) : 0.04) : 0.02)); return P(cx + Math.sin(az) * Math.cos(el) * r, eY + Math.sin(el) * r, ez + Math.cos(az) * Math.cos(el) * r, [[OSO.palpebra, 1]], '#1a100c'); });
  }
  // cellas
  for (const s of [-1, 1]) { const Q = [0, 0.25, 0.5, 0.75, 1].map(t => { const x = s * lerp(0.0135, 0.062, t), y = 0.0375 + F.cella * 0.004 + Math.sin(t * 2.5) * 0.0065 - t * 0.005 + (t - 0.5) * (F.cellaX || 0), g = F.cellaG * (moza ? 0.0024 : 0.0037) * (0.55 + Math.sin(0.5 + t * 2.4) * 0.6); return [...pon(x, y, surf(x, y) + 0.001), g * K * 1.35, g * K]; }); B.tubo('pelo', Q, [[OSO.cella, 1]], E.corCella || 'pelo', { seg: 7, sub: 2, tapa: 3, ref: [0, 1, 0], tom: () => 0.55 }); }
  // beizos e boca: por dentro hai dentes e escuro, que só se ven ao falar
  const mw = 0.0265 * F.boca, yc = t => ym + F.riso * 0.0085 * t * t - 0.0012 * (1 - t * t), corB = moza ? [0.93, 0.56, 0.56] : [0.84, 0.62, 0.58], cae2 = t => Math.sqrt(Math.max(0, 1 - t * t));      // nas comisuras a boca non se abre
  for (const s of [1, -1]) B.rella('pel', B.n(20, 8), 4, (u, v) => { const t = (s > 0 ? u : 1 - u) * 2 - 1, g = (s > 0 ? 0.0052 * (1 + 0.25 * gau(Math.abs(t) - 0.28, 0.2) - 0.2 * gau(t, 0.12)) : 0.0068) * F.beizo * Math.pow(Math.max(0, 1 - t * t), 0.55), x = t * mw, y = yc(t) + s * v * g; return P(x, y, surf(x, y) + 0.0003 + Math.sin(Math.min(1, v * 1.15 + 0.12) * 2.75) * 0.0042 * F.beizo * Math.pow(Math.max(0, 1 - t * t), 0.4), s > 0 ? T1 : mestura(OSO.testa, OSO.queixo, cae2(t)), 'pel', v < 0.05 ? corB.map(q => q * 0.6) : corB); });
  B.rella('lis', B.n(16, 6), 4, (u, v) => { const t = 1 - u * 2, x = t * mw * 0.94, y = yc(t); return P(x, y, surf(x, y) + 0.0012, mestura(OSO.testa, OSO.queixo, v * cae2(t)), v < 0.4 ? '#f6f1e8' : v > 0.7 ? '#a8464a' : '#4a1418'); });
  // pelo
  const PE = E.pelo, corP = 'pelo'; let tope = 0;
  if (PE) {
    const Li = LINA[PE.lina || (moza ? 'muller' : 'curto')], G1 = PE.grosor || 0.014, rz = PE.rizo || 0, rn = PE.raia; tope = G1;
    B.rella('pelo', B.n(80, 34), B.n(46, 22), (u, v) => {
      const az = (u - 0.5) * 6.28318530718, el = lerp(-1.05, Math.PI / 2, v), D = dir(az, el), A = Math.abs(az), h = taboa(Li, A) + Math.sin(az * 23) * 0.018, m = sstep(h - 0.055, h + 0.07, el), r = H.base(...D);
      let g = G1 * (0.55 + 0.45 * sstep(0.1, 1, el)), t = 1;
      if (rz) { const q = 78, n = Math.sin(D[0] * r * q + 1.3) * Math.sin(D[1] * r * q * 1.1) * Math.sin(D[2] * r * q + 0.6) + 0.5 * Math.sin(D[0] * r * q * 1.9) * Math.sin(D[1] * r * q * 2 + 2) * Math.sin(D[2] * r * q * 1.8); g += rz * (0.5 + n * 0.75); t = 0.8 + n * 0.3; }
      else { const f = az * 15 + Math.sin(el * 3 + az * 2) * 1.6 + (rn ? D[0] * 9 : 0), n = Math.abs(Math.sin(f)); g *= 0.8 + n * 0.32; t = 0.78 + n * 0.26; }
      if (rn) { const x = D[0] * r - rn * 0.035; g += 0.011 * sstep(0.004, 0.03, Math.abs(x)) * sstep(0.45, 0.9, el) - 0.004 * gau(x, 0.004) * sstep(0.6, 0.9, el); if (el > 0.7) t *= 1 - 0.35 * gau(x, 0.005); }      // raia ao lado
      if (PE.tupe) g += PE.tupe * gau(az, 0.62) * gau(el - 0.92, 0.36);
      const q = r - 0.009 * (1 - m) + g * m; return P(D[0] * q, D[1] * q, D[2] * q, T1, corP, t * lerp(0.72, 1, sstep(h, h + 0.35, el)));
    }, { pecha: true, ku: 7, kv: 1.6 });
    // melena: cae por detrás ata o ombro
    if (PE.melena) { const l = PE.melena, ab = PE.aberta || 1.12; B.rella('pelo', B.n(56, 24), B.n(18, 8), (u, v) => { const az = lerp(ab, 6.28318530718 - ab, u), n = Math.abs(Math.sin(az * 9 + v * 2 + (PE.ondas ? Math.sin(v * 9) * 1.2 : 0))), y = lerp(0.06, -l, v), k = 0.105 * F.ancho + G1 * 0.7 + 0.012 * Math.sin(Math.min(1, v * 1.4) * 2.6) + n * 0.005 - (PE.recta ? 0 : 0.022 * sstep(0.7, 1, v)), b = -Math.cos(az) > 0 ? 1.16 : 1; return P(Math.sin(az) * k * (0.97 + 0.05 * v), y + Math.sin(az * 17) * 0.004 * v, Math.cos(az) * k * b - 0.008 * v, T1, corP, (0.72 + n * 0.3) * lerp(1, 0.82, v)); }, { ku: 6, kv: 2 }); }
    if (PE.mono) { const [y, z, r] = PE.mono; B.bola('pelo', ...pon(0, y, z), r * K, r * K * 0.92, r * K, T1, corP, { seg: 22, mod: (th, f) => 0.07 * Math.sin(f * 7 + th * 2) + (rz ? 0.1 * Math.sin(th * 7) * Math.sin(f * 8) : 0), tom: (th, f) => 0.82 + 0.2 * Math.sin(f * 7 + th * 2) }); }
    if (PE.coleta) { const l = PE.coleta; B.tubo('pelo', [[0, 0.055, -0.118, 0.014, 0.014], [0, 0.05, -0.15, 0.026, 0.024], [0, 0.0, -0.165, 0.032, 0.028], [0, -l * 0.6, -0.15, 0.028, 0.024], [0, -l, -0.142, 0.006, 0.006]].map(q => [...pon(q[0], q[1], q[2]), q[3] * K, q[4] * K]), T1, corP, { seg: 14, tapa: 3, mod: th => 0.0022 * Math.sin(th * 7), tom: th => 0.84 + 0.18 * Math.sin(th * 7) }); }
    if (PE.trenza) for (const s of PE.trenza > 1 ? [-1, 1] : [0]) B.tubo('pelo', Array.from({ length: 12 }, (_, i) => { const t = i / 11, r = 0.0165 * (1 - t * 0.35) * (i % 2 ? 1.18 : 0.8); return [...pon(s * (0.09 + t * 0.012), -0.02 - t * 0.17, s ? -0.02 + t * 0.055 : -0.13), r * K, r * K]; }), T1, corP, { seg: 10, sub: 2, tapa: 3, tom: (th, v) => 0.75 + 0.3 * Math.abs(Math.sin(v * 17)) });
  }
  // barba: a mesma pel, con groso e caída
  const BA = E.barba;
  if (BA) {
    const cb = BA.cor || 'pelo', l = BA.longa || 0, g0 = BA.grosor || 0.012;
    B.rella('pelo', B.n(64, 28), B.n(30, 14), (u, v) => {
      const az = (u - 0.5) * 3.1, el = lerp(-1.45, 0.12, v), D = dir(az, el), r = RR_(...D), x = D[0] * r, y = D[1] * r, z = D[2] * r, X = Math.abs(x), liña = lerp(-0.052, 0.0, sstep(0.035, 0.092, X)) - 0.012 * gau(X - 0.055, 0.02), n = Math.abs(Math.sin(az * 14 + el * 5));
      let m = sstep(liña + 0.004, liña - 0.012, y) * (1 - 0.98 * gau(X, 0.0335 * F.boca) * sstep(ym - 0.0135, ym - 0.007, y)); m *= 1 - sstep(0.115, 0.1, Math.abs(z) + X) * 0;
      const baixo = sstep(-0.05, -0.12, y) * gau(X, 0.075), q = r - 0.006 * (1 - m) + g0 * m * (0.7 + n * 0.45) * (0.7 + baixo * 0.6), w = queixoP(x, y, z);
      return P(D[0] * q * (1 + baixo * l * 0.6), D[1] * q - l * baixo * m * (0.85 + n * 0.3) * (1 - 0.45 * (X / 0.075) ** 2), D[2] * q + l * baixo * 0.32 * m, w > 0.001 ? [[OSO.testa, 1 - w], [OSO.queixo, w]] : T1, cb, 0.76 + n * 0.28);
    }, { ku: 5, kv: 1.4 });
  }
  if (E.bigote) { const g = E.bigote.g || 1, p = E.bigote.punta || 0; for (const s of [-1, 1]) { const y0 = -0.0525, Q = [[0.001, 0, 0.0045], [0.011, 0.0015, 0.0068], [0.022, -0.002, 0.006], [0.032, -0.006 + p * 0.004, 0.0038], [0.039 + p * 0.004, -0.009 + p * 0.014, 0.0012]].map(([x, y, r]) => [...pon(s * x, y0 + y, surf(s * x, y0 + y) + 0.003 * g), r * g * K, r * g * K * 0.85]); B.tubo('pelo', Q, T1, E.bigote.cor || 'pelo', { seg: 9, tapa: 3, ref: [0, 1, 0], mod: th => 0.0006 * Math.sin(th * 6), tom: th => 0.84 + 0.14 * Math.sin(th * 6) }); } }
  // lentes
  if (E.lentes) { const [cor, r0, forma] = E.lentes, r = r0 || 0.0265, z = Math.max(surf(eX, eY + 0.02), surf(eX, eY - 0.02)) + 0.008; for (const s of [-1, 1]) {
    const n = B.n(24, 12), Q = Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 6.28318530718, c = Math.cos(a), q = Math.sin(a), f = forma ? Math.pow(Math.abs(c) ** 4 + Math.abs(q) ** 4, -0.25) : 1; return pon(s * eX * 1.03 + c * r * f, eY - 0.001 + q * r * (forma ? 0.8 : 1) * f, z - Math.abs(c * r + eX * 0.2) * 0.12); });
    B.rella('lis', n, 5, (u, v) => { const i = Math.round(u * n), a = u * 6.28318530718, t = v * 6.28318530718, q = Q[i], g = 0.0024 * K; return [q[0] + Math.cos(a) * Math.cos(t) * g, q[1] + Math.sin(a) * Math.cos(t) * g, q[2] - Math.sin(t) * g, T1, cor]; }, { pecha: true });
    B.tubo('lis', [[s * (eX * 1.03 + r), eY + 0.004, z - 0.004], [s * 0.094 * F.ancho, eY + 0.008, 0.06], [s * 0.1 * F.ancho, eY + 0.012, 0.0]].map(q => [...pon(...q), 0.0021 * K, 0.0021 * K]), T1, cor, { seg: 6, sub: 2, ref: [0, 1, 0] }); }
    B.tubo('lis', [[-eX * 1.03 + r, eY + 0.004, z], [0, eY + 0.01, z + 0.005], [eX * 1.03 - r, eY + 0.004, z]].map(q => [...pon(...q), 0.0022 * K, 0.0022 * K]), T1, cor, { seg: 6, sub: 2, ref: [0, 1, 0] }); }
  if (E.pendentes) for (const s of [-1, 1]) B.bola('lis', ...pon(s * 0.103 * F.ancho, -0.042, -0.002), 0.0062 * K, 0.0075 * K, 0.0062 * K, T1, E.pendentes, { seg: 9 });
  /* ferramentas para os sombreiros: superficie da cabeza con aire por riba do pelo */
  H.K = K; H.pon = pon; H.T1 = T1; H.tope = tope; H.dir = dir;
  H.casco = (mat, cor, f, o = {}) => B.rella(mat, B.n(o.nu || 48, 20), B.n(o.nv || 18, 8), (u, v) => { const az = (u - 0.5) * 6.28318530718, q = f(az, v), D = dir(az, q[0]), r = H.base(...D) + q[1]; return P(D[0] * r + (q[4] || 0), D[1] * r + (q[2] || 0), D[2] * r + (q[5] || 0), T1, q[6] || cor, q[3] === undefined ? 1 : q[3]); }, { pecha: true, ku: o.ku || 14, kv: o.kv || 5 });
  H.disco = (mat, cor, y, P2, o = {}) => B.rella(mat, B.n(48, 20), P2.length - 1, (u, v) => { const az = u * 6.28318530718, [r, h, t] = P2[Math.round(v * (P2.length - 1))], q = (o.mod ? o.mod(az, r) : 0), c = Math.cos(o.inclina || 0), s = Math.sin(o.inclina || 0), z = Math.cos(az) * r * (o.fondo || 1.1), Y = h + q; return P(Math.sin(az) * r, y + Y * c - z * s, z * c + Y * s - 0.006 + (o.z || 0), T1, cor, t === undefined ? 1 : t, ...(o.plano ? [Math.sin(az) * (r - Y * 0.4) * o.plano, Math.cos(az) * (r - Y * 0.4) * o.plano] : [])); }, { pecha: true, ku: 12, kv: 5 });
  return H;
}

/* ==========================================================
   O CORPO E A ROUPA
   ========================================================== */
/* medidas do tronco: [altura, medio ancho, medio fondo, canto se adianta] */
const TRONCO = {
  home: [[0.8, 0.1, 0.085, 0], [0.86, 0.158, 0.108, -0.004], [0.93, 0.166, 0.114, -0.004], [1.02, 0.158, 0.108, 0], [1.12, 0.163, 0.11, 0.004], [1.24, 0.178, 0.117, 0.006], [1.36, 0.19, 0.12, 0.004], [1.44, 0.186, 0.112, 0], [1.5, 0.16, 0.096, -0.004], [1.545, 0.112, 0.078, -0.006], [1.575, 0.07, 0.066, -0.004], [1.61, 0.056, 0.058, 0], [1.72, 0.052, 0.056, 0.002]],
  muller: [[0.8, 0.1, 0.09, -0.004], [0.86, 0.165, 0.118, -0.008], [0.93, 0.172, 0.12, -0.008], [1.02, 0.146, 0.1, 0], [1.1, 0.138, 0.096, 0.002], [1.2, 0.15, 0.104, 0.004], [1.32, 0.168, 0.112, 0.004], [1.42, 0.17, 0.104, 0], [1.49, 0.148, 0.09, -0.004], [1.54, 0.104, 0.074, -0.006], [1.575, 0.062, 0.06, -0.004], [1.61, 0.048, 0.05, 0], [1.72, 0.045, 0.05, 0.002]],
};
function facerTronco(E) {
  const T = TRONCO[E.muller ? 'muller' : 'home'], c = i => T.map(q => [q[0], q[i]]), A = c(1), Bf = c(2), Z = c(3), b = E.barriga || 0, p = E.muller && !E.neno ? (E.peito === undefined ? 1 : E.peito) : 0, enc = E.encorvado || 0;
  return (th, y, off = 0) => { const S = Math.sin(th), C = Math.cos(th), f = Math.pow(Math.abs(S) ** 2.35 + Math.abs(C) ** 2.35, -1 / 2.35), t = ((th % 6.28318530718) + 9.42477796077) % 6.28318530718 - Math.PI;
    const q = b * (0.06 * gau(t, 1.15) + 0.018) * gau(y - 1.07, 0.17) + p * 0.027 * gau(Math.abs(t) - 0.5, 0.42) * gau(y - 1.335, 0.075), z = taboa(Z, y) - enc * 0.03 * sstep(1.25, 1.6, y);
    return [S * (taboa(A, y) * f + off + q), y, z + C * (taboa(Bf, y) * f + off + q)]; };
}
const pesoTronco = y => y > 1.56 ? mestura(OSO.torso, OSO.testa, sstep(1.58, 1.68, y)) : mestura(OSO.cadeira, OSO.torso, sstep(0.94, 1.14, y));
const pesoPerna = (x, y) => { const s = x > 0 ? 1 : 0; if (y > 0.8) return mestura(OSO.coxa[s], OSO.cadeira, sstep(0.84, 0.98, y)); if (y > 0.3) return mestura(OSO.perna[s], OSO.coxa[s], sstep(0.42, 0.56, y)); return mestura(OSO.pe[s], OSO.perna[s], sstep(0.05, 0.13, y)); };
const pesoBrazo = (x, y) => { const s = x > 0 ? 1 : 0, X = Math.abs(x); if (y > 1.36) { const k = sstep(0.1, 0.215, X) * 0.62 + sstep(1.53, 1.42, y) * 0.38 * sstep(0.12, 0.2, X); return mestura(OSO.torso, OSO.brazo[s], Math.min(1, k)); } return mestura(OSO.antebrazo[s], OSO.brazo[s], sstep(1.17, 1.29, y)); };
const pesoSaia = (x, y) => { const k = sstep(0.98, 0.62, y) * 0.86, s = sstep(-0.09, 0.09, x); return k < 0.01 ? [[OSO.cadeira, 1]] : [[OSO.cadeira, 1 - k], [OSO.coxa[0], k * (1 - s)], [OSO.coxa[1], k * s]]; };

/* o corpo enteiro. E = { muller, neno, cara, pelo, barba..., parte: manga, corpo, baixo, zapato..., extra(B, H, U) } */
function facerCorpo(E, d = 1) {
  const B = new Talle(d), tr = facerTronco(E), pi2 = 6.28318530718, TT = [[OSO.torso, 1]];
  const U = { B, tr, E };
  /* pano pegado ao tronco: entre dous ángulos e dúas alturas (valores ou funcións), a `off` do corpo */
  U.pano = (mat, cor, a0, a1, y0, y1, off, o = {}) => { const fn = v => typeof v === 'function' ? v : () => v, A0 = fn(a0), A1 = fn(a1), Y0 = fn(y0), Y1 = fn(y1), O = fn(off), enteiro = typeof a0 === 'number' && typeof a1 === 'number' && Math.abs(a1 - a0 - pi2) < 1e-3;
    B.rella(mat, B.n(o.nu || Math.max(6, Math.abs(A1(0.5) - A0(0.5)) / pi2 * 46), 3), B.n(o.nv || Math.max(4, Math.abs(Y1(0.5) - Y0(0.5)) * 46), 2), (u, v) => { const th = lerp(A0(v), A1(v), u), y = lerp(Y0(u), Y1(u), v); let of = O(u, v, th, y); if (!enteiro) of *= 1 - 0.42 * Math.abs(u * 2 - 1) ** 14; if (o.bordo) of *= 1 - 0.7 * Math.abs(v * 2 - 1) ** 16; const p = tr(th, y, of); return [...p, o.w || pesoTronco(p[1]), cor, o.tom ? o.tom(th, y, u, v) : 1]; }, { pecha: enteiro, ku: Math.max(1, Math.round(Math.abs(A1(0.5) - A0(0.5)) * 0.18 * (o.uv || 14))), kv: Math.abs(Y1(0.5) - Y0(0.5)) * (o.uv || 14) }); };
  /* cinta por uns puntos [ángulo, altura] sobre o tronco */
  U.cinta = (mat, cor, Q, ancho, off, grosor = 0.005, o = {}) => B.tubo(mat, Q.map(([a, y]) => [...tr(a, y, off), ancho, grosor]), (x, y) => o.w || pesoTronco(y), cor, { seg: 8, sub: 4, e: 4, ref: o.ref || [0, 0, 1], ...o });
  U.cintaS = (mat, cor, Q, ancho, off, gr = 0.004) => { const n = B.n(Q.length * 7, 8), en = t => { const f = t * (Q.length - 1), i = Math.min(Q.length - 2, Math.floor(f)), k = f - i; const a = Q[Math.max(0, i - 1)], b = Q[i], c = Q[i + 1], e = Q[Math.min(Q.length - 1, i + 2)]; return [0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * k * k + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * k * k * k)); }; B.rella(mat, 4, n, (u, v) => { const [a, y] = en(v), [a2, y2] = en(Math.min(1, v + 0.02)), [a1, y1] = en(Math.max(0, v - 0.02)), p = tr(a, y), dA = (a2 - a1) * Math.max(0.07, Math.hypot(p[0], p[2])), dY = y2 - y1, l = Math.hypot(dA, dY) || 1, s = (u - 0.5) * 2 * ancho, r = Math.max(0.07, Math.hypot(p[0], p[2])), q = tr(a + s * dY / l / r, y - s * dA / l, off + gr * (1 - Math.abs(u * 2 - 1) ** 6)); return [...q, pesoTronco(q[1]), cor]; }, { ku: 1, kv: 6 }); };
  U.boton = (a, y, off, cor = '#e8dcc0', r = 0.0085) => { const p = tr(a, y, off); B.bola('lis', p[0], p[1], p[2], r, r, r * 0.55, pesoTronco(y), cor, { seg: 8, xira: [0, a, 0] }); };
  // sombra suave das engurras e das axilas
  const pregas = (th, y) => 0.0028 * Math.sin(y * 62 + Math.sin(th * 3) * 1.7) * sstep(1.2, 1.02, y) + 0.0018 * Math.sin(y * 40 + th * 2.4), sombraT = (th, y) => 1 - 0.24 * gau(Math.abs(Math.sin(th)) - 1, 0.28) * sstep(1.12, 1.4, y) - 0.12 * gau(y - 0.99, 0.05) + pregas(th, y) * 22;
  U.sombraT = sombraT; U.pregas = pregas;

  /* --- pescozo e escote --- */
  const esc = E.escote || 1.555; U.pano('pel', 'pel', 0, pi2, esc - 0.1, 1.72, 0, { nu: 30, tom: (th, y) => { const k = 0.26 * sstep(1.6, 1.67, y); return [1 - k, 0.97 - k, 0.96 - k]; } });
  /* --- parte de arriba --- */
  const tA = E.tea || 'tea', cA = E.corA || 'roupa', hem = E.bordo || (E.metida ? 0.975 : 0.905), so = E.solta || 0, a1 = E.manga === 'curta';
  // o colo baixa un pouco por diante
  const topo = u => { const t = Math.abs(u * 2 - 1); return esc - (E.pico || 0.012) * (E.pico ? sstep(0.72, 1, 1 - Math.abs(Math.min(u, 1 - u)) * 2.4) : 1 - Math.min(1, t * 0 + Math.min(u, 1 - u) * 5)); };
  U.pano(tA, cA, 0, pi2, hem, topo, (u, v) => { const y = lerp(hem, topo(u), v); return 0.0085 + so * 0.03 * sstep(1.4, 0.95, y) + pregas(u * pi2, y); }, { nu: 48, nv: 30, tom: (th, y) => sombraT(th, y) });
  if (!E.pico) U.pano(tA, E.corColo || cA, 0, pi2, u => topo(u) - 0.006, u => topo(u) + (E.coloAlto || 0.012), (u, v) => 0.0135 + (E.coloAlto > 0.03 ? 0.006 : 0), { nu: 34, nv: 5, bordo: 1, tom: () => 0.88 });
  if (E.bordoRem !== 0) U.pano(tA, E.corBordo || cA, 0, pi2, hem - 0.004, hem + (tA === 'punto' ? 0.05 : 0.018), (u, v) => 0.0125 + so * 0.03 + (tA === 'punto' ? 0.0022 * Math.cos(u * pi2 * 34) : 0), { nu: tA === 'punto' ? 68 : 40, nv: 4, bordo: 1, tom: () => 0.86 });
  /* --- brazos --- */
  const gA = (E.brazo || 1) * (E.muller ? 0.88 : 1), oA = E.anchoOmbro === undefined ? 0 : E.anchoOmbro;
  for (const s of [-1, 1]) {
    const X = (x, y, z, a, b = a) => [s * (x - 0.024 * sstep(0.12, 0.2, x)), y, z, a * gA, b * gA], S0 = [X(0.085, 1.474, -0.004, 0.042, 0.055), X(0.143, 1.488, -0.004, 0.05, 0.063), X(0.187 + oA, 1.477, -0.002, 0.053, 0.061), X(0.22 + oA, 1.44, 0, 0.053, 0.058), X(0.235, 1.38, 0, 0.052, 0.055)], folg = E.folgada || 1;
    const eng = (th, v) => 0.0032 * Math.sin(v * 46 + Math.sin(th) * 2) * gau(v - (a1 ? 9 : 0.6), 0.2) + 0.0015 * Math.sin(v * 30 + th * 2), tomA = (th, v, y) => 0.97 + eng(th, v) * 40 - 0.16 * gau(y - 1.4, 0.07) * Math.max(0, -Math.sin(th));
    const pel = [X(0.24, 1.36, 0, 0.044, 0.047), X(0.24, 1.26, 0, 0.04), X(0.238, 1.21, -0.002, 0.039), X(0.237, 1.15, 0.001, 0.0385), X(0.236, 1.05, 0.002, 0.0305), X(0.235, 0.985, 0.003, 0.0255, 0.0275)];
    if (E.manga !== 'ningunha') {
      if (a1) B.tubo(E.teaManga || tA, [...S0, X(0.242, 1.33, 0, 0.0555, 0.0575), X(0.243, 1.285, 0, 0.0575, 0.0585)], pesoBrazo, E.corManga || cA, { seg: 18, mod: eng, tom: tomA });
      else B.tubo(E.teaManga || tA, [...S0, X(0.24, 1.3, 0, 0.0515 * folg), X(0.238, 1.225, -0.003, 0.0485 * folg), X(0.237, 1.14, 0, 0.0465 * folg), X(0.236, 1.05, 0.002, 0.0405 * folg), X(0.235, E.punoR ? 1.01 : 0.992, 0.003, E.punoR || 0.0365 * folg)], pesoBrazo, E.corManga || cA, { seg: 18, mod: eng, tom: tomA });
      const yp = a1 ? 1.288 : 0.998, ap = a1 ? 0.06 : E.punoR ? E.punoR + 0.002 : 0.0335 * folg + 0.0045; B.tubo(E.teaManga || tA, [X(a1 ? 0.243 : 0.235, yp + (a1 ? 0.014 : 0.034), 0.002, ap), X(a1 ? 0.243 : 0.235, yp - 0.012, 0.003, ap)], pesoBrazo, E.corPuno || E.corManga || cA, { seg: 18, sub: 2, e: 2, tapa: 0, tom: () => 0.86 });
    }
    if (a1 || E.manga === 'ningunha') B.tubo('pel', E.manga === 'ningunha' ? [...S0.map(q => q.map((k, i) => i > 2 ? k * 0.8 : k)), ...pel.slice(1)] : pel, pesoBrazo, 'pel', { seg: 14 });
    if (E.mans) { E.mans(B, s); continue; }
    // man: palma, catro dedos medio dobrados e polgar
    const f = OSO.antebrazo[s > 0 ? 1 : 0], W = [[f, 1]], cm = E.luvas || 'pel', mm = E.luvas ? 'tea' : 'pel', m = (E.muller ? 0.92 : 1.04) * (E.neno ? 0.95 : 1), M = (x, y, z, a, b) => [s * (0.211 - x * m), 0.985 - y * m, 0.004 + z * m, a * m, b * m], cu = E.puno ? 1 : 0;
    B.tubo('pel', [M(0, -0.02, 0, 0.022, 0.0245), M(0, 0.008, 0.001, 0.0185, 0.0265)], W, 'pel', { seg: 12, sub: 2 });
    B.tubo(mm, [M(0, 0.0, 0.001, 0.0185, 0.025), M(0.001, 0.02, 0.002, 0.018, 0.034), M(0.003, 0.05, 0.003, 0.0165, 0.0405), M(0.006, 0.078, 0.003, 0.0125, 0.037)], W, cm, { seg: 14, tapa: 2, e: 2.4 });
    if (d > 0.7) for (let k = 0; k < 4; k++) { const z = 0.031 - k * 0.0195, l = [0.92, 1.05, 1, 0.8][k], r = [0.0096, 0.0098, 0.0094, 0.0084][k]; B.tubo('pel', [M(0.005, 0.07, z, r, r), M(0.01 + cu * 0.012, 0.07 + 0.026 * l, z * 1.02, r * 1.02, r), M(0.02 + cu * 0.03, 0.07 + (0.049 - cu * 0.022) * l, z, r * 0.95, r * 0.95), M(0.032 + cu * 0.022, 0.07 + (0.066 - cu * 0.056) * l, z * 0.96, r * 0.8, r * 0.8)], W, 'pel', { seg: 8, sub: 2, tapa: 2, tom: (th, v) => v > 0.95 ? [1, 0.92, 0.9] : 1 }); }
    else B.tubo('pel', [M(0.005, 0.07, 0.002, 0.0115, 0.037), M(0.012, 0.1, 0.002, 0.0115, 0.036), M(0.027, 0.13, 0.001, 0.009, 0.029)], W, 'pel', { seg: 12, sub: 2, tapa: 2, e: 2.6, tom: th => 1 - 0.18 * Math.max(0, Math.cos(th * 8)) });
    B.tubo('pel', [M(0.004, 0.018, 0.024, 0.0125, 0.012), M(0.012, 0.04, 0.043, 0.0118, 0.0115), M(0.019, 0.062, 0.05, 0.0105, 0.0105), M(0.025, 0.079, 0.05, 0.0085, 0.0085)], W, 'pel', { seg: 8, sub: 2, tapa: 3 });
  }
  /* --- pernas --- */
  const tB = E.teaB || 'tea', cB = E.corB || 'baixo', gP = E.perna || 1, curto = E.baixo === 'curto', saia = E.saia;
  U.pano(tB, cB, 0, pi2, 0.8, E.cintura || (E.metida || saia ? 1.0 : hem + 0.03), (u, v) => 0.004 + 0.012 * sstep(0.9, 0.8, lerp(0.8, 1, v)) * 0, { nu: 40, nv: 10, w: [[OSO.cadeira, 1]], tom: (th, y) => 0.8 + 0.2 * sstep(0.84, 0.9, y) });
  for (const s of [-1, 1]) {
    const X = (x, y, z, a, b = a) => [s * x, y, z, a * gP, b * gP], arr = (th, v) => 0.0038 * Math.sin(v * 50 + Math.sin(th) * 1.8) * (gau(v - 0.52, 0.1) + 0.9 * sstep(0.84, 1, v)) + 0.0014 * Math.sin(v * 24 + th * 2), w = (x, y) => pesoPerna(s, y), tomP = (th, v, y) => 0.98 + arr(th, v) * 30 - 0.2 * gau(y - 0.84, 0.09) * Math.max(0, -s * Math.sin(th) * -1) - 0.22 * sstep(0.6, 0.86, y) * Math.max(0, Math.sin(th));
    const cam = E.campa || 1, tubo = [X(0.088, 0.935, -0.004, 0.081, 0.104), X(0.092, 0.86, -0.002, 0.083, 0.1), X(0.096, 0.74, 0.004, 0.079, 0.088), X(0.099, 0.6, 0.007, 0.07, 0.076), X(0.1, 0.49, 0.005, 0.063, 0.067), X(0.1, 0.38, -0.004, 0.061, 0.067), X(0.1, 0.24, -0.006, 0.055 * cam, 0.06 * cam), X(0.1, 0.12, -0.004, 0.052 * cam, 0.057 * cam), X(0.1, 0.066, -0.002, 0.054 * cam, 0.06 * cam)];
    if (E.bota) for (const q of tubo) if (q[1] < E.bota + 0.09) { const k = sstep(E.bota + 0.09, E.bota, q[1]); q[3] = lerp(q[3], 0.04, k); q[4] = lerp(q[4], 0.046, k); }
    const media = E.medias || 'pel', mL = E.medias ? 'tea' : 'pel', pele = [X(0.1, 0.56, 0.005, 0.055, 0.06), X(0.1, 0.49, 0.007, 0.05, 0.055), X(0.1, 0.36, -0.006, 0.05, 0.056), X(0.1, 0.22, -0.006, 0.037, 0.042), X(0.1, 0.1, -0.004, 0.032, 0.036), X(0.1, 0.05, 0, 0.034, 0.04)];
    if (saia) B.tubo(mL, pele, w, media, { seg: 14 });
    else if (curto) { B.tubo(tB, [...tubo.slice(0, 4), X(0.1, 0.53, 0.006, 0.075, 0.08)], w, cB, { seg: 18, mod: arr, tom: tomP }); B.tubo('pel', pele, w, 'pel', { seg: 14 }); }
    else B.tubo(tB, tubo, w, cB, { seg: 18, mod: arr, tom: tomP });
    // zapato: sola, pala e tacón
    const Wp = [[OSO.pe[s > 0 ? 1 : 0], 1]], z = E.zapato || 'zapato', bota = E.bota, chan = (th, v, c) => 0, mz = z === 'zoco' ? 'lis' : 'tea', L = E.pe || 1;
    const planta = y => (x, Y, zz) => Wp, pala = [[-0.074, 0.04, 0.026, 0.026], [-0.06, 0.046, 0.0385, 0.042], [-0.02, 0.054, 0.041, 0.05], [0.03, 0.052, 0.043, 0.046], [0.085, 0.042, 0.0485, 0.034], [0.135, 0.034, 0.045, 0.026], [0.172, 0.027, 0.03, 0.018]];
    B.tubo(E.brillo ? 'lis' : mz, pala.map(([q, y, a, b]) => [s * (0.1 + Math.max(0, q) * 0.06), y + (E.tacon || 0) * sstep(0.06, -0.03, q), q * L, a, b]), Wp, 'zapato', { seg: 16, tapa: 3, ref: [0, 1, 0], e: 2.3 });
    B.tubo('tea', pala.map(([q, y, a, b]) => [s * (0.1 + Math.max(0, q) * 0.06), 0.0115 + (E.tacon || 0) * 0.5 * sstep(0.06, -0.03, q), q * 1.035 * L, a * 1.09 + 0.001, 0.0135 + (E.tacon || 0) * 0.5 * sstep(0.06, -0.03, q)]), Wp, E.sola || '#e8e2d6', { seg: 14, tapa: 3, ref: [0, 1, 0], e: 3.4 });
    if (bota) B.tubo(E.brillo ? 'lis' : 'tea', [[s * 0.1, 0.05, -0.012, 0.043, 0.052], [s * 0.1, bota * 0.6, -0.008, 0.047, 0.054], [s * 0.1, bota, -0.006, 0.058, 0.064], [s * 0.1, bota + 0.012, -0.006, 0.06, 0.066], [s * 0.1, bota + 0.006, -0.006, 0.05, 0.056]], (x, y) => pesoPerna(s, y), 'zapato', { seg: 16, sub: 2, tom: (th, v) => v > 0.7 ? 1.25 : 1 });
    if (!E.semCordons && !bota) for (let k = 0; k < 3; k++) B.tubo('tea', [[s * 0.1 - 0.018, 0.098 - k * 0.0095, 0.018 + k * 0.021, 0.003, 0.003], [s * 0.1, 0.1045 - k * 0.0098, 0.018 + k * 0.021, 0.003, 0.003], [s * 0.1 + 0.018, 0.098 - k * 0.0095, 0.018 + k * 0.021, 0.003, 0.003]], Wp, E.cordon || '#efeae0', { seg: 5, sub: 1, ref: [0, 1, 0] });
  }
  if (E.cinto && !saia) { U.pano('lis', E.cinto, 0, pi2, 0.972, 1.006, 0.015, { nu: 40, nv: 3, bordo: 1 }); const p = U.tr(0, 0.989, 0.018); B.xeo('lis', xform(new THREE.BoxGeometry(0.036, 0.03, 0.006), p[0], p[1], p[2]), [[OSO.cadeira, 1]], '#cfae62'); }
  if (saia) { // [longo, voo, pregas]
    const [y1, voo, np = 9, ap = 0.012] = saia, y0 = E.cintura || 1.015, n = 7, bl = tr(1.5708, y0)[0], bf = tr(0, y0)[2], cs = tr(1.5708, 0.9)[0], cf = tr(0, 0.9)[2], ca = tr(Math.PI, 0.9)[2];
    const P = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, y = lerp(y0, y1, t), k = sstep(0, Math.min(1, 0.11 / (y0 - y1)), t); return [0, y, lerp(0, -0.004, k), lerp(bl + 0.012, cs + 0.018, k) + voo * Math.max(0, t - 0.1), lerp(bf + 0.012, (cf - ca) / 2 + 0.02, k) + voo * 0.85 * Math.max(0, t - 0.1)]; });
    B.tubo(E.teaS || tB, P, pesoSaia, E.corS || cB, { seg: 60, sub: 4, mod: (th, v) => Math.sin(th * np + Math.sin(th * 3) * 0.7) * ap * v, tom: (th, v) => 0.92 + Math.sin(th * np + Math.sin(th * 3) * 0.7) * 0.14 * Math.min(1, v * 1.6) });
    if (E.cenefa) for (const [q, a, c] of E.cenefa) { const t = (y0 - q) / (y0 - y1), i = Math.min(n - 1, Math.floor(t * n)), k = t * n - i, r = (j) => lerp(P[i][j], P[i + 1][j], k); B.tubo('tea', [[0, q + a, r(2), r(3) + 0.0035, r(4) + 0.0035], [0, q - a, r(2), r(3) + 0.0055, r(4) + 0.0055]], pesoSaia, c, { seg: 60, sub: 1, mod: (th) => Math.sin(th * np + Math.sin(th * 3) * 0.7) * ap * t }); }
    U.pano(E.teaS || tB, E.corS || cB, 0, pi2, y0 - 0.03, y0 + 0.014, 0.0205, { nu: 44, nv: 4, bordo: 1, w: [[OSO.cadeira, 1]], tom: () => 0.84 });
    U.saiaR = y => { const t = clamp((y0 - y) / (y0 - y1), 0, 1), i = Math.min(n - 1, Math.floor(t * n)), k = t * n - i; return [lerp(P[i][3], P[i + 1][3], k), lerp(P[i][4], P[i + 1][4], k), t]; };
    U.enSaia = (th, y, off) => { const [a, b, t] = U.saiaR(y), m = Math.sin(th * np + Math.sin(th * 3) * 0.7) * ap * t + off + 0.005 * t; return [Math.sin(th) * (a + m), y, -0.004 + Math.cos(th) * (b + m)]; };
  }
  /* --- cabeza e o propio de cada un --- */
  const H = poñerTesta(B, E); if (E.extra) E.extra(B, H, U);
  const g = B.remata(); g.userData.ollos = E.ollos; return g;
}

/* ==========================================================
   PRENDAS QUE SE REPITEN
   ========================================================== */
const PRENDA = {
  /* chaqueta aberta por diante, con lapelas. o: { aberta, baixo, off, colo, petos, botons } */
  chaqueta(U, mat, cor, o = {}) {
    const ab = o.aberta || 0.42, y0 = o.baixo || 0.88, pi2 = 6.28318530718, off = o.off || 0.02;
    U.pano(mat, cor, v => ab * lerp(1.1, 0.75, v), v => pi2 - ab * lerp(1.1, 0.75, v), y0, 1.562, (u, v, th, y) => off + 0.012 * sstep(0.45, 0, v) + (U.saiaR ? 0.042 * sstep(-0.1, 0.6, -Math.cos(th)) * sstep(1.13, 1.0, y) : 0) + U.pregas(th, y), { nu: 50, nv: 30, tom: U.sombraT });
    if (o.lapela !== 0) for (const s of [-1, 1]) U.pano(mat, o.corLapela || cor, v => s > 0 ? ab * lerp(1.02, 0.62, v) : pi2 - ab * lerp(1.02, 0.62, v) - 0.36 * Math.sin(Math.min(1, v * 1.25) * 2.1) , v => s > 0 ? ab * lerp(1.02, 0.62, v) + 0.36 * Math.sin(Math.min(1, v * 1.25) * 2.1) : pi2 - ab * lerp(1.02, 0.62, v), 1.24, 1.555, off + 0.011, { nu: 8, nv: 14, tom: () => 0.86 });
    if (o.colo !== 0) U.pano(mat, o.corLapela || cor, 0.5, pi2 - 0.5, 1.53, 1.6, (u, v) => 0.03 - v * 0.004, { nu: 34, nv: 5, bordo: 1, tom: () => 0.84 });
    if (o.petos) for (const s of [-1, 1]) { const a = s * (o.petosA || 0.95); U.pano(mat, cor, a - 0.27, a + 0.27, y0 + 0.05, y0 + 0.17, off + 0.022, { nu: 8, nv: 6, bordo: 1, tom: () => 0.9 }); U.pano(mat, cor, a - 0.29, a + 0.29, y0 + 0.145, y0 + 0.182, off + 0.027, { nu: 8, nv: 3, bordo: 1, tom: () => 0.8 }); }
    if (o.botons) for (let k = 0; k < o.botons; k++) U.boton(ab * 1.16, 1.2 - k * 0.085, off + 0.012, o.corBoton || '#4a3622', 0.009);
  },
  chaleco(U, mat, cor, o = {}) { // pechado, con pico
    const pi2 = 6.28318530718; U.pano(mat, cor, v => 0.02 + 0.62 * sstep(0.5, 1, v), v => pi2 - 0.02 - 0.62 * sstep(0.5, 1, v), u => 0.955 - 0.03 * gau(Math.min(u, 1 - u), 0.07), 1.53, (u, v, th, y) => 0.021 + U.pregas(th, y), { nu: 50, nv: 28, tom: U.sombraT }); for (let k = 0; k < (o.botons || 4); k++) U.boton(0.05, 1.21 - k * 0.062, 0.025, o.corBoton || '#d8b45a');
    for (const s of [-1, 1]) U.pano(mat, cor, s * 0.62 - 0.2, s * 0.62 + 0.2, 1.05, 1.068, 0.027, { nu: 6, nv: 2, tom: () => 0.7 });
  },
  camisa(U, mat, cor, o = {}) { // colo con dúas puntas, tapeta e botóns
    for (const s of [-1, 1]) U.pano(mat, cor, v => s > 0 ? 0.05 + 0.2 * (1 - v) : -1.1, v => s > 0 ? 1.1 : -0.05 - 0.2 * (1 - v), u => 1.545 - 0.05 * sstep(0.55, 0, s > 0 ? u : 1 - u), 1.582, (u, v) => 0.0225 - v * 0.004, { nu: 18, nv: 8, tom: (th, y, u, v) => v > 0.88 ? 0.86 : 1.03 });
    U.pano(mat, cor, 0.95, PI2 - 0.95, 1.542, 1.585, 0.0195, { nu: 26, nv: 4, bordo: 1 }); if (o.tapeta !== 0) { U.pano(mat, cor, -0.085, 0.085, (U.E.metida ? 0.985 : 0.91), 1.535, 0.0125, { nu: 4, nv: 26, tom: () => 0.93 }); for (let k = 0; k < 6; k++) U.boton(0, 1.5 - k * 0.083, 0.0145, o.corBoton || '#f4efe4', 0.0062); }
  },
  bufanda(U, mat, cor, o = {}) { const B = U.B, y = 1.566; B.tubo(mat, Array.from({ length: 13 }, (_, i) => { const a = i / 12 * 6.28318530718 + 0.2, p = U.tr(a, y, 0.022); return [p[0], y + 0.006 * Math.sin(a * 2) - 0.012 * Math.cos(a), p[2], 0.021, 0.023]; }), pesoTronco(1.55), cor, { seg: 12, sub: 2, ref: [0, 1, 0], mod: (th, v) => 0.003 * Math.sin(th * 4 + v * 20), tom: (th, v) => 0.9 + 0.12 * Math.sin(th * 4 + v * 20) });
    if (o.cabos !== 0) for (const [a, l] of [[0.2, o.cabos || 0.26], [-0.05, (o.cabos || 0.26) * 0.8]]) U.cintaS(mat, cor, [[a, 1.56], [a + 0.05, 1.5], [a + 0.08, 1.53 - l]], 0.03, 0.026, 0.008); },
  /* mochila: caixa mol ás costas e dúas correas */
  mochila(U, cor, cor2, w, h, f, y = 1.28) { const B = U.B, z = U.tr(Math.PI, y)[2] - f * 0.5 - 0.012, W = [[OSO.torso, 1]];
    B.tubo('tea', [[0, y - h / 2, z, w * 0.42, f * 0.42], [0, y - h * 0.42, z, w * 0.5, f * 0.52], [0, y - h * 0.1, z, w * 0.51, f * 0.55], [0, y + h * 0.3, z, w * 0.48, f * 0.5], [0, y + h * 0.47, z, w * 0.38, f * 0.4]], W, cor, { seg: 24, sub: 3, e: 4, tapa: 3, tom: (th, v) => 0.9 + 0.1 * Math.sin(v * 9) });
    B.tubo('tea', [[0, y - h * 0.32, z - f * 0.55, w * 0.33, f * 0.16], [0, y - h * 0.05, z - f * 0.57, w * 0.35, f * 0.2], [0, y + h * 0.04, z - f * 0.55, w * 0.33, f * 0.14]], W, cor, { seg: 16, sub: 2, e: 4, tapa: 3, tom: () => 0.82 }); B.tubo('tea', [[0, y + h * 0.27, z - 0.004, w * 0.5, f * 0.56], [0, y + h * 0.4, z, w * 0.485, f * 0.54], [0, y + h * 0.5, z, w * 0.36, f * 0.4]], W, cor, { seg: 24, sub: 2, e: 4, tapa: 2, tom: () => 0.76 });
    for (const s of [-1, 1]) U.cintaS('tea', cor2, [[s * 2.5, 1.53], [s * 1.9, 1.565], [s * 1.0, 1.555], [s * 0.66, 1.48], [s * 0.72, 1.32], [s * 1.15, 1.17], [s * 1.9, 1.12]], 0.021, 0.03, 0.007); },
};

/* ==========================================================
   A XENTE VISTA DE LONXE: as mesmas formas, por pezas soltas e con poucos triángulos
   ========================================================== */
function corpoLonxe() {
  const E = {}, tr = facerTronco(E), g = {}, W = [[0, 1]];
  const peza = (k, o, f) => { const B = new Talle(0.4); f(B); const x = B.remata(), t = x.userData.ton; for (const a of ['skinIndex', 'skinWeight']) x.deleteAttribute(a); x.clearGroups(); x.translate(-OSO_XUNTA[o][0], -OSO_XUNTA[o][1], -OSO_XUNTA[o][2]); x.setAttribute('color', new THREE.BufferAttribute(t, 3)); x.userData = {}; g[k] = x; };
  const tronco = (B, y0, y1, n, off) => B.rella('m', 12, n, (u, v) => { const y = lerp(y0, y1, v); return [...tr(u * 6.28318530718, y, off + 0.018 * gau(y - 1.44, 0.075)), W, 'm', 1 - 0.2 * gau(y - 0.98, 0.05)]; }, { pecha: true });
  peza('torso', OSO.torso, B => tronco(B, 0.92, 1.585, 7, 0.013)); peza('hips', OSO.cadeira, B => tronco(B, 0.8, 1.0, 3, 0.004));
  const H = facerTesta({}), K = 1.1;
  peza('head', OSO.testa, B => {
    B.rella('m', 16, 10, (u, v) => { const t = u * 2 - 1, az = Math.PI * (0.5 * t + 0.5 * t ** 3), el = lerp(-1.5708, 1.5708, v), D = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)], r = H.R(...D) * K; return [D[0] * r, 1.742 + D[1] * r, 0.01 + D[2] * r, W, 'm']; }, { pecha: true });
    B.tubo('m', [[0, 1.52, 0, 0.056, 0.058], [0, 1.68, 0.002, 0.05, 0.054]], W, 'm', { seg: 16, sub: 1, tom: () => 0.82 });
    for (const s of [-1, 1]) { const z = H.surf(H.eX, H.eY) + 0.006; B.bola('m', s * H.eX * K, 1.742 + H.eY * K, 0.01 + z * K, 0.012, 0.0115, 0.006, W, 'm', { seg: 10, tom: () => 0.05 }); B.tubo('m', [[s * 0.017, 1.742 + 0.042, 0.01 + (H.surf(0.016, 0.038) + 0.007) * K, 0.0045, 0.0045], [s * 0.062, 1.742 + 0.043, 0.01 + (H.surf(0.056, 0.038) + 0.007) * K, 0.0035, 0.0035]], W, 'm', { seg: 8, sub: 1, ref: [0, 1, 0], tapa: 3, tom: () => 0.12 }); B.bola('m', s * 0.108, 1.738, 0.003, 0.012, 0.03, 0.019, W, 'm', { seg: 8 }); }
    B.tubo('m', [[-0.026, 1.67, 0.01 + (H.surf(-0.024, -0.065) + 0.004) * K, 0.004, 0.004], [0, 1.6675, 0.01 + (H.surf(0, -0.066) + 0.004) * K, 0.0055, 0.005], [0.026, 1.67, 0.01 + (H.surf(0.024, -0.065) + 0.004) * K, 0.004, 0.004]], W, 'm', { seg: 8, sub: 1, ref: [0, 1, 0], tapa: 3, tom: () => [0.5, 0.28, 0.27] });
  });
  peza('hair', OSO.testa, B => B.rella('m', 16, 7, (u, v) => { const az = (u - 0.5) * 6.28318530718, el = lerp(-0.9, 1.5708, v), D = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)], h = taboa(LINA.curto, Math.abs(az)), m = sstep(h - 0.12, h + 0.12, el), r = (H.base(...D) - 0.012 * (1 - m) + 0.014 * m) * K; return [D[0] * r, 1.742 + D[1] * r, 0.01 + D[2] * r, W, 'm', 0.85 + 0.15 * Math.sin(az * 9)]; }, { pecha: true }));
  // o brazo serve para os dous lados, así que vai recto
  peza('uarm', OSO.brazo[1], B => B.tubo('m', [[0.235, 1.505, -0.002, 0.05, 0.052], [0.235, 1.475, -0.002, 0.06, 0.063], [0.235, 1.42, 0, 0.0585, 0.061], [0.235, 1.33, 0, 0.054, 0.055], [0.235, 1.21, 0, 0.047, 0.048]], W, 'm', { seg: 16, sub: 2, tapa: 3 }));
  peza('farm', OSO.antebrazo[1], B => B.tubo('m', [[0.235, 1.25, 0, 0.046, 0.047], [0.235, 1.14, 0, 0.044, 0.045], [0.235, 0.985, 0.003, 0.034, 0.035]], W, 'm', { seg: 14, sub: 2, tapa: 3 }));
  peza('man', OSO.antebrazo[1], B => { B.tubo('m', [[0.235, 0.995, 0.003, 0.02, 0.025], [0.235, 0.94, 0.006, 0.018, 0.04], [0.235, 0.89, 0.006, 0.013, 0.036], [0.235, 0.845, 0.005, 0.009, 0.026]], W, 'm', { seg: 12, sub: 2, tapa: 3 }); B.tubo('m', [[0.235, 0.965, 0.03, 0.011, 0.011], [0.235, 0.915, 0.055, 0.009, 0.009]], W, 'm', { seg: 8, sub: 1, tapa: 3 }); });
  peza('thigh', OSO.coxa[1], B => B.tubo('m', [[0.092, 0.95, -0.004, 0.08, 0.1], [0.095, 0.8, 0, 0.08, 0.09], [0.099, 0.62, 0.006, 0.07, 0.075], [0.1, 0.46, 0.004, 0.062, 0.066]], W, 'm', { seg: 16, sub: 2, tapa: 3, tom: (th, v) => 1 - 0.2 * v * 0 }));
  peza('shin', OSO.perna[1], B => B.tubo('m', [[0.1, 0.52, 0.004, 0.062, 0.066], [0.1, 0.36, -0.004, 0.06, 0.066], [0.1, 0.2, -0.005, 0.053, 0.058], [0.1, 0.065, -0.002, 0.053, 0.059]], W, 'm', { seg: 16, sub: 2, tapa: 3 }));
  peza('shoe', OSO.pe[1], B => { B.tubo('m', [[0.1, 0.045, -0.07, 0.034, 0.036], [0.1, 0.054, -0.02, 0.041, 0.05], [0.1, 0.044, 0.08, 0.047, 0.036], [0.1, 0.028, 0.17, 0.03, 0.02]], W, 'm', { seg: 14, sub: 2, tapa: 3, ref: [0, 1, 0] }); });
  return g;
}
