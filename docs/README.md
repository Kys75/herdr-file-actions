# Herdr File Actions · project guide

**Current release** [v0.1.0 developer preview](https://github.com/Kys75/herdr-file-actions/releases/tag/v0.1.0) · **Host tested** Herdr App 0.1.21 for macOS · **Last review** 2026-12-29

Use **Command-click** on a recognized path. For a bare filename, select it and use **Command-Shift-P → File Actions for Selection**. Typing `fileact` finds the command. A precise file-only context menu on terminal right-click remains the main open design question.

## Where to start

| Question | Source |
|---|---|
| How do I use, install or roll back the preview? | [User guide](../README.md) |
| What should happen on a file, a folder and empty space? | [P0 requirements and acceptance examples](requirements.md) |
| What does the released code actually do? | [Implementation and host constraints](development.md) |
| What was tested on macOS and over SSH? | [v0.1.0 acceptance record and gaps](acceptance-v0.1.0.md) |
| How can I repeat the checks? | [Manual checks](../RECIPE.md#manual-acceptance-checks), [automated tests](../tests/) |
| Which community mods and older fixes informed the design? | [Research and regression cases](research.md) |
| Where are the host API, old mouse patch and test sources? | [Offline references and licenses](reference/README.md) |

## Priorities and draft sequence

The [requirements](requirements.md) define what needs to work. An action can be available through a shortcut while its required mouse interaction is still open. Use the [acceptance record](acceptance-v0.1.0.md) for the distinction.

The following version numbers preserve the original planning discussion. They are tentative, with no release dates or committed milestones. Splitting work across previews leaves the P0 priorities unchanged.

| Proposed stage | Work discussed |
|---|---|
| 0.2 | Distinguish a right-click on a path from a click on whitespace. Cover bare names, CJK punctuation, wrapped lines, duplicate names and output refresh. |
| 0.3 | Bring the file actions to the Files panel alongside transfer controls. Verify remote handling across machines, including folders and larger copies. |
| 0.4 | Explore additional viewers for images, PDF, HTML and tabular data. Evaluate Quick Look, cache reuse and progress reporting. |
| 0.5 | Repeat the compatibility checks across local and remote machines and multiple agent interfaces. |
| 1.0 | Review all P0 results and outstanding limitations before a stable release and community submission. |

Other enhancements discussed include a list of files mentioned in a conversation, custom shortcuts and a second desktop installation. A full transcript index would change what the mod reads and needs a separate privacy review.

The first technical decision is whether the desktop host can expose an exact right-click target and an explicit empty-area result. See [what the current API supplies](development.md#right-click) before committing to a host change.
