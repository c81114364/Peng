/* Peng: comandi, ciclo di gioco, pannelli. */
(function () {
  'use strict';
  const L = window.Logica, D = window.Disegno, S = window.Suoni;
  const $ = (id) => document.getElementById(id);
  const app = $('app'), campo = $('campo'), c = campo.getContext('2d'), velo = $('velo'), pannello = $('pannello');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sul sito pubblico il menu di prova e gli oggetti a comando non ci sono: restano sulla pagina privata e aprendo il file.
  const PUBBLICA = location.hostname.endsWith('.github.io');

  let st = L.nuovaPartita();
  let vista = 'titolo';        // titolo | gioco | pausa | scelta | finita | vittoria | prova | impostazioni
  let tornaA = 'titolo';       // da dove si sono aperte le impostazioni: titolo o pausa
  let touch = matchMedia('(pointer: coarse)').matches;
  let inPiedi = false, orizzontale = null; // PROVA: alcuni livelli in verticale; orizzontale = la partita vera, messa da parte
  const numero = (n = st.livello) => L.LIVELLI[n].numero || n + 1;
  let leva = null, riposo = { x: 0, y: 0 };
  let ruotato = false, scala = 1, quadro = null, apertoA = 0, orologio = 0, daCadere = [];
  const inGioco = () => ['pronti', 'gioco', 'colpito', 'ripulito'].includes(st.fase);

  /* ---------- misure ---------- */
  /* Col tocco sotto il campo c'è una barra con levetta, livello, vite e pulsanti, alta quanto si sceglie nelle impostazioni (BARRA.parte, sul totale):
     così le dita non coprono il gatto. Il pavimento sotto il gatto si può tagliare un po' (ALTO_MINIMO). I comandi stanno sopra gli
     ultimi pixel (BARRA.fondo): lì Android ascolta i suoi gesti per cambiare app e una pagina non può spegnerli. */
  const ALTO_MINIMO = 422, BARRA = { parte: [0.21, 0.24, 0.28], minima: 84, massima: 150, fondo: 36 }, SOPRA = 48, PIXEL_MASSIMI = 2.6e6;
  let dita = 1; try { const v = localStorage.getItem('peng.dita'); if (v !== null && BARRA.parte[v] !== undefined) dita = +v; } catch (e) { /* senza memoria resta Medio */ }
  function inquadra(w, h) {
    if (inPiedi && h > w) { // la barra ha due righe: sopra livello, vite e pausa, sotto i comandi
      const tasto = Math.min(84, 0.19 * w), minima = Math.max(tasto + 112, Math.min(210, 0.22 * h)), corto = L.CAMPO.pavimento + 10, s = Math.min(w / L.CAMPO.w, (h - minima) / corto), alto = Math.min(L.CAMPO.h, (h - minima) / s), resto = h - minima - alto * s; // se c'è posto si vede tutto il pavimento
      const barra = minima + Math.min(resto, 90); return { s, x: (w - L.CAMPO.w * s) / 2, y: h - barra - alto * s, barra, tasto, alza: barra - 62 - tasto - 10 };
    }
    const barra = Math.min(BARRA.massima, Math.max(BARRA.minima, BARRA.parte[dita] * h)), s = Math.min(w / L.CAMPO.w, (h - barra) / ALTO_MINIMO);
    return { s, x: (w - L.CAMPO.w * s) / 2, y: Math.max(0, Math.min(h - barra - L.CAMPO.h * s, SOPRA)), barra, tasto: Math.min(84, barra - BARRA.fondo - 6) };
  }
  // Strisciando da un bordo Android rimette la sua barra per 3 secondi e la finestra si restringe. Il gioco non la segue: resta com'è,
  // un po' coperto in basso dove ci sono solo i comandi. Se la finestra resta piccola, allora si adatta.
  const BREVE = { w: 60, h: 80, attesa: 4500 };
  let finestra = null; // { w, h, fino }: l'ultima misura buona e fino a quando tenerla
  function guardaFinestra() {
    const w = innerWidth, h = innerHeight, f = finestra, ora = performance.now();
    if (touch && f && w <= f.w && h <= f.h && (w < f.w || h < f.h) && f.w - w <= BREVE.w && f.h - h <= BREVE.h) {
      if (!f.fino) { f.fino = ora + BREVE.attesa; setTimeout(misura, BREVE.attesa + 50); }
      if (ora < f.fino) return f;
    }
    return finestra = { w, h, fino: 0 };
  }
  function misura() {
    const { w: vw, h: vh } = guardaFinestra();
    ruotato = touch && vh > vw && !inPiedi;
    const w = ruotato ? vh : vw, h = ruotato ? vw : vh, largo = w / h > (touch ? 1.6 : 1.85), stretto = !largo && w < 760;
    app.style.width = w + 'px'; app.style.height = h + 'px'; app.style.setProperty('--giro', vw + 'px');
    for (const [k, v] of Object.entries({ ruotato, touch, largo, stretto, alto: !largo && w < h, basso: h < 390 })) app.classList.toggle(k, v);
    const dpr = Math.min(devicePixelRatio || 1, 3), q = touch && inquadra(w, h);
    if (q) {
      const d = Math.min(dpr, Math.sqrt(PIXEL_MASSIMI / (w * h)));
      campo.style.width = w + 'px'; campo.style.height = h + 'px'; campo.width = Math.round(w * d); campo.height = Math.round(h * d);
      scala = q.s * d; quadro = { x: Math.round(q.x * d), y: Math.round(q.y * d), w: campo.width, h: campo.height };
      app.style.setProperty('--barra', q.barra + 'px'); app.style.setProperty('--tasto', q.tasto + 'px');
      riposo = { x: q.alza ? 96 : 114, y: h - (q.alza || BARRA.fondo) - q.tasto / 2 }; app.classList.toggle('inpiedi', !!q.alza); app.style.setProperty('--alza', (q.alza || BARRA.fondo) + 'px'); if (!leva) lasciaLeva();
    } else {
      const spazioW = largo ? w - 2 * 96 - 36 - 8 : w - 32 - 12, spazioH = largo ? h - 12 - 8 : h - (stretto ? 128 : 70) - 40 - 40; // sotto il campo c'è la legenda dei tasti
      const fw = Math.max(240, Math.floor(Math.min(spazioW, spazioH * L.CAMPO.w / L.CAMPO.h)));
      campo.style.width = fw + 'px'; campo.style.height = fw * L.CAMPO.h / L.CAMPO.w + 'px';
      campo.width = Math.round(fw * dpr); campo.height = Math.round(fw * L.CAMPO.h / L.CAMPO.w * dpr);
      scala = campo.width / L.CAMPO.w; quadro = null;
    }
    if (app.dataset.vista === 'titolo') {
      const m = $('manifesto'); m.width = Math.round(w * dpr); m.height = Math.round(h * dpr);
      D.manifesto(m.getContext('2d'), w, h, dpr);
    }
  }

  // Dal punto toccato alle coordinate della scena, anche quando è ruotata.
  function locale(e) { return ruotato ? { x: e.clientY, y: finestra.w - e.clientX } : { x: e.clientX, y: e.clientY }; }

  /* ---------- tastiera ---------- */
  const premuti = new Set();
  const comandi = { dir: 0, piano: false, fuoco: false, difesa: false };
  const SINISTRA = ['ArrowLeft', 'KeyA'], DESTRA = ['ArrowRight', 'KeyD'], FUOCO = ['Space', 'ArrowUp', 'KeyW'], DIFESA = ['ArrowDown', 'KeyX', 'KeyS'];
  let ultimaDir = 0;
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    S.sveglia();
    premuti.add(e.code);
    if (vista === 'gioco') {
      const tutti = [...SINISTRA, ...DESTRA, ...FUOCO, ...DIFESA];
      if (tutti.includes(e.code)) e.preventDefault();
      if (e.repeat) return;
      if (SINISTRA.includes(e.code)) ultimaDir = -1;
      if (DESTRA.includes(e.code)) ultimaDir = 1;
      if (FUOCO.includes(e.code)) comandi.fuoco = true;
      if (DIFESA.includes(e.code)) comandi.difesa = true;
      if (e.code === 'KeyP' || e.code === 'Escape') apri('pausa');
      if (e.code === 'KeyT') apri('prova');
      const prova = !PUBBLICA && /^Digit\d$/.test(e.code) && Object.keys(L.OGGETTI)[(+e.code[5] + 9) % 10]; // lo 0 è il decimo
      if (prova) cadeDaProva(prova);
      return;
    }
    // Un tasto ancora premuto dal gioco non deve confermare un pannello.
    if (e.repeat && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); return; }
    if (vista === 'impostazioni' && e.code === 'Escape') { e.preventDefault(); AZIONI.indietro(); return; }
    if (['pausa', 'prova'].includes(vista) && (e.code === 'KeyP' || e.code === 'Escape' || (vista === 'prova' && e.code === 'KeyT'))) { e.preventDefault(); chiudi(); return; }
    if (vista === 'titolo' && (e.code === 'Space' || e.code === 'Enter') && !$('titolo').contains(document.activeElement)) { e.preventDefault(); $('bGioca').click(); return; }
    const bottoni = [...(vista === 'titolo' ? $('titolo') : pannello).querySelectorAll('button:not(:disabled)')].filter((b) => b.offsetParent);
    if (vista === 'scelta' && /^Digit[1-3]$/.test(e.code)) { pannello.querySelectorAll('.scelte button')[e.code[5] - 1].click(); return; }
    const verso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.code];
    if (verso && bottoni.length) { e.preventDefault(); const i = bottoni.indexOf(document.activeElement); bottoni[i < 0 ? 0 : (i + verso + bottoni.length) % bottoni.length].focus(); }
  });
  addEventListener('keyup', (e) => premuti.delete(e.code));

  /* ---------- tocco ----------
     Metà sinistra: levetta che nasce dove si appoggia il pollice. Poca inclinazione = passo lento, tanta = corsa.
     A destra i pulsanti: agiscono appena premuti, e tenerli giù non ripete (accorcerebbe da solo l'artiglio appeso). */
  const LEVA = { morto: 7, corsa: 25, torna: 21, raggio: 36 }; // pixel dal centro; torna = sotto, chi correva cammina
  // leva = { id, x, y, dir, piano }: x e y sono il centro. Senza dita sta a riposo nella barra, a far vedere dove mettere il pollice.
  function inclina(x) {
    if (Math.abs(x - leva.x) > LEVA.raggio) leva.x = x - Math.sign(x - leva.x) * LEVA.raggio; // il centro segue il pollice: invertire è subito
    let d = x - leva.x;
    if (d < 0) d /= Math.max(0.25, Math.min(1, leva.x / (LEVA.corsa + 10))); // vicino al bordo dello schermo basta uno spostamento più corto
    const verso = Math.abs(d) < LEVA.morto ? 0 : Math.sign(d), correva = verso !== 0 && verso === leva.dir && !leva.piano;
    leva.dir = verso; leva.piano = Math.abs(d) < (correva ? LEVA.torna : LEVA.corsa);
    const el = $('leva'); el.style.transform = `translate(${leva.x}px, ${leva.y}px)`; el.classList.toggle('corsa', verso !== 0 && !leva.piano);
    el.firstElementChild.style.transform = `translateX(${x - leva.x}px)`;
  }
  function lasciaLeva() { leva = null; const el = $('leva'); el.className = 'riposo'; el.style.transform = `translate(${riposo.x}px, ${riposo.y}px)`; el.firstElementChild.style.transform = ''; }
  app.addEventListener('pointerdown', (e) => {
    S.sveglia();
    if (e.pointerType === 'mouse') return;
    if (!touch) { touch = true; misura(); }
    if (vista !== 'gioco' || e.target.closest('button')) return;
    e.preventDefault();
    const p = locale(e);
    if (p.x > app.offsetWidth / 2) return;
    leva = { id: e.pointerId, x: p.x, y: p.y, dir: 0, piano: true }; $('leva').className = ''; inclina(p.x); // vale l'ultimo dito appoggiato
    try { app.setPointerCapture(e.pointerId); } catch (x) { /* il tocco funziona anche senza */ }
  });
  app.addEventListener('pointermove', (e) => { if (leva && e.pointerId === leva.id) inclina(locale(e).x); });
  for (const fine of ['pointerup', 'pointercancel']) app.addEventListener(fine, (e) => { if (leva && e.pointerId === leva.id) lasciaLeva(); });
  for (const b of document.querySelectorAll('.azione')) {
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (vista !== 'gioco') return; comandi[b.dataset.a] = true; b.classList.add('giu'); });
    for (const fine of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(fine, () => b.classList.remove('giu'));
  }
  app.addEventListener('contextmenu', (e) => e.preventDefault());

  function leggiDirezione() {
    const s = SINISTRA.some((k) => premuti.has(k)), d = DESTRA.some((k) => premuti.has(k));
    if (s || d) { comandi.dir = s && d ? ultimaDir : s ? -1 : 1; comandi.piano = false; return; }
    comandi.dir = leva ? leva.dir : 0; comandi.piano = !!leva && leva.piano;
  }

  /* ---------- effetti visivi ---------- */
  let fili = [], scritte = [];
  // colori dei pezzi che volano; con il 2 quelli del secondo colpo, se sono diversi
  const COCCI = { cartone: ['#ecc795'], scatolone: ['#ecc795', '#c79a62'], mattone: ['#eeaa93', '#c67e68', '#fbcfbd'], graticcio: ['#efe5cc', '#c3b595'], vimini: ['#edc688', '#c29354'], piatto: ['#ffffff', '#cdd6d6', '#5f8fb8'], asciugamano: ['#f4a68f', '#f5e6c8', '#a3d8d2'], fioriera: ['#fbc9b0', '#eba383', '#5f9450'], telo: ['#f4a68f', '#fdcbb9', '#fff1dc'], telo2: ['#c3cbc6', '#8e9a96'], cuscino: ['#e8bb82', '#f8dcab'], piume: ['#f3ead9', '#7fa3bd'], vaso: ['#fbc9b0', '#eba383', '#5f9450'], assicella: ['#ecc795', '#c79a62'], cassa: ['#e8bb82', '#bd8a50'], casetta: ['#f0cf9a', '#fbe6bf', '#c79a62'], perline: ['#fff1d6', '#c6ebe3', '#f7e2a0'], sportello: ['#ecc795', '#c79a62'], quadro: ['#eecb6c', '#fdeaaa'], carta: ['#f7f4ec', '#dfe3e0'] };
  // Una scritta nuova prende il posto di quelle vicine, così non si accavallano.
  function scrivi(x, testo) { scritte = scritte.filter((s) => Math.abs(s.x - x) > 200); scritte.push({ x, y: 330, testo, vita: 1.3 }); }
  function reagisci(e) {
    S.suona(e);
    if (e.tipo === 'scoppio') for (let i = 0, n = calmo ? 3 : 9; i < n; i++) {
      const a = Math.random() * 6.28, v = 60 + Math.random() * 130;
      fili.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, r: Math.random() * 6, vr: 4 - Math.random() * 8, l: 5 + L.GOMITOLI[e.t].r * 0.22, vita: 0.7, col: D.LANA[e.t][i % 2 ? 0 : 2] });
    }
    const cocci = (e.rovinata && COCCI[e.aspetto + '2']) || COCCI[e.aspetto || e.tipo] || COCCI.cartone, pezzi = e.tipo === 'crepa' ? 7 : 12;
    if (e.tipo === 'piume') for (let i = 0, n = calmo ? 5 : 30; i < n; i++) {
      const a = Math.random() * 6.28, v = 40 + Math.random() * 130;
      fili.push({ x: e.x + e.w * Math.random(), y: e.y + e.h / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 40, r: Math.random() * 6, vr: 3 - Math.random() * 6, l: 4 + Math.random() * 4, vita: 1.1 + Math.random() * 0.8, piuma: true });
    }
    if (['crepa', 'rottura', 'scatolaRotta', 'piume'].includes(e.tipo) || (e.tipo === 'ripulito' && e.scatola)) for (let i = 0, n = calmo ? 4 : pezzi; i < n; i++) {
      const x = e.w ? e.x + e.w * i / n : e.x - 18 + 36 * i / n, y = e.w ? e.y + 8 : L.CAMPO.pavimento - 18;
      fili.push({ x, y, vx: (Math.random() - 0.5) * 200, vy: -60 - Math.random() * 130, r: Math.random() * 6, vr: 8 - Math.random() * 16, l: 7 + Math.random() * 6, vita: 0.9, col: cocci[i % cocci.length], carta: true });
    }
    if (e.tipo === 'risucchio' || e.tipo === 'sputo') for (let i = 0, n = calmo ? 3 : 10; i < n; i++) {
      const a = Math.random() * 6.28, v = 30 + Math.random() * 90;
      fili.push({ x: e.x + Math.cos(a) * 26, y: e.y + Math.sin(a) * 26, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, r: 0, vr: 0, l: 3 + Math.random() * 5, vita: 0.5 + Math.random() * 0.4, bolla: true });
    }
    if (e.tipo === 'schizzo' || e.tipo === 'scivolata') for (let i = 0, n = calmo ? 2 : 7; i < n; i++) {
      fili.push({ x: e.x + (Math.random() - 0.5) * (e.r || 20), y: 414, vx: (Math.random() - 0.5) * 170, vy: -50 - Math.random() * 110, r: 0, vr: 0, l: 1.6 + Math.random() * 2.2, vita: 0.45 + Math.random() * 0.2, goccia: true });
    }
    if (e.tipo === 'mangiato') scrivi(e.x, 'Aspirato!');
    if (e.tipo === 'raccolto') scrivi(e.x, L.OGGETTI[e.oggetto].nome);
  }
  function muoviEffetti(dt) {
    for (const f of fili) { f.vita -= dt; f.vy += (f.bolla ? -40 : f.piuma ? 70 : 420) * dt; if (f.piuma) { const freno = Math.exp(-2.6 * dt); f.vx *= freno; f.vy *= freno; } f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt; }
    for (const s of scritte) { s.vita -= dt; s.y -= 26 * dt; }
    fili = fili.filter((f) => f.vita > 0); scritte = scritte.filter((s) => s.vita > 0);
  }
  function disegnaEffetti(k) {
    for (const f of fili) {
      k.save(); k.globalAlpha = Math.min(1, f.vita * 2.5); k.translate(f.x, f.y); k.rotate(f.r);
      if (f.bolla) { k.fillStyle = 'rgba(225,246,250,.45)'; k.strokeStyle = '#f2fbfc'; k.lineWidth = 1.4; k.beginPath(); k.arc(0, 0, f.l, 0, 6.29); k.fill(); k.stroke(); }
      else if (f.piuma) { D.tratto(k, D.NERO, f.l * 0.75 + 2, () => { k.moveTo(-f.l, 0); k.quadraticCurveTo(0, -f.l * 0.5, f.l, 0); }); D.tratto(k, '#fbf6ea', f.l * 0.75, () => { k.moveTo(-f.l, 0); k.quadraticCurveTo(0, -f.l * 0.5, f.l, 0); }); }
      else if (f.goccia) { k.fillStyle = '#25567c'; k.beginPath(); k.arc(0, 0, f.l + 1.1, 0, 6.29); k.fill(); k.fillStyle = '#9fdcf0'; k.beginPath(); k.arc(0, 0, f.l, 0, 6.29); k.fill(); }
      else if (f.carta) { k.fillStyle = D.NERO; k.fillRect(-f.l / 2 - 1, -4, f.l + 2, 8); k.fillStyle = f.col; k.fillRect(-f.l / 2, -3, f.l, 6); }
      else { const g = () => { k.moveTo(-f.l, 0); k.bezierCurveTo(-f.l * 0.3, -f.l, f.l * 0.3, f.l, f.l, 0); }; D.tratto(k, D.NERO, 4, g); D.tratto(k, f.col, 2.4, g); }
      k.restore();
    }
    k.textAlign = 'center'; k.lineJoin = 'round'; k.font = '20px "Lilita One", sans-serif';
    for (const s of scritte) { const x = Math.max(110, Math.min(L.CAMPO.w - 110, s.x)); k.globalAlpha = Math.min(1, s.vita * 3); k.lineWidth = 6; k.strokeStyle = D.NERO; k.strokeText(s.testo, x, s.y); k.fillStyle = '#fff4dc'; k.fillText(s.testo, x, s.y); }
    k.globalAlpha = 1;
  }

  /* ---------- barra di stato ---------- */
  const MUSO = '<svg viewBox="0 0 24 21" aria-hidden="true"><path d="M3 1l5 4h8l5-4 1 11a10 8.5 0 0 1-20 0z" fill="#f3e4c8" stroke="#2a1a1c" stroke-width="1.6" stroke-linejoin="round"/><path d="M3.6 2.4l3 2.8-2.7 3zM20.4 2.4l-3 2.8 2.7 3z" fill="#46302b"/><ellipse cx="12" cy="13.4" rx="6.6" ry="5.6" fill="#46302b"/><circle cx="8.8" cy="12" r="1.8" fill="#58b7ea"/><circle cx="15.2" cy="12" r="1.8" fill="#58b7ea"/></svg>';
  const VUOTE = { graffio: 'Graffio', difesa: 'Difesa', tempo: 'Tempo' };
  const mostrato = {};
  function seCambia(chiave, valore, f) { if (mostrato[chiave] !== valore) { mostrato[chiave] = valore; f(valore); } }
  function icona(tela, tipo) { const k = tela.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, tela.width, tela.height); if (!tipo) return; k.translate(tela.width / 2, tela.height / 2); D.gettone(k, tipo, tela.width * 0.98); }
  function aggiornaStato() {
    seCambia('livello', st.livello, (n) => { const s = L.LIVELLI[n].stanza; app.dataset.stanza = s; $('nomeLivello').textContent = 'Livello ' + numero(n); $('nomeStanza').textContent = L.STANZE[s].nome; });
    seCambia('vite', st.vite, (n) => { $('vite').innerHTML = n > 4 ? MUSO + '× ' + n : MUSO.repeat(n); $('vite').setAttribute('aria-label', n === 1 ? '1 vita' : n + ' vite'); });
    for (const el of document.querySelectorAll('.casella')) {
      const k = el.dataset.c, primo = st.tempi[0], o = k === 'tempo' ? (primo ? primo.tipo : null) : st.caselle[k]; // di focus ed erba si vede il primo preso
      seCambia(k, o, () => {
        el.classList.toggle('vuota', !o); el.querySelector('span').textContent = o ? L.OGGETTI[o].nome : VUOTE[k];
        const t = el.querySelector('canvas'); icona(t, o);
        const b = { graffio: $('bGraffio'), difesa: $('bDifesa') }[k]; // col tocco sono i pulsanti a dire che cosa si ha
        if (b) { b.hidden = k === 'difesa' && !o; b.setAttribute('aria-label', o ? `${VUOTE[k]}: ${L.OGGETTI[o].nome}` : VUOTE[k]); icona(b.querySelector('canvas'), o || k); }
        if (!o) { const g = t.getContext('2d'); g.strokeStyle = 'rgba(255,244,220,.5)'; g.lineWidth = 4; g.setLineDash([9, 8]); g.beginPath(); g.roundRect(-0 + 6, 6, 84, 84, 22); g.stroke(); g.setLineDash([]); }
      });
      if (k === 'difesa') seCambia('scarica', !!o && o !== 'scatto' && st.gatto.ricarica > 0, (v) => { el.classList.toggle('scarica', v); $('bDifesa').classList.toggle('scarica', v); });
      const barra = el.querySelector('i');
      if (!barra) continue;
      const quanto = !o ? 0 : k === 'tempo' ? primo.resto / primo.pieno : 1 - st.gatto.ricarica / st.gatto.ricaricaPiena;
      barra.style.transform = `scaleX(${quanto})`; el.style.setProperty('--carica', quanto); if (k === 'difesa') $('bDifesa').style.setProperty('--carica', quanto);
    }
  }

  /* ---------- pannelli ---------- */
  const durata = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const dati = () => `<div class="dati"><div><b>${numero()}</b>livello</div><div><b>${durata(st.tempoTotale)}</b>tempo di gioco</div><div><b>${st.lanci ? Math.round(100 * Math.min(1, st.colpi / st.lanci)) : 0}%</b>graffi a segno</div></div>`;
  const PANNELLI = {
    pausa: () => `<h2>Pausa</h2><p>Livello ${numero()}, ${L.STANZE[L.LIVELLI[st.livello].stanza].nome.toLowerCase()}. I gomitoli aspettano.</p><button class="forte" data-f="chiudi">Riprendi</button>
      <div class="fila voci"><button data-f="impostazioni">Impostazioni</button>${schermoPossibile() ? `<button data-f="schermo">${nomeSchermo()}</button>` : ''}${PUBBLICA ? '' : '<button data-f="prova">Menu di prova</button>'}</div>
      <div class="fila voci"><button data-f="nuova">Ricomincia da capo</button><button data-f="menu">Menu principale</button></div>`,
    impostazioni: () => `<h2>Impostazioni</h2><div class="voce"><span id="voceAudio">Audio</span><div class="fila" role="group" aria-labelledby="voceAudio">${['Spento', 'Basso', 'Medio', 'Alto'].map((n, i) => `<button data-f="volume" data-v="${i}" aria-pressed="${S.volume() === i}">${n}</button>`).join('')}</div></div>${touch && !inPiedi ? `<div class="voce"><span id="voceDita">Spazio per le dita</span><div class="fila" role="group" aria-labelledby="voceDita">${['Poco', 'Medio', 'Tanto'].map((n, i) => `<button data-f="dita" data-v="${i}" aria-pressed="${dita === i}">${n}</button>`).join('')}</div></div>` : ''}
      <button class="forte" data-f="indietro">Indietro</button>`,
    finita: () => `<h2>Fine partita</h2>${dati()}<div class="fila"><button class="forte" data-f="nuova">Ricomincia</button><button data-f="menu">Menu principale</button></div>`,
    vittoria: () => `<h2>${inPiedi ? 'Prova finita!' : 'Casa in ordine!'}</h2><p>${inPiedi ? 'Per ora i livelli in verticale sono questi.' : 'Gomitoli finiti. Tappezzeria, steccato, lenzuola e piastrelle, invece, sono da buttare.'}</p>${dati()}<div class="fila"><button class="forte" data-f="nuova">Gioca ancora</button><button data-f="menu">Menu principale</button></div>`,
    scelta: () => `<h2>Livello ${numero()} superato</h2><p>${L.alMassimo(st) ? 'Hai già tutti i miglioramenti.' : 'Scegli un miglioramento: resta fino a fine partita.'}<br>${st.caselle.difesa ? `Porti con te: ${L.OGGETTI[st.caselle.difesa].nome}. Gli altri oggetti si perdono.` : 'Gli oggetti si perdono, tranne la Difesa.'}</p>${L.alMassimo(st) ? '<button class="forte" data-f="scegli">Avanti</button>' : scelte()}`,
    prova: () => `<h2>Menu di prova</h2><div class="prova">
      <div><h3>Fai cadere un oggetto</h3><div class="fila">${Object.entries(L.OGGETTI).map(([k, o]) => `<button data-f="cade" data-v="${k}" title="${o.testo}" aria-pressed="${daCadere.includes(k)}"><canvas width="64" height="64" data-i="${k}"></canvas>${o.nome}</button>`).join('')}</div></div>
      <div><h3>Vai al livello</h3><div class="fila">${L.STANZE.map((s, n) => (!L.LIVELLI.some((l) => l.stanza === n) ? '' : `<div class="gruppo"><span>${s.nome}</span>${L.LIVELLI.map((l, i) => (l.stanza === n ? `<button class="testo" data-f="livello" data-v="${i}" aria-label="Livello ${numero(i)}, ${s.nome}" aria-pressed="${i === st.livello}">${numero(i)}</button>` : '')).join('')}</div>`)).join('')}</div></div>
      <div><h3>Altro</h3><div class="fila"><button class="testo" data-f="xl">Aggiungi un gomitolo XL</button><button class="testo" data-f="invulnerabile" aria-pressed="${st.invulnerabile}">Gatto invulnerabile</button>${Object.entries(L.STATISTICHE).map(([k, s]) => `<button class="testo" data-f="grado" data-v="${k}">${s.nome} ${st.gradi[k]}/${L.GRADO_MAX}</button>`).join('')}</div></div>
      </div><button class="forte" data-f="chiudi">Torna al gioco</button>`,
  };
  const scelte = () => `<div class="scelte">${Object.entries(L.STATISTICHE).map(([k, s]) => `<button data-f="scegli" data-v="${k}" ${st.gradi[k] >= L.GRADO_MAX ? 'disabled' : ''}><canvas width="104" height="104" data-i="${k}"></canvas><b>${s.nome}</b><span>${s.testo}</span><strong>+${Math.round(s.passo * 100)}%</strong>${gradi(k)}</button>`).join('')}</div>`;
  const gradi = (k) => `<div class="gradi">${Array.from({ length: L.GRADO_MAX }, (_, i) => `<i class="${i < st.gradi[k] ? 'si' : ''}"></i>`).join('')}</div>`;
  function riempi() { pannello.innerHTML = PANNELLI[vista](); pannello.querySelectorAll('canvas[data-i]').forEach((t) => icona(t, t.dataset.i)); }
  function cambiaVista(v) { vista = v; if (v !== 'impostazioni') app.dataset.vista = v; $('titolo').inert = v !== 'titolo'; $('tasti').inert = $('azioni').inert = v !== 'gioco'; lasciaLeva(); comandi.fuoco = comandi.difesa = false; }
  // Pausa e menu di prova si aprono solo giocando.
  function apri(v) { if ((v === 'prova' && PUBBLICA) || ((v === 'pausa' || v === 'prova') && (vista !== 'gioco' || !inGioco()))) return; mostra(v); }
  function mostra(v) {
    cambiaVista(v); riempi(); velo.hidden = false; apertoA = performance.now();
    pannello.setAttribute('aria-label', pannello.querySelector('h2').textContent); pannello.scrollTop = 0;
    const b = pannello.querySelector('.forte'); if (b) b.focus({ preventScroll: true });
  }
  function chiudi() {
    velo.hidden = true; cambiaVista('gioco'); if (document.activeElement) document.activeElement.blur();
    daCadere.forEach((o, i) => L.lasciaOggetto(st, o, st.gatto.x + (i % 2 ? -1 : 1) * (60 + 45 * i) * (aDestra() ? -1 : 1), 30 - i * 26)); daCadere = [];
  }
  function cadeDaProva(tipo) { L.lasciaOggetto(st, tipo, st.gatto.x + (aDestra() ? -70 : 70), 30); }
  const aDestra = () => st.gatto.x > L.CAMPO.w / 2;
  // Dalla pausa la partita resta lì e si può riprendere; da finita se ne prepara una nuova.
  function alMenu() {
    if (inPiedi) gira(false);
    if (st.fase === 'finita' || st.fase === 'vittoria') { st = L.nuovaPartita(); fili = []; scritte = []; }
    velo.hidden = true; cambiaVista('titolo'); mostraTitolo(); misura(); aggiornaStato(); $('bGioca').focus({ preventScroll: true });
  }
  const avviata = () => st.livello > 0 || st.tempoTotale > 0 || st.vite !== L.VITE_INIZIALI || st.fase === 'scelta';
  function mostraTitolo() { $('bGioca').textContent = avviata() ? 'Continua dal livello ' + (st.livello + (st.fase === 'scelta' ? 2 : 1)) : 'Gioca'; $('bNuova').hidden = !avviata(); }
  // Passa al campo verticale e ritorno. La partita in corso resta com'era.
  function gira(si) {
    if (si === inPiedi) return;
    L.orienta(si); D.misure(); inPiedi = si; fili = []; scritte = [];
    if (si) { orizzontale = st; st = L.nuovaPartita(); } else { st = orizzontale; orizzontale = null; }
    misura();
  }
  function nuova() { const inv = st.invulnerabile; st = L.nuovaPartita(); st.invulnerabile = inv; fili = []; scritte = []; chiudi(); }

  const AZIONI = {
    chiudi, nuova, menu: alMenu,
    impostazioni: () => { tornaA = vista; mostra('impostazioni'); },
    indietro: () => { if (tornaA === 'pausa') { mostra('pausa'); return; } velo.hidden = true; cambiaVista('titolo'); $('bImpostazioni').focus({ preventScroll: true }); },
    volume: (v) => { S.imposta(+v); S.suona({ tipo: 'raccolto', oggetto: 'vita' }); mostraAudio(); riempi(); pannello.querySelector(`[data-f="volume"][data-v="${v}"]`).focus(); },
    dita: (v) => { dita = +v; try { localStorage.setItem('peng.dita', v); } catch (e) { /* vale fino alla chiusura */ } misura(); riempi(); pannello.querySelector(`[data-f="dita"][data-v="${v}"]`).focus(); },
    schermo: () => schermoIntero(),
    prova: () => mostra('prova'),
    scegli: (v) => { if (L.scegli(st, v)) chiudi(); },
    cade: (v, b) => { daCadere.push(v); b.setAttribute('aria-pressed', 'true'); },
    livello: (v) => { if (st.vite <= 0) st.vite = L.VITE_INIZIALI; L.caricaLivello(st, +v); chiudi(); }, // si può scegliere anche appena persa l'ultima vita
    xl: () => { st.gomitoli.push(L.gomitolo('XL', aDestra() ? 90 : L.CAMPO.w - 90, 90, aDestra() ? 1 : -1)); chiudi(); },
    invulnerabile: () => { st.invulnerabile = !st.invulnerabile; riempi(); },
    grado: (v) => { st.gradi[v] = (st.gradi[v] + 1) % (L.GRADO_MAX + 1); riempi(); },
  };
  pannello.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-f]');
    if (!b || performance.now() - apertoA < 400) return; // niente conferme per sbaglio appena si apre
    AZIONI[b.dataset.f](b.dataset.v, b);
  });
  $('bPausa').onclick = () => apri('pausa');
  $('bProva').onclick = () => apri('prova');
  $('bAudio').onclick = (e) => { S.cambiaMuto(); mostraAudio(); e.currentTarget.blur(); };
  function mostraAudio() { const m = S.eMuto(); $('bAudio').classList.toggle('muto', m); $('bAudio').setAttribute('aria-label', m ? 'Attiva l’audio' : 'Disattiva l’audio'); }
  // Installato come app è già a schermo intero; su iPhone il browser non lo permette. In quei casi il pulsante non serve.
  const installata = matchMedia('(display-mode: fullscreen)'), schermoPossibile = () => !!document.fullscreenEnabled && (!installata.matches || !!document.fullscreenElement);
  const nomeSchermo = () => (document.fullscreenElement ? 'Esci da schermo intero' : 'Schermo intero');
  async function schermoIntero() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (touch) await screen.orientation.lock('landscape'); }
    } catch (x) { /* non permesso qui: la scena è comunque orizzontale */ }
  }
  function mostraSchermo() { for (const b of [$('bSchermo'), $('bSchermoTitolo')]) { b.hidden = !schermoPossibile(); b.setAttribute('aria-label', nomeSchermo()); } $('bSchermoTitolo').textContent = nomeSchermo(); if (vista === 'pausa') riempi(); }
  document.addEventListener('fullscreenchange', mostraSchermo);
  $('bSchermo').onclick = (e) => { e.currentTarget.blur(); schermoIntero(); };
  $('bSchermoTitolo').onclick = schermoIntero;
  $('bImpostazioni').onclick = () => { S.sveglia(); AZIONI.impostazioni(); };
  $('bGioca').onclick = () => { S.sveglia(); cambiaVista('gioco'); $('bGioca').blur(); misura(); };
  $('bVerticale').onclick = () => { S.sveglia(); gira(true); cambiaVista('gioco'); $('bVerticale').blur(); misura(); };
  $('bNuova').onclick = () => { S.sveglia(); nuova(); misura(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) apri('pausa'); });
  addEventListener('blur', () => { premuti.clear(); apri('pausa'); }); // senza tastiera il gatto resterebbe fermo sotto i gomitoli

  /* ---------- ciclo ---------- */
  let prima = 0, resto = 0;
  function giro(ora) {
    requestAnimationFrame(giro); // per primo: un errore in un fotogramma non deve fermare il gioco
    const dt = Math.min(0.1, (ora - prima) / 1000 || 0); prima = ora;
    if (vista === 'gioco') {
      orologio += dt; resto += dt;
      // Al passo più vicino, non per difetto: a 60 Hz sono sempre 2 per fotogramma, invece di 1, 2 o 3 a caso.
      while (resto >= L.PASSO / 2) {
        resto -= L.PASSO;
        leggiDirezione();
        L.passo(st, comandi, L.PASSO);
        comandi.fuoco = comandi.difesa = false;
      }
      for (const e of st.eventi.splice(0)) reagisci(e);
      muoviEffetti(dt);
      if (['scelta', 'finita', 'vittoria'].includes(st.fase)) apri(st.fase);
    }
    if (vista !== 'titolo') { D.scena(c, st, scala, orologio, disegnaEffetti, quadro); aggiornaStato(); }
  }

  function avvia(salvato) {
    // Dopo un aggiornamento della pagina si riparte dal livello in corso.
    if (salvato && salvato.livello !== undefined && L.LIVELLI[salvato.livello]) {
      const riprendi = (dove, da) => { for (const k in dove) if (da && da[k] !== undefined) dove[k] = da[k]; };
      riprendi(st.gradi, salvato.gradi); st.vite = salvato.vite; L.caricaLivello(st, salvato.livello);
      riprendi(st.caselle, salvato.caselle); st.scatola = !!salvato.scatola;
      // Un oggetto tolto o spostato nella versione nuova si perde; gli effetti a tempo non si riprendono.
      for (const k in st.caselle) { const o = L.OGGETTI[st.caselle[k]]; if (!o || o.casella !== k) st.caselle[k] = null; }
      for (const k in st.gradi) st.gradi[k] = Math.min(L.GRADO_MAX, st.gradi[k]);
      Object.assign(st, salvato.conti);
      if (salvato.scelta) { st.gomitoli = []; st.fase = 'scelta'; } // livello già finito: si riparte dalla scelta
    }
    $('bVerticale').hidden = $('bProva').hidden = $('legendaProva').hidden = PUBBLICA;
    $('tasti').inert = $('azioni').inert = true; mostraTitolo(); mostraAudio(); mostraSchermo(); misura(); aggiornaStato(); requestAnimationFrame(giro);
    if (document.fonts) document.fonts.ready.then(misura);
  }
  addEventListener('resize', misura);
  const caldo = window.claude && window.claude.hot;
  if (caldo && caldo.snapshot) caldo.snapshot(() => (inPiedi ? {} : (inGioco() && st.vite > 0) || st.fase === 'scelta' ? {
    livello: st.livello, vite: st.vite, gradi: st.gradi, caselle: st.caselle, scatola: st.scatola, scelta: st.fase === 'scelta',
    conti: { tempoTotale: st.tempoTotale, lanci: st.lanci, colpi: st.colpi },
  } : {}));
  if (caldo && caldo.ready) caldo.ready(avvia); else avvia(caldo && caldo.data);
  window.Peng = { get stato() { return st; }, get vista() { return vista; }, get avviata() { return avviata(); }, get quadro() { return quadro && { ...quadro, scala }; } }; // per app.js e per le prove automatiche
})();
