'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · Luca e os balóns embarcados
   Luca é un dos rapaces do equipo que adestra no campo dos Escolapios. INVENTADO, coma os demais: o nome
   escolleuno Oscar. Aparece á beira do campo cando a historia remata, adestren ou non os outros, para que o
   encargo se poida empezar a calquera hora e con calquera tempo.
   O encargo está na táboa ENCARGOS (encargos.js, id «luca»); aquí van quen o dá e onde están os balóns.
   Para mover un balón, balonsSitios(): a orde é a mesma que a de `pistas` no encargo.
   ========================================================== */
const LUCA = { u: 11.5, v: -15.6, C: null, n: null, feitos: null };      // sitio no campo de terra (coordenadas de adPt)
const BALON_R = 0.22;      // o dobre dun de verdade, para que se vexa dende lonxe
ELENCO.luca = {
  propio: 1, nome: 'Luca', dito: 'Se ves un balón por aí, seguro que o chutei eu.',
  corpo: { scale: 0.79 },
  cores: { ...AD_CORES, skin: '#e0ac85', hair: '#4a2f1c' },
  retrato: { skin: '#e0ac85', skinD: '#b98560', hair: '#4a2f1c', shirt: '#c4232c', collar: '#f4f1ea', smile: true, bg: '#2a4a3a', bg2: '#8ab07a' },
};
CASTELAN['Se ves un balón por aí, seguro que o chutei eu.'] = 'Si ves un balón por ahí, seguro que lo chuté yo.';
TRAXES.luca = _pz({ ..._adN, cara: { ..._adC, ancho: 1.1, queixada: 0.52, queixo: 0.5, nariz: 0.56, meixela: 1.9, ollo: 1.3, riso: 1.1 }, pelo: { grosor: 0.015, tupe: 0.016, rizo: 0.008 } }, (B, H, U) => _adB(U));
ESC_TOM.luca = 1.34;

/* balón de gallóns brancos e negros, o mesmo que usan no adestramento */
const balonXeo = r => adBalon().scale(r / AD_ROL, r / AD_ROL, r / AD_ROL);
/* [x, y, z, 'fondo' | 'aboia'] · tellado do Colexio, fondo do Cabe, lagoa do parque e cuberta das dársenas */
function balonsSitios() {
  const teito = ([x, z]) => [x, xaFloor(x, z, 999) + BALON_R, z], q = rioPunto(1990), x = q.x - q.tz * 2, z = q.z + q.tx * 2;
  return [teito(LM.comp.pt(12.2, 194)), [x, rioFondo(x, z) + BALON_R + 0.05, z, 'fondo'], [-284.5, XA_AUGA + 0.1, 541, 'aboia'], teito(ESTBUS.F.pt(40, -30))];
}

function initLuca(scene) {
  const E = ELENCO.luca, vila = _rng; _rng = mulberry32(2027);
  const C = LUCA.C = new Crowd(scene, 1, true); for (const k in C.meshes) C.meshes[k].visible = false;      // só para as poses: o corpo é o detallado
  const [x, z] = adPt(LUCA.u, LUCA.v), [a, b] = adPt(0, 0), yaw = Math.atan2(a - x, b - z);
  const p = C.add({ state: 'npc', npc: 'luca', immune: true, female: false, old: false, neno: true, visible: false, x, z, y: groundH(x, z) + 0.07, yaw, homeYaw: yaw, scale: E.corpo.scale, colors: E.cores });
  const n = LUCA.n = { id: 'luca', name: E.nome, p, tag: null, ditoT: 0, propio: true, crowd: C }; nomeNoLetreiro(n); n.tag.visible = false; NPCS.push(n);
  // os catro recuperados quedan ao seu lado
  const g = mergeGeos([[1.5, -0.5], [1.78, -0.42], [1.62, -0.76], [1.66, -0.54, 1]].map(([u, v, alto]) => { const [i, j] = adPt(LUCA.u + u, LUCA.v + v); return balonXeo(0.13).translate(i, groundH(i, j) + 0.2 + (alto ? 0.2 : 0), j); }));
  const m = LUCA.feitos = new THREE.Mesh(g, std({ vertexColors: true, roughness: 0.5 })); m.castShadow = m.receiveShadow = true; m.visible = false; scene.add(m);
  _rng = vila;
}
function updateLuca(dt) {
  const n = LUCA.n; if (!n) return; const p = n.p, me = G.player.ped, c = camera.position, d = Math.hypot(p.x - c.x, p.z - c.z);
  p.visible = d < 200 && actLibre() && !CINE.on && !EPI.on; LUCA.feitos.visible = p.visible && encFeito('luca'); if (!p.visible) return;
  const l = Math.hypot(me.x - p.x, me.z - p.z); if (dt > 0) p.yaw += angDiff(p.yaw, l < 9 ? Math.atan2(me.x - p.x, me.z - p.z) : p.homeYaw) * Math.min(1, dt * 3);
  p.nod = Math.sin(G.t * (p.talking ? 7 : 1.3)) * (p.talking ? 0.12 : 0.04);
  // se pasas de lonxe, chama por ti
  p.arms = !p.talking && l > 9 && l < 40 && encTen('luca') && !ENC.E ? [-2.7 + Math.sin(G.t * 7) * 0.25, -0.35, 0.3, 0, 0.1, 0.15] : null;
  LUCA.C.pose(p);
}
