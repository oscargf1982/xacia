'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · A fuga de Iago (capítulo 3, paso «chase»)
   Iago sae do parque e dá a volta ao centro: avenida de Galicia, Cardeal,
   rúa do Comercio, Praza do Doutor Goyanes, A Ponte Vella e Santa Clara.
   A carreira ten tres treitos. En cada un vai fresco un bo anaco e logo cansa;
   ao alcanzalo canso, nos dous primeiros escápase cun esprint e no terceiro para.
   Nunca se perde: se a Xacia queda moi atrás, agárdaa tocando o timbre.
   Se ninguén o colle, segue dando voltas ao circuíto.
   ========================================================== */
const FUGA_T = [230, 210, 190];      // metros que aguanta fresco en cada treito
const FUGA_TOCA = 3;                 // distancia á que se alcanza
const FUGA_LONXE = 85, FUGA_VOLVE = 45;   // a esta distancia para a agardar, e a esta outra volve arrincar
// saída do parque dende a volta da fonte, e circuíto pechado polas rúas (coordenadas do mapa)
const FUGA_ANG = 5.25, FUGA_SAE = [[-208.5, 486.5], [-225, 477], [-258, 459.5], [-262, 447], [-250, 413], [-230, 397], [-210, 381]];
const FUGA_RUAS = [[-202, 382], [-182, 399], [-163, 413], [-143, 432], [-119, 400], [-106, 378], [-92, 357], [-79, 334], [-68, 321], [-46, 301], [-23, 281], [-14, 275], [-23, 263], [-72, 193], [-74, 179], [-108, 179], [-121, 176], [-175, 165], [-190, 162],
  [-205, 179], [-226, 201], [-237, 212], [-257, 236], [-275, 255], [-301, 268], [-326, 281], [-306, 297], [-265, 331], [-244, 348], [-210, 376]];

/* esquinas redondeadas e un punto cada metro e medio; en cada un, canto hai que apartarse do eixe */
function fugaTraza(P, pecha) {
  const Q = [], n = P.length, d = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), vai = (a, b, m) => { const k = m / (d(a, b) || 1); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  for (let i = 0; i < n; i++) {
    if (!pecha && (i === 0 || i === n - 1)) { Q.push(P[i]); continue; }
    const v = P[i], a = P[(i + n - 1) % n], b = P[(i + 1) % n], r = Math.min(6, d(a, v) * 0.45, d(v, b) * 0.45), p = vai(v, a, r), q = vai(v, b, r);
    for (let k = 0; k <= 5; k++) { const t = k / 5, u = 1 - t; Q.push([u * u * p[0] + 2 * u * t * v[0] + t * t * q[0], u * u * p[1] + 2 * u * t * v[1] + t * t * q[1]]); }
  }
  if (pecha) Q.push(Q[0]);
  const L = []; let resto = 0;
  for (let i = 1; i < Q.length; i++) { const l = d(Q[i - 1], Q[i]); let s = resto; for (; s < l; s += 1.5) L.push(vai(Q[i - 1], Q[i], s)); resto = s - l; }
  return L;
}
const fugaLibre = (x, z) => { const y = groundH(x, z); return !inRiver(x, z) && [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]].every(([a, b]) => vLibre(x + a, z + b, y)); };
function fugaLados(L, pecha) {
  const n = L.length, Q = [], D = L.map(([x, z], i) => {
    const a = L[pecha ? (i + n - 1) % n : Math.max(0, i - 1)], b = L[pecha ? (i + 1) % n : Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
    const q = nearRoad(x, z, r => r.type === 'car'), quer = q.r && q.d < q.r.hw ? q.r.hw * 0.42 : 0; Q.push(quer);      // na calzada, pola dereita
    for (const o of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 2.6, -2.6, 3.2, -3.2]) if (fugaLibre(x + nx * (quer + o), z + nz * (quer + o))) return o;
    return 0;
  });
  // apártase un pouco antes de cada estorbo e volve un pouco despois, sen bandazos
  const veciños = (i, m, f) => { for (let k = -m; k <= m; k++) { const j = pecha ? (i + k + n) % n : i + k; if (j >= 0 && j < n) f(j); } };
  const O = D.map((_, i) => { let d = 0; veciños(i, 4, j => { if (Math.abs(D[j]) > Math.abs(d)) d = D[j]; }); return Q[i] + d; });
  return O.map((_, i) => { let s = 0, c = 0; veciños(i, 3, j => { s += O[j]; c++; }); return s / c; });
}
let FUGA = null;       // o circuíto só se calcula unha vez
function fugaComeza(n) {
  if (!FUGA) { const L = fugaTraza(FUGA_RUAS, true); FUGA = { L, O: fugaLados(L, true) }; }
  // da volta á fonte, polo arco que lle quede, ata a saída do parque
  const P = [], volta = Math.PI * 2; let a = n.ang % volta, f = FUGA_ANG; while (f < a + 0.15) f += volta; for (; a < f; a += 0.05) P.push(rondaPt(a)); P.push(rondaPt(f));
  const L = fugaTraza(P.concat(FUGA_SAE, [FUGA.L[0]]), false);
  n.fuga = { L, O: L.map(() => 0), s: 0, circ: false, treito: 0, m: 0, canso: false, cansoT: 0, esprint: 0, salvo: 0, agarda: false, para: false, lado: 0, desvio: 0, yaw: n.p.yaw, y: n.p.y, x: n.p.x, z: n.p.z };
  toast(`${nomeDe('iago')}: «${trad('Se o queres, vén por el! Unha volta pola vila!')}»`, 5); anxoTimbre(n.bici.position);
}
/* a s metros do percorrido: canto se aparta do eixe ou, se xa se lle di `lado`, o punto */
function fugaPt(F, s, lado) {
  let L = F.L, O = F.O, i = s / 1.5;
  if (F.circ || i >= L.length - 1) { if (!F.circ) i -= L.length - 1; L = FUGA.L; O = FUGA.O; }
  const pecha = L === FUGA.L, m = L.length; if (pecha) i %= m;
  const a = Math.floor(i), k = i - a, b = pecha ? (a + 1) % m : a + 1, c = pecha ? (a + m - 1) % m : Math.max(0, a - 1), dx = L[b][0] - L[c][0], dz = L[b][1] - L[c][1], l = Math.hypot(dx, dz) || 1, o = lado === undefined ? lerp(O[a], O[b], k) : lado;
  if (lado === undefined) return o;
  return [lerp(L[a][0], L[b][0], k) - dz / l * o, lerp(L[a][1], L[b][1], k) + dx / l * o];
}
const fugaPaso = X => X && !X.done && X.def.steps[X.s];
/* ¿manda a fuga sobre Iago? Tamén mentres dá o anaco e, despois, ata que ninguén o mira */
function fugaActiva(n) {
  const S = fugaPaso(XA.mission), corre = S && S.t === 'chase' && S.npc === 'iago';
  if (CINE.on) return false;
  if (corre) { if (!n.fuga && XA.mission.started) fugaComeza(n); return !!n.fuga; }
  if (!n.fuga) return false;
  if (S && S.npc === 'iago') return true;
  if (ESC.on || Math.hypot(camera.position.x - n.p.x, camera.position.z - n.p.z) > 130) { n.fuga = null; return false; }
  n.fuga.para = false; return true;
}
function fugaVelocidade(F, d, corre) {
  if (F.para) return 0; if (!corre) return 5;
  if (F.agarda) return 0;
  if (F.esprint > 0) return 19;
  if (F.canso) return Math.max(3, (d > 40 ? 5 : 7) - F.cansoT * 0.12);     // cada vez máis amodo: mesmo andando se alcanza
  // fresco: canto máis preto a ten, máis aperta
  return d < 10 ? lerp(18, 14, d / 10) : d < 24 ? lerp(14, 10, (d - 10) / 14) : d < 45 ? lerp(10, 8, (d - 24) / 21) : lerp(8, 5, clamp((d - 45) / 35, 0, 1));
}
function fugaMove(n, dt) {
  const F = n.fuga, p = n.p, me = G.player.ped, X = XA.mission, S = fugaPaso(X), corre = S && S.t === 'chase' && X.started && !G.dialog && !F.para;
  const d = Math.hypot(me.x - p.x, me.z - p.z), di = t => toast(`${nomeDe('iago')}: «${trad(t)}»`, 4);
  F.esprint -= dt; F.salvo -= dt; if (corre) F.cansoT += dt;
  if (corre) {
    if (!F.agarda && d > FUGA_LONXE && F.esprint <= 0) { F.agarda = true; F.timbre = 0; di('Xa te cansaches? Agárdote aquí!'); }
    else if (F.agarda && d < FUGA_VOLVE) F.agarda = false;
    if (F.agarda && (F.timbre -= dt) <= 0) { F.timbre = 5; anxoTimbre(n.bici.position); }
    if (!F.canso && F.m > FUGA_T[F.treito]) { F.canso = true; F.cansoT = 0; toast(trad('{0} vai canso. Agora!', nomeDe('iago')), 3); }
    if (xhNear(me, p, FUGA_TOCA, 4) && F.salvo <= 0) {
      if (F.canso && F.treito === FUGA_T.length - 1) { F.para = true; G.sfx.ding(); }
      else {
        // escápase: canso, cambia de treito; fresco, só foi un susto
        F.esprint = 2.4; F.salvo = 3.5; F.agarda = false; anxoTimbre(n.bici.position);
        if (F.canso) { F.canso = false; F.m = 0; F.treito++; G.sfx.ding(); di(F.treito === 1 ? 'Case! Pero aínda me quedan pernas!' : 'Uf! Un esprint máis e xa non podo!'); }
        for (let i = 0; i < 16; i++) world.smoke.emit(p.x, p.y + 0.1, p.z, (Math.random() - 0.5) * 4, Math.random() * 1.5, (Math.random() - 0.5) * 4, 0.3, 0.9, 0xd8cdb8, 0.6);
      }
    }
    if (F.canso && Math.random() < dt * 7) world.smoke.emit(p.x, p.y + 1.5, p.z, (Math.random() - 0.5) * 1.6, 1.2, (Math.random() - 0.5) * 1.6, 0.05, 0.6, 0x9be8ff, 0.9);     // súa
  }
  // coches: apártase ao lado que teña máis sitio
  let quer = 0; const fx = Math.sin(F.yaw), fz = Math.cos(F.yaw), look = 5 + n.vel * 0.9;
  for (const v of world.vehicles) { const rx = v.x - p.x, rz = v.z - p.z, al = rx * fx + rz * fz; if (al < -3 || al > look) continue; const lat = rx * -fz + rz * fx + F.desvio, m = v.t.W / 2 + 1; if (Math.abs(lat) < m) { const o = lat > 0 ? lat - m : lat + m; if (Math.abs(o) > Math.abs(quer)) quer = o; } }
  F.desvio = lerp(F.desvio, quer, 1 - Math.exp(-dt * 4));
  const v = fugaVelocidade(F, d, corre); n.vel = lerp(n.vel, v, 1 - Math.exp(-dt * (F.para ? 5 : v > n.vel ? 2.6 : 1.8))); const m = n.vel * dt; F.s += m; if (corre) F.m += m;
  if (!F.circ && F.s >= (F.L.length - 1) * 1.5) { F.s -= (F.L.length - 1) * 1.5; F.circ = true; }
  F.lado = lerp(F.lado, fugaPt(F, F.s + 1.5), 1 - Math.exp(-n.vel * dt / 2.5));      // sen saltos ao cambiar de lado
  const l = F.lado + F.desvio, [x, z] = fugaPt(F, F.s, l), [x2, z2] = fugaPt(F, F.s + 1.6, l);
  F.yaw += angDiff(F.yaw, Math.atan2(x2 - x, z2 - z)) * (1 - Math.exp(-dt * 12)); F.y = lerp(F.y, groundH(x, z), 1 - Math.exp(-dt * 18));
  return [x, z, F.y, F.yaw];
}
