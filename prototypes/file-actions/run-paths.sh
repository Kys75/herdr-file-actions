#!/bin/sh
# Compare a clean preview checkout with the proposed parsing change.
set -eu
cd "$(dirname "$0")/../.."
probe="$PWD/prototypes/file-actions"
tmp=$(mktemp -d)
trap 'node -e "require(\"node:fs\").rmSync(process.argv[1], {recursive:true, force:true})" "$tmp"' EXIT
git archive c2c41ae5184f54b51ec186930e73af8118f5ce96 mods package.json tests > "$tmp/base.tar"
cd "$tmp"
tar xf base.tar
cp "$probe/path-regressions.js.in" tests/path-regressions.test.js
case "${1:-candidate}" in
  baseline) ;;
  candidate) git apply --check "$probe/parser.patch"; git apply "$probe/parser.patch" ;;
  *) echo "Usage: sh run-paths.sh [baseline|candidate]" >&2; exit 2 ;;
esac
node --test tests/*.test.js
