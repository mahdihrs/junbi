#!/usr/bin/env node
/* Scan every transcript sentence, tag the N5 grammar patterns it uses,
   and emit a frequency-ranked index (which grammar appears most, with
   every real example grouped under it).

   Usage: node tag-grammar.js
*/
const fs = require('fs');
const path = require('path');

const HERE = __dirname;
const DIR = path.join(HERE, 'transcripts');
const OUT = path.join(HERE, 'grammar-usage-n5.json');
const ANN = path.join(HERE, 'sentence-annotations-n5.json');

/* Optional furigana + meaning annotations, keyed by exact sentence. */
let annotations = {};
if (fs.existsSync(ANN)) {
  annotations = JSON.parse(fs.readFileSync(ANN, 'utf8'));
}

/* Short source key from filename, e.g. shun-okinawa-travel-n5.json -> okinawa-travel */
function srcKey(file) {
  return file.replace(/^shun-/, '').replace(/-n5\.json$/, '');
}

/* ---- Grammar pattern signatures ----
   Each: id, jp label, desc (Indonesian), regex, confidence.
   A sentence can match several patterns — grammar stacks, that's fine.
   `hi` = high confidence (clear signature). `lo` = may catch false positives. */
const PATTERNS = [
  { id:'houga-yori',   jp:'〜の方が〜より',    desc:'Perbandingan (A lebih ~ dari B)', re:/の方が|のほうが/, conf:'hi' },
  { id:'yori',         jp:'〜より',            desc:'Pembanding "daripada"',           re:/より/, conf:'hi' },
  { id:'ta-koto-ga',   jp:'〜たことがある',    desc:'Pengalaman (pernah ~)',           re:/たことが(ある|あり|あっ)/, conf:'hi' },
  { id:'te-iru',       jp:'〜ている',          desc:'Sedang / keadaan berlangsung',    re:/てい(ます|る|まし|ない)/, conf:'hi' },
  { id:'te-kara',      jp:'〜てから',          desc:'Setelah melakukan ~',             re:/てから/, conf:'hi' },
  { id:'ta-hou-ga',    jp:'〜た方がいい',      desc:'Saran (lebih baik ~)',            re:/た方が|たほうが/, conf:'hi' },
  { id:'nagara',       jp:'〜ながら',          desc:'Sambil melakukan ~',              re:/ながら/, conf:'hi' },
  { id:'yasui',        jp:'〜やすい',          desc:'Mudah untuk ~',                   re:/やすい/, conf:'hi' },
  { id:'sugiru',       jp:'〜すぎる',          desc:'Terlalu ~',                       re:/すぎ(る|ます|た|ない)/, conf:'hi' },
  { id:'n-desu',       jp:'〜んです',          desc:'Penjelasan / penekanan',          re:/んです|のです/, conf:'hi' },
  { id:'no-ga-adj',    jp:'〜のが好き/上手/下手', desc:'Nominalisasi + suka/pandai',    re:/のが(好き|上手|下手|嫌い)/, conf:'hi' },
  { id:'to-omou',      jp:'〜と思う',          desc:'Berpendapat (~ menurutku)',       re:/と思(い|う|っ)/, conf:'hi' },
  { id:'tai',          jp:'〜たい',            desc:'Ingin melakukan ~',               re:/(?<!み)たい(です|と|ん|。|ね|よ|な)/, conf:'hi' },
  { id:'mashou',       jp:'〜ましょう',        desc:'Ajakan "ayo ~"',                  re:/ましょう/, conf:'hi' },
  { id:'masenka',      jp:'〜ませんか',        desc:'Undangan "maukah ~?"',            re:/ませんか/, conf:'hi' },
  { id:'te-kudasai',   jp:'〜てください',      desc:'Permintaan sopan "tolong ~"',     re:/てください|て下さい/, conf:'hi' },
  { id:'must',         jp:'〜ないといけない',  desc:'Keharusan (harus ~)',             re:/ないといけない|なきゃ|なくちゃ|なければ/, conf:'hi' },
  { id:'te-ha-ikenai', jp:'〜てはいけない',    desc:'Larangan (tidak boleh ~)',        re:/てはいけない|ちゃいけない|ちゃだめ/, conf:'hi' },
  { id:'kamoshirenai', jp:'〜かもしれない',    desc:'Kemungkinan (mungkin ~)',         re:/かもしれ/, conf:'hi' },
  { id:'mitai',        jp:'〜みたい',          desc:'Seperti ~ / kelihatannya ~',      re:/みたい/, conf:'hi' },
  { id:'koto-ga-dekiru', jp:'〜ことができる',  desc:'Bisa / mampu melakukan ~',        re:/ことができ/, conf:'hi' },
  { id:'tari',         jp:'〜たり〜たり',      desc:'Menyebutkan beberapa aktivitas',  re:/たり/, conf:'hi' },
  { id:'deshou',       jp:'〜でしょう',        desc:'Dugaan sopan (~ kan?)',           re:/でしょう|だろう/, conf:'hi' },
  { id:'te-miru',      jp:'〜てみる',          desc:'Mencoba melakukan ~',             re:/てみ(る|ます|まし|よう|た)/, conf:'hi' },
  { id:'janai',        jp:'〜じゃない',        desc:'Negasi (bukan ~)',                re:/じゃない|じゃなかっ/, conf:'hi' },
  { id:'kara-because',  jp:'〜から (sebab)',    desc:'Alasan "karena ~"',               re:/から(、|。|ね|よ|です)/, conf:'lo' },
  { id:'dakara',       jp:'だから',            desc:'Konjungsi "jadi / makanya"',      re:/だから/, conf:'hi' },
  { id:'kedo',         jp:'〜けど',            desc:'Kontras "tapi / meskipun"',       re:/けど|けれど/, conf:'hi' },
];

/* ---- Collect sentences from all transcript files ---- */
const files = fs.readdirSync(DIR).filter(f => f.endsWith('.json'));
const sentences = [];
for (const f of files) {
  const data = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
  const key = srcKey(f);
  (data.sentences || []).forEach(s => sentences.push({ jp: s.jp, src: key }));
}

/* ---- Tag ---- */
const buckets = new Map(PATTERNS.map(p => [p.id, []]));
const untagged = [];
for (const s of sentences) {
  let matched = false;
  for (const p of PATTERNS) {
    if (p.re.test(s.jp)) { buckets.get(p.id).push(s); matched = true; }
  }
  if (!matched) untagged.push(s.jp);
}

/* ---- Build output, ranked by frequency ---- */
const patterns = PATTERNS
  .map(p => ({
    id: p.id, jp: p.jp, desc: p.desc, conf: p.conf,
    reSrc: p.re.source,
    count: buckets.get(p.id).length,
    examples: buckets.get(p.id).map(e => {
      const a = annotations[e.jp];
      return a ? { ...e, fs: a.fs, id: a.id } : e;
    }),
  }))
  .filter(p => p.count > 0)
  .sort((a, b) => b.count - a.count);

const out = {
  generated: new Date().toISOString().slice(0, 10),
  totalSentences: sentences.length,
  sources: files.map(srcKey),
  patterns,
  untaggedCount: untagged.length,
};
fs.writeFileSync(OUT, JSON.stringify(out, null, 2));

/* ---- Console report ---- */
console.log(`Scanned ${sentences.length} sentences from ${files.length} transcripts\n`);
console.log('GRAMMAR PATTERN               COUNT   (conf)');
console.log('─'.repeat(48));
for (const p of patterns) {
  const label = (p.jp + '  ' + p.desc).slice(0, 40).padEnd(40);
  console.log(`${label}${String(p.count).padStart(3)}  ${p.conf === 'lo' ? '~low' : ''}`);
}
console.log('─'.repeat(48));
console.log(`untagged (no pattern matched): ${untagged.length}`);
console.log(`\nWritten: ${path.basename(OUT)}  (${(fs.statSync(OUT).size/1024).toFixed(1)} KB)`);

/* Show the top pattern's examples as a taste */
const top = patterns[0];
console.log(`\n=== Top pattern: ${top.jp} (${top.count}×) — sample ===`);
top.examples.slice(0, 6).forEach(e => console.log(`  • ${e.jp}   [${e.src}]`));
