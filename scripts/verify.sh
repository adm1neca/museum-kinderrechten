#!/usr/bin/env bash
# The gate. A task is done only when this exits 0. No dependencies: Node only.
set -euo pipefail
cd "$(dirname "$0")/.."
node --version
for f in src/*.js scripts/*.mjs test/*.js; do node --check "$f"; done
node --test test/*.test.js
node scripts/build.mjs
out=dist/index.html
test -s "$out" || { echo "dist/index.html missing"; exit 1; }
size=$(stat -c %s "$out")
[ "$size" -lt 2000000 ] || { echo "dist/index.html is $size bytes (limit 2 MB)"; exit 1; }
grep -q 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js' "$out" || { echo "Three.js r128 from cdnjs not referenced"; exit 1; }
if grep -q 'type="module" src=' "$out"; then echo "dist still loads src/ modules; build must inline them"; exit 1; fi
bad=$(grep -oE 'https?://[^"'"'"' )<>]+' "$out" | grep -vE '^https://(cdnjs\.cloudflare\.com/ajax/libs/three\.js/r128/|fonts\.googleapis\.com/|fonts\.gstatic\.com/)' || true)
[ -z "$bad" ] || { echo "external URLs not allowed in dist/index.html:"; echo "$bad"; exit 1; }
echo "verify: ok ($size bytes)"
