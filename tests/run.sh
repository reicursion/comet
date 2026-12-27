#!/usr/bin/env bash
# Runs every check. Needs Node 22, Java 21 and Playwright with Chromium. Nothing here touches the real database.
set -euo pipefail
cd "$(dirname "$0")"
node logic.test.js
npx -y firebase-tools@14 emulators:exec --only auth,firestore --project demo-life "node app.test.js && node offline.test.js"
