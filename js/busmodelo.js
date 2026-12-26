'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · o bus urbano: modelo e postes
   Feito a partir das fotos que mandou Oscar: microbús vermello de 8 m con morro de furgoneta, cristais negros
   corridos, porta de dúas follas tras a roda dianteira, letreiro luminoso, aire no teito e o escudo do Concello.
   Non leva o nome do operador, a marca do fabricante nin a matrícula real.
   Eixos: +z cara a diante; a dereita (a porta) é −x.
   ========================================================== */
const BUS_L = 8, BUS_W = 2.1, BUS_ROXO = '#d3141b';
const BUS_EIXO = [3.08, -1.68], BUS_RODA = 0.37;
const BUS_PORTA = [2.16, 0.86];           // de diante a atrás
/* seccións de diante a atrás: z, medio ancho, y de abaixo, y de arriba */
const BUS_SEC = [[4, 0.8, 0.36, 0.86], [3.96, 0.9, 0.33, 1.02], [3.84, 0.97, 0.3, 1.16], [3.6, 1.01, 0.3, 1.3], [3.3, 1.03, 0.3, 1.44], [3.24, 1.03, 0.3, 1.5], [2.95, 1.04, 0.3, 1.87], [2.62, 1.05, 0.3, 2.3], [2.56, 1.05, 0.3, 2.37], [2.5, 1.05, 0.3, 2.68], [2.36, 1.05, 0.3, 2.76],
  [1.9, 1.05, 0.3, 2.82], [0.6, 1.05, 0.3, 2.84], [-1, 1.05, 0.3, 2.85], [-2.6, 1.05, 0.33, 2.85], [-3.7, 1.05, 0.4, 2.84], [-3.88, 1.04, 0.42, 2.79], [-3.97, 1.0, 0.44, 2.68], [-4, 0.96, 0.46, 2.55]];
const busEstreita = y => y < 1.35 ? 1 : 1 - 0.075 * (y - 1.35) / 1.5;   // os costados pechan cara arriba

/* escudo de Monforte: coroa, campo branco con seis roeles azuis, o T e a torre */
function busEscudo(x, cx, y, w) {
  const h = w * 1.35, l = cx - w / 2, yc = y + w * 0.62;
  x.save();
  x.fillStyle = '#c8202a'; x.beginPath(); x.ellipse(cx, y + w * 0.36, w * 0.43, w * 0.25, 0, 0, 7); x.fill();
  x.strokeStyle = '#e7b93a'; x.lineWidth = w * 0.07; for (const k of [-0.42, -0.2, 0, 0.2, 0.42]) { x.beginPath(); x.moveTo(cx + k * w * 0.85, y + w * 0.56); x.quadraticCurveTo(cx + k * w * 1.35, y + w * 0.2, cx, y + w * 0.1); x.stroke(); }
  x.fillStyle = '#e7b93a'; x.beginPath(); x.arc(cx, y + w * 0.06, w * 0.065, 0, 7); x.fill(); x.fillRect(cx - w * 0.43, y + w * 0.46, w * 0.86, w * 0.14); for (const k of [-0.4, -0.2, 0, 0.2, 0.4]) { x.beginPath(); x.arc(cx + k * w, y + w * 0.44, w * 0.06, 0, 7); x.fill(); }
  x.beginPath(); x.moveTo(l, yc); x.lineTo(l + w, yc); x.lineTo(l + w, yc + h * 0.62); x.quadraticCurveTo(l + w, yc + h, cx, yc + h); x.quadraticCurveTo(l, yc + h, l, yc + h * 0.62); x.closePath();
  x.fillStyle = '#f7f7f2'; x.fill(); x.save(); x.clip();
  x.fillStyle = '#f0cf3c'; x.fillRect(l, yc + h * 0.84, w, h * 0.2); x.fillRect(cx - w * 0.17, yc + h * 0.42, w * 0.34, h * 0.5); for (const k of [-0.17, -0.05, 0.07]) x.fillRect(cx + k * w, yc + h * 0.36, w * 0.1, h * 0.08);
  x.fillStyle = '#7a5a14'; x.fillRect(cx - w * 0.05, yc + h * 0.7, w * 0.1, h * 0.16); x.fillRect(cx - w * 0.03, yc + h * 0.52, w * 0.06, h * 0.08);
  x.fillStyle = '#1f6fc4'; for (const s of [-1, 1]) for (const k of [0.17, 0.42, 0.67]) { x.beginPath(); x.arc(cx + s * w * 0.33, yc + h * k, w * 0.105, 0, 7); x.fill(); }
  x.fillStyle = '#c8202a'; x.fillRect(cx - w * 0.16, yc + h * 0.1, w * 0.32, h * 0.065); x.fillRect(cx - w * 0.045, yc + h * 0.1, w * 0.09, h * 0.24);
  x.restore(); x.strokeStyle = '#8b8b86'; x.lineWidth = w * 0.015; x.stroke(); x.restore();
}
/* unha folla con todo: costado dereito, costado esquerdo, fronte e traseira. Devolve cor, luz de noite e as coordenadas */
function busTextura() {
  const S = Q === 'low' || isTouch ? 0.5 : 1, K = 240, W = 2048, H = 2048, c = cnv(W * S, H * S), e = cnv(W * S / 2, H * S / 2), x = c.getContext('2d'), n = e.getContext('2d');
  x.scale(S, S); n.scale(S / 2, S / 2); x.fillStyle = BUS_ROXO; x.fillRect(0, 0, W, H); n.fillStyle = '#000'; n.fillRect(0, 0, W, H);
  const SH = 700, Y = (y, f) => f + 690 - y * K;
  const vidro = (g, z0, z1, ya, yb, f, X, r = 14) => { const a = Math.min(X(z0), X(z1)), b = Math.max(X(z0), X(z1)), t = Y(yb, f), h = (yb - ya) * K; g.beginPath(); g.moveTo(a + r, t); g.arcTo(b, t, b, t + h, r); g.arcTo(b, t + h, a, t + h, r); g.arcTo(a, t + h, a, t, r); g.arcTo(a, t, b, t, r); g.closePath(); g.fill(); };
  for (const lado of [0, 1]) {                       // 0: dereito (diante á dereita da folla), 1: esquerdo
    const f = lado * SH, X = z => lado ? (4 - z) * K + 40 : (z + 4) * K + 40, seg = (z0, y0, z1, y1, cor, g) => { x.strokeStyle = cor; x.lineWidth = g; x.beginPath(); x.moveTo(X(z0), Y(y0, f)); x.lineTo(X(z1), Y(y1, f)); x.stroke(); };
    // brillos e pregues da chapa
    let g = x.createLinearGradient(0, Y(1.4, f), 0, Y(0.3, f)); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(0.35, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(40,0,0,.38)'); x.fillStyle = g; x.fillRect(0, Y(1.4, f), W, 1.15 * K);
    seg(3.6, 0.98, -3.9, 0.98, 'rgba(70,0,4,.55)', 3); seg(3.6, 0.965, -3.9, 0.965, 'rgba(255,170,160,.35)', 2); seg(2.5, 0.6, -1.1, 0.6, 'rgba(70,0,4,.5)', 3); seg(-2.3, 0.6, -3.9, 0.64, 'rgba(70,0,4,.5)', 3);
    for (const z of [2.36, 0.72, -0.25, -3.62]) seg(z, 0.35, z, z < -3 || z > 2 ? 2.6 : 1.36, 'rgba(70,0,4,.5)', 3);
    // banda de cristal negro
    x.fillStyle = '#0c0f13'; vidro(x, lado ? 2.28 : 0.8, -3.6, 1.38, 2.54, f, X); n.fillStyle = '#6b5a38'; vidro(n, lado ? 2.2 : 0.75, -3.5, 1.46, 2.46, f, X, 10);
    g = x.createLinearGradient(0, Y(2.54, f), 0, Y(1.38, f)); g.addColorStop(0, 'rgba(150,170,190,.30)'); g.addColorStop(0.45, 'rgba(120,140,160,.06)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; vidro(x, lado ? 2.28 : 0.8, -3.6, 1.38, 2.54, f, X);
    for (const z of lado ? [0.9, -0.3, -1.5] : [-0.3, -1.5]) seg(z, 1.4, z, 2.52, '#2b3036', 4);
    x.fillStyle = 'rgba(70,78,86,.35)'; for (let z = lado ? 1.8 : 0.4; z > -3.3; z -= 0.75) { x.beginPath(); x.ellipse(X(z), Y(1.42, f), 34, 62, 0, Math.PI, 0); x.fill(); }      // respaldos que se adiviñan
    // cristal da cabina
    x.fillStyle = '#10151a'; x.beginPath(); [[2.36 + 0.06, 1.42], [2.44, 2.2], [2.58, 2.22], [3.12, 1.58], [3.14, 1.42]].forEach(([z, y], i) => i ? x.lineTo(X(z), Y(y, f)) : x.moveTo(X(z), Y(y, f))); x.fill(); seg(2.86, 1.42, 2.86, 1.88, '#050607', 7);
    seg(3.17, 1.36, 3.14, 0.62, 'rgba(70,0,4,.5)', 3); x.fillStyle = '#5d1014'; x.fillRect(X(2.52) - 18, Y(1.24, f), 36, 9); x.fillStyle = '#d9dcde'; x.fillRect(X(2.52) - 16, Y(1.235, f), 32, 5);
    if (!lado) {                                     // vano da porta: interior escuro coas barras amarelas
      x.fillStyle = '#0a0c0e'; x.fillRect(X(BUS_PORTA[1]), Y(2.5, f), (BUS_PORTA[0] - BUS_PORTA[1]) * K, 2.14 * K); x.fillStyle = '#4a4e52'; x.fillRect(X(BUS_PORTA[1]) + 10, Y(0.62, f), 290, 34); x.fillStyle = '#6a6e72'; x.fillRect(X(BUS_PORTA[1]) + 10, Y(0.44, f), 290, 20);
      x.fillStyle = '#2c3a5c'; x.fillRect(X(1.1), Y(1.5, f), 90, 190); x.fillStyle = '#e8bf1c'; for (const z of [1.02, 1.5, 1.98]) x.fillRect(X(z), Y(2.3, f), 9, 1.6 * K); n.fillStyle = '#8a744a'; n.fillRect(X(BUS_PORTA[1]) + 8, Y(2.46, f), 295, 1.9 * K);
    }
    // arcos das rodas
    for (const z of BUS_EIXO) { x.fillStyle = '#7c0a10'; x.beginPath(); x.arc(X(z), Y(BUS_RODA + 0.02, f), 0.52 * K, 0, 7); x.fill(); x.fillStyle = '#060607'; x.beginPath(); x.arc(X(z), Y(BUS_RODA + 0.02, f), 0.475 * K, 0, 7); x.fill(); x.fillRect(X(z) - 0.475 * K, Y(BUS_RODA, f), 0.95 * K, 0.4 * K); }
    // faros e pilotos que dobran a esquina
    x.fillStyle = '#e4ebf0'; x.beginPath(); [[3.98, 0.92], [3.98, 1.1], [3.55, 1.2], [3.62, 1.0]].forEach(([z, y], i) => i ? x.lineTo(X(z), Y(y, f)) : x.moveTo(X(z), Y(y, f))); x.fill();
    x.fillStyle = '#7d060c'; x.fillRect(Math.min(X(-4), X(-3.76)), Y(1.4, f), 0.24 * K, 0.78 * K); x.fillStyle = '#ff5a4a'; x.fillRect(Math.min(X(-3.96), X(-3.82)), Y(1.32, f), 0.14 * K, 0.22 * K); x.fillStyle = '#cfd4d8'; x.fillRect(Math.min(X(-3.96), X(-3.82)), Y(1.02, f), 0.14 * K, 0.14 * K);
    x.fillStyle = '#f08a1a'; for (const [z, y] of [[-3.35, 0.68], [0.2, 0.72]]) { x.beginPath(); x.ellipse(X(z), Y(y, f), 17, 8, 0, 0, 7); x.fill(); }
    // rótulos
    const cx = X(-2.78 + 0.62), tx = cx + 56; busEscudo(x, cx - 26, Y(2.47, f), 82);
    x.fillStyle = '#f4f4f0'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const T = (t, px, dx, y, max) => { x.font = `600 ${px}px "Palatino Linotype", Palatino, Georgia, serif`; x.fillText(t, tx + dx, Y(y, f), max); };
    T('CONCELLO DE', 25, 74, 2.24, 165); T('MONFORTE', 38, 78, 2.07, 205); T('DE LEMOS', 34, 78, 1.92, 190);
    x.font = lado ? '700 47px "Trebuchet MS", "Segoe UI", sans-serif' : '700 46px "Palatino Linotype", Palatino, Georgia, serif'; x.fillText(lado ? 'BUS URBANO' : 'BUS URBÁN', cx + 74, Y(1.49, f), 300);
    x.font = 'italic 36px "Segoe Script", "Brush Script MT", "Snell Roundhand", cursive'; x.fillStyle = '#3a1013'; x.fillText('City Line', X(-2.95), Y(2.6, f), 230);
    x.font = '700 13px Arial, sans-serif'; x.fillStyle = '#d6dc2a'; for (const z of [-1, 0.25]) x.fillText('SAÍDA DE EMERXENCIA', X(z), Y(2.46, f), 150);
  }
  // fronte (x de esquerda a dereita visto de fronte) e traseira
  const f = 2 * SH, FK = 205, FY = y => f + 620 - y * FK;
  for (const [k, ox] of [[0, 40], [1, 640]]) {
    const cx = ox + 1.15 * FK, X = u => cx + u * FK, forma = (P, cor, g = x) => { g.fillStyle = cor; g.beginPath(); P.forEach(([u, y], i) => i ? g.lineTo(X(u), FY(y)) : g.moveTo(X(u), FY(y))); g.closePath(); g.fill(); };
    if (!k) {
      forma([[-0.97, 1.5], [0.97, 1.5], [0.9, 2.32], [-0.9, 2.32]], '#12171c'); const g = x.createLinearGradient(0, FY(2.3), 0, FY(1.5)); g.addColorStop(0, 'rgba(170,190,205,.35)'); g.addColorStop(1, 'rgba(90,105,120,.08)'); x.fillStyle = g; x.fillRect(X(-0.9), FY(2.3), 1.8 * FK, 0.78 * FK);
      x.strokeStyle = '#050607'; x.lineWidth = 6; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X(s * 0.72), FY(1.53)); x.lineTo(X(s * 0.72 - 0.62), FY(1.6)); x.stroke(); }
      forma([[-0.95, 1.5], [0.95, 1.5], [0.93, 1.45], [-0.93, 1.45]], '#15171a'); for (const s of [-1, 1]) forma([[s * 0.35, 1.43], [s * 0.85, 1.42], [s * 0.8, 1.38], [s * 0.42, 1.385]], '#15171a');
      x.strokeStyle = 'rgba(70,0,4,.6)'; x.lineWidth = 3; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X(s * 0.9), FY(1.42)); x.lineTo(X(s * 0.6), FY(1.08)); x.stroke(); }
      for (const s of [-1, 1]) { forma([[s * 0.97, 1.17], [s * 0.93, 0.92], [s * 0.55, 0.86], [s * 0.56, 0.98], [s * 0.8, 1.14]], '#2c3338'); forma([[s * 0.94, 1.14], [s * 0.91, 0.94], [s * 0.58, 0.88], [s * 0.6, 0.97], [s * 0.82, 1.11]], '#e6eef4'); forma([[s * 0.82, 1.04], [s * 0.82, 0.95], [s * 0.7, 0.93], [s * 0.7, 1.01]], '#8c98a2');
        x.fillStyle = '#1a1c1f'; x.beginPath(); x.arc(X(s * 0.72), FY(0.56), 15, 0, 7); x.fill(); x.fillStyle = '#e9eef2'; x.beginPath(); x.arc(X(s * 0.72), FY(0.56), 9, 0, 7); x.fill(); }
      forma([[-0.5, 1.05], [0.5, 1.05], [0.44, 0.7], [-0.44, 0.7]], '#4b0a0d'); for (const y of [0.98, 0.88, 0.78]) { forma([[-0.47, y + 0.035], [0.47, y + 0.035], [0.45, y - 0.025], [-0.45, y - 0.025]], BUS_ROXO); forma([[-0.46, y - 0.012], [0.46, y - 0.012], [0.45, y - 0.028], [-0.45, y - 0.028]], '#d6dade'); }
      x.fillStyle = '#d6dade'; x.beginPath(); x.arc(X(0), FY(0.88), 22, 0, 7); x.fill(); x.fillStyle = '#5f676e'; x.beginPath(); x.arc(X(0), FY(0.88), 17, 0, 7); x.fill();
      forma([[-0.5, 0.64], [0.5, 0.64], [0.46, 0.54], [-0.46, 0.54]], '#141517'); 
    } else {
      forma([[-0.88, 1.45], [-0.86, 2.35], [-0.72, 2.48], [0.72, 2.48], [0.86, 2.35], [0.88, 1.45], [0.76, 1.36], [-0.76, 1.36]], '#0c0f13'); forma([[-0.8, 1.5], [-0.78, 2.36], [0.78, 2.36], [0.8, 1.5]], '#5b4c30', n); x.strokeStyle = '#8d0b11'; x.lineWidth = 6; x.beginPath(); x.moveTo(X(0), FY(2.6)); x.lineTo(X(0), FY(0.62)); x.stroke(); x.strokeStyle = '#262a2f'; x.beginPath(); x.moveTo(X(0), FY(2.47)); x.lineTo(X(0), FY(1.37)); x.stroke();
      for (const s of [-1, 1]) { forma([[s * 1.04, 1.4], [s * 0.88, 1.38], [s * 0.86, 0.64], [s * 1.02, 0.64]], '#7d060c'); forma([[s * 1.0, 1.32], [s * 0.91, 1.31], [s * 0.9, 1.08], [s * 1.0, 1.08]], '#ff5a4a'); }
      busEscudo(x, X(-0.74), FY(1.3), 32); x.fillStyle = '#f4f4f0'; x.textAlign = 'left'; x.font = '600 14px Georgia, serif'; x.fillText('CONCELLO DE', X(-0.63), FY(1.22), 95); x.fillText('MONFORTE', X(-0.63), FY(1.14), 95); x.fillText('DE LEMOS', X(-0.63), FY(1.06), 95); x.font = '700 20px Georgia, serif'; x.fillText('BUS URBÁN', X(-0.82), FY(0.9));
      x.fillStyle = '#d6dade'; x.fillRect(X(0.06), FY(1.02), 34, 9); x.beginPath(); x.arc(X(0), FY(1.22), 17, 0, 7); x.fill(); x.fillStyle = '#5f676e'; x.beginPath(); x.arc(X(0), FY(1.22), 13, 0, 7); x.fill(); forma([[-1, 0.6], [1, 0.6], [1, 0.54], [-1, 0.54]], '#1b1c1e');
    }
    x.fillStyle = '#f5f5f2'; const my = k ? 0.76 : 0.5, mx = k ? -0.42 : 0; x.fillRect(X(mx) - 52, FY(my), 104, 24); x.fillStyle = '#1c4fa0'; x.fillRect(X(mx) - 52, FY(my), 13, 24); x.fillStyle = '#111'; x.textAlign = 'center'; x.font = '700 20px Arial, sans-serif'; x.fillText('XACIA', X(mx) + 6, FY(my) + 19);
  }
  const cor = toTex(c, false), luz = toTex(e, false); cor.nitida = luz.nitida = true; return { cor, luz, uv: { lado: (l, z, y) => [((l ? 4 - z : z + 4) * K + 40) / W, 1 - Y(y, l * SH) / H], fronte: (u, y) => [(40 + (1.15 + u) * FK) / W, 1 - FY(y) / H], tras: (u, y) => [(640 + (1.15 + u) * FK) / W, 1 - FY(y) / H], roxo: [1700 / W, 1 - (f + 300) / H] } };
}
/* carrozaría: seccións unidas unhas ás outras, coa folla proxectada segundo a cara */
function busCasco(uv) {
  const R0 = 0.13, anel = ([z, w, a, b]) => { const t = busEstreita(b), r = Math.min(R0, (b - a) * 0.3), P = [[w * 0.94, a], [w, a + 0.1], [w * busEstreita(lerp(a, b, 0.5)), Math.min(1.35, lerp(a, b, 0.55))]]; for (let i = 0; i <= 4; i++) { const g = i / 4 * Math.PI / 2; P.push([(w - r) * t + Math.cos(g) * r * t, b - r + Math.sin(g) * r]); } return [...P.map(([x, y]) => [x, y, z]), ...P.reverse().map(([x, y]) => [-x, y, z])]; };
  const S = BUS_SEC.map(anel), m = S[0].length, pos = S.flat(2), idx = [], cara = [];
  for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < m; j++) { const k = (j + 1) % m, a = i * m + j, b = i * m + k, c = a + m, d = b + m; idx.push(a, c, b, b, c, d); const q = j === m - 1 ? 'baixo' : j < 4 ? 'esq' : j >= m - 5 ? 'der' : 'teito'; cara.push([q, i], [q, i]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const h = g.toNonIndexed(), p = h.attributes.position, no = h.attributes.normal, U = [];
  for (let i = 0; i < p.count; i++) { const [q, s] = cara[Math.floor(i / 3)], x = p.getX(i), y = p.getY(i), z = p.getZ(i); U.push(...(q === 'esq' ? uv.lado(1, z, y) : q === 'der' ? uv.lado(0, z, y) : q === 'teito' && s < 9 ? uv.fronte(x, y) : uv.roxo)); }
  const PP = [...p.array], NN = [...no.array];
  const tapa = (A, nz, f) => { const n = A.length; for (let j = 0; j < n / 2 - 1; j++) { const a = A[j], b = A[j + 1], c = A[n - 1 - j], d = A[n - 2 - j], T = nz > 0 ? [a, b, c, b, d, c] : [a, c, b, b, c, d]; for (const v of T) { PP.push(...v); NN.push(0, 0, nz); U.push(...f(v[0] * -nz * -1, v[1])); } } };
  tapa(S[0], 1, (x, y) => uv.fronte(x, y)); tapa(S[S.length - 1], -1, (x, y) => uv.tras(x, y));
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(PP, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return o;
}
function busLetreiro() {   // luces laranxas de puntos sobre negro
  const c = cnv(512, 112), x = c.getContext('2d'); x.fillStyle = '#060606'; x.fillRect(0, 0, 512, 112); x.fillStyle = '#ffeccb'; x.textAlign = 'center'; x.font = '700 50px "Courier New", monospace'; x.fillText('BUS URBÁN', 256, 46, 480); x.fillText('CONCELLO MONFORTE', 256, 98, 490);
  x.fillStyle = 'rgba(6,6,6,.75)'; for (let i = 0; i < 512; i += 5) x.fillRect(i, 0, 1.6, 112); for (let i = 0; i < 112; i += 5) x.fillRect(0, i, 512, 1.6); return toTex(c, false);
}
class BusUrbano {
  constructor(scene) {
    Object.assign(this, { type: 'bus', t: { L: BUS_L, W: BUS_W, wb: BUS_EIXO[0] - BUS_EIXO[1], wr: BUS_RODA, mass: 5000 }, ai: { mode: 'bus' }, inp: { throttle: 0, brake: 0, steer: 0 }, rad: 1.1, health: 100, sleep: false, onGround: true, skid: 0, driver: null, vx: 0, vz: 0, r: 0, x: 0, y: -500, z: 0, yaw: 0, spin: 0, porta: 0, inclina: 0 });
    const T = busTextura(), cha = new THREE.MeshPhysicalMaterial({ map: T.cor, emissiveMap: T.luz, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.3, metalness: 0.05, clearcoat: 0.7, clearcoatRoughness: 0.08, envMapIntensity: 0.8 }); nightMat(cha, 0, 0.75);
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body); this.root.visible = false;
    const mete = (g, m, pai = this.body, sombra = false) => { const o = new THREE.Mesh(g, m); o.castShadow = sombra; pai.add(o); return o; }, vermello = paintMat(BUS_ROXO, true);
    mete(busCasco(T.uv), cha, this.body, true).receiveShadow = true;
    mete(mergeGeos([[1.5, 0.2, 2, -1.75, 2.92], [1.3, 0.12, 1.7, -1.75, 3.04]].map(([w, h, l, z, y]) => xform(boxGeo(w, h, l), 0, y, z))), vermello, this.body, true);   // aire acondicionado
    const pr = []; const P = (g, c) => pr.push(colorize(g, c));
    P(xform(boxGeo(1.9, 0.1, 5.6), 0, 0.4, 0.4), '#101113'); P(xform(boxGeo(1.5, 0.3, 0.05), 0, 2.56, 2.555, 0, -0.18), '#08090a');
    for (const s of [-1, 1]) { P(xform(boxGeo(0.2, 0.36, 0.13), s * 1.25, 1.62, 2.98), '#15171a'); P(xform(boxGeo(0.2, 0.05, 0.05), s * 1.1, 1.52, 2.95), '#15171a'); P(xform(boxGeo(0.16, 0.24, 0.01), s * 1.25, 1.64, 2.91), '#9fb0bd'); P(xform(boxGeo(0.02, 0.32, 0.04), s * 1.03, 0.4, -2.28), '#111'); }
    mete(mergeGeos(pr), VMAT.trim, this.body, true);
    const l = mete(new THREE.PlaneGeometry(1.42, 0.27), new THREE.MeshBasicMaterial({ map: busLetreiro() })); l.position.set(0, 2.56, 2.59); l.rotation.x = -0.18;
    this.headM = mete(mergeGeos([-1, 1].map(s => xform(boxGeo(0.15, 0.06, 0.03), s * 0.7, 0.955, 3.965))), VMAT.head); this.tailM = mete(mergeGeos([-1, 1].map(s => xform(boxGeo(0.08, 0.22, 0.03), s * 0.94, 1.2, -3.985))), VMAT.tail);
    // porta: dúas follas que abren cara a fóra
    this.follas = []; const an = (BUS_PORTA[0] - BUS_PORTA[1]) / 2;
    for (const s of [1, -1]) {
      const piv = new THREE.Group(); piv.position.set(-1.045, 0, s > 0 ? BUS_PORTA[0] : BUS_PORTA[1]); this.body.add(piv); const c = -s * an / 2;
      const f = new THREE.Group(); f.rotation.z = -0.045; piv.add(f);
      mete(mergeGeos([colorize(xform(boxGeo(0.04, 2.1, an - 0.02), 0, 1.43, c), '#0d1013'), colorize(xform(boxGeo(0.045, 0.42, an - 0.05), 0, 0.61, c), '#c4151c'), colorize(xform(boxGeo(0.07, 0.9, 0.03), 0.04, 1.3, c + s * 0.1), '#e8bf1c')]), VMAT.trim, f, true); const v = mete(boxGeo(0.05, 1.5, an - 0.12), VMAT.glass, f); v.position.set(0, 1.64, c);
      this.follas.push({ piv, s });
    }
    // rodas con llanta prateada
    const wr = BUS_RODA, disco = [colorize(new THREE.CylinderGeometry(wr, wr, 0.24, 26), '#131314'), colorize(new THREE.CylinderGeometry(wr * 0.66, wr * 0.66, 0.25, 22), '#8d9399'), colorize(new THREE.CylinderGeometry(wr * 0.58, wr * 0.58, 0.256, 22), '#cfd3d6'), colorize(new THREE.CylinderGeometry(wr * 0.24, wr * 0.3, 0.3, 14), '#9da2a7')];
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; disco.push(colorize(xform(new THREE.CylinderGeometry(0.027, 0.027, 0.262, 8), Math.cos(a) * wr * 0.45, 0, Math.sin(a) * wr * 0.45), '#23262a')); }
    const rg = mergeGeos(disco); rg.rotateZ(Math.PI / 2); this.wheels = [];
    for (const s of [-1, 1]) for (const z of BUS_EIXO) { const piv = new THREE.Group(); piv.position.set(s * 0.94, wr, z); const wm = mete(rg, VMAT.wheel, piv, true); this.root.add(piv); this.wheels.push({ piv, wm, front: z > 0 }); }
    scene.add(this.root);
  }
  get speed() { return Math.hypot(this.vx, this.vz); }
  get fwdSpeed() { return this.speed; }
  update() { } onCrash() { }
  sync() { }
  remove(s) { s.remove(this.root); }
  worldCircles(out) { const f = Math.sin(this.yaw), g = Math.cos(this.yaw); out.length = 0; for (const off of [-3, -1.5, 0, 1.5, 3]) out.push({ x: this.x + f * off, z: this.z + g * off, off }); return out; }
  garda() { this.root.visible = false; this.x = this.z = 1e5; this.y = -500; this.vx = this.vz = 0; this._ini = false; }
  /* colócao sobre o trazado: cada eixo vai polo seu punto, coma un vehículo de verdade */
  pon(r, dt, abre) {
    const L = r.l.L, at = i => { i = clamp(i, 0, L.length - 1.001); const a = Math.floor(i), k = i - a; return [lerp(L[a][0], L[a + 1][0], k), lerp(L[a][1], L[a + 1][1], k)]; };
    // r.i é o centro do bus; nos extremos do percorrido segue recto
    const [fx, fz] = at(r.i + BUS_EIXO[0] / 1.5), [bx, bz] = at(r.i + BUS_EIXO[1] / 1.5), l = Math.hypot(fx - bx, fz - bz); if (l > 1) this.yaw = Math.atan2(fx - bx, fz - bz);
    const sx = Math.sin(this.yaw), sz = Math.cos(this.yaw); this.x = bx - sx * BUS_EIXO[1]; this.z = bz - sz * BUS_EIXO[1]; this.vx = sx * r.v; this.vz = sz * r.v;
    const yf = groundH(fx, fz) + 0.05, yb = groundH(bx, bz) + 0.05, y = lerp(yb, yf, -BUS_EIXO[1] / (BUS_EIXO[0] - BUS_EIXO[1])), pi = Math.atan2(yf - yb, BUS_EIXO[0] - BUS_EIXO[1]), k = this._ini ? Math.min(1, dt * 9) : 1;
    this.y = lerp(this._ini ? this.y : y, y, k); this.inclina = lerp(this._ini ? this.inclina : pi, pi, k); this._ini = true;
    this.root.visible = true; this.root.position.set(this.x, this.y, this.z); this.root.rotation.order = 'YXZ'; this.root.rotation.set(-this.inclina, this.yaw, 0);
    const [dx, dz] = at(r.i + (BUS_EIXO[0] + 2.2) / 1.5), xiro = r.v > 0.05 || !this.xiro ? clamp(angDiff(this.yaw, Math.atan2(dx - fx, dz - fz)), -0.6, 0.6) : this.xiro; this.xiro = lerp(this.xiro || 0, xiro, Math.min(1, dt * 6));
    this.spin += r.v * dt / BUS_RODA; for (const w of this.wheels) { w.wm.rotation.x = this.spin; if (w.front) w.piv.rotation.y = this.xiro; }
    this.porta += clamp(abre - this.porta, -dt * 1.3, dt * 1.3); const q = this.porta * this.porta * (3 - 2 * this.porta); for (const f of this.follas) f.piv.rotation.y = f.s * q * 1.5;
    this.tailM.material = r.v < 0.1 || (this.vAntes || 0) - r.v > dt * 0.8 || G.night > 0.5 ? VMAT.tailOn : VMAT.tail; this.vAntes = r.v;
  }
}

/* ---------- postes das paradas ---------- */
const BUSP = { L: [], placa: null, k: null };
function busPostes(scene) {
  const feitas = new Set();
  for (const l of BUS.liñas) for (const p of l.par) {
    if (!BUS_PARADAS[p.k][0] || feitas.has(p.k)) continue; feitas.add(p.k);
    let sitio = null; for (const s of [0, 3, -3, 6, -6, 9, -9]) { for (const o of [0.55, 0.9, 1.3, 0.3]) { const t = BUS.paradas.get(p.k), c = laneOffset(t.e.road), d = p.hw + o - c, px = p.x - p.uz * d + p.ux * (s + 4.2), pz = p.z + p.ux * d + p.uz * (s + 4.2); if (!inRoad(px, pz, 0.1) && vLibre(px, pz, groundH(px, pz)) && !inRiver(px, pz)) { sitio = [px, pz]; break; } } if (sitio) break; }
    if (sitio) BUSP.L.push({ k: p.k, x: sitio[0], z: sitio[1], y: groundH(...sitio), yaw: Math.atan2(p.ux, p.uz), H: busHoras(p.k) });
  }
  const g = mergeGeos([colorize(xform(new THREE.CylinderGeometry(0.035, 0.035, 2.75, 8), 0, 1.375, 0), '#6d7378'), colorize(xform(boxGeo(0.5, 0.42, 0.05), 0.24, 2.5, 0), BUS_ROXO), colorize(xform(boxGeo(0.5, 0.78, 0.04), 0.24, 1.6, 0), '#5b2a72')]);
  const im = new THREE.InstancedMesh(g, VMAT.trim, BUSP.L.length), cab = new THREE.InstancedMesh(mergeGeos([0, Math.PI].map(a => xform(new THREE.PlaneGeometry(0.46, 0.38), 0.24, 2.5, Math.cos(a) * 0.028, a))), nightMat(std({ map: busTopo(), roughness: 0.5 }), 0, 0), BUSP.L.length), o = new THREE.Object3D();
  const xen = new THREE.InstancedMesh(mergeGeos([0, Math.PI].map(a => xform(new THREE.PlaneGeometry(0.46, 0.74), 0.24, 1.6, Math.cos(a) * 0.022, a))), std({ map: busCartel(null), roughness: 0.6 }), BUSP.L.length);
  BUSP.L.forEach((p, i) => { o.position.set(p.x, p.y, p.z); o.rotation.y = p.yaw; o.updateMatrix(); for (const m of [im, cab, xen]) m.setMatrixAt(i, o.matrix); });
  for (const m of [im, cab, xen]) { m.frustumCulled = false; m.castShadow = m === im; scene.add(m); }
  BUSP.placa = new THREE.Mesh(mergeGeos([0, Math.PI].map(a => xform(new THREE.PlaneGeometry(0.46, 0.74), 0.24, 1.6, Math.cos(a) * 0.034, a))), std({ map: null, roughness: 0.6 })); BUSP.placa.visible = false; scene.add(BUSP.placa);
}
function busTopo() { const c = cnv(230, 190), x = c.getContext('2d'); x.fillStyle = BUS_ROXO; x.fillRect(0, 0, 230, 190); busEscudo(x, 46, 24, 56); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '800 62px Arial, sans-serif'; x.fillText('BUS', 148, 92, 130); x.font = '700 34px Arial, sans-serif'; x.fillText('URBÁN', 148, 134, 130); return toTex(c, false); }
/* cartel co horario da parada; sen parada, un xenérico para as que quedan lonxe */
function busCartel(p) {
  const c = cnv(368, 592), x = c.getContext('2d'); x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, 368, 592); x.fillStyle = '#5b2a72'; x.fillRect(0, 0, 368, 74); x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '700 27px "Barlow Condensed", Arial, sans-serif'; x.fillText('AUTOBÚS URBANO', 184, 33, 340); x.font = '600 20px "Barlow Condensed", Arial, sans-serif'; x.fillText('CONCELLO DE MONFORTE DE LEMOS', 184, 60, 344);
  if (!p) { for (let j = 0; j < 12; j++) for (let i = 0; i < 3; i++) { x.fillStyle = ['#f6ee9c', '#cfcac3', '#7cb083'][i]; x.fillRect(16 + i * 114, 140 + j * 34, 108, 27); } x.fillStyle = '#1580b8'; x.fillRect(16, 88, 336, 40); return toTex(c, false); }
  x.fillStyle = '#1580b8'; x.fillRect(0, 74, 368, 58); x.fillStyle = '#fff'; x.font = '700 27px "Barlow Condensed", Arial, sans-serif'; x.fillText(BUS_PARADAS[p.k][0], 184, 113, 346);
  const n = p.H.length, col = n > 12 ? 3 : 2, f = Math.ceil(n / col), h = Math.min(62, 390 / f); p.H.forEach((m, i) => { const a = Math.floor(i / f), b = i % f, w = 344 / col; x.fillStyle = b % 2 ? '#e7e3da' : '#f6ee9c'; x.fillRect(12 + a * w, 148 + b * h, w - 6, h - 5); x.fillStyle = '#1b1b1b'; x.font = `700 ${Math.min(40, h * 0.72)}px "Barlow Condensed", Arial, sans-serif`; x.fillText(busHora(m), 12 + a * w + w / 2 - 3, 148 + b * h + h * 0.7); });
  x.fillStyle = '#5b2a72'; x.font = '700 24px "Barlow Condensed", Arial, sans-serif'; x.fillText('SERVIZO GRATUÍTO', 184, 574); return toTex(c, false);
}
function updatePostes() {
  const me = G.player.ped; let b = null, bd = 26; for (const p of BUSP.L) { const d = Math.hypot(p.x - me.x, p.z - me.z); if (d < bd) { bd = d; b = p; } }
  if (b && b.k !== BUSP.k) { const m = BUSP.placa.material; if (m.map) m.map.dispose(); m.map = busCartel(b); m.needsUpdate = true; BUSP.placa.position.set(b.x, b.y, b.z); BUSP.placa.rotation.y = b.yaw; BUSP.k = b.k; }
  BUSP.placa.visible = !!b;
  if (b && bd < 3.5) { if (BUSP.aviso !== b.k && !G.dialog && !ESC.on && !CINE.on) { BUSP.aviso = b.k; const T = b.H.find(h => h >= G.hour * 60), n = BUS_PARADAS[b.k][0]; toast(LANG === 'es' ? `Parada ${n} · ${T ? 'próximo bus a las ' + busHora(T) : 'hoy ya no hay más buses'}` : `Parada ${n} · ${T ? 'próximo bus ás ' + busHora(T) : 'hoxe xa non hai máis buses'}`, 4); } }
  else if (!b || bd > 12) BUSP.aviso = null;
}
