// Prove del gioco installato come app: versione, elenco dei file, funzionamento senza rete, aggiornamento.
const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const { leggi } = require('../strumenti/versione.js');
const RADICE = path.join(__dirname, '..');
let chromium = null; try { ({ chromium } = require('playwright')); } catch { /* le altre prove si fanno lo stesso */ }

test('sw.js ha la versione e l’elenco giusti: se fallisce, lanciare node strumenti/versione.js', () => { const { testo, giusto } = leggi(); assert.equal(testo, giusto); });

test('sw.js elenca tutti i file che servono alla pagina', () => {
  const { file } = leggi(), pagina = fs.readFileSync(path.join(RADICE, 'index.html'), 'utf8'), stile = fs.readFileSync(path.join(RADICE, 'css/stile.css'), 'utf8'), manifesto = JSON.parse(fs.readFileSync(path.join(RADICE, 'manifest.webmanifest'), 'utf8'));
  const usati = [...pagina.matchAll(/(?:src|href)="([^":#]+)"/g)].map((m) => m[1]).concat([...stile.matchAll(/url\(\.\.\/([^)]+)\)/g)].map((m) => m[1]), manifesto.icons.map((i) => i.src));
  assert.ok(usati.length >= 10); for (const f of usati) { assert.ok(file.includes(f), f); assert.ok(fs.existsSync(path.join(RADICE, f)), f); }
  assert.ok(!/https?:\/\/(?!www\.w3\.org)/.test(stile + pagina.replace(/<meta[^>]*>/g, '')), 'niente file presi da altri siti');
  assert.deepEqual([manifesto.display, manifesto.orientation, manifesto.start_url], ['fullscreen', 'portrait', './']);
});

describe('installata', { skip: chromium ? false : 'Playwright non installato' }, () => {
  const TIPI = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
  const LETTE = () => { const vera = window.Storage.prototype.getItem; window.Storage.prototype.getItem = function (k) { return k === 'peng.istruzioni' ? '1' : vera.call(this, k); }; }; // o al primo avvio si aprirebbero le istruzioni
  // Il sito in una sottocartella, come su GitHub Pages. cambia(nome, testo) finge un aggiornamento.
  async function sito(prova) {
    let nuovi = {}, acceso = true;
    const s = http.createServer((q, r) => {
      const nome = decodeURIComponent(q.url.split('?')[0]).replace(/^\/Peng\//, '') || 'index.html', f = path.join(RADICE, nome);
      if (!acceso) { q.socket.destroy(); return; }
      if (!q.url.startsWith('/Peng/') || !f.startsWith(RADICE) || !fs.existsSync(f)) { r.writeHead(404).end(); return; }
      r.writeHead(200, { 'content-type': TIPI[path.extname(f)] || 'text/plain', 'cache-control': 'max-age=600' }).end(nuovi[nome] || fs.readFileSync(f));
    });
    await new Promise((k) => s.listen(0, '127.0.0.1', k)); const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 412, height: 915 } }), p = await ctx.newPage(), errori = []; p.on('pageerror', (e) => errori.push(e.message)); await p.addInitScript(LETTE);
    try { await prova(p, `http://localhost:${s.address().port}/Peng/`, { cambia: (n) => { nuovi = n; }, spegni: () => { acceso = false; s.closeAllConnections(); } }); assert.deepEqual(errori, []); } finally { await b.close(); s.closeAllConnections(); s.close(); }
  }
  const pronto = (p) => p.waitForFunction(() => navigator.serviceWorker.controller && navigator.serviceWorker.controller.state === 'activated', null, { timeout: 8000 });

  test('dopo la prima apertura si gioca anche senza rete, caratteri compresi', () => sito(async (p, url, rete) => {
    await p.goto(url); await pronto(p); rete.spegni(); await p.reload(); await p.click('#bGioca'); await p.waitForFunction(() => Peng.stato.fase === 'gioco');
    assert.deepEqual(await p.evaluate(async () => { await document.fonts.ready; return ['20px "Lilita One"', '16px "Nunito Sans"'].map((f) => document.fonts.check(f) && [...document.fonts].some((x) => f.includes(x.family.replace(/"/g, '')) && x.status === 'loaded')); }), [true, true]);
  }));

  test('se un altro gioco sullo stesso indirizzo cancella la copia, alla prossima apertura si rifà', () => sito(async (p, url, rete) => {
    await p.goto(url); await pronto(p); await p.evaluate(async () => { for (const n of await caches.keys()) await caches.delete(n); });
    await p.reload(); await p.waitForFunction(async (quanti) => { for (const n of await caches.keys()) if ((await (await caches.open(n)).keys()).length >= quanti) return true; return false; }, leggi().file.length, { timeout: 8000 });
    rete.spegni(); await p.reload(); assert.equal(await p.evaluate(() => Peng.vista), 'titolo');
  }));

  // Gli stessi file, ma serviti all'indirizzo pubblico.
  test('sul sito pubblico il menu di prova non c’è, né con i pulsanti né con i tasti', async () => {
    // indirizzo inventato: niente service worker, che scaricherebbe sw.js dalla rete vera senza passare da route
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' }), premi = async (q) => { await p.waitForTimeout(450); await p.click(q); };
    const prove = () => p.evaluate(() => ['bProva', 'legendaProva', 'bFerma', 'legendaFerma'].map((id) => document.getElementById(id).offsetWidth > 0));
    try {
      await p.addInitScript(LETTE); await p.route('https://prova.github.io/**', (r) => { const f = path.join(RADICE, new URL(r.request().url()).pathname.replace(/^\/Peng\//, '') || 'index.html'); return r.fulfill({ body: fs.readFileSync(f), contentType: TIPI[path.extname(f)] }); });
      for (const [url, attesi] of [['https://prova.github.io/Peng/', false], [require('node:url').pathToFileURL(path.join(RADICE, 'index.html')).href, true]]) {
        await p.goto(url); await p.click('#bGioca'); await p.waitForFunction(() => Peng.stato.fase === 'gioco'); await p.evaluate(() => { Peng.stato.invulnerabile = true; });
        assert.deepEqual(await prove(), Array(4).fill(attesi)); for (const vista of [attesi ? 'ferma' : 'gioco', 'gioco']) { await p.keyboard.press('f'); assert.equal(await p.evaluate(() => Peng.vista), vista); } await p.keyboard.press('1'); assert.equal(await p.evaluate(() => Peng.stato.oggetti.length), attesi ? 1 : 0);
        await p.keyboard.press('t'); assert.equal(await p.evaluate(() => Peng.vista), attesi ? 'prova' : 'gioco'); if (attesi) await premi('[data-f="chiudi"]');
        await p.keyboard.press('p'); assert.equal(await p.locator('[data-f="prova"]').count(), attesi ? 1 : 0); assert.equal(await p.locator('[data-f="menu"]').count(), 1); await premi('[data-f="chiudi"]'); assert.equal(await p.evaluate(() => Peng.vista), 'gioco');
      }
    } finally { await b.close(); }
  });

  test('versione nuova: arriva da sola nel menu, ma non interrompe una partita', () => sito(async (p, url, rete) => {
    const sw = fs.readFileSync(path.join(RADICE, 'sw.js'), 'utf8'), html = fs.readFileSync(path.join(RADICE, 'index.html'), 'utf8');
    const versione = (n) => ({ 'sw.js': sw.replace(/VERSIONE = '[^']*'/, `VERSIONE = 'prova${n}'`), 'index.html': html.replace('<h1>Peng</h1>', `<h1>Peng ${n}</h1>`) });
    await p.goto(url); await pronto(p); rete.cambia(versione(2)); await p.reload(); await p.waitForFunction(() => document.querySelector('h1').textContent === 'Peng 2', null, { timeout: 8000 });
    await p.click('#bGioca'); await p.waitForFunction(() => Peng.stato.fase === 'gioco'); rete.cambia(versione(3));
    await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(), cambiato = new Promise((k) => navigator.serviceWorker.addEventListener('controllerchange', k)); await r.update(); await cambiato; });
    await p.waitForTimeout(300); assert.deepEqual(await p.evaluate(() => [document.querySelector('h1').textContent, Peng.avviata()]), ['Peng 2', true]);
    await p.reload(); await p.waitForFunction(() => document.querySelector('h1').textContent === 'Peng 3', null, { timeout: 8000 });
    assert.equal(await p.evaluate(async () => (await caches.keys()).length), 1, 'le copie vecchie si buttano');
  }));
});
