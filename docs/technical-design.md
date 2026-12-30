# Technical design by requirement

**Target** [PRD revision 3](requirements.md#current-release-scope) · **Baseline** [v0.2.0](evidence/release-v0.2.0.md) · **Date** 2026-12-31

Start with the [revision 3 checks](verification.md#revision-3-acceptance). This design extends the existing mod and [desktop protocol](../host/README.md). The other feature contracts remain regression coverage. See [architecture](architecture.md) for request ownership.

## Agent instruction rollout

Use the [single sentence in the PRD](requirements.md#one-agent-instruction) or its approved translation, once per effective user profile. This is a separate setup action on the machine and account **running the agent**. Keep it out of the plugin, installer, project rules and terminal input. File Actions must work with or without the convention.

| Producer | Configuration discovery | Rendering consequence |
|---|---|---|
| [Codex CLI](https://learn.chatgpt.com/docs/agent-configuration/agents-md) | Resolve `CODEX_HOME`, normally `~/.codex`. Check the active `AGENTS.override.md` before choosing `AGENTS.md`. Avoid shadowing existing instructions. | [Document links](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/tui/src/terminal_hyperlinks.rs#L227-L295) can support internal clicks without a terminal URI. A separate visible path remains useful. |
| [Antigravity CLI](https://antigravity.google/docs/rules/) | Inspect active personal rules including `~/.gemini/AGENTS.md`, `~/.gemini/GEMINI.md` and their `~/.gemini/config/` equivalents. Choose one effective source. | A reply may display a path, a link or a filename in prose. An [input suggestion](https://antigravity.google/docs/at-mentions/) can display several columns. |
| [Claude Code](https://code.claude.com/docs/en/memory) | Check the active user configuration directory, normally `~/.claude`, and the loaded `CLAUDE.md` or user rules. | [Fullscreen and classic displays](https://code.claude.com/docs/en/fullscreen) differ. Output can have indentation, hard row breaks or a shortened label. |

Inventory authorized profiles before writing. Back up affected files privately, preserve existing content, permissions and overrides, and skip an equivalent rule already in effect. Check discovery in a fresh session or via the client's supported inspection command. Repeat setup to check idempotence. Remove only this change on rollback, preserving subsequent user edits. Never restart a working agent to force a reload. Record configuration loading, actual reply appearance and file actions separately.

### What the desktop can observe

These field observations motivated revision 3. They describe the sampled screens and do not certify a fix.

- A Codex reply showed a clickable descriptive title. The observed terminal cells exposed no OSC 8 address. The title and the verified filename differed. The same file could be previewed from its Files row. Keep label clicks and actual visible path clicks separate.
- Antigravity displayed relative paths in prose and a multi-file edit summary. A bare name elsewhere lacked verified project context. That does not establish failure of qualified paths.
- Claude Code showed four paths at 92 columns that broke inside a component and continued with five leading spaces and more directories. A previously reported temporary result was unavailable during inspection. Its existence at the original click remains unknown.
- A source machine and a second Mac's cached engineering file had identical byte counts and SHA-256 digests. Only the source Mac had an associated application. A probe using a nonexistent file was inconclusive. Test eligibility, copying, system opening and embedded preview separately.

## Where to make each change

| IDs | Entry points | Responsibility |
|---|---|---|
| FA-001–003 | [Source binding](../mods/file-actions/source.js), [link callback](../mods/file-actions/link.js) | Keep the original source through asynchronous work. |
| FA-004–007 | [Recognizer](../mods/file-actions/pointer.js), [popup](../mods/file-actions/main.js), [desktop patch](../host/herdr-app-0.1.21.patch) | Determine selection membership at the click before reducing input to a token. |
| FA-008–016 | [Actions](../mods/file-actions/actions.js), [OS and source calls](../mods/file-actions/io.js) | Distinguish application availability from launch and transfer outcomes. |
| FA-017–021 | [Paths](../mods/file-actions/paths.js), [inspection](../mods/file-actions/files.js), [revalidation](../mods/file-actions/io.js) | Verify complete paths including ambiguous joins and unusual names. |
| FA-022–024 | [Viewer](../mods/file-actions/viewer.js), [reader](../mods/file-actions/preview.js) | Preserve renderer limits and external actions. |
| FA-025–027 | [Transfers](../mods/file-actions/transfer.js), [popup](../mods/file-actions/main.js) | Keep verified copies safe and attribute failures to the right stage. |
| FA-028 | [Conversation Files](../mods/file-actions/panels.js), [Files adapter](../adapters/files-bridge.js) | Preserve row identity, transfer controls and terminal boundaries. |
| FA-029–030 | [Installation](../scripts/install.mjs), [tests](../tests/), [live checks](verification.md#live-runs) | Verify coexistence, rollback and actual outcomes. |

## Platform and input

### FA-001 Platforms and distribution

Keep the entry points in [mods/file-actions](../mods/file-actions/). Package the mod independently of the optional host diff and any panel adapter. The desktop adapter owns Finder, Launch Services, the Mac pasteboard and local copies. The source adapter owns metadata, directory lookup and reads on a local Mac or a connected macOS or Linux machine. Always run the opener on the display Mac.

Discover available routes through `machines()` and `hc machine ls --json`. Check the selected machine's identity and session when performing I/O. Cache device capabilities within a connection generation. Report an unavailable operation on unsupported systems. Windows desktop support has no release claim yet.

### FA-002 Bind the source once

In [link.js](../mods/file-actions/link.js), take the host's `source`. For selected text, capture `focused()`, its selection, cwd, space, tab, pane and terminal together before the first await. Validate a machine prefix against the originating space and terminal. For panel actions take the row's own origin. A preview pane can have no terminal. Use its captured source for file actions.

Treat missing machine information differently from an explicit local source. Reject contradictory identities. Preserve the machine ID plus session and map to the current route on that desktop. Drop results from a previous connection generation. Never reconstruct an origin from a workspace title, tab position, colors or the most recently focused panel.

### FA-003 Host capability boundary

Start from the [shipped v1 patch](../host/README.md) against the pinned 0.1.21 checkout. Check for a public API that provides equivalent hit and selection data first. If necessary, add [selection support](host-integration.md#selection-at-right-click) in a separate build. A stock client keeps the standard terminal menu, recognized links, selection fallback and file-row actions. Document which mouse cases require the extension.

The [released API](reference/herdr-app-0.1.21/herdr.d.ts#L495-L525) has neither a cell index on the popup target nor an anchor validation method. A terminal-wide candidate list cannot satisfy FA-006. Do not change Core or individual agent launch commands to emulate this event.

### FA-004 Hover from display cells

Use the host's grid geometry to sample the hit cell and nearby text. Return a list of display spans from a pure recognizer. Draw underlines for all relevant physical rows and a hand cursor only while the current hit remains valid. Include wide glyphs and spaces internal to a filename. On leave, reflow or loss of focus, clear the highlight.

Do not call `inspect`, `stat`, Git, Core, the clipboard or a network client from this path. The existing native link resolver may check the filesystem. Reuse its geometry independently from that check. Coalesce moves within a span, bound work to visible text and measure input latency under continuous output.

### FA-005 Direct Open

Keep native plain left-click, drag selection and scrolling. Modify the [current file handler](../mods/file-actions/link.js) so that a recognized Command-click requests **Open**. Non-file schemes continue through the host. On an enhanced host a bare name can enter the same dispatcher. Preserve selection mode as an explicit menu command.

A link handler has [30 seconds to answer](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/src/mods.rs#L1750-L1771). Hand off to a request-owning view synchronously, then acknowledge the claimed file. Use a progress or choice view only when needed. Avoid a generic menu on the direct path. Once claimed, an error must never return `pass` and trigger a second opener. A decline before the claim is safe for an unrelated URL.

### FA-006 File-only context menu

Route a claimed pointer hit into `openOverlay` with an immutable request ID. Keep the native menu for whitespace, prose and non-file targets. Respect explicit program mouse routing. For an ambiguous name, open the chooser first and retain the original menu intent. Missing files produce a clear error. Never display pane split, zoom or close controls in the file menu.

In v0.2.0 the presence of `p.link` in [the popup](../mods/file-actions/main.js) skips `selectionRequest`. Consulting the current selection after a failed lookup would also miss fragments that never opened the popup. Decide at the originating view's right-click. See [selection at right-click](host-integration.md#selection-at-right-click).

For an in-range click on plain file text, capture one complete path, including supported multi-row selections. Use the same bounded reconstruction for the palette. Reject an ambiguous or stale selected range without retrying a substring. An unrelated selection has no effect. Preserve explicit link destinations, program routing, native gaps and direct Command-click.

### FA-007 Panel integration

The original [Files Transfer panel](https://github.com/vladimiryakimenko/herdr-files-transfer/blob/28f84ddd0b72704011740a428cf722ddf455648c/mods/files-transfer/main.js#L447-L460) already knows a row's root, relative name, directory flag and machine. Integrate in a separately named layout copy. At the row's right-button handler capture these fields, the owning panel instance, originating space, pane and a listing generation. Pass the exact row to the common menu. Never parse a truncated row label. Recheck the listing generation and root before acting.

Leave the empty panel's Paste here, normal click, paste shortcut and drag targets intact. Retain the original management and explicit folder-transfer actions, including their confirmations. Deduplicate overlapping actions by action ID. The File Actions dispatcher owns individual file downloads. Return delegated panel actions to the same live panel through a single-use request. An unavailable or incompatible adapter leaves Files Transfer unchanged and reports the integration gap. Review its license and retain notices before distributing a modified copy.

## Actions

Use [the common action list](../mods/file-actions/actions.js). Inputs are the target kind, origin, preview support, user intent, source pane and available capabilities. Return ordered English labels with stable action IDs. Re-evaluate eligibility on activation. A change while the menu is open cancels the old choice. Never apply it to the next row.

### FA-008 Open

For an eligible local document, pass the verified absolute path as one argument to `/usr/bin/open`. For a remote document, call the temporary-copy flow in FA-025 first. Preserve the original extension. Respect Launch Services and keep the default association unchanged. A successful command means the launch request was accepted. Live tests also inspect the opened document.

Recheck file type, permissions and launch policy at use. Keep restrictions on executable files, application bundles and launcher types. Do not follow a substituted symlink. Only an explicit Open action or its Command-click equivalent may send an archive to a default app. A blocked or unassociated file retains safe actions and an explanation.

The current `command` helper collapses launch failures into one string. Preserve a bounded reason from the OS adapter. On failure, query Launch Services or `NSWorkspace` for the **actual verified file URL on the display Mac**. A nonexistent example path can return no handler even for a supported type. Distinguish a confirmed absent application from a failed query, a launch refusal and a missing or changed copy. Never dispatch a second Open to diagnose the first.

Keep the verified copy available after launch failure. A user-requested Reveal or Copy File may reuse it after normal identity and freshness checks. Copy Path still returns the source path. Do not auto-reveal, set a default application, install a viewer or introduce a new preview engine. Keep [recovery actions](#fa-027-failures-and-recovery) accessible after both direct Open and menu Open.

### FA-009 Reveal in Finder

Pass `["-R", absolutePath]` to `/usr/bin/open`. A local item must be selected in its parent. For a remote file, reveal the FA-025 copy and label it **Local copy** with its source machine. Leave the item available for a Finder drag. Do not launch the file or extract it. If the local copy was removed, revalidate the source before fetching again.

### FA-010 Preview in Herdr

Use the source machine's reader. After checking the target, send the preview request to the registry in FA-023. A first preview creates a mod tab via `run("tab.new", {space: source.space, name, mod: "file-actions", props: {viewerId}})`. A repeated preview uses a viewer in that same conversation. Bind by ID and observe the tab list after creation. Avoid disclosing raw paths through a shared layout document.

### FA-011 Split Right

Check `panes()` for the captured source pane, terminal binding and space membership. If eligible, create a **new** viewer ID and use `run("pane.split", {pane: source.pane, direction: "right", mod: "file-actions", props: {viewerId}})`. Verify that the new mod pane appears in the originating tab. A floating terminal without a model pane cannot be split. Keep tab preview available.

### FA-012 Split Down

Reuse the same checks as FA-011 with `direction: "down"`. Each explicit split creates another viewer, even for a file already open. Ignore default focus and any reused tab. Preserve the terminal's contents, process and pending input. The host distinguishes [a mod pane from a new terminal](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/src/window.rs#L3525-L3537). Always supply the mod argument.

### FA-013 Copy Path

Revalidate the target before copying. Send the exact absolute source path to the local `pbcopy` through a fixed `printf %s` command or a native text pasteboard adapter. Use an argument for the path. Add no shell quotes, trailing newline, route alias or cache prefix. For a remote item this action needs no file transfer. A failed resolution leaves the clipboard alone.

### FA-014 Copy File

Obtain a verified local file or a leased FA-025 copy. Use the macOS pasteboard's file URL type through a small local system adapter. A possible implementation is a fixed JavaScript for Automation function receiving the absolute path through argv, creating an `NSURL` file URL and writing that object through `NSPasteboard`. Prove the exact call and error result in a prototype. A string on the clipboard does not satisfy this action.

Prepare the file before changing the pasteboard. Keep the copy pinned while it can still be pasted. Capture the pasteboard change count after a successful write. A changed count can end the clipboard lease after a grace period. If ownership cannot be proven, preserve the copy. Check Finder and an unsent chat draft. Document client-specific incompatibilities.

### FA-015 Download

Expose Download only for remote files. Invoke FA-026 with a permanent destination under Downloads. Choose a free filename at publication time. For a collision, allocate a numbered sibling while preserving the extension. Use an exclusive reservation or no-replace operation, including concurrent copies. Show the final path. A cached file may supply validated bytes, but the permanent download must remain independent of cache eviction.

### FA-016 Folders

Classify directories before choosing file actions. A local folder opens via Finder and can be revealed in its parent. A remote folder sends a machine-bound navigation request to the Files adapter in FA-007, selects the Files child in `panel-body`, then shows the panel. Give the adapter an explicit root override and a way back to the terminal folder. Clear the override when the originating context changes.

The stock Files panel follows the terminal directory. Merely showing it cannot navigate to an arbitrary folder. If the adapter is missing, expose Copy Path and explain that folder browsing needs the integration. Never change the terminal's cwd, send keystrokes or fetch a directory tree to simulate navigation.

## Path recognition

### FA-017 Trust the origin and destination

Resolve a confirmed file URI or OSC 8 destination before interpreting its label. A verified local `link.path` is eligible only with a matching local source. On a remote terminal `link.path` can be null. Use `link.raw` on that machine. Treat a web URL behind a file-looking label as a web URL. A broken explicit destination must not fall through to a similarly named local file.

When no direct destination exists, accept the text only if it is an unambiguous path candidate. Color, underlining, a version number or a file-like title alone cannot supply missing provenance. Do not open chat history, query an agent or edit its prompt to infer the target.

### FA-018 Search in the correct project

1. Expand `~/` on the source machine. Join a relative input to the originating cwd. A relative path without a trustworthy cwd needs a full path. Keep whitespace and case. Check literal candidates in priority order.
2. Only a missing **bare filename** is eligible for recursive lookup. Keep the [existing bounded worktree search](../mods/file-actions/files.js), including nested and linked worktrees. A missing explicit path, a generic home space or an unknown project cannot authorize a broad scan. This release adds no new search roots or similarity matching.
3. Walk the chosen root for an exact basename. Do not follow directory symlinks or traverse outside the verified root. Use a fixed helper with separate arguments and lossless path records. Return machine, absolute path, kind, size and source modification time. Cap time, visited entries, output bytes and results. Stop on cancellation.
4. Distinguish zero, unique, multiple and incomplete results. A truncated result set, permission gap or timed-out scan cannot justify automatic Open. Offer explicit candidates marked incomplete or request a full path. Never escalate privileges. Tune the budgets using the [search probe](verification.md#prototype-decisions).

### FA-019 Disambiguation

Deduplicate by machine and absolute path. Sort by source modification time descending, then by the full path for stable ties. Display the machine, full path and a readable modification time. Wrap long paths or provide a full detail view before selection. Indicate unknown time explicitly and place those entries last. Preserve selection by file identity, never by index after a list update.

When the list appears, Enter or a click selects a visible candidate. Esc cancels without clipboard, launch or download effects. Re-stat the chosen candidate and check its source. Do not silently choose the next row if it was removed.

### FA-020 Changes during output

Validate two independent things. A host anchor checks the rendered target, including an invisible URI. A filesystem stamp checks the selected file. Snapshot these before showing the final action list and recheck before an external effect. For a panel use the row and source generation. For a claimed selection verify the original view, endpoints, selected cells, row breaks and any destination. Loss of that evidence invalidates the request.

A global frame counter may change while the target stays valid. Re-evaluate the affected span. Ignore unrelated updates. If the terminal, pane binding, cwd, visible text, URI or verified file changed, abort the pending action with **The target changed. Select it again.** A new preview refresh is a separate operation with the rules in FA-024. Stock link callbacks lack a rendered-span anchor. Track that limitation in the results.

### FA-021 Parsing and display cells

Keep a map from each recognized text range to its original row and display columns. The API returns grapheme text and a `wide` flag, omitting spacer cells. Count wide cells as two columns. Keep the string offset mapping separate from terminal display columns. Generate only candidates whose spans contain the hit. The fallback command works on the explicitly selected span.

| PRD case | Algorithm and regression condition |
|---|---|
| A–C | Preserve Unicode, spaces, quoting and balanced parentheses. Never split a filename at its first whitespace. Keep visually similar filenames distinct when the source filesystem distinguishes them. |
| D | Try the literal name before dropping adjacent ASCII or CJK punctuation. Preserve the internal full-width colon in `报告：第一阶段.md`. A comma inside a verified name survives. |
| E | Use FA-018 on the captured machine for absolute, cwd-relative and home-relative paths. No substitution from the display Mac's home. |
| F | Join physical rows marked `wrapped`. Keep real trailing space glyphs on interior rows. Exclude unoccupied cells using the host's cell data. Never trim each row independently. Test both sides of the boundary with a competing filename lacking the space. |
| G–H | For hard breaks try only adjacent continuations consistent with edge geometry or the same table cell. Preserve column boundaries, escaped pipes, code spans and competing literal candidates. Require source verification. If the join would absorb prose, another column or an equally plausible target, decline or ask. |
| I | Prefer a supplied destination. For selected Markdown, scan balanced brackets and parentheses, respecting escapes. Remove exterior punctuation only after preserving the literal candidate. Stop before the next cell or link. |
| J | Decode a URI or encoded Markdown destination once. Preserve literal percent text in ordinary paths. Reject malformed escapes, control characters, encoded separators and foreign file authorities. Never use a URI host to switch machines. |
| K | Keep the exact filename before trying `:line`, `:line:column` or `#Lline` suffixes. Store coordinates separately. Never pass suffix text as an opener option. |
| L | Strip matching Markdown backticks around the target, keeping interior punctuation. An incomplete span cannot authorize a guessed path. |
| M | Recognize a complete path with or without visible backticks. Keep actual OSC 8 and Markdown destinations authoritative. A title cannot supply a missing URI. |
| N | Use one bounded join algorithm for clicks and selections. Allow a continuation to contain slashes. Carry the full span mapping through source verification. |
| O | Compare the hit cell and selection in the same terminal grid. Normalize backwards endpoints. Keep both the pointer anchor and the selected range until dismissal. |
| P | Accept extensions beginning with digits such as `.3mf` and `.7z`, including bare names. Keep literal internal `@` in paths. Preserve the literal-first order for leading `@` mentions and exclude email addresses, URLs, version numbers and terminal addresses. |

#### Reconstructing a visible path

1. In [pointer.js](../mods/file-actions/pointer.js), retain a map to actual display cells. Join soft wraps without removing printed spaces. For hard breaks consider only contiguous rows consistent with the same reference or table column. The current `rooted.test(right.text)` veto rejects valid continuations such as `unit/logs/run.txt`. A slash alone cannot establish a new target.
2. Use edge geometry, repeated indentation and explicit selection boundaries as evidence. Exclude bullets, surrounding prose and adjacent cells. Preserve plausible space-bearing variants where the break is ambiguous. Keep recognition bounded by rows, cells and input length. A clipped sample needs a full selection or a clear error.
3. Preserve the original rows and break types until after selection validation. [selectedText](../mods/file-actions/paths.js) currently rejects every hard break. Never concatenate arbitrary selected lines. A range containing multiple files, a web target or a truncated name cannot authorize a guessed join.
4. After a click, inspect credible complete spellings on the captured source. Check the literal path first. Deduplicate by source and absolute path. For multiple valid reconstructions use FA-019. Never allow a surviving basename or a missing joined target to redirect to an unrelated sibling. Revalidate before acting.

## Viewers

### FA-022 Read-only renderers

Inspect kind and size before reading. Use `readTextFile(path, {on})` for eligible UTF-8 text, with a 1 MiB host limit. Reject binary or undecodable data. Use the existing Markdown view with raw HTML disabled, and read-only EditorState for source and plain text. CSV and HTML can display as source. Unsupported files retain eligible Open and Reveal actions. Do not automatically launch a file because preview failed.

For the preferred image path, stage a verified image in the app's private data folder and supply a relative path to `image()`. Test existing native formats first. Reuse a system converter only for supported formats requiring it. Bound decoded dimensions and release the image with its last viewer. If SVG or tabular rendering requires a new engine, keep the existing fallback. Do not add a document parser, WebView server or editable control.

### FA-023 Registry and nested tabs

Maintain a desktop-local registry per conversation. A viewer holds an ID, an ordered list of source file keys, active file key, per-file scroll state, and the owning host space, tab and pane once observed. Inner tabs are controls inside the mod. The outer tab or split belongs to Herdr.

| Intent | Proposed deterministic selection rule |
|---|---|
| First ordinary preview | Create a dedicated mod tab in the source space. |
| Preview of an already open file | Focus its existing viewer and inner tab. Prefer the last-used match if duplicates were explicitly split. |
| New file with an existing preview area | Select the last-used eligible viewer in the same conversation. Append an inner tab and preserve siblings. |
| Explicit split | Create a distinct viewer beside the source even if that file is already open. |
| Close inner tab | Release its subscription, activate a neighbor, and close only the verified mod pane when no files remain. A missing owner never defaults to the focused pane. |

Prototype the registry with a shared in-memory module in the window's mod runtime. Use an opaque viewer ID in props and a non-sensitive change notification to wake another copy. Prove that link, overlay and viewer copies see the same registry and that a viewer can report its actual pane ID. The documented `run()` command returns null. Observe host state changes and verify which pane actually appeared.

If the registry cannot establish ownership across copies or after a reload, reject stale references. Test a desktop-local metadata handoff with a single consumer and expiry before relying on reuse. Never put source text, a machine-specific cache path or pending commands in shared layout props. Missing ownership after a restart should offer **Reopen from source**. Reuse order is subject to the [viewer prototype](verification.md#prototype-decisions).

### FA-024 Refresh lifecycle

Share one subscription per source key. For local files, subscribe to a narrow parent folder through [watchFolder](reference/herdr-app-0.1.21/herdr.d.ts#L543-L558), filter affected paths and re-arm after each batch. Avoid watching an entire home or large project to track one file. Monitor the parent so an atomic save can be noticed. Fall back to metadata polling when a watch is impractical.

For remote files, batch metadata probes for visible items per machine. Coalesce writes, limit concurrent reads, back off after failures and recheck once on focus or reconnect. Do not treat window visibility alone as proof of an active tab. Suspend hidden viewers and dispose watches on last close. Compare a request generation after every await. A late load cannot replace another tab.

Refetch a changed file at the same verified source path, including a normal atomic save. Restore scroll by the nearest surviving position. If the type changes, the file disappears or the machine changes, retain the last view marked **Out of date** with **Retry**. A read failure never clears the original conversation.

## Files across machines

### FA-025 Local copies and freshness

Define two destination policies. **Temporary** serves Open, Reveal, Copy File and image rendering. **Permanent** serves Download. Place the cache in a private, mod-owned directory, for example under `appHome()/data/file-actions/cache/` so the built-in image loader can use a relative asset path. Never append an untrusted absolute path directly to the cache root. Generate a private directory per verified source identity and file version, retaining a safe original leaf name.

1. Acquire the source identity, regular-file metadata and version. Recheck the machine binding before each batch. Never silently resolve a missing remote on this Mac.
2. Use machine ID, session and exact source path as the lookup key. A changed source, changed local copy, uncertain reconnect or insufficient freshness evidence invalidates reuse. Fetch a fresh copy on uncertainty. Never overwrite a locally edited copy.
3. Use one in-flight fetch per version. A second consumer can await it with its own intent and lease. Release a lease only when its viewer, pasteboard or external handoff no longer needs the file.
4. Before reuse, compare source and local metadata. When timestamps are coarse or content can change in place, request a source digest and compare to a local digest. If freshness cannot be established, refetch or report unavailability. A weak stamp alone cannot establish byte identity.
5. Keep a separate cache manifest. Evict only known, unmodified, unleased files. A Finder selection, external app or clipboard may outlive a popup. Apply a conservative retention rule and preserve uncertain files until explicit review. Never traverse user downloads or write back to a remote.

### FA-026 Bounded transfers and confirmation

The [Core limits](https://github.com/herdrdev/herdr-core/blob/d21484342a1431b018f41e753b328ad049983649/crates/herdr-core/src/exec.rs#L17-L22) cap command stdout at 8 MiB. The [CLI output path](https://github.com/herdrdev/herdr-core/blob/d21484342a1431b018f41e753b328ad049983649/crates/herdr-core/src/cli/output.rs#L285-L303) can print a truncation warning and still exit successfully. The [host exec wrapper](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/src/mods.rs#L1158-L1179) also processes a JSON envelope, and the JavaScript result is text. A single command and a zero exit code cannot establish a complete binary transfer.

**Proposed transport.** Reuse the existing Core connection. A local helper runs the `hc` CLI with separate arguments. Keep raw bytes out of JavaScript and stdout of the outer host call. Give a child process a private chunk path and accept only small metadata back in the UI. Never concatenate path text into a shell command. Check the [local feasibility result](verification.md#baseline-probes) and repeat on each supported remote before adopting this transport.

| Stage | Operation and failure behavior |
|---|---|
| Preflight | Read source kind, version and expected byte count. Check destination writability and available capacity. Do not guess that an unknown size is small. |
| Confirm | At the proposed user threshold or above, show machine, file, bytes and destination. Unknown size requires clarification or an explicit alternate transfer. Decline before downloading or changing the destination. A changed size requires re-evaluation. |
| Read | For the prototype, issue a bounded read per chunk using `hc exec --on <route> -- /bin/dd if=<absolute-path> bs=1048576 skip=<block> count=<blocks>` as an argv vector. Start with four blocks per chunk. The skip unit is a block. For the final read use the remaining block count rounded up. Handle zero-byte files without a read. |
| Verify and report | Require success, no truncation, the requested offset and exactly the expected bytes for each chunk. Reject extra or short data. Append each accepted chunk once in order. Derive progress from verified bytes divided by the declared size. Stderr from dd is diagnostic text, never part of the file. |
| Commit | Check the final size and source identity again. Compare whole-file digests for multi-read copies to detect a changed source. A failed check prevents use. Publish atomically on the destination filesystem. Permanent copies use a no-overwrite operation. |
| Abort or retry | On disconnect, cancellation or timeout, stop scheduling chunks. Ignore late replies. Remove only the operation's own staging data once writers have finished. Retry with a fresh preflight and a new operation ID. No automatic resume claim. |

Four MiB is a prototype transport chunk, independent of the product's **large-file confirmation threshold**. A slow link may need smaller reads to stay below command timeouts. Measure throughput, responsiveness and cleanup. If the necessary remote utilities or verification are unavailable, keep Files Transfer accessible and report that the requested action could not be completed. Do not silently change route or start an unconfirmed transfer.

### FA-027 Failures and recovery

The UI maps bounded error classes to English messages. Do not show raw command lines, environment dumps, full terminal rows or private logs. Keep Unicode in the displayed item.

| Condition | Example UI | Effect |
|---|---|---|
| Unknown root or insufficient path evidence | **Select one complete file path.** | Identify the missing context. No broad scan. |
| Exact file absent on a reachable source | **File not found on the source machine.** | Check spelling and location. Do not assert deletion without evidence. |
| Ambiguous results | **Choose a file** | Require selection or cancellation. |
| Stale span, replaced file or source switch | **The target changed. Select it again.** | Discard the captured request. |
| Permission denied | **Cannot read this file. Check access and retry.** | No privilege changes. |
| Disconnected source | **Source unavailable. Reconnect and retry.** | No local substitution or stale copy. |
| Unsafe launch | **Opening this file is blocked.** | Keep only eligible safe actions. |
| Verified file, no associated application | **macOS could not find an application for this file.** | Offer eligible Reveal in Finder, Copy File and Copy Path. |
| Application launch failed or reason unknown | **macOS could not open this file. Try Reveal in Finder.** | Keep the verified copy. Never claim the transfer failed without evidence. |
| Transfer failed or incomplete | **Download incomplete. Retry.** | Preserve previous files. No open, reveal or clipboard update. |
| Unsupported preview | **Preview unavailable.** | Leave safe external actions available. |
| Clipboard unavailable | **Could not copy the file.** | Explain the failure without sending content to another app. |

Treat paths, titles and output as untrusted data. Use fixed commands, separate arguments, private staging and distinct text/file clipboard types. Refuse unsupported URI authorities, control characters, devices and dangerous launchers. Disallow automatic traversal of ambiguous symlinks. Neither a scan nor a preview may run a referenced script, upload a transcript, modify agent settings or send a chat message.

## Panels, installation and evidence

### FA-028 Conversation Files

Use an optional layout adapter. Add a **Conversation Files** child to the existing `panel-body` stack and a corresponding control beside Files and Changes in a personal copy of [sheet-tabs](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/defaults/mods/sheet-tabs/main.js#L330-L375). Update the button's visibility, label, width and stack selection together. Preserve the other children and permit rollback. Adding a stack child alone will not create a button.

**Source and scope.** Prefer an explicit stable conversation ID when available. The [agent record](reference/herdr-app-0.1.21/herdr.d.ts#L180-L209) does not guarantee one. For a shell or unverified agent identity show **Current terminal** with a separate, temporary list keyed by machine, live terminal instance and attachment generation. Start empty on an uncertain switch, reconnect or reuse. Never merge by cwd, display title or a reused address. If reliable boundaries cannot be proven, flag conversation-level support as incomplete.

**Collection.** Index resolved links, confirmed file actions and validated file references visible in that source. The enhanced host may supply explicit link spans from its current view. Stock `terminalRows` gives text and wraps without hidden destinations or an output subscription. When the panel opens or the user requests a refresh, examine a bounded visible range for the active terminal only. Verify candidates on demand in a bounded batch. Avoid crawling all projects in the background. If only an opened-link record is known, label it accordingly. A file reference never proves that the agent created the file.

**Presentation.** Deduplicate within scope by machine identity and absolute source path. Record last reference time separately from file mtime. List newest references first. The chooser in FA-019 uses modification time instead. Support search by displayed filename, file-type filtering, an empty state and stale/offline labels. Revalidate rows through FA-007. A user switching to a viewer should retain the originating conversation where its identity is verified.

### FA-029 Installation, updates and coexistence

1. Record installed app and Core versions, personal layout, active tab, ordered link handlers and original terminal IDs locally. Back up the layout and key bindings. Keep a clean fallback layout.
2. Check the candidate mod, then install into a separate personal layout. Preserve the Files Transfer reference and unrelated URL handlers. Herdr can automatically register new handlers. Verify the actual order on both layouts and avoid two handlers consuming the same file click.
3. Register adapters only against known compatible panel versions. Check that a mismatch leaves the original panel usable. Use theme colors, English controls and accessible keyboard dismissal. Preserve original filenames, focus, selection and unsent drafts.
4. Validate stock and enhanced modes separately. On fallback, restore the previous layout and handler list, recheck terminal IDs and file transfer actions, then retire only test views. No Core restart or session migration is part of this change.

### FA-030 Evidence for completion

Follow the [verification matrix](verification.md) and [PRD acceptance groups](requirements.md#compatibility-and-acceptance). For each feature record the tested revision, automated results, actual host and source, gestures, observations, blockers and any inapplicable cases with reasons. Mark a real-world path verified only after observing its intended effect. Preserve historical evidence under the version that produced it. Keep private paths, session IDs, credentials and conversations out of published test artifacts.
