#!/usr/bin/env bash
# Encrypts every built page with the team PIN so the site can't be read without it.
# The editor at /admin is left alone, since it has its own GitHub sign-in.
# The PIN comes from the SITE_PIN secret (as STATICRYPT_PASSWORD); it is never stored in this repo.
set -euo pipefail
if [ -z "${STATICRYPT_PASSWORD:-}" ]; then
  echo "::error::The SITE_PIN secret isn't set, so the site would go out unlocked. Add it under Settings > Secrets and variables > Actions, or set the SITE_LOCKED variable to false to publish publicly."
  exit 1
fi
cd _site
find . -name '*.html' -not -path './admin/*' -print0 | while IFS= read -r -d '' f; do
  npx staticrypt "$f" -d "$(dirname "$f")" -c ../lock/staticrypt.json --short --remember 30 \
    -t ../lock/lock-template.html \
    --template-title "RER · Team preview" \
    --template-instructions "We're still building this site. Enter the team PIN to take a look." \
    --template-placeholder "••••••" \
    --template-button "Unlock" \
    --template-remember "Keep me signed in on this device for 30 days" \
    --template-error "That PIN isn't right. Try again." > /dev/null
done
echo "Locked $(find . -name '*.html' -not -path './admin/*' | wc -l) pages."
