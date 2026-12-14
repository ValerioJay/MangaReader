# Lingue e impostazioni

## Traduzioni
- `js/i18n.js`: `LANGS` (it, en, es, fr, de, pt, ja, zh, ko, ru). `T('frase italiana', {vars})` restituisce la traduzione: la frase italiana è la chiave. `translateDom(root)` traduce i nodi di testo e gli attributi `title`, `aria-label`, `placeholder`, `data-empty`, `data-pull`; gli elementi con `[data-t]` usano la chiave come `innerHTML`.
- `js/i18n-data.js`: `I18N_DATA['frase italiana'] = [en, es, fr, de, pt, ja, zh, ko, ru]`.
- Lingua predefinita: la prima di `navigator.languages` disponibile, altrimenti inglese. La scelta in Impostazioni → Lingua va in `mr.lang`; cambiandola la pagina si ricarica (dopo la chiusura del libro se stai leggendo).
- **Regola**: ogni nuova frase dell'interfaccia passa da `T()` (o dal DOM tradotto da `translateDom`) e va aggiunta in `i18n-data.js` in tutte e 9 le lingue, mantenendo i segnaposto come `{n}`.

## Impostazioni
- Preset in `js/presets.js`: telefono (una pagina, sfoglia veloce, tocco a terzi, sfondo nero, ritaglio margini), tablet (auto, scuro, qualità alta), computer (doppia pagina, clic a metà, interfaccia compatta), e-reader (niente animazioni, tema chiaro). Globali: `rtl`, `cover`, `keep` tutti attivi.
- Finestra `#dlg` (`openSettings`, `fillDialog`): scelta del dispositivo `#devices` al primo avvio e opzioni `#settings`; le opzioni cambiate sono segnate con • e si annullano con `#btnReset`. `setOpt(k, v)` scrive l'opzione globale o il ritocco del dispositivo; `setDevice(dev)` cambia dispositivo.
- Temi: auto, dark, black, day, light (= e-ink, piatto). Variabili CSS `--card`, `--grad`, `--glow`, `--shadow`.
- In Impostazioni ci sono anche Guida ai gesti (`#btnGuide`; la guida `#guide` usa la classe `.gp`, non `.pg` che è la pagina del lettore), Installa l'app (`#instRow`), Lingua e la versione (`.appver`).

## Home
- Intestazione fissa `#homeHead` (logo, titolo, ＋ Aggiungi), stato vuoto `#welcome`; la barra del lettore `#bar` è nascosta sulla home.
- Invito a installare `#install` in cima alla home: istruzioni per iPhone/iPad, pulsante «Installa» su Android (`beforeinstallprompt`), altrimenti il menu ⋮. Nascosto se l'app è già installata.
