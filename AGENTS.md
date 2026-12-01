# JuggleJapan agent guide

- Preserve the discovery-driven philosophy. Do not introduce a fixed curriculum,
  unlocking, or completion percentages. Learning always takes priority over development.
- Learning content follows the user's actual discoveries; never invent learning
  history, statistics, references, or citations.
- Search for existing related records first. Extend an existing record where
  appropriate instead of duplicating it. Keep knowledge, vocabulary, examples,
  journal entries, and errors logically separate and maintain valid cross-reference IDs.
- Preserve the global visual design and reuse shared components. All annotated
  Japanese content should support English hover and mobile tap explanations.
- Validate Japanese grammar and translations before publication. Clearly mark
  pedagogical models as simplified, not complete linguistic rules. Label informal,
  rude, dramatic, and manga-specific expressions and distinguish them from everyday speech.
- Regenerate the content index after content changes and run
  `python3 scripts/validate_content.py`. Avoid unnecessary dependencies and
  architectural changes. Update CHANGELOG.md for meaningful changes.
- Do not delete or overwrite existing learning content unnecessarily.

When asked “把今天学习的内容添加到网站”, first understand the material and
search existing knowledge. Create or update structured records, add necessary
examples and English/Chinese explanations, choose relevant worlds, connect
related knowledge, and update the journal when appropriate. Rebuild the index
and verify the site. Do not redesign the website, change frameworks, or create
a complete new course unless explicitly requested.
