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

A riposo la levetta mostra dove appoggiare il pollice, nella barra sotto il campo, ma nasce ovunque lo si appoggi nella metà sinistra; distanze in `LEVA`, dentro `js/principale.js`, e velocità del passo lento in `GATTO.piano`, dentro `js/logica.js`.
Durante il gioco i tasti `1`-`9` e `0` fanno cadere un oggetto di prova. Sul sito pubblico questi tasti e il menu di prova non ci sono (`PUBBLICA`, dentro `js/principale.js`).

## Oggetti e miglioramenti

Gli oggetti cadono a caso dai gomitoli colpiti. Appena il livello finisce si perdono tutti tranne la Difesa (scatto, pancia all'aria o soffio); morendo si perde anche quella. Prima della scelta il gatto festeggia per due secondi e intanto si può muovere, anche per raccogliere una vita o una Difesa rimaste in giro.
Focus ed erba gatta possono essere attivi insieme, ognuno con il suo tempo: finché dura il focus i gomitoli stanno fermi, e nella barra si vede il primo preso.
I miglioramenti scelti a fine livello restano fino a fine partita.

## Livelli

Due per ambiente: soggiorno, soggiorno con libreria, solaio, giardino, cortile, cucina, lavanderia, bagno, camera da letto, corridoio, tetto. Il secondo è a un'altra ora del giorno (nel bagno prima la sera, poi il giorno: `quale`).
Dal quinto in poi quasi tutti tengono chiusi o guidano i gomitoli:

- 5: tre scatoloni senza coperchio (`aperto`); dopo una ventina di secondi gli S scavalcano da soli, l'M no
- 6: canna fumaria a piani sfalsati, le XS partono da tre piani diversi e scendono poche alla volta (`canna`)
- 7 e 17: una cassa e due quadri chiusi su tutti i lati (`riquadro`)
- 8: graticcio a celle (`graticcio`)
- 9: due ceste in contrappeso sulla stessa corda (`cesta`, `CARRUCOLA`)
- 10: tre file di vasi a zigzag
- 11: due piani di pensili, ognuno con un varco che scorre (`ventaglio`)
- 12: XL sopra una fila di piatti con un'anta al centro
- 13: gomitoli chiusi in alto, l'uscita è la lavatrice
- 14: tante XS sopra una fila di assicelle
- 16: due strisce di carta igienica
- 21 e 22: tre file di blocchetti appesi, lontane abbastanza da non incastrare i gomitoli

Il soffitto sta appena sopra il punto più alto che un gomitolo può raggiungere rimbalzando da terra (`CAMPO`, dentro `js/logica.js`). Restando fermi, in ogni livello passano almeno quattro secondi prima di essere toccati: lo controlla una prova.

Tutto quello che chiude, tranne i vasi, è fatto di pezzi piccoli da un colpo: si rompe solo quello che il graffio tocca (`pezzi`). Un gomitolo passa solo da un buco più largo di lui. Della carta ogni graffio stacca lo strappo più basso (`rotolo`).
In cucina i pensili hanno ante a ribalta: chiuse lasciano passare graffi e gomitoli, aperte li fermano. Tremano prima di muoversi e restano dove sono finché qualcosa le blocca (tempi in `ANTA`, dentro `js/logica.js`).
In lavanderia due lavatrici sono collegate da un tubo: il gomitolo che entra in un oblò esce dall'altro dopo 1,6 secondi, e intanto l'oblò d'uscita è acceso. Ne passa uno alla volta, poi restano chiuse altri 3 secondi: l'anello che si riempie dice quanto manca (`LAVATRICE`).
In bagno, sulle pozze, il gatto si ferma e si gira scivolando per circa 45 pixel; all'asciutto torna ad avere presa (`POZZA`).
In camera, sui letti a molle, i gomitoli rimbalzano al doppio dell'altezza, ma mai oltre il soffitto (`LETTO`). Il gatto ci cammina sopra normalmente. Rotta una mensola con il cuscino, il cuscino cade: a terra, colpito al volo o addosso al gatto si rompe e ne escono due XS (`CUSCINO`).
In corridoio i gomitoli piccoli stanno in corsie verticali: fra i fili di una tenda di perline, aperta in basso (`tenda`), e nelle colonne di una scarpiera, chiuse da uno sportellino ciascuna (`scarpiera`). L'aspirapolvere va avanti e indietro e mangia gli oggetti a terra; se trova il gatto torna indietro, quindi stargli davanti li protegge (`ASPIRAPOLVERE`).
Sul tetto i blocchetti sono appesi a due cavi (`cavo`): le casette per uccelli si rompono, le scatole elettriche no. Il vento soffia a raffiche, una volta per parte, e sposta i gomitoli: i piccoli più dei grandi, il gatto mai. Sposta un po' anche gli oggetti che cadono e, meno, quelli appoggiati: se sono su una piattaforma scivolano fino al bordo e cadono. Un secondo prima la girandola comincia a girare e il nastro si alza dalla parte in cui soffierà (`VENTO`; `vento` nel livello dice quanto spinge).
Le piattaforme di colore chiaro si possono rompere, quelle scure sono fisse (`PEZZI` e `FISSO`, dentro `js/disegno.js`). Basta un graffio, tranne per fioriere, vasi e portasciugamani, che ne chiedono due (`colpi`) e dopo il primo si vedono rovinati.
Gli oggetti che cadono si fermano sulle piattaforme. Su quelle che si rompono aspettano finché non cede quello che li regge; su quelle fisse scadono come a terra, e sono persi (`cade`, dentro `js/logica.js`).
Per aggiungerne uno basta una riga in `LIVELLI`, dentro `js/logica.js`; un ambiente nuovo va anche disegnato in `js/disegno.js`.

## File

- `js/logica.js`: regole, livelli e valori da bilanciare (velocità, rimbalzi, durate, probabilità). Non dipende dalla pagina.
- `js/disegno.js`: grafica su canvas.
- `js/principale.js`: comandi, ciclo di gioco, pannelli.
- `js/suoni.js`: effetti sonori sintetizzati e volume.
- `js/app.js`, `sw.js`, `manifest.webmanifest`: installazione come app, funzionamento senza rete, aggiornamenti.
- `caratteri/`: Lilita One e Nunito Sans, licenza SIL Open Font.
- `icone/`: disegnate con la grafica del gioco da `strumenti/icone.js`.
- `test/logica.test.js`: prove delle regole.
- `test/pagina.test.js`: prove della pagina vera (tastiera, tocco, pannelli, disegno di ogni livello).
- `test/banco.test.js`: prove del banco di bilanciamento.
- `test/app.test.js`: prove dell'app installata (senza rete, aggiornamento).
- `strumenti/banco.js` e `strumenti/giocatore.js`: banco di bilanciamento, vedi sotto. Il gioco non li usa.

Le prove si eseguono con `node --test` dalla cartella del progetto. Quelle della pagina usano Playwright con Chromium e, se non c'è, vengono saltate.

## Telefono e app

Le misure stanno in `inquadra` e `misura`, dentro `js/principale.js`:

- telefono in verticale: sotto il campo c'è una barra su due righe, sopra livello, vite, Tempo e pausa, sotto levetta e pulsanti;
- telefono girato e tablet: il campo sta al centro e i comandi ai fianchi;
- computer: campo al centro, livello e pulsanti a sinistra, oggetti e tasti a destra; in una finestra stretta va tutto sopra il campo.

Col tocco i comandi restano sopra gli ultimi pixel dello schermo (`FONDO`): lì Android ascolta i gesti per cambiare app, e una pagina web non può spegnerli. Se la finestra si restringe di poco e per pochi secondi, come quando compare la barra di Android, il gioco non cambia misura (`guardaFinestra`).
Le stanze sono disegnate su una parete larga; il campo ne mostra un pezzo, scelto stanza per stanza (`SCORCIO`, dentro `js/disegno.js`).

Su un sito HTTPS il gioco si installa come app: si apre a schermo intero in verticale e funziona senza rete. I file si salvano tutti insieme, quindi prima di pubblicare va aggiornata la versione, altrimenti i telefoni tengono la copia vecchia:

```
node strumenti/versione.js
```

Una versione nuova si carica da sola nel menu principale; se c'è una partita in corso, all'apertura dopo.

## Misurare il bilanciamento

`node strumenti/banco.js` fa giocare ogni livello 40 volte a un giocatore automatico e dice quanto spesso vince, quanto dura e quali gomitoli lo toccano. Per tutti i livelli serve circa un minuto. Qualche esempio:

```bash
node strumenti/banco.js --livelli 11-16 --partite 120
node strumenti/banco.js --livelli 8,12 --difesa scatto --gradi gatto=10
node strumenti/banco.js --livelli 15,16 --senza pozze
node strumenti/banco.js --intera gatto,graffio
```

`--aiuto` elenca tutte le opzioni. Per leggere bene i risultati:

- Gioca con una vita sola. Gli oggetti che cadono a caso sono spenti, salvo con `--cadute`; quelli che trova va a prenderli.
- Fra parentesi c'è il margine: se due margini si sovrappongono molto, la differenza può essere un caso. Più partite lo stringono.
- Serve a confrontare livelli e meccaniche fra loro, non a prevedere come andrà a una persona: stima male le posizioni, ma non si distrae e non si fa sorprendere.

### Da rivedere

- **Zampe veloci**: nessun vantaggio misurabile nemmeno al grado 10, e giocando non si sente la differenza. Lasciato com'è per ora.
- **Scatto felino**: nelle misure aiuta quanto pancia e soffio (69% di livelli vinti contro il 54% senza niente), ma giocando si usa poco. Lasciato com'è per ora.
- **Livelli più difficili**: 15, 18, 21 e 22, vinti circa una volta su due dal giocatore automatico; i più facili sono 5, 6 e 10 (90%).
