/* Peng: livello, vite e oggetti attivi, attorno al campo. */
(function (L, D, S, P) {
  'use strict';
  const { scenario, STANZE, OGGETTI, PANICO, CATTURA, aspettaPancia, inScena } = L;
  const { $, app, cifra } = P;

  const MUSO = '<svg viewBox="0 0 24 21" aria-hidden="true"><path d="M3 1l5 4h8l5-4 1 11a10 8.5 0 0 1-20 0z" fill="#f3e4c8" stroke="#2a1a1c" stroke-width="1.6" stroke-linejoin="round"/><path d="M3.6 2.4l3 2.8-2.7 3zM20.4 2.4l-3 2.8 2.7 3z" fill="#46302b"/><ellipse cx="12" cy="13.4" rx="6.6" ry="5.6" fill="#46302b"/><circle cx="8.8" cy="12" r="1.8" fill="#58b7ea"/><circle cx="15.2" cy="12" r="1.8" fill="#58b7ea"/></svg>';
  const VUOTE = { graffio: 'Graffio', difesa: 'Difesa', tempo: 'Tempo' };
  const mostrato = {};
  function seCambia(chiave, valore, f) { if (mostrato[chiave] !== valore) { mostrato[chiave] = valore; f(valore); } }
  function icona(tela, tipo) { const k = tela.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, tela.width, tela.height); if (!tipo) return; k.translate(tela.width / 2, tela.height / 2); D.gettone(k, tipo, tela.width * 0.98); }
  function aggiornaStato() {
    seCambia('livello', (!P.stato.panico ? '' : P.stato.panico.sveglio ? 'Risveglio ' : 'Panico ') + P.stato.livello + (P.stato.inCasa ? ' in casa' : ''), () => { const s = scenario(P.stato).stanza; app.dataset.stanza = s; $('nomeLivello').textContent = 'Livello ' + (P.stato.livello + 1); $('nomeStanza').textContent = P.stato.panico ? PANICO.nome : STANZE[s].nome; });
    seCambia('scena', inScena(P.stato), (v) => app.classList.toggle('scena', v)); // nelle scene finali i comandi non servono
    seCambia('vite', P.stato.vite, (n) => { $('vite').innerHTML = n > 4 ? MUSO + '× ' + n : MUSO.repeat(n); $('vite').setAttribute('aria-label', n === 1 ? '1 vita' : n + ' vite'); });
    seCambia('punti', P.stato.punti, (n) => { $('punti').textContent = cifra(n); $('punti').setAttribute('aria-label', cifra(n) + ' punti'); });
    // Durante «Pronti…» il conto non c'è ancora: dove lo spazio è poco, lì si legge il nome della stanza.
    const resta = P.stato.cattura === null || ['parte', 'pronti'].includes(P.stato.fase) || (P.stato.fase === 'colpito' && !P.stato.catturato) ? null : Math.ceil(P.stato.cattura);
    seCambia('cattura', resta, (n) => { const el = $('cattura'); el.hidden = n === null; if (n !== null) el.querySelector('b').textContent = n; el.classList.toggle('allarme', n !== null && n <= CATTURA.allarme); });
    for (const el of document.querySelectorAll('.casella')) {
      const k = el.dataset.c, primo = P.stato.tempi[0], o = k === 'tempo' ? (primo ? primo.tipo : null) : P.stato.caselle[k]; // di focus ed erba si vede il primo preso
      seCambia(k, o, () => {
        el.classList.toggle('vuota', !o); el.querySelector('span').textContent = o ? OGGETTI[o].nome : VUOTE[k];
        const t = el.querySelector('canvas'); icona(t, o);
        const b = { graffio: $('bGraffio'), difesa: $('bDifesa') }[k]; // col tocco sono i pulsanti a dire che cosa si ha
        if (b) { b.hidden = k === 'difesa' && !o; b.setAttribute('aria-label', o ? `${VUOTE[k]}: ${OGGETTI[o].nome}` : VUOTE[k]); icona(b.querySelector('canvas'), o || k); }
        if (!o) { const g = t.getContext('2d'); g.strokeStyle = 'rgba(255,244,220,.5)'; g.lineWidth = 4; g.setLineDash([9, 8]); g.beginPath(); g.roundRect(6, 6, 84, 84, 22); g.stroke(); g.setLineDash([]); }
      });
      if (k === 'difesa') seCambia('scarica', !!o && o !== 'scatto' && P.stato.gatto.ricarica > 0, (v) => { el.classList.toggle('scarica', v); $('bDifesa').classList.toggle('scarica', v); });
      if (k === 'difesa') seCambia('chiama', aspettaPancia(P.stato), (v) => { el.classList.toggle('chiama', v); $('bDifesa').classList.toggle('chiama', v); });
      const barra = el.querySelector('i');
      if (!barra) continue;
      const quanto = !o ? 0 : k === 'tempo' ? primo.resto / primo.pieno : 1 - P.stato.gatto.ricarica / P.stato.gatto.ricaricaPiena;
      barra.style.transform = `scaleX(${quanto})`; el.style.setProperty('--carica', quanto); if (k === 'difesa') $('bDifesa').style.setProperty('--carica', quanto);
    }
  }

  Object.assign(P, { icona, aggiornaStato });
})(Logica, Disegno, Suoni, globalThis.Peng = globalThis.Peng || {});
