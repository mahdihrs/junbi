# 準備 · Junbi

Koleksi game HTML self-contained buat drill JLPT N4. Mobile-first, offline-ready, single-file.

**Live:** [mahdihrs.github.io/junbi](https://mahdihrs.github.io/junbi/)

## Games

| Game | File | Fokus |
|------|------|-------|
| **Kanji Rain** 漢字レイン | [`kanji-rain.html`](kanji-rain.html) | Vocab + kanji recognition (arcade) |
| **Sentence Puzzle** 文パズル | [`sentence-puzzle.html`](sentence-puzzle.html) | Grammar N4 (kalimat) |

## Data

- **`vocab-n4.json`** — 914 entri N4 dari Ankidrone Essentials V8 (Tango N4). Source of truth buat semua game vocab-shaped.
- **`sync-vocab.js`** — script build: baca `vocab-n4.json`, project ke shape masing-masing game, inline di antara marker `/* VOCAB_START */ ... /* VOCAB_END */`.

Setiap game punya "recipe" sendiri di `sync-vocab.js` (Kanji Rain butuh `{k, r, m}`, game lain nanti bisa butuh field yang beda). Game tetap self-contained — nggak load JSON pas runtime (biar jalan di `file://` mobile Safari).

## Workflow

```bash
# Edit vocab
$EDITOR vocab-n4.json

# Sync ke semua game
node sync-vocab.js
```

## Schema `vocab-n4.json`

```json
{
  "id": "0008-01",
  "k": "今度",
  "r": "こんど",
  "m_id": "",
  "m_en": "recently; lately; the other day.",
  "pitch": "コꜜンド",
  "pitch_num": "1",
  "example_jp": "今度のテストは迚も難しかった。",
  "example_en": "The test this time was really difficult.",
  "notes": "今度[こんど] can be used to mean ① this time or now and ② next or next time."
}
```

Multi-sense entries (`今度[2]`, `今度[3]` di Anki) di-split jadi ID `0008-01` / `0008-02`. Kanji Rain merge lagi pas sync (join meanings dengan ` | `).

## Constraints

- Single-file HTML, offline-ready
- Mobile-first (portrait)
- Cuma boleh external dep = Google Fonts
- localStorage OK buat high score / settings

## Handover

Konteks awal proyek + spek Kanji Rain: [`kanji-rain-handover.md`](kanji-rain-handover.md)
