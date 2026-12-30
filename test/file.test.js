// Prove su come sono collegati i file: ognuno prende dagli altri solo quello che esiste già, e mai una copia di un valore che cambia.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const RADICE = path.join(__dirname, '..');
const script = [...fs.readFileSync(path.join(RADICE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
const leggi = (f) => fs.readFileSync(path.join(RADICE, f), 'utf8'), nomi = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);
const offre = (s) => [...s.matchAll(/^  Object\.assign\(([LDP]), \{([^}]*)\}\);$/gm)].map((m) => [m[1], nomi(m[2])]);

test('ogni file in js/ è caricato da index.html, una volta sola', () => {
  const tutti = fs.readdirSync(path.join(RADICE, 'js'), { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => 'js/' + f.split(path.sep).join('/'));
  assert.deepEqual([...script].sort(), tutti.sort());
});

test('ogni file prende solo quello che un file caricato prima offre, e nessun nome è offerto due volte', () => {
  const pronti = { L: new Set(), D: new Set(), P: new Set() }; let presi = 0;
  for (const f of script) {
    const s = leggi(f);
    for (const [, lista, da] of s.matchAll(/^  const \{([^}]*)\} = ([LDP]);$/gm)) for (const n of nomi(lista)) { presi++; assert.ok(pronti[da].has(n), `${f} prende ${n}, che non c'è ancora`); }
    for (const [a, lista] of offre(s)) for (const n of lista) { assert.ok(!pronti[a].has(n), `${f} offre ${n}, che c'è già`); pronti[a].add(n); }
  }
  assert.ok(presi > 200);
});

// Chi prende una variabile dichiarata con let ne avrebbe una copia ferma: si offre una funzione che la legge.
test('nessun file offre una variabile che cambia', () => {
  for (const f of script) { const s = leggi(f), variabili = new Set([...s.matchAll(/^  let ([^;]+);/gm)].flatMap((m) => [...m[1].matchAll(/(?:^|, )(\w+)(?= = |,|$)/g)].map((x) => x[1]))); for (const [, lista] of offre(s)) for (const n of lista) assert.ok(!variabili.has(n), `${f}: ${n}`); }
});

test('l’anteprima del collegamento esiste, ha le misure dichiarate e non pesa troppo per le chat', () => {
  const og = Object.fromEntries([...leggi('index.html').matchAll(/<meta property="og:([\w:]+)" content="([^"]+)">/g)].map((m) => [m[1], m[2]]));
  assert.ok(og.image.startsWith(og.url) && og.url.startsWith('https://'), 'vuole indirizzi completi');
  const d = fs.readFileSync(path.join(RADICE, og.image.slice(og.url.length)));
  assert.deepEqual([d.readUInt32BE(16), d.readUInt32BE(20)], [+og['image:width'], +og['image:height']]); assert.ok(d.length < 300000);
});
