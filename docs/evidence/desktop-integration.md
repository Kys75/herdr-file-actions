# Exact hits and desktop actions

2026-12-29 · W2–W4 · FA-001, FA-002, FA-003, FA-004, FA-005, FA-006, FA-008, FA-009, FA-013, FA-014, FA-016, FA-017, FA-018, FA-019, FA-020, FA-021, FA-027, FA-029 · AC-01, AC-02, AC-04, AC-05, AC-07.

Initial integration after 55462cb. Development build on arm64 macOS, Herdr App 0.1.21 at 4e6c8b3, optional pointer protocol v1, Core 0.1.23. Initial patch SHA-256 `371d162a65a8fd6895a61863c4b6aeaa642ddb62dab7cbe11d4a60d079d40cb0`. Debug executable SHA-256 `fd0f4caf2252e437f1ed0250ebdb2bb9089145c6e54d1d81e82eb5ec7d416c54`. Revalidate all affected rows on the release candidate.

## Automated results

- Rebuilt the isolated control described in [the prototype](../../prototypes/file-actions/README.md). 30 selected tests passed. The negative stock payload control failed at (2,0) with a null file and the ordinary menu.
- `node scripts/check-host.mjs "$HOST"` passed 30 cases against production recognition and dispatch. The added GPUI window case uses simulated input and a test view with an offline Core. It checks six moves, two filenames and whitespace with a selection, wide glyphs, emoji, punctuation, a table, both lines of a wrap, 2× scale, scrollback, alternate screen, Command-click, Shift and program routing. It accepts progress updates and rejects changed plain text, label or URI. A timeout, thrown error, promise, invalid spans and disabled handler each reached only one original menu. The test simulates a live binding after disconnected hover.
- Found and fixed an absent host API declaration and a disconnect gate that incorrectly suppressed local hover. The upstream API lock check passed both read-only tests. Its two write-only baseline commands were excluded.
- `node --test tests/*.test.js` passed 42 tests including routing, action ordering, clipboard arguments, source changes, ambiguity and [transfer controls](transfer-checks.md). Stock `sh tests/check-views.sh` passed four states. The built client also passed `check`.
- A private macOS pasteboard probe initially rejected raw JavaScript arrays. Using an NSArray of NSURL objects produced public.file-url and a readable exact URL with Unicode, a space and parentheses. Test the general pasteboard independently.

## Actual desktop observations

A separate application home and dedicated Core session started empty. The app window and its real shell were identified independently of the daily desktop. Background clicks were checked against the application frame. A collapsed Stage Manager window needed activation, as did the modified click and native drag.

| IDs | Host and source | Gesture and expectation | Observed | Result |
|---|---|---|---|---|
| FA-005, FA-006, FA-029 · AC-01 | Enhanced, local Mac shell | Drag over one.md then right-click the gap before two.txt | Selection remained visible. Rename, split icons, Zoom and Close pane appeared. | Pass for this case |
| FA-006 · AC-01 | Same | Right-click one.md | Only the seven local file actions appeared. No pane icons. | Pass |
| FA-005, FA-008 · AC-02 | Same | Command-click two.txt | Launch Services reported TextEdit as the default. Its document window contained the expected second-document marker. No generic action menu remained. | Pass |
| FA-009, FA-021 · AC-02, AC-05 | Same | Right-click 现有资料.rar， and choose Reveal in Finder | Finder highlighted the 15-byte archive in the correct folder. Only the original placeholder remained. | Pass |
| FA-018, FA-019 · AC-05 | Same | Choose the older of two same.txt files using direct Open | Both full paths wrapped across two lines with UTC modification times, newest first. TextEdit showed the older document marker. | Pass |
| FA-019 · AC-05 | Same | Move down in the chooser, then cancel | The initial busy view lost keyboard tracking. After attaching focus to the persistent frame, Down highlighted the older row and Escape dismissed the picker. | Pass after fix |

Outstanding checks include real hover latency and I/O, immutable source across all live producers, changed targets while a menu is open, the device matrix, panels, viewer lifecycle and installed rollback. This record covers only the rows explicitly observed above.
