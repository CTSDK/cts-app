// Beskæring: fladen måler et øjeblik 0 × 0 (sjælden fejl fundet 04-12: fotoet blev tomt).
// Kør: python3 -m http.server 8765 (i repo-mappen) og så node tests/beskaer-e2e.js
const { chromium } = require('playwright');
const assert = require('assert');
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 390, height: 760 } });
  try {
    await page.goto('http://localhost:8765/?mock=1'); await page.waitForTimeout(500);
    const kør = (gendan) => page.evaluate(async (gendan) => {
      const k = document.createElement('canvas'); k.width = 3000; k.height = 2000;
      const svar = Beskaer.aabn(k);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const f = document.querySelector('.beskaer-flade'); const gem = f.style.cssText;
      f.style.cssText = 'display:none';                 // fladen måler 0 × 0 …
      window.dispatchEvent(new Event('resize'));         // … netop som skærmen ændrer størrelse
      if (gendan) f.style.cssText = gem;                 // fladen er tilbage, før der trykkes
      document.querySelector('[data-b="ok"]').click();
      const r = await svar; f.style.cssText = gem;
      return { x: r.x, y: r.y, w: r.w, h: r.h };
    }, gendan);
    for (const gendan of [true, false]) {
      const r = await kør(gendan);
      assert.ok([r.x, r.y, r.w, r.h].every(Number.isFinite) && r.w > 0 && r.h > 0, 'gyldig ramme (' + (gendan ? 'flade tilbage' : 'flade stadig 0') + '): ' + JSON.stringify(r));
    }
    console.log('beskaer-e2e: alle tests OK');
  } catch (e) { console.log('FEJL:', e.message); process.exitCode = 1; } finally { await b.close(); }
})();
