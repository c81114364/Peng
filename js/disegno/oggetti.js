/* Peng: gli oggetti e le icone dei miglioramenti. */
(function (L, D) {
  'use strict';
  const { OGGETTI } = L;
  const { IRIDE, TAU, NERO, poli, rett, tratto, disco } = D;

  const CASELLA = { graffio: '#c8453b', difesa: '#3c74b8', tempo: '#c98a14', vita: '#b8407a', scatola: '#2c7f74', forbici: '#6d4ba3' };

  // L'icona di Furia felina: quattro strappi coi bordi frastagliati, uno per zampa.
  const STRAPPI = [
    [[-11.4, 5.6], [-11, 3.2], [-9.7, 1.9], [-10.6, 1.3], [-10, -0.1], [-8.6, -1.3], [-9.5, -1.9], [-9, -3.3], [-7.8, -4.6], [-8.4, -5.1], [-7.8, -6.2], [-6.6, -7.5], [-7, -8], [-5.4, -10.4], [-7.1, -8.9], [-8.1, -9], [-8.6, -7.4], [-9.5, -6.3], [-10.4, -6.4], [-10.6, -4.7], [-11.1, -3.4], [-11.9, -3.4], [-11.7, -1.6], [-11.8, -0.6], [-12.7, -0.7], [-12, 1.3]],
    [[-8.6, 10.6], [-7.7, 8], [-6.4, 6.1], [-6.8, 5.4], [-6.1, 3.9], [-4.6, 2], [-5.2, 1.3], [-4, -1], [-2.6, -2.9], [-3, -3.5], [-2.1, -5.2], [-0.5, -7], [-1, -7.7], [1.4, -11.6], [-0.4, -9.8], [-1.4, -9.8], [-2.5, -7.8], [-3.4, -6.5], [-4.5, -6.6], [-5.1, -4.3], [-6.1, -2.4], [-7, -2.4], [-7.3, 0], [-8, 2.9], [-9, 2.8], [-8.5, 5.6]],
    [[-2.8, 11.6], [-1.9, 9.3], [-0.5, 7.4], [-0.9, 6.8], [0.4, 4.3], [2.2, 2.6], [1.5, 1.8], [2.5, 0.1], [4.1, -1.7], [3.6, -2.4], [4.3, -3.4], [6.1, -4.9], [5.5, -5.7], [8.2, -9.6], [5.4, -7.2], [4.6, -7.2], [3.4, -5.3], [3.1, -4.9], [2, -5], [1.3, -2.8], [-0.1, -0.3], [-1.3, -0.5], [-1.3, 2.1], [-1.6, 3.4], [-2.7, 3.2], [-2.3, 6]],
    [[3.8, 11.2], [4.4, 9.2], [5.7, 8.1], [5, 7.4], [5.7, 6.1], [7.3, 5.2], [6.4, 4.4], [6.9, 3.7], [8.4, 2.7], [7.7, 2], [8.6, 0.5], [10.2, -0.5], [9.6, -1.1], [11.8, -3.8], [10.3, -2.8], [9.7, -2.8], [8.6, -1.6], [7.2, -0.2], [6.5, -0.3], [5.9, 1.2], [5.7, 1.7], [4.5, 1.4], [4.7, 3.3], [4.3, 4.7], [3.7, 4.6], [3.8, 6.5]],
  ];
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
      case 'pancia': for (const s of STRAPPI) poli(c, s, crema); break;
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
      case 'forbici':
        for (const v of [-1, 1]) { poli(c, [[v * -7.6, -11], [v * -4.4, -11.4], [v * 2.6, 3], [v * -0.4, 4.4]], crema); tratto(c, crema, 2.8, () => { c.ellipse(v * 4.8, 7.2, 3.3, 3.9, v * -0.5, 0, TAU); }); }
        disco(c, 0, -0.4, 1.3, 1.3, CASELLA.forbici); break;
      case 'gatto': disco(c, 0, 4.6, 6.4, 5.4, crema); for (const [x, y] of [[-8, -1], [-3, -6], [3, -6], [8, -1]]) disco(c, x, y, 2.4, 3.1, crema); break;
      case 'graffio': unghiate(0, -11, 11, 6.4, 2.4, 3); break;
      case 'durata': tratto(c, crema, 2.4, () => { c.arc(0, 1, 9, 0, TAU); c.moveTo(0, -4); c.lineTo(0, 1); c.lineTo(4, 3.6); c.moveTo(-3, -11); c.lineTo(3, -11); }); break;
    }
  }
  // Gli oggetti che danno solo punti si vedono così come sono, senza la tessera colorata degli altri.
  function topolino(c, passo, corre) { // guarda a destra; passo = quanta strada ha fatto
    const giro = passo * 0.16, zampe = [[-7, 0], [-3.4, 2.4], [3.4, 3.6], [6.6, 1.2]].map(([x, f]) => (corre ? [x + Math.sin(giro + f) * 3, 8.6 - Math.max(0, Math.cos(giro + f)) * 2.4] : [x * 1.25, 9]));
    const coda = () => { c.moveTo(-10, 4); c.bezierCurveTo(-17, 6, -14, -4 + Math.sin(giro) * 2, -21, -5); };
    tratto(c, NERO, 5, coda); for (const [x, y] of zampe) disco(c, x, y, 3.8, 3.1, NERO);
    disco(c, -1.5, 1, 12, 8.8, NERO); poli(c, [[4, -7], [17, 2.6], [15, 6.4], [4, 9]], NERO); for (const [x, y] of [[1, -7.6], [6.4, -7]]) disco(c, x, y, 5.6, 5.8, NERO);
    tratto(c, '#f0a3a8', 2.2, coda); for (const [x, y] of zampe) disco(c, x, y, 2.3, 1.7, '#f0a3a8');
    disco(c, 1, -7.6, 4, 4.2, '#a39db3'); disco(c, -1.5, 1, 10.4, 7.2, '#c3bdd0'); poli(c, [[3, -5.4], [15, 3], [14, 5], [3, 7.6]], '#c3bdd0'); disco(c, -2.4, 4.6, 7.4, 3.2, '#ded9e6');
    disco(c, 6.4, -7, 4, 4.2, '#c3bdd0'); disco(c, 6.6, -6.6, 2.4, 2.7, '#f0a3a8'); disco(c, 9, 0.4, 1.5, 1.8, NERO); disco(c, 15, 3.4, 1.9, 1.7, '#e2727c');
  }
  function croccantini(c) { // tre bocconi: due sotto e uno sopra
    for (const [x, y, a] of [[-6.6, 4.4, 0.2], [6.8, 4, -0.3], [0.2, -5, 0.1]]) {
      c.save(); c.translate(x, y); c.rotate(a);
      for (const [q, col] of [[1.7, NERO], [0, '#c98544']]) for (let i = 0; i < 4; i++) disco(c, Math.cos(i * TAU / 4) * 3.4, Math.sin(i * TAU / 4) * 3.4, 3.6 + q, 3.6 + q, col);
      disco(c, 0, 0, 3.6, 3.6, '#c98544'); tratto(c, '#eab678', 1.6, () => { c.arc(0, 0, 4.6, 3.5, 4.8); }); disco(c, 0, 0, 1.9, 1.9, '#8f5626'); c.restore();
    }
  }
  function lisca(c) {
    const osso = () => { c.moveTo(-10, 0); c.lineTo(6, 0); for (const [x, h] of [[-5.6, 4], [-1.4, 6], [2.8, 6.6]]) { c.moveTo(x - 1.6, -h); c.lineTo(x, 0); c.lineTo(x - 1.6, h); } };
    const testa = (q, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(5 - q, -7 - q); c.quadraticCurveTo(14 + q, -6 - q, 15.4 + q, 1); c.quadraticCurveTo(13 + q, 6 + q, 5 - q, 7 + q); c.closePath(); c.fill(); };
    const coda = (q, col) => poli(c, [[-8 + q, 0], [-15 - q, -7 - q], [-13, 0], [-15 - q, 7 + q]], col);
    c.save(); c.rotate(-0.35); tratto(c, NERO, 5.6, osso); testa(1.7, NERO); coda(1.7, NERO); tratto(c, NERO, 3.4, () => { c.moveTo(-8, 0); c.lineTo(-15, -7); c.lineTo(-13, 0); c.lineTo(-15, 7); c.closePath(); });
    tratto(c, '#fbf3df', 2.5, osso); testa(0, '#fbf3df'); coda(0, '#fbf3df'); disco(c, 9.6, -1.6, 1.9, 1.9, NERO); c.restore();
  }
  const SCIOLTI = { topolino: (c) => topolino(c, 0, false), croccantini, lisca };
  function gettone(c, tipo, lato) {
    if (SCIOLTI[tipo]) { c.save(); c.scale(lato / 34, lato / 34); SCIOLTI[tipo](c); c.restore(); return; }
    const o = OGGETTI[tipo], col = CASELLA[(o && o.casella) || (CASELLA[tipo] ? tipo : { gatto: 'difesa', graffio: 'graffio', durata: 'tempo' }[tipo])], k = lato / 32;
    c.save(); c.scale(k, k);
    rett(c, -16, -16, 32, 32, 8, NERO); rett(c, -14.4, -14.4, 28.8, 28.8, 6.6, col);
    c.save(); rett(c, -14.4, -14.4, 28.8, 28.8, 6.6); c.clip(); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-15, -15, 30, 4); c.fillStyle = 'rgba(30,5,20,.22)'; c.fillRect(-15, 10.6, 30, 5); c.restore();
    c.scale(0.92, 0.92); grafia(c, tipo);
    c.restore();
  }

  Object.assign(D, { gettone, topolino });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
