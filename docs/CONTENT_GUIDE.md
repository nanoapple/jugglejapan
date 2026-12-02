# Content guide

Content is UTF-8 JSON, kept separate from presentation. IDs are stable and unique across
all collections. Use real discoveries, verified Japanese and translations, and no fabricated
references, history or progress.

## Where things live
| Path | Holds |
|---|---|
| `data/journeys.json` | Journey 01 and its three parts (N5, N4, N3) |
| `data/stages.json` | The 60 fixed stages: id, number, level, titles, math helper, objectives, recommended prerequisites, related knowledge and labs |
| `data/worlds.json` | The three Worlds (1 Japan Explorer, 2 Manga Decoder, 3 Inner Voice) |
| `data/taxonomy.json`, `data/labs.json` | Categories and interactive tools |
| `content/modules/stage-NN/*.json` | Stage modules, one file each, only when real content exists |
| `content/knowledge.json`, `vocabulary.json`, `examples.json`, `journal.json`, `errors.json` | Shared records (or one file per record in `content/<kind>/`) |

Do not create empty placeholder files: a core module with no file is shown as “not yet developed”.

## Stage modules
File name = slug: `initial.json`, `reinforcement.json`, `review.json`, or `wW-SS.json` for Worlds
(`w1-01.json` is W1.1, `w2-03.json` is W2.3).

```json
{
  "id": "j01-s014-w2-03", "stage_id": "j01-s014", "kind": "world",
  "world": 2, "sequence": 3, "display_code": "W2.3", "core": false,
  "title": { "en": "A Warrior's Determination", "zh": "战士的决心" },
  "summary": "One line shown in lists.", "register": "dramatic",
  "created_at": "2026-12-02", "updated_at": "2026-12-02",
  "vocabulary_ids": [], "example_ids": [], "related_knowledge_ids": [], "lab_ids": [],
  "blocks": []
}
```
`core` is true only for initial, reinforcement, review and the first module of each World.
The validator checks the ID, slug, display code, core flag and every reference.

## Blocks
| type | fields |
|---|---|
| `heading` | `text` |
| `paragraph`, `callout` | `text` (English) and optional `zh` (Chinese, toggled by the 中文 preference) |
| `formula` | `text` or `latex`; always shown as a simplified learning model |
| `table` / `matrix` | `headers`, `rows`; a `Japanese` / `Example` column gets hover meanings |
| `list` | `items` |
| `vocab` | `ids` (vocabulary IDs), optional `title`; rendered as tappable tiles. Words with sounds taught after the current stage get a Preview badge automatically |
| `sentence` | an inline sentence with `japanese`, `segments`, translations (as in examples) |
| `example` | `id` of an example record |
| `knowledge` | `id` of a knowledge note, embedded in full (reuse, never copy) |
| `lab` | `id` of a lab, embedded and interactive |
| `kana-grid` | `script` (`hiragana`, `katakana`, `both`), `controls`, optional `set` (`basic` default, `voiced` for the G/Z/D/B/P rows, `all`, `youon` for combined sounds), `rows`, `hide_romaji` |
| `kana-pairs` | `pairs`: `[{ "chars": ["シ","ツ"], "note": "…", "zh": "…" }]` |
| `quiz` | `mode` (`kana-romaji`, `romaji-kana`, `listen-kana`, `hira-kata`, `kata-hira`, `kana-voice` (base kana ＋ ゛/゜ → result), `mora-count` (beats in kana-only words), `word-meaning`, `meaning-word`, `listen-word`), `title`, `count`, `script` and `set` for kana modes; vocabulary modes use `ids` or every word in the stage |
| `questions` | `title`, `items`: `[{ "prompt", "options", "answer" (index), "explain" }]` |

## Shared records
Knowledge records contain `id`, bilingual `title`, `created_at`, `updated_at`, `categories`,
`tags`, `worlds`, `summary`, `blocks`, `related_ids`, `vocabulary_ids`, `example_ids`,
`lab_ids` and `references`. Dates use `YYYY-MM-DD`.

Vocabulary records: `id`, `japanese`, `reading`, `romaji`, `english`, `chinese`, `worlds`, and
optional `kanji` and `note` (use the note for loanword meaning shifts or register).

Examples keep translations and register alongside manually checked `segments`. Each segment
may include `text`, `reading`, `romaji`, `english`, `role` and `ruby`. `ruby` is an array of
`{"base":"飲","reading":"の"}` and plain pieces such as `{"base":"みました"}`; bases must join to
the segment text. Furigana is only displayed over kanji. Keep particles with the phrase they
mark (私は / コーヒーを / 飲みました). The tooltip only uses explicitly supplied meanings.

## After editing
```sh
python3 scripts/build_index.py
python3 scripts/validate_content.py
python3 -m http.server 8000
```
Open the affected stage and module, check links, hover explanations and interactions, then
commit the content together with `data/index.json`.
