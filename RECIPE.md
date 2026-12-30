# File Actions acceptance recipe

Use a separate application home, a dedicated Core session and a synthetic project you control. Confirm the connected machine and terminal before using any command or mouse gesture. For real agent checks start an empty interactive session. Use its file selector and unsent draft for regression checks. Separately check an authorized, naturally occurring new reply on the current screen. Record the visible path and verify its actual target. Leave that observation pending if no such reply is available. Never send an agent prompt or chat message for this test.

## Manual acceptance checks

1. Record the mod version, client build, base layout, handler order, Core version and terminal identities. Install the candidate into a copy of the layout. Compare the running stock and enhanced interfaces with the [gesture table](README.md#use).
2. Create files called `one.md`, `two.txt`, `实验数据 (1).pdf`, `实验数据(1).pdf`, `设计 草稿.md` and `设计%20草稿.md`. Give every file distinct contents. Print both names and clickable links, including one whose title differs from its destination. Repeat on the remote sources with different markers.
3. Drag a normal selection, right-click a file, then right-click the gap between two filenames. The gap must keep the original menu and icons. Check hover at both ends of a soft wrap and across the internal space. Command-click an unambiguous text file and verify the actual document in the expected application.
4. Inside a nested Git worktree create two other files named `same.txt` in different folders with different timestamps. Put a third outside. Cancel once and then choose the older of the two offered inside the worktree. Repeat with unknown project metadata. A partial search cannot authorize an automatic open.
5. Open the menu on an OSC 8 title while another line changes. The action must still work. Repeat while changing the destination behind the unchanged label, then atomically replace the file. Check that the old action cannot change the clipboard or launch an application.
6. Open two previews. Switch and reopen them, split right and down with an unsent draft, then close only the lower file. Check the original pane, draft and running task. Scroll a long document, save changes rapidly, rename a replacement into place, hide the viewer, remove a file and reconnect a remote source. Observe the content, scroll position, stale label and Retry.
7. Reveal an archive in Finder and verify the selected item without extracting it. Paste Copy Path into a text input. Use Copy File in a fresh Finder directory and an unsent draft. Compare bytes. Open the remote folder in Files and return with Terminal folder.
8. Transfer files below, at and above the 8 MiB confirmation point. Decline once, cancel after a verified chunk and retry. Verify the final hash, an unchanged source and numbered downloads after collisions. Edit a local copy and request the original again.
9. Right-click corresponding rows in Files and Conversation Files. Search, filter, switch terminals and verify separation. Test blank-area paste, explicit folder transfer, drag and drop, and the existing upload workflow.
10. Switch to the original layout and rehearse rollback. Verify the terminal identities, keyboard bindings, original handler order and file transfer controls. Archive only sanitized evidence.

11. Break `./runs/calibration-2026/long-section/cache/result.txt` after `long-sec` and indent the next line five spaces. Create a real `tion/cache/result.txt` with a different marker. Verify both hits, both drag directions, the selection command and a missing complete file. Repeat across an unfocused split and move the selection before acting.
12. Exercise bare and qualified `.3mf`, `.7z`, embedded `@` and literal percent signs. Check email, branch, web and version controls. Use menu Open and Command-click on an existing file with no default app. Verify the explanation, Finder selection, clipboard types, original source path and reuse of the verified copy.

## Development checks

From a source checkout, run the production suite and the host checker on macOS.

~~~sh
node --test tests/*.test.js
sh tests/check-views.sh
node scripts/check-goal.mjs --strict
~~~

The [desktop integration](https://github.com/Kys75/herdr-file-actions/tree/main/host) has an additional GPUI test runner. The [verification matrix](https://github.com/Kys75/herdr-file-actions/blob/main/docs/verification.md) defines the live checks by requirement and source. A structural pass cannot certify the delivered build.
