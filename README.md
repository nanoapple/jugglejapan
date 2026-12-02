# JuggleJapan

Japanese, one pattern at a time. 日本語を、もっと楽しく。

A personal Japanese learning lab organised as **Journey 01 — Road to N3**: 60 stable
stages (N5 · Foundations, N4 · Expansion, N3 · Integration) that you can visit in any
order. There are no locks, deadlines or streaks. Each stage has six core modules
(Initial Learning, Reinforcement, World 1.1, World 2.1, World 3.1, Review & Assessment),
and the three Worlds (Japan Explorer, Manga Decoder, Inner Voice) grow inside every stage.

Progress is simply completed stages / 60, marked by you and stored in your browser.
The stages are JuggleJapan's own framework, not an official JLPT syllabus. See
[the curriculum](docs/CURRICULUM.md) and [the architecture notes](docs/ARCHITECTURE.md).

Navigation: **Journey | Worlds | Toolbox | Review | Journal**, plus search and reading
settings (表示と音声) in the header.

## Run in GitHub Codespaces

Open the repository in a Codespace, then in the terminal at the repository root:

```sh
python3 scripts/build_index.py
python3 scripts/validate_content.py
python3 -m http.server 8000
```

In the **Ports** tab, open the forwarded port 8000 in a browser (or use the
Codespaces notification to open it). Locally, visit `http://localhost:8000/`.
Use an HTTP server rather than opening `index.html` directly: browsers generally
block local-file fetches. Hash links work under a static hosting subpath and
survive refresh. This project does not deploy itself.

## Deploy to Cloudflare

`wrangler.jsonc` publishes the repository as static assets on Cloudflare
Workers (no build command; deploy command `npx wrangler deploy`).
`.assetsignore` keeps sources such as `content/`, `scripts/` and `docs/` out of
the published site. There is no build step on Cloudflare, so after changing
content run `python3 scripts/build_index.py` and commit `data/index.json`.

## Add a discovery

Read [the content guide](docs/CONTENT_GUIDE.md), search the existing records,
and extend a related note or add a new structured JSON record. Add only genuine
examples and learning history; link existing IDs instead of duplicating records.
Rebuild and validate the index with the commands above. No homepage or
navigation edits should be necessary for a new note.

Display preferences are saved in browser local storage where available. English
explanations are available by hover, keyboard focus, or tap on annotated phrases.
Speech requires a Japanese voice installed in the browser or operating system.
Its speed (slow by default) can be changed under “Reading & voice” and is remembered.
MathJax is loaded optionally from a CDN for LaTeX; when offline or blocked the
original formula text remains readable. No API key or account is required.
