/* Peng: il menu principale, dove dietro alle scritte gioca il computer. Le regole sono in js/regole/vetrina.js. */
(function (L, D, S, P) {
  'use strict';
  const { CAMPO, PASSO, nuovaVetrina, passoVetrina } = L;
  const { $, app, calmo, PUBBLICA, reagisci, muoviEffetti, disegnaEffetti } = P;

  const tela = $('manifesto'), testo = document.querySelector('#titolo .testo'), PIXEL_MASSIMI = 2.6e6;
  // In verticale ci sono tre disposizioni da confrontare: 1 = come in partita, con i pulsanti sotto; 2 = in cornice sotto le scritte;
  // 3 = tutto largo, dietro alle scritte. Il pulsante per passare dall'una all'altra c'è solo fuori dal sito pubblico.
  const DISPOSIZIONI = 3;
  let scena = null, resto = 0, orologio = 0, posto = null, quale = 1;

  // Dove sta il campo: { s, x, y } in pixel della pagina. Con lo schermo largo sta a destra delle scritte.
  function disponi(w, h) {
    const t = testo.getBoundingClientRect(), base = app.getBoundingClientRect().top;
    if (w > h) { const s = Math.min((h - 28) / CAMPO.h, (w - t.right - 40) / CAMPO.w); return { s, x: t.right + (w - t.right - CAMPO.w * s) / 2, y: (h - CAMPO.h * s) / 2 }; }
    if (quale === 1) { const giu = [...testo.children].find((e) => e.tagName !== 'H1' && e.offsetHeight).getBoundingClientRect().top - base - 12, s = Math.min(w / CAMPO.w, giu / CAMPO.h); return { s, x: (w - CAMPO.w * s) / 2, y: giu - CAMPO.h * s }; }
    if (quale === 2) { const su = t.bottom - base + 6, s = Math.min((w - 36) / CAMPO.w, (h - su - 22) / CAMPO.h); return { s, x: (w - CAMPO.w * s) / 2, y: h - 16 - CAMPO.h * s }; }
    const s = w / CAMPO.w; return { s, x: 0, y: h - CAMPO.h * s };
  }
  function misuraVetrina(w, h, dpr) {
    app.dataset.menu = quale; $('bDisposizione').hidden = PUBBLICA || w > h; $('bDisposizione').textContent = `Menu ${quale} di ${DISPOSIZIONI}`;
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
  function cambiaDisposizione() { quale = quale % DISPOSIZIONI + 1; P.misura(); }

  Object.assign(P, { misuraVetrina, muoviVetrina, cambiaDisposizione });
})(Logica, Disegno, Suoni, globalThis.Peng = globalThis.Peng || {});
