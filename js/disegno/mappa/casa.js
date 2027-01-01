/* Peng: la casa della mappa, vista da fuori. Da ogni finestra si vede la stanza vera; dove non si è ancora arrivati le persiane sono chiuse. */
(function (L, D) {
  'use strict';
  const { NERO, GIU, TAU, AMBIENTI, disco, rett, poli, tratto } = D;

  // colore, luce, ombra
  const INTONACO = ['#dda274', '#efc79c', '#c08059'], PERSIANE = ['#3f7f6c', '#62a38d', '#2b5a4d'], TEGOLE = ['#8f4b4c', '#a65f59', '#6c353f'], CORNICE = '#f4e1c0';
  const CASA = { x: 26, w: 272, gronda: 196, piano: 298, terra: 402 }; // gronda = dove comincia il tetto, piano = il solaio fra primo piano e piano terra
  // Che pezzo della stanza si vede: [x, y, larghezza] in unità del campo, com'è al primo dei suoi due livelli.
  const VISTE = { 0: [126, 318, 262], 1: [4, 322, 262], 2: [20, 380, 210], 5: [0, 236, 290], 7: [120, 352, 232], 8: [20, 330, 262] };

  // Riempie della stanza n il pezzo già ritagliato, largo w da x, y.
  function dentro(c, n, x, y, w, h) {
    const a = AMBIENTI[n], [vx, vy, vw] = VISTE[n], k = w / vw; c.save(); c.translate(x, y); c.scale(k, k); c.translate(-vx - a.scorcio[0], GIU - vy); a.disegna(c, a.ore[0], 0, 860, () => {}); c.restore();
    c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,226,160,.85)'; c.fillRect(x, y, w, h); c.restore(); c.fillStyle = 'rgba(40,16,40,.3)'; c.fillRect(x, y, w, 4); // la luce è accesa
  }
  function persiana(c, x, y, w, h) {
    const [base, luce, ombra] = PERSIANE; rett(c, x - 1.5, y - 1.5, w + 3, h + 3, 1.5, NERO); c.fillStyle = base; c.fillRect(x, y, w, h); c.fillStyle = ombra; for (let q = y + 5; q < y + h - 3; q += 5) c.fillRect(x + 2.5, q, w - 5, 1.7); c.fillStyle = luce; c.fillRect(x, y, w, 2);
  }
  // m = il centro. Chiusa, le due persiane coprono tutto.
  function finestra(c, n, m, y, aperta) {
    const w = 64, h = 62, x = m - w / 2; rett(c, x - 5.5, y - 5.5, w + 11, h + 11, 2, NERO); rett(c, x - 4, y - 4, w + 8, h + 8, 1, CORNICE);
    if (aperta) {
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); dentro(c, n, x, y, w, h); c.restore();
      c.fillStyle = CORNICE; c.fillRect(m - 1.3, y, 2.6, h); c.fillRect(x, y + 18, w, 2.4); persiana(c, x - 14, y - 2, 8, h + 4); persiana(c, x + w + 6, y - 2, 8, h + 4);
    } else { persiana(c, x, y, w / 2 - 0.8, h); persiana(c, m + 0.8, y, w / 2 - 0.8, h); }
    rett(c, x - 9.5, y + h + 3, w + 19, 7.5, 2, NERO); rett(c, x - 8, y + h + 4.5, w + 16, 4.5, 1, CORNICE);
  }
  // La porta di casa: è quella del corridoio.
  function porta(c, m, terra, aperta) {
    const w = 46, h = 84, y = terra - h, arco = (e) => { c.beginPath(); c.moveTo(m - w / 2 - e, terra); c.lineTo(m - w / 2 - e, y + 22); c.ellipse(m, y + 22, w / 2 + e, 22 + e, 0, Math.PI, 0); c.lineTo(m + w / 2 + e, terra); c.closePath(); };
    arco(6.5); c.fillStyle = NERO; c.fill(); arco(5); c.fillStyle = CORNICE; c.fill(); arco(0); c.fillStyle = '#a04a2c'; c.fill(); c.save(); arco(0); c.clip();
    c.fillStyle = aperta ? '#ffdf9a' : '#3a2c50'; c.fillRect(m - 30, y, 60, 23); tratto(c, '#6e2d1c', 2.2, () => { for (const a of [0.2, 0.35, 0.5, 0.65, 0.8]) { c.moveTo(m, y + 23); c.lineTo(m + Math.cos(Math.PI * (1 + a)) * 32, y + 23 + Math.sin(Math.PI * (1 + a)) * 32); } }); c.fillStyle = '#6e2d1c'; c.fillRect(m - 30, y + 22, 60, 3);
    for (const d of [-1, 1]) for (const [q, l] of [[31, 20], [60, 18]]) { rett(c, m + d * 11 - 7.5, y + q, 15, l, 1.5, '#7f3721'); rett(c, m + d * 11 - 6, y + q + 1.5, 13.5, l - 1.5, 1.5, '#b35a37'); }
    c.restore(); disco(c, m + 2, y + 57, 2.4, undefined, '#f2d27c'); rett(c, m - 31, terra - 4, 62, 6, 1.5, NERO); rett(c, m - 29.5, terra - 2.5, 59, 3, 1, '#cdb7a0');
    if (aperta) { const g = c.createRadialGradient(m, y + 4, 2, m, y + 4, 44); g.addColorStop(0, 'rgba(255,222,140,.5)'); g.addColorStop(1, 'rgba(255,222,140,0)'); c.fillStyle = g; c.fillRect(m - 46, y - 40, 92, 90); }
  }

  const FALDA = [[10, 198], [62, 84], [262, 84], [314, 198]];
  function tetto(c) {
    const [base, luce, ombra] = TEGOLE; poli(c, [[6, 201], [60, 81], [264, 81], [318, 201]], NERO); c.save(); poli(c, FALDA, base); c.clip();
    for (let y = 90, r = 0; y < 204; y += 12, r++) for (let x = r % 2 ? -8 : 0; x < 330; x += 16) { c.beginPath(); c.arc(x, y - 2, 8, 0, Math.PI); c.fillStyle = (x * 7 + r * 5) % 9 > 6 ? luce : base; c.fill(); c.strokeStyle = ombra; c.lineWidth = 1.5; c.stroke(); }
    const g = c.createLinearGradient(0, 84, 0, 200); g.addColorStop(0, 'rgba(255,190,130,.24)'); g.addColorStop(1, 'rgba(50,16,50,.26)'); c.fillStyle = g; c.fillRect(0, 80, 330, 124); c.restore();
    rett(c, 57, 77.5, 210, 9.5, 4, NERO); rett(c, 58.5, 79, 207, 6.5, 3, luce);
    // camino e antenna
    rett(c, 231, 44, 34, 58, 1, NERO); c.fillStyle = '#9a5148'; c.fillRect(232.6, 46, 30.8, 54); c.fillStyle = '#7a3b3c'; for (let y = 52, r = 0; y < 100; y += 7, r++) { c.fillRect(232.6, y, 30.8, 1.4); for (let x = r % 2 ? 238 : 244; x < 262; x += 11) c.fillRect(x, y, 1.4, 7); } rett(c, 226, 38, 44, 10, 2, NERO); rett(c, 227.5, 39.5, 41, 7, 1.5, '#b56a58');
    tratto(c, NERO, 2.6, () => { c.moveTo(174, 79); c.lineTo(174, 36); c.moveTo(160, 42); c.lineTo(188, 42); c.moveTo(164, 50); c.lineTo(184, 50); for (const x of [162, 170, 178, 186]) { c.moveTo(x, 38); c.lineTo(x, 46); } });
  }
  // L'abbaino, con la finestra tonda del solaio.
  function abbaino(c, aperta) {
    const m = 106, y = 152, r = 27, [base, luce] = INTONACO; poli(c, [[61.5, 199], [61.5, 132], [m, 94], [150.5, 132], [150.5, 199]], NERO); poli(c, [[63, 197.5], [63, 132], [m, 96], [149, 132], [149, 197.5]], base); c.fillStyle = luce; c.fillRect(63, 190, 86, 7);
    poli(c, [[49, 140], [m, 87], [163, 140], [156, 147], [m, 101], [56, 147]], NERO); poli(c, [[52, 140], [m, 90], [160, 140], [156, 144], [m, 98], [56, 144]], TEGOLE[1]);
    disco(c, m, y, r + 6.5, undefined, NERO); disco(c, m, y, r + 5, undefined, CORNICE); c.save(); c.beginPath(); c.arc(m, y, r, 0, TAU); c.clip();
    if (aperta) { dentro(c, 2, m - r, y - r, 2 * r, 2 * r); c.fillStyle = CORNICE; c.fillRect(m - 1.3, y - r, 2.6, 2 * r); c.fillRect(m - r, y - 1.3, 2 * r, 2.6); } else { persiana(c, m - r - 2, y - r, r + 1, 2 * r); persiana(c, m + 1, y - r, r + 2, 2 * r); } c.restore();
  }
  // Il locale della lavanderia, accanto alla casa, con l'oblò che si vede dalla finestra.
  function locale(c, aperta) {
    const x = 298, w = 106, y = 316, [, luce, ombra] = INTONACO; rett(c, x - 1.6, y - 1, w + 3.2, CASA.terra - y + 2.6, 1, NERO); c.fillStyle = '#cf8f6a'; c.fillRect(x, y, w, CASA.terra - y); c.fillStyle = ombra; c.fillRect(x, y, 5, CASA.terra - y); c.fillStyle = luce; c.fillRect(x + w - 3, y, 3, CASA.terra - y);
    poli(c, [[x - 3, y + 5], [x - 3, y - 15], [x + w + 9, y - 1], [x + w + 9, y + 5]], NERO); poli(c, [[x - 1.5, y + 3.4], [x - 1.5, y - 13], [x + w + 7.4, y + 0.4], [x + w + 7.4, y + 3.4]], TEGOLE[1]);
    const fx = 316, fy = 332, fw = 68, fh = 50; rett(c, fx - 5.5, fy - 5.5, fw + 11, fh + 11, 2, NERO); rett(c, fx - 4, fy - 4, fw + 8, fh + 8, 1, CORNICE);
    if (aperta) {
      c.save(); c.beginPath(); c.rect(fx, fy, fw, fh); c.clip(); c.fillStyle = '#8d4f6c'; c.fillRect(fx, fy, fw, fh); c.fillStyle = '#9f6280'; for (let q = fy; q < fy + fh; q += 9) c.fillRect(fx, q, fw, 1.3); for (let q = fx; q < fx + fw; q += 9) c.fillRect(q, fy, 1.3, fh); c.fillStyle = 'rgba(255,206,120,.2)'; c.fillRect(fx, fy, fw, fh);
      for (const q of [fx + 4, fx + 37]) { rett(c, q, fy + 10, 28, 44, 3, NERO); rett(c, q + 1.4, fy + 11.4, 25.2, 44, 2, '#b9d8cf'); c.fillStyle = '#8fb5ab'; c.fillRect(q + 1.4, fy + 18, 25.2, 1.4); disco(c, q + 21, fy + 15, 1.5, undefined, '#e2624f'); disco(c, q + 14, fy + 33, 10.5, undefined, NERO); disco(c, q + 14, fy + 33, 8.8, undefined, '#f0f4ee'); disco(c, q + 14, fy + 33, 6.8, undefined, '#3f7f9c'); }
      c.restore();
    } else { persiana(c, fx, fy, fw / 2 - 0.8, fh); persiana(c, fx + fw / 2 + 0.8, fy, fw / 2 - 0.8, fh); }
  }

  // aperte[n] = ci si è già arrivati. Le stanze sono quelle di STANZE, in regole/livelli.js.
  function casa(c, aperte) {
    const { x, w, gronda, piano, terra } = CASA, [base, luce, ombra] = INTONACO;
    locale(c, aperte[6]);
    rett(c, x - 1.6, gronda - 4, w + 3.2, terra - gronda + 5.6, 1, NERO); c.fillStyle = base; c.fillRect(x, gronda, w, terra - gronda); c.fillStyle = luce; c.fillRect(x, gronda, 4, terra - gronda); c.fillStyle = ombra; c.fillRect(x + w - 6, gronda, 6, terra - gronda); c.fillRect(x, terra - 9, w, 9);
    c.fillStyle = 'rgba(70,26,50,.26)'; c.fillRect(x, gronda, w, 8); c.fillStyle = CORNICE; c.fillRect(x, piano - 3, w, 5); c.fillStyle = ombra; c.fillRect(x, piano + 2, w, 2);
    for (const [n, m, y] of [[1, 74, 214], [8, 162, 214], [7, 250, 214], [0, 74, 313], [5, 250, 313]]) finestra(c, n, m, y, aperte[n]);
    porta(c, 162, terra, aperte[9]); tetto(c); abbaino(c, aperte[2]);
  }
  // Quello che si muove: il fumo del camino, la girandola, le bolle del bucato.
  const fumo = (c, t) => { for (let i = 0; i < 4; i++) { const q = (t * 0.16 + i / 4) % 1; c.globalAlpha = 0.5 * Math.sin(Math.PI * Math.min(1, q * 1.15 + 0.1)) ** 0.8; disco(c, 250 + Math.sin(q * 5 + i) * 5 + q * 22, 34 - q * 40, 5 + q * 9, undefined, '#e9d3dc'); } c.globalAlpha = 1; };
  function girandola(c, t) { c.save(); c.translate(208, 50); tratto(c, NERO, 3.4, () => { c.moveTo(0, 0); c.lineTo(0, 29); }); tratto(c, '#f4e1c0', 1.4, () => { c.moveTo(0, 0); c.lineTo(0, 28); }); c.rotate(t * 1.6); for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); poli(c, [[0, 0], [5, -9], [0, -17], [-3, -8]], NERO); poli(c, [[0, -1], [3.6, -9], [0, -15], [-1.6, -8]], i % 2 ? '#f4e1c0' : '#ef7d5a'); } disco(c, 0, 0, 2.6, undefined, '#f2d27c'); c.restore(); }
  const bolle = (c, t) => { for (let i = 0; i < 5; i++) { const q = (t * 0.2 + i / 5) % 1, x = 392 + Math.sin(q * 6 + i * 2) * 7, r = 2 + (i % 3) + q * 1.5; c.globalAlpha = 1 - q * q; c.strokeStyle = '#d8f0fa'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, 308 - q * 46, r, 0, TAU); c.stroke(); disco(c, x - r * 0.3, 308 - q * 46 - r * 0.3, r * 0.3, undefined, '#ffffff'); } c.globalAlpha = 1; };

  Object.assign(D, { casa, fumo, girandola, bolle });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
