/* Giocatore automatico per misurare il bilanciamento. Usa le stesse regole del gioco.
   Non è perfetto apposta: stima male le posizioni dei gomitoli e può avere un tempo di reazione. */
'use strict';
const L = require('./regole.js');

// errore = pixel di imprecisione tipica nel vedere un gomitolo, reazione = secondi fra decisione e movimento
const GIOCATORI = {
  pronto: { errore: 8, reazione: 0 },
  lento: { errore: 5, reazione: 0.2 },
};
const PREVISIONE = 1 / 40;   // passo, più grosso di quello del gioco, con cui immagina il futuro
const OGNI = 8;              // decide una volta ogni 8 passi, cioè 15 volte al secondo
const DURATA_MAX = 200;      // secondi: oltre, la partita è persa per tempo
const SALVO = 9;             // valore di chi arriva vivo in fondo al piano
const PREGIO = { artiglio: 1, doppio: 2, tiragraffi: 3 }; // non scambia un graffio migliore con uno peggiore

const limita = (v, a, b) => Math.max(a, Math.min(b, v));

// Numeri casuali ripetibili: la stessa partita dà sempre lo stesso risultato.
function seme(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Copia su cui immaginare il futuro: non sa quali oggetti cadranno.
const copia = (st) => ({
  ...st, panico: st.panico && { ...st.panico }, eventi: [], segni: [], oggetti: [],
  gatto: { ...st.gatto }, caselle: { ...st.caselle },
  gomitoli: st.gomitoli.map((g) => ({ ...g, dentro: null, sopra: [...g.sopra], sotto: [...g.sotto] })), graffi: st.graffi.map((a) => ({ ...a })),
  tempi: st.tempi.map((e) => ({ ...e })), oblo: st.oblo.map((o) => ({ ...o })), letti: st.letti.map((l) => ({ ...l })), cuscini: st.cuscini.map((q) => ({ ...q })),
  robot: st.robot && { ...st.robot }, vento: st.vento && { ...st.vento },
  piattaforme: st.piattaforme.map((p) => ({ ...p, nascosto: null })), bucato: st.bucato.map((b) => ({ ...b, g: { ...b.g, dentro: null } })),
});

const daRompere = (st) => st.piattaforme.reduce((s, p) => s + (p.colpi || 0), 0);

// Che cosa succede seguendo un piano, cioè una lista di [direzione, secondi].
function immagina(vista, piano, fuoco, difesa) {
  const st = copia(vista), colpi = vista.colpi, intere = daRompere(vista);
  const esito = (vivo) => ({ vivo, segno: st.colpi > colpi, rotta: daRompere(st) < intere });
  let t = 0;
  for (const [dir, durata] of piano) for (let i = 0; i < durata / PREVISIONE - 1e-9; i++, t += PREVISIONE) {
    L.passo(st, { dir, fuoco: fuoco && t === 0, difesa: difesa && t === 0 }, PREVISIONE);
    if (st.fase !== 'gioco') return esito(st.fase === 'colpito' ? t : SALVO);
  }
  return esito(SALVO);
}

// I gomitoli come li vede lui: spostati di un errore che cambia ogni 0,4 secondi.
function guarda(st, sbagli, caso, errore) {
  const vista = copia(st), scarto = () => (caso() + caso() + caso() - 1.5) * 2 * errore;
  for (const g of vista.gomitoli) {
    let e = sbagli.get(g.id);
    if (!e || e.fino < st.tempoTotale) sbagli.set(g.id, e = { x: scarto(), y: scarto(), fino: st.tempoTotale + 0.4 });
    g.x = limita(g.x + e.x, g.r, L.CAMPO.w - g.r);
    g.y = limita(g.y + e.y, g.r, L.CAMPO.pavimento - g.r);
  }
  return vista;
}

// La stessa scena con i gomitoli un po' più vicini al gatto: serve per tenersi un margine.
function piuVicini(vista, margine) {
  const st = copia(vista);
  for (const g of st.gomitoli) {
    const d = st.gatto.x - g.x;
    g.x = limita(g.x + Math.sign(d) * Math.min(Math.abs(d), margine), g.r, L.CAMPO.w - g.r);
  }
  return st;
}

function interessa(st, tipo) {
  const o = L.OGGETTI[tipo], ora = st.caselle[o.casella];
  return tipo === 'scatola' ? !st.scatola : ora !== tipo && !(PREGIO[ora] > PREGIO[tipo]);
}

// Dove conviene stare: vicino a un oggetto utile, altrimenti sotto il gomitolo più vicino.
function meta(vista, oggetti) {
  const x = vista.gatto.x, utili = oggetti.filter((o) => !o.verso && interessa(vista, o.tipo)); // un topolino in fuga non si riprende
  if (utili.length) return { x: utili.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a)).x, voglia: 0.12 };
  let scelta = null, vicino = Infinity;
  for (const g of vista.gomitoli) {
    // chi sta sopra un pezzo da rompere è chiuso e non andrà lontano: ci si mette proprio sotto
    const chiuso = vista.piattaforme.some((p) => p.colpi && p.y > g.y && g.x >= p.x && g.x <= p.x + p.w);
    const fra = chiuso ? g.x : limita(g.x + g.vx * 0.45, g.r, L.CAMPO.w - g.r), d = Math.abs(fra - x) - g.r;
    if (d < vicino) { vicino = d; scelta = fra; }
  }
  if (scelta === null) {   // tutti nel tubo delle lavatrici: aspetta di fianco all'uscita
    const b = vista.bucato[0];
    scelta = b ? vista.oblo[b.a].x + 90 * Math.sign(b.g.vx) : L.CAMPO.w / 2;
  }
  return { x: scelta, voglia: 0.03 };
}

function decidi(vista, oggetti, margine) {
  const vicini = piuVicini(vista, margine), x = vista.gatto.x, dove = meta(vista, oggetti);
  const prudente = (piano, fuoco, difesa) => {
    const e = immagina(vista, piano, fuoco, difesa);
    if (e.vivo > 0) e.vivo = Math.min(e.vivo, immagina(vicini, piano, fuoco, difesa).vivo);
    return e;
  };
  const libero = vista.graffi.length < (vista.caselle.graffio === 'doppio' ? 2 : 1);
  let mossa = null, migliore = -Infinity, vivo = 0;
  for (const prima of [0, -1, 1]) for (const poi of [0, -1, 1]) for (const fuoco of libero ? [true, false] : [false]) {
    const e = prudente([[prima, 0.3], [poi, 0.6]], fuoco);
    let v = e.vivo >= SALVO ? 100 : e.vivo * 60;
    if (fuoco) v += e.segno ? 14 : e.rotta ? 4 : -7;
    v -= Math.abs(x + prima * 40 - dove.x) * dove.voglia;
    vivo = Math.max(vivo, e.vivo);
    if (v > migliore) { migliore = v; mossa = { dir: prima, fuoco, difesa: false }; }
  }
  // Un artiglio appeso che non prenderà niente si chiude insistendo.
  if (!libero && vista.graffi.some((a) => a.tipo === 'artiglio' && a.appeso > 0) && !immagina(vista, [[mossa.dir, 0.3], [0, 0.9]]).segno) mossa.fuoco = true;
  // La Difesa si usa solo se non c'è altra via d'uscita.
  if (vivo < 0.35 && vista.caselle.difesa && vista.gatto.ricarica === 0) for (const dir of vista.caselle.difesa === 'scatto' ? [-1, 1] : [0]) {
    const e = prudente([[dir, 0.9]], false, true);
    if (e.vivo > vivo + 0.15) { vivo = e.vivo; mossa = { dir, fuoco: false, difesa: true }; }
  }
  return mossa;
}

// Gioca un livello con una vita sola. Opzioni: livello (da 0), giocatore, gradi, difesa, graffio, scatola,
// senza (lista fra ante, oblo, pozze, letti, robot, vento). Con panico gioca una partita intera di Panico.
function gioca(o, numero) {
  const caso = seme(numero * 7919 + 17), { errore, reazione } = GIOCATORI[o.giocatore || 'pronto'], margine = errore * 1.5;
  const st = o.panico ? L.nuovoPanico(numero, o.difesa || undefined) : L.nuovaPartita(), sbagli = new Map(), senza = o.senza || [];
  if (!o.panico) { st.vite = 1; Object.assign(st.gradi, o.gradi); L.caricaLivello(st, o.livello); }
  for (const k of ['punti', 'viteExtra', 'vitaCaduta', 'intatto']) if (o[k] !== undefined) st[k] = o[k]; // continua una partita
  if (senza.includes('ante')) st.piattaforme = st.piattaforme.filter((p) => p.aspetto !== 'anta');
  if (senza.includes('oblo')) st.oblo = [];
  if (senza.includes('pozze')) st.pozze = [];
  if (senza.includes('letti')) st.letti = [];
  if (senza.includes('robot')) st.robot = null;
  if (senza.includes('vento')) st.vento = null;
  if (!o.panico) { st.caselle.difesa = o.difesa || null; st.caselle.graffio = o.graffio || null; st.scatola = !!o.scatola; }

  const FERMO = { dir: 0, fuoco: false, difesa: false }, ritardo = Math.round(reazione / L.PASSO), coda = [];
  const svago = 0.2 + caso() * 1.6;   // all'inizio si muove a caso, ma senza rischiare: così le partite sono diverse
  const r = { raccolti: 0, difese: 0, morti: [], salite: [] }, fasi = o.panico ? ['pronti', 'gioco', 'colpito'] : ['pronti', 'gioco'];
  let comandi = { ...FERMO }, girovago = 0;
  for (let n = 0; fasi.includes(st.fase) && st.tempoTotale < (o.panico ? o.durata || 3600 : DURATA_MAX); n++) {
    if (n % OGNI === 0 && st.fase === 'gioco') {
      let vista = guarda(st, sbagli, caso, errore);
      if (ritardo) {   // decide sulla scena che si aspetta quando la mossa arriverà alle zampe
        const poi = copia(vista);
        let dir = comandi.dir, k = n;
        for (const c of [...coda, { quando: n + ritardo }]) {
          for (; k < c.quando && poi.fase === 'gioco'; k += 3) L.passo(poi, { dir }, PREVISIONE);
          if (c.mossa) dir = c.mossa.dir;
        }
        if (poi.fase === 'gioco') vista = poi;
      }
      let mossa;
      if (st.tempoTotale < svago) {
        if (n % 48 === 0) girovago = Math.floor(caso() * 3) - 1; else girovago = comandi.dir;
        const sicura = [girovago, 0, -girovago, 1, -1].find((d) => immagina(vista, [[d, 0.3], [0, 0.6]]).vivo >= SALVO);
        mossa = { ...FERMO, dir: sicura ?? decidi(vista, st.oggetti, margine).dir };
      } else mossa = decidi(vista, st.oggetti, margine);
      if (ritardo) coda.push({ quando: n + ritardo, mossa }); else comandi = mossa;
    }
    while (coda.length && coda[0].quando <= n) comandi = coda.shift().mossa;
    L.passo(st, comandi, L.PASSO);
    comandi = { ...comandi, fuoco: false, difesa: false };
    for (const e of st.eventi.splice(0)) {
      if (e.tipo === 'raccolto') r.raccolti++;
      if (e.tipo === 'colpito') r.morti.push(st.livello + 1);
      if (e.tipo === 'livelloSu') r.salite.push(st.tempoTotale);
      if (['scatto', 'pancia', 'soffio'].includes(e.tipo)) r.difese++;
    }
  }
  const morto = st.fase === 'colpito';
  if (morto) {   // chi lo ha toccato: il gomitolo più vicino
    const distanza = (g) => Math.hypot(Math.max(0, Math.abs(g.x - st.gatto.x) - 12), Math.max(0, L.CAMPO.pavimento - 45 - g.y)) - g.r;
    r.da = st.gomitoli.reduce((a, b) => (distanza(b) < distanza(a) ? b : a)).t;
  }
  return Object.assign(r, {
    livello: st.livello + 1, viteRimaste: st.vite,
    vinta: st.fase === 'ripulito', scaduta: st.fase === 'gioco', durata: st.tempoTotale, lanci: st.lanci, colpi: st.colpi,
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

module.exports = { gioca, giocaTutto, GIOCATORI };
