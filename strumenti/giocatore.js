/* Le partite del giocatore automatico, per misurare il bilanciamento. Come ragiona sta in js/regole/automa.js. */
'use strict';
const L = require('./regole.js');

const DURATA_MAX = 200;      // secondi: oltre, la partita è persa per tempo

// Numeri casuali ripetibili: la stessa partita dà sempre lo stesso risultato.
function seme(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Gioca un livello con una vita sola. Opzioni: livello (da 0), giocatore, gradi, difesa, graffio, scatola,
// senza (lista fra ante, oblo, pozze, letti, robot, vento, tappeti, treno, zampilli, retino). Con panico gioca una partita intera di Panico.
function gioca(o, numero) {
  const caso = seme(numero * 7919 + 17);
  const st = o.panico ? L.nuovoPanico(numero, o.difesa || undefined) : L.nuovaPartita(), senza = o.senza || [];
  if (!o.panico) { st.vite = 1; Object.assign(st.gradi, o.gradi); L.caricaLivello(st, o.livello); }
  if (st.treno) st.treno.seme = numero; // la stessa partita, gli stessi topolini
  for (const k of ['punti', 'viteExtra', 'vitaCaduta', 'intatto']) if (o[k] !== undefined) st[k] = o[k]; // continua una partita
  if (senza.includes('ante')) st.piattaforme = st.piattaforme.filter((p) => p.aspetto !== 'anta');
  if (senza.includes('oblo')) st.oblo = [];
  if (senza.includes('pozze')) st.pozze = [];
  if (senza.includes('letti')) st.letti = [];
  if (senza.includes('robot')) st.robot = null;
  if (senza.includes('vento')) st.vento = null;
  if (senza.includes('tappeti')) st.tappeti = [];
  if (senza.includes('zampilli')) st.zampilli = null;
  if (senza.includes('retino')) st.retino = null;
  if (senza.includes('treno')) { st.treno = null; st.piattaforme = st.piattaforme.filter((p) => p.scarto === undefined); }
  if (!o.panico) { st.caselle.difesa = o.difesa || null; st.caselle.graffio = o.graffio || null; st.scatola = !!o.scatola; }

  const r = { raccolti: 0, difese: 0, morti: [], salite: [] }, fasi = o.panico ? ['pronti', 'gioco', 'colpito'] : ['pronti', 'gioco'], automa = L.nuovoAutoma(o.giocatore || 'pronto', caso);
  while (fasi.includes(st.fase) && st.tempoTotale < (o.panico ? o.durata || 3600 : DURATA_MAX)) {
    L.passo(st, automa(st), L.PASSO);
    for (const e of st.eventi.splice(0)) {
      if (e.tipo === 'raccolto') r.raccolti++;
      if ((e.tipo === 'colpito' && !L.inIncubo(st)) || e.tipo === 'catturato') r.morti.push(st.livello + 1);
      if (e.tipo === 'livelloSu') r.salite.push(st.tempoTotale);
      if (['scatto', 'pancia', 'soffio'].includes(e.tipo)) r.difese++;
    }
  }
  const morto = st.fase === 'colpito';
  if (st.catturato) r.da = st.cattura ? 'rete' : 'tempo';
  else if (morto) {   // chi lo ha toccato: il gomitolo più vicino
    const distanza = (g) => Math.hypot(Math.max(0, Math.abs(g.x - st.gatto.x) - 12), Math.max(0, L.CAMPO.pavimento - 45 - g.y)) - g.r;
    r.da = st.gomitoli.reduce((a, b) => (distanza(b) < distanza(a) ? b : a)).t;
  }
  return Object.assign(r, {
    livello: st.livello + 1, viteRimaste: st.vite,
    vinta: ['ripulito', 'risveglio'].includes(st.fase), incubo: st.panico && st.panico.incubo, scaduta: st.fase === 'gioco', durata: st.tempoTotale, lanci: st.lanci, colpi: st.colpi,
    difesa: st.caselle.difesa, viteTrovate: st.vite - (morto ? 0 : 1),
    punti: st.punti, viteExtra: st.viteExtra, vitaCaduta: st.vitaCaduta,
  });
}

// Partita intera con le vite iniziali. crescita = miglioramenti scelti a rotazione a fine livello, anche vuota.
function giocaTutto(o, numero) {
  const gradi = { gatto: 0, graffio: 0, durata: 0 }, morti = [];
  let vite = L.VITE_INIZIALI, livello = 0, difesa = o.difesa, n = 0, durata = 0, conto = {};
  while (vite > 0 && livello < L.LIVELLI.length) {
    const r = gioca({ ...o, livello, gradi, difesa, ...conto }, numero * 101 + n++);
    durata += r.durata; vite += r.viteTrovate;
    conto = { punti: r.punti, viteExtra: r.viteExtra, vitaCaduta: !r.vinta && r.vitaCaduta, intatto: r.vinta };
    if (r.vinta) {
      const k = o.crescita[livello % o.crescita.length];
      if (k && gradi[k] < L.GRADO_MAX) gradi[k]++;
      difesa = r.difesa; livello++;
    } else { vite--; difesa = null; morti.push(livello + 1); }
  }
  return { vinta: livello === L.LIVELLI.length, arrivo: Math.min(livello + 1, L.LIVELLI.length), durata, morti, punti: conto.punti, viteExtra: conto.viteExtra };
}

module.exports = { gioca, giocaTutto, GIOCATORI: L.GIOCATORI };
