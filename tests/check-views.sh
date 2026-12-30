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
for state in menu recovery picker wrapped-picker markdown stale progress confirm conversation; do
  case "$state" in
    menu) init='this.source={machine:"demo",pane:"example"};this.file={path:"/example/报告 (1).md",kind:"file",size:12};' ;;
    recovery) init='this.source={machine:"demo",pane:"p"};this.overlay="test";this.file={path:"/example/part.3mf",kind:"file",size:127};this.error="macOS could not find an application for this file.";' ;;
    picker) init='this.source={machine:null};this.choices=[{path:"/example/one/readme.md"},{path:"/example/two/readme.md"}];' ;;
    wrapped-picker) init='this.source={machine:"demo"};this.choices=[{path:"/example/project/with/a/long/directory/notes/long- name.md",modified:90},{path:"/example/project/with/a/long/directory/notes/long-name.md",modified:80}];' ;;
    markdown|stale)
      init='this.viewer=new Viewer("example");this.viewer.view={source:{machine:null},files:[{key:"k",file:{path:"/example/Plan.md"}},{key:"b",file:{path:"/example/test.txt"}}],active:"k"};this.viewer.documents.set("k",{id:"a",type:"markdown",body:"# Hello"});'
      if [ "$state" = stale ]; then init="$init"'this.viewer.stale="Out of date.";' ; fi ;;
    conversation) init='this.conversation=new Conversation();this.conversation.input=InputState.new({placeholder:"Search filenames"});this.conversation.filter=0;this.conversation.expanded=true;this.conversation.items=[{key:"sample",file:{path:"/work/readme.md"},label:"Opened"}];' ;;
    progress) init='this.busy="Transferring 4194304 of 9437189 bytes";' ;;
    confirm) init='this.confirm={machine:"remote",path:"/example/Report.pdf",size:9437189,destination:"Downloads/Herdr/Report.pdf",permanent:true};' ;;
  esac
  printf '%s\n' 'import { InputState } from "gpui-base";' > "$mod/main.js"
  awk -v init="$init" '/if \(checking\(\)\) return;/ {
    print "    if (checking()) { this.handle=cx.focus_handle(); this.busy=null; " init " return; }"
    next
  } {print}' mods/file-actions/main.js >> "$mod/main.js"
  printf '%s\n' "$state"
  (cd "$tmp" && herdr-app check "$mod")
done
