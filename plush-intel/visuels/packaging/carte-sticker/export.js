// node export.js -> apercu-1-boite.png, apercu-2-carte-sticker.png (aperçus)
//                  + carte-105x74-impression.pdf (recto + verso, 111 x 80 mm avec 3 mm de fond perdu) + carte-recto/verso-300dpi.png
// Lancer d'abord : python3 fait_sticker.py (sticker et photo de la boîte)
const { chromium } = require('playwright');
const path = require('path'); const D = __dirname; const url = 'file://' + path.join(D, 'maquette.html');
const ready = p => p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
(async () => {
  const b = await chromium.launch();
  let p = await b.newPage({ viewport: { width: 1000, height: 1000 }, deviceScaleFactor: 2 });
  await p.goto(url); await ready(p);
  await (await p.$('#img1')).screenshot({ path: path.join(D, 'apercu-1-boite.png') });
  await (await p.$('#img2')).screenshot({ path: path.join(D, 'apercu-2-carte-sticker.png') });
  p = await b.newPage({ viewport: { width: 600, height: 400 }, deviceScaleFactor: 300 / 96 });
  await p.goto(url + '#print'); await ready(p);
  await p.pdf({ path: path.join(D, 'carte-105x74-impression.pdf'), preferCSSPageSize: true, printBackground: true });
  const s = await p.$$('.sheet');
  await s[0].screenshot({ path: path.join(D, 'carte-recto-300dpi.png') });
  await s[1].screenshot({ path: path.join(D, 'carte-verso-300dpi.png') });
  await b.close(); console.log('ok');
})();
