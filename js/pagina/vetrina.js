/* Peng: il menu principale, dove dietro alle scritte gioca il computer. Le regole sono in js/regole/vetrina.js. */
(function (L, D, S, P) {
  'use strict';
  const { CAMPO, PASSO, nuovaVetrina, passoVetrina } = L;
  const { $, app, calmo, PIXEL_MASSIMI, reagisci, muoviEffetti, disegnaEffetti } = P;

  const tela = $('manifesto'), testo = document.querySelector('#titolo .testo');
  let scena = null, resto = 0, orologio = 0, posto = null;

  // Dove sta il campo: { s, x, y } in pixel della pagina. Con lo schermo largo sta a destra delle scritte; in verticale come in partita, sopra i pulsanti.
  function disponi(w, h) {
    const t = testo.getBoundingClientRect(), base = app.getBoundingClientRect().top;
    if (w > h) { const s = Math.min((h - 28) / CAMPO.h, (w - t.right - 40) / CAMPO.w); return { s, x: t.right + (w - t.right - CAMPO.w * s) / 2, y: (h - CAMPO.h * s) / 2 }; }
    const giu = [...testo.children].find((e) => e.tagName !== 'H1' && e.offsetHeight).getBoundingClientRect().top - base - 12, s = Math.min(w / CAMPO.w, giu / CAMPO.h);
    return { s, x: (w - CAMPO.w * s) / 2, y: giu - CAMPO.h * s };
  }
  function misuraVetrina(w, h, dpr) {
    const d = Math.min(dpr, Math.sqrt(PIXEL_MASSIMI / (w * h))), p = disponi(w, h);
    tela.width = Math.round(w * d); tela.height = Math.round(h * d);
    posto = { scala: p.s * d, quadro: { x: Math.round(p.x * d), y: Math.round(p.y * d), w: tela.width, h: tela.height } };
    scena = scena || nuovaVetrina();
    disegna();
  }
  const disegna = () => D.scena(tela.getContext('2d'), scena.st, posto.scala, orologio, disegnaEffetti, posto.quadro);
  // Un fotogramma, senza suoni. Chi ha chiesto meno movimento vede la scena ferma.
  function muoviVetrina(dt) {
    if (calmo) return;
    orologio += dt; resto += dt; while (resto >= PASSO / 2) { resto -= PASSO; passoVetrina(scena); }
    for (const e of scena.st.eventi.splice(0)) reagisci(e, true);
    muoviEffetti(dt); disegna();
  }

  // Un pulsante che compare o il record che cambia spostano le scritte: il campo si riadatta.
  if (window.ResizeObserver) { const o = new window.ResizeObserver(() => { if (posto && app.dataset.vista === 'titolo') P.misura(); }); for (const e of testo.children) o.observe(e); }

  Object.assign(P, { misuraVetrina, muoviVetrina });
})(Logica, Disegno, Suoni, globalThis.Peng = globalThis.Peng || {});
