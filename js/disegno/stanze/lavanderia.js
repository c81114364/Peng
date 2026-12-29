/* Peng: la lavanderia. */
(function (L, D) {
  'use strict';
  const { GIU, TAU, H, AMBIENTI, rett, disco, tratto, finestra, tetti, poli } = D;

  const COLORI = { muro: '#85506b', riga: '#8d5873', scuro: '#5f364d', zoccolo: '#e3cdd0', legno: '#a48d97', fuga: '#8a727d' };
  const ORE = [
    { cielo: ['#b4dfee', '#f6f0dc'] },
    { cielo: ['#2a2c63', '#a0628a'], velo: 'rgba(26,10,56,.26)', sera: true },
  ];

  // Lavanderia a gettoni: file di lavatrici spente, tono su tono; quelle collegate si disegnano a parte.
  function lavanderia(c, ora, quale, w) {
    const s = COLORI, d = s.scuro, m = '#764560';
    c.fillStyle = s.muro; c.fillRect(0, -GIU, w, 400 + GIU); c.fillStyle = s.riga; for (let x = 0; x < w; x += 80) c.fillRect(x, -GIU, 40, 200 + GIU);
    // piastrelle piccole fino a mezza parete
    c.fillStyle = '#95627b'; c.fillRect(0, 196, w, 190);
    for (let r = 0; r < 9; r++) for (let i = 0; i * 21 < w; i++) { c.fillStyle = (i * 7 + r * 4) % 23 === 0 ? '#b98299' : (i * 3 + r) % 5 ? '#83506a' : '#895671'; c.fillRect(i * 21 + 1, 203 + r * 21, 19, 19); }
    c.fillStyle = '#c9a2b2'; c.fillRect(0, 194, w, 5); c.fillStyle = d; c.fillRect(0, 199, w, 2.5);
    const spenta = (x) => {
      rett(c, x - 54, 294, 108, 100, 6, d); rett(c, x - 50, 298, 100, 18, 4, m); disco(c, x + 36, 307, 5, undefined, d); rett(c, x - 42, 303, 34, 8, 2, d);
      disco(c, x, 354, 34, undefined, m); disco(c, x, 354, 26, undefined, d); tratto(c, m, 3, () => c.arc(x, 354, 19, 3.5, 4.6));
    };
    const flacone = (x, y, k, col) => { rett(c, x - 9 * k, y - 26 * k, 18 * k, 26 * k, 4 * k, col); rett(c, x - 5 * k, y - 33 * k, 10 * k, 8 * k, 2, d); rett(c, x - 6 * k, y - 18 * k, 12 * k, 9 * k, 2, 'rgba(255,240,240,.16)'); };
    if (quale === 0) {
      c.save(); c.translate(24, -178);
      finestra(c, 322, 78, 156, 78, ora.cielo, () => { disco(c, 442, 98, 11, undefined, '#fff8df'); disco(c, 366, 100, 17, 6, '#fff'); tetti(c, 322, 66, 156, 100, ['#cf6b4c', '#b95a44', '#f0cf9f', '#e8bd86', '#8a5a4a']); });
      c.restore();
      spenta(520); c.fillStyle = d; c.fillRect(200, 40, 140, 4); rett(c, 200, 33, 140, 8, 2, m); for (const x of [218, 314]) poli(c, [[x, 44], [x + 8, 44], [x + 8, 62], [x + 4, 62]], d); // la mensola che regge l'asciugatrice in alto
      // tavolo con il bucato piegato, cesto, flaconi sulla mensola
      c.save(); c.translate(-112, 0);
      c.fillStyle = m; c.fillRect(296, 262, 208, 7); c.fillStyle = d; c.fillRect(296, 269, 208, 3);
      [[316, 1, m], [340, 0.8, d], [362, 1.1, m], [470, 1, m], [492, 0.75, d]].forEach(([x, k, col]) => flacone(x, 262, k, col)); rett(c, 392, 236, 50, 26, 3, d); disco(c, 417, 249, 9, undefined, m);
      rett(c, 288, 330, 224, 9, 3, m); for (const x of [300, 492]) { c.fillStyle = d; c.fillRect(x, 339, 8, 55); }
      [[330, 46, '#9b6a83'], [330, 40, m], [334, 36, '#a87a91']].forEach(([x, l, col], i) => rett(c, x, 320 - i * 10, l, 9, 4, col));
      poli(c, [[420, 296], [486, 296], [478, 330], [428, 330]], d); for (const [x, y, r] of [[436, 293, 12], [454, 288, 14], [471, 293, 11]]) disco(c, x, y, r, r * 0.8, '#9b6a83');
      c.restore();
    } else {
      for (const x of [398, 526]) spenta(x);
      // appendiabiti
      c.save(); c.translate(20, 0);
      const st = (x, col) => { tratto(c, d, 2, () => { c.moveTo(x, 214); c.lineTo(x, 220); }); poli(c, [[x - 8, 220], [x + 8, 220], [x + 17, 232], [x + 11, 238], [x + 9, 234], [x + 10, 272], [x - 10, 272], [x - 9, 234], [x - 11, 238], [x - 17, 232]], col); };
      tratto(c, d, 4, () => { c.moveTo(562, 214); c.lineTo(608, 214); c.moveTo(585, 214); c.lineTo(585, 392); }); st(572, '#9b6a83'); st(598, m); c.restore();
    }
    c.fillStyle = 'rgba(40,14,34,.22)'; c.fillRect(0, 380, w, 6);
  }
  // Insegna luminosa, una maglietta fra le bolle: va sopra il velo della sera, altrimenti sembra spenta. Di sera è viola: rosa si confonde con le XS.
  function insegna(c, ora) {
    const luce = ora.sera ? '#9d97f2' : '#c98aa2'; c.save(); c.translate(0, 52 - GIU);
    for (const [lw, a] of [[9, 0.16], [2.6, 1]]) { c.globalAlpha = a; tratto(c, luce, lw, () => { c.moveTo(380, 62); c.lineTo(362, 72); c.lineTo(370, 88); c.lineTo(379, 84); c.lineTo(379, 122); c.lineTo(421, 122); c.lineTo(421, 84); c.lineTo(430, 88); c.lineTo(438, 72); c.lineTo(420, 62); c.quadraticCurveTo(400, 76, 380, 62); c.closePath(); }); tratto(c, ora.sera ? '#8fe3ee' : '#c9a2b2', lw, () => { for (const [x, y, r] of [[340, 112, 9], [326, 88, 5], [462, 74, 8], [474, 104, 5], [452, 122, 4]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } }); } c.restore();
  }
  function graniglia(c, ora, w) {
    const s = COLORI; c.fillStyle = s.zoccolo; c.fillRect(0, 384, w, 13); c.fillStyle = 'rgba(40,20,30,.28)'; c.fillRect(0, 394, w, 3);
    c.fillStyle = s.legno; c.fillRect(0, 397, w, H - 397);
    for (let i = 0; i < w / 5; i++) { const x = (i * 137.5) % w, y = 400 + (i * 61.8) % 48, r = 0.8 + (i * 7 % 5) * 0.35; disco(c, x, y, r * 1.7, r, ['#c9b3bb', '#7d6470', '#d9a9a2', '#8fae9f'][i % 4]); }
    tratto(c, s.fuga, 1.6, () => { c.moveTo(0, 416); c.lineTo(w, 416); for (let i = -1; i * 134 < w + 134; i++) { const x = w / 2 + (i - 3) * 134; c.moveTo(x, 397); c.lineTo(x + (x - w / 2) * 0.12, H); } });
    if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, 384, w, H - 384); }
  }

  AMBIENTI[6] = {
    colori: COLORI, ore: ORE, scorcio: [170, 170],
    disegna(c, ora, quale, w, velo) {
      lavanderia(c, ora, quale, w);
      velo(384);
      if (quale) insegna(c, ora);
      graniglia(c, ora, w);
    },
  };
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
