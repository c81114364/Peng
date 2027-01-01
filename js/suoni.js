/* Peng: effetti sonori sintetizzati, nessun file audio. */
(function (globale) {
  'use strict';
  const VOLUMI = [0, 0.3, 0.6, 1]; // spento, basso, medio, alto
  const salvato = Memoria.leggi('volume');
  let ctx = null, uscita = null;
  let volume = salvato !== null && VOLUMI[salvato] !== undefined ? +salvato : Memoria.leggi('muto') === '1' ? 0 : 3; // muto: prima si salvava solo acceso o spento
  let ultimo = volume || 3; // a che livello tornare quando si riattiva

  // Il browser permette l'audio solo dopo un tocco o un tasto.
  function sveglia() {
    try { if (!ctx) { ctx = new (globale.AudioContext || globale.webkitAudioContext)(); uscita = ctx.createGain(); uscita.gain.value = VOLUMI[volume]; uscita.connect(ctx.destination); } if (ctx.state !== 'running') ctx.resume().catch(() => {}); } catch (e) { ctx = null; }
  }
  function nota(da, a, dur, forma, vol, ritardo) {
    const t = ctx.currentTime + (ritardo || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = forma; o.frequency.setValueAtTime(da, t); o.frequency.exponentialRampToValueAtTime(a, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(uscita); o.start(t); o.stop(t + dur);
  }
  function fruscio(dur, freq, vol, finale, ritardo) {
    const n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; const t = ctx.currentTime + (ritardo || 0);
    f.type = 'bandpass'; f.Q.value = finale ? 2.5 : 1; f.frequency.setValueAtTime(freq, t); if (finale) f.frequency.exponentialRampToValueAtTime(finale, t + dur); g.gain.value = vol; s.connect(f).connect(g).connect(uscita); s.start(t);
  }
  const ALTEZZA = { XL: 150, L: 210, M: 300, S: 430, XS: 640 };
  const EFFETTI = {
    sparo: (e) => {
      // frequenza di partenza e di arrivo, durata, volume di ogni unghiata
      const [da, passo, a, dur, vol] = { carta: [1300, 250, 3600, 0.16, 0.4], legno: [650, 140, 1700, 0.16, 0.6], stoffa: [900, 90, 2400, 0.26, 0.45], piastrelle: [1900, 320, 4300, 0.12, 0.34] }[e.materiale];
      [0, 0.035, 0.07].forEach((r, i) => fruscio(dur, da + i * passo, vol, a, r));
      if (e.materiale === 'legno') nota(170, 90, 0.06, 'triangle', 0.12);
    },
    anta: (e) => { nota(e.chiusa ? 260 : 200, e.chiusa ? 150 : 95, 0.07, 'triangle', 0.13); fruscio(0.05, 1100, 0.22); },
    risucchio: (e) => { const f = ALTEZZA[e.t]; nota(f * 2, f * 0.7, 0.22, 'sine', 0.2); fruscio(0.2, 700, 0.3, 2600); },
    sputo: (e) => { const f = ALTEZZA[e.t]; nota(f * 0.7, f * 2.2, 0.16, 'sine', 0.22); fruscio(0.12, 1500, 0.25, 600); },
    scivolata: () => { fruscio(0.22, 1500, 0.3, 600); nota(620, 980, 0.12, 'sine', 0.08); },
    accorciato: () => fruscio(0.07, 2200, 0.35, 1200),
    aggancio: () => nota(1200, 700, 0.06, 'square', 0.04),
    scoppio: (e) => { const f = ALTEZZA[e.t]; nota(f * 1.6, f * 0.6, 0.16, 'triangle', 0.24); fruscio(0.12, f * 4, 0.3); },
    raccolto: (e) => {
      if (e.oggetto === 'forbici') { [0, 0.13].forEach((r) => { fruscio(0.06, 5200, 0.5, 7600, r); nota(2400, 3100, 0.04, 'square', 0.03, r + 0.05); }); return; }
      if (e.oggetto === 'topolino') nota(1900, 2700, 0.09, 'sine', 0.14);
      [523, 659, 880].forEach((f, i) => nota(f, f, 0.1, 'triangle', 0.14, i * 0.06));
    },
    molla: (e) => { const f = ALTEZZA[e.t]; nota(f * 0.6, f * 1.7, 0.13, 'sine', 0.2); nota(f * 1.7, f * 1.05, 0.12, 'sine', 0.1, 0.12); nota(f * 1.05, f * 1.4, 0.12, 'sine', 0.05, 0.23); },
    crepa: (e) => { if (e.aspetto === 'telo') { [0, 0.05].forEach((r) => fruscio(0.2, 900, 0.5, 2600, r)); return; } fruscio(0.09, e.aspetto === 'fioriera' ? 2600 : 1300, 0.5); nota(e.aspetto === 'fioriera' ? 900 : 330, e.aspetto === 'fioriera' ? 500 : 160, 0.09, 'triangle', 0.16); },
    riaperta: () => { nota(880, 880, 0.07, 'sine', 0.1); fruscio(0.04, 1600, 0.2, undefined, 0.02); },
    piume: () => { fruscio(0.4, 480, 0.6, 180); nota(150, 60, 0.14, 'sine', 0.16); },
    mangiato: () => { fruscio(0.35, 500, 0.5, 2400); nota(300, 900, 0.2, 'sine', 0.14); nota(520, 390, 0.12, 'triangle', 0.14, 0.26); },
    avviso: () => { [0, 0.16, 0.3, 0.42, 0.52].forEach((r, i) => nota(520 + i * 60, 460 + i * 60, 0.05, 'triangle', 0.05, r)); fruscio(1, 420, 0.1, 900); },
    semaforo: (e) => { // rosso: uno scatto e due note che scendono; giallo: si riparte; verde: è di nuovo pronto
      if (e.luce === 'rosso') { fruscio(0.05, 1800, 0.35); nota(587, 587, 0.13, 'triangle', 0.16); nota(392, 380, 0.26, 'triangle', 0.16, 0.12); }
      else if (e.luce === 'giallo') nota(330, 494, 0.14, 'triangle', 0.13);
      else { nota(784, 784, 0.07, 'sine', 0.12); nota(988, 988, 0.11, 'sine', 0.12, 0.08); }
    },
    raffica: () => { fruscio(1.5, 500, 0.42, 1500); fruscio(2.4, 1100, 0.3, 380, 0.7); },
    trenoArriva: () => { [370, 466].forEach((f) => nota(f, f * 0.98, 0.5, 'triangle', 0.1)); fruscio(2.6, 240, 0.5, 520, 0.3); },
    trenoParte: () => { nota(70, 190, 1.6, 'sawtooth', 0.05); fruscio(2, 420, 0.42, 200); },
    porte: (e) => { [784, 659].forEach((f, i) => nota(f, f, 0.14, 'sine', 0.12, (e.aperte ? i : 1 - i) * 0.13)); fruscio(0.3, 900, 0.3, 1900, 0.24); },
    cabina: (e) => { if (e.dentro) { nota(230, 150, 0.09, 'triangle', 0.16); fruscio(0.08, 900, 0.18); } else { nota(520, 300, 0.16, 'triangle', 0.07); fruscio(0.18, 1500, 0.2, 700); } },
    cancello: () => { nota(240, 420, 0.4, 'sawtooth', 0.035); fruscio(0.4, 900, 0.2, 1700); nota(130, 80, 0.12, 'triangle', 0.2, 0.34); },
    investito: (e) => { const f = ALTEZZA[e.t]; nota(f * 0.7, f * 1.9, 0.14, 'sine', 0.2); nota(120, 70, 0.08, 'triangle', 0.2); },
    urto: () => { nota(880, 880, 0.05, 'square', 0.03); nota(660, 660, 0.07, 'square', 0.03, 0.07); },
    rottura: (e) => { if (e.aspetto === 'perline') { [2600, 3300, 2100, 2900, 1800].forEach((f, i) => nota(f, f * 0.97, 0.06, 'triangle', 0.09, i * 0.032)); fruscio(0.08, 4200, 0.2); return; } if (e.aspetto === 'carta' || e.aspetto === 'asciugamano') { fruscio(0.16, e.aspetto === 'carta' ? 2600 : 1200, 0.45, 900); return; } if (e.aspetto === 'piatto' || e.aspetto === 'vetrino') { fruscio(0.1, 4800, 0.4); [2300, 3100, 1850].forEach((f, i) => nota(f, f * 0.94, 0.1, 'triangle', 0.11, i * 0.045)); return; } fruscio(0.25, 900, 0.6); nota(180, 70, 0.2, 'triangle', 0.2); },
    scatolaRotta: () => { fruscio(0.3, 600, 0.7); nota(240, 90, 0.22, 'triangle', 0.2); },
    scatto: () => fruscio(0.18, 1800, 0.35),
    pancia: () => { nota(420, 900, 0.14, 'sawtooth', 0.06); nota(900, 380, 0.22, 'sawtooth', 0.05, 0.13); }, // un miagolio di guerra
    soffio: () => { fruscio(0.95, 5600, 0.7, 3600); fruscio(0.8, 3000, 0.35, 2200, 0.05); fruscio(0.5, 7500, 0.4, 5200, 0.1); },
    spavento: (e) => { const f = ALTEZZA[e.t]; nota(f * 1.4, f * 2.8, 0.13, 'sine', 0.16); },
    pronta: () => { nota(700, 700, 0.08, 'triangle', 0.12); nota(1050, 1050, 0.12, 'triangle', 0.12, 0.08); },
    zampate: () => fruscio(0.09, 1300 + Math.random() * 900, 0.32, 3400),
    colpito: () => { nota(760, 300, 0.18, 'sawtooth', 0.09); nota(520, 110, 0.5, 'triangle', 0.24, 0.12); },
    ticchettio: (e) => { const forte = e.resta <= 3; nota(forte ? 1900 : 1500, forte ? 1700 : 1350, 0.035, 'square', forte ? 0.09 : 0.055); },
    parte: () => [392, 523, 659].forEach((f, i) => nota(f, f, 0.3, 'triangle', 0.13, i * 0.15)),
    aCasa: () => { fruscio(0.16, 420, 0.7, 0, 0.25); nota(120, 55, 0.22, 'triangle', 0.3, 0.25); nota(900, 700, 0.05, 'square', 0.05, 0.62); }, // la porta che si chiude, e la chiave
    catturato: () => { fruscio(0.28, 3200, 0.5, 700); nota(200, 70, 0.2, 'triangle', 0.24, 0.26); [440, 349, 262].forEach((f, i) => nota(f, f * 0.97, 0.22, 'triangle', 0.13, 0.5 + i * 0.17)); },
    risveglio: () => { nota(300, 880, 0.16, 'triangle', 0.16); [523, 440, 349, 262].forEach((f, i) => nota(f, f * 0.99, 0.34, 'sine', 0.13, 0.75 + i * 0.26)); }, // un sobbalzo, poi torna la calma
    ripulito: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, f, 0.2, 'triangle', 0.16, i * 0.11)),
    livelloSu: () => [659, 988].forEach((f, i) => nota(f, f, 0.09, 'triangle', 0.13, i * 0.07)),
    vitaExtra: () => [784, 988, 1175, 1568].forEach((f, i) => nota(f, f, i === 3 ? 0.32 : 0.1, 'triangle', 0.17, 0.12 + i * 0.09)),
    tempoFinito: () => nota(600, 400, 0.12, 'sine', 0.1),
  };
  // Il livello finale
  Object.assign(EFFETTI, {
    strappo: (e) => { const q = e.quanti > 1 ? 1.6 : 1; fruscio(0.14 * q, 1500, 0.55, 4200); fruscio(0.1, 3400, 0.3, 1800, 0.05 * q); },
    scossa: () => [0, 0.1, 0.2, 0.3, 0.4].forEach((r, i) => { nota(i % 2 ? 940 : 1180, i % 2 ? 900 : 1120, 0.05, 'triangle', 0.09, r); fruscio(0.05, 2600, 0.14, 0, r); }),
    cala: () => fruscio(0.36, 3000, 0.45, 600),
    posata: () => { nota(190, 80, 0.16, 'triangle', 0.24); fruscio(0.12, 700, 0.3); },
    presa: () => { nota(200, 70, 0.2, 'triangle', 0.26); fruscio(0.24, 1800, 0.45, 600); nota(620, 380, 0.16, 'sawtooth', 0.06, 0.1); },
    respinta: () => { nota(260, 760, 0.2, 'sine', 0.2); nota(140, 80, 0.1, 'triangle', 0.22); },
    liberato: () => { nota(240, 820, 0.22, 'sine', 0.22); [523, 659, 784].forEach((f, i) => nota(f, f, 0.1, 'triangle', 0.13, 0.08 + i * 0.07)); },
    persa: () => [440, 349, 262].forEach((f, i) => nota(f, f * 0.97, 0.22, 'triangle', 0.13, 0.1 + i * 0.17)),
    reteRotta: () => { fruscio(0.5, 1200, 0.7, 4600); [0.45, 0.62, 0.72].forEach((r, i) => nota(1500 - i * 90, 1380 - i * 90, 0.3, 'triangle', 0.1 - i * 0.025, r)); [523, 659, 784, 1047].forEach((f, i) => nota(f, f, 0.2, 'triangle', 0.15, 0.2 + i * 0.11)); },
    libero: () => [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => nota(f, f, i === 6 ? 1.3 : 0.36, 'triangle', 0.14, [0.3, 0.6, 0.9, 1.2, 1.65, 1.8, 2.1][i])),
    furgone: () => { nota(58, 50, 5, 'sawtooth', 0.045); nota(87, 76, 5, 'triangle', 0.05); [440, 392, 349, 330, 294].forEach((f, i) => nota(f, f * 0.985, 0.55, 'sine', 0.13, 0.9 + i * 0.48)); },
  });
  // I titoli di coda: un carillon, una frase per cartello. Basso, poi le note della melodia, una ogni terzo di battuta (0 = pausa).
  const CARILLON = [[131, 330, 392, 523, 494, 392], [110, 330, 440, 523, 440, 330], [87, 349, 440, 523, 587, 523], [98, 392, 494, 587, 523, 494], [131, 330, 392, 659, 587, 523], [110, 440, 523, 659, 523, 440], [87, 349, 440, 587, 523, 440], [98, 494, 587, 784, 698, 587]];
  const carillon = (n) => { const [basso, ...melodia] = CARILLON[n % CARILLON.length]; nota(basso, basso, 2.4, 'triangle', 0.1); melodia.forEach((f, i) => { nota(f, f, 1.1, 'sine', 0.1, 0.25 + i * 0.48); nota(f * 2, f * 2, 0.5, 'sine', 0.03, 0.25 + i * 0.48); }); };
  Object.assign(EFFETTI, {
    quadro: (e) => {
      if (e.fine) { nota(131, 131, 3, 'triangle', 0.1); [523, 659, 784, 1047].forEach((f, i) => nota(f, f, i === 3 ? 2.4 : 1, 'sine', 0.1, 0.2 + i * 0.3)); }
      else if (e.titolo) carillon(e.n);
      else if (e.dice && !e.dice.startsWith('....')) for (let i = 0; i < 4; i++) nota(430 + (i * 7 % 4) * 46, 360 + (i * 5 % 3) * 60, 0.1, 'triangle', 0.13, i * 0.11); // Peng mugugna
    },
    puntino: () => nota(660, 640, 0.1, 'sine', 0.11),
    brontolio: () => { [[72, 54, 0], [64, 86, 0.28], [80, 48, 0.52]].forEach(([da, a, r]) => nota(da, a, 0.34, 'sawtooth', 0.17, r)); fruscio(0.6, 130, 0.35, 80, 0.05); }, // la pancia
    gratta: () => { fruscio(0.15, 2100, 0.26, 3600); fruscio(0.08, 900, 0.16, 0, 0.03); },
  });
  EFFETTI.ripreso = EFFETTI.catturato;
  // Suoni uguali nello stesso istante si sommerebbero fino a gracchiare: ne basta uno.
  let istante = -1; const suonati = new Set();
  function suona(e) {
    if (!volume || !ctx || !EFFETTI[e.tipo]) return;
    if (ctx.currentTime !== istante) { istante = ctx.currentTime; suonati.clear(); }
    const chiave = e.tipo + (e.t || ''); if (suonati.has(chiave)) return;
    suonati.add(chiave);
    try { EFFETTI[e.tipo](e); } catch (x) { /* senza audio si gioca lo stesso */ }
  }
  function imposta(n) {
    volume = n; if (n) ultimo = n;
    if (uscita) uscita.gain.value = VOLUMI[n];
    Memoria.scrivi('volume', n);
  }
  globale.Suoni = { sveglia, suona, imposta, cambiaMuto: () => imposta(volume ? 0 : ultimo), volume: () => volume, eMuto: () => !volume };
})(window);
