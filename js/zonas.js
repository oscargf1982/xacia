'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Rúa dos Abeledos
   Unha rúa en ruínas (inventada así para o xogo): edificios esventrados,
   cascallos, coches calcinados, lume, farolas tombadas e unha calzada
   chea de fochas.
   ========================================================== */
const ABEL = { pts: [[-338, 132], [-357, 112], [-378, 95], [-417, 67], [-531, 5], [-539, -1], [-584, -36], [-604, -48]], half: 24 };
function corridorPoly(pts, w) {
  const L = [], Rt = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
    L.push([pts[i][0] + nx * w, pts[i][1] + nz * w]); Rt.push([pts[i][0] - nx * w, pts[i][1] - nz * w]);
  }
  return L.concat(Rt.reverse());
}
function zonasLandmarks() {
  // en tramos para que o polígono non se cruce consigo mesmo
  for (let i = 0; i < ABEL.pts.length - 1; i++) { const P = corridorPoly([ABEL.pts[i], ABEL.pts[i + 1]], ABEL.half); reserve(P); (G.noTrees = G.noTrees || []).push(P); (G.keepEmpty = G.keepEmpty || []).push(P); }
  G.namedZones.push({ n: 'Rúa dos Abeledos', p: corridorPoly(ABEL.pts, 14) });
}
/* ---------- texturas ---------- */
function ruinWallTex(base) {
  const c = cnv(256, 256), x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  // revestimento caído: ladrillo á vista
  for (let i = 0; i < 6; i++) { const u = R() * 200, v = R() * 200, w = RR(40, 110), h = RR(30, 90); x.save(); x.beginPath(); x.ellipse(u + w / 2, v + h / 2, w / 2, h / 2, R(), 0, 7); x.clip(); for (let yy = v; yy < v + h; yy += 8) for (let xx = u - 20 + ((yy / 8) % 2) * 10; xx < u + w; xx += 20) { x.fillStyle = `rgb(${130 + RR(-20, 20)},${60 + RR(-10, 10)},${45 + RR(-10, 10)})`; x.fillRect(xx, yy, 18, 6); } x.restore(); }
  // ventás baleiras, negras, con marcas de lume
  for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) { if (R() < 0.15) continue; const u = 22 + k * 80, v = 26 + r * 80; x.fillStyle = '#0b0b0c'; x.fillRect(u, v, 38, 46); const g = x.createLinearGradient(0, v - 30, 0, v); g.addColorStop(0, 'rgba(10,10,10,0)'); g.addColorStop(1, 'rgba(10,10,10,.85)'); x.fillStyle = g; x.beginPath(); x.moveTo(u - 8, v); x.quadraticCurveTo(u + 19, v - 50, u + 46, v); x.fill(); }
  // fendas, follín e manchas
  x.strokeStyle = 'rgba(20,20,20,.7)'; x.lineWidth = 2; for (let i = 0; i < 8; i++) { let u = R() * 256, v = R() * 256; x.beginPath(); x.moveTo(u, v); for (let k = 0; k < 6; k++) { u += RR(-14, 14); v += RR(6, 20); x.lineTo(u, v); } x.stroke(); }
  for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(${R() < 0.7 ? '20,18,16' : '120,110,90'},${RR(0.03, 0.12)})`; x.fillRect(R() * 256, R() * 256, RR(1, 4), RR(1, 4)); }
  // pintadas
  x.font = '900 26px Impact, sans-serif'; x.fillStyle = pick(['rgba(200,30,30,.75)', 'rgba(30,120,200,.7)', 'rgba(40,160,60,.7)']); x.save(); x.translate(30, 230); x.rotate(-0.08); x.fillText(pick(['ABELEDOS ESQUECIDO', 'SOS', 'AXUDA', 'NON HAI FUTURO', 'PERIGO']), 0, 0); x.restore();
  return toTex(c);
}
function crackedTex() {
  const c = cnv(256, 256), x = c.getContext('2d'); x.clearRect(0, 0, 256, 256);
  x.strokeStyle = 'rgba(15,15,15,.85)'; x.lineWidth = 2;
  for (let i = 0; i < 14; i++) { let u = R() * 256, v = R() * 256; x.beginPath(); x.moveTo(u, v); for (let k = 0; k < 8; k++) { u += RR(-22, 22); v += RR(-22, 22); x.lineTo(u, v); } x.stroke(); }
  return toTex(c);
}
/* ---------- Rúa dos Abeledos ---------- */
function buildAbeledos(B, scene) {
  const A = G.abel = { fires: [], smokeT: 0 };
  const wallMats = ['#b8a890', '#9a9488', '#c2b49a', '#8a8478', '#a89880'].map(c => new THREE.MeshStandardMaterial({ map: ruinWallTex(c), roughness: 0.95 }));
  const WB = wallMats.map(m => new Batch(m));
  const roads = ROADS.filter(r => r.name === 'Rúa dos Abeledos');
  const segs = []; for (let i = 0; i < ABEL.pts.length - 1; i++) segs.push([ABEL.pts[i], ABEL.pts[i + 1]]);
  const concrete = '#8f8b84', brick = '#8a4a36', ash = '#2a2826';
  const rub = (x, z, n, r, cols) => { for (let i = 0; i < n; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * r, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, s = RR(0.2, 0.9) * (1 - d / r * 0.5); const b = boxGeo(s * RR(0.8, 1.6), s * RR(0.4, 0.9), s * RR(0.8, 1.4)); xform(b, px, groundH(px, pz) + s * 0.25 + (1 - d / r) * 0.6, pz, R() * 6, RR(-0.5, 0.5), RR(-0.5, 0.5)); B.vcol.add(colorize(b, pick(cols))); } };
  // edificios esventrados aos dous lados
  for (const [a, b] of segs) {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, nx = -uz, nz = ux, yaw = Math.atan2(ux, uz);
    for (let s = 6; s < L - 6; s += RR(11, 15)) for (const side of [-1, 1]) {
      if (R() < 0.12) { const cx = a[0] + ux * s + nx * side * 12, cz = a[1] + uz * s + nz * side * 12; rub(cx, cz, 40, 5, [concrete, brick, ash, '#6a6660']); continue; } // solar baleiro con cascallos
      const W = RR(8, 11), D = RR(7, 10), H = RR(5, 14), off = 6.5 + D / 2, cx = a[0] + ux * s + nx * side * off, cz = a[1] + uz * s + nz * side * off, y0 = groundH(cx, cz);
      const wb = pick(WB), loc = (lx, lz) => [cx + ux * lx + nx * side * lz, cz + uz * lx + nz * side * lz];
      // paredes como franxas verticais de altura irregular (perfil esnaquizado)
      const wall = (lx0, lz0, lx1, lz1, hMax, holeChance) => {
        const len = Math.hypot(lx1 - lx0, lz1 - lz0), n = Math.max(2, Math.round(len / 1.1)), [ax0, az0] = loc(lx0, lz0), [ax1, az1] = loc(lx1, lz1), th = Math.atan2(-(az1 - az0), ax1 - ax0);
        let h = hMax * RR(0.5, 1);
        for (let i = 0; i < n; i++) {
          h = clamp(h + RR(-2.2, 2.0), 0.6, hMax); if (R() < holeChance) { h = RR(0.3, 1.4); }
          const t = (i + 0.5) / n, px = lerp(ax0, ax1, t), pz = lerp(az0, az1, t);
          const g = boxGeo(len / n + 0.05, h + 1.5, 0.35, [4, 4]); xform(g, px, y0 + h / 2 - 0.75, pz, th);
          wb.add(g);
        }
      };
      wall(-W / 2, -D / 2, W / 2, -D / 2, H, 0.18);      // fachada á rúa
      wall(-W / 2, D / 2, W / 2, D / 2, H * 0.8, 0.1);   // traseira
      wall(-W / 2, -D / 2, -W / 2, D / 2, H * 0.9, 0.2); // laterais
      wall(W / 2, -D / 2, W / 2, D / 2, H * 0.7, 0.3);
      // forxados caídos (lousas inclinadas) e varillas
      for (let f = 1; f < H / 3; f++) { if (R() < 0.35) continue; const [px, pz] = loc(RR(-1, 1), RR(-1, 1)), sl = boxGeo(W * RR(0.5, 0.9), 0.22, D * RR(0.5, 0.9)); xform(sl, px, y0 + f * 3 - RR(0, 1.2), pz, yaw + RR(-0.2, 0.2), RR(-0.35, 0.35), RR(-0.35, 0.35)); B.vcol.add(colorize(sl, concrete)); }
      for (let i = 0; i < 6; i++) { const [px, pz] = loc(RR(-W / 2, W / 2), -D / 2), rb = new THREE.CylinderGeometry(0.02, 0.02, RR(1, 2.2), 4); xform(rb, px, y0 + RR(2, H), pz, R() * 6, RR(-0.8, 0.8), RR(-0.8, 0.8)); B.metalDark.add(rb); }
      // cascallos dentro e diante
      { const [px, pz] = loc(0, -D / 2 - 1.2); rub(px, pz, 18, 2.8, [concrete, brick, ash]); const [qx, qz] = loc(RR(-2, 2), RR(-1, 2)); rub(qx, qz, 22, 3.5, [concrete, brick, ash, '#5a3a2a']); }
      addOBB(cx, cz, W / 2, D / 2, -yaw, y0 + H, 'ruína', y0 - 2);
      if (R() < 0.35) A.fires.push([...loc(RR(-2, 2), RR(-1, 2)), y0]);
    }
  }
  WB.forEach(b => b.build(scene));
  // fochas, parches, fendas e auga estancada na calzada
  const crackM = new THREE.MeshBasicMaterial({ map: crackedTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 });
  const holeM = std({ color: 0x1e1d1b, roughness: 1, polygonOffset: true, polygonOffsetFactor: -5 }), puddleM = std({ color: 0x3a4a52, roughness: 0.05, metalness: 0.4, polygonOffset: true, polygonOffsetFactor: -6 }), rimM = std({ color: 0x55524c, roughness: 1 });
  for (const r of roads) {
    if (!r.pts.some(([x, z]) => segs.some(([a, b]) => Math.min(Math.hypot(x - a[0], z - a[1]), Math.hypot(x - b[0], z - b[1])) < 40))) continue;
    for (let s = 2; s < r.len; s += RR(2.5, 5)) {
      const p = roadPoint(r, s); if (!segs.some(([a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz, t = clamp(((p.x - a[0]) * dx + (p.z - a[1]) * dz) / L2, 0, 1); return Math.hypot(p.x - a[0] - dx * t, p.z - a[1] - dz * t) < 3; })) continue;
      const off = RR(-r.hw + 0.6, r.hw - 0.6), x = p.x - p.uz * off, z = p.z + p.ux * off, y = groundH(x, z), rad = RR(0.4, 1.4);
      const hole = new THREE.Mesh(new THREE.CircleGeometry(rad, 9), R() < 0.3 ? puddleM : holeM); hole.rotation.x = -Math.PI / 2; hole.rotation.z = R() * 6; hole.scale.set(1, RR(0.6, 1), 1); hole.position.set(x, y + 0.075, z); scene.add(hole);
      for (let k = 0; k < 5; k++) { const a = R() * 6.28, b = boxGeo(RR(0.15, 0.4), 0.08, RR(0.1, 0.3)); xform(b, x + Math.cos(a) * rad * 1.05, y + 0.08, z + Math.sin(a) * rad * 1.05, R() * 6); B.vcol.add(colorize(b, '#4a4844')); }
      if (R() < 0.5) { const c = new THREE.Mesh(new THREE.PlaneGeometry(RR(3, 6), RR(3, 6)), crackM); c.rotation.x = -Math.PI / 2; c.rotation.z = R() * 6; c.position.set(x + RR(-1, 1), y + 0.08, z + RR(-1, 1)); scene.add(c); }
    }
  }
  // coches calcinados, contedores queimados e farolas tombadas
  const burnt = std({ color: 0x2a2420, roughness: 0.9, metalness: 0.3 }), rust = std({ color: 0x6a3a1e, roughness: 0.95 });
  for (let i = 0; i < 7; i++) {
    const [a, b] = pick(segs), t = RR(0.1, 0.9), side = R() < 0.5 ? -1 : 1, dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), x = a[0] + dx * t + (-dz / L) * side * 4.2, z = a[1] + dz * t + (dx / L) * side * 4.2, y = groundH(x, z);
    const car = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.7, 4.0), R() < 0.5 ? burnt : rust); body.position.y = 0.45; car.add(body); const cab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 2.0), burnt); cab.position.set(0, 1.05, -0.2); cab.rotation.z = RR(-0.15, 0.15); car.add(cab);
    for (const [wx, wz] of [[-0.8, 1.3], [0.8, 1.3], [-0.8, -1.3], [0.8, -1.3]]) if (R() < 0.7) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 10), std({ color: 0x151515 })); w.rotation.z = Math.PI / 2; w.position.set(wx, 0.2, wz); car.add(w); }
    car.position.set(x, y - (R() < 0.4 ? 0.15 : 0), z); car.rotation.set(RR(-0.08, 0.08), Math.atan2(dx, dz) + RR(-0.6, 0.6), R() < 0.15 ? Math.PI * 0.5 * (R() < 0.5 ? 1 : -1) : RR(-0.1, 0.1)); car.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(car);
    addOBB(x, z, 0.9, 2.1, -car.rotation.y, y + 1.4, 'coche queimado', y - 1);
    if (R() < 0.5) A.fires.push([x, z, y + 0.8]);
  }
  for (let i = 0; i < 6; i++) { const [a, b] = pick(segs), t = RR(0.1, 0.9), side = R() < 0.5 ? -1 : 1, dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), x = a[0] + dx * t + (-dz / L) * side * 4.6, z = a[1] + dz * t + (dx / L) * side * 4.6, y = groundH(x, z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 6, 6), MAT.metalDark); pole.geometry.translate(0, 3, 0); pole.position.set(x, y, z); pole.rotation.set(RR(0.9, 1.45) * (R() < 0.5 ? 1 : -1), R() * 6, 0, 'YXZ'); pole.castShadow = true; scene.add(pole); }
  // chamas
  A.flames = A.fires.slice(0, 10).map(([x, z, y]) => { const f = chama(RR(1.6, 2.6)); f.position.set(x, (y || groundH(x, z)) + 0.8, z); scene.add(f); return { f, x, z, y: y || groundH(x, z), ph: R() * 6 }; });
  A.light = new THREE.PointLight(0xff7a2a, 0, 30, 1.6); scene.add(A.light);
}
function chama(escala) {
  if (!chama.tex) {
    const c = cnv(64, 128), x = c.getContext('2d'), g = x.createRadialGradient(32, 86, 2, 32, 74, 50);
    g.addColorStop(0, 'rgba(255,250,210,1)'); g.addColorStop(0.25, 'rgba(255,200,80,.95)'); g.addColorStop(0.55, 'rgba(255,110,20,.55)'); g.addColorStop(1, 'rgba(255,60,0,0)');
    x.fillStyle = g; x.beginPath(); x.moveTo(32, 2); x.bezierCurveTo(58, 50, 60, 100, 32, 126); x.bezierCurveTo(4, 100, 6, 50, 32, 2); x.fill(); chama.tex = toTex(c, false);
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: chama.tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.userData.base = escala; return s;
}
function updateAbeledos(dt) {
  const A = G.abel; if (!A) return;
  const cam = camera.position, t = G.t;
  let nearF = null, nd = 1e9;
  for (const F of A.flames) { const d = Math.hypot(F.x - cam.x, F.z - cam.z); F.f.visible = d < 160; if (!F.f.visible) continue; F.f.scale.set(F.f.userData.base * 0.36 * (1 + Math.sin(t * 13 + F.ph) * 0.12), F.f.userData.base * 0.72 * (1 + Math.sin(t * 17 + F.ph) * 0.15), 1); if (d < nd) { nd = d; nearF = F; } }
  if (nearF && nd < 90) { A.light.position.set(nearF.x, nearF.y + 2, nearF.z); A.light.intensity = 1.2 + Math.sin(t * 11) * 0.3; } else A.light.intensity = 0;
  A.smokeT -= dt;
  if (A.smokeT <= 0) { A.smokeT = 0.12; for (const F of A.flames) if (Math.hypot(F.x - cam.x, F.z - cam.z) < 150 && R() < 0.5) world.smoke.emit(F.x + RR(-0.5, 0.5), F.y + 1.5, F.z + RR(-0.5, 0.5), RR(-0.2, 0.2), RR(1.2, 2.2), RR(-0.2, 0.2), 0.9, 4, 0x2a2826, 0.5); }
}
