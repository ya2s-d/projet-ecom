// node refait916.js → 20_9x16.jpg et 28_9x16.jpg (1620×2880), sans IA
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1.5 });
  for (const v of ['20', '28']) {
    await p.goto('file://' + __dirname + '/refait916.html?v=' + v);
    await p.evaluate(async () => { await Promise.all(['500 40px Pop', '600 40px Pop', '700 40px Pop', '700 40px LS'].map(f => document.fonts.load(f))); await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode())); });
    await p.screenshot({ path: __dirname + `/${v}_9x16.jpg`, type: 'jpeg', quality: 95 }); console.log(v, 'ok');
  }
  await b.close();
})();
