# Herdr File Actions · project guide

**Released version** [0.2.0](https://github.com/Kys75/herdr-file-actions/releases/tag/v0.2.0) · **Host** Herdr App 0.1.21 for macOS · **Previous release** [v0.1.0](https://github.com/Kys75/herdr-file-actions/releases/tag/v0.1.0)

The [current usage and installation guide](../README.md) describes the implementation on this branch. The v0.1.0 developer preview used a different Command-click gesture. Check the [delivery tracker](../TASKS.md) for measured results, remaining gaps and release status.

**Next delivery** · [Revision 3](requirements.md#current-release-scope) covers one agent instruction, wrapped paths, selection precedence, ordinary filenames and Open recovery. [New acceptance checks](verification.md#revision-3-acceptance) remain open until the next build is verified.

## Where to start

| Question | Source |
|---|---|
| How do I resume work toward the complete product? | [Repository guide](../AGENTS.md), [delivery goal](../GOAL.md) and [current tasks and evidence](../TASKS.md) |
| How do I use, install or roll back File Actions? | [User guide](../README.md) |
| What should happen on a file, a folder and empty space? | [Product requirements, revision 3](requirements.md) and [acceptance matrix](requirements.md#compatibility-and-acceptance) |
| Where should I implement a change? | [Architecture, data contracts and request lifetime](architecture.md) |
| How do I implement a particular requirement? | [FA-001 through FA-030](technical-design.md) or [look up an ID and its checks](verification.md#traceability-matrix) |
| How can an enhanced client distinguish a right-click on a file from whitespace? | [Shipped pointer contract and selection design](host-integration.md) |
| What did the first two prototypes establish? | [Offline GPUI and parser experiments, including controls and rerun instructions](../prototypes/file-actions/README.md) |
| How are checks defined for each requirement? | [Baseline probes](verification.md#baseline-probes), [live runs](verification.md#live-runs) and [prototype decisions](verification.md#prototype-decisions) |
| What was tested on macOS and over SSH? | [Real machines, shells and interactive producers](evidence/live-matrix.md) |
| How did the developer preview behave? | [v0.1.0 implementation](development.md) and [its acceptance record](acceptance-v0.1.0.md) |
| How can I repeat the checks? | [Manual checks](../RECIPE.md#manual-acceptance-checks), [automated tests](../tests/) |
| Which community mods and older fixes informed the design? | [Research and regression cases](research.md) |
| Where are the host API, old mouse patch and test sources? | [Offline references and licenses](reference/README.md) |

## Current build and evidence

- [0.2.0 verification by requirement](evidence/release-v0.2.0.md) and [live matrix](evidence/live-matrix.md)
- [Desktop contract and source build](../host/README.md)
- [Path regression results](evidence/parser-regressions.md) and [desktop observations](evidence/desktop-integration.md)
- [Transfers](evidence/transfer-checks.md), [previews](evidence/preview-checks.md) and [panels and real producers](evidence/panels-and-producers.md)

The original [delivery sequence](https://github.com/Kys75/herdr-file-actions/blob/b965adb/docs/README.md#priorities-and-draft-sequence) described possibilities. Existing P0 and Required features remain regression coverage. See [the original release record](acceptance-v0.1.0.md) for the older, narrower implementation.
