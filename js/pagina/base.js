/* Peng: quello che serve a tutti i file della pagina.
   Peng tiene lo stato condiviso (stato = la partita, vista = che cosa si sta guardando) e quello che ogni file offre agli altri.
   Chi usa qualcosa di un file caricato dopo la chiama per intero, P.nome, e solo durante il gioco. */
(function (L, D, S, P) {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const app = $('app'), campo = $('campo'), velo = $('velo'), pannello = $('pannello');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sul sito pubblico il menu di prova e gli oggetti a comando non ci sono: restano sulla pagina privata e aprendo il file.
  const PUBBLICA = location.hostname.endsWith('.github.io');

  const PIXEL_MASSIMI = 2.6e6; // quanti ne può avere una tela: di più il telefono rallenta

  P.stato = L.nuovaPartita();
  P.vista = 'titolo';          // titolo | gioco | pausa | scelta | finita | vittoria | prova | impostazioni | conferma | panico (la presentazione) | mappa | guida | ferma (tutto fermo, senza pannello)
  P.touch = matchMedia('(pointer: coarse)').matches;
  P.attesa = 0;                // secondi che mancano a ripartire, uscendo dalla pausa
  P.scala = 1;                 // pixel della tela per ogni unità del campo
  P.quadro = null;             // col tocco, dove sta il campo nella tela: { x, y, w, h, scala }
  // le due scene finali no: lì non c'è niente da mettere in pausa
  const inGioco = () => ['parte', 'pronti', 'gioco', 'colpito', 'ripulito', 'ripresa', 'risveglio', 'avvista', 'fuga'].includes(P.stato.fase);

  Object.assign(P, { $, app, campo, velo, pannello, calmo, PUBBLICA, PIXEL_MASSIMI, inGioco });
})(Logica, Disegno, Suoni, globalThis.Peng = globalThis.Peng || {});
