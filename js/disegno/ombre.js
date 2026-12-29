/* Peng: le ombre, sulla prima cosa che incontrano. */
(function (L, D) {
  'use strict';
  const { PAV, tratto } = D;

  // L'ombra cade dritta sulla prima cosa che incontra: può dividersi fra una piattaforma e quello che c'è sotto.
  // Torna i pezzi { x, y, rx, ry, a, b, v, p }: a e b = da dove a dove si vede; v = quanto è vicina; p = la piattaforma, se non è il pavimento.
  function proietta(st, x, y, r) {
    const pezzi = [], largo = (su) => { const v = Math.max(0, 1 - (su - y) / 460); return { v, rx: r * (0.55 + 0.4 * v) }; };
    const sotto = st.piattaforme.filter((p) => !p.chiusa && p.y > y && p.x < x + r && p.x + p.w > x - r).sort((p, q) => p.y - q.y || p.x - q.x);
    let liberi = [[x - r, x + r]];
    const posa = (su, da, fino, p) => {
      const { v, rx } = largo(su), a = Math.max(da, x - rx), b = Math.min(fino, x + rx), prima = pezzi[pezzi.length - 1]; if (b - a < 0.5) return;
      if (p && prima && prima.su === su && prima.p.aspetto === p.aspetto && p.aspetto !== 'casetta' && Math.abs(prima.b - a) < 0.5) prima.b = b; // due segmenti accostati, un'ombra sola
      else pezzi.push({ x, su, y: p ? su + 3 : su + 6, rx, ry: p ? 2.4 + r * 0.02 : 3 + r * 0.05, a, b, v, p });
    };
    for (const p of sotto) {
      const orlo = p.aspetto === 'cuscino' ? 10 : 0; // gli angoli del cuscino sono più bassi e più stretti della mensola
      for (const [da, a] of liberi) posa(p.y, Math.max(da, p.x + orlo), Math.min(a, p.x + p.w - orlo), p);
      liberi = liberi.flatMap(([da, a]) => [[da, Math.min(a, p.x)], [Math.max(da, p.x + p.w), a]]).filter(([da, a]) => a - da > 0.5);
    }
    for (const [da, a] of liberi) posa(PAV, da, a, null);
    return pezzi.filter((o) => o.b - o.a > 4); // un filo d'ombra passato da una fessura sembra sporco
  }
  const limite = (v) => Math.max(-1, Math.min(1, v));
  function ombra(c, o) {
    const col = `rgba(30,12,24,${(o.p ? 0.2 : 0.12) + 0.22 * o.v})`, { x, y, rx, ry, a, b, p } = o;
    if (p && p.aspetto === 'casetta') { // il tetto è a punta: l'ombra segue le falde
      const falda = (q) => p.y + 0.5 + Math.abs(q - p.x - 13) * 0.69, m = p.x + 13;
      tratto(c, col, 3.4, () => { c.moveTo(a, falda(a)); if (a < m && b > m) c.lineTo(m, falda(m)); c.lineTo(b, falda(b)); }); return;
    }
    const da = Math.acos(limite((b - x) / rx)), fino = Math.acos(limite((a - x) / rx));
    c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, da, fino); c.ellipse(x, y, rx, ry, 0, -fino, -da); c.closePath(); c.fill();
  }

  Object.assign(D, { proietta, ombra });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
