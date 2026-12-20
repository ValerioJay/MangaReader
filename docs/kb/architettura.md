# Architettura e mappa dei file

PWA statica: niente build, niente npm, niente framework. Variabili globali, `'use strict'`, commenti in italiano; le frasi italiane dell'interfaccia fanno anche da chiavi di traduzione.

## File
- `index.html`: tutto il DOM (home, lettore, finestre di dialogo) e lo sprite delle icone SVG (`<use href="#i-…">`). Script caricati con `defer` in quest'ordine: `vendor/pdf.min.js`, `js/i18n-data.js`, `js/i18n.js`, `js/presets.js`, `js/sources.js`, `js/library.js`, `js/app.js`.
- `js/app.js` (~1800 righe): tutta l'interfaccia. Sezioni segnate con `// ---------- nome ----------` (cercale con grep):
  impostazioni (`cfg`, stato `S`) · apertura · abbinamento pagine · disegno · effetti di cambio pagina · zoom · vignette (`PM`) · tocchi, clic, rotellina e tastiera · barre, schermo intero, schermo acceso · home e libreria · cartelle · trascinamento · fine del volume · miniature · finestra impostazioni · pulsanti · importazione in massa · opzioni (pressione lunga) · guida ai gesti · invito a installare · niente zoom del browser · avvio · segnalibri · filtri di lettura. `APP_VERSION` è verso la riga 1460.
- `js/sources.js`: `Sources` (`open`, `openMerged`, `kindOf`, `isBookName`, `imageSize`, `zipBooks`) e `Pix` (`cropBox`, `panels`) per l'analisi delle immagini.
- `js/library.js`: `Library` (IndexedDB) e `Series` (`parse`, `group`, `cmp`).
- `js/presets.js`: `GLOBAL_DEFAULTS`, `PRESETS` (phone, tablet, desktop, eink), `detectDevice()`.
- `js/i18n.js`, `js/i18n-data.js`: vedi [lingue-impostazioni.md](lingue-impostazioni.md).
- `css/app.css`, `sw.js` (service worker), `manifest.webmanifest` (con `share_target`), `icons/`, `vendor/` (pdf.js 3.11.174, libarchive.js 2.0.2 in WASM), `.nojekyll`.
- `tools/traduzione/`: strumenti per preparare i file di traduzione dei balloon (non fanno parte dell'app), vedi il loro `LEGGIMI.md`.

## Stato principale (`js/app.js`)
- `cfg = {device, global, over[device]}` salvato in `mr.cfg`. `effective()` = opzioni del preset + ritocchi del dispositivo + opzioni globali.
- `S` = stato del lettore (`src`, `id`, `sizes`, `spreads`, `cur`, `dbl`, `opt`, `crop`, `panels`).
- Le pagine disegnate sono URL di oggetti nella `Map` `cache`; la risoluzione massima dipende da `QMAX` (`low` 1400, `medium` 2200, `high` 3200 px).

## Chiavi di localStorage
| Chiave | Contenuto |
|---|---|
| `mr.cfg` | impostazioni |
| `mr.pos.<id>` | pagina a cui sei arrivato |
| `mr.bm.<id>` | segnalibri e note del volume |
| `mr.filt` | filtri di lettura |
| `mr.sort` | ordinamento della libreria |
| `mr.guide` | guida ai gesti già vista |
| `mr.inst` | invito a installare (`never`, `installed` o data del rinvio) |
| `mr.lang` | lingua scelta |
| `mr.trOn` | traduzione dei balloon visibile (`1`) o testo originale (`0`) |
| `mr.tr.<id>` | traduzione di un volume che non è nella libreria (di solito sta nel campo `tr` del record IndexedDB) |
