#!/bin/sh
# Render render.html to entry.png with the local headless Chromium.
# Deterministic: same input file + same browser build -> identical PNG bytes
# (v1/v2 verified: two consecutive runs produce the same sha256).
# No network is used: the page references only local system fonts.
set -e
DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
CHROME="$HOME/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
"$CHROME" --headless=new --disable-gpu --no-sandbox --hide-scrollbars \
  --force-device-scale-factor=1 --window-size=1024,1024 \
  --screenshot="$DIR/entry.png" "file://$DIR/render.html" 2>/dev/null
