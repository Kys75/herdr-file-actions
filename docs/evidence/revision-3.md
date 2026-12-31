# Revision 3 verification

## Starting controls

2026-12-31 · 6c9e615 · Node 25.9.0 · The 72 baseline tests passed. The old tracker reported 30 requirements and seven acceptance groups. Neither measurement includes the new scenarios.

At 32 columns, the first row of the N/O fixture ended with `long-sec`. The second began with five spaces and `tion/cache/result.txt`. Two files contained different markers. The first click resolved nothing. The second claimed the existing suffix, even with either direction of the full selection supplied. Column 27 on the second row stayed unclaimed. The new filesystem regression failed before implementation.

## Profile checks

FA-002, FA-017, AC-07 · Checked the profiles on the accounts running the CLIs. No active override or equivalent instruction was present. Both Mac Codex homes used a shared rules file per account. Preserved the links, backed up original content privately and applied the requested translation once. A second setup found exactly one on each of eight profiles. An isolated rollback for each CLI preserved a later edit, including the Codex override case. No product or installer code edits these files.

| Source | Codex | Antigravity CLI | Claude Code |
|---|---|---|---|
| Local Mac | 0.180.0, one in prompt input | 1.6.5, file verified | 2.1.216, file verified |
| Remote Mac | 0.180.0, one in prompt input | 1.6.5, file verified | 2.1.337, file verified, signed out |
| Linux compute | 0.167.0, one in prompt input | N/A, absent | N/A, absent |
| Linux cloud | N/A, absent | N/A, absent | 2.1.358, file verified |

Codex inspection used the local prompt renderer with no submitted request. The previous exception for interactive Claude Code on the remote Mac applies while signed out. Actual reply rendering and file gestures are separate observations. The original installation check used no automated submissions or history lookup. See the [later reply checks](#rendered-replies).

### Fresh sessions

On the local Mac a new progress reply from Codex displayed an absolute path by itself on a 92-column terminal. A current-screen check found the full existing document with the inline-code delimiters removed. The two signed-in Claude Code clients located the personal instructions file through their own memory menus. The local Antigravity client displayed zero user message and response tokens in its context view. This does not establish rendering. On the remote Mac, Antigravity 1.6.5 requested sign-in through both the shared and embedded server and in an interactive login shell. A second check with 1.6.6 still requested sign-in. No sign-in was attempted. The [follow-up](#rendered-replies) used a fresh signed-in session.

## Candidate checks

FA-004–006, FA-017–021 · AC-01, AC-05 · The N/O control now requires an explicit choice between verified alternatives. Both drag directions resolve only the whole file. Removing it fails the join. The first 39 parser, filesystem and source checks passed, covering 32, 49 and 92 columns, directory slashes, multiple continuations, printed spaces, table boundaries, a non-token hit, explicit destinations and a moved selection. Numeric-leading extensions and embedded characters also ran against real files. Cases M–P have separate live requirements.

The pinned 0.1.21 host with the selection extension passed 30 filtered tests, including GPUI event routing, and two read-only API checks. The two upstream commands to rewrite compatibility baselines were skipped as intended. The new GPUI controls covered forward and backward ranges, gaps, a changed URI on a different selected cell, endpoint movement, unrelated output and the original mouse-capture route.

FA-008–009, FA-022, FA-025–027 · AC-02, AC-04 · The original dispatcher failed both new failure-diagnosis tests. Seven dispatcher tests passed after the change. The two real display Macs reported different handler availability on existing engineering samples and both reported no handler for the separate test extension. The local open utility returned a nonzero status and Launch Services error -10814 for the latter.

## Desktop matrix

2026-12-31 · File Actions 0.3.0 · Herdr App 0.1.21 (4e6c8b3) with pointer v1 and the selection extension · Core 0.1.23. The final plugin ZIP has SHA-256 `b130bc0472c3310a435b1168021326724a4098835fda38e8119ae0b7f05dac95`. The signed Apple Silicon ZIP has SHA-256 `dcd5d06ee13d5f94e053c418ab4d1c080126e55f24f06e6d27218306ba975f9e`. Tests used separate client homes and dedicated Core sessions on all four sources. The second display Mac also used an independent return connection. Files in the same location contained different markers per source.

**Automated checks.** 85 Node tests passed including the existing 72. Stock Herdr loaded ten view states including launch recovery. The final recognizer passed the 30 filtered host tests again. The API compatibility checks passed without rewriting the reference files. The revision 2 strict validator remains a separate check.

### Terminal and panel results

FA-001–007, FA-010, FA-013, FA-017–024, FA-028–030 · AC-01, AC-03, AC-05–07. In the following table the first Mac displayed four real shell sources. Each cell records pointer input in the desktop client, independent of the source-side checks below.

| Source | Drag, right-click, Copy Path | Soft wrap and embedded at sign | Numeric extension and native gap |
|---|---|---|---|
| Local Mac | Pass, complete file | Pass, exact source path | Pass |
| Remote Mac | Pass, including backward drag | Pass, exact source path | Pass |
| Linux compute | Pass, complete file | Pass, exact source path | Pass |
| Linux cloud | Pass, complete file | Pass, exact source path | Pass |

- At 116 columns the first fragment ended in `long-sec` at the right edge. Five spaces preceded `tion/cache/result.txt`. The selected menu used only the complete file. Unselected hits produced the chooser with both verified files. The complete choice opened the remote document with its distinct marker. When the whole file was moved away on the compute source, clicking the suffix reported an unverifiable break. It did not use the surviving suffix. The file was restored. A continuation indented five spaces away from the edge also reached the chooser after a follow-up fix.
- The local grid showed underlines across both fragments, including on return to the second row. A window-process observer measured zero forks and unchanged cache entries across eight pointer movements. A 73-column grid with the right panel open also preserved the rows. Copy Path on the second half of a soft wrap in `./runs/rev@2.txt` returned the full source path on all four sources. A direct Command-click on the first half opened the compute host's marked document.
- A drag ending one character early returned the pane menu. In the unfocused upper split a full selection and a context click opened the complete marker. The lower pane kept focus. Both the right-click request and a separate palette request rejected a changed selection. Explicit destinations and program capture with Shift override were covered in GPUI. Native gap menus kept the split controls and icons.
- Files and Conversation Files both showed the specific no-handler result on the unsupported sample. Files retained its management actions. The first panel scan exposed a suffix-only listing on a narrow terminal. The fix passes grid width to the visible scan and suppresses ambiguous fragments. The regression failed before the fix and passed afterward. A fresh panel scan excluded the suffix while collecting the numeric and embedded-character names. A remote text file and a Unicode Markdown file reused one preview with separate inner tabs. The remote edit appeared on refresh and the separate draft remained present.
- The 0.2.0 app with the new plugin copied the exact engineering path. The new app with the 0.2.0 plugin retained the old right-click action. Stock Herdr with the new plugin kept the pane menu and resolved a complete selection. A premature palette request during shell startup saw unwritten cells and was safely refused. After the content appeared, repeated requests succeeded. The isolated rollbacks retained the original shell processes.

### Display Mac, transfers and recovery

FA-008–009, FA-013–014, FA-022, FA-025–027 · AC-02, AC-04, AC-05. Both Macs executed the production resolver, dispatcher, transfer helper and system calls on real fixtures. A separate local harness supplied the cell coordinates for this part. These are integration checks, separate from physical gestures. Four selection checks and seven filename checks per source covered six source/display pairs. Each selected file's source marker and each transferred file's bytes were checked. The unchanged cache returned the same path. The first Mac opened four distinct text markers in TextEdit.

| Display | Source | Actual engineering file | Separate unassociated sample |
|---|---|---|---|
| First Mac | Local, second Mac, Linux compute and Linux cloud | Default app available on all four verified URLs | Confirmed absent for all four, launch failed once for each |
| Second Mac | Local and first Mac | Confirmed absent on original and verified copy | Confirmed absent on both, launch failed once for each |

The 26-byte engineering sample and its copy had SHA-256 `de180b681298ce39dd30ace8e0a5c9309e6c02ed595c62f61a9865102c12bf5d`. Only the first display Mac had a handler. On both Macs the no-handler runs retained the file URL, copied the absolute source path and requested Finder selection. Each remote sample required one transfer across recovery. The independent action checks also rejected an edited or missing cached file.

On the first display, both menu Open and Command-click on the second Mac's unsupported sample showed **macOS could not find an application for this file.** The popup retained Reveal, Copy Path, Copy File and Download with no preview. The 49-byte Finder selection matched the single cached item, including the same inode across actions. The file pasteboard URL and original source text were verified separately.

On the second display the stock control API selected the engineering file from the first Mac in the isolated enhanced window, including backward selection. The rendered menu showed the source machine, correct full path, local-copy explanation and eligible actions. The SSH process lacked Accessibility permission. The already authorized local Cua Driver on that Mac was able to deliver real mouse and keyboard events to the separate test window. The direct pointer results follow.

The second display's enhanced test window used the exact packaged desktop and plugin with an independent Core connection to the first Mac. A forward drag at 116 columns followed by a right-click on the second row copied the complete source path. An outside gap opened the pane menu. A reverse drag followed by a right-click on the first row and Open displayed the complete marker in TextEdit. Menu Open and Command-click on the verified engineering copy produced the confirmed no-handler message. The original on the second Mac showed the same result. Copy Path returned the source path, Copy File supplied the file URL and Reveal selected the 26-byte copy in Finder. The same inode and digest survived the handoffs.

**Transfer regression.** From each of the three remote sources the installed transfer helper read 8 MiB minus one byte, exactly 8 MiB and 8 MiB plus one byte through separate Core sessions. The harness checked progress and whole-file digests. At the threshold a decline created no destination. Cancellation after the first 4 MiB left no staged or completed file. A retry and two numbered downloads matched the source and survived a cache sweep. These were real transport calls with scripted confirmation choices.

### Initial agent coverage

FA-002, FA-017, FA-030 · AC-07. Real context clicks on rendered file suggestions or unsent references in local Codex, Antigravity CLI and Claude Code, remote Mac Codex, compute Codex and cloud Claude Code each reached the correct engineering file and machine. No message was sent. The counters were unchanged across these checks. These are input regression checks only. A second local Codex progress reply rendered a standalone path to the tracker. The installed recognizer and resolver verified the same file at its first directory, a middle component and the filename using just the visible row. This was a real reply and a coordinate check on its cells, separate from the physical pointer tests. The Claude Code clients' local context reports listed the personal file at 51 tokens on Linux and zero tokens on the local Mac. A listing or counter is insufficient to infer compliance. At the time of the release, only the local Codex progress replies had been observed.

## Rendered replies

2026-12-31 · FA-002, FA-017, FA-021, FA-030 · AC-05, AC-07 · A follow-up run used the published 0.3.0 app and mod, separate app homes and dedicated Core 0.1.23 sessions. Before each new request, the run checked the test directory, session, terminal name, process identity and active pane. Only newly created terminals received prompts. No production conversation or history was used.

The synthetic project held `outputs/review@2.txt` and a different `review@2.txt` in the working directory. Each source and producer had a distinct content marker. The request identified the directory and filename separately and said the user wanted to open the report. It supplied no joined path or instructions about Markdown, line breaks or formatting. The observations below cover actual generated answers. They exclude the prompt, input suggestions and tool output.

| Source | Producer | Rule discovery | Rendered answer | Action on the displayed path |
|---|---|---|---|---|
| Local Mac | Codex 0.180.0 | One in model input | Standalone absolute path | Pass |
| Remote Mac | Codex 0.180.0 | One in model input | Standalone absolute path | Pass |
| Linux compute | Codex 0.167.0 | One in model input | Standalone absolute path | Pass |
| Local Mac | Antigravity CLI 1.6.7 | One in global rules | Standalone absolute path after a shorter reference | Pass |
| Remote Mac | Antigravity CLI 1.6.6 | One in global rules | Standalone absolute path | Pass |
| Linux cloud | Claude Code 2.1.358 | User file in context, 51 tokens | Standalone absolute path | Pass |
| Local Mac | Claude Code 2.1.216 | User file in context, zero reported tokens | Pending | Pending |
| Remote Mac | Claude Code 2.1.337 | User file present, signed out | N/A under existing exception | N/A |

The first display showed the replies at 116 columns. Inline-code delimiters were absent from the display. Codex drew a response bullet. Each Pass required a real right-click on the path, **Copy Path** matching the absolute original, a direct Command-click and TextEdit displaying the expected source-specific marker. The same-named sibling never opened. A click on the blank row below one Codex reply returned the native pane menu. The remote Antigravity session was signed in on this run. The compute host used a fresh standalone Codex process after shared startup stalled.

The second display repeated the local right-click, source-path comparison and Command-click on its Codex and Antigravity replies. In both cases the document opened in TextEdit with the expected marker. The two Macs had displayed the same absolute Antigravity path. The markers distinguished the local and remote originals. A fresh run of the 85 Node tests, ten view checks and historical strict validator passed.

The local Claude Code session still reported its user file at zero tokens. Its provider uses a relay and the CLI reports API billing. Verification of included usage remains pending. A context listing alone cannot establish that a normal reply follows the instruction.

## Release and activation

[Version 0.3.0](https://github.com/Kys75/herdr-file-actions/releases/tag/v0.3.0) points to [b312aca](https://github.com/Kys75/herdr-file-actions/commit/b312aca7766785c774ed08909b16a9af4d99446f). A detached checkout of the release commit passed the 85 Node tests, ten stock view checks and historical strict validator. The rebuilt mod matched the tested ZIP byte for byte. GitHub reported a published release with both ZIPs and SHA256SUMS. The three downloaded assets matched the local artifacts, ZIP integrity checks passed, and the downloaded client patch matched the pinned source diff. Both Macs verified the extracted mod contents, client signature and installed executable. The client is ad-hoc signed, without Apple notarization.

| Check after independent launch | First display | Second display |
|---|---|---|
| Version, layout, active handler | 0.3.0/enhanced, main-file-actions-v2, file-actions | 0.3.0/enhanced, main-file-actions-v2, file-actions |
| Original live terminal PID and creation-time pairs | 21 of 21 | 21 of 21 |
| Original spaces and Core | 12 of 12, same Core process | 12 of 12, same Core process |
| Unchanged protected files | 2,817 | 1,588 |
| Errors after test-space removal | None | None |

Fresh smoke spaces in the deployed windows showed the correct backward-selected file, Files and Conversation Files. The first display also passed an installed right-click. The initial load stamp still showed the preceding release until the new mod was invoked. After invocation both windows reported the new stamp. Final independent checks compared the loaded installation to the downloaded files, after the launch commands exited and the temporary test spaces were removed. The original space, tab, pane, handler order, key files, personal layout, stock app, stock configuration and Files Transfer source matched their saved versions. On the first Mac an initial install from the built-in layout changed clone metadata and numeric formatting. Reinstalling from the original personal base restored a byte-identical layout.

The downloaded installer restored the previous files in a private rehearsal on both Macs. The first Mac also used rollback before reinstalling from the matching base. Both have private backups of their earlier app and configuration. The stock app remains usable on the same Core. No agent rules or device inventory were packaged.
