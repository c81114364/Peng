/* Peng: il graffio che sale e il segno che resta sul muro. */
(function (L, D) {
  'use strict';
  const { GRAFFIO } = L;
  const { NERO, PAV, poli, disco } = D;

  const caso = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v) - 0.5; };
  // Un'unghiata: striscia dai bordi frastagliati, appuntita alle due estremità.
  function unghiata(c, x, alto, basso, largo, seme) {
    const n = Math.max(2, Math.round((basso - alto) / 11)), dx = [], sx = [];
    for (let i = 0; i <= n; i++) {
      const y = alto + (basso - alto) * i / n, w = largo * Math.min(1, (y - alto) / 16 + 0.12, (basso - y) / 12 + 0.2);
      // I bordi seguono l'altezza sul muro: mentre il graffio sale, la parte già fatta non trema.
      const q = Math.round(y / 11);
      sx.push([x - w + caso(q, seme) * w * 0.9, y]); dx.unshift([x + w + caso(q, seme + 5) * w * 0.9, y]);
    }
    poli(c, [...sx, ...dx]);
  }
  const SOTTO = { tiragraffi: '#ffb070', artiglio: '#ffe59a', carta: '#fff4dc', legno: '#f6d9a4', stoffa: '#fff4dc', piastrelle: '#fff4dc' };   // quello che si vede sotto lo strappo
  const UNGHIE = { tiragraffi: '#ff8a3c', artiglio: '#ffd045' };
  function strappo(c, a, basso, t, apertura = 1, materiale = 'carta') {
    const sotto = SOTTO[a.tipo] || SOTTO[materiale];
    const largo = 1.75 * apertura, seme = a.id % 97;
    for (const k of [-1, 0, 1]) {
      const x = a.x + k * GRAFFIO.unghia, alto = a.y + [9, 3, 14][k + 1], fine = basso - [9, 0, 16][k + 1];
      if (fine - alto < 8) continue;
      // Ombra solo a sinistra: è un solco nel muro, non un oggetto appoggiato sopra.
      c.save(); c.translate(-1.5, 0); unghiata(c, x, alto - 1, fine + 1, largo + 0.5, seme + k); c.fillStyle = NERO; c.fill(); c.restore();
      unghiata(c, x, alto, fine, largo, seme + k); c.fillStyle = sotto; c.fill();
    }
    // le unghie in cima, ricurve
    for (const k of [-1, 0, 1]) {
      const x = a.x + k * GRAFFIO.unghia, y = a.y + [6, 0, 11][k + 1];
      c.beginPath(); c.moveTo(x - 2.6, y + 12); c.quadraticCurveTo(x - 3.6, y + 3, x + 3.2, y - 1); c.quadraticCurveTo(x + 0.6, y + 5, x + 2.4, y + 12); c.quadraticCurveTo(x, y + 14.5, x - 2.6, y + 12); c.closePath();
      c.lineJoin = 'round'; c.lineWidth = 2.6; c.strokeStyle = NERO; c.stroke(); c.fillStyle = UNGHIE[a.tipo] || '#ffffff'; c.fill();
    }
    if (!a.appeso) for (let i = 0; i < 4; i++) disco(c, a.x + Math.sin(t * 31 + i * 2.1) * 13, a.y + 14 + i * 8, 1.7 - i * 0.2, undefined, sotto);
  }
  function graffio(c, a, t, materiale) {
    // Appeso: lo strappo si allarga, poi si richiude in proporzione al tempo che resta.
    const apertura = a.appeso > 0 ? 0.45 + 0.9 * Math.min(1, a.appeso / GRAFFIO.appeso) : 1;
    strappo(c, a, PAV - 6, t, apertura, materiale);
  }
  // Il segno che resta sul muro: tenue, per non confondersi con un graffio vivo.
  function segno(c, s, materiale) {
    const stoffa = materiale === 'stoffa', largo = stoffa ? 2.1 : 1.1, scuro = stoffa ? 'rgba(30,14,44,.5)' : 'rgba(18,14,34,.3)'; // la stoffa resta aperta
    for (const k of [-1, 0, 1]) {
      const x = s.x + k * GRAFFIO.unghia, alto = Math.max(2, s.y + [11, 4, 16][k + 1]); if (PAV - 28 - alto < 8) continue;
      for (const [dx, col] of [[0.8, 'rgba(255,244,220,.16)'], [0, scuro]]) { unghiata(c, x + dx, alto, PAV - 29, largo, s.id % 97 + k); c.fillStyle = col; c.fill(); }
    }
  }

  Object.assign(D, { strappo, graffio, segno });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
