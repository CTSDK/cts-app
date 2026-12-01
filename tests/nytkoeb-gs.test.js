// Maskinrum nytKoeb_: tjek af stykpris-reglen (0 kr ok, tomt = fejl) med opdigtede data. Kør: node tests/nytkoeb-gs.test.js
const src = require('fs').readFileSync(require('path').join(__dirname, '../apps-script/Code.gs'), 'utf8');
const stub = `var PropertiesService={getScriptProperties:()=>({getProperty:()=>null})};
function slaaOp_(nr){return nr==='76451'?{fundet:true,navn:'X'}:{fundet:false};}
function ark_(){throw {stop:true};}
function nytKoebRaekker_(){return [];}`;
const f = new Function(src + '\n' + stub + '\nreturn { nytKoeb_, fejl_ };')();
function k(linjer, ekstra){ try { f.nytKoeb_(Object.assign({dato:'261201',butik:'LEGO.com',linjer}, ekstra)); return 'ingen stop?'; } catch(e){ return e.stop ? 'OK (nåede til arket)' : 'FEJL: '+(e.message||e); } }
console.log('0 kr  :', k([{setnr:'76451',antal:1,styk:0,note:'BR'}]));
console.log('tom   :', k([{setnr:'76451',antal:1,styk:''}]));
console.log('ukendt:', k([{setnr:'99999',antal:1,styk:10}]));
console.log('gave  :', k([{setnr:'76451',antal:1,gave:true}]));
const assert=require('assert');
assert.strictEqual(k([{setnr:'76451',antal:1,styk:0}]),'OK (nåede til arket)');
assert.ok(k([{setnr:'76451',antal:1,styk:''}]).includes('mangler stykpris'));
assert.ok(k([{setnr:'99999',antal:1,styk:10}]).includes('findes ikke i DB'));
assert.strictEqual(k([{setnr:'76451',antal:1,gave:true}]),'OK (nåede til arket)');
assert.strictEqual(k([{setnr:'76451',antal:1,styk:0}],{dato:'250000',butik:''}),'OK (nåede til arket)');
assert.ok(k([{setnr:'76451',antal:1,styk:0}],{butik:''}).includes('Skriv hvilken butik'));
console.log('nytKoeb_ (maskinrum): OK');
