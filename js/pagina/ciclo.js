/* Peng: il giro di ogni fotogramma e la partenza. */
(function (L, D, S, P) {
  'use strict';
  const { app, campo, comandi, leggiDirezione, misura, reagisci, muoviEffetti, disegnaEffetti, aggiornaStato, apri, preparaPannelli, primoAvvio, salvaPartita, tappa, partitaSalvata, muoviGuida, muoviMappa, muoviVetrina, contaFotogrammi, comandaIlComputer } = P;

  const c = campo.getContext('2d');
  let prima = 0, resto = 0, orologio = 0;
  function giro(ora) {
    requestAnimationFrame(giro); // per primo: un errore in un fotogramma non deve fermare il gioco
    const dt = Math.min(0.1, (ora - prima) / 1000 || 0); prima = ora;
    if (P.vista === 'gioco' && P.attesa > 0) { P.attesa -= dt; comandi.fuoco = comandi.difesa = false; } // conto alla rovescia: si vede tutto, fermo. La direzione si può già tenere
    else if (P.vista === 'gioco') {
      L.annuncia(P.stato); orologio += dt; resto += dt;
      // Al passo più vicino, non per difetto: a 60 Hz sono sempre 2 per fotogramma, invece di 1, 2 o 3 a caso.
      while (resto >= L.PASSO / 2) {
        resto -= L.PASSO;
        leggiDirezione(); comandaIlComputer();
        L.passo(P.stato, comandi, L.PASSO);
        comandi.fuoco = comandi.difesa = false;
      }
      salvaPartita();
      for (const e of P.stato.eventi.splice(0)) reagisci(e);
      muoviEffetti(dt);
      if (['scelta', 'finita', 'vittoria'].includes(P.stato.fase)) apri(P.stato.fase);
    }
    contaFotogrammi(ora, dt);
    if (P.vista === 'guida') muoviGuida(dt);
    else if (P.vista === 'mappa') muoviMappa(dt);
    else if (P.vista === 'titolo') muoviVetrina(dt);
    else if (app.dataset.vista !== 'titolo') { D.scena(c, P.stato, P.scala, orologio, disegnaEffetti, P.quadro); aggiornaStato(); }
  }

  function avvia(salvato) {
    // Dopo un aggiornamento della pagina, o riaprendo il gioco, la partita interrotta riparte dall'inizio del livello.
    const ripresa = L.riprendi(salvato) || L.riprendi(partitaSalvata()); if (ripresa) { P.stato = ripresa; salvaPartita(); }
    preparaPannelli(); misura(); aggiornaStato(); primoAvvio(); addEventListener('resize', misura); // non prima: mentre la pagina si carica manca ancora qualche pezzo
    requestAnimationFrame(giro);
    if (document.fonts) document.fonts.ready.then(misura);
  }
  const caldo = window.claude && window.claude.hot;
  if (caldo && caldo.snapshot) caldo.snapshot(tappa);
  if (caldo && caldo.ready) caldo.ready(avvia); else avvia(caldo && caldo.data);
})(Logica, Disegno, Suoni, globalThis.Peng = globalThis.Peng || {});
