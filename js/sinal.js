'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · o sinal da cuncha
   Unha columna de auga e luz co debuxo da cuncha do pacto enriba dun destino:
   vese dende lonxe e dende o alto, de día, de noite e con néboa. Non escintila
   (hai alumnado sensible á luz) e esvaécese ao achegarse, para non tapar o sitio.
   Pídea calquera paso da historia que non sexa de aros con dest: () => [x, z, altura, metros de máis]
   (o tipo 'sinal' remata ao chegar alí).
   A frecha do bordo (sinalGuia) di cara a onde mirar cando o obxectivo queda fóra da vista.
   ========================================================== */
const SINAL = { g: null, k: 0, quere: 0, x: 0, y: 0, z: 0, r: 20 }, _sg = new THREE.Vector3();
function sinalDebuxo() {
  const c = cnv(512, 512), x = c.getContext('2d'); x.translate(256, 256);
  const h = x.createRadialGradient(0, 0, 150, 0, 0, 254); h.addColorStop(0, 'rgba(120,236,246,.9)'); h.addColorStop(0.45, 'rgba(90,214,232,.45)'); h.addColorStop(1, 'rgba(90,214,232,0)'); x.fillStyle = h; x.fillRect(-256, -256, 512, 512);
  x.beginPath(); x.arc(0, 0, 184, 0, 7); x.fillStyle = '#0b3a48'; x.fill(); x.lineWidth = 12; x.strokeStyle = '#dffcff'; x.stroke();
  // a vieira: nove raios que saen do pé, bordo ondeado e as dúas orellas
  const N = 9, a0 = -Math.PI * 0.93, a1 = -Math.PI * 0.07, R = 212, Y = 98, P = (a, r) => [Math.cos(a) * r, Y + Math.sin(a) * r];
  x.beginPath(); x.moveTo(-34, Y + 26); x.lineTo(...P(a0, R * 0.52)); for (let i = 0; i < N; i++) { const a = lerp(a0, a1, i / N), b = lerp(a0, a1, (i + 1) / N), f = q => 0.62 + 0.38 * Math.sin((q - a0) / (a1 - a0) * Math.PI); x.quadraticCurveTo(...P((a + b) / 2, R * f((a + b) / 2) * 1.09), ...P(b, R * f(b) * (i === N - 1 ? 0.84 : 0.97))); } x.lineTo(34, Y + 26); x.closePath();
  const o = x.createLinearGradient(0, -120, 0, 130); o.addColorStop(0, '#fff3c4'); o.addColorStop(1, '#f0b63a'); x.fillStyle = o; x.fill(); x.lineWidth = 8; x.lineJoin = 'round'; x.strokeStyle = '#7a4a0c'; x.stroke();
  x.lineWidth = 6; x.lineCap = 'round'; for (let i = 1; i < N; i++) { const a = lerp(a0, a1, i / N), f = 0.62 + 0.38 * Math.sin((a - a0) / (a1 - a0) * Math.PI); x.beginPath(); x.moveTo(...P(a, 34)); x.lineTo(...P(a, R * f * 0.86)); x.stroke(); }
  return toTex(c, false);
}
function sinalColumna() {   // fíos de auga verticais; a transparencia esvae nas puntas
  const c = cnv(128, 256), x = c.getContext('2d'); for (let i = 0; i < 128; i++) { const v = 0.55 + 0.25 * Math.sin(i / 128 * Math.PI * 8) + 0.2 * Math.sin(i / 128 * Math.PI * 22 + 1); x.fillStyle = `rgba(${150 + v * 90 | 0},${236 + v * 18 | 0},250,${0.4 + v * 0.5})`; x.fillRect(i, 0, 1, 256); }
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.45, 'rgba(0,0,0,.75)'); g.addColorStop(0.92, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,.2)'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(0, 0, 128, 256); const t = toTex(c, false); t.wrapS = THREE.RepeatWrapping; return t;
}
function sinalMonta() {
  if (SINAL.g) return; const g = SINAL.g = new THREE.Group(), M = o => new THREE.MeshBasicMaterial(Object.assign({ transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false }, o));
  SINAL.col = [[2.6, 6, 0.62], [5.2, 11, 0.3]].map(([a, b, f]) => { const q = new THREE.CylinderGeometry(b, a, 1, 24, 1, true); q.translate(0, 0.5, 0); const m = new THREE.Mesh(q, M({ map: sinalColumna(), color: 0x7fe9f5 })); m.userData.f = f; m.renderOrder = 6; g.add(m); return m; });
  const s = SINAL.cuncha = new THREE.Sprite(new THREE.SpriteMaterial({ map: sinalDebuxo(), transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false })); s.renderOrder = 8; g.add(s);
  g.traverse(o => { o.frustumCulled = false; }); g.visible = false; G.scene.add(g);
}
function sinalPon(x, y, z, sube = 0) { sinalMonta(); Object.assign(SINAL, { x, y, z, sube, quere: 1 }); }   // sube: metros de máis, para que asome por riba dos tellados
function sinalQuita() { SINAL.quere = 0; if (CINE.on || !G.started) SINAL.k = 0; }
function updateSinal(dt) {
  const S = SINAL; if (!S.g) return; if (CINE.on) S.k = 0; S.k = clamp(S.k + (S.quere ? dt / 2.2 : -dt / 0.8), 0, 1); S.g.visible = S.k > 0 && !CINE.on; if (!S.g.visible) return;
  const c = camera.position, d = Math.hypot(c.x - S.x, c.z - S.z), e = _suave(S.k), preto = 0.1 + 0.9 * _suave(clamp((d - 24) / 80, 0, 1)), r = clamp(d * 0.15, 13, 62), alto = S.sube + 7 + r * 0.55, onda = 1 + Math.sin(G.t * 1.1) * 0.05;
  S.r = r; S.cy = S.y + alto * e;
  S.col.forEach((m, i) => { m.position.set(S.x, S.y - 1, S.z); m.scale.set(1 + d * 0.0016, (alto + r * 0.75) * e, 1 + d * 0.0016); m.rotation.y = G.t * (i ? -0.12 : 0.18); m.material.opacity = m.userData.f * preto * e * onda; });
  S.cuncha.position.set(S.x, S.cy, S.z); S.cuncha.scale.setScalar(S.r * e * (1 + Math.sin(G.t * 1.1) * 0.025)); S.cuncha.material.opacity = clamp((S.k - 0.35) * 2, 0, 1) * (0.12 + 0.88 * _suave(clamp((d - 24) / 60, 0, 1)));
}
/* gota no bordo da pantalla: só cando o seguinte aro (ou o sinal) non se ve */
function sinalGuia(x, y, z) {
  const e = $('aroGuia'); if (x === undefined || CINE.on || ESC.on || G.dialog || G.mapOpen || G.paused) { e.hidden = true; return; }
  const c = camera.position, rel = RELEVO.on ? relH(x, z) - relH(c.x, c.z) : 0; _sg.set(x, y + rel, z).applyMatrix4(camera.matrixWorldInverse); const tras = _sg.z > -0.1, f = 1 / Math.tan(camera.fov * Math.PI / 360), w = Math.max(0.1, Math.abs(_sg.z)); let a = _sg.x * f / camera.aspect / w, b = _sg.y * f / w;
  if (!tras && Math.abs(a) < 0.92 && Math.abs(b) < 0.9) { e.hidden = true; return; } if (tras) { const l = Math.hypot(_sg.x, _sg.y) || 1; a = _sg.x / l; b = Math.min(_sg.y / l, -0.2); if (Math.abs(a) < 0.35) a = a < 0 ? -0.35 : 0.35; }
  const m = Math.max(Math.abs(a) / 0.86, Math.abs(b) / (b > 0 ? 0.32 : isTouch ? 0.25 : 0.5)), px = a / m, py = b / m; e.hidden = false; e.style.transform = `translate(${((px * 0.5 + 0.5) * innerWidth).toFixed(0)}px,${((0.5 - py * 0.5) * innerHeight).toFixed(0)}px) rotate(${Math.atan2(px * innerWidth, py * innerHeight).toFixed(2)}rad)`;
}
