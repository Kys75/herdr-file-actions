# Herdr File Actions — Product requirements

**Revision 3 · 2026-12-31 · Reliable file paths in new terminal replies · [Verification status](../TASKS.md#current-checkpoint)**

[Using v0.3.0](../README.md#use) · [Released evidence](evidence/release-v0.2.0.md) · [Revision 2](https://github.com/Kys75/herdr-file-actions/blob/82631fd/docs/requirements.md) · [Current work](../TASKS.md#current-checkpoint)

## Current release scope

The user receives an ordinary file in a new Codex, Antigravity CLI or Claude Code reply. They can see its actual path, right-click any part of it, or Command-click to open the right file. If automatic recognition misses, they can select the complete path and right-click inside it. When opening fails, they know what failed and what they can still do.

Version 0.3.0 adds one output convention and four required improvements to v0.2.0. The existing FA and AC numbers remain stable. Unchanged behavior remains regression coverage.

| Change | Observable outcome | Contract |
|---|---|---|
| Visible paths | The reply exposes the actual source path even if the agent also presents a clickable title. | FA-002, FA-017, case M |
| Wrapped paths | Either side of an unambiguous break identifies the same file, including a continuation with several directories. | FA-004–006, FA-021, case N |
| Selected paths | A right-click inside a selected single path uses the whole selection, even if the hit alone looks like a different file. | FA-006, FA-017, FA-020, case O |
| Ordinary filenames | Numeric-leading extensions, embedded `@`, non-ASCII names, spaces and punctuation retain their actual spelling. | FA-017–021, case P |
| Open and recovery | A verified file opens with the display Mac's default application or gives a specific explanation and safe next actions. | FA-008–009, FA-022, FA-025–027 |

### One agent instruction

> When the user needs to view or open a file, put its actual path on a line of its own as Markdown inline code.

This single sentence is the entire user-level instruction. It applies to new replies. The [configuration procedure](technical-design.md#agent-instruction-rollout) is separate from the mod installer. The product must also work with plain visible paths when the agent has no such instruction.

For example, a reply can say “The drawing is ready” and show this line below it.

`./output/Optics-A/Clamp assembly.3mf`

The path belongs to the originating machine. A short `./` path works when it resolves from the terminal's actual working directory. An absolute path or a source-home `~/` path can avoid an uncertain base. The agent may render the backticks away or make the text clickable. Judge the path the user can see after rendering. An internal link with only a descriptive title does not satisfy the convention.

**Scope boundary.** This work covers visible file paths in new replies. It adds no folder features, history backfill, tool-log parser, agent-specific extraction of private link targets, fuzzy title matching or dedicated 3D viewer. Continue to honor available Markdown and OSC 8 destinations and existing folder actions. A branch name or description alone is insufficient evidence of a file. Never replace an omitted directory or a missing file with a plausible neighbor.

## Scope and priorities

- **P0** marks the core interactions and correctness requirements. A keyboard workaround cannot satisfy a missing P0 mouse interaction.
- **Required** marks additional confirmed behavior. Its release order is open. Both P0 and Required items need acceptance evidence before the complete product can be called finished.
- **Preferred**, **Optional** and **Later** are explicitly identified below. They do not change what counts as a pass for the required behavior.

### Users and boundaries

| ID | Priority | Product contract |
|---|---|---|
| FA-001 | P0 | Ship an independent, installable community mod for Herdr App. Start with macOS desktops. Support local terminals and compatible macOS and Linux machines reached through Herdr Core, without embedding host names or credentials. Windows desktop support comes later. |
| FA-002 | P0 | Support real Codex, Claude Code, Antigravity CLI and interactive shell output. Apply the [one agent instruction](#one-agent-instruction) in authorized user profiles. Use the machine and working directory of the originating pane, including when another pane has focus. |
| FA-003 | P0 | Use Herdr's public APIs first. Where the host lacks exact targeting, allow a small, separately maintained desktop client patch. Confine it to missing host capabilities. Keep file rules, menus, transfers and previews in the mod. Preserve a working stock-client path and disclose any missing gestures. |

## Interaction

| ID | Priority | Gesture and expected result |
|---|---|---|
| FA-004 | P0 | **Hover** over a recognized file reference to underline its full span and show a pointing hand. Use local display information. Moving the pointer must not initiate network requests, directory scans or downloads. A highlight marks a candidate. Verify it when the user clicks. |
| FA-005 | P0 | **Left-click and drag** retain normal terminal behavior, including text selection. **Command-click** a file invokes **Open** directly, subject to ambiguity, safety and transfer confirmation. Web links retain their existing behavior. |
| FA-006 | P0 | **Right-click a file** to show only relevant file actions. Inside a current selection of one path, use that whole path before interpreting a clicked fragment. Outside it, use the actual hit. **Right-click a gap** to see the unchanged Herdr menu with its original icons and terminal split actions. A nearby filename or earlier selection cannot claim blank space. Spaces within the filename belong to the path. |
| FA-007 | P0 | Use the same English action labels in conversations, **Files** and **Conversation Files**. Keep filenames in their original language. Preserve the Files Transfer panel's upload, paste, drop and download workflows. Right-clicking a panel row targets that row. Retain the panel's own empty-area actions, including Paste here. |

### File menu

Offer these eight actions when applicable. The table gives the proposed menu order. Hide unavailable preview and split actions. Keep existing Files panel management actions accessible without mixing terminal controls into file menus.

| ID | Priority | Label | Local file | Remote file |
|---|---|---|---|---|
| FA-008 | P0 | **Open** | Launch the system default app. | Obtain a current local copy, then use the same default app. |
| FA-009 | P0 | **Reveal in Finder** | Select the original in its parent folder. | Select a current cached copy in Finder and identify it as a local copy. |
| FA-010 | P0 | **Preview in Herdr** | Open the read-only preview described below. | Show content from the source machine in the same viewer. |
| FA-011 | P0 | **Split Right** | Create a viewer to the right of the source pane. | Same placement, using the remote source. |
| FA-012 | P0 | **Split Down** | Create a viewer below the source pane. | Same placement, using the remote source. |
| FA-013 | P0 | **Copy Path** | Copy the absolute path as text. | Copy the absolute source path, even after a local copy exists. |
| FA-014 | Required | **Copy File** | Put a file reference on the Mac clipboard for pasting into Finder or a compatible chat app. | Fetch a current copy first. Keep it available through paste. |
| FA-015 | P0 | **Download** | Hidden. | Save a persistent copy under Downloads. Preserve existing files on name collisions. |

**Open** follows the user's associations without choosing an editor or changing system settings. Selecting, revealing or copying an archive must never extract it. Only an explicit Open gesture may hand it to the default app.

Check the actual original or verified copy on the **display Mac**. A source computer's installed applications do not determine which app opens a remote copy. If the display Mac has no associated app, explain that and keep eligible **Reveal in Finder**, **Copy File** and **Copy Path** actions available. A successful transfer followed by a failed launch leaves the verified copy usable. Lack of an embedded preview must never prevent an otherwise safe Open.

**FA-016 · P0 — Folders.** Open local folders in Finder. Reveal selects a local folder in its parent. Open a remote folder in the Files panel on its source machine. Never download a folder merely to browse it. Keep explicit folder transfers available through Files Transfer.

## Recognizing the right target

| ID | Priority | Rule |
|---|---|---|
| FA-017 | P0 | Preserve the host's explicit destination for the hit link. A web link keeps its original behavior. For plain text, prefer a valid enclosing selection on right-click, then the exact path under the pointer. Resolve on the source machine. Styling alone never establishes file identity. Never infer an invisible destination from a caption. |
| FA-018 | P0 | For ordinary paths, try the literal name first. Resolve relative paths from the source working directory and `~/` from the source user's home. If a bare name is absent from the working directory, search the current project recursively. Never silently expand to the entire machine. If the project root is unknown, ask for a full path. |
| FA-019 | P0 | When multiple candidates remain, show the source machine, complete paths and last-modified times, newest first. The user must choose. Sorting never authorizes opening the newest file. Cancel leaves the original pane untouched. |
| FA-020 | P0 | Unrelated output may refresh while a menu is open. Recheck the original target before acting. If its text, destination, source context, claimed selection or file identity changed, stop and ask for a fresh selection. If only another row changed, proceed. |
| FA-021 | P0 | Support all path cases below. When reconstruction is ambiguous, offer verified candidates or explain how to supply the full path. Do not open a partial guess. |

### Path acceptance cases for FA-021

| Case | Input or condition | Pass condition |
|---|---|---|
| A–C | Unicode, spaces and parentheses in `实验数据 (1).pdf` | Preserve the exact filename, including the space before the parenthesis. |
| D | `现有资料.rar，`, `现有资料.rar,`, `报告：第一阶段.md、` | Preserve the internal colon. Prefer a literal match including punctuation if it exists. Otherwise strip only adjacent punctuation. |
| E | Absolute, relative and home-relative references on two machines | Resolve against the originating machine, even if the same path exists locally. |
| F | A soft wrap falls immediately after the space in `./报告/实验数据 (1).pdf` | Clicking either line identifies the full file. A sibling named `实验数据(1).pdf` cannot win. |
| G–H | Agent-inserted hard breaks and Markdown table cells | Reassemble a verified continuation without joining a neighboring cell or unrelated prose. Test clicks on both fragments and a deliberately ambiguous case. |
| I | Markdown or OSC 8 link with a visible title different from the file name | Use the destination. A trailing sentence comma after the closing parenthesis must not hide the link. |
| J | `[Report](./设计%20草稿.md)` and a percent-encoded file URL | Decode the URI destination once. Preserve literal percent sequences in ordinary filenames. |
| K | `src/main.py:42:7` and `src/main.py#L42` | Try a literal filename before removing a suffix. No specific editor or line-jump behavior is required. |
| L | A filename surrounded by Markdown backticks | Exclude the formatting marks and keep punctuation inside the filename. |
| M | A descriptive title and a separate real path, rendered with or without backticks | The path works on its own. A title with no supplied target cannot redirect the click to a guessed file. |
| N | A path spans two or more rows. A directory name breaks in the middle and the indented continuation contains more slashes. | Click first, middle and last fragments. Restore the exact source path or offer verified alternatives. Exclude indentation, adjacent prose and other files. |
| O | Select one full path forward or backward and right-click inside, including on a fragment with a real same-named sibling | Use the selected path. Reject changed, incomplete or multi-file selections without acting on a substring. Outside the selection, another file and a gap still behave independently. |
| P | `part.3mf`, `data.7z`, `./runs/rack@2.txt`, `./图纸/样品 (2).md` and literal percent signs | Support both bare and qualified filenames where unambiguous. Preserve exact characters and existing mention syntax. Keep web links native. An email address, version string or branch label by itself cannot establish a file. |

## Reading and comparing files

**FA-022 · P0 — Read-only preview.** Use existing Herdr and operating-system capabilities. Introduce no new document parser or rendering engine. Preserve access to Open and Reveal for unsupported documents when safe.

| Content | In Herdr | Outside Herdr |
|---|---|---|
| Markdown | Render formatted Markdown. | Use the system default. |
| Source code and plain text | Read-only text or code view. CSV and HTML may remain plain source. | Use the system default. |
| Common images | Preferred. Reuse available image support for previews and splits. | Use the system default if preview is unavailable. |
| SVG and tabular views | Optional when existing components suffice. | Use the system default. |
| PDF, office documents, video and other unsupported formats | No dedicated viewer required. | Use Open or Reveal. |

**FA-023 · Required — Reuse and compare.** On the first Preview in Herdr request, create a dedicated Herdr tab. Reuse an existing preview area on subsequent requests within the same conversation. Group files in a tab strip inside the viewer so the user can switch between two images or documents without splitting again. Focus the existing file when reopened. An explicit Split Right or Split Down always creates a new preview pane. Closing a file leaves its siblings open. Opening or closing previews must preserve the source terminal, its running task and unsent draft.

**FA-024 · Required — Keep a preview current.** Automatically refresh changed files, coalesce bursts of writes and retain the scroll position where possible. Prioritize visible previews. Recheck a hidden preview when it becomes visible. Limit monitoring to open files. If the remote machine disconnects or a file disappears, identify the stale view and offer a retry. Never silently substitute another file.

## Remote work and sharing

**FA-025 · P0 — Keep data on the right machine.** Work with any compatible Herdr Core machine through its existing connection. Verify the machine and path for every action. Fetch only the chosen file. Use a cache for temporary copies, keyed by machine and source path. Check freshness before reuse. Opening, revealing or copying a file must not silently create a permanent download. A change to a local copy never writes back to the source.

**FA-026 · Required — Large transfers.** Fetch small files on demand. Before a large transfer, show the source, file size and proposed destination and request confirmation. Declining leaves the destination untouched. Show progress during transfer. On failure, keep partial files out of the success path and offer a retry. Preserve earlier downloads and copies still in use. An explicit Download must survive cache cleanup. Existing transfer tools remain available.

**FA-027 · P0 — Fail safely.** Treat path text as data. Never run a script or command merely because it appears in a conversation. Distinguish an incomplete path, missing file, read denial, offline source, transfer failure, blocked launch, missing association and launch failure when the cause is known. If uncertain, name the failing step without guessing the cause. Give actionable English feedback and keep the conversation usable. No third-party file or transcript upload, credential collection or automatic changes to agent prompts by the product.

## Conversation Files

**FA-028 · Required — Find deliverables again.** Add **Conversation Files** beside **Files** and **Changes** in the right panel. Files browses a directory, Changes shows repository changes, and Conversation Files lists file references from the active conversation.

- Collect explicit file links, verified paths and files the user opened from that conversation. Distinguish a mention from a confirmed output when that distinction is known. No full-history parser or guaranteed backfill.
- Group repeated references to the same machine and full path into one entry. Keep same-named files on different machines or in different folders separate. Switch lists with the conversation.
- Show recent items first. Support filename search and file-type filtering. Reuse the file menu, preview, copy and remote download behavior. Revalidate a row before acting.
- If conversation identity is unavailable, make the scope clear and avoid mixing unrelated conversations. The exact fallback is an open design decision.

## Compatibility and acceptance

**FA-029 · P0 — Coexistence.** Keep the original layout available for rollback. Preserve active sessions, key bindings, terminal selection and existing Files Transfer operations. Match Herdr's interface and keyboard conventions. New controls, errors, progress messages and tooltips use English. Preserve the user's filenames verbatim.

**FA-030 · Required — Evidence for completion.** Every feature needs automated checks and live validation on every applicable target device and agent. Record the host and mod versions, source environment, gesture, expected outcome, actual result and evidence. Report untested combinations, blocked cases and partial support explicitly. A passing checker proves loadability only. Keep private paths and conversation contents out of public evidence.

| Check | Requirements | What to verify in a live session |
|---|---|---|
| AC-01 | FA-004–FA-007, FA-029 | On stock and enhanced hosts, record which gestures work. Verify hover highlights the path without remote I/O. Right-click a file and then whitespace with a selection still present. Confirm the correct menus, right-click inside a selected path, normal left-drag behavior and direct Command-click. |
| AC-02 | FA-008–FA-009, FA-016 | Open a document with its configured application. Reveal an archive without extracting it. Repeat Open and Reveal on a remote copy. Confirm actionable recovery when a display Mac lacks an associated app. Preserve local and remote folder behavior. |
| AC-03 | FA-010–FA-012, FA-022–FA-024 | Open two files in one preview area, switch and reopen them, then split right and down. Modify a visible file. Confirm updates, scroll retention and the original draft and running process. |
| AC-04 | FA-013–FA-015, FA-025–FA-026 | Paste a copied path into a text field and a copied file into Finder and a compatible chat draft. Compare the bytes. Confirm a cache refresh leaves the source and explicit downloads intact. Test duplicate downloads, declined transfers, progress and interruption. Never send a test message. |
| AC-05 | FA-017–FA-021, FA-027 | Exercise path cases A–P, two same-named candidates sorted by time, cancellation, unrelated redraws, a changed target and an unavailable machine. A wrong-file action fails the check. |
| AC-06 | FA-007, FA-028–FA-029 | Switch conversations, filter and reopen items, and check that lists remain separate. Repeat Files upload and download. Switch back to the original layout and confirm existing terminals still run. |
| AC-07 | FA-001–FA-003, FA-030 | Run the applicable checks on a local Mac, a remote Mac, a Linux compute host and a Linux cloud server. Include real Codex, Claude Code, Antigravity and shell output where supported. For new replies check the rendered path separately from rule installation. Identify the reason for each inapplicable case. |

## Scope limits and decisions still open

**Excluded from this scope.** Quick Look, Open With, Copy File Name, an in-app editor, automatic remote write-back, mounting remote filesystems, automatic folder downloads, dedicated Office or Mermaid engines, and reconstruction of hidden links by parsing complete chat histories. **Copy File** remains required. **Later** work includes the Windows desktop client.

The [v0.2.0 release](evidence/release-v0.2.0.md) establishes the baseline. The [revision 3 checks](verification.md#revision-3-acceptance) define the new evidence needed before delivery. In particular, distinguish a path visible in a reply from a path supplied by a picker or a tool log.

Keep the [current transfer and preview limits](../README.md#data-and-limits) unless measurements justify a change. See the [host guide](reference/herdr-app-0.1.21/mod-guide.md#terminal-link-handlers), [API types](reference/herdr-app-0.1.21/herdr.d.ts) and [community research](research.md) for constraints and prior approaches.
