# Evidence for revision 2

Create one Markdown file for a coherent group of checks. Use a descriptive name such as `parser-regressions.md`. Link it from the [tracker](../../TASKS.md) as `[results](docs/evidence/parser-regressions.md)`. List each covered FA and AC ID explicitly. Keep the sanitized results reproducible from a clean checkout.

## Record template

- Date, tested source commit or reproducible build identity, mod version, Herdr App version and patch base, Core version.
- Relevant FA IDs and AC IDs from the [verification matrix](../verification.md#traceability-matrix).
- Previous failure, fixture, command or exact gesture, expectation, observation, result and remaining gap.
- For automated checks record the actual command, outcome and counts. Identify any historical controls or simulated components.
- For live checks use the table below. Record separate rows for each applicable combination, including negative and rollback cases. Distinguish simulated GPUI input from a real desktop action.

| IDs | Host mode and OS | Source OS and role | Producer and version | Action and fixture | Expected | Observed | Result and reason |
|---|---|---|---|---|---|---|---|
| Replace with IDs | Stock or enhanced | Local or remote | Agent or shell | Exact action | Intended effect | Verified effect | Pass, Fail, Blocked, Untested or N/A with reason |

Record important data such as which duplicate won, which menu appeared, whether the intended file was selected, or the sizes and hashes of synthetic transfers. Capture both the behavior and its side effects. An absent error message cannot prove success.

Use synthetic names, fixture hashes and generic device roles in public records. Keep actual account names, hostnames, SSH data, user files, absolute personal paths, unsent drafts and raw session traces outside this repository. Publish no screenshots of real conversations. Document superseded results when the implementation changes.
