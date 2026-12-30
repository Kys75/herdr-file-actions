# File Actions architecture

**[PRD revision 3](requirements.md#current-release-scope) · 2026-12-31 · macOS**

[Per-feature design](technical-design.md) · [Pointer integration](host-integration.md) · [Verification](verification.md) · [Released v0.2.0](evidence/release-v0.2.0.md)

The critical decision is **which file the user meant**. Capture its origin when the interaction starts. Carry that origin through selection, transfer and presentation. A later focus change must never redirect an action to another machine.

## From a reply to an open document

The [agent convention](requirements.md#one-agent-instruction) helps a person see a real path in a new reply. Each CLI controls its own rendering. An internal document target may stay inside that CLI. A user-level rule is configured independently, with its own backup and rollback. The runtime has no dependency on agent settings or chat records.

| Boundary | Input | Output and limits |
|---|---|---|
| Agent → terminal | A reply containing an inline path on its own logical line | Visible cells, possibly wrapped or indented, with optional link metadata. Formatting and clickability alone do not establish a destination. |
| Terminal → mod | Source view, hit cell, optional URI, selection and wrap evidence | One bounded claim or a native fallback. A selection can win over a fragment only on an in-range context click. Hover uses local data only. |
| Mod → source Core | Candidate spellings and the captured origin | Verified absolute source path and stamp, a chooser, or a reason the target cannot be established. Never ask the agent to recover a label. |
| Source → display Mac | Original file or verified local copy of the chosen remote file | Open with the display Mac's association. Preserve the distinction between resolution, transfer, preview capability and launch. |

A remote copy may have identical bytes to a source file whose machine has a suitable viewer. The display Mac may lack that viewer. Retain the verified copy and expose the [appropriate recovery](technical-design.md#fa-027-failures-and-recovery).

## Decisions and ownership

| Decision | Reason | Boundary to verify |
|---|---|---|
| Keep one community mod for desktop behavior. | Opening, choosing, previewing and copying need the same target rules. | Stock Herdr must still load the mod when the optional host extension is absent. |
| Add the smallest necessary desktop extension for pointer events. | Herdr knows the hit cell and OSC 8 target. The public terminal menu receives only two identifiers. | The patch owns coordinates, event routing and validation of the rendered span. No file search, SSH or product menu lives in Rust. |
| Keep the existing transfer panel. | Clipboard uploads, drag and drop and folder downloads already work there. | An optional adapter in a private layout hands file rows to the mod and preserves the panel's existing actions. |
| Use the source machine's Core connection. | A path is meaningful on its source machine. SSH aliases can differ across desktops. | Resolve a saved machine ID to a unique live route before I/O. A missing remote never becomes local. |
| Keep views read-only and use existing renderers. | The conversation must remain usable while reading or sharing. | A viewer is a mod pane. Closing a viewer must not end a shell, submit text or change a draft. |

## Components

These are responsibility boundaries. Keep the current entry points and extract shared logic as it becomes necessary. The code links identify where to start.

| Owner | Existing starting point | Change |
|---|---|---|
| Gesture and source adapters | [source.js](../mods/file-actions/source.js), [link.js](../mods/file-actions/link.js), [pointer.js](../mods/file-actions/pointer.js) | Bind the source and distinguish explicit links, selected ranges and plain hits. |
| Path resolver | [paths.js](../mods/file-actions/paths.js), [files.js](../mods/file-actions/files.js) | Preserve display geometry and verify complete candidates on the source. |
| Actions and menus | [main.js](../mods/file-actions/main.js), [actions.js](../mods/file-actions/actions.js) | Use one action table, dispatcher and set of recovery behaviors. |
| Viewer | [viewer.js](../mods/file-actions/viewer.js), [preview.js](../mods/file-actions/preview.js) | Preserve read-only tabs, independent splits, refresh and renderer eligibility. |
| Transfers and OS calls | [transfer.js](../mods/file-actions/transfer.js), [io.js](../mods/file-actions/io.js) | Separate verified local copies, publication and macOS launch failure. |
| Panels | [panels.js](../mods/file-actions/panels.js), [Files bridge](../adapters/files-bridge.js) | Use captured row identity and retain the existing transfer workflows. |

## Data contracts

These TypeScript shapes specify the intended JavaScript data. They do not require a TypeScript build. Empty strings and missing machine information must be classified before construction.

~~~ts
type Origin =
  | { kind: "local" }
  | { kind: "remote", machineId: string, route: string, generation: number }

type Source = {
  origin: Origin
  space: string
  tab: string | null
  pane: string | null
  terminal: string | null
  cwd: string | null
  conversation: string | null
}

type Cell = { row: number, col: number }

type Request = {
  id: string
  source: Source
  via: "link" | "selection" | "pointer" | "files" | "conversation"
  intent: "menu" | "open"
  raw: string
  verifiedPath?: string
  anchor?: string
  selection?: { start: Cell, end: Cell, destination?: string }
}

type Target = {
  absolutePath: string
  kind: "file" | "directory" | "symlink" | "executable" | "other"
  stamp: { device: string, inode: string, modified: string, size: number }
}
~~~

- The source is frozen for a request. Obtain a remote route from the source, then check it against `hc machine ls --json`. Bind a remote identity to the Core machine ID and session where present. The local desktop and a remote with the same hostname are distinct. Invalidate outstanding remote work on disconnect, replacement or ambiguous remapping. The generation is maintained by the mod.
- A file key pairs machine identity with its verified absolute source path. Keep the original display string separately. Do not lowercase or normalize case-sensitive names. Treat stamps as change hints. For sensitive publication steps also compare content digests when a source can change without a reliable timestamp change.
- A conversation key adds the terminal instance and a verified conversation identifier or temporary scope. Scope the viewer registry and recent references to that key. See [FA-028](technical-design.md#fa-028-conversation-files).
- An anchor is a short-lived reference to the exact rendered span on an enhanced host. A file stamp cannot substitute for that span. File rows instead carry a row key and listing generation. A selected right-click carries both the anchor and the selection evidence. Snapshot inclusive endpoints, cell content, break metadata and destination only for the lifetime of the request.

## Request lifetime

1. **Capture.** Capture the source and intent once. For web links let the next handler run. For a file, take ownership before any asynchronous side effect. A remote file may have a null local path.
2. **Resolve.** Respect explicit destinations, then the selected path for an in-range context hit, then the point target when there is no applicable selection. Within the chosen input, try literal candidates before a bounded project lookup for a missing bare name. A rejected selection never falls through to a fragment. If a search is incomplete it cannot establish a unique result. Esc or cancellation ends the request.
3. **Choose.** Present the matching source paths and times when ambiguous. Preserve the initial intent. Choosing a candidate for Command-click continues to Open. Choosing one after right-click presents that file's menu.
4. **Check.** Revalidate origin, evidence of the target, permissions, file kind and stamp. After a user confirmation or a long transfer, validate again before the external action. An invalidated request requires a fresh user action.
5. **Run once.** Reserve the request for one action. Disable re-entry while busy. A second callback or late completion for an expired request cannot open a file, change the clipboard, replace a newer preview or publish a partial copy.
6. **Finish.** Confirm the observable result, release subscriptions and temporary state, and report failures in English. Keep a failed action visible long enough to explain the recovery. Retry starts a new validation cycle.

### Example with two remote matches

A user right-clicks `现有资料.rar，` in a remote answer. The device and working directory come from that answer. After checking the literal spelling, the resolver removes the comma and finds two matching project files. The chooser shows both full paths, newest first. The user chooses the older item and selects **Reveal in Finder**. A cache miss fetches that file only. Finder selects the checked local copy. No extraction occurs. If the source changes during the copy, discard the in-progress result and ask the user to retry.

## State, lifetime and privacy

| State | Owner and lifetime | Invalidation |
|---|---|---|
| Pointer span and source context | Originating view, until completion or dismissal | Span changes, new target, lost source, reflow that cannot be remapped |
| File actions and pending transfers | Request owner in the popup or viewer | Close, supersession or source change. UI close cancels future work and publication. |
| Viewer tabs and recent references | Desktop-local session, keyed by conversation | Reset uncertain sessions. Re-resolve paths before reuse. |
| Remote copies | Private per-machine cache and separate explicit Downloads | Evict eligible cache entries only. Never include user downloads in cache cleanup. |

Herdr cancels tasks when a view is destroyed. An already launched program may continue. Keep a progress view alive while it owns a transfer. A child process may write only its private staging file. The still-live owner decides whether to publish. On restart, reap only abandoned staging files known to belong to this mod.

The [host API](reference/herdr-app-0.1.21/herdr.d.ts#L529) persists shared values and exposes them to other mods. Use opaque request IDs and versioned notifications there. Keep paths, clipboard contents, terminal rows and document text out of global shared state. Mod pane properties can travel with a machine's layout. Send opaque viewer IDs, keep private state local, and show a reconnect or reopen prompt when a second desktop lacks the local record. Never replay a persisted open, download or pasteboard request at startup.

## Delivery boundaries

| Capability | Stock App 0.1.21 | Enhanced desktop |
|---|---|---|
| Detected Command-click and selection palette | Available with the mod | Same dispatcher, plus locally recognized plain spans |
| Precise hover and right-click | Native host routing | [Shipped v1](../host/README.md) supplies pointer spans and anchors |
| Selected path on right-click | Selection palette remains available | [Revision 3](host-integration.md#selection-at-right-click) requires verified membership in the clicked view |
| Previews, panel rows, copies and transfers | Mod and personal layout | Same mod and Core transport |

Record the actual host capability and loaded mod version together. A stock workaround cannot satisfy an enhanced gesture check.

For rollback, switch to the saved layout, restore its original handler order, and inspect machine and terminal IDs. Disable the integration adapters independently. If a patched app is in use, relaunch the supported stock app without stopping Core. Keep the original package, keyboard settings and explicit downloads intact.
