'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · «A Cuncha do Pacto»
   Fío de sete capítulos. A lenda (a cuncha, o Secaño) é INVENTADA para o xogo;
   apóiase en datos de Monforte: os lemavos e o Castro Dactonio en San Vicente,
   a Ponte Vella, a chegada do tren e o Colexio do cardeal Rodrigo de Castro (1593).
   Cada capítulo é unha lista de pasos: rings · talk · items · chase · boss
   O derradeiro da lista é o epílogo; os seus pasos (noite, farol) e a escena final están en epilogo.js
   ========================================================== */
const XH = { marker: null, boss: null };
const XAH_V = 2;   // versión da historia (partidas antigas comezan de novo)

const xhNPC = id => { const n = npcDe(id); return n ? n.p : null; };

/* puntos sobre tellados arredor de (x,z): n edificios distintos, separados entre si */
function xhRoofs(x, z, n, r) {
  const L = [...xaNear(x, z, r)].filter(b => { const h = b._top - groundH(b.cx, b.cz); return h > 6 && h < 20 && inPoly(b.cx, b.cz, b.poly); })
    .sort((a, b) => Math.hypot(a.cx - x, a.cz - z) - Math.hypot(b.cx - x, b.cz - z));
  const out = [];
  for (const b of L) { if (out.length >= n) break; if (out.every(q => Math.hypot(q[0] - b.cx, q[2] - b.cz) > 25)) out.push([b.cx, b._top + xaRoofH(b, b.cx, b.cz) + 1, b.cz]); }
  while (out.length < n) { const a = out.length * 2.1; const px = x + Math.cos(a) * 20, pz = z + Math.sin(a) * 20; out.push([px, groundH(px, pz) + 1.2, pz]); }
  return out;
}
/* o tellado máis alto preto de (x,z) */
function xhTallest(x, z, r) {
  let best = null, bh = 0;
  for (const b of xaNear(x, z, r)) { if (!inPoly(b.cx, b.cz, b.poly)) continue; const h = b._top - groundH(b.cx, b.cz); if (h > bh && Math.hypot(b.cx - x, b.cz - z) < r) { bh = h; best = b; } }
  return best ? [[best.cx, best._top + xaRoofH(best, best.cx, best.cz) + 1, best.cz]] : [[x, groundH(x, z) + 8, z]];
}
/* lixo flotando no Cabe, no tramo do Malecón */
/* n puntos repartidos polo Cabe no treito do Malecón: entre a pasarela e a Ponte Vella, sen ter que saltar ningunha ponte */
function xhRiverPts(n) {
  const pts = RIVER.filter(([, z]) => z > -5 && z < 150), cum = [0], out = [];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  for (let k = 0; k < n; k++) {
    const d = (k + 0.5) / n * cum[cum.length - 1]; let i = 1; while (i < cum.length - 1 && cum[i] < d) i++;
    const f = (d - cum[i - 1]) / (cum[i] - cum[i - 1]);
    out.push([lerp(pts[i - 1][0], pts[i][0], f) + (k % 2 ? 2 : -2), -0.6, lerp(pts[i - 1][1], pts[i][1], f)]);
  }
  return out;
}
/* aros dende onde estea ata o destino */
function xhPath(to, n) {
  const p = G.player.ped, t = xhNPC(to), out = [];
  if (!t) return out;
  for (let k = 1; k <= n; k++) out.push([lerp(p.x, t.x, k / (n + 1)), lerp(p.z, t.z, k / (n + 1))]);
  return out;
}

function xaMissions() {
  const T = G.torre || { x: 164, z: 40 };
  // segundo dato, opcional: como o di (riso, sorpresa, pena, serio); cambia a cara, os xestos e nada máis
  const X = (t, e) => ['A Xacia', t, e], N = t => ['Narrador', t], P = id => (t, e) => [ELENCO[id] ? ELENCO[id].nome : id, t, e];
  const sabela = P('sabela'), breixo = P('breixo'), iago = P('iago'), nuno = P('nuno'), brais = P('brais'), anxo = P('anxo'), herminia = P('herminia'), ramiro = P('ramiro'), secano = P('O Secaño');
  return [
    { name: 'A cuncha rachada', hour: 11,
      intro: [X('Douscentos anos durmindo na poza da Ponte Vella. Espertoume a sede: o Cabe leva cada día menos auga.', 'pena'),
        N('Contan que cando os lemavos vivían no Castro Dactonio, no alto de San Vicente, fixeron un pacto co río: eles coidaban a auga e a auga coidaba o val.'),
        N('O selo do pacto é unha cuncha de ouro. A gardiá do Cabe lévaa ao pescozo.'),
        X('E a miña está rachada. Fáltanlle tres anacos. Teño que mirar o val dende o máis alto.', 'serio')],
      steps: [{ t: 'rings', label: 'Sobe á Torre da Homenaxe', rings: [[-100, 120], [-40, 190], [40, 150], [110, 90], [T.x, T.z, 'torre']] }],
      outro: [X('Agora véxoo. Unha sombra seca repta río arriba: o Secaño, a sede que non ten fondo.', 'serio'),
        X('Esperta cando unha vila esquece o seu río. Para pechalo preciso os tres anacos: o da Auga, o do Ferro e o da Pedra.')] },

    { name: 'O brillo no río', hour: 13,
      intro: [X('O anaco da Auga caeu preto da ponte. No Malecón hai unha muller cun cesto de flores. Leva toda a mañá mirando a corrente.')],
      steps: [
        { t: 'talk', npc: 'sabela', label: trad('Fala con {0} no Malecón', nomeDe('sabela')), lines: [sabela('Boas tardes, moza. Estás pingando. Ti vés de dentro do río, non si?', 'sorpresa'), X('Veño. Busco un anaco dourado que caeu á auga.'),
          sabela('Vino caer, coma unha estrela pequena. Pero o Cabe baixa cheo de lixo e non deixa ver o fondo. Límpao un pouco e miramos xuntas.', 'riso')] },
        { t: 'items', label: 'Recolle o lixo do Cabe', n: 6, color: 0xe8e2d0, pts: () => xhRiverPts(6) },
        { t: 'talk', npc: 'sabela', label: trad('Volve onde {0}', nomeDe('sabela')), lines: [sabela('Agora si, vese ata o último coio. E vese que o anaco xa non está.', 'pena'), X('Levouno alguén.', 'serio'),
          sabela('Un ciclista. Colleuno da beira esta mañá e marchou cara ao Parque dos Condes. Alí sempre hai un malabarista: con tres mazas no aire, ten que mirar para todas partes.')] },
      ],
      outro: [X('Unha bicicleta contra unha xacia. Vai ser unha carreira curta.', 'riso')] },

    { name: 'Tres mazas e dúas rodas', hour: 17,
      intro: [X('O Parque dos Condes. Hai que atopar o malabarista.')],
      steps: [
        { t: 'talk', npc: 'breixo', label: trad('Fala con {0}', nomeDe('breixo')), lines: [breixo('Non me fagas rir, que se me caen. Unha moza de auga! Este parque mellora por días.', 'riso'), X('Busco un ciclista que leva un anaco dourado.'),
          breixo('Iago Centella. Dá voltas á fonte e leva o anaco pendurado da mochila, para que brille. Cando alguén o segue, acelera.', 'serio'), breixo('Un consello de malabarista: non vaias onde está. Vai onde vai estar.')] },
        { t: 'chase', npc: 'iago', label: trad('Alcanza a {0}', nomeDe('iago')) },
        { t: 'talk', npc: 'iago', label: 'Recupera o anaco', lines: [iago('Para, para! Nunca me alcanzara ninguén a pé. Ti es feita de vento?', 'sorpresa'), X('De auga. E iso que levas é o anaco da Auga. Sen el, o Cabe queda en nada.', 'pena'),
          iago('Pensei que era un reflectante perdido. Toma, é teu. E se algún día precisas levar unha mensaxe rápido, xa sabes.', 'riso')] },
      ],
      outro: [X('Primeiro anaco: a Auga. A cuncha xa canta un pouco máis alto.', 'riso')] },

    { name: 'A foto dos tellados', hour: 19,
      intro: [X('Na vila falan dunha foto: unha sombra con cola saltando polos tellados. Fíxoa un tal Nuno Flash, que retrata aves na Praza de España.')],
      steps: [
        { t: 'rings', label: trad('Cruza a vila ata {0}', nomeDe('nuno')), rings: () => xhPath('nuno', 6) },
        { t: 'talk', npc: 'nuno', label: trad('Fala con {0}', nomeDe('nuno')), lines: [nuno('Quieta. Non te movas. Levo trinta anos agardando por unha curuxa e aparéceme unha xacia.', 'sorpresa'), X('Polo menos sabes como se di. Ensíname a foto.', 'riso'),
          nuno('Saíu tremida, pero mira o fondo: ese punto dourado non é unha farola. Está na estación, xunto ás vías.'), X('O ferro... Cando chegou o tren, o anaco do Ferro marchou cos raís.', 'serio')] },
      ],
      outro: [X('Garda ben esa foto. Que se saiba que no Cabe vive alguén.')] },

    { name: 'O ferro e o tren', hour: 20,
      intro: [X('Monforte medrou co ferrocarril. O anaco do Ferro ten que andar pola estación.')],
      steps: [
        { t: 'talk', npc: 'brais', label: trad('Pregunta a {0} na estación', nomeDe('brais')), lines: [brais('Se vés polo tren, senta. Eu levo aquí tanto tempo que xa saúdo ás andoriñas polo nome.', 'riso'), X('Busco un anaco dourado. Viches brillar algo?'),
          brais('Dourado non. Pero naqueles tellados brillan tres pingas azuis dende hai días. E sen chover!', 'sorpresa'), X('Son pingas de lembranza. A auga garda o que a xente esquece.', 'riso')] },
        { t: 'items', label: 'Colle as pingas de lembranza dos tellados', n: 3, color: 0x6fdcff, pts: () => { const t = xhNPC('brais'); return xhRoofs(t.x - 30, t.z, 3, 130); } },
        { t: 'talk', npc: 'anxo', label: trad('Ensínalle as pingas a {0}', nomeDe('anxo')), lines: [anxo('Déixame ver... Nesta escóitase unha locomotora de vapor. Nesta, unha despedida. E nesta outra vai o teu anaco.', 'serio'), X('Onde está agora?'),
          anxo('Atopárono entre as pedras da vía e levárono ao quiosco da praza. Herminia garda alí todo o que ninguén reclama.')] },
        { t: 'talk', npc: 'herminia', label: trad('Visita o quiosco de {0}', nomeDe('herminia')), lines: [herminia('Obxectos perdidos? Teño tres paraugas, unha luva e unha cuncha partida que pesa coma un raíl.', 'sorpresa'), X('A cuncha. Pesa porque leva dentro todos os trens que pasaron.', 'pena'),
          herminia('Daquela é túa. Pero a cambio cóntame a historia enteira, que aquí as historias véndense mellor ca os xornais.', 'riso')] },
      ],
      outro: [X('Dous de tres. Falta o da Pedra, o máis vello e o máis teimudo.', 'serio')] },

    { name: 'A pedra da Compañía', hour: 21,
      intro: [X('A pedra garda o que a xente esquece. O Colexio do Cardeal leva en pé séculos. Alguén da praza saberá algo.')],
      steps: [
        { t: 'talk', npc: 'ramiro', label: trad('Fala con {0} na Compañía', nomeDe('ramiro')), lines: [ramiro('Boas noites. O Colexio empezouno o cardeal Rodrigo de Castro en 1593, e dende entón caen follas nesta praza.'),
          ramiro('Eu varro de noite, cando non hai ninguén. E hai un resplandor alá arriba, no máis alto. Non é a lúa: a lúa móvese.', 'sorpresa'), X('É o anaco da Pedra. Leva séculos agardando que alguén mire para arriba.', 'riso')] },
        { t: 'items', label: 'Rube ao máis alto', n: 1, color: 0xffd54a, pts: () => { const c = G.colexioAlto; return [[c.x, xaFloor(c.x, c.z, 999) + 1, c.z]]; } },
      ],
      outro: [X('Os tres anacos. A cuncha está enteira outra vez.', 'riso'), N('Río abaixo, o Cabe deixa de correr. O Secaño sabe que xa vén por el.')] },

    { name: 'O Secaño', hour: 22.5,
      intro: [secano('Xacia... Mírame. Son cada lata tirada, cada verquido calado, cada lenda que ninguén conta.'),
        X('Es o que queda cando unha vila vira as costas ao río. Pero hoxe lembráronse.', 'serio'),
        X('Ten cinco ollos de sombra. Cabalga as ondas ata cada un e tócao coa cuncha.', 'serio')],
      steps: [{ t: 'boss', label: 'Apaga os ollos do Secaño' }],
      outro: [secano('Se volven esquecer... volverei...'), X('Entón haberá que contalo moitas veces.', 'riso'),
        N('O Cabe volveu baixar cheo. Din que de noite, na Ponte Vella, aínda se ve unha cola turquesa entre os arcos.'),
        X('Din ben. Debaixo da ponte, como sempre.', 'riso')] },

    { name: 'A noite dos farois', hour: 19,
      intro: [N('Ao día seguinte, a nova correu de porta en porta: o Secaño marchou, e o río baixa san.'),
        X('Dona Sabela mandoume recado: ao caer a noite, todos a San Vicente. Nunca me convidaran a unha festa.', 'sorpresa')],
      steps: [
        { t: 'talk', npc: 'sabela', label: 'Sobe a San Vicente', lines: [sabela('Chegaches! Mira canta xente. Hoxe ninguén quixo quedar na casa.', 'riso'), X('Todos estes viñeron polo río?', 'sorpresa'),
          sabela('Polo río e por ti. Cada un trouxo un farol de papel. En canto caia a noite, soltámolos xuntos.')] },
        { t: 'noite', label: 'Agarda a que caia a noite' },
        { t: 'talk', npc: 'sabela', label: trad('Volve onde {0}', nomeDe('sabela')), lines: [anxo('No meu farol vai o primeiro tren que vin chegar.', 'riso'), herminia('E no meu, todas as historias que me quedan por escoitar.', 'riso'), iago('O meu vai subir máis rápido ca ningún!', 'riso'),
          brais('Pois o meu que non teña présa. Xa chegará.'), nuno('Quietos un momento... Esta foto si que non sae tremida.', 'riso'), sabela('Falta o teu, Xacia. Toma. Sóltao ti primeiro e nós imos detrás.'),
          X('Douscentos anos gardando o río eu soa. Hoxe gárdao unha vila enteira.', 'riso')] },
        { t: 'farol', label: 'Solta o teu farol' },
      ],
      outro: [] },
  ];
}

/* ---------- marcadores ---------- */
function xhMarker() {
  if (XH.marker) return XH.marker;
  const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), new THREE.MeshBasicMaterial({ color: 0xffd54a }));
  m.frustumCulled = false; G.scene.add(m); XH.marker = m; return m;
}
function xhItem(pt, color) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), new THREE.MeshBasicMaterial({ color })));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 8), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25, depthWrite: false })));
  g.position.set(...pt); g.userData.y = pt[1]; G.scene.add(g); return g;
}
function xhBoss() {
  // no medio do río, augas arriba da Ponte Vella
  const q = RIVER.reduce((a, m) => Math.hypot(m[0] + 120, m[1] - 110) < Math.hypot(a[0] + 120, a[1] - 110) ? m : a), c = [q[0], q[1]], g = new THREE.Group(), dark = new THREE.MeshStandardMaterial({ color: 0x14100c, emissive: 0x160504, roughness: 1, transparent: true, opacity: 0.96, flatShading: true });
  const body = new THREE.Group();
  for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(4.2 - i * 0.28, 1), dark); s.position.set(Math.sin(i * 1.3) * 2.2, 1.5 + i * 1.7, Math.cos(i * 1.7) * 2.2); body.add(s); }
  body.position.set(c[0], -1, c[1]); g.add(body);
  const eyes = [4, 6, 8, 7, 9].map((h, i) => { const a = i / 5 * Math.PI * 2; return xhItem([c[0] + Math.cos(a) * 11, h, c[1] + Math.sin(a) * 11], 0xff3b30); });
  G.scene.add(g);
  return { g, body, eyes, c };
}

/* ---------- motor de capítulos ---------- */
function xhClear(X) {
  for (const m of X.items) G.scene.remove(m);
  X.items = [];
  if (XH.boss) { G.scene.remove(XH.boss.g); for (const e of XH.boss.eyes) G.scene.remove(e); XH.boss = null; }
  if (XH.marker) XH.marker.visible = false;
  if (XA.ringMesh) XA.ringMesh.visible = false;
  G.curTarget = null; xaHud(null);
}
function xaStartMission(i, paso) {   // paso: obxectivo no que quedou a partida gardada
  const L = xaMissions(), M = L[i];
  if (!M) { xaEnd(); return; }
  if (XA.mission) xhClear(XA.mission);
  const s0 = M.steps[paso] ? paso : 0; save.xacia.step = i; save.xacia.s = s0; save.xacia.v = XAH_V; persist();
  G.hour = M.hour; envTimer = 0; lastEnvHour = -99;
  const X = XA.mission = { i, def: M, s: s0, t: 0, ring: 0, items: [], done: false, started: false, ready: false };
  escCapitulo(i, L.length, M, () => { if (XA.mission !== X) return; if (s0) X.started = true; else xaSay(M.intro, () => { X.started = true; }); });
}
function xhNextStep() {
  const X = XA.mission; xhClear(X); X.s++; X.ready = false; X.ring = 0; X.t = 0;
  G.sfx.ding(); xamFesta(); { const m = $('mission'); m.classList.remove('feito'); void m.offsetWidth; m.classList.add('feito'); }
  if (X.s >= X.def.steps.length) xaFinishMission(); else { save.xacia.s = X.s; persist(); }
}
function xaFinishMission() {
  const X = XA.mission; if (!X || X.done) return; X.done = true; xhClear(X);
  const segue = () => { if (XA.mission !== X) return; xaSay(X.def.outro, () => { XA.mission = null; save.xacia.step = X.i + 1; save.xacia.s = 0; persist(); ESC.espera = { t: 1, f: () => xaStartMission(X.i + 1) }; }); };
  if (ESC_CAP[X.i].anaco) escAnaco(X.i, segue); else { G.sfx.win(); xamFesta(3); bigMsg('CAPÍTULO SUPERADO', X.def.name); ESC.espera = { t: 1.6, f: segue }; }
}
function xaEnd() {
  save.xacia.step = 99; save.xacia.festa = 1; save.xacia.v = XAH_V; persist(); xaHud(null); gardaSitio(true);
  if (!EPI.filme) bigMsg('A XACIA DO CABE', 'Fin · o río segue a correr');
  toast('Podes seguir cabalgando ondas por Monforte canto queiras. Os farois volverán cada noite.', 7);
}
const xhNear = (p, t, d, dy) => Math.hypot(p.x - t.x, p.z - t.z) < d && Math.abs(p.y - (t.y || 0)) < dy;
function updateXaciaMission(dt) {
  const X = XA.mission;
  if (!X || !X.started || X.done || G.dialog || ESC.on) { if (XH.marker) XH.marker.visible = false; return; }
  const p = G.player.ped, S = X.def.steps[X.s]; if (!S) { xaFinishMission(); return; }
  X.t += dt;
  const hud = extra => xaHud(trad(S.label) + (extra || ''));
  if (!X.ready) {   // preparar o paso
    X.ready = true;
    if (S.t === 'rings') X.rings = typeof S.rings === 'function' ? S.rings() : S.rings;
    if (S.t === 'items') X.items = S.pts().map(pt => xhItem(pt, S.color));
    if (S.t === 'boss') { XH.boss = xhBoss(); X.hits = 0; toast(S.label, 3); escSecano(XH.boss); return; }
    if (S.t !== 'noite') toast(S.label, 3);
  }
  const mk = xhMarker(); mk.visible = false;
  const target = (x, y, z) => { G.curTarget = { x, y, z }; mk.visible = true; mk.position.set(x, y + Math.sin(XA.t * 3) * 0.25, z); mk.rotation.y = XA.t * 2; };

  if (S.t === 'noite' || S.t === 'farol') epiPaso(X, S, dt, target, hud);
  else if (S.t === 'rings') {
    if (X.ring >= X.rings.length) { xhNextStep(); return; }
    const [rx, rz, tag] = X.rings[X.ring], ry = xaRingY(rx, rz, tag), ring = xaRingMesh();
    ring.visible = true; ring.position.set(rx, ry, rz); ring.rotation.y = XA.t * 1.2; ring.material.opacity = 0.65 + Math.sin(XA.t * 5) * 0.2;
    G.curTarget = { x: rx, y: ry, z: rz }; hud(` · aro ${X.ring + 1}/${X.rings.length}`);
    if (Math.hypot(p.x - rx, p.y + 1 - ry, p.z - rz) < 4.6 || (tag === 'torre' && Math.hypot(p.x - rx, p.z - rz) < 8 && p.y > ry - 6)) {
      X.ring++; G.sfx.ding();
      for (let i = 0; i < 18; i++) world.smoke.emit(rx, ry, rz, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, 0.3, 0.8, 0x9be8ff, 0.8);
    }
  } else if (S.t === 'talk') {
    const t = xhNPC(S.npc); if (!t) { xhNextStep(); return; }
    target(t.x, (t.y || 0) + 3, t.z); hud();
    if (xhNear(p, t, S.npc === 'iago' ? 6 : 3.4, 3) && XA.st === 'ground') {
      XA.vx = XA.vz = 0; p.yaw = Math.atan2(t.x - p.x, t.z - p.z);
      X.started = false; xaHud(null); mk.visible = false;
      xaSay(S.lines, () => { X.started = true; xhNextStep(); });
    }
  } else if (S.t === 'chase') {
    const t = xhNPC(S.npc); if (!t) { xhNextStep(); return; }
    target(t.x, (t.y || 0) + 3, t.z); hud();
    if (xhNear(p, t, 3, 4)) xhNextStep();
  } else if (S.t === 'items') {
    const rest = X.items.filter(m => m.parent);
    if (!rest.length) { xhNextStep(); return; }
    for (const m of rest) {
      m.position.y = m.userData.y + Math.sin(XA.t * 2 + m.position.x) * 0.12;
      if (Math.hypot(p.x - m.position.x, p.z - m.position.z) < 2.4 && Math.abs(p.y + 0.8 - m.userData.y) < 2.6) { G.scene.remove(m); G.sfx.ding(); xaSplash({ x: m.position.x, z: m.position.z }, 0); }
    }
    const n = rest.reduce((a, m) => Math.hypot(m.position.x - p.x, m.position.z - p.z) < Math.hypot(a.position.x - p.x, a.position.z - p.z) ? m : a);
    target(n.position.x, n.userData.y + 2.2, n.position.z);
    if (S.n > 1) hud(` · ${S.n - rest.length}/${S.n}`); else hud();
  } else if (S.t === 'boss') {
    const B = XH.boss; B.body.rotation.y += dt * 0.4;
    const k = 1 - X.hits * 0.14; B.body.scale.set(k, k + Math.sin(XA.t * 2) * 0.04, k);
    if (Math.random() < 0.6) world.smoke.emit(B.c[0] + (Math.random() - 0.5) * 10, Math.random() * 14, B.c[1] + (Math.random() - 0.5) * 10, 0, 1, 0, 0.8, 2.5, 0x111111, 0.6);
    const rest = B.eyes.filter(m => m.parent);
    for (const m of rest) {
      m.scale.setScalar(1.3 + Math.sin(XA.t * 6 + m.position.x) * 0.2);
      if (Math.hypot(p.x - m.position.x, p.y + 0.9 - m.position.y, p.z - m.position.z) < 4.5) {
        G.scene.remove(m); X.hits++; xamAttack(); G.sfx.ding(); G.shake = 0.6;
        for (let i = 0; i < 40; i++) world.smoke.emit(m.position.x, m.position.y, m.position.z, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, 0.4, 1.2, 0x9be8ff, 0.9);
      }
    }
    const left = B.eyes.filter(m => m.parent);
    if (!left.length) { xhNextStep(); return; }
    const n = left.reduce((a, m) => Math.hypot(m.position.x - p.x, m.position.z - p.z) < Math.hypot(a.position.x - p.x, a.position.z - p.z) ? m : a);
    target(n.position.x, n.position.y + 2.4, n.position.z); hud(` · ${X.hits}/5`);
  }
}
