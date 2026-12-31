/* Peng: il computer che gioca mentre si guarda, solo fuori dal sito pubblico. Come ragiona sta in js/regole/automa.js. */
(function (L, D, S, P) {
  'use strict';
  const { nuovoAutoma } = L;
  const { app, comandi } = P;

  let acceso = false, automa = null, partita = null, cartellino = null;
  const giocaIlComputer = () => acceso;
  function cambiaGiocatore() {
    acceso = !acceso; partita = null; if (acceso) P.stato.prova = true;
    if (!cartellino) { cartellino = document.createElement('button'); cartellino.id = 'spettatore'; cartellino.tabIndex = -1; cartellino.textContent = 'Gioca il computer. Tocca per giocare tu'; cartellino.onclick = cambiaGiocatore; app.append(cartellino); }
    cartellino.hidden = !acceso; if (!acceso) comandi.fuoco = comandi.difesa = false;
  }
  // A ogni passo del gioco, dopo tastiera e levetta: finché gioca lui quei comandi non contano, e nemmeno la partita per il record.
  function comandaIlComputer() {
    const st = P.stato; if (!acceso) return;
    if (partita !== st) { partita = st; automa = nuovoAutoma('lento', Math.random); } // riflessi da persona: 0,2 secondi
    st.prova = true; Object.assign(comandi, automa(st), { piano: false }); if (st.fase !== 'gioco') comandi.dir = 0;
  }

  Object.assign(P, { giocaIlComputer, cambiaGiocatore, comandaIlComputer });
})(Logica, Disegno, Suoni, globalThis.Peng = globalThis.Peng || {});
