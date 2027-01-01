/* Peng: le stanze e i livelli. Per cambiare un livello basta questo file.
   gomitoli: taglia, x, y, verso (1 = destra, -1 = sinistra). x e y partono dall'angolo in alto a sinistra, il campo è 460 x 638
   e il pavimento è a 600. Il quinto valore, se c'è, è quello che il gomitolo ha dentro: un oggetto ('erba') cade quando lo si colpisce;
   { sx, dx } dice che cosa hanno i due gomitoli in cui si divide, a sinistra e a destra, e così via; { qui } è l'oggetto suo se servono tutti e tre.
   nascosti: [x, y, oggetto] mette un oggetto nella piattaforma che si rompe in quel punto; due volte la stessa, due oggetti. In una cabina della ruota esce rovesciandola.
   sparsi: [x, y, oggetto] è un oggetto già in giro quando il livello comincia; se sta fermo sparisce come gli altri, un topolino chiuso corre finché non esce.
   tutteRotte: 'vita' è il premio per chi rompe tutte quelle che si possono rompere: cade dall'ultima.
   Più premi: ['topolino', 'topolino']. gruppoRotto: lo stesso, ma per ogni gruppo di pezzi (una cesta, un quadro) rotto per intero.
   piattaforme: si compongono con i pezzi di pezzi.js. Due livelli per stanza. */
(function (L) {
  'use strict';
  const { mensola, cartone, aperto, conta, canna, riquadro, graticcio, cesta, fioriera, vaso, ventaglio, fila, staffa, anta, assicella, telo, rotolo,
    cuscino, tenda, scarpiera, cavo, tettoia, muro, stanzetta, cartelli, semaforo, lampione, colonna, treno, cabine, cancello } = L;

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
    { nome: 'Vicolo buio', materiale: 'piastrelle', finale: 'Vicolo tranquillo!' },
    { nome: 'Strada', materiale: 'piastrelle', finale: 'Strada libera!' },
    { nome: 'Metropolitana', materiale: 'piastrelle', finale: 'Fine corsa!' },
    { nome: 'Parco', materiale: 'legno', finale: 'Aria di libertà!' },
    { nome: 'Oltre il cancello', materiale: 'legno', finale: 'Rete a pezzi!' }, // il livello finale: non è sulla mappa
  ];
  const COPPIA = { sx: 'topolino', dx: 'lisca' }; // i due S di ogni M grande, nel livello 24
  const LAMPIONI = [[30, 150], [372, 150], [120, 80], [282, 80, 'doppio']]; // dove stanno nel livello 26, e che cosa ha dentro il loro S
  // Nei livelli 14 e 21: tante XS chiuse fra il soffitto e una fila di assicelle.
  const folla = () => conta(28, (i) => ['XS', Math.round((i + 0.5) * 460 / 28), 9 + (i * 29) % 38, i % 3 ? 1 : -1]), assi = () => conta(10, (i) => assicella(i * 46, 70, 46));
  const LIVELLI = [
    // ---- 1. Soggiorno
    { stanza: 0, gomitoli: [['L', 120, 150, -1, { sx: { qui: 'doppio', dx: 'topolino' }, dx: { sx: 'erba' } }]], piattaforme: [] },
    // ---- 2. Soggiorno
    { stanza: 0, gomitoli: [['L', 120, 130, -1, { sx: { dx: 'doppio' } }], ['M', 340, 190, 1, 'scatto']], piattaforme: [] },
    // ---- 3. Soggiorno con libreria
    {
      stanza: 1,
      gomitoli: [['L', 90, 110, 1, { sx: 'artiglio', dx: { dx: 'erba' } }], ['L', 370, 110, -1, { dx: 'scatola' }]],
      piattaforme: [mensola(36, 235, 140), cartone(284, 340, 140)], nascosti: [[354, 348, 'focus']],
    },
    // ---- 4. Soggiorno con libreria
    {
      stanza: 1,
      gomitoli: [['L', 230, 90, 1, { sx: 'scatola' }], ['M', 70, 130, -1, 'croccantini'], ['M', 390, 130, 1, 'pancia']],
      piattaforme: [cartone(24, 330, 120), mensola(170, 220, 120), cartone(316, 330, 120)], nascosti: [[84, 338, 'erba'], [376, 338, 'doppio']],
    },
    // ---- 5. Solaio
    // Tre scatoloni senza coperchio: si sceglie quale aprire per primo.
    {
      stanza: 2,
      gomitoli: [['S', 54, 285, 1, 'soffio'], ['S', 114, 285, -1], ['M', 230, 125, 1, { dx: 'artiglio' }], ['S', 346, 285, 1], ['S', 406, 285, -1, 'focus']],
      piattaforme: [...aperto('scatolone', 24, 270, 5, 3), ...aperto('scatolone', 158, 90, 6, 4), ...aperto('scatolone', 316, 270, 5, 3)],
      nascosti: [[218, 192, 'erba']], sparsi: [[84, 327, 'lisca']], tutteRotte: 'vita',
    },
    // ---- 6. Solaio
    // Le XS partono da tre piani diversi della canna fumaria e scendono un piano alla volta. Rompere i mattoni apre scorciatoie.
    {
      stanza: 2,
      gomitoli: [...conta(16, (i) => ['XS', 126 + i * 208 / 15, 50 + (i % 3) * 132 + (i * 11) % 26, i % 2 ? 1 : -1]), ['M', 60, 70, -1, { sx: 'pancia' }], ['M', 400, 110, 1, { dx: 'erba' }]],
      piattaforme: canna(102, 6), nascosti: [[251, 436, 'doppio'], [133, 370, 'artiglio'], [209, 238, 'scatola']], // piani 1, 2 e 4 dal basso
      tutteRotte: 'lisca',
      sparsi: [[230, 60, 'topolino']], // scende di corsa un piano dopo l'altro
    },
    // ---- 7. Giardino
    // La cassa è di lato: se fosse sopra al gatto, il livello si vincerebbe stando fermi a graffiare.
    { stanza: 3, gomitoli: [['XL', 338, 230, 1, { sx: { sx: 'doppio' }, dx: { dx: { sx: 'pancia' } } }]], piattaforme: riquadro('cassa', 242, 150, 8, 7), nascosti: [[326, 339, 'forbici'], [350, 339, 'forbici']], tutteRotte: 'croccantini' },
    // ---- 8. Giardino
    {
      stanza: 3,
      gomitoli: [
        ['XS', 115, 90, 1], ['XS', 145, 100, -1], ['M', 230, 95, 1, 'croccantini'], ['XS', 315, 90, 1], ['XS', 345, 100, -1],
        ['S', 130, 185, 1], ['XS', 215, 180, 1], ['XS', 245, 190, -1], ['S', 330, 185, -1],
        ['XS', 115, 270, 1], ['XS', 145, 280, -1], ['S', 230, 275, 1], ['XS', 315, 270, 1], ['XS', 345, 280, -1],
        ['S', 36, 105, 1], // l'unico libero
      ],
      piattaforme: graticcio(75, 50, 3, 3, 100, 88),
      nascosti: [[205, 231, 'scatto'], [105, 319, 'lisca'], [355, 319, 'lisca'], [155, 231, 'lisca'], [305, 143, 'lisca']], tutteRotte: 'vita',
    },
    // ---- 9. Cortile
    { stanza: 4, gomitoli: [['M', 92, 190, 1, { sx: 'tiragraffi' }], ['L', 230, 90, 1, { dx: 'erba' }], ['M', 368, 190, -1, { dx: 'soffio' }]], piattaforme: [...cesta(20, 160, 90), fioriera(170, 350), ...cesta(296, 160, -90)], nascosti: [[230, 368, 'lisca'], [230, 368, 'lisca']], gruppoRotto: 'topolino' },
    // ---- 10. Cortile
    // Tre file di vasi a zigzag: gli S vanno a destra sulla prima, cadono sulla seconda, tornano indietro, poi la terza e infine a terra.
    {
      stanza: 4,
      gomitoli: [['S', 30, 50, 1], ['S', 110, 70, -1], ['S', 190, 46, 1, 'doppio'], ['S', 270, 74, -1], ['S', 350, 190, 1], ['S', 260, 200, -1, 'focus'], ['S', 180, 330, 1]],
      piattaforme: [...conta(4, (i) => vaso(2 + i * 68, 100 + i * 9)), ...conta(4, (i) => vaso(396 - i * 68, 243 + i * 9)), ...conta(4, (i) => vaso(2 + i * 68, 386 + i * 9))],
      nascosti: [[33, 405, 'erba'], [169, 137, 'erba'], [427, 262, 'lisca'], [359, 271, 'topolino'], [237, 432, 'pancia']], tutteRotte: ['topolino', 'topolino', 'topolino'],
    },
    // ---- 11. Cucina
    // Tutti sopra i pensili, dove il varco scorre. Sotto due ante si alternano ogni 4,5 secondi, e a destra i piatti: rotti, lasciano un'uscita per sempre.
    {
      stanza: 5,
      gomitoli: [['S', 200, 80, 1], ['S', 160, 40, 1], ['S', 300, 100, -1, 'artiglio'], ['S', 410, 40, -1], ['M', 390, 90, -1, { sx: 'erba' }]],
      piattaforme: [...ventaglio(2, 180), mensola(318, 180, 140), mensola(2, 375, 140), anta(148, 375, 102, false, 4.5, [4.5, 4.5]), anta(252, 375, 102, true, 4.5, [4.5, 4.5]), ...fila('piatto', 356, 375, 3, 34, 12)],
      nascosti: [[373, 381, 'soffio'], [407, 381, 'topolino']],
    },
    // ---- 12. Cucina
    // Un piatto rotto lascia un buco per sempre, un'anta chiusa solo per il suo turno.
    {
      stanza: 5,
      gomitoli: [['XL', 230, 100, 1, { sx: { qui: 'tiragraffi', dx: { sx: 'erba' } }, dx: { sx: 'scatto' } }], ['M', 60, 110, 1]],
      piattaforme: [...fila('piatto', 0, 260, 4, 41, 12), anta(166, 260, 128, true), ...fila('piatto', 296, 260, 4, 41, 12)],
      nascosti: [[357, 266, 'focus']], tutteRotte: 'croccantini',
    },
    // ---- 13. Lavanderia
    // oblo: a due a due, ognuno porta all'altro. A 438 è l'asciugatrice sopra una lavatrice, a 542 la lavatrice a terra.
    // Gli M sono chiusi in alto: escono dall'asciugatrice in basso uno alla volta, o tutti insieme rompendo il ripiano di asciugamani.
    // Il topolino corre sul ripiano da una staffa all'altra finché un asciugamano rotto non lo fa cadere.
    {
      stanza: 6,
      gomitoli: [['M', 230, 100, 1, { sx: 'doppio' }], ['M', 290, 130, -1, { dx: 'scatola' }], ['M', 350, 90, 1, { sx: 'soffio' }], ['M', 410, 140, -1]],
      piattaforme: [staffa(0, 264), ...fila('asciugamano', 21, 290, 11, 38, 16), staffa(439, 264)], oblo: [[100, 180], [350, 438]],
      nascosti: [[154, 298, 'scatto'], [382, 298, 'forbici']], sparsi: [[230, 275, 'topolino']],
    },
    // ---- 14. Lavanderia
    // Tante XS chiuse fra il soffitto e una fila di assicelle da parete a parete: ogni assicella rotta è un buco da cui possono cadere.
    // Il gatto parte sotto una giuntura: sotto il centro di un'assicella, il graffio passerebbe in mezzo al buco e basterebbe stare fermi.
    {
      stanza: 6,
      gomitoli: folla(),
      piattaforme: assi(), oblo: [[100, 542], [356, 438]],
      nascosti: [[230, 76, 'lisca'], [430, 76, 'doppio'], [30, 76, 'pancia']],
    },
    // ---- 15. Bagno
    // pozze: inizio e larghezza. quale = ambientazione, se non segue l'ordine: qui prima la sera, poi il giorno.
    {
      stanza: 7, quale: 1,
      gomitoli: [['L', 80, 110, 1, { dx: { dx: 'erba' } }], ['L', 380, 110, -1, { sx: 'scatola', dx: { sx: 'soffio' } }]],
      piattaforme: [telo(28, 330), { x: 160, y: 215, w: 140, h: 14, aspetto: 'vetro' }, telo(336, 330)],
      pozze: [[40, 120], [290, 120]], nascosti: [[76, 340, 'topolino']],
    },
    // ---- 16. Bagno
    // Gli M sono chiusi fra due strisce di carta, ma quando sono in basso ci passano sotto. Il gatto parte fuori.
    {
      stanza: 7, quale: 0, gatto: 55, gomitoli: [['M', 195, 110, 1], ['M', 230, 70, -1, 'pancia'], ['M', 265, 130, 1, 'erba']],
      piattaforme: [...rotolo(105), ...rotolo(315)], pozze: [[165, 130], [350, 90]], nascosti: [[335, 465, 'forbici']], tutteRotte: 'vita',
    },
    // ---- 17. Camera da letto
    // letti: inizio e larghezza
    {
      stanza: 8, gomitoli: [['L', 98, 310, 1, { sx: 'artiglio', dx: { dx: 'scatola' } }], ['L', 362, 310, -1, { dx: 'focus' }]],
      piattaforme: [...riquadro('quadro', 14, 250, 7, 5), ...riquadro('quadro', 278, 250, 7, 5)], letti: [[135, 190]],
      nascosti: [[98, 391, 'croccantini'], [362, 257, 'lisca']],
    },
    // ---- 18. Camera da letto
    {
      stanza: 8,
      gomitoli: [['XL', 80, 90, 1, { sx: 'tiragraffi', dx: { sx: { sx: 'scatola' }, dx: { dx: 'focus' } } }], ['M', 380, 110, -1, { dx: 'soffio' }]],
      piattaforme: [cuscino(24, 320), mensola(170, 200, 120), cuscino(332, 320)],
      letti: [[16, 130], [314, 130]], nascosti: [[76, 340, 'topolino'], [384, 340, 'croccantini']],
    },
    // ---- 19. Corridoio
    // robot: da dove parte l'aspirapolvere. Due tende di perline aperte sul portoncino: corsie strette piene di S e XS.
    {
      stanza: 9, robot: 40,
      gomitoli: [
        ['S', 23, 240, -1], ['S', 81, 180, 1, 'erba'], ['S', 139, 70, -1], ['S', 321, 150, -1, 'scatto'], ['S', 379, 160, -1], ['S', 437, 260, -1, 'doppio'],
        ['XS', 17, 160, 1], ['XS', 29, 120, -1], ['XS', 431, 150, 1], ['XS', 443, 100, -1],
      ],
      piattaforme: [...tenda(46, 58, [13, 13, 12]), ...tenda(286, 58, [12, 13, 13])],
      nascosti: [[110, 247, 'scatola'], [52, 399, 'scatto'], [408, 323, 'scatto']], tutteRotte: 'vita',
    },
    // ---- 20. Corridoio
    // Colonne con due XS e colonne con un S: ogni sportellino rotto fa cadere solo quello che c'è lì sopra.
    {
      stanza: 9, robot: 420,
      gomitoli: [...conta(7, (i) => (i % 2 ? [['S', 80 + i * 50, 150, 1, i === 3 && 'scatola']] : [['XS', 74 + i * 50, 120, 1], ['XS', 88 + i * 50, 200, -1]])).flat(), ['S', 24, 220, -1, 'soffio'], ['S', 436, 240, 1]],
      piattaforme: scarpiera(50, 70, 7, 250),
      sparsi: [[130, 291, 'topolino'], [330, 291, 'topolino']], // chiusi in due cassetti, sotto un S
    },
    // ---- 21. Tetto
    // vento: quanto spinge, in pixel al secondo. Come un pachinko: le XS chiuse in alto, come nel 14, e sotto file sfalsate di perni.
    // Con quattro file ogni XS rimbalza una quindicina di volte prima di arrivare a terra; con cinque, più vicine, resta fra i perni per mezzo minuto.
    // In ogni colonna le scatole stanno sopra le casette: sotto, le coprirebbero dai graffi.
    {
      stanza: 10, vento: 45, gomitoli: folla(),
      piattaforme: [...assi(), ...cavo(78, 150, 76, 'csssc'), ...cavo(40, 230, 76, 'sccccs'), ...cavo(78, 310, 76, 'ccccc'), ...cavo(40, 390, 76, 'cccccc')],
      nascosti: [[115, 76, 'lisca'], [207, 76, 'topolino'], [345, 76, 'croccantini'], [78, 163, 'focus'], [230, 323, 'doppio'], [344, 403, 'scatola']], tutteRotte: 'vita',
    },
    // ---- 22. Tetto
    // Una tettoia a gradini aperta ai lati: durante la raffica i gomitoli scendono circa 7 volte su 10 dalla parte in cui soffia il vento.
    {
      stanza: 10, vento: 66, gomitoli: [['L', 230, 100, 1, { sx: 'artiglio', dx: { sx: 'erba' } }], ['M', 110, 120, -1, { sx: 'scatto' }], ['M', 350, 120, 1, { dx: 'scatola' }]],
      piattaforme: tettoia(230, 'fttfttf'), nascosti: [[142, 270, 'croccantini'], [318, 270, 'lisca']],
    },
    // ---- 23. Vicolo buio
    // Due stanze con le pareti a fessure: i piccoli escono dai lati, gli M solo rompendo il pavimento. L'L sta nel pozzo in mezzo finché reggono le assicelle.
    {
      stanza: 11,
      gomitoli: [['L', 230, 130, 1, { sx: 'artiglio', dx: { dx: 'focus' } }], ['M', 95, 170, 1, { sx: 'scatola' }], ['M', 365, 170, -1], ['S', 130, 150, -1], ['S', 330, 150, 1, 'pancia']],
      piattaforme: [...stanzetta(40, 90), ...stanzetta(280, 90), assicella(205, 250), assicella(205, 312)],
      nascosti: [[96, 318, 'forbici'], [230, 256, 'croccantini']], sparsi: [[350, 295, 'topolino']],
    },
    // ---- 24. Vicolo buio
    // Un muro divide il vicolo: dalla fessura alta passano gli M, da quella bassa gli S, da sotto i piccoli e il gatto. XL e L restano dalla loro parte.
    {
      stanza: 11, gatto: 330,
      gomitoli: [
        ['XL', 90, 90, 1, { sx: { sx: { qui: 'focus', ...COPPIA }, dx: { qui: 'lisca', ...COPPIA } }, dx: { qui: 'forbici', sx: COPPIA, dx: { qui: 'topolino', ...COPPIA } } }],
        ['M', 370, 160, 1, { qui: 'erba', sx: 'lisca', dx: 'scatola' }],
      ],
      piattaforme: muro(217, 26, [0, 268], [332, 372], [426, 532]),
    },
    // ---- 25. Strada
    // Strada libera e un semaforo: un graffio lo fa diventare rosso e ferma tutti i gomitoli. Quando usarlo lo decide chi gioca.
    // Il gatto parte lì sotto, così il primo graffio fa capire a che cosa serve.
    {
      stanza: 12,
      gomitoli: [['L', 75, 120, 1, { sx: 'croccantini' }], ['L', 385, 90, -1, { dx: { sx: 'croccantini' } }], ['M', 140, 250, -1, 'soffio'], ['S', 330, 260, 1, 'croccantini']],
      piattaforme: [semaforo(230, 130)],
    },
    // ---- 26. Strada
    // Quattro lampioni con un S dentro: ognuno esce solo quando se ne rompe il vetro, e i cartelli che passano sotto coprono il tiro.
    {
      stanza: 12,
      gomitoli: [['L', 230, 300, 1, { qui: 'forbici', sx: { dx: 'scatola' } }], ['M', 60, 40, 1, 'pancia'], ...LAMPIONI.map(([x, y, dentro]) => ['S', x + 29, y + 50, 1, dentro])],
      piattaforme: [...LAMPIONI.flatMap(([x, y]) => lampione(x, y)), ...cartelli(350, -50, 96, 190, 'cfc')],
      nascosti: [[149, 161, 'lisca']], sparsi: [[59, 212, 'topolino'], [311, 142, 'topolino']], // il vetro del secondo lampione da sinistra; chiusi nel primo e nel terzo
    },
    // ---- 27. Metropolitana
    // Due colonne fanno tre corsie: i gomitoli cambiano corsia solo quando sono bassi. Ai lati i tappeti mobili portano il gatto verso il centro.
    {
      stanza: 13, tappeti: [[0, 168, 60], [292, 168, -60]],
      gomitoli: [
        ['L', 66, 150, 1, { qui: 'lisca', sx: 'scatola', dx: { dx: 'focus' } }], ['L', 394, 190, -1, { qui: 'croccantini', sx: 'artiglio', dx: { sx: 'soffio' } }],
        ['S', 212, 180, -1, 'lisca'], ['S', 250, 120, 1],
      ],
      piattaforme: [colonna(136, 400), colonna(298, 400)],
    },
    // ---- 28. Metropolitana
    // Il treno arriva, si ferma con le porte aperte e riparte: finché è lì, sotto scendono solo gli M e i più piccoli. Da ogni porta escono da 0 a 3 topolini.
    {
      stanza: 13, treno: 1,
      gomitoli: [['XL', 90, 110, -1, { sx: { qui: 'tiragraffi', dx: 'erba' }, dx: { sx: 'pancia', dx: { dx: 'croccantini' } } }], ['M', 420, 150, 1, { sx: 'scatola' }]],
      piattaforme: treno(215),
    },
    // ---- 29. Parco
    // La ruota panoramica: ogni cabina è una cesta che raccoglie i gomitoli in basso e li versa in cima. Un graffio la rovescia prima.
    {
      stanza: 14, quale: 0,
      gomitoli: [['L', 230, 60, 1, { sx: 'scatto', dx: { sx: 'lisca' } }], ['M', 60, 120, 1, 'erba'], ['M', 400, 120, -1], ['S', 310, 400, -1, 'scatola']],
      piattaforme: cabine(6), nascosti: [[90, 330, 'doppio'], [160, 451, 'croccantini'], [160, 451, 'croccantini']], // le ceste a ore 9 e a ore 7
    },
    // ---- 30. Parco
    // Il cancello: celle una sopra l'altra. Per arrivare ai gomitoli in alto bisogna prima aprire sotto, e chi gioca decide quando.
    {
      stanza: 14, quale: 1,
      gomitoli: [['M', 80, 30, 1, { dx: 'lisca' }], ['S', 80, 105, 1], ['S', 80, 180, 1], ['L', 230, 55, -1, { sx: { dx: 'focus' } }], ['S', 230, 150, 1],
        ['M', 380, 30, -1, { sx: 'lisca' }], ['S', 380, 105, -1, 'doppio'], ['S', 380, 180, -1, 'forbici']],
      sparsi: [[50, 125, 'topolino'], [200, 160, 'topolino']], // chiusi nella cella a sinistra in mezzo e in quella sotto l'L
      piattaforme: cancello([[75, 145, 215], [105, 180], [75, 145, 215]], 28),
    },
    // ---- 31. Oltre il cancello
    // Il finale: solo il gatto e la rete (finale.js). Ci si arriva finendo il 30, mai dalla mappa.
    { stanza: 15, quale: 0, finale: true, gomitoli: [], piattaforme: [] },
  ];

  // La storia, in tre parti: il titolo compare solo nel livello con cui comincia. da = il primo livello, contando da 0.
  // Alla fine della prima Peng viene ripreso in cortile e riportato in casa.
  const PARTI = [{ da: 0, nome: 'Verso la libertà' }, { da: 10, nome: 'Di nuovo in casa' }, { da: 20, nome: 'La grande fuga' }];
  const CASA = { stanza: LIVELLI[PARTI[1].da].stanza, quale: 0, gomitoli: [], piattaforme: [] };

  // Panico (panico.js) si gioca in stanze vuote, una ogni dieci livelli: qui l'ordine, con i numeri di STANZE.
  const VUOTE = [0, 5, 3, 6, 2, 7, 8, 4, 10, 11].map((stanza) => ({ stanza, quale: 0, gomitoli: [], piattaforme: [] }));
  const RISVEGLIO = { stanza: 8, quale: 1, gomitoli: [], piattaforme: [], letti: [[135, 190]] }; // la fine di Panico: il gatto si sveglia nel suo letto
  // Dove si sta giocando: chi vuole sapere com'è fatto il livello passa di qui, mai da LIVELLI[st.livello].
  const scenario = (st) => (!st.panico ? (st.inCasa ? CASA : LIVELLI[st.livello]) : st.panico.sveglio ? RISVEGLIO : VUOTE[Math.floor(st.livello / 10)]);

  Object.assign(L, { STANZE, LIVELLI, PARTI, scenario });
})(globalThis.Logica = globalThis.Logica || {});
