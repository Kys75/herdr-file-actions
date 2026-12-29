# Herdr File Actions · project guide

**Current release** [v0.1.0 developer preview](https://github.com/Kys75/herdr-file-actions/releases/tag/v0.1.0) · **Host tested** Herdr App 0.1.21 for macOS · **Last review** 2026-12-29

In **v0.1.0**, Command-click a recognized path to open the menu. For a bare filename, select it and use **Command-Shift-P → File Actions for Selection**. Typing `fileact` finds the command. The [new product requirements](requirements.md#interaction) assign the menu to right-click and direct opening to Command-click.

## Where to start

| Question | Source |
|---|---|
| How do I resume work toward the complete product? | [Repository guide](../AGENTS.md), [delivery goal](../GOAL.md) and [current tasks and evidence](../TASKS.md) |
| How do I use, install or roll back the preview? | [User guide](../README.md) |
| What should happen on a file, a folder and empty space? | [Product requirements, revision 2](requirements.md) and [acceptance matrix](requirements.md#compatibility-and-acceptance) |
| Where should I implement a change? | [Architecture, data contracts and request lifetime](architecture.md) |
| How do I implement a particular requirement? | [FA-001 through FA-030](technical-design.md) or [look up an ID and its checks](verification.md#traceability-matrix) |
| How can an enhanced client distinguish a right-click on a file from whitespace? | [Host extension proposal and prototype checks](host-integration.md) |
| What did the first two prototypes establish? | [Offline GPUI and parser experiments, including controls and rerun instructions](../prototypes/file-actions/README.md) |
| What still needs to be measured on real machines? | [Baseline probes](verification.md#baseline-probes), [live runs](verification.md#live-runs) and [prototype decisions](verification.md#prototype-decisions) |
| What does the released code actually do? | [Implementation and host constraints](development.md) |
| What was tested on macOS and over SSH? | [v0.1.0 acceptance record and gaps](acceptance-v0.1.0.md) |
| How can I repeat the checks? | [Manual checks](../RECIPE.md#manual-acceptance-checks), [automated tests](../tests/) |
| Which community mods and older fixes informed the design? | [Research and regression cases](research.md) |
| Where are the host API, old mouse patch and test sources? | [Offline references and licenses](reference/README.md) |

## Priorities and draft sequence

The [product requirements](requirements.md) define the confirmed scope. Use the [acceptance record](acceptance-v0.1.0.md) for the current preview. The [previous discussion draft](https://github.com/Kys75/herdr-file-actions/blob/189464a561c170d36844602080287fe867210ab0/docs/README.md#priorities-and-draft-sequence) predates the decisions on gestures, preview formats and file sharing.

The stages below are a proposal for sequencing work. No dates or version assignments have been committed. Splitting work across previews leaves the P0 priorities unchanged.

| Proposed stage | Work discussed |
|---|---|
| 0.2 | Distinguish a right-click on a path from a click on whitespace. Cover bare names, CJK punctuation, wrapped lines, duplicate names and output refresh. |
| 0.3 | Bring the file actions to the Files panel alongside transfer controls. Verify remote handling across machines, including folders and larger copies. |
| 0.4 | Validate preview reuse, refresh and image support using existing components. Exercise cache behavior, transfer progress and Conversation Files. |
| 0.5 | Repeat the compatibility checks across local and remote machines and multiple agent interfaces. |
| 1.0 | Review the evidence for all required behavior and outstanding limitations before a stable release and community submission. |

The [pointer prototype](host-integration.md#prototype-checks) and the [path regression cases](verification.md#baseline-probes) can proceed independently. The [current API](development.md#right-click) cannot identify the right-clicked word in a stock terminal menu.
