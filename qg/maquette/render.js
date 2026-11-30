// node render.js -> PNG de la maquette (1440x960, x2)
const { chromium } = require('playwright');
const shots = [['01-aujourdhui-clair', 'today', 'light'], ['02-aujourdhui-sombre', 'today', 'dark'], ['03-horaire', 'horaire', 'light'], ['04-stats-sombre', 'stats', 'dark'], ['05-mobile', 'mobile', 'light'], ['06-ecole', 'ecole', 'light'], ['07-ecole-mobile', 'ecolem', 'light']];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 2 });
  for (const [name, s, t] of (process.argv[2] ? shots.filter(x => x[0].includes(process.argv[2])) : shots)) {
    await p.goto(`file://${__dirname}/maquette.html?s=${s}&t=${t}`);
    await p.evaluate(async () => { await Promise.all(['600 20px Manrope', '700 20px LS', '500 20px Mono'].map(f => document.fonts.load(f))); });
    await p.waitForTimeout(150); await p.screenshot({ path: `${__dirname}/${name}.png` }); console.log('ok', name);
  }
  await b.close();
})();
