// Prove della pagina vera: comandi, tocco, pannelli. Servono Playwright e Chromium; se mancano vengono saltate.
const { describe, test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

let chromium = null;
try { ({ chromium } = require('playwright')); } catch { /* si gioca e si provano le regole anche senza */ }
const PAGINA = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;

describe('pagina', { skip: chromium ? false : 'Playwright non installato', concurrency: 4 }, () => {
  let browser;
  before(async () => { browser = await chromium.launch(); });
  after(() => browser && browser.close());

  // Apre la pagina, esegue la prova e controlla che non ci siano stati errori.
  // Al primo avvio si aprono le istruzioni: qui, tranne con nuovo, si finge che siano già state lette.
  // Senza scrivere nella memoria: a pagina appena aperta il browser può non avervi ancora messo quello che c'era prima di ricaricare.
  const LETTE = () => { const vera = window.Storage.prototype.getItem; window.Storage.prototype.getItem = function (k) { return k === 'peng.istruzioni' ? '1' : vera.call(this, k); }; };
  async function conPagina(opzioni, prova) {
    const { prima, dati, nuovo, ...contesto } = { viewport: { width: 1280, height: 800 }, ...opzioni };
    const ctx = await browser.newContext(contesto), p = await ctx.newPage(), errori = [];
    p.on('pageerror', (e) => errori.push(e.message));
    if (!nuovo) await p.addInitScript(LETTE);
    if (prima) await p.addInitScript(prima, dati);
    await p.goto(PAGINA);
    try { await prova(p, ctx); assert.deepEqual(errori, []); } finally { await ctx.close(); }
  }
  const quando = (p, f, arg) => p.waitForFunction(f, arg, { timeout: 8000, polling: 20 });
  const vista = (p) => p.evaluate(() => Peng.vista);
  const stato = (p) => p.evaluate(() => ({ x: Peng.stato.gatto.x, lanci: Peng.stato.lanci, livello: Peng.stato.livello, ricarica: Peng.stato.gatto.ricarica }));
  // Partita avviata, con un solo gomitolo innocuo lontano dal gatto.
  async function inGioco(p, tocco) {
    await (tocco ? p.tap('#bGioca') : p.click('#bGioca'));
    await p.evaluate(() => { const s = Peng.stato; s.invulnerabile = true; s.gomitoli = [Logica.gomitolo('XS', 20, 380, 1)]; s.gomitoli[0].vx = 0; });
    await quando(p, () => Peng.stato.fase === 'gioco');
  }
  const svuota = (p) => p.evaluate(() => { Peng.stato.gomitoli = []; });
  const pannelloPronto = (p) => p.waitForTimeout(450); // appena aperto ignora i clic per 0,4 s

  test('titolo: si parte anche con Invio e i pulsanti coperti non si raggiungono con Tab', () => conPagina({}, async (p) => {
    await p.keyboard.press('Tab');
    assert.equal(await p.evaluate(() => document.activeElement.id), 'bGioca');
    await p.evaluate(() => document.activeElement.blur());
    await p.keyboard.press('Enter');
    assert.equal(await vista(p), 'gioco');
  }));

  test('tastiera: muove, graffia, e Spazio tenuto premuto non conferma la scelta', () => conPagina({}, async (p) => {
    await inGioco(p);
    const a = await stato(p);
    await p.keyboard.down('ArrowRight'); await quando(p, (x) => Peng.stato.gatto.x > x + 30, a.x); await p.keyboard.up('ArrowRight');
    await p.keyboard.down('KeyA'); await quando(p, (x) => Peng.stato.gatto.x < x, a.x); await p.keyboard.up('KeyA');
    await p.keyboard.down('Space'); await quando(p, (n) => Peng.stato.lanci === n + 1, a.lanci);
    await svuota(p); await quando(p, () => Peng.vista === 'scelta'); await pannelloPronto(p);
    await p.keyboard.up('Space'); await p.waitForTimeout(50);
    assert.equal(await vista(p), 'scelta');
    await p.keyboard.press('Digit1');
    assert.deepEqual(await p.evaluate(() => [Peng.vista, Peng.stato.livello, Peng.stato.gradi.gatto]), ['gioco', 1, 1]);
  }));

  test('pausa: la freccia ancora premuta vale alla ripresa, quella rilasciata no', () => conPagina({}, async (p) => {
    await inGioco(p);
    await p.keyboard.down('ArrowRight'); await p.keyboard.press('KeyP'); assert.equal(await vista(p), 'pausa');
    let a = await stato(p); await p.waitForTimeout(100); assert.equal((await stato(p)).x, a.x);
    await p.keyboard.press('KeyP'); await quando(p, (x) => Peng.stato.gatto.x > x + 20, a.x);
    await p.keyboard.press('KeyP'); await p.keyboard.up('ArrowRight'); await p.keyboard.press('KeyP');
    a = await stato(p); await p.waitForTimeout(150); assert.equal((await stato(p)).x, a.x);
  }));

  test('finestra che perde la tastiera: il gioco va in pausa', () => conPagina({}, async (p) => {
    await inGioco(p); await p.evaluate(() => window.dispatchEvent(new Event('blur')));
    assert.equal(await vista(p), 'pausa');
  }));

  for (const [nome, opzioni] of [['computer', {}], ['tocco', { hasTouch: true, isMobile: true, viewport: { width: 412, height: 915 } }]]) test(`ferma l’immagine, ${nome}: si blocca tutto senza coprire il campo, e si riparte dallo stesso punto`, () => conPagina(opzioni, async (p) => {
    const tocco = nome === 'tocco', premi = () => (tocco ? p.tap('#bFerma') : p.click('#bFerma'));
    const scatto = () => p.evaluate(() => [Peng.stato.tempoTotale, Peng.stato.gomitoli[0].y, document.getElementById('campo').toDataURL()]);
    await inGioco(p, tocco); await p.evaluate(() => { Logica.caricaLivello(Peng.stato, 21); Peng.stato.invulnerabile = true; }); await quando(p, () => Peng.stato.fase === 'gioco' && Peng.stato.tempoTotale > 0.3);
    await premi(); assert.equal(await vista(p), 'ferma'); await p.waitForTimeout(60); const a = await scatto();
    await p.keyboard.press('Space'); await p.evaluate(() => window.dispatchEvent(new Event('blur'))); await p.waitForTimeout(250);
    assert.deepEqual(await scatto(), a); assert.equal(await vista(p), 'ferma'); assert.equal(await p.locator('#velo').isVisible(), false);
    await premi(); await quando(p, (t) => Peng.vista === 'gioco' && Peng.stato.tempoTotale > t && Peng.stato.tempoTotale < t + 1, a[0]); assert.equal((await stato(p)).lanci, 0, 'lo Spazio premuto da fermo non vale');
    // da ferma si può passare alla pausa vera
    await premi(); await (tocco ? p.tap('#bPausa') : p.keyboard.press('p')); assert.equal(await vista(p), 'pausa'); await pannelloPronto(p); await (tocco ? p.tap('[data-f="chiudi"]') : p.click('[data-f="chiudi"]')); assert.equal(await vista(p), 'gioco');
  }));

  test('fine livello: si sceglie un miglioramento, e con tutto al massimo comincia subito il livello dopo', () => conPagina({}, async (p) => {
    await inGioco(p);
    await p.evaluate(() => { for (const o of ['soffio', 'doppio', 'scatola']) Logica.raccogli(Peng.stato, o); });
    await svuota(p); await quando(p, () => Peng.vista === 'scelta');
    assert.match(await p.textContent('#pannello'), /Scegli un miglioramento/);
    assert.equal(await p.locator('.scelte button').count(), 3);
    await pannelloPronto(p); await p.click('[data-v="graffio"]');
    assert.deepEqual(await p.evaluate(() => [Peng.stato.caselle, Peng.stato.scatola]), [{ graffio: null, difesa: 'soffio' }, false]);
    await p.evaluate(() => { for (const g in Peng.stato.gradi) Peng.stato.gradi[g] = Logica.STATISTICHE[g].massimo; });
    await quando(p, () => Peng.stato.fase === 'gioco'); await svuota(p); await quando(p, () => Peng.stato.livello === 2 || Peng.vista !== 'gioco');
    assert.deepEqual(await p.evaluate(() => [Peng.vista, Peng.stato.livello, Peng.stato.tappa.livello]), ['gioco', 2, 2], 'senza finestra');
  }));

  test('livello finito: il gatto risponde ancora ai comandi e raccoglie una vita rimasta a terra', () => conPagina({}, async (p) => {
    await inGioco(p); await p.evaluate(() => { const s = Peng.stato; s.gatto.x = 300; Logica.lasciaOggetto(s, 'vita', 420, 585); s.gomitoli = []; });
    await quando(p, () => Peng.stato.fase === 'ripulito'); await p.keyboard.down('ArrowRight'); await quando(p, () => Peng.stato.vite === 4);
    await p.keyboard.press('Space'); await p.waitForTimeout(60); assert.equal(await p.evaluate(() => Peng.stato.graffi.length), 0);
    await p.keyboard.up('ArrowRight'); await quando(p, () => Peng.vista === 'scelta');
  }));

  test('cuscino che cade nella pagina vera: colpito al volo lascia due XS e il gatto resta vivo', () => conPagina({}, async (p) => {
    await inGioco(p); await p.evaluate(() => { const s = Peng.stato; Logica.caricaLivello(s, 17); s.fase = 'gioco'; s.gatto.x = 76; s.gomitoli = [Logica.gomitolo('XS', 451, 500, 1)]; s.gomitoli[0].vx = 0; });
    await p.keyboard.press('Space'); await quando(p, () => Peng.stato.cuscini.length === 1); await p.keyboard.press('Space');
    await quando(p, () => Peng.stato.gomitoli.length === 3); assert.equal(await p.evaluate(() => Peng.stato.fase), 'gioco');
  }));

  test('menu di prova: gli oggetti scelti restano evidenziati e cadono alla chiusura', () => conPagina({}, async (p) => {
    await inGioco(p); await p.keyboard.press('KeyT'); await pannelloPronto(p);
    await p.click('[data-f="cade"][data-v="focus"]'); await p.click('[data-f="grado"][data-v="gatto"]');
    assert.equal(await p.getAttribute('[data-f="cade"][data-v="focus"]', 'aria-pressed'), 'true');
    await p.click('[data-f="chiudi"]');
    assert.deepEqual(await p.evaluate(() => Peng.stato.oggetti.map((o) => o.tipo)), ['focus']);
  }));

  // Dita vere, anche due insieme: giu(id, x, y), muovi(id, x, y), su(id).
  async function dita(p, ctx) {
    const cdp = await ctx.newCDPSession(p), punti = new Map(), manda = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...punti].map(([id, [x, y]]) => ({ id, x, y })) });
    const centro = async (sel) => { const r = await p.locator(sel).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
    return { centro, giu: (id, x, y) => { punti.set(id, [x, y]); return manda('touchStart'); }, muovi: (id, x, y) => { punti.set(id, [x, y]); return manda('touchMove'); }, su: (id) => { punti.delete(id); return manda('touchEnd'); } };
  }
  const aRiposo = (p) => p.evaluate(() => document.getElementById('leva').className === 'riposo');
  const velocita = (p) => p.evaluate(() => Math.round(Peng.stato.gatto.vx));

  for (const [nome, viewport] of [['in verticale', { width: 412, height: 780 }], ['girato', { width: 915, height: 412 }]]) {
    test(`tocco, telefono ${nome}: levetta a due velocità e pulsanti, anche insieme`, () => conPagina({ viewport, hasTouch: true, isMobile: true }, async (p, ctx) => {
      await inGioco(p, true); const d = await dita(p, ctx), grande = await d.centro('#bGraffio'), libero = () => quando(p, () => !Peng.stato.graffi.length);
      const va = (v) => quando(p, (n) => Math.round(Peng.stato.gatto.vx) === n, v), a = await stato(p);
      assert.equal(await aRiposo(p), true, 'finché non si tocca sta a riposo nella barra');
      await d.giu(1, 90, 300); assert.equal(await aRiposo(p), false); await p.waitForTimeout(60); assert.equal(await velocita(p), 0, 'appena appoggiato sta fermo');
      await d.muovi(1, 104, 300); await va(80); await d.muovi(1, 122, 290); await va(200); await d.muovi(1, 113, 290); await va(200); await d.muovi(1, 106, 290); await va(80);
      await d.muovi(1, 150, 300); await va(200); await d.muovi(1, 80, 300); await va(-200); // il centro ha seguito il pollice: inverte subito
      assert.equal((await stato(p)).lanci, a.lanci, 'muovendosi non graffia');
      await d.giu(2, ...grande); await quando(p, (n) => Peng.stato.lanci === n + 1, a.lanci); assert.equal(await velocita(p), -200, 'graffia di corsa');
      await libero(); await p.waitForTimeout(150); assert.equal((await stato(p)).lanci, a.lanci + 1, 'tenendo premuto non ripete'); await d.su(2);
      await p.evaluate(() => { Peng.stato.gatto.x = 300; }); await d.su(1); await va(0); assert.equal(await aRiposo(p), true); assert.equal((await stato(p)).lanci, a.lanci + 1, 'rilasciando non graffia');

      assert.equal(await p.locator('#bDifesa').isVisible(), false); await p.evaluate(() => Logica.raccogli(Peng.stato, 'scatto')); await p.locator('#bDifesa').waitFor(); const piccolo = await d.centro('#bDifesa');
      for (const verso of [1, -1]) {
        await quando(p, () => Peng.stato.gatto.ricarica === 0); const b = await stato(p);
        await d.giu(1, 90, 300); await d.muovi(1, 90 + verso * 12, 300); await d.giu(2, ...piccolo); await quando(p, ([x, w]) => (Peng.stato.gatto.x - x) * w > 100, [b.x, verso]); await d.su(2); await d.su(1);
      }
      assert.equal((await stato(p)).lanci, a.lanci + 1, 'la Difesa non graffia');
      await d.giu(1, viewport.width - 60, 200); await p.waitForTimeout(60); assert.equal(await aRiposo(p), true, 'la levetta sta solo a sinistra'); await d.su(1);
      await d.giu(1, 90, 300); await d.muovi(1, 140, 300); await va(200); await p.tap('#bPausa'); await quando(p, () => Peng.vista === 'pausa'); assert.equal(await aRiposo(p), true);
      await pannelloPronto(p); await p.tap('[data-f="chiudi"]'); await quando(p, () => Peng.vista === 'gioco'); await va(0);
    }));
  }

  test('tocco: vicino al bordo sinistro si riesce a correre anche verso il bordo', () => conPagina({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true }, async (p, ctx) => {
    await inGioco(p, true); const d = await dita(p, ctx);
    for (const x of [12, 20, 30]) { await d.giu(1, x, 750); await d.muovi(1, 2, 750); await quando(p, () => Peng.stato.gatto.vx === -200); await d.su(1); await p.evaluate(() => { Peng.stato.gatto.x = 440; }); }
  }));

  test('tocco: i pulsanti mostrano l’oggetto e la ricarica, e niente si sovrappone', () => conPagina({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true }, async (p) => {
    await inGioco(p, true); const nomi = () => p.evaluate(() => ['bGraffio', 'bDifesa'].map((id) => document.getElementById(id).ariaLabel));
    assert.equal((await nomi())[0], 'Graffio'); const vuoto = await p.evaluate(() => document.querySelector('#bGraffio canvas').toDataURL());
    await p.evaluate(() => { const s = Peng.stato; Logica.raccogli(s, 'doppio'); Logica.raccogli(s, 'soffio'); }); await p.locator('#bDifesa').waitFor();
    assert.deepEqual(await nomi(), ['Graffio: Doppio graffio', 'Difesa: Soffio']); assert.notEqual(await p.evaluate(() => document.querySelector('#bGraffio canvas').toDataURL()), vuoto);
    await p.evaluate(() => Object.assign(Peng.stato.gatto, { ricarica: 5, ricaricaPiena: 10 })); await quando(p, () => { const b = document.getElementById('bDifesa'), q = +b.style.getPropertyValue('--carica'); return b.classList.contains('scarica') && q >= 0.5 && q < 0.6; });
    await p.evaluate(() => { Peng.stato.invulnerabile = true; });
    for (const [width, height] of [[448, 998], [412, 915], [412, 780], [360, 640], [360, 740], [600, 960], [800, 1280], [998, 448], [915, 412], [740, 360], [915, 330], [640, 360], [1024, 768], [1280, 800]]) {
      await p.setViewportSize({ width, height }); await p.waitForTimeout(60); const dove = `${width}x${height}`, fianchi = width > height;
      await p.evaluate(() => Logica.raccogli(Peng.stato, 'erba')); await p.locator('.casella[data-c="tempo"]').waitFor();
      const r = await p.evaluate(() => ['#bGraffio', '#bDifesa', '#leva', '#tasti', '#stato', '.casella[data-c="tempo"]'].map((q) => { const b = document.querySelector(q).getBoundingClientRect(); return [q, b.left, b.top, b.right, b.bottom]; }));
      for (const [q, x, y, c, e] of r) assert.ok(x >= -0.5 && y >= -0.5 && c <= width + 0.5 && e <= height + 0.5, `${dove}: ${q} esce dallo schermo (${[x, y, c, e]})`);
      for (const x of r) for (const y of r) if (x[0] < y[0]) assert.ok(x[3] <= y[1] + 0.5 || y[3] <= x[1] + 0.5 || x[4] <= y[2] + 0.5 || y[4] <= x[2] + 0.5, `${dove}: ${x[0]} sopra ${y[0]}`);
      // Il campo sta tutto nello schermo, tranne un po' di pavimento, e ne riempie la larghezza o l'altezza.
      const v = await p.evaluate(() => ({ ...Peng.quadro, fianchi: document.getElementById('app').classList.contains('fianchi') })), px = v.w / width, q = { x: v.x / px, y: v.y / px, s: v.scala / px }, destro = q.x + 460 * q.s, basso = q.y + 609 * q.s;
      assert.equal(v.fianchi, fianchi, dove); assert.ok(q.x >= 0 && q.y >= 0 && destro <= width + 1 && basso <= height + 1, `${dove}: campo tagliato ${JSON.stringify(q)}`);
      assert.ok(fianchi ? basso > height - 3 || q.x < 171 : destro > width - 3 || basso > height - 285, `${dove}: spazio sprecato ${JSON.stringify(q)}`);
      // Comandi e scritte non coprono il campo; levetta e pulsanti stanno sopra la zona dove Android ascolta i gesti per cambiare app (32 pixel).
      for (const [id, x, y, c] of r) assert.ok(fianchi ? c <= q.x + 1 || x >= destro - 1 : y >= basso - 1, `${dove}: ${id} copre il campo`);
      for (const [id, x, y, c, e] of r.slice(0, 3)) assert.ok(height - e >= 35 && x >= 18 && width - c >= 11 && e - y >= 41, `${dove}: ${id} nella zona dei gesti, o piccolo (${[x, y, c, e]})`);
    }
  }));

  test('cattura: il conto si vede dal livello 23, si legge sempre per intero e negli ultimi dieci secondi si accende', () => conPagina({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true }, async (p) => {
    await inGioco(p, true); const vai = (n, resta) => p.evaluate(([l, r]) => { const s = Peng.stato; s.punti = 143250; s.invulnerabile = true; if (s.livello !== l) Logica.caricaLivello(s, l); s.fase = 'gioco'; if (r) s.cattura = r; }, [n, resta]);
    const conto = () => p.evaluate(() => { const c = document.getElementById('cattura'); return c.hidden ? null : [c.textContent, c.classList.contains('allarme')]; });
    await vai(21); await p.waitForTimeout(60); assert.equal(await conto(), null); await vai(22, 41.9); await quando(p, () => !document.getElementById('cattura').hidden); assert.deepEqual(await conto(), ['Cattura tra 42', false]);
    for (const [width, height] of [[412, 915], [360, 640], [320, 640], [915, 412], [740, 360], [800, 1280]]) for (const resta of [58.9, 8.9]) {
      await p.setViewportSize({ width, height }); await vai(22, resta); await p.waitForTimeout(70);
      const [c, b, h, vite, tasti] = await p.evaluate(() => ['#cattura', '#cattura b', '#nomeLivello', '#conto', '#tasti'].map((q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })), dove = `${width}x${height}, ${resta}`;
      assert.equal((await conto())[1], resta < 10, dove); assert.ok(b[2] <= c[2] + 1 && b[2] > b[0], `${dove}: numero tagliato`); for (const r of [h, vite, tasti]) assert.ok(c[2] <= r[0] + 1 || r[2] <= c[0] + 1 || c[3] <= r[1] + 6 || r[3] <= c[1] + 6, `${dove}: ${c} sopra ${r}`);
    }
    await p.evaluate(() => { Peng.stato.invulnerabile = false; Peng.stato.gatto.protetto = 9; Peng.stato.cattura = 0.05; }); await quando(p, () => Peng.stato.catturato && document.querySelector('#cattura b').textContent === '0'); await quando(p, () => Peng.stato.fase === 'pronti' && document.getElementById('cattura').hidden);
  }));

  test('tocco: girando il telefono i comandi passano ai fianchi e tornano sotto, e la partita continua', () => conPagina({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true }, async (p) => {
    await inGioco(p, true); await p.evaluate(() => { Logica.caricaLivello(Peng.stato, 6); Peng.stato.fase = 'gioco'; }); const ai = () => p.evaluate(() => document.getElementById('app').classList.contains('fianchi'));
    assert.equal(await ai(), false); await p.setViewportSize({ width: 915, height: 412 }); await p.waitForTimeout(80); assert.equal(await ai(), true); await p.tap('#bGraffio'); await quando(p, () => Peng.stato.lanci === 1);
    await p.setViewportSize({ width: 412, height: 915 }); await p.waitForTimeout(80); assert.equal(await ai(), false); assert.deepEqual(await p.evaluate(() => [Peng.vista, Peng.stato.livello]), ['gioco', 6]);
  }));

  test('computer: il campo è una colonna più alta possibile, e niente si sovrappone o esce', () => conPagina({}, async (p) => {
    await inGioco(p); await p.evaluate(() => { for (const o of ['tiragraffi', 'pancia', 'erba']) Logica.raccogli(Peng.stato, o); Peng.stato.vite = 4; });
    for (const [width, height] of [[1920, 1080], [1366, 768], [1366, 640], [1280, 800], [1024, 768], [800, 600], [620, 900], [480, 760]]) {
      await p.setViewportSize({ width, height }); await p.waitForTimeout(60); const dove = `${width}x${height}`;
      const r = await p.evaluate(() => ['#cornice', '#stato', '#caselle', '#tasti', '#legenda'].map((q) => { const b = document.querySelector(q).getBoundingClientRect(); return [q, b.left, b.top, b.right, b.bottom]; })), alto = r[0][4] - r[0][2], largo = r[0][3] - r[0][1];
      for (const [q, x, y, c, e] of r) assert.ok(x >= 0 && y >= 0 && c <= width && e <= height, `${dove}: ${q} esce dallo schermo (${[x, y, c, e]})`);
      for (const x of r) for (const y of r) if (x[0] < y[0]) assert.ok(x[3] <= y[1] + 0.5 || y[3] <= x[1] + 0.5 || x[4] <= y[2] + 0.5 || y[4] <= x[2] + 0.5, `${dove}: ${x[0]} sopra ${y[0]}`);
      assert.ok(Math.abs((largo - 12) / (alto - 12) - 460 / 638) < 0.01, `${dove}: campo deformato`); assert.ok(alto > height - (width >= 800 ? 30 : 210), `${dove}: campo alto ${alto}`);
    }
  }));

  test('tocco: la barra di Android che compare per poco non ridimensiona il gioco, una finestra davvero più piccola sì', () => conPagina({ viewport: { width: 448, height: 998 }, hasTouch: true, isMobile: true }, async (p, ctx) => {
    await inGioco(p, true); await p.evaluate(() => { Peng.stato.invulnerabile = true; }); const q = () => p.evaluate(() => JSON.stringify([Peng.quadro, document.getElementById('app').offsetHeight])), prima = await q(), va = (v) => quando(p, (n) => Math.round(Peng.stato.gatto.vx) === n, v), d = await dita(p, ctx);
    await p.setViewportSize({ width: 448, height: 930 }); await p.waitForTimeout(700); assert.equal(await q(), prima); await d.giu(1, 90, 800); await d.muovi(1, 130, 800); await va(200); await d.su(1);
    await p.setViewportSize({ width: 448, height: 998 }); await p.waitForTimeout(200); assert.equal(await q(), prima);
    await p.setViewportSize({ width: 448, height: 930 }); await p.waitForTimeout(4900); assert.notEqual(await q(), prima, 'se resta piccola si adatta');
    await p.setViewportSize({ width: 412, height: 740 }); await p.waitForTimeout(200); assert.equal(await p.evaluate(() => document.getElementById('app').offsetHeight), 740, 'un cambio grande vale subito');
  }));

  test('menu: impostazioni dal titolo e dalla pausa, e si torna da dove si era', () => conPagina({}, async (p) => {
    const visti = () => p.evaluate(() => ['bGioca', 'bNuova', 'bInstalla'].map((id) => !document.getElementById(id).hidden)), premi = async (q) => { await pannelloPronto(p); await p.click(q); };
    assert.deepEqual(await visti(), [true, false, false]); await p.click('#bImpostazioni'); assert.equal(await vista(p), 'impostazioni'); assert.equal(await p.evaluate(() => Suoni.volume()), 3);
    await premi('[data-f="volume"][data-v="1"]'); assert.deepEqual(await p.evaluate(() => [Suoni.volume(), localStorage.getItem('peng.volume'), document.activeElement.textContent, document.activeElement.getAttribute('aria-pressed')]), [1, '1', 'Basso', 'true']);
    await p.click('[data-f="indietro"]'); assert.equal(await vista(p), 'titolo'); await p.click('#bGioca');
    await p.evaluate(() => { const s = Peng.stato; Logica.caricaLivello(s, 4); s.fase = 'gioco'; s.invulnerabile = true; }); await p.keyboard.press('p'); await premi('[data-f="impostazioni"]'); await p.keyboard.press('Escape'); assert.equal(await vista(p), 'pausa');
    await premi('[data-f="menu"]'); assert.deepEqual([await vista(p), await p.textContent('#bGioca'), await visti()], ['titolo', 'Continua dal livello 5', [true, true, false]]);
    await p.click('#bGioca'); assert.deepEqual(await p.evaluate(() => [Peng.vista, Peng.stato.livello]), ['gioco', 4]);
    await p.keyboard.press('p'); await premi('[data-f="menu"]'); await p.click('#bNuova'); await premi('[data-f="nuova"]'); assert.deepEqual(await p.evaluate(() => [Peng.vista, Peng.stato.livello, Peng.stato.vite]), ['gioco', 0, 3]);
    await p.click('#bAudio'); assert.equal(await p.evaluate(() => Suoni.volume()), 0); await p.click('#bAudio'); assert.equal(await p.evaluate(() => Suoni.volume()), 1, 'torna al volume di prima');
  }));

  test('partita finita: si riparte dalla stanza in cui si è arrivati, da zero, o da capo; nella prima stanza basta un pulsante', () => conPagina({}, async (p) => {
    await p.click('#bGioca');
    const finisci = async (livello) => { await p.evaluate((l) => { const s = Peng.stato; Logica.caricaLivello(s, l); Object.assign(s, { punti: 4000, viteExtra: 1, vite: 0, fase: 'finita', tFase: 0, vitaCaduta: true }); s.gradi.gatto = 3; s.caselle.difesa = 'pancia'; }, livello); await quando(p, () => Peng.vista === 'finita'); await pannelloPronto(p); };
    const com = () => p.evaluate(() => { const s = Peng.stato; return [Peng.vista, s.livello, s.punti, s.viteExtra, s.vite, s.gradi.gatto, s.caselle.difesa, s.vitaCaduta, s.prova, s.tempoTotale < 1]; }), daZero = (l) => ['gioco', l, 0, 0, 3, 0, null, false, false, true];
    for (const [livello, da] of [[6, 6], [7, 6], [23, 22]]) { await finisci(livello); assert.equal(await p.textContent('#pannello .forte'), `Riparti dal livello ${da + 1}`); await p.click('#pannello .forte'); assert.deepEqual(await com(), daZero(da)); }
    await finisci(7); await p.click('text=Ricomincia da capo'); assert.deepEqual(await com(), daZero(0));
    await finisci(1); assert.equal(await p.locator('[data-f="nuova"]').count(), 1); await p.click('[data-f="nuova"]'); assert.deepEqual(await com(), daZero(0));
  }));

  for (const fase of ['finita', 'vittoria']) test(`partita ${fase}: si torna al menu principale con una partita nuova`, () => conPagina({}, async (p) => {
    await inGioco(p); await p.evaluate((f) => { const s = Peng.stato; Logica.caricaLivello(s, 6); s.gradi.gatto = 2; s.vite = 0; s.fase = f; }, fase); await quando(p, (f) => Peng.vista === f, fase === 'finita' ? fase : 'titolo');
    if (fase === 'finita') { await pannelloPronto(p); await p.click('[data-f="menu"]'); } else await p.waitForTimeout(450); assert.deepEqual(await p.evaluate(() => [Peng.vista, Peng.stato.vite, Peng.stato.livello, Peng.stato.gradi.gatto, Peng.avviata(), document.getElementById('bGioca').textContent]), fase === 'finita' ? ['titolo', 3, 6, 0, true, 'Continua dal livello 7'] : ['titolo', 3, 0, 0, false, 'Gioca']);
    await p.keyboard.press('Enter'); assert.equal(await vista(p), 'gioco'); await quando(p, () => Peng.stato.fase === 'gioco');
  }));

  test('ricominciare chiede conferma, dalla pausa e dal menu: annullando non cambia niente', () => conPagina({}, async (p) => {
    const ora = () => p.evaluate(() => { const s = Peng.stato; return [Peng.vista, s.livello, s.punti, s.vite]; }), premi = async (q) => { await pannelloPronto(p); await p.click(q); };
    await p.click('#bGioca'); await p.evaluate(() => { const s = Peng.stato; s.punti = 45300; Logica.caricaLivello(s, 11); s.vite = 2; s.fase = 'gioco'; s.invulnerabile = true; });
    await p.keyboard.press('p'); const inPausa = await ora(); await premi('[data-f="conferma"]'); assert.match(await p.textContent('#pannello'), /livello 12, [\d.]+ punti\. Il record resta/); assert.equal(await p.evaluate(() => document.activeElement.dataset.f), 'indietro', 'Invio annulla');
    await premi('[data-f="indietro"]'); assert.deepEqual(await ora(), inPausa); await premi('[data-f="conferma"]'); await p.keyboard.press('Escape'); assert.deepEqual(await ora(), inPausa);
    await premi('[data-f="menu"]'); const nelMenu = await ora(); assert.equal(nelMenu[1], 11); await p.click('#bNuova'); assert.equal(await vista(p), 'conferma'); await premi('[data-f="indietro"]'); assert.deepEqual(await ora(), nelMenu); assert.equal(await p.evaluate(() => document.activeElement.id), 'bNuova');
    await p.click('#bGioca'); await p.keyboard.press('p'); await premi('[data-f="conferma"]'); await premi('[data-f="nuova"]'); assert.deepEqual(await ora(), ['gioco', 0, 0, 3]);
  }));

  const nelFinale = (p) => p.evaluate(() => { const s = Peng.stato; s.punti = 5000; s.viteExtra = 0; Logica.caricaLivello(s, Logica.LIVELLI.length - 1); });
  test('finale: la rete lo prende, il pulsante lampeggia, si libera, scappa ed è libero', () => conPagina({ viewport: { width: 412, height: 870 }, hasTouch: true, isMobile: true }, async (p) => {
    await p.tap('#bGioca'); await nelFinale(p); await quando(p, () => Peng.stato.fase === 'avvista'); await quando(p, () => Peng.stato.fase === 'gioco'); const chiama = () => p.evaluate(() => document.getElementById('bDifesa').classList.contains('chiama')); assert.equal(await chiama(), false);
    await p.evaluate(() => { const r = Peng.stato.rete; r.vita = Logica.RETE.vita / 2 + 1; Logica.strappa(Peng.stato, r.x, 100, 1); }); await quando(p, () => document.getElementById('bDifesa').classList.contains('chiama'));
    const [x, y] = await p.evaluate(() => { const r = document.getElementById('bDifesa').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await p.touchscreen.tap(x, y); await quando(p, () => Peng.stato.rete.seconda); assert.equal(await chiama(), false);
    await p.evaluate(() => { const r = Peng.stato.rete; r.vita = 1; r.conto = 9; Logica.strappa(Peng.stato, r.x, 100, 1); }); await quando(p, () => Peng.stato.fase === 'libero'); assert.match(await p.evaluate(() => localStorage.getItem('peng.record')), /"finito":true/, 'salvato anche chiudendo adesso');
    const punti = await p.evaluate(() => Peng.cifra(Peng.stato.punti)), coda = () => p.evaluate(() => Peng.stato.coda.n), scena = () => p.evaluate(() => [document.getElementById('app').classList.contains('scena'), window.getComputedStyle(document.getElementById('bGraffio')).visibility]); await p.waitForTimeout(700); await p.touchscreen.tap(200, 200); assert.equal(await coda(), 0, 'i punti non si saltano per sbaglio'); assert.deepEqual(await scena(), [true, 'hidden']);
    const n = await p.evaluate(() => Logica.CODA.length); for (let i = 1; i < n; i++) { await quando(p, () => Peng.stato.coda.t > (Peng.stato.coda.n ? 0.45 : 2.1)); await p.touchscreen.tap(120 + i * 12, i % 2 ? 250 : 760); await quando(p, (k) => Peng.stato.coda.n === k, i); }
    await quando(p, () => Peng.stato.coda.t > 0.45); await p.touchscreen.tap(200, 300); await quando(p, () => Peng.vista === 'titolo'); assert.deepEqual([await p.textContent('#bGioca'), await p.textContent('#record'), (await scena())[0]], ['Gioca', `Record ${punti}, gioco finito`, false]);
  }));

  test('finale: finite le vite Peng viene portato via e si torna al menu, da dove si riparte dal 29', () => conPagina({}, async (p) => {
    await p.click('#bGioca'); await nelFinale(p); await p.evaluate(() => { Peng.stato.vite = 1; Peng.stato.avvistata = true; }); await quando(p, () => Peng.stato.fase === 'gioco'); await p.evaluate(() => { Peng.stato.rete.conto = 0; }); await quando(p, () => Peng.stato.fase === 'furgone');
    await p.waitForTimeout(900); await p.keyboard.press('Space'); await quando(p, () => Peng.vista === 'titolo'); assert.equal(await p.textContent('#bGioca'), 'Continua dal livello 29'); assert.match(await p.textContent('#record'), /5\.000, livello 31/);
    await p.waitForTimeout(450); await p.click('#bGioca'); assert.deepEqual(await p.evaluate(() => [Peng.stato.livello, Peng.stato.vite, Peng.stato.punti]), [28, 3, 0]);
  }));

  test('panico: dal menu si comincia, uscendo si torna alla partita normale e i record restano separati', () => conPagina({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true }, async (p) => {
    const premi = async (q) => { await pannelloPronto(p); await p.tap(q); }, partita = () => p.evaluate(() => [Peng.stato.livello, Peng.stato.punti, !!Peng.stato.panico]);
    await p.evaluate(() => { const s = Peng.stato; s.punti = 9000; Logica.caricaLivello(s, 11); }); await p.tap('#bGioca'); await p.waitForTimeout(60); await p.reload(); assert.equal(await p.textContent('#bGioca'), 'Continua dal livello 12');
    await p.tap('#bPanico'); assert.equal(await vista(p), 'panico'); await premi('[data-f="indietro"]'); assert.deepEqual([await vista(p), await partita()], ['titolo', [11, 9000, false]]);
    await p.tap('#bPanico'); await premi('[data-f="iniziaPanico"]'); assert.deepEqual(await partita(), [0, 0, true]); await quando(p, () => document.getElementById('nomeStanza').textContent === 'Gattastrofe');
    await p.evaluate(() => { const s = Peng.stato; s.fase = 'gioco'; s.invulnerabile = true; s.punti = 12000; s.livello = 7; }); await p.tap('#bPausa'); assert.match(await p.textContent('#pannello'), /Livello 8, Gattastrofe/);
    await premi('[data-f="conferma"][data-v="menu"]'); assert.match(await p.textContent('#pannello'), /Uscire da .+\?.*livello 8, 12\.000 punti/); await premi('[data-f="indietro"]'); assert.equal(await vista(p), 'pausa');
    await p.evaluate(() => { Peng.stato.invulnerabile = false; }); await premi('[data-f="conferma"]:not([data-v])'); await premi('[data-f="nuova"]'); assert.equal(await vista(p), 'panico'); await premi('[data-f="indietro"]'); assert.deepEqual([await vista(p), await partita()], ['pausa', [7, 12000, true]], 'finché non si sceglie la mossa la partita resta');
    await premi('[data-f="conferma"]:not([data-v])'); await premi('[data-f="nuova"]'); await premi('[data-f="iniziaPanico"][data-v="soffio"]'); assert.deepEqual([await partita(), await p.evaluate(() => Peng.stato.caselle.difesa)], [[0, 0, true], 'soffio'], 'ricominciando si resta in Gattastrofe e si sceglie di nuovo la mossa');
    await p.evaluate(() => { const s = Peng.stato; s.punti = 7000; s.vite = 0; s.fase = 'finita'; }); await quando(p, () => Peng.vista === 'finita'); assert.match(await p.textContent('.punteggio'), /7\.000 puntiRecord 12\.000, livello 8/); assert.equal(await p.locator('[data-f="nuova"]').count(), 1);
    await premi('[data-f="menu"]'); assert.deepEqual([await vista(p), await partita(), await p.textContent('#bGioca'), await p.textContent('#record')], ['titolo', [11, 9000, false], 'Continua dal livello 12', 'Record 9.000, livello 12Gattastrofe 12.000, livello 8']);
    await p.tap('#bPanico'); await premi('[data-f="iniziaPanico"]'); await p.waitForTimeout(60); await p.reload(); assert.deepEqual([await partita(), await p.textContent('#bGioca')], [[11, 9000, false], 'Continua dal livello 12'], 'chiudendo il gioco la partita normale non si perde');
  }));

  test('panico: si disegna in ogni stanza, con i gomitoli speciali, la barra e il risveglio', () => conPagina({}, async (p) => {
    await p.click('#bPanico'); await pannelloPronto(p); await p.click('[data-f="iniziaPanico"]');
    for (let n = 9; n < 100; n += 10) { await p.evaluate((l) => { const s = Peng.stato; s.invulnerabile = true; Logica.caricaLivello(s, Math.min(98, l)); s.fase = 'gioco'; s.panico.attesi = [['focus', 'forbici'], ['scatto', 'pancia', 'soffio']]; s.panico.barra = 11; s.colpi++; }, n); await p.waitForTimeout(120); await p.keyboard.press('Space'); }
    assert.equal(await p.evaluate(() => Peng.stato.livello), 98); await p.evaluate(() => { const s = Peng.stato; s.invulnerabile = false; s.gomitoli = [Logica.gomitolo('L', s.gatto.x, 560, 1)]; }); await quando(p, () => Peng.stato.fase === 'risveglio'); await quando(p, () => document.getElementById('app').dataset.stanza === '8'); await quando(p, () => Peng.vista === 'vittoria'); assert.match(await p.textContent('#pannello'), /Era solo un incubo!.*3 vite avanzate: \+15\.000 punti/);
  }));

  test('i segni dei graffi restano anche sui pannelli dietro alle piattaforme, e spariscono cambiando livello', () => conPagina({}, async (p) => {
    const r = await p.evaluate(() => {
      const c = document.createElement('canvas'); c.width = 460; c.height = 638; const k = c.getContext('2d', { willReadFrequently: true });
      const foto = (st) => { k.setTransform(1, 0, 0, 1, 0, 0); Disegno.scena(k, st, 1, 3, null, null); return k.getImageData(0, 0, 460, 638).data; };
      const diversi = (a, b, d) => { let n = 0; for (let y = d.y; y < d.y + d.h; y++) for (let x = d.x; x < d.x + d.w; x++) if (Math.abs(a[(y * 460 + x) * 4] - b[(y * 460 + x) * 4]) > 3) n++; return n; };
      return [5, 6, 7, 17, 20, 23, 26].map((n) => {
        const st = Logica.nuovaPartita(n - 1); Object.assign(st, { fase: 'gioco', gomitoli: [], oggetti: [], piattaforme: [] }); const d = Object.fromEntries(Object.entries(st.fondi[0].dentro).map(([q, v]) => [q, Math.round(v)])), prima = foto(st);
        st.segni.push({ id: 3, x: d.x + d.w / 2, y: 4 }); const dopo = foto(st); st.segni = []; return [n, diversi(prima, dopo, d) > d.h, diversi(prima, foto(st), d)];
      });
    });
    for (const [n, segnato, resti] of r) assert.deepEqual([segnato, resti], [true, 0], `livello ${n}`);
  }));

  test('panico: la stanza dopo, preparata a pezzi, è uguale a quella disegnata in una volta, e la vecchia sfuma', () => conPagina({}, async (p) => {
    const diversi = await p.evaluate(() => {
      const c = document.createElement('canvas'); c.width = 460; c.height = 638; const k = c.getContext('2d', { willReadFrequently: true });
      const foto = (st, t) => { Disegno.scena(k, st, 1, t, null, null); return k.getImageData(0, 20, 460, 400).data; }, diversi = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 32) n++; return n; }, r = []; // 32 su 255: lungo le giunture i bordi sfumati cambiano di poco
      for (let n = 9; n < 98; n += 10) {
        const st = Logica.nuovoPanico(1), alTermine = Logica.nuovoPanico(1); Logica.caricaLivello(st, n); st.fase = 'gioco'; for (let i = 0; i < 12; i++) foto(st, 1); const vecchia = foto(st, 1);
        st.livello++; st.segni = []; const subito = foto(st, 1), meta = foto(st, 1.4), dopo = foto(st, 3); Logica.caricaLivello(alTermine, n + 1); alTermine.fase = 'gioco'; r.push([n + 1, diversi(subito, vecchia), diversi(meta, vecchia) > 1000 && diversi(meta, dopo) > 1000, diversi(dopo, foto(alTermine, 3))]);
      }
      return r;
    });
    for (const [n, subito, meta, dopo] of diversi) assert.deepEqual([subito, meta, dopo], [0, true, 0], `dopo il livello ${n}`);
  }));

  test('menu di prova: +25 gomitoli conta i fotogrammi, e la riga sparisce cambiando partita', () => conPagina({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true }, async (p) => {
    const prova = async () => { await p.tap('#bPausa'); await pannelloPronto(p); await p.tap('[data-f="prova"]'); await pannelloPronto(p); await p.tap('[data-f="carico"]'); }, riga = () => p.textContent('#carico');
    await p.tap('#bPanico'); await pannelloPronto(p); await p.tap('[data-f="iniziaPanico"]'); await p.evaluate(() => { const s = Peng.stato; Logica.caricaLivello(s, 88); s.fase = 'gioco'; s.panico.attesi = []; });
    const intero = (id) => p.evaluate((q) => { const e = document.getElementById(q); return e.scrollWidth <= e.clientWidth; }, id); await quando(p, () => document.getElementById('nomeLivello').textContent === 'Livello 89'); assert.ok(await intero('nomeStanza'), 'il nome ci sta intero anche a 360');
    await prova(); await prova(); await quando(p, () => /fotogrammi al secondo/.test(document.getElementById('carico').textContent)); assert.match(await riga(), /^\d+ gomitoli, \d+ fotogrammi al secondo/); assert.ok(parseInt(await riga(), 10) >= 50);
    assert.deepEqual(await p.evaluate(() => [Peng.stato.prova, Peng.stato.invulnerabile, Peng.stato.gomitoli.every((g) => g.x >= g.r - 1 && g.x <= 461 - g.r)]), [true, true, true]);
    await p.evaluate(() => { Peng.stato = Logica.nuovaPartita(6); Peng.stato.fase = 'gioco'; }); await quando(p, () => document.getElementById('carico').hidden);
    await prova(); await quando(p, () => !document.getElementById('carico').hidden); assert.ok(await p.evaluate(() => Peng.stato.gomitoli.length >= 25));
  }));

  test('menu di prova: il computer gioca da solo, la partita non vale per il record e un tocco restituisce i comandi', () => conPagina({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true }, async (p) => {
    await p.tap('#bPanico'); await pannelloPronto(p); await p.tap('[data-f="iniziaPanico"]'); await p.evaluate(() => { Peng.stato.fase = 'gioco'; }); assert.equal(await p.evaluate(() => Peng.stato.prova), false);
    await p.tap('#bPausa'); await pannelloPronto(p); await p.tap('[data-f="prova"]'); await pannelloPronto(p); await p.tap('[data-f="computer"]'); assert.deepEqual(await p.evaluate(() => [Peng.stato.prova, Peng.vista, document.getElementById('spettatore').hidden]), [true, 'gioco', false]);
    await p.evaluate(() => { Peng.attesa = 0; }); await quando(p, () => Peng.stato.colpi >= 2);
    // continua anche in una partita nuova, che non vale nemmeno lei
    await p.evaluate(() => { Peng.stato = Logica.nuovaPartita(); Peng.stato.fase = 'gioco'; }); await quando(p, () => Peng.stato.lanci >= 1); assert.equal(await p.evaluate(() => Peng.stato.prova), true);
    await p.tap('#spettatore'); assert.deepEqual(await p.evaluate(() => [Peng.giocaIlComputer(), document.getElementById('spettatore').hidden]), [false, true]); await p.waitForTimeout(100);
    const x = () => p.evaluate(() => [Peng.stato.gatto.x, Peng.stato.lanci]), fermo = await x(); await p.waitForTimeout(400); assert.deepEqual(await x(), fermo);
  }));

  test('uscendo dalla pausa si riparte dopo 3 secondi, con tutto fermo e in vista', () => conPagina({}, async (p) => {
    await inGioco(p); await p.evaluate(() => { Peng.stato.invulnerabile = true; }); const dove = () => p.evaluate(() => [Peng.stato.tempoTotale, Peng.stato.graffi.length, Peng.vista, Peng.attesa > 0]);
    await p.keyboard.press('KeyP'); await pannelloPronto(p); const [fermo] = await dove(); await p.click('[data-f="chiudi"]'); assert.ok(await p.evaluate(() => Peng.attesa > 2.5)); await p.waitForTimeout(700); await p.keyboard.press('Space'); await p.waitForTimeout(100);
    assert.deepEqual(await dove(), [fermo, 0, 'gioco', true]); assert.ok(await p.evaluate(() => document.getElementById('velo').hidden));
    await p.keyboard.press('KeyP'); assert.equal(await vista(p), 'pausa', 'si può rimettere in pausa'); await pannelloPronto(p); await p.click('[data-f="chiudi"]'); assert.ok(await p.evaluate(() => Peng.attesa > 2.5), 'e il conto riparte da capo');
    await p.evaluate(() => { Peng.attesa = 0.2; }); await quando(p, () => Peng.stato.tempoTotale > 0 && Peng.attesa <= 0); await p.waitForTimeout(150); const [dopo, graffi] = await dove(); assert.ok(dopo > fermo); assert.equal(graffi, 0, 'il graffio premuto durante il conto non parte');
    await p.keyboard.press('KeyP'); await pannelloPronto(p); await p.evaluate(() => { Peng.stato.fase = 'pronti'; Peng.stato.tFase = 0; }); await p.click('[data-f="chiudi"]'); assert.equal(await p.evaluate(() => Peng.attesa), 0, 'prima del via basta «Pronti…»');
  }));

  test('partita interrotta: dal menu e riaprendo il gioco il livello ricomincia dall’inizio; la pausa invece riprende da dove si era', () => conPagina({}, async (p) => {
    const ora = () => p.evaluate(() => { const s = Peng.stato; return [s.livello, s.punti, s.vite, s.gradi.gatto, s.piattaforme.length, s.gatto.x]; }), avanti = () => p.evaluate(() => { const s = Peng.stato; s.piattaforme.length = 3; s.gatto.x = 77; Logica.guadagna(s, 500); s.gomitoli.forEach((g) => { g.y = 60; g.vy = 0; }); });
    await p.click('#bGioca'); await p.evaluate(() => { const s = Peng.stato; s.gradi.gatto = 1; s.punti = 3000; s.gomitoli = []; s.fase = 'gioco'; s.intatto = false; s.tempoLivello = 99; Logica.caricaLivello(s, 5); s.fase = 'gioco'; s.gomitoli = []; });
    await quando(p, () => Peng.vista === 'scelta'); const punti = await p.evaluate(() => Peng.stato.punti);
    await p.reload(); assert.equal(await p.textContent('#bGioca'), 'Continua dal livello 7'); assert.equal(await p.isVisible('#bNuova'), true); await p.click('#bGioca'); await quando(p, () => Peng.vista === 'scelta'); await pannelloPronto(p); await p.click('[data-v="gatto"]');
    const inizio = [6, punti, 3, 2, 30, 230]; assert.deepEqual(await ora(), inizio); await quando(p, () => Peng.stato.fase === 'gioco');
    await avanti(); await p.keyboard.press('p'); await pannelloPronto(p); await p.click('[data-f="chiudi"]'); assert.deepEqual(await ora(), [6, punti + 500, 3, 2, 3, 77]);
    await p.keyboard.press('p'); await pannelloPronto(p); await p.click('[data-f="menu"]'); assert.equal(await p.textContent('#bGioca'), 'Continua dal livello 7'); await p.click('#bGioca'); assert.deepEqual(await ora(), inizio); await quando(p, () => Peng.stato.fase === 'gioco');
    await avanti(); await p.waitForTimeout(60); await p.reload(); assert.deepEqual(await ora(), inizio); assert.equal(await vista(p), 'titolo');
    await p.click('#bNuova'); await pannelloPronto(p); await p.click('[data-f="nuova"]'); await p.waitForTimeout(60); await p.reload(); assert.equal(await p.textContent('#bGioca'), 'Gioca'); assert.equal(await p.isVisible('#bNuova'), false);
  }));

  for (const tocco of [false, true]) test(`come si gioca, ${tocco ? 'tocco' : 'tastiera'}: scorre da sola, si sfoglia, sta nello schermo e non tocca la partita`, () => conPagina(tocco ? { viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true } : {}, async (p) => {
    const quale = () => p.evaluate(() => document.querySelector('.passi span').getAttribute('aria-label')), titolo = () => p.textContent('.spiega h3');
    await p.evaluate(() => { window.suoni = 0; const vero = Suoni.suona; Suoni.suona = (e) => { window.suoni++; return vero(e); }; });
    const partita = () => p.evaluate(() => JSON.stringify([Peng.stato.tappa, Peng.stato.lanci, Peng.stato.punti, localStorage.getItem('peng.partita'), localStorage.getItem('peng.record')])), prima = await partita();
    const colori = () => p.evaluate(() => { const t = document.getElementById('schermo'); return new Set(t.getContext('2d').getImageData(0, 0, t.width, t.height).data).size; });
    // la prima pagina racconta chi è Peng, senza comandi da premere; poi vengono le lezioni
    await p.click('#bGuida'); assert.equal(await vista(p), 'guida'); assert.equal(await quale(), '1 di 7'); assert.equal(await titolo(), 'Questo è Peng'); assert.match(await p.textContent('.spiega p'), /libertà/); assert.equal(await p.isVisible('.mani'), false); await quando(p, () => document.getElementById('schermo').width > 300); assert.ok(await colori() > 50, 'si vede il disegno');
    await pannelloPronto(p); await p.click('[data-f="lezione"][data-v="1"]'); assert.equal(await quale(), '2 di 7'); assert.equal(await p.isVisible('.mani'), true); assert.equal(await titolo(), 'Muoviti'); assert.equal((await p.textContent('.spiega p')).includes('pollice'), tocco); assert.equal(await p.locator('.mani kbd').count(), tocco ? 0 : 4);
    await p.waitForTimeout(60); assert.ok(await colori() > 50, 'si vede la scena');
    await quando(p, () => document.querySelector('.passi span').getAttribute('aria-label') === '3 di 7'); await quando(p, () => document.querySelector('.mani [data-b="fuoco"]').classList.contains('acceso')); // da sola
    await p.click('[data-f="lezione"][data-v="-1"]'); assert.equal(await quale(), '2 di 7'); for (const q of ['1 di 7', '7 di 7']) { await p.click('[data-f="lezione"][data-v="-1"]'); assert.equal(await quale(), q); } await quando(p, () => document.querySelector('.passi span').getAttribute('aria-label') === '1 di 7');
    for (const [width, height] of tocco ? [[412, 915], [360, 640], [915, 412], [740, 360]] : [[1280, 800], [1024, 600], [480, 760]]) { await p.setViewportSize({ width, height }); await p.waitForTimeout(80); const r = await p.evaluate(() => { const q = document.getElementById('pannello'), b = q.querySelector('.forte').getBoundingClientRect(); return [q.scrollHeight - q.clientHeight, q.scrollWidth - q.clientWidth, b.bottom <= innerHeight]; }); assert.deepEqual(r, [0, 0, true], `${width}x${height}`); }
    assert.equal(await p.evaluate(() => window.suoni), 0); await p.click('[data-f="esci"]'); assert.equal(await vista(p), 'titolo'); assert.equal(await partita(), prima);
    await p.click('#bGuida'); await p.keyboard.press('Escape'); assert.equal(await vista(p), 'titolo'); await p.click('#bGioca'); await quando(p, () => Peng.stato.fase === 'gioco');
  }));

  test('browser meno recenti: senza rettangoli arrotondati e senza dvh il gioco parte e la guida ha una misura', () => conPagina({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3, prima: () => { delete CanvasRenderingContext2D.prototype.roundRect; } }, async (p) => {
    const vecchio = require('node:fs').readFileSync(require('node:path').join(__dirname, '../css/stile.css'), 'utf8').replaceAll('dvh', 'boh'); await p.evaluate(() => { document.querySelector('link[rel=stylesheet]').disabled = true; }); await p.addStyleTag({ content: vecchio });
    assert.equal(await p.evaluate(() => CanvasRenderingContext2D.prototype.roundRect.name), 'arrotondato');
    await p.click('#bGuida'); await p.waitForTimeout(400); const w = await p.evaluate(() => document.getElementById('schermo').clientWidth); assert.ok(w > 200 && w <= 390, String(w));
    await p.keyboard.press('Escape'); await p.click('#bGioca'); await quando(p, () => Peng.stato.fase === 'gioco');
  }));

  test('la fotocamera in alto o di lato non copre campo, scritte e pulsanti', () => conPagina({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true }, async (p) => {
    const cdp = await p.context().newCDPSession(p), dove = (id) => p.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { sx: r.left, su: r.top, dx: r.right, giu: r.bottom }; }, id);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 59, bottom: 34 } }); await p.setViewportSize({ width: 393, height: 851 }); assert.ok((await dove('#titolo h1')).su >= 59); await p.click('#bGioca');
    assert.ok(await p.evaluate(() => Peng.quadro.y / Peng.quadro.w * innerWidth) >= 58.5, 'il soffitto sta sotto la fotocamera'); assert.ok((await dove('#bGraffio')).giu < 851 - 34);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { left: 59, right: 59, bottom: 21 } }); await p.setViewportSize({ width: 852, height: 393 }); await p.evaluate(() => Logica.raccogli(Peng.stato, 'erba')); await p.waitForTimeout(120);
    const stato = await dove('#stato'), pausa = await dove('#bPausa'), tempo = await dove('.casella[data-c="tempo"]'), campoX = await p.evaluate(() => Peng.quadro.x / Peng.quadro.w * innerWidth); assert.ok(stato.sx >= 59 && stato.dx <= campoX); assert.ok(pausa.dx <= 793 && tempo.dx <= pausa.sx);
  }));

  test('persa l’ultima vita, uscire dalla pausa mentre il gatto cade chiude la partita: il record da battere è quello nuovo', () => conPagina({}, async (p) => {
    await p.click('#bGioca'); await p.evaluate(() => { const S = Peng.stato; Object.assign(S, { fase: 'gioco', punti: 5000, vite: 1 }); S.gomitoli = [Logica.gomitolo('M', S.gatto.x, 570, 1)]; }); await quando(p, () => Peng.stato.fase === 'colpito');
    await p.keyboard.press('KeyP'); await p.waitForTimeout(450); await p.click('[data-f="menu"]');
    assert.deepEqual(await p.evaluate(() => { const S = Peng.stato, prima = [S.punti, S.vite, document.getElementById('record').textContent]; S.punti = 1500; const poco = Peng.eRecord(); S.punti = 5001; return [...prima, poco, Peng.eRecord()]; }), [0, 3, 'Record 5.000, livello 1', false, true]);
  }));

  test('partita salvata rovinata: si comincia da capo senza errori', async () => {
    for (const d of ['{rotto', '[]', '{"livello":50,"vite":3}', '{"livello":3,"vite":0}']) await conPagina({ prima: (x) => localStorage.setItem('peng.partita', x), dati: d }, async (p) => { assert.equal(await p.textContent('#bGioca'), 'Gioca'); await p.click('#bGioca'); await quando(p, () => Peng.stato.fase === 'gioco'); });
  });

  // Partita vera, senza invulnerabilità né oggetti a comando: è l'unica che vale per il record.
  const partita = (p, punti, livello, fase) => p.evaluate(([n, l, f]) => { const s = Peng.stato; Logica.caricaLivello(s, l); Logica.guadagna(s, n - s.punti); if (f) { s.vite = 0; s.fase = f; } }, [punti, livello, fase]);
  const primato = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('peng.record')));

  test('record: si vede nel menu, si salva a fine partita e si batte solo con più punti', () => conPagina({}, async (p) => {
    assert.equal(await p.isVisible('#record'), false);
    await p.click('#bGioca'); await partita(p, 12450, 4, 'finita'); await quando(p, () => Peng.vista === 'finita');
    assert.equal(await p.textContent('.punteggio'), '12.450 puntiNuovo record!'); assert.equal(await p.textContent('#punti'), '12.450'); assert.deepEqual(await primato(p), { punti: 12450, livello: 5, finito: false });
    await pannelloPronto(p); await p.click('[data-f="nuova"]'); await partita(p, 900, 1, 'finita'); await quando(p, () => Peng.vista === 'finita');
    assert.equal(await p.textContent('.punteggio'), '900 puntiRecord 12.450, livello 5'); assert.equal((await primato(p)).punti, 12450);
    await pannelloPronto(p); await p.click('[data-f="menu"]'); assert.equal(await p.textContent('#record'), 'Record 12.450, livello 5'); await p.reload(); assert.equal(await p.textContent('#record'), 'Record 12.450, livello 5');
    await p.click('#bGioca'); await partita(p, 170000, 25, 'vittoria'); await quando(p, () => Peng.vista === 'titolo'); assert.equal(await p.textContent('#record'), 'Record 170.000, gioco finito');
  }));

  test('record: basta la pausa per salvarlo, così chiudere il gioco non lo fa perdere', () => conPagina({}, async (p) => {
    await p.click('#bGioca'); await partita(p, 3000, 2); await p.keyboard.press('p'); assert.match(await p.textContent('#pannello'), /Prossima vita a 25\.000 punti/);
    await p.reload(); assert.equal(await p.textContent('#record'), 'Record 3.000, livello 3');
  }));

  test('record: le partite aiutate dal menu di prova non contano, quella dopo sì', () => conPagina({}, async (p) => {
    const chiudiCon = async (q) => { await partita(p, 5000, 3, 'finita'); await quando(p, () => Peng.vista === 'finita'); assert.match(await p.textContent('.punteggio'), q); await pannelloPronto(p); await p.click('[data-f="nuova"]'); };
    await p.click('#bGioca'); await p.evaluate(() => { Peng.stato.fase = 'gioco'; }); await p.keyboard.press('1'); await chiudiCon(/non vale per il record/); assert.equal(await primato(p), null);
    for (const a of ['xl', 'livello', 'cade']) { await p.evaluate(() => { Peng.stato.fase = 'gioco'; }); await p.keyboard.press('t'); await pannelloPronto(p); await p.locator(`[data-f="${a}"]`).first().click(); if (a === 'cade') await p.click('.forte[data-f="chiudi"]'); await chiudiCon(/non vale per il record/); }
    assert.equal(await primato(p), null); await p.evaluate(() => { Peng.stato.fase = 'gioco'; }); await p.keyboard.press('t'); await p.keyboard.press('Escape'); await chiudiCon(/Nuovo record!/); // solo guardare il menu non conta
  }));

  test('record: senza memoria o con dati rovinati si gioca lo stesso', async () => {
    for (const prima of [() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('no'); } }), () => localStorage.setItem('peng.record', '{rotto')]) await conPagina({ prima }, async (p) => {
      if (await vista(p) === 'guida') { await pannelloPronto(p); await p.click('[data-f="esci"]'); } // senza memoria le istruzioni si aprono ogni volta
      assert.equal(await p.isVisible('#record'), false); await p.click('#bGioca'); await partita(p, 700, 0, 'finita'); await quando(p, () => Peng.vista === 'finita');
      assert.match(await p.textContent('.punteggio'), /Nuovo record!/); await pannelloPronto(p); await p.click('[data-f="menu"]'); assert.equal(await p.textContent('#record'), 'Record 700, livello 1');
    });
  });

  test('audio: chi l’aveva spento con la versione vecchia lo ritrova spento', () => conPagina({ prima: () => localStorage.setItem('peng.muto', '1') }, async (p) => {
    assert.equal(await p.evaluate(() => Suoni.eMuto()), true); await p.click('#bGioca'); await p.click('#bAudio'); assert.equal(await p.evaluate(() => Suoni.volume()), 3);
  }));

  test('primo avvio: le istruzioni si aprono da sole finché non le si chiude, e chi ha già giocato non le vede', () => conPagina({ nuovo: true, hasTouch: true, isMobile: true, viewport: { width: 412, height: 915 } }, async (p) => {
    const pagina = () => p.textContent('.spiega h3'); assert.deepEqual([await vista(p), await pagina()], ['guida', 'Questo è Peng']); await p.reload(); assert.equal(await vista(p), 'guida', 'chi ricarica senza chiuderle le ritrova');
    await pannelloPronto(p); await p.tap('[data-f="esci"]'); assert.deepEqual([await vista(p), await p.evaluate(() => document.activeElement.id)], ['titolo', 'bGioca']); await p.reload(); assert.equal(await vista(p), 'titolo');
    await p.tap('#bGuida'); await pannelloPronto(p); await p.tap('[data-f="esci"]'); assert.equal(await p.evaluate(() => document.activeElement.id), 'bGuida'); await p.tap('#bGioca'); await quando(p, () => Peng.stato.fase === 'gioco');
    // una partita o un record di una versione vecchia, che non sapeva delle istruzioni lette
    for (const [chiave, valore] of [['record', '{"punti":4000,"livello":3,"finito":false}'], ['recordPanico', '{"punti":4000,"livello":3,"finito":false}'], ['partita', await p.evaluate(() => JSON.stringify(Logica.nuovaPartita(4).tappa))]]) {
      await p.evaluate(([k, v]) => { Peng.vista = 'prova'; localStorage.clear(); localStorage.setItem('peng.' + k, v); }, [chiave, valore]); await p.reload(); assert.equal(await vista(p), 'titolo', chiave);
    }
  }));

  // Ricomincia da una pagina che trova già questi dati nella memoria.
  async function conMemoria(p, dati) { await p.evaluate((d) => { Peng.vista = 'prova'; localStorage.clear(); for (const [k, v] of Object.entries(d)) localStorage.setItem('peng.' + k, JSON.stringify(v)); }, dati); await p.reload(); }
  const mappa = (p) => p.evaluate(() => { const q = (s) => document.querySelector(s); return { aperte: [...document.querySelectorAll('.luogo:not(.chiusa)')].map((b) => +b.dataset.v), scelta: +q('.luogo[aria-pressed="true"]').dataset.v, nome: q('.zona h3').textContent, testo: q('.zona p').textContent, avviso: q('.avviso').textContent, parti: !q('[data-f="parti"]').disabled }; });
  async function apriMappa(p) { await p.click('#bMappa'); assert.equal(await vista(p), 'mappa'); await pannelloPronto(p); }

  const PUBBLICO = () => { const vera = String.prototype.endsWith; String.prototype.endsWith = function (x) { return x === '.github.io' || vera.call(this, x); }; }; // la pagina crede di essere sul sito

  test('mappa: la prima volta si apre solo il soggiorno; ogni zona si tocca nel suo posto', () => conPagina({ viewport: { width: 412, height: 870 }, hasTouch: true, isMobile: true }, async (p) => {
    await apriMappa(p); assert.deepEqual(await mappa(p), { aperte: [0], scelta: 0, nome: 'Soggiorno', testo: 'Livelli 1 e 2. Partita nuova, da zero punti.', avviso: '', parti: true });
    const sbagliate = await p.evaluate(() => { const l = [...document.querySelectorAll('.luogo')]; return l.length === Logica.STANZE.length - 1 && l.filter((b) => { const r = b.getBoundingClientRect(); return Math.min(r.width, r.height) < 44 || !b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }).map((b) => b.getAttribute('aria-label')); }); assert.deepEqual(sbagliate, []);
    await p.tap('.luogo[data-v="14"]'); const m = await mappa(p); assert.deepEqual([m.scelta, m.nome, m.testo, m.parti], [14, '???', 'Si apre arrivando al livello 29.', false]);
    assert.ok(await p.evaluate(() => { const t = document.getElementById('carta'), d = t.getContext('2d').getImageData(0, 0, t.width, t.height).data; return t.width > 300 && new Set(d).size > 200; }), 'è disegnata');
    await p.tap('.luogo[data-v="0"]'); await p.tap('[data-f="parti"]'); assert.deepEqual(await p.evaluate(() => [Peng.vista, Peng.stato.livello, Peng.stato.prova]), ['gioco', 0, false]);
  }));

  test('mappa: si riparte da una zona raggiunta, avvisando se si perde la partita in corso', () => conPagina({}, async (p) => {
    await conMemoria(p, { record: { punti: 31450, livello: 12, finito: false }, partita: { livello: 7, vite: 2, gradi: { gatto: 3 }, caselle: {}, scelta: true, conti: { punti: 14350 } } }); await apriMappa(p); let m = await mappa(p); assert.deepEqual([m.aperte, m.scelta, m.avviso], [[0, 1, 2, 3, 4, 5], 4, 'Perdi la partita in corso: livello 9, 14.350 punti.'], 'il record dice fin dove si era arrivati');
    await p.keyboard.press('Escape'); assert.deepEqual([await vista(p), await p.evaluate(() => [Peng.stato.punti, document.activeElement.id])], ['titolo', [14350, 'bMappa']], 'uscendo non cambia niente');
    await apriMappa(p); await p.keyboard.press('Enter'); assert.equal(await vista(p), 'mappa', 'Invio sceglie la zona, non fa partire'); await p.click('.luogo[data-v="2"]'); m = await mappa(p); assert.deepEqual([m.nome, m.testo], ['Solaio', 'Livelli 5 e 6. Partita nuova, da zero punti.']);
    await p.click('[data-f="parti"]'); const ora = () => p.evaluate(() => [Peng.vista, Peng.stato.livello, Peng.stato.vite, Peng.stato.punti, Peng.stato.gradi.gatto, Peng.stato.prova]); assert.deepEqual(await ora(), ['gioco', 4, 3, 0, 0, false]); await quando(p, () => JSON.parse(localStorage.getItem('peng.partita')).livello === 4);
    await p.reload(); assert.equal(await p.textContent('#bGioca'), 'Continua dal livello 5'); await apriMappa(p); m = await mappa(p); assert.deepEqual([m.aperte.length, m.scelta, m.avviso], [6, 2, ''], 'le zone restano aperte');
  }));

  test('mappa: si ricorda il livello più avanti, ma non con il menu di prova; finito tutto, vale anche per i livelli che verranno', () => conPagina({}, async (p) => {
    const arrivo = () => p.evaluate(() => [Peng.arrivo(), localStorage.getItem('peng.arrivo')]), vai = (n, prova) => p.evaluate(([l, si]) => { const s = Peng.stato; s.prova = si; Logica.caricaLivello(s, l); s.fase = 'gioco'; s.gomitoli = []; }, [n, prova]), finito = async (v) => { await quando(p, (q) => Peng.vista === q, v); return arrivo(); };
    await p.click('#bGioca'); assert.deepEqual(await arrivo(), [0, null]); await vai(20, true); assert.deepEqual(await finito('scelta'), [0, null]);
    await p.evaluate(() => { Peng.stato.prova = false; }); await pannelloPronto(p); await p.click('[data-v="gatto"]'); await quando(p, () => Peng.stato.livello === 21 && Peng.arrivo() === 21); await vai(21, false); assert.deepEqual(await finito('scelta'), [22, '22']);
    await pannelloPronto(p); await p.click('[data-v="gatto"]'); await vai(await p.evaluate(() => Logica.LIVELLI.length - 1), false); const ultimo = await p.evaluate(() => { Object.assign(Peng.stato.rete, { seconda: true, vita: 0 }); return Logica.LIVELLI.length; }); await quando(p, () => Peng.stato.fase === 'libero'); assert.deepEqual(await arrivo(), [ultimo, String(ultimo)]);
    await p.evaluate(() => { Object.assign(Peng.stato.coda, { n: Logica.CODA.length - 1, t: 1 }); }); await p.keyboard.press('Space'); await quando(p, () => Peng.vista === 'titolo'); await p.evaluate(() => { Logica.caricaLivello(Peng.stato, Logica.LIVELLI.length - 1); }); await apriMappa(p); assert.deepEqual(await p.evaluate(() => [Peng.vista, document.querySelector('.zona h3').textContent]), ['mappa', 'Parco'], 'il finale non è sulla mappa: il gatto sta nella stanza prima'); await p.keyboard.press('Escape');
    await conMemoria(p, { record: { punti: 99, livello: 26, finito: true } }); assert.equal(await p.evaluate(() => Peng.arrivo()), 26, 'chi ha finito il gioco quando i livelli erano 26 parte dal 27');
    await apriMappa(p); assert.ok((await mappa(p)).aperte.includes(13));
  }));

  test('mappa: il pulsante di prova apre tutto, e da lì la partita non vale; sul sito pubblico non c’è', async () => {
    await conPagina({}, async (p) => {
      await apriMappa(p); await p.click('.tutte'); assert.equal((await mappa(p)).aperte.length, 15); await p.click('.luogo[data-v="10"]'); await p.click('[data-f="parti"]'); await quando(p, () => Peng.stato.fase === 'parte');
      assert.deepEqual(await p.evaluate(() => [Peng.stato.livello, Peng.stato.prova, Peng.arrivo()]), [20, true, 0]); await p.reload(); assert.equal(await p.evaluate(() => Peng.arrivo()), 0, 'nemmeno riaprendo');
    });
    await conPagina({ prima: PUBBLICO }, async (p) => { await apriMappa(p); assert.equal(await p.locator('.tutte').count(), 0); });
  });

  test('storia: titolo della parte, ripresa dopo il livello 10 e seconda parte', () => conPagina({}, async (p) => {
    const fase = () => p.evaluate(() => Peng.stato.fase); await p.click('#bGioca'); await quando(p, () => Peng.stato.fase === 'parte'); await p.waitForTimeout(900); await p.keyboard.press('Space'); await quando(p, () => Peng.stato.fase !== 'parte'); assert.equal(await p.evaluate(() => Peng.stato.lanci), 0);
    await p.evaluate(() => { const s = Peng.stato; Logica.caricaLivello(s, 9); s.fase = 'gioco'; s.gomitoli = []; }); await quando(p, () => Peng.stato.fase === 'ripresa');
    await p.keyboard.press('KeyP'); assert.equal(await vista(p), 'pausa'); await pannelloPronto(p); await p.click('[data-f="chiudi"]'); assert.deepEqual([await fase(), await p.evaluate(() => Peng.attesa)], ['ripresa', 0]);
    await quando(p, () => Peng.stato.inCasa); await quando(p, () => document.getElementById('nomeStanza').textContent === 'Cucina'); await quando(p, () => Peng.vista === 'scelta'); await pannelloPronto(p); await p.click('[data-v="gatto"]');
    await quando(p, () => Peng.stato.livello === 10 && Peng.stato.fase === 'parte' && Peng.stato.parte === 1); await quando(p, () => Peng.stato.fase === 'gioco');
  }));

  test('caricamento: se lo schermo cambia misura mentre arrivano i file non succede niente, e poi il gioco si adatta', () => conPagina({ prima: () => document.addEventListener('load', (e) => { if (e.target.tagName === 'SCRIPT') window.dispatchEvent(new Event('resize')); }, true) }, async (p) => {
    await p.setViewportSize({ width: 700, height: 500 }); await quando(p, () => document.getElementById('app').style.width === '700px');
  }));

  test('primo avvio: da tastiera Invio chiude le istruzioni, e tenuto premuto non fa partire il gioco', () => conPagina({ nuovo: true }, async (p) => {
    const bordo = () => p.evaluate(() => window.getComputedStyle(document.activeElement).outlineStyle); assert.equal(await vista(p), 'guida'); await pannelloPronto(p); assert.equal(await bordo(), 'none'); await p.keyboard.press('ArrowRight'); assert.equal(await bordo(), 'solid'); await p.keyboard.press('ArrowLeft'); await p.keyboard.down('Enter'); await p.keyboard.down('Enter'); await p.keyboard.up('Enter'); await p.waitForTimeout(60); assert.equal(await vista(p), 'titolo'); await p.keyboard.press('Enter'); assert.equal(await vista(p), 'gioco');
  }));

  test('menu principale: gioca il computer, in silenzio e senza toccare la partita; con un pannello aperto si ferma', () => conPagina({ hasTouch: true, isMobile: true, viewport: { width: 412, height: 915 } }, async (p) => {
    await p.evaluate(() => { window.suoni = 0; const vero = Suoni.suona; Suoni.suona = (e) => { window.suoni++; return vero(e); }; });
    const partita = () => p.evaluate(() => JSON.stringify([Peng.stato.tappa, Peng.stato.lanci, Peng.stato.punti, localStorage.getItem('peng.partita'), localStorage.getItem('peng.record')])), prima = await partita();
    const foto = () => p.evaluate(() => { const t = document.getElementById('manifesto'), d = t.getContext('2d').getImageData(0, 0, t.width, t.height).data; let h = 7; for (let i = 0; i < d.length; i += 52) h = (h * 31 + d[i]) | 0; return h; });
    const a = await foto(); await p.waitForTimeout(2500); assert.notEqual(await foto(), a); assert.deepEqual([await partita(), await p.evaluate(() => window.suoni)], [prima, 0]);
    await p.tap('#bImpostazioni'); await p.waitForTimeout(80); const b = await foto(); await p.waitForTimeout(300); assert.equal(await foto(), b); await p.waitForTimeout(200); await p.click('[data-f="indietro"]'); await p.waitForTimeout(200); assert.notEqual(await foto(), b);
    await p.tap('#bGioca'); await quando(p, () => Peng.stato.fase === 'gioco'); assert.deepEqual(await p.evaluate(() => [Peng.stato.livello, Peng.stato.gomitoli.length, Peng.stato.vite]), [0, 1, 3]);
  }));

  test('menu principale: in verticale il campo sta sopra i pulsanti', () => conPagina({ hasTouch: true, isMobile: true, viewport: { width: 412, height: 915 } }, async (p) => {
    // Dove finisce il campo si legge da quello che la pagina chiede di disegnare.
    await p.evaluate(() => { const vera = Disegno.scena; Disegno.scena = (c, st, k, t, fx, q) => { window.quadro = { x: q.x / q.w, y: q.y / q.h, giu: (q.y + 638 * k) / q.h, destra: (q.x + 460 * k) / q.w }; return vera(c, st, k, t, fx, q); }; });
    for (const [width, height] of [[448, 998], [412, 915], [360, 640], [320, 568], [800, 1280]]) for (const tutti of [false, true]) {
      await p.setViewportSize({ width, height }); await p.evaluate((t) => { for (const id of ['bNuova', 'bInstalla', 'record']) document.getElementById(id).hidden = !t; }, tutti); await p.waitForTimeout(120);
      const [q, su] = await p.evaluate(() => [window.quadro, [...document.querySelectorAll('#titolo p, #titolo .menu')].find((e) => e.offsetHeight).getBoundingClientRect().top / innerHeight]), dove = `${width}x${height}${tutti ? ' con tutti i pulsanti' : ''}`;
      assert.ok(q.x >= -0.01 && q.destra <= 1.01 && q.y >= -0.01 && q.giu <= su + 0.005 && q.giu - q.y > 0.3, `${dove}: ${JSON.stringify(q)}, scritte da ${su}`);
    }
  }));

  test('menu principale: chi ha chiesto meno movimento vede la scena ferma', () => conPagina({ reducedMotion: 'reduce' }, async (p) => {
    const foto = () => p.evaluate(() => document.getElementById('manifesto').toDataURL().length + ':' + document.getElementById('manifesto').toDataURL().slice(-4000)); await p.waitForTimeout(400); const a = await foto(); await p.waitForTimeout(400); assert.equal(await foto(), a);
  }));

  test('menu principale: niente esce dallo schermo, anche con tutti i pulsanti', () => conPagina({ hasTouch: true, isMobile: true, viewport: { width: 915, height: 412 } }, async (p) => {
    for (const [width, height] of [[915, 412], [844, 390], [740, 360], [915, 330], [640, 360], [1024, 768], [448, 998], [412, 915], [412, 780], [360, 640], [800, 1280]]) for (const tutti of [false, true]) {
      await p.setViewportSize({ width, height }); await p.evaluate((t) => { for (const id of ['bNuova', 'bInstalla']) document.getElementById(id).hidden = !t; document.getElementById('bGioca').textContent = t ? 'Continua dal livello 20' : 'Gioca'; }, tutti); await p.waitForTimeout(60);
      const fuori = await p.evaluate(() => [...document.querySelectorAll('#titolo .testo, #titolo button, #titolo li, #titolo h1')].filter((e) => e.offsetParent).map((e) => [e.id || e.tagName, e.getBoundingClientRect()]).filter(([, b]) => b.left < 0 || b.top < 0 || b.right > innerWidth || b.bottom > innerHeight).map(([n]) => n));
      assert.deepEqual(fuori, [], `${width}x${height}${tutti ? ' con tutti i pulsanti' : ''}`);
    }
  }));

  test('ritmo regolare: a 60 Hz sempre due passi per fotogramma, anche con orologi imprecisi', () => conPagina({
    prima: () => { window.requestAnimationFrame = (f) => { window.prossimo = f; return 1; }; },
  }, async (p) => {
    const passi = await p.evaluate(() => {
      const vero = Logica.passo, conta = {}; let n = 0; Logica.passo = (...a) => { n++; return vero(...a); };
      document.getElementById('bGioca').click(); window.prossimo(1000);
      for (let i = 1; i <= 300; i++) { n = 0; window.prossimo(Math.round((1000 + i * 1000 / 60 + (i * 7 % 3 - 1) * 0.1) * 10) / 10); conta[n] = (conta[n] || 0) + 1; }
      return conta;
    });
    assert.deepEqual(passi, { 2: 300 });
  }));

  test('ripresa dopo un aggiornamento: un oggetto che non esiste più si perde, il resto torna', () => conPagina({
    prima: (d) => { window.claude = { hot: { data: d } }; },
    dati: { livello: 2, vite: 2, gradi: { gatto: 99, graffio: 1 }, caselle: { difesa: 'inesistente', graffio: 'doppio', tempo: 'focus' }, scatola: true },
  }, async (p) => {
    assert.deepEqual(await p.evaluate(() => { const s = Peng.stato; return [s.livello, s.vite, s.gradi, s.caselle, s.scatola]; }),
      [2, 2, { gatto: 3, graffio: 1, durata: 0 }, { graffio: null, difesa: null }, false]);
    assert.equal(await p.textContent('#bGioca'), 'Continua dal livello 3');
  }));

  test('aggiornamento durante la scelta del miglioramento: si riparte dalla scelta, con i conti della partita', async () => {
    let dati; const caldo = (d) => { window.claude = { hot: { data: d, snapshot: (f) => { window.salva = f; } } }; };
    await conPagina({ prima: caldo, dati: {} }, async (p) => {
      await inGioco(p); await p.evaluate(() => { const s = Peng.stato; Logica.caricaLivello(s, 5); s.gradi.gatto = 3; s.lanci = 40; s.colpi = 30; s.fase = 'gioco'; s.gomitoli = []; Logica.raccogli(s, 'soffio'); });
      await quando(p, () => Peng.vista === 'scelta'); dati = await p.evaluate(() => JSON.parse(JSON.stringify(window.salva())));
    });
    await conPagina({ prima: caldo, dati }, async (p) => {
      assert.equal(await p.textContent('#bGioca'), 'Continua dal livello 7'); await p.click('#bGioca');
      await quando(p, () => Peng.vista === 'scelta'); await pannelloPronto(p); await p.click('[data-v="graffio"]');
      assert.deepEqual(await p.evaluate(() => { const s = Peng.stato; return [Peng.vista, s.livello, s.gradi, s.caselle.difesa, s.lanci, s.colpi]; }), ['gioco', 6, { gatto: 3, graffio: 1, durata: 0 }, 'soffio', 40, 30]);
    });
  });

  test('la sequenza finale si sente: ogni quadro con una battuta o un titolo, i puntini, la pancia, le zampate', () => conPagina({
    prima: () => { window.fine = (ev) => { const o = window.audio = new window.OfflineAudioContext(1, 8000 * 6, 8000); o.resume = () => Promise.resolve(); Suoni.sveglia(); Suoni.suona(ev); return o.startRendering().then((b) => b.getChannelData(0).reduce((m, v) => Math.max(m, Math.abs(v)), 0)); }; window.AudioContext = function () { return window.audio; }; },
  }, async (p) => {
    // un contesto audio serve una volta sola: si ricarica la pagina per ogni suono
    for (const ev of [{ tipo: 'quadro', n: 1, dice: 'ciao' }, { tipo: 'puntino' }, { tipo: 'brontolio' }, { tipo: 'gratta' }, { tipo: 'quadro', n: 7, titolo: true }, { tipo: 'quadro', n: 13, titolo: true, fine: true }]) { const forte = await p.evaluate((e) => window.fine(e), ev); assert.ok(forte > 0.05 && forte < 0.5, `${ev.tipo} ${ev.n || ''}: ${forte}`); await p.reload(); }
  }));

  test('suoni uguali nello stesso istante: ne parte uno solo', () => conPagina({
    prima: () => {
      window.oscillatori = 0; const nodo = () => new Proxy(() => {}, { get: (_, k) => (k === 'connect' ? nodo : k === Symbol.toPrimitive ? () => 0 : nodo()), apply: () => nodo(), set: () => true });
      window.AudioContext = function () { this.currentTime = 1; this.sampleRate = 8000; this.state = 'running'; this.destination = {}; this.createOscillator = () => { window.oscillatori++; return nodo(); }; this.createGain = this.createBufferSource = this.createBiquadFilter = nodo; this.createBuffer = (c, n) => ({ getChannelData: () => new Float32Array(n) }); };
    },
  }, async (p) => {
    assert.deepEqual(await p.evaluate(() => {
      Suoni.sveglia(); for (let i = 0; i < 4; i++) Suoni.suona({ tipo: 'scoppio', t: 'S' });
      const uguali = window.oscillatori; Suoni.suona({ tipo: 'scoppio', t: 'M' }); return [uguali, window.oscillatori];
    }), [1, 2]);
  }));

  test('focus ed erba gatta insieme: si vede prima quello preso per primo, poi l’altro', () => conPagina({}, async (p) => {
    await inGioco(p);
    const casella = () => p.evaluate(() => { const e = document.querySelector('.casella[data-c="tempo"]'); return [e.querySelector('span').textContent, +e.querySelector('i').style.transform.slice(7, -1)]; });
    await p.evaluate(() => { Peng.stato.invulnerabile = true; Logica.raccogli(Peng.stato, 'focus'); Logica.raccogli(Peng.stato, 'erba'); Logica.effetto(Peng.stato, 'focus').resto = 1; });
    await quando(p, () => document.querySelector('.casella[data-c="tempo"] span').textContent === 'Focus'); assert.ok((await casella())[1] <= 0.25);
    await quando(p, () => Peng.stato.tempi.length === 1); await p.waitForTimeout(60);
    const [nome, barra] = await casella(); assert.equal(nome, 'Erba gatta'); assert.ok(barra > 0.7 && barra < 0.95, `già scalata mentre c'era il focus: ${barra}`);
    await p.evaluate(() => { Logica.effetto(Peng.stato, 'erba').resto = 0.05; }); await quando(p, () => document.querySelector('.casella[data-c="tempo"] span').textContent === 'Tempo');
  }));

  test('ogni livello si disegna, con ogni oggetto e in ogni fase, lasciando la tela in ordine', () => conPagina({}, async (p) => {
    const guai = await p.evaluate(() => {
      const tela = document.createElement('canvas'); tela.width = 460; tela.height = 638;
      const c = tela.getContext('2d'), salva = c.save.bind(c), torna = c.restore.bind(c), guai = []; let aperti = 0;
      c.save = () => { aperti++; salva(); }; c.restore = () => { aperti--; torna(); };
      const controlla = (s, dove) => {
        aperti = 0; try { Disegno.scena(c, s, 1, 1); } catch (e) { guai.push(`${dove}: ${e.message}`); }
        if (aperti || c.globalAlpha !== 1 || c.getLineDash().length) guai.push(`${dove}: tela in disordine`);
      };
      for (const fa of ['segue', 'scossa', 'cala', 'posa', 'sale', 'scatta', 'presa', 'rotta']) for (const vita of [0, 1, 9, 16, 32]) for (const fase of ['avvista', 'gioco', 'fuga', 'libero', 'furgone', 'colpito', 'finita', 'vittoria']) {
        const s = Logica.nuovaPartita(Logica.LIVELLI.length - 1); s.fase = fase; s.tFase = 0.5; Object.assign(s.rete, { fa, vita, t: 0.9, luce: 1 - vita / 32, da: { x: 200, y: 150 }, dono: vita === 16 ? 200 : null }); controlla(s, `finale ${fa} ${vita} ${fase}`);
      }
      Logica.CODA.forEach((q, n) => { for (const t of [0, 0.1, 0.5, 1.3, 2.5, q.dura - 0.1]) for (const passata of [0.2, 3, 400]) {
        const s = Logica.nuovaPartita(Logica.LIVELLI.length - 1), da = 20, luogo = n && Logica.CODA[n - 1].luogo; s.fase = 'libero'; s.tFase = da + passata; s.coda = { n, t, da, prima: n ? { luogo, da: 3 } : null }; controlla(s, `quadro ${n} ${t} ${passata}`);
      } });
      Logica.LIVELLI.forEach((l, livello) => {
        for (const chiusa of l.piattaforme.some((p) => p.aspetto === 'anta') ? [true, false] : []) for (const apertura of [0, 0.5, 1]) for (const conto of [2, 0.3, -1]) {
          const s = Logica.nuovaPartita(); Logica.caricaLivello(s, livello); s.piattaforme.forEach((p) => p.aspetto === 'anta' && Object.assign(p, { chiusa, apertura, conto }));
          controlla(s, `${livello} anta ${chiusa} ${apertura} ${conto}`);
        }
        for (const da of l.oblo ? l.oblo.keys() : []) for (const t of Logica.TAGLIE) for (const conto of [1.6, 1.4, 1, 0.5, 0.2, 0.01]) {
          const s = Logica.nuovaPartita(); Logica.caricaLivello(s, livello);
          s.bucato = [{ g: Logica.gomitolo(t, l.oblo[da][0] + 20, l.oblo[da][1], 1), da, a: da ^ 1, conto }];
          controlla(s, `${livello} oblò ${da} ${t} ${conto}`);
        }
        for (const fermo of l.oblo ? [4.6, 2, 0.01] : []) { const s = Logica.nuovaPartita(); Logica.caricaLivello(s, livello); s.oblo.forEach((o) => { o.fermo = fermo; }); controlla(s, `${livello} oblò chiuso ${fermo}`); }
        { const s = Logica.nuovaPartita(); Logica.caricaLivello(s, livello); s.piattaforme.forEach((q) => { if (q.colpi > 1) Object.assign(q, { rovinata: true, colpi: 1 }, q.resto); }); controlla(s, `${livello} piattaforme rovinate`); }
        for (const y of [60, 250, 560]) { const s = Logica.nuovaPartita(); Logica.caricaLivello(s, livello); s.cuscini = [{ x: 200, y, vy: y, w: 92, h: 26 }]; s.piattaforme = s.piattaforme.filter((q) => !q.colpi); controlla(s, `${livello} cuscino ${y}`); }
        for (const [i, da] of (l.letti || []).entries()) for (const colpo of [0.45, 0.2, 0.01]) for (const fase of ['gioco', 'ripulito']) { const s = Logica.nuovaPartita(); Logica.caricaLivello(s, livello); s.fase = fase; Object.assign(s.letti[i], { colpo, dove: da[0] + 5, peso: 50 }); s.gatto.x = da[0] + 40; controlla(s, `${livello} letto ${i} ${colpo}`); }
        for (const p of l.pozze || []) for (const dir of [-1, 1]) for (const vx of [-150, 150]) for (const scatola of [false, true]) {
          const s = Logica.nuovaPartita(); Logica.caricaLivello(s, livello); s.fase = 'gioco'; s.scatola = scatola;
          Object.assign(s.gatto, { x: p[0] + 40, dir, vx, moto: 1, passo: 2, scivola: true }); controlla(s, `${livello} scivola ${dir} ${vx}`);
        }
        for (const oggetto of [null, ...Object.keys(Logica.OGGETTI)]) for (const fase of ['pronti', 'gioco', 'colpito', 'ripulito', 'scelta', 'finita', 'vittoria']) {
          const s = Logica.nuovaPartita(); Logica.caricaLivello(s, livello); s.fase = 'gioco';
          if (oggetto) { Logica.raccogli(s, oggetto); Logica.lasciaOggetto(s, oggetto, 300, 100); }
          Logica.passo(s, { dir: 1, fuoco: true, difesa: true }, Logica.PASSO); s.fase = fase;
          controlla(s, `${livello} ${oggetto} ${fase}`);
          if (fase === 'ripulito') for (const tFase of [0.3, 1.5]) { Object.assign(s, { tFase }); s.gatto.moto = tFase > 1 ? 1 : 0; controlla(s, `${livello} ${oggetto} festa ${tFase}`); }
        }
      });
      return guai;
    });
    assert.deepEqual(guai, []);
  }));

  test('persa l’ultima vita, dal menu di prova si può ripartire da un livello e morire di nuovo senza bloccare il gioco', () => conPagina({}, async (p) => {
    await p.click('#bGioca');
    const muori = () => p.evaluate(() => { const s = Peng.stato; s.fase = 'gioco'; s.gomitoli = [Logica.gomitolo('XS', s.gatto.x, 568, 1)]; });
    await p.evaluate(() => { Logica.caricaLivello(Peng.stato, 17); Peng.stato.vite = 1; }); await muori();
    await quando(p, () => Peng.stato.fase === 'colpito'); assert.equal(await p.evaluate(() => Peng.stato.vite), 0);
    await p.keyboard.press('t'); await quando(p, () => Peng.vista === 'prova'); await p.waitForTimeout(450); await p.click('[data-f="livello"][data-v="17"]');
    assert.equal(await p.evaluate(() => Peng.stato.vite), 3); await muori(); await quando(p, () => Peng.stato.fase === 'colpito');
    await quando(p, () => Peng.stato.fase !== 'colpito'); assert.equal(await p.evaluate(() => Peng.stato.vite), 2);
  }));

  test('colori: le piattaforme che si rompono sono chiare, quelle fisse sono scure', () => conPagina({}, async (p) => {
    const luci = await p.evaluate(() => Logica.LIVELLI.flatMap((_, l) => {
      const s = Logica.nuovaPartita(), c = document.createElement('canvas'), k = c.getContext('2d'), visti = {}; c.width = 460; c.height = 638;
      Logica.caricaLivello(s, l); s.fase = 'gioco'; s.gomitoli = []; s.piattaforme.filter((q) => q.aspetto === 'anta').forEach((q) => Object.assign(q, { chiusa: false, apertura: 1, conto: 3 })); if (s.treno) { s.treno = { fase: 'fermo', t: 0, topi: [0, 0], seme: 1 }; Logica.muoviTreno(s, 1 / 120); } Disegno.scena(k, s, 1, 1);
      for (const q of s.piattaforme) { // luminosità mediana della fascia che si vede da sotto
        const d = k.getImageData(q.x + q.w * 0.3, q.y + q.h * 0.45, q.w * 0.4, q.h * 0.4).data, v = [];
        for (let i = 0; i < d.length; i += 4) v.push(0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]);
        visti[q.aspetto] = { l: l + 1, aspetto: q.aspetto, rompe: !!q.colpi, luce: Math.round(v.sort((a, b) => a - b)[v.length >> 1]) };
      }
      return Object.values(visti);
    }));
    assert.ok(luci.some((x) => x.rompe) && luci.some((x) => !x.rompe));
    for (const x of luci) assert.ok(x.rompe ? x.luce > 165 : x.luce < 115, JSON.stringify(x));
  }));

  test('un errore in un fotogramma non ferma il gioco', async () => {
    const ctx = await browser.newContext(), p = await ctx.newPage(), errori = []; p.on('pageerror', (e) => errori.push(e.message));
    try {
      await p.addInitScript(LETTE); await p.goto(PAGINA); await p.click('#bGioca'); await quando(p, () => Peng.stato.fase === 'gioco');
      await p.evaluate(() => { const vera = Disegno.scena; Disegno.scena = () => { Disegno.scena = vera; throw new Error('di prova'); }; });
      await quando(p, () => Disegno.scena.length > 0); const t = await p.evaluate(() => Peng.stato.mondo); await quando(p, (da) => Peng.stato.mondo > da + 0.2, t);
      assert.deepEqual(errori, ['di prova']);
    } finally { await ctx.close(); }
  });
});
