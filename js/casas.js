'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Casas sen foto de referencia
   Cada casa do Catastro que non ten fachada propia (fachadas.js, centro.js...)
   móntase con pezas: unha por van e por andar, tiradas dunha soa lámina (atlas).
   - casasLamina(): debuxa as pezas (fiestras, galerías, portas, tendas...).
   - casaDeseno():  escolle familia, cores e reparto segundo o ano do Catastro, a
     altura e as fachadas con foto que haxa preto (CASAS.refs): colle o seu aire
     e varía cores e composición, sen repetilas.
   - casaParede():  monta unha parede, co relevo (balcóns, galerías, cornixas) nas que dan á rúa.
   Nada disto gasta tiradas de R(): todo sae dunha semente fixa por casa.
   ========================================================== */
const CASAS = {
  uv: {}, N: 12, A: 3, U: 3.1, B: 3.6,      // pezas por lado da lámina; ancho, alto de andar e alto do baixo (metros)
  // cores das contras, portas e toldos (o índice viaxa na parte enteira da coordenada v)
  acentos: ['#5a3823', '#2f4b39', '#5e2a25', '#33475e', '#d9d6cb', '#3a3d40', '#8a6a3c', '#5f7f8c'],
  // aire das fachadas con foto: centro, raio, familias e cores de parede das que se parte
  refs: [
    { p: [-40, 290], r: 270, f: ['soar', 'encalada', 'soar', 'encalada', 'eclectica'], c: ['#cfc8b6', '#c4a873', '#bd9279', '#c39a55', '#8fa2ab', '#a3ad93'] },   // Cardeal, Praza de España, Comercio
    { p: [-172, 465], r: 170, f: ['eclectica', 'bloque', 'encalada', 'soar'], c: ['#b98e7a', '#d3cfc3', '#c2ab88', '#a9785f'] },                                   // Cardeal 38, 40 e 44
    { p: [450, -540], r: 190, f: ['encalada', 'eclectica', 'bloque', 'sesenta'], c: ['#9c3a34', '#cbb98a', '#d8c6a4', '#8f8d50', '#c9c4b8', '#cda873'] },          // Doutor Casares e estación
    { p: [670, -590], r: 190, f: ['bloque', 'eclectica', 'ladrillo', 'sesenta', 'soar'], c: ['#565b60', '#b4c8b8', '#d6d4cc', '#aca593', '#c7b591'] },            // Rúa da Coruña
    { p: [480, -130], r: 170, f: ['bloque', 'ladrillo', 'sesenta', 'encalada'], c: ['#cbbf9f', '#b9b3a4', '#c49a6a', '#d5d0c2'] },                                // San Pedro
    { p: [-530, 935], r: 230, f: ['sesenta', 'encalada', 'soar', 'bloque'], c: ['#cdc8bb', '#bfb294', '#d0cdc3', '#b19f7c', '#c4b9a6'] },                         // Praza de Carude e Duquesa de Alba
    { p: [-200, 145], r: 150, f: ['soar', 'encalada', 'cachote', 'encalada'], c: ['#d2c39b', '#cfcabd', '#b8574a', '#c9b48a'] },                                 // Ponte Vella e Santa Clara
    { p: [90, -75], r: 150, f: ['soar', 'moderna', 'encalada', 'bloque'], c: ['#9c4a38', '#d2c7ae', '#bdb6a6', '#c8ae86'] },                                    // Daviña Rey
    { p: [60, 120], r: 190, f: ['cachote', 'encalada', 'soar', 'cachote'], c: ['#cbc4b2', '#bfa77c', '#b99a80', '#a8a08c'] },                                   // muralla, Gaibor e A Régoa
    { p: [-470, 45], r: 420, en: (x, z) => enAbeledos(x, z), f: ['encalada', 'cachote', 'encalada', 'soar', 'sesenta'], c: ['#d0ccc2', '#c9bda6', '#bfa98a', '#c2baa9', '#c79a80'] },      // Abeledos
  ],
  mat: null, ferro: null, leve: false,      // leve (móbil): sen os remates pequenos e con menos pezas nas paredes que non dan á rúa
};
/* core.js xa pasa a lineal as cores escritas en hexadecimal */
const casaCor = (() => { const m = new Map(); return h => { let c = m.get(h); if (!c) m.set(h, c = new THREE.Color(h)); return c; }; })();

/* ---------- lámina de pezas ---------- */
function casasLamina(Q) {
  if (CASAS.mat) return; CASAS.leve = Q === 'low';
  const max = typeof renderer !== 'undefined' && renderer ? renderer.capabilities.maxTextureSize : 4096;
  const N = Math.min(max, Q === 'low' || MEM.ios ? 2048 : Q === 'med' ? 3072 : 4096), n = CASAS.N, q = Math.floor(N / n), M = Math.round(q * 0.03), W = CASAS.A;
  // x: cor; d: datos (R luz de noite, G zona que colle a cor de acento, B parede que colle a cor da casa), a metade de resolución
  const c = cnv(N, N), dc = cnv(N / 2, N / 2), x = c.getContext('2d'), d = dc.getContext('2d'); d.fillStyle = '#000'; d.fillRect(0, 0, N, N);
  let s = 20261226; const az = () => (s = (s * 16807) % 2147483647) / 2147483647, sc = l => l[Math.floor(az() * l.length)];
  const DATO = { p: '#0000ff', n: '#000', a: '#00ff00' };
  let cel = 0, H = 0;
  // rectángulo en metros; k: 'p' parede, 'a' acento, 'n' cor propia, 'v' vidro que se acende, sen k: sombra ou brillo por riba
  const R_ = (a, b, w, h, col, k) => { x.fillStyle = col; x.fillRect(a, b, w, h); if (k) { d.fillStyle = k === 'v' ? `rgb(${190 + az() * 65 | 0},0,0)` : DATO[k]; d.fillRect(a, b, w, h); } };
  const gra = (k, f) => { for (let i = 0; i < k; i++) { x.fillStyle = `rgba(${az() < 0.5 ? '255,252,244' : '30,24,14'},${az() * f})`; const t = 0.02 + az() * 0.04; x.fillRect(az() * W, az() * H, t, t); } };
  // paredes que casan pola esquerda e pola dereita (as xuntas repítense cada W metros)
  const xuntas = {}, MURO = {
    cal() { R_(-0.3, -0.3, W + 0.6, H + 0.6, '#e6e3dc', 'p'); gra(420, 0.05); for (let i = 0; i < 7; i++) R_(az() * W, az() * H * 0.6, 0.05 + az() * 0.2, 0.5 + az() * 1.4, `rgba(70,62,46,${az() * 0.05})`); },
    pedra() { sillares('pedra', H > 3.3 ? 8 : 7, 0.45, 0.95, 38); },
    cachote() { sillares('cachote', H > 3.3 ? 15 : 13, 0.2, 0.6, 62); },
    ladrillo() { R_(-0.3, -0.3, W + 0.6, H + 0.6, '#c9c0b4', 'p'); const f = Math.round(H / 0.1), a = H / f; for (let r = 0; r < f; r++) for (let i = -1; i < 13; i++) { const v = 205 + (Math.sin(r * 12.9 + ((i + 12) % 12) * 78.2) * 24); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i * 0.25 + (r % 2) * 0.125, r * a, 0.235, a - 0.015); } },
    azulexo() { R_(-0.3, -0.3, W + 0.6, H + 0.6, '#e9e8e3', 'p'); for (let r = 0; r < 16; r++) for (let i = 0; i < 15; i++) { const v = 222 + Math.sin(r * 7.7 + i * 31.1) * 12; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i * 0.2 + 0.01, r * H / 16 + 0.01, 0.185, H / 16 - 0.018); } R_(0, H * 0.45, W, 0.02, 'rgba(255,255,255,.3)'); },
    chapa() { R_(-0.3, -0.3, W + 0.6, H + 0.6, '#d2d4d5', 'p'); for (let u = 0; u < W; u += 0.2) { R_(u, -0.3, 0.05, H + 0.6, 'rgba(0,0,0,.2)'); R_(u + 0.07, -0.3, 0.04, H + 0.6, 'rgba(255,255,255,.3)'); } for (let i = 0; i < 6; i++) R_(az() * W, 0, 0.1, 0.4 + az(), `rgba(120,70,30,${az() * 0.12})`); },
    bloque() { R_(-0.3, -0.3, W + 0.6, H + 0.6, '#aaa69c', 'p'); for (let r = 0; r < 18; r++) for (let i = -1; i < 8; i++) { const v = 196 + Math.sin(r * 9.1 + ((i + 7.5) % 7.5) * 5.3) * 10; x.fillStyle = `rgb(${v},${v - 2},${v - 6})`; x.fillRect(i * 0.4 + (r % 2) * 0.2 + 0.01, r * H / 18, 0.385, H / 18 - 0.02); } },
  };
  function sillares(nome, f, w0, w1, amp) {
    const g = nome === 'cachote', k = nome + f; let X = xuntas[k];
    if (!X) { X = xuntas[k] = []; for (let r = 0; r < f; r++) { const L = [], d0 = az() * W; let u = 0; while (u < W - 0.01) { let w = w0 + az() * (w1 - w0); if (u + w > W - w0) w = W - u; L.push([u + d0, w, (az() - 0.5) * amp, az()]); u += w; } X.push(L); } }
    R_(-0.3, -0.3, W + 0.6, H + 0.6, g ? '#8d877a' : '#97907f', 'p'); const a = H / f, j = g ? 0.03 : 0.018;
    X.forEach((L, r) => { for (const [u, w, v, t] of L) for (const o of [-W, 0, W]) { if (u + o > W + 0.3 || u + o + w < -0.3) continue; const b = 208 + v; x.fillStyle = `rgb(${b + t * 8},${b},${b - t * 12})`;
      if (g) { x.beginPath(); const y = r * a + j / 2, h = a - j, e = 0.05; x.moveTo(u + o + e, y); x.lineTo(u + o + w - j - e * t, y + 0.01 * t); x.lineTo(u + o + w - j, y + h * 0.6); x.lineTo(u + o + w - j - e, y + h); x.lineTo(u + o + e * t, y + h); x.lineTo(u + o, y + h * 0.4); x.closePath(); x.fill(); }
      else { x.fillRect(u + o, r * a, w - j, a - j); R_(u + o, r * a + a - j - 0.02, w - j, 0.02, 'rgba(255,255,255,.22)'); R_(u + o, r * a, w - j, 0.025, 'rgba(20,15,8,.16)'); } } });
    gra(g ? 500 : 420, 0.12);
  }
  // ---- elementos ----
  const GR = '#b3aa97', cerco = (a, b, w, h, g = 0.17, col = GR) => { R_(a - g, b - 0.13, w + 2 * g, h + g + 0.13, col, 'n'); R_(a - g - 0.06, b - 0.15, w + 2 * g + 0.12, 0.1, '#c3bba9', 'n'); R_(a - g - 0.06, b - 0.19, w + 2 * g + 0.12, 0.04, 'rgba(20,15,8,.4)'); R_(a - g, b + h + g, w + 2 * g, 0.03, 'rgba(255,255,255,.3)'); R_(a - g - 0.03, b, 0.03, h + g, 'rgba(20,15,8,.22)'); for (let v = b + 0.4; v < b + h; v += 0.45) { R_(a - g, v, g, 0.018, 'rgba(40,32,20,.3)'); R_(a + w, v, g, 0.018, 'rgba(40,32,20,.3)'); } };
  // vidro con carpintaría: fol follas, ban travesas, per parte tapada pola persiana
  const vidro = (a, b, w, h, { col = '#eeebe2', kc = 'n', fol = 2, ban = 1, per = 0, zoc = 0, cort = az() < 0.6, g = 0.055 } = {}) => {
    R_(a, b, w, h, col, kc); const gr = x.createLinearGradient(a, b, a + w * 0.5, b + h); gr.addColorStop(0, '#59697a'); gr.addColorStop(0.45, '#2a343b'); gr.addColorStop(1, '#7d93a1');
    R_(a + g, b + g + zoc, w - 2 * g, h - 2 * g - zoc, gr, 'v');
    if (cort) { const t = sc(['rgba(238,231,214,.55)', 'rgba(222,222,218,.5)', 'rgba(214,196,166,.45)']); for (const u of [a + g, a + w - g - w * 0.22]) { R_(u, b + g + zoc, w * 0.22, h - 2 * g - zoc, t); for (let j = 1; j < 4; j++) R_(u + w * 0.055 * j, b + g + zoc, 0.012, h - 2 * g - zoc, 'rgba(60,50,30,.18)'); } }
    x.fillStyle = 'rgba(255,255,255,.1)'; x.beginPath(); x.moveTo(a + w * 0.2, b + zoc + g); x.lineTo(a + w * 0.45, b + zoc + g); x.lineTo(a + w * 0.8, b + h - g); x.lineTo(a + w * 0.55, b + h - g); x.fill();
    for (let k = 1; k < fol; k++) R_(a + w * k / fol - 0.04, b, 0.08, h, col, kc); for (let k = 1; k <= ban; k++) R_(a, b + zoc + (h - zoc) * k / (ban + 1) - 0.02, w, 0.04, col, kc);
    if (per) { const t = h * per; R_(a + 0.03, b + h - t, w - 0.06, t, '#d6d2c6', 'n'); for (let v = b + h - t; v < b + h; v += 0.075) R_(a + 0.03, v, w - 0.06, 0.016, 'rgba(0,0,0,.24)'); }
    R_(a, b + h - 0.1, w, 0.1, 'rgba(10,10,12,.35)'); R_(a, b, 0.05, h, 'rgba(10,10,12,.22)'); };
  const contra = (a, b, w, h) => { R_(a, b, w, h, '#e2e2e2', 'a'); for (let v = b + 0.08; v < b + h - 0.06; v += 0.075) R_(a + 0.05, v, w - 0.1, 0.022, 'rgba(0,0,0,.34)'); R_(a, b, w, 0.03, 'rgba(0,0,0,.3)'); R_(a + w, b - 0.02, 0.03, h, 'rgba(0,0,0,.3)'); };
  const cunha = (b, k = 0.32) => { const gr = x.createLinearGradient(0, b, 0, b - 0.7); gr.addColorStop(0, `rgba(25,20,12,${k})`); gr.addColorStop(1, 'rgba(25,20,12,0)'); x.fillStyle = gr; x.fillRect(-0.3, b - 0.7, W + 0.6, 0.7); };
  // ---- pezas ----
  const peza = (nome, alto, muro, f) => {
    const i = cel % n, j = Math.floor(cel / n); if (cel++ >= n * n) throw new Error('lámina de casas chea'); H = alto;
    const X0 = i * q, Y0 = j * q, w = q - 2 * M, sx = w / W, sy = w / alto;
    for (const [k, z] of [[x, 1], [d, 0.5]]) { k.save(); k.beginPath(); k.rect(X0 * z, Y0 * z, q * z, q * z); k.clip(); k.setTransform(sx * z, 0, 0, -sy * z, (X0 + M) * z, (Y0 + q - M) * z); }
    if (muro) MURO[muro](); if (f) f(); x.restore(); d.restore();
    CASAS.uv[nome] = [(X0 + M) / N, 1 - (Y0 + q - M) / N, w / N, alto]; };
  const U = CASAS.U, B = CASAS.B, C = W / 2, MAD = '#5d3d26', BR = '#eeebe2';
  const varios = (nome, muros, v, f) => { for (const m of muros) for (let k = 0; k < v; k++) peza(`${m}.${nome}.${k}`, U, m, () => f(k, m)); };
  varios('fiestra', ['cal', 'pedra', 'cachote'], 2, (k, m) => { cerco(C - 0.52, 0.85, 1.04, 1.5); vidro(C - 0.52, 0.85, 1.04, 1.5, { col: k ? MAD : BR, ban: k ? 1 : 2, per: k && m === 'cal' ? 0.45 : 0 }); });
  varios('contras', ['cal', 'pedra', 'cachote'], 1, () => { cerco(C - 0.5, 0.8, 1, 1.55, 0.13); vidro(C - 0.5, 0.8, 1, 1.55, { ban: 2 }); contra(C - 1.12, 0.78, 0.55, 1.6); contra(C + 0.57, 0.78, 0.55, 1.6); });
  varios('balcon', ['cal', 'pedra'], 2, k => { cerco(C - 0.55, 0.12, 1.1, 2.3, 0.2); vidro(C - 0.55, 0.05, 1.1, 2.35, { col: k ? BR : MAD, ban: 3, zoc: 0.5 }); if (k) { contra(C - 1.27, 0.08, 0.5, 2.3); contra(C + 0.77, 0.08, 0.5, 2.3); } });
  varios('arco', ['cal', 'pedra'], 1, () => { const r = 0.55, f = (g, k, col, dat) => { for (const [z, t] of [[k, col], [d, dat]]) { z.fillStyle = t; z.beginPath(); z.moveTo(C - r - g, 0.1 - g * 0.6); z.lineTo(C - r - g, 1.75); z.arc(C, 1.75, r + g, Math.PI, 0, true); z.lineTo(C + r + g, 0.1 - g * 0.6); z.fill(); } };
    f(0.2, x, GR, '#000'); f(0, x, BR, '#000'); f(-0.06, x, '#3b4850', '#e00000'); R_(C - 0.03, 0.1, 0.06, 2.2, BR, 'n'); for (const v of [0.5, 1.1, 1.7]) R_(C - r, v, 2 * r, 0.05, BR, 'n'); R_(C - r, 0.05, 2 * r, 0.45, BR, 'n'); R_(C - 0.09, 2.28, 0.18, 0.3, '#c3bba9', 'n'); });
  varios('dobre', ['cal', 'pedra'], 1, () => { for (const u of [C - 0.72, C + 0.72]) { cerco(u - 0.36, 0.85, 0.72, 1.5, 0.13); vidro(u - 0.36, 0.85, 0.72, 1.5, { ban: 2, fol: 1 }); } });
  varios('moldura', ['cal'], 2, k => { cerco(C - 0.52, 0.5, 1.04, 1.8, 0.2, '#e2ddcf'); if (k) { x.fillStyle = '#e2ddcf'; d.fillStyle = '#000'; for (const z of [x, d]) { z.beginPath(); z.moveTo(C - 0.95, 2.56); z.lineTo(C, 2.95); z.lineTo(C + 0.95, 2.56); z.fill(); } } R_(C - 0.9, 2.48, 1.8, 0.12, '#ece7da', 'n'); R_(C - 0.9, 2.44, 1.8, 0.04, 'rgba(20,15,8,.4)'); R_(C - 0.7, 0.12, 1.4, 0.22, 'rgba(0,0,0,.07)'); vidro(C - 0.52, 0.5, 1.04, 1.8, { ban: 3, per: k ? 0 : 0.3 }); });
  varios('persiana', ['cal', 'ladrillo', 'azulexo'], 3, k => { const w = k === 2 ? 1.2 : 1.7, per = [0.22, 0.62, 1][k]; R_(C - w / 2 - 0.07, 0.83, w + 0.14, 1.5, '#d9d5ca', 'n'); vidro(C - w / 2, 0.9, w, 1.35, { col: k === 1 ? '#8d8f90' : '#f0eee8', per }); R_(C - w / 2 - 0.12, 0.76, w + 0.24, 0.09, '#c9c4b7', 'n'); R_(C - w / 2 - 0.12, 0.7, w + 0.24, 0.06, 'rgba(20,15,8,.35)'); });
  varios('terraza', ['cal', 'ladrillo'], 1, () => { R_(0.22, 0, W - 0.44, U - 0.42, '#77736a', 'n'); cunha(U - 0.42, 0.55); R_(0.22, 0, 0.25, U - 0.42, 'rgba(10,10,10,.3)'); vidro(0.55, 0.05, 1.25, 2.2, { fol: 2, ban: 0, per: 0.25 }); vidro(2, 0.9, 0.6, 1.3, { fol: 1, ban: 0 }); });
  varios('banda', ['cal', 'pedra'], 2, k => { const w = k ? 1.35 : 2.3; R_(C - w / 2 - 0.05, 0.55, w + 0.1, 1.8, '#33373a', 'n'); vidro(C - w / 2, 0.6, w, 1.7, { col: '#2c3033', fol: k ? 1 : 3, ban: 0, cort: k > 0, g: 0.045 }); if (!k) R_(C + w / 6, 0.6, w / 3, 1.7, '#9a7350', 'n'); });
  varios('pequena', ['cal', 'cachote', 'ladrillo'], 1, () => { cerco(C - 0.32, 1.15, 0.64, 0.85, 0.09); vidro(C - 0.32, 1.15, 0.64, 0.85, { fol: 1, ban: 0 }); });
  varios('cego', ['cal', 'pedra', 'cachote', 'ladrillo', 'azulexo', 'chapa', 'bloque'], 1, () => {});
  // galerías: enchen o van enteiro para que poidan ir seguidas
  const galeria = (k, fol, kc) => { R_(-0.3, -0.3, W + 0.6, H + 0.6, kc === 'a' ? '#e6e6e6' : BR, kc); const p = W / fol; for (let i = 0; i < fol; i++) { R_(i * p + 0.08, 0.16, p - 0.16, 0.5, 'rgba(0,0,0,.09)'); R_(i * p + 0.08, 0.63, p - 0.16, 0.03, 'rgba(0,0,0,.28)'); vidro(i * p + 0.04, 0.78, p - 0.08, 1.5, { col: kc === 'a' ? '#e6e6e6' : '#f3f1ea', kc, fol: 1, ban: k ? 1 : 2, cort: az() < 0.4, per: k === 2 && i % 3 === 1 ? 0.5 : 0 }); vidro(i * p + 0.04, 2.34, p - 0.08, 0.42, { col: kc === 'a' ? '#e6e6e6' : '#f3f1ea', kc, fol: k ? 1 : 2, ban: 0, cort: false }); } R_(-0.3, 0, W + 0.6, 0.08, 'rgba(20,15,8,.3)'); R_(-0.3, U - 0.24, W + 0.6, 0.04, 'rgba(20,15,8,.3)'); };
  peza('galeria.0', U, null, () => galeria(0, 4, 'n')); peza('galeria.1', U, null, () => galeria(1, 3, 'n')); peza('galeria.2', U, null, () => galeria(2, 3, 'n')); peza('galeria.3', U, null, () => galeria(0, 4, 'a'));
  // ---- baixos (3,6 m) ----
  const zoc = (m, h = 0.75) => { if (m === 'cal' || m === 'ladrillo') { R_(-0.3, -0.3, W + 0.6, h + 0.3, '#958e80', 'n'); for (let u = 0.02; u < W; u += 1) R_(u, 0, 0.02, h, 'rgba(30,25,15,.4)'); R_(-0.3, h, W + 0.6, 0.04, 'rgba(255,255,255,.25)'); } R_(-0.3, 0, W + 0.6, 0.25, 'rgba(30,28,18,.2)'); };
  const baixo = (nome, muros, f) => { for (const m of muros) peza(`${m}.${nome}`, B, m, () => { zoc(m); f(m); cunha(B, 0.22); }); };
  const folla = (a, w, h, t) => { R_(a, 0, w, h, '#dedede', 'a'); if (t) { vidro(a + 0.1, h - 0.6, w - 0.2, 0.5, { fol: t, ban: 0, cort: false, col: '#8d8a82' }); h -= 0.62; } const k = w > 1.2 ? 2 : 1, p = w / k; for (let i = 0; i < k; i++) { for (const [v0, v1] of [[0.15, 0.85], [1, h - 0.15]]) { R_(a + i * p + 0.1, v0, p - 0.2, v1 - v0, 'rgba(0,0,0,.2)'); R_(a + i * p + 0.13, v0 + 0.03, p - 0.23, v1 - v0 - 0.03, 'rgba(255,255,255,.13)'); } R_(a + i * p, 0, 0.025, h, 'rgba(0,0,0,.4)'); } R_(a + w * (k > 1 ? 0.56 : 0.84), 1.02, 0.06, 0.12, '#c9a54a', 'n'); };
  baixo('porta.0', ['cal', 'pedra', 'cachote', 'ladrillo'], () => { cerco(C - 0.55, 0.13, 1.1, 2.45, 0.2); folla(C - 0.55, 1.1, 2.58, 1); R_(C - 0.8, -0.1, 1.6, 0.2, '#a8a08f', 'n'); });
  baixo('porta.1', ['cal', 'pedra'], () => { cerco(C - 0.8, 0.13, 1.6, 2.55, 0.18); folla(C - 0.8, 1.6, 2.68, 2); R_(C - 1, -0.1, 2, 0.2, '#a8a08f', 'n'); });
  baixo('portal', ['cal', 'pedra', 'ladrillo'], () => { R_(C - 1, 0, 2, 2.75, '#3b3f42', 'n'); vidro(C - 0.92, 0, 1.84, 2.65, { col: '#4a4e50', fol: 2, ban: 0, zoc: 0.12, cort: false }); R_(C + 0.05, 0.9, 0.05, 0.5, '#d6d6d2', 'n'); R_(C - 1.12, 2.75, 2.24, 0.16, '#d2cec3', 'n'); R_(C + 1.1, 1.3, 0.2, 0.35, '#8c9094', 'n'); });
  baixo('reixa', ['cal', 'pedra', 'cachote', 'ladrillo'], m => { const h = m === 'cachote' ? 0.95 : 1.35, w = m === 'cachote' ? 0.8 : 1.05; cerco(C - w / 2, 1.05, w, h, 0.15); vidro(C - w / 2, 1.05, w, h, { col: MAD, ban: 1 }); for (let u = C - w / 2 + 0.08; u < C + w / 2; u += 0.13) R_(u, 1, 0.025, h + 0.08, '#1d1e20', 'n'); for (const v of [1.2, 1.05 + h - 0.15]) R_(C - w / 2 - 0.04, v, w + 0.08, 0.03, '#1d1e20', 'n'); });
  baixo('fiestra', ['cal', 'ladrillo'], () => { R_(C - 0.87, 0.93, 1.74, 1.5, '#d9d5ca', 'n'); vidro(C - 0.8, 1, 1.6, 1.35, { per: 0.35 }); R_(C - 0.95, 0.86, 1.9, 0.09, '#c9c4b7', 'n'); });
  baixo('garaxe', ['cal', 'ladrillo'], () => { R_(C - 1.32, 0, 2.64, 2.6, '#cfcabd', 'n'); R_(C - 1.22, 0, 2.44, 2.5, '#d8d8d8', 'a'); for (let v = 0.25; v < 2.5; v += 0.25) { R_(C - 1.22, v, 2.44, 0.03, 'rgba(0,0,0,.3)'); R_(C - 1.22, v + 0.03, 2.44, 0.02, 'rgba(255,255,255,.2)'); } R_(C - 1.22, 2.35, 2.44, 0.15, 'rgba(0,0,0,.35)'); });
  baixo('portalon', ['pedra', 'cachote'], m => { const w = 2.3, r = w / 2; for (const [g, col, dat] of [[0.24, GR, '#000'], [0, '#d4d4d4', '#00ff00']]) for (const [z, t] of [[x, col], [d, dat]]) { z.fillStyle = t; z.beginPath(); if (m === 'pedra') { z.moveTo(C - r - g, 0); z.lineTo(C - r - g, 1.75); z.ellipse(C, 1.75, r + g, 0.95 + g, 0, Math.PI, 0, true); z.lineTo(C + r + g, 0); } else z.rect(C - r - g, 0, w + 2 * g, 2.45 + g); z.fill(); }
    x.save(); x.beginPath(); if (m === 'pedra') { x.moveTo(C - r, 0); x.lineTo(C - r, 1.75); x.ellipse(C, 1.75, r, 0.95, 0, Math.PI, 0, true); x.lineTo(C + r, 0); } else x.rect(C - r, 0, w, 2.45); x.clip(); for (let u = C - r; u < C + r; u += 0.19) R_(u, 0, 0.022, 2.8, 'rgba(0,0,0,.36)'); for (const v of [0.45, 1.65]) R_(C - r, v, w, 0.12, 'rgba(0,0,0,.2)'); R_(C - 0.015, 0, 0.04, 2.8, 'rgba(0,0,0,.6)'); x.restore(); });
  baixo('cego', ['cal', 'pedra', 'cachote', 'ladrillo'], () => {});
  peza('chapa.portalon', B, 'chapa', () => { R_(0.25, 0, W - 0.5, 3.1, '#d6d6d6', 'a'); for (let v = 0; v < 3.1; v += 0.12) R_(0.25, v, W - 0.5, 0.03, 'rgba(0,0,0,.22)'); R_(0.17, 0, 0.09, 3.2, '#55585a', 'n'); R_(W - 0.26, 0, 0.09, 3.2, '#55585a', 'n'); R_(0.17, 3.1, W - 0.34, 0.1, '#55585a', 'n'); });
  peza('bloque.portalon', B, 'bloque', () => { R_(0.3, 0, W - 0.6, 2.7, '#d0d0d0', 'a'); for (let u = 0.3; u < W - 0.3; u += 0.2) R_(u, 0, 0.025, 2.7, 'rgba(0,0,0,.34)'); R_(C - 0.02, 0, 0.04, 2.7, 'rgba(0,0,0,.6)'); R_(0.2, 2.7, W - 0.4, 0.16, '#8c887d', 'n'); });
  peza('bloque.reixa', B, 'bloque', () => { R_(C - 0.7, 1.7, 1.4, 0.75, '#6a6d6e', 'n'); vidro(C - 0.65, 1.75, 1.3, 0.65, { col: '#6a6d6e', cort: false, fol: 3, ban: 0 }); });
  peza('chapa.xanela', B, 'chapa', () => { vidro(0.2, 2, W - 0.4, 0.9, { col: '#6a6d6e', cort: false, fol: 4, ban: 0 }); });
  // ---- tendas: unha por categoría, de madeira (v) ou de aluminio (m) ----
  const xen = { bar: ['#6b4526', '#2c1c12'], comida: ['#5a6a44', '#28331f'], saude: ['#dfe9e6', '#9fb8b0'], oficina: ['#6f8594', '#27323b'], moda: ['#8a8488', '#2a2a30'], tenda: ['#6b7f8b', '#27323a'] };
  for (const cat of ['bar', 'comida', 'saude', 'oficina', 'moda', 'tenda']) for (const vello of [1, 0]) peza(`tenda.${cat}.${vello ? 'v' : 'm'}`, B, vello ? 'pedra' : 'cal', () => {
    const mc = vello ? '#dcdcdc' : '#a9adb0', km = vello ? 'a' : 'n', a = 0.18, w = W - 0.36, por = 0.95, t = 2.85, b = vello ? 0.55 : 0.18; R_(a - 0.06, 0, w + 0.12, t + 0.1, mc, km);
    const gr = x.createLinearGradient(a, t, a + w, 0); gr.addColorStop(0, xen[cat][1]); gr.addColorStop(0.5, xen[cat][0]); gr.addColorStop(1, xen[cat][1]); R_(a + 0.05, b, w - por - 0.12, t - b - 0.05, gr, 'v'); R_(a + w - por, 0, por - 0.05, t - 0.05, mc, km); R_(a + w - por + 0.1, vello ? 0.8 : 0.1, por - 0.25, vello ? 1.4 : 2.1, gr, 'v'); R_(a + w - por + 0.1, 2.35, por - 0.25, 0.4, gr, 'v');
    const a1 = a + w - por - 0.1, z = (u, v, l, h, col) => R_(u, v, l, h, col);   // xénero do escaparate
    if (cat === 'bar') { z(a + 0.1, 1, 1.4, 0.08, '#c79a5c'); for (let i = 0; i < 9; i++) z(a + 0.15 + i * 0.16, 1.75, 0.07, 0.24 + az() * 0.08, sc(['#7a1f3d', '#355f2e', '#c7a14a', '#d9d2c0'])); z(a + 0.1, 1.7, 1.55, 0.04, '#3a2616'); for (const u of [0.45, 1.15]) { z(a + u, 2.3, 0.02, 0.45, '#222'); z(a + u - 0.1, 2.2, 0.22, 0.13, '#ffd98a'); } }
    if (cat === 'comida') for (const v of [b + 0.1, b + 0.62]) { z(a + 0.12, v, 1.5, 0.12, '#8a6236'); for (let i = 0; i < 11; i++) { x.fillStyle = sc(['#b8372b', '#d6782a', '#e2b830', '#4d8f3a', '#7a3f7d']); x.beginPath(); x.arc(a + 0.2 + i * 0.135, v + 0.17, 0.075, 0, 7); x.fill(); } }
    if (cat === 'saude') { for (const v of [0.8, 1.25, 1.7]) { z(a + 0.12, v, 1.5, 0.03, '#7e918b'); for (let i = 0; i < 8; i++) z(a + 0.18 + i * 0.18, v + 0.03, 0.1, 0.12 + az() * 0.16, sc(['#f4f4f0', '#5fa37e', '#c9d8e2', '#d99a8a'])); } z(a + 0.72, 2.2, 0.14, 0.42, '#1f9a55'); z(a + 0.58, 2.34, 0.42, 0.14, '#1f9a55'); }
    if (cat === 'oficina') { z(a + 0.05, 1.3, w - por - 0.12, 0.28, 'rgba(240,244,246,.55)'); for (const [u, v] of [[0.2, 1.75], [0.72, 1.75], [1.2, 1.75], [0.2, 0.7]]) z(a + u, v, 0.36, 0.45, sc(['#e9e6da', '#cfdce4', '#e3d3b0'])); }
    if (cat === 'moda') for (let i = 0; i < 3; i++) { const u = a + 0.35 + i * 0.5, col = sc(['#a8382f', '#2f4a66', '#c99a2e', '#6d4a7c', '#ded8cb', '#46614a']); z(u - 0.015, b, 0.03, 0.7, '#333'); x.fillStyle = col; x.beginPath(); x.moveTo(u - 0.13, 2); x.lineTo(u + 0.13, 2); x.lineTo(u + 0.1, 1.6); x.lineTo(u + 0.2, 1); x.lineTo(u - 0.2, 1); x.lineTo(u - 0.1, 1.6); x.fill(); x.fillStyle = '#d6bfa6'; x.beginPath(); x.ellipse(u, 2.16, 0.07, 0.1, 0, 0, 7); x.fill(); }
    if (cat === 'tenda') { for (const v of [b + 0.05, 1.2, 1.8]) { z(a + 0.12, v, 1.5, 0.03, '#cbbd9c'); for (let u = 0.15; u < 1.45;) { const l = 0.05 + az() * 0.12; z(a + u, v + 0.03, l, 0.12 + az() * 0.26, sc(['#8f4a3e', '#b3935a', '#4b6877', '#cfc6b0', '#667a58', '#75606c', '#d9d4c6'])); u += l + 0.05; } } }
    x.fillStyle = 'rgba(255,255,255,.13)'; x.beginPath(); x.moveTo(a + 0.5, b); x.lineTo(a + 0.95, b); x.lineTo(a + 1.5, t - 0.06); x.lineTo(a + 1.05, t - 0.06); x.fill(); R_(a + 0.05, t - 0.2, w - 0.1, 0.15, 'rgba(0,0,0,.3)'); R_(a1 - 0.8, b, 0.04, t - b, mc, km);
    if (vello) for (const u of [a + 0.1, a + 0.95]) { R_(u, 0.1, 0.7, 0.35, 'rgba(0,0,0,.18)'); R_(u + 0.03, 0.12, 0.67, 0.3, 'rgba(255,255,255,.1)'); }
    R_(-0.3, 2.98, W + 0.6, 0.5, '#e0e0e0', 'a'); R_(-0.3, 3.44, W + 0.6, 0.04, 'rgba(255,255,255,.35)'); R_(-0.3, 2.94, W + 0.6, 0.05, 'rgba(0,0,0,.45)'); });
  peza('tenda.taller', B, 'cal', () => { R_(0.12, 0, W - 0.24, 2.85, '#c9ccce', 'n'); for (let v = 0; v < 2.85; v += 0.1) R_(0.12, v, W - 0.24, 0.025, 'rgba(0,0,0,.2)'); R_(0.12, 0, W - 0.24, 1.5, '#1b2024', 'v'); R_(0.3, 0, 0.8, 0.9, 'rgba(120,130,140,.35)'); R_(-0.3, 2.98, W + 0.6, 0.5, '#e0e0e0', 'a'); });
  peza('tenda.pechada', B, 'cal', () => { R_(0.15, 0, W - 0.3, 2.85, '#b4b6b6', 'n'); for (let v = 0; v < 2.85; v += 0.1) R_(0.15, v, W - 0.3, 0.025, 'rgba(0,0,0,.22)'); R_(0.9, 1.3, 0.75, 0.5, '#e6d25a', 'n'); x.save(); x.translate(1.27, 1.55); x.scale(0.01, -0.01); x.fillStyle = '#222'; x.font = 'bold 15px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ALÚGASE', 0, 0); x.restore(); R_(-0.3, 2.98, W + 0.6, 0.5, '#8f8b80', 'n'); });
  // rótulos xenéricos: seis tiras por peza
  const LETRAS = ['CAFÉ BAR', 'TAPAS', 'ALIMENTACIÓN', 'FROITERÍA', 'FARMACIA', 'CLÍNICA', 'XESTORÍA', 'SEGUROS', 'MODA', 'PERRUQUERÍA', 'BAZAR', 'AGASALLOS'];
  for (const j of [0, 1]) peza('letras.' + j, 3, null, () => { for (let i = 0; i < 6; i++) { R_(-0.3, i * 0.5, W + 0.6, 0.5, '#e4e4e4', 'a'); x.save(); x.translate(C, i * 0.5 + 0.25); x.scale(0.01, -0.01); x.font = '800 34px "Barlow Condensed", "Arial Narrow", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(0,0,0,.45)'; x.fillText(LETRAS[j * 6 + i], 1.5, 2.5); x.fillStyle = '#fff8e6'; x.fillText(LETRAS[j * 6 + i], 0, 0); x.restore(); d.save(); d.translate(C, i * 0.5 + 0.25); d.scale(0.01, -0.01); d.font = '800 34px "Barlow Condensed", "Arial Narrow", sans-serif'; d.textAlign = 'center'; d.textBaseline = 'middle'; d.fillStyle = '#900000'; d.fillText(LETRAS[j * 6 + i], 0, 0); d.restore(); } });
  // ---- materia lisa: cornixas, lousas de balcón, toldos ----
  peza('liso', 3, null, () => { R_(-0.3, -0.3, 3.6, 3.6, '#e2dfd8', 'p'); gra(500, 0.08); });
  peza('toldo.0', 3, null, () => { R_(-0.3, -0.3, 3.6, 3.6, '#dedede', 'a'); for (let u = 0; u < 3; u += 0.75) R_(u, -0.3, 0.02, 3.6, 'rgba(0,0,0,.18)'); });
  peza('toldo.1', 3, null, () => { R_(-0.3, -0.3, 3.6, 3.6, '#e8e3d4', 'n'); for (let u = 0; u < 3; u += 0.5) R_(u, -0.3, 0.25, 3.6, '#dedede', 'a'); });
  CASAS.celas = cel;

  const map = toTex(c); map.nitida = true; const dat = toTex(dc, true, false); dat.nitida = true; map.anisotropy = dat.anisotropy = Q === 'low' ? 4 : 8;
  const mat = CASAS.mat = nightMat(std({ map, emissiveMap: dat, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.84, vertexColors: true }), 0, 1.1);
  const ac = { value: CASAS.acentos.map(h => casaCor(h)) };
  mat.onBeforeCompile = function (sh, r) {
    THREE.Material.prototype.onBeforeCompile.call(this, sh, r); sh.uniforms.uAcento = ac; sh.uniforms.uLar = LAR.luz;
    // parte enteira de u: a quenda da luz (js/lar.js); parte enteira de v: cor de acento
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uAcento[8]; uniform float uLar[8];')
      .replace('#include <color_fragment>', `vec4 casaD = texture2D( emissiveMap, vUv ); vec3 casaA = uAcento[0]; { float k = floor( vUv.y ); for ( int i = 1; i < 8; i ++ ) if ( abs( float( i ) - k ) < 0.5 ) casaA = uAcento[ i ]; }
  diffuseColor.rgb *= mix( mix( vec3( 1.0 ), vColor, casaD.b ), casaA, casaD.g );`)
      .replace('#include <emissivemap_fragment>', 'float casaL = 0.0; { float k = floor( vUv.x ); for ( int i = 1; i < 8; i ++ ) if ( abs( float( i ) - k ) < 0.5 ) casaL = uLar[ i ]; }\n  totalEmissiveRadiance *= casaD.r * casaL * ( 0.16 + 0.95 * dot( diffuseColor.rgb, vec3( 0.3333 ) ) ) * mix( vec3( 1.0, 0.7, 0.4 ), vec3( 1.0, 0.86, 0.66 ), step( 0.5, fract( floor( vUv.y ) * 0.5 ) ) );');
  };
  mat.customProgramCacheKey = function () { return 'casas' + THREE.Material.prototype.customProgramCacheKey.call(this); };
  // varandas: tres tiras (forxa con volutas, barrotes negros, barrotes brancos)
  { const f = cnv(256, 384), y = f.getContext('2d'); ['#1b1c1e', '#1f2022', '#e2e0d8'].forEach((cor, k) => { y.save(); y.translate(0, k * 128); y.fillStyle = y.strokeStyle = cor; y.fillRect(0, 4, 256, 9); y.fillRect(0, 114, 256, 8); if (!k) y.fillRect(0, 26, 256, 4); for (let i = 0; i < (k ? 10 : 8); i++) y.fillRect(i * 256 / (k ? 10 : 8) + 10, 4, k ? 5 : 4, 116);
      if (!k) { y.lineWidth = 4; for (let i = 0; i < 4; i++) { y.beginPath(); y.arc(i * 64 + 32, 52, 13, 0, 7); y.stroke(); y.beginPath(); y.arc(i * 64 + 24, 92, 9, 0, 5); y.stroke(); y.beginPath(); y.arc(i * 64 + 40, 92, 9, 2, 7); y.stroke(); } } y.restore(); });
    CASAS.ferro = std({ map: toTex(f), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.2 }); }
}

/* ---------- aspecto de cada casa ---------- */
function casaDeseno(b, cx, cz, H, use, chan) {
  const h = k => cenHash(cx, cz, 200 + k), de = (l, k) => l[Math.floor(h(k) * l.length)], ano = b.y || 1965;
  const n = H < 5.5 ? 0 : Math.max(1, Math.round((H - CASAS.B) / 3)), D = { n, h, pisos: [], patr: 'todos', corn: 0.3, imposta: false, esq: false, rail: 0, ww: 2.9, variante: Math.floor(h(1) * 2), mar: '#a79d88', acPorta: Math.floor(h(2) * 4), acento: Math.floor(h(3) * 8), galeria: 0 };
  if (use === 3) return Object.assign(D, { fam: 'nave', muro: h(4) < 0.7 ? 'chapa' : 'bloque', cor: de(['#8f979c', '#b9b6ab', '#7f8f86', '#8a9db0', '#a9a08e', '#c4c2b8', '#9c5f50'], 5), ww: 4.2, corn: 0.12, acento: de([3, 5, 4, 1, 2], 6) });
  if (use === 2) return Object.assign(D, { fam: 'alpendre', muro: h(4) < 0.6 ? 'cachote' : 'bloque', cor: h(4) < 0.6 ? '#94897a' : '#a39f94', ww: 3.4, corn: 0.1, acento: de([0, 6, 1], 6) });
  // familia: polas fachadas con foto que haxa preto, sempre que cadre co ano e coa altura; se non, polo ano
  let R0 = null, best = 0; for (const r of CASAS.refs) { if (r.en && !r.en(cx, cz)) continue; const k = 1 - Math.hypot(cx - r.p[0], cz - r.p[1]) / r.r; if (k > best) { best = k; R0 = r; } }
  const porAno = ano < 1925 ? ['soar', 'cachote', 'encalada', 'encalada'] : ano < 1955 ? ['encalada', 'eclectica', 'soar', 'encalada'] : ano < 1978 ? ['sesenta', 'sesenta', 'ladrillo', 'encalada', 'bloque'] : ano < 2002 ? ['bloque', 'ladrillo', 'bloque', 'sesenta'] : ['moderna', 'bloque', 'moderna'];
  const val = { soar: n <= 4 && ano < 1985, cachote: n <= 2 && ano < 1960, encalada: n <= 3, eclectica: n >= 1 && n <= 5 && ano < 1975, sesenta: ano > 1950, ladrillo: n >= 2 && ano > 1955, bloque: n >= 2 && ano > 1950, moderna: ano > 1990 };
  let fam = null; if (R0 && h(7) < 0.35 + best) for (let k = 0; k < 3 && !fam; k++) { const f = de(R0.f, 8 + k); if (val[f]) fam = f; } else R0 = R0 && h(7) < 0.8 ? R0 : null;
  if (!fam) for (let k = 0; k < 4 && !fam; k++) { const f = de(porAno, 12 + k); if (val[f]) fam = f; }
  if (!fam) fam = n > 3 ? 'bloque' : ano > 1955 ? 'sesenta' : 'encalada';
  if (use === 4) fam = 'moderna'; if (use === 6) fam = ano < 1960 ? 'soar' : n >= 2 ? 'moderna' : 'sesenta';
  if (chan && n >= 2 && ano > 1955 && fam === 'encalada') fam = 'bloque';
  const cal = ['#d2cdc0', '#cbb88f', '#d6d3ca', '#c2a37c', '#c9c0ab', '#b9c0b8', '#c79d83', '#b4a98f', '#d3c7a8', '#a9b4ba', '#bf8f5a', '#c8bfb4'], base = R0 && h(20) < 0.7 ? de(R0.c, 21) : de(cal, 21);
  // a cor de partida móvese un pouco en ton, forza e luz: dúas casas veciñas nunca saen iguais
  const mov = (c, k = 1) => { const v = parseInt(c.slice(1), 16), o = new THREE.Color().setRGB((v >> 16) / 255, (v >> 8 & 255) / 255, (v & 255) / 255), q = {}; o.getHSL(q); return '#' + o.setHSL((q.h + (h(22) - 0.5) * 0.035 * k + 1) % 1, clamp(q.s * (0.72 + h(23) * 0.34), 0, 0.42), clamp(q.l - 0.045 + (h(24) - 0.5) * 0.1 * k, 0.12, 0.8)).getHexString(); };
  const pedra = mov(de(['#ab9264', '#9b8a68', '#a39b88', '#8f897b', '#b09c74'], 25), 0.6);
  Object.assign(D, { fam, muro: 'cal', cor: mov(base) }); const P = (...l) => { for (let i = 0; i < n; i++) D.pisos.push(l[Math.min(i, l.length - 1)]); };
  const ulta = (t, k, p) => { if (n >= 1 && h(k) < p) D.pisos[n - 1] = t; };
  if (fam === 'soar') { Object.assign(D, { muro: 'pedra', cor: pedra, imposta: true, corn: 0.42, mar: pedra }); P(use === 6 ? 'fiestra' : de(['balcon', 'corrido', 'fiestra', 'contras', 'balcon', 'arco'], 30), de(['fiestra', 'balcon', 'contras', 'dobre'], 31)); if (use !== 6) ulta('galeria', 32, 0.34); }
  else if (fam === 'cachote') { Object.assign(D, { muro: 'cachote', cor: mov(de(['#9a8c72', '#8c8474', '#a39272', '#7f786b'], 25), 0.6), corn: 0.36, ww: 3.2, mar: '#978d78' }); P(de(['fiestra', 'contras', 'fiestra'], 30)); ulta(de(['galeria', 'corrido'], 33), 32, 0.25); if (D.pisos[n - 1] === 'corrido') D.pisos[n - 1] = 'fiestra'; }
  else if (fam === 'encalada') { Object.assign(D, { baixoMuro: h(34) < 0.45 && n ? 'pedra' : null, imposta: h(35) < 0.6, esq: h(36) < 0.45, corn: 0.36 }); P(de(['balcon', 'contras', 'fiestra', 'corrido', 'fiestra', 'balcon'], 30), de(['fiestra', 'contras', 'dobre', 'balcon'], 31)); ulta('galeria', 32, 0.3); }
  else if (fam === 'eclectica') { Object.assign(D, { imposta: true, esq: h(36) < 0.7, corn: 0.5, mar: '#cfc8b7', patr: de(['centro', 'todos', 'laterais'], 37), galeria: h(38) < 0.3 ? 3 : 0 }); P(de(['moldura', 'arco', 'moldura'], 30), 'moldura'); D.saca = de(['miradoiro', 'balcon', 'miradoiro'], 39); }
  else if (fam === 'sesenta') { Object.assign(D, { muro: h(34) < 0.22 && n ? 'azulexo' : 'cal', corn: 0.28, ww: 3.2, rail: 1 + Math.round(h(35)), patr: de(['todos', 'alterna', 'laterais'], 37), acento: de([4, 5, 0, 7], 40) }); P('persiana'); D.saca = de(['balconada', 'terraza', 'balconada'], 39); if (D.muro === 'azulexo') { D.cor = mov(de(['#d2d6d2', '#b9c9c4', '#cdbf9c', '#a9bccb', '#c9ccc4'], 41), 0.6); D.saca = 'balconada'; } }
  else if (fam === 'ladrillo') { Object.assign(D, { muro: 'ladrillo', cor: mov(de(['#8f5038', '#a0664a', '#b98a5e', '#7c4636', '#a87852'], 25), 0.7), corn: 0.22, ww: 3.2, rail: 1 + Math.round(h(35)), patr: de(['alterna', 'laterais', 'centro'], 37), imposta: false, banda: h(42) < 0.6, mar: '#cbc6b9' }); P('persiana'); D.saca = de(['terraza', 'miradoiro', 'terraza'], 39); D.galeria = 2; }
  else if (fam === 'bloque') { Object.assign(D, { muro: 'cal', corn: 0.2, ww: 3.2, rail: 1 + Math.round(h(35)), patr: de(['alterna', 'laterais', 'centro', 'alterna'], 37), banda: h(42) < 0.45, mar: '#d3cec2', galeria: 1 + Math.round(h(43)), segunda: h(44) < 0.45 ? mov(de(['#9a5f47', '#6f7478', '#b7a27c', '#8b6a52'], 45)) : null }); P('persiana'); D.saca = de(['miradoiro', 'terraza', 'miradoiro', 'balconada'], 39); }
  else { Object.assign(D, { muro: h(34) < 0.4 ? 'pedra' : 'cal', cor: mov(de(['#8f918f', '#b3aea2', '#d4d2cb', '#77797a', '#a99f8c'], 25), 0.5), corn: 0.12, ww: 3.3, rail: 1, patr: de(['todos', 'alterna'], 37), mar: '#54585a' }); P('banda'); D.saca = 'balconada'; D.acento = 5; }
  if (!D.baixoMuro) D.baixoMuro = D.muro === 'azulexo' ? 'cal' : D.muro;
  D.baixoCor = D.baixoMuro === D.muro ? D.cor : D.baixoMuro === 'pedra' ? pedra : D.cor;
  return D;
}

/* ---------- xeometría ---------- */
class CasaXeo {
  constructor(fluxo) { this.fluxo = fluxo; this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; this.fp = []; this.fu = []; this.fi = []; }
  marco(a, ux, uz, y0) { Object.assign(this, { ax: a[0], az: a[1], ux, uz, ox: -uz, oz: ux, y0 }); }
  pt(u, q) { return [this.ax + this.ux * u + this.ox * q, this.az + this.uz * u + this.oz * q]; }
  /* pano vertical de (uA,qA) a (uB,qB), da altura yA a yB; r: anaco da peza en metros [u0, v0, u1, v1] */
  pano(cela, uA, qA, uB, qB, yA, yB, cor, r, luz = 0, ac = 0) {
    const t = CASAS.uv[cela], [x0, z0] = this.pt(uA, qA), [x1, z1] = this.pt(uB, qB), l = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / l, nz = (x1 - x0) / l;
    this.catro([x0, yA, z0, x1, yA, z1, x1, yB, z1, x0, yB, z0], nx, 0, nz, t, r || [0, 0, CASAS.A, t[3]], cor, luz, ac); }
  /* cara horizontal; arriba: +1 mira ao ceo, -1 ao chan */
  chan(cela, u0, u1, q0, q1, y, arriba, cor, ac = 0) {
    const t = CASAS.uv[cela], A = this.pt(u0, q1), B = this.pt(u1, q1), C = this.pt(u1, q0), D = this.pt(u0, q0), l = arriba > 0 ? [A, B, C, D] : [D, C, B, A];
    this.catro([].concat(...l.map(q => [q[0], y, q[1]])), 0, arriba, 0, t, [0.1, 0.1, 2.9, 0.8], cor, 0, ac); }
  catro(P, nx, ny, nz, t, r, cor, luz, ac) {
    const k = casaCor(cor), a = t[2] / CASAS.A, b = t[2] / t[3], u0 = t[0] + r[0] * a + luz, u1 = t[0] + r[2] * a + luz, v0 = t[1] + r[1] * b + ac, v1 = t[1] + r[3] * b + ac;
    if (this.fluxo) return this.fluxo.catro(P, nx, ny, nz, [u0, v0, u1, v0, u1, v1, u0, v1], k);
    const v = this.p.length / 3; for (const e of P) this.p.push(e); for (let i = 0; i < 4; i++) { this.n.push(nx, ny, nz); this.c.push(k.r, k.g, k.b); } this.u.push(u0, v0, u1, v0, u1, v1, u0, v1); this.i.push(v, v + 1, v + 2, v, v + 2, v + 3); }
  /* caixa que sae da parede: fronte, lados, e tapas de arriba e abaixo */
  caixa(u0, u1, y0, y1, q, cor, cela = 'liso', q0 = 0) {
    const r = [0.1, 0.1, 2.9, clamp(y1 - y0, 0.1, 2.8) + 0.1]; this.pano(cela, u0, q, u1, q, y0, y1, cor, r); this.pano(cela, u0, q0, u0, q, y0, y1, cor, r); this.pano(cela, u1, q, u1, q0, y0, y1, cor, r); this.chan(cela, u0, u1, q0, q, y0, -1, cor); if (!CASAS.leve || y1 - y0 < 0.2) this.chan(cela, u0, u1, q0, q, y1, 1, cor); }
  varanda(u0, u1, y, q, tipo, alto = 0.95) {
    const v1 = 1 - tipo / 3 - 0.006, v0 = v1 - 1 / 3 + 0.012;
    for (const [a, qa, b, qb] of [[u0, 0, u0, q], [u0, q, u1, q], [u1, q, u1, 0]]) { const [x0, z0] = this.pt(a, qa), [x1, z1] = this.pt(b, qb), l = Math.hypot(b - a, qb - qa) / 1.1, v = this.fp.length / 3; this.fp.push(x0, y, z0, x1, y, z1, x1, y + alto, z1, x0, y + alto, z0); this.fu.push(0, v0, l, v0, l, v1, 0, v1); this.fi.push(v, v + 1, v + 2, v, v + 2, v + 3); } }
  xeo() { const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.u, 2); f('color', this.c, 3); g.setIndex(this.i); return g; }
  xeoFerro() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.fp, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.fu, 2)); g.setIndex(this.fi); g.computeVertexNormals(); return g; }
}

/* No iPhone as paredes non pasan por listas de números, que gastan o cuádruplo: escríbense en anacos xa feitos ao tamaño da tarxeta gráfica,
   un xogo por zona de 320 m. Como todo son cadros, os índices son os mesmos para todos */
class CasaFluxo {
  constructor(mat) { this.mat = mat; this.zonas = new Map(); this.novo(4096); this.n = 0; }
  novo(m) { const a = this.t; this.t = CasaFluxo.anaco(m); if (a) for (const k of ['p', 'n', 'u', 'c']) this.t[k].set(a[k]); }
  static anaco(m) { return { v: 0, m, p: new Float32Array(m * 3), n: new Int8Array(m * 4), u: new Float32Array(m * 2), c: new Uint8Array(m * 4) }; }
  catro(P, nx, ny, nz, U, k) {
    if (this.n + 4 > this.t.m) this.novo(this.t.m * 2); const t = this.t; let v = this.n; this.n += 4;
    for (let i = 0; i < 4; i++, v++) { t.p[v * 3] = P[i * 3]; t.p[v * 3 + 1] = P[i * 3 + 1]; t.p[v * 3 + 2] = P[i * 3 + 2]; t.u[v * 2] = U[i * 2]; t.u[v * 2 + 1] = U[i * 2 + 1]; t.n[v * 4] = Math.round(nx * 127); t.n[v * 4 + 1] = Math.round(ny * 127); t.n[v * 4 + 2] = Math.round(nz * 127); t.c[v * 4] = Math.round(k.r * 255); t.c[v * 4 + 1] = Math.round(k.g * 255); t.c[v * 4 + 2] = Math.round(k.b * 255); }
  }
  /* rematou unha casa: ao anaco da súa zona */
  casa(rx, rz) {
    const { t, n } = this; this.n = 0; if (!n) return; const T = 320, w0 = relW(rx, rz); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < n; i++) { const x = t.p[i * 3], z = t.p[i * 3 + 2]; t.p[i * 3 + 1] += w0 - relW(x, z); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const q = Math.floor((x0 + x1) / 2 / T) + ',' + Math.floor((z0 + z1) / 2 / T); let L = this.zonas.get(q); if (!L) this.zonas.set(q, L = []);
    for (let i = 0; i < n;) { let a = L[L.length - 1]; if (!a || a.v === a.m) L.push(a = CasaFluxo.anaco(L.length ? 16384 : 4096)); const m = Math.min(n - i, a.m - a.v); for (const [k, s] of [['p', 3], ['n', 4], ['u', 2], ['c', 4]]) a[k].set(t[k].subarray(i * s, (i + m) * s), a.v * s); a.v += m; i += m; }
  }
  * build(scene) {
    const I = new Uint16Array(16384 * 1.5); for (let q = 0, v = 0; q < I.length; q += 6, v += 4) { I[q] = I[q + 3] = v; I[q + 1] = v + 1; I[q + 2] = I[q + 4] = v + 2; I[q + 5] = v + 3; } const indice = new THREE.BufferAttribute(I, 1); indice.comun = true;     // é de todos os anacos: non se solta
    for (const [q, L] of this.zonas) { this.zonas.delete(q); while (L.length) { const a = L.pop();     // cada anaco sóltase en canto está na tarxeta
      const g = new THREE.BufferGeometry(), x = (k, s) => a.v < a.m ? a[k].slice(0, a.v * s) : a[k], b = (k, s) => new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(x(k, s), s), 3, 0, true);
      g.setAttribute('position', new THREE.BufferAttribute(x('p', 3), 3)); g.setAttribute('normal', b('n', 4)); g.setAttribute('uv', new THREE.BufferAttribute(x('u', 2), 2)); g.setAttribute('color', b('c', 4)); g.setIndex(indice); g.setDrawRange(0, a.v * 1.5); g.computeBoundingSphere(); g.computeBoundingBox(); memXeometria(g, this.mat);
      const m = new THREE.Mesh(g, this.mat); m.castShadow = m.receiveShadow = true; scene.add(m); yield 'casas';
    } }
    this.zonas = this.t = null;
  }
}

/* normais e cores nun byte por compoñente: as casas gastan case a metade de memoria */
function casasCompacta(mallas) {
  for (const m of mallas || []) { const g = m.geometry; if (!(g.attributes.normal.array instanceof Float32Array)) continue;   // no iPhone xa o fixo js/memoria.js
    const n = g.attributes.normal.array, c = g.attributes.color.array, a = new Int8Array(n.length), b = new Uint8Array(c.length); for (let i = 0; i < n.length; i++) { a[i] = Math.round(n[i] * 127); b[i] = Math.round(c[i] * 255); }
    g.setAttribute('normal', new THREE.BufferAttribute(a, 3, true)); g.setAttribute('color', new THREE.BufferAttribute(b, 3, true)); }
}

/* medianeira: o que tapa a casa do lado vai nun só pano; o que asoma, en pezas de cemento */
function casaMedianeira(X, D, L, H, yb, ate) {
  const { y0 } = X, cor = D.med ? D.med[1] : D.muro === 'pedra' || D.muro === 'cachote' ? D.cor : '#a7a296', m = D.med ? D.med[0] + '.cego.0' : CASAS.uv[D.muro + '.cego.0'] && D.fam !== 'ladrillo' && D.fam !== 'moderna' ? D.muro + '.cego.0' : 'cal.cego.0';
  const corte = clamp(ate, yb, y0 + H); if (corte > yb) X.pano(m, 0, 0, L, 0, yb, corte, cor); if (corte >= y0 + H - 0.05) return;
  const nb = CASAS.leve ? 1 : Math.max(1, Math.round(L / 4)), nf = CASAS.leve ? 1 : Math.max(1, Math.round((y0 + H - corte) / 3.4));
  for (let k = 0; k < nb; k++) for (let f = 0; f < nf; f++) X.pano(m, L * k / nb, 0, L * (k + 1) / nb, 0, corte + (y0 + H - corte) * f / nf, corte + (y0 + H - corte) * (f + 1) / nf, cor);
}

/* corredor: balcón de madeira cuberto polo beirado, con piares, varanda de táboas e viga por riba */
function casaCorredor(X, D, L, y, fh) {
  const c = D.madeira, q = 0.95, a = 0.1, b = L - 0.1, n = Math.max(1, Math.round((b - a) / 2.1)), t = y + fh, T = (u0, u1, y0, y1, q0, q1) => { X.pano('liso', u0, q1, u1, q1, y0, y1, c, [0.1, 0.1, 2.9, 0.1 + Math.min(2.8, y1 - y0)]); if (!CASAS.leve) X.pano('liso', u1, q0, u0, q0, y0, y1, c, [0.1, 0.1, 2.9, 0.1 + Math.min(2.8, y1 - y0)]); };
  X.caixa(a, b, y - 0.3, y + 0.04, q, c); X.caixa(a - 0.08, b + 0.08, t - 0.2, t - 0.02, q + 0.12, c);
  for (let k = 0; k <= n; k++) { const u = lerp(a, b - 0.13, k / n); X.caixa(u, u + 0.13, y, t - 0.18, q, c, 'liso', q - 0.13); X.pano('liso', u + 0.13, q - 0.13, u, q - 0.13, y, t - 0.18, c); }
  for (const h of [0.2, 0.5, 0.82]) { T(a, b, y + h, y + h + 0.17, q - 0.08, q - 0.03); for (const u of [a, b]) { X.pano('liso', u, 0, u, q, y + h, y + h + 0.17, c); X.pano('liso', u, q, u, 0, y + h, y + h + 0.17, c); } }
}

/* onde apoia a casa nunha costa (js/relevo.js érguea enteira o que marca un punto). Nunca baixa do centro: sobe ata o chan da porta ou, se non ten, ata que por detrás case non quede soterrada; e sen deixar por embaixo un muro cego de máis de catro metros.
   Devolve o centro, se xa cadra, ou o punto do bordo que queda a esa altura */
function casaApoio(P, cx, cz, doors, A2) {
  const w = relW(cx, cz), en = (i, t) => { const a = P[i], c = P[(i + 1) % P.length]; return relW(lerp(a[0], c[0], t), lerp(a[1], c[1], t)); }; let m = -1e9, n = 1e9; for (const q of P) { const h = relW(...q); m = Math.max(m, h); n = Math.min(n, h); }
  if (m - n < 0.5) return [cx, cz];
  let p = 0, k = 0; for (const [i, l] of doors) for (const { t } of l) { p += en(i, A2 > 0 ? 1 - t : t); k++; }
  const quere = Math.max(w, Math.min(n + 4, k ? Math.max(p / k, Math.min(m - 0.9, p / k + 0.5)) : m - 0.9)); if (Math.abs(quere - w) < 0.3) return [cx, cz];
  let r = [cx, cz], d = Math.abs(quere - w); for (let i = 0; i < P.length; i++) for (let t = 0; t < 1; t += 0.05) { const e = Math.abs(en(i, t) - quere); if (e < d) { const a = P[i], c = P[(i + 1) % P.length]; d = e; r = [lerp(a[0], c[0], t), lerp(a[1], c[1], t)]; } }
  return r;
}

/* unha parede enteira. o: { fronte, portas: [{t, n}], tenda, poi, vello, yb } ; devolve onde van as placas de número */
function casaParede(X, D, L, H, o) {
  const { y0 } = X, { fronte } = o, A = CASAS.A, B = CASAS.B, h = (a, k = 0) => cenHash(X.ax * 0.731 + a * 3.17, X.az * 0.577 + k * 5.31, 90), placas = [];
  const acesa = (a, k, p = 0.36) => { const q = h(a, 300 + k); return q < p ? larQuenda(q / p) : 0; };      // de que quenda é a luz desta fiestra (js/lar.js)
  const nb = o.tenda ? Math.max(1, Math.round(L / 3.7)) : Math.max(1, Math.round(L / (D.ww * (CASAS.leve && !fronte ? 1.35 : 1)) + 0.12)), sp = L / nb;
  // un van estreito ensina só o centro da peza, sen esmagala
  const rec = (alto, v0 = 0, v1 = alto) => sp < 2.5 ? [(A - Math.max(sp, 0.4)) / 2, v0, (A + Math.max(sp, 0.4)) / 2, v1] : [0, v0, A, v1], estreita = L < 1.5;
  const nave = D.fam === 'nave' || D.fam === 'alpendre', mb = nave ? D.muro : D.baixoMuro, cb = nave ? D.cor : D.baixoCor;
  const n = D.n, g = n ? B : Math.min(H, B), cego = m => CASAS.uv[m + '.cego'] ? m + '.cego' : m + '.cego.0';
  // debaixo da planta baixa, ata o chan máis fondo
  X.pano(cego(mb), 0, 0, L, 0, o.yb, y0, cb, [0.05, 0.02, 2.95, 0.3]);
  // ---- planta baixa ----
  const portaEn = new Map(); for (const p of o.portas) { const k = clamp(Math.floor(p.t * nb), 0, nb - 1); if (!portaEn.has(k)) portaEn.set(k, p); }
  if (o.tenda && nb > 2 && n && !portaEn.size) portaEn.set(h(1) < 0.5 ? 0 : nb - 1, { n: null });
  const ytop = Math.min(H, B), vtop = Math.max(2.95, ytop);   // as casas baixas recortan a peza por arriba en vez de esmagala
  const pecha = o.tenda && !o.poi && h(2) < 0.07, soterra = (k, y) => !!o.terra && y0 + o.terra((k + 0.5) * sp) > y + 0.7;      // nas costas, onde o chan chega á fiestra a parede vai cega
  for (let k = 0; k < nb; k++) {
    let c = cego(mb), ac = D.acPorta, luz = 0, cor = cb; const p = portaEn.get(k), tenda = o.tenda && !(p && nb > 1);
    if (estreita) { /* só parede */ }
    else if (tenda) { c = pecha ? 'tenda.pechada' : o.tenda === 'taller' ? 'tenda.taller' : `tenda.${o.tenda}.${o.vello ? 'v' : 'm'}`; ac = o.acTenda; luz = o.tenda === 'bar' ? 2 : h(3) < 0.75 ? 1 : 0; cor = o.vello ? cb : D.cor; }
    else if (D.fam === 'nave') { c = D.muro === 'chapa' ? (fronte && (p || k % 3 === 1) ? 'chapa.portalon' : k % 2 ? 'chapa.xanela' : 'chapa.cego.0') : fronte && (p || k % 3 === 1) ? 'bloque.portalon' : k % 2 ? 'bloque.reixa' : 'bloque.cego.0'; ac = D.acento; }
    else if (D.fam === 'alpendre') { c = p || fronte && h(k, 4) < 0.4 ? mb + '.portalon' : h(k, 5) < 0.25 ? mb + '.reixa' : cego(mb); ac = D.acento; }
    else if (p) { const novo = ['bloque', 'ladrillo', 'moderna'].includes(D.fam) && mb !== 'cachote', dobre = CASAS.uv[mb + '.porta.1'] && (D.fam === 'eclectica' || D.fam === 'soar') && D.h(50) < 0.6; c = novo ? mb + '.portal' : mb + (dobre ? '.porta.1' : '.porta.0'); luz = acesa(k, 0, 0.5); }
    else { const s = h(k, 6), moi = D.fam === 'sesenta' || D.fam === 'bloque' || D.fam === 'ladrillo'; const gar = mb === 'cal' || mb === 'ladrillo' ? '.garaxe' : '.portalon';
      c = fronte ? (s < (moi ? 0.36 : 0.16) && sp > 2.4 ? mb + gar : s < 0.86 ? mb + (moi && CASAS.uv[mb + '.fiestra'] ? '.fiestra' : '.reixa') : cego(mb)) : s < 0.5 ? mb + '.reixa' : cego(mb); if (c.endsWith('garaxe')) ac = [4, 5, 0, 1][Math.floor(D.h(51) * 4)]; luz = acesa(k, 0); }
    if (!p && !tenda && soterra(k, y0)) { c = cego(mb); luz = 0; }
    X.pano(c, k * sp, 0, (k + 1) * sp, 0, y0, y0 + ytop, cor, rec(B, 0, vtop), luz, ac);
    if (p && p.n && !tenda) placas.push([(k + 0.5) * sp, p.n]);
    if (D.zocalo && fronte && !p && !tenda && !c.endsWith('garaxe') && !c.endsWith('portalon')) X.pano('liso', k * sp, 0.03, (k + 1) * sp, 0.03, y0 - 0.4, y0 + 0.92, D.zocalo);
  }
  if (H > B && !n) { const nf = D.fam === 'nave' ? Math.max(1, Math.round((H - B) / 3.2)) : 1; for (let k = 0; k < nb; k++) for (let f = 0; f < nf; f++) X.pano(D.muro + '.cego.0', k * sp, 0, (k + 1) * sp, 0, y0 + B + (H - B) * f / nf, y0 + B + (H - B) * (f + 1) / nf, D.cor, rec(CASAS.U, 0, clamp((H - B) / nf, 0.3, CASAS.U))); }
  // ---- andares ----
  const fh = n ? (H - g) / n : 0, rel = fronte && L > 2.2 && !nave, m2 = D.segunda || D.cor;
  const sacado = k => D.patr === 'todos' || D.patr === 'nunca' ? false : D.patr === 'alterna' ? (k + D.variante) % 2 === 0 : D.patr === 'centro' ? k === (nb >> 1) : nb > 1 && (k === 0 || k === nb - 1);
  const voo = rel && D.voo || 0, voa = q => { X.ax += X.ox * q; X.az += X.oz * q; };   // andares que saen sobre a rúa (js/zonas.js)
  for (let f = 0; f < n; f++) {
    if (voo && f === (D.soAlto ? n - 1 : 0)) { voa(voo); const y = y0 + g + f * fh, cc = D.muro + '.cego.0'; for (const [u, a, b] of [[0, -voo, 0], [L, 0, -voo]]) X.pano(cc, u, a, u, b, y, y0 + H, D.cor, [0, 0, voo, CASAS.U]); X.chan('liso', 0, L, -voo, 0, y, -1, D.mar); }
    const y = y0 + g + f * fh, t0 = nave ? 'cego' : D.chaflan && L < D.chaflan ? 'galeria' : D.pisos[f]; let corr = null;   // corr: balcón corrido aberto
    if (rel && t0 === 'galeria' && !estreita) {   // galería de lado a lado
      const c = 'galeria.' + (D.galeria || (D.h(52) < 0.22 ? 3 : 0)), q = 0.6; for (let k = 0; k < nb; k++) X.pano(c, 0.1 + k * (L - 0.2) / nb, q, 0.1 + (k + 1) * (L - 0.2) / nb, q, y, y + fh - 0.12, D.cor, rec(CASAS.U), acesa(k, f + 1), D.acento);
      for (const [a, qa, d, qd] of [[0.1, 0, 0.1, q], [L - 0.1, q, L - 0.1, 0]]) X.pano(c, a, qa, d, qd, y, y + fh - 0.12, D.cor, [0, 0, 0.75, CASAS.U], 0, D.acento); X.caixa(0.04, L - 0.04, y - 0.12, y + 0.02, q + 0.07, D.mar); X.caixa(0.04, L - 0.04, y + fh - 0.13, y + fh, q + 0.1, D.mar); continue; }
    for (let k = 0; k < nb; k++) {
      const u0 = k * sp, u1 = u0 + sp, c = (u0 + u1) / 2; let t = t0, cor = D.cor, v = 0;
      const sot = soterra(k, y), S = rel && D.saca && sacado(k) && sp > 1.9 && !sot ? D.saca : null; if (S && D.segunda) cor = m2;
      if (estreita || sot) t = 'cego'; else if (!fronte) { const s = h(k, 20 + f); t = nave ? 'cego' : s < 0.3 ? 'cego' : D.fam === 'soar' || D.fam === 'encalada' || D.fam === 'cachote' || D.fam === 'eclectica' ? (s < 0.8 ? 'fiestra' : 'pequena') : D.fam === 'moderna' ? 'banda' : s < 0.84 ? 'persiana' : 'pequena'; }
      else if (S === 'miradoiro') { const w = Math.min(sp - 0.3, 2.9), q = 0.7, gl = 'galeria.' + (D.galeria || 0), a = c - w / 2, d = c + w / 2; X.pano(D.muro + '.cego.0', u0, 0, u1, 0, y, y + fh, cor, rec(CASAS.U)); const lz = acesa(k, f + 1);
        X.pano(gl, a, q, d, q, y + 0.02, y + fh - 0.02, cor, null, lz, D.acento); X.pano(gl, a, 0, a, q, y + 0.02, y + fh - 0.02, cor, [0, 0, 0.75, CASAS.U], lz, D.acento); X.pano(gl, d, q, d, 0, y + 0.02, y + fh - 0.02, cor, [0, 0, 0.75, CASAS.U], lz, D.acento);
        if (!f) X.caixa(a - 0.06, d + 0.06, y - 0.16, y + 0.04, q + 0.07, D.mar); if (f === n - 1) X.caixa(a - 0.06, d + 0.06, y + fh - 0.16, y + fh, q + 0.07, D.mar); continue; }
      else if (S === 'terraza' || S === 'balconada') { const w = sp - 0.24, q = S === 'terraza' ? 0.85 : 0.95; t = S === 'terraza' && CASAS.uv[D.muro + '.terraza.0'] ? 'terraza' : CASAS.uv[D.muro + '.balcon.0'] && D.fam !== 'moderna' ? 'balcon' : t0;
        X.caixa(c - w / 2, c + w / 2, y - 0.14, y + 0.04, q, D.mar); if (S === 'terraza' && D.h(53) < 0.55) { const cc = D.banda ? D.mar : cor; X.caixa(c - w / 2, c + w / 2, y + 0.04, y + 0.92, q, cc, D.banda ? 'liso' : D.muro + '.cego.0'); } else X.varanda(c - w / 2 + 0.04, c + w / 2 - 0.04, y + 0.04, q - 0.05, D.rail); if (S === 'balconada') v = 1; }
      else if (S === 'balcon') { t = 'moldura'; X.caixa(c - 0.95, c + 0.95, y + 0.18, y + 0.32, 0.6, D.mar); X.varanda(c - 0.9, c + 0.9, y + 0.32, 0.55, D.rail); }
      else if (t0 === 'corredor') { t = 'balcon'; v = D.variante; }
      else if (t0 === 'corrido') { t = 'balcon'; v = D.variante; corr = corr || [0.15, L - 0.15]; }
      else if ((t0 === 'balcon' || t0 === 'arco') && rel) { const w = Math.min(1.9, sp - 0.15), pq = t0 === 'arco' || D.h(54) < 0.3 ? 0.22 : 0.62; if (pq > 0.3) { X.caixa(c - w / 2, c + w / 2, y - 0.1, y + 0.05, pq, D.mar); if (!CASAS.leve) for (const s of [c - w / 2 + 0.2, c + w / 2 - 0.34]) X.caixa(s, s + 0.14, y - 0.34, y - 0.1, pq * 0.6, D.mar); } X.varanda(c - w / 2 + 0.04, c + w / 2 - 0.04, y + 0.05, pq - 0.04, D.rail); v = D.variante; }
      else if (t0 === 'galeria') t = 'fiestra';
      const base = D.muro + '.' + t, va = t === 'persiana' ? Math.floor(h(k, 40 + f) * 2.99) : t === 'fiestra' || t === 'moldura' || t === 'banda' ? D.variante : v;
      const cl = CASAS.uv[base + '.' + va] ? base + '.' + va : CASAS.uv[base + '.0'] ? base + '.0' : D.muro + '.cego.0';
      X.pano(cl, u0, 0, u1, 0, y, y + fh, cor, rec(CASAS.U), acesa(k, f + 1), D.acento);
      const e = fh / CASAS.U, a = sp < 2.5 ? 1 : sp / A, per = cl.includes('.persiana.') ? [0.22, 0.62, 1][+cl.slice(-1)] : 0;
      if (per && per < 1 && (fronte || !CASAS.leve) && h(k, 60 + f) < 0.6) larPersiana(X, c, y + 0.9 * e, Math.min(1.7 * a, sp - 0.2), 1.35 * e, per, h(k, 80 + f));
      if (sp > 1.9 && (per && per < 1 && !S || t === 'fiestra' && !corr && t0 !== 'galeria') && h(k, 100 + f) < (fronte ? 0.035 : CASAS.leve ? 0.035 : 0.06)) larTendal(X, c, y + 0.66 * e, Math.min(1.7, sp - 0.3), h(k, 120 + f));
    }
    if (corr) { X.caixa(corr[0], corr[1], y - 0.12, y + 0.05, 0.78, D.mar); if (!CASAS.leve) for (let u = 0.35; u < L - 0.4; u += Math.max(1.1, sp / 2)) X.caixa(u, u + 0.15, y - 0.36, y - 0.12, 0.5, D.mar); X.varanda(corr[0] + 0.04, corr[1] - 0.04, y + 0.05, 0.73, D.rail); }
    if (rel && t0 === 'corredor') casaCorredor(X, D, L, y, fh);
    if (rel && D.banda && f) X.caixa(0, L, y - 0.14, y + 0.1, 0.04, D.mar);
  }
  // ---- remates ----
  if (fronte && L > 0.8) {
    X.caixa(-0.02, L + 0.02, y0 + H - 0.2, y0 + H + 0.02, D.corn, D.mar); if (rel && D.corn > 0.34 && !CASAS.leve) X.caixa(0, L, y0 + H - 0.36, y0 + H - 0.2, D.corn * 0.45, D.mar);
    if (rel && D.imposta && n) CASAS.leve ? X.pano('liso', 0, 0.05, L, 0.05, y0 + g - 0.1, y0 + g + 0.08, D.mar, [0.1, 0.1, 2.9, 0.3]) : X.caixa(0, L, y0 + g - 0.1, y0 + g + 0.08, 0.09, D.mar);
    if (rel && D.esq && L > 4) for (const u of [0, L - 0.42]) CASAS.leve ? X.pano('liso', u, 0.04, u + 0.42, 0.04, y0, y0 + H - 0.2, D.mar) : X.caixa(u, u + 0.42, y0, y0 + H - 0.2, 0.05, D.mar);
    if (o.tenda && rel && !pecha) {
      if (!o.poi) { const i = { bar: [0, 1], comida: [2, 3], saude: [4, 5], oficina: [6, 7], moda: [8, 9], tenda: [10, 11] }[o.tenda], a = portaEn.has(0) && nb > 1 ? sp : 0, z = L - (portaEn.has(nb - 1) && nb > 1 ? sp : 0), c = (a + z) / 2; if (i) { const j = i[Math.floor(h(4) * 2)], r = j % 6 * 0.5; X.pano('letras.' + (j / 6 | 0), c - 1.45, 0.1, c + 1.45, 0.1, y0 + 2.99, y0 + 3.47, D.cor, [0, r + 0.02, 3, r + 0.48], 1, o.acTenda); } }
      if (o.vello ? h(5) < 0.5 : h(5) < 0.28) { const a = 0.2 + (portaEn.has(0) && nb > 1 ? sp : 0), z = L - 0.2 - (portaEn.has(nb - 1) && nb > 1 ? sp : 0), t = 'toldo.' + (h(6) < 0.4 ? 1 : 0); for (let u = a; u < z - 0.3; u += 3) { const w = Math.min(u + 3, z), A0 = X.pt(u, 1.15), B0 = X.pt(w, 1.15), C0 = X.pt(w, 0.06), D0 = X.pt(u, 0.06), r = [0, 0.3, w - u, 1.6], q = CASAS.uv[t], ny = 0.93, k = 0.36;
          const P = [A0[0], y0 + 2.5, A0[1], B0[0], y0 + 2.5, B0[1], C0[0], y0 + 2.94, C0[1], D0[0], y0 + 2.94, D0[1]]; X.catro(P, X.ox * k, ny, X.oz * k, q, r, D.cor, 0, o.acTenda); const V = [P[9], P[10], P[11], P[6], P[7], P[8], P[3], P[4], P[5], P[0], P[1], P[2]]; X.catro(V, -X.ox * k, -ny, -X.oz * k, q, r, D.cor, 0, o.acTenda); X.pano(t, u, 1.15, w, 1.15, y0 + 2.28, y0 + 2.5, D.cor, [0, 0, w - u, 0.25], 0, o.acTenda); } }
    }
  }
  if (voo && n) voa(-voo);
  return placas;
}
