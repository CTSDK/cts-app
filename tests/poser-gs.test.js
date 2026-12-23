// Maskinrum 2.11.0 "Pak i poser": kører lgPoseOpsaet_, lgPose_, lgPoseFaerdig_ m.fl. fra Code.gs mod et opdigtet sorteringsark.
// Kør: node tests/poser-gs.test.js
const assert = require('assert');
const src = require('fs').readFileSync(require('path').join(__dirname, '../apps-script/Code.gs'), 'utf8');

// ---- Falsk regneark (rækker = arrays, 1-baseret som i Sheets) ----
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
  sh.setFrozenRows = n => { sh.frys = n; };
  return sh;
}
function lavSs(faner) {
  return {
    faner,
    getSheetByName: n => faner.find(f => f.navn === n) || null,
    insertSheet: n => { const f = lavFane(n); faner.push(f); return f; }
  };
}

const stub = `var console = { warn: function (t) { T.advarsel = t; } };
var SpreadsheetApp = { flush: function () {}, openById: function () { return T.kilde; } };
function lgHentBilleder_() {}
function lgArk_(dato) { return dato === '250000' ? T.a : null; }
function hentBatch_() { return { saet: T.saet }; }
function lgListeOversigt_() { return T.kilde ? { '7965': { id: 'x', navn: '7965 Millennium Falcon' } } : {}; }
function fotoTaelling_() { return { antal: {} }; }
function batchMappe_() { return null; }
function findRaekke_(sku) { var r = T.indkoeb[sku]; if (!r) throw fejl_('SKU findes ikke'); return { r: { raekke: 5, v: r.v }, ark: { getRange: function (rk, kol) { return { setValue: function (x) { r.skrevet[kol] = x; } }; } } }; }
function tilSaet_(r) { return { sku: '250000-7965', dato: '250000', setnr: '7965', navn: 'Millennium Falcon' }; }`;
const T = {};
const f = new Function('T', src + '\n' + stub + '\nreturn { lgHent_, lgGem_, lgGemAlle_, lgFaerdig_, lgPoseOpsaet_, lgPose_, lgPoseFaerdig_, lgStart_, lgpPlanLaes_, K };')(T);

function nulstil() {
  const dele = lavFane('Dele', [
    ['SKU', 'Item No', 'Del (BrickLink)', 'Skal være', 'Fundet', '✓', 'Type', 'Note'],
    ['250000-7965', '7965stk01', 'Sticker Sheet for Set 7965 - (95690/4622110)', 1, '', false, 'Del', ''],
    ['250000-7965', '3023', 'Black Plate 1 x 2', 60, 58, true, 'Del', 'gammel note'],   // gammel optælling – nulstilles
    ['250000-7965', '2723', 'Black Technic, Disk 3 x 3', 6, '', false, 'Del', ''],
    ['250000-7965', 'sw0011a', 'Chewbacca - Reddish Brown', 1, '', false, 'Minifigur', ''],
    ['250000-8036', '3023', 'Black Plate 1 x 2', 4, 2, false, 'Del', '']                 // andet sæt – røres ikke
  ]);
  const ss = lavSs([dele]);
  T.a = { ss, sh: dele, mappe: null };
  T.saet = [{ sku: '250000-7965', setnr: '7965', navn: 'Millennium Falcon' }, { sku: '250000-8036', setnr: '8036', navn: 'Separatist Shuttle' }];
  const v = new Array(23).fill(''); v[f.K.NOTER - 1] = 'Original box';
  T.indkoeb = { '250000-7965': { v, skrevet: {} } };
  return { dele, ss };
}
const del = (nr, dl) => ({ dato: '250000', sku: '250000-7965', nr, del: dl });
const PLADE = 'Black Plate 1 x 2', DISK = 'Black Technic, Disk 3 x 3', CHEW = 'Chewbacca - Reddish Brown', MAERKAT = 'Sticker Sheet for Set 7965 - (95690/4622110)';

let { dele, ss } = nulstil();
// Før opsætning: lgHent giver tomme poser, lgPose kræver opsætning
let h = f.lgHent_('250000');
assert.deepStrictEqual(h.poser, []); assert.deepStrictEqual(h.opsaet, {});
assert.throws(() => f.lgPose_(Object.assign(del('3023', PLADE), { pose: '6', antal: 1 })), /Vælg først antal poser/);
assert.throws(() => f.lgPoseOpsaet_({ dato: '250000', sku: '250000-7965', antal: 0 }), /1 til 60/);
assert.throws(() => f.lgPoseOpsaet_({ dato: '250000', sku: '250000-9999', antal: 6 }), /ikke startet/);

// Opsætning: 6 poser → faner oprettes, gammel optælling i Dele nulstilles (kun 7965), noter bevares
h = f.lgPoseOpsaet_({ dato: '250000', sku: '250000-7965', antal: 6, diverse: false });
assert.deepStrictEqual(h.opsaet, { '250000-7965': { antal: 6, diverse: false, loes: false } });
assert.ok(ss.getSheetByName('Poser') && ss.getSheetByName('Poser opsætning'));
assert.deepStrictEqual(dele.rows[2].slice(4, 6), ['', false], '7965 nulstillet');
assert.strictEqual(dele.rows[2][7], 'gammel note', 'note bevaret');
assert.deepStrictEqual(dele.rows[5].slice(4, 6), [2, false], '8036 urørt');
assert.strictEqual(h.saet.find(s => s.sku === '250000-7965').poser, true);

// Almindelig sortering er spærret for sættet (andre sæt virker)
assert.throws(() => f.lgGem_(Object.assign(del('3023', PLADE), { fundet: 3 })), /pakkes i poser/);
assert.throws(() => f.lgGemAlle_({ dato: '250000', sku: '250000-7965' }), /pakkes i poser/);
f.lgGem_(Object.assign(del('3023', PLADE), { note: 'ok at skrive note' }));
f.lgGem_({ dato: '250000', sku: '250000-8036', nr: '3023', del: PLADE, fundet: 3 });
assert.strictEqual(dele.rows[5][4], 3);

// Baglæns: pose 6 får 20 plader, pose 5 får 30 → Fundet 50, ikke ✓
let r = f.lgPose_(Object.assign(del('3023', PLADE), { pose: '6', antal: 20 }));
assert.strictEqual(r.del.fundet, 20); assert.strictEqual(r.del.ok, false);
r = f.lgPose_(Object.assign(del('3023', PLADE), { pose: '5', antal: 30 }));
assert.strictEqual(r.del.fundet, 50);
assert.deepStrictEqual(r.poser.map(p => p.pose + ':' + p.antal).sort(), ['5:30', '6:20']);
// Genforsøg (samme absolutte tal) ændrer intet
f.lgPose_(Object.assign(del('3023', PLADE), { pose: '5', antal: 30 }));
assert.strictEqual(ss.getSheetByName('Poser').getLastRow(), 3, 'to rækker + overskrift');
// Mere end Skal være afvises
assert.throws(() => f.lgPose_(Object.assign(del('3023', PLADE), { pose: '4', antal: 11 })), /kun 10 tilbage/);
// Resten i pose 4 → fuldt fordelt = ✓
r = f.lgPose_(Object.assign(del('3023', PLADE), { pose: '4', antal: 10 }));
assert.strictEqual(r.del.fundet, 60); assert.strictEqual(r.del.ok, true);
assert.deepStrictEqual(dele.rows[2].slice(4, 6), [60, true]);
// Ret med − : pose 4 → 0 sletter rækken, ✓ forsvinder
r = f.lgPose_(Object.assign(del('3023', PLADE), { pose: '4', antal: 0 }));
assert.strictEqual(r.del.fundet, 50); assert.strictEqual(r.del.ok, false);
assert.strictEqual(ss.getSheetByName('Poser').getLastRow(), 3);
f.lgPose_(Object.assign(del('3023', PLADE), { pose: '4', antal: 10 }));
// Ugyldige poser
assert.throws(() => f.lgPose_(Object.assign(del('2723', DISK), { pose: '7', antal: 1 })), /findes ikke/);
assert.throws(() => f.lgPose_(Object.assign(del('2723', DISK), { pose: 'Diverse', antal: 1 })), /findes ikke/);
assert.throws(() => f.lgPose_(Object.assign(del('2723', DISK), { pose: 'Monteret', antal: 6 })), /mærkatark/);
// Figur krydses af under den nummererede pose
f.lgPose_(Object.assign(del('sw0011a', CHEW), { pose: '2', antal: 1 }));
// Mærkatark: monteret
r = f.lgPose_(Object.assign(del('7965stk01', MAERKAT), { pose: 'Monteret', antal: 1 }));
assert.strictEqual(r.del.ok, true);
// Diverse-pose tilføjes senere; 4 diske i Diverse, 2 ikke fundet
f.lgPoseOpsaet_({ dato: '250000', sku: '250000-7965', antal: 6, diverse: true });
assert.deepStrictEqual(dele.rows[2].slice(4, 6), [60, true], 'ændret opsætning rører ikke optællingen');
f.lgPose_(Object.assign(del('2723', DISK), { pose: 'Diverse', antal: 4 }));
// Kan ikke fjerne Diverse eller færre poser, mens de har dele
assert.throws(() => f.lgPoseOpsaet_({ dato: '250000', sku: '250000-7965', antal: 6, diverse: false }), /Diverse-posen har allerede dele/);
assert.throws(() => f.lgPoseOpsaet_({ dato: '250000', sku: '250000-7965', antal: 4, diverse: true }), /Pose [56] har allerede dele/);
assert.strictEqual(ss.getSheetByName('Poser opsætning').getLastRow(), 2, 'én opsætningsrække');

// lgHent giver poser og opsætning til appen
h = f.lgHent_('250000');
assert.strictEqual(h.poser.length, 6);
assert.deepStrictEqual(h.opsaet['250000-7965'], { antal: 6, diverse: true, loes: false });

// Almindelig Færdig er spærret; Pose-Færdig viser først
assert.throws(() => f.lgFaerdig_({ sku: '250000-7965', vis: true }), /pakkes i poser/);
let v = f.lgPoseFaerdig_({ sku: '250000-7965', vis: true });
assert.strictEqual(v.komplet, false);
assert.deepStrictEqual(v.ikkeLagt, [{ nr: '2723', del: DISK, mangler: 2, type: 'Del' }]);
assert.deepStrictEqual(v.poser.map(p => p.pose + ':' + p.stk), ['2:1', '4:10', '5:30', '6:20', 'Diverse:4', 'Monteret:1']);
assert.strictEqual(v.poser[0].dele[0].type, 'Minifigur');
assert.strictEqual(v.tekst, 'Missing: 2 x ' + DISK + ' (2723)\n' + PLADE + ' (3023): ok at skrive note\nPacked in numbered bags 1–6 matching the instructions (+ misc bag)');
assert.deepStrictEqual(T.indkoeb['250000-7965'].skrevet, {}, 'visning skriver intet');
// Overfør: ✓ på alle 7965-dele, Fundet = summen, Indkøb Sorteret/Komplet/Noter
f.lgPoseFaerdig_({ sku: '250000-7965' });
assert.deepStrictEqual(dele.rows.slice(1, 5).map(x => x[4] + '/' + x[5]), ['1/true', '60/true', '4/true', '1/true']);
assert.deepStrictEqual(dele.rows[5].slice(4, 6), [3, false], '8036 urørt');
const sk = T.indkoeb['250000-7965'].skrevet;
assert.strictEqual(sk[f.K.SORTERET], true); assert.strictEqual(sk[f.K.KOMPLET], false);
assert.strictEqual(sk[f.K.NOTER], 'Original box\n' + v.tekst);

// Alt fordelt og ingen Diverse → komplet, kun pose-linjen
({ dele, ss } = nulstil());
f.lgPoseOpsaet_({ dato: '250000', sku: '250000-7965', antal: 6 });
f.lgPose_(Object.assign(del('7965stk01', MAERKAT), { pose: 'Monteret', antal: 1 }));
f.lgPose_(Object.assign(del('3023', PLADE), { pose: '1', antal: 60 }));
f.lgPose_(Object.assign(del('2723', DISK), { pose: '3', antal: 6 }));
f.lgPose_(Object.assign(del('sw0011a', CHEW), { pose: '6', antal: 1 }));
v = f.lgPoseFaerdig_({ sku: '250000-7965', vis: true });
assert.strictEqual(v.komplet, true); assert.deepStrictEqual(v.ikkeLagt, []);
assert.strictEqual(v.tekst, PLADE + ' (3023): gammel note\nPacked in numbered bags 1–6 matching the instructions');

// ---- 2.10.0: posetal fra manualen (den rene listes fane "Poser") ----
function kilde(poser) {
  const liste = lavFane('Liste', [['Item No', 'Beskrivelse', 'Antal', 'Type'], ['7965stk01', MAERKAT, 1, 'Del'], ['3023', PLADE, 60, 'Del'], ['2723', DISK, 6, 'Del'], ['sw0011a', CHEW, 1, 'Minifigur']]);
  const ss = lavSs(poser ? [liste, lavFane('Poser', poser)] : [liste]); ss.getSheets = () => [liste]; return ss;
}
const PL = [['Item No', 'Beskrivelse', 'Pose 1', 'Pose 2', 'Pose 3', 'Diverse'], ['3023', PLADE, 20, 40, '', ''], ['2723', DISK, '', 1, 4, 1], ['sw0011a', CHEW, 1, '', '', '']];
// Sæt startes: listen + planen kopieres ind; andet sæt røres ikke; genstart giver ingen dubletter
({ dele, ss } = nulstil()); T.kilde = kilde(PL); T.indkoeb['250000-7965'].v[0] = '250000-7965';
dele.rows = dele.rows.filter(r => r[0] !== '250000-7965');
h = f.lgStart_({ sku: '250000-7965' });
assert.strictEqual(h.dele.filter(d => d.sku === '250000-7965').length, 4);
assert.deepStrictEqual(h.plan.map(p => p.nr + '/' + p.pose + '/' + p.antal), ['3023/1/20', '3023/2/40', '2723/2/1', '2723/3/4', '2723/Diverse/1', 'sw0011a/1/1']);
assert.ok(h.plan.every(p => p.sku === '250000-7965'));
f.lgStart_({ sku: '250000-7965' });
assert.strictEqual(ss.getSheetByName('Poser plan').getLastRow(), 7, 'planen kopieres kun én gang');
// Opsætning: planens antal poser og Diverse gælder, løse dele gemmes og bevares
h = f.lgPoseOpsaet_({ dato: '250000', sku: '250000-7965', antal: 1, diverse: false, loes: true });
assert.deepStrictEqual(h.opsaet['250000-7965'], { antal: 3, diverse: true, loes: true });
h = f.lgPoseOpsaet_({ dato: '250000', sku: '250000-7965', antal: 3, diverse: true });
assert.strictEqual(h.opsaet['250000-7965'].loes, true, 'loes bevares, når den ikke sendes');
h = f.lgPoseOpsaet_({ dato: '250000', sku: '250000-7965', antal: 3, diverse: true, loes: false });
assert.strictEqual(h.opsaet['250000-7965'].loes, false);
// Flere end planen i en pose er tilladt – men aldrig mere end Skal være i alt. Hovedlisten (Fundet) = summen
r = f.lgPose_(Object.assign(del('3023', PLADE), { pose: '1', antal: 25 })); assert.strictEqual(r.del.fundet, 25);
r = f.lgPose_(Object.assign(del('3023', PLADE), { pose: '2', antal: 35 })); assert.strictEqual(r.del.fundet, 60); assert.strictEqual(r.del.ok, true);
assert.throws(() => f.lgPose_(Object.assign(del('3023', PLADE), { pose: '3', antal: 1 })), /kun 0 tilbage/);
// Sæt startet FØR planen fandtes: planen hentes ved opsætning
({ dele, ss } = nulstil()); T.indkoeb['250000-7965'].v[0] = '250000-7965';
h = f.lgPoseOpsaet_({ dato: '250000', sku: '250000-7965', antal: 6 });
assert.strictEqual(h.plan.length, 6); assert.strictEqual(h.opsaet['250000-7965'].antal, 6);
// Forkert plan stopper intet: sættet pakkes uden plan
({ dele, ss } = nulstil()); T.kilde = kilde([PL[0], ['3023', PLADE, 61, '', '', '']]); T.advarsel = '';
h = f.lgPoseOpsaet_({ dato: '250000', sku: '250000-7965', antal: 6 });
assert.deepStrictEqual(h.plan, []); assert.ok(/flere end listen/.test(T.advarsel));
assert.throws(() => f.lgpPlanLaes_([PL[0], ['9999', 'X', 1]], [{ nr: '3023', del: PLADE, skal: 60 }]), /står ikke i listen/);
assert.throws(() => f.lgpPlanLaes_([PL[0], ['3023', PLADE, 'to']], [{ nr: '3023', del: PLADE, skal: 60 }]), /ugyldigt antal/);
// Liste uden fanen "Poser": som 2.9.0
({ dele, ss } = nulstil()); T.kilde = kilde(null);
h = f.lgPoseOpsaet_({ dato: '250000', sku: '250000-7965', antal: 6 });
assert.deepStrictEqual(h.plan, []); assert.strictEqual(ss.getSheetByName('Poser plan'), null);

// ---- 2.11.0: poser, der åbnes sammen ("Pose 1+2"), og op til 60 poser ----
const PG = [['Item No', 'Beskrivelse', 'Pose 1+2', 'Pose 3', 'Pose 47+48+49', 'Diverse'], ['3023', PLADE, 20, 10, 30, ''], ['2723', DISK, '', 5, '', 1], ['sw0011a', CHEW, 1, '', '', '']];
({ dele, ss } = nulstil()); T.kilde = kilde(PG); T.indkoeb['250000-7965'].v[0] = '250000-7965';
h = f.lgPoseOpsaet_({ dato: '250000', sku: '250000-7965', antal: 1, loes: true });
assert.deepStrictEqual(h.opsaet['250000-7965'], { antal: 49, diverse: true, loes: true });
assert.deepStrictEqual(h.plan.map(p => p.nr + '/' + p.pose + '/' + p.antal), ['3023/1+2/20', '3023/3/10', '3023/47+48+49/30', '2723/3/5', '2723/Diverse/1', 'sw0011a/1+2/1']);
r = f.lgPose_(Object.assign(del('3023', PLADE), { pose: '1+2', antal: 20 })); assert.strictEqual(r.del.fundet, 20);
r = f.lgPose_(Object.assign(del('3023', PLADE), { pose: '47+48+49', antal: 40 })); assert.strictEqual(r.del.ok, true);
['1', '2', '48', '1+3', '3+4', '50', '+', '1+'].forEach(p => assert.throws(() => f.lgPose_(Object.assign(del('2723', DISK), { pose: p, antal: 1 })), /findes ikke/, p));
r = f.lgPose_(Object.assign(del('2723', DISK), { pose: '4', antal: 1 })); assert.strictEqual(r.del.fundet, 1);
v = f.lgPoseFaerdig_({ sku: '250000-7965', vis: true });
assert.deepStrictEqual(v.poser.map(p => p.pose), ['1+2', '4', '47+48+49'], 'rækkefølge');
assert.ok(v.tekst.includes('Packed in 46 bags, numbered 1–49 matching the instructions (bags opened together share one bag) (+ misc bag)'), v.tekst);
assert.throws(() => f.lgPoseOpsaet_({ dato: '250000', sku: '250000-8036', antal: 61 }), /1 til 60/);
console.log('Pak i poser (maskinrum 2.11.0): OK');
