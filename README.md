# Peng

Gioco arcade in stile Pang per browser: un gatto siamese graffia il muro fino al soffitto e i gomitoli che toccano il graffio si dividono in due.

Non serve installare nulla: basta aprire `index.html`.

## Comandi

| | Tastiera | Telefono (sempre in orizzontale) |
|---|---|---|
| Muoversi | `←` `→` oppure `A` `D` | Tieni premuto: il gatto corre verso il dito |
| Graffiare | `Spazio`, `↑` o `W` | Rilascia (un tocco breve graffia da fermo) |
| Usare la Difesa | `↓`, `X` o `S` | Scorri rapidamente verso l'alto |
| Pausa / menu di prova | `P` / `T` | Pulsanti |

Durante il gioco i tasti `1`-`9` e `0` fanno cadere un oggetto di prova.

## Oggetti e miglioramenti

Gli oggetti cadono a caso dai gomitoli colpiti. Appena il livello finisce si perdono tutti tranne la Difesa (scatto, pancia all'aria o soffio); morendo si perde anche quella. Prima della scelta il gatto festeggia per due secondi e intanto si può muovere, anche per raccogliere una vita o una Difesa rimaste in giro.
Focus ed erba gatta possono essere attivi insieme, ognuno con il suo tempo: finché dura il focus i gomitoli stanno fermi, e nella barra si vede il primo preso.
I miglioramenti scelti a fine livello restano fino a fine partita.

## Livelli

Due per ambiente: soggiorno, soggiorno con libreria, solaio, giardino, cortile, cucina, lavanderia, bagno, camera da letto. Il secondo è a un'altra ora del giorno (nel bagno prima la sera, poi il giorno: `quale`).
Alcuni livelli tengono chiusi o guidano i gomitoli: una cassa nel 7, due file di vasi a zigzag nel 10, tante XS sopra una fila di assicelle nel 14, due strisce di carta igienica nel 16, due quadri nel 17. Cassa e quadri sono fatti di pezzi piccoli, tutti da un colpo: si rompe solo quello che il graffio tocca (`riquadro`); della carta ogni graffio stacca lo strappo più basso (`rotolo`).
In cucina i pensili hanno ante a ribalta: chiuse lasciano passare graffi e gomitoli, aperte li fermano. Tremano prima di muoversi e restano dove sono finché qualcosa le blocca (tempi in `ANTA`, dentro `js/logica.js`).
In lavanderia due lavatrici sono collegate da un tubo: il gomitolo che entra in un oblò esce dall'altro dopo 1,6 secondi, e intanto l'oblò d'uscita è acceso. Ne passa uno alla volta, poi restano chiuse altri 3 secondi: l'anello che si riempie dice quanto manca (`LAVATRICE`).
In bagno, sulle pozze, il gatto si ferma e si gira scivolando per circa 45 pixel; all'asciutto torna ad avere presa (`POZZA`).
In camera, sui letti a molle, i gomitoli rimbalzano al doppio dell'altezza, sempre un po' sotto il soffitto (`LETTO`). Il gatto ci cammina sopra normalmente. Rotta una mensola con il cuscino, il cuscino cade: a terra, colpito al volo o addosso al gatto si rompe e ne escono due XS (`CUSCINO`).
Le piattaforme con una crepa si possono rompere: cartone, assicelle, carta, mensole con il cuscino, pezzi di cassa e di quadro con un graffio; fioriere, vasi, cassetta, ceste e portasciugamani con due (`colpi`).
Per aggiungerne uno basta una riga in `LIVELLI`, dentro `js/logica.js`; un ambiente nuovo va anche disegnato in `js/disegno.js`.

## File

- `js/logica.js`: regole, livelli e valori da bilanciare (velocità, rimbalzi, durate, probabilità). Non dipende dalla pagina.
- `js/disegno.js`: grafica su canvas.
- `js/principale.js`: comandi, ciclo di gioco, pannelli.
- `js/suoni.js`: effetti sonori sintetizzati.
- `test/logica.test.js`: prove delle regole.
- `test/pagina.test.js`: prove della pagina vera (tastiera, tocco, pannelli, disegno di ogni livello).
- `test/banco.test.js`: prove del banco di bilanciamento.
- `strumenti/banco.js` e `strumenti/giocatore.js`: banco di bilanciamento, vedi sotto. Il gioco non li usa.

Le prove si eseguono con `node --test` dalla cartella del progetto. Quelle della pagina usano Playwright con Chromium e, se non c'è, vengono saltate.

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
- **Livello 13**: facile quanto il primo (87-88%).
