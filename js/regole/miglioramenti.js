/* Peng: i miglioramenti che si scelgono a fine livello. */
(function (L) {
  'use strict';

  // passo = quanto aggiunge ogni grado, massimo = quanti gradi ci sono. In fondo si arriva a: gatto 280, graffio 1008, focus 6 s, erba gatta 12 s.
  // Le prime due hanno pochi gradi e grandi: con dieci piccoli la differenza non si sentiva.
  const STATISTICHE = {
    gatto: { nome: 'Zampe veloci', testo: 'Velocità del gatto', passo: 0.4 / 3, massimo: 3 },
    graffio: { nome: 'Graffio rapido', testo: 'Velocità dei graffi', passo: 0.1, massimo: 5 },
    durata: { nome: 'Sguardo Fisso', testo: 'Durata effetti', passo: 0.05, massimo: 10 },
  };

  const pieno = (gradi, k) => gradi[k] >= STATISTICHE[k].massimo;
  const alMassimo = (st) => Object.keys(STATISTICHE).every((k) => pieno(st.gradi, k));

  Object.assign(L, { STATISTICHE, pieno, alMassimo });
})(globalThis.Logica = globalThis.Logica || {});
