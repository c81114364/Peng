/* Peng: tastiera e tocco. */
(function (L, D, S, P) {
  'use strict';
  const { inScena } = L;
  const { $, app } = P;

  /* ---------- tastiera: qui solo i tasti del gioco, quelli dei pannelli sono in pannelli.js ---------- */
  const premuti = new Set();
  const comandi = { dir: 0, piano: false, fuoco: false, difesa: false };
  const SINISTRA = ['ArrowLeft', 'KeyA'], DESTRA = ['ArrowRight', 'KeyD'], FUOCO = ['Space', 'ArrowUp', 'KeyW'], DIFESA = ['ArrowDown', 'KeyX', 'KeyS'];
  let ultimaDir = 0;
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    S.sveglia();
    premuti.add(e.code);
    if (P.vista === 'gioco') {
      const tutti = [...SINISTRA, ...DESTRA, ...FUOCO, ...DIFESA];
      if (tutti.includes(e.code)) e.preventDefault();
      if (e.repeat) return;
      if (SINISTRA.includes(e.code)) ultimaDir = -1;
      if (DESTRA.includes(e.code)) ultimaDir = 1;
      if (FUOCO.includes(e.code) || (e.code === 'Enter' && inScena(P.stato))) comandi.fuoco = true;
      if (DIFESA.includes(e.code)) comandi.difesa = true;
    }
  });
  addEventListener('keyup', (e) => premuti.delete(e.code));

  /* ---------- tocco ----------
     Metà sinistra: levetta che nasce dove si appoggia il pollice. Poca inclinazione = passo lento, tanta = corsa.
     A destra i pulsanti: agiscono appena premuti, e tenerli giù non ripete (accorcerebbe da solo l'artiglio appeso). */
  const LEVA = { morto: 7, corsa: 25, torna: 21, raggio: 36 }; // pixel dal centro; torna = sotto, chi correva cammina
  let leva = null, riposo = { x: 0, y: 0 };
  // leva = { id, x, y, dir, piano }: x e y sono il centro. Senza dita sta a riposo nella barra, a far vedere dove mettere il pollice.
  function inclina(x) {
    if (Math.abs(x - leva.x) > LEVA.raggio) leva.x = x - Math.sign(x - leva.x) * LEVA.raggio; // il centro segue il pollice: invertire è subito
    let d = x - leva.x;
    if (d < 0) d /= Math.max(0.25, Math.min(1, leva.x / (LEVA.corsa + 10))); // vicino al bordo dello schermo basta uno spostamento più corto
    const verso = Math.abs(d) < LEVA.morto ? 0 : Math.sign(d), correva = verso !== 0 && verso === leva.dir && !leva.piano;
    leva.dir = verso; leva.piano = Math.abs(d) < (correva ? LEVA.torna : LEVA.corsa);
    const el = $('leva'); el.style.transform = `translate(${leva.x}px, ${leva.y}px)`; el.classList.toggle('corsa', verso !== 0 && !leva.piano);
    el.firstElementChild.style.transform = `translateX(${x - leva.x}px)`;
  }
  function spostaRiposo(x, y) { riposo = { x, y }; if (!leva) lasciaLeva(); }
  function lasciaLeva() { leva = null; const el = $('leva'); el.className = 'riposo'; el.style.transform = `translate(${riposo.x}px, ${riposo.y}px)`; el.firstElementChild.style.transform = ''; }
  app.addEventListener('pointerdown', (e) => {
    S.sveglia(); const avanti = P.vista === 'gioco' && inScena(P.stato) && !e.target.closest('button'); if (avanti) comandi.fuoco = true;
    if (e.pointerType === 'mouse') return;
    if (!P.touch) { P.touch = true; P.misura(); }
    if (P.vista !== 'gioco' || e.target.closest('button')) return;
    e.preventDefault(); if (avanti) return;
    if (e.clientX > app.offsetWidth / 2) return;
    leva = { id: e.pointerId, x: e.clientX, y: e.clientY, dir: 0, piano: true }; $('leva').className = ''; inclina(e.clientX); // vale l'ultimo dito appoggiato
    try { app.setPointerCapture(e.pointerId); } catch (x) { /* il tocco funziona anche senza */ }
  });
  app.addEventListener('pointermove', (e) => { if (leva && e.pointerId === leva.id) inclina(e.clientX); });
  for (const fine of ['pointerup', 'pointercancel']) app.addEventListener(fine, (e) => { if (leva && e.pointerId === leva.id) lasciaLeva(); });
  for (const b of document.querySelectorAll('.azione')) {
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (P.vista !== 'gioco') return; comandi[b.dataset.a] = true; b.classList.add('giu'); });
    for (const fine of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(fine, () => b.classList.remove('giu'));
  }
  addEventListener('blur', () => premuti.clear()); // senza finestra attiva i tasti lasciati non si vedono
  app.addEventListener('contextmenu', (e) => e.preventDefault());

  function leggiDirezione() {
    const s = SINISTRA.some((k) => premuti.has(k)), d = DESTRA.some((k) => premuti.has(k));
    if (s || d) { comandi.dir = s && d ? ultimaDir : s ? -1 : 1; comandi.piano = false; return; }
    comandi.dir = leva ? leva.dir : 0; comandi.piano = !!leva && leva.piano;
  }

  Object.assign(P, { comandi, leggiDirezione, lasciaLeva, spostaRiposo });
})(Logica, Disegno, Suoni, globalThis.Peng = globalThis.Peng || {});
