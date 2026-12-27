'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · estampas da vila
   Escenas pequenas en sitios fixos: unha partida de cartas no parque, quen pesca no Malecón, a pandereteira da
   Praza de España e quen rega as xardineiras. E, algúns días, mercado no Campo da Compañía ou festa no Campo de
   San Antonio. A xente é a de sempre (POBO.L): colle o posto e déixao sen que se vexa, e só se move se hai alguén preto.
   ========================================================== */
const ESTAMPAS = { L: [], t: 0, compas: 0, golpe: 0 };
/* o día da semana do pobo: 0 mercado, 1 festa, 2 un día calquera */
const estDia = () => ((save.dia || 0) % 3), estFinal = () => !!XA.mission && XA.mission.i >= 6;      // na loita e na noite dos farois non hai outra festa
const estF = p => { const s = Math.sin(p.yaw), c = Math.cos(p.yaw); return (a, b, y) => [p.x + s * a + c * b, p.y + y, p.z + c * a - s * b]; };      // [adiante, á esquerda, alto] visto por p
const estMira = (x, z, a) => Math.atan2(a.x - x, a.z - z);
/* peza que se fai unha vez, xuntando todo nunha soa malla */
function estMalla(L, op = {}) { const m = new THREE.Mesh(mergeGeos(L.map(([g, c]) => colorize(g, c))), op.mat || std({ vertexColors: true, roughness: 0.8, envMapIntensity: 0.4 })); m.castShadow = !op.mat; m.receiveShadow = true; m.visible = false; G.scene.add(m); return m; }
const estCil = (r0, r1, h, x, y, z, rx = 0, rz = 0, n = 10) => xform(new THREE.CylinderGeometry(r0, r1, h, n), x, y, z, 0, rx, rz), estCaixa = (a, b, c, x, y, z, ry = 0, rx = 0, rz = 0) => xform(boxGeo(a, b, c), x, y, z, ry, rx, rz);

/* ---------- a partida de brisca ---------- */
function estCartas() {
  const Q = G.parkPoints.filter(([x, z]) => ruLibre(x, z, 2.3) && FUGA_SAE.every(q => Math.hypot(q[0] - x, q[1] - z) > 9)).sort((a, b) => Math.abs(Math.hypot(a[0] - G.parkCenter.x, a[1] - G.parkCenter.z) - 27) - Math.abs(Math.hypot(b[0] - G.parkCenter.x, b[1] - G.parkCenter.z) - 27)); if (!Q.length) return;
  const [x, z] = Q[0], y = groundH(x, z), P = [], S = []; P.push([estCaixa(0.92, 0.05, 0.92, x, y + 0.72, z), '#8f8a80'], [estCaixa(0.7, 0.008, 0.7, x, y + 0.75, z), '#2f6a4a'], [estCil(0.14, 0.2, 0.7, x, y + 0.35, z), '#8f8a80']);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, sx = x + Math.sin(a) * 0.86, sz = z + Math.cos(a) * 0.86; P.push([estCil(0.2, 0.17, 0.44, sx, y + 0.22, sz), '#8f8a80'], [estCil(0.21, 0.21, 0.04, sx, y + 0.44, sz), '#6f4a30']); S.push({ x: sx, z: sz, yaw: a + Math.PI, sit: 1 }); }
  const mesa = estMalla(P); mesa.visible = true; addCircCol(x, z, 1.05, 1, 'mesa', y - 0.3);
  const C = [], carta = (p, u, v, w, ry, rx, c) => C.push([estCaixa(0.055, 0.085, 0.003, p[0] + u, p[1] + v, p[2] + w, ry, rx), c]);
  for (const s of S) { const f = estF({ ...s, y }); for (let i = -1; i < 2; i++) { const g = estCaixa(0.055, 0.09, 0.003, i * 0.028, 0.05, i * 0.003, 0, 0, -i * 0.28); xform(g, 0, 0, 0, s.yaw, -0.35); const q = f(0.36, 0, 0.93); xform(g, ...q); C.push([g, i ? '#e9dfc8' : '#b8453a']); } }
  for (let i = 0; i < 3; i++) { const g = estCaixa(0.055, 0.004, 0.085, x - 0.05 + i * 0.07, y + 0.758 + i * 0.002, z + 0.03 * (i - 1), i * 0.7); C.push([g, '#f4eeda']); } C.push([estCaixa(0.06, 0.03, 0.09, x + 0.2, y + 0.77, z - 0.18, 0.3), '#3a5a8a']); for (const [u, v] of [[-0.27, 0.27], [0.28, 0.24]]) C.push([estCil(0.028, 0.024, 0.09, x + u, y + 0.8, z + v), '#7a2030']);
  ESTAMPAS.L.push({ nome: 'cartas', x, z, horas: [[11, 13.5], [16, 20.8]], S, maiores: 1, pezas: [estMalla(C)], move(p, i, t) {
    const f = estF(p), xoga = Math.floor(t / 5) % 4 === i, k = xoga ? Math.sin(Math.min(1, (t % 5) / 2) * Math.PI) : 0, a = f(0.33, 0.05, 0.93), b = f(0.34, -0.07, 0.92), c = f(0.72, -0.05, 0.8), S = Math.sin(p.yaw), Z = Math.cos(p.yaw);
    p.arms = [-0.75 - k * 0.45, 0.05, 1.35 - k * 0.7, -0.75, -0.1, 1.35]; const g = garraDous(p, ...f(0.33, 0, 0.93), 0.055, 'lamina', { d: [S * 0.6, 0.7, Z * 0.6] });
    if (k > 0) { g[0].p = b.map((v, j) => lerp(v, c[j], k)); g[0].d = [S, -0.2, Z]; } p.garra = g; p.nod = 0.22 + (xoga ? 0.05 : 0) + Math.sin(t * 0.7 + i * 2) * 0.05; p.look = Math.sin(t * 0.31 + i * 1.9) * 0.45 * (1 - k); p.talking = !xoga && Math.sin(t * 0.5 + i * 1.6) > 0.7;
  } });
}

/* ---------- a cana de pescar ---------- */
function estPesca() {
  const M = LM.malecon, s = 105.5, r = M.road, bordo = (r ? r.hw + r.sw : 5) + 0.3, d = Math.max(bordo + 2.5, maleconBank(s) - 0.5) - 0.62, q = maleconAt(s, d), yaw = Math.atan2(q.nx, q.nz), y = groundH(q.x, q.z), f = estF({ x: q.x, y, z: q.z, yaw });
  const cana = estMalla([[estCil(0.016, 0.02, 0.5, 0, 0, 0.1, Math.PI / 2), '#3a2a1e'], [estCil(0.011, 0.015, 1.9, 0, 0, 1.25, Math.PI / 2), '#2f4a3a'], [estCil(0.004, 0.01, 2.0, 0, 0.0, 3.15, Math.PI / 2), '#b8a06a'], [estCil(0.04, 0.04, 0.05, 0, -0.05, 0.42, 0, Math.PI / 2), '#8a8f94']]);
  const fio = estMalla([[estCil(0.004, 0.004, 1, 0, -0.5, 0, 0, 0, 4), '#dfe6e8']]), boia = estMalla([[xform(new THREE.SphereGeometry(0.055, 8, 6), 0, 0, 0), '#d8402f'], [estCil(0.01, 0.01, 0.12, 0, 0.07, 0), '#f4f1ea']]);
  const c = f(-0.35, 1.0, 0), caldeiro = estMalla([[estCil(0.16, 0.12, 0.28, c[0], y + 0.14, c[2]), '#3f6f8a'], [estCil(0.145, 0.145, 0.01, c[0], y + 0.23, c[2]), '#9fc6d8'], [estCaixa(0.34, 0.2, 0.22, c[0] + q.ux * 0.45, y + 0.1, c[2] + q.uz * 0.45, yaw), '#5a6a3a']]);
  ESTAMPAS.L.push({ nome: 'pesca', x: q.x, z: q.z, horas: [[6.8, 12], [17.5, 21.4]], S: [{ x: q.x, z: q.z, yaw }], pezas: [cana, fio, boia, caldeiro], move(p, i, t) {
    // cada pouco dá un tirón, por se picou
    const k = t % 17 > 15.5 ? Math.sin((t % 17 - 15.5) / 1.5 * Math.PI) : 0, inc = 0.3 + Math.sin(t * 0.8) * 0.012 + k * 0.35, g = f(0.3, -0.1, 1.02), S = Math.sin(yaw), C = Math.cos(yaw), v = l => [g[0] + S * Math.cos(inc) * l, g[1] + Math.sin(inc) * l, g[2] + C * Math.cos(inc) * l];
    cana.position.set(...g); cana.rotation.set(-inc, yaw, 0, 'YXZ'); const pt = v(4.12), auga = XA_AUGA + 0.02 + Math.sin(t * 1.7) * 0.02 + k * 0.12, bx = pt[0] + S * 0.2, bz = pt[2] + C * 0.2, dy = relH(bx, bz) - relH(pt[0], pt[2]);
    fio.position.set(...pt); fio.scale.y = Math.max(0.2, pt[1] - auga - dy); boia.position.set(pt[0], auga, pt[2]);
    const dd = [S * 0.35, -0.5, C * 0.35]; p.garra = [{ mundo: 1, man: 'pau', r: 0.018, p: v(0.0), d: [-C, -0.3, S], n: [S * 0.3, 1, C * 0.3], cobado: [-0.7, -1, -0.3] }, { mundo: 1, man: 'pau', r: 0.015, p: v(0.42), d: [C, -0.3, -S], n: [S * 0.3, 1, C * 0.3], cobado: [0.7, -1, -0.1] }];
    p.arms = [-0.55 - k * 0.3, 0.25, 1.1, -0.95 - k * 0.3, -0.35, 0.75]; p.nod = 0.16; p.look = Math.sin(t * 0.23) * 0.3; p.inclina = -k * 0.12;
  } });
}

/* ---------- a pandereteira e quen a escoita ---------- */
const EST_MUINEIRA = [1, 0.35, 0.5, 0.8, 0.35, 0.5], EST_PASO = 0.19;      // seis por oito: canto pesa cada golpe, e canto dura
const estRepica = (t, i = 0) => { const u = t / EST_PASO, k = u % 1, g = EST_MUINEIRA[Math.floor(u) % 6]; return Math.exp(-k * 4) * g; };
function estPandeireta() { return estMalla([[estCil(0.135, 0.135, 0.045, 0, 0, 0, Math.PI / 2, 0, 20), '#8a4a28'], [estCil(0.128, 0.128, 0.05, 0, 0, 0, Math.PI / 2, 0, 20), '#efe3c8'], ...[0, 1, 2, 3, 4].map(k => [estCil(0.022, 0.022, 0.05, Math.sin(k * 1.257) * 0.137, Math.cos(k * 1.257) * 0.137, 0, Math.PI / 2, 0, 8), '#d8b45a'])]); }
function estToca(p, pand, t) {
  const f = estF(p), r = estRepica(t), S = Math.sin(p.yaw), C = Math.cos(p.yaw), sac = Math.sin(t / EST_PASO * Math.PI) * 0.018, c = f(0.33, 0.13, 1.25 * p.scale + sac); pand.position.set(...c); pand.rotation.set(-0.25, p.yaw + 0.5, sac * 4, 'YXZ');
  const e = f(0.31, 0.27, 1.24 * p.scale + sac), d = f(0.4 + (1 - r) * 0.07, 0.03 - (1 - r) * 0.07, 1.25 * p.scale);
  p.garra = [{ mundo: 1, man: 'aberta', p: d, d: [C * 0.6 + S * 0.2, 0.75, -S * 0.6 + C * 0.2], n: [-S * 0.7 + C * 0.7, 0, -C * 0.7 - S * 0.7], cobado: [-0.9, -0.8, -0.1] }, { mundo: 1, man: 'pau', r: 0.012, p: e, d: [S * 0.4, 0.9, C * 0.4], n: [-C, 0.1, S], cobado: [0.8, -1, -0.2] }];
  p.arms = [-0.9 + r * 0.18, 0.25, 1.4 - r * 0.25, -0.95, 0.1, 1.45]; p.nod = 0.05 + r * 0.06; p.look = Math.sin(t * 0.4) * 0.4; p.y = groundH(p.x, p.z) + 0.012 * r; p.talking = Math.sin(t * 0.36) > 0.1;
}
const estPalmas = (p, i, t) => { const r = estRepica(t * 0.5 + i * 0.02), f = estF(p), a = 0.035 + (1 - r) * 0.1; p.garra = garraDous(p, ...f(0.32, 0, 1.12 * p.scale), a, 'aberta'); p.arms = [-0.8, -0.25 + a, 1.3, -0.8, 0.25 - a, 1.3]; p.nod = r * 0.06; p.look = Math.sin(t * 0.3 + i * 2) * 0.2; };
function estMusica() {
  const x = 6, z = 272, y = groundH(x, z); let b = [x, z]; for (const [a, c] of [[6, 272], [12, 270], [0, 275], [18, 268], [-6, 277], [24, 266]]) if (ruLibre(a, c, 1.8) && xhNPCdist(a, c) > 9) { b = [a, c]; break; }
  const o = { x: b[0], z: b[1] }, pand = estPandeireta(), gorra = estMalla([[estCil(0.13, 0.15, 0.07, b[0] + 0.5, y + 0.035, b[1] - 1.0), '#3a3f4c'], [estCil(0.02, 0.02, 0.01, b[0] + 0.47, y + 0.075, b[1] - 1.02), '#d8b45a'], [estCil(0.02, 0.02, 0.01, b[0] + 0.54, y + 0.075, b[1] - 0.98), '#c8ccd0']]);
  const S = [{ ...o, yaw: Math.PI }]; for (const a of [2.6, 3.7]) S.push({ x: o.x + Math.sin(a) * 2.7, z: o.z + Math.cos(a) * 2.7, yaw: a + Math.PI });
  ESTAMPAS.L.push({ nome: 'pandeireta', ...o, horas: [[12, 14], [18, 22]], S, muller: 1, pezas: [pand, gorra], toca: 1, move(p, i, t) { if (i) estPalmas(p, i, t); else estToca(p, pand, t); } });
}
const xhNPCdist = (x, z) => Math.min(...NPCS.map(n => Math.hypot(n.p.x - x, n.p.z - z)));

/* ---------- quen rega as flores: cada vez, unha xardineira distinta ---------- */
function estRega() {
  const X = COLLIDERS.filter(o => o.tag === 'xardineira' && o.k === 'o'); if (!X.length) return;
  const rega = estMalla([[estCil(0.11, 0.12, 0.2, 0, -0.2, 0), '#4f8a6a'], [estCil(0.012, 0.018, 0.34, 0, -0.13, 0.22, 1.0), '#4f8a6a'], [estCil(0.045, 0.025, 0.04, 0, -0.03, 0.37, 1.0), '#3a6a50'], [xform(new THREE.TorusGeometry(0.1, 0.011, 6, 12, Math.PI), 0, -0.1, 0, Math.PI / 2), '#3a6a50']]);
  const chorro = []; for (let i = 0; i < 5; i++) chorro.push([estCil(0.004, 0.005, 0.5, (i - 2) * 0.018, -0.25, Math.abs(i - 2) * -0.008, -0.12, 0, 4), '#cfeaf4']); const auga = estMalla(chorro, { mat: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false }) });
  const E = { nome: 'rega', x: 0, z: 0, horas: [[8.5, 11.5], [18.5, 20.8]], S: [{}], pezas: [rega, auga], sitio(me) {
    const L = X.filter(o => { const d = Math.hypot(o.x - me.x, o.z - me.z); return d > 25 && d < 130; }); if (!L.length) return false; const o = L[Math.floor(Math.random() * L.length)];
    for (const s of [1, -1]) { const x = o.x + Math.sin(o.rot) * 0.72 * s, z = o.z + Math.cos(o.rot) * 0.72 * s; if (!ruLibre(x, z, 0.25) && inRoad(x, z, 0) || collideCircle({ x, z }, 0.28, groundH(x, z) + 0.5, {})) continue; E.x = x; E.z = z; E.S[0] = { x, z, yaw: o.rot + (s > 0 ? Math.PI : 0) }; return true; } return false;
  }, move(p, i, t) {
    const f = estF(p), u = Math.sin(t * 0.5) * 0.3, inc = 0.5 + Math.sin(t * 0.9) * 0.08, m = f(0.36, -0.14 + u * 0.5, 1.12); rega.position.set(...m); rega.rotation.set(inc, p.yaw, 0, 'YXZ');
    const S = Math.sin(p.yaw), C = Math.cos(p.yaw), py = -0.03 * Math.cos(inc) - 0.38 * Math.sin(inc), pz = 0.38 * Math.cos(inc) - 0.03 * Math.sin(inc); auga.position.set(m[0] + S * pz, m[1] + py, m[2] + C * pz); auga.rotation.y = p.yaw; auga.scale.set(1, 0.55 + Math.sin(t * 19) * 0.05, 1);
    p.garra = [{ mundo: 1, man: 'pau', r: 0.014, p: m, d: [S * 0.2, -1, C * 0.2], n: [C, 0, -S], cobado: [-0.8, -1, -0.3] }, null]; p.arms = [-0.95, 0.15 + u * 0.3, 0.7, 0.1, 0.1, 0.25]; p.nod = 0.3; p.look = u * 0.6;
  } }; ESTAMPAS.L.push(E);
}

/* ---------- o mercado ---------- */
const EST_XENERO = [['#d8402f', '#e8a030', '#5a8a34'], ['#4a7a34', '#e8e2d2', '#c86a2a'], ['#e8c86a', '#f0e2b0', '#d8a84a'], ['#b8763a', '#d89a5a', '#8a4f28'], ['#d86a9a', '#f0c040', '#e8e2f2'], ['#7a3048', '#5a7a3a', '#d8c25a']], EST_TOLDO = ['#8a2430', '#2f5a6a', '#2f6a4a', '#c8862a', '#4a4a7a', '#a34a2a'];
function estPosto(L, x, z, yaw, k) {
  const y = groundH(x, z), p = ruPon(L, x, y, z, yaw), tx = EST_TOLDO[k % 6], G_ = EST_XENERO[k % 6], az = (i, j) => cenHash(x + i, z + j, k + 3);
  for (const u of [-1.45, 1.45]) { p(boxGeo(0.05, 2.45, 0.05), '#c8ccd0', u, 1.22, 0.75); p(boxGeo(0.05, 2.1, 0.05), '#c8ccd0', u, 1.05, -0.95); }
  for (let i = 0; i < 8; i++) { const c = i % 2 ? '#efe6d2' : tx; p(boxGeo(0.39, 0.025, 2.15), c, -1.365 + i * 0.39, 2.3, -0.02, 0.2); p(boxGeo(0.39, 0.2, 0.02), c, -1.365 + i * 0.39, 1.97, 1.04); }
  p(boxGeo(2.9, 0.05, 0.95), '#a8845a', 0, 0.8, 0.35); p(boxGeo(2.9, 0.72, 0.02), '#e8e0cc', 0, 0.42, 0.82); for (const u of [-1.3, 1.3]) p(boxGeo(0.06, 0.8, 0.8), '#7a5a3a', u, 0.4, 0.35);
  for (let c = 0; c < 5; c++) { const u = -1.14 + c * 0.57; p(boxGeo(0.5, 0.14, 0.66), '#b8905a', u, 0.93, 0.36, 0.18); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) p(k % 6 === 3 ? new THREE.CapsuleGeometry ? new THREE.SphereGeometry(0.085, 6, 4) : new THREE.SphereGeometry(0.085, 6, 4) : new THREE.IcosahedronGeometry(0.07 + az(i, j) * 0.02, 0), G_[c % 3], u - 0.15 + i * 0.15, 1.04 - j * 0.026 + az(j, i) * 0.02, 0.12 + j * 0.155); }
  for (const u of [-1.0, 0.9]) p(boxGeo(0.55, 0.3, 0.4), '#b8905a', u, 0.16, 1.05); for (let i = 0; i < 6; i++) p(new THREE.IcosahedronGeometry(0.09, 0), G_[(i + 1) % 3], (i < 3 ? -1.17 : 0.73) + i % 3 * 0.17, 0.35, 1.05);
}
const _estG = [];
const estGrupo = f => { const L = { add(g) { _estG.push(g); } }; _estG.length = 0; f(L); return new THREE.Mesh(mergeGeos(_estG.splice(0)), std({ vertexColors: true, roughness: 0.85, envMapIntensity: 0.35 })); };
function estFeira(nome, di) {
  const a = AREAS.find(a => a.n === nome); if (!a) return null; const r = minRect(a.p), libre = (x, z, m) => inPoly(x, z, a.p) && !inRoad(x, z, 0.8) && ruLibre(x, z, m) && xhNPCdist(x, z) > 5; return { a, r, libre, L: [], C: [], S: [], di, polo: (x, z) => FUGA_RUAS.every(q => Math.hypot(q[0] - x, q[1] - z) > 6) };
}
function estMercado() {
  const F = estFeira('Campo da Compañía'); if (!F) return; const { r, libre } = F, postos = [], c = Math.cos(r.ang), s = Math.sin(r.ang), n = Q === 'low' ? 6 : 8;
  // dúas ringleiras cun corredor no medio, no sitio máis folgado da praza
  let mellor = null; for (let du = -30; du <= 30; du += 5) for (let dv = -30; dv <= 30; dv += 5) for (const g of [0, Math.PI / 2]) {
    const cx = -285 + du, cz = 713 + dv, A = [], C = Math.cos(r.ang + g), S = Math.sin(r.ang + g); for (let i = 0; i < 5; i++) for (const l of [-1, 1]) { const u = (i - 2) * 4.3, x = cx + u * C - l * 3.6 * S, z = cz + u * S + l * 3.6 * C; if ([[0, 0], [1.3, 0], [-1.3, 0], [0, 1.2], [0, -1.2]].every(([a, b]) => libre(x + a, z + b, 0.5))) A.push({ x, z, yaw: Math.atan2(l * S, -l * C) }); }
    const v = A.length - Math.hypot(du, dv) * 0.02; if (!mellor || v > mellor.v) mellor = { v, A, cx, cz, C, S };
  }
  if (mellor.A.length < 4) return; postos.push(...mellor.A.slice(0, n)); const { cx, cz, C, S } = mellor;
  const malla = estGrupo(L => postos.forEach((p, i) => estPosto(L, p.x, p.z, p.yaw, i))); malla.castShadow = malla.receiveShadow = true; malla.visible = false; G.scene.add(malla);
  const cols = postos.map((p, i) => Object.assign(addOBB(p.x + Math.sin(p.yaw) * 0.45, p.z + Math.cos(p.yaw) * 0.45, 1.5, 0.75, p.yaw, 2.3, 'mesa', groundH(p.x, p.z) - 0.3), { off: true }));
  const quen = postos.map(p => ({ x: p.x - Math.sin(p.yaw) * 0.5, z: p.z - Math.cos(p.yaw) * 0.5, yaw: p.yaw })).filter((p, i) => Q !== 'low' ? i < 6 : i % 2 === 0);
  POBO_SITIOS.mercado = []; POBO.punto.mercado = () => { const u = (Math.random() - 0.5) * 20, v = (Math.random() - 0.5) * 3.2; return [cx + u * C - v * S, cz + u * S + v * C]; };
  ESTAMPAS.L.push({ nome: 'mercado', x: cx, z: cz, r: 14, horas: [[8.3, 14.4]], dia: 0, di: 'Hoxe hai mercado no Campo da Compañía', S: quen, pezas: [], grande: malla, cols, sitio2: 'mercado', move(p, i, t) {
    const k = Math.sin(t * 0.6 + i * 2.3), chama = k > 0.55; p.arms = [chama ? -1.7 : -0.5, 0.25, chama ? 0.5 + Math.sin(t * 6) * 0.2 : 0.6, -0.55, -0.15, 0.7]; p.look = Math.sin(t * 0.37 + i) * 0.7; p.nod = 0.04 + Math.sin(t * 1.4 + i) * 0.03; p.talking = chama; p.garra = null;
  } });
}

/* ---------- a festa ---------- */
function estFesta() {
  const F = estFeira('Praza do Campo de San Antonio'); if (!F) return; let b = null;
  for (let x = -296; x < -241; x += 1.5) for (let z = 176; z < 218; z += 1.5) { let v = 0; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; for (const r of [3, 6, 8.5]) if (F.libre(x + Math.sin(a) * r, z + Math.cos(a) * r, 0.4) && F.polo(x + Math.sin(a) * r, z + Math.cos(a) * r)) v++; } if (!b || v > b.v) b = { v, x, z }; }
  const { x, z } = b, livre = (r, a, m = 0.5) => { for (const q of [r, r - 1, r - 2]) { const X = x + Math.sin(a) * q, Z = z + Math.cos(a) * q; if (F.libre(X, Z, m) && F.polo(X, Z)) return [X, Z]; } return null; };
  const paus = []; for (let k = 0; k < 8; k++) { const q = livre(8.4, k * Math.PI / 4 + 0.2, 0.3); if (q) paus.push(q); } const y0 = groundH(x, z), luz = [], cols = [], PC = ['#c8364a', '#e8b83a', '#2f7a8a', '#efe6d2', '#4a8a4a'], posto = livre(6.6, 2.4, 1.2), pota = livre(6.4, 3.3, 0.8), palco = livre(6.2, 5.4, 1.6);
  const malla = estGrupo(L => {
    const p = ruPon(L, 0, 0, 0, 0); p(estCil(0.07, 0.09, 5.4, 0, 2.7, 0), '#6a4a30', x, y0, z);
    for (const [X, Z] of paus) {
      const y = groundH(X, Z); p(estCil(0.05, 0.06, 3.6, 0, 1.8, 0), '#6a4a30', X, y, Z); cols.push(addCircCol(X, Z, 0.12, 3.5, 'pau', y - 0.3)); const n = 14;
      for (let i = 1; i < n; i++) { const t = i / n, px = lerp(x, X, t), pz = lerp(z, Z, t), py = lerp(y0 + 5.3, y + 3.5, t) - Math.sin(t * Math.PI) * 0.7, a = Math.atan2(X - x, Z - z); if (i % 3 === 0) luz.push([px, py - 0.08, pz]); else { const g = new THREE.ConeGeometry(0.13, 0.3, 3); g.scale(1, 1, 0.08); p(xform(g, 0, 0, 0, a + Math.PI / 2, 0, Math.PI), PC[(i + paus.length) % 5], px, py - 0.16, pz); } p(boxGeo(0.012, 0.012, Math.hypot(X - x, Z - z) / n + 0.05), '#3a3a3a', px, py, pz, 0, 0, a); }
    }
    if (posto) { estPosto(L, posto[0], posto[1], estMira(...posto, b), 0); cols.push(addOBB(posto[0], posto[1], 1.5, 0.9, estMira(...posto, b), 2.3, 'mesa', y0 - 0.3)); }
    if (pota) { const q = ruPon(L, pota[0], groundH(...pota), pota[1], 0); q(estCil(0.36, 0.3, 0.5, 0, 0, 0, 0, 0, 16), '#b8683a', 0, 0.62); q(estCil(0.33, 0.33, 0.02, 0, 0, 0, 0, 0, 16), '#7a3a4a', 0, 0.84); for (let k = 0; k < 3; k++) q(boxGeo(0.04, 0.42, 0.04), '#2a2a2a', Math.sin(k * 2.1) * 0.3, 0.2, Math.cos(k * 2.1) * 0.3); cols.push(addCircCol(pota[0], pota[1], 0.45, 1, 'mesa', y0 - 0.3)); }
    if (palco) { const w = estMira(...palco, b), q = ruPon(L, palco[0], groundH(...palco), palco[1], w); q(boxGeo(3, 0.24, 2), '#8a6038', 0, 0.12); q(boxGeo(3.05, 0.06, 2.05), '#a8784a', 0, 0.25); cols.push(addOBB(palco[0], palco[1], 1.5, 1, w, 0.28, 'palco', y0 - 0.3)); }
    cols.push(addCircCol(x, z, 0.15, 5, 'pau', y0 - 0.3));
  }); malla.castShadow = malla.receiveShadow = true; malla.visible = false; G.scene.add(malla); for (const c of cols) c.off = true;
  const luces = new THREE.Mesh(mergeGeos(luz.map(([a, c, d], i) => colorize(xform(new THREE.IcosahedronGeometry(0.075, 0), a, c, d), ['#ffd98a', '#ffb870', '#fff0c8'][i % 3]))), new THREE.MeshBasicMaterial({ vertexColors: true })); luces.visible = false; G.scene.add(luces);
  const S = []; if (palco) { const w = estMira(...palco, b); S.push({ x: palco[0], z: palco[1], yaw: w, alza: 0.28 }); } if (posto) { const w = estMira(...posto, b); S.push({ x: posto[0] - Math.sin(w) * 0.5, z: posto[1] - Math.cos(w) * 0.5, yaw: w }); }
  const nb = Q === 'low' ? 4 : 8, base = S.length; for (let i = 0; i < nb; i++) S.push({ x: x + Math.sin(i / nb * 6.283) * 3.4, z: z + Math.cos(i / nb * 6.283) * 3.4, yaw: 0, baila: 1 }); const pand = estPandeireta(), polo = estCil;
  POBO_SITIOS.festa = []; POBO.punto.festa = () => { const a = Math.random() * 6.283, q = livre(7, a) || [x, z + 5]; return q; };
  ESTAMPAS.L.push({ nome: 'festa', x, z, r: 9, horas: [[18.3, 23.8]], dia: 1, di: 'Hoxe hai festa no Campo de San Antonio', S, pezas: [palco ? pand : estMalla([[boxGeo(0.01, 0.01, 0.01), '#000000']])], grande: malla, mais: [luces], cols, sitio2: 'festa', toca: palco ? 1 : 0, pota, move(p, i, t, dt) {
    if (p.posto.baila) {      // muiñeira en roda, cos brazos en alto; cada pouco dan a volta
      const k = i - base, sent = Math.floor(t / 9.12) % 2 ? 1 : -1, w = k / nb * 6.283 + ESTAMPAS.roda, r = 3.4 + Math.sin(t / EST_PASO / 6 * 6.283) * 0.25, u = t / EST_PASO / 3 * Math.PI; p.x = x + Math.sin(w) * r; p.z = z + Math.cos(w) * r;
      p.y = groundH(p.x, p.z) + Math.abs(Math.sin(u)) * 0.09; p.yaw = w + Math.PI + sent * 0.75; p.walk = 0.55; p.phase = u; const o = Math.sin(u + k) * 0.12; p.arms = [-2.5 + o, -0.42, 0.75, -2.5 - o, 0.42, 0.75]; p.garra = null; p.nod = 0; p.look = -sent * 0.35;
    } else if (i === 0 && palco) estToca(p, pand, t); else { const c = Math.sin(t * 0.7) > 0.5; p.arms = [c ? -1.4 : -0.5, 0.2, 0.7, -0.5, -0.15, 0.7]; p.look = Math.sin(t * 0.4) * 0.6; p.talking = c; }
  } });
}

function* estampasConstrue() {
  const garda = _rng; _rng = mulberry32(5150); POBO.punto = POBO.punto || {};
  for (const f of [estCartas, estPesca, estMusica, estRega, estMercado, estFesta]) { try { f(); } catch (e) { console.warn('estampa', f.name, e); } yield 'estampas'; }
  _rng = garda;
}

/* ---------- entrar e saír de escena ---------- */
const estHora = E => !estFinal() && !(E.dia !== undefined && E.dia !== estDia()) && TEMPO.chu < 0.25 && E.horas.some(([a, b]) => G.hour >= a && G.hour < b);
const estVese = E => { const r = E.r || 0; return naVista(E.x, E.z, 260) || !!r && [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => naVista(E.x + a * r, E.z + b * r, 260)); };
function estEntra(E, me) {
  if (E.sitio && !E.sitio(me)) return; if (estVese(E)) return;
  const L = POBO.L.filter(p => !p.est && !p.leva2 && !p.corre && (p.casa || ['walk', 'wander'].includes(p.state) && !naVista(p.x, p.z, 185))), nota = (p, i) => (p.casa ? 0 : 1) + (E.maiores && !p.old ? 2 : 0) + (E.muller && !i && !p.female ? 2 : 0); if (L.length < 1) return;
  E.quen = []; E.S.forEach((s, i) => { L.sort((a, b) => nota(a, i) - nota(b, i)); const p = L.shift(); if (!p) return; poboFixa(p, s.x, s.z, 'estampa'); Object.assign(p, { est: E, estN: i, posto: s, yaw: s.yaw, sit: s.sit || 0, walk: 0, run: 0, immune: true, pg: 0 }); p.y += s.alza || 0; E.quen.push(p); }); E.on = true;
  for (const m of E.pezas) m.visible = true; if (E.sitio2) POBO_SITIOS[E.sitio2] = [[0, 24, 2]]; if (E.sitio2) POBO.centros[E.sitio2] = [E.x, E.z];
}
function estSolta(p) { Object.assign(p, { est: null, posto: null, arms: null, garra: null, immune: false, sit: 0, nod: 0, look: 0, inclina: 0, talking: false, walk: 0 }); }
function estSae(E) { for (const p of E.quen) { if (p.est !== E) continue; estSolta(p); if (E.vaise) { p.state = 'walk'; p.edge = null; } else poboCasa(p); } E.quen = []; E.on = E.vaise = false; for (const m of E.pezas) m.visible = false; if (E.sitio2) POBO_SITIOS[E.sitio2] = []; }
/* cada segundo */
function estampasRepasa(me) {
  if (!POBO.L || CINE.on || G.cine) return;
  for (const E of ESTAMPAS.L) {
    const d = Math.hypot(E.x - me.x, E.z - me.z), toca = estHora(E);
    if (E.grande) { const quer = toca && d < 420; if (quer !== E.grande.visible && !estVese(E) && d > (E.r || 0) + 6) { E.grande.visible = quer; for (const m of E.mais || []) m.visible = quer; for (const c of E.cols) c.off = !quer; }
      if (quer && E.grande.visible && E.avisou !== save.dia + 1 && d < 330 && !G.dialog && !ESC.on && G.started) { E.avisou = (save.dia || 0) + 1; toast(E.di, 4); } }
    if (E.on) { const p0 = E.quen[0]; if (!E.quen.length || d > 175 && !estVese(E)) estSae(E); else if (!toca && (!E.grande || !E.grande.visible)) { if (!estVese(E)) estSae(E); else if (!E.S[0].sit && !E.grande) { E.vaise = true; estSae(E); } } else if (!toca && !estVese(E)) estSae(E); }
    else if (toca && (E.sitio || d < 160) && (!E.grande || E.grande.visible)) estEntra(E, me);
  }
}
/* a xente que está nunha escena: chámao pedThink */
function estPensa(p, dt) { const E = p.est; if (!E) { p.state = 'walk'; p.edge = null; return; } if (Math.hypot(p.x - camera.position.x, p.z - camera.position.z) > 75 && p.arms) return; E.move(p, p.estN, G.t, dt); }
function updateEstampas(dt) {
  ESTAMPAS.roda = (ESTAMPAS.roda || 0) + dt * 0.32 * (Math.floor(G.t / 9.12) % 2 ? 1 : -1);
  for (const E of ESTAMPAS.L) if (E.pota && E.grande.visible && Math.hypot(E.x - camera.position.x, E.z - camera.position.z) < 60 && Math.random() < dt * 5) world.smoke.emit(E.pota[0], groundH(...E.pota) + 1.0, E.pota[1], RR(-0.1, 0.1), 0.6, RR(-0.1, 0.1), 0.5, 1.8, 0xe8e8e8, 0.25);
}
