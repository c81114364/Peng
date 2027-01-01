/* Peng: le immagini con cui finisce la storia, grandi quanto il campo: libero all'alba, davanti alla porta di casa, o portato via sul furgone. Quando si vedono, e le scritte, in coda.js. */
(function (L, D) {
  'use strict';
  const { GRATTA, ZAMPATA } = L;
  const { W, H, NERO, TAU, tela, disco, rett, poli, tratto, gatto } = D;

  // Quello che in un'immagine sta fermo si disegna una volta sola, ai pixel del momento, e poi si copia.
  const strati = new Map();
  function strato(c, nome, disegna) {
    const k = c.getTransform().a; let s = strati.get(nome); if (!s || s.k !== k) { s = { k, foglio: tela(W * k, H * k) }; const f = s.foglio.getContext('2d'); f.scale(k, k); disegna(f); strati.set(nome, s); }
    c.drawImage(s.foglio, 0, 0, W, H);
  }
  const uccello = (c, x, y, k, ala) => tratto(c, '#6d4a5c', 2.6 * k, () => { c.moveTo(x - 12 * k, y - ala * k); c.quadraticCurveTo(x - 4 * k, y - 5 * k, x, y); c.quadraticCurveTo(x + 4 * k, y - 5 * k, x + 12 * k, y - ala * k); });
  const nuvola = (c, x, y, k, col) => { for (const [a, b, r, q] of [[-34, 4, 24, 8], [-8, -3, 28, 12], [22, 2, 26, 9], [44, 6, 16, 5]]) disco(c, x + a * k, y + b * k, r * k, q * k, col); };
  function onda(c, y, punti, col) { c.fillStyle = col; c.beginPath(); c.moveTo(-10, H); c.lineTo(-10, y + punti[0]); const l = (W + 20) / (punti.length - 1); for (let i = 1; i < punti.length; i++) { const x = -10 + i * l; c.bezierCurveTo(x - l / 2, y + punti[i - 1], x - l / 2, y + punti[i], x, y + punti[i]); } c.lineTo(W + 10, H); c.fill(); }

  // L'altezza del colle in primo piano, per camminarci sopra: la stessa curva che disegna onda.
  const COLLE = [40, 6, -16, -6, 20, 44];
  function suolo(x) {
    const l = (W + 20) / (COLLE.length - 1), q = Math.max(0, Math.min(COLLE.length - 1.001, (x + 10) / l)), i = Math.floor(q); let a = 0, b = 1;
    for (let k = 0; k < 14; k++) { const u = (a + b) / 2; if (1.5 * u - 1.5 * u * u + u ** 3 < q - i) a = u; else b = u; } return 537 + COLLE[i] + (COLLE[i + 1] - COLLE[i]) * a * a * (3 - 2 * a);
  }
  function colline(c) {
    onda(c, 330, [6, -26, 4, -34, -4, -22], '#c3adc4'); onda(c, 356, [0, -16, 6, -20, 2, -12], '#a8b49a'); onda(c, 386, [-8, 8, -12, 4, -14, 0], '#9dbf7c');
    poli(c, [[196, 560], [330, 560], [262, 452], [284, 424], [262, 400], [268, 386], [263, 386], [252, 400], [268, 424], [236, 452]], '#f0d9ac'); // la strada va dritta verso il sole
    for (const [x, y, k] of [[60, 402, 1.2], [84, 408, 0.9], [392, 398, 1.1], [418, 404, 1.4], [150, 396, 0.7]]) { c.fillStyle = '#5b7f52'; c.fillRect(x - 1.5 * k, y - 10 * k, 3 * k, 12 * k); disco(c, x, y - 19 * k, 10 * k, 13 * k, '#5f9457'); disco(c, x - 3 * k, y - 22 * k, 5 * k, 7 * k, '#82b56c'); }
    // il colle in primo piano
    onda(c, 530, COLLE, '#4f8a48'); onda(c, 537, COLLE, '#64a354');
  }
  // L'alba dalla cima di una collina, e davanti la strada. Il gatto è di spalle oppure, se torna (secondi da quando si è mosso), cammina verso sinistra.
  const CAMMINA = { da: 176, v: 34, aspetta: 0.8 };
  const doveTorna = (torna) => CAMMINA.da - CAMMINA.v * Math.max(0, torna - CAMMINA.aspetta);
  function liberta(c, t, torna = null) {
    const g = c.createLinearGradient(0, 0, 0, 400); for (const [q, col] of [[0, '#5f9ade'], [0.45, '#f3bfa6'], [0.8, '#ffe0a0'], [1, '#fff1c8']]) g.addColorStop(q, col); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const sx = 268, sy = 318 - Math.min(1, t / 6) * 34; c.save(); c.translate(sx, sy); c.rotate(t * 0.03); c.fillStyle = 'rgba(255,250,215,.26)'; for (let i = 0; i < 14; i++) { const a = i * TAU / 14; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 560, a, a + TAU / 34); c.fill(); } c.restore();
    for (const [r, a] of [[120, 0.22], [86, 0.35]]) disco(c, sx, sy, r, r, `rgba(255,248,205,${a})`); disco(c, sx, sy, 58, 58, '#fffae0');
    for (const [x, y, k, v] of [[80, 150, 1.1, 5], [330, 96, 0.9, 3.4], [420, 214, 0.8, 4.4], [170, 236, 0.7, 2.6]]) nuvola(c, (x + t * v) % (W + 140) - 30, y, k, 'rgba(255,246,236,.72)');
    strato(c, 'colline', colline);
    const va = t * 0.045; for (const [dx, dy, k, f] of [[0, 0, 1.1, 0], [-34, 17, 0.9, 1], [-42, -14, 0.85, 2.2], [-74, 6, 0.75, 3]]) uccello(c, 120 + va * 330 + dx, 236 - va * 150 + dy, k, 7 + 5 * Math.sin(t * 7 + f));
    for (let i = 0; i < 44; i++) { const x = (i * 47) % (W + 10), y = 560 + (i * 37) % 76, v = Math.sin(t * 1.8 + x * 0.03) * 3; tratto(c, i % 3 ? '#548f47' : '#8cc46c', 2.4, () => { c.moveTo(x, y); c.quadraticCurveTo(x + v * 0.3, y - 8, x + v, y - 14 - i % 4); }); }
    for (let i = 0; i < 13; i++) { const x = 18 + (i * 83) % 430, y = 566 + (i * 29) % 62, v = Math.sin(t * 1.8 + x * 0.03) * 2; tratto(c, '#3f7a3c', 1.8, () => { c.moveTo(x, y + 9); c.lineTo(x + v, y); }); for (let k = 0; k < 5; k++) disco(c, x + v + Math.cos(k * TAU / 5) * 3.6, y + Math.sin(k * TAU / 5) * 3.6, 2.7, undefined, ['#fff6e6', '#f6a9a0', '#ffd972'][i % 3]); disco(c, x + v, y, 2.3, undefined, '#e59a2e'); }
    const cammina = torna !== null, gx = cammina ? doveTorna(torna) : CAMMINA.da, gy = cammina ? suolo(gx) + 7 : 530;
    disco(c, gx, gy - 3, cammina ? 70 : 62, 8, 'rgba(25,60,30,.35)'); c.save(); c.translate(gx, gy); c.scale(2.7, 2.7); gatto(c, { dir: cammina ? -1 : 1, t, moto: cammina ? 1 : 0, passo: cammina ? Math.max(0, torna - CAMMINA.aspetta) * 4.2 : 0, inGioco: true }); c.restore();
    const fx = 300 + Math.sin(t * 0.9) * 46, fy = 452 + Math.sin(t * 2.1) * 16, ali = Math.abs(Math.sin(t * 11)); const a = 0.3 + ali * 0.7; c.save(); c.translate(fx, fy); c.rotate(0.3); for (const d of [-1, 1]) for (const [y, rx, ry, col] of [[5, 5.5, 5, '#f08a3c'], [-4, 8, 8.5, '#ffb347']]) { disco(c, d * rx * a, y, rx * a + 1.6, ry + 1.6, NERO); disco(c, d * rx * a, y, rx * a, ry, col); } tratto(c, NERO, 3, () => { c.moveTo(0, -8); c.lineTo(0, 8); }); c.restore(); // una farfalla
  }

  // Di notte, visto da dietro: il furgone dell'accalappiagatti si allontana, e Peng guarda fuori dalle sbarre.
  function furgone(c, t) {
    const su = Math.sin(t * 9) * 1.3 + Math.sin(t * 3.1) * 1.2, g = c.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, '#1c2150'); g.addColorStop(1, '#5d4a80'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) disco(c, (i * i * 53 + i * 211) % W, 6 + (i * i * 31 + i * 67) % 250, i % 6 ? 1 : 1.8, undefined, `rgba(255,248,225,${0.35 + (i % 4) * 0.15})`);
    disco(c, 84, 74, 25, undefined, '#f6edcf'); disco(c, 74, 68, 23, undefined, '#252a5a');
    poli(c, [[0, 300], [70, 262], [150, 292], [240, 250], [330, 288], [400, 258], [W, 284], [W, 400], [0, 400]], '#3a3763'); c.fillStyle = '#29304a'; c.fillRect(0, 312, W, H);
    poli(c, [[206, 312], [254, 312], [620, H], [-160, H]], '#3b3a55'); // la strada, che corre via
    for (let i = 0; i < 7; i++) { const q = ((i + t * 0.9) % 7) / 7, a = q * q, b = Math.min(1, a + 0.05 + a * 0.12), y = (k) => 312 + (H - 312) * k; poli(c, [[230 - 1 - 9 * a, y(a)], [230 + 1 + 9 * a, y(a)], [230 + 1 + 10 * b, y(b)], [230 - 1 - 10 * b, y(b)]], '#c9bfa8'); }
    for (let i = 0; i < 4; i++) for (const d of [-1, 1]) { const q = 1 - ((i + t * 0.45 + (d > 0 ? 0.5 : 0)) % 4) / 4, a = q * q, x = 230 + d * (36 + 420 * a), y = 312 + 330 * a, k = 0.16 + a * 1.9; c.globalAlpha = Math.min(1, (1 - q) * 6, q * 8); rett(c, x - 3 * k, y - 190 * k, 6 * k, 190 * k, 2 * k, '#1e2138'); rett(c, d > 0 ? x - 44 * k : x, y - 192 * k, 44 * k, 6 * k, 3 * k, '#1e2138'); disco(c, x - d * 42 * k, y - 184 * k, 26 * k, undefined, 'rgba(255,217,138,.2)'); disco(c, x - d * 42 * k, y - 184 * k, 8 * k, undefined, '#ffe2a0'); } c.globalAlpha = 1;
    // il furgone
    c.save(); c.translate(230, 322 + su); disco(c, 0, 232 - su, 150, 13, 'rgba(10,8,24,.5)');
    for (const d of [-1, 1]) rett(c, d * 96 - 21, 184, 42, 46, 8, '#15121f');
    rett(c, -138, -104, 276, 306, 24, NERO); rett(c, -134, -100, 268, 298, 21, '#7f8f86'); rett(c, -134, -100, 268, 40, [21, 21, 0, 0], '#93a399'); c.fillStyle = 'rgba(30,20,50,.16)'; c.fillRect(-134, 150, 268, 30);
    rett(c, -92, -119, 184, 25, 6, NERO); rett(c, -89, -116, 178, 19, 4, '#e9dcc0'); c.font = '15px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#6b2f2c'; c.fillText('ACCALAPPIAGATTI', 0, -106);
    // la finestra con le sbarre: dentro, lui
    rett(c, -86, -70, 172, 142, 12, NERO); rett(c, -81, -65, 162, 132, 8, '#231c33'); c.save(); rett(c, -81, -65, 162, 132, 8); c.clip();
    const luce = c.createRadialGradient(0, 0, 10, 0, 0, 110); luce.addColorStop(0, 'rgba(255,214,140,.3)'); luce.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = luce; c.fillRect(-90, -70, 180, 150);
    c.save(); c.translate(-4, 122 + Math.sin(t * 1.4) * 1.5); c.scale(3.1, 3.1); gatto(c, { dir: 1, t: t * 0.8, moto: 0 }); c.restore(); c.restore();
    for (let x = -54; x <= 54; x += 27) { tratto(c, NERO, 9, () => { c.moveTo(x, -66); c.lineTo(x, 68); }); tratto(c, '#a9b3bd', 5, () => { c.moveTo(x, -64); c.lineTo(x, 66); }); }
    for (const y of [-68, 70]) { tratto(c, NERO, 10, () => { c.moveTo(-82, y); c.lineTo(82, y); }); tratto(c, '#8d98a4', 5.6, () => { c.moveTo(-82, y); c.lineTo(82, y); }); }
    tratto(c, 'rgba(42,26,28,.55)', 2.4, () => { c.moveTo(0, 78); c.lineTo(0, 196); }); rett(c, 8, 112, 9, 24, 3, NERO); // le due porte e la maniglia
    for (const d of [-1, 1]) { rett(c, d * 112 - 13, 92, 26, 48, 6, NERO); rett(c, d * 112 - 10, 95, 20, 42, 4, '#e0493c'); disco(c, d * 112, 110, 24, 30, 'rgba(255,90,70,.18)'); c.fillStyle = '#ffb08a'; c.fillRect(d * 112 - 7, 99, 6, 14); }
    rett(c, -36, 152, 72, 24, 4, NERO); rett(c, -33, 155, 66, 18, 2, '#f2ead8'); c.fillStyle = NERO; c.font = '14px "Lilita One", sans-serif'; c.fillText('MIAO', 0, 165);
    rett(c, -146, 190, 292, 19, 8, NERO); rett(c, -142, 193.5, 284, 12, 5, '#a9b3bd'); c.restore();
  }

  // Di mattina, la porta di casa vista da fuori: la stessa della mappa (mappa/casa.js), con lo stesso intonaco. Peng la graffia per farsi aprire, sempre da capo (GRATTA, in regole/finale.js).
  const MURO = ['#dda274', '#efc79c', '#c08059'], CORNICE = '#f4e1c0', LEGNO = ['#a04a2c', '#7f3721', '#b35a37', '#6e2d1c'], PORTA = 230, SOGLIA = 578, GATTO = 2.35; // PORTA = il suo centro
  const arco = (c, m, w, su, e) => { c.beginPath(); c.moveTo(m - w / 2 - e, 566); c.lineTo(m - w / 2 - e, su + w / 2); c.arc(m, su + w / 2, w / 2 + e, Math.PI, 0); c.lineTo(m + w / 2 + e, 566); c.closePath(); };
  function vaso(c, x, y, k, fiori) {
    c.save(); c.translate(x, y); c.scale(k, k); disco(c, 0, 0, 34, 6, 'rgba(60,24,30,.3)');
    const PALLE = [[0, -92, 26], [-20, -76, 20], [20, -76, 20], [0, -66, 24]]; for (const [e, col] of [[3, NERO], [0, '#4f8f57']]) for (const [a, b, r] of PALLE) disco(c, a, b, r + e, undefined, col);
    for (let i = 0; i < 26; i++) { const a = -36 + (i * 23) % 73, b = -114 + (i * 17) % 52; if (PALLE.some(([x1, y1, r]) => Math.hypot(a - x1, b - y1) < r - 5)) disco(c, a, b, 4.4, 2.8, '#79b56a'); }
    if (fiori) for (const [a, b, i] of [[-24, -84, 0], [-8, -104, 1], [14, -98, 2], [26, -76, 0], [-10, -74, 2], [10, -70, 1]]) { for (let j = 0; j < 5; j++) disco(c, a + Math.cos(j * TAU / 5) * 4.4, b + Math.sin(j * TAU / 5) * 4.4, 3.4, undefined, ['#fff6e6', '#f6a9a0', '#ffd972'][i]); disco(c, a, b, 2.8, undefined, '#e59a2e'); }
    poli(c, [[-27, -50], [27, -50], [20, 2], [-20, 2]], NERO); poli(c, [[-23.5, -47], [23.5, -47], [17.6, -1], [-17.6, -1]], '#c96f4a'); poli(c, [[8, -47], [23.5, -47], [17.6, -1], [6, -1]], '#a9573a'); rett(c, -31, -58, 62, 15, 3, NERO); rett(c, -28, -55, 56, 9, 2, '#dd8a62'); c.restore();
  }
  // Le tre righe che lascia una zampata, da un capo all'altro: q = da 0 a 1, quanto è scesa.
  const righe = (c, x, y, l, q, a) => { for (const [col, lw, dx] of [[`rgba(74,28,18,${a})`, 4.6, 0.8], [`rgba(240,190,140,${a})`, 2.8, 0]]) tratto(c, col, lw, () => { for (const k of [-1, 0, 1]) { c.moveTo(x + k * 9 + dx, y + Math.abs(k) * 5); c.lineTo(x + k * 9 + dx - 2, y + Math.abs(k) * 5 + l * q); } }); };
  function facciata(c) {
    const m = PORTA, w = 176, su = 232;
    c.fillStyle = MURO[0]; c.fillRect(0, 0, W, H); const g = c.createLinearGradient(0, 0, W, 420); g.addColorStop(0, 'rgba(255,238,196,.42)'); g.addColorStop(0.55, 'rgba(255,226,180,.08)'); g.addColorStop(1, 'rgba(110,50,60,.2)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (const [x, y, n] of [[18, 250, 3], [392, 214, 3], [404, 420, 2], [6, 400, 2]]) for (let r = 0; r < n; r++) for (let i = 0; i < 2 - r % 2; i++) { rett(c, x + i * 30 + (r % 2) * 15, y + r * 15, 27, 12, 2, MURO[2]); rett(c, x + i * 30 + (r % 2) * 15, y + r * 15, 27, 4, 2, 'rgba(239,199,156,.4)'); } // mattoni dove manca l'intonaco
    c.fillStyle = MURO[2]; c.fillRect(0, 530, W, 46); c.fillStyle = 'rgba(255,240,210,.22)'; c.fillRect(0, 530, W, 3);
    poli(c, [[0, 0], [150, 0], [W, 470], [W, H], [330, H], [0, 210]], 'rgba(255,240,200,.13)'); // il sole del mattino
    // la lampada, spenta: è giorno
    rett(c, 40, 284, 13, 36, 4, NERO); tratto(c, NERO, 5, () => { c.moveTo(48, 308); c.quadraticCurveTo(54, 280, 78, 280); c.lineTo(78, 288); }); poli(c, [[58, 300], [78, 283], [98, 300]], NERO); poli(c, [[62, 298], [94, 298], [88, 334], [68, 334]], NERO); poli(c, [[66.5, 302], [89.5, 302], [85, 330], [71, 330]], '#f3e7c4'); c.fillStyle = NERO; c.fillRect(76.8, 302, 2.4, 28); rett(c, 66, 332, 24, 6, 2, NERO);
    // la porta
    arco(c, m, w, su, 19); c.fillStyle = NERO; c.fill(); arco(c, m, w, su, 15.5); c.fillStyle = CORNICE; c.fill(); arco(c, m, w, su, 3); c.fillStyle = NERO; c.fill(); arco(c, m, w, su, 0); c.fillStyle = LEGNO[0]; c.fill();
    c.save(); arco(c, m, w, su, 0); c.clip(); const vetro = c.createLinearGradient(0, su, 0, su + 88); vetro.addColorStop(0, '#8fb4cf'); vetro.addColorStop(1, '#4c5f86'); c.fillStyle = vetro; c.fillRect(m - 90, su, 180, 90); poli(c, [[m - 70, su + 90], [m - 20, su], [m + 8, su], [m - 42, su + 90]], 'rgba(255,255,255,.22)');
    tratto(c, LEGNO[3], 7, () => { for (const a of [0.2, 0.4, 0.6, 0.8]) { c.moveTo(m, su + 90); c.lineTo(m + Math.cos(Math.PI * (1 + a)) * 120, su + 90 + Math.sin(Math.PI * (1 + a)) * 120); } }); c.beginPath(); c.arc(m, su + 90, 26, Math.PI, 0); c.fillStyle = LEGNO[3]; c.fill(); rett(c, m - 90, su + 84, 180, 11, 0, LEGNO[3]);
    for (const d of [-1, 1]) for (const [y, h] of [[346, 84], [446, 98]]) { rett(c, m + d * 43 - 33, y, 66, h, 5, LEGNO[1]); rett(c, m + d * 43 - 28, y + 6, 61, h - 6, 4, LEGNO[2]); rett(c, m + d * 43 - 20, y + 15, 42, h - 26, 3, LEGNO[0]); }
    tratto(c, LEGNO[3], 3, () => { c.moveTo(m, 326); c.lineTo(m, 566); }); poli(c, [[m + 30, su], [m + 88, su], [m + 88, 566], [m + 62, 566]], 'rgba(50,16,40,.12)');
    for (const [x, y, l, a] of [[172, 470, 40, 0.55], [292, 462, 46, 0.5], [205, 500, 34, 0.4], [262, 496, 40, 0.45]]) righe(c, x, y, l, 1, a); // non è la prima volta
    c.restore();
    disco(c, m + 13, 438, 7.5, undefined, NERO); disco(c, m + 13, 438, 5.4, undefined, '#f2d27c'); disco(c, m + 11.6, 436.4, 1.8, undefined, '#fff6d8'); rett(c, m - 34, 332, 68, 9, 2, NERO); rett(c, m - 31, 334.5, 62, 4, 1, '#d3ad62'); // pomello e buca delle lettere
    // gradino, zerbino e sentiero
    c.fillStyle = '#b9a48c'; c.fillRect(0, 576, W, H); c.fillStyle = '#a28c78'; for (let r = 0; r < 4; r++) for (let x = -40 + (r % 2) * 38; x < W; x += 76) { rett(c, x, 578 + r * 17, 73, 14, 4, r % 2 ? '#c8b59c' : '#c1ac92'); }
    rett(c, 96, 563, 268, 31, 4, NERO); rett(c, 99, 566, 262, 25, 3, '#d8cbb8'); c.fillStyle = '#b5a48f'; c.fillRect(99, 584, 262, 7); poli(c, [[150, 569], [310, 569], [322, 582], [138, 582]], '#8d5a3c'); tratto(c, '#b98157', 1.6, () => { for (let x = 152; x < 312; x += 9) { c.moveTo(x, 571); c.lineTo(x + (x - 230) * 0.06, 580); } });
    vaso(c, 52, 606, 1.02, false); vaso(c, 412, 604, 0.94, true);
    for (const [x, y] of [[344, 612]]) { disco(c, x, y + 6, 27, 6, 'rgba(60,24,30,.3)'); poli(c, [[x - 21, y - 9], [x + 21, y - 9], [x + 26, y + 9], [x - 26, y + 9]], NERO); poli(c, [[x - 18.5, y - 6], [x + 18.5, y - 6], [x + 22.5, y + 6], [x - 22.5, y + 6]], '#4f8ec6'); disco(c, x, y - 8, 21.5, 5.6, NERO); disco(c, x, y - 8, 18.5, 3.6, '#2f5f8c'); } // la ciotola, vuota
  }
  function porta(c, t) {
    const m = PORTA, ora = t % GRATTA.giro; strato(c, 'facciata', facciata);
    // le zampate di questo giro: compaiono col gesto e verso la fine svaniscono
    const resta = Math.max(0, Math.min(1, (GRATTA.giro - 0.15 - ora) / 0.9)); let sparo = 0, mancina = false;
    GRATTA.zampate.forEach((z, i) => {
      const u = (ora - z) / GRATTA.dura, sinistra = i % 2 === 1, x = m + (sinistra ? -1 : 1) * (52 + (i * 7) % 11 - 5), y = 442 + (i * 11) % 23; if (u < 0) return;
      if (u < 1) { sparo = ZAMPATA * (1 - u) || 1e-6; mancina = sinistra; } righe(c, x, y, 46, Math.max(0, Math.min(1, (u - 0.2) / 0.42)), resta);
    });
    // i riccioli di legno che saltano via
    GRATTA.zampate.forEach((z, i) => { const u = ora - z - 0.12; if (u < 0 || u > 0.75) return; for (let j = 0; j < 4; j++) { const d = i % 2 ? -1 : 1, x = m + d * 54 + (j * 17 % 22 - 9) + (j % 2 ? 46 : -30) * u, y = 470 - 60 * u + 330 * u * u + j * 4; c.save(); c.translate(x, y); c.rotate(u * 9 + j); c.globalAlpha = Math.min(1, (0.75 - u) * 4); const r = () => { c.moveTo(-4, 0); c.quadraticCurveTo(0, -5, 4, 0); }; tratto(c, NERO, 4.4, r); tratto(c, '#f0c08e', 2.4, r); c.restore(); } });
    disco(c, m, SOGLIA, 46, 7, 'rgba(40,16,24,.35)'); c.save(); c.translate(m, SOGLIA + 1); c.scale(GATTO, GATTO); gatto(c, { dir: 1, t, moto: 0, passo: 0, sparo, mancina, inGioco: true }); c.restore();
  }

  Object.assign(D, { liberta, furgone, porta, doveTorna });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
