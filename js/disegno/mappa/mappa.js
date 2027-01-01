/* Peng: la mappa, da cui si riparte da una stanza già raggiunta. Mette insieme la casa e i dintorni, e copre quello che non si è ancora visto. */
(function (L, D) {
  'use strict';
  const { TAU, MAPPA, tela, disco, gatto, pezziParco, casa, fumo, girandola, bolle, sfondo, prato, collina, parco, davantiParco, giostra, giardino, cortile, bucato, terrapieno, vicolo, strada, selciato, galleria, treno } = D;

  // Una voce per stanza, nell'ordine di STANZE: il rettangolo da toccare, in unità della mappa; dove si siede il gatto; dove sta il lucchetto; nebbia = i banchi che coprono le zone all'aperto [x, y, rx, ry].
  const ZONE = [
    { x: 32, y: 303, w: 84, h: 88, gatto: [96, 380], lucchetto: [74, 344] },
    { x: 32, y: 204, w: 84, h: 88, gatto: [96, 281], lucchetto: [74, 245] },
    { x: 56, y: 92, w: 100, h: 100, gatto: [134, 196], lucchetto: [106, 152] },
    { x: 4, y: 408, w: 134, h: 108, gatto: [92, 513], lucchetto: [74, 460], nebbia: [[30, 462, 34, 30], [70, 446, 34, 28], [108, 464, 32, 30], [70, 486, 52, 24]] },
    { x: 230, y: 414, w: 226, h: 98, gatto: [344, 502], lucchetto: [342, 462], nebbia: [[266, 462, 36, 28], [314, 446, 36, 28], [366, 450, 38, 28], [416, 462, 36, 30], [342, 484, 84, 24]] },
    { x: 208, y: 303, w: 84, h: 88, gatto: [272, 380], lucchetto: [250, 344] },
    { x: 306, y: 318, w: 90, h: 82, gatto: [384, 400], lucchetto: [350, 357] },
    { x: 208, y: 204, w: 84, h: 88, gatto: [272, 281], lucchetto: [250, 245] },
    { x: 120, y: 204, w: 84, h: 88, gatto: [184, 281], lucchetto: [162, 245] },
    { x: 130, y: 308, w: 64, h: 96, gatto: [205, 404], lucchetto: [162, 360] },
    { x: 164, y: 30, w: 126, h: 160, gatto: [196, 80], lucchetto: [226, 134], nebbia: [[196, 124, 28, 24], [232, 108, 30, 24], [262, 132, 28, 26], [226, 152, 42, 24]] },
    { x: 2, y: 536, w: 174, h: 114, gatto: [116, 660], lucchetto: [90, 598], nebbia: [[28, 590, 38, 38], [84, 572, 40, 34], [142, 594, 36, 38], [88, 622, 72, 32]] },
    { x: 182, y: 532, w: 276, h: 118, gatto: [362, 650], lucchetto: [322, 592], nebbia: [[222, 590, 42, 40], [286, 570, 46, 36], [356, 574, 46, 38], [424, 590, 38, 42], [322, 620, 126, 30]] },
    { x: 10, y: 680, w: 440, h: 74, gatto: [104, 741], lucchetto: [230, 718], nebbia: [[56, 720, 46, 27], [136, 712, 50, 26], [230, 716, 56, 30], [322, 712, 50, 26], [404, 720, 46, 27]] },
    { x: 320, y: 62, w: 136, h: 166, gatto: [416, 226], lucchetto: [388, 138], nebbia: [[352, 128, 36, 36], [394, 96, 42, 34], [428, 138, 32, 38], [380, 178, 54, 36]] },
  ];
  // Quello che si muove in ogni zona, e dietro a che cosa sta.
  const VIVI = { 4: bucato, 6: bolle, 13: treno, 10: (c, t) => { fumo(c, t); girandola(c, t); }, 14: (c, t) => { giostra(c, t); davantiParco(c); } };

  function nebbia(c, banchi) {
    for (const [col, e, su] of [['rgba(62,50,98,.9)', 2, 0], ['#8477ae', 0, 0], ['#a196c9', -3, -4]]) { c.fillStyle = col; c.beginPath(); for (const [x, y, rx, ry] of banchi) { c.moveTo(x + rx + e, y + su); c.ellipse(x, y + su, rx + e, ry + e, 0, 0, TAU); } c.fill(); }
  }
  function disegna(c, aperte) {
    sfondo(c); collina(c); parco(c); VIVI[14](c, 0); prato(c); casa(c, aperte); giardino(c); cortile(c); terrapieno(c); vicolo(c); strada(c); selciato(c); galleria(c);
    for (const n in VIVI) if (!aperte[n] && n !== '14' && n !== '6') VIVI[n](c, 0);
    ZONE.forEach((z, n) => {
      if (aperte[n]) return; if (z.nebbia) nebbia(c, z.nebbia);
      c.save(); c.translate(z.lucchetto[0] - 14, z.lucchetto[1] - 9); pezziParco.lucchetto(c, { w: 28, h: 25 }); c.restore();
    });
  }
  let fondo = null, chiave = '';
  // k = pixel per unità, t = secondi, aperte[n] = la stanza n è stata raggiunta, qui = dove sta il gatto.
  function mappa(c, k, t, aperte, qui) {
    const ora = k + ':' + aperte.map(Number).join(''); if (ora !== chiave) { chiave = ora; fondo = tela(MAPPA.w * k, MAPPA.h * k); const f = fondo.getContext('2d'); f.scale(k, k); f.lineJoin = 'round'; disegna(f, aperte); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(fondo, 0, 0); c.setTransform(k, 0, 0, k, 0, 0); c.lineJoin = 'round';
    for (const n in VIVI) if (aperte[n]) VIVI[n](c, t);
    const [x, y] = ZONE[qui].gatto; disco(c, x, y, 11, 2.6, 'rgba(40,16,40,.35)'); c.save(); c.translate(x, y); c.scale(0.56, 0.56); gatto(c, { dir: -1, t }); c.restore();
  }

  Object.assign(D, { ZONE, mappa });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
