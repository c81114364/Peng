/* Peng: le due scene con cui finisce la storia, grandi quanto il campo: Peng libero all'alba, o portato via sul furgone. */
(function (L, D) {
  'use strict';
  const { W, H, NERO, TAU, tela, disco, rett, poli, tratto, gatto } = D;

  const uccello = (c, x, y, k, ala) => tratto(c, '#6d4a5c', 2.6 * k, () => { c.moveTo(x - 12 * k, y - ala * k); c.quadraticCurveTo(x - 4 * k, y - 5 * k, x, y); c.quadraticCurveTo(x + 4 * k, y - 5 * k, x + 12 * k, y - ala * k); });
  const nuvola = (c, x, y, k, col) => { for (const [a, b, r, q] of [[-34, 4, 24, 8], [-8, -3, 28, 12], [22, 2, 26, 9], [44, 6, 16, 5]]) disco(c, x + a * k, y + b * k, r * k, q * k, col); };
  function onda(c, y, punti, col) { c.fillStyle = col; c.beginPath(); c.moveTo(-10, H); c.lineTo(-10, y + punti[0]); const l = (W + 20) / (punti.length - 1); for (let i = 1; i < punti.length; i++) { const x = -10 + i * l; c.bezierCurveTo(x - l / 2, y + punti[i - 1], x - l / 2, y + punti[i], x, y + punti[i]); } c.lineTo(W + 10, H); c.fill(); }

  // L'alba dalla cima di una collina: il gatto di spalle, e davanti la strada.
  function liberta(c, t) {
    const g = c.createLinearGradient(0, 0, 0, 400); for (const [q, col] of [[0, '#5f9ade'], [0.45, '#f3bfa6'], [0.8, '#ffe0a0'], [1, '#fff1c8']]) g.addColorStop(q, col); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const sx = 268, sy = 318 - Math.min(1, t / 6) * 34; c.save(); c.translate(sx, sy); c.rotate(t * 0.03); c.fillStyle = 'rgba(255,250,215,.26)'; for (let i = 0; i < 14; i++) { const a = i * TAU / 14; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 560, a, a + TAU / 34); c.fill(); } c.restore();
    for (const [r, a] of [[120, 0.22], [86, 0.35]]) disco(c, sx, sy, r, r, `rgba(255,248,205,${a})`); disco(c, sx, sy, 58, 58, '#fffae0');
    for (const [x, y, k, v] of [[80, 150, 1.1, 5], [330, 96, 0.9, 3.4], [420, 214, 0.8, 4.4], [170, 236, 0.7, 2.6]]) nuvola(c, (x + t * v) % (W + 140) - 30, y, k, 'rgba(255,246,236,.72)');
    onda(c, 330, [6, -26, 4, -34, -4, -22], '#c3adc4'); onda(c, 356, [0, -16, 6, -20, 2, -12], '#a8b49a'); onda(c, 386, [-8, 8, -12, 4, -14, 0], '#9dbf7c');
    poli(c, [[196, 560], [330, 560], [262, 452], [284, 424], [262, 400], [268, 386], [263, 386], [252, 400], [268, 424], [236, 452]], '#f0d9ac'); // la strada va dritta verso il sole
    for (const [x, y, k] of [[60, 402, 1.2], [84, 408, 0.9], [392, 398, 1.1], [418, 404, 1.4], [150, 396, 0.7]]) { c.fillStyle = '#5b7f52'; c.fillRect(x - 1.5 * k, y - 10 * k, 3 * k, 12 * k); disco(c, x, y - 19 * k, 10 * k, 13 * k, '#5f9457'); disco(c, x - 3 * k, y - 22 * k, 5 * k, 7 * k, '#82b56c'); }
    const va = t * 0.045; for (const [dx, dy, k, f] of [[0, 0, 1.1, 0], [-34, 17, 0.9, 1], [-42, -14, 0.85, 2.2], [-74, 6, 0.75, 3]]) uccello(c, 120 + va * 330 + dx, 236 - va * 150 + dy, k, 7 + 5 * Math.sin(t * 7 + f));
    // il colle in primo piano
    onda(c, 530, [40, 6, -16, -6, 20, 44], '#4f8a48'); onda(c, 537, [40, 6, -16, -6, 20, 44], '#64a354');
    for (let i = 0; i < 44; i++) { const x = (i * 47) % (W + 10), y = 560 + (i * 37) % 76, v = Math.sin(t * 1.8 + x * 0.03) * 3; tratto(c, i % 3 ? '#548f47' : '#8cc46c', 2.4, () => { c.moveTo(x, y); c.quadraticCurveTo(x + v * 0.3, y - 8, x + v, y - 14 - i % 4); }); }
    for (let i = 0; i < 13; i++) { const x = 18 + (i * 83) % 430, y = 566 + (i * 29) % 62, v = Math.sin(t * 1.8 + x * 0.03) * 2; tratto(c, '#3f7a3c', 1.8, () => { c.moveTo(x, y + 9); c.lineTo(x + v, y); }); for (let k = 0; k < 5; k++) disco(c, x + v + Math.cos(k * TAU / 5) * 3.6, y + Math.sin(k * TAU / 5) * 3.6, 2.7, undefined, ['#fff6e6', '#f6a9a0', '#ffd972'][i % 3]); disco(c, x + v, y, 2.3, undefined, '#e59a2e'); }
    disco(c, 176, 527, 62, 8, 'rgba(25,60,30,.35)'); c.save(); c.translate(176, 530); c.scale(2.7, 2.7); gatto(c, { dir: 1, t, moto: 0, passo: 0, inGioco: true }); c.restore();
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

  // Quale scena si vede, e quanto: sfuma sopra il campo. null = nessuna.
  const SFUMA = 0.9, FINALI = { libero: liberta, vittoria: liberta, furgone, finita: furgone };
  const quantoFinale = (st) => (!st.rete || !FINALI[st.fase] ? 0 : ['libero', 'furgone'].includes(st.fase) ? Math.min(1, st.tFase / SFUMA) : 1);
  let foglio = null; // mentre sfuma si disegna a parte, e poi tutta insieme: k = pixel per unità
  function finaleVisto(c, st, quanto, t, k) {
    if (quanto === 1) { foglio = null; c.save(); FINALI[st.fase](c, t); c.restore(); return; }
    if (!foglio) foglio = tela(W * k, H * k); const f = foglio.getContext('2d'); f.setTransform(k, 0, 0, k, 0, 0); FINALI[st.fase](f, t);
    c.globalAlpha = quanto; c.drawImage(foglio, 0, 0, W, H); c.globalAlpha = 1;
  }

  Object.assign(D, { quantoFinale, finaleVisto });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
