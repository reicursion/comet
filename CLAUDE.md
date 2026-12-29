# Working on Comet

- The app is plain JavaScript in `web/public/`, with no build step. Run `tests/run.sh` before merging.
- Never put keys, sheet addresses, notes, class files or personal entries in this repository.
- A change that adds, changes or removes a feature updates `README.md` in the same pull request, in plain language.
- Orbit's code lives in its own repository. Don't change it from here.

## The README

It looks like Orbit's on purpose. Bianx asked for that.

- Describe only what the merged code does, with the button names people see.
- GitHub removes CSS, so the styling is images in `docs/readme/`, each in light and dark. Buttons are written as `<kbd>Name</kbd>`.
- Headings with an icon have links that end in a dash, like `#memory-`. A new section also goes in the Contents.
- If a screen in the pictures changes, retake them with `tests/run.sh pictures`. Use sample cards only.

## Helios Handoff
- Read `AGENTS.md`, `.helios/STATE.md`, and `.helios/HANDOFF.md` at session start.
- On `"handoff"` or `"wrap up"`, update `.helios/HANDOFF.md` (engineering details only—no personal notes or keys).

