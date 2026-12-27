'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · a fotografía antiga
   O pasado cóntase en sepia, coma nunha placa de vidro que se move. Vai despois do debuxo normal: cóllese o que hai na
   pantalla e pásase por unha soa lámina a pantalla enteira, así que custa o mesmo haxa o que haxa na escena.
     · emulsión ortocromática: o ceo sae claro e os vermellos escuros, coma nas placas daquel tempo
     · lente vella: nítida no medio e en remuíño cara ás beiras; os brancos espállanse un chisco
     · gran, po, raias finas e emulsión desigual
     · iluminada á man: o ouro e o lume gardan a súa cor, coma nas fotos que se pintaban a pincel (`ouro`)
   Un plano pídea con sepia: 1, ou con sepia: { luz, forza, ouro, cor, lume: () => [x, y, z] }. `cor`: canta cor avellentada queda, de 0 (só sepia) a 1.
   Sen lóstregos: a luz treme menos dun 2 %. Con «menos movemento» queda quieta de todo.
   ========================================================== */
const SEPIA = { v: 0, o: null, q: null, tex: null, w: 0, h: 0, off: false, luz: 1, forza: 1, ouro: 0.75, cor: 0.65 };
/* v: canto se ve o sepia, de 0 a 1 */
function sepiaPon(v, o) { SEPIA.v = v; SEPIA.o = o && typeof o === 'object' ? o : null; }
function sepiaFai() {
  const S = SEPIA; S.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); S.esc = new THREE.Scene();
  S.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: false, uniforms: { tC: { value: null }, uT: { value: 0 }, uV: { value: 1 }, uA: { value: 1.7 }, uPx: { value: 1 }, uLuz: { value: 1 }, uF: { value: 1 }, uO: { value: 0.75 }, uL: { value: new THREE.Vector4(0, 0, 0, 1) }, uM: { value: 1 }, uK: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `precision highp float; uniform sampler2D tC; uniform float uT, uV, uA, uPx, uLuz, uF, uO, uM, uK; uniform vec4 uL; varying vec2 vUv;
float az(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1., 0.)), f.x), mix(az(i + vec2(0., 1.)), az(i + vec2(1., 1.)), f.x), f.y); }
float placa(vec3 c){ return dot(c, vec3(.17, .5, .33)); }
void main(){
  float paso = floor(uT * 12.) * uM; vec2 u = vUv + (vec2(az(vec2(paso, 1.7)), az(vec2(paso, 9.1))) - .5) * .0014 * uM * uV;
  vec2 p = (u - .5) * vec2(uA, 1.), t = vec2(-p.y, p.x); float d = length(p * vec2(.74, 1.)), R = smoothstep(.3, .85, d) * .013 * uV;
  vec2 g = t / max(.001, length(t)) * R / vec2(uA, 1.), h = vec2(.0085 / uA, .0085);
  vec3 c0 = texture2D(tC, vUv).rgb, c = texture2D(tC, u).rgb * .28 + (texture2D(tC, u + g).rgb + texture2D(tC, u - g).rgb) * .2 + (texture2D(tC, u + g * .5).rgb + texture2D(tC, u - g * .5).rgb) * .16;
  vec4 b = vec4(placa(texture2D(tC, u + h).rgb), placa(texture2D(tC, u - h).rgb), placa(texture2D(tC, u + vec2(h.x, -h.y)).rgb), placa(texture2D(tC, u + vec2(-h.x, h.y)).rgb));
  float l = placa(c), halo = dot(max(b - .6, 0.), vec4(.3));
  vec2 q = p - uL.xy; float lume = uL.z * exp(-dot(q, q) * uL.w);
  l = l * uLuz * (1. + lume * 1.2) + halo * .35 + lume * .045;
  l = clamp((l - .5) * (1. + .2 * uF) + .485, 0., 1.4); l = l / (1. + max(0., l - .66) * .85);
  float mancha = ruido(p * 2.3 + 4.) * .6 + ruido(p * 7. + 11.) * .4; l *= .93 + mancha * .13;
  float beira = smoothstep(.98, .42, length(p * vec2(1. / uA * 1.62, .98)) + (ruido(p * 9.) - .5) * .07); l *= mix(.2, 1., beira);
  vec2 k = floor(gl_FragCoord.xy / uPx); float gran = az(k + paso * 17.3) + az(k * .5 + 3. + paso * 7.1) - 1.; l += gran * .07 * (1. - abs(l - .45) * .9);
  float s0 = floor(uT * 2.5) * uM; for (int i = 0; i < 2; i++) { float f = float(i), x = az(vec2(s0 + f * 5., 3.3 + f)); if (az(vec2(s0, f + 8.)) > .55) l += (.09 - f * .16) * smoothstep(.0012, .0003, abs(vUv.x - x - (ruido(vec2(vUv.y * 3., s0)) - .5) * .006)) * ruido(vec2(vUv.y * 14., s0 + f)); }
  vec2 m = vUv * vec2(uA, 1.) * 9., mi = floor(m); float a = az(mi + s0 * 3.7); if (a > .982) { vec2 e = fract(m) - .5 - (vec2(az(mi + 2.), az(mi + 5.)) - .5) * .7; l += (a > .991 ? .3 : -.25) * smoothstep(.045, .012, length(e * vec2(1., .5 + az(mi)))); }
  l *= 1. + (az(vec2(paso, 5.5)) - .5) * .026 * uM; l = clamp(l, 0., 1.);
  vec3 s = l < .5 ? mix(vec3(.075, .043, .026), vec3(.57, .41, .265), l * 2.) : mix(vec3(.57, .41, .265), vec3(.985, .925, .79), l * 2. - 1.);
  // cor avellentada: as tintas que quedan nunha copia vella, apagadas, cos verdes e azuis máis comidos ca os vermellos
  vec3 tinta = clamp(c / max(.06, placa(c)), .35, 2.1); tinta.g = min(tinta.g, max(tinta.r, 1.) * 1.06); tinta = mix(vec3(dot(tinta, vec3(.333))), tinta, vec3(.85, .7, .5)); s = mix(s, clamp(s * tinta, 0., 1.), uK);
  float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), sat = (mx - mn) / max(.05, mx), quente = smoothstep(.62, .84, sat) * smoothstep(.5, .85, c.r) * step(c.b, c.g + .06) * smoothstep(.12, .3, c.g);
  s = mix(s, mix(vec3(l), c, .85) * vec3(1.08, .96, .72), quente * uO * beira);
  gl_FragColor = vec4(mix(c0, s, uV), 1.); }` }));
  S.q.frustumCulled = false; S.esc.add(S.q);
}
/* a lámina prepárase ao comezar a escena, co veo negro, e non no medio */
function sepiaQuece() { if (SEPIA.off || SEPIA.q) return; try { sepiaFai(); renderer.compile(SEPIA.esc, SEPIA.cam); } catch (e) { SEPIA.off = true; console.warn('sepia', e); } }
const _seV = new THREE.Vector3();
function sepiaPasa() {
  const S = SEPIA; if (S.v < 0.004 || S.off) return; if (!S.q) sepiaFai();
  const c = renderer.domElement, w = c.width, h = c.height, U = S.q.material.uniforms, o = S.o || {};
  if (S.w !== w || S.h !== h) { if (S.tex) S.tex.dispose(); S.w = w; S.h = h; S.tex = new THREE.DataTexture(new Uint8Array(w * h * 3), w, h, THREE.RGBFormat); S.tex.minFilter = S.tex.magFilter = THREE.LinearFilter; }
  renderer.copyFramebufferToTexture(new THREE.Vector2(), S.tex);
  U.tC.value = S.tex; U.uT.value = CINE.on ? CINE.on.s : 0; U.uV.value = S.v; U.uA.value = w / h; U.uPx.value = Math.max(1, h / 620); U.uLuz.value = (o.luz || 1) * S.luz; U.uF.value = o.forza || S.forza; U.uO.value = o.ouro === undefined ? S.ouro : o.ouro; U.uK.value = o.cor === undefined ? S.cor : o.cor; U.uM.value = CAM.quieta ? 0 : 1; U.uL.value.set(0, 0, 0, 1);
  if (o.lume) { const [x, y, z, f = 1, r = 1] = o.lume(U.uT.value); _seV.set(x, y + relH(x, z), z).project(camera); if (_seV.z < 1) U.uL.value.set(_seV.x * 0.5 * w / h, _seV.y * 0.5, f * (CAM.quieta ? 1 : 0.94 + 0.06 * Math.sin(U.uT.value * 5.3) * Math.sin(U.uT.value * 2.1)), 3.2 / (r * r)); }
  const ac = renderer.autoClear; renderer.autoClear = false; renderer.render(S.esc, S.cam); renderer.autoClear = ac;
}
/* ao rematar a escena devólvese a memoria */
function sepiaFora() { sepiaPon(0); if (SEPIA.tex) { SEPIA.tex.dispose(); SEPIA.tex = null; SEPIA.w = 0; } }
