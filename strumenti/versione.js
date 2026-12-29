// Scrive in sw.js l'elenco degli script, preso da index.html, e la versione ricavata dal contenuto dei file:
// se non cambia, i telefoni continuano a usare la copia vecchia.
const fs = require('node:fs'), path = require('node:path'), { createHash } = require('node:crypto');
const radice = path.join(__dirname, '..'), dove = path.join(radice, 'sw.js');

function leggi() {
  const testo = fs.readFileSync(dove, 'utf8'), script = [...fs.readFileSync(path.join(radice, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  let giusto = testo.replace(/(\/\* script \*\/\n)[\s\S]*?( *\/\* fine script \*\/)/, (_, a, b) => a + script.map((f) => `  '${f}',\n`).join('') + b);
  const file = [...giusto.match(/const FILE = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]), somma = createHash('sha256');
  for (const f of file) if (f !== './') somma.update(f).update(fs.readFileSync(path.join(radice, f)));
  const versione = somma.digest('hex').slice(0, 10);
  giusto = giusto.replace(/const VERSIONE = '[^']*'/, `const VERSIONE = '${versione}'`);
  return { testo, giusto, file, versione };
}
module.exports = { leggi };
if (require.main === module) {
  const { testo, giusto, versione } = leggi();
  if (testo !== giusto) fs.writeFileSync(dove, giusto);
  console.log(testo === giusto ? `Versione ${versione}, già a posto.` : `Versione ${versione} scritta in sw.js.`);
}
