// Scrive in sw.js la versione ricavata dal contenuto dei file: se non cambia, i telefoni continuano a usare la copia vecchia.
const fs = require('node:fs'), path = require('node:path'), { createHash } = require('node:crypto');
const radice = path.join(__dirname, '..'), dove = path.join(radice, 'sw.js');

function leggi() {
  const testo = fs.readFileSync(dove, 'utf8'), file = [...testo.match(/const FILE = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const somma = createHash('sha256');
  for (const f of file) if (f !== './') somma.update(f).update(fs.readFileSync(path.join(radice, f)));
  return { testo, file, scritta: testo.match(/const VERSIONE = '([^']*)'/)[1], giusta: somma.digest('hex').slice(0, 10) };
}
module.exports = { leggi };
if (require.main === module) {
  const { testo, scritta, giusta } = leggi();
  if (scritta !== giusta) fs.writeFileSync(dove, testo.replace(/const VERSIONE = '[^']*'/, `const VERSIONE = '${giusta}'`));
  console.log(scritta === giusta ? `Versione ${giusta}, già a posto.` : `Versione ${giusta} scritta in sw.js.`);
}
