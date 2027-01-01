> **Status: built** on 2027-01-01 by Claude Code. Kept for reference; don't build it again. What differs is in `.helios/HANDOFF.md`.

# Comet × Obsidian Bridge, Astrolabe Parser & Desktop 2-Column Layouts — Implementation Plan

## Goal Description
1. **Colored Subject Dropdown**: Replace the plain native `<select id="add-sub">` on **Add cards** (and subject pickers) with a custom accessible dropdown matching Comet's input styling, displaying each subject's colored dot inside the trigger and beside every option.
2. **Astrolabe-Aware Obsidian `.md` Parser & Gemini Prompt**: Teach Comet (`web/public/logic.js` + `web/public/ai.js`) to understand `reicursion/astrolabe` blocks and Obsidian callouts (`astrolabe-dsm` / `dsm`, `astrolabe-case` / `aster-case`, `astrolabe-table` / `aster-table`, `astrolabe-flow`, `astrolabe-board`, `[!exam]`, `[!important]`, `[!question]`, `[!abstract] Definition`, `[!example]`, `★` core symptoms) — stripping layout metadata (`widths:`, `stripe:`, raw whiteboard stroke JSON) while preserving clinical/exam semantics so Gemini generates sharper flashcards.
3. **Obsidian ↔ Comet Bridge (`Notes` tab)**:
   - Add a 5th tab **Notes** in the Orbit rail & mobile tab bar (`Home`, `Subjects`, `Exams`, `Stats`, `Notes`).
   - Browse the connected Obsidian vault with search and filter pills (**All**, **No deck**, **Linked**, **Updated**).
   - Store lightweight bidirectional note links on `cometDecks/<modId>` (`src: [{ id, n, t }]`) so Comet immediately shows whether a note has a deck yet, how many cards it has, or whether the note was edited since cards were last generated.
   - Flexible mapping: 1-click **Make cards** pre-fills the note, auto-suggests creating a module named after the note (or linking into an existing module), and supports multiple notes linked to the same module.
   - **In-app Read-Only Preview**: Render Markdown + Astrolabe DSM cards, Case cards, Tables, and Callouts cleanly inside Comet, plus an **Open in Obsidian** (`obsidian://open?vault=...&file=...`) button to jump straight to Obsidian whenever editing is needed. (No inline note editing inside Comet.)
   - **Ultra Summarize → `<Subject Folder>/Summary/`**: A 1-click **Ultra summarize** button on any Obsidian note asks Gemini to distill the highest-yield exam details (preserving Astrolabe `[!exam]` / `[!important]` callouts, DSM core symptoms, and comparison tables), automatically creates a `Summary/` folder inside that note's subject folder, and saves `<Note Name> - Summary.md` right there so Obsidian picks it up immediately.
4. **Desktop 2-Column Layouts (`>= 900px`)**:
   - **Add cards (30/70 split)**: Source inputs on left (~30%), live generation progress & imported **Check the cards** review list on right (~70%).
   - **Subjects (30/70 split)**: Subjects list with colored dots & `N due` pills on left (~30%), selected subject's **Upcoming quizzes & exams countdown** + **Modules** grid (with `↔ Note.md` Obsidian links) on right (~70%).
   - **Module View (65/35 split)**: **Cards** on left (~65%), **Path** + module **Memory** retention curve stacked on right (~35%).

---

## Permissions & Fallback Notes
- **Vault permissions**: Browsing and card generation stay strictly read-only. Only when clicking **Ultra summarize** does Comet request `readwrite` permission so it can create `<Subject Folder>/Summary/` and write `<Note Name> - Summary.md` (the original note is never modified).
- **Mobile / Safari fallback**: On browsers without `showDirectoryPicker` (iOS/iPadOS Safari), the **Notes** tab still lists all previously linked notes across modules (synced via Firestore `cometDecks.src`) with 1-click **Open module** and **Open in Obsidian** links.

---

## Proposed Changes

### 1. Astrolabe Markdown Pre-Processor & Gemini Rules
#### [MODIFY] `web/public/logic.js`
- Add `C.astrolabe(md)` (pure, unit-tested in `tests/logic.test.js`):
  - Strips YAML frontmatter noise while keeping `tags` / `aliases` if present.
  - Parses `astrolabe-dsm` / `dsm` blocks into clean structured text preserving disorder title, ICD-10-CM code, duration, criteria, `★` core symptoms, and specifiers.
  - Parses `astrolabe-case` / `aster-case` and `astrolabe-table` / `aster-table` blocks (stripping `widths:`, `header:`, `stripe:` metadata).
  - Parses `astrolabe-flow` blocks (extracting node labels & connections) and `astrolabe-board` blocks (extracting Markdown text blocks while dropping raw stroke JSON).
  - Returns `{ text, stats: { dsm, cases, tables, callouts } }` so the UI can show detected Astrolabe blocks (e.g. `1 DSM card · 1 table · 2 callouts`).

#### [MODIFY] `web/public/ai.js`
- Update `BASE` and `RULES` so Gemini explicitly understands Astrolabe semantics:
  - `[!exam]`, `[!important]`, `[!question]`, `!!`, and `★` core symptoms mark high-yield exam content (`important: true`).
  - DSM-5-TR blocks should generate criteria lists, core-symptom cards, duration cutoffs, and differential cards.
  - Case blocks should generate application/clinical reasoning cards; comparison tables should generate "How X and Y differ" cards.
- Add a **`summary` job** (`askSummary(name, md)`) to `JOBS` that distills a note into an ultra-concise, high-yield Obsidian Markdown cheat sheet (highlighting `★` core symptoms, duration cutoffs, `[!exam]` / `[!important]` callouts, and compact comparison tables, strictly grounded in the note).
- Run `.md` files through `C.astrolabe(text).text` inside `readFiles()` before sending to Gemini.

---

### 2. Obsidian ↔ Comet Bridge (`Notes` Tab, Read-Only Preview & Ultra Summarize)
#### [MODIFY] `web/public/vault.js`
- Extend `V` state with `sel` (selected note), `body` (loaded markdown), `filter` (`all | none | linked | updated`), and `sumBusy` (summarization progress). Keep directory handles for each note's parent folder (`parent`) so writing to `Summary/` is instant.
- Add `linksByNote()` helper mapping every `cometDecks.src` entry to `{ modId, modName, subId, cards, syncedAt }` so each vault note displays its exact status (`No deck`, `Linked · N cards`, or `Updated` when `note.t > syncedAt`).
- Add `summarizeNote(note)`:
  1. Requests `readwrite` permission on `V.dir` (only if not already granted).
  2. Calls `askSummary(note.n, rawMd)` via Gemini.
  3. Resolves the note's parent/subject directory handle, creates/opens the `Summary` subfolder (`parent.getDirectoryHandle('Summary', { create: true })`), and writes `<note.n> - Summary.md`.
  4. Refreshes the vault listing and opens the new summary in the preview pane (with a toast confirming where it was saved).
- Add `NotePreview` renderer supporting standard Markdown (headings, bold/italic/highlight, lists, blockquotes), Obsidian callouts (`[!exam]`, `[!important]`, `[!question]`, `[!abstract]`, `[!example]`, `[!tip]`, `[!warning]`, `[!note]`), and Astrolabe `astrolabe-dsm`, `astrolabe-case`, and `astrolabe-table` blocks.
- Build the `Notes` page component (split layout on desktop: vault list on left, read-only preview + bridge actions on right; stacked on mobile) with:
  - **Make cards** / **Update cards** (sets `A.way = 'file'`, loads the `.md` file + `A.src = [{ id, n, t }]`, pre-fills module or suggests creating one named after the note, and navigates to `#add`).
  - **Ultra summarize** (generates & saves into `<Subject Folder>/Summary/<Note> - Summary.md`).
  - **Open module** / **Study module** for linked notes.
  - **Open in Obsidian** (`obsidian://open?vault=<name>&file=<path>`).

---

### 3. Colored Subject Dropdown, 30/70 Add Cards & Linking on Save
#### [MODIFY] `web/public/add.js`
- **Two-column desktop layout (`>= 900px`, 30/70 split — `minmax(290px, 3fr) minmax(0, 7fr)`)**:
  - **Left column (~30%)**: Subject (`<SubjectPick/>`), Module, `Notes` / `File` / `Type` switcher, input area (pasted notes, file/Obsidian picker with detected Astrolabe block summary, or manual card form), and `Make cards` / `Save card`.
  - **Right column (~70%)**: Wide workspace showing live generation progress (`<Live/>` log + progress bar) while Gemini is running, and displaying the **Check the cards** review list (tickboxes, editable term/meaning textareas, `<Marks/>`, and `Save N cards`) right beside the source info once cards are imported. (Stacks into 1 column on mobile `< 900px`.)
- Add a reusable `SubjectPick` component (custom accessible dropdown with `role="listbox"` / `role="option"`, keyboard navigation, click-outside close, and each subject's colored `<Dot/>` inside both the trigger button and every option).
- Replace `<select id="add-sub">` in `Where()` with `<SubjectPick/>` (preserving `id="add-sub"` / `aria-label="Subject"` for accessibility and tests).
- Track `A.src` when notes come from Obsidian; in `saveCards()` / `saveMade()`, merge `A.src` into `cometDecks/<modId>.src` so the note ↔ module link persists in Firestore.
- When `A.files` contains `.md` files with Astrolabe blocks, show a compact summary line (e.g. `Astrolabe blocks found: 1 DSM card, 1 table`).

---

### 4. Navigation, 30/70 Subjects, 65/35 Module View, Styles & Docs
#### [MODIFY] `web/public/home.js` & `web/public/app.js`
- Add `['notes', 'Notes', 'note', 'purple']` to `TABS` and route `#notes` to `<Notes/>` in `Page()`.
- **30/70 Subjects desktop layout (`>= 900px`)**: Left column (~30%) shows the Subjects list with colored dots and `N due` pills; clicking a subject updates the right column (~70%) with that subject's **Upcoming quizzes & exams countdown** (with days left & `+ Add exam`), **Modules** grid (with `↔ Note.md` Obsidian links and `N due` pills), and **Study what is ready** button. On mobile (`< 900px`), tapping a subject navigates to `#s/<id>` as usual.
- **65/35 Module View desktop layout (`>= 900px`)**: Left column (~65%) shows **Cards** (search, `All / Starred / Hard` filters, card list); right column (~35%) shows **Path** (topic stops + `Continue the path`) and the module's **Memory** retention curve right underneath. Mobile (`< 900px`) keeps the 3-tab `Path | Cards | Memory` switcher.
- Inside `Deck()` (module header), if `d.src?.length`, show a subtle **"From Obsidian: `<Note Name>`"** link that jumps straight to that note in `#notes`.

#### [MODIFY] `web/public/index.html`
- Add styles for `.subpick` / `.submenu` (colored Subject dropdown), `.notesgrid` (2-pane Notes Bridge), `.addgrid` (30/70 Add cards), `.subgrid` (30/70 Subjects), `.modgrid` (65/35 Module View), `.callout`, `.dsmcard`, and `.mdtable`.
- Update `.tabs` mobile grid to `repeat(5, 1fr)`.

#### [MODIFY] `README.md`, `tests/logic.test.js`, & `tests/app.test.js`
- Document the **Notes** Obsidian Bridge, read-only preview, Ultra Summarize (`<Subject>/Summary/`), Astrolabe block support, colored Subject dropdown, and desktop 2-column layouts in `README.md`.
- Add unit tests for `C.astrolabe()` (DSM, case, table, flow, board, callouts) in `tests/logic.test.js`.
- Add browser tests in `tests/app.test.js` covering the colored Subject dropdown, `#notes` vault bridge status (`No deck` → `Linked` → `Updated`), Ultra Summarize, desktop 2-column layouts, and responsive overflow checks.

---

## Verification Plan

### Automated Tests
1. `tests/quick.sh` — verifies JS syntax, `C.astrolabe()` unit tests in `tests/logic.test.js`, and offline `sw.js` manifest.
2. `tests/run.sh` — runs full Playwright + Firebase emulator browser tests (`tests/app.test.js` and `tests/offline.test.js`), including desktop (`1280×800`), dark mode, and mobile (`390×844` and `320×640`) overflow checks.
