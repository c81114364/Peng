/* Peng: il parco, fra la notte e l'alba. */
(function (L, D) {
  'use strict';
  const { GIU, H, COLMO, AMBIENTI, disco, poli, rett, tratto } = D;

  const COLORI = { muro: '#5f8577', riga: '#6c9282', scuro: '#3f6156', zoccolo: '#7fae62', legno: '#6b9a57', fuga: '#588648' };
  // Nel primo livello il sole non c'è ancora e le finestre lontane sono accese; nel secondo spunta dietro la città.
  const ORE = [
    { cielo: ['#4a5392', '#a78fb4', '#eab5a4'], citta: ['#8d7fa8', '#7d7099'], colli: ['#6d7d92', '#5b7484'], velo: 'rgba(42,38,96,.26)', sole: false },
    { cielo: ['#8fa9d8', '#eec3b8', '#fbdfae'], citta: ['#c3a0a9', '#b48f9d'], colli: ['#94a68f', '#7c987d'], velo: 'rgba(255,170,110,.08)', sole: true },
  ];

  const nuvola = (c, x, y, k, col) => { for (const [a, b, r, q] of [[-34, 4, 24, 8], [-8, -3, 28, 12], [22, 2, 26, 9], [44, 6, 16, 5]]) disco(c, x + a * k, y + b * k, r * k, q * k, col); };
  function citta(c, w, ora) { // palazzi lontani: tono su tono
    for (let i = 0, x = -10; x < w; i++) { const l = 26 + (i * 17) % 23, h = 34 + (i * 41) % 52, col = ora.citta[i % 2]; c.fillStyle = col; c.fillRect(x, 206 - h, l + 1, h + 30); if (i % 4 === 1) c.fillRect(x + l / 2 - 1.5, 206 - h - 13, 3, 14); if (i % 5 === 2) poli(c, [[x, 206 - h], [x + l / 2, 192 - h], [x + l, 206 - h]], col);
      c.fillStyle = ora.sole ? 'rgba(255,240,210,.25)' : 'rgba(255,221,150,.6)'; for (let k = 0; k < 3; k++) if ((i * 7 + k * 5) % 4 < 2) c.fillRect(x + 6 + (k * 9) % (l - 10), 216 - h + k * 12, 3.4, 5); x += l; }
  }
  function albero(c, x, y, k, col, luce, tronco) {
    poli(c, [[x - 5 * k, y], [x - 3.4 * k, y - 70 * k], [x + 3.4 * k, y - 70 * k], [x + 5 * k, y]], tronco); for (const [a, b, r] of [[-22, -72, 27], [21, -76, 28], [0, -102, 31], [2, -66, 24]]) disco(c, x + a * k, y + b * k, r * k, undefined, col); for (const [a, b, r] of [[-29, -80, 11], [12, -90, 12], [-7, -114, 13]]) disco(c, x + a * k, y + b * k, r * k, r * k * 0.8, luce);
  }
  function lampione(c, x, acceso) { const s = '#36514d'; rett(c, x - 2.6, 268, 5.2, 122, 1, s); rett(c, x - 7, 380, 14, 8, 2, s); poli(c, [[x - 11, 244], [x + 11, 244], [x + 7, 268], [x - 7, 268]], acceso ? '#ffe2a0' : '#cfc6ad'); poli(c, [[x - 13, 244], [x + 13, 244], [x, 233]], s); if (acceso) { const g = c.createRadialGradient(x, 256, 4, x, 256, 62); g.addColorStop(0, 'rgba(255,226,150,.4)'); g.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = g; c.fillRect(x - 62, 194, 124, 124); } }
  function panchina(c, x) { const s = '#4d5a4a'; for (const y of [336, 347]) rett(c, x, y, 92, 7, 3, '#7b6a52'); rett(c, x - 2, 362, 96, 8, 3, '#7b6a52'); c.fillStyle = s; for (const d of [8, 80]) c.fillRect(x + d, 332, 4.4, 58); }
  function siepe(c, w, s) { c.fillStyle = s.scuro; c.fillRect(0, 306, w, 92); for (let x = 0, i = 0; x < w + 20; x += 19, i++) disco(c, x, 306 + (i * 5) % 6, 15, 11, s.scuro); for (let i = 0; i < w / 9; i++) disco(c, (i * 53) % w, 314 + (i * 29) % 74, 6, 3.6, i % 3 ? 'rgba(120,165,130,.2)' : 'rgba(20,45,45,.2)'); }
  function recinto(c, x, l) { // il cancello del parco, sullo sfondo: è da lì che si esce
    const s = '#46586a', b = '#8c8597'; c.fillStyle = 'rgba(236,214,180,.5)'; c.fillRect(x, 206, l, 190); tratto(c, s, 3, () => { for (let q = 0; q <= l; q += l / 12) { const cima = 214 - 26 * Math.sin(Math.PI * q / l); c.moveTo(x + q, cima); c.lineTo(x + q, 394); } c.moveTo(x, 300); c.lineTo(x + l, 300); c.moveTo(x, 374); c.lineTo(x + l, 374); }); tratto(c, s, 4, () => { c.moveTo(x, 214); c.quadraticCurveTo(x + l / 2, 162, x + l, 214); c.moveTo(x + l / 2, 190); c.lineTo(x + l / 2, 394); });
    for (const q of [x - 13, x + l + 13]) { rett(c, q - 13, 196, 26, 200, 1, b); c.fillStyle = 'rgba(50,40,70,.18)'; c.fillRect(q + 5, 196, 8, 200); for (let y = 222; y < 390; y += 26) c.fillRect(q - 13, y, 26, 1.8); rett(c, q - 17, 188, 34, 10, 2, '#a59eae'); disco(c, q, 180, 9, undefined, '#a59eae'); }
  }
  function prato(c, w, sentieri) {
    const s = COLORI; c.fillStyle = s.legno; c.fillRect(0, 397, w, H - 397); c.fillStyle = s.fuga; for (let x = 0; x < w; x += 120) c.fillRect(x, 404, 60, H - 404); for (const x of sentieri) poli(c, [[x - 74, 396], [x + 74, 396], [x + 116, H], [x - 116, H]], '#cdb48c');
    c.fillStyle = s.zoccolo; c.beginPath(); for (let x = -4; x < w; x += 9) { if (sentieri.some((q) => Math.abs(x - q) < 74)) continue; const h = 7 + (x * 7 % 9 + 9) % 9; c.moveTo(x, 404); c.quadraticCurveTo(x + 2, 398 - h / 2, x + 5 + (x % 2 ? 3 : -2), 398 - h); c.quadraticCurveTo(x + 8, 398 - h / 2, x + 10, 404); } c.fill();
  }

  AMBIENTI[14] = {
    colori: COLORI, ore: ORE, scorcio: [0, 400], aperta: true, cielo: COLMO + 70,
    disegna(c, ora, quale, w, velo) {
      const g = c.createLinearGradient(0, -GIU, 0, 200); ora.cielo.forEach((col, i) => g.addColorStop(i / 2, col)); c.fillStyle = g; c.fillRect(0, -GIU, w, 400 + GIU);
      if (ora.sole) { const s = c.createRadialGradient(630, 150, 20, 630, 150, 230); s.addColorStop(0, 'rgba(255,244,205,.9)'); s.addColorStop(1, 'rgba(255,226,170,0)'); c.fillStyle = s; c.fillRect(380, -90, w - 380, 330); disco(c, 630, 156, 34, undefined, '#fff4cf'); }
      else for (let i = 0; i < 34; i++) disco(c, (i * i * 53 + i * 211) % w, -GIU + 8 + (i * i * 31 + i * 67) % 190, i % 5 ? 1 : 1.7, undefined, 'rgba(255,248,225,.6)');
      for (const [x, y, k] of [[90, -96, 1], [330, -30, 0.8], [520, -118, 1], [770, -52, 0.9]]) nuvola(c, x, y, k, ora.sole ? 'rgba(255,238,222,.5)' : 'rgba(226,190,206,.28)');
      citta(c, w, ora); c.fillStyle = ora.colli[0]; c.beginPath(); c.moveTo(0, 232); c.bezierCurveTo(w * 0.2, 176, w * 0.3, 226, w * 0.5, 214); c.bezierCurveTo(w * 0.7, 196, w * 0.8, 214, w, 190); c.lineTo(w, 400); c.lineTo(0, 400); c.fill(); c.fillStyle = ora.colli[1]; c.beginPath(); c.moveTo(0, 262); c.bezierCurveTo(w * 0.25, 236, w * 0.45, 268, w * 0.6, 250); c.bezierCurveTo(w * 0.8, 232, w * 0.9, 256, w, 246); c.lineTo(w, 400); c.lineTo(0, 400); c.fill();
      const s = COLORI; for (const [x, k] of [[36, 1.35], [424, 1.25], [486, 0.9], [836, 1.4]]) albero(c, x, 332, k, s.muro, s.riga, '#56594e');
      siepe(c, w, s); recinto(c, 566, 128); lampione(c, 128, !ora.sole); lampione(c, 336, !ora.sole); lampione(c, 502, !ora.sole); lampione(c, 778, !ora.sole); panchina(c, 184); panchina(c, 404);
      if (ora.velo) velo(400);
      prato(c, w, [630]); if (ora.velo && !ora.sole) { c.fillStyle = ora.velo; c.fillRect(0, 397, w, H - 397); }
    },
  };
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
