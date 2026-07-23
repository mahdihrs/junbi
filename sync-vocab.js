#!/usr/bin/env node
/* Sync vocab-n4.json into each game's inline VOCAB block.
   Each game picks the fields it needs — same shared library, different projections.

   Usage: node sync-vocab.js
*/
const fs = require('fs');
const path = require('path');

const HERE = __dirname;
const SRC  = path.join(HERE, 'vocab-n4.json');

/* ----- Per-game recipes -----
   Each recipe: how to project vocab-n4.json into that game's inline shape.
   Add a new game -> add a new recipe. No other file needs to change. */
const RECIPES = [
  {
    game: 'kanji-rain.html',
    /* Kanji Rain needs {k, r, m}. Dedupe multi-sense by k, join meanings with ` | `. */
    project(entries){
      const byK = new Map();
      for(const e of entries){
        const prev = byK.get(e.k);
        if(prev){ prev.m = prev.m + ' | ' + e.m_en; }
        else { byK.set(e.k, { k:e.k, r:e.r, m:e.m_en }); }
      }
      return [...byK.values()];
    },
    /* Emit as a JS array literal. Compact one-per-line for readable diffs. */
    render(rows){
      const jsStr = s => '"' + s.replace(/\\/g,'\\\\').replace(/"/g,'\\"') + '"';
      const lines = rows.map(r =>
        `  {k:${jsStr(r.k)},r:${jsStr(r.r)},m:${jsStr(r.m)}}`
      );
      return 'const VOCAB = [\n' + lines.join(',\n') + '\n];';
    }
  }
];

const START = '/* VOCAB_START';
const END   = '/* VOCAB_END */';

function syncOne(recipe, entries){
  const target = path.join(HERE, recipe.game);
  if(!fs.existsSync(target)){
    console.error(`  ✗ ${recipe.game} not found, skipping`);
    return;
  }
  const html = fs.readFileSync(target, 'utf8');

  const startIdx = html.indexOf(START);
  const endIdx   = html.indexOf(END);
  if(startIdx === -1 || endIdx === -1){
    console.error(`  ✗ ${recipe.game}: markers not found (need "${START}" ... "${END}")`);
    return;
  }
  /* Preserve the full START comment line so any note in it survives. */
  const startLineEnd = html.indexOf('\n', startIdx);
  const before = html.slice(0, startLineEnd + 1);
  const after  = html.slice(endIdx);

  const rows = recipe.project(entries);
  const block = recipe.render(rows) + '\n';

  const next = before + block + after;
  fs.writeFileSync(target, next);
  console.log(`  ✓ ${recipe.game}: ${rows.length} entries written`);
}

/* ----- Main ----- */
const entries = JSON.parse(fs.readFileSync(SRC, 'utf8'));
console.log(`Loaded ${entries.length} entries from vocab-n4.json`);
console.log('Syncing games:');
for(const r of RECIPES) syncOne(r, entries);
console.log('Done.');
