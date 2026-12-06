// Nyt sæt (v38): menubjælken "Nyt sæt" → "Tilføj sæt til et køb" → vælg køb (250000 nederst) → klargøring med Tilføj sæt åben.
// Simuleret forbindelse (?mock=1). Kør: node tests/nytsaet-e2e.js <url> <mappe>   (server: python3 -m http.server 8765)
const { chromium, devices } = require('playwright');
const assert = require('assert'), fs = require('fs'), path = require('path');
const URL = process.argv[2] || 'http://localhost:8765/';
const UD = process.argv[3] || 'test-output';
fs.mkdirSync(UD, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  const page = await ctx.newPage();
  const fejl = [];
  page.on('pageerror', e => fejl.push(e.message));
  page.on('dialog', d => d.accept());
  const skud = async n => page.screenshot({ path: path.join(UD, 'nytsaet-' + n + '.png') });

  await page.goto(URL + '?mock=1');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('#forbindelse.ok');
  // Læg et eget sæt (250000) i testdata, så valget findes
  await page.evaluate(() => {
    const r = (dato, setnr, v) => ({ dato, setnr, vaerdi: v, ovp: true, kilde: v ? 'BrickLink' : '', sorteret: false, fotos: false, klar: false, stand: '', platform: '', noter: '', vejledning: false, komplet: false });
    localStorage.setItem('cts.mock', JSON.stringify({ log: [{ dato: '261118', pris: 600 }, { dato: '261028', pris: 300 }, { dato: '250000', pris: 0 }],
      ind: [r('261118', '6086', 275), r('261028', '10271', 90), r('250000', '41711', 0)], fotos: {}, salg: [] }));
  });
  await page.evaluate(() => Data.hentAlt());
  await page.waitForTimeout(800);
  await page.evaluate(() => CTS.gaa('forside'));

  assert.strictEqual((await page.textContent('#fb-koeb')).trim(), 'Nyt sæt');
  await page.click('#fb-koeb');
  await page.waitForSelector('#koebvalg:not([hidden])');
  assert.strictEqual((await page.textContent('#koebvalg-titel')).trim(), 'Nyt sæt');
  await skud('1-valg');
  await page.click('#koebvalg-tilfoej');
  await page.waitForSelector('#koebvalg-koeb:not([hidden])');
  const valg = await page.$$eval('#kv-dato option', o => o.map(x => x.value));
  assert.ok(valg.length >= 2, 'mindst to køb');
  assert.strictEqual(valg[valg.length - 1], '250000', '250000 står nederst');
  assert.ok(valg[0] >= valg[1] || valg[1] === '250000', 'nyeste øverst');
  await page.selectOption('#kv-dato', '250000');
  await skud('2-vaelg-koeb');
  await page.click('#kv-videre');
  await page.waitForSelector('#v-koeb3:not([hidden])');
  await page.waitForSelector('#k3-ny:not([hidden])');
  assert.ok(/Eget LEGO \(250000\)/.test(await page.textContent('#k3-koeb')));
  assert.ok(await page.isHidden('#ny-vaerdi-raekke'), 'ingen værdi for 250000');
  await page.fill('#ny-setnr', '10295');
  await page.dispatchEvent('#ny-setnr', 'input');
  await skud('3-tilfoej');
  await page.click('#ny-gem');
  await page.waitForSelector('#k3-ny', { state: 'hidden' });
  const sku = (await page.textContent('#k3-sku')).trim();
  assert.ok(/^250000-10295/.test(sku), 'ny SKU: ' + sku);
  await skud('4-klargoer');

  // v39: søg i købet – ét træf vælges med det samme
  await page.evaluate(() => CTS.aabnKlargoering('250000', '250000-41711'));
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('cts.mock'));
    for (let i = 0; i < 14; i++) s.ind.push(Object.assign({}, s.ind.find(r => r.dato === '250000'), { setnr: String(7000 + i) }));
    localStorage.setItem('cts.mock', JSON.stringify(s));
  });
  await page.evaluate(() => Data.hentAlt()); await page.waitForTimeout(800);
  await page.evaluate(() => CTS.aabnKlargoering('250000', '250000-41711'));
  await page.waitForSelector('#k3-find-boks:not([hidden])');
  await page.fill('#k3-find', '10295');
  await page.waitForFunction(() => document.getElementById('k3-sku').textContent.trim().startsWith('250000-10295'));
  await skud('5-soeg');
  // Annullér lukker vinduet; næste åbning viser ikke købsvalget
  await page.click('#fb-koeb');
  assert.ok(await page.isHidden('#koebvalg-koeb'));
  await page.click('#koebvalg-luk');
  assert.ok(await page.isHidden('#koebvalg'));

  assert.deepStrictEqual(fejl, []);
  console.log('nytsaet-e2e: OK (' + sku + ')');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
