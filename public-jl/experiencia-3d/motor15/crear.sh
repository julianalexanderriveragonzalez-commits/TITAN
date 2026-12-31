#!/bin/sh
set -e
cd "$(dirname "$0")/.."
esbuild recorrido.js --bundle --format=esm --minify --outfile=motor15/juego18.js
