/* Peng: ante, lavatrici, pozze, letti, aspirapolvere, vento. */
(function (L, D) {
  'use strict';
  const { ANTA, LAVATRICE, LETTO, ASPIRAPOLVERE, TRENO } = L;
  const { NERO, FISSO, W, GIU, TAU, PAV, COLMO, rett, tratto, disco, poli, gomitolo, gettone } = D;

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
  const trema = (p, fermo) => { const A = ANTA; return !fermo && p.conto <= A.avviso && p.conto > A.minimo - p.turni[p.chiusa ? 1 : 0] && (p.apertura === 0 || p.apertura === 1); };
  // q = quanto è aperta. La faccia è ritagliata dallo sfondo, così si porta dietro i graffi che ha addosso.
  function ribalta(c, p, k, t, fermo, fondo) {
    c.save(); if (trema(p, fermo)) c.translate(Math.sin(t * 61) * 1.8, 0);
    faccia(c, p, quantoAperta(p, t, fermo), k, fondo); c.restore();
  }
  function faccia(c, p, q, k, fondo) {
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
    if (ora.velo) { c.save(); c.globalAlpha = 0.6; c.fillStyle = ora.velo; c.fillRect(0, 0, W, 397 + GIU); c.restore(); }
  }
  function oblo(c, st, i, k, t, fermo, spento, fondo) {
    const { viaggio, pausa } = LAVATRICE, o = st.oblo[i], acceso = st.bucato.some((b) => b.a === i), chiuso = !acceso && (o.fermo > 0 || spento), dx = acceso && !fermo ? Math.sin(t * 66) * 1.7 : 0;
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
    const { viaggio, aspira, sputa } = LAVATRICE;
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
  // Letto a molle, visto dai piedi: il gatto ci cammina sopra. Il bordo è esattamente la zona che fa rimbalzare.
  function letto(c, l, xGatto, resta) {
    const { dura } = LETTO, a = l.x, b = l.x + l.w, q = l.colpo / dura, passi = 24;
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

  // Aspirapolvere: scuro come le cose fisse. Quando mangia si gonfia, e l'oggetto rimpicciolisce mentre entra.
  function aspirapolvere(c, st, t, fermo, finito) {
    const q = st.robot, r = ASPIRAPOLVERE.r, g = q.gusto / ASPIRAPOLVERE.gusto, y = PAV + 3, alto = 13 * (1 + 0.28 * Math.sin(g * Math.PI)), giro = fermo || finito ? 0.4 : st.mondo * 22;
    disco(c, q.x, y + 2, r + 3, 4, 'rgba(30,12,24,.32)');
    const muso = q.x + q.dir * (r - 3); tratto(c, NERO, 1.6, () => { for (let i = 0; i < 3; i++) { const a = giro + i * TAU / 3; c.moveTo(muso, y); c.lineTo(muso + Math.cos(a) * 9, y + Math.sin(a) * 2.2); } }); // spazzolina
    if (g > 0) { c.save(); c.globalAlpha = Math.min(1, g * 2); c.translate(q.x + q.dir * 4 * g, y - alto - 12 * g); gettone(c, q.tipo, 30 * g); c.restore(); }
    rett(c, q.x - 7, y - alto - 5.6, 14, 8, [4, 4, 0, 0], NERO); rett(c, q.x - 5.4, y - alto - 4, 10.8, 6, [3, 3, 0, 0], '#6d7885');
    rett(c, q.x - r - 1.6, y - alto - 1.6, 2 * r + 3.2, alto + 2.4, [8, 8, 4, 4], NERO); rett(c, q.x - r, y - alto, 2 * r, alto - 0.8, [7, 7, 3, 3], '#4c5660'); c.fillStyle = '#76828e'; c.fillRect(q.x - r + 5, y - alto, 2 * r - 10, 2.6);
    c.fillStyle = '#333b43'; c.fillRect(q.x - r + 1, y - 5, 2 * r - 2, 2.4);
    const luce = finito ? '#2b3238' : g > 0 ? '#ffb347' : '#7fe3d4'; rett(c, q.x + q.dir * 10 - 5, y - alto * 0.62, 10, 3, 1.5, luce);
  }

  // Lucine in alto, girandola che annuncia il vento e strisce d'aria durante la raffica. Tutto senza contorno: i gomitoli ci passano davanti.
  function vento(c, st, finito) {
    const v = st.vento, piega = v.vel / 17, vetta = st.piattaforme.filter((p) => p.aspetto === 'ardesia').sort((p, q) => p.y - q.y)[0]; // sulla tettoia sta in cima
    const gx = vetta ? vetta.x + vetta.w / 2 : W * 0.5475, base = vetta ? vetta.y : COLMO - 8, gy = base - 104;
    tratto(c, '#2b2440', 2, () => { for (let x = 0; x < W; x += 100) { c.moveTo(x, 4); c.quadraticCurveTo(x + 50 + piega * 8, 26, x + 100, 4); } });
    for (let x = 0; x < W; x += 100) for (const [q, y] of [[0.22, 13], [0.5, 19], [0.78, 13]]) { const bx = x + q * 100 + piega * 7, by = y + 2; disco(c, bx, by, 8, undefined, 'rgba(255,220,140,.16)'); disco(c, bx, by, 3.4, undefined, '#ffe3a0'); }
    // asta, nastro e pale
    tratto(c, '#d9b98f', 3.2, () => { c.moveTo(gx, gy); c.lineTo(gx, base); });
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

  // Tappeti mobili: il bordo è esattamente la zona che porta. Le frecce seguono il tempo del gioco, quindi si fermano con il focus.
  function tappeti(c, st) {
    for (const p of st.tappeti) {
      const y = PAV - 1, h = 15, d = Math.sign(p.v), passo = 24, da = ((st.mondo * p.v) % passo + passo) % passo;
      rett(c, p.x - 1.6, y - 1.6, p.w + 3.2, h + 3.2, 6, NERO); c.save(); rett(c, p.x, y, p.w, h, 5, '#4a5068'); c.clip(); c.fillStyle = '#6d7592'; c.fillRect(p.x, y, p.w, 2.6);
      for (let x = p.x - passo + da; x < p.x + p.w + passo; x += passo) poli(c, [[x - 5 * d, y + 4], [x + d, y + 4], [x + 7 * d, y + 8.4], [x + d, y + 12.8], [x - 5 * d, y + 12.8], [x + d, y + 8.4]], '#e3b84f');
      c.fillStyle = '#363b50'; for (const x of [p.x, p.x + p.w - 5]) c.fillRect(x, y, 5, h); c.restore();
    }
  }
  // La rotaia a cui è appeso il treno, i bracci delle carrozze e il semaforo che lampeggia prima dell'arrivo. Non fermano niente: niente contorno.
  function rotaia(c, st) {
    const t = st.treno; if (!t) return; const y = 188, s = '#3b4159', pezzi = st.piattaforme.filter((p) => p.scarto !== undefined), coda = pezzi[0].x, arrivo = t.fase === 'via' ? Math.max(0, 1 - (TRENO.via - t.t) / TRENO.avviso) : t.fase === 'arriva' ? 1 : 0;
    for (let x = 57; x < W; x += 115) { c.fillStyle = s; c.fillRect(x - 4, 0, 8, y); c.fillRect(x - 11, y - 9, 22, 5); }
    c.fillStyle = s; c.fillRect(0, y - 5, W, 9); c.fillStyle = '#6a7290'; c.fillRect(0, y - 5, W, 2.4);
    for (const x of [44, 176, 264, 396]) { const q = coda + x; if (q < -20 || q > W + 20) continue; c.fillStyle = '#2c3146'; c.fillRect(q - 5, y + 2, 10, 26); for (const d of [-9, 9]) { disco(c, q + d, y - 9, 6, undefined, '#2c3146'); disco(c, q + d, y - 9, 2, undefined, '#7a82a0'); } }
    if (arrivo > 0 && t.fase === 'via') { const g = c.createLinearGradient(0, 0, 190 * arrivo, 0); g.addColorStop(0, `rgba(255,236,170,${0.5 * arrivo})`); g.addColorStop(1, 'rgba(255,236,170,0)'); poli(c, [[0, 236], [190, 212], [190, 296], [0, 268]], g); } // il fanale, prima del treno
    const acceso = arrivo > 0 && Math.sin(st.mondo * 18) > -0.2; rett(c, 12, 150, 18, 32, 5, '#2c3146'); disco(c, 21, 159, 5.4, undefined, acceso ? '#ff6a55' : '#5a3a42'); disco(c, 21, 173, 5.4, undefined, arrivo > 0 || t.fase !== 'via' ? '#35503f' : '#7fc98a'); if (acceso) disco(c, 21, 159, 14, undefined, 'rgba(255,110,85,.28)');
  }

  Object.assign(D, { tappeti, rotaia, pensile, interno, ribalta, quantoAperta, lavatrice, oblo, inViaggio, disegnaPozza, increspa, letto, aspirapolvere, vento });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
