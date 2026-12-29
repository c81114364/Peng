/* Peng: gli oggetti e le icone dei miglioramenti. */
(function (L, D) {
  'use strict';
  const { OGGETTI } = L;
  const { IRIDE, TAU, NERO, poli, rett, tratto, disco } = D;

  const CASELLA = { graffio: '#c8453b', difesa: '#3c74b8', tempo: '#c98a14', vita: '#b8407a', scatola: '#2c7f74' };

  function grafia(c, tipo) { // dentro un quadrato di 24 unità centrato in 0,0
    const crema = '#fff4dc';
    const unghiate = (x, alto, basso, passo, w, incl) => { for (const k of [-1, 0, 1]) { const q = x + k * passo, m = (alto + basso) / 2 + k; poli(c, [[q + incl, alto + Math.abs(k) * 1.6], [q + w, m], [q - incl, basso - Math.abs(k) * 1.6], [q - w, m]], crema); } };
    switch (tipo) {
      case 'doppio': unghiate(-6, -10, 10, 3.5, 1.5, 1); unghiate(6, -10, 10, 3.5, 1.5, 1); break;
      case 'artiglio': c.fillStyle = crema; c.fillRect(-11, -11, 22, 3.4); for (const k of [-1, 0, 1]) poli(c, [[k * 6 - 2.3, -7], [k * 6 + 2.3, -7], [k * 6 + 0.6, 10 - Math.abs(k) * 3]], crema); break;
      case 'tiragraffi':
        rett(c, -9, 7.5, 18, 3.6, 1.4, crema); rett(c, -7, -11, 14, 3.6, 1.4, crema); rett(c, -3.6, -7.4, 7.2, 15, 0, '#e2b36f');
        tratto(c, '#8a5a2c', 1.2, () => { for (let y = -5.4; y < 7; y += 3) { c.moveTo(-3.4, y + 1); c.lineTo(3.4, y - 1); } }); break;
      case 'scatola': poli(c, [[-9, -4], [-12, -9], [-3, -9], [0, -4]], '#eac58c'); poli(c, [[9, -4], [12, -9], [3, -9], [0, -4]], '#eac58c'); rett(c, -9, -4, 18, 14, 1, '#d2a066'); c.fillStyle = crema; c.fillRect(-2, -4, 4, 14); break;
      case 'scatto':
        disco(c, 4, 3.6, 5, 4.2, crema); for (const [x, y] of [[-1, -1.4], [2.4, -4.4], [6.6, -4], [9.6, -0.6]]) disco(c, x, y, 1.9, 2.4, crema);
        tratto(c, crema, 2, () => { c.moveTo(-11, -4); c.lineTo(-5, -4); c.moveTo(-11, 1); c.lineTo(-4, 1); c.moveTo(-10, 6); c.lineTo(-4, 6); }); break;
      case 'pancia':
        tratto(c, crema, 3.4, () => { for (const [x, q] of [[-7, -9], [-2.6, -3.6], [2.6, 3.6], [7, 9]]) { c.moveTo(x, 5); c.lineTo(q, -4); } });
        for (const q of [-9, -3.6, 3.6, 9]) { disco(c, q, -4.6, 2.5, 2.5, crema); tratto(c, crema, 1.2, () => { for (const k of [-1, 0, 1]) { c.moveTo(q + k * 1.5, -6); c.lineTo(q + k * 2, -10.4 + Math.abs(k)); } }); }
        disco(c, 0, 6.6, 11, 4.8, crema); break;
      case 'soffio':
        tratto(c, crema, 3.2, () => { c.moveTo(-7, 9.5); c.lineTo(-7, 1); c.moveTo(4.6, 9.5); c.lineTo(4.6, 1); c.moveTo(-7.4, 1); c.quadraticCurveTo(-12.4, -3, -9.6, -10.4); });
        poli(c, [[-9, 4], [-8, -3], [-6.4, -4], [-6, -7.6], [-3.4, -6], [-1.6, -9.4], [0.4, -6.2], [3.4, -8], [4, -4.4], [7, -4], [7, 3], [1.4, 0.6], [-3.4, 0.6]], crema);
        disco(c, 8.4, 1, 4.2, 3.8, crema); poli(c, [[5, -1], [4.6, -4.8], [8, -2.4]], crema); poli(c, [[9, -2.4], [12.2, -4.4], [12, -0.4]], crema); break;
      case 'focus': c.fillStyle = crema; c.beginPath(); c.moveTo(-11, 0); c.quadraticCurveTo(0, -12, 11, 0); c.quadraticCurveTo(0, 12, -11, 0); c.fill(); disco(c, 0, 0, 5.4, 5.4, IRIDE); disco(c, 0, 0, 1.5, 4.8, '#101522'); break;
      case 'erba':
        tratto(c, '#e9f7c4', 2, () => { c.moveTo(0, 11); c.quadraticCurveTo(-1, 2, 0, -8); });
        for (const [x, y, a] of [[-5, 4, 0.5], [5, 1, -0.5], [-4.4, -4, 0.6], [4.4, -6.4, -0.7], [0, -9, 1.57]]) { c.save(); c.translate(x, y); c.rotate(a); disco(c, 0, 0, 5, 2.7, '#a3cf4a'); c.restore(); } break;
      case 'vita':
        c.fillStyle = crema; c.beginPath(); c.moveTo(0, 10); c.bezierCurveTo(-15, 0, -10, -11, -4, -7); c.quadraticCurveTo(-1, -6, 0, -3); c.quadraticCurveTo(1, -6, 4, -7); c.bezierCurveTo(10, -11, 15, 0, 0, 10); c.fill();
        c.fillStyle = CASELLA.vita; c.fillRect(-4.5, -0.6, 9, 2.4); c.fillRect(-1.2, -3.9, 2.4, 9); break;
      case 'gatto': disco(c, 0, 4.6, 6.4, 5.4, crema); for (const [x, y] of [[-8, -1], [-3, -6], [3, -6], [8, -1]]) disco(c, x, y, 2.4, 3.1, crema); break;
      case 'graffio': unghiate(0, -11, 11, 6.4, 2.4, 3); break;
      case 'durata': tratto(c, crema, 2.4, () => { c.arc(0, 1, 9, 0, TAU); c.moveTo(0, -4); c.lineTo(0, 1); c.lineTo(4, 3.6); c.moveTo(-3, -11); c.lineTo(3, -11); }); break;
    }
  }
  function gettone(c, tipo, lato) {
    const o = OGGETTI[tipo], col = CASELLA[(o && o.casella) || (CASELLA[tipo] ? tipo : { gatto: 'difesa', graffio: 'graffio', durata: 'tempo' }[tipo])], k = lato / 32;
    c.save(); c.scale(k, k);
    rett(c, -16, -16, 32, 32, 8, NERO); rett(c, -14.4, -14.4, 28.8, 28.8, 6.6, col);
    c.save(); rett(c, -14.4, -14.4, 28.8, 28.8, 6.6); c.clip(); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-15, -15, 30, 4); c.fillStyle = 'rgba(30,5,20,.22)'; c.fillRect(-15, 10.6, 30, 5); c.restore();
    c.scale(0.92, 0.92); grafia(c, tipo);
    c.restore();
  }

  Object.assign(D, { gettone });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
