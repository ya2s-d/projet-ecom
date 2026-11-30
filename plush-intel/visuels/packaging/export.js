// node export.js -> boite-depliee.png (4 px/mm) + boite-depliee.pdf (vectoriel, échelle 1:1)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 3160, height: 2040 } });
  await p.goto('file://' + __dirname + '/boite-depliee.html');
  await p.evaluate(async () => { await Promise.all(['700 20px LS', '700 20px Pop', '500 20px Mono'].map(f => document.fonts.load(f))); await Promise.all([...document.images].map(i => i.decode && i.decode().catch(() => {}))); });
  await p.pdf({ path: __dirname + '/boite-depliee.pdf', width: '790mm', height: '510mm', printBackground: true, pageRanges: '1' });
  await p.evaluate(() => { const s = document.getElementById('sv'); s.setAttribute('width', 3160); s.setAttribute('height', 2040); });
  await p.waitForTimeout(300);
  await p.screenshot({ path: __dirname + '/boite-depliee.png', clip: { x: 0, y: 0, width: 3160, height: 2040 } });
  await b.close(); console.log('ok');
})();
