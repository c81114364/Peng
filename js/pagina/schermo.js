/* Peng: quanto è grande il campo e dove stanno i comandi, su ogni schermo. */
(function (L, D, S, P) {
  'use strict';
  const { CAMPO } = L;
  const { $, app, campo, spostaRiposo } = P;

  /* Il campo è una colonna alta. Col tocco i comandi stanno in una barra sotto il campo, su due righe: livello, vite e pausa, poi levetta
     e pulsanti. Se lo schermo è largo, come un telefono girato o un tablet, vanno ai fianchi: vince la disposizione con il campo più grande.
     Il pavimento sotto il gatto si può tagliare un po' (SOTTO). I comandi stanno sopra gli ultimi pixel (FONDO): lì Android ascolta i
     suoi gesti per cambiare app e una pagina non può spegnerli. Con la tastiera il campo sta al centro, livello e oggetti ai lati. */
  const TASTO = 84, FONDO = 36, SOTTO = CAMPO.pavimento + 10, FIANCO = 170, PIXEL_MASSIMI = 2.6e6;
  function inquadra(w, h, tacca) {
    const piccolo = Math.min(TASTO, 0.19 * w), righe = Math.max(piccolo + 112, Math.min(210, 0.22 * h));
    const sotto = Math.min(w / CAMPO.w, (h - righe) / SOTTO), accanto = Math.min((w - 2 * FIANCO) / CAMPO.w, h / SOTTO);
    const fianchi = accanto > sotto, s = fianchi ? accanto : sotto, x = (w - CAMPO.w * s) / 2, alto = Math.min(CAMPO.h * s, fianchi ? h : h - righe);
    if (fianchi) return { s, x, y: (h - alto) / 2, fianchi, fianco: x, barra: 0, tasto: Math.min(TASTO, (x - 44) / 1.84), alza: FONDO, leva: Math.min(x / 2, 120) };
    const barra = righe + Math.max(0, Math.min(h - righe - alto - tacca, 90)); // lo spazio che avanza va prima sotto la fotocamera, poi alla barra, poi ancora sopra il campo
    return { s, x, y: h - barra - alto, fianchi, fianco: 0, barra, tasto: piccolo, alza: barra - 72 - piccolo, leva: 96 };
  }
  // Strisciando da un bordo Android rimette la sua barra per 3 secondi e la finestra si restringe. Il gioco non la segue: resta com'è,
  // un po' coperto in basso dove ci sono solo i comandi. Se la finestra resta piccola, allora si adatta.
  const BREVE = { w: 60, h: 80, attesa: 4500 };
  let finestra = null; // { w, h, fino }: l'ultima misura buona e fino a quando tenerla
  function guardaFinestra() {
    const w = innerWidth, h = innerHeight, f = finestra, ora = performance.now();
    if (P.touch && f && w <= f.w && h <= f.h && (w < f.w || h < f.h) && f.w - w <= BREVE.w && f.h - h <= BREVE.h) {
      if (!f.fino) { f.fino = ora + BREVE.attesa; setTimeout(misura, BREVE.attesa + 50); }
      if (ora < f.fino) return f;
    }
    return finestra = { w, h, fino: 0 };
  }
  function misura() {
    const { w, h } = guardaFinestra();
    // Con la tastiera: il campo fra due colonne di almeno 150 pixel oppure, se verrebbe più grande, con tutto sopra.
    const lati = Math.min(w - 2 * 150 - 60, (h - 32) * CAMPO.w / CAMPO.h), sopra = Math.min(w - 44, (h - 208) * CAMPO.w / CAMPO.h), largo = lati >= sopra;
    app.style.width = w + 'px'; app.style.height = h + 'px';
    const dpr = Math.min(devicePixelRatio || 1, 3), tacca = parseFloat(getComputedStyle(app).getPropertyValue('--tacca')) || 0, q = P.touch && inquadra(w, h, tacca);
    for (const [k, v] of Object.entries({ touch: P.touch, fianchi: q && q.fianchi, largo: !P.touch && largo, stretto: !P.touch && !largo, alto: w < h, basso: h < 390 })) app.classList.toggle(k, !!v);
    if (q) {
      const d = Math.min(dpr, Math.sqrt(PIXEL_MASSIMI / (w * h)));
      campo.style.width = w + 'px'; campo.style.height = h + 'px'; campo.width = Math.round(w * d); campo.height = Math.round(h * d);
      P.scala = q.s * d; P.quadro = { x: Math.round(q.x * d), y: Math.round(q.y * d), w: campo.width, h: campo.height, scala: P.scala };
      for (const k of ['barra', 'tasto', 'alza', 'fianco']) app.style.setProperty('--' + k, q[k] + 'px');
      spostaRiposo(q.leva, h - q.alza - q.tasto / 2);
    } else {
      const fw = Math.max(200, Math.floor(largo ? lati : sopra));
      campo.style.width = fw + 'px'; campo.style.height = fw * CAMPO.h / CAMPO.w + 'px';
      campo.width = Math.round(fw * dpr); campo.height = Math.round(fw * CAMPO.h / CAMPO.w * dpr);
      P.scala = campo.width / CAMPO.w; P.quadro = null;
    }
    if (app.dataset.vista === 'titolo') {
      const m = $('manifesto'); m.width = Math.round(w * dpr); m.height = Math.round(h * dpr);
      D.manifesto(m.getContext('2d'), w, h, dpr);
    }
  }

  addEventListener('resize', misura);

  // Installato come app è già a schermo intero; su iPhone il browser non lo permette. In quei casi il pulsante non serve.
  const installata = matchMedia('(display-mode: fullscreen)'), schermoPossibile = () => !!document.fullscreenEnabled && (!installata.matches || !!document.fullscreenElement);
  const nomeSchermo = () => (document.fullscreenElement ? 'Esci da schermo intero' : 'Schermo intero');
  async function schermoIntero() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (P.touch && innerHeight > innerWidth) await screen.orientation.lock('portrait'); }
    } catch (x) { /* non permesso qui: si gioca nella finestra */ }
  }

  Object.assign(P, { misura, schermoPossibile, nomeSchermo, schermoIntero });
})(Logica, Disegno, Suoni, globalThis.Peng = globalThis.Peng || {});
