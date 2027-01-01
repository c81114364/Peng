/* Peng: la pagina della mappa, nel menu principale: si sceglie una stanza già raggiunta e si riparte dal suo primo livello. Il disegno è in js/disegno/mappa/. */
(function (L, D, S, P) {
  'use strict';
  const { LIVELLI, STANZE, inizioStanza } = L;
  const { MAPPA, ZONE, mappa } = D;
  const { PUBBLICA, calmo, pannello, arrivo, cifra } = P;

  let scelta = 0, orologio = 0;
  let tutte = false; // dal pulsante di prova: si possono scegliere anche le stanze non ancora raggiunte

  const livelli = (n) => LIVELLI.map((l, i) => (l.stanza === n ? i : -1)).filter((i) => i >= 0), primo = (n) => livelli(n)[0];
  const raggiunta = (n) => primo(n) <= arrivo(), aperta = (n) => tutte || raggiunta(n);
  const stanzaDi = (n) => LIVELLI[inizioStanza(Math.min(n, LIVELLI.length - 1))].stanza; // il finale non è sulla mappa: vale la stanza prima
  const numeri = (n, e) => livelli(n).map((i) => i + 1).join(e);
  const posto = ({ x, y, w, h }) => `left:${100 * x / MAPPA.w}%;top:${100 * y / MAPPA.h}%;width:${100 * w / MAPPA.w}%;height:${100 * h / MAPPA.h}%`;
  const foglio = () => `<div class="mappa"><h2>Mappa</h2><div class="carta"><canvas id="carta" aria-hidden="true"></canvas>${ZONE.map((z, n) => `<button class="luogo" data-f="zona" data-v="${n}" style="${posto(z)}"><b></b></button>`).join('')}</div>
      <div class="zona"><div class="spiega" aria-live="polite"><h3></h3><p></p><p class="avviso"></p></div><div class="fila"><button class="forte" data-f="parti">Parti da qui</button><button data-f="indietro">Indietro</button></div>${PUBBLICA ? '' : '<button class="tutte" data-f="tutte">Prova: apri tutte le zone</button>'}</div></div>`;

  const inCorso = () => (P.stato.punti > 0 ? `Perdi la partita in corso: livello ${P.livelloMostrato()}, ${cifra(P.stato.punti)} punti.` : '');
  function scegliZona(n) {
    scelta = n; const ok = aperta(n), trova = (q) => pannello.querySelector(q);
    pannello.querySelectorAll('.luogo').forEach((b, i) => { const si = aperta(i); b.setAttribute('aria-pressed', i === n); b.setAttribute('aria-label', si ? `${STANZE[i].nome}, livelli ${numeri(i, ' e ')}` : 'Zona non ancora raggiunta'); b.classList.toggle('chiusa', !si); b.firstChild.textContent = si ? numeri(i, '-') : ''; });
    trova('.zona h3').textContent = ok ? STANZE[n].nome : '???'; trova('.zona p').textContent = ok ? `Livelli ${numeri(n, ' e ')}. Partita nuova, da zero punti.` : `Si apre arrivando al livello ${primo(n) + 1}.`;
    trova('.avviso').textContent = ok ? inCorso() : ''; trova('[data-f="parti"]').disabled = !ok; const t = trova('.tutte'); if (t) t.setAttribute('aria-pressed', tutte);
  }
  const apriTutte = () => { tutte = !tutte; scegliZona(scelta); };
  // Si apre dove si è: la stanza della partita in corso o, se ci si è arrivati dal menu di prova, l'ultima raggiunta.
  function avviaMappa() {
    const qui = stanzaDi(P.livelloMostrato() - 1); scegliZona(aperta(qui) ? qui : stanzaDi(arrivo()));
    pannello.querySelector(`.luogo[data-v="${scelta}"]`).focus({ preventScroll: true }); // non su «Parti da qui»: un tasto premuto due volte cancellerebbe la partita
  }
  const zonaScelta = () => ({ da: primo(scelta), raggiunta: raggiunta(scelta) });

  function muoviMappa(dt) {
    if (!calmo) orologio += dt; const t = pannello.querySelector('#carta'), w = Math.round(t.clientWidth * Math.min(devicePixelRatio || 1, 3)), h = Math.round(w * MAPPA.h / MAPPA.w); if (!w) return;
    if (t.width !== w || t.height !== h) { t.width = w; t.height = h; }
    mappa(t.getContext('2d'), w / MAPPA.w, orologio, ZONE.map((_, n) => aperta(n)), aperta(scelta) ? scelta : stanzaDi(arrivo()));
  }

  Object.assign(P, { foglio, avviaMappa, scegliZona, apriTutte, zonaScelta, muoviMappa });
})(Logica, Disegno, Suoni, globalThis.Peng = globalThis.Peng || {});
