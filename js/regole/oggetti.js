/* Peng: gli oggetti: quali sono, quando cadono, dove si fermano, che effetto fanno. */
(function (L) {
  'use strict';
  const { CAMPO, STATISTICHE, VENTO, nuovoId, limita, evento, bloccato } = L;

  // Una casella tiene un solo oggetto: chi arriva sovrascrive. Scatola e ottava vita non ne occupano.
  // Fa eccezione tempo: focus ed erba gatta si sovrappongono, ognuno con il suo conto alla rovescia.
  const OGGETTI = {
    doppio: { nome: 'Doppio graffio', casella: 'graffio', peso: 14, testo: 'Due graffi insieme sul muro' },
    artiglio: { nome: 'Artiglio appeso', casella: 'graffio', peso: 14, testo: 'Lo strappo resta aperto per 3 secondi; insisti a graffiare per chiuderlo prima' },
    tiragraffi: { nome: 'Tiragraffi', casella: 'graffio', peso: 4, testo: 'Il gomitolo colpito salta una taglia' },
    scatola: { nome: 'Scatola di cartone', casella: null, peso: 14, testo: 'Assorbe un colpo, poi si rompe; si rompe anche usando la Difesa' },
    scatto: { nome: 'Scatto felino', casella: 'difesa', peso: 9, testo: 'Scatto invulnerabile, con ricarica' },
    pancia: { nome: 'Pancia all’aria', casella: 'difesa', peso: 9, testo: 'Per 2 secondi graffia con tutte le zampe chi si avvicina. Ricarica lenta' },
    soffio: { nome: 'Soffio', casella: 'difesa', peso: 9, testo: 'Per 1 secondo respinge i gomitoli. Ricarica sempre più lenta a ogni uso' },
    focus: { nome: 'Focus', casella: 'tempo', peso: 10, durata: 4, testo: 'Blocca i gomitoli e li rende innocui' },
    erba: { nome: 'Erba gatta', casella: 'tempo', peso: 16, durata: 8, testo: 'Il tempo rallenta: gomitoli molto più lenti' },
    vita: { nome: 'Ottava vita', casella: null, peso: 4, testo: 'Una vita in più' },
  };
  const RITMO = { erba: 0.4, focus: 0 };   // velocità dei gomitoli: il gatto e i graffi non cambiano
  const CADUTA = { probabilita: 0.15, vuotiMax: 7, v: 95, aTerra: 6 };
  // Oggetti e piattaforme: r = mezza larghezza, scansa = velocità con cui si scosta dai bordi per infilarsi in un buco,
  // giuntura = fessure più strette del doppio non lo fanno passare.
  const OGGETTO = { r: 15, scansa: 160, giuntura: 6 };
  function posaOggetti(st) { st.caselle.graffio = null; st.tempi = []; st.scatola = false; }
  const effetto = (st, tipo) => st.tempi.find((e) => e.tipo === tipo);
  const ritmo = (st) => st.tempi.reduce((v, e) => Math.min(v, RITMO[e.tipo]), 1); // insieme vince il più lento

  function estrai(st) {
    // Niente doppioni inutili e una sola ottava vita per livello.
    const ammessi = Object.keys(OGGETTI).filter((k) => {
      const o = OGGETTI[k];
      if (k === 'vita') return !st.vitaCaduta;
      if (k === 'scatola') return !st.scatola;
      return o.casella === 'tempo' || st.caselle[o.casella] !== k;
    });
    let n = st.caso() * ammessi.reduce((s, k) => s + OGGETTI[k].peso, 0);
    for (const k of ammessi) { n -= OGGETTI[k].peso; if (n < 0) return k; }
    return ammessi[ammessi.length - 1];
  }

  function lasciaOggetto(st, tipo, x, y) {
    if (tipo === 'vita') st.vitaCaduta = true;
    st.oggetti.push({ id: nuovoId(), tipo, x: limita(x, 18, CAMPO.w - 18), y, resta: CADUTA.aTerra, terra: false, su: false, perso: false });
  }

  function forseOggetto(st, x, y) {
    if (st.vuoti >= CADUTA.vuotiMax || st.caso() < CADUTA.probabilita) {
      st.vuoti = 0;
      lasciaOggetto(st, estrai(st), x, y);
    } else st.vuoti++;
  }

  // Oggetti scelti da noi, dentro gomitoli e piattaforme (come si scrivono: in cima a livelli.js). Prendono il posto di quello a caso.
  // L'ottava vita resta una per livello, anche riprovandolo.
  function lasciaScelti(st, tipi, x, y) {
    st.vuoti = Math.min(st.vuoti, 0);
    tipi.filter((t) => t !== 'vita' || !st.vitaCaduta).forEach((t, i, tutti) => lasciaOggetto(st, t, x + (i - (tutti.length - 1) / 2) * 34, y));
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
    if (tipo === 'vita') st.vite++;
    else if (st.fase === 'ripulito' && o.casella !== 'difesa') { /* a livello finito gli effetti non partono più */ }
    else if (tipo === 'scatola') st.scatola = true;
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
    const vicine = st.piattaforme.filter((p) => !p.chiusa && o.y < p.y && o.y + OGGETTO.r + CADUTA.v * dt >= p.y);
    const regge = (x) => vicine.find((p) => x >= p.x && x <= p.x + p.w);
    return regge(o.x) || (regge(o.x + OGGETTO.giuntura) && regge(o.x - OGGETTO.giuntura));
  }

  // Di lato non entra nelle piattaforme: se ne scosta, e in un buco stretto si mette al centro.
  function scansa(st, o, dt) {
    const r = OGGETTO.r; let da = r, a = CAMPO.w - r;
    for (const p of st.piattaforme) {
      if (p.chiusa || p.y >= (o.su ? o.y : o.y + r) || p.y + p.h <= o.y - r) continue;
      if (p.x + p.w / 2 < o.x) da = Math.max(da, p.x + p.w + r); else a = Math.min(a, p.x - r);
    }
    o.x += limita((da <= a ? limita(o.x, da, a) : (da + a) / 2) - o.x, -OGGETTO.scansa * dt, OGGETTO.scansa * dt);
  }

  // Il vento segue il tempo della stanza: rallenta con l'erba gatta, si ferma con il focus e a livello finito.
  function spostaOggetto(st, o, quanto, dt) {
    const v = st.vento; if (!v || st.fase !== 'gioco') return;
    o.x = limita(o.x + v.dir * v.soffio * v.forza * quanto * ritmo(st) * dt, 18, CAMPO.w - 18);
  }

  // Si appoggia alle piattaforme e cade quando si rompe o si apre quello che lo regge.
  function cade(st, o, dt) {
    const p = appoggio(st, o, dt);
    if (!p && o.perso) o.resta = CADUTA.aTerra; // il vento l'ha buttato giù: torna in gioco
    o.su = !!p; o.perso = !!p && !p.colpi && p.aspetto !== 'anta';
    spostaOggetto(st, o, p ? VENTO.aTerra : VENTO.inAria, dt);
    scansa(st, o, dt);
    if (p) { o.y = Math.max(p.y - OGGETTO.r, o.y - OGGETTO.scansa * dt); return; }
    o.y += CADUTA.v * dt;
    if (o.y >= CAMPO.pavimento - OGGETTO.r) { o.y = CAMPO.pavimento - OGGETTO.r; o.terra = true; }
  }

  // Scade a terra e su quello che non si può rompere, dove il gatto non arriva; altrove aspetta.
  function muoviOggetti(st, dt) {
    st.oggetti = st.oggetti.filter((o) => {
      if (o.terra) spostaOggetto(st, o, VENTO.aTerra, dt); else cade(st, o, dt);
      if ((o.terra || o.perso) && (o.resta -= dt) <= 0) return false;
      // Durante pancia o soffio la scatola aspetta: ci entra quando si rialza.
      if (o.tipo === 'scatola' && bloccato(st.gatto)) return true;
      if (Math.abs(o.x - st.gatto.x) < 27 && o.y > CAMPO.pavimento - 64) { raccogli(st, o.tipo); return false; }
      return true;
    });
  }

  Object.assign(L, { OGGETTI, CADUTA, OGGETTO, posaOggetti, effetto, ritmo, lasciaOggetto, forseOggetto, lasciaScelti, dividiContenuto, raccogli, muoviOggetti });
})(globalThis.Logica = globalThis.Logica || {});
