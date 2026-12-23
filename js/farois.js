'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · farois ao ceo
   Desde que remata a historia, cada noite a xente xúntase na
   explanada da Torre da Homenaxe, prende farois de luz e sóltaos.
   O voo calcúlao a tarxeta gráfica a partir da hora en que se soltou
   cada un, así que non custa case nada, e vense dende toda a vila.
   Antes do epílogo non hai ningún: son a sorpresa do final.
   ========================================================== */
const FAROIS = {
  vida: 115,                       // segundos no aire
  prende: 7,                       // canto tardan en incharse nas mans
  vento: [-1.45, 0.8],            // metros por segundo: cara ao río e ao centro
  zona: [145.5, 75.5, 164.5, 97],  // x0, z0, x1, z1 do céspede liso da explanada
  centro: [155, 91.5],             // onde se xuntan a Xacia e os veciños na festa: queda libre
  grupos: { low: 9, med: 14, high: 20 }, miran: { low: 5, med: 10, high: 22 }, ceo: { low: 180, med: 300, high: 560 },
  G: [], fachos: [[146.5, 77.5], [146.8, 96], [163.6, 96.3], [163.2, 77.8]], sostén: false, on: false, U: { uT: { value: 0 }, uVento: { value: new THREE.Vector2() }, uNeb: { value: 0 }, uAlto: { value: 400 } }, i: 0, xuntos: 0, noite: 0, dito: false,
};
const FAR_VOO = `
attribute vec3 aOrixe; attribute vec4 aVoo;   // aVoo: hora de soltar, azar, tamaño, 1 nas mans de alguén ou 2 se só se ve xa no aire
uniform float uT, uVida, uAlto, uEsp; uniform vec2 uVento; varying float vLuz; varying float vAz;
vec3 farVoo(out float esc, out float abre){
  float a = uT - aVoo.x, s = aVoo.y, v = max(a, 0.);
  float sobe = (1.25 + s * .55) * (v - 1.5 * (1. - exp(-v / 1.5)));
  float ar = smoothstep(2., 45., sobe) * .85 + .15 * smoothstep(0., 2., sobe);
  vec3 p = aOrixe + vec3(0., sobe, 0.);
  p.xz += uVento * v * ar * (.75 + .5 * fract(s * 7.3));
  p.x += (sin(v * .31 + s * 40.) - sin(s * 40.)) * 1.6 * ar + (fract(s * 13.7) - .5) * v * .75 * ar;
  p.z += (sin(v * .27 + s * 71.) - sin(s * 71.)) * 1.6 * ar + (fract(s * 29.1) - .5) * v * .75 * ar;
  abre = smoothstep(-7., -2., a);
  float pisca = .9 + .1 * sin(uT * (7. + s * 5.) + s * 90.) * sin(uT * 3.1 + s * 20.);
  float usa = aVoo.w > 1.5 ? smoothstep(3., 10., sobe) : aVoo.w;
  vLuz = usa * smoothstep(-6.5, -2.5, a) * (1. - smoothstep(uVida - 5., uVida - .5, a)) * pisca; vAz = s;
  esc = usa * aVoo.z * step(-7., a) * (1. - smoothstep(uVida - 14., uVida, a));     // son de luz: esváense no aire e non cae nada
  return p;
}`;
/* Os reflexos na auga: pintar só onde está a lámina do Cabe */
const noEspello = () => ({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc });
function espelloAltura() { const q = riverNear(camera.position.x, camera.position.z); return 2 * (XA_AUGA + relH(q.px, q.pz)); }
const espelloSeVe = () => !CAM.baixo && riverDist(camera.position.x, camera.position.z) < 130;
function initFarois(scene) {
  const F = FAROIS, vello = _rng; _rng = mulberry32(2412);       // azar propio: o resto da vila non cambia
  const nG = F.grupos[Q], cap = F.cap = F.ceo[Q];
  F.U.uVento.value.set(...F.vento); F.U.uVida = { value: F.vida };
  // faroliño: saco de luz aberto por abaixo, algo máis ancho arriba
  const perfil = [[0.27, -0.52], [0.32, -0.34], [0.355, -0.05], [0.365, 0.18], [0.34, 0.36], [0.24, 0.47], [0.02, 0.5]].map(p => new THREE.Vector2(...p));
  const corpo = new THREE.LatheGeometry(perfil, Q === 'low' ? 8 : 12), plano = new THREE.PlaneGeometry(1, 1);
  F.orixe = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); F.voo = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4);
  for (const a of [F.orixe, F.voo]) a.setUsage(THREE.DynamicDrawUsage);
  F.U.uEsp = { value: 0 }; F.UR = { ...F.U, uEsp: { value: 0 } };
  const malla = (geo, vert, frag, op, U = F.U) => {
    const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; for (const k of ['position', 'uv', 'normal']) g.setAttribute(k, geo.attributes[k]); g.setAttribute('aOrixe', F.orixe); g.setAttribute('aVoo', F.voo); g.instanceCount = cap;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: FAR_VOO + vert, fragmentShader: frag, ...op })); m.frustumCulled = false; m.visible = false; scene.add(m); return m;
  };
  Object.assign(MAT.rio, { stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp });
  F.corpo = malla(corpo, `
varying vec2 vUv2; varying float vBorde; varying float vLonxe;
void main(){ float esc, abre; vec3 c = farVoo(esc, abre); float d = distance(cameraPosition, c);
  esc *= clamp(d * .0115, 1., 7.);                                     // de lonxe non baixa duns poucos píxeles
  vec3 q = position; q.xz *= mix(.45, 1., abre); q.y *= mix(.3, 1., abre);
  float g = uT * .25 * (vAz - .5) + vAz * 30., cg = cos(g), sg = sin(g); q.xz = mat2(cg, -sg, sg, cg) * q.xz; float t = sin(uT * .9 + vAz * 50.) * .1; q.x += q.y * t;
  vec4 mv = viewMatrix * vec4(c + q * esc, 1.); vec3 n = normalize(mat3(viewMatrix) * vec3(mat2(cg, -sg, sg, cg) * normal.xz, normal.y).xzy);
  vBorde = abs(dot(n, normalize(mv.xyz))); vUv2 = uv; vLonxe = d; gl_Position = projectionMatrix * mv; }`, `
uniform float uNeb; varying float vLuz, vAz, vBorde, vLonxe; varying vec2 vUv2;
void main(){ if (vLuz <= .001 && vLonxe > 30.) discard; float h = vUv2.y;
  float ambar = fract(vAz * 17.); ambar *= ambar;                       // uns de cor crema e outros máis ámbar
  vec3 papel = mix(mix(vec3(.98, .58, .24), vec3(1.0, .43, .10), ambar), mix(vec3(.82, .32, .10), vec3(.70, .16, .025), ambar), smoothstep(.1, 1., h));
  float lapa = exp(-h * 3.2), costela = .93 + .07 * cos(vUv2.x * 50.27);
  vec3 col = papel * (.5 + .85 * lapa) * costela * (.72 + .28 * vBorde) + vec3(1., .72, .3) * lapa * lapa * .7;
  if (!gl_FrontFacing) col = mix(col, vec3(1.6, 1.05, .45), .6);        // polo oco de abaixo vese a lapa
  col = mix(vec3(.05, .035, .03), col, vLuz);
  gl_FragColor = vec4(mix(col, vec3(.09, .075, .08), clamp(uNeb * vLonxe * .004, 0., .85)), 1.);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}`, { side: THREE.DoubleSide });
  F.halo = malla(plano, `
varying vec2 vUv2;
void main(){ float esc, abre; vec3 c = farVoo(esc, abre); float d = distance(cameraPosition, c); esc *= clamp(d * .0115, 1., 7.);
  vec4 mv = viewMatrix * vec4(c - vec3(0., .1 * esc, 0.), 1.); mv.xy += position.xy * esc * 4.2; vUv2 = uv * 2. - 1.; gl_Position = projectionMatrix * mv; }`, `
uniform float uNeb; varying float vLuz, vAz; varying vec2 vUv2;
void main(){ float r = length(vUv2); if (r > 1. || vLuz < .01) discard; float b = pow(1. - r, 2.6) * (.3 + uNeb * .25) * vLuz; gl_FragColor = vec4(vec3(1., .42, .1) * b, 1.); }`, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  F.halo.renderOrder = 3;
  // o mesmo farol reflectido no Cabe: só se pinta onde hai auga (a auga deixa unha marca no estarcido) e a corrente estírao
  F.espello = malla(plano, `
varying vec2 vUv2; varying float vD;
void main(){ float esc, abre; vec3 c = farVoo(esc, abre); c.y = uEsp - c.y; vD = distance(cameraPosition, c); esc *= clamp(vD * .0115, 1., 7.);
  vec4 mv = viewMatrix * vec4(c, 1.); mv.xy += position.xy * esc * vec2(1.7, 7.5); mv.x += sin(uT * 2.3 + vAz * 60. + position.y * 9.) * esc * .3; vUv2 = uv * 2. - 1.; gl_Position = projectionMatrix * mv; }`, `
uniform float uT; varying float vLuz, vAz, vD; varying vec2 vUv2;
void main(){ float r = length(vUv2); if (r > 1. || vLuz < .01) discard; float ondas = .55 + .45 * sin(gl_FragCoord.y * .55 + uT * 5. + vAz * 30. + sin(gl_FragCoord.x * .2 + uT * 2.));
  gl_FragColor = vec4(vec3(1., .5, .16) * pow(1. - r, 1.6) * .75 * ondas * vLuz, 1.); }`, noEspello(), F.UR);
  F.espello.renderOrder = 4;
  // xente: malla propia, que só existe de noite e preto
  const [x0, z0, x1, z1] = F.zona, E = G.castleGate, sitios = [];
  for (let k = 0; k < 1600 && sitios.length < nG + F.miran[Q]; k++) {
    const x = RR(x0, x1), z = RR(z0, z1), y = groundH(x, z), sep = sitios.length < nG ? 3 : 1.5;
    if (Math.hypot(x - F.centro[0], z - F.centro[1]) < 6 || (z > F.centro[1] && Math.abs(x - F.centro[0]) < 3.5) || !vLibre(x, z, y) || Math.abs(groundH(x + 1, z) - y) > 0.25 || Math.abs(groundH(x, z + 1) - y) > 0.25 || sitios.some(s => Math.hypot(s.x - x, s.z - z) < sep) || [0, 1, 2, 3].some(a => !vLibre(x + Math.sin(a * 1.57) * 0.9, z + Math.cos(a * 1.57) * 0.9, y))) continue;
    sitios.push({ x, y, z });
  }
  const C = F.xente = new Crowd(scene, nG * 2 + F.miran[Q]), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  C.meshes.torso.material.emissive.set(0xff6a1e); C.meshes.torso.material.emissiveIntensity = 0.05;     // a luz dos farois na roupa
  sitios.forEach((s, i) => {
    const g = { ...s, solta: i < nG, a: RR(0, 6.28), st: 'espera', t: RR(0, 9), L: [], chega: RR(0, 1), y: s.y }, n = !g.solta ? 1 : R() < 0.72 ? 2 : 1, neno = n === 2 && R() < 0.4;
    for (let k = 0; k < n; k++) {
      const p = C.add({ state: 'farol', immune: true }); if (!p) break; const a = g.a + k * Math.PI;
      if (neno && k) { p.scale *= 0.68; } p.r = g.solta ? 0.62 : 0; p.sx = s.x + Math.sin(a) * p.r; p.sz = s.z + Math.cos(a) * p.r; p.syaw = g.solta ? a + Math.PI : Math.atan2(cx - s.x, cz - s.z) + RR(-0.5, 0.5); p.x = p.sx; p.z = p.sz; p.yaw = p.syaw; g.L.push(p);
    }
    if (g.L.length) F.G.push(g);
  });
  F.luces = F.fachos.map(([x, z]) => ({ x, y: groundH(x, z) + 2.3, z }));
  farFachos(scene); _rng = vello; faroisVer(false);
}
/* fachos cravados na herba, coa lapa que baila */
function farFachos(scene) {
  const F = FAROIS, P = [], C = [], H = [], I = [];
  F.paus = new THREE.Mesh(mergeGeos(F.fachos.map(([x, z]) => { const y = groundH(x, z), a = new THREE.CylinderGeometry(0.035, 0.03, 1.7, 6), b = new THREE.CylinderGeometry(0.1, 0.05, 0.22, 7); a.translate(x, y + 0.85, z); b.translate(x, y + 1.75, z); return mergeGeos([a, b]); })), std({ color: 0x4a3222, roughness: 0.95 }));
  F.fachos.forEach(([x, z], i) => { const y = groundH(x, z) + 1.8 + relH(x, z); for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(x, y, z); C.push(a, b); H.push(i * 1.7); } const o = i * 4; I.push(o, o + 1, o + 2, o, o + 2, o + 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 2)); g.setAttribute('aH', new THREE.Float32BufferAttribute(H, 1)); g.setIndex(I);
  F.lapas = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: F.U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `attribute vec2 aC; attribute float aH; varying vec2 vC; varying float vH; void main(){ vC = aC; vH = aH; vec4 mv = viewMatrix * vec4(position, 1.); mv.xy += vec2(aC.x * .42, aC.y * 1.15 - .18); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uT; varying vec2 vC; varying float vH; void main(){ float y = vC.y, t = uT * 6. + vH * 9.; float x = vC.x + (sin(y * 7. - t) * .22 + sin(y * 13. - t * 1.7) * .1) * y; float a = mix(.5, .02, smoothstep(.12, .95, y)) * smoothstep(0., .16, y);
      float l = smoothstep(a, a * .25, abs(x)), h = exp(-dot(vec2(vC.x, (y - .35) * 1.6), vec2(vC.x, (y - .35) * 1.6)) * 5.) * .28; vec3 c = mix(vec3(1., .28, .04), vec3(1., .82, .4), l * (1. - y)); gl_FragColor = vec4(c * l * 1.1 + vec3(1., .4, .1) * h * smoothstep(1., .6, max(abs(vC.x), y)) * smoothstep(0., .1, y), 1.); }` }));
  F.lapas.frustumCulled = F.paus.frustumCulled = false; F.lapas.renderOrder = 3; scene.add(F.paus, F.lapas);
}
function faroisVer(v) { const F = FAROIS; for (const k in F.xente.meshes) F.xente.meshes[k].visible = v; F.paus.visible = F.lapas.visible = v; }
/* enche o ceo coma se levasen tempo soltándoos: `dende` e `ata`, segundos que levan no aire */
function faroisCeo(n, dende, ata) {
  const [x0, z0, x1, z1] = FAROIS.zona; for (let k = 0; k < n; k++) { const x = lerp(x0, x1, Math.random()), z = lerp(z0, z1, Math.random()); farolNovo(x, groundH(x, z) + 1.6, z, G.t - lerp(dende, ata, Math.random()), 2); }
}
/* farois que xa van polo aire sobre a vila (só na escena final): caixa x0..x1, z0..z1 e alturas y0..y1 */
function faroisCampo(n, x0, x1, z0, z1, y0, y1) {
  for (let k = 0; k < n; k++) { const x = lerp(x0, x1, Math.random()), z = lerp(z0, z1, Math.random()), v = 8 + Math.random() * 50; farolNovo(x + v * 1.2, lerp(y0, y1, Math.random()) - v * 1.4, z - v * 0.65, G.t - v); }
}
/* deixa o ceo baleiro e a xente por chegar, para empezar a escena de cero */
function faroisCero() {
  const F = FAROIS; for (let i = 0; i < F.cap; i++) F.voo.setW(i, 0); F.voo.needsUpdate = true; if (F.on) { const L = new Set(F.luces); G.cardealLights = G.cardealLights.filter(l => !L.has(l)); } F.on = false; F.fin = F.noite = 0;
}
/* na festa soltan todos á vez, cada un entre `a` e `b` segundos despois */
function faroisTodos(a, b) { for (const g of FAROIS.G) if (g.solta && (g.st === 'espera' || g.st === 'prende')) { if (g.st === 'espera') { g.st = 'prende'; g.t = a + Math.random() * (b - a); farGrupo(g); } } }
/* reserva un farol nas mans do grupo; sóltase en t0 */
function farolNovo(x, y, z, t0, clase = 1, tam = 0) {
  const F = FAROIS, i = F.i; F.i = (i + 1) % F.cap;
  F.orixe.setXYZ(i, x, y + relH(x, z), z); F.voo.setXYZW(i, t0, Math.random(), tam || (clase === 1 ? 0.7 : 0.85) + Math.random() * 0.25, clase); F.orixe.needsUpdate = F.voo.needsUpdate = true; return i;
}
/* o farol que lle toca a un grupo de xente, entre as mans */
function farGrupo(g) { g.y0 = g.y + (g.L.length > 1 ? 1.42 : 1.5); const p = g.L[0], s = Math.sin(p.syaw), c = Math.cos(p.syaw), un = g.L.length === 1; farolNovo(un ? p.sx + s * 0.5 : g.x, g.y0, un ? p.sz + c * 0.5 : g.z, G.t + g.t); }
const FAR_BRAZOS = { baixo: [0.05, 0.1, 0.2], ten: [-0.95, 0.1, 0.65], ergue: [-2.35, 0.12, 0.3], sinala: [-2.0, 0.05, 0.1] };
function farBrazos(p, d, e, dt) { const A = p.arms || (p.arms = [0, 0, 0.15, 0, 0, 0.15]), k = 1 - Math.exp(-dt * 5), a = FAR_BRAZOS[d], b = FAR_BRAZOS[e]; for (let i = 0; i < 3; i++) { A[i] += ((i === 1 ? -a[i] : a[i]) - A[i]) * k; A[3 + i] += (b[i] - A[3 + i]) * k; } }
function updateFarois(dt) {
  const F = FAROIS; if (!F.xente) return;
  const U = F.U; U.uT.value = G.t; U.uNeb.value = TEMPO.neb;
  const E = EPI.on, quer = E ? EPI.xente : festaFeita() && G.night > 0.5 && TEMPO.chu < 0.3, antes = F.noite; F.noite = G.night;
  if (quer && !F.on) {
    F.on = true; F.xuntos = G.t + 26; G.cardealLights = (G.cardealLights || []).concat(F.luces);
    const salto = E ? EPI.salto : G.night - antes > 0.2 || antes === 0 && G.night > 0.9;                    // cambiou a hora de golpe: o ceo xa ten farois
    F.G.forEach(g => { g.st = salto ? 'espera' : 'vén'; g.t = salto ? vRnd(0, 9) : g.chega * 14; for (const p of g.L) { p.visible = salto; if (salto) { p.x = p.sx; p.z = p.sz; p.yaw = p.syaw; } } });
    if (salto && !E) faroisCeo(F.cap * 0.7 | 0, 0, F.vida); F.gota = 0;
    F.fin = 1e9;
  } else if (!quer && F.on) { F.on = false; F.fin = G.t + F.vida; const L = new Set(F.luces); G.cardealLights = G.cardealLights.filter(l => !L.has(l)); for (const g of F.G) if (g.st !== 'fóra') { g.st = 'marcha'; g.t = g.chega * 8; } }
  const vivos = F.on || G.t < (F.fin || 0); F.corpo.visible = F.halo.visible = vivos && !CAM.baixo; F.espello.visible = vivos && espelloSeVe(); if (F.espello.visible) F.UR.uEsp.value = espelloAltura();
  torreLuz(dt, quer);
  if (!vivos) { if (F.vese) { F.vese = false; faroisVer(false); } return; }
  const cam = camera.position, preto = Math.hypot(cam.x - F.G[0].x, cam.z - F.G[0].z) < 260 && !CAM.baixo; if (preto !== F.vese) { F.vese = preto; faroisVer(preto); }
  const segura = E && !EPI.solta;                                                            // no epílogo agardan pola Xacia
  if (F.on && !segura && F.xente && (F.gota -= dt) < 0) { const v = E ? EPI.solta : 1; F.gota = F.vida / (F.cap * 0.62) / v * (0.6 + Math.random() * 0.8); faroisCeo(1, 0, 0); }     // os dos que non se ven, entre a multitude
  if (F.on && !E && !F.dito && G.started && !G.dialog && !ESC.on && G.night > 0.6) { F.dito = true; toast('Na Torre da Homenaxe están soltando farois', 5); }
  if (G.t > F.xuntos) F.xuntos += 75;                                                        // de cando en vez, todos á vez
  for (const g of F.G) {
    g.t -= dt; let d = 'baixo', e = 'baixo', nod = 0;
    if (g.st === 'vén' || g.st === 'marcha') {
      if (g.t > 0) { if (g.st === 'vén') { continue; } } else {
        let falta = false; const E = G.castleGate;
        for (const p of g.L) {
          const vai = g.st === 'marcha', tx = vai ? E.x : p.sx, tz = vai ? E.z : p.sz; if (!p.visible && !vai) { p.visible = true; p.x = E.x + vRnd(-1, 1); p.z = E.z + vRnd(-1, 1); }
          const dx = tx - p.x, dz = tz - p.z, l = Math.hypot(dx, dz), v = 1.5 * dt; if (l > (vai ? 2 : 0.1) && p.visible) { falta = true; const q = Math.min(1, v / l); p.x += dx * q; p.z += dz * q; p.yaw = Math.atan2(dx, dz); p.walk = lerp(p.walk, 1, Math.min(1, dt * 6)); p.phase += dt * 5.2; } else { p.walk = 0; if (vai) p.visible = false; else p.yaw = p.syaw; }
        }
        if (!falta) { g.st = g.st === 'vén' ? 'espera' : 'fóra'; g.t = vRnd(1, 6); }
      }
    } else if (!g.solta) { const m = (G.t * 0.06 + g.a) % 1; nod = -0.38; if (m > 0.75) e = 'sinala'; else if (m > 0.5) nod = -0.15; }
    else if (g.st === 'espera') {
      const falta = F.xuntos - G.t; if (segura) { nod = -0.1; } else if (g.t <= 0 && F.on && (falta > F.prende + 9 || falta < F.prende)) { g.st = 'prende'; g.xunto = false; g.t = F.prende; }
      else if (!segura && F.on && falta >= F.prende && falta < F.prende + 0.6 && !g.xunto) { g.st = 'prende'; g.xunto = true; g.t = falta + Math.random() * 1.4; }
      if (g.st === 'prende') farGrupo(g);
    } else if (g.st === 'prende') { d = e = 'ten'; if (g.t <= 0) { g.st = 'mira'; g.t = vRnd(5, 9); } }
    else if (g.st === 'mira') { if (g.t > 4.2) d = e = 'ergue'; else if (g.a > 3) e = 'sinala'; nod = -0.5; if (g.t <= 0) { g.st = 'espera'; g.t = vRnd(1, 5); } }
    if (preto) for (const p of g.L) { if (p.walk > 0.05) { p.arms = null; p.nod = 0; } else { farBrazos(p, d, e, dt); p.nod = lerp(p.nod || 0, nod, Math.min(1, dt * 3)); } p.y = groundH(p.x, p.z); }
  }
  if (preto) { for (const p of F.xente.peds) F.xente.pose(p); F.xente.flush(); }
}

/* a torre, iluminada de lila mentres dura a festa */
function torreLuz(dt, si) {
  const F = FAROIS; if (!G.torreMats) return; F.lila = lerp(F.lila || 0, si ? 1 : 0, Math.min(1, dt * 0.8)); const n = F.lila * G.night; if (Math.abs(n - (F.lilaN || 0)) < 0.002) return; F.lilaN = n;
  for (const m of G.torreMats) m.color.setRGB(1 + 1.1 * n, 1 + 0.6 * n, 1 + 4.2 * n);
}
