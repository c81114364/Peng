/* Peng: i gomitoli. */
(function (L, D) {
  'use strict';
  const { GOMITOLI, TAGLIE } = L;
  const { TAU, NERO, tela, tratto, disco } = D;

  // base, ombra, luce
  const LANA = {
    XL: ['#d63a35', '#a3222b', '#f47a68'],
    L: ['#ef7d2d', '#bd5419', '#ffb16c'],
    M: ['#f3c23a', '#c58d1c', '#ffe388'],
    S: ['#a3cf4a', '#6f9a2a', '#d3ee97'],
    XS: ['#f28bb1', '#c15680', '#ffc6d9'],
  };

  // La lana gira, luce e ombra restano ferme: due immagini distinte.
  function preparaGomitolo(t, k) {
    const r = GOMITOLI[t].r, m = 3, lato = (r + m) * 2 * k, [base, ombra, luce] = LANA[t];
    const lana = tela(lato, lato), c = lana.getContext('2d');
    c.scale(k, k); c.translate(r + m, r + m);
    c.save();
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    c.fillStyle = base; c.fillRect(-r, -r, r * 2, r * 2);
    const passo = Math.max(2.4, r * 0.15), lw = Math.max(0.9, r * 0.045);
    for (const [ang, spost, alto] of [[0.35, 0, 1.1], [1.75, r * 0.38, 0.52], [-0.75, r * 0.3, 0.5]]) {
      c.save(); c.rotate(ang);
      c.beginPath(); c.ellipse(0, spost, r * 1.25, r * alto, 0, 0, TAU);
      c.fillStyle = base; c.fill();
      if (alto < 1) { c.strokeStyle = ombra; c.lineWidth = lw * 1.5; c.stroke(); }
      c.clip();
      for (let y = -r * alto; y <= r * alto; y += passo) {
        const curva = (q) => { c.moveTo(-r * 1.1, spost + y * 0.75 + q); c.quadraticCurveTo(0, spost + y * 1.35 + q, r * 1.1, spost + y * 0.75 + q); };
        tratto(c, ombra, lw, () => curva(0));
        tratto(c, luce, lw * 0.8, () => curva(passo * 0.45));
      }
      c.restore();
    }
    c.restore();
    c.lineWidth = Math.max(1.4, r * 0.05); c.strokeStyle = NERO; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();

    const volume = tela(lato, lato), v = volume.getContext('2d');
    v.scale(k, k); v.translate(r + m, r + m);
    v.beginPath(); v.arc(0, 0, r, 0, TAU); v.clip();
    v.fillStyle = 'rgba(48,14,36,.34)'; v.beginPath(); v.arc(0, 0, r, 0, TAU); v.arc(-r * 0.24, -r * 0.28, r * 1.02, 0, TAU, true); v.fill('evenodd');
    v.clearRect(-r * 1.5, -r * 1.5, 0, 0);
    v.strokeStyle = 'rgba(255,255,255,.5)'; v.lineWidth = r * 0.1; v.lineCap = 'round'; v.beginPath(); v.arc(0, 0, r * 0.8, Math.PI * 1.08, Math.PI * 1.42); v.stroke();
    return { lana, volume, raggio: r + m };
  }
  let sprite = {}, scalaSprite = 0;
  const scalaPronti = () => scalaSprite || 1;
  function preparaSprite(k) {
    if (k === scalaSprite) return;
    scalaSprite = k; sprite = {};
    for (const t of TAGLIE) sprite[t] = preparaGomitolo(t, k);
  }

  function gomitolo(c, g, t, fermo) {
    const s = sprite[g.t], q = s.raggio, col = LANA[g.t];
    // Il capo sciolto resta indietro rispetto al movimento.
    const d = g.vx > 0 ? -1 : 1, onda = fermo ? 0 : Math.sin(t * 7 + g.id) * g.r * 0.16;
    const coda = () => { c.moveTo(g.x + d * g.r * 0.7, g.y + g.r * 0.55); c.bezierCurveTo(g.x + d * g.r * 1.35, g.y + g.r * 0.95 + onda, g.x + d * g.r * 1.3, g.y + g.r * 0.2 - onda, g.x + d * g.r * 1.85, g.y + g.r * 0.5 + onda); };
    tratto(c, NERO, g.r * 0.09 + 2.6, coda); tratto(c, col[0], g.r * 0.09 + 0.8, coda);
    c.save(); c.translate(g.x, g.y);
    c.save(); c.rotate(g.rot); c.drawImage(s.lana, -q, -q, q * 2, q * 2); c.restore();
    c.drawImage(s.volume, -q, -q, q * 2, q * 2);
    if (g.paura > 0) {
      const r = g.r, v = g.vx > 0 ? -1 : 1, trema = Math.sin(t * 70) * r * 0.03; // guarda indietro, verso il gatto
      for (const l of [-1, 1]) {
        const x = l * r * 0.33 + v * r * 0.14 + trema, y = -r * 0.12;
        disco(c, x, y, r * 0.27 + 1.3, r * 0.36 + 1.3, NERO); disco(c, x, y, r * 0.27, r * 0.36, '#fff'); disco(c, x + v * r * 0.1, y + r * 0.08, r * 0.07 + 0.7, r * 0.07 + 0.7, NERO);
      }
    }
    c.restore();
  }

  Object.assign(D, { LANA, scalaPronti, preparaSprite, gomitolo });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
