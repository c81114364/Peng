/* Peng: la partita che il computer gioca da solo nel menu principale. Una stanza vuota e due gomitoli grandi alla volta, senza fine. */
(function (L) {
  'use strict';
  const { CAMPO, GOMITOLI, FASI, PASSO, gomitolo, nuovaPartita, passo, nuovoAutoma } = L;

  const VETRINA = { stanza: 0, taglia: 'L', quanti: 2, distanza: 150, segni: 26 }; // distanza = il secondo parte più in alto, così scende due secondi dopo. segni = quanti graffi restano sul muro: di più lo coprirebbero
  // Uno per metà del campo. Calano dal soffitto appesi a un filo, oppure (subito) sono già in aria: all'apertura c'è qualcosa da guardare.
  function arrivano(st, caso, subito) {
    const r = GOMITOLI[VETRINA.taglia].r, meta = CAMPO.w / VETRINA.quanti;
    for (let i = 0; i < VETRINA.quanti; i++) { const g = gomitolo(VETRINA.taglia, i * meta + r + 8 + caso() * (meta - 2 * r - 16), subito ? 110 + caso() * 60 : -r - i * VETRINA.distanza - caso() * 50, caso() < 0.5 ? -1 : 1); g.arriva = !subito; st.gomitoli.push(g); }
  }
  function nuovaVetrina(caso = Math.random, segni = null) {
    const st = nuovaPartita(VETRINA.stanza); Object.assign(st, { fase: 'gioco', tFase: 0, gomitoli: [], piattaforme: [], oggetti: [], segni: segni || [] });
    arrivano(st, caso, !segni);
    return { st, caso, automa: nuovoAutoma('lento', caso) };
  }
  // Un passo di gioco. I due nuovi arrivano quando restano solo briciole; se il gatto viene preso si ricomincia, senza contare le vite.
  function passoVetrina(z) {
    const st = z.st;
    passo(st, { ...z.automa(st), piano: false }, PASSO); st.segni.length = Math.min(st.segni.length, VETRINA.segni); st.punti = 0; // niente vite extra: qui i punti non contano
    if (st.fase === 'colpito' && st.tFase > FASI.colpito - 2 * PASSO) { const { st: nuova, automa } = nuovaVetrina(z.caso, st.segni); z.st = nuova; z.automa = automa; }
    else if (st.fase === 'gioco' && st.gomitoli.length < 3 && st.gomitoli.every((g) => !g.arriva && GOMITOLI[g.t].r <= GOMITOLI.S.r)) arrivano(st, z.caso);
  }

  Object.assign(L, { VETRINA, nuovaVetrina, passoVetrina });
})(globalThis.Logica = globalThis.Logica || {});
