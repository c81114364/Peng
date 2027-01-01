// Le regole del livello finale: la rete, le sue due fasi e i due finali.
const test = require('node:test'), assert = require('node:assert/strict'), L = require('../strumenti/regole.js');
const ULTIMO = L.LIVELLI.length - 1, P = L.CAMPO.pavimento, FERMO = { dir: 0, fuoco: false, difesa: false }, FUOCO = { ...FERMO, fuoco: true }, DIFESA = { ...FERMO, difesa: true };
const avanza = (st, secondi, comandi = FERMO) => { for (let i = 0; i < Math.round(secondi / L.PASSO); i++) L.passo(st, comandi, L.PASSO); };
const finche = (st, vero, comandi = FERMO, max = 20) => { for (let i = 0; i < max / L.PASSO && !vero(st); i++) L.passo(st, comandi, L.PASSO); assert.ok(vero(st), `mai successo: ${st.fase} ${st.rete && st.rete.fa}`); };
const visti = (st) => st.eventi.splice(0).map((e) => e.tipo);
function nelFinale() { const st = L.nuovaPartita(ULTIMO); st.avvistata = true; avanza(st, L.FASI.pronti + 0.1); assert.equal(st.fase, 'gioco'); return st; }
function aMeta() { const st = nelFinale(); st.rete.vita = L.RETE.vita / 2 + 1; L.strappa(st, st.rete.x, 100, 1); return st; } // l'ultimo strappo prima della cattura
function seconda() { const st = aMeta(); finche(st, (s) => s.rete.aspetta !== null); L.passo(st, DIFESA, L.PASSO); finche(st, (s) => s.rete.fa === 'segue' && s.gatto.pancia <= 0); st.eventi.length = 0; return st; }
const cala = (st) => { st.rete.conto = 0; finche(st, (s) => s.rete.fa === 'cala'); };

test('ci si arriva solo finendo il 30: non è sulla mappa, niente gomitoli, niente tempo, solo lo scatto', () => {
  assert.equal(L.LIVELLI.filter((l) => l.finale).length, 1); assert.ok(L.LIVELLI[ULTIMO].finale); assert.equal(L.LIVELLI.filter((l) => l.stanza === L.LIVELLI[ULTIMO].stanza).length, 1);
  const st = L.nuovaPartita(ULTIMO - 1); L.raccogli(st, 'soffio'); avanza(st, 1.2); st.gomitoli = []; finche(st, (s) => s.fase === 'scelta'); L.scegli(st, 'gatto');
  assert.deepEqual([st.livello, st.gomitoli.length, st.piattaforme.length, st.cattura, st.caselle.difesa, !!st.rete], [ULTIMO, 0, 0, null, 'scatto', true]); avanza(st, 3); assert.equal(st.fase, 'gioco', 'senza gomitoli il livello non finisce da solo');
  for (let n = 0; n < ULTIMO; n++) { L.caricaLivello(st, n); assert.equal(st.rete, null); } const p = L.nuovoPanico(ULTIMO + 1); assert.ok(!p.rete);
});

test('la prima volta il gatto vede la rete e soffia; chi riprova comincia subito; si può saltare', () => {
  const st = L.nuovaPartita(ULTIMO); L.annuncia(st); assert.equal(st.fase, 'avvista'); avanza(st, 1); assert.ok(st.rete.y < L.RETE.su); avanza(st, 1); assert.ok(L.soffiaAllaRete(st)); assert.ok(visti(st).includes('soffio'));
  finche(st, (s) => s.fase === 'gioco'); assert.equal(st.rete.y, L.RETE.su); L.caricaLivello(st, ULTIMO); L.annuncia(st); assert.equal(st.fase, 'pronti');
  const svelto = L.nuovaPartita(ULTIMO); L.annuncia(svelto); avanza(svelto, 0.5, FUOCO); assert.equal(svelto.fase, 'avvista', 'non per sbaglio'); avanza(svelto, 0.5, FUOCO); assert.equal(svelto.fase, 'pronti');
});

test('la rete segue il gatto con un po’ di ritardo, avvisa e cala; camminando si fa in tempo a uscire, in tutte e due le fasi e anche dagli angoli', () => {
  const st = nelFinale(); st.gatto.x = 400; avanza(st, 0.5); assert.ok(st.rete.x > 250 && st.rete.x < 330, `${st.rete.x}`);
  for (const crea of [nelFinale, seconda]) for (const x of [18, 60, 230, 442]) {
    const s = crea(); s.gatto.x = x; s.rete.x = Math.max(52, Math.min(408, x)); s.rete.conto = 0; finche(s, (q) => q.rete.fa === 'scossa'); const vita = s.vite;
    avanza(s, 0.35); avanza(s, 1, { ...FERMO, dir: x > 230 ? -1 : 1 }); assert.deepEqual([s.fase, s.vite, s.rete.fa === 'presa'], ['gioco', vita, false], `da ${x}`);
  }
});

test('graffi: strappano la rete dove incontrano la maglia, e danno punti', () => {
  const st = nelFinale(); st.rete.conto = 9; const { vita } = st.rete; L.passo(st, FUOCO, L.PASSO); finche(st, (s) => !s.graffi.length);
  assert.deepEqual([st.rete.vita, st.punti, st.colpi], [vita - 1, L.RETE.punti, 1]); const e = st.eventi.splice(0).find((q) => q.tipo === 'strappo'); assert.ok(Math.abs(e.y - st.rete.y - L.RETE.alta) < 10, 'il fondo del sacco che pende');
  st.rete.x = 60; st.gatto.x = 400; st.graffi = []; L.passo(st, FUOCO, L.PASSO); st.rete.x = 60; finche(st, (s) => !s.graffi.length); assert.equal(st.rete.vita, vita - 1, 'di lato non la tocca');
});

test('presi nella prima fase non c’è niente da fare: si perde una vita e si ricomincia dall’inizio', () => {
  const st = nelFinale(); st.rete.vita -= 5; cala(st); finche(st, (s) => s.rete.fa === 'presa'); const x = st.gatto.x; avanza(st, 0.3, { dir: 1, fuoco: true, difesa: true }); assert.equal(st.gatto.x, x, 'sotto la rete non ci si muove e non si scatta'); assert.equal(st.graffi.length, 0);
  finche(st, (s) => s.fase === 'colpito'); assert.ok(visti(st).includes('persa')); assert.deepEqual([st.vite, st.catturato], [L.VITE_INIZIALI - 1, true]); finche(st, (s) => s.fase === 'pronti'); assert.deepEqual([st.rete.vita, st.rete.seconda, st.caselle.difesa], [L.RETE.vita, false, 'scatto']);
});

test('segue il gatto con il sacco che pende, si rovescia durante l’avviso e cala a bocca in giù; risalendo si raddrizza', () => {
  const st = nelFinale(); assert.deepEqual([st.rete.gira, st.rete.y], [0, L.RETE.su]); st.rete.conto = 0; finche(st, (s) => s.rete.fa === 'scossa'); avanza(st, 0.15); assert.equal(st.rete.gira, 0, 'prima trema'); finche(st, (s) => s.rete.fa === 'cala'); assert.deepEqual([st.rete.gira, st.rete.y], [1, L.RETE.su + L.RETE.giro]);
  st.gatto.x = 430; finche(st, (s) => s.rete.fa === 'sale'); assert.equal(st.rete.gira, 1); avanza(st, 0.2); assert.equal(st.rete.gira, 1, 'non vicino a terra'); finche(st, (s) => s.rete.fa === 'segue'); assert.equal(st.rete.gira, 0);
});

test('a metà la rete lo prende sempre, da ogni punto e anche mentre scatta; all’inizio è uguale a una cattura vera', () => {
  for (const x of [18, 120, 230, 442]) for (const scatta of [false, true]) {
    const st = nelFinale(); st.rete.conto = 9; st.rete.x = 230; st.gatto.x = x; st.rete.vita = L.RETE.vita / 2 + 1; L.strappa(st, 230, 100, 3); assert.equal(st.rete.vita, L.RETE.vita / 2, 'si ferma a metà');
    let t = 0; while (st.rete.fa !== 'presa') { L.passo(st, { dir: x > 230 ? -1 : 1, fuoco: false, difesa: scatta && t === 0 }, L.PASSO); t += L.PASSO; assert.ok(t < 0.7, 'è un attimo'); } assert.ok(Math.abs(st.gatto.x - st.rete.x) < 36, `${x}: ${st.gatto.x} ${st.rete.x}`);
    assert.deepEqual([st.vite, st.intatto, st.caselle.difesa], [L.VITE_INIZIALI, true, 'scatto'], 'non vale come essere toccati');
  }
  const finta = aMeta(), vera = nelFinale(); cala(vera); for (const st of [finta, vera]) { finche(st, (s) => s.rete.fa === 'presa'); avanza(st, L.RETE.tiene - 0.05); } assert.deepEqual([finta.fase, finta.rete.dono < 0], [vera.fase, true]);
});

test('poi cade la pancia all’aria, in fretta: usandola ci si libera e comincia la seconda fase; senza, dopo cinque secondi si perde la vita', () => {
  const st = aMeta(); finche(st, (s) => s.rete.fa === 'presa'); let t = 0; while (st.rete.aspetta === null) { L.passo(st, FERMO, L.PASSO); t += L.PASSO; } assert.ok(t < L.RETE.tiene + 0.5, `${t}`); assert.deepEqual([st.caselle.difesa, L.aspettaPancia(st)], ['pancia', true]);
  avanza(st, 4.8); assert.equal(st.fase, 'gioco'); L.passo(st, DIFESA, L.PASSO); finche(st, (s) => s.rete.fa === 'sale'); assert.deepEqual([st.vite, st.rete.seconda, st.rete.vita, L.aspettaPancia(st)], [L.VITE_INIZIALI, true, L.RETE.vita / 2, false]); assert.ok(st.gatto.ricarica > 13, 'si comincia scoperti');
  const lento = aMeta(); finche(lento, (s) => s.rete.aspetta !== null); avanza(lento, L.RETE.aspetta + 0.05); assert.deepEqual([lento.fase, lento.vite], ['colpito', L.VITE_INIZIALI - 1]);
});

test('seconda fase: la rete è più veloce; la pancia libera se è carica, respinge se la si usa prima, e scarica non salva', () => {
  const corre = (crea) => { const s = crea(); s.rete.fa = 'segue'; s.rete.conto = 9; s.rete.x = 60; s.gatto.x = 430; avanza(s, 0.8); return s.rete.x; }; assert.ok(corre(seconda) > corre(nelFinale) + 30);
  const preso = seconda(); preso.gatto.ricarica = 0; cala(preso); finche(preso, (s) => s.rete.fa === 'presa'); avanza(preso, 0.3); assert.ok(L.aspettaPancia(preso)); const { vita } = preso.rete; avanza(preso, 1, DIFESA); assert.deepEqual([preso.rete.fa, preso.rete.vita, preso.fase], ['sale', vita, 'gioco'], 'da sotto si libera e basta');
  const pronto = seconda(); pronto.gatto.ricarica = 0; cala(pronto); L.passo(pronto, DIFESA, L.PASSO); finche(pronto, (s) => s.rete.fa === 'sale'); assert.equal(pronto.rete.vita, L.RETE.vita / 2 - L.RETE.respinta); assert.ok(visti(pronto).includes('respinta'));
  const scarico = seconda(); assert.ok(scarico.gatto.ricarica > 5); cala(scarico); finche(scarico, (s) => s.rete.fa === 'presa'); avanza(scarico, L.RETE.tiene + 0.1, DIFESA); assert.equal(scarico.fase, 'colpito');
});

test('rotta la rete il gatto scappa fuori dallo schermo ed è libero: le vite avanzate diventano punti e si ricomincia dal primo livello', () => {
  const st = seconda(); st.rete.vita = 1; st.rete.conto = 9; L.passo(st, FUOCO, L.PASSO); finche(st, (s) => s.fase === 'fuga'); const e = visti(st); assert.ok(e.includes('reteRotta')); const { punti, vite } = st;
  finche(st, (s) => s.fase === 'libero'); assert.ok(st.gatto.x > L.CAMPO.w + 40); assert.deepEqual([st.punti, st.vite, st.avanzate], [punti + vite * L.PANICO.vita, 0, vite]); assert.equal(L.riprendi(JSON.parse(JSON.stringify(st.tappa))).livello, 0);
});

const allaCoda = () => { const st = nelFinale(); Object.assign(st.rete, { seconda: true, vita: 0 }); finche(st, (s) => s.fase === 'libero'); st.eventi.length = 0; return st; };
test('la sequenza finale: punti, monologo, ritorno a casa e titoli di coda, un quadro alla volta e da sola fino all’ultimo', () => {
  const st = allaCoda(), visti = []; let prima = -1, ultimo = 0;
  for (let t = 0; st.fase === 'libero'; t += L.PASSO) { assert.ok(t < 200); if (st.coda.n !== prima) { assert.equal(st.coda.n, prima + 1); prima = st.coda.n; visti.push(L.CODA[prima]); ultimo = t; } L.passo(st, FERMO, L.PASSO); }
  assert.deepEqual(visti, L.CODA); assert.equal(st.fase, 'vittoria'); assert.ok(ultimo > 45 && ultimo < 75, `i titoli finiscono dopo ${ultimo.toFixed(0)} secondi`);
  assert.deepEqual([...new Set(L.CODA.map((q) => q.luogo))], ['alba', 'ritorno', 'porta']); assert.deepEqual(L.CODA.filter((q) => q.dice).map((q) => q.dice), ['Libero finalmente!', 'La vastità del mondo è a mia disposizione!', '..........', 'Prima però torno a casa per uno spuntino...']);
  assert.deepEqual(L.CODA.filter((q) => q.nome || q.nota).map((q) => [q.sopra, q.nome, q.sotto, q.nota].filter(Boolean).join(' ')), ['Da un’idea di deepdown', 'Regia deepdown', 'Codice e Grafica Claude Code', 'Suoni Sempre Claude Code', 'E per la prima volta sullo schermo Peng nel ruolo di Peng',
    'Nessun animale virtuale o reale è stato maltrattato durante la realizzazione di questo gioco', 'Le IA invece sono state sfruttate anche durante le feste', 'Grazie per aver giocato!']);
});

test('sequenza finale: graffiando si va avanti di un quadro solo, non per sbaglio, e dopo l’ultimo è finita', () => {
  const st = allaCoda(); avanza(st, 1.5, FUOCO); assert.equal(st.coda.n, 0, 'le scritte dei punti non si saltano per sbaglio'); avanza(st, 1);
  for (let n = 1; n < L.CODA.length; n++) { L.passo(st, FUOCO, L.PASSO); assert.deepEqual([st.fase, st.coda.n], ['libero', n]); L.passo(st, FUOCO, L.PASSO); assert.equal(st.coda.n, n, 'un tocco, un quadro'); avanza(st, 0.5); }
  L.passo(st, FUOCO, L.PASSO); assert.equal(st.fase, 'vittoria');
});

test('sequenza finale: i puntini compaiono uno a uno, e davanti alla porta ogni zampata ha il suo suono, anche quando il giro ricomincia', () => {
  const st = allaCoda(), eventi = { puntino: 0, brontolio: 0, gratta: 0 }; let porta = 0;
  while (porta < 3 * L.GRATTA.giro - 0.01) { L.passo(st, FERMO, L.PASSO); if (L.CODA[st.coda.n].luogo === 'porta') porta += L.PASSO; for (const e of st.eventi.splice(0)) if (e.tipo in eventi) eventi[e.tipo]++; }
  assert.deepEqual(eventi, { puntino: 10, brontolio: 1, gratta: 3 * L.GRATTA.zampate.length });
  L.GRATTA.zampate.forEach((z, i, a) => assert.ok(z + L.GRATTA.dura < (a[i + 2] ?? L.GRATTA.giro), 'la stessa zampa ha finito prima di ricominciare'));
});

test('finite le vite Peng viene portato via: poi si riparte dalla stanza prima, il 29', () => {
  const st = nelFinale(); st.vite = 1; cala(st); finche(st, (s) => s.fase === 'furgone'); avanza(st, L.FASI.furgone + 0.1); assert.equal(st.fase, 'finita'); assert.equal(L.inizioStanza(ULTIMO), ULTIMO - 2);
  const s = L.riprendi(JSON.parse(JSON.stringify(st.tappa))); assert.deepEqual([s.livello, s.vite, s.punti], [ULTIMO - 2, L.VITE_INIZIALI, 0]);
  const svelto = nelFinale(); svelto.vite = 1; cala(svelto); finche(svelto, (q) => q.fase === 'furgone'); avanza(svelto, 1, FUOCO); assert.equal(svelto.fase, 'finita', 'si salta graffiando');
});

test('il gatto non attraversa la rete posata a terra e non resta mai fuori dal campo', () => {
  for (const x of [52, 90, 230, 408]) { const st = nelFinale(); Object.assign(st.rete, { x, conto: 9, fa: 'posa', t: 0, y: P }); st.gatto.x = x < 230 ? x + 90 : x - 90; const lato = Math.sign(st.gatto.x - x); avanza(st, 0.5, { ...FERMO, dir: -lato }); assert.equal(Math.sign(st.gatto.x - x), lato); assert.ok(st.gatto.x >= 18 && st.gatto.x <= L.CAMPO.w - 18); }
});
