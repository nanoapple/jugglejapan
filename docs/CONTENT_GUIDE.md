# Content guide

Content is UTF-8 JSON, kept separate from presentation. IDs are stable, unique
strings; link existing IDs rather than copying the same record into each world.
Use real discoveries, verified Japanese and translations, and no fabricated
references or history. The `data` directory holds taxonomy, worlds and lab
metadata. Records live in the arrays in `content/knowledge.json`,
`content/vocabulary.json`, `content/examples.json`, `content/journal.json`,
and `content/errors.json`. See existing records for practical examples.
Individual record files may also be placed in the corresponding
`content/knowledge/`, `content/vocabulary/`, `content/examples/`,
`content/journal/`, or `content/errors/` directory.

Knowledge records contain `id`, bilingual `title`, `created_at`, `updated_at`,
`categories`, `tags`, `worlds`, `summary`, `blocks`, `related_ids`,
`vocabulary_ids`, `example_ids`, `lab_ids`, and `references`. Dates use
`YYYY-MM-DD`. Omit unnecessary blocks rather than creating empty lessons.
Supported block types include `heading`, `paragraph`, `callout`, `formula`,
`table`, and `matrix`. Tables use `headers` and `rows`; a formula can use
readable `text` or a `latex` string. Formulas are simplified teaching models,
not universal grammar rules.

Examples keep translations and register alongside manually checked `segments`.
Each meaningful segment may include `text`, `reading`, `romaji`, `english`,
`role`, and `ruby`. For accurate furigana, `ruby` is an array of
`{"base":"飲","reading":"の"}` and unannotated pieces such as
`{"base":"みました"}`; bases must join to the segment text. Keep particles
with the phrase they mark. The tooltip only uses explicitly supplied meanings,
not automatic translation. Vocabulary, examples, journal entries and errors
are separate records, connected through IDs.

After editing content:

```sh
python3 scripts/build_index.py
python3 scripts/validate_content.py
```

Run the site through `python3 -m http.server 8000`, and inspect the affected note,
links and interactions. Avoid adding invented dates, inaccessible placeholders,
or copyrighted source material without the user's contribution and permission.
