# Path regression results

2026-12-29 · W1 · FA-017, FA-021, FA-027 · AC-05

The initial production tree was b965adb (v0.1.0 runtime). On macOS arm64 with Node 25.9.0, the six existing tests passed. With [seven additional tests](../../tests/path-regressions.test.js) installed and the production parser unchanged, `node --test tests/*.test.js` passed 7 of 13.

- F read the bytes of the no-space sibling after wrapping immediately after a printed space. A second test lost two printed spaces next to a padding cell.
- I failed to find the target after a full-width comma and accepted two links as a single path.
- J selected the literal percent sibling in place of the decoded destination. A combined case lost balanced, encoded destinations.
- D+K already passed. The two snapshot controls in [the experiment](../../prototypes/file-actions/README.md) separately reproduced 7/13 and 13/13.

With the production parser blob `28bf9c2c7e0ac599916eddf0ba24cdb91425830f`, all 13 tests passed. The fixture reads distinct file contents on disk for both directions of F and for ordinary percent, single-encoded and double-encoded inputs. `sh tests/check-views.sh` passed all four states in Herdr App 0.1.21 (Core 0.1.23 installed). These are automated results. Real pointer and multi-machine checks remain open.

## Display cells and project search

2026-12-29 · W1 · FA-017, FA-018, FA-019, FA-020, FA-021, FA-027 · AC-05. Reproduce with the commit introducing [pointer.js](../../mods/file-actions/pointer.js) and [search.test.js](../../tests/search.test.js) after 2bac0c9.

- Four of five new lookup scenarios failed with the original one-level helper. The replacement checks the closest Git worktree's HEAD, object store and refs, including linked worktrees. It does not execute project code or require an operational Git shim on the source. Without a verified worktree, use a full path. The source needs system Perl with Time::HiRes, Cwd and Fcntl.
- The production suite passed 27/27. Tests include both halves of a wide character, spaces, an emoji prefix, URI precedence, nested and escaped labels, line suffixes, incomplete links, table columns, competing joins, a literal fragment in the current directory and a changed inode with the original timestamp and size. A missing complete join fails even when the last fragment exists. A chooser must recheck the selected identity. An unreadable subtree or a 65th result refuses the search.
- Herdr App 0.1.21 passed the default, menu, chooser and Markdown checks. The JavaScript cell input is synthetic. These checks do not establish menu placement, cancellation or desktop behavior.

### Local Core measurement

On a dedicated empty local Core 0.1.23 session, ran the production INSPECT program through `hc exec -- /bin/sh -c …` on synthetic files. The real results read back the spaced PDF, the decoded Markdown destination and the literal percent path in 109, 101 and 97 ms. Each returned 181–186 bytes. The input strings came from the parser, without a mouse gesture.

In a temporary Git worktree with one deep match, add empty files in directories of 500, then look up the bare name. Wall times including the CLI were 98, 108, 156 and 292 ms at 0, 1,000, 10,000 and 28,000 additional files. With 30,050 additional files the helper returned only the incomplete marker in 276 ms. No automatic choice was possible. The initial limits are 30,000 entries, 64 matches, 128 KiB of records, 1.5 seconds of traversal and a 3 second process alarm. Recheck on remote filesystems. Closing a view discards the result. The host may allow a started helper to finish within its budget.
