/* Peng: il soggiorno con la libreria. */
(function (L, D) {
  'use strict';
  const { AMBIENTI, righe, finestra, disco, tetti, rett, poli, parquet } = D;

  const COLORI = { muro: '#46639b', riga: '#4e6ca5', scuro: '#3a5486', zoccolo: '#d9cdb4', legno: '#8f5a3a', fuga: '#75462b' };
  const ORE = [
    { cielo: ['#f4a36a', '#fbd79a'] },
    { cielo: ['#27336b', '#7c5688'], velo: 'rgba(22,14,60,.2)', sera: true },
  ];

  function libreria(c, ora, w) {
    const s = COLORI, d = s.scuro, m = '#55739f';
    righe(c, s, w, 50, 25, 0);
    c.fillStyle = d; c.fillRect(300, -68, 200, 458);
    for (let r = 0; r < 7; r++) {
      const y = -58 + r * 64; c.fillStyle = '#334b79'; c.fillRect(308, y, 184, 54);
      let x = 312, i = r * 3; while (x < 476) { const b = 9 + ((i * 7) % 8), a = 32 + ((i * 11) % 18); if (i % 6 !== 5) { c.fillStyle = ['#5a78b0', '#46639b', '#6a83b4', '#53709f'][i % 4]; c.fillRect(x, y + 54 - a, b, a); } x += b + 2; i++; }
    }
    c.save(); c.translate(524, -166);
    finestra(c, 60, 78, 130, 104, ora.cielo, () => { if (ora.sera) { disco(c, 92, 100, 9, 9, '#fbf1cf'); disco(c, 96, 97, 7.5, 7.5, '#2c3870'); } else disco(c, 150, 142, 20, 20, '#fff0c4'); tetti(c, 60, 78, 130, 104, ['#7a4258', '#6a384e', '#9a5862', '#8a4c5a', '#f8cf7f']); });
    c.restore();
    // lampada da lettura e poltrona
    c.save(); c.translate(-212, 0);
    c.fillStyle = d; c.fillRect(757, 196, 5, 186); rett(c, 738, 380, 43, 7, 3, d);
    if (ora.sera) poli(c, [[742, 194], [777, 194], [870, 388], [700, 388]], 'rgba(255,220,140,.2)');
    poli(c, [[744, 152], [775, 152], [789, 196], [730, 196]], ora.sera ? '#ffe0a0' : '#6481ad'); c.restore();
    rett(c, 606, 262, 104, 110, 20, d); rett(c, 588, 314, 34, 64, 13, m); rett(c, 694, 314, 34, 64, 13, m); rett(c, 616, 334, 84, 42, 8, m); rett(c, 630, 296, 52, 40, 10, '#6481ad');
    c.fillStyle = d; c.fillRect(600, 376, 9, 10); c.fillRect(707, 376, 9, 10);
  }

  AMBIENTI[1] = {
    colori: COLORI, ore: ORE, scorcio: [290, 290],
    disegna(c, ora, quale, w, velo) {
      libreria(c, ora, w);
      velo(384);
      parquet(c, COLORI, w);
    },
  };
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
