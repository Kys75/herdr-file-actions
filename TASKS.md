# File Actions delivery tracker

[Goal and work packages](GOAL.md#work-packages) · [Scope](docs/requirements.md) · [Automated and live expectations](docs/verification.md#traceability-matrix)

## Current checkpoint

- **2026-12-30 · W7 in progress** The [live matrix](docs/evidence/live-matrix.md) extends 49b2682. It records four real source environments, seven active interactive producers, 84 baseline pointer cases, 20 live target-change checks, 20 additional clicks and a real cloud disconnect with successful retry. The upgraded 0.2.0 archive passed 68 Node tests, eight stock view states and the host window suite.
- **Next** Repeat affected checks on the latest installed archive. Finish panel and owner-boundary checks. Reconcile all applicable evidence with the delivery candidate before tagging.
- **Blocked** The remote Mac Claude Code installation exited before its interactive session with HTTP 403 and reported signed out. A successful login and live test remain necessary. The separate client is installed for testing. Stock Herdr remains intact. No revision 2 public release yet.

## Requirements

**Work** is the primary package. Other packages may supply dependencies. **Build** tracks the production implementation. **Auto** tracks production automated checks. **Live** covers the required real-world cases for that ID. Use `Open`, `Partial` or `Blocked` in any column, `Ready` for a finished build and `Pass` or `Fail` for test outcomes. The initial `Fail` is a known failure reproduced by the extra fixtures on the released parser.

Use a relative Markdown link in **Evidence** to a checked-in, sanitized result under `docs/evidence/` naming the ID. A single result file can support several rows. Keep the next action or the unresolved cause visible until each row is verified.

| Requirement | Work | Build | Auto | Live | Evidence | Next or remaining gap |
|---|---|---|---|---|---|---|
| [FA-001 Platforms and distribution](docs/technical-design.md#fa-001-platforms-and-distribution) | W2 | Ready | Pass | Partial | [results](docs/evidence/candidate-desktop.md) | Complete package smoke tests and release readback. |
| [FA-002 Bind the source once](docs/technical-design.md#fa-002-bind-the-source-once) | W2 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Seven active producers passed. The installed, signed-out producer remains blocked. |
| [FA-003 Host capability boundary](docs/technical-design.md#fa-003-host-capability-boundary) | W2 | Ready | Pass | Partial | [results](docs/evidence/candidate-desktop.md) | Repeat disabled handler and post-publish checks. |
| [FA-004 Hover from display cells](docs/technical-design.md#fa-004-hover-from-display-cells) | W2 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Seven live producers showed the hand. Repeat after the last parser changes and cover the remaining producer. |
| [FA-005 Direct Open](docs/technical-design.md#fa-005-direct-open) | W2 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Verify the final candidate on the remaining applicable source and producer combinations. |
| [FA-006 File-only context menu](docs/technical-design.md#fa-006-file-only-context-menu) | W2 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Verify the final candidate on the remaining applicable source and producer combinations. |
| [FA-007 Panel integration](docs/technical-design.md#fa-007-panel-integration) | W6 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Recheck integrated panel generation, paste, upload and drop across the supported layouts. |
| [FA-008 Open](docs/technical-design.md#fa-008-open) | W3 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Verify the final candidate on the remaining applicable source and producer combinations. |
| [FA-009 Reveal in Finder](docs/technical-design.md#fa-009-reveal-in-finder) | W3 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Verify the final candidate on the remaining applicable source and producer combinations. |
| [FA-010 Preview in Herdr](docs/technical-design.md#fa-010-preview-in-herdr) | W5 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Verify the final candidate on the remaining applicable source and producer combinations. |
| [FA-011 Split Right](docs/technical-design.md#fa-011-split-right) | W5 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Verify the final candidate on the remaining applicable source and producer combinations. |
| [FA-012 Split Down](docs/technical-design.md#fa-012-split-down) | W5 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Verify the final candidate on the remaining applicable source and producer combinations. |
| [FA-013 Copy Path](docs/technical-design.md#fa-013-copy-path) | W3 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Verify the final candidate on the remaining applicable source and producer combinations. |
| [FA-014 Copy File](docs/technical-design.md#fa-014-copy-file) | W3 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Verify the final candidate on the remaining applicable source and producer combinations. |
| [FA-015 Download](docs/technical-design.md#fa-015-download) | W4 | Ready | Pass | Partial | [results](docs/evidence/panels-and-producers.md) | Check cache aging and persistence on the release candidate. |
| [FA-016 Folders](docs/technical-design.md#fa-016-folders) | W6 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Remote navigation and return passed on all sources. Repeat with an unfocused terminal. |
| [FA-017 Trust the origin and destination](docs/technical-design.md#fa-017-trust-the-origin-and-destination) | W1 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Retest modified selection and pointer paths on the exact final archive. |
| [FA-018 Search in the correct project](docs/technical-design.md#fa-018-search-in-the-correct-project) | W1 | Ready | Pass | Partial | [results](docs/evidence/transfer-checks.md) | Check incomplete search from a real menu and all applicable agents. |
| [FA-019 Disambiguation](docs/technical-design.md#fa-019-disambiguation) | W1 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Verify choosing the older file on the remaining endpoints. |
| [FA-020 Changes during output](docs/technical-design.md#fa-020-changes-during-output) | W2 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | All 20 dynamic cases passed. Recheck the selection and pointer cases after later edits. |
| [FA-021 Parsing and display cells](docs/technical-design.md#fa-021-parsing-and-display-cells) | W1 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Repeat the full 84-click set on C. The 20 additional cases passed. |
| [FA-022 Read-only renderers](docs/technical-design.md#fa-022-read-only-renderers) | W5 | Ready | Pass | Partial | [results](docs/evidence/preview-checks.md) | Verify large text, images and external fallback on the final build. |
| [FA-023 Registry and nested tabs](docs/technical-design.md#fa-023-registry-and-nested-tabs) | W5 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Repeat nested reuse and direct focus on C and verify independent closure. |
| [FA-024 Refresh lifecycle](docs/technical-design.md#fa-024-refresh-lifecycle) | W5 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Dual refresh, hidden viewers and disconnect recovery passed. Retest the final archive. |
| [FA-025 Local copies and freshness](docs/technical-design.md#fa-025-local-copies-and-freshness) | W4 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | The three real cache mutation tests passed. Confirm protected external copies survive cleanup. |
| [FA-026 Bounded transfers and confirmation](docs/technical-design.md#fa-026-bounded-transfers-and-confirmation) | W4 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Real disconnect, reapproval and retry passed. Complete the final transport audit. |
| [FA-027 Failures and recovery](docs/technical-design.md#fa-027-failures-and-recovery) | W1 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Review blocked, unreadable, missing and interrupted paths for every applicable environment. |
| [FA-028 Conversation Files](docs/technical-design.md#fa-028-conversation-files) | W6 | Partial | Pass | Partial | [results](docs/evidence/live-matrix.md) | Complete terminal reuse and panel integration checks. Temporary scope applies without a stable conversation ID. |
| [FA-029 Installation, updates and coexistence](docs/technical-design.md#fa-029-installation-updates-and-coexistence) | W7 | Ready | Pass | Partial | [results](docs/evidence/live-matrix.md) | Stock restore and enhanced upgrade passed. Verify the final installed artifacts and original identities. |
| [FA-030 Evidence for completion](docs/technical-design.md#fa-030-evidence-for-completion) | W7 | Partial | Partial | Blocked | [results](docs/evidence/live-matrix.md) | One installed agent is unavailable. Audit remaining evidence and release readback. |

## Acceptance groups

Use the same test states and evidence format. Mark a group Pass only when every applicable scenario has passed on the delivery candidate. Use N/A with a reason only for an individual inapplicable combination inside its evidence. A missing machine, implementation or permission is an open dependency.

| Group | Status | Evidence | Scope |
|---|---|---|---|
| AC-01 | Partial | [results](docs/evidence/live-matrix.md) | Gestures, exact targeting, hover and blank areas on stock and enhanced clients |
| AC-02 | Partial | [results](docs/evidence/live-matrix.md) | Default opening, Finder and folder actions |
| AC-03 | Partial | [results](docs/evidence/live-matrix.md) | Rendering, splits, reuse, drafts and refresh |
| AC-04 | Partial | [results](docs/evidence/live-matrix.md) | Clipboard, caching, downloads, large transfers and failures |
| AC-05 | Partial | [results](docs/evidence/live-matrix.md) | A–L, ambiguity, stale targets and safe failure |
| AC-06 | Partial | [results](docs/evidence/live-matrix.md) | Panels, transfers, conversation isolation and rollback |
| AC-07 | Blocked | [results](docs/evidence/live-matrix.md) | Device, host and real agent matrix |

## Reading the check

- `node scripts/check-goal.mjs` validates the tracker structure, compares the IDs with the PRD and lists open work.
- `node scripts/check-goal.mjs --strict` also fails until all 30 rows have Ready, Pass, Pass and all seven groups have Pass with evidence links. Run it before release and review the linked records against the candidate.
- The checker cannot certify real actions, coverage, artifact delivery or permission. Complete the [release checks](GOAL.md#release-checks) separately. Always use the actual PRD and observed results to decide whether work remains.
