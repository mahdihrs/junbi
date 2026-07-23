# 🌧️ Kanji Rain — Handover Document

> Dokumen ini buat lanjutin pembuatan game **Kanji Rain** di chat baru. Copy-paste seluruh isi ini ke percakapan baru sama Claude, terus bilang "lanjut bikin Kanji Rain sesuai handover ini". Semua konteks, spec, dan data yang dibutuhin ada di sini.

---

## 1. Konteks Singkat

**User (Harvin):**
- Lagi persiapan **JLPT N4, target Desember 2026**. Attempt sebelumnya (Des 2025): 73/180, gagal (butuh 90). Kelemahan utama: **Grammar** (skor C). Vocab udah kuat (A), Reading B, Listening lemah.
- Komunikasi santai **Bahasa Indonesia (lo/gue)**. Suka feedback blak-blakan.
- Workflow harian: export vocab dari Anki (deck Ankidrone Essentials N4) lalu Claude bikin file HTML interaktif berbasis cerita buat review. Skill `anki-daily-review` udah ada.

**Kenapa bikin game:**
User mau cara belajar yang lebih **fun & addictive** buat drill vocab/kanji. Setelah diskusi beberapa opsi (RPG Adventure, Kanji Rain, Sentence Puzzle, Combo Arcade), user tertarik ke **Kanji Rain**. Keputusan: **bikin Kanji Rain dulu**.

---

## 2. Konsep Game: Kanji Rain 「漢字レイン」

Arcade reflex game. Kanji jatuh dari atas layar, user tap arti yang bener sebelum kanji nyampe garis bawah. Fokus: **kecepatan recognition** kanji ke arti.

### Core Loop
- Kanji jatuh dari atas dengan kecepatan konstan (turun perlahan)
- Di bawah ada **4 tombol pilihan arti** (Bahasa Indonesia)
- User tap arti yang cocok sama kanji yang **paling deket ke danger line**
- **Bener** = kanji meledak (particle burst) + score naik + combo streak nambah
- **Salah / kanji nyampe danger line** = kehilangan 1 nyawa (ada 3)
- Game over kalau nyawa habis

### Layout (mobile-first, portrait)
```
+----------------------+
|  HP HP HP  Combo x3  Score:240 | <- HUD atas
+----------------------+
|      給料            | <- kanji jatuh
|                      |
|            経済      | <- bisa >1 kanji sekaligus
|                      |
|  優勝                |
|                      |
+--- DANGER LINE ------+ <- nyampe sini = -1 nyawa
| [gaji]   [ekonomi]   | <- 4 tombol arti
| [juara]  [luka]      |
+----------------------+
```

### Escalation (makin tegang seiring waktu)
- **0-30 detik**: 1 kanji, jatuh pelan (warmup)
- **30-60 detik**: kadang 2 kanji bareng, agak cepetan
- **60-120 detik**: sampai 3 kanji, mode chaos
- **Tiap 45 detik**: **BOSS WAVE** = 1 kanji gede jatuh super pelan, tapi 4 opsi jawabannya semua mirip-mirip (susah), reward score x5

### Combo & Scoring
- Combo multiplier: x1 lalu x1.5 (3 streak) lalu x2 (6) lalu x3 (10) lalu x5 (20+, mode "blaze" efek api)
- **Speed bonus**: makin cepet tap setelah kanji muncul = makin gede poin
- Miss / salah = combo **reset ke 0**
- Base poin: ~10 per kanji, dikali multiplier + speed bonus

### Power-ups (rare drops, opsional, bisa fase 2)
- **Slow Time** = 5 detik semua kanji jatuh setengah kecepatan
- **Clear All** = semua kanji yang lagi jatuh langsung meledak
- **Extra Life** = +1 nyawa (max 3)
- **Combo Shield** = 1x miss nggak reset combo

### Mode Variasi
- **Meaning Rain** (default): kanji jatuh lalu tebak artinya (Indonesia)
- **Reading Rain**: kanji jatuh lalu tebak bacaan hiragana
- **Reverse Rain**: arti (Indonesia) jatuh lalu tebak kanji-nya

### Kenapa Addictive
- Feedback loop cepet (~2 detik per keputusan)
- Screen shake, particle explosion, combo counter makin flashy
- Sesi pendek 2-5 menit, gampang "one more run"
- High score chase + peripheral vision training

---

## 3. Arah Desain (Visual)

- **Dark neon aesthetic**: background gelap, kanji dengan glow
- Konsisten sama style file review Harvin, versi "arcade":
  - Font Jepang: `Noto Serif JP` / `Noto Sans JP`
  - Font UI/angka: `Inter`
  - Warna: oranye `#ff6b47` (primary), teal `#4ecdc4`, gold `#ffd93d` (combo/score), merah `#ff4757` (danger/nyawa), hijau `#51cf66` (bener)
- **BGM optional** (jangan auto-play sound)
- Feedback: particle burst pas bener, shake pas salah, floating "+poin"

---

## 4. Constraint Teknis

- **Satu file HTML self-contained**, offline-ready (CSS/JS inline, no external deps kecuali Google Fonts)
- **Mobile-first** (Harvin main di HP), portrait, `touch-action:manipulation`, `user-scalable=no`
- **Boleh pakai localStorage** karena ini file HTML mandiri (BUKAN artifact claude.ai). Buat simpan high score, best combo, total games, best rank. (Kalau di-render sebagai artifact claude.ai, localStorage nggak jalan, tapi buat file download standalone aman.)
- Simpan + present ke `/mnt/user-data/outputs/`. Naming saran: `kanji-rain.html`

### PENTING - Bug pattern yang harus dihindari
JANGAN pakai tanda kutip ganda di dalam JS string yang juga dibuka pakai kutip ganda, bikin `SyntaxError: Unexpected identifier`. Pakai kurung Jepang 「」 atau petik tunggal di dalam field string. Selalu validasi JS pakai `node --check` sebelum finalisasi. (Ini pernah kejadian di file review dan harus di-hotfix.)

---

## 5. Sistem Rank (saran)

Belt system judo (progression & achievement feel):
`白帯 (putih) lalu 黄帯 (kuning) lalu 緑帯 (hijau) lalu 青帯 (biru) lalu 茶帯 (coklat) lalu 黒帯 (hitam) lalu 師範 (master)`
Naik rank berdasarkan score threshold. Munculin animasi "昇級 PROMOTION" pas naik belt.

---

## 6. Fitur yang Udah Diputusin vs Masih Terbuka

**Udah diputusin:**
- Game = Kanji Rain (arcade tap-based)
- Mobile-first
- Pakai vocab dari semua sesi review Harvin (dataset di bawah)
- Fokus 1 game polished dulu (bukan hub multi-game)

**Masih terbuka (tanya Harvin di sesi baru):**
- Mode mana yang diprioritasin dulu: Meaning / Reading / Reverse? (default: Meaning)
- Power-ups masuk v1 atau fase 2?
- Sound effect / BGM atau silent?
- Rank belt system dipakai atau simple high-score aja?

---

## 7. Dataset Vocab (127 kata, konsolidasi semua sesi)

Dari sesi 14 Juni, 8 Juli, 12 Juli, 15 Juli, 19 Juli 2026. Sudah dedupe. Field: `k`=kanji, `r`=reading (hiragana), `m`=arti (Indonesia, English), `n3:1`=kata level N3 (sisanya N4).

Meaning Rain: `k` lalu pilih `m`. Reading Rain: `k` lalu pilih `r`. Reverse Rain: `m` lalu pilih `k`. Distractor (pilihan salah) ambil random dari kata lain di dataset.

```javascript
const VOCAB = [
  {k:"家具",r:"かぐ",m:"furnitur, furniture"},
  {k:"給料",r:"きゅうりょう",m:"gaji, salary"},
  {k:"郊外",r:"こうがい",m:"pinggiran kota, suburbs"},
  {k:"立入禁止",r:"たちいりきんし",m:"dilarang masuk, no entrance"},
  {k:"操作",r:"そうさ",m:"pengoperasian, operation"},
  {k:"輸出",r:"ゆしゅつ",m:"ekspor, exporting"},
  {k:"輸入",r:"ゆにゅう",m:"impor, importing"},
  {k:"賛成",r:"さんせい",m:"setuju, agreement"},
  {k:"贈る",r:"おくる",m:"memberi hadiah, to give (as a gift)"},
  {k:"遠慮",r:"えんりょ",m:"sungkan/menahan diri, restraint"},
  {k:"割る",r:"わる",m:"memecahkan, to break/crack"},
  {k:"騒ぐ",r:"さわぐ",m:"berisik/ribut, to make noise"},
  {k:"盗む",r:"ぬすむ",m:"mencuri, to steal"},
  {k:"虐める",r:"いじめる",m:"mem-bully, to bully/abuse"},
  {k:"中止",r:"ちゅうし",m:"pembatalan, suspension"},
  {k:"優勝",r:"ゆうしょう",m:"juara, winning a championship"},
  {k:"柔道",r:"じゅうどう",m:"judo"},
  {k:"お凸",r:"おでこ",m:"dahi, forehead"},
  {k:"身長",r:"しんちょう",m:"tinggi badan, height"},
  {k:"健康",r:"けんこう",m:"kesehatan/sehat, health(y)"},
  {k:"痩せる",r:"やせる",m:"kurus/turun berat badan, to lose weight"},
  {k:"調子",r:"ちょうし",m:"kondisi, condition"},
  {k:"治る",r:"なおる",m:"sembuh, to heal/recover"},
  {k:"お見舞い",r:"おみまい",m:"menjenguk orang sakit, sick visit"},
  {k:"様子",r:"ようす",m:"keadaan/situasi, appearance/situation"},
  {k:"以下",r:"いか",m:"~ ke bawah, ~ or less"},
  {k:"厚い",r:"あつい",m:"tebal, thick"},
  {k:"起こる",r:"おこる",m:"terjadi, to occur"},
  {k:"誘う",r:"さそう",m:"mengajak, to invite"},
  {k:"機会",r:"きかい",m:"kesempatan, chance/opportunity"},
  {k:"諦める",r:"あきらめる",m:"menyerah, to give up"},
  {k:"是非",r:"ぜひ",m:"pasti/tentu, certainly"},
  {k:"やっと",r:"やっと",m:"akhirnya, at last/finally"},
  {k:"どうも",r:"どうも",m:"entah kenapa/sepertinya, somehow"},
  {k:"または",r:"または",m:"atau, or"},
  {k:"規則",r:"きそく",m:"peraturan, rule/regulation"},
  {k:"遅刻",r:"ちこく",m:"terlambat, being late"},
  {k:"翻訳",r:"ほんやく",m:"terjemahan, translation"},
  {k:"混ぜる",r:"まぜる",m:"mencampur, to mix"},
  {k:"物価",r:"ぶっか",m:"harga barang/biaya hidup, cost of living"},
  {k:"喧嘩",r:"けんか",m:"pertengkaran, fight"},
  {k:"別れる",r:"わかれる",m:"berpisah/putus, to separate"},
  {k:"顎",r:"あご",m:"dagu/rahang, chin/jaw"},
  {k:"怪我",r:"けが",m:"cedera/luka, injury"},
  {k:"見付ける",r:"みつける",m:"menemukan, to find"},
  {k:"しっかり",r:"しっかり",m:"dengan kuat/sungguh-sungguh, firmly"},
  {k:"かなり",r:"かなり",m:"cukup/lumayan, pretty/quite"},
  {k:"勿論",r:"もちろん",m:"tentu saja, of course"},
  {k:"やはり",r:"やはり",m:"ternyata memang, as expected"},
  {k:"一生懸命",r:"いっしょうけんめい",m:"mati-matian/sekuat tenaga, with all one's might"},
  {k:"植える",r:"うえる",m:"menanam, to plant"},
  {k:"石油",r:"せきゆ",m:"minyak bumi, oil/petroleum"},
  {k:"政治",r:"せいじ",m:"politik, politics"},
  {k:"渡す",r:"わたす",m:"menyerahkan, to hand/give"},
  {k:"合図",r:"あいず",m:"isyarat/sinyal, sign/signal"},
  {k:"汚れる",r:"よごれる",m:"menjadi kotor, to be/get dirty"},
  {k:"歌舞伎",r:"かぶき",m:"kabuki (teater tradisional Jepang)"},
  {k:"録画",r:"ろくが",m:"merekam video, recording"},
  {k:"お尻",r:"おしり",m:"pantat, butt"},
  {k:"体重",r:"たいじゅう",m:"berat badan, (body) weight"},
  {k:"塗る",r:"ぬる",m:"mengoles, to apply"},
  {k:"入院",r:"にゅういん",m:"rawat inap, hospitalization"},
  {k:"空く",r:"あく",m:"kosong/tersedia, to be vacant"},
  {k:"放送",r:"ほうそう",m:"siaran, broadcast"},
  {k:"約束を破る",r:"やくそくをやぶる",m:"melanggar janji, to break a promise"},
  {k:"都合",r:"つごう",m:"jadwal/kecocokan waktu, convenience/schedule"},
  {k:"詰まらない",r:"つまらない",m:"membosankan, boring"},
  {k:"がっかり",r:"がっかり",m:"kecewa, disappointment"},
  {k:"大抵",r:"たいてい",m:"biasanya, usually"},
  {k:"偶に",r:"たまに",m:"sesekali, occasionally"},
  {k:"決して",r:"けっして",m:"tidak akan pernah (+negatif), never"},
  {k:"ちっとも",r:"ちっとも",m:"sedikit pun tidak (+negatif), not even a little"},
  {k:"中々",r:"なかなか",m:"susah untuk (+negatif) / lumayan, (not) really"},
  {k:"直接",r:"ちょくせつ",m:"langsung, direct(ly)"},
  {k:"それなら",r:"それなら",m:"kalau begitu, if so/then"},
  {k:"親戚",r:"しんせき",m:"saudara/kerabat, relatives"},
  {k:"次女",r:"じじょ",m:"anak perempuan kedua, second daughter",n3:1},
  {k:"支度",r:"したく",m:"persiapan, preparations"},
  {k:"贈り物",r:"おくりもの",m:"hadiah, gift"},
  {k:"似ている",r:"にている",m:"mirip, to resemble"},
  {k:"講義",r:"こうぎ",m:"kuliah, lecture"},
  {k:"成績",r:"せいせき",m:"nilai/prestasi, grades"},
  {k:"叱る",r:"しかる",m:"memarahi, to scold"},
  {k:"営業",r:"えいぎょう",m:"penjualan/sales"},
  {k:"計算",r:"けいさん",m:"perhitungan, calculation"},
  {k:"休憩",r:"きゅうけい",m:"istirahat, break"},
  {k:"看護師",r:"かんごし",m:"perawat, nurse"},
  {k:"火傷",r:"やけど",m:"luka bakar, burn"},
  {k:"紅葉",r:"こうよう",m:"daun musim gugur, autumn foliage"},
  {k:"折る",r:"おる",m:"mematahkan/melipat, to break/fold"},
  {k:"割れる",r:"われる",m:"pecah, to be shattered"},
  {k:"それに",r:"それに",m:"lagipula, besides"},
  {k:"熱する",r:"ねっする",m:"memanaskan, to heat",n3:1},
  {k:"焦げる",r:"こげる",m:"gosong, to burn/char",n3:1},
  {k:"味噌汁",r:"みそしる",m:"sup miso, miso soup"},
  {k:"お代わり",r:"おかわり",m:"nambah (porsi), refill",n3:1},
  {k:"お結び",r:"おむすび",m:"nasi kepal, rice ball",n3:1},
  {k:"番組",r:"ばんぐみ",m:"acara TV, program"},
  {k:"両方",r:"りょうほう",m:"kedua-duanya, both"},
  {k:"ところで",r:"ところで",m:"ngomong-ngomong, by the way"},
  {k:"原料",r:"げんりょう",m:"bahan mentah, raw materials"},
  {k:"首相",r:"しゅしょう",m:"perdana menteri, prime minister"},
  {k:"手袋",r:"てぶくろ",m:"sarung tangan, glove"},
  {k:"倍",r:"ばい",m:"kali lipat, times/double"},
  {k:"詳しい",r:"くわしい",m:"rinci/detail, detailed"},
  {k:"減る",r:"へる",m:"berkurang, to decrease"},
  {k:"外れる",r:"はずれる",m:"terlepas/meleset, to come undone"},
  {k:"留守",r:"るす",m:"tidak di rumah, being away"},
  {k:"屋上",r:"おくじょう",m:"atap gedung, roof"},
  {k:"楽な",r:"らくな",m:"nyaman/santai, comfortable"},
  {k:"失敗",r:"しっぱい",m:"kegagalan, failure/mistake"},
  {k:"両替",r:"りょうがえ",m:"menukar uang, (money) exchange"},
  {k:"泊まる",r:"とまる",m:"menginap, to stay"},
  {k:"玩具",r:"おもちゃ",m:"mainan, toy"},
  {k:"教会",r:"きょうかい",m:"gereja, church"},
  {k:"禁煙",r:"きんえん",m:"dilarang merokok, no smoking"},
  {k:"津波",r:"つなみ",m:"tsunami"},
  {k:"滑る",r:"すべる",m:"terpeleset/tergelincir, to slip"},
  {k:"経済",r:"けいざい",m:"ekonomi, economy"},
  {k:"呉れる",r:"くれる",m:"memberi (kepadaku), to give (to me)"},
  {k:"胃",r:"い",m:"lambung, stomach (organ)"},
  {k:"亡くなる",r:"なくなる",m:"meninggal dunia, to pass away"},
  {k:"指輪",r:"ゆびわ",m:"cincin, ring"},
  {k:"丁度いい",r:"ちょうどいい",m:"pas banget, just right"},
  {k:"汚い",r:"きたない",m:"kotor/berantakan, dirty/messy"},
  {k:"浅い",r:"あさい",m:"dangkal, shallow"},
  {k:"暫く",r:"しばらく",m:"sebentar/beberapa saat, for a while"}
];
```

---

## 8. Catatan Tambahan

- Ada draft awal game "漢字道場 (Kanji Dojo)" versi Combo Arcade (bukan Rain) di `kanji-dojo.html`. Bisa jadi **referensi kode** buat: struktur HUD, combo system, particle burst, rank belt, localStorage wrapper, floating points. Mekanik intinya beda (Dojo = quiz statis 4 pilihan + timer; Rain = kanji jatuh). Ambil komponen relevan aja.
- Grammar drilling BUKAN fokus game ini (game buat vocab/kanji recognition). Grammar tetep lewat file cerita review harian.
- Kandidat game berikutnya setelah Kanji Rain: **Reading Type** (MonkeyType-style, ketik hiragana dari kanji, bagus buat active recall & Reading section, lebih enak di desktop).

---

*Handover disiapin akhir sesi 19-20 Juli 2026. Semua file review harian ada di `/mnt/user-data/outputs/`.*
