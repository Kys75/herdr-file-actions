# Source and transfer measurements

2026-12-29 · W1, W3, W4 · FA-001, FA-002, FA-008, FA-009, FA-013, FA-014, FA-015, FA-017, FA-018, FA-019, FA-021, FA-025, FA-026, FA-027, FA-030 · AC-02, AC-04, AC-05, AC-07.

Development build after 55462cb, macOS arm64, App 0.1.21, Core 0.1.23 on all four machines. See the accompanying [desktop run](desktop-integration.md). The following checks drove the production JavaScript from Node using the real CLI. No test in this table claims a UI click or agent response.

## Real endpoints

A temporary, independently created Git project on each endpoint contained different bytes at the same paths. The production source helper returned the correct spaced sibling, encoded and literal percent paths, trailing CJK punctuation, both coordinate suffixes, absolute and deep paths. The outside duplicate was absent from the results. The other two duplicates were ordered by decreasing mtime. A missing explicit path returned no result and an executable returned the restricted kind. The local Mac, remote Mac, arm64 Linux compute host and x86-64 Linux cloud host all passed.

For the transport rows, write byte i modulo 256 for the declared length. Run fetchFile through the connected Core route, read the destination, then check SHA-256 against the source before and after. Each row passed on each named source. Times in ms include the verification calls and CLI. These concurrent observations are workload samples.

| Bytes | Mac | Linux compute | Linux cloud | SHA-256 on all three |
|---:|---:|---:|---:|---|
| 0 | 1013 | 971 | 1253 | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| 4,194,303 | 4617 | 4314 | 17835 | `11101319163409239993a0789f923c8273bb4a0f7c03fe2f65f65e6a7c1334a3` |
| 4,194,304 | 4275 | 3822 | 10153 | `2b07811057df887086f06a67edc6ebf911de8b6741156e7a2eb1416a4b8b1b2e` |
| 4,194,305 | 4474 | 4179 | 11012 | `531ef95c6edca947da4eaf0d44847656d65de39c406d1cf4b2e003c112228773` |
| 8,388,607 | 7974 | 7020 | 21165 | `aad2e08217b328013c0f8020ad65300dd3d6181ac21487f83129282375d0d222` |
| 8,388,608 | 8286 | 6707 | 20277 | `7d212b9c884f5c77896de960ae17cc341cda43b14d6a971f34ca29ebd4badf7f` |
| 8,388,609 | 7968 | 7009 | 11363 | `241ca9a8e51ef578c06db1c5ed27d8018eb6515d3427ca9b9a84d5e93bcce2ae` |
| 9,437,189 | 8918 | 8914 | 11881 | `231d43c9c18d74b1324d9f2157d69359d7e719a7752e161069ee01a94702600c` |

All three endpoints reported progress at the expected 4 MiB offsets and the actual last byte. The 9,437,189-byte source arrived in three reads. A zero-byte file used none. We adopted 4 MiB to stay below the Core's 8 MiB command limit and an initial 8 MiB confirmation point because two full reads already took several seconds on these routes. The harness declined first at and above that point, verified no destination process ran, then accepted once. Each endpoint also reused a fresh cache entry and protected a modified local copy while refetching the unchanged original. A separate local two-Core loopback ran the same eight lengths.

## Automated failures and remaining work

The six [transfer tests](../../tests/transfer.test.js) use a simulated CLI for deterministic failures. They cover short output with success, the truncation flag, wrong bytes, nonzero exit, source mutation, cancellation, competing downloads, an edited copy and lease ownership. They do not replace the real endpoint rows. Clipboard change counts release known leases, then the cache keeps the entry for seven days after use. Uncertain leases and changed bytes survive the sweep. Permanent files use no-replace publication in Downloads.

Open checks include real chooser and progress UI, interrupted transfer and retry, Finder and unsent-draft pastes, cache aging during external use, source reconnect and the final installed candidate.
