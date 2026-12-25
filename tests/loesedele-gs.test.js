// Maskinrum 2.12.0 "Løse dele": kører ldHent_, ldGem_ og ldBrug_ fra Code.gs mod et opdigtet ark.
// Kør: node tests/loesedele-gs.test.js
const assert = require('assert');
const src = require('fs').readFileSync(require('path').join(__dirname, '../apps-script/Code.gs'), 'utf8');
function lavFane(navn, rows) {
  const sh = { navn, rows: rows || [], frys: 0 };
  const celle = (r, c) => { const v = (sh.rows[r - 1] || [])[c - 1]; return v === undefined ? '' : v; };
  sh.getLastRow = () => { let n = sh.rows.length; while (n && sh.rows[n - 1].every(v => v === '' || v === undefined)) n--; return n; };
  sh.getRange = (r, c, nr, nc) => {
    if (typeof r === 'string') return { setNumberFormat() { return this; } };
    nr = nr || 1; nc = nc || 1;
    const rg = {
      getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => celle(r + i, c + j))),
      getDisplayValues: () => rg.getValues().map(x => x.map(v => v === true ? 'TRUE' : v === false ? 'FALSE' : String(v))),
      setValues: v => { v.forEach((row, i) => row.forEach((x, j) => { while (sh.rows.length < r + i) sh.rows.push([]); sh.rows[r + i - 1][c + j - 1] = x; })); return rg; },
      setValue: x => rg.setValues([[x]]),
      setNumberFormat: () => rg, setFontWeight: () => rg, insertCheckboxes: () => rg
    };
    return rg;
  };
  sh.getLastColumn = () => Math.max(0, ...sh.rows.map(r => r.length));
  sh.deleteRow = r => { sh.rows.splice(r - 1, 1); };
  sh.getMaxRows = () => 1000; sh.insertRowsAfter = () => {};
  sh.setFrozenRows = n => { sh.frys = n; };
  return sh;
}

const T = {};
const stub = `var SpreadsheetApp = { flush: function () {}, getActive: function () { return { getSheetByName: function (n) { return T.ark[n] || null; } }; } };
var Utilities = { formatDate: function () { return '25-12-2026'; } };
function lgArk_(dato) { return dato === '261118' ? T.a : null; }`;
const f = new Function('T', src + '\n' + stub + '\nreturn { ldHent_, ldGem_, ldBrug_ };')(T);
const kol = n => Array(n).fill('');
const lager = lavFane('Løse dele', [['TITEL'], kol(11)]), log = lavFane('Løse dele log', [['TITEL'], kol(9)]);
const sort = lavFane('Dele', [
  ['SKU', 'Item No', 'Del', 'Skal være', 'Fundet', '✓', 'Type', 'Note'],
  ['261118-1', '3666', 'Black Plate 1 x 6', 10, 7, false, 'Del', ''],
  ['261118-1', '3666', 'Red Plate 1 x 6', 4, 0, false, 'Del', ''],
  ['261118-1', 'sw0011a', 'Chewbacca - Reddish Brown', 1, 0, false, 'Minifigur', '']]);
T.ark = { 'Løse dele': lager, 'Løse dele log': log };
const ss = { getSheetByName: n => n === 'Dele' ? sort : n === 'Poser opsætning' ? T.ops || null : null };
T.a = { ss, sh: sort };
assert.deepStrictEqual(f.ldHent_(), { dele: [] });

const sortPlade = { koeb: '261221', nr: '3666', navn: 'Plate 1 x 6', farve: 'Black', type: 'Del', stand: 8, farveId: 11, billede: 'parts/ldraw/0/3666.png' };
const gem = x => f.ldGem_(Object.assign({}, sortPlade, x)).dele;
let d = gem({ antal: 2 });
assert.deepStrictEqual(d, [Object.assign({ r: 3, antal: 2, placering: '', note: '' }, sortPlade)]);
d = gem({ antal: 2 }); assert.strictEqual(d.length, 1); assert.strictEqual(d[0].antal, 2);          // gentaget kald tæller ikke dobbelt
d = gem({ placering: 'Kasse 1' }); assert.strictEqual(d[0].antal, 2); assert.strictEqual(d[0].placering, 'Kasse 1');
d = gem({ antal: 5, farve: 'Red', farveId: 5 }); assert.strictEqual(d.length, 2);                  // anden farve = egen linje
d = gem({ antal: 3, stand: 5 }); assert.strictEqual(d.length, 3);                                  // anden stand = egen linje
d = gem({ antal: 1, koeb: '261118' }); assert.strictEqual(d.length, 4);                            // andet køb = egen linje
assert.throws(() => gem({ antal: -1 }), /helt tal/); assert.throws(() => gem({ stand: 11, antal: 1 }), /1 til 10/);
assert.throws(() => gem({ farve: '', antal: 1 }), /farve/); assert.throws(() => gem({ koeb: '', antal: 1 }), /køb/); assert.throws(() => gem({ nr: '', antal: 1 }), /Delnummer/);
// Stand: flyt til ny, saml med eksisterende, gentaget kald
d = gem({ stand: 5, nyStand: 4 }); assert.strictEqual(d.find(x => x.stand === 4).antal, 3);
d = gem({ stand: 5, nyStand: 4 }); assert.strictEqual(d.length, 4);
d = gem({ stand: 4, nyStand: 8 }); assert.strictEqual(d.length, 3);
assert.strictEqual(d.find(x => x.koeb === '261221' && x.farve === 'Black').antal, 5);
d = gem({ stand: 4, nyStand: 8 }); assert.strictEqual(d.find(x => x.koeb === '261221' && x.farve === 'Black').antal, 5);

// Brug fra lager
const brug = x => f.ldBrug_(Object.assign({ id: 'a1', dato: '261118', r: 2, sku: '261118-1', nr: '3666', del: 'Black Plate 1 x 6', antal: 2, vare: sortPlade }, x));
let b = brug(); assert.strictEqual(b.del.fundet, 9); assert.strictEqual(sort.rows[1][4], 9);
assert.strictEqual(b.dele.find(x => x.koeb === '261221' && x.farve === 'Black').antal, 3);
assert.deepStrictEqual(log.rows[2], ['25-12-2026', '261221', '3666', 'Plate 1 x 6', 'Black', 2, '261118-1', 'Stand 8', 'a1']);
b = brug(); assert.ok(b.gentaget); assert.strictEqual(sort.rows[1][4], 9); assert.strictEqual(log.getLastRow(), 3);   // samme id: kun én gang
assert.throws(() => brug({ id: 'a2' }), /mangler kun 1/);
assert.throws(() => brug({ id: 'a3', r: 3, del: 'Red Plate 1 x 6', antal: 1 }), /passer ikke/);               // sort del til rød linje
assert.throws(() => brug({ id: 'a4', r: 3, del: 'Red Plate 1 x 6', antal: 1, vare: Object.assign({}, sortPlade, { farve: 'Red', stand: 7 }) }), /kun 0 stk/);
assert.throws(() => brug({ id: 'a5', antal: 0 }), /helt tal/); assert.throws(() => brug({ id: '' }), /Id/);
const chew = { koeb: '261221', nr: 'sw0011a', navn: 'Chewbacca', farve: '', type: 'Minifigur', stand: 8 };
f.ldGem_(Object.assign({ antal: 1 }, chew));
b = f.ldBrug_({ id: 'c1', dato: '261118', r: 4, sku: '261118-1', nr: 'sw0011a', del: 'Chewbacca - Reddish Brown', antal: 1, vare: chew });
assert.strictEqual(b.del.fundet, 1); assert.strictEqual(b.dele.find(x => x.nr === 'sw0011a').antal, 0);
// Sæt i poser: afvises uden at røre lageret
T.ops = lavFane('Poser opsætning', [['SKU', 'Antal', 'Diverse', 'Løse'], ['261118-1', 6, false, false]]);
assert.throws(() => brug({ id: 'p1', antal: 1 }), /pakkes i poser/); assert.strictEqual(lager.rows[2][5], 3);
console.log('loesedele-gs.test: OK');
