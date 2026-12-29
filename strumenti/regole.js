// Carica le regole del gioco in Node, negli stessi file e nello stesso ordine della pagina: const L = require('./regole.js').
const fs = require('node:fs'), path = require('node:path'), radice = path.join(__dirname, '..');
for (const [, f] of fs.readFileSync(path.join(radice, 'index.html'), 'utf8').matchAll(/<script src="(js\/regole\/[^"]+)"/g)) require(path.join(radice, f));
module.exports = globalThis.Logica;
