#!/bin/bash
# Cache Version Updater
# Usage: ./update-cache-version.sh v260728a
# Stamps the SAME version into src/app.jsx (APP_VERSION), index.html (?v= tags)
# AND sw.js (CACHE_VERSION), so they can never drift apart again, then compiles
# src/ into dist/, which is what the site loads. Needs Node (npm).

set -e
cd "$(dirname "$0")"

if [ -z "$1" ]; then
    echo "Usage: ./update-cache-version.sh <new_version>"
    echo "Example: ./update-cache-version.sh v260728a"
    exit 1
fi

NEW_VERSION=$1

# Remove 'v' prefix if present
NEW_VERSION=${NEW_VERSION#v}

echo "Updating version to: v$NEW_VERSION"

# --- src/app.jsx --------------------------------------------------------
# APP_VERSION constant
sed -i "s/const APP_VERSION = 'v[0-9a-z]*'/const APP_VERSION = 'v$NEW_VERSION'/" src/app.jsx
echo "  src/app.jsx -> APP_VERSION v$NEW_VERSION"

# --- index.html ---------------------------------------------------------
# The ?v= tags on the compiled files in dist/
sed -i "s/\(dist\/app\.[a-z]*\)?v=[0-9a-z]*/\1?v=$NEW_VERSION/g" index.html
echo "  index.html  -> dist/ files ?v=$NEW_VERSION"

# --- sw.js --------------------------------------------------------------
# CACHE_VERSION constant (this is the line that used to be forgotten)
sed -i "s/const CACHE_VERSION = 'v[0-9a-z]*'/const CACHE_VERSION = 'v$NEW_VERSION'/" sw.js

# Header comment (cosmetic, keeps the file self-documenting)
sed -i "s|// Version [0-9a-z]*|// Version $NEW_VERSION|" sw.js
echo "  sw.js       -> CACHE_VERSION v$NEW_VERSION"

# --- standalone pages ---------------------------------------------------
# Their version labels and the ?v= tags on the src/ scripts they load
sed -i "s/\(src\/[a-z\/-]*\.js\)?v=[0-9a-z]*/\1?v=$NEW_VERSION/g" index.html hakli-viewer.html record.html sounds.html script.html audit.html azeeb.html intro/index.html fieldwork/index.html visitors/index.html researchers/index.html
sed -i "s/<span class=\"ver\">v[0-9a-z]*/<span class=\"ver\">v$NEW_VERSION/" hakli-viewer.html record.html sounds.html script.html intro/index.html fieldwork/index.html visitors/index.html researchers/index.html
echo "  pages       -> v$NEW_VERSION"

# --- dist/ --------------------------------------------------------------
[ -d tools/build/node_modules/esbuild ] || npm ci --prefix tools/build --no-audit --no-fund
node tools/build/build.js

echo ""
echo "Stamped and compiled v$NEW_VERSION. Now:"
echo "  git add src *.html sw.js dist && git commit -m \"v$NEW_VERSION\" && git push"
