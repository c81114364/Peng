/* Peng: come finisce la storia, un quadro dopo l'altro (CODA, in regole/finale.js): quale immagine si vede, come sfuma nella successiva, i pensieri di Peng e i titoli di coda. */
(function (L, D) {
  'use strict';
  const { CODA, PUNTINO } = L;
  const { W, H, NERO, tela, poli, rett, liberta, furgone, porta, doveTorna } = D;

  const CARATTERE = '"Lilita One", "Arial Rounded MT Bold", sans-serif', CHIARO = '#fff4dc';
  // Le scritte in mezzo al campo.
  function cartello(c, testo, y = H * 0.582, alto = 46, colore = CHIARO) {
    const carattere = (corpo) => { c.font = `${corpo}px ${CARATTERE}`; };
    c.save(); carattere(alto); const largo = c.measureText(testo).width; if (largo > W - 40) carattere(alto * (W - 40) / largo); // i più lunghi si rimpiccioliscono
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = alto > 40 ? 10 : 7; c.strokeStyle = NERO; c.strokeText(testo, W / 2, y); c.fillStyle = colore; c.fillText(testo, W / 2, y); c.restore();
  }
  // Va a capo quando serve, con le righe lunghe più o meno uguali.
  function aCapo(c, testo, largo) {
    const spezza = (max) => testo.split(' ').reduce((r, p) => { const u = r.length - 1; if (u >= 0 && c.measureText(r[u] + ' ' + p).width <= max) r[u] += ' ' + p; else r.push(p); return r; }, []);
    const quante = spezza(largo).length; let max = largo; while (max > 60 && spezza(max - 8).length === quante) max -= 8; return spezza(max);
  }

  // ---- Le immagini. Ognuna ha il suo tempo, da quando è comparsa; l'alba continua mentre Peng si incammina.
  const SFUMA = { libero: 0.9, furgone: 0.9, porta: 1 }; // in secondi; quando Peng si gira niente: lo sfondo è lo stesso, e del gatto se ne vedrebbero due
  const inCoda = (st) => st.fase === 'libero' && st.coda;
  const immagine = (c, st, { luogo, da }) => (luogo === 'porta' ? porta(c, st.tFase - da) : liberta(c, st.tFase, luogo === 'ritorno' ? st.tFase - da : null));
  function dipingi(c, st) {
    if (['furgone', 'finita'].includes(st.fase)) furgone(c, st.tFase); else if (inCoda(st)) immagine(c, st, { luogo: CODA[st.coda.n].luogo, da: st.coda.da }); else porta(c, st.tFase);
  }
  // Quanto si vede la scena sopra il campo: 0 = non è ora.
  const quantoFinale = (st) => (!st.rete || !['libero', 'vittoria', 'furgone', 'finita'].includes(st.fase) ? 0 : SFUMA[st.fase] ? Math.min(1, st.tFase / SFUMA[st.fase]) : 1);
  let foglio = null, ferma = null; // per le dissolvenze, k = pixel per unità: la scena che sfuma sopra il campo, e l'ultimo istante dell'immagine di prima
  function aParte(k, disegna, vecchio) { const f = vecchio || tela(W * k, H * k), g = f.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); disegna(g); return f; }
  function finaleVisto(c, st, quanto, k) {
    if (quanto < 1) { foglio = aParte(k, (f) => dipingi(f, st), foglio); c.globalAlpha = quanto; c.drawImage(foglio, 0, 0, W, H); c.globalAlpha = 1; return; }
    foglio = null; c.save(); dipingi(c, st); c.restore();
    // un'immagine dopo l'altra: quella nuova è già sotto, e quella di prima svanisce
    const prima = inCoda(st) && st.coda.prima, q = prima ? (st.tFase - st.coda.da) / (SFUMA[CODA[st.coda.n].luogo] || 1e-9) : 1;
    if (q >= 1) { ferma = null; return; }
    if (!ferma) ferma = aParte(k, (f) => immagine(f, { ...st, tFase: st.coda.da }, prima));
    c.globalAlpha = 1 - q; c.drawImage(ferma, 0, 0, W, H); c.globalAlpha = 1;
  }

  // ---- Le parole.
  // Quello che pensa Peng, in un fumetto: x = verso chi va la punta.
  function fumetto(c, testo, x, t) {
    c.save(); c.font = `27px ${CARATTERE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const puntini = testo.startsWith('....'), righe = puntini ? [testo] : aCapo(c, testo, 330), largo = Math.max(...righe.map((r) => c.measureText(r).width)) + 48, alto = righe.length * 33 + 30;
    const cx = Math.max(largo / 2 + 14, Math.min(W - largo / 2 - 14, x + 50)), y = 236 - alto, molla = 1 + 0.12 * Math.exp(-t * 9) * Math.cos(t * 24), px = Math.max(cx - largo / 2 + 26, Math.min(cx + largo / 2 - 40, x + 6));
    c.translate(px, y + alto); c.scale(molla, molla); c.translate(-px, -y - alto);
    rett(c, cx - largo / 2 - 4, y - 4, largo + 8, alto + 8, 24, NERO); poli(c, [[px - 6, y + alto - 2], [px + 30, y + alto - 2], [px - 9, y + alto + 37]], NERO); rett(c, cx - largo / 2, y, largo, alto, 20, CHIARO); poli(c, [[px - 0.5, y + alto - 3], [px + 22, y + alto - 3], [px - 3, y + alto + 26]], CHIARO);
    c.fillStyle = NERO; if (puntini) { const l = c.measureText(testo).width; c.textAlign = 'left'; c.fillText(testo.slice(0, Math.floor(t / PUNTINO + 0.01)), cx - l / 2, y + alto / 2 - 4); } else righe.forEach((r, i) => c.fillText(r, cx, y + 15 + 33 * (i + 0.5) + 1));
    c.restore();
  }
  // Un cartello dei titoli di coda, sul muro sopra la porta.
  function titolo(c, { sopra, nome, sotto, nota }) {
    const Y = 112; if (nota) { c.save(); c.font = `25px ${CARATTERE}`; const r = aCapo(c, nota, W - 70); c.restore(); r.forEach((v, i) => cartello(c, v, Y + (i - (r.length - 1) / 2) * 33, 25)); return; }
    if (sopra) cartello(c, sopra, Y - 36, 23, '#ffd98a'); cartello(c, nome, sopra ? Y + 8 : Y, 46); if (sotto) cartello(c, sotto, Y + 54, 25);
  }
  // Le scritte della scena, sopra a tutto il resto.
  function didascalia(c, st) {
    c.save(); const va = (q) => { c.globalAlpha = Math.max(0, Math.min(1, q)); };
    if (['furgone', 'finita'].includes(st.fase)) { const q = st.fase === 'finita' ? 9 : st.tFase; va((q - 1) / 0.5); cartello(c, 'Peng è stato catturato', 122, 38); va((q - 2.2) / 0.5); cartello(c, '…ma non si arrende', 164, 24); }
    else if (inCoda(st)) {
      const { n, t, da } = st.coda, q = CODA[n], via = (q.dura - t) / 0.5;
      if (q.punti) { va(Math.min((t - 1) / 0.5, via)); cartello(c, 'Libero!', 84, 64); }
      else if (q.dice) { va(Math.min(t / 0.15, via * 2)); fumetto(c, q.dice, q.luogo === 'ritorno' ? doveTorna(st.tFase - da) : 176, t); }
      else if (q.nome || q.nota) { va(Math.min(t / 0.7, via)); titolo(c, q); }
    }
    c.restore();
  }

  Object.assign(D, { cartello, quantoFinale, finaleVisto, didascalia });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
