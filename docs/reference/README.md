# Offline development references

These snapshots document the host interfaces and previous implementation discussed in [the research notes](../research.md). The installable package lives in [mods/file-actions](../../mods/file-actions/). Only that directory belongs in the Herdr App mods folder. The archived TUI code uses a different client, runtime and test environment.

## Herdr App 0.1.21

Upstream [herdrdev/herdr-app at 4e6c8b3](https://github.com/herdrdev/herdr-app/tree/4e6c8b3b3a146925aeae9069d4c06d328c2c44a1) · [Apache-2.0 license](herdr-app-0.1.21/LICENSE) · [Upstream application notices](https://github.com/herdrdev/herdr-app/blob/v0.1.21/THIRD-PARTY-NOTICES)

These three files were checked against the Git blobs of the [v0.1.21 tag](https://github.com/herdrdev/herdr-app/tree/v0.1.21).

| Local reference | Upstream file | Git blob ID |
|---|---|---|
| [Mod guide](herdr-app-0.1.21/mod-guide.md) | `defaults/AGENTS.md` | `272d5f98ef78fad1d166c5534814f2e1706a175a` |
| [Herdr API types](herdr-app-0.1.21/herdr.d.ts) | `api/herdr.d.ts` | `635dcc0238dbf75c4158e0a9970c6f01683912dc` |
| [License](herdr-app-0.1.21/LICENSE) | `LICENSE` | `261eeb9e9f8b2b4b0d119366dda99c6fd7d35c64` |

The mod guide has a different filename here so its host-specific instructions stay scoped to the reference material. For a different desktop version, compare the guide and types installed by that version before assuming the interface is unchanged.

## Earlier terminal client

Source [Kys75/redock-codex-setup v0.3.7](https://github.com/Kys75/redock-codex-setup/tree/0d6cb9f532e935676de9e275a7155ed1fecfbf07) · [MIT license for the project's original work](tui-v0.3.7/LICENSE) · [patch notice](tui-v0.3.7/patches/herdr-0.9.5/NOTICE.md) · [Apache-2.0 license for the patch](tui-v0.3.7/patches/herdr-0.9.5/LICENSE.Apache-2.0)

The selected files retain their upstream paths. The [Chinese desktop guide](tui-v0.3.7/docs/desktop-client.zh-CN.md) links to the full Redock tutorial at the original tag in place of two relative links. The TUI patch still targets Herdr 0.9.5. It cannot be applied to Herdr App.

- [Mouse patch and launcher](tui-v0.3.7/patches/herdr-0.9.5/) and [upstream base, patch SHA-256 and modified paths](tui-v0.3.7/patches/herdr-0.9.5/source.json)
- [Local file plugin and installation notes](tui-v0.3.7/plugins/local-files/README.md), [resolver](tui-v0.3.7/plugins/local-files/file_actions.py) and [regression cases](tui-v0.3.7/tests/test_file_actions.py)
- [Remote file component and copy semantics](tui-v0.3.7/plugins/remote-files/README.md), [helper](tui-v0.3.7/plugins/remote-files/remote_files.py) and [regression cases](tui-v0.3.7/tests/test_remote_files.py)

Keep these license files and notices with the snapshots. The top-level [MIT license](../../LICENSE) covers this project's own work. Use [the current tests](../../tests/) to check the desktop mod.
