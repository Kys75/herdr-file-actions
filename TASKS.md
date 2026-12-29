# File Actions delivery tracker

[Goal and work packages](GOAL.md#work-packages) · [Scope](docs/requirements.md) · [Automated and live expectations](docs/verification.md#traceability-matrix)

## Current checkpoint

- **Last reviewed** 2026-12-29. Handoff starts from [the isolated experiments](https://github.com/Kys75/herdr-file-actions/commit/2ebc3f93844f3d728b471d6dce717d23a14a56e1). Keep later progress when resuming.
- **Production baseline** v0.1.0 developer preview. [Partial live coverage](docs/acceptance-v0.1.0.md) and [prototype evidence](prototypes/file-actions/README.md) are historical. The active mod still has the known parser failures and the old Command-click menu.
- **First open work** W1, FA-021. Add the [new cases](prototypes/file-actions/path-regressions.js.in) to the real suite. Run them on the working tree. Fix the failures before extending search and duplicate selection. W2 can advance independently.
- **Open constraints** Full host and device verification remains outstanding. Reconfirm access and toolchain facts on the current machine. There is no known blocker to the first parser fix.
- **Delivery** No revision 2 release yet. Complete [W8](GOAL.md#release-checks) after the evidence audit. Record the final tested source, commit, tag, asset digest, installed target and rollback result here.

At each handoff replace the checkpoint with the actual revision, changes, evidence, remaining work, blockers and next command. Update affected rows below. If a later change invalidates an earlier pass, reopen that row and rerun the test.

## Requirements

**Work** is the primary package. Other packages may supply dependencies. **Build** tracks the production implementation. **Auto** tracks production automated checks. **Live** covers the required real-world cases for that ID. Use `Open`, `Partial` or `Blocked` in any column, `Ready` for a finished build and `Pass` or `Fail` for test outcomes. The initial `Fail` is a known failure reproduced by the extra fixtures on the released parser.

Use a relative Markdown link in **Evidence** to a checked-in, sanitized result under `docs/evidence/` naming the ID. A single result file can support several rows. Keep the next action or the unresolved cause visible until each row is verified.

| Requirement | Work | Build | Auto | Live | Evidence | Next or remaining gap |
|---|---|---|---|---|---|---|
| [FA-001 Platforms and distribution](docs/technical-design.md#fa-001-platforms-and-distribution) | W2 | Partial | Open | Partial | — | Confirm discovery, aliases and packaging with clean stock and enhanced installs. |
| [FA-002 Bind the source once](docs/technical-design.md#fa-002-bind-the-source-once) | W2 | Partial | Open | Partial | — | Recheck identity during focus, cwd and connection changes. |
| [FA-003 Host capability boundary](docs/technical-design.md#fa-003-host-capability-boundary) | W2 | Open | Open | Open | — | Turn the offline result into an optional versioned host contract. |
| [FA-004 Hover from display cells](docs/technical-design.md#fa-004-hover-from-display-cells) | W2 | Open | Open | Open | — | Draw real spans and cursor. Measure latency, stale responses and I/O. |
| [FA-005 Direct Open](docs/technical-design.md#fa-005-direct-open) | W2 | Partial | Open | Open | — | Switch Command-click from menu to direct Open. Preserve ordinary mouse behavior. |
| [FA-006 File-only context menu](docs/technical-design.md#fa-006-file-only-context-menu) | W2 | Open | Open | Open | — | Resolve the clicked position. Test fallback, late results and both menu types. |
| [FA-007 Panel integration](docs/technical-design.md#fa-007-panel-integration) | W6 | Open | Open | Open | — | Integrate Files rows and Conversation Files without losing panel transfers. |
| [FA-008 Open](docs/technical-design.md#fa-008-open) | W3 | Partial | Partial | Partial | — | Check default applications, unsafe launches and verified remote copies. |
| [FA-009 Reveal in Finder](docs/technical-design.md#fa-009-reveal-in-finder) | W3 | Partial | Open | Partial | — | Confirm exact selection on local and remote sources, including archives. |
| [FA-010 Preview in Herdr](docs/technical-design.md#fa-010-preview-in-herdr) | W5 | Partial | Partial | Partial | — | Create and verify the first dedicated preview tab in the source space. |
| [FA-011 Split Right](docs/technical-design.md#fa-011-split-right) | W5 | Partial | Open | Partial | — | Right split with a live draft and a different pane focused. |
| [FA-012 Split Down](docs/technical-design.md#fa-012-split-down) | W5 | Partial | Open | Partial | — | Down split, independent close and preservation of running work. |
| [FA-013 Copy Path](docs/technical-design.md#fa-013-copy-path) | W3 | Partial | Open | Open | — | Verify absolute source text before and after remote retrieval. |
| [FA-014 Copy File](docs/technical-design.md#fa-014-copy-file) | W3 | Open | Open | Open | — | Implement real file clipboard writes and protect the copy through paste. |
| [FA-015 Download](docs/technical-design.md#fa-015-download) | W4 | Partial | Partial | Partial | — | Check explicit permanent downloads, collisions and cache eviction. |
| [FA-016 Folders](docs/technical-design.md#fa-016-folders) | W6 | Partial | Partial | Open | — | Keep local folder actions. Navigate to remote directories in Files. |
| [FA-017 Trust the origin and destination](docs/technical-design.md#fa-017-trust-the-origin-and-destination) | W1 | Partial | Partial | Partial | — | Prefer true link destinations. Verify captions, broken links and ambiguous text. |
| [FA-018 Search in the correct project](docs/technical-design.md#fa-018-search-in-the-correct-project) | W1 | Partial | Partial | Open | — | Replace one-level lookup with bounded project search and incomplete-result handling. |
| [FA-019 Disambiguation](docs/technical-design.md#fa-019-disambiguation) | W1 | Partial | Partial | Open | — | Add source and modification time. Verify ordering, full paths and cancellation. |
| [FA-020 Changes during output](docs/technical-design.md#fa-020-changes-during-output) | W2 | Partial | Open | Open | — | Combine host anchors and file identity before actions. Recheck replaced files. |
| [FA-021 Parsing and display cells](docs/technical-design.md#fa-021-parsing-and-display-cells) | W1 | Partial | Fail | Open | — | First fix the wrong sibling, encoded destinations and trailing punctuation. Cover all A–L. |
| [FA-022 Read-only renderers](docs/technical-design.md#fa-022-read-only-renderers) | W5 | Partial | Partial | Partial | — | Exercise text, Markdown, external fallback and preferred native images. |
| [FA-023 Registry and nested tabs](docs/technical-design.md#fa-023-registry-and-nested-tabs) | W5 | Open | Open | Open | — | Implement viewer ownership, nested tabs, reuse and explicit split semantics. |
| [FA-024 Refresh lifecycle](docs/technical-design.md#fa-024-refresh-lifecycle) | W5 | Open | Open | Open | — | Test rapid saves, atomic replacement, hidden viewers and reconnect. |
| [FA-025 Local copies and freshness](docs/technical-design.md#fa-025-local-copies-and-freshness) | W4 | Partial | Partial | Partial | — | Separate cache, clipboard leases and Downloads. Prove source freshness. |
| [FA-026 Bounded transfers and confirmation](docs/technical-design.md#fa-026-bounded-transfers-and-confirmation) | W4 | Open | Open | Open | — | Measure a threshold. Test large reads, confirmation, progress, refusal and retry. |
| [FA-027 Failures and recovery](docs/technical-design.md#fa-027-failures-and-recovery) | W1 | Partial | Partial | Open | — | Check stale targets, unsafe data, partial failures and actionable recovery. |
| [FA-028 Conversation Files](docs/technical-design.md#fa-028-conversation-files) | W6 | Open | Open | Open | — | Scope the third panel, deduplicate and test context switches. |
| [FA-029 Installation, updates and coexistence](docs/technical-design.md#fa-029-installation-updates-and-coexistence) | W7 | Partial | Open | Partial | — | Rehearse upgrades, fallback and rollback with user sessions preserved. |
| [FA-030 Evidence for completion](docs/technical-design.md#fa-030-evidence-for-completion) | W7 | Partial | Open | Open | — | Audit all release-candidate combinations, failures, gaps and evidence. |

## Acceptance groups

Use the same test states and evidence format. Mark a group Pass only when every applicable scenario has passed on the delivery candidate. Use N/A with a reason only for an individual inapplicable combination inside its evidence. A missing machine, implementation or permission is an open dependency.

| Group | Status | Evidence | Scope |
|---|---|---|---|
| AC-01 | Open | — | Gestures, exact targeting, hover and blank areas on stock and enhanced clients |
| AC-02 | Partial | — | Default opening, Finder and folder actions |
| AC-03 | Partial | — | Rendering, splits, reuse, drafts and refresh |
| AC-04 | Partial | — | Clipboard, caching, downloads, large transfers and failures |
| AC-05 | Fail | — | A–L, ambiguity, stale targets and safe failure |
| AC-06 | Partial | — | Panels, transfers, conversation isolation and rollback |
| AC-07 | Open | — | Device, host and real agent matrix |

## Reading the check

- `node scripts/check-goal.mjs` validates the tracker structure, compares the IDs with the PRD and lists open work.
- `node scripts/check-goal.mjs --strict` also fails until all 30 rows have Ready, Pass, Pass and all seven groups have Pass with evidence links. Run it before release and review the linked records against the candidate.
- The checker cannot certify real actions, coverage, artifact delivery or permission. Complete the [release checks](GOAL.md#release-checks) separately. Always use the actual PRD and observed results to decide whether work remains.
