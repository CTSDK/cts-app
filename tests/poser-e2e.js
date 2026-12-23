// v43 Pak i poser: Klargør → "Pak i poser" → antal poser → læg dele i poser baglæns → Monteret → Diverse → Vis pose → Færdig → Indkøb.
// Simuleret forbindelse (?mock=1). Kør: node tests/poser-e2e.js <url> <mappe> [iphone|ipad|pc]   (server: python3 -m http.server 8765)
const { chromium, devices } = require('playwright');
const assert = require('assert'), fs = require('fs'), path = require('path');
const URL = process.argv[2] || 'http://localhost:8765/';
const UD = process.argv[3] || 'test-output';
const ENHED = process.argv[4] || 'iphone';
fs.mkdirSync(UD, { recursive: true });
const PROFIL = { iphone: { ...devices['iPhone 13'] }, ipad: { ...devices['iPad (gen 7)'] }, pc: { viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 } }[ENHED];

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext(PROFIL);
  const page = await ctx.newPage();
  const fejl = [];
  page.on('pageerror', e => fejl.push(e.message));
  page.on('dialog', d => d.accept());
  const skud = async n => page.screenshot({ path: path.join(UD, 'poser-' + ENHED + '-' + n + '.png'), fullPage: ENHED !== 'pc' });
  const mock = () => page.evaluate(() => JSON.parse(localStorage.getItem('cts.mock')));
  const vent = ms => page.waitForTimeout(ms);
  const tomUdbakke = async () => { await vent(1000); for (let i = 0; i < 80; i++) { if ((await page.evaluate(() => Data.poster().length)) === 0) return; await vent(150); } throw new Error('Udbakken blev ikke tom'); };
  const raekke = t => page.locator('#lg-liste .pm-del', { hasText: t });
  const pose = n => page.locator('#lgp-bar button', { hasText: new RegExp('^' + n) }).first();
  const PLADE = 'Black Plate 1 x 2', DISK = 'Black Technic, Disk 3 x 3', CHEW = 'Chewbacca';

  await page.goto(URL + '?mock=1');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('#forbindelse.ok');
  await page.evaluate(async () => {
    await Api.kald('opretBatch', { dato: '261216', pris: 0, saet: [{ setnr: '7965', vaerdi: 100, ovp: false, kilde: 'BrickLink' }] });
    await Data.hentAlt();
  });
  await page.evaluate(() => CTS.aabnKlargoering('261216', '261216-7965'));
  await page.waitForSelector('#v-koeb3:not([hidden])');
  await page.waitForFunction(() => /Skil sættet ad baglæns/.test(document.getElementById('k3-poser-info').textContent));
  await skud('1-klargoering');

  // Pak i poser → listen hentes, opsætning vises (ingen liste endnu)
  await page.click('#k3-poser');
  await page.waitForSelector('#lgp-opsaet:not([hidden])');
  assert.strictEqual(await page.textContent('#lg-titel'), 'Pak i poser');
  assert.strictEqual(await page.locator('#lg-liste .pm-del').count(), 0);
  await page.fill('#lgp-antal', '6');
  await skud('2-antal-poser');
  await page.click('#lgp-start');
  await page.waitForSelector('#lgp-vaelg:not([hidden])');
  assert.deepStrictEqual(await page.locator('#lgp-bar button').evaluateAll(b => b.map(x => x.firstChild.textContent.trim())), ['6', '5', '4', '3', '2', '1', '+ Diverse-pose']);
  assert.strictEqual(await pose('6').getAttribute('aria-pressed'), 'true', 'starter i sidste pose');
  assert.strictEqual(await page.locator('#lg-liste .pm-del').count(), 4);
  assert.ok(await page.isHidden('#lg-alle'));
  assert.ok(await page.isHidden('#lgp-faner'), 'sæt uden posetal: ingen Hovedliste-fane (som v43)');
  assert.strictEqual(await page.locator('#lg-liste .pm-chk').count(), 0, 'ingen ✓-knapper i pose-tilstand');

  // Pose 6: 3 plader med +
  for (let i = 0; i < 3; i++) await raekke(PLADE).locator('button[aria-label="En mere i posen"]').click();
  await page.waitForFunction(() => /Pose 6: 3 stk\./.test(document.getElementById('lg-status').textContent));
  assert.ok((await raekke(PLADE).textContent()).includes('mangler 57'));
  await tomUdbakke();
  let m = await mock();
  assert.deepStrictEqual(m.lg.poser.map(p => p.pose + ':' + p.antal), ['6:3']);
  // Pose 5: resten af pladerne med "Alle" → helt fordelt, flyttes nederst
  await pose('5').click();
  await raekke(PLADE).locator('.lg-fuld').click();
  await page.waitForFunction(() => /Pose 5: 57 stk\./.test(document.getElementById('lg-status').textContent));
  assert.ok((await page.locator('#lg-liste .pm-del').last().textContent()).includes(PLADE), 'fordelt del nederst');
  assert.ok(await raekke(PLADE).locator('button[aria-label="En mere i posen"]').isDisabled(), 'kan ikke lægge flere end skal være');
  assert.ok((await raekke(PLADE).textContent()).includes('Pose 6: 3 · Pose 5: 57'));
  // For mange i tallet → begrænses
  await pose('4').click();
  await raekke(DISK).locator('input[type=number]').fill('9');
  await raekke(DISK).locator('input[type=number]').press('Enter');
  await page.waitForFunction(() => /Pose 4: 6 stk\./.test(document.getElementById('lg-status').textContent));
  await raekke(DISK).locator('input[type=number]').fill('2');
  await raekke(DISK).locator('input[type=number]').press('Enter');
  await page.waitForFunction(() => /Pose 4: 2 stk\./.test(document.getElementById('lg-status').textContent));
  // Figur krydses af under pose 2, mærkatark monteret
  await pose('2').click();
  await raekke(CHEW).locator('.lg-fuld').click();
  await raekke('Sticker Sheet').locator('.lg-mont').click();
  await page.waitForFunction(() => /3 af 4 dele lagt i poser/.test(document.getElementById('lg-status').textContent));
  await skud('3-pakning');
  // + Diverse-pose: 2 diske i Diverse, 2 mangler
  await page.click('#lgp-bar button.ny');
  await page.waitForFunction(() => document.querySelector('#lgp-bar button[aria-pressed="true"]').textContent.startsWith('Div.'));
  await raekke(DISK).locator('button[aria-label="En mere i posen"]').click();
  await raekke(DISK).locator('button[aria-label="En mere i posen"]').click();
  await tomUdbakke();
  m = await mock();
  assert.deepStrictEqual(m.lg.ops['261216-7965'], { antal: 6, diverse: true, loes: false });
  assert.strictEqual(m.lg.dele.find(d => d.nr === '2723').fundet, 4);
  // Vis pose 5
  await pose('5').click();
  await page.click('#lgp-vis');
  await page.waitForSelector('#lgpv:not([hidden])');
  assert.strictEqual(await page.textContent('#lgpv-titel'), 'Pose 5 – 261216-7965');
  assert.ok((await page.textContent('#lgpv-liste')).includes('57 ×3023' + PLADE) || (await page.textContent('#lgpv-liste')).includes('57 ×'));
  await skud('4-vis-pose');
  await page.click('#lgpv-luk');
  // Klargøring: "Sortér dele" skjult, pose-status vises
  await page.click('#lg-tilbage');
  await page.waitForSelector('#v-koeb3:not([hidden])');
  await page.waitForFunction(() => /6 poser \+ diverse · 3 af 4 dele lagt i poser/.test(document.getElementById('k3-poser-info').textContent));
  assert.ok(await page.isHidden('#k3-sorter'));
  // Tilbage til pakning og Færdig
  await page.click('#k3-poser');
  await page.waitForSelector('#lgp-vaelg:not([hidden])');
  await page.click('#lg-faerdig');
  await page.waitForFunction(() => !document.getElementById('lgpf-ok').disabled);
  assert.ok((await page.textContent('#lgpf-ikke')).includes('2 ×2723'));
  assert.ok((await page.textContent('#lgpf-poser')).includes('Pose 2 – 1 slags · 1 stk.'));
  assert.ok((await page.textContent('#lgpf-tekst')).includes('Packed in numbered bags 1–6 matching the instructions (+ misc bag)'));
  await skud('5-faerdig');
  await page.click('#lgpf-ok');
  await tomUdbakke();
  m = await mock();
  const r = m.ind.find(x => x.sku === '261216-7965');
  assert.strictEqual(r.sorteret, true); assert.strictEqual(r.komplet, false);
  assert.ok(r.noter.includes('Missing: 2 x ' + DISK + ' (2723)'));
  assert.ok(r.noter.includes('Packed in numbered bags 1–6'));
  assert.ok(m.lg.dele.filter(d => d.sku === '261216-7965').every(d => d.ok));
  assert.deepStrictEqual(fejl, []);
  console.log('poser-e2e (' + ENHED + '): alle tests bestået ✓');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
