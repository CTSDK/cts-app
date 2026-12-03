// Fotos i appen (v35): vis Drive-fotos, flyt, gør til forside, slet, beskær/drej, slet foto der venter.
// Simuleret forbindelse (?mock=1). Kør: node tests/fotos-e2e.js <url> <mappe>   (server: python3 -m http.server 8765)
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
  const skud = async (n, hel) => page.screenshot({ path: path.join(UD, 'fotos-' + n + '.png'), fullPage: !!hel });
  const mock = () => page.evaluate(() => JSON.parse(localStorage.getItem('cts.mock')));
  const vent = ms => page.waitForTimeout(ms);
  const tomUdbakke = async () => { await vent(500); for (let i = 0; i < 60; i++) { if ((await page.evaluate(() => Data.poster().length)) === 0) return; await vent(150); } throw new Error('Udbakken blev ikke tom'); };
  // Lille rigtigt JPG-foto (bredde × højde, farve) lavet i browseren
  const lavFoto = (sku, uid, b, h, farve, type) => page.evaluate(async ([sku, uid, b, h, farve, type]) => {
    const c = document.createElement('canvas'); c.width = b; c.height = h;
    const x = c.getContext('2d'); x.fillStyle = farve; x.fillRect(0, 0, b, h); x.fillStyle = '#fff'; x.font = '60px sans-serif'; x.fillText(uid, 20, 80);
    const url = c.toDataURL('image/jpeg', 0.8);
    await Data.tilfoej(type, { sku, billede: url.split(',')[1], uploadId: uid }, { sku, thumb: url });
  }, [sku, uid, b, h, farve, type]);
  const ider = async sku => ((await mock()).nfoto[sku] || []).map(f => f.id);
  const fliser = () => page.locator('#nf-fotos button.foto');

  await page.goto(URL + '?mock=1');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('#forbindelse.ok');
  await page.evaluate(async () => {
    await Api.kald('nytKoeb', { dato: '2026-12-01', butik: 'LEGO.com', cb: 0, linjer: [{ setnr: '6086', antal: 1, styk: 500 }] });
    await Api.kald('opretBatch', { dato: '261110', pris: 100, saet: [{ setnr: '6086', vaerdi: 140, ovp: false, kilde: 'BrickLink' }] });
    await Data.hentAlt();
  });

  // ---- Nyt LEGO: 3 fotos → vises som fotos i Drive (01, 02, 03) ----
  await page.evaluate(() => CTS.gaa('nytlager'));
  await page.locator('#nl-liste .nyt-kort', { hasText: 'N-6086' }).click();
  await page.waitForSelector('#v-nytfoto:not([hidden])');
  await lavFoto('N-6086', 'u1', 400, 300, '#a33', 'nytFoto');
  await lavFoto('N-6086', 'u2', 400, 300, '#3a3', 'nytFoto');
  await lavFoto('N-6086', 'u3', 400, 300, '#33a', 'nytFoto');
  await tomUdbakke();
  await page.waitForFunction(() => document.querySelectorAll('#nf-fotos button.foto').length === 3 && !/Henter/.test(document.getElementById('nf-fotos').textContent));
  assert.deepStrictEqual(await fliser().locator('span').allTextContents(), ['01', '02', '03']);
  assert.ok(/Tryk på et foto/.test(await page.textContent('#nf-fotos')));
  await skud('1-galleri', true);

  // ---- Tryk på nr. 3 → menu → gør til forside ----
  await fliser().nth(2).click();
  await page.waitForSelector('#fm:not([hidden])');
  assert.strictEqual(await page.textContent('#fm-titel'), 'Foto 3 af 3');
  assert.ok(await page.isDisabled('#fm-hoejre'));
  await skud('2-menu');
  await page.click('#fm-forside');
  await page.waitForFunction(() => document.getElementById('fm-titel').textContent === 'Foto 1 af 3 · forside');
  assert.deepStrictEqual(await ider('N-6086'), ['u3', 'u1', 'u2']);
  assert.deepStrictEqual((await mock()).nfoto['N-6086'].map(f => f.navn), ['N-6086.01.jpg', 'N-6086.02.jpg', 'N-6086.03.jpg']);
  // flyt til højre
  await page.click('#fm-hoejre');
  await page.waitForFunction(() => document.getElementById('fm-titel').textContent === 'Foto 2 af 3');
  assert.deepStrictEqual(await ider('N-6086'), ['u1', 'u3', 'u2']);

  // ---- Flyt u3 tilbage til nr. 1 og slet den → resten rykker op ----
  await page.click('#fm-venstre');
  await page.waitForFunction(() => /^Foto 1 af 3/.test(document.getElementById('fm-titel').textContent));
  await page.click('#fm-slet');
  await page.waitForFunction(() => /^Foto 1 af 2/.test(document.getElementById('fm-titel').textContent));
  assert.deepStrictEqual(await ider('N-6086'), ['u1', 'u2']);
  assert.deepStrictEqual((await mock()).nfoto['N-6086'].map(f => f.navn), ['N-6086.01.jpg', 'N-6086.02.jpg']);
  assert.strictEqual(await fliser().count(), 2);
  assert.strictEqual(await page.evaluate(() => Data.nyt().find(x => x.lagernr === 'N-6086').fotos), 2);

  // ---- Beskær/drej nr. 1 (u1, 400×300) → drejet = 300×400 ----
  await page.click('#fm-rediger');
  await page.waitForSelector('.beskaer:not([hidden])');
  assert.ok(await page.isVisible('.beskaer [data-b="drej"]'));
  assert.strictEqual(await page.textContent('.beskaer [data-b="ok"]'), 'Gem');
  await page.click('.beskaer [data-b="drej"]');
  await skud('3-drej');
  await page.click('.beskaer [data-b="ok"]');
  await page.waitForFunction(() => !document.getElementById('fm').hidden && !/Gemmer|Henter/.test(document.getElementById('fm-status').textContent));
  assert.strictEqual(await page.textContent('#fm-status'), '');
  let l = (await mock()).nfoto['N-6086'];
  assert.strictEqual(l.length, 2); assert.notStrictEqual(l[0].id, 'u1'); assert.strictEqual(l[1].id, 'u2');
  assert.strictEqual(l[0].navn, 'N-6086.01.jpg');
  const dim = await page.evaluate(b64 => new Promise(ok => { const i = new Image(); i.onload = () => ok([i.naturalWidth, i.naturalHeight]); i.src = 'data:image/jpeg;base64,' + b64; }), l[0].b64);
  assert.deepStrictEqual(dim, [300, 400]);
  // Annullér ændrer intet
  await page.click('#fm-rediger');
  await page.waitForSelector('.beskaer:not([hidden])');
  await page.click('.beskaer [data-b="om"]');
  await page.waitForSelector('#fm:not([hidden])');
  assert.strictEqual((await mock()).nfoto['N-6086'][0].id, l[0].id);
  await page.click('#fm-luk');
  await skud('4-efter', true);

  // ---- Nye fotos tages stadig uden drej-knap ----
  await page.evaluate(async () => { const c = document.createElement('canvas'); c.width = 200; c.height = 100; Beskaer.aabn(c); });
  await page.waitForSelector('.beskaer:not([hidden])');
  assert.ok(!(await page.isVisible('.beskaer [data-b="drej"]')));
  assert.strictEqual(await page.textContent('.beskaer [data-b="om"]'), 'Tag om');
  await page.click('.beskaer [data-b="om"]');

  // ---- Foto der venter (uden net) kan slettes, før det sendes ----
  await ctx.setOffline(true);
  await lavFoto('N-6086', 'u9', 200, 200, '#999', 'nytFoto');
  await page.waitForFunction(() => document.querySelectorAll('#nf-fotos .foto.venter').length === 1);
  await page.locator('#nf-fotos .foto.venter').click();
  await page.waitForFunction(() => Data.poster().length === 0);
  await ctx.setOffline(false);
  await vent(400);
  assert.deepStrictEqual((await ider('N-6086')).length, 2);

  // ---- Brugt LEGO (klargøring): slet eneste foto → "Mindst ét foto" ikke opfyldt ----
  await page.evaluate(() => CTS.aabnKlargoering('261110', '261110-6086'));
  await page.waitForSelector('#v-koeb3:not([hidden])');
  await lavFoto('261110-6086', 'b1', 300, 300, '#c90', 'uploadFoto');
  await tomUdbakke();
  await page.waitForFunction(() => document.querySelectorAll('#k3-fotos button.foto').length === 1 && !/Henter/.test(document.getElementById('k3-fotos').textContent));
  assert.ok(/✓ Mindst ét foto/.test(await page.textContent('#v-koeb3')));
  await page.locator('#k3-fotos button.foto').click();
  await page.click('#fm-slet');
  await page.waitForSelector('#fm', { state: 'hidden' });
  assert.deepStrictEqual((await mock()).fotos['261110-6086'], []);
  await page.waitForFunction(() => /○ Mindst ét foto/.test(document.getElementById('v-koeb3').textContent));

  // ---- Retro: samme funktioner gennem maskinrummet (testtilstand) ----
  const r = await page.evaluate(async () => {
    await Api.kald('retroOpretKoeb', { dato: '2026-12-02', pris: 100, hvorKoebt: 'Loppemarked', ting: [{ type: 'Lampe', producent: 'Test', kode: 'TE', model: 'X', antal: 1 }] });
    const k = await Api.kald('retroHentKoeb', { dato: '2026-12-02' });
    const sku = k.ting[0].sku;
    for (const u of ['r1', 'r2']) await Api.kald('retroUploadFoto', { sku, billede: 'AAAA', uploadId: u });
    let s = await Api.kald('fotoListe', { type: 'retro', sku });
    s = await Api.kald('fotoRaekkefoelge', { type: 'retro', sku, ids: [s.fotos[1].id, s.fotos[0].id] });
    const efterFlyt = s.fotos.map(f => f.upload + ':' + f.navn);
    s = await Api.kald('fotoSlet', { type: 'retro', sku, id: s.fotos[0].id });
    return { sku, efterFlyt, efterSlet: s.fotos.map(f => f.upload + ':' + f.navn) };
  });
  assert.deepStrictEqual(r.efterFlyt, ['r2:' + r.sku + '.01.jpg', 'r1:' + r.sku + '.02.jpg']);
  assert.deepStrictEqual(r.efterSlet, ['r1:' + r.sku + '.01.jpg']);

  assert.deepStrictEqual(fejl, []);
  console.log('Fotos e2e: OK');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
