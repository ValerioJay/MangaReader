// Trova i balloon e legge il testo inglese di ogni pagina, per preparare una traduzione.
// Uso: node trova.js <cartella-con-le-pagine.jpg> <cartella-di-uscita>
// Serve: npm i tesseract.js @tesseract.js-data/eng playwright (in una cartella qualsiasi, con NODE_PATH).
// Per ogni pagina scrive <nome>.json = [{r: nuvoletta, t: zona del testo, lh: altezza lettere, text}]
// (frazioni della pagina) e <nome>.jpg con i riquadri numerati, da guardare mentre si traduce.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const [, , dirIn, dirOut] = process.argv;
if (!dirIn || !dirOut) { console.log('uso: node trova.js <pagine> <uscita>'); process.exit(1); }
fs.mkdirSync(dirOut, { recursive: true });
const tjs = path.dirname(require.resolve('tesseract.js/package.json'));
const core = path.dirname(require.resolve('tesseract.js-core/package.json'));
const eng = path.join(path.dirname(require.resolve('@tesseract.js-data/eng/package.json')), '4.0.0_best_int');
const map = {
  '/tess/tesseract.min.js': path.join(tjs, 'dist/tesseract.min.js'),
  '/tess/worker.min.js': path.join(tjs, 'dist/worker.min.js'),
  '/tess/eng.traineddata.gz': path.join(eng, 'eng.traineddata.gz'),
  '/balloons.js': path.join(__dirname, 'balloons.js'),
};
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  let f = map[u] || (u.startsWith('/tess/tesseract-core') ? path.join(core, path.basename(u)) : null);
  if (u.startsWith('/pag/')) f = path.join(dirIn, path.basename(u));
  if (u === '/') { r.end('<!doctype html><script src="/balloons.js"></script>'); return; }
  if (!f || !fs.existsSync(f)) { r.statusCode = 404; r.end(); return; }
  r.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream');
  fs.createReadStream(f).pipe(r);
}).listen(0, async () => {
  const port = server.address().port, b = await chromium.launch(), p = await b.newPage();
  await p.goto(`http://localhost:${port}/`);
  const files = fs.readdirSync(dirIn).filter(n => /\.(jpe?g|png|webp)$/i.test(n)).sort();
  for (const n of files) {
    const res = await p.evaluate(async src => {
      const im = new Image(); im.src = src; await im.decode();
      return Balloons.read(im, im.naturalWidth, im.naturalHeight, true);
    }, `/pag/${encodeURIComponent(n)}`);
    const stem = n.replace(/\.[^.]+$/, '');
    fs.writeFileSync(path.join(dirOut, stem + '.json'), JSON.stringify(res));
    // anteprima con i riquadri numerati (rossi = testo letto, verdi = vuoti)
    const buf = await p.evaluate(async ([src, res]) => {
      const im = new Image(); im.src = src; await im.decode();
      const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
      const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.lineWidth = 3; x.font = 'bold 22px sans-serif';
      res.forEach((o, i) => {
        x.strokeStyle = x.fillStyle = o.text ? '#e00' : '#0a0';
        x.strokeRect(o.t.x * c.width, o.t.y * c.height, o.t.w * c.width, o.t.h * c.height);
        x.fillText(i, o.t.x * c.width - 4, o.t.y * c.height - 6);
      });
      return c.toDataURL('image/jpeg', 0.8);
    }, [`/pag/${encodeURIComponent(n)}`, res]);
    fs.writeFileSync(path.join(dirOut, stem + '.jpg'), Buffer.from(buf.split(',')[1], 'base64'));
    console.log(n, res.filter(o => o.text).length, 'balloon con testo');
  }
  await b.close(); server.close();
});
