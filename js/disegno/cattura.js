/* Peng: la rete dell'accalappiagatti, quando scade il tempo. */
(function (L, D) {
  'use strict';
  const { CAMPO } = L;
  const { NERO, disco, tratto } = D;

  const LARGA = 52, ALTA = 94; // mezza larghezza in basso e altezza della rete posata
  // Cade, si schiaccia un attimo e resta lì. q = secondi da quando comincia a cadere, x e terra = dove si posa, su = di quanto è rialzata.
  function rete(c, x, terra, q, su = 0) {
    const giu = Math.min(1, q / 0.28), y = terra - su - 620 * (1 - giu * giu), dopo = Math.max(0, q - 0.28), molla = Math.sin(dopo * 26) * Math.exp(-dopo * 9) * 0.14;
    c.save(); c.translate(x, y); c.scale(1 + molla, 1 - molla); c.lineJoin = 'round';
    const sagoma = () => { c.beginPath(); c.moveTo(-LARGA, 0); c.bezierCurveTo(-LARGA - 2, -ALTA * 0.62, -30, -ALTA, 0, -ALTA); c.bezierCurveTo(30, -ALTA, LARGA + 2, -ALTA * 0.62, LARGA, 0); c.closePath(); };
    // il manico, con cui qualcuno la tiene da fuori campo
    tratto(c, NERO, 9, () => { c.moveTo(0, -ALTA); c.lineTo(26, -ALTA - 640); }); tratto(c, '#c08a52', 5.4, () => { c.moveTo(0, -ALTA); c.lineTo(26, -ALTA - 640); });
    sagoma(); c.fillStyle = 'rgba(255,248,230,.1)'; c.fill(); c.save(); sagoma(); c.clip();
    for (const [col, lw] of [[NERO, 2.6], ['#f3ead2', 1.3]]) tratto(c, col, lw, () => { for (let i = -5; i < 6; i++) for (const d of [-1, 1]) { c.moveTo(i * 22 - d * 40, -ALTA - 4); c.lineTo(i * 22 + d * 40, 6); } });
    c.restore(); for (const [col, lw] of [[NERO, 5], ['#f3ead2', 2.4]]) { sagoma(); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); }
    c.beginPath(); c.ellipse(0, 0, LARGA + 2, 6.5, 0, 0, Math.PI); c.lineWidth = 8.4; c.strokeStyle = NERO; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#8d96a6'; c.stroke(); // il cerchio, davanti alle zampe
    disco(c, 0, -ALTA, 6.4, 6, NERO); disco(c, 0, -ALTA, 4.4, 4, '#8d96a6');
    c.restore();
  }

  // Il buio si chiude attorno a un punto, come alla fine dei cartoni animati. aperto = da 0 (tutto buio) a 1.
  function sipario(c, x, y, aperto) {
    if (aperto >= 1) return;
    c.save(); c.beginPath(); c.rect(0, 0, CAMPO.w, CAMPO.h); const r = aperto * aperto * 640; if (r > 0) { c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2); } c.fillStyle = '#1a0d18'; c.fill('evenodd'); c.restore();
  }

  Object.assign(D, { rete, sipario });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
