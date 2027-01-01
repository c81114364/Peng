/* Peng: mette insieme tutto quello che si vede durante il gioco. */
(function (L, D) {
  'use strict';
  const { LIVELLI, STANZE, PARTI, PANICO, CATTURA, RIPRESA, FASI, inIncubo, scenario, effetto, quotaCeste, presa, soffiaAllaRete } = L;
  const { AMBIENTI, GIU, W, H, NERO, TAU, PAV, tela, preparaSprite, pensile, lavatrice, segno, quantoAperta, interno, ribalta, inViaggio, oblo,
    disegnaPozza, increspa, letto, tappeti, rotaia, ruota, cabina, gabbia, aspirapolvere, vento, proietta, ombra, carrucole, cavi, fondale, graffio, piattaforma, gomitolo, cuscino, gettone, topolino,
    disco, gatto, rete, reteViva, sipario, quantoFinale, finaleVisto, LANA } = D;

  function stanza(c, n, quale) {
    const a = AMBIENTI[n], ora = a.ore[quale], w = 860; // w = larghezza della parete
    const velo = (fino) => { if (ora.velo) { c.fillStyle = ora.velo; c.fillRect(0, -GIU, w, fino + GIU); } };
    c.save(); c.translate(-a.scorcio[quale], GIU); a.disegna(c, ora, quale, w, velo); c.restore();
    if (!a.aperta) { c.fillStyle = a.colori.zoccolo; c.fillRect(0, 0, W, 12); c.fillStyle = 'rgba(40,20,30,.28)'; c.fillRect(0, 9, W, 3); c.fillStyle = 'rgba(20,10,30,.14)'; c.fillRect(0, 12, W, 7); } // cornice del soffitto
  }

  const ALTO_LETTO = 12; // quanto sta sopra il pavimento il gatto seduto sul letto
  let fondo = null, chiaveFondo = '', segniFatti = null, quantiSegni = 0;
  // Col tocco la tela copre lo schermo: attorno al campo la stanza continua, specchiata e in ombra, oltre una cornice di legno.
  let contorno = null, chiaveContorno = '';
  // In Panico la stanza resta la stessa per dieci livelli: a ogni livello i graffi vecchi sbiadiscono, o coprirebbero il muro.
  let pulito = null, sbiaditoA = 0;
  // Nel finale c'è anche lo stesso posto all'alba: sta sopra a quello di notte, sempre meno trasparente a ogni strappo della rete.
  let alba = null;
  const LUCI = 48; // in quanti gradi si passa dalla notte all'alba: la via di mezzo si prepara da parte, e si rifà solo quando la luce cambia
  function aLuce(nome, notte, luce) {
    const q = Math.round(luce * LUCI), giorno = alba && alba[nome]; if (!giorno || q <= 0) return notte; if (q >= LUCI) return giorno;
    let m = alba.misti[nome]; if (!m || m.tela.width !== notte.width || m.tela.height !== notte.height) m = alba.misti[nome] = { tela: tela(notte.width, notte.height), q: -1, notte: null };
    if (m.q !== q || m.notte !== notte || m.giorno !== giorno) { const f = m.tela.getContext('2d'); f.globalAlpha = 1; f.drawImage(notte, 0, 0); f.globalAlpha = q / LUCI; f.drawImage(giorno, 0, 0); Object.assign(m, { q, notte, giorno }); }
    return m.tela;
  }
  function incornicia(k, q, muro) {
    const t = tela(q.w, q.h), c = t.getContext('2d'), lw = W * k;
    for (let i = 1; i < 2 + q.x / lw; i++) for (const x of [q.x - i * lw, q.x + i * lw]) { c.save(); c.translate(i % 2 ? x + lw : x, q.y); c.scale(i % 2 ? -1 : 1, 1); c.drawImage(muro, 0, 0, lw, H * k); c.restore(); } // ai fianchi la stanza continua a specchio
    c.drawImage(muro, q.x, q.y, lw, H * k);
    if (q.y > 0) c.drawImage(t, 0, q.y + 1, q.w, 1, 0, 0, q.w, q.y);
    const giu = q.y + H * k; if (giu < q.h) c.drawImage(t, 0, Math.floor(giu) - 2, q.w, 1, 0, Math.floor(giu) - 1, q.w, q.h - giu + 2);
    c.fillStyle = 'rgba(22,10,22,.62)'; c.fillRect(0, 0, q.w, q.h);
    c.translate(q.x, q.y); c.scale(k, k); c.lineJoin = 'round';
    for (const [col, lw2] of [[NERO, 13], ['#6b3a24', 9], ['#8a5034', 4]]) { c.strokeStyle = col; c.lineWidth = lw2; c.strokeRect(-1, -1, W + 2, H + 2); }
    return t;
  }
  // In Panico la stanza cambia mentre si gioca. Quella dopo si prepara durante l'ultimo livello di questa, un pezzo per fotogramma, perché
  // disegnarla tutta insieme farebbe uno scatto. Al cambio la vecchia (uscente) sfuma nella nuova in SFUMA secondi.
  const SFUMA = 0.8, FASCE = 4;
  let pronta = null, uscente = null, ultima = null; // ultima = la partita dell'ultimo fotogramma: fra due partite diverse non si sfuma
  const chiaveQuadro = (luogo, k, q) => [luogo, k, q.x, q.y, q.w, q.h].join(':');
  function preparaDopo(st, k, quadro) {
    const incubo = inIncubo(st); if (incubo ? st.panico.sveglio : st.livello % PANICO.stanza !== PANICO.stanza - 1) return; // dall'incubo ci si sveglia in camera
    const dopo = scenario(incubo ? { panico: { sveglio: true } } : { panico: st.panico, livello: st.livello + 1 }), chiave = 'p' + dopo.stanza + ':' + k, chiaveQ = quadro ? chiaveQuadro('p' + dopo.stanza, k, quadro) : '';
    if (!pronta || pronta.chiave !== chiave || pronta.chiaveQ !== chiaveQ) { pronta = { chiave, chiaveQ, fondo: tela(W * k, H * k), pulito: null, contorno: null, fasce: 0 }; return; }
    const alto = Math.ceil(pronta.fondo.height / FASCE);
    if (pronta.fasce < FASCE) { const f = pronta.fondo.getContext('2d'); f.save(); f.beginPath(); f.rect(0, alto * pronta.fasce++, pronta.fondo.width, alto); f.clip(); f.scale(k, k); arreda(f, dopo); f.restore(); }
    else if (!pronta.pulito) pronta.pulito = copia(pronta.fondo);
    else if (quadro && !pronta.contorno) pronta.contorno = incornicia(k, quadro, pronta.fondo);
  }
  const copia = (da) => { const t = tela(da.width, da.height); t.getContext('2d').drawImage(da, 0, 0); return t; };
  // La stanza vuota, con quello che sta appeso al muro.
  function arreda(f, livello, ante = [], lavatrici = []) {
    const n = livello.stanza, quale = livello.quale ?? 0, ora = AMBIENTI[n].ore[quale];
    stanza(f, n, quale);
    for (const p of ante) pensile(f, p, ora);
    for (let i = 0; i < lavatrici.length; i += 2) lavatrice(f, lavatrici[i], lavatrici[i + 1], ora);
    if (AMBIENTI[n].attrezzi) AMBIENTI[n].attrezzi(f, livello, ora);
  }
  // quadro: { x, y, w, h } in pixel della tela, cioè dove comincia il campo e quanto è grande la tela. Senza, la tela è il campo.
  function scena(c, st, k, t, fx, quadro) {
    preparaSprite(k);
    const livello = scenario(st), n = livello.stanza, quale = livello.quale ?? (LIVELLI[st.livello - 1]?.stanza === n ? 1 : 0);
    const luogo = st.panico ? 'p' + n : st.inCasa ? 'casa' : st.livello, chiave = luogo + ':' + k, ambiente = AMBIENTI[n], ora = ambiente.ore[quale], ante = st.piattaforme.filter((p) => p.aspetto === 'anta');
    // Lo sfondo si disegna una volta sola: poi ci si aggiungono i segni dei graffi, finché non cambia livello o misura.
    if (chiave !== chiaveFondo || segniFatti !== st.segni) {
      uscente = st.panico && ultima === st && chiave !== chiaveFondo ? { fondo, contorno, da: t } : null;
      const fatta = pronta && pronta.chiave === chiave && pronta.fasce === FASCE ? pronta : null; pronta = null;
      if (fatta) fondo = fatta.fondo; else { fondo = tela(W * k, H * k); const f = fondo.getContext('2d'); f.scale(k, k); arreda(f, { ...livello, quale }, ante, st.oblo); }
      if (fatta && fatta.contorno) { contorno = fatta.contorno; chiaveContorno = fatta.chiaveQ; }
      chiaveFondo = chiave; segniFatti = st.segni; quantiSegni = 0;
      pulito = null; if (st.panico) { pulito = (fatta && fatta.pulito) || copia(fondo); sbiaditoA = st.livello; }
    }
    ultima = st;
    if (st.panico) preparaDopo(st, k, quadro); else pronta = null;
    const vecchia = uscente ? 1 - (t - uscente.da) / SFUMA : 0; if (!(vecchia > 0 && vecchia <= 1)) uscente = null;
    if (pulito && sbiaditoA !== st.livello) { const f = fondo.getContext('2d'); f.save(); f.setTransform(1, 0, 0, 1, 0, 0); f.globalAlpha = 0.45; f.drawImage(pulito, 0, 0); f.restore(); sbiaditoA = st.livello; }
    // il contorno si fa dallo sfondo pulito, prima dei segni
    const chiaveQ = quadro ? chiaveQuadro(luogo, k, quadro) : '';
    if (quadro && chiaveQ !== chiaveContorno) { contorno = incornicia(k, quadro, fondo); chiaveContorno = chiaveQ; }
    if (!livello.finale) alba = null; else {
      if (!alba || alba.chiave !== chiave) { alba = { chiave, chiaveQ: '', fondo: tela(W * k, H * k), contorno: null, misti: {} }; const f = alba.fondo.getContext('2d'); f.scale(k, k); arreda(f, { ...livello, quale: 1 }); }
      if (quadro && alba.chiaveQ !== chiaveQ) { alba.contorno = incornicia(k, quadro, alba.fondo); alba.chiaveQ = chiaveQ; }
    }
    const luce = !alba || ['furgone', 'finita'].includes(st.fase) ? 0 : ['libero', 'vittoria'].includes(st.fase) ? 1 : st.rete.luce;
    if (quantiSegni < st.segni.length) {
      const f = fondo.getContext('2d'); f.save(); if (ambiente.cielo) { f.beginPath(); f.rect(0, ambiente.cielo, W, H); f.clip(); } // nel cielo non restano segni
      while (quantiSegni < st.segni.length) segno(f, st.segni[quantiSegni++], STANZE[n].materiale);
      f.restore();
    }
    if (quadro) {
      const q = quadro, a = Math.floor(q.x + W * k), giu = Math.floor(q.y + H * k);
      c.setTransform(1, 0, 0, 1, 0, 0);
      for (const [x, y, w, h] of [[0, 0, q.x, q.h], [a, 0, q.w - a, q.h], [q.x, 0, a - q.x, q.y], [q.x, giu, a - q.x, q.h - giu]]) if (w > 0 && h > 0) {
        c.drawImage(aLuce('contorno', contorno, luce), x, y, w, h, x, y, w, h);
        if (uscente && uscente.contorno) { c.globalAlpha = vecchia; c.drawImage(uscente.contorno, x, y, w, h, x, y, w, h); c.globalAlpha = 1; }
      }
    }
    c.save(); c.setTransform(k, 0, 0, k, quadro ? quadro.x : 0, quadro ? quadro.y : 0);
    if (quadro) { c.beginPath(); c.rect(0, 0, W, H); c.clip(); }
    c.drawImage(aLuce('fondo', fondo, luce), 0, 0, W, H);
    if (uscente) { c.globalAlpha = vecchia; c.drawImage(uscente.fondo, 0, 0, W, H); c.globalAlpha = 1; }
    const gk = st.gatto, focus = effetto(st, 'focus'), erba = !!effetto(st, 'erba'), fermo = !!focus;
    // A livello finito la stanza si spegne: pozze asciutte e lavatrici ferme.
    const finito = ['ripulito', 'ripresa', 'scelta', 'vittoria'].includes(st.fase), resta = !finito ? 1 : st.fase === 'ripulito' ? Math.max(0, 1 - st.tFase / 0.6) : 0;
    for (const p of ante) { const q = quantoAperta(p, t, fermo); if (q > 0) { interno(c, p, ora); if (p.chiusa) ribalta(c, p, k, t, fermo, fondo); } }
    if (st.oblo.length) { inViaggio(c, st, t, true); st.oblo.forEach((_, i) => oblo(c, st, i, k, t, fermo, finito, fondo)); }
    if (resta > 0) st.pozze.forEach((p, i) => { c.save(); c.translate(0, GIU); disegnaPozza(c, p, resta); increspa(c, p, i, st.mondo); c.restore(); });
    c.save(); c.translate(0, GIU); for (const l of st.letti) letto(c, l, gk.x, resta); c.restore();
    ruota(c, st); gabbia(c, st); if (st.tappeti.length) tappeti(c, st); if (st.robot) aspirapolvere(c, st, t, fermo, finito);
    if (st.vento) vento(c, st, finito);
    if (erba) { c.fillStyle = 'rgba(170,230,90,.13)'; c.fillRect(0, 0, W, H); }
    if (fermo) { c.fillStyle = 'rgba(150,215,255,.16)'; c.fillRect(0, 0, W, H); }

    const oggetto = (o, giu) => {
      c.save(); c.translate(o.x, o.y + giu);
      if (o.tipo === 'topolino') { c.translate(0, 4); if (o.verso < 0) c.scale(-1, 1); if (!o.verso) c.rotate(Math.sin(t * 9 + o.id) * 0.25); topolino(c, o.x, !!o.verso); }
      else { c.translate(0, o.terra ? Math.sin(t * 5) * 1.5 - 2 : 0); if (!o.terra && !o.su) c.rotate(Math.sin(t * 5 + o.id) * 0.16); gettone(c, o.tipo, 31); }
      c.restore();
    };
    const inVista = st.oggetti.filter((o) => o.resta >= 2 || Math.sin(t * 20) <= 0.2);
    const ombre = [...st.gomitoli.filter((g) => g.cabina === null).map((g) => proietta(st, g.x, g.y, g.r)), ...st.cuscini.map((q) => proietta(st, q.x + q.w / 2, q.y + q.h / 2, q.w / 2)), ...inVista.filter((o) => o.cabina === null).map((o) => proietta(st, o.x, o.y, 15))].flat();
    for (const o of ombre) if (!o.p) ombra(c, o);
    carrucole(c, st); cavi(c, st); rotaia(c, st);
    for (const { dentro, aspetto, corsa } of st.fondi) fondale(c, dentro, aspetto, corsa && corsa * quotaCeste(st));
    for (const a of st.graffi) graffio(c, a, t, STANZE[n].materiale);
    for (const p of st.piattaforme) if (p.aspetto !== 'anta') piattaforma(c, p); else if (!p.chiusa) ribalta(c, p, k, t, fermo, fondo);
    for (const o of ombre) if (o.p) ombra(c, o);
    // Fermi e innocui: semitrasparenti, e lampeggiano quando il tempo sta per ripartire.
    const innocui = fermo && !(focus.resto < 1.2 && Math.sin(t * 22) > 0);
    if (innocui) c.globalAlpha = 0.55;
    // Chi è in una cabina della ruota, gomitolo o oggetti, sta fra il fondo e il davanti della cesta.
    for (const p of st.piattaforme) {
      if (p.angolo === undefined) continue; const g = st.gomitoli.find((x) => x.cabina === p.angolo), cose = inVista.filter((o) => o.cabina === p.angolo);
      for (const o of cose) oggetto(o, 11); if (g) gomitolo(c, g, t, fermo); if (g || cose.length) { c.save(); c.translate(p.x, p.y); cabina(c, p, true); c.restore(); }
    }
    for (const g of st.gomitoli) if (g.cabina === null) { gomitolo(c, g, t, fermo); if (g.giro) { c.save(); c.translate(g.x, g.y); gettone(c, g.giro[0], 36); c.restore(); } }
    inViaggio(c, st, t, false);
    c.globalAlpha = 1;
    for (const q of st.cuscini) { c.save(); c.translate(q.x + q.w / 2, q.y + q.h / 2); c.rotate(Math.sin(q.vy * 0.016) * 0.13); c.translate(-q.w / 2, -q.h / 2); cuscino(c, q.w, q.h); c.restore(); }
    if (innocui) for (const g of st.gomitoli) { c.strokeStyle = 'rgba(215,242,255,.95)'; c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); c.arc(g.x, g.y, g.r + 5, 0, TAU); c.stroke(); c.setLineDash([]); }

    for (const o of inVista) if (o.cabina === null) oggetto(o, 0);

    if (st.rete) reteViva(c, st, t, true); // quello che sta dietro al gatto
    // gatto
    const perso = st.fase === 'colpito' || st.fase === 'finita', ripresa = st.fase === 'ripresa' && !st.inCasa, preso = (perso && st.catturato) || ripresa, ko = perso && !preso, furia = st.fase === 'gioco' && gk.pancia > 0, soffio = st.fase === 'gioco' && gk.soffio > 0;
    const inRete = st.fase === 'gioco' && presa(st) && !furia, fuga = st.fase === 'fuga', quanto = quantoFinale(st);
    const sveglio = !!st.panico && st.panico.sveglio, spavento = sveglio && st.fase === 'risveglio' && st.tFase < 1.6; // sul letto, prima col pelo dritto e poi tranquillo
    if (!(st.fase === 'gioco' && gk.riparo && !furia && !soffio && !fermo && Math.sin(t * 40) > 0.3)) {
      let x = gk.x, y = PAV + 4, rot = 0;
      if (sveglio) y -= ALTO_LETTO + (spavento ? 26 * Math.max(0, Math.sin(Math.min(1, st.tFase / 0.4) * Math.PI)) : 0);
      const muro = gk.dir > 0 ? gk.x > W - 32 : gk.x < 32;
      if (ko) { const q = st.fase === 'finita' ? 1.3 : st.tFase; x += gk.dir * -46 * Math.min(q, 0.9); y -= Math.max(0, 260 * q - 420 * q * q); rot = gk.dir * -Math.min(1, q / 0.62) * 1.45; }
      disco(c, x, PAV + 5 - (sveglio ? ALTO_LETTO : 0), furia || soffio || spavento || preso || inRete ? 32 : 17, 4, 'rgba(30,12,24,.3)');
      if (gk.scatto > 0) for (const i of [3, 2, 1]) { c.globalAlpha = 0.28 - i * 0.06; c.save(); c.translate(x - gk.dir * i * 15, y); gatto(c, { dir: gk.dir, passo: 1, moto: 1, t, inGioco: true, slancio: true }); c.restore(); } c.globalAlpha = 1;
      c.save(); c.translate(x, y); c.rotate(rot);
      gatto(c, { dir: gk.dir, passo: gk.passo, moto: gk.moto && (st.fase === 'gioco' || st.fase === 'ripulito' || fuga), sparo: gk.sparo, t, ko, scatola: st.scatola, felice: (finito && !sveglio && !st.inCasa && !ripresa) || (fuga && !gk.moto && st.tFase > 0.2), furia, soffio: soffio || spavento || preso || inRete || soffiaAllaRete(st), inGioco: true, slancio: gk.scatto > 0, frena: gk.scivola && gk.dir === Math.sign(gk.vx), muro, erba });
      c.restore();
      if (st.invulnerabile) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; c.setLineDash([3, 4]); c.beginPath(); c.ellipse(gk.x, PAV - 24, 29, 35, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
    }
    if (st.rete) reteViva(c, st, t, false); else if (preso) rete(c, gk.x, PAV + 8, st.fase === 'finita' ? 9 : st.tFase);
    if (quanto > 0) finaleVisto(c, st, quanto, t, k);
    if (fx) fx(c);
    if (st.fase === 'ripresa') { // la rete, il buio, la cucina
      const q = st.tFase - RIPRESA.buio; sipario(c, gk.x, PAV - 40, Math.min(1, Math.abs(q < 0 ? q : Math.max(0, q - 0.15)) / 0.7)); if (q > 0.7) cartello(c, 'Riportato a casa!');
    }
    if (st.fase === 'parte') titoloParte(c, st);
    if (st.fase === 'pronti') cartello(c, st.tFase < 0.75 ? 'Pronti…' : 'Via!');
    if (preso && !ripresa && !quanto && (st.fase === 'finita' || st.tFase > 0.3)) cartello(c, 'Catturato!');
    if (st.avviso && (st.fase === 'pronti' || (st.fase === 'gioco' && st.tempoLivello < 1.8))) { cartello(c, `Hai ${CATTURA.tempo} secondi`, 418, 28); cartello(c, 'prima della cattura', 450, 28); }
    if (st.fase === 'ripulito' || (fuga && st.tFase > 0.3)) cartello(c, STANZE[n].finale);
    if (quanto > 0) didascalia(c, st);
    if (st.fase === 'risveglio' && st.tFase > 0.7) cartello(c, 'Era solo un incubo!');
    if (st.panico && !st.panico.sveglio) barraPanico(c, st.panico.barra / PANICO.scoppi);
    c.restore();
  }
  // Le parole delle due scene finali, che arrivano quando si vede bene il disegno.
  function didascalia(c, st) {
    const libero = ['libero', 'vittoria'].includes(st.fase), q = ['vittoria', 'finita'].includes(st.fase) ? 9 : st.tFase, va = (da) => { c.globalAlpha = Math.max(0, Math.min(1, (q - da) / 0.5)); };
    c.save(); va(1); cartello(c, libero ? 'Libero!' : 'Peng è stato catturato', libero ? 96 : 122, libero ? 68 : 38); va(2.2); if (!libero) cartello(c, '…ma non si arrende', 164, 24); c.restore();
  }
  function titoloParte(c, st) {
    const va = Math.min(1, st.tFase / 0.3, (FASI.parte - st.tFase) / 0.3); c.save(); c.globalAlpha = Math.max(0, va);
    c.fillStyle = 'rgba(26,13,24,.72)'; c.fillRect(0, 0, W, H); cartello(c, `Parte ${st.parte + 1}`, 256, 26); cartello(c, PARTI[st.parte].nome, 300); c.restore();
  }
  // La barra di Panico, in cima al campo: un colore per taglia, piena si sale di livello.
  function barraPanico(c, piena) {
    c.fillStyle = NERO; c.fillRect(0, 0, W, 15); c.fillStyle = 'rgba(255,244,220,.2)'; c.fillRect(3, 3, W - 6, 9);
    const g = c.createLinearGradient(0, 0, W, 0); ['XL', 'L', 'M', 'S', 'XS'].forEach((t, i) => g.addColorStop(i / 4, LANA[t][0]));
    const w = (W - 6) * Math.min(1, piena); c.fillStyle = g; c.fillRect(3, 3, w, 9); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(3, 4, w, 2.5);
  }
  function cartello(c, testo, y = H * 0.582, alto = 46) {
    const carattere = (corpo) => { c.font = `${corpo}px "Lilita One", "Arial Rounded MT Bold", sans-serif`; };
    c.save(); carattere(alto); const largo = c.measureText(testo).width; if (largo > W - 40) carattere(alto * (W - 40) / largo); // i più lunghi si rimpiccioliscono
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = alto > 40 ? 10 : 7; c.strokeStyle = NERO; c.strokeText(testo, W / 2, y); c.fillStyle = '#fff4dc'; c.fillText(testo, W / 2, y); c.restore();
  }

  Object.assign(D, { scena });
})(Logica, globalThis.Disegno = globalThis.Disegno || {});
