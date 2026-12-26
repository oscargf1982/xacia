'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Casa do Concello na Praza do Campo de San Antonio
   Antiga escola en U: bloque traseiro alto con pilastras de ladrillo, ás baixas con
   fiestriñas de arco, corpo central con balcón e tres portas, entrada pola praza
   con escaleira e rampla. Recreación propia a partir das fotos de Oscar.
   Marco local (planta do Catastro): x de leste (0, a praza) a oeste (50.3);
   z do lado da estrada sur (0) cara ao patio e á rúa norte.
   ========================================================== */
const CONC = { o: [-298, 208], rot: 2.713, H: 10.4, h: 7.5, piso: 1, base: 2.8 };   // aleiro alto e baixo, altura do piso sobre a rúa, canto baixan os muros
function concelloLandmarks() {
  LM.concello = makeFrame(CONC.o[0], CONC.o[1], CONC.rot);
  if (typeof OSM_SKIP !== 'undefined') OSM_SKIP.add('Concello de Monforte de Lemos');
  const F = LM.concello;
  const P = [F.pt(-1, -0.5), F.pt(51, -0.5), F.pt(51, 21), F.pt(37.8, 21), F.pt(37.8, 14), F.pt(13.8, 14), F.pt(13.8, 28.5), F.pt(-1, 28.5)];
  reserve(P, 'Casa do Concello'); (G.noTrees = G.noTrees || []).push(frameRectPoly(F, -3, -1, 60, 38));
}
/* ---------- pinceis: as alturas van desde o piso (0) ---------- */
const CONC_LADRILLO = '#a36650';
function concAlzado(W, H, fn) {
  const b = CONC.base, t = elevTex(W, H + b, 38, (x, P0, ex) => {
    const P = { W: P0.W, H: P0.H, X: P0.X, S: P0.S, Y: v => P0.Y(v + b) }, D = { x, ex, P, W, H };
    D.r = (u, v, w, h, c) => { x.fillStyle = c; x.fillRect(P.X(u), P.Y(v + h), P.S(w), P.S(h)); };
    D.poli = (Q, c, q = x) => { q.fillStyle = c; q.beginPath(); Q.forEach(([u, v], i) => q[i ? 'lineTo' : 'moveTo'](P.X(u), P.Y(v))); q.fill(); };
    D.fiadas = (u, v, w, h) => { for (let y = v; y < v + h; y += 0.085) D.r(u, y, w, 0.018, 'rgba(226,200,180,.42)'); for (let k = 0; k < w * h * 22; k++) D.r(u + R() * Math.max(0, w - 0.22), v + Math.floor(R() * h / 0.085) * 0.085 + 0.018, 0.2, 0.066, R() < 0.5 ? 'rgba(70,26,14,.14)' : 'rgba(240,180,150,.13)'); };
    D.lad = (u, v, w, h) => { D.r(u, v, w, h, CONC_LADRILLO); D.fiadas(u, v, w, h); };
    D.faixa = (v, h, g = 0.07) => { D.lad(0, v, W, h); D.r(0, v + h - g, W, g, 'rgba(255,214,190,.28)'); D.r(0, v - 0.05, W, 0.06, 'rgba(50,24,14,.35)'); };
    D.r(0, -b, W, H + b, '#e6e5e0'); for (let k = 0; k < W * H * 4; k++) D.r(R() * W, -b + R() * (H + b), RR(0.1, 0.7), RR(0.05, 0.3), R() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(120,112,96,.035)');
    ashlar(x, P, 0, -b, W, b - 0.85, [140, 118, 86], 0.6, { long: 1 }); D.r(0, -0.9, W, 0.05, 'rgba(50,40,26,.4)'); for (let k = 0; k < W * 0.7; k++) D.r(R() * W, -0.85, RR(0.3, 1.2), RR(0.05, 0.25), 'rgba(110,92,66,.14)');
    fn(D); D.lad(0, -0.36, W, 0.32); D.r(0, -0.07, W, 0.05, 'rgba(255,214,190,.35)'); D.r(0, -0.22, W, 0.025, 'rgba(50,24,14,.4)');
    const g = x.createLinearGradient(0, P.Y(H), 0, P.Y(H - 1.1)); g.addColorStop(0, 'rgba(40,34,30,.42)'); g.addColorStop(1, 'rgba(40,34,30,0)'); x.fillStyle = g; x.fillRect(0, P.Y(H), P.W, P.S(1.1));
  }, { emissive: true, normal: 1.1 });
  return elevMat(t, 0.95);
}
/* fiestra recuada con carpintería clara: o = { reixa, vid (vidreira azul), arco, abano (lintel de ladrillo), per } */
function concFiestra(D, c, v, w, h, o = {}) {
  const { x, ex, P, r } = D, u = c - w / 2, m = '#aaa08a', forma = (q, g) => { const k = w / 2 - g; q.beginPath(); if (o.arco) { q.moveTo(P.X(c - k), P.Y(v + g)); q.lineTo(P.X(c - k), P.Y(v + h - w / 2)); q.arc(P.X(c), P.Y(v + h - w / 2), P.S(k), Math.PI, 0); q.lineTo(P.X(c + k), P.Y(v + g)); } else q.rect(P.X(c - k), P.Y(v + h - g), P.S(2 * k), P.S(h - 2 * g)); q.closePath(); };
  if (o.abano) { const a = v + h, f = o.abano; D.poli([[u - 0.08, a], [u + w + 0.08, a], [u + w + 0.42, a + f], [u - 0.42, a + f]], CONC_LADRILLO); x.save(); x.beginPath(); [[u - 0.08, a], [u + w + 0.08, a], [u + w + 0.42, a + f], [u - 0.42, a + f]].forEach(([p, q], i) => x[i ? 'lineTo' : 'moveTo'](P.X(p), P.Y(q))); x.clip(); x.strokeStyle = 'rgba(232,206,186,.4)'; x.lineWidth = P.S(0.018); for (let k = 0; k <= 22; k++) { const f0 = k / 22; x.beginPath(); x.moveTo(P.X(u - 0.08 + f0 * (w + 0.16)), P.Y(a)); x.lineTo(P.X(u - 0.42 + f0 * (w + 0.84)), P.Y(a + f)); x.stroke(); } x.restore(); }
  x.fillStyle = '#c3beb0'; forma(x, 0); x.fill(); x.save(); forma(x, 0); x.clip(); r(u, v + h - 0.2, w, 0.2, 'rgba(50,44,36,.5)'); r(u, v, 0.13, h, 'rgba(50,44,36,.32)');
  const g = 0.12; x.save(); forma(x, g); x.clip(); r(u, v, w, h, m); const q0 = u + g + 0.06, qw = w - 2 * g - 0.12, tr = o.arco ? 0 : h * 0.27, n = o.fol || 2, gr = x.createLinearGradient(0, P.Y(v + h), 0, P.Y(v)); gr.addColorStop(0, '#3c464b'); gr.addColorStop(0.5, '#66737a'); gr.addColorStop(1, '#8d979a'); x.fillStyle = gr; const lz = o.luz === undefined ? R() < 0.4 : o.luz;
  const pano = (a, b, l, t) => { x.fillStyle = gr; x.fillRect(P.X(a), P.Y(b + t), P.S(l), P.S(t)); r(a + l * 0.12, b + t * 0.15, l * 0.2, t * 0.7, 'rgba(255,255,255,.1)'); if (lz) { ex.fillStyle = o.vid ? (o.vid > 1 ? 'rgba(190,205,210,.6)' : 'rgba(96,130,178,.6)') : `rgba(255,${206 + RI(0, 20)},${140 + RI(0, 30)},${RR(0.6, 0.9)})`; ex.fillRect(P.X(a), P.Y(b + t), P.S(l), P.S(t)); } };
  const l = (qw - (n - 1) * 0.08) / n; for (let k = 0; k < n; k++) { const a = q0 + k * (l + 0.08); pano(a, v + g + 0.08, l, h - 2 * g - 0.16 - tr); if (tr) pano(a, v + h - g - tr, l, tr - 0.06);
    if (o.vid) concVidreira(D, a, v + g + 0.08, l, h - 2 * g - 0.14, o.vid); else if (o.per) { r(a, v + h - g - tr, l, tr - 0.06, '#857f70'); for (let b = v + h - g - tr; b < v + h - g; b += 0.07) r(a, b, l, 0.02, 'rgba(0,0,0,.35)'); } else if (!lz && R() < 0.5) r(a, v + g + 0.08, l, h * RR(0.3, 0.6), 'rgba(214,212,200,.45)'); }
  x.restore(); x.restore();
  if (o.reixa) { r(u - 0.04, v + 1, w + 0.08, 0.045, '#1b1c1e'); r(u - 0.04, v + 0.1, w + 0.08, 0.035, '#1b1c1e'); for (let k = u; k <= u + w; k += 0.11) r(k, v + 0.1, 0.022, 0.92, '#1b1c1e'); }
}
/* vidreira emplomada: 1 = azul con bandas brancas en curva, 2 = vidro claro en rombos */
function concVidreira(D, u, v, w, h, clase) {
  const { x, P, r } = D, azul = ['#56728c', '#445f7a', '#7690a2', '#344c66', '#647f93']; x.save(); x.beginPath(); x.rect(P.X(u), P.Y(v + h), P.S(w), P.S(h)); x.clip(); r(u, v, w, h, clase > 1 ? '#a9b4b6' : '#5f7f9b');
  const n = Math.ceil(w / 0.17), m = Math.ceil(h / 0.24), a = w / n, b = h / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (clase > 1) { if (R() < 0.4) r(u + i * a, v + j * b, a, b, ['#bcc6c6', '#94a2a8', '#7f94a4'][RI(0, 2)]); } else r(u + i * a, v + j * b, a, b, azul[RI(0, 4)]);
  if (clase < 2) { x.lineWidth = P.S(0.16); for (const f of [0.18, 0.5, 0.82]) { x.strokeStyle = '#cfd8da'; x.beginPath(); x.moveTo(P.X(u - 0.1), P.Y(v + h * f - 0.14)); x.quadraticCurveTo(P.X(u + w / 2), P.Y(v + h * f + 0.36), P.X(u + w + 0.1), P.Y(v + h * f - 0.14)); x.stroke(); } r(u + w * 0.35, v + h * 0.3, w * 0.3, 0.2, '#365f8c'); }
  x.strokeStyle = 'rgba(34,38,42,.75)'; x.lineWidth = P.S(0.018); x.beginPath(); if (clase > 1) for (let k = -8; k < 24; k++) { const c = k * 0.24; x.moveTo(P.X(u), P.Y(v + c)); x.lineTo(P.X(u + w), P.Y(v + c + w * 1.5)); x.moveTo(P.X(u), P.Y(v + c)); x.lineTo(P.X(u + w), P.Y(v + c - w * 1.5)); } else { for (let i = 1; i < n; i++) { x.moveTo(P.X(u + i * a), P.Y(v)); x.lineTo(P.X(u + i * a), P.Y(v + h)); } for (let j = 1; j < m; j++) { x.moveTo(P.X(u), P.Y(v + j * b)); x.lineTo(P.X(u + w), P.Y(v + j * b)); } } x.stroke(); x.restore();
}
const concPeitoril = (D, u, w, v) => { D.lad(u, v - 0.2, w, 0.2); D.r(u, v - 0.25, w, 0.06, 'rgba(50,24,14,.4)'); D.r(u, v - 0.05, w, 0.05, 'rgba(255,214,190,.35)'); };
/* fachada alta: paños entre pilastras; van = [centro, ancho, clase] */
function concAlta(D, pil, vans, peit = []) {
  const { W, H } = D; D.faixa(4.5, 0.34); for (const [u, w] of pil) { D.lad(u, -0.04, w, H); D.r(u, -0.04, 0.03, H, 'rgba(255,220,200,.25)'); D.r(u + w - 0.04, -0.04, 0.04, H, 'rgba(50,24,14,.3)'); } D.faixa(H - 0.42, 0.42);
  for (const [c, w, o = {}] of vans) { if (!o.porta) concFiestra(D, c, 0.95, w, 2.85, { ...o, vid2: 0 }); if (o.balcon) concFiestra(D, c, 5.02, w, 3.5, { abano: 0.85, per: R() < 0.6 }); else concFiestra(D, c, 5.85, w, 2.67, { abano: 0.85, per: R() < 0.3, vid: o.vid2 ? 2 : 0 }); }
  for (const [u, w] of peit) concPeitoril(D, u, w, 0.95);
}
const concBaixa = (D) => { D.faixa(3.62, 0.28); D.faixa(D.H - 0.62, 0.6); };
function concRotulo(D, c, v, s, t) { const { x, P } = D; x.fillStyle = '#8a4c38'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 ${P.S(s)}px "Trebuchet MS", sans-serif`; x.fillText(t, P.X(c), P.Y(v)); }

function* buildConcello(B, scene) {
  const F = LM.concello; if (!F) return; const vila = _rng; _rng = mulberry32(1927);
  const { H, h, piso, base } = CONC, r0 = [20, 11], sube = (u, v) => relW(...F.pt(...r0)) - relW(...F.pt(u, v)), of = k => ({ polygonOffset: true, polygonOffsetFactor: k, polygonOffsetUnits: k });
  const M = { teito: new Batch(std({ map: TEX.tile, normalMap: TEX.tileN, color: 0x9a7466, roughness: 0.85 })), branco: new Batch(std({ color: 0xdedbd2, roughness: 0.85 })), lad: new Batch(std({ color: 0xa36650, roughness: 0.9 })),
    luz: new Batch(nightMat(std({ color: 0xf3e6c4, emissive: 0xffc878, emissiveIntensity: 0, roughness: 0.5 }), 0.05, 1.6)), barro: new Batch(std({ map: concBaldosa(), color: 0xffffff, roughness: 0.82 })),
    baldosa: new Batch(std({ map: concBaldosa(), roughness: 0.82, ...of(-4) }), { cast: false }), lousa: new Batch(std({ ...texLousas([150, 146, 136], 10, 60, 120), roughness: 0.9, ...of(-5) }), { cast: false }), chanzo: new Batch(std({ map: campoGranito(), roughness: 0.95 })), pedra: new Batch(std({ ...texCachote(5, 11, [[128, 120, 104], [112, 106, 92], [140, 130, 110]], [70, 68, 54], 1.2), roughness: 0.95 })), formigon: new Batch(std({ map: concFormigon(1), roughness: 0.95 })), chan: new Batch(std({ map: concFormigon(0), roughness: 0.92, ...of(-3) }), { cast: false }), chapa: loteChapa(), vidro: loteVidro(),
    herba: new Batch(std({ map: TEX.grass, roughness: 1, ...of(-3) }), { cast: false }) }, B2 = Object.assign({}, B, M);
  const ferro = '#1f2022', caixa = (b, w, a, d, x, y, z, cor, uv) => { const g = boxGeo(w, a, d, uv); xform(g, x, y, z); b.add(cor ? colorize(g, cor) : g); };
  rixido(B2, scene, F, ...r0, (LB, grp) => {
    const y0 = piso, cara = (W, A, x, z, ry, fn) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, A + base), concAlzado(W, A, fn)); m.position.set(x, y0 + (A - base) / 2, z); m.rotation.y = ry; m.receiveShadow = true; grp.add(m); };
    const corpo = (x0, z0, x1, z1, A, sub, teito = 1, col = 1) => { const W = x1 - x0, D = z1 - z0, X = (x0 + x1) / 2, Z = (z0 + z1) / 2, e = 0.85; caixa(LB.branco, W - 0.02, A + base, D - 0.02, X, y0 + (A - base) / 2, Z);
      if (teito) { caixa(LB.branco, W + 2 * e, 0.16, D + 2 * e, X, y0 + A + 0.06, Z); caixa(LB.vcol, W + 2 * e + 0.12, 0.13, D + 2 * e + 0.12, X, y0 + A + 0.2, Z, '#3b3431'); const g = hipRoof(W, D, sub, 4, e + 0.08); xform(g, X, y0 + A + 0.26, Z); LB.teito.add(g); }
      if (col) addBoxCol(x0, z0, x1, z1, A + 4, 'concello', y0 - 5); };
    // corpos: traseiro alto, alto da praza, ás baixas, centro e pórtico
    corpo(0, 0.05, 50.25, 9.2, H, 1.9); corpo(-0.3, 0.05, 8.4, 23.3, H, 1.9); corpo(3, 9.2, 13.6, 27.9, h, 1.35); corpo(38.35, 9, 49.05, 20.35, h, 1.35); corpo(13.6, 8, 38.4, 13.72, h - 0.35, 0.8); corpo(20.7, 12, 31.3, 14.85, h, 0.6);
    const X = (a, b) => (a + b) / 2, n = 0.012;
    // traseira: cinco paños de tres fiestras; o do medio con vidreiras
    cara(50.55, H, X(-0.3, 50.25), 0.04 - n, Math.PI, D => { const pa = 50.55 / 5, pil = [], v = [], pe = []; for (let k = 0; k < 5; k++) { const u = k * pa; pil.push([k ? u - 0.42 : 0, k ? 0.84 : 1.4]); for (const s of [-1, 0, 1]) v.push([u + pa / 2 + s * 2.7 + (k ? 0 : 0.42) - (k > 3 ? 0.42 : 0), 1.72, k === 2 ? { vid: 1, luz: true, vid2: 1 } : {}]); pe.push([u + 1.2 + (k ? 0 : 0.42) - (k > 3 ? 0.42 : 0), pa - 2.4]); } pil.push([50.55 - 1.4, 1.4]); concAlta(D, pil, v, pe); D.r(48.2, -0.8, 0.8, 0.42, '#4c4a45'); });
    // á praza: dous vans, a porta e tres vans, co balcón longo
    cara(23.25, H, -0.31 - n, 0.05 + 23.25 / 2, -Math.PI / 2, D => { concAlta(D, [[0, 1.3], [7.3, 1], [12.4, 1], [22.15, 1.1]], [[3, 1.75, {}], [5.75, 1.4, { balcon: 1 }], [10.35, 1.45, { porta: 1, balcon: 1 }], [15, 1.4, { balcon: 1 }], [17.7, 1.4, { balcon: 1 }], [20.4, 1.4, {}]], [[1.75, 5.1], [13.9, 7.8]]); concPorta(D, 10.35, 1.7, 3.3); });
    cara(13.9, H, 8.41 + n, 23.3 - 6.95, Math.PI / 2, D => D.faixa(H - 0.42, 0.42)); cara(8.7, H, X(-0.3, 8.4), 23.31 + n, 0, D => { D.lad(0, 0, 1.1, H); D.faixa(4.5, 0.34); D.faixa(H - 0.42, 0.42); });
    // lateral oeste: corpo alto e cego enmarcado en ladrillo, corpo baixo con tres fiestras por piso
    cara(9.15, H, 50.26 + n, 0.05 + 9.15 / 2, Math.PI / 2, D => { D.lad(0, 0, 1.15, H); D.lad(8, 0, 1.15, H); D.faixa(H - 0.5, 0.5); }); cara(1.2, H, 49.65, 9.21 + n, 0, D => { D.lad(0, 0, 1.2, H); });
    cara(11.15, h, 49.06 + n, 9.2 + 11.15 / 2, Math.PI / 2, D => { concBaixa(D); for (const u of [1.9, 5.5, 9.2]) { concFiestra(D, u, 1, 1.65, 2.1); concFiestra(D, u, 4.85, 1.65, 1.6); } });
    // testeiros das ás: catro fiestriñas con arco de ladrillo
    const testeiro = D => { concBaixa(D); const W = D.W, { x, P } = D, v = 5.55, cs = [-3.45, -1.15, 1.15, 3.45].map(u => W / 2 + u); for (const c of cs) { D.x.fillStyle = CONC_LADRILLO; x.beginPath(); x.arc(P.X(c), P.Y(v), P.S(1.13), Math.PI, 0); x.fill(); D.lad(c - 1.13, v - 0.3, 2.26, 0.3); x.strokeStyle = 'rgba(232,206,186,.35)'; x.lineWidth = P.S(0.018); for (let k = 0; k <= 26; k++) { const a = Math.PI * (1 + k / 26); x.beginPath(); x.moveTo(P.X(c) + Math.cos(a) * P.S(0.7), P.Y(v) + Math.sin(a) * P.S(0.7)); x.lineTo(P.X(c) + Math.cos(a) * P.S(1.13), P.Y(v) + Math.sin(a) * P.S(1.13)); x.stroke(); } x.fillStyle = '#e6e5e0'; x.beginPath(); x.arc(P.X(c), P.Y(v), P.S(0.68), Math.PI, 0); x.fill(); D.r(c - 0.68, v - 0.31, 1.36, 0.32, '#e6e5e0'); concFiestra(D, c, 4.72, 0.86, 1.3, { arco: 1, luz: R() < 0.6 }); concPeitoril(D, c - 0.58, 1.16, 4.72); concFiestra(D, c, 1, 1.15, 1.9); } };
    cara(10.55, h, X(3, 13.6), 27.91 + n, 0, testeiro); cara(10.65, h, X(38.35, 49.05), 20.36 + n, 0, testeiro);
    cara(4.55, h, 3 - 0.01 - n, 23.3 + 2.28, -Math.PI / 2, D => { concBaixa(D); concFiestra(D, 2.3, 1, 1.4, 1.9); concFiestra(D, 2.3, 4.6, 1.4, 1.6); });
    // caras ao patio
    const patio = (D, us) => { concBaixa(D); for (const u of us) { concFiestra(D, u, 1, 1.45, 1.9); concFiestra(D, u, 4.05, 1.35, 2.35, { reixa: 1 }); } };
    cara(14.15, h, 13.61 + n, 13.72 + 14.15 / 2, Math.PI / 2, D => patio(D, [1.5, 4.3, 7.1, 9.9, 12.6])); cara(6.6, h, 38.34 - n, 13.72 + 3.3, -Math.PI / 2, D => patio(D, [1.4, 3.4, 5.4]));
    for (const [a, b] of [[13.6, 20.7], [31.3, 38.4]]) cara(b - a, h - 0.35, X(a, b), 13.73 + n, 0, D => patio(D, [1.25, 3.55, 5.85]));
    cara(10.6, h, 26, 14.86 + n, 0, D => { concBaixa(D); for (const u of [2.4, 5.3, 8.2]) { concPorta(D, u, 2, 2.95); concFiestra(D, u, 4.05, 1.75, 2.35, {}); } concRotulo(D, 5.3, 3.33, 0.34, 'CASA DO CONCELLO'); });
    for (const z of [14.3]) for (const [x, r] of [[20.69 - n, -Math.PI / 2], [31.31 + n, Math.PI / 2]]) cara(1.1, h, x, z, r, D => concBaixa(D));
    // beirís baixo as fiestras altas en relevo, baixantes
    for (const [x, z, a] of [[-0.4, -0.1, H], [50.35, -0.1, H], [-0.4, 23.45, H], [13.75, 28.05, h], [2.9, 28.05, h], [38.2, 20.5, h], [49.2, 20.5, h], [20.55, 14.95, h], [31.45, 14.95, h], [23.6, -0.1, H]]) { const g = new THREE.CylinderGeometry(0.055, 0.055, a + 1.4, 8); xform(g, x, y0 + a / 2 - 0.7, z); LB.vcol.add(colorize(g, '#2b2725')); }
    const varanda = (x0, z0, x1, z1, y) => { const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), po = (w, a, d, f, v) => { const g = boxGeo(w, a, d); xform(g, lerp(x0, x1, f), y0 + y + v, lerp(z0, z1, f), ry); LB.vcol.add(colorize(g, ferro)); }; for (const v of [0.08, 0.98]) po(L, 0.045, 0.05, 0.5, v); const k = Math.round(L / 0.13); for (let i = 0; i <= k; i++) po(0.024, 0.9, 0.024, i / k, 0.53); };
    // balcón da praza e balcón do patio, coas súas bandeiras
    caixa(LB.lad, 1.05, 0.26, 16.7, -0.82, y0 + 4.82, 12.8); caixa(LB.lad, 0.7, 0.2, 16.4, -0.65, y0 + 4.6, 12.8); caixa(LB.branco, 1.0, 0.05, 16.6, -0.8, y0 + 4.97, 12.8); varanda(-1.28, 4.55, -1.28, 21.05, 4.98); varanda(-0.32, 4.55, -1.28, 4.55, 4.98); varanda(-1.28, 21.05, -0.32, 21.05, 4.98);
    caixa(LB.lad, 9.6, 0.24, 0.85, 26, y0 + 3.92, 15.25); varanda(21.25, 15.62, 30.75, 15.62, 4.04); varanda(21.25, 14.9, 21.25, 15.62, 4.04); varanda(30.75, 14.9, 30.75, 15.62, 4.04);
    G.concelloFlags = []; ['galega', 'española', 'azul'].forEach((t, k) => { const u = [22.2, 26, 29.8][k], p = new THREE.CylinderGeometry(0.025, 0.025, 2.7, 6); xform(p, u, y0 + 5.6, 16.05, 0, 0.42); LB.metal.add(p); });
    // torrecilla tras a á da praza e chemineas
    caixa(LB.branco, 2.3, 3.4, 2.3, 10.9, y0 + H + 0.6, 6); caixa(LB.lad, 2.36, 0.4, 2.36, 10.9, y0 + H + 1.95, 6); caixa(LB.branco, 3.3, 0.14, 3.3, 10.9, y0 + H + 2.32, 6); { const g = hipRoof(2.3, 2.3, 0.75, 4, 0.58); xform(g, 10.9, y0 + H + 2.4, 6); LB.teito.add(g); }
    for (const [x, z] of [[2.2, 3.5], [30, 4.6]]) { caixa(LB.lad, 0.75, 1.9, 0.75, x, y0 + H + 1.5, z); caixa(LB.vcol, 0.95, 0.12, 0.95, x, y0 + H + 2.5, z, '#5a4038'); }
    // farois de forxa
    for (const [x, z, r] of [[-0.31, 6.95, -Math.PI / 2], [-0.31, 21.6, -Math.PI / 2], [10.1, 0.04, Math.PI], [20.2, 0.04, Math.PI], [30.3, 0.04, Math.PI], [40.4, 0.04, Math.PI]]) { campoFarol(LB, LB.luz, (g, b) => { xform(g, x, y0 + 4.05, z, r); b.add(g); }); const [a, b] = F.pt(x + Math.sin(r), z + Math.cos(r)); G.lamps.push({ x: a, y: y0 + 4.1, z: b }); }
  });
  // bandeiras sen escudo: mallas propias, porque ondean
  [['#f2f2ee', '#4a8fd0'], ['#b52a2a', '#e0b030'], ['#1f3f8c', '#e0b030']].forEach(([a, b], k) => { const c = cnv(96, 64), x = c.getContext('2d'), u = [22.2, 26, 29.8][k]; x.fillStyle = a; x.fillRect(0, 0, 96, 64); if (k === 0) { x.strokeStyle = b; x.lineWidth = 14; x.beginPath(); x.moveTo(0, 0); x.lineTo(96, 64); x.stroke(); } else if (k === 1) { x.fillStyle = b; x.fillRect(0, 16, 96, 32); } else { x.fillStyle = b; for (let i = 0; i < 12; i++) x.fillRect(46 + Math.cos(i * 0.5236) * 18, 30 + Math.sin(i * 0.5236) * 18, 4, 4); }
    const g = new THREE.Group(), [px, pz] = F.pt(u, 16.55); g.position.set(px, piso + 6.0 + sube(u, 16.55), pz); g.rotation.y = F.rot; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.5, 6, 6), std({ map: toTex(c, false), side: THREE.DoubleSide, roughness: 0.8 })); { const p = m.geometry.attributes.uv; for (let i = 0; i < p.count; i++) p.setXY(i, 1 - p.getY(i), p.getX(i)); } m.rotation.y = 0.5; m.userData.vivo = true; g.add(m); scene.add(g); G.concelloFlags.push(m); });
  concEscaleiras(B, scene, F, M, sube, varandaSolta(M, B)); concPatio(B, scene, F, M);
  G.namedZones.push({ n: 'Casa do Concello', p: frameRectPoly(F, -1, -0.5, 51, 33) }); (G.tesouros = G.tesouros || {}).mconc = [[F.pt(0, 0), F.pt(50, 0), F.pt(50, 30), F.pt(0, 30)], 4];
  for (const k in M) M[k].build(scene); _rng = vila;
}
/* porta de dúas follas de madeira e vidro con montante */
function concPorta(D, c, w, h) {
  const { ex, P, r } = D, u = c - w / 2; r(u - 0.1, -0.36, w + 0.2, h + 0.46, '#b9b3a4'); r(u, -0.36, w, h + 0.36, '#6f5a3c'); r(u, h - 0.12, w, 0.12, 'rgba(30,22,12,.5)');
  for (let k = 0; k < 2; k++) { const a = u + 0.12 + k * (w / 2 - 0.04), l = w / 2 - 0.2; r(a, 0.12, l, h - 1.05, '#2f3a3e'); r(a, h - 0.75, l, 0.6, '#66757b'); r(a + l * 0.15, 0.3, l * 0.2, h - 1.5, 'rgba(255,255,255,.12)'); r(a, 1, l, 0.07, '#6f5a3c'); ex.fillStyle = 'rgba(255,214,150,.85)'; ex.fillRect(P.X(a), P.Y(h - 0.93), P.S(l), P.S(h - 1.05)); ex.fillRect(P.X(a), P.Y(h - 0.15), P.S(l), P.S(0.6)); } r(c - 0.02, 0, 0.04, h - 0.9, 'rgba(20,14,8,.6)');
}
/* baldosa de barro 2 × 2 m, con cintas claras */
function concBaldosa() { const c = cnv(256, 256), x = c.getContext('2d'); x.fillStyle = '#8b6b55'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = RR(-14, 14); x.fillStyle = `rgb(${176 + v},${110 + v * 0.9},${78 + v * 0.7})`; x.fillRect(i * 32 + 1.5, j * 32 + 1.5, 29, 29); x.fillStyle = 'rgba(255,220,190,.12)'; x.fillRect(i * 32 + 3, j * 32 + 3, 26, 4); } for (let k = 0; k < 900; k++) { x.fillStyle = `rgba(30,18,10,${R() * 0.12})`; x.fillRect(R() * 256, R() * 256, 3, 2); } return toTex(c); }
const varandaSolta = (M, B) => (LB, x0, z0, x1, z1, y0, y1) => { const L = Math.hypot(x1 - x0, z1 - z0), k = Math.max(1, Math.round(L / 1.2)), ry = Math.atan2(-(z1 - z0), x1 - x0), rz = Math.atan2(y1 - y0, L); for (let i = 0; i <= k; i++) { const f = i / k, g = boxGeo(0.04, 1, 0.04); xform(g, lerp(x0, x1, f), lerp(y0, y1, f) + 0.5, lerp(z0, z1, f)); LB.vcol.add(colorize(g, '#26282a')); } for (const v of [0.5, 0.98]) { const g = boxGeo(Math.hypot(L, y1 - y0), 0.045, 0.045); g.rotateZ(rz); xform(g, (x0 + x1) / 2, (y0 + y1) / 2 + v, (z0 + z1) / 2, ry); LB.vcol.add(colorize(g, '#26282a')); } };
/* escalinata do patio; e na praza: descanso, chanzos cara ao sur e rampla branca cara ao norte */
function concEscaleiras(B, scene, F, M, sube, varanda) {
  const B2 = Object.assign({}, B, M);
  { const p = [26, 16.5]; rixido(B2, scene, F, ...p, LB => { const T = CONC.piso + sube(...p), n = Math.max(4, Math.round(T / 0.165)); const w = 8.6; const st = (z0, z1, h) => { const g = boxGeo(w, h + 1.2, z1 - z0, [2, 2]); xform(g, p[0], (h - 1.2) / 2, (z0 + z1) / 2); LB.chanzo.add(g); addSWRect(p[0] - w / 2, z0, p[0] + w / 2, z1, h); }; st(14.86, 15.9, T); for (let k = 1; k < n; k++) st(15.9 + (k - 1) * 0.33, 15.9 + k * 0.33, T * (n - k) / n); for (const s of [-1, 1]) varanda(LB, p[0] + s * (w / 2 - 0.1), 15.9, p[0] + s * (w / 2 - 0.1), 15.9 + (n - 1) * 0.33, T, 0.1); }); }
  { const p = [-1.3, 11]; rixido(B2, scene, F, ...p, LB => { const T = CONC.piso + sube(...p), a = 1.95, x0 = -0.32 - a, x1 = -0.32, n = Math.max(4, Math.round(T / 0.165)), zA = 9.1, zB = 12.4, st = (z0, z1, h) => { const g = boxGeo(a - 0.14, h + 1.2, z1 - z0, [2, 2]); xform(g, (x0 + x1) / 2 + 0.07, (h - 1.2) / 2, (z0 + z1) / 2); LB.chanzo.add(g); addSWRect(x0, z0, x1, z1, h); }; st(zA, zB, T); for (let k = 1; k < n; k++) st(zA - k * 0.34, zA - (k - 1) * 0.34, T * (n - k) / n);
      const zR = 23.8, m = 16; for (let k = 0; k < m; k++) addSWRect(x0, lerp(zB, zR, k / m), x1, lerp(zB, zR, (k + 1) / m), T * (1 - (k + 0.5) / m));
      const cu = (x, e, y1, bat, cor) => { const s = new THREE.Shape([[zA, -1.2], [zR, -1.2], [zR, y1], [zB, T + y1], [zA, T + y1]].map(q => new THREE.Vector2(...q))), g = new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: false }); g.rotateY(-Math.PI / 2); g.translate(x + e, 0, 0); bat.add(cor ? colorize(g, cor) : g); };
      cu(x0 + 0.12, a - 0.12, 0.012, LB.vcol, '#8f8b80'); cu(x0 - 0.02, 0.16, 0.14, LB.branco); varanda(LB, x0 + 0.06, zA, x0 + 0.06, zB, T + 0.1, T + 0.1); varanda(LB, x0 + 0.06, zB, x0 + 0.06, zR, T + 0.1, 0.1); varanda(LB, x0 + 0.06, zA, x0 + 0.06, zA - (n - 1) * 0.34, T, 0.05); }); }
}
/* patio de baldosa con paseo gris, macizos, xardineiras, bolardos con cadea e, ao oeste, sebe, muro e céspede */
function concPatio(B, scene, F, M) {
  const beira = x => 32.6 + x * 0.166, chan = (P, b, y, uv) => chanCosta(F, P, b, y, uv, 4, true);
  chan([[-2, 29], [62, 34], [62, beira(62) + 2.5], [-2, beira(-2) + 2.5]], M.lousa, 0.075, 4);
  chan([[13.7, 13.8], [38.3, 13.8], [38.3, 20.4], [50, 20.4], [50, beira(50)], [-1, beira(-1)], [-1, 28], [13.7, 28]], M.baldosa, 0.085, 2); chan([[24.4, 17.5], [27.6, 17.5], [28.6, beira(28.6)], [23.4, beira(23.4)]], M.lousa, 0.095, 4); chan([[-1, beira(-1)], [50, beira(50)], [50, beira(50) - 1], [-1, beira(-1) - 1]], M.lousa, 0.095, 4);
  for (let z = 19.6; z < 36; z += 3.2) for (const [a, b] of [[14.4, 24.2], [27.9, 38]]) if (z < beira(a) - 1.2) chan([[a, z], [b, z], [b, z + 0.22], [a, z + 0.22]], M.lousa, 0.093, 4);
  chan([[50.4, 0.4], [53, 0.4], [53, 34], [50.4, 34]], M.herba, 0.07, 4); chan([[53.5, -2], [57.4, -3], [57.4, 38], [53.5, 37]], M.herba, 0.07, 4); chan([[57.4, -3], [61.5, -4], [61.5, 40], [57.4, 38.6]], M.baldosa, 0.085, 2);
  const T = (x, z) => { const [a, b] = F.pt(x, z); return [a, terrainH(a, b), b]; }, pon = (bat, g, x, z, cor) => { const [a, y, b] = T(x, z); xform(g, a, y, b, F.rot); relRigid(g, a, b); bat.add(cor ? colorize(g, cor) : g); }, cx = (w, h, d, u, v, t, uv) => xform(boxGeo(w, h, d, uv), u, v, t), caixaCol = (x, z, hx, hz, h, tag) => { const [a, y, b] = T(x, z); addOBB(a, b, hx, hz, F.rot, h + 0.3, tag, y - 0.3); };
  const verdes = ['#33501f', '#3f5f28', '#4c6d30', '#2b451c'], mata = (x, z, r, y, sy = 1, k = 0) => { const g = new THREE.IcosahedronGeometry(r, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = 0.9 + Math.abs(Math.sin(p.getX(i) * 9 / r + p.getY(i) * 7 / r + p.getZ(i) * 8 / r)) * 0.18; p.setXYZ(i, p.getX(i) * q, p.getY(i) * q * sy, p.getZ(i) * q); } g.computeVertexNormals(); g.translate(0, y, 0); pon(B.vcol, g, x, z, verdes[Math.floor(cenHash(x, z, k) * 4)]); };
  // macizos curvos a carón da escalinata: bordo de barro, buxos redondos, cónicos e palmitos
  for (const s of [-1, 1]) { const X = u => 26 + s * u; for (let k = 0; k < 9; k++) { const u = 5.3 + k * 0.82, z = 18.9 - Math.pow(k / 8, 2) * 1.6 + (k < 1 ? -0.4 : 0), g = cx(0.86, 0.42, 0.28, 0, 0.18, 0, [2, 2]); pon(M.barro, g, X(u), z); } chan([[X(5), 15], [X(12), 15], [X(12), 17.2], [X(9), 18.4], [X(5), 18.7]].sort(() => 0), M.herba, 0.12, 4);
    mata(X(6.1), 17.4, 0.95, 1.1, 1.5); mata(X(8), 17.6, 1.25, 1.2, 1.15); mata(X(10.4), 17, 1, 1, 1); mata(X(9.4), 15.6, 1, 1.9, 1.7); mata(X(7), 18.4, 0.42, 0.4); mata(X(11.2), 18, 0.5, 0.45); caixaCol(X(8.6), 16.9, 3.6, 1.6, 1.6, 'xardín');
    for (const [u, z] of [[7.3, 16.1], [11.4, 15.6]]) { pon(B.wood, xform(new THREE.CylinderGeometry(0.12, 0.17, 1.6, 7), 0, 0.8, 0), X(u), z); for (let k = 0; k < 16; k++) { const g = new THREE.CircleGeometry(0.62, 7, -0.75, 1.5); g.translate(0.35, 0, 0); g.rotateX(-1.2); g.rotateZ((k % 3) * 0.45 - 0.25); g.rotateY(k * 0.785 + (k % 3) * 0.2); g.translate(0, 1.75, 0); const g2 = g.clone(); { const i = g2.index.array; for (let q = 0; q < i.length; q += 3) [i[q], i[q + 1]] = [i[q + 1], i[q]]; g2.computeVertexNormals(); } for (const q of [g, g2]) pon(B.vcol, q, X(u), z, k % 2 ? '#5c7444' : '#4b6338'); } } }
  // xardineiras de barro na beira da rúa con camelias
  for (const [x, l] of [[8, 11], [17.6, 5], [35.4, 5], [44.5, 9.5]]) { const z = beira(x) - 1.5, d = 1.7; for (const [w, e, u, t] of [[l, 0.22, 0, -d / 2], [l, 0.22, 0, d / 2], [0.22, d, -l / 2, 0], [0.22, d, l / 2, 0]]) { pon(M.barro, cx(w, 0.9, e, u, 0.35, t, [2, 2]), x, z); pon(M.pedra, cx(w + 0.08, 0.08, e + 0.08, u, 0.83, t), x, z); } pon(B.vcol, cx(l - 0.2, 0.7, d - 0.2, 0, 0.4, 0), x, z, '#3a2c1e'); caixaCol(x, z, l / 2 + 0.1, d / 2 + 0.1, 1.9, 'xardineira');
    for (let u = -l / 2 + 0.9; u < l / 2 - 0.4; u += 1.7) { pon(B.vcol, xform(new THREE.CylinderGeometry(0.05, 0.08, 1.2, 6), 0, 1.3, 0), x + u, z, '#5d5140'); for (let k = 0; k < 3; k++) mata(x + u + (k - 1) * 0.35, z + (k % 2 - 0.5) * 0.4, 0.72, 2 + k * 0.32, 0.95, k); } }
  // bolardos negros con cadea, papeleira e farois de pé
  { let ant = null; for (const x of [20.9, 23, 25, 27, 29, 31.1]) { const z = beira(x) - 0.7; pon(B.vcol, xform(new THREE.CylinderGeometry(0.06, 0.09, 0.9, 8), 0, 0.5, 0), x, z, '#17181a'); pon(B.vcol, xform(new THREE.SphereGeometry(0.085, 8, 6), 0, 1, 0), x, z, '#17181a'); const [a, y, b] = T(x, z); addCircCol0(a, b, 0.11, 1.2, 'bolardo', y - 0.2); if (ant !== null && x !== 27) for (let k = 0; k < 6; k++) { const f = (k + 0.5) / 6, u = lerp(ant, x, f), g = cx((x - ant) / 6 + 0.03, 0.035, 0.035, 0, 0.88 - Math.sin(Math.PI * f) * 0.16, 0); pon(B.vcol, g, u, beira(u) - 0.7, '#17181a'); } ant = x; } }
  pon(B.vcol, xform(new THREE.CylinderGeometry(0.25, 0.25, 1, 12), 0, 0.5, 0), 20.3, beira(20.3) - 1.4, '#2f3a30');
  for (const [x, z] of [[15.6, 26], [36.6, 24]]) { const [a, y, b] = T(x, z), yy = 3.1; pon(B.metalDark, xform(new THREE.CylinderGeometry(0.05, 0.1, yy, 8), 0, yy / 2, 0), x, z); pon(M.luz, xform(new THREE.CylinderGeometry(0.21, 0.12, 0.42, 6), 0, yy + 0.22, 0), x, z); pon(B.metalDark, xform(new THREE.CylinderGeometry(0.04, 0.28, 0.24, 6), 0, yy + 0.55, 0), x, z); G.lamps.push({ x: a, y: y + yy, z: b }); addCircCol0(a, b, 0.12, 3.4, 'farol', y - 0.2); }
  // lateral oeste: sebe, muro vello con varanda e muro de barro
  for (let z = 0.8; z < 21; z += 0.8) { const k = cenHash(51, z); pon(B.vcol, xform(new THREE.CylinderGeometry(0.05, 0.07, 0.9, 5), 0, 0.4, 0), 51.8, z, '#54483a'); mata(51.8 + (k - 0.5) * 0.3, z, 0.72, 0.95 + k * 0.15, 1.1, 2); mata(51.8 - (k - 0.5) * 0.3, z + 0.35, 0.62, 1.6 + k * 0.25, 1.05, 3); }
  for (let z = 0; z < 34; z += 2) { pon(M.formigon, cx(0.3, 1.6, 2.02, 0, 0.55, 0, [2, 1.6]), 53, z + 1); pon(M.barro, cx(0.3, 0.8, 2.02, 0, 0.12, 0, [2, 2]), 54, z + 1); pon(M.formigon, cx(0.38, 0.08, 2.02, 0, 0.55, 0, [2, 2]), 54, z + 1); for (const v of [1.6, 1.85]) pon(B.metalDark, cx(0.04, 0.04, 2.02, 0, v, 0), 53, z + 1); pon(B.metalDark, cx(0.05, 0.6, 0.05, 0, 1.6, 0), 53, z); } caixaCol(53.5, 17, 0.7, 17, 1.4, 'muro');
  concAparcadoiro(B, F, M, chan, pon);
}
/* coche aparcado que forma parte do escenario (tamén no aparcadoiro do parque, js/escolapios.js): M ten que levar os lotes chapa e vidro */
const cocheTipo = k => ['compacto', 'suv', 'furgoneta', 'berlina'][(k * 3 + 1) % 4];
function cocheFixo(B, M, F, pon, x, z, ry, k, y = 0) {
  const t = cocheTipo(k), T = CAR_TYPES[t], q = carGeos(t), e = 0.84, poe = (g, bat, cor, u = 0, v = 0, w = 0, xiro = 0) => { const c = g.clone(); if (xiro) c.rotateY(xiro); c.translate(u, v, w); c.scale(e, e, e); c.rotateY(ry); c.translate(0, y, 0); pon(bat, c, x, z, cor); };
  poe(q.bodyG, M.chapa, ['#d9d9d5', '#8f9499', '#24272b', '#a9adb1', '#2f3f58', '#d9d9d5', '#7b1f22', '#54595f', '#c9c4b4'][k % 9]); poe(q.glassG, M.vidro, '#11171c'); poe(q.trimG, B.vcol); poe(q.head, B.vcol, '#cfd6da'); poe(q.tail, B.vcol, '#7a1210'); for (const s of [-1, 1]) for (const f of [-1, 1]) poe(q.wheel, B.vcol, null, s * (T.W / 2 - 0.06), T.wr, f * T.wb / 2, s > 0 ? Math.PI : 0);
  const [a, b] = F.pt(x, z); addOBB(a, b, T.W * e / 2, T.L * e / 2, F.rot + ry, 1.5, 'coche', terrainH(a, b));
}
const loteChapa = () => new Batch(std({ vertexColors: true, roughness: 0.32, metalness: 0.35 })), loteVidro = () => new Batch(std({ vertexColors: true, roughness: 0.08, metalness: 0.4 }));
/* traseira: explanada de formigón entre a beirarrúa e a estrada, con coches en batería onde colle e en liña no estreito */
const concEstrada = x => -0.15 - (x + 1.2) * 0.161;   // beira da calzada
function concAparcadoiro(B, F, M, chan, pon) {
  const y = 0.18, fondo = 0.95; chan([[-1, -0.05], [50.2, -0.05], [50.2, concEstrada(50.2)], [8, concEstrada(8)], [-1, -0.2]], M.chan, y, 3); chan([[0, -0.05], [50.2, -0.05], [50.2, -fondo], [5.5, -fondo], [0, -0.3]], M.baldosa, y + 0.015, 2);
  const pv = G._frame; G._frame = { ox: F.ox, oz: F.oz, rot: F.rot }; for (let x = 0; x < 50; x += 2) addSWRect(x, concEstrada(x + 1), x + 2, 0, y); G._frame = pv;
  const coche = (x, z, ry, k) => cocheFixo(B, M, F, pon, x, z, ry, k, y);
  for (let k = 0, x = 28.6; x < 49.6; x += 2.45, k++) if (k !== 3) coche(x, -fondo - 0.3 - CAR_TYPES[cocheTipo(k)].L * 0.42, k % 5 === 2 ? Math.PI : 0, k);
  for (const [k, x] of [[10, 14.6], [12, 24.4]]) coche(x, concEstrada(x) + 0.95, -Math.PI / 2 - 0.16, k);
}
/* formigón: chan con xuntas e manchas, ou muro vello con regueiros de brión */
function concFormigon(muro) {
  const S = 512, c = cnv(S, S), x = c.getContext('2d'); x.fillStyle = muro ? '#8d8b80' : '#8b867c'; x.fillRect(0, 0, S, S); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '225,220,205' : '30,28,22'},${R() * 0.12})`; x.fillRect(R() * S, R() * S, RR(1, 5), RR(1, 3)); }
  if (muro) for (let i = 0; i < 46; i++) { const a = R() * S, l = RR(0.3, 1) * S, w = RR(4, 26), g = x.createLinearGradient(0, 0, 0, l); g.addColorStop(0, ['rgba(32,36,24,.6)', 'rgba(56,64,36,.5)', 'rgba(24,24,20,.45)'][i % 3]); g.addColorStop(1, 'rgba(40,42,30,0)'); x.fillStyle = g; for (const o of [0, -S]) x.fillRect(a + o, 0, w, l); }
  else { for (let i = 0; i < 14; i++) { const a = RR(60, S - 60), b = RR(60, S - 60), r = RR(16, 60), g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, 'rgba(48,42,34,.3)'); g.addColorStop(1, 'rgba(48,42,34,0)'); x.fillStyle = g; x.fillRect(a - r, b - r, 2 * r, 2 * r); } x.fillStyle = 'rgba(40,36,30,.6)'; x.fillRect(0, 0, S, 3); x.fillRect(0, 0, 3, S); }
  return toTex(c);
}
/* as bandeiras ondean co vento */
function updateConcello(dt) {
  const fl = G.concelloFlags; if (!fl) return;
  for (let k = 0; k < fl.length; k++) { const p = fl[k].geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = 0.75 - p.getY(i); p.setZ(i, Math.sin(G.t * 2.6 + y * 3 + p.getX(i) * 4 + k) * 0.09 * y); } p.needsUpdate = true; }
}
