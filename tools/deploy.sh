#!/bin/bash
# Puts the current commit on the public web page (branch gh-pages). Usage: tools/deploy.sh PATH_OF_A_CLONE_THAT_MAY_PUSH
set -euo pipefail
cd "$(dirname "$0")/.."; [ -z "$(git status --porcelain)" ] || { echo "Commit first."; exit 1; }
npx tsc && npx vitest run >/dev/null && npm run build >/dev/null
d=$(mktemp -d); cp -r dist/. "$d"; touch "$d/.nojekyll"; h=$(git rev-parse --short HEAD); n=$(git config user.name); m=$(git config user.email)
git -C "$d" init -q -b gh-pages; git -C "$d" add -A; git -C "$d" -c user.name="$n" -c user.email="$m" commit -qm "Web version of $h"
git -C "$1" fetch -q "$d" gh-pages; git -C "$1" push -q --force origin FETCH_HEAD:refs/heads/gh-pages; rm -rf "$d"; echo "Web version of $h uploaded; live in a minute or two."
