#!/bin/sh
# Cuts Eczar Devanagari ExtraBold down to the letters of the big product words (the only
# place the site uses Eczar). Needs fonttools: python3 -m pip install fonttools brotli
# Source font: @fontsource/eczar (OFL), devanagari-800-normal.
set -e
cd "$(dirname "$0")/.."
SRC="${1:-node_modules/@fontsource/eczar/files/eczar-devanagari-800-normal.woff2}"
WORDS=$(node -e "const s=require('fs').readFileSync('src/content/products.ts','utf8');process.stdout.write([...s.matchAll(/word: \"([^\"]+)\"/g)].map(m=>m[1]).join(''))")
pyftsubset "$SRC" --text="$WORDS" --layout-features='*' --flavor=woff2 \
  --output-file=src/assets/fonts/eczar-devanagari-800-words.woff2
echo "subset for: $WORDS"
