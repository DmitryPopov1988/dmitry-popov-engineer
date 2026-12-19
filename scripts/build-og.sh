#!/bin/sh
# Render assets/og*.png from assets/og*.svg using headless Chrome.
# Usage: scripts/build-og.sh [og og-experience og-projects og-contact]
set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
CHROME=${CHROME:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}

if [ "$#" -eq 0 ]; then
  set -- og og-experience og-projects og-contact
fi

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/profile"

for name in "$@"; do
  case "$name" in
    *.svg) name=${name%.svg} ;;
  esac
  src="$ROOT/assets/$name.svg"
  out="$ROOT/assets/$name.png"
  if [ ! -f "$src" ]; then
    echo "build-og: missing $src" >&2
    exit 1
  fi

  cat > "$tmp/og_wrap.html" <<HTML
<!DOCTYPE html><meta charset="UTF-8">
<style>html,body{margin:0;width:1200px;height:630px;background:#0d1117}
img{display:block;width:1200px;height:630px}</style>
<img src="file://$src">
HTML

  "$CHROME" --headless=new --disable-gpu --user-data-dir="$tmp/profile" --hide-scrollbars \
    --window-size=1200,630 --force-device-scale-factor=1 \
    --screenshot="$out" "file://$tmp/og_wrap.html"
  echo "built assets/$name.png"
done
