# File Actions delivery tracker

[Goal and work packages](GOAL.md#work-packages) · [Scope](docs/requirements.md) · [Automated and live expectations](docs/verification.md#traceability-matrix)

## Current checkpoint

**2026-12-31 · [Version 0.3.0](https://github.com/Kys75/herdr-file-actions/releases/tag/v0.3.0) deployed on both Macs. Revision 3 sign-off remains open.** The release is [b312aca](https://github.com/Kys75/herdr-file-actions/commit/b312aca7766785c774ed08909b16a9af4d99446f). [Release checks](docs/evidence/revision-3.md#release-and-activation) passed. Continue with normal rendered replies in case M.

| Current work | Build | Automated | Live | Evidence or next action |
|---|---|---|---|---|
| M · Agent instruction and visible paths | Ready | Pass | Partial | [Profile checks](docs/evidence/revision-3.md#profile-checks) and [six real agent inputs](docs/evidence/revision-3.md#agent-coverage-still-open). Verify normal replies on the remaining profiles. Remote Mac Antigravity requires sign-in. |
| N · Wrapped paths | Ready | Pass | Pass | [Four sources](docs/evidence/revision-3.md#terminal-and-panel-results) preserved the complete path and refused a missing join. |
| O · Selection at right-click | Ready | Pass | Pass | [Range tests](docs/evidence/revision-3.md#terminal-and-panel-results) covered two directions, an unfocused split, a stale selection and native gaps on the first display. The second display also passed both drag directions and actual right-click. |
| P · Ordinary filenames | Ready | Pass | Pass | [Filename checks](docs/evidence/revision-3.md#desktop-matrix) verified actual source paths and bytes. |
| Open and recovery | Ready | Pass | Pass | [Both display Macs](docs/evidence/revision-3.md#display-mac-transfers-and-recovery) distinguished their own handler availability. Failed launches retained safe actions. |
| Delivery | Ready | Pass | Pass | [Downloaded, matched, activated and verified](docs/evidence/revision-3.md#release-and-activation) on both Macs, including rollback rehearsals and original terminal identities. |

**Next check.** Observe a permitted normal reply on the current screen of remote Mac and compute Codex, both Mac Antigravity profiles, and local Mac and cloud Claude Code. Verify the rendered path and target independently. Recheck the local Claude Code context report, which listed the file at zero tokens. The remote Mac Antigravity login is still required. Only the remote Mac Claude Code interaction is waived while signed out. No automated submission or history lookup. The [coverage record](docs/evidence/revision-3.md#agent-coverage-still-open) distinguishes real replies from unsent input checks.

The tables below preserve the v0.2.0 baseline. The existing strict checker reads only those numbered tables.

## Released baseline

- **2026-12-30 · W1–W8 complete for the applicable revision 2 scope.** [Version 0.2.0](https://github.com/Kys75/herdr-file-actions/releases/tag/v0.2.0) is published from [d094698](https://github.com/Kys75/herdr-file-actions/commit/d0946989ab713ef9313d37e21c6ebee7c2476aca). Both archives and the checksum list were downloaded and verified. The installed enhanced application loaded `0.2.0/enhanced` with `main-file-actions-v2`. The [post-release record](docs/evidence/release-v0.2.0.md#release-readback-and-activation) covers installed gestures, rollback, preserved files, session continuity and a background automation limitation.
- **Verification** The [requirement review](docs/evidence/release-v0.2.0.md) and [live matrix](docs/evidence/live-matrix.md) cover all 30 requirements and seven groups. The strict tracker passed. The release passed 72 Node tests, nine stock view states and the host checks. After rebuilding the desktop to remove workspace paths, 84 physical target checks and 35 live producer checks passed again.
- **Applicability** Remote Mac Claude Code 2.1.337 failed startup with HTTP 403 and reported signed out. This one interactive combination was waived. The [scope decision](docs/evidence/live-matrix.md#producer-runs) and installation inventory identify the unavailable combinations. All seven available interactive combinations and all four shell sources were exercised.

## Requirements

These numbered rows record revision 2 as released. See the [active checklist](#current-checkpoint) for revision 3.

**Work** is the primary package. Other packages may supply dependencies. **Build** tracks the production implementation. **Auto** tracks production automated checks. **Live** covers the required real-world cases for that ID. Use `Open`, `Partial` or `Blocked` in any column, `Ready` for a finished build and `Pass` or `Fail` for test outcomes. The initial `Fail` is a known failure reproduced by the extra fixtures on the released parser.

Use a relative Markdown link in **Evidence** to a checked-in, sanitized result under `docs/evidence/` naming the ID. A single result file can support several rows. Keep the next action or the unresolved cause visible until each row is verified.

| Requirement | Work | Build | Auto | Live | Evidence | Result or remaining gap |
|---|---|---|---|---|---|---|
| [FA-001 Platforms and distribution](docs/technical-design.md#fa-001-platforms-and-distribution) | W2 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Independent archive, stock and enhanced installs, alias change and four source environments verified. |
| [FA-002 Bind the source once](docs/technical-design.md#fa-002-bind-the-source-once) | W2 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Captured origin survived focus changes and seven real interactive pickers. |
| [FA-003 Host capability boundary](docs/technical-design.md#fa-003-host-capability-boundary) | W2 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Stock and disabled handlers retained the native pane route. |
| [FA-004 Hover from display cells](docs/technical-design.md#fa-004-hover-from-display-cells) | W2 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Verified underline, OS cursor and isolated motion with no new client processes or cache files. |
| [FA-005 Direct Open](docs/technical-design.md#fa-005-direct-open) | W2 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Drag selection survived. Direct Open reached the selected document. |
| [FA-006 File-only context menu](docs/technical-design.md#fa-006-file-only-context-menu) | W2 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Exact file, old-selection gap and program-owned right-click checked. |
| [FA-007 Panel integration](docs/technical-design.md#fa-007-panel-integration) | W6 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Common menus, row invalidation, paste, drop and explicit folder transfers checked on all four sources. |
| [FA-008 Open](docs/technical-design.md#fa-008-open) | W3 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Default application showed the expected document marker. |
| [FA-009 Reveal in Finder](docs/technical-design.md#fa-009-reveal-in-finder) | W3 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Four archive selections matched source bytes without extraction. |
| [FA-010 Preview in Herdr](docs/technical-design.md#fa-010-preview-in-herdr) | W5 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Real local and remote content appeared in a dedicated preview. |
| [FA-011 Split Right](docs/technical-design.md#fa-011-split-right) | W5 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Right viewer preserved the source process and draft. |
| [FA-012 Split Down](docs/technical-design.md#fa-012-split-down) | W5 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Lower viewer closed independently of the right viewer. |
| [FA-013 Copy Path](docs/technical-design.md#fa-013-copy-path) | W3 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Source path pasted exactly into a native text view on every source. |
| [FA-014 Copy File](docs/technical-design.md#fa-014-copy-file) | W3 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | File URLs, Finder bytes and an unsent receiving draft verified. |
| [FA-015 Download](docs/technical-design.md#fa-015-download) | W4 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Numbered copies remained intact across collisions and cache expiry. |
| [FA-016 Folders](docs/technical-design.md#fa-016-folders) | W6 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Local Finder and three remote Files directories returned to their original locations. |
| [FA-017 Trust the origin and destination](docs/technical-design.md#fa-017-trust-the-origin-and-destination) | W1 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Explicit destinations won over captions and stale URIs were refused. |
| [FA-018 Search in the correct project](docs/technical-design.md#fa-018-search-in-the-correct-project) | W1 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Source home, nearest worktree, outside duplicate and incomplete traversal checked. |
| [FA-019 Disambiguation](docs/technical-design.md#fa-019-disambiguation) | W1 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Older duplicate, cancellation and ambiguous space variants verified on all four sources. |
| [FA-020 Changes during output](docs/technical-design.md#fa-020-changes-during-output) | W2 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | 20 live target and unrelated output changes verified. |
| [FA-021 Parsing and display cells](docs/technical-design.md#fa-021-parsing-and-display-cells) | W1 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | 84 A–L clicks on the repeated corpus plus hard-space, mention and ambiguous table cases. |
| [FA-022 Read-only renderers](docs/technical-design.md#fa-022-read-only-renderers) | W5 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Source-specific code, Markdown, text and two-color images verified. |
| [FA-023 Registry and nested tabs](docs/technical-design.md#fa-023-registry-and-nested-tabs) | W5 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Inner tabs reused their outer viewer. Explicit splits closed separately. |
| [FA-024 Refresh lifecycle](docs/technical-design.md#fa-024-refresh-lifecycle) | W5 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Dual refresh, atomic updates, scroll, hidden views, disconnect and recovery checked. |
| [FA-025 Local copies and freshness](docs/technical-design.md#fa-025-local-copies-and-freshness) | W4 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Same-size edits detected. No write-back or eviction of protected copies. |
| [FA-026 Bounded transfers and confirmation](docs/technical-design.md#fa-026-bounded-transfers-and-confirmation) | W4 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | 24 transport measurements and real consent, interruption, progress and retry. |
| [FA-027 Failures and recovery](docs/technical-design.md#fa-027-failures-and-recovery) | W1 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Safe feedback on missing, unreadable, blocked and unavailable targets. |
| [FA-028 Conversation Files](docs/technical-design.md#fa-028-conversation-files) | W6 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Verified terminal scope, discussion labels, search, type filter and row actions. |
| [FA-029 Installation, updates and coexistence](docs/technical-design.md#fa-029-installation-updates-and-coexistence) | W7 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Rollbacks and 31 test terminal identities checked. Stock backups matched. |
| [FA-030 Evidence for completion](docs/technical-design.md#fa-030-evidence-for-completion) | W7 | Ready | Pass | Pass | [results](docs/evidence/release-v0.2.0.md) | Reviewed four shell and seven interactive combinations with documented applicability. |

## Acceptance groups

Use the same test states and evidence format. Mark a group Pass only when every applicable scenario has passed on the delivery candidate. Use N/A with a reason only for an individual inapplicable combination inside its evidence. A missing machine, implementation or permission is an open dependency.

| Group | Status | Evidence | Scope |
|---|---|---|---|
| AC-01 | Pass | [results](docs/evidence/release-v0.2.0.md) | Gestures, exact targeting, hover and blank areas on stock and enhanced clients |
| AC-02 | Pass | [results](docs/evidence/release-v0.2.0.md) | Default opening, Finder and folder actions |
| AC-03 | Pass | [results](docs/evidence/release-v0.2.0.md) | Rendering, splits, reuse, drafts and refresh |
| AC-04 | Pass | [results](docs/evidence/release-v0.2.0.md) | Clipboard, caching, downloads, large transfers and failures |
| AC-05 | Pass | [results](docs/evidence/release-v0.2.0.md) | A–L, ambiguity, stale targets and safe failure |
| AC-06 | Pass | [results](docs/evidence/release-v0.2.0.md) | Panels, transfers, conversation isolation and rollback |
| AC-07 | Pass | [results](docs/evidence/release-v0.2.0.md) | Device, host and real agent matrix |

## Reading the check

A green result on this branch is compatible with every revision 3 item still being open. Review the [new evidence](docs/verification.md#evidence-for-this-release) separately.

- `node scripts/check-goal.mjs` validates the tracker structure, compares the IDs with the PRD and lists open work.
- `node scripts/check-goal.mjs --strict` also fails until all 30 rows have Ready, Pass, Pass and all seven groups have Pass with evidence links. Run it before release and review the linked records against the candidate.
- The checker cannot certify real actions, coverage, artifact delivery or permission. Complete the [release checks](GOAL.md#release-checks) separately. Always use the actual PRD and observed results to decide whether work remains.
