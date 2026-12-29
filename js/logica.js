/* Peng: regole del gioco. Nessun disegno e nessun accesso alla pagina,
   così le stesse regole girano nel browser e nelle prove con Node. */
(function (globale) {
  'use strict';

  const CAMPO = { w: 800, h: 450, pavimento: 412 };
  const GRAVITA = 520;
  const PASSO = 1 / 120;
  const VX = 105;          // velocità orizzontale, uguale per tutte le taglie
  const SPINTA = 225;      // saltino dei due gomitoli appena divisi

  // r = raggio, rimbalzo = altezza raggiunta dopo aver toccato il pavimento
  const TAGLIE = ['XS', 'S', 'M', 'L', 'XL'];
  const GOMITOLI = {
    XS: { r: 9, rimbalzo: 80 },
    S: { r: 15, rimbalzo: 125 },
    M: { r: 24, rimbalzo: 185 },
    L: { r: 36, rimbalzo: 250 },
    XL: { r: 50, rimbalzo: 300 },
  };
  for (const t of TAGLIE) GOMITOLI[t].vr = Math.sqrt(2 * GRAVITA * GOMITOLI[t].rimbalzo);
  const VR_MIN = Math.sqrt(2 * GRAVITA * 45); // rimbalzo minimo sulle piattaforme

  const GATTO = { mezzo: 12, alto: 45, v: 200, piano: 0.4 }; // piano = quanta velocità resta al passo lento della levetta
  const GRAFFIO = { v: 480, partenza: 52, appeso: 3, sconto: 1 }; // sconto = secondi tolti da ogni colpo dato mentre è occupato
  const ZAMPATA = 0.3;     // durata del gesto, solo per il disegno
  const SCATTO = { v: 640, durata: 0.2, ricarica: 1.6 };
  // Pancia all'aria: zona graffiata attorno al gatto e ritmo delle zampate. scampo = tempo in cui
  // un gomitolo appena diviso non può essere colpito di nuovo: nasce ancora sopra il gatto.
  // Con il focus non può allontanarsi: lo scampo dura di più, altrimenti la pancia svuoterebbe la stanza.
  const PANCIA = { durata: 2, ricarica: 15, mezzo: 34, alto: 74, ritmo: 0.13, scampo: 0.35, scampoFermo: 0.7, rialzo: 0.3 };
  // Soffio: area rotonda attorno al gatto. Ogni uso nello stesso livello allunga la ricarica di aggravio.
  const SOFFIO = { durata: 1, raggio: 58, centro: 24, spinta: 420, paura: 0.9, ricarica: 10, aggravio: 5, ricaricaMax: 30 };

  // Ante a ribalta dei pensili: chiuse stanno contro il mobile e non fermano niente, aperte sono mensole.
  // turno = secondi fra un movimento e l'altro, avviso = quanto tremano prima, giro = durata del movimento.
  // minimo = se dopo un'attesa restano meno secondi di così al turno dopo, non vale più la pena di muoversi.
  // varco = per quanto resta chiusa ogni anta quando si chiudono a turno.
  const ANTA = { turno: 3.5, avviso: 0.7, giro: 0.22, minimo: 1, varco: 2.4 };

  // Ceste in contrappeso: periodo = secondi per scendere, risalire e tornare al punto di partenza.
  const CARRUCOLA = { periodo: 9 };

  // Lavatrici collegate: il gomitolo che entra con il centro nella bocca di un oblò esce dall'altro.
  // aspira e sputa sono la prima e l'ultima parte del viaggio, quando si vede entrare e uscire.
  // Passa un gomitolo alla volta; dopo l'uscita le due lavatrici restano chiuse per pausa secondi.
  const LAVATRICE = { bocca: 30, viaggio: 1.6, aspira: 0.25, sputa: 0.3, pausa: 3 };

  // Pozze: secondi per fermarsi e per partire da piena velocità. Fermarsi o girarsi scivola, partire quasi no:
  // un tocco breve sposta di poco e si riesce sempre a schivare.
  const POZZA = { ferma: 0.45, parte: 0.18 };

  // Cuscino caduto dalla mensola: dentro ci sono due XS, che escono dovunque si rompa.
  const CUSCINO = { w: 92, h: 26 };

  // Letto a molle: sul materasso i gomitoli rimbalzano molto più in alto, ma sempre un po' sotto il soffitto.
  // altezza = di quante volte cresce il rimbalzo, dura = secondi in cui il materasso resta schiacciato (solo per il disegno).
  const LETTO = { altezza: 2, soffitto: 6, dura: 0.45 };

  // Aspirapolvere: va avanti e indietro lungo il muro e mangia gli oggetti a terra. Se trova il gatto torna indietro,
  // quindi stargli davanti protegge un oggetto. bocca = quanto deve essere vicino, gusto = secondi per mandarlo giù.
  const ASPIRAPOLVERE = { v: 80, r: 24, bocca: 20, gusto: 0.4 };

  // Vento a raffiche, una volta per parte: sposta i gomitoli, mai il gatto. Durante l'avviso la girandola gira già dalla
  // parte in cui soffierà. leggero = quanto prende ogni taglia; la spinta resta sotto VX, quindi un gomitolo rallenta ma non torna indietro.
  const VENTO = { calma: 3.2, avviso: 1.1, raffica: 3.2, sale: 0.4, leggero: { XS: 1.2, S: 1, M: 0.8, L: 0.6, XL: 0.45 } };

  // Una casella tiene un solo oggetto: chi arriva sovrascrive. Scatola e ottava vita non ne occupano.
  // Fa eccezione tempo: focus ed erba gatta si sovrappongono, ognuno con il suo conto alla rovescia.
  const OGGETTI = {
    doppio: { nome: 'Doppio graffio', casella: 'graffio', peso: 14, testo: 'Due graffi insieme sul muro' },
    artiglio: { nome: 'Artiglio appeso', casella: 'graffio', peso: 14, testo: 'Lo strappo resta aperto per 3 secondi; insisti a graffiare per chiuderlo prima' },
    tiragraffi: { nome: 'Tiragraffi', casella: 'graffio', peso: 4, testo: 'Il gomitolo colpito salta una taglia' },
    scatola: { nome: 'Scatola di cartone', casella: null, peso: 14, testo: 'Assorbe un colpo, poi si rompe; si rompe anche usando la Difesa' },
    scatto: { nome: 'Scatto felino', casella: 'difesa', peso: 9, testo: 'Scatto invulnerabile, con ricarica' },
    pancia: { nome: 'Pancia all’aria', casella: 'difesa', peso: 9, testo: 'Per 2 secondi graffia con tutte le zampe chi si avvicina. Ricarica lenta' },
    soffio: { nome: 'Soffio', casella: 'difesa', peso: 9, testo: 'Per 1 secondo respinge i gomitoli. Ricarica sempre più lenta a ogni uso' },
    focus: { nome: 'Focus', casella: 'tempo', peso: 10, durata: 4, testo: 'Blocca i gomitoli e li rende innocui' },
    erba: { nome: 'Erba gatta', casella: 'tempo', peso: 16, durata: 8, testo: 'Il tempo rallenta: gomitoli molto più lenti' },
    vita: { nome: 'Ottava vita', casella: null, peso: 4, testo: 'Una vita in più' },
  };
  const RITMO = { erba: 0.4, focus: 0 };   // velocità dei gomitoli: il gatto e i graffi non cambiano
  const CADUTA = { probabilita: 0.15, vuotiMax: 7, v: 95, aTerra: 6 };
  // Oggetti e piattaforme: r = mezza larghezza, scansa = velocità con cui si scosta dai bordi per infilarsi in un buco,
  // giuntura = fessure più strette del doppio non lo fanno passare.
  const OGGETTO = { r: 15, scansa: 160, giuntura: 6 };

  const STATISTICHE = {
    gatto: { nome: 'Zampe veloci', testo: 'Velocità del gatto', passo: 0.04 },
    graffio: { nome: 'Graffio rapido', testo: 'Velocità dei graffi', passo: 0.05 },
    durata: { nome: 'Sguardo Fisso', testo: 'Durata degli effetti', passo: 0.05 },
  };
  const GRADO_MAX = 10;    // al massimo: gatto 280, graffio 720, focus 6 s, erba gatta 12 s
  const VITE_INIZIALI = 3;

  // materiale = che cosa si graffia: cambia colore dello strappo e suono, non le regole
  const STANZE = [
    { nome: 'Soggiorno', materiale: 'carta', finale: 'Stanza in ordine!' },
    { nome: 'Soggiorno con libreria', materiale: 'carta', finale: 'Stanza in ordine!' },
    { nome: 'Solaio', materiale: 'legno', finale: 'Solaio in ordine!' },
    { nome: 'Giardino', materiale: 'legno', finale: 'Giardino in ordine!' },
    { nome: 'Cortile', materiale: 'stoffa', finale: 'Cortile in ordine!' },
    { nome: 'Cucina', materiale: 'piastrelle', finale: 'Cucina in ordine!' },
    { nome: 'Lavanderia', materiale: 'piastrelle', finale: 'Bucato finito!' },
    { nome: 'Bagno', materiale: 'piastrelle', finale: 'Bagno in ordine!' },
    { nome: 'Camera da letto', materiale: 'carta', finale: 'Letto rifatto!' },
    { nome: 'Corridoio', materiale: 'carta', finale: 'Corridoio in ordine!' },
    { nome: 'Tetto', materiale: 'piastrelle', finale: 'Tetto sgombro!' },
  ];

  // Due livelli per stanza. Gomitoli: taglia, x, y, verso.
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
  // Senza coperchio: i gomitoli ci saltellano dentro, un po' più in alto a ogni rimbalzo, e dopo una ventina di secondi scavalcano.
  const aperto = (aspetto, x, y, nx, ny, s = 12) => {
    const w = nx * PEZZO, h = ny * PEZZO + s, p = pezzi(aspetto, x, y, w, h, s);
    return [...conta(ny, (i) => p(0, i * PEZZO, s, PEZZO)), ...conta(ny, (i) => p(w - s, i * PEZZO, s, PEZZO)), ...conta(nx, (i) => p(i * PEZZO, h - s, PEZZO, s))];
  };
  // Cesta appesa a una carrucola: si sposta di corsa pixel attorno alla sua altezza. Due ceste con corsa opposta stanno in contrappeso.
  const cesta = (x, y, corsa) => aperto('vimini', x, y, 6, 3).map((p) => ({ ...p, base: p.y, corsa }));
  // Canna fumaria: quattro piani con il passaggio una volta a destra e una a sinistra. Misure trovate provando:
  // con queste le XS scendono da sole una ogni paio di secondi, con altre restano su o cadono tutte insieme.
  const canna = (x) => {
    const w = 256, passo = 66, buco = 42, cima = 34, s = 12, lato = 38, p = pezzi('mattone', x, 0, w, cima + 4 * passo + s, s), muri = [];
    for (const m of [0, w - s]) muri.push(p(m, 0, s, cima), ...conta(8, (i) => p(m, cima + i * passo / 2, s, passo / 2)));
    return [...muri, ...conta(4, (n) => conta(5, (i) => p(s + i * lato + (n % 2 ? buco : 0), cima + (n + 1) * passo, lato, s))).flat()];
  };
  // Graticcio: celle chiuse, con i listelli in comune. cw e ch = passo delle celle.
  const graticcio = (x, y, nx, ny, cw, ch, s = 10) => {
    const p = pezzi('graticcio', x, y, nx * cw + s, ny * ch + s, s), alto = (ch - s) / 2;
    return [...conta(ny + 1, (r) => conta(nx * 2, (i) => p(s / 2 + i * cw / 2, r * ch, cw / 2, s))).flat(), ...conta(ny, (r) => conta((nx + 1) * 2, (i) => p((i >> 1) * cw, r * ch + s + (i % 2) * alto, s, alto))).flat()];
  };
  const fila = (aspetto, x, y, n, w, h) => { const p = pezzi(aspetto, x, y, n * w, h, h); return conta(n, (i) => p(i * w, 0, w, h)); };
  const pila = (aspetto, x, y, n, w, h) => { const p = pezzi(aspetto, x, y, w, n * h, w); return conta(n, (i) => p(0, i * h, w, h)); };
  // Carta igienica srotolata dal soffitto fino a due gatti da terra: ogni graffio ne stacca uno strappo.
  const rotolo = (x) => [{ x: x - 8, y: 4, w: 56, h: 36, aspetto: 'rotolo' }, ...conta(7, (i) => ({ x, y: 40 + i * 37, w: 40, h: 37, colpi: 1, aspetto: 'carta' }))];
  // turni = secondi in cui resta chiusa e in cui resta aperta, conto = secondi al prossimo movimento
  const anta = (x, w, aperta, conto = ANTA.turno, turni = [ANTA.turno, ANTA.turno]) => ({ x, y: 196, w, h: 14, alto: 104, aspetto: 'anta', chiusa: !aperta, apertura: aperta ? 1 : 0, conto, turni });
  // Tre ante in fila: se ne chiude una alla volta, da sinistra a destra, e il varco sembra scorrere.
  const ventaglio = (x) => conta(3, (i) => anta(x + i * 104, 102, i > 0, (i || 1) * ANTA.varco, [ANTA.varco, 2 * ANTA.varco]));
  // Tenda a fili di perline: corsie aperte in basso, dove i gomitoli rimbalzano da terra. fili = quanti pezzi ha ogni filo.
  const tenda = (x, distanza, fili) => fili.flatMap((n, k) => conta(n, (i) => ({ x: x + k * distanza, y: i * 38, w: 12, h: 38, colpi: 1, aspetto: 'perline' })));
  // Scarpiera: colonne fisse con uno sportellino in fondo a ognuna. Aprirne uno fa uscire solo quello che c'è lì dentro.
  const scarpiera = (x, y, n, alto) => [
    { x, y: y - 12, w: n * 50 + 10, h: 12, aspetto: 'montante', dentro: { x, y: y - 12, w: n * 50 + 10, h: alto + 12, s: 10 } }, ...conta(n + 1, (i) => ({ x: x + i * 50, y, w: 10, h: alto, aspetto: 'montante' })),
    ...conta(n, (i) => ({ x: x + 10 + i * 50, y: y + alto - 14, w: 40, h: 14, colpi: 1, aspetto: 'sportello' })),
  ];
  // Blocchetti appesi a un cavo: casette per uccelli, che si rompono, e scatole elettriche fisse. chi = una lettera per blocchetto, c o s.
  const cavo = (x, y, distanza, chi) => [...chi].map((t, i) => (t === 'c' ? { x: x + i * distanza - 13, y, w: 26, h: 26, colpi: 1, aspetto: 'casetta' } : { x: x + i * distanza - 13, y, w: 26, h: 26, aspetto: 'scatolaFissa' }));
  const LIVELLI = [
    { stanza: 0, gomitoli: [['L', 200, 150, 1]], piattaforme: [] },
    { stanza: 0, gomitoli: [['L', 140, 130, 1], ['M', 690, 170, -1]], piattaforme: [] },
    { stanza: 1, gomitoli: [['L', 150, 110, 1], ['L', 650, 110, -1]], piattaforme: [mensola(180, 215, 140), cartone(480, 215, 140)] },
    { stanza: 1, gomitoli: [['L', 400, 100, 1], ['M', 130, 120, 1], ['M', 700, 120, -1]], piattaforme: [cartone(110, 250, 120), mensola(330, 190, 140), cartone(570, 250, 120)] },
    // Tre scatoloni senza coperchio: si sceglie quale aprire per primo.
    {
      stanza: 2,
      gomitoli: [['S', 110, 175, 1], ['S', 170, 175, -1], ['M', 400, 105, 1], ['S', 630, 175, 1], ['S', 690, 175, -1]],
      piattaforme: [...aperto('scatolone', 80, 160, 5, 3), ...aperto('scatolone', 328, 70, 6, 4), ...aperto('scatolone', 600, 160, 5, 3)],
    },
    // Le XS scendono dalla canna fumaria un piano alla volta. Rompere i mattoni apre scorciatoie.
    { stanza: 2, gomitoli: [...conta(16, (i) => ['XS', 296 + i * 208 / 15, 50 + (i * 11) % 26, i % 2 ? 1 : -1]), ['M', 110, 130, 1], ['M', 690, 130, -1]], piattaforme: canna(272) },
    { stanza: 3, gomitoli: [['XL', 400, 130, 1]], piattaforme: riquadro('cassa', 304, 62, 8, 6) },
    {
      stanza: 3,
      gomitoli: [
        ['XS', 245, 90, 1], ['XS', 270, 100, -1], ['M', 350, 95, 1], ['S', 450, 95, -1], ['XS', 530, 90, 1], ['XS', 555, 100, -1],
        ['S', 258, 180, 1], ['XS', 340, 180, 1], ['XS', 365, 190, -1], ['XS', 440, 180, 1], ['XS', 465, 190, -1], ['S', 542, 180, -1],
        ['S', 90, 160, 1], // l'unico libero
      ],
      piattaforme: graticcio(205, 50, 4, 2, 95, 85),
    },
    { stanza: 4, gomitoli: [['M', 170, 160, 1], ['L', 400, 90, 1], ['M', 630, 160, -1]], piattaforme: [...cesta(98, 125, 45), fioriera(340, 215), ...cesta(558, 125, -45)] },
    // Due file di vasi a zigzag: gli S vanno a destra su quella in alto, cadono sull'altra, tornano indietro e scendono a terra.
    {
      stanza: 4,
      gomitoli: [['S', 40, 50, 1], ['S', 118, 70, -1], ['S', 196, 46, 1], ['S', 280, 74, -1], ['S', 360, 60, 1], ['S', 446, 90, -1], ['S', 610, 150, 1], ['S', 700, 130, -1]],
      piattaforme: [...[84, 106, 113, 117, 138].map((y, i) => vaso(2 + i * 84, y)), ...[273, 263, 242, 238, 206].map((y, i) => vaso(400 + i * 84, y))],
    },
    // Pavimento di ante con due varchi che scorrono: solo da lì cadono i gomitoli e passano i graffi.
    { stanza: 5, gomitoli: [['M', 250, 90, 1], ['S', 330, 120, -1], ['S', 420, 80, 1], ['S', 560, 120, -1], ['M', 660, 100, -1]], piattaforme: [...ventaglio(4), mensola(318, 196, 164), ...ventaglio(486)] },
    // Un piatto rotto lascia un buco per sempre, un'anta chiusa solo per il suo turno.
    { stanza: 5, gomitoli: [['XL', 400, 100, 1], ['M', 70, 100, 1], ['M', 730, 100, -1]], piattaforme: [...fila('piatto', 2, 198, 3, 38, 12), anta(118, 128, false), ...fila('piatto', 248, 198, 8, 38, 12), anta(554, 128, true), ...fila('piatto', 684, 198, 3, 38, 12)] },
    // oblo: a due a due, ognuno porta all'altro. A 250 è l'asciugatrice in alto, a 354 la lavatrice a terra.
    // Gli M sono chiusi a sinistra: escono dall'altra lavatrice uno alla volta, o tutti insieme rompendo il ripiano di asciugamani.
    {
      stanza: 6,
      gomitoli: [['M', 60, 100, 1], ['M', 120, 130, -1], ['M', 180, 90, 1], ['M', 230, 140, -1]],
      piattaforme: [...fila('asciugamano', 0, 288, 7, 38, 16), ...pila('asciugamano', 266, 0, 16, 38, 19)], oblo: [[150, 250], [650, 250]],
    },
    // Tante XS chiuse sopra una fila di assicelle da parete a parete: ogni assicella rotta è un buco da cui possono cadere.
    {
      stanza: 6,
      gomitoli: conta(28, (i) => ['XS', Math.round((i + 0.5) * 800 / 28), 58 + (i * 29) % 68, i % 3 ? 1 : -1]),
      piattaforme: conta(16, (i) => assicella(i * 50, 150)), oblo: [[110, 354], [670, 250]],
    },
    // pozze: inizio e larghezza. quale = ambientazione, se non segue l'ordine: qui prima la sera, poi il giorno.
    {
      stanza: 7, quale: 1,
      gomitoli: [['L', 150, 100, 1], ['L', 650, 100, -1], ['M', 400, 80, 1]],
      piattaforme: [telo(150, 190), { x: 330, y: 206, w: 140, h: 14, aspetto: 'vetro' }, telo(554, 190)],
      pozze: [[80, 130], [440, 130], [630, 110]],
    },
    // Gli M sono chiusi fra due strisce di carta, ma quando sono in basso ci passano sotto. Il gatto parte fuori.
    { stanza: 7, quale: 0, gatto: 90, gomitoli: [['M', 330, 110, 1], ['M', 400, 70, -1], ['M', 470, 130, 1]], piattaforme: [...rotolo(245), ...rotolo(515)], pozze: [[335, 130], [610, 120]] },
    // letti: inizio e larghezza
    { stanza: 8, gomitoli: [['L', 130, 150, 1], ['L', 670, 150, -1]], piattaforme: [...riquadro('quadro', 46, 92, 7, 5), ...riquadro('quadro', 586, 92, 7, 5)], letti: [[250, 300]] },
    {
      stanza: 8,
      gomitoli: [['XL', 130, 90, 1], ['M', 400, 90, 1], ['M', 700, 110, -1]],
      piattaforme: [cuscino(118, 210), mensola(330, 170, 140), cuscino(578, 210)],
      letti: [[60, 220], [520, 220]],
    },
    // robot: da dove parte l'aspirapolvere. Due tende di perline aperte sul portoncino: corsie strette piene di S e XS.
    {
      stanza: 9, robot: 40,
      gomitoli: [
        ...[25, 775, 143, 657, 201, 599].map((x, i) => ['S', x, 70 + (i * 47) % 110, x < 400 ? -1 : 1]),
        ...[85, 715, 25, 775].flatMap((x, i) => [['XS', x - 8, 60 + i * 20, 1], ['XS', x + 8, 200 - i * 15, -1]]),
      ],
      piattaforme: [...tenda(50, 58, [9, 9, 9, 8, 7]), ...tenda(506, 58, [7, 8, 9, 9, 9])],
    },
    // Due XS per colonna: ogni sportellino rotto ne fa cadere due proprio lì sotto.
    {
      stanza: 9, robot: 760,
      gomitoli: [...conta(20, (i) => ['XS', 168 + (i % 10) * 50 + (i < 10 ? 0 : 14), 90 + ((i % 10) * 23) % 40 + (i < 10 ? 0 : 60), i % 2 ? 1 : -1]), ['S', 70, 120, 1], ['S', 730, 120, -1]],
      piattaforme: scarpiera(145, 60, 10, 180),
    },
    // vento: quanto spinge, in pixel al secondo. Due file sfalsate di blocchetti, come in Pang: il gomitolo grande ci rimbalza sopra.
    { stanza: 10, vento: 45, gomitoli: [['XL', 690, 80, -1], ['M', 90, 90, 1]], piattaforme: [...cavo(100, 165, 100, 'scscscs'), ...cavo(50, 230, 100, 'cscccscc')] },
    // Setaccio: fra i blocchetti di sopra passano solo gli S. Rotta una casetta passano anche gli altri, e intanto il vento li sposta.
    {
      stanza: 10, vento: 60, gomitoli: [['M', 120, 80, 1], ['M', 300, 80, -1], ['M', 500, 80, 1], ['M', 680, 80, -1]],
      piattaforme: [...cavo(40, 150, 72, 'ccsccccsccc'), ...cavo(76, 225, 92, 'sccscscc')],
    },
  ];

  const FASI = { pronti: 1.1, colpito: 1.3, ripulito: 2 };
  const limita = (v, a, b) => Math.max(a, Math.min(b, v));

  let contatore = 0;
  function gomitolo(t, x, y, verso, vy) {
    return { id: ++contatore, t, x, y, vx: VX * verso, vy: vy || 0, r: GOMITOLI[t].r, rot: x * 0.05, scampo: 0, paura: 0, libero: false, sopra: [-1, -1], sotto: [-1, -1] };
  }

  function nuovaPartita(caso) {
    const st = {
      caso: caso || Math.random,
      livello: 0, vite: VITE_INIZIALI,
      gradi: { gatto: 0, graffio: 0, durata: 0 },
      caselle: { graffio: null, difesa: null },
      tempi: [],                   // focus ed erba attivi, in ordine di raccolta: { tipo, resto, pieno }
      scatola: false,              // addosso o no: si vede dal gatto, non dalle caselle
      vuoti: 0, vitaCaduta: false, invulnerabile: false,
      mondo: 0,                    // orologio dei gomitoli e delle stanze: rallenta con l'erba gatta, si ferma con il focus
      tempoTotale: 0, lanci: 0, colpi: 0, morti: 0,
      eventi: [],
    };
    caricaLivello(st, 0);
    return st;
  }

  function caricaLivello(st, n) {
    if (n !== st.livello) st.vitaCaduta = false;
    const l = LIVELLI[n];
    st.livello = n;
    st.gomitoli = l.gomitoli.map(([t, x, y, v]) => gomitolo(t, x, y, v));
    st.piattaforme = l.piattaforme.map((p) => ({ ...p }));
    st.oblo = (l.oblo || []).map(([x, y]) => ({ x, y, fermo: 0 }));
    st.pozze = (l.pozze || []).map(([x, w]) => ({ x, w }));
    st.letti = (l.letti || []).map(([x, w]) => ({ x, w, colpo: 0, dove: 0, peso: 0 }));
    st.robot = l.robot ? { x: l.robot, dir: l.robot < CAMPO.w / 2 ? 1 : -1, base: l.robot, tipo: null, gusto: 0 } : null; // tipo e gusto: l'oggetto che sta mangiando
    st.vento = l.vento ? { forza: l.vento, dir: 1, t: 0, soffio: 0, giro: 0, vel: 0 } : null; // t = a che punto è il ciclo; soffio = da 0 a 1; giro e vel = la girandola
    st.corda = 0;                  // secondi di corsa delle ceste appese
    st.cuscini = [];               // cuscini che stanno cadendo
    st.bucato = [];                // gomitoli in viaggio fra due oblò: nessuno li può toccare
    st.graffi = [];
    st.segni = [];                 // graffi finiti: restano sul muro, solo per bellezza
    st.oggetti = [];
    // Di livello in livello passa solo la Difesa, la mossa speciale: il resto si ritrova giocando.
    posaOggetti(st);
    st.gatto = { x: l.gatto || CAMPO.w / 2, vx: 0, scivola: false, dir: 1, moto: 0, passo: 0, sparo: 0, protetto: 0, scatto: 0, ricarica: 0, ricaricaPiena: 1, riparo: false, pancia: 0, soffio: 0, soffi: 0 };
    st.attesaSparo = 0;
    fase(st, 'pronti');
  }

  function fase(st, f) { st.fase = f; st.tFase = 0; }
  function evento(st, tipo, dati) { st.eventi.push(Object.assign({ tipo }, dati)); }
  function posaOggetti(st) { st.caselle.graffio = null; st.tempi = []; st.scatola = false; }
  const effetto = (st, tipo) => st.tempi.find((e) => e.tipo === tipo);
  const ritmo = (st) => st.tempi.reduce((v, e) => Math.min(v, RITMO[e.tipo]), 1); // insieme vince il più lento
  const velocitaGatto = (st) => GATTO.v * (1 + st.gradi.gatto * STATISTICHE.gatto.passo);
  const velocitaGraffio = (st) => GRAFFIO.v * (1 + st.gradi.graffio * STATISTICHE.graffio.passo);

  /* ---------- oggetti ---------- */

  function estrai(st) {
    // Niente doppioni inutili e una sola ottava vita per livello.
    const ammessi = Object.keys(OGGETTI).filter((k) => {
      const o = OGGETTI[k];
      if (k === 'vita') return !st.vitaCaduta;
      if (k === 'scatola') return !st.scatola;
      return o.casella === 'tempo' || st.caselle[o.casella] !== k;
    });
    let n = st.caso() * ammessi.reduce((s, k) => s + OGGETTI[k].peso, 0);
    for (const k of ammessi) { n -= OGGETTI[k].peso; if (n < 0) return k; }
    return ammessi[ammessi.length - 1];
  }

  function lasciaOggetto(st, tipo, x, y) {
    if (tipo === 'vita') st.vitaCaduta = true;
    st.oggetti.push({ id: ++contatore, tipo, x: limita(x, 18, CAMPO.w - 18), y, resta: CADUTA.aTerra, terra: false, su: false, perso: false });
  }

  function forseOggetto(st, x, y) {
    if (st.vuoti >= CADUTA.vuotiMax || st.caso() < CADUTA.probabilita) {
      st.vuoti = 0;
      lasciaOggetto(st, estrai(st), x, y);
    } else st.vuoti++;
  }

  function raccogli(st, tipo) {
    const o = OGGETTI[tipo];
    if (tipo === 'vita') st.vite++;
    else if (st.fase === 'ripulito' && o.casella !== 'difesa') { /* a livello finito gli effetti non partono più */ }
    else if (tipo === 'scatola') st.scatola = true;
    else {
      if (o.casella === 'tempo') {
        const pieno = o.durata * (1 + st.gradi.durata * STATISTICHE.durata.passo), e = effetto(st, tipo);
        if (e) e.resto = e.pieno = pieno; else st.tempi.push({ tipo, resto: pieno, pieno });
      } else st.caselle[o.casella] = tipo;
      if (o.casella === 'difesa') st.gatto.ricarica = 0; // appena raccolta è pronta
    }
    evento(st, 'raccolto', { oggetto: tipo, x: st.gatto.x });
  }

  /* ---------- gomitoli ---------- */

  // Un cuscino in caduta conta: ha dentro due gomitoli.
  const finiti = (st) => !st.gomitoli.length && !st.bucato.length && !st.cuscini.length;

  function scoppia(st, g, tiragraffi) {
    st.gomitoli.splice(st.gomitoli.indexOf(g), 1);
    st.colpi++;
    const i = TAGLIE.indexOf(g.t);
    if (i > 0) {
      const t = TAGLIE[tiragraffi ? Math.max(0, i - 2) : i - 1];
      const r = GOMITOLI[t].r;
      for (const v of [-1, 1]) {
        const nuovo = gomitolo(t, limita(g.x + v * r * 0.7, r, CAMPO.w - r), g.y, v, -SPINTA);
        nuovo.scampo = PANCIA.scampo;
        st.gomitoli.push(nuovo);
      }
    }
    evento(st, 'scoppio', { x: g.x, y: g.y, t: g.t });
    if (!finiti(st)) forseOggetto(st, g.x, g.y);
  }

  function urtaPiattaforme(st, g) {
    const r = g.r, vr = GOMITOLI[g.t].vr;
    for (const p of st.piattaforme) {
      if (p.chiusa) continue;
      const cx = limita(g.x, p.x, p.x + p.w), cy = limita(g.y, p.y, p.y + p.h);
      const dx = g.x - cx, dy = g.y - cy, d2 = dx * dx + dy * dy;
      if (d2 >= r * r) continue;
      let nx = 0, ny = g.y < p.y + p.h / 2 ? -1 : 1;
      if (d2 > 0) {
        const d = Math.sqrt(d2);
        nx = dx / d; ny = dy / d;
        g.x = cx + nx * r; g.y = cy + ny * r;
      } else g.y = ny < 0 ? p.y - r : p.y + p.h + r;
      if (Math.abs(ny) >= Math.abs(nx)) {
        // Sopra la piattaforma il gomitolo conserva l'energia che ha, misurata rispetto a lei: su una cesta che scende non prende la rincorsa.
        if (ny < 0 && g.vy > (p.vy || 0)) g.vy = (p.vy || 0) - limita(g.vy - (p.vy || 0), VR_MIN, vr);
        else if (ny > 0 && g.vy < 0) g.vy = -g.vy;
      } else {
        if (nx * g.vx < 0) g.vx = -g.vx;
        (ny < 0 ? g.sopra : g.sotto)[nx > 0 ? 0 : 1] = st.mondo; // quando ha toccato il bordo di sinistra e quello di destra, standoci sopra o sotto
      }
    }
    // Tocca quasi insieme i due bordi di un buco più stretto di lui: rimbalza, altrimenti ci resterebbe incastrato.
    const incastrato = (bordi) => st.mondo - Math.min(...bordi) < 0.05;
    if (g.vy > 0 && incastrato(g.sopra)) g.vy = -limita(g.vy, VR_MIN, vr);
    else if (g.vy < 0 && incastrato(g.sotto)) g.vy = -g.vy;
  }

  // Un'anta non si muove finché qualcosa la blocca: chiusa, un gomitolo, uno strappo o un oggetto che le passa davanti;
  // aperta, un artiglio appeso sotto. Così nessuno viene mai spostato di colpo.
  function bloccata(st, p) {
    const sotto = p.y + p.h, davanti = (a) => a.x >= p.x && a.x <= p.x + p.w;
    if (!p.chiusa) return st.graffi.some((a) => a.appeso > 0 && a.y === sotto && davanti(a));
    return st.graffi.some((a) => a.y < sotto && davanti(a))
      || st.oggetti.some((o) => davanti(o) && o.y >= p.y && o.y - OGGETTO.r < sotto)
      || st.gomitoli.some((g) => Math.hypot(g.x - limita(g.x, p.x, p.x + p.w), g.y - limita(g.y, p.y, sotto)) < g.r + 1);
  }

  const dopo = (p) => p.turni[p.chiusa ? 1 : 0]; // quanto durerà la posizione che sta per prendere
  const pronta = (p) => p.conto <= 0 && p.conto > ANTA.minimo - dopo(p);

  function muoviAnte(st, dt) {
    for (const p of st.piattaforme) {
      if (p.aspetto !== 'anta') continue;
      p.apertura = limita(p.apertura + (p.chiusa ? -dt : dt) / ANTA.giro, 0, 1);
      p.conto -= dt;
      // Chi resta bloccato troppo a lungo salta il giro: così le ante restano sempre alternate.
      if (p.conto <= -dopo(p)) p.conto += p.turni[0] + p.turni[1];
      if (!pronta(p) || bloccata(st, p)) continue;
      p.conto += dopo(p);
      p.chiusa = !p.chiusa;
      evento(st, 'anta', { chiusa: p.chiusa });
    }
  }

  // Le ceste seguono la corda; un artiglio appeso sotto si sposta con loro.
  function muoviCeste(st, dt) {
    st.corda += dt;
    const giri = 2 * Math.PI / CARRUCOLA.periodo, quota = Math.sin(st.corda * giri), v = Math.cos(st.corda * giri) * giri;
    for (const p of st.piattaforme) {
      if (!p.corsa) continue;
      const appesi = st.graffi.filter((a) => a.appeso > 0 && a.y === p.y + p.h && a.x >= p.x && a.x <= p.x + p.w);
      p.y = p.base + p.corsa * quota; p.vy = p.corsa * v;
      for (const a of appesi) a.y = p.y + p.h;
    }
  }

  const qui = (zone, x) => zone.find((p) => x >= p.x && x <= p.x + p.w);
  const pozza = (st, x) => qui(st.pozze, x);
  const spintaLetto = (r, vr) => Math.sqrt(Math.min(vr * vr * LETTO.altezza, 2 * GRAVITA * (CAMPO.pavimento - 2 * r - LETTO.soffitto)));

  function muoviVento(st, dt) {
    const v = st.vento, prima = v.t, soffia = VENTO.calma + VENTO.avviso;
    v.t += dt;
    if (prima < VENTO.calma && v.t >= VENTO.calma) evento(st, 'avviso', { dir: v.dir });
    if (prima < soffia && v.t >= soffia) evento(st, 'raffica', { dir: v.dir });
    if (v.t >= soffia + VENTO.raffica) { v.t = 0; v.dir = -v.dir; }
    v.vel += ((v.t < VENTO.calma ? 0 : v.t < soffia ? 7 : 17) * v.dir - v.vel) * Math.min(1, dt * 4); v.giro += v.vel * dt;
    v.soffio = limita(Math.min(v.t - soffia, soffia + VENTO.raffica - v.t) / VENTO.sale, 0, 1);
  }

  function muoviGomitolo(st, g, dt) {
    const r = g.r, vr = GOMITOLI[g.t].vr;
    if (st.vento) g.x += st.vento.dir * st.vento.soffio * st.vento.forza * VENTO.leggero[g.t] * dt;
    g.x += g.vx * dt;
    g.y += g.vy * dt + 0.5 * GRAVITA * dt * dt;
    g.vy += GRAVITA * dt;
    g.rot += (g.vx / r) * dt;

    urtaPiattaforme(st, g);
    if (g.x < r) { g.x = r; g.vx = Math.abs(g.vx); }
    if (g.x > CAMPO.w - r) { g.x = CAMPO.w - r; g.vx = -Math.abs(g.vx); }
    if (g.y < r) { g.y = r; g.vy = Math.abs(g.vy); }
    // Sul pavimento l'altezza del rimbalzo dipende solo dalla taglia, e dal letto se c'è.
    if (g.y > CAMPO.pavimento - r) {
      g.y = CAMPO.pavimento - r; g.vy = -vr;
      if (pozza(st, g.x)) evento(st, 'schizzo', { x: g.x, r });
      const l = qui(st.letti, g.x);
      if (l) {
        g.vy = -spintaLetto(r, vr);
        Object.assign(l, { colpo: LETTO.dura, dove: g.x, peso: r });
        evento(st, 'molla', { x: g.x, t: g.t });
      }
    }
  }

  // Il cuscino si rompe a terra, su un graffio, sulle zampe del gatto sdraiato o addosso al gatto: lì le XS gli nascono sopra.
  // Segue il tempo dei gomitoli. Chi in quel momento non può essere colpito lo attraversa.
  function muoviCuscini(st, dt) {
    const k = st.gatto;
    st.cuscini = st.cuscini.filter((q) => {
      q.vy += GRAVITA * dt; q.y += q.vy * dt;
      const sotto = q.y + q.h, vicino = (mezzo) => Math.abs(q.x + q.w / 2 - k.x) < q.w / 2 + mezzo;
      const a = st.graffi.find((g) => !g.appeso && g.x >= q.x && g.x <= q.x + q.w && g.y <= sotto);
      const addosso = dt > 0 && k.scatto <= 0 && !k.riparo && k.protetto <= 0 && vicino(GATTO.mezzo) && sotto > CAMPO.pavimento - GATTO.alto;
      if (!a && !addosso && sotto < CAMPO.pavimento && !(k.pancia > 0 && vicino(PANCIA.mezzo) && sotto > CAMPO.pavimento - PANCIA.alto)) return true;
      if (a) filtraGraffi(st, (g) => g !== a);
      const r = GOMITOLI.XS.r, x = addosso ? k.x : q.x + q.w / 2, y = Math.min(addosso ? CAMPO.pavimento - GATTO.alto : q.y + q.h / 2, CAMPO.pavimento - r);
      for (const v of [-1, 1]) st.gomitoli.push(Object.assign(gomitolo('XS', limita(x + v * r * 0.7, r, CAMPO.w - r), y, v, -SPINTA), { scampo: PANCIA.scampo }));
      evento(st, 'piume', { x: q.x, y: q.y, w: q.w, h: q.h });
      return false;
    });
  }

  // Chi nasce o esce dentro un oblò diventa libero, cioè può essere aspirato, solo dopo essersi allontanato.
  function aspirato(st, g) {
    const da = st.oblo.findIndex((o) => Math.hypot(g.x - o.x, g.y - o.y) < LAVATRICE.bocca);
    if (da < 0) { g.libero = true; return false; }
    const aperto = st.oblo[da].fermo <= 0, entra = g.libero && aperto;
    g.libero = false; // chi trova chiuso deve allontanarsi e tornare
    if (!entra) return false;
    st.oblo[da].fermo = st.oblo[da ^ 1].fermo = LAVATRICE.viaggio + LAVATRICE.pausa;
    st.bucato.push({ g, da, a: da ^ 1, conto: LAVATRICE.viaggio });
    evento(st, 'risucchio', { x: g.x, y: g.y, t: g.t });
    return true;
  }

  function muoviBucato(st, dt) {
    st.oblo.forEach((o, i) => {
      if (o.fermo <= 0) return;
      o.fermo = Math.max(0, o.fermo - dt);
      if (!o.fermo && i % 2) evento(st, 'riaperta', { x: o.x });
    });
    st.bucato = st.bucato.filter((b) => {
      if ((b.conto -= dt) > 0) return true;
      const g = b.g, o = st.oblo[b.a];
      // Esce sempre allo stesso modo: verso di prima e un saltello, come i gomitoli appena divisi.
      g.x = limita(o.x, g.r, CAMPO.w - g.r); g.y = o.y; g.vy = -SPINTA; g.paura = g.scampo = 0;
      st.gomitoli.push(g);
      evento(st, 'sputo', { x: o.x, y: o.y, t: g.t });
      return false;
    });
  }

  function toccaGatto(st, g) {
    const k = st.gatto, r = g.r * 0.93;
    const dx = g.x - limita(g.x, k.x - GATTO.mezzo, k.x + GATTO.mezzo);
    const dy = g.y - limita(g.y, CAMPO.pavimento - GATTO.alto, CAMPO.pavimento - 2);
    return dx * dx + dy * dy < r * r;
  }

  function toccaZampe(st, g) {
    const dx = g.x - limita(g.x, st.gatto.x - PANCIA.mezzo, st.gatto.x + PANCIA.mezzo);
    const dy = Math.min(0, g.y - (CAMPO.pavimento - PANCIA.alto));
    return dx * dx + dy * dy < g.r * g.r;
  }

  function toccaFilo(g, a) {
    const dx = g.x - a.x, dy = Math.min(0, g.y - a.y);
    return dx * dx + dy * dy < g.r * g.r;
  }

  /* ---------- un passo di simulazione ---------- */

  // Con la pancia all'aria o durante il soffio il gatto non si muove e non lancia graffi.
  const bloccato = (k) => k.pancia > 0 || k.soffio > 0;

  function usaDifesa(st) {
    const k = st.gatto, o = st.caselle.difesa;
    if (!o || k.ricarica > 0 || (o !== 'scatto' && (st.fase !== 'gioco' || k.scatto > 0))) return;
    if (o === 'scatto') { k.scatto = SCATTO.durata; k.ricarica = SCATTO.ricarica; }
    if (o === 'pancia') { k.pancia = PANCIA.durata; k.ricarica = PANCIA.ricarica; }
    if (o === 'soffio') { k.soffio = SOFFIO.durata; k.ricarica = Math.min(SOFFIO.ricaricaMax, SOFFIO.ricarica + SOFFIO.aggravio * k.soffi++); }
    k.ricaricaPiena = k.ricarica;
    evento(st, o, { x: k.x });
    if (st.scatola) rompiScatola(st); // usare la Difesa la rompe sempre, senza protezione in più
  }

  function muoviGatto(st, comandi, dt) {
    const k = st.gatto;
    k.sparo = Math.max(0, k.sparo - dt);
    k.protetto = Math.max(0, k.protetto - dt);
    const carica = k.ricarica > 0;
    k.ricarica = Math.max(0, k.ricarica - dt);
    if (carica && k.ricarica === 0 && ['pancia', 'soffio'].includes(st.caselle.difesa)) evento(st, 'pronta', { x: k.x });
    if (!bloccato(k)) {
      if (comandi.dir) k.dir = comandi.dir;
      if (comandi.difesa) usaDifesa(st);
    }
    if (k.pancia > 0) { sdraiato(st, dt); return; }
    if (k.soffio > 0) { soffia(st, dt); return; }
    const da = k.x;
    if (k.scatto > 0) {
      k.scatto = Math.max(0, k.scatto - dt);
      k.x += k.dir * SCATTO.v * dt;
      if (k.scatto === 0) k.protetto = Math.max(k.protetto, 0.08);
      k.moto = 1; k.vx = k.dir * velocitaGatto(st); k.scivola = false;
    } else corri(st, comandi, dt);
    k.x = limita(k.x, GATTO.mezzo + 6, CAMPO.w - GATTO.mezzo - 6);
    if (k.x === da) { k.moto = 0; k.passo = 0; k.vx = 0; k.scivola = false; } // contro la parete è fermo
  }

  // All'asciutto il gatto parte e si ferma di colpo. Su una pozza rallenta scivolando, finché non torna all'asciutto.
  function corri(st, { dir, piano }, dt) {
    const k = st.gatto, v = velocitaGatto(st), voluta = Math.abs(dir) * v * (piano ? GATTO.piano : 1), eraScivolato = k.scivola;
    k.scivola = false;
    if (!pozza(st, k.x)) k.vx = dir * voluta;
    else if (k.vx && (dir !== Math.sign(k.vx) || Math.abs(k.vx) > voluta)) {
      const minima = dir === Math.sign(k.vx) ? voluta : 0;
      k.vx = Math.sign(k.vx) * Math.max(minima, Math.abs(k.vx) - v / POZZA.ferma * dt);
      k.scivola = Math.abs(k.vx) > minima;
      if (k.scivola && !eraScivolato && Math.abs(k.vx) > v * 0.6) evento(st, 'scivolata', { x: k.x });
    } else k.vx = limita(k.vx + dir * v / POZZA.parte * dt, -voluta, voluta);
    k.x += k.vx * dt;
    k.moto = dir || k.vx ? 1 : 0;
    // Se scivola senza comandi tiene le zampe ferme; se cerca di girarsi corre a vuoto.
    k.passo = !k.moto ? 0 : k.scivola && !dir ? k.passo : k.passo + (k.scivola ? v * 0.13 : voluta * 0.075) * dt;
  }

  function sdraiato(st, dt) {
    const k = st.gatto, prima = Math.ceil(k.pancia / PANCIA.ritmo);
    k.pancia = Math.max(0, k.pancia - dt);
    k.moto = 0; k.passo = 0; k.sparo = 0; k.vx = 0; k.scivola = false;
    if (Math.ceil(k.pancia / PANCIA.ritmo) !== prima) evento(st, 'zampate', { x: k.x });
    if (k.pancia > 0) return;
    for (const d of [-20, 18]) st.segni.push({ id: ++contatore, x: k.x + d, y: CAMPO.pavimento - PANCIA.alto });
    rialza(st);
  }

  function soffia(st, dt) {
    const k = st.gatto;
    k.soffio = Math.max(0, k.soffio - dt);
    k.moto = 0; k.passo = 0; k.sparo = 0; k.vx = 0; k.scivola = false;
    if (k.soffio === 0) rialza(st);
  }

  // I gomitoli che entrano nell'area cambiano verso; quelli già dentro vengono spinti fuori.
  // La velocità orizzontale resta sempre VX, come per ogni altro rimbalzo.
  // La spinta è del gatto: ha la stessa forza anche con i gomitoli rallentati o fermi.
  function respingi(st, dt) {
    const k = st.gatto, cy = CAMPO.pavimento - SOFFIO.centro;
    for (const g of st.gomitoli) {
      const dx = g.x - k.x, dy = g.y - cy, d = Math.hypot(dx, dy), limite = SOFFIO.raggio + g.r;
      if (d >= limite) continue;
      const verso = Math.sign(dx) || k.dir, inverte = g.vx * verso < 0, basso = dy >= 0; // verso il pavimento non c'è spazio: solo di lato
      const nx = basso ? verso : dx / d, ny = basso ? 0 : dy / d, salta = -ny > 0.5 && g.vy > 0;
      if (inverte) g.vx = -g.vx;
      if (salta) g.vy = -Math.max(g.vy, SPINTA);
      const s = Math.min(limite - d, SOFFIO.spinta * dt);
      g.x = limita(g.x + nx * s, g.r, CAMPO.w - g.r);
      g.y = Math.min(g.y + ny * s, CAMPO.pavimento - g.r);
      urtaPiattaforme(st, g);
      if (!g.paura) evento(st, 'spavento', { x: g.x, y: g.y, t: g.t });
      g.paura = SOFFIO.paura;
    }
  }

  // Mentre si rialza è al sicuro, e lo resta finché un gomitolo gli sta ancora addosso.
  function rialza(st) {
    const k = st.gatto;
    k.pancia = k.soffio = 0; k.riparo = true; k.protetto = Math.max(k.protetto, PANCIA.rialzo);
  }

  function spara(st) {
    const max = st.caselle.graffio === 'doppio' ? 2 : 1;
    if (st.graffi.length >= max) return false;
    st.graffi.push({ id: ++contatore, x: st.gatto.x, y: CAMPO.pavimento - GRAFFIO.partenza, tipo: st.caselle.graffio, appeso: 0, resta: GRAFFIO.appeso });
    st.gatto.sparo = ZAMPATA;
    st.lanci++;
    evento(st, 'sparo', { x: st.gatto.x, materiale: STANZE[LIVELLI[st.livello].stanza].materiale });
    return true;
  }

  // Con l'artiglio appeso ogni colpo a vuoto toglie tempo allo strappo, anche mentre sale:
  // un graffio sbagliato si corregge insistendo, e l'ultimo colpo fa partire quello nuovo.
  function accorcia(st) {
    const a = st.graffi.find((g) => g.tipo === 'artiglio' && g.resta > 0);
    if (!a) return;
    a.resta -= GRAFFIO.sconto;
    if (a.appeso > 0) a.appeso = Math.max(a.resta, 1e-6);
    evento(st, 'accorciato', { x: a.x, y: a.y });
  }

  function filtraGraffi(st, continua) {
    st.graffi = st.graffi.filter((a) => {
      if (continua(a)) return true;
      st.segni.push({ id: a.id, x: a.x, y: a.y });
      return false;
    });
  }

  // Restituisce false quando il graffio è finito.
  function muoviGraffio(st, a, dt) {
    if (a.appeso > 0) return (a.appeso = a.resta -= dt) > 0;
    const prima = a.y;
    a.y -= velocitaGraffio(st) * dt;
    const aggancia = (y) => {
      a.y = y;
      if (a.tipo !== 'artiglio') return false;
      if (a.resta <= 0) return false; // già annullato mentre saliva
      a.appeso = a.resta;
      evento(st, 'aggancio', { x: a.x, y });
      return true;
    };
    for (const p of st.piattaforme) {
      const sotto = p.y + p.h;
      // A una cesta che scende incontro al graffio si lascia un pixel: fra un passo e l'altro si sono già incrociati.
      if (p.chiusa || a.x < p.x || a.x > p.x + p.w || prima < sotto - (p.corsa ? 1 : 0) || a.y > sotto) continue;
      if (!p.colpi) return aggancia(sotto);
      evento(st, p.colpi > 1 ? 'crepa' : 'rottura', { x: p.x, y: p.y, w: p.w, h: p.h, aspetto: p.aspetto, rovinata: !!p.rovinata });
      if (--p.colpi) Object.assign(p, { rovinata: true }, p.resto);
      else {
        st.piattaforme.splice(st.piattaforme.indexOf(p), 1);
        if (p.aspetto === 'cuscino') st.cuscini.push({ x: p.x + (p.w - CUSCINO.w) / 2, y: p.y, vy: 0, ...CUSCINO });
      }
      return false;
    }
    return a.y <= 0 ? aggancia(0) : true;
  }

  // La piattaforma su cui si ferma l'oggetto che cade, se c'è. Conta dove ha il centro: rotto quel pezzo, cade.
  // Può nascere un po' dentro, se il gomitolo colpito era appoggiato lì: basta che il centro sia sopra.
  function appoggio(st, o, dt) {
    const vicine = st.piattaforme.filter((p) => !p.chiusa && o.y < p.y && o.y + OGGETTO.r + CADUTA.v * dt >= p.y);
    const regge = (x) => vicine.find((p) => x >= p.x && x <= p.x + p.w);
    return regge(o.x) || (regge(o.x + OGGETTO.giuntura) && regge(o.x - OGGETTO.giuntura));
  }

  // Di lato non entra nelle piattaforme: se ne scosta, e in un buco stretto si mette al centro.
  function scansa(st, o, dt) {
    const r = OGGETTO.r; let da = r, a = CAMPO.w - r;
    for (const p of st.piattaforme) {
      if (p.chiusa || p.y >= (o.su ? o.y : o.y + r) || p.y + p.h <= o.y - r) continue;
      if (p.x + p.w / 2 < o.x) da = Math.max(da, p.x + p.w + r); else a = Math.min(a, p.x - r);
    }
    o.x += limita((da <= a ? limita(o.x, da, a) : (da + a) / 2) - o.x, -OGGETTO.scansa * dt, OGGETTO.scansa * dt);
  }

  // Si appoggia alle piattaforme e cade quando si rompe o si apre quello che lo regge.
  function cade(st, o, dt) {
    const p = appoggio(st, o, dt);
    o.su = !!p; o.perso = !!p && !p.colpi && p.aspetto !== 'anta';
    scansa(st, o, dt);
    if (p) { o.y = Math.max(p.y - OGGETTO.r, o.y - OGGETTO.scansa * dt); return; }
    o.y += CADUTA.v * dt;
    if (o.y >= CAMPO.pavimento - OGGETTO.r) { o.y = CAMPO.pavimento - OGGETTO.r; o.terra = true; }
  }

  // Scade a terra e su quello che non si può rompere, dove il gatto non arriva; altrove aspetta.
  function muoviOggetti(st, dt) {
    st.oggetti = st.oggetti.filter((o) => {
      if (!o.terra) cade(st, o, dt);
      if ((o.terra || o.perso) && (o.resta -= dt) <= 0) return false;
      // Durante pancia o soffio la scatola aspetta: ci entra quando si rialza.
      if (o.tipo === 'scatola' && bloccato(st.gatto)) return true;
      if (Math.abs(o.x - st.gatto.x) < 27 && o.y > CAMPO.pavimento - 64) { raccogli(st, o.tipo); return false; }
      return true;
    });
  }

  function muoviRobot(st, dt) {
    const q = st.robot, k = st.gatto, r = ASPIRAPOLVERE.r, d = q.x - k.x;
    q.gusto = Math.max(0, q.gusto - dt);
    const verso = Math.abs(d) < r + GATTO.mezzo && Math.sign(d) === -q.dir;
    if (verso) { q.dir = -q.dir; evento(st, 'urto', { x: q.x }); }
    q.x += q.dir * ASPIRAPOLVERE.v * dt;
    if (q.x < r || q.x > CAMPO.w - r) { q.x = limita(q.x, r, CAMPO.w - r); if (Math.abs(d) >= r + GATTO.mezzo) q.dir = -q.dir; } // fra il gatto e la parete aspetta
    const o = st.oggetti.find((e) => e.terra && Math.abs(e.x - q.x) < ASPIRAPOLVERE.bocca);
    if (!o) return;
    st.oggetti.splice(st.oggetti.indexOf(o), 1);
    q.tipo = o.tipo; q.gusto = ASPIRAPOLVERE.gusto;
    evento(st, 'mangiato', { x: o.x, oggetto: o.tipo });
  }

  function rompiScatola(st) {
    st.scatola = false;
    evento(st, 'scatolaRotta', { x: st.gatto.x });
  }

  function colpisciGatto(st) {
    const k = st.gatto;
    if (st.scatola) {
      rompiScatola(st);
      k.protetto = 1.5;
      k.riparo = true;
      return;
    }
    st.vite--;
    st.morti++;
    posaOggetti(st); st.caselle.difesa = null; // le statistiche restano
    evento(st, 'colpito', { x: k.x });
    fase(st, 'colpito');
  }

  // Livello finito: gli effetti si spengono e la stanza si ferma. Resta solo la Difesa, da portare al livello dopo.
  function concludi(st) {
    const k = st.gatto;
    filtraGraffi(st, () => false);
    evento(st, 'ripulito', { x: k.x, scatola: st.scatola });
    posaOggetti(st);
    Object.assign(k, { vx: 0, scivola: false, moto: 0, passo: 0, sparo: 0, protetto: 0, scatto: 0, riparo: false, pancia: 0, soffio: 0 });
    st.attesaSparo = 0;
    fase(st, 'ripulito');
  }

  // Il gatto festeggia e intanto lo si può muovere, anche per raccogliere quello che è rimasto. Niente graffi né Difesa.
  function festeggia(st, comandi, dt) {
    const k = st.gatto, da = k.x, v = velocitaGatto(st) * (comandi.piano ? GATTO.piano : 1);
    for (const p of st.piattaforme) if (p.aspetto === 'anta') { p.chiusa = true; p.conto = ANTA.turno; p.apertura = Math.max(0, p.apertura - dt / ANTA.giro); }
    if (comandi.dir) k.dir = comandi.dir;
    k.x = limita(k.x + comandi.dir * v * dt, GATTO.mezzo + 6, CAMPO.w - GATTO.mezzo - 6);
    k.moto = k.x === da ? 0 : 1;
    k.passo = k.moto ? k.passo + v * dt * 0.075 : 0;
    muoviOggetti(st, dt);
  }

  function passo(st, comandi, dt) {
    st.tFase += dt;
    if (st.fase === 'pronti') {
      if (st.tFase >= FASI.pronti) fase(st, 'gioco');
      return;
    }
    if (st.fase === 'colpito') {
      if (st.tFase < FASI.colpito) return;
      if (st.vite > 0) caricaLivello(st, st.livello);
      else fase(st, 'finita');
      return;
    }
    if (st.fase === 'ripulito') {
      festeggia(st, comandi, dt);
      if (st.tFase >= FASI.ripulito) fase(st, st.livello < LIVELLI.length - 1 ? 'scelta' : 'vittoria');
      return;
    }
    if (st.fase !== 'gioco') return;

    st.tempoTotale += dt;
    st.tempi = st.tempi.filter((e) => {
      if ((e.resto -= dt) > 0) return true;
      evento(st, 'tempoFinito');
      return false;
    });
    muoviGatto(st, comandi, dt);

    // Un tocco dato poco prima che il graffio sia libero vale comunque.
    const fuoco = comandi.fuoco && !bloccato(st.gatto);
    st.attesaSparo = fuoco ? 0.12 : Math.max(0, st.attesaSparo - dt);
    if (st.attesaSparo > 0 && !bloccato(st.gatto) && spara(st)) st.attesaSparo = 0;
    else if (fuoco) accorcia(st);

    const dtg = dt * ritmo(st);
    st.mondo += dtg;
    if (dtg > 0) { muoviAnte(st, dtg); muoviCeste(st, dtg); } // il tempo rallentato o fermo vale anche per la stanza
    filtraGraffi(st, (a) => muoviGraffio(st, a, dt));
    for (const l of st.letti) l.colpo = Math.max(0, l.colpo - dtg);
    if (dtg > 0 && st.vento) muoviVento(st, dtg);
    if (dtg > 0) for (const g of st.gomitoli) muoviGomitolo(st, g, dtg);
    if (st.cuscini.length) muoviCuscini(st, dtg);
    if (dtg > 0 && st.oblo.length) { muoviBucato(st, dtg); st.gomitoli = st.gomitoli.filter((g) => !aspirato(st, g)); }
    for (const g of st.gomitoli) {
      g.paura = Math.max(0, g.paura - dt);
      g.scampo = Math.max(0, g.scampo - (dtg > 0 ? dtg : dt * PANCIA.scampo / PANCIA.scampoFermo));
    }
    if (st.gatto.soffio > 0) respingi(st, dt);

    filtraGraffi(st, (a) => {
      const g = st.gomitoli.find((x) => toccaFilo(x, a));
      if (!g) return true;
      scoppia(st, g, a.tipo === 'tiragraffi');
      return false;
    });
    if (st.gatto.pancia > 0) for (const g of st.gomitoli.filter((x) => x.scampo <= 0 && toccaZampe(st, x))) {
      st.lanci++; // così la precisione a fine partita resta onesta
      scoppia(st, g, false);
    }
    muoviOggetti(st, dt);
    if (st.robot && dtg > 0) muoviRobot(st, dtg);

    if (finiti(st)) {
      concludi(st);
      return;
    }
    const k = st.gatto;
    const toccato = st.gomitoli.some((g) => toccaGatto(st, g));
    // Con il focus i gomitoli fermi si attraversano. Se il tempo riparte mentre il gatto è
    // dentro un gomitolo, resta al sicuro finché non si separano.
    if (toccato && effetto(st, 'focus')) k.riparo = true;
    // Lo stesso vale quando si perde la scatola: la protezione non scade a contatto.
    if (k.riparo && k.protetto <= 0 && !toccato) k.riparo = false;
    if (toccato && !st.invulnerabile && !k.riparo && !bloccato(k) && k.scatto <= 0 && k.protetto <= 0) colpisciGatto(st);
  }

  const alMassimo = (st) => Object.values(st.gradi).every((g) => g >= GRADO_MAX);

  // Quando non c'è più niente da migliorare si passa al livello dopo senza scegliere.
  function scegli(st, stat) {
    if (st.fase !== 'scelta') return false;
    if (!alMassimo(st)) {
      if (!(stat in st.gradi) || st.gradi[stat] >= GRADO_MAX) return false;
      st.gradi[stat]++;
    }
    caricaLivello(st, st.livello + 1);
    return true;
  }

  // PROVA: campo in verticale, stretto e alto, con alcuni livelli ridisposti. Rimbalzi e graffi crescono con l'altezza.
  // Il pavimento è a 600 dal soffitto: il punto più alto a cui arriva un gomitolo rimbalzando da terra è 585, la metà
  // di un XL colpito in cima al rimbalzo. I letti non contano: portano i gomitoli grandi fin quasi al soffitto, non oltre.
  const IN_PIEDI = {
    campo: { w: 460, h: 638, pavimento: 600 }, rimbalzo: 1.5, graffio: 1.4,
    // numero = quello del livello in orizzontale da cui viene; quale = ambientazione
    livelli: [
      { numero: 2, stanza: 0, quale: 1, gomitoli: [['L', 90, 130, 1], ['M', 370, 190, -1]], piattaforme: [] },
      { numero: 7, stanza: 3, quale: 0, gomitoli: [['XL', 230, 230, 1]], piattaforme: riquadro('cassa', 134, 150, 8, 7) },
      { numero: 9, stanza: 4, quale: 0, gomitoli: [['M', 92, 190, 1], ['L', 230, 90, 1], ['M', 368, 190, -1]], piattaforme: [...cesta(20, 160, 90), fioriera(170, 350), ...cesta(296, 160, -90)] },
      { numero: 17, stanza: 8, quale: 0, gomitoli: [['L', 98, 310, 1], ['L', 362, 310, -1]], piattaforme: [...riquadro('quadro', 14, 250, 7, 5), ...riquadro('quadro', 278, 250, 7, 5)], letti: [[135, 190]] },
      { numero: 21, stanza: 10, quale: 0, vento: 45, gomitoli: [['XL', 370, 90, -1], ['M', 70, 100, 1]], piattaforme: [...cavo(80, 200, 100, 'cscs'), ...cavo(30, 295, 100, 'scccs'), ...cavo(80, 390, 100, 'cscc')] },
    ],
  };
  const COLCATO = { campo: { ...CAMPO }, graffio: GRAFFIO.v, livelli: [...LIVELLI], rimbalzi: TAGLIE.map((t) => GOMITOLI[t].rimbalzo) };
  function orienta(inPiedi) { // con false torna tutto com'era
    Object.assign(CAMPO, (inPiedi ? IN_PIEDI : COLCATO).campo);
    LIVELLI.splice(0, LIVELLI.length, ...(inPiedi ? IN_PIEDI : COLCATO).livelli);
    TAGLIE.forEach((t, i) => { const g = GOMITOLI[t]; g.rimbalzo = COLCATO.rimbalzi[i] * (inPiedi ? IN_PIEDI.rimbalzo : 1); g.vr = Math.sqrt(2 * GRAVITA * g.rimbalzo); });
    GRAFFIO.v = COLCATO.graffio * (inPiedi ? IN_PIEDI.graffio : 1);
  }

  const Logica = {
    orienta, IN_PIEDI, CAMPO, PASSO, TAGLIE, GOMITOLI, OGGETTI, STATISTICHE, GRADO_MAX, STANZE, LIVELLI, FASI, SCATTO, PANCIA, SOFFIO, ANTA, CARRUCOLA, LAVATRICE, POZZA, LETTO, CUSCINO, ASPIRAPOLVERE, VENTO, ZAMPATA, CADUTA, OGGETTO, GRAFFIO, VITE_INIZIALI,
    nuovaPartita, caricaLivello, passo, scegli, alMassimo, gomitolo, scoppia, lasciaOggetto, raccogli, velocitaGatto, velocitaGraffio, effetto,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Logica;
  else globale.Logica = Logica;
})(typeof window !== 'undefined' ? window : globalThis);
