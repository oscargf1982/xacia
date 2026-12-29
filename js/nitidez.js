'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · nitidez nos móbiles
   Nun móbil a resolución non se pode cambiar xogando (en Android daba cadros negros), así que se escolle ao abrir. En «Automática» vai polo que se
   mediu a última vez: se a tarxeta gráfica ía sobrada, ábrese máis nítido; se era ela a que freaba, menos, e xa non se volve probar.
   Se quen frea é o procesador, baixar a nitidez non axudaría nada: por iso se mira canto sobra de cada fotograma despois de prepararse.
   Ás veces non se nota: a tarxeta vai atrasada e o procesador agarda por ela sen que se saiba. Por iso, se co máximo non se chega aos 60, próbase unha vez
   cun paso menos na seguinte apertura, e só queda así se de verdade vai máis fluído.
   ========================================================== */
const NIT = { MODO: 'xaciacabe_nitidez', MEDIDA: 'xaciacabe_nitidez_auto', TEITO: 'xaciacabe_nitidez_teito', pasos: [0.8, 1, 1.25], pr: 0, t: 0, n: 0, cpu: 0, san: 0, tT: 0, tN: 0, PROBA: 'xaciacabe_nitidez_proba' };
function nitidezInicial(base) {
  if (!MEM.android) return base;
  if (MINIMA.on) return NIT.pr = memLe(NIT.MODO) === 'alta' ? 1 : base;
  const modo = memLe(NIT.MODO) || 'auto', max = NIT.pasos[NIT.pasos.length - 1];
  NIT.pr = MEM.nivel || modo === 'normal' ? base : modo === 'alta' ? max : clamp(+memLe(NIT.MEDIDA) || base, NIT.pasos[0], max);
  return NIT.pr;
}
/* cada fotograma xogado: canto pasou dende o anterior e canto levou preparalo */
function nitidezMide(d, cpu) {
  if (!MEM.android || d > 250) return; NIT.t += d; NIT.cpu += cpu; NIT.n++; NIT.san += d;
  if (NIT.san > 300000) { NIT.san = -Infinity; memAlivia(); }
  if (MINIMA.on || NIT.t < 30000) return;     // na calidade Mínima a nitidez é fixa
  const f = NIT.t / NIT.n, sobra = f - NIT.cpu / NIT.n, i = NIT.pasos.findIndex(p => p >= NIT.pr - 0.01), teito = +memLe(NIT.TEITO) || 9; NIT.tT += NIT.t; NIT.tN += NIT.n; NIT.t = NIT.cpu = NIT.n = 0;
  const max = NIT.pasos.length - 1, proba = +memLe(NIT.PROBA) || 0, media = NIT.tT / NIT.tN;     // proba: o que tardaba cada fotograma co máximo; -1, xa se probou e non axudaba
  if (proba > 0 && i === max - 1) { const vale = media < proba * 0.9; if (NIT.tN * media < 60000) return; memPon(NIT.PROBA, vale ? 0 : -1); if (vale) memPon(NIT.TEITO, NIT.pasos[i]); memPon(NIT.MEDIDA, NIT.pasos[vale ? i : max]); return; }
  let k = i; if (f > 24 && sobra > 8 && i > 0) { k = i - 1; memPon(NIT.TEITO, NIT.pasos[k]); }     // agarda pola gráfica
  else if (f < 34 && (f < 18.5 || sobra < 4)) k = max;
  if (k === max && i === max && proba === 0) { if (NIT.tN * media >= 60000 && media > 19.5) { memPon(NIT.PROBA, Math.round(media * 10) / 10); k = max - 1; } }
  memPon(NIT.MEDIDA, Math.min(NIT.pasos[k], +memLe(NIT.TEITO) || teito));
}
addEventListener('DOMContentLoaded', () => {
  const o = $('optNit'), si = MEM.ios ? false : matchMedia('(pointer: coarse)').matches; o.hidden = $('lblNit').hidden = !si; o.value = memLe(NIT.MODO) || 'auto';
  o.onchange = () => { memPon(NIT.MODO, o.value === 'auto' ? 0 : o.value); if (o.value !== 'normal') { memPon(NIT.TEITO, 0); memPon(NIT.PROBA, 0); } $('qNote').hidden = false; };
});
