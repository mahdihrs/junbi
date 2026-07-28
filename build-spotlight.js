#!/usr/bin/env node
/* Inject grammar-usage-n5.json into grammar-spotlight.html's inline DATA.
   Run after tag-grammar.js. Usage: node build-spotlight.js */
const fs = require('fs');
const path = require('path');
const HERE = __dirname;

const data = fs.readFileSync(path.join(HERE, 'grammar-usage-n5.json'), 'utf8').trim();
let html = fs.readFileSync(path.join(HERE, 'grammar-spotlight.html'), 'utf8');

const start = html.indexOf('const DATA = ');
const marker = '\n\nconst list = document.getElementById';
const end = html.indexOf(marker, start);
if (start < 0 || end < 0) throw new Error('DATA anchors not found in HTML');

html = html.slice(0, start) + 'const DATA = ' + data + ';' + html.slice(end);
fs.writeFileSync(path.join(HERE, 'grammar-spotlight.html'), html);

const m = html.match(/const DATA = ([\s\S]*?);\n\nconst list/);
const parsed = JSON.parse(m[1]);
console.log('re-injected ✓  patterns:', parsed.patterns.length);
