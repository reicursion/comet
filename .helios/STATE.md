# Project State — Comet

- **Project**: `reicursion/comet`
- **Purpose**: Personal AI-powered flashcard & board-exam study app (FSRS spaced repetition + Gemini flashcard/exam generation)
- **Tech Stack**: Plain JavaScript + Preact in `web/public/` (no build step), Firebase (Auth/Firestore/Hosting/App Check), Gemini API (`web/public/ai.js`, models configurable in `web/public/setup.json`), FSRS (`web/public/lib/fsrs.js`)
- **Current Milestone**: The plan in `.helios/PLAN_OBSIDIAN_BRIDGE.md` is built: Notes tab (`web/public/notes.js`), Astrolabe parser (`C.astrolabe`, `C.note`), Ultra summarize, colored Subject dropdown (`SubjectPick`) and two-column laptop layouts (`wide()`). Bianx collects new ideas first and says when to build them.

## Key Commands
- **Run quick checks**: `tests/quick.sh`
- **Run full browser + emulator tests**: `tests/run.sh` (auto-bootstrapped in cloud VMs via `.agents/environment.json`; also runs on PRs via `.github/workflows/test-comet.yml`)
- **Retake README screenshots**: `tests/run.sh pictures` (sample cards only)
- **Deploy**: `web/deploy.sh` (auto-runs on `main` via `.github/workflows/update-comet.yml`)

## Architecture & Guardrails
- `ios/` is the iPhone and iPad app: Swift around the live site, so web updates need no reinstall. `ios/Comet/bridge.js` gives the page `showDirectoryPicker`, `window.cometFolder`, `print` and `navigator.wakeLock`. Keep the calls in `vault.js`, `notes.js` and `listen.js` that it answers; `tests/ios.test.js` checks them. A change in `ios/` reaches the devices only with a new install from the Mac (`ios/install.sh`). Never commit a `project.pbxproj` from the Mac: it holds the Apple team number.
- Follow `CLAUDE.md` rules: never commit keys, sheet addresses, notes, class files, or personal entries.
- Any user-visible feature change must update `README.md` in the same PR.
- Keep Orbit's code in its own repository (`reicursion/orbit`).
