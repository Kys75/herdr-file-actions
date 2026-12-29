# Path regression results

2026-12-29 · W1 · FA-017, FA-021, FA-027 · AC-05

The initial production tree was b965adb (v0.1.0 runtime). On macOS arm64 with Node 25.9.0, the six existing tests passed. With [seven additional tests](../../tests/path-regressions.test.js) installed and the production parser unchanged, `node --test tests/*.test.js` passed 7 of 13.

- F read the bytes of the no-space sibling after wrapping immediately after a printed space. A second test lost two printed spaces next to a padding cell.
- I failed to find the target after a full-width comma and accepted two links as a single path.
- J selected the literal percent sibling in place of the decoded destination. A combined case lost balanced, encoded destinations.
- D+K already passed. The two snapshot controls in [the experiment](../../prototypes/file-actions/README.md) separately reproduced 7/13 and 13/13.

With the production parser blob `28bf9c2c7e0ac599916eddf0ba24cdb91425830f`, all 13 tests passed. The fixture reads distinct file contents on disk for both directions of F and for ordinary percent, single-encoded and double-encoded inputs. `sh tests/check-views.sh` passed all four states in Herdr App 0.1.21 (Core 0.1.23 installed). These are automated results. Real pointer and multi-machine checks remain open.
