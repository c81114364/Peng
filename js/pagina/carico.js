/* Peng: prova di carico, solo fuori dal sito pubblico. Aggiunge gomitoli e conta i fotogrammi, per vedere quanti ne regge il dispositivo. */
(function (L, D, S, P) {
  'use strict';
  const { CAMPO, TAGLIE, GOMITOLI, gomitolo } = L;
  const { app } = P;

  let partita = null, riga = null; // partita = quella in cui si stanno contando i fotogrammi: cambiando partita la riga sparisce
  let da = 0, prima = 0, quanti = 0, giocati = 0;

  // Taglie in parti uguali, in alto e fuori dalle piattaforme. Il gatto diventa invulnerabile, o la prova finirebbe subito.
  function aggiungiGomitoli(n) {
    const st = P.stato; st.prova = st.invulnerabile = true;
    for (let i = 0; i < n; i++) {
      const t = TAGLIE[i % TAGLIE.length], r = GOMITOLI[t].r; let x, y, giri = 0;
      do { x = r + Math.random() * (CAMPO.w - 2 * r); y = r + 20 + Math.random() * 260; } while (++giri < 40 && st.piattaforme.some((p) => x + r > p.x && x - r < p.x + p.w && y + r > p.y && y - r < p.y + p.h));
      st.gomitoli.push(gomitolo(t, x, y, Math.random() < 0.5 ? -1 : 1));
    }
    if (!riga) { riga = document.createElement('div'); riga.id = 'carico'; app.append(riga); }
    partita = st; da = 0; riga.textContent = `${st.gomitoli.length} gomitoli`; riga.hidden = false;
  }
  // A ogni fotogramma: ora in millisecondi, dt = secondi di gioco passati. Sotto i 10 fotogrammi al secondo il gioco va più piano del tempo vero.
  function contaFotogrammi(ora, dt) {
    if (!partita) return;
    if (partita !== P.stato) { partita = null; riga.hidden = true; return; }
    if (P.vista !== 'gioco' || !da || ora - prima > 2000) { da = prima = ora; quanti = giocati = 0; return; }
    quanti++; giocati += dt; prima = ora;
    const passati = (ora - da) / 1000; if (passati < 1) return;
    const ritmo = Math.round(100 * giocati / passati);
    riga.textContent = `${partita.gomitoli.length} gomitoli, ${Math.round(quanti / passati)} fotogrammi al secondo${ritmo < 97 ? `, gioco al ${ritmo}%` : ''}`;
    da = ora; quanti = giocati = 0;
  }

  Object.assign(P, { aggiungiGomitoli, contaFotogrammi });
})(Logica, Disegno, Suoni, globalThis.Peng = globalThis.Peng || {});
