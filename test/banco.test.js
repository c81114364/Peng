// Prove del banco di bilanciamento: se cambiano le regole, il giocatore automatico deve ancora saper giocare.
const test = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const L = require('../strumenti/regole.js');
const { gioca, giocaTutto } = require('../strumenti/giocatore.js');

test('la stessa partita dà sempre lo stesso risultato, partite diverse no', () => {
  const a = gioca({ livello: 0 }, 3);
  assert.deepEqual(gioca({ livello: 0 }, 3), a);
  assert.notEqual(gioca({ livello: 0 }, 4).durata, a.durata);
});

test('sa giocare: vince quasi sempre il primo livello, e arriva in fondo a una partita di ogni livello', () => {
  const vinte = [0, 1, 2, 3, 4, 5].filter((i) => gioca({ livello: 0 }, i).vinta).length;
  assert.ok(vinte >= 4, `${vinte} su 6`);
  L.LIVELLI.forEach((_, livello) => { const r = gioca({ livello }, 1); assert.ok(r.vinta !== !!r.da && !r.scaduta, `livello ${livello + 1}: ${JSON.stringify(r)}`); });
});

test('oggetti: nei livelli che ne hanno li va a prendere', () => {
  assert.ok([1, 2, 3].reduce((s, i) => s + gioca({ livello: 2 }, i).raccolti, 0) >= 3);
});

test('partita intera: tre vite più quelle date dai punti, si ferma quando finiscono', () => {
  const r = giocaTutto({ crescita: ['graffio'] }, 1);
  assert.ok(r.vinta || r.morti.length >= L.VITE_INIZIALI + r.viteExtra); assert.ok(r.punti > 0); assert.ok(r.arrivo >= 1 && r.arrivo <= L.LIVELLI.length);
});

test('panico: il giocatore automatico sa giocarci e si ferma quando finiscono le vite', () => {
  const r = gioca({ panico: true, durata: 60 }, 3); assert.ok(r.livello > 3 && r.punti > 3000, JSON.stringify(r.livello)); assert.equal(r.morti.length, L.VITE_INIZIALI + r.viteExtra - r.viteRimaste);
});

test('riga di comando: riassume, e rifiuta le opzioni sbagliate', () => {
  const banco = (...a) => execFileSync(process.execPath, [require.resolve('../strumenti/banco.js'), ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  assert.match(banco('--livelli', '1', '--partite', '4'), /\n1 +\d+% +\(\d+-\d+\)/);
  for (const a of [['--livelli', '99'], ['--difesa', 'doppio'], ['--inventata'], ['--partite']]) assert.throws(() => banco(...a), /./, a.join(' '));
});
