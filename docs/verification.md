# Verification plan and evidence

**Scope** [PRD revision 3](requirements.md#current-release-scope) · [Technical design](technical-design.md) · [v0.2.0 baseline](evidence/release-v0.2.0.md) · [Current tracker](../TASKS.md#current-checkpoint)

## Revision 3 acceptance

Use the [path cases A–P](requirements.md#path-acceptance-cases-for-fa-021) and [FA/AC matrix](#traceability-matrix) together. Cases M–P and Open recovery are new. The v0.2.0 results establish regression controls only. Use a synthetic project on the source, a separate app home and a dedicated Core session. Use invented names in public fixtures. Keep actual filenames, session identifiers and configuration backups private.

| Change | Controlled verification | Required live observation |
|---|---|---|
| M · FA-002, FA-017, AC-07 | In test profiles verify instruction discovery, a repeated setup with no duplicate, and rollback preserving an unrelated edit. Compare a title alone, a real Markdown destination, an OSC 8 file and a standalone path with visible or stripped backticks. | For each applicable Codex, Antigravity CLI and Claude Code profile, record effective rule loading and whether a normal reply shows the complete path. Verify the target after rendering. A title alone must never open a guessed sibling. |
| N · FA-004–006, FA-021, AC-01, AC-05 | Force soft and hard breaks before and after a slash, mid-directory, inside a long leaf and beside a printed space. Include a second continuation, wide glyphs, a table and adjacent prose. | Hover and right-click each fragment. Compare Copy Path and the opened marker on both local and remote fixtures. Verify no I/O on hover, no partial guess and no change of machine. |
| O · FA-006, FA-017, FA-020, AC-01, AC-05 | Select forward and backward across rows. Hit a middle fragment that the point parser alone would miss. Move the range or replace a cell, URI or inode before dispatch. | Drag over the complete path and right-click inside it in an unfocused split. The whole file wins. Click a different file and a blank gap outside it. Verify original menu icons, unchanged draft and rejection of stale actions. Repeat the explicit selection command separately. |
| P · FA-017–021, AC-05 | Test bare and qualified `fixture.3mf`, `pack.7z`, `./runs/rev@2.txt`, a leading mention, literal `%20`, CJK, spaces, parentheses and punctuation. Include email, version, URL and branch text as negative controls. | Verify the chosen original with Copy Path and the bytes of an eligible copy. No opening of a referenced script, accidental archive extraction or invented preview action. |
| Open · FA-008–009, FA-022, FA-025–027, AC-02, AC-04 | Test missing path, access denial, offline route, failed transfer, blocked launch, no handler, unavailable association query and failed opener separately. Count launches and transfers. | Open a supported file locally and remotely. Test an actual file with no handler on the display Mac. Check the message, Reveal, Copy File and Copy Path without changing defaults, losing a valid copy or redownloading unchanged bytes. |

### Test files and controls

- Put different markers in `./runs/calibration-2026/long-section/cache/result.txt` and `./tion/cache/result.txt`. At 32 columns the first line ends exactly after `long-sec`. Start the next row with five spaces and `tion/cache/result.txt`. Test both automatic recognition and a complete explicit selection. A confirmed whole-path selection must never open the distractor. When unselected evidence admits two genuine interpretations, require a choice. Remove the complete file and verify that its suffix does not silently win.
- Test narrow and wide panes. Include 32, 49 and 92 display columns in controlled coverage. In live runs record the actual grid width, indentation and break points. At the same width a terminal wrap and a program newline can yield similar pictures. Preserve their separate observations. Treat a display ellipsis that replaced characters as missing information. Never invent the missing text.
- For the desktop association check, use a harmless sample. If both Macs already handle the engineering format, use a separate unassociated fixture. Query real file URLs on each display Mac, compare source and cache length and SHA-256, then observe the default app or the explicit no-handler result. A nonexistent probe file is inconclusive. Repeat through the menu and Command-click.
- Verify the same actions through existing Files and Conversation Files rows. Retest the old selection gap, web and program routing, stock fallback, transfers, preview continuity, existing folders, rollback and original terminal identities where affected.

### Evidence for this release

For each applicable agent and source, record rule discovery, the rendered reply, the verified target and the observed desktop action separately. Use a permitted normal reply or an authorized disposable session. No automated chat submissions. A picker, unsubmitted draft or synthetic shell output cannot prove what a model reply renders. A current screen with no OSC 8 metadata tells us only what was observable on that screen. If access or a suitable reply is missing, mark that observation pending and continue independent checks.

Verify each deployed desktop's active process, loaded version, layout, handlers and original sessions after an independent launch. Record real pointer gestures separately from CLI selection or screenshots. On desktops without input permission document the gap. Identify the tested window by the enhanced application's process and active layout. Do not publish private paths, prompts, screen captures or raw logs.

## Isolated pointer and path experiments

The [2026-12-29 comparison](../prototypes/file-actions/README.md) covers the stock menu payload, a test-only GPUI extension and a candidate parser. The same injected click on `one.md` reached the ordinary pane menu with the original payload and the file fixture with the extended payload. With seven extra regression cases, the preview parser passed 7 of 13 tests and the candidate passed 13 of 13. These are historical controls.

## Baseline probes

On 2026-12-29 the reviewed revision was [9f35645](https://github.com/Kys75/herdr-file-actions/tree/9f356458f65f7f5b508ef8298455711e4121a9e7). Its mod sources match v0.1.0. The observations below came from local probes using synthetic data, with Herdr App 0.1.21 and Core 0.1.23. No remote transfer or live gesture is claimed by these probes.

| Probe | Reproduction | Observed result and consequence |
|---|---|---|
| Soft-wrap space | Call `selectedText` with a wrapped row ending in `实验数据 ` and the next row containing `(1).pdf`. Select from column 0 of the first row through column 6 of the second. | Returned `实验数据(1).pdf`. The interior space is lost. This can select a different sibling. This was the original FA-021 regression. |
| Encoded Markdown | Pass `[资料](./设计%20草稿.md)` to `candidates`. | The destination retained `%20`. The decoded path with a space was absent. |
| Punctuation outside a link | Pass `[资料](./设计 草稿.md)，` to `candidates`. | Removing the final comma did not recover the Markdown destination. |
| Single binary read | Generate 9 MiB plus 5 bytes locally, including zero and high bytes. Capture `hc exec -- /bin/cat <file>` as bytes with stderr separate. | Exit code 0, source 9,437,189 bytes, stdout 8,388,608 bytes and a truncation warning. An exit code alone cannot prove success. |
| Chunked binary read | For the same local file use `hc exec -- /bin/dd` with `bs=1048576`, `count=4` and `skip` values 0, 4 and 8. | Lengths 4,194,304, 4,194,304 and 1,048,581. The concatenated SHA-256 matched the source. The [later remote runs](evidence/transfer-checks.md) measured this separately. |

Run the existing checks from the repository root with Node 22+ and, for the second command, Herdr App on macOS.

~~~sh
node --test tests/*.test.js
sh tests/check-views.sh
~~~

The [parser tests](../tests/paths.test.js) cover wide cells and a wrap inside a word. The [regressions](../tests/path-regressions.test.js) also cover boundary spaces and competing siblings. The [filesystem tests](../tests/files.test.js) run the source helper on disposable files. The [checker script](../tests/check-views.sh) loads the mod and eight additional render states. Use the live runs below to verify actual clicks.

## Traceability matrix

Each row links to the implementation design. The automation and live columns specify what to exercise as each capability is built.

| Requirement | PRD group | Automated check to add or extend | Live observation needed |
|---|---|---|---|
| [FA-001 Platforms and distribution](technical-design.md#fa-001-platforms-and-distribution) | AC-07 | Compare route ID, session, generation and capability detection on two desktops. | Reach the same host through different aliases. Confirm the same target and no local fallback. |
| [FA-002 Bind the source once](technical-design.md#fa-002-bind-the-source-once) | AC-07 | Change focus and cwd while resolution is pending. Include a detached view. | Click an unfocused source with a same-named neighbor. Verify the actual machine and file. |
| [FA-003 Host capability boundary](technical-design.md#fa-003-host-capability-boundary) | AC-07 | Reject absent, malformed or unsupported host contracts without altering old callbacks. | Run with stock and patched hosts and with the extension disabled. List unavailable gestures. |
| [FA-004 Hover from display cells](technical-design.md#fa-004-hover-from-display-cells) | AC-01 | Hit both columns of a wide glyph. Count process, filesystem and network activity attributable to hover. | Move across visible links and blanks during output. Verify highlighting and no remote work. |
| [FA-005 Direct Open](technical-design.md#fa-005-direct-open) | AC-01 | Assert one direct Open on a file, normal pass-through for a URL and no Open on plain drag. | Command-click, left-drag and cancel a chooser. Observe the launched document and untouched terminal input. |
| [FA-006 File-only context menu](technical-design.md#fa-006-file-only-context-menu) | AC-01 | Replay selected paths, outside hits, gaps, padding and scrollback. Verify exactly one handler. | Right-click file and adjacent whitespace. Check menu items and icons, including program mouse routing. |
| [FA-007 Panel integration](technical-design.md#fa-007-panel-integration) | AC-01, AC-06 | Capture the row location. Reorder rows or change panel generation before choosing. | Compare all three menus. Recheck blank paste, upload, drop and download in Files. |
| [FA-008 Open](technical-design.md#fa-008-open) | AC-02 | Capture default opener arguments including quotes, spaces and a rejected launcher. | Open a local document and a remote copy. Inspect the document content and default association. |
| [FA-009 Reveal in Finder](technical-design.md#fa-009-reveal-in-finder) | AC-02 | Check Finder arguments and distinguish a folder from its parent. | Reveal a local and a remote archive. Verify exact selection with no extraction. |
| [FA-010 Preview in Herdr](technical-design.md#fa-010-preview-in-herdr) | AC-03 | Check first tab request, source machine and stale read suppression. | Open a remote Markdown document in a new tab and read its rendered heading. |
| [FA-011 Split Right](technical-design.md#fa-011-split-right) | AC-03 | Assert a right split uses the captured pane ID, mod and a fresh viewer ID. | Split right while another pane has focus. Keep the original draft and running task. |
| [FA-012 Split Down](technical-design.md#fa-012-split-down) | AC-03 | Assert down is distinct from right. A removed pane cancels the split. | Split down while the right preview exists. Close one without affecting the others. |
| [FA-013 Copy Path](technical-design.md#fa-013-copy-path) | AC-04 | Check exact absolute source text without a newline, shell escaping or cache prefix. | Paste into a local text field before and after downloading the same remote file. |
| [FA-014 Copy File](technical-design.md#fa-014-copy-file) | AC-04 | Check file URL type, lease persistence, copy failure and ownership changes. | Paste a local file and a remote copy in Finder and a compatible unsent draft. Verify filenames and bytes. |
| [FA-015 Download](technical-design.md#fa-015-download) | AC-04 | Check local action hiding, duplicate destinations and collision-free publication. | Download twice, compare both hashes, then evict temporary cache entries. Keep both downloads. |
| [FA-016 Folders](technical-design.md#fa-016-folders) | AC-02 | Distinguish local directory actions, remote navigation and an unavailable adapter. | Open a remote folder in Files without a directory transfer or cwd change. Verify local folder reveal. |
| [FA-017 Trust the origin and destination](technical-design.md#fa-017-trust-the-origin-and-destination) | AC-05 | Use identical labels with different URIs, a broken destination and an external URL. | Click an OSC 8 caption and a colored bare name in the same output. Inspect the chosen sources. |
| [FA-018 Search in the correct project](technical-design.md#fa-018-search-in-the-correct-project) | AC-05 | Test exact cwd priority, deep matches, nested roots, missing roots and incomplete traversal. | Use a duplicate outside the project. Verify that an incomplete search cannot silently choose a result. |
| [FA-019 Disambiguation](technical-design.md#fa-019-disambiguation) | AC-05 | Order by modification time, use a stable tie break, then remove a selected row. | Select the older of two full paths and verify the opened item. Cancel a separate attempt. |
| [FA-020 Changes during output](technical-design.md#fa-020-changes-during-output) | AC-05 | Change a non-target row, target text, hidden URI, cwd and file version independently. | Redraw during the menu and repeat after replacing the file. Require fresh intent only for stale targets. |
| [FA-021 Parsing and display cells](technical-design.md#fa-021-parsing-and-display-cells) | AC-05 | Exercise A–P against actual cell data and filesystem candidates. | Verify clicks on continuations, explicit selections, special names, neighboring cells and ambiguous forms. |
| [FA-022 Read-only renderers](technical-design.md#fa-022-read-only-renderers) | AC-03 | Exercise UTF-8, binary, empty, oversized and unsupported inputs. Verify read-only behavior. | Render Markdown and code. Try supported images if offered. Check external fallback without auto-launch. |
| [FA-023 Registry and nested tabs](technical-design.md#fa-023-registry-and-nested-tabs) | AC-03 | Check registry isolation, tab reuse, sibling closure, delayed activation and explicit split precedence. | Switch between two inner tabs, reopen one, split again, and verify the owning conversation. |
| [FA-024 Refresh lifecycle](technical-design.md#fa-024-refresh-lifecycle) | AC-03 | Coalesce writes, ignore old completions, cancel watches and recover from a failed load. | Edit, replace and remove a source. Hide and restore the viewer, then reconnect while preserving context. |
| [FA-025 Local copies and freshness](technical-design.md#fa-025-local-copies-and-freshness) | AC-04 | Vary machine, path, stamp and digest. Keep an edited or leased copy safe. | Update a remote file and reopen. Confirm that edits to a local copy never change the remote original. |
| [FA-026 Bounded transfers and confirmation](technical-design.md#fa-026-bounded-transfers-and-confirmation) | AC-04 | Test chunk boundaries, truncated success, wrong length, cancellation and a source change between reads. | Decline a large transfer, then accept, interrupt and retry. Check progress, staging cleanup and final bytes. |
| [FA-027 Failures and recovery](technical-design.md#fa-027-failures-and-recovery) | AC-05 | Check unsupported schemes, missing permissions, unreadable files, unsafe kinds and disconnected routes. | Trigger safe error fixtures with a draft present. No mutation, extra launch or unrelated clipboard change. |
| [FA-028 Conversation Files](technical-design.md#fa-028-conversation-files) | AC-06 | Deduplicate by source, sort by recency, reset unknown identities and reject cross-conversation results. | Switch conversations inside one terminal and between two machines. Check filters, empty state and row actions. |
| [FA-029 Installation, updates and coexistence](technical-design.md#fa-029-installation-updates-and-coexistence) | AC-01, AC-06 | Compare original and candidate handlers, keys and panel references. Detect version mismatch. | Roll back in a test layout. Compare terminal identities and verify native menus, English feedback and transfers. |
| [FA-030 Evidence for completion](technical-design.md#fa-030-evidence-for-completion) | AC-07 | Identify missing requirement IDs, absent evidence, open prototype dependencies or skipped combinations. | Review the device and agent matrix and confirm each claimed result has a reproducible observation. |

## Live runs

| Group | Fixture and oracle |
|---|---|
| AC-01 | A disposable chat with two paths, ordinary text, whitespace and a retained selection. Use the [five pointer probes](host-integration.md#prototype-checks). Check menu contents and event counts, including the absence of hover traffic. |
| AC-02 | A text document, a directory and an archive placeholder on each applicable source. Compare the exact original or verified copy with the opened document or Finder selection. Never use a sensitive document. |
| AC-03 | A running test task with an unsent draft and two distinct Markdown files. Compare preview placement, rendered content, scroll position and the draft before and after split, switch, update and close. |
| AC-04 | Distinct binary fixtures below, at and above the agreed confirmation threshold and the 8 MiB transport boundary. Record bytes and independent SHA-256 values. Confirm that declining and failed transfers produce no completed destination. No sent messages. |
| AC-05 | Use [A–P](requirements.md#path-acceptance-cases-for-fa-021), including two physically different files with and without an interior space. Give them different content. Record the exact resolved file, an intentional error or the explicit chooser outcome. |
| AC-06 | Two conversations sharing a cwd, another machine with identical paths, two panel contexts and a saved fallback layout. Verify separation, panel behavior and restored sessions. |
| AC-07 | Combine device, host build and real producer as below. Associate each pass, failure or block with its FA and AC IDs. |

### Environment coverage

Record actual runs separately for the local Mac, a remote Mac, a Linux compute host and a Linux cloud server. On each applicable source exercise Codex, Claude Code, Antigravity and a plain shell. Include at least one unfocused pane and one case where local and remote files share the same path. Exercise the stock client, the target patched client and rollback as applicable. A second desktop may connect through a different alias.

Use **Pass**, **Fail**, **Blocked**, **Untested** or **N/A with reason** for each combination. A required feature unavailable on the tested host remains blocked or unsupported. A workaround receives a separate result. The result record should include these fields.

~~~text
Build and commit, host version, patch revision, Core version
Source OS, producer and version, layout type, FA ID, AC ID
Fixture, gesture, expected result, observed result, status
Evidence reference, unresolved dependency or reason for N/A
~~~

A wrong-file action, a switched machine, an unexpected write-back or a lost draft fails the affected run. Publish only synthetic paths, anonymized observations and safe hashes. Clean up only the test spaces and files created for that run, with the appropriate authorization.

## Prototype decisions

These experiments informed the v0.2.0 baseline. Keep the released limits unless measurements justify a change. See [the release evidence](evidence/release-v0.2.0.md).

| Decision | Prototype | Condition for adopting the design |
|---|---|---|
| Pointer support | [H1–H5](host-integration.md#prototype-checks) on the pinned source, including a disabled extension | Exact menu separation and stale-hit behavior hold without file or network work on hover. Otherwise keep the default menu and report the gap. |
| Project boundary and search budget | Compare a known project root, nested worktree, large tree, inaccessible branch and directory with no known root | Measure duration, result bytes and visited entries. Set a limit that preserves responsiveness. Incomplete results never auto-open. |
| Preview ownership | Open two viewers on one source, switch elsewhere, reload and close one view | Commands return to the right viewer. If identity cannot be recovered, require reopen. |
| Refresh cadence | Replay rapid saves and a slow remote with visible and hidden previews | Measure requests per burst and time to update. Confirm bounded traffic, stable scroll and stale labels. |
| Transport and confirmation | Repeat the binary test on both remote OS families, vary chunk size and inject interruption | Confirm size, digest, progress and cleanup. Choose a user threshold independently of transport limits. |
| Cache and pasteboard lifetime | Copy, wait, paste, replace the clipboard, edit a local copy and trigger cleanup | The paste succeeds. Active, edited and permanent files survive. Establish retention policy from observed behavior. |
| Conversation identity | Reuse a terminal for another task and reconnect through a renamed route | No unrelated entries appear. If stable identity is unavailable, label the narrower scope and keep the requirement open. |

## Sign-off

Complete the [active revision 3 checklist](../TASKS.md#current-checkpoint) independently of the revision 2 validator. Record what ran and which branch of the design it exercised. Link any failures to the corresponding matrix row. Distinguish an implementation change, a passing automated check and a passing real workflow. Only close the requirement when its applicable checks have evidence. Preserve the original acceptance record across releases.
