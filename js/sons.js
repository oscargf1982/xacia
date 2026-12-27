'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · os sons de cada sitio
   Campás no Colexio dando a hora, murmurio e cuncas nas terrazas cheas, nenos no parque e á porta do cole,
   avisos na estación, balbordo no mercado e a pandeireta de quen toca. Todo sae de onde está a cousa, sempre baixiño:
   por riba van a música e as voces do xogo. O son pode estar parado (iPhone): aquí só se usa se xa está aceso (G.sfx.esperta).
   ========================================================== */
const SONS = { reloxo: 0, xente: 0, terraza: null, nenos: null, hora: -1, golpe: -1, lazos: {} };
const sonAceso = () => { const ac = G.sfx && G.sfx.ac; return ac && ac.state === 'running' && !G.paused && !CAM.baixo ? ac : null; };
/* canto chega de alí (0 a 1), e por que lado */
function sonDe(x, z, alcance) {
  const c = camera.position, dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), e = camera.matrixWorld.elements;
  return { a: clamp(1 - d / alcance, 0, 1) ** 1.7, lado: d > 2 ? clamp((dx * e[0] + dz * e[2]) / d, -1, 1) * Math.min(1, d / 14) * 0.7 : 0 };
}
function sonSaida(ac, lado) { if (!ac.createStereoPanner) return G.sfx.out; const p = ac.createStereoPanner(); p.pan.value = lado; p.connect(G.sfx.out); return p; }
/* unha nota que nace e morre: f2 é a frecuencia á que esvara */
function sonNota(ac, saida, f, dur, vol, tipo = 'sine', atraso = 0, f2 = 0, ataque = 0.01) {
  if (vol < 0.0004) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + atraso; o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur * 0.8);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(saida); o.start(t); o.stop(t + dur + 0.05);
}
function sonRuido(ac) { if (SONS.ruido) return SONS.ruido; const b = SONS.ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
function sonGolpe(ac, saida, f, dur, vol, q = 0.8) {
  if (vol < 0.0004) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = sonRuido(ac); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b); b.connect(g); g.connect(saida); s.start(t, Math.random() * 0.8); s.stop(t + dur + 0.02);
}
/* murmurio de xente falando: tres franxas de ruído que soben e baixan cada unha ao seu aire. Unha soa vez por sitio; logo só se lle move o volume */
function sonMurmurio(ac, nome, vol, lado) {
  let L = SONS.lazos[nome]; if (!L) {
    if (vol < 0.001) return; const g = ac.createGain(), pan = ac.createStereoPanner ? ac.createStereoPanner() : null; g.gain.value = 0; if (pan) { g.connect(pan); pan.connect(G.sfx.out); } else g.connect(G.sfx.out);
    for (const [f, q, k, v] of [[420, 2.2, 0.9, 2.3], [760, 2.6, 0.55, 3.1], [1350, 3, 0.22, 4.3]]) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain(), o = ac.createOscillator(), m = ac.createGain(); s.buffer = sonRuido(ac); s.loop = true; s.playbackRate.value = 0.5 + k * 0.4; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; a.gain.value = k * 0.6; o.frequency.value = v; m.gain.value = k * 0.4; o.connect(m); m.connect(a.gain); s.connect(b); b.connect(a); a.connect(g); s.start(); o.start(); }
    L = SONS.lazos[nome] = { g, pan };
  }
  L.g.gain.setTargetAtTime(vol, ac.currentTime, 0.5); if (L.pan) L.pan.pan.setTargetAtTime(lado, ac.currentTime, 0.2);
}
/* unha campá: a nota de abaixo, a terceira menor e as de arriba, que se apagan antes */
function sonCampa(ac, x, z, atraso = 0, v = 1) { const { a, lado } = sonDe(x, z, 420); if (a < 0.02) return; const s = sonSaida(ac, lado); for (const [k, d, w] of [[0.5, 4.2, 0.4], [1, 3.4, 1], [1.2, 2.4, 0.45], [1.5, 1.8, 0.3], [2, 1.5, 0.35], [2.7, 0.8, 0.15]]) sonNota(ac, s, 330 * k, d, 0.05 * a * v * w, 'sine', atraso, 0, 0.006); }

/* cada pouco: quen hai preto e que se oe */
function sonsMira(ac) {
  let T = null, N = null; const suma = (S, p) => { S = S || { n: 0, x: 0, z: 0 }; S.n++; S.x += p.x; S.z += p.z; return S; }, c = camera.position, fala = TEMPO.chu < 0.4;
  for (const p of world.crowd.peds) { if (!p.visible || p.npc) continue; const d = Math.hypot(p.x - c.x, p.z - c.z); if (d > 45) continue; if (p.state === 'seat' && fala) T = suma(T, p); else if (p.scale < 0.8 && p.state !== 'hidden') N = suma(N, p); }
  for (const S of [T, N]) if (S) { S.x /= S.n; S.z /= S.n; } SONS.terraza = T; SONS.nenos = N;
  const M = ESTAMPAS.L.find(E => E.nome === 'mercado' && E.grande.visible) || ESTAMPAS.L.find(E => E.nome === 'festa' && E.grande.visible);
  { const q = T && T.n > 1 ? sonDe(T.x, T.z, 42) : { a: 0, lado: 0 }; sonMurmurio(ac, 'terraza', q.a * Math.min(1, T ? T.n / 7 : 0) * 0.03, q.lado); }
  { const q = M ? sonDe(M.x, M.z, 75) : { a: 0, lado: 0 }; sonMurmurio(ac, 'praza', q.a * 0.045, q.lado); SONS.praza = q.a > 0.05 ? { ...q, mercado: M.nome === 'mercado' } : null; }
}
/* berros e risas de nenos: tres ou catro notas curtas que esvaran */
function sonNenos(ac, o, v = 1) { const { a, lado } = sonDe(o.x, o.z, 60); if (a < 0.05) return; const s = sonSaida(ac, lado), f = 620 + Math.random() * 380, n = 2 + Math.floor(Math.random() * 4), ri = Math.random() < 0.5; for (let i = 0; i < n; i++) { const g = f * (ri ? 1 - i * 0.05 : 0.9 + Math.random() * 0.35); sonNota(ac, s, g, ri ? 0.1 : 0.2, 0.014 * a * v, 'triangle', i * (ri ? 0.13 : 0.24), g * (ri ? 0.82 : 1.28), 0.03); } }

function updateSons(dt) {
  const ac = sonAceso(), cala = CINE.on || G.cine;
  // a hora do Colexio: de oito da mañá a dez da noite, tantas campaladas como horas (sen pasar de seis, que non canse)
  const h = Math.floor(G.hour); if (h !== SONS.hora) { const antes = SONS.hora; SONS.hora = h; if (ac && !cala && antes >= 0 && (antes + 1) % 24 === h && h >= 8 && h <= 22) { const [x, z] = LM.comp.pt(-35, 186), n = Math.min(6, (h + 11) % 12 + 1); for (let i = 0; i < n; i++) sonCampa(ac, x, z, i * 1.5); } }
  if (!ac) return;
  if (cala) { for (const k in SONS.lazos) SONS.lazos[k].g.gain.setTargetAtTime(0, ac.currentTime, 0.3); return; }
  if ((SONS.xente -= dt) < 0) { SONS.xente = 0.6; sonsMira(ac); }
  const T = SONS.terraza, N = SONS.nenos, P = SONS.praza;
  if (T && T.n > 1 && Math.random() < dt * Math.min(0.9, T.n * 0.13)) { const q = sonDe(T.x, T.z, 34), s = sonSaida(ac, q.lado), f = 2500 + Math.random() * 1500; sonNota(ac, s, f, 0.16, 0.011 * q.a, 'sine', 0, 0, 0.003); sonNota(ac, s, f * 1.53, 0.1, 0.006 * q.a, 'sine', 0.012, 0, 0.003); if (Math.random() < 0.4) sonNota(ac, s, f * 0.93, 0.12, 0.008 * q.a, 'sine', 0.14, 0, 0.003); }
  if (N && Math.random() < dt * Math.min(0.5, 0.12 + N.n * 0.06)) sonNenos(ac, N);
  if (P && P.mercado && Math.random() < dt * 0.22) { const s = sonSaida(ac, P.lado), f = 170 + Math.random() * 130; for (let i = 0; i < 3; i++) sonNota(ac, s, f * (1 + (i % 2) * 0.22), i === 2 ? 0.45 : 0.16, 0.016 * P.a, 'triangle', i * 0.19, f * (i === 2 ? 0.8 : 1.05), 0.03); }
  // a estación: o aviso de tres notas, de cando en vez
  if (G.stationCenter && G.hour > 7 && G.hour < 22.5 && (SONS.reloxo -= dt) < 0) { SONS.reloxo = 38 + Math.random() * 40; const q = sonDe(G.stationCenter.x, G.stationCenter.z, 110); if (q.a > 0.04) { const s = sonSaida(ac, q.lado); [659, 523, 784].forEach((f, i) => { sonNota(ac, s, f, 0.9, 0.03 * q.a, 'sine', i * 0.42); sonNota(ac, s, f * 2, 0.5, 0.008 * q.a, 'sine', i * 0.42); }); } else SONS.reloxo = 4; }
  // a pandeireta: un golpe por cada tempo, os mesmos que marca a man (js/estampas.js)
  const n = Math.floor(G.t / EST_PASO); if (n !== SONS.golpe) { SONS.golpe = n; for (const E of ESTAMPAS.L) if (E.toca && E.on) { const q = sonDe(E.x, E.z, 55); if (q.a < 0.03) continue; const k = EST_MUINEIRA[n % 6], s = sonSaida(ac, q.lado); sonGolpe(ac, s, 6800, 0.07, 0.075 * q.a * k, 1.4); if (k > 0.7) sonGolpe(ac, s, 420, 0.09, 0.13 * q.a * k, 1.2); } }
}
