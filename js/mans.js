'use strict';
/* ==========================================================
   A lenda da Xacia do Cabe · as mans da xente
   Mans con pulso, catro dedos que se pechan e polgar que se opón; e o xeito de que un brazo vaia
   buscar o que ten que coller (manillar, vasoira, correa...) en vez de quedar no aire.
   Cada agarre dise así: { p, d, n, r, cobado, man }
     p: punto que toca a palma · d: cara a onde van os dedos · n: cara a onde mira a palma
     r: grosor do que se colle · cobado: cara a onde sae o cóbado · man: nome en MAN_XEITO
   As medidas son as do corpo en repouso (de pé, mirando a +z); con `mundo` son posicións da vila.
   `garra: [dereita, esquerda]` vai en TRAXES (o que leva sempre) ou no peón, p.garra (o que colle un intre).
   ========================================================== */
const MAN_OSO = { man: [16, 17], dedo: [18, 19], medio: [20, 21], punta: [22, 23], polgar: [24, 25], polgar2: [26, 27] };
const MAN_X = 0.211, manPt = (s, x, y, z) => [s * (MAN_X - x), 0.985 - y, 0.004 + z];
// onde nace cada articulación, da man dereita (s = -1) e da esquerda
const MAN_NOS = [[0, 0, 0], [0.003, 0.074, 0], [0.004, 0.107, 0], [0.004, 0.132, 0], [0.003, 0.016, 0.022], [0.012, 0.052, 0.049]];
const FIG_XUNTA = [...OSO_XUNTA, ...MAN_NOS.flatMap(q => [manPt(-1, ...q), manPt(1, ...q)])];
/* canto se dobra cada nó: [nós, medio, punta, polgar cara á palma, punta do polgar] */
const MAN_XEITO = {
  solta: [0.3, 0.42, 0.25, 0.3, 0.2], aberta: [0.05, 0.1, 0.06, 0.05, 0.05], conca: [0.32, 0.32, 0.22, 0.05, 0.1], puno: [1.2, 1.45, 0.85, 1.25, 0.6],
  pau: [1.0, 1.35, 0.8, 1.2, 0.55], tubo: [0.5, 0.92, 0.7, 0.85, 0.3], correa: [1.2, 1.5, 0.7, 0.95, 0.5], frauta: [0.5, 0.6, 0.35, 0.75, 0.1], lamina: [1.25, 0.35, 0.15, 0.45, 0.1], collida: [0.62, 0.55, 0.3, 0.55, 0.25], farol: [0.12, 0.25, 0.2, 0.1, 0.1],
};

/* ---------- a forma ---------- */
function facerMan(B, s, E) {
  const i = s > 0 ? 1 : 0, fo = OSO.antebrazo[i], [w0, w1, w2, w3, wp, wq] = ['man', 'dedo', 'medio', 'punta', 'polgar', 'polgar2'].map(k => MAN_OSO[k][i]), m = (E.muller ? 0.92 : 1.04) * (E.neno ? 0.95 : 1), cm = E.luvas || 'pel', mm = E.luvas ? 'tea' : 'pel', fino = B.d > 0.7;
  const M = (x, y, z, a, b = a) => [...manPt(s, x * m, y * m, z * m), a * m, b * m];
  const pd = (x, y) => { const Y = (0.985 - y) / m; return Y < 0.014 ? mestura(fo, w0, sstep(-0.028, 0.012, Y)) : Y < 0.091 ? mestura(w0, w1, sstep(0.064, 0.084, Y)) : Y < 0.12 ? mestura(w1, w2, sstep(0.099, 0.115, Y)) : mestura(w2, w3, sstep(0.125, 0.139, Y)); };
  // pulso e palma, co vulto do polgar e o do canto
  B.tubo('pel', [M(0, -0.045, 0, 0.0215, 0.0245), M(0, -0.012, 0.001, 0.0195, 0.0255), M(0, 0.01, 0.001, 0.019, 0.028)], pd, 'pel', { seg: 14, sub: 2 });
  B.tubo(mm, [M(0, 0.0, 0.001, 0.0195, 0.0265), M(0.001, 0.02, 0.002, 0.0185, 0.034), M(0.002, 0.045, 0.002, 0.0165, 0.0395), M(0.003, 0.066, 0.001, 0.0145, 0.0405), M(0.003, 0.079, 0.001, 0.0105, 0.038)], pd, cm, { seg: 16, tapa: 2, e: 2.5, tom: (th, v) => 1 - 0.07 * sstep(0.7, 1, v) });
  B.bola(mm, ...M(0.012, 0.03, 0.021, 0).slice(0, 3), 0.0125 * m, 0.027 * m, 0.0155 * m, [[w0, 0.6], [wp, 0.4]], cm, { seg: 12, xira: [-0.5, 0, 0] });
  if (fino) {
    B.bola(mm, ...M(0.01, 0.036, -0.022, 0).slice(0, 3), 0.0105 * m, 0.029 * m, 0.014 * m, [[w0, 1]], cm, { seg: 10 });
    for (let k = 0; k < 4; k++) {
      const z = 0.0305 - k * 0.0198, l = [0.93, 1.06, 1, 0.79][k], r = [0.0099, 0.0102, 0.0098, 0.0087][k], a = 0.068 + [0.001, 0.003, 0.001, -0.004][k], Y = q => a + (0.152 - 0.068) * q * l, f = (1 - 2 * k / 3) * 0.0022;
      B.tubo('pel', [M(0.003, a, z, r * 0.98), M(0.0035, Y(0.24), z + f * 0.3, r * 0.96), M(0.004, Y(0.46), z + f * 0.6, r * 1.04, r * 1.02), M(0.004, Y(0.62), z + f * 0.8, r * 0.92), M(0.004, Y(0.76), z + f, r * 0.94), M(0.0045, Y(0.9), z + f, r * 0.86), M(0.005, Y(1), z + f, r * 0.6)], pd, 'pel', { seg: 9, sub: 2, tapa: 2, tom: (th, v) => v > 0.93 ? [1, 0.91, 0.88] : 1 - 0.11 * gau(v - 0.5, 0.035) - 0.09 * gau(v - 0.74, 0.03) });
      // a uña, por fóra
      B.bola('lis', ...M(0.0045 - r * 0.72, Y(0.93), z + f, 0).slice(0, 3), 0.0024 * m, 0.0068 * m, r * 0.62 * m, [[w3, 1]], 'pel', { seg: 7, tom: () => [1.12, 1.0, 0.98] });
      if (E.luvas) B.tubo('tea', [M(0.003, a + 0.002, z, r * 1.12), M(0.0035, Y(0.25), z + f * 0.3, r * 1.14), M(0.0035, Y(0.27), z + f * 0.3, r * 1.02)], pd, cm, { seg: 9, sub: 1, tom: (th, v) => v > 0.6 ? 0.8 : 1 });
    }
  } else B.tubo('pel', [M(0.003, 0.068, 0.001, 0.0115, 0.037), M(0.004, 0.1, 0.001, 0.0108, 0.037), M(0.004, 0.128, 0.001, 0.0098, 0.034), M(0.005, 0.15, 0.001, 0.0075, 0.025)], pd, 'pel', { seg: 12, sub: 2, tapa: 2, e: 2.6, tom: th => 1 - 0.18 * Math.max(0, Math.cos(th * 8)) });
  B.tubo('pel', [M(0.004, 0.012, 0.018, 0.0125), M(0.008, 0.032, 0.036, 0.0125, 0.012), M(0.012, 0.05, 0.048, 0.0118, 0.0112), M(0.015, 0.067, 0.055, 0.0112, 0.0105), M(0.017, 0.082, 0.058, 0.0078)], (x, y) => mestura(wp, wq, sstep(0.042, 0.06, (0.985 - y) / m)), 'pel', { seg: 9, sub: 2, tapa: 3, tom: (th, v) => v > 0.93 ? [1, 0.91, 0.88] : 1 });
}

/* ---------- o brazo que vai buscar as cousas ---------- */
const _manV = Array.from({ length: 12 }, () => new THREE.Vector3()), _manQ = Array.from({ length: 9 }, () => new THREE.Quaternion()), _manM = Array.from({ length: 5 }, () => new THREE.Matrix4()), _manBaixo = new THREE.Vector3(0, -1, 0), _manY = new THREE.Vector3(0, 1, 0), _manUn = new THREE.Vector3(1, 1, 1);
// a orientación da man a partir dos dedos (d) e da palma (n)
function manXiro(s, d, n, q) {
  const f = _manV[9].copy(d).normalize(), N = _manV[10].copy(n).addScaledVector(f, -n.dot(f)).normalize(), t = _manV[11].copy(f).cross(N).multiplyScalar(-s);
  _manM[4].makeBasis(N.multiplyScalar(-s), f.negate(), t); return q.setFromRotationMatrix(_manM[4]);
}
/* posición dun óso no marco do tronco → matriz do mundo */
function _manPon(O, o, T, pos, q) { _manM[3].compose(pos, q, _manUn); O[o].matrixWorld.multiplyMatrices(T, _manM[3]); }
/* move brazos, pulsos e dedos dunha figura. `sempre`: a garra propia do traxe */
function figMans(F, sempre) {
  const p = F.p, O = F.osos, T = O[OSO.torso].matrixWorld, S = p._sm, E = F.man || (F.man = [0, 1].map(() => ({ k: 0, x: [...MAN_XEITO.solta], g: null }))), dt = Math.min(0.05, Math.max(0, G.t - (F.manT || 0))), novo = F.manS !== S || !(G.t - F.manT < 1); F.manT = G.t; F.manS = S;
  const quedo = !S || p.arms ? (p.arms ? 0 : 1) : (1 - S.w) * (1 - S.sit) * (1 - S.lie), inv = _manM[0].copy(T).invert();
  const leva = p.manP && p.xeito ? p.xeito.leva || '-' : null;      // bolsa na dereita; móbil, bastón ou paraugas na esquerda (xente.js)
  for (const i of [0, 1]) {
    const s = i ? 1 : -1, e = E[i], agora = p.garra && p.garra[i], g = agora || (sempre && sempre[i]), solta = !agora && i && sempre && g && !g.fixa ? sstep(0.04, 0.16, S ? S.arm : 0) : 0, quer = g ? agora ? 1 : quedo * (1 - solta) : 0;
    if (g) e.g = g; e.k = novo ? quer : e.k + clamp(quer - e.k, -dt * 4, dt * 4); const k = e.g ? _suaveM(e.k) : 0;
    // os dedos
    const X = MAN_XEITO[k > 0.35 ? e.g.man || 'pau' : p.mans || (leva && (i ? p.pg > 0.02 || leva !== 'bolsa' && leva !== '-' : leva === 'bolsa') ? 'pau' : 'solta')], v = novo ? 1 : 1 - Math.exp(-dt * 9); for (let j = 0; j < 5; j++) e.x[j] += (X[j] - e.x[j]) * v;
    const a = OSO.brazo[i], b = OSO.antebrazo[i], h = MAN_OSO.man[i];
    if (k > 0.001) {
      const C = e.g, Sh = _manV[0].set(s * 0.235, 0.23, 0), P = _manV[1], d = _manV[2], n = _manV[3], cob = _manV[4], m = F.manTam || 1;
      if (C.mundo) { P.set(...C.p).applyMatrix4(inv); d.set(...C.d).transformDirection(inv); n.set(...C.n).transformDirection(inv); } else { P.set(C.p[0], C.p[1] - 1.3, C.p[2]); d.set(...C.d).normalize(); n.set(...C.n).normalize(); }
      cob.set(...(C.cobado || [s * 0.6, -1, -0.5])).normalize(); const qm = manXiro(s, d, n, _manQ[0]);
      // do punto que se toca ao pulso
      P.addScaledVector(_manV[5].copy(_manBaixo).applyQuaternion(qm), -(C.en === undefined ? 0.066 : C.en) * m).addScaledVector(_manV[5].set(-s, 0, 0).applyQuaternion(qm), -0.017 * m - (C.r || 0));
      // mestura coa postura de antes, para que colla e solte amodo
      if (k < 1) {
        _manM[1].multiplyMatrices(inv, O[b].matrixWorld); _manM[1].decompose(_manV[5], _manQ[1], _manV[6]); _manV[5].add(_manV[6].set(-s * 0.024, -0.245, 0.004).applyQuaternion(_manQ[1])); P.lerpVectors(_manV[5], P, k); qm.copy(_manQ[1].slerp(qm, k));
        _manM[1].multiplyMatrices(inv, O[a].matrixWorld); _manM[1].decompose(_manV[5], _manQ[1], _manV[6]); _manV[5].copy(_manBaixo).applyQuaternion(_manQ[1]); cob.lerpVectors(_manV[5], cob, k).normalize();
      }
      const L1 = 0.3, L2 = 0.2465, obx = _manV[5].copy(P), qa = _manQ[2], qb = _manQ[3], Cb = _manV[6], u = _manV[7], w = _manV[8];
      for (let volta = 0; volta < 3; volta++) {
        u.subVectors(obx, Sh); const l = clamp(u.length(), 0.12, L1 + L2 - 0.004), x = (l * l + L1 * L1 - L2 * L2) / (2 * l), y = Math.sqrt(Math.max(0, L1 * L1 - x * x)); u.normalize();
        w.copy(cob).addScaledVector(u, -cob.dot(u)).normalize(); Cb.copy(Sh).addScaledVector(u, x).addScaledVector(w, y);
        const pu = w.copy(Sh).addScaledVector(u, l);
        // brazo: o xiro mínimo dende o repouso, e a metade do que pide a dobra do cóbado
        const da = u.subVectors(Cb, Sh).normalize(), df = _manV[9].subVectors(pu, Cb).normalize(); qa.setFromUnitVectors(_manBaixo, da);
        _manV[10].copy(df).applyQuaternion(_manQ[4].copy(qa).invert()); if (Math.hypot(_manV[10].x, _manV[10].z) > 0.05) qa.multiply(_manQ[4].setFromAxisAngle(_manY, clamp(Math.atan2(_manV[10].x, _manV[10].z), -2.4, 2.4) * 0.5));
        qb.setFromUnitVectors(da, df).multiply(qa);
        // antebrazo: acompaña a man na metade do xiro, como fan o cúbito e o radio
        _manV[10].set(-s, 0, 0).applyQuaternion(qm).applyQuaternion(_manQ[4].copy(qb).invert()); if (Math.hypot(_manV[10].x, _manV[10].z) > 0.15) { const r = Math.atan2(_manV[10].x, _manV[10].z) + s * 1.5708; qb.multiply(_manQ[4].setFromAxisAngle(_manY, clamp(Math.atan2(Math.sin(r), Math.cos(r)), -2, 2) * 0.55)); }
        obx.add(P).sub(_manV[10].set(-s * 0.024, -0.245, 0.004).applyQuaternion(qb).add(Cb)); if (volta === 2) break;
      }
      _manPon(O, a, T, Sh, qa); _manPon(O, b, T, Cb, qb); _manPon(O, h, T, _manV[10].set(-s * 0.024, -0.245, 0.004).applyQuaternion(qb).add(Cb), qm);
    } else { _manM[1].makeTranslation(-s * 0.024, -0.245, 0.004); O[h].matrixWorld.multiplyMatrices(O[b].matrixWorld, _manM[1]); }
    // dedos e polgar, cada un colgado do anterior
    let pai = h, q0 = FIG_XUNTA[h]; for (let j = 0; j < 3; j++) { const o = MAN_OSO[['dedo', 'medio', 'punta'][j]][i], q = FIG_XUNTA[o]; _manM[1].makeRotationZ(-s * e.x[j]).setPosition(q[0] - q0[0], q[1] - q0[1], q[2] - q0[2]); O[o].matrixWorld.multiplyMatrices(O[pai].matrixWorld, _manM[1]); pai = o; q0 = q; }
    pai = h; q0 = FIG_XUNTA[h]; for (let j = 0; j < 2; j++) { const o = MAN_OSO[j ? 'polgar2' : 'polgar'][i], q = FIG_XUNTA[o]; _manM[1].makeRotationFromQuaternion(_manQ[4].setFromAxisAngle(_manV[10].set(j ? -s * 0.6 : 0, 1, 0).normalize(), -s * e.x[3 + j])).setPosition(q[0] - q0[0], q[1] - q0[1], q[2] - q0[2]); O[o].matrixWorld.multiplyMatrices(O[pai].matrixWorld, _manM[1]); pai = o; q0 = q; }
  }
}
/* unha man a cada lado dunha cousa que está en x, y, z (posición da vila), a `ancho` do centro */
function garraDous(p, x, y, z, ancho, man, mais = {}) {
  const S = Math.sin(p.yaw), C = Math.cos(p.yaw), vai = (a, b, c) => [S * a + C * b, c, C * a - S * b];
  return [-1, 1].map(s => { const [X, , Z] = vai(0, s * ancho, 0); return { mundo: 1, man, p: [x + X, y, z + Z], d: vai(1, 0, 0.45), n: vai(0, -s, 0), ...mais, cobado: [s * 0.7, -1, -0.2] }; });
}
const _suaveM = k => k * k * (3 - 2 * k);
/* o que leva na man (vasoira, xornal): móvese co corpo e só se ve mentres o ten collido */
function figLeva(F, ve) {
  const m = F.leva; if (!m) return; const e = F.man && F.man[m.userData.man]; m.visible = !!ve && !!e && e.k > 0.5 && e.g === F.garra[m.userData.man]; if (!m.visible) return;
  m.matrix.multiplyMatrices(F.osos[OSO.cadeira].matrixWorld, _manM[1].makeTranslation(0, -OSO_XUNTA[0][1], 0)); m.matrixWorldNeedsUpdate = true;
}
