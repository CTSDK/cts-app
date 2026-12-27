// Sortér dele v47: figurens dele ligger bag figuren og åbnes med et klik.
// Simuleret forbindelse (?mock=1). Kør: node tests/lgs-figur-e2e.js <url> <mappe>   (server: python3 -m http.server 8765)
const { chromium, devices } = require('playwright');
const assert = require('assert'), fs = require('fs'), path = require('path');
const URL = process.argv[2] || 'http://localhost:8765/', UD = process.argv[3] || 'test-output';
fs.mkdirSync(UD, { recursive: true });
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  const page = await ctx.newPage();
  const fejl = [], dialoger = []; let svarJa = true;
  page.on('pageerror', e => fejl.push(e.message));
  page.on('dialog', d => { dialoger.push(d.message()); svarJa ? d.accept() : d.dismiss(); });
  const skud = n => page.screenshot({ path: path.join(UD, 'lgs-figur-' + n + '.png'), fullPage: true });
  const vent = ms => page.waitForTimeout(ms);
  const tom = async () => { await vent(1000); for (let i = 0; i < 60; i++) { if ((await page.evaluate(() => Data.poster().length)) === 0) return; await vent(150); } throw new Error('Udbakken blev ikke tom'); };
  const navne = () => page.locator('#lg-liste .pm-del .navn').allTextContents();
  const r = t => page.locator('#lg-liste .pm-del', { has: page.locator('.navn', { hasText: t }) });
  const del = async t => (await page.evaluate(() => JSON.parse(localStorage.getItem('cts.mock')))).lg.dele.find(d => d.del === t);
  const fold = t => r(t).locator('.lg-fold');
  const foldTekst = async t => (await fold(t).locator('span').textContent()).trim();
  const PIL = 'Helicopter Pilot', HJ = 'White Helmet, Standard (cty0858)', HO = 'Yellow Minifig Head Hero / Pit Crew (cty0858)', BEN = 'Medium Blue Hips and Legs (cty0858)';

  await page.goto(URL + '?mock=1'); await page.evaluate(() => { localStorage.clear(); localStorage.setItem('cts.lgHop', '0'); }); await page.reload();
  await page.waitForSelector('#forbindelse.ok');
  await page.evaluate(async () => {
    await Api.kald('opretBatch', { dato: '261110', pris: 100, saet: [{ setnr: '60179', vaerdi: 14, ovp: false, kilde: 'BrickLink' }] });
    await Data.hentAlt();
  });
  await page.evaluate(() => CTS.aabnKlargoering('261110', '261110-60179'));
  await page.click('#k3-sorter'); await page.waitForSelector('#lg-liste .pm-del');

  // Lukket: kun figuren; rækkefølgen ellers som listen. Alle dele tæller stadig med.
  assert.deepStrictEqual(await navne(), ['Blue Plate 1 x 4', PIL, 'Skier', 'Black Technic, Pin with Short Friction Ridges (Extra)', 'Yellow Tail Shuttle - Set 60179 (Counterpart)']);
  assert.strictEqual((await page.textContent('#lg-status')).trim(), '0 af 10 afkrydset');
  assert.strictEqual(await foldTekst(PIL), 'Vis dele (3) · 0 fundet');
  assert.strictEqual(await page.locator('.lg-fold').count(), 2);
  await skud('1-lukket');
  // Åbn og luk
  await fold(PIL).click();
  assert.deepStrictEqual((await navne()).slice(1, 6), [PIL, BEN, HJ, HO, 'Skier']);
  assert.strictEqual(await foldTekst(PIL), 'Skjul dele (3) · 0 fundet');
  assert.strictEqual(await page.locator('.lg-figdel').count(), 3);
  await fold(PIL).click(); assert.strictEqual((await navne()).length, 5);

  // Søgning på delen finder den, selv om figuren er lukket; søgning på figurens nummer giver figuren
  await page.fill('#lg-q', 'helmet');
  assert.deepStrictEqual(await navne(), [HJ, 'White Helmet, Sports (cty0857)']);
  await page.fill('#lg-q', 'cty0858'); assert.deepStrictEqual(await navne(), [PIL]);
  assert.ok(/1 træf/.test(await page.textContent('#lg-status')));
  await fold(PIL).click(); assert.strictEqual((await navne()).length, 4); await fold(PIL).click();
  await page.fill('#lg-q', '');
  await page.selectOption('#lg-farve', 'White'); assert.deepStrictEqual(await navne(), [HJ, 'White Helmet, Sports (cty0857)']);
  await page.selectOption('#lg-farve', '');

  // Automatisk ✓ på figuren, når alle dele er fundet med ✓ – og væk igen, hvis en del fortrydes
  await fold(PIL).click();
  await r(BEN).locator('.lg-fuld').click(); await r(HJ).locator('.lg-fuld').click();
  assert.strictEqual(await foldTekst(PIL), 'Skjul dele (3) · 2 fundet');
  await skud('2-aaben');
  await tom(); assert.strictEqual((await del(PIL)).ok, false);
  await r(HO).locator('.lg-fuld').click(); await tom();
  assert.deepStrictEqual([(await del(PIL)).ok, (await del(PIL)).fundet], [true, 1]);
  await r(HO).locator('.pm-chk').click(); await tom();
  assert.deepStrictEqual([(await del(PIL)).ok, (await del(PIL)).fundet], [false, null]);

  // Hovedet mangler: kun delen står under Missing, også når figuren er sat til 0
  await r(HO).locator('.pm-taeller button').first().click();
  await r(HO).locator('.pm-chk').click(); await tom();
  assert.strictEqual((await del(PIL)).ok, false, 'ingen automatik ved mangel');
  assert.strictEqual(await foldTekst(PIL), 'Skjul dele (3) · 2 fundet · 1 mangler');
  await skud('3-mangler');
  await r(PIL).locator('.pm-taeller button').first().click();
  await r(PIL).locator('.pm-chk').click(); await tom();
  assert.deepStrictEqual([(await del(PIL)).ok, (await del(PIL)).fundet], [true, null]);

  // "Alle" på en figur sætter alle dens dele
  await r('Skier').locator('.lg-fuld').click(); await tom();
  for (const t of ['Skier', 'Lime Hips and Legs (cty0857)', 'White Helmet, Sports (cty0857)']) assert.deepStrictEqual([(await del(t)).ok, (await del(t)).fundet], [true, 1], t);
  // "Alle" når en del er talt som manglende: spørger først
  svarJa = false; await r(PIL).locator('.lg-fuld').click(); await tom();
  assert.ok(/En af figurens dele er krydset af som manglende/.test(dialoger[0])); assert.strictEqual((await del(HO)).fundet, 0);
  svarJa = true;
  // Figur med ✓, dele uden ✓ ændrer ikke figuren, når første del krydses af
  await page.click('#lg-alle'); await tom();
  await page.click('#lg-faerdig');
  await page.waitForFunction(() => /Missing/.test(document.getElementById('lgf-tekst').textContent));
  assert.strictEqual(await page.textContent('#lgf-tekst'), 'Missing: 1 x ' + HO + ' (3626pb0641)');
  assert.deepStrictEqual(fejl, []);
  console.log('lgs-figur-e2e: alle tests bestået ✓');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
