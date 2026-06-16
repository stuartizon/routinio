#!/usr/bin/env bash
# Usage: ./scripts/download-icon.sh <hex-codepoint> <output-name>
#
# Downloads a Twemoji SVG by its Unicode hex codepoint, resizes it to 192x192,
# and writes a PNG to assets/task-icons/<output-name>.png.
#
# For ZWJ sequences, join codepoints with hyphens, e.g.:
#   ./scripts/download-icon.sh 2764-fe0f-200d-1fa79 mending-heart
#
# Examples:
#   ./scripts/download-icon.sh 1f9d8 meditation
#   ./scripts/download-icon.sh 1fab7 lotus

set -euo pipefail

CODEPOINT="${1:-}"
CODEPOINT="$(echo "$CODEPOINT" | tr '[:upper:]' '[:lower:]')"
OUTPUT_NAME="${2:-}"

if [[ -z "$CODEPOINT" || -z "$OUTPUT_NAME" ]]; then
  echo "Usage: $0 <hex-codepoint> <output-name>" >&2
  echo "  e.g. $0 1f9d8 meditation" >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
OUT_DIR="$REPO_ROOT/assets/task-icons"
OUT_FILE="$OUT_DIR/$OUTPUT_NAME.png"

if [[ -f "$OUT_FILE" ]]; then
  echo "Already exists: $OUT_FILE" >&2
  exit 1
fi

SVG_URL="https://raw.githubusercontent.com/twitter/twemoji/refs/heads/master/assets/svg/${CODEPOINT}.svg"
TMP_SVG="$(mktemp /tmp/twemoji-XXXXXX.svg)"
TMP_SVG_192="$(mktemp /tmp/twemoji-192-XXXXXX.svg)"

cleanup() { rm -f "$TMP_SVG" "$TMP_SVG_192"; }
trap cleanup EXIT

echo "Downloading $SVG_URL ..."
if ! curl -fsSL "$SVG_URL" -o "$TMP_SVG"; then
  echo "Error: failed to download $SVG_URL" >&2
  echo "Check the codepoint is correct." >&2
  exit 1
fi

# Set explicit 192x192 on the <svg> root so ImageMagick rasterises at full size.
# Replaces any existing width/height attrs on the opening <svg tag, or inserts them.
perl -0777 -pe '
  if (s/(<svg\b[^>]*?)\s+width="[^"]*"/\1/gi) {}
  if (s/(<svg\b[^>]*?)\s+height="[^"]*"/\1/gi) {}
  s/(<svg\b)/$1 width="192" height="192"/i;
' "$TMP_SVG" > "$TMP_SVG_192"

echo "Converting to PNG ..."
magick -background none "$TMP_SVG_192" -depth 8 -type PaletteAlpha "PNG8:$OUT_FILE"

# Verify
SIZE="$(identify -format '%wx%h' "$OUT_FILE")"
if [[ "$SIZE" != "192x192" ]]; then
  echo "Warning: output size is $SIZE, expected 192x192" >&2
fi

echo "Saved: $OUT_FILE ($SIZE)"
