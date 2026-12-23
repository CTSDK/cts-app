// v45 Pak i poser med mange poser og poser, der åbnes sammen ("1+2"): 49 poser → 46 knapper i én række, der rulles til siden.
// Simuleret forbindelse (?mock=1), opdigtet sæt 9999. Kør: node tests/poser-mange-e2e.js <url> <mappe> [iphone|ipad|pc]
const { chromium, devices } = require('playwright');
const assert = require('assert'), fs = require('fs'), path = require('path');
const URL = process.argv[2] || 'http://localhost:8765/', UD = process.argv[3] || 'test-output', ENHED = process.argv[4] || 'iphone';
fs.mkdirSync(UD, { recursive: true });
const PROFIL = { iphone: { ...devices['iPhone 13'] }, ipad: { ...devices['iPad (gen 7)'] }, pc: { viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 } }[ENHED];
(async () => {
  const browser = await chromium.launch(), ctx = await browser.newContext(PROFIL), page = await ctx.newPage(), fejl = [];
  page.on('pageerror', e => fejl.push(e.message)); page.on('dialog', d => d.accept());
  const tomUdbakke = async () => { await page.waitForTimeout(1000); await page.waitForFunction(() => Data.poster().length === 0, null, { timeout: 15000 }); };
  const raekke = t => page.locator('#lg-liste .pm-del', { hasText: t });
  const bar = () => page.locator('#lgp-bar button').evaluateAll(b => b.map(x => x.firstChild.textContent + '|' + (x.querySelector('small') || { textContent: '' }).textContent));
  const pose = n => page.locator('#lgp-bar button[aria-label^="' + n + ',"]');
  const SKU = '261222-9999', PLADE = 'Black Plate 1 x 2';
  await page.goto(URL + '?mock=1'); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForSelector('#forbindelse.ok');
  await page.evaluate(async () => { await Api.kald('opretBatch', { dato: '261222', pris: 0, saet: [{ setnr: '9999', vaerdi: 100, ovp: false, kilde: 'BrickLink' }] }); await Data.hentAlt(); });
  await page.evaluate(s => CTS.aabnKlargoering('261222', s), SKU);
  await page.click('#k3-poser'); await page.waitForSelector('#lgp-maade:not([hidden])');
  const spm = await page.textContent('#lgp-spm'); assert.ok(spm.includes('49 poser') && spm.includes('så du pakker 46'), spm);
  await page.click('[data-lgpmaade="loes"]'); await page.click('#lgp-start'); await page.waitForSelector('#lgp-vaelg:not([hidden])');
  let b = await bar();
  assert.strictEqual(b.length, 47, '46 poser + knappen Diverse');
  assert.strictEqual(b[0], '1+2|0 af 8'); assert.strictEqual(b[1], '3|0 af 1'); assert.strictEqual(b[45], '47+48+49|0 af 4');
  // Knapperne fylder kun én række, og siden kan ikke rulle til siden
  assert.ok((await page.locator('#lgp-bar').boundingBox()).height < 90, 'én række');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'ingen vandret rulning af siden');
  for (let i = 0; i < 3; i++) await page.locator('#lg-liste .lg-fuld:not([disabled])').first().click();
  assert.strictEqual((await bar())[0], '1+2|8 af 8 ✓');
  // Pose langt til højre: vælges, bliver synlig, og rulningen bevares, når der lægges dele i
  await pose('Pose 47+48+49').click();
  const synlig = () => page.evaluate(() => { const c = document.getElementById('lgp-bar').getBoundingClientRect(), t = document.querySelector('#lgp-bar .til').getBoundingClientRect(); return t.left >= c.left - 1 && t.right <= c.right + 1; });
  assert.ok(await synlig(), 'valgt pose synlig');
  assert.strictEqual(await raekke(PLADE).locator('.lg-fuld').textContent(), 'Alle 2');
  assert.ok((await raekke(PLADE).textContent()).includes('i pose 47+48+49'), await raekke(PLADE).textContent());
  assert.ok(/Manualen: pose 1\+2: 4 · pose 3: 1 · .*pose 47\+48\+49: 2/.test(await raekke(PLADE).locator('.lgp-fordeling').textContent()));
  await raekke(PLADE).locator('.lg-fuld').click(); assert.ok(await synlig(), 'stadig synlig');
  await page.screenshot({ path: path.join(UD, 'mange-' + ENHED + '-1.png') });
  await page.click('[data-lgpvis="hoved"]');
  assert.ok((await page.textContent('#lgp-hoved')).includes('Pose 47+48+49: 2 af 4'));
  await tomUdbakke();
  // Genindlæs: tallene er der stadig. Bygget: sidste pose først
  await page.reload(); await page.waitForSelector('#forbindelse.ok'); await page.evaluate(s => CTS.aabnKlargoering('261222', s), SKU);
  assert.ok((await page.textContent('#k3-poser-info')).includes('46 poser')); await page.click('#k3-poser'); await page.waitForSelector('#lgp-vaelg:not([hidden])');
  await page.waitForFunction(() => /8 af 8/.test(document.getElementById('lgp-bar').textContent));
  await page.click('#lgp-ret'); await page.click('[data-lgpmaade="bygget"]'); await page.click('#lgp-start'); await page.waitForSelector('#lgp-vaelg:not([hidden])');
  b = await bar(); assert.strictEqual(b[0], '47+48+49|2 af 4'); assert.strictEqual(b[45], '1+2|8 af 8 ✓');
  await tomUdbakke();
  await page.click('#lg-faerdig'); await page.waitForFunction(() => !document.getElementById('lgpf-ok').disabled);
  assert.ok((await page.textContent('#lgpf-poser')).includes('Pose 1+2 – 3 slags · 8 stk.'));
  assert.ok((await page.textContent('#lgpf-tekst')).includes('Packed in 46 bags, numbered 1–49'));
  assert.deepStrictEqual(fejl, []);
  console.log('poser-mange-e2e (' + ENHED + '): alle tests bestået ✓');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
