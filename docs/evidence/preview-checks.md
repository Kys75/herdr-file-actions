# Preview and refresh checks

2026-12-29 · W5 · FA-010, FA-011, FA-012, FA-022, FA-023, FA-024 · AC-03. Changes following de1f66f. Herdr App 0.1.21 with the separate v1 desktop patch, Core 0.1.23, arm64 macOS window. Test homes and sessions were separate from the regular desktop.

## Automated

`node --test tests/*.test.js` passed 49/49. The [registry tests](../../tests/viewer.test.js) check tab ownership, nested activation, last-used preference, sibling closure, explicit split directions, hidden views, distinct identities, lost owners and stale results. [Reader tests](../../tests/preview.test.js) include binary rejection, empty input, embedded network image suppression and reassembly across a UTF-8 four-byte boundary in five pages. The stock checker passed seven states including nested Markdown, a stale view, progress and transfer consent.

The 1 MiB host text limit triggered bounded 256 KiB pages for larger text, with whole UTF-8 characters at the boundaries. Markdown formatting is per page. The image path checks dimensions before using the existing macOS converter and GPUI image element. The 40 megapixel ceiling limits memory pressure. Unsupported documents retain their eligible external actions.

## Actual window

| Source and producer | Gesture or update | Expected and observed | Result |
|---|---|---|---|
| Local Mac shell | Preview one.md then two.txt | One new outer tab and two selectable file tabs. The first showed a Markdown heading and the second a read-only numbered text view. | Pass after the scheduling fix below |
| Local Mac shell | Write five replacements of the visible file | The view showed the fifth marker. Moving the source aside preserved that text with Out of date and Retry. Replacing the hidden file and returning to the viewer revealed the recovered marker. | Pass |
| Local Mac shell | Leave a draft, Split Right, then target the now unfocused terminal with Split Down | Independent right and lower viewers. Closing the lower file kept the right viewer open and the shell process, turn number and draft unchanged. | Pass |
| Local Mac shell | Preview a two-color 320 × 180 PNG | GPUI showed both colors in the correct aspect ratio beside the existing Markdown tab. | Pass |
| Local Mac shell | Scroll to row 020 in a long Markdown document, atomically replace A with B | The visible rows changed to version B. Row 020 stayed at the top. | Pass |
| Remote Mac shell | Preview a file with the same name as the local one and replace it remotely | Formatted content carried the remote marker. The new heading and body appeared after a remote atomic save. | Pass after fix |
| Linux compute shell | Preview the same path | The rendered heading and body identified the compute fixture. | Pass after fix |
| Linux cloud shell | Preview the same path | The rendered heading and body identified the cloud fixture. | Pass after fix |

A first attempt at opening a viewer could remain at Opening preview. The host cancelled the first asynchronous read during the transition. Running work from the mounted view's timer fixed the first load on the test desktop. The session directory established that independent copies saw the same display process and could bind an opaque viewer ID to exactly one new mod pane. A mismatched or missing owner refuses reuse. The registry stores file metadata in the local private session, never document text in the shared layout.

Visible views group source probes and recheck after a tab switch. Local probes start no more often than every 700 ms, remote probes every 2.2 seconds, with a 5 second retry interval after an unavailable batch. A 250 ms timer checks visibility and overlap. These are initial measurements and settings. Repeat on the packaged build, including live agent drafts, an interrupted connection and explicit remote split actions.
