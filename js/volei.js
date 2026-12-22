'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Pista de volei praia do Parque dos Condes
   ========================================================== */

/* ---------- a pista ---------- */
function sandTex() {
  const c = cnv(256, 256), x = c.getContext('2d');
  x.fillStyle = '#e2cb98'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) { const v = RR(-28, 22); x.fillStyle = `rgba(${150 + v},${120 + v},${70 + v},${RR(0.15, 0.45)})`; x.fillRect(R() * 256, R() * 256, RR(1, 2.6), RR(1, 2.6)); }
  for (let i = 0; i < 40; i++) { x.strokeStyle = 'rgba(160,128,80,.18)'; x.lineWidth = RR(1, 3); x.beginPath(); const a = R() * 256, b = R() * 256; x.arc(a, b, RR(4, 14), 0, RR(1, 5)); x.stroke(); }
  const t = toTex(c); t.repeat.set(4, 2); return t;
}
function netTex() {
  const c = cnv(512, 64), x = c.getContext('2d');
  x.clearRect(0, 0, 512, 64); x.strokeStyle = 'rgba(20,20,22,.95)'; x.lineWidth = 2;
  for (let i = 0; i <= 512; i += 8) { x.beginPath(); x.moveTo(i, 8); x.lineTo(i, 64); x.stroke(); }
  for (let j = 8; j <= 64; j += 8) { x.beginPath(); x.moveTo(0, j); x.lineTo(512, j); x.stroke(); }
  x.fillStyle = '#f4f4f0'; x.fillRect(0, 0, 512, 9); x.fillStyle = '#1d4fd8'; x.fillRect(0, 56, 512, 8);
  const t = toTex(c, false); return t;
}
function buildVoleiCourt(B, g) {
  const V = LM.volei, y0 = terrainH(V.ox, V.oz), ys = y0 + 0.15;
  V.y0 = y0; V.ys = ys;
  // explanada de formigón (rectangular) e area
  const slab = boxGeo(23, 0.6, 13, [6, 4]); xform(slab, 0, y0 - 0.18, 0); B.concrete.add(slab);
  addSWRect(-11.5, -6.5, 11.5, 6.5, 0.12);
  const sand = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.12, 9.2), std({ map: sandTex(), roughness: 1 }));
  sand.position.set(0, ys - 0.06, 0); sand.receiveShadow = true; g.add(sand);
  // bordo de madeira da area
  for (const s of [-1, 1]) { const a = boxGeo(17.6, 0.2, 0.2, [4, 1]); xform(a, 0, y0 + 0.14, s * 4.7); B.wood.add(a); const b = boxGeo(0.2, 0.2, 9.6, [1, 3]); xform(b, s * 8.7, y0 + 0.14, 0); B.wood.add(b); }
  // liñas (cintas azuis) 16 x 8
  const lineM = std({ color: 0x1d4fd8, roughness: 0.6 });
  for (const s of [-1, 1]) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(16.1, 0.012, 0.06), lineM); a.position.set(0, ys + 0.002, s * 4); g.add(a);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, 8.1), lineM); b.position.set(s * 8, ys + 0.002, 0); g.add(b);
  }
  // rede e postes
  const postM = std({ color: 0xd8dde2, roughness: 0.35, metalness: 0.6 });
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.65, 10), postM); p.position.set(0, ys + 1.32, s * 4.9); p.castShadow = true; g.add(p);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.6, 10), std({ color: 0x1d4fd8, roughness: 0.7 })); pad.position.set(0, ys + 0.8, s * 4.9); g.add(pad);
    addCircCol(0, s * 4.9, 0.2, 3, 'volei');
  }
  const net = new THREE.Mesh(new THREE.PlaneGeometry(9.8, 1.0), new THREE.MeshStandardMaterial({ map: netTex(), transparent: true, alphaTest: 0.25, side: THREE.DoubleSide, roughness: 0.8 }));
  net.position.set(0, ys + 1.93, 0); net.rotation.y = Math.PI / 2; g.add(net);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 9.8, 4), std({ color: 0x222222 })); cable.rotation.x = Math.PI / 2; cable.position.set(0, ys + 1.42, 0); g.add(cable);
  addBoxCol(-0.08, -4.9, 0.08, 4.9, 2.6, 'volei');
  // cadeira do árbitro
  for (const [lx, lz] of [[-0.45, -5.5], [0.45, -5.5], [-0.45, -6.2], [0.45, -6.2]]) { const l = new THREE.CylinderGeometry(0.04, 0.04, 1.9, 6); xform(l, lx, y0 + 0.12 + 0.95, lz); B.metal.add(l); }
  { const pl = boxGeo(1.1, 0.08, 0.9, [1, 1]); xform(pl, 0, y0 + 2.0, -5.85); B.wood.add(pl); const bk = boxGeo(1.1, 0.7, 0.08, [1, 1]); xform(bk, 0, y0 + 2.4, -6.3); B.wood.add(bk); addBoxCol(-0.55, -6.3, 0.55, -5.4, 2.2, 'volei'); }
  // pancartas
  const ban = textTex('VOLEI PRAIA', { w: 1024, h: 128, bg: '#1d4fd8', fg: '#f2c21b', size: 72, border: '#f4f4f0' });
  const ban2 = textTex('PARQUE DOS CONDES · MONFORTE', { w: 1024, h: 128, bg: '#f2c21b', fg: '#1d4fd8', size: 72, border: '#1d4fd8' });
  [[-5.4, ban], [5.4, ban2]].forEach(([lx, t]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 0.95), std({ map: t, roughness: 0.7, side: THREE.DoubleSide })); m.position.set(lx, y0 + 0.75, -6.25); g.add(m);
    for (const s of [-1, 1]) { const p = new THREE.CylinderGeometry(0.04, 0.04, 1.3, 6); xform(p, lx + s * 3.8, y0 + 0.75, -6.27); B.metal.add(p); }
    addBoxCol(lx - 3.8, -6.35, lx + 3.8, -6.15, 1.3, 'volei');
  });
  // focos de iluminación 
  V.floods = [];
  for (const [lx, lz] of [[-10.6, 5.6], [10.6, -5.6]]) {
    const m = new THREE.CylinderGeometry(0.12, 0.17, 9, 8); xform(m, lx, y0 + 4.6, lz); B.metalDark.add(m); addCircCol(lx, lz, 0.3, 9, 'volei');
    const head = new THREE.Group(); head.position.set(lx, y0 + 9.1, lz); g.add(head);
    head.rotation.set(0, Math.atan2(-lx, -lz), 0);
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 0.3), std({ color: 0x2a2d31, roughness: 0.5 })); box.rotation.x = 0.45; head.add(box);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const l = new THREE.Mesh(new THREE.CircleGeometry(0.2, 12), new THREE.MeshBasicMaterial({ color: 0xfff6dc })); l.position.set(-0.36 + i * 0.72, -0.18 + j * 0.36, 0.16); l.rotation.x = 0.45; box.add(l); V.floods.push(l);
      l.position.set(-0.36 + i * 0.72, -0.18 + j * 0.36, 0.16); l.rotation.x = 0;
    }
    const [wx, wz] = V.pt(lx * 0.92, lz * 0.92); G.lamps.push({ x: wx, y: y0 + 8.6, z: wz });
  }
  // bancos para o público nos extremos
  bench(B, -10.2, y0 + 0.12, -2.5, Math.PI / 2); bench(B, -10.2, y0 + 0.12, 2.5, Math.PI / 2);
  bench(B, 10.2, y0 + 0.12, -2.5, -Math.PI / 2); bench(B, 10.2, y0 + 0.12, 2.5, -Math.PI / 2);
}
