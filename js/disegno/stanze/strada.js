/* Peng: la strada, con i portici e i cavi del tram. */
(function (L, D) {
  'use strict';
  const { GIU, H, AMBIENTI, disco, poli, rett, tratto } = D;

  const COLORI = { muro: '#56707c', riga: '#5f7a86', scuro: '#34465a', zoccolo: '#8b8f9c', legno: '#565c6e', fuga: '#474d5f' };
  // Un colore per palazzo: intonaco, intonaco in ombra, cornici, persiane.
  const PALAZZI = [['#58747f', '#4d6771', '#7d959c', '#3f5864'], ['#84646f', '#765863', '#a58993', '#5b4552'], ['#6b7862', '#5e6b56', '#90997f', '#48543f'], ['#6b6688', '#5e5a7a', '#8f8aa6', '#474463']];
  const ORE = [
    { cielo: ['#7fb2cc', '#cfe0d8'], velo: null, accese: [], sera: false },
    { cielo: ['#2b2f63', '#c77f78'], velo: 'rgba(30,24,78,.42)', accese: [1, 4, 6, 9, 13, 14, 18, 23, 26, 31], sera: true },
  ];
  const LUCE = '#ffd48a';

  // Finestra con le persiane. Tutto tono su tono con il palazzo: niente contorno, perché non ferma niente.
  function finestra(c, x, y, p, accesa) {
    const [, ombra, cornice, persiana] = p; rett(c, x - 4, y - 4, 38, 62, 2, cornice); rett(c, x - 8, y + 56, 46, 6, 1, cornice);
    rett(c, x, y, 30, 56, 1, accesa ? LUCE : '#2f4152'); if (accesa) { c.fillStyle = 'rgba(150,80,50,.28)'; c.fillRect(x, y + 34, 30, 22); } else poli(c, [[x + 4, y], [x + 13, y], [x + 4, y + 26], [x, y + 26], [x, y + 12]], 'rgba(200,225,235,.16)');
    c.fillStyle = cornice; c.fillRect(x + 13.6, y, 2.8, 56); c.fillRect(x, y + 20, 30, 2.4);
    for (const q of [x - 20, x + 34]) { rett(c, q, y - 1, 16, 58, 1, persiana); c.fillStyle = ombra; for (let r = y + 4; r < y + 52; r += 6) c.fillRect(q + 2.4, r, 11.2, 2.4); }
  }
  // Sotto il portico: una bottega con la tenda, oppure una porta; in fondo c'è sempre ombra.
  function arco(c, x, w, p, cosa, sera) {
    const alto = 262, r = w / 2 - 9, m = x + w / 2, volta = () => { c.beginPath(); c.moveTo(x + 9, 386); c.lineTo(x + 9, alto + r * 0.82); c.ellipse(m, alto + r * 0.82, r, r * 0.82, 0, Math.PI, 0); c.lineTo(x + w - 9, 386); c.closePath(); };
    c.save(); c.translate(0, 0); volta(); c.lineWidth = 9; c.strokeStyle = p[2]; c.stroke(); c.fillStyle = '#33384f'; c.fill(); volta(); c.clip();
    if (cosa === 'bottega') {
      c.fillStyle = sera ? '#c99a62' : '#4c6172'; c.fillRect(m - r + 10, 318, 2 * r - 20, 48); c.fillStyle = '#4a4258'; c.fillRect(m - r + 6, 364, 2 * r - 12, 22); c.fillRect(m - 1.5, 318, 3, 48);
      for (const [a, b] of [[-22, 9], [-9, 13], [10, 8], [23, 12]]) disco(c, m + a, 364 - b * 0.7, 6, b * 0.7, sera ? '#8f6450' : '#3d4f60');
      for (let i = 0, n = 6, l = (2 * r + 4) / n; i < n; i++) poli(c, [[m - r + 2 + i * l, 304], [m - r + 2 + (i + 1) * l, 304], [m - r - 2 + (i + 1) * l, 322], [m - r - 2 + i * l, 322]], i % 2 ? '#8f7f86' : '#7a5863');
    } else if (cosa === 'porta') { rett(c, m - 19, 306, 38, 80, [19, 19, 0, 0], '#4f4353'); c.fillStyle = '#5d5061'; c.fillRect(m - 14, 326, 12, 24); c.fillRect(m + 2, 326, 12, 24); c.fillRect(m - 14, 356, 12, 24); c.fillRect(m + 2, 356, 12, 24); disco(c, m + 14, 353, 2, undefined, '#a08c74'); }
    else { rett(c, m - 24, 332, 13, 54, 2, '#465068'); rett(c, m + 6, 316, 26, 34, 1, '#56607a'); c.fillStyle = '#6d7791'; c.fillRect(m + 9, 320, 20, 3); c.fillRect(m + 9, 326, 14, 2); disco(c, m + 19, 339, 6, undefined, '#6d7791'); } // cassetta e avviso sul muro
    c.fillStyle = 'rgba(18,18,44,.3)'; c.fillRect(x, 256, w, 26); c.restore();
    c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(x + w - 9, alto + r * 0.82, 4, 384 - alto - r * 0.82);
  }
  // x, w = dove sta; tetto = altezza della gronda; archi = che cosa c'è sotto ogni arco
  function palazzo(c, x, w, tetto, p, archi, ora, prima) {
    const [muro, ombra, cornice] = p, n = Math.max(1, Math.round(w / 92)), l = w / n; let i = prima;
    c.fillStyle = muro; c.fillRect(x, tetto, w, 386 - tetto); c.fillStyle = ombra; c.fillRect(x, tetto, 7, 386 - tetto); for (let k = 0; k < w / 23; k++) c.fillRect(x + 12 + (k * 53) % (w - 34), tetto + 26 + (k * 97) % (200 - tetto), 15, 2.4);
    rett(c, x - 5, tetto - 9, w + 10, 13, 2, cornice); c.fillStyle = 'rgba(20,18,46,.25)'; c.fillRect(x, tetto + 4, w, 6);
    for (let y = 126; y > tetto + 20; y -= 112) for (let k = 0; k < n; k++) finestra(c, x + (k + 0.5) * l - 15, y, p, ora.accese.includes(i++));
    rett(c, x - 2, 212, w + 4, 9, 1, cornice); c.fillStyle = 'rgba(20,18,46,.22)'; c.fillRect(x, 221, w, 5);
    archi.forEach((cosa, k) => arco(c, x + k * w / archi.length, w / archi.length, p, cosa, ora.sera));
  }
  function fermata(c, x) { // palina del tram, contro il pilastro
    rett(c, x - 2.4, 262, 4.8, 124, 1, '#3a4258'); rett(c, x - 15, 246, 30, 34, 4, '#454d66'); rett(c, x - 10, 252, 20, 15, 3, '#8390a4'); c.fillStyle = '#454d66'; c.fillRect(x - 7, 255, 6, 5); c.fillRect(x + 1, 255, 6, 5); disco(c, x - 5, 268, 2, undefined, '#8390a4'); disco(c, x + 5, 268, 2, undefined, '#8390a4'); rett(c, x - 9, 292, 18, 26, 1, '#6b748a');
  }
  function bicicletta(c, x) { // appoggiata a una colonna
    const s = '#333a52', y = 372; for (const q of [-19, 19]) { tratto(c, s, 2.6, () => c.ellipse(x + q, y, 12.4, 12.4, 0, 0, 6.3)); disco(c, x + q, y, 2, undefined, s); }
    tratto(c, '#4b5470', 3, () => { c.moveTo(x - 19, y); c.lineTo(x - 9, y - 19); c.lineTo(x + 11, y - 19); c.lineTo(x - 2, y); c.closePath(); c.moveTo(x - 2, y); c.lineTo(x - 11, y - 25); c.moveTo(x + 19, y); c.lineTo(x + 9, y - 28); c.lineTo(x + 16, y - 31); }); rett(c, x - 17, y - 28, 12, 4, 2, s); rett(c, x + 10, y - 27, 15, 11, 2, '#6d6070');
  }
  function asfalto(c, w) {
    const s = COLORI; c.fillStyle = s.zoccolo; c.fillRect(0, 384, w, 13); c.fillStyle = '#a0a4b0'; c.fillRect(0, 384, w, 3); c.fillStyle = '#6d7180'; for (let x = 30; x < w; x += 58) c.fillRect(x, 387, 2, 10); c.fillStyle = 'rgba(20,18,46,.35)'; c.fillRect(0, 394, w, 3);
    c.fillStyle = s.legno; c.fillRect(0, 397, w, H - 397); c.fillStyle = s.fuga; for (let i = 0; i < 70; i++) c.fillRect((i * 89) % w, 401 + (i * 31) % 48, 5, 1.8);
    for (const da of [92, 560]) for (let k = 0; k < 6; k++) { const x = da + k * 46; poli(c, [[x + 7, 400], [x + 31, 400], [x + 27, H], [x - 3, H]], '#7d8393'); } // strisce pedonali, consumate
  }

  AMBIENTI[12] = {
    colori: COLORI, ore: ORE, scorcio: [0, 400], aperta: true,
    disegna(c, ora, quale, w, velo) {
      const g = c.createLinearGradient(0, -GIU, 0, 10); g.addColorStop(0, ora.cielo[0]); g.addColorStop(1, ora.cielo[1]); c.fillStyle = g; c.fillRect(0, -GIU, w, GIU + 60);
      for (const [x, y, r] of [[236, -146, 26], [262, -152, 20], [286, -145, 24], [640, -160, 24], [664, -166, 18], [688, -159, 22]]) disco(c, x, y, r, r * 0.36, ora.sera ? 'rgba(255,190,170,.35)' : 'rgba(255,255,255,.6)');
      palazzo(c, 0, 186, -132, PALAZZI[0], ['bottega', 'muro'], ora, 0); palazzo(c, 186, 104, -98, PALAZZI[1], ['porta'], ora, 6); palazzo(c, 290, 196, -150, PALAZZI[2], ['muro', 'bottega'], ora, 9);
      palazzo(c, 486, 190, -112, PALAZZI[3], ['bottega', 'porta'], ora, 15); palazzo(c, 676, 184, -140, PALAZZI[1], ['muro', 'bottega'], ora, 21);
      if (ora.velo) velo(386); fermata(c, 188); fermata(c, 674); bicicletta(c, 392); bicicletta(c, 520); asfalto(c, w); if (ora.velo) { c.fillStyle = 'rgba(30,24,78,.3)'; c.fillRect(0, 384, w, H - 384); }
    },
  };
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
