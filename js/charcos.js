'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · o chan mollado e os charcos
   Cando chove, o asfalto e as lousas escurecen e nos sitios chairos vanse enchendo charcos: reflicten o ceo e a luz das farolas,
   e fan aneis coas pingas. Ao escampar encollen a modo ata secar (TEMPO.mollado).
   Fano os propios materiais do chan, sen pezas novas: onde hai charco dío un debuxo de manchas (CHARCOS.n) que tamén consulta
   o xogo (charcoEn) para que a Xacia salpique ao pasar.
   ========================================================== */
const CHARCOS = { N: 128, n: null, U: { uMolla: { value: 0 }, uChove: { value: 0 }, uChT: { value: 0 }, uChN: { value: null } }, paso: 0 };
/* manchas brandas que se repiten sen costura: R grandes, G miúdas */
function charcosPrepara() {
  const N = CHARCOS.N, d = dado(71), capa = g => { const n = N / g, L = Array.from({ length: g * g }, d), o = new Float32Array(N * N), s = t => t * t * (3 - 2 * t); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = i / n, v = j / n, a = Math.floor(u), b = Math.floor(v), f = s(u - a), e = s(v - b), q = (x, y) => L[(y % g) * g + x % g]; o[j * N + i] = lerp(lerp(q(a, b), q(a + 1, b), f), lerp(q(a, b + 1), q(a + 1, b + 1), f), e); } return o; };
  const a = capa(8), b = capa(16), c = capa(32), px = new Uint8Array(N * N * 4), n = CHARCOS.n = [new Float32Array(N * N), new Float32Array(N * N)];
  for (let k = 0; k < N * N; k++) { px[k * 4] = Math.round(255 * (a[k] * 0.4 + b[k] * 0.35 + c[k] * 0.25)); px[k * 4 + 1] = Math.round(255 * (b[k] * 0.45 + c[k] * 0.55)); px[k * 4 + 3] = 255; n[0][k] = px[k * 4] / 255; n[1][k] = px[k * 4 + 1] / 255; }
  const t = new THREE.DataTexture(px, N, N, THREE.RGBAFormat, THREE.UnsignedByteType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; CHARCOS.U.uChN.value = t;
}
/* que materiais son chan da rúa: os que levan unha das súas texturas. Márcanse coa vila xa ergueita, antes de preparar os sombreadores */
function charcosMarca(scene) {
  charcosPrepara(); const T = new Set([TEX.road, TEX.asphaltPlain, TEX.sidewalk, TEX.cobble].map(t => t && t.image)), feito = new Set();
  scene.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { if (feito.has(m) || !m.isMeshStandardMaterial) continue; feito.add(m); if (m.map && (m.map.lousas || T.has(m.map.image))) { m.userData.molla = true; m.needsUpdate = true; } } });
}
const CHARCOS_ESC = [0.0137, 0.047];      // canto miden as manchas: a textura repítese cada 73 e cada 21 metros
/* canto charco hai nun punto, de 0 a 1 (sen mirar a pendente) */
function charcoEn(x, z) {
  const n = CHARCOS.n, N = CHARCOS.N, w = CHARCOS.U.uMolla.value; if (!n || w < 0.3) return 0;
  const le = (c, e) => { const u = ((x * e % 1) + 1) % 1 * N, v = ((z * e % 1) + 1) % 1 * N; return n[c][(v | 0) * N + (u | 0)]; }, q = le(0, CHARCOS_ESC[0]) * 0.55 + le(1, CHARCOS_ESC[1]) * 0.45, b = lerp(0.86, 0.62, w); return sstep(b, b + 0.05, q);
}
/* chámao lucesMaterial (js/luces.js) para os materiais marcados; precisa vLuz, a posición no mundo */
function charcosMaterial(m, sh) {
  Object.assign(sh.uniforms, CHARCOS.U);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform highp float uMolla; uniform float uChove; uniform highp float uChT; uniform sampler2D uChN;
vec2 aneis(highp vec2 p, float k){ highp vec2 c = floor(p); vec2 f = fract(p) - .5; highp vec2 s = fract(sin(vec2(dot(c, vec2(12.99, 78.23)), dot(c, vec2(39.35, 11.13))) + k) * 437.585);
  float t = fract(uChT * (.9 + s.x * .5) + s.y), r = length(f - (s - .5) * .45), a = (r - t * .3) * 34.; return (f - (s - .5) * .45) / max(r, .01) * sin(clamp(a, -3.14, 3.14)) * (1. - t) * smoothstep(0., .1, t); }`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
float chA = 0.; vec3 chN = normal;
if (uMolla > .002) {
  highp vec2 cP = vLuz.xz; float cD = length(vViewPosition); vec3 cG = inverseTransformDirection(normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), viewMatrix); cG.y = abs(cG.y);
  float cQ = texture2D(uChN, cP * ${CHARCOS_ESC[0]}).r * .55 + texture2D(uChN, cP * ${CHARCOS_ESC[1]}).g * .45, cB = mix(.86, .62, uMolla);
  float chan = smoothstep(.9925, .9975, cG.y) * smoothstep(130., 80., cD) * smoothstep(.12, .4, uMolla);
  chA = smoothstep(cB, cB + .05, cQ) * chan; float beira = smoothstep(cB - .05, cB, cQ) * chan;
  diffuseColor.rgb *= mix(1., .62, uMolla) * mix(1., .8, beira) * mix(1., .55, chA);
  roughnessFactor = mix(roughnessFactor, mix(roughnessFactor, .32, uMolla * .85), 1.); roughnessFactor = mix(roughnessFactor, .07, chA);
  if (chA > .01) { vec3 cU = vec3(0., 1., 0.); if (uChove > .02 && cD < 30.) { vec2 w = aneis(cP * 2.3, 0.) + aneis(cP * 3.1 + 7.3, 4.); cU = normalize(vec3(w.x * .16 * uChove * smoothstep(30., 14., cD), 1., w.y * .16 * uChove * smoothstep(30., 14., cD))); }
    chN = normalize((viewMatrix * vec4(cU, 0.)).xyz); normal = normalize(mix(normal, chN, chA)); }
}`);
}
/* o reflexo, xusto antes de xuntar a luz: ceo por riba e casas escuras a rentes; de noite, a farola que teña preto */
const CHARCOS_LUZ = `if (chA > .01) { vec3 cV = normalize(vViewPosition), cR = inverseTransformDirection(reflect(-cV, normal), viewMatrix); float cF = .1 + .9 * pow(1. - clamp(dot(normal, cV), 0., 1.), 2.6);
#ifdef ENVMAP_TYPE_CUBE_UV
vec3 cS = textureCubeUV(envMap, vec3(cR.x, max(cR.y, .02), cR.z), .06).rgb; cS *= mix(.62, 1.1, smoothstep(.08, .4, cR.y));
#else
vec3 cS = vec3(.4);
#endif
reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, cS * cF * 1.15, chA); }
`, CHARCOS_FAROLA = 'reflectedLight.directSpecular += chA * (.08 + .6 * pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.)) * vec3(1., .7, .38) * lT.r * lT.r * lT.r * uLuzF.x * .6;';
function updateCharcos(dt) {
  const U = CHARCOS.U; U.uMolla.value = TEMPO.mollado; U.uChove.value = TEMPO.chu; U.uChT.value = (U.uChT.value + dt * 1.6) % 600;
  // a Xacia salpica ao pisar un charco
  if (!G.started || !XA || TEMPO.mollado < 0.3 || !(dt > 0)) return; const p = G.player.ped, v = Math.hypot(XA.vx || 0, XA.vz || 0);
  if (XA.st !== 'ground' || v < 1.2 || Math.abs(p.y - groundH(p.x, p.z)) > 0.3) return; CHARCOS.paso += v * dt; if (CHARCOS.paso < (v > 5 ? 1.5 : 0.9)) return; CHARCOS.paso = 0;
  if (!inStreet(p.x, p.z) || charcoEn(p.x, p.z) < 0.5) return;
  for (let i = 0; i < 5; i++) { const a = Math.random() * 6.283, q = 0.7 + Math.random() * 1.1; world.smoke.emit(p.x + Math.cos(a) * 0.15, p.y + 0.06, p.z + Math.sin(a) * 0.15, Math.cos(a) * q, 1.2 + Math.random() * 1.2, Math.sin(a) * q, 0.12, 0.35, 0xcfe6ee, 0.5); }
}
