'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · cantería
   A pedra da torre do castelo e da Ponte Vella: fiadas de altura desigual,
   perpiaños de tamaños distintos co canto gastado, xuntas de argamasa,
   liques, e manchas grandes de pátina para que o debuxo non se repita.
   Unha soa textura (4 × 4 m) para as dúas obras; azar propio, sen tocar o da vila.
   ========================================================== */
const CANT_LADO = 4, CANT_MEDIA = '.59, .52, .42';      // metros que cobre a textura e cor media da pedra (en lineal)
const CANT = { pedras: [] };                 // {u0, v0, u1, v1, f}: cada perpiaño, para vestir con el unha peza solta
function cantariaTex() {
  if (TEX.cantaria) return;
  const S = appMode() ? 512 : 1024, E = S / CANT_LADO, az = mulberry32(4127), rr = (a, b) => a + (b - a) * az();
  const c = cnv(S, S), x = c.getContext('2d', { willReadFrequently: true }), hc = cnv(S, S), y = hc.getContext('2d');     // c lese ao final
  x.fillStyle = '#8f8672'; x.fillRect(0, 0, S, S); y.fillStyle = '#000'; y.fillRect(0, 0, S, S);
  const TON = [[206, 194, 172], [198, 188, 170], [212, 196, 166], [190, 182, 168], [204, 186, 156], [184, 172, 150], [216, 204, 184]];
  // contorno a man: catro lados que non van dereitos de todo e esquinas comestas
  const forma = (q, a, b, w, h, g, r, P) => { q.beginPath(); P.forEach(([u, v], i) => { const X = a + g + u * (w - 2 * g), Y = b + g + v * (h - 2 * g), n = P[(i + 1) % P.length]; if (!i) q.moveTo(X, Y); const X2 = a + g + n[0] * (w - 2 * g), Y2 = b + g + n[1] * (h - 2 * g); q.quadraticCurveTo(X2 === X ? X : (X + X2) / 2 + n[2] * r, (Y + Y2) / 2 + n[3] * r, X2, Y2); }); q.closePath(); };
  // fiadas entre 0,3 e 0,5 m que suman xusto o lado
  const F = []; for (let i = 0; i < 10; i++) F.push(rr(0.32, 0.52)); const suma = F.reduce((a, b) => a + b, 0); let v0 = 0;
  for (const f of F) {
    const h = f / suma * S, L = []; let s = 0; while (s < CANT_LADO - 0.01) { let w = az() < 0.2 ? rr(0.34, 0.48) : rr(0.55, 1.1); if (CANT_LADO - s - w < 0.36) w = CANT_LADO - s; L.push(w); s += w; }
    let u0 = -rr(0.1, 0.7) * E;
    for (const m of L) {
      const w = m * E, t = TON[Math.floor(az() * TON.length)], k = rr(0.84, 1.08), cor = q => `rgb(${t.map(n => Math.min(255, n * k * q) | 0)})`, e = E * 0.03, ch = () => rr(0.02, 0.06), alto = 150 + az() * 70 | 0;
      const P = [[ch(), 0], [rr(0.4, 0.6), 0], [1 - ch(), 0], [1, ch() * 2], [1, 1 - ch() * 2], [1 - ch(), 1], [rr(0.4, 0.6), 1], [ch(), 1], [0, 1 - ch() * 2], [0, ch() * 2]].map(p => [...p, rr(-1, 1), rr(-1, 1)]);
      const pin = []; for (let i = 0, n = m * f * 70; i < n; i++) pin.push([az() * w, az() * h, rr(0.006, 0.03) * E, az() < 0.6, az()]);
      const bat = az() < 0.35 ? [az() * w, az() * h, rr(0.08, 0.2) * E, az()] : null, dob = az();
      for (const o of [0, S]) {      // a pedra que sae por un lado entra polo outro
        const a = u0 + o; if (a > S || a + w < 0) continue;
        for (let i = 4; i >= 0; i--) { const g = E * (0.008 + 0.011 * (4 - i)), l = alto * (1 - i * 0.16) | 0; y.fillStyle = `rgb(${l},${l},${l})`; forma(y, a, v0, w, h, g, e * 0.35, P); y.fill(); }
        x.fillStyle = cor(0.72); forma(x, a, v0, w, h, E * 0.009, e * 0.35, P); x.fill(); x.save(); forma(x, a, v0, w, h, E * 0.018, e * 0.35, P); x.clip();
        const g = x.createLinearGradient(0, v0, 0, v0 + h); g.addColorStop(0, cor(1.09)); g.addColorStop(0.3, cor(1)); g.addColorStop(0.8, cor(0.96)); g.addColorStop(1, cor(0.84)); x.fillStyle = g; x.fillRect(a, v0, w, h);
        if (bat) { x.fillStyle = bat[3] < 0.5 ? 'rgba(176,142,84,.28)' : 'rgba(222,220,204,.3)'; for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(a + bat[0] + Math.cos(i * 2.4) * bat[2] * 0.7, v0 + bat[1] + Math.sin(i * 2.4) * bat[2] * 0.7, bat[2] * (0.35 + 0.1 * (i % 4)), 0, 7); x.fill(); } }
        for (const [pu, pv, r, esc, q] of pin) { x.fillStyle = esc ? `rgba(70,56,38,${0.06 + q * 0.14})` : `rgba(255,248,230,${0.06 + q * 0.16})`; x.beginPath(); x.ellipse(a + pu, v0 + pv, r * 1.4, r, q * 6, 0, 7); x.fill(); y.fillStyle = esc ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.1)'; y.beginPath(); y.arc(a + pu, v0 + pv, r, 0, 7); y.fill(); }
        x.restore();
      }
      const p0 = u0 / S, p1 = (u0 + w) / S, b = 0.006; CANT.pedras.push({ u0: p0 + b, u1: p1 - b, v0: 1 - (v0 + h) / S + b, v1: 1 - v0 / S - b, f: w / h }); u0 += w;
    }
    v0 += h;
  }
  // gran do granito
  const im = x.getImageData(0, 0, S, S), D = im.data; for (let i = 0; i < D.length; i += 4) { const n = (az() - 0.5) * 26 + (az() < 0.05 ? -22 : 0); D[i] += n; D[i + 1] += n; D[i + 2] += n; } x.putImageData(im, 0, 0);
  TEX.cantaria = toTex(c); TEX.cantaria.nitida = appMode(); TEX.cantariaN = normalFrom(hc, 2.2);
}
/* unha peza solta (boxGeo) feita dun só perpiaño: cada cara leva unha pedra enteira da textura, cos seus cantos */
function cantariaPeza(g, w, h, d, sem) {
  const u = g.attributes.uv, az = mulberry32((sem * 7919) >>> 0), M = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  M.forEach(([a, b], f) => {
    const deitada = a >= b * 0.8, r = deitada ? a / b : b / a; let q = null, e = 9; for (let k = 0; k < 9; k++) { const p = CANT.pedras[Math.floor(az() * CANT.pedras.length)], n = Math.abs(Math.log(p.f / r)); if (n < e) { e = n; q = p; } }
    const inv = az() < 0.5; for (let i = f * 4; i < f * 4 + 4; i++) { let s = u.getX(i) > 0.5 ? 1 : 0, t = u.getY(i) > 0.5 ? 1 : 0; if (!deitada) [s, t] = [t, s]; if (inv) s = 1 - s; u.setXY(i, s ? q.u1 : q.u0, t ? q.v1 : q.v0); }
  });
  return g;
}
/* o que leva por riba toda a cantería: pátina en manchas grandes, escorregaduras e, na ponte, a faixa mollada e o brión ao pé da auga */
const cantListas = () => `#define LISTAS(p) ${appMode() ? '.5' : 'texture2D(uTrama, p).b'}\n`;      // no móbil, unha lectura menos por punto
const CANT_GLSL = `
float cantK = 1.;
{ float a = texture2D(uTrama, vCan.xz * .043 + vCan.y * vec2(.031, .052)).b, b = texture2D(uTrama, vCan.zx * .19 + vCan.y * vec2(.13, .21)).b, l = LISTAS(vec2((vCan.x + vCan.z) * .23, vCan.y * .021));
  cantK = (.66 + .5 * a + .2 * b) * (1. - .34 * smoothstep(.52, .8, l));
  diffuseColor.rgb *= cantK * mix(vec3(1.05, 1., .92), vec3(.95, 1., 1.06), smoothstep(.35, .65, a));
  #ifdef CANT_RIO
  float h = vCan.y - (${'AUGA'}) + (b - .5) * .9, br = smoothstep(1.7, .35, h) * smoothstep(.3, .62, b * .6 + a * .55);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.052, .078, .02) * (.7 + 1.1 * b), br * .72);
  // cara ao pretil a pedra vai escura e con liques brancos; nas costas dos tallamares, brión vivo
  vec3 v = vellaLombo(vCan.xz); float t = vCan.y - v.x; vec2 w = vec2(v.y + abs(v.z), vCan.y);
  float c = texture2D(uTrama, w * vec2(.21, .27)).b * .55 + LISTAS(w.yx * vec2(1.13, .97) + .3) * .45;
  diffuseColor.rgb = pow(diffuseColor.rgb, vec3(1.12)) * mix(vec3(1.), vec3(.47, .47, .46), smoothstep(-1.1, .5, t) * (.45 + .55 * a));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .42, .375), smoothstep(-.8, .9, t) * smoothstep(.5, .6, c) * .6);
  float m = smoothstep(.35, .6, vCanN) * smoothstep(5.5, 5.8, abs(v.z)) * smoothstep(-.4, -.9, t);
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.035, .055, .01), vec3(.2, .205, .022), smoothstep(.35, .65, c)), m * smoothstep(.36, .46, c + .12 * b));
  // o pretil do sur, á sombra, ten brión por riba e pola cara de dentro
  float p = smoothstep(-4.2, -4.4, v.z) * smoothstep(-.05, .25, t) * max(smoothstep(.5, .8, vCanN) * .95, smoothstep(-4.76, -4.6, v.z) * (.35 + .45 * t));
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.03, .045, .008), vec3(.17, .185, .018), smoothstep(.3, .7, c)), clamp(p * smoothstep(.25, .5, a * .5 + b * .6), 0., 1.) * .9);
  diffuseColor.rgb *= mix(1., .4, smoothstep(.5, .02, h)); cantK *= mix(1., .3, smoothstep(1.2, 0., h));
  #endif
}`;
/* o lombo da Ponte Vella para a tarxeta gráfica: altura do taboleiro (igual ca vellaLombo, core.js), metros ao longo e metros a través (co signo: o norte é positivo) */
function vellaLomboGLSL() {
  const b = BRIDGES.find(q => q.type === 'vella'), f = v => v.toFixed(4), e = b.half - 0.5;
  return `\nvec3 vellaLombo(vec2 p) { p -= vec2(${f(b.x)}, ${f(b.z)}); float s = dot(p, vec2(${f(b.ux)}, ${f(b.uz)})), z = s - ${f(VELLA_CRISTA)}; return vec3(${f(VELLA_ALTO)} * max(0., 1. - pow(abs(z) / (z > 0. ? ${f(e - VELLA_CRISTA)} : ${f(e + VELLA_CRISTA)}), 1.8)), s, dot(p, vec2(${f(b.uz)}, ${f(-b.ux)}))); }`;
}
function cantariaMat(cor, noite, rio) {
  cantariaTex(); rioTexturas();
  const m = nightMat(std({ map: TEX.cantaria, normalMap: appMode() ? null : TEX.cantariaN, color: cor, roughness: 0.92, envMapIntensity: 0.35, emissive: noite[0], emissiveMap: TEX.cantaria, emissiveIntensity: 0 }), 0, noite[1]);
  if (rio) m.userData.alturaLoxica = true;     // a humidade e o brión van segundo o alto sobre a auga
  return parcheMaterial(m, rio ? 'cantrio' : 'cant', sh => {
    const q = rio && RELEVO.cpu; sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vCan; varying float vCanN;${q ? ' attribute float aErgue;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvCan = position;${q ? ' vCan.y -= aErgue;' : ''} vCanN = normal.y;`);
    sh.fragmentShader = cantListas() + (rio ? '#define CANT_RIO\n' : '') + sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCan; varying float vCanN; uniform sampler2D uTrama;' + (rio ? vellaLomboGLSL() : ''))
      .replace('#include <color_fragment>', '#include <color_fragment>' + CANT_GLSL.replace('AUGA', XA_AUGA.toFixed(3)))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= cantK;');
  });
}
/* un alzado pintado (ventás, escudos, manchas) ao que a pedra se lle pon por riba a tamaño real. ancho e alto en metros;
   lisos: ata catro recadros [x0, y0, x1, y1] nos que non hai fiadas, porque teñen a súa propia cantería */
function cantariaAlzado(m, ancho, alto, lisos, desfase) {
  cantariaTex(); rioTexturas(); m.normalMap = TEX.cantariaN || null; const L = [0, 1, 2, 3].map(i => new THREE.Vector4(...(lisos[i] || [-9, -9, -9, -9]))), T = new THREE.Vector4(ancho, alto, desfase, 0);
  return parcheMaterial(m, 'cantalz', sh => {
    Object.assign(sh.uniforms, { uCant: { value: TEX.cantaria }, uCanT: { value: T }, uLisos: { value: L } });
    sh.fragmentShader = cantListas() + sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uCant, uTrama; uniform vec4 uCanT, uLisos[4];')
      .replace('#include <map_fragment>', `#include <map_fragment>
vec2 cP = vUv * uCanT.xy, cU = (cP + vec2(uCanT.z, 0.)) / ${CANT_LADO.toFixed(1)}; float cLiso = 0., cK = 1.;
for (int i = 0; i < 4; i++) { vec2 d = step(uLisos[i].xy, cP) * step(cP, uLisos[i].zw); cLiso = max(cLiso, d.x * d.y); }
vec3 cD = texture2D(uCant, cU).rgb; cD *= cD / vec3(${CANT_MEDIA});
{ vec2 q = cP + uCanT.z * 7.; float a = texture2D(uTrama, q * .037).b, l = texture2D(uTrama, vec2(q.x * .21, q.y * .017)).b, b = LISTAS(q.yx * .17); cD *= (.68 + .48 * a + .18 * b) * (1. - .36 * smoothstep(.5, .8, l) * smoothstep(.15, .9, vUv.y)); }
cD = mix(cD, vec3(1.), cLiso); diffuseColor.rgb *= cD;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= cD;')
      .replace('#include <normal_fragment_maps>', `
#ifdef TANGENTSPACE_NORMALMAP
{ vec3 cN = texture2D(normalMap, cU).xyz * 2. - 1.; cN.xy *= normalScale * (1. - cLiso);
#ifdef USE_TANGENT
normal = normalize(vTBN * cN);
#else
normal = perturbNormal2Arb(-vViewPosition, normal, cN, faceDirection);
#endif
}
#endif`);
  });
}
