/* Peng: l'illustrazione che apre "Come si gioca". Il gatto alla finestra guarda i tetti e la strada al tramonto. */
(function (L, D) {
  'use strict';
  const { GOMITOLI } = L;
  const { AMBIENTI, NERO, disco, rett, poli, tratto, preparaSprite, gomitolo, gatto } = D;

  const LUCE = '#ffd98a';
  // Le case: [da, larghezza, altezza, tetto (0 = piatto), finestre accese]. x da sinistra, in unità del disegno; l'altezza parte dal davanzale.
  const LONTANE = [[-214, 62, 132, 18, []], [-158, 26, 196, 22, []], [-136, 70, 118, 20, []], [-60, 54, 146, 16, []], [72, 40, 128, 18, []], [118, 58, 160, 20, []], [168, 60, 124, 16, []]];
  const VICINE = [[-220, 92, 104, 26, [0, 3]], [-132, 84, 78, 22, [1]], [-52, 74, 98, 24, [0, 2]], [108, 78, 92, 24, [1, 2]], [180, 60, 116, 20, [0]]];
  function case_(c, elenco, muro, tetto, luci) {
    for (const [x, w, h, t, accese] of elenco) {
      c.fillStyle = muro; c.fillRect(x, -h, w, h + 4); poli(c, [[x - 5, -h], [x + w * 0.5, -h - t], [x + w + 5, -h]], tetto);
      if (luci) for (let i = 0; i < 4; i++) rett(c, x + w * (i % 2 ? 0.58 : 0.2), -h + 12 + (i > 1 ? 32 : 0), 15, 20, 1, accese.includes(i) ? LUCE : 'rgba(30,20,50,.45)');
    }
  }
  function uccello(c, x, y, g, ala) { tratto(c, '#4a3355', 2.4 * g, () => { c.moveTo(x - 11 * g, y - ala * g); c.quadraticCurveTo(x - 4 * g, y - 5 * g, x, y); c.quadraticCurveTo(x + 4 * g, y - 5 * g, x + 11 * g, y - ala * g); }); }

  // Riempie una tela larga w e alta h, in pixel. t = secondi.
  function storia(c, w, h, t) {
    const s = AMBIENTI[0].colori, k = Math.min(w / 430, h / 400), a = Math.min(200, w / k / 2 - 30), alta = Math.min(500, h / k - 92);
    c.setTransform(1, 0, 0, 1, 0, 0); preparaSprite(k);
    c.fillStyle = s.muro; c.fillRect(0, 0, w, h); c.fillStyle = s.riga; for (let x = 0; x < w; x += 50 * k) c.fillRect(x, 0, 25 * k, h);
    c.fillStyle = 'rgba(24,16,46,.5)'; c.fillRect(0, 0, w, h); // è sera
    c.save(); c.translate(w / 2, h - 46 * k); c.scale(k, k); // da qui 0, 0 è il davanzale, a metà finestra
    const g = c.createRadialGradient(0, -alta / 2, 60, 0, -alta / 2, alta * 0.95); g.addColorStop(0, 'rgba(255,176,96,.42)'); g.addColorStop(1, 'rgba(255,176,96,0)'); c.fillStyle = g; c.fillRect(-alta * 1.5, -alta * 1.6, alta * 3, alta * 2.4);
    // la finestra e quello che si vede fuori
    rett(c, -a - 14, -alta - 14, 2 * a + 28, alta + 20, 7, NERO); rett(c, -a - 11, -alta - 11, 2 * a + 22, alta + 16, 5, '#efe4cc');
    c.save(); c.beginPath(); c.rect(-a, -alta, 2 * a, alta); c.clip();
    const cielo = c.createLinearGradient(0, -alta, 0, 0); for (const [q, col] of [[0, '#4b3f7d'], [0.38, '#a7568a'], [0.66, '#f08a5a'], [0.88, '#ffd07a']]) cielo.addColorStop(q, col); c.fillStyle = cielo; c.fillRect(-a, -alta, 2 * a, alta);
    [[-150, 0.95, 0], [-70, 0.86, 1], [28, 0.93, 2], [122, 0.84, 3], [168, 0.96, 4]].forEach(([x, q, i]) => { c.globalAlpha = 0.45 + 0.4 * Math.sin(t * 1.3 + i * 2); disco(c, x, -alta * q, 1.8, 1.8, '#fff4dc'); }); c.globalAlpha = 1;
    disco(c, 46, -128, 66, 66, 'rgba(255,236,170,.25)'); disco(c, 46, -128, 42, 42, '#fff0b8');
    for (const [x, y, l] of [[-120, 236, 92], [70, 262, 116], [-30, 206, 60]]) rett(c, x + Math.sin(t * 0.08 + y) * 14, -y, l, 7, 4, 'rgba(255,214,180,.55)');
    case_(c, LONTANE, '#a45a6c', '#8c4a62', false);
    poli(c, [[22, 4], [44, -96], [54, -96], [112, 4]], '#e8a868'); poli(c, [[60, 4], [48.4, -96], [49.6, -96], [68, 4]], '#ffe2a6'); // la strada, dritta verso il sole
    case_(c, VICINE, '#6d3f5c', '#4a2c4a', true);
    for (const [x, q] of [[30, 1], [106, 1], [41, 0.55], [71, 0.55]]) { const y = q === 1 ? 0 : -52; tratto(c, '#3b2440', 3 * q, () => { c.moveTo(x, y); c.lineTo(x, y - 62 * q); }); disco(c, x, y - 64 * q, 13 * q, 13 * q, 'rgba(255,217,138,.3)'); disco(c, x, y - 64 * q, 5.5 * q, 5.5 * q, LUCE); }
    // uno stormo che passa, sempre nello stesso verso: se ne vanno
    const va = (t * 0.055) % 1.25; for (const [dx, dy, q, f] of [[0, 0, 1, 0], [-30, 15, 0.8, 1], [-36, -13, 0.75, 2.2]]) uccello(c, -a - 30 + va * (2 * a + 90) + dx, -alta * 0.57 - 14 * Math.sin(va * 3) + dy, q, 7 + 5 * Math.sin(t * 7 + f));
    c.restore();
    c.fillStyle = '#efe4cc'; c.fillRect(-4, -alta, 8, alta); c.fillRect(-a, -alta * 0.7, 2 * a, 7); c.fillStyle = '#d3c3a2'; c.fillRect(-a, -alta * 0.7 + 7, 2 * a, 2.5);
    // tende, aperte
    for (const d of [-1, 1]) { const x = d * (a + 10); poli(c, [[x + d * 26, -alta - 24], [x - d * 34, -alta - 24], [x - d * 25, -alta * 0.45], [x - d * 3, -alta * 0.24], [x + d * 7, 20], [x + d * 26, 20]], '#1f5d63'); tratto(c, '#184b51', 2, () => { for (const q of [0, 14]) { c.moveTo(x + d * (12 - q * 1.7), -alta - 20); c.quadraticCurveTo(x - d * q, -alta * 0.4, x + d * (14 - q * 0.4), 18); } }); tratto(c, '#e9b45e', 5, () => { c.moveTo(x - d * 5, -alta * 0.245); c.lineTo(x + d * 25, -alta * 0.225); }); }
    rett(c, -a - 34, -alta - 32, 2 * a + 68, 9, 4.5, NERO); rett(c, -a - 32, -alta - 30, 2 * a + 64, 5, 2.5, '#b8743f');
    // il davanzale, con chi ci sta sopra
    rett(c, -a - 26, -5, 2 * a + 52, 27, 5, NERO); rett(c, -a - 23, -2, 2 * a + 46, 21, 3, '#d9a067'); c.fillStyle = '#a8713f'; c.fillRect(-a - 21, 12, 2 * a + 42, 5);
    const palla = (tipo, x, q, rot) => { const r = GOMITOLI[tipo].r * q; disco(c, x, 5, r * 0.9, 4, 'rgba(60,20,20,.35)'); c.save(); c.translate(x, 5 - r); c.scale(q, q); gomitolo(c, { t: tipo, x: 0, y: 0, r: GOMITOLI[tipo].r, vx: 1, rot, id: 1 }, 0, true); c.restore(); };
    palla('L', a - 44, 0.98, 0.5 + Math.sin(t * 0.7) * 0.05); palla('S', a - 98, 1.2, 1.4); if (a > 150) palla('M', -a + 34, 1, 2.2);
    disco(c, -56, 6, 58, 7, 'rgba(60,20,20,.35)'); c.save(); c.translate(-56, 10); c.scale(3, 3); gatto(c, { dir: 1, t, moto: 0, passo: 0, inGioco: true }); c.restore();
    c.restore();
  }

  Object.assign(D, { storia });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
