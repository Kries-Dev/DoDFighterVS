#!/bin/bash
# Puts the current commit on branch live: the server picks it up within two minutes. Usage: tools/live.sh PATH_OF_A_CLONE_THAT_MAY_PUSH
# Unlike the old web page this never overwrites: every version stays, so going back is possible.
set -euo pipefail
cd "$(dirname "$0")/.."; [ -z "$(git status --porcelain)" ] || { echo "Commit first."; exit 1; }
npx tsc && npx vitest run >/dev/null && npm run build >/dev/null && npx tsc -p server --noEmit && npx vite build -c server/vite.config.ts >/dev/null
h=$(git rev-parse --short HEAD); c=$(cd "$1" && pwd); export GIT_INDEX_FILE=$(mktemp -u)
git -C "$c" fetch -q origin live 2>/dev/null && p="-p $(git -C "$c" rev-parse FETCH_HEAD)" || p=""
GIT_DIR=$(git -C "$c" rev-parse --absolute-git-dir); export GIT_DIR
GIT_WORK_TREE=$PWD/dist git add -A .; t=$(git write-tree); u=$(git commit-tree "$t" $p -m "Game version $h"); rm -f "$GIT_INDEX_FILE"
git push -q origin "$u:refs/heads/live"; echo "Game version $h is on branch live."
