'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · xogo: arranque, ceo, entrada,
   cámara, HUD, mapas e son. Este ficheiro cárgase o último.
   ========================================================== */
const $ = id => document.getElementById(id);
const QUALITY = {
  high: { pr: 1.5, shadow: 2048, peds: 84, mais: 22, traffic: 24, parked: 40, rain: 3500, neboa: 0.0016, lonxe: 950 },
  med: { pr: 1.0, shadow: 1024, peds: 53, mais: 16, traffic: 16, parked: 26, rain: 2000, neboa: 0.0016, lonxe: 950 },
  low: { pr: 0.8, shadow: 0, peds: 29, mais: 9, traffic: 10, parked: 14, rain: 1000, neboa: 0.0024, lonxe: 680 },
};
let Q = 'high', QS = QUALITY.high;
let renderer, scene, camera, sky, skyScene, pmrem, envRT, sun, moon, hemi;
const world = { vehicles: [], crowd: null, train: null, skids: null, smoke: null };
G.player = { ped: null };
G.hour = 19.0; G.timeScale = 1 / 60; G.night = 0; G.luces = 0; G.rain = false; G.shake = 0; G.paused = true; G.started = false;
// claves propias: este xogo e GTA Lemos comparten enderezo en GitHub Pages (oscargf1982.github.io)
const SAVE_KEY = 'xaciacabe_v1', QUALITY_KEY = 'xaciacabe_q';
let save = { xacia: null };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) save = Object.assign(save, s); } catch (e) { }
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { } }

/* ---------- Arranque ---------- */
function detectQuality() {
  const mobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || (matchMedia('(pointer: coarse)').matches && innerWidth < 1100);
  return MEM.ios ? 'low' : mobile ? memLe(MINIMA.AUTO) || minimaDetecta('med') : 'high';   // no iPhone, primeiro que abra: en Opcións pódese subir
}
function appMode() { return typeof APP !== 'undefined' && (APP.standalone || APP.mobil); }   // móbil ou app instalada
function boot() {
  Q = $('optQuality').value = (() => { try { return localStorage.getItem(QUALITY_KEY) || detectQuality(); } catch (e) { return detectQuality(); } })();
  memArranque(); if (Q === 'min') { MINIMA.on = true; Q = 'low'; } else if (MEM.nivel) Q = $('optQuality').value = 'low'; $('optPbr').value = pbrOn() ? 'si' : 'non';
  if (MEM.ios) MAPS = 0.8;
  MEM.tope = [{ low: 240, med: 300, high: 420 }[Q], 120, 70][MEM.nivel] * 1048576; if (MINIMA.on) MEM.tope = Math.min(MEM.tope, MINIMA.tope * 1048576);     // só en Android (js/memoria.js)
  QS = MEM.ios && Q === 'low' && !MEM.nivel ? { ...QUALITY.low, pr: 1.25 } : QUALITY[Q]; if (MINIMA.on) QS = { ...QUALITY.low, ...MINIMA.QS, pr: MEM.ios ? 1 : MINIMA.QS.pr };
  try { renderer = new THREE.WebGLRenderer({ antialias: Q !== 'low', powerPreference: 'high-performance' }); } catch (e) { return memSenGrafica(); }
  renderer.setPixelRatio(Math.min(devicePixelRatio, nitidezInicial(QS.pr), appMode() ? 1.25 : 9));
  renderer.setSize(innerWidth, innerHeight, false);   // o tamaño en pantalla ponno o CSS (100%)
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = QS.shadow > 0; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.physicallyCorrectLights = false;
  $('view').appendChild(renderer.domElement);
  MAXANISO = Math.min(MINIMA.on ? 2 : 8, renderer.capabilities.getMaxAnisotropy());
  scene = new THREE.Scene(); G.scene = scene;
  scene.fog = new THREE.FogExp2(0xa8b8c4, 0.0017);
  xamLoad();     // vaise baixando mentres se ergue a vila
  camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.15, 3200);
  camera.position.set(60, 90, 160);
  watchScreen();
  // se algo rompe, que salte coma sempre e saia o aviso na pantalla
  arrinca().catch(e => setTimeout(() => { throw e; }));
}
/* ergue a vila a treitos (js/arranque.js) mentres a Xacia voa na pantalla de carga (js/voo.js) */
function* ergueVila() {
  yield* makeTextures(Q); setLoad(0.1, 'Trazando o río Cabe e as rúas…'); yield 'texturas';
  buildSkyAndLights(); yield 'ceo';
  yield* buildWorld(scene, Q); yield 'relevo';
  updateSky(0.001, camera.position); yield* progPide(progObxectos(scene));     // mentres se fai o resto, a tarxeta gráfica xa vai traballando
  rioVida(scene, Q); yield 'vida do río'; yield* initNatureza(scene); yield 'natureza'; yield* larConstrue(scene); yield 'fiestras';
  prazaDesvio(); compaDesvio(); buildGraph(); initPlaces(); yield 'lugares';
  setLoad(0.62, 'Chamando aos veciños e ao tráfico…');
  vehicleMats(); yield* spawnActors(); yield 'xente'; yield* estampasConstrue(); yield* patronsXente(world.crowd); yield* initAdestramento(scene); yield* initVilanova(scene); initLuca(scene); initVida(scene); initZambullida(scene); yield 'animais'; initSegredos(scene); initEncargos(scene); initRetos(scene); initActividades(); yield 'encargos'; initFarois(scene); initFogos(scene); yield 'segredos'; lucesMapa(); yield 'luces';
  if (MINIMA.on) { minimaChan(); minimaTravesas(); yield 'chan en cachos'; }
  buildMinimapBase(); yield 'minimapa';
  setupInput(); G.vilaLista = true; anxoLoad();
}
/* deixa feito o primeiro cadro do menú: ao abrirse a néboa xa non hai nada que preparar */
function* primeiroCadro() {
  updateMenuCam(0.016); updateSky(0.001, camera.position); yield 'ceo do menú';
  for (const n of NPCS) if (!n.p.fig) { facerVecino(n); yield 'veciño'; }
  simulate(0.016, true); yield 'vida do menú';
}
async function arrinca() {
  const voa = typeof VOO !== 'undefined' && VOO, passo = (a, b) => { const n = ARR.n; return () => pintaBarra(Math.min(b, a + (b - a) * (ARR.n - n) / ARR.pasos[Q])); };
  setLoad(0.03, 'Pintando texturas de granito e lousa…'); await respira();
  await anacos(ergueVila(), passo(0.03, 0.7));
  await anacos(primeiroCadro());
  setLoad(0.72, 'Espertando a auga e as luces…'); await anacos(progPide(progObxectos(scene)));
  await progAgarda(f => pintaBarra(0.72 + 0.16 * f)); memFase('gardando fachadas'); await memGardado(); memFase('abrindo fachadas'); if (MEM.on) await memPrepara(); memFase('texturas'); const vista = vistaTexturas(); await anacos(sobeTexturas(vista), () => pintaBarra(0.9)); memFase('primeiro debuxo'); await new Promise(agardaXacia); pintaBarra(0.96); draw(); await graficaRemata();
  // o que aínda non se ve vaise preparando detrás, sen facer agardar: a Xacia e o de baixo a auga
  await anacos(progPide([XAM.root, ...rioAgochado(), ...Object.values(XENTE.pezas), VIDA.vaga && VIDA.vaga.m, G.rainMesh].filter(Boolean).flatMap(o => progObxectos(o, true))));
  await anacos(chegaLista());
  ergueVilaEnteira(scene); quietoCopias(scene); quietoEscena(scene);
  setLoad(1, 'Listo'); initXaciaMenu();
  if (voa) await voa.listo();
  const abre = async () => { lastT = performance.now(); requestAnimationFrame(loop); await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))); };
  if (voa) await voa.abre(abre); else { await abre(); $('loading').hidden = true; }
  $('menuMain').hidden = false; memCargou();
  if (!MEM.ios) await anacos(progAgochados());
}
function pintaBarra(f) { if (typeof VOO !== 'undefined' && VOO) VOO.avance(f); else $('loadBar').style.transform = `scaleX(${f})`; }      // a primeira parte da barra é a descarga (js/voo.js)
function setLoad(f, msg) { memFase(msg); pintaBarra(f); $('loadMsg').textContent = trad(msg); }
/* sen a Xacia non hai xogo: a pantalla de carga queda ata que chega o seu modelo; se non chega, dise e ofrécese volver probar */
function agardaXacia(fin) {
  const b = $('btnCarga'), outra = () => { b.hidden = true; xamLoad(); };
  b.textContent = trad('Tentar de novo'); b.onclick = outra; addEventListener('online', () => { if (XAM.fallo) outra(); });
  const mira = () => {
    xamMonta(); if (XAM.ok) { b.hidden = true; return fin(); }
    if (!XAM.fallo) setLoad(0.92 + 0.04 * xamAvance(), XAM.amodo ? 'A conexión vai amodo. Seguimos chamando á Xacia…' : 'Chamando á Xacia…');
    else if (b.hidden) { setLoad(0.92, 'A Xacia non puido chegar. Comproba a conexión e volve probar.'); b.hidden = false; b.focus(); }
    setTimeout(mira, 150);
  };
  mira();
}
// tamaño real do visor: na app instalada o xiro e a pantalla completa non sempre avisan con «resize»
// Cambiar o tamaño borra o lenzo: se se fai despois de debuxar, vese un cadro en negro. Por iso aquí só se apunta
// e axustarVisor() faino xusto antes do seguinte debuxo.
let _vw = 0, _vh = 0, _vpr = 0, _axustar = true, _prNova = 0;
function onResize() { _axustar = true; }
function porResolucion(pr) { _prNova = pr; _axustar = true; }
function axustarVisor() {
  if (!_axustar) return; _axustar = false; if (_prNova) { renderer.setPixelRatio(_prNova); _prNova = 0; }
  const v = $('view'), w = Math.round(v.clientWidth || innerWidth), h = Math.round(v.clientHeight || innerHeight), pr = renderer.getPixelRatio();
  if (!w || !h || (w === _vw && h === _vh && pr === _vpr)) return;   // non refacer o búfer se non cambiou nada (cada vez parpadea en negro)
  _vw = w; _vh = h; _vpr = pr;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
function watchScreen() {
  const later = () => { onResize(); setTimeout(onResize, 250); setTimeout(onResize, 900); };
  for (const ev of ['resize', 'orientationchange', 'pageshow']) addEventListener(ev, later);
  for (const ev of ['fullscreenchange', 'visibilitychange']) document.addEventListener(ev, later);
  if (window.visualViewport) visualViewport.addEventListener('resize', later);
  if (window.ResizeObserver) new ResizeObserver(later).observe($('view'));
  // se Android retira a memoria gráfica (ao cambiar de app), recuperar en vez de quedar en negro
  renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); });
  renderer.domElement.addEventListener('webglcontextrestored', () => { if (!MEM.perdida) location.reload(); });
  later();
}

/* ---------- Ceo, sol, néboa ---------- */
const SKY_VS = `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = vec4(p.xy, p.w * .99999, p.w); }`;
const SKY_FS = `
uniform vec3 sunDir; uniform float night; uniform float time; uniform float rain; uniform float neb; uniform vec3 corNeb; uniform float nivel; uniform vec3 solpor; varying vec3 vDir;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=.5; } return v; }
float estrelas(vec2 p, float lim){ vec2 i=floor(p), f=fract(p)-.5; float h=hash(i); if(h<lim) return 0.; float b=(h-lim)/(1.-lim); vec2 o=(vec2(hash(i+7.3),hash(i+3.1))-.5)*.6; return smoothstep(.10+.12*b,.0,length(f-o))*(.3+.9*b*b); }
/* o solpor de Monforte: a franxa vermella pegada aos montes, laranxa, amarelo, rosa e azul gris arriba, con nubes finas.
   Son cores tal como se ven na pantalla (van despois do mapa de tons). solpor = canto se ve, luz de día que queda, escuro de despois */
vec3 ceoSolpor(vec3 d, float cara){
  float e = max(d.y - .06, 0.) * .75, o = smoothstep(-.35, .95, cara), lume = smoothstep(.45, 1., cara);
  vec3 a = vec3(.96, .27, .05); a = mix(a, vec3(1., .50, .07), smoothstep(.004, .045, e)); a = mix(a, vec3(.98, .68, .31), smoothstep(.035, .095, e));
  a = mix(a, vec3(.88, .70, .54), smoothstep(.08, .15, e)); a = mix(a, vec3(.67, .64, .65), smoothstep(.13, .27, e));
  vec3 b = mix(vec3(.50, .42, .46), vec3(.62, .52, .55), smoothstep(.0, .1, e)); b = mix(b, vec3(.46, .48, .56), smoothstep(.1, .3, e));
  vec3 lado = mix(vec3(.80, .52, .36), vec3(.76, .64, .56), smoothstep(.0, .12, e)); lado = mix(lado, vec3(.56, .56, .60), smoothstep(.1, .3, e));
  vec3 c = mix(b, lado, smoothstep(.0, .6, o)); c = mix(c, a, smoothstep(.5, 1., o));
  c = mix(c, mix(vec3(.42, .46, .55), vec3(.25, .33, .44), smoothstep(.4, .9, e)), smoothstep(.2, .52, e));
  // nubes finas, estiradas: rosadas no alto e acesas preto dos montes
  vec2 uv = d.xz / (d.y + .16); uv = vec2(uv.x * .82 + uv.y * .57, uv.y * .82 - uv.x * .57) + vec2(60. + time * .003, 40.);
  float w = fbm(uv * 1.1 + 4.), f = fbm(vec2(uv.x * 1.1 + w * 1.3, uv.y * 4.2 + w * 2.2)), n = smoothstep(.44, .74, f) * smoothstep(.0, .04, d.y);
  vec3 cn = mix(vec3(.66, .47, .50), vec3(.80, .50, .42), o); cn = mix(cn, vec3(.93, .36, .16), lume * smoothstep(.17, .03, e)); cn = mix(cn, vec3(.45, .43, .50), smoothstep(.2, .6, e) * .7);
  c = mix(c, cn, n * .62);
  c = mix(c, vec3(.99, .80, .48), lume * smoothstep(.55, .32, f) * smoothstep(.02, .06, e) * smoothstep(.16, .08, e) * .45);
  c = mix(c, vec3(.92, .80, .62) * (.75 + .35 * o), solpor.y * .3 * smoothstep(.5, .0, e));                                      // co sol aínda alto, máis dourado
  c *= mix(vec3(1.), mix(vec3(.62, .40, .42), vec3(.20, .25, .38), smoothstep(.0, .22, e + (1. - o) * .2)), solpor.z);          // e despois vaise apagando de arriba a abaixo
  return pow(c, vec3(2.2));
}
void main(){
  vec3 d = normalize(vDir); float h = max(d.y, 0.); float sunH = sunDir.y;
  vec3 zen = mix(vec3(.13,.32,.66), vec3(.008,.012,.035), night);
  vec3 hor = mix(vec3(.62,.74,.86), vec3(.035,.05,.085), night);
  float sunset = smoothstep(.35, -.02, sunH) * (1. - smoothstep(-.02, -.22, sunH));
  vec3 hz = normalize(vec3(d.x, .0001, d.z)); vec3 sz = normalize(vec3(sunDir.x, .0001, sunDir.z));
  float toward = pow(max(dot(hz, sz), 0.), 3.);
  hor = mix(hor, vec3(1., .47, .22), sunset * (.3 + .6 * toward));
  zen = mix(zen, vec3(.28,.3,.5), sunset*.35);
  vec3 col = mix(hor, zen, pow(h, .5));
  col = mix(col, hor * .75, smoothstep(0., -.25, d.y));
  float sd = max(dot(d, normalize(sunDir)), 0.);
  col += vec3(1., .86, .62) * (pow(sd, 1400.) * 22. + pow(sd, 10.) * .22 * (1. - night)) * (1. - rain * .85);
  vec3 md = normalize(vec3(-.35, .55, -.6)); float mv = dot(d, md);
  col += vec3(.85, .9, 1.) * smoothstep(.9993, .9996, mv) * night + vec3(.15,.18,.28)*pow(max(mv,0.),60.)*night*.6;
  float sp = solpor.x * smoothstep(-.03, .0, d.y);                                                        // co solpor de cheo non fai falta debuxar o ceo que tapa
  if (night > .05 && d.y > 0. && sp < .99) { vec2 sp = d.xz / (d.y + .45); float alto = smoothstep(0., .2, d.y) * night * (1. - rain);
    float banda = dot(d, vec3(.3015, .6428, .7043)); float via = exp(-banda * banda * 14.);                  // a Vía Láctea cruza por riba do Colexio
    float po = fbm(sp * 5.); col += vec3(.13, .17, .30) * via * smoothstep(.25, .8, po) * alto * .55;
    float e = estrelas(sp * 58., .93 - via * .10) * .8 + estrelas(sp * 30. + 17., .955) * 1.5;
    col += mix(vec3(1., .93, .82), vec3(.78, .87, 1.), hash(floor(sp * 30.))) * e * alto * (.8 + .2 * sin(time * 2. + sp.x * 90.)); }
  if (d.y > 0. && sp < .99) { vec2 uv = d.xz / (d.y + .07) * 1.4 + vec2(time * .006, time * .0025);
    float c = fbm(uv) * .7 + fbm(uv * 3.1) * .3; float cover = mix(.5, .26, rain); c = smoothstep(cover, cover + .3, c);
    vec3 cc = mix(vec3(1.), vec3(.52, .55, .6), rain); cc = mix(cc, vec3(1., .62, .42), sunset * .7); cc *= mix(1., .06, night);
    float lit = .75 + .25 * pow(sd, 4.); col = mix(col, cc * lit, c * smoothstep(0., .12, d.y) * .92); }
  col = mix(col, vec3(.48, .5, .54) * mix(1., .09, night), rain * .5);
  col = mix(col, corNeb, max(smoothstep(.09, -.02, d.y) * .55, neb * (.35 + .65 * smoothstep(.75, .05, d.y))));
  col = mix(col, corNeb, solpor.x * smoothstep(.0, -.03, d.y));
  gl_FragColor = vec4(col * nivel, 1.);
  #include <tonemapping_fragment>
  if (sp > .002) { vec3 cs = ceoSolpor(d, dot(hz, sz)); cs = mix(cs, vec3(1., .80, .42), clamp(pow(sd, 1400.) * 1.6 + pow(sd, 60.) * .4 * solpor.y, 0., 1.));
    gl_FragColor.rgb = mix(gl_FragColor.rgb, cs * nivel, sp); }
  #include <encodings_fragment>
}`;
/* o ceo reflectido vai máis baixo ca o que se ve: as sombras gardan contraste e o río segue verde */
const ENV_NIVEL = 0.42;
function reflexosDoCeo() {
  const cam = RELEVO.cam, n = skyScene.children[0].material.uniforms.nivel;
  RELEVO.cam = null; n.value = ENV_NIVEL * (1 - 0.35 * sky.material.uniforms.solpor.value.x);                        // sen soltar a cámara, o recorte por distancia descarta os planos do filtro e os reflexos saen negros
  const t = pmrem.fromScene(skyScene, 0.02);
  RELEVO.cam = cam; n.value = 1; return t;
}
function buildSkyAndLights() {
  const skyMat = new THREE.ShaderMaterial({ uniforms: { sunDir: { value: new THREE.Vector3(0, 1, 0) }, night: { value: 0 }, time: { value: 0 }, rain: { value: 0 }, neb: { value: 0 }, corNeb: { value: new THREE.Color(0xa8b8c4) }, nivel: { value: 1 }, solpor: { value: new THREE.Vector3() } }, vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthWrite: false });
  sky = new THREE.Mesh(new THREE.SphereGeometry(2800, 32, 16), skyMat); sky.frustumCulled = false; sky.renderOrder = -1; scene.add(sky);
  skyScene = new THREE.Scene(); skyScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), skyMat));
  pmrem = new THREE.PMREMGenerator(renderer);
  sun = new THREE.DirectionalLight(0xfff1dc, 2.4); sun.castShadow = QS.shadow > 0;
  if (QS.shadow) { sun.shadow.mapSize.set(QS.shadow, QS.shadow); const c = sun.shadow.camera; c.left = c.bottom = -75; c.right = c.top = 75; c.near = 1; c.far = 420; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.035; }
  scene.add(sun, sun.target);
  moon = new THREE.DirectionalLight(0x8fa6d8, 0); moon.position.set(-140, 220, -240); scene.add(moon);
  hemi = new THREE.HemisphereLight(0xbcd2ec, 0x5b5040, 0.6); scene.add(hemi);
  initChuvia(scene);
}
/* o cadrado das sombras vai adiantado cara a onde mira a cámara (detrás fan menos falta) e móvese a saltos dun punto do mapa, que se non os bordos tremen */
const _solC = new THREE.Vector3(), _solA = new THREE.Vector3(), _solB = new THREE.Vector3();
function solEn(focus) {
  _solC.set(focus.x, focus.y, focus.z);
  if (QS.shadow) {
    if (G.started && !CINE.on && !ESC.on) { camera.getWorldDirection(_solA); _solA.y = 0; const l = _solA.length(); if (l > 0.01) _solC.addScaledVector(_solA, 30 / Math.max(l, 0.3)); }
    _solA.set(0, 1, 0).cross(_sunDir).normalize(); _solB.crossVectors(_sunDir, _solA); const q = 150 / QS.shadow; for (const e of [_solA, _solB]) { const d = _solC.dot(e); _solC.addScaledVector(e, Math.round(d / q) * q - d); }
  }
  sun.target.position.copy(_solC); sun.position.copy(_solC).addScaledVector(_sunDir, 160);
}
const _sunDir = new THREE.Vector3(), _c1 = new THREE.Color(), _c2 = new THREE.Color();
let envVello = null, envTimer = 0, lastEnvHour = -99;
function updateSky(dt, focus) {
  G.hour = (G.hour + dt * G.timeScale) % 24; G.absHour = (G.absHour || G.hour) + dt * G.timeScale;
  const h = G.hour, ang = (h - 7.6) / 12 * Math.PI, el = Math.sin(ang) * 0.95, az = -(h - 13.6) / 12 * Math.PI;
  _sunDir.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az) * 0.8 + 0.25).normalize();
  const night = 1 - sstep(-0.14, 0.1, _sunDir.y); G.night = night;
  const u = sky.material.uniforms; u.sunDir.value.copy(_sunDir); u.night.value = night; u.time.value = G.t; updateTempo(dt); u.rain.value = TEMPO.nub; u.neb.value = TEMPO.neb;
  const rain = TEMPO.nub, neb = TEMPO.neb;
  // solpor: medra segundo baixa o sol, está no seu punto cando toca os montes e apágase coa noite. Ao amencer, máis suave; con nubes ou néboa case non se ve
  const sy = _sunDir.y, solp = sstep(0.36, 0.1, sy) * (1 - sstep(-0.13, -0.27, sy)) * (h > 13 ? 1 : 0.6) * (1 - sstep(0.1, 0.7, rain)) * (1 - sstep(0.1, 0.6, neb));
  u.solpor.value.set(solp, sstep(0.04, 0.3, sy), sstep(0, -0.2, sy)); G.luces = Math.max(night, sstep(0.12, -0.03, sy) * 0.9);   // as luces da vila acéndense antes de que sexa noite
  // luz solar
  const low = 1 - sstep(0.05, 0.4, _sunDir.y);
  sun.color.setRGB(1, lerp(0.95, 0.62, low), lerp(0.88, 0.42, low));
  sun.intensity = (1 - night) * lerp(1.75, 0.7, rain) * lerp(1, 0.55, neb) * sstep(0, 0.13, _sunDir.y);   // apágase ao chegar aos montes: máis abaixo, a luz de raso deixaba prados claros en plena sombra
  solEn(focus);
  moon.intensity = night * 0.62; moon.position.set(focus.x - 140, 220, focus.z - 240);
  hemi.intensity = lerp(0.42, 0.34, night) * lerp(1, 0.9, rain) * (1 - 0.25 * solp);
  hemi.color.setRGB(lerp(0.74, 0.46, night), lerp(0.82, 0.52, night), lerp(0.92, 0.72, night));
  hemi.groundColor.setRGB(lerp(0.38, 0.17, night), lerp(0.33, 0.17, night), lerp(0.27, 0.2, night));
  renderer.toneMappingExposure = lerp(0.92, 1.45, night);
  // néboa da cor do horizonte
  const sunset = sstep(0.35, -0.02, sy) * (1 - sstep(-0.02, -0.22, sy));
  _c1.setRGB(0.66, 0.75, 0.84).lerp(_c2.setRGB(0.1, 0.12, 0.18), night).lerp(_c2.setRGB(0.95, 0.6, 0.42), sunset * 0.45).lerp(_c2.setRGB(0.48, 0.5, 0.54).multiplyScalar(lerp(1, 0.12, night)), rain * 0.6).lerp(_c2.setRGB(0.62, 0.66, 0.68).multiplyScalar(lerp(1, 0.16, night)), neb * 0.75);
  _c1.lerp(_c2.setRGB(0.2, 0.125, 0.135).multiplyScalar(lerp(1, 0.3, u.solpor.value.z) * lerp(1, 1.9, u.solpor.value.y)), solp * 0.9);   // os montes quedan en silueta contra o lume
  scene.fog.color.copy(_c1); scene.fog.density = QS.neboa + rain * 0.0007 + TEMPO.chu * 0.0024 + neb * 0.0085 + night * 0.0004; if (appMode()) scene.fog.density *= 1 - 0.2 * solp; u.corNeb.value.copy(_c1);
  // materiais nocturnos
  for (const n of G.nightMats) n.mat.emissiveIntensity = n.base + G.luces * n.k;
  updateLuces(dt);
  updateCharcos(dt);      // chan mollado (js/charcos.js)
  updateLar();            // luces das fiestras, persianas e fume (js/lar.js)
  // mapa de contorno (reflexos) cada certo tempo
  envTimer -= dt;
  if (envTimer <= 0 && (Math.abs(h - lastEnvHour) > (appMode() ? 0.4 : 0.08) || (!appMode() && Math.abs(rain + neb - TEMPO.cambio) > 0.35))) {   // no móbil, menos veces: refacelo a media partida pode dar un escintileo
    envTimer = 2.5; lastEnvHour = h; TEMPO.cambio = rain + neb;
    const nt = reflexosDoCeo();
    if (envVello) envVello.dispose(); envVello = envRT; envRT = nt;   // o anterior aínda pode estar en uso na GPU: libérase na seguinte volta
    scene.environment = nt.texture;
  }
  sky.position.copy(camera.position);
  if (G.drawClock && Math.floor(G.t) % 2 === 0 && G._lastClockMin !== Math.floor(h * 60)) { G._lastClockMin = Math.floor(h * 60); G.drawClock(Math.floor(h), Math.floor((h % 1) * 60)); }
}

/* ---------- Actores iniciais ---------- */
const CAR_MIX = ['compacto', 'compacto', 'compacto', 'berlina', 'berlina', 'suv', 'suv', 'furgoneta', 'deportivo', 'taxi'];
function spawnVehicle(type, x, z, yaw, color) { const v = new Vehicle(type, color || pick(CAR_COLORS), scene); v.place(x, z, yaw); world.vehicles.push(v); return v; }
function pickNodeNear(x, z, r0, r1) {
  NODEGRID.query(x, z, r1, _pnq); const c = _pnq.filter(n => { const d = Math.hypot(n.x - x, n.z - z); return d > r0 && d < r1; });
  return c.length ? pick(c) : null;
}
const _pnq = [];
/* ¿veríase aparecer algo aquí? Os coches e a xente só entran en escena fóra da vista, ou tan lonxe (`r` metros) que non se nota */
function naVista(x, z, r) { return Math.hypot(x - camera.position.x, z - camera.position.z) < r && busNaVista(x, groundH(x, z), z); }
function spawnTraffic(farFrom) {
  for (let tries = 0; tries < 30; tries++) {
    const me = G.player.ped || { x: 0, z: 0 };
    const n = pickNodeNear(me.x, me.z, farFrom ? 90 : 0, 300), e = n && pick(n.edges); if (!e || e.road.type !== 'car' || e.blocked || e.len < 12 || e.wrong || e.road.cls === 'service') continue;
    const s = RR(2, e.len - 2), [x, z, L, ux, uz] = lanePoint(n, e.to, e.road, s);
    if (farFrom && (Math.hypot(x - farFrom.x, z - farFrom.z) < 70 || naVista(x, z, 250))) continue;
    if (world.vehicles.some(v => Math.hypot(v.x - x, v.z - z) < 12)) continue;
    const v = spawnVehicle(pick(CAR_MIX), x, z, Math.atan2(ux, uz));
    v.ai = { mode: 'traffic', cruise: RR(10, 13.5), stuck: 0, ignore: 0 }; aiSetEdge(v, n, e);
    const fwd = v.ai.cruise * 0.6; v.vx = ux * fwd; v.vz = uz * fwd;
    v.driverCol = { shirt: pick(SHIRT), skin: pick(SKIN), hair: pick(HAIR) };
    return v;
  }
  return null;
}
function* spawnActors() {
  world.skids = new Skids(scene); world.smoke = new Smoke(scene);
  world.train = new Train(scene);
  // a Xacia: un peón invisible leva a posición e as colisións; o modelo 3D ponno xaciamodel.js
  const RESERVE = 8; // veciños que se converten nos personaxes da historia (js/personaxes.js)
  world.crowd = new Crowd(scene, QS.peds + QS.mais + 1 + RESERVE);
  const pp = world.crowd.add({ state: 'player' });
  pp.x = G.startPos.x; pp.z = G.startPos.z; pp.yaw = G.startPos.yaw; pp.y = groundH(pp.x, pp.z); G.player.ped = pp;
  yield 'multitude'; prazasRepasa(); yield 'prazas'; yield* initBus(); yield 'bus';   // js/bus.js: o único autobús (antes dos aparcados: quita as prazas que lle estorban)
  // aparcados
  const spots = G.parking.filter(sp => Math.hypot(sp.x - pp.x, sp.z - pp.z) < 300).sort(() => R() - 0.5).slice(0, QS.parked);
  for (const s of spots) { const v = spawnVehicle(pick(['compacto', 'compacto', 'berlina', 'suv', 'furgoneta', 'suv', 'compacto']), s.x, s.z, s.yaw); v.sleep = true; yield 'aparcados'; }
  for (const s of G.taxiStand) { const v = spawnVehicle('taxi', s.x, s.z, s.yaw); v.sleep = true; }
  // tráfico
  for (let i = 0; i < QS.traffic; i++) { spawnTraffic(pp); yield 'tráfico'; }
  // peóns
  const C = world.crowd, max = QS.peds;
  const seats = G.seats.slice().sort(() => R() - 0.5).slice(0, Math.min(G.seats.length, Math.round(max * 0.28)));
  for (const s of seats) { const p = C.add({ state: 'seat', seat: s, home: 'seat' }); if (!p) break; p.x = s.x; p.z = s.z; p.y = 0; }
  const areas = [['cardeal', 0.14], ['park', 0.16], ['castle', 0.08], ['plaza', 0.06], ['station', 0.06], ['paseo', 0.06]];
  for (const [a, f] of areas) for (let i = 0; i < Math.round(max * f); i++) { const p = C.add({ state: 'wander', area: a, home: 'wander', walkSpeed: RR(1.0, 1.45) }); if (!p) break; const [x, z] = randomAreaPoint(a); p.x = x; p.z = z; p.y = groundH(x, z); p.timer = RR(0, 6); }
  const nearNodes = NODES.filter(n => Math.hypot(n.x - pp.x, n.z - pp.z) < 260 && n.edges.some(e => e.road.urban && e.road.type !== 'track'));
  while (C.peds.length < max + 1 + RESERVE) {
    const n = pick(nearNodes.length ? nearNodes : NODES); const e = pick(n.edges); const t = R();
    const p = C.add({ state: 'walk', home: 'walk', walkSpeed: RR(1.1, 1.55) }); if (!p) break;
    p.from = n; p.edge = e; p.side = R() < 0.5 ? -1 : 1;
    const off = pedOffset(e.road);
    const dx = e.to.x - n.x, dz = e.to.z - n.z, L = Math.hypot(dx, dz) || 1;
    p.x = n.x + dx * t + (-dz / L) * off * p.side; p.z = n.z + dz * t + (dx / L) * off * p.side; p.y = groundH(p.x, p.z);
  }
  spawnPersonaxes(); xenteComeza();
}
/* ==========================================================
   ENTRADA: teclado, rato, táctil, mando
   ========================================================== */
const keys = {}; const IN = { mx: 0, my: 0, run: false, jump: false, tail: false, muda: false };
const touch = { active: false, jx: 0, jy: 0, id: null, camId: null, lx: 0, ly: 0 };
let camYaw = Math.PI, camPitch = 0.28, camIdle = 9;
function setupInput() {
  addEventListener('keydown', e => {
    if (e.repeat) { keys[e.code] = true; return; }
    keys[e.code] = true;
    if (!G.started) return;
    if (!$('caderno').hidden) { if (['Escape', 'KeyB'].includes(e.code)) { pechaCaderno(); e.preventDefault(); } return; }
    if (G.paused) { if (e.code === 'Escape' || e.code === 'KeyP') { togglePause(false); e.preventDefault(); } return; }
    if (ESC.on) { if (['Space', 'Enter', 'Escape'].includes(e.code)) { escPreme(e.code); e.preventDefault(); } return; }
    if (G.cine) return;
    if (FOTO.on) { if (['Escape', 'KeyV'].includes(e.code)) pechaFoto(); else if (e.code === 'KeyF' || e.code === 'Enter') gardaFoto(); else if (e.code === 'KeyG') $('fotoPose').click(); e.preventDefault(); return; }
    if (!$('travel').hidden) { if (e.code === 'Escape') { closeTravel(); e.preventDefault(); } return; }
    if (G.mapOpen) { if (['Escape', 'KeyM'].includes(e.code)) { toggleMap(false); e.preventDefault(); } else if (e.code === 'KeyY') quickTravel(); return; }
    if (e.code === 'Escape' || e.code === 'KeyP') { togglePause(true); e.preventDefault(); return; }
    if (G.dialog) { if (['Space', 'Enter'].includes(e.code)) { dialogAdvance(); e.preventDefault(); } return; }
    if (e.code === 'Enter' && accionPreme()) { e.preventDefault(); return; }
    if (e.code === 'KeyC') cycleCam();
    if (e.code === 'KeyM') toggleMap();
    if (e.code === 'KeyY') quickTravel();
    if (e.code === 'KeyV') abreFoto();
    if (e.code === 'KeyB') { abreCaderno(true); e.preventDefault(); }
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  });
  addEventListener('keyup', e => { keys[e.code] = false; escSolta(e.code); });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  const cv = renderer.domElement;
  cv.addEventListener('click', () => { if (G.started && !G.paused && !isTouch && cv.requestPointerLock) { try { const r = cv.requestPointerLock(); if (r && r.catch) r.catch(() => { }); } catch (e) { } } });
  let dragging = false, lx = 0, ly = 0;
  cv.addEventListener('mousedown', e => { dragging = true; lx = e.clientX; ly = e.clientY; });
  addEventListener('mouseup', () => dragging = false);
  addEventListener('mousemove', e => {
    if (!G.started || G.paused) return;
    let dx = 0, dy = 0;
    if (document.pointerLockElement === cv) { dx = e.movementX; dy = e.movementY; }
    else if (dragging) { dx = e.clientX - lx; dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; }
    if (dx || dy) { if (FOTO.on) { FOTO.yaw -= dx * 0.005; FOTO.pit = clamp(FOTO.pit + dy * 0.004, -0.6, 1.35); } else camXira(dx * 0.0032, dy * 0.0026); }
  });
  addEventListener('wheel', e => { if (!G.started || G.paused || G.mapOpen || !$('travel').hidden) return; const k = Math.sign(e.deltaY) * 0.8; if (FOTO.on) FOTO.d = clamp(FOTO.d + k, 1.2, 14); else { camDist = clamp(camDist + k, 3, 14); camGarda(); } }, { passive: true });
  // táctil
  const joy = $('joy'), knob = $('joyKnob');
  const joyStart = (t) => { const r = joy.getBoundingClientRect(); touch.cx = r.left + r.width / 2; touch.cy = r.top + r.height / 2; touch.id = t.identifier; joyMove(t); };
  const joyMove = (t) => { const dx = t.clientX - touch.cx, dy = t.clientY - touch.cy, R0 = 52, l = Math.hypot(dx, dy), k = l > R0 ? R0 / l : 1; touch.jx = dx * k / R0; touch.jy = dy * k / R0; knob.style.transform = `translate(${dx * k}px,${dy * k}px)`; };
  joy.addEventListener('touchstart', e => { e.preventDefault(); joyStart(e.changedTouches[0]); }, { passive: false });
  addEventListener('touchmove', e => {
    for (const t of e.changedTouches) {
      if (t.identifier === touch.id) joyMove(t);
      if (t.identifier === touch.camId) { const dx = t.clientX - touch.lx, dy = t.clientY - touch.ly; if (FOTO.on) { FOTO.yaw -= dx * 0.006; FOTO.pit = clamp(FOTO.pit + dy * 0.004, -0.6, 1.35); } else camXira(dx * 0.006, dy * 0.004); touch.lx = t.clientX; touch.ly = t.clientY; }
    }
  }, { passive: true });
  const endT = e => { for (const t of e.changedTouches) { if (t.identifier === touch.id) { touch.id = null; touch.jx = touch.jy = 0; knob.style.transform = ''; } if (t.identifier === touch.camId) touch.camId = null; } };
  addEventListener('touchend', endT); addEventListener('touchcancel', endT);
  cv.addEventListener('touchstart', e => { for (const t of e.changedTouches) if (t.clientX > innerWidth * 0.4 && touch.camId === null) { touch.camId = t.identifier; touch.lx = t.clientX; touch.ly = t.clientY; } }, { passive: true });
  const hold = (id, on, off) => { const b = $(id); b.addEventListener('touchstart', e => { e.preventDefault(); b.classList.add('on'); on(); }, { passive: false }); const solta = e => { e.preventDefault(); b.classList.remove('on'); off && off(); }; b.addEventListener('touchend', solta, { passive: false }); b.addEventListener('touchcancel', solta, { passive: false }); };
  hold('tbHand', () => { IN.tHand = true; }, () => { IN.tHand = false; }); hold('tbTail', () => { IN.tTail = true; }, () => { IN.tTail = false; });
  hold('tbCam', () => cycleCam()); hold('tbMap', () => { if (!G.dialog) toggleMap(); }); hold('tbPause', () => togglePause());
  // botóns do menú
  $('dialog').addEventListener('click', () => dialogAdvance()); $('btnResume').onclick = () => togglePause(false);
  $('optQuality').onchange = e => { try { localStorage.setItem(QUALITY_KEY, e.target.value); memPon(MEM.LEVE, 0); memPon(MEM.FIRME, 0); memPon(MEM.ALIVIO, 0); } catch (er) { } $('qNote').hidden = false; };
  $('optTime').onchange = e => { G.hour = +e.target.value; envTimer = 0; lastEnvHour = -99; };
  $('optRain').value = TEMPO.modo; $('optRain').onchange = e => tempoModo(e.target.value);
  $('btnMapClose').onclick = () => toggleMap(false);
  $('btnTravel').onclick = () => openTravel();
  $('hbMap').onclick = () => toggleMap(true);
  { const mm = document.querySelector('.mm'); if (mm) mm.onclick = e => { e.stopPropagation(); if (!G.cine && !G.dialog && !ESC.on) toggleMap(true); }; }
  $('hbTravel').onclick = () => quickTravel();
  $('btnTravelClose').onclick = () => closeTravel();
  document.querySelectorAll('[data-wp]').forEach(b => b.onclick = () => { const [x, z] = b.dataset.wp.split(',').map(Number); setWaypoint(x, z); toggleMap(false); });
  $('btnReset').onclick = () => { togglePause(false); toggleMap(false); viaxar({ n: 'Ponte Vella', ...G.startPos }); };
  initFoto(); initOpcions(); initEscena(); initEpilogo(); initInterface();
  addEventListener('gamepadconnected', () => toast('Mando conectado'));
}
const isTouch = matchMedia('(pointer: coarse)').matches;
function readInput() {
  IN.mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  IN.my = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  IN.run = !!(keys.ShiftLeft || keys.ShiftRight); IN.jump = !!keys.Space; IN.tail = !!keys.KeyE;
  if (touch.id !== null) {
    IN.mx = touch.jx; IN.my = -touch.jy;
    IN.run = Math.hypot(touch.jx, touch.jy) > 0.92;
  }
  if (IN.tHand) IN.jump = true;
  if (IN.tTail) IN.tail = true;
  // mando
  const gp = navigator.getGamepads ? [...navigator.getGamepads()].find(g => g && g.connected) : null;
  if (gp) {
    const ax = gp.axes, b = gp.buttons, dz = v => Math.abs(v) < 0.15 ? 0 : v;
    if (dz(ax[0])) IN.mx = ax[0];
    if (dz(ax[1])) IN.my = -ax[1];
    if ((b[0] && b[0].pressed) || (b[2] && b[2].pressed)) IN.jump = true;
    if (b[3] && b[3].pressed) IN.tail = true;
    if (b[10] && b[10].pressed) IN.run = true;
    if (dz(ax[2]) || dz(ax[3])) { if (FOTO.on) { FOTO.yaw -= dz(ax[2]) * 0.04; FOTO.pit = clamp(FOTO.pit + dz(ax[3]) * 0.03, -0.6, 1.35); } else camXira(dz(ax[2]) * 0.05, dz(ax[3]) * 0.03); }
    const press = (i, fn) => { const p = b[i] && b[i].pressed; if (p && !IN['gp' + i]) fn(); IN['gp' + i] = p; };
    press(9, () => togglePause()); press(5, cycleCam); press(8, () => { if (!ESC.on && !G.dialog) toggleMap(); }); press(1, () => { if (ESC.on) escPreme('mando'); else if (G.dialog) dialogAdvance(); else if (!accionPreme()) pechaFoto(); }); press(0, () => { if (ESC.on) escPreme('mando'); else if (G.dialog) dialogAdvance(); });
    if (!IN.gp0 && !IN.gp1) escSolta('mando');
  }
  // nos diálogos e na viaxe non se move; o botón que pechou o diálogo ten que soltarse antes de volver valer (se non, a Xacia saltaba soa)
  if (G.dialog || G.cine || ESC.on) { IN.muda = true; IN.mx = IN.my = 0; IN.run = false; }
  if (IN.muda) { if (!G.dialog && !G.cine && !ESC.on && !IN.jump && !IN.tail) IN.muda = false; IN.jump = IN.tail = false; }
}

/* ==========================================================
   CÁMARA
   ========================================================== */
const camLook = new THREE.Vector3();   // a cámara de xogo está en js/camara.js
/* cámara do menú: voo cinematográfico polos monumentos */
let TOUR = [];
function updateMenuCam(dt) {
  G._tourT = (G._tourT || 0) + dt;
  if (!TOUR.length) return;
  const seg = 9, i = Math.floor(G._tourT / seg) % TOUR.length, f = (G._tourT % seg) / seg, a = TOUR[i];
  const drift = (f - 0.5) * 18;
  const dx = a.l[0] - a.p[0], dz = a.l[2] - a.p[2], L = Math.hypot(dx, dz), sx = -dz / L, sz = dx / L;
  camera.position.set(a.p[0] + sx * drift, a.p[1] + f * 3, a.p[2] + sz * drift);
  camera.lookAt(a.l[0], a.l[1], a.l[2]); camera.fov = 55; camera.updateProjectionMatrix();
  $('tourName').textContent = trad(a.n);
  $('tourName').style.opacity = f < 0.08 ? f / 0.08 : f > 0.9 ? (1 - f) / 0.1 : 1;
}

/* ==========================================================
   HUD, minimapa e mapa completo
   ========================================================== */
let mapBase, MAPS = 1.2; // px por metro
/* o mapa debúxase en dúas follas, a vila e o norte, para non gastar memoria no oco que queda entre elas. MAPO é o conxunto */
const mapFolla = (x0, z0, x1, z1) => ({ x: x0, z: z0, w: x1 - x0, h: z1 - z0 });
const MAPF = [mapFolla(MAP.minX - 20, MAP.minZ - 20, MAP.maxX + 20, MAP.maxZ + 20)]; MAPF.push(Object.assign(mapFolla(NORTE_BB.x0 - 20, NORTE_BB.z0 - 20, NORTE_BB.x1 + 20, MAP.minZ - 20), { k: 0.5 }), mapFolla(NORTEV_BB.x0 - 20, NORTEV_BB.z0 - 20, NORTEV_BB.x1 + 20, MAP.minZ - 20));     // a de Ribas Altas, a metade de nitidez
const MAPO = NORTE ? mapFolla(MAP.minX - 20, NORTE_BB.z0 - 20, Math.max(MAP.maxX, NORTE_BB.x1) + 20, MAP.maxZ + 20) : MAPF[0];
function buildMinimapBase() {
  mapBase = MAPF.map(f => { const E = MAPS * (f.k || 1), c = cnv(Math.ceil(f.w * E), Math.ceil(f.h * E)), x = c.getContext('2d');
    x.fillStyle = '#17221e'; x.fillRect(0, 0, c.width, c.height);
    drawMapLayers(x, (wx, wz) => [(wx - f.x) * E, (wz - f.z) * E], E, { x0: f.x, x1: f.x + f.w, z0: f.z, z1: f.z + f.h }); return { c, f }; });
}
/* capas vectoriais do mapa (minimapa e mapa grande con zoom) */
function drawMapLayers(x, P, SC, vis) {
  const inView = pts => { if (!vis) return true; for (let i = 0; i < pts.length; i += Math.max(1, pts.length >> 3)) { const [a, b] = pts[i]; if (a > vis.x0 && a < vis.x1 && b > vis.z0 && b < vis.z1) return true; } const [a, b] = pts[0], [c2, d] = pts[pts.length - 1]; return (Math.min(a, c2) < vis.x1 && Math.max(a, c2) > vis.x0 && Math.min(b, d) < vis.z1 && Math.max(b, d) > vis.z0); };
  const poly = (pts, fill) => { if (!inView(pts)) return; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(...P(a, b)) : x.moveTo(...P(a, b))); x.closePath(); x.fillStyle = fill; x.fill(); };
  const line = (pts, col, w) => { x.strokeStyle = col; x.lineWidth = w; x.lineJoin = 'round'; x.lineCap = 'round'; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(...P(a, b)) : x.moveTo(...P(a, b))); x.stroke(); };
  poly(URBAN, '#1f2d28'); if (NORTE) poly(URBAN_N, '#1f2d28'); for (const p of RIBAS_DATOS.urban) poly(p, '#1f2d28');
  // monte
  const [hx, hz] = P(HILL.x, HILL.z); const g = x.createRadialGradient(hx, hz, 10, hx, hz, HILL.r1 * SC); g.addColorStop(0, '#2c4433'); g.addColorStop(1, 'rgba(31,45,40,0)'); x.fillStyle = g; x.beginPath(); x.arc(hx, hz, HILL.r1 * SC, 0, 7); x.fill();
  // áreas de OSM
  for (const a of AREAS) {
    const col = { park: '#2d4c36', grass: '#2b4834', wood: '#26412e', cemetery: '#33463a', pitch: '#346b3c', stadium: '#346b3c', play: '#3d5c42', parking: '#2c3834', plaza: '#4a5a52', platform: '#56605a' }[a.t];
    if (col) poly(a.p, col);
  }
  // río
  for (const P of REGATO.treitos) line(P, '#3f7d9c', Math.max(1.5, 3.4 * SC));
  for (let i = 0; i < RIVER.length - 1; i++) line([RIVER[i], RIVER[i + 1]], '#3f7d9c', Math.max(2, (RIVER_W[i] + RIVER_W[i + 1] - 3) * SC));
  // edificios
  x.fillStyle = '#34483f';
  for (const b of [...G.buildingsList, ...(MUSEO.plantas || []).map(poly => ({ poly }))]) if (b.poly) { if (!inView(b.poly)) continue; x.beginPath(); b.poly.forEach(([a, c2], i) => i ? x.lineTo(...P(a, c2)) : x.moveTo(...P(a, c2))); x.closePath(); x.fill(); }
  for (const z of G.monumentZones) poly(z, '#556650');
  for (const [z, c] of (G.mapExtra || [])) poly(z, c);
  // vías do tren
  for (const r of OSM.rails) line(r.p, '#6b5d4a', Math.max(1.5, 2.2 * SC));
  // rúas (primeiro as pequenas)
  const order = { track: 0, path: 1, service: 2, ped: 3, car: 4 };
  const sorted = ROADS.slice().sort((a, b) => (order[a.type] - order[b.type]) || (a.major - b.major));
  for (const r of sorted) {
    if (!inView(r.pts)) continue;
    if (r.type === 'track' && r.liso) continue;      // era o regato (js/regato.js)
    if (r.type === 'track') line(r.pts, '#4c5c50', 2 * SC);
    else if (r.type === 'path') line(r.pts, '#5f7368', Math.max(1, 1.8 * SC));
    else if (r.type === 'ped') line(r.pts, '#93a69a', r.w * SC);
    else line(r.pts, r.major ? '#f3f0e4' : '#cdd3c9', Math.max(2, (r.w + (r.sw ? 1.5 : 0)) * SC));
  }
}
const mini = { c: null, x: null };
function drawMinimap() {
  // hai pasos da historia sen minimapa: guían os aros e o sinal. Se o xogador marca un sitio no mapa grande, volve saír
  { const X = XA.mission, S = X && !X.done && X.def.steps[X.s], v = !!(S && S.senMapa) && !G.waypoint; if (mini.sen !== v) { mini.sen = v; document.body.classList.toggle('sen-mapa', v); } if (v) return; }
  if (MINIMA.on && (mini.n = (mini.n || 0) + 1) % 2) return;
  if (!mini.c) { mini.c = $('mini'); mini.x = mini.c.getContext('2d'); }
  const c = mini.c, x = mini.x, S = c.width, me = G.player.ped, zoom = 1.5;
  const scale = 1.2 / zoom * (S / 200);
  x.save(); x.clearRect(0, 0, S, S); x.beginPath(); x.arc(S / 2, S / 2, S / 2 - 2, 0, 7); x.clip();
  x.fillStyle = '#17221e'; x.fillRect(0, 0, S, S);
  const rot = camYaw;
  x.translate(S / 2, S / 2); x.rotate(rot);
  const sc = scale / MAPS;
  for (const { c: m, f } of mapBase) x.drawImage(m, -(me.x - f.x) * MAPS * sc, -(me.z - f.z) * MAPS * sc, m.width * sc / (f.k || 1), m.height * sc / (f.k || 1));
  const W = (wx, wz) => [(wx - me.x) * MAPS * sc, (wz - me.z) * MAPS * sc];
  // ruta GPS
  const GT = G.waypoint || G.curTarget;
  if (G.route && G.route.length > 0 && GT) {
    // ruta grosa amarela con bordo escuro (igual ca as frechas do chan)
    const pts = (typeof GUIA !== 'undefined' && GUIA.poly) ? GUIA.poly.pts : [[me.x, me.z], ...G.route.map(n => [n.x, n.z]), [GT.x, GT.z]];
    const path = () => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(...W(a, b)) : x.moveTo(...W(a, b))); };
    x.lineJoin = 'round'; x.lineCap = 'round';
    path(); x.strokeStyle = 'rgba(8,14,12,.85)'; x.lineWidth = 13; x.stroke();
    path(); x.strokeStyle = '#ffd23a'; x.lineWidth = 8; x.stroke(); }
  // tren
  if (G.trainBox) { const [a, b] = W(world.train.x, world.train.z); x.save(); x.translate(a, b); x.rotate(-world.train.yaw); x.fillStyle = '#e8e2d2'; x.fillRect(-3, -world.train.len / 2 * MAPS * sc, 6, world.train.len * MAPS * sc); x.restore(); }
  x.restore();
  // marcadores (con borde)
  const blip = (wx, wz, col, shape) => {
    let [a, b] = W(wx, wz); const ca = Math.cos(rot), sa = Math.sin(rot); let px = a * ca - b * sa, py = a * sa + b * ca; const R0 = S / 2 - 10, l = Math.hypot(px, py); if (l > R0) { px *= R0 / l; py *= R0 / l; }
    x.save(); x.translate(S / 2 + px, S / 2 + py); x.fillStyle = col; x.strokeStyle = '#111'; x.lineWidth = 2;
    if (shape === 'sq') { x.fillRect(-6, -6, 12, 12); x.strokeRect(-6, -6, 12, 12); } else { x.beginPath(); x.arc(0, 0, 6.5, 0, 7); x.fill(); x.stroke(); }
    x.restore();
  };
  for (const [a, b, cor, f] of actMarcas()) if (RET.on || Math.hypot(a - me.x, b - me.z) < 125) blip(a, b, cor, f);
  if (G.curTarget) blip(G.curTarget.x, G.curTarget.z, '#ff4d4d');
  if (G.waypoint) blip(G.waypoint.x, G.waypoint.z, '#ff4d4d');
  // xogador
  x.save(); x.translate(S / 2, S / 2); x.rotate(rot - G.player.ped.yaw + Math.PI);
  x.scale(1.35, 1.35); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 4; x.fillStyle = '#fff'; x.strokeStyle = '#0d1512'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -9); x.lineTo(6.5, 7); x.lineTo(0, 3.5); x.lineTo(-6.5, 7); x.closePath(); x.fill(); x.stroke(); x.restore();
  // norte
  const r0 = S / 2 - 11;
  const npx = S / 2 + (0 * Math.cos(rot) - (-r0) * Math.sin(rot)), npy = S / 2 + (0 * Math.sin(rot) + (-r0) * Math.cos(rot));
  x.fillStyle = '#111'; x.beginPath(); x.arc(npx, npy, 8, 0, 7); x.fill(); x.fillStyle = '#f2ecdc'; x.font = '700 11px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('N', npx, npy + 1);
}
function toggleMap(force) {
  const el = $('mapOverlay'), show = force !== undefined ? force : el.hidden;
  el.hidden = !show; G.mapOpen = show;
  if (show) { if (document.exitPointerLock) document.exitPointerLock(); mapViewInit(); drawFullMap(); }
}
/* ---------- mapa a pantalla completa con zoom e desprazamento ---------- */
const MV = { cx: 0, cz: 0, s: 1, min: 0.3, max: 14, drag: null, moved: false, pts: new Map(), raf: 0 };
function mapViewInit() {
  const c = $('fullmap'), r = c.getBoundingClientRect(), dpr = devicePixelRatio;
  c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
  MV.min = Math.min(c.width / MAPO.w, c.height / MAPO.h);
  if (!MV.init) { MV.init = true; const me = G.player.ped; MV.cx = me.x; MV.cz = me.z; MV.s = Math.max(MV.min, 1.6 * dpr); }
  MV.s = clamp(MV.s, MV.min, MV.max * dpr);
  if (!MV.bound) { MV.bound = true; mapBindInput(c); addEventListener('resize', () => { if (G.mapOpen) { mapViewInit(); drawFullMap(); } }); }
}
const mapW2S = (wx, wz) => { const c = $('fullmap'); return [c.width / 2 + (wx - MV.cx) * MV.s, c.height / 2 + (wz - MV.cz) * MV.s]; };
const mapS2W = (sx, sy) => { const c = $('fullmap'); return [MV.cx + (sx - c.width / 2) / MV.s, MV.cz + (sy - c.height / 2) / MV.s]; };
function mapRedraw() { if (MV.raf) return; MV.raf = requestAnimationFrame(() => { MV.raf = 0; drawFullMap(); }); }
function mapZoomAt(sx, sy, k) {
  const [wx, wz] = mapS2W(sx, sy), dpr = devicePixelRatio;
  MV.s = clamp(MV.s * k, MV.min, MV.max * dpr);
  const c = $('fullmap'); MV.cx = wx - (sx - c.width / 2) / MV.s; MV.cz = wz - (sy - c.height / 2) / MV.s; mapRedraw();
}
function mapBindInput(c) {
  const dpr = () => devicePixelRatio, rel = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * dpr(), (e.clientY - r.top) * dpr()]; };
  c.addEventListener('wheel', e => { e.preventDefault(); const [sx, sy] = rel(e); mapZoomAt(sx, sy, Math.pow(1.0018, -e.deltaY)); }, { passive: false });
  c.addEventListener('dblclick', e => { const [sx, sy] = rel(e); mapZoomAt(sx, sy, 2); });
  c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); MV.pts.set(e.pointerId, rel(e)); MV.moved = false; MV.down = rel(e); if (MV.pts.size === 2) { const [p1, p2] = [...MV.pts.values()]; MV.pinch = { d: Math.hypot(p1[0] - p2[0], p1[1] - p2[1]), s: MV.s }; } });
  c.addEventListener('pointermove', e => {
    if (!MV.pts.has(e.pointerId)) return; const prev = MV.pts.get(e.pointerId), cur = rel(e); MV.pts.set(e.pointerId, cur);
    if (MV.pts.size === 2 && MV.pinch) { const [p1, p2] = [...MV.pts.values()], d = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]), mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2; const k = (MV.pinch.s * d / MV.pinch.d) / MV.s; mapZoomAt(mx, my, k); MV.moved = true; return; }
    const dx = cur[0] - prev[0], dy = cur[1] - prev[1];
    if (Math.hypot(cur[0] - MV.down[0], cur[1] - MV.down[1]) > 6 * dpr()) MV.moved = true;
    if (MV.moved) { MV.cx -= dx / MV.s; MV.cz -= dy / MV.s; mapRedraw(); }
  });
  const up = e => {
    const wasOne = MV.pts.size === 1; MV.pts.delete(e.pointerId); if (MV.pts.size < 2) MV.pinch = null;
    if (wasOne && !MV.moved && e.type === 'pointerup') { const [sx, sy] = rel(e); const [wx, wz] = mapS2W(sx, sy); setWaypoint(wx, wz); mapRedraw(); }
  };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  const btn = (id, fn) => { const b = $(id); if (b) b.onclick = e => { e.stopPropagation(); fn(); }; };
  btn('mapZin', () => mapZoomAt(c.width / 2, c.height / 2, 1.6));
  btn('mapZout', () => mapZoomAt(c.width / 2, c.height / 2, 1 / 1.6));
  btn('mapMe', () => { const me = G.player.ped; MV.cx = me.x; MV.cz = me.z; MV.s = Math.max(MV.s, 3 * dpr()); mapRedraw(); });
  btn('mapAll', () => { MV.cx = MAPO.x + MAPO.w / 2; MV.cz = MAPO.z + MAPO.h / 2; MV.s = MV.min; mapRedraw(); });
}
function drawFullMap() {
  const c = $('fullmap'), x = c.getContext('2d'), dpr = devicePixelRatio, s = MV.s;
  x.fillStyle = '#131c19'; x.fillRect(0, 0, c.width, c.height);
  const [x0, z0] = mapS2W(0, 0), [x1, z1] = mapS2W(c.width, c.height);
  // base rápida cando o zoom é pequeno; vectorial cando te achegas
  if (s / dpr < 1.4) { const k = s / MAPS; x.imageSmoothingEnabled = true; { const [ox, oy] = mapW2S(MAPO.x, MAPO.z); x.fillStyle = '#17221e'; x.fillRect(ox, oy, MAPO.w * s, MAPO.h * s); } for (const { c: m, f } of mapBase) { const [ox, oy] = mapW2S(f.x, f.z); x.drawImage(m, ox, oy, m.width * k / (f.k || 1), m.height * k / (f.k || 1)); } }
  else { x.fillStyle = '#17221e'; const [ox, oy] = mapW2S(MAPO.x, MAPO.z); x.fillRect(ox, oy, MAPO.w * s, MAPO.h * s); drawMapLayers(x, mapW2S, s, { x0: x0 - 30, x1: x1 + 30, z0: z0 - 30, z1: z1 + 30 }); }
  // ruta GPS
  const GT = G.waypoint || G.curTarget; if (G.route && G.route.length > 0 && GT) { const me = G.player.ped; const path = () => { x.beginPath(); x.moveTo(...mapW2S(me.x, me.z)); for (const n of G.route) x.lineTo(...mapW2S(n.x, n.z)); x.lineTo(...mapW2S(GT.x, GT.z)); }; x.lineJoin = 'round'; x.lineCap = 'round'; path(); x.strokeStyle = 'rgba(8,14,12,.85)'; x.lineWidth = Math.max(8 * dpr, 2.6 * s + 3 * dpr); x.stroke(); path(); x.strokeStyle = '#ffd23a'; x.lineWidth = Math.max(5 * dpr, 2.6 * s); x.stroke(); }
  // nomes das rúas ao achegarse
  if (s / dpr >= 2.2) {
    const seen = new Set(), fs = Math.round(clamp(4.2 * s / dpr, 11, 17) * dpr);
    x.font = `600 ${fs}px "Barlow Condensed", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const r of ROADS) {
      if (!r.name || r.type === 'path' || r.type === 'track' || seen.has(r.name) || r.len * s < x.measureText(r.name).width * 1.1) continue;
      const m = roadPoint(r, r.len / 2), [sx, sy] = mapW2S(m.x, m.z); if (sx < 0 || sy < 0 || sx > c.width || sy > c.height) continue;
      seen.add(r.name);
      let ang = Math.atan2(m.uz, m.ux); if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI;
      x.save(); x.translate(sx, sy); x.rotate(ang); x.lineWidth = 3 * dpr; x.strokeStyle = 'rgba(20,24,20,.85)'; x.strokeText(r.name, 0, 0); x.fillStyle = '#f4efe2'; x.fillText(r.name, 0, 0); x.restore();
    }
  }
  // zonas e lugares
  x.font = `700 ${Math.round(clamp(15 * Math.sqrt(s / dpr), 13, 22) * dpr)}px "Barlow Condensed", sans-serif`; x.fillStyle = 'rgba(240,232,214,.92)'; x.textAlign = 'center';
  if (s / dpr < 2.2) for (const L of G.mapLabels || []) { const [a, b] = mapW2S(L[1], L[2]); x.lineWidth = 3 * dpr; x.strokeStyle = 'rgba(15,18,15,.7)'; x.strokeText(trad(L[0]), a, b); x.fillText(trad(L[0]), a, b); }
  else for (const z of G.namedZones || []) { if (!z.n || z.p.length < 3) continue; const [cx, cz] = polyCentroid(z.p), [a, b] = mapW2S(cx, cz); if (a < 0 || b < 0 || a > c.width || b > c.height) continue; x.font = `700 ${Math.round(13 * dpr)}px "Barlow Condensed", sans-serif`; x.lineWidth = 3 * dpr; x.strokeStyle = 'rgba(15,18,15,.8)'; x.strokeText(trad(z.n).toUpperCase(), a, b); x.fillStyle = '#ffd98a'; x.fillText(trad(z.n).toUpperCase(), a, b); }
  x.textAlign = 'left';
  for (const [q, w, cor, f] of actMarcas()) { const [a, b] = mapW2S(q, w), r = 6.5 * dpr; x.fillStyle = cor; x.strokeStyle = '#111'; x.lineWidth = 2 * dpr; x.beginPath(); if (f) x.rect(a - r, b - r, r * 2, r * 2); else x.arc(a, b, r, 0, 7); x.fill(); x.stroke(); }
  if (G.curTarget) { const [a, b] = mapW2S(G.curTarget.x, G.curTarget.z); x.fillStyle = '#ffd54a'; x.strokeStyle = '#111'; x.lineWidth = 2 * dpr; x.beginPath(); x.arc(a, b, 8 * dpr, 0, 7); x.fill(); x.stroke(); }
  if (G.waypoint) { const [a, b] = mapW2S(G.waypoint.x, G.waypoint.z); x.fillStyle = '#ff4d4d'; x.strokeStyle = '#111'; x.lineWidth = 2 * dpr; x.beginPath(); x.arc(a, b, 8 * dpr, 0, 7); x.fill(); x.stroke(); }
  const me = G.player.ped, [px, py] = mapW2S(me.x, me.z), yaw = me.yaw;
  x.save(); x.translate(px, py); x.rotate(Math.PI - yaw); x.scale(dpr * 1.3, dpr * 1.3); x.fillStyle = '#fff'; x.strokeStyle = '#0d1512'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -9); x.lineTo(6.5, 7); x.lineTo(0, 3.5); x.lineTo(-6.5, 7); x.closePath(); x.fill(); x.stroke(); x.restore();
  // escala
  const m100 = 100 * s; x.fillStyle = 'rgba(15,18,15,.8)'; x.fillRect(c.width - m100 - 30 * dpr, c.height - 34 * dpr, m100 + 20 * dpr, 24 * dpr); x.fillStyle = '#f2ecdc'; x.fillRect(c.width - m100 - 20 * dpr, c.height - 18 * dpr, m100, 3 * dpr); x.font = `600 ${12 * dpr}px Barlow Condensed, sans-serif`; x.textAlign = 'center'; x.fillText(Math.round(100 / 0.65) + ' m', c.width - m100 / 2 - 20 * dpr, c.height - 24 * dpr);
}
function setWaypoint(x, z) {
  if (x === null) { G.waypoint = null; G.route = null; return; }
  G.waypoint = { x, z }; G._routeT = 0; toast('Destino marcado no GPS');
}
function updateRoute(dt) {
  const me = G.player.ped;
  // destino: o marcado polo xogador ou, se non hai, o obxectivo da misión
  const T = G.waypoint || G.curTarget;
  if (!T) { G.route = null; G._routeTo = null; return; }
  if (G.waypoint && Math.hypot(me.x - G.waypoint.x, me.z - G.waypoint.z) < 12) { setWaypoint(null); toast('Chegaches ao destino'); return; }
  if (G._routeTo !== T && !(G._routeTo && Math.hypot(G._routeTo.x - T.x, G._routeTo.z - T.z) < 6)) G._routeT = 0;
  G._routeTo = T;
  G._routeT -= dt; if (G._routeT > 0) return; G._routeT = 1.2;
  // valen tamén rúas peonís, escaleiras e camiños (se non, as prazas peonís quedaban sen ruta)
  G.route = pathTo(nearestNode(me.x, me.z), nearestNode(T.x, T.z), false) || null;
}
let toastT = 0;
function toast(t, dur = 3.2) { const el = $('toast'); el.textContent = trad(t); el.classList.add('show'); toastT = dur; }
function bigMsg(a, b) { $('bigA').textContent = trad(a); $('bigB').textContent = trad(b || ''); const el = $('big'); el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); }
let lastZone = '', zoneT = 0;
function updateHUD(dt) {
  const pl = G.player, me = pl.ped;
  const hh = Math.floor(G.hour), mm = Math.floor((G.hour % 1) * 60); $('clock').textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  const z = zoneName(me.x, me.z); if (z !== lastZone) { lastZone = z; $('zone').textContent = trad(z); $('zone').classList.add('show'); zoneT = 3.5; }
  // número de portal máis próximo da rúa onde estás (enderezos do Catastro)
  else if (G.addrGrid && (updateHUD._t = (updateHUD._t || 0) - dt) < 0) { updateHUD._t = 0.4;
    let bn = null, bd = 9; for (let gx = Math.floor((me.x - 9) / 20); gx <= Math.floor((me.x + 9) / 20); gx++) for (let gz = Math.floor((me.z - 9) / 20); gz <= Math.floor((me.z + 9) / 20); gz++) for (const o of G.addrGrid.get(gx + ',' + gz) || []) { if (o.s !== z) continue; const d = Math.hypot(o.x - me.x, o.z - me.z); if (d < bd) { bd = d; bn = o.n; } }
    const t = bn ? `${z}, ${bn}` : trad(z); if ($('zone').textContent !== t) { $('zone').textContent = t; if (bn) { $('zone').classList.add('show'); zoneT = Math.max(zoneT, 2); } } }
  zoneT -= dt; if (zoneT < 0) $('zone').classList.remove('show');
  toastT -= dt; if (toastT < 0) $('toast').classList.remove('show');
}

/* ==========================================================
   SON (WebAudio sintetizado)
   ========================================================== */
G.sfx = (() => {
  let ac = null, master, noiseBuf, amb = {};
  const nothing = () => { };
  const api = { init, update, esperta, crash: nothing, thud: nothing, splash: nothing, horn: nothing, scream: nothing, trainHorn: nothing, campa: nothing, ding: nothing, win: nothing, whoosh: nothing };
  function init() {
    if (ac) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ac.createGain(); master.gain.value = 0.8; master.connect(ac.destination);
    const comp = ac.createDynamicsCompressor(), filtro = ac.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 20000; comp.connect(filtro); filtro.connect(master); api.out = comp; api.filtro = filtro;
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = (b + 0.02 * w) / 1.02; d[i] = w * 0.5 + b * 3; }
    const loopNoise = (type, f, q, g) => { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const gn = ac.createGain(); gn.gain.value = g; s.connect(fl); fl.connect(gn); gn.connect(comp); s.start(); return gn; };
    amb.city = loopNoise('lowpass', 260, 0.5, 0.05); amb.river = loopNoise('bandpass', 900, 0.6, 0);
    amb.wind = loopNoise('highpass', 900, 0.5, 0); amb.rain = loopNoise('highpass', 2500, 0.3, 0);
    // grilos: un ton agudo que vibra a golpes
    { const o = ac.createOscillator(), a = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(), r = ac.createOscillator(), rg = ac.createGain(), rm = ac.createGain(); amb.grilos = ac.createGain(); o.frequency.value = 4250; a.gain.value = 0.5; l.type = 'square'; l.frequency.value = 27; lg.gain.value = 0.5; l.connect(lg); lg.connect(a.gain); rm.gain.value = 0.5; r.type = 'square'; r.frequency.value = 1.35; rg.gain.value = 0.5; r.connect(rg); rg.connect(rm.gain); o.connect(a); a.connect(rm); rm.connect(amb.grilos); amb.grilos.gain.value = 0; amb.grilos.connect(comp); o.start(); l.start(); r.start(); }
    api.ac = ac;
    Object.assign(api, { crash, thud, splash, horn, scream, trainHorn, campa, ding, win, whoosh, step, jump, land, tail, voz });
  }
  /* acende o son se está parado. O iPhone pode negarse (unha chamada, outra app co son, a volta á páxina): inténtase de novo de cando en vez e,
     sobre todo, ao tocar a pantalla, que é cando máis caso fai. Un fallo aquí nunca chega ao xogador: séguese xogando sen son */
  let espera = 0, fallos = 0;
  function esperta(toque) {
    if (!ac || ac.state === 'running' || ac.state === 'closed' || document.hidden) return; const now = performance.now(); if (!toque && now < espera) return;
    espera = now + Math.min(8000, 1000 * 2 ** fallos); const falla = () => { fallos++; };
    try { if (toque && fallos) ac.suspend().catch(() => { }); ac.resume().then(() => { fallos = 0; }, falla); } catch (e) { falla(); }     // tras un fallo hai que apagalo antes de volver acendelo
  }
  for (const e of ['pointerup', 'touchend', 'keydown']) addEventListener(e, () => esperta(true), { capture: true, passive: true });
  const atten = o => { if (!o) return 1; const d = Math.hypot(camera.position.x - (o.x || 0), camera.position.z - (o.z || 0)); return clamp(1 - d / 120, 0, 1) ** 1.6; };
  function burst(dur, f, vol, type = 'lowpass') { if (vol < 0.002) return; const s = ac.createBufferSource(); s.buffer = noiseBuf; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; const g = ac.createGain(); const t = ac.currentTime; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(fl); fl.connect(g); g.connect(api.out); s.start(t, Math.random()); s.stop(t + dur); }
  function tone(f, dur, type, vol, f2, delay = 0) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay; o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(api.out); o.start(t); o.stop(t + dur + 0.05); }
  function arp(fs, step, type, vol) { fs.forEach((f, i) => tone(f, step * 2.2, type, vol, null, i * step)); }
  function crash(k, o) { const a = atten(o); if (a < 0.02) return; burst(0.35 + k * 0.4, 1800, 0.5 * k * a); burst(0.25, 120, 0.8 * k * a); }
  function thud(k, o) { const a = atten(o); if (a < 0.02) return; burst(0.2, 200, 0.6 * k * a); }
  function splash(o) { burst(1.0, 1400, 0.45 * atten(o), 'bandpass'); }
  function horn(o, v = 1) { const a = atten(o) * v; if (a < 0.02) return; tone(415, 0.45, 'square', 0.07 * a); tone(523, 0.45, 'square', 0.06 * a); }
  function scream(o) { const a = atten(o); if (a < 0.05) return; tone(500 + Math.random() * 200, 0.35, 'sine', 0.05 * a, 900); }
  function trainHorn(o) { const a = Math.max(0.15, atten(o)); tone(311, 1.6, 'sawtooth', 0.05 * a); tone(392, 1.6, 'sawtooth', 0.045 * a); }
  function campa(o) { const a = atten(o); if (a < 0.02) return; tone(1180, 0.3, 'triangle', 0.05 * a); tone(1770, 0.18, 'sine', 0.018 * a); }      // campá do paso a nivel
  function ding() { arp([784, 1175], 0.08, 'sine', 0.14); }                                  // aro, anaco ou paso superado
  function win() { arp([587, 740, 880, 1175, 880, 1175], 0.12, 'triangle', 0.14); }          // capítulo superado
  function whoosh() { burst(0.35, 1100, 0.22, 'bandpass'); tone(320, 0.22, 'sine', 0.04, 720); }
  // pasos: seco na pedra, brando na herba, oco na tella
  function step(chan, k) { const f = chan === 'herba' ? 420 : chan === 'tella' ? 900 : 1500; burst(chan === 'herba' ? 0.09 : 0.05, f * (0.85 + Math.random() * 0.3), 0.13 * k, chan === 'herba' ? 'lowpass' : 'bandpass'); if (chan === 'tella') tone(190 + Math.random() * 40, 0.05, 'triangle', 0.03 * k); }
  function jump() { burst(0.16, 700, 0.12, 'bandpass'); tone(240, 0.14, 'sine', 0.03, 420); }
  function land(k) { burst(0.12 + k * 0.1, 260, 0.35 * k); }
  function tail() { burst(0.4, 750, 0.3, 'bandpass'); tone(180, 0.25, 'sine', 0.06, 520); }           // impulso da cola
  // voces dos bichos
  function voz(k, o, v = 1) {
    const a = atten(o) * v; if (a < 0.03) return;
    if (k === 'cua') for (let i = 0; i < 3; i++) { tone(330 - i * 25, 0.11, 'sawtooth', 0.045 * a, 230, i * 0.17); tone(990, 0.08, 'square', 0.008 * a, 700, i * 0.17); }
    else if (k === 'onda') { burst(1.1, 520, 0.24 * a, 'lowpass'); burst(0.7, 1700, 0.07 * a, 'bandpass'); tone(150, 0.9, 'sine', 0.05 * a, 330); }
    else if (k === 'crista') { tone(620 * v, 0.28, 'sine', 0.06, 930 * v); burst(0.4, 3400, 0.08, 'bandpass'); }
    else if (k === 'achado') { [659, 880, 1109, 1319].forEach((f, i) => tone(f, 0.5, 'sine', 0.09 * a, null, i * 0.09)); burst(0.5, 3200, 0.05 * a, 'bandpass'); }
    else if (k === 'fala') { const f = 210 * v * (0.94 + Math.random() * 0.12); tone(f, 0.055, 'triangle', 0.03); }
    else if (k === 'capitulo') { [220, 330, 440].forEach((f, i) => tone(f, 1.6, 'sine', 0.05, null, i * 0.16)); burst(1.4, 500, 0.04, 'lowpass'); }
    else if (k === 'secano') { tone(52, 2.6, 'sawtooth', 0.09, 34); burst(2.4, 160, 0.14, 'lowpass'); }
    else if (k === 'brillo') { tone(1760, 0.35, 'sine', 0.022 * a); tone(2637, 0.3, 'sine', 0.012 * a, null, 0.07); }
    else if (k === 'fogo') { tone(74, 0.7, 'sine', 0.2 * a, 38); burst(0.9, 230, 0.3 * a, 'lowpass'); }                       // fogo de artificio, lonxe e redondo
    else if (k === 'chispas') burst(1.3, 5200, 0.035 * a, 'highpass');
    else if (k === 'miau') { tone(520, 0.22, 'triangle', 0.05 * a, 860); tone(860, 0.32, 'triangle', 0.045 * a, 470, 0.2); }
    else if (k === 'ronron') for (let i = 0; i < 16; i++) tone(i % 8 < 4 ? 52 : 46, 0.055, 'sawtooth', 0.05 * a, null, i * 0.07);
    else if (k === 'pinga') { const f = 700 + Math.random() * 500; tone(f, 0.09, 'sine', 0.06 * a, f * 1.9); tone(f * 1.5, 0.08, 'sine', 0.035 * a, f * 2.6, 0.09); }
    else if (k === 'garza') { tone(300, 0.34, 'sawtooth', 0.05 * a, 190); tone(455, 0.3, 'square', 0.014 * a, 270); burst(0.3, 900, 0.07 * a, 'bandpass'); }      // un berro rouco
    else if (k === 'oca') for (let i = 0; i < 2; i++) { tone(470 + i * 60, 0.17, 'sawtooth', 0.05 * a, 330, i * 0.21); tone(1240, 0.13, 'square', 0.01 * a, 860, i * 0.21); }
    else if (k === 'lontra') for (let i = 0; i < 2; i++) tone(2100, 0.12, 'sine', 0.04 * a, 3000, i * 0.18);
    else if (k === 'chif') for (let i = 0; i < 3; i++) tone(5200, 0.09, 'sine', 0.035 * a, 6100, i * 0.15);                   // asubío agudo do martiño
    else if (k === 'aplauso') for (let i = 0; i < 24; i++) { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + Math.random() * 0.8; s.buffer = noiseBuf; fl.type = 'bandpass'; fl.frequency.value = 1100 + Math.random() * 1100; fl.Q.value = 1.2; g.gain.setValueAtTime(0.13 * a * (0.5 + Math.random() * 0.5), t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.045); s.connect(fl); fl.connect(g); g.connect(api.out); s.start(t, Math.random()); s.stop(t + 0.06); }
    else if (k === 'aleteo') for (let i = 0; i < 9; i++) { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + i * 0.055 + Math.random() * 0.02; s.buffer = noiseBuf; fl.type = 'bandpass'; fl.frequency.value = 700 + Math.random() * 500; g.gain.setValueAtTime(0.13 * a * (1 - i / 10), t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05); s.connect(fl); fl.connect(g); g.connect(api.out); s.start(t, Math.random()); s.stop(t + 0.06); }
  }
  let zonaT = 0; const Z = { verde: 0, urbe: 1 };
  function update(dt) {
    if (!ac) return;
    esperta();
    const me = G.player.ped, now = ac.currentTime;
    master.gain.setTargetAtTime(G.paused ? 0.0 : 0.8 * VOLUME, now, 0.1);
    amb.river.gain.setTargetAtTime(clamp(1 - (riverDist(me.x, me.z) - 10) / 40, 0, 1) * 0.06, now, 0.3);
    amb.wind.gain.setTargetAtTime(XA.st === 'ground' || XA.st === 'dive' ? 0 : clamp((me.speed || 0) / 30, 0, 1) * 0.07 + clamp((me.y - groundH(me.x, me.z) - 4) / 24, 0, 1) * 0.022, now, 0.2);
    // baixo a auga todo soa apagado
    if (api.filtro) api.filtro.frequency.setTargetAtTime(CAM.baixo ? 480 : 20000, now, 0.08);
    updateMusica(dt, ac, api.out);
    amb.rain.gain.setTargetAtTime(TEMPO.chu * 0.05, now, 1);
    // cada zona soa ao seu: rúa, verde, tellado
    if ((zonaT -= dt) < 0) { zonaT = 0.7; const pq = G.parkCenter ? Math.hypot(me.x - G.parkCenter.x, me.z - G.parkCenter.z) : 1e9; Z.urbe = isUrban(me.x, me.z) && pq > 90 ? 1 : 0.35; Z.verde = pq < 90 || !isUrban(me.x, me.z) ? 1 : riverDist(me.x, me.z) < 45 ? 0.6 : 0.15; }
    const alto = clamp((me.y - groundH(me.x, me.z)) / 25, 0, 1);
    amb.city.gain.setTargetAtTime(0.05 * Z.urbe * (1 - alto * 0.6) * (1 - G.night * 0.45), now, 0.6);
    amb.grilos.gain.setTargetAtTime(CAM.baixo ? 0 : clamp((G.night - 0.5) * 2, 0, 1) * Z.verde * (1 - TEMPO.chu) * 0.011, now, 0.8);
    // paxaros de día onde hai verde
    if (G.night < 0.3 && !CAM.baixo && TEMPO.chu < 0.3 && dt > 0 && Math.random() < dt * 0.65 * Z.verde) { const f = RR(2400, 3600); tone(f, 0.08, 'sine', 0.02, f * 1.3); tone(f * 1.1, 0.07, 'sine', 0.015, f * 1.5, 0.1); }
  }
  return api;
})();

/* ==========================================================
   PAUSA / MENÚ
   ========================================================== */
function startGame() {
  SINTONIA.acaba(); rioQuentaXa();
  G.sfx.init();
  G.started = true; G.paused = false; document.body.classList.add('playing'); $('menu').classList.add('ingame'); $('menu').hidden = true; $('hud').hidden = false; if (isTouch) $('touch').hidden = false;
  G.hour = +$('optTime').value; if (TEMPO.modo !== 'cambia') tempoPon(TEMPO.modo, true);
  camYaw = G.startPos.yaw + Math.PI; camPitch = 0.22; camera._init = 0; touch.id = touch.camId = null;
}
function togglePause(force) {
  if (!G.started) return;
  G.paused = force !== undefined ? force : !G.paused; menuVista(''); if (G.paused) gardaSitio(true);
  $('menu').hidden = !G.paused; $('btnPlay').hidden = $('btnNew').hidden = true; $('btnResume').hidden = $('btnReset').hidden = $('btnFoto').hidden = $('btnCaderno').hidden = false;
  if (G.paused && document.exitPointerLock) document.exitPointerLock();
  updateMenuStats(); actMenu();
}

/* ==========================================================
   BUCLE PRINCIPAL
   ========================================================== */
/* opcións que se aplican ao momento */
let VOLUME = (() => { try { const v = localStorage.getItem('xaciacabe_vol'); return v === null ? 1 : clamp(+v || 0, 0, 1); } catch (e) { return 1; } })();
function initOpcions() {
  const v = $('optVol'), s = $('optSens');
  const pon = (el, val) => { let b = el.options[0]; for (const o of el.options) if (Math.abs(o.value - val) < Math.abs(b.value - val)) b = o; el.value = b.value; };
  pon(v, VOLUME); pon(s, CAM.sens);
  v.onchange = () => { VOLUME = +v.value; try { localStorage.setItem('xaciacabe_vol', VOLUME); } catch (e) { } SINTONIA.volume(); };
  s.onchange = () => { CAM.sens = +s.value; camGarda(); };
  const m = $('optMus'); pon(m, MUS.vol); m.onchange = () => { MUS.vol = +m.value; localPon('xaciacabe_musica', m.value); SINTONIA.volume(); };
  const e = $('optEstilo'); e.value = MUS.estilo; e.onchange = () => { MUS.estilo = e.value; localPon('xaciacabe_estilo', e.value); MUS.P = null; MUS.pausa = 0.6; };
  // ao saír da pestana ou apagar a pantalla, o xogo queda en pausa e cala
  document.addEventListener('visibilitychange', () => { if (!document.hidden) return; if (G.started && !G.paused && !FOTO.on) togglePause(true); if (G.sfx.ac) try { G.sfx.ac.suspend().catch(() => { }); } catch (e) { } });
}
let lastT = 0, fpsAcc = 0, fpsN = 0;
const _cc = [];
function draw() { axustarVisor(); relevoBegin(scene, camera); if (MINIMA.on) minimaDebuxa(); else renderer.render(scene, camera); if (CINE.on) cineDespois(); relevoEnd(); }
function loop(now) {
  if (MEM.perdida || renderer.getContext().isContextLost()) return;     // sen tarxeta gráfica non hai nada que debuxar: vaise volver abrir (js/memoria.js)
  requestAnimationFrame(loop);
  let dt = Math.min(0.05, (now - lastT) / 1000); G.real = Math.min(0.25, (now - lastT) / 1000); lastT = now;
  memPasa(dt); const real = dt; if (G.paused || G.mapOpen || FOTO.on) dt = G.started ? 0 : dt;
  G.t += dt;
  if (!G.started) { updateMenuCam(Math.min(0.05, (now - (loop._l || now)) / 1000) || 0.016); loop._l = now; simulate(0.016, true); updateSky(0.016, camera.position); if (!MEM.ios) rioQuenta(0.016); chegaTexturas(real, true); if (PROG.estrea) progEstrea(); draw(); return; }
  const xoga = dt > 0 && !document.hidden, t0 = performance.now(); if (dt > 0) {
    readInput();
    simulate(dt, false);
    updateCamera(dt);
    updateSky(dt, G.player.ped); rioAtmosfera(dt);
    updatePersonaxes(dt); updateXaciaMission(dt); updateEpilogo(dt); updateActividades(dt); updateRoute(dt); updateGuide(dt); updateHUD(dt); updateInterface(dt); drawMinimap();
  }
  else if (FOTO.on) updateFoto(real);
  G.sfx.update(dt); updateSons(dt); chegaTexturas(real, !dt || CINE.on || !!G.dialog);
  if (PROG.estrea && !dt) progEstrea(); draw(); if (xoga && loop.xogaba) nitidezMide(now - loop.antes, performance.now() - t0); loop.xogaba = xoga; loop.antes = now;     // js/nitidez.js
  // resolución dinámica: baixa a densidade de píxeles se o equipo non chega a ~35 fps
  if (dt > 0 && !window.__test && !appMode()) { fpsAcc += dt; fpsN++; if (fpsAcc > 3) { const avg = fpsAcc / fpsN; const pr = renderer.getPixelRatio(); if (avg > 0.029 && pr > 0.6) { porResolucion(Math.max(0.6, pr - 0.15)); } else if (avg < 0.017 && pr < Math.min(devicePixelRatio, QS.pr) - 0.01) { porResolucion(Math.min(Math.min(devicePixelRatio, QS.pr), pr + 0.1)); } fpsAcc = 0; fpsN = 0; } }
}
function simulate(dt, menu) {
  const pl = G.player;
  // vehículos (subpasos)
  const steps = 2, h = dt / steps;
  const me = menu ? camera.position : pl.ped;
  updateBus(dt);
  for (const v of world.vehicles) {
    if (v === BUS.v) continue;
    const d = Math.hypot(v.x - me.x, v.z - me.z);
    v.root.visible = d < 300;
    if (v.ai) { if (d < 320) aiDrive(v, dt, world); else { v.inp.throttle = 0; } }
    if (d > 320 && v.ai && !v.driver) continue;
    if (vehAgarda(v)) { v.vx = v.vz = v.r = 0; continue; }
    for (let s = 0; s < steps; s++) { const x0 = v.x, z0 = v.z, g0 = v.yaw; v.update(h); if (vehTopa(v, x0, z0, g0)) { v.x = x0; v.z = z0; v.yaw = g0; v.vx = v.vz = v.r = 0; } }   // se topa coa Xacia, para en seco
  }
  collideVehicles(world.vehicles.filter(v => Math.hypot(v.x - me.x, v.z - me.z) < 200));
  for (const v of world.vehicles) {
    if (!v.root.visible) continue; v.sync(dt);
    // fume e marcas
    if (v.skid && v.onGround && v.speed > 3) { const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), lx = Math.cos(v.yaw), lz = -Math.sin(v.yaw); for (const s of [-1, 1]) { const wx = v.x - fx * v.t.wb / 2 + lx * s * v.t.W * 0.42, wz = v.z - fz * v.t.wb / 2 + lz * s * v.t.W * 0.42; world.skids.mark(v.id * 2 + (s > 0 ? 1 : 0), wx, v.y, wz); if (R() < 0.35) world.smoke.emit(wx, v.y + 0.3, wz, RR(-0.5, 0.5), RR(0.4, 1), RR(-0.5, 0.5), 0.8, 1.4, 0xdedede, 0.35); } }
    if (v.health < 35 && R() < 0.25) world.smoke.emit(v.x + Math.sin(v.yaw) * v.t.L * 0.35, v.y + 1.1, v.z + Math.cos(v.yaw) * v.t.L * 0.35, RR(-0.3, 0.3), 1.6, RR(-0.3, 0.3), 1.0, 2, v.health < 10 ? 0x222222 : 0x777777, 0.55);
  }
  // atropelos (vehículo contra peón)
  const peds = world.crowd.peds;
  for (const v of world.vehicles) {
    const sp = v.speed; if (sp < 2) continue;
    for (const p of peds) {
      if (p === pl.ped || !p.visible || p.state === 'down' || p.state === 'hidden') continue;
      if (Math.abs(p.x - v.x) > 4 || Math.abs(p.z - v.z) > 4) continue;
      for (const c of v.worldCircles(_cc)) {
        if (Math.hypot(p.x - c.x, p.z - c.z) < v.rad + 0.3 && Math.abs(p.y - v.y) < 1.5) {
          if (knockDown(p, v.vx, v.vz)) { v.vx *= 0.92; v.vz *= 0.92; }
          break;
        }
      }
    }
  }
  // peóns
  const todos = menu || CINE.on; XENTE.cadro++;
  for (let i = 0; i < peds.length; i++) { const p = peds[i]; if (p === pl.ped) continue; p.pasa = todos ? dt : xenteQuenda(p, i, dt); if (p.pasa) pedThink(p, p.pasa, world); }
  if (!menu) {
    updatePobo(dt); updateEstampas(dt); updateAdestramento(dt); updateVilanova(dt); updateLuca(dt); updateConcello(dt);
    if (G.cine) updateViaxe(dt); else if (CINE.on) XA.t += dt; else xaciaFoot(dt);
  }
  // á Xacia debúxaa sempre o seu modelo 3D: o peón do xogador só leva a posición e nunca se ve
  const vis = pl.ped.visible; pl.ped.visible = false;
  for (const p of peds) if (p.pasa !== 0) world.crowd.pose(p);   // os que hoxe non lles toca quedan como estaban
  updateFiguras(); xentePasa(dt); pl.ped.visible = vis; updateXaciaModel(dt);
  world.crowd.flush();
  world.smoke.update(dt);
  // tren
  world.train.update(dt); updatePaso(dt);
  // xestión do tráfico: retirar coches lonxanos e repoñer
  if (!menu) {
    G._trafT = (G._trafT || 0) - dt;
    if (G._trafT <= 0) {
      G._trafT = 1;
      const me2 = pl.ped;
      for (let i = world.vehicles.length - 1; i >= 0; i--) {
        const v = world.vehicles[i];
        const d = Math.hypot(v.x - me2.x, v.z - me2.z);
        if (v.ai && v.ai.mode === 'traffic' && (d > 300 || (v.ai.respawn && d > 60 && !naVista(v.x, v.z, 250)))) { v.remove(scene); world.vehicles.splice(i, 1); }
      }
      const nT = world.vehicles.filter(v => v.ai && v.ai.mode === 'traffic').length;
      if (nT < QS.traffic) spawnTraffic(me2);
      poboReparte(me2); estampasRepasa(me2);      // js/pobo.js e js/estampas.js
      // coches aparcados: os que quedan moi lonxe pasan a prazas libres preto do xogador
      let moved = 0;
      for (const v of world.vehicles) {
        if (moved > 2 || !v.sleep || v.ai || v.type === 'taxi') continue;
        if (Math.hypot(v.x - me2.x, v.z - me2.z) < 380) continue;
        const cand = G.parking.filter(sp => { const d = Math.hypot(sp.x - me2.x, sp.z - me2.z); return d > 110 && d < 300 && !naVista(sp.x, sp.z, 250) && !world.vehicles.some(o => Math.hypot(o.x - sp.x, o.z - sp.z) < 5); });
        if (!cand.length) break; const sp = pick(cand); v.place(sp.x, sp.z, sp.yaw); v.sleep = true; moved++;
      }
    }
  }
  // auga e animacións
  if (MAT.water.normalMap) { MAT.water.normalMap.offset.x = G.t * 0.012; MAT.water.normalMap.offset.y = G.t * 0.004; }
  for (const a of G.anims) a(G.t);
  updateRio(dt);
  updateNatureza(dt); updateChuvia(dt); updateVida(dt); updateFarois(dt); updateFogos(dt); updateZambullida(dt); updateSinal(dt); updateLixo(dt); if (!menu) { updateSegredos(dt); updatePostes(); }
}

boot();
