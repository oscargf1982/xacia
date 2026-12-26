'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Rúa de San Pedro, dos números 1 ao 10 ata o cruce con Doutor Casares
   Bloque longo de ladrillo gris con galerías corridas e baixos vermellos, bloque de recebo con
   balcóns en esquina, casa amarela do cruce, bólas de ferro, bancos, semáforos e frechas da calzada.
   Plantas segundo o Catastro; alzados, recreación propia a partir das fotos de Oscar. Comercios inventados.
   ========================================================== */
const SANPEDRO = {
  sur: { a: [355.9, -236.5], b: [305.8, -276.5], H: 20.5, g: 3.9, n: 6 },
  norte: { a: [328.8, -278.2], b: [347.7, -263.8], H: 20.4, g: 4, n: 6 },
  cor: { ladrillo: [138, 131, 120], recebo: '#a9a497', pizarra: '#3a3e42', vermello: '#7c3a30', amarela: '#bd9f60' },
};
{ const en = (x, z) => OSM.bldgs.find(b => b.cat && Math.abs(b.p[0][0] - x) < 0.08 && Math.abs(b.p[0][1] - z) < 0.08);
  for (const [k, x, z] of [['P24', 292.7, -262.1], ['P62', 347.7, -263.8, 2], ['P64', 342.9, -318], ['P51', 292.8, -309.2]]) { const b = en(x, z); if (b) { SANPEDRO[k] = b.p; b.modelo = 1; } }
  // o corpo baixo comparte vértice co bloque: búscase aparte
  const q = OSM.bldgs.find(b => b.cat && !b.modelo && Math.abs(b.p[0][0] - 347.7) < 0.08 && Math.abs(b.p[0][1] + 263.8) < 0.08); if (q) { SANPEDRO.P63 = q.p; q.modelo = 1; }
  if (SANPEDRO.P62 && SANPEDRO.P62.length > (SANPEDRO.P63 || []).length) [SANPEDRO.P62, SANPEDRO.P63] = [SANPEDRO.P63, SANPEDRO.P62]; }

/* atlas de fiestras brancas: 6 estados (cortina, persiana, escura…) de 1,5 × 1,45 m */
function sanpFiestras() {
  const w = 170, h = 164, n = 6, c = cnv(w * n, h), x = c.getContext('2d'), e = cnv(w * n, h), y = e.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0, 0, w * n, h);
  for (let k = 0; k < n; k++) { const o = k * w; x.fillStyle = '#dcdcd6'; x.fillRect(o, 0, w, h); for (const [a, u] of [[9, 71], [90, 71]]) { const g = x.createLinearGradient(o + a, 0, o + a + u, h); g.addColorStop(0, '#5f6d74'); g.addColorStop(0.45, '#8b999e'); g.addColorStop(0.55, '#55636a'); g.addColorStop(1, '#38444b'); x.fillStyle = g; x.fillRect(o + a, 9, u, h - 20); const luz = [1, 0, 1, 0, 1, 0][k]; if (luz) { y.fillStyle = 'rgba(255,214,150,.8)'; y.fillRect(o + a, 9, u, h - 20); }
      if (k % 3 === 1) { x.fillStyle = 'rgba(226,224,214,.82)'; x.fillRect(o + a, 9, u, h - 20); for (let j = 0; j < 9; j++) { x.fillStyle = 'rgba(120,118,110,.25)'; x.fillRect(o + a + j * 8, 9, 2, h - 20); } }
      if (k % 3 === 2) { const b = (h - 20) * [0.42, 0.95][k === 5 ? 1 : 0]; x.fillStyle = '#cfcdc4'; x.fillRect(o + a, 9, u, b); y.fillStyle = '#000'; y.fillRect(o + a, 9, u, b); for (let j = 9; j < 9 + b; j += 6) { x.fillStyle = 'rgba(80,80,74,.3)'; x.fillRect(o + a, j, u, 1.5); } } } x.fillStyle = '#a7a7a0'; x.fillRect(o, h - 7, w, 7); }
  return nightMat(std({ map: toTex(c, false), emissiveMap: toTex(e, false), emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.4 }), 0, 0.55);
}
/* baixo comercial pintado: `fn` recibe o lapis en metros; as zonas acesas van no segundo lenzo */
function sanpBaixo(l, h, fn, k = 52) {
  const c = cnv(l * k, h * k), x = c.getContext('2d'), e = cnv(l * k, h * k), y = e.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0, 0, e.width, e.height);
  const Q = (a, b, u, v, col, luz) => { x.fillStyle = col; x.fillRect(a * k, (h - b - v) * k, u * k, v * k); if (luz) { y.fillStyle = luz; y.fillRect(a * k, (h - b - v) * k, u * k, v * k); } }, T = (t, a, b, s, col, m, luz) => { for (const [q, f] of [[x, col], luz ? [y, luz] : [0]]) if (q) { q.fillStyle = f; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `800 ${s * k}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`; q.fillText(t, a * k, (h - b) * k, m * k); } };
  const vidro = (a, b, u, v, luz = 'rgba(255,222,170,.5)') => { const g = x.createLinearGradient(a * k, 0, (a + u) * k, h * k); g.addColorStop(0, '#3a4850'); g.addColorStop(0.5, '#73848a'); g.addColorStop(0.6, '#46555c'); g.addColorStop(1, '#2a353b'); Q(a, b, u, v, '#39464d', luz); x.fillStyle = g; x.fillRect(a * k, (h - b - v) * k, u * k, v * k); };
  fn(Q, T, vidro); for (let i = 0; i < l * 14; i++) Q(R() * l, R() * h * 0.6, 0.03 + R() * 0.1, 0.05 + R() * 0.3, `rgba(40,36,28,${R() * 0.07})`);
  return nightMat(std({ map: toTex(c, false), emissiveMap: toTex(e, false), emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.7 }), 0, 0.8);
}
/* balcón: lousa, varanda de ferro e porta escura detrás */
function sanpBalcon(L, K, x, y, w, f, z = 0, ton = '#8d887c') { const cx = (bat, sx, sy, sz, a, b, c, col) => K.pon(L[bat], obraCaixa(sx, sy, sz, a, b, c), col); cx('vcol', w, 0.16, f, x, y, z + f / 2, ton); for (const h of [0.45, 1.0]) cx('vcol', w, 0.04, 0.04, x, y + h, z + f - 0.04, '#25282a'); for (const s of [-1, 1]) for (const h of [0.45, 1.0]) cx('vcol', 0.04, 0.04, f, x + s * (w / 2 - 0.02), y + h, z + f / 2, '#25282a'); const n = Math.round(w / 0.16); for (let k = 0; k <= n; k++) cx('vcol', 0.022, 0.95, 0.022, x - w / 2 + k * w / n, y + 0.53, z + f - 0.04, '#25282a'); }
/* cara de recebo con fiestras repartidas nunha grella regular; `salta(i, k)`: oco sen fiestra */
function sanpCara(L, a, b, o) {
  const K = obraCara(a, b), n = Math.max(1, Math.floor((K.L - 0.8) / (o.paso || 3.1))), p = K.L / n, fh = (o.H - o.g) / o.n; for (let i = 0; i < o.n; i++) for (let k = 0; k < n; k++) { if (o.salta && o.salta(i, k, n)) continue; const y = o.g + i * fh + fh * 0.52, x = (k + 0.5) * p, w = o.w || (k % 3 === 1 ? 1.9 : 1.35); K.pon(L.fies, obraCadro(w, 1.3, (i * 5 + k * 3 + (o.s || 0)) % 6, 6, x, y, 0.03)); K.pon(L.vcol, obraCaixa(w + 0.16, 0.06, 0.12, x, y - 0.68, 0.05), '#bdb9ad'); } return K;
}

function buildSanPedro(B, scene) {
  const S = SANPEDRO; if (!S.P24 || !S.P62 || !S.P64) return; const vila = _rng; _rng = mulberry32(7523);
  const W = { ox: 0, oz: 0, rot: 0, pt: (x, z) => [x, z], inv: (x, z) => [x, z] }, of = k => ({ polygonOffset: true, polygonOffsetFactor: k, polygonOffsetUnits: k });
  const M = { ...obraLotes(S.cor.ladrillo), fies: new Batch(sanpFiestras(), { cast: false }), pinta: new Batch(sanpMarcas(), { cast: false }) }; Object.assign(M.pinta.mat, of(-6)); const A = Object.assign({}, B, M);
  rixido(A, scene, W, 330, -256, (L, g) => sanpSur(L, g)); rixido(A, scene, W, 338, -271, (L, g) => sanpNorte(L, g)); if (S.P51) rixido(A, scene, W, 299, -300, (L, g) => sanpAmarela(L, g));
  sanpRua(B, M, W, obraPon(W)); for (const k in M) M[k].build(scene); _rng = vila;
}

/* nº 2 a 8: seis andares de ladrillo gris con bandas de galería, soportais e tendas */
function sanpSur(L, scene) {
  const S = SANPEDRO, { a, b, H, g, n } = S.sur, K = obraCara(a, b), l = K.L, fh = (H - g) / n, v = 0.85, cx = (bat, sx, sy, sz, x, y, z, c, t, ry) => K.pon(L[bat], obraCaixa(sx, sy, sz, x, y, z, t, ry), c), T2 = [2, 2];
  L.cal.add(colorize(obraPlanta(S.P24, -1.2, H - 0.1), '#a39b8c')); L.vcol.add(colorize(obraPlanta(S.P24, H - 0.1, H + 0.06), S.cor.pizarra));
  cx('lad', l, 0.4, v + 0.1, l / 2, g + 0.2, v / 2, 0, T2); cx('vcol', l, 0.06, v, l / 2, g - 0.02, v / 2, '#b9b4a6');
  // módulos: galería longa, fiestras soltas, galería curta e terraza metida
  const mod = l / 4, pezas = [[0.35, 6.6, 'g'], [7.5, 1.45, 'f'], [9.5, 1.45, 'f'], [11.35, 2.9, 'g'], [14.4, 1.35, 't']], e = mod / 16;
  for (let i = 0; i < n; i++) { const y = g + 0.4 + i * fh, bh = fh - 1.45; cx('lad', l, bh, v, l / 2, y + bh / 2, v / 2, 0, T2);
    for (let m = 0; m < 4; m++) for (const [u0, w0, t] of pezas) { const w = w0 * e, u = m * mod + (m % 2 ? mod - (u0 + w0) * e : u0 * e), yy = y + bh; 
      if (t === 't') { cx('vcol', w, 1.42, 0.05, u + w / 2, yy + 0.72, 0.02, '#23262a'); cx('vcol', w, 0.05, 0.05, u + w / 2, yy + 0.3, v - 0.05, '#25282a'); for (let k = 0; k < 7; k++) cx('vcol', 0.025, 0.32, 0.025, u + (k + 0.5) * w / 7, yy + 0.14, v - 0.05, '#25282a'); continue; }
      const q = Math.round(w / 1.6) || 1; cx('cal', w, 1.42, v - 0.08, u + w / 2, yy + 0.71, (v - 0.08) / 2, '#d3d0c4', [4, 4]); for (let k = 0; k < q; k++) K.pon(L.fies, obraCadro(w / q, 1.4, (i * 7 + k * 5 + m * 3 + (u0 | 0)) % 6, 6, u + (k + 0.5) * w / q, yy + 0.71, v - 0.07 + 0.005)); if (t === 'g') cx('vcol', w, 0.05, 0.1, u + w / 2, yy + 0.02, v, '#c9c7bd'); }
    // piares de ladrillo entre ocos
    for (let m = 0; m < 4; m++) { const O = pezas.map(([u, w]) => m % 2 ? [mod - (u + w) * e, w * e] : [u * e, w * e]).sort((p, q) => p[0] - q[0]); let x = 0; for (const [u, w] of [...O, [mod, 0]]) { if (u - x > 0.02) cx('lad', u - x, 1.46, v, m * mod + (x + u) / 2, y + bh + 0.72, v / 2, 0, T2); x = u + w; } } }
  // beiril de lousa inclinado e canto lateral
  { const f = new THREE.Shape([[-1.2, H], [-1.18, H + 0.12], [1.5, H + 1.3], [1.5, H]].map(q => new THREE.Vector2(...q))); const g2 = new THREE.ExtrudeGeometry(f, { depth: l + 0.3, bevelEnabled: false }); g2.rotateY(Math.PI / 2); g2.translate(-0.15, 0, 0); K.pon(L.vcol, g2, S.cor.pizarra); } cx('vcol', l + 0.5, 0.14, 0.14, l / 2, H - 0.12, 1.12, '#8f9290');
  for (const x of [0.02, l - 0.02]) cx('lad', 0.12, H - g, v, x, (H + g) / 2, v / 2, 0, T2); for (const x of [mod, 3 * mod]) cx('vcol', 0.1, H - g, 0.1, x, (H + g) / 2, v + 0.05, '#85847c');
  // cara a Doutor Casares e traseiras
  const P = S.P24; sanpCara(L, [304.3, -276], [292.7, -262.1], { H, g, n, paso: 3 }); { const q = obraCara([304.3, -276], [292.7, -262.1]); q.pon(L.lad, obraCaixa(q.L, 0.5, 0.1, q.L / 2, g + 0.25, 0.08, T2)); }
  for (const [p, q] of [[[336.6, -214.1], [317.7, -230.3]], [[326.1, -239.7], [317.7, -230.3]], [[318.2, -248.9], [326.1, -239.7]]].slice(0, 1)) sanpCara(L, q, p, { H, g, n, paso: 3.1, s: 2 });
  // baixos: pano vermello con celosías de ladrillo, portais e tendas
  const N = ROTULOS.ruaSanPedro, rojo = (Q, x0, w) => { Q(x0, 0, w, g, S.cor.vermello); for (let y = 0; y < g; y += 0.32) Q(x0, y, w, 0.012, 'rgba(30,8,6,.16)'); Q(x0, 0, w, 0.72, '#a9aaa6'); for (const y of [1.55, 3.25]) for (let r = 0; r < 2; r++) for (let u = x0 + 0.5; u < x0 + w - 0.6; u += 0.3) Q(u + (r % 2) * 0.15, y + r * 0.17, 0.17, 0.11, '#1d0f0c'); }, portal = (Q, vidro, x0, w, num, T) => { Q(x0, 0, w, g, '#bfb29b'); for (let y = 0.6; y < g; y += 0.6) Q(x0, y, w, 0.015, 'rgba(70,58,40,.35)'); const p = x0 + w / 2 - 0.62; Q(p - 0.08, 0, 1.4, 2.75, '#4a3826'); vidro(p, 0.1, 0.72, 2.2); Q(p + 0.78, 0.1, 0.46, 2.2, '#7a5a38'); for (let y = 0.2; y < 2.2; y += 0.34) Q(p + 0.86, y, 0.3, 0.22, '#34444a', 'rgba(255,222,170,.4)'); vidro(p, 2.38, 1.24, 0.3); Q(p + 1.5, 1.3, 0.22, 0.34, '#8f9290'); T(num, x0 + w / 2, 3.05, 0.26, '#3a342a', 1); };
  const tenda = (Q, T, vidro, x0, w, nome, c1, c2) => { Q(x0, 0, w, g, '#8d897d'); vidro(x0 + 0.25, 0.45, w - 1.7, 2.35); vidro(x0 + w - 1.3, 0.08, 1.0, 2.7); for (let u = x0 + 0.25; u < x0 + w - 1.4; u += (w - 1.7) / Math.round((w - 1.7) / 1.5)) Q(u - 0.03, 0.45, 0.06, 2.35, '#d6d6d0'); Q(x0 + w - 1.36, 0.02, 0.06, 2.8, '#d6d6d0'); Q(x0 + w - 0.33, 0.02, 0.06, 2.8, '#d6d6d0'); Q(x0 + 0.15, 2.95, w - 0.3, 0.68, c1, '#0c0d10'); T(nome, x0 + w / 2, 3.28, 0.44, c2, w - 0.8, c2); for (let j = 0; j < 7; j++) Q(x0 + 0.5 + j * (w - 2.3) / 7, 0.5, 0.42, 0.3 + (j * 5 % 4) * 0.17, ['#b5633a', '#4a7a86', '#caa84a', '#7a8a5a', '#8a5a6a'][j % 5], '#5a4632'); };
  const m = l / 2; for (const h of [0, 1]) { const mat = sanpBaixo(m, g, (Q, T, vidro) => { Q(0, 0, m, g, '#8d897d'); if (!h) { rojo(Q, 0, 6.2); portal(Q, vidro, 6.2, 2.4, '8', T); rojo(Q, 8.6, 6.6); portal(Q, vidro, 15.2, 2.4, '6', T); tenda(Q, T, vidro, 17.6, 7.4, N[1], '#2c5a44', '#eee6cf'); Q(25, 0, m - 25, g, '#a39d90'); Q(25.6, 0.05, 3.2, 2.9, '#6f7673'); for (let y = 0.2; y < 2.9; y += 0.16) Q(25.6, y, 3.2, 0.03, 'rgba(20,24,24,.35)'); Q(29.6, 1.3, 1.6, 1.3, '#3a4348', 'rgba(255,222,170,.3)'); } else { portal(Q, vidro, 0.4, 2.4, '4', T); tenda(Q, T, vidro, 2.8, 8.2, N[2], '#d9d6cb', '#33507a'); tenda(Q, T, vidro, 11, 6.6, N[3], '#5b7f96', '#eef0ee'); portal(Q, vidro, 17.6, 2.4, '2', T); tenda(Q, T, vidro, 20, m - 20, N[0], '#33507a', '#f1e9cc'); } }); const p = new THREE.PlaneGeometry(m, g); p.translate(m * (h + 0.5), g / 2, 0.03); p.applyMatrix4(K.M); const o = new THREE.Mesh(p, mat); o.receiveShadow = true; scene.add(o); }
  for (let x = 1; x < l; x += 5.2) pushLampK(K, x, g - 0.2, 0.5, x % 3 < 1);
  obraMuroCol({ pt: (x, z) => [x, z] }, a, b, 14, H + 4, 'tellado'); obraMuroCol({ pt: (x, z) => [x, z] }, [304.3, -276], [292.7, -262.1], 7.5, H + 4, 'tellado');
  { const F = { pt: (x, z) => [x, z] }; obraMuroCol(F, [345.5, -223.5], [326.5, -238.9], 13, H + 4, 'tellado'); }
}
const pushLampK = (K, x, y, z, si) => { if (!si) return; const v = new THREE.Vector3(x, y, z).applyMatrix4(K.M); pushLamp({ x: v.x, y: v.y, z: v.z }); };

/* nº 1 e esquina con Doutor Casares: recebo gris, torre de balcóns, galería alta e baixos escuros */
function sanpNorte(L, scene) {
  const S = SANPEDRO, { a, b, H, g, n } = S.norte, C = S.cor.recebo, fh = (H - g) / n, H2 = 18.25, n2 = 5, T4 = [4, 4], W = { pt: (x, z) => [x, z] };
  L.cal.add(colorize(obraPlanta(S.P62, -1.2, H), C)); L.vcol.add(colorize(obraPlanta(S.P62, H, H + 0.14), S.cor.pizarra)); L.cal.add(colorize(obraPlanta(S.P64, -1.2, H2), '#a39c8c')); L.vcol.add(colorize(obraPlanta(S.P64, H2, H2 + 0.14), S.cor.pizarra)); if (S.P63) { L.cal.add(colorize(obraPlanta(S.P63, -1.2, 5.1), '#b4afa2')); L.vcol.add(colorize(obraPlanta(S.P63, 5.1, 5.2), '#77756e')); }
  // fronte a San Pedro: corpo voado agás na esquina de leste, onde van os balcóns
  const K = obraCara(a, b), l = K.L, v = 0.8, lb = 3.1, lv = l - lb, cx = (bat, sx, sy, sz, x, y, z, c, t) => K.pon(L[bat], obraCaixa(sx, sy, sz, x, y, z, t), c);
  cx('cal', lv, H - g, v, lv / 2, (H + g) / 2, v / 2, C, T4); cx('vcol', lv, 0.08, v, lv / 2, g, v / 2, '#7d796e'); cx('vcol', l + 0.4, 0.16, 1.3, l / 2, H + 0.1, 0.35, S.cor.pizarra); for (const x of [lv * 0.3, lv * 0.62]) { cx('vcol', 0.95, H - g - 0.4, 0.05, x, (H + g) / 2, v + 0.02, '#c9c9c3'); for (const d of [-0.25, 0, 0.25]) cx('vcol', 0.03, H - g - 0.4, 0.07, x + d, (H + g) / 2, v + 0.03, '#a3a49f'); cx('vcol', 0.1, H - g, 0.1, x + 0.62, (H + g) / 2, v + 0.06, '#8b8c87'); }
  for (let i = 0; i < n; i++) { const y = g + i * fh + fh * 0.5, F = (x, w, h, k) => { K.pon(L.fies, obraCadro(w, h, k % 6, 6, x, y, v + 0.025)); cx('vcol', w + 0.12, 0.05, 0.1, x, y - h / 2 - 0.03, v + 0.05, '#c2beb2'); }; F(lv * 0.09, 1.3, 1.25, i * 5 + 1); F(lv * 0.19, 0.7, 1.0, i * 3); F(lv * 0.41, 1.3, 1.25, i * 7 + 2); F(lv * 0.51, 0.7, 1.0, i + 3); F(lv * 0.73, 1.3, 1.25, i * 5 + 4); F(lv * 0.86, 1.1, 1.2, i * 7 + 1);
    // esquina: lousa que prolonga o balcón ata o canto, porta de cristal ao fondo; arriba de todo, galería branca
    const xb = lv + lb / 2, yb = g + i * fh; if (i === n - 1) { cx('cal', lb, fh * 0.42, 1.5, xb, yb + fh * 0.2, 0.75, C, T4); for (let k = 0; k < 2; k++) K.pon(L.fies, obraCadro(lb / 2, fh * 0.56, k * 2, 6, lv + (k + 0.5) * lb / 2, yb + fh * 0.68, 1.5)); cx('cal', lb, fh * 0.56, 1.45, xb, yb + fh * 0.68, 0.72, '#cfcdc4', T4); }
    else { sanpBalcon(L, K, xb, yb + 0.08, lb, 1.5, 0, '#96918a'); K.pon(L.fies, obraCadro(1.6, 2.1, (i * 5) % 6, 6, xb, yb + 1.2, 0.03)); const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(1.5, 0); s.lineTo(0, -0.55); const gg = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false }); gg.rotateY(-Math.PI / 2); gg.translate(l, yb + 0.02, 0); K.pon(L.vcol, gg, '#8d887e'); const lamp = new THREE.SphereGeometry(0.1, 8, 6); lamp.translate(xb, yb + fh - 0.12, 0.8); K.pon(L.vcol, lamp, '#d9d8d0'); } }
  // costado que mira á estación: fiestras illadas, balcóns no extremo e galería do primeiro andar
  const E = sanpCara(L, [347.7, -263.8], [362.2, -280.3], { H, g, n, paso: 3.2, w: 1.4, salta: (i, k, q) => k === q - 1 }); for (let i = 0; i < n; i++) { sanpBalcon(L, E, E.L - 1.6, g + i * fh + 0.08, 3, 1.1, 0, '#96918a'); E.pon(L.fies, obraCadro(1.6, 2.1, (i * 5 + 2) % 6, 6, E.L - 1.6, g + i * fh + 1.2, 0.03)); } E.pon(L.vcol, obraCaixa(0.1, H - 5, 0.1, 6.5, (H + 5) / 2, 0.07), '#8b8c87'); E.pon(L.cal, obraCaixa(4.4, 1.15, 1.3, 2.2, g + 1.55, 0.65, T4), '#c9c5b8'); for (let k = 0; k < 3; k++) E.pon(L.fies, obraCadro(1.45, 1.3, k + 1, 6, 0.75 + k * 1.46, g + 2.75, 1.3)); E.pon(L.vcol, obraCaixa(4.6, 0.12, 1.5, 2.2, g + 3.45, 0.7), '#6d6a62');
  sanpCara(L, [350.8, -295.7], [346.5, -299.2], { H, g: 5.4, n, paso: 2 });
  // bloque da esquina: dúas fachadas e o chafrán con galerías
  const o2 = { H: H2, g, n: n2 }, balc = (Kk, cols) => { const f2 = (H2 - g) / n2; for (let i = 0; i < n2; i++) for (const x of cols) sanpBalcon(L, Kk, x, g + i * f2 + 0.08, 2.6, 0.9, 0, '#938d80'); };
  const K1 = sanpCara(L, [319.1, -285.5], [328.8, -278.2], { ...o2, paso: 2.9 }), K2 = sanpCara(L, [342.9, -318], [319, -289.8], { ...o2, paso: 3.05, s: 3 }), K3 = obraCara([319, -289.8], [319.1, -285.5]); balc(K2, [4.6, 16.8, 29]); for (const Kk of [K1, K2, K3]) { Kk.pon(L.vcol, obraCaixa(Kk.L + 0.5, 0.16, 1.1, Kk.L / 2, H2 + 0.08, 0.3), S.cor.pizarra); Kk.pon(L.vcol, obraCaixa(Kk.L, 0.16, 0.12, Kk.L / 2, g, 0.05), '#7f796c'); }
  { const f2 = (H2 - g) / n2; for (let i = 0; i < n2; i++) { const y = g + i * f2; K3.pon(L.cal, obraCaixa(3.6, f2 - 1.45, 0.7, K3.L / 2, y + (f2 - 1.45) / 2, 0.35, T4), '#c3beb0'); K3.pon(L.cal, obraCaixa(3.6, 1.45, 0.66, K3.L / 2, y + f2 - 0.72, 0.33, T4), '#d9d7cd'); for (let k = 0; k < 2; k++) K3.pon(L.fies, obraCadro(1.8, 1.42, (i * 3 + k) % 6, 6, K3.L / 2 - 0.9 + k * 1.8, y + f2 - 0.72, 0.67)); } }
  // baixos
  const P1 = ROTULOS.portal1, esc = (Q, l) => { Q(0, 0, l, g, '#6b675f'); for (let y = 0.5; y < g; y += 0.5) Q(0, y, l, 0.014, 'rgba(20,18,14,.35)'); }, poe = (Kk, l, h, fn) => { const p = new THREE.PlaneGeometry(l, h); p.translate(l / 2, h / 2, 0.03); p.applyMatrix4(Kk.M); const o = new THREE.Mesh(p, sanpBaixo(l, h, fn)); o.receiveShadow = true; scene.add(o); }, loxa = (Q, T, vidro, x0, w, nome, c1, c2) => { vidro(x0 + 0.2, 0.55, w - 1.6, 2.1); vidro(x0 + w - 1.2, 0.06, 0.95, 2.6); Q(x0 + w - 1.32, 0.02, 0.08, 2.75, '#2a2d2f'); Q(x0 + 0.1, 2.85, w - 0.2, 0.66, c1, '#0c0d10'); T(nome, x0 + w / 2, 3.17, 0.4, c2, w - 0.7, c2); };
  poe(K, l, g, (Q, T, vidro) => { esc(Q, l); loxa(Q, T, vidro, 0.3, 6.4, P1[1], '#8a2f2a', '#f3eee0'); Q(7, 0, 2.6, g, '#a59c8a'); vidro(7.6, 0.1, 1.3, 2.4); Q(8.22, 0.1, 0.06, 2.4, '#2a2d2f'); T('1', 8.25, 2.85, 0.3, '#2c2a25', 1); loxa(Q, T, vidro, 9.9, 5.4, P1[0], '#e3e2da', '#3a5a48'); loxa(Q, T, vidro, 15.6, 5, ROTULOS.emprego, '#2f62a8', '#f0f3f6'); Q(20.9, 0.05, 2.5, 2.9, '#c9c7be'); for (let u = 21.1; u < 23.3; u += 0.25) Q(u, 0.05, 0.03, 2.9, 'rgba(60,58,50,.4)'); });
  const N = [['MOBLES O NIÑO', '#5a4632', '#efe4c8'], ['A MAZÁ RISEIRA', '#4d7a3c', '#f4efdc']]; poe(K2, K2.L, g, (Q, T, vidro) => { Q(0, 0, K2.L, g, '#857f72'); for (let y = 0.5; y < g; y += 0.5) Q(0, y, K2.L, 0.014, 'rgba(30,26,18,.3)'); for (let k = 0; k < 4; k++) { const x0 = 0.6 + k * 9.1; if (k === 1) { Q(x0 + 3, 0, 2.6, g, '#a59c8a'); vidro(x0 + 3.6, 0.1, 1.4, 2.4); T('132', x0 + 4.3, 2.85, 0.28, '#2c2a25', 1); Q(x0 + 6.2, 0.05, 2.6, 2.9, '#73766f'); continue; } if (k === 2) { Q(x0, 0.05, 3.2, 3, '#8b8f8c'); for (let y = 0.2; y < 3; y += 0.18) Q(x0, y, 3.2, 0.03, 'rgba(20,24,24,.35)'); Q(x0 + 4.2, 1.2, 1.5, 1.4, '#39464d'); continue; } loxa(Q, T, vidro, x0, 8, ...N[k === 0 ? 0 : 1]); } });
  poe(K1, K1.L, g, (Q, T, vidro) => { Q(0, 0, K1.L, g, '#857f72'); vidro(0.5, 0.5, 5.2, 2.3); for (const u of [2.2, 3.9]) Q(u, 0.5, 0.06, 2.3, '#d6d6d0'); vidro(6.2, 0.06, 1.1, 2.75); Q(0.3, 2.95, 7.2, 0.62, '#caa53c', '#0c0d10'); T('CAFÉ O SEMÁFORO', 3.9, 3.25, 0.4, '#2a2418', 6.4, '#b8a060'); Q(8.4, 0.05, 2.6, 2.8, '#5a4632'); }); poe(K3, K3.L, g, (Q, T, vidro) => { Q(0, 0, K3.L, g, '#857f72'); vidro(0.5, 0.06, 3.2, 2.75); Q(2.05, 0.06, 0.08, 2.75, '#d6d6d0'); Q(0.2, 2.95, 3.8, 0.62, '#caa53c'); });
  // garaxe de chapa no corpo baixo, cara á estación
  obraMuroCol(W, a, b, 24, H + 4, 'tellado'); obraMuroCol(W, [319.1, -285.5], [328.8, -278.2], 20, H2 + 4, 'tellado'); obraMuroCol(W, [342.9, -318], [319, -289.8], 15, H2 + 4, 'tellado'); obraMuroCol(W, [362.1, -306.1], [342.9, -318], 10, H2 + 4, 'tellado'); if (S.P63) obraMuroCol(W, [362.1, -306.1], [350, -291], 18, 9.1, 'tellado');
}

/* casa amarela do cruce: tres andares, marcos claros e tella */
function sanpAmarela(L, scene) {
  const S = SANPEDRO, P = S.P51, H = 9.7, C = S.cor.amarela; L.cal.add(colorize(obraPlanta(P, -1.2, H), C));
  { const K = obraCara([287.8, -302.4], [303.3, -293.7]), g = hipRoof(17.8, 6.9, 1.7, 4, 0.55); g.translate(K.L / 2, H, -3.45); K.pon(L.tile, g); K.pon(L.vcol, obraCaixa(18.7, 0.12, 7.8, K.L / 2, H - 0.03, -3.45), '#d9d2bd'); K.pon(L.vcol, obraCaixa(0.7, 1.7, 0.7, 13, H + 1.3, -3.6), '#5d574d'); }
  for (const [a, b, q] of [[[287.8, -302.4], [303.3, -293.7], [2.2, 5.2, 8.4, 11.6, 15]], [[303.3, -293.7], [308, -298.9], [1.9, 5.1]], [[308, -298.9], [292.8, -309.2], [2.5, 6, 10, 14.6]]]) { const K = obraCara(a, b), cx = (bat, sx, sy, sz, x, y, z, c) => K.pon(L[bat], obraCaixa(sx, sy, sz, x, y, z, [4, 4]), c); cx('cal', K.L, 0.8, 0.1, K.L / 2, 0.3, 0.02, '#9a9384'); for (const y of [3.35, 6.45]) cx('cal', K.L, 0.16, 0.1, K.L / 2, y, 0.03, '#dccf9f');
    for (let i = 0; i < 3; i++) q.forEach((x, k) => { const y = 1.9 + i * 3.08; if (!i && k === 1) { cx('vcol', 1.35, 2.6, 0.08, x, 1.3, 0.02, '#e2dcc8'); cx('wood', 1.05, 2.35, 0.1, x, 1.2, 0.03); return; } cx('cal', 1.95, 1.65, 0.06, x, y, 0.02, '#e2dcc8'); K.pon(L.fies, obraCadro(1.65, 1.35, (i * 5 + k * 3) % 6, 6, x, y, 0.06)); cx('cal', 2.05, 0.1, 0.18, x, y - 0.84, 0.06, '#e2dcc8'); }); cx('vcol', 0.09, H, 0.09, K.L - 0.15, H / 2, 0.07, '#8d8a80'); }
  obraMuroCol({ pt: (x, z) => [x, z] }, [287.8, -302.4], [303.3, -293.7], 7.6, H + 4, 'tellado');
}

/* marcas da calzada: frechas de fronte, de xiro e liña amarela */
function sanpMarcas() {
  const c = cnv(768, 256), x = c.getContext('2d'); x.fillStyle = '#e9e9e2'; const P = L => { x.beginPath(); L.forEach(q => x.lineTo(...q)); x.fill(); };
  P([[116, 250], [116, 110], [84, 110], [128, 6], [172, 110], [140, 110], [140, 250]]); P([[372, 250], [372, 110], [340, 110], [384, 6], [428, 110], [396, 110], [396, 150], [430, 128], [430, 100], [500, 150], [430, 196], [430, 168], [396, 190], [396, 250]]); x.fillStyle = '#d2a52c'; x.fillRect(512, 0, 256, 256);
  x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 1100; i++) { x.fillStyle = `rgba(0,0,0,${R() * 0.7})`; x.fillRect(R() * 768, R() * 256, RR(1, 6), RR(1, 5)); }
  return std({ map: toTex(c, false), transparent: true, depthWrite: false, roughness: 0.8 });
}
function sanpRua(B, M, W, pon) {
  // eixo da rúa dende o nº 10 ata o cruce: `s` metros cara ao cruce, `d` cara ao norte
  const a = [370.4, -236.3], b = [305.1, -286.2], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, P = (s, d) => [a[0] + ux * s - uz * d, a[1] + uz * s + ux * d], ry = Math.atan2(-ux, -uz);
  const marca = (s, d, w, h, k, xiro = 0) => { const n = Math.max(1, Math.ceil(h / 3)), g = new THREE.PlaneGeometry(w, h, 1, n), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, (k + 0.02 + u.getX(i) * 0.96) / 3); g.rotateX(-Math.PI / 2); g.rotateY(ry + xiro); const [x, z] = P(s, d), p = g.attributes.position; g.translate(x, 0, z); for (let i = 0; i < p.count; i++) p.setY(i, terrainH(p.getX(i), p.getZ(i)) + 0.075); M.pinta.add(g); };
  (G.semArbores = G.semArbores || []).push([P(16, -8), P(72, -8), P(72, -4.6), P(16, -4.6)], [P(22, 8), P(72, 8), P(72, 4.6), P(22, 4.6)]);
  // o pavimento chega ata a parede dos números 2 a 10, a rente da beirarrúa
  { const lo = new Batch(MAT.sidewalk, { cast: false }); chanCosta(W, [P(3.6, -8.8), P(75.8, -7.25), P(75.8, -6.95), P(3.6, -6.95)], lo, 0.145, 4, 3); lo.build(G.scene); const pv = G._frame; for (let s = 3.6; s < 75; s += 6) { const f = s + 3, d1 = 8.8 - (f - 3.6) * 0.0215, [cx, cz] = P(f, -(d1 + 6.95) / 2); G._frame = { ox: cx, oz: cz, rot: ry + Math.PI / 2 }; addSWRect(-3, -(d1 - 6.95) / 2, 3, (d1 - 6.95) / 2, 0.15); } G._frame = pv; }
  // frechas por carril: a dereita de quen vai cara ao cruce é o norte (d positivo)
  for (const s of [46, 62]) { marca(s, 2.3, 1.7, 4.2, s > 50 ? 1 : 0); marca(s - 5, -2.3, 1.7, 4.2, 0, Math.PI); }
  for (let s = 5; s < 68; s += 6) for (const d of [-4.28, 4.28]) if (!(d > 0 && s < 1)) marca(s + 3, d, 0.12, 6, 2);
  // bólas de ferro na beirarrúa sur, bancos e papeleira
  for (let s = 26; s < 67; s += 2.6) { const [x, z] = P(s, -5.05), y = terrainH(x, z), g = new THREE.SphereGeometry(0.24, 12, 9); g.translate(0, 0.47, 0); pon(B.vcol, g, x, z, '#2f3b38'); const q = new THREE.CylinderGeometry(0.08, 0.13, 0.28, 8); q.translate(0, 0.25, 0); pon(B.vcol, q, x, z, '#2f3b38'); addCircCol0(x, z, 0.25, 0.8, 'bolardo', y); }
  for (const s of [17.5, 23]) { const [x, z] = P(s, -7.7), an = ry - Math.PI / 2; for (const [w, h, d, y, o] of [[1.7, 0.06, 0.42, 0.47, 0], [1.7, 0.36, 0.05, 0.78, -0.22]]) pon(B.vcol, obraCaixa(w, h, d, 0, y, o), x, z, '#4a3123', an); for (const e of [-0.65, 0.65]) pon(B.vcol, obraCaixa(0.06, 0.48, 0.4, e, 0.24, 0), x, z, '#23282a', an); addOBB(x, z, 0.85, 0.24, an, 0.6, 'banco', terrainH(x, z)); }
  { const [x, z] = P(38, 6.1), g = new THREE.CylinderGeometry(0.2, 0.17, 0.75, 10); g.translate(0, 0.65, 0); pon(B.vcol, g, x, z, '#39443f'); addCircCol0(x, z, 0.22, 1.1, 'papeleira', terrainH(x, z)); }
  // árbores podadas, no sitio dos plátanos xenéricos
  for (const [s, d] of [[21, -5.6], [44, 5.6]]) { const [x, z] = P(s, d); escArbore(B, pon, x, z, 4, 0); addCircCol0(x, z, 0.16, 3, 'arbore', terrainH(x, z)); }
  // semáforos de brazo curvo e sinais de dirección
  const semaforo = (x, z, an, m, brazo) => { const f = (g, c, u = 0, v = 0) => { g.translate(u, v, 0); pon(B.vcol, g, x, z, c, an); }, q = new THREE.CatmullRomCurve3([[0, 0, 0], [0, 4, 0], [m * 0.25, 5.1, 0], [m * 1.2, 5.75, 0], [m * brazo, 5.9, 0]].map(p => new THREE.Vector3(...p))); f(new THREE.TubeGeometry(q, 22, 0.065, 7), '#2c3a36'); for (const [u, y] of [[m * (brazo - 0.1), 5.35], [m * 0.28, 2.75]]) { f(boxGeo(0.3, 0.92, 0.24), '#1d2422', u, y); for (let k = 0; k < 3; k++) { const o = new THREE.CylinderGeometry(0.1, 0.1, 0.03, 12); o.rotateX(Math.PI / 2); o.translate(u, y + 0.28 - k * 0.28, 0.13); pon(B.vcol, o, x, z, ['#4a1613', '#f0a52a', '#12351f'][k], an); const t = new THREE.CylinderGeometry(0.12, 0.12, 0.14, 10, 1, true, Math.PI / 2, Math.PI); t.rotateX(Math.PI / 2); t.translate(u, y + 0.3 - k * 0.28, 0.18); pon(B.vcol, t, x, z, '#1d2422', an); } } addCircCol0(x, z, 0.12, 5, 'semaforo', terrainH(x, z)); };
  // o frontal mira a quen chega por San Pedro; quedan en ámbar, porque o tráfico do xogo cede o paso sen semáforo
  semaforo(...P(68.2, 5.5), ry, -1, 3.2); semaforo(...P(68.2, -5.5), ry, 1, 2.6);
  { const [x, z] = P(57, 5.7), f = (w, h, y, c, o = 0) => pon(B.vcol, obraCaixa(w, h, 0.05, 0, y, o), x, z, c, ry); for (const e of [-0.55, 0.55]) pon(B.vcol, obraCaixa(0.07, 3.3, 0.07, e, 1.65, -0.05), x, z, '#7d8482', ry); for (let k = 0; k < 4; k++) { f(1.5, 0.3, 3.1 - k * 0.36, k === 2 ? '#e4e5e0' : '#d9dbd6'); f(1.42, 0.24, 3.1 - k * 0.36, ['#3a6ea8', '#e9eae5', '#7a4a2e', '#e9eae5'][k], 0.012); f(0.8, 0.07, 3.1 - k * 0.36, k % 2 ? '#2d3438' : '#eef0ee', 0.022); } addCircCol0(x, z, 0.4, 3.2, 'sinal', terrainH(x, z)); }
}
