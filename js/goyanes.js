'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Praza do Doutor Goyanes (cabeza leste da
   Ponte Vella), segundo as fotos:
   - norte: o bar da praza; o hostal, a casa do estanco e as da banda sur están
     en js/goyanespraza.js
   - leste: a casa crema con balcón e a farmacia do edificio azul (centro.js)
   - cámara na Rúa do Comercio: multa (estrela) que se paga no Concello
   ========================================================== */
function goyanesLandmarks() {
  // marco 1: rúa da praza (x cara ao leste); beira norte en z < 0
  LM.goy1 = makeFrame(-90, 179, 0);
  // marco 2: Rúa do Doutor Casares (x cara ao norte); beira leste en z > 0
  { const dx = -69 - -74, dz = 118 - 179, L = Math.hypot(dx, dz); LM.goy2 = makeFrame(-74, 179, Math.atan2(-dz / L, dx / L)); }
  // marco 3: Rúa das Hortas (x cara ao sur); beira oeste en z > 0
  { const dx = -122 - -108, dz = 220 - 179, L = Math.hypot(dx, dz); LM.goy3 = makeFrame(-108, 179, Math.atan2(-dz / L, dx / L)); }
  const zones = [frameRectPoly(LM.goy1, 0.3, -21.5, 8.2, -5.6)];
  for (const P of zones) { reserve(P); (G.noTrees = G.noTrees || []).push(P); }
  G.namedZones.push({ n: 'Praza do Doutor Goyanes', p: frameRectPoly(LM.goy1, -12, -4.6, 18, 16) });
  G.namedZones.push({ n: 'Oficina do Peregrino', p: [[-98, 201], [-84, 188], [-79, 194], [-92, 206]] });
  G.namedZones.push({ n: ROTULOS.barPraza, p: frameRectPoly(LM.goy1, 0.3, -18, 8.4, -4.6) });
}
function goyBuild(LB, g, b, side, y0) { const P = arCanvas(b.s1 - b.s0, b.H); b.paint(P); b.front = arTex(P); arBuild(LB, g, b, side, y0); }
function goyTables(LB, pts, y0) { for (const [tx, tz] of pts) { const t = new THREE.CylinderGeometry(0.33, 0.33, 0.05, 10); xform(t, tx, y0 + 0.75, tz); LB.metal.add(t); const l = new THREE.CylinderGeometry(0.04, 0.04, 0.75, 6); xform(l, tx, y0 + 0.37, tz); LB.metal.add(l); for (const s of [-1, 1]) { const ch = boxGeo(0.42, 0.8, 0.42); xform(ch, tx + s * 0.62, y0 + 0.4, tz); LB.vcol.add(colorize(ch, '#6b4a2e')); } } }

function buildGoyanes(B, scene) {
  const F1 = LM.goy1, F2 = LM.goy2, F3 = LM.goy3; if (!F1) return;
  const FL = 5.4;
  // ================= beira norte =================
  inFrame(B, scene, F1.ox, F1.oz, F1.rot, (LB, g) => {
    const y0 = terrainH(F1.ox, F1.oz - 12);
    // --- bar da praza: cantería con pilastras, balcón de balaústres e toldo negro ---
    { const s0 = 0.1, s1 = 8.4, W = s1 - s0, cx = (s0 + s1) / 2;
      goyBuild(LB, g, { s0, s1, H: 10.4, D: 14, fl: FL, wall: '#c9b896', roof: 'tile', paint(P) {
        P.rect(0, 0, P.W, P.H, '#d8cbb0'); P.ashlar(0, 0, P.W, P.H, [196, 182, 152], true); P.noise(600, 0.05);
        for (const u of [0, P.W - 0.6]) P.pilaster(u, 0.6, '#cdbd9c');
        P.shop(0.7, P.W - 1.4, 3.4, '#1d1d1f', { glow: '#ffd9a0' }); P.rect(0.7, 3.5, P.W - 1.4, 0.3, '#cdbd9c');
        for (const u of [1, 3.4, 5.8]) { P.win(u, 4.6, 1.5, 2.2, { frame: '#efe8d6', blind: 0.2 }); P.win(u, 7.6, 1.4, 1.8, { frame: '#efe8d6', blind: 0.5 }); }
      } }, -1, y0);
      // balcón de balaústres de pedra
      const bal = boxGeo(W - 0.6, 0.2, 0.9); xform(bal, cx, y0 + 4.3, -FL + 0.45); LB.stone.add(bal);
      for (let u = s0 + 0.5; u < s1 - 0.4; u += 0.32) { const bl = new THREE.CylinderGeometry(0.06, 0.08, 0.7, 6); xform(bl, u, y0 + 4.75, -FL + 0.82); LB.stone.add(bl); }
      const rail = boxGeo(W - 0.6, 0.12, 0.22); xform(rail, cx, y0 + 5.15, -FL + 0.82); LB.stone.add(rail);
      // toldo negro co nome
      const awT = textTex(ROTULOS.barPraza, { w: 768, h: 96, bg: '#151517', fg: '#f4f4f0', size: 58, font: 'Georgia, serif', weight: 400 });
      const aw = new THREE.Mesh(new THREE.BoxGeometry(W + 0.4, 0.08, 2.2), std({ color: 0x151517, roughness: 0.8 })); aw.position.set(cx, y0 + 3.2, -FL + 1.1); aw.rotation.x = -0.32; aw.castShadow = true; g.add(aw);
      const fr = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.4, 0.42), std({ map: awT, roughness: 0.8 })); fr.position.set(cx, y0 + 2.62, -FL + 2.2); g.add(fr);
      goyTables(LB, [[cx - 1.4, -FL + 1.6], [cx + 1.4, -FL + 1.6]], y0);
    }
  });
  // ================= beira leste (entrada da Rúa do Comercio / Doutor Casares) =================
  inFrame(B, scene, F2.ox, F2.oz, F2.rot, (LB, g) => {
    const y0 = terrainH(...F2.pt(2, 9));
    // a casa crema da esquina e o edificio azul da farmacia son do Catastro (centro.js)
    // cámara de control na entrada da Rúa do Comercio
    { const pole = new THREE.CylinderGeometry(0.07, 0.08, 4.2, 8); xform(pole, -3.5, y0 + 2.1, 3.6); LB.metalDark.add(pole); addCircCol(-3.5, 3.6, 0.15, 4, 'poste');
      const cam = boxGeo(0.25, 0.22, 0.6); xform(cam, -3.2, y0 + 4.1, 3.2); LB.vcol.add(colorize(cam, '#e8e8e4'));
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), std({ map: (() => { const c = cnv(180, 240), x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 180, 240); x.fillStyle = '#d4202b'; x.beginPath(); x.arc(90, 70, 58, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(90, 70, 44, 0, 7); x.fill(); x.fillStyle = '#1b1b1d'; x.fillRect(58, 58, 64, 26); x.font = '800 20px Barlow'; x.textAlign = 'center'; x.fillText('ZONA PEONIL', 90, 160); x.font = '600 17px Barlow'; x.fillText('Control por cámara', 90, 186); x.fillText('Multa: 40 €', 90, 210); return toTex(c, false); })(), side: THREE.DoubleSide }));
      sg.position.set(-3.5, y0 + 2.6, 3.45); sg.rotation.y = -Math.PI / 2; g.add(sg); }
  });
}
