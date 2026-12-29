# Delivery goal for Herdr File Actions

**Outcome.** Deliver the complete macOS scope of [PRD revision 2](docs/requirements.md) as a usable community mod with a compatible desktop integration for precise gestures. A person can right-click the exact local or remote file, open it with the default Mac app, reveal or share a local copy, and compare updating previews without losing a draft or acting on a neighbor.

Read [AGENTS.md](AGENTS.md), then [TASKS.md](TASKS.md). This is the working brief for an agent continuing across turns. The current user request determines authorization. A repository file does not launch or control a goal on its own.

## What counts as complete

- Cover every **P0** and **Required** behavior in FA-001 through FA-030. Use the [AC-01 through AC-07 matrix](docs/verification.md#traceability-matrix) to decide applicability. The ID order is for lookup. Priority and dependencies determine execution order.
- Deliver exact file-only right-click menus, native blank-area controls, local-only hover feedback and direct Command-click Open in the enhanced configuration. Keep a documented stock-client mode. A selection shortcut, a list of nearby paths or the offline fixture cannot substitute for exact targeting.
- Implement all path cases A–L, file actions, source-aware remote handling, clipboard files, read-only viewers, the two panels and rollback. Verify real behavior on every applicable source and producer. A PR, patch, release tag, test count or successful loading check alone cannot close the goal.
- Stay within the [scope limits](docs/requirements.md#scope-limits-and-decisions-still-open). Try native image support and report the result. Preserve the distinction between preferred, optional and mandatory behavior. Windows desktop support remains later work. Avoid new rendering engines, full-history parsing, remote mounts and automatic write-back.
- Finish the [release checks](#release-checks). Record evidence, outstanding limitations and exact artifacts. Keep the goal open while any required implementation, verification or authorized delivery step remains.

## First run or recovery

Run from the repository root. These commands inspect the checkout and run tests without installing a mod.

~~~sh
git status --short --branch
git log -3 --oneline
node --version
node scripts/check-goal.mjs
node --test tests/*.test.js
~~~

Read the checkpoint. If the production parser still has the original failure, start **W1** immediately. For a resumed run, inspect the last diff, evidence and working tree and choose the next affected requirement. Do not reset the checkout to the handoff commit. Keep an unrelated dirty file untouched. Record any conflict that prevents the intended edit.

**First concrete change for W1.** Bring the relevant [seven fixture cases](prototypes/file-actions/path-regressions.js.in) into the ordinary test suite, run them against the current production parser and observe the failures. Compare the [candidate](prototypes/file-actions/parser.patch) with current source. Integrate the smallest correct change into `mods/file-actions/paths.js`, rerun the ordinary suite and add the remaining A–L coverage. Exercise file identity with competing real fixture files. The two historical commands below serve as controls only.

~~~sh
sh prototypes/file-actions/run-paths.sh baseline
sh prototypes/file-actions/run-paths.sh candidate
~~~

At handoff the first intentionally failed six of thirteen cases and the second passed thirteen. Run them separately. Both export the original commit. A passing candidate will say nothing about future edits in the working tree. If the pinned object is absent from a shallow clone, obtain the exact historical object before comparing. Continue current-source tests while that reference is unavailable.

## Work packages

Each row has a primary implementation scope. Shared requirements are checked again during integration. Work can advance in other packages while access, compilation or a user decision is pending.

| Work | Prerequisites and focus | Concrete output and exit check |
|---|---|---|
| W1 · Path correctness | Start now. FA-017–021, FA-027. | Repair the two wrong-sibling cases and punctuation parsing. Preserve explicit destinations, cell widths, hard and soft wraps and table boundaries. Implement bounded recursive search with verified roots, complete paths, newest-first choices, cancellation and stale-target rejection. Run the A–L corpus with exact expected targets and negative controls. |
| W2 · Pointer and source | Can start independently of W1. FA-001–006, FA-020. | Reproduce [H1–H5](docs/host-integration.md#prototype-checks), then implement a capability-checked production event and span validation in a separate host build. Exercise actual menu actions. Verify hover without I/O, an old selection on a blank click, program routing, stale URI changes and single dispatch. Connect the W1 recognizer. |
| W3 · Common actions | W1 for resolution. Use controlled adapters until W2 and W4 are ready. FA-007–009, FA-013–016, FA-027. | One action table and dispatcher for links, selections and panel rows. Implement direct Open, Finder reveal, distinct text and file clipboard types, source-bound folders and explicit permanent downloads. Test real local effects. Recheck remote cases after W4. |
| W4 · Remote copies | Start fixtures independently. FA-001–002, FA-014–016, FA-025–027. | Verify machine identity, freshness, separate cache and Downloads, copy leases, confirmation, progress, interruption and retry. Handle successful exit with truncated output. Verify bytes and unchanged source on real macOS and Linux endpoints. No automatic folder fetching. |
| W5 · Viewers | W1 and captured sources. FA-010–012, FA-022–024. | Implement one preview area per normal use, internal file tabs, explicit new splits and refresh with stale-result suppression. Validate independent closure, changing files, hidden views, retained scroll and an unsent draft. Evaluate native images within the PRD. |
| W6 · Panels | Integrate W3–W5. FA-007, FA-016, FA-028–029. | Add Conversation Files beside Files and Changes. Handle terminal reuse and uncertain identities. Integrate the known Files Transfer row target and remote navigation while retaining paste, drop, upload and download. Verify each panel and the original fallback layout. |
| W7 · Acceptance | Start at the first end-to-end slice. FA-001–030, especially FA-029–030. | Repeat AC-01–07 against the release candidate and all applicable environments. Fix failures, rerun affected rows, record evidence and check rollback. Compare the current product to the PRD line by line. |
| W8 · Delivery | Package after W7, verify the delivered build. | Follow the release checks below. Confirm the exact commit, artifacts and active version. Report any pending action truthfully. |

### Host implementation notes

Use the [desktop integration design](docs/host-integration.md), [architecture](docs/architecture.md) and [per-feature design](docs/technical-design.md). Inspect the target Herdr version before developing a patch. Prefer a supported native API if it resolves the same cases. The last offline experiment used [Herdr App 0.1.21](https://github.com/herdrdev/herdr-app/tree/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1), its pinned Ghostty submodule, Rust 1.96.1 and Zig 0.16.0. See [the exact controls](prototypes/file-actions/README.md#reproduce-the-host-experiment).

Keep production and experiment checkouts separate. The old test-only payload carries an intentionally limited sample, its JS labels are inert and its recheck channel uses synthetic state. Build the real mechanism around a short-lived source-bound hit and optional host capability. Validate actual effects and one fallback per event. Keep the patch separate from the mod, record its base commit and license notices and check application to a clean base. Upstream acceptance is outside the delivery dependency chain.

### Decisions the implementer can make

Use [the prototype decisions](docs/verification.md#prototype-decisions) to measure project traversal bounds, preview ownership, refresh cadence, cache lifetime, transfer threshold and reliable conversation identity. Document the evidence behind conservative, reversible defaults. The original 1 MiB preview and 8 MiB copy limits describe v0.1.0. The tested 4 MiB chunk size is an experiment. Do not silently turn any of these numbers into product policy. Escalate consequential changes in product scope, data access or compatibility to the user.

## Continuation loop

1. Pick an actionable gap from [TASKS.md](TASKS.md). Read its design and verification row. State the expected outcome and a failing case.
2. Implement, test and inspect observable results. On failure, narrow the cause and retry a different viable approach. Re-run earlier checks affected by the change.
3. Record a checkpoint after each coherent increment, before planned handoff and when progress becomes blocked. Keep the first actionable next step explicit. Preserve changes in scoped commits when authorized. Do not repeatedly publish checkpoint-only commits.
4. If one route is blocked, name the specific dependency, evidence and smallest intervention. Continue other authorized work. If no meaningful work can proceed, report the outstanding checks and follow the runtime's actual goal controls. Never declare completion to escape a build failure, limit, missing permission or missing test.
5. After compaction or restart, compare the checkpoint to Git and live state. Resume at the first unresolved dependency. A paused goal or exhausted service quota may need the user's intervention. Re-running a control, restating the plan or waiting without a reason does not advance the goal.

## Release checks

- Check `node scripts/check-goal.mjs --strict` and inspect each linked result. Check the source revision actually tested, any required enhanced client and the reason for each N/A. Revalidate evidence affected by later commits.
- Run the current production suite, Herdr view checks and relevant host tests. Use the real desktop matrix in [verification.md](docs/verification.md#live-runs). Retest the changed behavior on an isolated layout and rehearse rollback. No test should send a chat message.
- Update user-facing installation, compatibility, default gestures, rollback and release notes. Record the mod version, supported host base and patch version together. Package only intended runtime files, instructions and applicable licenses. Exclude fixtures, private data and build directories.
- Review the diff and repository state. Commit and push only authorized project changes. Publish the corresponding release within the user's scope, preserving prior tags. Read back the remote revision, download the artifact, verify its digest and contents, and smoke-test the packaged result. For an authorized rollout verify the loaded code, layout, active sessions and transfer controls. Keep unrelated personal configurations intact.
- Provide a concise outcome, evidence links, real device coverage, exact version and rollback path. A contribution to the upstream host or a public gallery submission is a separate external action requiring its own authorization.
