/* Peng: il solaio. */
(function (L, D) {
  'use strict';
  const { GIU, TAU, AMBIENTI, righe, poli, disco, rett, parquet } = D;

  const COLORI = { muro: '#383f6e', riga: '#414979', scuro: '#2b3158', zoccolo: '#6a5a63', legno: '#6d4a44', fuga: '#573833' };
  const ORE = [
    { cielo: ['#1b2350', '#4a5a9c'] },
    { cielo: ['#46569a', '#f3a981'], velo: 'rgba(255,140,110,.11)', alba: true },
  ];

  function solaio(c, ora, w) {
    const s = COLORI, d = s.scuro, m = '#4b5385';
    righe(c, s, w, 62, 58, 2);
    // travi, poi l'oblò con il cielo
    c.save(); c.translate(0, -GIU);
    poli(c, [[0, 0], [w, 0], [w, 60], [400, 14], [0, 60]], d); for (const x of [188, 588]) { c.fillStyle = d; c.fillRect(x, 0, 24, 390 + GIU); }
    poli(c, [[212, 132], [212, 104], [322, 16], [352, 16]], d); poli(c, [[588, 132], [588, 104], [478, 16], [448, 16]], d); c.restore();
    c.save(); c.translate(0, -48);
    disco(c, 400, 150, 82, 82, '#cdbfa8'); c.save(); c.beginPath(); c.arc(400, 150, 70, 0, TAU); c.clip();
    const g = c.createLinearGradient(0, 80, 0, 220); g.addColorStop(0, ora.cielo[0]); g.addColorStop(1, ora.cielo[1]); c.fillStyle = g; c.fillRect(320, 70, 160, 160);
    if (ora.alba) { disco(c, 432, 208, 27, 27, '#fff0c4'); disco(c, 366, 176, 28, 6, '#f7c7a8'); disco(c, 384, 168, 17, 6, '#f7c7a8'); }
    else { disco(c, 424, 128, 24, 24, '#fbf1cf'); disco(c, 434, 121, 20, 20, '#27306a'); for (const [x, y] of [[358, 116], [376, 172], [348, 150], [446, 176], [392, 98], [412, 186]]) disco(c, x, y, 1.7, 1.7, '#fbf1cf'); }
    c.restore(); c.fillStyle = '#cdbfa8'; c.fillRect(397, 72, 6, 156); c.fillRect(322, 147, 156, 6); c.restore();
    // baule e scatole
    rett(c, 222, 330, 116, 56, 8, d); c.fillStyle = m; c.fillRect(222, 348, 116, 5); c.fillRect(272, 344, 16, 14);
    rett(c, 486, 330, 86, 56, 3, d); rett(c, 500, 286, 54, 44, 3, '#30376a'); c.fillStyle = m; c.fillRect(486, 352, 86, 5);
  }

  AMBIENTI[2] = {
    colori: COLORI, ore: ORE, scorcio: [170, 170], aperta: true,
    disegna(c, ora, quale, w, velo) {
      solaio(c, ora, w);
      velo(384);
      parquet(c, COLORI, w);
    },
  };
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
