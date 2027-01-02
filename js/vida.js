'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · bichos da vila e do río
   Pombas nas prazas, patos no Cabe, andoriñas de día e morcegos
   de noite, gatos, bolboretas, vagalumes e as pingotas: gotas
   vivas que recoñecen á Xacia e van con ela. Todos reaccionan.
   ========================================================== */
const VIDA = { on: false, U: { uAla: { value: 0 } } };
const vRnd = (a, b) => a + Math.random() * (b - a);
/* xeometría por pezas: [xeometría, cor, tipo de peza] · peza: 0 corpo, 1,xx á (xx = medio ancho do corpo, para pregala contra o flanco), 2 pata */
function vXeo(pezas) {
  const g = mergeGeos(pezas.map(([q, c]) => colorize(q.index ? q : q, c))), a = []; for (const [q, , t = 0] of pezas) for (let i = 0; i < q.attributes.position.count; i++) a.push(t);
  g.setAttribute('aPeza', new THREE.Float32BufferAttribute(a, 1)); return g;
}
const vBola = (r, x, y, z, sx = 1, sy = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, 9, 7); g.scale(sx, sy, sz); g.translate(x, y, z); return g; };
const vCono = (r, h, x, y, z, rx) => { const g = new THREE.ConeGeometry(r, h, 6); g.rotateX(rx); g.translate(x, y, z); return g; };
function vAla(lado, larga, fonda, y, z) { // á en dous tramos, aberta ao longo de x
  const V = [[0.02, fonda * 0.5], [0.02, -fonda * 0.5], [larga * 0.5, fonda * 0.55], [larga * 0.5, -fonda * 0.4], [larga, fonda * 0.1], [larga, -fonda * 0.25]], p = [], n = [], u = [], I = [];
  for (const [a, b] of V) { p.push(lado * a, y, z + b); n.push(0, 1, 0); u.push(0, 0); } for (const [a, b, c] of [[0, 1, 2], [1, 3, 2], [2, 3, 4], [3, 5, 4]]) I.push(a, lado > 0 ? c : b, lado > 0 ? b : c);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(I); return g;
}
/* unha especie = unha soa malla instanciada; aMov = (ángulo da á ou da pata, apertura das ás) */
class Bando {
  constructor(scene, geo, n, { mat, sombra = false } = {}) {
    this.mov = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); this.mov.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aMov', this.mov);
    this.m = new THREE.InstancedMesh(geo, mat || Bando.mat(), n); this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.m.frustumCulled = false; this.m.castShadow = sombra; this.m.receiveShadow = true; this.m.userData.vivo = true; this.m.visible = false; scene.add(this.m); this.o = new THREE.Object3D(); this.o.rotation.order = 'YXZ'; this.n = n;
    const br = new THREE.Color(0xffffff); for (let i = 0; i < n; i++) this.m.setColorAt(i, br);   // todas con cor: comparten material e sombreador
  }
  static mat() {
    return Bando._m || (Bando._m = parcheMaterial(std({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide, envMapIntensity: 0.35 }), 'bicho', sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPeza; attribute vec2 aMov;').replace('#include <begin_vertex>', `#include <begin_vertex>
if (aPeza > .5 && aPeza < 1.5) { float s = abs(position.x), sg = sign(position.x); float ab = aMov.y; vec3 fora = vec3(sg * s * cos(aMov.x * .8), position.y + s * sin(aMov.x), position.z), preg = vec3(sg * (fract(aPeza) + .004 - s * .06), position.y - .01 + position.z * .45 - s * .06, position.z * .25 + .06 - s * .62); transformed = mix(preg, fora, ab); }
if (aPeza > 1.5) { float f = aMov.x * (position.z > 0. ? 1. : -1.) * (position.x > 0. ? 1. : -1.); transformed.z += sin(f) * max(0., .2 - position.y) * .9; }`);
    }));
  }
  pon(i, x, y, z, yaw, s, ang = 0, ab = 0, rx = 0, rz = 0) { const o = this.o; o.position.set(x, y, z); o.rotation.set(rx, yaw, rz); o.scale.setScalar(s); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix); this.mov.array[i * 2] = ang; this.mov.array[i * 2 + 1] = ab; }
  listo() { this.m.instanceMatrix.needsUpdate = true; this.mov.needsUpdate = true; }
}
const vLibre = (x, z, y) => !xaDentro(x, z, y + 0.3) && !G.colGrid.query(x, z, 0.3, []).some(o => !o.off && o.base <= y + 0.3 && o.base + o.h > y + 0.3 && (o.k === 'c' ? Math.hypot(x - o.x, z - o.z) < o.r + 0.2 : o.k === 'b' ? x > o.x0 - 0.2 && x < o.x1 + 0.2 && z > o.z0 - 0.2 && z < o.z1 + 0.2 : (() => { const [a, b] = obbLocal(o, x, z); return Math.abs(a) < o.hx + 0.2 && Math.abs(b) < o.hz + 0.2; })()));
const vVoz = (k, p, v) => { if (G.sfx.voz) G.sfx.voz(k, p, v); };

function initVida(scene) {
  const f = Q === 'high' ? 1 : Q === 'med' ? 0.7 : 0.45, n = v => Math.max(2, Math.round(v * f));
  const ave = (corpo, cab, bico, ala, L, fa) => [[vBola(0.09, 0, 0.12, 0, 0.85, 0.85, 1.7), corpo], [vBola(0.05, 0, 0.22, 0.14), cab], [vCono(0.018, 0.05, 0, 0.215, 0.2, Math.PI / 2), bico], [xform(boxGeo(0.08, 0.012, 0.14), 0, 0.12, -0.19), ala], [xform(boxGeo(0.01, 0.07, 0.012), 0.025, 0.03, 0.01), bico], [xform(boxGeo(0.01, 0.07, 0.012), -0.025, 0.03, 0.01), bico], [vAla(1, L, fa, 0.13, 0), ala, 1.08], [vAla(-1, L, fa, 0.13, 0), ala, 1.08]];
  // pombas
  VIDA.pomba = { b: new Bando(scene, vXeo(ave('#8f98a6', '#4b5a68', '#b86a5a', '#aab2bd', 0.32, 0.16)), n(36), { sombra: Q === 'high' }), L: [] };
  const pts = FT_DESTS.filter((d, i) => [0, 1, 3, 5, 7].includes(i)).map(d => ({ x: d.x + Math.sin(d.yaw) * 9, z: d.z + Math.cos(d.yaw) * 9 })); if (G.parkCenter) pts.push({ x: G.parkCenter.x - 11, z: G.parkCenter.z + 18 });
  VIDA.prazas = pts;
  for (let i = 0; i < VIDA.pomba.b.n; i++) VIDA.pomba.L.push({ x: 0, y: -50, z: 0, yaw: vRnd(0, 6), t: vRnd(0, 3), st: 'chan', f: vRnd(0, 6), bebe: vRnd(0, 6) });
  // patos: cabeza verde, corpo pardo; os pequenos son parrulos que seguen á nai
  const pato = (corpo, cab, ala, cu) => vXeo([[vBola(0.17, 0, 0.07, 0, 0.85, 0.7, 1.7), corpo], [vBola(0.1, 0, 0.12, -0.2, 0.7, 0.6, 1.3), cu], [vCono(0.05, 0.18, 0, 0.2, 0.2, 0.3), cab === '#1f5a3a' ? '#e8e2d2' : cab], [vBola(0.075, 0, 0.32, 0.24), cab], [xform(boxGeo(0.055, 0.02, 0.1), 0, 0.3, 0.34), '#d8a024'], [vBola(0.012, 0.06, 0.34, 0.275), '#101010'], [vBola(0.012, -0.06, 0.34, 0.275), '#101010'], [vAla(1, 0.42, 0.22, 0.13, 0), ala, 1.135], [vAla(-1, 0.42, 0.22, 0.13, 0), ala, 1.135]]);
  VIDA.pato = { b: new Bando(scene, pato('#9a9284', '#1f5a3a', '#6b6355', '#3a352c'), n(24)), b2: new Bando(scene, pato('#a88d66', '#a08660', '#7d6848', '#6b5638'), n(24)), L: [] };
  { const c = new THREE.Color(); for (let i = 0; i < VIDA.pato.b.n; i++) { const g = Math.floor(i / 6), k = i % 6, cria = k > 1 && g % 2 === 0; VIDA.pato.L.push({ g, k, cria, s: cria ? 0.48 : vRnd(0.95, 1.1), x: 0, y: XA_AUGA, z: 0, vx: 0, vz: 0, vy: 0, yaw: 0, st: 'boia', f: vRnd(0, 6), t: 0, ox: cria ? -0.7 * (k - 1) - 0.3 : vRnd(-2.5, 2.5), oz: cria ? vRnd(-0.3, 0.3) : vRnd(-1.8, 1.8), novo: true }); VIDA.pato.b2.m.setColorAt(i, cria ? c.setRGB(1.75, 1.7, 0.8) : c.setRGB(1, 1, 1)); VIDA.pato.L[i].B = k === 0 ? VIDA.pato.b : k === 1 || cria ? VIDA.pato.b2 : k % 2 ? VIDA.pato.b2 : VIDA.pato.b; for (const X of [VIDA.pato.b, VIDA.pato.b2]) if (X !== VIDA.pato.L[i].B) X.pon(i, 0, -90, 0, 0, 0.001); } }
  VIDA.familias = Array.from({ length: Math.ceil(VIDA.pato.b.n / 6) }, () => ({ s: 0, base: null, dir: Math.random() < 0.5 ? 1 : -1, lat: vRnd(-0.7, 0.7) }));
  // andoriñas (de día) e morcegos (de noite): a mesma silueta de ás longas
  VIDA.ceo = { b: new Bando(scene, vXeo([[vBola(0.05, 0, 0, 0, 0.8, 0.7, 2.2), '#1c2433'], [vAla(1, 0.3, 0.11, 0, 0), '#1c2433', 1], [vAla(-1, 0.3, 0.11, 0, 0), '#1c2433', 1], [xform(boxGeo(0.012, 0.01, 0.16), 0.03, 0, -0.16, 0.25), '#1c2433'], [xform(boxGeo(0.012, 0.01, 0.16), -0.03, 0, -0.16, -0.25), '#1c2433']]), n(26)), L: [] };
  for (let i = 0; i < VIDA.ceo.b.n; i++) VIDA.ceo.L.push({ r: vRnd(14, 46), w: vRnd(0.16, 0.3) * (i % 2 ? 1 : -1), a: vRnd(0, 6.3), h: vRnd(0, 9), f: vRnd(0, 6), cx: vRnd(-22, 22), cz: vRnd(-22, 22) });
  VIDA.ceo.x = VIDA.ceo.z = 1e9; VIDA.ceo.y = 30;
  // gatos
  const pata = (x, z) => [xform(new THREE.CylinderGeometry(0.03, 0.02, 0.24, 6), x, 0.12, z), '#ffffff', 2];
  VIDA.gato = { b: new Bando(scene, vXeo([[vBola(0.1, 0, 0.24, 0, 0.78, 0.86, 1.9), '#ffffff'], [vBola(0.06, 0, 0.29, 0.15, 0.9, 1, 1.2), '#ffffff'], [vBola(0.075, 0, 0.35, 0.2, 1, 0.92, 0.95), '#ffffff'], [vCono(0.028, 0.07, 0.04, 0.43, 0.19, 0), '#d9b8a8'], [vCono(0.028, 0.07, -0.04, 0.43, 0.19, 0), '#d9b8a8'], [vBola(0.015, 0.03, 0.365, 0.264, 0.7, 1.2, 0.6), '#5f8f2a'], [vBola(0.015, -0.03, 0.365, 0.264, 0.7, 1.2, 0.6), '#5f8f2a'], [vBola(0.018, 0, 0.335, 0.27), '#f0c8c0'], [xform(new THREE.CylinderGeometry(0.014, 0.02, 0.24, 6), 0, 0.33, -0.25, 0, -0.75), '#ffffff'], [xform(new THREE.CylinderGeometry(0.01, 0.014, 0.14, 6), 0, 0.47, -0.315, 0, 0.15), '#ffffff'], pata(0.04, 0.11), pata(-0.04, 0.11), pata(0.04, -0.11), pata(-0.04, -0.11)]), 6, { sombra: Q !== 'low' }), L: [] };
  { const cs = [0xd98a3a, 0x33302e, 0xe8e2d8, 0x8a8278, 0xb8783a, 0x4a4440], c = new THREE.Color(); for (let i = 0; i < 6; i++) { VIDA.gato.L.push({ x: 1e9, y: 0, z: 0, yaw: 0, st: 'senta', t: 0, f: 0, v: 0, mel: 0 }); VIDA.gato.b.m.setColorAt(i, c.setHex(cs[i])); } }
  // bolboretas de día, vagalumes de noite
  VIDA.bol = { b: new Bando(scene, vXeo([[vBola(0.012, 0, 0, 0, 1, 1, 3.4), '#2a2018'], [vAla(1, 0.085, 0.11, 0, 0), '#ffffff', 1], [vAla(-1, 0.085, 0.11, 0, 0), '#ffffff', 1]]), n(18)), L: [] };
  { const cs = [0xf3ead0, 0xe8b83a, 0xd8702a, 0x7fb4e0], c = new THREE.Color(); for (let i = 0; i < VIDA.bol.b.n; i++) { VIDA.bol.L.push({ x: 1e9, y: 0, z: 0, f: vRnd(0, 99), t: 0, yaw: 0, vx: 0, vz: 0 }); VIDA.bol.b.m.setColorAt(i, c.setHex(cs[i % 4])); } }
  const nv = n(46), vg = new THREE.PlaneGeometry(0.16, 0.16);
  VIDA.vaga = { m: new THREE.InstancedMesh(vg, new THREE.MeshBasicMaterial({ map: world.smoke.tex, color: 0xd8ff7a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), nv), L: Array.from({ length: nv }, () => ({ x: 1e9, y: 0, z: 0, f: vRnd(0, 60), h: 0 })), o: new THREE.Object3D() };
  VIDA.vaga.m.frustumCulled = false; VIDA.vaga.m.visible = false; VIDA.vaga.m.userData.vivo = true; VIDA.vaga.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(VIDA.vaga.m);
  // pingotas: gotas de auga con ollos
  const gota = new THREE.SphereGeometry(0.17, 14, 11); { const p = gota.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 0.17, k = y > 0.2 ? 1 - ((y - 0.2) / 0.8) ** 1.3 * 0.55 : 1; p.setXYZ(i, p.getX(i) * k, 0.16 + (y > 0.2 ? 0.17 * (0.2 + (y - 0.2) * 1.7) : 0.17 * y), p.getZ(i) * k); } gota.computeVertexNormals(); }
  const pm = VIDA.pm = parcheMaterial(std({ vertexColors: true, roughness: 0.12, envMapIntensity: 0.8, emissive: 0x1f8f92, emissiveIntensity: 0.25 }), 'pingota', sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPeza; attribute vec2 aMov;'); });
  VIDA.ping = { b: new Bando(scene, vXeo([[gota, '#5fd0d2'], [vBola(0.03, 0.055, 0.2, 0.15, 1, 1.25, 0.6), '#0c2226'], [vBola(0.03, -0.055, 0.2, 0.15, 1, 1.25, 0.6), '#0c2226'], [vBola(0.01, 0.063, 0.215, 0.168), '#ffffff'], [vBola(0.01, -0.047, 0.215, 0.168), '#ffffff']]), 9, { mat: pm }), L: [] };
  for (let i = 0; i < 9; i++) VIDA.ping.L.push({ x: 1e9, y: 0, z: 0, yaw: 0, st: 'agocha', t: vRnd(0, 4), f: vRnd(0, 6), s: 0, vy: 0, a: i / 9 * 6.28 });
  // capítulo 1: as cinco primeiras acompañan á Xacia; cada unha leva o seu halo, que só se ve cando esperta
  VIDA.forzas = Array.from({ length: 5 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: world.smoke.tex, color: 0x6ff4ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.visible = false; scene.add(s); return { s, k: 0, pulo: 0, x: 0, y: 0, z: 0, posta: false }; });
  initAves(scene); initFauna(scene); VIDA.on = true;
}

/* ---------- comportamento ---------- */
function vPombas(dt, me, v) {
  const P = VIDA.pomba; let pr = null, d = 95; for (const q of VIDA.prazas) { const e = Math.hypot(q.x - me.x, q.z - me.z); if (e < d) { d = e; pr = q; } }
  const activa = pr && G.night < 0.7 && TEMPO.chu < 0.5; P.b.m.visible = !!activa; if (!activa) { P.pr = null; return; }
  if (P.pr !== pr) { P.pr = pr; for (const p of P.L) { let k = 0; do { p.x = pr.x + vRnd(-9, 9); p.z = pr.z + vRnd(-9, 9); } while (++k < 14 && (!vLibre(p.x, p.z, groundH(p.x, p.z)) || inRoad(p.x, p.z, 0.5) || Math.hypot(p.x - me.x, p.z - me.z) < 5)); p.y = groundH(p.x, p.z); p.st = 'chan'; } }
  let susto = 0; P.sus = Math.max(0, (P.sus || 0) - dt * 1.2);
  P.L.forEach((p, i) => {
    const dx = p.x - me.x, dz = p.z - me.z, l = Math.hypot(dx, dz); p.f += dt; p.t -= dt;
    if (p.st === 'chan') {
      if (l < 1.6 + v * 0.55 && Math.abs(me.y - p.y) < 4 && v > 1.2) {   // marcha voando cara a outro punto da praza
        let k = 0, tx, tz; do { const a = Math.atan2(dx, dz) + vRnd(-1.1, 1.1), r = vRnd(9, 19); tx = p.x + Math.sin(a) * r; tz = p.z + Math.cos(a) * r; } while (++k < 10 && (!vLibre(tx, tz, groundH(tx, tz)) || riverDist(tx, tz) < RIVER_HW || Math.hypot(tx - P.pr.x, tz - P.pr.z) > 26));
        if (k >= 10) { tx = P.pr.x + vRnd(-4, 4); tz = P.pr.z + vRnd(-4, 4); }
        Object.assign(p, { st: 'voa', x0: p.x, y0: p.y, z0: p.z, tx, tz, ty: groundH(tx, tz), u: 0, dur: vRnd(2.2, 3.4), alt: vRnd(5, 9) }); susto++; P.sus = Math.min(8, (P.sus || 0) + 1); if (P.sus > 3) segCriatura('pomba'); return;
      }
      if (p.t < 0) { p.t = vRnd(0.6, 2.6); p.anda = Math.random() < 0.55; p.yaw += vRnd(-1.4, 1.4); if (Math.hypot(p.x - P.pr.x, p.z - P.pr.z) > 11) p.yaw = Math.atan2(P.pr.x - p.x, P.pr.z - p.z) + vRnd(-0.5, 0.5); }
      let ang = 0; if (p.anda) { const nx = p.x + Math.sin(p.yaw) * dt * 0.55, nz = p.z + Math.cos(p.yaw) * dt * 0.55; if (vLibre(nx, nz, p.y)) { p.x = nx; p.z = nz; p.y = groundH(nx, nz); } else p.yaw += 2; } else ang = Math.max(0, Math.sin(p.f * 7)) * 0.55;   // peteira no chan
      P.b.pon(i, p.x, p.y, p.z, p.yaw, 1.05, 0, 0, ang);
    } else {
      p.u += dt / p.dur; const u = Math.min(1, p.u), e = u * u * (3 - 2 * u), x = lerp(p.x0, p.tx, e), z = lerp(p.z0, p.tz, e), y = lerp(p.y0, p.ty, e) + Math.sin(Math.PI * u) * p.alt; p.yaw = Math.atan2(p.tx - p.x0, p.tz - p.z0); p.x = x; p.y = y; p.z = z;
      P.b.pon(i, x, y, z, p.yaw, 1.05, Math.sin(p.f * (u < 0.7 ? 34 : 22)) * 1.0, u > 0.97 ? 0 : 1, -Math.cos(Math.PI * u) * 0.5); if (u >= 1) { p.st = 'chan'; p.t = vRnd(0.5, 2); p.y = p.ty; }
    }
  });
  P.b.listo(); if (susto && !(VIDA.sT > G.t)) { VIDA.sT = G.t + 0.35; vVoz('aleteo', me, Math.min(1, susto / 5 + 0.3)); }
}
function vPatos(dt, me, v) {
  const P = VIDA.pato, preto = riverDist(me.x, me.z) < 85; P.b.m.visible = P.b2.m.visible = preto; if (!preto) return;
  const s0 = rioS(me.x, me.z), fin = RIO.cum[RIO.cum.length - 1];
  VIDA.familias.forEach((F, k) => {
    if (F.base === null || Math.abs(F.base - s0) > 100) { F.base = clamp(s0 + (k + 0.5 - VIDA.familias.length / 2) * 34 + 9, RIO.cum[0] + 5, fin - 5); { const d = F.base - PRESA.s; if (Math.abs(d) < 19) F.base = PRESA.s + (d < 0 ? -19 : 19); } F.s = F.base; F.novo = true; }
    F.s += F.dir * dt * 0.45; if (Math.abs(F.s - F.base) > 11) F.dir = Math.sign(F.base - F.s); F.q = rioPunto(F.s); const w = Math.max(1, F.q.w - 4.5); F.x = F.q.x - F.q.tz * F.lat * w; F.z = F.q.z + F.q.tx * F.lat * w; F.medo = Math.max(0, (F.medo || 0) - dt);
  });
  const auga = (x, z) => riverDist(x, z) < RIVER_HW - 2.2 && !bridgeAt(x, z) && presaY(x, z, 1) === null;
  P.L.forEach((p, i) => {
    const F = VIDA.familias[p.g], q = F.q; p.f += dt; const tx = F.x + (q.tx * p.ox) * F.dir - q.tz * p.oz, tz = F.z + (q.tz * p.ox) * F.dir + q.tx * p.oz;
    if (p.novo || F.novo) { p.x = tx; p.z = tz; p.y = augaY(p.x, p.z); p.vx = p.vz = 0; p.st = 'boia'; p.novo = false; p.yaw = Math.atan2(q.tx * F.dir, q.tz * F.dir); }
    const dx = p.x - me.x, dz = p.z - me.z, l = Math.hypot(dx, dz) || 1, dy = Math.abs(me.y - p.y);
    if (p.st === 'boia') {
      if (l < 3 && dy < 1.5 && v < 4 && XA.agua) segCriatura('pato');
      if (!p.cria && l < 2 + v * 0.35 && dy < 5 && v > 4.5) {   // sobresalto: voo curto a ras de auga
        const sg = Math.sign(dx * q.tx + dz * q.tz) || 1, r = rioPunto(clamp(rioS(p.x, p.z) + sg * vRnd(13, 22), RIO.cum[0] + 2, fin - 2)), k = vRnd(-0.5, 0.5) * (r.w - 5); let X = r.x - r.tz * k, Z = r.z + r.tx * k; if (!auga(X, Z)) { X = F.x; Z = F.z; }
        Object.assign(p, { st: 'voa', x0: p.x, z0: p.z, tx: X, tz: Z, u: 0, dur: vRnd(1.9, 2.6) }); F.medo = 6; if (!(VIDA.cT > G.t)) { VIDA.cT = G.t + 0.7; vVoz('cua', p, 1); } xaSplash({ x: p.x, z: p.z }, 4); return;
      }
      let ax = (tx - p.x) * 0.5, az = (tz - p.z) * 0.5; const la = Math.hypot(ax, az), mx = F.medo > 0 ? 1.4 : 0.8; if (la > mx) { ax *= mx / la; az *= mx / la; }
      const R0 = 3 + v * 0.5; if (l < R0 && dy < 4) { const k = (1 - l / R0) * 3.2; ax += dx / l * k; az += dz / l * k; }
      p.vx = lerp(p.vx, ax, Math.min(1, dt * 1.8)); p.vz = lerp(p.vz, az, Math.min(1, dt * 1.8)); const nx = p.x + p.vx * dt, nz = p.z + p.vz * dt; if (riverDist(nx, nz) < RIVER_HW - 1.8) { p.x = nx; p.z = nz; } else { const r = riverNear(nx, nz), e = Math.hypot(r.px - nx, r.pz - nz) || 1; p.x += (r.px - nx) / e * dt; p.z += (r.pz - nz) / e * dt; }
      const sp = Math.hypot(p.vx, p.vz); if (sp > 0.12) p.yaw += angDiff(p.yaw, Math.atan2(p.vx, p.vz)) * Math.min(1, dt * 4);
      // de cando en vez mete a cabeza na auga
      const m = !p.cria && sp < 0.7 && Math.sin(p.f * 0.35 + i) > 0.93 ? 1 : 0; p.m = lerp(p.m || 0, m, Math.min(1, dt * 3));
      p.B.pon(i, p.x, augaY(p.x, p.z) + Math.sin(p.f * 2) * 0.015 - 0.03 * p.s - p.m * 0.06, p.z, p.yaw + Math.sin(p.f * 5) * 0.04 * Math.min(1, sp), p.s, 0, 0, p.m * 1.15);
      if (!p.cria && l < 26 && Math.random() < dt * 0.025) vVoz('cua', p, 0.5);
    } else {
      p.u += dt / p.dur; const u = Math.min(1, p.u); p.x = lerp(p.x0, p.tx, u); p.z = lerp(p.z0, p.tz, u); p.y = augaY(p.x, p.z) + Math.sin(Math.PI * u) * 2.2; p.yaw = Math.atan2(p.tx - p.x0, p.tz - p.z0);
      p.B.pon(i, p.x, p.y, p.z, p.yaw, p.s, Math.sin(p.f * 26) * 0.9, u < 0.96 ? 1 : 0, -Math.cos(Math.PI * u) * 0.35); if (u >= 1) { p.st = 'boia'; p.vx = p.vz = 0; xaSplash({ x: p.x, z: p.z }, 3); }
    }
  });
  for (const F of VIDA.familias) F.novo = false; P.b.listo(); P.b2.listo();
}
function vCeo(dt, me) {
  const P = VIDA.ceo, noite = G.night > 0.55, ve = TEMPO.chu < 0.3; P.b.m.visible = ve; if (!ve) return;
  if (Math.hypot(me.x - P.x, me.z - P.z) > 90) { P.x = me.x; P.z = me.z; P.salto = true; }
  P.x = lerp(P.x, me.x, dt * 0.12); P.z = lerp(P.z, me.z, dt * 0.12);
  P.tt = (P.tt || 0) - dt; if (P.tt <= 0) { P.tt = 0.5; let h = groundH(P.x, P.z); for (const b of xaNear(P.x, P.z, 60)) if (Number.isFinite(b._top)) h = Math.max(h, b._top + (b.rise || 0)); P.ay = Math.min(h, me.y + 26) + (noite ? 5 : 9); } P.y = P.salto ? P.ay : lerp(P.y, P.ay, dt * 0.6); P.salto = false;
  P.L.forEach((p, i) => {
    p.f += dt; p.a += p.w * dt * (noite ? 1.7 : 1.25); const e = Math.sin(p.f * 0.7 + i) * 0.5, r = p.r * (0.75 + 0.25 * Math.sin(p.f * 0.37 + i * 2)), an = p.a + e * 0.6, x = P.x + p.cx + Math.cos(an) * r, z = P.z + p.cz + Math.sin(an) * r, y = P.y + p.h + Math.sin(p.f * 1.1 + i) * 2.2 + (noite ? Math.sin(p.f * 6 + i) * 0.35 : 0);
    if (p.px !== undefined && dt > 0) { const hx = x - p.px, hz = z - p.pz, l = Math.hypot(hx, hz) || 1, yaw = Math.atan2(hx, hz), bate = noite ? 1 : Math.sin(p.f * 1.3 + i * 1.7) > -0.1 ? 1 : 0.12; P.b.pon(i, x, y, z, yaw, noite ? 1.25 : 1.5, Math.sin(p.f * (noite ? 26 : 20)) * 0.9 * bate, 1, -Math.atan2(y - p.py, l) * 0.7, clamp(angDiff(p.yw || yaw, yaw) / dt * -0.25, -0.9, 0.9)); p.yw = yaw; }
    p.px = x; p.py = y; p.pz = z;
  }); P.b.listo();
}
function vGatos(dt, me, v) {
  const P = VIDA.gato; P.b.m.visible = true;
  P.L.forEach((p, i) => {
    const dx = p.x - me.x, dz = p.z - me.z, l = Math.hypot(dx, dz); p.f += dt; p.t -= dt;
    if (l > 110) { // aparece noutro recuncho, lonxe da vista: beirarrúas do barrio
      p.busca = (p.busca || 0) - dt; if (p.busca > 0) return; p.busca = 0.4 + i * 0.07; const a = vRnd(0, 6.28), r = vRnd(38, 80), x = me.x + Math.sin(a) * r, z = me.z + Math.cos(a) * r; if (!isUrban(x, z) || inRoad(x, z, 0.6) || riverDist(x, z) < RIVER_HW + 2 || bridgeAt(x, z)) return; const y = groundH(x, z); if (!vLibre(x, z, y)) return;
      Object.assign(p, { x, y, z, yaw: vRnd(0, 6.28), st: 'senta', t: vRnd(2, 6), mel: 0 }); return;
    }
    const alto = Math.abs(me.y - p.y); let obx = null, vel = 0;
    if (l < 7 && v > 5 && alto < 2.5) { p.st = 'foxe'; p.t = vRnd(1.2, 2); if (!p.asust) { p.asust = 1; vVoz('miau', p, 0.8); } }
    else if (p.st !== 'foxe' && l < 6.5 && v < 2.6 && alto < 1.2 && TEMPO.chu < 0.6) { p.st = 'segue'; p.t = 1; }
    if (p.st === 'foxe') { obx = Math.atan2(dx, dz); vel = 6.2; if (p.t < 0) { p.st = 'senta'; p.t = vRnd(2, 5); p.asust = 0; } }
    else if (p.st === 'segue') { obx = Math.atan2(-dx, -dz); vel = l > 1.15 ? Math.min(1.7, l * 0.7) : 0; if (vel === 0) { p.mel += dt; if (p.mel > 1.4 && !(p.mt > G.t)) { p.mt = G.t + vRnd(6, 11); segCriatura('gato'); vVoz(p.voz = Math.random() < 0.5 ? 'ronron' : 'miau', p, 0.8); } } if (p.t < 0) p.st = 'senta'; }
    else if (p.t < 0) { p.anda = !p.anda; p.t = p.anda ? vRnd(1.5, 4) : vRnd(3, 9); p.rumbo = vRnd(0, 6.28); }
    if (p.st === 'senta' && p.anda) { obx = p.rumbo; vel = 0.8; }
    if (obx !== null) p.yaw += angDiff(p.yaw, obx) * Math.min(1, dt * (p.st === 'foxe' ? 12 : 4));
    p.v = lerp(p.v, vel, Math.min(1, dt * 6));
    if (p.v > 0.05) { let ok = false; for (const g of [0, 0.7, -0.7, 1.5, -1.5]) { const a = p.yaw + g, nx = p.x + Math.sin(a) * p.v * dt, nz = p.z + Math.cos(a) * p.v * dt, px = p.x + Math.sin(a) * 0.35, pz = p.z + Math.cos(a) * 0.35; if (vLibre(px, pz, p.y) && riverDist(nx, nz) > RIVER_HW + 0.8 && Math.abs(groundH(nx, nz) - p.y) < 0.6 && (p.st === 'foxe' || !inRoad(px, pz, 0))) { p.x = nx; p.z = nz; p.y = groundH(nx, nz); if (g) p.yaw = a; ok = true; break; } } if (!ok) { p.v = 0; if (p.anda) p.rumbo += 2.4; } }
    p.pas = (p.pas || 0) + p.v * dt * 13; const senta = p.v < 0.1; p.se = lerp(p.se || 0, senta && p.st !== 'segue' ? 1 : 0, Math.min(1, dt * 4));
    P.b.pon(i, p.x, p.y - p.se * 0.135, p.z, p.yaw, 1.05, senta ? 0 : Math.sin(p.pas) * 0.9, 0, 0, p.st === 'segue' && senta ? Math.sin(p.f * 3) * 0.08 : 0);
  }); P.b.listo();
}
function vInsectos(dt, me) {
  const P = VIDA.bol, W = VIDA.vaga, dia = G.night < 0.35 && TEMPO.chu < 0.15 && TEMPO.neb < 0.7, noite = G.night > 0.55 && TEMPO.chu < 0.4, verde = (x, z) => ehHerba(x, z);
  P.b.m.visible = dia; W.m.visible = noite;
  const novo = (p, r0, r1) => { if (p.bt > G.t) return false; p.bt = G.t + 0.3 + Math.random() * 0.5; const a = vRnd(0, 6.28), r = vRnd(r0, r1), x = me.x + Math.sin(a) * r, z = me.z + Math.cos(a) * r; if (!verde(x, z)) return false; p.x = x; p.z = z; p.h = vRnd(0.4, 1.5); p.y = groundH(x, z) + p.h; return true; };
  if (dia) { P.L.forEach((p, i) => {
    p.f += dt; const l = Math.hypot(p.x - me.x, p.z - me.z); if (l > 26 && !novo(p, 5, 22)) { P.b.pon(i, 0, -90, 0, 0, 0.001); return; }
    p.t -= dt; if (p.t < 0) { p.t = vRnd(0.5, 1.6); const a = vRnd(0, 6.28), k = vRnd(0.4, 1.3); p.ax = Math.sin(a) * k; p.az = Math.cos(a) * k; } if (l < 1.8) { p.ax = (p.x - me.x) / l * 2.4; p.az = (p.z - me.z) / l * 2.4; p.h = Math.min(2.6, p.h + dt * 2); }
    p.vx = lerp(p.vx, p.ax, Math.min(1, dt * 3)); p.vz = lerp(p.vz, p.az, Math.min(1, dt * 3)); const nx = p.x + p.vx * dt, nz = p.z + p.vz * dt; if (vLibre(nx, nz, p.y)) { p.x = nx; p.z = nz; } else p.t = 0; p.y = lerp(p.y, groundH(p.x, p.z) + p.h + Math.sin(p.f * 3.1) * 0.22, Math.min(1, dt * 3)); p.yaw += angDiff(p.yaw, Math.atan2(p.vx, p.vz)) * Math.min(1, dt * 5);
    P.b.pon(i, p.x, p.y, p.z, p.yaw, 1.15, 0.35 + Math.sin(p.f * 24) * 0.95, 1, -0.25);
  }); P.b.listo(); }
  if (noite) { const o = W.o; o.quaternion.copy(camera.quaternion); W.L.forEach((p, i) => {
    p.f += dt; const l = Math.hypot(p.x - me.x, p.z - me.z); if (l > 27 && !novo(p, 3, 25)) { o.position.set(0, -90, 0); o.scale.setScalar(0.001); o.updateMatrix(); W.m.setMatrixAt(i, o.matrix); return; }
    p.x += Math.sin(p.f * 0.7 + i) * dt * 0.35; p.z += Math.cos(p.f * 0.6 + i * 2) * dt * 0.35; if (l < 1.8) segCriatura('vaga'); const luz = Math.max(0, Math.sin(p.f * 1.7 + i)) ** 2; o.position.set(p.x, groundH(p.x, p.z) + p.h + Math.sin(p.f * 0.9) * 0.3, p.z); o.scale.setScalar(0.25 + luz * 1.5); o.updateMatrix(); W.m.setMatrixAt(i, o.matrix);
  }); W.m.instanceMatrix.needsUpdate = true; }
}
/* as forzas da Xacia (capítulo 1): cinco pingotas apagadas seguen á Xacia, tamén polo aire, e cada aro esperta unha.
   Van en arco por riba dela, aos lados da vista: así fan de medidor sen tapar nin o camiño nin a cámara. Nunca se gastan. */
const FORZA_ARCO = [[-2.3, 0.75], [-1.65, 1.95], [0, 2.75], [1.65, 1.95], [2.3, 0.75]], _fc = new THREE.Color();
function forzasOn() { const X = XA.mission, S = X && !X.done && X.def.steps[X.s]; return !!(S && S.forzas); }
function vForzas(dt, me) {
  const P = VIDA.ping, on = forzasOn(), X = XA.mission, S = on && X.def.steps[X.s], ceo = on && S.t !== 'rings', n = on ? ceo ? 5 : X.ring : 0, R = on && !ceo && X.rings && X.rings[X.ring];
  if (!on) { if (P.forzas) { P.forzas = false; VIDA.forzas.forEach((f, i) => { const p = P.L[i]; f.s.visible = f.posta = false; f.k = 0; P.b.m.setColorAt(i, _fc.setRGB(1, 1, 1)); Object.assign(p, { x: me.x + Math.sin(i * 1.26) * 1.6, y: me.y + 1.2, z: me.z + Math.cos(i * 1.26) * 1.6, st: 'volve', lim: 0, vy: 0, hx: 0, hz: 0, s: 1 }); }); P.b.m.instanceColor.needsUpdate = true; P.vivas = true; } return; }   // rematado o capítulo, volven ao río
  P.forzas = true; const c = Math.cos(camYaw), s = Math.sin(camYaw), fala = G.dialog || ESC.on;
  // cara ao seguinte aro: míranlle todas; a que vai espertar ponse, máis pequena, ao costado polo que queda. Nunca diante: taparía o camiño
  const gd = R ? Math.hypot(R[0] - me.x, R[1] - me.z) || 1 : 1, gx = R ? (R[0] - me.x) / gd : 0, gz = R ? (R[1] - me.z) / gd : 0;
  { const l = c * gx - s * gz; if (!P.lado || Math.abs(l) > 0.25) P.lado = l < 0 ? -1 : 1; }
  P.ceoT = ceo ? X.started ? (P.ceoT || 0) + dt : 0 : 0;
  VIDA.forzas.forEach((f, i) => {
    if (ceo && P.ceoT > 0) {   // co sinal: soben en espiral e quedan dando voltas arredor da cuncha
      const p = P.L[i], u = P.ceoT / 2.4, a = i * 1.257 + G.t * 0.35, o = P.b.o; let e = 1.4;
      if (u < 1) { const w = _suave(u), r = 1.9 * (1 - w * 0.5), v = a + w * 7; f.x = me.x + Math.sin(v) * r; f.z = me.z + Math.cos(v) * r; f.y = me.y + 1.2 + w * w * 26; e = 1.4 * (1 - w * w); }
      else { const r = SINAL.r * 0.56, c = Math.cos(camYaw), s = Math.sin(camYaw), q = Math.sin(a) * r; f.x = SINAL.x + c * q; f.z = SINAL.z - s * q; f.y = SINAL.cy + Math.cos(a) * r; e = SINAL.r * 0.28 * clamp(SINAL.k * 2 - 1, 0.001, 1) * clamp((Math.hypot(camera.position.x - SINAL.x, camera.position.z - SINAL.z) - 24) / 60, 0.05, 1); }
      f.k = 1; f.posta = false; p.x = f.x; p.y = f.y; p.z = f.z; p.yaw = camYaw; o.position.set(f.x, f.y - 0.16 * e, f.z); o.rotation.set(0, p.yaw, 0); o.scale.setScalar(Math.max(0.001, e)); o.updateMatrix(); P.b.m.setMatrixAt(i, o.matrix); P.b.m.setColorAt(i, _fc.setRGB(1.5, 1.7, 1.7)); f.s.visible = !CINE.on; f.s.position.set(f.x, f.y, f.z); f.s.scale.setScalar(e * 1.2); f.s.material.opacity = 0.4; return;
    }
    const p = P.L[i], guia = R && i === n && !fala, [a, b] = FORZA_ARCO[i], acesa = i < n, q = 1 - Math.exp(-dt * (6 - Math.abs(i - 2) * 0.7)), t = G.t * 2.2 + i * 1.3;
    const ida = guia ? Math.max(0, Math.sin(G.t * 3)) * 0.35 : 0, la = guia ? P.lado * 3.1 : a, tx = me.x + c * la + gx * ida - XA.vx * 0.03, tz = me.z - s * la + gz * ida - XA.vz * 0.03, ty = me.y + (guia ? 1.4 : b) + Math.sin(t) * 0.12 - clamp(XA.vy * 0.02, -0.3, 0.3);
    if (!f.posta || Math.hypot(tx - f.x, ty - f.y, tz - f.z) > 14) { f.x = tx; f.y = ty; f.z = tz; f.posta = true; p.s = 0.05; }
    f.x += (tx - f.x) * q; f.y += (ty - f.y) * q; f.z += (tz - f.z) * q; const L = Math.hypot(XA.vx, XA.vz); if (L > 4) { const m = Math.min(1, dt * L * 0.35); f.x += (tx - f.x) * m; f.y += (ty - f.y) * m; f.z += (tz - f.z) * m; }
    if (acesa && f.k === 0) f.pulo = 1; f.pulo = Math.max(0, f.pulo - dt * 1.4); f.k = acesa ? Math.min(1, f.k + dt * 3) : 0; p.s = Math.min(1, p.s + dt * 2);
    const cd = Math.hypot(camera.position.x - f.x, camera.position.y - f.y, camera.position.z - f.z), perto = clamp((cd - (fala ? 2.4 : 1.6)) / 0.8, 0.001, 1), e = p.s * perto * (guia ? 0.6 : 1) * (1.05 + f.k * 0.35 + Math.sin(f.pulo * Math.PI) * 0.9), est = 1 + Math.sin(t * 1.6) * 0.05, o = P.b.o;
    p.x = f.x; p.y = f.y; p.z = f.z; p.yaw = f.pulo > 0 ? p.yaw + dt * 14 : p.yaw + angDiff(p.yaw, R && !fala ? Math.atan2(gx, gz) : camYaw) * Math.min(1, dt * 6);
    o.position.set(f.x, f.y, f.z); o.rotation.set(0, p.yaw, acesa ? 0 : 0.35); o.scale.set(e / est, e * est * (acesa ? 1 : 0.85), e / est); o.updateMatrix(); P.b.m.setMatrixAt(i, o.matrix);
    P.b.m.setColorAt(i, _fc.setRGB(lerp(0.3, 1.5, f.k), lerp(0.34, 1.7, f.k), lerp(0.38, 1.7, f.k)));
    f.s.visible = f.k > 0 && !CINE.on; f.s.position.set(f.x, f.y + 0.2 * e, f.z); f.s.scale.setScalar(e * (1.1 + Math.sin(t) * 0.1)); f.s.material.opacity = f.k * 0.5 * (perto > 0.5 ? 1 : 0);
  }); P.b.m.instanceColor.needsUpdate = true; if (XA.colaT > 0.3) segCriatura('pinga');
}
/* pingotas: saen do río cando pasa a Xacia, bríncanlle arredor e volven á auga */
function vPingotas(dt, me, v) {
  vForzas(dt, me);
  const P = VIDA.ping, rd = riverDist(me.x, me.z), sempre = segPremio('bic'), preto = (rd < RIVER_HW + 22 || sempre) && XA.st !== 'dive'; if (preto) VIDA.pT = G.t + 1.2; P.b.m.visible = (VIDA.pT > G.t || P.vivas || P.forzas) && !CINE.on; if (!P.b.m.visible) return;
  VIDA.pm.emissiveIntensity = lerp(0.25, 1.25, G.night); let vivas = false; const r = { ...riverNear(me.x, me.z) };
  P.L.forEach((p, i) => {
    if (P.forzas && i < 5) return; p.f += dt; p.t -= dt;
    if (p.st === 'agocha') {
      p.s = 0; if (!preto || p.t > 0 || Math.abs(me.y - groundH(me.x, me.z)) > 5) { P.b.pon(i, 0, -90, 0, 0, 0.001); return; }
      if (sempre && rd > RIVER_HW + 15) { const a = vRnd(0, 6.28), x = me.x + Math.sin(a) * 2.4, z = me.z + Math.cos(a) * 2.4, y = groundH(x, z); p.t = 0.6; if (!vLibre(x, z, y)) { P.b.pon(i, 0, -90, 0, 0, 0.001); return; } Object.assign(p, { x, z, y, st: 'segue', t: vRnd(30, 60), vy: 4, s: 0.05 }); }   // amigas: brotan do chan ao teu lado
      else {
      const ex = me.x - r.px, ez = me.z - r.pz, l = Math.hypot(ex, ez) || 1, t = vRnd(-6, 6), b = r.hw - 0.6, x = r.px + ex / l * b - ez / l * t, z = r.pz + ez / l * b + ex / l * t; p.t = vRnd(0.3, 1.2); if (riverDist(x, z) > RIVER_HW + 1 || bridgeAt(x, z)) { P.b.pon(i, 0, -90, 0, 0, 0.001); return; }
      Object.assign(p, { x, z, y: augaY(x, z) - 0.2, st: 'segue', t: vRnd(14, 26), vy: 5, s: 0.2 }); xaSplash({ x, z }, 3); if (!(VIDA.gT > G.t)) { VIDA.gT = G.t + 0.8; vVoz('pinga', p, 0.8); }
      }
    }
    vivas = true; p.s = Math.min(1, p.s + dt * 2.5);
    let tx, tz; if (p.st === 'segue') { const R0 = 1.7 + (i % 3) * 0.55, a = p.a + G.t * 0.35; tx = me.x + Math.sin(a) * R0; tz = me.z + Math.cos(a) * R0; if ((p.t < 0 && !sempre) || (rd > RIVER_HW + 26 && !sempre) || !preto || Math.hypot(p.x - me.x, p.z - me.z) > 16) { p.st = 'volve'; if (sempre && rd > RIVER_HW + 15) { p.st = 'agocha'; p.t = vRnd(0.2, 1); } } }
    else { const q = riverNear(p.x, p.z); tx = q.px; tz = q.pz; if (riverDist(p.x, p.z) < RIVER_HW - 1.5 && p.y <= augaY(p.x, p.z) + 0.05) { p.st = 'agocha'; p.t = vRnd(5, 12); xaSplash({ x: p.x, z: p.z }, 2); return; } p.lim = (p.lim || 0) + dt; if (p.lim > 12) { p.lim = 0; p.st = 'agocha'; p.t = 6; return; } }
    const chan = riverDist(p.x, p.z) < RIVER_HW - 1 ? augaY(p.x, p.z) : groundH(p.x, p.z), dx = tx - p.x, dz = tz - p.z, l = Math.hypot(dx, dz), noChan = p.y <= chan + 0.01;
    if (noChan) { p.y = chan; p.apl = lerp(p.apl || 0, 0, Math.min(1, dt * 12)); p.pau = (p.pau || 0) - dt; const festa = XA.colaT > 0.3 && l < 6; if (p.pau < 0 || festa) { const w = Math.min(1, l / 2.4); if (festa) segCriatura('pinga'); p.vy = festa ? 6.5 : 2.4 + w * 1.9; const tv = p.vy / 9; p.hx = dx / (l || 1) * Math.min(l / tv, 7.5) * 0.55; p.hz = dz / (l || 1) * Math.min(l / tv, 7.5) * 0.55; p.pau = l > 2.5 ? 0.04 : vRnd(0.15, 0.7); } else { p.vy = 0; p.hx = p.hz = 0; } }
    p.vy -= 18 * dt; const nx = p.x + (p.hx || 0) * dt, nz = p.z + (p.hz || 0) * dt; if (vLibre(nx, nz, p.y)) { p.x = nx; p.z = nz; } p.y += p.vy * dt; const c2 = riverDist(p.x, p.z) < RIVER_HW - 1 ? augaY(p.x, p.z) : groundH(p.x, p.z); if (p.y < c2) { if (p.vy < -2) p.apl = 1; p.y = c2; p.vy = 0; }
    p.yaw += angDiff(p.yaw, l > 2.5 ? Math.atan2(dx, dz) : Math.atan2(me.x - p.x, me.z - p.z)) * Math.min(1, dt * 7);
    const e = clamp(1 + p.vy * 0.05 - (p.apl || 0) * 0.3, 0.65, 1.3) * (1 + Math.sin(p.f * 4) * 0.025), o = P.b.o; const lado = p.s * (G.dialog || ESC.on ? clamp((Math.hypot(camera.position.x - p.x, camera.position.y - p.y, camera.position.z - p.z) - 2.4) / 0.8, 0.001, 1) : 1); o.position.set(p.x, p.y, p.z); o.rotation.set(0, p.yaw, 0); o.scale.set(lado / Math.sqrt(e), lado * e, lado / Math.sqrt(e));   // nas conversas non tapan a cámara
    o.updateMatrix(); P.b.m.setMatrixAt(i, o.matrix);
  }); P.vivas = vivas; P.b.listo();
}
function updateVida(dt) {
  if (!VIDA.on || !G.started || !(dt > 0)) return; const me = G.player.ped, v = Math.hypot(XA.vx, XA.vy, XA.vz);
  vPombas(dt, me, v); vPatos(dt, me, v); lagoaPatos(dt, me, v); vCeo(dt, me); vGatos(dt, me, v); vInsectos(dt, me); vPingotas(dt, me, v); updateAves(dt); updateFauna(dt);
}
