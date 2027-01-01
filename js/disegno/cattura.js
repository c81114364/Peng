/* Peng: la rete dell'accalappiagatti: quando scade il tempo, e nel livello finale, dove si strappa. */
(function (L, D) {
  'use strict';
  const { CAMPO, RETE, limita } = L;
  const { NERO, TAU, disco, tratto, gettone } = D;

  const { larga: LARGA, alta: ALTA, vita: VITA } = RETE;
  const CORDA = '#f3ead2', FERRO = '#8d96a6', LEGNO = '#c08a52';
  // L'orlo del sacco e la maglia, a pezzetti, come con la bocca in giù. I buchi si aprono uno dopo l'altro e si allargano: [x, y, da quanti strappi].
  const orlo = []; for (let i = 0; i <= 48; i++) { const q = i / 24, [a, b, d, e] = q <= 1 ? [[-LARGA, 0], [-LARGA - 2, -ALTA * 0.62], [-30, -ALTA], [0, -ALTA]] : [[0, -ALTA], [30, -ALTA], [LARGA + 2, -ALTA * 0.62], [LARGA, 0]], u = q > 1 ? q - 1 : q, w = 1 - u; orlo.push([0, 1].map((k) => w ** 3 * a[k] + 3 * w * w * u * b[k] + 3 * w * u * u * d[k] + u ** 3 * e[k])); }
  const entro = ([x, y]) => y > -ALTA && Math.abs(x) < LARGA * Math.sqrt(1 - Math.min(1, y / ALTA) ** 2) + 3, MAGLIA = [];
  for (let i = -5; i < 6; i++) for (const d of [-1, 1]) for (let j = 0; j < 16; j++) { const p = (q) => [i * 22 - d * 44 + d * 88 * q, -ALTA - 4 + (ALTA + 8) * q], a = p(j / 16), b = p((j + 1) / 16); if (entro(a) || entro(b)) MAGLIA.push([a, b]); }
  const BUCHI = [[-4, -78, 1], [20, -62, 3], [-24, -58, 6], [4, -42, 9], [27, -36, 12], [-28, -32, 15], [-12, -14, 18], [16, -18, 20], [-8, -62, 23], [32, -14, 25], [-34, -46, 27]];
  const largo = ([, , da], strappi) => (strappi < da ? 0 : Math.min(15, 5 + (strappi - da) * 0.5));
  // Quel che resta dopo tanti strappi: solo i pezzi ancora attaccati al cerchio, e i capi che pendono, cioè i punti toccati da un pezzetto solo.
  const resti = [];
  function resto(strappi) {
    if (resti[strappi]) return resti[strappi];
    const buchi = BUCHI.map((b) => [b[0], b[1], largo(b, strappi)]).filter((b) => b[2] > 0), fuori = (x, y) => Math.min(99, ...buchi.map((b) => Math.hypot(x - b[0], y - b[1]) - b[2]));
    const sano = ([a, b]) => fuori((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) > 3, tutti = [...MAGLIA.filter(sano).map((l) => ({ l, orlo: false })), ...orlo.slice(1).map((q, i) => ({ l: [orlo[i], q], orlo: true })).filter((p) => sano(p.l))];
    const vicini = (p, q) => p.l.some((a) => q.l.some((b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < (p.orlo === q.orlo ? 0.5 : 5))), presi = new Set(tutti.filter((p) => p.l.some((a) => a[1] > -3)));
    for (const p of presi) for (const q of tutti) if (!presi.has(q) && vicini(p, q)) presi.add(q); // un insieme a cui si aggiunge mentre lo si scorre
    const pezzi = [...presi], capi = pezzi.flatMap((p) => p.l.filter((a) => a[1] < -6 && entro(a) && fuori(...a) < 10 && !pezzi.some((q) => q !== p && q.l.some((b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.5))));
    return (resti[strappi] = { interi: pezzi.filter((p) => !p.orlo).map((p) => p.l), bordo: pezzi.filter((p) => p.orlo).map((p) => p.l), capi });
  }
  const BOCCA = 6.5; // quanto è schiacciato il cerchio, visto di lato

  // Il manico, con cui qualcuno la tiene da fuori campo: da = dove comincia.
  const manico = (c, da) => { for (const [col, lw] of [[NERO, 9], [LEGNO, 5.4]]) tratto(c, col, lw, () => { c.moveTo(0, da); c.lineTo(26, da - 700); }); };
  const arco = (c, ry, da, a, fuori, dentro, col) => { for (const [colore, lw] of [[NERO, fuori], [col, dentro]]) { c.beginPath(); c.ellipse(0, 0, LARGA + 2, ry, 0, da, a); c.lineWidth = lw; c.strokeStyle = colore; c.stroke(); } };
  const davanti = (c, ry) => arco(c, ry, 0, Math.PI, 8.4, 5, FERRO), dietro = (c, ry) => arco(c, ry, Math.PI, TAU, 7, 4, '#757e8f');
  // La maglia con l'origine al centro del cerchio. strappi = quanti graffi ha preso, t = secondi, per i fili che pendono, v = da 1, bocca in giù, a -1, sacco che pende;
  // ry = mezza altezza del cerchio, onda = di quanto il fondo resta indietro.
  function maglia(c, strappi, t, v = 1, ry = BOCCA, onda = 0) {
    const { interi, bordo, capi } = resto(strappi), su = ([x, y]) => [x - onda * y / ALTA, y * v], corde = (l) => { for (const [a, b] of l) { c.moveTo(...su(a)); c.lineTo(...su(b)); } };
    c.save(); c.beginPath(); orlo.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...su(q))); c.closePath(); c.moveTo(LARGA, 0); c.ellipse(0, 0, LARGA, ry, 0, 0, v < 0 ? -TAU : TAU, v < 0); c.clip();
    c.fillStyle = `rgba(255,248,230,${0.1 * (1 - strappi / VITA)})`; c.fill(); for (const [col, lw] of [[NERO, 2.6], [CORDA, 1.3]]) tratto(c, col, lw, () => corde(interi)); c.restore();
    for (const [col, lw] of [[NERO, 5], [CORDA, 2.4]]) tratto(c, col, lw, () => corde(bordo));
    for (const [col, lw] of [[NERO, 2.6], [CORDA, 1.3]]) tratto(c, col, lw, () => capi.forEach((a, i) => { const [x, y] = su(a), o = Math.sin(t * 3 + i * 1.7) * 1.6, d = i % 2 ? 1 : -1; c.moveTo(x, y); c.bezierCurveTo(x + d * 3, y + 3, x - d * 2 + o, y + 6, x + d * 2 + o, y + 9 + i % 3 * 2); }));
  }

  // Cade sul gatto, si schiaccia un attimo e resta lì. q = secondi da quando è scaduto il tempo, x e terra = dove sta il gatto.
  const colpetto = (q) => Math.sin(q * 26) * Math.exp(-q * 9) * 0.14;
  function rete(c, x, terra, q) {
    const giu = Math.min(1, q / 0.28), molla = colpetto(Math.max(0, q - 0.28));
    c.save(); c.translate(x, terra - 620 * (1 - giu * giu)); c.scale(1 + molla, 1 - molla); c.lineJoin = 'round'; manico(c, -ALTA); maglia(c, 0, 0);
    davanti(c, BOCCA); disco(c, 0, -ALTA, 6.4, 6, NERO); disco(c, 0, -ALTA, 4.4, 4, FERRO); c.restore();
  }

  // La rete del livello finale (regole/finale.js), in due volte: prima quello che sta dietro al gatto, il manico attaccato al cerchio, poi il resto.
  // L'ombra a terra dice dove calerà, e si fa scura durante l'avviso.
  function reteViva(c, st, t, sotto) {
    const r = st.rete, scossa = r.fa === 'scossa', dentro = r.fa === 'presa', terra = CAMPO.pavimento, rotta = r.fa === 'rotta', bassa = Math.max(0, Math.min(1, (r.y - RETE.su) / (terra - RETE.su)));
    if (sotto && !rotta && r.y > 0) disco(c, r.x, terra + 7, LARGA * (0.8 + 0.25 * bassa), 6, `rgba(30,12,24,${scossa ? 0.34 + 0.12 * Math.sin(t * 40) : 0.13 + 0.25 * bassa})`);
    const trema = scossa ? 1 - 0.6 * r.gira : 0, x = r.x + Math.sin(t * 62) * 4 * trema, y = r.y + (r.y > terra - 20 ? 8 : 0), molla = ['posa', 'presa'].includes(r.fa) ? colpetto(r.t) : Math.sin(r.colpo * 42) * r.colpo * 0.35;
    const agita = dentro ? (st.gatto.pancia > 0 ? Math.sin(t * 47) * 0.07 : Math.sin(t * 21) * 0.02 * (Math.sin(t * 2.3) > 0 ? 1 : 0.2)) : Math.sin(t * 1.7) * 0.015 + Math.sin(t * 62) * 0.05 * trema;
    const v = -Math.cos(Math.PI * r.gira), ry = BOCCA + 30 * Math.sin(Math.PI * r.gira); // mentre si rovescia il cerchio si vede aperto
    c.save(); c.translate(x, y); c.rotate(agita); c.scale(1 + molla, 1 - molla); c.lineJoin = 'round';
    if (sotto) { c.save(); if (rotta) c.translate(0, -(r.y - r.da.y) - 900 * r.t * r.t); manico(c, -ry + 2); c.restore(); dietro(c, ry); } // rotta la rete, il manico torna su da solo e il cerchio cade
    else { if (!rotta) maglia(c, VITA - r.vita, t, v, ry, limita(-r.onda * 0.09 + Math.sin(t * 2.4) * 2, -20, 20) * (1 - r.gira)); davanti(c, ry); }
    c.restore();
    if (!sotto && r.dono !== null && r.aspetta === null && r.t >= RETE.tiene) { tratto(c, 'rgba(255,244,220,.5)', 3, () => { for (const d of [-13, 0, 13]) { c.moveTo(st.gatto.x + d, r.dono - 34); c.lineTo(st.gatto.x + d, r.dono - 96 - 20 * Math.abs(d / 13)); } }); c.save(); c.translate(st.gatto.x, r.dono); gettone(c, 'pancia', 36); c.restore(); }
  }

  // Il buio si chiude attorno a un punto, come alla fine dei cartoni animati. aperto = da 0 (tutto buio) a 1.
  function sipario(c, x, y, aperto) {
    if (aperto >= 1) return;
    c.save(); c.beginPath(); c.rect(0, 0, CAMPO.w, CAMPO.h); const r = aperto * aperto * 640; if (r > 0) { c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2); } c.fillStyle = '#1a0d18'; c.fill('evenodd'); c.restore();
  }

  Object.assign(D, { rete, reteViva, sipario });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
