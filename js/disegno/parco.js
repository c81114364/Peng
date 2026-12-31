/* Peng: ruota panoramica e cancello del parco. Le regole sono in regole/parco.js. */
(function (L, D) {
  'use strict';
  const { RUOTA } = L, { NERO, PAV, TAU, disco, poli, rett, tratto } = D;

  // colore, luce sopra, ombra sotto. Scuro = fisso, chiaro = si rompe, come in piattaforme.js.
  const FERRO = ['#454b69', '#717a9e', '#2f3450'], OTTONE = ['#f2d27c', '#fdedb4', '#c49a42'], VIMINI = ['#5b4163', '#9a78a0', '#3c2a47'];
  const TELAIO = '#8b83a8', TELAIO2 = '#756d94'; // della ruota: tono su tono con il cielo, perché non ferma niente
  const MANICO = 36; // quanto sale il manico di una cabina: lì è appesa al cerchio, sopra il gomitolo che porta

  function ruota(c, st) {
    if (!st.muove.ruota) return; const { x, r } = RUOTA, y = RUOTA.y - RUOTA.h / 2 - MANICO;
    tratto(c, TELAIO2, 9, () => { c.moveTo(x, y); c.lineTo(x - 96, PAV); c.moveTo(x, y); c.lineTo(x + 96, PAV); }); tratto(c, TELAIO2, 5, () => { c.moveTo(x - 72, PAV - 80); c.lineTo(x + 72, PAV - 80); });
    tratto(c, TELAIO, 6, () => c.ellipse(x, y, r, r, 0, 0, TAU)); tratto(c, TELAIO, 3, () => { c.moveTo(x + r - 16, y); c.ellipse(x, y, r - 16, r - 16, 0, 0, TAU); for (let i = 0; i < 12; i++) { const a = st.giro + i * TAU / 12; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } });
    for (let i = 0; i < 24; i++) { const a = st.giro + (i + 0.5) * TAU / 24; disco(c, x + Math.cos(a) * r, y + Math.sin(a) * r, 2.3, undefined, i % 2 ? '#f6dfae' : '#e7b6b0'); } // lampadine
    disco(c, x, y, 13, undefined, TELAIO2); disco(c, x, y, 6, undefined, '#b3acc9');
  }
  // Una cesta con il manico. davanti = solo la parte che copre il gomitolo portato. Rovesciata non ferma niente: niente contorno.
  function cabina(c, p, davanti) {
    const [base, luce, ombra] = VIMINI, { w, h } = p, m = w / 2, q = 1 - p.versa / RUOTA.versa, gira = p.versa ? p.verso * 2.4 * Math.sin(Math.PI * q) ** 0.6 : 0;
    const forma = (e, orlo) => { c.beginPath(); c.moveTo(-e, orlo - e); c.lineTo(w + e, orlo - e); c.lineTo(w - 5 + e, h - 7); c.quadraticCurveTo(w - 7 + e, h + e, w - 16, h + e); c.lineTo(16, h + e); c.quadraticCurveTo(7 - e, h + e, 5 - e, h - 7); c.closePath(); };
    if (!davanti) { tratto(c, TELAIO, 3.4, () => { c.moveTo(3, 2); c.quadraticCurveTo(4, -MANICO, m, -MANICO); c.quadraticCurveTo(w - 4, -MANICO, w - 3, 2); }); disco(c, m, -MANICO, 5, undefined, TELAIO2); }
    c.save(); if (gira) { c.translate(m, 6); c.rotate(gira); c.translate(-m, -6); } if (p.chiusa) c.globalAlpha = 0.8;
    if (!davanti) { if (!p.chiusa) { forma(1.7, 0); c.fillStyle = NERO; c.fill(); } forma(0, 0); c.fillStyle = ombra; c.fill(); }
    c.save(); forma(0, davanti ? 7 : 5); c.clip(); c.fillStyle = base; c.fillRect(0, 0, w, h); tratto(c, ombra, 1.6, () => { for (let x = 6; x < w; x += 9) { c.moveTo(x, 0); c.lineTo(x, h); } }); // vimini
    c.fillStyle = 'rgba(154,120,160,.55)'; for (let y = 9, i = 0; y < h; y += 5, i++) for (let x = i % 2 ? 6 : -3; x < w; x += 18) c.fillRect(x + 1, y, 7, 2.6); c.fillStyle = 'rgba(30,14,34,.3)'; c.fillRect(0, h - 5, w, 6); c.restore();
    rett(c, davanti ? 1 : 0, davanti ? 4 : 0, w - (davanti ? 2 : 0), 4.6, 2, luce); c.restore();
  }

  function pilastro(c, p) {
    const [base, luce, ombra] = FERRO, { w, h } = p; rett(c, -1.6, -4, w + 3.2, h + 5.6, 2, NERO); c.fillStyle = base; c.fillRect(0, -4, w, h + 4); c.fillStyle = luce; c.fillRect(0, -4, 2.6, h + 4); c.fillStyle = ombra; c.fillRect(w - 2.6, -4, 2.6, h + 4);
    c.fillStyle = luce; for (const y of [30, h - 46]) c.fillRect(0, y, w, 3); rett(c, -3.6, h - 9.6, w + 7.2, 11.2, 3, NERO); rett(c, -2, h - 8, w + 4, 8, 2, base); c.fillStyle = luce; c.fillRect(-1, h - 8, w + 2, 2.4);
  }
  // Dietro ai gomitoli, tono su tono: le aste del cancello, fin dove arrivano le celle. Non fermano niente.
  function gabbia(c, st) {
    const p = st.piattaforme.filter((q) => q.aspetto === 'pilastro'); if (!p.length) return;
    tratto(c, 'rgba(84,84,128,.34)', 3, () => { for (let i = 1; i < p.length; i++) { const da = p[i - 1].x + p[i - 1].w, l = p[i].x - da, fondo = Math.max(...st.celle[i - 1]) + 4; for (let k = 1; k < 7; k++) { c.moveTo(da + l * k / 7, 0); c.lineTo(da + l * k / 7, fondo); } } });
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

  const pezziParco = { cabina, pilastro, sbarra, lucchetto }; // li chiama piattaforme.js

  Object.assign(D, { ruota, cabina, gabbia, pezziParco });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
