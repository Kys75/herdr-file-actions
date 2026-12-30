# Herdr File Actions

Right-click a document in Herdr, open it in the Mac's default app, reveal it in Finder, or read it beside the conversation. For a remote file, keep a temporary local copy or explicitly download one.

**[Version 0.3.0](https://github.com/Kys75/herdr-file-actions/releases/tag/v0.3.0)** for macOS and Herdr App 0.1.21. Install the mod in a personal layout. Add the separate Apple Silicon app for exact terminal right-clicks and hover. See the [real-device results](https://github.com/Kys75/herdr-file-actions/blob/main/docs/evidence/revision-3.md) and [delivery tracker](https://github.com/Kys75/herdr-file-actions/blob/main/TASKS.md). The [0.1.0 preview](https://github.com/Kys75/herdr-file-actions/tree/v0.1.0) used different gestures.

## Use

| Gesture | Enhanced desktop | Stock desktop |
|---|---|---|
| Hover over a path | Underline and pointing hand using visible cells | Standard Herdr behavior |
| Right-click the filename | File actions for that reference | Standard pane menu |
| Right-click inside a selected path | Use the full selection, including a backward drag | Use the selection command |
| Right-click a gap | Original pane controls, even with an old selection | Original pane controls |
| Command-click | Direct Open with any necessary checks | Direct Open for file links detected by Herdr |
| Select a path and press Command-Shift-P | Choose **File Actions for Selection** | Same command |
| Right-click a panel row | Common file menu with the panel adapters | Same menu with the adapters |

Ordinary clicks and drag selection still work. If the terminal program owns right-clicks, use Shift-right-click to route a click to Herdr. Web links retain their normal behavior. Select one complete path. Both the command and enhanced desktop can follow soft wraps and bounded hard breaks, including indented directory continuations. A selection cannot override an explicit link. The 0.2.0 desktop can run this mod but lacks selection-aware right-click. Upgrade the desktop too for that gesture.

For new agent replies, ask for the actual source path on a separate line as inline code. A descriptive title alone may have no visible destination. The mod and installer leave agent settings alone. Examples include `part.3mf`, `data.7z`, `./runs/rev@2.txt` and `./图纸/样品 (2).md`. Plain filenames keep literal percent signs. Ambiguous email-like names are easier to identify with a leading `./`.

A highlight marks a possible reference. The click verifies the source, file and location. For a missing bare name, the mod can search the closest verified Git worktree. Multiple matches show full paths and source modification times, newest first. Select one explicitly or press Escape. A changed target or an incomplete search requires another selection.

### Actions

- **Open** uses the configured Mac application. **Reveal in Finder** selects the file or folder in its parent. Use Reveal to share an archive without opening it. If Open fails, File Actions checks the actual file on the display Mac. When macOS has no associated application, use **Reveal in Finder**, **Copy File** or **Copy Path**. A verified remote copy remains available after a failed launch. File Actions checks its contents and source again before reuse. You can open a safe document even if Herdr has no preview for its format.
- **Preview in Herdr** creates a read-only area in the source space. Open more files to get inner tabs. **Split Right** and **Split Down** create independent viewers. Close a single inner tab with its ×. A stale view retains its last contents and offers **Retry**.
- **Copy Path** puts the original absolute source path on the Mac pasteboard. **Copy File** puts a file URL there for Finder or a compatible draft. A remote file is copied to the Mac first.
- **Download** is available for remote files. Copies go to `~/Downloads/Herdr`. A conflicting name gets a numbered suffix. Opening a remote folder navigates Files. **Terminal folder** returns to the directory the panel was following.

**Conversation Files** sits next to Files and Changes. Use Refresh to check visible references, enter a filename fragment and choose a type. A mention alone does not establish that an agent produced a file. Where a stable discussion identifier is unavailable the panel says **Current terminal**. Its temporary list is scoped to that terminal instance. A fresh terminal is the clearest boundary when changing discussions inside an agent that does not expose a switch. The mod does not read full conversation history.

## Install in a personal layout

Use Node 22 or later for the installer. The runtime is a JavaScript mod for Herdr and has no npm services. Review any mod before installing it. Herdr mods can run programs with your account's permissions.

Download the [mod ZIP](https://github.com/Kys75/herdr-file-actions/releases/download/v0.3.0/Herdr-File-Actions-0.3.0.zip) for either mode. For the enhanced mode also download the [macOS arm64 app ZIP](https://github.com/Kys75/herdr-file-actions/releases/download/v0.3.0/Herdr-File-Actions-0.3.0-macos-arm64.zip). Compare each download with [SHA256SUMS](https://github.com/Kys75/herdr-file-actions/releases/download/v0.3.0/SHA256SUMS) using `shasum -a 256`. Inside the extracted mod folder run `shasum -a 256 -c SHA256SUMS` to check the files.

1. Start Herdr App 0.1.21 once. Confirm `herdr-app --version` and `hc --version`. The tested Core is 0.1.23. The display Mac and source computers need system Perl with Time::HiRes, Fcntl and Digest::SHA. The Mac also uses its built-in AppKit, AppleScript, open, sips and pbcopy tools.
2. For both panels use [Files Transfer at 28f84dd](https://github.com/vladimiryakimenko/herdr-files-transfer/tree/28f84ddd0b72704011740a428cf722ddf455648c). If it is missing, copy that revision's entire `mods/files-transfer` directory into `~/.config/herdr-app/mods/`. Keep any existing installation intact. The adapter checks that version and the built-in Sheet tabs files. If either check fails, the originals stay in place. The original panel's remote uploads and explicit folder transfers need its usual direct SSH connection.
3. Extract the mod archive and run the installer from the extracted folder, or run it from this checkout. Save the printed rollback command. Pick one of the installation modes below.

**Enhanced desktop.** Install the separately built Apple Silicon application as `~/Applications/Herdr File Actions.app`, keeping Herdr.app installed. The independent build is ad-hoc signed and has no Apple notarization. If macOS does not accept it, use the [source build instructions](https://github.com/Kys75/herdr-file-actions/tree/main/host). Install the layout before first use.

~~~sh
node scripts/install.mjs --enhanced --base main
~~~

Open Herdr File Actions and select **main-file-actions-v2** with Command-Shift-L. The launcher uses `~/.config/herdr-file-actions` for desktop files by default. It retains the existing Core connection and leaves the stock desktop CLI in place. A separate app home can still display real terminals. For an isolated test set both a separate app home and a dedicated Core session. The enhanced app does not follow stock app updates automatically.

To check the active version, open Conversation Files or a File Actions menu. Hover over the menu heading for its version. The enhanced CLI at `~/Applications/Herdr File Actions.app/Contents/MacOS/FileActions` accepts `status`. The app home's `shared.json` records `file-actions.loaded` as `0.3.0/enhanced` or `0.3.0/stock` after the mod has loaded.

**Stock desktop.** Switch to the built-in main layout before a first install. Herdr can automatically register a newly discovered handler in a personal layout. The following command uses the stock app home.

~~~sh
node scripts/install.mjs --base main
~~~

Select **main-file-actions-v2** with Command-Shift-L. Use `--base` with the name of a compatible original personal layout to retain its other blocks and link handlers. Choose a new destination with `--layout`. Add `--mod-only` to install the core actions without panel integration. That mode omits Files row handling, remote folder navigation and Conversation Files. Keep the original mod folder and layout names available for recovery.

### Update and rollback

Keep a copy of the previous app before upgrading. Run the same installer with the same base and destination for an update. If the enhanced home already includes both required panels, set `HERDR_APP_HOME="$HOME/.config/herdr-file-actions"` for that installer invocation to use it as the source. It checks staged copies before replacing files. Backups are in the selected app home's `data/file-actions/installs`. For rollback, close test previews, switch back to the saved original layout, and run the exact rollback command printed during installation. Use the same home and roll back the latest installation first. Manually changed installation files require review before automatic restoration. For desktop rollback, reopen stock Herdr without stopping Core. Keep your permanent downloads and any locally edited copies.

### Data and limits

- Remote actions use the original machine ID, session and Core route. The mod does not send terminal transcripts to a service or write edits back. Temporary file copies live under `data/file-actions/cache` in the desktop app home. The installer leaves this data alone.
- Files of 8 MiB or larger require confirmation before a full remote transfer. The transport verifies each bounded read and compares SHA-256 digests. The cache retains recently used copies for seven days and protects edited files and active or uncertain clipboard leases. Copies handed to Finder or another application are retained for manual review because the system cannot reliably report when they are no longer in use. Keep a permanent copy with Download.
- Git search stops at 30,000 entries, 64 matches, 128 KiB of records or its time budget. It skips repository metadata and does not follow directory symlinks. Use an absolute path outside a verified project.
- UTF-8 text over 1 MiB is read in 256 KiB pages. Markdown formatting is per page. Native image previews use macOS conversion with a 40 megapixel safety limit. PDF, office and other unsupported formats retain external actions. A diagnostic line suffix helps find a document without choosing an editor.
- Only open trusted documents. Launchers, application bundles, executable files, links and special files have restricted actions. No filename test can guarantee document safety. Clipboard and external app behavior depend on macOS and the receiving application.

## Development

Read the [project guide](https://github.com/Kys75/herdr-file-actions/tree/main/docs) and [manual checks](RECIPE.md). The desktop changes are a separately maintained patch against the pinned host. Run `node --test tests/*.test.js`, `sh tests/check-views.sh` and the [host checks](https://github.com/Kys75/herdr-file-actions/tree/main/host). The strict tracker checks evidence links and status. Live checks remain essential.

File Actions is MIT licensed. Generated adapters retain their Apache-2.0 license and notices. The desktop integration includes Herdr's license and third-party notices.
