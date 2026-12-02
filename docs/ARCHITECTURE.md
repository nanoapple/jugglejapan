# Architecture

A dependency-free static site. Content is JSON; `scripts/build_index.py` merges it into
`data/index.json`, which the browser loads once. There is no server code and no build step
on the host (Cloudflare Workers serves the repository as static assets).

## Front end (`assets/js`)
| File | Role |
|---|---|
| `app.js` | Hash router, redirects from old routes, search, knowledge / journal / lab pages |
| `journey.js` | Journey home (summary, 60-stage map, stage panel), stage pages, Worlds, Toolbox, Review, progress backup |
| `blocks.js` | Block renderers: vocabulary tiles, kana matrix, look-alike pairs, quizzes, embedded notes and labs |
| `state.js` | Loaded index, stage and module lookups, where-is-this-record helpers |
| `progress.js` | Learning progress in localStorage, stage status, JSON export / import |
| `components.js` | DOM helper, reading preferences, tooltip, speech (Web Speech API, ja-JP) |
| `labs.js`, `compatibility.js`, `builder-model.js` | The four interactive labs |
| `icons.js` | Original inline SVG icons, including the juggling onigiri logo |

## Routes
`#/journey` (home), `#/journey/14` (home with Stage 14 in the panel), `#/stage/14`,
`#/stage/14/initial`, `#/stage/14/w2-03`, `#/worlds`, `#/worlds/manga`, `#/toolbox`,
`#/review`, `#/journal`, `#/knowledge/<id>`, `#/labs/<id>`, `#/search/<query>`.
Old routes redirect: `#/`, `#/home`, `#/today`, `#/map`, `#/learning-map` → Journey;
`#/labs` → Toolbox; `#/errors` → Review. Knowledge and lab links are unchanged.

## Progress model
Stored under `jugglejapan-journey`:
`current_stage`, `last_viewed_stage`, `last_viewed_module`, `completed_modules` (id → date),
`completed_stages` (manual marks), `assessments` (quiz results), `review_records`.
Reading preferences and speech rate keep their own `jugglejapan-*` keys.

- Stage status: completed when all six core modules are marked or the stage is marked by
  the learner; in progress when any module or check in it has a record; otherwise not started.
- Journey progress = completed stages / 60. It measures course structure, not ability.
- Extension modules are tracked but never count against a stage.
- Only developed modules can be marked; visiting never marks anything.
- Export writes all `jugglejapan-*` data to one JSON file; import restores it and keeps the
  previous state in `jugglejapan-backup-before-import`.

v0.2.0 had no progress tracking, so there was nothing to migrate; preferences and speech rate
are untouched.

## Validation
`scripts/validate_content.py` checks JSON hygiene, cross-references, exactly 60 stages with
stable IDs and levels, module IDs / slugs / display codes / core flags, block types and their
references, quiz modes, and that `data/index.json` matches the sources.
