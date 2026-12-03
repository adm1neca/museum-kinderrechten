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
[ "$size" -lt 15000000 ] || { echo "dist/index.html is $size bytes (limit 15 MB; pictures in art/ are embedded, make them smaller)"; exit 1; }
grep -q 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js' "$out" || { echo "Three.js r128 from cdnjs not referenced"; exit 1; }
# The inlined module must parse as a whole (catches duplicate top-level names across modules).
node -e 'const h=require("fs").readFileSync(process.argv[1],"utf8");const m=h.match(/<script type="module">([\s\S]*?)<\/script>/);if(!m){console.error("no inline module in dist");process.exit(1)}require("fs").writeFileSync(process.argv[2],m[1])' "$out" "${TMPDIR:-/tmp}/museum-inline.mjs"
node --check "${TMPDIR:-/tmp}/museum-inline.mjs" || { echo "the inlined module in dist/index.html does not parse"; exit 1; }
if grep -q 'type="module" src=' "$out"; then echo "dist still loads src/ modules; build must inline them"; exit 1; fi
bad=$(grep -oE 'https?://[^"'"'"' )<>]+' "$out" | grep -vE '^https://(cdnjs\.cloudflare\.com/ajax/libs/three\.js/r128/|fonts\.googleapis\.com/|fonts\.gstatic\.com/)' || true)
[ -z "$bad" ] || { echo "external URLs not allowed in dist/index.html:"; echo "$bad"; exit 1; }
echo "verify: ok ($size bytes)"
