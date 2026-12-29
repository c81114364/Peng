/* Peng: i punti e le vite che si guadagnano facendoli. */
(function (L) {
  'use strict';
  const { evento } = L;

  // Più il gomitolo è piccolo, più vale. I punti non si perdono mai, nemmeno morendo.
  const PUNTI = { XL: 50, L: 100, M: 150, S: 200, XS: 300 };
  // A fine livello: punti per ogni secondo risparmiato su entro, e un premio se il gatto non è mai stato toccato.
  const BONUS = { secondo: 20, entro: 60, intatto: 500 };
  // Una vita ogni tot punti fino a una certa quota, poi più di rado.
  const VITE_EXTRA = { ogni: 25000, fino: 100000, poi: 50000 };

  // A quanti punti arriva la vita extra numero n, contando da zero.
  function sogliaVita(n) {
    const prime = VITE_EXTRA.fino / VITE_EXTRA.ogni;
    return n < prime ? VITE_EXTRA.ogni * (n + 1) : VITE_EXTRA.fino + VITE_EXTRA.poi * (n - prime + 1);
  }

  function guadagna(st, quanti) {
    st.punti += quanti;
    while (st.punti >= sogliaVita(st.viteExtra)) {
      st.viteExtra++;
      st.vite++;
      evento(st, 'vitaExtra', { x: st.gatto.x });
    }
  }

  const bonusLivello = (st) => ({ veloce: Math.max(0, Math.round(BONUS.entro - st.tempoLivello)) * BONUS.secondo, intatto: st.intatto ? BONUS.intatto : 0 });

  Object.assign(L, { PUNTI, BONUS, VITE_EXTRA, sogliaVita, guadagna, bonusLivello });
})(globalThis.Logica = globalThis.Logica || {});
