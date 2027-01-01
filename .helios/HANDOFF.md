# Repo Session Handoff — Comet

- **Date**: 2027-01-01
- **Outgoing Agent**: Claude Code
- **Session Goal**: Gemini model order and key check, then all of `.helios/PLAN_OBSIDIAN_BRIDGE.md`.

## Completed
- **PR #24**: the `exam` job tries `gemini-4-hydrogen` first (`FIRST` in `ai.js`, on top of the list in `setup.json`). `tests/quick.sh` stops when a secret key is in the files; it runs before every deploy.
- **Obsidian bridge and layouts** (the PR after it):
  - `logic.js`: `C.astrolabe(md)` gives `{ text, stats }` for Gemini, `C.note(md)` gives pieces to draw. Block syntax follows `reicursion/astrolabe` `main.js`.
  - `ai.js`: rules for DSM, case, table and flow blocks; `summary` job and `askSummary(name, md)`; `.md` files and pasted notes go through `C.astrolabe`.
  - `vault.js`: the folder and its permission (`vaultDir(ask, other)`, `readVault`, `srcOf`). `notes.js`: the Notes tab, preview, links and `summarize`.
  - `add.js`: `SubjectPick`, `Source`, `Progress`, a new module that is only named is made on save (`named`, `placed`, `place`).
  - `home.js`: `Subjects({ id })` and `SubjectBody`, two-column `Deck`. `wide()` in `app.js` is the new layout at 900px and up.

- **Notes in their own Obsidian look, one-window pages** (branch `mini-obsidian`):
  - `vault.js` `readLook` reads `.obsidian` (theme, snippets, Style Settings choices, plugin styles, and `main.js` of plugins that draw blocks) into `V.look`; null when nothing can be read, and then `Pieces` in `notes.js` draws the note. `V.files` has every file, `findFile` resolves a link.
  - `noteframe.js` shows `note-view.html` in an iframe with `sandbox="allow-scripts"`, never `allow-same-origin`. That page has its own rules in `web/firebase.json` (the main rule skips it with `!/note-view.html`, because two Content-Security-Policy headers would both apply). `deploy.sh` checks both after each update.
  - `note-view.js` is Markdown to Obsidian's elements and class names, `note-view.css` the default values of its documented variables, `note-api.js` the stand-in for the `obsidian` module. Libraries: markdown-it, KaTeX (MathML only), Lucide.
  - `notes.js`: `groupOf`, `semOf`, `noteGroups`. `app.js`: `pg()` gives the page's classes and `Two({ a, b })` the two columns; `.fit`, `.panes`, `.pane` in `index.html`. In `.fit` only a `.pane` scrolls, and `app.test.js` checks that for each page.
  - README pictures with their theme: set `ASTER` and `ASTROLABE` to clones of those repositories before `tests/run.sh pictures`.

- **Just 5 minutes and This week** (after #30):
  - `round.js`: `startRound(…, mins)`, `FIVE`, `fiveSize()` (from `per`, 3 to 15 cards), `timeUp()` is checked in `next()`. It counts answering time, so a pause doesn't use it up. A missed card that didn't come back yet is due soon as usual.
  - `exam.js`: `Week` replaces `TodayPlan` on Home (both layouts), on top of `dayOfPlan(i)`. `DayLine` is shared with the combined plan.

- **Modes in the open, subject curve, new plan** (PR after #25):
  - `app.js`: `ModeSet({ scope, full })` is the tiles on subjects, modules and exams (`ModeBox` in `home.js`), and the full list on `modes/star`. `S.all` and `S.only` also drive the big button (`Study`).
  - `home.js`: `HomeMemory({ list, scope })` also draws the subject's curve. Card order is kept in `cardsort`, oldest first unless it is `new`.
  - `logic.js` `C.plan`: new cards in module order, then 1 to 4 review days (the first is the predicted exam when there are two or more), then `rest` the day before, with no Start button.
  - `exam.js` `pickNext`: in timed practice a picked choice moves on after 350 ms. Predicted exams and Situations stay put.
  - `vault.js`: `window.cometFolder` is a hook that only the iPhone and iPad app sets.

- **Guesses, reasons, mix-ups, one plan** (after #26):
  - Cards: `g` guesses that were right, `wy` `{ k, x, r }` reasons (didn't know, mixed up, misread). Papers: `idk`, `why` by question. `isBlank`, `whyOf`, `reasonsOf` in `exam.js`.
  - `round.js`: `After`, `dunno`, `lucky`, `mixOf(scope)` and mode `mix` (`vs` items compare, then two-choice questions). Matching saves a pair with the next tap (`paid`).
  - `logic.js` `C.planAll` makes every exam's plan together; `planOf(t)` is one exam's slice. New kinds: `free` (eve of another exam) and `wait`.
  - `cometPrefs/main.plan.days` holds the next 14 days for Orbit: `{ d, free?, l: [{ t, e, k, n, c }] }`. Link: `#plan/all`.

- **Real scores and Listen** (after #28):
  - `cometTests/<id>.real` is `{ s, of, est, hard }` (`RealScore`, `hardTopics` in `exam.js`; `C.percent`, `C.offBy`).
  - `listen.js`: the device's own voice (`speechSynthesis`), mode `listen`, route `#listen`. It saves study time but never a card's memory.

## Key Decisions Made
- `cometDecks/<id>.src` is `[{ id, n, t, v }]`: `id` is the note's path without `.md`, `t` the file's date when its cards were made, `v` the vault's name (needed to open Obsidian on a phone). 60 at most.
- A note is `Updated` when its file is newer than `t`. Making cards again refreshes `t`, also when everything was a repeat.
- `readwrite` is asked only for Ultra summarize. An existing summary is replaced only after a second tap, because it may have been edited.
- The classic layout (New layout off) keeps one column everywhere. It does get the Notes tab and the colored subject list.

## Open Questions / Blockers
- Not tried on the real app by the agent: real Gemini answers, a real Obsidian folder in Edge, `obsidian://` links on iPhone and iPad.

## Exact Next Step for Incoming Agent
- Nothing is queued. Wait for Bianx's go before starting new features.
