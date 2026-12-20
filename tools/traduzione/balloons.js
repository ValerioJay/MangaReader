'use strict';
// Strumento per preparare le traduzioni (non fa parte dell'app): trova le nuvolette (zone chiare
// chiuse con dentro delle lettere) e ne legge il testo con Tesseract. Lo usa trova.js. Vedi LEGGIMI.md.
const Balloons = (() => {
  const M = 1400;   // lato lungo dell'immagine di lavoro

  function gray(src, sw, sh) {
    const k = Math.min(1, M / Math.max(sw, sh));
    const w = Math.max(1, Math.round(sw * k)), h = Math.max(1, Math.round(sh * k));
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    ctx.drawImage(src, 0, 0, w, h);
    const d = ctx.getImageData(0, 0, w, h).data, g = new Uint8Array(w * h);
    for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (d[j] * 299 + d[j + 1] * 587 + d[j + 2] * 114) / 1000;
    cv.width = cv.height = 0;
    return { g, w, h };
  }

  // componenti connesse (4-vicini) dei pixel con m[i] = 1; restituisce etichette e statistiche
  function label(m, w, h) {
    const lab = new Int32Array(w * h), st = [], stack = new Int32Array(w * h);
    let n = 0;
    for (let s = 0; s < m.length; s++) {
      if (!m[s] || lab[s]) continue;
      n++;
      let sp = 0, area = 0, x0 = w, y0 = h, x1 = 0, y1 = 0;
      stack[sp++] = s; lab[s] = n;
      while (sp) {
        const i = stack[--sp], x = i % w, y = (i / w) | 0;
        area++;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (x > 0 && m[i - 1] && !lab[i - 1]) { lab[i - 1] = n; stack[sp++] = i - 1; }
        if (x < w - 1 && m[i + 1] && !lab[i + 1]) { lab[i + 1] = n; stack[sp++] = i + 1; }
        if (y > 0 && m[i - w] && !lab[i - w]) { lab[i - w] = n; stack[sp++] = i - w; }
        if (y < h - 1 && m[i + w] && !lab[i + w]) { lab[i + w] = n; stack[sp++] = i + w; }
      }
      st[n] = { area, x0, y0, x1, y1 };
    }
    return { lab, st };
  }

  // dentro il riquadro della zona chiara: i "buchi" (pixel non suoi, chiusi dalla zona) sono le
  // lettere. Le raggruppo in pezzi e tengo la zona se ha abbastanza pezzi della misura di una lettera.
  function letters(lab, id, b, w, h) {
    const bw = b.x1 - b.x0 + 1, bh = b.y1 - b.y0 + 1, N = bw * bh;
    const own = new Uint8Array(N);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) own[y * bw + x] = lab[(y + b.y0) * w + x + b.x0] === id ? 1 : 0;
    // fuori = non suoi e collegati al bordo del riquadro
    const outer = new Uint8Array(N), stack = new Int32Array(N); let sp = 0;
    const push = i => { if (!own[i] && !outer[i]) { outer[i] = 1; stack[sp++] = i; } };
    for (let x = 0; x < bw; x++) { push(x); push((bh - 1) * bw + x); }
    for (let y = 0; y < bh; y++) { push(y * bw); push(y * bw + bw - 1); }
    while (sp) {
      const i = stack[--sp], x = i % bw;
      if (x > 0) push(i - 1); if (x < bw - 1) push(i + 1);
      if (i >= bw) push(i - bw); if (i < N - bw) push(i + bw);
    }
    const hole = new Uint8Array(N); let nh = 0;
    for (let i = 0; i < N; i++) if (!own[i] && !outer[i]) { hole[i] = 1; nh++; }
    if (!nh) return null;
    const { st } = label(hole, bw, bh);
    const lh = h * 0.035, ll = Math.max(5, h * 0.004);   // altezza di una lettera: tra ll e lh
    const ls = [];
    let big = 0;
    for (let j = 1; j < st.length; j++) {
      const s = st[j], ch = s.y1 - s.y0 + 1, cw = s.x1 - s.x0 + 1;
      if (ch >= ll && ch <= lh && cw <= lh * 4 && s.area >= 6) ls.push(s);
      else if (s.area > 0.08 * N) big++;
    }
    if (ls.length < 2 || big) return null;
    const fill = nh / (b.area + nh);
    if (fill < 0.004 || fill > 0.5) return null;
    // lettere vicine = stesso blocco di testo (due nuvolette unite hanno due blocchi)
    const hs = ls.map(s => s.y1 - s.y0 + 1).sort((a, c) => a - c), lm = hs[hs.length >> 1];
    const dx = lm * 1.1, dy = lm * 0.9, par = ls.map((_, i) => i);
    const root = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
    for (let i = 0; i < ls.length; i++) for (let j = i + 1; j < ls.length; j++) {
      const a = ls[i], c = ls[j];
      if (a.x0 - dx <= c.x1 && c.x0 - dx <= a.x1 && a.y0 - dy <= c.y1 && c.y0 - dy <= a.y1) par[root(i)] = root(j);
    }
    const gs = new Map();
    ls.forEach((s, i) => {
      const r = root(i); let q = gs.get(r);
      if (!q) gs.set(r, q = { x0: bw, y0: bh, x1: 0, y1: 0, n: 0 });
      q.n++;
      if (s.x0 < q.x0) q.x0 = s.x0; if (s.y0 < q.y0) q.y0 = s.y0; if (s.x1 > q.x1) q.x1 = s.x1; if (s.y1 > q.y1) q.y1 = s.y1;
    });
    const out = [];
    for (const q of gs.values()) {
      if (q.n < 2 && q.x1 - q.x0 < (q.y1 - q.y0) * 1.5) continue;
      out.push({ x0: q.x0 + b.x0, y0: q.y0 + b.y0, x1: q.x1 + b.x0, y1: q.y1 + b.y0, n: q.n, lm });
    }
    return out.length ? out : null;
  }

  // [{r: nuvoletta, t: zona del testo}] in frazioni dell'immagine
  function find(src, sw, sh) {
    const { g, w, h } = gray(src, sw, sh), N = w * h;
    const m = new Uint8Array(N);
    for (let i = 0; i < N; i++) m[i] = g[i] >= 225 ? 1 : 0;   // bianco pieno: il bordo sottile e sfumato della nuvoletta resta un muro
    const { lab, st } = label(m, w, h), out = [];
    for (let id = 1; id < st.length; id++) {
      const b = st[id], bw = b.x1 - b.x0 + 1, bh = b.y1 - b.y0 + 1;
      if (b.area < N * 0.0006 || b.area > N * 0.15) continue;
      if (bw < 12 || bh < 12 || bw > w * 0.9 || bh > h * 0.9) continue;
      if (b.area / (bw * bh) < 0.3) continue;
      const ts = letters(lab, id, b, w, h);
      if (!ts) continue;
      for (const t of ts) out.push({
        r: { x: b.x0 / w, y: b.y0 / h, w: bw / w, h: bh / h },
        t: { x: t.x0 / w, y: t.y0 / h, w: (t.x1 - t.x0 + 1) / w, h: (t.y1 - t.y0 + 1) / h },
        lh: t.lm / h,
      });
    }
    return out;
  }

  // ---------- OCR ----------
  let worker = null;
  function base() { return new URL('/tess/', location.href).href; }
  function loadScript(src) {
    return new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.append(s); });
  }
  async function ocr() {
    if (worker) return worker;
    worker = (async () => {
      if (!self.Tesseract) await loadScript(base() + 'tesseract.min.js');
      const w = await Tesseract.createWorker('eng', 1, {
        workerPath: base() + 'worker.min.js', corePath: base(), langPath: base().replace(/\/$/, ''),
        workerBlobURL: false, cacheMethod: 'none', gzip: true,
      });
      await w.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' });
      return w;
    })();
    worker.catch(() => { worker = null; });
    return worker;
  }

  // ritaglio della zona del testo, ingrandito perché le lettere siano alte circa 40 px
  function crop(src, sw, sh, t) {
    const pad = 0.012 * Math.max(sw, sh);
    const x = Math.max(0, t.x * sw - pad), y = Math.max(0, t.y * sh - pad);
    const w = Math.min(sw - x, t.w * sw + 2 * pad), h = Math.min(sh - y, t.h * sh + 2 * pad);
    const k = Math.min(3, Math.max(1, 1400 / Math.max(sw, sh) * 1.6));
    const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
    const ctx = c.getContext('2d'); ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(src, x, y, w, h, 0, 0, c.width, c.height);
    return c;
  }

  // testo pulito: righe unite, parole spezzate col trattino ricomposte; '' se sembra solo sporco
  function clean(data) {
    const lines = [];
    for (const b of data.blocks || []) for (const p of b.paragraphs) for (const l of p.lines) {
      const ws = l.words.map(x => ({ ...x, text: x.text.replace(/^[|!l1]$/, 'I').replace(/^[|]/, 'I') }))
        .filter(x => x.confidence >= 45 && /[A-Za-z]/.test(x.text));
      if (ws.length) lines.push(ws.map(x => x.text).join(' '));
    }
    let s = lines.join('\n').replace(/-\n(?=[A-Za-z])/g, '').replace(/\s*\n\s*/g, ' ').replace(/[|_~]+/g, ' ').replace(/\s+/g, ' ').trim();
    const letters = (s.match(/[A-Za-z]/g) || []).length;
    if (letters < 2 || letters < s.replace(/\s/g, '').length * 0.6) return '';
    return s;
  }

  // nuvolette della pagina con il testo letto: [{r, t, text}]
  async function read(src, sw, sh, all) {
    const list = find(src, sw, sh), w = await ocr(), out = [];
    for (const b of list) {
      const c = crop(src, sw, sh, b.t);
      const { data } = await w.recognize(c, {}, { blocks: true, text: false });
      c.width = c.height = 0;
      const text = clean(data);
      if (text || all) out.push({ ...b, text });
    }
    return out;
  }

  return { find, read };
})();
