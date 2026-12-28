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

Gli oggetti cadono a caso dai gomitoli colpiti. A fine livello si perdono tutti tranne la Difesa (scatto, pancia all'aria o soffio); morendo si perde anche quella.
I miglioramenti scelti a fine livello restano fino a fine partita.

## Livelli

Due per ambiente: soggiorno, soggiorno con libreria, solaio, giardino, cortile, cucina, lavanderia, bagno. Il secondo è a un'altra ora del giorno.
In cucina i pensili hanno ante a ribalta: chiuse lasciano passare graffi e gomitoli, aperte li fermano. Tremano prima di muoversi e restano dove sono finché qualcosa le blocca (tempi in `ANTA`, dentro `js/logica.js`).
In lavanderia due lavatrici sono collegate da un tubo: il gomitolo che entra in un oblò esce dall'altro dopo 1,6 secondi, e intanto l'oblò d'uscita è acceso (`LAVATRICE`).
In bagno, sulle pozze, il gatto si ferma e si gira scivolando per circa 45 pixel; all'asciutto torna ad avere presa (`POZZA`).
Per aggiungerne uno basta una riga in `LIVELLI`, dentro `js/logica.js`; un ambiente nuovo va anche disegnato in `js/disegno.js`.

## File

- `js/logica.js`: regole, livelli e valori da bilanciare (velocità, rimbalzi, durate, probabilità). Non dipende dalla pagina.
- `js/disegno.js`: grafica su canvas.
- `js/principale.js`: comandi, ciclo di gioco, pannelli.
- `js/suoni.js`: effetti sonori sintetizzati.
- `test/logica.test.js`: prove delle regole.
- `test/pagina.test.js`: prove della pagina vera (tastiera, tocco, pannelli, disegno di ogni livello).

Le prove si eseguono con `node --test` dalla cartella del progetto. Quelle della pagina usano Playwright con Chromium e, se non c'è, vengono saltate.
