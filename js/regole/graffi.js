/* Peng: i graffi: lancio, salita, che cosa succede quando colpiscono una piattaforma o un gomitolo. */
(function (L) {
  'use strict';
  const { STATISTICHE, CAMPO, ZAMPATA, STANZE, scenario, CUSCINO, TAGLIE, GOMITOLI, SPINTA, PANCIA, nuovoId, evento, gomitolo, limita,
    lasciaScelti, dividiContenuto, rovescia, cambiaLuce, PUNTI, guadagna } = L;

  const GRAFFIO = { v: 672, partenza: 52, appeso: 3, sconto: 1, taglio: 0.3, unghia: 6.4 }; // unghia = quanto distano dal centro le due unghie ai lati, sconto = secondi tolti da ogni colpo dato mentre è occupato, taglio = pausa fra una sforbiciata e l'altra
  const velocitaGraffio = (st) => GRAFFIO.v * (1 + st.gradi.graffio * STATISTICHE.graffio.passo);

  function toccaFilo(g, a) {
    const dx = g.x - a.x, dy = Math.min(0, g.y - a.y);
    return dx * dx + dy * dy < g.r * g.r;
  }

  function spara(st) {
    const max = st.caselle.graffio === 'doppio' ? 2 : 1;
    if (st.graffi.length >= max) return false;
    st.graffi.push({ id: nuovoId(), x: st.gatto.x, y: CAMPO.pavimento - GRAFFIO.partenza, tipo: st.caselle.graffio, appeso: 0, resta: GRAFFIO.appeso });
    st.gatto.sparo = ZAMPATA;
    st.lanci++;
    evento(st, 'sparo', { x: st.gatto.x, materiale: STANZE[scenario(st).stanza].materiale });
    return true;
  }

  // Quando l'artiglio è appeso ogni colpo a vuoto gli toglie tempo: un graffio sbagliato si corregge insistendo, e l'ultimo colpo
  // fa partire quello nuovo. Mentre sale no: i colpi dati in anticipo lo farebbero sparire appena arriva in cima.
  function accorcia(st) {
    const a = st.graffi.find((g) => g.tipo === 'artiglio' && g.appeso > 0 && g.resta > 0);
    if (!a) return;
    a.resta -= GRAFFIO.sconto;
    a.appeso = Math.max(a.resta, 1e-6);
    evento(st, 'accorciato', { x: a.x, y: a.y });
  }

  // Restituisce false quando il graffio è finito.
  function muoviGraffio(st, a, dt) {
    if (a.appeso > 0) return (a.appeso = a.resta -= dt) > 0;
    const prima = a.y;
    a.y -= velocitaGraffio(st) * dt;
    const aggancia = (y) => {
      a.y = y;
      if (a.tipo !== 'artiglio') return false;
      a.appeso = a.resta;
      evento(st, 'aggancio', { x: a.x, y });
      return true;
    };
    // Conta il pezzo sopra l'unghia di mezzo; se lì c'è un buco, quello che si può rompere toccato dalle unghie ai lati.
    // Altrimenti, sparando fra due pezzi, il graffio passerebbe sopra a quello rimasto senza romperlo.
    let p = null, vicino = Infinity;
    for (const q of st.piattaforme) {
      const sotto = q.y + q.h, lato = Math.max(0, q.x - a.x, a.x - q.x - q.w);
      // A una cesta che scende incontro al graffio si lascia un pixel: fra un passo e l'altro si sono già incrociati.
      if (q.chiusa || lato >= vicino || lato > (q.colpi ? GRAFFIO.unghia : 0) || prima < sotto - (q.corsa || q.angolo !== undefined ? 1 : 0) || a.y > sotto) continue;
      p = q; vicino = lato;
    }
    if (p) {
      if (p.angolo !== undefined) { // una cabina della ruota: colpita a sinistra versa a destra, e viceversa. Quello che c'era nascosto cade fino a terra
        rovescia(st, p, a.x < p.x + p.w / 2 ? 1 : -1); const gia = st.oggetti.length; lasciaScelti(st, p.nascosto || [], p.x + p.w / 2, p.y);
        for (const o of st.oggetti.slice(gia)) o.versato = true; p.nascosto = null; return false;
      }
      if (p.aspetto === 'semaforo' && st.semaforo.luce === 'verde') { cambiaLuce(st, 'rosso'); return false; }
      if (!p.colpi) return aggancia(p.y + p.h);
      evento(st, p.colpi > 1 ? 'crepa' : 'rottura', { x: p.x, y: p.y, w: p.w, h: p.h, aspetto: p.aspetto, rovinata: !!p.rovinata });
      if (--p.colpi) Object.assign(p, { rovinata: true }, p.resto);
      else {
        st.piattaforme.splice(st.piattaforme.indexOf(p), 1);
        const l = scenario(st), intere = st.piattaforme.filter((q) => q.colpi);
        const premi = [intere.length ? [] : l.tutteRotte, p.dentro && !intere.some((q) => q.dentro === p.dentro) ? l.gruppoRotto : []].flat().filter(Boolean);
        lasciaScelti(st, [...(p.nascosto || []), ...premi], p.x + p.w / 2, p.y, Math.max(50, p.w / 2)); // se sono più d'uno, ben separati
        if (p.aspetto === 'cuscino') st.cuscini.push({ x: p.x + (p.w - CUSCINO.w) / 2, y: p.y, vy: 0, ...CUSCINO });
      }
      return false;
    }
    return a.y <= 0 ? aggancia(0) : true;
  }

  function scoppia(st, g, tiragraffi) {
    st.gomitoli.splice(st.gomitoli.indexOf(g), 1);
    st.colpi++;
    const i = TAGLIE.indexOf(g.t), dentro = dividiContenuto(g.dentro, tiragraffi && i > 1);
    if (i > 0) {
      const t = TAGLIE[tiragraffi ? Math.max(0, i - 2) : i - 1];
      const r = GOMITOLI[t].r;
      for (const v of [-1, 1]) {
        const nuovo = gomitolo(t, limita(g.x + v * r * 0.7, r, CAMPO.w - r), Math.max(r, g.y), v, -SPINTA); // in Panico si può colpirlo mentre entra dal soffitto
        nuovo.scampo = PANCIA.scampo; nuovo.dentro = (v < 0 ? dentro.sx : dentro.dx) || null;
        st.gomitoli.push(nuovo);
      }
    }
    evento(st, 'scoppio', { x: g.x, y: g.y, t: g.t, punti: PUNTI[g.t] });
    guadagna(st, PUNTI[g.t]);
    lasciaScelti(st, dentro.qui, g.x, g.y);
  }

  // Le forbici: una taglia alla volta, tutti insieme, finché restano solo XS. Chi è nel tubo delle lavatrici è tagliato quando esce.
  function taglia(st) {
    const grandi = st.gomitoli.filter((g) => g.t !== 'XS');
    if (!grandi.length && !st.bucato.some((b) => b.g.t !== 'XS')) { st.taglio = null; return; }
    for (const g of grandi) { st.lanci++; scoppia(st, g, false); } // un colpo per taglio, come le zampate della pancia
    st.taglio = GRAFFIO.taglio;
  }

  Object.assign(L, { GRAFFIO, velocitaGraffio, toccaFilo, spara, accorcia, muoviGraffio, scoppia, taglia });
})(globalThis.Logica = globalThis.Logica || {});
