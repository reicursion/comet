#!/usr/bin/env bash
# Run once in Google Cloud Shell. Makes Comet's web address, lets this one GitHub repository update it, and turns on Gemini for making cards.
# It makes no saved key, needs no card, and leaves Orbit's website, database and rules alone. Safe to run again.
set -euo pipefail
REPO=reicursion/comet; REPO_ID=1513876169; WANT="${2:-hello-comet}"
P="${1:-orbit-94510}"; FB="${FB:-npx -y firebase-tools@16.0.1}"; ASK="${ASK:-/dev/tty}"
stop() { echo; echo "That stopped before finishing. Copy the last lines above and send them to Claude."; exit 1; }
trap stop ERR
echo "Setting up Comet in project: $P"
N="$(gcloud projects describe "$P" --format='value(projectNumber)')"
gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com firebasehosting.googleapis.com firebaseappcheck.googleapis.com recaptchaenterprise.googleapis.com firebasevertexai.googleapis.com generativelanguage.googleapis.com apikeys.googleapis.com --project "$P"

echo; echo "1 of 3: the web address"
SITES="$($FB hosting:sites:list --project "$P" --json --non-interactive | node -e 'let t="";process.stdin.on("data",(d)=>t+=d).on("end",()=>{const r=JSON.parse(t.slice(t.indexOf("{")));if(r.status!=="success")process.exit(1);r.result.sites.forEach((s)=>console.log(s.name.split("/").pop()))})')"
SITE="$(grep -v -x -e "$P" -e hello-orbit <<<"$SITES" | grep comet | head -1 || true)"
while [ -z "$SITE" ]; do
  if [[ ! "$WANT" =~ ^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$ || "$WANT" != *comet* ]]; then echo "Use 3 to 30 small letters, numbers and dashes, with the word comet in it."
  elif SAID="$($FB hosting:sites:create "$WANT" --project "$P" --non-interactive 2>&1 </dev/null)"; then SITE="$WANT"; break
  else echo "$SAID" | grep -i error | head -3 || true; echo "$WANT didn't work. Someone else may already have it."; fi
  read -rp "Type another name, like my-comet-cards: " WANT <"$ASK"
done
echo "Comet's address will be https://$SITE.web.app"

echo; echo "2 of 3: updates from GitHub"
SA="github-comet@$P.iam.gserviceaccount.com"; POOL="projects/$N/locations/global/workloadIdentityPools/github"
gcloud iam service-accounts describe "$SA" --project "$P" >/dev/null 2>&1 || { gcloud iam service-accounts create github-comet --project "$P" --display-name "Comet updates from GitHub"; sleep "${PAUSE:-10}"; }
gcloud iam workload-identity-pools describe github --project "$P" --location global >/dev/null 2>&1 || gcloud iam workload-identity-pools create github --project "$P" --location global --display-name "GitHub"
# Only this one repository, by its number, and only its main branch.
VERB=create-oidc; gcloud iam workload-identity-pools providers describe comet --project "$P" --location global --workload-identity-pool github >/dev/null 2>&1 && VERB=update-oidc
gcloud iam workload-identity-pools providers "$VERB" comet --project "$P" --location global --workload-identity-pool github --issuer-uri "https://token.actions.githubusercontent.com" --attribute-mapping "google.subject=assertion.sub,attribute.repository_id=assertion.repository_id" --attribute-condition "assertion.repository_id == '$REPO_ID' && assertion.ref == 'refs/heads/main'"
gcloud iam service-accounts add-iam-policy-binding "$SA" --project "$P" --role roles/iam.workloadIdentityUser --member "principalSet://iam.googleapis.com/$POOL/attribute.repository_id/$REPO_ID" >/dev/null
# Websites, and reading the public setup values. Not the database.
for R in roles/firebasehosting.admin roles/serviceusage.apiKeysViewer; do gcloud projects add-iam-policy-binding "$P" --member "serviceAccount:$SA" --role "$R" --condition None >/dev/null; done

echo; echo "3 of 3: Gemini, for making cards"
CONF="$(curl -fsS "https://$P.web.app/__/firebase/init.json")"; read -r APP WEBKEY <<<"$(node -e 'const c=JSON.parse(process.argv[1]);console.log(c.appId,c.apiKey)' "$CONF")"
[ -n "$APP" ] && [ "$APP" != undefined ]
api() { local M="$1" U="$2"; shift 2; curl -fsS -X "$M" -H "Authorization: Bearer $(gcloud auth print-access-token)" -H "x-goog-user-project: $P" -H "Content-Type: application/json" "$U" "$@"; }
# Asks Firebase to switch AI Logic on for the free Gemini Developer API, the same call as "firebase init ailogic".
GEMINI=yes; api POST "https://firebase.googleapis.com/v1alpha/firebase:provisionFirebaseApp" -d "{\"appNamespace\":\"$APP\",\"parent\":\"projects/$P\",\"firebaseAiLogicInput\":{},\"webInput\":{}}" >/dev/null || GEMINI=check
# A key that shows Google a request really comes from Comet's page. It is public, and works only on Comet's address.
KEY="$(gcloud recaptcha keys list --project "$P" --format='value(name)' --filter='displayName=comet' --quiet 2>/dev/null | head -1)"; KEY="${KEY##*/}"
[ -n "$KEY" ] || { KEY="$(gcloud recaptcha keys create --project "$P" --display-name comet --web --domains="$SITE.web.app" --integration-type=score --format='value(name)' --quiet)"; KEY="${KEY##*/}"; }
[ -n "$KEY" ]
api PATCH "https://firebaseappcheck.googleapis.com/v1/projects/$N/apps/$APP/recaptchaEnterpriseConfig?updateMask=siteKey" -d "{\"siteKey\":\"$KEY\"}" >/dev/null
# If the app's public key is limited to a list of services, adds the two that making cards needs. Nothing is taken off the list.
NAME="$(api GET "https://apikeys.googleapis.com/v2/keys:lookupKey?keyString=$WEBKEY" | node -e 'let t="";process.stdin.on("data",(d)=>t+=d).on("end",()=>console.log(JSON.parse(t).name))')"
MORE="$(api GET "https://apikeys.googleapis.com/v2/$NAME" | node -e 'let t="";process.stdin.on("data",(d)=>t+=d).on("end",()=>{const r=JSON.parse(t).restrictions,l=r?.apiTargets;if(!l?.length)return;const add=["firebasevertexai.googleapis.com","firebaseappcheck.googleapis.com"].filter((s)=>!l.some((x)=>x.service===s));if(add.length)console.log(JSON.stringify({restrictions:{...r,apiTargets:[...l,...add.map((service)=>({service}))]}}))})')"
[ -z "$MORE" ] || api PATCH "https://apikeys.googleapis.com/v2/$NAME?updateMask=restrictions" -d "$MORE" >/dev/null
trap - ERR
echo; echo "Done. Send Claude this line:"; echo "COMET $P $N $SITE $KEY $GEMINI"
