'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · o voo da pantalla de carga
   Mentres se ergue a vila, a Xacia voa sobre o Cabe entre a néboa e guíase co dedo, co rato ou coas frechas.
   Non depende de nada do xogo (nin de three.js nin do modelo): cárgase o primeiro para verse case ao momento.
   O debuxo vai nun fío á parte (Worker), así non se para cando a construción da vila ocupa a páxina; onde o
   navegador non sabe facelo, debúxase aquí mesmo.
   A Xacia é img/xacia-voa.webp: 14 posturas do seu modelo 3D nadando, tomadas do propio xogo.
   ========================================================== */

/* [clase, galego, castelán]. «lenda» é o que se conta; «real», o que está documentado. Nada que destripe a historia */
const VOO_FRASES = [
  ['lenda', 'Contan que das augas do Miño saían as xacias, medio mulleres, medio peixes.', 'Cuentan que de las aguas del Miño salían las xacias, medio mujeres, medio peces.'],
  ['real', 'O Cabe nace nas montañas do Incio, pasa por Monforte e vai dar ao Sil.', 'El Cabe nace en las montañas de O Incio, pasa por Monforte y va a dar al Sil.'],
  ['lenda', 'Din que as xacias namoraban a barqueiros e pescadores.', 'Dicen que las xacias enamoraban a barqueros y pescadores.'],
  ['real', 'A Torre da Homenaxe mide trinta metros e os seus muros teñen tres de grosor.', 'La Torre del Homenaje mide treinta metros y sus muros tienen tres de grosor.'],
  ['real', 'No Cabe viven lontras. Se ves burbullas, agarda un pouco.', 'En el Cabe viven nutrias. Si ves burbujas, espera un poco.'],
  ['lenda', 'Dise que a Ponte Vella é romana, pero ninguén atopou a proba.', 'Se dice que la Ponte Vella es romana, pero nadie ha encontrado la prueba.'],
  ['real', 'A Ponte Vella que ves hoxe refíxose a finais do século XVI.', 'La Ponte Vella que ves hoy se rehízo a finales del siglo XVI.'],
  ['lenda', 'Contan que un pasadizo unía o pazo do conde co mosteiro de San Vicente.', 'Cuentan que un pasadizo unía el palacio del conde con el monasterio de San Vicente.'],
  ['real', 'O Colexio da Compañía garda dous cadros do Greco.', 'El Colegio de la Compañía guarda dos cuadros del Greco.'],
  ['real', 'O tren chegou a Monforte en 1883. Dous anos despois, a vila xa era cidade.', 'El tren llegó a Monforte en 1883. Dos años después, la villa ya era ciudad.'],
];

/* o debuxo. Non pode usar nada de fora: o seu texto cópiase tal cal ao Worker.
   P: { lenzo, W, H, dpr, folla(ok), manda(aviso), marco(fn), novo(w, h) }; devolve a función que recibe as ordes */
function vooMotor(P) {
  const x = P.lenzo.getContext('2d'), FW = 360, FH = 247, N = 14;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, sua = t => t * t * (3 - 2 * t);
  let W = P.W, H = P.H, dpr = P.dpr, k = 1, yR = 0, folla = null, faseImg = 0, t = 0, vello = 0, parado = false, avance = 0, av = 0, lento = 0;
  let mudou = true, fase = 'voa', faseT = 0, avisado = false, gotas = 0;
  const me = { x: -200, y: 0, vx: 0, vy: 0, ang: 0 }, dedo = { x: 0, y: 0, T: -99 }, tecla = { x: 0, y: 0 };
  let pingas = [], faiscas = [], rastro = [], aros = [], prox = 200, camiño = 0, ultAro = 0, L = {};
  const semente = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

  /* láminas de fondo: píntanse unha vez e logo só se moven */
  const lamina = (w, h, fn) => { const q = Math.min(dpr, 1.5), c = P.novo(Math.ceil(w * q), Math.ceil(h * q)), y = c.getContext('2d'); y.scale(q, q); fn(y, w, h); return { c, w, h }; };
  function monte(y, w, h, base, alto, cor, r, sen) { // perfil de montes que casa nos dous bordos
    const f = [1, 2, 3, 5, 8].map((n, i) => [n, r() * 6.28, sen[i]]); y.fillStyle = cor; y.beginPath(); y.moveTo(0, h);
    for (let i = 0; i <= w; i += 6) { let v = 0; for (const [n, p, a] of f) v += Math.sin(i / w * 6.2832 * n + p) * a; y.lineTo(i, base - alto * (0.5 + v)); } y.lineTo(w, h); y.fill();
  }
  function xanelas(y, r, X, Y, w, h, n, cor) { y.fillStyle = cor; for (let i = 0; i < n; i++) { y.globalAlpha = 0.35 + r() * 0.6; y.fillRect(X + r() * (w - 3 * k), Y + r() * (h - 4 * k), 2 * k, 3 * k); } y.globalAlpha = 1; }
  function prepara() {
    k = cl(Math.min(W / 760, H / 390), 0.62, 2.2); yR = Math.round(H * (H > W ? 0.7 : H < 520 ? 0.63 : 0.7));
    P.lenzo.width = Math.round(W * dpr); P.lenzo.height = Math.round(H * dpr);
    const r = semente(4711);
    L.ceo = lamina(W, yR, (y, w, h) => {
      const g = y.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1e2b'); g.addColorStop(0.45, '#1c4658'); g.addColorStop(0.78, '#5f8d96'); g.addColorStop(1, '#c9b894'); y.fillStyle = g; y.fillRect(0, 0, w, h);
      y.fillStyle = '#eaf6f4'; for (let i = 0; i < 70; i++) { y.globalAlpha = r() * 0.55; const s = 0.6 + r() * 1; y.fillRect(r() * w, r() * r() * h * 0.6, s, s); } y.globalAlpha = 1;
      const lx = w * 0.74, ly = h * 0.24, m = y.createRadialGradient(lx, ly, 8 * k, lx, ly, 150 * k); m.addColorStop(0, 'rgba(236,240,222,.55)'); m.addColorStop(0.25, 'rgba(200,222,220,.2)'); m.addColorStop(1, 'rgba(160,200,210,0)'); y.fillStyle = m; y.fillRect(0, 0, w, h);
      y.fillStyle = '#f3efd8'; y.beginPath(); y.arc(lx, ly, 17 * k, 0, 7); y.fill();
    });
    L.lonxe = lamina(1500 * k, 170 * k, (y, w, h) => { monte(y, w, h, h * 0.8, h * 0.7, '#4c7682', r, [0.16, 0.12, 0.1, 0.05, 0.03]); });
    L.vila = lamina(1900 * k, 200 * k, (y, w, h) => {
      const cor = '#1f4350', u = k;
      monte(y, w, h, h * 0.9, h * 0.1, cor, r, [0.2, 0.1, 0.1, 0.1, 0.05]);
      // monte de San Vicente, coa torre e o mosteiro
      const cx = 620 * u; y.fillStyle = cor; y.beginPath(); y.moveTo(cx - 330 * u, h); y.bezierCurveTo(cx - 190 * u, h * 0.86, cx - 150 * u, h * 0.5, cx - 60 * u, h * 0.47); y.lineTo(cx + 120 * u, h * 0.47); y.bezierCurveTo(cx + 210 * u, h * 0.52, cx + 250 * u, h * 0.88, cx + 390 * u, h); y.fill();
      y.fillRect(cx - 34 * u, h * 0.47 - 66 * u, 27 * u, 70 * u); for (let i = 0; i < 4; i++) y.fillRect(cx - 36 * u + i * 8.4 * u, h * 0.47 - 72 * u, 5 * u, 8 * u);
      y.fillRect(cx + 8 * u, h * 0.47 - 26 * u, 100 * u, 30 * u); y.beginPath(); y.moveTo(cx + 4 * u, h * 0.47 - 26 * u); y.lineTo(cx + 20 * u, h * 0.47 - 35 * u); y.lineTo(cx + 98 * u, h * 0.47 - 35 * u); y.lineTo(cx + 112 * u, h * 0.47 - 26 * u); y.fill(); y.fillRect(cx + 74 * u, h * 0.47 - 50 * u, 13 * u, 26 * u);
      xanelas(y, r, cx + 12 * u, h * 0.47 - 20 * u, 92 * u, 16 * u, 9, '#ffd98a'); xanelas(y, r, cx - 28 * u, h * 0.47 - 56 * u, 14 * u, 40 * u, 3, '#ffd98a');
      // casas ao pé, e o Colexio coa súa cúpula
      y.fillStyle = cor;
      for (let i = 20 * u; i < w - 60 * u;) { const a = (18 + r() * 26) * u, b = (16 + r() * 30) * u; if (i < 1240 * u || i > 1530 * u) { y.fillStyle = cor; y.fillRect(i, h - b, a, b); y.beginPath(); y.moveTo(i - 2 * u, h - b); y.lineTo(i + a / 2, h - b - 9 * u); y.lineTo(i + a + 2 * u, h - b); y.fill(); xanelas(y, r, i + 2 * u, h - b + 3 * u, a - 4 * u, b * 0.7, 2 + r() * 3 | 0, '#ffcf7a'); } i += a + r() * 16 * u; }
      const q = 1260 * u; y.fillStyle = cor; y.fillRect(q, h - 52 * u, 250 * u, 52 * u); y.fillRect(q, h - 66 * u, 26 * u, 20 * u); y.fillRect(q + 224 * u, h - 66 * u, 26 * u, 20 * u); y.fillRect(q + 104 * u, h - 74 * u, 42 * u, 26 * u); y.beginPath(); y.arc(q + 125 * u, h - 74 * u, 19 * u, Math.PI, 0); y.fill(); y.fillRect(q + 121 * u, h - 106 * u, 8 * u, 16 * u); xanelas(y, r, q + 6 * u, h - 44 * u, 238 * u, 30 * u, 26, '#ffd98a');
    });
    L.beira = lamina(1300 * k, 120 * k, (y, w, h) => {
      const pon = (X, a, b, c) => { for (const d of [-w, 0, w]) { y.fillStyle = c; y.beginPath(); y.ellipse(X + d, h - b, a, b, 0, 0, 7); y.fill(); } };
      for (let i = 0; i < 46; i++) { const c = ['#12323a', '#0f2b33', '#163a40'][r() * 3 | 0]; if (r() < 0.45) pon(r() * w, (7 + r() * 5) * k, (34 + r() * 22) * k, c); else pon(r() * w, (24 + r() * 26) * k, (12 + r() * 16) * k, c); }
      y.fillStyle = '#0f2b33'; y.fillRect(0, h - 7 * k, w, 7 * k);
    });
    // a Ponte Vella: arcos desiguais de pedra
    L.ponte = lamina(620 * k, 92 * k, (y, w, h) => {
      const g = y.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8d8a78'); g.addColorStop(1, '#4f5e5c'); y.fillStyle = g; y.beginPath(); y.moveTo(0, 26 * k); y.lineTo(w * 0.5, 8 * k); y.lineTo(w, 26 * k); y.lineTo(w, h); y.lineTo(0, h); y.fill();
      y.fillStyle = '#6d6d60'; y.beginPath(); y.moveTo(0, 32 * k); y.lineTo(w * 0.5, 14 * k); y.lineTo(w, 32 * k); y.lineTo(w, 35 * k); y.lineTo(w * 0.5, 17 * k); y.lineTo(0, 35 * k); y.fill();
      y.globalCompositeOperation = 'source-atop'; y.strokeStyle = 'rgba(30,40,40,.22)'; y.lineWidth = 1; for (let i = 0; i < 260; i++) { const X = r() * w, Y = (20 + r() * 70) * k; y.strokeRect(X, Y, (8 + r() * 8) * k, 5 * k); }
      y.globalCompositeOperation = 'destination-out'; for (const [c, a, b] of [[62, 40, 34], [172, 52, 48], [310, 62, 60], [448, 52, 48], [558, 40, 34]]) { y.beginPath(); y.ellipse(c * k, h, a * k, b * k, 0, Math.PI, 0); y.fill(); }
      y.globalCompositeOperation = 'destination-over'; y.fillStyle = '#26454b'; for (const [c, a, b] of [[62, 40, 34], [172, 52, 48], [310, 62, 60], [448, 52, 48], [558, 40, 34]]) { y.beginPath(); y.ellipse(c * k + 7 * k, h, a * k, b * k, 0, Math.PI, 0); y.lineTo(c * k - a * k, h); y.fill(); }
      y.globalCompositeOperation = 'destination-out'; for (const [c, a, b] of [[62, 34, 30], [172, 45, 44], [310, 55, 56], [448, 45, 44], [558, 34, 30]]) { y.beginPath(); y.ellipse(c * k - 3 * k, h, a * k, b * k, 0, Math.PI, 0); y.fill(); }
    });
    L.rio = lamina(W, H - yR, (y, w, h) => { const g = y.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7fa09c'); g.addColorStop(0.1, '#2f6f7b'); g.addColorStop(0.45, '#14505f'); g.addColorStop(1, '#082a35'); y.fillStyle = g; y.fillRect(0, 0, w, h); const m = y.createLinearGradient(w * 0.74 - 90 * k, 0, w * 0.74 + 90 * k, 0); m.addColorStop(0, 'rgba(240,236,205,0)'); m.addColorStop(0.5, 'rgba(240,236,205,.3)'); m.addColorStop(1, 'rgba(240,236,205,0)'); y.fillStyle = m; y.fillRect(0, 0, w, h * 0.7); });
    // un banco de néboa: moitas bolas brandas
    L.neboa = lamina(520, 150, (y, w, h) => { for (let i = 0; i < 26; i++) { const a = 46 + r() * 52, X = a + r() * (w - 2 * a), Y = h * 0.5 + (r() - 0.5) * (h - 2 * Math.min(a, h / 2 - 4)) * 0.8, R = Math.min(a, Y, h - Y); const g = y.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, 'rgba(214,228,228,.34)'); g.addColorStop(1, 'rgba(214,228,228,0)'); y.fillStyle = g; y.fillRect(X - R, Y - R, 2 * R, 2 * R); } });
    L.pinga = lamina(44 * k, 44 * k, (y, w) => {
      const c = w / 2, g = y.createRadialGradient(c, c, 2, c, c, c); g.addColorStop(0, 'rgba(150,240,255,.5)'); g.addColorStop(1, 'rgba(150,240,255,0)'); y.fillStyle = g; y.fillRect(0, 0, w, w);
      const s = 7.5 * k, d = y.createLinearGradient(0, c - 14 * k, 0, c + 9 * k); d.addColorStop(0, '#eaffff'); d.addColorStop(0.5, '#7fe6f5'); d.addColorStop(1, '#1f9db4'); y.fillStyle = d; y.beginPath(); y.moveTo(c, c - 14 * k); y.bezierCurveTo(c + 2 * k, c - 7 * k, c + s, c - 3 * k, c + s, c + 2 * k); y.arc(c, c + 2 * k, s, 0, Math.PI); y.bezierCurveTo(c - s, c - 3 * k, c - 2 * k, c - 7 * k, c, c - 14 * k); y.fill();
      y.fillStyle = 'rgba(255,255,255,.9)'; y.beginPath(); y.ellipse(c - 2.6 * k, c + 0.5 * k, 1.5 * k, 3 * k, 0.3, 0, 7); y.fill();
    });
    if (me.x < 0) { me.x = -90 * k; me.y = H * 0.42; } mudou = false;
  }
  const tira = (l, vel, Y, a = 1) => { const o = -((camiño * vel) % l.w); x.globalAlpha = a; for (let X = o; X < W; X += l.w) x.drawImage(l.c, X, Y, l.w, l.h); x.globalAlpha = 1; };
  const nebla = (n, vel, Y, w, h, a, s) => { x.globalAlpha = a; const paso = w * 0.62, tot = paso * n; for (let i = 0; i < n; i++) { let X = (i * paso - camiño * vel + s * 97) % tot; if (X < -w) X += tot; if (X < W) x.drawImage(L.neboa.c, X, Y + Math.sin(t * 0.3 + i * 1.7 + s) * h * 0.08, w, h); } x.globalAlpha = 1; };

  function poñer() { // pingas en ringleira: arco, onda ou costa; de cando en cando, un aro de auga
    const n = 5 + Math.random() * 4 | 0, y0 = mix(H * 0.16, yR - 24 * k, Math.random()), f = Math.random() * 3 | 0, A = (24 + Math.random() * 40) * k;
    for (let i = 0; i < n; i++) { const u = i / (n - 1), d = f === 0 ? -Math.sin(u * Math.PI) * A : f === 1 ? Math.sin(u * 6.28) * A * 0.7 : (u - 0.5) * A * 1.5; pingas.push({ x: W + 40 * k + i * 34 * k, y: cl(y0 + d, H * 0.12, yR - 14 * k), f: Math.random() * 6 }); }
    if (++ultAro % 3 === 0) aros.push({ x: W + 40 * k + n * 34 * k + 90 * k, y: mix(H * 0.26, yR - 70 * k, Math.random()), v: 0 });
    prox = camiño + (n * 34 + 190 + Math.random() * 120) * k;
  }
  const faisca = (X, Y, vx, vy, vida, r, c) => { if (faiscas.length < 130) faiscas.push({ x: X, y: Y, vx, vy, t: vida, T: vida, r, c }); };

  function move(dt) {
    t += dt; av += (avance - av) * Math.min(1, dt * 1.5);
    const vel = 190 * k; camiño += vel * dt;
    if (tecla.x || tecla.y) { dedo.x = cl(cl(dedo.T > t - 0.4 ? dedo.x : me.x, 0, W) + tecla.x * 420 * k * dt, 0, W); dedo.y = cl(cl(dedo.T > t - 0.4 ? dedo.y : me.y, 0, H) + tecla.y * 380 * k * dt, 0, H); dedo.T = t; }
    // sen mans, ela soa busca as pingas máis próximas
    let qx = W * 0.32, qy = H * 0.42 + Math.sin(t * 0.8) * H * 0.12, man = t - dedo.T < 3.5;
    if (man) { qx = dedo.x; qy = dedo.y; } else { let b = 1e9; for (const p of pingas) if (p.x > me.x + 30 * k && p.x < b) { b = p.x; qy = p.y; } }
    qx = cl(qx, 100 * k, W - 60 * k); qy = cl(qy, 34 * k, yR - 8 * k);
    const F = man ? 26 : 9, D = man ? 8.5 : 5; me.vx += ((qx - me.x) * F - me.vx * D) * dt; me.vy += ((qy - me.y) * F - me.vy * D) * dt; me.x += me.vx * dt; me.y += me.vy * dt;
    me.ang += (cl(me.vy / (520 * k), -0.62, 0.62) - me.ang) * Math.min(1, dt * 7);
    // rastro de auga que sae da cola
    const c = Math.cos(me.ang), s = Math.sin(me.ang), cx = me.x - 86 * k * c, cy = me.y - 86 * k * s + Math.sin(t * 9) * 9 * k;
    for (const q of rastro) q.x -= vel * dt; rastro.push({ x: cx, y: cy }); while (rastro.length > 60 || (rastro.length && rastro[0].x < cx - 330 * k)) rastro.shift();
    if (Math.random() < dt * 26) faisca(cx, cy, -vel * 0.7 + (Math.random() - 0.5) * 60 * k, (Math.random() - 0.3) * 60 * k, 0.8, (1 + Math.random() * 1.8) * k, '#c9f6ff');
    if (me.y > yR - 34 * k && Math.random() < dt * 60) faisca(me.x - (20 + Math.random() * 60) * k, yR + 4 * k, -vel * 0.8, -(60 + Math.random() * 150) * k, 0.7, (1.2 + Math.random() * 2.2) * k, '#eafcff');
    if (camiño > prox && fase === 'voa') poñer();
    const bx = me.x + 34 * k * c, by = me.y + 34 * k * s;
    pingas = pingas.filter(p => {
      p.x -= vel * dt; const d = Math.hypot(p.x - bx, p.y - by); if (d < 86 * k) { p.x += (bx - p.x) * dt * 6; p.y += (by - p.y) * dt * 6; }
      if (d < 40 * k) { gotas++; P.manda({ gotas }); for (let i = 0; i < 7; i++) { const a = Math.random() * 6.28, v = (50 + Math.random() * 90) * k; faisca(p.x, p.y, Math.cos(a) * v, Math.sin(a) * v, 0.5, (1.2 + Math.random() * 1.6) * k, '#a8f3ff'); } return false; } return p.x > -40 * k; });
    aros = aros.filter(a => { const ant = a.x; a.x -= vel * dt; if (a.v) a.v += dt; else if (ant > bx && a.x <= bx + 4 * k && Math.abs(a.y - by) < 58 * k) { a.v = 0.01; gotas += 5; P.manda({ gotas }); for (let i = 0; i < 22; i++) { const g = i / 22 * 6.28; faisca(a.x + Math.cos(g) * 20 * k, a.y + Math.sin(g) * 54 * k, Math.cos(g) * 90 * k, Math.sin(g) * 120 * k, 0.7, 2 * k, '#ffe2a0'); } } return a.x > -80 * k && a.v < 0.6; });
    faiscas = faiscas.filter(f => { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 260 * k * dt; return f.t > 0 && f.y < H; });
  }

  function aro(a, tras) { const e = a.v ? 1 + a.v * 1.4 : 1, op = a.v ? 1 - a.v / 0.6 : 1, i = tras ? Math.PI * 0.5 : -Math.PI * 0.5; x.globalAlpha = op; for (const [l, c] of [[9, 'rgba(120,225,240,.35)'], [4.5, '#8fe9f5'], [1.6, '#fff6d8']]) { x.strokeStyle = c; x.lineWidth = l * k; x.beginPath(); x.ellipse(a.x, a.y, 20 * k * e, 54 * k * e, 0, i, i + Math.PI); x.stroke(); } x.globalAlpha = 1; }
  function xacia() {
    // cinta de auga
    if (rastro.length > 3) { const n = rastro.length; for (const [gr, c, d] of [[15, 'rgba(70,190,210,.28)', 0], [8, 'rgba(150,235,245,.42)', 2], [2.4, 'rgba(240,255,255,.75)', -1]]) { x.fillStyle = c; x.beginPath(); for (let i = 0; i < n; i++) { const u = i / (n - 1), q = rastro[i], o = Math.sin(i * 0.5 - t * 8) * 5 * k * (1 - u) + d * k, w = gr * k * u * (0.6 + 0.4 * u) * (1 - u ** 7); if (i) x.lineTo(q.x, q.y + o - w); else x.moveTo(q.x, q.y + o); } for (let i = n - 1; i >= 0; i--) { const u = i / (n - 1), q = rastro[i], o = Math.sin(i * 0.5 - t * 8) * 5 * k * (1 - u) + d * k; x.lineTo(q.x, q.y + o + gr * k * u * (0.6 + 0.4 * u) * (1 - u ** 7)); } x.fill(); } }
    if (!folla) { const g = x.createRadialGradient(me.x, me.y, 2, me.x, me.y, 40 * k); g.addColorStop(0, 'rgba(235,255,255,.95)'); g.addColorStop(0.3, 'rgba(130,230,245,.6)'); g.addColorStop(1, 'rgba(130,230,245,0)'); x.fillStyle = g; x.fillRect(me.x - 40 * k, me.y - 40 * k, 80 * k, 80 * k); return; }
    const w = 214 * k, h = w * FH / FW, vf = 15 + cl(-me.vy / (60 * k), -5, 9); faseImg = (faseImg + vf * dtV) % N; const i = faseImg | 0;
    x.save(); x.translate(me.x, me.y); x.rotate(me.ang + 0.2); x.drawImage(folla, i % 5 * FW, (i / 5 | 0) * FH, FW, FH, -w * 0.56, -h * 0.4, w, h); x.restore();
  }
  let dtV = 0;
  function pinta() {
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (fase !== 'abre') {
      const claro = 1 - 0.55 * sua(cl(av, 0, 1));      // segundo avanza a carga, a néboa vai deixando ver a vila
      x.drawImage(L.ceo.c, 0, 0, W, yR); tira(L.lonxe, 0.04, yR - L.lonxe.h * 0.98);
      nebla(5, 0.06, yR - 150 * k, 760 * k, 190 * k, 0.8 * claro, 1);
      tira(L.vila, 0.12, yR - L.vila.h); nebla(5, 0.17, yR - 120 * k, 700 * k, 170 * k, Math.min(1, 1.25 * claro), 2); nebla(4, 0.12, yR - 190 * k, 820 * k, 170 * k, 0.75 * claro, 5);
      x.drawImage(L.rio.c, 0, yR, W, H - yR); tira(L.beira, 0.4, yR - L.beira.h + 5 * k);
      // ondas do río: máis longas e rápidas canto máis preto
      x.fillStyle = '#d9f1ee'; for (let i = 0; i < 46; i++) { const u = (i * 0.618) % 1, p = u * u, Y = yR + 3 + p * (H - yR), l = mix(16, 120, p) * k, v = mix(0.45, 1.7, p), X = W + l - ((camiño * v + i * 353 * k) % (W + 2 * l)); x.globalAlpha = (0.1 + 0.16 * (0.5 + 0.5 * Math.sin(t * 1.6 + i * 2))) * (1 - p * 0.55); x.fillRect(X, Y, l, mix(1, 2.4, p) * k); } x.globalAlpha = 1;
      // a ponte pasa cada certo tempo
      { const cada = 3400 * k, X = W + 700 * k - ((camiño * 0.72 + 1500 * k) % cada), l = L.ponte; if (X > -l.w && X < W) { x.save(); x.globalAlpha = 0.22; x.translate(0, 2 * (yR + 8 * k)); x.scale(1, -1); x.drawImage(l.c, X, yR + 8 * k - l.h, l.w, l.h); x.restore(); x.drawImage(l.c, X, yR + 8 * k - l.h, l.w, l.h); } }
      nebla(4, 0.6, yR - 62 * k, 620 * k, 120 * k, 0.55 * claro + 0.12, 3);
      { const d = yR - me.y, a = cl(1 - d / (150 * k), 0, 1); if (a > 0) { x.globalAlpha = a * 0.4; x.fillStyle = '#e6fbff'; x.beginPath(); x.ellipse(me.x - 20 * k, yR + 9 * k, mix(40, 78, a) * k, 4.5 * k, 0, 0, 7); x.fill(); x.globalAlpha = 1; } }
      for (const a of aros) aro(a, true);
      const s = L.pinga.w; for (const p of pingas) x.drawImage(L.pinga.c, p.x - s / 2, p.y - s / 2 + Math.sin(t * 3 + p.f) * 3 * k, s, s);
      xacia(); for (const a of aros) aro(a, false);
      for (const f of faiscas) { x.globalAlpha = f.t / f.T; x.fillStyle = f.c; x.beginPath(); x.arc(f.x, f.y, f.r, 0, 7); x.fill(); } x.globalAlpha = 1;
      nebla(3, 1.25, H * 0.5, 900 * k, 210 * k, 0.13, 4);
    }
    if (fase === 'pecha') { const u = sua(cl(faseT / 0.7, 0, 1)); x.globalAlpha = u; x.fillStyle = '#a9bcc0'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; bancos(u, 1 - u); if (faseT > 0.7 && !avisado) { avisado = true; P.manda({ pechado: true }); } }
    if (fase === 'abre') { const u = cl(faseT / 1.7, 0, 1); x.clearRect(0, 0, W, H); x.globalAlpha = 1 - sua(cl(u * 1.35, 0, 1)); x.fillStyle = '#a9bcc0'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; bancos(1 - u * u, u * u * 1.6); if (u >= 1) { parado = true; P.manda({ fin: true }); } }
  }
  function bancos(a, sep) { for (let i = 0; i < 10; i++) { const lado = i % 2 ? 1 : -1, Y = (i / 10 - 0.12) * H, w = W * 1.15, h = H * 0.62; x.globalAlpha = cl(a, 0, 1) * 0.8; x.drawImage(L.neboa.c, W / 2 - w / 2 + lado * (W * 0.2 + sep * W * (0.8 + i % 3 * 0.15)), Y, w, h); } x.globalAlpha = 1; }

  function volta(agora) {
    if (parado) return; P.marco(volta); const real = (agora - vello) / 1000; vello = agora; const dt = dtV = cl(real || 0.016, 0.001, 0.05); if (mudou) prepara();
    faseT += dt; if (fase !== 'abre') move(dt); pinta();
    // se vai a tiróns, menos puntos por polgada
    if (real < 0.3) { lento += real > 0.027 ? 1 : -0.7; lento = Math.max(lento, 0); if (lento > 45 && dpr > 1 && fase === 'voa') { dpr = 1; mudou = true; lento = 0; } }
  }
  P.folla(i => { folla = i; }); P.marco(n => { vello = n; volta(n); });
  return m => {
    if (m.dedo) { [dedo.x, dedo.y] = m.dedo; dedo.T = t; } if (m.tecla) [tecla.x, tecla.y] = m.tecla;
    if (m.tam) { [W, H] = m.tam; mudou = true; } if (m.avance !== undefined) avance = m.avance;
    if (m.fase) { fase = m.fase; faseT = 0; } if (m.para) parado = true;
  };
}

/* lado da páxina: lenzo, dedo, frases e o «Toca para entrar» */
const VOO = (() => {
  const es = window.__lang === 'es', $v = id => document.getElementById(id), caixa = $v('loading'), URL_XACIA = 'img/xacia-voa.webp?v=1';
  let manda = () => { }, fio = null, rematou = false, ag = {}, reloxo = 0, n = Math.random() * VOO_FRASES.length | 0;
  const recibe = m => { if (m.gotas) $v('vooGotas').textContent = (es ? 'Gotas: ' : 'Pingas: ') + m.gotas; for (const q of ['pechado', 'fin']) if (m[q] && ag[q]) { const f = ag[q]; ag[q] = null; f(); } };
  const medidas = () => ({ W: caixa.clientWidth || innerWidth, H: caixa.clientHeight || innerHeight, dpr: Math.min(devicePixelRatio || 1, 1.5) });
  function aqui() {   // sen Worker
    const vello = $v('vooLenzo'), c = vello.cloneNode(); vello.replaceWith(c); fio = null;
    manda = vooMotor({ lenzo: c, ...medidas(), manda: recibe, marco: f => requestAnimationFrame(f), novo: (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), folla: ok => { const i = new Image(); i.onload = () => ok(i); i.src = URL_XACIA; } });
  }
  function aparte() {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);     // alí, sen fío propio: co motor de Safari pechábase a páxina
    const c = $v('vooLenzo'); if (ios || !c.transferControlToOffscreen || !window.Worker || /[?&]voo=aqui\b/.test(location.search)) return false;
    const src = `'use strict';${vooMotor};let m;onmessage=e=>{const d=e.data;if(!d.lenzo)return m&&m(d);m=vooMotor({...d,manda:q=>postMessage(q),marco:f=>self.requestAnimationFrame?requestAnimationFrame(f):setTimeout(()=>f(performance.now()),16),novo:(w,h)=>new OffscreenCanvas(w,h),folla:ok=>fetch(d.url).then(r=>r.blob()).then(createImageBitmap).then(ok).catch(()=>{})})}`;
    const u = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), w = new Worker(u), o = c.transferControlToOffscreen();
    w.onmessage = e => recibe(e.data); w.onerror = e => { e.preventDefault(); console.warn('voo', e.message); w.terminate(); if (!rematou) try { aqui(); } catch (_) { } };
    w.postMessage({ lenzo: o, ...medidas(), url: new URL(URL_XACIA, location.href).href }, [o]); manda = m => w.postMessage(m); fio = w; return true;
  }
  try { if (!aparte()) aqui(); } catch (e) { console.warn('voo', e); try { aqui(); } catch (_) { } }

  // co dedo, a Xacia vai un pouco por riba para que non a tape
  const guia = e => { if (rematou || e.target.closest && e.target.closest('button')) return; if (e.type === 'pointerdown') caixa.classList.add('guiada'); if (e.pointerType === 'mouse' || e.buttons || e.type === 'pointerdown') { const b = caixa.getBoundingClientRect(); manda({ dedo: [e.clientX - b.left, e.clientY - b.top - (e.pointerType === 'touch' ? 46 : 0)] }); } };
  for (const q of ['pointerdown', 'pointermove']) caixa.addEventListener(q, guia);
  const T = {}, frecha = e => { if (e.code === 'Enter' && e.type === 'keydown' && !$v('btnEntra').hidden && !rematou) { e.preventDefault(); $v('btnEntra').click(); return; } const c = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }[e.code]; if (!c || rematou) return; e.preventDefault(); T[c] = e.type === 'keydown'; caixa.classList.add('guiada'); manda({ tecla: [(T.r ? 1 : 0) - (T.l ? 1 : 0), (T.d ? 1 : 0) - (T.u ? 1 : 0)] }); };
  const tam = () => { const m = medidas(); manda({ tam: [m.W, m.H] }); };
  addEventListener('keydown', frecha); addEventListener('keyup', frecha); addEventListener('resize', tam);

  if (es) for (const [q, v] of [['.kicker', 'Monforte de Lemos · Tierra de Lemos'], ['.pre', 'La leyenda de la'], ['.num', 'del Cabe'], ['#loadMsg', 'Levantando la Torre del Homenaje…']]) caixa.querySelector(q).textContent = v;     // os textos en castelán do xogo aínda non chegaron
  const frase = () => { const [c, gl, ca] = VOO_FRASES[n++ % VOO_FRASES.length], f = $v('vooFrase'); f.classList.remove('ve'); setTimeout(() => { $v('vooClase').textContent = c === 'lenda' ? (es ? 'Leyenda' : 'Lenda') : 'Dato real'; $v('vooClase').dataset.c = c; $v('vooTexto').textContent = es ? ca : gl; f.classList.add('ve'); }, 350); };
  $v('vooDica').textContent = matchMedia('(pointer: coarse)').matches ? (es ? 'Guía a la Xacia con el dedo' : 'Guía á Xacia co dedo') : (es ? 'Guía a la Xacia con el ratón o las flechas' : 'Guía á Xacia co rato ou coas frechas');
  $v('btnEntra').textContent = 'Toca para entrar'; frase(); reloxo = setInterval(frase, 7500);

  const espera = (q, ms) => new Promise(ok => { const f = () => { clearTimeout(r); ag[q] = null; ok(); }, r = setTimeout(f, ms); ag[q] = f; });     // se o debuxo non contesta, séguese igual
  /* mentres se baixa o código do xogo aínda non corre game.js: a barra lévase desde aquí, contando os ficheiros que van chegando.
     Se pasa medio minuto sen que chegue ningún, a páxina vólvese cargar unha soa vez (o que xa chegou non se baixa de novo); á segunda, ofrécese un botón */
  const BAIXA = 0.2, total = +caixa.dataset.ficheiros || 140; let tiña = -1, quedo = 0, xogo = false;
  const di = t => { $v('loadMsg').textContent = t; };
  const barra = f => { $v('loadBar').style.transform = `scaleX(${f})`; manda({ avance: f }); };
  const conta = setInterval(() => {
    if (xogo) return clearInterval(conta);
    const c = performance.getEntriesByType('resource').filter(e => /\/(js|vendor)\/[^/]+\.js/.test(e.name) && e.responseEnd).length;
    if (c !== tiña) { tiña = c; quedo = 0; barra(BAIXA * Math.min(1, c / total)); if (performance.now() > 2500) di((es ? 'Trayendo el juego al teléfono… ' : 'Traendo o xogo ao teléfono… ') + Math.min(100, Math.round(c / total * 100)) + ' %'); }
    else if (c < total && ++quedo === 40) di(es ? 'La conexión va despacio. Seguimos intentándolo…' : 'A conexión vai amodo. Seguimos probando…');
    else if (c < total && quedo === 120) {
      let xa = true; try { xa = !!sessionStorage.xaciacabe_parada; sessionStorage.xaciacabe_parada = 1; } catch (e) { }
      if (!xa) return location.reload();
      const b = $v('btnCarga'); b.textContent = es ? 'Intentarlo de nuevo' : 'Tentar de novo'; b.onclick = () => location.reload(); b.hidden = false;
    }
  }, 250);

  return {
    /* o xogo xa está aquí: o que queda de barra é erguer a vila. Devolve por onde vai a barra enteira */
    avance(f) { if (!xogo) { xogo = true; $v('btnCarga').hidden = true; try { delete sessionStorage.xaciacabe_parada; } catch (e) { } } f = BAIXA + (1 - BAIXA) * f; barra(f); return f; },
    /* a vila está lista: agárdase a que o xogador queira entrar */
    listo: () => new Promise(ok => { const b = $v('btnEntra'); caixa.classList.add('lista'); b.hidden = false; b.onclick = () => { b.onclick = null; ok(); }; if (window.__test) b.click(); else if (!caixa.classList.contains('guiada')) b.focus({ preventScroll: true }); }),
    /* péchase a néboa, arrinca() pon o xogo en marcha detrás e a néboa ábrese */
    async abre(arrinca) {
      rematou = true; clearInterval(reloxo); for (const q of ['keydown', 'keyup']) removeEventListener(q, frecha);
      if (!window.__test) { caixa.classList.add('fora'); manda({ fase: 'pecha' }); await espera('pechado', 1600); }
      await arrinca(); if (!window.__test) { caixa.classList.add('aberta'); manda({ fase: 'abre' }); await espera('fin', 2600); }
      removeEventListener('resize', tam); manda({ para: true }); caixa.hidden = true; if (fio) fio.terminate(); $v('vooLenzo').remove();
    },
  };
})();
