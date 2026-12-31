/* Peng: quello che nella stanza agisce su chi ci passa: vento, pozze, letti a molle. */
(function (L) {
  'use strict';
  const { GRAVITA, CAMPO, qui, evento, limita } = L;

  // Pozze: secondi per fermarsi e per partire da piena velocità. Fermarsi o girarsi scivola, partire quasi no:
  // un tocco breve sposta di poco e si riesce sempre a schivare.
  const POZZA = { ferma: 0.45, parte: 0.18 };

  // Letto a molle: sul materasso i gomitoli rimbalzano molto più in alto, ma sempre un po' sotto il soffitto.
  // altezza = di quante volte cresce il rimbalzo, dura = secondi in cui il materasso resta schiacciato (solo per il disegno).
  const LETTO = { altezza: 2, soffitto: 6, dura: 0.45 };

  // Vento a raffiche, una volta per parte: sposta i gomitoli, mai il gatto. Durante l'avviso la girandola gira già dalla
  // parte in cui soffierà. leggero = quanto prende ogni taglia; la spinta resta sotto VX, quindi un gomitolo rallenta ma non torna indietro.
  // inAria, aTerra: quanto sposta gli oggetti che cadono e quelli appoggiati, a terra o su una piattaforma.
  const VENTO = { calma: 3.2, avviso: 1.1, raffica: 3.2, sale: 0.4, inAria: 0.6, aTerra: 0.35, leggero: { XS: 1.2, S: 1, M: 0.8, L: 0.6, XL: 0.45 } };
  const pozza = (st, x) => qui(st.pozze, x);
  const spintaLetto = (r, vr) => Math.sqrt(Math.min(vr * vr * LETTO.altezza, 2 * GRAVITA * (CAMPO.pavimento - 2 * r - LETTO.soffitto)));

  function muoviVento(st, dt) {
    const v = st.vento, prima = v.t, soffia = VENTO.calma + VENTO.avviso;
    v.t += dt;
    if (prima < VENTO.calma && v.t >= VENTO.calma) evento(st, 'avviso', { dir: v.dir });
    if (prima < soffia && v.t >= soffia) evento(st, 'raffica', { dir: v.dir });
    if (v.t >= soffia + VENTO.raffica) { v.t = 0; v.dir = -v.dir; }
    v.vel += ((v.t < VENTO.calma ? 0 : v.t < soffia ? 7 : 17) * v.dir - v.vel) * Math.min(1, dt * 4); v.giro += v.vel * dt;
    v.soffio = limita(Math.min(v.t - soffia, soffia + VENTO.raffica - v.t) / VENTO.sale, 0, 1);
  }

  // Tappeti mobili: portano il gatto e gli oggetti a terra, non i gomitoli, che li toccano solo per un istante. v = pixel al secondo.
  function muoviTappeti(st, dt) {
    const porta = (o, bordo) => { const n = qui(st.tappeti, o.x); if (n) o.x = limita(o.x + n.v * dt, bordo, CAMPO.w - bordo); };
    porta(st.gatto, 18); for (const o of st.oggetti) if (o.terra) porta(o, 18);
  }

  Object.assign(L, { POZZA, LETTO, VENTO, pozza, spintaLetto, muoviVento, muoviTappeti });
})(globalThis.Logica = globalThis.Logica || {});
