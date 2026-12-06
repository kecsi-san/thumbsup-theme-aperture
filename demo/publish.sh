#!/bin/bash -e
# Publish demo/site to the gh-pages branch (single orphan commit, force-pushed).
# The branch only holds generated output, so history is not kept (it would grow ~60 MB per publish).
cd "$(dirname "$0")"
[ -d site ] || ./build.sh
remote="$(git remote get-url origin)"
rm -rf .publish && mkdir .publish
cp -a site/. .publish/
cp CREDITS.md .publish/CREDITS.md
touch .publish/.nojekyll
cd .publish
git init -q -b gh-pages
git add -A
git commit -q -m "Publish Aperture demo"
git push -q --force "$remote" gh-pages
cd .. && rm -rf .publish
echo "Published to gh-pages"
