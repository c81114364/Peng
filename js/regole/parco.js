/* Peng: quello che c'è nel parco: la ruota panoramica e il cancello. Pezzi e movimenti insieme. */
(function (L) {
  'use strict';
  const { CAMPO, evento } = L, GIRO = 2 * Math.PI;

  // Ruota panoramica: le cabine sono ceste che girano attorno al perno (x, y) a distanza r e restano dritte. periodo = secondi per un giro.
  // Vuota, raccoglie sempre un gomitolo fino a entra pixel di raggio che ci cade dentro. Lo porta su e in cima lo lancia: abbastanza in alto da
  // scavalcare le altre cabine, sennò non scenderebbe più. Un graffio la rovescia prima, e solo così esce quello che c'è nascosto (graffi.js).
  // versa = secondi in cui resta rovesciata e non ferma niente, fondo = quanto è spesso il fondo, sporge = i piccoli non affondano più di così,
  // corre, salta e lancia = velocità di lato e in alto di chi ne esce, con un graffio o in cima.
  const RUOTA = { x: 230, y: 330, r: 140, periodo: 14, w: 66, h: 26, entra: 24, versa: 0.7, fondo: 5, sporge: 3, corre: 105, salta: 60, lancia: 385 };
  const posto = (a) => ({ x: RUOTA.x + Math.cos(a) * RUOTA.r - RUOTA.w / 2, y: RUOTA.y + Math.sin(a) * RUOTA.r - RUOTA.h / 2 });
  const cabine = (n) => Array.from({ length: n }, (_, i) => { const angolo = i * GIRO / n; return { ...posto(angolo), w: RUOTA.w, h: RUOTA.h, angolo, vx: 0, vy: 0, versa: 0, verso: 1, aspetto: 'cabina' }; });
  // Chi è dentro una cabina ha g.cabina = il suo angolo di partenza, che la distingue dalle altre.
  const passeggero = (st, p) => st.gomitoli.find((g) => g.cabina === p.angolo);
  // Un gomitolo tocca una cabina da sopra: ci entra?
  function sale(st, g, p) {
    if (g.r > RUOTA.entra || g.vy < p.vy || Math.abs(g.x - p.x - p.w / 2) > p.w / 2 || passeggero(st, p)) return false;
    g.cabina = p.angolo; evento(st, 'cabina', { x: g.x, y: p.y, dentro: true }); return true;
  }
  function rovescia(st, p, verso, inCima) {
    const g = passeggero(st, p); Object.assign(p, { versa: RUOTA.versa, verso, chiusa: true });
    if (g) Object.assign(g, { cabina: null, vx: RUOTA.corre * verso, vy: p.vy - (inCima ? RUOTA.lancia : RUOTA.salta) });
    for (const o of st.oggetti) if (o.cabina === p.angolo) Object.assign(o, { cabina: null, versato: true });
    evento(st, 'cabina', { x: p.x + p.w / 2, y: p.y, dentro: false });
  }
  function muoviRuota(st, dt) {
    const prima = st.giro, inCima = (p, giro) => Math.floor((p.angolo + giro) / GIRO - 0.75); st.giro += dt * GIRO / RUOTA.periodo;
    for (const p of st.piattaforme) {
      if (p.angolo === undefined) continue;
      const q = posto(p.angolo + st.giro); p.vx = (q.x - p.x) / dt; p.vy = (q.y - p.y) / dt; p.x = q.x; p.y = q.y;
      // Torna dritta quando non c'è nessuno in mezzo, così non sposta di colpo chi le sta passando attraverso.
      if (p.chiusa) { p.versa = Math.max(0, p.versa - dt); p.chiusa = p.versa > 0 || st.gomitoli.some((g) => Math.abs(g.x - p.x - p.w / 2) < p.w / 2 + g.r && Math.abs(g.y - p.y - p.h / 2) < p.h / 2 + g.r); }
      const g = passeggero(st, p); if (!g) continue;
      const x = p.x + p.w / 2, y = p.y + Math.min(RUOTA.h - RUOTA.fondo - g.r, RUOTA.sporge), k = Math.min(1, dt * 14); g.x += p.vx * dt + (x - g.x) * k; g.y += p.vy * dt + (y - g.y) * k; g.vy = p.vy;
      if (inCima(p, st.giro) > inCima(p, prima)) rovescia(st, p, 1, true);
    }
  }

  // Cancello: colonne di celle una sopra l'altra, ognuna chiusa sotto da due sbarre e un lucchetto. Rotto il lucchetto le sbarre si aprono e non fermano
  // più niente: chi era dentro scende, e il lucchetto della cella sopra è a tiro. colonne = per ognuna, a che altezza stanno le sbarre, dall'alto in basso.
  const CANCELLO = { apre: 0.35 };
  const cancello = (colonne, largo) => {
    const s = 10, n = colonne.length, passo = (CAMPO.w - s) / n, w = (passo - s - largo) / 2, fine = (i) => (colonne[i] ? Math.max(...colonne[i]) : 0);
    return [...Array.from({ length: n + 1 }, (_, i) => ({ x: i * passo, y: 0, w: s, h: Math.max(fine(i - 1), fine(i)) + 24, aspetto: 'pilastro' })), ...colonne.flatMap((altezze, i) => altezze.flatMap((y, j) => {
      const x = i * passo + s, cella = i * 10 + j, sbarra = (da, lato) => ({ x: da, y, w, h: 12, aspetto: 'sbarra', cella, lato, apertura: 0 });
      return [sbarra(x, -1), { x: x + w, y: y - 2, w: largo, h: 26, colpi: 1, aspetto: 'lucchetto', cella }, sbarra(x + w + largo, 1)];
    }))];
  };
  function muoviCancello(st, dt) {
    for (const p of st.piattaforme) {
      if (p.apertura === undefined || p.cella === undefined) continue;
      if (p.chiusa) p.apertura = Math.min(1, p.apertura + dt / CANCELLO.apre);
      else if (!st.piattaforme.some((q) => q.colpi && q.cella === p.cella)) { p.chiusa = true; if (p.lato < 0) evento(st, 'cancello', { x: p.x }); }
    }
  }

  // celle = per ogni colonna del cancello, a che altezza sono le sbarre: serve al disegno anche quando sono aperte.
  function preparaParco(st) {
    const celle = []; for (const p of st.piattaforme) if (p.cella !== undefined && p.colpi) (celle[Math.floor(p.cella / 10)] ||= []).push(p.y);
    st.celle = celle; st.giro = 0; st.muove = { ruota: st.piattaforme.some((p) => p.angolo !== undefined), cancello: celle.length > 0 };
  }
  function muoviParco(st, dt) { if (st.muove.ruota) muoviRuota(st, dt); if (st.muove.cancello) muoviCancello(st, dt); }

  Object.assign(L, { RUOTA, cabine, sale, rovescia, cancello, preparaParco, muoviParco });
})(globalThis.Logica = globalThis.Logica || {});
