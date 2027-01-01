/* Peng: il record e la partita in corso, salvati su questo dispositivo. Le partite aiutate dal menu di prova non contano per il record. */
(function (L, D, S, P) {
  'use strict';

  // Due record: la partita normale e Panico. Quale vale lo dice la partita in corso.
  const NIENTE = { punti: 0, livello: 0, finito: false }, CHIAVI = { storia: 'record', panico: 'recordPanico' };
  const quale = () => (P.stato.panico ? 'panico' : 'storia');
  function salvato(q) {
    try { const r = JSON.parse(Memoria.leggi(CHIAVI[q])); return r && r.punti > 0 && r.livello > 0 ? r : NIENTE; } catch (e) { return NIENTE; }
  }
  const record = { storia: salvato('storia'), panico: salvato('panico') }; // restano anche qui: se la memoria non c'è, valgono almeno finché la pagina è aperta
  const daBattere = { storia: record.storia.punti, panico: record.panico.punti }; // i record di prima di questa partita

  // Si rilegge ogni volta: il gioco può essere aperto in due finestre.
  function ilRecord(q) { const r = salvato(q); if (r.punti > record[q].punti) record[q] = r; return record[q]; }
  function salvaRecord() {
    const st = P.stato, q = quale();
    if (st.prova || st.punti <= ilRecord(q).punti) return;
    record[q] = { punti: st.punti, livello: st.livello + 1, finito: ['libero', 'vittoria'].includes(st.fase) || L.inIncubo(st) }; // in Panico arrivare all'incubo è già la fine
    Memoria.scrivi(CHIAVI[q], JSON.stringify(record[q]));
  }
  function nuovaSfida() { const q = quale(); daBattere[q] = ilRecord(q).punti; }
  const eRecord = () => !P.stato.prova && P.stato.punti > daBattere[quale()];

  const cifra = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.'); // 12.450
  const testoRecord = (q = quale(), nome = 'Record') => { const r = ilRecord(q); return r.punti ? `${nome} ${cifra(r.punti)}, ${r.finito ? (q === 'panico' ? 'tutti i livelli' : 'gioco finito') : 'livello ' + r.livello}` : ''; };

  const durata = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const quanteVite = (n) => (n === 1 ? '1 vita avanzata' : n + ' vite avanzate');

  // Panico non si riprende e non tocca la partita normale, che resta dov'era.
  // La partita si salva quando cambia il punto da cui riprenderla: a ogni livello cominciato o finito e a ogni vita persa.
  let tappaSalvata = P.stato.tappa; // quella di una pagina appena aperta non è ancora una partita
  const tappa = () => (P.stato.panico ? tappaSalvata : P.stato.tappa);
  function salvaPartita() { if (tappa() === tappaSalvata) return; tappaSalvata = P.stato.tappa; Memoria.scrivi('partita', JSON.stringify(tappaSalvata)); segnaArrivo(); }
  function partitaSalvata() { try { return JSON.parse(Memoria.leggi('partita')); } catch (e) { return null; } }

  // Per la mappa: il livello più avanti a cui si è arrivati, contando da zero. Finito l'ultimo è quello dopo: quando se ne aggiungono altri si parte da lì.
  // Chi giocava prima della mappa non ha questo numero: gli vale il livello del record.
  let piuAvanti = 0;
  function arrivo() { const r = ilRecord('storia'); piuAvanti = Math.max(piuAvanti, Math.floor(+Memoria.leggi('arrivo')) || 0, r.livello - (r.finito ? 0 : 1)); return piuAvanti; }
  function segnaArrivo() {
    const st = P.stato, n = ['libero', 'vittoria'].includes(st.fase) ? L.LIVELLI.length : st.livello + (st.fase === 'scelta' ? 1 : 0); if (st.prova || st.panico || n <= arrivo()) return;
    piuAvanti = n; Memoria.scrivi('arrivo', n);
  }

  Object.assign(P, { arrivo, tappa, salvaPartita, partitaSalvata, salvaRecord, nuovaSfida, eRecord, cifra, durata, quanteVite, testoRecord });
})(Logica, Disegno, Suoni, globalThis.Peng = globalThis.Peng || {});
