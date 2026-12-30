// Disegna con la grafica del gioco le icone dell'app e l'anteprima del collegamento: node strumenti/icone.js (serve Playwright).
const { chromium } = require('playwright'), path = require('node:path'), { pathToFileURL } = require('node:url');
(async () => {
  const b = await chromium.launch(), radice = path.join(__dirname, '..');
  for (const [file, lato, piena] of [['icona-192.png', 192, false], ['icona-512.png', 512, false], ['icona-piena-512.png', 512, true]]) {
    const p = await b.newPage({ viewport: { width: lato, height: lato } });
    await p.goto(pathToFileURL(path.join(radice, 'index.html')).href);
    await p.evaluate(([l, tutta]) => {
      const t = document.createElement('canvas'), c = t.getContext('2d'); t.width = t.height = l; t.style.cssText = 'position:fixed;inset:0;z-index:99'; document.body.replaceChildren(t); document.body.style.background = document.documentElement.style.background = 'transparent';
      c.scale(l / 100, l / 100); c.beginPath(); if (tutta) c.rect(0, 0, 100, 100); else c.roundRect(2, 2, 96, 96, 22); c.clip();
      c.fillStyle = '#2f8186'; c.fillRect(0, 0, 100, 100); c.fillStyle = '#38919a'; for (let x = 0; x < 100; x += 25) c.fillRect(x, 0, 12.5, 100);
      const z = tutta ? 0.8 : 1; c.translate(50, 50); c.scale(z, z); c.translate(-50, -50); // la versione piena viene ritagliata dal telefono: il disegno sta al centro
      Disegno.icona(c);
    }, [lato, piena]);
    await p.screenshot({ path: path.join(radice, 'icone', file), omitBackground: true }); await p.close();
  }
  // L'anteprima, 1200 x 630: il manifesto del titolo con il nome del gioco.
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto(pathToFileURL(path.join(radice, 'index.html')).href); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => {
    const t = document.createElement('canvas'), c = t.getContext('2d'); t.width = 1200; t.height = 630; t.style.cssText = 'position:fixed;inset:0;z-index:99'; Disegno.manifesto(c, 1200, 630, 1); document.body.replaceChildren(t);
    c.setTransform(1, 0, 0, 1, 0, 0); c.lineJoin = 'round'; c.strokeStyle = Disegno.NERO; c.fillStyle = '#fff4dc'; c.textBaseline = 'alphabetic';
    for (const [testo, corpo, y, bordo] of [['Peng', 230, 320, 30], ['Gatto contro gomitoli', 54, 440, 12]]) { c.font = `${corpo}px "Lilita One"`; c.lineWidth = bordo; c.strokeText(testo, 76, y); c.fillText(testo, 76, y); }
  });
  await p.screenshot({ path: path.join(radice, 'icone', 'anteprima.png') });
  await b.close();
})();
