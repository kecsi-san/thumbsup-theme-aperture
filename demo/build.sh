#!/bin/bash -e
# Build the demo gallery into demo/site (needs thumbsup, ImageMagick, exiftool, Node 18+)
cd "$(dirname "$0")"
node prepare.mjs
thumbsup --config config.json
touch site/.nojekyll
echo "Demo built in $(pwd)/site"
