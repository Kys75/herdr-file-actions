# v0.1.0 acceptance record

[Developer preview](https://github.com/Kys75/herdr-file-actions/releases/tag/v0.1.0) · [Source c2c41ae](https://github.com/Kys75/herdr-file-actions/commit/c2c41ae5184f54b51ec186930e73af8118f5ce96) · Tests on 2026-12-28 and 2026-12-29

The tests used Herdr App 0.1.21 on an Apple Silicon Mac and a Linux server connected through Herdr Core. The test cases below are drawn from the desktop installation and validation notes. Machine addresses, user paths, conversations and terminal identifiers are omitted.

## Live desktop results

| Action | What was observed | Coverage boundary |
|---|---|---|
| Load a personal layout | `main-file-actions` used `file-actions` as the file handler. The Files Transfer panel stayed in place. | The previous layout was `main-open-path`. |
| Command-click a labeled OSC 8 link | The menu showed the actual Markdown filename `试验报告 (1).md` and its source. | The visible link label differed from the filename. |
| Command-click a plain relative path | Clicking `./Local.txt` produced the file menu. **Open** launched the system-associated text editor with the expected contents. | One local text file. Other desktop associations depend on macOS. |
| Select a bare name with punctuation | Selecting `现有资料.rar，` and searching `fileact` via Command-Shift-P produced **File Actions for Selection**. **Reveal in Finder** selected `现有资料.rar`. | A placeholder file was used. Selection and reveal were tested, not extraction or direct right-click. |
| Split Right and Split Down | The local Markdown document rendered beside and below the source shell, with the heading and Chinese text visible. Both previews coexisted. | Tested in a dedicated shell. A live agent draft during a split still needs a separate check. |
| Preview in Herdr on a remote machine | A remote Markdown file with a space, parentheses and CJK characters rendered in a new Herdr tab. | One Linux endpoint. |
| Download the remote document | The desktop copy under `~/Downloads/Herdr/` and the original had identical SHA-256 values. | This run covered Download. Remote Open and remote Reveal have separate desktop steps. |
| Close the two test spaces | All 20 original terminals were still live. The original layouts and key bindings matched the backups. The new layout stayed active with no reported errors. | No restart or long-term recovery test. |

The downloaded test document and the remote original both hashed to `7d89c4f30840ee021e025d955b980e2d77325f29f5a2fdbd3c231459235368f9`. The three local fixtures, remote fixture and downloaded copy were removed after verification.

## Automated and release checks

- [Path tests](../tests/paths.test.js) covered literal-first parsing, punctuation, line suffixes, file URLs, backwards selection across a soft wrap, wide glyphs and action classification.
- [Filesystem tests](../tests/files.test.js) covered duplicate names, direct matches, missing files, symlinks and binary transfer through a simulated `hc` executable. The two suites had six passing tests.
- [View checks](../tests/check-views.sh) loaded the mod and exercised the menu, chooser and Markdown render states with Herdr's checker. An earlier checker startup timed out before connecting. Repeating the checks from a temporary directory succeeded. The installed directory also passed.
- The published ZIP was downloaded and compared byte for byte. Its SHA-256 was `2c17642c38bb75627996607ce0fdadbf6ffdfff73e2f9032f50f158a497ed480`.

## Open acceptance work

These results use the [original P0 brief](https://github.com/Kys75/herdr-file-actions/blob/189464a561c170d36844602080287fe867210ab0/docs/requirements.md). The [revised PRD](requirements.md) changes the click gestures and adds acceptance criteria for future builds. A passing parser test or screenshot of a menu verifies only part of a workflow.

| Area | Evidence still needed |
|---|---|
| Exact terminal right-click | Right-click a file to see file actions alone, then right-click blank space on the same screen to see the original controls. The preview leaves this menu alone. |
| Files panel | Exercise the same file menu from a row and repeat upload and download. The installed transfer panel retains its own menu. |
| Bare and wrapped paths | Test direct targeting of a plain filename, multiple hard-wrapped lines, duplicate-name choice and cancellation, and Chinese punctuation in active agent output. |
| Changing output | Refresh another row while the menu is open. Then replace the clicked target. Only the stale target should require a new click. Also exercise file replacement while the menu is open. |
| Desktop actions | Verify Copy Path, folder open and reveal, and opening unsupported preview types in their default applications. |
| Remote actions | Verify remote Open and Reveal, repeat downloads, handling of changed files, additional macOS and Linux endpoints, and an explicit remote folder workflow. |
| Compatibility | Cover actual Codex, Claude Code and Antigravity panes across the target machines. Check that actions preserve the active draft and process. Repeat the layout rollback test. |

For the original sequence, see [manual acceptance checks](../RECIPE.md#manual-acceptance-checks). Historical transfer tests of other tools have separate scope. In particular, a successful large rsync transfer does not establish support above this mod's 8 MiB limit.
