# Lettore, vignette e gesti

## Apertura e disegno
- `openFile` → `openSource(id, name, make, keep)` → `Sources.open(file)` restituisce le dimensioni delle pagine e una funzione che le disegna. PDF con pdf.js; CBZ con un lettore zip interno (`DecompressionStream`); CBR/CB7 con `vendor/libarchive` (caricato solo quando serve).
- `buildSpreads()` abbina le pagine: doppia pagina con `mode: 'double'`, oppure con `'auto'` quando lo schermo è orizzontale (`wantDouble`). Senso di lettura (`rtl`) e copertina da sola (`cover`) sono opzioni globali. `rebuildKeeping()` mantiene la posizione quando cambia l'impaginazione.
- `renderPage(p)` disegna; `ensureAround()` prepara le pagine vicine. Ritaglio dei margini con `Pix.cropBox` (opzione `crop`, per dispositivo).
- Effetti: `flipDouble`, `flipSingle`, `slide`; velocità `SPEED` (`fast` 0.6, `normal` 1, `slow` 1.5); `none` per e-ink; rispetta `prefers-reduced-motion`.
- La posizione si salva in `mr.pos.<id>` a ogni `show()`.
- Fine del volume: `#endCard` propone il volume successivo della stessa serie (`openNext()`).
- Miniature `#thumbs` (tasto T), segnalibri e note `#bmDlg` (tasto B, pagina o vignetta), filtri `#filterPop` (tasto N: luminosità, luce calda `#warm`, colori invertiti; globali).

## Zoom e vignette
- Zoom normale `Z = {s, x, y}`: doppio tocco e due dita fanno solo lo zoom normale.
- Modalità vignette `PM = {on, list: [{p, r}], i}`: pulsante ▣ `#btnPanels` o tasto V; poi lati, swipe e frecce passano da una vignetta all'altra. Zoom al 90% dello spazio, massimo 4×; ogni vignetta si vede intera.
- `Pix.panels(src, sw, sh, rtl)` in `js/sources.js`: toglie le bande uniformi dei PDF, trova lo sfondo (bianco o nero) riempiendolo dai bordi, taglia ricorsivamente lungo linee dritte e oblique, divide in due le immagini larghe (prima la destra se `rtl`), riunisce i pezzetti orfani alla vignetta vicina. Deve funzionare anche ad alta risoluzione (~2200 px).
- Per provarlo: con Playwright si carica `js/sources.js`, si esegue `Pix.panels` su pagine PNG (es. da `pdftoppm`) e si disegnano i riquadri con PIL.

## Traduzione dei balloon (v13)
- Sezione `traduzione dei balloon` in `js/app.js`. Il file `.json` (formato in `tools/traduzione/LEGGIMI.md`) si aggiunge da ＋ Aggiungi: `openMany` separa i `.json` e chiama `importTr`, che lo abbina al volume con lo stesso nome (campo `file` o nome del `.json` senza `.it`), altrimenti al manga aperto con le stesse pagine. Si salva nel record della libreria (`tr`) o in `mr.tr.<id>`.
- `makeView` aggiunge sopra ogni immagine uno strato `.trl` (stessa posizione `full`/`l`/`r`); `fitTr` mette `.trp` dove `object-fit: contain` disegna la pagina e posiziona i riquadri `.trb` tenendo conto del ritaglio dei margini; `layout()` lo richiama. Carattere in unità `cqh` (contenitore `.trp`), quindi segue zoom e dimensioni; `shrinkTr` lo rimpicciolisce una volta sola per balloon finché il testo ci sta (parole intere, poi a capo dentro la parola come ultima risorsa).
- Pulsante `#btnTr` (文A) in basso a sinistra, visibile solo se il volume ha una traduzione; tasto I; stato in `mr.trOn`.
- Le traduzioni le prepara Claude nella chat del progetto (scelta dell'utente: niente chiavi API né servizi a pagamento nell'app).

## Comandi
- Eventi pointer sullo `#stage`: zone di tocco (`thirds`: lati sfogliano, centro mostra/nasconde le barre; `halves` sul computer), swipe per sfogliare, swipe in basso per chiudere, zoom con due dita. La rotellina sfoglia.
- Tasti: frecce, spazio, PagSu/PagGiù, Home/Fine per muoversi; V vignette, I traduzione, T miniature, B segnalibri, N filtri, H barre, L chiudi, D senso di lettura, P pagina singola/doppia, C copertina, F schermo intero, S impostazioni, O apri file, Esc.
- Fuori dal lettore lo zoom del browser è bloccato: `touch-action: pan-x pan-y`, `user-scalable=no`, `preventDefault` su `gesturestart` e sul `touchmove` a più dita fuori da `inReader()`; campi di testo a 16 px per evitare lo zoom automatico di iOS.
- Schermo sempre acceso (opzione `wake`), schermo intero, barre nascoste (`hideBars`).
