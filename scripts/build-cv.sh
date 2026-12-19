#!/bin/sh
# Render assets/cv.pdf from assets/cv.html using headless Chrome.
set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
CHROME=${CHROME:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}

profile=$(mktemp -d)
trap 'rm -rf "$profile"' EXIT

"$CHROME" --headless=new --disable-gpu --user-data-dir="$profile" \
  --no-pdf-header-footer --hide-scrollbars \
  --virtual-time-budget=3000 \
  --print-to-pdf="$ROOT/assets/cv.pdf" \
  "file://$ROOT/assets/cv.html"
echo "built assets/cv.pdf"
