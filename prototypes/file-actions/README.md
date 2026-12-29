# Two offline experiments for Herdr File Actions

**2026-12-29 · macOS on Apple Silicon · [PRD revision 2](../../docs/requirements.md)**

**Decision.** Proceed with a narrow host integration prototype and keep filename resolution in the mod. A real Herdr test window distinguished the clicked filename from adjacent whitespace after a small addition to the menu payload. A separate parser candidate fixed both wrong-file examples in disposable directories. Neither change is installed in the daily client or included in v0.1.0.

## Results

| Experiment | Control | Candidate |
|---|---|---|
| Right-click `one.md    two.txt` with a prior selection | The original pane and terminal IDs led to the ordinary menu even on the first filename. The positive test failed at column 2, row 0 as expected. | The test-only payload let the menu recognize `one.md`, whitespace and `two.txt` respectively. |
| Pointer suite | Three existing upstream checks passed on the unmodified host source. | 30 selected Rust tests passed, comprising 29 upstream tests and one new isolated-window scenario. The new scenario also passed three consecutive reruns. |
| Path resolution | [v0.1.0](https://github.com/Kys75/herdr-file-actions/tree/c2c41ae5184f54b51ec186930e73af8118f5ce96) passed all six original tests and one of seven added cases. | The same 13 tests passed with the candidate patch. The mod and three injected view states also passed Herdr's checker. |

The pointer experiment hands three rows of **synthetic** cells, the logical hit column, wrap flags and any explicit OSC 8 URI and spans to a fixture derived from Herdr's menu. It uses the host's real right-button handler, Ghostty grid, JS runtime and GPUI test event dispatch. The custom menu displays two inert labels for hits. It uses the upstream menu items for other positions. No click launches an application, transfers a file or reads a user's terminal. The test uses a disposable app home and offline Core.

### Pointer evidence

The scenario asserts 31 menu results, including repeated positions. It observed 24 file hits and seven non-file results. The latter include the two cells of a full-width comma. Additional movement, recheck and mouse-capture assertions are separate from that count.

| Host probe | Observed | Open work |
|---|---|---|
| H1 | Columns 2, 8 and 11 respectively produced `one.md`, the original pane actions and `two.txt`. The fixture checked the clicked pane and terminal. | Exercise production menu actions in an installed build. |
| H2 | Hit both halves of a wide character, punctuation, paths with spaces, a table, an emoji prefix, both sides of a soft wrap, scrollback and the alternate screen. Repeated clicks after changing the simulated scale to 2× and resizing. | Verify a real screen, bidirectional text, padding variations, longer wraps and multiple layouts. |
| H3 | Six unmodified motion samples from the test window reached the same pure JS recognizer in a batch. It uses no file or remote lookup. | The probe does not draw the pointer or underline, measure live frame latency, count host I/O or test late hover replies. |
| H4 | While a popup was open, Enter accepted another row changing and a progress message beside the clicked link. It rejected both an unchanged OSC 8 label with a new URI and a changed label with the old URI. | The fixture supplies a second sample via test-only state. A production anchor must also verify the source, geometry and plain text spans. |
| H5 | Program-owned mouse tracking suppressed the menu. Shift-right-click returned it to Herdr. The stock-payload control showed the original items. | Test delayed handlers, missing mods, claim timeouts and duplicate open prevention in the production callback. |

This is a synchronous routing experiment. Its deliberately limited pattern recognizes the controlled fixtures. It uses an instrumented terminal menu and test state. Do not persist terminal rows in production. The proposed [pre-menu contract](../../docs/host-integration.md#proposed-contract) still needs implementation. The test cannot certify the unmodified Herdr App or the full File Actions menu.

### Path evidence

- A real space at the end of a wrapped row used to disappear. With both `实验数据 (1).pdf` and `实验数据(1).pdf` present, the preview read the wrong sibling. The candidate preserves printed spaces and omits trailing unwritten cells. It checks both selection directions.
- When both `设计 草稿.md` and `设计%20草稿.md` exist, a Markdown destination containing `%20` must reach the former. A literal path or a destination containing `%2520` must reach the latter.
- The candidate handles punctuation after a balanced link, percent-encoded CJK characters and destinations in angle brackets. The tests also exercise ambiguous links, malformed escapes and unsupported destinations.
- The candidate handles a bounded subset of inline Markdown. Nested or escaped labels, arbitrary hard line breaks, deep search, a full Markdown table grammar and remote file identity still need separate coverage. The pointer fixture and parser suite run separately.

## Reproduce the parser comparison

Use Node 22+, Git, tar and a checkout containing the v0.1.0 commit. From the root of this repository run each command separately.

~~~sh
sh prototypes/file-actions/run-paths.sh baseline
sh prototypes/file-actions/run-paths.sh candidate
~~~

The baseline intentionally exits nonzero with six failing cases. The candidate must exit zero. The script uses a fresh archive, the same [regression tests](path-regressions.js.in) and, for the candidate only, [parser.patch](parser.patch). It removes its own temporary directory on exit.

## Reproduce the host experiment

Use a disposable checkout of [Herdr App 0.1.21](https://github.com/herdrdev/herdr-app/tree/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1) with its pinned [Ghostty submodule](https://github.com/ghostty-org/ghostty/tree/291fd050b9e9c293c8adb6a140742649b7e42d3a) and the [upstream build prerequisites](https://github.com/herdrdev/herdr-app/blob/v0.1.21/README.md). Start in this repository, set `HOST` to the absolute path of that disposable checkout and verify it is clean before applying the test-only diff.

~~~sh
PATCH="$PWD/prototypes/file-actions/host.patch"
cd "${HOST:?Set HOST to a disposable Herdr App checkout}"
test "$(git rev-parse HEAD)" = 4e6c8b3b3a146925aeae9069d4c06d328c2c44a1
git apply --check "$PATCH" && git apply "$PATCH"
export HERDR_APP_HOME="$(mktemp -d)"
export HERDR_TEST_TMPDIR="$HERDR_APP_HOME"
cargo test --locked --bin herdr-app -- file_actions_isolated_clicks terminal_menu_ \
  terminal_link_scans_keep links_follow_wrapped_lines links_join_lines_a_program_broke \
  marked_links_open_their_uri terminal_rows_reads_the_current_view link_cache_never_applies \
  vt::tests::terminal_rows_ vt::tests::links_wrapped_out_of_view links::tests:: --test-threads=1
~~~

For the negative control use the same test binary and discard the additional payload. Expect the assertion for `one.md` to fail with `file: null`. Use the wrapper test below. The inner GPUI test intentionally skips its body outside the wrapper's isolated child.

~~~sh
FA_PROBE_STOCK_PAYLOAD=1 cargo test --locked --bin herdr-app -- \
  --exact window::tests::file_actions_isolated_clicks --test-threads=1 --nocapture
~~~

The validation machine used Rust 1.96.1, Zig 0.16.0, the macOS 26.5 SDK, Rust's bundled LLD 22.1.2 in Darwin mode and unoptimized dependency builds. This avoided a dynamic loader error for a compiler macro in the initial build. These are reproduction notes, not extra product dependencies. No desktop app, agent, server or machine configuration needs to change.

## Sources and license

[host.patch](host.patch) contains modifications for an offline test of the Apache-2.0 Herdr App sources, including context from `src/terminal.rs` and `src/window.rs`. It also introduces a test-only JS fixture. Changes by the Herdr File Actions contributors, 2026-12-29. Retain the [upstream license](../../docs/reference/herdr-app-0.1.21/LICENSE) and the [upstream notices](https://github.com/herdrdev/herdr-app/blob/v0.1.21/THIRD-PARTY-NOTICES). The parser candidate and regression tests follow the [project license](../../LICENSE).
