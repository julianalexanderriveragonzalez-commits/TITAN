#!/bin/sh
set -e
cd "$(dirname "$0")/.."
esbuild recorrido.js --bundle --format=esm --minify --outfile=motor15/juego19.js
esbuild manzana/aereo.js --bundle --format=esm --minify --outfile=motor15/aereo19.js
