# MangaReader

PWA statica per leggere manga (PDF, CBZ, CBR, CB7), senza build. Prima di modificare il codice leggi [docs/kb/README.md](docs/kb/README.md).

Regole veloci:
- A ogni rilascio aumenta `VERSION` in `sw.js` e `APP_VERSION` in `js/app.js`.
- Ogni frase nuova dell'interfaccia passa da `T()` e va tradotta in tutte le lingue di `js/i18n-data.js`.
- Prova su telefono, tablet e computer; rispetta [docs/kb/scelte-di-prodotto.md](docs/kb/scelte-di-prodotto.md).
- Aggiorna `docs/kb/` quando cambi qualcosa di importante.
