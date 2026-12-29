# How the desktop preview works

For the proposed revision 2 implementation, see the [architecture](architecture.md) and [feature design](technical-design.md). This page describes the released preview.

This guide covers the [v0.1.0 source](https://github.com/Kys75/herdr-file-actions/tree/v0.1.0/mods/file-actions) and Herdr App 0.1.21. The active package is [mods/file-actions](../mods/file-actions/). The files in [reference](reference/) document other software and carry their own licenses.

## Code map

| Entry point | Responsibility |
|---|---|
| [mod.json](../mods/file-actions/mod.json) | Declares a file link handler and the File Actions for Selection palette command. The mod does not dock a new panel. |
| [link.js](../mods/file-actions/link.js) | Passes non-file links through. Opens a popup with the file link and the pane that produced it. |
| [paths.js](../mods/file-actions/paths.js) | Reassembles a selected terminal range, generates possible paths and classifies external opens and previews. |
| [files.js](../mods/file-actions/files.js) | Checks candidate metadata on the source machine and saves individual remote copies. |
| [main.js](../mods/file-actions/main.js) | Chooses a file, presents the menu, rechecks the target, invokes desktop actions and renders previews. |

## Getting the target

**Recognized links.** Herdr supplies a [LinkClick](reference/herdr-app-0.1.21/herdr.d.ts#L496) with the original destination and source machine, working directory, terminal, pane, tab and space. Prefer a verified local `link.path`. Remote or unresolved paths may have a null path. Resolve `link.raw` against the source machine and directory. The display label can differ from the destination.

**Selections.** The palette command reads selected terminal cells with `terminalRows` (up to 128 rows), accounts for wide glyphs and supports backwards selection. It joins soft wraps and rejects a selection crossing a hard line break. It does not search a conversation log. Try literal names before removing punctuation and line suffixes. Check the working directory before checking visible child directories for a bare name. Multiple matching children require an explicit choice. The current search goes one level deep and skips fallback lookup in the home directory or filesystem root.

## Right-click

The [host menu API](reference/herdr-app-0.1.21/mod-guide.md#layouts-layoutsnamejson) passes the clicked terminal and pane to a custom `terminal_menu`. The payload lacks the clicked cell, token and link destination. The custom menu replaces the whole terminal menu. The [link handler API](reference/herdr-app-0.1.21/mod-guide.md#terminal-link-handlers) has richer target information for Command-click, but plain bare filenames can be skipped by the host.

This matters when a terminal displays ten paths and the user clicks the blank area beside one of them. Looking for paths on screen could produce ten plausible answers. The expected result is the normal terminal menu. Likewise, a prior selection alone cannot tell us where the latest right-click landed.

For a future host integration, check whether that event can carry a target or cell position tied to the visible terminal revision. Validate the clicked span if the view changes. Preserve the stock menu on whitespace. A Files panel integration can use the row's known target directly and should retain its upload and download actions.

## Actions and data flow

- **Open** passes a path argument to macOS `/usr/bin/open`. **Reveal in Finder** adds `-R`. The host's default association determines the application. Executables, symlinks and some launcher formats have restricted actions. A file association can still have side effects, including archive extraction.
- **Preview in Herdr** creates a mod tab. **Split Right** and **Split Down** use `pane.split` with the source pane, direction, mod and props. The code checks that the pane still belongs to the original terminal before splitting. Markdown uses `TextView.markdown` with raw HTML disabled. Other supported text uses a read-only editor. The preview limit is 1 MiB.
- **Copy Path** sends the full source path to `pbcopy`. Terminal text is passed as positional arguments to fixed shell scripts. Filesystem access runs with the user's permissions.
- Remote **Open**, **Reveal in Finder** and **Download** use `hc exec --on` to read a single file. The mod creates a unique directory under `~/Downloads/Herdr/`, checks the byte count, and moves the temporary file into place. Copies are limited to 8 MiB, remain local and do not sync back. No recursive folder download or cache reuse. Use the existing transfer tool for larger files.
- The file check compares kind, device, inode, modification time and size. This detects many replacements but does not verify whether text under a mouse pointer changed. The SHA-256 comparison in the [acceptance record](acceptance-v0.1.0.md) was an independent test of a download.

## Development and rollback

1. Read the [requirements](requirements.md) and the API definitions shipped with the target Herdr version. On macOS the current installation writes its guide and types to `~/.config/herdr-app/AGENTS.md` and `~/.config/herdr-app/herdr.d.ts`.
2. Run `node --test tests/*.test.js` and `sh tests/check-views.sh` from the repository root. The latter uses temporary copies and the installed Herdr checker. It does not establish that live mouse clicks or SSH transfers work.
3. Use the [installation instructions](../README.md#install-in-a-personal-layout) and an isolated test space. Save the old layout name and handler order. A broad file handler before File Actions may consume the click. Check the original layout too, since Herdr can register handlers automatically.
4. Repeat the [manual checks](../RECIPE.md#manual-acceptance-checks) on disposable files. Verify the opened file, Finder selection or actual preview content. Capture any remaining gaps separately from check results.
5. Switch back with **Command-Shift-L** if needed. Compare terminal IDs and the previous layout and key bindings. A personal layout clone does not inherit later structural updates from Herdr.
