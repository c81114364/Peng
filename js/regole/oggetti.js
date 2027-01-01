/* Peng: gli oggetti: quali sono, da dove escono, dove si fermano, che effetto fanno. */
(function (L) {
  'use strict';
  const { CAMPO, STATISTICHE, VENTO, nuovoId, limita, evento, bloccato, guadagna } = L;

  // Una casella tiene un solo oggetto: chi arriva sovrascrive. Scatola e ottava vita non ne occupano.
  // Fa eccezione tempo: focus ed erba gatta si sovrappongono, ognuno con il suo conto alla rovescia.
  const OGGETTI = {
    doppio: { nome: 'Doppio graffio', casella: 'graffio', testo: 'Due graffi insieme sul muro' },
    artiglio: { nome: 'Artiglio appeso', casella: 'graffio', testo: 'Lo strappo resta aperto per 3 secondi; insisti a graffiare per chiuderlo prima' },
    tiragraffi: { nome: 'Tiragraffi', casella: 'graffio', testo: 'Il gomitolo colpito salta una taglia' },
    scatola: { nome: 'Scatola di cartone', casella: null, testo: 'Assorbe un colpo, poi si rompe; si rompe anche usando la Difesa' },
    scatto: { nome: 'Scatto felino', casella: 'difesa', testo: 'Scatto invulnerabile, con ricarica' },
    pancia: { nome: 'Furia felina', casella: 'difesa', testo: 'Per 2 secondi graffia con tutte le zampe chi si avvicina. Ricarica lenta' },
    soffio: { nome: 'Soffio', casella: 'difesa', testo: 'Per 1 secondo respinge i gomitoli. Ricarica media' },
    focus: { nome: 'Focus', casella: 'tempo', durata: 4, testo: 'Blocca i gomitoli e li rende innocui' },
    erba: { nome: 'Erba gatta', casella: 'tempo', durata: 8, testo: 'Il tempo rallenta: gomitoli molto più lenti' },
    vita: { nome: 'Ottava vita', casella: null, testo: 'Una vita in più' },
    forbici: { nome: 'Forbici', casella: null, testo: 'Tagliano tutti i gomitoli fino alla taglia più piccola' },
    // Danno solo punti. Il topolino, appena tocca qualcosa, scappa.
    topolino: { nome: 'Topolino', casella: null, punti: 250, testo: '250 punti. Va preso al volo: appena tocca terra scappa' },
    croccantini: { nome: 'Croccantini', casella: null, punti: 250, testo: '250 punti' },
    lisca: { nome: 'Lisca di pesce', casella: null, punti: 250, testo: '250 punti' },
  };
  const RITMO = { erba: 0.4, focus: 0 };   // velocità dei gomitoli: il gatto e i graffi non cambiano
  const CADUTA = { v: 95, aTerra: 6 }; // aTerra = secondi prima di sparire, contati solo quando non sta cadendo
  const SOSTA = 0.25; // secondi in cui il topolino si ferma ad annusare prima di girarsi
  const TOPO = 320; // velocità del topolino in fuga: più del gatto, ma con l'erba gatta si riprende e con il focus sta fermo
  // Oggetti e piattaforme: r = mezza larghezza, scansa = velocità con cui si scosta dai bordi per infilarsi in un buco,
  // giuntura = fessure più strette del doppio non lo fanno passare.
  const OGGETTO = { r: 15, scansa: 160, giuntura: 6 };
  function posaOggetti(st) { st.caselle.graffio = null; st.tempi = []; st.scatola = false; }
  const effetto = (st, tipo) => st.tempi.find((e) => e.tipo === tipo);
  const rosso = (st) => (st.semaforo && st.semaforo.luce === 'rosso' ? st.semaforo.t : 0); // secondi di semaforo rosso che restano
  const ritmo = (st) => st.tempi.reduce((v, e) => Math.min(v, RITMO[e.tipo]), rosso(st) ? 0 : 1); // insieme vince il più lento
  // Per quanto i gomitoli restano ancora fermi e innocui, con il focus o con il semaforo rosso. 0 = si muovono.
  const fermi = (st) => Math.max(rosso(st), (effetto(st, 'focus') || { resto: 0 }).resto);

  function lasciaOggetto(st, tipo, x, y) {
    if (tipo === 'vita') st.vitaCaduta = true;
    st.oggetti.push({ id: nuovoId(), tipo, x: limita(x, 18, CAMPO.w - 18), y, resta: CADUTA.aTerra, terra: false, su: false, verso: 0, sosta: 0, cabina: null, versato: false }); // verso e sosta: solo il topolino. cabina = in quale cabina della ruota è, versato = è uscito da una rovesciata, e cade fino a terra senza entrare nelle altre
  }

  // Niente cade a caso, tranne i topolini del treno (ostacoli.js): gli oggetti stanno dentro gomitoli e piattaforme (come si scrivono: in cima a livelli.js).
  // L'ottava vita resta una per livello, anche riprovandolo.
  function lasciaScelti(st, tipi, x, y, distanza = 34) {
    tipi.filter((t) => t !== 'vita' || !st.vitaCaduta).forEach((t, i, tutti) => lasciaOggetto(st, t, x + (i - (tutti.length - 1) / 2) * distanza, y));
  }
  const leggi = (d) => { const { qui, sx, dx } = typeof d === 'string' ? { qui: d } : d || {}; return { qui: [].concat(qui || []), sx, dx }; };
  function unisci(a, b) { if (!a || !b) return a || b; const p = leggi(a), q = leggi(b); return { qui: [...p.qui, ...q.qui], sx: unisci(p.sx, q.sx), dx: unisci(p.dx, q.dx) }; }
  // Che cosa cade (qui) e che cosa passa ai due gomitoli nuovi. Saltando una taglia niente va perso: quello che era nei gomitoli saltati
  // cade subito, quello dei loro figli passa all'unico rimasto da quella parte.
  function dividiContenuto(dentro, salta) {
    const c = leggi(dentro); if (!salta) return c;
    const s = leggi(c.sx), d = leggi(c.dx); return { qui: [...c.qui, ...s.qui, ...d.qui], sx: unisci(s.sx, s.dx), dx: unisci(d.sx, d.dx) };
  }

  function raccogli(st, tipo) {
    const o = OGGETTI[tipo];
    if (o.punti) guadagna(st, o.punti);
    else if (tipo === 'vita') st.vite++;
    else if (st.fase === 'ripulito' && o.casella !== 'difesa') { /* a livello finito gli effetti non partono più */ }
    else if (tipo === 'scatola') st.scatola = true;
    else if (tipo === 'forbici') st.taglio = 0;
    else {
      if (o.casella === 'tempo') {
        const pieno = o.durata * (1 + st.gradi.durata * STATISTICHE.durata.passo), e = effetto(st, tipo);
        if (e) e.resto = e.pieno = pieno; else st.tempi.push({ tipo, resto: pieno, pieno });
      } else st.caselle[o.casella] = tipo;
      if (o.casella === 'difesa') st.gatto.ricarica = 0; // appena raccolta è pronta
    }
    evento(st, 'raccolto', { oggetto: tipo, x: st.gatto.x });
  }

  // La piattaforma su cui si ferma l'oggetto che cade, se c'è. Conta dove ha il centro: rotto quel pezzo, cade.
  // Può nascere un po' dentro, se il gomitolo colpito era appoggiato lì: basta che il centro sia sopra.
  function appoggio(st, o, dt) {
    const vicine = st.piattaforme.filter((p) => !p.chiusa && o.y < p.y && (!o.versato || p.angolo === undefined) && o.y + OGGETTO.r + CADUTA.v * dt >= p.y);
    const regge = (x) => vicine.find((p) => x >= p.x && x <= p.x + p.w);
    return regge(o.x) || (regge(o.x + OGGETTO.giuntura) && regge(o.x - OGGETTO.giuntura));
  }

  // Di lato non entra nelle piattaforme: se ne scosta, e in un buco stretto si mette al centro.
  function scansa(st, o, dt) {
    const r = OGGETTO.r; let da = r, a = CAMPO.w - r;
    for (const p of st.piattaforme) {
      if (p.chiusa || p.angolo !== undefined || p.y >= (o.su ? o.y : o.y + r) || p.y + p.h <= o.y - r) continue;
      if (p.x + p.w / 2 < o.x) da = Math.max(da, p.x + p.w + r); else a = Math.min(a, p.x - r);
    }
    o.x += limita((da <= a ? limita(o.x, da, a) : (da + a) / 2) - o.x, -OGGETTO.scansa * dt, OGGETTO.scansa * dt);
  }

  // Il vento segue il tempo della stanza: rallenta con l'erba gatta, si ferma con il focus e a livello finito.
  function spostaOggetto(st, o, quanto, dt) {
    const v = st.vento; if (!v || st.fase !== 'gioco') return;
    o.x = limita(o.x + v.dir * v.soffio * v.forza * quanto * ritmo(st) * dt, 18, CAMPO.w - 18);
  }

  // Il topolino corre dalla parte opposta al gatto, anche su una piattaforma; contro una parete annusa e si gira.
  // Finché corre non è fermo, quindi non scade: chiuso fra due pareti va avanti e indietro finché non gli si rompe il pavimento.
  function scappa(st, o, dt) {
    if (!o.verso) o.verso = o.x < st.gatto.x ? -1 : 1;
    const v = ritmo(st) * dt; if (o.sosta > 0) { o.sosta -= v; return; }
    const r = OGGETTO.r, x = o.x + o.verso * TOPO * v;
    if (st.piattaforme.some((p) => !p.chiusa && p.y < o.y && p.y + p.h > o.y - r && x + r > p.x && x - r < p.x + p.w)) { o.verso = -o.verso; o.sosta = SOSTA; } else o.x = x;
  }
  const uscito = (o) => o.x < -OGGETTO.r || o.x > CAMPO.w + OGGETTO.r;

  // Si appoggia alle piattaforme e cade quando si rompe o si apre quello che lo regge.
  function cade(st, o, dt) {
    const p = appoggio(st, o, dt);
    if (!p && o.su) { o.resta = CADUTA.aTerra; o.verso = 0; o.sosta = 0; } // ricomincia a cadere: torna in gioco
    o.su = !!p; o.cabina = p && p.angolo !== undefined ? p.angolo : null;
    if (p && o.tipo === 'topolino') scappa(st, o, dt); else { spostaOggetto(st, o, p ? VENTO.aTerra : VENTO.inAria, dt); scansa(st, o, dt); }
    if (p && p.v && st.fase === 'gioco') o.x = limita(o.x + p.v * ritmo(st) * dt, 18, CAMPO.w - 18); // un cartello che scorre lo porta con sé fino alla parete
    if (p && p.vx && st.fase === 'gioco') o.x = limita(o.x + p.vx * ritmo(st) * dt, 18, CAMPO.w - 18); // e così il tetto del treno
    if (o.cabina !== null) o.x += limita(limita(o.x, p.x + 18, p.x + p.w - 18) - o.x, -OGGETTO.scansa * dt, OGGETTO.scansa * dt); // dentro la cesta, non a cavallo del bordo
    if (p) { o.y = Math.max(p.y - OGGETTO.r, o.y - OGGETTO.scansa * dt); return; }
    o.y += CADUTA.v * dt;
    if (o.y >= CAMPO.pavimento - OGGETTO.r) { o.y = CAMPO.pavimento - OGGETTO.r; o.terra = true; }
  }

  // Fermo a terra o su una piattaforma, qualunque sia, dopo qualche secondo sparisce.
  function muoviOggetti(st, dt) {
    st.oggetti = st.oggetti.filter((o) => {
      if (!o.terra) cade(st, o, dt); else if (o.tipo === 'topolino') scappa(st, o, dt); else spostaOggetto(st, o, VENTO.aTerra, dt);
      if (((o.terra || o.su) && !o.verso && (o.resta -= dt) <= 0) || uscito(o)) return false;
      // Durante pancia o soffio la scatola aspetta: ci entra quando si rialza.
      if (o.tipo === 'scatola' && bloccato(st.gatto)) return true;
      if (Math.abs(o.x - st.gatto.x) < 27 && o.y > CAMPO.pavimento - 64) { raccogli(st, o.tipo); return false; }
      return true;
    });
  }

  Object.assign(L, { OGGETTI, CADUTA, OGGETTO, TOPO, posaOggetti, effetto, ritmo, fermi, lasciaOggetto, lasciaScelti, dividiContenuto, raccogli, muoviOggetti });
})(globalThis.Logica = globalThis.Logica || {});
