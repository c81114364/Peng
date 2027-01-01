/* Peng: le misure del campo e gli attrezzi che servono a tutte le regole.
   Le regole non toccano la pagina: girano uguali nel browser e nelle prove con Node.
   Ogni file aggiunge a Logica quello che offre e prende il resto dai file caricati prima (ordine in index.html). */
(function (L) {
  'use strict';

  // Campo stretto e alto. Il punto più alto a cui arriva un gomitolo rimbalzando da terra è 585 dal pavimento, la metà di
  // un XL colpito in cima al rimbalzo: il soffitto sta appena sopra. I letti portano i gomitoli grandi quasi fin lì, non oltre.
  const CAMPO = { w: 460, h: 638, pavimento: 600 };
  const GRAVITA = 520;
  const PASSO = 1 / 120;
  const SPINTA = 225;      // saltino dei due gomitoli appena divisi

  const FASI = { pronti: 1.1, colpito: 1.3, cattura: 2.2, ripulito: 2, risveglio: 3.2, parte: 2.2, ripresa: 5.4, avvista: 2.8, libero: 8, furgone: 8 }; // le ultime tre nel livello finale (finale.js)
  const limita = (v, a, b) => Math.max(a, Math.min(b, v));

  let contatore = 0;
  const nuovoId = () => ++contatore;

  function fase(st, f) { st.fase = f; st.tFase = 0; }
  function evento(st, tipo, dati) { st.eventi.push(Object.assign({ tipo }, dati)); }

  const qui = (zone, x) => zone.find((p) => x >= p.x && x <= p.x + p.w);

  function filtraGraffi(st, continua) {
    st.graffi = st.graffi.filter((a) => {
      if (continua(a)) return true;
      st.segni.push({ id: a.id, x: a.x, y: a.y });
      return false;
    });
  }

  // Numeri a caso ripetibili: con lo stesso seme esce la stessa serie. p = chi tiene il seme.
  function caso(p) {
    const a = p.seme = (p.seme + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  Object.assign(L, { CAMPO, GRAVITA, PASSO, SPINTA, FASI, limita, nuovoId, fase, evento, caso, qui, filtraGraffi });
})(globalThis.Logica = globalThis.Logica || {});
