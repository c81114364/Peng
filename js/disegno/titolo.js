/* Peng: il gatto grande dell'anteprima dei link e l'icona dell'app (strumenti/icone.js). */
(function (L, D) {
  'use strict';
  const { GOMITOLI } = L;
  const { AMBIENTI, preparaSprite, parquet, gomitolo, poli, disco, strappo, gatto } = D;

  // La schermata del titolo. In verticale il gatto sta in basso e le scritte sopra, altrimenti il gatto sta a destra.
  function manifesto(c, w, h, dpr) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const inPiedi = h > w, k = inPiedi ? Math.min(w / 460, h / 800) : Math.min(h / 450, w / 620), largo = w / k, sopra = h / k - 450, s = AMBIENTI[0].colori;
    preparaSprite(Math.max(1, Math.ceil(k * dpr * 3)));
    c.save(); c.scale(k, k); c.translate(0, sopra);
    c.fillStyle = s.muro; c.fillRect(0, -sopra, largo, sopra + 400); c.fillStyle = s.riga; for (let x = 0; x < largo; x += 50) c.fillRect(x, -sopra, 25, sopra + 400);
    parquet(c, s, largo);
    const cx = largo * (inPiedi ? 0.49 : largo > 700 ? 0.71 : 0.74), palla = (t, x, y, g, rot) => { c.save(); c.translate(x, y); c.scale(g, g); gomitolo(c, { t, x: 0, y: 0, r: GOMITOLI[t].r, vx: x < cx ? 1 : -1, rot, id: 1 }, 0, true); c.restore(); };
    poli(c, [[cx - 150, -sopra], [cx + 60, -sopra], [cx + 250, 384], [cx - 230, 384]], 'rgba(255,246,214,.1)');
    disco(c, cx, 420, 120, 13, 'rgba(30,12,24,.3)');
    c.save(); c.translate(cx + 14, 0); c.scale(3.2, 3.2); strappo(c, { id: 7, x: 0, y: inPiedi ? (h > 2 * w ? -24 : 15) : -sopra / 3.2 - 30, appeso: 1 }, 52, 0, 1.25); c.restore();
    palla('L', cx + 158, inPiedi ? 128 : 104, inPiedi ? 1.45 : 1.7, 0.6); palla('M', cx + 168, 268, 1.35, 1.4); palla('S', cx + 116, 398, 1.5, 0.2); palla('XS', cx - 158, 402, 1.5, 0.8); if (inPiedi) palla('M', cx - 156, 176, 1.2, 2.2);
    c.save(); c.translate(cx, 424); c.scale(4.6, 4.6); gatto(c, { dir: 1, t: 1, sparo: 1 }); c.restore();
    c.restore();
  }
  function icona(c) {
    preparaSprite(12);
    c.save(); c.translate(49, 128); c.scale(2.15, 2.15); gatto(c, { dir: 1, t: 1 }); c.restore();
    c.save(); c.translate(80, 80); c.scale(0.46, 0.46); gomitolo(c, { t: 'L', x: 0, y: 0, r: GOMITOLI.L.r, vx: -1, rot: 0.4, id: 1 }, 0, true); c.restore();
  }

  Object.assign(D, { manifesto, icona });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
