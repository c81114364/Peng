/* Peng: ruota panoramica, accalappiagatti, zampilli e cancello del parco. Le regole sono in regole/parco.js. */
(function (L, D) {
  'use strict';
  const { RUOTA, ZAMPILLO, RETINO, zampillo } = L, { NERO, PAV, TAU, disco, poli, rett, tratto, rete } = D;

  // colore, luce sopra, ombra sotto. Scuro = fisso, chiaro = si rompe, come in piattaforme.js.
  const FERRO = ['#454b69', '#717a9e', '#2f3450'], RAMO = ['#594639', '#806a54', '#3d2f28'], ASSE = ['#edc48e', '#fbe3b8', '#bf935a'], OTTONE = ['#f2d27c', '#fdedb4', '#c49a42'];
  const CABINA = { fissa: ['#4b4b78', '#7b7bae', '#34345a'], rotta: ['#f6ddb0', '#fff5da', '#cfa66c'] };
  const TELAIO = '#8b83a8', TELAIO2 = '#756d94'; // della ruota: tono su tono con il cielo, perché non ferma niente

  function ruota(c, st) {
    if (!st.muove.ruota) return; const { x, r } = RUOTA, y = RUOTA.y - 13; // le cabine pendono un po' sotto il cerchio
    tratto(c, TELAIO2, 9, () => { c.moveTo(x, y); c.lineTo(x - 84, PAV); c.moveTo(x, y); c.lineTo(x + 84, PAV); }); tratto(c, TELAIO2, 5, () => { c.moveTo(x - 60, PAV - 98); c.lineTo(x + 60, PAV - 98); });
    tratto(c, TELAIO, 6, () => c.ellipse(x, y, r, r, 0, 0, TAU)); tratto(c, TELAIO, 3, () => { c.moveTo(x + r - 15, y); c.ellipse(x, y, r - 15, r - 15, 0, 0, TAU); for (let i = 0; i < 12; i++) { const a = st.giro + i * TAU / 12; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } });
    for (let i = 0; i < 24; i++) { const a = st.giro + (i + 0.5) * TAU / 24; disco(c, x + Math.cos(a) * r, y + Math.sin(a) * r, 2.3, undefined, i % 2 ? '#f6dfae' : '#e7b6b0'); } // lampadine
    disco(c, x, y, 13, undefined, TELAIO2); disco(c, x, y, 6, undefined, '#b3acc9');
  }
  function cabina(c, p) { // una barchetta appesa al cerchio
    const [base, luce, ombra] = p.colpi ? CABINA.rotta : CABINA.fissa, { w, h } = p, m = w / 2; tratto(c, TELAIO, 3, () => { c.moveTo(7, 0); c.lineTo(m, h / 2 - 13); c.lineTo(w - 7, 0); }); disco(c, m, h / 2 - 13, 4.4, undefined, TELAIO2);
    rett(c, -1.6, -1.6, w + 3.2, h + 3.2, [4, 4, 13, 13], NERO); c.save(); rett(c, 0, 0, w, h, [3, 3, 12, 12], base); c.clip(); c.fillStyle = luce; c.fillRect(0, 0, w, 4); c.fillStyle = ombra; c.fillRect(0, h - 4.4, w, 5); c.fillRect(0, 7, w, 1.8); for (const x of [14, w - 15.6]) c.fillRect(x, 7, 1.8, h); c.restore();
  }

  function ramo(c, p) {
    const [base, luce, ombra] = RAMO, { w, h } = p, sx = p.x <= 0, r = sx ? [0, 8, 8, 0] : [8, 0, 0, 8];
    rett(c, -1.6, -1.6, w + 3.2, h + 3.2, r, NERO); rett(c, 0, 0, w, h, r, base); c.fillStyle = luce; c.fillRect(sx ? 0 : 6, 0, w - 6, 3); c.fillStyle = ombra; c.fillRect(sx ? 0 : 6, h - 3, w - 6, 3);
    tratto(c, ombra, 1.4, () => { for (let x = 14; x < w - 16; x += 26) { c.moveTo(x, 6); c.lineTo(x + 13, 6.6); c.moveTo(x + 9, 9); c.lineTo(x + 19, 8.6); } });
    for (let i = 0; i < 4; i++) { const x = 16 + i * (w - 32) / 3, y = h + 3 + (i % 2) * 3; disco(c, x, y, 9, 5.4, '#3f6650'); disco(c, x + 7, y + 3, 6, 4, '#4d7a5d'); } // foglie che pendono, senza contorno
  }
  function asse(c, p) {
    const [base, luce, ombra] = ASSE, { w, h } = p; if (p.corda) tratto(c, '#8a7a86', 3, () => { c.moveTo(p.corda, -p.y - 4); c.lineTo(p.corda, 0); });
    rett(c, -1.4, -1.4, w + 2.8, h + 2.8, 3, NERO); rett(c, 0.4, 0, w - 0.8, h, 2, base); c.fillStyle = luce; c.fillRect(1.5, 0, w - 3, 3.4); c.fillStyle = ombra; c.fillRect(1.5, h - 3, w - 3, 3); if (p.corda) disco(c, p.corda, 1, 3.4, 2.6, '#8a7a86');
  }

  // Ogni vasca a terra non ferma niente; quella che sta per partire ribolle, e il getto ha il contorno dell'acqua che spinge.
  function zampilli(c, st) {
    const z = st.zampilli; if (!z) return; const { x: quale, cima: fino, getto } = zampillo(z), attesa = ZAMPILLO.turno - ZAMPILLO.acceso;
    for (const { x } of z.vasche) { disco(c, x, PAV + 7, 41, 9, '#6f7a93'); disco(c, x, PAV + 5.4, 38, 7, '#98a3b8'); disco(c, x, PAV + 5.4, 32, 5, '#4f93ae'); disco(c, x - 7, PAV + 4.4, 14, 1.8, 'rgba(255,255,255,.35)'); }
    if (getto < 0) { const q = 1 + getto / attesa; for (let i = 0; i < 7; i++) { const f = (st.mondo * 2.6 + i * 0.37) % 1, x = quale + ((i * 13) % 37) - 18, y = PAV + 4 - f * (14 + 40 * q); disco(c, x, y, 5.2 * (1 - f * 0.5), undefined, '#25567c'); disco(c, x, y, 3.9 * (1 - f * 0.5), undefined, '#b5e6f4'); } return; }
    const su = Math.min(1, getto / 0.22, (ZAMPILLO.acceso - getto) / 0.18 + 0.12), alto = (PAV - fino - 6) * su, onda = Math.sin(st.mondo * 22) * 1.6, l = ZAMPILLO.largo, cima = PAV + 4 - alto;
    const sagoma = () => { c.beginPath(); c.moveTo(quale - l, PAV + 5); c.bezierCurveTo(quale - l + 7, PAV - alto * 0.4, quale - l + 3 + onda, PAV - alto * 0.75, quale - l - 5, cima + 20); c.quadraticCurveTo(quale - l - 7, cima + 2, quale - 9, cima + 3); c.quadraticCurveTo(quale, cima - 11 + onda, quale + 9, cima + 3); c.quadraticCurveTo(quale + l + 7, cima + 2, quale + l + 5, cima + 20); c.bezierCurveTo(quale + l - 3 + onda, PAV - alto * 0.75, quale + l - 7, PAV - alto * 0.4, quale + l, PAV + 5); c.closePath(); };
    sagoma(); c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#25567c'; c.stroke(); c.fillStyle = '#86cbe2'; c.fill(); c.save(); sagoma(); c.clip();
    tratto(c, '#c9eef8', 3, () => { for (let i = 0; i < 9; i++) { const y = PAV - ((st.mondo * 520 + i * 97) % (alto + 60)), x = quale + ((i * 17) % 33) - 16; c.moveTo(x, y); c.lineTo(x, y - 26); } }); c.fillStyle = 'rgba(37,86,124,.18)'; c.fillRect(quale + l * 0.45, cima, l, alto + 8); c.restore();
    for (const [a, b, r] of [[-17, 6, 7], [-4, -1, 8], [10, 2, 7.4], [20, 9, 5.4]]) disco(c, quale + a, cima + b + onda, r, undefined, '#e4f7fc');
    disco(c, quale, PAV + 4, l + 7, 4.6, '#e4f7fc');
  }

  // L'ombra cresce fino alla larghezza vera della rete: il bordo tratteggiato la mostra per intero da subito. Sta sotto il gatto.
  function ombraRete(c, st) {
    const r = st.retino; if (!r || r.fase !== 'ombra') return; const q = 1 - Math.max(0, r.t) / RETINO.avviso, y = PAV + 6;
    disco(c, r.x, y, 14 + (RETINO.bordo - 14) * q, 2.6 + 6 * q, `rgba(30,12,24,${0.3 + 0.3 * q})`); c.save(); c.setLineDash([7, 5]); c.strokeStyle = Math.sin(st.mondo * (12 + 14 * q)) > 0 ? '#fff4dc' : '#d9534a'; c.lineWidth = 2.6; c.beginPath(); c.ellipse(r.x, y, RETINO.bordo, 9, 0, 0, TAU); c.stroke(); c.restore();
  }
  // La rete spunta in cima al campo insieme all'ombra, cala alla fine dell'avviso e poi risale. Sta davanti a tutto.
  const CADE = 0.28, SPUNTA = 40;
  function retino(c, st, finito) {
    const r = st.retino; if (!r || (st.catturato && !r.preso)) return; const terra = PAV + 8, sparisce = finito ? (st.fase === 'ripulito' ? 700 * (st.tFase / 0.5) ** 2 : 999) : 0;
    if (sparisce > 700 || r.fase === 'attesa') return;
    if (r.preso) rete(c, r.x, terra, CADE + (st.fase === 'finita' ? 9 : st.tFase));
    else if (r.fase === 'ombra') { const q = Math.max(0, CADE - r.t), sporge = SPUNTA * Math.min(1, (RETINO.avviso - r.t) / 0.25) * (1 - q / CADE); rete(c, r.x + (q ? 0 : Math.sin(st.mondo * 30) * 1.6), terra, q, sparisce - sporge); }
    else if (r.fase === 'giu') rete(c, r.x, terra, CADE + RETINO.giu - r.t, sparisce);
    else rete(c, r.x, terra, 9, 700 * (1 - r.t / RETINO.su) ** 2 + sparisce);
  }

  function pilastro(c, p) {
    const [base, luce, ombra] = FERRO, { w, h } = p; rett(c, -1.6, -4, w + 3.2, h + 5.6, 2, NERO); c.fillStyle = base; c.fillRect(0, -4, w, h + 4); c.fillStyle = luce; c.fillRect(0, -4, 2.6, h + 4); c.fillStyle = ombra; c.fillRect(w - 2.6, -4, 2.6, h + 4);
    c.fillStyle = luce; for (const y of [30, h - 46]) c.fillRect(0, y, w, 3); rett(c, -3.6, h - 9.6, w + 7.2, 11.2, 3, NERO); rett(c, -2, h - 8, w + 4, 8, 2, base); c.fillStyle = luce; c.fillRect(-1, h - 8, w + 2, 2.4);
  }
  // Le sbarre girano sul pilastro. Aperte non fermano più niente: niente contorno e colore dello sfondo.
  function sbarra(c, p) {
    const [base, luce, ombra] = FERRO, { w, h } = p, a = p.apertura; c.save(); if (p.lato > 0) { c.translate(w, 0); c.scale(-1, 1); } c.rotate(a * a * 1.5);
    if (!p.chiusa) rett(c, -1.6, -1.6, w + 3.2, h + 3.2, 2, NERO); else c.globalAlpha = 1 - a * 0.45; rett(c, 0, 0, w, h, 1, base); c.fillStyle = luce; c.fillRect(0, 0, w, 3); c.fillStyle = ombra; c.fillRect(0, h - 3, w, 3); for (let x = 9; x < w - 4; x += 13) disco(c, x, h / 2, 2.6, undefined, luce); c.restore();
  }
  function lucchetto(c, p) {
    const [base, luce, ombra] = OTTONE, { w, h } = p, m = w / 2; for (const [col, lw] of [[NERO, 8], ['#a9b0c4', 4.6]]) tratto(c, col, lw, () => { c.moveTo(m - 7.5, 2); c.lineTo(m - 7.5, -3); c.arc(m, -3, 7.5, Math.PI, 0); c.lineTo(m + 7.5, 2); });
    rett(c, -1.6, -1.6, w + 3.2, h + 3.2, 6, NERO); rett(c, 0, 0, w, h, 5, base); c.fillStyle = luce; c.fillRect(3, 0, w - 6, 4); c.fillStyle = ombra; c.fillRect(3, h - 4, w - 6, 4); disco(c, m, h * 0.42, 3.4, undefined, NERO); poli(c, [[m - 1.4, h * 0.42], [m + 1.4, h * 0.42], [m + 2.4, h * 0.72], [m - 2.4, h * 0.72]], NERO);
  }

  const pezziParco = { cabina, ramo, asse, pilastro, sbarra, lucchetto }; // li chiama piattaforme.js

  Object.assign(D, { ruota, zampilli, ombraRete, retino, pezziParco });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
