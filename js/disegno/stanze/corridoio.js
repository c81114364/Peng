/* Peng: il corridoio. */
(function (L, D) {
  'use strict';
  const { GIU, TAU, AMBIENTI, rett, disco, tetti, tratto, poli, parquet } = D;

  const COLORI = { muro: '#86693f', riga: '#8f7247', scuro: '#5d4629', zoccolo: '#e6d7b4', legno: '#7d4f3a', fuga: '#643e2d' };
  const ORE = [
    { cielo: ['#a9dcea', '#f9f0d4'] },
    { cielo: ['#1a2148', '#56508a'], velo: 'rgba(18,12,48,.3)', sera: true },
  ];

  function corridoio(c, quale, ora, w) {
    const s = COLORI, d = s.scuro, m = '#6f5631', l = '#a48751', chiaro = '#bda06a';
    c.fillStyle = s.muro; c.fillRect(0, -GIU, w, 400 + GIU);
    c.fillStyle = s.riga; for (let x = 0; x < w; x += 40) { c.fillRect(x, -GIU, 16, 290 + GIU); c.fillRect(x + 22, -GIU, 2, 290 + GIU); }
    // boiserie: cornice e pannelli
    c.fillStyle = m; c.fillRect(0, 286, w, 100); c.fillStyle = l; c.fillRect(0, 280, w, 8); c.fillStyle = d; c.fillRect(0, 288, w, 2.5);
    for (let x = 10; x < w; x += 78) { rett(c, x, 300, 62, 74, 3, d); rett(c, x + 3, 303, 58, 70, 2, '#775d36'); }
    const cornice = (x, y, lw, h, f) => { rett(c, x, y, lw, h, 3, d); c.fillStyle = l; c.fillRect(x + 6, y + 6, lw - 12, h - 12); c.save(); c.beginPath(); c.rect(x + 6, y + 6, lw - 12, h - 12); c.clip(); f(x + lw / 2, y + h / 2); c.restore(); };
    const scarpa = (x, v) => { c.save(); c.translate(x, 384); c.scale(v, 1); rett(c, -17, -5, 34, 5, 2, d); c.fillStyle = m; c.beginPath(); c.moveTo(-16, -5); c.lineTo(-15, -18); c.lineTo(-3, -18); c.quadraticCurveTo(2, -10, 15, -9); c.quadraticCurveTo(18, -7, 17, -5); c.fill(); c.restore(); };
    const base = (x) => { rett(c, x - 17, 358, 34, 28, 4, '#3c2f22'); rett(c, x - 12, 363, 24, 5, 2, '#2c2219'); disco(c, x, 375, 2.2, undefined, '#7fd6c8'); }; // dove si ricarica l'aspirapolvere
    if (quale === 0) {
      // portoncino con lo spioncino, la buca delle lettere e la finestrella
      rett(c, 324, 86, 152, 300, [76, 76, 0, 0], d); rett(c, 334, 96, 132, 290, [66, 66, 0, 0], '#93512f');
      c.save(); rett(c, 346, 108, 108, 76, [54, 54, 4, 4]); c.clip(); const g = c.createLinearGradient(0, 108, 0, 184); g.addColorStop(0, ora.cielo[0]); g.addColorStop(1, ora.cielo[1]); c.fillStyle = g; c.fillRect(346, 108, 108, 76);
      disco(c, 428, 136, 9, undefined, '#fff8df'); tetti(c, 346, 124, 108, 60, ['#cf8b6c', '#b97a64', '#f0d5ae', '#e8c496', '#8a6a5a']); c.restore();
      tratto(c, '#7a4025', 5, () => { c.moveTo(400, 108); c.lineTo(400, 184); c.moveTo(400, 184); c.lineTo(364, 124); c.moveTo(400, 184); c.lineTo(436, 124); });
      for (const x of [350, 406]) for (const [y, h] of [[202, 62], [298, 74]]) { rett(c, x, y, 44, h, 4, '#7a4025'); rett(c, x + 4, y + 4, 36, h - 8, 3, '#88492a'); }
      rett(c, 376, 274, 48, 14, 3, '#5f3220'); rett(c, 381, 279, 38, 4, 2, '#d3ad62'); disco(c, 450, 284, 6, undefined, '#d3ad62'); disco(c, 400, 236, 3.4, undefined, '#d3ad62');
      rett(c, 336, 384, 128, 9, 2, '#5b4a3c');
      // orologio sopra il portoncino; a sinistra consolle con il telefono, a destra appendiabiti e scarpe
      disco(c, 400, -26, 44, undefined, d); disco(c, 400, -26, 37, undefined, '#b4a884'); tratto(c, d, 4, () => { c.moveTo(400, -52); c.lineTo(400, -26); c.lineTo(417, -16); }); for (let i = 0; i < 12; i++) disco(c, 400 + 31 * Math.cos(i * TAU / 12), -26 + 31 * Math.sin(i * TAU / 12), i % 3 ? 1.4 : 2.6, undefined, d);
      c.save(); c.translate(88, 0);
      rett(c, 84, 292, 134, 9, 3, l); rett(c, 92, 301, 118, 18, 2, d); for (const x of [98, 196]) { c.fillStyle = d; c.fillRect(x, 318, 8, 68); } disco(c, 151, 310, 3, undefined, chiaro);
      c.fillStyle = chiaro; c.beginPath(); c.arc(118, 280, 15, 0, Math.PI); c.fill(); c.fillRect(112, 288, 12, 4); rett(c, 172, 262, 16, 30, [8, 8, 2, 2], m); tratto(c, m, 3, () => { c.moveTo(180, 264); c.quadraticCurveTo(176, 244, 168, 238); c.moveTo(180, 262); c.quadraticCurveTo(186, 246, 194, 240); });
      c.restore(); c.save(); c.translate(-45, 0);
      rett(c, 540, 126, 200, 12, 3, d); for (const x of [562, 610, 658, 706]) { c.fillStyle = chiaro; c.fillRect(x - 2, 134, 4, 10); disco(c, x, 146, 4, undefined, chiaro); }
      poli(c, [[596, 150], [624, 150], [640, 176], [644, 280], [576, 280], [580, 176]], m); c.fillStyle = d; c.fillRect(609, 160, 2.4, 118); for (const y of [186, 214, 242]) disco(c, 616, y, 2.6, undefined, d);
      poli(c, [[690, 150], [722, 150], [734, 178], [738, 262], [674, 262], [678, 178]], '#7b6038'); c.fillStyle = m; c.fillRect(705, 160, 2.4, 100);
      tratto(c, l, 11, () => { c.moveTo(556, 154); c.quadraticCurveTo(552, 200, 558, 246); c.moveTo(568, 154); c.lineTo(570, 222); }); disco(c, 658, 150, 24, 6, d); rett(c, 645, 132, 26, 18, [10, 10, 0, 0], d);
      scarpa(572, 1); scarpa(612, 1); c.restore(); base(210);
    } else {
      // sotto la scarpiera: panca con i cuscini, quadretti, portaombrelli e due applique accese
      rett(c, 296, 334, 208, 12, 3, l); for (const x of [306, 484]) { c.fillStyle = d; c.fillRect(x, 346, 10, 40); } c.fillStyle = d; c.fillRect(306, 366, 188, 6);
      rett(c, 314, 314, 62, 22, 9, chiaro); rett(c, 424, 306, 40, 30, 9, '#8d6f43'); scarpa(346, 1); scarpa(398, -1); scarpa(446, 1);
      cornice(222, 262, 48, 52, (x, y) => { disco(c, x, y, 13, undefined, m); tratto(c, m, 3, () => { c.moveTo(x + 10, y + 8); c.quadraticCurveTo(x + 18, y + 14, x + 24, y + 8); }); });
      cornice(536, 256, 88, 58, (x) => { poli(c, [[x - 44, 312], [x - 18, 276], [x + 2, 300], [x + 20, 282], [x + 44, 312]], m); disco(c, x + 26, 272, 5, undefined, chiaro); });
      c.save(); c.translate(92, 0);
      rett(c, 92, 348, 34, 38, [3, 3, 8, 8], d); for (const [x, y, r] of [[96, 322, -0.6], [108, 308, 0], [120, 320, 0.6], [102, 334, -0.3], [116, 336, 0.4]]) { c.save(); c.translate(x, y); c.rotate(r); disco(c, 0, 0, 8, 19, m); c.restore(); }
      c.restore();
      for (const x of APPLIQUE) { rett(c, x - 6, 214, 12, 26, 4, d); c.fillStyle = d; c.fillRect(x - 2, 204, 4, 16); }
      base(590);
    }
  }
  const APPLIQUE = [195, 605];
  const applique = (c) => { for (const x of APPLIQUE) { poli(c, [[x - 15, 206], [x + 15, 206], [x + 70, 384], [x - 70, 384]], 'rgba(255,214,140,.13)'); poli(c, [[x - 12, 176], [x + 12, 176], [x + 44, 40], [x - 44, 40]], 'rgba(255,214,140,.12)'); poli(c, [[x - 10, 176], [x + 10, 176], [x + 17, 206], [x - 17, 206]], '#ffe0a0'); } };
  function passatoia(c, s, w) { // parquet con la guida lunga
    parquet(c, s, w); c.fillStyle = '#6e3a3c'; c.fillRect(70, 411, w - 140, 27); c.fillStyle = '#8a5350'; c.fillRect(70, 414, w - 140, 2.4); c.fillRect(70, 432.6, w - 140, 2.4);
    for (let x = 92; x < w - 84; x += 34) poli(c, [[x, 418.4], [x + 8, 424.4], [x, 430.4], [x - 8, 424.4]], '#8a5350'); c.fillStyle = '#c9b48c'; for (let y = 412; y < 437; y += 3.4) { c.fillRect(63, y, 7, 1.6); c.fillRect(w - 70, y, 7, 1.6); }
  }

  AMBIENTI[9] = {
    colori: COLORI, ore: ORE, scorcio: [170, 170],
    disegna(c, ora, quale, w, velo) {
      corridoio(c, quale, ora, w);
      velo(384);
      if (quale) applique(c);
      passatoia(c, COLORI, w);
    },
  };
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
