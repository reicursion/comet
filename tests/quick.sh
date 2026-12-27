#!/usr/bin/env bash
# The checks that need nothing but Node. GitHub runs them before every update.
set -euo pipefail
cd "$(dirname "$0")"
for F in ../web/public/*.js; do node --check "$F"; done
node logic.test.js
# Everything the page loads is there, and is kept for offline use.
node -e '
const fs=require("fs"),root="../web/public",sw=fs.readFileSync(root+"/sw.js","utf8"),page=fs.readFileSync(root+"/index.html","utf8"),files=[...sw.match(/FILES = \[(.*?)\]/s)[1].matchAll(/\x27([^\x27]+)\x27/g)].map((m)=>m[1]);
const bad=[...files.filter((f)=>f!=="/"&&!fs.existsSync(root+f)).map((f)=>f+" is missing"),...[...page.matchAll(/<script src="([^"]+)"/g)].map((m)=>m[1]).filter((f)=>!files.includes(f)).map((f)=>f+" is not kept for offline use")];
if(!/^const NAME = \x27comet-/m.test(sw))bad.push("sw.js has no name");JSON.parse(fs.readFileSync(root+"/setup.json"));JSON.parse(fs.readFileSync("../web/firebase.json"));if(bad.length){console.error(bad.join("\n"));process.exit(1)}console.log("files ok")'
