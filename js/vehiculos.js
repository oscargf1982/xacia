'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · a Xacia e os vehículos
   O bus e os coches son sólidos para ela: se topan con ela, paran en seco e ninguén sae ferido; se é ela quen vai
   contra eles, non os atravesa. Por riba si se pode pousar: o vehículo lévaa consigo, coa cámara, ata que salte.
   Cada vehículo é unha caixa xirada co perfil do seu teito (capó, cristal, teito), medido no modelo 3D.
   Eixos locais: +z cara a diante, x cara á esquerda.
   ========================================================== */
const VEH = { L: [], v: null, perfil: {} };
const VEH_RAIO = 0.32, VEH_CHANZO = 0.5;      // o que ocupa ela; desnivel que sobe sen saltar
const VEH_N = 24;

/* altura do teito ao longo do vehículo, en metros do mundo: [polo centro, polos lados] */
function vehPerfil(v) {
  if (VEH.perfil[v.type]) return VEH.perfil[v.type];
  const k = v.root.scale.x, hl = v.t.L / 2, corta = malla => {
    const g = malla.geometry, P = g.attributes.position, ix = g.index, n = ix ? ix.count : P.count, H = new Float32Array(VEH_N + 1).fill(0);
    for (let i = 0; i + 2 < n; i += 3) for (let a = 0; a < 3; a++) {
      const p = ix ? ix.getX(i + a) : i + a, q = ix ? ix.getX(i + (a + 1) % 3) : i + (a + 1) % 3, z0 = P.getZ(p) * k, z1 = P.getZ(q) * k, y0 = P.getY(p) * k, y1 = P.getY(q) * k;
      for (let j = 0; j <= VEH_N; j++) { const z = (j / VEH_N * 2 - 1) * hl; if (z < Math.min(z0, z1) - 0.02 || z > Math.max(z0, z1) + 0.02) continue; const y = Math.abs(z1 - z0) < 1e-4 ? Math.max(y0, y1) : lerp(y0, y1, clamp((z - z0) / (z1 - z0), 0, 1)); if (y > H[j]) H[j] = y; }
    }
    H[0] = Math.max(H[0], H[1]); H[VEH_N] = Math.max(H[VEH_N], H[VEH_N - 1]); return H;      // os parachoques non son un chanzo
  };
  const [A, B] = v.body.children.filter(o => o.isMesh).slice(0, 2).map(corta), alto = A.map((h, i) => Math.max(h, B[i]));   // coche: chapa e cristais; bus: casco e aire do teito
  return (VEH.perfil[v.type] = v.type === 'bus' ? [alto, A] : [alto, alto]);
}
/* altura do teito no punto local (lx, lz) */
function vehTeito(v, lx, lz) {
  const H = vehPerfil(v)[Math.abs(lx) < 0.72 ? 0 : 1], f = clamp((lz / v.t.L + 0.5) * VEH_N, 0, VEH_N - 0.001), i = Math.floor(f);
  return v.root.position.y + lerp(H[i], H[i + 1], f - i) + lz * Math.sin(-v.root.rotation.x);
}
const _vl = { x: 0, z: 0 };
function vehLocal(vx, vz, yaw, x, z) { const s = Math.sin(yaw), c = Math.cos(yaw), dx = x - vx, dz = z - vz; _vl.x = dx * c - dz * s; _vl.z = dx * s + dz * c; return _vl; }
function vehMundo(vx, vz, yaw, lx, lz) { const s = Math.sin(yaw), c = Math.cos(yaw); return [vx + lx * c + lz * s, vz - lx * s + lz * c]; }

/* os que ten ao lado, unha vez por fotograma */
function vehPerto(p) { VEH.L.length = 0; for (const v of world.vehicles) if (v.root.visible && Math.abs(v.x - p.x) < 8 && Math.abs(v.z - p.z) < 8) VEH.L.push(v); }
/* teito de vehículo baixo os pés: -1e9 se non hai. `sobe` é o desnivel que se salva sen saltar */
function vehChan(x, z, y, sobe = VEH_CHANZO) {
  let h = -1e9; VEH.v = null;
  for (const v of VEH.L) { const q = vehLocal(v.x, v.z, v.yaw, x, z); if (Math.abs(q.x) > v.t.W / 2 + 0.08 || Math.abs(q.z) > v.t.L / 2 + 0.08) continue; const t = vehTeito(v, q.x, q.z); if (t > h && y >= t - sobe) { h = t; VEH.v = v; } }
  return h;
}
/* ela contra os costados: `q` é o punto ao que quere ir. Se vén polo aire e vai cara ao vehículo, agárrase ao bordo e sobe */
function vehCostado(p, q, y) {
  for (const v of VEH.L) {
    if (y + 1.7 < v.root.position.y + 0.2) continue;
    const { x: lx, z: lz } = vehLocal(v.x, v.z, v.yaw, q.x, q.z), hw = v.t.W / 2 + VEH_RAIO, hl = v.t.L / 2 + VEH_RAIO; if (Math.abs(lx) >= hw || Math.abs(lz) >= hl) continue;
    const cx = clamp(lx, -v.t.W / 2 + 0.35, v.t.W / 2 - 0.35), cz = clamp(lz, -v.t.L / 2 + 0.35, v.t.L / 2 - 0.35), t = vehTeito(v, cx, cz), alto = t - y; if (alto <= VEH_CHANZO) continue;
    if (XA.st === 'onda' && alto < 1.6) continue;                   // a onda pasa por riba dos coches
    const lado = hw - Math.abs(lx) < hl - Math.abs(lz), sx = lado ? Math.sign(lx) || 1 : 0, sz = lado ? 0 : Math.sign(lz) || 1, c = Math.cos(v.yaw), s = Math.sin(v.yaw), nx = sx * c + sz * s, nz = -sx * s + sz * c;
    const vai = (XA.vx - v.vx) * nx + (XA.vz - v.vz) * nz, quere = XV.mag ? XV.x * nx + XV.z * nz : 0;
    if ((XA.st === 'air' || XA.st === 'onda') && alto < 1.9 && (quere < -0.3 || (!XV.mag && vai < -2))) {
      [p.x, p.z] = [q.x, q.z] = vehMundo(v.x, v.z, v.yaw, cx, cz); p.y = t; XA.onda = null; XA.st = 'ground'; XA.glide = XA.salto = false; XA.colaGasta = false; XA.sube = 0.35; XA.vx = v.vx; XA.vz = v.vz; XA.vy = 0; VEH.v = v; return true;
    }
    [q.x, q.z] = vehMundo(v.x, v.z, v.yaw, lado ? sx * hw : lx, lado ? lz : sz * hl);
    if (vai < 0) { XA.vx -= vai * nx; XA.vz -= vai * nz; }
  }
  return false;
}

/* ---------- ir de paseo enriba ---------- */
function vehMonta(v) { XA.vx -= v.vx; XA.vz -= v.vz; XA.monta = { v, x: v.x, z: v.z, yaw: v.yaw }; }         // enriba, as velocidades son respecto do vehículo
function vehBaixa() { const v = XA.monta.v; XA.vx += v.vx; XA.vz += v.vz; XA.monta = null; }                   // ao saltar leva o pulo que traía
/* o que avanzou e xirou o vehículo neste fotograma, avánzao e xírao ela, e a cámara con ela */
function vehLeva(p) {
  const m = XA.monta; if (!m) return; const v = m.v, d = Math.hypot(v.x - m.x, v.z - m.z), l = vehLocal(m.x, m.z, m.yaw, p.x, p.z), lx = l.x, lz = l.z;
  if (XA.st !== 'ground' || !v.root.visible || d > 4 || Math.abs(lx) > v.t.W / 2 + 0.6 || Math.abs(lz) > v.t.L / 2 + 0.6) { XA.monta = null; return; }     // cambiou de sitio por outra cousa (viaxe rápida, escena)
  const g = angDiff(m.yaw, v.yaw), [x, z] = vehMundo(v.x, v.z, v.yaw, lx, lz), y = vehTeito(v, lx, lz), dx = x - p.x, dz = z - p.z, dy = m.y === undefined ? 0 : y - m.y, s = Math.sin(g), c = Math.cos(g), vx = XA.vx;
  p.x = x; p.z = z; p.y += dy; p.yaw += g; camYaw += g; XA.vx = vx * c + XA.vz * s; XA.vz = -vx * s + XA.vz * c; CAM.x += dx; CAM.y += dy; CAM.z += dz;
}
/* no aire, por riba dun vehículo e sen pedir dirección, vai á par del: así se cae enriba aínda que free ou vire */
function vehSegue(p) {
  if (XA.st !== 'air' || XV.mag) return;
  for (const v of VEH.L) { const q = vehLocal(v.x, v.z, v.yaw, p.x, p.z); if (Math.abs(q.x) < v.t.W / 2 + 0.4 && Math.abs(q.z) < v.t.L / 2 + 0.4 && p.y > vehTeito(v, q.x, q.z) - 0.3) { XA.vx = v.vx; XA.vz = v.vz; return; } }
}
/* do teito do bus non se cae andando: para no bordo, e para baixar hai que saltar */
function vehBordo(x, z, y) {
  const v = XA.monta.v; if (v !== BUS.v) return [x, z];
  const q = vehLocal(v.x, v.z, v.yaw, x, z), lx = clamp(q.x, 0.12 - v.t.W / 2, v.t.W / 2 - 0.12), lz = clamp(q.z, 0.12 - v.t.L / 2, y > v.root.position.y + 2.5 ? 2.4 : v.t.L / 2 - 0.12); return lx === q.x && lz === q.z ? [x, z] : vehMundo(v.x, v.z, v.yaw, lx, lz);
}
function vehAnota(p) { const m = XA.monta; if (!m) return; const v = m.v, l = vehLocal(v.x, v.z, v.yaw, p.x, p.z); m.x = v.x; m.z = v.z; m.yaw = v.yaw; m.y = vehTeito(v, l.x, l.z); }
/* con ela enriba, o vehículo agarda mentres se fala ou hai unha escena */
const vehAgarda = v => !!XA.monta && XA.monta.v === v && !!(G.dialog || ESC.on || CINE.on);

/* ---------- eles contra ela ---------- */
/* ¿está á altura de que a leve por diante? */
function vehEstorba(v) { const p = G.player.ped; return G.started && !(XA.monta && XA.monta.v === v) && p.y < v.y + (v.type === 'bus' ? 2.4 : 1) && p.y + 1.7 > v.y + 0.2; }
const vehDentro = (v, x, z, yaw, p) => { const q = vehLocal(x, z, yaw, p.x, p.z); return Math.min(v.t.W / 2 + VEH_RAIO + 0.03 - Math.abs(q.x), v.t.L / 2 + VEH_RAIO + 0.03 - Math.abs(q.z)); };
/* ¿o paso que acaba de dar o vehículo métese nela? */
function vehTopa(v, x0, z0, yaw0) {
  const p = G.player.ped; if (Math.abs(v.x - p.x) > 7 || Math.abs(v.z - p.z) > 7 || !vehEstorba(v)) return false;
  const d = vehDentro(v, v.x, v.z, v.yaw, p); if (d <= 0 || d <= vehDentro(v, x0, z0, yaw0, p) + 1e-4) return false;
  if (v.speed > 1.5 && !(v.topou > G.t)) { G.sfx.thud(0.3, v); G.sfx.horn(v, 0.5); } v.topou = G.t + 2; v.xaPara = G.t; return true;
}
/* quen está parado por ela, ou detrás de quen o está, non pode impacientarse e atravesar */
const vehPorEla = v => G.t - (v.xaPara ?? -9) < 0.4;

/* ---------- prazas de aparcamento: ningún coche enriba dunha beirarrúa nin metido nunha casa ----------
   Repásanse unha vez, coa vila xa feita. A que pisa córrese ata metro e medio; se nin así cabe, quítase. Fóra tamén as das
   franxas do mapa que se debuxan como beirarrúa (`tira`) e as que saen do seu aparcamento (`area`). Non gasta R(). */
function prazasRepasa() {
  estPrazas();
  const pisa = (x, z, yaw) => {
    const s = Math.sin(yaw), c = Math.cos(yaw);
    for (const a of [-2.1, -1.05, 0, 1.05, 2.1]) for (const b of [-0.85, 0, 0.85]) {
      const px = x + s * a + c * b, pz = z + c * a - s * b;
      if (groundH(px, pz) - terrainH(px, pz) > 0.12) return true;
      for (const q of xaNear(px, pz, 0.3)) if (inPoly(px, pz, q.poly)) return true;
    }
    return false;
  };
  G.parking = G.parking.filter(p => {
    if (p.tira) return false;
    if (!pisa(p.x, p.z, p.yaw)) return true;
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw);
    for (let d = 0.3; d <= 1.5; d += 0.3) for (const [a, b] of [[d, 0], [-d, 0], [0, d], [0, -d]]) {
      const x = p.x + s * a + c * b, z = p.z + c * a - s * b;
      if ((!p.area || inPoly(x, z, p.area)) && !pisa(x, z, p.yaw) && !G.parking.some(o => o !== p && Math.hypot(o.x - x, o.z - z) < 2.3)) { p.x = x; p.z = z; return true; }
    }
    return false;
  });
}
