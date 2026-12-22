'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · o tempo que vai
   Claro, nubrado, chuvia e néboa, con paso amodo dun a outro.
   Todo o que depende do tempo (ceo, luz, chan mollado, río, son,
   animais) le estes tres números: nub, chu e neb, de 0 a 1.
   ========================================================== */
const TEMPO_KEY = 'xaciacabe_tempo';
const TEMPO_TIPOS = {
  claro:   { nub: 0,    chu: 0, neb: 0,    peso: 4, dura: [110, 200], di: 'Escampa' },
  nubrado: { nub: 0.8,  chu: 0, neb: 0.12, peso: 3, dura: [70, 130],  di: 'Anúbrase' },
  chuvia:  { nub: 1,    chu: 1, neb: 0.22, peso: 2, dura: [60, 110],  di: 'Empeza a chover' },
  neboa:   { nub: 0.5,  chu: 0, neb: 1,    peso: 1, dura: [60, 100],  di: 'Baixa a néboa do Cabe' },
};
const TEMPO = { modo: 'cambia', est: 'claro', resta: 140, nub: 0, chu: 0, neb: 0, mollado: 0, cambio: 0 };
try { const m = localStorage.getItem(TEMPO_KEY); if (m === 'cambia' || TEMPO_TIPOS[m]) TEMPO.modo = m; } catch (e) { }
function tempoPon(est, xa) {
  const T = TEMPO_TIPOS[est]; if (!T) return; TEMPO.est = est; TEMPO.resta = T.dura[0] + Math.random() * (T.dura[1] - T.dura[0]);
  if (xa) { TEMPO.nub = T.nub; TEMPO.chu = T.chu; TEMPO.neb = T.neb; TEMPO.mollado = T.chu; envTimer = 0; lastEnvHour = -99; }
}
function tempoModo(m) { TEMPO.modo = m; try { localStorage.setItem(TEMPO_KEY, m); } catch (e) { } if (m !== 'cambia') tempoPon(m); }
function updateTempo(dt) {
  if (TEMPO.modo === 'cambia' && G.started) {
    TEMPO.resta -= dt;
    if (TEMPO.resta <= 0) {
      // nunca de chuvia a néboa nin ao revés: primeiro pasa por nubrado
      const ops = Object.keys(TEMPO_TIPOS).filter(k => k !== TEMPO.est && (TEMPO.est === 'nubrado' || k === 'nubrado' || (TEMPO.est !== 'chuvia' && k === 'neboa') || k === 'claro'));
      let s = 0; for (const k of ops) s += TEMPO_TIPOS[k].peso; let r = Math.random() * s, e = ops[0]; for (const k of ops) { r -= TEMPO_TIPOS[k].peso; if (r <= 0) { e = k; break; } }
      tempoPon(e); if (!G.dialog) toast(TEMPO_TIPOS[e].di, 2.6);
    }
  }
  const T = TEMPO_TIPOS[TEMPO.est], k = Math.min(1, dt * 0.22);
  TEMPO.nub = lerp(TEMPO.nub, T.nub, k); TEMPO.neb = lerp(TEMPO.neb, T.neb, k * 0.8);
  // primeiro cóbrese o ceo e despois chove; ao escampar, primeiro deixa de chover
  TEMPO.chu = lerp(TEMPO.chu, T.chu && TEMPO.nub > 0.55 ? 1 : 0, Math.min(1, dt * 0.4)); if (TEMPO.chu < 0.01) TEMPO.chu = 0;
  TEMPO.mollado = TEMPO.chu > TEMPO.mollado ? lerp(TEMPO.mollado, TEMPO.chu, Math.min(1, dt * 0.35)) : Math.max(0, TEMPO.mollado - dt / 70);   // as lousas tardan en secar
  G.rain = TEMPO.chu > 0.25;
}
/* gotas que caen arredor da cámara e salpican onde tocan: rúa, tellado ou río */
let _gotas = null;
function initChuvia(scene) {
  // cada pinga é un fío fino que cae nunha caixa arredor da cámara; faino todo a tarxeta gráfica
  const n = QS.rain, g = new THREE.InstancedBufferGeometry(), az = new Float32Array(n * 3); for (let i = 0; i < az.length; i++) az[i] = Math.random();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aAz', new THREE.InstancedBufferAttribute(az, 3)); g.instanceCount = n;
  G.rainMesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: RIO.U.uT, uForza: { value: 0 }, uCor: { value: new THREE.Color() } },
    vertexShader: `attribute vec3 aAz; uniform float uT; varying float vA; varying float vX;
void main(){ vec3 B = vec3(34., 22., 34.), q = aAz * B; float v = 15. + aAz.x * 5.; q += vec3(.09, -1., .05) * v * uT; q = mod(q - cameraPosition, B) - B * .5;
  float d = length(q.xz); vec3 w = cameraPosition + q + vec3(-.09, 1., -.05) * position.y * (.5 + .35 * aAz.z); vec3 dr = normalize(vec3(-q.z, 0., q.x)); w += dr * position.x * (.0035 + d * .00055);
  vA = smoothstep(.8, 2.5, d) * smoothstep(17., 11., d) * (1. - position.y * .7); vX = position.x; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
    fragmentShader: 'uniform float uForza; uniform vec3 uCor; varying float vA; varying float vX; void main(){ gl_FragColor = vec4(uCor, vA * uForza * (1. - vX * vX)); }' }));
  G.rainMesh.frustumCulled = false; G.rainMesh.renderOrder = 5; G.rainMesh.visible = false; scene.add(G.rainMesh);
  const N = Q === 'high' ? 90 : Q === 'med' ? 50 : 24, rg = new THREE.RingGeometry(0.55, 1, 10); rg.rotateX(-Math.PI / 2);
  const m = new THREE.InstancedMesh(rg, new THREE.MeshBasicMaterial({ color: 0xc8d8e4, transparent: true, opacity: 0.38, depthWrite: false }), N); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.visible = false; m.userData.vivo = true; m.renderOrder = 3; scene.add(m);
  _gotas = { m, o: new THREE.Object3D(), L: Array.from({ length: N }, () => ({ t: Math.random(), x: 0, y: -99, z: 0 })) };
}
function updateChuvia(dt) {
  const c = TEMPO.chu, ve = c > 0.02 && !CAM.baixo, R0 = G.rainMesh; if (!R0) return;
  R0.visible = ve; _gotas.m.visible = ve && G.started; if (!ve) return;
  R0.geometry.instanceCount = Math.floor(QS.rain * c); R0.material.uniforms.uForza.value = 0.6 * c; R0.material.uniforms.uCor.value.setRGB(0.78, 0.84, 0.9).multiplyScalar(lerp(1, 0.4, G.night));
  if (!G.started || !(dt > 0)) return;
  const me = G.player.ped, o = _gotas.o;
  _gotas.L.forEach((q, i) => {
    q.t += dt / 0.32; if (q.t >= 1) { q.t = Math.random() * 0.25; const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * 11; q.x = me.x + Math.cos(a) * r; q.z = me.z + Math.sin(a) * r; q.y = Math.random() < c ? xaFloor(q.x, q.z, me.y + 6) + 0.05 : -99; }
    o.position.set(q.x, q.y, q.z); o.scale.setScalar(0.03 + q.t * 0.1); o.updateMatrix(); _gotas.m.setMatrixAt(i, o.matrix);
  });
  _gotas.m.instanceMatrix.needsUpdate = true;
}
