/* Peng: quello che nella mappa sta attorno alla casa: cielo, parco, giardino, cortile, vicolo, strada, metropolitana. */
(function (L, D) {
  'use strict';
  const { NERO, TAU, AMBIENTI, disco, rett, poli, tratto } = D;
  const MAPPA = { w: 460, h: 760 }, RUOTINA = { x: 388, y: 122, r: 48 };

  const albero = (c, x, y, k, [scuro, chiaro] = ['#39694f', '#4d8560']) => { rett(c, x - 3.5 * k, y - 20 * k, 7 * k, 22 * k, 2, '#5d4038'); for (const [dx, dy, r] of [[-11, -26, 14], [11, -25, 14], [0, -40, 17]]) disco(c, x + dx * k, y + dy * k, r * k, undefined, scuro); disco(c, x - 4 * k, y - 43 * k, 9 * k, 7 * k, chiaro); disco(c, x - 13 * k, y - 29 * k, 6 * k, 4 * k, chiaro); };
  const lampione = (c, x, y, k) => { const g = c.createRadialGradient(x, y - 42 * k, 1, x, y - 42 * k, 22 * k); g.addColorStop(0, 'rgba(255,220,130,.75)'); g.addColorStop(1, 'rgba(255,220,130,0)'); c.fillStyle = g; c.fillRect(x - 24 * k, y - 66 * k, 48 * k, 48 * k); rett(c, x - 1.4 * k, y - 38 * k, 2.8 * k, 38 * k, 1, '#2e2a48'); poli(c, [[x - 5 * k, y - 48 * k], [x + 5 * k, y - 48 * k], [x + 3 * k, y - 37 * k], [x - 3 * k, y - 37 * k]], '#ffe6a4'); poli(c, [[x - 7 * k, y - 48 * k], [x, y - 54 * k], [x + 7 * k, y - 48 * k]], '#2e2a48'); };

  // Cielo al tramonto, la città in fondo, la collina del parco e il prato su cui sta la casa.
  function sfondo(c) {
    const { w } = MAPPA, g = c.createLinearGradient(0, 0, 0, 400); for (const [q, col] of [[0, '#3a3874'], [0.3, '#85528c'], [0.58, '#dd7f72'], [0.8, '#ffbf85'], [1, '#ffd9a0']]) g.addColorStop(q, col); c.fillStyle = g; c.fillRect(0, 0, w, 420);
    for (let i = 0; i < 26; i++) disco(c, (i * 97 + 31) % w, 6 + (i * i * 17 + i * 23) % 120, i % 4 ? 0.9 : 1.6, undefined, 'rgba(255,246,220,.75)');
    c.fillStyle = '#fff0c4'; c.beginPath(); c.arc(32, 40, 15, -0.5, 3.6, false); c.quadraticCurveTo(37, 47, 45.2, 32.8); c.fill();
    for (const [x, y, l] of [[300, 30, 60], [6, 128, 46], [330, 236, 70], [400, 262, 50]]) { rett(c, x, y, l, 7, 3.5, 'rgba(255,206,180,.42)'); rett(c, x + l * 0.2, y - 5, l * 0.5, 8, 4, 'rgba(255,206,180,.42)'); }
    for (const [x, l, h] of [[-4, 24, 66], [18, 20, 40], [296, 26, 62], [320, 30, 84], [348, 24, 50], [370, 34, 72], [402, 26, 96], [426, 40, 58]]) { c.fillStyle = '#a55f76'; c.fillRect(x, 400 - h, l, h); poli(c, [[x - 2, 400 - h], [x + l / 2, 389 - h], [x + l + 2, 400 - h]], '#8b4c68'); c.fillStyle = 'rgba(255,214,140,.55)'; c.fillRect(x + l * 0.3, 410 - h, 4, 6); c.fillRect(x + l * 0.62, 424 - h, 4, 6); }
  }
  function prato(c) {
    c.fillStyle = '#4c8350'; c.beginPath(); c.moveTo(-4, 402); c.quadraticCurveTo(230, 392, 464, 402); c.lineTo(464, 560); c.lineTo(-4, 560); c.fill(); c.fillStyle = '#5a9457'; c.fillRect(-4, 399, 468, 5);
    poli(c, [[144, 402], [180, 402], [206, 560], [118, 560]], '#d9b083'); poli(c, [[144, 402], [148, 402], [124, 560], [118, 560]], '#b98d66'); c.fillStyle = 'rgba(140,96,70,.35)'; for (const [x, y] of [[160, 420], [172, 438], [146, 452], [166, 470], [184, 490], [144, 502]]) rett(c, x, y, 12, 5, 2.5, 'rgba(140,96,70,.35)');
  }

  function collina(c) {
    c.fillStyle = '#56856a'; c.beginPath(); c.moveTo(300, 330); c.bezierCurveTo(304, 250, 330, 205, 388, 200); c.bezierCurveTo(430, 198, 450, 206, 470, 212); c.lineTo(470, 402); c.lineTo(300, 402); c.fill(); c.fillStyle = '#6a9a72'; c.beginPath(); c.moveTo(304, 290); c.bezierCurveTo(312, 236, 340, 207, 388, 202); c.bezierCurveTo(430, 200, 450, 208, 470, 214); c.lineTo(470, 222); c.bezierCurveTo(420, 206, 340, 214, 304, 290); c.fill();
    for (const [col, lw] of [['#a9835f', 15], ['#e0b98a', 11]]) tratto(c, col, lw, () => { c.moveTo(352, 224); c.bezierCurveTo(356, 250, 438, 240, 436, 280); c.bezierCurveTo(434, 310, 424, 320, 430, 352); c.bezierCurveTo(434, 372, 456, 386, 470, 392); }); // la strada che sale al parco
  }
  function parco(c) {
    const { x, y } = RUOTINA, a = '#6b5f8f'; tratto(c, NERO, 7.5, () => { c.moveTo(x, y); c.lineTo(x - 30, 206); c.moveTo(x, y); c.lineTo(x + 30, 206); }); tratto(c, a, 4.6, () => { c.moveTo(x, y); c.lineTo(x - 30, 206); c.moveTo(x, y); c.lineTo(x + 30, 206); });
  }
  function davantiParco(c) { // il cancello e gli alberi, davanti alla ruota
    albero(c, 446, 216, 0.9); albero(c, 318, 246, 0.75); const x = 352, y = 226, f = '#4a4f78'; for (const d of [-1, 1]) { rett(c, x + d * 20 - 6.5, y - 36, 13, 38, 1.5, NERO); rett(c, x + d * 20 - 5, y - 34.5, 10, 35, 1, '#a79ab0'); disco(c, x + d * 20, y - 38, 5.5, undefined, NERO); disco(c, x + d * 20, y - 38, 4, undefined, '#c3b6c8'); }
    tratto(c, NERO, 3.4, () => { c.moveTo(x - 13, y - 25); c.quadraticCurveTo(x, y - 41, x + 13, y - 25); }); tratto(c, f, 2, () => { c.moveTo(x - 13, y - 25); c.quadraticCurveTo(x, y - 41, x + 13, y - 25); for (let q = -10; q <= 10; q += 5) { c.moveTo(x + q, y); c.lineTo(x + q, y - 32 + Math.abs(q) * 0.5); } c.moveTo(x - 13, y - 10); c.lineTo(x + 13, y - 10); });
  }
  function giostra(c, t) { // la ruota che gira, con le ceste
    const { x, y, r } = RUOTINA, gira = t * 0.22, ferro = '#b9abd6'; c.save(); c.beginPath(); c.rect(300, 40, 170, 168); c.clip();
    for (const [col, lw] of [[NERO, 6.5], [ferro, 3.8]]) tratto(c, col, lw, () => { c.ellipse(x, y, r, r, 0, 0, TAU); }); tratto(c, ferro, 1.8, () => { c.moveTo(x + r - 7, y); c.ellipse(x, y, r - 7, r - 7, 0, 0, TAU); for (let i = 0; i < 12; i++) { const q = gira + i * TAU / 12; c.moveTo(x, y); c.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r); } });
    for (let i = 0; i < 18; i++) { const q = gira + (i + 0.5) * TAU / 18; disco(c, x + Math.cos(q) * r, y + Math.sin(q) * r, 1.7, undefined, (i + Math.floor(t * 2)) % 2 ? '#fff0b8' : '#ffb9a0'); }
    for (let i = 0; i < 6; i++) { const q = gira + i * TAU / 6, cx = x + Math.cos(q) * r, cy = y + Math.sin(q) * r; tratto(c, NERO, 1.6, () => { c.moveTo(cx - 7, cy + 10); c.lineTo(cx, cy); c.lineTo(cx + 7, cy + 10); }); poli(c, [[cx - 10, cy + 8], [cx + 10, cy + 8], [cx + 7, cy + 20], [cx - 7, cy + 20]], NERO); poli(c, [[cx - 8.2, cy + 9.6], [cx + 8.2, cy + 9.6], [cx + 5.8, cy + 18.4], [cx - 5.8, cy + 18.4]], ['#ef7d2d', '#f2c14a', '#8cc152'][i % 3]); }
    disco(c, x, y, 6.5, undefined, NERO); disco(c, x, y, 4.8, undefined, '#e4d8f2'); c.restore();
  }

  function giardino(c) {
    const s = AMBIENTI[3].colori; c.fillStyle = s.zoccolo; c.beginPath(); c.ellipse(64, 494, 84, 30, 0, 0, TAU); c.fill(); albero(c, 20, 470, 1.15, ['#2f6a48', '#4c8c58']);
    for (let i = 0; i < 7; i++) { const x = 36 + i * 14, y = 424 - (i % 2) * 3; poli(c, [[x - 1.5, 486], [x - 1.5, y + 5], [x + 6.5, y - 4], [x + 14.5, y + 5], [x + 14.5, 486]], NERO); } for (let i = 0; i < 7; i++) { const x = 36 + i * 14, y = 424 - (i % 2) * 3; poli(c, [[x, 485], [x, y + 5.6], [x + 6.5, y - 2], [x + 13, y + 5.6], [x + 13, 485]], i % 3 === 1 ? s.riga : s.muro); c.fillStyle = s.scuro; c.fillRect(x + 12, y + 7, 1.4, 478 - y); }
    c.fillStyle = s.scuro; c.fillRect(36, 441, 97, 2.4); c.fillRect(36, 468, 97, 2.4); for (let i = 0; i < 9; i++) { const x = 40 + i * 11.4; disco(c, x, 420 + (i % 2) * 2, 8.5, 6, '#3f8a4c'); for (let q = 0; q < 3; q++) disco(c, x, 428 + q * 4 + (i % 2) * 2, 3.4 - q * 0.8, undefined, '#b79be0'); } // glicine
    const vaso = (x, y, k) => { poli(c, [[x - 8 * k, y - 13 * k], [x + 8 * k, y - 13 * k], [x + 6 * k, y + 1.5], [x - 6 * k, y + 1.5]], NERO); poli(c, [[x - 6.4 * k, y - 11.6 * k], [x + 6.4 * k, y - 11.6 * k], [x + 4.8 * k, y], [x - 4.8 * k, y]], '#c8683f'); for (const [dx, dy, r] of [[-5, -17, 5], [5, -17, 5], [0, -22, 6]]) disco(c, x + dx * k, y + dy * k, r * k, undefined, '#4f9a53'); disco(c, x - 2 * k, y - 21 * k, 2 * k, undefined, '#ff9d8a'); disco(c, x + 5 * k, y - 18 * k, 2 * k, undefined, '#ffe08a'); };
    vaso(58, 496, 1); vaso(78, 500, 0.8); for (const [col, lw] of [[NERO, 5.5], ['#7fa9b5', 2.8]]) tratto(c, col, lw, () => { c.moveTo(118, 492); c.lineTo(131, 480); c.moveTo(103, 486); c.quadraticCurveTo(94, 490, 104, 498); }); rett(c, 102, 482, 18, 18, 3, NERO); rett(c, 103.6, 483.6, 14.8, 14.8, 2, '#8fbac6'); // annaffiatoio
    c.fillStyle = '#4b8036'; for (let x = 4; x < 130; x += 7) poli(c, [[x, 514], [x + 2.5, 504 - (x * 7) % 5], [x + 5, 514]], '#4b8036'); for (const [x, y, col] of [[12, 500, '#fff4dc'], [34, 508, '#ffd45c'], [88, 512, '#fff4dc'], [120, 508, '#ff9d8a'], [142, 500, '#ffd45c']]) { disco(c, x, y, 3.2, undefined, col); disco(c, x, y, 1.3, undefined, '#c4571a'); }
  }

  function cortile(c) {
    poli(c, [[238, 430], [446, 430], [458, 510], [226, 510]], '#7c6070'); c.save(); poli(c, [[241, 433], [443, 433], [454, 507], [230, 507]], '#b39aa0'); c.clip(); c.strokeStyle = '#98808a'; c.lineWidth = 1.4; c.beginPath(); for (const y of [444, 458, 475, 494]) { c.moveTo(220, y); c.lineTo(460, y); } for (let i = -7; i <= 7; i++) { c.moveTo(342 + i * 15, 430); c.lineTo(342 + i * 19, 510); } c.stroke(); c.restore();
    for (const x of [246, 438]) { rett(c, x - 3.5, 420, 7, 72, 2, NERO); rett(c, x - 2, 421.5, 4, 69, 1, '#9a6a4a'); rett(c, x - 9, 423, 18, 5, 1.5, NERO); rett(c, x - 7.6, 424.2, 15.2, 2.6, 1, '#b98058'); }
    for (const [x, y, col] of [[268, 502, '#d9a067'], [420, 503, '#7f9ec4']]) { poli(c, [[x - 16, y - 13], [x + 16, y - 13], [x + 12, y + 1.5], [x - 12, y + 1.5]], NERO); poli(c, [[x - 14.2, y - 11.4], [x + 14.2, y - 11.4], [x + 11, y], [x - 11, y]], col); disco(c, x - 5, y - 14, 7, 4.5, '#f4e1c0'); disco(c, x + 5, y - 13, 7, 4, '#e88f7e'); }
  }
  function bucato(c, t) { // le lenzuola al vento
    tratto(c, NERO, 1.6, () => { c.moveTo(246, 428); c.quadraticCurveTo(342, 440, 438, 428); }); const vento = (x) => Math.sin(t * 1.7 + x * 0.04) * 3.4;
    const telo = (x, w, h, base, riga, pois) => { const y = 433.5, giu = (q) => y + h + Math.sin(t * 1.7 + (x + q) * 0.07) * 2, bordo = (e) => { c.beginPath(); c.moveTo(x - e, y - e); c.lineTo(x + w + e, y - e); c.lineTo(x + w + e + vento(x + w), giu(w) + e); c.quadraticCurveTo(x + w / 2 + vento(x + w / 2), giu(w / 2) + 4 + e, x - e + vento(x), giu(0) + e); c.closePath(); };
      bordo(1.6); c.fillStyle = NERO; c.fill(); c.save(); bordo(0); c.fillStyle = base; c.fill(); c.clip(); c.fillStyle = riga; if (pois) for (let i = 0; i < 20; i++) { const q = (i % 4) * 15 + (Math.floor(i / 4) % 2) * 7 + 5; disco(c, x + q + vento(x) * 0.5, y + 7 + Math.floor(i / 4) * 11, 3, undefined, riga); } else for (let q = 5; q < h + 8; q += 11) c.fillRect(x - 6, y + q, w + 16, 5); c.restore(); for (const q of [5, w - 5]) rett(c, x + q - 1.5, y - 5, 3, 8, 1, '#f2d27c'); };
    telo(258, 58, 48, '#8f74ad', '#b79fd0', true); telo(324, 58, 44, '#6f8fc0', '#9db8dd', false);
    for (const [x, col] of [[392, '#e88f7e'], [406, '#f2c14a'], [420, '#7fbf9a']]) { c.save(); c.translate(x, 433); c.rotate(-vento(x) * 0.035); tratto(c, NERO, 9, () => { c.moveTo(0, 2); c.lineTo(0, 13); c.lineTo(4.5, 17); }); tratto(c, col, 6, () => { c.moveTo(0, 2); c.lineTo(0, 13); c.lineTo(4.5, 17); }); c.restore(); }
  }

  const vetro = (c, x, y, w, h, acceso) => { rett(c, x - 1.4, y - 1.4, w + 2.8, h + 2.8, 1, NERO); c.fillStyle = acceso ? '#ffd98a' : '#3b3d63'; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(42,26,28,.6)'; c.fillRect(x + w / 2 - 0.6, y, 1.2, h); c.fillRect(x, y + h * 0.45, w, 1.2); };
  function palazzo(c, x, y, w, giu, col, cima) { rett(c, x - 1.5, y - 1.5, w + 3, giu - y + 3, 1, NERO); c.fillStyle = col; c.fillRect(x, y, w, giu - y); rett(c, x - 4.5, y - 5, w + 9, 8, 1.5, NERO); rett(c, x - 3, y - 3.5, w + 6, 5, 1, cima); }
  function terrapieno(c) { // dove finisce il giardino comincia la città
    c.fillStyle = '#3a3358'; c.fillRect(-4, 560, 468, 110);
  }
  function vicolo(c) {
    const s = AMBIENTI[11].colori; c.fillStyle = '#262447'; c.fillRect(-4, 556, 190, 100); const g = c.createRadialGradient(92, 610, 2, 92, 610, 44); g.addColorStop(0, 'rgba(255,214,130,.55)'); g.addColorStop(1, 'rgba(255,214,130,0)'); c.fillStyle = g; c.fillRect(60, 560, 64, 96); vetro(c, 86, 566, 9, 13, true); poli(c, [[84, 618], [100, 618], [116, 660], [68, 660]], '#6f6a8e');
    const mattoni = (x, y, w, h) => { c.fillStyle = s.riga; for (let q = y + 8, r = 0; q < y + h - 4; q += 9, r++) for (let i = r % 2 ? 4 : 13; i < w - 8; i += 21) if ((i * 7 + r * 11) % 5 < 2) rett(c, x + i, q, 9, 4, 1, s.riga); };
    palazzo(c, -6, 540, 76, 656, s.muro, s.zoccolo); mattoni(-6, 540, 76, 116); palazzo(c, 114, 552, 62, 656, '#54507e', s.zoccolo); mattoni(114, 552, 62, 104);
    vetro(c, 8, 553, 15, 21, false); vetro(c, 42, 553, 15, 21, true); vetro(c, 124, 564, 14, 20, true); vetro(c, 152, 564, 14, 20, false);
    rett(c, 3, 590, 58, 66, 2, NERO); c.fillStyle = '#6d6fa6'; c.fillRect(5, 592, 54, 64); c.fillStyle = '#5a5c90'; for (let y = 598; y < 656; y += 6) c.fillRect(5, y, 54, 1.6); disco(c, 32, 628, 9, 7.5, '#9aa0d6'); for (const [dx, dy] of [[-11, -7], [-4, -13], [4, -13], [11, -7]]) disco(c, 32 + dx, 628 + dy, 3.6, 4.6, '#9aa0d6'); // la saracinesca con la zampa
    rett(c, 133, 606, 26, 50, 2, NERO); c.fillStyle = '#8a5a5c'; c.fillRect(134.6, 607.6, 22.8, 49); disco(c, 152, 634, 1.8, undefined, '#f2d27c'); const l = c.createRadialGradient(146, 602, 1, 146, 602, 26); l.addColorStop(0, 'rgba(255,226,150,.8)'); l.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = l; c.fillRect(120, 590, 52, 46); rett(c, 141, 597, 10, 5, 2, NERO);
    for (const [col, x, y, h, e] of [[NERO, 64, 634, 26, 1.5], ['#8d90b8', 64, 634, 26, 0]]) { poli(c, [[x - e, y - e], [x + 18 + e, y - e], [x + 16 + e, y + h + e], [x + 2 - e, y + h + e]], col); rett(c, x - 2 - e, y - 5 - e, 22 + 2 * e, 5 + 2 * e, 2, col); } c.fillStyle = '#6f729c'; for (const q of [68, 73, 78]) c.fillRect(q, 638, 1.6, 20);
    lampione(c, 101, 652, 0.85);
  }
  function strada(c) {
    const giu = 638; for (const [x, w, y, col, cima, pers, lampo] of [[184, 62, 546, '#5f8791', '#a9c3c8', '#38545f', 1], [246, 52, 560, '#a86f7e', '#d3a5ae', '#6b4456', 0], [298, 70, 538, '#8a9a6c', '#c0cba0', '#56643f', 2], [368, 46, 556, '#c99258', '#ecc48f', '#7c5434', 1], [414, 54, 544, '#7f78a8', '#b4aed4', '#4e4873', 0]]) {
      palazzo(c, x, y, w, giu, col, cima); const n = w > 60 ? 3 : 2, passo = w / n; for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const wx = x + passo * (i + 0.5) - 5, wy = y + 11 + r * 25; c.fillStyle = pers; c.fillRect(wx - 5, wy - 1, 4, 17); c.fillRect(wx + 11, wy - 1, 4, 17); vetro(c, wx, wy, 10, 15, (i + r * 2 + lampo) % 3 === 0); }
      c.fillStyle = cima; c.fillRect(x, 604, w, 3); rett(c, x + 6, 612, w - 12, giu - 612, [7, 7, 0, 0], NERO); c.fillStyle = '#4a3a52'; rett(c, x + 7.5, 613.5, w - 15, giu - 613, [6, 6, 0, 0], lampo ? '#ffcf86' : '#4a3a52');
      if (lampo) { const t = lampo === 1 ? '#e2624f' : '#4f9a8a', q = (w - 8) / 6; for (let i = 0; i < 6; i++) poli(c, [[x + 4 + i * q, 611], [x + 4 + (i + 1) * q, 611], [x + 4 + (i + 1) * q, 620], [x + 4 + i * q, 620]], i % 2 ? '#fff4dc' : t); c.strokeStyle = NERO; c.lineWidth = 1.5; c.strokeRect(x + 4, 611, w - 8, 9); }
    }
  }
  function selciato(c) { // marciapiede, strada con le strisce e la scala della metropolitana
    c.fillStyle = '#a9a3b4'; c.fillRect(-4, 638, 468, 9); c.fillStyle = NERO; c.fillRect(-4, 646, 468, 2); c.fillStyle = '#555a70'; c.fillRect(-4, 648, 468, 26); c.fillStyle = '#e9e2d4'; for (let x = 250; x < 310; x += 12) poli(c, [[x, 650], [x + 7, 650], [x + 4, 672], [x - 5, 672]], '#e9e2d4'); for (const x of [10, 52, 94, 136, 178, 340, 382, 424]) rett(c, x, 659, 22, 3, 1.5, '#c9c4b8');
    c.fillStyle = '#4f4a70'; c.fillRect(-4, 638, 184, 9); for (let x = 0; x < 180; x += 15) { c.fillStyle = '#6a6692'; c.fillRect(x, 639, 13, 6); } lampione(c, 215, 642, 0.95); lampione(c, 410, 642, 0.95);
    rett(c, 318, 616, 24, 24, 4, NERO); rett(c, 319.6, 617.6, 20.8, 20.8, 3, '#d9473f'); c.font = '17px "Lilita One", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff4dc'; c.fillText('M', 330, 634); rett(c, 328, 640, 4, 8, 0, NERO);
  }

  const TUNNEL = { x: 12, y: 690, w: 436, h: 58 };
  function galleria(c) { // la terra, in spaccato, con la stazione dentro
    const { x, y, w, h } = TUNNEL; c.fillStyle = '#5b3c40'; c.fillRect(-4, 674, 468, 90); c.fillStyle = '#6d4a4a'; c.fillRect(-4, 674, 468, 4); for (const [px, py, r] of [[30, 682, 4], [120, 684, 3], [205, 683, 4], [392, 683, 4], [448, 690, 4], [5, 722, 4], [452, 740, 3], [80, 755, 3], [240, 756, 3], [350, 755, 4]]) disco(c, px, py, r, r * 0.7, '#7d5855');
    rett(c, x - 3, y - 3, w + 6, h + 6, 15, NERO); rett(c, x - 1, y - 1, w + 2, h + 2, 13, '#8f7c74'); c.save(); c.beginPath(); c.roundRect(x + 2, y + 2, w - 4, h - 4, 11); c.clip();
    const s = AMBIENTI[13].colori; c.fillStyle = '#b8a590'; c.fillRect(x, y, w, h); c.fillStyle = s.muro; for (let q = y + 6; q < y + h; q += 7) c.fillRect(x, q, w, 1.2); for (let q = x; q < x + w; q += 7) c.fillRect(q, y, 1.2, h);
    for (let q = x + 40; q < x + w; q += 90) { rett(c, q - 15, y + 3, 30, 4, 2, '#fff3cf'); poli(c, [[q - 15, y + 7], [q + 15, y + 7], [q + 30, y + h], [q - 30, y + h]], 'rgba(255,240,200,.28)'); }
    c.fillStyle = '#b04e44'; c.fillRect(x, y + 14, w, 12); c.font = '10.5px "Lilita One", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff4dc'; for (const q of [70, 230, 390]) c.fillText('GATTAIOLA', q, y + 23.8);
    c.fillStyle = '#6c5c55'; c.fillRect(x, y + h - 9, w, 12); c.fillStyle = '#f2c14a'; c.fillRect(x, y + h - 9, w, 1.8); c.restore();
  }
  function treno(c, t) { // passa, si ferma un po' e riparte
    const { x, y, w, h } = TUNNEL, q = (t / 12) % 1, su = (v) => 1 - (1 - v) ** 3, px = q < 0.3 ? -260 + 360 * su(q / 0.3) : q < 0.6 ? 100 : q < 0.9 ? 100 + 400 * ((q - 0.6) / 0.3) ** 3 : 999; if (px > 900) return;
    c.save(); c.beginPath(); c.roundRect(x + 2, y + 2, w - 4, h - 4, 11); c.clip(); c.translate(px, y + 20);
    for (const [e, col] of [[1.6, NERO], [0, '#4f8f8a']]) rett(c, -e, -e, 250 + 2 * e, 30 + 2 * e, [4, 15, 6, 4], col); c.save(); c.beginPath(); c.roundRect(0, 0, 250, 30, [4, 15, 6, 4]); c.clip(); c.fillStyle = '#7fbab2'; c.fillRect(0, 0, 250, 3.5); c.fillStyle = '#e8dfc0'; c.fillRect(0, 19, 250, 3); c.fillStyle = '#35645f'; c.fillRect(0, 26, 250, 5); c.fillRect(120, 0, 7, 30); c.restore();
    for (const wx of [8, 52, 88, 133, 169, 206]) { const porta = wx === 52 || wx === 169; rett(c, wx, 5, porta ? 24 : 26, porta ? 22 : 12, 2.5, NERO); rett(c, wx + 1.3, 6.3, porta ? 21.4 : 23.4, porta ? 19.4 : 9.4, 1.8, porta ? '#3f7a75' : '#ffe7a8'); if (porta) { c.fillStyle = NERO; c.fillRect(wx + 11.4, 6, 1.2, 20); } } disco(c, 244, 22, 3.4, undefined, '#ffe9a3'); c.restore();
  }

  Object.assign(D, { MAPPA, sfondo, prato, collina, parco, davantiParco, giostra, giardino, cortile, bucato, terrapieno, vicolo, strada, selciato, galleria, treno });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
