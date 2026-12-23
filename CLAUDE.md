# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Bilingual (EN/PL) single-page portfolio: Astro, with React used only inside the demos. Live at https://hubertmaka.github.io.

## Commands

```bash
npm run dev       # http://localhost:4321, shows markers for missing facts
npm run build     # astro check (types) + production build to dist/
npm test          # node:test on tests/*.test.ts
node --test tests/forest.test.ts                            # one file
node --test --test-name-pattern="both languages" tests/content.test.ts   # one test
```

- Run `npm run build` before `npm test`. The check for placeholders and dead links reads `dist/`: it is skipped without a build and checks old pages after a stale one.
- There is no linter or formatter; `astro check` is the only static check.
- Tests import `.ts` files directly through Node's type stripping, so modules they reach need explicit `.ts` import extensions and only erasable TypeScript syntax (no enums).
- CI (`.github/workflows/deploy.yml`, Node 24) builds, then tests, on pull requests and `main`. **A push to `main` deploys the site.**

## Architecture

**One page, two languages.** `src/pages/index.astro` and `src/pages/pl/index.astro` both render `src/components/Portfolio.astro` with a different `lang`, which is passed down as a prop to every component and demo. `src/layouts/Base.astro` holds the head, SEO and fonts.

**Content is separate from markup.** The page's texts are in `src/content/site.ts` as `{ en, pl }` objects; always fill both. Facts not known yet are wrapped in `todo(en, pl)`: they appear in dev and are left out of production. To publish one, replace the whole `todo(...)` call. Never invent a value for one.

**A project's `id` ties its parts together.** An entry in `projects` supplies the text, the section anchor, the drawing `src/art/<id>.svg`, and the match in `Portfolio.astro` that mounts its demo. A project with `status` shows what works and what comes next instead of a demo (culinary agent). Entries in `future` are planned projects; each has a drawing too. Adding or renaming a project means changing all of them.

**Demos** are React islands in `src/demos/`, hydrated with `client:visible` (the opening `HeroSlider` uses `client:load`). There is no backend: they either replay recorded results or compute in the browser.

- Recorded: speech audio and spectrograms in `public/`, the model comparison, post-quantum timings, gesture matrix and results of both gesture networks in `src/data/`, frames of the webcam app in `public/gestures/`.
- Live: ML-KEM and the phishing Random Forest.
- Every demo must say on the page what is live and what is recorded or simulated (`note` in `site.ts`).

**Phishing model.** `src/lib/links.ts` ports the Python feature extraction and `src/lib/forest.ts` runs the exported `public/models/forest.dat`. The port must match Python's counts exactly, quirks included, because the forest was trained on them; do not "fix" odd-looking patterns. `tests/forest.test.ts` compares both with known Python and scikit-learn answers. Set `FOREST_PARITY` to the full file written by `scripts/export_forest.py` to check thousands more links.

## Data and quoted numbers

- `scripts/*.py` generate the line drawings, spectrograms and audio, webcam frames, `src/data/models.json` and the forest. They take paths to other repositories or files as arguments (see the usage line in each); regenerate their output rather than editing it by hand.
- Numbers in the thesis and post-quantum texts are checked against `src/data/` by `tests/content.test.ts`. Change the data and both languages together (Polish uses a decimal comma).
- `models.json` has nine entries: eight models plus the unprocessed input, `X_noisy`. That input was scored without gaps on only 290 files, so before/after figures use the `paired` values, not the mean of all 597.
- PESQ/STOI/SI-SDR and processing time are left out of the comparison on purpose; `docs/design.md` explains why.
- Recordings in `public/audio` are CC BY-NC 4.0; keep the credits.

## Design

Read `docs/design.md` before visual changes. Styles and tokens are in `src/styles/site.css`. Every colour token is written `--name: light-dark(#light, #dark)`; `tests/theme.test.ts` reads that form and checks contrast in both themes.

- Solid blue means signal (clean, correct, verified). Sand hatching means noise (noisy, wrong, altered). Keep the hatching, so the meaning does not depend on colour.
- `--blue` is only for the main button under white text; use `--signal` for chart marks and `--link` for underlines.
- Drawings in `src/art/` carry no colours of their own, so they follow the theme.
