/* Peng: lo svolgimento della partita: vite, livelli, che cosa succede a ogni passo. */
(function (L) {
  'use strict';
  const { LIVELLI, PARTI, scenario, OGGETTI, CAMPO, GATTO, ANTA, FASI, PANCIA, STATISTICHE, pieno, gomitolo, posaOggetti, lasciaScelti, fase, rompiScatola, evento, filtraGraffi, velocitaGatto,
    limita, muoviOggetti, muoviGatto, bloccato, spara, accorcia, taglia, ritmo, muoviAnte, muoviCeste, muoviCartelli, muoviSemaforo, muoviTreno, muoviTappeti, muoviGraffio, muoviVento, muoviGomitolo, muoviCuscini,
    muoviBucato, aspirato, respingi, toccaFilo, scoppia, toccaZampe, muoviRobot, finiti, toccaGatto, fermi, alMassimo, guadagna,
    preparaParco, muoviParco, bonusLivello, velocitaPanico, preparaPanico, muoviPanico, apriSpeciale, inIncubo, valanga, INCUBO, PANICO,
    eFinale, preparaRete, presa, daSotto, strappa, colpita, muoviRete, salta, avvista, fugge, preparaCoda, muoviCoda } = L;

  const VITE_INIZIALI = 3;
  // Fuori casa c'è l'accalappiagatti: dal livello 23 si hanno 60 secondi, poi si perde una vita. allarme = quando il conto si fa sentire.
  const CATTURA = { da: 22, tempo: 60, allarme: 10 };

  // Si può cominciare anche dal primo livello di una stanza: da zero, come dal primo.
  // Nel finale no: ci si arriva solo dalla stanza prima.
  const inizioStanza = (n) => { const { stanza } = LIVELLI[LIVELLI[n].finale ? n - 1 : n]; return LIVELLI.findIndex((l) => l.stanza === stanza); };

  function nuovaPartita(da = 0, panico = null) {
    const st = {
      livello: 0, vite: VITE_INIZIALI,
      gradi: { gatto: 0, graffio: 0, durata: 0 },
      caselle: { graffio: null, difesa: null },
      tempi: [],                   // focus ed erba attivi, in ordine di raccolta: { tipo, resto, pieno }
      scatola: false,              // addosso o no: si vede dal gatto, non dalle caselle
      vitaCaduta: false, invulnerabile: false,
      mondo: 0,                    // orologio dei gomitoli e delle stanze: rallenta con l'erba gatta, si ferma con il focus
      tempoTotale: 0, lanci: 0, colpi: 0, morti: 0,
      punti: 0, viteExtra: 0,      // viteExtra = quante ne hanno già date i punti
      intatto: true,               // in questo livello il gatto non è mai stato toccato
      prova: false,                // partita aiutata dal menu di prova: non vale per il record
      panico,                      // null, tranne in Panico (panico.js)
      eventi: [],
    };
    caricaLivello(st, da);
    return st;
  }

  // seme = da che cosa dipendono gli arrivi: lo stesso seme, gli stessi gomitoli
  const nuovoPanico = (seme, mossa = 'scatto') => nuovaPartita(0, { seme, mossa }); // mossa = la Difesa scelta

  function caricaLivello(st, n) {
    if (n !== st.livello) { st.vitaCaduta = false; st.intatto = true; }
    st.tempoLivello = 0;
    st.livello = n;
    st.cattura = !st.panico && n >= CATTURA.da && !eFinale(st) ? CATTURA.tempo : null; // secondi che restano; null = qui non c'è. Nel finale la rete c'è già
    st.avviso = st.cattura !== null && !st.avvisato; if (st.avviso) st.avvisato = true; // la prima volta lo si dice, in mezzo al campo
    st.catturato = st.inCasa = false; // inCasa: ripreso alla fine della prima parte e riportato in cucina
    const l = scenario(st);
    st.gomitoli = l.gomitoli.map(([t, x, y, v, dentro]) => Object.assign(gomitolo(t, x, y, v), { dentro: dentro || null }));
    st.piattaforme = l.piattaforme.map((p) => ({ ...p }));
    for (const [x, y, oggetto] of l.nascosti || []) { const q = st.piattaforme.find((p) => x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h); q.nascosto = [...(q.nascosto || []), oggetto]; }
    // I gruppi di pezzi con un fondale dietro: resta anche dopo che si sono rotti tutti.
    st.fondi = [...new Set(st.piattaforme.map((p) => p.dentro).filter(Boolean))].map((dentro) => { const { aspetto, corsa } = st.piattaforme.find((p) => p.dentro === dentro); return { dentro, aspetto, corsa: corsa || 0 }; });
    st.cavi = [...new Set(st.piattaforme.filter((p) => p.v).map((p) => p.y))]; // a che altezza scorrono i cartelli: il cavo resta anche dopo che si sono rotti tutti
    st.oblo = (l.oblo || []).map(([x, y]) => ({ x, y, fermo: 0 }));
    st.pozze = (l.pozze || []).map(([x, w]) => ({ x, w }));
    st.letti = (l.letti || []).map(([x, w]) => ({ x, w, colpo: 0, dove: 0, peso: 0 }));
    st.robot = l.robot ? { x: l.robot, dir: l.robot < CAMPO.w / 2 ? 1 : -1, base: l.robot, tipo: null, gusto: 0 } : null; // tipo e gusto: l'oggetto che sta mangiando
    st.vento = l.vento ? { forza: l.vento, dir: 1, t: 0, soffio: 0, giro: 0, vel: 0 } : null; // t = a che punto è il ciclo; soffio = da 0 a 1; giro e vel = la girandola
    st.semaforo = st.piattaforme.some((p) => p.aspetto === 'semaforo') ? { luce: 'verde', t: 0 } : null; // t = secondi che restano di rosso o di giallo
    st.treno = l.treno ? { fase: 'via', t: l.treno, topi: [], seme: Math.floor(Math.random() * 2 ** 31) } : null; // treno = secondi già passati: il primo arriva prima degli altri. seme: da lì vengono i topolini
    st.tappeti = (l.tappeti || []).map(([x, w, v]) => ({ x, w, v, giro: 0 }));
    preparaParco(st);
    st.corda = 0;                  // secondi di corsa delle ceste appese
    st.cuscini = [];               // cuscini che stanno cadendo
    st.bucato = [];                // gomitoli in viaggio fra due oblò: nessuno li può toccare
    st.graffi = [];
    st.segni = [];                 // graffi finiti: restano sul muro, solo per bellezza
    st.oggetti = [];
    for (const [x, y, oggetto] of l.sparsi || []) lasciaScelti(st, [oggetto], x, y);
    // Di livello in livello passa solo la Difesa, la mossa speciale: il resto si ritrova giocando.
    posaOggetti(st);
    st.gatto = { x: l.gatto || CAMPO.w / 2, vx: 0, scivola: false, dir: 1, moto: 0, passo: 0, sparo: 0, protetto: 0, scatto: 0, ricarica: 0, ricaricaPiena: 1, riparo: false, pancia: 0, soffio: 0 };
    st.attesaSparo = 0;
    preparaRete(st);               // solo nel finale, che si comincia con lo scatto felino
    st.taglio = null;              // forbici al lavoro: secondi che mancano al prossimo taglio
    if (st.panico) preparaPanico(st);
    fase(st, 'pronti');
    segna(st, () => fotografa(st));
  }

  // Da dove si riprende una partita interrotta: sempre dall'inizio del livello, con quello che si aveva allora, o dalla scelta del
  // miglioramento se era finito. Le vite perse nel frattempo restano perse. La pagina salva st.tappa ogni volta che cambia.
  // Panico non si riprende: lasciandolo, la partita finisce.
  function segna(st, foto) { st.tappa = st.panico ? null : foto(); }
  const CONTI = ['punti', 'viteExtra', 'vitaCaduta', 'intatto', 'prova', 'tempoTotale', 'lanci', 'colpi', 'morti'];
  function fotografa(st, scelta = false) {
    return { livello: st.livello, vite: st.vite, gradi: { ...st.gradi }, caselle: { difesa: st.caselle.difesa }, scelta, conti: Object.fromEntries(CONTI.map((k) => [k, st[k]])) };
  }
  const finita = (st) => nuovaPartita(inizioStanza(st.livello)).tappa; // perse tutte le vite: dall'inizio della stanza, da zero

  // Restituisce null se i dati non vanno bene. Quello che manca o che in questa versione non esiste più resta come in una partita nuova.
  function riprendi(tappa) {
    const { livello, vite, gradi, caselle, scelta, conti } = tappa || {};
    if (!Number.isInteger(livello) || !LIVELLI[livello] || !Number.isInteger(vite) || vite < 1) return null;
    const st = nuovaPartita(livello), numero = (n) => Number.isFinite(n) && n >= 0;
    for (const k in st.gradi) if (gradi && numero(gradi[k])) st.gradi[k] = Math.min(STATISTICHE[k].massimo, Math.floor(gradi[k]));
    for (const k of CONTI) if (conti && typeof conti[k] === typeof st[k] && (typeof st[k] === 'boolean' || numero(conti[k]))) st[k] = conti[k];
    const difesa = caselle && caselle.difesa, finito = !!scelta && livello < LIVELLI.length - 1;
    if (OGGETTI[difesa] && OGGETTI[difesa].casella === 'difesa') st.caselle.difesa = difesa;
    st.vite = vite;
    if (finito) { st.gomitoli = []; st.oggetti = []; if (ripreso(st)) riportaACasa(st); aScelta(st); }
    st.tappa = fotografa(st, st.fase === 'scelta');
    return st;
  }

  // Fra la prima parte e la seconda: in cortile cala la rete, buio, e Peng si ritrova in cucina. Non costa vite. buio = quando si cambia stanza.
  const RIPRESA = { buio: 2.3, salta: 0.8 };
  const ripreso = (st) => !st.panico && st.livello === PARTI[1].da - 1;
  function riportaACasa(st) {
    for (const k of ['gomitoli', 'piattaforme', 'fondi', 'cavi', 'graffi', 'segni', 'oggetti', 'cuscini', 'bucato', 'oblo', 'pozze', 'letti', 'tappeti']) st[k] = [];
    st.robot = st.vento = st.treno = st.semaforo = null; st.inCasa = true;
    Object.assign(st.gatto, { x: CAMPO.w / 2, vx: 0, dir: 1, moto: 0, passo: 0, sparo: 0 });
  }
  // Il titolo della parte, prima di «Pronti…»: solo nel livello con cui comincia, e non di nuovo riprovandolo. Lo chiede la pagina: le regole e le prove non ne hanno bisogno.
  function annuncia(st) {
    if (st.panico || st.fase !== 'pronti') return;
    if (st.rete && !st.avvistata) { st.avvistata = true; fase(st, 'avvista'); return; } // allo stesso modo, nel finale il gatto vede la rete solo la prima volta
    const parte = PARTI.findIndex((p) => p.da === st.livello); if (st.parte === parte) return;
    st.parte = parte; if (parte >= 0) { fase(st, 'parte'); evento(st, 'parte'); }
  }

  function colpisciGatto(st) {
    const k = st.gatto;
    st.intatto = false;
    if (st.scatola) {
      rompiScatola(st);
      k.protetto = 1.5;
      k.riparo = true;
      return;
    }
    perdeVita(st, 'colpito');
  }
  function perdeVita(st, come) {
    if (!inIncubo(st)) st.vite--; // l'incubo finisce alla prima, senza costare una vita
    st.morti++;
    posaOggetti(st); if (!st.panico) st.caselle.difesa = null; // le statistiche restano
    evento(st, come, { x: st.gatto.x });
    fase(st, 'colpito');
    segna(st, () => (st.vite > 0 ? fotografa(st) : finita(st)));
  }

  // Il conto segue il tempo della stanza: lento con l'erba gatta, fermo con il focus. Né scatola né Difesa salvano: parano i gomitoli, non il tempo.
  function scadeCattura(st, dt) {
    const prima = Math.ceil(st.cattura); st.cattura = Math.max(0, st.cattura - dt); const resta = Math.ceil(st.cattura);
    if (!st.cattura && !st.invulnerabile) { st.intatto = false; st.catturato = true; perdeVita(st, 'catturato'); }
    else if (resta < prima && resta > 0 && resta <= CATTURA.allarme) evento(st, 'ticchettio', { resta });
  }

  // La fine di Panico: era tutto un incubo. Camera da letto, niente gomitoli, il gatto sul letto con il pelo dritto.
  function risveglia(st) {
    const vuoti = ['gomitoli', 'piattaforme', 'graffi', 'segni', 'oggetti', 'tempi'];
    for (const k of vuoti) st[k] = [];
    // Le vite avanzate diventano punti. Senza passare da guadagna: altre vite extra adesso non servirebbero più.
    const avanzate = st.vite, premio = avanzate * PANICO.vita; st.punti += premio; st.vite = 0;
    Object.assign(st.panico, { sveglio: true, avanzate }); st.letti = scenario(st).letti.map(([x, w]) => ({ x, w, colpo: 0, dove: 0, peso: 0 }));
    Object.assign(st.gatto, { x: CAMPO.w / 2, vx: 0, dir: 1, moto: 0, passo: 0, sparo: 0, scatto: 0, pancia: 0, soffio: 0 });
    evento(st, 'risveglio', { vite: avanzate, premio }); fase(st, 'risveglio');
  }

  // La rete è a pezzi: il gatto scappa (finale.js), e quando non si vede più c'è la scena in cui è libero. Le vite avanzate diventano punti, come in Panico.
  function rompeLaRete(st) {
    const k = st.gatto, bonus = bonusLivello(st); filtraGraffi(st, () => false); posaOggetti(st); st.caselle.difesa = null; st.oggetti = []; st.attesaSparo = 0;
    Object.assign(k, { vx: 0, scivola: false, moto: 0, passo: 0, sparo: 0, protetto: 0, scatto: 0, riparo: false, pancia: 0, soffio: 0 });
    evento(st, 'reteRotta', { x: st.rete.x, y: st.rete.y, bonus }); guadagna(st, bonus.veloce + bonus.intatto); fase(st, 'fuga');
  }
  function eLibero(st) {
    const premio = st.vite * PANICO.vita; st.avanzate = st.vite; st.punti += premio; st.vite = 0;
    evento(st, 'libero', { vite: st.avanzate, premio }); fase(st, 'libero'); st.coda = preparaCoda(); segna(st, () => nuovaPartita().tappa);
  }

  // Livello finito: gli effetti si spengono e la stanza si ferma. Resta solo la Difesa, da portare al livello dopo.
  function concludi(st) {
    const k = st.gatto, bonus = bonusLivello(st);
    filtraGraffi(st, () => false);
    evento(st, 'ripulito', { x: k.x, scatola: st.scatola, bonus });
    guadagna(st, bonus.veloce + bonus.intatto);
    posaOggetti(st); if (st.semaforo) st.semaforo = { luce: 'verde', t: 0 };
    Object.assign(k, { vx: 0, scivola: false, moto: 0, passo: 0, sparo: 0, protetto: 0, scatto: 0, riparo: false, pancia: 0, soffio: 0 });
    st.attesaSparo = 0;
    fase(st, 'ripulito');
    if (st.livello < LIVELLI.length - 1) segna(st, () => fotografa(st, true));
  }

  // Il gatto festeggia e intanto lo si può muovere, anche per raccogliere quello che è rimasto. Niente graffi né Difesa.
  function festeggia(st, comandi, dt) {
    const k = st.gatto, da = k.x, v = velocitaGatto(st) * (comandi.piano ? GATTO.piano : 1);
    for (const p of st.piattaforme) if (p.aspetto === 'anta') { p.chiusa = true; p.conto = ANTA.turno; p.apertura = Math.max(0, p.apertura - dt / ANTA.giro); }
    if (comandi.dir) k.dir = comandi.dir;
    k.x = limita(k.x + comandi.dir * v * dt, GATTO.mezzo + 6, CAMPO.w - GATTO.mezzo - 6);
    k.moto = k.x === da ? 0 : 1;
    k.passo = k.moto ? k.passo + v * dt * 0.075 : 0;
    muoviOggetti(st, dt);
  }

  function passo(st, comandi, dt) {
    st.tFase += dt;
    const via = comandi.fuoco && st.tFase > RIPRESA.salta; // titolo e scena si possono saltare graffiando
    if (st.fase === 'avvista') { avvista(st, comandi, dt); return; }
    if (st.fase === 'fuga') { if (fugge(st, dt)) eLibero(st); return; }
    if (st.fase === 'libero') { if (muoviCoda(st, comandi, dt)) fase(st, 'vittoria'); return; }
    if (st.fase === 'furgone') { if (salta(st, comandi) || st.tFase >= FASI.furgone) fase(st, 'finita'); return; }
    if (st.fase === 'parte') { if (via || st.tFase >= FASI.parte) fase(st, 'pronti'); return; }
    if (st.fase === 'ripresa') {
      if (!st.inCasa && (via || st.tFase >= RIPRESA.buio)) { riportaACasa(st); evento(st, 'aCasa'); }
      if (via || st.tFase >= FASI.ripresa) aScelta(st);
      return;
    }
    if (st.fase === 'pronti') {
      if (st.tFase >= FASI.pronti) fase(st, 'gioco');
      return;
    }
    if (st.fase === 'colpito') {
      if (inIncubo(st)) { if (st.tFase < INCUBO.durata) valanga(st, dt); else risveglia(st); return; }
      if (st.tFase < (st.catturato ? FASI.cattura : FASI.colpito)) return;
      if (st.vite > 0) caricaLivello(st, st.livello);
      else if (st.rete) { fase(st, 'furgone'); evento(st, 'furgone'); } // il finale in cui Peng viene portato via
      else fase(st, 'finita');
      return;
    }
    if (st.fase === 'risveglio') { if (st.tFase >= FASI.risveglio) fase(st, 'vittoria'); return; }
    if (st.fase === 'ripulito') {
      festeggia(st, comandi, dt);
      if (st.tFase >= FASI.ripulito) {
        const ultimo = st.livello === LIVELLI.length - 1; segna(st, () => (ultimo ? nuovaPartita().tappa : fotografa(st, true))); // con quello che si è raccolto festeggiando
        if (ultimo) fase(st, 'vittoria'); else if (ripreso(st)) { fase(st, 'ripresa'); evento(st, 'ripreso'); } else aScelta(st);
      }
      return;
    }
    if (st.fase !== 'gioco') return;

    st.tempoTotale += dt;
    st.tempoLivello += dt;
    st.tempi = st.tempi.filter((e) => {
      if ((e.resto -= dt) > 0) return true;
      evento(st, 'tempoFinito');
      return false;
    });
    if (presa(st)) comandi = daSotto(st, comandi);
    muoviGatto(st, comandi, dt);

    // Un tocco dato poco prima che il graffio sia libero vale comunque.
    const fuoco = comandi.fuoco && !bloccato(st.gatto);
    st.attesaSparo = fuoco ? 0.12 : Math.max(0, st.attesaSparo - dt);
    if (st.attesaSparo > 0 && !bloccato(st.gatto) && spara(st)) st.attesaSparo = 0;
    else if (fuoco) accorcia(st);

    const dtg = dt * ritmo(st) * (st.panico ? velocitaPanico(st) : 1);
    st.mondo += dtg;
    if (st.semaforo) muoviSemaforo(st, dt, dtg);
    if (dtg > 0) { muoviAnte(st, dtg); muoviCeste(st, dtg); muoviCartelli(st, dtg); if (st.treno) muoviTreno(st, dtg); if (st.tappeti.length) muoviTappeti(st, dtg); muoviParco(st, dtg); } // il tempo rallentato o fermo vale anche per la stanza
    filtraGraffi(st, (a) => muoviGraffio(st, a, dt));
    for (const l of st.letti) l.colpo = Math.max(0, l.colpo - dtg);
    if (dtg > 0 && st.vento) muoviVento(st, dtg);
    if (dtg > 0) for (const g of st.gomitoli) muoviGomitolo(st, g, dtg);
    if (st.cuscini.length) muoviCuscini(st, dtg);
    if (dtg > 0 && st.oblo.length) { muoviBucato(st, dtg); st.gomitoli = st.gomitoli.filter((g) => !aspirato(st, g)); }
    for (const g of st.gomitoli) {
      g.paura = Math.max(0, g.paura - dt);
      g.scampo = Math.max(0, g.scampo - (dtg > 0 ? dtg : dt * PANCIA.scampo / PANCIA.scampoFermo));
    }
    if (st.gatto.soffio > 0) respingi(st, dt);

    if (st.rete) {
      filtraGraffi(st, (a) => { if (!colpita(st.rete, a)) return true; strappa(st, a.x, a.y, 1); return false; });
      const esito = muoviRete(st, dtg, dt); if (esito === 'rotta') { rompeLaRete(st); return; }
      if (esito === 'persa') { st.catturato = true; st.intatto = false; perdeVita(st, 'persa'); return; }
    }
    filtraGraffi(st, (a) => {
      const g = st.gomitoli.find((x) => toccaFilo(x, a));
      if (!g) return true;
      if (g.giro) apriSpeciale(st, g); else scoppia(st, g, a.tipo === 'tiragraffi');
      return false;
    });
    if (st.gatto.pancia > 0) for (const g of st.gomitoli.filter((x) => x.scampo <= 0 && toccaZampe(st, x))) {
      if (!st.gomitoli.includes(g)) continue; // spariti con le forbici di uno speciale colpito prima
      st.lanci++; // così la precisione a fine partita resta onesta
      if (g.giro) apriSpeciale(st, g); else scoppia(st, g, false);
    }
    if (st.taglio !== null && (st.taglio -= dt) <= 0) taglia(st);
    muoviOggetti(st, dt);
    if (st.robot && dtg > 0) muoviRobot(st, dtg);

    if (st.panico) muoviPanico(st, dt);
    if (!st.panico && !st.rete && finiti(st)) {
      concludi(st);
      return;
    }
    if (st.cattura !== null) { scadeCattura(st, dtg); if (st.fase !== 'gioco') return; }
    const k = st.gatto;
    const toccato = st.gomitoli.some((g) => toccaGatto(st, g));
    // Con il focus o il semaforo rosso i gomitoli fermi si attraversano. Se il tempo riparte mentre il gatto è
    // dentro un gomitolo, resta al sicuro finché non si separano.
    if (toccato && fermi(st)) k.riparo = true;
    // Lo stesso vale quando si perde la scatola: la protezione non scade a contatto.
    if (k.riparo && k.protetto <= 0 && !toccato) k.riparo = false;
    if (toccato && !st.invulnerabile && !k.riparo && !bloccato(k) && k.scatto <= 0 && k.protetto <= 0) colpisciGatto(st);
  }

  // Quando non c'è più niente da migliorare si passa al livello dopo senza scegliere.
  function aScelta(st) { if (alMassimo(st)) caricaLivello(st, st.livello + 1); else fase(st, 'scelta'); }
  function scegli(st, stat) {
    if (st.fase !== 'scelta' || !(stat in st.gradi) || pieno(st.gradi, stat)) return false;
    st.gradi[stat]++; caricaLivello(st, st.livello + 1);
    return true;
  }

  Object.assign(L, { CATTURA, RIPRESA, annuncia, VITE_INIZIALI, inizioStanza, nuovaPartita, nuovoPanico, riprendi, caricaLivello, passo, scegli });
})(globalThis.Logica = globalThis.Logica || {});
