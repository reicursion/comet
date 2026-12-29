# Repo Session Handoff — Comet

- **Date**: 2026-12-29
- **Outgoing Agent**: Antigravity
- **Session Goal**: Set up cloud environment, implement study/exam/file/search/CI improvements, and ship Orbit-inspired Beta UI behind a Settings toggle.

## Completed
- **PR #21** (`chore/agent-environment-setup`, merged): Added `.agents/environment.json` to auto-install Playwright, Chromium, and Firebase Firestore emulator in cloud VMs.
- **PR #22** (`feat/comet-improvements`, merged): Added leech detection (`C.leech`, `Hard` filter & dialog prompt), image occlusion (`occ`, up to 5 tap-to-reveal boxes), confusable-pair tracking (`C.confused`, `mix`), per-exam FSRS retention (`0.94` via Settings), exam sheet cross-out/flag/guess (`cut`, `flag`, `guess` feeding Refresher Sheet & Quick Drills), stratified 350-card exam sampling (`C.sampleExam`), `.docx` & multi-PDF import (`C.docx`), cross-module search, configurable Gemini models in `setup.json`, 30-day backup reminder (`lastBackup`), and PR CI (`.github/workflows/test-comet.yml`).
- **PR #23** (`feat/beta-ui`, merged): Added Orbit-inspired Beta UI behind **Settings → Look → New layout (beta)** (`keep.get('betaUi') !== 'off'`, default ON, instant revert): collapsible `76px`/`216px` icon rail (no top `Comet` wordmark), slim top Level bar + `/` search on Home, compact 14-day FSRS forgetting curve card on Home, `N due` pills, `~N min` & `N hard` hero indicators, `1040px` desktop canvas, and desktop round keyboard hints via CSS `attr(data-k)`.

## Key Decisions Made
- Beta UI is scoped cleanly under `.shell.beta` so unchecking **New layout (beta)** restores classic Comet pixel-for-pixel.
- Keyboard hints use CSS `content: attr(data-k)` on empty `aria-hidden` `<kbd>` elements so button `textContent` and accessible names stay clean.
- Collapsed rail omits `.lbl` spans from the DOM (relying on `aria-label` and `title`) to avoid hidden text collisions.

## Files Touched
- `.agents/environment.json`, `.github/workflows/test-comet.yml`, `README.md`, `tests/logic.test.js`, `tests/app.test.js`, `web/public/setup.json`, `web/public/logic.js`, `web/public/ai.js`, `web/public/add.js`, `web/public/app.js`, `web/public/home.js`, `web/public/round.js`, `web/public/exam.js`, `web/public/refresh.js`, `web/public/index.html`, `.helios/STATE.md`, `.helios/HANDOFF.md`

## Open Questions / Blockers
- None. All tests (`tests/run.sh`) pass and `Update Comet` deploys `main` to `hello-comet.web.app`.

## Exact Next Step for Incoming Agent
1. Gather feedback on the Beta UI in live use on `hello-comet.web.app`; if Rei confirms keeping it permanently, optionally run `tests/run.sh pictures` to refresh README screenshots and remove the classic fallback if desired.
