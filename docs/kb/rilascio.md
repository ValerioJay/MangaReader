# Rilascio e pubblicazione

## Checklist per ogni versione
1. Aumenta `VERSION` in `sw.js` **e** `APP_VERSION` in `js/app.js` (sono uguali; v12 a dicembre 2026). La versione compare in fondo alla home.
2. Ogni file nuovo che serve offline va aggiunto a `FILES` in `sw.js`.
3. Frasi nuove dell'interfaccia: `T()` e tutte e 9 le lingue in `js/i18n-data.js`.
4. Prova su iPhone, Android, tablet e computer (emulazioni Playwright): l'app deve funzionare ovunque.
5. Aggiorna `README.md` se cambiano le funzioni, e [storico.md](storico.md).

## Service worker (`sw.js`)
- Cache `'manga-reader-' + VERSION`. All'installazione scarica `FILES` con `cache: 'reload'` (file davvero nuovi, non quelli in cache del browser) e fa `skipWaiting`; all'attivazione cancella le cache vecchie e fa `clients.claim`. L'app si ricarica da sola su `controllerchange`.
- Fetch: prima la cache, poi la rete (che aggiorna la cache). Gestisce anche il POST di Condividi (vedi [libreria-import.md](libreria-import.md)).

## Pubblicazione
- GitHub Pages dal ramo `main`, cartella principale: https://valeriojay.github.io/MangaReader/ . Ogni merge su `main` va online in circa un minuto (workflow «pages build and deployment», controllabile dalle Actions).
- Il repository si chiamava `MangaReaderPDF` (rinominato il 22 dicembre 2026): il vecchio indirizzo delle pagine non è più pubblicato. Nel codice tutti i percorsi sono relativi (`./`), quindi l'app non dipende dal nome del repository.

## Flusso di lavoro
- Si lavora su un ramo e si apre una PR verso `main` con titolo e descrizione in italiano e la versione nel titolo (es. «… (v12)»). Messaggi di commit in italiano.
- Mai push diretti su `main`; il merge lo approva il proprietario del repository.
- Dopo il merge i rami vanno cancellati a mano su GitHub.

## Test
- Basta un server statico (`python3 -m http.server`) e Playwright con Chromium.
- Pagine di prova sintetiche con PIL; un RAR4 senza compressione si può scrivere a mano (non serve `rar`); `py7zr` per i `.cb7`; `pdftoppm` per trasformare PDF in PNG.
