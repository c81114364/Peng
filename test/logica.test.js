// Prove delle regole: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../strumenti/regole.js');
const P = L.CAMPO.pavimento, C = L.CAMPO.w / 2; // pavimento, e centro del campo da cui parte il gatto

const FERMO = { dir: 0, fuoco: false, difesa: false };
const FUOCO = { dir: 0, fuoco: true, difesa: false };
function avanza(st, s, c = FERMO) { for (let i = 0; i < s / L.PASSO; i++) L.passo(st, c, L.PASSO); }
function inGioco(livello = 0) {
  const st = L.nuovaPartita();
  L.caricaLivello(st, livello);
  avanza(st, 1.2);
  assert.equal(st.fase, 'gioco');
  return st;
}
function svuota(st, tiragraffi) { let n = 0; while (st.gomitoli.length) { L.scoppia(st, st.gomitoli[0], tiragraffi); n++; } return n; }

test('colpi necessari per ogni taglia e per ogni livello', () => {
  for (const [t, n] of [['XL', 31], ['L', 15], ['M', 7], ['S', 3], ['XS', 1]]) {
    const st = inGioco(); st.gomitoli = [L.gomitolo(t, C, 200, 1)];
    assert.equal(svuota(st), n, t);
  }
  [15, 22, 30, 29, 19, 30, 31, 29, 29, 21, 19, 38, 28, 28, 30, 21, 30, 38, 22, 23, 28, 29, 35, 38, 40, 34, 36, 38, 32, 44].forEach((n, i) => assert.equal(svuota(inGioco(i)), n, `livello ${i + 1}`));
});

test('il tiragraffi salta una taglia e si ferma a XS', () => {
  const st = inGioco(); st.gomitoli = [L.gomitolo('L', C, 200, 1)];
  L.scoppia(st, st.gomitoli[0], true);
  assert.deepEqual(st.gomitoli.map((g) => g.t), ['S', 'S']);
  L.scoppia(st, st.gomitoli[0], true);
  assert.deepEqual(st.gomitoli.map((g) => g.t), ['S', 'XS', 'XS']);
});

test('ogni taglia rimbalza sempre alla stessa altezza', () => {
  for (const t of L.TAGLIE) {
    const st = inGioco(); st.invulnerabile = true; st.gomitoli = [L.gomitolo(t, C, 200, 1)];
    avanza(st, 3);
    let min = 1e9; for (let i = 0; i < 6 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); min = Math.min(min, st.gomitoli[0].y); }
    const h = L.CAMPO.pavimento - L.GOMITOLI[t].r - min;
    assert.ok(Math.abs(h - L.GOMITOLI[t].rimbalzo) < 1, `${t}: ${h}`);
  }
});

test('i gomitoli non escono dal campo e non entrano nelle piattaforme', () => {
  L.LIVELLI.forEach((l, n) => { if (l.piattaforme.length) controlla(n); });
});
function controlla(n) {
  const st = inGioco(n); st.invulnerabile = true;
  // con ogni taglia che in quel livello può nascere, da dove partono i suoi gomitoli
  for (const [t, x, y, v] of L.LIVELLI[n].gomitoli) for (const u of L.TAGLIE.slice(0, L.TAGLIE.indexOf(t))) st.gomitoli.push(L.gomitolo(u, x, y, -v));
  for (let i = 0; i < 60 / L.PASSO; i++) {
    L.passo(st, FERMO, L.PASSO);
    for (const g of st.gomitoli) {
      assert.ok(g.x >= g.r - 1e-6 && g.x <= L.CAMPO.w - g.r + 1e-6 && g.y >= g.r - 1e-6 && g.y <= L.CAMPO.pavimento - g.r + 1e-6);
      for (const p of st.piattaforme) if (!p.chiusa && g.cabina !== p.angolo) assert.ok(!(g.x > p.x && g.x < p.x + p.w && g.y > p.y && g.y < p.y + p.h));
    }
  }
}

test('un graffio alla volta, due con il doppio', () => {
  const st = inGioco(); st.gomitoli = [L.gomitolo('XS', 30, 300, 1)]; st.invulnerabile = true;
  L.passo(st, FUOCO, L.PASSO); L.passo(st, FUOCO, L.PASSO);
  assert.equal(st.graffi.length, 1);
  L.raccogli(st, 'doppio'); L.passo(st, FUOCO, L.PASSO); L.passo(st, FUOCO, L.PASSO);
  assert.equal(st.graffi.length, 2);
});

test('artiglio appeso: resta 3 secondi, gli altri spariscono al soffitto', () => {
  const st = inGioco(); st.gomitoli = [L.gomitolo('XS', 30, 300, 1)]; st.invulnerabile = true;
  st.gomitoli[0].vx = 0;
  L.passo(st, FUOCO, L.PASSO); avanza(st, 1); assert.equal(st.graffi.length, 0);
  L.raccogli(st, 'artiglio'); L.passo(st, FUOCO, L.PASSO); avanza(st, 2.5);
  assert.ok(st.graffi[0].appeso > 0);
  avanza(st, 1.5); assert.equal(st.graffi.length, 0);
});

test('artiglio appeso: insistendo si accorcia e riparte subito un graffio nuovo', () => {
  const prepara = () => { const st = inGioco(); st.gomitoli = [L.gomitolo('XS', 30, 300, 1)]; st.gomitoli[0].vx = 0; st.invulnerabile = true; L.raccogli(st, 'artiglio'); L.passo(st, FUOCO, L.PASSO); return st; };
  // appeso: tre colpi lo chiudono, e il terzo ne lancia uno nuovo dalla posizione attuale
  let st = prepara(); avanza(st, 1); assert.ok(st.graffi[0].appeso > 2.5);
  const vecchio = st.graffi[0].id; st.gatto.x = 400;
  L.passo(st, FUOCO, L.PASSO); avanza(st, 0.15); assert.ok(st.graffi[0].appeso > 1.4 && st.graffi[0].appeso < 1.9);
  L.passo(st, FUOCO, L.PASSO); avanza(st, 0.15); assert.equal(st.graffi[0].id, vecchio);
  L.passo(st, FUOCO, L.PASSO); avanza(st, 0.05);
  assert.equal(st.graffi.length, 1); assert.notEqual(st.graffi[0].id, vecchio); assert.equal(st.graffi[0].x, 400);
  // i colpi dati mentre sale non contano: arrivato in alto resta appeso per intero, e solo da lì si accorcia
  st = prepara(); const primo = st.graffi[0].id; for (let i = 0; i < 8; i++) { L.passo(st, FUOCO, L.PASSO); assert.equal(st.graffi[0].appeso, 0, 'sta ancora salendo'); avanza(st, 0.08); }
  while (!st.graffi[0].appeso) L.passo(st, FERMO, L.PASSO);
  assert.equal(st.graffi[0].id, primo); assert.ok(st.graffi[0].appeso > 2.9); assert.ok(!st.eventi.some((e) => e.tipo === 'accorciato'));
  L.passo(st, FUOCO, L.PASSO); assert.ok(st.graffi[0].appeso < 2); assert.ok(st.eventi.some((e) => e.tipo === 'accorciato'));
  // gli altri graffi non si accorciano
  st = inGioco(); st.gomitoli = [L.gomitolo('XS', 30, 300, 1)]; st.gomitoli[0].vx = 0; L.passo(st, FUOCO, L.PASSO); L.passo(st, FUOCO, L.PASSO);
  assert.equal(st.graffi[0].resta, 3);
});

test('contro la parete il gatto risulta fermo anche se si continua a spingere', () => {
  const st = inGioco(); st.gomitoli = [L.gomitolo('XS', 440, 100, 1)]; st.invulnerabile = true; st.gatto.x = 60;
  L.passo(st, { dir: -1 }, L.PASSO); assert.equal(st.gatto.moto, 1);
  for (let i = 0; i < 1 / L.PASSO; i++) L.passo(st, { dir: -1 }, L.PASSO);
  assert.equal(st.gatto.moto, 0);
  L.passo(st, { dir: 1 }, L.PASSO); assert.equal(st.gatto.moto, 1);
});

test('il gesto della zampa parte solo quando parte davvero un graffio', () => {
  for (const [tipo, possibili] of [[null, 1], ['doppio', 2], ['artiglio', 1], ['tiragraffi', 1]]) {
    const st = inGioco(); st.gomitoli = [L.gomitolo('XS', 30, 300, 1)]; st.gomitoli[0].vx = 0; st.invulnerabile = true;
    if (tipo) L.raccogli(st, tipo);
    let gesti = 0;
    for (let i = 0; i < 6 / L.PASSO; i++) {
      const prima = st.gatto.sparo, lanci = st.lanci;
      L.passo(st, i % 9 === 0 ? FUOCO : FERMO, L.PASSO);  // tasto premuto di continuo
      if (st.gatto.sparo > prima) { gesti++; assert.equal(st.lanci, lanci + 1, `${tipo}: gesto a vuoto`); }
    }
    assert.equal(gesti, st.lanci); assert.ok(st.lanci >= possibili * 2);
  }
});

test('piattaforme: la fissa ferma il colpo, la distruttibile si rompe', () => {
  const st = inGioco(2); st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 30, 300, 1)]; st.gomitoli[0].vx = 0;
  st.gatto.x = 100; L.passo(st, FUOCO, L.PASSO); avanza(st, 1);
  assert.equal(st.piattaforme.length, 2);
  st.gatto.x = 350; L.passo(st, FUOCO, L.PASSO); avanza(st, 1);
  assert.deepEqual(st.piattaforme.map((p) => p.aspetto), ['mensola']);
});

test('piattaforme complesse: al primo colpo si rovinano, al secondo si rompono; il telo lascia il portasciugamani', () => {
  for (const [livello, aspetto] of [[8, 'fioriera'], [14, 'telo'], [9, 'vaso']]) {
    const st = inGioco(livello); st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 10, 300, 1)]; st.gomitoli[0].vx = 0;
    const p = st.piattaforme.filter((q) => q.aspetto === aspetto && q.colpi).sort((a, b) => b.y - a.y)[0], alta = p.h, y = p.y; st.gatto.x = p.x + 40; st.eventi = [];
    L.passo(st, FUOCO, L.PASSO); avanza(st, 1);
    assert.ok(st.piattaforme.includes(p) && p.rovinata, aspetto); assert.equal(st.graffi.length, 0, 'il graffio si ferma lì');
    assert.equal(p.h, aspetto === 'telo' ? 7 : alta); assert.equal(p.y, y, 'il piano resta dov’era');
    L.passo(st, FUOCO, L.PASSO); avanza(st, 1); assert.ok(!st.piattaforme.includes(p), aspetto);
    assert.deepEqual(st.eventi.filter((e) => e.aspetto).map((e) => e.tipo), ['crepa', 'rottura']);
  }
  assert.equal(L.LIVELLI[9].piattaforme[1].colpi, 2, 'il livello di partenza non cambia');
});

// Una sola anta, sopra il gatto, e un gomitolo innocuo in un angolo.
function conAnta(chiusa) {
  const st = inGioco(11); st.invulnerabile = true; st.piattaforme = st.piattaforme.filter((p) => p.aspetto === 'anta');
  st.gomitoli = [L.gomitolo('XS', 20, 380, 1)]; st.gomitoli[0].vx = 0;
  Object.assign(st.piattaforme[0], { chiusa, apertura: chiusa ? 0 : 1, conto: L.ANTA.turno }); st.piattaforme.length = 1;
  return [st, st.piattaforme[0]];
}

test('ante: ogni turno si aprono o si chiudono; chiuse lasciano passare, aperte fermano', () => {
  const [st, p] = conAnta(true), cambi = [];
  for (let i = 0, era = true; i < 15 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); if (p.chiusa !== era) { cambi.push(Math.round(i * L.PASSO * 10) / 10); era = p.chiusa; } }
  assert.deepEqual(cambi, [3.5, 7, 10.5, 14]);
  const cima = (chiusa) => { const [s] = conAnta(chiusa); let min = 999; L.passo(s, FUOCO, L.PASSO); for (let i = 0; i < 1 / L.PASSO; i++) { if (s.graffi[0]) min = s.graffi[0].y; L.passo(s, FERMO, L.PASSO); } return min; };
  assert.ok(cima(true) < 5, 'chiusa: il graffio arriva al soffitto'); assert.ok(cima(false) >= 274, 'aperta: si ferma sotto');
  // un gomitolo che cade: attraversa l'anta chiusa, rimbalza su quella aperta
  const caduta = (chiusa) => { const [s, q] = conAnta(chiusa); const g = L.gomitolo('S', C, 120, 1); g.vx = 0; s.gomitoli.push(g); let giu = 0; for (let i = 0; i < 1 / L.PASSO; i++) { L.passo(s, FERMO, L.PASSO); giu = Math.max(giu, g.y); } return giu + g.r - q.y; };
  assert.ok(caduta(true) > 100); assert.ok(caduta(false) < 1);
});

test('ante: quello che passa davanti le blocca, poi riprendono il ritmo', () => {
  // un gomitolo fermo davanti
  let [st, p] = conAnta(true); const g = L.gomitolo('M', C, 264, 1); st.gomitoli.push(g);
  const tieni = (s) => { for (let i = 0; i < s / L.PASSO; i++) { g.x = C; g.y = 264; g.vx = g.vy = 0; L.passo(st, FERMO, L.PASSO); } };
  tieni(4.5); assert.equal(p.chiusa, true, 'non si apre dentro il gomitolo');
  st.gomitoli.pop(); avanza(st, 0.05); assert.equal(p.chiusa, false);
  avanza(st, 2.3); assert.equal(p.chiusa, false); avanza(st, 0.3); assert.equal(p.chiusa, true, 'il ritmo torna quello di prima');
  // l'artiglio al soffitto la tiene chiusa, quello appeso sotto la tiene aperta
  for (const chiusa of [true, false]) {
    [st, p] = conAnta(chiusa); L.raccogli(st, 'artiglio'); avanza(st, 1.5); L.passo(st, FUOCO, L.PASSO);
    avanza(st, 2.5); assert.equal(st.graffi.length, 1); assert.equal(p.chiusa, chiusa);
    avanza(st, 1.4); assert.equal(st.graffi.length, 0); assert.equal(p.chiusa, !chiusa);
  }
});

test('ante: chi resta bloccato a lungo salta il giro, così due ante alternate restano alternate', () => {
  for (const attesa of [0.5, 2, 2.7, 3.4, 4, 6, 9]) {
    const st = inGioco(11); st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 20, 380, 1)]; st.gomitoli[0].vx = 0;
    const p = st.piattaforme.find((q) => q.aspetto === 'anta'), b = { ...p, x: 10, chiusa: true, apertura: 0 }, a = { ...p, x: 320 }, g = L.gomitolo('M', b.x + 60, 264, 1); st.piattaforme = [b, a]; st.gomitoli.push(g); avanza(st, 3);
    for (let i = 0; i < (0.5 + attesa) / L.PASSO; i++) { g.x = b.x + 60; g.y = 264; g.vx = g.vy = 0; L.passo(st, FERMO, L.PASSO); }
    assert.equal(b.chiusa, true); st.gomitoli.pop(); avanza(st, 4);
    let durata = NaN, turni = 0; for (let i = 0; i < 21 / L.PASSO; i++) { const era = b.chiusa; L.passo(st, FERMO, L.PASSO); assert.notEqual(a.chiusa, b.chiusa, `dopo ${attesa} s`); if (era !== b.chiusa) { if (durata) { turni++; assert.ok(Math.abs(durata - L.ANTA.turno) < 0.05, `turno di ${durata}`); } durata = 0; } durata += L.PASSO; }
    assert.ok(turni >= 4);
  }
});

test('ante: focus le ferma, erba gatta le rallenta', () => {
  const [st, p] = conAnta(true);
  L.raccogli(st, 'focus'); avanza(st, 3.9); assert.equal(p.conto, L.ANTA.turno);
  avanza(st, 0.2); p.conto = L.ANTA.turno; L.raccogli(st, 'erba'); avanza(st, 2.5); assert.ok(Math.abs(p.conto - (L.ANTA.turno - 1)) < 0.02, String(p.conto));
});

// Primo livello della lavanderia, con un gomitolo solo che passa davanti all'oblò di sinistra.
function conOblo(t = 'M') {
  const st = inGioco(12); st.invulnerabile = true; st.piattaforme = [];
  const g = L.gomitolo(t, st.oblo[0].x - 40, st.oblo[0].y - 10, 1); g.vy = -60; st.gomitoli = [g];
  return [st, g];
}

test('lavatrici: chi entra in un oblò esce dall’altro, con lo stesso verso e un saltello', () => {
  for (const t of L.TAGLIE) {
    const [st, g] = conOblo(t); let s = 0;
    while (!st.bucato.length && s < 1) { L.passo(st, FERMO, L.PASSO); s += L.PASSO; }
    assert.equal(st.bucato.length, 1, t); assert.equal(st.gomitoli.length, 0); assert.equal(st.fase, 'gioco', 'il livello non finisce con un gomitolo nel tubo');
    let viaggio = 0; while (st.bucato.length) { L.passo(st, FERMO, L.PASSO); viaggio += L.PASSO; }
    assert.ok(Math.abs(viaggio - L.LAVATRICE.viaggio) < 0.02); assert.equal(st.gomitoli[0], g);
    assert.equal(g.x, st.oblo[1].x); assert.equal(g.vx, 105); assert.ok(g.vy < -200);
    avanza(st, 0.7); assert.equal(st.bucato.length, 0, 'non viene ripreso mentre si allontana'); assert.ok(g.x > st.oblo[1].x + 40);
  }
});

test('lavatrici: nel tubo nessuno lo tocca; focus lo ferma, erba gatta lo rallenta', () => {
  const [st] = conOblo(); while (!st.bucato.length) L.passo(st, FERMO, L.PASSO);
  st.gatto.x = st.oblo[0].x; const colpi = st.colpi, b = st.bucato[0];
  L.passo(st, FUOCO, L.PASSO); avanza(st, 0.9); assert.equal(st.colpi, colpi);
  L.raccogli(st, 'focus'); let c = b.conto; avanza(st, 3); assert.equal(b.conto, c);
  avanza(st, 1.1); c = b.conto; L.raccogli(st, 'erba'); avanza(st, 1); assert.ok(Math.abs(c - b.conto - 0.4) < 0.02);
});

test('lavatrici: passa un gomitolo alla volta, poi restano chiuse per qualche secondo', () => {
  const [st] = conOblo(), { viaggio, pausa } = L.LAVATRICE, [a, b] = st.oblo;
  const davanti = (o) => { const g = L.gomitolo('S', o.x - 40, o.y - 10, 1, -60); st.gomitoli = [g]; return g; };
  while (!st.bucato.length) L.passo(st, FERMO, L.PASSO);
  for (const o of [a, b]) { davanti(o); avanza(st, 0.6); assert.equal(st.bucato.length, 1, 'chiuse tutte e due mentre il primo viaggia'); }
  st.gomitoli = [L.gomitolo('XS', C, 380, 1)]; st.eventi = []; while (a.fermo > 0.1) L.passo(st, FERMO, L.PASSO);
  assert.equal(st.bucato.length, 0); davanti(a).x = a.x; avanza(st, 0.2); assert.equal(a.fermo, 0);
  assert.equal(st.bucato.length, 0, 'chi era già davanti non viene preso quando riapre');
  assert.equal(st.eventi.filter((e) => e.tipo === 'riaperta').length, 1);
  davanti(a); avanza(st, 0.6); assert.equal(st.bucato.length, 1); assert.ok(a.fermo > viaggio + pausa - 0.6 && a.fermo === b.fermo);
});

test('lavatrici: due gomitoli appena divisi davanti a un oblò non vengono ripresi subito', () => {
  const [st, g] = conOblo(); g.x = st.oblo[0].x; g.y = st.oblo[0].y; g.libero = false;
  L.scoppia(st, g); avanza(st, 0.5);
  assert.equal(st.gomitoli.length, 2); assert.equal(st.bucato.length, 0);
});

// Bagno senza pericoli e con due pozze fisse: il gatto parte a sinistra della prima.
function conPozza(x) {
  const st = inGioco(14); st.invulnerabile = true; st.piattaforme = []; st.pozze = [{ x: 190, w: 130 }, { x: 325, w: 130 }];
  st.gomitoli = [L.gomitolo('XS', 450, 100, 1)]; st.gomitoli[0].vx = 0; st.gatto.x = x;
  return [st, st.gatto, st.pozze[0]];
}
const SX = { dir: -1 }, DX = { dir: 1 };

test('pozze: all’asciutto ci si ferma di colpo, sul bagnato si scivola per circa 45 pixel', () => {
  const [st, k, p] = conPozza(100);
  avanza(st, 0.2, DX); let da = k.x; avanza(st, 0.5); assert.equal(k.x, da);
  while (k.x < p.x + 10) L.passo(st, DX, L.PASSO);
  da = k.x; L.passo(st, FERMO, L.PASSO); assert.ok(k.scivola); assert.equal(k.moto, 1);
  avanza(st, 0.5); assert.equal(st.eventi.filter((e) => e.tipo === 'scivolata').length, 1, 'un suono solo per scivolata');
  assert.ok(Math.abs(k.x - da - 45) < 2, String(k.x - da)); assert.equal(k.moto, 0); assert.equal(k.scivola, false);
});

test('pozze: chi si gira scivola ancora un po’, chi parte no, e un tocco breve sposta di poco', () => {
  let [st, k, p] = conPozza(250); let da = k.x;
  avanza(st, 0.05, DX); avanza(st, 0.5); assert.ok(k.x - da > 2 && k.x - da < 8, `tocco breve: ${k.x - da}`);
  [st, k, p] = conPozza(100); while (k.x < p.x + 20) L.passo(st, DX, L.PASSO);
  da = k.x; avanza(st, 0.2, SX); assert.ok(k.x > da + 25, 'girandosi va ancora avanti'); assert.equal(k.dir, -1);
  avanza(st, 0.7, SX); assert.ok(k.x < da, 'poi torna indietro');
  // parte quasi subito: in 0,5 s fa almeno l'80% della strada che farebbe all'asciutto
  [st, k] = conPozza(195); da = k.x; avanza(st, 0.5, DX); assert.ok(k.x - da > 80, String(k.x - da));
});

test('pozze: la scivolata finisce sul bordo, e pancia o soffio la fermano', () => {
  let [st, k, p] = conPozza(100); while (k.x < p.x + p.w - 15) L.passo(st, DX, L.PASSO);
  avanza(st, 0.6); assert.ok(k.x > p.x + p.w && k.x < p.x + p.w + 3, String(k.x));
  for (const o of ['pancia', 'soffio']) {
    [st, k, p] = conPozza(100); L.raccogli(st, o); while (k.x < p.x + 20) L.passo(st, DX, L.PASSO);
    L.passo(st, { dir: 0, difesa: true }, L.PASSO); const da = k.x; avanza(st, 0.5); assert.equal(k.x, da, o); assert.equal(k.vx, 0);
  }
  // dopo lo scatto scivola come dopo una corsa, non a velocità di scatto
  [st, k, p] = conPozza(110); L.raccogli(st, 'scatto'); L.passo(st, { dir: 1, difesa: true }, L.PASSO); while (k.scatto > 0) L.passo(st, FERMO, L.PASSO);
  assert.ok(k.x > p.x); const da = k.x; avanza(st, 0.6); assert.ok(k.x - da < 47, String(k.x - da));
});

test('le caselle si sovrascrivono, ognuna per conto suo', () => {
  const st = inGioco();
  for (const o of ['doppio', 'scatola', 'erba', 'tiragraffi', 'scatto', 'focus']) L.raccogli(st, o);
  assert.deepEqual(st.caselle, { graffio: 'tiragraffi', difesa: 'scatto' });
  assert.deepEqual(st.tempi.map((e) => e.tipo), ['erba', 'focus']);
  assert.equal(st.vite, 3); L.raccogli(st, 'vita'); assert.equal(st.vite, 4);
});

test('focus ferma, erba gatta rallenta solo i gomitoli, la durata cresce con la statistica', () => {
  const st = inGioco(); st.invulnerabile = true;
  const x = () => st.gomitoli[0].x;
  L.raccogli(st, 'focus'); let a = x(); avanza(st, 1); assert.equal(x(), a);
  const v = L.velocitaGatto(st), vg = L.velocitaGraffio(st);
  avanza(st, 3.1); L.raccogli(st, 'erba'); a = x(); avanza(st, 1); assert.ok(Math.abs(Math.abs(x() - a) - 42) < 1);
  assert.equal(L.velocitaGatto(st), v); assert.equal(L.velocitaGraffio(st), vg);
  st.gradi.durata = 2; L.raccogli(st, 'focus'); assert.ok(Math.abs(L.effetto(st, 'focus').resto - 4.4) < 1e-9);
  avanza(st, 7.1); assert.deepEqual(st.tempi, []);
});

// Livello 18 con un gomitolo innocuo, il gatto sotto la prima mensola con il cuscino e la mensola già rotta da un graffio.
function conCuscino(...oggetti) {
  const st = inGioco(17); st.gomitoli = [L.gomitolo('XS', 451, 500, 1)]; st.gomitoli[0].vx = 0; st.gatto.x = 76;
  for (const o of oggetti) L.raccogli(st, o);
  L.passo(st, FUOCO, L.PASSO); while (!st.cuscini.length) L.passo(st, FERMO, L.PASSO);
  assert.equal(st.piattaforme.length, 2, 'la mensola si rompe con un colpo'); st.eventi = []; return st;
}
const piume = (st) => st.eventi.filter((e) => e.tipo === 'piume');

test('cuscino: rotta la mensola cade; a terra, o colpito al volo, si rompe e ne escono due XS', () => {
  let st = conCuscino(); avanza(st, 0.45, DX); while (st.cuscini.length) L.passo(st, FERMO, L.PASSO);
  assert.equal(st.fase, 'gioco', 'spostandosi ci si salva'); assert.deepEqual(st.gomitoli.map((g) => g.t), ['XS', 'XS', 'XS']); assert.ok(piume(st)[0].y > P - 32, 'si rompe a terra');
  avanza(st, 0.3); assert.ok(st.gomitoli[1].x < 76 && st.gomitoli[2].x > 76, 'uno per parte');
  st = conCuscino(); L.passo(st, FUOCO, L.PASSO); while (st.cuscini.length) L.passo(st, FERMO, L.PASSO);
  assert.ok(piume(st)[0].y < P - 72, 'si rompe in aria'); assert.equal(st.gomitoli.length, 3); assert.equal(st.graffi.length, 0, 'il graffio finisce lì'); assert.equal(st.fase, 'gioco');
});

test('cuscino: chi resta sotto viene colpito dalle XS; la scatola para, lo scatto lo attraversa, il focus lo ferma', () => {
  let st = conCuscino(); avanza(st, 1.2); assert.equal(st.fase, 'colpito'); assert.equal(st.vite, 2);
  st = conCuscino('scatola'); avanza(st, 0.9); assert.equal(st.fase, 'gioco'); assert.equal(st.scatola, false); assert.equal(st.vite, 3);
  st = conCuscino('pancia'); L.passo(st, { dir: 0, difesa: true }, L.PASSO); avanza(st, 1); assert.equal(st.fase, 'gioco'); assert.equal(piume(st).length, 1);
  st = conCuscino('scatto'); while (st.cuscini[0].y < P - 87) L.passo(st, FERMO, L.PASSO); L.passo(st, { dir: 1, difesa: true }, L.PASSO); avanza(st, 0.5, DX); assert.equal(st.fase, 'gioco'); assert.ok(piume(st)[0].y > P - 32, 'si rompe a terra, non addosso');
  st = conCuscino('focus'); const y = st.cuscini[0].y; avanza(st, 2); assert.equal(st.cuscini[0].y, y); assert.equal(st.fase, 'gioco');
});

test('cuscino in caduta: il livello non finisce finché non si rompe e le sue XS non sono state colpite', () => {
  const st = conCuscino(); st.gomitoli = []; avanza(st, 0.45, DX); assert.equal(st.fase, 'gioco');
  while (st.cuscini.length) L.passo(st, FERMO, L.PASSO); assert.equal(st.gomitoli.length, 2); st.gomitoli = []; L.passo(st, FERMO, L.PASSO); assert.equal(st.fase, 'ripulito');
});

test('cassa, quadri e assicelle tengono chiusi i gomitoli finché non si rompono', () => {
  for (const [n, fondo] of [[6, 332], [13, 70], [16, 384]]) {
    const st = inGioco(n); st.invulnerabile = true;
    for (let i = 0; i < 40 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); assert.ok(st.gomitoli.every((g) => g.y + g.r < fondo + 0.5), `livello ${n + 1}`); }
    const usciti = new Set(), quanti = st.gomitoli.length + st.bucato.length; st.piattaforme = st.piattaforme.filter((p) => !p.colpi);
    for (let i = 0; i < 6 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); for (const g of st.gomitoli) if (g.y + g.r > P - 12) usciti.add(g.id); }
    assert.equal(usciti.size, quanti, `livello ${n + 1}: escono`);
  }
});

test('cassa e quadri: ogni graffio rompe solo il pezzo che tocca, dal basso verso l’alto, coperchio compreso', () => {
  for (const [n, centro, lato, fila] of [[6, 350, 248, 9], [16, 98, 20, 7]]) {
    for (const [x, colpi] of [[centro, 2], [lato, fila]]) {
      const st = inGioco(n); st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 451, 500, 1)]; st.gomitoli[0].vx = 0; st.gatto.x = x;
      assert.ok(st.piattaforme.every((p) => p.colpi === 1), 'si rompe tutto');
      for (let k = 0; k < colpi; k++) {
        const prima = [...st.piattaforme], basso = prima.filter((p) => x > p.x && x < p.x + p.w).sort((a, b) => b.y - a.y)[0];
        L.passo(st, FUOCO, L.PASSO); avanza(st, 1); assert.deepEqual(prima.filter((p) => !st.piattaforme.includes(p)), [basso]);
      }
      assert.ok(!st.piattaforme.some((p) => x > p.x && x < p.x + p.w), 'colonna libera');
    }
  }
});

// Livello lasciato andare da solo: a che secondo ogni gomitolo tocca terra per la prima volta.
function arrivi(n, secondi, prepara) {
  const st = inGioco(n), visti = new Map(); st.invulnerabile = true; if (prepara) prepara(st);
  for (let i = 1; i < secondi / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); for (const g of st.gomitoli) if (g.y + g.r > P - 12 && !visti.has(g.id)) visti.set(g.id, i * L.PASSO); }
  return { quando: [...visti.values()], chi: visti };
}

test('scatoloni e ceste: i gomitoli restano dentro per un po’, poi scavalcano da soli; l’M dello scatolone alto no', () => {
  for (const [n, escono] of [[4, 'SSSS'], [8, 'MM']]) {
    let st; const t = arrivi(n, 60, (x) => { st = x; st.gomitoli = st.gomitoli.filter((g) => g.t !== 'L'); }), giu = st.gomitoli.filter((g) => t.chi.has(g.id));
    assert.equal(giu.map((g) => g.t).join(''), escono, `livello ${n + 1}: ${t.quando}`); assert.ok(t.quando[0] > 15, `livello ${n + 1}: ${t.quando}`);
  }
});

test('canna fumaria: le XS scendono da sole poche alla volta; aprendo una scorciatoia arrivano prima', () => {
  const soloXS = (st) => { st.gomitoli = st.gomitoli.filter((g) => g.t === 'XS'); }, t = arrivi(5, 50, soloXS).quando;
  assert.ok(t[0] > 3 && t[0] < 6 && t.length >= 12, String(t)); assert.ok(t.every((x, i) => !t[i + 3] || t[i + 3] - x > 0.3), String(t));
  const corto = arrivi(5, 50, (st) => { soloXS(st); st.piattaforme = st.piattaforme.filter((p) => p.x < 164 || p.x >= 202); }).quando;
  assert.ok(corto[7] < t[7] / 2, `${corto} contro ${t}`);
});

test('graticcio: ogni cella tiene il suo gomitolo; rotto il listello sotto, cade solo quello', () => {
  const st = inGioco(7), cella = (g) => [Math.floor((g.x - 75) / 100), Math.floor((g.y - 50) / 88)].join(), chiusi = st.gomitoli.filter((g) => g.x > 75), prima = chiusi.map(cella); st.invulnerabile = true;
  for (let i = 0; i < 30 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); assert.deepEqual(chiusi.map(cella), prima); }
  st.piattaforme = st.piattaforme.filter((p) => !(p.y === 314 && p.x < 175)); avanza(st, 3);
  assert.deepEqual(chiusi.filter((g) => g.y > 330).map((g) => prima[chiusi.indexOf(g)]), ['0,2', '0,2']);
});

test('ceste in contrappeso: una scende e l’altra sale; portano con sé l’artiglio appeso; focus le ferma', () => {
  const st = inGioco(8), quota = (corsa) => st.piattaforme.find((p) => p.corsa === corsa); st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 451, 500, 1)]; st.gomitoli[0].vx = 0;
  const [a, b] = [quota(90), quota(-90)], da = a.base; avanza(st, L.CARRUCOLA.periodo / 4 - st.corda);
  assert.ok(Math.abs(a.y - da - 90) < 0.1 && Math.abs(b.y - da + 90) < 0.1); assert.ok(st.piattaforme.filter((p) => p.corsa === 90).every((p) => Math.abs(p.y - p.base - 90) < 0.1), 'tutti i pezzi insieme');
  st.gatto.x = 104; L.raccogli(st, 'artiglio'); st.piattaforme.forEach((p) => { if (p.corsa) p.colpi = 0; }); // indistruttibile, solo per appendersi
  L.passo(st, FUOCO, L.PASSO); avanza(st, 1); const g = st.graffi[0], fondo = st.piattaforme.find((p) => p.corsa === 90 && g.x >= p.x && g.x <= p.x + p.w && p.w > 20);
  for (let i = 0; i < 100; i++) { L.passo(st, FERMO, L.PASSO); assert.equal(g.y, fondo.y + fondo.h); }
  L.raccogli(st, 'focus'); const fermo = a.y; avanza(st, 2); assert.equal(a.y, fermo);
  assert.ok(L.LIVELLI[8].piattaforme.every((p) => !p.corsa || p.y === p.base), 'il livello di partenza non cambia');
});

test('ceste in contrappeso: un graffio non passa mai attraverso una cesta che gli scende incontro', () => {
  for (let k = 0; k < 60; k++) {
    const st = inGioco(8); st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 451, 500, 1)]; st.gomitoli[0].vx = 0; st.gatto.x = 104; avanza(st, k * 0.05);
    const prima = [...st.piattaforme]; L.passo(st, FUOCO, L.PASSO); avanza(st, 1); const rotti = prima.filter((p) => !st.piattaforme.includes(p));
    assert.equal(rotti.length, 1); assert.ok(rotti[0].w > 20, 'si rompe il fondo');
  }
});

// Aspirapolvere da solo: gomitolo innocuo in un angolo, gatto dove serve.
function conRobot(gatto, robot, dir = 1) {
  const st = inGioco(18); st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 451, 500, 1)]; st.gomitoli[0].vx = 0; st.gatto.x = gatto; Object.assign(st.robot, { x: robot, dir }); return st;
}

test('aspirapolvere: va da parete a parete, e se trova il gatto torna indietro', () => {
  let st, max = 0; for (const [gatto, robot, dir, muro] of [[400, 120, -1, 24], [60, 340, 1, 436]]) {
    st = conRobot(gatto, robot, dir); let vicino = 1e9; for (let i = 0; i < 2 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); vicino = Math.min(vicino, Math.abs(st.robot.x - muro)); } assert.ok(vicino < 1, String(vicino)); assert.equal(st.robot.dir, -dir);
  }
  st = conRobot(400, 200); for (let i = 0; i < 4 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); max = Math.max(max, st.robot.x); } assert.ok(max > 360 && max < 366, String(max)); assert.equal(st.robot.dir, -1);
  st = conRobot(60, 30); for (let i = 0; i < 3 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); assert.ok(st.robot.x >= 24 && st.robot.x <= 60); } // stretto fra il gatto e la parete
});

test('aspirapolvere: mangia solo gli oggetti a terra, e il gatto li protegge standogli davanti', () => {
  let st = conRobot(400, 100); L.lasciaOggetto(st, 'scatola', 200, P - 15); L.lasciaOggetto(st, 'focus', 260, 40); st.eventi = []; avanza(st, 1.2);
  assert.deepEqual(st.oggetti.map((o) => o.tipo), ['focus'], 'quello in aria resta'); assert.deepEqual(st.eventi.filter((e) => e.tipo === 'mangiato').map((e) => e.oggetto), ['scatola']); assert.equal(st.scatola, false); assert.equal(st.robot.tipo, 'scatola'); assert.ok(st.robot.gusto > 0);
  st = conRobot(300, 100); L.lasciaOggetto(st, 'vita', 340, P - 15); avanza(st, 5); assert.equal(st.oggetti.length, 1); assert.equal(st.robot.dir, -1);
});

test('aspirapolvere: fermo con il focus, lento con l’erba gatta, spento a livello finito', () => {
  for (const [oggetto, strada] of [[null, 80], ['erba', 32], ['focus', 0]]) { const st = conRobot(400, 100); if (oggetto) L.raccogli(st, oggetto); avanza(st, 1); assert.ok(Math.abs(st.robot.x - 100 - strada) < 1, `${oggetto} ${st.robot.x}`); }
  const st = conRobot(400, 100); L.lasciaOggetto(st, 'vita', 150, P - 15); st.gomitoli = []; L.passo(st, FERMO, L.PASSO); assert.equal(st.fase, 'ripulito'); const x = st.robot.x; avanza(st, 1.8); assert.equal(st.robot.x, x); assert.equal(st.oggetti.length, 1);
  L.caricaLivello(st, 0); assert.equal(st.robot, null); avanza(st, 2); // negli altri livelli non c'è
});

test('corridoio: ogni graffio accorcia un filo, ogni sportello libera solo la sua colonna', () => {
  let st = inGioco(18); st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 451, 500, 1)]; st.gomitoli[0].vx = 0; const filo = () => st.piattaforme.filter((p) => p.x === 104).length; st.gatto.x = 110;
  for (const resta of [12, 11]) { L.passo(st, { dir: 0, fuoco: true }, L.PASSO); avanza(st, 0.6); assert.equal(filo(), resta); } assert.equal(st.piattaforme.length, 74);
  st = inGioco(19); st.invulnerabile = true; st.gomitoli = st.gomitoli.filter((g) => g.t === 'XS'); st.gatto.x = 180; L.passo(st, { dir: 0, fuoco: true }, L.PASSO); st.graffi[0].x = 180; avanza(st, 0.6); st.gatto.x = 60; avanza(st, 6);
  assert.equal(st.piattaforme.filter((p) => p.aspetto === 'sportello').length, 6); assert.equal(st.gomitoli.filter((g) => g.y > 325).length, 2); assert.equal(st.gomitoli.filter((g) => g.y < 305).length, 6);
});

// Vento da solo: un gomitolo in aria, lontano da tutto.
function colVento(t, x, verso) { const st = inGioco(20); st.invulnerabile = true; st.piattaforme = []; st.gomitoli = [L.gomitolo(t, x, 200, verso)]; st.vento.t = 0; return st; }
const finoA = (st, t) => { while (st.vento.t < t - 1e-9) L.passo(st, FERMO, L.PASSO); };

test('vento: calma, avviso, raffica, e la volta dopo dall’altra parte', () => {
  const V = L.VENTO, st = colVento('S', C, 1), giro = V.calma + V.avviso + V.raffica, visti = []; let massimo = 0;
  for (let i = 0; i < 2 * giro / L.PASSO + 5; i++) { st.eventi = []; L.passo(st, FERMO, L.PASSO); for (const e of st.eventi) if (e.dir) visti.push([e.tipo, e.dir]); massimo = Math.max(massimo, st.vento.soffio); if (st.vento.t < V.calma + V.avviso) assert.equal(st.vento.soffio, 0); }
  assert.deepEqual(visti, [['avviso', 1], ['raffica', 1], ['avviso', -1], ['raffica', -1]]); assert.equal(massimo, 1);
});

test('vento: sposta i piccoli più dei grandi, non ferma né inverte nessuno e non tocca il gatto', () => {
  const V = L.VENTO, strada = (t, verso) => { const st = colVento(t, C, verso); finoA(st, V.calma + V.avviso + V.sale); st.gatto.x = 300; const g = st.gomitoli[0]; g.x = C; g.y = 200; g.vx = 105 * verso; for (let i = 0; i < 60; i++) L.passo(st, FERMO, L.PASSO); assert.equal(st.gatto.x, 300); assert.equal(Math.sign(g.vx), verso); return (g.x - C) * verso * 2; };
  for (const t of L.TAGLIE) { const spinta = 45 * V.leggero[t]; assert.ok(Math.abs(strada(t, 1) - 105 - spinta) < 1, t); assert.ok(Math.abs(strada(t, -1) - 105 + spinta) < 1, t); }
  for (const l of L.LIVELLI) if (l.vento) assert.ok(l.vento * Math.max(...Object.values(V.leggero)) < 80, 'contro vento si va piano, ma si va');
});

test('vento: fermo con il focus, più lento con l’erba gatta, assente negli altri livelli', () => {
  for (const [oggetto, passa] of [[null, 1], ['erba', 0.4], ['focus', 0]]) { const st = colVento('S', C, 1); if (oggetto) L.raccogli(st, oggetto); avanza(st, 1); assert.ok(Math.abs(st.vento.t - passa) < 0.02, `${oggetto} ${st.vento.t}`); }
  const st = colVento('S', C, 1); L.caricaLivello(st, 0); assert.equal(st.vento, null); avanza(st, 2);
});

test('vento: sposta gli oggetti che cadono e, meno, quelli appoggiati; fermi col focus e a livello finito', () => {
  const V = L.VENTO, prova = (x, y, prepara) => { const st = colVento('XS', 440, 1); st.gomitoli[0].vx = 0; st.gatto.x = 30; finoA(st, V.calma + V.avviso + V.sale); L.lasciaOggetto(st, 'scatto', x, y); const o = st.oggetti[0]; if (prepara) prepara(st, o); avanza(st, 0.05); const da = o.x; avanza(st, 1); return o.x - da; };
  const terra = (st, o) => { o.terra = true; o.y = L.CAMPO.pavimento - L.OGGETTO.r; }, spinta = L.LIVELLI[20].vento;
  assert.ok(Math.abs(prova(C, 100) - spinta * V.inAria) < 0.5); assert.ok(Math.abs(prova(C, 0, terra) - spinta * V.aTerra) < 0.5); assert.ok(V.aTerra < V.inAria);
  assert.ok(prova(C, 100, (st) => { st.vento.dir = -1; }) < -20, 'segue il verso del vento');
  assert.ok(Math.abs(prova(C, 185, (st) => { st.piattaforme = [{ x: C - 40, y: 200, w: 80, h: 12, aspetto: 'mensola' }]; }) - spinta * V.aTerra) < 0.5, 'scivola anche su una piattaforma');
  assert.equal(prova(C, 100, (st) => L.raccogli(st, 'focus')), 0); assert.ok(Math.abs(prova(C, 100, (st) => L.raccogli(st, 'erba')) - spinta * V.inAria * 0.4) < 0.5);
  assert.equal(prova(C, 0, (st, o) => { terra(st, o); st.gomitoli = []; }), 0, 'livello finito'); assert.equal(prova(L.CAMPO.w - 18, 0, terra), 0, 'contro la parete si ferma');
});

test('vento: un oggetto fermo su una scatola che non si rompe viene buttato giù, e a terra dura quanto gli altri', () => {
  for (const n of [20, 21]) for (const p of L.LIVELLI[n].piattaforme.filter((q) => !q.colpi)) {
    const st = inGioco(n); st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 12, 590, 1)]; st.gomitoli[0].vx = 0; st.gatto.x = p.x > C ? 20 : 440; st.vento.dir = p.x > C ? -1 : 1; finoA(st, L.VENTO.calma + L.VENTO.avviso);
    L.lasciaOggetto(st, 'scatto', p.x + p.w / 2, p.y - L.OGGETTO.r); const o = st.oggetti[0]; avanza(st, 0.1); assert.ok(o.su); st.piattaforme = st.piattaforme.filter((q) => q.x === p.x && q.y === p.y);
    avanza(st, 2.2); assert.ok(!o.su && o.y > p.y, `livello ${n + 1}, scatola a ${p.x},${p.y}`); assert.ok(o.resta > 5.9);
  }
});

test('tetto: le casette e le tegole si rompono, le scatole e l’ardesia no', () => {
  for (const [x, graffi, resta] of [[80, 1, 31], [40, 1, 31], [40, 2, 31], [40, 3, 31]]) { const st = inGioco(20); st.vento.forza = 0; st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 451, 500, 1)]; st.gomitoli[0].vx = 0; st.gatto.x = x; for (let i = 0; i < graffi; i++) { L.passo(st, FUOCO, L.PASSO); avanza(st, 1); } assert.equal(st.piattaforme.length, resta, `da ${x}, ${graffi} graffi`); } // a 40 la casetta, poi la scatola che ha sopra
  for (const [x, resta] of [[98, 7], [142, 6], [230, 7]]) { const st = inGioco(21); st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 451, 500, 1)]; st.gomitoli[0].vx = 0; st.gatto.x = x; L.passo(st, FUOCO, L.PASSO); avanza(st, 0.9); assert.equal(st.piattaforme.length, resta, `da ${x}`); }
});

test('tettoia: durante la raffica i gomitoli scendono il più delle volte dalla parte del vento', () => {
  let con = 0, contro = 0;
  for (const t of ['M', 'S', 'XS']) for (let i = 0; i < 120; i++) {
    const st = inGioco(21), g = L.gomitolo(t, 100 + (i * 37) % 260, 90 + (i * 13) % 60, i % 2 ? 1 : -1); st.invulnerabile = true; st.gomitoli = [g]; st.vento.t = (i * 0.37) % 7.4; st.vento.dir = i % 4 < 2 ? 1 : -1;
    for (let k = 0; k < 20 / L.PASSO; k++) { L.passo(st, FERMO, L.PASSO); if (g.y > 340) { if (st.vento.soffio > 0.5) { if (Math.sign(g.x - C) === st.vento.dir) con++; else contro++; } break; } }
  }
  assert.ok(con > 1.7 * contro && con + contro > 100, `${con} con il vento, ${contro} contro`);
});

test('vicolo: dalle stanze sospese escono da soli solo i piccoli; rotto il pavimento cade anche l’M; l’L resta nel pozzo finché reggono le assicelle', () => {
  const fuori = (t, x, togli, secondi) => { const st = inGioco(22); st.invulnerabile = true; st.piattaforme = st.piattaforme.filter((p) => !togli(p)); st.gomitoli = [L.gomitolo(t, x, 160, 1)]; for (let i = 0; i < secondi / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); if (st.gomitoli[0].y > 340) return true; } return false; };
  const nessuno = () => false, bancali = (p) => p.aspetto === 'bancale', assicelle = (p) => p.aspetto === 'assicella';
  for (const x of [90, 110, 130]) assert.deepEqual([fuori('XS', x, nessuno, 30), fuori('S', x, nessuno, 30), fuori('M', x, nessuno, 60), fuori('M', x, bancali, 10)], [true, true, false, true], `da ${x}`);
  assert.deepEqual([fuori('L', 230, nessuno, 60), fuori('L', 230, assicelle, 10)], [false, true]);
});

test('vicolo: nel muro ogni taglia ha la sua fessura, e i grandi restano dalla loro parte', () => {
  const cambi = (t) => { let n = 0; for (let k = 0; k < 8; k++) { const st = inGioco(23); st.invulnerabile = true; st.gomitoli = [L.gomitolo(t, 60 + k * 9, 300 + k * 11, k % 2 ? 1 : -1)]; let lato = -1; for (let i = 0; i < 40 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); const x = st.gomitoli[0].x - C, l = Math.abs(x) > 30 ? Math.sign(x) : lato; if (l !== lato) { n++; lato = l; } } } return n; };
  for (const t of ['XL', 'L']) assert.equal(cambi(t), 0, t);
  for (const t of ['M', 'S', 'XS']) assert.ok(cambi(t) >= 16, `${t}: ${cambi(t)}`); // almeno tre volte al minuto
});

test('strada: i cartelli scorrono ognuno dalla sua parte, rientrano solo quando sono fuori, e il tempo della stanza li rallenta o li ferma', () => {
  for (const n of [25]) {
    const st = inGioco(n), mobili = st.piattaforme.filter((p) => p.v), W = L.CAMPO.w; st.invulnerabile = true; assert.ok(mobili.length >= 3);
    for (let i = 0; i < 40 / L.PASSO; i++) {
      const prima = mobili.map((p) => p.x); L.passo(st, FERMO, L.PASSO);
      mobili.forEach((p, k) => { const d = p.x - prima[k]; if (Math.abs(d) > 1) assert.ok([prima[k], p.x].every((x) => x <= 1 - p.w || x >= W - 1), `livello ${n + 1}: da ${prima[k]} a ${p.x}`); else assert.ok(Math.abs(d - p.v * L.PASSO) < 1e-6); });
      for (const p of mobili) for (const q of mobili) if (p !== q && p.y === q.y) assert.ok(Math.abs(p.x - q.x) >= p.w + 40, 'non si raggiungono mai');
    }
    const p = mobili[0]; p.x = 100; L.raccogli(st, 'erba'); let x = p.x; avanza(st, 1); assert.ok(Math.abs(p.x - x - p.v * L.ritmo(st)) < 0.5, 'con l’erba gatta vanno piano come i gomitoli');
    L.raccogli(st, 'focus'); x = p.x; avanza(st, 1); assert.equal(p.x, x);
    assert.ok(L.LIVELLI[n].piattaforme.every((q) => !q.v || q.x < 700), 'il livello di partenza non cambia');
  }
});

test('strada: un cartello porta con sé l’oggetto fino alla parete; l’artiglio appeso invece resta sul muro', () => {
  const st = inGioco(25), p = st.piattaforme.find((q) => q.v); st.invulnerabile = true; Object.assign(p, { y: 215, v: 45 }); st.gomitoli = [L.gomitolo('XS', 451, 500, 1)]; st.gomitoli[0].vx = 0; st.piattaforme = [p]; p.colpi = 0; p.x = 200;
  st.oggetti = []; L.lasciaScelti(st, ['lisca'], 260, 150); const o = st.oggetti[0]; avanza(st, 1.5); const scarto = o.x - p.x; avanza(st, 2); assert.ok(Math.abs(o.x - p.x - scarto) < 0.5 && o.y === p.y - 15, 'viaggia con lui');
  o.resta = 60; p.x = 430 - p.w / 2; o.x = 430; for (let i = 0; i < 4 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); assert.ok(o.x <= L.CAMPO.w - 18); } assert.ok(o.y > p.y, 'uscito il cartello, cade');
  p.x = 200; st.gatto.x = 280; L.raccogli(st, 'artiglio'); L.passo(st, FUOCO, L.PASSO); avanza(st, 1); const a = st.graffi[0], dove = [a.x, a.y]; assert.equal(a.y, p.y + p.h); avanza(st, 1.5); assert.deepEqual([a.x, a.y], dove); assert.ok(p.x > 260);
});

test('strada, livello 25: il semaforo diventa rosso con un graffio, ferma tutto e poi si ricarica; intanto i graffi si fermano lì', () => {
  const st = inGioco(24), g = st.gomitoli[0], graffia = () => { st.gatto.x = 230; L.passo(st, FUOCO, L.PASSO); while (st.graffi.some((a) => !a.appeso)) L.passo(st, FERMO, L.PASSO); }; st.gomitoli = [g]; st.invulnerabile = true;
  assert.deepEqual(st.semaforo, { luce: 'verde', t: 0 }); avanza(st, 2); assert.equal(st.semaforo.luce, 'verde', 'da solo non cambia mai'); g.x = 60; g.vx = Math.abs(g.vx); graffia(); assert.equal(st.semaforo.luce, 'rosso'); assert.equal(st.graffi.length, 0);
  const dove = [g.x, g.y], conto = st.cattura; avanza(st, L.SEMAFORO.rosso - 0.05); assert.deepEqual([g.x, g.y, st.cattura, L.ritmo(st)], [...dove, conto, 0]); avanza(st, 0.1); assert.equal(st.semaforo.luce, 'giallo'); assert.notEqual(g.x, dove[0]); assert.ok(st.cattura < conto);
  g.x = 60; const resta = st.semaforo.t; L.raccogli(st, 'artiglio'); graffia(); assert.equal(st.semaforo.luce, 'giallo', 'finché è giallo non serve colpirlo'); assert.ok(st.semaforo.t < resta); const s = st.piattaforme[0]; assert.equal(st.graffi[0].y, s.y + s.h, 'l’artiglio ci resta appeso');
  st.graffi = []; L.raccogli(st, 'focus'); const t = st.semaforo.t; avanza(st, 1); assert.equal(st.semaforo.t, t, 'con il focus non si ricarica'); st.tempi = []; avanza(st, t + 0.05); assert.equal(st.semaforo.luce, 'verde'); graffia(); assert.equal(st.semaforo.luce, 'rosso');
  L.caricaLivello(st, 24); assert.equal(st.semaforo.luce, 'verde'); L.caricaLivello(st, 25); assert.equal(st.semaforo, null);
});

test('strada, livello 25: con il rosso i gomitoli fermi si attraversano, e chi ci è dentro quando riparte è al sicuro finché non ne esce', () => {
  const st = inGioco(24); st.cattura = 60; st.gomitoli = [L.gomitolo('L', 300, P - 50, 1)]; L.cambiaLuce(st, 'rosso'); st.gatto.x = 300; avanza(st, 1); assert.equal(st.fase, 'gioco'); avanza(st, L.SEMAFORO.rosso - 0.9); assert.equal(st.semaforo.luce, 'giallo'); assert.equal(st.fase, 'gioco');
  L.cambiaLuce(st, 'rosso'); st.gatto.x = 60; avanza(st, 0.2); st.gatto.x = 300; L.cambiaLuce(st, 'verde'); st.gatto.riparo = false; st.gomitoli = [L.gomitolo('L', 300, P - 50, 1)]; L.passo(st, FERMO, L.PASSO); assert.equal(st.fase, 'colpito', 'con il verde invece si perde');
});

test('strada, livello 26: gli S restano nei lampioni finché non se ne rompe il vetro', () => {
  const st = inGioco(25), vetri = st.piattaforme.filter((p) => p.aspetto === 'vetrino'); st.invulnerabile = true; st.gomitoli = st.gomitoli.filter((g) => g.t === 'S'); assert.deepEqual([vetri.length, st.gomitoli.length], [4, 4]);
  const chiuso = (g) => vetri.some(({ dentro: d }) => g.x > d.x && g.x < d.x + d.w && g.y > d.y && g.y < d.y + d.h);
  for (let i = 0; i < 40 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); assert.ok(st.gomitoli.every(chiuso)); }
  st.piattaforme.splice(st.piattaforme.indexOf(vetri[0]), 1); avanza(st, 5); assert.equal(st.gomitoli.filter(chiuso).length, 3, 'esce solo quello');
});

test('strada, oggetti nelle piattaforme: la lisca nel vetro del secondo lampione', () => {
  // un pezzo alla volta, da solo e fermo: così si guarda che cosa ha dentro senza dover prendere la mira
  const dentro = (n) => inGioco(n).piattaforme.flatMap((q, i) => {
    if (!q.colpi) return []; const st = inGioco(n), p = st.piattaforme[i]; st.invulnerabile = true; st.oggetti = []; st.piattaforme = [p]; st.gomitoli = [L.gomitolo('XS', 451, 500, 1)]; st.gomitoli[0].vx = 0; const da = p.x; p.v = 0;
    st.gatto.x = p.x + p.w / 2; L.passo(st, FUOCO, L.PASSO); while (st.graffi.length) L.passo(st, FERMO, L.PASSO); assert.equal(st.piattaforme.length, 0); return presi(st).map((o) => `${o} ${da} ${p.y}`);
  });
  assert.deepEqual(dentro(25), ['lisca 120 157']);
});

test('strada, livello 26: un topolino chiuso nel primo lampione da sinistra e uno nel terzo; cadono rompendo il vetro', () => {
  const st = inGioco(25), topi = [...st.oggetti], giri = [0, 0]; st.invulnerabile = true; assert.deepEqual(topi.map((o) => o.tipo), ['topolino', 'topolino']);
  const vetri = st.piattaforme.filter((p) => p.aspetto === 'vetrino').sort((a, b) => a.x - b.x), suo = [vetri[0], vetri[2]];
  for (let i = 0; i < 20 / L.PASSO; i++) { const prima = topi.map((o) => o.verso); L.passo(st, FERMO, L.PASSO); topi.forEach((o, k) => { if (prima[k] && o.verso !== prima[k]) giri[k]++; const p = suo[k]; assert.ok(o.y === p.y - 15 && o.x - 15 > p.x + 6 && o.x + 15 < p.x + p.w - 6, `${k}: ${o.x}, ${o.y}`); }); }
  assert.ok(giri.every((g) => g > 20), String(giri)); st.piattaforme = st.piattaforme.filter((p) => !suo.includes(p)); avanza(st, 1); assert.ok(topi.every((o, k) => !o.su && o.y > suo[k].y + 30));
});

test('strada, livello 26: le forbici tagliano anche i gomitoli nei lampioni, ma i pezzi restano chiusi dentro', () => {
  for (let k = 0; k < 12; k++) {
    const st = inGioco(25), lampioni = [...new Set(st.piattaforme.map((p) => p.dentro).filter(Boolean))]; st.invulnerabile = true; st.gomitoli = st.gomitoli.filter((g) => g.t === 'S'); avanza(st, 0.3 + k * 0.17); st.gatto.x = 230; L.raccogli(st, 'forbici');
    const quanti = () => lampioni.map((d) => st.gomitoli.filter((g) => g.x > d.x + d.s && g.x < d.x + d.w - d.s && g.y > d.y + d.s && g.y < d.y + d.h - d.s).length); avanza(st, 1); assert.deepEqual(st.gomitoli.map((g) => g.t), Array(8).fill('XS'));
    for (let i = 0; i < 12 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); assert.deepEqual(quanti(), [2, 2, 2, 2], `dopo ${k}`); }
  }
});

test('giocatore automatico: nel 21 non resta piantato al centro, sotto una scatola che ferma i graffi', () => {
  for (const caso of [0.3, 0.5, 0.7]) { // il tempo di gioco è già avanti, come quando si guarda giocare il computer a partita cominciata
    const st = inGioco(20), automa = L.nuovoAutoma('lento', () => caso), x = st.gatto.x; st.tempoTotale = 1000; st.invulnerabile = true;
    let t = 0; while (Math.abs(st.gatto.x - x) <= 10 && t < 5) { L.passo(st, automa(st), L.PASSO); t += L.PASSO; }
    assert.ok(t < 2, `fermo per ${t.toFixed(1)} s`);
  }
});

test('giocatore automatico: con il Focus si mette sotto i gomitoli fermi, invece di sparare dove sarebbero andati', () => {
  let colpiti = 0; for (let k = 0; k < 16; k++) {
    let seme = k * 7919 + 17; const caso = () => (seme = seme * 16807 % 2147483647) / 2147483647, st = inGioco(0), a = L.nuovoAutoma('lento', caso); st.piattaforme = []; st.tempoTotale = 5; st.gatto.x = 230; L.raccogli(st, 'focus');
    st.gomitoli = [L.gomitolo(k % 2 ? 'S' : 'M', 60 + k * 22, 330, k % 4 < 2 ? 1 : -1)]; const lanci = st.lanci; for (let i = 0; i < 3 / L.PASSO && st.colpi === 0; i++) L.passo(st, a(st), L.PASSO); if (st.colpi && st.lanci - lanci <= 3) colpiti++;
  }
  assert.ok(colpiti >= 14, `${colpiti} su 16`);
});

test('vetrina: nel menu il computer gioca senza fine, con due gomitoli grandi alla volta e senza contare vite e punti', () => {
  let seme = 7; const caso = () => { seme = (seme * 1103515245 + 12345) % 2147483648; return seme / 2147483648; };
  const z = L.nuovaVetrina(caso), segni = z.st.segni; let prese = 0, arrivi = 0, prima = z.st, piu = 0; assert.deepEqual(z.st.gomitoli.map((g) => [g.t, g.arriva]), [['L', false], ['L', false]]);
  for (let i = 0; i < 100 / L.PASSO; i++) {
    const c = z.st.gomitoli.some((g) => g.arriva); L.passoVetrina(z); const st = z.st; if (st !== prima) { prima = st; prese++; } else if (!c && st.gomitoli.filter((g) => g.arriva).length === 2) arrivi++;
    piu = Math.max(piu, st.gomitoli.filter((g) => g.t === 'L').length); assert.ok(['gioco', 'colpito'].includes(st.fase) && st.gomitoli.length && !st.oggetti.length && st.punti === 0 && st.vite >= 2, st.fase); st.eventi.length = 0;
  }
  assert.equal(piu, 2); assert.ok(arrivi >= 2, `${arrivi} arrivi`); assert.ok(prese < 8, `preso ${prese} volte`); assert.ok(z.st.segni === segni && segni.length <= L.VETRINA.segni);
});

// Un livello con un gomitolo solo, fermo e lontano: conta soltanto il tempo.
function aTempo(n) { const st = inGioco(n); st.piattaforme = []; st.oggetti = []; st.gatto.x = 60; st.gomitoli = [L.gomitolo('XS', 451, 300, 1)]; st.gomitoli[0].vx = 0; return st; }
test('cattura: dal livello 23 in poi, mai prima, mai nel finale e mai in Gattastrofe', () => {
  L.LIVELLI.forEach((_, n) => assert.equal(inGioco(n).cattura === null ? null : Math.ceil(inGioco(n).cattura), n < 22 || L.LIVELLI[n].finale ? null : 60, `livello ${n + 1}`));
  const st = L.nuovoPanico(1); L.caricaLivello(st, 40); assert.equal(st.cattura, null);
  const presto = aTempo(21); presto.invulnerabile = true; avanza(presto, 70); assert.equal(presto.morti, 0);
});

test('cattura: a zero si perde una vita, anche con la scatola addosso e la Difesa in corso; poi si riparte da 60', () => {
  for (const difesa of [null, 'pancia', 'soffio']) {
    const st = aTempo(23); st.gomitoli[0].y = 90; L.raccogli(st, 'scatola'); if (difesa) L.raccogli(st, difesa); st.cattura = 0.5; avanza(st, 0.3, { dir: 0, difesa: !!difesa }); assert.equal(st.fase, 'gioco');
    const eventi = []; for (let i = 0; i < 0.3 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); eventi.push(...st.eventi.splice(0).map((e) => e.tipo)); }
    assert.deepEqual([st.fase, st.catturato, st.vite, st.morti, st.scatola, st.caselle.difesa, st.intatto], ['colpito', true, 2, 1, false, null, false], String(difesa)); assert.ok(eventi.includes('catturato') && !eventi.includes('colpito'));
    avanza(st, 1.6); assert.equal(st.fase, 'colpito', 'il tempo di leggere'); avanza(st, 0.7); assert.deepEqual([st.fase, st.livello, st.cattura, st.catturato, st.gomitoli.length], ['pronti', 23, 60, false, 2]);
  }
  const ultima = aTempo(24); ultima.vite = 1; ultima.cattura = 0.1; avanza(ultima, 3); assert.deepEqual([ultima.fase, ultima.vite, ultima.catturato], ['finita', 0, true]);
  const salvo = aTempo(24); salvo.cattura = L.PASSO; salvo.gomitoli = []; avanza(salvo, 0.1); assert.equal(salvo.fase, 'ripulito', 'chi finisce all’ultimo istante ha finito');
  const prova = aTempo(24); prova.invulnerabile = true; prova.cattura = 1; avanza(prova, 5); assert.deepEqual([prova.fase, prova.cattura], ['gioco', 0]);
});

test('cattura: il conto segue la stanza, fermo con il focus e lento con l’erba gatta, e ticchetta negli ultimi dieci secondi', () => {
  const dopo = (tipo) => { const st = aTempo(23); if (tipo) L.raccogli(st, tipo); const da = st.cattura; avanza(st, 2); return +(da - st.cattura).toFixed(2); };
  assert.deepEqual([dopo(null), dopo('erba'), dopo('focus')], [2, 0.8, 0]);
  const st = aTempo(23), tic = []; st.cattura = 12; for (let i = 0; i < 11.9 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); tic.push(...st.eventi.splice(0).filter((e) => e.tipo === 'ticchettio').map((e) => e.resta)); } assert.deepEqual(tic, [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
});

test('cattura: lo si dice una volta sola, la prima che succede, e di nuovo riprendendo la partita', () => {
  const st = L.nuovaPartita(), avvisi = [21, 22, 22, 23, 24].map((n) => { L.caricaLivello(st, n); return st.avviso; }); assert.deepEqual(avvisi, [false, true, false, false, false]);
  L.caricaLivello(st, 24); avanza(st, 20); const torna = L.riprendi(JSON.parse(JSON.stringify(st.tappa))); assert.deepEqual([torna.livello, torna.cattura, torna.avviso], [24, 60, true]);
});

test('strada: nessun gomitolo resta schiacciato o fermo fra i cartelli, i lampioni e le pareti', () => {
  for (const n of [24, 25]) for (const t of ['XL', 'L', 'M', 'S', 'XS']) for (let k = 0; k < 6; k++) {
    const st = inGioco(n), r = L.GOMITOLI[t].r; st.invulnerabile = true; const g = L.gomitolo(t, r + 1 + k * (458 - 2 * r) / 5, k % 2 ? 300 : 560 - r, k % 3 ? 1 : -1); st.gomitoli = [g];
    let x = g.x, y = g.y, fermo = 0, dentro = 0; for (let i = 0; i < 25 / L.PASSO; i++) {
      const p = [g.x, g.y]; L.passo(st, FERMO, L.PASSO); if (i > 60) assert.ok(Math.hypot(g.x - p[0], g.y - p[1]) < 14, `livello ${n + 1}, ${t}: salta`);
      if (Math.hypot(g.x - x, g.y - y) > 12) { x = g.x; y = g.y; fermo = 0; } else fermo += L.PASSO;
      dentro = st.piattaforme.some((q) => g.x > q.x && g.x < q.x + q.w && g.y > q.y && g.y < q.y + q.h) ? dentro + 1 : 0;
      assert.ok(fermo < 1 && dentro < 3, `livello ${n + 1}, ${t} da ${k}: ${g.x.toFixed()}, ${g.y.toFixed()}`);
    }
  }
});

// Metropolitana
const fermata = (topi = [0, 0]) => ({ fase: 'fermo', t: 0, topi, seme: 1 }); // il treno appena arrivato
const vuoto = (n) => { const st = inGioco(n); st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 451, 500, 1)]; st.gomitoli[0].vx = 0; return st; }; // un livello senza gomitoli di mezzo

test('tappeti mobili: portano verso il centro il gatto e gli oggetti a terra, non i gomitoli; con il focus si fermano', () => {
  const st = vuoto(26), k = st.gatto; k.x = 60; avanza(st, 1); assert.ok(Math.abs(k.x - 120) < 1.5, String(k.x)); avanza(st, 3); assert.ok(k.x >= 168 && k.x < 170, 'fuori dal tappeto si ferma');
  k.x = 400; avanza(st, 1); assert.ok(Math.abs(k.x - 340) < 1.5); k.x = 60; avanza(st, 0.5, { dir: -1, fuoco: false, difesa: false }); assert.ok(k.x < 5 + 18, 'camminando controcorrente si va comunque dove si vuole');
  k.x = C; st.oggetti = []; L.lasciaScelti(st, ['lisca'], 40, 560); avanza(st, 1.5); assert.ok(st.oggetti[0].x > 85); const g = L.gomitolo('S', 60, 580, 1); g.vx = 0; st.gomitoli = [g]; avanza(st, 2); assert.equal(g.x, 60);
  st.oggetti = []; k.x = 60; L.raccogli(st, 'focus'); avanza(st, 1); assert.equal(k.x, 60);
});

test('treno: avvisa, arriva frenando, apre le porte, le richiude e riparte; con il focus sta fermo', () => {
  const st = vuoto(27), T = L.TRENO, visti = []; st.eventi = []; let prima = st.treno.fase; const pezzi = st.piattaforme, quando = {};
  for (let i = 0; i < 20 / L.PASSO; i++) { const da = pezzi[0].x; st.eventi = []; L.passo(st, FERMO, L.PASSO); for (const e of st.eventi) if (['trenoArriva', 'porte', 'trenoParte'].includes(e.tipo)) { visti.push(e.tipo + (e.aperte === undefined ? '' : e.aperte ? ' aperte' : ' chiuse')); quando[e.tipo] = quando[e.tipo] || i * L.PASSO; }
    if (st.treno.fase !== prima) { prima = st.treno.fase; if (prima === 'arriva') quando.arriva = quando.arriva || i * L.PASSO; } if (st.treno.fase !== 'via') assert.ok(pezzi[0].x >= da - 1e-6, 'va sempre avanti'); pezzi.forEach((p) => assert.equal(p.x, pezzi[0].x + p.scarto)); }
  assert.deepEqual(visti.slice(0, 4), ['trenoArriva', 'porte aperte', 'porte chiuse', 'trenoParte']); assert.ok(Math.abs(quando.arriva - quando.trenoArriva - T.avviso) < 0.05, 'l’avviso viene prima');
  while (st.treno.fase !== 'arriva' || st.treno.t < 1) L.passo(st, FERMO, L.PASSO); const x = pezzi[0].x; L.raccogli(st, 'focus'); avanza(st, 1); assert.equal(pezzi[0].x, x); st.tempi = [];
  while (st.treno.fase !== 'fermo') L.passo(st, FERMO, L.PASSO); avanza(st, 1); assert.ok(pezzi.filter((p) => p.aspetto === 'porta').every((p) => p.chiusa)); assert.deepEqual([pezzi[0].x, pezzi[4].x + pezzi[4].w], [T.fermata, 450]);
});

test('treno fermo: dalle porte aperte scendono gli M e i più piccoli e passano i graffi; XL e L restano sopra', () => {
  const scende = (t) => { let n = 0; for (let k = 0; k < 4; k++) { const st = inGioco(27); st.invulnerabile = true; st.treno = fermata(); L.TRENO.aperte += 60; const g = L.gomitolo(t, 90 + k * 80, 120, k % 2 ? 1 : -1); st.gomitoli = [g]; for (let i = 0; i < 40 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); if (g.y > 320) { n++; break; } } L.TRENO.aperte -= 60; } return n; };
  assert.deepEqual(['XL', 'L'].map(scende), [0, 0]); for (const t of ['M', 'S', 'XS']) assert.ok(scende(t) >= 3, `${t}: ${scende(t)}`);
  const st = vuoto(27); st.treno = fermata(); avanza(st, 1); const cima = (x) => { let y = 999; st.gatto.x = x; L.passo(st, FUOCO, L.PASSO); while (st.graffi.length) { y = Math.min(y, st.graffi[0].y); L.passo(st, FERMO, L.PASSO); } return y; }; assert.ok(cima(122) < 50, 'dalla porta passa'); assert.ok(cima(60) > 285, 'la carrozza lo ferma');
});

test('treno: chi si trova davanti salta sopra o si tuffa sotto senza essere schiacciato; le porte aspettano chi ci passa; il tetto porta gli oggetti', () => {
  let investiti = 0; for (const t of ['XL', 'L', 'M', 'S', 'XS']) for (let k = 0; k < 8; k++) {
    const st = inGioco(27), r = L.GOMITOLI[t].r, g = L.gomitolo(t, r + 1 + k * (458 - 2 * r) / 7, 150 + k * 25, k % 2 ? 1 : -1); st.invulnerabile = true; st.gomitoli = [g]; st.treno = { fase: 'arriva', t: 0, topi: [], seme: k }; let fermo = 0, x = 0, y = 0, dentro = 0;
    for (let i = 0; i < 26 / L.PASSO; i++) {
      const p = [g.x, g.y]; st.eventi = []; L.passo(st, FERMO, L.PASSO); investiti += st.eventi.filter((e) => e.tipo === 'investito').length; assert.ok(Math.hypot(g.x - p[0], g.y - p[1]) < 14 && g.x >= r - 1 && g.x <= L.CAMPO.w - r + 1, `${t}: salta a ${g.x.toFixed()}, ${g.y.toFixed()}`);
      if (Math.hypot(g.x - x, g.y - y) > 12) { x = g.x; y = g.y; fermo = 0; } else fermo += L.PASSO; dentro = !g.scavalca && st.piattaforme.some((q) => !q.chiusa && g.x > q.x && g.x < q.x + q.w && g.y > q.y && g.y < q.y + q.h) ? dentro + 1 : 0; assert.ok(fermo < 1 && dentro < 13, `${t} da ${k}: ${g.x.toFixed()}, ${g.y.toFixed()}, ${st.treno.fase}`);
    }
  } assert.ok(investiti > 10, String(investiti));
  const st = vuoto(27), porta = st.piattaforme[1]; st.treno = fermata(); avanza(st, 1); const g = L.gomitolo('M', porta.x + 30, porta.y + 30, 1); g.vx = 0; st.gomitoli.push(g); st.treno.t = L.TRENO.porte + L.TRENO.aperte; g.vy = -120;
  let n = 0; while (porta.chiusa && n++ < 5 / L.PASSO) L.passo(st, FERMO, L.PASSO); assert.ok(n > 20 && (g.y - g.r > porta.y + porta.h - 2 || g.y + g.r < porta.y + 2), 'si chiude solo quando è passato'); avanza(st, 0.5); assert.equal(st.treno.fase, 'parte');
  const su = vuoto(27); su.treno = fermata(); avanza(su, 5); su.oggetti = []; L.lasciaScelti(su, ['lisca'], 60, 190); const o = su.oggetti[0]; o.resta = 60; while (su.treno.fase !== 'parte') L.passo(su, FERMO, L.PASSO); const da = o.x; avanza(su, 1); assert.ok(o.su && o.x > da + 40 && Math.abs(o.x - da - (su.piattaforme[0].x - L.TRENO.fermata)) < 3, `${da} ${o.x}`);
});

test('metropolitana: fra le colonne nessun gomitolo resta schiacciato o fermo', () => {
  for (const n of [26]) for (const t of ['XL', 'L', 'M', 'S', 'XS']) for (let k = 0; k < 6; k++) {
    const st = inGioco(n), r = L.GOMITOLI[t].r, g = L.gomitolo(t, r + 1 + k * (458 - 2 * r) / 5, k % 2 ? r + 20 : 560 - r, k % 3 ? 1 : -1); st.invulnerabile = true; st.gomitoli = [g]; if (st.piattaforme.some((p) => g.x > p.x - r && g.x < p.x + p.w + r && g.y > p.y - r && g.y < p.y + p.h + r)) continue;
    let x = g.x, y = g.y, fermo = 0, dentro = 0; for (let i = 0; i < 25 / L.PASSO; i++) {
      const p = [g.x, g.y]; L.passo(st, FERMO, L.PASSO); if (i > 60) assert.ok(Math.hypot(g.x - p[0], g.y - p[1]) < 14, `livello ${n + 1}, ${t}: salta`);
      if (Math.hypot(g.x - x, g.y - y) > 12) { x = g.x; y = g.y; fermo = 0; } else fermo += L.PASSO; dentro = st.piattaforme.some((q) => !q.chiusa && g.x > q.x && g.x < q.x + q.w && g.y > q.y && g.y < q.y + q.h) ? dentro + 1 : 0; assert.ok(fermo < 1 && dentro < 3, `livello ${n + 1}, ${t} da ${k}: ${g.x.toFixed()}, ${g.y.toFixed()}`);
    }
  }
});

test('treno: a ogni fermata da ogni porta escono da 0 a 3 topolini, uno dopo l’altro; gli stessi se il seme è lo stesso', () => {
  const T = L.TRENO, conta = (seme, secondi) => { // quanti ne escono da ogni porta, fermata per fermata
    const st = vuoto(27), fermate = [], porte = st.piattaforme.filter((p) => p.aspetto === 'porta'), visti = new Set(); st.treno.seme = seme; st.gatto.x = 20; st.cattura = null; let prima = 'via';
    for (let i = 0; i < secondi / L.PASSO; i++) {
      L.passo(st, FERMO, L.PASSO); if (st.treno.fase === 'fermo' && prima !== 'fermo') fermate.push([0, 0]); prima = st.treno.fase; let nuovi = 0;
      for (const o of st.oggetti) if (!visti.has(o.id)) { visti.add(o.id); nuovi++; assert.equal(o.tipo, 'topolino'); const k = porte.findIndex((p) => o.x - 15 > p.x - 6 && o.x + 15 < p.x + p.w + 6); assert.ok(k >= 0 && porte[k].chiusa && prima === 'fermo', `nasce dentro una porta aperta: ${o.x}`); fermate[fermate.length - 1][k]++; } assert.ok(nuovi <= 2, 'uno alla volta per porta');
    }
    return fermate;
  };
  const tutte = [1, 2, 3, 4, 5, 6].map((s) => conta(s, 60)); for (const f of tutte) assert.equal(f.length, 4, 'in un minuto quattro fermate');
  const numeri = tutte.flat(2); assert.deepEqual([...new Set(numeri)].sort(), [0, 1, 2, 3].slice(0, T.topi + 1)); const media = numeri.reduce((a, b) => a + b, 0) / numeri.length; assert.ok(media > 1.1 && media < 1.9, String(media));
  assert.deepEqual(conta(3, 60), tutte[2]); assert.ok(L.LIVELLI[27].treno && L.nuovaPartita(27).treno.topi.length === 0);
});

test('treno: i topolini si prendono al volo, sennò appena toccano terra scappano; il giocatore automatico che immagina non ne fa uscire di veri', () => {
  const st = vuoto(27), porta = st.piattaforme[1]; st.treno = fermata([1, 0]); st.gatto.x = porta.x === -999 ? 122 : L.TRENO.fermata + 112; let n = 0; while (!st.oggetti.length && n++ < 200) L.passo(st, FERMO, L.PASSO); assert.equal(st.oggetti.length, 1); const punti = st.punti; avanza(st, 4); assert.deepEqual([st.oggetti.length, st.punti - punti], [0, L.OGGETTI.topolino.punti]);
  st.treno = fermata([3, 0]); st.gatto.x = 400; avanza(st, 1.6); assert.equal(st.oggetti.length, 3); let scappa = false; for (let i = 0; i < 6 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); scappa = scappa || st.oggetti.some((o) => o.verso === -1); } assert.ok(scappa && !st.oggetti.length, 'fuori dal campo');
  const vero = inGioco(27), automa = L.nuovoAutoma('pronto', () => 0.5); vero.invulnerabile = true; vero.treno = fermata([2, 3]); for (let i = 0; i < 2 / L.PASSO; i++) { const prima = JSON.stringify(vero.treno), quanti = vero.oggetti.length, c = automa(vero); assert.equal(JSON.stringify(vero.treno), prima); assert.equal(vero.oggetti.length, quanti); L.passo(vero, { ...c, fuoco: false }, L.PASSO); }
});

// Parco: 29 ruota panoramica, 30 cancello
const cabine = (st) => st.piattaforme.filter((p) => p.angolo !== undefined);
const lascia = (st, t, p, x = p.x + p.w / 2) => { const g = L.gomitolo(t, x, p.y - L.GOMITOLI[t].r - 12, 1, 60); g.vx = 0; st.gomitoli.push(g); return g; }; // appena sopra una cabina

test('ruota panoramica: le cabine girano in tondo restando dentro il campo, un giro ogni periodo; il focus la ferma', () => {
  const st = vuoto(28), R = L.RUOTA, p = cabine(st)[0]; st.giro = 0; L.passo(st, FERMO, L.PASSO); const da = { x: p.x, y: p.y }; assert.equal(cabine(st).length, 6); avanza(st, R.periodo / 4);
  assert.ok(Math.abs(p.x + p.w / 2 - R.x) < 3 && Math.abs(p.y + p.h / 2 - R.y - R.r) < 3, 'da destra scende in basso'); avanza(st, R.periodo * 0.75); assert.ok(Math.hypot(p.x - da.x, p.y - da.y) < 2);
  for (let i = 0; i < 5 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); for (const q of cabine(st)) assert.ok(q.x > 20 && q.x + q.w < 440 && q.y > 100 && q.y + q.h < P - 45 - 40 && Math.hypot(q.vx, q.vy) < 80); }
  const x = p.x; L.raccogli(st, 'focus'); avanza(st, 1); assert.equal(p.x, x); st.tempi = [];
  st.oggetti = []; const alta = cabine(st).reduce((a, b) => (b.y < a.y ? b : a)); L.lasciaScelti(st, ['lisca'], alta.x + alta.w / 2, alta.y - 30); const o = st.oggetti[0]; avanza(st, 1); assert.ok(o.su); const scarto = o.x - alta.x; avanza(st, 1.5); assert.ok(o.su && Math.abs(o.x - alta.x - scarto) < 1.5, 'porta con sé gli oggetti');
});

test('ruota panoramica: M, S e XS che cadono in una cabina salgono con lei e in cima vengono versati; L e XL ci rimbalzano sopra', () => {
  for (const t of ['M', 'S', 'XS']) {
    const st = vuoto(28); st.giro = 0; L.passo(st, FERMO, L.PASSO); st.gomitoli = []; const p = cabine(st)[2], g = lascia(st, t, p); st.eventi = []; avanza(st, 0.4); assert.equal(g.cabina, p.angolo, t); assert.ok(st.eventi.some((e) => e.tipo === 'cabina' && e.dentro));
    let alto = 999, giu = 0; while (g.cabina !== null && giu < 20) { L.passo(st, FERMO, L.PASSO); giu += L.PASSO; alto = Math.min(alto, g.y); assert.ok(Math.abs(g.x - p.x - p.w / 2) < 6 || g.cabina === null); }
    assert.ok(alto < L.RUOTA.y - L.RUOTA.r + 10 && giu < 6, `${t} ${alto} ${giu}`); assert.ok(p.chiusa && g.versato); let salite = 0; while (g.versato && salite < 15) { L.passo(st, FERMO, L.PASSO); salite += L.PASSO; assert.equal(g.cabina, null, 'prima tocca terra'); } assert.ok(salite < 15, 'prima o poi scende, anche se rimbalza da una cabina all’altra'); avanza(st, 1); assert.ok(!p.chiusa, 'è tornata dritta');
  }
  for (const t of ['L', 'XL']) { const st = vuoto(28); st.gomitoli = []; const g = lascia(st, t, cabine(st).reduce((a, b) => (b.y < a.y ? b : a))); let su = false; for (let i = 0; i < 1 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); su = su || g.vy < 0; } assert.ok(su && g.cabina === null, t); }
});

test('ruota panoramica: in una cabina ci sta un gomitolo solo, e i loro posti non si confondono', () => {
  const st = vuoto(28); st.gomitoli = []; const [a, b] = cabine(st), uno = lascia(st, 'S', a); avanza(st, 0.4); const due = lascia(st, 'S', a), tre = lascia(st, 'M', b); avanza(st, 0.4); assert.deepEqual([uno.cabina, due.cabina, tre.cabina], [a.angolo, null, b.angolo]);
});

test('ruota panoramica: un graffio rovescia la cabina dalla parte opposta a dove la prende; per un attimo non ferma niente, e poi torna come prima', () => {
  for (const [dove, verso] of [[0.25, 1], [0.75, -1]]) {
    const st = vuoto(28); st.giro = 0; L.passo(st, FERMO, L.PASSO); st.gomitoli = []; const p = cabine(st)[2], g = lascia(st, 'M', p); avanza(st, 0.5); assert.equal(g.cabina, p.angolo);
    st.gatto.x = p.x + p.w * dove; L.passo(st, FUOCO, L.PASSO); avanza(st, 0.35); assert.equal(g.cabina, null); assert.equal(Math.sign(g.vx), verso); assert.equal(st.graffi.length, 0); assert.ok(p.chiusa && st.gomitoli.includes(g), 'il graffio si ferma alla cabina'); avanza(st, 1.5); assert.ok(!p.chiusa && p.versa === 0); assert.ok(cabine(st).length === 6);
  }
  const st = vuoto(28); st.gomitoli = [L.gomitolo('XS', 20, 500, 1)]; st.caselle.graffio = 'artiglio'; const p = cabine(st).reduce((a, b) => (b.y > a.y ? b : a)); st.gatto.x = p.x + p.w / 2; L.passo(st, FUOCO, L.PASSO); avanza(st, 0.4); assert.equal(st.graffi.length, 0, 'l’artiglio non ci si appende'); assert.ok(p.chiusa);
});

test('ruota panoramica, oggetti: quelli nascosti escono solo con un graffio, cadono a terra dritti e una volta sola', () => {
  const nascosto = (st, ore) => { const p = cabine(st)[{ 9: 3, 7: 2 }[ore]]; return [p, p.nascosto]; }, nuovo = () => { const st = vuoto(28); st.giro = 0; L.passo(st, FERMO, L.PASSO); return st; };
  assert.deepEqual(nascosto(nuovo(), 9)[1], ['doppio']); assert.deepEqual(nascosto(nuovo(), 7)[1], ['croccantini', 'croccantini']); assert.equal(cabine(nuovo()).filter((p) => p.nascosto).length, 2);
  for (const [ore, quali] of [[9, ['doppio']], [7, ['croccantini', 'croccantini']]]) {
    const st = nuovo(), [p] = nascosto(st, ore); st.gatto.x = p.x + p.w / 2; L.passo(st, FUOCO, L.PASSO); st.gatto.x = 440; avanza(st, 0.5); assert.deepEqual(st.oggetti.map((o) => o.tipo), quali); const x = st.oggetti.map((o) => o.x); let s = 0; while (!st.oggetti.every((o) => o.terra) && s < 6) { L.passo(st, FERMO, L.PASSO); s += L.PASSO; assert.ok(st.oggetti.every((o) => !o.su)); } assert.ok(s < 5); assert.deepEqual(st.oggetti.map((o) => o.x), x);
    st.oggetti = []; st.gatto.x = p.x + p.w / 2; L.passo(st, FUOCO, L.PASSO); avanza(st, 1); assert.equal(st.oggetti.length, 0);
  }
  const st = nuovo(), [p] = nascosto(st, 9); st.gomitoli = []; const g = lascia(st, 'S', p); avanza(st, 0.3); assert.equal(g.cabina, p.angolo); while (g.cabina !== null) L.passo(st, FERMO, L.PASSO); avanza(st, 0.5); assert.equal(st.oggetti.length, 0, 'in cima non li regala'); assert.deepEqual(p.nascosto, ['doppio']);
});

test('ruota panoramica, oggetti: uno che cade in una cabina viaggia dentro con lei, e rovesciandola cade a terra', () => {
  const st = vuoto(28); st.giro = 0; L.passo(st, FERMO, L.PASSO); const p = cabine(st)[2]; p.nascosto = null; st.gatto.x = 440; L.lasciaScelti(st, ['lisca'], p.x + 4, p.y - 22); const [o] = st.oggetti; avanza(st, 0.6); assert.equal(o.cabina, p.angolo); avanza(st, 0.6); assert.ok(o.x >= p.x + 16 && o.x <= p.x + p.w - 16 && Math.abs(o.y + 15 - p.y) < 4);
  st.gatto.x = p.x + p.w / 2; L.passo(st, FUOCO, L.PASSO); st.gatto.x = 440; avanza(st, 0.4); assert.ok(o.cabina === null && !o.su && o.y > p.y - 15); let s = 0; while (!o.terra && s < 6) { L.passo(st, FERMO, L.PASSO); s += L.PASSO; } assert.ok(o.terra && s < 5); assert.ok(o.resta > 5.5, 'il conto riparte');
  const due = vuoto(28); due.giro = 0; L.passo(due, FERMO, L.PASSO); due.gatto.x = 440; const q = cabine(due)[2]; L.lasciaScelti(due, ['lisca'], q.x + 33, q.y - 22); avanza(due, 1); const fermo = due.oggetti[0]; assert.equal(fermo.cabina, q.angolo); avanza(due, 5.5); assert.ok(!due.oggetti.includes(fermo), 'dopo 6 secondi sparisce anche lì');
});

test('ruota panoramica: i gomitoli restano in gioco anche in alto, invece di finire tutti in basso', () => {
  let alti = 0, tutti = 0; for (let k = 0; k < 4; k++) { const st = inGioco(28); st.invulnerabile = true; st.cattura = null; st.gomitoli = [0, 1, 2, 3].map((i) => L.gomitolo('MS'[i % 2], 60 + i * 100 + k * 9, 300, i % 2 ? 1 : -1)); avanza(st, 15); for (let i = 0; i < 40 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); for (const g of st.gomitoli) { tutti++; if (g.y < 400) alti++; } } }
  assert.ok(alti / tutti > 0.45, String(alti / tutti));
});

test('ruota panoramica: soffio, forbici e fine del livello vanno d’accordo con chi è in cabina', () => {
  const st = vuoto(28); st.gomitoli = []; const [a, b] = cabine(st), g = lascia(st, 'M', a); lascia(st, 'S', b); avanza(st, 0.4); const dove = [g.x, g.y]; st.gatto.x = a.x; L.raccogli(st, 'soffio'); L.passo(st, { ...FERMO, difesa: true }, L.PASSO); assert.ok(Math.hypot(g.x - dove[0], g.y - dove[1]) < 2 && g.cabina === a.angolo);
  L.raccogli(st, 'forbici'); avanza(st, 3); assert.ok(st.gomitoli.every((x) => x.t === 'XS')); st.gomitoli = [L.gomitolo('XS', st.gatto.x, P - 72, 1)]; st.gomitoli[0].vx = 0; L.passo(st, FUOCO, L.PASSO); avanza(st, 0.5); assert.equal(st.fase, 'ripulito');
});

test('cancello: ogni lucchetto apre solo la sua cella, e quella sopra si raggiunge passando dalle celle aperte', () => {
  const st = inGioco(29); st.invulnerabile = true; st.cattura = null; const sbarre = (cella) => st.piattaforme.filter((p) => p.cella === cella && !p.colpi), aperta = (cella) => sbarre(cella).every((p) => p.chiusa), lucchetti = () => st.piattaforme.filter((p) => p.colpi).length;
  assert.deepEqual(st.celle.map((c) => c.length), [3, 2, 3]); const dentro = [...st.gomitoli]; avanza(st, 15); assert.ok(dentro.every((g) => g.y < 215), 'chiusi non escono'); assert.equal(lucchetti(), 8);
  const colpo = (x) => { st.gatto.x = x; L.passo(st, FUOCO, L.PASSO); avanza(st, 1.2); }; const [m, s1, s2] = dentro; st.gomitoli = [m, s1, s2];
  colpo(110); assert.equal(lucchetti(), 8, 'le sbarre fermano i graffi'); colpo(80); assert.deepEqual([aperta(2), aperta(1), aperta(0), aperta(11), aperta(22)], [true, false, false, false, false]); assert.ok(sbarre(2).every((p) => p.apertura === 1)); assert.ok(m.y < 75 && s1.y < 145);
  st.gomitoli = [m, L.gomitolo('XS', 451, 500, 1)]; st.gomitoli[1].vx = 0; colpo(80); assert.deepEqual([aperta(1), aperta(0)], [true, false]); colpo(80); assert.ok(aperta(0)); let giu = false; for (let i = 0; i < 8 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); giu = giu || m.y > 260; } assert.ok(giu, 'aperto tutto, chi stava in cima scende'); assert.equal(lucchetti(), 5);
});

test('cancello: due topolini chiusi nelle celle corrono avanti e indietro finché non si apre, poi cadono e si possono prendere', () => {
  const st = vuoto(29); st.cattura = null; const topi = [...st.oggetti]; assert.deepEqual(topi.map((o) => o.tipo), ['topolino', 'topolino']); avanza(st, 12); assert.ok(topi.every((o) => st.oggetti.includes(o) && o.su && o.verso)); assert.ok(topi[0].x > 10 && topi[0].x < 150 && Math.abs(topi[0].y - 128) < 5 && topi[1].x > 160 && topi[1].x < 300 && Math.abs(topi[1].y - 163) < 5);
  st.gatto.x = 230; L.passo(st, FUOCO, L.PASSO); avanza(st, 1.5); assert.ok(!topi[1].su && topi[0].su); for (let i = 0; i < 6 / L.PASSO && st.oggetti.includes(topi[1]); i++) { st.gatto.x = topi[1].x; L.passo(st, FERMO, L.PASSO); } assert.equal(st.punti, 250); assert.ok(st.oggetti.includes(topi[0]));
});

test('parco: nessun gomitolo resta fermo, schiacciato o dentro una piattaforma', () => {
  for (const n of [28, 29]) for (const t of ['XL', 'L', 'M', 'S', 'XS']) for (let k = 0; k < 12; k++) {
    const st = inGioco(n), r = L.GOMITOLI[t].r, g = L.gomitolo(t, r + 1 + k * (458 - 2 * r) / 11, k % 2 ? r + 20 : 560 - r, k % 3 ? 1 : -1); st.invulnerabile = true; st.cattura = null; if (k % 4 > 1) st.piattaforme = st.piattaforme.filter((p) => !p.colpi); st.gomitoli = [g]; if (st.piattaforme.some((p) => g.x > p.x - r && g.x < p.x + p.w + r && g.y > p.y - r && g.y < p.y + p.h + r)) continue;
    let x = g.x, y = g.y, fermo = 0, dentro = 0; for (let i = 0; i < 30 / L.PASSO; i++) {
      const p = [g.x, g.y]; L.passo(st, FERMO, L.PASSO); if (g.cabina !== null) { fermo = 0; x = g.x; y = g.y; continue; } assert.ok(Math.hypot(g.x - p[0], g.y - p[1]) < 14, `livello ${n + 1}, ${t}: salta`);
      if (Math.hypot(g.x - x, g.y - y) > 12) { x = g.x; y = g.y; fermo = 0; } else fermo += L.PASSO; dentro = st.piattaforme.some((q) => !q.chiusa && g.x > q.x && g.x < q.x + q.w && g.y > q.y && g.y < q.y + q.h) ? dentro + 1 : 0; assert.ok(fermo < 1 && dentro < 3, `livello ${n + 1}, ${t} da ${k}: ${g.x.toFixed()}, ${g.y.toFixed()}`);
    }
  }
});

test('parco: il giocatore automatico che immagina non muove la ruota, le cabine e i gomitoli veri', () => {
  for (const n of [28, 29]) { const vero = inGioco(n), automa = L.nuovoAutoma('pronto', () => 0.5); vero.invulnerabile = true; for (let i = 0; i < 2 / L.PASSO; i++) { const foto = () => JSON.stringify([vero.giro, vero.piattaforme, vero.gomitoli.map((g) => [g.x, g.y, g.cabina])]), prima = foto(), c = automa(vero); assert.equal(foto(), prima); L.passo(vero, c, L.PASSO); } }
});

test('una fessura in un muro più stretta del gomitolo non lo incastra: torna indietro', () => {
  for (const [t, alta] of [['XL', 90], ['XL', 38], ['L', 64], ['L', 38], ['M', 38], ['M', 30], ['S', 20]]) for (const v of [1, -1]) for (let dy = -30; dy <= 30; dy += 3) {
    const st = inGioco(0); st.invulnerabile = true; st.piattaforme = [{ x: 217, y: 0, w: 26, h: 300 }, { x: 217, y: 300 + alta, w: 26, h: 260 - alta }]; const g = L.gomitolo(t, C - v * 120, 300 + alta / 2 + dy, v, -100); st.gomitoli = [g];
    for (let i = 0, x = 0, fermo = 0; i < 6 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); if (Math.abs(g.x - x) > 3) { x = g.x; fermo = 0; } else fermo += L.PASSO; assert.ok(fermo < 0.4 && (g.x - C) * v < 0, `${t}, fessura ${alta}: ${g.x.toFixed()}, ${g.y.toFixed()}`); }
  }
});

test('un gomitolo non si infila a forza fra una piattaforma e la parete, né da sopra né da sotto', () => {
  for (const [t, spazio] of [['XL', 90], ['L', 60], ['M', 40], ['M', 26], ['S', 24], ['XS', 14]]) for (const destra of [false, true]) for (let k = 0; k < 24; k++) for (const sopra of [true, false]) {
    const st = inGioco(0), r = L.GOMITOLI[t].r; st.invulnerabile = true; st.piattaforme = [{ x: destra ? 200 : spazio, y: 300, w: 260 - spazio, h: 120 }];
    const x = r + k * 4, g = L.gomitolo(t, destra ? 460 - x : x, sopra ? 180 : 600 - r, k % 2 ? 1 : -1, sopra ? 0 : -L.GOMITOLI[t].vr); st.gomitoli = [g];
    const nelCanale = () => (destra ? 460 - g.x : g.x) < spazio && g.y > 300 && g.y < 420;
    for (let i = 0; i < 8 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); assert.ok(!nelCanale(), `${t} in ${spazio}, ${g.x.toFixed()}, ${g.y.toFixed()}`); }
  }
});

test('soffitto e pareti: nessun gomitolo esce dal campo, e il soffitto sta appena sopra il punto più alto che si raggiunge', () => {
  // Nemmeno un XL diviso nel punto più alto del rimbalzo tocca il soffitto, e un gomitolo sul letto si ferma prima.
  const { r, rimbalzo } = L.GOMITOLI.XL, cima = rimbalzo + r + 225 ** 2 / 1040 + L.GOMITOLI.L.r; assert.ok(cima < P - 5 && cima > P - 30, `${cima}`);
  for (let n = 0; n < L.LIVELLI.length; n++) {
    const st = inGioco(n); st.invulnerabile = true;
    for (const p of st.piattaforme) assert.ok(p.v || p.scarto !== undefined || (p.x >= 0 && p.x + p.w <= L.CAMPO.w), `livello ${n + 1}`); // solo i cartelli della strada e il treno entrano ed escono
    for (let i = 0; i < 2400; i++) { L.passo(st, i % 90 ? FERMO : FUOCO, L.PASSO); for (const g of st.gomitoli) assert.ok(g.x >= g.r - 1 && g.x <= L.CAMPO.w - g.r + 1 && g.y >= g.r - 1 && g.y <= P, `livello ${n + 1}`); }
  }
  const st = inGioco(L.LIVELLI.findIndex((l) => l.letti)), l = st.letti[0]; st.invulnerabile = true; st.piattaforme = []; let alto = 1e9;
  st.gomitoli = [Object.assign(L.gomitolo('XL', l.x + l.w / 2, 300, 1), { vx: 0 })]; for (let i = 0; i < 720; i++) { L.passo(st, FERMO, L.PASSO); alto = Math.min(alto, st.gomitoli[0].y - r); } assert.ok(alto > 3 && alto < 12, `${alto}`);
});

test('inizio livello: restando fermi passano almeno quattro secondi prima di essere toccati', () => {
  for (let n = 0; n < L.LIVELLI.length; n++) { const st = inGioco(n); avanza(st, 4); assert.equal(st.fase, 'gioco', `livello ${n + 1}`); }
});

test('passo lento: 40% della corsa, anche in festa; sulle pozze ci arriva scivolando', () => {
  const PIANO = { dir: 1, piano: true };
  let st = inGioco(0); st.invulnerabile = true; st.gatto.x = 100; avanza(st, 1, PIANO); assert.ok(Math.abs(st.gatto.x - 180) < 1, String(st.gatto.x)); assert.equal(st.gatto.moto, 1);
  avanza(st, 0.1, { dir: 0, piano: true }); assert.equal(st.gatto.moto, 0); const fermo = st.gatto.x; st.gomitoli = []; L.passo(st, FERMO, L.PASSO); assert.equal(st.fase, 'ripulito'); avanza(st, 0.5, PIANO); assert.ok(Math.abs(st.gatto.x - fermo - 40) < 1);
  st = inGioco(14); st.invulnerabile = true; st.gatto.x = st.pozze[0].x + 3; st.gatto.vx = 200; const v = [];
  for (let i = 0; i < 40; i++) { L.passo(st, PIANO, L.PASSO); v.push(st.gatto.vx); }
  assert.ok(v[0] > 190, 'non frena di colpo'); assert.ok(v.every((x, i) => !i || x <= v[i - 1] + 1e-9)); assert.ok(Math.abs(v.at(-1) - 80) < 1e-6, String(v.at(-1))); assert.equal(st.gatto.scivola, false);
});

// Un oggetto lasciato cadere in un livello senza gomitoli in giro; torna l'oggetto e lo stato.
function conOggetto(n, x, y) {
  const st = inGioco(n); st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 451, 500, 1)]; st.gomitoli[0].vx = 0; st.gatto.x = x > C ? 20 : 440; L.lasciaOggetto(st, 'scatto', x, y); return [st, st.oggetti[0]];
}

test('oggetti: si appoggiano a quello che si può rompere, cadono quando si rompe, e se nessuno lo rompe spariscono', () => {
  for (const [n, x, y, piano] of [[6, 350, 100, 150], [6, 350, 250, 332], [13, 230, 30, 70], [8, 230, 250, 350]]) { // coperchio e fondo della cassa, assicelle, fioriera
    const [st, o] = conOggetto(n, x, y); avanza(st, 5); assert.equal(o.y, piano - 15, `livello ${n + 1}`); assert.ok(o.resta < L.CADUTA.aTerra); assert.ok(st.oggetti.includes(o));
    st.piattaforme = st.piattaforme.filter((p) => !(p.y === piano && x >= p.x && x <= p.x + p.w)); avanza(st, 0.5); assert.ok(o.terra || o.y > piano + 15, `livello ${n + 1}: cade`); assert.equal(o.resta, L.CADUTA.aTerra, 'il conto riparte');
    const [altra] = conOggetto(n, x, y); avanza(altra, 9); assert.deepEqual(altra.oggetti, [], `livello ${n + 1}: sparito`);
  }
  // nasce un po' dentro il ripiano, se il gomitolo colpito ci era appoggiato
  const [st, o] = conOggetto(13, 230, 61); avanza(st, 1); assert.equal(o.y, 55);
});

test('oggetti: su una mensola che non si rompe restano fermi e scadono come a terra', () => {
  for (const x of [175, 230, 285]) {
    const [st, o] = conOggetto(3, x, 130); avanza(st, 2); assert.deepEqual([o.x, o.y, o.terra], [x, 205, false]);
    avanza(st, L.CADUTA.aTerra - 2); assert.ok(st.oggetti.includes(o)); avanza(st, 1); assert.equal(st.oggetti.length, 0, 'perso');
  }
});

test('oggetti: seguono la cesta, cadono quando l’anta si chiude e passano da un buco di un pezzo solo', () => {
  let [st, o] = conOggetto(8, 104, 170); avanza(st, 2); const fondo = st.piattaforme.find((p) => p.corsa === 90 && p.w > 20);
  for (let i = 0; i < 3 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); assert.ok(Math.abs(o.y + 15 - fondo.y) < 0.5, String(o.y + 15 - fondo.y)); }
  [st, o] = conOggetto(11, C, 130); avanza(st, 1.5); assert.equal(o.y, 245); avanza(st, 6); assert.equal(o.terra, true);
  [st, o] = conOggetto(11, C, 239); const chiusa = st.piattaforme.find((q) => q.aspetto === 'anta'); Object.assign(chiusa, { chiusa: true, apertura: 0, conto: 0.35 }); avanza(st, 0.4); assert.equal(chiusa.chiusa, true, 'non si apre dentro l’oggetto'); avanza(st, 0.6); assert.equal(chiusa.chiusa, false);
  [st, o] = conOggetto(6, 343, 250); avanza(st, 1); st.piattaforme = st.piattaforme.filter((q) => !(q.y === 332 && q.x === 338)); avanza(st, 4); assert.equal(o.terra, true); assert.equal(o.x, 350, 'si è messo al centro del buco');
});

test('cucina, livello 11: sopra se ne chiude una alla volta, da sinistra a destra; sotto le due ante si alternano; i gomitoli partono tutti in alto', () => {
  assert.ok(L.LIVELLI[10].gomitoli.every(([t, , y]) => y + L.GOMITOLI[t].r < 180));
  const st = inGioco(10), tutte = st.piattaforme.filter((p) => p.aspetto === 'anta'), ante = tutte.filter((p) => p.y === 180), sotto = tutte.filter((p) => p.y === 375), giro = []; st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 20, 380, 1)]; st.gomitoli[0].vx = 0;
  assert.ok(sotto.every((p) => p.turni.every((t) => t === 4.5)) && ante.every((p) => p.turni[0] === 3.4));
  for (let i = 0; i < 22 / L.PASSO; i++) {
    L.passo(st, FERMO, L.PASSO); const chiuse = ante.map((p, n) => (p.chiusa ? n : -1)).filter((n) => n >= 0);
    if (tutte.some((p) => p.conto < 0.03)) continue; // si stanno dando il cambio
    assert.equal(chiuse.length, 1); assert.equal(sotto.length, 2); assert.notEqual(sotto[0].chiusa, sotto[1].chiusa); if (giro.at(-1) !== chiuse[0]) giro.push(chiuse[0]);
  }
  assert.deepEqual(giro.slice(0, 6), [0, 1, 2, 0, 1, 2]);
});

test('lavanderia: gli M chiusi escono solo dall’altra lavatrice, uno alla volta', () => {
  const st = inGioco(12); st.invulnerabile = true; let passati = 0;
  for (let i = 0; i < 45 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); passati += st.eventi.splice(0).filter((e) => e.tipo === 'sputo').length; assert.ok(passati || st.gomitoli.every((g) => g.y + g.r < 290.5)); }
  assert.ok(passati >= 4, String(passati));
});

test('un buco più stretto del gomitolo non lo incastra: ci rimbalza sopra, e da sotto torna giù', () => {
  for (let x = 52; x <= 112; x += 5) { // un XL che sale contro un buco di due piatti
    const st = inGioco(11); st.invulnerabile = true; st.piattaforme = st.piattaforme.filter((p) => p.x < 41 || p.x > 82); assert.equal(st.piattaforme.length, 7); const g = L.gomitolo('XL', x, 420, 1, -680); st.gomitoli = [g];
    for (let i = 0, y = 0, fermo = 0; i < 6 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); if (Math.abs(g.y - y) > 3) { y = g.y; fermo = 0; } else fermo += L.PASSO; assert.ok(fermo < 0.4, `fermo a ${g.x.toFixed()}, ${g.y.toFixed()}`); }
  }
  for (const t of ['XL', 'L', 'M', 'S']) for (let larghi = 1; larghi * 24 <= 2 * L.GOMITOLI[t].r; larghi++) for (let da = 0; da + larghi <= 8; da++) {
    const st = inGioco(6); st.invulnerabile = true; st.gomitoli = [L.gomitolo(t, 338, 240, da % 2 ? 1 : -1)];
    const fondo = st.piattaforme.filter((p) => p.y === 332), g = st.gomitoli[0]; assert.equal(fondo.length, 8);
    st.piattaforme = st.piattaforme.filter((p) => !fondo.slice(da, da + larghi).includes(p));
    for (let i = 0, y = 0, fermo = 0; i < 15 / L.PASSO; i++) {
      L.passo(st, FERMO, L.PASSO); if (Math.abs(g.y - y) > 3) { y = g.y; fermo = 0; } else fermo += L.PASSO;
      assert.ok(fermo < 0.8 && Math.abs(g.vy) < 700, `${t}, buco di ${larghi} da ${da}: fermo a ${g.x.toFixed()}, ${g.y.toFixed()}, vy ${g.vy.toFixed()}`);
    }
  }
});

test('vasi a zigzag: gli S scendono fino a terra da soli, uno dopo l’altro, e non subito', () => {
  const st = inGioco(9), arrivi = new Map(); st.invulnerabile = true;
  for (let i = 1; i < 50 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); for (const g of st.gomitoli) if (g.y > P - 32 && !arrivi.has(g.id)) arrivi.set(g.id, i * L.PASSO); }
  const t = [...arrivi.values()]; assert.equal(t.length, 7, String(t)); assert.ok(t[1] > 5, `il primo parte già in basso: ${t}`);
});

test('carta igienica: ogni graffio stacca lo strappo più basso, il rotolo resta; il gatto ci passa sotto', () => {
  const st = inGioco(15); st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 451, 300, 1)]; st.gomitoli[0].vx = 0;
  const strappi = () => st.piattaforme.filter((p) => p.aspetto === 'carta' && p.x === 105), basso = () => Math.max(...strappi().map((p) => p.y + p.h));
  assert.equal(st.gatto.x, 55, 'il gatto parte fuori dalle strisce'); assert.ok(P - basso() > 100);
  avanza(st, 0.35, DX); assert.ok(Math.abs(st.gatto.x - 125) < 3, String(st.gatto.x));
  for (let n = 12; n > 0; n--) { assert.equal(strappi().length, n); const era = basso(); L.passo(st, FUOCO, L.PASSO); avanza(st, 1); if (n > 1) assert.equal(basso(), era - 37); }
  L.passo(st, FUOCO, L.PASSO); avanza(st, 1); assert.equal(st.piattaforme.filter((p) => p.aspetto === 'rotolo').length, 2);
});

test('letto a molle: chi ci cade rimbalza molto più in alto senza toccare il soffitto, fuori dal letto torna normale', () => {
  for (const t of L.TAGLIE) {
    const { r, rimbalzo } = L.GOMITOLI[t], salto = (x) => {
      const st = inGioco(16); st.invulnerabile = true; st.piattaforme = []; const g = L.gomitolo(t, x, P - r - 30, 1); g.vx = 0; st.gomitoli = [g]; st.eventi = [];
      while (g.vy >= 0) L.passo(st, FERMO, L.PASSO);
      let cima = g.y; while (g.vy < 0) { L.passo(st, FERMO, L.PASSO); cima = Math.min(cima, g.y); }
      return [P - r - cima, cima - r, st.eventi.filter((e) => e.tipo === 'molla').length];
    };
    const [normale, , zitto] = salto(70), [alto, spazio, molle] = salto(C);
    assert.ok(Math.abs(normale - rimbalzo) < 4, `${t}: ${normale}`); assert.equal(zitto, 0); assert.equal(molle, 1);
    assert.ok(spazio > 1, `${t} non tocca il soffitto: ${spazio}`); assert.ok(alto > Math.min(rimbalzo * 1.9, P - 2 * r - 12), `${t}: ${alto}`);
  }
  const passi = (livello, x) => { const st = inGioco(livello); st.gomitoli = [L.gomitolo('XS', 20, 200, 1)]; st.gatto.x = x; avanza(st, 0.5, { dir: 1 }); return Math.round(st.gatto.x - x); };
  assert.equal(passi(16, 300), passi(0, 300), 'il gatto cammina come sempre');
});

test('focus ed erba gatta si sovrappongono: conti separati, insieme vince il focus, prima si vede il primo preso', () => {
  for (const [primo, secondo] of [['focus', 'erba'], ['erba', 'focus']]) {
    const st = inGioco(); st.invulnerabile = true; const x = () => st.gomitoli[0].x, durata = { focus: 4, erba: 8 };
    L.raccogli(st, primo); avanza(st, 1); L.raccogli(st, secondo);
    assert.deepEqual(st.tempi.map((e) => e.tipo), [primo, secondo]);
    const a = x(); avanza(st, 1); assert.equal(x(), a, 'gomitoli fermi finché dura il focus');
    assert.ok(Math.abs(L.effetto(st, primo).resto - durata[primo] + 2) < 0.02); assert.ok(Math.abs(L.effetto(st, secondo).resto - durata[secondo] + 1) < 0.02);
    // riprendere il primo lo ricarica ma non lo mette in fondo
    L.raccogli(st, primo); assert.deepEqual(st.tempi.map((e) => [e.tipo, e.resto === e.pieno]), [[primo, true], [secondo, false]]);
    while (L.effetto(st, 'focus')) L.passo(st, FERMO, L.PASSO);
    assert.deepEqual(st.tempi.map((e) => e.tipo), ['erba']); const b = x(), v = st.gomitoli[0].vx; avanza(st, 0.5); assert.ok(Math.abs(Math.abs(x() - b) - 21) < 1 && v, 'poi restano rallentati');
    avanza(st, 9); assert.deepEqual(st.tempi, []);
  }
});

test('miglioramenti al massimo: gatto 280, graffio 1008, focus 6 s, erba gatta 12 s', () => {
  const st = inGioco(); for (const g in st.gradi) st.gradi[g] = L.STATISTICHE[g].massimo;
  assert.deepEqual(st.gradi, { gatto: 3, graffio: 5, durata: 10 });
  assert.equal(Math.round(L.velocitaGatto(st)), 280); assert.equal(Math.round(L.velocitaGraffio(st)), 1008);
  for (const [o, s] of [['focus', 6], ['erba', 12]]) { L.raccogli(st, o); assert.ok(Math.abs(L.effetto(st, o).resto - s) < 1e-6, o); }
  // con tutto al massimo niente scelta: finita la festa comincia il livello dopo
  L.raccogli(st, 'soffio'); st.gomitoli = []; avanza(st, L.FASI.ripulito - 0.1); assert.equal(st.fase, 'ripulito'); avanza(st, 0.2); assert.deepEqual([st.fase, st.livello, st.caselle.difesa], ['pronti', 1, 'soffio']);
  const torna = (s) => { const n = L.riprendi(JSON.parse(JSON.stringify(s.tappa))); return [n.fase, n.livello, n.tappa.scelta, n.gomitoli.length > 0]; }; assert.deepEqual(torna(st), ['pronti', 1, false, true]);
  st.fase = 'gioco'; st.gomitoli = []; L.passo(st, FERMO, L.PASSO); assert.deepEqual(torna(st), ['pronti', 2, false, true], 'anche chiudendo il gioco durante la festa');
  // una al massimo non si può scegliere
  const altro = inGioco(); Object.assign(altro.gradi, { gatto: 3, durata: 9 }); altro.gomitoli = []; avanza(altro, L.FASI.ripulito + 0.1); assert.equal(altro.fase, 'scelta');
  assert.equal(L.scegli(altro, 'gatto'), false); assert.equal(altro.livello, 0); assert.equal(L.scegli(altro), false); assert.equal(L.scegli(altro, 'durata'), true); assert.equal(altro.livello, 1); assert.deepEqual(altro.gradi, { gatto: 3, graffio: 0, durata: 10 });
  // dopo la scena in cui si torna a casa, e dove comincia una parte nuova
  const pieni = (l) => { const s = inGioco(l); for (const g in s.gradi) s.gradi[g] = L.STATISTICHE[g].massimo; s.gomitoli = []; return s; };
  const casa = pieni(9); avanza(casa, L.FASI.ripulito + 0.1); assert.equal(casa.fase, 'ripresa'); assert.deepEqual(torna(casa).slice(0, 2), ['pronti', 10]); avanza(casa, L.FASI.ripresa); assert.deepEqual([casa.fase, casa.livello, casa.inCasa], ['pronti', 10, false]);
  const parte = pieni(19); avanza(parte, L.FASI.ripulito + 0.1); L.annuncia(parte); assert.deepEqual([parte.fase, parte.livello], ['parte', 20]);
});

test('morte: si perdono gli oggetti, non le statistiche; dopo tre è finita', () => {
  const st = inGioco(2); st.gradi.gatto = 2; L.raccogli(st, 'doppio');
  for (let v = 2; v >= 0; v--) {
    st.gomitoli = [L.gomitolo('L', st.gatto.x, P - 42, 1)];
    L.passo(st, FERMO, L.PASSO);
    assert.equal(st.fase, 'colpito'); assert.equal(st.vite, v); assert.equal(st.caselle.graffio, null);
    avanza(st, 1.35);
    if (v) { assert.equal(st.livello, 2); assert.equal(st.gomitoli.length, 2); assert.equal(st.piattaforme.length, 2); avanza(st, 1.2); }
  }
  assert.equal(st.fase, 'finita'); assert.equal(st.gradi.gatto, 2);
});

test('la scatola assorbe un colpo solo', () => {
  const st = inGioco(); L.raccogli(st, 'scatola');
  st.gomitoli = [L.gomitolo('L', st.gatto.x, P - 42, 1)]; L.passo(st, FERMO, L.PASSO);
  assert.equal(st.vite, 3); assert.equal(st.scatola, false); assert.equal(st.fase, 'gioco');
});

test('persa la scatola, si è al sicuro finché il gomitolo non si sposta', () => {
  const st = inGioco(); L.raccogli(st, 'scatola');
  const g = L.gomitolo('L', st.gatto.x, P - 42, 1); st.gomitoli = [g];
  for (let i = 0; i < 3 / L.PASSO; i++) { g.x = st.gatto.x; g.y = P - 42; g.vy = 0; L.passo(st, FERMO, L.PASSO); } // tenuto addosso
  assert.equal(st.scatola, false); assert.equal(st.fase, 'gioco'); assert.equal(st.vite, 3);
  g.x = 60; L.passo(st, FERMO, L.PASSO); assert.equal(st.gatto.riparo, false);
  g.x = st.gatto.x; g.y = P - 42; L.passo(st, FERMO, L.PASSO); assert.equal(st.vite, 2); // un nuovo urto vale
});

test('focus: i gomitoli fermi si attraversano, anche se il tempo riparte a contatto', () => {
  const st = inGioco(); L.raccogli(st, 'scatola'); L.raccogli(st, 'focus');
  const g = L.gomitolo('L', st.gatto.x + 90, P - 40, 1); st.gomitoli = [g];
  avanza(st, 1, { dir: 1 }); assert.ok(st.gatto.x > g.x + 90); // passato dall'altra parte
  assert.equal(st.vite, 3); assert.equal(st.scatola, true); // e la scatola è intatta
  st.scatola = false; st.gatto.x = g.x; avanza(st, 2.99); g.vx = 0; g.vy = 0;
  avanza(st, 0.05); assert.deepEqual(st.tempi, []); assert.equal(st.fase, 'gioco');
  g.x = 60; L.passo(st, FERMO, L.PASSO); g.x = st.gatto.x; g.y = P - 40; L.passo(st, FERMO, L.PASSO);
  assert.equal(st.vite, 2);
});

test('scatola e scatto convivono, in qualsiasi ordine; usare lo scatto rompe la scatola', () => {
  for (const ordine of [['scatola', 'scatto'], ['scatto', 'scatola']]) {
    const st = inGioco(); for (const o of ordine) L.raccogli(st, o);
    assert.equal(st.scatola, true); assert.equal(st.caselle.difesa, 'scatto');
    st.gomitoli = [L.gomitolo('XS', 30, 300, 1)]; st.gomitoli[0].vx = 0; st.gatto.x = 300;
    st.eventi.length = 0; L.passo(st, { dir: 1, difesa: true }, L.PASSO);
    assert.equal(st.scatola, false); assert.equal(st.caselle.difesa, 'scatto'); // lo scatto resta
    assert.deepEqual(st.eventi.map((e) => e.tipo), ['scatto', 'scatolaRotta']);
    avanza(st, 0.5); assert.ok(st.gatto.protetto <= 0); // nessuna protezione regalata
    // in ricarica lo scatto non parte e una scatola nuova resta intera
    L.raccogli(st, 'scatola'); L.passo(st, { dir: 1, difesa: true }, L.PASSO); assert.equal(st.scatola, true);
    // un urto rompe la scatola ma non toglie lo scatto; morendo si perde anche quello
    st.gomitoli = [L.gomitolo('L', st.gatto.x, P - 42, 1)]; L.passo(st, FERMO, L.PASSO);
    assert.equal(st.scatola, false); assert.equal(st.caselle.difesa, 'scatto'); assert.equal(st.vite, 3);
  }
});

test('di livello in livello passa solo la Difesa; i miglioramenti restano', () => {
  for (const difesa of ['scatto', 'pancia', 'soffio']) for (const graffio of ['doppio', 'artiglio', 'tiragraffi']) {
    const st = inGioco(0); st.gradi.graffio = 2;
    for (const o of [difesa, graffio, 'scatola', 'erba']) L.raccogli(st, o);
    st.gatto.ricarica = 5;
    st.gomitoli = []; avanza(st, L.FASI.ripulito + 0.1);
    assert.equal(st.fase, 'scelta');
    L.scegli(st, 'gatto'); assert.equal(st.livello, 1);
    assert.deepEqual(st.caselle, { graffio: null, difesa }); assert.deepEqual(st.tempi, []);
    assert.equal(st.scatola, false); assert.equal(st.gatto.ricarica, 0);
    assert.equal(st.gradi.graffio, 2); assert.equal(st.gradi.gatto, 1);
  }
});

test('scatto felino: invulnerabile mentre scatta, poi ricarica', () => {
  const st = inGioco(); L.raccogli(st, 'scatto'); st.gatto.x = 300;
  st.gomitoli = [L.gomitolo('L', 370, P - 42, 1)]; st.gomitoli[0].vx = 0; st.gomitoli[0].vy = -100;
  L.passo(st, { dir: 1, fuoco: false, difesa: true }, L.PASSO); avanza(st, 0.2, { dir: 1 });
  assert.equal(st.fase, 'gioco'); assert.ok(st.gatto.x > 420);
  const r = st.gatto.ricarica; L.passo(st, { dir: 1, difesa: true }, L.PASSO); assert.ok(st.gatto.ricarica < r);
});

const DIFESA = { dir: 0, fuoco: false, difesa: true };

test('furia felina: due secondi fermi a graffiare, poi una ricarica lenta', () => {
  const st = inGioco(); L.raccogli(st, 'pancia'); st.gatto.x = 300;
  st.gomitoli = [L.gomitolo('XS', 440, 300, 1)]; st.gomitoli[0].vx = 0;
  L.passo(st, DIFESA, L.PASSO); assert.equal(st.caselle.difesa, 'pancia');
  avanza(st, 1.9, { dir: 1, fuoco: true }); assert.ok(st.gatto.pancia > 0); assert.equal(st.gatto.x, 300); assert.equal(st.graffi.length, 0);
  avanza(st, 0.2); assert.equal(st.gatto.pancia, 0);
  L.passo(st, DIFESA, L.PASSO); assert.equal(st.gatto.pancia, 0); // in ricarica non parte
  avanza(st, 0.2, { dir: 1 }); assert.ok(st.gatto.x > 300);
  st.eventi.length = 0; avanza(st, L.PANCIA.ricarica - 2.5); L.passo(st, DIFESA, L.PASSO); assert.equal(st.gatto.pancia, 0);
  avanza(st, 0.4); assert.equal(st.eventi.filter((e) => e.tipo === 'pronta').length, 1);
  L.passo(st, DIFESA, L.PASSO); assert.ok(st.gatto.pancia > 0);
  // raccogliere lo scatto la sostituisce, ed è subito pronto
  avanza(st, 2.5); L.raccogli(st, 'scatto'); assert.equal(st.caselle.difesa, 'scatto'); assert.equal(st.gatto.ricarica, 0);
});

test('furia felina: divide come un graffio, una taglia per volta, senza ferire il gatto', () => {
  const st = inGioco(); L.raccogli(st, 'pancia'); st.gatto.x = C;
  st.gomitoli = [L.gomitolo('XL', C, P - 112, 1)]; st.gomitoli[0].vx = 0;
  L.passo(st, DIFESA, L.PASSO); assert.deepEqual(st.gomitoli.map((g) => g.t), ['L', 'L']);
  avanza(st, 0.3); assert.deepEqual(st.gomitoli.map((g) => g.t), ['L', 'L']); // lo scampo evita la strage immediata
  avanza(st, 1.6); assert.equal(st.vite, 3); assert.equal(st.fase, 'gioco');
  // i gomitoli lontani non vengono toccati
  const b = inGioco(); L.raccogli(b, 'pancia'); b.gatto.x = 200; b.gomitoli = [L.gomitolo('M', 380, P - 112, 1)];
  L.passo(b, DIFESA, L.PASSO); avanza(b, 1); assert.deepEqual(b.gomitoli.map((g) => g.t), ['M']);
});

test('la scatola raccolta durante la Difesa non si rompe: con lo scatto si prende al volo, con pancia e soffio aspetta la fine', () => {
  for (const [difesa, dura] of [['scatto', 0], ['pancia', L.PANCIA.durata], ['soffio', L.SOFFIO.durata]]) {
    const st = inGioco(0); st.gomitoli = [L.gomitolo('XS', 450, 300, 1)]; st.gomitoli[0].vx = 0; st.gatto.x = 200; L.raccogli(st, difesa);
    L.passo(st, { dir: 1, difesa: true }, L.PASSO); L.lasciaOggetto(st, 'scatola', st.gatto.x + 10, P - 15); st.eventi = [];
    avanza(st, 0.05); assert.equal(st.scatola, !dura, difesa); if (dura) { avanza(st, dura - 0.1); assert.equal(st.scatola, false); assert.equal(st.oggetti.length, 1, 'aspetta a terra'); }
    avanza(st, 1); assert.equal(st.scatola, true, difesa); assert.ok(!st.eventi.some((e) => e.tipo === 'scatolaRotta'));
  }
});

test('fine livello: gli effetti si spengono subito; il gatto si muove ancora per raccogliere, ma non graffia e non usa la Difesa', () => {
  const finito = (x, ...aTerra) => {
    const st = inGioco(14); for (const o of ['scatto', 'doppio', 'scatola', 'focus', 'erba']) L.raccogli(st, o);
    st.gatto.x = x; L.passo(st, { dir: 1, difesa: true }, L.PASSO); for (const [o, dove] of aTerra) L.lasciaOggetto(st, o, dove, P - 15);
    st.gomitoli = []; L.passo(st, FERMO, L.PASSO); assert.equal(st.fase, 'ripulito'); return st;
  }, spento = (st, difesa = 'scatto') => assert.deepEqual([st.caselle, st.tempi, st.scatola, st.gatto.scatto, st.graffi.length], [{ graffio: null, difesa }, [], false, 0, 0]);
  let st = finito(200); spento(st);
  let da = st.gatto.x; const lanci = st.lanci; avanza(st, 0.5, { dir: 1, fuoco: true, difesa: true });
  assert.ok(Math.abs(st.gatto.x - da - 100) < 3, 'cammina normale, anche dove c’era la pozza'); assert.equal(st.gatto.moto, 1); assert.equal(st.lanci, lanci); spento(st);
  da = st.gatto.x; avanza(st, 0.5); assert.equal(st.gatto.x, da, 'non scivola più'); assert.equal(st.gatto.moto, 0);
  avanza(st, L.FASI.ripulito - 0.9); assert.equal(st.fase, 'scelta');
  // vita e Difesa si prendono; quello che non passa al livello dopo si prende senza effetto
  st = finito(200, ['erba', 260], ['tiragraffi', 290], ['scatola', 320], ['vita', 350], ['soffio', 380]); avanza(st, 1.2, { dir: 1 });
  assert.equal(st.oggetti.length, 0); assert.equal(st.vite, 4); spento(st, 'soffio');
  // dura sempre due secondi, anche con una vita ancora a terra
  st = finito(200, ['vita', 440]); avanza(st, 1.9); assert.equal(st.fase, 'ripulito'); avanza(st, 0.15); assert.equal(st.fase, 'scelta'); assert.equal(st.vite, 3);
  const [conPensile, p] = conAnta(false); conPensile.gomitoli = []; avanza(conPensile, 0.5); assert.equal(p.apertura, 0, 'le ante si richiudono');
});

test('furia felina: rompe la scatola, finisce il livello e protegge mentre ci si rialza', () => {
  let st = inGioco(); L.raccogli(st, 'scatola'); L.raccogli(st, 'pancia');
  st.gomitoli = [L.gomitolo('XS', st.gatto.x, P - 42, 1)]; L.passo(st, DIFESA, L.PASSO);
  assert.equal(st.scatola, false); assert.equal(st.fase, 'ripulito'); assert.equal(st.gatto.pancia, 0);
  // in ricarica il tasto non fa nulla e una scatola nuova resta intera
  st = inGioco(); L.raccogli(st, 'pancia'); st.gomitoli = [L.gomitolo('XS', 30, 300, 1)]; st.gomitoli[0].vx = 0;
  L.passo(st, DIFESA, L.PASSO); avanza(st, 2.5); L.raccogli(st, 'scatola'); L.passo(st, DIFESA, L.PASSO);
  assert.equal(st.scatola, true); assert.equal(st.gatto.pancia, 0);
  // un gomitolo ancora addosso alla fine non uccide finché non si sposta
  st = inGioco(); L.raccogli(st, 'pancia'); const g = L.gomitolo('L', st.gatto.x, P - 42, 1); st.gomitoli = [g];
  L.passo(st, DIFESA, L.PASSO); const [f] = st.gomitoli; st.gomitoli = [f];
  for (let i = 0; i < 3 / L.PASSO; i++) { f.x = st.gatto.x; f.y = P - 42; f.vy = 0; f.scampo = 1; L.passo(st, FERMO, L.PASSO); }
  assert.equal(st.gatto.pancia, 0); assert.equal(st.fase, 'gioco'); assert.equal(st.vite, 3);
});

test('soffio: per un secondo i gomitoli rimbalzano via, di lato e dall’alto, senza dividersi', () => {
  for (const [t, dx, y, vx] of [['XL', -60, P - 172, 1], ['L', 98, P - 42, -1], ['M', 20, P - 162, 1], ['S', -4, P - 152, 1], ['XS', 60, P - 22, -1]]) {
    const st = inGioco(); L.raccogli(st, 'soffio'); st.gatto.x = C;
    const g = L.gomitolo(t, C + dx, y, vx, 100); st.gomitoli = [g];
    L.passo(st, DIFESA, L.PASSO); let minimo = 1e9;
    for (let i = 0; i < 0.95 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); minimo = Math.min(minimo, Math.hypot(g.x - C, g.y - P + 24) - g.r); }
    assert.ok(minimo > 40, `${t}: arrivato a ${minimo.toFixed(0)}`); assert.equal(st.vite, 3); assert.equal(st.fase, 'gioco');
    assert.equal(st.gomitoli.length, 1); assert.equal(g.t, t); assert.equal(Math.abs(g.vx), 105);
    assert.ok(g.paura > 0 || Math.abs(g.x - C) > 90, t); // è stato respinto
    assert.equal(Math.sign(g.vx), Math.sign(g.x - C)); // se ne va
  }
});

test('soffio: salva anche con il gomitolo già addosso o con il gatto contro il muro', () => {
  for (const x of [18, C, L.CAMPO.w - 18]) for (const t of ['XL', 'M', 'XS']) {
    const st = inGioco(); L.raccogli(st, 'soffio'); st.gatto.x = x; st.gatto.protetto = 0.01;
    st.gomitoli = [L.gomitolo(t, x + 6, P - L.GOMITOLI[t].r - 5, 1)];
    L.passo(st, DIFESA, L.PASSO); avanza(st, 1.05); assert.equal(st.fase, 'gioco'); assert.equal(st.vite, 3);
  }
});

test('soffio: fermo e senza graffi, rompe la scatola, ricarica sempre di 10 secondi', () => {
  const st = inGioco(); L.raccogli(st, 'soffio'); L.raccogli(st, 'scatola'); st.gatto.x = 300;
  st.gomitoli = [L.gomitolo('XS', 30, 300, 1)]; st.gomitoli[0].vx = 0;
  L.passo(st, DIFESA, L.PASSO); assert.equal(st.scatola, false); assert.equal(st.caselle.difesa, 'soffio');
  avanza(st, 0.9, { dir: 1, fuoco: true }); assert.equal(st.gatto.x, 300); assert.equal(st.graffi.length, 0);
  avanza(st, 0.3, { dir: 1 }); assert.ok(st.gatto.x > 300);
  const ricariche = [st.gatto.ricaricaPiena];
  for (let i = 0; i < 5; i++) { avanza(st, st.gatto.ricarica + 0.05); L.passo(st, DIFESA, L.PASSO); ricariche.push(st.gatto.ricaricaPiena); avanza(st, 1.1); }
  assert.deepEqual(ricariche, [10, 10, 10, 10, 10, 10]);
});

test('soffio: allontana i gomitoli anche fermi o rallentati, senza infilarli nelle piattaforme', () => {
  for (const tempo of [null, 'erba', 'focus']) for (const [t, x, y] of [['M', C + 40, P - 42], ['L', C - 20, P - 82], ['XL', C, P - 82], ['S', C, P - 15], ['M', C, P - 24]]) {
    const st = inGioco(); L.raccogli(st, 'soffio'); if (tempo) L.raccogli(st, tempo);
    st.piattaforme = [{ x: C - 70, y: P - 192, w: 140, h: 36, rompibile: false, aspetto: 'fioriera' }];
    st.gomitoli = [L.gomitolo(t, x, y, x > C ? -1 : 1, 50)]; const g = st.gomitoli[0], caso = `${tempo} ${t}`;
    L.passo(st, { dir: 0, difesa: true }, L.PASSO); avanza(st, 0.9);
    const dx = Math.max(0, Math.abs(g.x - C) - 12), dy = Math.max(0, P - 45 - g.y); // distanza dalla sagoma del gatto
    assert.ok(Math.hypot(dx, dy) > g.r, `${caso}: ancora addosso`); assert.ok(g.paura > 0, caso);
    const sopra = g.x > C - 70 && g.x < C + 70; assert.ok(!sopra || g.y - g.r > P - 160 || g.y + g.r < P - 188, `${caso}: dentro la piattaforma`);
    if (tempo === 'focus') { const da = g.x; avanza(st, 1); assert.equal(g.x, da); assert.equal(g.paura, 0); }
    assert.equal(st.morti, 0);
  }
});

test('focus e furia felina: continua a graffiare chi le sta sopra, ma senza strage a catena', () => {
  for (const t of ['M', 'L', 'XL']) {
    const st = inGioco(); L.raccogli(st, 'pancia'); L.raccogli(st, 'focus');
    st.gomitoli = [L.gomitolo(t, C, P - L.GOMITOLI[t].r - 40, 1), L.gomitolo('XS', 440, 200, 1)];
    L.passo(st, { dir: 0, difesa: true }, L.PASSO); avanza(st, 2.1);
    assert.equal(st.colpi, 7, t); // 1 + 2 + 4
  }
});

test('una scatola che cade durante pancia o soffio aspetta che il gatto si rialzi', () => {
  for (const [difesa, dura] of [['pancia', L.PANCIA.durata], ['soffio', L.SOFFIO.durata]]) {
    const st = inGioco(); st.gomitoli = [L.gomitolo('XS', 440, 200, 1)]; st.gomitoli[0].vx = 0; L.raccogli(st, difesa);
    L.passo(st, { dir: 0, difesa: true }, L.PASSO); L.lasciaOggetto(st, 'scatola', C, P - 22);
    avanza(st, dura - 0.1); assert.equal(st.scatola, false); assert.equal(st.oggetti.length, 1);
    avanza(st, 0.2); assert.equal(st.scatola, true); assert.equal(st.oggetti.length, 0);
  }
});

// Un livello inventato, solo per la prova che lo usa.
function conLivello(l, prova) { L.LIVELLI.push({ stanza: 0, piattaforme: [], ...l }); try { const st = inGioco(L.LIVELLI.length - 1); st.invulnerabile = true; prova(st); } finally { L.LIVELLI.pop(); } }
const presi = (st) => st.oggetti.splice(0).map((o) => o.tipo), scoppiane = (st, t, lato, tira) => { const g = st.gomitoli.filter((q) => q.t === t).sort((a, b) => a.x - b.x); L.scoppia(st, g[lato < 0 ? 0 : g.length - 1], tira); return presi(st); };

// Che cosa lascia davvero ogni gomitolo, colpendoli tutti: 1 = il primo del livello, sx e dx = i due in cui si divide.
function cadono(n) {
  const st = inGioco(n); st.oggetti = []; const nome = new Map(st.gomitoli.map((g, i) => [g, String(i + 1)])), r = [];
  while (st.gomitoli.length) {
    const g = st.gomitoli[0], prima = new Set(st.gomitoli); L.scoppia(st, g); r.push(...presi(st).map((o) => `${nome.get(g)}: ${o}`));
    st.gomitoli.filter((q) => !prima.has(q)).forEach((q) => nome.set(q, `${nome.get(g)} ${q.vx < 0 ? 'sx' : 'dx'}`));
  }
  return r.sort();
}
test('oggetti: dove li ha messi chi ha fatto i livelli', () => {
  const attesi = {
    1: ['1 dx sx: erba', '1 sx dx: topolino', '1 sx: doppio'],
    2: ['1 sx dx: doppio', '2: scatto'],
    3: ['1 dx dx: erba', '1 sx: artiglio', '2 dx: scatola'],
    4: ['1 sx: scatola', '2: croccantini', '3: pancia'],
    5: ['1: soffio', '3 dx: artiglio', '5: focus'],
    6: ['17 sx: pancia', '18 dx: erba'],
    7: ['1 dx dx sx: pancia', '1 sx sx: doppio'],
    8: ['3: croccantini'],
    9: ['1 sx: tiragraffi', '2 dx: erba', '3 dx: soffio'],
    10: ['3: doppio', '6: focus'],
    11: ['3: artiglio', '5 sx: erba'],
    12: ['1 dx sx: scatto', '1 sx dx sx: erba', '1 sx: tiragraffi'],
    13: ['1 sx: doppio', '2 dx: scatola', '3 sx: soffio'],
    15: ['1 dx dx: erba', '2 dx sx: soffio', '2 sx: scatola'],
    16: ['2: pancia', '3: erba'],
    17: ['1 dx dx: scatola', '1 sx: artiglio', '2 dx: focus'],
    18: ['1 dx dx dx: focus', '1 dx sx sx: scatola', '1 sx: tiragraffi', '2 dx: soffio'],
    19: ['2: erba', '4: scatto', '6: doppio'],
    20: ['12: soffio', '6: scatola'],
    22: ['1 dx sx: erba', '1 sx: artiglio', '2 sx: scatto', '3 dx: scatola'],
    23: ['1 dx dx: focus', '1 sx: artiglio', '2 sx: scatola', '5: pancia'],
    24: ['1 dx dx dx: lisca', '1 dx dx sx: topolino', '1 dx dx: topolino', '1 dx sx dx: lisca', '1 dx sx sx: topolino', '1 dx: forbici', '1 sx dx dx: lisca', '1 sx dx sx: topolino',
      '1 sx dx: lisca', '1 sx sx dx: lisca', '1 sx sx sx: topolino', '1 sx sx: focus', '2 dx: scatola', '2 sx: lisca', '2: erba'],
25: ['1 sx: croccantini', '2 dx sx: croccantini', '3: soffio', '4: croccantini'],
        26: ['1 sx dx: scatola', '1: forbici', '2: pancia', '6: doppio'], // il sesto è l'S del terzo lampione da sinistra
    27: ['1 dx dx: focus', '1 sx: scatola', '1: lisca', '2 dx sx: soffio', '2 sx: artiglio', '2: croccantini', '3: lisca'],
    28: ['1 dx dx dx: croccantini', '1 dx sx: pancia', '1 sx dx: erba', '1 sx: tiragraffi', '2 sx: scatola'],
    29: ['1 dx sx: lisca', '1 sx: scatto', '2: erba', '4: scatola'],
    30: ['1 dx: lisca', '4 sx dx: focus', '6 sx: lisca', '7: doppio', '8: forbici'],
  };
  L.LIVELLI.forEach((_, n) => assert.deepEqual(cadono(n), attesi[n + 1] || [], `livello ${n + 1}`));
});
// Lo stesso per le piattaforme, graffiate una per una da sinistra a destra finché ce ne sono: [oggetto, x del pezzo rotto, quanti ne restano, y].
function rompono(n) {
  const st = inGioco(n), r = []; st.oggetti = []; st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 451, 500, 1)]; st.gomitoli[0].vx = 0; if (st.vento) st.vento.forza = 0; // se no il vento porta la XS davanti al graffio
  for (let p; (p = st.piattaforme.filter((q) => q.colpi).sort((a, b) => a.x - b.x || b.y - a.y)[0]);) {
    const prima = [...st.piattaforme], mezzo = p.x + p.w / 2, coperto = (x) => st.piattaforme.some((q) => !q.colpi && q.y > p.y && x >= q.x && x <= q.x + q.w); // dal centro, o dal punto più vicino che non abbia sotto qualcosa di fisso
    st.gatto.x = mezzo; for (let d = 1; d < p.w / 2 && coperto(st.gatto.x); d++) st.gatto.x = [mezzo + d, mezzo - d].find((x) => !coperto(x)) || mezzo;
    for (let c = p.colpi; c > 0; c--) { L.passo(st, FUOCO, L.PASSO); while (st.graffi.length) L.passo(st, FERMO, L.PASSO); } const rotto = prima.find((q) => !st.piattaforme.includes(q)); assert.ok(rotto, `livello ${n + 1}: non si arriva a ${p.x}, ${p.y}`);
    r.push(...presi(st).map((o) => [o, rotto.x, st.piattaforme.filter((q) => q.colpi).length, rotto.y]));
  }
  return r;
}
test('oggetti: dove li ha messi chi ha fatto i livelli, nelle piattaforme; quello per averle rotte tutte cade solo dall’ultima', () => {
  assert.deepEqual(rompono(2), [['focus', 284, 0, 340]]); assert.deepEqual(rompono(3), [['erba', 24, 1, 330], ['doppio', 316, 0, 330]]);
  const cinque = rompono(4); assert.deepEqual(cinque.map(([o, , restano]) => [o, restano === 0]), [['erba', false], ['vita', true]]); assert.equal(cinque[0][1], 206);
  const altri = {
    6: ['artiglio 114 364', 'doppio 232 430', 'scatola 190 232'], 7: ['forbici 314 332', 'forbici 338 332'],
    8: ['lisca 80 314', 'lisca 130 226', 'scatto 180 226', 'lisca 280 138', 'lisca 330 314'], 9: ['lisca 170 350', 'lisca 170 350'],
    10: ['erba 2 386', 'erba 138 118', 'pancia 206 413', 'topolino 328 252', 'lisca 396 243'], 11: ['soffio 356 375', 'topolino 390 375'], 12: ['focus 337 260'],
    13: ['scatto 135 290', 'forbici 363 290'], 14: ['pancia 0 70', 'lisca 184 70', 'doppio 414 70'], 15: ['topolino 28 330'], 16: ['forbici 315 447'],
    17: ['croccantini 86 384', 'lisca 350 250'], 18: ['topolino 24 320', 'croccantini 332 320'], 19: ['scatto 46 380', 'scatola 104 228', 'scatto 402 304'], 20: [],
    21: ['lisca 92 70', 'topolino 184 70', 'croccantini 322 70', 'focus 65 150', 'doppio 217 310', 'scatola 331 390'], 22: ['croccantini 120 262', 'lisca 296 262'], 23: ['forbici 83 310', 'croccantini 205 250'], 24: [],
  }, premi = { 6: ['lisca'], 7: ['croccantini'], 8: ['vita'], 10: ['topolino', 'topolino', 'topolino'], 12: ['croccantini'], 16: ['vita'], 19: ['vita'], 21: ['vita'] };
  for (const [n, dove] of Object.entries(altri)) {
    const tutti = rompono(n - 1), p = premi[n] || [], ceste = +n === 9 ? tutti.filter(([o]) => o === 'topolino') : [], r = tutti.filter((q) => !ceste.includes(q)), resto = r.slice(0, r.length - p.length); assert.deepEqual(resto.map(([o, x, , y]) => `${o} ${x} ${y}`).sort(), [...dove].sort(), `livello ${n}`);
    assert.deepEqual(r.slice(resto.length).map(([o, , restano]) => [o, restano]), p.map((o) => [o, 0]), `livello ${n}`);
    if (+n === 9) assert.deepEqual(ceste.map(([, x]) => x < C), [true, false], 'un topolino per cesta');
  }
});

test('oggetti: con il Tiragraffi, che salta una taglia, non se ne perde nessuno', () => {
  conLivello({ gomitoli: [['L', C, 200, 1, { qui: 'scatola', sx: { qui: 'doppio', sx: 'erba', dx: { dx: 'focus' } }, dx: { dx: { sx: 'scatto' } } }]] }, (st) => {
    assert.deepEqual(scoppiane(st, 'L', 0, true), ['scatola', 'doppio']); assert.deepEqual(st.gomitoli.map((g) => g.t), ['S', 'S']);
    assert.deepEqual(scoppiane(st, 'S', -1), ['erba']); assert.deepEqual(scoppiane(st, 'S', 1), []); assert.deepEqual(st.gomitoli.map((g) => g.dentro), [null, 'focus', 'scatto', null]);
  });
  // S diventa XS anche senza Tiragraffi: qui non si salta niente. E l'oggetto dell'ultimo gomitolo cade lo stesso
  conLivello({ gomitoli: [['S', C, 200, 1, { dx: 'scatto' }]] }, (st) => { assert.deepEqual(scoppiane(st, 'S', 0, true), []); assert.deepEqual(scoppiane(st, 'XS', -1), []); assert.deepEqual(scoppiane(st, 'XS', 1), ['scatto']); });
});

test('oggetti: l’ottava vita resta una per livello anche riprovando', () => {
  conLivello({ gomitoli: [['M', C, 200, 1, 'vita']] }, (st) => {
    assert.deepEqual(scoppiane(st, 'M', 0), ['vita']);
    L.caricaLivello(st, st.livello); assert.deepEqual(scoppiane(st, 'M', 0), []);
  });
});

test('oggetti: quello nascosto in una piattaforma cade quando si rompe, le altre sono vuote', () => {
  conLivello({ gomitoli: [['XS', 451, 500, 1]], piattaforme: L.fila('piatto', 100, 300, 3, 34, 12), nascosti: [[150, 305, 'scatola']] }, (st) => {
    st.gomitoli[0].vx = 0; const spara = (x) => { st.gatto.x = x; L.passo(st, FUOCO, L.PASSO); avanza(st, 0.8); return st.oggetti.map((o) => o.tipo); };
    assert.deepEqual(spara(117), []); assert.deepEqual(spara(151), ['scatola']); assert.equal(st.piattaforme.length, 1);
  });
});

test('oggetti: in ogni livello esistono, stanno in gomitoli che possono averli e in piattaforme che si rompono', () => {
  const guarda = (dentro, i, dove) => {
    if (typeof dentro === 'string') { assert.ok(L.OGGETTI[dentro], `${dove}: ${dentro}`); return; }
    for (const [k, v] of Object.entries(dentro)) { if (k === 'qui') guarda(v, i, dove); else { assert.ok(['sx', 'dx'].includes(k) && i > 0, `${dove}: ${k}`); guarda(v, i - 1, dove); } }
  };
  L.LIVELLI.forEach((l, n) => {
    for (const [t, , , , dentro] of l.gomitoli) if (dentro) guarda(dentro, L.TAGLIE.indexOf(t), `livello ${n + 1}`);
    for (const [, , o] of l.sparsi || []) assert.ok(L.OGGETTI[o]);
    for (const o of [l.tutteRotte || []].flat()) assert.ok(L.OGGETTI[o] && l.piattaforme.some((p) => p.colpi), `livello ${n + 1}`);
    for (const o of [l.gruppoRotto || []].flat()) assert.ok(L.OGGETTI[o] && l.piattaforme.some((p) => p.colpi && p.dentro), `livello ${n + 1}`);
    for (const [x, y, o] of l.nascosti || []) { assert.ok(L.OGGETTI[o]); assert.ok(l.piattaforme.find((p) => x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h && (p.colpi || p.angolo !== undefined)), `livello ${n + 1}: ${x}, ${y}`); }
  });
});

test('oggetti già in giro all’inizio: la lisca nella cesta di sinistra del 5, il topolino in cima al 6', () => {
  const solo = (n) => { const st = L.nuovaPartita(); L.caricaLivello(st, n); st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 451, 500, 1)]; st.gomitoli[0].vx = 0; assert.equal(st.oggetti.length, 1); while (st.fase !== 'gioco') L.passo(st, FERMO, L.PASSO); return st; };
  let st = solo(4); const dove = [84, 327]; avanza(st, 5); assert.deepEqual([st.oggetti[0].tipo, st.oggetti[0].x, st.oggetti[0].y], ['lisca', ...dove]); avanza(st, 1.2); assert.equal(st.oggetti.length, 0, 'sparisce come gli altri');
  st = solo(4); st.gatto.x = 84; L.passo(st, FUOCO, L.PASSO); avanza(st, 4); assert.equal(st.punti, 250, 'rotto il fondo cade in zampa');
  st = solo(5); st.gatto.x = 230; const o = st.oggetti[0], piani = new Set(); let s = 0; while (!o.terra && s < 20) { L.passo(st, FERMO, L.PASSO); s += L.PASSO; assert.ok(st.oggetti.includes(o)); if (o.su) piani.add(Math.round(o.y + 15)); } assert.deepEqual([...piani], [100, 166, 232, 298, 364, 430], 'un piano dopo l’altro');
});

test('forbici: tutti i gomitoli fino agli XS, una taglia alla volta, con punti, oggetti e rimbalzo di un colpo normale', () => {
  conLivello({ gomitoli: [['L', 120, 200, 1, { sx: 'erba', dx: { dx: 'lisca' } }], ['M', 340, 200, -1, 'doppio'], ['XS', 230, 100, 1]] }, (st) => {
    st.gatto.x = 20; L.raccogli(st, 'forbici'); const viste = []; let prima = '';
    for (let i = 0; i < 2 / L.PASSO; i++) { const eta = new Set(st.gomitoli); L.passo(st, FERMO, L.PASSO); const ora = st.gomitoli.map((g) => g.t).sort().join(' '); if (ora !== prima) { viste.push(ora); prima = ora; } for (const g of st.gomitoli) if (!eta.has(g)) assert.ok(g.vy < -100, 'salta in alto'); }
    assert.deepEqual(viste, ['M M S S XS', 'S S S S XS XS XS XS XS', Array(13).fill('XS').join(' ')]);
    const P_ = L.PUNTI; assert.equal(st.punti, P_.L + 3 * P_.M + 6 * P_.S); assert.deepEqual(presi(st).sort(), ['doppio', 'erba', 'lisca']); assert.equal(st.taglio, null); assert.equal(st.lanci, st.colpi);
  });
  // chi è nel tubo delle lavatrici viene tagliato appena esce
  const st = inGioco(12); st.invulnerabile = true; const g = L.gomitolo('M', 100, 100, 1); st.gomitoli = [L.gomitolo('XS', 451, 500, 1)]; st.bucato = [{ g, da: 0, a: 1, conto: 1 }]; L.raccogli(st, 'forbici'); avanza(st, 0.9); assert.equal(st.bucato.length, 1); avanza(st, 1); assert.ok(!st.bucato.length && st.gomitoli.every((q) => q.t === 'XS') && st.gomitoli.length === 5);
  // a livello finito, o ricominciandolo, non resta niente in sospeso
  const fine = inGioco(0); L.raccogli(fine, 'forbici'); L.caricaLivello(fine, 0); assert.equal(fine.taglio, null); fine.gomitoli = []; avanza(fine, 1.3); assert.equal(fine.fase, 'ripulito'); L.raccogli(fine, 'forbici'); assert.equal(fine.taglio, null);
});

test('oggetti da punti: 250 l’uno, anche a livello finito, e nient’altro', () => {
  for (const o of ['topolino', 'croccantini', 'lisca']) for (const finito of [false, true]) {
    const st = inGioco(0); if (finito) { st.gomitoli = []; L.passo(st, FERMO, L.PASSO); assert.equal(st.fase, 'ripulito'); }
    const punti = st.punti, prima = JSON.stringify([st.caselle, st.tempi, st.scatola, st.vite]); L.lasciaOggetto(st, o, st.gatto.x, P - 60); avanza(st, 0.1); assert.equal(st.punti, punti + 250); assert.equal(st.oggetti.length, 0); assert.equal(JSON.stringify([st.caselle, st.tempi, st.scatola, st.vite]), prima);
  }
});

test('topolino: al volo si prende; a terra scappa lontano dal gatto e non lo si raggiunge, se non rallenta', () => {
  const corsa = (gatto, x, effetto, dir) => { const st = inGioco(0); st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 451, 300, 1)]; st.gomitoli[0].vx = 0; st.gatto.x = gatto; L.lasciaOggetto(st, 'topolino', x, P - 40); const o = st.oggetti[0]; while (!o.terra && st.oggetti.length) L.passo(st, FERMO, L.PASSO); if (effetto) L.raccogli(st, effetto); const da = st.punti; let s = 0; while (st.oggetti.length && s < 7) { L.passo(st, { dir }, L.PASSO); s += L.PASSO; } return { preso: st.punti > da, s, verso: o.verso }; };
  for (const [gatto, x, verso] of [[100, 160, 1], [360, 300, -1]]) {
    const normale = corsa(gatto, x, null, verso); assert.equal(normale.verso, verso); assert.equal(normale.preso, false); assert.ok(normale.s < 1.2, 'esce dallo schermo');
    assert.equal(corsa(gatto, x, 'erba', verso).preso, true); assert.equal(corsa(gatto, x, 'focus', verso).preso, true);
  }
  assert.ok(L.TOPO > 200 * (1 + L.STATISTICHE.gatto.massimo * L.STATISTICHE.gatto.passo) && L.TOPO * 0.4 < 200, 'più veloce del gatto più veloce, più lento con l’erba');
  // da una piattaforma corre fino al bordo e ricade; chiuso fra due pareti va avanti e indietro finché non gli si apre il pavimento
  conLivello({ gomitoli: [['XS', 451, 500, 1]], piattaforme: [{ x: 100, y: 300, w: 120, h: 12, aspetto: 'mensola' }] }, (st) => { st.gomitoli[0].vx = 0; st.gatto.x = 20; L.lasciaOggetto(st, 'topolino', 150, 270); const o = st.oggetti[0]; avanza(st, 0.7); assert.ok(o.x > 220 && !o.su && o.y > 290, `${o.x}, ${o.y}`); });
  const st = inGioco(6); st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 451, 500, 1)]; st.gomitoli[0].vx = 0; st.gatto.x = 20; L.lasciaOggetto(st, 'topolino', 338, 300); const o = st.oggetti[0], versi = new Set(); for (let i = 0; i < 5 / L.PASSO; i++) { L.passo(st, FERMO, L.PASSO); if (o.verso) versi.add(o.verso); assert.ok(o.x >= 256 + 14 && o.x <= 420 - 14, String(o.x)); } assert.equal(versi.size, 2);
  avanza(st, 9); assert.ok(st.oggetti.includes(o) && o.su, 'corre, quindi non scade'); L.raccogli(st, 'focus'); const fermo = o.x; avanza(st, 2); assert.equal(o.x, fermo); st.piattaforme = st.piattaforme.filter((p) => p.y < 320); avanza(st, 0.5); assert.ok(!o.su && o.y > 330); avanza(st, 9); assert.equal(st.oggetti.length, 0);
});

test('topolini chiusi: sul ripiano di asciugamani del 13, nei cassetti del 20, nella stanza del 23; escono solo rompendo', () => {
  for (const [n, y, da, a, quanti] of [[12, 275, 36, 424, 1], [19, 291, 125, 335, 2], [22, 295, 311, 389, 1]]) {
    const st = inGioco(n); st.invulnerabile = true; st.robot = null; st.gomitoli = [L.gomitolo('XS', 451, 560, 1)]; st.gomitoli[0].vx = 0; st.gatto.x = 20; const topi = [...st.oggetti], giri = topi.map(() => 0); assert.equal(topi.length, quanti);
    for (let i = 0; i < 20 / L.PASSO; i++) { const prima = topi.map((o) => o.verso); L.passo(st, FERMO, L.PASSO); topi.forEach((o, k) => { if (prima[k] && prima[k] !== o.verso) giri[k]++; assert.ok(o.y === y && o.x >= da - 1 && o.x <= a + 1, `livello ${n + 1}: ${o.x}, ${o.y}`); }); }
    assert.ok(giri.every((g) => g > 5), `livello ${n + 1}: ${giri}`); assert.equal(st.oggetti.length, quanti);
    // un pezzo rotto basta: il topolino non lo salta di corsa
    const o = topi[0], p = st.piattaforme.find((q) => q.colpi && q.y === y + 15 && q.x >= da - 20 && (n === 19 ? o.x > q.x && o.x < q.x + q.w : true)); st.piattaforme = st.piattaforme.filter((q) => q !== p); avanza(st, 4); assert.ok(!o.su && o.y > y + 20, `livello ${n + 1}: cade`);
  }
});

test('interrotta, la partita riprende dall’inizio del livello con quello che si aveva allora; le vite perse restano perse', () => {
  const st = inGioco(5); Object.assign(st, { punti: 900, prova: false }); st.gradi.graffio = 2; st.caselle.difesa = 'soffio'; L.caricaLivello(st, 6); avanza(st, 1.2); L.guadagna(st, 500); st.gatto.x = 60; L.raccogli(st, 'scatto'); st.vitaCaduta = true;
  const di = (s) => [s.livello, s.fase, s.punti, s.vite, s.gradi.graffio, s.caselle.difesa, s.vitaCaduta, s.gatto.x, s.gomitoli.length], torna = (s) => L.riprendi(JSON.parse(JSON.stringify(s.tappa)));
  assert.deepEqual(di(torna(st)), [6, 'pronti', 900, 3, 2, 'soffio', false, C, 1]);
  st.gomitoli = [L.gomitolo('S', 60, P - 30, 1)]; L.passo(st, FERMO, L.PASSO); assert.equal(st.fase, 'colpito'); assert.deepEqual(di(torna(st)), [6, 'pronti', 1400, 2, 2, null, true, C, 1], 'uscire mentre si muore non salva la vita');
  // livello finito: si riprende dalla scelta, con quello che si è raccolto festeggiando
  avanza(st, 3); st.gomitoli = []; L.passo(st, FERMO, L.PASSO); assert.equal(st.fase, 'ripulito'); assert.equal(torna(st).fase, 'scelta'); L.guadagna(st, 250); avanza(st, 2.5); const s = torna(st); assert.deepEqual([s.fase, s.punti], ['scelta', st.punti]); assert.ok(L.scegli(s, 'gatto')); assert.equal(s.livello, 7);
  // perse tutte le vite: dall'inizio della stanza, da zero; vinto: dal primo livello
  L.caricaLivello(st, 7); avanza(st, 1.2); st.vite = 1; st.gomitoli = [L.gomitolo('S', st.gatto.x, P - 30, 1)]; L.passo(st, FERMO, L.PASSO); assert.deepEqual(di(torna(st)).slice(0, 6), [6, 'pronti', 0, 3, 0, null]);
  const ultimo = inGioco(L.LIVELLI.length - 1); assert.equal(torna(ultimo).fase, 'pronti'); Object.assign(ultimo.rete, { seconda: true, vita: 0 }); avanza(ultimo, 3); assert.equal(ultimo.fase, 'libero'); assert.equal(torna(ultimo).livello, 0);
  for (const male of [null, undefined, {}, 7, 'x', { livello: 99, vite: 3 }, { livello: 2, vite: 0 }, { livello: 2, vite: 'tre' }, { livello: -1, vite: 3 }, { livello: 'length', vite: 3 }]) assert.equal(L.riprendi(male), null);
  assert.deepEqual(di(L.riprendi({ livello: 2, vite: 2, gradi: { graffio: 99 }, caselle: { difesa: 'inesistente' }, conti: { punti: 'tanti' } })).slice(0, 6), [2, 'pronti', 0, 2, 5, null]);
});

test('come si gioca: ogni scenetta mostra quello che spiega, e il gatto non viene mai toccato', () => {
  const attesi = [[], ['sparo', 'scoppio M', 'sparo', 'scoppio S'], ['sparo', 'sparo', 'rottura', 'raccolto doppio'], ['sparo', 'scoppio S', 'raccolto focus', 'sparo', 'scoppio M'], ['soffio', 'spavento S', 'spavento S'], ['sparo', 'scoppio XS', 'ripulito']];
  assert.equal(L.LEZIONI.length, attesi.length);
  L.LEZIONI.forEach((l, n) => {
    const z = L.nuovaLezione(n), fatti = [], versi = new Set(); let avanti = true, passi = 0;
    while (avanti) { avanti = L.passoLezione(z); passi++; versi.add(z.comandi.dir * (z.comandi.piano ? 1 : 2)); fatti.push(...z.st.eventi.splice(0).map((e) => [e.tipo, e.t || e.oggetto].filter(Boolean).join(' ')));
      // nemmeno la sagoma disegnata, orecchie comprese, che è più grande di quello che si può colpire: sembrerebbe preso
      for (const g of z.st.gomitoli) assert.ok(Math.hypot(Math.max(0, Math.abs(g.x - z.st.gatto.x) - 17), Math.max(0, 541 - g.y)) - g.r > 20, `${l.titolo}: ${g.t} addosso al gatto a ${z.t.toFixed(2)} secondi`); }
    assert.deepEqual(fatti, attesi[n], l.titolo); assert.ok(Math.abs(passi * L.PASSO - l.dura) < 0.02 && l.dura > 5); assert.equal(z.copione.length, 0); assert.equal(z.st.morti, 0); assert.equal(z.st.intatto, true);
    if (n === 0) assert.deepEqual([...versi].sort(), [-1, -2, 0, 2].sort(), 'cammina e corre');
  });
});

test('due oggetti nella stessa piattaforma cadono ben separati', () => {
  const st = inGioco(8); st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 451, 560, 1)]; st.gomitoli[0].vx = 0; st.gatto.x = 200;
  for (let i = 0; i < 2; i++) { L.passo(st, FUOCO, L.PASSO); while (st.graffi.length) L.passo(st, FERMO, L.PASSO); } assert.deepEqual(st.oggetti.map((o) => [o.tipo, o.x]), [['lisca', 200], ['lisca', 260]]);
});

test('fine livello: scelta di una statistica, poi vittoria dopo l’ultimo', () => {
  const st = inGioco();
  for (let l = 0; l < L.LIVELLI.length; l++) {
    if (st.rete) { Object.assign(st.rete, { seconda: true, vita: 0 }); avanza(st, 3); assert.equal(st.fase, 'libero'); avanza(st, L.CODA.reduce((s, q) => s + q.dura, 1)); break; }
    st.gomitoli = [L.gomitolo('XS', st.gatto.x, P - 72, 1)]; // sotto le piattaforme
    st.gomitoli[0].vx = 0; L.passo(st, FUOCO, L.PASSO); avanza(st, 2.5); if (st.fase === 'ripresa') avanza(st, L.FASI.ripresa);
    if (l < L.LIVELLI.length - 1) {
      if (l >= 18) { assert.deepEqual([st.fase, st.livello], ['pronti', l + 1]); avanza(st, 1.2); continue; } // 3, 5 e 10 gradi: finiti quelli non si sceglie più
      assert.equal(st.fase, 'scelta'); const v = L.velocitaGatto(st);
      const k = l < 3 ? 'gatto' : l < 8 ? 'graffio' : 'durata';
      for (const g in st.gradi) if (L.pieno(st.gradi, g)) assert.equal(L.scegli(st, g), false, g); assert.ok(L.scegli(st, k)); if (k === 'gatto') assert.ok(L.velocitaGatto(st) > v * 1.09); assert.equal(st.livello, l + 1); avanza(st, 1.2);
    }
  }
  assert.equal(st.fase, 'vittoria');
});

test('il graffio non passa mai sopra a un pezzo che si rompe: se l’unghia di mezzo trova un buco, contano quelle ai lati', () => {
  const U = L.GRAFFIO.unghia, pezzo = (x, y, colpi = 1) => ({ x, y, w: 38, h: 12, aspetto: 'mattone', ...(colpi ? { colpi } : {}) });
  const spara = (x, ...pezzi) => { const st = inGioco(); st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 451, 560, 1)]; st.gomitoli[0].vx = 0; st.piattaforme = pezzi; st.gatto.x = x; L.passo(st, FUOCO, L.PASSO); while (st.graffi.length) L.passo(st, FERMO, L.PASSO); return st.piattaforme.map((p) => p.x); };
  assert.deepEqual(spara(230, pezzo(194, 300), pezzo(232, 300)), [232], 'prima quello sopra l’unghia di mezzo'); assert.deepEqual(spara(234, pezzo(194, 300), pezzo(232, 300)), [194]);
  assert.deepEqual(spara(230, pezzo(232, 300)), [], 'poi quello accanto'); assert.deepEqual(spara(232 - U - 0.5, pezzo(232, 300)), [232], 'più in là passa'); assert.deepEqual(spara(270 + U + 0.5, pezzo(232, 300)), [232]);
  assert.deepEqual(spara(230, pezzo(232, 300, 0), pezzo(194, 200)), [232], 'un pezzo fisso ferma solo l’unghia di mezzo');
  const st = inGioco(5); st.invulnerabile = true; st.gomitoli = [L.gomitolo('XS', 20, 560, 1)]; st.gomitoli[0].vx = 0; assert.equal(st.gatto.x, 230); for (let i = 0; i < 12; i++) { L.passo(st, FUOCO, L.PASSO); while (st.graffi.length) L.passo(st, FERMO, L.PASSO); }
  const k = st.gatto.x; assert.equal(st.piattaforme.length, 44); assert.ok(st.piattaforme.every((p) => k + U < p.x || k - U > p.x + p.w), 'livello 6: si parte sulla giuntura, due graffi per piano aprono un passaggio pulito');
});

test('livello 21: nessuna casetta è coperta da una scatola', () => {
  const tutti = inGioco(20).piattaforme; for (const p of tutti.filter((q) => q.aspetto === 'casetta')) assert.ok(!tutti.some((q) => !q.colpi && q.y > p.y && q.x < p.x + p.w && q.x + q.w > p.x), `casetta a ${p.x}, ${p.y}`);
});

test('livello 21, come un pachinko: aperte le assicelle, le XS rimbalzano fra i perni, arrivano a terra poche alla volta e non ne resta nessuna', () => {
  const st = inGioco(20), giu = new Map(), urti = new Map(); st.invulnerabile = true; avanza(st, 2); assert.ok(st.gomitoli.every((g) => g.y < 70), 'chiuse in alto'); st.piattaforme = st.piattaforme.filter((p) => p.aspetto !== 'assicella'); st.gatto.x = -500;
  for (let t = 0; t < 40 && giu.size < 28; t += L.PASSO) {
    const vy = new Map(st.gomitoli.map((g) => [g.id, g.vy])); L.passo(st, FERMO, L.PASSO); st.gatto.x = -500;
    for (const g of st.gomitoli) if (!giu.has(g.id)) { if (g.y + g.r > P - 2) giu.set(g.id, t); else if (vy.get(g.id) > 0 && g.vy < 0) urti.set(g.id, (urti.get(g.id) || 0) + 1); }
  }
  const arrivi = [...giu.values()].sort((a, b) => a - b), somma = [...urti.values()].reduce((a, b) => a + b, 0); assert.equal(arrivi.length, 28);
  assert.ok(somma / 28 > 4, `${somma} rimbalzi`); assert.ok(arrivi[14] > 4 && arrivi[27] < 30, `metà in ${arrivi[14]}, tutte in ${arrivi[27]}`);
});

test('i livelli 7, 14 e 21 non si vincono restando fermi alla partenza a graffiare', () => {
  for (const n of [6, 13, 20]) for (const graffio of [0, 3, 5]) for (let ritardo = 0; ritardo < 1; ritardo += 0.2) {
    const st = inGioco(n); st.gradi.graffio = graffio; assert.equal(st.gatto.x, 230); avanza(st, ritardo);
    for (let t = 0; t < 60 && st.fase === 'gioco'; t += L.PASSO) L.passo(st, FUOCO, L.PASSO);
    assert.notEqual(st.fase, 'ripulito', `livello ${n + 1}, graffio ${graffio}, ritardo ${ritardo.toFixed(1)}`);
  }
});

test('i graffi finiti lasciano un segno, che sparisce quando si ricarica il livello', () => {
  const st = inGioco(); st.gomitoli = [L.gomitolo('XS', 30, 300, 1)]; st.gomitoli[0].vx = 0; st.invulnerabile = true;
  L.passo(st, FUOCO, L.PASSO); assert.equal(st.segni.length, 0);
  avanza(st, 1); assert.equal(st.segni.length, 1); assert.equal(st.segni[0].x, st.gatto.x);
  L.caricaLivello(st, 0); assert.equal(st.segni.length, 0);
});

test('punti: più il gomitolo è piccolo più vale, e il totale di ogni livello non cambia per caso', () => {
  for (const [t, n] of [['XS', 300], ['S', 800], ['M', 1750], ['L', 3600], ['XL', 7250]]) {
    const st = inGioco(); st.gomitoli = [L.gomitolo(t, C, 200, 1)]; svuota(st); assert.equal(st.punti, n, t);
  }
  const st = inGioco(); st.eventi = []; L.scoppia(st, st.gomitoli[0]);
  assert.equal(st.eventi.find((e) => e.tipo === 'scoppio').punti, 100);
});

test('punti: una vita ogni 25.000 fino a 100.000, poi ogni 50.000, una volta sola per soglia', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(L.sogliaVita), [25000, 50000, 75000, 100000, 150000, 200000, 250000]);
  const st = inGioco(); st.eventi = [];
  L.guadagna(st, 24999); assert.equal(st.vite, 3); L.guadagna(st, 1); assert.equal(st.vite, 4); L.guadagna(st, 100); assert.equal(st.vite, 4);
  L.guadagna(st, 80000); assert.equal(st.vite, 7); L.guadagna(st, 44800); assert.equal(st.vite, 7); L.guadagna(st, 100); assert.equal(st.vite, 8);
  assert.equal(st.eventi.filter((e) => e.tipo === 'vitaExtra').length, 5);
});

test('punti: morendo restano, e la partita nuova riparte da zero', () => {
  const st = inGioco(); L.scoppia(st, st.gomitoli[0]); const g = st.gomitoli[0]; Object.assign(g, { x: st.gatto.x, y: P - 40, vx: 0, scampo: 0 });
  L.passo(st, FERMO, L.PASSO); assert.equal(st.fase, 'colpito'); avanza(st, 1.5);
  assert.deepEqual([st.vite, st.punti, st.gomitoli.length, st.intatto, st.tempoLivello], [2, 100, 1, false, 0]);
  assert.deepEqual([L.nuovaPartita().punti, L.nuovaPartita().viteExtra], [0, 0]);
});

test('punti: a fine livello premia la velocità e chi non è mai stato toccato', () => {
  const fine = (secondi, f) => { const st = inGioco(); if (f) f(st); st.tempoLivello = secondi; st.gomitoli = []; st.eventi = []; L.passo(st, FERMO, L.PASSO); assert.equal(st.fase, 'ripulito'); return [st.punti, st.eventi.find((e) => e.tipo === 'ripulito').bonus]; };
  assert.deepEqual(fine(20), [1300, { veloce: 800, intatto: 500 }]);
  assert.deepEqual(fine(90), [500, { veloce: 0, intatto: 500 }]);
  // anche perdere la scatola è essere toccati
  assert.deepEqual(fine(20, (st) => { st.scatola = true; st.gomitoli = [L.gomitolo('S', st.gatto.x, P - 40, 1)]; L.passo(st, FERMO, L.PASSO); assert.equal(st.scatola, false); }), [800, { veloce: 800, intatto: 0 }]);
  // al livello dopo si riparte puliti
  const st = inGioco(); st.intatto = false; st.gomitoli = []; avanza(st, 2.1); L.scegli(st, 'gatto'); assert.deepEqual([st.livello, st.intatto, st.tempoLivello], [1, true, 0]);
});

// Panico. sale = porta la barra a un passo dalla fine e la chiude con uno scoppio.
function inPanico(seme = 5, livello = 0) { const st = L.nuovoPanico(seme); if (livello) L.caricaLivello(st, livello); st.invulnerabile = true; avanza(st, 1.2); assert.equal(st.fase, 'gioco'); return st; }
const passa = (st) => L.passo(st, FERMO, L.PASSO), sale = (st) => { st.colpi += L.PANICO.scoppi; passa(st); };
const pesoDi = (st) => st.gomitoli.reduce((s, g) => s + (g.giro ? 0 : L.PESO[g.t]), 0);

test('panico: campo vuoto e doppio graffio; i gomitoli calano dal soffitto, e con lo stesso seme sono gli stessi', () => {
  const corsa = (seme) => { const st = inPanico(seme), visti = []; for (let i = 0; i < 20 / L.PASSO; i++) { passa(st); for (const g of st.gomitoli) if (!visti.some((v) => v.g === g)) { visti.push({ g, da: [g.t, Math.round(g.x), g.vx, i] }); assert.ok(g.arriva && g.y < 0, 'nasce sopra il soffitto'); } } return visti.map((v) => v.da); };
  const st = L.nuovoPanico(5); assert.deepEqual([st.vite, st.piattaforme.length, st.gomitoli.length, st.caselle.graffio, st.tappa], [3, 0, 0, 'doppio', null]);
  assert.deepEqual(corsa(5), corsa(5)); assert.notDeepEqual(corsa(5), corsa(6)); assert.ok(corsa(5).length >= 3);
  const uno = inPanico(); avanza(uno, 3); const g = uno.gomitoli[0]; assert.equal(g.arriva, false); assert.ok(g.y > 100, 'staccato dal filo, cade');
});

test('panico: ogni livello chiede gli stessi scoppi, e quelli in più valgono per il livello dopo', () => {
  const st = inPanico(); st.colpi += L.PANICO.scoppi - 1; passa(st); assert.equal(st.livello, 0); st.colpi += 3; passa(st); assert.deepEqual([st.livello, st.panico.barra], [1, 2]);
  L.scoppia(st, st.gomitoli[0] || (st.gomitoli = [L.gomitolo('XS', 50, 100, 1)])[0], false); passa(st); assert.equal(st.panico.barra, 3);
});

test('panico: salendo i gomitoli sono più grandi e veloci, e in campo non ce ne stanno mai troppi', () => {
  const misura = (livello) => { const st = inPanico(3, livello), taglie = []; let max = 0; st.panico.attesi = []; for (let i = 0; i < 40 / L.PASSO; i++) { passa(st); st.panico.ozio = 0; max = Math.max(max, pesoDi(st)); if (i % 240 === 0 && st.gomitoli.length) { taglie.push(L.PESO[st.gomitoli[0].t]); st.gomitoli.shift(); } } return { max, media: taglie.reduce((a, b) => a + b, 0) / taglie.length, v: L.velocitaPanico(st) }; };
  const a = misura(0), b = misura(45), c = misura(L.PANICO.livelli - 2); assert.ok(a.media < b.media && b.media < c.media, JSON.stringify([a, b, c])); assert.ok(a.max <= 12 && b.max <= 45 && c.max <= 56, JSON.stringify([a, b, c])); assert.ok(a.v < b.v && b.v < c.v);
});

test('panico: chi non colpisce niente si trova più gomitoli addosso', () => {
  const quanti = (pigro) => { const st = inPanico(9, 30); st.panico.attesi = []; for (let i = 0; i < 40 / L.PASSO; i++) { if (!pigro) st.panico.ozio = 0; passa(st); } return pesoDi(st); };
  assert.ok(quanti(true) > quanti(false));
});

const ORO = ['focus', 'forbici'], ARGENTO = ['scatto', 'pancia', 'soffio'], conGiro = (x, y, giro) => Object.assign(L.gomitolo('M', x, y, 1), { giro });
test('panico: i gomitoli speciali arrivano mostrando una figura a caso, non sempre la stessa', () => {
  for (const [giro, livello] of [[ORO, 9], [ARGENTO, 14]]) {
    const conta = {}; for (let k = 0; k < 300; k++) { const st = inPanico(1000 + k, livello); let g; while (!(g = st.gomitoli.find((x) => x.giro))) passa(st); conta[g.giro[0]] = (conta[g.giro[0]] || 0) + 1; const da = giro.indexOf(g.giro[0]); assert.deepEqual(g.giro, [...giro.slice(da), ...giro.slice(0, da)], 'poi il turno è sempre quello'); }
    for (const t of giro) assert.ok(Math.abs(conta[t] / 300 - 1 / giro.length) < 0.12, JSON.stringify(conta));
  }
});

test('panico: i gomitoli speciali arrivano ai livelli giusti, uno per volta, e a ogni rimbalzo mostrano la cosa dopo', () => {
  const quali = (livello) => { const st = inPanico(4, livello), visti = []; for (let i = 0; i < 6 / L.PASSO; i++) { passa(st); st.panico.ozio = 0; assert.ok(st.gomitoli.filter((g) => g.giro && g.arriva).length <= 1); for (const g of st.gomitoli) if (g.giro && !visti.includes(g)) visti.push(g); } return visti.map((g) => [...g.giro].sort().join()); };
  const oro = [...ORO].sort().join(), argento = [...ARGENTO].sort().join(); for (const [n, attesi] of [[9, []], [10, [oro]], [15, [argento]], [20, [oro]], [30, [oro, argento]], [45, [argento]], [99, []]]) assert.deepEqual(quali(n - 1), attesi, `livello ${n}`);
  for (const giro of [ORO, ARGENTO]) { const st = inPanico(); st.panico.attesa = 1e9; const g = conGiro(200, 200, giro), visti = [giro[0]]; st.gomitoli = [g]; for (let i = 0; i < 12 / L.PASSO; i++) { st.panico.attesa = 1e9; passa(st); if (g.giro[0] !== visti.at(-1)) visti.push(g.giro[0]); } assert.deepEqual(visti.slice(0, 4), [0, 1, 2, 3].map((i) => giro[i % giro.length])); }
  const st = inPanico(4, 9); avanza(st, 2); st.panico.attesi = [ORO]; avanza(st, 2); assert.equal(st.gomitoli.filter((g) => g.giro).length, 1, 'uno uguale aspetta che il primo sia colpito');
});

test('panico: colpiti, danno subito quello che mostrano e non si dividono', () => {
  const st = inPanico(); st.panico.attesa = 1e9; const apri = (giro, altri = []) => { const g = conGiro(100, 200, giro), punti = st.punti, colpi = st.colpi; st.gomitoli = [g, ...altri]; L.apriSpeciale(st, g); return [st.gomitoli.map((x) => x.t).join(), st.punti - punti, st.colpi - colpi]; };
  const P1 = L.PANICO.premio; for (const d of ARGENTO) { assert.deepEqual(apri([d, 'x'], [L.gomitolo('L', 50, 100, 1)]), ['L', P1, 1]); assert.equal(st.caselle.difesa, d); }
  assert.deepEqual(apri(['forbici'], [L.gomitolo('XL', 200, 200, 1), L.gomitolo('S', 50, 300, 1)]), ['', P1 + L.PUNTI.XL + L.PUNTI.S, 3]);
  assert.deepEqual(apri(['focus'], [L.gomitolo('XL', 200, 200, 1)]), ['XL', P1, 1]); assert.ok(L.effetto(st, 'focus')); const { x, y } = st.gomitoli[0]; avanza(st, 2); assert.deepEqual([st.gomitoli.length, st.gomitoli[0].x, st.gomitoli[0].y], [1, x, y], 'col focus non arriva nessuno');
});

test('panico: gli speciali si colpiscono col graffio e con la furia felina', () => {
  const st = inPanico(); st.gomitoli = [Object.assign(conGiro(C, 200, ['forbici']), { vx: 0 }), L.gomitolo('L', 40, 100, 1)]; st.panico.attesa = 99; L.passo(st, FUOCO, L.PASSO); avanza(st, 0.8); assert.ok(!st.gomitoli.some((g) => g.giro || g.t === 'L'));
  const due = inPanico(); due.panico.attesa = 99; due.caselle.difesa = 'pancia'; const vicino = (g) => Object.assign(g, { vx: 0, vy: 0 }); due.gomitoli = [vicino(conGiro(C, P - 60, ['forbici'])), vicino(L.gomitolo('S', C + 5, P - 50, 1)), vicino(L.gomitolo('XL', 60, 120, 1))]; L.passo(due, { ...FERMO, difesa: true }, L.PASSO); avanza(due, 0.2); assert.equal(due.gomitoli.length, 0, 'le forbici li tolgono tutti, senza inciampare in quelli già spariti');
});

test('panico: la mossa scelta resta salendo di livello e perdendo una vita, e la cambia solo il gomitolo d’argento', () => {
  assert.equal(L.nuovoPanico(1).caselle.difesa, 'scatto'); const st = L.nuovoPanico(3, 'soffio'); st.invulnerabile = true; avanza(st, 1.2); assert.equal(st.caselle.difesa, 'soffio');
  L.caricaLivello(st, 8); st.fase = 'gioco'; sale(st); assert.deepEqual([st.livello, st.caselle.difesa], [9, 'soffio']); sale(st); assert.deepEqual([st.livello, st.caselle.difesa], [10, 'soffio']);
  const muore = () => { st.invulnerabile = false; Object.assign(st.gatto, { protetto: 0, riparo: false, scatto: 0 }); st.gomitoli = [L.gomitolo('L', st.gatto.x, P - 40, 1)]; passa(st); assert.equal(st.fase, 'colpito'); const d = st.caselle.difesa; avanza(st, 2.5); st.invulnerabile = true; return [d, st.fase, st.caselle.difesa]; };
  assert.deepEqual(muore(), ['soffio', 'gioco', 'soffio']);
  const g = conGiro(100, 200, ['pancia', 'soffio', 'scatto']); st.gomitoli = [g]; L.apriSpeciale(st, g); assert.equal(st.caselle.difesa, 'pancia'); assert.deepEqual(muore(), ['pancia', 'gioco', 'pancia']);
});

test('panico: il focus del gomitolo d’oro dura 9 secondi, nei livelli resta di 4', () => {
  const st = inPanico(); st.panico.attesa = 99; st.gomitoli = [conGiro(C, 200, ORO)]; L.apriSpeciale(st, st.gomitoli[0]); const e = L.effetto(st, 'focus'); assert.deepEqual([e.resto, e.pieno], [9, 9]);
  avanza(st, 8.9); assert.ok(L.effetto(st, 'focus')); avanza(st, 0.2); assert.ok(!L.effetto(st, 'focus')); const altro = inGioco(); L.raccogli(altro, 'focus'); assert.equal(L.effetto(altro, 'focus').resto, 4);
});

test('panico: il gomitolo d’argento resta in campo finché non lo si scoppia', () => {
  const st = inPanico(4, 14); st.panico.attesi = [ARGENTO]; for (let i = 0; i < 60 / L.PASSO; i++) { st.panico.attesa = 1e9; passa(st); } assert.equal(st.gomitoli.filter((g) => g.giro).length, 1);
});

test('panico: ogni scoppio accorcia la ricarica, e quando finisce il gioco avvisa', () => {
  const st = inPanico(); st.caselle.difesa = 'pancia'; st.panico.attesa = 1e9; st.gatto.ricarica = st.gatto.ricaricaPiena = 15; st.colpi += 4; passa(st); assert.ok(Math.abs(st.gatto.ricarica - (15 - 4 * L.PANICO.ricarica)) < 0.02, st.gatto.ricarica);
  st.eventi.length = 0; st.gatto.ricarica = 0.3; st.colpi++; passa(st); passa(st); assert.equal(st.gatto.ricarica, 0); assert.equal(st.eventi.filter((e) => e.tipo === 'pronta').length, 1);
  const normale = L.nuovaPartita(); avanza(normale, 1.2); normale.gatto.ricarica = 15; normale.colpi += 4; passa(normale); assert.ok(normale.gatto.ricarica > 14.9, 'solo in Gattastrofe');
});

test('panico: ogni dieci livelli cambia la stanza, e intanto si continua a giocare', () => {
  const st = inPanico(4, 9), prima = L.scenario(st).stanza; avanza(st, 2); st.graffi = []; const g = st.gomitoli.find((x) => !x.arriva), y = g.y; L.passo(st, FUOCO, L.PASSO); const lanciati = st.graffi.length; assert.ok(lanciati); st.eventi.length = 0;
  sale(st); assert.notEqual(L.scenario(st).stanza, prima); assert.equal(st.eventi.find((e) => e.tipo === 'stanza').stanza, L.scenario(st).stanza); assert.equal(st.graffi.length, lanciati, 'i graffi in volo restano'); passa(st); assert.notEqual(g.y, y, 'nessuna sosta');
  const stanze = new Set(); for (let n = 0; n < L.PANICO.livelli; n++) stanze.add(L.scenario({ panico: {}, livello: n }).stanza); assert.equal(stanze.size, 10);
});

test('panico: persa una vita il campo si svuota e la barra torna a zero, livello e punti restano; finite le vite è finita', () => {
  const st = inPanico(2, 20); L.guadagna(st, 5000); st.colpi += 5; passa(st); st.invulnerabile = false;
  for (const vite of [2, 1, 0]) {
    st.gomitoli = [L.gomitolo('L', st.gatto.x, P - 40, 1)]; passa(st); assert.deepEqual([st.fase, st.vite, st.tappa], ['colpito', vite, null]); avanza(st, 1.35);
    if (vite) { assert.deepEqual([st.fase, st.livello, st.punti, st.gomitoli.length, st.panico.barra, st.caselle.graffio], ['pronti', 20, 5000, 0, 0, 'doppio']); avanza(st, 1.15); } else assert.equal(st.fase, 'finita');
  }
});

test('panico: il 99 è un incubo che non si può vincere, e la prima morte sveglia il gatto', () => {
  const st = inPanico(2, 97); sale(st); assert.deepEqual([st.livello, L.inIncubo(st), st.panico.barra], [98, true, L.PANICO.scoppi]);
  // svuotare il campo non serve a niente, e gli scoppi non accorciano la ricarica
  avanza(st, 5); st.gatto.ricarica = 3; st.gomitoli = []; sale(st); sale(st); assert.deepEqual([st.livello, st.fase, st.panico.barra], [98, 'gioco', L.PANICO.scoppi]); assert.ok(st.gatto.ricarica > 2.9);
  const quanti = [10, 10, 10].map((s) => { avanza(st, s); return st.gomitoli.length; }); assert.ok(quanti[0] > 10 && quanti[1] > quanti[0] * 1.5 && quanti[2] > quanti[1] * 1.5, `sempre più fitti: ${quanti}`);
  avanza(st, 15); assert.equal(st.gomitoli.length, L.INCUBO.massimo); assert.ok(st.gomitoli.every((g) => g.x >= g.r - 1 && g.x <= L.CAMPO.w - g.r + 1 && g.y <= P - g.r + 1));
  // basta una morte, qualunque sia il numero di vite
  st.vite = 7; st.invulnerabile = false; const extra = st.viteExtra; for (let i = 0; i < 600 && st.fase === 'gioco'; i++) passa(st);
  assert.deepEqual([st.fase, st.vite], ['colpito', 7]); const presi = st.punti; avanza(st, L.INCUBO.durata + 0.1); assert.deepEqual([st.fase, st.gomitoli.length, st.panico.sveglio, st.letti.length], ['risveglio', 0, true, 1]); assert.equal(L.STANZE[L.scenario(st).stanza].nome, 'Camera da letto');
  // le vite avanzate diventano punti, che non ne danno altre
  assert.deepEqual([st.punti - presi, st.vite, st.viteExtra, st.panico.avanzate], [35000, 0, extra, 7]);
  const punti = st.punti; avanza(st, L.FASI.risveglio + 0.1); assert.deepEqual([st.fase, st.punti, st.tappa], ['vittoria', punti, null]);
});

test('panico: preso il gatto, nell’incubo i gomitoli cadono a valanga', () => {
  const st = inPanico(3, 98); avanza(st, 2); const prima = st.gomitoli.length; st.invulnerabile = false; st.gomitoli.push(L.gomitolo('S', st.gatto.x, P - 30, 1)); passa(st); assert.equal(st.fase, 'colpito');
  avanza(st, L.INCUBO.durata - 0.1); assert.ok(st.gomitoli.length > prima + 100); assert.ok(st.gomitoli.filter((g) => g.y > P / 2).length > 30, 'arrivano fino in basso');
});

test('panico: colpito mentre entra dal soffitto, si divide dentro il campo', () => {
  const st = inPanico(); st.gomitoli = [Object.assign(L.gomitolo('XL', 200, -10, 1), { arriva: true })]; L.scoppia(st, st.gomitoli[0], false); assert.deepEqual(st.gomitoli.map((g) => [g.t, g.y, g.arriva]), [['L', L.GOMITOLI.L.r, false], ['L', L.GOMITOLI.L.r, false]]);
});

test('panico: le vite extra arrivano alle stesse soglie', () => { const st = inPanico(); L.guadagna(st, 50000); assert.equal(st.vite, 5); });

test('le parti della storia: il titolo compare solo nei livelli 1, 11 e 21, poi si gioca', () => {
  const st = L.nuovaPartita(); L.annuncia(st); assert.deepEqual([st.fase, st.parte], ['parte', 0]);
  const y = st.gomitoli[0].y; avanza(st, L.FASI.parte + 0.05); assert.equal(st.fase, 'pronti'); assert.equal(st.gomitoli[0].y, y); L.annuncia(st); assert.equal(st.fase, 'pronti', 'una volta sola');
  const vede = (s, n) => { L.caricaLivello(s, n); L.annuncia(s); return s.fase === 'parte'; }; assert.deepEqual([0, 5, 9, 10, 10, 19, 20, 25].map((n) => vede(st, n)), [false, false, false, true, false, false, true, false], 'riprovando un livello non torna');
  assert.deepEqual(L.LIVELLI.map((_, n) => n).filter((n) => vede(L.nuovaPartita(), n)), [0, 10, 20], 'cominciando da un livello qualsiasi'); assert.ok(vede(st, 10), 'tornando indietro dal menu di prova');
  const meta = L.riprendi(L.nuovaPartita(14).tappa); L.annuncia(meta); assert.equal(meta.fase, 'pronti', 'riprendendo a metà no');
  const torna = L.riprendi(L.nuovaPartita(10).tappa); L.annuncia(torna); assert.deepEqual([torna.fase, torna.parte], ['parte', 1]);
  L.passo(torna, FUOCO, L.PASSO); assert.equal(torna.fase, 'parte', 'un graffio dato per sbaglio non lo salta'); avanza(torna, L.RIPRESA.salta); L.passo(torna, FUOCO, L.PASSO); assert.deepEqual([torna.fase, torna.lanci], ['pronti', 0]);
  const panico = L.nuovoPanico(1); L.annuncia(panico); assert.equal(panico.fase, 'pronti');
});

test('finito il livello 10 Peng viene riportato in casa, senza perdere niente', () => {
  const fine = (n) => { const st = inGioco(n); st.caselle.difesa = 'soffio'; st.punti = 3000; st.gomitoli = []; avanza(st, L.FASI.ripulito + 0.1); return st; };
  assert.equal(fine(8).fase, 'scelta'); assert.equal(fine(10).fase, 'scelta');
  const st = fine(9), punti = st.punti, avere = () => [st.vite, st.morti, st.punti, st.caselle.difesa, st.livello]; assert.deepEqual([st.fase, st.inCasa], ['ripresa', false]); assert.ok(st.eventi.some((e) => e.tipo === 'ripreso'));
  avanza(st, L.RIPRESA.buio); assert.deepEqual([st.fase, st.inCasa, L.STANZE[L.scenario(st).stanza].nome, st.piattaforme.length, st.fondi.length], ['ripresa', true, 'Cucina', 0, 0]);
  avanza(st, L.FASI.ripresa - L.RIPRESA.buio); assert.equal(st.fase, 'scelta'); assert.deepEqual(avere(), [3, 0, punti, 'soffio', 9]);
  const torna = L.riprendi(JSON.parse(JSON.stringify(st.tappa))); assert.deepEqual([torna.fase, torna.inCasa, torna.livello, torna.caselle.difesa], ['scelta', true, 9, 'soffio']);
  assert.ok(L.scegli(torna, 'gatto')); assert.deepEqual([torna.livello, torna.inCasa, torna.gomitoli.length > 0], [10, false, true]);
  const presto = fine(9); avanza(presto, L.RIPRESA.salta); L.passo(presto, FUOCO, L.PASSO); assert.deepEqual([presto.fase, presto.inCasa, presto.lanci], ['scelta', true, 0], 'si può saltare');
  const interrotta = L.riprendi(JSON.parse(JSON.stringify(fine(9).tappa))); assert.deepEqual([interrotta.fase, interrotta.inCasa], ['scelta', true], 'chiudendo il gioco durante la scena');
});
