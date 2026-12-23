'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · a música
   Pezas orixinais escritas para o xogo, tocadas no momento con
   sons sintetizados (sen ficheiros): arpa, frauta, violín, gaita co
   seu ronco, notas longas, baixo e bodhrán. Cada lugar ou momento ten a súa peza e ao
   moverse axiña entran o bombo e a pandeireta.

   Cada peza: `passo` (segundos por corchea), `acordes` (un por
   compás de seis corcheas) e `melodia` (seis símbolos por compás:
   nota, «-» alongar, «.» silencio). `voces` di quen leva a melodía en
   cada volta; baleiro, só acompañamento, para que non canse.
   ========================================================== */
const MUS_PEZAS = {
  // rúas e prazas de día: xiga con aire de muiñeira
  vila: { passo: 0.19, voces: ['frauta', '', 'gaita', 'violin', ''], ronco: 'D', acordes: 'D C D G D C G D  D Am C G D C Am D', harpa: 0.5, longas: 0.25, melodia: `
    A4 D5 E5 F#5 E5 D5 | E5 C5 E5 G5 E5 C5 | A4 D5 E5 F#5 G5 A5 | B5 G5 E5 D5 - B4 | A4 D5 E5 F#5 E5 D5 | E5 C5 E5 G5 A5 G5 | B5 A5 G5 D5 E5 B4 | D5 - - D5 - .
    A5 F#5 A5 A5 B5 A5 | A5 G5 E5 C5 D5 E5 | G5 E5 G5 G5 A5 G5 | D5 B4 D5 G5 F#5 E5 | A5 - F#5 D6 B5 A5 | G5 E5 C5 E5 G5 E5 | A4 C5 E5 D5 C5 B4 | D5 - - D5 - .` },
  // beira do Cabe, parques e aforas: aire lento
  rio: { passo: 0.26, voces: ['frauta', '', 'violin', ''], acordes: 'G D Em C G D C G  Em C G D Am C D G', harpa: 0.5, longas: 0.45, melodia: `
    D5 - B4 G4 - B4 | A4 - B4 D5 - - | E5 - G5 E5 D5 B4 | C5 - E5 D5 - - | D5 - B4 G4 - B4 | D5 - E5 F#5 - A5 | G5 E5 D5 E5 - C5 | B4 - A4 G4 - .
    G5 - E5 B4 - E5 | G5 A5 G5 E5 - - | D5 - G5 B5 A5 G5 | A5 - F#5 D5 - - | E5 - C5 A4 - C5 | E5 G5 E5 C5 - - | D5 E5 D5 A4 B4 F#4 | G4 - - - - .` },
  // o castelo e o monte: marcha antiga de gaita sobre o ronco
  castelo: { passo: 0.23, voces: ['gaita', '', 'frauta', ''], ronco: 'D', baixoM: 0.3, bombo: 0.45, acordes: 'D5 D5 C5 D5 D5 F C5 D5  F C5 D5 Am F G D5 D5', harpa: 0.38, longas: 0.4, melodia: `
    D5 - E5 F5 - E5 | D5 - C5 A4 - C5 | C5 D5 E5 G5 - E5 | D5 - - A4 - . | A5 - G5 F5 - E5 | F5 G5 A5 C6 - A5 | G5 - E5 C5 - E5 | D5 - - D5 - .
    A5 - C6 A5 G5 F5 | G5 - E5 C5 - E5 | F5 E5 D5 A4 - D5 | E5 - C5 A4 - - | F5 - G5 A5 G5 F5 | G5 - F5 D5 - E5 | D5 - C5 A4 - C5 | D5 - - D5 - .` },
  // tellados e planeo: xiga lixeira e aberta
  alto: { passo: 0.2, voces: ['frauta', 'violin', ''], acordes: 'D A Bm G D A G A  Em D G A Em D A D', harpa: 0.42, oitava: 1, longas: 0.45, melodia: `
    D5 F#5 A5 D6 A5 F#5 | E5 A5 C#6 E6 C#6 A5 | D6 C#6 B5 F#5 B5 D6 | B5 G5 D5 G5 - - | A5 F#5 D5 F#5 A5 D6 | C#6 A5 E5 A5 - - | B5 D6 B5 A5 G5 E5 | F#5 - - E5 - .
    G5 E5 G5 B5 A5 G5 | F#5 D5 F#5 A5 - - | G5 B5 D6 B5 A5 G5 | E5 - F#5 A5 - - | E5 G5 B5 E6 D6 B5 | A5 F#5 D5 F#5 - A5 | C#6 B5 A5 G5 F#5 E5 | D5 - - D5 - .` },
  noite: { passo: 0.33, voces: ['violin', '', 'frauta', ''], acordes: 'Bm G D A Bm G Em F#m  G D Em Bm G A Bm Bm', harpa: 0.36, longas: 0.5, melodia: `
    F#5 - E5 D5 - C#5 | B4 - D5 G5 - - | F#5 - E5 D5 E5 F#5 | E5 - - A4 - . | D5 - E5 F#5 - A5 | B5 - A5 G5 - D5 | E5 - D5 B4 - D5 | C#5 - - F#4 - .
    B4 - D5 G5 F#5 G5 | A5 - F#5 D5 - - | E5 - F#5 G5 - E5 | F#5 - D5 B4 - - | D5 - G5 B5 - G5 | A5 - E5 C#5 - E5 | D5 - C#5 B4 - A4 | B4 - - - - .` },
  chuvia: { passo: 0.28, voces: ['frauta', '', 'violin', ''], acordes: 'Em D G D Em C D Em  G D Em Bm C G D Em', harpa: 0.55, longas: 0.35, melodia: `
    E5 - B4 E5 F#5 G5 | F#5 - D5 A4 - D5 | G5 - B5 A5 G5 F#5 | D5 - - A4 - . | E5 - B4 E5 F#5 G5 | E5 G5 A5 G5 - E5 | F#5 E5 D5 A4 B4 D5 | E5 - - B4 - .
    B5 - G5 D5 - G5 | A5 G5 F#5 D5 - - | G5 - E5 B4 - E5 | D5 E5 F#5 B4 - - | C5 - E5 G5 A5 G5 | B5 A5 G5 D5 - B4 | A4 B4 D5 F#5 E5 D5 | E5 - - - - .` },
  // debaixo da auga
  mergullo: { passo: 0.42, voces: [''], acordes: 'Bm Bm G G Em Em A A', harpa: 0.5, oitava: 1, solta: 0.45, longas: 0.9, melodia: '' },
  // o Secaño: danza escura
  secano: { passo: 0.18, voces: ['gaita', 'violin'], ronco: 'E', acordes: 'E5 E5 F E5 E5 Gm F E5', harpa: 0.3, longas: 0.6, bombo: 1, baixoM: 1, melodia: `
    E5 - B4 E5 F5 E5 | D5 - B4 E4 - B4 | C5 A4 C5 F5 E5 C5 | B4 - - E4 - . | E5 - B4 E5 F5 G5 | A#5 G5 D5 G5 F5 D5 | C5 F5 C5 A4 - F4 | E4 - - E4 - .` },
};
/* A primeira música do xogo: máis branda, con arpa e frauta. Os mesmos lugares ca MUS_PEZAS */
const MUS_GALEGA = {
  // rúas e prazas de día
  vila: { passo: 0.2, acordes: 'D D G A D C G D  Bm G D C Bm G Am D', harpa: 0.5, longas: 0.35, frauta: 0.5, melodia: `
    D5 - F#5 A5 - F#5 | G5 F#5 E5 D5 - - | B4 - D5 G5 - F#5 | E5 - - A4 - . | D5 - F#5 A5 - B5 | C6 B5 A5 G5 - E5 | D5 - G5 F#5 - E5 | D5 - - - - .
    F#5 - B5 B5 A5 F#5 | G5 - B5 A5 - G5 | F#5 - A5 D5 - - | E5 - G5 C5 - - | F#5 - B5 C6 B5 A5 | B5 A5 G5 D5 - - | E5 - C5 A4 B4 C5 | D5 - - - - .` },
  // beira do Cabe, parques e aforas
  rio: { passo: 0.27, acordes: 'G D Em C G D C D  Em C G D Am C D G', harpa: 0.5, longas: 0.5, frauta: 0.42, melodia: `
    B4 - - D5 - - | A4 - - - - . | G4 - B4 E5 - - | D5 - C5 - - . | B4 - - D5 - G5 | F#5 - E5 D5 - - | E5 - D5 C5 - B4 | A4 - - - - .
    G5 - - E5 - - | G5 - E5 C5 - - | D5 - - B4 - - | A4 - - - - . | C5 - E5 A5 - G5 | E5 - D5 C5 - - | D5 - C5 A4 - F#4 | G4 - - - - .` },
  // o castelo e o monte: modo antigo sobre unha quinta que non se move
  castelo: { passo: 0.25, acordes: 'D5 D5 C5 D5 D5 F C5 D5  F C5 D5 Am F G D5 D5', harpa: 0.38, longas: 0.6, frauta: 0.46, melodia: `
    D5 - E5 F5 - E5 | D5 - C5 A4 - - | C5 - D5 E5 - C5 | D5 - - - - . | A5 - G5 F5 - E5 | F5 - G5 A5 - - | G5 - E5 C5 - E5 | D5 - - - - .
    A5 - - C6 - A5 | G5 - E5 G5 - - | F5 - E5 D5 - - | E5 - C5 A4 - - | F5 - G5 A5 - F5 | G5 - F5 D5 - E5 | D5 - - A4 - C5 | D5 - - - - .` },
  // tellados e planeo
  alto: { passo: 0.23, acordes: 'D A Bm G D A G G  Em D G A Em D A A', harpa: 0.42, oitava: 1, longas: 0.55, frauta: 0.3, melodia: `
    A5 - - - - F#5 | E5 - - - - . | F#5 - - D5 - - | B4 - - - - . | A5 - - B5 - A5 | E5 - - C#5 - - | D5 - - B4 - - | - - - - - .
    G5 - - - - B5 | A5 - - F#5 - - | D5 - - G5 - - | E5 - - - - . | G5 - B5 E6 - D6 | A5 - - F#5 - - | E5 - - C#5 - - | A4 - - - - .` },
  noite: { passo: 0.34, acordes: 'Bm G D A Bm G Em F#m  G D Em Bm G A Bm Bm', harpa: 0.36, longas: 0.6, frauta: 0.32, melodia: `
    F#5 - - - D5 - | B4 - - - - . | A4 - D5 - F#5 - | E5 - - - - . | D5 - - - C#5 - | B4 - - - G4 - | B4 - - - - - | A4 - - - - .
    B4 - D5 - G5 - | F#5 - - - - . | E5 - - - G5 - | F#5 - - D5 - . | B4 - - - D5 - | C#5 - - - E5 - | D5 - C#5 - B4 - | - - - - - .` },
  chuvia: { passo: 0.3, acordes: 'Em C G D Em C Am Bm  C G Am Em C D Em Em', harpa: 0.55, longas: 0.4, frauta: 0.28, melodia: `
    E5 - - G5 - - | E5 - - - - . | D5 - B4 G4 - - | A4 - - - - . | B4 - E5 G5 - F#5 | E5 - - C5 - - | C5 - B4 A4 - - | B4 - - - - .
    G5 - - E5 - - | D5 - B4 - - . | C5 - - E5 - - | B4 - - - - . | E5 - G5 C6 - B5 | A5 - F#5 D5 - - | E5 - - - - - | - - - - - .` },
  // debaixo da auga
  mergullo: { passo: 0.42, acordes: 'Bm Bm G G Em Em A A', harpa: 0.5, oitava: 1, solta: 0.45, longas: 0.9, frauta: 0, melodia: '' },
  // o Secaño
  secano: { passo: 0.19, acordes: 'E5 E5 F E5 E5 Gm F E5', harpa: 0.3, longas: 0.75, frauta: 0.36, bombo: 1, baixo: 1, melodia: `
    E4 - - F4 - - | E4 - - - - . | A4 - G4 F4 - - | E4 - - - - . | B4 - - A#4 - B4 | D5 - - A#4 - - | A4 - G4 F4 - - | E4 - - - - .` },
};
/* A peza do final, para a escena dos farois: seis partes seguidas que medran coa imaxe.
   Cada parte é unha peza coma as de arriba e pode levar máis cousas á vez:
   `mais` (outras voces: [quen, volume, oitavas de máis, melodía ou nada se dobra a principal]),
   `coro` (voces longas), `F` (percusión), `bombazo` (bombos grandes), `sube` (tons), `medra` (redobre no último compás). */
const FIN_A = `F#4 - B4 C#5 - D5 | D5 - C#5 B4 - - | A4 - D5 F#5 - E5 | E5 - - - - . | D5 - E5 F#5 - A5 | B5 - A5 G5 - D5 | E5 - F#5 G5 F#5 E5 | E5 - D5 C#5 - .`;
const FIN_B = `F#5 - - E5 D5 A4 | C#5 - D5 E5 - - | D5 - - C#5 B4 F#4 | B4 - C#5 D5 - - | F#5 - G5 A5 - D6 | C#6 - B5 A5 - E5 | G5 - A5 B5 A5 G5 | A5 - - - - .`;
const FIN_AB = 'Bm G D A Bm G Em A', FIN_BB = 'D A Bm G D A G A';
const MUS_FINAL = [
  // 1 · a Xacia co farol nas mans: arpa e unha frauta soa
  { passo: 0.31, acordes: FIN_AB, voces: ['frauta'], harpa: 0.6, longas: 0.12, melodia: FIN_A },
  // 2 · sobe o seu farol: entra o violín e as notas longas
  { passo: 0.295, acordes: FIN_BB, voces: ['violin'], harpa: 0.55, longas: 0.5, coro: 0.25, melodia: FIN_B, medra: 0.25, mais: [['frauta', 0.45, 0, `- - - - - - | A4 - - - - - | - - - - - - | G4 - - B4 - - | D5 - - - - - | E5 - - - - - | D5 - - - - - | E5 - - C#5 - .`]] },
  // 3 · soben todos: volve a primeira melodía, xa con bodhrán
  { passo: 0.275, acordes: FIN_AB, voces: ['violin'], harpa: 0.5, longas: 0.6, coro: 0.45, F: 0.45, baixoM: 0.6, bombazo: 0.35, melodia: FIN_A, medra: 1, mais: [['frauta', 0.7, 1]] },
  // 4 · os fogos: gaita, violín, coro e bombos
  { passo: 0.255, acordes: FIN_BB, voces: ['gaita'], ronco: 'D', harpa: 0.45, longas: 0.9, coro: 0.9, F: 0.85, bombazo: 0.85, melodia: FIN_B, medra: 1, mais: [['violin', 0.95, 0], ['frauta', 0.5, 0]] },
  // 5 · o mesmo un ton máis arriba: o punto máis alto
  { passo: 0.255, sube: 2, acordes: FIN_BB, voces: ['gaita'], ronco: 'D', harpa: 0.5, longas: 1, coro: 1.15, F: 1, bombazo: 1, melodia: FIN_B, mais: [['violin', 1, 0], ['frauta', 0.55, 1], ['violin', 0.6, 0, `A4 - - - - - | A4 - - C#5 - - | F#4 - - - - - | G4 - - - - - | D5 - - F#5 - - | E5 - - - - - | B4 - - D5 - - | E5 - - C#5 - .`]] },
  // 6 · o río en calma: queda a frauta coa arpa
  { passo: 0.33, sube: 2, acordes: 'Bm G D A G A D D', voces: ['frauta'], harpa: 0.55, longas: 0.4, coro: 0.22, melodia: `F#5 - - E5 - D5 | B4 - D5 F#5 - E5 | D5 - A4 F#4 - A4 | E5 - - - - . | D5 - B4 G4 - B4 | C#5 - E5 A5 - G5 | F#5 - - E5 - A4 | D5 - - - - -` },
];
const MUS_COMP = 48;                                                                 // corcheas de cada parte (oito compases)
const musFinalDura = MUS_FINAL.reduce((a, S) => a + S.passo * MUS_COMP, 0);
/* segundo no que empeza cada parte: a escena final colle de aquí os seus cortes */
const musFinalT = n => MUS_FINAL.slice(0, n).reduce((a, S) => a + S.passo * MUS_COMP, 0);
const MUS = { vol: 0.6, estilo: 'ambas', galega: false, trocaT: 0, peza: '', motor: null, querida: '', cambioT: 0, forza: 0 };
{ const e = localLe('xaciacabe_estilo', 'ambas'); if (['ambas', 'celta', 'galega'].includes(e)) MUS.estilo = e; }
MUS.vol = clamp(+localLe('xaciacabe_musica', '0.6') || 0, 0, 1);

const MUS_NOTA = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
function musMidi(s) { const m = /^([A-G]#?)(\d)$/.exec(s); return 12 * (+m[2] + 1) + MUS_NOTA[m[1]]; }
const musHz = m => 440 * Math.pow(2, (m - 69) / 12);
// «Am» menor, «D5» só quinta, «G» maior; devolve [fundamental, terceira ou oitava, quinta]
function musAcorde(s) { const m = /^([A-G]#?)(m|5)?$/.exec(s), r = 48 + MUS_NOTA[m[1]], b = r > 55 ? r - 12 : r; return [b, b + (m[2] === 'm' ? 3 : m[2] === '5' ? 12 : 4), b + 7]; }
function musLe(P) {
  if (P.lida) return P; P.lida = true; P.ac = P.acordes.trim().split(/\s+/).map(musAcorde); P.notas = [];
  const T = P.melodia.replace(/\|/g, ' ').trim().split(/\s+/).filter(Boolean);
  T.forEach((t, i) => { if (t === '-' || t === '.') return; let n = 1; while (T[i + n] === '-') n++; P.notas[i] = [musMidi(t), n]; });
  // graos da escala da peza, para os adornos
  const G0 = [...new Set(P.notas.filter(Boolean).map(q => q[0] % 12))]; P.arriba = m => { for (let k = 1; k < 5; k++) if (G0.includes((m + k) % 12)) return m + k; return m + 2; };
  return P;
}

/* Motor: escribe notas en calquera contexto de son (o do xogo ou un de proba) */
function musMotor(ac, saida) {
  const bus = ac.createGain(), eco = ac.createDelay(1), volta = ac.createGain(), pasa = ac.createBiquadFilter(), envio = ac.createGain();
  bus.connect(saida); eco.delayTime.value = 0.31; volta.gain.value = 0.34; pasa.type = 'lowpass'; pasa.frequency.value = 2300; envio.gain.value = 0.3;
  envio.connect(eco); eco.connect(pasa); pasa.connect(volta); volta.connect(eco); pasa.connect(bus);
  const longa = ac.createBiquadFilter(); longa.type = 'lowpass'; longa.frequency.value = 900; longa.connect(bus); longa.connect(envio);
  const filtro = (tipo, f, q, a, b) => { const x = ac.createBiquadFilter(); x.type = tipo; x.frequency.value = f; x.Q.value = q; if (a) x.gain.value = a; x.connect(b); return x; };
  const seco = ac.createGain(); seco.connect(bus); seco.connect(envio);
  const caixa = filtro('lowpass', 3200, 0.4, 0, filtro('peaking', 480, 1, 5, seco));                                     // corpo do violín
  const punteiro = filtro('highpass', 420, 0.5, 0, filtro('peaking', 1250, 1.4, 8, filtro('lowpass', 4200, 0.5, 0, seco)));   // tubo da gaita
  const tubo = filtro('lowpass', 750, 0.6, 0, seco);
  // arpa: unha corda pulsada calculada unha soa vez en tres alturas; as demais notas son variacións de velocidade
  const cordas = [50, 62, 74, 86].map(m => {
    const sr = ac.sampleRate, N = Math.round(sr / musHz(m)), L = Math.round(sr * 2.2), b = ac.createBuffer(1, L, sr), d = b.getChannelData(0), az = mulberry32(m), an = [];
    for (let i = 0; i < N; i++) an.push(az() * 2 - 1);
    for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) an[i] = (an[i] + an[(i + 1) % N]) / 2;     // pulsación branda
    for (let i = 0; i < L; i++) { const a = i % N, v = an[a]; d[i] = v * Math.min(1, (L - i) / 2000); an[a] = 0.4985 * (v + an[(a + 1) % N]); }
    let p = 0; for (let i = 0; i < L; i++) p = Math.max(p, Math.abs(d[i])); for (let i = 0; i < L; i++) d[i] /= p || 1;
    return { m, hz: sr / (N + 0.5), b };
  });
  const ruido = (() => { const b = ac.createBuffer(1, Math.round(ac.sampleRate * 0.3), ac.sampleRate), d = b.getChannelData(0), az = mulberry32(5); for (let i = 0; i < d.length; i++) d[i] = az() * 2 - 1; return b; })();
  function harpa(t, m, v) {
    const c = cordas.reduce((a, b) => Math.abs(b.m - m) < Math.abs(a.m - m) ? b : a), s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = c.b; s.playbackRate.value = musHz(m) / c.hz; g.gain.value = v; s.connect(g); g.connect(bus); g.connect(envio); s.start(t);
  }
  /* voces da melodía. adorno: nota de paso moi curta por riba, como fan gaiteiros e frautistas */
  function frauta(t, m, dur, v, adorno) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), g2 = ac.createGain(), g = ac.createGain(), vb = ac.createOscillator(), vg = ac.createGain(), f = musHz(m), fin = t + dur;
    o.type = 'triangle'; o2.frequency.value = f * 2; g2.gain.value = 0.22; vb.frequency.value = 5.2; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.006, t + Math.min(0.45, dur)); vb.connect(vg); vg.connect(o.frequency);
    o.frequency.setValueAtTime(adorno ? musHz(adorno) : f * 0.985, t); if (adorno) o.frequency.setValueAtTime(f, t + 0.045); else o.frequency.linearRampToValueAtTime(f, t + 0.035);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.03); g.gain.setTargetAtTime(v * 0.75, t + 0.06, 0.25); g.gain.setTargetAtTime(0, Math.max(t + 0.07, fin - 0.04), 0.035);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(bus); g.connect(envio); for (const x of [o, o2, vb]) { x.start(t); x.stop(fin + 0.3); }
  }
  function violin(t, m, dur, v, adorno) {
    const o = ac.createOscillator(), g = ac.createGain(), vb = ac.createOscillator(), vg = ac.createGain(), f = musHz(m), fin = t + dur;
    o.type = 'sawtooth'; vb.frequency.value = 5.8; vg.gain.setValueAtTime(0, t + 0.08); vg.gain.linearRampToValueAtTime(f * 0.007, t + 0.08 + Math.min(0.4, dur)); vb.connect(vg); vg.connect(o.frequency);
    o.frequency.setValueAtTime(adorno ? musHz(adorno) : f * 0.98, t); if (adorno) o.frequency.setValueAtTime(f, t + 0.05); else o.frequency.linearRampToValueAtTime(f, t + 0.05);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.055); g.gain.setTargetAtTime(v * 0.8, t + 0.08, 0.2); g.gain.setTargetAtTime(0, Math.max(t + 0.09, fin - 0.05), 0.05);
    o.connect(g); g.connect(caixa); for (const x of [o, vb]) { x.start(t); x.stop(fin + 0.35); }
  }
  function gaita(t, m, dur, v, adorno) {
    const g = ac.createGain(), f = musHz(m), fin = t + dur;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.setValueAtTime(v, Math.max(t + 0.02, fin - 0.012)); g.gain.linearRampToValueAtTime(0, fin + 0.012); g.connect(punteiro);     // o fol non deixa respirar: volume sempre igual
    for (const [tipo, det] of [['sawtooth', 0], ['square', 5]]) { const o = ac.createOscillator(); o.type = tipo; o.detune.value = det; o.frequency.setValueAtTime(adorno ? musHz(adorno) : f, t); if (adorno) o.frequency.setValueAtTime(f, t + 0.038); o.connect(g); o.start(t); o.stop(fin + 0.03); }
  }
  // ronco: a nota grave continua da gaita (dúas oitavas)
  function ronco(t, m, dur, v, entra, sae) {
    const e = entra ? 0.35 : 0.03, z = sae ? 0.25 : 0.03, g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + e); g.gain.setValueAtTime(v, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + z);     // cada compás esvae sobre o seguinte: se a música cambia, non hai chasquido
    g.connect(tubo);
    for (const [d, c] of [[0, 0], [12, 3]]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = musHz(m + d); o.detune.value = c; o.connect(g); o.start(t); o.stop(t + dur + z); }
  }
  function notaLonga(t, m, dur, v) {
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * 0.35); g.gain.setValueAtTime(v, t + dur * 0.8); g.gain.linearRampToValueAtTime(0, t + dur * 1.3); g.connect(longa);
    for (const c of [-4, 4]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = musHz(m); o.detune.value = c; o.connect(g); o.start(t); o.stop(t + dur * 1.32); }
  }
  function baixo(t, m, dur, v) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = musHz(m); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.setTargetAtTime(0, t + dur * 0.5, dur * 0.25); o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur * 1.8); }
  // bodhrán: golpe grave que cede un pouco de ton, e o rozo da variña
  function bodhran(t, v, alto) {
    const o = ac.createOscillator(), g = ac.createGain(), f = alto ? 150 : 92; o.frequency.setValueAtTime(f * 1.35, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, t + (alto ? 0.13 : 0.26)); o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.28);
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g2 = ac.createGain(); s.buffer = ruido; fl.type = 'bandpass'; fl.frequency.value = alto ? 1900 : 900; fl.Q.value = 0.8; g2.gain.setValueAtTime(v * 0.3, t); g2.gain.exponentialRampToValueAtTime(0.0008, t + 0.035); s.connect(fl); fl.connect(g2); g2.connect(bus); s.start(t); s.stop(t + 0.05);
  }
  function pandeireta(t, v) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; f.type = 'bandpass'; f.frequency.value = 7200; f.Q.value = 1.2; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09); s.connect(f); f.connect(g); g.connect(bus); s.start(t); s.stop(t + 0.1); }
  const VOCES = { frauta: [frauta, 0.06], violin: [violin, 0.046], gaita: [gaita, 0.02] }, XIGA = [1, 0.28, 0.5, 0.8, 0.28, 0.62];
  const DEDOS = [0, 2, 3, 4, 3, 2];   // orde na que a arpa percorre o acorde
  /* unha corchea: i conta desde o comezo da peza; F (0 a 1) é canta acción hai; calma quita a melodía */
  function corchea(P, t0, i, F, calma, az) {
    const n6 = i % 6, comp = Math.floor(i / 6), nc = comp % P.ac.length, A = P.ac[nc], rolda = Math.floor(comp / P.ac.length), D = P.passo, t = t0 + (n6 % 3 === 1 ? D * 0.1 : 0);     // a segunda corchea cae un chisco tarde: o balanceo da xiga
    const esc = [A[0], A[1], A[2], A[0] + 12, A[1] + 12].sort((a, b) => a - b), voz = P.notas.length ? P.voces[rolda % P.voces.length] : '';
    if (P.harpa && (!P.solta || az() < P.solta)) harpa(t + az() * 0.01, (P.solta ? esc[Math.floor(az() * 5)] : esc[DEDOS[n6]]) + 12 * (1 + (P.oitava || 0)), P.harpa * 0.16 * (n6 % 3 ? 0.68 : 1) * (0.85 + az() * 0.3));
    if (n6 === 0 && P.longas && voz !== 'gaita') for (const m of A) notaLonga(t, m, D * 6, P.longas * 0.028);
    if (voz && !calma) {
      const q = P.notas[i % (P.ac.length * 6)], [toca, v] = VOCES[voz];
      if (q) { const ant = P.notas[(i - 1) % (P.ac.length * 6)], orna = (n6 % 3 === 0 && (q[1] > 1 || az() < 0.3)) || (ant && ant[0] === q[0]); toca(t, q[0], q[1] * D * (voz === 'gaita' ? 1 : 0.94), v * (n6 % 3 ? 0.88 : 1), orna ? P.arriba(q[0]) : 0); }
      if (voz === 'gaita' && P.ronco && n6 === 0) ronco(t, 36 + MUS_NOTA[P.ronco], D * 6, 0.017, nc === 0, nc === P.ac.length - 1);
    }
    const b = Math.max(F, P.baixoM || 0), p = Math.max(F, P.bombo || 0, voz === 'gaita' && !calma ? 0.5 : 0);
    if (b > 0.15 && n6 % 3 === 0) baixo(t, A[n6 ? 2 : 0] - (A[0] > 45 ? 12 : 0), D * 2.6, 0.1 * b);
    if (p > 0.25) { bodhran(t, 0.19 * p * XIGA[n6] * (0.85 + az() * 0.3), n6 % 3 !== 0); if (F > 0.3 && n6 % 3 === 0) pandeireta(t, 0.045 * F); }
  }
  /* a mesma idea para a primeira música: frauta sen adornos, bombo e sen balanceo */
  function frautaLisa(t, m, dur, v) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), g2 = ac.createGain(), g = ac.createGain(), vb = ac.createOscillator(), vg = ac.createGain(), f = musHz(m), fin = t + dur;
    o.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2; g2.gain.value = 0.18; vb.frequency.value = 5.2; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.006, t + Math.min(0.45, dur)); vb.connect(vg); vg.connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.05); g.gain.setTargetAtTime(v * 0.75, t + 0.06, 0.25); g.gain.setTargetAtTime(0, Math.max(t + 0.08, fin - 0.05), 0.05);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(bus); g.connect(envio); for (const x of [o, o2, vb]) { x.start(t); x.stop(fin + 0.4); }
  }
  function bombo(t, v) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(105, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.12); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28); o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.3); }
  function corcheaGalega(P, t, i, F, calma, az) {
    const n6 = i % 6, comp = Math.floor(i / 6), A = P.ac[comp % P.ac.length], rolda = Math.floor(comp / P.ac.length), esc = [A[0], A[1], A[2], A[0] + 12, A[1] + 12].sort((a, b) => a - b), D = P.passo;
    if (P.harpa && (!P.solta || az() < P.solta)) harpa(t + az() * 0.012, (P.solta ? esc[Math.floor(az() * 5)] : esc[DEDOS[n6]]) + 12 * (1 + (P.oitava || 0)), P.harpa * 0.16 * (n6 % 3 ? 0.72 : 1) * (0.85 + az() * 0.3));
    if (n6 === 0) { if (P.longas) for (const m of A) notaLonga(t, m, D * 6, P.longas * 0.028); }
    // a melodía soa unha volta si e outra non, para que non canse
    if (P.frauta && !calma && rolda % 2 === 0) { const q = P.notas[i % (P.ac.length * 6)]; if (q) frautaLisa(t, q[0], q[1] * D, P.frauta * 0.12); }
    const b = Math.max(F, P.baixo || 0), p = Math.max(F, P.bombo || 0);
    if (b > 0.15 && n6 % 3 === 0) baixo(t, A[n6 ? 2 : 0] - (A[0] > 45 ? 12 : 0), D * 2.6, 0.1 * b);
    if (p > 0.3) { if (n6 === 0) bombo(t, 0.17 * p); else if (n6 === 3) bombo(t, 0.1 * p); if (!P.bombo) pandeireta(t, (n6 % 3 === 0 ? 0.05 : 0.02) * p); else if (n6 === 5) bombo(t, 0.07 * p); }
  }
  /* ---- só para o final: sala grande, coro, bombos e o redobre que leva dunha parte á seguinte ---- */
  let sala = null, coroG = null;
  function abreSala() {
    if (sala) return; const sr = ac.sampleRate, L = Math.round(sr * 2.6), b = ac.createBuffer(2, L, sr);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c), az = mulberry32(91 + c); let y = 0; for (let i = 0; i < L; i++) { y += ((az() * 2 - 1) - y) * (0.75 - 0.6 * i / L); d[i] = y * Math.pow(1 - i / L, 3.2) * Math.min(1, i / (sr * 0.012)); } }
    sala = ac.createConvolver(); sala.buffer = b; const g = ac.createGain(); g.gain.value = 0.9; envio.connect(sala); sala.connect(g); g.connect(bus);
    coroG = ac.createGain(); for (const [f, q, v] of [[620, 5, 1], [1050, 7, 0.55], [2600, 8, 0.16]]) { const x = ac.createBiquadFilter(), y = ac.createGain(); x.type = 'bandpass'; x.frequency.value = f; x.Q.value = q; y.gain.value = v; coroG.connect(x); x.connect(y); y.connect(bus); y.connect(envio); }     // as resonancias dunha boca que di «a»
  }
  function pechaSala() { if (sala) { envio.disconnect(sala); sala = null; } }
  function coro(t, m, dur, v) {
    const g = ac.createGain(), vb = ac.createOscillator(), vg = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.35); g.gain.setValueAtTime(v, t + dur * 0.85); g.gain.linearRampToValueAtTime(0, t + dur * 1.2); g.connect(coroG);
    vb.frequency.value = 5; vg.gain.value = musHz(m) * 0.006; vb.connect(vg); vb.start(t); vb.stop(t + dur * 1.25);
    for (const c of [-9, 0, 8]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = musHz(m); o.detune.value = c; vg.connect(o.frequency); o.connect(g); o.start(t); o.stop(t + dur * 1.25); }
  }
  function bombazo(t, v) {
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(96, t); o.frequency.exponentialRampToValueAtTime(43, t + 0.18); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.75); o.connect(g); g.connect(bus); g.connect(envio); o.start(t); o.stop(t + 0.8);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), h = ac.createGain(); s.buffer = ruido; f.type = 'lowpass'; f.frequency.value = 480; h.gain.setValueAtTime(v * 0.6, t); h.gain.exponentialRampToValueAtTime(0.0008, t + 0.12); s.connect(f); f.connect(h); h.connect(bus); s.start(t); s.stop(t + 0.14);
  }
  function parteFinal(S, t0, i, az) {   // i: corchea dentro da parte
    abreSala(); musLe(S); const n6 = i % 6, comp = Math.floor(i / 6), D = S.passo, up = S.sube || 0, t = t0 + (n6 % 3 === 1 ? D * 0.08 : 0);
    if (up && !S.subida) { S.subida = true; S.ac = S.ac.map(a => a.map(m => m + up)); S.notas = S.notas.map(q => q && [q[0] + up, q[1]]); const f = S.arriba; S.arriba = m => f(m - up) + up; }
    corchea(S, t0, i, S.F || 0, false, az);
    for (const M of S.mais || []) {
      const [quen, v, oit, mel] = M, N = mel ? (M.lida || (M.lida = musLe({ acordes: 'D', melodia: mel }))).notas : S.notas, q = N[i]; if (!q) continue;
      const [toca, vb] = VOCES[quen]; toca(t + 0.012, q[0] + 12 * oit + (mel ? up : 0), q[1] * D * 0.96, vb * v * (oit ? 0.6 : 1), 0);
    }
    const A = S.ac[comp];
    if (S.coro && n6 === 0) for (const m of [A[0] + 12, A[2] + 12, A[1] + 12]) coro(t, m, D * 6, 0.05 * S.coro);
    if (S.bombazo && (n6 === 0 || n6 === 3 || (n6 === 5 && comp % 2))) bombazo(t, 0.3 * S.bombazo * (n6 === 0 ? 1 : n6 === 3 ? 0.6 : 0.4));
    if (S.medra && comp === 7) { const k = (n6 + 1) / 6; for (let j = 0; j < 2; j++) bodhran(t0 + j * D / 2, 0.16 * S.medra * k, j); if (n6 === 0) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), T = D * 6; s.buffer = ruido; s.loop = true; f.type = 'highpass'; f.frequency.value = 5200; g.gain.setValueAtTime(0.0005, t0); g.gain.exponentialRampToValueAtTime(0.05 * S.medra, t0 + T); g.gain.exponentialRampToValueAtTime(0.0005, t0 + T + 1.6); s.connect(f); f.connect(g); g.connect(bus); g.connect(envio); s.start(t0); s.stop(t0 + T + 1.7); } }     // prato que medra ata o golpe
    if (S === MUS_FINAL[5] && comp === 7 && n6 > 2) harpa(t, 74 + up + [0, 4, 7][n6 - 3], 0.05);
  }
  return { bus, corchea: (P, ...r) => (P.voces ? corchea : corcheaGalega)(P, ...r), parteFinal, pechaSala };
}

/* que peza toca agora mesmo */
function musEscolle() {
  const X = XA.mission, S = X && X.started && X.def.steps[X.s], me = G.player.ped;
  if ((S && S.t === 'boss') || XH.boss) return 'secano';
  if (XA.st === 'dive' || CAM.baixo) return 'mergullo';
  if (EPI.on && Math.hypot(me.x - HILL.x, me.z - HILL.z) < HILL.r1) return 'vila';      // na festa toca a muiñeira
  const h = me.y - groundH(me.x, me.z);
  if (h > 7 && MUS.peza !== 'alto' || h > 4 && MUS.peza === 'alto') return 'alto';
  if (TEMPO.chu > 0.5) return 'chuvia';
  if (G.night > 0.6) return 'noite';
  if (Math.hypot(me.x - HILL.x, me.z - HILL.z) < HILL.r1) return 'castelo';
  if (riverDist(me.x, me.z) < 32 || !isUrban(me.x, me.z) || (G.parkCenter && Math.hypot(me.x - G.parkCenter.x, me.z - G.parkCenter.z) < 90)) return 'rio';
  return 'vila';
}

/* cal das dúas músicas toca: a escollida no menú ou, se van as dúas, altérnanse cada pouco máis dun minuto.
   Só se troca cando empeza unha peza ou remata unha volta, para non cortar ningunha melodía */
function musTroca(fin) {
  const g = MUS.estilo === 'ambas' ? (fin && MUS.trocaT > 70 ? !MUS.galega : MUS.galega) : MUS.estilo === 'galega';
  if (g === MUS.galega) return false; MUS.galega = g; MUS.trocaT = 0; return true;
}
/* A peza do final vai polo reloxo da escena: `t` é o segundo da escena no que estamos. Se o móbil se atasca, a música agarda por ela */
const MUSF = { on: false, i: 0, base: 0, t: 0 };
function musFinal(v) { MUSF.on = v; MUSF.i = 0; MUSF.t = 0; MUSF.base = NaN; if (!v) { MUS.peza = ''; if (MUS.motor) MUS.motor.pechaSala(); } }
function musFinalPaso(M, now) {
  const b = now - MUSF.t; if (!(Math.abs(b - MUSF.base) < 0.09)) MUSF.base = b;
  while (MUSF.i < MUS_FINAL.length * MUS_COMP) {
    const n = Math.floor(MUSF.i / MUS_COMP), S = MUS_FINAL[n], k = MUSF.i % MUS_COMP, t = musFinalT(n) + k * S.passo, a = MUSF.base + 0.12 + t; if (a > now + 0.35) break;
    if (a > now - 0.02) M.parteFinal(S, Math.max(a, now + 0.005), k, _musAz); MUSF.i++;
  }
}
let _musT = 0, _musI = 0, _musOlla = 0;
const _musAz = mulberry32(77);
function updateMusica(dt, ac, saida) {
  if (!MUS.motor) { MUS.motor = musMotor(ac, saida); MUS.motor.bus.gain.value = 0; }
  const M = MUS.motor, now = ac.currentTime;
  if (dt <= 0 || MUS.vol <= 0) { M.bus.gain.setTargetAtTime(MUS.vol * 1.6, now, 0.2); return; }
  if (MUSF.on) { M.bus.gain.setTargetAtTime(MUS.vol * 1.6, now, 0.2); musFinalPaso(M, now); _musT = 0; return; }
  // a forza sobe nas ondas, no planeo e correndo rápido, e baixa amodo
  const v = Math.hypot(XA.vx || 0, XA.vz || 0), quer = XA.st === 'onda' ? 1 : XA.st === 'air' && v > 9 ? 0.75 : XA.st === 'wall' ? 0.5 : 0;
  MUS.forza = quer > MUS.forza ? Math.min(quer, MUS.forza + dt * 0.45) : Math.max(quer, MUS.forza - dt * 0.12);
  const fala = !!G.dialog, conta = fala || (typeof ESC !== 'undefined' && !!ESC.on);
  M.bus.gain.setTargetAtTime(MUS.vol * (fala ? 0.8 : 1.6), now, 0.4);
  if ((_musOlla -= dt) < 0) { _musOlla = 0.3; const q = musEscolle(); if (q !== MUS.querida) { MUS.querida = q; MUS.cambioT = 0; } }
  MUS.cambioT += dt; MUS.trocaT += dt;
  if (_musT < now - 0.05) _musT = now + 0.06;                       // comezo, ou volta dunha pausa
  while (_musT < now + 0.22) {
    // só se cambia de peza ao empezar compás, e se levamos un pouco no sitio novo
    if (MUS.querida !== MUS.peza && (_musI % 6 === 0 || !MUS.peza) && (!MUS.peza || MUS.querida === 'secano' || MUS.cambioT > (MUS.querida === 'mergullo' || MUS.peza === 'mergullo' ? 0.4 : 2.5))) { MUS.peza = MUS.querida; _musI = 0; musTroca(true); }
    let P = musLe((MUS.galega ? MUS_GALEGA : MUS_PEZAS)[MUS.peza]);
    if (_musI && _musI % 6 === 0 && musTroca(_musI % (P.ac.length * 6) === 0)) { _musI = 0; P = musLe((MUS.galega ? MUS_GALEGA : MUS_PEZAS)[MUS.peza]); }
    M.corchea(P, _musT, _musI, MUS.forza, conta && MUS.peza !== 'secano', _musAz);
    _musT += P.passo * (1 - 0.06 * MUS.forza); _musI++;
  }
}
