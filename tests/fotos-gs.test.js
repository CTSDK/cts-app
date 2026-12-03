// Maskinrum 2.7.0: fotos i appen (vis, slet, erstat, rækkefølge) med opdigtede mapper/filer. Kør: node tests/fotos-gs.test.js
const assert = require('assert');
const src = require('fs').readFileSync(require('path').join(__dirname, '../apps-script/Code.gs'), 'utf8');
let filer, naesteId, kolonne;
function fil(navn) {
  const f = { id: 'f' + (naesteId++), navn, trash: false, desc: '', data: 'x' };
  return Object.assign(f, {
    getId: () => f.id, getName: () => f.navn, setName: n => { f.navn = n; }, setTrashed: v => { f.trash = v; },
    getDescription: () => f.desc, setDescription: d => { f.desc = d; },
    getThumbnail: () => ({ getContentType: () => 'image/png', getBytes: () => [1] }),
    getBlob: () => ({ getContentType: () => 'image/jpeg', getBytes: () => f.data })
  });
}
const mappe = {
  getFiles: () => { const l = filer.filter(f => !f.trash); let i = 0; return { hasNext: () => i < l.length, next: () => l[i++] }; },
  createFile: b => { const f = fil(b.navn); f.data = b.data; filer.push(f); return f; }
};
const stub = `var Utilities = { base64Encode: b => 'B64', base64Decode: s => s, newBlob: (d, m, n) => ({ data: d, navn: n }) };
function fotoSted_(type, sku) { return { sku: sku, mappe: MAPPE, opdater: function (a) { KOL.v = a; } }; }`;
const f = new Function('MAPPE', 'KOL', src + '\n' + stub + '\nreturn { fotoListe_, fotoSlet_, fotoErstat_, fotoRaekkefoelge_, fotoHent_ };')(mappe, kolonne = {});
function nulstil() {
  naesteId = 1; kolonne.v = null;
  filer = ['N-1.01.jpg', 'N-1.02.jpg', 'N-1.03.jpg', 'N-1.04.JPG', 'N-10.01.jpg', 'andet.txt'].map(fil);
}
const navne = r => r.fotos.map(x => x.navn);

nulstil();
let r = f.fotoListe_({ type: 'nyt', sku: 'N-1' });
assert.deepStrictEqual(navne(r), ['N-1.01.jpg', 'N-1.02.jpg', 'N-1.03.jpg', 'N-1.04.JPG'], 'kun SKU\'ets egne fotos (ikke N-10)');
assert.ok(r.fotos[0].thumb.startsWith('data:image/png;base64,'));
// Slet nr. 2 → i papirkurven, resten rykker op
r = f.fotoSlet_({ type: 'nyt', sku: 'N-1', id: 'f2' });
assert.ok(filer[1].trash);
assert.deepStrictEqual(navne(r), ['N-1.01.jpg', 'N-1.02.jpg', 'N-1.03.jpg']);
assert.deepStrictEqual(r.fotos.map(x => x.id), ['f1', 'f3', 'f4']);
assert.strictEqual(kolonne.v, 3, 'arkets antal opdateret');
assert.strictEqual(filer[4].navn, 'N-10.01.jpg', 'andet sæt urørt');
// Samme sletning igen (genforsøg) = ingen fejl, intet ændret
r = f.fotoSlet_({ type: 'nyt', sku: 'N-1', id: 'f2' });
assert.deepStrictEqual(navne(r), ['N-1.01.jpg', 'N-1.02.jpg', 'N-1.03.jpg']);
// Rækkefølge: sidste først
r = f.fotoRaekkefoelge_({ type: 'nyt', sku: 'N-1', ids: ['f4', 'f1', 'f3'] });
assert.deepStrictEqual(r.fotos.map(x => x.id + ':' + x.navn), ['f4:N-1.01.jpg', 'f1:N-1.02.jpg', 'f3:N-1.03.jpg']);
assert.throws(() => f.fotoRaekkefoelge_({ type: 'nyt', sku: 'N-1', ids: ['f4', 'f1'] }), /ændret i mellemtiden/);
assert.throws(() => f.fotoRaekkefoelge_({ type: 'nyt', sku: 'N-1', ids: ['f4', 'f4', 'f1'] }), /ændret i mellemtiden/);
// Erstat nr. 2 (redigeret) → nyt foto samme navn/plads, det gamle i papirkurven; genforsøg laver ikke to
r = f.fotoErstat_({ type: 'nyt', sku: 'N-1', id: 'f1', billede: 'NYT', uploadId: 'u9' });
assert.ok(filer.find(x => x.id === 'f1').trash);
const ny = filer.find(x => x.desc === 'u9');
assert.strictEqual(ny.navn, 'N-1.02.jpg'); assert.strictEqual(ny.data, 'NYT');
assert.deepStrictEqual(r.fotos.map(x => x.id), ['f4', ny.id, 'f3']);
const antal = filer.length;
r = f.fotoErstat_({ type: 'nyt', sku: 'N-1', id: 'f1', billede: 'NYT', uploadId: 'u9' });
assert.strictEqual(filer.length, antal, 'genforsøg gemmer ikke igen');
assert.throws(() => f.fotoErstat_({ type: 'nyt', sku: 'N-1', id: 'f2', billede: 'X', uploadId: 'u10' }), /findes ikke længere/);
assert.throws(() => f.fotoHent_({ type: 'nyt', sku: 'N-1', id: 'f5' }), /findes ikke længere/, 'andet sæts foto kan ikke hentes');
assert.strictEqual(f.fotoHent_({ type: 'nyt', sku: 'N-1', id: 'f3' }).billede, 'B64');
// .JPG får små bogstaver ved omdøbning
r = f.fotoRaekkefoelge_({ type: 'nyt', sku: 'N-1', ids: ['f3', ny.id, 'f4'] });
assert.deepStrictEqual(navne(r), ['N-1.01.jpg', 'N-1.02.jpg', 'N-1.03.jpg']);
// Slet alle → antal 0
['f3', ny.id, 'f4'].forEach(id => { r = f.fotoSlet_({ type: 'nyt', sku: 'N-1', id }); });
assert.strictEqual(r.antal, 0); assert.strictEqual(kolonne.v, 0);
console.log('Fotos (maskinrum 2.7.0): OK');
