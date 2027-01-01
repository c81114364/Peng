/* Peng: le scenette di "Come si gioca". Il gatto recita un copione dentro il gioco vero: le regole sono le stesse di una partita. */
(function (L) {
  'use strict';
  const { PASSO, gomitolo, cartone, mensola, nuovaPartita, passo } = L;

  // gomitoli: come in livelli.js. fermi = non si spostano di lato. dura = secondi. copione: [secondi, che cosa fa]: vai = cammina fin lì, piano = a passo lento.
  // testo: { tocco, tasti } quando i comandi cambiano. Se cambia una velocità del gioco il copione può andare fuori tempo: lo dicono le prove.
  const LEZIONI = [
    {
      titolo: 'Muoviti', dura: 6.6, gatto: 230, gomitoli: [['M', 40, 420, 1]],
      testo: { tocco: 'Sposta di poco il pollice sinistro per camminare, di più per correre. Non farti toccare dai gomitoli!', tasti: 'Muoviti con le frecce ← e →. Non farti toccare dai gomitoli!' },
      copione: [[0.5, { vai: 170, piano: true }], [2.1, { vai: 60 }], [3.4, { vai: 220 }], [4.8, { vai: 130, piano: true }]],
    },
    {
      titolo: 'Graffia', dura: 8, gatto: 120, gomitoli: [['M', 230, 400, 1]], fermi: true,
      testo: { tocco: 'Premi il pulsante grande per graffiare verso l’alto. Ogni gomitolo colpito si divide in due, finché i più piccoli spariscono.', tasti: 'Premi Spazio per graffiare verso l’alto. Ogni gomitolo colpito si divide in due, finché i più piccoli spariscono.' },
      copione: [[1, { vai: 230 }], [1.75, { fuoco: true }], [5.8, { fuoco: true }]],
    },
    {
      titolo: 'Rompi i ripiani', dura: 7, gatto: 230, gomitoli: [['S', 340, 330, 1]], fermi: true,
      piattaforme: [cartone(60, 400, 120), mensola(280, 400, 120)], nascosti: [[120, 408, 'doppio']],
      testo: 'I ripiani scuri fermano il graffio. Quelli chiari si rompono e possono nascondere un oggetto.',
      copione: [[0.4, { vai: 340 }], [1.3, { fuoco: true }], [2.2, { vai: 120 }], [3.7, { fuoco: true }]],
    },
    {
      titolo: 'Raccogli gli oggetti', dura: 7, gatto: 50, gomitoli: [['S', 130, 420, 1, 'focus'], ['M', 232, 420, 1]], fermi: true,
      testo: 'Escono dai gomitoli e dai ripiani rotti, ma a terra spariscono dopo pochi secondi. Questo è il Focus: ferma i gomitoli per un po’.',
      copione: [[1, { vai: 130 }], [1.55, { fuoco: true }], [3.8, { vai: 232 }], [4.9, { fuoco: true }]],
    },
    {
      titolo: 'Usa la Difesa', dura: 7, gatto: 230, difesa: 'soffio', gomitoli: [['S', 115, 430, -1], ['S', 345, 430, 1]],
      testo: { tocco: 'Il pulsante piccolo compare quando hai un oggetto Difesa. Dopo l’uso si ricarica col tempo. Questo è il Soffio: respinge i gomitoli.', tasti: 'Con ↓ usi l’oggetto Difesa, se ne hai uno. Dopo l’uso si ricarica col tempo. Questo è il Soffio: respinge i gomitoli.' },
      copione: [[2.1, { difesa: true }], [4.6, { vai: 110 }]],
    },
    {
      titolo: 'Svuota la stanza', dura: 6.5, gatto: 130, gomitoli: [['XS', 300, 480, 1]], fermi: true,
      testo: 'Finiti i gomitoli passi al livello successivo e scegli un miglioramento, che ti resta per tutta la partita. Hai 3 vite: se ne perdi una, perdi anche gli oggetti.',
      copione: [[1.8, { vai: 300 }], [2.7, { fuoco: true }]],
    },
  ];

  // Una scenetta in corso: st = la partita finta, comandi = che cosa sta premendo, luce = per quanto si vede acceso ogni pulsante.
  function nuovaLezione(n) {
    const l = LEZIONI[n], st = nuovaPartita();
    Object.assign(st, { fase: 'gioco', tFase: 0, piattaforme: (l.piattaforme || []).map((p) => ({ ...p })) });
    st.gomitoli = l.gomitoli.map(([t, x, y, v, dentro]) => Object.assign(gomitolo(t, x, y, v), { dentro: dentro || null }, l.fermi && { vx: 0 }));
    for (const [x, y, oggetto] of l.nascosti || []) st.piattaforme.find((p) => x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h).nascosto = [oggetto];
    st.gatto.x = l.gatto; st.caselle.difesa = l.difesa || null;
    return { n, st, t: 0, vai: null, piano: false, copione: [...l.copione], comandi: { dir: 0, piano: false, fuoco: false, difesa: false }, luce: { fuoco: 0, difesa: 0 } };
  }

  // Un passo di gioco. Restituisce false quando la scenetta è finita.
  function passoLezione(z) {
    const k = z.comandi, x = z.st.gatto.x; k.fuoco = k.difesa = false;
    while (z.copione.length && z.copione[0][0] <= z.t) { const [, fa] = z.copione.shift(); if (fa.vai !== undefined) { z.vai = fa.vai; z.piano = !!fa.piano; } k.fuoco = !!fa.fuoco; k.difesa = !!fa.difesa; }
    if (z.vai !== null && Math.abs(z.vai - x) < 2) z.vai = null;
    k.dir = z.vai === null ? 0 : Math.sign(z.vai - x); k.piano = z.piano;
    for (const b of ['fuoco', 'difesa']) z.luce[b] = k[b] ? 0.3 : Math.max(0, z.luce[b] - PASSO);
    passo(z.st, k, PASSO); z.t += PASSO;
    return z.t < LEZIONI[z.n].dura;
  }

  Object.assign(L, { LEZIONI, nuovaLezione, passoLezione });
})(globalThis.Logica = globalThis.Logica || {});
