/* Peng: la camera da letto. */
(function (L, D) {
  'use strict';
  const { GIU, TAU, AMBIENTI, poli, disco, rett, finestra, tetti, tratto, parquet } = D;

  const COLORI = { muro: '#4b6b80', riga: '#527489', scuro: '#364f60', zoccolo: '#e2d6c2', legno: '#a8764f', fuga: '#8a5d3b' };
  const ORE = [
    { cielo: ['#b2dcee', '#fbf0d6'] },
    { cielo: ['#182048', '#4b4c86'], velo: 'rgba(12,14,52,.3)', sera: true },
  ];

  // Camera da letto: di giorno armadio aperto e tende, di notte abat-jour accese e stelle fosforescenti.
  const stella = (c, x, y, r, col) => poli(c, Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), col);
  function camera(c, ora, quale, w) {
    const s = COLORI, d = s.scuro, m = '#41606f', l = '#63849a', chiaro = '#7c9bae';
    c.fillStyle = s.muro; c.fillRect(0, -GIU, w, 400 + GIU);
    for (let x = 0, i = 0; x < w; x += 80, i++) {
      c.fillStyle = s.riga; c.fillRect(x, -GIU, 40, 390 + GIU);
      for (let y = 34 + (i % 2) * 34 - Math.ceil(GIU / 204) * 204, j = i; y < 390; y += 68, j++) if (j % 3) stella(c, x + 60, y, 6, '#567a90'); else { disco(c, x + 60, y, 7, 7, '#567a90'); disco(c, x + 63, y - 2, 6, 6, s.muro); }
    }
    const comodino = (x) => { rett(c, x - 30, 326, 60, 62, 4, m); c.fillStyle = d; c.fillRect(x - 24, 346, 48, 2.4); c.fillRect(x - 24, 368, 48, 2.4); disco(c, x, 337, 2.6, undefined, chiaro); disco(c, x, 358, 2.6, undefined, chiaro); rett(c, x - 34, 321, 68, 7, 3, l); };
    const abatjour = (x) => { rett(c, x - 11, 314, 22, 7, 3, d); c.fillStyle = d; c.fillRect(x - 2, 284, 4, 32); poli(c, [[x - 13, 252], [x + 13, 252], [x + 24, 288], [x - 24, 288]], quale ? '#ffe0a0' : chiaro); };
    const testata = (x, largo, alto) => { rett(c, x, alto, largo, 404 - alto, [22, 22, 0, 0], m); rett(c, x + 9, alto + 9, largo - 18, 80, 15, l); const n = Math.round(largo / 62); for (let i = 0; i < n; i++) for (const y of [alto + 24, alto + 46]) disco(c, x + largo * (i + (y > alto + 30 ? 0.75 : 0.35)) / n, y, 2.6, undefined, m); };
    const guanciale = (x, y) => { rett(c, x, y, 78, 30, 13, '#93aebd'); c.fillStyle = '#829fb0'; c.beginPath(); c.ellipse(x + 39, y + 27, 30, 5, 0, 0, TAU); c.fill(); };
    if (quale === 0) {
      c.save(); c.translate(0, -GIU - 6);
      finestra(c, 304, 58, 192, 142, ora.cielo, () => { disco(c, 452, 92, 15, undefined, '#fff8df'); disco(c, 352, 100, 26, 8, '#fff'); disco(c, 370, 94, 18, 9, '#fff'); tetti(c, 304, 58, 192, 142, ['#cf8b6c', '#b97a64', '#f0d5ae', '#e8c496', '#8a6a5a']); });
      tratto(c, d, 5, () => { c.moveTo(280, 46); c.lineTo(520, 46); }); for (const v of [-1, 1]) { const x = 400 + v * 122; c.fillStyle = '#7391a5'; c.beginPath(); c.moveTo(x, 48); c.lineTo(x - v * 46, 48); c.quadraticCurveTo(x - v * 40, 140, x - v * 16, 168); c.quadraticCurveTo(x - v * 24, 206, x - v * 28, 230); c.lineTo(x + v * 8, 230); c.closePath(); c.fill(); tratto(c, l, 2, () => { for (const q of [12, 26]) { c.moveTo(x - v * q, 50); c.quadraticCurveTo(x - v * q, 130, x - v * 8, 164); } }); }
      c.restore();
      testata(300, 200, 296); guanciale(315, 372); guanciale(407, 372); comodino(232); abatjour(232);
      comodino(568); rett(c, 546, 313, 46, 8, 2, d); rett(c, 550, 305, 38, 8, 2, '#567a90'); rett(c, 547, 298, 36, 7, 2, d); // libri
    } else {
      c.save(); c.translate(0, -GIU - 10);
      finestra(c, 336, 62, 128, 84, ora.cielo, () => { disco(c, 432, 88, 13, undefined, '#fbf1cf'); disco(c, 438, 84, 11, 11, '#27306a'); for (const [x, y] of [[352, 82], [374, 100], [392, 78], [410, 118], [366, 124]]) disco(c, x, y, 1.5, 1.5, '#fbf1cf'); });
      c.restore();
      for (const x of [181, 479]) { testata(x, 140, 300); guanciale(x + 31, 374); }
      comodino(400); abatjour(400);
      c.save(); c.translate(-490, -122);
      rett(c, 700, 118, 62, 78, 3, d); c.fillStyle = l; c.fillRect(707, 125, 48, 64); disco(c, 731, 160, 14, 12, d); poli(c, [[719, 152], [720, 138], [728, 148]], d); poli(c, [[743, 152], [742, 138], [734, 148]], d); c.restore(); // ritratto del gatto
    }
  }
  const lucine = (c) => { // dopo il velo della notte, così restano accese
    c.save(); c.translate(64, 0);
    poli(c, [[312, 288], [360, 288], [398, 392], [274, 392]], 'rgba(255,222,150,.2)'); poli(c, [[323, 252], [349, 252], [374, 150], [298, 150]], 'rgba(255,222,150,.1)'); poli(c, [[323, 252], [349, 252], [360, 288], [312, 288]], '#ffe0a0'); c.restore();
    for (const [x, y, r] of [[196, -150, 8], [238, -84, 5], [286, -152, 6], [204, -22, 6], [512, -146, 7], [566, -92, 5], [606, -150, 8], [592, -30, 6], [512, -40, 5]]) { disco(c, x, y, r * 2, undefined, 'rgba(200,245,190,.1)'); stella(c, x, y, r, '#c4eeb4'); }
  };

  AMBIENTI[8] = {
    colori: COLORI, ore: ORE, scorcio: [170, 170],
    disegna(c, ora, quale, w, velo) {
      camera(c, ora, quale, w);
      velo(384);
      if (quale) lucine(c);
      parquet(c, COLORI, w);
    },
  };
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
