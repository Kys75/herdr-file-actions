# Community research and earlier file actions

Research snapshot from 2026-12-28. These are source and documentation observations. Only the [desktop acceptance record](acceptance-v0.1.0.md) describes live File Actions tests.

## What to reuse

The original need was to locate an agent's output for sharing, open files in the Mac's default applications and keep several previews alongside a conversation. Three user actions require different data.

| Gesture | What the desktop app supplies | Consequence |
|---|---|---|
| Command-click a recognized link | Destination, terminal, working directory and source machine | Resolve against the original machine, including when the display label hides the path. |
| Right-click a terminal | Terminal and pane identifiers | A screen scan can produce a list. It cannot reliably tell which path was clicked or whether the click landed on whitespace. |
| Right-click a file tree row | The tree component knows the logical path | Integration belongs with the row's existing file actions and transfer controls. |

Herdr's [gallery](https://herdr.dev/gallery/?type=mods) and GitHub provided the following examples. Check the license in the relevant subdirectory before reusing code. Listing a project here does not add it as a dependency.

### Terminal paths and menus

| Project | Approach and tradeoff |
|---|---|
| [Path Menu](https://github.com/Lakris2407/herdr-mods/tree/main/path-menu) | Local terminal menu with up to six visible paths, default open and Finder reveal. The [old repository](https://github.com/Lakris2407/herdr-path-menu) is archived. The package has its own Apache-2.0 license. Check bare CJK filenames separately. |
| [Herdr Open Path](https://github.com/kazimshah39/herdr-open-path) | MIT. Opens folders in Finder, reveals archives and sends ordinary files to an editor. Remote links pass through. This motivated a menu with an explicit default-app action. |
| [Open Outside](https://github.com/vtinev/herdr-setup/tree/main/packages/open-outside) | Routes common media and PDF to desktop associations and code to an editor. Its documentation describes a different SSH workflow based on remote editing. |
| [Finder Reveal](https://github.com/klukacin/herdr-finder-reveal) | A TUI plugin for local hyperlinks. Its Ctrl-click mechanism belongs to the earlier terminal client. |
| [Openr](https://github.com/wraithyy/herdr-openr/tree/master/herdr-app-mod) | Recent paths and URLs in a picker. Useful when there is no exact click target. |
| [Agent Files](https://github.com/bersimao/herdr-agent-files) | A list of files touched by an agent, an alternative to locating a particular message. |

### Remote files and previews

| Project | Approach and tradeoff |
|---|---|
| [Open Local](https://github.com/netruner/herdr-open-local) | MIT preview. Can discover files from terminal text and linked transcripts. Remote work uses Python helpers and copies. Its document and bundle limits apply independently of this project. |
| [Herdr Preview](https://github.com/CodeEagle/herdr-preview) | Apache-2.0. Local and remote previews, cache, Finder reveal, a native HTML viewer and port forwarding. A remote reveal locates a cached copy. |
| [Remote Open](https://github.com/jeffarese/herdr-remote-open) | Brings remote documents to the local Mac and includes a picker for rendered Codex links. Also handles remote web links. |
| [Herdr File Jump](https://github.com/hpeng526/herdr-file-jump) | Opens a remote path in the Files panel and handles line coordinates. |
| [File Viewer](https://github.com/haowjy/herdr-file-viewer/tree/main/viewer) | In-app document viewer with external open and download for other file types. Useful reference for split panes. |
| [Files Open](https://github.com/Raquelle97/herdr-files-open) | A file tree with text previews and desktop opening for other types, including remote copies. |

### Files panel

- [Files Transfer](https://github.com/vladimiryakimenko/herdr-files-transfer/tree/28f84ddd0b72704011740a428cf722ddf455648c) was already in use. It supports Finder paste, remote downloads and local Finder reveal. Its earlier upload and download checks belong to that mod. Keep this panel when testing File Actions.
- [Files Open With](https://github.com/tomislavpet/herdr-files-open-with) and [another implementation](https://github.com/matright/herdr-mods/tree/main/files-open-with) show how to attach desktop actions to file rows. Replacing the panel outright can displace the transfer controls.
- [File Explorer](https://github.com/wiraperdana/herdr-file-explorer) demonstrates drag, drop and file management. [Finder Open](https://github.com/scarrillo/herdr-mods/tree/main/finder-open) opens the terminal's folder.

## Earlier deployment observations

The older Open Path mod required an available Python runtime and defaulted to an editor missing from the test Mac. Switching the interpreter resolved a launch error. It did not establish the desktop behavior required for documents. Two personal layouts inherited that handler. Check the actual handler list on each layout rather than inferring it from the layout name.

## Regression cases from the TUI implementation

The [archived components](reference/README.md#earlier-terminal-client) used a patched Rust client and Python helpers. Their fixes suggest useful desktop tests. The new mod runs through Herdr App's JavaScript API.

| Earlier work | Regression to preserve |
|---|---|
| October 27–29 | Resolve relative paths from the foreground program's directory. Preserve quotes, spaces, internal parentheses and a wrapped path inside a table without capturing the adjacent column. |
| November 11 | Pin each remote operation to the original terminal and machine while it is pending. Fetch a local copy for viewing or sharing. Keep the original remote file unchanged. |
| December 4 | Preserve a full-width colon inside a name, split lists at an ideographic comma, and avoid treating the version suffix of a styled link as its destination. |
| December 16 | An unrelated line redraw should not invalidate a stable menu target. A different file at the original location must trigger a fresh selection. |
| December 17 | When two destinations share a rendered title, let the user choose and support cancellation. Do not silently switch to the most recent file. |

The earlier helper could consult agent history for rendered labels. The desktop preview limits its inputs to the delivered link or selected terminal rows. Carrying the regression cases forward does not authorize reading a transcript.
