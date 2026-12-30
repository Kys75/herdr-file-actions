# Optional desktop integration v1

The [patch](herdr-app-0.1.21.patch) applies only to [Herdr App 0.1.21, 4e6c8b3](https://github.com/herdrdev/herdr-app/tree/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1). It reuses the host's pinned QuickJS binding and Ghostty at `291fd050b9e9c293c8adb6a140742649b7e42d3a`. The stock client still loads the mod and keeps its original pane menu. The [design](../docs/host-integration.md) explains why the public menu cannot distinguish file and blank hits.

Use a separate checkout of that revision and the upstream prerequisites (including Zig 0.16.0). Never run the enhanced binary against an existing desktop just to test a patch. Use a dedicated app home and a separate Core session. The example assumes an absolute `HOST` path to a disposable, clean source checkout. Run it from the File Actions project.

~~~sh
test "$(git -C "$HOST" rev-parse HEAD)" = 4e6c8b3b3a146925aeae9069d4c06d328c2c44a1
git -C "$HOST" submodule update --init --depth 1 vendor/ghostty
git -C "$HOST" apply --check "$PWD/host/herdr-app-0.1.21.patch"
git -C "$HOST" apply "$PWD/host/herdr-app-0.1.21.patch"
git -C "$HOST" add -N src/terminal/pointer.rs
node scripts/check-host.mjs "$HOST"
(cd "$HOST" && cargo test --locked --test api_lock && cargo build --locked --release --bin herdr-app)
~~~

The test runner temporarily inserts a GPUI test into that checkout. It restores both source files after the process exits. The production patch contains no fixture, offline injection or test channel.

## Selection extension in 0.3.0

Protocol v1 keeps the same opt-in and adds an optional `selection` on context hits. Inclusive endpoints use the sample's row numbers. The view normalizes backward ranges and withholds clipped samples. A conflict flag identifies overlap with a marked destination elsewhere in the range. A handler returning `selected: true` binds its anchor to both endpoints, the selection's cell content, display widths and wrap flags. A changed selection fails validation even if the original clicked token is unchanged. Command-click and hover do not use this field. Older handlers ignore it. On the 0.2.0 host use the selection command for this behavior.

## Event boundary

An active link handler opts in with `"terminal_pointer": 1` and a self-contained `pointer.js`. The host loads the first compatible handler when the layout or mod changes. Its synchronous `recognize` export receives a bounded, versioned sample. Each row contains graphemes and display widths. Row and column numbers are local to the sample, starting at zero. The last column of each returned span is exclusive. A linked cell also carries its original destination and spans. The isolated VM has no process, host, file or network APIs. No script runs during paint. Moving inside an existing span reuses it until output or geometry changes.

Return null to decline. A claim needs a nonempty raw target and valid spans covering the point. The host rejects partial wide glyphs, missing rows, out-of-range spans, mismatched URIs, exceptions and late results. The execution deadlines are 8 ms for hover and 32 ms for clicks. A decline retains the normal route. A claim delivers the source, link and `pointer` metadata to the mod's popup at the click position. The phase is `command` or `context`. The mod owns the action from then on.

The popup must check `pointerAnchor(pointer.anchor)` before use. A new random token belongs to each claim and is delivered only to the popup. Its ordinary overlay ID cannot validate a hit. Rechecking uses the originating terminal view and script identity across asynchronous calls. The host compares geometry, source directory, labels, original URI, spans and recognition result anew. A redraw outside the target can pass. A replaced view, new claim in that pane, close, disconnect, reattachment or five-minute expiry invalidates the old request. No terminal row is saved to layout props.

### Explicit visible destinations

The optional `terminalVisibleLinks(terminal)` reader exposes bounded OSC 8 runs and the visible row range for an on-screen view. The panel reads those rows with the existing `terminalRows` call in the same synchronous turn. It discards any plain candidate that intersects an explicit link, including a filename behind a web URL. This operation never looks through conversation history.

## Attribution

Changes to Herdr App by the Herdr File Actions contributors, 2026. The patch includes context from Apache-2.0 licensed Herdr App and is distributed under [that license](../docs/reference/herdr-app-0.1.21/LICENSE). Retain the original license and [third-party notices](https://github.com/herdrdev/herdr-app/blob/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1/THIRD-PARTY-NOTICES) with any redistributed build. This is an independent integration. No change to Herdr Core is required.

## Packaging

For a separate Apple Silicon app with its own home and the existing Core, run `sh scripts/package-client.sh "$HOST" "$OUTPUT"` from the File Actions source root. Use an absolute, fresh output directory. The script checks the host diff, builds the release, remaps the builder's home, checkout and Cargo target paths, signs the app ad hoc and [scans the signed bundle](../scripts/check-client-paths.mjs) for local path remnants. The executable in `Contents/MacOS/FileActions` is the launcher and CLI entry point. It keeps an explicit `HERDR_APP_HOME` for isolated validation. Otherwise it selects `~/.config/herdr-file-actions`. Do not replace the stock CLI link.

Use `node scripts/package-mod.mjs "$OUTPUT"` for the independent mod archive. The archive includes its source, installer, panel builder, notices, README, manual recipe and checksum list. No terminal fixture, app configuration, API declaration generated on a developer's machine or user-specific layout is packaged.
