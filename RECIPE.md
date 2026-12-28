# File Actions

A compact English action menu for paths in Herdr conversations. The source file and machine are shown together. The file stays on its original machine unless a user requests a local copy.

## How it works

Use the file link handler on a personal layout. For selected text, read only the highlighted cells and join soft-wrapped terminal rows. Preserve the literal path before trying a trimmed punctuation mark or diagnostic suffix. Never treat terminal text as shell code. Match files on the source machine, ask which path to use if several match, and recheck metadata before opening.

Open through macOS Launch Services. Reveal uses Finder selection. The text viewer can be a tab or a split pane and must keep its source machine and absolute path as view properties. Preserve the original terminal menu, file browser, sessions and key bindings.

## Manual acceptance checks

1. In a disposable local space, print an absolute path to a small Markdown file. Command-click it. Confirm the title and machine, then try Preview in Herdr, Split Right and Split Down separately. The original terminal must stay usable.
2. Print a local document and an archive path. Check Open against the system default and Reveal in Finder against the exact selected item. Do not automatically extract archives.
3. Select 现有资料.rar， with the sentence comma included. Invoke File Actions for Selection. Check a wrapped name with spaces and wide characters. Two matching files in sibling folders must produce a chooser.
4. Replace a file after opening its menu. Confirm that Open refuses the stale target. Right-click blank space to verify the original terminal controls.
5. In a configured remote space, select a small test file and use Download. Compare the downloaded bytes with the source. Verify that a second copy has a different destination. A remote folder must not transfer.
6. Switch back to the original layout and verify that its file browser and terminals still work.
