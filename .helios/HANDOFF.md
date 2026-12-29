# Repo Session Handoff — Comet

- **Date**: 2026-12-29
- **Outgoing Agent**: Antigravity
- **Session Goal**: Ship cloud env setup, study/exam/file/search/CI upgrades, Orbit-inspired Beta UI, and design & save the finalized plan for the Obsidian ↔ Comet Bridge, Astrolabe parser, Ultra Summarize, and desktop 2-column layouts.

## Completed
- **PR #21** (`chore/agent-environment-setup`, merged): Added `.agents/environment.json` to auto-install Playwright, Chromium, and Firebase Firestore emulator in cloud VMs.
- **PR #22** (`feat/comet-improvements`, merged): Added leech detection (`C.leech`, `Hard` filter & dialog prompt), image occlusion (`occ`, up to 5 tap-to-reveal boxes), confusable-pair tracking (`C.confused`, `mix`), per-exam FSRS retention (`0.94` via Settings), exam sheet cross-out/flag/guess (`cut`, `flag`, `guess` feeding Refresher Sheet & Quick Drills), stratified 350-card exam sampling (`C.sampleExam`), `.docx` & multi-PDF import (`C.docx`), cross-module search, configurable Gemini models in `setup.json`, 30-day backup reminder (`lastBackup`), and PR CI (`.github/workflows/test-comet.yml`).
- **PR #23** (`feat/beta-ui`, merged, deployed to `hello-comet.web.app`): Added Orbit-inspired Beta UI behind **Settings → Look → New layout (beta)** (`keep.get('betaUi') !== 'off'`, default ON, instant revert): collapsible `76px`/`216px` icon rail (no top `Comet` wordmark), slim top Level bar + `/` search on Home, compact 14-day FSRS forgetting curve card on Home, `N due` pills, `~N min` & `N hard` hero indicators, `1040px` desktop canvas, and desktop round keyboard hints via CSS `attr(data-k)`.
- **Next Feature Plan Finalized & Saved** (`.helios/PLAN_OBSIDIAN_BRIDGE.md`):
  - Colored Subject dropdown (`SubjectPick`) with colored dots in trigger and options.
  - Astrolabe-aware `.md` parser (`C.astrolabe(md)`) & Gemini rules for DSM-5-TR, Case, Table, Flow, Board, callouts (`[!exam]`, `[!important]`, `[!question]`, etc.), and `★` core symptoms.
  - **Notes** tab (Obsidian ↔ Comet Bridge): read-only in-app preview + **Open in Obsidian** (`obsidian://...`), bidirectional `cometDecks/<modId>.src` links (`No deck` / `Linked · N cards` / `Updated`), and 1-click **Ultra summarize** saving `<Note Name> - Summary.md` into `<Subject Folder>/Summary/`.
  - Desktop 2-column layouts (`>= 900px`): **Add cards** (30/70: inputs left, progress & Check the cards right), **Subjects** (30/70: subjects list left, upcoming quizzes/exams countdown + modules grid right), and **Module View** (65/35: Cards left, Path + Memory retention curve stacked right).

## Key Decisions Made
- Beta UI is scoped under `.shell.beta` so unchecking **Settings → Look → New layout (beta)** restores classic Comet pixel-for-pixel.
- Keyboard hints use CSS `content: attr(data-k)` on empty `aria-hidden` `<kbd>` elements; collapsed rail omits `.lbl` spans from DOM; `.cutbtn` uses `<span role="button">` to keep `.opts button` 1:1 with exam choices.
- Obsidian Bridge stays **strictly read-only** for browsing/previewing (no inline editing inside Comet); `readwrite` permission is requested only on demand when clicking **Ultra summarize** to write `<Subject Folder>/Summary/<Note Name> - Summary.md`.

## Files Touched
- `.helios/PLAN_OBSIDIAN_BRIDGE.md`, `.helios/HANDOFF.md`, `.helios/STATE.md` (this checkpoint)
- Previous PRs #21–#23: `.agents/environment.json`, `.github/workflows/test-comet.yml`, `README.md`, `tests/logic.test.js`, `tests/app.test.js`, `web/public/{setup.json,logic.js,ai.js,add.js,app.js,home.js,round.js,exam.js,refresh.js,index.html}`

## Open Questions / Blockers
- None. `main` is clean and all tests (`tests/run.sh`) pass.

## Exact Next Step for Incoming Agent
1. Implement `.helios/PLAN_OBSIDIAN_BRIDGE.md` on a new feature branch (e.g. `feat/obsidian-bridge-layouts`), covering `web/public/{logic.js,ai.js,vault.js,add.js,home.js,app.js,index.html}`, `README.md`, `tests/logic.test.js`, and `tests/app.test.js`.
2. Run `tests/quick.sh` and `tests/run.sh` to verify all unit, Playwright, dark mode, and mobile overflow checks pass before opening a PR.
