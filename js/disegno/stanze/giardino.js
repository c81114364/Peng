/* Peng: il giardino. */
(function (L, D) {
  'use strict';
  const { GIU, H, AMBIENTI, disco, poli, tratto, rett } = D;

  const COLORI = { muro: '#3f7a5a', riga: '#478463', scuro: '#2d5b43', zoccolo: '#74b152', legno: '#5c9642', fuga: '#4b8036' };
  const ORE = [
    { cielo: ['#8fd0ec', '#e6f5da'] },
    { cielo: ['#f4a65c', '#fbdf9c'], velo: 'rgba(255,130,40,.15)' },
  ];

  // Il giardino: steccato verniciato fino alla pergola, che fa da soffitto.
  function giardino(c, ora, w) {
    const s = COLORI, g = c.createLinearGradient(0, -GIU, 0, 250); g.addColorStop(0, ora.cielo[0]); g.addColorStop(1, ora.cielo[1]);
    c.fillStyle = g; c.fillRect(0, -GIU, w, 400 + GIU);
    disco(c, 214, 74 - GIU * 0.65, 17, undefined, '#fff8df');
    for (const [x, y, r] of [[130, 176, 34], [168, 190, 40], [214, 178, 34], [250, 194, 30]]) disco(c, x, y, r, r, '#8dbd72');
    for (const [x, y, r] of [[136, 206, 30], [190, 214, 34], [240, 212, 28]]) disco(c, x, y, r, r, '#6fa35c');
    // Fra le assi si vede la siepe in ombra: fessure chiare sembrerebbero graffi.
    c.fillStyle = '#244a37'; c.fillRect(0, -GIU, 126, 400 + GIU); c.fillRect(248, -GIU, w - 248, 400 + GIU); c.fillRect(126, 215, 122, 185);
    for (let i = 0; i * 62 < w; i++) {
      const x = i * 62 + 2, rotta = i === 2 || i === 3, alto = rotta ? 188 + (i - 2) * 16 : -GIU;
      if (rotta) { poli(c, [[x, alto + 14], [x + 12, alto - 8], [x + 22, alto + 6], [x + 34, alto - 16], [x + 46, alto + 4], [x + 58, alto - 4], [x + 58, 398], [x, 398]], s.scuro); poli(c, [[x + 3, alto + 16], [x + 13, alto - 1], [x + 22, alto + 13], [x + 34, alto - 8], [x + 45, alto + 11], [x + 58, alto + 4], [x + 58, 398], [x + 3, 398]], i % 2 ? s.muro : s.riga); }
      else { c.fillStyle = s.scuro; c.fillRect(x, alto, 58, 398 - alto); c.fillStyle = i % 2 ? s.muro : s.riga; c.fillRect(x + 3, alto, 55, 398 - alto); }
      tratto(c, 'rgba(28,62,44,.4)', 1.3, () => { for (const [dx, y0, l] of [[14, 40 + (i * 37) % 60, 90], [30, 150 + (i * 53) % 50, 120], [45, 60 + (i * 71) % 90, 80], [20, 290, 60], ...(!rotta ? [[22, 36 - GIU + (i * 43) % 50, 100], [38, 110 - GIU + (i * 29) % 40, 90]] : [])]) { const y = y0 + (rotta ? 190 : 0); if (y + l < 392) { c.moveTo(x + dx, y); c.quadraticCurveTo(x + dx + 3, y + l / 2, x + dx, y + l); } } });
      if (i % 3 === 1) { const y = 230 + (i * 47) % 90; disco(c, x + 34, y, 6, 9, 'rgba(28,62,44,.45)'); disco(c, x + 34, y, 3, 5, 'rgba(28,62,44,.5)'); }
      for (const y of rotta ? [340] : [64 - GIU, 340]) for (const dx of [14, 44]) disco(c, x + dx, y, 1.9, 1.9, s.scuro);
    }
    // attrezzi e vasi, tono su tono
    const d = s.scuro;
    c.save(); c.translate(-100, 0);
    rett(c, 556, 334, 66, 56, 6, d); poli(c, [[620, 352], [656, 326], [662, 332], [622, 374]], d); tratto(c, d, 6, () => { c.moveTo(560, 344); c.bezierCurveTo(528, 330, 530, 384, 558, 380); c.moveTo(566, 334); c.quadraticCurveTo(589, 306, 612, 334); });
    c.restore();
    for (const [x, k] of [[322, 0.8]]) { poli(c, [[x - 26 * k, 346], [x + 26 * k, 346], [x + 19 * k, 394], [x - 19 * k, 394]], d); rett(c, x - 30 * k, 336, 60 * k, 12, 3, d); for (const [dx, dy, r] of [[-15, -8, 14], [2, -20, 17], [17, -7, 13]]) disco(c, x + dx * k, 336 + dy * k, r * k, r * k, d); }
    // pergola con il glicine
    c.save(); c.translate(0, -GIU);
    c.fillStyle = '#8f6240'; c.fillRect(0, 0, w, 13); c.fillStyle = '#b07d52'; c.fillRect(0, 0, w, 5); c.fillStyle = 'rgba(30,20,30,.25)'; c.fillRect(0, 13, w, 5);
    for (let x = 26; x < w; x += 107) { rett(c, x, 0, 17, 22, 2, '#6f4a30'); c.fillStyle = '#8f6240'; c.fillRect(x + 3, 0, 14, 19); }
    for (let i = 0; i < w / 27; i++) { const x = i * 27 + (i * 13) % 11, l = [34, 14, 46, 22, 0, 30, 12][i % 7]; if (l > 12) for (let q = 0; q < l / 6; q++) { const k = 1 - q * 6 / (l + 8); disco(c, x + (q % 2 ? 3 : -3) * k, 15 + q * 6, 6.5 * k + 1.5, 4.6 * k + 1.4, q % 2 ? '#a99bd0' : '#bfb2e0'); } disco(c, x + 9, 9, 13, 7, '#5b9450'); disco(c, x - 5, 13, 9, 5, '#4a8045'); }
    c.restore();
  }
  function prato(c, w) {
    const s = COLORI; c.fillStyle = s.legno; c.fillRect(0, 397, w, H - 397);
    c.fillStyle = s.fuga; for (let x = 0; x < w; x += 120) c.fillRect(x, 404, 60, H - 404);
    c.fillStyle = s.zoccolo; c.beginPath(); for (let x = -4; x < w; x += 9) { const h = 8 + (x * 7 % 9 + 9) % 9; c.moveTo(x, 404); c.quadraticCurveTo(x + 2, 398 - h / 2, x + 5 + (x % 2 ? 3 : -2), 398 - h); c.quadraticCurveTo(x + 8, 398 - h / 2, x + 10, 404); } c.fill();
    for (let i = 0; i < w / 62; i++) { const x = 24 + i * 62 + (i * 29) % 31, y = 431 + (i * 17) % 13; for (let q = 0; q < 5; q++) disco(c, x + Math.cos(q * 1.257) * 3.4, y + Math.sin(q * 1.257) * 2.5, 2.1, 1.7, '#f6f2e4'); disco(c, x, y, 1.7, 1.4, '#e9b93a'); }
  }

  AMBIENTI[3] = {
    colori: COLORI, ore: ORE, scorcio: [118, 118], aperta: true,
    disegna(c, ora, quale, w, velo) {
      giardino(c, ora, w);
      velo(400);
      prato(c, w);
    },
  };
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
