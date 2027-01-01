#!/usr/bin/env bash
# Run by GitHub on every change to the app: web/deploy.sh <project> <site>. Updates Comet's own web address and nothing else.
set -euo pipefail
cd "$(dirname "$0")"
P="$1"; SITE="$2"; FB="${FB:-npx -y firebase-tools@16.0.1}"; URL="${URL:-https://$SITE.web.app}"
[ "$SITE" != "$P" ] && [ "$SITE" != hello-orbit ] || { echo "That address belongs to Orbit"; exit 1; }
# Firebase's public setup file goes beside the app. It holds no secrets.
curl -fsS "${FROM:-https://$P.web.app}/__/firebase/init.json" -o public/config.json
node -e 'const c=JSON.parse(require("fs").readFileSync("public/config.json","utf8"));if(!c.apiKey||!c.appId)process.exit(1)' || { echo "The setup file isn't complete"; exit 1; }
# Names this version after what is in it, so every device notices when something changed.
WANT="comet-$(find public -type f | LC_ALL=C sort | xargs sha256sum | sha256sum | cut -c1-12)"
sed -i "s/^const NAME = 'comet-[^']*'/const NAME = '$WANT'/" public/sw.js; grep -q "NAME = '$WANT'" public/sw.js
node -e 'const fs=require("fs"),c=JSON.parse(fs.readFileSync("firebase.json","utf8"));fs.writeFileSync("firebase-site.json",JSON.stringify({hosting:{site:process.argv[1],...c.hosting}}))' "$SITE"
$FB deploy --project "$P" --only hosting --config firebase-site.json --non-interactive
# The page itself may not run code it is handed, and only the closed-off page that draws a note may.
rules() {
  curl -fsSI "$URL/?$RANDOM" | grep -i '^content-security-policy:' | grep "script-src 'self' https" | grep -vq unsafe-eval || { echo "The app's own rules are missing"; exit 1; }
  curl -fsSI "$URL/note-view.html?$RANDOM" | grep -i '^content-security-policy:' | grep "sandbox allow-scripts" | grep -q "connect-src 'none'" || { echo "The rules of the page that draws notes are missing"; exit 1; }
}
# Is the new version really the one being served?
for TRY in 1 2 3 4 5 6; do
  GOT="$(curl -fsS "$URL/sw.js?$RANDOM" | grep -o "comet-[0-9a-f]*" | head -1 || true)"
  [ "$GOT" = "$WANT" ] && { echo "$URL is on $GOT"; rules; exit 0; }; sleep "${PAUSE:-10}"
done
echo "$URL serves $GOT, expected $WANT"; exit 1
