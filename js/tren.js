/* O tren rexional que para na estación e cruza o paso a nivel: tres coches brancos con xanelas corridas de marco laranxa,
   franxa morada, saia gris e cabina laranxa de fronte negra, segundo a foto que mandou Oscar. O nome da compañía é inventado.
   Cada coche vai solto sobre a vía, para que o tren dobre nas curvas. */
const TREN = { coches: 3, L: 24, paso: 25, branco: '#d9dad8', laranxa: '#d8480f', morado: '#5d1748', gris: '#3c4044', teito: '#5a5e61', negro: '#0d0f12', ferro: '#26282a' };

/* rótulos nun só lenzo: destino, compañía en morado e compañía en branco */
function trenRotulos() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#0b0c0d'; x.fillRect(0, 0, 256, 40); x.fillStyle = '#ffb02e'; x.font = 'bold 30px monospace'; x.fillText('MONFORTE', 128, 21);
  x.font = 'italic bold 34px "Trebuchet MS", sans-serif'; x.fillStyle = TREN.branco; x.fillRect(0, 44, 256, 40); x.fillStyle = TREN.morado; x.fillText('ferro do Cabe', 128, 63);
  x.fillStyle = TREN.negro; x.fillRect(0, 88, 256, 40); x.fillStyle = '#f0f0ee'; x.fillText('ferro do Cabe', 128, 107);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
}

/* un coche de 24 m centrado na orixe; `cab` pon a cabina en +z */
function trenCoche(mat, cab, medio) {
  const T = TREN, H = T.L / 2, corpo = [], vidro = [], letra = [], luz = [], g = new THREE.Group();
  const cx = (sx, sy, sz, x, y, z, cor, l = corpo) => { const q = boxGeo(sx, sy, sz); q.translate(x, y, z); l.push(cor ? colorize(q, cor) : q); return q; };
  // perfís: [x, y] a lombo do coche, ou [z, y] de lado a lado
  const longo = (p, z0, z1, cor) => { const q = new THREE.ExtrudeGeometry(new THREE.Shape(p.map(v => new THREE.Vector2(...v))), { depth: z1 - z0, bevelEnabled: false }); q.translate(0, 0, z0); corpo.push(colorize(q, cor)); };
  const lado = (p, w, cor) => { const q = new THREE.ExtrudeGeometry(new THREE.Shape(p.map(v => new THREE.Vector2(-v[0], v[1]))), { depth: w, bevelEnabled: false }); q.rotateY(Math.PI / 2); q.translate(-w / 2, 0, 0); corpo.push(colorize(q, cor)); return q; };
  const teito = (m, y) => [[-m, 3.5], [m, 3.5], [m - 0.06, 3.72 + y], [m - 0.3, 3.92 + y], [m - 0.75, 4.05 + y], [-m + 0.75, 4.05 + y], [-m + 0.3, 3.92 + y], [-m + 0.06, 3.72 + y]];
  const z1 = cab ? H - 0.12 : H;
  cx(2.9, 2.4, z1 + H, 0, 2.32, (z1 - H) / 2, T.branco); longo(teito(1.45, 0), -H, cab ? 9.3 : H, T.teito);
  for (let z = -10; z < 8; z += 3) cx(1.5, 0.16, 1.9, 0, 4.1, z + 0.5, '#70757a');                                                                // aparellos do teito
  cx(2.94, 0.13, z1 + H, 0, 1.62, (z1 - H) / 2, T.morado); cx(2.82, 0.42, T.L - (cab ? 2.4 : 0.6), 0, 0.98, cab ? -1.1 : 0, T.gris);
  for (const z of [-3.2, -0.6, 2.4]) cx(2.5, 0.5, 1.9, 0, 0.72, z, T.ferro);
  // xanelas corridas entre as portas, e as portas
  const banda = (a, b) => { const m = (a + b) / 2, l = b - a; cx(2.95, 1.2, l, 0, 2.66, m, T.laranxa); cx(2.98, 1.04, l - 0.16, 0, 2.66, m, null, vidro); for (let z = a + 1.6; z < b - 0.9; z += 1.55) cx(3, 1.04, 0.05, 0, 2.66, z, '#050607'); };
  banda(-3.9, 3.9); banda(-11.4, -6.1); banda(6.1, cab ? 8.7 : 11.4);
  for (const z of [-5, 5]) { cx(2.96, 2.32, 1.56, 0, 2.26, z, '#8d9092'); for (const k of [-0.375, 0.375]) { cx(3, 2.24, 0.7, 0, 2.26, z + k, '#e4e5e3'); cx(3.03, 1.05, 0.4, 0, 2.7, z + k, '#0c1014'); } cx(2.7, 0.08, 1.4, 0, 0.72, z, '#8d9092'); }
  // bogies
  for (const z of [-8.4, 8.4]) { cx(2.3, 0.3, 3.1, 0, 0.78, z, T.ferro); for (const x of [-1.12, 1.12]) cx(0.16, 0.34, 2.6, x, 0.72, z, '#33363a'); for (const k of [-1.15, 1.15]) for (const s of [-1, 1]) { const q = new THREE.CylinderGeometry(0.46, 0.46, 0.13, 16); q.rotateZ(Math.PI / 2); q.translate(s * 0.834, 0.76, z + k); corpo.push(colorize(q, '#4a4744')); } }
  cx(1.8, 2.3, 0.6, 0, 2.2, -H - 0.2, '#17191b'); if (!cab) cx(1.8, 2.3, 0.6, 0, 2.2, H + 0.2, '#17191b');                                                 // fol entre coches
  if (medio) { cx(1.9, 0.12, 1.6, 0, 4.22, 0, '#70757a'); const pau = (y0, a, y1, b) => { for (const x of [-0.45, 0.45]) { const q = boxGeo(0.06, 0.06, Math.hypot(y1 - y0, b - a)); q.rotateX(-Math.atan2(y1 - y0, b - a)); q.translate(x, (y0 + y1) / 2, (a + b) / 2); corpo.push(colorize(q, '#a3332a')); } }; pau(4.28, -0.5, 4.85, 0.75); pau(4.85, 0.75, 5.45, -0.35); cx(1.7, 0.06, 0.3, 0, 5.48, -0.35, '#2b2d2f'); }
  if (cab) {
    const F = H + 0.35, orix = [corpo.length, vidro.length, letra.length, luz.length];
    lado([[8.95, 3.52], [9.35, 2.95], [9.35, 2.1], [10.7, 1.78], [F, 1.78], [F, 3.52]], 2.96, T.laranxa); longo(teito(1.48, 0.02), 8.95, F - 0.02, T.laranxa); cx(2.92, 0.62, 0.5, 0, 1.45, F - 0.26, T.branco);
    cx(3, 1.24, 1.05, 0, 2.72, 10.35, T.negro); cx(3.02, 1, 0.42, 0, 2.72, 10.1, null, vidro);                                                       // porta e xanela do maquinista
    cx(2.62, 1.72, 0.1, 0, 2.72, F, T.negro); for (const x of [-0.63, 0.63]) cx(1.18, 1.04, 0.06, x, 2.82, F + 0.04, null, vidro);                   // luneta partida
    for (const x of [-0.5, 0.75]) { const q = boxGeo(0.035, 0.85, 0.04); q.rotateZ(0.35); q.translate(x, 2.9, F + 0.1); corpo.push(colorize(q, '#1c1e20')); }
    cx(0.62, 0.3, 0.12, 0, 3.8, F, T.negro); for (const x of [-0.98, 0.98]) cx(0.4, 0.24, 0.1, x, 3.66, F, T.negro);
    for (const x of [-0.14, 0.14]) cx(0.2, 0.18, 0.05, x, 3.8, F + 0.06, null, luz); for (const x of [-1.05, 1.05]) cx(0.3, 0.2, 0.05, x, 2.02, F + 0.06, null, luz);
    for (const x of [-0.98, 0.98]) { cx(0.92, 0.6, 0.62, x, 1.04, F + 0.08, T.gris); cx(0.62, 0.3, 0.06, x, 1.08, F + 0.41, '#17191b'); }             // topes
    cx(1, 0.34, 0.5, 0, 0.86, F, T.ferro); cx(0.34, 0.3, 0.75, 0, 1.02, F + 0.35, '#1b1c1e'); cx(0.44, 0.4, 0.14, 0, 1.02, F + 0.72, '#4a4c4e'); for (const x of [-0.36, 0.34]) cx(0.05, 0.5, 0.05, x, 0.9, F + 0.34, x > 0 ? '#a3332a' : '#141516');
    for (const x of [-1.6, 1.6]) cx(0.16, 0.42, 0.22, x, 2.75, F - 0.5, T.laranxa);                                                                  // retrovisores
    const rot = (w, h, i, ry, x, y, z) => { const q = new THREE.PlaneGeometry(w, h), u = q.attributes.uv; for (let k = 0; k < u.count; k++) u.setY(k, 1 - (i * 44 + (1 - u.getY(k)) * 40) / 128); q.rotateY(ry); q.translate(x, y, z); letra.push(q); };
    rot(0.95, 0.15, 0, 0, 0, 3.48, F + 0.07); rot(1.1, 0.18, 2, 0, 0, 2.05, F + 0.07); for (const s of [-1, 1]) rot(1.9, 0.3, 1, s * Math.PI / 2, s * 1.462, 1.86, 7.6);
    // a fronte vai algo deitada cara atrás
    [corpo, vidro, letra, luz].forEach((l, i) => { for (const q of l.slice(orix[i])) { const p = q.attributes.position; for (let k = 0; k < p.count; k++) if (p.getZ(k) > 11.5 && p.getY(k) > 1.8) p.setZ(k, p.getZ(k) - (p.getY(k) - 1.8) * 0.13); q.computeVertexNormals(); } });
  }
  const malla = (l, m, sombra) => { if (!l.length) return null; const o = new THREE.Mesh(mergeGeos(l), m); o.castShadow = !!sombra; o.receiveShadow = !!sombra; g.add(o); return o; };
  malla(corpo, mat.corpo, true); malla(vidro, mat.vidro); malla(letra, mat.letra); g.luz = malla(luz, VMAT.head); return g;
}

/* monta os tres coches en `tren.g`: +z é sempre a cabeza */
function trenMonta(tren) {
  const mat = { corpo: std({ vertexColors: true, roughness: 0.5, metalness: 0.12 }), vidro: nightMat(std({ color: 0x0d1318, emissive: 0xffdfae, emissiveIntensity: 0, roughness: 0.08, metalness: 0.2 }), 0, 0.75), letra: std({ map: trenRotulos(), roughness: 0.6 }) };
  tren.cars = TREN.coches; tren.carL = TREN.L; tren.len = TREN.coches * TREN.paso + 1;
  tren.coches = [1, 0, -1].map(k => { const c = trenCoche(mat, k !== 0, k === 0), p = new THREE.Group(); if (k < 0) { c.rotation.y = Math.PI; if (c.luz) c.luz.material = VMAT.tailOn; } p.add(c); p.k = k; tren.g.add(p); return p; });
}
/* cada coche apoia os seus dous bogies na vía */
function trenDobra(t) {
  const c = Math.cos(t.yaw), s = Math.sin(t.yaw);
  for (const p of t.coches) { const m = t.s + t.dir * p.k * TREN.paso, a = t.at(m - t.dir * 8.4), b = t.at(m + t.dir * 8.4), x = (a.x + b.x) / 2 - t.g.position.x, z = (a.z + b.z) / 2 - t.g.position.z; p.position.set(x * c - z * s, 0, x * s + z * c); p.rotation.y = Math.atan2(b.x - a.x, b.z - a.z) - t.yaw; }
}
