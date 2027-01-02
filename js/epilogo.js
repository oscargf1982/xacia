'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · epílogo: a noite dos farois
   O capítulo sen número que vai despois do Secaño: a vila xúntase
   en San Vicente, cae a noite, a Xacia solta o seu farol e todos
   detrás. Remata cunha escena feita co propio xogo, acompasada coa
   peza do final (MUS_FINAL, en musica.js) e cos fogos do Parque dos
   Condes (fogos.js). Vista unha vez, volve verse dende o caderno, e
   os farois (farois.js) repítense cada noite.
   ========================================================== */
const EPI_CAP = 7;                              // posición en xaMissions(): despois dos sete capítulos
const EPI = { on: false, xente: false, solta: 0, salto: false, t: -1, man: [], casa: null, volta: null, feito: 0 };
const festaFeita = () => !!(save.xacia && save.xacia.festa);
const epiEnPaso = t => { const X = XA.mission, S = X && X.i === EPI_CAP && X.started && !X.done && X.def.steps[X.s]; return !!S && S.t === t; };

/* ---------- os oito, na explanada ---------- */
const EPI_SITIO = { sabela: -0.35, breixo: 1.75, iago: -1.8, nuno: 1.05, brais: -1.1, pablo: -2.5, herminia: 0.4, ramiro: 2.45 };   // ángulo arredor da Xacia: 0, cara á torre
const EPI_DITO = {
  sabela: ['Hoxe o río fala alto. Escóitalo?', 'Hoy el río habla alto. ¿Lo oyes?'],
  breixo: ['Cos fogos perdo o compás, pero hoxe ninguén mo vai botar na cara.', 'Con los fuegos pierdo el compás, pero hoy nadie me lo va a echar en cara.'],
  iago: ['Subín en bici. Todo dereito, sen unha soa volta.', 'Subí en bici. Todo recto, sin una sola vuelta.'],
  nuno: ['Trouxen doce placas. Vanme faltar.', 'Traje doce placas. Me van a faltar.'],
  brais: ['Vaia conto levo no caderno! Aínda me quedan follas para o seguinte.', '¡Vaya cuento llevo en el cuaderno! Aún me quedan hojas para el siguiente.'],
  pablo: ['Dende aquí vense chegar os trens. E marchar as penas.', 'Desde aquí se ven llegar los trenes. Y marcharse las penas.'],
  herminia: ['Hoxe pechei o quiosco. Puxen un letreiro: «Volvo cunha historia».', 'Hoy cerré el quiosco. Puse un letrero: «Vuelvo con una historia».'],
  ramiro: ['Os foguetes xa están listos no Parque dos Condes. O meu avó era canteiro: el deixou pedra, eu deixo fume.', 'Los cohetes ya están listos en el Parque dos Condes. Mi abuelo era cantero: él dejó piedra, yo dejo humo.'],
};
for (const k in EPI_DITO) CASTELAN[EPI_DITO[k][0]] = EPI_DITO[k][1];
function epiXunta() {
  const [cx, cz] = FAROIS.centro; EPI.casa = NPCS.filter(n => !n.propio).map(n => [n, n.p.x, n.p.y, n.p.z, n.p.yaw, n.p.homeYaw, !!n.p.manual]);
  for (const n of NPCS) if (!n.propio) {
    const a = EPI_SITIO[n.id] + Math.PI, r = 3.6, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; n.festa = true;
    Object.assign(n.p, { x, z, y: groundH(x, z), yaw: a + Math.PI, manual: true, sit: 0, walk: 0, run: 0, armUp: 0, look: 0, speed: 0, inclina: 0, arms: null, garra: null, _sm: null });
    if (n.bici) { const E = [cx + 8.4, cz + 1.5]; n.bici.position.set(E[0], groundH(...E), E[1]); n.bici.rotation.set(0, 0.6, 0.14); }
  }
}
function epiMarcha() { for (const [n, x, y, z, yaw, h, manual] of EPI.casa) { n.festa = false; Object.assign(n.p, { x, y, z, yaw, homeYaw: h, manual, arms: null, garra: null, nod: 0, _sm: null }); } EPI.casa = null; EPI.man = []; }

/* ---------- farois nas mans: agardan acesos ata que se soltan ---------- */
function epiFarol(quen) { const F = FAROIS, i = farolNovo(0, 0, 0, G.t + F.prende, 1, quen ? 0.72 : 0.6); EPI.man.push({ quen, i, t0: G.t + F.prende, solto: false }); }
function epiMans(dt) {
  const F = FAROIS, me = G.player.ped;
  for (const m of EPI.man) {
    const p = m.quen || me, eu = !m.quen; if (m.solto) continue;
    const alza = m.alza || 0, k = eu ? 0.46 : 0.5 * p.scale, y = p.y + (eu ? 1.2 : 1.36 * p.scale) + alza * 0.85, x = p.x + Math.sin(p.yaw) * k, z = p.z + Math.cos(p.yaw) * k;
    F.orixe.setXYZ(m.i, x, y + relH(x, z), z); F.voo.setX(m.i, Math.max(m.t0, G.t + 1.5)); F.orixe.needsUpdate = F.voo.needsUpdate = true;
  }
  for (const n of NPCS) if (n.festa) {
    const p = n.p, m = EPI.man.find(q => q.quen === p); p.y = groundH(p.x, p.z);
    farBrazos(p, m && !m.solto ? 'ten' : m && G.t - m.t0 < 3 ? 'ergue' : 'baixo', m && !m.solto ? 'ten' : m && (G.t - m.t0 < 3 || p.idx % 3 === 0) ? 'ergue' : 'baixo', dt);
    p.garra = m && !m.solto ? garraDous(p, p.x + Math.sin(p.yaw) * 0.5 * p.scale, p.y + 1.3 * p.scale + (m.alza || 0) * 0.85, p.z + Math.cos(p.yaw) * 0.5 * p.scale, 0.205, 'farol') : null;
    p.nod = lerp(p.nod || 0, m && m.solto ? -0.5 : p.talking ? Math.sin(G.t * 7) * 0.1 : 0, Math.min(1, dt * 3));
    if (!(m && m.solto)) { const w = Math.atan2(me.x - p.x, me.z - p.z); if (Math.hypot(me.x - p.x, me.z - p.z) < 14) p.yaw += angDiff(p.yaw, w) * Math.min(1, dt * 3); }
  }
}
function epiSolta(m) { if (m.solto) return; m.solto = true; m.t0 = G.t; FAROIS.voo.setX(m.i, G.t); FAROIS.voo.needsUpdate = true; }

/* ---------- botón de acción: agardar e soltar ---------- */
function epiBoton(txt) { const b = $('accion'); b.hidden = !txt; if (!txt) return; const t = trad(txt); if ($('accTxt').textContent !== t) $('accTxt').textContent = t; }
function epiPreme() {
  if (G.dialog || ESC.on || G.paused || !XA.mission) return false;
  if (epiEnPaso('noite') && XA.mission.ready) { EPI.presa = true; return true; }
  if (epiEnPaso('farol') && EPI.man.length && EPI.t < 0 && epiPreto(9)) { epiComeza(false); return true; }
  return false;
}
const epiPreto = r => { const p = G.player.ped, [x, z] = FAROIS.centro; return Math.hypot(p.x - x, p.z - z) < r && Math.abs(p.y - groundH(x, z)) < 4; };
/* pasos propios do epílogo; chámaos updateXaciaMission */
function epiPaso(X, S, dt, target, hud) {
  const [cx, cz] = FAROIS.centro, y = groundH(cx, cz);
  if (S.t === 'noite') {
    // agardar: o reloxo corre máis; se ten présa, un botón
    G.hour += dt * (EPI.presa ? 0.45 : 0.035); G.curTarget = null; hud(epiPreto(40) ? ` · ${escHora(G.hour)}` : '');
    if (!epiPreto(40)) target(cx, y + 3, cz);
    if (G.night > 0.97) { EPI.presa = false; epiBoton(''); xhNextStep(); return; }
    epiBoton(EPI.presa ? '' : 'Que caia a noite');
  } else if (S.t === 'farol') {
    if (!EPI.man.length && EPI.on) { epiFarol(null); for (const n of NPCS) if (n.festa) epiFarol(n.p); }
    const preto = epiPreto(9); if (EPI.t < 0) { epiBoton(preto ? 'Soltar o farol' : ''); hud(); if (!preto) target(cx, y + 3, cz); XAM.pose = preto && XA.st === 'ground' ? 'ofrece' : null; } else xaHud(null);
  }
}

/* ---------- a escena final ---------- */
const EPI_TEXTO = [
  [2.5, 7, 'Cada quen acendeu o seu farol cun desexo para o río.', 'Cada cual encendió su farolillo con un deseo para el río.'],
  [22.5, 6, 'E a noite encheuse de luces.', 'Y la noche se llenó de luces.'],
  [55.5, 6, 'O Secaño buscou un esquecemento onde agocharse, e non o atopou.', 'El Secaño buscó un olvido donde esconderse, y no lo encontró.'],
  [67.8, 6, 'E o Cabe volveu ser o que era: un río vivo, gardado entre todos.', 'Y el Cabe volvió a ser lo que era: un río vivo, guardado entre todos.'],
];
for (const q of EPI_TEXTO) CASTELAN[q[2]] = q[3];
const EPI_DURA = musFinalDura + 2.6;
/* os fogos, clavados aos compases da gaita: un por compás e, no punto máis alto, dous */
function epiFogos() {
  const P = [], C = ['auga', 'ouro', 'lila', 'lua', 'herba', 'rosa'], T = ['bola', 'salgueiro', 'bola', 'aro'], s = FOGOS.sube, a = musFinalT(3), b = musFinalT(4), c = musFinalT(5), k1 = MUS_FINAL[3].passo * 6, k2 = MUS_FINAL[4].passo * 6;
  P.push([a - 0.6, 'fonte', 0, c - a + 0.6, 'ouro']);
  for (let i = 0; i < 8; i++) P.push([a + i * k1 - s, T[i % 4], [-45, 40, 0, -70, 60, -20, 75, 0][i], 95 + (i * 37 % 50), C[i % 6], 1]);
  for (let i = 0; i < 7; i++) P.push([a + (i + 0.5) * k1 - s, 'bola', [55, -60, 25, -30, 80, -75, 10][i], 80 + (i * 23 % 40), C[(i + 3) % 6], 0.7, 25]);
  for (let i = 0; i < 16; i++) P.push([b + i * k2 / 2 - s, T[(i * 3 + 1) % 4], ((i * 53) % 150) - 75, 125 + (i * 41 % 60), C[(i * 5 + 1) % 6], 1.05, ((i * 29) % 60) - 30]);
  P.push([c - s, 'salgueiro', 0, 150, 'ouro', 1.5]);
  return P;
}
/* punto do Cabe na altura z, no treito da Ponte Vella */
function epiRio(z) { let q = RIVER[OSM.rio0]; for (let i = 1; i < RIVER.length; i++) { const a = RIVER[i - 1], b = RIVER[i]; if (Math.abs(a[0] + 130) < 60 && Math.abs(b[0] + 130) < 60 && (a[1] - z) * (b[1] - z) <= 0 && a[1] !== b[1]) return lerp(a[0], b[0], (z - a[1]) / (b[1] - a[1])); } return q[0]; }
const _sv = k => k * k * (3 - 2 * k);
/* plano entre dúas posicións e dous puntos aos que mirar; as alturas van sobre o chan plano e o relevo súmase só */
function epiPlano(t, A, B, MA, MB, f0 = 55, f1 = f0, suave = true) {
  return { t, cam: k => {
    const e = suave ? _sv(k) : k, l = (a, b) => a.map((v, i) => lerp(v, b[i], e)), [x, y0, z] = l(A(k), B(k)), [mx, my, mz] = l(MA(k), MB(k)), y = Math.max(y0, riverDist(x, z) < RIVER_HW ? XA_AUGA + 0.5 : groundH(x, z) + 0.6);
    return { x, y, z, mx, my: my + relH(mx, mz) - relH(x, z), mz, fov: lerp(f0, f1, e) };
  } };
}
function epiPlanos() {
  const [cx, cz] = FAROIS.centro, y = groundH(cx, cz), T = musFinalT, f = (...p) => () => p, c = G.parkCenter, V = LM.vella, me = G.player.ped, xr = epiRio;
  // o farol da Xacia, para seguilo na subida
  const farol = () => { const q = EPI.man.find(m => !m.quen), t = q && q.solto ? G.t - q.t0 : 0; return [cx - Math.max(0, t - 4) * 0.35, y + 2 + 1.5 * Math.max(0, t - 0.8), cz + 0.5 + Math.max(0, t - 4) * 0.2]; };
  const p = () => [me.x, XA_AUGA + 0.75, me.z];
  return [
    epiPlano(T(1) / 2, f(cx + 2.2, y + 1.5, cz + 2.6), f(cx + 1.2, y + 1.5, cz + 2.3), f(cx, y + 1.35, cz), f(cx, y + 1.45, cz), 50, 44),                                   // 1 · a Xacia e o farol
    epiPlano(T(1) / 2 + 0.6, f(cx - 5.5, y + 1.1, cz + 6), f(cx - 2.5, y + 0.9, cz + 7), f(cx, y + 2, cz - 1), f(cx, y + 2.6, cz - 1), 58),                               //     cos oito arredor
    { t: T(2) - T(1) - 0.6, cam: k => { const q = farol(), e = _sv(Math.min(1, k * 1.15)), h = Math.max(y + 1.2, lerp(y + 1.4, q[1] + 5, e)), x = cx + lerp(3.2, 9, e), z = cz + lerp(6.5, 15, e); return { x, y: h, z, mx: q[0], my: lerp(q[1], q[1] - 9, sstep(0.35, 1, k)), mz: q[2] - 1, fov: 58 }; } },     // 2 · arriba con el, e detrás todos os demais
    epiPlano(T(3) - T(2), f(172, y + 30, 118), f(70, y + 36, 190), f(110, y + 26, 100), f(-150, 30, 380), 58, 60),                                                       // 3 · voando entre os farois cara á vila
    epiPlano(T(4) - T(3), f(10, y + 36, 235), f(-105, y + 26, 330), f(c.x + 20, 85, c.z), f(c.x, 95, c.z), 60),                                                          // 4 · a vila e os fogos
    epiPlano((T(5) - T(4)) / 2, f(-60, 34, 205), f(-85, 30, 180), f(140, 92, 75), f(130, 100, 80), 56),                                                                   // 5 · San Vicente dende abaixo, coa torre iluminada
    epiPlano((T(5) - T(4)) / 2, f(xr(70), XA_AUGA + 1.5, 70), f(xr(98), XA_AUGA + 1.1, 98), f(-190, 62, 300), f(-190, 58, 300), 66),                                      //     o Cabe, coas luces dentro
    epiPlano(T(6) - T(5) - 6, k => [me.x + 2.6, XA_AUGA + 1.5, me.z - 4.2], k => [me.x - 2.2, XA_AUGA + 1.15, me.z - 3.6], p, p, 52, 50),                                 // 6 · a Xacia, á súa poza
    epiPlano(EPI_DURA - T(6) + 6, f(xr(150) - 1.5, XA_AUGA + 1.3, 146.5), f(xr(150) - 1, XA_AUGA + 6, 143), f(xr(156), XA_AUGA + 1, 156), f(V.x + 6, 27, 230), 52, 62),  //     a cola, e o ceo
  ];
}
function epiPonte(p) { const z = 128, x = epiRio(z); Object.assign(XA, { st: 'ground', vx: 0, vy: 0, vz: 0, onda: null, wall: null, glide: false, salto: false }); p.x = x; p.z = z; p.y = xaFloor(x, z, XA_AUGA); p.yaw = 0; camYaw = Math.PI; }
function epiComeza(repite) {
  const p = G.player.ped, [cx, cz] = FAROIS.centro, filme = repite || ESC.escenas; epiBoton('');
  if (repite) { EPI.volta = { x: p.x, y: p.y, z: p.z, yaw: p.yaw, h: G.hour, cam: camYaw }; EPI.repite = true; }
  tempoPon('claro', true); if (repite || G.hour < 21.5 && G.hour > 12) { G.hour = 22; envTimer = 0; lastEnvHour = -99; } fogosPara();
  EPI.t = 0; EPI.feito = 0; EPI.solta = 0; EPI.filme = filme; EPI.salto = true;
  if (filme) { Object.assign(XA, { st: 'ground', vx: 0, vy: 0, vz: 0, onda: null, wall: null, glide: false, salto: false }); p.x = cx; p.z = cz; p.y = groundH(cx, cz); p.yaw = 0; }
  if (repite) faroisCero(); updateEpilogo(0); if (!EPI.man.length) { epiFarol(null); for (const n of NPCS) if (n.festa) epiFarol(n.p); for (const m of EPI.man) m.t0 = G.t; }
  musFinal(true); fogosPrograma(epiFogos()); FOGOS.son = filme ? 0.5 : 0.9;
  // despois dos farois, Anxo pecha o conto; quen salte a escena salta tamén o colofón
  if (filme) { escena(epiPlanos(), () => { const C = EPI.t > EPI_DURA - 1.5 && cineColofon(); musFinal(false); if (C) cineProba(() => C, epiRemata); else epiRemata(); }); ESC.on.real = true; }
}
/* cousas que pasan na escena, por orde: [segundo, que] */
const EPI_FEITOS = [
  [8, () => { for (const g of FAROIS.G) if (g.st === 'vén') { g.st = 'espera'; for (const p of g.L) { p.visible = true; p.x = p.sx; p.z = p.sz; p.yaw = p.syaw; p.walk = 0; } } EPI.solta = 0.01; FAROIS.xuntos = G.t + 1e6; faroisTodos(12.5, 15.5); }],
  [musFinalT(1) + 0.8, () => { epiSolta(EPI.man[0]); G.sfx.voz('achado', null, 0.4); }],
  [musFinalT(1) + 4.2, () => EPI.man.forEach((m, i) => { if (i) m.sae = G.t + i * 0.35; })],
  [musFinalT(1) + 6.5, () => { EPI.solta = 5; }],
  [musFinalT(2), () => { faroisCeo(FAROIS.cap * 0.25 | 0, 3, 38); if (EPI.filme) faroisCampo(FAROIS.cap * 0.42 | 0, 125, -60, 105, 270, 46, 92); EPI.solta = 1.5; FAROIS.xuntos = G.t + 20; }],
  [musFinalT(3), () => { if (EPI.filme) faroisCampo(FAROIS.cap * 0.5 | 0, 20, -210, 260, 420, 44, 105); EPI.solta = 1; }],
  [musFinalT(4), () => { if (EPI.filme) faroisCeo(FAROIS.cap * 0.6 | 0, 5, 100); }],
  [(musFinalT(4) + musFinalT(5)) / 2, () => { if (EPI.filme) faroisCampo(FAROIS.cap * 0.6 | 0, -95, -190, 120, 290, 16, 62); }],
  [musFinalT(5) - 0.05, () => { if (EPI.filme) { epiPonte(G.player.ped); EPI.nada = true; } }],
  [musFinalT(6) - 7.5, () => { if (EPI.filme) escTarxeta(trad('A lenda da'), trad('Xacia do Cabe'), '', EPI_CAP, EPI_CAP); }],
  [musFinalT(6) - 5.2, () => { if (EPI.filme) { EPI.nada = false; XA.vx = XA.vz = 0; xaMergulla(G.player.ped); } }],
];
function epiRemata() {
  const p = G.player.ped, V = EPI.volta; EPI.t = -1; FAROIS.dito = true; EPI.nada = false; musFinal(false); fogosPara(); FOGOS.son = 1; FOGOS.resta = 60; FAROIS.xuntos = G.t + 30; $('escTexto').hidden = true; $('capitulo').hidden = true; XAM.pose = null; epiBoton(''); tempoPon(TEMPO.modo === 'cambia' ? 'claro' : TEMPO.modo);
  if (EPI.repite) {
    EPI.repite = false; EPI.volta = null; faroisCero(); Object.assign(XA, { st: 'ground', vx: 0, vy: 0, vz: 0 }); p.x = V.x; p.y = V.y; p.z = V.z; p.yaw = V.yaw; camYaw = V.cam; G.hour = V.h; envTimer = 0; lastEnvHour = -99; EPI.salto = true; updateEpilogo(0); return;
  }
  if (EPI.filme) { epiPonte(p); p.z = G.startPos.z; p.x = epiRio(p.z); p.y = xaFloor(p.x, p.z, XA_AUGA); faroisCeo(FAROIS.cap * 0.6 | 0, 2, FAROIS.vida); }
  if (XA.mission) { XA.mission.done = true; xhClear(XA.mission); XA.mission = null; } updateEpilogo(0); xaEnd();
}
function updateEpilogo(dt) {
  const X = XA.mission, cap = !!X && X.i === EPI_CAP, quer = cap || EPI.t >= 0 || !!EPI.repite;
  if (quer !== EPI.on) { EPI.on = quer; if (quer) { EPI.presa = false; epiXunta(); if (cap && X.s >= 2) EPI.salto = true; } else { epiMarcha(); epiBoton(''); EPI.solta = 0; } }
  if (!EPI.on) { if (EPI.xente) EPI.xente = EPI.salto = false; return; }
  const mans = cap && X.s >= 2; EPI.xente = true;
  if (cap && !X.started || G.dialog) epiBoton('');
  if (cap && X.s >= 2 && G.night < 0.95 && EPI.t < 0) { G.hour = 21; envTimer = 0; lastEnvHour = -99; }                    // partida retomada a medio epílogo, ou xa ía amencer
  if (cap && TEMPO.chu > 0.05) tempoPon('claro');
  epiMans(dt); if (EPI.t < 0 || CINE.on) return;
  const E = ESC.on; if (EPI.filme && E) { let t = E.t; for (let i = 0; i < E.i; i++) t += E.L[i].t; EPI.t = t; } else EPI.t += Math.max(dt, dt && G.real || 0);
  const t = MUSF.t = EPI.t; while (EPI.feito < EPI_FEITOS.length && EPI_FEITOS[EPI.feito][0] <= t) EPI_FEITOS[EPI.feito++][1]();
  for (const m of EPI.man) { if (m.sae && G.t >= m.sae) epiSolta(m); if (!m.quen) m.alza = sstep(musFinalT(1) - 1.6, musFinalT(1) + 0.8, t); }
  if (EPI.filme && t < musFinalT(2)) XAM.pose = t < musFinalT(1) - 0.8 ? 'ofrece' : 'ergue'; else if (!EPI.filme) XAM.pose = null; else if (t < musFinalT(3)) XAM.pose = null;
  if (EPI.nada) { const p = G.player.ped, v = 1.55; XA.vx = clamp(epiRio(p.z + 1) - p.x, -1, 1) * 0.8; XA.vz = v; p.yaw = Math.atan2(XA.vx, v); }
  // cóntao Anxo, coa mesma voz de letras ca nas cinemáticas
  const L = ESC.on && EPI_TEXTO.find(q => t >= q[0] && t < q[0] + q[1]), el = $('escTexto'); el.hidden = !L; if (L && EPI.dito !== L) cineSubtitulo(el, [0, 0, ANXO_NOME, L[2]]); EPI.dito = L;
  if (L && dt && t < L[0] + L[2].length * 0.062 && (EPI.son = (EPI.son || 0) - dt) <= 0) { EPI.son = 0.1; G.sfx.voz('fala', null, ESC_TOM.contos); }
  if (!EPI.filme && t > EPI_DURA) epiRemata();
}
function epiRepite() { if (!festaFeita() || EPI.on || G.dialog || ESC.on) return; pechaCaderno(); togglePause(false); closeTravel(); epiComeza(true); }
function initEpilogo() { $('accion').onclick = e => { e.stopPropagation(); accionPreme(); $('accion').blur(); }; }
