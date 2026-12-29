/* Peng: le piattaforme con cui si compongono i livelli. */
(function (L) {
  'use strict';
  const { ANTA } = L;

  // colpi = graffi che servono per rompere una piattaforma; senza, è indistruttibile.
  // resto = che cosa cambia dopo il primo colpo: del telo rimane solo il portasciugamani.
  const mensola = (x, y, w) => ({ x, y, w, h: 16, aspetto: 'mensola' });
  const cartone = (x, y, w) => ({ x, y, w, h: 16, colpi: 1, aspetto: 'cartone' });
  const fioriera = (x, y) => ({ x, y, w: 120, h: 36, colpi: 2, aspetto: 'fioriera' });
  const telo = (x, y) => ({ x, y, w: 96, h: 44, colpi: 2, resto: { h: 7 }, aspetto: 'telo' });
  const cuscino = (x, y) => ({ x, y, w: 104, h: 38, colpi: 1, aspetto: 'cuscino' }); // mensola con un cuscino sopra: si rompe la mensola e lui cade
  const vaso = (x, y) => ({ x, y, w: 62, h: 38, colpi: 2, aspetto: 'vaso' });
  const assicella = (x, y) => ({ x, y, w: 50, h: 12, colpi: 1, aspetto: 'assicella' });
  // Pezzi piccoli da un colpo, come i mattoncini: chiudono i gomitoli o li guidano, e ogni graffio rompe solo quello che tocca.
  // dentro = contorno di tutto il gruppo, serve solo al disegno. PEZZO = lunghezza di un pezzo.
  const PEZZO = 24;
  const conta = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const pezzi = (aspetto, x, y, w, h, s) => { const dentro = { x, y, w, h, s }; return (a, b, c, d) => ({ x: x + a, y: y + b, w: c, h: d, colpi: 1, aspetto, dentro }); };
  // Chiuso su tutti i lati. nx e ny = quanti pezzi in largo e in alto.
  const riquadro = (aspetto, x, y, nx, ny, s = 14) => {
    const w = nx * PEZZO, h = ny * PEZZO + 2 * s, p = pezzi(aspetto, x, y, w, h, s);
    return [...conta(nx, (i) => p(i * PEZZO, 0, PEZZO, s)), ...conta(ny, (i) => p(0, s + i * PEZZO, s, PEZZO)), ...conta(ny, (i) => p(w - s, s + i * PEZZO, s, PEZZO)), ...conta(nx, (i) => p(i * PEZZO, h - s, PEZZO, s))];
  };
  // Senza coperchio: i gomitoli ci saltellano dentro, un po' più in alto a ogni rimbalzo, e se sono piccoli dopo una ventina di secondi scavalcano.
  const aperto = (aspetto, x, y, nx, ny, s = 12) => {
    const w = nx * PEZZO, h = ny * PEZZO + s, p = pezzi(aspetto, x, y, w, h, s);
    return [...conta(ny, (i) => p(0, i * PEZZO, s, PEZZO)), ...conta(ny, (i) => p(w - s, i * PEZZO, s, PEZZO)), ...conta(nx, (i) => p(i * PEZZO, h - s, PEZZO, s))];
  };
  // Cesta appesa a una carrucola: si sposta di corsa pixel attorno alla sua altezza. Due ceste con corsa opposta stanno in contrappeso.
  const cesta = (x, y, corsa) => aperto('vimini', x, y, 6, 3).map((p) => ({ ...p, base: p.y, corsa }));
  // Canna fumaria: piani con il passaggio una volta a destra e una a sinistra. Misure trovate provando:
  // con queste le XS scendono da sole una ogni pochi secondi, con altre restano su o cadono tutte insieme.
  const canna = (x, piani) => {
    const w = 256, passo = 66, buco = 42, cima = 34, s = 12, lato = 38, p = pezzi('mattone', x, 0, w, cima + piani * passo + s, s), muri = [];
    for (const m of [0, w - s]) muri.push(p(m, 0, s, cima), ...conta(2 * piani, (i) => p(m, cima + i * passo / 2, s, passo / 2)));
    return [...muri, ...conta(piani, (n) => conta(5, (i) => p(s + i * lato + (n % 2 ? buco : 0), cima + (n + 1) * passo, lato, s))).flat()];
  };
  // Graticcio: celle chiuse, con i listelli in comune. cw e ch = passo delle celle.
  const graticcio = (x, y, nx, ny, cw, ch, s = 10) => {
    const p = pezzi('graticcio', x, y, nx * cw + s, ny * ch + s, s), alto = (ch - s) / 2;
    return [...conta(ny + 1, (r) => conta(nx * 2, (i) => p(s / 2 + i * cw / 2, r * ch, cw / 2, s))).flat(), ...conta(ny, (r) => conta((nx + 1) * 2, (i) => p((i >> 1) * cw, r * ch + s + (i % 2) * alto, s, alto))).flat()];
  };
  const fila = (aspetto, x, y, n, w, h) => { const p = pezzi(aspetto, x, y, n * w, h, h); return conta(n, (i) => p(i * w, 0, w, h)); };
  // Carta igienica srotolata dal soffitto fino a due gatti da terra: ogni graffio ne stacca uno strappo.
  const rotolo = (x) => [{ x: x - 8, y: 4, w: 56, h: 36, aspetto: 'rotolo' }, ...conta(12, (i) => ({ x, y: 40 + i * 37, w: 40, h: 37, colpi: 1, aspetto: 'carta' }))];
  // turni = secondi in cui resta chiusa e in cui resta aperta, conto = secondi al prossimo movimento
  const anta = (x, y, w, aperta, conto = ANTA.turno, turni = [ANTA.turno, ANTA.turno]) => ({ x, y, w, h: 14, alto: 104, aspetto: 'anta', chiusa: !aperta, apertura: aperta ? 1 : 0, conto, turni });
  // Tre ante in fila: se ne chiude una alla volta, da sinistra a destra, e il varco sembra scorrere.
  const ventaglio = (x, y) => conta(3, (i) => anta(x + i * 104, y, 102, i > 0, (i || 1) * ANTA.varco, [ANTA.varco, 2 * ANTA.varco]));
  // Tenda a fili di perline: corsie aperte in basso, dove i gomitoli rimbalzano da terra. fili = quanti pezzi ha ogni filo.
  const tenda = (x, distanza, fili) => fili.flatMap((n, k) => conta(n, (i) => ({ x: x + k * distanza, y: i * 38, w: 12, h: 38, colpi: 1, aspetto: 'perline' })));
  // Scarpiera: colonne fisse con uno sportellino in fondo a ognuna. Aprirne uno fa uscire solo quello che c'è lì dentro.
  const scarpiera = (x, y, n, alto) => [
    { x, y: y - 12, w: n * 50 + 10, h: 12, aspetto: 'montante', dentro: { x, y: y - 12, w: n * 50 + 10, h: alto + 12, s: 10 } }, ...conta(n + 1, (i) => ({ x: x + i * 50, y, w: 10, h: alto, aspetto: 'montante' })),
    ...conta(n, (i) => ({ x: x + 10 + i * 50, y: y + alto - 14, w: 40, h: 14, colpi: 1, aspetto: 'sportello' })),
  ];
  // Blocchetti appesi a un cavo: casette per uccelli, che si rompono, e scatole elettriche fisse. chi = una lettera per blocchetto, c o s.
  const cavo = (x, y, distanza, chi) => [...chi].map((t, i) => (t === 'c' ? { x: x + i * distanza - 13, y, w: 26, h: 26, colpi: 1, aspetto: 'casetta' } : { x: x + i * distanza - 13, y, w: 26, h: 26, aspetto: 'scatolaFissa' }));

  Object.assign(L, { mensola, cartone, fioriera, telo, cuscino, vaso, assicella, conta, riquadro, aperto, cesta, canna, graticcio, fila, rotolo,
    anta, ventaglio, tenda, scarpiera, cavo });
})(globalThis.Logica = globalThis.Logica || {});
