# Exact terminal targeting

**Proposed desktop extension for FA-003–006, FA-017, FA-020 and FA-021.** The [offline GPUI probe](../prototypes/file-actions/README.md) exercises part of this design against Herdr App 0.1.21. The public preview does not include a modified desktop client.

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

## Proposed contract

Prefer a small, opt-in, versioned **pre-menu hit event**. Leave the existing `terminal_menu` setting intact. The event needs two outcomes before normal menu dispatch. The mod claims a specific span, or declines and lets the client run its original behavior. This preserves a user's existing terminal menu even if it is customized.

The example below describes a proposed data exchange. The property names are local to this design. Adding them to a stock layout will not enable the feature.

~~~ts
type CellSpan = {
  row: number       // logical screen row in the supplied snapshot
  start: number     // inclusive logical display column
  end: number       // exclusive logical display column
}

type PointerSample = {
  version: 1
  request: string
  phase: "hover" | "context" | "command"
  source: Source    // captured once, see architecture.md
  revision: string
  cell: { row: number, col: number }
  rows: { row: number, wrapped: boolean,
          cells: { text: string, wide: boolean }[] }[]
  link?: { kind: "file" | "url", raw: string, spans: CellSpan[] }
}

type Decision =
  | { kind: "decline" }
  | { kind: "claim", spans: CellSpan[] }
~~~

1. **Host captures a sample.** Reuse the grid's scale, origin, viewport offset and visual-to-logical mapping. Reject padding, scrollbars and out-of-bounds positions before conversion. Clamp neither a gutter nor a negative offset to the nearest text. For an explicit URI, keep the original destination including the full linked span. Ordinary spaces outside a path yield an immediate decline. A space *inside* a confirmed span belongs to the path.
2. **Mod proposes the span.** Run a bounded, pure recognizer on the supplied cells. The proposed hook runs after input, outside rendering. No command execution, transfer, history read or filesystem lookup is allowed during recognition. Use native destinations first, then [the path rules](technical-design.md#fa-021-parsing-and-display-cells). A result must contain the hit cell. Without a candidate, decline.
3. **Host checks the response.** Validate the request ID, view, rows and coverage. Reject stale responses and spans beyond the supplied rows. Keep at most one pending hover sample per view. Coalesce pointer moves within the same span. Cache only until the relevant text, geometry, target or source changes.
4. **Commit the gesture.** Hover paints the span and pointing cursor only. On a claimed right-click, give the mod a short-lived opaque anchor and the original location for a file popup. On a claimed Command-click, dispatch the direct Open intent. The mod must acknowledge ownership before any I/O. A single event cannot also trigger native Open.
5. **Validate before acting.** The host retains just the claimed cells, their boundaries, URI, grid generation and view identity. A proposed read-only anchor check compares the same source and target at action time. Release the anchor on cancellation, expiry, view destruction or completion.

### Invalidations and fallbacks

| Situation | Result |
|---|---|
| No compatible extension, unknown protocol or disabled mod | The stock gesture routes remain available. Use the normal link handler for recognized Command-clicks and the palette for selection. |
| Web link, terminal address, whitespace or plain prose | Keep the original route. Never open the last selected file by association. |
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

Start H1 with a synthetic event and the existing upstream [menu payload test](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/src/window.rs#L9812-L9827). Confirm it again with real mouse input. If a synchronous callback impairs rendering, measure a coalesced asynchronous callback outside paint and keep the default path available. The callback deadline and maximum sampled neighborhood remain prototype decisions. Record results in [AC-01 and AC-05](verification.md#live-runs).
