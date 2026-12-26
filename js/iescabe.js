'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · IES Río Cabe, na Rúa de San Pedro
   Bloque de tres plantas con piares de ladrillo pardo, paneis ocre e persianas baixadas, celosía
   da escaleira, pórtico coas bandeiras, pavillóns baixos de tellado inclinado, muro branco
   con zócalo de ladrillo, alambrada, portais e coníferas.
   Planta segundo o Catastro; alzados, recreación propia a partir das fotos de Oscar.
   Marco LM.ies: fachada en z = 0 mirando á rúa; x corre de leste a oeste.
   ========================================================== */
const IES = {
  F: frameAt(0, 0, 426.3, -171.8, Math.atan2(0.606, -0.795)), H: 10.5,
  modelos: [[25, -20], [60, -44], [40, -12], [76.4, -20], [30, -3], [70, -30], [70, -2.2]],
  soar: [[-13.7, 9.8], [81, 9.8], [81, -39], [-2, -39]], verxa: 9.8,
  cor: { ocre: '#cfa257', branco: '#dcdbd3', crema: '#cfc9b9', gris: '#7f8a86', oxido: '#5a2c2c' },
};
for (const q of IES.modelos) { const [x, z] = IES.F.pt(...q), b = OSM.bldgs.find(o => o.cat && !o.modelo && inPoly(x, z, o.p)); if (b) b.modelo = 1; }

/* ---------- ferramentas comúns das obras de San Pedro e Caneiro ---------- */
/* pon(lote, xeometría, x, z, cor, xiro): peza solta nun marco F, apoiada no terreo */
const obraPon = F => (lote, g, x, z, cor, ry = 0) => { if (ry) g.rotateY(ry); const [a, c] = F.pt(x, z); g.rotateY(F.rot); g.translate(a, terrainH(a, c), c); relRigid(g, a, c); lote.add(cor ? colorize(g, cor) : g); return g; };
const obraCaixa = (sx, sy, sz, x, y, z, t, ry = 0) => xform(boxGeo(sx, sy, sz, t), x, y, z, ry);
/* marco dunha cara: a e b son os seus extremos, de esquerda a dereita vista desde fóra; z sae cara a quen mira */
const obraCara = (a, b, y = 0) => { const ry = -Math.atan2(b[1] - a[1], b[0] - a[0]), M = new THREE.Matrix4().makeRotationY(ry).setPosition(a[0], y, a[1]); return { L: Math.hypot(b[0] - a[0], b[1] - a[1]), ry, M, pon: (lote, g, cor) => { g.applyMatrix4(M); lote.add(cor ? colorize(g, cor) : g); return g; } }; };
/* volume recto sobre unha planta calquera */
function obraPlanta(P, y0, y1, t = 4) { const g = new THREE.ExtrudeGeometry(new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z))), { depth: y1 - y0, bevelEnabled: false }), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); for (let i = 0; i < p.count; i++) { const h = Math.abs(n.getX(i)) * 1, w = Math.abs(n.getZ(i)); Math.abs(n.getY(i)) > 0.5 ? u.setXY(i, p.getX(i) / t, p.getZ(i) / t) : u.setXY(i, (p.getX(i) * w - p.getZ(i) * h * Math.sign(n.getX(i) * n.getZ(i) || 1)) / t, p.getY(i) / t); } return g; }
/* colisión dun volume de planta convexa ou en pezas: caixa ao longo da cara a-b, con fondo cara a dentro */
function obraMuroCol(F, a, b, fondo, h, tag, base = -5) { const [ax, az] = F.pt(...a), [bx, bz] = F.pt(...b), l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, nx = uz, nz = -ux; addOBB((ax + bx) / 2 + nx * fondo / 2, (az + bz) / 2 + nz * fondo / 2, l / 2, Math.abs(fondo) / 2, -Math.atan2(uz, ux), h, tag, base); }

/* recebo claro con regueiros: a cor dálla cada peza */
function obraRecebo() {
  const S = 512, c = cnv(S, S), x = c.getContext('2d'); x.fillStyle = '#ece9e2'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 70; i++) { const a = R() * S, b = R() * S, l = RR(40, 220), g = x.createLinearGradient(0, b, 0, b + l); g.addColorStop(0, `rgba(70,66,56,${RR(0.02, 0.065)})`); g.addColorStop(1, 'rgba(70,66,56,0)'); x.fillStyle = g; for (const o of [0, -S]) x.fillRect(a, b + o, RR(3, 22), l); }
  for (let i = 0; i < 7000; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '255,255,250' : '50,46,38'},${R() * 0.09})`; x.fillRect(R() * S, R() * S, 2, 2); }
  return toTex(c);
}
/* ladrillo a fiadas, 2 × 2 m; `ton` = [r, g, b] */
function obraLadrillo(ton, var_ = 16, xunta = 'rgba(150,142,128,1)') {
  const S = 512, n = 28, h = S / n, w = S / 8, c = cnv(S, S), x = c.getContext('2d'); x.fillStyle = xunta; x.fillRect(0, 0, S, S);
  for (let r = 0; r < n; r++) for (let k = -1; k < 9; k++) { const v = (cenHash(r, (k + 8) % 8, 7) - 0.5) * 2 * var_, d = cenHash(r, (k + 8) % 8, 9) < 0.12 ? 0.74 : 1; x.fillStyle = `rgb(${(ton[0] + v) * d | 0},${(ton[1] + v * 0.8) * d | 0},${(ton[2] + v * 0.7) * d | 0})`; x.fillRect(k * w + (r % 2) * w / 2 + 1, r * h + 1, w - 2.2, h - 2.4); }
  for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '255,240,220' : '20,14,10'},${R() * 0.12})`; x.fillRect(R() * S, R() * S, 2, 2); }
  return toTex(c);
}
/* lámina con transparencia: malla de arame ou celosía */
function obraMalla() {
  const S = 128, c = cnv(S, S), x = c.getContext('2d'); x.strokeStyle = '#8d9492'; x.lineWidth = 3.4; for (let k = -S; k <= 2 * S; k += 32) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + S, S); x.stroke(); x.beginPath(); x.moveTo(k, S); x.lineTo(k + S, 0); x.stroke(); }
  return std({ map: toTex(c), alphaTest: 0.32, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.2 });
}
function obraLotes(ton) {
  return { cal: new Batch(std({ map: obraRecebo(), color: new THREE.Color(1.35, 1.33, 1.28), vertexColors: true, roughness: 0.95 })), lad: new Batch(std({ map: obraLadrillo(ton), color: new THREE.Color(1.5, 1.45, 1.4), roughness: 0.95 })), malla: new Batch(obraMalla(), { cast: false }) };
}
/* poste de farola de rúa ou arbore de rúa podada: ver escArbore (escolapios.js) */

/* atlas de fiestras do instituto: carpintería gris, persiana a distintas alturas e, de noite, luz por baixo */
function iesFiestras() {
  const w = 256, h = 170, c = cnv(w * 4, h), x = c.getContext('2d'), e = cnv(w * 4, h), y = e.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0, 0, w * 4, h);
  [1, 0.8, 0.94, 0.62].forEach((f, k) => { const o = k * w; x.fillStyle = '#b9bcbb'; x.fillRect(o, 0, w, h); const g = x.createLinearGradient(o, 0, o + w, h); g.addColorStop(0, '#39464f'); g.addColorStop(0.5, '#5f7079'); g.addColorStop(1, '#2c373f'); x.fillStyle = g; x.fillRect(o + 7, 7, w - 14, h - 14); y.fillStyle = 'rgba(255,232,190,.75)'; y.fillRect(o + 7, 7, w - 14, h - 14);
    const b = (h - 14) * f; x.fillStyle = '#b4bac0'; x.fillRect(o + 7, 7, w - 14, b); y.fillStyle = '#120f0a'; y.fillRect(o + 7, 7, w - 14, b); for (let j = 7; j < 7 + b; j += 5.5) { x.fillStyle = 'rgba(70,80,90,.33)'; x.fillRect(o + 7, j, w - 14, 1.5); }
    x.fillStyle = '#d6d8d6'; x.fillRect(o + w / 2 - 3, 7, 6, h - 14); y.fillStyle = '#000'; y.fillRect(o + w / 2 - 3, 0, 6, h); x.fillStyle = '#8d9190'; x.fillRect(o, h - 6, w, 6); });
  const map = toTex(c, false); return nightMat(std({ map, emissiveMap: toTex(e, false), emissive: 0xffffff, emissiveIntensity: 0, color: new THREE.Color(1.3, 1.3, 1.3), roughness: 0.5 }), 0, 0.5);
}
/* cadro co número k do atlas de n */
function obraCadro(w, h, k, n, x, y, z) { const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setX(i, (k + 0.01 + u.getX(i) * 0.98) / n); g.translate(x, y, z); return g; }

function buildIes(B, scene) {
  const vila = _rng; _rng = mulberry32(7301);
  const F = LM.ies = IES.F, C = IES.cor, H = IES.H, of = k => ({ polygonOffset: true, polygonOffsetFactor: k, polygonOffsetUnits: k });
  const M = { ...obraLotes([120, 99, 84]), verm: new Batch(std({ map: obraLadrillo([138, 72, 52]), roughness: 0.95 })), fies: new Batch(iesFiestras(), { cast: false }), chan: new Batch(std({ map: concFormigon(0), color: 0xc4bfb4, roughness: 0.95, ...of(-4) }), { cast: false }) };
  G.namedZones.push({ n: 'IES Río Cabe', p: IES.soar.map(q => F.pt(...q)) });
  (G.semArbores = G.semArbores || []).push([[-14, 13.4], [81, 13.4], [81, -38], [-2, -38]].map(q => F.pt(...q)));
  rixido(Object.assign({}, B, M), scene, F, 34, -8, (L, g) => { iesBloque(L, g); iesPavillons(L, g); });
  const pon = obraPon(F); iesPeche(B, M, scene, F, pon); iesXardin(B, M, F, pon);
  for (const k in M) M[k].build(scene); _rng = vila;
}

/* fachada de módulos: fiestra sobre panel ocre e piar de ladrillo, `n` módulos; escaleira: índice do módulo con celosía */
function iesFachada(L, a, b, n, H, escaleira = -1, inv = 0) {
  const K = obraCara(a, b), C = IES.cor, m = K.L / n, wv = m * 0.55, wl = m - wv, fh = (H - 0.35) / 3, cx = (bat, sx, sy, sz, x, y, z, cor, t) => K.pon(L[bat], obraCaixa(sx, sy, sz, x, y, z, t), cor);
  cx('cal', K.L, 0.35, 0.14, K.L / 2, 0.15, 0.05, '#a9a294', [4, 4]); cx('cal', K.L, H, 0.05, K.L / 2, H / 2, 0.0, C.ocre, [4, 4]);
  for (let k = 0; k < n; k++) { const x0 = k * m, xv = x0 + (inv ? wl : 0), xl = x0 + (inv ? 0 : wv);
    if (k === escaleira) { const w = wv * 0.72, xc = xv + wv * 0.42; cx('lad', wv - w + 0.1, H, 0.2, xv + wv - (wv - w) / 2, H / 2, 0.05, 0, [2, 2]); cx('vcol', w, H - 0.6, 0.06, xc, H / 2 - 0.3, 0.02, '#4b4a3f');
      for (let i = 0; i <= 8; i++) cx('vcol', 0.075, H - 0.6, 0.16, xc - w / 2 + i * w / 8, H / 2 - 0.3, 0.06, '#c0a256'); for (let y = 0.4; y < H - 0.6; y += 0.62) cx('vcol', w, 0.075, 0.13, xc, y, 0.06, '#b99b52'); for (const y of [fh, 2 * fh]) cx('cal', w, 0.34, 0.2, xc, y + 0.35, 0.05, C.ocre, [4, 4]); }
    else for (let i = 0; i < 3; i++) { const y = 0.35 + i * fh, h = fh * 0.53; K.pon(L.fies, obraCadro(wv - 0.12, h, (k * 5 + i * 3 + (k >> 1)) % 4, 4, xv + wv / 2, y + fh - h / 2 - 0.08, 0.045)); cx('vcol', wv, 0.07, 0.14, xv + wv / 2, y + fh - h - 0.1, 0.06, '#c9c7bf'); }
    cx('lad', wl, H, 0.24, xl + wl / 2, H / 2, 0.06, 0, [2, 2]);
    if (k % 3 === 1) { cx('vcol', 0.11, H - 0.2, 0.11, xl + 0.1, H / 2, 0.22, '#8b8f8e'); } }
  cx('vcol', K.L, 0.16, 0.2, K.L / 2, H - 0.02, 0.14, C.ocre);
}

function iesBloque(L, g) {
  const H = IES.H, C = IES.cor, cx = (bat, sx, sy, sz, x, y, z, cor, t, rx = 0) => { const q = boxGeo(sx, sy, sz, t); xform(q, x, y, z, 0, rx, 0); L[bat].add(cor ? colorize(q, cor) : q); };
  const fronte = [[0, 0], [65.4, 0], [65.4, -7.6], [6, -7.6], [-5.3, -6.6]], ala = [[-5.3, -6.6], [15.3, -64.4], [31.8, -58.6], [13.6, -7.4]];
  L.cal.add(colorize(obraPlanta(fronte, -1.2, H), C.crema)); L.cal.add(colorize(obraPlanta(ala, -1.2, H), C.crema));
  // corpo de atrás, máis baixo, con luces altas por riba do primeiro tellado
  cx('cal', 50.6, 9.4, 9.4, 39.9, 3.5, -12.2, C.branco, [4, 4]);
  // tellados: lousas finas de canto claro, cada unha un chanzo máis baixa
  const lousa = (sx, sz, x, y, z, rx) => { cx('vcol', sx, 0.26, sz, x, y, z, '#c2beb2', 0, rx); cx('vcol', sx - 0.16, 0.05, sz - 0.16, x, y + 0.15, z, '#6b6a66', 0, rx); };
  lousa(66.6, 8.9, 32.8, H + 0.16, -3.6, -0.022); lousa(51.8, 9.7, 40.2, 8.5, -12.4, -0.06); cx('cal', 0.3, 1.1, 1.7, 65.3, H - 0.62, -8.3, C.branco, [4, 4]);
  { const f = 0.45, P = [[-5.3 - f - 0.1, -6.6], [15.1 - f, -64.4 - f], [31.8 + f, -58.7 - f], [13.6 + f, -7.4]]; L.vcol.add(colorize(obraPlanta(P, H, H + 0.26), '#c2beb2')); L.vcol.add(colorize(obraPlanta(P.map(([x, z]) => [13.5 + (x - 13.5) * 0.985, -35 + (z + 35) * 0.99]), H + 0.26, H + 0.31), '#6b6a66')); const Q = [[-0.4, 0.75], [-5.9, -6.5], [6, -8]]; L.vcol.add(colorize(obraPlanta(Q, H + 0.03, H + 0.29), '#c2beb2')); }
  iesFachada(L, [0, 0], [65.4, 0], 14, H, 3); iesFachada(L, [15.3, -64.4], [-5.3, -6.6], 13, H, 6, 1); iesFachada(L, [14.4, -10], [31.8, -58.6], 11, H, 5);
  { const K = obraCara([65.2, -17], [14.5, -17]); for (let k = 0; k < 14; k++) for (const y of [1.4, 4.7]) K.pon(L.fies, obraCadro(2.3, 1.6, (k * 3 + (y | 0)) % 4, 4, 2 + k * 3.55, y + 0.8, 0.06)); }
  // costado cego de poñente: rexistro, foco e baixante
  cx('vcol', 0.1, H, 0.1, 65.5, H / 2, -7.2, '#a3a6a4'); cx('vcol', 0.25, 0.35, 0.3, 65.55, 6.2, -0.6, '#8b8f8e');
  // cheminea e casetóns
  cx('cal', 0.9, 1.5, 0.9, 20.8, H + 0.9, -3.4, '#dedcd4', [4, 4]); cx('vcol', 1.1, 0.12, 1.1, 20.8, H + 1.7, -3.4, '#8f8c84'); cx('cal', 9, 10.6, 6, 26.3, 4.2, -19.8, C.branco, [4, 4]); cx('vcol', 9.6, 0.2, 6.6, 26.3, 9.6, -19.8, '#8f8c84');
  iesPortico(L, g, cx);
  const F = IES.F; obraMuroCol(F, [65.4, 0], [0, 0], 7.6, H + 4, 'tellado'); obraMuroCol(F, [-5.3, -6.6], [15.3, -64.4], 17.4, H + 4, 'tellado'); obraMuroCol(F, [0, 0], [-5.3, -6.6], 6, H + 4, 'tellado'); addBoxCol(14.5, -16.9, 65.2, -7, 12, 'tellado'); addBoxCol(21.8, -22.8, 30.8, -16, 13, 'tellado');
}
/* pórtico: losa branca co letreiro, tres paneis, porta de vidro e as tres bandeiras */
function iesPortico(L, scene, cx) {
  const x0 = 8.2, x1 = 14.0, m = (x0 + x1) / 2, w = x1 - x0, B = '#d9d5c8', y = 3.25, z = 2.5;
  cx('cal', w + 0.3, 0.62, z + 0.2, m, y + 0.31, z / 2, B, [4, 4]); cx('vcol', w + 0.5, 0.1, z + 0.45, m, y + 0.66, z / 2, '#a9a598'); cx('cal', 1.7, y, 0.3, x0 + 0.85, y / 2, z - 0.2, B, [4, 4]); cx('cal', 0.75, y, 0.4, x0 + 3.35, y / 2, z - 0.2, B, [4, 4]); cx('cal', 1.05, y, 0.3, x1 - 0.52, y / 2, z - 0.2, B, [4, 4]); cx('cal', 0.25, y, z, x0 + 0.12, y / 2, z / 2, B, [4, 4]); cx('cal', 0.25, y, z, x1 - 0.12, y / 2, z / 2, B, [4, 4]);
  cx('cal', w + 1.2, 0.3, z + 1.3, m, 0.02, (z + 1) / 2, '#a19c90', [4, 4]); addSWRect(x0 - 0.6, 0, x1 + 0.6, z + 1.15, 0.17);
  for (const [a, b] of [[x0, x0 + 1.7], [x0 + 2.98, x0 + 3.72], [x1 - 1.05, x1]]) addBoxCol(a, z - 0.4, b, z, 4, 'ies');
  // letreiro, taboleiros e portas nun só debuxo
  const k = 110, c = cnv(w * k, 3.9 * k), x = c.getContext('2d'), Q = (a, b, u, v, col) => { x.fillStyle = col; x.fillRect(a * k, (3.9 - b - v) * k, u * k, v * k); }, T = (t, a, b, s, col, mx) => { x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${s * k}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`; x.fillText(t, a * k, (3.9 - b) * k, mx * k); };
  T('INSTITUTO DE EDUCACIÓN SECUNDARIA', w / 2, 3.56, 0.3, '#4c4a44', w - 0.5); Q(0.2, 1.55, 1.25, 1.15, '#2563b4'); T('IES RÍO CABE', 0.82, 2.42, 0.2, '#eef2f6', 1.1); for (let i = 0; i < 4; i++) Q(0.3, 2.08 - i * 0.13, i % 2 ? 0.7 : 1, 0.05, 'rgba(238,242,246,.8)'); Q(0.35, 1.62, 0.3, 0.06, '#f0c93c');
  for (const [a, b, u, v, q] of [[4.88, 1.4, 0.36, 0.5, '#f0efe9'], [5.3, 1.45, 0.36, 0.48, '#e4e8ea'], [4.9, 2.0, 0.34, 0.46, '#c9d9ea'], [5.3, 2.02, 0.36, 0.46, '#f0efe9']]) { Q(a, b, u, v, q); for (let i = 1; i < 5; i++) Q(a + 0.05, b + v * i / 5.4, u - 0.1, 0.018, 'rgba(50,60,70,.5)'); }
  { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.9), std({ map: toTex(c, false), transparent: true, roughness: 0.7 })); p.position.set(m, 1.95, z + 0.112); scene.add(p); }
  // porta de vidro e porta de madeira ao fondo do pórtico
  cx('vcol', 1.3, 2.6, 0.12, x0 + 2.35, 1.4, 0.3, '#a9702a'); cx('vcol', 0.08, 2.5, 0.14, x0 + 2.35, 1.4, 0.31, '#6f4617'); cx('vcol', 1.15, 2.7, 0.1, x0 + 4.25, 1.45, z - 0.35, '#d9dbd8'); cx('glass', 0.92, 2.4, 0.12, x0 + 4.25, 1.4, z - 0.35, 0); cx('vcol', 0.05, 0.5, 0.16, x0 + 4.6, 1.3, z - 0.35, '#3a3f42');
  // bandeiras caídas, sen vento: Galicia, España e Europa
  const bandeira = (px, cores) => { cx('vcol', 0.045, 2.6, 0.045, px, y + 1.9, z - 0.3, '#c9ccc9'); const q = cnv(64, 96), t = q.getContext('2d'); cores(t); const gm = new THREE.PlaneGeometry(0.62, 1.25, 6, 5), p = gm.attributes.position; for (let i = 0; i < p.count; i++) { const f = (p.getX(i) + 0.31) / 0.62; p.setXYZ(i, p.getX(i) * 0.62, p.getY(i) - f * 0.35, Math.sin(f * 9) * 0.06); } gm.computeVertexNormals(); const o = new THREE.Mesh(gm, std({ map: toTex(q, false), side: THREE.DoubleSide, roughness: 0.9 })); o.position.set(px + 0.22, y + 2.45, z - 0.3); scene.add(o); };
  bandeira(x0 + 2.1, t => { t.fillStyle = '#eef0f2'; t.fillRect(0, 0, 64, 96); t.strokeStyle = '#5c9fd6'; t.lineWidth = 20; t.beginPath(); t.moveTo(-6, 0); t.lineTo(70, 96); t.stroke(); }); bandeira(x0 + 2.75, t => { t.fillStyle = '#b3242c'; t.fillRect(0, 0, 64, 96); t.fillStyle = '#e8b92e'; t.fillRect(0, 24, 64, 48); }); bandeira(x0 + 3.4, t => { t.fillStyle = '#24449a'; t.fillRect(0, 0, 64, 96); t.fillStyle = '#e8c93e'; for (let i = 0; i < 12; i++) t.fillRect(30 + Math.cos(i * 0.5236) * 17, 46 + Math.sin(i * 0.5236) * 17, 5, 5); });
}
/* pavillóns baixos de poñente: tellados finos inclinados, muros ocre, panos brancos e porche */
function iesPavillons(L, scene) {
  const C = IES.cor, cx = (bat, sx, sy, sz, x, y, z, cor, t, rz = 0, rx = 0) => { const q = boxGeo(sx, sy, sz, t); xform(q, x, y, z, 0, rx, rz); L[bat].add(cor ? colorize(q, cor) : q); }, T4 = [4, 4];
  const perfil = (P, z0, z1, cor) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(P.map(q => new THREE.Vector2(...q))), { depth: z1 - z0, bevelEnabled: false }), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 4, u.getY(i) / 4); g.translate(0, 0, z0); L.cal.add(colorize(g, cor)); };
  const teito = (xa, ya, xb, yb, z0, z1) => { const l = Math.hypot(xb - xa, yb - ya), a = Math.atan2(yb - ya, xb - xa); cx('vcol', l, 0.24, z1 - z0, (xa + xb) / 2, (ya + yb) / 2 + 0.12, (z0 + z1) / 2, '#d3d2ca', 0, a); cx('vcol', l - 0.14, 0.04, z1 - z0 - 0.14, (xa + xb) / 2, (ya + yb) / 2 + 0.26, (z0 + z1) / 2, '#77756f', 0, a); };
  // corpo baixo de diante e tellado que voa ata tapar o porche
  perfil([[65.4, -1], [74.8, -1], [74.8, 3.35], [65.4, 4.35]], -4.5, 0, C.ocre); teito(65.3, 4.35, 80, 2.95, -5.2, 0.9);
  cx('cal', 3, 2.75, 0.08, 71.9, 1.4, 0.02, '#e6e5de', T4); for (let i = 0; i < 3; i++) cx('fies', 0.9, 0.55, 0.05, 70.95 + i * 0.97, 2.55, 0.06); cx('vcol', 0.05, 2.7, 0.1, 71.4, 1.4, 0.04, '#b9bbb8'); cx('vcol', 0.05, 2.7, 0.1, 72.4, 1.4, 0.04, '#b9bbb8'); cx('vcol', 0.35, 0.35, 0.12, 67, 3.2, 0.05, '#2b2f31');
  // corpo longo de atrás, máis alto: pano branco con fiestras corridas e pano ocre
  perfil([[64.8, -1], [74.8, -1], [74.8, 7], [64.8, 6]], -59.7, -4.6, C.ocre); teito(64.2, 5.95, 75.5, 7.08, -60, -4.1);
  cx('cal', 4.9, 1.9, 0.08, 67.7, 5.05, -4.57, '#e4e3dc', T4); for (let i = 0; i < 4; i++) cx('fies', 1.05, 0.6, 0.05, 66 + i * 1.12, 5.4, -4.52);
  { const K = obraCara([74.8, -4.8], [74.8, -59.6]); for (let k = 0; k < 14; k++) { K.pon(L.cal, obraCaixa(2.7, 1.5, 0.06, 2 + k * 3.85, 4.5, 0.02, T4), '#e4e3dc'); K.pon(L.fies, obraCadro(2.5, 0.75, k % 4, 4, 2 + k * 3.85, 5.65, 0.05)); if (k < 9) { K.pon(L.fies, obraCadro(2.2, 1.4, (k * 3) % 4, 4, 2 + k * 3.85, 1.75, 0.05)); if (k % 3 === 1) K.pon(L.vcol, obraCaixa(1.7, 2.3, 0.1, 2 + k * 3.85, 1.2, 0.05), '#6e4a26'); } } }
  // porche
  teito(74.8, 3.15, 78.4, 2.95, -39.6, -5.2); for (let z = -1; z > -39; z -= 3.7) { cx('cal', 0.42, 3.05, 0.42, 77.8, 1.5, z, z === -1 ? '#e6e5de' : C.ocre, T4); addBoxCol(77.58, z - 0.22, 78.02, z + 0.22, 7, 'ies'); } cx('cal', 3.5, 0.3, 39.6, 76.5, 0.02, -19.8, '#a7a296', T4); addSWRect(74.8, -39.6, 78.25, 0, 0.17); for (let z = -4; z > -39; z -= 7) { cx('vcol', 0.9, 0.05, 0.22, 76.4, 3.0, z, '#f2efe2'); }
  // á baixa do fondo: panos brancos entre piares ocre
  perfil([[74.6, -1], [108.8, -1], [108.8, 3.7], [74.6, 3.7]], -49.5, -39.6, '#dddcd5'); teito(74.3, 3.75, 109.3, 3.75, -50, -38.8); for (let k = 0; k <= 11; k++) { const x = 79 + k * 2.68; cx('cal', 0.62, 3.75, 0.24, x, 1.85, -39.55, C.ocre, T4); if (k < 11) cx('fies', 1.9, 0.62, 0.06, x + 1.34, 2.95, -39.55); }
  // construción pequena do patio
  cx('cal', 8.1, 4.6, 9.7, 60.4, 1.3, -44.4, '#dddcd5', T4); cx('vcol', 8.7, 0.22, 10.3, 60.4, 3.7, -44.4, '#a5a298');
  addBoxCol(65.4, -4.5, 74.8, 0, 8.3, 'tellado'); addBoxCol(64.8, -59.7, 74.8, -4.5, 11, 'tellado'); addBoxCol(74.6, -49.5, 108.8, -39.6, 7.7, 'tellado'); addBoxCol(56.3, -49.3, 64.8, -39.5, 7.6, 'tellado');
}

/* peche: sebe, muro branco co panel azul, portal corredizo, alambrada sobre ladrillo, piares e portal do aparcadoiro */
function iesPeche(B, M, scene, F, pon) {
  const C = IES.cor, zv = IES.verxa, T4 = [4, 4], T2 = [2, 2], cor = '#d9d7ce', cx = (bat, sx, sy, sz, x, y, z, c, t, ry) => pon(bat, obraCaixa(sx, sy, sz, 0, y, 0, t), x, z, c, ry);
  const col = (a, b, h, e = 0.14, tag = 'muro') => { const [ax, az] = F.pt(...a), [bx, bz] = F.pt(...b); addOBB((ax + bx) / 2, (az + bz) / 2, Math.hypot(bx - ax, bz - az) / 2, e, -Math.atan2(bz - az, bx - ax), h, tag, terrainH((ax + bx) / 2, (az + bz) / 2) - 0.5); };
  // alambrada: postes, tubo e malla, sobre zócalo de ladrillo
  const alambrada = (a, b, h = 1.95, zoc = 0.5) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2.9)), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]), s = l / n; for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, x = lerp(a[0], b[0], f), z = lerp(a[1], b[1], f), g = new THREE.PlaneGeometry(s, h - zoc), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * s / 0.36, u.getY(i) * (h - zoc) / 0.36); g.translate(0, (h + zoc) / 2, 0); pon(M.malla, g, x, z, 0, ry); cx(M.verm, s + 0.02, zoc + 0.4, 0.26, x, zoc / 2 - 0.2, z, 0, T2, ry); cx(B.vcol, s, 0.05, 0.05, x, h, z, '#9aa09d', 0, ry); }
    for (let k = 0; k <= n; k++) { const f = k / n; cx(B.vcol, 0.07, h + 0.1, 0.07, lerp(a[0], b[0], f), h / 2, lerp(a[1], b[1], f), '#8f9693', 0, ry); } col(a, b, h + 0.5); };
  const muro = (x0, x1, h, base = 0) => { if (base) cx(M.verm, x1 - x0, base + 0.4, 0.34, (x0 + x1) / 2, base / 2 - 0.2, zv, 0, T2); cx(M.cal, x1 - x0, h - base + (base ? 0 : 0.4), 0.26, (x0 + x1) / 2, (h + base) / 2 - (base ? 0 : 0.2), zv, cor, T4); cx(B.vcol, x1 - x0 + 0.06, 0.07, 0.34, (x0 + x1) / 2, h + 0.03, zv, '#b9b6ab'); col([x0, zv], [x1, zv], h + 0.5, 0.17); };
  const piar = (x, h) => { cx(M.cal, 0.72, h + 0.4, 0.5, x, h / 2 - 0.2, zv, cor, T4); cx(B.vcol, 0.8, 0.08, 0.58, x, h + 0.04, zv, '#b9b6ab'); col([x - 0.36, zv], [x + 0.36, zv], h + 0.5, 0.26, 'piar'); };
  // portal de barras: `gris` para o verde grisáceo do instituto
  const portal = (x0, x1, z, h, c, paso = 0.13) => { const l = x1 - x0, m = (x0 + x1) / 2; for (const y of [0.12, h - 0.35, h]) cx(B.vcol, l, 0.07, 0.05, m, y, z, c); for (let x = x0; x <= x1 + 0.01; x += paso) cx(B.vcol, 0.045, h - 0.1, 0.04, x, h / 2 + 0.05, z, c); col([x0, z], [x1, z], h + 0.4, 0.07, 'reixa'); };
  alambrada([-3.3, -32], [-13.7, zv], 2.0, 0.45); alambrada([-13.7, zv], [0.2, zv], 2.1, 0.45); muro(0.2, 5.2, 2.4); portal(6.9, 9.6, zv - 0.32, 2.05, '#7c8f8c'); alambrada([9.8, zv], [61.9, zv]); muro(61.9, 70.2, 2.45, 0.55); portal(70.5, 71.9, zv - 0.2, 2.1, '#73888a'); piar(74.1, 2.65); alambrada([74.5, zv], [79.7, zv], 2.15, 0.6); piar(80.1, 2.7); alambrada([-3.3, -32], [4, -32], 2, 0.3);
  // o portal escuro do aparcadoiro queda aberto, corrido por detrás da alambrada
  portal(74.6, 79.6, zv - 0.45, 2.0, '#33383a', 0.16); cx(B.vcol, 9.6, 0.05, 0.12, 83.2, 0.02, zv - 0.45, '#4a4d4e');
  // panel azul do centro e rexistros do muro
  { const c = cnv(180, 384), x = c.getContext('2d'); x.fillStyle = '#1f62b8'; x.fillRect(0, 0, 180, 384); x.fillStyle = '#eef3f8'; x.textAlign = 'center'; x.font = '700 30px "Barlow Condensed", Arial, sans-serif'; x.fillText('IES', 90, 160, 150); x.fillText('RÍO CABE', 90, 194, 150); x.fillStyle = 'rgba(238,243,248,.75)'; for (let i = 0; i < 3; i++) x.fillRect(24, 26 + i * 14, [96, 74, 110][i], 6); x.fillRect(24, 214, 132, 3); for (let i = 0; i < 2; i++) x.fillRect(34, 230 + i * 12, 112 - i * 30, 5);
    const g = new THREE.PlaneGeometry(1, 2.12); g.translate(0, 1.2, 0.14); const b = new Batch(std({ map: toTex(c, false), roughness: 0.5 }), { cast: false }); pon(b, g, 3.1, zv); b.build(scene); }
  cx(B.vcol, 0.34, 0.42, 0.05, 4.6, 1.98, zv + 0.15, '#e9ebe6'); cx(B.vcol, 0.24, 0.28, 0.06, 4.6, 1.98, zv + 0.16, '#33553f'); cx(B.vcol, 0.26, 0.16, 0.12, 4.35, 1.45, zv + 0.17, '#1c1f21');
  // armario eléctrico e sinal de prohibido estacionar
  cx(M.cal, 0.95, 1.75, 0.45, 25.6, 0.85, zv - 0.4, '#c9c8c0', T4); cx(B.vcol, 0.7, 0.75, 0.02, 25.6, 1.15, zv - 0.16, '#a9aca9');
  { const x = 15.4, z = zv + 0.35; cx(B.vcol, 0.06, 3, 0.06, x, 1.5, z, '#8f9594'); const d = (r, dz, c) => { const g = new THREE.CylinderGeometry(r, r, 0.02, 20); g.rotateX(Math.PI / 2); g.translate(0, 2.75, dz); pon(B.vcol, g, x, z, c); }; d(0.34, 0.045, '#a8252a'); d(0.26, 0.055, '#23458f'); const g = boxGeo(0.56, 0.08, 0.02); g.rotateZ(-0.785); g.translate(0, 2.75, 0.065); pon(B.vcol, g, x, z, '#a8252a'); cx(B.vcol, 0.62, 0.4, 0.03, x, 2.1, z + 0.05, '#dfe0dc'); const [a, b] = F.pt(x, z); addCircCol0(a, b, 0.08, 3, 'sinal', terrainH(a, b) - 0.3); }
}

/* sebe, coníferas, camiños de entrada e árbores podadas da beirarrúa */
function iesXardin(B, M, F, pon) {
  const c = new THREE.Color(), planta = (tipo, x, z, s, sy, h, sat, l, r) => { const [a, b] = F.pt(x, z), y = terrainH(a, b); arbore(tipo, a, y - 0.1, b, s, x * 1.7, c.setHSL(h, sat, l).convertSRGBToLinear(), sy); if (r) addCircCol0(a, b, r, 8, 'arbore', y - 1); };
  chanCosta(F, [[5.4, 9.9], [9.9, 9.9], [14.6, 3.5], [8, 3.5]], M.chan, 0.06, 5, 3); chanCosta(F, [[65.4, 9.9], [81, 9.9], [81, -39.6], [78, -39.6], [78, 0], [65.4, 0]], M.chan, 0.062, 5, 3); chanCosta(F, [[-13.6, 9.7], [80.6, 9.7], [80.6, 10.25], [-13.6, 10.25]], M.chan, 0.05, 5, 3);
  for (let x = -12.6; x < 0; x += 0.95) for (const [y, e] of [[0.85, 1.05], [1.75, 0.95]]) { const [a, b] = F.pt(x + cenHash(x, y) * 0.3, 8.4 + cenHash(x, y, 2) * 0.4); arbore('mata', a, terrainH(a, b) + y, b, e, x * 2.3, c.setHSL(0.27 + cenHash(x, y, 3) * 0.03, 0.42, 0.17 + cenHash(x, y, 4) * 0.05).convertSRGBToLinear(), e * 0.95); } obraMuroCol(F, [-13, 9.1], [0, 9.1], -1.4, 7, 'sebe');
  for (let z = 6; z > -31; z -= 1.15) { const x = -11.9 + (8.5 - z) * 0.24, [a, b] = F.pt(x + cenHash(z, 5) * 0.3, z); arbore('mata', a, terrainH(a, b) + 0.9 + cenHash(z, 1) * 0.35, b, 1.15, z * 2.3, c.setHSL(0.27 + cenHash(z, 3) * 0.03, 0.42, 0.18 + cenHash(z, 4) * 0.05).convertSRGBToLinear(), 1.25); }
  // coníferas do xardín de diante: as altas e escuras no medio, algunha máis nova cara aos lados
  for (const [x, z, s, sy, h, l] of [[26.4, 5, 0.95, 0.92, 0.36, 0.17], [30.6, 6.4, 1.05, 1.0, 0.22, 0.17], [38.6, 5.4, 0.95, 0.9, 0.33, 0.16], [47.5, 5.8, 0.72, 0.78, 0.34, 0.17], [53.6, 5.2, 0.62, 0.98, 0.3, 0.15], [58.2, 6.6, 0.5, 0.52, 0.42, 0.2], [61.2, 3, 0.42, 0.44, 0.4, 0.22]]) planta('cedro', x, z, s, sy, h, 0.34, l, 0.35);
  planta('florida', 43.2, 7.2, 0.5, 0.46, 0.05, 0.62, 0.36, 0.2); planta('mata', 68.3, 5.6, 0.75, 0.9, 0.17, 0.6, 0.38); planta('mata', 56, 7.6, 0.7, 0.6, 0.28, 0.4, 0.24); planta('mata', 20, 7.4, 0.8, 0.6, 0.29, 0.4, 0.22); planta('mata', 17.4, 1.2, 0.6, 0.55, 0.26, 0.4, 0.24);
  for (const [x, f] of [[20.6, 0], [36, 1], [50.4, 0], [66, 0]]) { escArbore(B, pon, x, IES.verxa + 1.55, 4.2, 0); const [a, b] = F.pt(x, IES.verxa + 1.55); addCircCol0(a, b, 0.18, 3, 'arbore', terrainH(a, b)); }
}
