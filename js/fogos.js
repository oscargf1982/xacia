'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · fogos de artificio
   Saen da fonte do Parque dos Condes e vense dende San Vicente.
   Pensados para que os poida ver calquera: cada palmeira acende
   amodo, nunca se ilumina a pantalla enteira e non hai máis dunha
   ou dúas por segundo (o límite para non molestar a quen é
   sensible á luz é de tres).
   ========================================================== */
const FOGOS = { L: [], cola: [], sube: 1.9, son: 1, resta: 25, serie: 0 };
const FOG_COR = { auga: [0x7ff0ff, 0x1c8fd0], ouro: [0xffe2a0, 0xe8761c], lila: [0xe6b8ff, 0x7a3fd0], lua: [0xfff6e4, 0xc8a878], herba: [0xc8ffb0, 0x2c9a6a], rosa: [0xffc2d8, 0xc04a8c] };
const FOG_TIPO = { bola: 0, salgueiro: 1, aro: 2, fonte: 3 };
const FOG_VOO = `
attribute vec3 aDir; attribute vec3 aX;   // aX: eco da estela, azar, azar
uniform float uA, uSube, uTipo, uForza, uAlto, uPx, uEsp; uniform vec3 uO, uChan, uC1, uC2; varying vec4 vC;
void main(){
  float a = uA - aX.x * .075, b = a - uSube; vec3 p; float luz, tam = 1.; vec3 c = uC1;
  if (uTipo > 2.5) {                                                    // surtidor de chispas á beira da auga
    float v = 1.7, f = fract(uA / v + aX.y) * v - aX.x * .03; vec3 d = aDir * vec3(4.2, 0., 4.2); d.y = 17. + 5. * aX.z; f = max(f, 0.);
    p = uChan + d * f - vec3(0., 6.6 * f * f, 0.); luz = smoothstep(0., .5, uA) * smoothstep(uAlto, uAlto - 1.5, uA) * (1. - f / v) * (1. - aX.x * .28); c = mix(uC1, uC2, f / v); tam = .55;
  } else if (b < 0.) {                                                  // o foguete sobe cunha estela curta
    float k = clamp((a - aX.y * .32) / uSube, 0., 1.); p = mix(uChan, uO, 1. - (1. - k) * (1. - k)); p.xz += (vec2(aX.z, fract(aX.z * 7.)) - .5) * .8 * aX.y;
    luz = step(aX.z, .12) * (1. - aX.y) * smoothstep(0., .3, a) * .7; c = vec3(1., .78, .45); tam = .6;
  } else {
    float pesa = uTipo > .5 && uTipo < 1.5 ? 1. : 0., vida = mix(2.7, 4.6, pesa) * (.8 + .2 * aX.y), k = mix(1.5, 1.05, pesa);
    float r = (1. - exp(-k * b)) / k; vec3 d = aDir; if (uTipo > 1.5) { d = normalize(vec3(aDir.x, aDir.y * .06, aDir.z)); d = vec3(d.x * .92, d.y + d.z * .8, d.z * .55 + d.x * .25); } else d *= .82 + .18 * aX.z;
    p = uO + d * uForza * r - vec3(0., mix(1.7, 3.1, pesa) * b * b, 0.);
    float f = b / vida; luz = smoothstep(0., .28, b) * (1. - smoothstep(.45, 1., f)) * (1. - aX.x * .24); c = mix(uC1, uC2, smoothstep(.1, .7, f));
    luz *= 1. - .35 * smoothstep(.5, .9, f) * (.5 + .5 * sin(uA * (9. + 5. * aX.y) + aX.z * 50.));
  }
  if (uEsp != 0.) p.y = uEsp - p.y;
  vec4 mv = viewMatrix * vec4(p, 1.); vC = vec4(c, luz); gl_Position = projectionMatrix * mv; gl_PointSize = luz < .01 ? 0. : clamp(uPx * 2.5 * tam / -mv.z, 1.8, uPx * .014);
  if (uEsp != 0.) { gl_PointSize *= 1.8; gl_Position.x += sin(uA * 3. + p.y * .35) * .004 * gl_Position.w; }
}`;
const FOG_COLOR = `varying vec4 vC; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1. || vC.a < .01) discard; float n = 1. - r; gl_FragColor = vec4(vC.rgb * vC.a * (n * .9 + n * n * n * 1.1), 1.); }`;
function initFogos(scene) {
  const F = FOGOS, n = { low: 70, med: 110, high: 170 }[Q], ecos = Q === 'low' ? 3 : 4, az = mulberry32(1593), D = [], X = [], c = G.parkCenter;
  for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996, u = az(), v = az(); for (let e = 0; e < ecos; e++) { D.push(Math.cos(a) * r, y, Math.sin(a) * r); X.push(e, u, v); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(D, 3)); g.setAttribute('aDir', g.attributes.position); g.setAttribute('aX', new THREE.Float32BufferAttribute(X, 3));
  F.chan = [c.x, groundH(c.x, c.z) + 1.5 + relH(c.x, c.z), c.z]; F.px = { value: 600 };
  for (let i = 0; i < 9; i++) {
    const U = { uA: { value: 99 }, uSube: { value: F.sube }, uTipo: { value: 0 }, uForza: { value: 40 }, uAlto: { value: 10 }, uPx: F.px, uEsp: { value: 0 }, uO: { value: new THREE.Vector3() }, uChan: { value: new THREE.Vector3(...F.chan) }, uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() } }, UR = { ...U, uEsp: { value: 1 } };
    const fai = (u, op) => { const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: FOG_VOO, fragmentShader: FOG_COLOR, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, ...op })); m.frustumCulled = false; m.visible = false; scene.add(m); return m; };
    const m = fai(U, {}), e = fai(UR, noEspello()); m.renderOrder = 3; e.renderOrder = 4; F.L.push({ m, e, U, UR, t0: -99, dura: 0, soou: true });
  }
}
/* un fogo: tipo, onde estoura respecto da fonte e a que altura, cor e tamaño. Se están todos ocupados, non sae ningún máis */
function fogo(tipo, dx, alto, cor, forza = 1, dz = 0) {
  const F = FOGOS, o = F.L.find(q => G.t > q.t0 + q.dura); if (!o) return false; const [a, b] = FOG_COR[cor], f = tipo === 'fonte';
  o.t0 = G.t; o.dura = f ? alto : F.sube + (tipo === 'salgueiro' ? 4.6 : 2.8); o.soou = f; o.U.uTipo.value = FOG_TIPO[tipo]; o.U.uAlto.value = alto; o.U.uForza.value = { bola: 76, salgueiro: 60, aro: 70, fonte: 0 }[tipo] * forza;
  o.U.uO.value.set(F.chan[0] + dx, F.chan[1] + alto, F.chan[2] + dz); o.U.uC1.value.setHex(a); o.U.uC2.value.setHex(b); return true;
}
/* programa: [segundo, ...fogo] a partir de agora */
function fogosPrograma(P) { FOGOS.cola = P.map(([t, ...q]) => [G.t + t, q]).sort((a, b) => a[0] - b[0]); }
function fogosPara() { FOGOS.cola = []; for (const o of FOGOS.L) o.t0 = -99; }
/* serie de cada noite: algo máis dun minuto, tranquila */
function fogosSerie(n) {
  const P = [[0, 'fonte', 0, 9, 'ouro']], T = ['bola', 'salgueiro', 'bola', 'aro'], C = Object.keys(FOG_COR); let t = 1.5;
  for (let i = 0; i < n; i++) { P.push([t, T[Math.random() * 4 | 0], (Math.random() - 0.5) * 90, 85 + Math.random() * 45, C[(i + (Math.random() * 2 | 0)) % C.length], 0.8 + Math.random() * 0.3, (Math.random() - 0.5) * 60]); t += 1.6 + Math.random() * 2.2; }
  return P;
}
function updateFogos(dt) {
  const F = FOGOS; if (!F.L.length) return;
  if (!EPI.on && festaFeita() && G.night > 0.9 && TEMPO.chu < 0.3 && !F.cola.length && (F.resta -= dt) < 0) { F.resta = 110; fogosPrograma(fogosSerie(22)); }
  if (!EPI.on && !ZAM.on && F.cola.length && G.night < 0.5) F.cola = [];
  while (F.cola.length && F.cola[0][0] <= G.t) fogo(...F.cola.shift()[1]);
  F.px.value = renderer.domElement.height * 0.9; const esp = espelloSeVe(), alt = esp ? espelloAltura() : 0;
  for (const o of F.L) {
    const a = G.t - o.t0, v = a >= 0 && a < o.dura && !CAM.baixo; o.m.visible = v; o.e.visible = v && esp; if (!v) continue; o.U.uA.value = a; o.UR.uEsp.value = alt;
    if (!o.soou) { const p = o.U.uO.value, d = Math.hypot(camera.position.x - p.x, camera.position.y - p.y, camera.position.z - p.z); if (a > F.sube + Math.min(1.8, d / 340)) { o.soou = true; const k = clamp(1.15 - d / 900, 0.12, 1) * F.son; G.sfx.voz('fogo', null, k); if (o.U.uTipo.value === 1) G.sfx.voz('chispas', null, k); } }     // o son chega despois, coma de verdade
  }
}
