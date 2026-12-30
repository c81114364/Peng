/* Peng come app: installazione sul telefono, funzionamento senza rete, aggiornamenti. */
(function () {
  'use strict';
  const b = document.getElementById('bInstalla');
  let invito = null; // il browser lo manda quando il gioco si può installare e non lo è già
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); invito = e; b.hidden = false; });
  addEventListener('appinstalled', () => { invito = null; b.hidden = true; });
  b.onclick = async () => { if (!invito) return; const i = invito; invito = null; b.hidden = true; await i.prompt(); };

  // Dentro la pagina di prova su claude.ai non si può, e non serve.
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http') || window.claude) return;
  // Arrivata una versione nuova si ricarica da solo, ma solo dal menu principale: una partita in corso è già salvata.
  const aggiornamento = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (aggiornamento && window.Peng.vista === 'titolo' && (!window.Peng.avviata() || window.Memoria.leggi('partita'))) location.reload(); });
  navigator.serviceWorker.register('sw.js').catch(() => { /* si gioca lo stesso, solo con la rete */ });
})();
