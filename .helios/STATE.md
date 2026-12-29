# Project State — Comet

- **Project**: `reicursion/comet`
- **Purpose**: Personal AI-powered flashcard & board-exam study app (FSRS spaced repetition + Gemini flashcard/exam generation)
- **Tech Stack**: Plain JavaScript + Preact in `web/public/` (no build step), Firebase (Auth/Firestore/Hosting/App Check), Gemini API (`web/public/ai.js`), FSRS (`web/public/lib/fsrs.js`)
- **Current Milestone**: Wired into Helios multi-agent handoff workflow; ready for feature work across Antigravity, Claude, and Gemini CLI.

## Key Commands
- **Run tests**: `tests/run.sh` (or `tests/quick.sh`)
- **Retake README screenshots**: `tests/run.sh pictures` (sample cards only)
- **Deploy**: `web/deploy.sh`

## Architecture & Guardrails
- Follow `CLAUDE.md` rules: never commit keys, sheet addresses, notes, class files, or personal entries.
- Any user-visible feature change must update `README.md` in the same PR.
- Keep Orbit's code in its own repository (`reicursion/orbit`).
