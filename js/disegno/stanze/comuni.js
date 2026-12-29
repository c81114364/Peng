/* Peng: quello che serve a più stanze: finestre, tetti lontani, parquet. */
(function (L, D) {
  'use strict';
  const { GIU, H, rett, poli, tratto } = D;

  function finestra(c, x, y, w, h, cielo, scena) {
    rett(c, x - 9, y - 9, w + 18, h + 18, 5, '#efe4cc'); rett(c, x - 9, y + h + 5, w + 18, 9, 2, '#d3c3a2');
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, cielo[0]); g.addColorStop(1, cielo[1]); c.fillStyle = g; c.fillRect(x, y, w, h);
    scena(); c.restore();
    c.fillStyle = '#efe4cc'; c.fillRect(x + w / 2 - 3, y, 6, h); c.fillRect(x, y + h * 0.45, w, 5);
  }
  function tetti(c, x, y, w, h, cols) {
    [[0, 0.62, 0.34], [0.26, 0.5, 0.3], [0.5, 0.66, 0.3], [0.72, 0.54, 0.36]].forEach(([a, b, l], i) => {
      const px = x + a * w, py = y + b * h, pw = l * w;
      c.fillStyle = cols[2 + (i % 2)]; c.fillRect(px, py, pw, h); poli(c, [[px - 6, py], [px + pw / 2, py - h * 0.14], [px + pw + 6, py]], cols[i % 2]);
      c.fillStyle = cols[4]; c.fillRect(px + pw * 0.28, py + 14, 9, 13); c.fillRect(px + pw * 0.6, py + 14, 9, 13);
    });
  }
  const righe = (c, s, w, passo, larga, da) => { c.fillStyle = s.muro; c.fillRect(0, -GIU, w, 400 + GIU); c.fillStyle = s.riga; for (let x = da; x < w; x += passo) c.fillRect(x, -GIU, larga, 390 + GIU); };

  function parquet(c, s, w) {
    c.fillStyle = s.zoccolo; c.fillRect(0, 384, w, 13); c.fillStyle = 'rgba(40,20,30,.28)'; c.fillRect(0, 394, w, 3);
    c.fillStyle = s.legno; c.fillRect(0, 397, w, H - 397);
    tratto(c, s.fuga, 1.6, () => { c.moveTo(0, 408); c.lineTo(w, 408); c.moveTo(0, 425); c.lineTo(w, 425); for (let i = 0; i * 45 < w; i++) { const x = i * 45; c.moveTo(x + 20, 397); c.lineTo(x + 18, 408); c.moveTo(x, 408); c.lineTo(x - 4, 425); c.moveTo(x + 28, 425); c.lineTo(x + 24, H); } });
  }

  Object.assign(D, { finestra, tetti, righe, parquet });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
