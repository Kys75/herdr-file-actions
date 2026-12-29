# Herdr file actions

Requirements for the macOS desktop app, 2026-12-28. This is a design brief. Existing terminals and layouts stay in place.

## P0 — What a click should do

Use English for all new menu items, tooltips, errors and progress messages. Match Herdr's appearance and keyboard conventions. Show filenames in their original language.

| Target | Expected behavior |
|---|---|
| File in a conversation or the Files panel | Right-click shows only file actions. Hide the terminal controls and their icons. |
| Empty terminal area | Keep Herdr's normal right-click menu, including its icons and terminal splits. |
| Folder | Open the folder in Finder. Reveal in Finder selects the folder in its parent. |
| Recognized file link | Support Command-click as a direct entry point to file actions. |

### File menu

| Label | Action |
|---|---|
| Open | Use the system default app for the file. Never hard-code an editor or change system associations. |
| Reveal in Finder | Select the file in Finder so it can be dragged into another app or shared. |
| Preview in Herdr | Show a supported file inside Herdr. Keep the conversation intact. |
| Split Right | Open an independent file preview to the right of the source pane. |
| Split Down | Open an independent file preview below the source pane. |
| Copy Path | Copy the original path on the source machine. |
| Download | Save a remote file to Downloads. Keep the existing Files Transfer upload and download actions. |

Splits show the file itself. Opening and closing them must preserve the source conversation, draft and running process. Allow multiple previews to coexist. For an unsupported format, disable preview and preview splits, and keep Open and Reveal in Finder available. Opening an archive must be an explicit choice. Selecting or revealing it must never extract it.

## P0 — Path recognition and compatibility

1. Resolve targets against the clicked pane's machine and working directory. Support local MacBook and remote terminals on Mac mini, Linux compute hosts and Linux cloud servers, including Codex, Claude Code and Antigravity output.
2. Prefer a verified hyperlink destination over its display label. Support absolute, relative and home-relative paths, bare filenames, file URLs, Markdown destinations, OSC 8 links and line or column suffixes.
3. Preserve Unicode, spaces, parentheses, internal punctuation and wrapped lines. Check for a literal filename before trimming adjacent prose punctuation or a location suffix. Use terminal cell widths for wide characters.
4. Try the working directory first. Limit fallback lookup to the relevant project. When multiple matches remain, show the source machine and candidate paths in a chooser. A missing file should produce a clear message. Never guess another machine or a similarly named file.
5. Recheck the clicked target when output updates. Changes elsewhere on screen must not invalidate an unchanged target. If the target itself changes, ask for a fresh click.
6. For a remote file, retrieve only the selected item to a machine-specific local copy before external opening or revealing. Indicate that it is a copy, refresh stale copies and never sync edits back automatically. A remote folder needs a remote browser or an explicit download action. Avoid automatic folder downloads.

## Acceptance examples

| Input or action | Pass condition |
|---|---|
| `现有资料.rar,` or `现有资料.rar，` in an answer | Resolve `现有资料.rar` when the comma is punctuation. Reveal selects the archive. Open follows macOS associations. Test both an embedded link and plain text. |
| `./报告/实验数据 (1).pdf` across a line break | Select the full path with its space and parentheses from either visible line. |
| `报告：第一阶段.md` beside a Chinese list separator | Preserve the internal colon. Do not absorb adjacent prose. |
| `src/main.py:42:7` | Resolve the file. Internal preview may jump to the line. External Open still uses the default app. |
| Right-click a Markdown link, then choose Split Right and Split Down | Each preview renders Markdown in the requested position. The original chat stays usable. |
| Right-click whitespace on a screen full of file paths | Show the original terminal menu. A nearby file never changes this result. |
| Same basename in two subfolders, or on two machines | Stay on the source machine. Ask which file to use if the path is ambiguous. |

## Implementation boundaries

Herdr App 0.1.21 exposes `link_handlers` for recognized Command-clicks and `pane.split` with a viewer mod, `props` and a direction. A file tree row already knows its target. The terminal's `terminal_menu` receives the pane and terminal identifiers. It lacks the clicked cell, word and link. The native text detector also skips plain bare filenames.

First verify whether the host can expose a clicked cell or link target for a context menu. If needed, propose a small change to Herdr App for that information, including a reliable empty-area result. An interim picker for selected text or recognized links does not satisfy the precise right-click requirement. Keep the original layout and the Files Transfer panel available for rollback.

### References

- [Herdr desktop mod guide](reference/herdr-app-0.1.21/mod-guide.md) and [API types](reference/herdr-app-0.1.21/herdr.d.ts)
- [Previous TUI mouse patch](reference/tui-v0.3.7/patches/herdr-0.9.5/desktop-client.patch), [file actions](reference/tui-v0.3.7/plugins/local-files/file_actions.py) and [tests](reference/tui-v0.3.7/tests/test_file_actions.py)
- [Herdr Open Path](https://github.com/kazimshah39/herdr-open-path) and [Path Menu](https://github.com/Lakris2407/herdr-mods/tree/main/path-menu)
