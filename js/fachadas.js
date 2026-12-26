'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Fachadas singulares pintadas a man (lenzo)
   Cada entrada sitúase nun portal do Catastro (ou nun punto) e
   substitúe a fachada que dá á rúa dese edificio. Os debuxos son
   recreacións propias a partir de fotos de referencia do autor.
   ========================================================== */
const FACHADAS = [];
(function () {
  const ad = (rua, n) => { if (typeof ENDEREZOS === 'undefined') return null; for (const [x, z, nn, si, e] of ENDEREZOS.a) if (nn === n && ENDEREZOS.r[si] === rua) return [x / 10, z / 10]; return null; };
  const DC = 'Rúa do Doutor Casares';
  const add = (id, at, draw, o = {}) => { if (at) FACHADAS.push(Object.assign({ id, at, draw }, o)); };
  // ---- utilidades de debuxo en metros (orixe abaixo á esquerda, y cara arriba) ----
  // P = { x: ctx, L, H, rect(x,y,w,h,c), line(...), win(...), door(...), rail(...), txt(...), blocks(...) }
  // Casa vermella do 211: ocos de esquinas redondas con cerco crema, portas de castiñeiro con reixa, balcón corrido de forxa e peitoril con rombos
  const VM = '#6c2b27', NT = '#d8bf98', FJ = '#1b1c1e', ocos211 = [[1.68, 1.02, 3.0], [4.3, 2.55, 3.1], [7.2, 1.62, 3.1]], altos211 = [1.72, 4.42, 7.2], f211 = { b: 3.72, c: 7.05, p: 7.35, t: 8.35 };
  const curvo = (P, a, b, w, h, r, col) => { const x = P.x; x.fillStyle = col; x.beginPath(); x.moveTo(a, b); x.lineTo(a, b + h - r); x.quadraticCurveTo(a, b + h, a + r, b + h); x.lineTo(a + w - r, b + h); x.quadraticCurveTo(a + w, b + h, a + w, b + h - r); x.lineTo(a + w, b); x.closePath(); x.fill(); };
  add('casares211', ad(DC, '211'), P => {
    const { L, H } = P, k = L / 8.95, x = P.x, { b, c, p, t } = f211;
    P.gran(0, 0, L, H, VM, 0.6); for (let i = 0; i < 26; i++) { const u = (i * 0.6180339 % 1) * L, l = 0.5 + (i * 7 % 9) * 0.16, g = x.createLinearGradient(0, c, 0, c - l); g.addColorStop(0, 'rgba(20,6,6,.2)'); g.addColorStop(1, 'rgba(20,6,6,0)'); x.fillStyle = g; x.fillRect(u, c - l, 0.05 + (i % 4) * 0.05, l); }
    // pilastras das esquinas e zócolo alto con moldura
    for (const u of [0, L - 0.42]) { P.gran(u, 0, 0.42, c, NT); P.rect(u ? u - 0.03 : u + 0.42, 1.1, 0.03, c - 1.1, 'rgba(30,8,6,.4)'); }
    P.gran(0, 0, L, 1.06, NT); P.moldura(0, 1.0, L, 0.12, NT, 2); P.rect(0, 0, L, 0.16, 'rgba(60,46,30,.35)');
    ocos211.forEach(([cx, w, h], i) => { const u = cx * k - w / 2, g = 0.34, dint = h - 0.52;
      curvo(P, u - g - 0.035, 0, w + 2 * g + 0.07, h + g + 0.035, 0.5, 'rgba(30,8,6,.45)'); curvo(P, u - g, 0, w + 2 * g, h + g, 0.48, NT); curvo(P, u - 0.09, 0, w + 0.18, h + 0.09, 0.26, '#a98d68'); curvo(P, u, 0.05, w, h - 0.05, 0.2, '#0f0e0e');
      if (i === 0) { x.strokeStyle = '#3a3a3a'; x.lineWidth = 0.025; for (let q = 0; q < 5; q++) { x.beginPath(); x.arc(u + 0.14 + q * 0.185, dint + 0.3, 0.085, 0, 7); x.stroke(); P.rect(u + 0.13 + q * 0.185, dint + 0.08, 0.02, 0.42, '#3a3a3a'); } }
      P.gran(u, dint - 0.06, w, 0.15, i ? NT : '#8d7352'); if (i) for (let q = u + 0.04; q < u + w - 0.05; q += 0.09) P.rect(q, dint - 0.05, 0.045, 0.07, 'rgba(70,45,25,.55)'); P.rect(u, dint - 0.1, w, 0.04, 'rgba(0,0,0,.6)');
      const n = i === 1 ? 4 : 2, fw = w / n, hp = dint - 0.18; // follas: cuarteirón alto, reixa de forxa no medio e taboleiro abaixo
      for (let f = 0; f < n; f++) { const a = u + f * fw; P.gran(a, 0.08, fw, hp, i ? '#4a2f1f' : '#40301f', 0.5); const pn = (y0, y1) => { P.rect(a + 0.07, 0.08 + y0 * hp, fw - 0.14, (y1 - y0) * hp, 'rgba(0,0,0,.38)'); P.canto(a + 0.07, 0.08 + y0 * hp, fw - 0.14, (y1 - y0) * hp, 0.025); P.gran(a + 0.12, 0.12 + y0 * hp, fw - 0.24, (y1 - y0) * hp - 0.08, '#5c3c27', 0.5); };
        pn(0.04, 0.32); pn(0.86, 0.97); P.rect(a + 0.08, 0.08 + 0.37 * hp, fw - 0.16, 0.45 * hp, '#1a120d'); const y0 = 0.08 + 0.37 * hp, y1 = y0 + 0.45 * hp, m = a + fw / 2; x.strokeStyle = i ? '#5b4a3a' : '#7a5b3c'; x.lineWidth = 0.02;
        if (i) { for (let q = a + 0.12; q < a + fw - 0.1; q += 0.075) P.rect(q, y0, 0.018, y1 - y0, '#5b4a3a'); for (const [dy, r] of [[0.72, 0.085], [0.56, 0.06], [0.12, 0.05], [0.9, 0.05]]) for (const s of [-1, 1]) { x.beginPath(); x.arc(m + s * r, y0 + dy * (y1 - y0), r, 0, 7); x.stroke(); } P.rect(a + 0.08, y0 + 0.16, fw - 0.16, 0.02, '#5b4a3a'); }
        else for (let q = 0; q < 7; q++) for (const s of [-1, 1]) { x.beginPath(); x.arc(m + s * 0.07, y0 + 0.08 + q * (y1 - y0 - 0.1) / 6.4, 0.06, 0, 7); x.stroke(); }
        P.rect(a - 0.012, 0.08, 0.024, hp, 'rgba(0,0,0,.65)'); P.rect(a, 0.08, fw, 0.4, 'rgba(150,120,90,.12)'); }
      if (i === 1) { const a = u + w * 0.62; P.rect(a - 0.15, 1.72, 0.3, 0.5, '#e9e4d0'); x.fillStyle = '#b8242a'; x.beginPath(); x.arc(a, 2.04, 0.12, 0, 7); x.fill(); x.fillStyle = '#28489a'; x.beginPath(); x.arc(a, 2.04, 0.085, 0, 7); x.fill(); x.save(); x.translate(a, 2.04); x.rotate(0.8); x.fillStyle = '#b8242a'; x.fillRect(-0.09, -0.016, 0.18, 0.032); x.restore(); P.txt(a, 1.83, 0.075, 'VADO', '#222'); P.rect(a - 0.12, 1.75, 0.24, 0.03, '#d8b92c'); }
      if (i === 2) { const a = u + w * 0.56; for (let q = 0; q < 6; q++) P.rect(a, 1.1 + q * 0.2, 0.66, 0.1, '#8a4a28'); P.rect(a + 0.05, 1.42, 0.5, 0.36, '#b9b7ad'); P.canto(a + 0.05, 1.42, 0.5, 0.36); P.rect(a + 0.32, 1.52, 0.14, 0.14, '#3a4348'); P.rect(a + 0.36, 2.55, 0.24, 0.32, '#c8c6bc'); for (const q of [0.6, 0.66]) P.rect(a + q, 1.35, 0.035, 1.6, '#8f9296'); } });
    // piso: tres portas balconeiras brancas co caixón da persiana
    altos211.forEach(cx => { const u = cx * k - 0.62, g = 0.27; P.rect(u - g - 0.03, b, 1.24 + 2 * g + 0.06, 2.58, 'rgba(30,8,6,.45)'); P.gran(u - g, b, 1.24 + 2 * g, 2.55, NT); P.rect(u - 0.05, b, 1.34, 2.3, '#a98d68'); P.fiestra(u, b + 0.02, 1.24, 1.92, { marco: '#e4e4e0', vidro: '#63757f', barras: [0.3] }); P.rect(u, b + 1.92, 1.24, 0.34, '#d9d9d4'); for (let q = 0; q < 4; q++) P.rect(u, b + 1.95 + q * 0.08, 1.24, 0.014, 'rgba(0,0,0,.25)'); P.rect(u, b + 1.88, 1.24, 0.05, 'rgba(0,0,0,.35)'); });
    P.gran(0, 3.5, L, 0.24, NT); P.canto(0, 3.5, L, 0.24);
    // cornixa e peitoril: catro pés dereitos e tres rombos
    P.moldura(0, c, L, p - c, NT, 3); P.rect(0, c - 0.14, L, 0.14, 'rgba(20,5,5,.4)'); P.gran(0, t - 0.13, L, 0.13, NT); P.canto(0, t - 0.13, L, 0.13); P.gran(0, t, L, H - t, NT);
    for (let i = 0; i < 4; i++) { const u = clamp(i * L / 3 - 0.2, 0, L - 0.4); P.gran(u, p, 0.4, H - p, NT); P.canto(u, p, 0.4, H - p); }
    for (let i = 0; i < 3; i++) { const m = (i + 0.5) * L / 3, y = (p + t - 0.13) / 2; x.lineJoin = 'miter'; for (const [d, w, col] of [[-0.03, 0.12, 'rgba(20,5,5,.5)'], [0, 0.1, NT]]) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(m - 0.72, y + d); x.lineTo(m, y + 0.3 + d); x.lineTo(m + 0.72, y + d); x.lineTo(m, y - 0.3 + d); x.closePath(); x.stroke(); } }
  }, { r: 4, px: 130, H: 8.7, muro: '#8d877b', mostras: [NT, FJ, '#d9d9d4', '#b9b7ad'], relevo(V) { const { L, H } = V, k = L / 8.95, { b, c, p, t } = f211;
    for (const u of [0, L - 0.42]) V.saca(u, 0, 0.42, c, 0.1); let u0 = 0; for (const [cx, w, h] of [...ocos211, [9.4, 0, 0]]) { const u1 = Math.min(L, cx * k - w / 2); V.saca(u0, 0, u1 - u0, 1.1, 0.14); u0 = cx * k + w / 2; }
    for (const [cx, w, h] of ocos211) { const u = cx * k - w / 2; for (const a of [u - 0.34, u + w]) V.saca(a, 1.1, 0.34, h - 1.24, 0.08); V.saca(u + 0.14, h, w - 0.28, 0.34, 0.08); }
    V.peza(0, 0.3, 3.52, L - 0.6, 0.2, 0.78); V.peza(0, 0.38, 3.42, L - 0.76, 0.1, 0.62); V.varanda(1, 0.36, L - 0.36, b, 0.98, 0.72, true); // balcón corrido
    for (let q = 0.5; q < L - 0.45; q += 0.28) { V.peza(1, q, b + 0.16, 0.05, 0.3, 0.75, 0.7); V.peza(1, q - 0.05, b + 0.3, 0.15, 0.025, 0.75, 0.7); }
    for (const cx of altos211) { const u = cx * k - 0.62; for (const a of [u - 0.27, u + 1.24]) V.saca(a, b, 0.27, 2.28, 0.08); V.saca(u - 0.27, b + 2.26, 1.78, 0.29, 0.1); V.peza(2, u, b + 1.92, 1.24, 0.33, 0.05); }
    V.saca(0, c, L, 0.14, 0.14); V.peza(0, -0.05, c + 0.14, L + 0.1, p - c - 0.14, 0.3); V.peza(0, 0, t - 0.1, L, 0.1, 0.12, -0.1);
    for (let i = 0; i < 4; i++) { const u = clamp(i * L / 3 - 0.2, 0, L - 0.4); V.saca(u, p, 0.4, H - p, 0.12); V.peza(0, u - 0.05, H - 0.06, 0.5, 0.12, 0.2, -0.3); }
    const q = 7.2 * k - 0.81 + 1.62 * 0.56; V.saca(q + 0.05, 1.42, 0.5, 0.36, 0.16); V.saca(q + 0.36, 2.55, 0.24, 0.32, 0.12); } });
  add('casares211muro', [433.55, -496.5], P => { P.gran(0, 0, P.L, P.H, '#6c2b27', 0.6); P.rect(0, 0, P.L, 0.35, 'rgba(40,30,24,.4)'); P.rect(0, P.H - 0.12, P.L, 0.12, '#8f8a80'); }, { r: 3, H: 3.3, muro: '#8d877b', terraza: true });
  add('nave211', (() => { const a = ad(DC, '211'), b = ad(DC, '213'); if (!a || !b) return null; const dx = a[0] - b[0], dz = a[1] - b[1], l = Math.hypot(dx, dz); return [a[0] + dx / l * 9, a[1] + dz / l * 9]; })(), P => { // nave gris: bloque de formigón, chapa ondulada e dúas fiestras altas
    const { L, H } = P, g = 3.25;
    P.gran(0, g, L, H - g, '#a9adae', 0.3); for (let x = 0; x < L; x += 0.2) { P.rect(x, g, 0.05, H - g, 'rgba(20,26,30,.22)'); P.rect(x + 0.1, g, 0.05, H - g, 'rgba(255,255,255,.16)'); } P.rect(0, H - 0.2, L, 0.2, '#c9cccc');
    P.sillares(0, 0, L, g, '#74746f', 0.42, 0.21); P.rect(0, 0, L, 0.4, 'rgba(40,36,28,.25)'); P.rect(0, g - 0.05, L, 0.1, '#4f5150');
    for (const u of [L * 0.2, L * 0.46, L * 0.8]) { P.rect(u - 0.1, 1.72, 1.3, 1.1, '#a5a59f'); P.fiestra(u, 1.8, 1.1, 0.94, { marco: '#c9cac6', vidro: '#4a565d' }); for (let q = 0.12; q < 1.1; q += 0.14) P.rect(u + q, 1.8, 0.02, 0.94, '#2a2d30'); }
    P.rect(L * 0.6, 0.05, 2.6, 2.75, '#8a9092'); for (let y = 0.1; y < 2.75; y += 0.11) P.rect(L * 0.6, y, 2.6, 0.02, 'rgba(0,0,0,.3)'); P.canto(L * 0.6, 0.05, 2.6, 2.75);
    P.rect(L - 0.16, 0, 0.1, H, '#3b3d3e');
  }, { px: 56, mostras: ['#b9bcbc'], chapa: true, relevo(V) { const { L, H } = V; for (const u of [0, L * 0.34, L * 0.72]) V.peza(0, u, 0, 0.24, H - 0.1, 0.14); V.peza(0, 0, H - 0.16, L, 0.16, 0.22); V.peza(0, 0, 3.2, L, 0.1, 0.08); } });
  add('casares176', ad(DC, '176'), P => { // casa vella amarela, tres portas e tres balcóns
    const { L, H } = P, g = H * 0.48, y = '#d8c79a', cr = '#c9bd98';
    P.rect(0, 0, L, H, y); P.rect(0, H - 0.5, L, 0.5, '#bdb18c'); P.rect(0, g - 0.1, L, 0.15, cr); P.rect(0, 0, L, 0.6, '#b9ad8a');
    for (const k of [1 / 6, 0.5, 5 / 6]) { const cx = L * k;
      P.rect(cx - 0.65, 0.1, 1.3, g - 0.6, '#d9d2bc'); P.door(cx - 0.5, 0.15, 1.0, g - 0.9, '#cfd4d0', { transom: '#444', panels: true });
      P.win(cx - 0.5, g + 0.3, 1.0, H - g - 1.3, { frame: '#d9d2bc', glass: '#9fb2bd', shutters: '#c8cfcc' });
      P.rail(cx - 0.75, cx + 0.75, g + 0.25, 0.85, '#2b2b2b', '#bdb19a'); }
  });
  add('peluqueria', [467.4, -523.8], P => { // catro plantas crema con marcos granate
    const { L, H } = P, g = 3.4, cr = '#ead9b8', mr = '#8a2a20', nf = Math.max(1, Math.round((H - g) / 2.9)), fh = (H - g) / nf;
    P.rect(0, 0, L, H, cr); P.rect(0, 0, L, 0.6, '#9a2b22');
    for (let i = 0; i < nf; i++) for (const k of [0.3, 0.72]) P.win(L * k - 0.65, g + i * fh + 0.6, 1.3, fh - 1.0, { frame: mr, glass: '#55646f', blind: '#eeeeea', fw: 0.14 });
    P.rect(L * 0.08, 0.6, L * 0.5, g - 1.1, '#e3c21c'); P.rect(L * 0.1, 0.65, L * 0.46, g - 1.25, '#5b6a73'); for (const k of [0.25, 0.4]) P.rect(L * k, 0.65, 0.06, g - 1.25, '#e3c21c');
    P.awning(L * 0.06, L * 0.6, g - 0.5, '#efe7d2', '#7a7a70', ROTULOS.perruqueria);
    P.door(L * 0.68, 0.6, 0.9, 2.3, '#f2f2ee', { glass: true });
  }, { r: 14 });
  add('zapataria', [466.5, -516.7], P => {
    const { L, H } = P, g = 3.4, cr = '#e8cfa4', fr = '#b8642e', nf = Math.max(1, Math.round((H - g) / 2.9)), fh = (H - g) / nf;
    P.rect(0, 0, L, H, cr); P.rect(0, 0, L, 0.5, '#b8642e'); P.rect(0, H - 0.4, L, 0.4, '#c98a52');
    for (let i = 0; i < nf; i++) for (const k of [0.22, 0.5, 0.78]) P.win(L * k - 0.45, g + i * fh + 0.6, 0.9, fh - 1.0, { frame: fr, glass: '#55646f', blind: '#f0ece2', fw: 0.12 });
    P.rect(L * 0.1, 0.5, L * 0.55, g - 1.0, '#cfcfc8'); P.rect(L * 0.13, 0.55, L * 0.49, g - 1.2, '#3f4a50');
    P.awning(L * 0.08, L * 0.67, g - 0.45, '#1f6b3a', '#0f3d20', ROTULOS.zapataria, '#f4f0e0');
    P.door(L * 0.75, 0.5, 0.9, 2.3, '#c9c3b5', { glass: true });
  }, { r: 14 });
  add('casares245', ad(DC, '245'), P => { // casa verde oliva con galería en bow-window
    const { L, H } = P, ol = '#9c9a4e', cr = '#e3dfc0', g = H * 0.33, f1 = H * 0.66;
    P.rect(0, 0, L, H, ol); P.rect(0, 0, L, 0.5, '#7f7c3c');
    for (const y of [g, f1]) P.rect(0, y - 0.12, L, 0.2, cr); P.rect(0, H - 0.3, L, 0.3, cr);
    const bx0 = L * 0.05, bx1 = L * 0.4; // galería
    for (const [y0, y1] of [[g, f1], [f1, H - 0.3]]) { P.rect(bx0, y0 + 0.2, bx1 - bx0, y1 - y0 - 0.3, '#aeb06a'); for (let i = 0; i < 3; i++) { const w = (bx1 - bx0) / 3; P.win(bx0 + i * w + 0.12, y0 + 0.45, w - 0.24, y1 - y0 - 0.9, { frame: cr, glass: '#7f9fb0', fw: 0.1 }); } }
    for (const k of [0.55, 0.78, 0.93]) { P.win(L * k - 0.45, g + 0.4, 0.9, f1 - g - 0.8, { frame: cr, glass: '#7f9fb0', blind: '#e9e9e2' }); P.win(L * k - 0.42, f1 + 0.4, 0.84, H - f1 - 1.0, { frame: cr, glass: '#7f9fb0' }); }
    P.rail(L * 0.48, L * 0.98, f1 + 0.05, 0.9, '#2a2a2a', cr);
    for (const [k, w, garage] of [[0.1, 0.8, 0], [0.25, 1.8, 1], [0.42, 0.9, 0], [0.6, 0.9, 0], [0.75, 1.0, 0], [0.9, 1.0, 0]]) P.door(L * k - w / 2, 0.5, w, g - 1.0, '#9fb0b8', { transom: '#556', panels: !garage, glass: !garage });
  });
  add('casares188', ad(DC, '188'), P => { // concesionario: escaparates e persiana
    const { L, H } = P, g = Math.min(3.6, H * 0.55);
    P.rect(0, 0, L, H, '#b5aa98'); P.rect(0, g, L, H - g, '#a69b88');
    P.rect(0, g - 0.75, L, 0.7, '#22357a'); P.txt(L * 0.5, g - 0.4, 0.38, 'COCHES, FURGONETAS E REMOLQUES', '#f0f0f0', L * 0.95);
    P.rect(L * 0.05, 0.2, L * 0.35, g - 1.1, '#34414a'); P.rect(L * 0.5, 0.1, L * 0.42, g - 1.0, '#8d8f8e'); for (let y = 0.3; y < g - 1; y += 0.12) P.rect(L * 0.5, y, L * 0.42, 0.03, 'rgba(0,0,0,.2)');
    for (const k of [0.3, 0.7]) P.win(L * k - 0.45, g + 0.5, 0.9, H - g - 1.0, { frame: '#9a8f7c', glass: '#3d4850' });
  });
  add('casares190', ad(DC, '190'), P => { const { L, H } = P, g = H * 0.5;
    P.rect(0, 0, L, H, '#e8e4dc'); P.rect(0, 0, L, 0.9, '#9aa1a6');
    for (const k of [0.3, 0.7]) P.win(L * k - 0.5, g + 0.4, 1.0, H - g - 1.0, { frame: '#d8d4cc', glass: '#7d93a0', shutters: '#8fa3b4' });
    P.win(L * 0.3 - 0.55, 0.9, 1.1, g - 1.4, { frame: '#d8d4cc', glass: '#8fa3b4', shutters: '#8fa3b4' }); P.door(L * 0.7 - 0.5, 0.05, 1.0, g - 0.6, '#8fa3b4', { panels: true });
  });
  add('casares192', ad(DC, '192'), P => { const { L, H } = P;
    P.rect(0, 0, L, H, '#ddd6c8'); P.rect(0, 0, L, 0.9, '#8a4e32'); for (let i = 0; i < 40; i++) P.rect(Math.random() * L, Math.random() * H, 0.3, 0.2, 'rgba(160,120,90,.25)');
    P.win(L * 0.3 - 0.45, 1.0, 0.9, 1.3, { frame: '#d8d0c0', glass: '#5a3a24', shutters: '#6b4428' }); P.door(L * 0.68 - 0.45, 0.05, 0.9, Math.min(2.3, H - 0.4), '#6b4428', { panels: true });
  });
  add('casares194', ad(DC, '194'), P => { const { L, H } = P;
    P.rect(0, 0, L, H, '#b0302c'); P.rect(0, 0, L, 0.6, '#7d7b77');
    P.rect(L * 0.2 - 0.55, 0.05, 1.1, Math.min(2.4, H - 0.3), '#e6c34a'); P.door(L * 0.2 - 0.45, 0.05, 0.9, Math.min(2.3, H - 0.4), '#f2f2ee', { grille: true });
    P.rect(L * 0.62 - 0.7, 0.85, 1.4, 1.4, '#e6c34a'); P.win(L * 0.62 - 0.6, 0.95, 1.2, 1.2, { frame: '#f4f4f0', glass: '#4b5a64', blind: '#eeeeea' });
  });
  add('casares196', ad(DC, '196'), P => { const { L, H } = P, g = Math.min(2.8, H * 0.6);
    P.rect(0, 0, L, H, '#e6e2da'); P.rect(0, 0, L, 0.6, '#c9a6a0');
    for (const k of [0.25, 0.5, 0.75]) P.win(L * k - 0.4, g + 0.2, 0.8, Math.max(0.6, H - g - 0.5), { frame: '#d8d4cc', glass: '#7d93a0', shutters: '#8fa3b4' });
    P.win(L * 0.3 - 0.5, 0.8, 1.0, 1.4, { frame: '#d8d4cc', glass: '#30353a', grille: true }); P.door(L * 0.72 - 0.75, 0.05, 1.5, g - 0.3, '#7a4a2a', { panels: true });
  });
  add('coruna32', ad('Rúa da Coruña', '32'), P => { // gris escuro con miradoiros curvos brancos; taller de motos no baixo
    const { L, H } = P, g = 3.5, nf = Math.max(1, Math.round((H - g) / 2.9)), fh = (H - g) / nf, dk = '#3f4348';
    P.rect(0, 0, L, H, dk); P.rect(0, 0, L, g, '#e9e9e4'); P.rect(0, g - 0.15, L, 0.2, '#f4f4f0');
    for (let i = 0; i < nf; i++) { const y = g + i * fh;
      P.rect(0, y, L, 0.28, '#f1f1ec');
      for (const [a, b] of [[0.02, 0.48], [0.52, 0.98]]) { P.rect(L * a, y + 0.28, L * (b - a), 0.35, '#55595e'); for (let k = 0; k < 4; k++) { const w = L * (b - a) / 4; P.win(L * a + k * w + 0.12, y + 0.75, w - 0.24, fh - 1.15, { frame: '#f4f4f0', glass: '#6c7a84', blind: '#f0f0ea', fw: 0.08 }); } }
    }
    P.rect(L * 0.02, g - 1.05, L * 0.3, 0.75, '#f6f6f2'); P.txt(L * 0.17, g - 0.67, 0.42, ROTULOS.motos, '#d0251f', L * 0.29);
    P.rect(L * 0.02, 0.1, L * 0.16, g - 1.3, '#3a68b8'); P.rect(L * 0.03, 0.15, L * 0.14, g - 1.4, '#2d3640');
    P.door(L * 0.2, 0.05, 1.0, g - 1.25, '#3a68b8', { grille: true });
    P.door(L * 0.42, 0.05, 0.95, g - 0.9, '#7a2430', { glass: true, panels: true });
    P.rect(L * 0.55, 0.3, L * 0.16, g - 1.2, '#2e3236'); P.rect(L * 0.75, 0.05, L * 0.22, g - 0.8, '#b8bcbf'); for (let y = 0.2; y < g - 0.8; y += 0.15) P.rect(L * 0.75, y, L * 0.22, 0.03, 'rgba(0,0,0,.18)');
  });
  add('clinica', [719, -614], P => { // esquina Coruña / Calvo Sotelo / Concepción Arenal: verde auga, balcóns de ferro, zócalo de granito
    const { L, H } = P, g = Math.min(3.6, H * 0.32), nf = Math.max(1, Math.round((H - g) / 3.0)), fh = (H - g) / nf, vg = '#cfe3d2', cr = '#e9efe6';
    P.rect(0, 0, L, H, vg); P.blocks(0, 0, L, 1.0, '#a89a82', 0.9, 0.5); P.rect(0, g - 0.15, L, 0.22, cr); P.rect(0, H - 0.45, L, 0.45, cr);
    const n = Math.max(2, Math.round(L / 3.4)), sp = L / n;
    for (let i = 0; i < nf; i++) for (let k = 0; k < n; k++) { const cx = (k + 0.5) * sp, y = g + i * fh;
      P.win(cx - 0.55, y + 0.35, 1.1, fh - 0.9, { frame: cr, glass: '#55646f', blind: '#f0f0ea' });
      if ((k + i) % 2 === 0 || i === 0) P.rail(cx - 0.85, cx + 0.85, y + 0.2, 0.85, '#1c1c1c', '#dfe6dc'); }
    for (let k = 0; k < n; k++) { const cx = (k + 0.5) * sp; if (k % 3 === 1) P.door(cx - 0.6, 0.05, 1.2, g - 0.8, '#1d2226', { glass: true }); else P.win(cx - 0.6, 1.05, 1.2, g - 1.9, { frame: '#2a2f33', glass: '#3b4750', fw: 0.08 }); }
    for (let k = 0; k < n; k += 2) { const cx = (k + 0.5) * sp; P.rect(cx - 0.9, g - 0.75, 1.8, 0.5, '#f4f4f0'); P.txt(cx, g - 0.5, 0.32, ROTULOS.clinica, '#1d3e7a', 1.7); }
  }, { multi: true, r: 14, force: true });
  add('coruna62', ad('Rúa da Coruña', '62'), P => { // azulexo branco con panos de ladrillo; restaurante no baixo
    const { L, H } = P, g = 3.4, nf = Math.max(1, Math.round((H - g) / 2.8)), fh = (H - g) / nf;
    P.rect(0, 0, L, H, '#ecebe6'); for (let y = 0; y < H; y += 0.2) P.rect(0, y, L, 0.015, 'rgba(0,0,0,.05)'); for (let xx = 0; xx < L; xx += 0.2) P.rect(xx, g, 0.015, H - g, 'rgba(0,0,0,.05)');
    for (const k of [0.3, 0.78]) { P.rect(L * k - 1.1, g, 2.2, H - g, '#b0654a'); for (let i = 0; i < nf; i++) P.win(L * k - 0.9, g + i * fh + fh * 0.42, 1.8, fh * 0.5, { frame: '#f4f4f0', glass: '#5d6c76', fw: 0.08 }); }
    P.rect(L * 0.3, g + 0.5, L * 0.5, 0.45, '#f4f4f0'); P.txt(L * 0.55, g + 0.72, 0.32, 'RESTAURANTE · CAFÉ BAR · RESTAURANTE', '#b0221c', L * 0.48);
    P.blocks(0, 0, L, g, '#9c958a', 0.8, 0.4);
    P.rect(0, 0.3, L * 0.68, g - 1.3, '#3b454d'); for (const k of [0.15, 0.35, 0.5]) P.rect(L * k, 0.3, 0.06, g - 1.3, '#c8c8c2');
    P.awning(0, L * 0.7, g - 0.25, '#1d1f22', '#0d0d0d', ROTULOS.restaurante, '#f2f2ee');
    P.door(L * 0.78, 0.05, 1.1, g - 1.0, '#d8d8d2', { grille: true }); P.txt(L * 0.78 + 0.55, g - 0.75, 0.22, '62', '#222');
  });
  add('banco61', [685.9, -602.1], P => { // oficina bancaria: cantería, rótulo branco e azul, baixo de pedra con arcos
    const { L, H } = P, g = 4.2, nf = Math.max(1, Math.round((H - g) / 3.0)), fh = (H - g) / nf;
    P.blocks(0, 0, L, H, '#bdb5a3', 1.0, 0.45);
    for (let i = 0; i < nf; i++) for (const k of [0.25, 0.75]) { const y = g + i * fh; P.win(L * k - 0.7, y + 0.4, 1.4, fh - 0.9, { frame: '#d8d2c2', glass: '#6a7884' }); P.rect(L * k - 1.1, y + 0.2, 2.2, 0.75, '#ece8de'); for (let b = L * k - 1.0; b < L * k + 1.0; b += 0.22) P.rect(b, y + 0.25, 0.1, 0.65, '#f4f2ea'); }
    P.rect(0, g - 1.05, L, 0.9, '#f4f5f7'); P.rect(0, g - 1.05, L, 0.06, '#c9ccd2'); P.txt(L * 0.42, g - 0.6, 0.6, ROTULOS.banco, '#4766b8', L * 0.5);
    const n = 4, sp = L / n;
    for (let k = 0; k < n; k++) { const cx = (k + 0.5) * sp; P.rect(cx - 0.75, 0.6, 1.5, g - 1.85, '#a49c8a');
      if (k === 0) P.door(cx - 0.6, 0.05, 1.2, g - 1.95, '#26282a', { grille: true });
      else if (k === n - 1) P.door(cx - 0.65, 0.05, 1.3, g - 1.95, '#6b4a2e', { glass: true });
      else { P.win(cx - 0.6, 0.75, 1.2, g - 2.1, { frame: '#3b6fd0', glass: '#2f3d48', fw: 0.06 }); P.rect(cx - 0.35, 1.0, 0.7, 1.2, '#f2f2f2'); P.txt(cx, 1.3, 0.26, '500€', '#c0392b'); } }
  }, { r: 16, force: true });
  add('coruna57', [663.1, -595.8], P => { // casa gris con balcóns de ferro; portalón tallado e estudio de tatuaxe verde
    const { L, H } = P, g = Math.min(3.6, H * 0.45);
    P.rect(0, 0, L, H, '#d6d6d2'); P.rect(0, H - 0.4, L, 0.4, '#b9b9b4');
    for (const k of [0.15, 0.42, 0.68, 0.88]) { P.win(L * k - 0.5, g + 0.5, 1.0, H - g - 1.2, { frame: '#c9c9c4', glass: '#6f7a80' }); }
    P.rail(L * 0.07, L * 0.25, g + 0.3, 0.9, '#2a2a2a', '#9a9a92'); P.rail(L * 0.6, L * 0.76, g + 0.3, 0.9, '#2a2a2a', '#9a9a92');
    P.win(L * 0.04, 0.9, L * 0.15, g - 1.6, { frame: '#e4e4e0', glass: '#8fa0a6' });
    P.door(L * 0.24, 0.05, 1.3, g - 0.4, '#7a5232', { panels: true }); P.txt(L * 0.24 + 0.65, g - 0.15, 0.22, '57', '#222');
    P.rect(L * 0.42, 0, L * 0.58, g, '#1f6b4a'); P.rect(L * 0.42, g - 0.25, L * 0.58, 0.25, '#2a2a2a');
    P.win(L * 0.47, 0.8, L * 0.14, g - 1.9, { frame: '#e8e8e2', glass: '#3a3530' }); P.txt(L * 0.54, 2.0, 0.3, 'TATTOO', '#e8c070');
    P.door(L * 0.67, 0.05, 0.95, g - 0.8, '#f4f4f0', { glass: true });
    P.win(L * 0.82, 0.8, L * 0.13, g - 1.9, { frame: '#e8e8e2', glass: '#3a3530' });
    P.rect(L * 0.62, g - 0.75, L * 0.13, 0.55, '#7a1d1d'); P.txt(L * 0.685, g - 0.47, 0.32, 'TATTOO', '#f2e6c8');
    for (const k of [0.54, 0.885]) P.awning(L * k - L * 0.08, L * k + L * 0.08, g - 0.35, '#b98a8a', '#7b5050', '');
  }, { r: 14 });
  add('coruna59', [674.0, -599.9], P => { // crema con galería de marcos laranxa; antigo bar pechado
    const { L, H } = P, g = Math.min(3.4, H * 0.4), nf = Math.max(1, Math.round((H - g) / 2.9)), fh = (H - g) / nf;
    P.rect(0, 0, L, H, '#ecd8a8'); P.rect(0, 0, L, 0.7, '#9a5a34');
    for (let i = 0; i < nf; i++) { const y = g + i * fh; P.rect(L * 0.08, y + 0.1, L * 0.84, 0.2, '#e7dcc4'); const n = 6; for (let k = 0; k < n; k++) { const w = L * 0.84 / n; P.win(L * 0.08 + k * w + 0.1, y + 0.45, w - 0.2, fh - 0.8, { frame: '#c8692e', glass: '#a8b4ba', blind: '#f1ece2', fw: 0.08 }); } }
    P.rect(L * 0.08, 0.7, L * 0.55, g - 1.2, '#59646a'); P.rect(L * 0.08, 0.7, L * 0.55, 0.08, '#c8692e'); for (const k of [0.27, 0.45]) P.rect(L * k, 0.7, 0.05, g - 1.2, '#cfc6b0');
    P.door(L * 0.72, 0.05, 1.0, g - 0.6, '#d8d2c2', { glass: true }); P.rect(L * 0.08, g - 0.45, L * 0.55, 0.3, '#d9c99a'); P.txt(L * 0.355, g - 0.3, 0.2, 'BAR', '#8a7a5a');
  }, { r: 14 });
  // Duquesa de Alba 13: nave branca con zócalo vermello, portalón granate e xanelos altos
  add('duquesa13', ad('Rúa da Duquesa de Alba', '13'), P => {
    const { L, H } = P, base = Math.min(1.1, H * 0.2);
    P.rect(0, 0, L, H, '#ecebe6'); for (let i = 0; i < 40; i++) P.rect(Math.random() * L, base + Math.random() * (H - base), 0.4, 0.25, 'rgba(120,110,100,.12)');
    P.rect(0, 0, L, base, '#b52a24'); P.rect(0, H - 0.35, L, 0.35, '#d8d6cf');
    const gx = L * 0.5, gw = Math.min(L * 0.36, 4.4), gh = Math.min(H - 1.6, 4.3);
    P.rect(gx, 0, gw, gh, '#8a2c3c'); for (let k = 1; k < 4; k++) P.rect(gx + gw * k / 4, 0, 0.04, gh, 'rgba(0,0,0,.18)'); P.rect(gx, gh - 0.05, gw, 0.08, '#6a1f2c');
    P.rect(gx + gw * 0.15, gh * 0.55, 0.3, 0.3, '#f2f2ee'); P.rect(gx + gw * 0.7, gh * 0.55, 0.3, 0.3, '#f2f2ee');
    for (let k = 0; k < 6; k++) P.win(L * 0.04 + k * L * 0.07, H - 1.5, 0.45, 0.32, { frame: '#d8d8d2', glass: '#3a4048', fw: 0.04 });
    for (let k = 0; k < 4; k++) P.win(gx + gw + 0.5 + k * ((L - gx - gw - 0.8) / 4), H - 1.5, 0.4, 0.3, { frame: '#d8d8d2', glass: '#3a4048', fw: 0.04 });
    P.rect(L * 0.17, base + 0.4, 1.1, 0.9, '#f4f4f0'); P.rect(L * 0.17 + 0.1, base + 1.1, 0.3, 0.15, '#6a3a8a');
    P.rect(L * 0.32, base + 0.6, 0.45, 0.5, '#d8d8d4'); P.rect(gx + gw + 0.4, base + 0.3, 1.6, 0.9, '#c0392b');
  }, { r: 6 });
  // Duquesa de Alba 11: casa amarela con galerías brancas e baixo de granito
  add('duquesa11', ad('Rúa da Duquesa de Alba', '11'), P => {
    const { L, H } = P, g = Math.min(3.2, H * 0.3), nf = Math.max(1, Math.round((H - g) / 2.8)), fh = (H - g) / nf;
    P.rect(0, 0, L, H, '#e7cf8a'); P.blocks(0, 0, L, g, '#a9a294', 0.9, 0.45);
    for (let i = 0; i < nf; i++) { const y = g + i * fh; P.rect(L * 0.05, y + 0.25, L * 0.9, fh - 0.4, '#f1efe8'); for (let k = 0; k < 4; k++) { const w = L * 0.9 / 4; P.win(L * 0.05 + k * w + 0.1, y + 0.4, w - 0.2, fh - 0.75, { frame: '#f6f6f2', glass: '#6f8290', blind: '#efece4', fw: 0.07 }); } }
    P.door(L * 0.12, 0.05, 1.6, g - 0.5, '#5a5a56', { panels: true }); P.door(L * 0.62, 0.05, 1.0, g - 0.5, '#3a3a3a', { grille: true });
  }, { r: 6 });
  // Farmacia da Rúa do Cardeal, 23: cantería de granito, balcóns de forxa, escaparates de madeira, toldo raiado vermello e branco e cruz verde
  add('farmaciaCardeal', ad('Rúa do Cardeal Rodrigo de Castro', '23') || [-93.9, 377.3], P => {
    const { L, H } = P, g = Math.min(4.2, H * 0.36);
    P.blocks(0, 0, L, H, '#c8bfa9', 1.1, 0.55);
    const nf = Math.max(1, Math.round((H - g) / 3.2)), fh = (H - g) / nf, nw = Math.max(2, Math.round(L / 3.3));
    for (let i = 0; i < nf; i++) for (let k = 0; k < nw; k++) { const cx = (k + 0.5) * L / nw, y = g + i * fh + 0.5;
      P.win(cx - 0.55, y, 1.1, fh - 1.0, { frame: '#8a3a22', glass: '#3e4a52', fw: 0.12 }); P.rect(cx - 0.9, y - 0.25, 1.8, 0.25, '#b9b09a');
      P.x.save(); P.x.strokeStyle = '#2a2a2a'; P.x.lineWidth = 0.035; P.x.strokeRect(cx - 0.85, y, 1.7, 0.95); for (let q = 0; q < 4; q++) { P.x.beginPath(); P.x.arc(cx - 0.55 + q * 0.37, y + 0.48, 0.15, 0, 7); P.x.stroke(); } P.x.restore(); }
    // o toldo raiado e a cruz verde van en 3D; aquí só a súa sombra na pedra
    P.rect(L * 0.05, g - 0.7, L * 0.85, 0.5, 'rgba(40,30,20,0.35)');
    // escaparates e porta de madeira
    P.rect(L * 0.06, 0.05, L * 0.18, g - 1.5, '#8a4a22'); P.rect(L * 0.08, 0.3, L * 0.14, g - 2.0, '#5a6a72'); for (let q = 0; q < 4; q++) P.rect(L * 0.09, 0.6 + q * 0.45, L * 0.12, 0.08, '#c9a874');
    P.rect(L * 0.27, 0.6, 0.6, 0.8, '#d8d8d2'); P.txt(L * 0.27 + 0.3, 1.25, 0.11, 'FARMACIA', '#2a2a2a');
    P.rect(L * 0.38, 0.05, L * 0.16, g - 1.5, '#8a4a22'); P.rect(L * 0.4, 0.3, L * 0.12, g - 2.0, '#c0392b'); P.txt(L * 0.46, g - 2.2, 0.14, 'HERBAS', '#f4f4f0');
    P.door(L * 0.68, 0.1, L * 0.18, g - 1.4, '#7a3a1c', { panels: true, transom: '#30383e' });
  }, { r: 8 });
  add('coruna12', ad('Rúa da Coruña', '12'), P => { // casa amarela con xanelas azuis e floreiras
    const { L, H } = P, g = H * 0.48, cr = '#f2efe6';
    P.rect(0, 0, L, H, '#e9c34e'); P.rect(0, H - 0.35, L, 0.35, cr); P.rect(0, g - 0.1, L, 0.15, cr); P.rect(0, 0, 0.3, H, cr); P.rect(L - 0.3, 0, 0.3, H, cr);
    for (const k of [0.25, 0.5, 0.75]) { P.win(L * k - 0.45, g + 0.35, 0.9, H - g - 1.0, { frame: cr, glass: '#4f9bd8', fw: 0.18 }); P.rail(L * k - 0.6, L * k + 0.6, g + 0.2, 0.55, '#2a2a2a', cr); for (let f = -0.45; f < 0.5; f += 0.2) P.rect(L * k + f, g + 0.25, 0.14, 0.22, f > 0 ? '#c0392b' : '#4c8a3a'); }
    for (const k of [0.25, 0.45]) P.win(L * k - 0.4, 0.9, 0.8, g - 1.5, { frame: cr, glass: '#4f9bd8', fw: 0.16 });
    P.door(L * 0.72 - 0.5, 0.05, 1.0, g - 0.7, '#4a2a22', { panels: true });
    P.rect(0, 0, L, 0.6, '#d9b244');
  });
  add('coruna8', ad('Rúa da Coruña', '8'), P => { // galerías corridas en dúas plantas; perruquería no baixo
    const { L, H } = P, g = Math.min(3.4, H * 0.36), nf = Math.max(1, Math.round((H - g) / 2.9)), fh = (H - g) / nf;
    P.rect(0, 0, L, H, '#d8c79a'); P.rect(0, 0, L, g, '#cfc3a6');
    for (let i = 0; i < nf; i++) { const y = g + i * fh; P.rect(0, y, L, 0.35, '#bfb08a'); const n = 7; for (let k = 0; k < n; k++) { const w = L * 0.9 / n; P.win(L * 0.05 + k * w + 0.08, y + 0.55, w - 0.16, fh - 0.95, { frame: '#e8e2d2', glass: '#b9c1c4', blind: '#ece9e0', fw: 0.08 }); } }
    P.door(L * 0.06, 0.05, L * 0.28, g - 0.8, '#9a6a3c', { panels: true }); P.rect(L * 0.06, g - 0.95, L * 0.28, 0.25, '#3b3a34');
    P.door(L * 0.5 - 0.45, 0.05, 0.9, g - 0.9, '#d8d8d2', { grille: true }); P.awning(L * 0.5 - 0.7, L * 0.5 + 0.7, g - 0.45, '#efe7d2', '#5a5244', ROTULOS.perruqueriaRizos, '#3a3020');
    P.door(L * 0.8 - 0.5, 0.05, 1.0, g - 0.6, '#b4834a', { panels: true, transom: '#3a3a3a' });
  }, { r: 12, inside: true });
  add('zapardiel9', ad('Rúa de Juan Ramón Jiménez', '9'), P => { // ladrillo de plaqueta vermella, terrazas con varandas brancas, baixo de granito con portas de ferro
    const { L, H } = P, g = Math.min(4.0, H * 0.25), nf = Math.max(1, Math.round((H - g) / 2.8)), fh = (H - g) / nf;
    P.rect(0, 0, L, H, '#a0483a'); for (let y = g; y < H; y += 0.12) P.rect(0, y, L, 0.012, 'rgba(255,255,255,.12)'); for (let y = g, k = 0; y < H; y += 0.12, k++) for (let xx = (k % 2) * 0.12; xx < L; xx += 0.24) P.rect(xx, y, 0.012, 0.12, 'rgba(255,255,255,.1)');
    P.blocks(0, 0, L, g, '#bdb4a3', 1.2, 0.6); P.rect(0, g - 0.12, L, 0.16, '#d8d2c4');
    const cols = [[0.02, 0.3, 'balc'], [0.36, 0.43, 'win'], [0.45, 0.63, 'balc'], [0.68, 0.76, 'win'], [0.8, 0.98, 'balc']];
    for (let i = 0; i < nf; i++) { const y = g + i * fh;
      for (const [a, b, k] of cols) { const x0 = L * a, w = L * (b - a);
        if (k === 'balc') { P.rect(x0, y + 0.1, w, fh - 0.2, '#c9773e'); P.win(x0 + w * 0.2, y + 0.35, w * 0.6, fh - 0.8, { frame: '#e8e4dc', glass: '#556570', blind: '#ece9e0' }); P.rect(x0 - 0.1, y, w + 0.2, 0.14, '#e4e0d6'); P.rail(x0, x0 + w, y + 0.12, 0.95, '#f2f0ea'); }
        else P.win(x0, y + 0.7, w, fh * 0.45, { frame: '#e4e0d6', glass: '#556570', blind: '#ece9e0' }); } }
    P.txt(L * 0.7, H - 0.6, 0.45, '1981', 'rgba(255,255,255,.35)');
    // baixo: portal de ferro verde, porta de madeira co 9, gran porta enreixada de rombos, entrada da dereita
    const diamonds = (x0, w, h) => { P.rect(x0, 0.05, w, h, '#f2f0ea'); const n = Math.max(2, Math.round(w / 0.6)), cw = w / n, rows = Math.max(2, Math.round(h / 0.65)), ch = h / rows;
      for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const cx = x0 + (i + 0.5) * cw, cy = 0.05 + (j + 0.5) * ch; P.rect(cx - cw / 2 + 0.04, cy - ch / 2 + 0.04, cw - 0.08, ch - 0.08, '#23292c'); P.x.save(); P.x.strokeStyle = '#e8e4dc'; P.x.lineWidth = 0.035; P.x.beginPath(); P.x.moveTo(cx, cy - ch * 0.4); P.x.lineTo(cx + cw * 0.4, cy); P.x.lineTo(cx, cy + ch * 0.4); P.x.lineTo(cx - cw * 0.4, cy); P.x.closePath(); P.x.stroke(); P.x.restore(); } };
    P.rect(L * 0.0, 0.05, L * 0.2, g - 1.0, '#1f3a2c'); for (let k = 0; k < 6; k++) P.rect(L * 0.0 + k * L * 0.034, 0.05, 0.03, g - 1.0, '#2f5a42');
    P.rect(L * 0.27 - 0.1, 0, 1.6, g - 0.75, '#9a9384'); P.door(L * 0.27, 0.05, 1.4, g - 0.9, '#5a3a22', { glass: true, panels: true }); P.txt(L * 0.27 + 0.7, g - 0.6, 0.22, '9', '#222');
    diamonds(L * 0.45, L * 0.18, g - 0.75);
    P.rect(L * 0.83, 0.05, L * 0.13, g - 0.9, '#4a3a2c'); P.win(L * 0.84, 0.9, L * 0.11, g - 2.0, { frame: '#9a9384', glass: '#2d3640', fw: 0.06 });
  });
  // medianeira sur: mural de Lois Pereiro (Letras Galegas 2011), adaptación pixel art achegada polo autor
  add('pereiroMural', ad('Rúa de Juan Ramón Jiménez', '9'), P => {
    const { L, H } = P, g = Math.min(4.0, H * 0.25); P.rect(0, 0, L, H, '#cbc3bc'); P.blocks(0, 0, L, g, '#bdb4a3', 1.2, 0.6); P.rect(0, g - 0.12, L, 0.16, '#d8d2c4');
    P.imaxe('img/mural-lois.png', 0, g + 0.04, L, H - g - 0.04);
  }, { side: 'S' });
  add('estacionBus', [362, -256], P => { // estación de autobuses: banda de chapa co rótulo en letras azuis e fronte de vidro
    const { L, H } = P, g = Math.min(3.4, H * 0.6);
    P.rect(0, 0, L, H, '#cfc8b6'); for (let xx = 0; xx < L; xx += 0.3) P.rect(xx, g, 0.05, H - g, 'rgba(0,0,0,.12)');
    P.rect(0, g - 0.2, L, 0.25, '#8f8a7c');
    P.txt(L * 0.5, g + (H - g) * 0.5, Math.min(1.0, (H - g) * 0.55), 'ESTACIÓN DE AUTOBUSES', '#3b5ea8', L * 0.9);
    P.rect(0, 0, L, g - 0.2, '#3a3d40'); const n = Math.max(3, Math.round(L / 2.2)); for (let k = 0; k < n; k++) { P.win(k * L / n + 0.15, 0.4, L / n - 0.3, g - 1.0, { frame: '#9a9a96', glass: '#4d5d68', fw: 0.06 }); }
    P.door(L * 0.5 - 1.0, 0.02, 2.0, g - 0.8, '#5a6a74', { glass: true }); P.rect(L * 0.08, g - 0.75, 1.2, 0.5, '#f2f2f0'); P.txt(L * 0.08 + 0.6, g - 0.5, 0.25, 'XUNTA', '#3b5ea8');
  }, { r: 14 });
  add('iesRioCabe', [385, -188], P => { // IES Río Cabe: piares de ladrillo e paneis amarelos, caixa de escaleira con pavés
    const { L, H } = P, nf = Math.max(2, Math.round(H / 3.1)), fh = H / nf;
    P.rect(0, 0, L, H, '#e3dccb'); const bay = 3.4, n = Math.max(3, Math.floor(L / bay)), bw = L / n, mid = Math.floor(n / 2);
    for (let k = 0; k < n; k++) { const x0 = k * bw;
      P.rect(x0, 0, 0.55, H, '#8e4a36'); for (let y = 0; y < H; y += 0.15) P.rect(x0, y, 0.55, 0.015, 'rgba(255,255,255,.18)');
      if (k === mid) { P.rect(x0 + 0.8, 0.8, bw - 1.3, H - 1.2, '#b9b39f'); for (let y = 0.9; y < H - 0.4; y += 0.25) for (let xx = x0 + 0.85; xx < x0 + bw - 0.5; xx += 0.25) P.rect(xx, y, 0.2, 0.2, '#d8d6c8'); continue; }
      for (let i = 0; i < nf; i++) { const y = i * fh; P.rect(x0 + 0.55, y + 0.1, bw - 0.55, fh * 0.42, '#e3b632'); P.win(x0 + 0.75, y + fh * 0.55, bw - 0.95, fh * 0.36, { frame: '#d8d8d2', glass: '#7d8b93', blind: '#e8e8e2', fw: 0.06 }); } }
    P.rect(mid * bw - 1.2, fh * 0.75, bw + 2.4, 0.5, '#f2f0ea'); P.txt(mid * bw + bw / 2, fh * 0.75 + 0.25, 0.24, 'INSTITUTO DE EDUCACIÓN SECUNDARIA · RÍO CABE', '#2d3b5a', bw + 2.2);
    P.door(mid * bw + 0.6, 0.02, bw - 1.2, fh * 0.6, '#4a5a64', { glass: true });
  }, { inside: true, r: 20 });
  add('sanpedro45', ad('Rúa de San Pedro', '45'), P => { // granito claro en bandas, panos de cores entre as xanelas, correduría no baixo
    const { L, H } = P, g = 3.6, nf = Math.max(1, Math.round((H - g) / 2.9)), fh = (H - g) / nf, C = ['#e8b23a', '#d64a3a', '#3a5fc8', '#eceae4'];
    P.rect(0, 0, L, H, '#cfc8b8'); for (let y = 0; y < H; y += 0.5) P.rect(0, y, L, 0.02, 'rgba(0,0,0,.06)');
    for (let i = 0; i < nf; i++) { const y = g + i * fh; let xx = 0.3, k = i;
      while (xx < L - 1) { const w = 1.6 + ((k * 7) % 3) * 0.5; P.rect(xx, y + fh * 0.32, 0.9, fh * 0.5, C[k % 4]); P.win(xx + 1.0, y + fh * 0.32, Math.min(w, L - xx - 1.2), fh * 0.5, { frame: '#2f3338', glass: '#3d4850', blind: '#5a5f64', fw: 0.06 }); xx += w + 1.3; k++; } }
    P.rect(0, 0, L, g, '#9a948a'); P.rect(L * 0.08, 0.05, 1.6, g - 0.6, '#e8b23a'); P.door(L * 0.08 + 0.3, 0.05, 1.0, g - 0.9, '#2a2d30', { glass: true }); P.txt(L * 0.08 + 0.8, g - 0.4, 0.25, '45', '#222');
    P.rect(L * 0.35, 0.05, L * 0.4, g - 0.6, '#2b3036'); P.win(L * 0.37, 0.3, L * 0.36, g - 1.2, { frame: '#2b3036', glass: '#50606a', fw: 0.05 });
    P.rect(L * 0.35, g - 0.95, L * 0.4, 0.55, '#1d2a22'); P.txt(L * 0.55, g - 0.67, 0.34, 'CORREDURÍA DE SEGUROS', '#9fd36a', L * 0.38);
  });
  add('ximnasio', ad('Rúa de San Pedro', '73'), P => { // ximnasio: azul e amarelo, mirador no primeiro, rótulo de taekwondo
    const { L, H } = P, g = 3.4, bl = '#3a64b0', am = '#e8c23a';
    P.rect(0, 0, L, H, bl); P.rect(0, 0, 0.2, H, am); P.rect(L - 0.2, 0, 0.2, H, am); P.rect(0, g - 0.1, L, 0.25, am); P.rect(0, H - 0.3, L, 0.3, am);
    P.rect(L * 0.3, g + 0.4, L * 0.4, Math.min(2.4, H - g - 0.8), am); P.win(L * 0.31, g + 0.5, L * 0.38, Math.min(2.2, H - g - 1.0), { frame: am, glass: '#6f8494', blind: '#e8e8e2', fw: 0.08 }); P.txt(L * 0.5, g + 0.9, 0.28, 'BOXEO', '#f4f4f0');
    for (const k of [0.13, 0.87]) P.win(L * k - 0.5, g + 0.6, 1.0, Math.min(1.6, H - g - 1.2), { frame: am, glass: '#6f8494', fw: 0.12 });
    P.txt(L * 0.5, g - 0.45, 0.55, ROTULOS.ximnasio, '#e6e9ee', L * 0.5);
    P.rect(L * 0.3, 0.3, L * 0.38, g - 1.1, '#1d2125'); P.txt(L * 0.49, g - 1.1, 0.28, 'TAEKWONDO', '#f2f2f0'); P.txt(L * 0.49, 1.7, 0.45, 'Spa', '#f2f2f0'); P.txt(L * 0.49, 1.0, 0.16, 'SAUNA · FITNESS · MUSCULACIÓN · BOXEO', '#d8d8d2', L * 0.36);
    P.rect(L * 0.17, 0.4, L * 0.1, g - 0.9, '#f4f4f0'); P.txt(L * 0.22, g - 1.2, 0.18, 'TAEKWONDO', '#b2201f'); P.txt(L * 0.22, 1.0, 0.13, 'CAMPEÓNS', '#1d3e7a');
    P.door(L * 0.05, 0.05, 1.1, g - 0.9, '#8a8f94', { grille: true }); P.door(L * 0.76, 0.05, 1.0, g - 0.9, '#c9ccd0', { grille: true }); P.txt(L * 0.76 + 0.5, g - 0.75, 0.2, '73', '#222');
  });
  add('concesionario', ad('Rúa de Leopoldo Calvo Sotelo', '66'), P => { // bloque branco con terrazas vermellas; concesionario no baixo de pedra
    const { L, H } = P, g = 3.8, nf = Math.max(1, Math.round((H - g) / 2.8)), fh = (H - g) / nf;
    P.rect(0, 0, L, H, '#ecebe6'); P.rect(L * 0.15, g, L * 0.7, H - g, '#9a2a22');
    for (let i = 0; i < nf; i++) { const y = g + i * fh; P.rect(L * 0.13, y, L * 0.74, 0.18, '#ecebe6'); P.rail(L * 0.15, L * 0.85, y + 0.18, 0.85, '#1d1d1f');
      for (let k = 0; k < 6; k++) P.win(L * 0.18 + k * L * 0.11, y + 0.5, L * 0.07, fh - 0.9, { frame: '#f2f0ea', glass: '#55646f', blind: '#ece9e0' });
      for (const xx of [0.03, 0.9]) P.win(L * xx, y + 0.6, L * 0.06, fh * 0.45, { frame: '#9a2a22', glass: '#55646f', fw: 0.1 }); }
    P.blocks(0, 0, L, g, '#a39684', 0.5, 0.35);
    for (let k = 0; k < 4; k++) { const x0 = L * (0.08 + k * 0.22); P.win(x0, 0.2, L * 0.16, g - 1.3, { frame: '#d8d4c8', glass: '#4b5a64', fw: 0.08 }); P.rect(x0 + L * 0.03, 0.6, L * 0.1, 0.6, '#f4f4f0'); }
    for (const [k, t] of [[0.2, 'OCASIÓN'], [0.45, ROTULOS.concesionario], [0.65, ROTULOS.concesionario], [0.88, 'TALLER']]) { P.rect(L * k - 0.9, g - 0.85, 1.8, 0.55, t === ROTULOS.concesionario ? '#1f3f8f' : '#f2f2f0'); P.txt(L * k, g - 0.57, 0.3, t, t === ROTULOS.concesionario ? '#f2f2f0' : '#222', 1.7); }
  }, { r: 12 });
  /* ---------- Rúa do Cardeal Rodrigo de Castro 38, 40 e 44 (fotos de referencia enviadas por Oscar) ---------- */
  // Casa do 38: pedra tostada e muro rosado, pilastras acanaladas, frontóns e balcón corrido de balaústres
  const PT = '#8b7a62', MR = '#b7a398', FE = '#26282a';
  const fustes38 = [[0.12, 0.68], [3.3, 0.72], [9.78, 0.72], [13.0, 0.68]], ocos38 = [[1.35, 1.4], [4.35, 1.5], [6.17, 1.5], [7.98, 1.5], [11.07, 1.4]];
  add('cardeal38casa', [-168.1, 459.9], P => {
    const { L, H } = P, k = L / 13.8, f = 5.2;
    P.gran(0, 0, L, H, MR, 0.35); P.gran(0, 0, L, 0.32, PT); P.canto(0, 0, L, 0.32);
    // planta baixa: porta da óptica, escaparates e libraría
    for (const [cx, quen] of [[2.05, 0], [11.75, 1]]) { const u = cx * k, a = u - 0.78, h = 3.1;
      P.cerco(a, 0.1, 1.56, h, 0.24, PT); P.moldura(u - 1.1, h + 0.34, 2.2, 0.2, PT, 2); P.fronton(u, h + 0.62, 2.35, 0.72, PT); P.gran(u - 0.15, h + 0.02, 0.3, 0.5, PT); P.canto(u - 0.15, h + 0.02, 0.3, 0.5);
      if (!quen) { P.rect(a, 0.1, 1.56, h, '#17181b'); P.txt(u, 2.9, 0.27, ROTULOS.optica[0], '#f4f4f2', 1.4); P.txt(u, 2.58, 0.27, ROTULOS.optica[1], '#f4f4f2', 1.4); P.txt(u, 2.3, 0.13, 'óptica', '#cfd3d6'); P.rect(a + 0.1, 0.15, 1.36, 1.95, '#39444c'); P.rect(a + 0.14, 0.2, 0.3, 1.8, 'rgba(210,225,235,.18)'); P.rect(u - 0.03, 0.15, 0.06, 1.95, '#17181b'); P.rect(u + 0.08, 0.8, 0.03, 0.6, '#c9ccd0'); }
      else { P.rect(a, 0.1, 1.56, h, '#3a2a18'); const g = P.x.createLinearGradient(0, 0.1, 0, h); g.addColorStop(0, '#5a3d1e'); g.addColorStop(1, '#d9a95a'); P.x.fillStyle = g; P.x.fillRect(a + 0.08, 0.15, 1.4, h - 0.1);
        const lib = ['#b5342c', '#e0c04a', '#2f6b8a', '#efe6d2', '#4a7a3a', '#c86a2a', '#6a3f7a', '#d98aa0']; let q = 3; // andeis con libros
        for (let y = 0.45; y < 2.1; y += 0.33) { for (let v = a + 0.14; v < a + 1.4;) { q = (q * 7 + 5) % 97; const w = 0.035 + (q % 4) * 0.014; P.rect(v, y, w, 0.17 + (q % 5) * 0.018, lib[q % 8]); v += w + 0.006; } P.rect(a + 0.1, y - 0.04, 1.36, 0.04, '#7a4f28'); }
        P.rect(a, 2.22, 1.56, 0.46, '#12382a'); P.canto(a, 2.22, 1.56, 0.46, 0.02); P.txt(u, 2.51, 0.24, 'LIBRARÍA', '#f3efe0', 1.4); P.txt(u, 2.31, 0.12, ROTULOS.libraria, '#e6dfc6', 1.4);
        P.x.fillStyle = '#12382a'; for (let v = a; v < a + 1.56; v += 0.13) P.x.fillRect(v, 0.1, 0.022, 2.12); P.rect(a, 1.1, 1.56, 0.03, '#12382a'); P.rect(a, 0.1, 0.06, h, '#12382a'); P.rect(a + 1.5, 0.1, 0.06, h, '#12382a'); P.rect(a, 0.1, 1.56, 0.1, '#12382a');
        P.x.strokeStyle = '#12382a'; P.x.lineWidth = 0.025; for (const r of [0.2, 0.42, 0.64]) { P.x.beginPath(); P.x.arc(u, 2.68, Math.min(r, 0.5), 0, Math.PI); P.x.stroke(); } } }
    for (const [u, w] of [[4.3, 2.25], [7.25, 2.25]]) { const a = u * k; P.cerco(a, 0.12, w * k, 3.3, 0.2, PT); P.rect(a, 0.12, w * k, 3.3, '#dfe6e8'); P.rect(a + 0.06, 0.2, w * k - 0.12, 3.15, '#8fa2aa');
      P.rect(a + 0.06, 0.2, w * k - 0.12, 0.6, '#cfd6d8'); for (let y = 1.0; y < 2.3; y += 0.32) { P.rect(a + w * 0.5, y, w * 0.42, 0.03, '#f4f6f6'); for (let q = 0; q < 4; q++) P.rect(a + w * 0.53 + q * 0.22, y + 0.05, 0.15, 0.06, '#2a2d30'); } // gafas nos andeis
      P.rect(a + 0.18, 0.7, 0.8, 1.35, '#f3f5f4'); P.x.strokeStyle = '#2d6c86'; P.x.lineWidth = 0.05; for (const s of [0.4, 0.76]) { P.x.beginPath(); P.x.arc(a + s, 1.45, 0.14, 0, 7); P.x.stroke(); }
      P.txt(a + w * k / 2, 2.85, 0.3, ROTULOS.optica.join(' '), '#ffffff', w * 0.9); P.rect(a + 0.1, 0.3, 0.35, 3, 'rgba(255,255,255,.12)'); }
    for (const [u, w] of fustes38) P.pilastra(u * k, 0, w, 4.45, PT);
    P.pilastra(6.62 * k, 0, 0.56, 3.62, PT, { cap: 0.3 });
    P.moldura(0, 4.45, L, 0.28, PT, 3);
    // piso: fiestras con persiana entre pilastras e aleiro moldurado
    P.gran(0, 4.73, L, 0.5, PT); P.canto(0, 4.73, L, 0.5);
    ocos38.forEach(([u, w], i) => { P.cerco(u * k, f + 0.15, w, 2.35, 0.2, PT); P.fiestra(u * k, f + 0.15, w, 2.35, { persiana: [0.5, 0.62, 0.55, 0.7, 0.45][i], barras: [0.25, 0.42] }); });
    for (const [u, w] of fustes38) P.pilastra(u * k, f, w, H - f - 0.5, PT, { ped: 0 });
    P.moldura(0, H - 0.5, L, 0.5, PT, 4);
  }, { r: 4, px: 84, mostras: [PT, MR], muro: MR, terraza: true, ref: [-164.7, 453.9], arbore: { r: 11, a: [-174.4, 473.9] },
    relevo(V) { const { L, H } = V, k = L / 13.8, f = 5.2;
      for (const [u, w] of fustes38) { V.saca(u * k, 0, w, 4.45, 0.13); V.saca(u * k - 0.04, 0, w + 0.08, 1.05, 0.2); V.saca(u * k - 0.04, 4.03, w + 0.08, 0.42, 0.2); V.saca(u * k, f, w, H - f - 0.5, 0.13); V.saca(u * k - 0.04, H - 0.9, w + 0.08, 0.4, 0.2); }
      V.saca(6.62 * k, 0, 0.56, 3.62, 0.12);
      for (const cx of [2.05, 11.75]) { const u = cx * k; V.saca(u - 1.02, 0.1, 0.24, 3.34, 0.1); V.saca(u + 0.78, 0.1, 0.24, 3.34, 0.1); V.saca(u - 1.1, 3.44, 2.2, 0.2, 0.2); V.saca(u - 1.17, 3.62, 2.35, 0.13, 0.28); V.fronton(u, 3.75, 2.35, 0.62, 0.2); V.saca(u - 0.15, 3.12, 0.3, 0.5, 0.24); }
      V.saca(0, 4.45, L, 0.28, 0.24); V.saca(0, 4.73, L, 0.5, 0.62); // imposta e lousa do balcón
      for (const [u, w] of fustes38) V.peza(0, u * k - 0.03, f + 0.03, w + 0.06, 0.86, 0.6, 0.34);
      for (let i = 0; i < 3; i++) { const a = fustes38[i][0] * k + fustes38[i][1], b = fustes38[i + 1][0] * k; V.peza(0, a, f + 0.03, b - a, 0.1, 0.56, 0.38); V.balaustrada(0, a, b, f + 0.13, 0.62, 0.47); }
      V.peza(0, 0, f + 0.75, L, 0.14, 0.62, 0.32); for (const u of [0.02, L - 0.24]) V.peza(0, u, f + 0.03, 0.22, 0.86, 0.34);
      for (const [u, w] of ocos38) { V.saca(u * k - 0.2, f + 0.15, 0.2, 2.55, 0.09); V.saca(u * k + w, f + 0.15, 0.2, 2.55, 0.09); V.saca(u * k - 0.2, f + 2.5, w + 0.4, 0.2, 0.13); }
      V.saca(0, H - 0.5, L, 0.2, 0.3); V.peza(0, -0.1, H - 0.3, L + 0.2, 0.16, 0.7); V.peza(0, -0.15, H - 0.14, L + 0.3, 0.16, 0.85); }
  });
  // O corpo baixo do 38 (tenda de herbas e portal) ocupa dous anacos do Catastro: unha soa fachada para os dous
  add('cardeal38baixa', [-163.5, 451.9], P => {
    const { L, H } = P, top = 4.4;
    P.gran(0, 0, L, H, MR, 0.35); P.gran(0, 0, L, 0.13, PT); P.gran(0, 0, 0.55, 0.95, PT); P.canto(0, 0, 0.55, 0.95); P.gran(2.7, 0, 0.5, 0.95, PT); P.canto(2.7, 0, 0.5, 0.95);
    const a = 0.2, w = 2.5; // escaparate con vinilo de prado e reixa de rombos
    P.cerco(a, 0.12, w, 2.85, 0.14, PT); P.rect(a, 0.12, w, 2.85, '#1a2224'); const g = P.x.createLinearGradient(0, 2.2, 0, 2.97); g.addColorStop(0, '#7fb4cf'); g.addColorStop(1, '#3f7f9f'); P.x.fillStyle = g; P.x.fillRect(a, 2.25, w, 0.72);
    P.rect(a + 0.3, 0.75, 1.0, 0.65, '#a8713a'); P.rect(a + 0.3, 1.06, 1.0, 0.03, '#6e4520'); for (let i = 0; i < 9; i++) P.rect(a + 0.35 + i * 0.22, i < 5 ? 1.4 : 0.75, 0.09, 0.13 + (i % 3) * 0.05, ['#f0ece0', '#7aa05a', '#d9c07a'][i % 3]);
    P.rect(a, 0.12, w, 0.62, '#3f8fd0'); for (let i = 0; i < 150; i++) { const u = a + ((i * 0.6180339) % 1) * w, h = 0.12 + (i * 37 % 10) * 0.035; P.rect(u, 0.12, 0.03, h, i % 2 ? '#3f8a4a' : '#7ab87a'); if (i % 3 === 0) P.rect(u - 0.025, 0.12 + h, 0.08, 0.06, i % 2 ? '#f6f4e6' : '#f0d860'); }
    P.rect(a, 0.12, w, 0.08, '#a8adb0'); P.rombos(a, 0.16, w, 2.8, 'rgba(222,226,226,.85)', 0.19);
    P.gran(a + w / 2 - 0.17, 3.45, 0.34, 0.5, PT); P.canto(a + w / 2 - 0.17, 3.45, 0.34, 0.5); P.moldura(a + w / 2 - 0.45, 3.42, 0.9, 0.12, PT, 1);
    P.rect(a - 0.12, 2.97, w + 0.24, 0.56, '#1d6a3c'); P.rect(a - 0.07, 3.02, w + 0.14, 0.46, '#f5f5ee'); P.txt(a + w / 2 + 0.2, 3.33, 0.24, ROTULOS.herboristaria, '#2f7a48', 1.95); P.txt(a + w / 2 + 0.2, 3.12, 0.115, 'HERBAS · INFUSIÓNS · COSMÉTICA NATURAL', '#3a4a40', 1.95);
    P.x.strokeStyle = '#2f7a48'; P.x.lineWidth = 0.025; for (let i = 0; i < 6; i++) { P.x.beginPath(); P.x.ellipse(a + 0.2 + Math.cos(i * 1.047) * 0.09, 3.25 + Math.sin(i * 1.047) * 0.09, 0.09, 0.04, i * 1.047, 0, 7); P.x.stroke(); }
    // portal do 38
    const c = 4.93, h = 3.15; P.cerco(c - 0.76, 0.08, 1.52, h, 0.2, PT); P.portalon(c - 0.76, 0.1, 1.52, h - 0.02, '#4d3227', [[0.03, 0.24], [0.29, 0.8], [0.84, 0.97]]); for (const s of [-0.12, 0.12]) P.rect(c + s - 0.03, 0.88, 0.06, 0.06, '#c9a54a');
    P.gran(c - 0.14, h + 0.02, 0.28, 0.4, PT); P.canto(c - 0.14, h + 0.02, 0.28, 0.4); P.fronton(c, h + 0.46, 2.0, 0.66, PT); P.txt(c + 1.07, 2.7, 0.17, '38', '#4a3f34');
    P.pilastra(3.12, 0, 0.6, top, PT); P.pilastra(L - 0.66, 0, 0.62, top, PT);
    P.moldura(0, top, L, 0.3, PT, 3); P.gran(3.08, top + 0.3, 0.68, H - top - 0.3, PT); P.canto(3.08, top + 0.3, 0.68, H - top - 0.3); P.gran(L - 0.7, top + 0.3, 0.7, H - top - 0.3, PT); P.canto(L - 0.7, top + 0.3, 0.7, H - top - 0.3); P.moldura(0, H - 0.14, L, 0.14, PT, 1);
  }, { r: 4, px: 96, tramos: [[-163.5, 451.9], [-161.8, 449.0]], H: 5.5, mostras: [PT, MR, '#1d6a3c'], muro: MR, terraza: true, ref: [-164.7, 453.9],
    relevo(V) { const { L, H } = V, top = 4.4, c = 4.93, h = 3.15;
      for (const [u, w] of [[3.12, 0.6], [L - 0.66, 0.62]]) { V.saca(u, 0, w, top, 0.13); V.saca(u - 0.03, 0, w + 0.06, 1.05, 0.2); V.saca(u - 0.03, top - 0.42, w + 0.06, 0.42, 0.2); V.saca(u - 0.04, top + 0.3, w + 0.08, H - top - 0.3, 0.16); }
      V.saca(0, top, L, 0.16, 0.16); V.saca(0, top + 0.16, L, 0.14, 0.3); V.peza(0, 0, H - 0.13, L, 0.15, 0.24);
      V.saca(0.08, 2.97, 2.74, 0.56, 0.2); V.saca(1.28, 3.53, 0.34, 0.42, 0.14);
      for (const u of [c - 0.96, c + 0.76]) V.saca(u, 0.08, 0.2, h + 0.2, 0.1); V.saca(c - 0.96, h, 1.92, 0.28, 0.12); V.saca(c - 0.14, h + 0.02, 0.28, 0.4, 0.22); V.saca(c - 1.0, h + 0.36, 2.0, 0.13, 0.28); V.fronton(c, h + 0.49, 2.0, 0.6, 0.2); }
  });
  // Casa do 40: granito gris, balcóns de forxa sobre ménsulas con máscaras de pedra e rótulo amarelo do fotógrafo
  const GR = '#8f8d85', bal40 = [[0.55, 1.6, [0.35]], [2.5, 2.8, [0.35, 1.55]], [5.65, 1.6, [0.35]]], plantas40 = [4.25, 7.65];
  add('cardeal40', [-173.7, 469.2], P => {
    const { L, H } = P;
    P.sillares(0, 0, L, H, GR, 0.95, 0.46); P.gran(0, 0, L, 0.95, '#77766f'); P.canto(0, 0, L, 0.95); P.moldura(0, 3.98, L, 0.24, GR, 3);
    P.pilastra(0.08, 0, 0.55, 3.98, GR, { ped: 0.95, cap: 0.3 }); P.pilastra(L - 0.62, 0, 0.55, 3.98, GR, { ped: 0.95, cap: 0.3 });
    // portal de castiñeiro con reixas de forxa e montante
    P.cerco(0.82, 0.08, 1.28, 3.35, 0.14, GR); P.portalon(0.82, 0.1, 1.28, 2.6, '#7b5126', [[0.04, 0.36], [0.42, 0.97]]); P.rect(0.82, 2.7, 1.28, 0.1, '#5d3b1a'); P.rect(0.88, 2.84, 1.16, 0.53, '#22282b');
    P.x.strokeStyle = '#121314'; P.x.lineWidth = 0.022; for (const u of [0.95, 1.59]) { P.rect(u + 0.02, 1.25, 0.36, 1.3, '#313b40'); for (let v = 0; v < 4; v++) P.rect(u + 0.05 + v * 0.1, 1.25, 0.018, 1.3, '#121314'); for (let y = 1.4; y < 2.5; y += 0.27) { P.x.beginPath(); P.x.arc(u + 0.2, y, 0.11, 0, 7); P.x.stroke(); } } for (let v = 0; v < 5; v++) { P.x.beginPath(); P.x.arc(1.0 + v * 0.23, 3.1, 0.1, 0, 7); P.x.stroke(); }
    // escaparate
    const a = 2.75, w = 4.25; P.rect(a - 0.05, 0.2, w + 0.1, 3.05, '#c9cac6'); P.rect(a, 0.25, w, 2.95, '#1f2a28');
    P.rect(a + 0.15, 0.4, 0.75, 2.0, '#b07a3c'); for (let i = 0; i < 8; i++) { P.rect(a + 0.2 + (i % 2) * 0.36, 0.5 + (i >> 1) * 0.47, 0.29, 0.36, '#ece7da'); P.rect(a + 0.24 + (i % 2) * 0.36, 0.55 + (i >> 1) * 0.47, 0.21, 0.26, ['#7a97a5', '#8ea37a', '#b59a80', '#6d7f92'][i % 4]); } // marcos con paisaxes
    for (const [u, y, q, r, c] of [[1.2, 0.5, 0.55, 0.7, '#7a97a5'], [1.95, 0.5, 0.8, 0.55, '#8ea37a'], [2.95, 0.5, 0.5, 0.75, '#b59a80'], [3.6, 0.5, 0.45, 0.6, '#6d7f92'], [2.0, 1.4, 0.7, 0.5, '#94a7b5']]) { P.rect(a + u, y, q, r, '#e9e6dc'); P.rect(a + u + 0.06, y + 0.06, q - 0.12, r - 0.12, c); P.rect(a + u + 0.06, y + 0.06, q - 0.12, r * 0.35, 'rgba(40,70,50,.5)'); }
    P.rombos(a, 0.25, w, 2.95, 'rgba(232,234,232,.9)', 0.2);
    P.rect(a - 0.1, 2.98, w + 0.2, 0.64, '#f2c80f'); P.canto(a - 0.1, 2.98, w + 0.2, 0.64, 0.025); P.txt(a + 1.55, 3.3, 0.42, ROTULOS.fotografo, '#c8281e', 2.9); P.txt(a + 3.62, 3.43, 0.14, '· Fotos de carné', '#33270a', 1.2); P.txt(a + 3.62, 3.19, 0.14, '· Revelado dixital', '#33270a', 1.2);
    // pisos
    for (const y of plantas40) for (const [u, w2, vs] of bal40) { for (const v of vs) { P.cerco(u + v, y + 0.02, 0.9, 2.35, 0.17, GR); P.fiestra(u + v, y + 0.02, 0.9, 2.35, { barras: [0.28, 0.74], vidro: '#c9d2d4' }); } P.gran(u, y - 0.2, w2, 0.2, GR); P.canto(u, y - 0.2, w2, 0.2); }
    P.moldura(0, 7.2, L, 0.16, GR, 2); P.moldura(0, H - 0.45, L, 0.45, GR, 4);
  }, { r: 4, px: 88, mostras: [GR, '#232527'], muro: '#a5a199', ref: [-171.6, 465.9],
    relevo(V) { const { L, H } = V;
      for (const u of [0.08, L - 0.62]) { V.saca(u, 0, 0.55, 3.98, 0.12); V.saca(u - 0.03, 0, 0.61, 1.0, 0.18); }
      V.saca(0, 3.98, L, 0.24, 0.16); V.saca(2.65, 2.98, 4.45, 0.64, 0.24); for (const u of [0.68, 2.1]) V.saca(u, 0.08, 0.14, 3.49, 0.08);
      for (const y of plantas40) for (const [u, w, vs] of bal40) {
        V.peza(0, u, y - 0.16, w, 0.16, 0.72); V.peza(0, u + 0.05, y - 0.22, w - 0.1, 0.06, 0.64);
        for (const m of w > 2 ? [0.2, w / 2, w - 0.2] : [0.2, w - 0.2]) { const c = u + m; // ménsula con máscara
          V.peza(0, c - 0.12, y - 0.36, 0.24, 0.14, 0.58); V.peza(0, c - 0.1, y - 0.58, 0.2, 0.24, 0.4); V.peza(0, c - 0.025, y - 0.5, 0.05, 0.1, 0.46, 0.38); V.peza(0, c - 0.09, y - 0.4, 0.18, 0.04, 0.45, 0.38); }
        V.varanda(1, u + 0.04, u + w - 0.04, y, 0.98, 0.68, true);
        for (const v of vs) { V.saca(u + v - 0.17, y + 0.02, 0.17, 2.52, 0.08); V.saca(u + v + 0.9, y + 0.02, 0.17, 2.52, 0.08); V.saca(u + v - 0.17, y + 2.37, 1.24, 0.17, 0.14); } }
      V.saca(0, 7.2, L, 0.16, 0.1); V.saca(0, H - 0.45, L, 0.25, 0.25); V.peza(0, -0.05, H - 0.2, L + 0.1, 0.2, 0.5); }
  });
  // Edificio do 44: bloque dos 70 con galerías brancas, balcóns de formigón e teito de madeira; banco no baixo
  const CR = '#bba77d', FG = '#918b7a', LAT = '#a9a192', g44 = 5.25, corpos44 = L => L > 16.8 ? [['b', 0, 3.4], ['v', 3.4, 5.0], ['b', 8.4, 3.2], ['v', 11.6, L - 15.0], ['b', L - 3.4, 3.4]] : [['b', 0, 3.4], ['v', 3.4, 2.95], ['b', 6.35, 3.1], ['v', 9.45, 4.1], ['b', 13.55, L - 13.55]];
  const pisos44 = H => { const n = 5, h = (H - g44 - 0.35) / n; return Array.from({ length: n }, (_, i) => [g44 + i * h, h]); };
  const alto44 = P => { const { L, H } = P;
    P.gran(0, g44, L, H - g44, CR, 0.5);
    for (const [y, h] of pisos44(H)) { P.gran(0, y - 0.05, L, 0.4, FG, 0.8); P.rect(0, y - 0.05, L, 0.04, 'rgba(0,0,0,.3)');
      for (const [t, u, w] of corpos44(L)) if (t === 'v') { for (let v = u + 1.4; v < u + w; v += 1.4) P.rect(v, y + 0.35, 0.02, h - 0.4, 'rgba(255,255,255,.35)'); P.rect(u + 0.05, y + 1.0, w - 0.1, h - 1.12, '#f3f3f0'); const n = Math.round(w / 0.75), fw = (w - 0.1) / n; for (let i = 0; i < n; i++) P.fiestra(u + 0.05 + i * fw, y + 1.0, fw, h - 1.12, { follas: 1, vidro: '#b9c6cc', persiana: i % 3 === 1 ? 0.35 : 0 }); }
        else { P.rect(u, y + 0.35, w, h - 0.4, '#6b5a40'); P.rect(u + 0.1, y + 0.35, w - 0.2, h - 0.5, '#8f8062'); const a = u + w * 0.2, q = w * 0.6; P.fiestra(a, y + 0.35, q, h - 0.65, { follas: 3, vidro: '#7f9099' }); P.rect(u, y + h - 0.22, w, 0.17, '#7a4522'); P.rect(u, y + h - 0.7, w, 0.5, 'rgba(0,0,0,.28)'); } }
    P.gran(0, H - 0.4, L, 0.4, FG); P.canto(0, H - 0.4, L, 0.4); };
  const relevo44 = V => { const { L, H } = V;
    for (const [y, h] of pisos44(H)) for (const [t, u, w] of corpos44(L)) if (t === 'v') V.saca(u + 0.02, y + 0.3, w - 0.04, h - 0.36, 0.3);
      else { V.peza(0, u + 0.03, y - 0.05, w - 0.06, 0.4, 1.05); V.peza(2, u + 0.06, y - 0.07, w - 0.12, 0.03, 1.0); V.varanda(1, u + 0.06, u + w - 0.06, y + 0.35, 0.85, 1.0, false); }
    V.peza(0, 0, H - 0.3, L, 0.3, 0.6); };
  const baixo44 = (P, banco) => { const { L } = P, az = '#173f8f';
    P.gran(0, 0, L, g44, '#dcdcd8', 0.3); for (let u = 0; u < L; u += 1.38) P.rect(u, 3.8, 0.025, g44 - 3.8, 'rgba(0,0,0,.28)'); P.gran(0, 0, L, 0.55, '#a9a7a2', 1.5); P.canto(0, 0, L, 0.55);
    const vans = banco ? [[0.35, 1.7], [2.35, 1.5], [4.15, 1.6], [10.0, 2.5], [12.8, 3.3]] : Array.from({ length: 5 }, (_, i) => [0.5 + i * L / 5, L / 5 - 0.9]);
    for (const [a, w] of vans) { P.rect(a - 0.07, 0.5, w + 0.14, 2.7, '#b4b7b8'); P.rect(a, 0.57, w, 2.56, '#29564f'); P.rect(a + w * 0.08, 0.6, w * 0.16, 2.5, 'rgba(255,255,255,.1)'); }
    if (banco) { for (const [a, w] of [[0.5, 1.3], [2.5, 1.2], [4.3, 1.3], [10.4, 1.7]]) { P.rect(a, 0.75, w, 1.5, '#6fb0d8'); P.rect(a, 0.75, w, 0.55, '#6f9a62'); P.x.fillStyle = '#f2d35a'; P.x.beginPath(); P.x.arc(a + w * 0.75, 1.95, 0.13, 0, 7); P.x.fill(); P.rect(a + 0.1, 0.85, w - 0.2, 0.3, '#f4f6f6'); P.txt(a + w / 2, 1.0, 0.13, 'O TEU AFORRO', az, w - 0.3); }
      P.rect(12.8, 0.57, 1.7, 2.0, az); P.rect(13.2, 0.95, 0.9, 1.25, '#dfe3e6'); P.rect(13.3, 1.6, 0.7, 0.42, '#26353f'); P.rect(13.3, 1.3, 0.45, 0.2, '#8a9096'); P.rect(13.3, 1.05, 0.7, 0.1, '#2b2f33'); P.txt(13.65, 2.1, 0.1, 'CAIXEIRO', az); // caixeiro
      const a = 6.3, w = 3.1; P.rect(a, 0.05, w, 3.1, '#8f959a'); P.rect(a + 0.08, 0.12, w - 0.16, 2.95, '#c8b98c'); for (const [u, q] of [[0.1, 0.55], [0.72, 0.8], [1.58, 0.8], [2.45, 0.55]]) { P.rect(a + u, 0.12, q, 2.3, '#d9dcdd'); P.rect(a + u + 0.07, 0.2, q - 0.14, 2.14, '#a9a180'); P.rect(a + u + 0.1, 0.25, q * 0.2, 2.0, 'rgba(255,255,255,.25)'); } P.rect(a, 2.42, w, 0.07, '#d9dcdd'); for (const u of [1.44, 1.63]) P.rect(a + u, 0.6, 0.04, 1.3, '#5d6468');
      P.rect(6.6, 4.3, 2.4, 0.42, '#3d3b37'); for (let u = 6.65; u < 9; u += 0.1) P.rect(u, 4.3, 0.04, 0.42, '#8b877d'); }
    P.rect(0, 3.22, L, 0.58, az); P.rect(0, 3.22, L, 0.05, '#0f2c68'); P.rect(0, 3.75, L, 0.05, '#3a66bd');
    for (const k of banco ? [0.15, 0.475, 0.8] : [0.2, 0.75]) P.txt(L * k, 3.51, 0.36, ROTULOS.banco44, '#ffffff', 3.6); };
  add('cardeal44', [-181.4, 481.0], P => { alto44(P); baixo44(P, true); }, { r: 4, px: 62, mostras: [FG, '#d9d9d4', '#7a4522'], muro: LAT, ref: [-186.1, 487.9], relevo(V) { relevo44(V); V.saca(0, 3.22, V.L, 0.58, 0.16); } });
  add('cardeal44parque', [-190, 477], P => { alto44(P); baixo44(P, false); }, { side: 'S', px: 48, mostras: [FG, '#d9d9d4', '#7a4522'], muro: LAT, ref: [-186.1, 487.9], relevo(V) { relevo44(V); V.saca(0, 3.22, V.L, 0.58, 0.16); } });
})();
/* pinta unha fachada: devolve a textura para un pano de L × H metros */
function fachadaTex(F, L, H) {
  const Hc = H + fachadaExtra(F), px = F.px ? F.px * (typeof appMode === 'function' && appMode() ? 0.7 : 1) : 48; // no móbil, texturas máis lixeiras
  const S = Math.min(px, (F.px ? 2048 : 1400) / Math.max(L, Hc)), W = Math.max(8, Math.round(L * S)), Hp = Math.max(8, Math.round(Hc * S));
  const c = cnv(W, Hp), x = c.getContext('2d');
  x.setTransform(S, 0, 0, -S, 0, Hp); // metros, y cara arriba
  const P = { x, L, H,
    rect(a, b, w, h, col) { x.fillStyle = col; x.fillRect(a, b, w, h); },
    blocks(a, b, w, h, col, bw, bh) { x.fillStyle = col; x.fillRect(a, b, w, h); x.fillStyle = 'rgba(0,0,0,.09)'; let r = 0; for (let yy = b; yy < b + h; yy += bh, r++) { x.fillRect(a, yy, w, 0.03); for (let xx = a + (r % 2) * bw / 2; xx < a + w; xx += bw) x.fillRect(xx, yy, 0.03, bh); } },
    win(a, b, w, h, o = {}) { const fw = o.fw || 0.12; x.fillStyle = o.frame || '#ddd'; x.fillRect(a - fw, b - fw, w + 2 * fw, h + 2 * fw); x.fillStyle = o.glass || '#3a4652'; x.fillRect(a, b, w, h);
      x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(a + w * 0.08, b + h * 0.55, w * 0.25, h * 0.35);
      x.fillStyle = o.frame || '#ddd'; x.fillRect(a + w / 2 - 0.03, b, 0.06, h);
      if (o.blind) { x.fillStyle = o.blind; x.fillRect(a, b + h * 0.62, w, h * 0.38); }
      if (o.shutters) { x.fillStyle = o.shutters; x.fillRect(a - fw - w * 0.42, b, w * 0.42, h); x.fillRect(a + w + fw, b, w * 0.42, h); }
      if (o.grille) { x.fillStyle = '#222'; for (let k = a + 0.1; k < a + w; k += 0.14) x.fillRect(k, b, 0.03, h); } },
    door(a, b, w, h, col, o = {}) { x.fillStyle = col; x.fillRect(a, b, w, h);
      if (o.arch) { x.beginPath(); x.arc(a + w / 2, b + h, w / 2, 0, Math.PI); x.fill(); if (o.transom) { x.fillStyle = o.transom; x.beginPath(); x.arc(a + w / 2, b + h, w / 2 - 0.1, 0, Math.PI); x.fill(); } }
      else if (o.transom) { x.fillStyle = o.transom; x.fillRect(a + 0.08, b + h - 0.45, w - 0.16, 0.37); }
      x.fillStyle = 'rgba(0,0,0,.25)'; if (o.panels) for (const [px, py] of [[0.15, 0.15], [0.55, 0.15], [0.15, 0.55], [0.55, 0.55]]) x.fillRect(a + w * px, b + h * py * 0.8, w * 0.3, h * 0.3);
      x.fillRect(a + w / 2 - 0.02, b, 0.04, h * (o.arch ? 1 : 0.85));
      if (o.glass) { x.fillStyle = 'rgba(70,90,105,.85)'; x.fillRect(a + w * 0.18, b + h * 0.45, w * 0.64, h * 0.35); }
      if (o.grille) { x.fillStyle = 'rgba(20,20,20,.75)'; for (let k = a + 0.08; k < a + w; k += 0.12) x.fillRect(k, b, 0.025, h); } },
    rail(a0, a1, y, h, col, slab) { if (slab) { x.fillStyle = slab; x.fillRect(a0 - 0.1, y - 0.18, a1 - a0 + 0.2, 0.18); } x.fillStyle = col; x.fillRect(a0, y + h - 0.06, a1 - a0, 0.06); for (let k = a0; k <= a1; k += 0.12) x.fillRect(k, y, 0.025, h); x.fillRect(a0, y + 0.1, a1 - a0, 0.03); },
    awning(a0, a1, y, col, edge, text, tc) { x.fillStyle = col; x.fillRect(a0, y - 0.55, a1 - a0, 0.7); x.fillStyle = edge; x.fillRect(a0, y - 0.6, a1 - a0, 0.08); if (text) P.txt((a0 + a1) / 2, y - 0.2, 0.36, text, tc || '#333', (a1 - a0) * 0.95); },
    txt(cx, cy, size, t, col, maxW) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `bold ${Math.round(size * S)}px Arial`; x.fillText(t, cx * S, Hp - cy * S, maxW ? maxW * S : undefined); x.restore(); },
  };
  let t = null;   // debuxo gardado en img/: píntase cando chega
  P.imaxe = (src, a, b, w, h) => { const i = new Image(); i.onload = () => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = false; x.drawImage(i, a * S, Hp - (b + h) * S, w * S, h * S); x.restore(); if (t) t.needsUpdate = true; }; i.src = src; };
  pinceisPedra(P, x);
  F.draw(P);
  (F.mostras || []).forEach((col, i) => P.gran(i * 0.6, H, 0.62, Hc - H, col)); // franxa oculta: cores das pezas en relevo
  t = toTex(c, false); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}

/* ---------- pinceis de cantería (P.gran, P.pilastra, P.fronton...) ---------- */
function pinceisPedra(P, x) {
  const luz = 'rgba(255,248,235,', sombra = 'rgba(30,22,14,';
  const az = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); // azar propio: non altera o da cidade
  // pedra lisa con gran fino e manchas de humidade
  P.gran = (a, b, w, h, col, k = 1) => { P.rect(a, b, w, h, col); x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip();
    for (let i = 0, n = Math.min(9000, w * h * 90 * k); i < n; i++) { x.fillStyle = (az() < 0.5 ? luz : sombra) + (0.05 + az() * 0.1) + ')'; const q = 0.012 + az() * 0.03; x.fillRect(a + az() * w, b + az() * h, q, q); }
    for (let i = 0, n = w * h * 0.6; i < n; i++) { x.fillStyle = sombra + '.025)'; x.fillRect(a + az() * w, b + az() * h, 0.1 + az() * 0.25, 0.3 + az() * 0.9); }
    x.restore(); };
  // canto con aresta clara arriba e á esquerda e sombra abaixo e á dereita
  P.canto = (a, b, w, h, g = 0.03) => { P.rect(a, b + h - g, w, g, luz + '.3)'); P.rect(a, b, g, h, luz + '.18)'); P.rect(a, b, w, g, sombra + '.38)'); P.rect(a + w - g, b, g, h, sombra + '.26)'); };
  // moldura horizontal de varios filetes
  P.moldura = (a, b, w, h, col, n = 3) => { P.gran(a, b, w, h, col); for (let i = 0; i < n; i++) { const y = b + h * i / n; P.rect(a, y, w, h / n * 0.3, sombra + '.28)'); P.rect(a, y + h / n * 0.75, w, h / n * 0.22, luz + '.28)'); } P.rect(a, b - 0.09, w, 0.09, sombra + '.22)'); };
  // perpiaños con cada pedra dun ton distinto
  P.sillares = (a, b, w, h, col, bw, bh) => { P.gran(a, b, w, h, col, 0.8); x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip();
    for (let r = 0, y = b; y < b + h - 0.01; y += bh, r++) for (let u = a - (r % 2) * bw / 2; u < a + w; u += bw) { P.rect(u, y, bw, bh, (az() < 0.5 ? luz : sombra) + az() * 0.1 + ')'); P.rect(u, y, bw, 0.022, sombra + '.3)'); P.rect(u, y + bh - 0.02, bw, 0.02, luz + '.16)'); P.rect(u, y, 0.02, bh, sombra + '.26)'); }
    x.restore(); };
  // pilastra: pedestal, basa, fuste acanalado e capitel con grilanda
  P.pilastra = (a, b, w, h, col, o = {}) => { const ped = o.ped === undefined ? 0.95 : o.ped, cap = o.cap || 0.42, i = w * 0.09;
    P.gran(a, b, w, h, col);
    if (ped) { P.canto(a, b, w, ped * 0.3); P.canto(a, b + ped * 0.3, w, ped * 0.62); P.moldura(a, b + ped * 0.92, w, 0.12, col, 2); }
    const f0 = b + (ped ? ped + 0.12 : 0.06), f1 = b + h - cap, n = 5, cw = (w - 2 * i) / n;
    for (let k = 0; k < n; k++) { const u = a + i + k * cw; P.rect(u + cw * 0.18, f0 + 0.08, cw * 0.3, f1 - f0 - 0.2, sombra + '.34)'); P.rect(u + cw * 0.48, f0 + 0.08, cw * 0.22, f1 - f0 - 0.2, sombra + '.14)'); P.rect(u + cw * 0.72, f0 + 0.08, cw * 0.14, f1 - f0 - 0.2, luz + '.3)'); }
    P.moldura(a, f1, w, 0.07, col, 1); P.moldura(a, b + h - 0.12, w, 0.12, col, 2);
    x.save(); x.lineWidth = 0.035; for (const [d, c] of [[-0.012, sombra + '.45)'], [0.012, luz + '.4)']]) { x.strokeStyle = c; x.beginPath(); x.arc(a + w / 2, b + h - 0.13 + d, w * 0.3, Math.PI, 2 * Math.PI); x.stroke(); for (const s of [-1, 1]) { x.beginPath(); x.arc(a + w / 2 + s * w * 0.36, b + h - 0.19 + d, w * 0.08, 0, 7); x.stroke(); } } x.restore();
    P.rect(a - 0.05, b, 0.05, h, sombra + '.16)'); P.rect(a + w, b, 0.07, h, sombra + '.26)'); };
  // fronton triangular con roseta e volutas
  P.fronton = (cx, y, w, h, col) => { const t = (k, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(cx - w / 2 * k, y + h * (1 - k) * 0.35); x.lineTo(cx + w / 2 * k, y + h * (1 - k) * 0.35); x.lineTo(cx, y + h * (0.35 + 0.65 * k)); x.closePath(); x.fill(); };
    t(1.04, sombra + '.3)'); t(1, col); t(0.8, sombra + '.32)'); t(0.72, col); x.save(); x.lineWidth = 0.03;
    for (const [d, c] of [[-0.01, sombra + '.5)'], [0.012, luz + '.4)']]) { x.strokeStyle = c; x.beginPath(); x.arc(cx, y + h * 0.42 + d, h * 0.15, 0, 7); x.stroke(); for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * w * 0.16, y + h * 0.3 + d, h * 0.09, 0, 7); x.stroke(); x.beginPath(); x.arc(cx + s * w * 0.45, y + h * 0.16 + d, h * 0.11, 0, 7); x.stroke(); } } x.restore();
    P.moldura(cx - w / 2, y - 0.1, w, 0.13, col, 2); };
  // cerco de pedra moldurado ao redor dun oco
  P.cerco = (a, b, w, h, g, col) => { P.gran(a - g, b, w + 2 * g, h + g, col); P.canto(a - g, b, w + 2 * g, h + g); P.canto(a - g * 0.45, b, w + g * 0.9, h + g * 0.45, 0.02); P.rect(a, b, w, h, '#15120f'); };
  // reixa enrolable de rombos
  P.rombos = (a, b, w, h, col, q = 0.2) => { x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.strokeStyle = col; x.lineWidth = 0.022; x.beginPath(); for (let u = a - h; u < a + w; u += q) { x.moveTo(u, b); x.lineTo(u + h, b + h); x.moveTo(u + h, b); x.lineTo(u, b + h); } x.stroke(); x.restore(); };
  // porta de madeira de dúas follas con cuarteiróns
  P.portalon = (a, b, w, h, col, filas) => { P.gran(a, b, w, h, col, 0.08); for (const u of [a, a + w / 2]) for (const [y0, y1] of filas) { const pw = w / 2 - 0.2; P.rect(u + 0.1, b + y0 * h, pw, (y1 - y0) * h, sombra + '.3)'); P.canto(u + 0.1, b + y0 * h, pw, (y1 - y0) * h, 0.03); P.gran(u + 0.17, b + y0 * h + 0.07, pw - 0.14, (y1 - y0) * h - 0.14, col, 0.08); for (let v = u + 0.2; v < u + pw; v += 0.045) P.rect(v, b + y0 * h + 0.07, 0.008, (y1 - y0) * h - 0.14, sombra + '.12)'); } P.rect(a + w / 2 - 0.02, b, 0.04, h, sombra + '.6)'); };
  // xanela de guillotina ou de dúas follas, con persiana baixada ata unha altura
  P.fiestra = (a, b, w, h, o = {}) => { const m = o.marco || '#f1efe8'; P.rect(a, b, w, h, m); const n = o.follas || 2, fw = w / n;
    for (let i = 0; i < n; i++) { const g = x.createLinearGradient(0, b, 0, b + h); g.addColorStop(0, '#39434b'); g.addColorStop(1, o.vidro || '#8fa3b0'); x.fillStyle = g; x.fillRect(a + i * fw + 0.06, b + 0.07, fw - 0.12, h - 0.14); P.rect(a + i * fw + 0.09, b + h * 0.12, fw * 0.28, h * 0.5, 'rgba(255,255,255,.13)'); for (const k of o.barras || []) P.rect(a + i * fw, b + h * k, fw, 0.045, m); }
    if (o.persiana) { const y = b + h * (1 - o.persiana); P.rect(a, y, w, h * o.persiana, '#d9d5ca'); for (let k = y; k < b + h; k += 0.07) P.rect(a, k, w, 0.018, 'rgba(0,0,0,.2)'); }
    P.rect(a, b + h - 0.12, w, 0.12, sombra + '.35)'); };
}
const fachadaExtra = F => F.mostras || F.centro ? 0.6 : 0;

/* ---------- pezas en relevo ----------
   F.relevo(V) engade volume diante da parede, en metros: u ao longo da fachada,
   y altura, d canto sobresae. Todo comparte a textura da fachada (unha soa malla). */
function fachadaRelevo(F, L, H, E) {
  const Hc = H + fachadaExtra(F), out = [];
  const poñer = (g, uvDe) => { const p = g.attributes.position, n = g.attributes.normal, t = g.attributes.uv; for (let i = 0; i < p.count; i++) { const [u, y] = uvDe(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)); t.setXY(i, u / L, y / Hc); } out.push(g); return g; };
  const caixa = (u, y, w, h, d, d0) => { const g = new THREE.BoxGeometry(w, h, d - d0); g.translate(u + w / 2, y + h / 2, (d + d0) / 2); g.setIndex(Array.from(g.index.array).slice(0, 30)); return g; }; // sen cara traseira
  const mostra = i => (px, py) => [i * 0.6 + 0.12 + (Math.abs(px * 0.37) % 1) * 0.36, H + 0.12 + (Math.abs(py * 0.37) % 1) * 0.36];
  const V = { L, H,
    // saca cara a fóra un anaco da fachada tal como está pintado
    saca(u, y, w, h, d, d0 = 0) { return poñer(caixa(u, y, w, h, d, d0), (px, py, pz, nx, ny) => [px - Math.sign(Math.round(nx)) * Math.min(d - pz, w * 0.45), py - Math.sign(Math.round(ny)) * Math.min(d - pz, h * 0.45)]); },
    // peza lisa coa cor i de F.mostras
    peza(i, u, y, w, h, d, d0 = 0) { return poñer(caixa(u, y, w, h, d, d0), mostra(i)); },
    fronton(cx, y, w, h, d) { const s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [0, h]].map(q => new THREE.Vector2(cx + q[0], y + q[1]))), g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); return poñer(g, (px, py) => [px, py]); },
    balaustrada(i, a, b, y, h, d) { const n = Math.max(1, Math.round((b - a) / 0.24)), r = [[0.05, 0], [0.05, 0.1], [0.03, 0.16], [0.07, 0.38], [0.03, 0.74], [0.05, 0.86], [0.05, 1]].map(q => new THREE.Vector2(q[0], q[1] * h));
      for (let k = 0; k < n; k++) { const g = new THREE.LatheGeometry(r, 6); g.translate(a + (k + 0.5) * (b - a) / n, y, d); poñer(g, mostra(i)); } },
    // toldo inclinado: cae h metros en d de voo
    toldo(i, u, y, w, d, h) { const g = new THREE.BoxGeometry(w, 0.05, d); g.translate(u + w / 2, y, d / 2); const p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setY(k, p.getY(k) + h * (1 - p.getZ(k) / d) - 0.02); g.computeVertexNormals(); poñer(g, mostra(i)); V.peza(i, u, y - 0.2, w, 0.2, d, d - 0.03); },
    // varanda de ferro, fronte e costados; con=true engade aneis de forxa
    varanda(i, a, b, y, h, d, con, d0 = 0) { V.peza(i, a, y + h - 0.05, b - a, 0.05, d, d - 0.05); V.peza(i, a, y + 0.06, b - a, 0.03, d, d - 0.03);
      const n = Math.round((b - a) / 0.14); for (let k = 0; k <= n; k++) V.peza(i, a + (b - a - 0.02) * k / n, y, 0.02, h, d, d - 0.02);
      for (const u of [a, b - 0.03]) { V.peza(i, u, y + h - 0.05, 0.03, 0.05, d, d0); for (let q = d0 + 0.14; q < d - 0.05; q += 0.14) V.peza(i, u, y, 0.02, h, q + 0.02, q); }
      if (con) for (let k = 0, m = Math.max(2, Math.round((b - a) / 0.36)); k < m; k++) for (const [q, r] of [[0.36, 0.13], [0.7, 0.08]]) { const g = new THREE.TorusGeometry(r, 0.014, 3, 10); g.translate(a + (k + 0.5) * (b - a) / m, y + h * q, d); poñer(g, mostra(i)); } },
  };
  F.relevo(V);
  const g = mergeGeos(out), m = new THREE.Matrix4().set(E.ux, 0, E.ox, E.ax, 0, 1, 0, E.y0, E.uz, 0, E.oz, E.az, 0, 0, 0, 1);
  return g.applyMatrix4(m);
}
