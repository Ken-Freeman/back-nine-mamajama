#!/bin/sh
# Builds the single-file game (index.html) from the pieces in src/.
set -e
cd "$(dirname "$0")"
{ cat src/head.html; echo '<script>'; cat src/sim.js src/ui.js; echo '</script>'; echo '</body>'; echo '</html>'; } > index.html
sed -i '/typeof module/d' index.html
echo "Built index.html"
