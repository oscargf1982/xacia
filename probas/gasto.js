// Canto custa debuxar cada zona da vila, en modo móbil e calidade Baixa. Percorre as rúas, unha mostra cada 250 m, mirando aos catro lados.
//   node probas/gasto.js            compara con probas/gasto.json e sae con erro se algunha zona se pasa
//   node probas/gasto.js --garda    garda as medidas de agora como referencia (só cando o aumento é a propósito e se probou nun móbil)
//   node probas/gasto.js --minima   o mesmo na calidade Mínima (js/minima.js), contra probas/gasto-minima.json
// Fai falta Playwright con Chromium. Non mide fotogramas por segundo: conta o que se manda debuxar e as fachadas que hai que ter abertas.
const { chromium, devices } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..'), MINIMA = process.argv.includes('--minima'), REF = path.join(__dirname, MINIMA ? 'gasto-minima.json' : 'gasto.json');
const TOPE = MINIMA ? { debuxos: 450, triangulos: 950000, texturas: 240 } : { debuxos: 950, triangulos: 2300000, texturas: 240 };     // por riba disto, aviso aínda que non medrase. texturas: o tope de MEM.tope en Baixa
const MEDRA = 1.08;                                                      // e se unha zona medra máis dun 8 %, tamén
const TIPOS = { '.js': 'text/javascript', '.json': 'application/json', '.html': 'text/html', '.webp': 'image/webp' };
require('./version.js').comproba();     // pegadas.json ten que estar ao día antes de publicar
(async () => {
  const srv = http.createServer((r, s) => {
    const f = path.join(RAIZ, decodeURIComponent(r.url.split('?')[0]).replace(/\/$/, '/index.html'));
    fs.readFile(f, (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); s.end(d); });
  }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const c = await b.newContext({ ...devices['Pixel 7 landscape'], deviceScaleFactor: 1 }), p = await c.newPage(), erros = []; p.setDefaultTimeout(120000);
    await p.route(/fonts\.g/, r => r.abort()); p.on('pageerror', e => erros.push(e.message));
    await p.addInitScript(q => {
      localStorage.setItem('xaciacabe_q', q); window.__test = true; window.__para = false;
      const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = f => raf(t => { if (!(window.__para && f.name === 'loop')) f(t); });
      addEventListener('DOMContentLoaded', () => setInterval(() => { const e = document.getElementById('btnEntra'); if (e && !e.hidden) e.click(); }, 50));
    }, MINIMA ? 'min' : 'low');
    await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => { const m = document.getElementById('menuMain'); return m && !m.hidden; });
    const Z = await p.evaluate(() => {
      window.__para = true; const gl = renderer.getContext(); for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) gl[k] = () => { };
      const L = 250, celas = new Map(), o = {};     // en cada cadro da vila, o cruce máis próximo ao centro
      for (const n of NODES) { const i = Math.floor(n.x / L), j = Math.floor(n.z / L), d = Math.hypot(n.x - (i + 0.5) * L, n.z - (j + 0.5) * L), k = `${i},${j}`, v = celas.get(k); if (!v || d < v.d) celas.set(k, { d, n }); }
      const Q = new Set([...MEM.dormen, ...MEM.espertas]);
      for (const [k, { n }] of celas) {
        const y = groundH(n.x, n.z) + 3; let ch = 0, tri = 0, tex = 0;
        for (let a = 0; a < 4; a++) {
          camera.position.set(n.x, y, n.z); camera.lookAt(n.x + Math.sin(a * Math.PI / 2) * 50, y, n.z + Math.cos(a * Math.PI / 2) * 50); camera.updateMatrixWorld();
          draw(); ch = Math.max(ch, renderer.info.render.calls); tri = Math.max(tri, renderer.info.render.triangles);
        }
        for (const q of Q) if (memDista(q) < MEM_PRETO) tex += memPeso(q);
        o[k] = { sitio: [Math.round(n.x), Math.round(n.z)], debuxos: ch, triangulos: tri, texturas: Math.round(tex / 1048576) };
      }
      return o;
    });
    if (erros.length) throw new Error(erros.join('\n'));
    if (process.argv.includes('--garda')) { fs.writeFileSync(REF, '{\n' + Object.entries(Z).map(([k, v]) => `  "${k}": ${JSON.stringify(v)}`).join(',\n') + '\n}\n'); console.log('Referencia gardada:', Object.keys(Z).length, 'zonas'); }
    const R = fs.existsSync(REF) ? JSON.parse(fs.readFileSync(REF)) : {}, malas = [];
    for (const k in Z) for (const m in TOPE) {
      const v = Z[k][m], r = R[k] && R[k][m], onde = `(${Z[k].sitio}) ${m}: ${v}`, marxe = { debuxos: 20, triangulos: 40000, texturas: 8 }[m];
      if (r !== undefined && v > r * MEDRA + marxe) malas.push(`${onde}, antes ${r}`); else if (v > TOPE[m] && !(r > TOPE[m])) malas.push(`${onde}, tope ${TOPE[m]}`);
    }
    for (const m in TOPE) console.log(`As que máis ${m}:`, Object.values(Z).sort((a, b) => b[m] - a[m]).slice(0, 4).map(z => `(${z.sitio}) ${z[m]}`).join(' · '));
    const xa = Object.values(Z).filter(z => Object.keys(TOPE).some(m => z[m] > TOPE[m])); if (xa.length) console.log(`Por riba do tope, xa na referencia ou agora: ${xa.map(z => `(${z.sitio})`).join(' ')}`);
    console.log(malas.length ? 'PÁSASE:\n  ' + malas.join('\n  ') : `Ningunha zona medrou de máis (${Object.keys(Z).length} zonas)`); process.exitCode = malas.length ? 1 : 0;
  } finally { await b.close(); srv.close(); }
})().catch(e => { console.error(e); process.exit(1); });
