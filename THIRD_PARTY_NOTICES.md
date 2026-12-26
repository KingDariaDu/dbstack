# Third-party notices

dbstack combines original work with third-party skills whose licenses are retained in their respective skill directories. This root notice is an index; it does not replace the license text shipped with each component.

## Upstream pstack snapshot

- Source: `cursor/plugins`, subdirectory `pstack`, v0.15.51, commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`.
- License: MIT, Copyright (c) 2026 Lauren Tan. Full text: [upstream/pstack/LICENSE](upstream/pstack/LICENSE).
- Snapshot: original bytes under `upstream/pstack/`, including its own manifest, docs, agents, automation and skill files. Not installed by the v0.1 installer and not claimed DSH-compatible.

## Bundled skills

| Origin | License | Skills |
|---|---|---|
| dbstack-authored | MIT (root LICENSE) | `dsh-client-plugin-bundle-verification`, `dsh-run-code-script-authoring`, `engineering-loop`, `sharpen` |
| Nagi Studio, Copyright (c) 2026 Nagi Studio | MIT | `architect`, `checkup`, `de-slop`, `prove-it`, `tidy` |
| Matt Pocock, Copyright (c) 2026 Matt Pocock | MIT | `code-review`, `codebase-design`, `diagnosing-bugs`, `domain-modeling`, `grill-with-docs`, `grilling`, `setup-matt-pocock-skills`, `tdd` |
| Anthropic, Copyright 2026 Anthropic PBC | Apache-2.0 | `skill-creator` |
| Microsoft, derived from `microsoft/playwright-cli` and adapted for the Codex skill collection | Apache-2.0; preserve the upstream NOTICE | `playwright` |
| Apache-2.0, publisher/copyright not stated in the supplied license | Apache-2.0 | `frontend-design`, `security-best-practices` |

Exact per-skill origin, license and bundled digest fields are in [stack.json](stack.json); source audit is in [inventory/local-assets.json](inventory/local-assets.json). Third-party skill files are retained byte-for-byte with their supplied license material. The two self-authored DSH skills were sanitized to replace machine-local path examples; their inventory entries record the change.

## Excluded local assets

`find-skills` (no clear license basis found), `read-pc-config-env` (machine-specific, with spoofed-hardware details) and `reverse-engineer-anything` (license not established) were not copied. Exclusions and reasons are recorded in the inventory; exclusion is not a legal conclusion about the original authors.
