'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · nitidez nos móbiles
   Nun móbil a resolución non se pode cambiar xogando (en Android daba cadros negros), así que se escolle ao abrir. En «Automática» vai polo que se
   mediu a última vez: se a tarxeta gráfica ía sobrada, ábrese máis nítido; se era ela a que freaba, menos, e xa non se volve probar.
   Se quen frea é o procesador, baixar a nitidez non axudaría nada: por iso se mira canto sobra de cada fotograma despois de prepararse.
   ========================================================== */
const NIT = { MODO: 'xaciacabe_nitidez', MEDIDA: 'xaciacabe_nitidez_auto', TEITO: 'xaciacabe_nitidez_teito', pasos: [0.8, 1, 1.25], pr: 0, t: 0, n: 0, cpu: 0, san: 0 };
function nitidezInicial(base) {
  if (!MEM.android) return base;
  const modo = memLe(NIT.MODO) || 'auto', max = NIT.pasos[NIT.pasos.length - 1];
  NIT.pr = MEM.nivel || modo === 'normal' ? base : modo === 'alta' ? max : clamp(+memLe(NIT.MEDIDA) || base, NIT.pasos[0], max);
  return NIT.pr;
}
/* cada fotograma xogado: canto pasou dende o anterior e canto levou preparalo */
function nitidezMide(d, cpu) {
  if (!MEM.android || d > 250) return; NIT.t += d; NIT.cpu += cpu; NIT.n++; NIT.san += d;
  if (NIT.san > 300000) { NIT.san = -Infinity; memAlivia(); }
  if (NIT.t < 30000) return;
  const f = NIT.t / NIT.n, sobra = f - NIT.cpu / NIT.n, i = NIT.pasos.findIndex(p => p >= NIT.pr - 0.01), teito = +memLe(NIT.TEITO) || 9; NIT.t = NIT.cpu = NIT.n = 0;
  let k = i; if (f > 24 && sobra > 8 && i > 0) { k = i - 1; memPon(NIT.TEITO, NIT.pasos[k]); }     // agarda pola gráfica
  else if (f < 34 && (f < 18.5 || sobra < 4)) k = NIT.pasos.length - 1;
  memPon(NIT.MEDIDA, Math.min(NIT.pasos[k], +memLe(NIT.TEITO) || teito));
}
addEventListener('DOMContentLoaded', () => {
  const o = $('optNit'), si = MEM.ios ? false : matchMedia('(pointer: coarse)').matches; o.hidden = $('lblNit').hidden = !si; o.value = memLe(NIT.MODO) || 'auto';
  o.onchange = () => { memPon(NIT.MODO, o.value === 'auto' ? 0 : o.value); if (o.value !== 'normal') memPon(NIT.TEITO, 0); $('qNote').hidden = false; };
});
