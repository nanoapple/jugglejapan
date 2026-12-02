# Changelog

## Unreleased

- Vocabulary tiles now fill the full content width and keep each word on one line
  (long words get a slightly smaller size).
- More reliable speech: accept Japanese voices reported as ja_JP (Android), speak while
  the voice list is still loading, work around Chrome dropping speech after cancel() or
  a background tab, and add a Japanese voice picker to the reading preferences.
- Build Stage 04 Combined Sounds & Morae (拗音・促音・長音): all six core modules, a
  Mora counter tool, a mora-rhythm knowledge note and 43 vocabulary records.
- Kana grids and quizzes accept `set: "youon"` (combined sounds, ya/yu/yo columns); new
  quiz mode `mora-count`.
- Build Stage 03 Voiced & Semi-voiced Sounds (濁音・半濁音): all six core modules, a
  Dakuten transformer tool, a rendaku knowledge note and 41 vocabulary records
  (minimal pairs, station signs, voiced manga sound effects, self-talk words).
- Kana grids and kana quizzes accept `set` (`basic`, `voiced`, `all`); new quiz mode
  `kana-voice` asks for the result of adding ゛ or ゜.
- Add `wrangler.jsonc` and `.assetsignore` to deploy the static site on Cloudflare Workers.

## 0.2.0 — Kawaii look and slower voice

- Restyle the site with a soft, rounded, kawaii Japanese theme (sakura, matcha,
  sora and yuzu tones, seigaiha wave trims, sticker-like cards).
- Add original inline SVG icons (onigiri, sakura, torii, cat, moon, daruma,
  dango, bento, fan, lantern, brush, furin) in `assets/js/icons.js`.
- Slow the default speech rate to 0.7 and add a remembered voice-speed control
  in the reading preferences panel.

## 0.1.0 — Foundation

- Introduce a static, discovery-driven Japanese learning notebook with shared
  knowledge, worlds, search, reading preferences and accessible explanations.
- Add the initial learning records, journal, error notebook and four interactive labs.
- Add content indexing and validation, Codespaces instructions and agent guidance.
