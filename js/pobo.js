'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · a vida do pobo
   A mesma xente cambia de sitio segundo a hora: de mañá os nenos van ao cole, ao mediodía e pola tarde énchense
   as terrazas, ao solpor paséase polo Malecón e de noite quedan catro. Cando chove hai menos.
   Nunca hai máis xente da que cabe (QS.peds + QS.mais, en game.js): quen sobra está na casa, e ninguén aparece
   nin desaparece á vista. Ao pasar a Xacia, algúns míranna, saúdan ou din algo (POBO_DITOS).
   ========================================================== */
/* canta xente hai fóra a cada hora, de 0 a 1 */
const POBO_ACT = [[0, 0.24], [1.5, 0.14], [6, 0.14], [7.5, 0.45], [8.7, 0.9], [10, 0.8], [12.5, 1], [14.3, 0.8], [15.5, 0.5], [17, 0.85], [18.5, 1], [21, 1], [22.5, 0.62], [24, 0.24]];
/* de cada cen, cantos sentan, e cantos pasean polo Malecón: [dende, ata, parte] */
const POBO_SENTA = [[8.5, 11.5, 0.16], [11.5, 14.7, 0.34], [14.7, 17, 0.2], [17, 22.6, 0.36], [22.6, 24, 0.12]], POBO_PASEO = [[10.5, 13, 0.06], [17.5, 19, 0.14], [19, 22.6, 0.26]];
/* prazas e parques: peso de cada un segundo a hora */
const POBO_SITIOS = {
  cardeal: [[9.5, 11, 0.5], [11, 14.3, 1.2], [17, 21.5, 1.3]], park: [[10, 13.5, 1], [17, 20.8, 1.4]], castle: [[10.5, 13.5, 0.6], [16.5, 20, 0.7]],
  plaza: [[10.5, 14.3, 0.9], [17.5, 23, 1]], station: [[6.5, 22.5, 0.6]], paseo: [[10, 13.5, 0.4], [16.5, 22, 0.6]],
};
const POBO = { L: null, escolas: [], centros: {}, dia: 0, h0: null, falaT: 6, tick: 0, miran: [], ditos: [], globos: [], punto: {} };
const poboFranxa = (T, h) => { for (const [a, b, v] of T) if (h >= a && h < b) return v; return 0; };
const poboPunto = k => POBO.punto[k] ? POBO.punto[k]() : randomAreaPoint(k);      // as prazas con mercado ou festa poñen os seus (estampas.js)
function poboAct() { const h = G.hour, T = POBO_ACT; let i = 1; while (i < T.length - 1 && T[i][0] < h) i++; const [a, u] = T[i - 1], [b, v] = T[i]; return lerp(u, v, clamp((h - a) / (b - a), 0, 1)) * (1 - 0.4 * TEMPO.chu); }
/* entrada e saída do cole, e as horas de clase */
const poboEntra = h => h > 8.1 && h < 9.1, poboClase = h => h >= 9.1 && h < 13.9;

function poboComeza() {
  POBO.L = world.crowd.peds.filter(p => !p.npc && !p.par && p !== G.player.ped && ['walk', 'wander', 'seat'].includes(p.state)); POBO.dia = save.dia || 0;
  for (const p of POBO.L) p.quenda = xeNum(p, 40);      // quen ten o número baixo sae cedo e recóllese tarde
  POBO.escolas = [G.ceipGate ? [G.ceipGate.x, G.ceipGate.z] : [160, -450], [-343, 739], [21, 61], [515, -496]].filter(Array.isArray); POBO.asentos = (G.asentos || []).concat(G.seats);
  for (const k in POBO_SITIOS) { if (POBO.punto[k]) continue; let x = 0, z = 0; for (let i = 0; i < 12; i++) { const q = randomAreaPoint(k); x += q[0] / 12; z += q[1] / 12; } POBO.centros[k] = [x, z]; }
}

/* ---------- poñer a alguén na rúa, sempre fóra da vista ---------- */
function poboFixa(p, x, z, s) {
  if (p.seat) { p.seat = null; p.sit = p.armUp = 0; } Object.assign(p, { x, z, y: groundH(x, z), state: s, visible: true, casa: false, _sm: null, edge: null, target: null, timer: 0, parado: 0, look: 0, rumbo: null, speed: 0 });
  const b = p.leva2; if (b) { b.x = x; b.z = z; b.y = p.y; b._sm = null; } return true;
}
function poboCasa(p) { poboFixa(p, p.x, p.z, 'hidden'); p.visible = false; p.casa = true; poboPar(p, true); }
/* quen vai da man: segue a quen guía, agás os nenos en horas de clase */
function poboPar(a, xa) {
  const b = a.leva2; if (!b) return; const quer = a.visible && !(b.neno && poboClase(G.hour)); if (quer === (b.state !== 'hidden')) return;
  if (!xa && (naVista(b.x, b.z, 185) || naVista(a.x, a.z, 185))) return; b.x = a.x; b.z = a.z; b.y = a.y; b._sm = null; b.visible = quer; b.state = quer ? 'walk' : 'hidden'; if (!quer) a.man = null;
}
function poboPon(p, me, N) {
  const h = G.hour, preto = (q, r) => Math.hypot(q[0] - me.x, q[1] - me.z) < r, solto = !p.leva2 && !p.corre;
  if (solto && N.senta < N.queSenta && Math.random() < 0.7) { const s = asentoPerto(me); if (s) { poboFixa(p, s.x, s.z, 'walk'); sentar(p, s); N.senta++; return true; } }
  if (N.paseo < N.quePasea && preto(POBO.centros.paseo, 300)) for (let i = 0; i < 5; i++) {
    const s = Math.random() * LM.malecon.path.len, d = Math.random() < 0.5 ? -1 : 1, q = poboMalecon(p, s, d); if (naVista(q.x, q.z, 185)) continue;
    poboFixa(p, q.x, q.z, 'paseo'); p.paseoS = s; p.paseoD = d; p.side = -d; p.yaw = Math.atan2(q.ux * d, q.uz * d); N.paseo++; poboPar(p, true); return true;
  }
  if (solto && Math.random() < 0.62) {
    let t = 0; const S = []; for (const k in POBO_SITIOS) { const w = poboFranxa(POBO_SITIOS[k], h) * (1 - 0.8 * TEMPO.chu); if (w > 0 && POBO.centros[k] && preto(POBO.centros[k], 230) && (N[k] || 0) < N.total * 0.16 * w) { S.push([k, w]); t += w; } }
    let r = Math.random() * t; for (const [k, w] of S) if ((r -= w) <= 0) { for (let i = 0; i < 5; i++) { const q = poboPunto(k); if (naVista(q[0], q[1], 185)) continue; poboFixa(p, q[0], q[1], 'wander'); p.area = k; N[k] = (N[k] || 0) + 1; return true; } break; }
  }
  const esc = p.leva2 && p.leva2.neno && (poboEntra(h) || h > 13.9 && h < 14.5) && POBO.escolas.find(e => preto(e, 330)), n = esc && Math.random() < 0.8 ? pickNodeNear(esc[0], esc[1], poboEntra(h) ? 60 : 20, 190) : pickNodeNear(me.x, me.z, 55, 160); if (!n) return false;
  const e = n.edges.find(e => e.road.urban && e.road.type !== 'track'); if (!e || naVista(n.x, n.z, 185)) return false;
  const dx = e.to.x - n.x, dz = e.to.z - n.z, L = Math.hypot(dx, dz) || 1, off = pedOffset(e.road), sd = Math.random() < 0.5 ? -1 : 1;
  poboFixa(p, n.x - dz / L * off * sd, n.z + dx / L * off * sd, 'walk'); p.from = n; p.edge = e; p.side = sd; if (esc && poboEntra(h)) p.rumbo = esc; poboPar(p, true); return true;
}
/* cada segundo: quen marcha para a casa, quen sae e quen cambia de sitio */
function poboReparte(me) {
  if (!POBO.L) poboComeza(); if (CINE.on || G.cine) return; const h = G.hour, a = poboAct(), chove = TEMPO.chu > 0.3, T = POBO.L.length;
  if (POBO.h0 !== null && h < POBO.h0 - 12) { save.dia = ++POBO.dia; persist(); } POBO.h0 = h;
  const N = { total: T, senta: 0, paseo: 0, queSenta: Math.round(T * poboFranxa(POBO_SENTA, h) * (chove ? 0.2 : 1)), quePasea: Math.round(T * poboFranxa(POBO_PASEO, h) * (chove ? 0.15 : 1)) };
  for (const p of POBO.L) if (p.visible) { if (p.state === 'seat') N.senta++; else if (p.state === 'paseo') N.paseo++; else if (p.state === 'wander') N[p.area] = (N[p.area] || 0) + 1; }
  let k = 0; for (let i = 0; i < T && k < 7; i++) {
    const p = POBO.L[(i + POBO.tick) % T], s = p.state; if (p.casa) { if (p.quenda < a - 0.03 && poboPon(p, me, N)) k++; continue; }
    if (s !== 'walk' && s !== 'wander' && s !== 'seat' && s !== 'paseo') continue;
    const d = Math.hypot(p.x - me.x, p.z - me.z), sobra = p.quenda > a, foraHora = s === 'wander' && !poboFranxa(POBO_SITIOS[p.area] || [[0, 24, 1]], h);
    if ((sobra || d > 205 || foraHora) && !naVista(p.x, p.z, 185)) { if (sobra) { poboCasa(p); k++; } else if (poboPon(p, me, N)) k++; continue; }
    // á vista de todos: levántanse da mesa ou deixan o paseo, e marchan andando
    if (s === 'seat') { if (chove && !p.seat.cuberto ? Math.random() < 0.3 : (N.senta > N.queSenta + 2 || sobra) && Math.random() < 0.05) { erguer(p); N.senta--; } }
    else if (s === 'paseo' && (sobra || N.paseo > N.quePasea + 2) && Math.random() < 0.08) { p.state = 'walk'; p.edge = null; N.paseo--; }
    if (p.leva2) { poboPar(p); if (p.leva2.neno && s === 'walk' && poboEntra(h) && !p.rumbo) p.rumbo = POBO.escolas.find(e => Math.hypot(e[0] - p.x, e[1] - p.z) < 260) || null; else if (p.rumbo && !poboEntra(h)) p.rumbo = null; }
  }
  POBO.tick = (POBO.tick + 7) % T;
}

/* ---------- como se moven ---------- */
/* na encrucillada, quen leva un neno ao cole colle cara alá */
function poboEscolle(p, O) { if (!p.rumbo || Math.random() < 0.12) return pick(O); let b = O[0], bd = 1e9; for (const e of O) { const d = Math.hypot(e.to.x - p.rumbo[0], e.to.z - p.rumbo[1]); if (d < bd) { bd = d; b = e; } } return b; }
/* quedo un intre, mirando para algo (p.mira) */
function poboParado(p, dt, mira = p.mira) { p.speed = 0; p.walk = lerp(p.walk, 0, Math.min(1, dt * 6)); p.run = 0; if (mira) p.yaw += angDiff(p.yaw, Math.atan2(mira.x - p.x, mira.z - p.z)) * Math.min(1, dt * 5); }
/* o punto do Malecón a s metros: quen vai e quen vén, cada un pola súa banda */
function poboMalecon(p, s, d) { const M = LM.malecon, q = M.path.at(clamp(s, 0, M.path.len)), o = (d > 0 ? 4.1 : 5.7) + xeNum(p, 41) * 1.1; return { x: q.x - q.uz * M.side * o, z: q.z + q.ux * M.side * o, ux: q.ux, uz: q.uz }; }
function poboPasea(p, dt) {
  const L = LM.malecon.path.len; p.paseoS += p.paseoD * p.speed * dt * 0.98; if (p.paseoS > L - 3 && p.paseoD > 0 || p.paseoS < 3 && p.paseoD < 0) p.paseoD *= -1; p.side = -p.paseoD;
  const q = poboMalecon(p, p.paseoS + p.paseoD * 3, p.paseoD); if (Math.hypot(q.x - p.x, q.z - p.z) > 9) { p.state = 'walk'; p.edge = null; return; }
  steerPed(p, q.x, q.z, (p.walkSpeed || 1.3) * (p.corre ? 1 : 0.86), dt);
}
/* chegar ao cole: un anaco á porta, de parola, ata que toque a campá */
function poboChega(p) { if (p.rumbo && !(p.parado > G.t) && Math.hypot(p.x - p.rumbo[0], p.z - p.rumbo[1]) < 62) { p.mira = { x: p.rumbo[0], z: p.rumbo[1] }; p.parado = G.t + 14 + xeNum(p, 42) * 22; p.rumbo = null; } }
/* os que están lonxe ou ás costas da cámara móvense a saltos, un de cada catro fotogramas: non se nota e aforra */
function poboQuenda(p, i, dt) {
  const dx = p.x - camera.position.x, dz = p.z - camera.position.z, d = Math.hypot(dx, dz); p.lonxe = (p.lonxe || 0) + dt; if (p.npc) return (p.lonxe = 0, dt);
  const e = camera.matrixWorld.elements, tras = d > 14 && dx * e[8] + dz * e[10] > 0, n = tras || d > 150 ? 4 : d > 75 ? 2 : 1; if (n > 1 && (i + POBO.cadro) % n) return 0; const t = Math.min(p.lonxe, 0.15); p.lonxe = 0; return t;
}

/* ---------- a Xacia pasa ---------- */
/* [galego, castelán, cando]: sen `cando` vale sempre. Antes do final ninguén di quen é: os que o saben, calan */
const _cap = () => (save.xacia && save.xacia.step) || 0, _fin = () => _cap() >= 99;
const POBO_DITOS = [
  ['Boas!', '¡Buenas!'], ['Que tal, moza?', '¿Qué tal, moza?', () => !_fin()], ['Vas pingando, filla!', '¡Vas goteando, hija!', () => !_fin()], ['Que pelo máis bonito levas!', '¡Qué pelo más bonito llevas!'], ['A onde vas con tanta présa?', '¿A dónde vas con tanta prisa?'],
  ['Ti non es de aquí, non?', 'Tú no eres de aquí, ¿no?', () => _cap() < 3], ['Esa cuncha é ben curiosa.', 'Esa concha es bien curiosa.', () => _cap() < 5], ['Cheira a río, ou son cousas miñas?', 'Huele a río, ¿o son cosas mías?', () => !_fin()],
  ['Bo día!', '¡Buenos días!', () => G.hour > 6 && G.hour < 13, 2], ['Vou polo pan, que se acaba.', 'Voy a por el pan, que se acaba.', () => G.hour > 8 && G.hour < 13], ['Un café e xa son persoa.', 'Un café y ya soy persona.', () => G.hour > 7 && G.hour < 11, 2],
  ['Bule, que chegamos tarde ao cole!', '¡Corre, que llegamos tarde al cole!', () => G.hour > 8 && G.hour < 9.2, 3], ['Boas tardes!', '¡Buenas tardes!', () => G.hour > 14 && G.hour < 20.5, 2], ['Hoxe toca caldo na casa.', 'Hoy toca caldo en casa.', () => G.hour > 12 && G.hour < 15],
  ['Con esta calor, unha sombra e un refresco.', 'Con este calor, una sombra y un refresco.', () => G.hour > 13 && G.hour < 18 && TEMPO.nub < 0.3], ['Imos dar unha volta polo Malecón.', 'Vamos a dar una vuelta por el Malecón.', () => G.hour > 18.5 && G.hour < 22 && TEMPO.chu < 0.2, 2],
  ['Que solpor, eh?', 'Qué puesta de sol, ¿eh?', () => G.hour > 19.5 && G.hour < 21.3 && TEMPO.nub < 0.4, 2], ['Boas noites!', '¡Buenas noches!', () => G.hour > 21 || G.hour < 5, 3], ['Xa é hora de ir para a casa.', 'Ya es hora de ir para casa.', () => G.hour > 22 || G.hour < 5, 2], ['Que soas quedan as rúas, eh?', 'Qué solas se quedan las calles, ¿eh?', () => G.hour > 23 || G.hour < 5, 2],
  ['Chove que dá xenio!', '¡Cómo llueve!', () => TEMPO.chu > 0.3, 5], ['E ti sen paraugas!', '¡Y tú sin paraguas!', () => TEMPO.chu > 0.3, 5], ['A ti a auga non che molesta, non?', 'A ti el agua no te molesta, ¿no?', () => TEMPO.chu > 0.3, 5], ['Isto é orballo, muller, non é nada.', 'Esto es orballo, mujer, no es nada.', () => TEMPO.chu > 0.15 && TEMPO.chu < 0.7, 3],
  ['Non se ve nin a torre!', '¡No se ve ni la torre!', () => TEMPO.neb > 0.5, 5], ['A néboa sobe do Cabe, coma sempre.', 'La niebla sube del Cabe, como siempre.', () => TEMPO.neb > 0.5, 5],
  // o que se conta polas rúas en cada capítulo
  ['O río baixa calado estes días.', 'El río baja callado estos días.', () => _cap() <= 1, 3], ['Viches esas luces enriba da torre?', '¿Has visto esas luces encima de la torre?', () => _cap() === 1, 4], ['Alguén deixou un regueiro de auga na praza.', 'Alguien dejó un reguero de agua en la plaza.', () => _cap() <= 2, 3],
  ['Pasou un rapaz en bici coma un lóstrego!', '¡Pasó un chaval en bici como un rayo!', () => _cap() === 2 || _cap() === 3, 4], ['Oíches a gaita no parque? Que ben soa.', '¿Has oído la gaita en el parque? Qué bien suena.', () => _cap() === 2, 3], ['O retratista ten fotos ben antigas.', 'El retratista tiene fotos bien antiguas.', () => _cap() === 3, 4],
  ['Hoxe o tren vén con retraso.', 'Hoy el tren viene con retraso.', () => _cap() === 4, 4], ['Miña avoa contaba contos do río...', 'Mi abuela contaba cuentos del río...', () => _cap() >= 2 && _cap() < 6, 3], ['Como se chamaba aquela acea? Téñoo na punta da lingua.', '¿Cómo se llamaba aquella aceña? Lo tengo en la punta de la lengua.', () => _cap() >= 3 && _cap() < 7, 3],
  ['Vin algo brillar no máis alto do Colexio.', 'Vi algo brillar en lo más alto del Colegio.', () => _cap() === 5, 4], ['Non sei que ten hoxe o río, que dá medo.', 'No sé qué tiene hoy el río, que da miedo.', () => _cap() === 6, 5], ['Esta noite hai farois en San Vicente!', '¡Esta noche hay farolillos en San Vicente!', () => _cap() === 7, 5],
  ['Boas, Xacia!', '¡Buenas, Xacia!', _fin, 6], ['O Cabe baixa contento, eh?', 'El Cabe baja contento, ¿eh?', _fin, 5], ['Grazas polo do río, muller.', 'Gracias por lo del río, mujer.', _fin, 4], ['Caneiro, a Pena, Carude, San Lázaro e Covas. Xa non me esquezo!', 'Caneiro, a Pena, Carude, San Lázaro y Covas. ¡Ya no se me olvidan!', _fin, 4], ['Quedas a cear? Hai empanada.', '¿Te quedas a cenar? Hay empanada.', _fin, 4],
];
const POBO_NENOS = [['Mamá, mira! Leva cola!', '¡Mamá, mira! ¡Lleva cola!', () => !_fin()], ['Ensínasme a dar eses saltos?', '¿Me enseñas a dar esos saltos?'], ['Ola!', '¡Hola!'], ['Tes escamas de verdade?', '¿Tienes escamas de verdad?', () => !_fin()], ['Hoxe temos ximnasia!', '¡Hoy tenemos gimnasia!', () => G.hour > 8 && G.hour < 9.2, 4], ['Xa saímos do cole!', '¡Ya salimos del cole!', () => G.hour > 13.9 && G.hour < 15, 4], ['É a Xacia! É a Xacia!', '¡Es la Xacia! ¡Es la Xacia!', _fin, 6]];
function poboDito(p) {
  let t = 0; const L = (p.neno ? POBO_NENOS : POBO_DITOS).filter(q => (!q[2] || q[2]()) && !POBO.ditos.includes(q[0])); for (const q of L) t += q[3] || 1; let r = Math.random() * t; const d = L.find(q => (r -= q[3] || 1) <= 0); if (!d) return '';
  POBO.ditos.push(d[0]); if (POBO.ditos.length > (p.neno ? 3 : 7)) POBO.ditos.shift(); return LANG === 'es' ? d[1] : d[0];
}
/* un globo co que di, enriba da cabeza; como moito dous á vez */
function poboGlobo(p, t, dura = 3.4) {
  let g = POBO.globos.find(g => !g.p); if (!g) { if (POBO.globos.length > 1) return; const e = document.createElement('div'); e.className = 'globo'; $('hud').appendChild(e); POBO.globos.push(g = { e, p: null, t: 0 }); }
  g.p = p; g.t = dura; g.e.textContent = t; g.e.classList.add('show'); if (G.sfx.ac) G.sfx.voz('fala', p, p.neno ? 1.7 : p.female ? 1.25 : 0.85);
}
const _pbv = new THREE.Vector3();
const poboPodeFalar = () => G.started && !CINE.on && !ESC.on && !G.dialog && !G.cine && !(XA.mission && XA.mission.def.steps[XA.mission.s] && /chase|boss|noite|farol/.test(XA.mission.def.steps[XA.mission.s].t));
function updatePobo(dt) {
  if (!POBO.L) return; const me = G.player.ped, fala = poboPodeFalar();
  for (const g of POBO.globos) {
    if (!g.p) continue; g.t -= dt; const p = g.p, c = camera.position; _pbv.set(p.x, p.y + (p.sit ? 1.55 : 2.0) * p.scale + relH(p.x, p.z) - relH(c.x, c.z), p.z).project(camera);
    if (g.t < 0 || !fala || !p.visible || _pbv.z > 1 || Math.hypot(p.x - c.x, p.z - c.z) > 22) { g.p = null; g.e.classList.remove('show'); continue; }
    g.e.style.transform = `translate(${(clamp(_pbv.x, -0.86, 0.86) * 0.5 + 0.5) * innerWidth}px, ${Math.max(70, (0.5 - _pbv.y * 0.5) * innerHeight)}px) translate(-50%, -100%)`;
  }
  // a cabeza vai tras dela
  for (let i = POBO.miran.length - 1; i >= 0; i--) {
    const p = POBO.miran[i], d = Math.hypot(me.x - p.x, me.z - p.z), a = angDiff(p.yaw, Math.atan2(me.x - p.x, me.z - p.z)), quer = d < 10 && Math.abs(a) < 1.9 && p.visible ? clamp(a, -1.05, 1.05) : 0;
    p.olla = lerp(p.olla || 0, quer, Math.min(1, dt * 4)); p.look = p.olla; if (p.saudaT && G.t > p.saudaT) p.wave = p.saudaT = 0; if (!quer && Math.abs(p.olla) < 0.03 && !p.saudaT) { p.look = 0; POBO.miran.splice(i, 1); }
  }
  if ((POBO.mt = (POBO.mt || 0) - dt) > 0) return; POBO.mt = 0.3; let b = null, bd = 6;
  for (const p of world.crowd.peds) {
    if (p.npc || p === me || !p.visible || Math.abs(p.x - me.x) > 9 || Math.abs(p.z - me.z) > 9 || Math.abs(p.y - me.y) > 4 || !['walk', 'wander', 'seat', 'paseo'].includes(p.state)) continue;
    const d = Math.hypot(p.x - me.x, p.z - me.z); if (d > 9) continue; if (!POBO.miran.includes(p) && (POBO.miran.length < 6) && xeNum(p, 43) < 0.75) POBO.miran.push(p);
    if (d < bd && !(p.saudou > G.t) && naVista(p.x, p.z, 30)) { bd = d; b = p; }
  }
  if (!fala || !b || G.t < POBO.falaT || me.speed > 9) return; const t = poboDito(b); if (!t) return;
  POBO.falaT = G.t + 7 + Math.random() * 7; b.saudou = G.t + 100; poboGlobo(b, t); if (!POBO.miran.includes(b)) POBO.miran.push(b);
  const quen = b.par || b; if (b.state !== 'seat' && !b.corre) { quen.mira = me; quen.parado = G.t + 2.6; } const ocupa = b.par || b.leva2 || b.pg > 0.02 || b.xeito && b.xeito.man && b.xeito.man[0]; if (!ocupa && Math.random() < 0.7) { b.wave = 1; b.saudaT = G.t + 1.8; }
}
