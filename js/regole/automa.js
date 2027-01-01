/* Peng: il giocatore automatico. Serve al banco di prova (strumenti/) e, fuori dal sito pubblico, per guardarlo giocare dal menu di prova.
   Usa le stesse regole del gioco: immagina le mosse possibili e sceglie. Non è perfetto apposta: stima male le posizioni dei gomitoli
   e può avere un tempo di reazione. */
(function (L) {
  'use strict';
  const { CAMPO, PASSO, OGGETTI, limita, passo, fermi, ritmo } = L;

  // errore = pixel di imprecisione tipica nel vedere un gomitolo, reazione = secondi fra decisione e movimento
  const GIOCATORI = {
    pronto: { errore: 8, reazione: 0 },
    lento: { errore: 5, reazione: 0.2 },
  };
  const PREVISIONE = 1 / 40;   // passo, più grosso di quello del gioco, con cui immagina il futuro
  const OGNI = 8;              // decide una volta ogni 8 passi, cioè 15 volte al secondo
  const SALVO = 9;             // valore di chi arriva vivo in fondo al piano
  const PREGIO = { artiglio: 1, doppio: 2, tiragraffi: 3 }; // non scambia un graffio migliore con uno peggiore

  // Copia su cui immaginare il futuro: non sa quali oggetti cadranno.
  const copiaPartita = (st) => ({
    ...st, panico: st.panico && { ...st.panico }, eventi: [], segni: [], oggetti: [],
    gatto: { ...st.gatto }, caselle: { ...st.caselle },
    gomitoli: st.gomitoli.map((g) => ({ ...g, dentro: null, sopra: [...g.sopra], sotto: [...g.sotto] })), graffi: st.graffi.map((a) => ({ ...a })),
    tempi: st.tempi.map((e) => ({ ...e })), oblo: st.oblo.map((o) => ({ ...o })), letti: st.letti.map((l) => ({ ...l })), cuscini: st.cuscini.map((q) => ({ ...q })),
    robot: st.robot && { ...st.robot }, semaforo: st.semaforo && { ...st.semaforo }, vento: st.vento && { ...st.vento }, treno: st.treno && { ...st.treno }, rete: st.rete && { ...st.rete },
    piattaforme: st.piattaforme.map((p) => ({ ...p, nascosto: null })), bucato: st.bucato.map((b) => ({ ...b, g: { ...b.g, dentro: null } })),
  });

  const daRompere = (st) => st.piattaforme.reduce((s, p) => s + (p.colpi || 0), 0);

  // Che cosa succede seguendo un piano, cioè una lista di [direzione, secondi].
  function immagina(vista, piano, fuoco, difesa) {
    const st = copiaPartita(vista), colpi = vista.colpi, intere = daRompere(vista);
    const esito = (vivo) => ({ vivo, segno: st.colpi > colpi, rotta: daRompere(st) < intere });
    let t = 0;
    for (const [dir, durata] of piano) for (let i = 0; i < durata / PREVISIONE - 1e-9; i++, t += PREVISIONE) {
      passo(st, { dir, fuoco: fuoco && t === 0, difesa: difesa && t === 0 }, PREVISIONE);
      if (st.fase !== 'gioco') return esito(st.fase === 'colpito' ? t : SALVO);
      if (st.rete && st.rete.fa === 'presa' && st.rete.dono === null) return esito(t); // la cattura di metà partita invece fa parte del gioco
    }
    return esito(SALVO);
  }

  // I gomitoli come li vede lui: spostati di un errore che cambia ogni 0,4 secondi.
  function guarda(st, sbagli, caso, errore) {
    const vista = copiaPartita(st), scarto = () => (caso() + caso() + caso() - 1.5) * 2 * errore;
    for (const g of vista.gomitoli) {
      let e = sbagli.get(g.id);
      if (!e || e.fino < st.tempoTotale) sbagli.set(g.id, e = { x: scarto(), y: scarto(), fino: st.tempoTotale + 0.4 });
      g.x = limita(g.x + e.x, g.r, CAMPO.w - g.r);
      g.y = limita(g.y + e.y, g.r, CAMPO.pavimento - g.r);
    }
    return vista;
  }

  // La stessa scena con i gomitoli un po' più vicini al gatto: serve per tenersi un margine.
  function piuVicini(vista, margine) {
    const st = copiaPartita(vista);
    for (const g of st.gomitoli) {
      const d = st.gatto.x - g.x;
      g.x = limita(g.x + Math.sign(d) * Math.min(Math.abs(d), margine), g.r, CAMPO.w - g.r);
    }
    return st;
  }

  function interessa(st, tipo) {
    const o = OGGETTI[tipo], ora = st.caselle[o.casella];
    return tipo === 'scatola' ? !st.scatola : ora !== tipo && !(PREGIO[ora] > PREGIO[tipo]);
  }

  // Il punto più vicino a x da cui un graffio arriva fino a y, se sopra c'è qualcosa che non si rompe e non si sposta.
  function scoperto(vista, x, y) {
    const fissi = vista.piattaforme.filter((p) => !p.colpi && p.y > y && !p.v && !p.turni && p.corsa === undefined && p.angolo === undefined && p.scarto === undefined);
    const libero = (q) => q >= 18 && q <= CAMPO.w - 18 && !fissi.some((p) => q >= p.x && q <= p.x + p.w);
    for (let d = 0; d < 80; d += 2) for (const q of [x - d, x + d]) if (libero(q)) return q;
    return x;
  }

  // Dove conviene stare: vicino a un oggetto utile, altrimenti sotto il gomitolo più vicino.
  function meta(vista, oggetti) {
    const x = vista.gatto.x, utili = oggetti.filter((o) => !o.verso && interessa(vista, o.tipo)); // un topolino in fuga non si riprende
    if (vista.rete && !vista.gomitoli.length) return { x: vista.rete.x, voglia: 0.06 }; // sotto la rete, finché non sta per calare
    if (utili.length) return { x: utili.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a)).x, voglia: 0.12 };
    let scelta = null, vicino = Infinity, diLato = false;
    for (const g of vista.gomitoli) {
      // chi sta sopra un pezzo da rompere è chiuso e non andrà lontano: ci si mette proprio sotto
      const chiuso = vista.piattaforme.some((p) => p.colpi && p.y > g.y && g.x >= p.x && g.x <= p.x + p.w);
      const fra = chiuso ? scoperto(vista, g.x, g.y) : limita(g.x + g.vx * 0.45 * ritmo(vista), g.r, CAMPO.w - g.r), d = Math.abs(fra - x) - g.r;
      if (d < vicino) { vicino = d; scelta = fra; diLato = chiuso && fra !== g.x; }
    }
    if (scelta === null) {   // tutti nel tubo delle lavatrici: aspetta di fianco all'uscita
      const b = vista.bucato[0];
      scelta = b ? vista.oblo[b.a].x + 90 * Math.sign(b.g.vx) : CAMPO.w / 2;
    }
    return { x: scelta, voglia: 0.03, diLato };
  }

  function decidi(vista, oggetti, margine) {
    if (vista.rete) { // sotto la rete usa la furia felina; quando sta per calare sceglie un lato e scappa da quello
      const r = vista.rete, { x } = vista.gatto; if (r.fa === 'presa') return { dir: 0, fuoco: false, difesa: r.aspetta !== null };
      if (['scossa', 'cala'].includes(r.fa)) return { dir: Math.abs(x - r.x) > 75 ? 0 : r.x < 150 ? 1 : r.x > CAMPO.w - 150 || x < r.x ? -1 : 1, fuoco: false, difesa: false };
    }
    const vicini = piuVicini(vista, margine), x = vista.gatto.x, dove = meta(vista, oggetti);
    const prudente = (piano, fuoco, difesa) => {
      const e = immagina(vista, piano, fuoco, difesa);
      if (e.vivo > 0) e.vivo = Math.min(e.vivo, immagina(vicini, piano, fuoco, difesa).vivo);
      return e;
    };
    const libero = vista.graffi.length < (vista.caselle.graffio === 'doppio' ? 2 : 1);
    const passetto = fermi(vista) || dove.diLato ? 16 : 40; // con i gomitoli fermi, o di fianco a una scatola, ci si mette proprio sotto, un passo alla volta
    let mossa = null, migliore = -Infinity, vivo = 0;
    for (const prima of [0, -1, 1]) for (const poi of [0, -1, 1]) for (const fuoco of libero ? [true, false] : [false]) {
      const e = prudente([[prima, 0.3], [poi, 0.6]], fuoco);
      let v = e.vivo >= SALVO ? 100 : e.vivo * 60;
      if (fuoco) v += e.segno ? 14 : e.rotta ? 4 : -7;
      v -= Math.abs(x + prima * passetto - dove.x) * dove.voglia;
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

  // Un giocatore: una funzione che, chiamata a ogni passo del gioco, dice i comandi da dare. caso = numeri a caso fra 0 e 1.
  function nuovoAutoma(chi, caso) {
    const { errore, reazione } = GIOCATORI[chi], margine = errore * 1.5, sbagli = new Map(), ritardo = Math.round(reazione / PASSO), coda = [];
    const FERMO = { dir: 0, fuoco: false, difesa: false };
    const svago = 0.2 + caso() * 1.6;   // all'inizio si muove a caso, ma senza rischiare: così le partite sono diverse
    let comandi = { ...FERMO }, girovago = 0, n = 0;
    return (st) => {
      if (n % OGNI === 0 && st.fase === 'gioco') {
        let vista = guarda(st, sbagli, caso, errore);
        if (ritardo) {   // decide sulla scena che si aspetta quando la mossa arriverà alle zampe
          const poi = copiaPartita(vista);
          let dir = comandi.dir, k = n;
          for (const c of [...coda, { quando: n + ritardo }]) {
            for (; k < c.quando && poi.fase === 'gioco'; k += 3) passo(poi, { dir }, PREVISIONE);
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
      n++;
      const adesso = comandi; comandi = { ...comandi, fuoco: false, difesa: false }; return adesso;
    };
  }

  Object.assign(L, { GIOCATORI, nuovoAutoma });
})(globalThis.Logica = globalThis.Logica || {});
