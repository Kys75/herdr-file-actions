# Desktop candidate verification

2026-12-29 · W7 and W8 preparation · 0.2.0 on macOS arm64 · Herdr App 0.1.21 at 4e6c8b3 · Core 0.1.23. FA-001, FA-002, FA-003, FA-004, FA-005, FA-006, FA-007, FA-008, FA-013, FA-014, FA-015, FA-016, FA-017, FA-018, FA-019, FA-020, FA-021, FA-025, FA-026, FA-027, FA-028, FA-029, FA-030. AC-01, AC-02, AC-04, AC-05, AC-06, AC-07. This is a candidate record. Release publication is tracked separately.

| Local candidate artifact | SHA-256 |
|---|---|
| Mod archive | `279c3d68d96122323f5174cbba10f48babe6b10d25de43cd9626e2d8dc98e836` |
| Enhanced application ZIP | `0871f280b23e3dec07c4819289273d610f8dfbf7bb0a521d8b1dc4a19ea46a72` |
| Executable inside the signed bundle | `c54119675e6fd01d485e139840e563d73a7673b997a87f1a080a2f470dd8bbe9` |
| Companion patch | `ab7bee232276190aae5961683e6c4c5a8f15e1bdd65964b92b326953b8c11029` |

The desktop app is independently and ad hoc signed. It has no Apple notarization. The first build contained absolute build paths in compiler metadata and was excluded. The remapped rebuild passed the initial checks for home paths and private fixture markers. A [later release scan](release-v0.2.0.md) found a remaining generated source path under a remapped prefix. This W7 build was withheld from publication. The unpacked bundle passed strict deep codesign validation. The original stock app and its CLI link were left in place.

## Installed results

The installer was run from the extracted archive in an isolated application home. The client launched from the separate installed bundle. All three mod checks passed. The runtime reported `0.2.0/enhanced`. The loaded JS and manifest matched the working tree byte for byte. All 21 dedicated test terminal addresses were unchanged after the update. Stock testing used its own Core session.

### Actual A–L clicks

A running shell on each source printed the references in a 116-column grid. The test clicked the actual terminal through macOS window events. It required a file-actions popup, an unchanged source tab, the correct terminal on the correct machine and a fresh resolved record for the expected file. Each independent directory contained both versions of the space and percent fixtures. The menu records were checked on the display Mac without committing private session data. A refused window event was retried only after reacquiring the test window. It did not count as an observation.

| Input or target | Points per machine | Local Mac | Remote Mac | Linux compute | Linux cloud |
|---|---:|---|---|---|---|
| A–C · Unicode, internal space and parentheses | 1 | Pass | Pass | Pass | Pass |
| D · CJK comma, ASCII comma, internal colon with ideographic punctuation | 3 | Pass | Pass | Pass | Pass |
| E · absolute, relative and source-home paths | 3 | Pass | Pass | Pass | Pass |
| F · either side of soft wrap after a printed space | 2 | Pass | Pass | Pass | Pass |
| G · two fragments touching a program-inserted hard break | 2 | Pass | Pass | Pass | Pass |
| H · first and second table fragments, adjacent column | 3 | Pass | Pass | Pass | Pass |
| I · Markdown caption with punctuation and distinct OSC 8 title | 2 | Pass | Pass | Pass | Pass |
| J · literal percent name and single-decoded file URL | 2 | Pass | Pass | Pass | Pass |
| K · colon coordinates and hash-line suffix | 2 | Pass | Pass | Pass | Pass |
| L · backticks around a name with internal punctuation | 1 | Pass | Pass | Pass | Pass |
| **Total** | **21** | **21/21** | **21/21** | **21/21** | **21/21** |

The first local home check exposed different desktop and Core homes. A direct lookup returned no hit while the source Core returned one. Home-dependent lookup now uses the source environment. The test also needed a separate home oracle, since home.txt is deliberately outside the worktree. After that correction it compared the actual absolute path against the source's HOME. Four sources produced 84 distinct passing observations.

Earlier desktop candidates intermittently rejected an unchanged hit. A diagnostic build showed the same grid geometry, text, destination, source directory and view with a changed ambient mod owner after an await. The delivered token is random, bound to the original claim and separate from the public popup ID. The host re-reads the input, reuses the original answer only for identical input, and compares a changed sample with the original hit. Changes to generated type declarations no longer replace the recognizer. The tests include a failed second callback, wrong token, popup closure, unrelated output and changed URI. No diagnostic logging was shipped.

### Additional observed workflows before the final repeat

- Stock App 0.1.21 loaded `0.2.0/stock`. The stock terminal right-click remained native. Command-click on a recognized relative file opened its correct TextEdit content. The selection command opened the menu. A replacement inode with the same contents blocked Copy Path and left the pasteboard change count identical. After switching to main and rolling back, the original layout, keys, Sheet tabs and Files Transfer hashes matched. The test shell stayed live with its original identity.
- On the enhanced client, a real mouse move over one.md showed an underline spanning only that word. The OS cursor image matched the pointing hand. In the gap the image no longer matched and the underline disappeared. These observations preceded the owner-validation fix.
- A real cloud Download showed the name, 9,437,189 bytes and target before any transfer. Decline created nothing. The initial interruption left a private partial file after the view closed. An independent close callback fixed the defect. Cancelling at 4,194,304 bytes left neither a destination nor a partial file, including after the in-flight read. A fresh attempt showed 0, 4,194,304, 8,388,608 and 9,437,189 verified bytes. Independent reads matched all bytes in three ranges. SHA-256 was `231d43c9c18d74b1324d9f2157d69359d7e719a7752e161069ee01a94702600c`.
- Files Transfer downloaded an explicitly selected folder from the compute host and preserved the uploaded file's bytes. Dragging a physical file from a separate native AppKit drag source into the same folder produced a 43-byte upload with SHA-256 `2c01f0eedcca110a3e5efdfbc5ec5786b2c0a7801165f2e6a21210e2f14e175a`. The drag used the OS file pasteboard and the visible Files panel.
- See [producer observations](panels-and-producers.md), [preview checks](preview-checks.md) and [source measurements](transfer-checks.md) for earlier passes and outstanding dependencies.

The regression suites reported 62 Node tests and eight stock view states. The extended host run reported 192 selected checks. The narrower 30-check window run also passed after the token change. These counts are independent of the 84 desktop actions.
