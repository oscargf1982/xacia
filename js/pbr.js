'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · materiais dos monumentos (proba)
   Granito, cal e tella con gran, poros, brillo desigual e pedra mollada cando chove, só no Colexio da Antiga, no conxunto
   de San Vicente do Pino e na Ponte Vella. Non hai texturas por edificio: son tres debuxos repetidos, de 512 puntos,
   que se suman ao alzado que xa ten cada parede. R e G levan a inclinación da superficie; B, canto recolle a luz cada
   punto, do que saen tamén o ton e a rugosidade.
   Para facerlles sitio na memoria, o relevo propio deses alzados vai á metade de tamaño (elevTex, js/monuments.js).
   Apágase en Opcións ou con ?pbr=off, e entón todo queda coma antes. No iPhone, e en Android en modo lixeiro, vén apagado.
   ========================================================== */
const PBR = { CHAVE: 'xaciacabe_pbr', on: null, obra: false,      // obra: estase a construír un dos tres sitios
  lado: { granito: 1.6, cal: 2.6, tella: 4 }, tex: {} };         // metros que cobre cada debuxo
function pbrOn() {
  if (PBR.on !== null) return PBR.on; const u = location.search.match(/[?&]pbr=(on|off)\b/), v = memLe(PBR.CHAVE);
  return PBR.on = u ? u[1] === 'on' : v ? v === 'si' : !MEM.ios && !MEM.nivel && !MINIMA.on;
}

/* ---------- os debuxos ---------- */
function pbrTex(tipo) {
  if (PBR.tex[tipo]) return PBR.tex[tipo];
  const S = 512, M = S - 1, az = mulberry32({ granito: 811, cal: 812, tella: 813 }[tipo]), H = new Float32Array(S * S), L = new Float32Array(S * S);      // altura e luz
  // ruído brando que casa polos bordos, con n celas por lado
  const ruido = (A, n, k) => { const P = Float32Array.from({ length: n * n }, () => az() - 0.5), c = S / n, F = Float32Array.from({ length: S }, (_, i) => { const f = i / c % 1; return f * f * (3 - 2 * f); });
    for (let j = 0; j < S; j++) { const a = Math.floor(j / c), p = a * n, q = (a + 1) % n * n, g = F[j]; for (let i = 0; i < S; i++) { const b = Math.floor(i / c), d = (b + 1) % n, f = F[i], u = P[p + b] + (P[p + d] - P[p + b]) * f, v = P[q + b] + (P[q + d] - P[q + b]) * f; A[j * S + i] += (u + (v - u) * g) * k; } } };
  // mancha redonda de bordo suave
  const pinta = (x, y, r, h, l) => { const R1 = Math.ceil(r); for (let v = -R1; v <= R1; v++) for (let u = -R1; u <= R1; u++) { const d = 1 - (u * u + v * v) / (r * r); if (d <= 0) continue; const i = ((y + v) & M) * S + ((x + u) & M); H[i] += h * d; L[i] += l * d; } }, punto = () => az() * S | 0;
  let k = 1;
  if (tipo === 'granito') {
    ruido(H, 6, 2.6); ruido(H, 16, 1.5); ruido(H, 64, 0.9); ruido(H, 170, 0.8); ruido(L, 5, 0.22); ruido(L, 32, 0.16);
    for (let i = 0; i < 1100; i++) pinta(punto(), punto(), 1.6 + az() * az() * 6, -0.5 - az() * 0.9, -0.2 - az() * 0.25);      // poros e golpes do pico
    for (let i = 0; i < 5200; i++) pinta(punto(), punto(), 1.2 + az() * 1.5, 0.12, az() < 0.45 ? -0.3 : 0.24);               // mica e feldespato
    for (let i = 0; i < S * S; i++) { const n = az() - 0.5; H[i] += n * 0.3; L[i] += n * 0.12; }
  } else if (tipo === 'cal') {
    ruido(H, 4, 5); ruido(H, 10, 2.4); ruido(H, 90, 0.5); ruido(L, 4, 0.3); ruido(L, 14, 0.18);
    for (let i = 0; i < 26; i++) { let x = az() * S, y = az() * S, a = az() * 6.28; for (let n = 40 + az() * 110 | 0; n > 0; n--) { a += (az() - 0.5) * 0.7; x += Math.cos(a); y += Math.sin(a); pinta(x & M, y & M, 1.4, -0.35, -0.12); } }      // fendas finas
    for (let i = 0; i < 60; i++) pinta(punto(), punto(), 3 + az() * 9, -0.6, -0.16);
    for (let i = 0; i < S * S; i++) { const n = az() - 0.5; H[i] += n * 0.36; L[i] += n * 0.1; }
  } else {      // tella: canais redondas en doce fiadas de dez, coma no debuxo de cor (TEX.tile)
    const N = 12, C = 10; k = 0.55; const T = Float32Array.from({ length: N * C }, () => az() - 0.5);
    for (let j = 0; j < S; j++) { const y = j / S * N, r = Math.floor(y), v = y - r; for (let i = 0; i < S; i++) { const x = (i / S * C - (r % 2) / 2 + C) % C, c = Math.floor(x), u = (x - c) * 2 - 1, o = j * S + i, t = T[r * C + c], lombo = Math.sqrt(1 - u * u * 0.94); H[o] = lombo * 21 + v * 6 + t * 3; L[o] = lombo * 0.5 + t * 0.3 - (v < 0.14 ? (0.14 - v) * 3 : 0) + (az() - 0.5) * 0.1; } }
    ruido(H, 80, 1.6); ruido(L, 9, 0.3); for (let i = 0; i < 420; i++) pinta(punto(), punto(), 1.5 + az() * 4, 0.4, az() < 0.6 ? 0.22 : -0.22);      // liques
  }
  let media = 0; for (const v of L) media += v; media = 0.5 - media / L.length;
  const c = cnv(S, S), x = c.getContext('2d'), im = x.createImageData(S, S), D = im.data;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const o = j * S + i, dx = (H[j * S + (i + 1 & M)] - H[j * S + (i - 1 & M)]) * k * 0.5, dy = (H[(j + 1 & M) * S + i] - H[(j - 1 & M) * S + i]) * k * 0.5, l = 127.5 / Math.sqrt(dx * dx + dy * dy + 1);
    D[o * 4] = 127.5 - dx * l; D[o * 4 + 1] = 127.5 + dy * l; D[o * 4 + 2] = 255 * clamp(L[o] + media, 0, 1); D[o * 4 + 3] = 255;
  }
  x.putImageData(im, 0, 0); const t = toTex(c, true, false); t.nitida = true; return PBR.tex[tipo] = t;
}

/* ---------- o que se lle engade a un material ---------- */
const PBR_GLSL = `
vec2 pbrLuz = vec2(1., 0.);      // canto recolle a luz e canto se inclina cara arriba
{ vec2 pQ = vUv * uPbrK.xy; vec3 pT = texture2D(uPbr, pQ).rgb; vec2 pI = pT.rg * 2. - 1.;
#ifdef USE_MAP
  vec3 pC = texelColor.rgb;
#else
  vec3 pC = diffuseColor.rgb;
#endif
  float pB = (pC.r + pC.g + pC.b) / 3., pV = 0.;
#ifdef PBR_VIDRO
  pV = max(smoothstep(uPbrK.w, uPbrK.w + .18, (pC.b - pC.r) / (pB + .004)), smoothstep(1.65, 1.95, pC.r / (pB + .004)));      // nos alzados, o azulado son os vidros e o moi encarnado, a madeira pintada
#endif
  float pM = (1. - pV) * smoothstep(.045, .1, pB), pA = uChuvia * pM;      // nin nos vidros, nin na carpintería, nin nos ocos escuros hai pedra
  vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(pQ), s1 = dFdy(pQ); vec3 q1p = cross(q1, normal), q0p = cross(normal, q0), T = q1p * s0.x + q0p * s1.x, B = q1p * s0.y + q0p * s1.y;
  float d = max(dot(T, T), dot(B, B)), e = d == 0. ? 0. : faceDirection * inversesqrt(d); pI *= uPbrK.z * 1.7 * pM * (1. - .5 * pA);
  normal = normalize(T * (pI.x * e) + B * (pI.y * e) + normal);
  float l = mix(1., .3 + 1.4 * pT.b, pM);
  // luz do ceo: o que mira cara arriba aclara e o que mira cara abaixo escurece, tamén á sombra e de lonxe (xuntas, cantos, relevo do alzado)
  float pU = dot(normal - geometryNormal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz); l *= mix(1., clamp(1. + 1.1 * pU, .45, 1.5), pM);
#ifdef PBR_PATINA
  // o tempo: manchas grandes, escorregaduras que baixan das cornixas e o pé escuro da humidade
  vec2 pW = vUv * uPbrM; float a = texture2D(uTrama, pW * .031).b, b = texture2D(uTrama, pW.yx * .13).b, c = texture2D(uTrama, vec2(pW.x * .19, pW.y * .014)).b;
  float pP = (.7 + .55 * a + .22 * b) * (1. - .42 * smoothstep(.5, .74, c));
#ifdef PBR_VIDRO
  pP *= mix(.68, 1., smoothstep(0., 3.4, pW.y + (b - .5) * 3.));
#endif
  diffuseColor.rgb *= mix(vec3(1.), pP * mix(vec3(1.1, 1., .86), vec3(.92, 1., 1.12), smoothstep(.38, .62, b)), pM);
  // as xuntas, máis fondas
  diffuseColor.rgb *= mix(1., mix(.6, 1.06, smoothstep(.1, .34, pB)), pM);
#endif
  diffuseColor.rgb *= l * (1. - .36 * pA);
  roughnessFactor = mix(clamp(roughnessFactor + (.5 - pT.b) * .4 * pM, .3, 1.), .34 + .3 * (1. - pT.b), pA);
  pbrLuz = vec2(l, pI.y); }
`;
/* tipo: granito, cal ou tella. metros: canto mide na parede unha volta das coordenadas do debuxo de cor */
function pbrMat(m, tipo, metros, o = {}) {
  if (!pbrOn()) return m;
  const t = pbrTex(tipo), l = PBR.lado[tipo], K = new THREE.Vector4(metros[0] / l, metros[1] / l, o.forza || 1, -0.4), antes = m.onBeforeCompile, chave = m.customProgramCacheKey, vidro = !!o.vidro, patina = !!o.patina, L = new THREE.Vector2(...metros); rioTexturas(); if (o.fondo && m.normalMap) m.normalScale.set(o.fondo, o.fondo);
  m.userData.pbrK = K;      // o cuarto número: dende que ton azulado se toma por vidro
  m.pbrDetalle = t;      // á vista de js/memoria.js, que abre e pecha as texturas segundo a distancia
  if (!m.map) m.defines = Object.assign({}, m.defines, { USE_UV: '' });
  m.onBeforeCompile = function (sh, r) {
    antes.call(this, sh, r); Object.assign(sh.uniforms, { uPbr: { value: t }, uPbrK: { value: K }, uPbrM: { value: L }, uTrama: RIO.U.uTrama, uChuvia: RIO.U.uChuvia });
    const f = sh.fragmentShader, ten = n => new RegExp('uniform[^;]*\\b' + n + '\\b').test(f);
    sh.fragmentShader = (vidro ? '#define PBR_VIDRO\n' : '') + (patina ? '#define PBR_PATINA\n' : '') + f.replace('#include <common>', `#include <common>\nuniform sampler2D uPbr; uniform vec4 uPbrK; uniform vec2 uPbrM;${ten('uChuvia') ? '' : ' uniform float uChuvia;'}${ten('uTrama') ? '' : ' uniform sampler2D uTrama;'}`)
      .replace('#include <emissivemap_fragment>', PBR_GLSL + '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= pbrLuz.x * (1. - .45 * pbrLuz.y);');      // de noite os focos alumean dende o chan
  };
  m.customProgramCacheKey = function () { return 'pbr' + (vidro ? 'v' : '') + (patina ? 'p' : '') + chave.call(this); };
  return m;
}
/* os tellados deses sitios van nun lote á parte, para que a tella nova non pase ao resto da vila */
function pbrTella(B) { return pbrOn() ? B.tile = new Batch(pbrMat(MAT.tile.clone(), 'tella', [4, 4])) : null; }
addEventListener('DOMContentLoaded', () => { const o = $('optPbr'); o.onchange = () => { memPon(PBR.CHAVE, o.value); $('qNote').hidden = false; }; });
