'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Colexio da Nosa Señora da Antiga (Escolapios)
   Fachada de 110 m en granito dourado con dúas torres e igrexa ao centro; diante,
   a gran explanada empedrada; máis alá, os xardíns con buxos e macizos de flores.
   Recreación propia a partir de fotos de referencia. Coordenadas do marco LM.comp:
   a fachada está en z = 166 e mira cara a z menores; o eixo é x = −35.
   ========================================================== */
const COLEXIO = { cx: -35, z0: 166, L: 110, H: 15.8, igrexa: 22, torre: 10.2, tw: 7.6, th: 20.8,
  // o trazado de sempre gastaba estes números ao azar: gástanse igual para que o resto da vila non cambie
  azar: q => q === 'low' ? 14455 : 14505 };
const OURO = [186, 160, 116], OURO_CLARO = '#cbb387', OURO_SOMBRA = '#9a8359';

/* granito dourado que comparten o Colexio e o monte de San Vicente */
function matOuro() {
  if (MAT.ouro) return MAT.ouro;
  MAT.ouro = nightMat(std({ map: TEX.stone, normalMap: TEX.stoneN, roughness: 0.86, emissiveMap: TEX.stone, emissive: 0xffbc66, emissiveIntensity: 0, envMapIntensity: 0.35 }), 0, 0.3);
  MAT.ouro.color.setRGB(1.36, 1.05, 0.7);   // a textura de pedra é escura: por riba de 1 iguala o ton dos muros
  return pbrMat(MAT.ouro, 'granito', [3, 3], { patina: true, fondo: 1.5 });
}
/* constrúe con azar propio e deixa a secuencia da vila como estaba */
function* colexioMarco(B, scene, Q) {
  const vila = _rng, C = LM.comp; _rng = mulberry32(1593); PBR.obra = true;
  const chan = (base, cor, off) => { const m = base.clone(); m.color.setHex(cor); m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = off; return new Batch(m, { cast: false }); };
  const ouro = new Batch(matOuro()), cobble = chan(MAT.cobble, 0xa39c90, -2), paving = chan(MAT.paving, 0xbdb6a8, -4), cachote = new Batch(pbrMat(std({ ...texLaxas(12, [-4, -24, -50], 0), roughness: 0.95 }), 'granito', [2.6, 2.6], { fondo: 1.5 })), B2 = Object.assign({}, B, { ouro, cobble, paving, cachote }), tella = pbrTella(B2);
  inFrame(B2, scene, C.ox, C.oz, C.rot, (LB, g) => { colexioEdificio(LB, g); colexioExplanada(LB, g); colexioXardins(LB, g, Q); colexioMuro(LB); });
  escolapiosLado(B2, scene, C); ouro.build(scene); cobble.build(scene); paving.build(scene); cachote.build(scene); if (tella) tella.build(scene); PBR.obra = false;
  const [sx, sz] = C.pt(COLEXIO.cx, COLEXIO.z0 - 6); G.statue = { x: sx, z: sz };
  // tellado da igrexa, tras o frontón: alí agarda o anaco da Pedra
  const [tx, tz] = C.pt(COLEXIO.cx, COLEXIO.z0 + 6); G.colexioAlto = { x: tx, z: tz };
  _rng = vila; for (let i = COLEXIO.azar(Q); i > 0; i--) R();
}

/* alzado pintado que de noite se ilumina coa súa propia pedra, coma cos focos do chan */
function alzadoIluminado(w, h, ppm, draw, foco, normal = 1.5) {
  const t = elevTex(w, h, ppm, draw, { emissive: true, normal }), base = t.map.image, luces = t.emissive.image;
  const c = cnv(base.width, base.height), x = c.getContext('2d'); x.drawImage(base, 0, 0);
  x.globalCompositeOperation = 'multiply'; const g = x.createLinearGradient(0, c.height, 0, 0); g.addColorStop(0, '#ffca78'); g.addColorStop(0.35, '#eaac5c'); g.addColorStop(1, '#a87a3a'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
  // charcos de luz dos focos ao pé da parede
  x.globalCompositeOperation = 'lighter'; for (const m of foco || []) { const fx = m * ppm, r = 7 * ppm, q = x.createRadialGradient(fx, c.height, 0, fx, c.height, r); q.addColorStop(0, 'rgba(255,170,80,.34)'); q.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = q; x.fillRect(fx - r, c.height - r, 2 * r, r); }
  x.drawImage(luces, 0, 0); t.emissive.dispose(); t.emissive = toTex(c, false); return t;
}

/* ---------- pinceis ---------- */
const cxCerco = (x, P, a, b, w, h, g = 0.22) => { x.fillStyle = OURO_CLARO; x.fillRect(P.X(a - g), P.Y(b + h + g), P.S(w + 2 * g), P.S(h + 2 * g)); x.fillStyle = 'rgba(50,34,14,.5)'; x.fillRect(P.X(a - g), P.Y(b - g + 0.05), P.S(w + 2 * g), P.S(0.06)); x.fillRect(P.X(a + w + g), P.Y(b + h + g), P.S(0.07), P.S(h + 2 * g)); };
function cxFiestra(x, ex, P, c, b, w, h, luz) { // carpintería castaña de cuarteiróns
  cxCerco(x, P, c - w / 2, b, w, h); const g = x.createLinearGradient(0, P.Y(b + h), 0, P.Y(b)); g.addColorStop(0, '#20262a'); g.addColorStop(1, '#5d6b72'); x.fillStyle = g; x.fillRect(P.X(c - w / 2), P.Y(b + h), P.S(w), P.S(h));
  if (luz) { ex.fillStyle = `rgba(255,214,150,${luz})`; ex.fillRect(P.X(c - w / 2), P.Y(b + h), P.S(w), P.S(h)); }
  for (const q of [x, ex]) { q.fillStyle = q === x ? '#5b2f22' : '#1a0c05'; const t = P.S(0.07); for (const k of [0, 0.5, 1]) q.fillRect(P.X(c - w / 2 + w * k) - t / 2, P.Y(b + h), t, P.S(h)); for (let y = 0; y <= h + 0.01; y += h / Math.round(h / 0.6)) q.fillRect(P.X(c - w / 2), P.Y(b + y) - t / 2, P.S(w), t); if (q === ex && !luz) q.clearRect(0, 0, 0, 0); }
}
function cxArco(x, ex, P, c, b, w, h, luz, bal, vidro = ['#15191b', '#4b575c'], carp = '#6a3a28') { // vanos de medio punto da galería, con balaústres diante
  x.fillStyle = OURO_CLARO; archPath(x, P, c, b, w + 0.55, h + 0.3); x.fill(); x.strokeStyle = 'rgba(60,40,16,.45)'; x.lineWidth = P.S(0.06); x.stroke();
  const g = x.createLinearGradient(0, P.Y(b + h), 0, P.Y(b)); g.addColorStop(0, vidro[0]); g.addColorStop(1, vidro[1]); x.fillStyle = g; archPath(x, P, c, b, w, h); x.fill();
  if (luz) { ex.fillStyle = `rgba(255,205,140,${luz})`; archPath(ex, P, c, b, w, h); ex.fill(); }
  x.save(); archPath(x, P, c, b, w, h); x.clip(); x.fillStyle = carp; const t = Math.max(1, P.S(0.07)); for (let k = 0; k <= 4; k++) x.fillRect(P.X(c - w / 2 + w * k / 4) - t / 2, P.Y(b + h), t, P.S(h)); for (let y = 1.1; y < h; y += 0.62) x.fillRect(P.X(c - w / 2), P.Y(b + y), P.S(w), t); x.restore();
  if (bal) { x.fillStyle = '#4a3b22'; x.fillRect(P.X(c - w / 2), P.Y(b + 1), P.S(w), P.S(1)); x.fillStyle = OURO_CLARO; x.fillRect(P.X(c - w / 2), P.Y(b + 1.02), P.S(w), P.S(0.16)); x.fillRect(P.X(c - w / 2), P.Y(b + 0.12), P.S(w), P.S(0.12)); for (let k = 0; k < 7; k++) { const u = c - w / 2 + w * (k + 0.5) / 7; x.fillRect(P.X(u - 0.045), P.Y(b + 0.9), P.S(0.09), P.S(0.8)); x.fillRect(P.X(u - 0.08), P.Y(b + 0.55), P.S(0.16), P.S(0.28)); } }
}
function cxPorta(x, P, c, w, h, cor = '#3b2118') { cxCerco(x, P, c - w / 2, 0, w, h, 0.32); x.fillStyle = cor; x.fillRect(P.X(c - w / 2), P.Y(h), P.S(w), P.S(h)); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(P.X(c) - 1, P.Y(h), 2, P.S(h)); for (const s of [-1, 1]) for (let y = 0.35; y < h - 0.6; y += 1.05) { x.strokeStyle = 'rgba(255,190,140,.16)'; x.lineWidth = Math.max(1, P.S(0.04)); x.strokeRect(P.X(c + (s < 0 ? -w / 2 + 0.14 : 0.14)), P.Y(y + 0.85), P.S(w / 2 - 0.28), P.S(0.85)); } }
const cxImposta = (x, P, w, y, h) => { moulding(x, P, 0, w, y, h, OURO_CLARO); x.fillStyle = 'rgba(40,26,10,.22)'; x.fillRect(0, P.Y(y), P.S(w), P.S(0.22)); };

/* ---------- o edificio ---------- */
function colexioEdificio(B, scene) {
  const { cx, z0, L, H, igrexa: chW, torre: TT, tw: TW, th: TH } = COLEXIO, xa = cx - L / 2, xb = cx + L / 2, W = (L - chW) / 2, prof = 14, hw = chW / 2;
  const pon = (w, h, d, x, y, z, ry = 0, rz = 0) => { const g = boxGeo(w, h, d, [3, 3]); xform(g, x, y, z, ry, 0, rz); B.ouro.add(g); };
  const bola = (x, y, z, r = 0.34, ped = 0.55) => { pon(ped, 0.5, ped, x, y + 0.25, z); const b = new THREE.SphereGeometry(r, 10, 8); xform(b, x, y + 0.5 + r * 0.85, z); B.ouro.add(b); };
  // vanos: distancia ao extremo de fóra de cada ala
  const fora = [1.9, 4.7], dentro = Array.from({ length: 8 }, (_, i) => 16.7 + i * 3.35), vans = [...fora, ...dentro], porta = dentro[4];
  const ala = dereita => alzadoIluminado(W, H, 26, (x, P, ex) => { const u = t => dereita ? t : W - t;
    ashlar(x, P, 0, 0, W, H, OURO, 0.36, { long: true });
    vans.forEach((t, i) => { const c = u(t), l = R();
      cxArco(x, ex, P, c, 10.75, 2.05, 3.75, l < 0.12 ? 0.6 : 0, true);
      if (t !== porta) { cxFiestra(x, ex, P, c, 6.5, 1.15, 1.95, R() < 0.1 ? 0.8 : 0); cxFiestra(x, ex, P, c, 2.1, 1.05, 1.6, R() < 0.22 ? 0.85 : 0); } });
    // porta con remate curvo labrado e balcón enriba
    const c = u(porta); cxPorta(x, P, c, 2.1, 4.3); x.fillStyle = OURO_SOMBRA; x.beginPath(); x.ellipse(P.X(c), P.Y(4.75), P.S(2.3), P.S(1.35), 0, Math.PI, 0); x.fill(); x.strokeStyle = '#6d5834'; x.lineWidth = P.S(0.12); for (const k of [0.35, 0.65, 0.92]) { x.beginPath(); x.ellipse(P.X(c), P.Y(4.75), P.S(2.3 * k), P.S(1.35 * k), 0, Math.PI, 0); x.stroke(); }
    for (let k = -4; k <= 4; k++) { x.beginPath(); x.arc(P.X(c + k * 0.46), P.Y(4.75 + 0.85 * Math.sqrt(Math.max(0, 1 - (k / 5) ** 2))), P.S(0.16), 0, 7); x.stroke(); }
    cxFiestra(x, ex, P, c, 6.4, 1.35, 2.75, 0);
    cxImposta(x, P, W, 9.95, 0.42); cxImposta(x, P, W, H - 0.85, 0.85); x.fillStyle = 'rgba(40,28,12,.28)'; x.fillRect(0, P.Y(0.7), P.S(W), P.S(0.7));
  }, [2, 9, 16, 23, 30, 37, 43]);
  const lado = std({ map: TEX.colegio.map, normalMap: TEX.colegio.normal, color: 0xe6cc98, roughness: 0.86, envMapIntensity: 0.35, emissiveMap: TEX.colegio.map, emissive: 0xffb45c, emissiveIntensity: 0 }); pbrMat(nightMat(lado, 0, 0.3), 'granito', [4, 4], { vidro: true });
  for (const s of [-1, 1]) { // s = −1: ala de x menor
    const X = t => s < 0 ? xa + t : xb - t, wx = X(W / 2);
    elevBox(scene, W, H, prof, { nz: elevMat(ala(s > 0), 0.95) }, wx, 0, z0 + prof / 2, 0, lado);
    const r = hipRoof(W, prof, 3.2, 4, 0.5); xform(r, wx, H, z0 + prof / 2); B.tile.add(r);
    addBoxCol(Math.min(X(0), X(W)), z0, Math.max(X(0), X(W)), z0 + prof, H + 4, 'colexio');
    pon(W, 0.7, 0.3, wx, 0.35, z0 - 0.1); pon(W, 0.24, 0.3, wx, 10.12, z0 - 0.12); pon(W, 0.14, 0.42, wx, 10.31, z0 - 0.16);
    pon(W + 0.3, 0.3, 0.4, wx, H - 0.6, z0 - 0.16); pon(W + 0.4, 0.3, 0.75, wx, H - 0.3, z0 - 0.32); pon(W + 0.4, 0.14, 0.95, wx, H - 0.07, z0 - 0.4);
    for (const t of vans) { pon(2.2, 0.13, 0.34, X(t), 11.78, z0 - 0.14); if (t !== porta) { pon(1.7, 0.16, 0.26, X(t), 6.2, z0 - 0.1); pon(1.6, 0.14, 0.22, X(t), 1.82, z0 - 0.08); } }
    for (let t = 1.2; t < W - 0.5; t += 3.35) if (Math.abs(t - TT) > TW / 2 + 0.3) bola(X(t), H, z0 - 0.25);
    // porta da ala: arco labrado en volume
    { const g = new THREE.TorusGeometry(2.05, 0.28, 6, 18, Math.PI); g.scale(1, 0.62, 1); xform(g, X(porta), 4.75, z0 - 0.15); B.ouro.add(g); pon(4.6, 0.26, 0.55, X(porta), 4.66, z0 - 0.22); for (const k of [-1, 1]) pon(0.36, 4.5, 0.26, X(porta) + k * 1.42, 2.25, z0 - 0.1); }
    // torre cadrada, un andar máis alta, con balaústres de bóla e tellado baixo
    const tx = X(TT), tex = alzadoIluminado(TW, TH, 26, (x, P, ex) => { ashlar(x, P, 0, 0, TW, TH, OURO, 0.36, { long: true }); const m = TW / 2;
      cxPorta(x, P, m, 1.9, 3.7); cxFiestra(x, ex, P, m, 6.3, 1.35, 2.5, 0); cxFiestra(x, ex, P, m, 11, 1.35, 2.6, 0); for (const k of [-1, 0, 1]) cxArco(x, ex, P, m + k * 1.75, 16.5, 1.05, 2.5, 0, false);
      cxImposta(x, P, TW, 9.95, 0.42); cxImposta(x, P, TW, 15.2, 0.5); cxImposta(x, P, TW, TH - 0.8, 0.8); }, [1, TW - 1]), tm = elevMat(tex, 0.95), tz = z0 + TW / 2 - 0.35;
    elevBox(scene, TW, TH, TW, { nz: tm }, tx, 0, tz, 0, lado);
    for (const f of [-1, 1]) for (const k of [-1, 0, 1]) { const o = boxGeo(0.08, 2.3, 0.95); xform(o, tx + f * (TW / 2 + 0.01), 17.7, tz + k * 1.75); B.glass.add(o); }
    pon(TW + 0.4, 0.3, TW + 0.4, tx, 15.45, tz); pon(TW + 0.5, 0.3, TW + 0.5, tx, TH - 0.45, tz); pon(TW + 1, 0.3, TW + 1, tx, TH - 0.05, tz); pon(TW + 0.1, 0.38, 0.3, tx, 10.18, z0 - 0.4); pon(TW + 0.1, 0.7, 0.3, tx, 0.35, z0 - 0.4);
    const tr = hipRoof(TW - 0.6, TW - 0.6, 1.7, 4, 0.2); xform(tr, tx, TH + 0.1, tz); B.tile.add(tr);
    for (let k = -2; k <= 2; k++) for (const f of [-1, 1]) { bola(tx + k * (TW + 0.2) / 4, TH + 0.1, tz + f * (TW + 0.2) / 2, 0.27, 0.42); if (Math.abs(k) < 2) bola(tx + f * (TW + 0.2) / 2, TH + 0.1, tz + k * (TW + 0.2) / 4, 0.27, 0.42); }
    addBoxCol(tx - TW / 2, z0 - 0.4, tx + TW / 2, z0 + TW - 0.35, TH + 5, 'torre');
  }
  // alas traseiras dos patios; a longa do lado do parque constrúea js/escolapios.js
  for (const [x0, x1, za, zb] of [[xb - 12, xb, z0 + prof, 210], [xa + 14, xb, 198, 210]]) {
    const g = boxGeo(x1 - x0, H, zb - za, FAC_TILE); xform(g, (x0 + x1) / 2, H / 2, (za + zb) / 2); B.colegio.add(g);
    const r = hipRoof(x1 - x0, zb - za, 3.2, 4, 0.5); xform(r, (x0 + x1) / 2, H, (za + zb) / 2); B.tile.add(r); addBoxCol(x0, za, x1, zb, H + 4, 'colexio');
  }
  colexioIgrexa(B, scene, pon, bola);
}

function colexioIgrexa(B, scene, pon, bola) {
  const { cx, z0, igrexa: chW } = COLEXIO, hw = chW / 2, zf = z0 - 2.2, A = 26.6;
  // silueta: corpo baixo ancho, aletóns curvos, corpo alto e frontón con peineta
  const sh = new THREE.Shape(); sh.moveTo(-hw, 0); sh.lineTo(hw, 0); sh.lineTo(hw, 11.6); sh.lineTo(9.6, 11.6); sh.quadraticCurveTo(7.5, 12.2, 7.1, 15.6); sh.lineTo(7.1, 20.6); sh.lineTo(7.7, 20.6); sh.lineTo(2.1, 23.6); sh.lineTo(1.7, 23.6);
  sh.lineTo(1.7, 25.6); sh.quadraticCurveTo(0, 27.4, -1.7, 25.6); sh.lineTo(-1.7, 23.6); sh.lineTo(-2.1, 23.6); sh.lineTo(-7.7, 20.6); sh.lineTo(-7.1, 20.6); sh.lineTo(-7.1, 15.6); sh.quadraticCurveTo(-7.5, 12.2, -9.6, 11.6); sh.lineTo(-hw, 11.6); sh.lineTo(-hw, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 2.4, bevelEnabled: false, curveSegments: 10 }), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + hw) / chW, p.getY(i) / A); g.rotateY(Math.PI); g.translate(cx, 0, z0 + 0.2);
  const t = alzadoIluminado(chW, A, 28, (x, P, ex) => { const c = hw, oculo = (u, y, r) => { x.fillStyle = OURO_CLARO; x.beginPath(); x.arc(P.X(u), P.Y(y), P.S(r + 0.28), 0, 7); x.fill(); x.fillStyle = '#1b2023'; x.beginPath(); x.arc(P.X(u), P.Y(y), P.S(r), 0, 7); x.fill(); x.strokeStyle = '#5b3a26'; x.lineWidth = P.S(0.06); x.beginPath(); x.moveTo(P.X(u - r), P.Y(y)); x.lineTo(P.X(u + r), P.Y(y)); x.moveTo(P.X(u), P.Y(y - r)); x.lineTo(P.X(u), P.Y(y + r)); x.stroke(); };
    ashlar(x, P, 0, 0, chW, A, OURO, 0.36, { long: true });
    // almofadado das bandas de fóra
    for (const a of [0, chW - 5.6]) for (let y = 0.75, k = 0; y < 10.8; y += 0.62, k++) { x.fillStyle = 'rgba(52,34,12,.42)'; x.fillRect(P.X(a), P.Y(y), P.S(5.6), Math.max(2, P.S(0.09))); x.fillStyle = 'rgba(255,236,196,.16)'; x.fillRect(P.X(a), P.Y(y - 0.1), P.S(5.6), P.S(0.07)); for (let u = a + (k % 2) * 0.55; u < a + 5.6; u += 1.1) { x.fillStyle = 'rgba(52,34,12,.3)'; x.fillRect(P.X(u), P.Y(y + 0.62), Math.max(1, P.S(0.06)), P.S(0.62)); } }
    for (const s of [-1, 1]) { oculo(c + s * 8.1, 3.9, 0.55); oculo(c + s * 8.1, 9.6, 0.5); cxFiestra(x, ex, P, c + s * 8.1, 5.9, 1.05, 1.9, 0); oculo(c + s * 5, 18.6, 0.42); }
    // porta e fondo da portada
    x.fillStyle = '#c0a676'; x.fillRect(P.X(c - 4.6), P.Y(8.2), P.S(9.2), P.S(8.2)); cxPorta(x, P, c, 2.7, 5.5, '#33190f'); x.fillStyle = OURO_CLARO; x.fillRect(P.X(c - 2), P.Y(6.6), P.S(4), P.S(0.5));
    cxImposta(x, P, chW, 10.9, 0.7);
    // corpo alto: ventanal cadrado que de noite queda aceso, escudo e pilastras
    cxFiestra(x, ex, P, c, 15.6, 2, 3.1, 1); shield(x, P, c, 13.3, 2, OURO_CLARO); shield(x, P, c, 13.3, 1.3, OURO_SOMBRA);
    for (const k of [-6.4, -3.3, 3.3, 6.4]) { x.fillStyle = OURO_CLARO; x.fillRect(P.X(c + k - 0.42), P.Y(20.2), P.S(0.84), P.S(8.6)); x.fillStyle = 'rgba(60,40,16,.28)'; for (const q of [-0.2, 0, 0.2]) x.fillRect(P.X(c + k + q - 0.03), P.Y(19.4), P.S(0.06), P.S(7.4)); }
    cxImposta(x, P, chW, 20.1, 0.55); shield(x, P, c, 24.4, 1.7, OURO_CLARO); shield(x, P, c, 24.4, 1.1, OURO_SOMBRA); x.strokeStyle = OURO_SOMBRA; x.lineWidth = P.S(0.12); x.beginPath(); x.arc(P.X(c), P.Y(21.9), P.S(0.6), 0, 7); x.stroke();
  }, [1.5, 6, 11, 16, 20.5]);
  const m = new THREE.Mesh(g, elevMat(t, 1)); m.castShadow = m.receiveShadow = true; scene.add(m);
  // corpo baixo: zócalo, pilastras de esquina, entaboamento
  for (const s of [-1, 1]) { pon(5.6, 0.8, 0.3, cx + s * 8.2, 0.4, zf - 0.12); pon(1, 10.2, 0.28, cx + s * 10.4, 5.6, zf - 0.12); pon(0.9, 10.2, 0.28, cx + s * 5.6, 5.6, zf - 0.12); }
  pon(chW + 0.3, 0.35, 0.4, cx, 11, zf - 0.15); pon(chW + 0.7, 0.3, 0.8, cx, 11.45, zf - 0.3); pon(chW + 0.9, 0.16, 1, cx, 11.68, zf - 0.4);
  // corpo alto: pilastras, cornixa e frontón partido
  for (const k of [-6.4, -3.3, 3.3, 6.4]) { pon(0.84, 7.9, 0.3, cx + k, 15.95, zf - 0.14); pon(1.1, 0.5, 0.45, cx + k, 19.8, zf - 0.2); pon(1.05, 0.45, 0.42, cx + k, 12.2, zf - 0.18); }
  pon(2.7, 0.24, 0.35, cx, 15.35, zf - 0.14); pon(2.7, 0.24, 0.35, cx, 18.95, zf - 0.14); pon(14.6, 0.3, 0.45, cx, 20.25, zf - 0.18); pon(15.6, 0.3, 0.8, cx, 20.6, zf - 0.32);
  for (const s of [-1, 1]) { pon(6.5, 0.42, 0.85, cx + s * 4.9, 22.25, zf - 0.32, 0, s * -Math.atan2(3, 5.6)); pon(0.4, 2.3, 0.4, cx + s * 1.6, 24.6, zf - 0.18);
    for (const [ax, ay] of [[7.6, 20.85], [5, 22.35], [2.5, 23.7]]) bola(cx + s * ax, ay, zf + 0.4, 0.38, 0.55); bola(cx + s * 1.6, 25.75, zf + 0.4, 0.27, 0.4);
    // agullas altas nos extremos
    pon(1.15, 1.5, 1.15, cx + s * 10.3, 12.5, zf + 0.7); const o = new THREE.ConeGeometry(0.62, 5.4, 4); xform(o, cx + s * 10.3, 15.95, zf + 0.7, Math.PI / 4); B.ouro.add(o); const b = new THREE.SphereGeometry(0.2, 8, 6); xform(b, cx + s * 10.3, 18.7, zf + 0.7); B.ouro.add(b); }
  pon(3.7, 0.28, 0.6, cx, 25.6, zf - 0.2); { const a = new THREE.TorusGeometry(1.5, 0.2, 6, 14, Math.PI); a.scale(1, 0.55, 1); xform(a, cx, 25.7, zf - 0.1); B.ouro.add(a); }
  pon(0.4, 0.6, 0.4, cx, 26.8, zf + 0.6); { const v = boxGeo(0.1, 1.5, 0.1), h = boxGeo(0.7, 0.1, 0.1); xform(v, cx, 27.8, zf + 0.6); xform(h, cx, 28.1, zf + 0.6); B.metalDark.add(v); B.metalDark.add(h); }
  // portada: catro columnas dóricas pareadas sobre pedestal, friso e bólas
  for (const s of [-1, 1]) for (const k of [2.45, 3.85]) { const x = cx + s * k; pon(1.1, 1.1, 1.1, x, 0.55, zf - 0.75); pon(1.2, 0.16, 1.2, x, 1.16, zf - 0.75); const c = new THREE.CylinderGeometry(0.36, 0.44, 5.5, 16); xform(c, x, 4, zf - 0.75); B.ouro.add(c); pon(1.05, 0.26, 1.05, x, 6.85, zf - 0.75); bola(x, 8.65, zf - 0.75, 0.32, 0.5); }
  pon(9.1, 1.1, 1.35, cx, 7.5, zf - 0.65); pon(9.7, 0.3, 1.75, cx, 8.2, zf - 0.8); pon(9.9, 0.16, 1.95, cx, 8.42, zf - 0.9); for (let k = -4; k <= 4; k++) pon(0.42, 0.62, 0.14, cx + k * 1.02, 7.65, zf - 1.36);
  pon(2.2, 1.4, 0.4, cx, 9.3, zf - 0.2);
  // nave, cruceiro, cimborrio
  const nv = z0 + 0.2; pon(14, 19.6, 40, cx, 9.8, nv + 20); { const r = hipRoof(14, 40, 3.8, 4, 0.5); xform(r, cx, 19.6, nv + 20); B.tile.add(r); }
  const dz = z0 + 27; pon(30, 18, 10, cx, 9, dz); { const r = hipRoof(30, 10, 3.2, 4, 0.5); xform(r, cx, 18, dz); B.tile.add(r); }
  addBoxCol(cx - hw, zf - 0.3, cx + hw, z0 + 2, 27, 'igrexa'); addBoxCol(cx - 4.7, zf - 1.6, cx + 4.7, zf - 0.3, 13, 'igrexa'); addBoxCol(cx - 7, z0 + 2, cx + 7, z0 + 40, 25, 'igrexa');
  const cil = (a, b, h, y, n = 8, bat = B.ouro) => { const q = new THREE.CylinderGeometry(a, b, h, n); q.rotateY(Math.PI / 8); xform(q, cx, y, dz); bat.add(q); };
  cil(6.6, 6.6, 1, 22.6); cil(6, 6, 6, 25.8); cil(6.7, 6.4, 0.6, 29);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = a + Math.PI / 8, w = boxGeo(1.5, 3, 0.2); xform(w, cx + Math.sin(a) * 5.56, 26, dz + Math.cos(a) * 5.56, a); B.glass.add(w); pon(0.9, 6, 0.9, cx + Math.sin(q) * 5.95, 25.8, dz + Math.cos(q) * 5.95, q); bola(cx + Math.sin(q) * 6.1, 29.3, dz + Math.cos(q) * 6.1, 0.3, 0.45); }
  const media = (r, x, y, z, k = 1) => { const q = new THREE.SphereGeometry(r, 24, 10, 0, 6.2832, 0, Math.PI / 2); q.scale(1, k, 1); xform(q, x, y, z); B.stone.add(q); };
  media(6, cx, 29.3, dz, 0.92); for (let i = 0; i < 8; i++) { const q = new THREE.TorusGeometry(6, 0.16, 5, 14, Math.PI / 2); q.scale(1, 0.92, 1); xform(q, cx, 29.35, dz, i * Math.PI / 4 + Math.PI / 8); B.stone.add(q); }
  cil(1.9, 2.1, 0.7, 34.9); cil(1.35, 1.45, 3.2, 36.6); cil(1.75, 1.6, 0.35, 38.3); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, w = boxGeo(0.55, 1.9, 0.12); xform(w, cx + Math.sin(a) * 1.3, 36.7, dz + Math.cos(a) * 1.3, a); B.glass.add(w); }
  media(1.5, cx, 38.4, dz, 1.1); { const a = new THREE.ConeGeometry(0.42, 3, 8); xform(a, cx, 41.3, dz); B.ouro.add(a); const b = new THREE.SphereGeometry(0.28, 10, 8); xform(b, cx, 42.8, dz); B.metal.add(b); const v = boxGeo(0.1, 1.2, 0.1), h = boxGeo(0.6, 0.1, 0.1); xform(v, cx, 43.5, dz); xform(h, cx, 43.7, dz); B.metalDark.add(v); B.metalDark.add(h); }
  // campanarios
  for (const s of [-1, 1]) { const x = cx + s * 7, z = z0 + 35; pon(4.2, 9, 4.2, x, 23, z); pon(4.9, 0.4, 4.9, x, 27.6, z); pon(3, 4, 3, x, 29.8, z); pon(3.6, 0.35, 3.6, x, 31.9, z); for (const [q, r, y, h, w] of [[2.12, 0, 25, 2.6, 1.3], [1.52, 0, 30, 2.2, 1]]) for (let f = 0; f < 4; f++) { const a = f * Math.PI / 2, o = boxGeo(w, h, 0.1); xform(o, x + Math.sin(a) * q, y, z + Math.cos(a) * q, a); B.glass.add(o); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) bola(x + a * 2.1, 27.8, z + b * 2.1, 0.28, 0.42); media(1.5, x, 32.1, z, 1.1); const c = new THREE.ConeGeometry(0.3, 1.8, 8); xform(c, x, 34.4, z); B.ouro.add(c); const v = boxGeo(0.09, 1, 0.09), h = boxGeo(0.5, 0.09, 0.09); xform(v, x, 35.7, z); xform(h, x, 35.85, z); B.metalDark.add(v); B.metalDark.add(h); }
}

/* ---------- a explanada: empedrado con bandas de lousa e o paseo central ata a porta ---------- */
const EXPLANADA = [[-88, 162], [-86, 100], [-35, 104.4], [25, 107.2], [24, 167]];
function colexioExplanada(B, scene) {
  const { cx, z0, L } = COLEXIO, s = new THREE.Shape(EXPLANADA.map(([x, z]) => new THREE.Vector2(x, -z))), g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.translate(0, 0.08, 0);
  const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const [x, z] = LM.comp.pt(p.getX(i), p.getZ(i)); uv.setXY(i, x / 4, z / 4); } B.cobble.add(g);
  const lousa = (x0, x1, za, zb, y = 0.1) => { const q = new THREE.PlaneGeometry(x1 - x0, zb - za); q.rotateX(-Math.PI / 2); xform(q, (x0 + x1) / 2, y, (za + zb) / 2); const a = q.attributes.position, b = q.attributes.uv; for (let i = 0; i < a.count; i++) b.setXY(i, a.getX(i) / 3, a.getZ(i) / 3); B.paving.add(q); };
  lousa(cx - 3, cx + 3, 104, z0 - 4); lousa(cx - L / 2, cx + L / 2, z0 - 5.5, z0, 0.11);      // paseo central e beirarrúa ao pé da fachada
  for (const x of [cx - 40, cx - 22, cx + 22, cx + 40]) lousa(x - 0.6, x + 0.6, 107, z0 - 5.5); for (const z of [121, 138]) { lousa(cx - 49, cx - 3, z - 0.6, z + 0.6); lousa(cx + 3, cx + 57, z - 0.6, z + 0.6); }
  for (const s2 of [-1, 1]) { pousaFaro(cx + s2 * 30, 113); pousaFaro(cx + s2 * 47, 150); pousaFaro(cx + s2 * 16, 113); }
  function pousaFaro(x, z) { // farol fernandino de dous brazos
    const c = (a, b, h, y, n = 10) => { const q = new THREE.CylinderGeometry(a, b, h, n); xform(q, x, y, z); B.metalDark.add(q); }; c(0.2, 0.28, 0.7, 0.35); c(0.07, 0.12, 3.6, 2.4); c(0.05, 0.05, 0.5, 4.4);
    for (const k of [-1, 1]) { const br = boxGeo(0.75, 0.06, 0.06); xform(br, x + k * 0.38, 4.15, z); B.metalDark.add(br); const f = new THREE.CylinderGeometry(0.24, 0.15, 0.5, 6); xform(f, x + k * 0.75, 4.0, z); B.lampara ? B.lampara.add(f) : B.white.add(f); const t = new THREE.ConeGeometry(0.28, 0.25, 6); xform(t, x + k * 0.75, 4.37, z); B.metalDark.add(t); }
    pushLamp({ x, y: 4, z }); addCircCol(x, z, 0.25, 4.5, 'farola'); }
  for (const x of [cx - 24, cx - 12, cx + 12, cx + 24, cx + 38]) bench(B, x, 0.08, 110.5, 0);
  // resplandor dos focos sobre as lousas, só de noite. O lenzo vai sobre negro: esta luz só le a cor, non a transparencia, e sen fondo saía unha alfombra laranxa lisa de bordo cortado
  const c = cnv(256, 64), x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 256, 64); for (let i = 0; i < 11; i++) { const X = 13 + i * 23, q = x.createRadialGradient(X, 0, 0, X, 0, 58); q.addColorStop(0, 'rgba(255,160,70,.5)'); q.addColorStop(1, 'rgba(255,140,50,0)'); x.globalCompositeOperation = 'lighter'; x.fillStyle = q; x.fillRect(0, 0, 256, 64); }
  { const q = x.createLinearGradient(0, 0, 256, 0); for (const [k, a] of [[0, 1], [0.1, 0], [0.9, 0], [1, 1]]) q.addColorStop(k, `rgba(0,0,0,${a})`); x.globalCompositeOperation = 'source-over'; x.fillStyle = q; x.fillRect(0, 0, 256, 64); }      // e apágase tamén cara aos lados
  const tx = toTex(c, false), h = new THREE.PlaneGeometry(L + 6, 17); h.rotateX(-Math.PI / 2); h.rotateY(Math.PI); const m = new THREE.Mesh(h, nightMat(std({ color: 0, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, roughness: 1, envMapIntensity: 0 }), 0, 0.26)); m.position.set(cx, 0.16, z0 - 2.3 - 8.5); m.renderOrder = 2; scene.add(m);
  for (let i = 0; i < 11; i++) { const X = cx - L / 2 + 5 + i * 10, f = boxGeo(0.32, 0.16, 0.2); if (Math.abs(X - cx) < 5) continue; xform(f, X, 0.16, z0 - (Math.abs(X - cx) < 11 ? 3.6 : 1.4)); B.metalDark.add(f); }
}

/* ---------- os xardíns: céspede, buxos en bóla e macizos de flores fucsias a ambos os lados do paseo ---------- */
const XARDIN_FLORES = [[-45.5, -39.6, 78.5, 101.9], [-30.4, -24.5, 78.5, 102.4], [-64, -47.5, 97.6, 100.2], [-22.5, 12, 101.6, 104]];
function colexioXardins(B, scene, Q) {
  const cx = COLEXIO.cx, borde = (x0, x1, z0, z1) => { for (const [w, d, x, z] of [[x1 - x0 + 0.3, 0.3, (x0 + x1) / 2, z0], [x1 - x0 + 0.3, 0.3, (x0 + x1) / 2, z1], [0.3, z1 - z0, x0, (z0 + z1) / 2], [0.3, z1 - z0, x1, (z0 + z1) / 2]]) { const k = boxGeo(w, 0.2, d, [3, 3]); xform(k, x, 0.1, z); B.stone.add(k); } };
  const paseo = new THREE.PlaneGeometry(7.6, 26.5); paseo.rotateX(-Math.PI / 2); xform(paseo, cx, 0.1, 91.6); { const a = paseo.attributes.position, b = paseo.attributes.uv; for (let i = 0; i < a.count; i++) b.setXY(i, a.getX(i) / 3, a.getZ(i) / 3); } B.paving.add(paseo);
  // alfombra de flores: textura densa e, enriba, matas en volume
  const cor = ['#d63ba0', '#e85fb8', '#c02a8c', '#f08fd0', '#b03ac0'], c = cnv(256, 256), x = c.getContext('2d'); x.fillStyle = '#2f5226'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) { x.fillStyle = i % 3 ? cor[i % 5] : ['#3f6b2f', '#264420'][i % 2]; x.beginPath(); x.arc(R() * 256, R() * 256, 1.5 + R() * 3, 0, 7); x.fill(); }
  const mc = std({ map: toTex(c), roughness: 1, envMapIntensity: 0.3 }), chan = [], mata = [];
  for (const [x0, x1, z0, z1] of XARDIN_FLORES) { const q = new THREE.PlaneGeometry(x1 - x0, z1 - z0); q.rotateX(-Math.PI / 2); xform(q, (x0 + x1) / 2, 0.16, (z0 + z1) / 2); const a = q.attributes.position, b = q.attributes.uv; for (let i = 0; i < a.count; i++) b.setXY(i, a.getX(i) / 2.5, a.getZ(i) / 2.5); chan.push(q); borde(x0, x1, z0, z1);
    const n = (x1 - x0) * (z1 - z0) * (Q === 'low' ? 1.6 : 3.4); for (let i = 0; i < n; i++) mata.push([RR(x0 + 0.3, x1 - 0.3), RR(z0 + 0.3, z1 - 0.3), RR(0.75, 1.25)]); }
  const mch = new THREE.Mesh(mergeGeos(chan), mc); mch.receiveShadow = true; scene.add(mch);
  const f = cnv(128, 64), y = f.getContext('2d'); for (let i = 0; i < 60; i++) { y.strokeStyle = ['#3f7030', '#2f5726'][i % 2]; y.lineWidth = 2; y.beginPath(); const X = 10 + R() * 108; y.moveTo(X, 64); y.lineTo(X + RR(-10, 10), 12 + R() * 20); y.stroke(); } for (let i = 0; i < 95; i++) { y.fillStyle = cor[i % 5]; const X = 8 + R() * 112; y.beginPath(); y.arc(X, 8 + R() * 32 + Math.abs(X - 64) * 0.12, 2.5 + R() * 3, 0, 7); y.fill(); }
  const cruz = [0, 1, 2].map(i => { const q = new THREE.PlaneGeometry(0.95, 0.48); q.translate(0, 0.24, 0); q.rotateY(i * Math.PI / 3); const n = q.attributes.normal; for (let k = 0; k < n.count; k++) n.setXYZ(k, 0, 1, 0); return q; });
  const im = new THREE.InstancedMesh(mergeGeos(cruz), std({ map: toTex(f, false), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1, envMapIntensity: 0.3 }), mata.length), o = new THREE.Object3D();
  mata.forEach(([a, b, s], i) => { o.position.set(a, 0.14, b); o.scale.set(s, s, s); o.rotation.set(0, R() * 6, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.receiveShadow = true; scene.add(im);
  // buxos recortados en bóla
  const bx = [[-48.6, 87.5, 1.55], [-48.6, 95.5, 1.45], [-21.4, 80.5, 1.6], [-21.4, 97.5, 1.5], [-56, 94.5, 1.3], [-64.5, 96, 1.2], [-10, 97.5, 1.45], [2, 98.5, 1.3], [13.5, 99.5, 1.4], [-10, 86, 1.3]], G2 = new THREE.SphereGeometry(1, 18, 12), a = G2.attributes.position; for (let i = 0; i < a.count; i++) { const k = 0.96 + 0.05 * Math.sin(a.getX(i) * 11 + a.getY(i) * 7) * Math.cos(a.getZ(i) * 9); a.setXYZ(i, a.getX(i) * k, Math.max(-0.75, a.getY(i) * k) * 0.84, a.getZ(i) * k); } G2.computeVertexNormals();
  const cb = cnv(128, 128), xb = cb.getContext('2d'); xb.fillStyle = '#2c4d22'; xb.fillRect(0, 0, 128, 128); for (let i = 0; i < 1400; i++) { xb.fillStyle = ['#3d6a2e', '#22401b', '#4c7c38', '#1b3316'][i % 4]; xb.fillRect(R() * 128, R() * 128, 2 + R() * 2, 2 + R() * 2); } const tb = toTex(cb); tb.repeat.set(4, 3);
  const ib = new THREE.InstancedMesh(G2, std({ map: tb, roughness: 1, envMapIntensity: 0.3 }), bx.length); bx.forEach(([u, v, s], i) => { o.position.set(u, 0.62 * s, v); o.scale.set(s, s, s); o.rotation.set(0, i, 0); o.updateMatrix(); ib.setMatrixAt(i, o.matrix); addCircCol(u, v, 0.92 * s, 1.5 * s, 'buxo'); }); ib.castShadow = ib.receiveShadow = true; scene.add(ib);
  for (const [u, v, k] of [[25, 137, 1.5], [26, 153, 1.35], [-91, 139, 1.25]]) G.extraTrees.push(Object.assign([...LM.comp.pt(u, v), k * 0.85], { tipo: 'cedro' }));   // cedros nos extremos da explanada
}

/* ---------- á esquerda da fachada: portada das instalacións deportivas e muro de cachotería ao longo da rúa empedrada ---------- */
const MURO_COLEXIO = [[27.4, 169.8], [70, 173.8], [121.5, 178.6], [118.6, 198]];
function colexioMuro(B) {
  const C = LM.comp, pon = (bat, sx, sy, sz, x, y, z, ry = 0) => { const g = boxGeo(sx, sy, sz, bat === 'cachote' ? [2.6, 2.6] : [3, 3]); xform(g, x, y, z, ry); B[bat].add(g); return g; };
  // muro: tramos curtos para que siga o relevo, cun lixeiro ondulado no remate e herba por riba
  for (let i = 1; i < MURO_COLEXIO.length; i++) { const [ax, az] = MURO_COLEXIO[i - 1], [bx, bz] = MURO_COLEXIO[i], L = Math.hypot(bx - ax, bz - az), ry = Math.atan2(az - bz, bx - ax), n = Math.round(L / 3.4), s = L / n;
    for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, x = ax + (bx - ax) * f, z = az + (bz - az) * f, h = i === 1 && k < 2 ? 3.7 : 2.55 + Math.sin(k * 1.7 + i) * 0.12; pon('cachote', s + 0.05, h + 1, 0.6, x, h / 2 - 0.5, z, ry); pon('cachote', s + 0.05, 0.12, 0.78, x, h + 0.05, z, ry);
      for (let j = 0; j < 4; j++) { const g = new THREE.ConeGeometry(0.16, 0.3, 4); g.scale(1.6, 1, 1); xform(g, x + Math.cos(ry) * RR(-s / 2, s / 2), h + 0.2, z - Math.sin(ry) * RR(-s / 2, s / 2), RR(0, 3)); B.vcol.add(colorize(g, pick(['#6d7f3c', '#8a8a45', '#55702f']))); } }
    const [wx, wz] = C.pt((ax + bx) / 2, (az + bz) / 2); addOBB(wx, wz, L / 2, 0.32, C.rot + ry, 7.6, 'muro'); }
  // portada: pilastras, lintel moldurado, frontón curvo e tres pináculos; a folla dereita, aberta
  const px = 24, pz = 168.6; for (const s of [-1, 1]) { pon('ouro', 1.05, 4, 0.9, px + s * 2.2, 1.9, pz); pon('ouro', 1.3, 0.5, 1.1, px + s * 2.2, 0.25, pz); pon('ouro', 0.3, 3.6, 1, px + s * 1.6, 1.8, pz); const [wx, wz] = C.pt(px + s * 2.35, pz); addOBB(wx, wz, 0.85, 0.5, C.rot, 10, 'muro'); }
  pon('ouro', 5.7, 0.55, 1, px, 3.85, pz); pon('ouro', 6.2, 0.22, 1.35, px, 4.22, pz); pon('ouro', 1, 4, 0.7, 20.6, 1.9, pz); pon('cachote', 1.1, 3.7, 0.7, 27.1, 1.8, 169.3);
  { const s = new THREE.Shape(); s.moveTo(-2.8, 0); s.quadraticCurveTo(-1.6, 1.25, 0, 1.3); s.quadraticCurveTo(1.6, 1.25, 2.8, 0); s.lineTo(-2.8, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: false, curveSegments: 8 }), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 3, u.getY(i) / 3); xform(g, px, 4.3, pz - 0.35); B.ouro.add(g); const a = new THREE.TorusGeometry(2.75, 0.14, 5, 18, Math.PI); a.scale(1, 0.49, 1); xform(a, px, 4.32, pz - 0.4); B.ouro.add(a); }
  for (const [x, y] of [[-2.6, 4.35], [0, 5.6], [2.6, 4.35]]) { pon('ouro', 0.42, 0.45, 0.42, px + x, y + 0.2, pz); for (const [r, h] of [[0.24, 0.6], [0.16, 0.92]]) { const b = new THREE.SphereGeometry(r, 9, 7); xform(b, px + x, y + h, pz); B.ouro.add(b); } }
  const folla = (x, z, ry) => { const g = boxGeo(1.42, 2.1, 0.06); xform(g, x, 1.15, z, ry); B.vcol.add(colorize(g, '#6e3a26')); for (let k = 0; k < 8; k++) { const o = -0.62 + k * 0.177, b = boxGeo(0.035, 1.05, 0.035); xform(b, x + Math.cos(ry) * o, 2.7, z - Math.sin(ry) * o, ry); B.metalDark.add(b); } }; folla(px + 0.72, pz, 0); folla(px - 1.42, pz + 0.75, Math.PI / 2);
  { const [wx, wz] = C.pt(px + 0.72, pz); addOBB(wx, wz, 0.72, 0.15, C.rot, 8, 'muro'); }
  // rúa empedrada diante do muro
  { const P = [[23, 161.4], [68.8, 165.6], [125, 171.8], [125, 178.2], [70, 173.6], [27, 169.6], [20, 168.6]], s = new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, -z))), g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.translate(0, 0.075, 0); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const [x, z] = C.pt(p.getX(i), p.getZ(i)); uv.setXY(i, x / 3, z / 3); } B.cobble.add(g); }
}
