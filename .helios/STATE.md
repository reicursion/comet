# Project State — Comet

- **Project**: `reicursion/comet`
- **Purpose**: Personal AI-powered flashcard & board-exam study app (FSRS spaced repetition + Gemini flashcard/exam generation)
- **Tech Stack**: Plain JavaScript + Preact in `web/public/` (no build step), Firebase (Auth/Firestore/Hosting/App Check), Gemini API (`web/public/ai.js`, models configurable in `web/public/setup.json`), FSRS (`web/public/lib/fsrs.js`)
- **Current Milestone**: Shipped cloud env setup (PR #21), study/exam/file/search/CI upgrades (PR #22), and Orbit-inspired collapsible Beta UI with Home FSRS forgetting curve and Settings toggle (PR #23). Next up: Obsidian ↔ Comet Bridge, Astrolabe parser, Ultra Summarize, colored Subject dropdown, and desktop 2-column layouts (plan saved in `.helios/PLAN_OBSIDIAN_BRIDGE.md`).

## Key Commands
- **Run quick checks**: `tests/quick.sh`
- **Run full browser + emulator tests**: `tests/run.sh` (auto-bootstrapped in cloud VMs via `.agents/environment.json`; also runs on PRs via `.github/workflows/test-comet.yml`)
- **Retake README screenshots**: `tests/run.sh pictures` (sample cards only)
- **Deploy**: `web/deploy.sh` (auto-runs on `main` via `.github/workflows/update-comet.yml`)

## Architecture & Guardrails
- Follow `CLAUDE.md` rules: never commit keys, sheet addresses, notes, class files, or personal entries.
- Any user-visible feature change must update `README.md` in the same PR.
- Keep Orbit's code in its own repository (`reicursion/orbit`).
