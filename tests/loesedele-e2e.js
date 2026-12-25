// Løse dele (v46): læg på lager fra kataloget, ret, stand, offline, "Brug fra lager" i Sortér dele. Simuleret forbindelse (?mock=1).
// Kør: node tests/loesedele-e2e.js <url> <mappe>   (server: python3 -m http.server 8765)
const { chromium, devices } = require('playwright');
const assert = require('assert'), fs = require('fs'), path = require('path');
const URL = process.argv[2] || 'http://localhost:8765/', UD = process.argv[3] || 'test-output';
fs.mkdirSync(UD, { recursive: true });
(async () => {
  const browser = await chromium.launch(), ctx = await browser.newContext({ ...devices['iPhone 13'], serviceWorkers: 'block' }), page = await ctx.newPage(), fejl = [];
  page.setDefaultTimeout(15000); page.on('pageerror', e => fejl.push(e.message));
  const skud = n => page.screenshot({ path: path.join(UD, 'ld-' + n + '.png') });
  const mock = () => page.evaluate(() => JSON.parse(localStorage.getItem('cts.mock')));
  const tom = async () => { await page.waitForTimeout(1000); await page.waitForFunction(() => Data.poster().length === 0); };
  await page.goto(URL + '?mock=1'); await page.evaluate(() => localStorage.clear()); await page.reload();
  await page.waitForSelector('#forbindelse.ok');
  await page.evaluate(async () => {
    await Api.kald('opretBatch', { dato: '261110', pris: 100, saet: [{ setnr: '6086', vaerdi: 140, ovp: false, kilde: 'BrickLink' }] });
    await Api.kald('opretBatch', { dato: '261221', pris: 200, saet: [{ setnr: '10262', vaerdi: 100, ovp: false, kilde: 'BrickLink' }] });
    await Data.hentAlt();
  });
  await page.evaluate(() => CTS.gaa('nytlager'));
  await page.click('#v-nytlager [data-gaa="ld"]');
  await page.waitForSelector('#v-ld:not([hidden])');
  assert.match(await page.textContent('#ld-liste'), /Ingen løse dele endnu/);
  // Søg i kataloget: "plate 1x6" → den almindelige plade øverst
  await page.fill('#ld-q', 'plate 1x6');
  await page.waitForSelector('#ld-nye .ld-ny', { timeout: 40000 });
  assert.strictEqual((await page.locator('#ld-nye .nr').first().textContent()).trim(), '3666');
  const ny = page.locator('#ld-nye .ld-ny').first();
  // Køb og farve kræves
  await ny.locator('.ld-laeg').click(); assert.match(await page.textContent('#toast'), /hvilket køb/);
  await page.selectOption('#ld-koeb', '261221'); await ny.locator('.ld-laeg').click(); assert.match(await page.textContent('#toast'), /farve/);
  await page.selectOption('#ld-farve', 'Black');
  await ny.locator('input').fill('10'); await ny.locator('.ld-laeg').click(); await tom();
  let m = await mock();
  assert.strictEqual(m.ld.length, 1); assert.strictEqual(m.ld[0].antal, 10); assert.strictEqual(m.ld[0].farveId, 11); assert.strictEqual(m.ld[0].stand, 8); assert.strictEqual(m.ld[0].koeb, '261221');
  await page.waitForTimeout(1500); await skud('1-lagt');
  // Læg 5 mere af samme → 15 på samme linje
  await page.locator('#ld-nye .ld-ny').first().locator('input').fill('5'); await page.locator('#ld-nye .ld-laeg').first().click(); await tom();
  m = await mock(); assert.strictEqual(m.ld.length, 1); assert.strictEqual(m.ld[0].antal, 15);
  // + to gange, placering, stand
  const k = page.locator('#ld-liste .pm-del').first();
  await k.locator('.pm-taeller button').nth(1).click(); await k.locator('.pm-taeller button').nth(1).click(); await tom();
  await k.locator('.ld-plads').fill('Kasse 1'); await page.click('#ld-titel'); await tom();
  await k.locator('select').selectOption('7'); await tom();
  m = await mock(); assert.deepStrictEqual([m.ld.length, m.ld[0].antal, m.ld[0].placering, m.ld[0].stand], [1, 17, 'Kasse 1', 7]);
  // Søgning med dansk farve; figur uden farve
  await page.selectOption('#ld-farve', ''); await page.fill('#ld-q', 'sort plate'); await page.waitForTimeout(400);
  assert.strictEqual(await page.locator('#ld-liste .pm-del').count(), 1);
  await page.click('[data-ldfilter="figurer"]'); await page.fill('#ld-q', 'chewbacca'); await page.waitForSelector('#ld-nye .ld-ny');
  await page.locator('#ld-nye .ld-laeg').first().click(); await tom(); await page.waitForTimeout(1000); await skud('2-figur');
  m = await mock(); assert.strictEqual(m.ld[1].type, 'Minifigur');
  await page.click('[data-ldfilter="alle"]');
  // Offline: + venter i udbakken og sendes bagefter; katalogsøgning virker uden net
  await page.fill('#ld-q', '3666'); await page.waitForTimeout(400);
  await ctx.setOffline(true); await k.locator('.pm-taeller button').nth(1).click(); await page.waitForTimeout(1200);
  assert.strictEqual(await page.evaluate(() => Data.poster().length), 1); assert.strictEqual(await k.locator('.pm-taeller input').inputValue(), '18');
  assert.ok(await page.locator('#ld-nye .ld-ny').count() > 0);
  await ctx.setOffline(false); await tom(); assert.strictEqual((await mock()).ld[0].antal, 18);
  // Brug fra lager: 6086 mangler 3 sorte 3004; på lager 2 (stand 9) + 5 (stand 6), og 4 røde, som ikke må bruges
  await page.evaluate(async () => {
    for (const [farve, farveId, stand, antal] of [['Black', 11, 9, 2], ['Black', 11, 6, 5], ['Red', 5, 8, 4]]) await Api.kald('ldGem', { koeb: '261221', nr: '3004', navn: 'Brick 1 x 2', farve, farveId, type: 'Del', stand, antal });
    CTS.aabnKlargoering('261110', '261110-6086');
  });
  await page.click('#k3-sorter'); await page.waitForSelector('#lg-liste .pm-del');
  const r = page.locator('#lg-liste .pm-del', { hasText: 'Black Brick 1 x 2' });
  await page.waitForTimeout(800); assert.strictEqual(await page.locator('.ld-brug').count(), 0);   // intet talt endnu → ingen knap
  await r.locator('.pm-taeller input').fill('7'); await page.click('#lg-titel'); await tom();
  assert.strictEqual(await page.locator('.ld-brug').count(), 1);
  assert.match(await r.locator('.ld-brug').textContent(), /Du har 7 på lager.*Brug 3 fra lager/);
  await r.scrollIntoViewIfNeeded(); await skud('3-brug');
  await r.locator('.ld-brug button').click(); await tom();
  m = await mock();
  assert.strictEqual(m.lg.dele.find(d => d.del === 'Black Brick 1 x 2').fundet, 10);
  assert.deepStrictEqual(m.ld.filter(x => x.nr === '3004').map(x => x.antal), [0, 4, 4]);
  assert.deepStrictEqual(m.ldLog.map(l => l.antal), [2, 1]);
  assert.strictEqual(await r.locator('.pm-taeller input').inputValue(), '10'); assert.strictEqual(await page.locator('.ld-brug').count(), 0);
  // Gammelt maskinrum → tydelig besked
  assert.deepStrictEqual(fejl, []);
  await browser.close(); console.log('loesedele-e2e: OK');
})().catch(e => { console.error(e); process.exit(1); });
