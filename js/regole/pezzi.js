/* Peng: le piattaforme con cui si compongono i livelli. */
(function (L) {
  'use strict';
  const { ANTA, CAMPO } = L;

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
  // Fila fra due staffe fisse che sporgono in alto: quello che ci corre sopra non esce dai lati.
  const staffa = (x, y) => ({ x, y, w: 21, h: 42, aspetto: 'staffa' });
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

  // Tettoia a gradini, aperta ai lati: chi = una lettera per gradino da sinistra a destra, f = ardesia fissa, t = tegola che si rompe.
  // y = altezza del gradino di mezzo, il più alto. I gomitoli scendono dai lati, e il vento li spinge da una parte o dall'altra.
  const tettoia = (y, chi) => [...chi].map((t, i) => ({ x: CAMPO.w / 2 + (i - chi.length / 2) * 44, y: y + Math.abs(i - (chi.length - 1) / 2) * 16, w: 44, h: 16, ...(t === 't' ? { colpi: 1, aspetto: 'tegola' } : { aspetto: 'ardesia' }) }));
  // Muro fisso con le fessure: tratti = da che altezza a che altezza è pieno. Una fessura larga poco più di una taglia, messa
  // all'altezza a cui quella taglia arriva rimbalzando da terra, fa passare quasi solo lei.
  const muro = (x, w, ...tratti) => tratti.map(([da, a]) => ({ x, y: da, w, h: a - da, aspetto: 'muro' }));
  // Stanza sospesa, come in Pang: soffitto fisso, pareti a fessure da cui escono solo S e XS, pavimento di bancali da rompere.
  const stanzetta = (x, y) => {
    const w = 140, h = 236, s = 16, dentro = { x, y, w, h, s }, lati = [[s, 44], [82, 98], [136, 152], [190, h]].map(([da, a]) => [y + da, y + a]);
    return [{ x, y, w, h: s, aspetto: 'muro' }, ...muro(x, s, ...lati), ...muro(x + w - s, s, ...lati), ...conta(4, (i) => ({ x: x + s + i * 27, y: y + h - s, w: 27, h: s, colpi: 1, aspetto: 'bancale' }))].map((p) => ({ ...p, dentro }));
  };

  // Cartelli stradali appesi a un cavo del tram: scorrono sempre dalla stessa parte e, usciti da un lato, rientrano dall'altro.
  // v = pixel al secondo, negativa verso sinistra. chi = una lettera per cartello: c si rompe, f è fisso. da = dove comincia il primo.
  // giro = quanto è lungo il percorso: deve bastare perché un cartello sparisca del tutto prima di ricomparire.
  const cartelli = (y, v, w, distanza, chi, da = 0) => [...chi].map((t, i) => ({ x: da + i * distanza, y, w, h: 20, v, giro: distanza * chi.length, ...(t === 'c' ? { colpi: 1, aspetto: 'freccia' } : { aspetto: 'frecciaFissa' }) }));
  // Lampione con un gomitolo chiuso dentro: solo il vetro in fondo si rompe. w e h = misure di fuori.
  const lampione = (x, y, w = 58, h = 86, s = 9) => {
    const dentro = { x, y, w, h, s };
    return [{ x, y, w, h: s }, { x, y: y + s, w: s, h: h - 2 * s }, { x: x + w - s, y: y + s, w: s, h: h - 2 * s }, { x, y: y + h - s, w, h: s, colpi: 1 }].map((p) => ({ ...p, aspetto: p.colpi ? 'vetrino' : 'lanterna', dentro }));
  };

  // Tubi e solette dei sotterranei: fissi, fermano graffi e gomitoli.
  // vano = quanto è largo dentro il tubo di cui questo pezzo è la parete sinistra: serve solo per il disegno.
  const tubo = (x, y, w, h, vano) => ({ x, y, w, h, aspetto: 'tubo', ...(vano ? { vano } : {}) });
  // Una valvola comanda due paratoie: una è sempre aperta, e ogni graffio che la colpisce le scambia. chiusa vale come per le ante:
  // tirata su, non ferma niente. vuole = come deve diventare appena nessuno la blocca.
  const valvola = (x, y) => ({ x: x - 17, y, w: 34, h: 32, aspetto: 'valvola', giri: 0, giro: 0 }); // giri = quante volte l'hanno colpita, giro = a che punto è il volantino
  const paratoia = (x, y, w, aperta) => ({ x, y, w, h: 12, aspetto: 'paratoia', chiusa: aperta, vuole: aperta, apertura: aperta ? 1 : 0 });
  // Livello 27: una soletta da parete a parete con due bocche, e sotto ognuna un tubo. da = dove comincia la bocca di sinistra, l'altra è a specchio.
  const bivio = (da = 72, larga = 70, y = 190, fondo = 308) => {
    const a = CAMPO.w - da - larga;
    return [tubo(0, y, da, 12), tubo(da + larga, y, a - da - larga, 12), tubo(a + larga, y, CAMPO.w - a - larga, 12), paratoia(da, y, larga, true), paratoia(a, y, larga, false),
      ...[da, a].flatMap((x) => [tubo(x - 12, y + 12, 12, fondo - y - 12, larga), tubo(x + larga, y + 12, 12, fondo - y - 12)]), valvola(CAMPO.w / 2, y + 12)];
  };
  // Livello 28: tre tubi verticali, aperti in alto, con i tappi da rompere: uno in fondo a quelli di fuori, tre lungo quello di mezzo.
  const tappo = (x, y, w) => ({ x, y, w, h: 12, colpi: 1, aspetto: 'tappo' });
  const tubature = () => [
    tubo(0, 118, 52, 12), tubo(110, 118, 88, 12), tubo(262, 118, 88, 12), tubo(408, 118, 52, 12), tubo(40, 130, 12, 240, 58), tubo(110, 130, 12, 240), tubo(186, 130, 12, 178, 64), tubo(262, 130, 12, 178), tubo(338, 130, 12, 240, 58), tubo(408, 130, 12, 240),
    tubo(122, 296, 64, 12), tubo(274, 296, 64, 12), tappo(52, 358, 58), tappo(350, 358, 58), ...conta(3, (i) => tappo(198, 176 + i * 60, 64)),
  ];
  const colonna = (x, h) => ({ x, y: 0, w: 26, h, aspetto: 'colonna' });
  // Treno appeso a una rotaia: due carrozze con una porta ciascuna. scarto = dove sta ogni pezzo rispetto alla coda; le porte aperte
  // non fermano niente. Come si muove sta in ostacoli.js.
  const treno = (y, h = 74) => [[0, 82], [82, 60, true], [142, 156], [298, 60, true], [358, 82]].map(([scarto, w, porta]) => ({ x: -999, y, w, h, scarto, vx: 0, aspetto: porta ? 'porta' : 'carrozza', ...(porta ? { chiusa: false, apertura: 0 } : {}) }));

  Object.assign(L, { mensola, cartone, fioriera, telo, cuscino, vaso, assicella, conta, riquadro, aperto, cesta, canna, graticcio, fila, staffa, rotolo,
    anta, ventaglio, tenda, scarpiera, cavo, tettoia, muro, stanzetta, cartelli, lampione, bivio, tubature, colonna, treno });
})(globalThis.Logica = globalThis.Logica || {});
