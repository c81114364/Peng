/* Peng: la banchina della metropolitana. */
(function (L, D) {
  'use strict';
  const { GIU, H, AMBIENTI, disco, poli, rett, tratto } = D;

  const COLORI = { muro: '#a2917f', riga: '#927f6f', scuro: '#75645a', zoccolo: '#6c5c55', legno: '#8b8078', fuga: '#766b65' };
  const ORE = [{ luce: 'rgba(255,240,205,.34)', velo: null }, { luce: 'rgba(255,214,150,.3)', velo: 'rgba(34,26,72,.4)' }];
  const testo = (c, x, y, t, corpo, col, dove = 'center') => { c.font = `${corpo}px "Lilita One", sans-serif`; c.textAlign = dove; c.fillStyle = col; c.fillText(t, x, y); };

  function piastrelle(c, w) {
    const s = COLORI; c.fillStyle = s.muro; c.fillRect(0, -GIU, w, 390 + GIU); c.fillStyle = s.riga; for (let y = -8; y < 384; y += 22) c.fillRect(0, y, w, 1.8); for (let x = 0; x < w; x += 22) c.fillRect(x, -8, 1.8, 392);
    for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? 'rgba(255,245,225,.09)' : 'rgba(70,45,40,.09)'; c.fillRect(((i * 23) % 39) * 22 + 1.8, -6.2 + ((i * 11) % 17) * 22, 20.2, 20.2); }
    c.fillStyle = '#8d7c6e'; c.fillRect(0, -GIU, w, GIU - 8); c.fillStyle = '#7f6f63'; for (let x = 30; x < w; x += 100) c.fillRect(x, -GIU, 14, GIU - 8); // volta di cemento
    c.fillStyle = '#8f5a4b'; c.fillRect(0, 124, w, 40); c.fillStyle = '#7a4a3e'; c.fillRect(0, 161, w, 3); c.fillRect(0, 124, w, 3);
  }
  function manifesto(c, x, y, cosa) {
    rett(c, x, y, 78, 104, 2, '#6b5c54'); rett(c, x + 5, y + 5, 68, 94, 1, cosa === 'pesce' ? '#6f8790' : '#907888'); const m = x + 39;
    if (cosa === 'pesce') { disco(c, m - 4, y + 46, 21, 11, '#a9bcbc'); poli(c, [[m + 12, y + 46], [m + 28, y + 35], [m + 28, y + 57]], '#a9bcbc'); disco(c, m - 16, y + 43, 2.4, undefined, '#56696f'); testo(c, m, y + 84, 'FRESCO!', 14, '#a9bcbc'); }
    else { disco(c, m, y + 44, 21, undefined, '#b79caa'); tratto(c, '#907888', 2.4, () => { for (const d of [-9, 0, 9]) { c.moveTo(m - 18, y + 44 + d); c.quadraticCurveTo(m, y + 34 + d, m + 18, y + 46 + d); } c.moveTo(m + 14, y + 60); c.quadraticCurveTo(m + 24, y + 72, m + 6, y + 70); }); testo(c, m, y + 90, 'LANA', 15, '#b79caa'); }
  }
  function mappa(c, x, y) { // la rete delle linee
    rett(c, x, y, 128, 88, 3, '#6b5c54'); rett(c, x + 5, y + 5, 118, 78, 1, '#b8a996');
    for (const [col, p] of [['#a5685a', [[14, 22], [50, 22], [74, 46], [114, 46]]], ['#6f8d79', [[14, 66], [50, 66], [74, 46], [96, 20]]], ['#6d7f9f', [[32, 14], [32, 46], [58, 72], [112, 72]]]]) { tratto(c, col, 3.6, () => p.forEach(([a, b], i) => (i ? c.lineTo(x + a, y + b) : c.moveTo(x + a, y + b)))); for (const [a, b] of p) disco(c, x + a, y + b, 3.4, undefined, '#efe4d0'); }
  }
  function panchina(c, x) { rett(c, x, 336, 112, 9, 3, '#7a5548'); rett(c, x, 312, 112, 14, 3, '#7a5548'); c.fillStyle = '#5e5049'; for (const d of [14, 92]) { c.fillRect(x + d, 326, 5, 60); } c.fillStyle = '#8b6455'; c.fillRect(x + 2, 312, 108, 3); c.fillRect(x + 2, 336, 108, 2.6); }
  function distributore(c, x) {
    rett(c, x, 236, 66, 150, 4, '#6a5f6e'); rett(c, x + 6, 246, 40, 92, 2, '#55505f'); for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) rett(c, x + 9 + i * 12, 251 + r * 22, 9, 14, 2, ['#8f7a72', '#7b8a84', '#93866c'][(r + i) % 3]);
    rett(c, x + 50, 262, 11, 20, 2, '#8a7f8c'); rett(c, x + 10, 348, 34, 18, 2, '#4a4552');
  }
  function uscita(c, x, y, verso) { // chi scappa la guarda: è da quella parte
    rett(c, x, y, 122, 30, 4, '#4d6b5b'); testo(c, x + (verso > 0 ? 12 : 110), y + 21, 'USCITA', 17, '#c9d8c4', verso > 0 ? 'left' : 'right'); const a = x + (verso > 0 ? 100 : 22);
    tratto(c, '#c9d8c4', 3.4, () => { c.moveTo(a - 10 * verso, y + 15); c.lineTo(a + 9 * verso, y + 15); c.moveTo(a + 3 * verso, y + 9); c.lineTo(a + 9 * verso, y + 15); c.lineTo(a + 3 * verso, y + 21); });
  }
  function orologio(c, x, y, ore) { c.fillStyle = '#6b5c54'; c.fillRect(x - 2, -GIU, 4, GIU + y); disco(c, x, y, 21, undefined, '#6b5c54'); disco(c, x, y, 17, undefined, '#cabda9'); tratto(c, '#6b5c54', 2.6, () => { c.moveTo(x, y); c.lineTo(x + ore[0], y + ore[1]); c.moveTo(x, y); c.lineTo(x + ore[2], y + ore[3]); }); }

  AMBIENTI[13] = {
    colori: COLORI, ore: ORE, scorcio: [0, 400],
    disegna(c, ora, quale, w, velo) {
      const s = COLORI; piastrelle(c, w);
      for (const x of [230, 630]) testo(c, x, 153, 'GATTAIOLA', 23, '#c9a898');
      uscita(c, 169, 66, -1); uscita(c, 680, 66, 1); manifesto(c, 24, 192, 'pesce'); mappa(c, 166, 196); manifesto(c, 466, 192, 'lana'); mappa(c, 566, 196);
      panchina(c, 176); distributore(c, 352); panchina(c, 560); distributore(c, 736); orologio(c, 392, -40, [-6, -8, 11, -7]); orologio(c, 630, -40, [-1, -9, -3, -13]);
      for (let x = 90; x < w; x += 200) { const g = c.createLinearGradient(0, -128, 0, 150); g.addColorStop(0, ora.luce); g.addColorStop(1, 'rgba(255,240,205,0)'); poli(c, [[x - 44, -128], [x + 44, -128], [x + 96, 150], [x - 96, 150]], g); rett(c, x - 48, -138, 96, 11, 4, '#6b5c54'); rett(c, x - 43, -132, 86, 5, 2, quale ? '#e8c98f' : '#f3e8c8'); } // tubi al neon
      if (ora.velo) velo(386);
      c.fillStyle = s.zoccolo; c.fillRect(0, 384, w, 13); c.fillStyle = 'rgba(40,20,30,.3)'; c.fillRect(0, 394, w, 3); c.fillStyle = s.legno; c.fillRect(0, 397, w, H - 397); c.fillStyle = s.fuga; for (let x = 0; x < w; x += 46) c.fillRect(x, 397, 1.8, H - 397); c.fillRect(0, 436, w, 1.8);
      c.fillStyle = '#b8954f'; c.fillRect(0, 440, w, 6); if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, 384, w, H - 384); } // la linea gialla
    },
  };
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
