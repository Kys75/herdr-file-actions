# Herdr File Actions 0.2.0 verification

2026-12-29–30 · Revision 2 · Apple Silicon desktop · Herdr App 0.1.21 · Core 0.1.23 on all four sources. See [delivery status](../../TASKS.md), [observed runs by device and producer](live-matrix.md) and the [repeatable procedure](../../RECIPE.md).

## Tested material

| Component | Identity |
|---|---|
| Production mod | 0.2.0, Git tree `bb895584349c81fd23a0ff24d60d1e805400b2f0` under `mods/file-actions` |
| Desktop | Herdr App `4e6c8b3b3a146925aeae9069d4c06d328c2c44a1`, Ghostty `291fd050b9e9c293c8adb6a140742649b7e42d3a`, [optional pointer protocol v1](../../host/README.md) |
| Host patch SHA-256 | `ab7bee232276190aae5961683e6c4c5a8f15e1bdd65964b92b326953b8c11029` |
| Installed desktop executable SHA-256 | `faf64037154682b5d5d0fcc77570e22027788df71e8df98fe59f6801fd6a3257` |
| Installed launcher SHA-256 | `e310dcc2e4563d196f50195880ec3cf008d3026f86edd229bdf7cbc6788e0e06` |
| Files Transfer | `28f84ddd0b72704011740a428cf722ddf455648c`, version-checked original and a separate generated adapter |
| Herdr-File-Actions-0.2.0.zip | SHA-256 `674d20c757acde304ffc7205f3fdfc338202f4eefdce81e595856fed601a86db` |
| Herdr-File-Actions-0.2.0-macos-arm64.zip | SHA-256 `cafbc8774f08ab387f10b327cf517adfc21c1c643b513b91774749cab15d3450` |

The final mod archive differs from [installed D](live-matrix.md) only in README.md and SHA256SUMS. All runtime files, adapters and installer scripts matched. The first W8 scan found a generated Rust path that retained workspace directories below an anonymized home. That desktop archive was withheld. The release build remaps the checkout and target tree separately. The [extended scan](../../scripts/check-client-paths.mjs) rejected the earlier executable. The signed rebuild, extracted ZIP and independently installed application passed. All 31 test terminal bindings remained intact. The source patch and mod were unchanged. This independent build has no Apple notarization.

## Checks on the candidate

- `node --test tests/*.test.js` passed 72/72 on Node 25.9.0 from a clean export of the Git index. Negative tracker controls exercised an omitted requirement, duplicate group, missing evidence and a partial result. The additional desktop packaging test covers home-relative build paths inside binary data. The unmodified strict validator remains a separate gate.
- `sh tests/check-views.sh` passed nine states on stock Herdr, including the long chooser with two spellings. Both panel adapters and File Actions passed the installer checks on each desktop type.
- The patch applied cleanly to the pinned checkout. Its bytes matched the separate integration tree before and after the checks. The extended Rust selection passed 192/192, the production [host runner](../../scripts/check-host.mjs) passed 30/30, and both read-only API compatibility checks passed. The two upstream commands that write a new API baseline were left disabled. Counts overlap. The injected GPUI inputs are separate from the operating-system gestures below.
- The [parser controls](parser-regressions.md) record the original 7/13 and corrected 13/13. The [baseline transport](../verification.md#baseline-probes) returned too few bytes despite a successful process exit. Both failure modes have regressions and real source checks.

## Outcomes by requirement

All rows below use the [matrix and build history](live-matrix.md). A shared effect was checked at the layer that owns it. The seven live agent pickers exercised recognition, gestures, previews, clipboard and draft continuity. The four real shells supplied controlled path, folder and change fixtures. The three remote routes supplied transfer, cache and failure checks. A shell fixture is never counted as an agent result.

| Requirement | Check and observed outcome | Group |
|---|---|---|
| FA-001 | Installed the independent mod on stock and enhanced macOS. A renamed test route retained the same Core identity. The old menu stopped and the restored route was usable. | AC-07 |
| FA-002 | Used different bytes at identical paths on four sources. The clicked pane supplied the path and origin, including an unfocused source beside another pane. All seven live producer pickers retained their own terminal. | AC-07 |
| FA-003 | Stock kept its original terminal menu. Disabling the enhanced handler also restored it. The enhanced app supplied precise spans with file operations performed by the mod. | AC-07 |
| FA-004 | Saw the underline and sampled the actual pointing hand and its disappearance over gaps. The isolated sequence of 18 moves generated zero new client child processes and zero new cache files. The recognizer has no I/O bindings. | AC-01 |
| FA-005 | A drag retained selection. Command-click opened the expected document directly for each working picker. The host tests also exercised ordinary URL pass-through and single dispatch. | AC-01 |
| FA-006 | A file displayed only applicable file actions. A gap with an earlier selection still displayed the original split controls and icons. Program-owned clicks and Shift override behaved as expected. | AC-01 |
| FA-007 | Compared terminal, Files and Conversation Files actions. Reordering Files invalidated the row claim. All four locations received matching bytes by folder paste, blank paste, Command-V and OS drop. Explicit folder copies matched too. | AC-01, AC-06 |
| FA-008 | TextEdit was the configured application. The opened document showed the chosen local or remote source marker, including the older duplicate on explicit selection. | AC-02 |
| FA-009 | Read back Finder selections for four archive placeholders. The selected original or cached file matched its source. No archive was extracted. | AC-02 |
| FA-010 | Remote and local Markdown rendered in a preview tab with the correct source heading. Agent previews showed the intended text. | AC-03 |
| FA-011 | Right splits had new viewer and pane identities in the source tab. Original processes and unsent text remained intact. | AC-03 |
| FA-012 | Down splits created separate lower viewers, including beside an already open right split. The number of splits went from two to one to zero without closing the source. | AC-03 |
| FA-013 | The seven picker paths matched exactly. On all four sources Copy Path pasted the absolute source path into a native AppKit text view, including after downloading remote copies. No trailing newline or file URL. | AC-04 |
| FA-014 | Each working picker produced one real file URL. Finder received matching name and bytes. The unsent receiving draft contained the expected file path and stayed at turn zero. | AC-04 |
| FA-015 | A local file offered no Download. Four remote producer runs added numbered files 5 through 8 without changing prior digests. Permanent copies survived cache expiry. | AC-04 |
| FA-016 | Finder opened and revealed the local directory. Each remote folder opened in Files and returned to the terminal directory with unchanged cwd and permanent downloads. Explicit folder transfer remained available. | AC-02 |
| FA-017 | Verified OSC 8 and Markdown destinations with different captions. A hidden destination change invalidated both a pending pointer action and the enhanced selection command. | AC-05 |
| FA-018 | Checked cwd, source home and nearest worktree. An outside duplicate stayed out of the results. Unknown root, unreadable target and a tree over 30,000 entries gave explicit guidance. | AC-05 |
| FA-019 | Each source showed complete duplicate paths with newest time first. Escape cancelled. A second run chose the older file. Replacing the selected inode rejected the old choice. The final chooser also separated two spellings across a line wrap. | AC-05 |
| FA-020 | On each of the four shells, unrelated rows and adjacent progress allowed the original action. Replaced inode, label or URI required a new click without overwriting the pasteboard. | AC-05 |
| FA-021 | [21 actual hits per source](candidate-desktop.md#actual-al-clicks) passed twice across A–L, including two competing spaced siblings. Additional multiword and hard-space hits passed. Eight final ambiguous table clicks required an explicit choice and copied the correct spelling. | AC-05 |
| FA-022 | Read-only Markdown, text and code were visible. On D each of the four src/main.py references rendered its own unique source marker. All four native PNG previews showed the two expected colors. Unsupported documents retained safe external actions. | AC-03 |
| FA-023 | The same outer viewer retained Markdown and image tabs on all four sources. Switching back reused its identity. Reopening, split precedence and independent closure preserved drafts. | AC-03 |
| FA-024 | Both visible copies updated after atomic replacement on the seven live producers. A [burst of five saves and row 020 scroll check](preview-checks.md) passed. A hidden viewer rechecked on return. Missing and disconnected sources showed stale content and Retry, then recovered. | AC-03 |
| FA-025 | On each remote source the original survived a local edit and a fresh copy replaced stale cached bytes. A same-length source change with the same whole-second mtime was detected. The expiry sweep preserved edited, external and permanent copies. | AC-04 |
| FA-026 | [24 real transport runs](transfer-checks.md#real-endpoints) covered the chunk and consent boundaries. All three routes passed live decline and progress checks. Cancellation and a real interrupted cloud route left no partial success. Reconnect, Retry and confirmation produced a verified numbered sibling. | AC-04 |
| FA-027 | Missing, unreadable, stale, incomplete and disconnected fixtures produced English guidance. Command-click on a blocked launcher refused to open it on each source. The original sessions remained usable. | AC-05 |
| FA-028 | Verified deduplication, search, direct type chooser, menu, reopening and machine switching. In one terminal a new explicit conversation label separated the lists and invalidated a previous claim. Without a stable ID the panel disclosed Current terminal. | AC-06 |
| FA-029 | The installed upgrade preserved all 31 test terminal bindings. The stock rollback preserved its running shell and four reference hashes. A clean enhanced installation and rollback preserved the original layout and adapters. | AC-01, AC-06 |
| FA-030 | Reviewed the [device inventory](panels-and-producers.md#live-producer-inventory-and-first-exact-hit-pass), [producer results and exception](live-matrix.md#producer-runs), fixture comparisons, installed identities and test logs. No agent request was submitted. | AC-07 |

## Acceptance groups

| Group | Result | Evidence |
|---|---|---|
| AC-01 | Pass | [Desktop controls and real selection](desktop-integration.md), [motion, native gaps and program routing](live-matrix.md) |
| AC-02 | Pass | [Open, Finder and directory navigation](live-matrix.md#file-panel-and-transfer-runs) |
| AC-03 | Pass | [Preview lifecycle](preview-checks.md), [seven live split and draft checks](live-matrix.md#producer-runs) and D source markers |
| AC-04 | Pass | [Real byte counts and hashes](transfer-checks.md), [paste, expiry, progress and recovery](live-matrix.md) |
| AC-05 | Pass | [Original regression](parser-regressions.md), [physical clicks](candidate-desktop.md), [stream changes and last repeats](live-matrix.md#last-repeats) |
| AC-06 | Pass | [Panel separation and transfer controls](live-matrix.md#ac-06-panel-and-lifecycle-observations), stock and enhanced rollback below |
| AC-07 | Pass for the applicable scope | [Four real shell sources and seven live agent combinations](live-matrix.md#producer-runs). The signed-out remote Mac Claude Code run is explicitly exempt. Uninstalled Linux producers are identified in the inventory. |

## Packaged preflight

The extracted mod installed into an isolated stock App 0.1.21 home with its own Core. Its running stamp was `0.2.0/stock`. A right-click stayed native, Command-click opened the expected TextEdit document, and the Conversation Files row exposed seven local file actions. A direct window query timed out. The document title and both synthetic markers were then verified through the native accessibility interface. Switching to main and running the printed rollback restored the original layout, keys, Sheet tabs and Files Transfer hashes. The test shell remained live in the same tab at turn zero.

A separate clean enhanced install used a copy of the existing personal layout as input. The generated layout matched the expected transformation, both adapters and the original transfer component loaded, and the printed rollback removed only the staged installation. Before activation all 1,221 protected stock files matched the initial backup. All 21 original terminal addresses were still live. No stock Core restart was required.

## Rebuilt desktop

After the build path correction, the final package contained the same mod and host source as D. Two desktop packages unpacked to identical signed application files. The mod rebuilt from a clean export produced the same ZIP digest. The privacy scan covered 16 desktop archive entries and 26 mod entries, including compiled code. This run used the installed executable with SHA-256 starting with `faf64037` and a fresh desktop home on the existing isolated Core. All 31 test terminal, pane, tab and space bindings matched before and after replacement.

The [A–L corpus](candidate-desktop.md#actual-al-clicks) was repeated on the rebuilt client. Each gesture had to produce a fresh hit for the expected absolute file, originating terminal and Core identity, with the source tab unchanged. All 21 checks passed on each of the local Mac, remote Mac, Linux compute and Linux cloud environments. This is a separate 84/84 run after packaging.

The rebuilt desktop also repeated five actions in each of the seven live pickers. The cursor changed over the intended name and cleared in the gap. The gap showed native controls. Right-click and Copy Path returned the exact source spelling. Command-click opened the expected document without a leftover menu. Preview showed the correct marker and bound to the original terminal. All 35 observations passed. Every unsent draft, process and turn counter matched its baseline. The Linux cloud Claude Code session also repeated both splits and independent closure, followed by Copy File into Finder and a separate unsent Codex input. Finder received matching bytes and the input remained idle at turn zero.

## Boundaries

The stock terminal API lacks the enhanced exact right-click and hover capabilities. It retains a selection command and detected file links. A running agent can switch discussion without exposing a stable identifier. The panel labels the temporary terminal scope and cannot infer a hidden switch. A new terminal or explicit conversation label makes that boundary observable. There is no history backfill or automatic write-back. All test drafts stayed unsent. The desktop build is for macOS arm64. No Windows claim is made.

## Release readback and activation

The [v0.2.0 release](https://github.com/Kys75/herdr-file-actions/releases/tag/v0.2.0) was published at 2026-12-29 18:22:18 UTC. Its annotated tag resolves to [d0946989ab713ef9313d37e21c6ebee7c2476aca](https://github.com/Kys75/herdr-file-actions/commit/d0946989ab713ef9313d37e21c6ebee7c2476aca). GitHub reported Latest, with draft and prerelease both false. The v0.1.0 preview remains available. This readback was recorded after tagging and changes no shipped code.

| Download | Size in bytes | Independent result |
|---|---:|---|
| [Mod](https://github.com/Kys75/herdr-file-actions/releases/download/v0.2.0/Herdr-File-Actions-0.2.0.zip) | 53,632 | Exact match to the packaged ZIP. All 25 internal checksums passed. The files matched the source checkout. |
| [Desktop](https://github.com/Kys75/herdr-file-actions/releases/download/v0.2.0/Herdr-File-Actions-0.2.0-macos-arm64.zip) | 25,850,696 | Exact match to the packaged ZIP. The extracted application passed strict deep signature and property list checks. Its contents matched the running installation. |
| [SHA256SUMS](https://github.com/Kys75/herdr-file-actions/releases/download/v0.2.0/SHA256SUMS) | 202 | SHA-256 `286515ef826efa77702136458730258c4f70a6500cd5e2619a29ba21e13de70c`. Both downloads passed the list and GitHub asset digest checks. |

The installer from the downloaded archive created an independent enhanced profile using the existing personal layout as input. File Actions, Files and the tab strip passed their checks. The installed application was launched through macOS against the existing Core. A disposable verification space was created without changing the selected stock tab. All pointer and clipboard checks used synthetic data in that space.

- The active application bundle reported 0.2.0 and its CLI reported Herdr App 0.1.21. The running profile reported `0.2.0/enhanced`, layout `main-file-actions-v2`, one File Actions handler in first position and no load errors. The downloaded runtime, transfer component, adapter and existing keys matched their expected bytes.
- Right-clicking one.md returned the seven local file actions. Two background automation clicks in the maximized window landed on the neighboring Copy File action. They were excluded from the Copy Path pass. Foreground mouse events at three positions in Copy Path returned exactly the original absolute text with no file URL. Copy File separately yielded one file URL, a native consumer read the expected content and a fresh Finder destination received identical bytes. Use foreground delivery to repeat this pointer check in a maximized window.
- Switching to main and back kept the same test terminal. The selection command opened the file menu. Right-clicking the gap with a retained selection showed the native split, zoom and close controls. Files kept its row management actions and its own empty-area Paste here. Conversation Files displayed the two test references and copied the path of the clicked second row.
- The printed rollback command ran against a disposable copy of the actual five installed paths and restored their previous state. The live enhanced profile stayed enabled. The original application, CLI, layout and Core remained in place. All 1,221 protected file digests matched. All 25 terminals live immediately before rollout, including the 21 initial terminals, remained live after the synthetic workspace closed. The two windows returned to the same space and tab.
- The isolated test clients, terminal processes and dedicated Core sessions were retired after verifying their identities. Fixture ownership was checked on all four machines before removing test data. No existing task was stopped.
