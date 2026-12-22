# Preparare una traduzione dei balloon

L'app mostra la traduzione da un file `.json` che si aggiunge da ＋ Aggiungi (vedi `docs/kb/lettore.md`).
Questi strumenti servono a prepararlo: trovano i balloon e leggono il testo inglese; la traduzione la
scrive una persona (o Claude) guardando le pagine, così tiene il contesto del capitolo.

Non mettere nel repository i manga, le loro pagine o le traduzioni: restano fuori (sono di altri).

## Passi

1. Pagine in immagini: `pdftoppm -r 72 -jpeg manga.pdf pagine/pg` (nomi `pg-01.jpg`, `pg-02.jpg`, …).
2. In una cartella di lavoro: `npm i tesseract.js @tesseract.js-data/eng playwright`.
3. `NODE_PATH=<cartella>/node_modules node tools/traduzione/trova.js pagine trovati`
   scrive per ogni pagina `pg-NN.json` (riquadri e testo letto) e `pg-NN.jpg` con i riquadri numerati.
4. Scrivi `testi.json` guardando le anteprime:
   ```json
   {"file": "Nome del manga.pdf", "pagine": 52, "titolo": "…",
    "p": {"3": [[[1], "PRIMO BALLOON TRADOTTO"],
                [[30, 31], "BALLOON IN DUE PEZZI"],
                [[0.02, 0.14, 0.10, 0.105], "TITOLO SCRITTO SUL DISEGNO"]]}}
   ```
   Numeri = riquadri trovati (più numeri si uniscono); quattro frazioni `[x, y, larghezza, altezza]` della
   pagina = riquadro messo a mano (un quinto numero facoltativo dà l'altezza delle lettere). I balloon
   non trovati si aggiungono a mano; i suoni scritti nel disegno e i nomi delle tecniche si lasciano.
5. `python3 tools/traduzione/costruisci.py testi.json trovati "Nome del manga.it.json"`

## Formato del file

```json
{"mangareader": "traduzione", "v": 1, "lingua": "it", "titolo": "…",
 "file": "Nome del manga.pdf", "pagine": 52,
 "p": {"3": [{"b": [0.42, 0.07, 0.1, 0.06], "f": 0.0105, "t": "TESTO"}]}}
```

Pagine numerate da 1. `b` = riquadro da coprire e `f` = altezza delle lettere originali, in frazioni della
pagina intera; `t` = testo. L'app abbina il file al volume con lo stesso nome (`file`, o il nome del `.json`
senza `.it`), altrimenti al manga aperto con lo stesso numero di pagine.
