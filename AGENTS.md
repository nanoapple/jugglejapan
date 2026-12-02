# JuggleJapan agent guide

JuggleJapan is a personal Japanese learning lab built around **Journey 01 — Road to N3**:
60 stable stages, free to visit in any order, with three Worlds running through every stage.
Stable journey. Flexible learning. Expanding worlds. Learning always takes priority over development.

## Permanent rules
- Maintain Journey 01 as a stable 60-stage structure (`data/stages.json`). Never renumber or rename stage or module IDs (`j01-s014`, `j01-s014-w2-03`).
- Never impose deadlines, time targets, streaks, countdowns or completion-date predictions.
- Never lock stages behind prerequisites. Prerequisites are recommendations only; any stage can be visited at any time.
- Keep the learner's current main stage separate from the stage they are viewing.
- Every stage has six core modules: Initial Learning, Reinforcement, W1.1, W2.1, W3.1, Review & Assessment. Integrate all three Worlds from Stage 01.
- Worlds expand without limit inside each stage (W1.2, W2.3, …). Extension modules never reduce existing completion progress.
- Never fabricate learning history or progress. Completion only comes from the learner's own marks; page visits never complete anything. Never confuse content availability with learning completion.
- Preserve all existing learning records and the learner's localStorage keys (`jugglejapan-*`), and keep JSON export/import working.
- Reuse existing knowledge, vocabulary and example records by ID instead of duplicating them. A record may appear in several stages but has one home.
- Preserve the current kawaii visual design and shared components (vocabulary tiles, English hover/tap/focus explanations, furigana only over kanji, grammar colour coding, slow adjustable speech). Avoid redesigns during routine content updates.
- Validate Japanese grammar, readings and translations. Label informal, rude, dramatic, gendered and manga-specific registers. Manga examples are original and must never be presented as real dialogue; do not copy manga text or images.
- Mark mathematical models as simplified teaching models, not complete linguistic rules. Distinguish morphology, syntax, semantics and pragmatics where it matters.
- Do not claim the stages are an official JLPT syllabus or that finishing them guarantees passing N3.
- Keep the architecture lightweight: static HTML/CSS/vanilla JS, JSON content, Python standard library scripts. No frameworks, accounts, databases or paid APIs.
- After every content change run `python3 scripts/build_index.py` and `python3 scripts/validate_content.py`, and commit `data/index.json` (the site deploys with no build step). Update CHANGELOG.md for meaningful changes.

## Adding something the learner studied
Example: “今天学习了一个关于否定的漫画句子，请添加到 Stage 14 的 World 2。”
1. Read Stage 14 in `data/stages.json` and list `content/modules/stage-14/`.
2. Find the highest existing World 2 sequence and use the next one (`w2-02.json` exists → create `w2-03.json`).
3. Create the module with `id` `j01-s014-w2-03`, `stage_id`, `kind: "world"`, `world: 2`, `sequence: 3`, `display_code: "W2.3"`, `core: false`, bilingual `title`, `register` where relevant, dates and `blocks` (see docs/CONTENT_GUIDE.md).
4. Add Japanese, readings, English and Chinese, grammar segments and notes; add new vocabulary or examples as separate records and link them by ID.
5. Rebuild and validate. Navigation, Worlds, search and review pick the module up automatically; do not edit pages by hand.
6. Do not change other stages, existing modules or anyone's completion state, and do not redesign the site.

If no stage is named, recommend the best-fitting stage, give it one primary home, and cross-link other stages through `related_knowledge_ids` or related modules. Also update the journal when the learner shares a real discovery.
