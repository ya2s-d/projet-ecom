// node refait.js → 20_rendu.png et 28_rendu.png (1620×1620), puis python3 fait_formats.py fait les 3 formats
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1.5 });
  for (const v of (process.argv.slice(2).length ? process.argv.slice(2) : ['20', '28'])) {
    await p.goto('file://' + __dirname + '/refait.html?v=' + v);
    await p.evaluate(async () => { await Promise.all(['500 40px Pop', '600 40px Pop', '700 40px Pop', '700 40px LS'].map(f => document.fonts.load(f))); await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode())); });
    await p.screenshot({ path: __dirname + `/${v}_rendu.png` }); console.log(v, 'ok');
  }
  await b.close();
})();
