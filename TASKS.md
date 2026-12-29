# File Actions delivery tracker

[Goal and work packages](GOAL.md#work-packages) · [Scope](docs/requirements.md) · [Automated and live expectations](docs/verification.md#traceability-matrix)

## Current checkpoint

- **2026-12-29 · W6 and early W7** The two panel adapters, Conversation Files and bounded visible OSC 8 reader follow 149b6fa. [55 Node tests, eight stock views, 30 host checks, two API checks and initial device observations](docs/evidence/panels-and-producers.md) are recorded. Seven interactive agents produced actual file picker rows. The literal directory column required an additional parser correction.
- **Next · W7** Complete affected gesture and transfer scenarios in the installed candidate, including hover timing, real interruption and retry, drop, conversation boundaries and preserved drafts. Verify the separately installed application, original layout and fallback. Re-audit every row.
- **Blocked** One installed remote Mac producer could not start its interactive UI. All remaining device combinations and packaging can proceed. W8 is open. No revision 2 release has been published.

## Requirements

**Work** is the primary package. Other packages may supply dependencies. **Build** tracks the production implementation. **Auto** tracks production automated checks. **Live** covers the required real-world cases for that ID. Use `Open`, `Partial` or `Blocked` in any column, `Ready` for a finished build and `Pass` or `Fail` for test outcomes. The initial `Fail` is a known failure reproduced by the extra fixtures on the released parser.

Use a relative Markdown link in **Evidence** to a checked-in, sanitized result under `docs/evidence/` naming the ID. A single result file can support several rows. Keep the next action or the unresolved cause visible until each row is verified.

| Requirement | Work | Build | Auto | Live | Evidence | Next or remaining gap |
|---|---|---|---|---|---|---|
| [FA-001 Platforms and distribution](docs/technical-design.md#fa-001-platforms-and-distribution) | W2 | Partial | Pass | Partial | [results](docs/evidence/panels-and-producers.md) | Package and verify stock and enhanced installs against the final artifact. |
| [FA-002 Bind the source once](docs/technical-design.md#fa-002-bind-the-source-once) | W2 | Ready | Pass | Partial | [results](docs/evidence/panels-and-producers.md) | Retest alternate routes and the blocked producer. |
| [FA-003 Host capability boundary](docs/technical-design.md#fa-003-host-capability-boundary) | W2 | Ready | Pass | Partial | [results](docs/evidence/desktop-integration.md) | Repeat disabled and stock handler checks on packaged builds. |
| [FA-004 Hover from display cells](docs/technical-design.md#fa-004-hover-from-display-cells) | W2 | Ready | Partial | Partial | [results](docs/evidence/desktop-integration.md) | Measure hover under output on the actual desktop and check for I/O. |
| [FA-005 Direct Open](docs/technical-design.md#fa-005-direct-open) | W2 | Ready | Pass | Partial | [results](docs/evidence/desktop-integration.md) | Repeat Command-click and selection on remote producers. |
| [FA-006 File-only context menu](docs/technical-design.md#fa-006-file-only-context-menu) | W2 | Ready | Pass | Partial | [results](docs/evidence/desktop-integration.md) | Check machine-specific cases, program capture and late results on screen. |
| [FA-007 Panel integration](docs/technical-design.md#fa-007-panel-integration) | W6 | Ready | Pass | Partial | [results](docs/evidence/panels-and-producers.md) | Verify actual drop, folder transfers and rollback in the packaged build. |
| [FA-008 Open](docs/technical-design.md#fa-008-open) | W3 | Ready | Pass | Partial | [results](docs/evidence/desktop-integration.md) | Repeat remote opening, safety failures and associations. |
| [FA-009 Reveal in Finder](docs/technical-design.md#fa-009-reveal-in-finder) | W3 | Ready | Pass | Partial | [results](docs/evidence/desktop-integration.md) | Check remote copies and folder selection in Finder. |
| [FA-010 Preview in Herdr](docs/technical-design.md#fa-010-preview-in-herdr) | W5 | Ready | Pass | Partial | [results](docs/evidence/preview-checks.md) | Repeat first-load checks on the packaged candidate. |
| [FA-011 Split Right](docs/technical-design.md#fa-011-split-right) | W5 | Ready | Pass | Partial | [results](docs/evidence/preview-checks.md) | Repeat on remote producers with live agent input. |
| [FA-012 Split Down](docs/technical-design.md#fa-012-split-down) | W5 | Ready | Pass | Partial | [results](docs/evidence/preview-checks.md) | Repeat independent closure on the agent matrix. |
| [FA-013 Copy Path](docs/technical-design.md#fa-013-copy-path) | W3 | Ready | Pass | Partial | [results](docs/evidence/panels-and-producers.md) | Recheck the copied source path after downloads and in the release candidate. |
| [FA-014 Copy File](docs/technical-design.md#fa-014-copy-file) | W3 | Ready | Pass | Partial | [results](docs/evidence/panels-and-producers.md) | Repeat Finder pastes on all sources and check lease cleanup. |
| [FA-015 Download](docs/technical-design.md#fa-015-download) | W4 | Ready | Pass | Partial | [results](docs/evidence/panels-and-producers.md) | Check cache aging and persistence on the release candidate. |
| [FA-016 Folders](docs/technical-design.md#fa-016-folders) | W6 | Ready | Pass | Partial | [results](docs/evidence/panels-and-producers.md) | Check return navigation, local folder reveal and every source. |
| [FA-017 Trust the origin and destination](docs/technical-design.md#fa-017-trust-the-origin-and-destination) | W1 | Ready | Pass | Partial | [results](docs/evidence/desktop-integration.md) | Run OSC 8 and negative cases in real agents. |
| [FA-018 Search in the correct project](docs/technical-design.md#fa-018-search-in-the-correct-project) | W1 | Ready | Pass | Partial | [results](docs/evidence/transfer-checks.md) | Check incomplete search from a real menu and all applicable agents. |
| [FA-019 Disambiguation](docs/technical-design.md#fa-019-disambiguation) | W1 | Ready | Pass | Partial | [results](docs/evidence/desktop-integration.md) | Repeat cancellation and row replacement on real endpoints. |
| [FA-020 Changes during output](docs/technical-design.md#fa-020-changes-during-output) | W2 | Ready | Pass | Partial | [results](docs/evidence/desktop-integration.md) | Exercise actual live redraws, replacement and disconnect. |
| [FA-021 Parsing and display cells](docs/technical-design.md#fa-021-parsing-and-display-cells) | W1 | Ready | Pass | Partial | [results](docs/evidence/panels-and-producers.md) | Repeat actual pointer A–L and the producer matrix after the picker fix. |
| [FA-022 Read-only renderers](docs/technical-design.md#fa-022-read-only-renderers) | W5 | Ready | Pass | Partial | [results](docs/evidence/preview-checks.md) | Verify large text, images and external fallback on the final build. |
| [FA-023 Registry and nested tabs](docs/technical-design.md#fa-023-registry-and-nested-tabs) | W5 | Ready | Pass | Partial | [results](docs/evidence/preview-checks.md) | Test late creation, terminal reuse and reload in the candidate. |
| [FA-024 Refresh lifecycle](docs/technical-design.md#fa-024-refresh-lifecycle) | W5 | Partial | Pass | Partial | [results](docs/evidence/preview-checks.md) | Verify reconnection and failure recovery on every source. |
| [FA-025 Local copies and freshness](docs/technical-design.md#fa-025-local-copies-and-freshness) | W4 | Partial | Pass | Partial | [results](docs/evidence/transfer-checks.md) | Verify real clipboard retention, reopen, cleanup and reconnect. |
| [FA-026 Bounded transfers and confirmation](docs/technical-design.md#fa-026-bounded-transfers-and-confirmation) | W4 | Partial | Pass | Partial | [results](docs/evidence/transfer-checks.md) | Test on-screen confirmation, interrupt, retry and cleanup. |
| [FA-027 Failures and recovery](docs/technical-design.md#fa-027-failures-and-recovery) | W1 | Partial | Partial | Partial | [results](docs/evidence/desktop-integration.md) | Complete failure recovery and safe UI feedback. |
| [FA-028 Conversation Files](docs/technical-design.md#fa-028-conversation-files) | W6 | Partial | Pass | Partial | [results](docs/evidence/panels-and-producers.md) | Recheck switch, search, identity fallback and network recovery on the final build. |
| [FA-029 Installation, updates and coexistence](docs/technical-design.md#fa-029-installation-updates-and-coexistence) | W7 | Partial | Partial | Partial | [results](docs/evidence/panels-and-producers.md) | Rehearse upgrade, rollback and session checks on the packaged build. |
| [FA-030 Evidence for completion](docs/technical-design.md#fa-030-evidence-for-completion) | W7 | Partial | Partial | Blocked | [results](docs/evidence/panels-and-producers.md) | Complete the candidate matrix. One installed agent cannot start. |

## Acceptance groups

Use the same test states and evidence format. Mark a group Pass only when every applicable scenario has passed on the delivery candidate. Use N/A with a reason only for an individual inapplicable combination inside its evidence. A missing machine, implementation or permission is an open dependency.

| Group | Status | Evidence | Scope |
|---|---|---|---|
| AC-01 | Partial | [results](docs/evidence/desktop-integration.md) | Gestures, exact targeting, hover and blank areas on stock and enhanced clients |
| AC-02 | Partial | [results](docs/evidence/desktop-integration.md) | Default opening, Finder and folder actions |
| AC-03 | Partial | [results](docs/evidence/preview-checks.md) | Rendering, splits, reuse, drafts and refresh |
| AC-04 | Partial | [results](docs/evidence/panels-and-producers.md) | Clipboard, caching, downloads, large transfers and failures |
| AC-05 | Partial | [results](docs/evidence/desktop-integration.md) | A–L, ambiguity, stale targets and safe failure |
| AC-06 | Partial | [results](docs/evidence/panels-and-producers.md) | Panels, transfers, conversation isolation and rollback |
| AC-07 | Blocked | [results](docs/evidence/panels-and-producers.md) | Device, host and real agent matrix |

## Reading the check

- `node scripts/check-goal.mjs` validates the tracker structure, compares the IDs with the PRD and lists open work.
- `node scripts/check-goal.mjs --strict` also fails until all 30 rows have Ready, Pass, Pass and all seven groups have Pass with evidence links. Run it before release and review the linked records against the candidate.
- The checker cannot certify real actions, coverage, artifact delivery or permission. Complete the [release checks](GOAL.md#release-checks) separately. Always use the actual PRD and observed results to decide whether work remains.
