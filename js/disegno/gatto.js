/* Peng: il gatto, da ogni lato e in ogni mossa. */
(function (L, D) {
  'use strict';
  const { ZAMPATA } = L;
  const { NERO, TAU, tratto, disco, poli, rett } = D;

  // Origine fra le zampe; alto circa 58 unità. Siamese: corpo crema, estremità scure.
  const CREMA = '#f3e4c8', CREMA_OMBRA = '#d8bf9b', SEAL = '#46302b', SEAL_LUCE = '#5f443c', IRIDE = '#58b7ea';
  function gatto(c, o) {
    const { dir = 1, passo = 0, moto = 0, sparo = 0, t = 0, erba = false, ko = false, scatola = false, felice = false, furia = false, soffio = false, inGioco = false, slancio = false, muro = false, frena = false, mancina = false } = o; // mancina = graffia con l'altra zampa
    if (scatola && !ko) { scatolaViva(c, { passo, moto, sparo, t, felice }); return; }
    if (furia && !ko) { sdraiato(c, { dir, t }); return; }
    if (soffio && !ko) { soffiante(c, { dir, t }); return; }
    // In gioco: di lato quando si muove, di spalle da fermo, mentre graffia e quando il muso toccherebbe la parete.
    if (inGioco && !ko && !felice) { if (moto && sparo <= 0 && !muro) diLato(c, { dir, passo, t, erba, slancio, frena }); else diSpalle(c, { dir, passo, moto, sparo, t, mancina }); return; }
    c.save(); c.scale(dir, 1);
    const salto = moto ? Math.abs(Math.sin(passo)) * (felice ? 7 : 2.2) : Math.sin(t * 2.4) * 0.5; // in festa si muove a balzelli
    const oscilla = Math.sin(t * (moto ? 9 : 2.6)) * 4;
    const coda = () => { c.moveTo(-8, -9); c.bezierCurveTo(-22, -8, -27, -20 + oscilla, -20 + oscilla * 0.6, -33); };
    tratto(c, NERO, 8, coda); tratto(c, SEAL, 5.4, coda);
    // zampe
    for (const s of [-1, 1]) {
      const alza = moto ? Math.max(0, Math.sin(passo + (s > 0 ? 0 : Math.PI))) * 5 : 0, av = moto ? Math.cos(passo + (s > 0 ? 0 : Math.PI)) * 4 : 0;
      disco(c, s * 6 + av, -3.4 - alza, 7, 4.6, NERO); disco(c, s * 6 + av, -3.6 - alza, 5.7, 3.4, SEAL);
    }
    c.translate(0, -salto);
    // corpo
    disco(c, 0, -15.5, 13.6, 13.4, NERO); disco(c, 0, -15.5, 12.2, 12, CREMA);
    c.save(); c.beginPath(); c.ellipse(0, -15.5, 12.2, 12, 0, 0, TAU); c.clip();
    c.fillStyle = CREMA_OMBRA; c.beginPath(); c.ellipse(0, -15.5, 14, 14, 0, 0, TAU); c.ellipse(-dir * 4, -18, 13, 13, 0, 0, TAU, true); c.fill('evenodd');
    c.restore();
    // braccia: quella davanti graffia (nel titolo), tutte e due si alzano per festeggiare o quando viene colpito
    const zampata = sparo > 0 && !ko, su = zampata || felice, alzato = (d) => felice || ko || (zampata && d > 0);
    for (const d of [-1, 1]) {
      if (alzato(d)) continue;
      const br = () => { c.moveTo(d * 9, -20); c.quadraticCurveTo(d * 14, -17, d * 12 + (moto ? Math.sin(passo + d) * 3 : 0), -11); };
      tratto(c, NERO, 8, br); tratto(c, SEAL, 5.4, br);
    }
    // braccia alzate: dietro la testa, così il muso resta scoperto; davanti solo quando viene colpito
    const alzate = () => {
      for (const d of [-1, 1]) {
        if (!alzato(d)) continue;
        // graffio di lato, festa in alto, colpito a braccia larghe
        const [x, y, a] = zampata ? [23, -55, 0.22] : ko ? [d * 24, -27 + Math.sin(t * 34 + d) * 5, d * 1.25] : [d * 25, -47 + Math.sin(t * 13 + d) * 2, d * 0.28];
        const br = () => { c.moveTo(d * 10, -21); c.lineTo(x - Math.sin(a) * 4, y + Math.cos(a) * 4); };
        tratto(c, NERO, 11, br); tratto(c, SEAL, 8.2, br); zampina(c, x, y, a, zampata ? 1 : 0);
      }
    };
    if (!ko) alzate();
    disco(c, 0, -25, 11, 5, CREMA_OMBRA); // collo
    // fazzoletto da esploratore
    poli(c, [[-10, -26], [11, -26], [3, -15]], NERO); poli(c, [[-8.4, -25.6], [9.2, -25.6], [2.8, -17]], '#d63a35');
    c.translate(1.5, 0);
    testa(c, { dir, moto, t, erba, ko, felice, su });
    c.translate(-1.5, 0);
    if (ko) alzate();
    c.restore();
  }
  // Zampa di gatto vista da dietro: corta e tonda, dita appena accennate, unghie piccole e curve.
  function zampina(c, x, y, a, unghie = 1) {
    const r = 5.5;
    c.save(); c.translate(x, y); c.rotate(a);
    if (unghie > 0.3) for (const k of [-1, 0, 1]) {
      c.beginPath(); c.moveTo(k * 3.3 - 1.2, -r + 1.6); c.quadraticCurveTo(k * 3.5 - 1.3, -r - 2.2 * unghie, k * 3.6 + 1.3, -r - 3.7 * unghie + Math.abs(k)); c.quadraticCurveTo(k * 3.4 + 0.6, -r - 1, k * 3.3 + 1.3, -r + 1.6); c.closePath();
      c.lineJoin = 'round'; c.lineWidth = 2.4; c.strokeStyle = NERO; c.stroke(); c.fillStyle = '#fffaf0'; c.fill();
    }
    for (const [piu, col] of [[1.35, NERO], [0, SEAL]]) { disco(c, 0, 0, r + piu, r * 0.92 + piu, col); for (const k of [-1, 0, 1]) disco(c, k * 3.3, -r * 0.5 + Math.abs(k) * 1.2, 2.5 + piu, 2.5 + piu, col); }
    tratto(c, NERO, 1, () => { for (const k of [-1, 1]) { c.moveTo(k * 1.7, -r * 0.5 - 2); c.lineTo(k * 1.65, -r * 0.5 - 0.5); } });
    c.restore();
  }
  // Da fermo e mentre graffia il gatto guarda il muro: il muso intero si vede solo nelle animazioni speciali.
  function diSpalle(c, { dir, passo, moto, sparo, t, mancina }) {
    const lato = mancina ? -1 : 1; c.save(); c.scale(dir, 1);
    const salto = moto ? Math.abs(Math.sin(passo)) * 2.2 : Math.sin(t * 2.4) * 0.5;
    // piedi: quello alzato mostra i polpastrelli
    for (const s of [-1, 1]) {
      const f = passo + (s > 0 ? 0 : Math.PI), alza = moto ? Math.max(0, Math.sin(f)) * 5 : 0, x = s * 6 + (moto ? Math.cos(f) * 4 : 0);
      disco(c, x, -3.4 - alza, 7, 4.6, NERO); disco(c, x, -3.6 - alza, 5.7, 3.4, SEAL);
      if (alza > 1.5) { disco(c, x, -3 - alza, 2.2, 1.5, '#a06a62'); for (const k of [-1, 0, 1]) disco(c, x + k * 2.4, -5.4 - alza + Math.abs(k) * 0.6, 0.9, 0.9, '#a06a62'); }
    }
    c.translate(0, -salto);
    // braccia, dalla parte del muro: il corpo e la testa le coprono in parte
    const zampata = sparo > 0, u = zampata ? 1 - Math.min(1, sparo / ZAMPATA) : 1; // u: da 0 a 1 lungo il gesto
    const su = u < 0.2 ? Math.sin(u / 0.2 * Math.PI / 2) : u < 0.62 ? 1 : (1 + Math.cos((u - 0.62) / 0.38 * Math.PI)) / 2;
    const gratta = Math.max(0, Math.min(1, (u - 0.2) / 0.42));
    c.rotate(-0.13 * lato * su * (zampata ? 1 : 0)); // il corpo accompagna
    for (const d of [-1, 1]) {
      if (zampata && d === lato) continue;
      const br = () => { c.moveTo(d * 9, -20); c.quadraticCurveTo(d * 15, -17, d * 13 + (moto ? Math.sin(passo + d) * 3 : 0), -10.5); };
      tratto(c, NERO, 8, br); tratto(c, SEAL, 5.4, br);
    }
    if (zampata) {
      // sale di lato fino all'orecchio, gratta verso il basso, torna giù
      const x = 13 + 8.4 * su + Math.sin(Math.PI * su) * 3, y = -10.5 - 45 * su + gratta * 6;
      const arto = () => { c.moveTo(lato * 10, -23); c.lineTo(lato * (x - 1.4 * su), y + 4 * su); }, w = 6.4 + 3 * su;
      tratto(c, NERO, w + 2.8, arto); tratto(c, SEAL, w, arto);
      zampina(c, lato * x, y, lato * (0.22 + (1 - su) * 2), su);
    }
    // schiena, con la riga più scura lungo la spina
    disco(c, 0, -15.5, 13.6, 13.4, NERO); disco(c, 0, -15.5, 12.2, 12, CREMA);
    c.save(); c.beginPath(); c.ellipse(0, -15.5, 12.2, 12, 0, 0, TAU); c.clip();
    c.fillStyle = CREMA_OMBRA; c.beginPath(); c.ellipse(0, -15.5, 14, 14, 0, 0, TAU); c.ellipse(-dir * 4, -18, 13, 13, 0, 0, TAU, true); c.fill('evenodd');
    disco(c, 0, -14, 4.6, 14, CREMA_OMBRA); disco(c, 0, -8, 3, 7, '#bd9f7c');
    c.restore();
    // testa: camminando si gira appena verso la direzione di marcia
    c.save(); c.translate(moto ? 2.6 : 0.8, 0);
    tratto(c, 'rgba(255,255,255,.75)', 0.8, () => { for (const s of [-1, 1]) for (const a of [-1, 1]) { c.moveTo(s * 15, -31 + a); c.lineTo(s * 23 + (moto ? 1.5 : 0), -31.6 + a * 2.6); } });
    for (const s of [-1, 1]) {
      const scatto = !moto && Math.sin(t * 0.9 + s) > 0.985 ? s * 2.5 : 0; // ogni tanto muove un orecchio
      poli(c, [[s * 16.5, -38], [s * 15.6 + scatto, -59], [s * 3, -48.5]], NERO);
      poli(c, [[s * 14.8, -40], [s * 14.4 + scatto, -55.6], [s * 5, -48]], SEAL);
    }
    disco(c, 0, -37, 18.2, 15, NERO); disco(c, 0, -37, 16.8, 13.6, CREMA);
    c.save(); c.beginPath(); c.ellipse(0, -37, 16.8, 13.6, 0, 0, TAU); c.clip();
    c.fillStyle = CREMA_OMBRA; c.beginPath(); c.ellipse(0, -37, 18, 15, 0, 0, TAU); c.ellipse(-dir * 3, -40, 17, 14, 0, 0, TAU, true); c.fill('evenodd');
    // la nuca scurisce fra le orecchie e scende verso il collo
    for (const [w, h, col] of [[15, 1, '#dcc4a0'], [11.5, 0.86, '#b79a7c'], [8, 0.7, '#8a6b58']]) { c.fillStyle = col; c.beginPath(); c.moveTo(-w, -54); c.bezierCurveTo(-w, -54 + 14 * h, -w * 0.3, -54 + 12 * h, 0, -54 + 29 * h); c.bezierCurveTo(w * 0.3, -54 + 12 * h, w, -54 + 14 * h, w, -54); c.fill(); }
    c.restore();
    c.restore();
    // fazzoletto annodato dietro
    const nodo = moto ? Math.sin(passo * 2) * 1.6 : 0;
    poli(c, [[-1, -23], [-9.5, -12.5 + nodo], [-2, -13.5 + nodo]], NERO); poli(c, [[1, -23], [9.5, -13.5 - nodo], [2.4, -12.5 - nodo]], NERO);
    tratto(c, NERO, 6, () => { c.moveTo(-10.5, -25.2); c.quadraticCurveTo(0, -20.6, 10.5, -25.2); }); tratto(c, '#d63a35', 3.6, () => { c.moveTo(-10.5, -25.2); c.quadraticCurveTo(0, -20.6, 10.5, -25.2); });
    poli(c, [[-1, -21.4], [-7.6, -13.8 + nodo], [-2.8, -14.8 + nodo]], '#d63a35'); poli(c, [[1, -21.4], [7.6, -14.8 - nodo], [3, -13.8 - nodo]], '#b82d2b');
    disco(c, 0, -22.6, 3.9, 3.3, NERO); disco(c, 0, -22.6, 2.7, 2.1, '#d63a35');
    // coda, in primo piano
    const oscilla = Math.sin(t * (moto ? 9 : 2.6)) * 4;
    const coda = () => { c.moveTo(-1, -6.5); c.bezierCurveTo(-13, -1.5, -27, -7, -25 + oscilla * 0.4, -18); c.quadraticCurveTo(-24 + oscilla * 0.6, -25, -19 + oscilla, -31); };
    tratto(c, NERO, 8, coda); tratto(c, SEAL, 5.4, coda);
    c.restore();
  }
  // In cammino il gatto si vede di lato, a quattro zampe; nello scatto si allunga.
  // frena = scivola su una pozza puntando le zampe in avanti
  function diLato(c, { dir, passo, t, erba, slancio, frena }) {
    const LONTANO = '#38251f', b = slancio || frena ? 2 : -Math.abs(Math.sin(passo)) * 2.4;
    c.save(); c.scale(dir, 1); c.translate(-3, 0); if (slancio) { c.translate(0, -5); c.scale(1.14, 0.9); } if (frena) { c.translate(-4, 0); c.rotate(-0.13); }
    // coda
    const o = Math.sin(t * 9) * 4;
    const coda = () => { c.moveTo(-17, -22 + b); if (slancio) c.bezierCurveTo(-27, -27, -36, -24, -45, -27 + o * 0.6); else c.bezierCurveTo(-29, -22 + b, -33, -34 + o, -27 + o * 0.7, -46); };
    tratto(c, NERO, 8, coda); tratto(c, SEAL, 5.4, coda);
    // zampe in diagonale: il piede torna indietro a terra e va avanti sollevato
    const gamba = (hx, f, col, davanti) => {
      const av = slancio ? (davanti ? 14 : -13) : frena ? (davanti ? 13 : 10) + (col === SEAL ? 0 : 4) : Math.cos(f) * 8.5, su = slancio ? 4 : frena ? (davanti ? -1.5 : 0.5) : Math.max(0, -Math.sin(f)) * 6, x = hx + av, y = -3 - su;
      const g = () => { c.moveTo(hx, -15 + b); c.quadraticCurveTo(hx + av * 0.35 + (davanti ? 2 : -2.6), -9 - su * 0.5, x, y - 0.6); };
      tratto(c, NERO, 8.6, g); disco(c, x + 1.9, y + 0.3, 5.7, 3.9, NERO); tratto(c, col, 5.8, g); disco(c, x + 1.9, y + 0.1, 4.4, 2.6, col);
    };
    gamba(9, passo + Math.PI, LONTANO, true); gamba(-10, passo, LONTANO, false);
    gamba(6, passo, SEAL, true); gamba(-13, passo + Math.PI, SEAL, false);
    c.translate(0, b);
    // corpo
    const forme = [[-10, -20.5, 11.2, 10], [-2, -20.5, 13, 9.2], [5.5, -22, 10, 10.2]];
    for (const [x, y, rx, ry] of forme) disco(c, x, y, rx + 1.4, ry + 1.4, NERO);
    for (const [x, y, rx, ry] of forme) disco(c, x, y, rx, ry, CREMA);
    c.save(); c.beginPath(); for (const [x, y, rx, ry] of forme) { c.moveTo(x + rx, y); c.ellipse(x, y, rx, ry, 0, 0, TAU); } c.clip();
    disco(c, -5, -32, 17, 5.4, '#dcc4a0'); disco(c, -3, -9, 22, 5.6, CREMA_OMBRA); // schiena appena più scura, pancia in ombra
    c.restore();
    tratto(c, '#c9ab84', 1.5, () => c.arc(-11, -17.5, 8, -Math.PI * 0.42, Math.PI * 0.28)); // coscia
    // fazzoletto, con le punte che volano all'indietro
    const v = Math.sin(t * 17) * 2.4;
    poli(c, [[4, -34], [-11, -36 + v], [-9, -30 + v * 0.6]], NERO); poli(c, [[4, -32], [-8, -28 - v * 0.6], [-3.5, -24.5 - v * 0.4]], NERO);
    poli(c, [[3, -33.4], [-8.6, -34.8 + v], [-7.4, -31.4 + v * 0.6]], '#d63a35'); poli(c, [[3, -31.4], [-5.6, -28 - v * 0.6], [-3, -26.4 - v * 0.4]], '#b82d2b');
    const fascia = () => { c.moveTo(3.4, -33); c.quadraticCurveTo(6, -25, 14.5, -21.5); }; tratto(c, NERO, 7, fascia); tratto(c, '#d63a35', 4.2, fascia);
    disco(c, 3.4, -33, 3.6, 3.4, NERO); disco(c, 3.4, -33, 2.3, 2.1, '#d63a35');
    // testa di profilo
    c.translate(14.5, -35.5); c.rotate(slancio ? 0.06 : Math.sin(passo * 2) * 0.03);
    poli(c, [[-1, -9], [7.4, -24.5], [11.4, -7]], NERO); poli(c, [[1.4, -10], [7, -20.8], [9.6, -8]], LONTANO);
    disco(c, 0, 0, 14.6, 13.6, NERO); disco(c, 11.4, 4.2, 7.6, 6.4, NERO); disco(c, 0, 0, 13.2, 12.2, CREMA); disco(c, 11.4, 4.2, 6.2, 5, CREMA);
    c.save(); c.beginPath(); c.ellipse(0, 0, 13.2, 12.2, 0, 0, TAU); c.moveTo(17.6, 4.2); c.ellipse(11.4, 4.2, 6.2, 5, 0, 0, TAU); c.clip();
    disco(c, -3, 11, 14, 5, CREMA_OMBRA); disco(c, 12.4, 1, 12, 10.6, SEAL); disco(c, 8, -9, 5.4, 6, SEAL); disco(c, 13.4, 5, 5.6, 4.2, SEAL_LUCE);
    c.restore();
    poli(c, [[-11.4, -6], [-7.6, -25.6], [4.6, -11.4]], NERO); poli(c, [[-9.4, -7.8], [-6.8, -22], [2.4, -11.4]], SEAL); poli(c, [[-7, -10], [-5.8, -18], [-0.8, -11.4]], '#a06a62');
    const batte = (t % 3.7) < 0.12;
    disco(c, 6.6, -1.8, 3.9, batte ? 0.8 : 4.5, IRIDE);
    if (!batte) { disco(c, 7.8, -1.8, erba ? 2.8 : 1.4, 3.4, '#101522'); disco(c, 5.7, -3.6, 1.1, 1.1, '#fff'); }
    poli(c, [[16, 1], [18.8, 1.8], [17, 4]], '#1f1312');
    tratto(c, '#1f1312', 1, () => { c.moveTo(16.8, 3.8); c.quadraticCurveTo(15.4, 7, 11.6, 6.4); });
    tratto(c, 'rgba(255,255,255,.75)', 0.7, () => { for (const a of [-1, 1]) { c.moveTo(11, 4 + a); c.lineTo(-1, 4.6 + a * 3); } });
    c.restore();
  }
  // Centro della testa in (0, -37), orecchie in alto.
  function testa(c, { dir = 1, moto = 0, t = 0, erba = false, ko = false, felice = false, su = false, furia = false, basse = false }) {
    if (basse) for (const s of [-1, 1]) { // orecchie schiacciate
      poli(c, [[s * 17, -36], [s * 31, -45.5], [s * 7, -51.5]], NERO); poli(c, [[s * 16, -38.4], [s * 27.4, -44.8], [s * 9, -49.6]], SEAL);
    } else for (const s of [-1, 1]) {
      poli(c, [[s * 16.5, -38], [s * 15.6, -59], [s * 3, -48.5]], NERO);
      poli(c, [[s * 14.8, -40], [s * 14.4, -55.6], [s * 5, -48]], SEAL);
      poli(c, [[s * 13, -44], [s * 12.9, -52], [s * 7.6, -47.5]], '#a06a62');
    }
    disco(c, 0, -37, 18.2, 15, NERO); disco(c, 0, -37, 16.8, 13.6, CREMA);
    c.save(); c.beginPath(); c.ellipse(0, -37, 16.8, 13.6, 0, 0, TAU); c.clip();
    c.fillStyle = CREMA_OMBRA; c.beginPath(); c.ellipse(0, -37, 18, 15, 0, 0, TAU); c.ellipse(-dir * 3, -40, 17, 14, 0, 0, TAU, true); c.fill('evenodd');
    disco(c, 3, -33, 12.2, 11, SEAL); disco(c, 2.6, -42, 6, 8, SEAL); disco(c, 3, -30.5, 7.6, 5.4, SEAL_LUCE);
    c.restore();
    // occhi
    for (const s of [-1, 1]) {
      const x = 3 + s * 6.4, y = -38;
      if (ko) { tratto(c, CREMA, 1.8, () => { c.moveTo(x - 2.6, y - 2.6); c.lineTo(x + 2.6, y + 2.6); c.moveTo(x + 2.6, y - 2.6); c.lineTo(x - 2.6, y + 2.6); }); continue; }
      if (felice) { tratto(c, IRIDE, 2, () => { c.moveTo(x - 3.2, y + 1); c.quadraticCurveTo(x, y - 4, x + 3.2, y + 1); }); continue; }
      const batte = !moto && (t % 3.7) < 0.12;
      disco(c, x, y, 4.1, batte ? 0.8 : 4.3, IRIDE);
      if (batte) continue;
      disco(c, x + 0.7, y - (su ? 1.4 : 0), erba ? 3.2 : 1.5, 3.2, '#101522');
      disco(c, x - 1, y - 1.7, 1.1, 1.1, '#fff');
    }
    if (basse) for (const s of [-1, 1]) tratto(c, NERO, 2.4, () => { c.moveTo(3 + s * 2, -40.4); c.lineTo(3 + s * 11, -44.6); }); // sguardo cattivo
    poli(c, [[1.2, -32.8], [5, -32.8], [3.1, -30.8]], '#1f1312');
    if (furia) { disco(c, 3.1, -26.9, 4, 3.7, '#1f1312'); disco(c, 3.1, -26.2, 2.7, 2.3, '#c4505a'); for (const d of [-1, 1]) poli(c, [[3.1 + d * 2.9, -29.6], [3.1 + d * 1.1, -30], [3.1 + d * 2, -26.8]], '#fffaf0'); }
    else tratto(c, '#1f1312', 1, () => { c.moveTo(3.1, -30.8); c.quadraticCurveTo(1.6, -27.6, -0.4, -29.2); c.moveTo(3.1, -30.8); c.quadraticCurveTo(4.6, -27.6, 6.6, -29.2); });
    tratto(c, 'rgba(255,255,255,.75)', 0.7, () => { for (const s of [-1, 1]) for (const a of [-1, 1]) { c.moveTo(3 + s * 8, -31 + a); c.lineTo(3 + s * 21, -32 + a * 3); } });
  }
  // Le sventagliate nell'aria: mostrano fin dove arrivano le zampe.
  function sventagliate(c, t) {
    for (let i = 0; i < 3; i++) {
      const f = t * 5.5 + i / 3, giro = Math.floor(f), q = f - giro, verso = (giro + i) % 2 ? 1 : -1, x = ((giro * 7 + i * 13) % 5 - 2) * 9, y = -50 - (giro * 5 + i * 3) % 4 * 3;
      c.globalAlpha = 1 - q;
      for (const k of [-1, 0, 1]) { const u = () => { c.moveTo(x - verso * 13, y + k * 5 + 5); c.quadraticCurveTo(x, y + k * 5 - 9, x - verso * 13 + verso * 26 * Math.min(1, q * 2.5 + 0.3), y + k * 5 - 1); }; tratto(c, NERO, 3.6, u); tratto(c, '#fff4dc', 1.9, u); }
    }
    c.globalAlpha = 1;
  }
  // Pancia all'aria: sdraiato sulla schiena, quattro zampe che graffiano verso l'alto.
  function sdraiato(c, { dir, t }) {
    c.save(); c.scale(dir, 1); c.translate(Math.sin(t * 47) * 0.8, 0);
    const coda = () => { c.moveTo(-20, -7); c.bezierCurveTo(-30, -2, -38, -4, -41, -13 + Math.sin(t * 19) * 5); };
    tratto(c, NERO, 8, coda); tratto(c, SEAL, 5.4, coda);
    const zampa = (i, x, y) => {
      const f = t * 27 + i * 1.9, tx = x + (i - 1.5) * 4 + Math.sin(f) * 9, ty = -44 - Math.cos(f * 0.5 + i) * 10, gx = x + (i < 2 ? -3 : 3), gy = (y + ty) / 2;
      const br = () => { c.moveTo(x, y); c.quadraticCurveTo(gx, gy, tx, ty); };
      tratto(c, NERO, 11, br); tratto(c, SEAL, 8.2, br); zampina(c, tx, ty, Math.atan2(ty - gy, tx - gx) + Math.PI / 2);
    };
    zampa(1, -9, -15); zampa(3, 8, -17); // quelle dietro
    disco(c, -5, -11.6, 21.4, 12.8, NERO); disco(c, -5, -11.6, 20, 11.4, CREMA);
    c.save(); c.beginPath(); c.ellipse(-5, -11.6, 20, 11.4, 0, 0, TAU); c.clip();
    c.fillStyle = CREMA_OMBRA; c.beginPath(); c.ellipse(-5, -11.6, 22, 14, 0, 0, TAU); c.ellipse(-5, -16, 21, 12.6, 0, 0, TAU, true); c.fill('evenodd');
    c.restore();
    zampa(0, -16, -13); zampa(2, 3, -18);
    poli(c, [[8, -23], [15, -25], [15, -3], [7, -6]], NERO); poli(c, [[9.2, -21.6], [14, -23], [14, -5], [8.6, -7]], '#d63a35');
    c.translate(24, -17); c.rotate(1.32 + Math.sin(t * 31) * 0.05); c.scale(0.94, 0.94); c.translate(-1.5, 37);
    testa(c, { dir, moto: 1, t, erba: true, furia: true });
    c.restore();
    c.save(); c.scale(dir, 1); sventagliate(c, t); c.restore();
  }
  // Soffio: schiena arcuata, pelo ritto, coda a scovolino.
  function soffiante(c, { dir, t }) {
    const trema = Math.sin(t * 61) * 0.7;
    // contorno peloso lungo una curva: punte alterne verso l'esterno
    const punte = (f, n, da, a, alt) => { const p = []; for (let i = 0; i <= n; i++) { const u = da + (a - da) * i / n, [x, y] = f(u), [x2, y2] = f(u + 0.01), l = Math.hypot(x2 - x, y2 - y) || 1, h = i % 2 ? alt + Math.sin(t * 50 + i * 2) * 0.8 : 0; p.push([x + (y2 - y) / l * h, y - (x2 - x) / l * h]); } return p; };
    const bez = (p) => (u) => { const v = 1 - u; return [0, 1].map((k) => v * v * v * p[0][k] + 3 * v * v * u * p[1][k] + 3 * v * u * u * p[2][k] + u * u * u * p[3][k]); };
    c.save(); c.scale(dir, 1); c.translate(trema, 0);
    // coda
    const sx = bez([[-21, -20], [-38, -26], [-35, -52], [-26, -72]]), dx = bez([[-26, -72], [-20, -54], [-24, -38], [-12, -28]]);
    const coda = [...punte(sx, 12, 0, 1, 4.5), ...punte(dx, 12, 0, 1, 4.5)];
    c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = NERO; poli(c, coda); c.stroke(); poli(c, coda, SEAL);
    // zampe tese, in punta di piedi
    for (const [x, q, luce] of [[-13, -9, 0], [13, 8, 0], [-19, -21, 1], [7, 3, 1]]) { const g = () => { c.moveTo(x, -20); c.lineTo(q, -3); }; tratto(c, NERO, 9, g); disco(c, q + 1.5, -2.6, 5.8, 3.8, NERO); tratto(c, luce ? SEAL : '#38251f', 6.2, g); disco(c, q + 1.5, -2.8, 4.4, 2.5, luce ? SEAL : '#38251f'); }
    // corpo ad arco
    const dorso = bez([[-25, -16], [-27, -62], [10, -70], [22, -26]]), corpo = [...punte(dorso, 22, 0, 1, 5.5), [14, -17], [4, -25], [-6, -27], [-14, -22], [-19, -14]];
    c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = NERO; poli(c, corpo); c.stroke(); poli(c, corpo, CREMA);
    c.save(); poli(c, corpo); c.clip(); disco(c, -3, -18, 21, 15, CREMA_OMBRA); poli(c, punte(dorso, 22, 0.12, 0.8, 7).concat([[4, -47], [-12, -44]]), 'rgba(70,48,43,.55)'); c.restore();
    // fazzoletto e testa bassa in avanti
    poli(c, [[10, -36], [24, -14], [8, -13]], NERO); poli(c, [[11, -32], [21, -15.6], [10, -14.8]], '#d63a35');
    c.save(); c.translate(26, -27); c.rotate(0.1); c.scale(0.94, 0.94); c.translate(-1.5, 37);
    testa(c, { dir, moto: 1, t, furia: true, basse: true });
    c.restore();
    // il fiato, solo vicino alla bocca: l'area resta invisibile
    for (let i = 0; i < 3; i++) { const q = (t * 3.2 + i / 3) % 1, y = -18 + (i - 1) * 7; c.globalAlpha = 1 - q; const g = () => { c.moveTo(48 + q * 13, y); c.quadraticCurveTo(53 + q * 13, y + (i - 1) * 2 - 3, 58 + q * 15, y + (i - 1) * 4); }; tratto(c, NERO, 4, g); tratto(c, '#fff4dc', 2.2, g); }
    c.globalAlpha = 1;
    c.restore();
  }
  // Con la scatola il gatto non si vede: solo cartone, e la zampa che spunta per graffiare.
  function scatolaViva(c, { passo, moto, sparo, t, felice }) {
    c.save();
    c.translate(0, moto ? -Math.abs(Math.sin(passo)) * 3.4 : 0);
    c.rotate(moto ? Math.sin(passo) * 0.07 : Math.max(0, Math.sin(t * 1.7) - 0.93) * Math.sin(t * 40) * 0.5); // ogni tanto si agita
    // falda dietro e interno
    poli(c, [[-20, -36], [20, -36], [16, -45], [-16, -45]], NERO); poli(c, [[-18, -36], [18, -36], [14.6, -43.4], [-14.6, -43.4]], '#b98449');
    poli(c, [[-20, -37], [20, -37], [17, -40.5], [-17, -40.5]], '#4a2f22');
    const zampa = (x, piega, su) => {
      const y = -34 - 34 * su, xp = x - piega * 0.3;
      const br = () => { c.moveTo(x, -32); c.quadraticCurveTo(x + piega, (y - 32) / 2, xp, y); };
      tratto(c, NERO, 11, br); tratto(c, SEAL, 8.2, br); zampina(c, xp, y, -piega * 0.03, felice ? 0 : 1);
    };
    if (felice) { zampa(-9, -4, 0.62 + Math.sin(t * 14) * 0.16); zampa(9, 4, 0.62 - Math.sin(t * 14) * 0.16); }
    else if (sparo > 0) zampa(0, 7, Math.min(1, 1.9 * Math.sin(Math.PI * Math.min(1, sparo / ZAMPATA))));
    // fronte
    rett(c, -22.5, -38, 45, 39.5, 2.5, NERO); rett(c, -21, -36.5, 42, 36.5, 1.5, '#d8a86c');
    c.fillStyle = '#c08c50'; c.fillRect(12, -36.5, 9, 36.5); c.fillStyle = '#eccb95'; c.fillRect(-21, -36.5, 42, 2);
    c.fillStyle = '#f0d9ae'; c.fillRect(-4, -36.5, 8, 11); rett(c, -7, -21.5, 14, 6, 3, '#4a2f22');
    tratto(c, '#8f6235', 1.8, () => { for (const x of [-14.5, -8.5]) { c.moveTo(x, -4); c.lineTo(x, -11); c.moveTo(x - 2, -8.6); c.lineTo(x, -11.2); c.lineTo(x + 2, -8.6); } });
    // falde laterali, aperte
    for (const d of [-1, 1]) {
      poli(c, [[d * 21, -38.5], [d * 32, -33], [d * 30, -27.5], [d * 21, -32]], NERO);
      poli(c, [[d * 21.5, -36.6], [d * 29.8, -32.4], [d * 28.8, -29.8], [d * 21.5, -33.6]], '#eccb95');
    }
    c.restore();
  }

  Object.assign(D, { IRIDE, gatto });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
