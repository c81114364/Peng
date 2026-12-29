/* Peng: quello che resta sul telefono o sul computer fra una visita e l'altra. */
(function (globale) {
  'use strict';
  // La memoria può mancare o essere piena, per esempio in una finestra anonima: si gioca lo stesso.
  function leggi(chiave) { try { return localStorage.getItem('peng.' + chiave); } catch (e) { return null; } }
  function scrivi(chiave, valore) { try { localStorage.setItem('peng.' + chiave, valore); } catch (e) { /* si perde solo il ricordo */ } }
  globale.Memoria = { leggi, scrivi };
})(window);
