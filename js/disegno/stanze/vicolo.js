/* Peng: il vicolo buio. */
(function (L, D) {
  'use strict';
  const { GIU, H, AMBIENTI, disco, poli, rett, tratto } = D;

  const COLORI = { muro: '#4d5080', riga: '#585c8e', scuro: '#383a64', zoccolo: '#6a6e96', legno: '#565a80', fuga: '#40436a' };
  const ORE = [
    { fondo: '#3a3d6b', luce: '#ffd28a', insegna: '#8a6f9c', accesa: false },
    { fondo: '#3a3d6b', luce: '#ffd28a', insegna: '#ff9fb8', accesa: true },
  ];

  // Alone di un lampione: solo luce sul muro, niente che si possa scambiare per un pezzo del gioco.
  function alone(c, x, y, r, col, forza) {
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.save(); c.globalAlpha = forza; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore();
  }
  function mattoni(c, x, y, w, h, col, riga) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = col; c.fillRect(x, y, w, h); c.fillStyle = riga;
    for (let r = 0; r * 14 < h; r++) for (let q = -1; q * 34 < w; q++) if ((q * 7 + r * 5) % 9 < 4) c.fillRect(x + q * 34 + (r % 2 ? 17 : 0) + 1, y + r * 14 + 1, 31, 11);
    c.restore();
  }
  function finestra(c, x, y, accesa, luce) {
    const s = COLORI; rett(c, x - 6, y - 6, 60, 84, 3, s.scuro); rett(c, x - 10, y + 76, 68, 8, 2, s.zoccolo); rett(c, x, y, 48, 72, 1, accesa ? luce : '#2b2d52');
    if (accesa) { c.fillStyle = 'rgba(120,70,60,.35)'; for (let r = 0; r < 5; r++) c.fillRect(x, y + 3 + r * 7, 48, 4); } // veneziana abbassata a metà
    else poli(c, [[x + 8, y], [x + 20, y], [x + 4, y + 40], [x, y + 40], [x, y + 20]], 'rgba(190,200,255,.12)');
    c.fillStyle = s.scuro; c.fillRect(x + 22, y, 4, 72); c.fillRect(x, y + 34, 48, 4);
  }
  function lampione(c, x, y, verso, luce) { // a braccio, sul muro
    const s = COLORI; alone(c, x + verso * 30, y + 26, 190, luce, 0.42); poli(c, [[x + verso * 30 - 12, y + 16], [x + verso * 30 + 12, y + 16], [x + verso * 30 + 84, 392], [x + verso * 30 - 84, 392]], 'rgba(255,214,140,.09)');
    rett(c, x - 4, y - 14, 8, 34, 2, s.scuro); tratto(c, s.scuro, 5, () => { c.moveTo(x, y - 6); c.quadraticCurveTo(x + verso * 30, y - 22, x + verso * 30, y + 2); });
    poli(c, [[x + verso * 30 - 8, y], [x + verso * 30 + 8, y], [x + verso * 30 + 17, y + 14], [x + verso * 30 - 17, y + 14]], s.scuro); disco(c, x + verso * 30, y + 15, 10, 5, '#fff0c4');
  }
  function tubo(c, x) { const s = COLORI; c.fillStyle = s.scuro; c.fillRect(x, -GIU, 12, GIU + 384); c.fillStyle = s.zoccolo; c.fillRect(x + 2, -GIU, 4, GIU + 384); for (let y = -150; y < 380; y += 110) rett(c, x - 4, y, 20, 8, 2, s.scuro); }
  function serranda(c, x, w, y) { // abbassata, con un graffito a zampa
    const s = COLORI; rett(c, x - 8, y - 22, w + 16, 24, 3, s.scuro); c.fillStyle = '#6b6f98'; c.fillRect(x, y, w, 384 - y); c.fillStyle = '#5b5f88'; for (let r = y + 7; r < 384; r += 12) c.fillRect(x, r, w, 4);
    c.fillStyle = s.scuro; c.fillRect(x - 5, y, 5, 384 - y); c.fillRect(x + w, y, 5, 384 - y);
    const m = x + w / 2, q = y + 78; c.save(); c.globalAlpha = 0.5; disco(c, m, q + 14, 22, 17, '#8fb6b0'); for (const [a, b] of [[-25, -8], [-9, -20], [9, -20], [25, -8]]) disco(c, m + a, q + b, 7.5, 10, '#8fb6b0'); tratto(c, '#8fb6b0', 3, () => { for (const [a, l] of [[-14, 20], [4, 34], [16, 14]]) { c.moveTo(m + a, q + 24); c.lineTo(m + a, q + 28 + l); } }); c.restore();
  }
  function porta(c, x, y) { const s = COLORI; rett(c, x - 7, y - 7, 78, 391 - y, [6, 6, 0, 0], s.scuro); c.fillStyle = '#5d5377'; c.fillRect(x, y, 64, 384 - y); c.fillStyle = '#6a5f86'; c.fillRect(x + 8, y + 10, 48, 50); c.fillRect(x + 8, y + 72, 48, 62); disco(c, x + 54, y + 74, 4, undefined, '#a59ab8'); }
  function cassonetto(c, x, w) { // con due occhi che guardano dal buio, sotto il coperchio socchiuso
    const s = COLORI, y = 306; disco(c, x + w / 2, 388, w / 2 + 8, 7, 'rgba(20,18,46,.35)'); poli(c, [[x, y + 14], [x + w, y + 14], [x + w - 8, 376], [x + 8, 376]], '#4b6673'); c.fillStyle = '#577584'; for (let q = x + 16; q < x + w - 14; q += 22) c.fillRect(q, y + 26, 9, 42);
    c.fillStyle = '#1f2140'; c.fillRect(x + 3, y + 3, w - 6, 13); for (const q of [-9, 9]) { disco(c, x + w * 0.62 + q, y + 9.5, 4.6, 4, '#ffe08a'); disco(c, x + w * 0.62 + q, y + 9.5, 1.4, 3.6, '#1f2140'); }
    poli(c, [[x - 5, y + 4], [x - 3, y - 6], [x + w + 1, y - 13], [x + w + 5, y - 3]], '#5d7d8c'); for (const q of [x + 20, x + w - 20]) disco(c, q, 380, 7, undefined, s.scuro);
  }
  function bidone(c, x, h) { const y = 384 - h; disco(c, x + 20, 388, 25, 5, 'rgba(20,18,46,.35)'); poli(c, [[x, y], [x + 40, y], [x + 36, 386], [x + 4, 386]], '#656a92'); c.fillStyle = '#575b84'; for (const q of [8, 17, 26]) c.fillRect(x + q, y + 8, 4, h - 12); rett(c, x - 4, y - 7, 48, 9, 4, '#757aa2'); rett(c, x + 13, y - 12, 14, 6, 3, '#757aa2'); }
  function manifesto(c, x, y, storto) { // gatto smarrito
    c.save(); c.translate(x, y); c.rotate(storto); c.fillStyle = '#9d9cb8'; c.fillRect(0, 0, 38, 50); c.fillStyle = '#6a698e'; c.fillRect(5, 5, 28, 4); disco(c, 19, 25, 9, 8, '#6a698e'); poli(c, [[11, 22], [11, 12], [18, 18]], '#6a698e'); poli(c, [[27, 22], [27, 12], [20, 18]], '#6a698e'); c.fillRect(7, 38, 24, 3); c.fillRect(11, 43, 16, 3); c.restore();
  }
  function insegna(c, x, y, ora) { // pesce al neon
    const col = ora.insegna, pesce = () => { c.moveTo(x + 14, y); c.quadraticCurveTo(x + 44, y - 32, x + 78, y); c.quadraticCurveTo(x + 44, y + 32, x + 14, y); c.moveTo(x + 14, y); c.lineTo(x - 6, y - 16); c.lineTo(x - 6, y + 16); c.closePath(); };
    rett(c, x - 20, y - 36, 116, 72, 9, COLORI.scuro); if (ora.accesa) { alone(c, x + 38, y, 150, col, 0.5); tratto(c, 'rgba(255,150,185,.4)', 9, pesce); } tratto(c, col, 3.6, pesce); disco(c, x + 62, y - 6, 3, undefined, ora.accesa ? '#fff3f6' : col);
  }
  function fondoVicolo(c, x, w, ora) { // in mezzo alle due case il vicolo continua, e in fondo c'è un altro lampione
    const s = COLORI, y = 300; c.fillStyle = '#30325c'; c.fillRect(x, -GIU, w, GIU + 384); mattoni(c, x + 22, -GIU, w - 44, GIU + y, ora.fondo, '#414474');
    poli(c, [[x + 22, y], [x + w - 22, y], [x + w, 386], [x, 386]], '#474b75'); tratto(c, '#3b3e66', 1.6, () => { for (const q of [0.25, 0.5, 0.75]) { c.moveTo(x + 22 + (w - 44) * q, y); c.lineTo(x + w * q, 386); } for (const r of [316, 338, 364]) { c.moveTo(x + 22 * (386 - r) / 86, r); c.lineTo(x + w - 22 * (386 - r) / 86, r); } });
    rett(c, x + w / 2 - 15, -80, 30, 44, 2, ora.luce); c.fillStyle = ora.fondo; c.fillRect(x + w / 2 - 1.5, -80, 3, 44); c.fillRect(x + w / 2 - 15, -60, 30, 3);
    alone(c, x + w / 2, 216, 120, ora.luce, 0.5); c.fillStyle = s.scuro; c.fillRect(x + w / 2 - 2, 214, 4, 92); poli(c, [[x + w / 2 - 7, 200], [x + w / 2 + 7, 200], [x + w / 2 + 4, 216], [x + w / 2 - 4, 216]], '#fff0c4'); poli(c, [[x + w / 2 - 9, 200], [x + w / 2, 193], [x + w / 2 + 9, 200]], s.scuro);
  }
  function selciato(c, w) {
    const s = COLORI; c.fillStyle = s.zoccolo; c.fillRect(0, 384, w, 13); c.fillStyle = '#7d82aa'; c.fillRect(0, 384, w, 3); c.fillStyle = s.scuro; for (let x = 24; x < w; x += 74) c.fillRect(x, 385, 2, 12); c.fillStyle = 'rgba(20,18,46,.35)'; c.fillRect(0, 394, w, 3);
    c.fillStyle = s.fuga; c.fillRect(0, 397, w, H - 397); for (let r = 0; r < 4; r++) for (let x = r % 2 ? -14 : 0, i = 0; x < w; x += 28, i++) rett(c, x + 1, 399 + r * 13, 26, 11, 4, (i * 3 + r * 5) % 7 < 2 ? '#62668e' : s.legno);
  }

  AMBIENTI[11] = {
    colori: COLORI, ore: ORE, scorcio: [0, 400], aperta: true,
    disegna(c, ora, quale, w) {
      mattoni(c, 0, -GIU, w, GIU + 384, COLORI.muro, COLORI.riga);
      fondoVicolo(c, 176, 108, ora); tubo(c, 168); tubo(c, 280);
      serranda(c, 18, 124, 196); finestra(c, 60, -176, false, ora.luce); finestra(c, 330, -176, true, ora.luce);
      porta(c, 318, 236); lampione(c, 395, 190, -1, ora.luce); bidone(c, 402, 58);
      finestra(c, 482, -150, true, ora.luce); finestra(c, 556, -150, false, ora.luce); insegna(c, 700, -104, ora); finestra(c, 730, 20, false, ora.luce);
      serranda(c, 690, 130, 214); manifesto(c, 540, 236, -0.07); manifesto(c, 662, 128, 0.05); lampione(c, 474, 60, 1, ora.luce); cassonetto(c, 470, 104);
      selciato(c, w);
    },
  };
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
