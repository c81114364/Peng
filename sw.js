// Fa funzionare il gioco anche senza rete. I file si salvano tutti insieme, quindi non si mescolano mai due versioni.
// La versione e l'elenco degli script, presi da index.html, li scrive strumenti/versione.js: va lanciato ogni volta che cambia un file.
const VERSIONE = '1bfc7f3b96';
const FILE = [
  './', 'index.html', 'manifest.webmanifest', 'css/stile.css',
  /* script */
  'js/regole/base.js',
  'js/regole/miglioramenti.js',
  'js/regole/punti.js',
  'js/regole/ambiente.js',
  'js/regole/parco.js',
  'js/regole/gomitoli.js',
  'js/regole/gatto.js',
  'js/regole/oggetti.js',
  'js/regole/ostacoli.js',
  'js/regole/pezzi.js',
  'js/regole/livelli.js',
  'js/regole/graffi.js',
  'js/regole/panico.js',
  'js/regole/finale.js',
  'js/regole/partita.js',
  'js/regole/lezioni.js',
  'js/regole/automa.js',
  'js/regole/vetrina.js',
  'js/disegno/base.js',
  'js/disegno/gomitoli.js',
  'js/disegno/gatto.js',
  'js/disegno/oggetti.js',
  'js/disegno/graffi.js',
  'js/disegno/parco.js',
  'js/disegno/piattaforme.js',
  'js/disegno/ostacoli.js',
  'js/disegno/ombre.js',
  'js/disegno/stanze/comuni.js',
  'js/disegno/stanze/soggiorno.js',
  'js/disegno/stanze/libreria.js',
  'js/disegno/stanze/solaio.js',
  'js/disegno/stanze/giardino.js',
  'js/disegno/stanze/cortile.js',
  'js/disegno/stanze/cucina.js',
  'js/disegno/stanze/lavanderia.js',
  'js/disegno/stanze/bagno.js',
  'js/disegno/stanze/camera.js',
  'js/disegno/stanze/corridoio.js',
  'js/disegno/stanze/tetto.js',
  'js/disegno/stanze/vicolo.js',
  'js/disegno/stanze/strada.js',
  'js/disegno/stanze/metropolitana.js',
  'js/disegno/stanze/parco.js',
  'js/disegno/stanze/collina.js',
  'js/disegno/cattura.js',
  'js/disegno/finali.js',
  'js/disegno/coda.js',
  'js/disegno/scena.js',
  'js/disegno/titolo.js',
  'js/disegno/storia.js',
  'js/disegno/mappa/casa.js',
  'js/disegno/mappa/dintorni.js',
  'js/disegno/mappa/mappa.js',
  'js/memoria.js',
  'js/suoni.js',
  'js/pagina/base.js',
  'js/pagina/comandi.js',
  'js/pagina/schermo.js',
  'js/pagina/record.js',
  'js/pagina/effetti.js',
  'js/pagina/barra.js',
  'js/pagina/guida.js',
  'js/pagina/mappa.js',
  'js/pagina/carico.js',
  'js/pagina/spettatore.js',
  'js/pagina/vetrina.js',
  'js/pagina/pannelli.js',
  'js/pagina/ciclo.js',
  'js/app.js',
  /* fine script */
  'caratteri/lilita-one.woff2', 'caratteri/nunito-sans.woff2',
  'icone/icona-192.png', 'icone/icona-512.png', 'icone/icona-piena-512.png',
];
const NOME = 'peng-' + VERSIONE;

const salva = () => caches.open(NOME).then((c) => c.addAll(FILE.map((f) => new Request(f, { cache: 'reload' }))));

self.addEventListener('install', (e) => e.waitUntil(salva().then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((nomi) => Promise.all(nomi.filter((n) => n.startsWith('peng-') && n !== NOME).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
// Prima la copia salvata. Un altro gioco sullo stesso indirizzo potrebbe averla cancellata: allora si usa la rete e si rifà.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const pagina = e.request.mode === 'navigate';
  const copia = caches.open(NOME).then((c) => c.match(pagina ? './' : e.request, { ignoreSearch: true }));
  if (pagina) e.waitUntil(copia.then((r) => r || salva()).catch(() => {}));
  e.respondWith(copia.then((r) => r || fetch(e.request)));
});
