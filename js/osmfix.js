'use strict';
/* A lenda da Xacia do Cabe · retoques ao plano OSM antes de construír as rúas:
   a Rúa de Rosalía de Castro sae da Praza da Estación cara ao norte, ao
   carón das vías (no recorte orixinal só quedaba un anaco de 7 m) */
(function () {
  const r = OSM.roads.find(q => q.n === 'Rúa de Rosalía de Castro');
  if (r) r.p = [[732, -624], [735, -631], [745, -660], [753, -688], [759, -714]];
})();
/* o paseo central dos xardíns da Compañía constrúeo js/colexio.js: quítase o sendeiro que ía ao seu carón */
{ const i = OSM.roads.findIndex(r => r.k === 'path' && r.p.length === 2 && [[-238.5, 746.2], [-262.2, 728.1]].every(([x, z]) => r.p.some(p => Math.hypot(p[0] - x, p[1] - z) < 0.5))); if (i >= 0) OSM.roads.splice(i, 1); }
/* o sendeiro en diagonal dá un rodeo para que os dous macizos de flores sexan igual de longos */
{ const r = OSM.roads.find(r => r.k === 'path' && r.p.length === 2 && [[-228.1, 682], [-238.5, 746.2]].every(([x, z]) => r.p.some(p => Math.hypot(p[0] - x, p[1] - z) < 0.5))); if (r) r.p = [[-228.1, 682], [-234.5, 721.5], [-228.7, 726.8], [-238.5, 746.2]]; }
/* Praza de Carude: a rúa peonil do medio é a propia explanada (js/carude.js) */
{ const i = OSM.roads.findIndex(r => r.k === 'ped' && !r.n && r.p.some(p => Math.hypot(p[0] + 523.7, p[1] - 912.5) < 0.5)); if (i >= 0) OSM.roads.splice(i, 1); }
/* Adro da Régoa: a Costa da Pena cruza o adro sen beirarrúas e o aparcadoiro é o propio adro (js/regoa.js) */
{ const r = OSM.roads.find(q => q.n === 'Rúa da Costa da Pena' && q.p.some(p => p[0] === 20.5 && p[1] === 117.5)); if (r) { const i = r.p.findIndex(p => p[0] === 20.5 && p[1] === 117.5); OSM.roads.push(Object.assign({}, r, { p: r.p.slice(i), sw: 0 })); r.p = r.p.slice(0, i + 1); }
  for (const q of OSM.roads) if (q.n === 'Rúa de Santo Domingo' && q.p.some(p => p[0] === 51.8 && p[1] === 149.3) || q.n === 'Rúa de Abelardo Baanante' && q.k === 'car' && q.p.some(p => p[0] === 40.8 && p[1] === 133.6)) q.sw = 0;
  for (const a of OSM.areas || []) if (a.t === 'parking' && a.p.some(p => p[0] > 14 && p[0] < 60 && p[1] > 110 && p[1] < 135)) a.adro = 1; }
/* Porta da Alcazaba e Porta Nova: pola primeira pásase a pé, a Rúa de Santo Domingo báixase entre a muralla e o convento e na Porta Nova os torreóns deixan un paso estreito (js/muralla.js) */
{ const ten = (r, x, z) => r.p.some(p => p[0] === x && p[1] === z), rua = (n, a, b) => OSM.roads.find(r => r.n === n && ten(r, ...a) && ten(r, ...b));
  let r = rua('Rúa Falagueira', [62.1, 94.2], [72.5, 115.8]); if (r) Object.assign(r, { k: 'ped', w: 3, sw: 0, p: [[62.1, 94.2], [65.9, 97.5], [67.6, 103.2], [70.5, 108.5], [72.8, 112.6], [72.5, 115.8]] });
  r = rua('Rúa Falagueira', [72.5, 115.8], [92.4, 145.1]); if (r) Object.assign(r, { w: 5, sw: 0, sen: 1 });
  r = rua('Rúa de Santo Domingo', [62.1, 94.2], [51.8, 149.3]); if (r) Object.assign(r, { w: 3.9, sw: 0, sen: 1, p: [[62.1, 94.2], [59.4, 103], [58.3, 110], [57, 118], [51.8, 149.3], [54.4, 175.9]] });
  r = rua('Rúa de Santo Domingo', [67.9, 60.2], [62.1, 94.2]); if (r) Object.assign(r, { sw: 0, sen: 1 });
  r = rua('Rúa da Porta Nova', [339.7, 106.6], [330, 118.4]); if (r) Object.assign(r, { k: 'ped', w: 4, sw: 0 });
}
/* Praza do Campo de San Antonio: a praza é toda peonil, sen sendeiros pintados por riba, e a luz vén dos farois das paredes (js/campo.js) */
OSM.roads = OSM.roads.filter(r => !(r.k === 'path' && r.p.every(([x, z]) => x > -315 && x < -240 && z > 155 && z < 215)));
for (const r of OSM.roads) if (r.n === 'Praza do Campo de San Antonio') r.sen = 1;
/* Edificios: substitúense os de OSM sen nome pola volumetría elaborada con
   datos do Catastro (planta real e número de plantas). Mantéñense os edificios
   singulares con nome de OSM (igrexas, Concello, castelo...). */
(function () {
  if (typeof CATASTRO === 'undefined') return;
  for (const b of OSM.bldgs) if (/^Casa da Cultura/.test(b.n || '')) b.n = 'Casa da Cultura';   // sen nomes de persoas
  for (const r of OSM.roads) if (r.n === 'Praza do Doutor Goyanes' && r.k === 'car') { r.w = r.p.every(q => q[0] < -108) ? 7.4 : 4.8; r.sw = 0; }   // carril estreito de adoquín, sen beirarrúa; á saída da ponte, máis ancho
  const named = OSM.bldgs.filter(b => b.n);
  { const p = named.find(b => b.n === 'Pazo dos Condes de Lemos'); if (p) Object.assign(p, { a: 'manor', lv: 2, modelo: 1 }); }   // constrúeo js/castelo.js
  // edificios singulares que o xogo modela á man: os anacos do Catastro que non pise o modelo constrúense coa súa estética
  const LOOKS = { 'Colexio Privado Ferroviario': 'colegio', 'Colexio da Nosa Señora da Antiga': 'pedra', 'Convento das Clarisas': 'pedra', 'Castelo de Monforte de Lemos': 'pedra', 'Igrexa de San Vicente do Pino': 'pedra', 'Torre da Homenaxe': 'pedra', 'Torre Pequena': 'pedra', 'Monforte de Lemos': 'estacion', 'Edificio Multiúsos de Monforte de Lemos': 'moderno' };
  const lookAt = (x, z) => { for (const b of named) if (LOOKS[b.n] && pip(x, z, b.p)) return LOOKS[b.n]; return null; };
  const pip = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const USE = ['', '', 'farm', 'industrial', 'office', 'retail', 'public'];
  const out = named.slice();
  // mostras do eixo das rúas: un edificio que as tape (soportais, desaxustes) non se constrúe
  const RG = new Map(), key = (x, z) => Math.floor(x / 20) + ',' + Math.floor(z / 20);
  for (const r of OSM.roads) { if (r.k !== 'car' && r.k !== 'ped') continue; const p = r.p; for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], L = Math.hypot(bx - ax, bz - az); for (let s = 0; s <= L; s += 1.5) { const x = ax + (bx - ax) * s / L, z = az + (bz - az) * s / L, k = key(x, z); if (!RG.has(k)) RG.set(k, []); RG.get(k).push(x, z); } } }
  const crossesRoad = P => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    for (let gx = Math.floor(x0 / 20); gx <= Math.floor(x1 / 20); gx++) for (let gz = Math.floor(z0 / 20); gz <= Math.floor(z1 / 20); gz++) { const c = RG.get(gx + ',' + gz); if (!c) continue; for (let i = 0; i < c.length; i += 2) { const x = c[i], z = c[i + 1]; if (x > x0 && x < x1 && z > z0 && z < z1 && pip(x, z, P)) return true; } }
    return false; };
  // alturas e tellados medidos co LiDAR (alturas.js)
  let MH = null; if (typeof CATASTRO_H !== 'undefined') { const bin = atob(CATASTRO_H); MH = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) MH[i] = bin.charCodeAt(i); }
  for (let ri = 0; ri < CATASTRO.length; ri++) {
    const r = CATASTRO[ri], [f, u, dec] = r, P = []; for (let i = 3; i < r.length; i += 2) P.push([r[i], r[i + 1]]);
    let cx = 0, cz = 0; for (const [x, z] of P) { cx += x; cz += z; } cx /= P.length; cz /= P.length;
    const look = lookAt(cx, cz);
    if ((!look && named.some(b => pip(cx, cz, b.p))) || crossesRoad(P)) continue;
    const o = { p: P, lv: Math.min(f, 14), b: u === 3 ? 'industrial' : (f >= 4 ? 'apartments' : 'house'), use: u, y: dec * 10, cat: 1, look };
    if (MH && MH[ri * 3]) { o.mh = MH[ri * 3] / 4; o.roof = MH[ri * 3 + 1]; o.rise = MH[ri * 3 + 2] / 10; }
    out.push(o);
  }
  OSM.bldgs = out; OSM.catastro = true;
})();
/* Rúa do Caneiro: o eixo de OSM pisaba as casas do Catastro. Vai polo medio do oco real e, diante do aparcadoiro e da entrada do Club Fluvial, sen beirarrúa (js/caneiro.js) */
{ const r = OSM.roads.find(q => q.n === 'Rúa do Caneiro' && q.p.some(p => p[0] === 278.9 && p[1] === -305.9)); if (r) { const p = r.p, i = p.findIndex(q => q[0] === 299 && q[1] === -351.2), j = p.findIndex(q => q[0] === 354.3 && q[1] === -416.1);
    OSM.roads.push(Object.assign({}, r, { p: [[295.2, -339.2], ...p.slice(i, j + 1)], sw: 0 }), Object.assign({}, r, { p: p.slice(j) })); r.p = [p[0], [277.1, -308.2], [280.1, -314.9], [287.4, -322], [295.2, -339.2]]; } }
/* Glorieta Pablo Iglesias: os dous carrís de adoquín van onde os deixan as fotos, coa illa da fonte no medio e a beirarrúa ancha do quiosco ao sur (js/prazaestacion.js) */
{ const G2 = OSM.roads.filter(r => r.n === 'Glorieta Pablo Iglesias'), sur = G2.find(r => r.p[0][0] === 727.3 && r.p[1][0] === 766.7), norte = G2.find(r => r.p[1][0] === 738.5);
  if (sur) Object.assign(sur, { p: [sur.p[0], [735.4, -607.3], [758.5, -600.7], sur.p[1]], w: 4.8, glorieta: 1 });
  if (norte) Object.assign(norte, { p: [norte.p[0], [761.4, -610.3], [738.7, -618.2], norte.p[2]], w: 6, glorieta: 1 }); }
/* Rotonda pequena de Roberto Baamonde co Cardeal, diante do parque: sen farolas no medio (a illa constrúea js/correos.js) */
for (const r of OSM.roads) if (!r.n && r.k === 'car' && r.p.every(([x, z]) => Math.hypot(x + 196.3, z - 531) < 9)) r.glorieta = 1;
/* accesos da pasarela do Malecón: enlousados e máis anchos, coma o paseo (js/pasarela.js) */
for (const r of OSM.roads) if (r.k === 'path' && r.p.length === 2 && [[-89.7, -3.5], [-123.3, -22]].some(q => r.p[0][0] === q[0] && r.p[0][1] === q[1]) && Math.hypot(r.p[1][0] - r.p[0][0], r.p[1][1] - r.p[0][1]) < 5) { r.lousa = 1; r.w = 4; }
/* Hogar San José: a horta está pechada por un muro. Os sendeiros que o plano pintaba por dentro, e o que repetía a beirarrúa do Malecón, non existen; a herba e os camiños da horta constrúeos js/hogar.js */
{ const Z = [[26, -155.5], [131, -164], [141, -222], [105, -278.5], [64, -270.5], [30, -253], [15.5, -236], [15.5, -224]], den = (x, z) => { let c = false; for (let i = 0, j = Z.length - 1; i < Z.length; j = i++) { const a = Z[i], b = Z[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  OSM.roads = OSM.roads.filter(r => !(r.k === 'path' && r.p.every(q => den(...q)))); for (const a of OSM.areas) if (a.t === 'park' && a.p.every(q => den(...q) || q[1] < -164 && q[0] > 19 && q[0] < 60)) a.horto = 1; }
/* Paseo do Malecón: entre o muíño e a pasarela a rúa non leva beirarrúas de rúa, senón herba e paseo de lousa do lado do río e aparcadoiro en espiga do lado da vila (js/malecon.js). `pe`: a canto do eixo camiña a xente */
{ const ten = (r, x, z) => r.p.some(p => p[0] === x && p[1] === z), r = OSM.roads.find(q => q.n === 'Paseo do Malecón' && ten(q, -31.2, -75.7)), i = r ? r.p.findIndex(p => p[0] === -9.7) : -1;
  if (i > 0) { const p = r.p, m = [-70, -14.2]; OSM.roads.push(Object.assign({}, r, { p: [p[i], p[i + 1], m], sw: 0, sen: 1, pe: 8.6, senAp: 1 }), Object.assign({}, r, { p: [m, p[i + 2]], senAp: 1 }));
    r.len0 = p.slice(1).reduce((l, q, k) => l + Math.hypot(q[0] - p[k][0], q[1] - p[k][1]), 0); r.p = p.slice(0, i + 1); }
  const rio = OSM.roads.find(q => q.k === 'path' && ten(q, -49.4, -61.3)), b = OSM.roads.find(q => q.k === 'path' && ten(q, -24.6, -74)), c = OSM.roads.find(q => q.k === 'path' && ten(q, -8.3, -106.4));
  if (rio) Object.assign(rio, { p: [[2.4, -142.8], [-15.6, -121.8], [-37.7, -79.3], [-76.5, -18], [-86.3, -1.6]], w: 3, lousa: 1 });
  if (b) Object.assign(b, { p: [[-82.7, 18.8], [-62.4, -9.2], [-23.1, -71.1], [-15, -87.3]], w: 1.8, lousa: 1 }); if (c) Object.assign(c, { p: [[-15, -87.3], [-6.9, -103.8], [-2.4, -114], [3.9, -126.4]], w: 1.8, lousa: 1 });
  OSM.roads = OSM.roads.filter(q => !(q.k === 'path' && ten(q, 71.5, -153)));      // repetía a beirarrúa e pasaba por riba do bloque amarelo
  for (const q of OSM.areas) if (q.t === 'parking' && q.p[0][0] === -13 && q.p[0][1] === -106.9) q.horto = 1; }
/* Praza de Abastos: diante da fachada vella a rúa é estreita e peonil; déixase oco para as gradas e o quiosco (js/abastos.js). `len0` conserva o azar do resto da vila */
{ const r = OSM.roads.find(q => q.p.length === 3 && q.p[0][0] === 36.9 && q.p[0][1] === 314.8 && q.p[1][0] === 31.9); if (r) { r.len0 = r.p.slice(1).reduce((l, q, k) => l + Math.hypot(q[0] - r.p[k][0], q[1] - r.p[k][1]), 0); Object.assign(r, { p: [r.p[0], [33.4, 334], [29.9, 344], r.p[2]], w: 4, sw: 1, glorieta: 1 }); } }
/* Rúa dos Abeledos: o eixo ía pegado ás casas impares. Vai polo medio do oco que deixa o Catastro, cunha calzada estreita e as dúas beirarrúas das fotos (`beira`: ancho, que chega ata baixo as casas, aínda que caia fóra do contorno urbano). js/zonas.js */
{ const E = [[[-330.1,140.6],[-335.1,134.3],[-340.3,128.2],[-345.4,122.1],[-350.9,116.2],[-356.8,110.5],[-366.0,102.9],[-375.5,95.4],[-385.3,88.4],[-398.4,79.2],[-408.3,72.4],[-420.2,64.9],[-430.6,59.0],[-442.8,52.1],[-449.7,48.1],[-460.6,42.9],[-474.8,35.6],[-485.5,30.2],[-496.0,24.3],[-506.3,18.2],[-516.6,12.0],[-524.5,7.7],[-530.9,4.9]],[[-530.9,4.9],[-539.2,-1.4]],[[-539.2,-1.4],[-546.3,-7.9],[-558.9,-17.8],[-579.5,-33.7],[-603.8,-48.3]]];
  for (const p of E) { const r = OSM.roads.find(q => q.n === 'Rúa dos Abeledos' && q.p[0][0] === p[0][0] && q.p[0][1] === p[0][1] && q.p[q.p.length - 1][0] === p[p.length - 1][0]); if (r) Object.assign(r, { p, w: 5, beira: 2, abel: 1 }); } }
/* Rotonda do hórreo (js/horreo.js): anel máis estreito, coma nas fotos; a illa constrúea o modelo. `w0` conserva o ancho de antes, para gastar o mesmo azar */
for (const r of OSM.roads) if (r.k === 'car' && r.ra && r.p.every(([x, z]) => Math.hypot(x + 1036, z + 106) < 20)) Object.assign(r, { w0: r.w, w: 7.4, glorieta: 1 });
for (const a of OSM.areas) if (a.t === 'park' && !a.n && a.p[0][0] === -1044.8 && a.p[0][1] === -106.3) a.horto = 1;
/* Ronda de María Emilia Casas e Parque do Hospital (js/ronda.js): dúas calzadas e unha vía de servizo coas súas medidas; o chan do parque constrúeo o modelo */
{ const R3 = OSM.roads.filter(r => r.k === 'car' && r.ow && r.n === 'Rúa María Emilia Casas Baamonde' && [r.p[0], r.p[r.p.length - 1]].some(p => p[0] === -626.9 && p[1] === -410.2)); for (const r of R3) Object.assign(r, { w0: r.w, w: 7, sen: 1 });
  for (const a of OSM.areas) if (a.t === 'park' && a.n === 'Parque do Hospital' || a.t === 'play' && a.p[0][0] === -679.3) a.horto = 1; }
/* Arredores do Hospital (js/hospital.js), segundo o plano: a rúa de diante chega ata a Corredoira e dálle a volta ao edificio; outra pecha o aparcadoiro polo sur; a de detrás queda en fondo de saco */
{ const s3 = (x, z) => OSM.roads.find(r => r.k === 'car' && r.c === 'service' && r.p[0][0] === x && r.p[0][1] === z), d = s3(-599.5, -299.6), t = s3(-539.9, -247.2), c = s3(-529.4, -393.7);
  if (d) Object.assign(d, { ow: 0, w: 6.4, p: [[-639.6, -231.1], [-609.3, -288.9], [-587.4, -326.2], [-545.3, -394.8], [-539.4, -397.7], [-530.6, -396.6], [-462.6, -354.2], [-450.6, -345.2]] });
  if (t) Object.assign(t, { ow: 1, w: 5.6, p: [[-609.3, -288.9], [-536, -244.9], [-525.6, -236.4], [-522.6, -229.4], [-523.9, -220.9], [-548.2, -178.5]] });
  if (c) Object.assign(c, { ow: 0, w: 5, p: [[-450.6, -345.2], [-435.7, -336.2], [-452, -308], [-470, -276.9]] }); }
/* Resto da ronda (js/rondavia.js): da ponte do Cabe á rotonda do hórreo, asfalto liso porque as marcas van pintadas á parte; as dúas rotondas do medio, máis estreitas; entre elas, dúas calzadas. O carreiro do lado sur é agora o paseo ; `folga`, o que perden por banda, para as árbores (js/places.js) */
{ const n = 'Rúa María Emilia Casas Baamonde', preto = (r, x, z) => r.p.every(p => Math.hypot(p[0] - x, p[1] - z) < 18), ten = (r, x, z) => r.p.some(p => p[0] === x && p[1] === z);
  for (const r of OSM.roads) {
    if (r.k === 'car' && r.ra && (preto(r, -716, -340) || preto(r, -794, -283.5))) Object.assign(r, { w0: r.w, folga: (r.w - 7.4) / 2, w: 7.4, glorieta: 1 });
    else if (r.k === 'car' && r.n === n && !r.ow && !r.br && r.p[0][0] < 190) r.liso = 1;
    else if (r.k === 'car' && r.n === n && r.ow && !r.w0 && r.p[0][0] > -890 && r.p[0][0] < -720) { const w = ten(r, -887.4, -210.5) ? 7 : 6.4; Object.assign(r, { w0: r.w, folga: (r.w - w) / 2, w }); }
    else if (r.k === 'path' && (ten(r, -28.3, -463.3) || ten(r, -285.5, -505.1))) r.liso = 1;
  }
  for (const a of OSM.areas) if (a.t === 'grass' && a.p[0][0] === -709.2 && a.p[0][1] === -336.2) a.horto = 1; }
/* Parque da Compañía (js/compania.js): o chan, os xogos e as pistas constrúeos o modelo. Os sendeiros quedan (liso: sen debuxar) para que a xente e o azar das árbores sigan igual */
{ const ten = (r, x, z) => r.p.some(p => p[0] === x && p[1] === z);
  for (const r of OSM.roads) if (r.k === 'path' && [[-344, 795.3], [-326, 806.6], [-322.3, 814.7], [-313.3, 803.7], [-340.3, 844.2]].some(q => ten(r, ...q))) r.liso = 1;
  for (const a of OSM.areas) { const [x, z] = a.p[0]; if (a.t === 'play' && x === -359 && z === 779.5) a.horto = 1; if (a.t === 'pitch' && (x === -324.6 && z === 824.7 || x === -303 && z === 861.9)) a.oculto = 1; if (a.t === 'parking' && x === -394.2 && z === 816.7) a.adro = 1; } }
