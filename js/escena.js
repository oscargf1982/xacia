'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · presentación da historia
   Cámara de conversa, expresións e xestos, presentación de cada
   capítulo e escenas curtas. Todas as escenas se poden saltar, e
   nas opcións pódense quitar: a historia segue igual sen elas.
   ========================================================== */
const ESC = { on: null, tom: null, cambio: 0, conta: 0, pisco: 3, boca: 0, son: 0 };
ESC.escenas = localLe('xaciacabe_escenas', '1') !== '0';
ESC.texto = localLe('xaciacabe_texto', 'normal');
function localLe(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
function localPon(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }

/* ---------- onde pasa cada capítulo, e o resumo que queda no caderno ---------- */
const ESC_CAP = [
  { d: 1, r: ['A Xacia espertou con sede. Subiu á Torre da Homenaxe e viu o Secaño reptar río arriba.', 'La Xacia despertó con sed. Subió a la Torre del Homenaje y vio al Secaño reptar río arriba.'] },
  { d: 4, r: ['Axudou a Dona Sabela a limpar o Cabe. O anaco da Auga levárao un ciclista.', 'Ayudó a Doña Sabela a limpiar el Cabe. El fragmento del Agua se lo había llevado un ciclista.'] },
  { d: 5, anaco: ['Anaco da Auga', 1], r: ['Alcanzou a Iago Centella no parque e recuperou o anaco da Auga.', 'Alcanzó a Iago Centella en el parque y recuperó el fragmento del Agua.'] },
  { npc: 'nuno', r: ['Na foto de Nuno Flash aparecía un punto dourado, alá pola estación.', 'En la foto de Nuno Flash aparecía un punto dorado, allá por la estación.'] },
  { d: 7, anaco: ['Anaco do Ferro', 2], r: ['Tres pingas de lembranza levárona ata o quiosco de Dona Herminia, onde agardaba o anaco do Ferro.', 'Tres gotas de recuerdo la llevaron hasta el quiosco de Doña Herminia, donde esperaba el fragmento del Hierro.'] },
  { d: 0, anaco: ['Anaco da Pedra', 3], r: ['Ramiro vira un resplandor no máis alto da Compañía: era o anaco da Pedra.', 'Ramiro había visto un resplandor en lo más alto de la Compañía: era el fragmento de la Piedra.'] },
  { d: 2, r: ['Coa cuncha enteira, a Xacia apagou os ollos do Secaño e o Cabe volveu baixar cheo.', 'Con la concha entera, la Xacia apagó los ojos del Secaño y el Cabe volvió a bajar lleno.'] },
  { d: 1, r: ['A vila enteira subiu a San Vicente e soltou farois polo río. O primeiro foi o da Xacia.', 'La villa entera subió a San Vicente y soltó farolillos por el río. El primero fue el de la Xacia.'] },
];
for (const c of ESC_CAP) CASTELAN[c.r[0]] = c.r[1];
function escLugar(i) {
  const c = ESC_CAP[i], n = c.npc && npcDe(c.npc), d = c.d !== undefined ? FT_DESTS[c.d] : null; if (n) return { x: n.p.x, z: n.p.z, n: 'Praza de España' };
  if (i === 6) return { x: LM.vella.x, z: LM.vella.z, n: d.n };
  return i === 0 ? { x: G.torre.x, z: G.torre.z, y: G.torre.top || 40, n: d.n } : { x: d.x, z: d.z, n: d.n };
}

/* ---------- escenas curtas ----------
   L: planos { t: segundos, cam: k => { x, y, z, mx, my, mz, fov } }, con k de 0 a 1 */
function escena(L, fin, tarxeta) {
  escFin(true); ESC.on = { L, i: 0, t: 0, v: 0, fin, tarxeta }; IN.muda = true;
  document.body.classList.add('escena'); $('escena').hidden = false; if (document.exitPointerLock) document.exitPointerLock();
}
function escFin(calada) {
  const E = ESC.on; if (!E) return; ESC.on = null; document.body.classList.remove('escena'); $('escena').hidden = true; $('capitulo').hidden = true; if (ESC.peza) ESC.peza.visible = false; camera._init = 0;
  if (E.fin && !calada) E.fin();
}
function escSalta() { if (ESC.on && ESC.on.v > 0.35) escFin(); }   // un toque que viña do diálogo anterior non a salta
function escTarxeta(k, t, s, pasos, feitos, agora = true) {
  $('capK').textContent = k; $('capT').textContent = t; $('capS').textContent = s; const P = $('capP'); P.innerHTML = '';
  for (let i = 0; i < pasos; i++) { const e = document.createElement('i'); e.className = i < feitos ? 'si' : agora && i === feitos ? 'agora' : ''; P.append(e); }
  const c = $('capitulo'); c.hidden = true; void c.offsetWidth; c.hidden = false;
}
/* busca dende que lado se ve mellor un sitio: sen casas polo medio */
function escMirador(c, r, h) {
  let bo = 0, nota = -1; for (let k = 0; k < 16; k++) {
    const a = k * Math.PI / 8; let s = 1e9; for (const g of [-0.2, 0, 0.2]) { const x = c.x + Math.sin(a + g) * r, z = c.z + Math.cos(a + g) * r; s = Math.min(s, camLibre(c.x, c.y, c.z, x, c.y + h, z)); } if (s > nota + 0.5) { nota = s; bo = a; }
  } return bo;
}
function escVoo(c, r, h, xiro = 0.4, fov = 52) {
  const a0 = escMirador(c, r, h); return k => { const e = k * k * (3 - 2 * k), a = a0 + (e - 0.5) * xiro, R0 = r * (1.12 - 0.12 * e), x = c.x + Math.sin(a) * R0, z = c.z + Math.cos(a) * R0; return { x, y: Math.max(c.y + h * (1.15 - 0.15 * e), groundH(x, z) + 1.5), z, mx: c.x, my: c.y, mz: c.z, fov }; };
}
const escHora = h => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}`;
const escNome = (i, n) => i === EPI_CAP ? trad('Epílogo') : trad('Capítulo {0} de {1}', i + 1, n);
function escCapitulo(i, n, M, fin) {
  n = Math.min(n, EPI_CAP);
  const l = escLugar(i), c = { x: l.x, y: l.y ? l.y - 8 : groundH(l.x, l.z) + 2.5, z: l.z }, tar = () => escTarxeta(escNome(i, n), trad(M.name), `${trad(l.n)} · ${escHora(M.hour)}`, n, i);
  G.sfx.voz('capitulo', G.player.ped, 1);
  if (!ESC.escenas) { bigMsg(escNome(i, n).toUpperCase(), M.name); ESC.espera = { t: 1.4, f: fin }; return; }
  escena([{ t: 4.4, cam: i === 0 ? escVoo(c, 62, 20, 0.45) : i === 6 ? escVoo({ ...c, y: 2 }, 34, 9, -0.5) : escVoo(c, 30, 15, 0.4) }], fin, tar); tar();
}
/* a cuncha recupera un anaco: xira diante da Xacia e engádese ás outras partes */
function escPeza(n) {
  if (!ESC.peza) {
    const g = ESC.peza = new THREE.Group(), ouro = std({ color: 0xffc83a, roughness: 0.25, metalness: 0.7, emissive: 0xa86a10, emissiveIntensity: 0.6, side: THREE.DoubleSide }); g.userData.p = []; g.userData.m = [ouro, new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })];
    for (let k = 0; k < 3; k++) { // tres terzos dunha vieira
      const sh = new THREE.Shape(), a0 = 0.35 + k * 0.813, a1 = a0 + 0.8; sh.moveTo(Math.cos((a0 + a1) / 2) * 0.03, Math.sin((a0 + a1) / 2) * 0.03);
      for (let j = 0; j <= 12; j++) { const a = lerp(a0, a1, j / 12), r = 0.46 + Math.abs(Math.sin(j / 12 * Math.PI * 3)) * 0.05; sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      const q = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.02, bevelSegments: 2 }), m = new THREE.Mesh(q, ouro); m.position.y = -0.22; g.add(m); g.userData.p.push(m);
      for (let j = 1; j < 4; j++) { const a = lerp(a0, a1, j / 4), r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.005, 0.36, 6), ouro); r.position.set(Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0.06); r.rotation.z = a - Math.PI / 2; m.add(r); }
    }
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: world.smoke.tex, color: 0xffd98a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); h.scale.setScalar(2.2); g.add(h); G.scene.add(g);
  }
  ESC.peza.userData.p.forEach((m, k) => { const a = ESC.peza.userData.m[k < n ? 0 : 1]; m.material = a; for (const r of m.children) r.material = a; m.position.y = -0.22; m.userData.nova = k === n - 1; });   // o que falta vese só insinuado
  return ESC.peza;
}
function escCara(p, yaw, d, alto) { // punto libre diante de alguén
  const y = p.y + alto; for (const g of [0.35, -0.35, 0.8, -0.8, 1.3, -1.3, 1.9, -1.9, 2.6, 3.1]) { const a = yaw + g, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d, my = Math.max(y + 0.1, groundH(x, z) + 0.4); if (camLibre(p.x, y, p.z, x, my, z, 0.3) > d - 0.4) return a; } return null;
}
function escAnaco(i, fin) {
  const [nome, n] = ESC_CAP[i].anaco, p = G.player.ped; if (!ESC.escenas) { bigMsg(trad(nome), trad('{0} de 3 anacos', n)); G.sfx.win(); ESC.espera = { t: 1.6, f: fin }; return; }
  const g = escPeza(n), a = escCara(p, p.yaw, 4, 1.4) ?? camYaw, tar = () => escTarxeta(trad('A cuncha do pacto'), trad(nome), trad('{0} de 3 anacos', n), 3, n, false); xamFesta(3.6); G.sfx.win(); if (XA.st === 'ground') p.yaw = a;
  escena([{ t: 3.8, cam: k => {
    const b = a + 0.25 - k * 0.5, x = p.x + Math.sin(b) * 3.8, z = p.z + Math.cos(b) * 3.8, e = Math.min(1, k * 2.4), yaw = Math.atan2(x - p.x, z - p.z); g.visible = true; g.position.set(p.x + Math.sin(yaw) * 0.5, p.y + 1.75 + e * 0.5, p.z + Math.cos(yaw) * 0.5); g.rotation.y = yaw + (1 - e) * 5;
    for (const m of g.userData.p) if (m.userData.nova) m.position.y = -0.22 + (1 - Math.min(1, k * 3)) * 0.7;
    if (Math.random() < 0.5) world.smoke.emit(g.position.x, g.position.y, g.position.z, (Math.random() - 0.5) * 1.6, Math.random(), (Math.random() - 0.5) * 1.6, 0.1, 0.9, 0xffe29a, 0.8);
    return { x, y: p.y + 1.5, z, mx: p.x, my: p.y + 1.75, mz: p.z, fov: 52 };
  } }], fin, tar); tar();
}
function escSecano(B) { // o Secaño érguese do río
  if (!ESC.escenas) return; const c = { x: B.c[0], y: 7, z: B.c[1] }, v = escVoo(c, 32, 4, 0.5, 58); G.shake = 1; G.sfx.voz('secano', G.player.ped, 1);
  const tar = () => escTarxeta(trad('A sede sen fondo'), trad('O Secaño'), trad('Apaga os cinco ollos'), 0, 0);
  escena([{ t: 3.6, cam: k => { B.body.position.y = -1 - (1 - Math.min(1, k * 1.7)) ** 2 * 17; G.shake = Math.max(G.shake, 0.5 * (1 - k)); return v(k); } }], () => { B.body.position.y = -1; }, tar); tar();
}
/* ---------- cámara: devolve true se a leva a presentación ---------- */
const _es = new THREE.Vector3();
function escPon(q, tremor) {
  camera.position.set(q.x, q.y, q.z); if (tremor && G.shake > 0.01 && !CAM.quieta) { camera.position.x += Math.sin(G.t * 61) * G.shake * 0.15; camera.position.y += Math.sin(G.t * 73) * G.shake * 0.15; }
  camera.lookAt(_es.set(q.mx, q.my, q.mz)); camera.fov = q.fov; camera.updateProjectionMatrix(); const p = G.player.ped; CAM.preto = Math.hypot(q.x - p.x, q.y - p.y - 1, q.z - p.z); CAM.baixo = q.y < XA_AUGA && riverDist(q.x, q.z) < RIVER_HW; camera._init = 0;
}
function escCamara(dt) {
  const E = ESC.on; if (E) { const P = E.L[E.i]; G.shake *= Math.pow(0.05, dt); escPon(P.cam(CAM.quieta ? 1 : Math.min(1, E.t / P.t)), true); return true; }
  const D = G.dialog; if (!D || !ESC.escenas || XA.st !== 'ground') { ESC.tom = null; return false; }
  const p = G.player.ped, L = D.lines[Math.max(0, D.i)], eu = L.who === 'A Xacia', n = NPCS.find(q => q.name === L.who), par = n || NPCS.find(q => D.lines.some(l => l.who === q.name) && Math.hypot(q.p.x - p.x, q.p.z - p.z) < 9);
  const chave = eu || n ? L.who : 'fóra'; let T = ESC.tom;
  if (!T || T.D !== D || T.chave !== chave) {
    // a altura dos ollos: na auga a Xacia só saca medio corpo
    const auga = xaAuga(p.x, p.z, p.y), ax = auga ? 0.75 : 1.5, quen = n ? n.p : p, h = n ? 1.5 * n.p.scale : ax; let a = null, d = 2.6;
    if (chave === 'fóra') { d = 7; a = escCara(p, camYaw, d, ax + 1.6); if (a === null) a = escCara(p, camYaw, d = 4, ax + 0.8); }
    else { const cara = par ? Math.atan2((n ? p : par.p).x - quen.x, (n ? p : par.p).z - quen.z) : p.yaw; if (!par && !n) d = 3; a = escCara(quen, cara, d, h); if (a === null) a = escCara(quen, cara, d = 1.7, h); }
    if (a === null) { ESC.tom = { D, chave, nada: true }; return false; }
    T = ESC.tom = { D, chave, quen, a, d, h: chave === 'fóra' ? ax + 1.6 : h, t: 0 };
  }
  if (T.nada) return false; T.t += dt; const g = CAM.quieta ? 0 : Math.min(T.t, 14) * 0.012, d = T.d * (1 - (CAM.quieta ? 0 : Math.min(T.t, 10) * 0.008)), x = T.quen.x + Math.sin(T.a + g) * d, z = T.quen.z + Math.cos(T.a + g) * d, y = Math.max(T.quen.y + T.h + 0.1, groundH(x, z) + 0.35);
  // o que fala queda por riba da caixa do texto
  escPon({ x, y, z, mx: T.quen.x, my: T.quen.y + T.h - d * 0.13, mz: T.quen.z, fov: chave === 'fóra' ? 55 : 44 }); return true;
}

/* ---------- cada fotograma: escenas, caras, xestos e voces ---------- */
const ESC_TOM = { 'O Secaño': 0.45, 'Narrador': 0.85, 'A Xacia': 1.25, sabela: 1.12, breixo: 1, iago: 1.06, nuno: 0.8, brais: 0.74, anxo: 0.68, herminia: 1.2, ramiro: 0.72 };
function updateEscena(dt) {
  const W = ESC.espera; if (W && (W.t -= dt) <= 0) { ESC.espera = null; W.f(); }
  const E = ESC.on; if (E) { XA.malCd = G.t + 1; const de = E.real && dt ? Math.max(dt, G.real || 0) : dt; E.v += de; E.t += de; if (E.t >= E.L[E.i].t) { E.t = 0; if (++E.i >= E.L.length) escFin(); } }
  const D = G.dialog; document.body.classList.toggle('conversa', !!D); if (!D || D.i < 0) return;
  const L = D.lines[D.i], n = NPCS.find(q => q.name === L.who); XA.malCd = G.t + 1;
  // boca e pestanexo do retrato
  ESC.boca -= dt; ESC.pisco -= dt; if (ESC.pisco < -0.13) ESC.pisco = 2 + Math.random() * 3; if (ESC.boca <= 0) { ESC.boca = 0.1; ESC.aberta = D.typing && !ESC.aberta; }
  if (!PORTRAITS_FIXOS.has(L.who)) { const s = portraitFor(L.who, L.emo, ESC.aberta && D.typing, ESC.pisco < 0), img = $('dlgFace'); if (s && img.dataset.src !== s) { img.src = s; img.dataset.src = s; } }
  // voz de letras: un son breve e baixiño, cun ton distinto para cada personaxe
  ESC.son -= dt; if (D.typing && ESC.son <= 0) { ESC.son = 0.085; const c = D.full[Math.floor(D.shown)]; if (c && /[a-zñáéíóú]/i.test(c)) G.sfx.voz('fala', G.player.ped, ESC_TOM[n ? n.id : L.who] || 1); }
  // quen escoita mira para quen fala
  if (n && n.id !== 'iago') { const p = G.player.ped; if (Math.hypot(n.p.x - p.x, n.p.z - p.z) < 12) n.p.yaw += angDiff(n.p.yaw, Math.atan2(p.x - n.p.x, p.z - n.p.z)) * Math.min(1, dt * 5); if (n.id !== 'breixo') n.p.armUp = D.typing ? 0.22 + 0.2 * Math.sin(G.t * 3.2) : 0; }
}
/* xesto da Xacia mentres fala, segundo o que sente */
const ESC_XESTO = { riso: 'conta', sorpresa: 'abre', pena: 'peito', serio: 'sinala' };
const escXesto = () => { const D = G.dialog, L = D && D.typing && D.lines[D.i]; return L && L.who === 'A Xacia' ? ESC_XESTO[L.emo] || 'fala' : null; };
/* obxectivo: distancia, altura e pasos do capítulo */
function escObxectivo() {
  const X = XA.mission, S = X && X.def.steps[X.s], e = $('mDist'), P = $('mPasos'); if (!X || !S) return; const p = G.player.ped, t = G.curTarget, d = t ? Math.round(Math.hypot(t.x - p.x, t.z - p.z)) : 0, dy = t && t.y !== undefined ? t.y - p.y : 0;
  const tx = t ? `${d} m${dy > 6 ? ' ↑' : dy < -6 ? ' ↓' : ''}` : ''; if (e.textContent !== tx) e.textContent = tx;
  const k = X.i + '/' + X.s; if (P.dataset.k !== k) { P.dataset.k = k; P.innerHTML = ''; X.def.steps.forEach((_, i) => { const q = document.createElement('i'); q.className = i < X.s ? 'si' : i === X.s ? 'agora' : ''; P.append(q); }); }
}
/* a historia ata aquí, para o caderno */
function escHistoria(e) {
  const s = e('section'), u = e('ul', 'cad-historia'), M = xaMissions(), paso = save.xacia ? save.xacia.step : 0; s.append(e('h3', '', trad('A historia ata aquí')), u);
  M.forEach((m, i) => { if (i > paso) return; const f = i < paso, li = e('li', f ? 'si' : ''), S = !f && XA.mission && XA.mission.i === i && m.steps[XA.mission.s]; li.append(e('strong', '', i === EPI_CAP ? `${trad('Epílogo')} · ${trad(m.name)}` : `${i + 1}. ${trad(m.name)}`), e('span', '', f ? trad(ESC_CAP[i].r[0]) : S ? trad('Agora: {0}', trad(S.label)) : trad('En marcha'))); u.append(li); });
  if (festaFeita()) { const b = e('button', 'cad-festa', trad('Volver ver a noite dos farois')); b.type = 'button'; b.onclick = epiRepite; s.insertBefore(b, u); } return s;
}
function initEscena() {
  $('escena').onclick = escSalta; $('dlgSalta').onclick = e => { e.stopPropagation(); const D = G.dialog; if (D) closeDialog(); };
  const a = $('optEsc'), b = $('optTexto'), pon = () => document.body.classList.toggle('letra-grande', ESC.texto === 'grande'); a.value = ESC.escenas ? '1' : '0'; b.value = ESC.texto; pon();
  a.onchange = () => { ESC.escenas = a.value === '1'; localPon('xaciacabe_escenas', a.value); }; b.onchange = () => { ESC.texto = b.value; localPon('xaciacabe_texto', b.value); pon(); };
}
