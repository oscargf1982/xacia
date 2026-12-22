'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Praza da Estación: Hostal (á esquerda,
   mirando dende a estación) e Hotel (á dereita).
   ========================================================== */
const PH = {
  hostal: { x0: 276, x1: 301, z0: -28, z1: -4, H: 19 }, // á beira da glorieta, ao outro lado da fonte fronte ao hotel
  hotel: { x0: 276, x1: 303, z0: -72, z1: -49, H: 19 },
};
function plazaHotelsLandmarks() {
  const S = LM.station; if (!S) return;
  for (const k in PH) { const b = PH[k], P = frameRectPoly(S, b.x0 - 1, b.z0 - 1, b.x1 + 0.5, b.z1 + 1); reserve(P, k === 'hostal' ? 'Hostal' : 'Hotel'); (G.noTrees = G.noTrees || []).push(P); }
}

/* ---------- fachadas ---------- */
function hostalFacade(W, H, plaza) {
  const P = arCanvas(W, H);
  P.rect(0, 0, W, H, '#f4f2ee'); P.noise(900, 0.04);
  const pink = '#d99aa3';
  // bandas rosas en cada forxado e marcos rosas arredor das fiestras
  for (let f = 0; f < 6; f++) P.rect(0, 4 + f * 3 - 0.18, W, 0.36, pink);
  const n = Math.max(3, Math.round(W / 3.1)), cw = W / n;
  for (let f = 0; f < 5; f++) for (let i = 0; i < n; i++) {
    const u = i * cw + cw * 0.18, w = cw * 0.64, y = 4.55 + f * 3;
    P.rect(u - 0.18, y - 0.25, w + 0.36, 2.25, pink);
    P.win(u, y, w, 1.85, { frame: '#f6f6f2', blind: RR(0, 0.35), sill: false });
  }
  P.rect(0, H - 0.5, W, 0.5, '#e9e4dc');
  // baixo: cafetaría con escaparates e porta do hostal
  P.rect(0, 0, W, 4, '#7a5a3a');
  if (plaza) {
    P.shop(0.4, W * 0.42, 3.4, '#5a3e26'); P.door(W * 0.48, 1.6, 2.8, '#4a3020', { frame: '#e6dccb' }); P.shop(W * 0.58, W * 0.38, 3.4, '#5a3e26');
    P.sign(W * 0.46, 3.0, 2.4, 0.55, ROTULOS.hostal, '#1d2b3a', '#ffd27a', { glow: '#ffd27a' });
  } else { P.shop(0.4, W - 0.8, 3.4, '#5a3e26'); }
  return arTex(P);
}
function hotelFacade(W, H, plaza) {
  const P = arCanvas(W, H);
  P.rect(0, 0, W, H, '#f2f2f0'); P.noise(600, 0.03);
  const grey = '#5f646d';
  // paneis grises e fiestras verticais
  const n = Math.max(3, Math.round(W / 2.6)), cw = W / n;
  for (let i = 0; i < n; i++) { const u = i * cw + 0.35; if (plaza && i === 1) continue; P.rect(u, 4.2, cw - 0.7, H - 7.6, grey); for (let f = 0; f < 5; f++) P.win(u + 0.3, 4.7 + f * 3, cw - 1.3, 2.0, { frame: '#e8e8e6', blind: RR(0, 0.3), sill: false }); }
  // faixa branca vertical co nome do hotel (na fachada da praza)
  if (plaza) {
    const u = cw + 0.35, w = cw - 0.7; P.rect(u, 4.2, w, H - 7.6, '#f7f7f5');
    const x = P.x; x.fillStyle = '#4a4f58'; x.textAlign = 'center'; x.textBaseline = 'middle'; const L = ROTULOS.hotel.split(''), step = (H - 8.4) / L.length;
    x.font = `800 ${P.S(Math.min(w * 0.8, step * 0.9))}px "Big Shoulders Display", sans-serif`;
    L.forEach((ch, i) => { x.fillText(ch, P.X(u + w / 2), P.Y(H - 4.2 - (i + 0.5) * step)); P.ex.fillStyle = '#9fd0ff'; P.ex.font = x.font; P.ex.textAlign = 'center'; P.ex.textBaseline = 'middle'; P.ex.fillText(ch, P.X(u + w / 2), P.Y(H - 4.2 - (i + 0.5) * step)); });
  }
  // ático acristalado
  P.rect(0, H - 3.2, W, 3.2, '#dfe3e6'); for (let u = 0.3; u < W - 1; u += 1.6) P.win(u, H - 2.8, 1.3, 2.2, { frame: '#f4f4f2', sill: false, lit: 0.6 });
  // baixo branco con entrada de vidro
  P.rect(0, 0, W, 4.2, '#efeee9');
  if (plaza) { P.shop(W * 0.62, 3.4, 3.2, '#3a3f46', { glow: '#fff1cf' }); P.door(W * 0.4, 1.6, 2.7, '#4a4f58', { frame: '#d8d8d4' }); P.sign(W * 0.36, 3.1, 2.4, 0.5, 'HOTEL', '#efeee9', '#4a4f58'); }
  else { P.win(1.0, 1.0, 1.8, 2.0, { grille: true }); P.shutter(4.0, 3.6, 3.0, '#bfc3c7'); }
  return arTex(P);
}
function phFacadeMesh(g, tex, w, h, x, y, z, ry) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), nightMat(std({ map: tex.t, emissiveMap: tex.e, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.8 }), 0, 1.0));
  m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m); return m;
}

/* ---------- construción ---------- */
function buildPlazaHotels(B, scene) {
  const S = LM.station; if (!S) return;
  inFrame(B, scene, S.ox, S.oz, S.rot, (LB, g) => {
    // ===== Hostal =====
    { const b = PH.hostal, [wx, wz] = S.pt(b.x1, (b.z0 + b.z1) / 2), y0 = terrainH(wx, wz), dx = b.x1 - b.x0, dz = b.z1 - b.z0, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
      const box = boxGeo(dx, b.H + 2, dz, [6, 6]); xform(box, cx, y0 + b.H / 2 - 1, cz); LB.vcol.add(colorize(box, '#efece6'));
      addBoxCol(b.x0, b.z0, b.x1, b.z1, b.H + 2, 'hostal');
      const roof = boxGeo(dx + 0.3, 0.4, dz + 0.3); xform(roof, cx, y0 + b.H + 0.2, cz); LB.flat.add(roof);
      const att = boxGeo(dx - 5, 2.6, dz - 5); xform(att, cx - 1.5, y0 + b.H + 1.5, cz + 1.5); LB.vcol.add(colorize(att, '#f2efe8'));
      phFacadeMesh(g, hostalFacade(dz, b.H, true), dz, b.H, b.x1 + 0.02, y0 + b.H / 2, cz, Math.PI / 2);
      phFacadeMesh(g, hostalFacade(dx, b.H, false), dx, b.H, cx, y0 + b.H / 2, b.z0 - 0.02, Math.PI);
      phFacadeMesh(g, hostalFacade(dx, b.H, false), dx, b.H, cx, y0 + b.H / 2, b.z1 + 0.02, 0);
      phFacadeMesh(g, hostalFacade(dz, b.H, false), dz, b.H, b.x0 - 0.02, y0 + b.H / 2, cz, -Math.PI / 2);
      // esquina redondeada acristalada con bandas rosas
      const cx2 = b.x1 - 0.6, cz2 = b.z0 + 0.6, R = 3.4;
      const gt = (() => { const c = cnv(512, 128), x = c.getContext('2d'); x.fillStyle = '#f4f2ee'; x.fillRect(0, 0, 512, 128); for (let i = 0; i < 8; i++) { const gg = x.createLinearGradient(0, 10, 0, 90); gg.addColorStop(0, '#6f8698'); gg.addColorStop(1, '#2c3a46'); x.fillStyle = gg; x.fillRect(i * 64 + 4, 10, 56, 78); x.fillStyle = '#2f5fb8'; x.fillRect(i * 64 + 4, 92, 56, 22); } return toTex(c); })();
      gt.repeat.set(1, 1);
      for (let f = 0; f < 5; f++) {
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 2.6, 28, 1, true, 0, Math.PI * 1.5), nightMat(std({ map: gt, emissiveMap: gt, emissive: 0xffd9a0, emissiveIntensity: 0, roughness: 0.3, side: THREE.DoubleSide }), 0, 0.3));
        cyl.position.set(cx2, y0 + 4.5 + f * 3 + 1.1, cz2); cyl.rotation.y = 0; g.add(cyl);
        const band = new THREE.CylinderGeometry(R + 0.12, R + 0.12, 0.42, 28); xform(band, cx2, y0 + 4.0 + f * 3 + 0.05, cz2); LB.vcol.add(colorize(band, '#d99aa3'));
      }
      { const top = new THREE.CylinderGeometry(R + 0.2, R + 0.2, 0.5, 28); xform(top, cx2, y0 + b.H - 0.2, cz2); LB.vcol.add(colorize(top, '#e9e4dc')); }
      // toldos vermellos e terraza na rúa lateral
      const awT = textTex(ROTULOS.cafeteria, { w: 512, h: 64, bg: '#b8222a', fg: '#ffffff', size: 40 });
      for (const ax of [b.x0 + 6, b.x0 + 14.5]) {
        const aw = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.08, 2.4), std({ color: 0xc8262e, roughness: 0.8 })); aw.position.set(ax, y0 + 3.3, b.z0 - 1.15); aw.rotation.x = -0.28; aw.castShadow = true; g.add(aw);
        const fr = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 0.4), std({ map: awT, roughness: 0.8 })); fr.position.set(ax, y0 + 2.75, b.z0 - 2.36); fr.rotation.y = Math.PI; g.add(fr);
        for (let i = 0; i < 3; i++) { const tx = ax - 2.4 + i * 2.4, tz = b.z0 - 2.0; const t = new THREE.CylinderGeometry(0.35, 0.35, 0.05, 10); xform(t, tx, y0 + 0.75, tz); LB.metal.add(t); const l = new THREE.CylinderGeometry(0.04, 0.04, 0.75, 6); xform(l, tx, y0 + 0.37, tz); LB.metal.add(l); for (const s of [-1, 1]) { const ch = boxGeo(0.42, 0.06, 0.42); xform(ch, tx + s * 0.6, y0 + 0.45, tz); LB.metal.add(ch); } }
      }
      // rótulo luminoso no alto da esquina
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.1), nightMat(std({ map: textTex(ROTULOS.hostal, { w: 768, h: 140, bg: '#f4f2ee', fg: '#c8262e', size: 104 }), emissive: 0xffffff, emissiveMap: textTex(ROTULOS.hostal, { w: 768, h: 140, bg: '#000000', fg: '#ff5a5a', size: 104 }), side: THREE.DoubleSide }), 0.1, 1.3));
      sg.position.set(b.x1 + 0.05, y0 + b.H + 0.9, cz); sg.rotation.y = Math.PI / 2; g.add(sg);
    }
    // ===== Hotel =====
    { const b = PH.hotel, [wx, wz] = S.pt(b.x1, (b.z0 + b.z1) / 2), y0 = terrainH(wx, wz), dx = b.x1 - b.x0, dz = b.z1 - b.z0, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
      const box = boxGeo(dx, b.H + 2, dz, [6, 6]); xform(box, cx, y0 + b.H / 2 - 1, cz); LB.vcol.add(colorize(box, '#e9e9e6'));
      addBoxCol(b.x0, b.z0, b.x1, b.z1, b.H + 2, 'hotel');
      const roof = boxGeo(dx + 0.3, 0.4, dz + 0.3); xform(roof, cx, y0 + b.H + 0.2, cz); LB.flat.add(roof);
      phFacadeMesh(g, hotelFacade(dz, b.H, true), dz, b.H, b.x1 + 0.02, y0 + b.H / 2, cz, Math.PI / 2);
      phFacadeMesh(g, hotelFacade(dx, b.H, false), dx, b.H, cx, y0 + b.H / 2, b.z1 + 0.02, 0);
      // balcóns semicirculares apilados na esquina
      const glassM = new THREE.MeshStandardMaterial({ color: 0xcfe8f5, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.3, side: THREE.DoubleSide });
      for (let f = 0; f < 5; f++) {
        const y = y0 + 4.2 + f * 3;
        const slab = new THREE.CylinderGeometry(2.4, 2.4, 0.18, 24); xform(slab, b.x1, y, b.z1); LB.vcol.add(colorize(slab, '#f2f2f0'));
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 1.0, 24, 1, true, Math.PI * 0, Math.PI * 1.5), glassM); rail.position.set(b.x1, y + 0.6, b.z1); g.add(rail);
        const top = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.03, 6, 24, Math.PI * 1.5), std({ color: 0x9aa0a6, metalness: 0.8 })); top.rotation.x = Math.PI / 2; top.position.set(b.x1, y + 1.1, b.z1); g.add(top);
      }
      { const strip = boxGeo(0.9, b.H - 4, 0.9); xform(strip, b.x1 - 0.3, y0 + 4 + (b.H - 4) / 2, b.z1 - 0.3); LB.vcol.add(colorize(strip, '#f4f4f2')); }
      // marquesiña da entrada
      const mq = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.15, 3.4), std({ color: 0x4a4f58, roughness: 0.5 })); mq.position.set(b.x1 + 1.2, y0 + 3.1, b.z0 + dz * 0.4 + 0.8); g.add(mq);
    }
  });
}
