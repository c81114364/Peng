/* Peng: tutto il disegno su canvas. Unità del campo: 800 x 450. */
(function (globale) {
  'use strict';
  const { CAMPO, GOMITOLI, TAGLIE, OGGETTI, LIVELLI } = globale.Logica;
  const STANZE_NOMI = globale.Logica.STANZE;
  const TAU = Math.PI * 2;
  // Le stanze sono disegnate per un campo largo 800 con il pavimento a 412. In verticale se ne vede un pezzo, sceso di GIU pixel:
  // muri e cielo continuano verso l'alto fino a -GIU. In orizzontale GIU è 0. COLMO = altezza del campo dove finisce il cielo del tetto.
  let W, H, PAV, GIU, COLMO;
  function misure() { W = CAMPO.w; H = CAMPO.h; PAV = CAMPO.pavimento; GIU = PAV - 412; COLMO = GIU ? 300 : 208; chiaveFondo = ''; } // da richiamare quando cambia il campo
  const NERO = '#2a1a1c';

  // base, ombra, luce
  const LANA = {
    XL: ['#d63a35', '#a3222b', '#f47a68'],
    L: ['#ef7d2d', '#bd5419', '#ffb16c'],
    M: ['#f3c23a', '#c58d1c', '#ffe388'],
    S: ['#a3cf4a', '#6f9a2a', '#d3ee97'],
    XS: ['#f28bb1', '#c15680', '#ffc6d9'],
  };
  const STANZE = [
    { muro: '#2f8186', riga: '#368b8f', scuro: '#256a70', zoccolo: '#e9dcc0', legno: '#b8743f', fuga: '#9a5b2e' },
    { muro: '#46639b', riga: '#4e6ca5', scuro: '#3a5486', zoccolo: '#d9cdb4', legno: '#8f5a3a', fuga: '#75462b' },
    { muro: '#383f6e', riga: '#414979', scuro: '#2b3158', zoccolo: '#6a5a63', legno: '#6d4a44', fuga: '#573833' },
    { muro: '#3f7a5a', riga: '#478463', scuro: '#2d5b43', zoccolo: '#74b152', legno: '#5c9642', fuga: '#4b8036' },
    { muro: '#75608d', riga: '#5f769c', scuro: '#4c3d63', zoccolo: '#b08a80', legno: '#8d7c80', fuga: '#72636a' },
    { muro: '#7a5a5c', riga: '#826265', scuro: '#553c42', zoccolo: '#4a333a', legno: '#b59a84', fuga: '#8f7264' },
    { muro: '#85506b', riga: '#8d5873', scuro: '#5f364d', zoccolo: '#e3cdd0', legno: '#a48d97', fuga: '#8a727d' },
    { muro: '#66704e', riga: '#6d7755', scuro: '#465033', zoccolo: '#d6d0b6', legno: '#bfb79a', fuga: '#a0987c' },
    { muro: '#4b6b80', riga: '#527489', scuro: '#364f60', zoccolo: '#e2d6c2', legno: '#a8764f', fuga: '#8a5d3b' },
    { muro: '#86693f', riga: '#8f7247', scuro: '#5d4629', zoccolo: '#e6d7b4', legno: '#7d4f3a', fuga: '#643e2d' },
    { muro: '#7f4e52', riga: '#89575b', scuro: '#5b3843', zoccolo: '#76808f', legno: '#a5674f', fuga: '#7f4a3a' },
  ];
  // Il secondo livello di ogni stanza è a un'altra ora del giorno.
  const ORE = [
    [{ cielo: ['#a9dcea', '#fdf0cd'] }, { cielo: ['#f3b36b', '#fde3a8'], velo: 'rgba(255,150,60,.13)' }],
    [{ cielo: ['#f4a36a', '#fbd79a'] }, { cielo: ['#27336b', '#7c5688'], velo: 'rgba(22,14,60,.2)', sera: true }],
    [{ cielo: ['#1b2350', '#4a5a9c'] }, { cielo: ['#46569a', '#f3a981'], velo: 'rgba(255,140,110,.11)', alba: true }],
    [{ cielo: ['#8fd0ec', '#e6f5da'] }, { cielo: ['#f4a65c', '#fbdf9c'], velo: 'rgba(255,130,40,.15)' }],
    [{ cielo: ['#9fd4ea', '#f1ecd2'] }, { cielo: ['#1c2351', '#5d4c84'], velo: 'rgba(16,12,54,.27)', sera: true }],
    [{ cielo: ['#a6d8ea', '#fbf0d2'] }, { cielo: ['#1d2452', '#54497f'], velo: 'rgba(20,10,48,.24)', sera: true }],
    [{ cielo: ['#b4dfee', '#f6f0dc'] }, { cielo: ['#2a2c63', '#a0628a'], velo: 'rgba(26,10,56,.26)', sera: true }],
    [{ cielo: ['#b8e2ee', '#f5f2da'] }, { cielo: ['#1f2a55', '#6a5a86'], velo: 'rgba(18,16,52,.26)', sera: true }],
    [{ cielo: ['#b2dcee', '#fbf0d6'] }, { cielo: ['#182048', '#4b4c86'], velo: 'rgba(12,14,52,.3)', sera: true }],
    [{ cielo: ['#a9dcea', '#f9f0d4'] }, { cielo: ['#1a2148', '#56508a'], velo: 'rgba(18,12,48,.3)', sera: true }],
    [{ cielo: ['#2f2f68', '#e2926f'], buio: 0.12, sera: true }, { cielo: ['#0f1436', '#3a4380'], buio: 0.4, sera: true }],
  ];
  const CASELLA = { graffio: '#c8453b', difesa: '#3c74b8', tempo: '#c98a14', vita: '#b8407a', scatola: '#2c7f74' };

  /* ---------- attrezzi ---------- */
  function tela(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
  function disco(c, x, y, rx, ry, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry === undefined ? rx : ry, 0, 0, TAU); c.fill(); }
  function rett(c, x, y, w, h, r, col) { c.beginPath(); c.roundRect(x, y, w, h, r); if (col) { c.fillStyle = col; c.fill(); } }
  function poli(c, punti, col) { c.beginPath(); punti.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); if (col) { c.fillStyle = col; c.fill(); } }
  function tratto(c, col, lw, f) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); f(c); c.stroke(); }

  /* ---------- gomitoli ---------- */
  // La lana gira, luce e ombra restano ferme: due immagini distinte.
  function preparaGomitolo(t, k) {
    const r = GOMITOLI[t].r, m = 3, lato = (r + m) * 2 * k, [base, ombra, luce] = LANA[t];
    const lana = tela(lato, lato), c = lana.getContext('2d');
    c.scale(k, k); c.translate(r + m, r + m);
    c.save();
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    c.fillStyle = base; c.fillRect(-r, -r, r * 2, r * 2);
    const passo = Math.max(2.4, r * 0.15), lw = Math.max(0.9, r * 0.045);
    for (const [ang, spost, alto] of [[0.35, 0, 1.1], [1.75, r * 0.38, 0.52], [-0.75, r * 0.3, 0.5]]) {
      c.save(); c.rotate(ang);
      c.beginPath(); c.ellipse(0, spost, r * 1.25, r * alto, 0, 0, TAU);
      c.fillStyle = base; c.fill();
      if (alto < 1) { c.strokeStyle = ombra; c.lineWidth = lw * 1.5; c.stroke(); }
      c.clip();
      for (let y = -r * alto; y <= r * alto; y += passo) {
        const curva = (q) => { c.moveTo(-r * 1.1, spost + y * 0.75 + q); c.quadraticCurveTo(0, spost + y * 1.35 + q, r * 1.1, spost + y * 0.75 + q); };
        tratto(c, ombra, lw, () => curva(0));
        tratto(c, luce, lw * 0.8, () => curva(passo * 0.45));
      }
      c.restore();
    }
    c.restore();
    c.lineWidth = Math.max(1.4, r * 0.05); c.strokeStyle = NERO; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();

    const volume = tela(lato, lato), v = volume.getContext('2d');
    v.scale(k, k); v.translate(r + m, r + m);
    v.beginPath(); v.arc(0, 0, r, 0, TAU); v.clip();
    v.fillStyle = 'rgba(48,14,36,.34)'; v.beginPath(); v.arc(0, 0, r, 0, TAU); v.arc(-r * 0.24, -r * 0.28, r * 1.02, 0, TAU, true); v.fill('evenodd');
    v.clearRect(-r * 1.5, -r * 1.5, 0, 0);
    v.strokeStyle = 'rgba(255,255,255,.5)'; v.lineWidth = r * 0.1; v.lineCap = 'round'; v.beginPath(); v.arc(0, 0, r * 0.8, Math.PI * 1.08, Math.PI * 1.42); v.stroke();
    return { lana, volume, raggio: r + m };
  }
  let sprite = {}, scalaSprite = 0;
  function preparaSprite(k) {
    if (k === scalaSprite) return;
    scalaSprite = k; sprite = {};
    for (const t of TAGLIE) sprite[t] = preparaGomitolo(t, k);
  }

  function gomitolo(c, g, t, fermo) {
    const s = sprite[g.t], q = s.raggio, col = LANA[g.t];
    // Il capo sciolto resta indietro rispetto al movimento.
    const d = g.vx > 0 ? -1 : 1, onda = fermo ? 0 : Math.sin(t * 7 + g.id) * g.r * 0.16;
    const coda = () => { c.moveTo(g.x + d * g.r * 0.7, g.y + g.r * 0.55); c.bezierCurveTo(g.x + d * g.r * 1.35, g.y + g.r * 0.95 + onda, g.x + d * g.r * 1.3, g.y + g.r * 0.2 - onda, g.x + d * g.r * 1.85, g.y + g.r * 0.5 + onda); };
    tratto(c, NERO, g.r * 0.09 + 2.6, coda); tratto(c, col[0], g.r * 0.09 + 0.8, coda);
    c.save(); c.translate(g.x, g.y);
    c.save(); c.rotate(g.rot); c.drawImage(s.lana, -q, -q, q * 2, q * 2); c.restore();
    c.drawImage(s.volume, -q, -q, q * 2, q * 2);
    if (g.paura > 0) {
      const r = g.r, v = g.vx > 0 ? -1 : 1, trema = Math.sin(t * 70) * r * 0.03; // guarda indietro, verso il gatto
      for (const l of [-1, 1]) {
        const x = l * r * 0.33 + v * r * 0.14 + trema, y = -r * 0.12;
        disco(c, x, y, r * 0.27 + 1.3, r * 0.36 + 1.3, NERO); disco(c, x, y, r * 0.27, r * 0.36, '#fff'); disco(c, x + v * r * 0.1, y + r * 0.08, r * 0.07 + 0.7, r * 0.07 + 0.7, NERO);
      }
    }
    c.restore();
  }

  /* ---------- gatto ---------- */
  // Origine fra le zampe; alto circa 58 unità. Siamese: corpo crema, estremità scure.
  const ZAMPATA = globale.Logica.ZAMPATA;
  const CREMA = '#f3e4c8', CREMA_OMBRA = '#d8bf9b', SEAL = '#46302b', SEAL_LUCE = '#5f443c', IRIDE = '#58b7ea';
  function gatto(c, o) {
    const { dir = 1, passo = 0, moto = 0, sparo = 0, t = 0, erba = false, ko = false, scatola = false, felice = false, furia = false, soffio = false, inGioco = false, slancio = false, muro = false, frena = false } = o;
    if (scatola && !ko) { scatolaViva(c, { passo, moto, sparo, t, felice }); return; }
    if (furia && !ko) { sdraiato(c, { dir, t }); return; }
    if (soffio && !ko) { soffiante(c, { dir, t }); return; }
    // In gioco: di lato quando si muove, di spalle da fermo, mentre graffia e quando il muso toccherebbe la parete.
    if (inGioco && !ko && !felice) { if (moto && sparo <= 0 && !muro) diLato(c, { dir, passo, t, erba, slancio, frena }); else diSpalle(c, { dir, passo, moto, sparo, t }); return; }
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
  function diSpalle(c, { dir, passo, moto, sparo, t }) {
    c.save(); c.scale(dir, 1);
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
    c.rotate(-0.13 * su * (zampata ? 1 : 0)); // il corpo accompagna
    for (const d of [-1, 1]) {
      if (zampata && d > 0) continue;
      const br = () => { c.moveTo(d * 9, -20); c.quadraticCurveTo(d * 15, -17, d * 13 + (moto ? Math.sin(passo + d) * 3 : 0), -10.5); };
      tratto(c, NERO, 8, br); tratto(c, SEAL, 5.4, br);
    }
    if (zampata) {
      // sale di lato fino all'orecchio, gratta verso il basso, torna giù
      const x = 13 + 8.4 * su + Math.sin(Math.PI * su) * 3, y = -10.5 - 45 * su + gratta * 6;
      const arto = () => { c.moveTo(10, -23); c.lineTo(x - 1.4 * su, y + 4 * su); }, w = 6.4 + 3 * su;
      tratto(c, NERO, w + 2.8, arto); tratto(c, SEAL, w, arto);
      zampina(c, x, y, 0.22 + (1 - su) * 2, su);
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

  /* ---------- oggetti ---------- */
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

  /* ---------- stanze ---------- */
  function finestra(c, x, y, w, h, cielo, scena) {
    rett(c, x - 9, y - 9, w + 18, h + 18, 5, '#efe4cc'); rett(c, x - 9, y + h + 5, w + 18, 9, 2, '#d3c3a2');
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, cielo[0]); g.addColorStop(1, cielo[1]); c.fillStyle = g; c.fillRect(x, y, w, h);
    scena(); c.restore();
    c.fillStyle = '#efe4cc'; c.fillRect(x + w / 2 - 3, y, 6, h); c.fillRect(x, y + h * 0.45, w, 5);
  }
  function tetti(c, x, y, w, h, cols) {
    [[0, 0.62, 0.34], [0.26, 0.5, 0.3], [0.5, 0.66, 0.3], [0.72, 0.54, 0.36]].forEach(([a, b, l], i) => {
      const px = x + a * w, py = y + b * h, pw = l * w;
      c.fillStyle = cols[2 + (i % 2)]; c.fillRect(px, py, pw, h); poli(c, [[px - 6, py], [px + pw / 2, py - h * 0.14], [px + pw + 6, py]], cols[i % 2]);
      c.fillStyle = cols[4]; c.fillRect(px + pw * 0.28, py + 14, 9, 13); c.fillRect(px + pw * 0.6, py + 14, 9, 13);
    });
  }
  // Il giardino: steccato verniciato fino alla pergola, che fa da soffitto.
  function giardino(c, ora, w) {
    const s = STANZE[3], g = c.createLinearGradient(0, -GIU, 0, 250); g.addColorStop(0, ora.cielo[0]); g.addColorStop(1, ora.cielo[1]);
    c.fillStyle = g; c.fillRect(0, -GIU, w, 400 + GIU);
    disco(c, 214, 74 - GIU * 0.65, 17, undefined, '#fff8df');
    for (const [x, y, r] of [[130, 176, 34], [168, 190, 40], [214, 178, 34], [250, 194, 30]]) disco(c, x, y, r, r, '#8dbd72');
    for (const [x, y, r] of [[136, 206, 30], [190, 214, 34], [240, 212, 28]]) disco(c, x, y, r, r, '#6fa35c');
    // Fra le assi si vede la siepe in ombra: fessure chiare sembrerebbero graffi.
    c.fillStyle = '#244a37'; c.fillRect(0, -GIU, 126, 400 + GIU); c.fillRect(248, -GIU, w - 248, 400 + GIU); c.fillRect(126, 215, 122, 185);
    for (let i = 0; i * 62 < w; i++) {
      const x = i * 62 + 2, rotta = i === 2 || i === 3, alto = rotta ? 188 + (i - 2) * 16 : -GIU;
      if (rotta) { poli(c, [[x, alto + 14], [x + 12, alto - 8], [x + 22, alto + 6], [x + 34, alto - 16], [x + 46, alto + 4], [x + 58, alto - 4], [x + 58, 398], [x, 398]], s.scuro); poli(c, [[x + 3, alto + 16], [x + 13, alto - 1], [x + 22, alto + 13], [x + 34, alto - 8], [x + 45, alto + 11], [x + 58, alto + 4], [x + 58, 398], [x + 3, 398]], i % 2 ? s.muro : s.riga); }
      else { c.fillStyle = s.scuro; c.fillRect(x, alto, 58, 398 - alto); c.fillStyle = i % 2 ? s.muro : s.riga; c.fillRect(x + 3, alto, 55, 398 - alto); }
      tratto(c, 'rgba(28,62,44,.4)', 1.3, () => { for (const [dx, y0, l] of [[14, 40 + (i * 37) % 60, 90], [30, 150 + (i * 53) % 50, 120], [45, 60 + (i * 71) % 90, 80], [20, 290, 60], ...(GIU && !rotta ? [[22, 36 - GIU + (i * 43) % 50, 100], [38, 110 - GIU + (i * 29) % 40, 90]] : [])]) { const y = y0 + (rotta ? 190 : 0); if (y + l < 392) { c.moveTo(x + dx, y); c.quadraticCurveTo(x + dx + 3, y + l / 2, x + dx, y + l); } } });
      if (i % 3 === 1) { const y = 230 + (i * 47) % 90; disco(c, x + 34, y, 6, 9, 'rgba(28,62,44,.45)'); disco(c, x + 34, y, 3, 5, 'rgba(28,62,44,.5)'); }
      for (const y of rotta ? [340] : [64 - GIU, 340]) for (const dx of [14, 44]) disco(c, x + dx, y, 1.9, 1.9, s.scuro);
    }
    // attrezzi e vasi, tono su tono
    const d = s.scuro;
    tratto(c, d, 5, () => { c.moveTo(716, 392); c.lineTo(742, 196); }); tratto(c, d, 3.4, () => { c.moveTo(722, 196); c.lineTo(764, 202); for (let i = 0; i < 6; i++) { c.moveTo(723 + i * 8.2, 196 + i * 1.2); c.lineTo(721 + i * 8.6, 178 + i * 1.4); } });
    c.save(); if (GIU) c.translate(-100, 0); // l'annaffiatoio rientra nel pezzo che si vede
    rett(c, 556, 334, 66, 56, 6, d); poli(c, [[620, 352], [656, 326], [662, 332], [622, 374]], d); tratto(c, d, 6, () => { c.moveTo(560, 344); c.bezierCurveTo(528, 330, 530, 384, 558, 380); c.moveTo(566, 334); c.quadraticCurveTo(589, 306, 612, 334); });
    c.restore();
    for (const [x, k] of [[62, 1], [322, 0.8]]) { poli(c, [[x - 26 * k, 346], [x + 26 * k, 346], [x + 19 * k, 394], [x - 19 * k, 394]], d); rett(c, x - 30 * k, 336, 60 * k, 12, 3, d); for (const [dx, dy, r] of [[-15, -8, 14], [2, -20, 17], [17, -7, 13]]) disco(c, x + dx * k, 336 + dy * k, r * k, r * k, d); }
    // pergola con il glicine
    c.save(); c.translate(0, -GIU);
    c.fillStyle = '#8f6240'; c.fillRect(0, 0, w, 13); c.fillStyle = '#b07d52'; c.fillRect(0, 0, w, 5); c.fillStyle = 'rgba(30,20,30,.25)'; c.fillRect(0, 13, w, 5);
    for (let x = 26; x < w; x += 107) { rett(c, x, 0, 17, 22, 2, '#6f4a30'); c.fillStyle = '#8f6240'; c.fillRect(x + 3, 0, 14, 19); }
    for (let i = 0; i < w / 27; i++) { const x = i * 27 + (i * 13) % 11, l = [34, 14, 46, 22, 0, 30, 12][i % 7]; if (l > 12) for (let q = 0; q < l / 6; q++) { const k = 1 - q * 6 / (l + 8); disco(c, x + (q % 2 ? 3 : -3) * k, 15 + q * 6, 6.5 * k + 1.5, 4.6 * k + 1.4, q % 2 ? '#a99bd0' : '#bfb2e0'); } disco(c, x + 9, 9, 13, 7, '#5b9450'); disco(c, x - 5, 13, 9, 5, '#4a8045'); }
    c.restore();
  }
  function prato(c, w) {
    const s = STANZE[3]; c.fillStyle = s.legno; c.fillRect(0, 397, w, H - 397);
    c.fillStyle = s.fuga; for (let x = 0; x < w; x += 120) c.fillRect(x, 404, 60, H - 404);
    c.fillStyle = s.zoccolo; c.beginPath(); for (let x = -4; x < w; x += 9) { const h = 8 + (x * 7 % 9 + 9) % 9; c.moveTo(x, 404); c.quadraticCurveTo(x + 2, 398 - h / 2, x + 5 + (x % 2 ? 3 : -2), 398 - h); c.quadraticCurveTo(x + 8, 398 - h / 2, x + 10, 404); } c.fill();
    for (let i = 0; i < w / 62; i++) { const x = 24 + i * 62 + (i * 29) % 31, y = 431 + (i * 17) % 13; for (let q = 0; q < 5; q++) disco(c, x + Math.cos(q * 1.257) * 3.4, y + Math.sin(q * 1.257) * 2.5, 2.1, 1.7, '#f6f2e4'); disco(c, x, y, 1.7, 1.4, '#e9b93a'); }
  }

  // Il cortile: lenzuola stese da muro a muro. Tinte medie, perché un graffio chiaro si veda sempre.
  function lenzuolo(c, x0, x1, basso, col, motivo) {
    const l = x1 - x0, m = l / 3, cima = 9 - GIU, su = Math.ceil(GIU / 88) * 2; // su = quante righe di motivo in più, sempre pari
    const bordo = () => {
      c.beginPath(); c.moveTo(x0, cima);
      for (let i = 0; i < 3; i++) c.quadraticCurveTo(x0 + m * (i + 0.5), cima + 10, x0 + m * (i + 1), cima);
      c.bezierCurveTo(x1 + 5, 130, x1 - 5, 260, x1 + 1, basso);
      for (let i = 3; i > 0; i--) c.quadraticCurveTo(x0 + m * (i - 0.5), basso + (i % 2 ? 9 : -7), x0 + m * (i - 1), basso + (i % 2 ? -2 : 2));
      c.bezierCurveTo(x0 - 5, 260, x0 + 5, 130, x0, cima); c.closePath();
    };
    c.save(); c.translate(5, 4); bordo(); c.fillStyle = 'rgba(28,14,40,.32)'; c.fill(); c.restore();
    bordo(); c.fillStyle = col; c.fill();
    c.save(); c.clip();
    const chiaro = 'rgba(255,240,235,.1)';
    c.fillStyle = chiaro;
    if (motivo === 'righe') for (let y = 34 - su * 44; y < 400; y += 44) c.fillRect(x0 - 8, y, l + 16, 20);
    if (motivo === 'pois') for (let r = -2 * su; r < 13; r++) for (let q = 0; q < 8; q++) disco(c, x0 + q * 30 + (r % 2 ? 15 : 0), 36 + r * 30, 6, 6, chiaro);
    if (motivo === 'quadri') { for (let x = x0 + 8; x < x1; x += 44) c.fillRect(x, -GIU, 22, 400 + GIU); for (let y = 20 - su * 44; y < 400; y += 44) c.fillRect(x0 - 8, y, l + 16, 22); }
    if (motivo === 'fiori') for (let r = -su; r < 8; r++) for (let q = 0; q < 5; q++) { const x = x0 + 16 + q * 42 + (r % 2 ? 21 : 0), y = 44 + r * 46; for (let k = 0; k < 5; k++) disco(c, x + Math.cos(k * 1.257) * 6, y + Math.sin(k * 1.257) * 6, 4, 4, chiaro); }
    // pieghe che scendono dalle mollette
    for (let i = 0; i < 4; i++) poli(c, [[x0 + m * i - 2, cima - 1], [x0 + m * i + 4, cima - 1], [x0 + m * i + 21, 210 + i * 26], [x0 + m * i + 4, 330]], 'rgba(30,16,52,.13)');
    c.fillStyle = 'rgba(30,16,52,.16)'; c.fillRect(x1 - 15, -GIU, 22, 400 + GIU);
    c.restore();
    c.save(); bordo(); c.clip(); c.fillStyle = 'rgba(255,240,235,.13)'; c.fillRect(x0 - 8, basso - 22, l + 16, 5); c.restore();
  }
  function cortile(c, ora, w) {
    const g = c.createLinearGradient(0, -GIU, 0, 120), piano = GIU ? 112 : 0; g.addColorStop(0, ora.cielo[0]); g.addColorStop(1, ora.cielo[1]); // piano = un piano in più alla casa
    c.fillStyle = g; c.fillRect(0, -GIU, w, 130 + GIU);
    if (ora.sera) { disco(c, 268, 62, 12, undefined, '#fbf1cf'); disco(c, 273, 58, 10, undefined, '#2a2f62'); for (const [x, y] of [[212, 46], [232, 84], [284, 92], [204, 96]]) disco(c, x, y, 1.5, undefined, '#fbf1cf'); }
    // la casa di fronte, che si vede fra due lenzuola
    c.fillStyle = '#d29d78'; c.fillRect(0, 126 - piano, w, 274 + piano); poli(c, [[0, 112 - piano], [w, 112 - piano], [w, 130 - piano], [0, 130 - piano]], '#b0573f'); c.fillStyle = '#8f4331'; c.fillRect(0, 126 - piano, w, 5);
    const luce = ora.sera ? '#ffd98a' : '#7da7b5';
    c.save(); c.translate(0, -piano);
    rett(c, 217, 158, 46, 66, 2, '#f0dfc0'); c.fillStyle = luce; c.fillRect(221, 162, 38, 58); c.fillStyle = '#f0dfc0'; c.fillRect(238, 162, 4, 58); c.fillRect(221, 188, 38, 3);
    for (const x of [199, 263]) { rett(c, x, 157, 17, 68, 1, '#5b7f6d'); tratto(c, '#476657', 1.4, () => { for (let y = 164; y < 222; y += 6) { c.moveTo(x + 3, y); c.lineTo(x + 14, y); } }); }
    rett(c, 208, 226, 64, 11, 2, '#a4573c'); for (let i = 0; i < 7; i++) { disco(c, 213 + i * 9, 224, 6, 5, '#5f8f50'); disco(c, 213 + i * 9, 221 - (i % 2) * 2, 2, 2, '#e8b7c4'); }
    c.restore();
    c.fillStyle = '#7b4c40'; c.beginPath(); c.moveTo(212, 400); c.lineTo(212, 302); c.arc(240, 302, 28, Math.PI, 0); c.lineTo(268, 400); c.fill(); c.fillStyle = '#5f382f'; c.fillRect(239, 276, 2, 124);
    // fili, bucato piccolo, lenzuola
    for (const [x, col, k] of [[199, '#8c7fae', 1], [221, '#8c7fae', 1], [256, '#c08a96', 1.25]]) { c.save(); c.translate(x, 10 - GIU); c.scale(k, k); c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.lineTo(5, 17); c.quadraticCurveTo(15, 21, 13, 27); c.quadraticCurveTo(6, 31, -3, 25); c.quadraticCurveTo(-5, 22, -5, 17); c.closePath(); c.fillStyle = col; c.fill(); c.fillStyle = 'rgba(255,240,235,.35)'; c.fillRect(-5, 2, 10, 4); c.restore(); }
    lenzuolo(c, 640, 812, 380, '#666a9c', 'fiori'); lenzuolo(c, 294, 480, 378, '#5d759c', 'righe');
    lenzuolo(c, 470, 648, 384, '#835f80', 'quadri'); lenzuolo(c, -12, 184, 382, '#75608d', 'pois');
    // attrezzi, tono su tono
    const d = 'rgba(58,42,80,.72)';
    for (const x of [668, 744]) { tratto(c, d, 4, () => c.arc(x, 364, 25, 0, TAU)); tratto(c, d, 1.3, () => { for (let k = 0; k < 4; k++) { const a = k * 0.785 + 0.3; c.moveTo(x - Math.cos(a) * 24, 364 - Math.sin(a) * 24); c.lineTo(x + Math.cos(a) * 24, 364 + Math.sin(a) * 24); } }); }
    tratto(c, d, 4, () => { c.moveTo(668, 364); c.lineTo(688, 326); c.lineTo(732, 326); c.lineTo(708, 364); c.closePath(); c.moveTo(684, 316); c.lineTo(708, 364); c.moveTo(744, 364); c.lineTo(728, 312); c.lineTo(741, 308); }); rett(c, 673, 311, 23, 6, 3, d);
    poli(c, [[336, 352], [408, 352], [400, 393], [344, 393]], d); rett(c, 331, 346, 82, 9, 4, d); disco(c, 356, 344, 18, 9, d); disco(c, 384, 342, 21, 12, d);
    poli(c, [[66, 352], [108, 352], [102, 393], [72, 393]], d); tratto(c, d, 2.6, () => { c.moveTo(67, 352); c.quadraticCurveTo(87, 318, 107, 352); });
    // corda e mollette
    c.save(); c.translate(0, -GIU);
    tratto(c, '#4a3444', 5, () => { c.moveTo(0, 8); c.lineTo(w, 8); }); tratto(c, '#d9c39c', 2.4, () => { c.moveTo(0, 7.4); c.lineTo(w, 7.4); });
    for (const x of [30, 92, 152, 199, 221, 256, 306, 368, 430, 484, 543, 602, 656, 712, 770]) { rett(c, x - 3.6, 1, 7.2, 17, 2, '#4a3444'); rett(c, x - 2.3, 2, 4.6, 14.6, 1.4, '#d8a86c'); c.fillStyle = '#8f6235'; c.fillRect(x - 2.3, 8, 4.6, 1.8); }
    c.restore();
    c.fillStyle = 'rgba(28,14,40,.22)'; c.fillRect(0, 388, w, 10);
  }
  function lastricato(c, ora, w) {
    const s = STANZE[4]; c.fillStyle = s.legno; c.fillRect(0, 397, w, H - 397);
    for (const [y, h, passo, sfasa] of [[397, 12, 58, 0], [409, 18, 74, 31], [427, 24, 92, 12]]) for (let i = -1; i * passo < w; i++) {
      if ((i * 7 + y) % 5 === 0) { c.fillStyle = 'rgba(255,238,225,.12)'; c.fillRect(i * passo + sfasa, y, passo, h); }
      tratto(c, s.fuga, 1.8, () => { c.moveTo(i * passo + sfasa, y); c.lineTo(i * passo + sfasa - 3, y + h); c.moveTo(i * passo + sfasa, y); c.lineTo((i + 1) * passo + sfasa, y); });
    }
    if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, 397, w, H - 397); }
  }

  // La cucina ha due pareti: prima quella del lavello, sotto la finestra, poi quella dei fornelli, sotto la cappa.
  function cucina(c, ora, quale, w) {
    const s = STANZE[5], d = s.scuro, m = '#66494f';
    c.fillStyle = s.muro; c.fillRect(0, 0, w, 400);
    // piastrelle fra i pensili e il piano di lavoro
    c.fillStyle = '#8b6c6c'; c.fillRect(0, 216, w, 104);
    for (let r = 0; r < 4; r++) for (let i = 0; i * 26 < w; i++) { c.fillStyle = (i * 5 + r * 3) % 11 === 0 ? '#a07f78' : (i + r) % 2 ? '#7f6163' : '#7a5c5f'; c.fillRect(i * 26 + 1, 217 + r * 26, 24, 24); }
    if (quale === 0) {
      poli(c, [[318, 60], [486, 60], [600, 384], [330, 384]], 'rgba(255,246,214,.08)');
      finestra(c, 324, 58, 152, 128, ora.cielo, () => { disco(c, 446, 88, 14, undefined, '#fff8df'); disco(c, 360, 92, 20, 7, '#fff'); disco(c, 374, 87, 14, 7, '#fff'); tetti(c, 324, 58, 152, 128, ['#cf6b4c', '#b95a44', '#f0cf9f', '#e8bd86', '#8a5a4a']); });
      for (const [x, k] of [[350, 1], [402, 0.8], [446, 1.1]]) { for (const [dx, dy, r] of [[-7, -4, 7], [6, -5, 7], [0, -12, 8]]) disco(c, x + dx * k, 174 + dy * k, r * k, r * k, '#5d8a5c'); poli(c, [[x - 9 * k, 172], [x + 9 * k, 172], [x + 6 * k, 190], [x - 6 * k, 190]], '#a4604a'); }
      // rubinetto, bollitore, barattoli
      tratto(c, d, 5, () => { c.moveTo(408, 318); c.lineTo(408, 272); c.arc(394, 272, 14, 0, Math.PI, true); c.lineTo(380, 282); }); rett(c, 402, 304, 26, 5, 2, d);
      rett(c, 214, 286, 40, 32, 10, d); tratto(c, d, 4, () => { c.arc(234, 284, 15, Math.PI, 0); c.moveTo(252, 306); c.lineTo(268, 290); });
      for (const [x, a] of [[92, 40], [122, 32], [148, 26]]) { rett(c, x, 318 - a, 24, a, 4, d); rett(c, x + 2, 312 - a, 20, 8, 3, m); }
    } else {
      // fornelli: pentola che bolle, padella, mestoli appesi
      c.fillStyle = m; c.fillRect(366, 0, 68, 138); c.fillStyle = '#5e4349'; c.fillRect(366, 0, 8, 138); poli(c, [[366, 132], [434, 132], [470, 182], [330, 182]], m); c.fillStyle = d; c.fillRect(326, 180, 148, 9); for (const x of [388, 400, 412]) disco(c, x, 184.5, 2.2, undefined, '#a58578');
      tratto(c, d, 3, () => { c.moveTo(340, 232); c.lineTo(460, 232); for (const x of [352, 448]) { c.moveTo(x, 232); c.lineTo(x, 262); } });
      disco(c, 352, 270, 7, 9, d); poli(c, [[440, 262], [456, 262], [454, 278], [442, 278]], d);
      rett(c, 350, 284, 48, 30, 5, d); rett(c, 344, 281, 60, 5, 2, d); disco(c, 374, 279, 5, 4, d); rett(c, 408, 303, 40, 11, 5, d); tratto(c, d, 5, () => { c.moveTo(444, 307); c.lineTo(478, 301); });
      tratto(c, 'rgba(240,220,210,.16)', 5, () => { for (const x of [362, 382]) { c.moveTo(x, 272); c.bezierCurveTo(x - 10, 260, x + 10, 250, x, 236); } });
      rett(c, 92, 290, 62, 28, 13, d); tratto(c, m, 2, () => { for (const x of [106, 120, 134]) { c.moveTo(x, 296); c.lineTo(x + 5, 303); } });
      rett(c, 560, 276, 34, 42, 5, d); for (const [x, y] of [[566, 252], [577, 246], [588, 254]]) { tratto(c, d, 3, () => { c.moveTo(x, y); c.lineTo(577, 290); }); disco(c, x, y, 5, 7, d); }
    }
    // piano di lavoro e mobili bassi
    c.fillStyle = d; c.fillRect(0, 326, w, 62); c.fillStyle = '#a58578'; c.fillRect(0, 318, w, 7); c.fillStyle = '#8a6c64'; c.fillRect(0, 325, w, 3);
    for (let i = 0; i < 8; i++) {
      const x = i * 100 + 4, forno = quale === 1 && (i === 3 || i === 4); if (forno) continue;
      rett(c, x, 333, 92, 50, 3, m); tratto(c, d, 1.6, () => c.rect(x + 8, 341, 76, 34)); rett(c, x + 36, 344, 20, 3.4, 1.7, '#a58578');
    }
    if (quale === 1) {
      rett(c, 308, 331, 184, 53, 3, '#5e4349'); for (let i = 0; i < 5; i++) disco(c, 340 + i * 30, 338, 3.6, undefined, '#a58578');
      rett(c, 330, 346, 140, 34, 4, '#38262c'); rett(c, 336, 351, 128, 25, 3, ora.sera ? '#d9803f' : '#4d353b'); if (ora.sera) { rett(c, 372, 360, 56, 12, 6, '#8f4a2a'); c.fillStyle = '#38262c'; c.fillRect(336, 372, 128, 2.4); }
    }
  }
  // Pavimento a scacchi, in leggera prospettiva.
  function scacchi(c, ora, w) {
    const s = STANZE[5]; c.fillStyle = s.zoccolo; c.fillRect(0, 384, w, 13);
    c.fillStyle = s.legno; c.fillRect(0, 397, w, H - 397);
    let alto = 397, passo = 44;
    for (const [r, h] of [[0, 12], [1, 17], [2, 24]]) {
      const sotto = passo * 1.13, x = (i, p) => w / 2 + i * p;
      for (let i = -14; i < 14; i++) if ((i + r + 40) % 2) poli(c, [[x(i, passo), alto], [x(i + 1, passo), alto], [x(i + 1, sotto), alto + h], [x(i, sotto), alto + h]], s.fuga);
      alto += h; passo = sotto;
    }
    c.fillStyle = 'rgba(40,20,30,.26)'; c.fillRect(0, 397, w, 4);
    if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, 384, w, H - 384); }
  }

  /* ---------- pensili con l'anta a ribalta ----------
     Il mobile chiuso fa parte dello sfondo: niente contorno nero, perché non ferma niente.
     Aprendosi si vede l'interno e l'anta diventa una mensola con il contorno, come le altre. */
  // Colori delle cose fisse, sempre scuri: quelle che si rompono sono chiare (PEZZI).
  const FISSO = { legno: ['#5b3828', '#7f523b', '#3e251a'], vetro: ['#3c616c', '#638f99', '#294650'], anta: ['#54685a', '#74897a', '#3b4b41'], metallo: ['#56616a', '#7a8790', '#3c454d'] };
  const ANTA_COL = ['#94a88f', '#7c927a', '#aebfa6'];
  const cima = (p) => p.y + p.h - p.alto;
  function pensile(c, p, ora) {
    const y = cima(p), [base, ombra, luce] = ANTA_COL;
    c.save(); c.translate(p.x, y);
    c.fillStyle = 'rgba(35,16,28,.22)'; c.fillRect(6, p.alto, p.w - 4, 8);
    rett(c, -5, -5, p.w + 10, p.alto + 8, 4, '#4a333a'); rett(c, -5, -9, p.w + 10, 7, 2, '#66494f');
    rett(c, 0, 0, p.w, p.alto, 2, base);
    c.fillStyle = luce; c.fillRect(0, 0, p.w, 2.5);
    rett(c, 12, 20, p.w - 24, p.alto - 32, 3, ombra); rett(c, 14, 22, p.w - 28, p.alto - 36, 2, '#8a9e86');
    rett(c, p.w / 2 - 17, 7, 34, 6, 3, '#5a4348'); rett(c, p.w / 2 - 17, 6.4, 34, 3.6, 1.8, '#e2cda6');
    if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(-5, -9, p.w + 10, p.alto + 12); }
    c.restore();
  }
  function interno(c, p, ora) {
    const y = cima(p), piatto = '#8d7477', tazza = '#7a6166';
    c.save(); c.translate(p.x, y); c.beginPath(); c.rect(0, 0, p.w, p.alto); c.clip();
    c.fillStyle = '#3a272e'; c.fillRect(0, 0, p.w, p.alto); c.fillStyle = '#2e1e25'; c.fillRect(0, 0, p.w, 9); c.fillRect(0, 0, 7, p.alto);
    c.fillStyle = '#5b434a'; c.fillRect(0, 46, p.w, 5);
    for (let x = 16, i = Math.round(p.x) % 3; x < p.w - 22; i++) {      // ripiano alto: tazze, bicchieri, piatti
      if (i % 3 === 0) { rett(c, x, 30, 15, 16, 3, tazza); tratto(c, tazza, 2.6, () => c.arc(x + 16, 37, 4.4, -1.4, 1.4)); x += 28; }
      else if (i % 3 === 1) { for (let q = 0; q < 4; q++) rett(c, x + q * 0.6, 42 - q * 4.6, 32 - q * 1.2, 3.6, 1.8, piatto); x += 40; }
      else { rett(c, x, 22, 11, 24, 2, '#69525a'); x += 17; }
    }
    for (let x = 14, i = Math.round(p.x) % 4; x < p.w - 18; i++) {      // ripiano basso: barattoli e croccantini
      const [l, a] = [[24, 34], [17, 25], [28, 38], [20, 29]][i % 4]; rett(c, x, p.alto - 14 - a, l, a, 3, i % 2 ? '#725a5f' : '#826a6c'); rett(c, x + 2, p.alto - 18 - a, l - 4, 6, 2, '#5b434a');
      if (i % 4 === 2) { disco(c, x + 13, p.alto - 32, 6, 4, '#4a333a'); poli(c, [[x + 18, p.alto - 32], [x + 23, p.alto - 36], [x + 23, p.alto - 28]], '#4a333a'); }
      x += l + 7;
    }
    if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, 0, p.w, p.alto); }
    c.restore();
  }
  // Prima di muoversi trema: è l'unico avviso, quindi deve vedersi.
  const trema = (p, fermo) => { const A = globale.Logica.ANTA; return !fermo && p.conto <= A.avviso && p.conto > A.minimo - p.turni[p.chiusa ? 1 : 0] && (p.apertura === 0 || p.apertura === 1); };
  // q = quanto è aperta. La faccia è ritagliata dallo sfondo, così si porta dietro i graffi che ha addosso.
  function ribalta(c, p, k, t, fermo) {
    c.save(); if (trema(p, fermo)) c.translate(Math.sin(t * 61) * 1.8, 0);
    faccia(c, p, quantoAperta(p, t, fermo), k); c.restore();
  }
  function faccia(c, p, q, k) {
    const sotto = p.y + p.h, a = q * Math.PI / 2, alta = p.alto * Math.cos(a), spessa = p.h * Math.sin(a), largo = Math.sin(a * 2) * 5;
    if (alta > 0.5) {
      c.drawImage(fondo, p.x * k, cima(p) * k, p.w * k, p.alto * k, p.x - largo / 2, sotto - alta, p.w + largo, alta);
      c.fillStyle = `rgba(35,16,28,${0.3 * Math.sin(a)})`; c.fillRect(p.x - largo / 2, sotto - alta, p.w + largo, alta);
    }
    if (spessa < 0.5) return;
    const y = sotto - alta - spessa, x = p.x - largo / 2, l = p.w + largo;
    if (q > 0.6) { c.fillStyle = 'rgba(25,15,40,.22)'; c.fillRect(p.x + 6, sotto, p.w, 9 * q); }
    if (!p.chiusa) rett(c, x - 1.6, y - 1.6, l + 3.2, spessa + 3.2, 3, NERO);
    rett(c, x, y, l, spessa, 2, FISSO.anta[0]); c.fillStyle = FISSO.anta[1]; c.fillRect(x + 1, y, l - 2, spessa * 0.32); c.fillStyle = FISSO.anta[2]; c.fillRect(x + 1, y + spessa * 0.74, l - 2, spessa * 0.26);
  }
  function quantoAperta(p, t, fermo) {
    if (!trema(p, fermo)) return p.apertura * p.apertura * (3 - 2 * p.apertura);
    const q = 0.5 + 0.5 * Math.sin(t * 38);
    return p.chiusa ? 0.04 + 0.2 * q : 1 - 0.035 * q; // aperta si alza appena: deve restare dove ferma i gomitoli
  }

  // Lavanderia a gettoni: file di lavatrici spente, tono su tono; quelle collegate si disegnano a parte.
  function lavanderia(c, ora, quale, w) {
    const s = STANZE[6], d = s.scuro, m = '#764560';
    c.fillStyle = s.muro; c.fillRect(0, 0, w, 400); c.fillStyle = s.riga; for (let x = 0; x < w; x += 80) c.fillRect(x, 0, 40, 200);
    // piastrelle piccole fino a mezza parete
    c.fillStyle = '#95627b'; c.fillRect(0, 196, w, 190);
    for (let r = 0; r < 9; r++) for (let i = 0; i * 21 < w; i++) { c.fillStyle = (i * 7 + r * 4) % 23 === 0 ? '#b98299' : (i * 3 + r) % 5 ? '#83506a' : '#895671'; c.fillRect(i * 21 + 1, 203 + r * 21, 19, 19); }
    c.fillStyle = '#c9a2b2'; c.fillRect(0, 194, w, 5); c.fillStyle = d; c.fillRect(0, 199, w, 2.5);
    const spenta = (x) => {
      rett(c, x - 54, 294, 108, 100, 6, d); rett(c, x - 50, 298, 100, 18, 4, m); disco(c, x + 36, 307, 5, undefined, d); rett(c, x - 42, 303, 34, 8, 2, d);
      disco(c, x, 354, 34, undefined, m); disco(c, x, 354, 26, undefined, d); tratto(c, m, 3, () => c.arc(x, 354, 19, 3.5, 4.6));
    };
    const flacone = (x, y, k, col) => { rett(c, x - 9 * k, y - 26 * k, 18 * k, 26 * k, 4 * k, col); rett(c, x - 5 * k, y - 33 * k, 10 * k, 8 * k, 2, d); rett(c, x - 6 * k, y - 18 * k, 12 * k, 9 * k, 2, 'rgba(255,240,240,.16)'); };
    if (quale === 0) {
      finestra(c, 322, 78, 156, 78, ora.cielo, () => { disco(c, 442, 98, 11, undefined, '#fff8df'); disco(c, 366, 100, 17, 6, '#fff'); tetti(c, 322, 66, 156, 100, ['#cf6b4c', '#b95a44', '#f0cf9f', '#e8bd86', '#8a5a4a']); });
      spenta(150); spenta(650);
      // tavolo con il bucato piegato, cesto, flaconi sulla mensola
      c.fillStyle = m; c.fillRect(296, 262, 208, 7); c.fillStyle = d; c.fillRect(296, 269, 208, 3);
      [[316, 1, m], [340, 0.8, d], [362, 1.1, m], [470, 1, m], [492, 0.75, d]].forEach(([x, k, col]) => flacone(x, 262, k, col)); rett(c, 392, 236, 50, 26, 3, d); disco(c, 417, 249, 9, undefined, m);
      rett(c, 288, 330, 224, 9, 3, m); for (const x of [300, 492]) { c.fillStyle = d; c.fillRect(x, 339, 8, 55); }
      [[330, 46, '#9b6a83'], [330, 40, m], [334, 36, '#a87a91']].forEach(([x, l, col], i) => rett(c, x, 320 - i * 10, l, 9, 4, col));
      poli(c, [[420, 296], [486, 296], [478, 330], [428, 330]], d); for (const [x, y, r] of [[436, 293, 12], [454, 288, 14], [471, 293, 11]]) disco(c, x, y, r, r * 0.8, '#9b6a83');
    } else {
      for (const x of [246, 372, 498, 670]) spenta(x);
      // appendiabiti
      const st = (x, col) => { tratto(c, d, 2, () => { c.moveTo(x, 214); c.lineTo(x, 220); }); poli(c, [[x - 8, 220], [x + 8, 220], [x + 17, 232], [x + 11, 238], [x + 9, 234], [x + 10, 272], [x - 10, 272], [x - 9, 234], [x - 11, 238], [x - 17, 232]], col); };
      tratto(c, d, 4, () => { c.moveTo(562, 214); c.lineTo(608, 214); c.moveTo(585, 214); c.lineTo(585, 392); }); st(572, '#9b6a83'); st(598, m);
    }
    c.fillStyle = 'rgba(40,14,34,.22)'; c.fillRect(0, 380, w, 6);
  }
  // Insegna luminosa, una maglietta fra le bolle: va sopra il velo della sera, altrimenti sembra spenta. Di sera è viola: rosa si confonde con le XS.
  function insegna(c, ora) {
    const luce = ora.sera ? '#9d97f2' : '#c98aa2';
    for (const [lw, a] of [[9, 0.16], [2.6, 1]]) { c.globalAlpha = a; tratto(c, luce, lw, () => { c.moveTo(380, 62); c.lineTo(362, 72); c.lineTo(370, 88); c.lineTo(379, 84); c.lineTo(379, 122); c.lineTo(421, 122); c.lineTo(421, 84); c.lineTo(430, 88); c.lineTo(438, 72); c.lineTo(420, 62); c.quadraticCurveTo(400, 76, 380, 62); c.closePath(); }); tratto(c, ora.sera ? '#8fe3ee' : '#c9a2b2', lw, () => { for (const [x, y, r] of [[340, 112, 9], [326, 88, 5], [462, 74, 8], [474, 104, 5], [452, 122, 4]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } }); } c.globalAlpha = 1;
  }
  function graniglia(c, ora, w) {
    const s = STANZE[6]; c.fillStyle = s.zoccolo; c.fillRect(0, 384, w, 13); c.fillStyle = 'rgba(40,20,30,.28)'; c.fillRect(0, 394, w, 3);
    c.fillStyle = s.legno; c.fillRect(0, 397, w, H - 397);
    for (let i = 0; i < w / 5; i++) { const x = (i * 137.5) % w, y = 400 + (i * 61.8) % 48, r = 0.8 + (i * 7 % 5) * 0.35; disco(c, x, y, r * 1.7, r, ['#c9b3bb', '#7d6470', '#d9a9a2', '#8fae9f'][i % 4]); }
    tratto(c, s.fuga, 1.6, () => { c.moveTo(0, 416); c.lineTo(w, 416); for (let i = -1; i * 134 < w + 134; i++) { const x = w / 2 + (i - 3) * 134; c.moveTo(x, 397); c.lineTo(x + (x - w / 2) * 0.12, H); } });
    if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, 384, w, H - 384); }
  }

  /* ---------- lavatrici collegate ----------
     Mobile e tubo stanno nello sfondo e non fermano niente; l'oblò ha il contorno nero perché conta.
     Quello d'uscita si accende e trema appena un gomitolo entra dall'altra parte. Finché sono chiusi il vetro
     è scuro, la spia è rossa e un anello chiaro si riempie: quando è completo riaprono. */
  const SOPRA = 60, TUBO_Y = 27;
  const giroTubo = (a, b) => [[a.x, a.y - SOPRA], [a.x, TUBO_Y], [b.x, TUBO_Y], [b.x, b.y - SOPRA]];
  function lungoTubo(punti, q) {
    const l = punti.slice(1).map((p, i) => Math.hypot(p[0] - punti[i][0], p[1] - punti[i][1]));
    let resta = q * l.reduce((s, v) => s + v, 0);
    for (let i = 0; i < l.length; i++) { if (resta <= l[i] || i === l.length - 1) { const f = Math.min(1, resta / l[i]), [a, b] = [punti[i], punti[i + 1]]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; } resta -= l[i]; }
  }
  function lavatrice(c, a, b, ora) {
    const p = giroTubo(a, b), via = () => { c.moveTo(...p[0]); c.arcTo(...p[1], ...p[2], 20); c.arcTo(...p[2], ...p[3], 20); c.lineTo(...p[3]); };
    tratto(c, 'rgba(50,20,44,.5)', 27, via); tratto(c, '#a9c9cf', 23, via); tratto(c, '#6d8b9c', 18, via); c.save(); c.translate(-3, -3); tratto(c, 'rgba(230,248,250,.4)', 3, via); c.restore();
    for (const o of [a, b]) {
      const x = o.x - 54, y = o.y - SOPRA;
      rett(c, o.x - 17, y - 9, 34, 12, 3, '#5f7f86');
      c.fillStyle = 'rgba(40,14,34,.26)'; c.fillRect(x + 6, y + 8, 108, 102);
      rett(c, x, y, 108, 104, 7, '#7fa89d'); rett(c, x, y, 108, 100, 7, '#a9cfc2'); rett(c, x + 4, y + 4, 100, 16, 4, '#e6dcc6');
      rett(c, x + 10, y + 8, 30, 8, 2, '#5f7f86'); disco(c, x + 90, y + 12, 5.4, undefined, '#5f7f86'); disco(c, x + 90, y + 12, 2.6, undefined, '#e6dcc6'); disco(c, x + 74, y + 12, 3, undefined, '#d5503f');
      disco(c, o.x + 1.5, o.y + 3, 41, undefined, 'rgba(50,80,76,.4)');
    }
    if (ora.velo) { c.save(); c.globalAlpha = 0.6; c.fillStyle = ora.velo; c.fillRect(0, 0, W, 397); c.restore(); }
  }
  function oblo(c, st, i, k, t, fermo, spento) {
    const { viaggio, pausa } = globale.Logica.LAVATRICE, o = st.oblo[i], acceso = st.bucato.some((b) => b.a === i), chiuso = !acceso && (o.fermo > 0 || spento), dx = acceso && !fermo ? Math.sin(t * 66) * 1.7 : 0;
    if (dx) c.drawImage(fondo, (o.x - 54) * k, (o.y - SOPRA) * k, 108 * k, 104 * k, o.x - 54 + dx, o.y - SOPRA, 108, 104);
    c.save(); c.translate(o.x + dx, o.y);
    if (acceso) { c.globalAlpha = 0.3 + 0.2 * Math.sin(t * 16); disco(c, 0, 0, 49, undefined, '#ffe08a'); c.globalAlpha = 1; }
    disco(c, 0, 0, 40, undefined, NERO); disco(c, 0, 0, 38, undefined, acceso ? '#ffd045' : chiuso ? '#76838b' : '#eef2ea');
    if (chiuso && !spento) tratto(c, '#eef2ea', 5, () => c.arc(0, 0, 34.6, -TAU / 4, -TAU / 4 + TAU * Math.max(0.001, 1 - o.fermo / (viaggio + pausa))));
    disco(c, 0, 0, 31, undefined, NERO); disco(c, 0, 0, 29, undefined, acceso ? '#6b5a5e' : chiuso ? '#1f2834' : '#2f4157');
    disco(c, 20, -48, 3, undefined, chiuso || acceso ? '#e2402f' : '#6fc26a');
    c.save(); c.beginPath(); c.arc(0, 0, 29, 0, TAU); c.clip();
    c.rotate(Math.sin(st.mondo * 2.2) * 0.14); c.fillStyle = acceso ? '#d9a860' : chiuso ? '#34505f' : '#5b93ad'; c.beginPath(); c.moveTo(-40, 7); for (let x = -40; x <= 40; x += 8) c.lineTo(x, 6 + Math.sin(x * 0.2 + st.mondo * 5) * 2.4); c.lineTo(40, 40); c.lineTo(-40, 40); c.fill();
    if (!chiuso) for (let n = 0; n < 7; n++) { const a = st.mondo * (acceso ? 7 : 1.7) + n * 0.9, r = 9 + (n * 5) % 14; disco(c, Math.cos(a) * r, 8 + Math.sin(a) * r * 0.7, 2.6 + n % 3, undefined, 'rgba(240,250,252,.75)'); }
    c.restore();
    tratto(c, 'rgba(255,255,255,.6)', 3.4, () => c.arc(0, 0, 23, 3.5, 4.5)); rett(c, 31, -6, 9, 12, 3, NERO); rett(c, 32.4, -4.6, 6, 9.2, 2, '#c3cdc6');
    c.restore();
  }
  // Il gomitolo nel tubo si vede sempre: rimpicciolito in viaggio, quasi intero quando sta per uscire.
  function inViaggio(c, st, t, dentroTubo) {
    const { viaggio, aspira, sputa } = globale.Logica.LAVATRICE;
    for (const b of st.bucato) {
      const g = b.g, a = st.oblo[b.da], z = st.oblo[b.a], fatto = viaggio - b.conto, piccolo = (7.5 + g.r * 0.045) / g.r;
      const fase = fatto < aspira ? 0 : b.conto < sputa ? 2 : 1; if ((fase === 1) !== dentroTubo) continue;
      let x, y, k = piccolo;
      if (fase === 0) { const q = fatto / aspira; x = g.x + (a.x - g.x) * q; y = g.y + (a.y - g.y) * q; k = 1 - (1 - piccolo) * q; }
      else if (fase === 2) { const q = 1 - b.conto / sputa; x = z.x; y = z.y; k = piccolo + (1 - piccolo) * q * q; }
      else [x, y] = lungoTubo(giroTubo(a, z), (fatto - aspira) / (viaggio - aspira - sputa));
      c.save(); c.translate(x, y); c.scale(k, k); gomitolo(c, { ...g, x: 0, y: 0, rot: g.rot + st.mondo * 9, paura: 0 }, t, true); c.restore();
    }
  }

  // Bagno anni settanta: vasca e lavabo di giorno, doccia e specchio illuminato di sera.
  function bagno(c, ora, quale, w) {
    const s = STANZE[7], d = s.scuro, m = '#57623f', l = '#87916c';
    c.fillStyle = s.muro; c.fillRect(0, 0, w, 400); for (let x = 0; x < w; x += 64) { c.fillStyle = s.riga; c.fillRect(x, 0, 32, 190); disco(c, x + 16, 40 + (x % 128 ? 46 : 0), 5, 9, s.muro); disco(c, x + 16, 128 + (x % 128 ? 28 : 0), 5, 9, s.muro); }
    c.fillStyle = '#747e5b'; c.fillRect(0, 186, w, 200);
    for (let r = 0; r < 10; r++) for (let i = -1; i * 38 < w; i++) { c.fillStyle = (i * 5 + r * 7) % 17 === 0 ? '#96a07a' : (i + r * 2) % 4 ? '#626c4b' : '#67714f'; c.fillRect(i * 38 + (r % 2 ? 19 : 0) + 1, 194 + r * 19, 36, 17); }
    c.fillStyle = '#a7ae8a'; c.fillRect(0, 184, w, 6); c.fillStyle = d; c.fillRect(0, 190, w, 2.4);
    const lavabo = (x) => { poli(c, [[x - 13, 318], [x + 13, 318], [x + 18, 392], [x - 18, 392]], m); poli(c, [[x - 52, 292], [x + 52, 292], [x + 34, 322], [x - 34, 322]], l); rett(c, x - 56, 286, 112, 9, 4, '#98a27d'); tratto(c, d, 5, () => { c.moveTo(x, 286); c.lineTo(x, 268); c.quadraticCurveTo(x + 2, 260, x + 13, 262); c.lineTo(x + 15, 270); }); };
    if (quale === 0) {
      finestra(c, 96, 62, 132, 92, ora.cielo, () => { for (const [x, y, r] of [[110, 160, 30], [146, 168, 34], [188, 162, 32], [226, 168, 28]]) disco(c, x, y, r, r, '#9cc48a'); disco(c, 196, 84, 12, undefined, '#fff8df'); });
      // vasca con le zampe, paperella e doccetta
      tratto(c, d, 4.5, () => { c.moveTo(92, 300); c.lineTo(92, 226); c.quadraticCurveTo(94, 212, 110, 214); }); poli(c, [[104, 208], [122, 214], [116, 226], [100, 219]], d);
      for (const x of [112, 286]) { tratto(c, m, 11, () => { c.moveTo(x, 362); c.quadraticCurveTo(x + (x < 200 ? -10 : 10), 374, x + (x < 200 ? -6 : 6), 386); }); disco(c, x + (x < 200 ? -8 : 8), 388, 11, 6, m); }
      c.fillStyle = l; c.beginPath(); c.moveTo(78, 306); c.lineTo(322, 306); c.bezierCurveTo(318, 356, 300, 372, 262, 372); c.lineTo(136, 372); c.bezierCurveTo(100, 372, 82, 356, 78, 306); c.fill();
      rett(c, 70, 298, 260, 11, 5.5, '#98a27d');
      for (const [x, y, r] of [[176, 296, 12], [196, 290, 15], [220, 293, 13], [240, 297, 9]]) disco(c, x, y, r, r * 0.8, '#a7b08e');
      disco(c, 268, 291, 11, 8, '#b09a4e'); disco(c, 276, 281, 6.5, 6.5, '#b09a4e'); poli(c, [[282, 280], [289, 282], [282, 285]], '#a06a42');
      // specchio, lavabo che gocciola, termosifone con l'asciugamano
      disco(c, 565, 176, 45, 56, m); disco(c, 565, 176, 38, 49, '#8f9d88'); poli(c, [[545, 140], [556, 134], [590, 206], [580, 214]], 'rgba(240,246,226,.16)');
      lavabo(565); for (let i = 0; i < 6; i++) rett(c, 668 + i * 16, 288, 12, 92, 5, m); rett(c, 662, 296, 104, 7, 3, d); rett(c, 662, 362, 104, 7, 3, d); rett(c, 690, 284, 52, 48, 3, '#7d8562'); c.fillStyle = m; c.fillRect(690, 316, 52, 5);
      // cartello di pavimento bagnato
      poli(c, [[352, 350], [372, 350], [382, 396], [342, 396]], '#a8924a'); tratto(c, '#6d6034', 2, () => { c.moveTo(362, 358); c.lineTo(362, 372); c.moveTo(362, 378); c.lineTo(362, 379); });
    } else {
      // doccia con la tenda, che si ferma prima del pavimento
      tratto(c, d, 5, () => { c.moveTo(54, 92); c.lineTo(250, 92); }); tratto(c, d, 4.5, () => { c.moveTo(80, 160); c.lineTo(80, 118); c.quadraticCurveTo(82, 108, 96, 110); }); poli(c, [[90, 106], [112, 112], [108, 124], [86, 118]], d);
      c.fillStyle = m; c.beginPath(); c.moveTo(116, 94); c.lineTo(244, 94); for (let i = 0; i < 6; i++) { const x = 246 - i * 21; c.quadraticCurveTo(x - 9, 372, x - 21, 362 + (i % 2) * 4); } c.closePath(); c.fill();
      tratto(c, d, 1.6, () => { for (let i = 1; i < 6; i++) { c.moveTo(118 + i * 21, 96); c.lineTo(120 + i * 21, 356); } }); for (let i = 0; i < 7; i++) { disco(c, 120 + i * 20, 92, 3.6, undefined, l); } for (let i = 0; i < 9; i++) disco(c, 134 + (i * 53) % 100, 128 + i * 25, 6, 6, '#66714c');
      rett(c, 50, 372, 206, 20, 5, l);
      // specchio con le lampadine, sopra la mensola di vetro
      rett(c, 338, 62, 124, 126, 7, m); rett(c, 350, 74, 100, 104, 4, ora.sera ? '#8b9aa0' : '#8f9d88'); poli(c, [[366, 74], [390, 74], [432, 178], [408, 178]], 'rgba(240,246,226,.14)');
      lavabo(400);
      // lettiera con la paletta, termosifone
      poli(c, [[528, 356], [622, 356], [614, 394], [536, 394]], m); rett(c, 522, 350, 106, 9, 4, l); for (let i = 0; i < 14; i++) disco(c, 532 + i * 6.6, 348 - (i * 5) % 4, 4.4, 3, '#97987a'); tratto(c, d, 4, () => { c.moveTo(606, 350); c.lineTo(622, 322); });
      for (let i = 0; i < 6; i++) rett(c, 668 + i * 16, 288, 12, 92, 5, m); rett(c, 662, 296, 104, 7, 3, d); rett(c, 662, 362, 104, 7, 3, d);
    }
    c.fillStyle = 'rgba(24,30,20,.22)'; c.fillRect(0, 379, w, 6);
  }
  const lampadine = (c) => { for (const x of [344, 456]) for (const y of [80, 108, 136, 164]) { disco(c, x, y, 11, undefined, 'rgba(255,226,150,.18)'); disco(c, x, y, 4.4, undefined, '#ffe9b0'); } };
  function mattonelle(c, ora, w) {
    const s = STANZE[7]; c.fillStyle = s.zoccolo; c.fillRect(0, 384, w, 13); c.fillStyle = 'rgba(40,30,30,.26)'; c.fillRect(0, 394, w, 3);
    c.fillStyle = s.legno; c.fillRect(0, 397, w, H - 397);
    for (const [y, h, p, r] of [[397, 13, 46, 0], [410, 17, 53, 1], [427, 23, 61, 0]]) for (let i = -9; i < 9; i++) {
      const x = w / 2 + (i + r / 2) * p; tratto(c, s.fuga, 1.5, () => { c.moveTo(x, y); c.lineTo(x + (x - w / 2) * 0.05, y + h); c.moveTo(x, y); c.lineTo(x + p, y); }); if (i % 2) disco(c, x, y, 3.6, 1.8, '#7d8a66');
    }
    if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, 384, w, H - 384); }
  }
  // Pozza: il bordo segna esattamente dove si scivola, e il velo della sera non la spegne.
  const formaPozza = (c, p, r) => { const x = p.x + p.w / 2, l = p.w / 2 - r; c.beginPath(); c.moveTo(x - l, 420); c.bezierCurveTo(x - l, 408 + r, x - l * 0.45, 411 + r, x - l * 0.2, 409 + r); c.bezierCurveTo(x + l * 0.2, 405 + r, x + l, 408 + r, x + l, 420); c.bezierCurveTo(x + l, 433 - r, x + l * 0.4, 430 - r, x + l * 0.1, 432 - r); c.bezierCurveTo(x - l * 0.3, 436 - r, x - l, 432 - r, x - l, 420); c.closePath(); };
  // resta = da 1 a 0 mentre si asciuga, a livello finito.
  function disegnaPozza(c, p, resta) {
    if (resta < 1) { const x = p.x + p.w / 2; c.translate(x, 420); c.scale(resta, resta); c.translate(-x, -420); }
    formaPozza(c, p, 0); c.fillStyle = '#25567c'; c.fill(); formaPozza(c, p, 2.2); c.fillStyle = '#5fb3d6'; c.fill();
    c.save(); formaPozza(c, p, 2.2); c.clip(); disco(c, p.x + p.w * 0.6, 429, p.w * 0.5, 7, '#7cc7e2'); c.restore();
    tratto(c, '#e4f7fc', 2.4, () => { c.moveTo(p.x + p.w * 0.16, 415); c.quadraticCurveTo(p.x + p.w * 0.26, 411.5, p.x + p.w * 0.42, 412); }); disco(c, p.x + p.w * 0.5, 412, 2, 1.2, '#e4f7fc');
  }
  // Cerchi sull'acqua: seguono il tempo del gioco, quindi si fermano con il focus.
  function increspa(c, p, i, mondo) {
    c.save(); formaPozza(c, p, 3); c.clip();
    for (const [f, q] of [[0.3, 0], [0.72, 0.55]]) { const a = (mondo * 0.45 + q + i * 0.3) % 1; c.globalAlpha = (1 - a) * 0.8; tratto(c, '#e4f7fc', 1.5, () => c.ellipse(p.x + p.w * f, 422, 3 + a * 24, 1.2 + a * 7, 0, 0, TAU)); }
    c.restore();
  }

  // Camera da letto: di giorno armadio aperto e tende, di notte abat-jour accese e stelle fosforescenti.
  const stella = (c, x, y, r, col) => poli(c, Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), col);
  function camera(c, ora, quale, w) {
    const s = STANZE[8], d = s.scuro, m = '#41606f', l = '#63849a', chiaro = '#7c9bae';
    c.fillStyle = s.muro; c.fillRect(0, -GIU, w, 400 + GIU);
    for (let x = 0, i = 0; x < w; x += 80, i++) {
      c.fillStyle = s.riga; c.fillRect(x, -GIU, 40, 390 + GIU);
      for (let y = 34 + (i % 2) * 34 - Math.ceil(GIU / 204) * 204, j = i; y < 390; y += 68, j++) if (j % 3) stella(c, x + 60, y, 6, '#567a90'); else { disco(c, x + 60, y, 7, 7, '#567a90'); disco(c, x + 63, y - 2, 6, 6, s.muro); }
    }
    const comodino = (x) => { rett(c, x - 30, 326, 60, 62, 4, m); c.fillStyle = d; c.fillRect(x - 24, 346, 48, 2.4); c.fillRect(x - 24, 368, 48, 2.4); disco(c, x, 337, 2.6, undefined, chiaro); disco(c, x, 358, 2.6, undefined, chiaro); rett(c, x - 34, 321, 68, 7, 3, l); };
    const abatjour = (x) => { rett(c, x - 11, 314, 22, 7, 3, d); c.fillStyle = d; c.fillRect(x - 2, 284, 4, 32); poli(c, [[x - 13, 252], [x + 13, 252], [x + 24, 288], [x - 24, 288]], quale ? '#ffe0a0' : chiaro); };
    const testata = (x, largo, alto) => { rett(c, x, alto, largo, 404 - alto, [22, 22, 0, 0], m); rett(c, x + 9, alto + 9, largo - 18, 80, 15, l); const n = Math.round(largo / 62); for (let i = 0; i < n; i++) for (const y of [alto + 24, alto + 46]) disco(c, x + largo * (i + (y > alto + 30 ? 0.75 : 0.35)) / n, y, 2.6, undefined, m); };
    const guanciale = (x, y) => { rett(c, x, y, 78, 30, 13, '#93aebd'); c.fillStyle = '#829fb0'; c.beginPath(); c.ellipse(x + 39, y + 27, 30, 5, 0, 0, TAU); c.fill(); };
    if (quale === 0) {
      c.save(); if (GIU) c.translate(0, -GIU - 6);
      finestra(c, 304, 58, 192, 142, ora.cielo, () => { disco(c, 452, 92, 15, undefined, '#fff8df'); disco(c, 352, 100, 26, 8, '#fff'); disco(c, 370, 94, 18, 9, '#fff'); tetti(c, 304, 58, 192, 142, ['#cf8b6c', '#b97a64', '#f0d5ae', '#e8c496', '#8a6a5a']); });
      tratto(c, d, 5, () => { c.moveTo(280, 46); c.lineTo(520, 46); }); for (const v of [-1, 1]) { const x = 400 + v * 122; c.fillStyle = '#7391a5'; c.beginPath(); c.moveTo(x, 48); c.lineTo(x - v * 46, 48); c.quadraticCurveTo(x - v * 40, 140, x - v * 16, 168); c.quadraticCurveTo(x - v * 24, 206, x - v * 28, 230); c.lineTo(x + v * 8, 230); c.closePath(); c.fill(); tratto(c, l, 2, () => { for (const q of [12, 26]) { c.moveTo(x - v * q, 50); c.quadraticCurveTo(x - v * q, 130, x - v * 8, 164); } }); }
      c.restore();
      if (GIU) { testata(300, 200, 296); guanciale(315, 372); guanciale(407, 372); comodino(232); abatjour(232); comodino(568); rett(c, 546, 313, 46, 8, 2, d); rett(c, 550, 305, 38, 8, 2, '#567a90'); rett(c, 547, 298, 36, 7, 2, d); return; }
      testata(254, 292, 296); guanciale(290, 372); guanciale(432, 372);
      // cassettiera sotto il quadro, con un cassetto aperto da cui esce una manica
      rett(c, 56, 286, 150, 104, 5, m); for (const y of [294, 326, 358]) { rett(c, 64, y, 134, 27, 3, l); for (const x of [98, 164]) disco(c, x, y + 13, 3, undefined, d); }
      c.fillStyle = d; c.fillRect(64, 322, 134, 8); rett(c, 60, 330, 142, 30, 3, '#6d8ea4'); for (const x of [98, 164]) disco(c, x, 345, 3, undefined, d); tratto(c, '#6d7fa0', 12, () => { c.moveTo(122, 326); c.quadraticCurveTo(140, 328, 138, 352); }); rett(c, 50, 280, 162, 9, 4, l);
      rett(c, 72, 272, 52, 8, 2, d); rett(c, 77, 264, 44, 8, 2, '#567a90'); rett(c, 74, 257, 40, 7, 2, d); // libri, bassi: sopra c'è il quadro
      comodino(620); abatjour(620);
      for (const x of [676, 706]) { disco(c, x, 379, 14, 5, m); disco(c, x + 5, 375, 8, 5, l); } // ciabatte
    } else {
      finestra(c, 336, 62, 128, 84, ora.cielo, () => { disco(c, 432, 88, 13, undefined, '#fbf1cf'); disco(c, 438, 84, 11, 11, '#27306a'); for (const [x, y] of [[352, 82], [374, 100], [392, 78], [410, 118], [366, 124]]) disco(c, x, y, 1.5, 1.5, '#fbf1cf'); });
      testata(64, 212, 300); guanciale(88, 374); guanciale(176, 374); testata(524, 212, 300); guanciale(548, 374); guanciale(636, 374);
      comodino(336); abatjour(336); comodino(464); rett(c, 442, 296, 44, 26, 4, d); c.fillStyle = '#9fd0a8'; for (const [x, a] of [[450, 14], [456, 14], [466, 14], [474, 14]]) c.fillRect(x, 302, 3, a); // sveglia
      rett(c, 380, 334, 40, 54, 3, m); for (let i = 0; i < 4; i++) { c.fillStyle = [l, chiaro, '#6d7fa0', l][i]; c.fillRect(384, 340 + i * 11, 32, 8); } // pila di libri
      rett(c, 700, 118, 62, 78, 3, d); c.fillStyle = l; c.fillRect(707, 125, 48, 64); disco(c, 731, 160, 14, 12, d); poli(c, [[719, 152], [720, 138], [728, 148]], d); poli(c, [[743, 152], [742, 138], [734, 148]], d);
    }
  }
  const lucine = (c) => { // dopo il velo della notte, così restano accese
    poli(c, [[312, 288], [360, 288], [398, 392], [274, 392]], 'rgba(255,222,150,.2)'); poli(c, [[323, 252], [349, 252], [374, 150], [298, 150]], 'rgba(255,222,150,.1)'); poli(c, [[323, 252], [349, 252], [360, 288], [312, 288]], '#ffe0a0');
    for (const [x, y, r] of [[52, 40, 7], [118, 66, 5], [176, 30, 8], [238, 74, 5], [286, 34, 6], [512, 36, 7], [566, 72, 5], [624, 28, 8], [684, 62, 6], [748, 34, 7]]) { disco(c, x, y, r * 2, undefined, 'rgba(200,245,190,.1)'); stella(c, x, y, r, '#c4eeb4'); }
  };
  // Letto a molle, visto dai piedi: il gatto ci cammina sopra. Il bordo è esattamente la zona che fa rimbalzare.
  function letto(c, l, xGatto, resta) {
    const { dura } = globale.Logica.LETTO, a = l.x, b = l.x + l.w, q = l.colpo / dura, passi = 24;
    const giu = (x) => resta * (q * Math.cos((1 - q) * 8) * (3 + l.peso * 0.09) * Math.exp(-(((x - l.dove) / 36) ** 2)) + 2 * Math.exp(-(((x - xGatto) / 24) ** 2)));
    const bordo = (y, da = a, al = b) => Array.from({ length: passi + 1 }, (_, i) => { const x = da + (al - da) * i / passi; return [x, y + giu(x)]; });
    const fascia = (su, sotto) => [...su, ...[...sotto].reverse()], contorno = (p) => { c.lineJoin = 'round'; c.lineWidth = 3.4; c.strokeStyle = NERO; poli(c, p); c.stroke(); };
    rett(c, a - 1.6, 439.4, l.w + 3.2, 9.4, 3, NERO); rett(c, a, 441, l.w, 6.4, 2, '#7d5238');
    const n = Math.round(l.w / 20), molle = () => { for (let i = 0; i < n; i++) { const x = a + (i + 0.5) * l.w / n, su = 430 + giu(x), h = (440 - su) / 4; for (let j = 0; j <= 4; j++) { const p = [x + (j % 2 ? 4.6 : -4.6), su + j * h]; if (j) c.lineTo(...p); else c.moveTo(...p); } } };
    tratto(c, NERO, 3.6, molle); tratto(c, '#d3dad6', 1.7, molle);
    const dietro = [[a + 9, 404], [b - 9, 404]], sopra = [...dietro, ...[...bordo(422)].reverse()], fronte = fascia(bordo(422), bordo(430));
    contorno(sopra); contorno(fronte);
    poli(c, sopra, '#f6ecdb'); c.save(); poli(c, sopra); c.clip();
    poli(c, fascia(bordo(409.5), bordo(424)), '#d9836f'); for (let x = a + 16; x < b; x += 38) { const m = (a + b) / 2, i = (x - m) * 0.03; poli(c, [[x - i, 409], [x + 13 - i, 409], [x + 14 + i, 430], [x + 1 + i, 430]], '#e79c87'); } tratto(c, '#b9604f', 1.4, () => { bordo(410).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); });
    c.restore();
    poli(c, fronte, '#efe4cf'); tratto(c, '#7fa3bd', 1.5, () => { for (let x = a + 7; x < b - 3; x += 9) { const g = giu(x); c.moveTo(x, 424.4 + g); c.lineTo(x, 428.4 + g); } });
  }

  /* ---------- corridoio ---------- */
  function corridoio(c, quale, ora, w) {
    const s = STANZE[9], d = s.scuro, m = '#6f5631', l = '#a48751', chiaro = '#bda06a';
    c.fillStyle = s.muro; c.fillRect(0, 0, w, 400);
    c.fillStyle = s.riga; for (let x = 0; x < w; x += 40) { c.fillRect(x, 0, 16, 290); c.fillRect(x + 22, 0, 2, 290); }
    // boiserie: cornice e pannelli
    c.fillStyle = m; c.fillRect(0, 286, w, 100); c.fillStyle = l; c.fillRect(0, 280, w, 8); c.fillStyle = d; c.fillRect(0, 288, w, 2.5);
    for (let x = 10; x < w; x += 78) { rett(c, x, 300, 62, 74, 3, d); rett(c, x + 3, 303, 58, 70, 2, '#775d36'); }
    const cornice = (x, y, lw, h, f) => { rett(c, x, y, lw, h, 3, d); c.fillStyle = l; c.fillRect(x + 6, y + 6, lw - 12, h - 12); c.save(); c.beginPath(); c.rect(x + 6, y + 6, lw - 12, h - 12); c.clip(); f(x + lw / 2, y + h / 2); c.restore(); };
    const scarpa = (x, v) => { c.save(); c.translate(x, 384); c.scale(v, 1); rett(c, -17, -5, 34, 5, 2, d); c.fillStyle = m; c.beginPath(); c.moveTo(-16, -5); c.lineTo(-15, -18); c.lineTo(-3, -18); c.quadraticCurveTo(2, -10, 15, -9); c.quadraticCurveTo(18, -7, 17, -5); c.fill(); c.restore(); };
    const base = (x) => { rett(c, x - 17, 358, 34, 28, 4, '#3c2f22'); rett(c, x - 12, 363, 24, 5, 2, '#2c2219'); disco(c, x, 375, 2.2, undefined, '#7fd6c8'); }; // dove si ricarica l'aspirapolvere
    if (quale === 0) {
      // portoncino con lo spioncino, la buca delle lettere e la finestrella
      rett(c, 324, 86, 152, 300, [76, 76, 0, 0], d); rett(c, 334, 96, 132, 290, [66, 66, 0, 0], '#93512f');
      c.save(); rett(c, 346, 108, 108, 76, [54, 54, 4, 4]); c.clip(); const g = c.createLinearGradient(0, 108, 0, 184); g.addColorStop(0, ora.cielo[0]); g.addColorStop(1, ora.cielo[1]); c.fillStyle = g; c.fillRect(346, 108, 108, 76);
      disco(c, 428, 136, 9, undefined, '#fff8df'); tetti(c, 346, 124, 108, 60, ['#cf8b6c', '#b97a64', '#f0d5ae', '#e8c496', '#8a6a5a']); c.restore();
      tratto(c, '#7a4025', 5, () => { c.moveTo(400, 108); c.lineTo(400, 184); c.moveTo(400, 184); c.lineTo(364, 124); c.moveTo(400, 184); c.lineTo(436, 124); });
      for (const x of [350, 406]) for (const [y, h] of [[202, 62], [298, 74]]) { rett(c, x, y, 44, h, 4, '#7a4025'); rett(c, x + 4, y + 4, 36, h - 8, 3, '#88492a'); }
      rett(c, 376, 274, 48, 14, 3, '#5f3220'); rett(c, 381, 279, 38, 4, 2, '#d3ad62'); disco(c, 450, 284, 6, undefined, '#d3ad62'); disco(c, 400, 236, 3.4, undefined, '#d3ad62');
      rett(c, 336, 384, 128, 9, 2, '#5b4a3c');
      // a sinistra consolle con lo specchio, a destra appendiabiti e scarpe
      disco(c, 150, 178, 50, 66, d); disco(c, 150, 178, 43, 59, '#b4a884'); poli(c, [[128, 214], [150, 126], [166, 130], [144, 224]], 'rgba(255,250,225,.22)');
      rett(c, 84, 292, 134, 9, 3, l); rett(c, 92, 301, 118, 18, 2, d); for (const x of [98, 196]) { c.fillStyle = d; c.fillRect(x, 318, 8, 68); } disco(c, 151, 310, 3, undefined, chiaro);
      c.fillStyle = chiaro; c.beginPath(); c.arc(118, 280, 15, 0, Math.PI); c.fill(); c.fillRect(112, 288, 12, 4); rett(c, 172, 262, 16, 30, [8, 8, 2, 2], m); tratto(c, m, 3, () => { c.moveTo(180, 264); c.quadraticCurveTo(176, 244, 168, 238); c.moveTo(180, 262); c.quadraticCurveTo(186, 246, 194, 240); });
      rett(c, 252, 322, 30, 64, 4, d); tratto(c, l, 4, () => { c.moveTo(262, 324); c.lineTo(258, 288); c.quadraticCurveTo(250, 278, 246, 288); c.moveTo(273, 324); c.lineTo(277, 294); c.quadraticCurveTo(285, 284, 289, 294); });
      rett(c, 540, 126, 200, 12, 3, d); for (const x of [562, 610, 658, 706]) { c.fillStyle = chiaro; c.fillRect(x - 2, 134, 4, 10); disco(c, x, 146, 4, undefined, chiaro); }
      poli(c, [[596, 150], [624, 150], [640, 176], [644, 280], [576, 280], [580, 176]], m); c.fillStyle = d; c.fillRect(609, 160, 2.4, 118); for (const y of [186, 214, 242]) disco(c, 616, y, 2.6, undefined, d);
      poli(c, [[690, 150], [722, 150], [734, 178], [738, 262], [674, 262], [678, 178]], '#7b6038'); c.fillStyle = m; c.fillRect(705, 160, 2.4, 100);
      tratto(c, l, 11, () => { c.moveTo(556, 154); c.quadraticCurveTo(552, 200, 558, 246); c.moveTo(568, 154); c.lineTo(570, 222); }); disco(c, 658, 150, 24, 6, d); rett(c, 645, 132, 26, 18, [10, 10, 0, 0], d);
      scarpa(572, 1); scarpa(612, 1); scarpa(668, -1); base(40);
    } else {
      // sotto la scarpiera: panca con i cuscini, quadretti, portaombrelli e due applique accese
      rett(c, 296, 334, 208, 12, 3, l); for (const x of [306, 484]) { c.fillStyle = d; c.fillRect(x, 346, 10, 40); } c.fillStyle = d; c.fillRect(306, 366, 188, 6);
      rett(c, 314, 314, 62, 22, 9, chiaro); rett(c, 424, 306, 40, 30, 9, '#8d6f43'); scarpa(346, 1); scarpa(398, -1); scarpa(446, 1);
      cornice(140, 252, 60, 72, (x, y) => { disco(c, x, y + 14, 16, 14, m); poli(c, [[x - 14, y + 6], [x - 13, y - 10], [x - 2, y + 2]], m); poli(c, [[x + 14, y + 6], [x + 13, y - 10], [x + 2, y + 2]], m); });
      cornice(222, 262, 48, 52, (x, y) => { disco(c, x, y, 13, undefined, m); tratto(c, m, 3, () => { c.moveTo(x + 10, y + 8); c.quadraticCurveTo(x + 18, y + 14, x + 24, y + 8); }); });
      cornice(536, 256, 88, 58, (x) => { poli(c, [[x - 44, 312], [x - 18, 276], [x + 2, 300], [x + 20, 282], [x + 44, 312]], m); disco(c, x + 26, 272, 5, undefined, chiaro); });
      rett(c, 650, 318, 34, 68, 4, d); tratto(c, l, 4, () => { c.moveTo(661, 320); c.lineTo(657, 284); c.quadraticCurveTo(649, 274, 645, 284); c.moveTo(673, 320); c.lineTo(678, 290); c.quadraticCurveTo(686, 280, 690, 290); });
      rett(c, 92, 348, 34, 38, [3, 3, 8, 8], d); for (const [x, y, r] of [[96, 322, -0.6], [108, 308, 0], [120, 320, 0.6], [102, 334, -0.3], [116, 336, 0.4]]) { c.save(); c.translate(x, y); c.rotate(r); disco(c, 0, 0, 8, 19, m); c.restore(); }
      for (const x of [46, 754]) { rett(c, x - 6, 214, 12, 26, 4, d); c.fillStyle = d; c.fillRect(x - 2, 204, 4, 16); }
      base(760);
    }
  }
  const applique = (c) => { for (const x of [46, 754]) { poli(c, [[x - 15, 206], [x + 15, 206], [x + 70, 384], [x - 70, 384]], 'rgba(255,214,140,.13)'); poli(c, [[x - 12, 176], [x + 12, 176], [x + 44, 40], [x - 44, 40]], 'rgba(255,214,140,.12)'); poli(c, [[x - 10, 176], [x + 10, 176], [x + 17, 206], [x - 17, 206]], '#ffe0a0'); } };
  function passatoia(c, s, w) { // parquet con la guida lunga
    parquet(c, s, w); c.fillStyle = '#6e3a3c'; c.fillRect(70, 411, w - 140, 27); c.fillStyle = '#8a5350'; c.fillRect(70, 414, w - 140, 2.4); c.fillRect(70, 432.6, w - 140, 2.4);
    for (let x = 92; x < w - 84; x += 34) poli(c, [[x, 418.4], [x + 8, 424.4], [x, 430.4], [x - 8, 424.4]], '#8a5350'); c.fillStyle = '#c9b48c'; for (let y = 412; y < 437; y += 3.4) { c.fillRect(63, y, 7, 1.6); c.fillRect(w - 70, y, 7, 1.6); }
  }

  /* ---------- tetto ---------- */
  const mescola = (a, b, q) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - q) + parseInt(b.slice(i, i + 2), 16) * q).toString(16).padStart(2, '0')).join('');
  function tetto(c, ora, quale, w) {
    const s = STANZE[10], T = (col) => mescola(col, '#14123c', ora.buio), d = T(s.scuro), luce = '#ffd98c', colmo = COLMO - GIU, base = 208; // il paesaggio è disegnato per un colmo a 208
    const g = c.createLinearGradient(0, -GIU, 0, colmo + 22); g.addColorStop(0, ora.cielo[0]); g.addColorStop(1, ora.cielo[1]); c.fillStyle = g; c.fillRect(0, -GIU, w, colmo + 32 + GIU);
    c.save(); c.translate(0, colmo - base);
    for (let i = 0; i < (quale ? 46 : 16); i++) disco(c, (i * 137 + 23) % w, 22 + base - COLMO + (i * 71) % (quale ? 150 : 70), i % 5 ? 1.1 : 1.8, undefined, quale ? '#e9ebff' : 'rgba(255,240,225,.7)');
    if (quale) { disco(c, 612, 84, 58, undefined, 'rgba(250,244,214,.1)'); disco(c, 612, 84, 40, undefined, '#f8f1d3'); for (const [x, y, r] of [[600, 72, 8], [626, 92, 10], [604, 100, 5], [628, 66, 4]]) disco(c, x, y, r, undefined, '#e8dfb8'); }
    else { for (const [x, y, rx] of [[150, 92, 90], [230, 100, 60], [590, 70, 100], [660, 78, 70], [470, 128, 80]]) disco(c, x, y, rx, 5, 'rgba(244,170,140,.32)'); if (GIU) c.translate(-70, -40); c.fillStyle = '#fdf1d2'; c.beginPath(); c.arc(676, 58, 14, 0.35, Math.PI + 1.25); c.quadraticCurveTo(673, 64, 676 + 14 * Math.cos(0.35), 58 + 14 * Math.sin(0.35)); c.fill(); if (GIU) c.translate(70, 40); }
    // città in lontananza
    const lontano = quale ? '#232a57' : '#6d4a70', case_ = [[0, 160, 70], [62, 176, 60], [210, 150, 46], [250, 170, 90], [336, 156, 50], [382, 178, 80], [470, 164, 60], [526, 150, 36], [560, 172, 90], [690, 158, 60], [744, 174, 60]];
    for (const [x, y, lw] of case_) { c.fillStyle = lontano; c.fillRect(x, y, lw, 60); poli(c, [[x - 4, y], [x + lw / 2, y - 12], [x + lw + 4, y]], lontano); for (let i = 0; i * 14 < lw - 14; i++) if ((x + i * 5) % 3) { c.fillStyle = quale ? 'rgba(255,214,130,.6)' : 'rgba(255,214,130,.45)'; c.fillRect(x + 8 + i * 14, y + 9 + ((x + i) % 2) * 13, 5, 7); } }
    // comignoli e antenna, prima delle tegole che ne coprono la base
    const comignolo = (x, y, lw) => { c.fillStyle = T('#6d434a'); c.fillRect(x, y, lw, base + 20 - y); c.fillStyle = d; for (let r = 0; y + 14 + r * 12 < base; r++) { c.fillRect(x, y + 14 + r * 12, lw, 1.6); for (let k = 0; k * 18 < lw; k++) c.fillRect(x + (r % 2 ? 9 : 0) + k * 18, y + 14 + r * 12, 1.6, 12); } rett(c, x - 6, y - 4, lw + 12, 12, 2, d); };
    const cx = GIU ? 560 : 116; comignolo(cx, 116, 64); for (const x of [cx + 16, cx + 44]) rett(c, x - 8, 98, 18, 16, [4, 4, 0, 0], T('#8c5650')); comignolo(708, 142, 46); rett(c, 720, 124, 22, 16, [4, 4, 0, 0], T('#8c5650'));
    tratto(c, d, 2.4, () => { c.moveTo(268, base + 6); c.lineTo(268, 112); for (const [y, a] of [[118, 26], [130, 20], [142, 14]]) { c.moveTo(268 - a, y); c.lineTo(268 + a, y); } });
    c.restore();
    // tegole: dal basso in alto, ogni fila copre quella sotto
    c.fillStyle = d; c.fillRect(0, colmo, w, 390 - colmo);
    for (let r = Math.floor((390 - colmo) / 27); r >= 0; r--) for (let x = r % 2 ? -17 : 0, i = 0; x < w; x += 34, i++) { const y = colmo - 6 + r * 27; rett(c, x, y, 34, 35, [0, 0, 17, 17], d); rett(c, x + 1.2, y, 31.6, 32.6, [0, 0, 16, 16], T((i * 5 + r * 3) % 7 < 2 ? s.riga : (i + r) % 5 ? s.muro : '#784a50')); }
    for (let x = -10; x < w; x += 46) { rett(c, x, colmo - 13, 50, 17, [8, 8, 3, 3], d); rett(c, x + 1.4, colmo - 11.6, 45, 14, [7, 7, 2, 2], T('#8f5c5c')); }
    // abbaino e lucernario
    c.fillStyle = T('#6d434a'); c.fillRect(556, 262, 108, 92); poli(c, [[542, 266], [610, 218], [678, 266]], d); poli(c, [[556, 264], [610, 226], [664, 264]], T('#8f5c5c')); rett(c, 580, 276, 60, 66, [30, 30, 2, 2], d); rett(c, 585, 281, 50, 58, [25, 25, 1, 1], quale ? luce : '#c78f78');
    c.fillStyle = d; c.fillRect(608, 281, 4, 58); c.fillRect(585, 312, 50, 4); if (quale) { c.fillStyle = 'rgba(90,50,50,.75)'; c.beginPath(); c.ellipse(596, 338, 8, 11, 0, Math.PI, TAU); c.fill(); disco(c, 596, 324, 5.6, undefined, '#7a4a44'); poli(c, [[591, 322], [591.4, 314], [595, 319]], '#7a4a44'); poli(c, [[601, 322], [600.6, 314], [597, 319]], '#7a4a44'); } // un altro gatto alla finestra
    c.save(); if (GIU) c.translate(90, 0);
    poli(c, [[176, 262], [262, 262], [274, 336], [164, 336]], d); poli(c, [[182, 267], [256, 267], [266, 331], [172, 331]], quale ? '#e8bd78' : T('#7b7a9c')); c.fillStyle = d; poli(c, [[217, 267], [221, 267], [222, 331], [216, 331]], d); poli(c, [[186, 270], [206, 270], [190, 328], [177, 328]], 'rgba(255,250,230,.18)');
    c.restore();
    // piccione addormentato
    c.save(); c.translate(0, colmo - base); disco(c, 352, 187, 12, 8, d); disco(c, 361, 180, 5, undefined, d); poli(c, [[342, 186], [328, 192], [342, 192]], d); c.restore();
  }
  function colmo(c, ora, w) { // grondaia, e sotto le tegole di colmo su cui cammina il gatto
    const s = STANZE[10], T = (col) => mescola(col, '#14123c', ora.buio * 0.6);
    c.fillStyle = T(s.zoccolo); c.fillRect(0, 384, w, 13); c.fillStyle = T('#97a1ae'); c.fillRect(0, 384, w, 3); c.fillStyle = 'rgba(40,20,30,.35)'; c.fillRect(0, 394, w, 3);
    c.fillStyle = T(s.legno); c.fillRect(0, 397, w, H - 397); c.fillStyle = T('#b97a60'); c.fillRect(0, 400, w, 5); c.fillStyle = T('#8d5443'); c.fillRect(0, 430, w, H - 430);
    for (let x = 30; x < w; x += 82) { rett(c, x, 397, 15, H - 397, 2, T(s.fuga)); rett(c, x + 2, 397, 10, H - 397, 2, T('#b3705a')); c.fillStyle = T('#c98a70'); c.fillRect(x + 2, 400, 10, 5); }
  }
  function filo(c, y) { tratto(c, '#2b2440', 2.6, () => { c.moveTo(0, y); c.lineTo(W, y); }); }
  // Lucine in alto, girandola che annuncia il vento e strisce d'aria durante la raffica. Tutto senza contorno: i gomitoli ci passano davanti.
  function vento(c, st, finito) {
    const v = st.vento, piega = v.vel / 17, gx = W * 0.5475, gy = COLMO - 112;
    tratto(c, '#2b2440', 2, () => { for (let x = 0; x < W; x += 100) { c.moveTo(x, 4); c.quadraticCurveTo(x + 50 + piega * 8, 26, x + 100, 4); } });
    for (let x = 0; x < W; x += 100) for (const [q, y] of [[0.22, 13], [0.5, 19], [0.78, 13]]) { const bx = x + q * 100 + piega * 7, by = y + 2; disco(c, bx, by, 8, undefined, 'rgba(255,220,140,.16)'); disco(c, bx, by, 3.4, undefined, '#ffe3a0'); }
    // asta, nastro e pale
    tratto(c, '#d9b98f', 3.2, () => { c.moveTo(gx, gy); c.lineTo(gx, COLMO - 8); });
    for (const [col, l, giu] of [['#f0846a', 34, 0], ['#ffe2b0', 27, 5]]) { const a = Math.min(1, Math.abs(piega)), sx = Math.sign(piega) || 1, onda = Math.sin(st.mondo * 13 + giu) * 4 * a; tratto(c, col, 3.4, () => { c.moveTo(gx, gy + 32 + giu); c.quadraticCurveTo(gx + sx * l * 0.5 * a, gy + 32 + giu + l * 0.4 * (1 - a) - onda, gx + sx * l * (0.12 + 0.88 * a), gy + 32 + giu + l * (1 - a) + onda); }); }
    c.save(); c.translate(gx, gy); c.rotate(v.giro);
    for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -27); c.quadraticCurveTo(19, -24, 13, -9); c.closePath(); c.fillStyle = i % 2 ? '#ffe2b0' : '#f0846a'; c.fill(); poli(c, [[0, 0], [0, -27], [5, -13]], i % 2 ? '#e3b97e' : '#c65f4c'); c.restore(); }
    disco(c, 0, 0, 4.4, undefined, '#fff4dc'); c.restore();
    const forza = finito ? 0 : v.soffio; if (!forza) return;
    c.save(); c.globalAlpha = 0.34 * forza;
    for (let i = 0; i < 11; i++) {
      const l = 60 + (i * 37) % 70, giro = W + 300, x = ((i * 173 + v.dir * st.mondo * (430 + (i % 3) * 90)) % giro + giro) % giro - 150, y = 46 + (i * 61) % (PAV - 92), q = v.dir;
      tratto(c, '#f3f0ff', 2.2, () => { c.moveTo(x - q * l, y); c.lineTo(x, y); if (i % 3 === 0) c.bezierCurveTo(x + q * 16, y, x + q * 16, y - 13, x + q * 5, y - 12); });
    }
    c.restore();
  }

  // PROVA: il soggiorno in un campo stretto e alto. Finestra grande in alto, divano e lampada scesi con il pavimento.
  function soggiornoAlto(c, ora) {
    const s = STANZE[0], d = s.scuro;
    c.fillStyle = s.muro; c.fillRect(0, 0, W, H); c.fillStyle = s.riga; for (let x = 0; x < W; x += 50) c.fillRect(x, 0, 25, H);
    poli(c, [[96, 90], [336, 90], [500, GIU + 390], [190, GIU + 390]], 'rgba(255,246,214,.09)');
    finestra(c, 110, 84, 240, 210, ora.cielo, () => { disco(c, 286, 196, 24, 24, '#fff8df'); disco(c, 176, 136, 32, 9, '#fff'); disco(c, 200, 128, 22, 11, '#fff'); tetti(c, 110, 84, 240, 210, ['#cf6b4c', '#b95a44', '#f0cf9f', '#e8bd86', '#8a5a4a']); });
    c.save(); c.translate(-392, GIU);
    rett(c, 520, 282, 226, 90, 22, d); rett(c, 500, 312, 44, 66, 16, '#2b757b'); rett(c, 722, 312, 44, 66, 16, '#2b757b'); rett(c, 540, 330, 186, 48, 8, '#2b757b');
    c.fillStyle = d; c.fillRect(632, 332, 3, 44); rett(c, 566, 296, 44, 40, 10, '#3c9397');
    c.fillStyle = d; c.fillRect(449, 210, 5, 172); rett(c, 430, 380, 43, 8, 4, d); poli(c, [[434, 164], [469, 164], [484, 212], [419, 212]], '#57a5a4');
    rett(c, 572, 148, 122, 84, 3, d); c.fillStyle = '#57a5a4'; c.fillRect(580, 156, 106, 68); disco(c, 630, 190, 28, 14, d); poli(c, [[654, 190], [674, 176], [674, 204]], d); disco(c, 616, 186, 2.6, 2.6, '#57a5a4');
    c.restore();
    if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, 0, W, PAV - 28); }
    c.save(); c.translate(0, GIU); parquet(c, s, W); c.restore();
  }

  // Che pezzo di stanza si vede in verticale: da quale x comincia.
  const SCORCIO = { 3: 118, 4: 0, 8: 170, 10: 220 };
  function stanzaAlta(c, n, quale) {
    if (n === 0) soggiornoAlto(c, ORE[n][quale]);
    else { c.save(); c.translate(-SCORCIO[n], GIU); stanza(c, n, quale, 800, false, true); c.restore(); }
    if (n === 0 || n === 8) { const s = STANZE[n]; c.fillStyle = s.zoccolo; c.fillRect(0, 0, W, 12); c.fillStyle = 'rgba(40,20,30,.28)'; c.fillRect(0, 9, W, 3); c.fillStyle = 'rgba(20,10,30,.14)'; c.fillRect(0, 12, W, 7); } // cornice del soffitto
  }

  function stanza(c, n, quale = 0, w = W, sfondoSolo = false, dentro = false) {
    const s = STANZE[n], ora = ORE[n][quale];
    if (GIU && !dentro) { stanzaAlta(c, n, quale); return; }
    if (n === 3) { giardino(c, ora, w); if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, -GIU, w, 400 + GIU); } prato(c, w); return; }
    if (n === 4) { cortile(c, ora, w); if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, -GIU, w, 397 + GIU); } lastricato(c, ora, w); return; }
    if (n === 5) { cucina(c, ora, quale, w); if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, 0, w, 384); if (quale) { for (const [a, b] of [[48, 312], [488, 752]]) poli(c, [[a + 10, 212], [b - 10, 212], [b + 26, 318], [a - 26, 318]], 'rgba(255,214,140,.2)'); poli(c, [[356, 198], [444, 198], [474, 318], [326, 318]], 'rgba(255,214,140,.16)'); } } scacchi(c, ora, w); return; }
    if (n === 6) { lavanderia(c, ora, quale, w); if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, 0, w, 384); } if (quale) insegna(c, ora); graniglia(c, ora, w); return; }
    if (n === 7) { bagno(c, ora, quale, w); if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, 0, w, 384); } if (quale) lampadine(c); mattonelle(c, ora, w); return; }
    if (n === 8) { camera(c, ora, quale, w); if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, -GIU, w, 384 + GIU); } if (quale) lucine(c); parquet(c, s, w); return; }
    if (n === 9) { corridoio(c, quale, ora, w); if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, 0, w, 384); } if (quale) applique(c); passatoia(c, s, w); return; }
    if (n === 10) { tetto(c, ora, quale, w); colmo(c, ora, w); return; }
    c.fillStyle = s.muro; c.fillRect(0, 0, w, H);
    if (n < 2) { c.fillStyle = s.riga; for (let x = 0; x < w; x += 50) c.fillRect(x, 0, 25, 390); }
    else { c.fillStyle = s.riga; for (let x = 0; x < w; x += 62) c.fillRect(x + 2, 0, 58, 390); }
    if (!sfondoSolo) {
      if (n === 0) {
        poli(c, [[96, 70], [286, 70], [470, 390], [220, 390]], 'rgba(255,246,214,.09)');
        finestra(c, 100, 66, 180, 150, ora.cielo, () => { disco(c, 238, 100, 17, 17, '#fff8df'); disco(c, 150, 104, 26, 8, '#fff'); disco(c, 168, 98, 18, 9, '#fff'); tetti(c, 100, 66, 180, 150, ['#cf6b4c', '#b95a44', '#f0cf9f', '#e8bd86', '#8a5a4a']); });
        // divano, lampada, quadro
        const d = s.scuro;
        rett(c, 520, 282, 226, 90, 22, d); rett(c, 500, 312, 44, 66, 16, '#2b757b'); rett(c, 722, 312, 44, 66, 16, '#2b757b'); rett(c, 540, 330, 186, 48, 8, '#2b757b');
        c.fillStyle = d; c.fillRect(632, 332, 3, 44); rett(c, 566, 296, 44, 40, 10, '#3c9397');
        c.fillStyle = d; c.fillRect(449, 210, 5, 172); rett(c, 430, 380, 43, 8, 4, d); poli(c, [[434, 164], [469, 164], [484, 212], [419, 212]], '#57a5a4');
        rett(c, 566, 96, 122, 84, 3, d); c.fillStyle = '#57a5a4'; c.fillRect(574, 104, 106, 68); disco(c, 624, 138, 28, 14, d); poli(c, [[648, 138], [668, 124], [668, 152]], d); disco(c, 610, 134, 2.6, 2.6, '#57a5a4');
      } else if (n === 1) {
        const d = s.scuro; c.fillStyle = d; c.fillRect(300, 60, 200, 330);
        for (let r = 0; r < 5; r++) {
          const y = 70 + r * 64; c.fillStyle = '#334b79'; c.fillRect(308, y, 184, 54);
          let x = 312, i = r * 3; while (x < 476) { const b = 9 + ((i * 7) % 8), a = 32 + ((i * 11) % 18); if (i % 6 !== 5) { c.fillStyle = ['#5a78b0', '#46639b', '#6a83b4', '#53709f'][i % 4]; c.fillRect(x, y + 54 - a, b, a); } x += b + 2; i++; }
        }
        finestra(c, 60, 78, 130, 104, ora.cielo, () => { if (ora.sera) { disco(c, 92, 100, 9, 9, '#fbf1cf'); disco(c, 96, 97, 7.5, 7.5, '#2c3870'); } else disco(c, 150, 142, 20, 20, '#fff0c4'); tetti(c, 60, 78, 130, 104, ['#7a4258', '#6a384e', '#9a5862', '#8a4c5a', '#f8cf7f']); });
        // poltrona e lampada da lettura
        const p = '#55739f';
        rett(c, 606, 262, 104, 110, 20, d); rett(c, 588, 314, 34, 64, 13, p); rett(c, 694, 314, 34, 64, 13, p); rett(c, 616, 334, 84, 42, 8, p); rett(c, 630, 296, 52, 40, 10, '#6481ad');
        c.fillStyle = d; c.fillRect(600, 376, 9, 10); c.fillRect(707, 376, 9, 10); c.fillRect(757, 196, 5, 186); rett(c, 738, 380, 43, 7, 3, d);
        if (ora.sera) poli(c, [[742, 194], [777, 194], [812, 388], [640, 388]], 'rgba(255,220,140,.2)');
        poli(c, [[744, 152], [775, 152], [789, 196], [730, 196]], ora.sera ? '#ffe0a0' : '#6481ad');
      } else {
        const d = s.scuro;
        poli(c, [[0, 0], [w, 0], [w, 34], [w / 2, 12], [0, 34]], d); for (const x of [128, 640]) { c.fillStyle = d; c.fillRect(x, 0, 24, 390); } poli(c, [[152, 96], [152, 70], [262, 10], [290, 10]], d); poli(c, [[640, 96], [640, 70], [530, 10], [502, 10]], d);
        disco(c, 400, 150, 82, 82, '#cdbfa8'); c.save(); c.beginPath(); c.arc(400, 150, 70, 0, TAU); c.clip();
        const g = c.createLinearGradient(0, 80, 0, 220); g.addColorStop(0, ora.cielo[0]); g.addColorStop(1, ora.cielo[1]); c.fillStyle = g; c.fillRect(320, 70, 160, 160);
        if (ora.alba) { disco(c, 432, 208, 27, 27, '#fff0c4'); disco(c, 366, 176, 28, 6, '#f7c7a8'); disco(c, 384, 168, 17, 6, '#f7c7a8'); }
        else { disco(c, 424, 128, 24, 24, '#fbf1cf'); disco(c, 434, 121, 20, 20, '#27306a'); for (const [x, y] of [[358, 116], [376, 172], [348, 150], [446, 176], [392, 98], [412, 186]]) disco(c, x, y, 1.7, 1.7, '#fbf1cf'); }
        c.restore();
        c.fillStyle = '#cdbfa8'; c.fillRect(397, 72, 6, 156); c.fillRect(322, 147, 156, 6);
        rett(c, 40, 306, 78, 80, 4, d); c.fillStyle = '#4b5385'; c.fillRect(40, 332, 78, 6); rett(c, 196, 330, 116, 56, 8, d); c.fillStyle = '#4b5385'; c.fillRect(196, 348, 116, 5); c.fillRect(246, 344, 16, 14);
        rett(c, 690, 330, 76, 56, 3, d); rett(c, 702, 286, 54, 44, 3, '#30376a');
      }
    }
    if (ora.velo && !sfondoSolo) { c.fillStyle = ora.velo; c.fillRect(0, 0, w, 384); }
    parquet(c, s, w);
  }
  function parquet(c, s, w) {
    c.fillStyle = s.zoccolo; c.fillRect(0, 384, w, 13); c.fillStyle = 'rgba(40,20,30,.28)'; c.fillRect(0, 394, w, 3);
    c.fillStyle = s.legno; c.fillRect(0, 397, w, H - 397);
    tratto(c, s.fuga, 1.6, () => { c.moveTo(0, 408); c.lineTo(w, 408); c.moveTo(0, 425); c.lineTo(w, 425); for (let i = 0; i * 45 < w; i++) { const x = i * 45; c.moveTo(x + 20, 397); c.lineTo(x + 18, 408); c.moveTo(x, 408); c.lineTo(x - 4, 425); c.moveTo(x + 28, 425); c.lineTo(x + 24, H); } });
  }

  // Una crepa sola: si può rompere. Dopo il primo colpo le piattaforme complesse mostrano il danno.
  const crepa = (c, ...linee) => tratto(c, NERO, 1.7, () => { for (const l of linee) l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); });
  function buco(c, punti, col) { c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = NERO; poli(c, punti); c.stroke(); poli(c, punti, col); }
  // Il cuscino a righe, sulla mensola e mentre cade: angolo in alto a sinistra in (0, 0).
  function cuscino(c, w, h) {
    const m = w / 2, forma = () => { c.beginPath(); c.moveTo(1, 3); c.bezierCurveTo(16, 5, 22, -6, m, -6); c.bezierCurveTo(w - 22, -6, w - 16, 5, w - 1, 3); c.quadraticCurveTo(w - 9, h / 2 + 2, w - 1, h); c.lineTo(1, h); c.quadraticCurveTo(9, h / 2 + 2, 1, 3); c.closePath(); };
    forma(); c.lineJoin = 'round'; c.lineWidth = 3.2; c.strokeStyle = NERO; c.stroke(); c.fillStyle = '#f3ead9'; c.fill();
    c.save(); forma(); c.clip(); for (let x = 12; x < w - 8; x += 14) { const u = (x + 2 - m) / m; poli(c, [[x + u * 3, -8], [x + 4 + u * 3, -8], [x + 4 - u * 2, h + 2], [x - u * 2, h + 2]], '#7fa3bd'); }
    c.fillStyle = 'rgba(40,30,50,.14)'; c.fillRect(0, h - 6, w, 8); c.restore();
  }
  // Gruppi di pezzi: il fondale va dietro ai gomitoli, i pezzi davanti. Sparisce con l'ultimo pezzo. spinta = spostamento delle ceste.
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
      c.fillStyle = '#46342a'; for (let x = 10; x < w - 10; x += 50) for (const y of [66, 112, 158]) c.fillRect(x, y, 40, 2);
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
    const dove = [...new Set(st.piattaforme.filter((p) => p.corsa).map((p) => p.dentro))].map((d) => d.x + d.w / 2);
    if (dove.length > 1) tratto(c, '#4a3444', 2.6, () => { c.moveTo(dove[0], 10); c.lineTo(dove[1], 10); });
    for (const x of dove) { rett(c, x - 3, 0, 6, 16, 2, '#4a3444'); disco(c, x, 18, 10, undefined, '#4a3444'); disco(c, x, 18, 6.5, undefined, '#8a7284'); const a = st.corda * 0.9 * (x < W / 2 ? 1 : -1); tratto(c, '#4a3444', 2, () => { for (const k of [0, Math.PI / 2]) { c.moveTo(x - 6 * Math.cos(a + k), 18 - 6 * Math.sin(a + k)); c.lineTo(x + 6 * Math.cos(a + k), 18 + 6 * Math.sin(a + k)); } }); }
  }
  // colore, luce sopra, ombra sotto
  // Chiaro = si può rompere, scuro = fisso (FISSO). Quello che chiede due colpi, dopo il primo si vede rovinato.
  const PEZZI = { cassa: ['#e8bb82', '#f8dcab', '#bd8a50'], quadro: ['#eecb6c', '#fdeaaa', '#bb9140'], scatolone: ['#ecc795', '#f9e3bd', '#c79a62'], mattone: ['#eeaa93', '#fbcfbd', '#c67e68'], graticcio: ['#efe5cc', '#fffaea', '#c3b595'], vimini: ['#edc688', '#fbe4b5', '#c29354'] };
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
  let perle = {};
  function perline(c, p) {
    const n = (Math.round(p.x / 58) + Math.round(p.y / 38) * 2) % 3, k = scalaSprite || 1, chiave = n + ':' + k;
    if (!perle[chiave]) {
      const t = perle[chiave] = tela(18 * k, 44 * k), q = t.getContext('2d'); q.scale(k, k); q.translate(3, 3);
      q.fillStyle = NERO; q.fillRect(4.4, -2, 3.2, 42); [0, 1, 2].forEach((i) => disco(q, 6, 6.3 + i * 12.7, 7.4, 7.3, NERO));
      [0, 1, 2].forEach((i) => { const [col, ombra] = PERLE[(n + i) % 3], y = 6.3 + i * 12.7; disco(q, 6, y, 5.9, 5.8, ombra); disco(q, 5.7, y - 0.7, 5.3, 4.9, col); disco(q, 4, y - 2.5, 1.7, 1.4, 'rgba(255,255,255,.9)'); });
    }
    c.drawImage(perle[chiave], -3, -3, 18, 44);
  }
  function pezzo(c, p) {
    if (p.aspetto === 'piatto') { piatto(c, p); return; }
    if (p.aspetto === 'asciugamano') { asciugamano(c, p); return; }
    const cassa = p.aspetto === 'cassa', [base, luce, ombra] = PEZZI[p.aspetto], piano = p.w > p.h, { w, h, dentro: d } = p;
    const angolo = piano && (p.x === d.x || p.x + w === d.x + d.w);
    rett(c, -1.4, -1.4, w + 2.8, h + 2.8, 3, NERO); rett(c, 0.4, 0.4, w - 0.8, h - 0.8, 2, base); c.fillStyle = luce; if (piano) c.fillRect(1.5, 0.4, w - 3, 3.4); else c.fillRect(0.4, 1.5, 3.4, h - 3); c.fillStyle = ombra; if (piano) c.fillRect(1.5, h - 3.2, w - 3, 2.8); else c.fillRect(w - 3.2, 1.5, 2.8, h - 3);
    if (p.aspetto === 'scatolone' && piano) tratto(c, '#a8743c', 1.2, () => { for (let x = 3; x < w - 6; x += 6) { c.moveTo(x, h - 2); c.lineTo(x + 3, h - 6); c.lineTo(x + 6, h - 2); } });
    if (p.aspetto === 'vimini') tratto(c, ombra, 1.4, () => { const l = piano ? w : h; for (let x = 4; x < l - 3; x += 6) { if (piano) { c.moveTo(x, h - 2); c.lineTo(x + 3, 2); } else { c.moveTo(2, x + 3); c.lineTo(w - 2, x); } } });
    if (cassa) { if (angolo) disco(c, p.x === d.x ? 6 : w - 6, h / 2, 2, undefined, '#8a6236'); } else if (p.aspetto === 'quadro' && angolo) { const x = p.x === d.x ? 7 : w - 7; disco(c, x, h / 2, 5, 5, ombra); disco(c, x, h / 2, 3, 3, luce); }
  }
  function piattaforma(c, p) {
    c.save(); c.translate(p.x, p.y);
    if (!p.dentro && !['carta', 'rotolo', 'assicella', 'perline', 'montante', 'sportello', 'casetta', 'scatolaFissa'].includes(p.aspetto)) { c.fillStyle = 'rgba(25,15,40,.2)'; c.fillRect(6, p.h, p.w, 9); }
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
    else if (p.aspetto === 'casetta') { // casetta per uccelli
      const casa = [[1, 9], [13, 0], [25, 9], [25, 25], [1, 25]], falda = () => { c.moveTo(-1.5, 10.5); c.lineTo(13, 0.5); c.lineTo(27.5, 10.5); };
      tratto(c, NERO, 2.6, () => { c.moveTo(13, -9); c.lineTo(13, 0); }); tratto(c, NERO, 3.6, () => { casa.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); });
      poli(c, casa, '#f0cf9a'); c.fillStyle = '#ddb57b'; c.fillRect(1, 21.4, 24, 3.6); c.fillRect(21.6, 9, 3.4, 13);
      disco(c, 13, 13.6, 4.1, undefined, '#4a2f25'); tratto(c, NERO, 6.4, falda); tratto(c, '#fdebc8', 3.4, falda);
    } else if (p.aspetto === 'scatolaFissa') {
      const [m, chiaro, scuro] = FISSO.metallo; tratto(c, NERO, 2.6, () => { c.moveTo(13, -9); c.lineTo(13, 0); });
      rett(c, -1.6, -1.6, 29.2, 29.2, 4, NERO); rett(c, 0, 0, 26, 26, 2.5, m); c.fillStyle = scuro; c.fillRect(0, 21, 26, 5); c.fillStyle = chiaro; c.fillRect(1, 0, 24, 3.4);
      poli(c, [[14.6, 6.4], [8, 15], [12.4, 15], [11, 21], [18, 11.8], [13.6, 11.8]], scuro); for (const x of [3.4, 22.6]) disco(c, x, 6.6, 1.2, undefined, scuro);
    }
    else if (p.aspetto === 'montante') { // le colonne finiscono sotto il cappello
      const giu = p.h > p.w; rett(c, -1.6, giu ? -3 : -1.6, p.w + 3.2, p.h + (giu ? 4.6 : 3.2), 3, NERO); rett(c, 0, giu ? -3 : 0, p.w, p.h + (giu ? 3 : 0), 2, FISSO.legno[0]); c.fillStyle = FISSO.legno[1]; if (giu) c.fillRect(0.6, 0, 3, p.h - 1); else c.fillRect(1, 0, p.w - 2, 3.6);
    } else if (p.aspetto === 'sportello') {
      rett(c, -0.6, -1.6, p.w + 1.2, p.h + 3.2, 3, NERO); rett(c, 1, 0, p.w - 2, p.h, 2, '#ecc795'); c.fillStyle = '#f9e3bd'; c.fillRect(2, 0, p.w - 4, 3.4); c.fillStyle = '#c79a62'; c.fillRect(2, p.h - 3, p.w - 4, 3); rett(c, p.w / 2 - 5, p.h - 5.4, 10, 3, 1.5, '#8a6236');
    } else if (p.dentro) pezzo(c, p);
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

  // Aspirapolvere: scuro come le cose fisse. Quando mangia si gonfia, e l'oggetto rimpicciolisce mentre entra.
  function aspirapolvere(c, st, t, fermo, finito) {
    const q = st.robot, r = globale.Logica.ASPIRAPOLVERE.r, g = q.gusto / globale.Logica.ASPIRAPOLVERE.gusto, y = PAV + 3, alto = 13 * (1 + 0.28 * Math.sin(g * Math.PI)), giro = fermo || finito ? 0.4 : st.mondo * 22;
    disco(c, q.x, y + 2, r + 3, 4, 'rgba(30,12,24,.32)');
    const muso = q.x + q.dir * (r - 3); tratto(c, NERO, 1.6, () => { for (let i = 0; i < 3; i++) { const a = giro + i * TAU / 3; c.moveTo(muso, y); c.lineTo(muso + Math.cos(a) * 9, y + Math.sin(a) * 2.2); } }); // spazzolina
    if (g > 0) { c.save(); c.globalAlpha = Math.min(1, g * 2); c.translate(q.x + q.dir * 4 * g, y - alto - 12 * g); gettone(c, q.tipo, 30 * g); c.restore(); }
    rett(c, q.x - 7, y - alto - 5.6, 14, 8, [4, 4, 0, 0], NERO); rett(c, q.x - 5.4, y - alto - 4, 10.8, 6, [3, 3, 0, 0], '#6d7885');
    rett(c, q.x - r - 1.6, y - alto - 1.6, 2 * r + 3.2, alto + 2.4, [8, 8, 4, 4], NERO); rett(c, q.x - r, y - alto, 2 * r, alto - 0.8, [7, 7, 3, 3], '#4c5660'); c.fillStyle = '#76828e'; c.fillRect(q.x - r + 5, y - alto, 2 * r - 10, 2.6);
    c.fillStyle = '#333b43'; c.fillRect(q.x - r + 1, y - 5, 2 * r - 2, 2.4);
    const luce = finito ? '#2b3238' : g > 0 ? '#ffb347' : '#7fe3d4'; rett(c, q.x + q.dir * 10 - 5, y - alto * 0.62, 10, 3, 1.5, luce);
  }

  /* ---------- graffi ---------- */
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
      const x = a.x + k * 6.4, alto = a.y + [9, 3, 14][k + 1], fine = basso - [9, 0, 16][k + 1];
      if (fine - alto < 8) continue;
      // Ombra solo a sinistra: è un solco nel muro, non un oggetto appoggiato sopra.
      c.save(); c.translate(-1.5, 0); unghiata(c, x, alto - 1, fine + 1, largo + 0.5, seme + k); c.fillStyle = NERO; c.fill(); c.restore();
      unghiata(c, x, alto, fine, largo, seme + k); c.fillStyle = sotto; c.fill();
    }
    // le unghie in cima, ricurve
    for (const k of [-1, 0, 1]) {
      const x = a.x + k * 6.4, y = a.y + [6, 0, 11][k + 1];
      c.beginPath(); c.moveTo(x - 2.6, y + 12); c.quadraticCurveTo(x - 3.6, y + 3, x + 3.2, y - 1); c.quadraticCurveTo(x + 0.6, y + 5, x + 2.4, y + 12); c.quadraticCurveTo(x, y + 14.5, x - 2.6, y + 12); c.closePath();
      c.lineJoin = 'round'; c.lineWidth = 2.6; c.strokeStyle = NERO; c.stroke(); c.fillStyle = UNGHIE[a.tipo] || '#ffffff'; c.fill();
    }
    if (!a.appeso) for (let i = 0; i < 4; i++) disco(c, a.x + Math.sin(t * 31 + i * 2.1) * 13, a.y + 14 + i * 8, 1.7 - i * 0.2, undefined, sotto);
  }
  function graffio(c, a, t, materiale) {
    // Appeso: lo strappo si allarga, poi si richiude in proporzione al tempo che resta.
    const apertura = a.appeso > 0 ? 0.45 + 0.9 * Math.min(1, a.appeso / globale.Logica.GRAFFIO.appeso) : 1;
    strappo(c, a, PAV - 6, t, apertura, materiale);
  }
  // Il segno che resta sul muro: tenue, per non confondersi con un graffio vivo.
  function segno(c, s, materiale) {
    const stoffa = materiale === 'stoffa', largo = stoffa ? 2.1 : 1.1, scuro = stoffa ? 'rgba(30,14,44,.5)' : 'rgba(18,14,34,.3)'; // la stoffa resta aperta
    for (const k of [-1, 0, 1]) {
      const x = s.x + k * 6.4, alto = Math.max(2, s.y + [11, 4, 16][k + 1]); if (PAV - 28 - alto < 8) continue;
      for (const [dx, col] of [[0.8, 'rgba(255,244,220,.16)'], [0, scuro]]) { unghiata(c, x + dx, alto, PAV - 29, largo, s.id % 97 + k); c.fillStyle = col; c.fill(); }
    }
  }

  /* ---------- scena ---------- */
  let fondo = null, chiaveFondo = '', segniFatti = null, quantiSegni = 0;
  // Col tocco la tela copre lo schermo: attorno al campo la stanza continua, specchiata e in ombra, oltre una cornice di legno.
  let contorno = null, chiaveContorno = '';
  function incornicia(k, q) {
    const t = tela(q.w, q.h), c = t.getContext('2d'), lw = W * k, a = q.x + lw;
    for (const x of [q.x, a + lw]) { c.save(); c.translate(x, q.y); c.scale(-1, 1); c.drawImage(fondo, 0, 0, lw, H * k); c.restore(); }
    c.drawImage(fondo, q.x, q.y, lw, H * k);
    if (q.y > 0) c.drawImage(t, 0, q.y + 1, q.w, 1, 0, 0, q.w, q.y);
    const giu = q.y + H * k; if (giu < q.h) c.drawImage(t, 0, Math.floor(giu) - 2, q.w, 1, 0, Math.floor(giu) - 1, q.w, q.h - giu + 2);
    c.fillStyle = 'rgba(22,10,22,.62)'; c.fillRect(0, 0, q.w, q.h);
    c.translate(q.x, q.y); c.scale(k, k); c.lineJoin = 'round';
    for (const [col, lw2] of [[NERO, 13], ['#6b3a24', 9], ['#8a5034', 4]]) { c.strokeStyle = col; c.lineWidth = lw2; c.strokeRect(-1, -1, W + 2, H + 2); }
    return t;
  }
  // quadro: { x, y, w, h } in pixel della tela, cioè dove comincia il campo e quanto è grande la tela. Senza, la tela è il campo.
  function scena(c, st, k, t, fx, quadro) {
    preparaSprite(k);
    const livello = LIVELLI[st.livello], n = livello.stanza, quale = livello.quale ?? (LIVELLI[st.livello - 1] && LIVELLI[st.livello - 1].stanza === n ? 1 : 0);
    const chiave = st.livello + ':' + k, ora = ORE[n][quale], ante = st.piattaforme.filter((p) => p.aspetto === 'anta');
    if (chiave !== chiaveFondo || segniFatti !== st.segni) { fondo = tela(W * k, H * k); const f = fondo.getContext('2d'); f.scale(k, k); stanza(f, n, quale); for (const p of ante) pensile(f, p, ora); for (let i = 0; i < st.oblo.length; i += 2) lavatrice(f, st.oblo[i], st.oblo[i + 1], ora); if (n === 10) for (const y of new Set(livello.piattaforme.map((p) => p.y))) filo(f, y - 9); chiaveFondo = chiave; segniFatti = st.segni; quantiSegni = 0; }
    // il contorno si fa dallo sfondo pulito, prima dei segni
    const chiaveQ = quadro ? [st.livello, k, quadro.x, quadro.y, quadro.w, quadro.h].join(':') : '';
    if (quadro && chiaveQ !== chiaveContorno) { contorno = incornicia(k, quadro); chiaveContorno = chiaveQ; }
    if (quantiSegni < st.segni.length) {
      const f = fondo.getContext('2d'); f.save(); if (n === 10) { f.beginPath(); f.rect(0, COLMO - 10, W, H); f.clip(); } // nel cielo non restano segni
      while (quantiSegni < st.segni.length) segno(f, st.segni[quantiSegni++], STANZE_NOMI[n].materiale);
      f.restore();
    }
    if (quadro) {
      const q = quadro, a = Math.floor(q.x + W * k), giu = Math.floor(q.y + H * k);
      c.setTransform(1, 0, 0, 1, 0, 0);
      for (const [x, y, w, h] of [[0, 0, q.x, q.h], [a, 0, q.w - a, q.h], [q.x, 0, a - q.x, q.y], [q.x, giu, a - q.x, q.h - giu]]) if (w > 0 && h > 0) c.drawImage(contorno, x, y, w, h, x, y, w, h);
    }
    c.save(); c.setTransform(k, 0, 0, k, quadro ? quadro.x : 0, quadro ? quadro.y : 0);
    if (quadro) { c.beginPath(); c.rect(0, 0, W, H); c.clip(); }
    c.drawImage(fondo, 0, 0, W, H);
    const gk = st.gatto, focus = globale.Logica.effetto(st, 'focus'), erba = !!globale.Logica.effetto(st, 'erba'), fermo = !!focus;
    // A livello finito la stanza si spegne: pozze asciutte e lavatrici ferme.
    const finito = ['ripulito', 'scelta', 'vittoria'].includes(st.fase), resta = !finito ? 1 : st.fase === 'ripulito' ? Math.max(0, 1 - st.tFase / 0.6) : 0;
    for (const p of ante) { const q = quantoAperta(p, t, fermo); if (q > 0) { interno(c, p, ora); if (p.chiusa) ribalta(c, p, k, t, fermo); } }
    if (st.oblo.length) { inViaggio(c, st, t, true); st.oblo.forEach((_, i) => oblo(c, st, i, k, t, fermo, finito)); }
    if (resta > 0) st.pozze.forEach((p, i) => { c.save(); disegnaPozza(c, p, resta); increspa(c, p, i, st.mondo); c.restore(); });
    c.save(); c.translate(0, GIU); for (const l of st.letti) letto(c, l, gk.x, resta); c.restore();
    if (st.robot) aspirapolvere(c, st, t, fermo, finito);
    if (st.vento) vento(c, st, finito);
    if (erba) { c.fillStyle = 'rgba(170,230,90,.13)'; c.fillRect(0, 0, W, H); }
    if (fermo) { c.fillStyle = 'rgba(150,215,255,.16)'; c.fillRect(0, 0, W, H); }

    for (const g of st.gomitoli) { const v = 1 - (PAV - g.y) / 460; disco(c, g.x, PAV + 6, g.r * (0.55 + 0.4 * v), 3 + g.r * 0.05, `rgba(30,12,24,${0.12 + 0.22 * v})`); }
    carrucole(c, st);
    for (const d of new Set(st.piattaforme.map((p) => p.dentro))) if (d) { const p = st.piattaforme.find((q) => q.dentro === d); fondale(c, d, p.aspetto, p.corsa ? p.y - p.base : 0); }
    for (const a of st.graffi) graffio(c, a, t, STANZE_NOMI[n].materiale);
    for (const p of st.piattaforme) if (p.aspetto !== 'anta') piattaforma(c, p); else if (!p.chiusa) ribalta(c, p, k, t, fermo);
    // Fermi e innocui: semitrasparenti, e lampeggiano quando il tempo sta per ripartire.
    const innocui = fermo && !(focus.resto < 1.2 && Math.sin(t * 22) > 0);
    if (innocui) c.globalAlpha = 0.55;
    for (const g of st.gomitoli) gomitolo(c, g, t, fermo);
    inViaggio(c, st, t, false);
    c.globalAlpha = 1;
    for (const q of st.cuscini) { disco(c, q.x + q.w / 2, PAV + 5, 30 + 14 * q.y / PAV, 4, 'rgba(30,12,24,.32)'); c.save(); c.translate(q.x + q.w / 2, q.y + q.h / 2); c.rotate(Math.sin(q.vy * 0.016) * 0.13); c.translate(-q.w / 2, -q.h / 2); cuscino(c, q.w, q.h); c.restore(); }
    if (innocui) for (const g of st.gomitoli) { c.strokeStyle = 'rgba(215,242,255,.95)'; c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); c.arc(g.x, g.y, g.r + 5, 0, TAU); c.stroke(); c.setLineDash([]); }

    for (const o of st.oggetti) {
      if (o.resta < 2 && Math.sin(t * 20) > 0.2) continue;
      if (!o.su) disco(c, o.x, PAV + 5, 14, 3, 'rgba(30,12,24,.25)');
      c.save(); c.translate(o.x, o.y + (o.terra ? Math.sin(t * 5) * 1.5 - 2 : 0)); if (!o.terra && !o.su) c.rotate(Math.sin(t * 5 + o.id) * 0.16); gettone(c, o.tipo, 31); c.restore();
    }

    // gatto
    const ko = st.fase === 'colpito' || st.fase === 'finita', furia = st.fase === 'gioco' && gk.pancia > 0, soffio = st.fase === 'gioco' && gk.soffio > 0;
    if (!(st.fase === 'gioco' && gk.riparo && !furia && !soffio && !fermo && Math.sin(t * 40) > 0.3)) {
      let x = gk.x, y = PAV + 4, rot = 0;
      const muro = gk.dir > 0 ? gk.x > W - 32 : gk.x < 32;
      if (ko) { const q = st.fase === 'finita' ? 1.3 : st.tFase; x += gk.dir * -46 * Math.min(q, 0.9); y -= Math.max(0, 260 * q - 420 * q * q); rot = gk.dir * -Math.min(1, q / 0.62) * 1.45; }
      disco(c, x, PAV + 5, furia || soffio ? 32 : 17, 4, 'rgba(30,12,24,.3)');
      if (gk.scatto > 0) for (const i of [3, 2, 1]) { c.globalAlpha = 0.28 - i * 0.06; c.save(); c.translate(x - gk.dir * i * 15, y); gatto(c, { dir: gk.dir, passo: 1, moto: 1, t, inGioco: true, slancio: true }); c.restore(); } c.globalAlpha = 1;
      c.save(); c.translate(x, y); c.rotate(rot);
      gatto(c, { dir: gk.dir, passo: gk.passo, moto: gk.moto && (st.fase === 'gioco' || st.fase === 'ripulito'), sparo: gk.sparo, t, ko, scatola: st.scatola, felice: finito, furia, soffio, inGioco: true, slancio: gk.scatto > 0, frena: gk.scivola && gk.dir === Math.sign(gk.vx), muro, erba });
      c.restore();
      if (st.invulnerabile) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; c.setLineDash([3, 4]); c.beginPath(); c.ellipse(gk.x, PAV - 24, 29, 35, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
    }
    if (fx) fx(c);
    if (st.fase === 'pronti') cartello(c, st.tFase < 0.75 ? 'Pronti…' : 'Via!');
    if (st.fase === 'ripulito') cartello(c, STANZE_NOMI[n].finale);
    c.restore();
  }
  function cartello(c, testo) {
    c.save(); c.font = '46px "Lilita One", "Arial Rounded MT Bold", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = 10; c.strokeStyle = NERO; c.strokeText(testo, W / 2, H * 0.582); c.fillStyle = '#fff4dc'; c.fillText(testo, W / 2, H * 0.582); c.restore();
  }

  // Manifesto della schermata iniziale: si adatta a qualunque proporzione.
  function manifesto(c, w, h, dpr) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const k = Math.min(h / H, w / 620), largo = w / k, sopra = h / k - H;
    preparaSprite(Math.max(1, Math.ceil(k * dpr * 3)));
    c.save(); c.scale(k, k); c.translate(0, sopra);
    stanza(c, 0, 0, largo, true);
    if (sopra > 0) { c.fillStyle = STANZE[0].muro; c.fillRect(0, -sopra, largo, sopra + 1); c.fillStyle = STANZE[0].riga; for (let x = 0; x < largo; x += 50) c.fillRect(x, -sopra, 25, sopra + 1); }
    const cx = largo * (largo > 700 ? 0.71 : 0.74), palla = (t, x, y, s, rot) => { c.save(); c.translate(x, y); c.scale(s, s); gomitolo(c, { t, x: 0, y: 0, r: GOMITOLI[t].r, vx: x < cx ? 1 : -1, rot, id: 1 }, 0, true); c.restore(); };
    poli(c, [[cx - 150, -sopra], [cx + 60, -sopra], [cx + 250, 384], [cx - 230, 384]], 'rgba(255,246,214,.1)');
    disco(c, cx, 420, 120, 13, 'rgba(30,12,24,.3)');
    c.save(); c.translate(cx + 14, 0); c.scale(3.2, 3.2); strappo(c, { id: 7, x: 0, y: -sopra / 3.2 - 30, appeso: 1 }, 52, 0, 1.25); c.restore();
    palla('L', cx + 158, 104, 1.7, 0.6); palla('M', cx + 168, 268, 1.35, 1.4); palla('S', cx + 116, 398, 1.5, 0.2); palla('XS', cx - 158, 402, 1.5, 0.8);
    c.save(); c.translate(cx, 424); c.scale(4.6, 4.6); gatto(c, { dir: 1, t: 1, sparo: 1 }); c.restore();
    c.restore();
    scalaSprite = 0;
  }

  // Icona dell'app, in un quadrato di lato 100: muso in primo piano con un gomitolo.
  function icona(c) {
    preparaSprite(12);
    c.save(); c.translate(49, 128); c.scale(2.15, 2.15); gatto(c, { dir: 1, t: 1 }); c.restore();
    c.save(); c.translate(80, 80); c.scale(0.46, 0.46); gomitolo(c, { t: 'L', x: 0, y: 0, r: GOMITOLI.L.r, vx: -1, rot: 0.4, id: 1 }, 0, true); c.restore();
    scalaSprite = 0;
  }

  misure();
  globale.Disegno = { misure, scena, manifesto, icona, gettone, gatto, LANA, NERO, tratto };
})(window);
