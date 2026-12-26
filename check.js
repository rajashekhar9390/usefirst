// Run from any directory with Node 22+. The output needs only a browser.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const assert = require('node:assert/strict');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');

function run(...args) {
  const result = spawnSync(process.execPath, args, { cwd: __dirname, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}

run('--test');
let page = read('index.html');
function embed(tag, name, element) {
  assert.ok(page.includes(tag), 'Missing reference to ' + name);
  const source = read(name);
  assert.ok(!source.includes('</' + element + '>'), 'Unexpected closing tag in ' + name);
  page = page.replace(tag, () => '<' + element + '>\n' + source + '\n</' + element + '>');
}
embed('<link rel="stylesheet" href="style.css">', 'style.css', 'style');
for (const file of ['pantry.js', 'art.js', 'app.js']) {
  run('--check', file);
  embed('<script src="' + file + '"></script>', file, 'script');
}
assert.doesNotMatch(page, /<(script|img|link)\b[^>]*(src|href)=|@import|url\(https?:/i);
const out = path.join(__dirname, 'dist');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'UseFirst.html'), page);
console.log('Release ready · dist/UseFirst.html · local assets embedded');
