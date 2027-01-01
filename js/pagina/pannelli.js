/* Peng: titolo, pausa, impostazioni, scelta dei miglioramenti, fine partita, menu di prova. */
(function (L, D, S, P) {
  'use strict';
  const { CAMPO, LIVELLI, PANICO, STANZE, OGGETTI, STATISTICHE, GRADO_MAX, VITE_INIZIALI } = L;
  const { $, app, velo, pannello, PUBBLICA, inGioco, comandi, lasciaLeva, misura, schermoPossibile, nomeSchermo, schermoIntero, pulisciEffetti, icona, aggiornaStato,
    salvaRecord, salvaPartita, nuovaSfida, eRecord, cifra, quanteVite, testoRecord, guida, avviaGuida, cambiaLezione, foglio, avviaMappa, scegliZona, apriTutte, zonaScelta, aggiungiGomitoli, giocaIlComputer, cambiaGiocatore } = P;

  let tornaA = 'titolo';       // da dove si è aperto un pannello che ha «Indietro»: titolo, pausa o fine partita
  let apertoA = 0;             // quando si è aperto il pannello
  let uscita = false;          // la conferma riguarda l'uscita da Panico, non il ricominciare
  let sospesa = null;          // la partita normale, messa da parte mentre si gioca a Panico
  let daCadere = [];           // oggetti scelti nel menu di prova: cadono quando si chiude

  const durata = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const dati = () => `<div class="dati"><div><b>${P.stato.livello + 1}</b>livello</div><div><b>${durata(P.stato.tempoTotale)}</b>tempo di gioco</div><div><b>${P.stato.lanci ? Math.round(100 * Math.min(1, P.stato.colpi / P.stato.lanci)) : 0}%</b>graffi a segno</div></div>`;
  const punteggio = () => `<div class="punteggio"><b>${cifra(P.stato.punti)}</b> punti<strong>${eRecord() ? 'Nuovo record!' : P.stato.prova ? 'Partita di prova: non vale per il record' : testoRecord()}</strong></div>`;
  // Dalla prima stanza i due modi di ricominciare sono lo stesso: ne basta uno.
  const ricomincia = (da) => (da ? `<button class="forte" data-f="nuova" data-v="${da}">Riparti dal livello ${da + 1}</button><div class="fila voci"><button data-f="nuova">Ricomincia da capo</button><button data-f="menu">Menu principale</button></div>`
    : '<div class="fila"><button class="forte" data-f="nuova">Ricomincia</button><button data-f="menu">Menu principale</button></div>');
  const avanzate = (n) => (n ? `<p><b>${quanteVite(n)}: +${cifra(n * PANICO.vita)} punti</b></p>` : '');
  const secondi = (mossa) => String(mossa.ricarica).replace('.', ',') + ' s';
  const gettoni = (...tipi) => tipi.map((t) => `<canvas width="96" height="96" data-i="${t}"></canvas>`).join('');
  // Le mosse di Gattastrofe: che cosa fanno e in quanti secondi si ricaricano.
  const MOSSE = [['scatto', 'Attraversi i gomitoli', `ogni ${secondi(L.SCATTO)}`], ['pancia', 'Graffi chi si avvicina', `ogni ${secondi(L.PANCIA)}`], ['soffio', 'Respingi i gomitoli', `ogni ${L.SOFFIO.ricarica}+ s`]];
  const PANNELLI = {
    guida, mappa: foglio,
    panico: () => `<h2>${PANICO.nome}</h2><p>Gomitoli senza fine, fino al livello ${PANICO.livelli}.${testoRecord('panico') ? ` <b class="intero">${testoRecord('panico')}</b>` : ''}</p>
      <h3>Scegli la tua mossa</h3><div class="scelte mosse">${MOSSE.map(([k, testo, ricarica]) => `<button data-f="iniziaPanico" data-v="${k}"><canvas width="104" height="104" data-i="${k}"></canvas><b>${OGGETTI[k].nome}</b><span>${testo}</span><strong>${ricarica}</strong></button>`).join('')}</div>
      <p>Resta anche se perdi una vita, e ogni scoppio la ricarica prima.</p>
      <div class="speciali"><b>Ogni 10 livelli</b><span>${gettoni('focus', 'forbici')}</span><i>ferma tutto o svuota il campo</i><b>Ogni 15 livelli</b><span>${gettoni('scatto', 'pancia', 'soffio')}</span><i>cambia la tua mossa</i></div>
      <button data-f="indietro">Indietro</button>`,
    pausa: () => `<h2>Pausa</h2><p>Livello ${P.stato.livello + 1}, ${P.stato.panico ? PANICO.nome : STANZE[LIVELLI[P.stato.livello].stanza].nome.toLowerCase()}. Prossima vita a ${cifra(L.sogliaVita(P.stato.viteExtra))} punti.</p><button class="forte" data-f="chiudi">Riprendi</button>
      <div class="fila voci"><button data-f="impostazioni">Impostazioni</button>${schermoPossibile() ? `<button data-f="schermo">${nomeSchermo()}</button>` : ''}${PUBBLICA ? '' : '<button data-f="prova">Menu di prova</button>'}</div>
      <div class="fila voci"><button data-f="conferma">Ricomincia da capo</button><button data-f="${P.stato.panico ? 'conferma' : 'menu'}" data-v="menu">Menu principale</button></div>`,
    conferma: () => `<h2>${uscita ? `Uscire da ${PANICO.nome}?` : 'Ricominciare da capo?'}</h2><p>Perdi la partita in corso: livello ${livelloMostrato()}, ${cifra(P.stato.punti)} punti. Il record resta.</p><div class="fila"><button class="forte" data-f="indietro">Annulla</button>${uscita ? '<button data-f="menu">Esci</button>' : '<button data-f="nuova">Ricomincia da capo</button>'}</div>`,
    impostazioni: () => `<h2>Impostazioni</h2><div class="voce"><span id="voceAudio">Audio</span><div class="fila" role="group" aria-labelledby="voceAudio">${['Spento', 'Basso', 'Medio', 'Alto'].map((n, i) => `<button data-f="volume" data-v="${i}" aria-pressed="${S.volume() === i}">${n}</button>`).join('')}</div></div>
      <button class="forte" data-f="indietro">Indietro</button>`,
    finita: () => `<h2>Fine partita</h2>${punteggio()}${dati()}${ricomincia(P.stato.panico ? 0 : L.inizioStanza(P.stato.livello))}`,
    vittoria: () => `${P.stato.panico ? `<h2>Era solo un incubo!</h2><p>Nessun gomitolo in vista: il gatto si è svegliato di soprassalto nel suo letto.</p>${avanzate(P.stato.panico.avanzate)}` : '<h2>Peng è libero!</h2><p>La rete è a brandelli e davanti a lui c’è solo la strada. Grazie per averlo aiutato!</p>' + avanzate(P.stato.avanzate)}${punteggio()}${dati()}<div class="fila"><button class="forte" data-f="nuova">Gioca ancora</button><button data-f="menu">Menu principale</button></div>`,
    scelta: () => `<h2>Livello ${P.stato.livello + 1} superato</h2><p>${L.alMassimo(P.stato) ? 'Hai già tutti i miglioramenti.' : 'Scegli un miglioramento: resta fino a fine partita.'}</p>${L.alMassimo(P.stato) ? '<button class="forte" data-f="scegli">Avanti</button>' : scelte()}`,
    prova: () => (P.stato.panico ? provaPanico() : `<h2>Menu di prova</h2><div class="prova">
      <div><h3>Fai cadere un oggetto</h3><div class="fila">${Object.entries(OGGETTI).map(([k, o]) => `<button data-f="cade" data-v="${k}" title="${o.testo}" aria-pressed="${daCadere.includes(k)}"><canvas width="64" height="64" data-i="${k}"></canvas>${o.nome}</button>`).join('')}</div></div>
      <div><h3>Vai al livello</h3><div class="fila">${STANZE.map((s, n) => (!LIVELLI.some((l) => l.stanza === n) ? '' : `<div class="gruppo"><span>${s.nome}</span>${LIVELLI.map((l, i) => (l.stanza === n ? `<button class="testo" data-f="livello" data-v="${i}" aria-label="Livello ${i + 1}, ${s.nome}" aria-pressed="${i === P.stato.livello}">${i + 1}</button>` : '')).join('')}</div>`)).join('')}</div></div>
      <div><h3>Altro</h3><div class="fila"><button class="testo" data-f="xl">Aggiungi un gomitolo XL</button>${P.stato.rete ? RETE : ''}${COMPUTER()}${CARICO}<button class="testo" data-f="invulnerabile" aria-pressed="${P.stato.invulnerabile}">Gatto invulnerabile</button>${Object.entries(STATISTICHE).map(([k, s]) => `<button class="testo" data-f="grado" data-v="${k}">${s.nome} ${P.stato.gradi[k]}/${GRADO_MAX}</button>`).join('')}</div></div>
      </div><button class="forte" data-f="chiudi">Torna al gioco</button>`),
  };
  const RETE = '<button class="testo" data-f="rete" data-v="meta">Rete quasi a metà</button><button class="testo" data-f="rete" data-v="fine">Rete quasi rotta</button>';
  const CARICO = '<button class="testo" data-f="carico">+25 gomitoli e conta i fotogrammi</button>';
  const COMPUTER = () => `<button class="testo" data-f="computer" aria-pressed="${giocaIlComputer()}">Guarda giocare il computer</button>`;
  const provaPanico = () => `<h2>Menu di prova</h2><div class="prova"><div><h3>Vai al livello</h3><div class="fila">${[1, 10, 15, 20, 30, 40, 50, 60, 70, 80, 90, PANICO.livelli].map((n) => `<button class="testo" data-f="livello" data-v="${n - 1}">${n}</button>`).join('')}</div></div>
    <div><h3>Altro</h3><div class="fila"><button class="testo" data-f="speciale" data-v="focus,forbici">Gomitolo d’oro</button><button class="testo" data-f="speciale" data-v="scatto,pancia,soffio">Gomitolo d’argento</button>${COMPUTER()}${CARICO}<button class="testo" data-f="invulnerabile" aria-pressed="${P.stato.invulnerabile}">Gatto invulnerabile</button></div></div></div><button class="forte" data-f="chiudi">Torna al gioco</button>`;
  const scelte = () => `<div class="scelte">${Object.entries(STATISTICHE).map(([k, s]) => `<button data-f="scegli" data-v="${k}" ${P.stato.gradi[k] >= GRADO_MAX ? 'disabled' : ''}><canvas width="104" height="104" data-i="${k}"></canvas><b>${s.nome}</b><span>${s.testo}</span><strong>+${Math.round(s.passo * 100)}%</strong>${gradi(k)}</button>`).join('')}</div>`;
  const gradi = (k) => `<div class="gradi">${Array.from({ length: GRADO_MAX }, (_, i) => `<i class="${i < P.stato.gradi[k] ? 'si' : ''}"></i>`).join('')}</div>`;
  // Riscrive il pannello e rimette il fuoco sul pulsante appena usato, altrimenti con la tastiera si perde il segno.
  function riempi() {
    const a = pannello.contains(document.activeElement) && document.activeElement.dataset;
    pannello.innerHTML = PANNELLI[P.vista](); pannello.querySelectorAll('canvas[data-i]').forEach((t) => icona(t, t.dataset.i));
    const b = a && a.f && pannello.querySelector(`[data-f="${a.f}"]${a.v ? `[data-v="${a.v}"]` : ''}`); if (b) b.focus({ preventScroll: true });
  }
  // I pezzi che volano sono di una scena sola: entrando o uscendo dal menu, dove gioca il computer, si tolgono.
  function cambiaVista(v) { if ((P.vista === 'titolo') !== (v === 'titolo')) pulisciEffetti(); P.vista = v; if (!['impostazioni', 'guida', 'mappa', 'conferma', 'panico'].includes(v)) app.dataset.vista = v; $('titolo').inert = v !== 'titolo'; $('azioni').inert = v !== 'gioco'; $('tasti').inert = v !== 'gioco' && v !== 'ferma'; $('bFerma').setAttribute('aria-pressed', v === 'ferma'); lasciaLeva(); comandi.fuoco = comandi.difesa = false; P.attesa = 0; }
  const ATTESA = 3; // secondi di conto alla rovescia uscendo dalla pausa, per non farsi sorprendere da un gomitolo
  // Pausa e menu di prova si aprono solo giocando.
  // Nel finale non c'è il pannello di fine partita: dopo la scena del furgone si torna al menu, da dove si riparte dalla stanza prima.
  function apri(v) { if (v === 'finita' && P.stato.rete) { salvaRecord(); alMenu(); return; } if ((v === 'prova' && PUBBLICA) || ((v === 'pausa' || v === 'prova') && (!['gioco', 'ferma'].includes(P.vista) || !inGioco()))) return; mostra(v); }
  // Per guardare la scena con calma: si ferma tutto e niente copre il campo. Si riparte con lo stesso pulsante.
  function ferma() { if (!PUBBLICA && (P.vista === 'ferma' || (P.vista === 'gioco' && inGioco()))) cambiaVista(P.vista === 'ferma' ? 'gioco' : 'ferma'); }
  function mostra(v) {
    salvaRecord(); // a ogni pannello, anche in pausa: se poi il telefono chiude il gioco, i punti fatti restano
    cambiaVista(v); riempi(); velo.hidden = false; apertoA = performance.now();
    pannello.setAttribute('aria-label', pannello.querySelector('h2').textContent); pannello.scrollTop = 0;
    const b = pannello.querySelector('.forte'); if (b) b.focus({ preventScroll: true });
  }
  function chiudi() {
    velo.hidden = true; cambiaVista('gioco'); if (document.activeElement) document.activeElement.blur();
    if (P.stato.fase === 'gioco') P.attesa = ATTESA; // un livello che comincia ha già il suo «Pronti…»
    daCadere.forEach((o, i) => L.lasciaOggetto(P.stato, o, P.stato.gatto.x + (i % 2 ? -1 : 1) * (60 + 45 * i) * (aDestra() ? -1 : 1), 30 - i * 26)); daCadere = [];
  }
  function cadeDaProva(tipo) { P.stato.prova = true; L.lasciaOggetto(P.stato, tipo, P.stato.gatto.x + (aDestra() ? -70 : 70), 30); }
  const aDestra = () => P.stato.gatto.x > CAMPO.w / 2;
  // Uscendo dalla pausa il livello ricomincia dall'inizio. Finite le vite si riparte dalla stanza, a gioco finito dal primo livello.
  function alMenu() {
    const { fase, livello, vite, invulnerabile } = P.stato;
    if (P.stato.panico) { P.stato = sospesa || L.nuovaPartita(); sospesa = null; } // la partita normale riprende da dov'era
    else if (!vite || fase === 'vittoria') { P.stato = L.nuovaPartita(fase === 'vittoria' ? 0 : L.inizioStanza(livello)); nuovaSfida(); } // senza vite anche dalla pausa, mentre il gatto cade
    else { P.stato = L.riprendi(P.stato.tappa); if (invulnerabile) P.stato.invulnerabile = P.stato.prova = true; }
    pulisciEffetti(); salvaPartita();
    velo.hidden = true; cambiaVista('titolo'); mostraTitolo(); misura(); aggiornaStato(); $('bGioca').focus({ preventScroll: true });
  }
  const avviata = () => P.stato.livello > 0 || P.stato.tempoTotale > 0 || P.stato.vite !== VITE_INIZIALI || P.stato.fase === 'scelta';
  const livelloMostrato = () => P.stato.livello + (P.stato.fase === 'scelta' ? 2 : 1); // finito un livello, conta quello dopo
  function mostraTitolo() { $('bGioca').textContent = avviata() ? 'Continua dal livello ' + livelloMostrato() : 'Gioca'; $('bNuova').hidden = !avviata(); const r = [testoRecord('storia'), testoRecord('panico', PANICO.nome)].filter(Boolean); $('record').innerHTML = r.map((t) => `<div>${t}</div>`).join(''); $('record').hidden = !r.length; }
  function nuova(da) {
    if (P.stato.panico) { tornaA = P.vista === 'conferma' ? 'pausa' : P.vista; mostra('panico'); return; } // si sceglie di nuovo la mossa
    const inv = P.stato.invulnerabile; P.stato = L.nuovaPartita(+da || 0); P.stato.invulnerabile = P.stato.prova = inv; pulisciEffetti(); nuovaSfida(); chiudi(); misura();
  }

  const seme = () => Math.floor(Math.random() * 2 ** 31);
  function iniziaPanico(mossa) {
    const inv = !!P.stato.panico && P.stato.invulnerabile; if (!P.stato.panico) sospesa = P.stato;
    P.stato = L.nuovoPanico(seme(), mossa); P.stato.invulnerabile = P.stato.prova = inv; pulisciEffetti(); nuovaSfida(); chiudi(); misura();
  }

  const AZIONI = {
    chiudi, nuova, iniziaPanico, menu: alMenu,
    impostazioni: () => { tornaA = P.vista; mostra('impostazioni'); },
    conferma: (v) => { tornaA = P.vista; uscita = v === 'menu'; mostra('conferma'); }, // ricominciare cancella la partita: un tocco sbagliato non deve bastare
    indietro: () => { const b = $({ conferma: 'bNuova', panico: 'bPanico', mappa: 'bMappa' }[P.vista] || 'bImpostazioni'); if (tornaA !== 'titolo') { mostra(tornaA); return; } velo.hidden = true; cambiaVista('titolo'); b.focus({ preventScroll: true }); },
    lezione: (v) => cambiaLezione(+v),
    zona: (v) => scegliZona(+v),
    tutte: apriTutte,
    parti: () => { const { da, raggiunta } = zonaScelta(); nuova(da); if (!raggiunta) { P.stato.prova = true; L.caricaLivello(P.stato, da); } },
    esci: () => { const b = $(istruzioniLette() ? 'bGuida' : 'bGioca'); Memoria.scrivi('istruzioni', '1'); pulisciEffetti(); velo.hidden = true; cambiaVista('titolo'); b.focus({ preventScroll: true }); },
    volume: (v) => { S.imposta(+v); S.suona({ tipo: 'raccolto', oggetto: 'vita' }); mostraAudio(); riempi(); },
    schermo: () => schermoIntero(),
    prova: () => mostra('prova'),
    scegli: (v) => { if (L.scegli(P.stato, v)) chiudi(); },
    // Da qui in poi le azioni del menu di prova: la partita non vale più per il record.
    cade: (v, b) => { P.stato.prova = true; daCadere.push(v); b.setAttribute('aria-pressed', 'true'); },
    livello: (v) => { P.stato.prova = true; if (P.stato.vite <= 0) P.stato.vite = VITE_INIZIALI; L.caricaLivello(P.stato, +v); chiudi(); }, // si può scegliere anche appena persa l'ultima vita
    xl: () => { P.stato.prova = true; P.stato.gomitoli.push(L.gomitolo('XL', aDestra() ? 90 : CAMPO.w - 90, 90, aDestra() ? 1 : -1)); chiudi(); },
    rete: (v) => { P.stato.prova = true; const r = P.stato.rete; r.seconda = v === 'fine'; r.vita = r.seconda ? 1 : L.RETE.vita / 2 + 1; if (r.seconda) { P.stato.caselle.difesa = 'pancia'; P.stato.gatto.ricarica = 0; } chiudi(); },
    carico: () => { aggiungiGomitoli(25); chiudi(); },
    computer: () => { cambiaGiocatore(); chiudi(); },
    speciale: (v) => { P.stato.prova = true; P.stato.panico.attesi.push(v.split(',')); chiudi(); },
    invulnerabile: () => { P.stato.prova = true; P.stato.invulnerabile = !P.stato.invulnerabile; riempi(); },
    grado: (v) => { P.stato.prova = true; P.stato.gradi[v] = (P.stato.gradi[v] + 1) % (GRADO_MAX + 1); riempi(); },
  };
  pannello.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-f]');
    if (!b || performance.now() - apertoA < 400) return; // niente conferme per sbaglio appena si apre
    AZIONI[b.dataset.f](b.dataset.v, b);
  });
  $('bPausa').onclick = () => apri('pausa');
  $('bProva').onclick = () => apri('prova');
  $('bFerma').onclick = (e) => { e.currentTarget.blur(); ferma(); };
  $('bAudio').onclick = (e) => { S.cambiaMuto(); mostraAudio(); e.currentTarget.blur(); };
  function mostraAudio() { const m = S.eMuto(); $('bAudio').classList.toggle('muto', m); $('bAudio').setAttribute('aria-label', m ? 'Attiva l’audio' : 'Disattiva l’audio'); }
  function mostraSchermo() { for (const b of [$('bSchermo'), $('bSchermoTitolo')]) { b.hidden = !schermoPossibile(); b.setAttribute('aria-label', nomeSchermo()); } $('bSchermoTitolo').textContent = nomeSchermo(); if (P.vista === 'pausa') riempi(); }
  document.addEventListener('fullscreenchange', mostraSchermo);
  $('bSchermo').onclick = (e) => { e.currentTarget.blur(); schermoIntero(); };
  $('bSchermoTitolo').onclick = schermoIntero;
  $('bImpostazioni').onclick = () => { S.sveglia(); AZIONI.impostazioni(); };
  function apriGuida() { mostra('guida'); avviaGuida(); }
  $('bGuida').onclick = apriGuida;
  // Al primo avvio "Come si gioca" si apre da solo, finché non lo si chiude. Chi ha già giocato non ne ha bisogno.
  const istruzioniLette = () => ['istruzioni', 'partita', 'record', 'recordPanico'].some((k) => Memoria.leggi(k));
  // Il bordo del pulsante scelto serve a chi usa la tastiera: aprendosi da solo, compare dal primo tasto premuto.
  function primoAvvio() { if (istruzioniLette()) return; apriGuida(); pannello.classList.add('primo'); addEventListener('keydown', () => pannello.classList.remove('primo'), { once: true }); }
  $('bGioca').onclick = () => { S.sveglia(); cambiaVista('gioco'); $('bGioca').blur(); misura(); };
  $('bNuova').onclick = () => { S.sveglia(); AZIONI.conferma(); };
  $('bMappa').onclick = () => { S.sveglia(); tornaA = 'titolo'; mostra('mappa'); avviaMappa(); };
  $('bPanico').onclick = () => { S.sveglia(); tornaA = 'titolo'; mostra('panico'); };
  const alVia = () => { if (P.vista === 'gioco') apri('pausa'); }; // da ferma non serve, e coprirebbe la scena
  document.addEventListener('visibilitychange', () => { if (document.hidden) alVia(); });
  addEventListener('blur', alVia); // senza tastiera il gatto resterebbe fermo sotto i gomitoli

  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (P.vista === 'gioco' || P.vista === 'ferma') {
      if (e.repeat) return;
      if (e.code === 'KeyP' || e.code === 'Escape') apri('pausa');
      if (e.code === 'KeyT') apri('prova');
      if (e.code === 'KeyF') ferma();
      const prova = !PUBBLICA && !P.stato.panico && P.vista === 'gioco' && /^Digit\d$/.test(e.code) && Object.keys(OGGETTI)[(+e.code[5] + 9) % 10]; // lo 0 è il decimo
      if (prova) cadeDaProva(prova);
      return;
    }
    // Un tasto ancora premuto dal gioco non deve confermare un pannello.
    if (e.repeat && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); return; }
    if (['impostazioni', 'conferma', 'panico', 'mappa'].includes(P.vista) && e.code === 'Escape') { e.preventDefault(); AZIONI.indietro(); return; }
    if (P.vista === 'guida' && e.code === 'Escape') { e.preventDefault(); AZIONI.esci(); return; }
    if (['pausa', 'prova'].includes(P.vista) && (e.code === 'KeyP' || e.code === 'Escape' || (P.vista === 'prova' && e.code === 'KeyT'))) { e.preventDefault(); chiudi(); return; }
    if (P.vista === 'titolo' && (e.code === 'Space' || e.code === 'Enter') && !$('titolo').contains(document.activeElement)) { e.preventDefault(); $('bGioca').click(); return; }
    const bottoni = [...(P.vista === 'titolo' ? $('titolo') : pannello).querySelectorAll('button:not(:disabled)')].filter((b) => b.offsetParent);
    if (['scelta', 'panico'].includes(P.vista) && /^Digit[1-3]$/.test(e.code)) { pannello.querySelectorAll('.scelte button')[e.code[5] - 1].click(); return; }
    const verso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.code];
    if (verso && bottoni.length) { e.preventDefault(); const i = bottoni.indexOf(document.activeElement); bottoni[i < 0 ? 0 : (i + verso + bottoni.length) % bottoni.length].focus(); }
  });

  function preparaPannelli() {
    for (const id of ['bProva', 'legendaProva', 'bFerma', 'legendaFerma']) $(id).hidden = PUBBLICA;
    app.classList.toggle('privata', !PUBBLICA);
    $('tasti').inert = $('azioni').inert = true;
    $('bPanico').textContent = PANICO.nome;
    mostraTitolo(); mostraAudio(); mostraSchermo();
  }

  Object.assign(P, { apri, avviata, livelloMostrato, preparaPannelli, primoAvvio });
})(Logica, Disegno, Suoni, globalThis.Peng = globalThis.Peng || {});
