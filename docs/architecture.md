# File Actions architecture

**Design for [PRD revision 2](requirements.md) · 2026-12-29 · macOS first**

[Per-feature design](technical-design.md) · [Pointer integration](host-integration.md) · [Verification](verification.md) · [Released implementation](development.md)

The critical decision is **which file the user meant**. Capture its origin when the interaction starts. Carry that origin through selection, transfer and presentation. A later focus change must never redirect an action to another machine.

This is a target design. The deployed [v0.1.0](acceptance-v0.1.0.md) still opens a menu on Command-click, supports selection as a fallback and has no precise terminal context menu. New data types, host events, panel adapters and tests described here are proposals until they have implementation and acceptance evidence.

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
| Gesture and source adapters | [link.js](../mods/file-actions/link.js), [mod.json](../mods/file-actions/mod.json), [selection](../mods/file-actions/main.js#L15) | Translate host links, explicit selections and file rows into one request. Add the optional [pointer contract](host-integration.md). |
| Path resolver | [paths.js](../mods/file-actions/paths.js), [files.js](../mods/file-actions/files.js) | Keep display-span parsing pure. Run metadata, exact lookup, bounded search and revalidation on the originating machine. |
| Actions and menus | [main.js](../mods/file-actions/main.js#L47) | Centralize applicability and dispatch. Use the same action table for all entry points. |
| Viewer | [preview handling](../mods/file-actions/main.js#L106) | Extract a viewer state model for nested tabs, watch subscriptions and activation. Keep rendered text and scroll state in the viewer. |
| Transfers and desktop actions | [FETCH](../mods/file-actions/files.js#L48), [dispatch](../mods/file-actions/main.js#L142) | Separate verified downloads, temporary copies, pasteboard ownership and macOS opening. |
| Conversation and file panels | New panel view and narrow layout adapters | Share the resolver and action menu. Keep upload and file-management operations owned by Files Transfer. |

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

type Request = {
  id: string
  source: Source
  via: "link" | "selection" | "pointer" | "files" | "conversation"
  intent: "menu" | "open"
  raw: string
  verifiedPath?: string
  anchor?: string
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
- An anchor is a short-lived reference to the exact rendered span on an enhanced host. A file stamp cannot substitute for that span. File rows instead carry a row key and listing generation. A selection carries its own inclusive range and source text.

## Request lifetime

1. **Capture.** Capture the source and intent once. For web links let the next handler run. For a file, take ownership before any asynchronous side effect. A remote file may have a null local path.
2. **Resolve.** Try a verified destination, then exact source-local candidates, then a bounded project lookup for an unresolved bare name. If a search is incomplete it cannot establish a unique result. Esc or cancellation ends the request.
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

| Capability | Stock App 0.1.21 | With proposed desktop extension |
|---|---|---|
| Recognized Command-click and selection palette | Available. The target design changes Command-click to direct Open. | Same dispatcher, plus locally recognized plain spans. |
| Exact unmodified hover, right-click and span recheck | No public exact-hit contract. Retain the original menu. | Requires the [host prototype](host-integration.md#prototype-checks). |
| Preview tabs, splits, Files row integration and clipboard | Implement in the mod or personal layout. Test adapters and desktop permissions independently. | Same implementation. |
| Remote transfers | Existing Core transport, subject to size and timeout limits | Same implementation. No Core patch planned. |

Start with the pointer prototype and the independent parsing regressions. Then connect the common action table, transfers, reusable viewer and two panels. A host limitation stays visible in the [verification matrix](verification.md) until a real build passes. Shipping the fallback does not satisfy the exact gesture.

For rollback, switch to the saved layout, restore its original handler order, and inspect machine and terminal IDs. Disable the integration adapters independently. If a patched app is in use, relaunch the supported stock app without stopping Core. Keep the original package, keyboard settings and explicit downloads intact.
