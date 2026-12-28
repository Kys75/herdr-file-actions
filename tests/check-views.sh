#!/bin/sh
# Render representative states in Herdr's own checker without touching a layout.
set -eu
cd "$(dirname "$0")/.."
tmp=$(mktemp -d "${TMPDIR:-/tmp}/herdr-check-views.XXXXXXXX")
mod="$tmp/file-actions"
mkdir "$mod"
cleanup() {
  for file in "$mod"/*; do
    if [ -f "$file" ]; then rm -- "$file"; fi
  done
  rmdir "$mod" "$tmp"
}
trap cleanup EXIT
cp mods/file-actions/* "$mod"
(cd "$tmp" && herdr-app check "$mod")
for state in menu picker markdown; do
  case "$state" in
    menu) init='this.source={machine:"demo",pane:"example"};this.file={path:"/example/报告 (1).md",kind:"file",size:12};' ;;
    picker) init='this.source={machine:null};this.choices=[{path:"/example/one/readme.md"},{path:"/example/two/readme.md"}];' ;;
    markdown) init='this.source={machine:null};this.file={path:"/example/Plan.md"};this.preview=true;this.md="# Hello";' ;;
  esac
  awk -v init="$init" '/if \(checking\(\)\) return;/ {
    print "    if (checking()) { this.handle=cx.focus_handle(); this.busy=null; " init " return; }"
    next
  } {print}' mods/file-actions/main.js > "$mod/main.js"
  printf '%s\n' "$state"
  (cd "$tmp" && herdr-app check "$mod")
done
