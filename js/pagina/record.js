/* Peng: il record, salvato su questo dispositivo. Le partite aiutate dal menu di prova non contano. */
(function (L, D, S, P) {
  'use strict';

  const NIENTE = { punti: 0, livello: 0, finito: false };
  function salvato() {
    try { const r = JSON.parse(Memoria.leggi('record')); return r && r.punti > 0 && r.livello > 0 ? r : NIENTE; } catch (e) { return NIENTE; }
  }
  let record = salvato();      // resta anche qui: se la memoria non c'è, vale almeno finché la pagina è aperta
  let daBattere = record.punti; // il record di prima di questa partita

  // Si rilegge ogni volta: il gioco può essere aperto in due finestre.
  function ilRecord() { const r = salvato(); if (r.punti > record.punti) record = r; return record; }
  function salvaRecord() {
    const st = P.stato;
    if (st.prova || st.punti <= ilRecord().punti) return;
    record = { punti: st.punti, livello: st.livello + 1, finito: st.fase === 'vittoria' };
    Memoria.scrivi('record', JSON.stringify(record));
  }
  function nuovaSfida() { daBattere = ilRecord().punti; }
  const eRecord = () => !P.stato.prova && P.stato.punti > daBattere;

  const cifra = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.'); // 12.450
  const testoRecord = () => { const r = ilRecord(); return r.punti ? `Record ${cifra(r.punti)}, ${r.finito ? 'gioco finito' : 'livello ' + r.livello}` : ''; };

  Object.assign(P, { salvaRecord, nuovaSfida, eRecord, cifra, testoRecord });
})(Logica, Disegno, Suoni, globalThis.Peng = globalThis.Peng || {});
