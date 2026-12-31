/* Peng: i sotterranei, dove passano i tubi della città. */
(function (L, D) {
  'use strict';
  const { GIU, H, AMBIENTI, disco, poli, rett, tratto } = D;

  const COLORI = { muro: '#7d6b5e', riga: '#6f5f54', scuro: '#5a4b43', zoccolo: '#57493f', legno: '#665a52', fuga: '#544942' };
  const ORE = [
    { luce: '255,226,160', velo: null },
    { luce: '255,150,96', velo: 'rgba(44,20,50,.3)' }, // luci d'emergenza
  ];
  function mattoni(c, w) {
    const s = COLORI; c.fillStyle = s.muro; c.fillRect(0, -GIU, w, 390 + GIU); c.fillStyle = s.riga;
    for (let r = 0, y = -GIU; y < 384; y += 15, r++) { c.fillRect(0, y, w, 1.8); for (let x = r % 2 ? 0 : 17; x < w; x += 34) c.fillRect(x, y, 1.8, 15); }
    for (let i = 0; i < 46; i++) { c.fillStyle = i % 3 ? '#74635740' : '#8a776840'; c.fillRect(((i * 197) % 25) * 34 + 1.8, -GIU + 1.8 + ((i * 61) % 38) * 15, 32, 13.2); }
  }
  // Nicchia cieca: dietro c'è il buio di un'altra galleria.
  function nicchia(c, x, w, alto) {
    const s = COLORI, r = w / 2, giro = (d) => { c.beginPath(); c.moveTo(x - d, 384); c.lineTo(x - d, alto + r); c.ellipse(x + r, alto + r, r + d, r + d, 0, Math.PI, 0); c.lineTo(x + w + d, 384); c.closePath(); };
    giro(15); c.fillStyle = '#6c5b50'; c.fill(); c.save(); giro(15); c.clip(); tratto(c, s.scuro, 1.8, () => { for (let i = 0; i <= 14; i++) { const a = Math.PI + i * Math.PI / 14; c.moveTo(x + r + Math.cos(a) * r, alto + r + Math.sin(a) * r); c.lineTo(x + r + Math.cos(a) * (r + 15), alto + r + Math.sin(a) * (r + 15)); } for (let y = alto + r + 14; y < 384; y += 15) { c.moveTo(x - 15, y); c.lineTo(x, y); c.moveTo(x + w, y); c.lineTo(x + w + 15, y); } }); c.restore();
    const g = c.createLinearGradient(0, alto, 0, 384); g.addColorStop(0, '#3d332f'); g.addColorStop(1, '#4b3f39'); giro(0); c.fillStyle = g; c.fill();
  }
  function lampada(c, x, y, luce) { // in gabbia, avvitata al muro
    const g = c.createRadialGradient(x, y + 6, 4, x, y + 6, 120); g.addColorStop(0, `rgba(${luce},.42)`); g.addColorStop(1, `rgba(${luce},0)`); c.fillStyle = g; c.fillRect(x - 120, y - 114, 240, 240);
    rett(c, x - 13, y - 14, 26, 9, 3, '#4b3f39'); rett(c, x - 9, y - 6, 18, 22, [3, 3, 9, 9], `rgb(${luce})`); tratto(c, '#5a4b43', 1.8, () => { for (const d of [-9, 0, 9]) { c.moveTo(x + d, y - 6); c.lineTo(x + d * 0.7, y + 17); } c.moveTo(x - 10, y + 4); c.lineTo(x + 10, y + 4); });
  }
  function quadro(c, x, y) { // quadro elettrico, con il fulmine
    rett(c, x, y, 62, 84, 3, '#5f5550'); rett(c, x + 4, y + 4, 54, 76, 2, '#6e635c'); c.fillStyle = '#5f5550'; c.fillRect(x + 30, y + 4, 2, 76); poli(c, [[x + 20, y + 14], [x + 11, y + 29], [x + 17, y + 29], [x + 14, y + 41], [x + 25, y + 25], [x + 19, y + 25]], '#8b7d6f');
    for (let i = 0; i < 4; i++) c.fillRect(x + 38, y + 50 + i * 6, 14, 2.4); rett(c, x + 25, y + 38, 4, 12, 1, '#4b3f39'); tratto(c, '#5f5550', 5, () => { c.moveTo(x + 16, y); c.lineTo(x + 16, -GIU); c.moveTo(x + 46, y); c.lineTo(x + 46, -GIU); });
  }
  function scritta(c, x, y, testo) { c.save(); c.font = '46px "Lilita One", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#6b5a4f'; c.fillText(testo, x, y); c.restore(); }
  function manometro(c, x, y) { disco(c, x, y, 17, undefined, '#5a4b43'); disco(c, x, y, 13.5, undefined, '#8d7f72'); tratto(c, '#5a4b43', 1.8, () => { for (let i = 0; i < 7; i++) { const a = 2.6 + i * 0.68; c.moveTo(x + Math.cos(a) * 9.5, y + Math.sin(a) * 9.5); c.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); } c.moveTo(x, y); c.lineTo(x + 6, y - 6); }); }

  AMBIENTI[13] = {
    colori: COLORI, ore: ORE, scorcio: [0, 400],
    disegna(c, ora, quale, w, velo) {
      const s = COLORI; mattoni(c, w);
      nicchia(c, 160, 140, 186); nicchia(c, 540, 170, 160);
      c.fillStyle = s.scuro; for (const x of [430, 838]) { c.fillRect(x, -GIU, 22, 572); c.fillStyle = '#6c5b50'; c.fillRect(x, -GIU, 4, 572); c.fillStyle = s.scuro; } // contrafforti
      quadro(c, 40, 236); quadro(c, 752, 250); scritta(c, 372, 300, 'B2'); scritta(c, 484, 330, 'B3'); manometro(c, 356, 226); manometro(c, 488, 250);
      tratto(c, '#55473f', 3, () => { for (const y of [-60, -46]) { c.moveTo(0, y); for (let x = 0; x < w; x += 86) c.quadraticCurveTo(x + 43, y + 16, x + 86, y); } }); // cavi lungo il muro
      if (ora.velo) velo(386); for (const [x, y] of [[36, 116], [416, 116], [554, 30], [706, 30]]) lampada(c, x, y, ora.luce);
      c.fillStyle = s.zoccolo; c.fillRect(0, 384, w, 13); c.fillStyle = 'rgba(20,12,16,.35)'; c.fillRect(0, 394, w, 3); c.fillStyle = s.legno; c.fillRect(0, 397, w, H - 397); c.fillStyle = s.fuga; for (let i = 0; i < 60; i++) c.fillRect((i * 97) % w, 401 + (i * 31) % 48, 6, 1.8);
      rett(c, 0, 418, w, 12, 0, '#40362f'); c.fillStyle = '#7a6d63'; for (let x = 4; x < w; x += 12) c.fillRect(x, 418, 5, 12); // canaletta con la griglia
      if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, 384, w, H - 384); }
    },
    // Dentro i tubi il muro è in ombra: si vede dove passano anche quando la paratoia è aperta.
    attrezzi(c, livello) {
      for (const p of livello.piattaforme) if (p.vano) { const x = p.x + p.w, g = c.createLinearGradient(x, 0, x + p.vano, 0); g.addColorStop(0, 'rgba(18,28,36,.62)'); g.addColorStop(0.4, 'rgba(18,28,36,.34)'); g.addColorStop(1, 'rgba(18,28,36,.62)'); c.fillStyle = g; c.fillRect(x, p.y - 12, p.vano, p.h + 12); }
    },
  };
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
