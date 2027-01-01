/* Peng: quello che nella stanza si muove o cambia da solo: ante, ceste, cartelli, semaforo, cuscini che cadono, lavatrici, aspirapolvere. */
(function (L) {
  'use strict';
  const { OGGETTO, GRAVITA, GATTO, CAMPO, PANCIA, GOMITOLI, SPINTA, limita, evento, caso, filtraGraffi, gomitolo, lasciaOggetto } = L;

  // Ante a ribalta dei pensili: chiuse stanno contro il mobile e non fermano niente, aperte sono mensole.
  // turno = secondi fra un movimento e l'altro, avviso = quanto tremano prima, giro = durata del movimento.
  // minimo = se dopo un'attesa restano meno secondi di così al turno dopo, non vale più la pena di muoversi.
  // varco = per quanto resta chiusa ogni anta quando si chiudono a turno.
  const ANTA = { turno: 3.5, avviso: 0.7, giro: 0.22, minimo: 1, varco: 3.4 };

  // Ceste in contrappeso: periodo = secondi per scendere, risalire e tornare al punto di partenza.
  const CARRUCOLA = { periodo: 9 };

  // Lavatrici collegate: il gomitolo che entra con il centro nella bocca di un oblò esce dall'altro.
  // aspira e sputa sono la prima e l'ultima parte del viaggio, quando si vede entrare e uscire.
  // Passa un gomitolo alla volta; dopo l'uscita le due lavatrici restano chiuse per pausa secondi.
  const LAVATRICE = { bocca: 30, viaggio: 1.6, aspira: 0.25, sputa: 0.3, pausa: 3 };

  // Cuscino caduto dalla mensola: dentro ci sono due XS, che escono dovunque si rompa.
  const CUSCINO = { w: 92, h: 26 };

  // Aspirapolvere: va avanti e indietro lungo il muro e mangia gli oggetti a terra. Se trova il gatto torna indietro,
  // quindi stargli davanti protegge un oggetto. bocca = quanto deve essere vicino, gusto = secondi per mandarlo giù.
  const ASPIRAPOLVERE = { v: 80, r: 24, bocca: 20, gusto: 0.4 };

  // Un'anta non si muove finché qualcosa la blocca: chiusa, un gomitolo, uno strappo o un oggetto che le passa davanti;
  // aperta, un artiglio appeso sotto. Così nessuno viene mai spostato di colpo.
  function bloccata(st, p) {
    const sotto = p.y + p.h, davanti = (a) => a.x >= p.x && a.x <= p.x + p.w;
    if (!p.chiusa) return st.graffi.some((a) => a.appeso > 0 && a.y === sotto && davanti(a));
    return st.graffi.some((a) => a.y < sotto && davanti(a))
      || st.oggetti.some((o) => davanti(o) && o.y >= p.y && o.y - OGGETTO.r < sotto)
      || st.gomitoli.some((g) => Math.hypot(g.x - limita(g.x, p.x, p.x + p.w), g.y - limita(g.y, p.y, sotto)) < g.r + 1);
  }

  const dopo = (p) => p.turni[p.chiusa ? 1 : 0]; // quanto durerà la posizione che sta per prendere
  const pronta = (p) => p.conto <= 0 && p.conto > ANTA.minimo - dopo(p);

  function muoviAnte(st, dt) {
    for (const p of st.piattaforme) {
      if (p.aspetto !== 'anta') continue;
      p.apertura = limita(p.apertura + (p.chiusa ? -dt : dt) / ANTA.giro, 0, 1);
      p.conto -= dt;
      // Chi resta bloccato troppo a lungo salta il giro: così le ante restano sempre alternate.
      if (p.conto <= -dopo(p)) p.conto += p.turni[0] + p.turni[1];
      if (!pronta(p) || bloccata(st, p)) continue;
      p.conto += dopo(p);
      p.chiusa = !p.chiusa;
      evento(st, 'anta', { chiusa: p.chiusa });
    }
  }

  // Le ceste seguono la corda; un artiglio appeso sotto si sposta con loro.
  const quotaCeste = (st) => Math.sin(st.corda * 2 * Math.PI / CARRUCOLA.periodo); // da -1 a 1
  function muoviCeste(st, dt) {
    st.corda += dt;
    const giri = 2 * Math.PI / CARRUCOLA.periodo, quota = quotaCeste(st), v = Math.cos(st.corda * giri) * giri;
    for (const p of st.piattaforme) {
      if (!p.corsa) continue;
      const appesi = st.graffi.filter((a) => a.appeso > 0 && a.y === p.y + p.h && a.x >= p.x && a.x <= p.x + p.w);
      p.y = p.base + p.corsa * quota; p.vy = p.corsa * v;
      for (const a of appesi) a.y = p.y + p.h;
    }
  }

  // I cartelli scorrono sul cavo del tram. Vanno più piano dei gomitoli, che quindi si staccano sempre da chi li urta.
  function muoviCartelli(st, dt) {
    for (const p of st.piattaforme) if (p.v) { p.x += p.v * dt; if (p.v > 0 && p.x >= CAMPO.w) p.x -= p.giro; else if (p.v < 0 && p.x <= -p.w) p.x += p.giro; }
  }

  // Il semaforo: verde è pronto, e un graffio lo fa diventare rosso. Con il rosso si ferma tutto come con il focus, poi il giallo è la ricarica.
  // rosso e giallo = quanti secondi durano. Il rosso segue l'orologio vero, il giallo quello della stanza: l'erba gatta lo allunga.
  const SEMAFORO = { rosso: 3, giallo: 8 };
  function cambiaLuce(st, luce) { st.semaforo = { luce, t: SEMAFORO[luce] || 0 }; evento(st, 'semaforo', { luce, x: st.gatto.x }); }
  function muoviSemaforo(st, dt, dtg) {
    const s = st.semaforo; if (s.luce === 'verde' || (s.t -= s.luce === 'rosso' ? dt : dtg) > 0) return;
    cambiaLuce(st, s.luce === 'rosso' ? 'giallo' : 'verde');
  }

  // Il treno a ogni fermata lascia da ogni porta un numero a caso di topolini, da 0 a TRENO.topi: sono gli unici oggetti a caso del gioco.
  // Il treno: via (non c'è), arriva, fermo con le porte aperte, parte. avviso = secondi prima dell'arrivo in cui le luci lampeggiano.
  // Fermo chiude tutto il campo, porte a parte: sopra restano i gomitoli grandi, dalle porte scendono gli M e i più piccoli.
  const TRENO = { lungo: 440, fermata: 10, via: 5, avviso: 1.4, arriva: 2.4, aperte: 5, parte: 2.2, porte: 0.35, topi: 3 };
  const TOPI = { primo: 0.15, ogni: 0.4 }; // secondi: dopo quanto esce il primo da una porta appena aperta, e uno dopo l'altro
  const ingombra = (st, p) => st.gomitoli.some((g) => Math.hypot(g.x - limita(g.x, p.x, p.x + p.w), g.y - limita(g.y, p.y, p.y + p.h)) < g.r + 1);
  const postoTreno = (t) => { // dove sta la coda: arriva frenando, riparte accelerando
    if (t.fase === 'fermo') return TRENO.fermata;
    if (t.fase === 'arriva') { const q = 1 - t.t / TRENO.arriva; return TRENO.fermata - (TRENO.fermata + TRENO.lungo + 20) * q * q; }
    if (t.fase === 'parte') { const q = t.t / TRENO.parte; return TRENO.fermata + (CAMPO.w + 20) * q * q; }
    return TRENO.fermata - (TRENO.fermata + TRENO.lungo + 20);
  };
  function muoviTreno(st, dt) {
    if (!dt) return; // con il focus sta fermo
    const t = st.treno, pezzi = st.piattaforme.filter((p) => p.scarto !== undefined), porte = pezzi.filter((p) => p.aspetto === 'porta'), prima = t.t; t.t += dt;
    const passa = (fase) => { t.fase = fase; t.t = 0; };
    if (t.fase === 'via') { if (prima < TRENO.via - TRENO.avviso && t.t >= TRENO.via - TRENO.avviso) evento(st, 'trenoArriva'); if (t.t >= TRENO.via) passa('arriva'); }
    else if (t.fase === 'arriva') { if (t.t >= TRENO.arriva) { passa('fermo'); t.topi = porte.map(() => Math.floor(caso(t) * (TRENO.topi + 1))); evento(st, 'porte', { aperte: true }); } }
    else if (t.fase === 'fermo') {
      const chiude = t.t >= TRENO.porte + TRENO.aperte;
      for (const p of porte) { const apre = !chiude; if (apre) p.chiusa = p.apertura >= 1; else if (p.chiusa && !ingombra(st, p)) p.chiusa = false; p.apertura = limita(p.apertura + (apre || p.chiusa ? dt : -dt) / TRENO.porte, 0, 1); }
      porte.forEach((p, i) => { for (let k = 0; k < t.topi[i]; k++) { const quando = TRENO.porte + TOPI.primo + k * TOPI.ogni; if (prima < quando && t.t >= quando) lasciaOggetto(st, 'topolino', p.x + p.w / 2 + (k % 2 ? 10 : -10), p.y + p.h / 2); } });
      if (prima < TRENO.porte + TRENO.aperte && chiude) evento(st, 'porte', { aperte: false });
      if (chiude && porte.every((p) => !p.chiusa && p.apertura === 0)) { passa('parte'); evento(st, 'trenoParte'); }
    } else if (t.t >= TRENO.parte) passa('via');
    const x = postoTreno(t); for (const p of pezzi) { p.vx = t.fase === 'arriva' || t.fase === 'parte' ? (x + p.scarto - p.x) / dt : 0; p.x = x + p.scarto; }
  }

  // Il cuscino si rompe a terra, su un graffio, sulle zampe del gatto sdraiato o addosso al gatto: lì le XS gli nascono sopra.
  // Segue il tempo dei gomitoli. Chi in quel momento non può essere colpito lo attraversa.
  function muoviCuscini(st, dt) {
    const k = st.gatto;
    st.cuscini = st.cuscini.filter((q) => {
      q.vy += GRAVITA * dt; q.y += q.vy * dt;
      const sotto = q.y + q.h, vicino = (mezzo) => Math.abs(q.x + q.w / 2 - k.x) < q.w / 2 + mezzo;
      const a = st.graffi.find((g) => !g.appeso && g.x >= q.x && g.x <= q.x + q.w && g.y <= sotto);
      const addosso = dt > 0 && k.scatto <= 0 && !k.riparo && k.protetto <= 0 && vicino(GATTO.mezzo) && sotto > CAMPO.pavimento - GATTO.alto;
      if (!a && !addosso && sotto < CAMPO.pavimento && !(k.pancia > 0 && vicino(PANCIA.mezzo) && sotto > CAMPO.pavimento - PANCIA.alto)) return true;
      if (a) filtraGraffi(st, (g) => g !== a);
      const r = GOMITOLI.XS.r, x = addosso ? k.x : q.x + q.w / 2, y = Math.min(addosso ? CAMPO.pavimento - GATTO.alto : q.y + q.h / 2, CAMPO.pavimento - r);
      for (const v of [-1, 1]) st.gomitoli.push(Object.assign(gomitolo('XS', limita(x + v * r * 0.7, r, CAMPO.w - r), y, v, -SPINTA), { scampo: PANCIA.scampo }));
      evento(st, 'piume', { x: q.x, y: q.y, w: q.w, h: q.h });
      return false;
    });
  }

  // Chi nasce o esce dentro un oblò diventa libero, cioè può essere aspirato, solo dopo essersi allontanato.
  function aspirato(st, g) {
    const da = st.oblo.findIndex((o) => Math.hypot(g.x - o.x, g.y - o.y) < LAVATRICE.bocca);
    if (da < 0) { g.libero = true; return false; }
    const aperto = st.oblo[da].fermo <= 0, entra = g.libero && aperto;
    g.libero = false; // chi trova chiuso deve allontanarsi e tornare
    if (!entra) return false;
    st.oblo[da].fermo = st.oblo[da ^ 1].fermo = LAVATRICE.viaggio + LAVATRICE.pausa;
    st.bucato.push({ g, da, a: da ^ 1, conto: LAVATRICE.viaggio });
    evento(st, 'risucchio', { x: g.x, y: g.y, t: g.t });
    return true;
  }

  function muoviBucato(st, dt) {
    st.oblo.forEach((o, i) => {
      if (o.fermo <= 0) return;
      o.fermo = Math.max(0, o.fermo - dt);
      if (!o.fermo && i % 2) evento(st, 'riaperta', { x: o.x });
    });
    st.bucato = st.bucato.filter((b) => {
      if ((b.conto -= dt) > 0) return true;
      const g = b.g, o = st.oblo[b.a];
      // Esce sempre allo stesso modo: verso di prima e un saltello, come i gomitoli appena divisi.
      g.x = limita(o.x, g.r, CAMPO.w - g.r); g.y = o.y; g.vy = -SPINTA; g.paura = g.scampo = 0;
      st.gomitoli.push(g);
      evento(st, 'sputo', { x: o.x, y: o.y, t: g.t });
      return false;
    });
  }

  function muoviRobot(st, dt) {
    const q = st.robot, k = st.gatto, r = ASPIRAPOLVERE.r, d = q.x - k.x;
    q.gusto = Math.max(0, q.gusto - dt);
    const verso = Math.abs(d) < r + GATTO.mezzo && Math.sign(d) === -q.dir;
    if (verso) { q.dir = -q.dir; evento(st, 'urto', { x: q.x }); }
    q.x += q.dir * ASPIRAPOLVERE.v * dt;
    if (q.x < r || q.x > CAMPO.w - r) { q.x = limita(q.x, r, CAMPO.w - r); if (Math.abs(d) >= r + GATTO.mezzo) q.dir = -q.dir; } // fra il gatto e la parete aspetta
    const o = st.oggetti.find((e) => e.terra && Math.abs(e.x - q.x) < ASPIRAPOLVERE.bocca);
    if (!o) return;
    st.oggetti.splice(st.oggetti.indexOf(o), 1);
    q.tipo = o.tipo; q.gusto = ASPIRAPOLVERE.gusto;
    evento(st, 'mangiato', { x: o.x, oggetto: o.tipo });
  }

  Object.assign(L, { TRENO, muoviTreno, ANTA, CARRUCOLA, LAVATRICE, CUSCINO, ASPIRAPOLVERE, muoviAnte, muoviCeste, quotaCeste, muoviCartelli, SEMAFORO, cambiaLuce, muoviSemaforo, muoviCuscini, aspirato, muoviBucato, muoviRobot });
})(globalThis.Logica = globalThis.Logica || {});
