/* Peng: il bagno. */
(function (L, D) {
  'use strict';
  const { GIU, H, AMBIENTI, disco, poli, rett, tratto, finestra } = D;

  const COLORI = { muro: '#66704e', riga: '#6d7755', scuro: '#465033', zoccolo: '#d6d0b6', legno: '#bfb79a', fuga: '#a0987c' };
  const ORE = [
    { cielo: ['#b8e2ee', '#f5f2da'] },
    { cielo: ['#1f2a55', '#6a5a86'], velo: 'rgba(18,16,52,.26)', sera: true },
  ];

  // Bagno anni settanta: vasca e lavabo di giorno, doccia e specchio illuminato di sera.
  function bagno(c, ora, quale, w) {
    const s = COLORI, d = s.scuro, m = '#57623f', l = '#87916c';
    c.fillStyle = s.muro; c.fillRect(0, -GIU, w, 400 + GIU); for (let x = 0; x < w; x += 64) { c.fillStyle = s.riga; c.fillRect(x, -GIU, 32, 190 + GIU); for (let y = 128 - 3 * 88 + (x % 128 ? 37 : 0); y < 180; y += 88) disco(c, x + 16, y, 5, 9, s.muro); }
    c.fillStyle = '#747e5b'; c.fillRect(0, 186, w, 200);
    for (let r = 0; r < 10; r++) for (let i = -1; i * 38 < w; i++) { c.fillStyle = (i * 5 + r * 7) % 17 === 0 ? '#96a07a' : (i + r * 2) % 4 ? '#626c4b' : '#67714f'; c.fillRect(i * 38 + (r % 2 ? 19 : 0) + 1, 194 + r * 19, 36, 17); }
    c.fillStyle = '#a7ae8a'; c.fillRect(0, 184, w, 6); c.fillStyle = d; c.fillRect(0, 190, w, 2.4);
    const lavabo = (x) => { poli(c, [[x - 13, 318], [x + 13, 318], [x + 18, 392], [x - 18, 392]], m); poli(c, [[x - 52, 292], [x + 52, 292], [x + 34, 322], [x - 34, 322]], l); rett(c, x - 56, 286, 112, 9, 4, '#98a27d'); tratto(c, d, 5, () => { c.moveTo(x, 286); c.lineTo(x, 268); c.quadraticCurveTo(x + 2, 260, x + 13, 262); c.lineTo(x + 15, 270); }); };
    if (quale === 0) {
      c.save(); c.translate(128, -176);
      finestra(c, 96, 62, 132, 92, ora.cielo, () => { for (const [x, y, r] of [[110, 160, 30], [146, 168, 34], [188, 162, 32], [226, 168, 28]]) disco(c, x, y, r, r, '#9cc48a'); disco(c, 196, 84, 12, undefined, '#fff8df'); });
      c.restore();
      // vasca con le zampe, paperella e doccetta
      tratto(c, d, 4.5, () => { c.moveTo(92, 300); c.lineTo(92, 226); c.quadraticCurveTo(94, 212, 110, 214); }); poli(c, [[104, 208], [122, 214], [116, 226], [100, 219]], d);
      for (const x of [112, 286]) { tratto(c, m, 11, () => { c.moveTo(x, 362); c.quadraticCurveTo(x + (x < 200 ? -10 : 10), 374, x + (x < 200 ? -6 : 6), 386); }); disco(c, x + (x < 200 ? -8 : 8), 388, 11, 6, m); }
      c.fillStyle = l; c.beginPath(); c.moveTo(78, 306); c.lineTo(322, 306); c.bezierCurveTo(318, 356, 300, 372, 262, 372); c.lineTo(136, 372); c.bezierCurveTo(100, 372, 82, 356, 78, 306); c.fill();
      rett(c, 70, 298, 260, 11, 5.5, '#98a27d');
      for (const [x, y, r] of [[176, 296, 12], [196, 290, 15], [220, 293, 13], [240, 297, 9]]) disco(c, x, y, r, r * 0.8, '#a7b08e');
      disco(c, 268, 291, 11, 8, '#b09a4e'); disco(c, 276, 281, 6.5, 6.5, '#b09a4e'); poli(c, [[282, 280], [289, 282], [282, 285]], '#a06a42');
      // specchio e lavabo che gocciola
      disco(c, 460, 176, 45, 56, m); disco(c, 460, 176, 38, 49, '#8f9d88'); poli(c, [[440, 140], [451, 134], [485, 206], [475, 214]], 'rgba(240,246,226,.16)');
      lavabo(460);
      // cartello di pavimento bagnato
      poli(c, [[352, 350], [372, 350], [382, 396], [342, 396]], '#a8924a'); tratto(c, '#6d6034', 2, () => { c.moveTo(362, 358); c.lineTo(362, 372); c.moveTo(362, 378); c.lineTo(362, 379); });
    } else {
      // specchio con le lampadine, sopra la mensola di vetro
      c.save(); c.translate(0, SPECCHIO); rett(c, 338, 62, 124, 126, 7, m); rett(c, 350, 74, 100, 104, 4, ora.sera ? '#8b9aa0' : '#8f9d88'); poli(c, [[366, 74], [390, 74], [432, 178], [408, 178]], 'rgba(240,246,226,.14)'); c.restore();
      lavabo(400);
      // lettiera con la paletta, termosifone
      poli(c, [[528, 356], [622, 356], [614, 394], [536, 394]], m); rett(c, 522, 350, 106, 9, 4, l); for (let i = 0; i < 14; i++) disco(c, 532 + i * 6.6, 348 - (i * 5) % 4, 4.4, 3, '#97987a'); tratto(c, d, 4, () => { c.moveTo(606, 350); c.lineTo(622, 322); });
      for (let i = 0; i < 6; i++) rett(c, 198 + i * 16, 288, 12, 92, 5, m); rett(c, 192, 296, 104, 7, 3, d); rett(c, 192, 362, 104, 7, 3, d);
    }
    c.fillStyle = 'rgba(24,30,20,.22)'; c.fillRect(0, 379, w, 6);
  }
  const SPECCHIO = -179; // lo specchio sta appena sopra la mensola di vetro
  const lampadine = (c) => { for (const x of [344, 456]) for (const y of [80, 108, 136, 164].map((v) => v + SPECCHIO)) { disco(c, x, y, 11, undefined, 'rgba(255,226,150,.18)'); disco(c, x, y, 4.4, undefined, '#ffe9b0'); } };
  function mattonelle(c, ora, w) {
    const s = COLORI; c.fillStyle = s.zoccolo; c.fillRect(0, 384, w, 13); c.fillStyle = 'rgba(40,30,30,.26)'; c.fillRect(0, 394, w, 3);
    c.fillStyle = s.legno; c.fillRect(0, 397, w, H - 397);
    for (const [y, h, p, r] of [[397, 13, 46, 0], [410, 17, 53, 1], [427, 23, 61, 0]]) for (let i = -9; i < 9; i++) {
      const x = w / 2 + (i + r / 2) * p; tratto(c, s.fuga, 1.5, () => { c.moveTo(x, y); c.lineTo(x + (x - w / 2) * 0.05, y + h); c.moveTo(x, y); c.lineTo(x + p, y); }); if (i % 2) disco(c, x, y, 3.6, 1.8, '#7d8a66');
    }
    if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, 384, w, H - 384); }
  }

  AMBIENTI[7] = {
    colori: COLORI, ore: ORE, scorcio: [60, 170],
    disegna(c, ora, quale, w, velo) {
      bagno(c, ora, quale, w);
      velo(384);
      if (quale) lampadine(c);
      mattonelle(c, ora, w);
    },
  };
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
