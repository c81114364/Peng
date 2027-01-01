/* Peng: fili di lana, cocci, piume, gocce e scritte che volano. */
(function (L, D, S, P) {
  'use strict';
  const { CAMPO, GOMITOLI, OGGETTI, STANZE, FASI, CODA, aspettaPancia } = L;
  const { LANA, NERO, tratto, gettone } = D;
  const { calmo, cifra, durata, quanteVite, eRecord, salvaRecord } = P;

  let fili = [], scritte = [], cifre = []; // cifre = i punti: { x, y, testo, corpo, vita, sale }
  // colori dei pezzi che volano; con il 2 quelli del secondo colpo, se sono diversi
  const COCCI = { cartone: ['#ecc795'], lucchetto: ['#f2d27c', '#c49a42', '#a9b0c4'], scatolone: ['#ecc795', '#c79a62'], mattone: ['#eeaa93', '#c67e68', '#fbcfbd'], graticcio: ['#efe5cc', '#c3b595'], vimini: ['#edc688', '#c29354'], piatto: ['#ffffff', '#cdd6d6', '#5f8fb8'], asciugamano: ['#f4a68f', '#f5e6c8', '#a3d8d2'], fioriera: ['#fbc9b0', '#eba383', '#5f9450'], telo: ['#f4a68f', '#fdcbb9', '#fff1dc'], telo2: ['#c3cbc6', '#8e9a96'], cuscino: ['#e8bb82', '#f8dcab'], piume: ['#f3ead9', '#7fa3bd'], vaso: ['#fbc9b0', '#eba383', '#5f9450'], assicella: ['#ecc795', '#c79a62'], cassa: ['#e8bb82', '#bd8a50'], casetta: ['#f0cf9a', '#fbe6bf', '#c79a62'], perline: ['#fff1d6', '#c6ebe3', '#f7e2a0'], sportello: ['#ecc795', '#c79a62'], freccia: ['#f6eed8', '#d9705c'], vetrino: ['#f8e6ae', '#fffbe6'], quadro: ['#eecb6c', '#fdeaaa'], carta: ['#f7f4ec', '#dfe3e0'] };
  // Una scritta nuova prende il posto di quelle vicine, così non si accavallano.
  function scrivi(x, testo) { scritte = scritte.filter((s) => Math.abs(s.x - x) > 200); scritte.push({ x, y: CAMPO.pavimento - 82, testo, vita: 1.3 }); }
  function pulisciEffetti() { fili = []; scritte = []; cifre = []; }
  // Che cosa si vede e si sente per ogni fatto della partita (evento, in regole/base.js).
  function reagisci(e, muto) {
    if (!muto) S.suona(e);
    if (e.tipo === 'scoppio' || e.tipo === 'strappo') cifre.push({ x: Math.max(22, Math.min(CAMPO.w - 22, e.x)), y: Math.max(24, e.y), testo: cifra(e.punti), corpo: 17, vita: 0.75, sale: calmo ? 0 : 46 });
    // i premi di fine livello stanno sotto la scritta della festa, per tutta la sua durata
    if (e.tipo === 'ripulito' || e.tipo === 'reteRotta') [['Veloce', e.bonus.veloce], ['Mai toccato', e.bonus.intatto]].filter(([, n]) => n).forEach(([nome, n], i) => cifre.push({ x: CAMPO.w / 2, y: 424 + i * 28, testo: `${nome} +${cifra(n)}`, corpo: 22, vita: L.FASI.ripulito, sale: 0 }));
    // le vite avanzate, insieme alla scritta del risveglio: da = quando compare, in secondi dalla fine
    if (e.tipo === 'risveglio' && e.vite) cifre.push({ x: CAMPO.w / 2, y: 424, testo: `${quanteVite(e.vite)} +${cifra(e.premio)}`, corpo: 26, vita: L.FASI.risveglio, da: L.FASI.risveglio - 0.7, sale: 0 });
    if (e.tipo === 'libero') { // le scritte della vittoria, sul cielo: [testo, altezza, grandezza, dopo quanto]
      salvaRecord(); const st = P.stato, tempo = CODA[0].dura, mira = st.lanci ? Math.round(100 * Math.min(1, st.colpi / st.lanci)) : 0; // il gioco è finito anche se lo si chiude adesso
      [[e.vite && `${quanteVite(e.vite)} +${cifra(e.premio)}`, 138, 23, 1.8], [`${cifra(st.punti)} punti`, 173, 34, 2.4], [st.prova ? 'Partita di prova' : eRecord() && 'Nuovo record!', 206, 22, 2.8], [`Tempo ${durata(st.tempoTotale)}, graffi a segno ${mira}%`, 234, 18, 3.2]]
        .filter(([testo]) => testo).forEach(([testo, y, corpo, dopo]) => cifre.push({ x: CAMPO.w / 2, y, testo, corpo, vita: tempo, da: tempo - dopo, sale: 0 }));
    }
    if (e.tipo === 'quadro') cifre = [];
    if (e.tipo === 'furgone') [`${cifra(P.stato.punti)} punti`, eRecord() ? 'Nuovo record!' : ''].filter(Boolean).forEach((testo, i) => cifre.push({ x: CAMPO.w / 2, y: 588 + i * 30, testo, corpo: 26 - i * 4, vita: FASI.furgone, da: FASI.furgone - 2.2, sale: 0 }));
    if (e.tipo === 'strappo' || e.tipo === 'reteRotta') for (let i = 0, n = (e.quanti ? 6 + e.quanti * 4 : 46) / (calmo ? 4 : 1); i < n; i++) { // brandelli di corda
      const a = Math.random() * 6.28, v = 50 + Math.random() * (e.quanti ? 120 : 260), largo = e.quanti ? 8 : 50;
      fili.push({ x: e.x + (Math.random() - 0.5) * 2 * largo, y: e.y - (e.quanti ? 0 : Math.random() * 90), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, r: Math.random() * 6, vr: 5 - Math.random() * 10, l: 4 + Math.random() * 7, vita: 0.8 + Math.random() * 0.7, col: i % 3 ? '#f3ead2' : '#d8c79f' });
    }
    if (e.tipo === 'livelloSu') cifre.push({ x: CAMPO.w / 2, y: 46, testo: 'Livello ' + (e.livello + 1), corpo: 26, vita: 1.1, sale: 0 });
    if (e.tipo === 'stanza') cifre.push({ x: CAMPO.w / 2, y: 78, testo: STANZE[e.stanza].nome, corpo: 26, vita: 1.8, sale: 0 });
    if (e.tipo === 'vitaExtra') scrivi(e.x, 'Vita extra!');
    if (e.tipo === 'scoppio') for (let i = 0, n = calmo ? 3 : 9; i < n; i++) {
      const a = Math.random() * 6.28, v = 60 + Math.random() * 130;
      fili.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, r: Math.random() * 6, vr: 4 - Math.random() * 8, l: 5 + GOMITOLI[e.t].r * 0.22, vita: 0.7, col: LANA[e.t][i % 2 ? 0 : 2] });
    }
    const cocci = (e.rovinata && COCCI[e.aspetto + '2']) || COCCI[e.aspetto || e.tipo] || COCCI.cartone, pezzi = e.tipo === 'crepa' ? 7 : 12;
    if (e.tipo === 'piume') for (let i = 0, n = calmo ? 5 : 30; i < n; i++) {
      const a = Math.random() * 6.28, v = 40 + Math.random() * 130;
      fili.push({ x: e.x + e.w * Math.random(), y: e.y + e.h / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 40, r: Math.random() * 6, vr: 3 - Math.random() * 6, l: 4 + Math.random() * 4, vita: 1.1 + Math.random() * 0.8, piuma: true });
    }
    if (['crepa', 'rottura', 'scatolaRotta', 'piume'].includes(e.tipo) || (e.tipo === 'ripulito' && e.scatola)) for (let i = 0, n = calmo ? 4 : pezzi; i < n; i++) {
      const x = e.w ? e.x + e.w * i / n : e.x - 18 + 36 * i / n, y = e.w ? e.y + 8 : CAMPO.pavimento - 18;
      fili.push({ x, y, vx: (Math.random() - 0.5) * 200, vy: -60 - Math.random() * 130, r: Math.random() * 6, vr: 8 - Math.random() * 16, l: 7 + Math.random() * 6, vita: 0.9, col: cocci[i % cocci.length], carta: true });
    }
    if (e.tipo === 'risucchio' || e.tipo === 'sputo') for (let i = 0, n = calmo ? 3 : 10; i < n; i++) {
      const a = Math.random() * 6.28, v = 30 + Math.random() * 90;
      fili.push({ x: e.x + Math.cos(a) * 26, y: e.y + Math.sin(a) * 26, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, r: 0, vr: 0, l: 3 + Math.random() * 5, vita: 0.5 + Math.random() * 0.4, bolla: true });
    }
    if (e.tipo === 'schizzo' || e.tipo === 'scivolata') for (let i = 0, n = calmo ? 2 : 7; i < n; i++) {
      fili.push({ x: e.x + (Math.random() - 0.5) * (e.r || 20), y: CAMPO.pavimento + 2, vx: (Math.random() - 0.5) * 170, vy: -50 - Math.random() * 110, r: 0, vr: 0, l: 1.6 + Math.random() * 2.2, vita: 0.45 + Math.random() * 0.2, goccia: true });
    }
    if (e.tipo === 'semaforo' && e.luce === 'rosso') scrivi(e.x, 'Fermi tutti!');
    if (e.tipo === 'mangiato') scrivi(e.x, 'Aspirato!');
    if (e.tipo === 'raccolto' && !OGGETTI[e.oggetto].punti) scrivi(e.x, OGGETTI[e.oggetto].nome);
    else if (e.tipo === 'raccolto') cifre.push({ x: Math.max(30, Math.min(CAMPO.w - 30, e.x)), y: CAMPO.pavimento - 62, testo: cifra(OGGETTI[e.oggetto].punti), corpo: 22, vita: 1, sale: calmo ? 0 : 40 });
  }
  function muoviEffetti(dt) {
    for (const f of fili) { f.vita -= dt; f.vy += (f.bolla ? -40 : f.piuma ? 70 : 420) * dt; if (f.piuma) { const freno = Math.exp(-2.6 * dt); f.vx *= freno; f.vy *= freno; } f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt; }
    for (const s of scritte) { s.vita -= dt; s.y -= 26 * dt; }
    for (const s of cifre) { s.vita -= dt; s.y -= s.sale * dt; }
    fili = fili.filter((f) => f.vita > 0); scritte = scritte.filter((s) => s.vita > 0); cifre = cifre.filter((s) => s.vita > 0);
  }
  function disegnaEffetti(k) {
    for (const f of fili) {
      k.save(); k.globalAlpha = Math.min(1, f.vita * 2.5); k.translate(f.x, f.y); k.rotate(f.r);
      if (f.bolla) { k.fillStyle = 'rgba(225,246,250,.45)'; k.strokeStyle = '#f2fbfc'; k.lineWidth = 1.4; k.beginPath(); k.arc(0, 0, f.l, 0, 6.29); k.fill(); k.stroke(); }
      else if (f.piuma) { tratto(k, NERO, f.l * 0.75 + 2, () => { k.moveTo(-f.l, 0); k.quadraticCurveTo(0, -f.l * 0.5, f.l, 0); }); tratto(k, '#fbf6ea', f.l * 0.75, () => { k.moveTo(-f.l, 0); k.quadraticCurveTo(0, -f.l * 0.5, f.l, 0); }); }
      else if (f.goccia) { k.fillStyle = '#25567c'; k.beginPath(); k.arc(0, 0, f.l + 1.1, 0, 6.29); k.fill(); k.fillStyle = '#9fdcf0'; k.beginPath(); k.arc(0, 0, f.l, 0, 6.29); k.fill(); }
      else if (f.carta) { k.fillStyle = NERO; k.fillRect(-f.l / 2 - 1, -4, f.l + 2, 8); k.fillStyle = f.col; k.fillRect(-f.l / 2, -3, f.l, 6); }
      else { const g = () => { k.moveTo(-f.l, 0); k.bezierCurveTo(-f.l * 0.3, -f.l, f.l * 0.3, f.l, f.l, 0); }; tratto(k, NERO, 4, g); tratto(k, f.col, 2.4, g); }
      k.restore();
    }
    k.textAlign = 'center'; k.lineJoin = 'round'; k.font = '20px "Lilita One", sans-serif';
    for (const s of scritte) { const x = Math.max(110, Math.min(CAMPO.w - 110, s.x)); k.globalAlpha = Math.min(1, s.vita * 3); k.lineWidth = 6; k.strokeStyle = NERO; k.strokeText(s.testo, x, s.y); k.fillStyle = '#fff4dc'; k.fillText(s.testo, x, s.y); }
    for (const s of cifre) if (!(s.vita > s.da)) { k.globalAlpha = Math.min(1, s.vita * 4); k.font = `${s.corpo}px "Lilita One", sans-serif`; k.lineWidth = 5; k.strokeStyle = NERO; k.strokeText(s.testo, s.x, s.y); k.fillStyle = '#ffd45c'; k.fillText(s.testo, s.x, s.y); }
    k.globalAlpha = 1;
    const { fase, coda } = P.stato; // finiti i titoli di coda, come uscire
    if (fase === 'libero' && coda && coda.n === CODA.length - 1 && coda.t > 4) { k.save(); k.globalAlpha = Math.min(1, (coda.t - 4) * 2) * (calmo ? 0.9 : 0.72 + 0.28 * Math.sin(coda.t * 3)); k.font = '17px "Lilita One", sans-serif'; k.lineWidth = 5; k.strokeStyle = NERO; k.fillStyle = '#fff4dc'; const testo = P.touch ? 'Tocca per tornare al menu' : 'Premi Spazio per tornare al menu'; k.strokeText(testo, CAMPO.w / 2, 168); k.fillText(testo, CAMPO.w / 2, 168); k.restore(); }
    if (aspettaPancia(P.stato) && P.vista === 'gioco') { // sotto la rete, nel finale: che cosa premere. Col tocco lampeggia il pulsante
      const r = P.stato.rete, batte = calmo ? 1.1 : 1 + 0.13 * Math.sin(r.aspetta * 9), x = Math.max(60, Math.min(CAMPO.w - 60, r.x)); k.save(); k.translate(x - (P.touch ? 0 : 25), 462); k.scale(batte, batte); gettone(k, 'pancia', 44); k.restore();
      if (!P.touch) { k.save(); k.translate(x + 27, 462); k.scale(batte, batte); k.fillStyle = NERO; k.beginPath(); k.roundRect(-19, -19, 38, 40, 9); k.fill(); k.fillStyle = '#fff4dc'; k.beginPath(); k.roundRect(-16, -16, 32, 31, 6.5); k.fill(); tratto(k, NERO, 4.6, () => { k.moveTo(0, -9); k.lineTo(0, 8); k.moveTo(-7, 1); k.lineTo(0, 8); k.lineTo(7, 1); }); k.restore(); }
    }
    if (P.attesa > 0) { // il conto alla rovescia, alto e un po' trasparente: sotto si devono vedere i gomitoli
      k.globalAlpha = 0.85; k.font = '84px "Lilita One", sans-serif'; k.textBaseline = 'middle'; k.lineWidth = 12; k.strokeStyle = NERO; k.strokeText(Math.ceil(P.attesa), CAMPO.w / 2, 250); k.fillStyle = '#fff4dc'; k.fillText(Math.ceil(P.attesa), CAMPO.w / 2, 250);
      k.globalAlpha = 1; k.textBaseline = 'alphabetic';
    }
  }

  Object.assign(P, { reagisci, muoviEffetti, disegnaEffetti, pulisciEffetti });
})(Logica, Disegno, Suoni, globalThis.Peng = globalThis.Peng || {});
