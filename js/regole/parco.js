/* Peng: quello che c'è nel parco: ruota panoramica, accalappiagatti, zampilli e cancello. Pezzi e movimenti insieme. */
(function (L) {
  'use strict';
  const { CAMPO, GRAVITA, limita, evento } = L, GIRO = 2 * Math.PI;

  // Ruota panoramica: le cabine girano attorno al perno (x, y) a distanza r e restano dritte. periodo = secondi per un giro.
  // Vanno più piano dei gomitoli, che quindi si staccano sempre da quelle che urtano.
  const RUOTA = { x: 230, y: 262, r: 118, periodo: 20, w: 70, h: 22 };
  const posto = (a) => ({ x: RUOTA.x + Math.cos(a) * RUOTA.r - RUOTA.w / 2, y: RUOTA.y + Math.sin(a) * RUOTA.r - RUOTA.h / 2 });
  // chi = una lettera per cabina, partendo da destra e girando in senso orario: c si rompe, f è fissa.
  const cabine = (chi) => [...chi].map((t, i) => { const angolo = i * GIRO / chi.length; return { ...posto(angolo), w: RUOTA.w, h: RUOTA.h, angolo, vx: 0, vy: 0, aspetto: 'cabina', ...(t === 'c' ? { colpi: 1 } : {}) }; });
  function muoviRuota(st, dt) {
    st.giro += dt * GIRO / RUOTA.periodo;
    for (const p of st.piattaforme) if (p.angolo !== undefined) { const q = posto(p.angolo + st.giro); p.vx = (q.x - p.x) / dt; p.vy = (q.y - p.y) / dt; p.x = q.x; p.y = q.y; }
  }

  // Zampilli: a turno, da sinistra a destra. Prima l'acqua ribolle, poi il getto spinge in alto i gomitoli che ha sopra. Il gatto e i graffi ci passano.
  // turno = secondi fra un getto e l'altro, acceso = quanto dura, largo = mezza larghezza, cima = fin dove arriva se non trova prima un ramo, sale = velocità massima che dà.
  const ZAMPILLO = { turno: 2.4, acceso: 1.5, largo: 22, cima: 215, spinta: 1400, sale: 430 };
  // Quale tocca adesso e da quanto: getto = secondi da quando è partito, negativi finché ribolle.
  const zampillo = (z) => ({ ...z.vasche[Math.floor(z.t / ZAMPILLO.turno) % z.vasche.length], getto: z.t % ZAMPILLO.turno - (ZAMPILLO.turno - ZAMPILLO.acceso) });
  function muoviZampilli(st, dt) {
    const z = st.zampilli, prima = zampillo(z).getto; z.t += dt; const { x, cima, getto } = zampillo(z);
    if (prima < 0 && getto >= 0) evento(st, 'zampillo', { x });
    if (getto >= 0) for (const g of st.gomitoli) if (Math.abs(g.x - x) < ZAMPILLO.largo + g.r * 0.5 && g.y > cima && g.vy > -ZAMPILLO.sale) g.vy = Math.max(g.vy - (ZAMPILLO.spinta + GRAVITA) * dt, -ZAMPILLO.sale);
  }

  // L'accalappiagatti: un'ombra a terra segna dov'era il gatto, e dopo avviso secondi lì cala la rete. Resta giù un po' e risale.
  // I gomitoli che ci finiscono dentro restano impigliati dove sono finché non si rialza. mezza e alta = fin dove prende.
  // primo = quando cala la prima volta, ogni = secondi fra una calata e l'altra.
  const RETINO = { primo: 5.5, ogni: 8, avviso: 1.5, giu: 1.6, su: 0.5, mezza: 44, alta: 80, bordo: 54 };
  const nuovoRetino = () => ({ fase: 'attesa', t: RETINO.primo - RETINO.avviso, x: 0, preso: false }); // t = secondi che mancano alla fase dopo
  // Torna true nell'istante in cui cala sul gatto: che cosa succede lo decide partita.js.
  function muoviRetino(st, dt) {
    const r = st.retino; if ((r.t -= dt) > 0) return false;
    if (r.fase === 'attesa') { r.fase = 'ombra'; r.t += RETINO.avviso; r.x = limita(st.gatto.x, RETINO.bordo, CAMPO.w - RETINO.bordo); evento(st, 'reteOmbra', { x: r.x }); }
    else if (r.fase === 'ombra') { r.fase = 'giu'; r.t += RETINO.giu; evento(st, 'reteGiu', { x: r.x }); return Math.abs(st.gatto.x - r.x) < RETINO.mezza; }
    else if (r.fase === 'giu') rialza(r);
    else { r.fase = 'attesa'; r.t += RETINO.ogni - RETINO.avviso - RETINO.giu - RETINO.su; }
    return false;
  }
  function rialza(r) { r.fase = 'su'; r.t = RETINO.su; }
  const impigliato = (st, g) => !!st.retino && st.retino.fase === 'giu' && Math.abs(g.x - st.retino.x) < RETINO.mezza && g.y > CAMPO.pavimento - RETINO.alta;

  // Cancello: celle una accanto all'altra, chiuse da due sbarre e un lucchetto. Rotto il lucchetto le sbarre si aprono e non fermano più niente.
  const CANCELLO = { apre: 0.35 };
  const cancello = (y, n, largo) => {
    const s = 10, passo = (CAMPO.w - s) / n, w = (passo - s - largo) / 2;
    return [...Array.from({ length: n + 1 }, (_, i) => ({ x: i * passo, y: 0, w: s, h: y + 24, aspetto: 'pilastro' })), ...Array.from({ length: n }, (_, i) => {
      const x = i * passo + s, sbarra = (da, lato) => ({ x: da, y, w, h: 12, aspetto: 'sbarra', cella: i, lato, apertura: 0 });
      return [sbarra(x, -1), { x: x + w, y: y - 2, w: largo, h: 26, colpi: 1, aspetto: 'lucchetto', cella: i }, sbarra(x + w + largo, 1)];
    }).flat()];
  };
  function muoviCancello(st, dt) {
    for (const p of st.piattaforme) {
      if (p.apertura === undefined || p.cella === undefined) continue;
      if (p.chiusa) p.apertura = Math.min(1, p.apertura + dt / CANCELLO.apre);
      else if (!st.piattaforme.some((q) => q.colpi && q.cella === p.cella)) { p.chiusa = true; if (p.lato < 0) evento(st, 'cancello', { x: p.x }); }
    }
  }

  // Rami fissi che sporgono dai lati, e un'altalena: assi appese a due corde. corda = dove è legata, contando dall'inizio dell'asse.
  const ramo = (x, y, w) => ({ x, y, w, h: 14, aspetto: 'ramo' });
  const altalena = (x, y, n, w = 36) => Array.from({ length: n }, (_, i) => ({ x: x + i * w, y, w, h: 14, colpi: 1, aspetto: 'asse', ...(i === 0 ? { corda: 9 } : i === n - 1 ? { corda: w - 9 } : {}) }));

  function preparaParco(st, l) {
    const sopra = (x) => Math.max(ZAMPILLO.cima, ...st.piattaforme.filter((p) => !p.colpi && x >= p.x && x <= p.x + p.w).map((p) => p.y + p.h));
    st.giro = 0; st.zampilli = l.zampilli ? { vasche: l.zampilli.map((x) => ({ x, cima: sopra(x) })), t: 0 } : null; st.retino = l.retino ? nuovoRetino() : null;
    st.muove = { ruota: st.piattaforme.some((p) => p.angolo !== undefined), cancello: st.piattaforme.some((p) => p.cella !== undefined) };
  }
  function muoviParco(st, dt) { if (st.muove.ruota) muoviRuota(st, dt); if (st.muove.cancello) muoviCancello(st, dt); if (st.zampilli) muoviZampilli(st, dt); }

  Object.assign(L, { RUOTA, ZAMPILLO, RETINO, cabine, cancello, ramo, altalena, zampillo, preparaParco, muoviParco, muoviRetino, rialza, impigliato });
})(globalThis.Logica = globalThis.Logica || {});
