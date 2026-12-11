#!/bin/sh
# Rebuilds the 3D site from src/ and from the main site's pages. Needs Node. Run it after editing either.
set -e
cd "$(dirname "$0")"; OUT=$PWD; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; cd "$T"; npm init -y >/dev/null; npm i --silent three@0.187.0 esbuild@0.28.2 node-html-parser@9.0.17
node "$OUT/build.mjs" "$OUT/.." "$OUT" ../ no "$T/node_modules"
