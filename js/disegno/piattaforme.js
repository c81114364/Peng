/* Peng: le piattaforme, intere e rovinate. */
(function (L, D) {
  'use strict';
  const { NERO, W, tratto, poli, disco, rett, scalaPronti, tela } = D;

  /* ---------- pensili con l'anta a ribalta ----------
     Il mobile chiuso fa parte dello sfondo: niente contorno nero, perché non ferma niente.
     Aprendosi si vede l'interno e l'anta diventa una mensola con il contorno, come le altre. */
  // Chiaro = si può rompere (PEZZI), scuro = fisso (FISSO). Quello che chiede due colpi, dopo il primo si vede rovinato.
  const FISSO = { legno: ['#5b3828', '#7f523b', '#3e251a'], vetro: ['#3c616c', '#638f99', '#294650'], anta: ['#54685a', '#74897a', '#3b4b41'], metallo: ['#56616a', '#7a8790', '#3c454d'], muro: ['#6b3f4c', '#93606a', '#4a2935'], strada: ['#454f66', '#6b7790', '#2f374b'], ardesia: ['#4d5170', '#777c9e', '#34374f'], tubo: ['#3d5b66', '#6d95a0', '#294049'], paratoia: ['#7b4436', '#a8674f', '#552c24'], colonna: ['#37507c', '#6484b8', '#26385a'], treno: ['#2f6a63', '#63a396', '#1f4a46'] };
  // colore, luce sopra, ombra sotto
  const PEZZI = { cassa: ['#e8bb82', '#f8dcab', '#bd8a50'], quadro: ['#eecb6c', '#fdeaaa', '#bb9140'], scatolone: ['#ecc795', '#f9e3bd', '#c79a62'], mattone: ['#eeaa93', '#fbcfbd', '#c67e68'], graticcio: ['#efe5cc', '#fffaea', '#c3b595'], vimini: ['#edc688', '#fbe4b5', '#c29354'], bancale: ['#e6be8a', '#f8e0b4', '#b98d56'], tegola: ['#f2b295', '#fdd6c0', '#cc8568'], freccia: ['#f6eed8', '#ffffff', '#cfc3a3'], vetrino: ['#f8e6ae', '#fffbe6', '#d0b26e'], tappo: ['#ecca94', '#fbe6bf', '#c0935a'] };

  // Crepe e buchi si vedono solo dopo il primo colpo, sulle piattaforme che ne chiedono due.
  const crepa = (c, ...linee) => tratto(c, NERO, 1.7, () => { for (const l of linee) l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); });
  function buco(c, punti, col) { c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = NERO; poli(c, punti); c.stroke(); poli(c, punti, col); }
  // Il cuscino a righe, sulla mensola e mentre cade: angolo in alto a sinistra in (0, 0).
  function cuscino(c, w, h) {
    const m = w / 2, forma = () => { c.beginPath(); c.moveTo(1, 3); c.bezierCurveTo(16, 5, 22, -6, m, -6); c.bezierCurveTo(w - 22, -6, w - 16, 5, w - 1, 3); c.quadraticCurveTo(w - 9, h / 2 + 2, w - 1, h); c.lineTo(1, h); c.quadraticCurveTo(9, h / 2 + 2, 1, 3); c.closePath(); };
    forma(); c.lineJoin = 'round'; c.lineWidth = 3.2; c.strokeStyle = NERO; c.stroke(); c.fillStyle = '#f3ead9'; c.fill();
    c.save(); forma(); c.clip(); for (let x = 12; x < w - 8; x += 14) { const u = (x + 2 - m) / m; poli(c, [[x + u * 3, -8], [x + 4 + u * 3, -8], [x + 4 - u * 2, h + 2], [x - u * 2, h + 2]], '#7fa3bd'); }
    c.fillStyle = 'rgba(40,30,50,.14)'; c.fillRect(0, h - 6, w, 8); c.restore();
  }
  // Gruppi di pezzi: il fondale va dietro ai gomitoli, i pezzi davanti. Resta anche quando i pezzi sono tutti rotti. spinta = spostamento delle ceste.
  function fondale(c, d, aspetto, spinta) {
    if (['graticcio', 'piatto', 'asciugamano'].includes(aspetto)) return; // dietro si vede la stanza
    const { w, h, s } = d; c.save(); c.translate(d.x, d.y + spinta); c.fillStyle = 'rgba(25,15,40,.2)'; c.fillRect(7, 8, w, h);
    if (aspetto === 'scatolone') { // appeso alle travi
      tratto(c, '#2b2238', 2.4, () => { for (const x of [s / 2, w - s / 2]) { c.moveTo(x, 0); c.lineTo(x, -d.y); } });
      c.fillStyle = '#8a6238'; c.fillRect(0, 0, w, h); c.fillStyle = '#7b5630'; for (let x = s; x < w - s; x += 12) c.fillRect(x, 0, 5, h); c.fillStyle = 'rgba(30,14,20,.25)'; c.fillRect(0, 0, w, 9);
      c.restore(); return;
    }
    if (aspetto === 'montante') { // scarpiera appesa: interno scuro, con due staffe al soffitto
      c.fillStyle = '#33251d'; for (const x of [60, w - 72]) c.fillRect(x, -d.y, 12, d.y); c.fillStyle = '#3d2c22'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(20,10,14,.35)'; c.fillRect(0, 0, w, 26);
      c.fillStyle = '#46342a'; for (let x = 10; x < w - 10; x += 50) for (let y = 66; y < h - 30; y += 46) c.fillRect(x, y, 40, 2);
      c.restore(); return;
    }
    if (aspetto === 'lanterna') { // appeso a un cavo da una parte all'altra della strada: dentro è acceso
      tratto(c, '#2f374b', 2, () => { c.moveTo(-d.x, -24); c.lineTo(W - d.x, -24); }); tratto(c, '#2f374b', 4, () => { c.moveTo(w / 2, -25); c.lineTo(w / 2, 0); }); poli(c, [[w / 2 - 9, -9], [w / 2 + 9, -9], [w - 4, 0], [4, 0]], '#2f374b');
      const g = c.createRadialGradient(w / 2, h / 2, w * 0.4, w / 2, h / 2, h); g.addColorStop(0, 'rgba(255,208,120,.42)'); g.addColorStop(1, 'rgba(255,208,120,0)'); c.fillStyle = g; c.fillRect(w / 2 - h, -h / 2, 2 * h, 2 * h); c.fillStyle = '#a97c4c'; c.fillRect(0, 0, w, h); disco(c, w / 2, h * 0.36, w * 0.34, h * 0.24, '#c3955c');
      c.restore(); return;
    }
    if (aspetto === 'muro') { // una stanza abbandonata: si vede la carta da parati di una volta
      c.fillStyle = '#5a5f92'; c.fillRect(0, 0, w, h); c.fillStyle = '#6469a0'; for (let x = 4; x < w; x += 20) c.fillRect(x, 0, 9, h); c.fillStyle = 'rgba(24,20,54,.28)'; c.fillRect(0, 0, w, s + 10);
      c.restore(); return;
    }
    if (aspetto === 'mattone') { // interno annerito dalla fuliggine
      c.fillStyle = '#3f2630'; c.fillRect(0, 0, w, h); c.fillStyle = '#4b2e38'; for (let r = 0; r * 16 < h; r++) for (let q = -1; q * 34 < w; q++) { const x = Math.max(0, q * 34 + (r % 2 ? 17 : 0) + 1), al = Math.min(w, q * 34 + (r % 2 ? 17 : 0) + 33); if (al > x) c.fillRect(x, r * 16 + 1, al - x, Math.min(14, h - r * 16 - 1)); }
      c.restore(); return;
    }
    if (aspetto === 'vimini') {
      const m = w / 2; tratto(c, '#4a3444', 2.6, () => { for (const x of [s / 2, w - s / 2]) { c.moveTo(x, 0); c.lineTo(m, -34); } c.lineTo(m, 18 - d.y - spinta); }); disco(c, m, -34, 4, 4, '#4a3444');
      c.fillStyle = '#7d5230'; c.fillRect(0, 0, w, h); c.fillStyle = '#8d6039'; for (let r = 0; r * 8 < h; r++) for (let q = 0; q * 16 < w; q++) c.fillRect(q * 16 + (r % 2 ? 8 : 0), r * 8 + 1, Math.min(13, w - q * 16 - (r % 2 ? 8 : 0)), 5); c.fillStyle = 'rgba(30,14,20,.25)'; c.fillRect(0, 0, w, 9);
      c.restore(); return;
    }
    if (aspetto === 'cassa') { c.fillStyle = '#6a4a2e'; c.fillRect(0, 0, w, h); for (let x = s; x < w - s; x += 26) { c.fillStyle = '#7a5736'; c.fillRect(x + 1, 0, 23, h); } tratto(c, '#5a3d25', 1.4, () => { for (let x = s + 12; x < w - s; x += 26) { c.moveTo(x, 18); c.lineTo(x + 2, h / 2); c.lineTo(x - 1, h - 18); } }); }
    else { // un quadro di mare e uno di campagna, tono su tono: il gomitolo deve staccare
      tratto(c, '#2b3a49', 2, () => { c.moveTo(26, 4); c.lineTo(w / 2, -20); c.lineTo(w - 26, 4); }); disco(c, w / 2, -21, 4, 4, '#2b3a49');
      const mare = d.x > W / 2; c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.fillStyle = mare ? '#8fb0b4' : '#a3b8ae'; c.fillRect(0, 0, w, h); disco(c, mare ? 112 : 46, 42, 12, undefined, mare ? '#b9cdc6' : '#c6d0b8');
      if (mare) { c.fillStyle = '#6d94a2'; c.fillRect(0, 88, w, h); poli(c, [[42, 86], [42, 52], [66, 82]], '#c5d3cc'); poli(c, [[38, 84], [38, 60], [24, 82]], '#b2c4c0'); poli(c, [[20, 88], [70, 88], [62, 98], [28, 98]], '#5a7480'); tratto(c, '#82a5ae', 2, () => { for (const [x, y] of [[84, 104], [24, 114], [106, 120], [60, 128]]) { c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 5, x + 16, y); c.quadraticCurveTo(x + 24, y - 5, x + 32, y); } }); }
      else { disco(c, 40, 132, 74, 50, '#87a184'); disco(c, 128, 136, 66, 44, '#7a9679'); poli(c, [[96, 98], [122, 98], [122, 78], [109, 66], [96, 78]], '#93998a'); disco(c, 36, 76, 15, 18, '#6f8b70'); c.fillStyle = '#6d7768'; c.fillRect(34, 90, 4, 16); }
      c.restore();
    }
    c.restore();
  }
  // Carrucole e corda fra le due ceste in contrappeso, tono su tono con le lenzuola.
  function carrucole(c, st) {
    const dove = st.fondi.filter((f) => f.corsa).map(({ dentro: d }) => d.x + d.w / 2);
    if (dove.length > 1) tratto(c, '#4a3444', 2.6, () => { c.moveTo(dove[0], 10); c.lineTo(dove[1], 10); });
    for (const x of dove) { rett(c, x - 3, 0, 6, 16, 2, '#4a3444'); disco(c, x, 18, 10, undefined, '#4a3444'); disco(c, x, 18, 6.5, undefined, '#8a7284'); const a = st.corda * 0.9 * (x < W / 2 ? 1 : -1); tratto(c, '#4a3444', 2, () => { for (const k of [0, Math.PI / 2]) { c.moveTo(x - 6 * Math.cos(a + k), 18 - 6 * Math.sin(a + k)); c.lineTo(x + 6 * Math.cos(a + k), 18 + 6 * Math.sin(a + k)); } }); }
  }
  function piatto(c, p) { // di profilo, su un gancio della rastrelliera
    const { w, h } = p, sagoma = [[1, 0], [w - 1, 0], [w - 4, 4.5], [w - 11, h], [11, h], [4, 4.5]];
    rett(c, w / 2 - 5.4, h - 2, 10.8, 9, 2, NERO); rett(c, w / 2 - 4, h - 2, 8, 7.4, 1, '#8d96a6');
    c.lineJoin = 'round'; c.lineWidth = 3.2; c.strokeStyle = NERO; poli(c, sagoma); c.stroke(); poli(c, sagoma, '#eef1ea');
    c.fillStyle = '#ffffff'; c.fillRect(2, 0, w - 4, 2); c.fillStyle = '#5f8fb8'; c.fillRect(3, 2.4, w - 6, 2.2); poli(c, [[6.4, 6.8], [w - 6.4, 6.8], [w - 11, h], [11, h]], '#cdd6d6');
  }
  function asciugamano(c, p) { // piegato: la costa tonda da una parte, i lembi dall'altra
    const { w, h } = p, n = Math.round((p.x + p.y * 2) / 38), [col, chiaro, scuro] = [['#f4a68f', '#fdcbb9', '#d07d68'], ['#f5e6c8', '#fff8e4', '#d3bd97'], ['#a3d8d2', '#c9ede7', '#74afad']][n % 3], m = h / 2;
    rett(c, -1, -1.4, w + 2, h + 2.8, [7, 3, 3, 7], NERO); rett(c, 0.6, 0.2, w - 1.2, h - 0.4, [6, 2, 2, 6], col); c.fillStyle = chiaro; c.fillRect(5, 0.4, w - 7, 3.2); c.fillStyle = scuro; c.fillRect(5, h - 3.4, w - 7, 3);
    tratto(c, scuro, 1.6, () => { c.moveTo(6, m); c.lineTo(w - 1, m); }); c.fillStyle = n % 3 === 1 ? '#f4a68f' : '#fff1dc'; c.fillRect(w - 13, 0.4, 3.4, h - 0.8);
  }
  // Tre perline infilate; i colori cambiano da un filo all'altro. Sono tante, quindi si disegnano una volta sola per colore.
  const PERLE = [['#fff1d6', '#d9c39c'], ['#c6ebe3', '#8fbdb4'], ['#f7e2a0', '#cdb068']];
  const perle = {};
  function perline(c, p) {
    const n = (Math.round(p.x / 58) + Math.round(p.y / 38) * 2) % 3, k = scalaPronti(), chiave = n + ':' + k;
    if (!perle[chiave]) {
      const t = perle[chiave] = tela(18 * k, 44 * k), q = t.getContext('2d'); q.scale(k, k); q.translate(3, 3);
      q.fillStyle = NERO; q.fillRect(4.4, -2, 3.2, 42); [0, 1, 2].forEach((i) => disco(q, 6, 6.3 + i * 12.7, 7.4, 7.3, NERO));
      [0, 1, 2].forEach((i) => { const [col, ombra] = PERLE[(n + i) % 3], y = 6.3 + i * 12.7; disco(q, 6, y, 5.9, 5.8, ombra); disco(q, 5.7, y - 0.7, 5.3, 4.9, col); disco(q, 4, y - 2.5, 1.7, 1.4, 'rgba(255,255,255,.9)'); });
    }
    c.drawImage(perle[chiave], -3, -3, 18, 44);
  }
  function muro(c, p) { // mattoni scuri: i corsi continuano da un pezzo all'altro
    const [base, luce, ombra] = FISSO.muro, { w, h, dentro: d } = p, su = d && p.y === d.y + d.s ? 3 : 0; // i lati finiscono sotto il soffitto
    rett(c, -1.6, -1.6 - su, w + 3.2, h + 3.2 + su, 2, NERO); c.save(); c.beginPath(); c.rect(0, -su, w, h + su); c.clip(); c.fillStyle = base; c.fillRect(0, -su, w, h + su); c.fillStyle = ombra;
    for (let r = Math.floor(p.y / 9); r * 9 < p.y + h; r++) { const y = r * 9 - p.y; c.fillRect(0, y, w, 1.6); for (let x = (r % 2 ? 6 : 15) - 20; x < w; x += 20) c.fillRect(x, y, 1.6, 9); }
    c.fillStyle = luce; c.fillRect(0, 0, su ? 2.6 : w, su ? h : 2.8); if (!su) c.fillRect(0, 0, 2.6, h); c.fillStyle = ombra; c.fillRect(0, h - 3, w, 3); c.restore();
  }
  function coppi(c, p) { // un gradino della tettoia: quattro tegole accostate, con il bordo tondo in basso
    const [base, luce, ombra] = p.colpi ? PEZZI.tegola : FISSO.ardesia, { w, h } = p, l = w / 4;
    rett(c, -1.6, -1.6, w + 3.2, h + 1.6, [3, 3, 6, 6], NERO); c.fillStyle = base; rett(c, 0, 0, w, h - 1.4, [2, 2, 5, 5], base);
    c.fillStyle = luce; c.fillRect(1, 0, w - 2, 3.4); tratto(c, ombra, 1.8, () => { for (let i = 1; i < 4; i++) { c.moveTo(i * l, 5); c.lineTo(i * l, h - 3); } }); tratto(c, ombra, 1.8, () => { for (let i = 0; i < 4; i++) { c.moveTo(i * l + 1.6, h - 5.4); c.quadraticCurveTo((i + 0.5) * l, h - 0.6, (i + 1) * l - 1.6, h - 5.4); } });
  }
  // Cavi del tram con i carrelli da cui pendono i cartelli: non fermano niente, quindi niente contorno.
  function cavi(c, st) {
    for (const y of st.cavi) tratto(c, '#2f374b', 2, () => { c.moveTo(0, y - 24); c.lineTo(W, y - 24); });
    for (const p of st.piattaforme) if (p.v) for (const x of [p.x + 18, p.x + p.w - 18]) { tratto(c, '#2f374b', 3, () => { c.moveTo(x, p.y - 22); c.lineTo(x, p.y); }); disco(c, x, p.y - 27, 5, undefined, '#2f374b'); const a = p.x / 5; disco(c, x + 2 * Math.cos(a), p.y - 27 + 2 * Math.sin(a), 1.5, undefined, '#8d99ae'); }
  }
  function cartello(c, p) { // le punte dicono da che parte va
    const { w, h } = p, [base, luce, ombra] = p.colpi ? PEZZI.freccia : FISSO.strada, punta = p.colpi ? '#d9705c' : '#7e8aa3', d = Math.sign(p.v);
    rett(c, -1.6, -1.6, w + 3.2, h + 3.2, 4, NERO); rett(c, 0, 0, w, h, 3, base); c.fillStyle = luce; c.fillRect(1.5, 0, w - 3, 3); c.fillStyle = ombra; c.fillRect(1.5, h - 3, w - 3, 3);
    for (let i = 0; i < 4; i++) { const x = w / 2 + (i - 1.5) * 21, m = h / 2; poli(c, [[x - 6 * d, 4.4], [x, 4.4], [x + 6 * d, m], [x, h - 4.4], [x - 6 * d, h - 4.4], [x, m]], punta); }
  }
  function pezzo(c, p) {
    if (p.aspetto === 'lanterna') { const [m, luce] = FISSO.strada, giu = p.h > p.w; rett(c, -1.6, giu ? -3 : -1.6, p.w + 3.2, p.h + (giu ? 4.6 : 3.2), 3, NERO); rett(c, 0, giu ? -3 : 0, p.w, p.h + (giu ? 3 : 0), 2, m); c.fillStyle = luce; if (giu) c.fillRect(1, 0, 2.6, p.h - 1); else c.fillRect(1.5, 0, p.w - 3, 3); return; }
    if (p.aspetto === 'muro') { muro(c, p); return; }
    if (p.aspetto === 'piatto') { piatto(c, p); return; }
    if (p.aspetto === 'asciugamano') { asciugamano(c, p); return; }
    const cassa = p.aspetto === 'cassa', [base, luce, ombra] = PEZZI[p.aspetto], piano = p.w > p.h, { w, h, dentro: d } = p;
    const angolo = piano && (p.x === d.x || p.x + w === d.x + d.w);
    rett(c, -1.4, -1.4, w + 2.8, h + 2.8, 3, NERO); rett(c, 0.4, 0.4, w - 0.8, h - 0.8, 2, base); c.fillStyle = luce; if (piano) c.fillRect(1.5, 0.4, w - 3, 3.4); else c.fillRect(0.4, 1.5, 3.4, h - 3); c.fillStyle = ombra; if (piano) c.fillRect(1.5, h - 3.2, w - 3, 2.8); else c.fillRect(w - 3.2, 1.5, 2.8, h - 3);
    if (p.aspetto === 'scatolone' && piano) tratto(c, '#a8743c', 1.2, () => { for (let x = 3; x < w - 6; x += 6) { c.moveTo(x, h - 2); c.lineTo(x + 3, h - 6); c.lineTo(x + 6, h - 2); } });
    if (p.aspetto === 'bancale') { c.fillStyle = ombra; c.fillRect(1.5, 7, w - 3, 2); for (const x of [6, w - 6]) disco(c, x, 5, 1.1, undefined, '#8a6236'); }
    if (p.aspetto === 'vimini') tratto(c, ombra, 1.4, () => { const l = piano ? w : h; for (let x = 4; x < l - 3; x += 6) { if (piano) { c.moveTo(x, h - 2); c.lineTo(x + 3, 2); } else { c.moveTo(2, x + 3); c.lineTo(w - 2, x); } } });
    if (cassa) { if (angolo) disco(c, p.x === d.x ? 6 : w - 6, h / 2, 2, undefined, '#8a6236'); } else if (p.aspetto === 'quadro' && angolo) { const x = p.x === d.x ? 7 : w - 7; disco(c, x, h / 2, 5, 5, ombra); disco(c, x, h / 2, 3, 3, luce); }
  }
  // Sotterranei: pareti dei tubi, tappi di sughero, valvola e paratoie.
  function tubo(c, p) {
    const [base, luce, ombra] = FISSO.tubo, { w, h } = p, giu = h > w; rett(c, -1.6, giu ? -3 : -1.6, w + 3.2, h + (giu ? 4.6 : 3.2), 2.5, NERO); rett(c, 0, giu ? -3 : 0, w, h + (giu ? 3 : 0), 1.5, base);
    c.fillStyle = luce; if (giu) c.fillRect(1.6, -1, 2, h - 7); else c.fillRect(1, 1.6, w - 2, 3); c.fillStyle = ombra; if (giu) c.fillRect(w - 3, 0, 3, h); else c.fillRect(1, h - 3, w - 2, 3);
    if (giu) { rett(c, -3.6, h - 9, w + 7.2, 10.6, 3, NERO); rett(c, -2, h - 7.4, w + 4, 7.4, 2, base); c.fillStyle = luce; c.fillRect(-1, h - 7.4, w + 2, 2.4); }
    else for (let x = 14; x < w - 8; x += 38) disco(c, x, h / 2 + 0.8, 1.7, undefined, ombra); // bulloni
  }
  function tappo(c, p) {
    const [base, luce, ombra] = PEZZI.tappo, { w, h } = p; rett(c, 0.4, -1.6, w - 0.8, h + 3.2, 4, NERO); rett(c, 2, 0, w - 4, h, 3, base); c.fillStyle = luce; c.fillRect(4, 0, w - 8, 3); c.fillStyle = ombra; c.fillRect(4, h - 2.6, w - 8, 2.6);
    for (let i = 0; i < w / 7; i++) disco(c, 7 + (i * 23) % (w - 14), 5 + (i * 5) % 5, 1.5, 1, ombra);
  }
  function valvola(c, p) { // le frecce accese sulla soletta dicono da che parte è aperto
    const m = p.w / 2, sinistra = p.giri % 2 === 0, [base, luce, ombra] = FISSO.tubo;
    for (const v of [-1, 1]) for (const k of [0, 1]) { const x = m + v * (34 + k * 12), y = -6; poli(c, [[x + 5 * v, y], [x - 3 * v, y - 4.4], [x - 3 * v, y + 4.4]], (v < 0) === sinistra ? '#b6f08e' : ombra); }
    rett(c, m - 7.6, -1.6, 15.2, 12, 2, NERO); rett(c, m - 6, 0, 12, 10, 1, base); c.fillStyle = luce; c.fillRect(m - 5, 0, 3, 9);
    c.translate(m, p.h - 15); c.rotate(p.giro * Math.PI / 2); const ruota = () => c.arc(0, 0, 13, 0, 6.3), raggi = () => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.785; c.moveTo(0, 0); c.lineTo(Math.cos(a) * 13, Math.sin(a) * 13); } };
    tratto(c, NERO, 8.4, ruota); tratto(c, NERO, 6.6, raggi); tratto(c, '#b5403c', 3.8, raggi); tratto(c, '#cf4f48', 5.2, ruota); tratto(c, '#f08a7c', 1.6, () => c.arc(0, 0, 14, 3.5, 4.9)); disco(c, 0, 0, 5, undefined, NERO); disco(c, 0, 0, 3.4, undefined, '#e9c9a4');
  }
  function paratoia(c, p) { // due ante che rientrano nella soletta
    const [base, luce, ombra] = FISSO.paratoia, l = (1 - p.apertura) * p.w / 2; if (l < 1) return;
    for (const s of [-1, 1]) { const x = s < 0 ? 0 : p.w - l; rett(c, x - (s > 0 ? 1.4 : 0), -1.6, l + 1.4, p.h + 3.2, 1, NERO); c.save(); c.beginPath(); c.rect(x + (s > 0 ? 0.4 : 0), 0, l - 0.4, p.h); c.clip(); c.fillStyle = base; c.fillRect(x, 0, l, p.h); for (let i = -1; i < 4; i++) { const da = (s < 0 ? l - p.w / 2 : x) + i * 14; poli(c, [[da + 6, 0], [da + 12, 0], [da + 6, p.h], [da, p.h]], ombra); } c.fillStyle = luce; c.fillRect(x, 0, l, 2.4); c.restore(); }
  }
  // Metropolitana: colonne piastrellate e treno. Le porte aperte fanno vedere l'interno, senza contorno: non fermano niente.
  function colonna(c, p) {
    const [base, luce, ombra] = FISSO.colonna, { w, h } = p; rett(c, -1.6, -4, w + 3.2, h + 5.6, 2, NERO); c.fillStyle = base; c.fillRect(0, -4, w, h + 4); c.fillStyle = ombra; for (let y = 14; y < h - 12; y += 14) c.fillRect(0, y, w, 1.5); for (let y = 0, r = 0; y < h - 12; y += 14, r++) c.fillRect(r % 2 ? 8 : 17, y, 1.5, 14);
    c.fillStyle = luce; c.fillRect(0, -4, 3, h + 4); c.fillStyle = ombra; c.fillRect(w - 3.4, -4, 3.4, h + 4); c.fillStyle = '#c9a24a'; c.fillRect(0, h - 30, w, 5); // fascia gialla
    rett(c, -4.6, h - 11.6, w + 9.2, 13.2, 3, NERO); rett(c, -3, h - 10, w + 6, 10, 2, base); c.fillStyle = luce; c.fillRect(-2, h - 10, w + 4, 2.6);
  }
  const VETRO = '#a9cfc9';
  function finestrino(c, x, y, w, h, testa) {
    rett(c, x - 1.4, y - 1.4, w + 2.8, h + 2.8, 5, FISSO.treno[2]); c.save(); rett(c, x, y, w, h, 4, VETRO); c.clip();
    if (testa) { const m = x + w * testa; disco(c, m, y + h * 0.62, 6, 7, '#5f8f8b'); disco(c, m, y + h + 3, 11, 9, '#5f8f8b'); } poli(c, [[x + w * 0.62, y], [x + w * 0.82, y], [x + w * 0.5, y + h], [x + w * 0.3, y + h]], 'rgba(255,255,255,.28)'); c.restore();
  }
  function carrozza(c, p) {
    const [base, luce, ombra] = FISSO.treno, { w, h, scarto } = p, coda = scarto === 0, testa = !coda && w === 82, r = [coda ? 20 : 2, testa ? 20 : 2, testa ? 12 : 2, coda ? 12 : 2];
    rett(c, -1.6, -1.6, w + 3.2, h + 3.2, r, NERO); c.save(); rett(c, 0, 0, w, h, r, base); c.clip(); c.fillStyle = luce; c.fillRect(0, 0, w, 5); c.fillStyle = '#d8cfae'; c.fillRect(0, h - 22, w, 5); c.fillStyle = ombra; c.fillRect(0, h - 9, w, 9);
    if (coda || testa) {
      finestrino(c, coda ? 24 : 12, 15, 46, 27, 0.4); const x = coda ? 5 : w - 5; disco(c, x, h - 32, 5, 6, NERO); disco(c, x, h - 32, 3.6, 4.6, testa ? '#ffe9a3' : '#d9534a');
      if (testa) poli(c, [[w - 17, 12], [w - 8, 14], [w, 24], [w, 38], [w - 17, 38]], VETRO);
    } else { // due carrozze, con il mantice in mezzo
      const m = w / 2; finestrino(c, 10, 15, 46, 27, 0.62); finestrino(c, w - 56, 15, 46, 27, 0); c.fillStyle = ombra; c.fillRect(m - 9, 0, 18, h); c.fillStyle = NERO; for (let i = 0; i < 4; i++) c.fillRect(m - 8 + i * 5, 0, 1.5, h);
    }
    c.restore();
  }
  function porta(c, p) {
    const [base, luce, ombra] = FISSO.treno, { w, h } = p, l = (1 - p.apertura) * w / 2;
    if (p.apertura > 0) { c.fillStyle = '#4b4358'; c.fillRect(0, 0, w, h); rett(c, 8, 14, w - 16, 26, 4, '#6b6280'); c.fillStyle = '#3c3548'; c.fillRect(0, h - 8, w, 8); tratto(c, '#8d86a0', 2.4, () => { c.moveTo(w / 2, 0); c.lineTo(w / 2, h - 8); }); } // dentro, in penombra
    if (l < 1.5) return;
    for (const s of [-1, 1]) {
      const x = s < 0 ? 0 : w - l; rett(c, x - (s > 0 ? 1.6 : 0), -1.6, l + 1.6, h + 3.2, 1, NERO); c.save(); c.beginPath(); c.rect(x + (s > 0 ? 0.3 : 0), 0, l - 0.3, h); c.clip(); c.fillStyle = base; c.fillRect(x, 0, l, h); c.fillStyle = luce; c.fillRect(x, 0, l, 5);
      c.fillStyle = '#d8cfae'; c.fillRect(x, h - 22, l, 5); c.fillStyle = ombra; c.fillRect(x, h - 9, l, 9); const da = s < 0 ? l - w / 2 : x; rett(c, da + 6, 13, w / 2 - 12, 33, 4, VETRO); c.restore();
    }
  }
  const NUOVI = { tubo, tappo, valvola, paratoia, colonna, carrozza, porta };
  function piattaforma(c, p) {
    if (NUOVI[p.aspetto]) { if (p.x + p.w > -30) { c.save(); c.translate(p.x, p.y); NUOVI[p.aspetto](c, p); c.restore(); } return; }
    c.save(); c.translate(p.x, p.y);
    if (!p.dentro && !['carta', 'rotolo', 'assicella', 'perline', 'montante', 'sportello', 'casetta', 'scatolaFissa', 'staffa', 'muro', 'tegola', 'ardesia', 'freccia', 'frecciaFissa'].includes(p.aspetto)) { c.fillStyle = 'rgba(25,15,40,.2)'; c.fillRect(6, p.h, p.w, 9); }
    if (p.aspetto === 'fioriera') {
      for (const x of [16, p.w - 24]) { rett(c, x - 1.4, p.h - 2, 10.8, 15, 2, NERO); rett(c, x, p.h - 2, 8, 13.4, 1, '#6d7280'); }
      rett(c, -1.6, -1.6, p.w + 3.2, p.h + 3.2, 5, NERO);
      c.save(); rett(c, 0, 0, p.w, p.h, 4); c.clip();
      c.fillStyle = '#3f6f3d'; c.fillRect(0, 0, p.w, 18);
      for (let i = 0; i * 9 < p.w; i++) disco(c, 4 + i * 9, 8 + (i % 3) * 2, 6, 5, i % 2 ? '#5f9450' : '#4f8245');
      for (let i = 0; i * 13 < p.w - 6; i++) { const x = 9 + i * 13, y = 6 + (i * 5) % 7; disco(c, x, y, 3.4, undefined, ['#f6f2e4', '#e58ba6', '#f6f2e4'][i % 3]); disco(c, x, y, 1.2, undefined, '#e9b93a'); }
      c.fillStyle = '#eba383'; c.fillRect(0, 16, p.w, p.h); c.fillStyle = '#fbc9b0'; c.fillRect(0, 16, p.w, 5); c.fillStyle = NERO; c.fillRect(0, 14.6, p.w, 1.5); c.fillStyle = '#c67c5d'; c.fillRect(0, p.h - 5, p.w, 5);
      if (p.rovinata) buco(c, [[70, 15], [104, 15], [99, 23], [102, 29], [92, 27], [86, 38], [79, 28], [73, 24]], '#4a2f22');
      c.restore();
      if (p.rovinata) { crepa(c, [[24, 15], [31, 22], [26, 27], [35, p.h]], [[31, 22], [43, 25], [47, 32]], [[60, 15], [56, 22], [62, 28], [57, p.h]], [[102, 29], [108, p.h]]); disco(c, 85, p.h + 3, 5, 3, '#4a2f22'); }
    } else if (p.aspetto === 'vetro') {
      for (const x of [14, p.w - 22]) { rett(c, x - 1.4, p.h - 2, 10.8, 13, 2, NERO); rett(c, x, p.h - 2, 8, 11.4, 1, '#b9c4c4'); }
      rett(c, -1.6, -1.6, p.w + 3.2, p.h + 3.2, 4, NERO); rett(c, 0, 0, p.w, p.h, 3, FISSO.vetro[0]); c.fillStyle = FISSO.vetro[1]; c.fillRect(1, 0, p.w - 2, 4); c.fillStyle = FISSO.vetro[2]; c.fillRect(1, p.h - 4, p.w - 2, 4);
      for (const x of [34, 88]) poli(c, [[x, 4], [x + 12, 4], [x + 6, p.h - 4], [x - 6, p.h - 4]], 'rgba(255,255,255,.16)');
    } else if (p.aspetto === 'cuscino') { // si rompe la mensola: il cuscino sopra è intero, e cade
      for (const x of [18, p.w - 26]) { rett(c, x - 1.4, 36, 10.8, 14, 2, NERO); rett(c, x, 36, 8, 12.4, 1, '#8d96a6'); }
      rett(c, -1.6, 24.4, p.w + 3.2, 15.2, 4, NERO); rett(c, 0, 26, p.w, 12, 3, '#e8bb82'); c.fillStyle = '#f8dcab'; c.fillRect(1, 26, p.w - 2, 4); c.fillStyle = '#bd8a50'; c.fillRect(1, 35, p.w - 2, 3);
      c.translate((p.w - 92) / 2, -1); cuscino(c, 92, 26);
    } else if (p.aspetto === 'vaso') {
      const m = p.w / 2, fiore = ['#e58ba6', '#f6f2e4', '#e9b93a', '#a9a0e0'][Math.round(p.x / 42) % 4];
      rett(c, 5, 22, p.w - 10, 9, 3, NERO); rett(c, m - 5, p.h - 3, 10, 8, 2, NERO); // anello che lo regge
      for (const [x, y, r] of [[9, 8, 9], [21, 5, 10], [32, 4, 10], [44, 5, 10], [53, 8, 9]]) disco(c, x, y, r + 1.6, r * 0.8 + 1.6, NERO);
      for (const [x, y, r, col] of [[9, 8, 9, '#4f8245'], [21, 5, 10, '#5f9450'], [32, 4, 10, '#4f8245'], [44, 5, 10, '#5f9450'], [53, 8, 9, '#4f8245']]) disco(c, x, y, r, r * 0.8, col);
      for (const [x, y] of [[10, 5], [24, 1], [36, 6], [49, 3]]) { disco(c, x, y, 3.6, undefined, fiore); disco(c, x, y, 1.3, undefined, fiore === '#e9b93a' ? '#a8713a' : '#e9b93a'); }
      const corpo = [[4, 18], [p.w - 4, 18], [p.w - 11, p.h], [11, p.h]]; c.lineJoin = 'round'; c.lineWidth = 3.2; c.strokeStyle = NERO; poli(c, corpo); c.stroke(); poli(c, corpo, '#eba383');
      poli(c, [[p.w - 16, 18], [p.w - 4, 18], [p.w - 11, p.h], [p.w - 20, p.h]], '#c67c5d');
      rett(c, -1.6, 9.4, p.w + 3.2, 12.2, 4, NERO); rett(c, 0, 11, p.w, 9, 3, '#fbc9b0'); c.fillStyle = '#e09473'; c.fillRect(2, 17, p.w - 4, 3);
      if (p.rovinata) { buco(c, [[24, 20], [41, 20], [38, 27], [42, 32], [35, p.h + 1], [27, p.h + 1], [29, 31], [22, 27]], '#4a2f22'); crepa(c, [[14, 20], [18, 28], [15, p.h]], [[p.w - 12, 20], [p.w - 16, 29]], [[9, 11], [13, 16], [10, 20]]); disco(c, 31, p.h + 3, 7, 3.4, NERO); disco(c, 31, p.h + 2.4, 5.6, 2.2, '#5d3c2b'); }
    } else if (p.aspetto === 'assicella') {
      rett(c, p.w / 2 - 5.4, p.h - 2, 10.8, 11, 2, NERO); rett(c, p.w / 2 - 4, p.h - 2, 8, 9.4, 1, '#8d96a6');
      rett(c, -0.4, -1.6, p.w + 0.8, p.h + 3.2, 3, NERO); rett(c, 1, 0, p.w - 2, p.h, 2, '#ecc795'); c.fillStyle = '#f9e3bd'; c.fillRect(2, 0, p.w - 4, 3.4); c.fillStyle = '#c79a62'; c.fillRect(2, p.h - 3, p.w - 4, 3);
    } else if (p.aspetto === 'perline') perline(c, p);
    else if (p.aspetto === 'muro') muro(c, p);
    else if (p.aspetto === 'tegola' || p.aspetto === 'ardesia') coppi(c, p);
    else if (p.aspetto === 'casetta') { // casetta per uccelli
      const casa = [[1, 9], [13, 0], [25, 9], [25, 25], [1, 25]], falda = () => { c.moveTo(-1.5, 10.5); c.lineTo(13, 0.5); c.lineTo(27.5, 10.5); };
      tratto(c, NERO, 2.6, () => { c.moveTo(13, -9); c.lineTo(13, 0); }); tratto(c, NERO, 3.6, () => { casa.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); });
      poli(c, casa, '#f0cf9a'); c.fillStyle = '#ddb57b'; c.fillRect(1, 21.4, 24, 3.6); c.fillRect(21.6, 9, 3.4, 13);
      disco(c, 13, 13.6, 4.1, undefined, '#4a2f25'); tratto(c, NERO, 6.4, falda); tratto(c, '#fdebc8', 3.4, falda);
    } else if (p.aspetto === 'staffa') { // piastra avvitata al muro, chiude di lato il ripiano
      const [m, chiaro, scuro] = FISSO.metallo; rett(c, -1.6, -1.6, p.w + 3.2, p.h + 3.2, 4, NERO); rett(c, 0, 0, p.w, p.h, 3, m); c.fillStyle = chiaro; c.fillRect(1, 0, p.w - 2, 4); c.fillStyle = scuro; c.fillRect(1, p.h - 5, p.w - 2, 5);
      for (const y of [13, p.h - 13]) { disco(c, p.w / 2, y, 3.6, 3.6, scuro); tratto(c, chiaro, 1.4, () => { c.moveTo(p.w / 2 - 2, y - 1.4); c.lineTo(p.w / 2 + 2, y + 1.4); }); }
    } else if (p.aspetto === 'scatolaFissa') {
      const [m, chiaro, scuro] = FISSO.metallo; tratto(c, NERO, 2.6, () => { c.moveTo(13, -9); c.lineTo(13, 0); });
      rett(c, -1.6, -1.6, 29.2, 29.2, 4, NERO); rett(c, 0, 0, 26, 26, 2.5, m); c.fillStyle = scuro; c.fillRect(0, 21, 26, 5); c.fillStyle = chiaro; c.fillRect(1, 0, 24, 3.4);
      poli(c, [[14.6, 6.4], [8, 15], [12.4, 15], [11, 21], [18, 11.8], [13.6, 11.8]], scuro); for (const x of [3.4, 22.6]) disco(c, x, 6.6, 1.2, undefined, scuro);
    }
    else if (p.aspetto === 'montante') { // le colonne finiscono sotto il cappello
      const giu = p.h > p.w; rett(c, -1.6, giu ? -3 : -1.6, p.w + 3.2, p.h + (giu ? 4.6 : 3.2), 3, NERO); rett(c, 0, giu ? -3 : 0, p.w, p.h + (giu ? 3 : 0), 2, FISSO.legno[0]); c.fillStyle = FISSO.legno[1]; if (giu) c.fillRect(0.6, 0, 3, p.h - 1); else c.fillRect(1, 0, p.w - 2, 3.6);
    } else if (p.aspetto === 'sportello') {
      rett(c, -0.6, -1.6, p.w + 1.2, p.h + 3.2, 3, NERO); rett(c, 1, 0, p.w - 2, p.h, 2, '#ecc795'); c.fillStyle = '#f9e3bd'; c.fillRect(2, 0, p.w - 4, 3.4); c.fillStyle = '#c79a62'; c.fillRect(2, p.h - 3, p.w - 4, 3); rett(c, p.w / 2 - 5, p.h - 5.4, 10, 3, 1.5, '#8a6236');
    } else if (p.v) cartello(c, p);
    else if (p.dentro) pezzo(c, p);
    else if (p.aspetto === 'rotolo') { // il rotolo appeso al soffitto, da cui scende la carta
      rett(c, -9, p.h / 2 - 5, p.w + 18, 10, 4, NERO); rett(c, -7.4, p.h / 2 - 3.4, p.w + 14.8, 6.8, 3, '#c3cbc6');
      rett(c, -1.6, -1.6, p.w + 3.2, p.h + 3.2, 11, NERO); rett(c, 0, 0, p.w, p.h, 10, FISSO.metallo[0]); c.fillStyle = FISSO.metallo[1]; c.fillRect(6, 3, p.w - 12, 4); c.fillStyle = FISSO.metallo[2]; c.fillRect(3, p.h - 9, p.w - 6, 6);
    } else if (p.aspetto === 'carta') { // ogni strappo copre il bordo di quello sopra: solo l'ultimo resta sfrangiato
      const orlo = [[p.w, p.h], [p.w - 6, p.h - 3], [p.w - 12, p.h + 1], [p.w - 20, p.h - 3], [12, p.h + 1], [5, p.h - 3], [0, p.h]];
      c.lineJoin = 'round'; tratto(c, NERO, 3.2, () => { c.moveTo(p.w, 0); for (const q of orlo) c.lineTo(...q); c.lineTo(0, 0); }); poli(c, [[0, -5], [p.w, -5], ...orlo], '#f7f4ec');
      c.fillStyle = '#e3e7e4'; c.fillRect(p.w - 8, -5, 7, p.h + 1); c.setLineDash([3, 3]); tratto(c, '#b9c0be', 1.3, () => { c.moveTo(2, 0); c.lineTo(p.w - 2, 0); }); c.setLineDash([]);
      disco(c, 17, 21, 3.6, 3, '#dfe6ea'); for (const [x, y] of [[12, 16], [17, 14.4], [22, 16]]) disco(c, x, y, 1.6, 1.8, '#dfe6ea'); // zampine in rilievo
    } else if (p.aspetto === 'telo') {
      rett(c, -9.6, -3.6, p.w + 19.2, 11.2, 5, NERO); rett(c, -8, -2, p.w + 16, 8, 3.5, '#c3cbc6');
      if (p.rovinata) { // resta il portasciugamani, con due brandelli di telo
        c.fillStyle = '#8e9a96'; c.fillRect(-5, 3.4, p.w + 10, 2);
        for (const [x, w, h] of [[12, 13, 13], [66, 17, 10]]) buco(c, [[x, -1], [x + w, -1], [x + w - 1, h * 0.6], [x + w * 0.62, h * 0.5], [x + w * 0.45, h], [x + 1, h * 0.7]], '#f4a68f');
        crepa(c, [[45, -2], [49, 1.6], [45, 6]]); c.restore(); return;
      }
      rett(c, -1.6, -1.6, p.w + 3.2, p.h + 3.2, 3, NERO); c.save(); rett(c, 0, 0, p.w, p.h, 2); c.clip();
      c.fillStyle = '#f4a68f'; c.fillRect(0, 0, p.w, p.h); c.fillStyle = '#fdcbb9'; c.fillRect(0, 0, p.w, 6); c.fillStyle = '#fff1dc'; c.fillRect(0, p.h - 17, p.w, 4); c.fillRect(0, p.h - 10, p.w, 3); c.fillStyle = '#d07d68'; for (let x = 1; x < p.w; x += 5) c.fillRect(x, p.h - 4, 2, 4);
      c.restore();
    } else if (p.aspetto === 'cartone') {
      rett(c, -1.6, -1.6, p.w + 3.2, p.h + 3.2, 3, NERO); rett(c, 0, 0, p.w, p.h, 2, '#ecc795'); c.fillStyle = '#c79a62'; c.fillRect(0, p.h - 5, p.w, 5);
      tratto(c, '#a8743c', 1.4, () => { for (let x = 3; x < p.w - 3; x += 8) { c.moveTo(x, p.h - 1); c.lineTo(x + 4, p.h - 5); c.lineTo(x + 8 > p.w ? p.w : x + 8, p.h - 1); } });
      c.fillStyle = '#f3e4c8'; c.fillRect(p.w / 2 - 11, 0, 22, p.h);
    } else {
      for (const x of [20, p.w - 28]) { rett(c, x - 1.4, p.h - 2, 10.8, 17, 2, NERO); rett(c, x, p.h - 2, 8, 15.4, 1, '#8d96a6'); }
      rett(c, -1.6, -1.6, p.w + 3.2, p.h + 3.2, 4, NERO); rett(c, 0, 0, p.w, p.h, 3, FISSO.legno[0]); c.fillStyle = FISSO.legno[1]; c.fillRect(1, 0, p.w - 2, 4.5); c.fillStyle = FISSO.legno[2]; c.fillRect(1, p.h - 4, p.w - 2, 4);
      tratto(c, FISSO.legno[2], 1.2, () => { c.moveTo(14, 8); c.lineTo(58, 8); c.moveTo(74, 9.4); c.lineTo(p.w - 12, 9.4); });
    }
    c.restore();
  }

  Object.assign(D, { FISSO, cuscino, fondale, carrucole, cavi, piattaforma });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
