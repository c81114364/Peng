/* Peng: le taglie dei gomitoli e come rimbalzano. */
(function (L) {
  'use strict';
  const { GRAVITA, VENTO, CAMPO, LETTO, nuovoId, limita, pozza, evento, qui, spintaLetto, sale } = L;

  const VX = 105;          // velocità orizzontale, uguale per tutte le taglie

  // r = raggio, rimbalzo = altezza raggiunta dopo aver toccato il pavimento
  const TAGLIE = ['XS', 'S', 'M', 'L', 'XL'];
  const GOMITOLI = {
    XS: { r: 9, rimbalzo: 120 },
    S: { r: 15, rimbalzo: 188 },
    M: { r: 24, rimbalzo: 278 },
    L: { r: 36, rimbalzo: 375 },
    XL: { r: 50, rimbalzo: 450 },
  };
  for (const t of TAGLIE) GOMITOLI[t].vr = Math.sqrt(2 * GRAVITA * GOMITOLI[t].rimbalzo);
  const CALATA = 80;       // in Panico, velocità con cui un gomitolo scende dal soffitto appeso al filo
  const URTO = { su: 430, giu: 260 }; // il treno che arriva addosso a un gomitolo lo fa saltare sopra il tetto o tuffare sotto, dalla parte più vicina
  const VR_MIN = Math.sqrt(2 * GRAVITA * 45); // rimbalzo minimo sulle piattaforme
  function gomitolo(t, x, y, verso, vy) {
    return { id: nuovoId(), t, x, y, vx: VX * verso, vy: vy || 0, r: GOMITOLI[t].r, rot: x * 0.05, scampo: 0, paura: 0, libero: false, dentro: null, arriva: false, giro: null, sopra: [-1, -1], sotto: [-1, -1], fessura: {}, cabina: null, versato: false };
  }

  // Un cuscino in caduta conta: ha dentro due gomitoli.
  const finiti = (st) => !st.gomitoli.length && !st.bucato.length && !st.cuscini.length;

  function urtaPiattaforme(st, g) {
    const r = g.r, vr = GOMITOLI[g.t].vr; let davanti = false;
    for (const p of st.piattaforme) {
      if (p.chiusa) continue;
      const cx = limita(g.x, p.x, p.x + p.w), cy = limita(g.y, p.y, p.y + p.h);
      const dx = g.x - cx, dy = g.y - cy, d2 = dx * dx + dy * dy;
      if (d2 >= r * r) continue;
      if (p.scarto !== undefined && (g.scavalca || (p.vx > 0 && (!d2 || (dx > 0 && dx > Math.abs(dy)))))) { // finché scavalca gli passa davanti, così nessuno viene schiacciato né spostato di colpo
        if (!g.scavalca) { g.vy = g.y < p.y + p.h / 2 ? -URTO.su : URTO.giu; g.vx = Math.abs(g.vx); evento(st, 'investito', { x: g.x, y: g.y, t: g.t }); }
        g.scavalca = davanti = true; continue;
      }
      let nx = 0, ny = g.y < p.y + p.h / 2 ? -1 : 1;
      if (d2 > 0) {
        const d = Math.sqrt(d2);
        nx = dx / d; ny = dy / d;
        g.x = cx + nx * r; g.y = cy + ny * r;
      } else g.y = ny < 0 ? p.y - r : p.y + p.h + r;
      if (Math.abs(ny) >= Math.abs(nx)) {
        if (p.angolo !== undefined && ny < 0 && sale(st, g, p)) return;
        // Sopra la piattaforma il gomitolo conserva l'energia che ha, misurata rispetto a lei: su una cesta che scende non prende la rincorsa.
        if (ny < 0 && g.vy > (p.vy || 0)) g.vy = (p.vy || 0) - limita(g.vy - (p.vy || 0), VR_MIN, vr);
        else if (ny > 0 && g.vy < 0) g.vy = -g.vy;
        if (nx) g.fessura = { ...g.fessura, [ny > 0 ? 'su' : 'giu']: { quando: st.mondo, y: cy, lato: Math.sign(nx) } };
      } else {
        if (nx * g.vx < 0) g.vx = -g.vx;
        (ny < 0 ? g.sopra : g.sotto)[nx > 0 ? 0 : 1] = st.mondo; // quando ha toccato il bordo di sinistra e quello di destra, standoci sopra o sotto
        // Fra la piattaforma e la parete del campo non ci passa: rimbalza sullo spigolo, invece di infilarsi a forza.
        if ((nx < 0 ? p.x : CAMPO.w - p.x - p.w) < 2 * r) { if (ny < 0 && g.vy > 0) g.vy = -limita(g.vy, VR_MIN, vr); else if (ny > 0 && g.vy < 0) g.vy = -g.vy; }
      }
    }
    if (!davanti) g.scavalca = false;
    // Tocca quasi insieme i due bordi di un buco più stretto di lui: rimbalza, altrimenti ci resterebbe incastrato.
    const incastrato = (bordi) => st.mondo - Math.min(...bordi) < 0.05;
    if (g.vy > 0 && incastrato(g.sopra)) g.vy = -limita(g.vy, VR_MIN, vr);
    else if (g.vy < 0 && incastrato(g.sotto)) g.vy = -g.vy;
    // Lo stesso con una fessura in un muro: se tocca insieme lo spigolo di sopra e quello di sotto e non ci passa, torna indietro.
    const { su, giu } = g.fessura;
    if (su && giu && su.lato === giu.lato && giu.y - su.y < 2 * r && st.mondo - Math.min(su.quando, giu.quando) < 0.05) g.vx = su.lato * Math.abs(g.vx);
  }

  function muoviGomitolo(st, g, dt) {
    if (g.cabina !== null) return; // lo porta la ruota panoramica
    const r = g.r, vr = GOMITOLI[g.t].vr;
    if (g.arriva) { g.y += CALATA * (st.panico ? st.panico.fretta : 1) * dt; g.arriva = g.y < r + 10; return; } // in Panico e nel menu: appeso al filo, non è ancora in gioco
    if (st.vento) g.x += st.vento.dir * st.vento.soffio * st.vento.forza * VENTO.leggero[g.t] * dt;
    g.x += g.vx * dt;
    g.y += g.vy * dt + 0.5 * GRAVITA * dt * dt;
    g.vy += GRAVITA * dt;
    g.rot += (g.vx / r) * dt;

    urtaPiattaforme(st, g);
    if (g.x < r) { g.x = r; g.vx = Math.abs(g.vx); }
    if (g.x > CAMPO.w - r) { g.x = CAMPO.w - r; g.vx = -Math.abs(g.vx); }
    if (g.y < r) { g.y = r; g.vy = Math.abs(g.vy); }
    // Sul pavimento l'altezza del rimbalzo dipende solo dalla taglia, e dal letto se c'è.
    if (g.y > CAMPO.pavimento - r) {
      g.y = CAMPO.pavimento - r; g.vy = -vr; g.versato = false;
      if (g.giro) g.giro = [...g.giro.slice(1), g.giro[0]]; // uno speciale di Panico: a ogni rimbalzo mostra un'altra cosa
      if (pozza(st, g.x)) evento(st, 'schizzo', { x: g.x, r });
      const l = qui(st.letti, g.x);
      if (l) {
        g.vy = -spintaLetto(r, vr);
        Object.assign(l, { colpo: LETTO.dura, dove: g.x, peso: r });
        evento(st, 'molla', { x: g.x, t: g.t });
      }
    }
  }

  Object.assign(L, { TAGLIE, GOMITOLI, gomitolo, finiti, urtaPiattaforme, muoviGomitolo });
})(globalThis.Logica = globalThis.Logica || {});
