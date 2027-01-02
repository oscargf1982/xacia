'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · o bus urbano: percorrido e horario
   Hai un só autobús. Como unha hora do xogo dura un minuto, ningún autobús podería facer a volta enteira en hora
   a unha velocidade crible: por iso só se move de verdade polas rúas próximas á xogadora. Sae de fóra da vista
   co tempo xusto para chegar á parada máis próxima á hora do cartel, fai as paradas seguintes e, cando se perde
   de vista, volve quedar pendente do horario. O modelo está en js/busmodelo.js e o horario en js/busdatos.js.
   ========================================================== */
const BUS_LONXE = 275;        // de tan lonxe case non se ve entrar; con máis distancia as viaxes alónganse e sáltase saídas
const BUS_VEL = 11, BUS_FREA = 1.7, BUS_PARA = 4;   // m/s, m/s², segundos coas portas abertas
const BUS = { v: null, liñas: [], paradas: new Map(), segue: {}, falta: 0, plan: 0, r: null };

/* tramo dirixido da rúa onde para: a rúa do cartel, co portal á dereita */
function busTramo(k) {
  const [, x, z, rua0, modo] = BUS_PARADAS[k], rua = rua0.replace('~', ''), lista = []; let mellor = null, bv = 1e9;
  NODEGRID.query(x, z, 90, lista);
  for (const n of lista) for (const e of n.edges) {
    if (e.road.type !== 'car' || e.blocked || e.wrong || (rua && !(e.road.name || '').includes(rua)) || (!rua && e.road.cls === 'service')) continue;
    const ux = (e.to.x - n.x) / e.len, uz = (e.to.z - n.z) / e.len, s = clamp((x - n.x) * ux + (z - n.z) * uz, 0, e.len), dx = x - n.x - ux * s, dz = z - n.z - uz * s;
    let v = Math.hypot(dx, dz); const dereita = dx * -uz + dz * ux > 0, unico = !e.rev || e.rev.wrong;
    if (modo !== 1 && !unico && dereita === (modo === 2)) v += 60;       // modo 2: «fronte ao nº»
    if (v < bv) { bv = v; mellor = { n, e, s }; }
  }
  return mellor;
}
/* camiño máis curto entre tramos dirixidos, sen contramán e evitando dar a volta no medio da rúa */
function busCamiño(A, B) {
  if (A.e === B.e) return [];
  const dist = new Map([[A.e, 0]]), prev = new Map(), feito = new Set(), heap = [[0, A.e]];
  const mete = it => { heap.push(it); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const saca = () => { const t = heap[0], u = heap.pop(); if (heap.length) { heap[0] = u; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t; };
  while (heap.length) {
    const [d, e] = saca(); if (feito.has(e)) continue; feito.add(e);
    if (e === B.e && prev.has(e)) { const C = [e]; let c = e; do { c = prev.get(c); C.unshift(c); } while (c !== A.e); return C.slice(1); }
    for (const q of e.to.edges) {
      if (q.road.type !== 'car' || q.blocked || q.wrong) continue;
      const nd = d + q.len * (q.road.cls === 'service' ? 4 : /residential|living/.test(q.road.cls) ? 1.3 : 1) + (q === e.rev ? 350 : 0);
      if (nd < (dist.has(q) ? dist.get(q) : 1e12)) { dist.set(q, nd); prev.set(q, e); mete([nd, q]); }
    }
  }
  return null;
}
/* nas rúas estreitas o carril pasa a rentes das casas ou das varandas das pontes: apártase cara ao centro o xusto, con tempo e sen bandazos */
function busAparta(L) {
  if (!BUS.casas) { BUS.casas = new Grid(20); for (const b of G.buildingsList) if (b.poly) { const q = polyBox(b.poly); BUS.casas.insert(b.poly, q.x0, q.z0, q.x1, q.z1); } }
  const casa = (x, z) => (BUS.casas.get(x, z) || []).some(q => inPoly(x, z, q)) || (G.colGrid.get(x, z) || []).some(o => o.k === 'c' && o.tag === 'rail' && Math.hypot(o.x - x, o.z - z) < o.r + 0.1), n = L.length;
  const N = L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });   // cara á esquerda
  const D = L.map(([x, z], i) => { const [nx, nz] = N[i]; for (let o = 0; o <= 3; o += 0.25) if (![-1.45, -0.7, 0.7, 1.45].some(k => casa(x + nx * (o + k), z + nz * (o + k)))) return o; return 0; });
  const M = D.map((_, i) => { let m = 0; for (let k = Math.max(0, i - 5); k <= Math.min(n - 1, i + 5); k++) m = Math.max(m, D[k]); return m; });
  return L.map(([x, z], i) => { let q = 0, c = 0; for (let k = Math.max(0, i - 4); k <= Math.min(n - 1, i + 4); k++) { q += M[k]; c++; } q /= c; return [x + N[i][0] * q, z + N[i][1] * q]; });
}
/* un percorrido: puntos cada metro e medio polo carril dereito, velocidade máxima en cada un e onde cae cada parada */
function busTraza(def) {
  const ids = def.p.split(' '), T = ids.map(k => BUS.paradas.get(k) || (BUS.paradas.set(k, busTramo(k)), BUS.paradas.get(k)));
  if (T.includes(null)) { console.warn('bus: paradas sen rúa', ids.filter((k, i) => !T[i]).join(' ')); return null; }
  const tramos = [{ e: T[0].e, n: T[0].n }], onde = [0];
  for (let i = 1; i < T.length; i++) {
    const C = busCamiño(T[i - 1], T[i]); if (!C) { console.warn('bus: sen camiño', ids[i - 1], ids[i]); return null; }
    for (const e of C) tramos.push({ e, n: e.rev.to }); onde.push(tramos.length - 1);
  }
  const dir = t => [(t.e.to.x - t.n.x) / t.e.len, (t.e.to.z - t.n.z) / t.e.len], P = [];
  const lado = (t, x, z) => { const [ux, uz] = dir(t), o = laneOffset(t.e.road); return [x - uz * o, z + ux * o]; };
  P.push(lado(tramos[0], tramos[0].n.x, tramos[0].n.z));
  for (let i = 1; i < tramos.length; i++) {
    const a = tramos[i - 1], b = tramos[i], [ax, az] = dir(a), [bx, bz] = dir(b), c = ax * bx + az * bz, x = b.n.x, z = b.n.z;
    if (c > -0.5) { const oa = laneOffset(a.e.road), ob = laneOffset(b.e.road), k = 1 / (1 + c); P.push([x + (-az * oa - bz * ob) * k, z + (ax * oa + bx * ob) * k]); }
    else { const p = lado(a, x, z), q = lado(b, x, z); P.push(p, [(p[0] + q[0]) / 2 + ax * 4, (p[1] + q[1]) / 2 + az * 4], q); }
  }
  const u = tramos[tramos.length - 1]; P.push(lado(u, u.e.to.x, u.e.to.z));
  const L = busAparta(fugaTraza(P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 0.3), false)), n = L.length;
  // paradas: o punto do trazado máis próximo, sempre cara a diante
  const par = []; let i0 = 0;
  ids.forEach((k, j) => {
    const t = T[j], [ux, uz] = dir(t), [x, z] = lado(t, t.n.x + ux * t.s, t.n.z + uz * t.s); let bi = i0, bd = 1e9;
    for (let i = i0; i < n; i++) { const d = Math.hypot(L[i][0] - x, L[i][1] - z); if (d < bd - 0.01) { bd = d; bi = i; } if (bd < 4 && d > bd + 25) break; }
    par.push({ k, i: bi, x, z, ux, uz, hw: t.e.road.hw, d: bd }); i0 = bi;
  });
  // velocidade: menos nas curvas, e freando con tempo
  const V = new Float32Array(n).fill(BUS_VEL);
  for (let i = 3; i < n - 3; i++) { const a = Math.atan2(L[i][0] - L[i - 3][0], L[i][1] - L[i - 3][1]), b = Math.atan2(L[i + 3][0] - L[i][0], L[i + 3][1] - L[i][1]), g = Math.abs(angDiff(a, b)); if (g > 0.05) V[i] = clamp(Math.sqrt(1.9 * 4.5 / g), 2.6, BUS_VEL); }
  for (let i = n - 2; i >= 0; i--) V[i] = Math.min(V[i], Math.sqrt(V[i + 1] ** 2 + 2 * BUS_FREA * 1.5));
  for (let i = 1; i < n; i++) V[i] = Math.min(V[i], Math.sqrt(V[i - 1] ** 2 + 2 * 1.4 * 1.5));
  // segundos dende o principio, contando as paradas
  const C = new Float32Array(n), eP = new Set(par.filter(p => BUS_PARADAS[p.k][0]).map(p => p.i)); for (let i = 1; i < n; i++) C[i] = C[i - 1] + 1.5 / V[i] + (eP.has(i - 1) ? BUS_PARA + 7 : 0);
  const saidas = def.v.flatMap(([hs, m]) => { const M = m.split(' ').map(Number); return hs.map(h => M.map(q => h * 60 + q)); });
  return { ids, L, V, C, par, saidas };
}
/* minuto do cartel no punto i dunha saída: exacto nas paradas e repartido entre elas */
function busMinuto(l, M, i) {
  const p = l.par; let j = 1; while (j < p.length - 1 && p[j].i < i) j++;
  const a = p[j - 1], b = p[j], t = clamp((i - a.i) / Math.max(1, b.i - a.i), 0, 1); return M[j - 1] + (M[j] - M[j - 1]) * t;
}
function busHoras(k) { const H = []; for (const d of BUS_LIÑAS) { const j = d.p.split(' ').indexOf(k); if (j >= 0) for (const [hs, m] of d.v) for (const h of hs) H.push(h * 60 + +m.split(' ')[j]); } return H.sort((a, b) => a - b); }
const busHora = m => `${Math.floor(m / 60) % 24}:${String(Math.round(m) % 60).padStart(2, '0')}`;

/* coa Xacia enriba o bus non remata nunca: ao chegar á derradeira parada dá a volta e enlaza co percorrido contrario */
const BUS_IDA = `m203 m163 m121 m63 m43 ca24 cs199 po57 po1 sp8 ${BUS_C} ${BUS_O}`, BUS_VOLTA = `gas ch131 ch69 ch1 card36 ${BUS_R}`;
const BUS_SEGUE = { chpb: ['corr', BUS_VOLTA], asilo: ['po1', BUS_VOLTA], oeste: ['chpb', BUS_VOLTA], m228: ['m194', BUS_IDA], norte: ['m228', BUS_IDA], ca19: ['cs200', 'm38 m72 m152 m194 m228 norte'] };   // [parada anterior, as que seguen]
function busEnlaza(r, k, max) {
  const l = BUS.segue[k]; if (!l) return false; const [x, z] = [0, 1].map(c => lerp(r.l.L[Math.floor(r.i)][c], r.l.L[Math.min(r.l.L.length - 1, Math.floor(r.i) + 1)][c], r.i % 1));
  let bi = -1, bd = max; const j = l.par[1].i; for (let i = Math.max(2, j - 30); i < Math.min(l.L.length - 1, j + 30); i++) { const [a, b] = l.L[i], [c, d] = l.L[i + 1], ux = c - a, uz = d - b, t = clamp(((x - a) * ux + (z - b) * uz) / (ux * ux + uz * uz || 1), 0, 1), q = Math.hypot(a + ux * t - x, b + uz * t - z); if (q < bd - 0.01) { bd = q; bi = i + t; } if (bi >= 0 && i > bi + 12) break; }
  if (bi < 0) return false;
  Object.assign(r, { l, i: bi, piv: -1, T: 0, M: null, feita: bi + 3, prox: 0, para: 0, agarda: 0 }); return true;
}
function* initBus() { BUS.v = new BusUrbano(scene); world.vehicles.push(BUS.v); BUS.liñas = []; for (const d of BUS_LIÑAS) { const l = busTraza(d); if (l) BUS.liñas.push(l); yield 'liña do bus'; }
  for (const k in BUS_SEGUE) { BUS.segue[k] = busTraza({ p: `${BUS_SEGUE[k][0]} ${k} ${BUS_SEGUE[k][1]}`, v: [] }); yield 'volta do bus'; }
  BUS.casas = null;
  G.parking = G.parking.filter(s => !BUS.liñas.some(l => l.L.some((p, i) => i % 2 === 0 && Math.abs(p[0] - s.x) < 2.3 && Math.abs(p[1] - s.z) < 2.3 && Math.hypot(p[0] - s.x, p[1] - s.z) < 2.3)));   // as prazas que lle estorban
  busPostes(scene); }
/* ¿tócalle xa a algún servizo? Escolle o punto do percorrido dende o que chega en hora á parada máis próxima, sempre
   que sexa fóra da vista. Se a Xacia agarda nunha parada, os servizos desa parada van diante dos demais. */
function busPensa() {
  const me = G.player.ped, agora = G.hour * 60, porS = G.timeScale * 60;
  let espera = null, tE = 1e9, de = 15; for (const p of BUSP.L) { const d = Math.hypot(p.x - me.x, p.z - me.z); if (d < de) { de = d; espera = p; } }
  if (espera) for (const h of espera.H) if (h > agora + 8 * porS) { tE = (h - agora) / porS; break; }
  for (const l of BUS.liñas) {
    const D = i => Math.hypot(l.L[i][0] - me.x, l.L[i][1] - me.z), sua = espera && l.par.find(p => p.k === espera.k); let piv = -1, bd = 130;
    if (sua) piv = sua.i; else for (const p of l.par) if (BUS_PARADAS[p.k][0]) { const d = D(p.i); if (d < bd) { bd = d; piv = p.i; } }
    if (piv < 0) { bd = 190; for (let i = 0; i < l.L.length; i += 6) { const d = D(i); if (d < bd) { bd = d; piv = i; } } }
    if (piv < 0) continue;
    let lonxe = piv; while (lonxe > 0 && D(lonxe) < BUS_LONXE) lonxe--;
    for (const M of l.saidas) {
      const T = busMinuto(l, M, piv), resta = (T - agora) / porS, folga = BUS_PARA + 3; if (resta < folga || l.C[piv] - l.C[lonxe] + folga < resta) continue;
      if (!sua && l.C[piv] - l.C[lonxe] + 55 > tE) continue;
      let i0 = piv; while (i0 > lonxe && l.C[piv] - l.C[i0] + folga < resta) i0--;
      if (D(i0) < BUS_LONXE - 12 && (D(i0) < 110 || busNaVista(l.L[i0][0], groundH(...l.L[i0]), l.L[i0][1]))) continue;
      BUS.r = { l, i: i0, v: 6, piv, T, M, prox: l.par.filter(p => p.i < i0).length, para: 0, feita: -1, ignora: 0, quieto: 0 }; return;
    }
  }
}
/* co balón de Luca no teito (balons.js) o bus vén a calquera hora: se ningún servizo do cartel toca xa, sae un fóra de
   horario polo percorrido máis próximo, tamén dende fóra da vista. Sen o encargo, manda sempre o cartel. */
function busExtra() {
  const me = G.player.ped; let b = null, bd = 190;
  for (const l of BUS.liñas) for (let i = 12; i < l.L.length - 40; i += 4) { const d = Math.hypot(l.L[i][0] - me.x, l.L[i][1] - me.z); if (d < bd - 0.5) { bd = d; b = { l, i }; } }
  if (!b) return; const { l, i: piv } = b, D = i => Math.hypot(l.L[i][0] - me.x, l.L[i][1] - me.z);
  let i0 = piv; while (i0 > 6 && piv - i0 < 400 && (D(i0) < 120 || D(i0) < BUS_LONXE - 30 && busNaVista(l.L[i0][0], groundH(...l.L[i0]), l.L[i0][1]))) i0--;
  if (D(i0) < 60) return;      // comeza aí mesmo: outro intento cando ela se mova
  BUS.r = { l, i: i0, v: 6, piv, T: 0, M: null, prox: l.par.filter(p => p.i < i0).length, para: 0, feita: -1, ignora: 0, quieto: 0 };
}
function updateBus(dt) {
  const B = BUS.v; if (!B) return;
  if (!G.started) { B.garda(); return; }
  if (!BUS.r) { B.garda(); BUS.plan -= dt; if (BUS.plan <= 0) { BUS.plan = 0.4; busPensa(); if (!BUS.r && baloNoBus()) busExtra(); } if (!BUS.r) return; }
  const r = BUS.r, me = G.player.ped, agora = G.hour * 60, enriba = !!XA.monta && XA.monta.v === B;
  if (enriba && !(r.para > 0)) { const q = r.l.par, u = BUS_PARADAS[q[q.length - 1].k][0] ? q[q.length - 1] : q[q.length - 2]; if (r.feita >= u.i && r.i < u.i + 6) busEnlaza(r, u.k, 1.2); }
  if (r.i > r.l.L.length - 7 && Math.hypot(B.x - me.x, B.z - me.z) < 40) busEnlaza(r, r.l.par[r.l.par.length - 1].k, 4);
  const { L, V, par } = r.l, n = L.length, i0 = r.i;
  while (r.prox < par.length && (!BUS_PARADAS[par[r.prox].k][0] || par[r.prox].i <= r.feita)) r.prox++;
  const P = par[r.prox], porS = G.timeScale * 60;
  if (r.para > 0) {                                     // parado coas portas abertas; na parada de referencia agarda á hora do cartel
    r.para -= dt; r.v = 0; const cedo = !enriba && P && P.i === r.piv && r.T - agora > 0 && r.T - agora < 15 * porS; r.agarda = (r.agarda || 0) + dt;
    if (r.para <= 0 && cedo && r.agarda < 15) r.para = 0.05;
    if (r.para <= 0) { r.feita = P.i; r.agarda = 0; }
  } else {
    let obx = V[Math.min(n - 1, Math.floor(r.i))];
    if (P) { const d = (P.i - r.i) * 1.5; obx = Math.min(obx, Math.sqrt(Math.max(0, 2 * BUS_FREA * d))); if (d < 0.35 || (d < 1 && r.v < 0.4)) { r.para = BUS_PARA; } else obx = Math.max(obx, 0.5); }
    if (r.ignora > 0) r.ignora -= dt; obx = Math.min(obx, busEstorbo(B, r, r.ignora > 0)); if (vehAgarda(B)) { obx = 0; r.pola = true; }
    r.quieto = r.v < 0.3 && obx < 0.3 ? r.quieto + dt : 0; if (r.quieto > 3 && !r.pola) { r.ignora = 2.5; r.quieto = 0; }
    r.v = obx > r.v ? Math.min(obx, r.v + 1.4 * dt) : Math.max(obx, r.v - (obx < 0.1 ? r.pola ? 9 : 6 : 2.6) * dt);
    if (r.para > 0) r.v = 0;
  }
  r.i += r.v * dt / 1.5;
  const x0 = B.x, z0 = B.z, g0 = B.yaw; B.pon(r, dt, r.para > 0.4 ? 1 : 0);
  if (x0 < 9e4 && vehTopa(B, x0, z0, g0)) { r.i = i0; r.v = 0; B.pon(r, 0, 0); }       // topou coa Xacia: para en seco
  const d = Math.hypot(B.x - me.x, B.z - me.z); if (d < BUS_LONXE - 20) r.visto = true;
  if (r.i >= n - 5 || d > BUS_LONXE + 25 || (r.visto && d > BUS_LONXE) || (r.visto && r.i > r.piv + 10 && d > 120 && !busNaVista(B.x, B.y, B.z))) { BUS.r = null; B.garda(); BUS.plan = 0; }
}
const _bv = new THREE.Vector3();
function busNaVista(x, y, z) { for (const [a, b] of [[4, 4], [4, -4], [-4, 4], [-4, -4]]) { _bv.set(x + a, y + 1.5, z + b).project(camera); if (_bv.z < 1 && Math.abs(_bv.x) < 1.1 && Math.abs(_bv.y) < 1.4) return true; } return false; }
/* coches, xente ou a Xacia diante, seguindo a curva que vai facer */
function busEstorbo(B, r, cego) {
  const L = r.l.L, i = Math.floor(r.i), ata = Math.ceil((5 + r.v * 1.7) / 1.5) + 3; let v = 99; r.pola = false;
  const mira = (x, z, w, atras, ela) => { if (Math.abs(x - B.x) > 32 || Math.abs(z - B.z) > 32) return; for (let k = 3; k <= ata; k++) { const p = L[Math.min(L.length - 1, i + k)]; if (Math.hypot(p[0] - x, p[1] - z) < w) { const q = Math.max(0, (k - 3) * 1.5 - atras) * 0.8; if (q < v) { v = q; r.pola = ela; } return; } } };
  for (const o of world.vehicles) if (o !== B && o.root.visible && (!cego || vehPorEla(o))) mira(o.x, o.z, B.t.W / 2 + o.t.W / 2 + 0.1, 3.4, vehPorEla(o));
  if (!cego) for (const p of world.crowd.peds) if (p.visible && p.state !== 'seat' && p !== G.player.ped) mira(p.x, p.z, 1.6, 1.5);
  if (vehEstorba(B)) mira(G.player.ped.x, G.player.ped.z, 1.7, 2, true);
  { const q = pasoFreo(B.x, B.z, B.yaw, B.t.L) * 0.8; if (q < v && q < 30) { v = q; r.pola = q < 6; } }      // paso a nivel pechado: agarda sen impacientarse
  if (r.pola) B.xaPara = G.t;
  return v;
}
