// v40: appens filer skal have samme versionsnummer overalt, ellers bruger telefonen gammel kode fra sin gemte kopi.
// Kør: node tests/version.test.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const rod = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(rod, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(rod, 'sw.js'), 'utf8');
const cache = Number(sw.match(/cts-app-v(\d+)/)[1]);
const vist = Number(html.match(/App-version (\d+)/)[1]);
const iHtml = [...html.matchAll(/(?:href|src)="((?:css|js)\/[^"?]+)\?v=(\d+)"/g)];
const iSw = [...sw.matchAll(/'((?:css|js)\/[^'?]+)\?v=(\d+)'/g)];
assert.strictEqual(vist, cache, 'App-version i index.html = CACHE i sw.js');
assert.ok(iHtml.length >= 9, 'filer i index.html');
iHtml.forEach(m => assert.strictEqual(Number(m[2]), cache, m[1] + ' i index.html har ?v=' + m[2] + ', skal være ' + cache));
iSw.forEach(m => assert.strictEqual(Number(m[2]), cache, m[1] + ' i sw.js har ?v=' + m[2] + ', skal være ' + cache));
assert.deepStrictEqual(iHtml.map(m => m[1]).sort(), iSw.map(m => m[1]).sort(), 'samme filer i index.html og sw.js');
console.log('version.test: OK (v' + cache + ', ' + iHtml.length + ' filer)');
