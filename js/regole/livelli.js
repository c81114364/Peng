/* Peng: le stanze e i livelli. Per cambiare un livello basta questo file.
   gomitoli: taglia, x, y, verso (1 = destra, -1 = sinistra). x e y partono dall'angolo in alto a sinistra, il campo è 460 x 638
   e il pavimento è a 600. Il quinto valore, se c'è, è quello che il gomitolo ha dentro: un oggetto ('erba') cade quando lo si colpisce;
   { sx, dx } dice che cosa hanno i due gomitoli in cui si divide, a sinistra e a destra, e così via; { qui } è l'oggetto suo se servono tutti e tre.
   nascosti: [x, y, oggetto] mette un oggetto nella piattaforma che si rompe in quel punto.
   sparsi: [x, y, oggetto] è un oggetto già in giro quando il livello comincia; se sta fermo sparisce come gli altri.
   tutteRotte: 'vita' è il premio per chi rompe tutte quelle che si possono rompere: cade dall'ultima. piattaforme: si compongono con i pezzi di pezzi.js. Due livelli per stanza. */
(function (L) {
  'use strict';
  const { mensola, cartone, aperto, conta, canna, riquadro, graticcio, cesta, fioriera, vaso, ventaglio, fila, anta, assicella, telo, rotolo,
    cuscino, tenda, scarpiera, cavo, tettoia, muro, stanzetta } = L;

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
  ];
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
      sparsi: [[230, 60, 'topolino']], // scende di corsa un piano dopo l'altro
    },
    // ---- 7. Giardino
    { stanza: 3, gomitoli: [['XL', 230, 230, 1]], piattaforme: riquadro('cassa', 134, 150, 8, 7), nascosti: [[218, 339, 'forbici'], [242, 339, 'forbici']] },
    // ---- 8. Giardino
    {
      stanza: 3,
      gomitoli: [
        ['XS', 115, 90, 1], ['XS', 145, 100, -1], ['M', 230, 95, 1], ['XS', 315, 90, 1], ['XS', 345, 100, -1],
        ['S', 130, 185, 1], ['XS', 215, 180, 1], ['XS', 245, 190, -1], ['S', 330, 185, -1],
        ['XS', 115, 270, 1], ['XS', 145, 280, -1], ['S', 230, 275, 1], ['XS', 315, 270, 1], ['XS', 345, 280, -1],
        ['S', 36, 105, 1], // l'unico libero
      ],
      piattaforme: graticcio(75, 50, 3, 3, 100, 88),
    },
    // ---- 9. Cortile
    { stanza: 4, gomitoli: [['M', 92, 190, 1], ['L', 230, 90, 1], ['M', 368, 190, -1]], piattaforme: [...cesta(20, 160, 90), fioriera(170, 350), ...cesta(296, 160, -90)] },
    // ---- 10. Cortile
    // Tre file di vasi a zigzag: gli S vanno a destra sulla prima, cadono sulla seconda, tornano indietro, poi la terza e infine a terra.
    {
      stanza: 4,
      gomitoli: [['S', 30, 50, 1], ['S', 110, 70, -1], ['S', 190, 46, 1], ['S', 270, 74, -1], ['S', 350, 190, 1], ['S', 260, 200, -1], ['S', 180, 330, 1]],
      piattaforme: [...conta(4, (i) => vaso(2 + i * 68, 100 + i * 9)), ...conta(4, (i) => vaso(396 - i * 68, 243 + i * 9)), ...conta(4, (i) => vaso(2 + i * 68, 386 + i * 9))],
    },
    // ---- 11. Cucina
    // Tutti sopra i pensili, dove il varco scorre. Sotto due ante si alternano ogni 4,5 secondi, e a destra i piatti: rotti, lasciano un'uscita per sempre.
    {
      stanza: 5,
      gomitoli: [['S', 200, 80, 1], ['S', 160, 40, 1], ['S', 300, 100, -1], ['S', 410, 40, -1], ['M', 390, 90, -1]],
      piattaforme: [...ventaglio(2, 180), mensola(318, 180, 140), mensola(2, 375, 140), anta(148, 375, 102, false, 4.5, [4.5, 4.5]), anta(252, 375, 102, true, 4.5, [4.5, 4.5]), ...fila('piatto', 356, 375, 3, 34, 12)],
    },
    // ---- 12. Cucina
    // Un piatto rotto lascia un buco per sempre, un'anta chiusa solo per il suo turno.
    { stanza: 5, gomitoli: [['XL', 230, 100, 1], ['M', 60, 110, 1]], piattaforme: [...fila('piatto', 0, 260, 4, 41, 12), anta(166, 260, 128, true), ...fila('piatto', 296, 260, 4, 41, 12)] },
    // ---- 13. Lavanderia
    // oblo: a due a due, ognuno porta all'altro. A 438 è l'asciugatrice sopra una lavatrice, a 542 la lavatrice a terra.
    // Gli M sono chiusi in alto: escono dall'asciugatrice in basso uno alla volta, o tutti insieme rompendo il ripiano di asciugamani.
    { stanza: 6, gomitoli: [['M', 230, 100, 1], ['M', 290, 130, -1], ['M', 350, 90, 1], ['M', 410, 140, -1]], piattaforme: fila('asciugamano', 2, 290, 12, 38, 16), oblo: [[100, 180], [350, 438]] },
    // ---- 14. Lavanderia
    // Tante XS chiuse sopra una fila di assicelle da parete a parete: ogni assicella rotta è un buco da cui possono cadere.
    {
      stanza: 6,
      gomitoli: conta(28, (i) => ['XS', Math.round((i + 0.5) * 460 / 28), 170 + (i * 29) % 68, i % 3 ? 1 : -1]),
      piattaforme: conta(9, (i) => assicella(5 + i * 50, 280)), oblo: [[100, 542], [356, 438]],
    },
    // ---- 15. Bagno
    // pozze: inizio e larghezza. quale = ambientazione, se non segue l'ordine: qui prima la sera, poi il giorno.
    {
      stanza: 7, quale: 1,
      gomitoli: [['L', 80, 110, 1], ['L', 380, 110, -1]],
      piattaforme: [telo(28, 330), { x: 160, y: 215, w: 140, h: 14, aspetto: 'vetro' }, telo(336, 330)],
      pozze: [[40, 120], [290, 120]],
    },
    // ---- 16. Bagno
    // Gli M sono chiusi fra due strisce di carta, ma quando sono in basso ci passano sotto. Il gatto parte fuori.
    { stanza: 7, quale: 0, gatto: 55, gomitoli: [['M', 195, 110, 1], ['M', 230, 70, -1], ['M', 265, 130, 1]], piattaforme: [...rotolo(105), ...rotolo(315)], pozze: [[165, 130], [350, 90]] },
    // ---- 17. Camera da letto
    // letti: inizio e larghezza
    { stanza: 8, gomitoli: [['L', 98, 310, 1], ['L', 362, 310, -1]], piattaforme: [...riquadro('quadro', 14, 250, 7, 5), ...riquadro('quadro', 278, 250, 7, 5)], letti: [[135, 190]] },
    // ---- 18. Camera da letto
    {
      stanza: 8,
      gomitoli: [['XL', 80, 90, 1], ['M', 380, 110, -1]],
      piattaforme: [cuscino(24, 320), mensola(170, 200, 120), cuscino(332, 320)],
      letti: [[16, 130], [314, 130]],
    },
    // ---- 19. Corridoio
    // robot: da dove parte l'aspirapolvere. Due tende di perline aperte sul portoncino: corsie strette piene di S e XS.
    {
      stanza: 9, robot: 40,
      gomitoli: [
        ['S', 23, 240, -1], ['S', 81, 180, 1], ['S', 139, 70, -1], ['S', 321, 150, -1], ['S', 379, 160, -1], ['S', 437, 260, -1],
        ['XS', 17, 160, 1], ['XS', 29, 120, -1], ['XS', 431, 150, 1], ['XS', 443, 100, -1],
      ],
      piattaforme: [...tenda(46, 58, [13, 13, 12]), ...tenda(286, 58, [12, 13, 13])],
    },
    // ---- 20. Corridoio
    // Colonne con due XS e colonne con un S: ogni sportellino rotto fa cadere solo quello che c'è lì sopra.
    {
      stanza: 9, robot: 420,
      gomitoli: [...conta(7, (i) => (i % 2 ? [['S', 80 + i * 50, 150, 1]] : [['XS', 74 + i * 50, 120, 1], ['XS', 88 + i * 50, 200, -1]])).flat(), ['S', 24, 220, -1], ['S', 436, 240, 1]],
      piattaforme: scarpiera(50, 70, 7, 250),
    },
    // ---- 21. Tetto
    // vento: quanto spinge, in pixel al secondo. File sfalsate di blocchetti, come in Pang: il gomitolo grande ci rimbalza sopra.
    // Le file stanno lontane: più vicine, un L si appoggia su un blocchetto fra due di quelli sopra e non si muove più.
    { stanza: 10, vento: 45, gomitoli: [['XL', 370, 90, -1], ['M', 70, 100, 1]], piattaforme: [...cavo(80, 200, 100, 'cscs'), ...cavo(30, 295, 100, 'scccs'), ...cavo(80, 390, 100, 'cscc')] },
    // ---- 22. Tetto
    // Una tettoia a gradini aperta ai lati: durante la raffica i gomitoli scendono circa 7 volte su 10 dalla parte in cui soffia il vento.
    { stanza: 10, vento: 66, gomitoli: [['L', 230, 100, 1], ['M', 110, 120, -1], ['M', 350, 120, 1]], piattaforme: tettoia(230, 'fttfttf') },
    // ---- 23. Vicolo buio
    // Due stanze con le pareti a fessure: i piccoli escono dai lati, gli M solo rompendo il pavimento. L'L sta nel pozzo in mezzo finché reggono le assicelle.
    {
      stanza: 11,
      gomitoli: [['L', 230, 130, 1], ['M', 95, 170, 1], ['M', 365, 170, -1], ['S', 130, 150, -1], ['S', 330, 150, 1]],
      piattaforme: [...stanzetta(40, 90), ...stanzetta(280, 90), assicella(205, 250), assicella(205, 312)],
    },
    // ---- 24. Vicolo buio
    // Un muro divide il vicolo: dalla fessura alta passano gli M, da quella bassa gli S, da sotto i piccoli e il gatto. XL e L restano dalla loro parte.
    { stanza: 11, gatto: 330, gomitoli: [['XL', 90, 90, 1], ['M', 370, 160, 1]], piattaforme: muro(217, 26, [0, 268], [332, 372], [426, 532]) },
  ];

  Object.assign(L, { STANZE, LIVELLI });
})(globalThis.Logica = globalThis.Logica || {});
