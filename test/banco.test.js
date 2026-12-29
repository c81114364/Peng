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

test('oggetti: spenti di solito, con le cadute li va a prendere', () => {
  const presi = (cadute) => [1, 2, 3].reduce((s, i) => s + gioca({ livello: 7, cadute }, i).raccolti, 0);
  assert.equal(presi(false), 0); assert.ok(presi(true) >= 6);
});

test('partita intera: tre vite più quelle date dai punti, si ferma quando finiscono', () => {
  const r = giocaTutto({ crescita: ['graffio'] }, 1);
  assert.ok(r.vinta || r.morti.length >= L.VITE_INIZIALI + r.viteExtra); assert.ok(r.punti > 0); assert.ok(r.arrivo >= 1 && r.arrivo <= L.LIVELLI.length);
});

test('riga di comando: riassume, e rifiuta le opzioni sbagliate', () => {
  const banco = (...a) => execFileSync(process.execPath, [require.resolve('../strumenti/banco.js'), ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  assert.match(banco('--livelli', '1', '--partite', '4'), /\n1 +\d+% +\(\d+-\d+\)/);
  for (const a of [['--livelli', '99'], ['--difesa', 'doppio'], ['--inventata'], ['--partite']]) assert.throws(() => banco(...a), /./, a.join(' '));
});
