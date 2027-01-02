// Número de versión e pegadas do código. Hai que pasalo SEMPRE antes de publicar, despois do último cambio en js/ ou vendor/:
//   node probas/version.js 112    pon o ?v=112 en index.html, a caché en sw.js e refai pegadas.json
//   node probas/version.js        só comproba (probas/gasto.js tamén o fai)
// Con pegadas.json os móbiles baixan en cada versión só os ficheiros que cambiaron (sw.js). Cada versión publicada leva un número novo.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), R = path.join(__dirname, '..'), le = f => fs.readFileSync(path.join(R, f), 'utf8');
const TAG = /(<script src="((?:js|vendor)\/[^"?]+\.js))(?:\?v=(\d+))?"/g, guions = () => [...le('index.html').matchAll(TAG)];
const pegadas = () => Object.fromEntries(guions().map(m => [m[2], crypto.createHash('sha256').update(fs.readFileSync(path.join(R, m[2]))).digest('hex').slice(0, 16)]));
exports.comproba = () => {
  const G = guions(), V = new Set(G.map(m => m[3])), v = +G[0][3], P = JSON.parse(le('pegadas.json')), F = pegadas(), mal = [];
  if (V.size > 1) mal.push('index.html mestura versións: ' + [...V].join(', '));
  if (P.v !== v) mal.push(`pegadas.json é da versión ${P.v} e index.html da ${v}`);
  if (!le('sw.js').includes(`'v${v}'`)) mal.push('a caché de sw.js non é a v' + v);
  if (+(le('index.html').match(/data-ficheiros="(\d+)"/) || [])[1] !== G.length) mal.push('data-ficheiros non é ' + G.length);
  const d = [...new Set([...Object.keys(F), ...Object.keys(P.f)])].filter(k => F[k] !== P.f[k]); if (d.length) mal.push('pegadas vellas: ' + d.join(', '));
  if (mal.length) throw new Error('Falta pasar node probas/version.js N:\n  ' + mal.join('\n  ')); return v;
};
if (require.main === module) {
  const v = +process.argv[2];
  if (v) {
    let h = le('index.html').replace(TAG, `$1?v=${v}"`); h = h.replace(/data-ficheiros="\d+"/, `data-ficheiros="${[...h.matchAll(TAG)].length}"`);
    fs.writeFileSync(path.join(R, 'index.html'), h); fs.writeFileSync(path.join(R, 'sw.js'), le('sw.js').replace(/(CACHE = PREFIXO \+ )'v\d+'/, `$1'v${v}'`));
    fs.writeFileSync(path.join(R, 'pegadas.json'), JSON.stringify({ v, f: pegadas() }, null, 1) + '\n');
  }
  try { console.log('Versión', exports.comproba(), 'correcta'); } catch (e) { console.error(e.message); process.exit(1); }
}
