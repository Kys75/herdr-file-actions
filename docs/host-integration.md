# Exact terminal targeting

**FA-003–006, FA-017, FA-020 and FA-021.** The [v1 desktop patch](../host/README.md) shipped separately with v0.2.0. The [original GPUI probe](../prototypes/file-actions/README.md) is a historical control. Revision 3 adds selection-aware targeting to the design.

[Architecture](architecture.md) · [Feature contracts](technical-design.md) · [Automated and live checks](verification.md)

## What the released host actually exposes

| Step | Upstream source pinned to 0.1.21 | Engineering consequence |
|---|---|---|
| Mouse down | [Terminal handlers](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/src/terminal.rs#L3360-L3401) and [mouse tracking](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/src/terminal.rs#L1324-L1326) | The view has a pixel position. An ordinary left click can select text. Right-click may belong to the program. Shift routes the event back to Herdr. |
| Compute the cell | [Grid hit test](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/src/terminal.rs#L1470-L1513) and [viewport mapping](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/src/vt.rs#L1324-L1355) | The host can map the point to a logical column, account for bidirectional text and associate an OSC 8 URI with a cell. |
| Hover | [Current modifier gate](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/src/terminal.rs#L3287-L3297) and [link resolution](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/src/links.rs#L97-L130) | Existing hover is gated by a modifier. The resolution path can perform existence checks. Reuse its coordinate math and keep unmodified hover free of I/O. |
| Context menu | [Window event](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/src/window.rs#L1803-L1805), [menu placement](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/src/window.rs#L4220-L4233) and [popup props](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/src/window.rs#L5919-L5924) | The position places the popup. Only pane and terminal IDs reach the menu's target. Copying the stock menu cannot recover a lost hit position. |
| Command-click | [Link dispatch](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/src/window.rs#L2453-L2504) and [handler data](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/src/links.rs#L387-L427) | The host provides the source and raw link. Remote paths have no verified local path. Returning `pass` can trigger another handler or a native open. |
| Plain text | [Pattern](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/src/links.rs#L15-L36), [soft and hard wraps](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/src/vt.rs#L1338-L1372), [terminal row types](reference/herdr-app-0.1.21/herdr.d.ts#L272-L287) | A bare filename may never produce a link callback. Selection rows omit wide spacer cells. A plain text scan cannot determine the hidden destination of a display label. |

<a id="proposed-contract"></a>

## Shipped pointer contract

The [production patch](../host/herdr-app-0.1.21.patch) calls the active handler's pure `recognize` function on a bounded neighborhood of the hit. The sample has a version, phase, column count, a sample-relative row and column, rows of graphemes with display widths and wrap flags, and optional marked link spans. Each returned span is a row, an inclusive start and an exclusive end. The host verifies the spans, passes the captured source and an opaque per-click token to the popup, then revalidates the hit via `pointerAnchor`. Hover performs no I/O.

The v1 sample has no selection range or absolute first row. The popup receives a claimed link only after recognition succeeds. A later call to `focused()` cannot prove that a right-click was inside a selection, especially in an unfocused split. The same text may occur twice.

## Selection at right-click

For revision 3, determine the claim **before** the ordinary token recognizer can consume a fragment or return the pane menu. Use a supported API if it supplies this evidence. Otherwise extend the pinned patch with the smallest compatible, capability-checked input. Keep file grammar and I/O in the mod.

1. Respect program mouse routing and Shift override. Compute the hit in the clicked view using the existing scale, scroll, bidirectional and wide-cell mapping. Exclude padding, gutters and blank gaps.
2. For the context phase only, obtain the live selection from that view. Convert the hit and both inclusive selection endpoints into one logical coordinate system. Normalize backward drags. Compare actual cells, never strings or screen pixels from a different view.
3. Preserve web routing and explicit file destinations. A selection spanning conflicting destinations cannot replace a link. For plain text inside a valid selection, supply the bounded selected rows and their break metadata to the recognizer, including when the individual token would miss. Distinguish printed filename spaces from continuation indentation. A clipping or limit failure must not produce a guessed substring.
4. Bind the chosen range and its original evidence to the short-lived anchor. Recheck after async work, a chooser or consent dialog and before each effect. Reject a moved range, changed text, changed URI, replaced pane, lost mapping or expired anchor. Ignore unrelated redraws.
5. Keep samples local and ephemeral. Avoid changing the v1 behavior of unmodified handlers. Test old client with new mod, new client with old mod and disabled extension. If new host data is required, ship the compatible client alongside the mod and document the minimum version.

### Invalidations and fallbacks

| Situation | Result |
|---|---|
| No compatible extension, unknown protocol or disabled mod | The stock gesture routes remain available. Use the normal link handler for recognized Command-clicks and the palette for selection. |
| Web link, terminal address, whitespace outside a filename or plain prose | Keep the original route. Never open the last selected file by association. |
| Right-click inside one selected plain path | The complete selected path takes priority over a fragment. Validate all selected rows. |
| Right-click on another file outside that range | Ignore the selection. Use the independent hit. |
| Invalid or changed selection used for a claim | Fail safely. No fallback to a partial token or a second opener. |
| Program has mouse capture and the user explicitly chose program routing | Honor the user's routing. Exercise Shift-right-click through the host menu path. Do not alter the setting silently. |
| Slow or failed recognition before a claim | Drop stale hover. For a context click, use the original menu at most once. Never initiate a later file action after fallback. |
| File lookup fails after a claim | Show the file error and stop. No retry via native opener, another mod or a second machine. |
| Another row redraws | Re-read only the anchored span, its boundary and destination. A global revision change alone is insufficient to reject the action. |
| A URI changes beneath the same label, a span is replaced, or the origin changes | Invalidate and ask for a fresh click. A matching filename or file stamp alone cannot prove user intent. |
| Scroll or resize changes the coordinates | Reuse only a provably mapped logical span. Otherwise discard the anchor. Do not search for the nearest copy of the label. |

## Patch boundaries

- **Terminal view and VT grid.** Reuse the cell map and wrap metadata. Emit bounded candidates from the actual source view. Keep native selection, drag, scroll and agent mouse handling. Avoid adding a second path grammar in Rust.
- **Window dispatch.** Preserve the original popup location until the decision. Keep the existing menu builder as the only fallback. Pass source, phase and anchor to the opt-in handler. Do not add secret state or paths to persisted layout data.
- **Mod API.** Expose an optional capability, a bounded recognition callback and a span-validation operation. Use capability detection and a backward-compatible optional payload. Old mods ignore the extension. The mod's file logic remains usable without the patch.
- **Distribution.** Keep the diff, exact upstream commit, license, notices and compatibility results together. Validate a separate build before replacing any daily client. Test packaging, code signing, system permissions, updates and rollback on each claimed build. The old [TUI patch](reference/README.md#earlier-terminal-client) supplies regression ideas only.

## Prototype checks

| Probe | Experiment | Required observation |
|---|---|---|
| H1 | Two paths and whitespace on one row. Keep an unrelated selection and right-click each target. | Correct menu three times. No file action on whitespace and no terminal icons on a file. |
| H2 | Wide Chinese cells, emoji before a path, wrapped spaces, a table and an OSC 8 alias. Vary display scaling, scrolling and pane padding. | Every covered cell resolves to the same file. The adjacent cell stays outside the target. |
| H3 | Move the pointer rapidly while disconnected and count file, process and network requests. | No request created by hover. Stale replies never move the highlight backwards. Measure render latency before committing a time budget. |
| H4 | Open a file menu during streaming. Change another row, then change the clicked URI under an unchanged title. | First action works. Second action requests a fresh click. |
| H5 | Delay or fail the handler before and after ownership. Test stock, enhanced, missing-mod and program-capture modes. | One visible outcome per click, no double-open, intact native controls and selection. |

Start H1 with a synthetic event and the existing upstream [menu payload test](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/src/window.rs#L9812-L9827). Confirm it again with real mouse input. If a synchronous callback impairs rendering, measure a coalesced asynchronous callback outside paint and keep the default path available. Use the [released bounds](../host/README.md#event-boundary) as the baseline when measuring changes. Record results in [AC-01 and AC-05](verification.md#live-runs).
