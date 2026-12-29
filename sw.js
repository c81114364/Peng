// Fa funzionare il gioco anche senza rete. I file si salvano tutti insieme, quindi non si mescolano mai due versioni.
// La versione la scrive strumenti/versione.js: va lanciato ogni volta che cambia un file dell'elenco.
const VERSIONE = '30a2cd1522';
const FILE = [
  './', 'index.html', 'manifest.webmanifest', 'css/stile.css',
  'js/logica.js', 'js/disegno.js', 'js/suoni.js', 'js/principale.js', 'js/app.js',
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
