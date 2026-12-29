/* Peng: misure e attrezzi del disegno su canvas. Unità del campo: 460 x 638 (CAMPO, in regole/base.js).
   Ogni file aggiunge a Disegno quello che offre e prende il resto dai file caricati prima (ordine in index.html). */
(function (L, D) {
  'use strict';
  const { CAMPO } = L;

  // Le stanze sono disegnate su una parete larga 800 con il pavimento a 412. Il campo ne mostra un pezzo, che comincia da SCORCIO,
  // sceso di GIU pixel: muri e cielo continuano verso l'alto fino a -GIU. COLMO = altezza del campo dove finisce il cielo del tetto.
  const W = CAMPO.w, H = CAMPO.h, PAV = CAMPO.pavimento, GIU = PAV - 412, COLMO = 300, TAU = Math.PI * 2;
  const NERO = '#2a1a1c';

  function tela(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
  function disco(c, x, y, rx, ry, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry === undefined ? rx : ry, 0, 0, TAU); c.fill(); }
  function rett(c, x, y, w, h, r, col) { c.beginPath(); c.roundRect(x, y, w, h, r); if (col) { c.fillStyle = col; c.fill(); } }
  function poli(c, punti, col) { c.beginPath(); punti.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); if (col) { c.fillStyle = col; c.fill(); } }
  function tratto(c, col, lw, f) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); f(c); c.stroke(); }

  // Una voce per stanza, nell'ordine di STANZE in regole/livelli.js: la riempiono i file di stanze/.
  // colori, ore = cielo e luce dei due livelli, scorcio = da quale x della parete comincia il pezzo che si vede in ognuno dei due,
  // aperta = senza cornice del soffitto, cielo = altezza sopra la quale non restano segni, disegna = parete e pavimento,
  // attrezzi = quello che dipende dalle piattaforme del livello.
  const AMBIENTI = [];

  Object.assign(D, { W, H, PAV, GIU, COLMO, TAU, NERO, tela, disco, rett, poli, tratto, AMBIENTI });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
