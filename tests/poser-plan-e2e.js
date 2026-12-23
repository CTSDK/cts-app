// v44 Pak i poser med posetal fra manualen: løse dele/bygget → kun posens dele → "Alle n" → for mange = advarsel → Hovedliste → Diverse/Monteret → Færdig.
// Simuleret forbindelse (?mock=1). Kør: node tests/poser-plan-e2e.js <url> <mappe> [iphone|ipad|pc]   (server: python3 -m http.server 8765)
const { chromium, devices } = require('playwright');
const assert = require('assert'), fs = require('fs'), path = require('path');
const URL = process.argv[2] || 'http://localhost:8765/', UD = process.argv[3] || 'test-output', ENHED = process.argv[4] || 'iphone';
fs.mkdirSync(UD, { recursive: true });
const PROFIL = { iphone: { ...devices['iPhone 13'] }, ipad: { ...devices['iPad (gen 7)'] }, pc: { viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 } }[ENHED];
(async () => {
  const browser = await chromium.launch(), ctx = await browser.newContext(PROFIL), page = await ctx.newPage(), fejl = [];
  page.on('pageerror', e => fejl.push(e.message)); page.on('dialog', d => d.accept());
  const skud = n => page.screenshot({ path: path.join(UD, 'plan-' + ENHED + '-' + n + '.png'), fullPage: ENHED !== 'pc' });
  const vent = ms => page.waitForTimeout(ms);
  const tomUdbakke = async () => { await vent(1000); for (let i = 0; i < 80; i++) { if ((await page.evaluate(() => Data.poster().length)) === 0) return; await vent(150); } throw new Error('Udbakken blev ikke tom'); };
  const raekke = t => page.locator('#lg-liste .pm-del', { hasText: t });
  const pose = n => page.locator('#lgp-bar button', { hasText: new RegExp('^' + n) }).first();
  const bar = () => page.locator('#lgp-bar button').evaluateAll(b => b.map(x => x.textContent.trim()));
  const numre = () => page.locator('#lg-liste .pm-del .nr').allTextContents();
  const PLADE = 'Black Plate 1 x 2', PIN = 'Black Technic, Pin', SKU = '261221-10262';
  await page.goto(URL + '?mock=1'); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForSelector('#forbindelse.ok');
  await page.evaluate(async () => { await Api.kald('opretBatch', { dato: '261221', pris: 0, saet: [{ setnr: '10262', vaerdi: 100, ovp: false, kilde: 'BrickLink' }] }); await Data.hentAlt(); });
  await page.evaluate(() => CTS.aabnKlargoering('261221', '261221-10262'));
  await page.click('#k3-poser');
  await page.waitForSelector('#lgp-maade:not([hidden])');
  // Opsætning: antal poser kendes; man skal vælge løse dele/bygget
  assert.ok((await page.textContent('#lgp-spm')).includes('4 poser')); assert.ok(await page.isHidden('#lgp-antalrk'));
  await page.click('#lgp-start'); assert.ok(await page.isVisible('#lgp-opsaet'), 'kræver valg');
  await skud('1-opsaetning');
  await page.click('[data-lgpmaade="loes"]'); await page.click('#lgp-start');
  await page.waitForSelector('#lgp-vaelg:not([hidden])');
  assert.deepStrictEqual(await bar(), ['10 af 34', '20 af 16', '30 af 2', '40 af 10', 'Div.0 af 1'], 'løse dele: pose 1 først');
  assert.strictEqual(await pose('1').getAttribute('aria-pressed'), 'true');
  assert.deepStrictEqual((await numre()).sort(), ['2637', '2780', '3023'], 'kun delene til pose 1');
  // "Alle 6" lægger netop posens antal i
  assert.strictEqual(await raekke(PLADE).locator('.lg-fuld').textContent(), 'Alle 6');
  await raekke(PLADE).locator('.lg-fuld').click();
  assert.ok((await raekke(PLADE).textContent()).includes('6 af 6 ✓')); assert.ok((await raekke(PLADE).textContent()).includes('hele sættet: 6 af 26'));
  assert.ok((await page.locator('#lg-liste .pm-del').last().textContent()).includes(PLADE), 'færdig del nederst');
  // For mange: advarsel, men tilladt
  await raekke(PLADE).locator('button[aria-label="En mere i posen"]').click();
  assert.ok((await page.textContent('#toast')).includes('Manualen siger 6')); assert.ok((await raekke(PLADE).textContent()).includes('1 for mange efter manualen'));
  await raekke(PLADE).locator('button[aria-label="En mindre i posen"]').click();
  // Resten af pose 1 → ✓ på posen
  await raekke(PIN).locator('.lg-fuld').click(); await raekke('Link 1 x 16').locator('.lg-fuld').click();
  assert.strictEqual((await bar())[0], '134 af 34 ✓');
  await skud('2-pose1-faerdig');
  // Søgning finder også dele, der hører til andre poser
  await page.fill('#lg-q', '15413'); assert.deepStrictEqual(await numre(), ['15413']); assert.ok((await raekke('Tire').textContent()).includes('pose 4: 4'));
  assert.ok(await raekke('Tire').locator('.lg-fuld').isDisabled()); await page.click('#lg-ryd');
  // Hovedlisten tæller med af sig selv
  await page.click('[data-lgpvis="hoved"]');
  assert.ok((await page.textContent('#lgp-hoved')).includes('Hele sættet: 34 af 64 dele talt')); assert.ok((await page.textContent('#lgp-hoved')).includes('Pose 1: 34 af 34 ✓'));
  assert.strictEqual((await numre()).length, 6); assert.ok((await raekke(PLADE).textContent()).includes('6 af 26')); assert.ok((await raekke(PLADE).textContent()).includes('Pose 2: 0 af 13'));
  await skud('3-hovedliste');
  await page.click('[data-lgfilter="afkrydset"]'); assert.deepStrictEqual(await numre(), ['2637']); await page.click('[data-lgfilter="alle"]');
  await tomUdbakke();
  let m = await page.evaluate(() => JSON.parse(localStorage.getItem('cts.mock')));
  assert.strictEqual(m.lg.dele.find(d => d.nr === '3023').fundet, 6, 'arkets Fundet = summen'); assert.deepStrictEqual(m.lg.ops[SKU], { antal: 4, diverse: true, loes: true });
  // Pose 2-4 fyldes, Diverse: klodsadskiller + mærkatark; én plade mangler i pose 2
  await page.click('[data-lgpvis="poser"]');
  for (const p of ['2', '3', '4', 'Div']) {
    await pose(p).click();
    for (let i = 0; i < 9; i++) { const k = page.locator('#lg-liste .lg-fuld:not([disabled])'); if (!(await k.count())) break; await k.first().click(); }
  }
  assert.deepStrictEqual((await numre()).sort(), ['10262stk01', '96874']);
  await raekke('Sticker Sheet').locator('.lg-mont').click();
  assert.ok((await bar()).every(t => t.includes('✓')));
  await pose('2').click(); await raekke(PLADE).locator('button[aria-label="En mindre i posen"]').click();
  await tomUdbakke();
  // Skift til bygget: sidste pose først, optællingen røres ikke
  await page.click('#lgp-ret'); await page.click('[data-lgpmaade="bygget"]'); await page.click('#lgp-start'); await page.waitForSelector('#lgp-vaelg:not([hidden])');
  assert.deepStrictEqual(await bar(), ['410 af 10 ✓', '32 af 2 ✓', '215 af 16', '134 af 34 ✓', 'Div.1 af 1 ✓']);
  await tomUdbakke(); assert.strictEqual((await bar())[0], '410 af 10 ✓');
  // Genindlæs: alt er der stadig
  await page.reload(); await page.waitForSelector('#forbindelse.ok'); await page.evaluate(() => CTS.aabnKlargoering('261221', '261221-10262')); await page.click('#k3-poser'); await page.waitForSelector('#lgp-vaelg:not([hidden])');
  await page.waitForFunction(() => /410 af 10/.test(document.getElementById('lgp-bar').textContent));
  // Færdig
  await page.click('#lg-faerdig'); await page.waitForFunction(() => !document.getElementById('lgpf-ok').disabled);
  assert.ok((await page.textContent('#lgpf-ikke')).includes('1 ×3023')); await page.click('#lgpf-ok'); await tomUdbakke();
  m = await page.evaluate(() => JSON.parse(localStorage.getItem('cts.mock'))); const r = m.ind.find(x => x.sku === SKU);
  assert.strictEqual(r.sorteret, true); assert.strictEqual(r.komplet, false); assert.ok(r.noter.includes('Missing: 1 x ' + PLADE + ' (3023)'));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'ingen vandret rulning');
  assert.deepStrictEqual(fejl, []);
  console.log('poser-plan-e2e (' + ENHED + '): alle tests bestået ✓');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
