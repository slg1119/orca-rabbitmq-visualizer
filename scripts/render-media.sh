#!/usr/bin/env bash
# Renders the store images from the HTML sources in assets/src with headless Chrome (no npm deps):
#   assets/icon.png (256x256), assets/cover.png and assets/screenshots/*.png (1600x1000).
# The compositions embed panel captures from .orca/shots/showcase: run node scripts/shoot-showcase.mjs first.
#   scripts/render-media.sh            # everything
#   scripts/render-media.sh cover 03   # only sources whose name starts with these
set -euo pipefail
cd "$(dirname "$0")/.."
CHROME=${CHROME:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
[ -x "$CHROME" ] || { echo "Set CHROME to a Chrome/Chromium binary" >&2; exit 1; }
mkdir -p assets/screenshots
chrome_log=$(mktemp "${TMPDIR:-/tmp}/orca-media-chrome.XXXXXX")
trap 'rm -f "$chrome_log"' EXIT

render() { # source.html out.png width height [extra flags]
  if ! "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --allow-file-access-from-files --virtual-time-budget=4000 --window-size="$3,$4" ${5:-} \
    --screenshot="$PWD/$2" "file://$PWD/$1" >"$chrome_log" 2>&1; then
    echo "Chrome could not render $1" >&2
    cat "$chrome_log" >&2
    return 1
  fi
  printf '%-40s %s  %s bytes\n' "$2" "$(sips -g pixelWidth -g pixelHeight "$2" | awk '/pixel/{printf "%s ", $2}')" "$(wc -c < "$2" | tr -d ' ')"
}
wanted() { [ $# -eq 0 ] && return 0; local n=$1; shift; for p in "${FILTER[@]}"; do [[ $n == "$p"* ]] && return 0; done; return 1; }
FILTER=("$@")

for src in assets/src/*.html; do
  name=$(basename "$src" .html)
  [ ${#FILTER[@]} -eq 0 ] || wanted "$name" "${FILTER[@]}" || continue
  if [[ ! -s .orca/shots/showcase/layout.js ]] && [[ $(<"$src") == *'/showcase/layout.js'* ]]; then
    echo "Missing capture layout. Run node scripts/shoot-showcase.mjs first." >&2
    exit 1
  fi
  case $name in
    icon) render "$src" assets/icon.png 256 256 --default-background-color=00000000 ;;
    cover) render "$src" assets/cover.png 1600 1000 ;;
    [0-9][0-9]-*) render "$src" "assets/screenshots/$name.png" 1600 1000 ;;
  esac
done
