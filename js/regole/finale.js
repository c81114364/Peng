/* Peng: il livello finale. Niente gomitoli: c'è la rete dell'accalappiagatti, che segue il gatto dall'alto con il sacco che pende, e i graffi la strappano.
   Ogni tanto trema, si rovescia a bocca in giù e cala.
   A metà lo prende sempre, e dall'alto cade la pancia all'aria: l'unico modo di liberarsi. Da lì comincia la seconda fase. */
(function (L) {
  'use strict';
  const { CAMPO, GATTO, FASI, LIVELLI, limita, evento, fase, guadagna, caso } = L;

  // larga = mezza larghezza, alta = altezza, su = dove sta il cerchio mentre segue il gatto, giro = quanto si abbassa rovesciandosi, vita = graffi che regge, respinta = quanti ne vale respingerla
  // con la pancia all'aria, prende = a che distanza dal centro il gatto è dentro, punti = per ogni strappo. In secondi: scossa = l'avviso prima di calare, e rovescia = da quando a quando, intanto, si rovescia;
  // cala, posa = quanto resta a terra se non ha preso niente, sale, scatta = la calata senza avviso di metà partita, tiene = da quando prende a quando
  // è persa, aspetta = quanto si ha per liberarsi, libera = zampate che servono.
  const RETE = { larga: 52, alta: 94, su: 62, giro: 88, vita: 32, respinta: 3, prende: 40, punti: 200, scossa: 0.75, rovescia: [0.22, 0.6], cala: 0.36, posa: 0.55, sale: 0.85, scatta: 0.28, tiene: 0.8, aspetta: 5, libera: 0.5 };
  // Le due fasi: insegue = quanto è pronta a seguire il gatto, v = la sua velocità massima, ogni = secondi fra una calata e l'altra. L'avviso e la calata non cambiano.
  const ANDATURE = [{ insegue: 2.4, v: 170, ogni: 3.4 }, { insegue: 3.6, v: 230, ogni: 2.6 }];
  const DONO = { da: -30, v: 1500 }; // la pancia all'aria che cade durante la cattura di metà partita, molto più veloce degli altri oggetti
  const SCENE = { salta: 0.8, scende: 0.5, soffia: 1.5, festa: 1, corre: 270 }; // salta = da quando si possono saltare graffiando; il resto è il ritmo di avvistamento e fuga

  const eFinale = (st) => !st.panico && !!LIVELLI[st.livello].finale;
  const entro = (x) => limita(x, RETE.larga, CAMPO.w - RETE.larga);
  const fa = (r, che) => { r.fa = che; r.t = 0; };
  const liscio = (q) => { const u = limita(q, 0, 1); return u * u * (3 - 2 * u); };
  const andatura = (r) => ANDATURE[r.seconda ? 1 : 0];

  // fa = segue | scossa | cala | posa | sale | scatta | presa | rotta. aspetta = secondi che restano per liberarsi, null finché non si può.
  // y = altezza del cerchio, gira = da 0, il sacco pende, a 1, bocca in giù. onda = di quanto il sacco resta indietro mentre si sposta.
  // dono = altezza della pancia che cade, null se non è la cattura di metà partita. luce = da 0, notte, a 1, alba: la vede il disegno.
  function preparaRete(st) {
    st.rete = null; if (!eFinale(st)) return;
    st.rete = { x: CAMPO.w / 2, y: RETE.su, gira: 0, onda: 0, vita: RETE.vita, seconda: false, fa: 'segue', t: 0, conto: ANDATURE[0].ogni, da: null, dono: null, aspetta: null, libera: 0, colpo: 0, luce: 0, vy: 0, seme: Math.floor(Math.random() * 2 ** 31) };
    st.caselle.difesa = 'scatto';
  }

  const presa = (st) => !!st.rete && st.rete.fa === 'presa';
  const aspettaPancia = (st) => presa(st) && st.fase === 'gioco' && st.rete.aspetta !== null && st.gatto.pancia <= 0; // è il momento di premere
  // Sotto la rete non ci si muove e non si graffia: si può solo usare la pancia all'aria, se c'è.
  const daSotto = (st, comandi) => ({ dir: 0, piano: false, fuoco: false, difesa: !!comandi.difesa && st.caselle.difesa === 'pancia' });

  function strappa(st, x, y, quanti) {
    const r = st.rete, meta = RETE.vita / 2; r.vita = Math.max(r.seconda ? 0 : meta, r.vita - quanti); r.colpo = 0.3; st.colpi++;
    evento(st, 'strappo', { x, y, quanti, punti: RETE.punti * quanti }); guadagna(st, RETE.punti * quanti);
    if (!r.seconda && r.vita === meta) { fa(r, 'scatta'); r.da = { x: r.x, y: r.y }; }
  }
  // Il graffio strappa la maglia dove la incontra: il fondo del sacco che pende oppure, se la bocca è in giù, l'interno.
  function colpita(r, a) {
    const q = (a.x - r.x) / RETE.larga; if (['scatta', 'presa', 'rotta'].includes(r.fa) || Math.abs(q) >= 1) return false;
    const fondo = r.y + RETE.alta * Math.sqrt(1 - q * q) * Math.cos(Math.PI * r.gira); return a.y <= fondo + 6 && a.y >= Math.min(fondo - 46, r.y - 8);
  }

  function prende(st, dono) {
    const r = st.rete, k = st.gatto; fa(r, 'presa'); r.y = CAMPO.pavimento; r.gira = 1; r.aspetta = null; r.libera = 0; r.dono = dono ? DONO.da : null;
    Object.assign(k, { scatto: 0, vx: 0, scivola: false, moto: 0, passo: 0, sparo: 0 }); st.attesaSparo = 0; if (!dono) st.intatto = false;
    evento(st, 'presa', { x: r.x });
  }
  function risale(st, riposo) { const r = st.rete; fa(r, 'sale'); r.da = { x: r.x, y: r.y }; r.conto = riposo; }

  // Un passo sotto la rete. Restituisce 'persa' quando non c'è più niente da fare.
  function trattiene(st, dt) {
    const r = st.rete, k = st.gatto;
    if (k.pancia > 0) { // zampate: la rete vola via
      if ((r.libera += dt) >= RETE.libera) { r.dono = null; r.aspetta = null; if (!r.seconda) { r.seconda = true; evento(st, 'seconda'); } evento(st, 'liberato', { x: r.x }); risale(st, andatura(r).ogni + 0.8); }
      return null;
    }
    if (r.dono !== null && r.aspetta === null && r.t >= RETE.tiene && (r.dono += DONO.v * dt) >= CAMPO.pavimento - GATTO.alto) {
      st.caselle.difesa = 'pancia'; k.ricarica = 0; r.aspetta = RETE.aspetta; evento(st, 'raccolto', { oggetto: 'pancia', x: k.x });
    }
    if (r.dono === null && r.aspetta === null && st.caselle.difesa === 'pancia' && k.ricarica <= 0) r.aspetta = RETE.aspetta;
    if (r.aspetta === null) return r.dono === null && r.t >= RETE.tiene ? 'persa' : null;
    return (r.aspetta -= dt) <= 0 ? 'persa' : null;
  }

  // Un passo della rete. dtg = tempo della stanza, dt = tempo vero. Restituisce 'persa' se il gatto è perso, 'rotta' quando non ne resta niente.
  function muoviRete(st, dtg, dt) {
    const r = st.rete, k = st.gatto, a = andatura(r), terra = CAMPO.pavimento;
    r.colpo = Math.max(0, r.colpo - dt); r.luce += (1 - r.vita / RETE.vita - r.luce) * Math.min(1, dt * 2.5);
    if (r.fa === 'presa') { r.t += dt; return trattiene(st, dt); }
    r.t += dtg; let vx = 0;
    if (r.fa === 'segue') {
      vx = limita((k.x - r.x) * a.insegue, -a.v, a.v); r.x = entro(r.x + vx * dtg); r.y = RETE.su; r.gira = 0;
      // Cala quando è quasi sopra al gatto; se non lo raggiunge, dopo un po' cala lo stesso.
      if ((r.conto -= dtg) <= 0 && (Math.abs(k.x - r.x) < 70 || r.conto < -1.2)) { fa(r, 'scossa'); evento(st, 'scossa', { x: r.x }); }
    } else if (r.fa === 'scossa') {
      const [da, a1] = RETE.rovescia; r.gira = liscio((r.t - da) / (a1 - da)); r.y = RETE.su + RETE.giro * r.gira;
      if (r.t >= RETE.scossa) { fa(r, 'cala'); r.da = { x: r.x, y: r.y }; evento(st, 'cala', { x: r.x }); }
    } else if (r.fa === 'cala') {
      const q = Math.min(1, r.t / RETE.cala); r.y = r.da.y + (terra - r.da.y) * q * q;
      if (q === 1) {
        const sotto = Math.abs(k.x - r.x) < RETE.prende;
        if (sotto && k.pancia > 0) { strappa(st, r.x, terra - RETE.alta / 2, RETE.respinta); evento(st, 'respinta', { x: r.x }); if (r.fa === 'cala') risale(st, a.ogni + 0.8); }
        else if (sotto && !st.invulnerabile && k.scatto <= 0 && k.protetto <= 0) { prende(st, false); return null; }
        else { fa(r, 'posa'); evento(st, 'posata', { x: r.x }); }
      }
    } else if (r.fa === 'posa') { if (r.t >= RETE.posa) risale(st, a.ogni * (0.85 + 0.3 * caso(r))); }
    else if (r.fa === 'sale') {
      const q = Math.min(1, r.t / RETE.sale); r.y = r.da.y + (RETE.su - r.da.y) * q * (2 - q); r.gira = 1 - liscio((q - 0.35) / 0.6); if (q === 1) fa(r, 'segue');
    } else if (r.fa === 'scatta') { // senza avviso, e correggendo la mira: da questa non si scappa. Se il gatto è lontano ci mette un attimo in più
      const dura = Math.max(RETE.scatta, Math.abs(entro(k.x) - r.da.x) / 620), q = Math.min(1, r.t / dura);
      r.x = r.da.x + (entro(k.x) - r.da.x) * q; r.y = r.da.y + (terra - r.da.y) * q * q; r.gira = Math.max(r.gira, liscio(q / 0.6)); if (q === 1) prende(st, true);
    }
    r.onda += (vx - r.onda) * Math.min(1, dt * 6);
    // Il cerchio a terra, o quasi, è un ostacolo: il gatto resta fuori.
    if (['posa', 'sale'].includes(r.fa) && r.y > terra - GATTO.alto && Math.abs(k.x - r.x) < RETE.prende + GATTO.mezzo && k.pancia <= 0 && k.scatto <= 0) k.x = limita(r.x + (k.x < r.x ? -1 : 1) * (RETE.prende + GATTO.mezzo), GATTO.mezzo + 6, CAMPO.w - GATTO.mezzo - 6);
    if (r.seconda && r.vita <= 0) { fa(r, 'rotta'); r.da = { x: r.x, y: r.y }; r.vy = -120; return 'rotta'; }
    return null;
  }

  // ---- Le scene. Si possono saltare graffiando, tranne la fuga, che dura poco.
  const salta = (st, comandi) => comandi.fuoco && st.tFase > SCENE.salta;
  // La prima volta: il gatto è solo, la rete scende dall'alto, lui la vede e soffia. Chi riprova la trova già lì.
  function avvista(st, comandi, dt) {
    const r = st.rete, q = limita((st.tFase - SCENE.scende) / 1.4, 0, 1); r.y = -110 + (RETE.su + 110) * q * (2 - q); r.t += dt;
    if (st.tFase >= SCENE.soffia && st.tFase - dt < SCENE.soffia) evento(st, 'soffio', { x: st.gatto.x });
    if (salta(st, comandi) || st.tFase >= FASI.avvista) { r.y = RETE.su; fase(st, 'pronti'); }
  }
  const soffiaAllaRete = (st) => st.fase === 'avvista' && st.tFase >= SCENE.soffia;
  // Rotta la rete: il cerchio cade, il gatto festeggia e poi corre via, fuori dallo schermo. Restituisce true quando non si vede più.
  function fugge(st, dt) {
    const r = st.rete, k = st.gatto, terra = CAMPO.pavimento + 6; r.t += dt; r.luce += (1 - r.luce) * Math.min(1, dt * 2.5); r.vy += 900 * dt; r.y += r.vy * dt;
    if (r.y > terra) { r.y = terra; r.vy = r.vy > 90 ? -r.vy * 0.34 : 0; }
    if (st.tFase < SCENE.festa) { k.moto = 0; return false; }
    k.dir = 1; k.moto = 1; k.x += SCENE.corre * dt; k.passo += SCENE.corre * dt * 0.075; return k.x > CAMPO.w + 50;
  }

  Object.assign(L, { RETE, SCENE, eFinale, preparaRete, presa, aspettaPancia, daSotto, strappa, colpita, muoviRete, salta, avvista, soffiaAllaRete, fugge });
})(globalThis.Logica = globalThis.Logica || {});
