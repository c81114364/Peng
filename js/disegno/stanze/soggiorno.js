/* Peng: il soggiorno. */
(function (L, D) {
  'use strict';
  const { AMBIENTI, righe, poli, finestra, disco, tetti, rett, parquet } = D;

  const COLORI = { muro: '#2f8186', riga: '#368b8f', scuro: '#256a70', zoccolo: '#e9dcc0', legno: '#b8743f', fuga: '#9a5b2e' };
  const ORE = [
    { cielo: ['#a9dcea', '#fdf0cd'] },
    { cielo: ['#f3b36b', '#fde3a8'], velo: 'rgba(255,150,60,.13)' },
  ];

  function soggiorno(c, ora, w) {
    const s = COLORI, d = s.scuro, m = '#2b757b', l = '#57a5a4';
    righe(c, s, w, 50, 25, 0);
    poli(c, [[488, -98], [728, -98], [892, 390], [582, 390]], 'rgba(255,246,214,.09)');
    finestra(c, 502, -104, 240, 210, ora.cielo, () => { disco(c, 678, 8, 24, 24, '#fff8df'); disco(c, 568, -52, 32, 9, '#fff'); disco(c, 592, -60, 22, 11, '#fff'); tetti(c, 502, -104, 240, 210, ['#cf6b4c', '#b95a44', '#f0cf9f', '#e8bd86', '#8a5a4a']); });
    // divano, lampada, quadro
    rett(c, 520, 282, 226, 90, 22, d); rett(c, 500, 312, 44, 66, 16, m); rett(c, 722, 312, 44, 66, 16, m); rett(c, 540, 330, 186, 48, 8, m);
    c.fillStyle = d; c.fillRect(632, 332, 3, 44); rett(c, 566, 296, 44, 40, 10, '#3c9397');
    c.fillStyle = d; c.fillRect(449, 210, 5, 172); rett(c, 430, 380, 43, 8, 4, d); poli(c, [[434, 164], [469, 164], [484, 212], [419, 212]], l);
    rett(c, 572, 148, 122, 84, 3, d); c.fillStyle = l; c.fillRect(580, 156, 106, 68); disco(c, 630, 190, 28, 14, d); poli(c, [[654, 190], [674, 176], [674, 204]], d); disco(c, 616, 186, 2.6, 2.6, l);
  }

  AMBIENTI[0] = {
    colori: COLORI, ore: ORE, scorcio: [392, 392],
    disegna(c, ora, quale, w, velo) {
      soggiorno(c, ora, w);
      velo(384);
      parquet(c, COLORI, w);
    },
  };
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
