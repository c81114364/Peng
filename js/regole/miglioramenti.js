/* Peng: i miglioramenti che si scelgono a fine livello. */
(function (L) {
  'use strict';

  const STATISTICHE = {
    gatto: { nome: 'Zampe veloci', testo: 'Velocità del gatto', passo: 0.04 },
    graffio: { nome: 'Graffio rapido', testo: 'Velocità dei graffi', passo: 0.05 },
    durata: { nome: 'Sguardo Fisso', testo: 'Durata degli effetti', passo: 0.05 },
  };
  const GRADO_MAX = 10; // al massimo: gatto 280, graffio 1008, focus 6 s, erba gatta 12 s

  const alMassimo = (st) => Object.values(st.gradi).every((g) => g >= GRADO_MAX);

  Object.assign(L, { STATISTICHE, GRADO_MAX, alMassimo });
})(globalThis.Logica = globalThis.Logica || {});
