# Revision 2 live matrix

2026-12-29–30 · W7 · Herdr App 0.1.21 with pointer protocol v1 · Herdr Core 0.1.23 on each machine · Apple Silicon display Mac. The enhanced desktop ZIP, executable and patch match [the installed build](candidate-desktop.md). The independent 0.2.0 mod went through three local archives. No entry here certifies a public release.

| Build | SHA-256 of mod ZIP | Scope |
|---|---|---|
| A | `279c3d68d96122323f5174cbba10f48babe6b10d25de43cd9626e2d8dc98e836` | First installed path and stale-target checks |
| B | `1609d5b7a8bebc6dbf55fcf41d00959160a0638ee4a006f4525e8e8c8736226e` | Keep external copies protected and bind Files navigation to the source pane |
| C | `fee60288c4f831456905d41d27f362dfc8da97eaa373213d5dd6f2132ea048fc` | Completed agent mentions, multiword roots, printed spaces at hard breaks, and explicit destinations in selections |

The archives were extracted into test folders and installed with the shipped installer. Existing layout, handler and session continuity were checked independently of live actions. The [first matrix](panels-and-producers.md) and [source measurements](transfer-checks.md) identify earlier checks. Where a change can affect an earlier result, rerun that case on the delivery build.

## Producer runs

FA-001, FA-002, FA-003, FA-004, FA-005, FA-006, FA-008, FA-010, FA-011, FA-012, FA-013, FA-014, FA-017, FA-020, FA-021, FA-022, FA-023, FA-024, FA-025, FA-029, FA-030 · AC-01, AC-02, AC-03, AC-04, AC-05, AC-07.

All rows used real applications launched without a task in isolated test spaces. Each active producer displayed the result of an **unsent** file search. Selection used the program's own rendered name. No request was submitted. A prior application-start transition on the compute host was measured before the test. Its turn counter stayed at one. The other counters stayed at zero. Only fixture names, checks and aggregate outcomes are recorded.

| Source and producer | Hover and native gap | Right-click and Copy Path | Command-click and verify document | Tab, right and down | Refresh both and close separately | Copy File to Finder and unsent draft |
|---|---|---|---|---|---|---|
| Local Mac · Codex 0.180.0 | Pass | Pass | Pass | Pass | Pass | Pass |
| Local Mac · Claude Code 2.1.216 | Pass | Pass | Pass | Pass | Pass | Pass after mention fix |
| Local Mac · Antigravity 1.6.4 | Pass | Pass | Pass | Pass | Pass | Pass |
| Remote Mac · Codex 0.180.0 | Pass | Pass | Pass | Pass | Pass | Pass |
| Remote Mac · Antigravity 1.6.4 | Pass | Pass | Pass | Pass | Pass | Pass after focus retry |
| Remote Mac · Claude Code 2.1.337 | Blocked | Blocked | Blocked | Blocked | Blocked | Blocked |
| Linux compute · Codex 0.167.0 | Pass | Pass | Pass | Pass | Pass | Pass |
| Linux cloud · Claude Code 2.1.358 | Pass | Pass | Pass | Pass | Pass | Pass |

The unavailable Mac producer returned HTTP 403 on startup and its CLI reported signed out in both login and Core environments. No credential was requested or copied. It is still an open dependency. Other producer combinations were absent from the Linux installations checked, as detailed in [the inventory](panels-and-producers.md#live-producer-inventory-and-first-exact-hit-pass). The shell runs are separate below.

- **Gesture and copy.** The cursor matched the Mac pointing-hand image on each name and reverted in the gap. Right-clicking the gap returned the original pane menu. Copy Path matched the exact absolute source text in the verified record, with no added newline. The origin on each record belonged to the selected terminal. Command-click opened the configured TextEdit window. Its second-document marker identified the correct source. File actions did not remain onscreen as a generic menu.
- **Viewers.** The ordinary tab and both explicit splits each showed the selected text file. The preview registry bound them to the originating source tab and distinct pane IDs. An atomic file replacement updated both visible copies. Closing the lower file left the right viewer and then closing the right viewer left the terminal. The test compared the original live process, unsent search text and turn counter after each operation. The [earlier viewer test](preview-checks.md) also exercised two different files, Markdown scroll and an image.
- **File pasteboard.** The file URL was verified before each paste. A fresh Finder destination received matching name and bytes. An isolated local Codex input received the URL's full path through Herdr's file-paste handling. Its process stayed idle at turn zero. An initial Finder focus failure produced no file and was repeated. Claude's completed `@two.txt` exposed a separate recognition gap. The regression now keeps the literal name first, accepts the completed reference and skips email addresses. The matching live paste passed following that fix. No message was sent.
- **Motion.** A process observer counted creation events for the dedicated client. One run overlapped the original sidebar's periodic machine refresh. A second test used a layout containing only the terminal and active link handler. Eighteen successive movements across files and gaps produced zero additional process events and zero new cache files. The hand appeared at all three sampled file positions and cleared on exit. The recognition VM has no I/O imports. These observations do not count unrelated background Core traffic.

## File, panel and transfer runs

FA-007, FA-009, FA-013, FA-014, FA-015, FA-016, FA-017, FA-018, FA-019, FA-020, FA-021, FA-022, FA-023, FA-024, FA-025, FA-026, FA-027, FA-028, FA-029, FA-030 · AC-01 through AC-07.

| Scenario | Local Mac | Remote Mac | Linux compute | Linux cloud |
|---|---|---|---|---|
| A–L pointer corpus in the shell | 21/21 | 21/21 | 21/21 | 21/21 |
| Changed URI, changed text, replacement inode, unrelated row and adjacent progress | 5/5 | 5/5 | 5/5 | 5/5 |
| Additional multiword, hard-space and mention hits with C | 5/5 | 5/5 | 5/5 | 5/5 |
| Select an OSC 8 caption and change its URI with C | Pass | Pass | Pass | Pass |
| Reveal archive and compare selected file bytes | Pass | Pass | Pass | Pass |
| Open folder and return to original location | Finder Pass | Files Pass | Files Pass | Files Pass |
| Two ordered candidates, Escape, missing target and blocked launch | Pass | Pass | Pass | Pass |
| Edit cache only, then change the same-size remote original | N/A · no remote cache | Pass | Pass | Pass |

For the five dynamic cases, the test opened the actual menu, changed a controlled shell's output or the target inode while the menu stayed open, then chose Copy Path. Unrelated changes copied the original. A changed target displayed a fresh-selection error with an unchanged pasteboard count. External clipboard changes and a missed click made individual attempts inconclusive. They were repeated without relaxing the checks. The separate selection test kept a constant caption, checked its real destination and rejected the changed URI.

Each archive was a placeholder with source-specific bytes. Finder's selected URL was read back through Copy in the verified test directory. Local selection pointed to the original, remote selection to the private cache. No extraction was performed. Local folder Open showed the directory and Reveal selected it in the parent. Remote Open showed a unique marker inside Files. Terminal folder restored the project listing, while the original cwd and list of permanent downloads stayed unchanged. Two duplicate candidates showed both paths and UTC times in descending order. Cancellation did not record a selected file. A missing name gave a full-path hint. A fresh Command-click on blocked.command showed the safety explanation and omitted Open on each source.

For each real remote endpoint, a Copy File request returned a local file matching the original bytes. Editing that copy left the original intact and the next request produced an independent copy. A same-length remote change with the modification time restored to the same whole second produced a third, current copy. Both earlier versions survived. None of these operations added a permanent download.

The cloud interruption used a separate test connection to the real endpoint. After progress appeared we interrupted that connection alone. The menu reported an incomplete transfer and a Retry action. The viewer retained readable stale text and identified it as out of date. No partial was left in the destination and the previous download was unchanged. After reconnect the stale label cleared. Retry displayed size, machine and destination again. On acceptance the indicator advanced through 0, 4,194,304, 8,388,608 and 9,437,189 bytes. The numbered sibling matched the previous digest `231d43c9c18d74b1324d9f2157d69359d7e719a7752e161069ee01a94702600c`.

### AC-06 panel and lifecycle observations

On the optimized client, the Conversation Files input reduced the list to the matching name. Filtering for code excluded the Markdown document. Switching from the Mac to Linux cleared that query and repopulated paths from the new terminal. The type chooser was subsequently changed from cycling to direct selection. A Files Transfer folder upload and explicit folder download preserved all 39 bytes of the sample. The [native drag result](candidate-desktop.md#additional-observed-workflows-before-the-final-repeat) used the real file pasteboard. Repeat these actions after packaging the last adapter changes.

## Automated and delivery boundary

Build C passed 68 Node tests, eight stock checker states and the 30-check host window suite. The original Files Transfer source and layout remain separate from generated adapters. The [candidate record](candidate-desktop.md) documents the test-only app home, original restoration, first panel transfers, interrupted staging cleanup and compiler path exclusion. Complete release evidence still requires the outstanding producer, final compatibility and public artifact checks.
