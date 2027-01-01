# Peng

Gioco arcade in stile Pang per browser: un gatto siamese graffia il muro fino al soffitto e i gomitoli che toccano il graffio si dividono in due. Il campo è verticale, su telefono e su computer.

Non serve installare nulla: basta aprire `index.html`.

## Comandi

| | Tastiera | Telefono e tablet |
|---|---|---|
| Muoversi | `←` `→` oppure `A` `D` | Metà sinistra dello schermo: appoggia il pollice e spostalo. Poco, il gatto cammina; tanto, corre |
| Graffiare | `Spazio`, `↑` o `W` | Pulsante grande a destra; tenerlo premuto non ripete |
| Usare la Difesa | `↓`, `X` o `S` | Pulsante piccolo a destra: c'è solo se hai l'oggetto, l'anello mostra la ricarica |
| Pausa / menu di prova | `P` / `T` | Pulsante accanto a livello e vite; il menu di prova è nella pausa |
| Ferma l'immagine | `F` | Pulsante con l'occhio: si ferma tutto senza aprire pannelli, lo stesso pulsante fa ripartire |

Nel menu principale gioca il computer: una stanza vuota e due gomitoli grandi alla volta, senza suoni e senza fine (`js/regole/vetrina.js` e `js/pagina/vetrina.js`).
"Come si gioca", nel menu principale e da solo al primo avvio, racconta prima chi è Peng (il disegno è in `js/disegno/storia.js`), poi mostra gli stessi comandi con sei scenette che scorrono da sole.
A riposo la levetta mostra dove appoggiare il pollice, nella barra sotto il campo, ma nasce ovunque lo si appoggi nella metà sinistra; distanze in `LEVA`, dentro `js/pagina/comandi.js`, e velocità del passo lento in `GATTO.piano`, dentro `js/regole/gatto.js`.
Uscendo dalla pausa si riparte dopo un conto alla rovescia di 3 secondi, con la scena ferma e in vista (`ATTESA`, dentro `js/pagina/pannelli.js`).

Durante il gioco i tasti `1`-`9` e `0` fanno cadere un oggetto di prova. Sul sito pubblico questi tasti, il menu di prova e il pulsante che ferma l'immagine non ci sono (`PUBBLICA`, dentro `js/pagina/base.js`).

## Oggetti e miglioramenti

Gli oggetti escono dai gomitoli colpiti e dalle piattaforme rotte: li scegliamo noi, livello per livello, e non ne cadono a caso, tranne i topolini del treno. Appena il livello finisce si perdono tutti tranne la Difesa (scatto, furia felina o soffio); morendo si perde anche quella. Prima della scelta il gatto festeggia per due secondi e intanto si può muovere, anche per raccogliere una vita o una Difesa rimaste in giro.
Le forbici tagliano tutti i gomitoli una taglia alla volta fino agli XS: ogni taglio vale come un colpo, con i suoi punti e i suoi oggetti (`taglia`, dentro `js/regole/graffi.js`).
Topolino, croccantini e lisca di pesce danno 250 punti l'uno e basta. Il topolino appena tocca terra scappa dalla parte opposta al gatto, più veloce di lui: si prende al volo, oppure con l'erba gatta o il focus. Chiuso fra due pareti corre avanti e indietro senza scadere, finché non gli si rompe il pavimento (`TOPO` e `scappa`, dentro `js/regole/oggetti.js`).
Focus ed erba gatta possono essere attivi insieme, ognuno con il suo tempo: finché dura il focus i gomitoli stanno fermi, e nella barra si vede il primo preso.
I miglioramenti scelti a fine livello restano fino a fine partita. Zampe veloci ha 3 gradi, Graffio rapido 5 e Sguardo Fisso 10 (`massimo`, in `js/regole/miglioramenti.js`): 18 in tutto, quindi chi non perde mai li ha tutti dopo il livello 18. Da lì in poi la finestra della scelta non compare più e comincia subito il livello dopo. Finite le vite si può ripartire dal primo livello della stanza in cui si è arrivati, come in una partita nuova: 0 punti, 3 vite, nessun miglioramento.
Dalla Mappa, nel menu principale, si riparte allo stesso modo da qualsiasi stanza già raggiunta: una partita nuova, che prende il posto di quella in corso. Fin dove si è arrivati si salva a parte (`arrivo`, dentro `js/pagina/record.js`) e non conta quello che si è visto con il menu di prova. Le zone stanno in `ZONE`, dentro `js/disegno/mappa/mappa.js`: una per stanza.
La partita si salva sul dispositivo a ogni livello cominciato o finito e a ogni vita persa. Uscendo al menu o chiudendo il gioco, il livello ricomincia dall'inizio con i punti e gli oggetti che si avevano allora; le vite perse restano perse. La pausa invece riprende da dove si era (`fotografa` e `riprendi`, dentro `js/regole/partita.js`).

## Punti, vite e record

| | |
|---|---|
| Gomitolo colpito | XL 50, L 100, M 150, S 200, XS 300 |
| Fine livello, veloce | 20 punti per ogni secondo sotto i 60 |
| Fine livello, mai toccato | 500 punti; anche perdere la scatola conta come essere toccati |
| Vite extra | a 25.000, 50.000, 75.000 e 100.000 punti, poi ogni 50.000 |

I punti si sommano sempre, anche morendo. I valori stanno in `js/regole/punti.js`. I gomitoli di tutti i livelli valgono circa 224.000 punti.
Il record resta sul dispositivo (`js/pagina/record.js`): si aggiorna a ogni pannello, anche in pausa. Le partite in cui si è usato il menu di prova non contano.

## Gattastrofe

Nel codice si chiama Panico. Una partita a parte, dal menu principale: campo vuoto, doppio graffio, 3 vite, niente miglioramenti e nessun oggetto tranne quelli dei gomitoli speciali e la propria mossa. I gomitoli scendono dal soffitto appesi a un filo e poi si staccano. Le regole stanno in `js/regole/panico.js`.

- Ogni scoppio riempie la barra in cima al campo; dopo 12 si sale di livello, fino al 99.
- Il 99 è un incubo e non si può vincere (`INCUBO`): i gomitoli scendono sempre più fitti e la barra non serve più. Alla prima morte, qualunque sia il numero di vite, viene giù una valanga e il gatto si sveglia nel suo letto (`risveglia`, in `js/regole/partita.js`). Ogni vita avanzata diventa 5.000 punti (`PANICO.vita`). Arrivare al 99 conta come partita finita.
- Salendo, i gomitoli sono più grandi, più veloci, più numerosi e più fitti (`taglia`, `velocitaPanico`, `limite`, `intervallo`). Chi non colpisce niente per qualche secondo se ne trova di più, e più in fretta (`OZIO`).
- I gomitoli speciali non si dividono, arrivano con una figura a caso, la cambiano a ogni rimbalzo e danno subito quello che mostrano quando li si colpisce (`SPECIALI`). Valgono 1.000 punti. Ogni 10 livelli arriva quello d'oro: l'occhio ferma tutto come il focus, ma per 9 secondi (`PANICO.focus`), le forbici fanno sparire tutti i gomitoli. Ogni 15 quello d'argento, con una mossa di Difesa: scatto, furia o soffio.
- La mossa di Difesa (scatto, furia o soffio) si sceglie prima di cominciare e non si perde mai, nemmeno con una vita: la cambia solo il gomitolo d'argento, che resta in campo finché non lo si scoppia. Ogni scoppio accorcia la ricarica di mezzo secondo (`PANICO.ricarica`).
- Dopo ogni 10 livelli cambia la stanza (`VUOTE`, in fondo a `js/regole/livelli.js`), senza fermare il gioco: quella nuova si disegna un pezzo alla volta durante il livello prima (`preparaDopo`, in `js/disegno/scena.js`) e al cambio l'altra sfuma.
- Persa una vita il campo si svuota e la barra torna a zero; livello e punti restano. Le vite extra arrivano alle stesse soglie della partita normale.
- Il record è separato. Una partita di Gattastrofe non si riprende: uscendo finisce. Quella normale resta dov'era.

## Livelli

La storia è in tre parti (`PARTI`, dentro `js/regole/livelli.js`): "Verso la libertà" (1-10), "Di nuovo in casa" (11-20), "La grande fuga" (dal 21). Il titolo compare solo nel livello con cui ne comincia una: 1, 11 e 21. Finito il livello 10 Peng viene ripreso con la rete e riportato in casa (`RIPRESA`, dentro `js/regole/partita.js`): non costa vite. Titoli e scena si saltano graffiando.

Due per ambiente: soggiorno, soggiorno con libreria, solaio, giardino, cortile, cucina, lavanderia, bagno, camera da letto, corridoio, tetto, vicolo buio, strada, metropolitana, parco. Il secondo è a un'altra ora del giorno (nel bagno prima la sera, poi il giorno: `quale`).
Dal quinto in poi quasi tutti tengono chiusi o guidano i gomitoli:

- 5: tre scatoloni senza coperchio (`aperto`); dopo una ventina di secondi gli S scavalcano da soli, l'M no
- 6: canna fumaria a piani sfalsati, le XS partono da tre piani diversi e scendono poche alla volta (`canna`)
- 7 e 17: una cassa e due quadri chiusi su tutti i lati (`riquadro`)
- 8: graticcio a celle (`graticcio`)
- 9: due ceste in contrappeso sulla stessa corda (`cesta`, `CARRUCOLA`)
- 10: tre file di vasi a zigzag
- 11: i gomitoli partono tutti sopra i pensili, dove un varco scorre (`ventaglio`); sotto, due ante che si alternano e tre piatti da rompere
- 12: XL sopra una fila di piatti con un'anta al centro
- 13: gomitoli chiusi in alto, l'uscita è la lavatrice
- 14: tante XS fra il soffitto e una fila di assicelle; è la versione semplice del 21
- 16: due strisce di carta igienica
- 21: un pachinko: le XS e le assicelle del 14, e sotto quattro file di casette e scatole elettriche sfalsate (`folla`, `assi`, `cavo`)
- 22: una tettoia a gradini aperta ai lati (`tettoia`); con la raffica i gomitoli scendono circa 7 volte su 10 dalla parte in cui soffia
- 23: due stanze sospese con le pareti a fessure (`stanzetta`), e un L nel pozzo in mezzo, retto da due assicelle
- 24: un muro in mezzo con una fessura per gli M e una per gli S (`muro`)
- 25: strada libera e un semaforo che ferma tutto quando lo si graffia (`semaforo`)
- 26: quattro lampioni con un S dentro, che esce solo quando se ne rompe il vetro in fondo, e una fila di cartelli che scorrono e coprono il tiro (`lampione`, `cartelli`)
- 27: due colonne che fanno tre corsie, e ai lati due tappeti mobili che portano il gatto verso il centro (`colonna`, `tappeti`)
- 28: un treno arriva, si ferma con le porte aperte e riparte; finché è lì XL e L restano sopra (`treno`)
- 29: una ruota panoramica: ogni cabina è una cesta che raccoglie un gomitolo in basso e lo versa in cima (`cabine`)
- 30: un cancello con otto celle su più strati: tre ai lati, due al centro, ognuna con il suo lucchetto (`cancello`)
- 31: il finale, oltre il cancello del parco: niente gomitoli, solo la rete (vedi sotto)

Il soffitto sta appena sopra il punto più alto che un gomitolo può raggiungere rimbalzando da terra (`CAMPO`, dentro `js/regole/base.js`). Restando fermi, in ogni livello passano almeno quattro secondi prima di essere toccati: lo controlla una prova.

Tutto quello che chiude, tranne i vasi, è fatto di pezzi piccoli da un colpo: si rompe solo quello che il graffio tocca (`pezzi`). Conta l'unghia di mezzo; se lì c'è un buco, anche quelle ai lati, che si fermano sul pezzo accanto invece di passarci sopra (`unghia`, in `GRAFFIO`). Un gomitolo passa solo da un buco più largo di lui. Della carta ogni graffio stacca lo strappo più basso (`rotolo`).
In cucina i pensili hanno ante a ribalta: chiuse lasciano passare graffi e gomitoli, aperte li fermano. Tremano prima di muoversi e restano dove sono finché qualcosa le blocca (tempi in `ANTA`, dentro `js/regole/ostacoli.js`).
In lavanderia due lavatrici sono collegate da un tubo: il gomitolo che entra in un oblò esce dall'altro dopo 1,6 secondi, e intanto l'oblò d'uscita è acceso. Ne passa uno alla volta, poi restano chiuse altri 3 secondi: l'anello che si riempie dice quanto manca (`LAVATRICE`).
In bagno, sulle pozze, il gatto si ferma e si gira scivolando per circa 45 pixel; all'asciutto torna ad avere presa (`POZZA`).
In camera, sui letti a molle, i gomitoli rimbalzano al doppio dell'altezza, ma mai oltre il soffitto (`LETTO`). Il gatto ci cammina sopra normalmente. Rotta una mensola con il cuscino, il cuscino cade: a terra, colpito al volo o addosso al gatto si rompe e ne escono due XS (`CUSCINO`).
In corridoio i gomitoli piccoli stanno in corsie verticali: fra i fili di una tenda di perline, aperta in basso (`tenda`), e nelle colonne di una scarpiera, chiuse da uno sportellino ciascuna (`scarpiera`). L'aspirapolvere va avanti e indietro e mangia gli oggetti a terra; se trova il gatto torna indietro, quindi stargli davanti li protegge (`ASPIRAPOLVERE`).
Nel primo livello del tetto i blocchetti sono appesi a dei cavi (`cavo`): le casette per uccelli si rompono, le scatole elettriche no. Nel secondo la tettoia ha tegole chiare che si rompono e ardesia scura che resta. Il vento soffia a raffiche, una volta per parte, e sposta i gomitoli: i piccoli più dei grandi, il gatto mai. Sposta un po' anche gli oggetti che cadono e, meno, quelli appoggiati: se sono su una piattaforma scivolano fino al bordo e cadono. Un secondo prima la girandola comincia a girare e il nastro si alza dalla parte in cui soffierà (`VENTO`; `vento` nel livello dice quanto spinge).
Nel vicolo i muri scuri hanno fessure. Un gomitolo passa se è più piccolo della fessura e ci arriva quasi in cima al rimbalzo, quando sale e scende piano: per questo ogni taglia ha la sua, all'altezza a cui rimbalza da terra. Chi è troppo grande torna indietro (`fessura`, dentro `js/regole/gomitoli.js`).
Nella strada il semaforo è sempre verde finché non lo si graffia: allora resta rosso 3 secondi e i gomitoli sono fermi e innocui, come con il focus, compreso il conto della cattura. Poi il giallo si riempie per 8 secondi, ed è di nuovo pronto (`SEMAFORO`, dentro `js/regole/ostacoli.js`). Mentre non è verde ferma i graffi come qualsiasi piattaforma fissa.
Nel livello dopo i cartelli scorrono su un cavo: usciti da un lato rientrano dall'altro, vanno più piano dei gomitoli e portano con sé gli oggetti che ci cadono sopra (`muoviCartelli`, dentro `js/regole/ostacoli.js`). L'artiglio appeso invece resta dov'è: lo strappo è sul muro, non sul cartello.
Nella metropolitana i tappeti mobili portano il gatto e gli oggetti a terra, non i gomitoli (`muoviTappeti`, dentro `js/regole/ambiente.js`). Il treno ripete sempre lo stesso giro: avviso, arrivo, porte aperte per 5 secondi, partenza (`TRENO`, dentro `js/regole/ostacoli.js`). Il gomitolo che si trova davanti salta sul tetto o si tuffa sotto (`URTO`, dentro `js/regole/gomitoli.js`), e le porte aspettano chi ci sta passando. A ogni fermata da ogni porta escono da 0 a 3 topolini (`TRENO.topi`): sono gli unici oggetti che arrivano a caso.
Nel parco le cabine della ruota fanno un giro in 14 secondi (`RUOTA`). M, S e XS che cadono in una cesta vuota salgono con lei e in cima vengono versati, così restano in gioco anche in alto; L e XL ci rimbalzano sopra, e chi è appena stato versato prima deve toccare terra. Un graffio rovescia la cesta subito: colpita a sinistra versa a destra, e viceversa. Per 0,7 secondi non ferma niente. Gli oggetti che ci cadono viaggiano dentro e spariscono dopo 6 secondi come gli altri; rovesciandola cadono fino a terra, e con un graffio esce anche quello che c'è nascosto. Nel cancello, rotto un lucchetto, si aprono le due sbarre della sua cella: chi c'è dentro scende e il lucchetto di sopra è a tiro. Regole in `js/regole/parco.js`, disegno in `js/disegno/parco.js`.
Dal livello 23 c'è l'accalappiagatti: 60 secondi, poi si perde una vita (`CATTURA`, dentro `js/regole/partita.js`; la rete è in `js/disegno/cattura.js`). Il conto si ferma con il focus e in pausa, rallenta con l'erba gatta e ticchetta negli ultimi dieci secondi. Scatola e Difesa non salvano. In Gattastrofe non c'è.
Le piattaforme di colore chiaro si possono rompere, quelle scure sono fisse (`PEZZI` e `FISSO`, dentro `js/disegno/piattaforme.js`). Basta un graffio, tranne per fioriere, vasi e portasciugamani, che ne chiedono due (`colpi`) e dopo il primo si vedono rovinati.
Gli oggetti che cadono si fermano sulle piattaforme e, come a terra, dopo 6 secondi spariscono. Se prima cede quello che li regge, tornano a cadere e il conto riparte (`cade`, dentro `js/regole/oggetti.js`).

Gli oggetti si scrivono in `LIVELLI`, accanto al gomitolo che li ha dentro. Per esempio, qui l'L si divide in un M di sinistra (`sx`) che lascia un doppio graffio e in uno di destra (`dx`) che ha un S con l'erba gatta:

```js
['L', 120, 150, -1, { sx: 'doppio', dx: { sx: 'erba' } }]
```

Con `qui` un gomitolo lascia un oggetto suo e ne passa altri ai due in cui si divide. `nascosti: [[x, y, 'scatola']]` ne mette uno nella piattaforma che si rompe in quel punto; ripetuto due volte, ne cadono due separati. `sparsi: [[x, y, 'lisca']]` è un oggetto già in giro quando il livello comincia. `tutteRotte: 'vita'` è il premio per chi le rompe tutte, e cade dall'ultima; se sono più d'uno, `['topolino', 'topolino']`. `gruppoRotto` è lo stesso per ogni gruppo di pezzi, per esempio una cesta. Con il Tiragraffi, che salta una taglia, non se ne perde nessuno.

Per aggiungere un livello basta una voce in `LIVELLI`, dentro `js/regole/livelli.js`. Per un ambiente nuovo servono anche:

1. nome e materiale in `STANZE`, nello stesso file;
2. il disegno, in un file nuovo dentro `js/disegno/stanze/` (il più semplice da copiare è `soggiorno.js`);
3. la riga dello script in `index.html`, poi `node strumenti/versione.js`;
4. i due colori della pagina, `data-stanza`, in `css/stile.css`.

### Il finale

Il livello 31 non è sulla mappa: ci si arriva solo finendo il 30. Le regole stanno in `js/regole/finale.js`, i tempi in `RETE` e `ANDATURE`, le prove in `test/finale.test.js`.

- La rete segue il gatto dall'alto con il sacco che pende, e i graffi lo strappano. Ogni tanto trema, si rovescia a bocca in giù e cala: uscendo in tempo resta a terra un attimo e poi risale. Si comincia con lo scatto felino e niente altro; se la rete prende il gatto si perde una vita e si ricomincia il livello.
- A metà degli strappi cala senza avviso e lo prende sempre. Dall'alto cade la furia felina, che prende il posto dello scatto: ci sono 5 secondi per usarla e liberarsi. Questa cattura non costa niente e non conta come essere toccati.
- Nella seconda fase la rete è più veloce e cala più spesso; l'avviso non cambia. La furia felina libera chi è già sotto, oppure respinge la rete se la si usa mentre cala: vale tre strappi. Mentre si ricarica non c'è difesa.
- Ogni strappo schiarisce il cielo: la stanza è disegnata due volte, di notte e all'alba, e la seconda sfuma sopra la prima (`js/disegno/stanze/collina.js`).
- Rotta la rete Peng scappa ed è libero; ogni vita avanzata diventa 5.000 punti. Finite le vite viene portato via sul furgone e si torna al menu principale, da dove si riparte dal 29.
- La fine buona è un elenco di quadri, `CODA` in `js/regole/finale.js`: i punti, quello che pensa Peng, il ritorno verso casa e i titoli di coda davanti alla porta. Testi, ordine e durate si cambiano lì. Va avanti da sola; con un graffio, o toccando lo schermo, si passa al quadro dopo. Dopo l'ultimo si torna al menu. Le immagini sono in `js/disegno/finali.js`, le dissolvenze e le scritte in `js/disegno/coda.js`.
- Deve essere un finale da raccontare, non un ostacolo: dura circa tre quarti di minuto.

## File

Script semplici, senza compilazione: `index.html` li carica in ordine e ognuno usa quelli prima. Regole, disegno e pagina sono separati; ogni file offre in fondo quello che serve agli altri, in `Logica`, `Disegno` o `Peng`.

**Regole**, `js/regole/`: non toccano la pagina, girano anche in Node.

| File | Che cosa si cambia lì |
|---|---|
| `livelli.js` | **la disposizione dei livelli** e i nomi delle stanze |
| `pezzi.js` | i pezzi con cui si compongono le piattaforme: mensole, scatoloni, vasi, tende… |
| `oggetti.js` | quali oggetti esistono, da dove escono, dove si fermano, che effetto fanno |
| `gatto.js` | velocità, Difesa (scatto, furia, soffio), scatola addosso |
| `graffi.js` | lancio e salita dei graffi, che cosa succede quando colpiscono |
| `gomitoli.js` | taglie, velocità e rimbalzi |
| `ambiente.js` | vento, pozze, letti a molle, tappeti mobili |
| `ostacoli.js` | ante, ceste, cartelli, semaforo, cuscini che cadono, lavatrici, aspirapolvere, treno |
| `parco.js` | ruota panoramica e cancello: pezzi e movimenti |
| `punti.js` | quanto vale ogni gomitolo, premi di fine livello, soglie delle vite extra |
| `miglioramenti.js` | le caratteristiche che si scelgono a fine livello |
| `panico.js` | Gattastrofe: arrivi, difficoltà, gomitoli speciali, e il suo nome (`PANICO.nome`) |
| `finale.js` | il livello finale: la rete, le sue due fasi e la sequenza di chiusura |
| `partita.js` | vite, passaggio da un livello all'altro, ordine delle cose a ogni passo |
| `automa.js` | il giocatore automatico: come guarda, immagina e sceglie. Lo usano il banco di prova e il menu di prova |
| `lezioni.js` | le scenette di "Come si gioca": testi, gomitoli e copione del gatto |
| `vetrina.js` | la partita che il computer gioca nel menu principale |
| `base.js` | misure del campo, durata delle fasi, attrezzi comuni |

**Disegno**, `js/disegno/`: `gatto.js`, `gomitoli.js`, `oggetti.js`, `graffi.js`, `piattaforme.js`, `ostacoli.js`, `ombre.js`, `cattura.js` (la rete), `finali.js` (le immagini della fine), `coda.js` (la sequenza di chiusura e i titoli di coda), `parco.js` (ruota, cancello), `titolo.js`, `storia.js`; la mappa in `mappa/` (`casa.js`, `dintorni.js`, `mappa.js`); un file per ambiente in `stanze/`, con i suoi colori e le sue ore del giorno; `scena.js` mette insieme tutto.

**Pagina**, `js/pagina/`: `comandi.js` (tastiera, levetta, pulsanti), `schermo.js` (misure su ogni schermo), `barra.js` (livello, vite, punti, oggetti attivi), `vetrina.js` (il computer che gioca nel menu), `mappa.js` (la mappa), `pannelli.js` (menu, pausa, fine partita, menu di prova), `record.js`, `effetti.js` (cocci, piume, scritte che volano), `guida.js` ("Come si gioca"), `ciclo.js` (il giro di ogni fotogramma), `carico.js` (solo dal menu di prova: aggiunge 25 gomitoli per volta e conta i fotogrammi al secondo, per vedere quanti ne regge un dispositivo), `spettatore.js` (solo dal menu di prova: gioca il computer).

**Altro**

- `js/suoni.js`: effetti sonori sintetizzati e volume.
- `js/memoria.js`: quello che resta salvato fra una visita e l'altra.
- `js/app.js`, `sw.js`, `manifest.webmanifest`: installazione come app, funzionamento senza rete, aggiornamenti.
- `caratteri/`: Lilita One e Nunito Sans, licenza SIL Open Font.
- `icone/`: disegnate con la grafica del gioco da `strumenti/icone.js`, come `anteprima.png`, che si vede quando si manda il collegamento a qualcuno (`og:image`, dentro `index.html`).
- `test/logica.test.js`: prove delle regole.
- `test/pagina.test.js`: prove della pagina vera (tastiera, tocco, pannelli, disegno di ogni livello).
- `test/banco.test.js`: prove del banco di bilanciamento.
- `test/app.test.js`: prove dell'app installata (senza rete, aggiornamento).
- `test/file.test.js`: prove su come sono collegati i file.
- `strumenti/regole.js`: carica le regole in Node, per le prove e per il banco.
- `strumenti/banco.js` e `strumenti/giocatore.js`: banco di bilanciamento, vedi sotto. Il gioco non li usa, ma il giocatore automatico è lo stesso che si può guardare dal menu di prova (`js/pagina/spettatore.js`).

Le prove si eseguono con `node --test` dalla cartella del progetto. Quelle della pagina usano Playwright con Chromium e, se non c'è, vengono saltate.

## Telefono e app

Le misure stanno in `inquadra` e `misura`, dentro `js/pagina/schermo.js`:

- telefono in verticale: sotto il campo c'è una barra su due righe, sopra livello, vite, Tempo e pausa, sotto levetta e pulsanti;
- telefono girato e tablet: il campo sta al centro e i comandi ai fianchi;
- computer: campo al centro, livello e pulsanti a sinistra, oggetti e tasti a destra; in una finestra stretta va tutto sopra il campo.

Se lo schermo ha la fotocamera in alto o di lato e il gioco le arriva sotto, campo, scritte e pulsanti se ne scostano (`--tacca`, `--sinistra` e `--destra`, dentro `css/stile.css`).
Col tocco i comandi restano sopra gli ultimi pixel dello schermo (`FONDO`): lì Android ascolta i gesti per cambiare app, e una pagina web non può spegnerli. Se la finestra si restringe di poco e per pochi secondi, come quando compare la barra di Android, il gioco non cambia misura (`guardaFinestra`).
Le stanze sono disegnate su una parete larga; il campo ne mostra un pezzo, scelto stanza per stanza (`scorcio`, nel file di ogni ambiente).

Su un sito HTTPS il gioco si installa come app: si apre a schermo intero in verticale e funziona senza rete. I file si salvano tutti insieme, quindi prima di pubblicare va aggiornata la versione, altrimenti i telefoni tengono la copia vecchia. Lo stesso comando copia in `sw.js` l'elenco degli script di `index.html`:

```
node strumenti/versione.js
```

Una versione nuova si carica da sola nel menu principale; se c'è una partita in corso, all'apertura dopo.

## Misurare il bilanciamento

`node strumenti/banco.js` fa giocare ogni livello 40 volte a un giocatore automatico e dice quanto spesso vince, quanto dura e quali gomitoli lo toccano. Per tutti i livelli servono alcuni minuti. Qualche esempio:

```bash
node strumenti/banco.js --livelli 11-16 --partite 120
node strumenti/banco.js --livelli 8,12 --difesa scatto --gradi gatto=3
node strumenti/banco.js --livelli 15,16 --senza pozze
node strumenti/banco.js --intera gatto,graffio
node strumenti/banco.js --panico --difesa pancia --partite 24
```

`--aiuto` elenca tutte le opzioni. Per leggere bene i risultati:

- Gioca con una vita sola. Gli oggetti del livello va a prenderli.
- Fra parentesi c'è il margine: se due margini si sovrappongono molto, la differenza può essere un caso. Più partite lo stringono.
- Serve a confrontare livelli e meccaniche fra loro, non a prevedere come andrà a una persona: stima male le posizioni, ma non si distrae e non si fa sorprendere.
- In un certo senso bara: quindici volte al secondo prova le mosse in anticipo con le regole vere. Per questo non sa dire quanto vale quello che a una persona regala tempo per pensare, come l'erba gatta: nel livello 29 per lui è indifferente, giocando è l'oggetto più utile.

### Da rivedere

- **Miglioramenti**: con dieci gradi ciascuno solo Sguardo Fisso sembrava servire, lo dicono anche i primi che hanno provato il gioco. Zampe veloci ora ha 3 gradi e Graffio rapido 5, con lo stesso massimo di prima. Per il giocatore automatico cambia poco (24 partite a livello, giocatore lento: 73% di livelli vinti senza niente, 69% con il gatto al massimo, 76% con il graffio, 75% con la durata; margine di circa 3 punti): conta la prova di chi gioca.
- **Scatto felino**: nelle misure aiuta quanto furia e soffio (69% di livelli vinti contro il 54% senza niente, misurati prima di mettere gli oggetti nei livelli), ma giocando si usa poco. Lasciato com'è per ora.
- **Primi commenti di chi prova il gioco** (gennaio 2027, poche persone):
  - 15, 16 e 19 sono i meno amati, perché si scivola o ci sono molti gomitoli piccoli; nel 16 dà fastidio la pozza al centro. Sono difficili, non sbagliati: restano così. Piaceva poco anche il vecchio 21, con tre file di blocchetti e un XL: rifatto come un pachinko.
  - 25 e 26 annoiano. Il 26 resta, è il più interessante dei due; il 25 è stato rifatto con il semaforo. Prima aveva due file di cartelli che lasciavano libero circa il 13% del campo, quindi quasi ogni graffio finiva su un cartello; nel 26 è libera circa metà.
  - Gattastrofe: se si schiva e basta, dopo una decina di secondi non scende più niente. È voluto (`limite`): senza scoppi non si fanno punti e non si sale.
- **Livelli più difficili** per il giocatore automatico lento (100 partite a livello, margine di circa 10 punti): 30 (48%), 14 (53%) e 19 (54%); in media 80% nei livelli 1-10, 73% negli 11-20, 69% nei 21-30. Il 21 è al 64%, ma a una persona sembra molto più difficile del 14: conta la prova di chi gioca.
