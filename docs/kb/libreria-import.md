# Libreria, serie, importazione

## Libreria (`js/library.js`)
- IndexedDB versione 2: uno store per i dati del volume (`keyPath: 'id'`) e uno store `files` separato con i byte come `ArrayBuffer`. Non si conserva mai il `File` scelto: Safari tiene solo un riferimento temporaneo che sparisce quando l'app si chiude. I record della v1 si migrano quando servono, in `Library.file()`.
- API: `idOf`, `list()` (dal più recente, senza i byte), `get`, `put(rec con blob)`, `patch`, `file`, eliminazione.
- Cartelle: record `{folder: true, order: [ids]}`; i volumi hanno `folder = id`. Trascinamento con eventi pointer: pressione lunga di 380 ms al tocco, `touchmove` bloccato durante il trascinamento.
- «Leggi tutto di fila» = `Sources.openMerged` (la cartella diventa un unico libro).

## Serie (`Series`)
- `parse(name)` → `{series, key, vol}`: toglie estensione e tag tra `[ ]` `{ }`, riconosce vol/v/tomo/t/n°/#/band/libro/book/ch/cap seguiti da un numero, altrimenti usa il numero finale.
- `group()` crea le schede delle serie, `cmp()` ordina per volume e poi per nome naturale.
- Serve per le serie automatiche, la scheda «Continua a leggere» (`#cont`), il volume successivo a fine libro e le etichette «Vol. n» / «Cap. n».

## Home
- `renderLibrary()` riempie `#libGrid`: Continua a leggere, serie, cartelle, volumi con barra di avanzamento (`progressOf`). Cerca `#libSearch`, ordina `#libSort` (`recent`, `added`, `name`).
- Pressione lunga o clic destro su una scheda → foglio opzioni `#optDlg` (`openOptions`): letto/non letto, sposta in cartella, elimina, azioni di serie o cartella. Se muovi il dito dopo la pressione lunga parte il trascinamento.
- Copertine: `libThumb(id)` in coda, legge da `Library`.

## Importazione
- ＋ Aggiungi (`#btnAdd`, menu `#addMenu`): file (`#file`, anche più di uno), cartella (`#fileDir`, `webkitdirectory`), ZIP di PDF (`#fileZip`, letto un pezzo alla volta da `Sources.zipBooks`). Sul computer si può trascinare il file sulla finestra.
- `importBooks(items)` importa un file alla volta con l'avanzamento `#imp` (si può fermare).
- Condividi su Android: `share_target` nel manifest fa un POST a `./share` → `receiveShare` in `sw.js` mette i file nella cache `manga-share` → reindirizza a `?shared=1` → `takeShared()`. Su iOS non esiste.
