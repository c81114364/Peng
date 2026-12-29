/* Peng: la cucina. */
(function (L, D) {
  'use strict';
  const { GIU, H, AMBIENTI, disco, tratto, finestra, tetti, poli, rett } = D;

  const COLORI = { muro: '#7a5a5c', riga: '#826265', scuro: '#553c42', zoccolo: '#4a333a', legno: '#b59a84', fuga: '#8f7264' };
  const ORE = [
    { cielo: ['#a6d8ea', '#fbf0d2'] },
    { cielo: ['#1d2452', '#54497f'], velo: 'rgba(20,10,48,.24)', sera: true },
  ];

  // La cucina ha due pareti: prima quella del lavello, sotto la finestra, poi quella dei fornelli, sotto la cappa.
  function cucina(c, ora, quale, w) {
    const s = COLORI, d = s.scuro, m = '#66494f';
    c.fillStyle = s.muro; c.fillRect(0, -GIU, w, 400 + GIU);
    // piastrelle fra i pensili e il piano di lavoro
    c.fillStyle = '#8b6c6c'; c.fillRect(0, 216, w, 104);
    for (let r = 0; r < 4; r++) for (let i = 0; i * 26 < w; i++) { c.fillStyle = (i * 5 + r * 3) % 11 === 0 ? '#a07f78' : (i + r) % 2 ? '#7f6163' : '#7a5c5f'; c.fillRect(i * 26 + 1, 217 + r * 26, 24, 24); }
    if (quale === 0) {
      // orologio in alto a destra, finestrella fra i due piani di pensili
      disco(c, 562, -92, 29, undefined, d); disco(c, 562, -92, 24, undefined, '#a58578'); tratto(c, d, 3, () => { c.moveTo(562, -108); c.lineTo(562, -92); c.lineTo(573, -86); }); for (const [dx, dy] of [[0, -20], [20, 0], [0, 20], [-20, 0]]) disco(c, 562 + dx, -92 + dy, 1.8, undefined, d);
      c.save(); c.translate(184, 48); c.scale(0.78, 0.78); c.translate(-324, -58);
      finestra(c, 324, 58, 152, 128, ora.cielo, () => { disco(c, 446, 88, 14, undefined, '#fff8df'); disco(c, 360, 92, 20, 7, '#fff'); disco(c, 374, 87, 14, 7, '#fff'); tetti(c, 324, 58, 152, 128, ['#cf6b4c', '#b95a44', '#f0cf9f', '#e8bd86', '#8a5a4a']); });
      for (const [x, k] of [[350, 1], [402, 0.8], [446, 1.1]]) { for (const [dx, dy, r] of [[-7, -4, 7], [6, -5, 7], [0, -12, 8]]) disco(c, x + dx * k, 174 + dy * k, r * k, r * k, '#5d8a5c'); poli(c, [[x - 9 * k, 172], [x + 9 * k, 172], [x + 6 * k, 190], [x - 6 * k, 190]], '#a4604a'); }
      c.restore();
      // rubinetto, bollitore, barattoli
      tratto(c, d, 5, () => { c.moveTo(408, 318); c.lineTo(408, 272); c.arc(394, 272, 14, 0, Math.PI, true); c.lineTo(380, 282); }); rett(c, 402, 304, 26, 5, 2, d);
      rett(c, 214, 286, 40, 32, 10, d); tratto(c, d, 4, () => { c.arc(234, 284, 15, Math.PI, 0); c.moveTo(252, 306); c.lineTo(268, 290); });
      for (const [x, a] of [[456, 40], [486, 32], [512, 26]]) { rett(c, x, 318 - a, 24, a, 4, d); rett(c, x + 2, 312 - a, 20, 8, 3, m); }
    } else {
      // fornelli: pentola che bolle, padella, mestoli appesi
      c.fillStyle = m; c.fillRect(366, -GIU, 68, 138 + GIU); c.fillStyle = '#5e4349'; c.fillRect(366, -GIU, 8, 138 + GIU); poli(c, [[366, 132], [434, 132], [470, 182], [330, 182]], m); c.fillStyle = d; c.fillRect(326, 180, 148, 9); for (const x of [388, 400, 412]) disco(c, x, 184.5, 2.2, undefined, '#a58578');
      tratto(c, d, 3, () => { c.moveTo(340, 232); c.lineTo(460, 232); for (const x of [352, 448]) { c.moveTo(x, 232); c.lineTo(x, 262); } });
      disco(c, 352, 270, 7, 9, d); poli(c, [[440, 262], [456, 262], [454, 278], [442, 278]], d);
      rett(c, 350, 284, 48, 30, 5, d); rett(c, 344, 281, 60, 5, 2, d); disco(c, 374, 279, 5, 4, d); rett(c, 408, 303, 40, 11, 5, d); tratto(c, d, 5, () => { c.moveTo(444, 307); c.lineTo(478, 301); });
      tratto(c, 'rgba(240,220,210,.16)', 5, () => { for (const x of [362, 382]) { c.moveTo(x, 272); c.bezierCurveTo(x - 10, 260, x + 10, 250, x, 236); } });
      rett(c, 212, 290, 62, 28, 13, d); tratto(c, m, 2, () => { for (const x of [226, 240, 254]) { c.moveTo(x, 296); c.lineTo(x + 5, 303); } });
      rett(c, 560, 276, 34, 42, 5, d); for (const [x, y] of [[566, 252], [577, 246], [588, 254]]) { tratto(c, d, 3, () => { c.moveTo(x, y); c.lineTo(577, 290); }); disco(c, x, y, 5, 7, d); }
    }
    // piano di lavoro e mobili bassi
    c.fillStyle = d; c.fillRect(0, 326, w, 62); c.fillStyle = '#a58578'; c.fillRect(0, 318, w, 7); c.fillStyle = '#8a6c64'; c.fillRect(0, 325, w, 3);
    for (let i = 0; i < 8; i++) {
      const x = i * 100 + 4, forno = quale === 1 && (i === 3 || i === 4); if (forno) continue;
      rett(c, x, 333, 92, 50, 3, m); tratto(c, d, 1.6, () => c.rect(x + 8, 341, 76, 34)); rett(c, x + 36, 344, 20, 3.4, 1.7, '#a58578');
    }
    if (quale === 1) {
      rett(c, 308, 331, 184, 53, 3, '#5e4349'); for (let i = 0; i < 5; i++) disco(c, 340 + i * 30, 338, 3.6, undefined, '#a58578');
      rett(c, 330, 346, 140, 34, 4, '#38262c'); rett(c, 336, 351, 128, 25, 3, ora.sera ? '#d9803f' : '#4d353b'); if (ora.sera) { rett(c, 372, 360, 56, 12, 6, '#8f4a2a'); c.fillStyle = '#38262c'; c.fillRect(336, 372, 128, 2.4); }
    }
  }
  // Pavimento a scacchi, in leggera prospettiva.
  function scacchi(c, ora, w) {
    const s = COLORI; c.fillStyle = s.zoccolo; c.fillRect(0, 384, w, 13);
    c.fillStyle = s.legno; c.fillRect(0, 397, w, H - 397);
    let alto = 397, passo = 44;
    for (const [r, h] of [[0, 12], [1, 17], [2, 24]]) {
      const sotto = passo * 1.13, x = (i, p) => w / 2 + i * p;
      for (let i = -14; i < 14; i++) if ((i + r + 40) % 2) poli(c, [[x(i, passo), alto], [x(i + 1, passo), alto], [x(i + 1, sotto), alto + h], [x(i, sotto), alto + h]], s.fuga);
      alto += h; passo = sotto;
    }
    c.fillStyle = 'rgba(40,20,30,.26)'; c.fillRect(0, 397, w, 4);
    if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, 384, w, H - 384); }
  }

  AMBIENTI[5] = {
    colori: COLORI, ore: ORE, scorcio: [170, 170],
    disegna(c, ora, quale, w, velo) {
      cucina(c, ora, quale, w);
      velo(384);
      if (quale) {
        poli(c, [[346, 88], [454, 88], [490, 318], [310, 318]], 'rgba(255,214,140,.16)');
        poli(c, [[356, 198], [444, 198], [474, 318], [326, 318]], 'rgba(255,214,140,.16)');
      }
      scacchi(c, ora, w);
    },
  };
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
