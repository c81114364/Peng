/* Peng: Gattastrofe, che nel codice si chiama Panico: la partita senza piattaforme in cui i gomitoli continuano ad arrivare dal soffitto.
   Ogni scoppio riempie la barra; piena, si sale di livello, fino al 99. Da lì non arriva più niente: resta da svuotare il campo.
   st.livello conta i livelli da 0, come nella partita normale; st.panico tiene il resto e altrove è null. */
(function (L) {
  'use strict';
  const { CAMPO, TAGLIE, GOMITOLI, PUNTI, gomitolo, muoviGomitolo, limita, evento, caso, guadagna, raccogli, effetto, scenario, OGGETTI } = L;

  // nome = come si chiama dappertutto, scoppi = quanti ne servono per un livello, stanza = ogni quanti livelli si cambia stanza,
  // premio = punti di un gomitolo speciale, ricarica = secondi di ricarica della Difesa risparmiati a ogni scoppio
  const PANICO = { nome: 'Gattastrofe', livelli: 99, scoppi: 12, stanza: 10, premio: 1000, ricarica: 0.5, vita: 5000, focus: 9 }; // vita = punti per ogni vita avanzata al risveglio, focus = secondi: con i 4 dei livelli non conveniva mai
  // I gomitoli speciali: ogni quanti livelli arrivano e che cosa mostrano, a turno, a ogni rimbalzo, cominciando da una a caso. Colpiti, danno quello che mostrano.
  const SPECIALI = [{ ogni: 10, giro: ['focus', 'forbici'] }, { ogni: 15, giro: ['scatto', 'pancia', 'soffio'] }];
  // Quanti scoppi restano da fare in un gomitolo, contando quelli in cui si divide.
  const PESO = { XS: 1, S: 3, M: 7, L: 15, XL: 31 };

  /* La difficoltà, da q = 0 al primo livello a q = 1 all'ultimo.
     velocitaPanico: dei gomitoli. limite: scoppi ancora da fare che possono stare in campo tutti insieme.
     intervallo: secondi fra un arrivo e l'altro. taglia: u è a caso fra 0 e 1; all'inizio S e qualche M, alla fine L e XL. */
  const q = (st) => st.livello / (PANICO.livelli - 1);
  const velocitaPanico = (st) => 1 + 0.5 * q(st);
  const limite = (st) => 12 + 44 * q(st) ** 0.7;
  const intervallo = (st) => 3.2 - 2.2 * q(st) ** 0.5;
  const taglia = (st, u) => TAGLIE[limita(Math.round(1.1 + 2.4 * q(st) ** 0.55 + (u - 0.5) * 1.8), 1, 4)];
  // Chi non colpisce niente per un po' si trova più gomitoli addosso, e più in fretta: aspettare in un angolo non conviene.
  const OZIO = { da: 4, a: 12, limite: 0.5, fretta: 0.6 };
  const ozio = (st) => limita((st.panico.ozio - OZIO.da) / (OZIO.a - OZIO.da), 0, 1);

  // L'ultimo livello è un incubo e non si può vincere: la barra non serve più, i gomitoli scendono di ogni taglia e sempre più fitti, finché
  // uno non prende il gatto. Allora ci si sveglia (risveglia, in partita.js), qualunque sia il numero di vite.
  // attesa = secondi fra i primi due gomitoli, calo = in quanti secondi l'attesa si riduce a un terzo, minima = la più breve, massimo = quanti in campo.
  // Preso il gatto viene giù tutto (valanga): durata = secondi, fitta = secondi fra un gomitolo e l'altro, fretta = quante volte più veloci scendono dal soffitto.
  const INCUBO = { attesa: 0.8, calo: 14, minima: 0.07, massimo: 240, durata: 2.8, fitta: 0.014, fretta: 7 };
  const inIncubo = (st) => !!st.panico && st.panico.incubo !== null;
  function grandina(st, dt) {
    const p = st.panico; p.incubo += dt; p.attesa -= dt; if (p.attesa > 0 || st.gomitoli.length >= INCUBO.massimo) return;
    cala(st, TAGLIE[Math.floor(caso(p) * TAGLIE.length)]); p.attesa = Math.max(INCUBO.minima, INCUBO.attesa * Math.exp(-p.incubo / INCUBO.calo));
  }

  function valanga(st, dt) {
    const p = st.panico; p.fretta = INCUBO.fretta;
    for (p.attesa = Math.min(p.attesa, INCUBO.fitta) - dt; p.attesa <= 0 && st.gomitoli.length < INCUBO.massimo; p.attesa += INCUBO.fitta) cala(st, TAGLIE[Math.floor(caso(p) * TAGLIE.length)]);
    for (const g of st.gomitoli) muoviGomitolo(st, g, dt);
  }

  // All'inizio e dopo ogni vita persa: campo vuoto, barra a zero, doppio graffio e la propria mossa di Difesa (mossa).
  // La mossa si sceglie prima di cominciare e non si perde mai: la cambia solo il gomitolo d'argento.
  function preparaPanico(st) {
    Object.assign(st.panico, { barra: 0, visti: st.colpi, attesa: 0, ozio: 0, attesi: speciali(st), incubo: null, sveglio: false, avanzate: 0, fretta: 1 }); // incubo = secondi da quando è cominciato, sveglio = è finito
    comincia(st);
    st.panico.prossimo = taglia(st, caso(st.panico)); st.caselle.graffio = 'doppio'; st.caselle.difesa = st.panico.mossa;
  }
  function comincia(st) { if (st.livello === PANICO.livelli - 1) Object.assign(st.panico, { incubo: 0, attesa: 0, barra: PANICO.scoppi }); }
  const speciali = (st) => SPECIALI.filter((s) => (st.livello + 1) % s.ogni === 0).map((s) => s.giro); // ai livelli 10, 20, 30… e 15, 30, 45…
  const peso = (st) => st.gomitoli.reduce((s, g) => s + (g.giro ? 0 : PESO[g.t]), 0);

  // Il gomitolo scende dal soffitto appeso a un filo, poi si stacca (arriva, in gomitoli.js).
  function cala(st, t, giro = null) {
    const p = st.panico, r = GOMITOLI[t].r, g = gomitolo(t, r + 8 + caso(p) * (CAMPO.w - 2 * r - 16), -r, caso(p) < 0.5 ? -1 : 1);
    if (giro) { const da = Math.floor(caso(p) * giro.length); g.giro = [...giro.slice(da), ...giro.slice(0, da)]; } // comincia da una figura a caso: spesso lo si colpisce prima che rimbalzi
    g.arriva = true; st.gomitoli.push(g);
  }

  function sali(st) {
    st.livello++; evento(st, 'livelloSu', { livello: st.livello });
    st.panico.attesi = [...st.panico.attesi, ...speciali(st)];
    if (st.livello % PANICO.stanza === 0) { st.segni = []; evento(st, 'stanza', { stanza: scenario(st).stanza }); } // si continua a giocare: la stanza sfuma nell'altra
    comincia(st);
  }

  function muoviPanico(st, dt) {
    const p = st.panico, nuovi = st.colpi - p.visti, fermo = effetto(st, 'focus');
    p.visti = st.colpi;
    if (inIncubo(st)) { if (!fermo) grandina(st, dt); return; } // qui gli scoppi non accorciano la ricarica: con la Pancia si resisterebbe per sempre
    if (nuovi && st.gatto.ricarica > 0) st.gatto.ricarica = Math.max(1e-6, st.gatto.ricarica - PANICO.ricarica * nuovi); // mai zero: a finirla è muoviGatto, che avvisa
    p.barra += nuovi; p.ozio = nuovi ? 0 : fermo ? p.ozio : p.ozio + dt;
    while (!inIncubo(st) && p.barra >= PANICO.scoppi) { p.barra -= PANICO.scoppi; sali(st); }
    if (fermo || inIncubo(st)) return;
    // Gli speciali calano uno per volta, e dello stesso tipo ce n'è al massimo uno in campo.
    const pronto = p.attesi.findIndex((giro) => !st.gomitoli.some((g) => g.giro && (g.arriva || giro.includes(g.giro[0]))));
    if (pronto >= 0) { cala(st, 'M', p.attesi[pronto]); p.attesi = p.attesi.filter((_, i) => i !== pronto); }
    p.attesa -= dt; if (!st.gomitoli.length) p.attesa = Math.min(p.attesa, 0.25);
    if (p.attesa > 0 || peso(st) + PESO[p.prossimo] > Math.max(PESO[p.prossimo], limite(st) * (1 + OZIO.limite * ozio(st)))) return;
    cala(st, p.prossimo); p.prossimo = taglia(st, caso(p)); p.attesa = intervallo(st) * (1 - OZIO.fretta * ozio(st));
  }

  // Uno speciale non si divide: dà subito quello che mostra. Qui le forbici non riducono i gomitoli a XS, li fanno sparire tutti.
  function apriSpeciale(st, g) {
    const via = (x, punti) => { st.colpi++; evento(st, 'scoppio', { x: x.x, y: x.y, t: x.t, punti }); guadagna(st, punti); };
    st.gomitoli.splice(st.gomitoli.indexOf(g), 1); via(g, PANICO.premio);
    if (OGGETTI[g.giro[0]].casella === 'difesa') st.panico.mossa = g.giro[0];
    if (g.giro[0] !== 'forbici') { raccogli(st, g.giro[0]); if (g.giro[0] === 'focus') Object.assign(effetto(st, 'focus'), { resto: PANICO.focus, pieno: PANICO.focus }); return; }
    for (const x of st.gomitoli.splice(0)) { st.lanci++; via(x, PUNTI[x.t]); }
    evento(st, 'raccolto', { oggetto: 'forbici', x: st.gatto.x });
  }

  Object.assign(L, { PANICO, PESO, INCUBO, inIncubo, valanga, velocitaPanico, preparaPanico, muoviPanico, apriSpeciale });
})(globalThis.Logica = globalThis.Logica || {});
