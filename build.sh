#!/bin/sh
# joins the source files, in order, into one plain index.html
cd "$(dirname "$0")"
{ cat src/00_head.html
echo '<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>'
echo '<script type="module">'
cat src/[1-9]*.js
echo '</script></body></html>'; } > index.html
