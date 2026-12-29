# Herdr File Actions

Open a document in its default Mac app, reveal it in Finder to share it, or keep a Markdown preview beside your conversation.

**0.1.0 · Developer preview** for [Herdr App](https://github.com/herdrdev/herdr-app) on macOS. The mod uses the desktop API available in 0.1.21. It has no npm or Python runtime dependencies.

## Use

- **Command-click a recognized file path** in a terminal to bring up the file menu.
- For a bare filename such as **现有资料.rar，**, select the filename in the terminal, open the command palette with **Command-Shift-P**, and choose **File Actions for Selection**. The selection must be a single logical line. Soft wraps and wide characters are supported.
- Select a result if several folders contain the same name. The lookup checks the source terminal's working directory first. For a bare name it also checks immediate, visible subfolders of that directory, except under the filesystem root or home.
- **Open** uses the default macOS association. **Reveal in Finder** selects the file without opening it. Use Reveal for archives if you do not want them extracted.
- **Preview in Herdr** opens a read-only tab. **Split Right** and **Split Down** add a read-only viewer beside the source conversation. Markdown is rendered and supported text formats use a code view. The limit is 1 MiB.
- **Copy Path** copies the original absolute path. On remote machines, **Download** saves a fresh local copy. Open and Reveal also save a copy first. Look in the machine-specific subfolder under **Downloads/Herdr**. Edits are never synced back.

Herdr 0.1.21 provides a terminal ID and pane ID to its right-click menu. It does not provide the clicked word or cell. This release leaves the terminal right-click menu and Files panel alone. A file-only right-click menu at an exact terminal position is still a goal.

## Install in a personal layout

Review the source before installing. Herdr mods can run programs with your account's permissions. Back up your active layout and note its current name. Duplicate that layout in Herdr, switch to the duplicate, and give it a distinct name such as **main-file-actions**. If another file handler is installed, keep it out of the test layout or place File Actions first.

From this repository's root, in a Mac terminal, run

~~~sh
(
  set -eu
  dst="$HOME/.config/herdr-app/mods/file-actions"
  test ! -e "$dst" && test ! -L "$dst" || exit 1
  herdr-app check "$PWD/mods/file-actions"
  cp -R mods/file-actions "$dst"
)
~~~

Check the duplicate layout's root **link_handlers** array. Herdr may register a new handler automatically. Ensure **file-actions** appears once and precedes other handlers for files. Preserve unrelated URL handlers. Check the running layout with **herdr-app status**.

To revert, switch to the original layout with **Command-Shift-L**. Check its handler list too, since Herdr may have added new handlers automatically. Remove only the **file-actions** entry if present. Close test previews before moving the installed mod folder out of **mods**.

## File handling and limits

The link handler receives the clicked target and source context. Selection mode reads only the selected terminal rows. The mod runs fixed shell scripts with paths as positional arguments to check metadata and find candidates on the source machine. It uses Herdr's text reader for previews, and the local macOS open and pbcopy tools for desktop actions. It has no analytics or external service.

- Use only trusted files. Open launches the registered application. Executable files, symlinks and common launcher formats have restricted actions. These checks cannot establish that a document is safe.
- Remote actions use the existing Herdr machine and **hc exec** with a POSIX shell, stat and cat. Desktop copies are limited to 8 MiB. Use your usual transfer tool for larger files. Remote folders are never downloaded recursively.
- File metadata is checked again before opening. File copies are saved under unique names and checked for expected length. Copies remain until you remove them.
- The preview does not monitor ongoing changes. Open the file again to reload. Line suffixes help resolve a path but do not move the editor cursor.

## Development

For a continuing implementation run, read the [agent guide](AGENTS.md), [delivery goal](GOAL.md) and [current checkpoint](TASKS.md). Run `node scripts/check-goal.mjs` to see which requirements and acceptance groups are still open.

Start with the [product requirements, revision 2](docs/requirements.md). The [architecture](docs/architecture.md) explains component boundaries. The [verification matrix](docs/verification.md#traceability-matrix) links each requirement to its [technical design](docs/technical-design.md) and expected evidence. For precise right-click support, see the [desktop extension proposal](docs/host-integration.md).

For the released preview use the [v0.1.0 implementation notes](docs/development.md) and [acceptance record](docs/acceptance-v0.1.0.md). The [project guide](docs/README.md) also covers community research and versioned references.

Run **node --test tests/*.test.js** with Node 22 or later. Run **sh tests/check-views.sh** on a Mac with Herdr installed to exercise the checker with a test menu, chooser and Markdown viewer. Before rollout, follow [the manual checks](RECIPE.md). These include an actual click, both split directions, a remote copy comparison and restoring the previous layout.

[MIT license](LICENSE) for the mod. [Reference materials](docs/reference/README.md) retain their original licenses. Independent community project.
