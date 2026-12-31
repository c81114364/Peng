/* Peng: il gatto: movimento, mosse di difesa, scatola addosso. */
(function (L) {
  'use strict';
  const { STATISTICHE, CAMPO, POZZA, SPINTA, evento, limita, pozza, nuovoId, urtaPiattaforme } = L;

  const GATTO = { mezzo: 12, alto: 45, v: 200, piano: 0.4 }; // piano = quanta velocità resta al passo lento della levetta
  const ZAMPATA = 0.3;     // durata del gesto, solo per il disegno
  const SCATTO = { v: 640, durata: 0.2, ricarica: 1.6 };
  // Pancia all'aria: zona graffiata attorno al gatto e ritmo delle zampate. scampo = tempo in cui
  // un gomitolo appena diviso non può essere colpito di nuovo: nasce ancora sopra il gatto.
  // Con il focus non può allontanarsi: lo scampo dura di più, altrimenti la pancia svuoterebbe la stanza.
  const PANCIA = { durata: 2, ricarica: 15, mezzo: 34, alto: 74, ritmo: 0.13, scampo: 0.35, scampoFermo: 0.7, rialzo: 0.3 };
  // Soffio: area rotonda attorno al gatto. Ogni uso nello stesso livello allunga la ricarica di aggravio.
  const SOFFIO = { durata: 1, raggio: 58, centro: 24, spinta: 420, paura: 0.9, ricarica: 10, aggravio: 5, ricaricaMax: 30 };
  const velocitaGatto = (st) => GATTO.v * (1 + st.gradi.gatto * STATISTICHE.gatto.passo);

  // Con la pancia all'aria o durante il soffio il gatto non si muove e non lancia graffi.
  const bloccato = (k) => k.pancia > 0 || k.soffio > 0;

  function rompiScatola(st) {
    st.scatola = false;
    evento(st, 'scatolaRotta', { x: st.gatto.x });
  }

  function usaDifesa(st) {
    const k = st.gatto, o = st.caselle.difesa;
    if (!o || k.ricarica > 0 || (o !== 'scatto' && (st.fase !== 'gioco' || k.scatto > 0))) return;
    if (o === 'scatto') { k.scatto = SCATTO.durata; k.ricarica = SCATTO.ricarica; }
    if (o === 'pancia') { k.pancia = PANCIA.durata; k.ricarica = PANCIA.ricarica; }
    if (o === 'soffio') { k.soffio = SOFFIO.durata; k.ricarica = Math.min(SOFFIO.ricaricaMax, SOFFIO.ricarica + SOFFIO.aggravio * k.soffi++); }
    k.ricaricaPiena = k.ricarica;
    evento(st, o, { x: k.x });
    if (st.scatola) rompiScatola(st); // usare la Difesa la rompe sempre, senza protezione in più
  }

  function muoviGatto(st, comandi, dt) {
    const k = st.gatto;
    k.sparo = Math.max(0, k.sparo - dt);
    k.protetto = Math.max(0, k.protetto - dt);
    const carica = k.ricarica > 0;
    k.ricarica = Math.max(0, k.ricarica - dt);
    if (carica && k.ricarica === 0 && ['pancia', 'soffio'].includes(st.caselle.difesa)) evento(st, 'pronta', { x: k.x });
    if (!bloccato(k)) {
      if (comandi.dir) k.dir = comandi.dir;
      if (comandi.difesa) usaDifesa(st);
    }
    if (k.pancia > 0) { sdraiato(st, dt); return; }
    if (k.soffio > 0) { soffia(st, dt); return; }
    const da = k.x;
    if (k.scatto > 0) {
      k.scatto = Math.max(0, k.scatto - dt);
      k.x += k.dir * SCATTO.v * dt;
      if (k.scatto === 0) k.protetto = Math.max(k.protetto, 0.08);
      k.moto = 1; k.vx = k.dir * velocitaGatto(st); k.scivola = false;
    } else corri(st, comandi, dt);
    k.x = limita(k.x, GATTO.mezzo + 6, CAMPO.w - GATTO.mezzo - 6);
    if (k.x === da) { k.moto = 0; k.passo = 0; k.vx = 0; k.scivola = false; } // contro la parete è fermo
  }

  // All'asciutto il gatto parte e si ferma di colpo. Su una pozza rallenta scivolando, finché non torna all'asciutto.
  function corri(st, { dir, piano }, dt) {
    const k = st.gatto, v = velocitaGatto(st), voluta = Math.abs(dir) * v * (piano ? GATTO.piano : 1), eraScivolato = k.scivola;
    k.scivola = false;
    if (!pozza(st, k.x)) k.vx = dir * voluta;
    else if (k.vx && (dir !== Math.sign(k.vx) || Math.abs(k.vx) > voluta)) {
      const minima = dir === Math.sign(k.vx) ? voluta : 0;
      k.vx = Math.sign(k.vx) * Math.max(minima, Math.abs(k.vx) - v / POZZA.ferma * dt);
      k.scivola = Math.abs(k.vx) > minima;
      if (k.scivola && !eraScivolato && Math.abs(k.vx) > v * 0.6) evento(st, 'scivolata', { x: k.x });
    } else k.vx = limita(k.vx + dir * v / POZZA.parte * dt, -voluta, voluta);
    k.x += k.vx * dt;
    k.moto = dir || k.vx ? 1 : 0;
    // Se scivola senza comandi tiene le zampe ferme; se cerca di girarsi corre a vuoto.
    k.passo = !k.moto ? 0 : k.scivola && !dir ? k.passo : k.passo + (k.scivola ? v * 0.13 : voluta * 0.075) * dt;
  }

  function sdraiato(st, dt) {
    const k = st.gatto, prima = Math.ceil(k.pancia / PANCIA.ritmo);
    k.pancia = Math.max(0, k.pancia - dt);
    k.moto = 0; k.passo = 0; k.sparo = 0; k.vx = 0; k.scivola = false;
    if (Math.ceil(k.pancia / PANCIA.ritmo) !== prima) evento(st, 'zampate', { x: k.x });
    if (k.pancia > 0) return;
    for (const d of [-20, 18]) st.segni.push({ id: nuovoId(), x: k.x + d, y: CAMPO.pavimento - PANCIA.alto });
    rialza(st);
  }

  function soffia(st, dt) {
    const k = st.gatto;
    k.soffio = Math.max(0, k.soffio - dt);
    k.moto = 0; k.passo = 0; k.sparo = 0; k.vx = 0; k.scivola = false;
    if (k.soffio === 0) rialza(st);
  }

  // I gomitoli che entrano nell'area cambiano verso; quelli già dentro vengono spinti fuori.
  // La velocità orizzontale resta sempre VX, come per ogni altro rimbalzo.
  // La spinta è del gatto: ha la stessa forza anche con i gomitoli rallentati o fermi.
  function respingi(st, dt) {
    const k = st.gatto, cy = CAMPO.pavimento - SOFFIO.centro;
    for (const g of st.gomitoli) {
      const dx = g.x - k.x, dy = g.y - cy, d = Math.hypot(dx, dy), limite = SOFFIO.raggio + g.r;
      if (d >= limite || g.cabina !== null) continue;
      const verso = Math.sign(dx) || k.dir, inverte = g.vx * verso < 0, basso = dy >= 0; // verso il pavimento non c'è spazio: solo di lato
      const nx = basso ? verso : dx / d, ny = basso ? 0 : dy / d, salta = -ny > 0.5 && g.vy > 0;
      if (inverte) g.vx = -g.vx;
      if (salta) g.vy = -Math.max(g.vy, SPINTA);
      const s = Math.min(limite - d, SOFFIO.spinta * dt);
      g.x = limita(g.x + nx * s, g.r, CAMPO.w - g.r);
      g.y = Math.min(g.y + ny * s, CAMPO.pavimento - g.r);
      urtaPiattaforme(st, g);
      if (!g.paura) evento(st, 'spavento', { x: g.x, y: g.y, t: g.t });
      g.paura = SOFFIO.paura;
    }
  }

  // Mentre si rialza è al sicuro, e lo resta finché un gomitolo gli sta ancora addosso.
  function rialza(st) {
    const k = st.gatto;
    k.pancia = k.soffio = 0; k.riparo = true; k.protetto = Math.max(k.protetto, PANCIA.rialzo);
  }

  function toccaGatto(st, g) {
    const k = st.gatto, r = g.r * 0.93;
    const dx = g.x - limita(g.x, k.x - GATTO.mezzo, k.x + GATTO.mezzo);
    const dy = g.y - limita(g.y, CAMPO.pavimento - GATTO.alto, CAMPO.pavimento - 2);
    return dx * dx + dy * dy < r * r;
  }

  function toccaZampe(st, g) {
    const dx = g.x - limita(g.x, st.gatto.x - PANCIA.mezzo, st.gatto.x + PANCIA.mezzo);
    const dy = Math.min(0, g.y - (CAMPO.pavimento - PANCIA.alto));
    return dx * dx + dy * dy < g.r * g.r;
  }

  Object.assign(L, { GATTO, SCATTO, ZAMPATA, PANCIA, SOFFIO, velocitaGatto, bloccato, rompiScatola, muoviGatto, respingi, toccaGatto, toccaZampe });
})(globalThis.Logica = globalThis.Logica || {});
