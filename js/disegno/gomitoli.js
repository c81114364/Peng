/* Peng: i gomitoli. */
(function (L, D) {
  'use strict';
  const { GOMITOLI, TAGLIE, OGGETTI } = L;
  const { TAU, NERO, tela, tratto, disco } = D;

  // base, ombra, luce
  const LANA = {
    XL: ['#d63a35', '#a3222b', '#f47a68'],
    L: ['#ef7d2d', '#bd5419', '#ffb16c'],
    M: ['#f3c23a', '#c58d1c', '#ffe388'],
    S: ['#a3cf4a', '#6f9a2a', '#d3ee97'],
    XS: ['#f28bb1', '#c15680', '#ffc6d9'],
  };
  // I gomitoli speciali di Panico, grandi come un M: d'oro quello con occhio e forbici, d'argento quello con la Difesa. raggi e alone sono la luce attorno.
  const ORO = { lana: ['#ffe9a3', '#cf9320', '#fffbe6'], raggi: 'rgba(255,226,122,.55)', alone: 'rgba(255,240,180,.6)' };
  const ARGENTO = { lana: ['#dfe9f2', '#7f94aa', '#ffffff'], raggi: 'rgba(196,226,255,.6)', alone: 'rgba(222,240,255,.6)' };
  const quale = (g) => (OGGETTI[g.giro[0]].casella === 'difesa' ? ARGENTO : ORO);

  // La lana gira, luce e ombra restano ferme: due immagini distinte.
  function preparaGomitolo(t, k, lana3 = LANA[t]) {
    const r = GOMITOLI[t].r, m = 3, lato = (r + m) * 2 * k, [base, ombra, luce] = lana3;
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
    for (const s of [ORO, ARGENTO]) s.sprite = preparaGomitolo('M', k, s.lana);
  }

  function aureola(c, g, t, { raggi, alone }) {
    c.save(); c.translate(g.x, g.y); c.rotate(t * 0.7); c.fillStyle = raggi;
    for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); c.beginPath(); c.moveTo(-6, -g.r); c.lineTo(0, -g.r - 13 - Math.sin(t * 5 + i * 2) * 3); c.lineTo(6, -g.r); c.fill(); }
    c.restore(); disco(c, g.x, g.y, g.r + 4, g.r + 4, alone);
  }
  function gomitolo(c, g, t, fermo) {
    const speciale = g.giro && quale(g), s = speciale ? speciale.sprite : sprite[g.t], q = s.raggio, col = speciale ? speciale.lana : LANA[g.t];
    if (g.arriva) { const filo = () => { c.moveTo(g.x, 0); c.lineTo(g.x, Math.max(0, g.y - g.r)); }; tratto(c, NERO, 4, filo); tratto(c, col[0], 2, filo); } // cala dal soffitto
    if (speciale) aureola(c, g, t, speciale);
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
