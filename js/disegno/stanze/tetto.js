/* Peng: il tetto. */
(function (L, D) {
  'use strict';
  const { COLMO, GIU, PAV, TAU, H, W, AMBIENTI, disco, poli, rett, tratto } = D;

  const COLORI = { muro: '#7f4e52', riga: '#89575b', scuro: '#5b3843', zoccolo: '#76808f', legno: '#a5674f', fuga: '#7f4a3a' };
  const ORE = [
    { cielo: ['#2f2f68', '#e2926f'], buio: 0.12, sera: true },
    { cielo: ['#0f1436', '#3a4380'], buio: 0.4, sera: true },
  ];

  const mescola = (a, b, q) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - q) + parseInt(b.slice(i, i + 2), 16) * q).toString(16).padStart(2, '0')).join('');
  function tetto(c, ora, quale, w) {
    const s = COLORI, T = (col) => mescola(col, '#14123c', ora.buio), d = T(s.scuro), luce = '#ffd98c', colmo = COLMO - GIU, base = 208; // il paesaggio è disegnato per un colmo a 208
    const g = c.createLinearGradient(0, -GIU, 0, colmo + 22); g.addColorStop(0, ora.cielo[0]); g.addColorStop(1, ora.cielo[1]); c.fillStyle = g; c.fillRect(0, -GIU, w, colmo + 32 + GIU);
    c.save(); c.translate(0, colmo - base);
    for (let i = 0; i < (quale ? 46 : 16); i++) disco(c, (i * 137 + 23) % w, 22 + base - COLMO + (i * 71) % (quale ? 150 : 70), i % 5 ? 1.1 : 1.8, undefined, quale ? '#e9ebff' : 'rgba(255,240,225,.7)');
    if (quale) { disco(c, 612, 84, 58, undefined, 'rgba(250,244,214,.1)'); disco(c, 612, 84, 40, undefined, '#f8f1d3'); for (const [x, y, r] of [[600, 72, 8], [626, 92, 10], [604, 100, 5], [628, 66, 4]]) disco(c, x, y, r, undefined, '#e8dfb8'); }
    else { for (const [x, y, rx] of [[150, 92, 90], [230, 100, 60], [590, 70, 100], [660, 78, 70], [470, 128, 80]]) disco(c, x, y, rx, 5, 'rgba(244,170,140,.32)'); c.save(); c.translate(-70, -40); c.fillStyle = '#fdf1d2'; c.beginPath(); c.arc(676, 58, 14, 0.35, Math.PI + 1.25); c.quadraticCurveTo(673, 64, 676 + 14 * Math.cos(0.35), 58 + 14 * Math.sin(0.35)); c.fill(); c.restore(); }
    // città in lontananza
    const lontano = quale ? '#232a57' : '#6d4a70', case_ = [[0, 160, 70], [62, 176, 60], [210, 150, 46], [250, 170, 90], [336, 156, 50], [382, 178, 80], [470, 164, 60], [526, 150, 36], [560, 172, 90], [690, 158, 60], [744, 174, 60]];
    for (const [x, y, lw] of case_) { c.fillStyle = lontano; c.fillRect(x, y, lw, 60); poli(c, [[x - 4, y], [x + lw / 2, y - 12], [x + lw + 4, y]], lontano); for (let i = 0; i * 14 < lw - 14; i++) if ((x + i * 5) % 3) { c.fillStyle = quale ? 'rgba(255,214,130,.6)' : 'rgba(255,214,130,.45)'; c.fillRect(x + 8 + i * 14, y + 9 + ((x + i) % 2) * 13, 5, 7); } }
    // comignoli e antenna, prima delle tegole che ne coprono la base
    const comignolo = (x, y, lw) => { c.fillStyle = T('#6d434a'); c.fillRect(x, y, lw, base + 20 - y); c.fillStyle = d; for (let r = 0; y + 14 + r * 12 < base; r++) { c.fillRect(x, y + 14 + r * 12, lw, 1.6); for (let k = 0; k * 18 < lw; k++) c.fillRect(x + (r % 2 ? 9 : 0) + k * 18, y + 14 + r * 12, 1.6, 12); } rett(c, x - 6, y - 4, lw + 12, 12, 2, d); };
    comignolo(560, 116, 64); for (const x of [576, 604]) rett(c, x - 8, 98, 18, 16, [4, 4, 0, 0], T('#8c5650')); comignolo(708, 142, 46); rett(c, 720, 124, 22, 16, [4, 4, 0, 0], T('#8c5650'));
    tratto(c, d, 2.4, () => { c.moveTo(268, base + 6); c.lineTo(268, 112); for (const [y, a] of [[118, 26], [130, 20], [142, 14]]) { c.moveTo(268 - a, y); c.lineTo(268 + a, y); } });
    c.restore();
    // tegole: dal basso in alto, ogni fila copre quella sotto
    c.fillStyle = d; c.fillRect(0, colmo, w, 390 - colmo);
    for (let r = Math.floor((390 - colmo) / 27); r >= 0; r--) for (let x = r % 2 ? -17 : 0, i = 0; x < w; x += 34, i++) { const y = colmo - 6 + r * 27; rett(c, x, y, 34, 35, [0, 0, 17, 17], d); rett(c, x + 1.2, y, 31.6, 32.6, [0, 0, 16, 16], T((i * 5 + r * 3) % 7 < 2 ? s.riga : (i + r) % 5 ? s.muro : '#784a50')); }
    for (let x = -10; x < w; x += 46) { rett(c, x, colmo - 13, 50, 17, [8, 8, 3, 3], d); rett(c, x + 1.4, colmo - 11.6, 45, 14, [7, 7, 2, 2], T('#8f5c5c')); }
    // abbaino e lucernario
    c.fillStyle = T('#6d434a'); c.fillRect(556, 262, 108, 92); poli(c, [[542, 266], [610, 218], [678, 266]], d); poli(c, [[556, 264], [610, 226], [664, 264]], T('#8f5c5c')); rett(c, 580, 276, 60, 66, [30, 30, 2, 2], d); rett(c, 585, 281, 50, 58, [25, 25, 1, 1], quale ? luce : '#c78f78');
    c.fillStyle = d; c.fillRect(608, 281, 4, 58); c.fillRect(585, 312, 50, 4); if (quale) { c.fillStyle = 'rgba(90,50,50,.75)'; c.beginPath(); c.ellipse(596, 338, 8, 11, 0, Math.PI, TAU); c.fill(); disco(c, 596, 324, 5.6, undefined, '#7a4a44'); poli(c, [[591, 322], [591.4, 314], [595, 319]], '#7a4a44'); poli(c, [[601, 322], [600.6, 314], [597, 319]], '#7a4a44'); } // un altro gatto alla finestra
    c.save(); c.translate(90, 0);
    poli(c, [[176, 262], [262, 262], [274, 336], [164, 336]], d); poli(c, [[182, 267], [256, 267], [266, 331], [172, 331]], quale ? '#e8bd78' : T('#7b7a9c')); c.fillStyle = d; poli(c, [[217, 267], [221, 267], [222, 331], [216, 331]], d); poli(c, [[186, 270], [206, 270], [190, 328], [177, 328]], 'rgba(255,250,230,.18)');
    c.restore();
    // piccione addormentato
    c.save(); c.translate(0, colmo - base); disco(c, 352, 187, 12, 8, d); disco(c, 361, 180, 5, undefined, d); poli(c, [[342, 186], [328, 192], [342, 192]], d); c.restore();
  }
  function tegole(c, ora, w) { // grondaia, e sotto le tegole di colmo su cui cammina il gatto
    const s = COLORI, T = (col) => mescola(col, '#14123c', ora.buio * 0.6);
    c.fillStyle = T(s.zoccolo); c.fillRect(0, 384, w, 13); c.fillStyle = T('#97a1ae'); c.fillRect(0, 384, w, 3); c.fillStyle = 'rgba(40,20,30,.35)'; c.fillRect(0, 394, w, 3);
    c.fillStyle = T(s.legno); c.fillRect(0, 397, w, H - 397); c.fillStyle = T('#b97a60'); c.fillRect(0, 400, w, 5); c.fillStyle = T('#8d5443'); c.fillRect(0, 430, w, H - 430);
    for (let x = 30; x < w; x += 82) { rett(c, x, 397, 15, H - 397, 2, T(s.fuga)); rett(c, x + 2, 397, 10, H - 397, 2, T('#b3705a')); c.fillStyle = T('#c98a70'); c.fillRect(x + 2, 400, 10, 5); }
  }
  function filo(c, y) { tratto(c, '#2b2440', 2.6, () => { c.moveTo(0, y); c.lineTo(W, y); }); }

  function altana(c, tettoia, ora) { // la terrazza di legno che regge la tettoia, tono su tono con le tegole
    const T = (col) => mescola(col, '#14123c', ora.buio), a = tettoia[0], b = tettoia[tettoia.length - 1], basso = PAV - 28, pali = [a.x + 16, W / 2, b.x + b.w - 16], trave = b.y + 24;
    c.fillStyle = 'rgba(20,14,44,.22)'; c.fillRect(a.x + 6, b.y + 16, b.x + b.w - a.x - 12, basso - b.y - 16);
    c.fillStyle = T('#a06a55'); for (const x of pali) c.fillRect(x - 6, (x === W / 2 ? tettoia[tettoia.length >> 1].y : b.y) + 14, 12, basso - b.y); c.fillRect(a.x + 8, trave, b.x + b.w - a.x - 16, 10);
    c.fillStyle = T('#b98068'); for (const x of pali) c.fillRect(x - 6, trave + 10, 4, basso - trave - 10); c.fillRect(a.x + 8, trave, b.x + b.w - a.x - 16, 3);
    c.fillStyle = T('#8a5a4a'); c.fillRect(a.x + 4, basso - 62, b.x + b.w - a.x - 8, 8); for (let x = a.x + 30; x < b.x + b.w - 20; x += 19) c.fillRect(x, basso - 54, 5, 54);
    for (const x of [a.x + 62, b.x - 4]) { poli(c, [[x - 14, basso - 88], [x + 14, basso - 88], [x + 10, basso - 62], [x - 10, basso - 62]], T('#b0705a')); for (const [q, y] of [[-9, -96], [0, -104], [9, -96]]) disco(c, x + q, basso + y, 11, 10, T('#5d7a62')); }
  }

  AMBIENTI[10] = {
    colori: COLORI, ore: ORE, scorcio: [220, 220], aperta: true, cielo: COLMO - 10,
    disegna(c, ora, quale, w) {
      tetto(c, ora, quale, w);
      tegole(c, ora, w);
    },
    attrezzi(c, livello, ora) {
      const tettoia = livello.piattaforme.filter((p) => p.aspetto === 'ardesia'); if (tettoia.length) { altana(c, tettoia, ora); return; }
      for (const y of new Set(livello.piattaforme.map((p) => (p.aspetto === 'assicella' ? p.y + p.h + 5 : p.y - 9)))) filo(c, y); // i cavi: i blocchetti ci sono appesi, le assicelle ci stanno sopra
    },
  };
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
