// Kør: node tests/samlbilag-gs.test.js  (opdigtede data – samme form som Drive + fanen Bilag)
// Tester samlBilag_ (2.8.0): flytter og omdøber bilag til "<år>/Bilag <år>". Valgfrit: node tests/samlbilag-gs.test.js <drive.json> <bilag.json> → prøvekørsel på eksport.
const fs = require('fs'), vm = require('vm'), assert = require('assert');
function itr(a) { let i = 0; return { hasNext: () => i < a.length, next: () => a[i++] }; }
function lavDrive(mapper, filer) {   // mapper: {id:{navn,forælder}}, filer: [{id,navn,mappe}]
  const F = {};
  const mappe = id => ({ getId: () => id, getUrl: () => 'url/' + id, getName: () => mapper[id].navn,
    getFoldersByName: n => itr(Object.keys(mapper).filter(k => mapper[k].forælder === id && mapper[k].navn === n).map(mappe)),
    createFolder: n => { const nid = 'ny-' + n; mapper[nid] = { navn: n, forælder: id }; return mappe(nid); },
    getFiles: () => itr(filer.filter(f => f.mappe === id).map(f => F[f.id])) });
  filer.forEach(f => { F[f.id] = { getId: () => f.id, getName: () => f.navn, setName: n => { f.navn = n; },
    getParents: () => itr([mappe(f.mappe)]), moveTo: m => { f.mappe = m.getId(); f.flyttet = (f.flyttet || 0) + 1; } }; });
  return { DriveApp: { getFolderById: mappe, getFileById: id => { if (!F[id]) throw new Error('fil findes ikke'); return F[id]; } } };
}
function kør(mapper, filer, bilag) {
  const ctx = { console, Utilities: { formatDate: () => '' }, ...lavDrive(mapper, filer) };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(__dirname + '/../apps-script/Code.gs', 'utf8'), ctx);
  if (mapper.Å) ctx.BILAG_AAR_MAPPE['2026'] = 'Å';
  const sh = { getLastRow: () => bilag.length + 1, getRange: () => ({ getDisplayValues: () => bilag }) };
  ctx.oekonomi_ = () => ({ getSheetByName: n => n === 'Bilag' ? sh : null });
  return ctx.samlBilag_('2026');
}
const url = id => 'https://drive.google.com/file/d/' + id + '/view?usp=drivesdk';
if (process.argv[2]) {   // prøvekørsel på rigtige lister (ingen ændringer nogen steder)
  const drive = JSON.parse(fs.readFileSync(process.argv[2])), bilag = JSON.parse(fs.readFileSync(process.argv[3]));
  const mapper = { '1PaUb_K1AwHbSDeC3A9VNOauzqLzJhoZR': { navn: '2026' } };
  drive.mapper.forEach(m => mapper[m.id] = { navn: m.navn, forælder: '1PaUb_K1AwHbSDeC3A9VNOauzqLzJhoZR' });
  const filer = drive.filer.map(f => ({ ...f, før: f.navn }));
  bilag.forEach(r => { const id = (r[14].match(/\/d\/([^/]+)/) || [])[1]; if (id && !filer.some(f => f.id === id)) filer.push({ id, navn: '(anden mappe) ' + r[0], før: '(anden mappe) ' + r[0], mappe: 'andet' }); });
  const r = kør(mapper, filer, bilag);
  filer.forEach(f => console.log((f.flyttet ? 'FLYT ' : 'BLIV ') + f.før + (f.navn !== f.før ? '  →  ' + f.navn : '')));
  console.log(JSON.stringify(r, null, 1)); return;
}
const mapper = { Å: { navn: '2026' }, S: { navn: 'Salg', forælder: 'Å' }, U: { navn: 'Udgifter', forælder: 'Å' }, E: { navn: 'eBay-rapporter', forælder: 'Å' } };
const filer = [
  { id: 'f1', navn: '2026-07-13 - 3030 - CoolRunner Riga LV - 154,76 DKK.pdf', mappe: 'S' },
  { id: 'f2', navn: 'B197 261204 Varekøb LEGO faktura 1.pdf', mappe: 'U' },
  { id: 'f3', navn: '2026-09-06 - 2010 - Christian (privat) - Messenger-korrespondance (til B132) 1 af 5.pdf', mappe: 'U' },
  { id: 'f4', navn: '2026-07-09 - 3040 - BilligEmballage - 1342,31 DKK.pdf', mappe: 'U' },
  { id: 'f5', navn: '2026-07-09 - 3040 - BilligEmballage - 1342,31 DKK (ordrebekraeftelse).pdf', mappe: 'U' },
  { id: 'f6', navn: 'Kørselsregnskab 2026.xlsx', mappe: 'U' },
  { id: 'f7', navn: 'Noget helt andet.pdf', mappe: 'U' },
  { id: 'f8', navn: 'B166 260916 Varekøb DBA-tråd.pdf', mappe: 'U' },
  { id: 'f9', navn: 'eBay rapport juli.pdf', mappe: 'E' },
];
const bilag = [
  ['B045', '2026', '13-07-2026', 'Fragt', '3030', '', 'CoolRunner', '', '', '', '', '', '', '', url('f1')],
  ['B197', '2026', '04-12-2026', 'Varekøb', '2020', '', 'LEGO', '', '', '', '', '', '', '', url('f2')],
  ['B132', '2026', '06-09-2026', 'Varekøb', '2010', '', 'Christian (privat)', '', '', '', '', '', '', '', url('fx')],
  ['B040', '2026', '09-07-2026', 'Udgift', '3040', '', 'BilligEmballage', '', '', '', '', '', '', '', url('f4')],
  ['B057', '2026', '07-08-2026', 'Udgift', '', '', 'Kirke', '', '', '', '', '', '', '', url('f6')],
  ['B107', '2026', '30-08-2026', 'Udgift', '', '', 'Gilleleje', '', '', '', '', '', '', '', url('f6')],
  ['B166', '2026', '16-09-2026', 'Varekøb', '2010', '', 'Henrik', '', '', '', '', '', '', '', url('fy')],
  ['B026', '2026', '31-07-2026', 'Dokumentation', '', '', 'eBay', '', '', '', '', '', '', '', url('f9')],
  ['B001', '2025', '07-07-2025', 'Varekøb', '2010', '', 'Lars', '', '', '', '', '', '', '', url('f7')],
];
const r = kør(mapper, filer, bilag), navn = id => filer.find(f => f.id === id);
const maal = r.mappeId;
assert.strictEqual(mapper[maal].navn, 'Bilag 2026'); assert.strictEqual(mapper[maal].forælder, 'Å');
assert.strictEqual(navn('f1').navn, 'B045 260713 Fragt CoolRunner Riga LV - 154,76 DKK.pdf');
assert.strictEqual(navn('f2').navn, 'B197 261204 Varekøb LEGO faktura 1.pdf');
assert.strictEqual(navn('f3').navn, 'B132 260906 Varekøb Christian (privat) - Messenger-korrespondance 1 af 5.pdf');
assert.strictEqual(navn('f4').navn, 'B040 260709 Udgift BilligEmballage - 1342,31 DKK.pdf');
assert.strictEqual(navn('f5').navn, 'B040 260709 Udgift BilligEmballage - 1342,31 DKK (ordrebekraeftelse).pdf');
assert.strictEqual(navn('f6').navn, 'Kørselsregnskab 2026.xlsx');   // bruges af flere bilag → samme navn
assert.strictEqual(navn('f8').navn, 'B166 260916 Varekøb DBA-tråd.pdf');
assert.strictEqual(navn('f9').navn, 'B026 260731 Dokumentation eBay rapport juli.pdf');
['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f8', 'f9'].forEach(id => assert.strictEqual(navn(id).mappe, maal, id + ' flyttet'));
assert.strictEqual(navn('f7').mappe, 'U'); assert.deepStrictEqual([...r.ikke], ['Noget helt andet.pdf']);   // 2025-bilag og ukendte bliver
assert.strictEqual(r.flyttet, 8); assert.strictEqual(r.fejl.length, 2);   // fx/fy findes ikke (testdata) → fejl, ikke stop
// Kør igen: intet sker to gange
const før = JSON.stringify(filer), r2 = kør(mapper, filer, bilag);
assert.strictEqual(r2.flyttet, 0); assert.strictEqual(r2.omdoebt, 0); assert.strictEqual(JSON.stringify(filer), før);
assert.strictEqual(Object.values(mapper).filter(m => m.navn === 'Bilag 2026').length, 1);
console.log('samlbilag-gs.test: OK');
