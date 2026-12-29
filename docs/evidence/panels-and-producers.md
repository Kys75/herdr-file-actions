# Panels and real producers

2026-12-29 · W6 and early W7 · FA-001, FA-002, FA-003, FA-005, FA-006, FA-007, FA-008, FA-013, FA-014, FA-015, FA-016, FA-017, FA-018, FA-019, FA-020, FA-021, FA-025, FA-026, FA-027, FA-028, FA-029, FA-030 · AC-01, AC-02, AC-04, AC-05, AC-06, AC-07.

This is a development checkpoint following 149b6fa. The window ran on an Apple Silicon Mac. The optimized App 0.1.21 executable had SHA-256 `97da722b54f175526ecc01931ae55d9e5969fc6ddd85afb25dbb21fb5d606bd2` and the [v1 patch](../../host/herdr-app-0.1.21.patch) had SHA-256 `579d3fdd8ece79617890221717f9846ddf9e490f461e8f82ca881452fe21642c`. Each endpoint used Core 0.1.23. These observations precede full release-candidate sign-off.

## Checks

- 55 Node tests passed. The stock view check passed all eight states. The host test runner passed 30 tests, including the OSC 8 viewport assertion. The upstream compatibility suite passed both read-only checks. The original plugin, adapted tab strip and adapted Files view passed the enhanced checker after retrying from a temporary working directory. Several launchd checker processes timed out when the executable was under Desktop. With the same optimized executable and all three mod copies in a temporary directory, all three passed.
- Files Transfer matched 28f84ddd0b72704011740a428cf722ddf455648c, including its main.js hash `c0ad30e1f263b7362f56433e6c3c5389f16d42de6685c43b28d021ede3fa64ef`. The [builder](../../scripts/panels.mjs) fails on an unrecognized source and writes separately named copies.
- A personal test layout displayed Files, Changes and Conversation Files. Across a client restart the same eight synthetic terminals remained in the layout. A previously created mod pane without its own private session record requires reopening.

## Desktop observations

| Real source | Gesture | Expected and observed | Result |
|---|---|---|---|
| Remote Mac, shell | Right-click one.md in Files and Conversation Files | Eight common remote actions. The Files row retained paste, create, rename and delete. Selecting a preview from Conversation Files showed the remote document and marked the row Opened. | Pass for these cases |
| Remote Mac, shell | Open a folder from its Files row | The panel showed the selected folder, a Terminal folder return control and no files. The terminal retained its cwd and no download appeared. Right-clicking the empty panel offered Paste here. | Pass |
| Remote Mac to Linux compute, shells | Search for one, restrict to Code and switch contexts | The first filter returned one.md. Code excluded it. Switching machines cleared the query, restored All and showed the new source's paths. | Pass, repeat after the type chooser change |
| Linux compute, shell | Copy Path and paste into a Mac text field | The field contained the complete absolute remote path. The pasteboard contained text with no file URL or newline. | Pass |
| Linux compute, shell | Copy File then paste into a new Finder directory | One public.file-url. The pasted name and 39 bytes matched the source. SHA-256 `3c186a40ba28250f487b4bf435fabbf694c3f22f473d0e26a0f582e1a4c15f46`. | Pass |
| Linux compute, shell | Use Paste into this folder in the Files row menu | The real Files Transfer upload completed in the chosen remote folder. The byte count and hash matched the same fixture. | Pass |
| Local Claude Code and Linux compute Codex | Copy File into an isolated local Codex input | Both full paths were present in the unsent draft. The wrapped cache path resolved to the verified bytes. The process stayed idle at turn zero. | Pass for the terminal draft. No chat message sent. |

## Live producer inventory and first exact-hit pass

Each picker test used a new interactive session, an unsubmitted filename search and the agent's own result, never a shell imitation of that UI. Right-clicking the result offered the file menu. Copy Path matched the absolute pane spelling of the fixture. On both Macs the pane reported the physical temporary directory while the CLI reported the short spelling. Both names had the same device and inode on each Mac. No turn was submitted.

| Source | Codex | Claude Code | Antigravity | Shell |
|---|---|---|---|---|
| Local Mac | 0.180.0 · picker Pass | 2.1.216 · picker Pass | 1.6.4 · picker Pass | zsh · real gesture and preview checks |
| Remote Mac | 0.180.0 · picker Pass | 2.1.337 · Blocked at startup, HTTP 403 and signed out | 1.6.4 · picker Pass | zsh · real gesture and preview checks |
| Linux compute, arm64 | 0.167.0 · picker Pass | Not installed in this environment | Not installed in this environment | bash · real gesture and preview checks |
| Linux cloud, x86-64 | Not installed in this environment | 2.1.358 · picker Pass | Not installed in this environment | bash · real gesture and preview checks |

A second same-named file exposed a recognition defect in the compute Codex picker. Its selection arrow was included in the filename and the first row failed to resolve. The fix recognizes the typed directory column. Repeating the two clicks copied the exact folder path for the first and the root path for the second. The [regression](../../tests/pointer.test.js) also covers a matching absolute location and rejects the gap between columns.

The four working remote agent pickers made five permanent downloads of two.txt, producing two.txt through two (4).txt in a dedicated Mac Downloads folder. Each new copy carried its source marker, and every prior SHA-256 remained unchanged. The compute and remote Mac files were respectively 39 and 41 bytes, and the cloud file was 36 bytes. The first picker pass preceded the directory-column fix. Repeat affected rows and the remaining gestures, drop targets, failure modes and rollback on the final build. The [later scope decision](live-matrix.md#producer-runs) supersedes the remote Mac login dependency for this release.
