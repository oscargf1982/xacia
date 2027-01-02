'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · a luz das farolas no chan
   Ao erguer a vila píntase unha soa vez un plano visto de enriba coa luz que deixa cada farola (un punto cada metro e medio; no móbil, cada dous),
   e todos os materiais o len: chan, paredes, árbores, coches e xente. Así están acesas todas á vez, de preto e de lonxe,
   sen que ningunha se acenda ao achegarse, e custa menos ca as luces móbiles que antes seguían á Xacia.
   Canles: R farolas, G altura do chan, B fachos da noite dos farois (js/farois.js). R e B gardan a raíz, para que o escuro non faga chanzos.
   ========================================================== */
const LUCES = {
  PASO: 0, Y0: -4, YK: 90, fachos: 0,
  U: { uLuzT: { value: null }, uLuzO: { value: new THREE.Vector4(0, 0, 1, 1) }, uLuzF: { value: new THREE.Vector2(0, 0) } },
};
/* luz a distancia d dunha farola de alto h; en R apágase de todo */
function lucesCae(d2, h, R) { const w = 1 - d2 / (R * R); return w <= 0 ? 0 : Math.pow(h * h / (d2 + h * h), 1.25) * w * w; }

function lucesMapa() {
  const P = LUCES.PASO = appMode() ? 2 : 1.5, L = [], mete = (l, forza, canle) => {
    const y = surfY(l.x, l.z), h = l.y - y; if (h > 11 || h < 0.8) return;   // as da torre e as de dentro dos edificios non chegan ao chan
    const a = Math.max(2.6, h); L.push({ x: l.x, z: l.z, y, h: a, R: Math.min(21, 5 + a * 2.3), forza, canle });
  };
  for (const l of G.lamps) mete(l, 1, 0); for (const l of G.cardealLights || []) mete(l, 0.55, 0); for (const [x, z] of typeof FAROIS !== 'undefined' ? FAROIS.fachos : []) mete({ x, y: surfY(x, z) + 2.3, z }, 1, 1);
  if (!L.length) return;
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const l of L) { x0 = Math.min(x0, l.x - l.R); x1 = Math.max(x1, l.x + l.R); z0 = Math.min(z0, l.z - l.R); z1 = Math.max(z1, l.z + l.R); }
  x0 -= P * 2; z0 -= P * 2; const nx = Math.ceil((x1 - x0) / P) + 3, nz = Math.ceil((z1 - z0) / P) + 3;
  // onde hai casas: a luz non as atravesa
  const casa = new Uint8Array(nx * nz);
  for (const b of [...G.buildingsList, ...((typeof MUSEO !== 'undefined' && MUSEO.plantas) || []).map(poly => ({ poly }))]) {
    if (!b.poly) continue; const q = polyBox(b.poly);
    for (let j = Math.max(0, Math.ceil((q.z0 - z0) / P)); j < nz && z0 + j * P <= q.z1; j++) for (let i = Math.max(0, Math.ceil((q.x0 - x0) / P)); i < nx && x0 + i * P <= q.x1; i++) if (inPoly(x0 + i * P, z0 + j * P, b.poly)) casa[j * nx + i] = 1;
  }
  const luz = [new Float32Array(nx * nz), new Float32Array(nx * nz)], alto = new Float32Array(nx * nz), peso = new Float32Array(nx * nz);
  // altura do chan: cada 6 m abonda
  const C = 6, chan = new Map(), nodo = (i, j) => { const k = i * 9973 + j; let v = chan.get(k); if (v === undefined) chan.set(k, v = Math.max(0, surfY(x0 + i * C, z0 + j * C)) + (RELEVO.cpu ? relH(x0 + i * C, z0 + j * C) : 0)); return v; };
  const chanEn = (x, z) => { const u = (x - x0) / C, v = (z - z0) / C, i = Math.floor(u), j = Math.floor(v); return lerp(lerp(nodo(i, j), nodo(i + 1, j), u - i), lerp(nodo(i, j + 1), nodo(i + 1, j + 1), u - i), v - j); };
  for (const l of L) {
    const li = (l.x - x0) / P, lj = (l.z - z0) / P, r = Math.ceil(l.R / P) + 1, D = luz[l.canle];
    for (let j = Math.floor(lj) - r; j <= lj + r; j++) for (let i = Math.floor(li) - r; i <= li + r; i++) {
      if (i < 0 || j < 0 || i >= nx || j >= nz) continue; const dx = i - li, dz = j - lj, d2 = (dx * dx + dz * dz) * P * P, o = j * nx + i;
      if (!peso[o]) { peso[o] = 1; alto[o] = chanEn(x0 + i * P, z0 + j * P); }
      const e = lucesCae(d2, l.h, l.R) * l.forza; if (e < 0.002) continue;
      // de camiño atopa unha casa? Déixase un punto de marxe para que a fachada quede clara
      const n = Math.ceil(Math.hypot(dx, dz)); let pecha = 0; for (let k = 1; k < n && pecha < 2; k++) { const f = k / n; if (casa[Math.round(lj + dz * f) * nx + Math.round(li + dx * f)]) pecha++; }
      if (pecha < 2) D[o] += pecha ? e * 0.5 : e;
    }
  }
  const px = new Uint8Array(nx * nz * 4), cod = v => Math.round(255 * Math.sqrt(1 - Math.exp(-1.6 * v)));
  for (let o = 0; o < nx * nz; o++) { px[o * 4] = cod(luz[0][o]); px[o * 4 + 1] = clamp(Math.round((alto[o] - LUCES.Y0) / LUCES.YK * 255), 0, 255); px[o * 4 + 2] = cod(luz[1][o]); px[o * 4 + 3] = 255; }
  const t = new THREE.DataTexture(px, nx, nz, THREE.RGBAFormat, THREE.UnsignedByteType); t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
  LUCES.U.uLuzT.value = t; LUCES.U.uLuzO.value.set(x0 - P / 2, z0 - P / 2, 1 / (nx * P), 1 / (nz * P)); LUCES.n = L.length; LUCES.tam = [nx, nz];
}

/* chámao relevo.js para todos os materiais con luz. Vai despois do relevo: a altura que conta é a lóxica, sen erguer */
function lucesMaterial(m, sh) {
  const saida = 'vec3 outgoingLight = reflectedLight.directDiffuse'; if (sh.fragmentShader.indexOf(saida) < 0 || sh.vertexShader.indexOf('#include <fog_vertex>') < 0) return;
  Object.assign(sh.uniforms, LUCES.U); const chan = RELEVO.on && m.userData && m.userData.noRelief;   // o chan xa trae o relevo posto: non se compara a altura
  const molla = m.userData && m.userData.molla && typeof charcosMaterial === 'function'; if (molla) charcosMaterial(m, sh);      // charcos (js/charcos.js)
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLuz;').replace('#include <fog_vertex>', `#include <fog_vertex>
{ vec4 lp = vec4(transformed, 1.);
#ifdef USE_INSTANCING
lp = instanceMatrix * lp;
#endif
vLuz = (modelMatrix * lp).xyz; }`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying highp vec3 vLuz; uniform sampler2D uLuzT; uniform highp vec4 uLuzO; uniform vec2 uLuzF;`).replace(saida, `${molla ? CHARCOS_LUZ : ''}if (uLuzF.x + uLuzF.y > .003) {
${m.isMeshStandardMaterial ? `vec3 lN = inverseTransformDirection(normal, viewMatrix); float lK = clamp(.43 + .57 * lN.y, .1, 1.); highp vec2 lP = vLuz.xz + lN.xz * 1.7;` : 'float lK = .55; highp vec2 lP = vLuz.xz;'}
vec3 lT = texture2D(uLuzT, (lP - uLuzO.xy) * uLuzO.zw).rgb;
${chan ? '' : `float lH = vLuz.y - (lT.g * ${LUCES.YK.toFixed(1)} + ${LUCES.Y0.toFixed(1)}); lK *= (1. - smoothstep(3.5, 9., lH)) * smoothstep(-3.2, -1., lH);`}
reflectedLight.directDiffuse += diffuseColor.rgb * lK * (vec3(1., .61, .25) * (lT.r * lT.r * uLuzF.x) + vec3(1., .42, .12) * (lT.b * lT.b * uLuzF.y)); ${molla ? CHARCOS_FAROLA : ''} }
${saida}`);
}
/* cada fotograma: van co resto das luces da vila (G.luces); os fachos prenden e apagan de vagar */
const LUCES_FORZA = 1.9;
function updateLuces(dt) {
  const quer = typeof FAROIS !== 'undefined' && FAROIS.on ? 1 : 0; LUCES.fachos += clamp(quer - LUCES.fachos, -dt * 0.5, dt * 0.5);
  LUCES.U.uLuzF.value.set(LUCES.U.uLuzT.value ? G.luces * LUCES_FORZA : 0, LUCES.fachos * G.luces * LUCES_FORZA);
}
