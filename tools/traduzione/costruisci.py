"""Crea il file di traduzione per MangaReader.

Uso: python3 costruisci.py <testi.json> <cartella-di-trova> <uscita.it.json>

testi.json = {"file": "nome del manga.pdf", "pagine": 52, "titolo": "...",
              "p": {"3": [[[1], "TESTO"], [[0.02, 0.14, 0.10, 0.10], "TESTO"], ...]}}
Ogni balloon: numeri dei riquadri trovati da trova.js (si uniscono), oppure un riquadro a mano
[x, y, w, h] in frazioni della pagina (con un quinto numero facoltativo = altezza delle lettere).
Le pagine di trova.js si chiamano pg-01.json, pg-02.json, ... (numero della pagina a due cifre).
"""
import json, sys

src, cand_dir, out_path = sys.argv[1:4]
doc_in = json.load(open(src))
out = {}
for pg, items in sorted(doc_in['p'].items(), key=lambda kv: int(kv[0])):
    res = None
    L = []
    for ref, text in items:
        if all(isinstance(v, int) for v in ref):
            if res is None:
                res = json.load(open(f'{cand_dir}/pg-{int(pg):02d}.json'))
            ts = [res[i]['t'] for i in ref]
            r = res[ref[0]]['r']
            lh = res[ref[0]].get('lh', 0.011)
            x0 = min(t['x'] for t in ts); y0 = min(t['y'] for t in ts)
            x1 = max(t['x'] + t['w'] for t in ts); y1 = max(t['y'] + t['h'] for t in ts)
            px, py = lh * 0.9, lh * 0.6   # un po' di margine, senza uscire dalla nuvoletta
            bx0 = max(x0 - px, r['x']); by0 = max(y0 - py, r['y'])
            bx1 = min(x1 + px, r['x'] + r['w']); by1 = min(y1 + py, r['y'] + r['h'])
            f = lh
        else:
            x, y, w, h = ref[:4]
            bx0, by0, bx1, by1 = x - 0.003, y - 0.003, x + w + 0.003, y + h + 0.003
            f = ref[4] if len(ref) > 4 else 0.011
        L.append({'b': [round(bx0, 4), round(by0, 4), round(bx1 - bx0, 4), round(by1 - by0, 4)],
                  'f': round(f, 4), 't': text})
    out[str(int(pg))] = L
doc = {'mangareader': 'traduzione', 'v': 1, 'lingua': doc_in.get('lingua', 'it'),
       'titolo': doc_in.get('titolo', ''), 'file': doc_in['file'], 'pagine': doc_in['pagine'], 'p': out}
json.dump(doc, open(out_path, 'w'), ensure_ascii=False, separators=(',', ':'))
print(sum(len(v) for v in out.values()), 'balloon')
