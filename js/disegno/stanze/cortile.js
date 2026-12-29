/* Peng: il cortile. */
(function (L, D) {
  'use strict';
  const { GIU, H, AMBIENTI, disco, poli, rett, tratto } = D;

  const COLORI = { muro: '#75608d', riga: '#5f769c', scuro: '#4c3d63', zoccolo: '#b08a80', legno: '#8d7c80', fuga: '#72636a' };
  const ORE = [
    { cielo: ['#9fd4ea', '#f1ecd2'] },
    { cielo: ['#1c2351', '#5d4c84'], velo: 'rgba(16,12,54,.27)', sera: true },
  ];

  // Il cortile: lenzuola stese da muro a muro. Tinte medie, perché un graffio chiaro si veda sempre.
  function lenzuolo(c, x0, x1, basso, col, motivo) {
    const l = x1 - x0, m = l / 3, cima = 9 - GIU, su = Math.ceil(GIU / 88) * 2; // su = quante righe di motivo in più, sempre pari
    const bordo = () => {
      c.beginPath(); c.moveTo(x0, cima);
      for (let i = 0; i < 3; i++) c.quadraticCurveTo(x0 + m * (i + 0.5), cima + 10, x0 + m * (i + 1), cima);
      c.bezierCurveTo(x1 + 5, 130, x1 - 5, 260, x1 + 1, basso);
      for (let i = 3; i > 0; i--) c.quadraticCurveTo(x0 + m * (i - 0.5), basso + (i % 2 ? 9 : -7), x0 + m * (i - 1), basso + (i % 2 ? -2 : 2));
      c.bezierCurveTo(x0 - 5, 260, x0 + 5, 130, x0, cima); c.closePath();
    };
    c.save(); c.translate(5, 4); bordo(); c.fillStyle = 'rgba(28,14,40,.32)'; c.fill(); c.restore();
    bordo(); c.fillStyle = col; c.fill();
    c.save(); c.clip();
    const chiaro = 'rgba(255,240,235,.1)';
    c.fillStyle = chiaro;
    if (motivo === 'righe') for (let y = 34 - su * 44; y < 400; y += 44) c.fillRect(x0 - 8, y, l + 16, 20);
    if (motivo === 'pois') for (let r = -2 * su; r < 13; r++) for (let q = 0; q < 8; q++) disco(c, x0 + q * 30 + (r % 2 ? 15 : 0), 36 + r * 30, 6, 6, chiaro);
    // pieghe che scendono dalle mollette
    for (let i = 0; i < 4; i++) poli(c, [[x0 + m * i - 2, cima - 1], [x0 + m * i + 4, cima - 1], [x0 + m * i + 21, 210 + i * 26], [x0 + m * i + 4, 330]], 'rgba(30,16,52,.13)');
    c.fillStyle = 'rgba(30,16,52,.16)'; c.fillRect(x1 - 15, -GIU, 22, 400 + GIU);
    c.restore();
    c.save(); bordo(); c.clip(); c.fillStyle = 'rgba(255,240,235,.13)'; c.fillRect(x0 - 8, basso - 22, l + 16, 5); c.restore();
  }
  function cortile(c, ora, w) {
    const g = c.createLinearGradient(0, -GIU, 0, 120), piano = 112; g.addColorStop(0, ora.cielo[0]); g.addColorStop(1, ora.cielo[1]); // piano = quanto è più alta la casa di fronte
    c.fillStyle = g; c.fillRect(0, -GIU, w, 130 + GIU);
    if (ora.sera) { disco(c, 262, -92, 12, undefined, '#fbf1cf'); disco(c, 267, -96, 10, undefined, '#2a2f62'); for (const [x, y] of [[212, -60], [240, -26], [278, -48], [204, -112], [226, -84]]) disco(c, x, y, 1.5, undefined, '#fbf1cf'); }
    // la casa di fronte, che si vede fra due lenzuola
    c.fillStyle = '#d29d78'; c.fillRect(0, 126 - piano, w, 274 + piano); poli(c, [[0, 112 - piano], [w, 112 - piano], [w, 130 - piano], [0, 130 - piano]], '#b0573f'); c.fillStyle = '#8f4331'; c.fillRect(0, 126 - piano, w, 5);
    const luce = ora.sera ? '#ffd98a' : '#7da7b5';
    c.save(); c.translate(0, -piano);
    rett(c, 217, 158, 46, 66, 2, '#f0dfc0'); c.fillStyle = luce; c.fillRect(221, 162, 38, 58); c.fillStyle = '#f0dfc0'; c.fillRect(238, 162, 4, 58); c.fillRect(221, 188, 38, 3);
    for (const x of [199, 263]) { rett(c, x, 157, 17, 68, 1, '#5b7f6d'); tratto(c, '#476657', 1.4, () => { for (let y = 164; y < 222; y += 6) { c.moveTo(x + 3, y); c.lineTo(x + 14, y); } }); }
    rett(c, 208, 226, 64, 11, 2, '#a4573c'); for (let i = 0; i < 7; i++) { disco(c, 213 + i * 9, 224, 6, 5, '#5f8f50'); disco(c, 213 + i * 9, 221 - (i % 2) * 2, 2, 2, '#e8b7c4'); }
    c.restore();
    c.fillStyle = '#7b4c40'; c.beginPath(); c.moveTo(212, 400); c.lineTo(212, 302); c.arc(240, 302, 28, Math.PI, 0); c.lineTo(268, 400); c.fill(); c.fillStyle = '#5f382f'; c.fillRect(239, 276, 2, 124);
    // fili, bucato piccolo, lenzuola
    for (const [x, col, k] of [[199, '#8c7fae', 1], [221, '#8c7fae', 1], [256, '#c08a96', 1.25]]) { c.save(); c.translate(x, 10 - GIU); c.scale(k, k); c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.lineTo(5, 17); c.quadraticCurveTo(15, 21, 13, 27); c.quadraticCurveTo(6, 31, -3, 25); c.quadraticCurveTo(-5, 22, -5, 17); c.closePath(); c.fillStyle = col; c.fill(); c.fillStyle = 'rgba(255,240,235,.35)'; c.fillRect(-5, 2, 10, 4); c.restore(); }
    lenzuolo(c, 294, 480, 378, '#5d759c', 'righe'); lenzuolo(c, -12, 184, 382, '#75608d', 'pois');
    // attrezzi, tono su tono
    const d = 'rgba(58,42,80,.72)';
    poli(c, [[336, 352], [408, 352], [400, 393], [344, 393]], d); rett(c, 331, 346, 82, 9, 4, d); disco(c, 356, 344, 18, 9, d); disco(c, 384, 342, 21, 12, d);
    poli(c, [[66, 352], [108, 352], [102, 393], [72, 393]], d); tratto(c, d, 2.6, () => { c.moveTo(67, 352); c.quadraticCurveTo(87, 318, 107, 352); });
    // corda e mollette
    c.save(); c.translate(0, -GIU);
    tratto(c, '#4a3444', 5, () => { c.moveTo(0, 8); c.lineTo(w, 8); }); tratto(c, '#d9c39c', 2.4, () => { c.moveTo(0, 7.4); c.lineTo(w, 7.4); });
    for (const x of [30, 92, 152, 199, 221, 256, 306, 368, 430]) { rett(c, x - 3.6, 1, 7.2, 17, 2, '#4a3444'); rett(c, x - 2.3, 2, 4.6, 14.6, 1.4, '#d8a86c'); c.fillStyle = '#8f6235'; c.fillRect(x - 2.3, 8, 4.6, 1.8); }
    c.restore();
    c.fillStyle = 'rgba(28,14,40,.22)'; c.fillRect(0, 388, w, 10);
  }
  function lastricato(c, ora, w) {
    const s = COLORI; c.fillStyle = s.legno; c.fillRect(0, 397, w, H - 397);
    for (const [y, h, passo, sfasa] of [[397, 12, 58, 0], [409, 18, 74, 31], [427, 24, 92, 12]]) for (let i = -1; i * passo < w; i++) {
      if ((i * 7 + y) % 5 === 0) { c.fillStyle = 'rgba(255,238,225,.12)'; c.fillRect(i * passo + sfasa, y, passo, h); }
      tratto(c, s.fuga, 1.8, () => { c.moveTo(i * passo + sfasa, y); c.lineTo(i * passo + sfasa - 3, y + h); c.moveTo(i * passo + sfasa, y); c.lineTo((i + 1) * passo + sfasa, y); });
    }
    if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, 397, w, H - 397); }
  }

  AMBIENTI[4] = {
    colori: COLORI, ore: ORE, scorcio: [0, 0], aperta: true,
    disegna(c, ora, quale, w, velo) {
      cortile(c, ora, w);
      velo(397);
      lastricato(c, ora, w);
    },
  };
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
