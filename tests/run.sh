#!/usr/bin/env bash
# Runs every check in a real browser. Needs Node 22, Java 21 and Playwright with Chromium. Nothing here touches the real database.
# "tests/run.sh pictures" retakes the README's pictures instead.
set -euo pipefail
cd "$(dirname "$0")"
WHAT="node app.test.js && node offline.test.js && node ios.test.js"; [ "${1:-}" = pictures ] && WHAT="node pictures.js"
./quick.sh
npx -y firebase-tools@14 emulators:exec --only auth,firestore --project demo-life "$WHAT"
