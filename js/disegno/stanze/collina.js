/* Peng: oltre il cancello del parco, l'aperta campagna. È il livello finale: gli stessi luoghi di notte e all'alba, e in mezzo la scena sfuma dall'uno all'altra. */
(function (L, D) {
  'use strict';
  const { GIU, H, AMBIENTI, disco, poli, rett, tratto } = D;

  const COLORI = { muro: '#4d6f86', riga: '#5b7d93', scuro: '#33515f', zoccolo: '#8fbf6a', legno: '#6f9f59', fuga: '#5d8c4b' };
  const ORE = [
    { cielo: ['#232a58', '#4f4a85', '#8f6796'], monti: ['#5b5689', '#4a4a78'], colli: ['#3f5a6e', '#37505f', '#2f4854'], campo: '#4b6870', strada: '#8c86a0', prato: ['#4a7052', '#3d6147', '#5d8560'], chioma: ['#2c4650', '#375762'], pietra: ['#6f6c88', '#85819c'], ferro: '#2f3a52', casa: ['#4c4a6c', '#3a3858', '#ffd98a'], sole: false },
    { cielo: ['#6fa3dc', '#f4c3a4', '#ffe6a8'], monti: ['#b7a0bd', '#a3a4bb'], colli: ['#a5c082', '#8fb271', '#79a262'], campo: '#d9c878', strada: '#ecd3a4', prato: ['#7cb25c', '#6aa04e', '#a2cf72'], chioma: ['#5b8f57', '#7bac66'], pietra: ['#b5a7ae', '#cdc0c2'], ferro: '#5a6678', casa: ['#f0dcbc', '#c8705a', '#9a7a72'], sole: true },
  ];
  const nuvola = (c, x, y, k, col) => { for (const [a, b, r, q] of [[-34, 4, 24, 8], [-8, -3, 28, 12], [22, 2, 26, 9], [44, 6, 16, 5]]) disco(c, x + a * k, y + b * k, r * k, q * k, col); };
  const colle = (c, punti, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-10, punti[0]); for (let i = 1; i < punti.length; i++) { const x = (i - 0.5) * 92; c.quadraticCurveTo((i - 1) * 92, punti[i - 1], x, (punti[i - 1] + punti[i]) / 2); } c.lineTo(900, punti[punti.length - 1]); c.lineTo(900, 412); c.lineTo(-10, 412); c.fill(); };
  const alberello = (c, x, y, k, [scuro, chiaro]) => { c.fillStyle = scuro; c.fillRect(x - 1.6 * k, y - 10 * k, 3.2 * k, 11 * k); disco(c, x, y - 18 * k, 10 * k, 12 * k, scuro); disco(c, x - 3 * k, y - 21 * k, 5 * k, 6 * k, chiaro); };
  function campi(c, o) { // strisce coltivate sul colle di mezzo
    for (const [x, y, l, s] of [[250, 268, 96, 1], [368, 252, 110, 0]]) { c.save(); c.beginPath(); c.ellipse(x, y, l, 17, s ? -0.1 : 0.06, 0, 6.3); c.clip(); c.fillStyle = s ? o.campo : o.colli[2]; c.fillRect(x - l, y - 30, 2 * l, 60); tratto(c, 'rgba(40,40,50,.14)', 2, () => { for (let i = -9; i < 10; i++) { c.moveTo(x + i * 12, y - 24); c.lineTo(x + i * 24, y + 24); } }); c.restore(); }
  }
  function cancello(c, o) { // quello che ha appena passato: un battente aperto, a sinistra
    const [scura, chiara] = o.pietra; c.fillStyle = o.chioma[0]; c.fillRect(-10, 300, 46, 100); for (let i = 0; i < 4; i++) disco(c, i * 12 - 4, 302, 12, 9, o.chioma[0]); for (let i = 0; i < 14; i++) disco(c, (i * 17) % 40 - 4, 312 + (i * 23) % 80, 5, 3.4, o.chioma[1]);
    rett(c, 36, 226, 30, 172, 1, scura); c.fillStyle = 'rgba(30,20,50,.16)'; c.fillRect(56, 226, 10, 172); for (let y = 250; y < 392; y += 24) c.fillRect(36, y, 30, 1.8); rett(c, 31, 217, 40, 11, 2, chiara); disco(c, 51, 208, 10, undefined, chiara);
    tratto(c, o.ferro, 3.4, () => { for (let i = 0; i <= 5; i++) { const x = 68 + i * 9, q = i * 3.4; c.moveTo(x, 262 - 16 * Math.sin(Math.PI * i / 5) - q); c.lineTo(x, 392 + q * 0.7); } c.moveTo(68, 300); c.lineTo(113, 292); c.moveTo(68, 372); c.lineTo(113, 380); }); tratto(c, o.ferro, 4.4, () => { c.moveTo(68, 262); c.quadraticCurveTo(90, 228, 113, 245); });
  }
  function terra(c, w, o) { // il prato e, sotto le zampe, la strada che va via verso destra
    const [verde, ombra, luce] = o.prato; c.fillStyle = verde; c.fillRect(0, 392, w, H - 392); c.fillStyle = ombra; for (let x = 0; x < w; x += 96) c.fillRect(x, 436, 48, H - 436);
    c.fillStyle = luce; c.beginPath(); for (let x = -4; x < w; x += 9) { const h = 6 + (x * 7 % 9 + 9) % 9; c.moveTo(x, 402); c.quadraticCurveTo(x + 2, 396 - h / 2, x + 5 + (x % 2 ? 3 : -2), 396 - h); c.quadraticCurveTo(x + 8, 396 - h / 2, x + 10, 402); } c.fill();
    c.fillStyle = o.strada; c.fillRect(0, 403, w, 25); c.fillStyle = 'rgba(60,30,40,.12)'; c.fillRect(0, 424, w, 4); for (let i = 0; i < w / 26; i++) disco(c, i * 26 + (i * 7) % 11, 409 + (i * 5) % 13, 3.4, 1.5, 'rgba(60,30,40,.13)');
    for (let i = 0; i < 9; i++) { const x = 130 + (i * 71) % 330, y = 434 + (i * 5) % 9; disco(c, x, y, 2.6, undefined, i % 2 ? '#fff4dc' : '#f4b6a8'); disco(c, x, y, 1, undefined, '#f2c14a'); }
  }

  AMBIENTI[15] = {
    colori: COLORI, ore: ORE, scorcio: [0, 0], aperta: true, cielo: H, // niente segni: qui non c'è un muro da graffiare
    disegna(c, o, quale, w) {
      const g = c.createLinearGradient(0, -GIU, 0, 220); o.cielo.forEach((col, i) => g.addColorStop(i / 2, col)); c.fillStyle = g; c.fillRect(0, -GIU, w, 600);
      if (o.sole) { const s = c.createRadialGradient(318, 168, 20, 318, 168, 300); s.addColorStop(0, 'rgba(255,246,205,.95)'); s.addColorStop(1, 'rgba(255,232,170,0)'); c.fillStyle = s; c.fillRect(0, -140, w, 420); disco(c, 318, 168, 40, undefined, '#fff6d2'); }
      else { for (let i = 0; i < 62; i++) disco(c, (i * i * 53 + i * 211) % 470, -GIU + 6 + (i * i * 31 + i * 67) % 270, i % 6 ? 1 : 1.8, undefined, `rgba(255,248,225,${0.35 + (i % 4) * 0.15})`); disco(c, 372, -118, 23, undefined, '#f6edcf'); disco(c, 363, -123, 21, undefined, '#2c3262'); }
      for (const [x, y, k] of [[96, -70, 1], [300, -20, 0.9], [420, 34, 0.7], [170, 62, 0.6], [640, -60, 1]]) nuvola(c, x, y, k, o.sole ? 'rgba(255,246,232,.7)' : 'rgba(190,175,220,.2)');
      poli(c, [[-10, 236], [60, 168], [118, 206], [186, 150], [262, 212], [330, 176], [404, 218], [470, 182], [900, 200], [900, 300], [-10, 300]], o.monti[0]); poli(c, [[-10, 250], [90, 206], [160, 236], [240, 198], [340, 238], [430, 206], [520, 238], [900, 216], [900, 320], [-10, 320]], o.monti[1]);
      colle(c, [238, 222, 246, 228, 214, 236, 226, 232, 228, 230], o.colli[0]);
      c.fillStyle = o.casa[0]; c.fillRect(402, 196, 22, 20); poli(c, [[398, 198], [413, 184], [428, 198]], o.casa[1]); c.fillStyle = o.casa[2]; c.fillRect(407, 203, 5, 6); c.fillRect(415, 203, 5, 6); for (const [x, k] of [[388, 0.9], [436, 1.1], [448, 0.8]]) alberello(c, x, 218, k, o.chioma); // una casa, lontana
      colle(c, [282, 262, 252, 262, 250, 242, 250, 262, 250, 256], o.colli[1]); campi(c, o);
      poli(c, [[292, 412], [392, 412], [336, 318], [352, 292], [326, 262], [334, 244], [330, 244], [318, 262], [338, 292], [314, 318]], o.strada); // la strada, fino all'orizzonte
      for (const [x, y, k] of [[136, 272, 1.1], [158, 280, 0.9], [222, 258, 0.8], [276, 300, 1.2], [424, 290, 1.3], [446, 302, 1]]) alberello(c, x, y, k, o.chioma);
      c.save(); c.beginPath(); c.rect(-10, 200, 300, 212); c.rect(394, 200, 520, 212); c.clip(); colle(c, [332, 318, 336, 352, 340, 330, 318, 326, 320, 318], o.colli[2]); c.restore();
      cancello(c, o); terra(c, w, o);
    },
  };
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
