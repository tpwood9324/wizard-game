#!/bin/sh
# joins the source files, in order, into one plain index.html
set -e
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# The two scripts on the page. 00_importmap.json also holds a fingerprint of every Three.js file, so an altered one is refused
{ echo; cat src/00_importmap.json; echo; } > "$tmp/map"
{ echo; cat src/[1-9]*.js; } > "$tmp/game"

# The page then allows only these exact scripts to run, plus the two libraries, and lets it talk only to the match-finding server
sha() { openssl dgst -sha256 -binary "$1" | openssl base64 -A; }
sed -e "s|@MAP@|sha256-$(sha "$tmp/map")|" -e "s|@GAME@|sha256-$(sha "$tmp/game")|" src/00_head.html > "$tmp/head"

{ cat "$tmp/head"
printf '<script type="importmap">'; cat "$tmp/map"; echo '</script>'
printf '<script type="module">'; cat "$tmp/game"; echo '</script></body></html>'; } > index.html
