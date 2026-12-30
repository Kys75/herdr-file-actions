# Delivery goal for Herdr File Actions

**Next release · PRD revision 3.** A user receiving an ordinary file in a new terminal reply should be able to act on the exact visible path, including after wrapping. Selecting the complete path and right-clicking within it is the fallback. When the display Mac cannot open a file, the user should understand why and retain access to the verified copy.

Read [AGENTS.md](AGENTS.md), [the current checkpoint](TASKS.md#current-checkpoint), [the PRD](docs/requirements.md#current-release-scope) and [the new acceptance checks](docs/verification.md#revision-3-acceptance). The current user's request determines authorization. This document describes work and cannot authorize profile changes, remote access or publication.

## Starting point

Start from current main and preserve unrelated work. The [v0.2.0 delivery record](docs/evidence/release-v0.2.0.md) and [revision 2 work packages](https://github.com/Kys75/herdr-file-actions/blob/82631fd/GOAL.md#work-packages) cover the shipped baseline. The older W1 parser migration is complete. Keep its fixtures as controls.

~~~sh
git status --short --branch
git log -3 --oneline
node --version
node scripts/check-goal.mjs
node --test tests/*.test.js
~~~

**First development step.** In an isolated fixture, add a multi-directory hard break and a valid suffix file with different content. Exercise hits on both fragments and right-click inside a forward and backward selection of the entire path. Record which target the current code chooses. Cover a gap outside the range before changing recognition. Follow [N and O](docs/verification.md#test-files-and-controls).

## Work packages

| Work | Implementation and exit check |
|---|---|
| Agent output · M | Apply the [one sentence](docs/requirements.md#one-agent-instruction) in the authorized user profiles for Codex, Antigravity CLI and Claude Code. Use [profile discovery and rollback](docs/technical-design.md#agent-instruction-rollout). Record actual rendered output independently from installation. |
| Wrapped paths · N | Preserve the complete path through soft wraps, indentation and breaks inside directories. Verify every fragment against its source and reject partial guesses. |
| Selected paths · O | Capture the original click and selected range together. Verify the entire target before dispatch. Keep gaps, outside hits, program routing and explicit destinations intact. |
| Filenames · P | Recognize numeric-leading extensions and embedded special characters. Verify against real competing files and negative controls. |
| Open and recovery | Separate resolution, transfer, association and launch failures. Verify a successful launch and recovery on a Mac without a suitable application. Keep the copy and the original source path distinct. |
| Verification and delivery | Complete the [revision 3 tracker](TASKS.md#current-checkpoint), prove existing behavior still works, and follow the release checks below. |

Use the [current modules](docs/technical-design.md#where-to-make-each-change) and [shipped desktop extension](host/README.md). Prefer supported host APIs. If the click cannot be bound to its own selection, follow the [host design](docs/host-integration.md#selection-at-right-click) on a clean pinned checkout. The public mod must keep working on stock Herdr. No Core replacement, private agent integration, history search, new folder behavior or specialized viewer is required.

## What counts as complete

- Verify all five changes on applicable real sources, producers and display Macs. Record exact artifacts, visible outcomes and any justified exclusions. The [existing FA and AC matrix](docs/verification.md#traceability-matrix) remains the regression baseline. Recheck affected rows on the delivery candidate.
- Keep the user-level instruction separate from product code. Preserve existing rules, unsent drafts, running terminals, layouts, keys, transfer operations and stock fallback. Never send a test message or mine transcripts. Record missing evidence explicitly.
- The current checker only audits the 30 numbered requirements and seven groups from revision 2. Its strict pass cannot close the new checklist. Keep delivery open until the new observations and publication checks have evidence.

## Continuation loop

1. Pick an actionable gap from [TASKS.md](TASKS.md). Read its design and verification row. State the expected outcome and a failing case.
2. Implement, test and inspect observable results. On failure, narrow the cause and retry a different viable approach. Re-run earlier checks affected by the change.
3. Record a checkpoint after each coherent increment, before planned handoff and when progress becomes blocked. Keep the first actionable next step explicit. Preserve changes in scoped commits when authorized. Do not repeatedly publish checkpoint-only commits.
4. If one route is blocked, name the specific dependency, evidence and smallest intervention. Continue other authorized work. If no meaningful work can proceed, report the outstanding checks and follow the runtime's actual goal controls. Never declare completion to escape a build failure, limit, missing permission or missing test.
5. After compaction or restart, compare the checkpoint to Git and live state. Resume at the first unresolved dependency. A paused goal or exhausted service quota may need the user's intervention. Re-running a control, restating the plan or waiting without a reason does not advance the goal.

## Release checks

- Check `node scripts/check-goal.mjs --strict` and inspect each linked result. Check the source revision actually tested, any required enhanced client and the reason for each N/A. Revalidate evidence affected by later commits. Review each revision 3 row independently, including configuration and rendered-reply evidence.
- Run the current production suite, Herdr view checks and relevant host tests. Use the real desktop matrix in [verification.md](docs/verification.md#live-runs). Retest the changed behavior on an isolated layout and rehearse rollback. No test should send a chat message.
- Update user-facing installation, compatibility, default gestures, rollback and release notes. Record the mod version, supported host base and patch version together. If reusing an unchanged desktop binary, identify its exact compatible release and checksum. Package only intended runtime files, instructions and applicable licenses. Exclude fixtures, private data and build directories.
- Review the diff and repository state. Commit and push only authorized project changes. Publish the corresponding release within the user's scope, preserving prior tags. Read back the remote revision, download the artifact, verify its digest and contents, and smoke-test the packaged result. For an authorized rollout on each Mac, verify the enhanced window, loaded code, personal layout, session continuity and transfer controls. Recheck after the launching command exits. Keep unrelated personal configurations intact.
- Provide a concise outcome, evidence links, real device coverage, exact version and rollback path. A contribution to the upstream host or a public gallery submission is a separate external action requiring its own authorization.
