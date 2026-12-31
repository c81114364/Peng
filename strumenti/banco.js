/* Banco di prova del bilanciamento: fa giocare molte partite al giocatore automatico e riassume.
   Uso: node strumenti/banco.js [opzioni]. Con --aiuto le elenca. */
'use strict';
const os = require('os');
const { fork } = require('child_process');
const L = require('./regole.js');
const G = require('./giocatore.js');

const AIUTO = `Uso: node strumenti/banco.js [opzioni]

  --livelli 11-16,3     quali livelli (tutti, se manca)
  --partite 40          quante partite per livello
  --giocatore pronto    pronto (reagisce subito) oppure lento (dopo 0,2 secondi)
  --gradi gatto=10,graffio=5
  --difesa scatto       parte con scatto, pancia o soffio
  --graffio doppio      parte con doppio, artiglio o tiragraffi
  --scatola             parte con la scatola addosso
  --senza pozze         toglie ante, oblo, pozze, letti, robot, vento, tappeti, treno, zampilli o retino (anche più d'una, con la virgola)
  --intera gatto,graffio  partite intere, scegliendo quei miglioramenti a rotazione; "nessuno" per non sceglierne
  --panico              partite di Gattastrofe, dal primo livello finché durano le vite
  --da 1000             usa altre partite: serve a ricontrollare un risultato`;

function errore(testo) { console.error(`${testo}\n\n${AIUTO}`); process.exit(1); }

function leggi(argomenti) {
  const o = {}, interruttori = ['scatola', 'panico', 'aiuto'], conValore = ['livelli', 'partite', 'giocatore', 'gradi', 'difesa', 'graffio', 'senza', 'intera', 'da'];
  for (let i = 0; i < argomenti.length; i++) {
    const nome = argomenti[i].replace(/^--/, '');
    if (interruttori.includes(nome)) o[nome] = true;
    else if (conValore.includes(nome) && argomenti[i + 1] !== undefined) o[nome] = argomenti[++i];
    else errore(`Opzione sconosciuta o senza valore: ${argomenti[i]}`);
  }
  if (o.aiuto) { console.log(AIUTO); process.exit(0); }
  const fra = (nome, valore, ammessi) => { if (!ammessi.includes(valore)) errore(`--${nome}: "${valore}" non va bene, scegli fra ${ammessi.join(', ')}`); return valore; };
  const intero = (nome, valore, min, max) => { const n = Number(valore); if (!Number.isInteger(n) || n < min || n > max) errore(`--${nome}: "${valore}" non è un numero fra ${min} e ${max}`); return n; };
  const casella = (nome) => o[nome] && fra(nome, o[nome], Object.keys(L.OGGETTI).filter((k) => L.OGGETTI[k].casella === nome));
  const livelli = (o.livelli || `1-${L.LIVELLI.length}`).split(',').flatMap((p) => {
    const [a, b = a] = p.split('-').map((n) => intero('livelli', n, 1, L.LIVELLI.length));
    return Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i - 1);
  });
  const gradi = Object.fromEntries((o.gradi ? o.gradi.split(',') : []).map((p) => { const [k, v] = p.split('='); return [fra('gradi', k, Object.keys(L.STATISTICHE)), intero('gradi', v, 0, L.GRADO_MAX)]; }));
  return {
    livelli: o.panico ? [0] : livelli, partite: intero('partite', o.partite || 40, 1, 100000), da: intero('da', o.da || 0, 0, 1e6),
    gioco: {
      giocatore: fra('giocatore', o.giocatore || 'pronto', Object.keys(G.GIOCATORI)), gradi,
      difesa: casella('difesa'), graffio: casella('graffio'), scatola: !!o.scatola, panico: !!o.panico,
      senza: o.senza ? o.senza.split(',').map((s) => fra('senza', s, ['ante', 'oblo', 'pozze', 'letti', 'robot', 'vento', 'tappeti', 'treno', 'zampilli', 'retino'])) : [],
      crescita: o.intera && (o.intera === 'nessuno' ? [null] : o.intera.split(',').map((k) => fra('intera', k, Object.keys(L.STATISTICHE)))),
    },
  };
}

/* ---------- riassunto ---------- */

const media = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);

// Percentuale con il suo margine al 95% (Wilson): due righe con margini che si toccano possono essere pari.
function quota(si, tot) {
  const z = 1.96, p = si / tot, d = 1 + z * z / tot, centro = (p + z * z / (2 * tot)) / d;
  const mezzo = z * Math.sqrt(p * (1 - p) / tot + z * z / (4 * tot * tot)) / d;
  return `${String(Math.round(100 * p)).padStart(3)}%  (${Math.round(100 * (centro - mezzo))}-${Math.round(100 * (centro + mezzo))})`.padEnd(15);
}

const conta = (a) => Object.entries(a.reduce((o, k) => { o[k] = (o[k] || 0) + 1; return o; }, {})).map(([k, n]) => `${k} ${n}`).join(', ');

function rigaLivello(nome, r) {
  const vinte = r.filter((x) => x.vinta), morti = r.filter((x) => x.da), extra = [];
  if (r.some((x) => x.difese)) extra.push(`difese ${media(r.map((x) => x.difese)).toFixed(1)}`);
  if (r.some((x) => x.raccolti)) extra.push(`oggetti presi ${media(r.map((x) => x.raccolti)).toFixed(1)}`);
  if (r.some((x) => x.scaduta)) extra.push(`mai finite ${r.filter((x) => x.scaduta).length}`);
  console.log(`${nome.padEnd(9)} ${quota(vinte.length, r.length)} ${media(vinte.map((x) => x.durata)).toFixed(0).padStart(4)} s   ${(100 * media(r.map((x) => x.colpi)) / media(r.map((x) => x.lanci))).toFixed(0).padStart(3)}%      ${String(morti.filter((x) => x.durata < 3).length).padStart(3)}     ${conta(morti.map((x) => x.da).sort())}${extra.length ? ` | ${extra.join(', ')}` : ''}`);
}

function riassumi(o, risultati) {
  if (o.gioco.panico) {
    const r = risultati.flat(), arrivi = r.map((x) => x.livello).sort((a, b) => a - b), punti = r.map((x) => x.punti).sort((a, b) => a - b), perse = r.flatMap((x) => x.morti);
    console.log(`Partite di Gattastrofe finite: ${quota(r.filter((x) => x.vinta).length, r.length).trim()}`);
    console.log(`Livello di arrivo: di solito ${arrivi[arrivi.length >> 1]}, da ${arrivi[0]} a ${arrivi[arrivi.length - 1]}`);
    console.log(`Punti: di solito ${punti[punti.length >> 1]}, da ${punti[0]} a ${punti[punti.length - 1]}; durata media ${(media(r.map((x) => x.durata)) / 60).toFixed(1)} minuti`);
    console.log(`Vite perse ogni dieci livelli: ${conta(perse.sort((a, b) => a - b).map((n) => `${Math.floor((n - 1) / 10) * 10 + 1}-${Math.min(99, Math.floor((n - 1) / 10) * 10 + 10)}:`))}`);
    return;
  }
  if (o.gioco.crescita) {
    const r = risultati.flat(), arrivi = r.map((x) => x.arrivo).sort((a, b) => a - b);
    console.log(`Partite intere finite: ${quota(r.filter((x) => x.vinta).length, r.length).trim()}`);
    console.log(`Livello di arrivo: di solito ${arrivi[arrivi.length >> 1]}, da ${arrivi[0]} a ${arrivi[arrivi.length - 1]}`);
    const punti = r.map((x) => x.punti).sort((a, b) => a - b);
    console.log(`Punti: di solito ${punti[punti.length >> 1]}, da ${punti[0]} a ${punti[punti.length - 1]}; vite date dai punti: ${media(r.map((x) => x.viteExtra)).toFixed(1)} a partita`);
    console.log(`Vite perse per livello (livello: quante): ${conta(r.flatMap((x) => x.morti).sort((a, b) => a - b)).replace(/(\d+) (\d+)/g, '$1: $2')}`);
    return;
  }
  console.log('livello   vinte (margine) durata  a segno  entro 3 s  morti per taglia');
  o.livelli.forEach((l, i) => rigaLivello(String(l + 1), risultati[i]));
  if (o.livelli.length > 1) rigaLivello('insieme', risultati.flat());
}

/* ---------- partite divise fra i processori ---------- */

if (process.send) {
  process.on('message', ({ gioco, riga, numero }) => process.send({ riga, r: (gioco.crescita ? G.giocaTutto : G.gioca)(gioco, numero) }));
  process.send({});
} else {
  const o = leggi(process.argv.slice(2)), righe = o.gioco.crescita ? [0] : o.livelli, risultati = righe.map(() => []);
  const lavori = righe.flatMap((livello, riga) => Array.from({ length: o.partite }, (_, i) => ({ gioco: { ...o.gioco, livello }, riga, numero: o.da + i })));
  let attivi = Math.min(lavori.length, os.availableParallelism());
  for (let i = attivi; i > 0; i--) {
    const f = fork(__filename);
    let finito = false;
    f.on('message', (m) => { if (m.r) risultati[m.riga].push(m.r); const l = lavori.shift(); if (l) f.send(l); else { finito = true; f.disconnect(); } });
    f.on('exit', () => { if (!finito) { console.error('Una partita si è interrotta con un errore: risultati non validi.'); process.exit(1); } if (--attivi === 0) riassumi(o, risultati); });
  }
}
