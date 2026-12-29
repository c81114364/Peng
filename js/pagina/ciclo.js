/* Peng: il giro di ogni fotogramma e la partenza. */
(function (L, D, S, P) {
  'use strict';
  const { campo, inGioco, comandi, leggiDirezione, misura, reagisci, muoviEffetti, disegnaEffetti, aggiornaStato, apri, preparaPannelli } = P;

  const c = campo.getContext('2d');
  let prima = 0, resto = 0, orologio = 0;
  function giro(ora) {
    requestAnimationFrame(giro); // per primo: un errore in un fotogramma non deve fermare il gioco
    const dt = Math.min(0.1, (ora - prima) / 1000 || 0); prima = ora;
    if (P.vista === 'gioco') {
      orologio += dt; resto += dt;
      // Al passo più vicino, non per difetto: a 60 Hz sono sempre 2 per fotogramma, invece di 1, 2 o 3 a caso.
      while (resto >= L.PASSO / 2) {
        resto -= L.PASSO;
        leggiDirezione();
        L.passo(P.stato, comandi, L.PASSO);
        comandi.fuoco = comandi.difesa = false;
      }
      for (const e of P.stato.eventi.splice(0)) reagisci(e);
      muoviEffetti(dt);
      if (['scelta', 'finita', 'vittoria'].includes(P.stato.fase)) apri(P.stato.fase);
    }
    if (P.vista !== 'titolo') { D.scena(c, P.stato, P.scala, orologio, disegnaEffetti, P.quadro); aggiornaStato(); }
  }

  function avvia(salvato) {
    const st = P.stato;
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
    preparaPannelli(); misura(); aggiornaStato(); requestAnimationFrame(giro);
    if (document.fonts) document.fonts.ready.then(misura);
  }
  const caldo = window.claude && window.claude.hot;
  if (caldo && caldo.snapshot) caldo.snapshot(() => ((inGioco() && P.stato.vite > 0) || P.stato.fase === 'scelta' ? {
    livello: P.stato.livello, vite: P.stato.vite, gradi: P.stato.gradi, caselle: P.stato.caselle, scatola: P.stato.scatola, scelta: P.stato.fase === 'scelta',
    conti: { tempoTotale: P.stato.tempoTotale, lanci: P.stato.lanci, colpi: P.stato.colpi, punti: P.stato.punti, viteExtra: P.stato.viteExtra, prova: P.stato.prova },
  } : {}));
  if (caldo && caldo.ready) caldo.ready(avvia); else avvia(caldo && caldo.data);
})(Logica, Disegno, Suoni, globalThis.Peng = globalThis.Peng || {});
