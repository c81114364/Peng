/* Peng: "Come si gioca", nel menu principale: prima chi è Peng, poi scenette che scorrono da sole, con i comandi che si accendono quando servono. */
(function (L, D, S, P) {
  'use strict';
  const { CAMPO, LEZIONI, PASSO, nuovaLezione, passoLezione } = L;
  const { pannello, icona, reagisci, muoviEffetti, disegnaEffetti, pulisciEffetti } = P;

  // La prima pagina non è una scenetta: racconta la storia, con il disegno di js/disegno/storia.js. Le altre sono le lezioni, in ordine.
  const STORIA = { titolo: 'Questo è Peng', dura: 9, testo: 'È un gatto in cerca di libertà. Per arrivare fino in strada deve superare una stanza dopo l’altra, tutte piene di gomitoli: aiutalo tu!' };
  const PAGINE = [STORIA, ...LEZIONI];
  const DA = 258;              // si vede il campo da questa altezza in giù
  let pagina = 0, scena = null, letto = 0, resto = 0, orologio = 0; // scena = la lezione in corso, letto = da quanti secondi si vede la storia

  const comandi = () => (P.touch
    ? '<div class="levetta"><i></i></div><div class="finto" data-b="difesa"><canvas width="96" height="96" data-i="soffio"></canvas></div><div class="finto grande" data-b="fuoco"><canvas width="120" height="120" data-i="graffio"></canvas></div>'
    : '<kbd data-b="sx">←</kbd><kbd data-b="dx">→</kbd><kbd data-b="fuoco">Spazio</kbd><kbd data-b="difesa">↓</kbd>');
  const guida = () => `<h2>Come si gioca</h2><div class="guida"><canvas id="schermo" aria-hidden="true"></canvas>
      <div><div class="spiega" aria-live="polite"><h3></h3><p></p></div><div class="mani" aria-hidden="true">${comandi()}</div>
      <div class="passi"><button data-f="lezione" data-v="-1" aria-label="Indietro di uno">‹</button><span role="img">${'<i><b></b></i>'.repeat(PAGINE.length)}</span><button data-f="lezione" data-v="1" aria-label="Avanti di uno">›</button></div></div></div>
      <button class="forte" data-f="esci">Ho capito</button>`;

  function sfoglia(n) {
    const l = PAGINE[n], testo = l.testo.tocco ? l.testo[P.touch ? 'tocco' : 'tasti'] : l.testo;
    pagina = n; scena = n ? nuovaLezione(n - 1) : null; letto = resto = 0; pulisciEffetti(); pannello.querySelector('.guida').classList.toggle('racconto', !n);
    pannello.querySelector('.spiega h3').textContent = l.titolo; pannello.querySelector('.spiega p').textContent = testo;
    pannello.querySelector('.passi span').setAttribute('aria-label', `${n + 1} di ${PAGINE.length}`);
    const d = pannello.querySelector('.finto[data-b="difesa"]'); if (d) d.classList.toggle('manca', !l.difesa); // come nel gioco: senza oggetto il pulsante non c'è
  }
  const cambiaLezione = (di) => sfoglia((pagina + di + PAGINE.length) % PAGINE.length);

  function mostraComandi() {
    const passata = scena ? scena.t : letto; pannello.querySelectorAll('.passi i b').forEach((b, i) => { b.style.transform = `scaleX(${i < pagina ? 1 : i > pagina ? 0 : Math.min(1, passata / PAGINE[i].dura)})`; });
    if (!scena) return;
    const { dir, piano } = scena.comandi, { fuoco, difesa } = scena.luce, accesi = { sx: dir < 0, dx: dir > 0, fuoco: fuoco > 0, difesa: difesa > 0 };
    for (const b of pannello.querySelectorAll('[data-b]')) b.classList.toggle('acceso', accesi[b.dataset.b]);
    const leva = pannello.querySelector('.levetta i'); if (leva) leva.style.transform = `translateX(${dir * (piano ? 15 : 34)}px)`;
  }

  // Un fotogramma. Senza suoni: è una dimostrazione, e ricomincia da sola.
  function muoviGuida(dt) {
    orologio += dt; resto += dt;
    let avanti = true;
    if (!scena) { letto += dt; avanti = letto < STORIA.dura; } else while (avanti && resto >= PASSO / 2) { resto -= PASSO; avanti = passoLezione(scena); }
    if (scena) for (const e of scena.st.eventi.splice(0)) reagisci(e.bonus ? { ...e, bonus: {} } : e, true);
    muoviEffetti(dt); if (!avanti) cambiaLezione(1);
    const t = pannello.querySelector('#schermo'), w = Math.round(t.clientWidth * Math.min(devicePixelRatio || 1, 3)), k = w / CAMPO.w, h = Math.round((CAMPO.h - DA) * k);
    if (!w) return;
    if (t.width !== w || t.height !== h) { t.width = w; t.height = h; }
    if (!scena) D.storia(t.getContext('2d'), w, h, orologio); else D.scena(t.getContext('2d'), scena.st, k, orologio, disegnaEffetti, { x: 0, y: h - Math.round(CAMPO.h * k), w, h });
    mostraComandi();
  }
  function avviaGuida() { pannello.querySelectorAll('.mani canvas').forEach((t) => icona(t, t.dataset.i)); sfoglia(0); }

  Object.assign(P, { guida, avviaGuida, cambiaLezione, muoviGuida });
})(Logica, Disegno, Suoni, globalThis.Peng = globalThis.Peng || {});
