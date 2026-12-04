#!/usr/bin/env bash
# Captures the showcase-* check scenarios (fictional demo data only) into .orca/shots/showcase/.
# Scenario replays need Orca's window hidden: this hides it for the batch and always shows it again.
# macOS only (osascript). Then run scripts/render-media.sh to compose the store images.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=.orca/shots/showcase
WIDTH=${WIDTH:-640}
mkdir -p "$OUT"

node scripts/demo-broker.mjs >/dev/null 2>&1 &
BROKER=$!
SE='tell application "System Events" to tell process "Orca"'
FULL=$(osascript -e "$SE to get value of attribute \"AXFullScreen\" of window 1" 2>/dev/null || echo false)
FRAME=""
restore() {
  if [ -n "$FRAME" ]; then # put the window back where it was before TALL moved it
    osascript -e "$SE to set position of window 1 to {$(echo "$FRAME" | cut -d, -f1,2)}" -e "$SE to set size of window 1 to {$(echo "$FRAME" | cut -d, -f3,4)}" >/dev/null 2>&1 || true
  fi
  osascript -e 'tell application "System Events" to set visible of process "Orca" to true' >/dev/null 2>&1 || true
  if [ "$FULL" = "true" ]; then
    sleep 1
    osascript -e "$SE to set value of attribute \"AXFullScreen\" of window 1 to true" >/dev/null 2>&1 || true
  fi
  kill "$BROKER" 2>/dev/null || true
}
trap restore EXIT INT TERM
sleep 0.5

shoot() { # scenario theme [width]
  orca plugin shot . --scenario "$1" --width "${3:-$WIDTH}" --height "${HEIGHT:-2400}" --theme "$2" --out "$OUT/$1.$2.png" --json | tr -d '\n' | cut -c1-300 || true
  echo
}

# A full-screen window cannot be hidden: leave full screen first (restore() puts it back).
if [ "$FULL" = "true" ]; then
  osascript -e "$SE to set value of attribute \"AXFullScreen\" of window 1 to false"
  sleep 2
fi
# TALL="x,y,w,h" (AX points) moves the window onto a tall display for the batch: the panel is as tall as the window.
if [ -n "${TALL:-}" ]; then
  FRAME=$(osascript -e "$SE to get (position of window 1) & (size of window 1)" | tr -d ' ')
  osascript -e "$SE to set position of window 1 to {$(echo "$TALL" | cut -d, -f1,2)}" -e "$SE to set size of window 1 to {$(echo "$TALL" | cut -d, -f3,4)}"
  sleep 1
  echo "window: $(osascript -e "$SE to get size of window 1" | tr -d ' ') (was $FRAME)"
fi
osascript -e 'tell application "System Events" to set visible of process "Orca" to false'
sleep 1.5
for s in overview queue-detail dlq topology topology-dlx; do
  shoot "showcase-$s" dark
done
shoot showcase-queues dark 760
shoot showcase-exchanges dark 760
shoot showcase-connections dark 960
shoot showcase-admin dark 760
shoot showcase-overview light
shoot showcase-queues light 760
