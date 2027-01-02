'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · o adestramento no campo de terra dos Escolapios
   Trece rapaces duns dez anos coa roupa do equipo (camiseta vermella, pantalón azul mariño e medias vermellas; o
   porteiro, de verde) e dous adestradores. Tres exercicios á vez: slalom entre conos, rondo e tiros a porta.
   Todos inventados, mozos e mozas: non hai nomes, escudos nin marcas. Só existen preto e nas horas de adestrar.
   Coordenadas do campo: u ao longo (porterías en ±33), v ao ancho (bandas en ±18).
   ========================================================== */
const ADESTRA = { on: false, horas: [[10, 13.6], [16, 21]], C: null, t: 0, b: [] };
const AD_CORES = { shirt: '#c4232c', pants: '#1b2545', shin: '#c4232c', shoe: '#1c1c20', sleeve: true };
const AD_PEL = ['#f1c9a5', '#c98e65', '#e0ac85', '#8a5a3c', '#f6d7bd', '#d9a57c'], AD_PELO = ['#2a1c14', '#6b4a2e', '#15100e', '#b08a58', '#7a3a1e', '#43301f'];
const _adN = { neno: 1, testa: 1.42, curta: 1, manga: 'curta', baixo: 'curto', medias: 'roupa', corColo: '#f4f1ea', corPuno: '#f4f1ea', sola: '#e9e6dc', perna: 0.96 }, _adC = { ancho: 1.02, queixada: 0.44, queixo: 0.6, nariz: 0.62, meixela: 1.5, ollo: 1.16, riso: 1, cellaG: 0.8 };
const _adB = U => { for (const s of [-1, 1]) U.pano('tea', '#f4f1ea', s * 1.5708 - 0.05, s * 1.5708 + 0.05, 0.92, 1.36, 0.0125, { nu: 3, nv: 12 }); };      // ribete polos costados
const AD_TRAXES = {
  curto: _pz({ ..._adN, cara: _adC, pelo: { grosor: 0.012, tupe: 0.01 } }, (B, H, U) => _adB(U)),
  rizo: _pz({ ..._adN, cara: { ..._adC, ancho: 0.99, nariz: 0.68 }, pelo: { grosor: 0.016, rizo: 0.022 } }, (B, H, U) => _adB(U)),
  coleta: _pz({ ..._adN, muller: 1, cara: { ..._adC, queixada: 0.4, nariz: 0.58 }, pelo: { grosor: 0.013, coleta: 0.13 } }, (B, H, U) => _adB(U)),
  trenza: _pz({ ..._adN, muller: 1, cara: { ..._adC, ancho: 1.04, queixada: 0.4, nariz: 0.6 }, pelo: { grosor: 0.013, raia: 0.01, trenza: 2 } }, (B, H, U) => _adB(U)),
  porteiro: _pz({ ..._adN, curta: 0, manga: 'longa', corPuno: 'roupa', corColo: '#1b2545', medias: '#2c8a4a', luvas: '#c4232c', cara: { ..._adC, ancho: 1.0, nariz: 0.66 }, pelo: { grosor: 0.013, raia: 0.6 } }),
  mister: _pz({ corA: 'outra', corManga: 'roupa', corPuno: 'roupa', folgada: 1.3, brazo: 1.1, cara: { ancho: 1.0, queixada: 0.6, nariz: 1.05 }, pelo: { grosor: 0.01 }, sola: '#f4f1ea' }, (B, H, U) => { plumas(U, 'roupa', 0.1); GORRO.la(B, H, '#8a8f96', '#6c7178'); }),
  adestradora: _pz({ muller: 1, corA: 'outra', corManga: 'roupa', corPuno: 'roupa', folgada: 1.25, brazo: 1.08, cara: { ancho: 0.97, queixada: 0.38, nariz: 0.9 }, pelo: { grosor: 0.013, coleta: 0.13 }, sola: '#f4f1ea' }, (B, H, U) => plumas(U, 'roupa', 0.1)),
};
/* quen é quen: 0 porteiro; 1-4 tiros; 5-10 rondo (o 10, no medio); 11-13 slalom; 14 e 15 adestradores */
const AD_QUEN = ['porteiro', 'curto', 'coleta', 'rizo', 'curto', 'trenza', 'curto', 'rizo', 'coleta', 'curto', 'rizo', 'curto', 'trenza', 'coleta', 'mister', 'adestradora'];
const AD_BERROS = [['Veña, a cabeza arriba!', '¡Venga, la cabeza arriba!'], ['Moi ben visto!', '¡Muy bien visto!'], ['Co pé malo tamén!', '¡Con el pie malo también!'], ['Primeiro mirar, despois pasar!', '¡Primero mirar, después pasar!'], ['Animádevos uns a outros!', '¡Animaos unos a otros!']], AD_NENOS = [['Aquí, aquí!', '¡Aquí, aquí!'], ['Pásaa!', '¡Pásala!'], ['Boa!', '¡Buena!'], ['Mirade, a Xacia!', '¡Mirad, la Xacia!']];
const adPt = (u, v) => { const [cx, cz, , , t] = COLEXIO_SUR.futbol, c = Math.cos(t), s = Math.sin(t); return LM.comp.pt(cx + u * c - v * s, cz + u * s + v * c); };
const AD_CONOS = [0, 1, 2, 3, 4, 5].map(i => [-25 + i * 2.1, -9]), AD_ROL = 0.11;
/* a volta do slalom, en puntos cada 0,25 m */
const AD_VOLTA = (() => {
  const P = []; for (let u = -27.2; u <= -12.2; u += 0.15) P.push([u, -9 + 0.75 * Math.sin((u + 25) / 2.1 * Math.PI + Math.PI / 2) * sstep(-27.2, -25.6, u) * sstep(-12.2, -13.9, u)]);
  for (let k = 1; k <= 10; k++) { const a = -Math.PI / 2 + k / 10 * Math.PI; P.push([-12.2 + Math.cos(a) * 2, -7 + Math.sin(a) * 2]); } for (let u = -12.6; u > -27.2; u -= 0.4) P.push([u, -5]); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k / 10 * Math.PI; P.push([-27.2 + Math.cos(a) * 2, -7 + Math.sin(a) * 2]); }
  const S = [0]; for (let i = 1; i <= P.length; i++) { const a = P[i - 1], b = P[i % P.length]; S.push(S[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); } const len = S[P.length];
  return { len, at(s) { s = ((s % len) + len) % len; let a = 0, b = P.length; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; } const k = (s - S[a]) / (S[a + 1] - S[a]), p = P[a], q = P[(a + 1) % P.length]; return [lerp(p[0], q[0], k), lerp(p[1], q[1], k)]; } };
})();
/* balón de gallóns, cor por vértice */
const adBalon = () => { const g = new THREE.IcosahedronGeometry(AD_ROL, 2), P = g.attributes.position, c = new Float32Array(P.count * 3), V = new THREE.IcosahedronGeometry(1, 0).attributes.position, a = new THREE.Vector3(), b = new THREE.Vector3(); for (let i = 0; i < P.count; i += 3) { a.set(0, 0, 0); for (let j = 0; j < 3; j++) a.add(b.fromBufferAttribute(P, i + j)); a.normalize(); let m = -1; for (let k = 0; k < V.count; k++) m = Math.max(m, b.fromBufferAttribute(V, k).normalize().dot(a)); const e = m > 0.93 ? 0.03 : 0.86; for (let j = 0; j < 9; j++) c[i * 3 + j] = e; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
function* initAdestramento(scene) {
  const A = ADESTRA, vila = _rng; _rng = mulberry32(1010); const [x, z] = adPt(0, 0); A.x = x; A.z = z;
  const C = A.C = new Crowd(scene, AD_QUEN.length);
  AD_QUEN.forEach((k, i) => {
    const adulto = i > 13, nena = k === 'coleta' || k === 'trenza' || k === 'adestradora', e = cenHash(i, 7, 3);
    C.add({ state: 'adestra', immune: true, female: nena, old: false, neno: !adulto, patron: k, scale: adulto ? (nena ? 0.97 : 1.03) : 0.75 + e * 0.06, u: 0, v: 0, cara: 0, colors: { skin: AD_PEL[(i * 5 + 1) % 6], hair: AD_PELO[(i * 7 + 2) % 6], ...(adulto ? { shirt: '#1d2740', pants: nena ? '#23252c' : '#2b2f3a', shoe: '#e9e9e9', sleeve: false } : i ? AD_CORES : { ...AD_CORES, shirt: '#2f9a50', shin: '#2c8a4a', sleeve: false }) } });
  });
  { const m = C.meshes.man, c = new THREE.Color('#c4232c'); m.setColorAt(0, c); m.setColorAt(1, c); }      // as luvas, de lonxe
  yield 'adestramento'; for (const p of C.peds) { const n = Object.keys(FIG.xeo).length; patronDe(p); if (Object.keys(FIG.xeo).length > n) yield 'adestramento'; }
  // conos, discos do rondo, bolsa coa roupa, botellas e balóns de reserva: unha soa peza
  const L = [], pon = (g, cor, u, y, v) => { const [a, b] = adPt(u, v); xform(g, a, groundH(a, b) + 0.07 + y, b); L.push([g, cor]); }, cono = (u, v) => { pon(new THREE.ConeGeometry(0.1, 0.3, 9), '#f0701c', u, 0.16, v); pon(new THREE.CylinderGeometry(0.066, 0.05, 0.06, 9), '#f4f1ea', u, 0.18, v); pon(boxGeo(0.25, 0.025, 0.25), '#d85f14', u, 0.012, v); };
  for (const [u, v] of AD_CONOS) cono(u, v); for (const v of [-2.2, 2.2]) cono(22.5, v); for (let k = 0; k < 10; k++) pon(new THREE.CylinderGeometry(0.05, 0.1, 0.05, 10), k % 2 ? '#e8d53a' : '#3a8ad0', Math.cos(k * 0.6283) * 5.7, 0.025, Math.sin(k * 0.6283) * 5.7);
  pon(boxGeo(0.8, 0.34, 0.36), '#1d2740', 6, 0.17, -16.4); pon(boxGeo(0.82, 0.05, 0.1), '#c4232c', 6, 0.3, -16.4); for (let k = 0; k < 7; k++) { pon(new THREE.CylinderGeometry(0.032, 0.035, 0.2, 7), k % 3 ? '#9cc8dc' : '#dfe6e8', 7 + k * 0.16, 0.1, -16.3 - (k % 2) * 0.14); pon(new THREE.CylinderGeometry(0.014, 0.018, 0.04, 6), '#2f6fa8', 7 + k * 0.16, 0.22, -16.3 - (k % 2) * 0.14); }
  const malla = mergeGeos(L.map(([g, c]) => colorize(g, c))); A.trastes = new THREE.Mesh(malla, std({ vertexColors: true, roughness: 0.75, envMapIntensity: 0.4 })); A.trastes.castShadow = A.trastes.receiveShadow = true;
  // cinco balóns en xogo e catro xunto á bolsa
  const B = A.balons = new THREE.InstancedMesh(adBalon(), std({ vertexColors: true, roughness: 0.5 }), 9); B.frustumCulled = false; B.castShadow = true; B.userData.vivo = true; B.instanceMatrix.setUsage(THREE.DynamicDrawUsage); const M = new THREE.Matrix4(); [[5.1, -16.5], [4.85, -16.2], [5.25, -16.15], [4.6, -16.5]].forEach(([u, v], k) => { const [a, b] = adPt(u, v); B.setMatrixAt(5 + k, M.makeTranslation(a, groundH(a, b) + 0.07 + AD_ROL, b)); });
  for (let i = 0; i < 5; i++) A.b.push({ u: 0, v: 0, y: 0, q: new THREE.Quaternion() }); scene.add(A.trastes, B);
  adCero(); adVer(false); _rng = vila;
}
function adVer(v) { const A = ADESTRA; A.on = v; for (const k in A.C.meshes) A.C.meshes[k].visible = v; A.trastes.visible = A.balons.visible = v; if (!v) for (const p of A.C.peds) if (p.fig) p.fig.agocha(); }
/* todos ao seu sitio */
function adCero() {
  const A = ADESTRA, P = A.C.peds, pon = (i, u, v, c) => Object.assign(P[i], { u, v, cara: c, _sm: null });
  A.T = { fase: 'agarda', t: 0.8, cola: [1, 2, 3, 4], quen: 1, volve: [], meta: 0, para: true }; A.R = { de: 5, a: 7, t: 0, voa: 0, n: 0 }; A.fala = 5;
  pon(0, 32, 0, -Math.PI); for (let k = 0; k < 4; k++) pon(1 + k, 13 - k * 1.2, 0, 0); for (let k = 0; k < 5; k++) { const a = k * 1.2566 + 0.3; pon(5 + k, Math.cos(a) * 4.9, Math.sin(a) * 4.9, a + Math.PI); } pon(10, 0.5, 0, 0);
  for (let k = 0; k < 3; k++) pon(11 + k, ...AD_VOLTA.at(k * AD_VOLTA.len / 3), 0); pon(14, 17.5, 4.6, -1.9); pon(15, -19, -11.6, 1.5); Object.assign(A.b[4], { u: 13.5, v: 0.1, y: 0 });
}
/* corre cara a un punto do campo; devolve o que falta */
function adVai(p, u, v, vel, dt) { const a = u - p.u, b = v - p.v, l = Math.hypot(a, b); if (l < 0.06) { p.vel = 0; return 0; } const q = Math.min(1, vel * dt / l); p.u += a * q; p.v += b * q; p.vel = vel * Math.min(1, l * 2); p.cara = Math.atan2(b, a); return l * (1 - q); }
const adMira = (p, u, v) => { p.cara = Math.atan2(v - p.v, u - p.u); };
const adPasa = (p) => { p.golpe = 0.42; };      // arma a perna: o contacto é ao empezar a conta
/* slalom: tres rapaces a balón controlado, sempre á mesma distancia */
function adSlalom(P, b, dt) {
  const A = ADESTRA; for (let k = 0; k < 3; k++) { const p = P[11 + k], s = A.t * 2.35 + k * AD_VOLTA.len / 3, [u, v] = AD_VOLTA.at(s), [u2, v2] = AD_VOLTA.at(s + 0.35), toque = 0.5 - 0.5 * Math.cos(s * 3.1), [bu, bv] = AD_VOLTA.at(s + 0.42 + toque * 0.3); p.u = u; p.v = v; p.cara = Math.atan2(v2 - v, u2 - u); p.vel = 2.35; p.nod = 0.28; adBola(b[k], bu, bv, 0); }
}
/* rondo: cinco en roda pasan e quen está no medio persegue o balón */
function adRondo(P, b, dt) {
  const R = ADESTRA.R, o = P[R.de], d = P[R.a], B = b[3]; R.t += dt; const pe = (p, e) => [p.u + Math.cos(p.cara) * e, p.v + Math.sin(p.cara) * e];
  const D = 0.62 + Math.hypot(o.u - d.u, o.v - d.v) * 0.035; if (!R.voa) { adMira(o, d.u, d.v); const [u, v] = pe(o, 0.36); adBola(B, lerp(B.u, u, Math.min(1, dt * 9)), lerp(B.v, v, Math.min(1, dt * 9)), 0); if (R.t > 0.62) { R.voa = 1; R.t = 0; R.u = B.u; R.v = B.v; adPasa(o); } }
  else { const k = Math.min(1, R.t / D), [u, v] = pe(d, 0.36), e = 1 - (1 - k) * (1 - k * 0.35); adBola(B, lerp(R.u, u, e), lerp(R.v, v, e), 0); if (k >= 1) { R.voa = 0; R.t = 0; R.n++; const vello = R.de; R.de = R.a; const L = [5, 6, 7, 8, 9].filter(i => i !== R.de && i !== vello); R.a = L[Math.floor(cenHash(R.n, 3, 9) * 3) % 3]; } }
  for (let i = 5; i < 10; i++) { const p = P[i]; if (i !== R.de || R.voa) adMira(p, B.u, B.v); p.vel = 0; p.nod = 0.15; p.agacha = i === R.a ? 0.1 : 0.04; }
  const m = P[10], f = P[R.voa ? R.a : R.de], r = Math.hypot(f.u, f.v) || 1; if (adVai(m, f.u / r * 2.9, f.v / r * 2.9, 2.5, dt) < 0.2) adMira(m, B.u, B.v); m.nod = 0.12;
}
/* tiros a porta: sae o primeiro da cola, conduce entre dous conos, chuta, e o porteiro tírase ou recolle do fondo */
function adTiros(P, b, dt) {
  const T = ADESTRA.T, B = b[4], g = P[0], p = P[T.quen]; T.t -= dt;
  T.cola.forEach((i, k) => { const q = P[i]; if (T.fase === 'vai' && i === T.quen) return; if (adVai(q, 13 - k * 1.2, (k % 2) * 0.35, 1.7, dt) < 0.1) adMira(q, 33, 0); q.nod = 0; });
  T.volve = T.volve.filter(o => { const q = P[o.i], [u, v] = o.P[0]; if (adVai(q, u, v, 2.3, dt) < 0.2) o.P.shift(); if (o.P.length) return true; T.cola.push(o.i); return false; });
  const porta = (v, vel) => { if (adVai(g, 32, v, vel, dt) < 0.3) g.cara = Math.PI; }; g.agacha = 0.16; g.nod = 0.05; g.ladea = lerp(g.ladea || 0, 0, Math.min(1, dt * 4)); g.pulo = 0;
  if (T.fase === 'agarda') { porta(0, 1.6); if (T.t < 0 && Math.hypot(p.u - 13, p.v) < 0.2) { T.fase = 'vai'; T.v0 = (cenHash(T.meta, 1, 4) - 0.5) * 2.4; } }
  else if (T.fase === 'vai') {
    adVai(p, 24.2, T.v0, 3.1, dt); p.nod = 0.25; porta(T.v0 * 0.35, 1); const s = 0.5 - 0.5 * Math.cos(p.u * 2.6); adBola(B, Math.max(B.u, p.u + 0.38 + s * 0.3), lerp(B.v, p.v, Math.min(1, dt * 6)), 0);
    if (p.u > 24) { T.meta++; const h = cenHash(T.meta, 5, 2), lado = h < 0.5 ? -1 : 1; Object.assign(T, { fase: 'tiro', t: 0, d: 0, u0: B.u, b0: B.v, vt: lado * (1.1 + cenHash(T.meta, 8, 6) * 1.7), h: 0.25 + cenHash(T.meta, 2, 8) * 1.3, para: cenHash(T.meta, 9, 1) < 0.5 }); T.vai = T.para || cenHash(T.meta, 4, 4) < 0.6 ? T.vt : -T.vt * 0.7; adPasa(p); T.cola.shift(); T.volve.push({ i: T.quen, P: [[25.4, T.v0], [23, 7.5], [11, 6.5], [7.6, 1.5]] }); }
  } else if (T.fase === 'tiro') {
    T.d += dt; const fin = T.para ? 31.7 : 34, k = Math.min(1, T.d / (T.para ? 0.62 : 0.78)), s = sstep(0.2, 0.62, T.d), l = Math.sign(T.vai); adBola(B, lerp(T.u0, fin, k), lerp(T.b0, T.vt, k), Math.max(0, lerp(0, T.h, k) + Math.sin(k * Math.PI) * 0.25));
    g.u = 32; g.cara = Math.PI; g.v = T.v0 * 0.35 + (T.vai - l * 1.25 - T.v0 * 0.35) * s; g.ladea = -l * 1.25 * s; g.pulo = Math.sin(Math.min(1, T.d / 0.8) * Math.PI) * Math.min(0.5, T.h * 0.4); g.arms = [-2.75, 0.12, 0.15, -2.75, -0.12, 0.15]; g.agacha = 0.1;
    if (k >= 1) { T.fase = 'cae'; T.t = 0.75; T.y = B.y; T.vy = 0; T.l = l; if (!T.para) { T.festa = T.quen; P[T.quen].festa = 1.6; } }
  } else if (T.fase === 'cae') {      // o balón cae e bota; o porteiro érguese
    T.vy -= 9.8 * dt; T.y += T.vy * dt; if (T.y < 0) { T.y = 0; T.vy *= -0.45; if (Math.abs(T.vy) < 0.5) T.vy = 0; } adBola(B, B.u, lerp(B.v, T.vt * 0.96, dt), T.y); const s = sstep(0.1, 0.7, T.t); g.ladea = -T.l * 1.25 * s; if (s > 0.3) g.arms = [-2.75 * s, 0.12, 0.15, -2.75 * s, -0.12, 0.15]; if (T.t < 0) T.fase = 'colle';
  } else if (T.fase === 'colle') {      // vai por el, por dentro da rede se fai falta
    const u = Math.min(33.9, B.u + 0.42); B.y = Math.max(0, B.y - dt); if (adVai(g, u, B.v, 1.9, dt) < 0.12) { T.fase = 'mira'; T.t = 0.5; } adBola(B, B.u, B.v, B.y);
  } else if (T.fase === 'mira') { adMira(g, 13, 0); g.vel = 0; if (T.t < 0) { adPasa(g); T.fase = 'devolve'; T.d = 0; T.u0 = B.u; T.b0 = B.v; T.quen = T.cola[0]; } }
  else if (T.fase === 'devolve') { T.d += dt; const k = Math.min(1, T.d / 2.3), e = 1 - (1 - k) * (1 - k * 0.6); adBola(B, lerp(T.u0, 13.45, e), lerp(T.b0, 0.05, e), 0); if (T.d > 0.5) porta(0, 1.6); if (k >= 1) { T.fase = 'agarda'; T.t = 0.5; } }
}
function adMister(P, dt) {
  const t = ADESTRA.t; for (const i of [14, 15]) {
    const p = P[i], R = i === 14 ? [[17.5, 4.6], [17.5, 4.6], [9.6, 4.4]] : [[-19, -11.6], [-13.5, -11.8], [-24, -11.6]], c = Math.floor((t + i * 7) / 14), [u, v] = R[c % 3]; if (adVai(p, u, v, 1.1, dt) < 0.15) { const b = ADESTRA.b[i === 14 ? 4 : 1]; adMira(p, b.u, b.v); }
    const k = (t + i * 3.3) % 9; if (p.vel) p.arms = null; else if (k < 1.6) { const s = Math.sin(Math.min(1, k / 1.6) * Math.PI); p.arms = [-1.5 * s, -0.1, 0.25, -0.35, -0.1, 0.9]; } else if (k > 5 && k < 7.4) { const a = Math.abs(Math.sin(k * 8)) * 0.14; p.arms = [-0.95, 0.32 - a, 1.05, -0.95, -0.32 + a, 1.05]; } else p.arms = i === 14 ? [0.45, -0.25, 0.75, 0.45, 0.25, 0.75] : [-0.55, 0.42, 1.55, -0.5, -0.42, 1.6];
    p.talking = k < 1.6; p.nod = 0.06;
  }
}
/* move un balón rodando segundo o que avanza */
const _adE = new THREE.Vector3(), _adQ = new THREE.Quaternion(), _adM = new THREE.Matrix4(), _adV = new THREE.Vector3(), _adU = new THREE.Vector3(1, 1, 1);
function adBola(b, u, v, y) { b.du = u - b.u; b.dv = v - b.v; b.u = u; b.v = v; b.y = y; }
function updateAdestramento(dt) {
  const A = ADESTRA; if (!A.C) return; const c = camera.position, d = Math.hypot(A.x - c.x, A.z - c.z);
  const hora = A.horas.some(([a, b]) => G.hour >= a && G.hour < b) && TEMPO.chu < 0.4, pode = d < 210 && !CINE.on && !G.cine && !estFinal(), ve = naVista(A.x, A.z, 120);
  if (!A.on) { if (pode && hora && (d > 150 || !ve || !A.visto)) { adCero(); adVer(true); } else A.visto = d < 210 && (A.visto || pode); if (!A.on) return; } else if (!pode && (d > 225 || d <= 210) || !hora && !ve) { adVer(false); A.visto = d < 210 && !CINE.on && !G.cine; return; }
  A.visto = true; if (dt <= 0) return; dt = Math.min(dt, 0.05); A.t += dt; const P = A.C.peds, me = G.player.ped, [, , , , t] = COLEXIO_SUR.futbol;
  for (const p of P) { p.vel = 0; p.agacha = 0; if (!p.npcArms) p.arms = null; }
  adSlalom(P, A.b, dt); adRondo(P, A.b, dt); adTiros(P, A.b, dt); adMister(P, dt);
  for (const p of P) {
    let [x, z] = adPt(p.u, p.v); const a = x - me.x, b = z - me.z, l = Math.hypot(a, b), perto = Math.abs(me.y - (p.y || 0)) < 1.6; if (perto && l < 0.8) { const k = 0.8 / Math.max(0.05, l); x = me.x + a * k; z = me.z + b * k; }      // esquivan a quen cruce o campo
    const [x1, z1] = adPt(p.u + Math.cos(p.cara), p.v + Math.sin(p.cara)), [x0, z0] = adPt(p.u, p.v), corre = p.vel > 1.9; p.x = x; p.z = z; p.y = groundH(x, z) + 0.07 + (p.pulo || 0); p.yaw = Math.atan2(x1 - x0, z1 - z0); p.speed = p.vel;
    p.walk = lerp(p.walk, p.vel > 0.1 ? 1 : 0, Math.min(1, dt * 9)); p.run = lerp(p.run, corre ? 0.62 : 0, Math.min(1, dt * 6)); p.phase += dt * p.vel * (corre ? 3.3 : 4.3) / p.scale; p.sit = p.agacha || 0;
    p.golpe = Math.max(0, (p.golpe || 0) - dt); p.chuta = p.golpe > 0 ? Math.sin(p.golpe / 0.42 * Math.PI) * 0.95 : 0;
    if (p.festa > 0) { p.festa -= dt; p.arms = [-2.7, -0.35, 0.3, -2.7, 0.35, 0.3]; p.y += Math.abs(Math.sin(p.festa * 6)) * 0.12; }
    p.look = l < 7 && perto && !p.vel ? clamp(angDiff(p.yaw, Math.atan2(-a, -b)), -0.9, 0.9) : 0; A.C.pose(p);
  }
  A.b.forEach((b, i) => { const [x, z] = adPt(b.u, b.v), [x1, z1] = adPt(b.u + (b.du || 0), b.v + (b.dv || 0)), a = x1 - x, e = z1 - z, l = Math.hypot(a, e); if (l > 1e-4) { _adE.set(e / l, 0, -a / l); b.q.premultiply(_adQ.setFromAxisAngle(_adE, Math.min(l, 1) / AD_ROL)); } _adV.set(x, groundH(x, z) + 0.07 + AD_ROL + b.y, z); A.balons.setMatrixAt(i, _adM.compose(_adV, b.q, _adU)); }); A.balons.instanceMatrix.needsUpdate = true;
  A.C.flush();
  // de cando en vez, unha voz
  if ((A.fala -= dt) < 0) { A.fala = 7 + Math.random() * 7; if (Math.hypot(A.x - me.x, A.z - me.z) < 45 && poboPodeFalar()) { const ad = Math.random() < 0.6, i = ad ? 14 + (Math.random() < 0.5 ? 1 : 0) : 5 + Math.floor(Math.random() * 5), L = ad ? AD_BERROS : AD_NENOS, q = L[Math.floor(Math.random() * L.length)]; poboGlobo(P[i], LANG === 'es' ? q[1] : q[0], 2.6); } }
}
