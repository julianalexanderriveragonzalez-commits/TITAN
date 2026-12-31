#!/bin/sh
set -e
cd "$(dirname "$0")/.."
esbuild recorrido.js --bundle --format=esm --minify --outfile=motor15/juego20.js
esbuild manzana/aereo.js --bundle --format=esm --minify --outfile=motor15/aereo20.js
esbuild manzana/barrios.js --bundle --minify --outfile=motor15/barrios20.js
