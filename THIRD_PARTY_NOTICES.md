# Third-party notices

dbstack combines original work with third-party skills whose licenses are retained in their respective skill directories. This root notice is an index; it does not replace the license text shipped with each component.

## Upstream pstack snapshot

- Source: `cursor/plugins`, subdirectory `pstack`, v0.15.51, commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`.
- License: MIT, Copyright (c) 2026 Lauren Tan. Full text: [upstream/pstack/LICENSE](upstream/pstack/LICENSE).
- Snapshot: original bytes under `upstream/pstack/`, including its own manifest, docs, agents, automation and skill files. It is not installed by the installer and is not claimed DSH-compatible as raw source.

## Adapted pstack skills (v0.2–v0.3)

The installer carries 62 pstack-derived skills named `pstack-<upstream-name>` (and two benny workflow names) under `skills/`. They are adaptations, not the raw upstream files: all 60 upstream skills are included (42 added in v0.2 and 18 in v0.3), plus two on-demand workflows adapted from the MIT benny automation pack. Of these, 37 skill entries are generated from upstream bodies with prefixed skill references and reviewed descriptions, and 25 are hand-adapted to DSH. All are distributed under pstack's MIT license, Copyright (c) 2026 Lauren Tan; each adapted directory contains the upstream LICENSE. The `pstack-statechart` adaptation also carries the upstream MIT-licensed TypeScript scripts/reference files it invokes (the upstream test tree is omitted). Provenance, adaptation method, and verification boundary are recorded in `stack.json` and `coverage.json`. Nothing in the MIT root license overrides these notices. `pstack-poteto-mode` is a partial DSH rewrite, not the complete upstream Poteto bundle; the benny automations are not ported as unattended services.

## Extracted DSH preset template (optional bundle only)

- Source: DSH `@deepseek-ai/dsh-web-app` v0.4.0-alpha.1, `presets/standard.patch.yml` from the installed DSH distribution.
- License metadata: MIT (`license: MIT` in the installed DSH desktop and dsh-web-app package metadata; desktop author metadata names Hangzhou DeepSeek Artificial Intelligence Co., Ltd.).
- Stored as `scripts/templates/dsh-standard-plugins.v0.4.0-alpha.1.yml` to compose the optional `dsh-dbstack` bundle's preset module lists and adapted roles. It is configuration reference, not a modified DSH application or an independent DeepSeek plugin release. DSH names are used only to identify compatibility; no endorsement is claimed.

## Bundled skills

| Origin | License | Skills |
|---|---|---|
| dbstack-authored | MIT (root LICENSE) | `dsh-client-plugin-bundle-verification`, `dsh-run-code-script-authoring`, `engineering-loop`, `sharpen` |
| Nagi Studio, Copyright (c) 2026 Nagi Studio | MIT | `architect`, `checkup`, `de-slop`, `prove-it`, `tidy` |
| Matt Pocock, Copyright (c) 2026 Matt Pocock | MIT | `ask-matt`, `code-review`, `codebase-design`, `diagnosing-bugs`, `domain-modeling`, `grill-me`, `grill-with-docs`, `grilling`, `handoff`, `implement`, `prototype`, `research`, `retro`, `setup-matt-pocock-skills`, `tdd`, `teach`, `to-questionnaire`, `to-spec`, `to-tickets`, `triage`, `wait-what`, `writing-for-agents` |
| Anthropic, Copyright 2026 Anthropic PBC | Apache-2.0 | `skill-creator` |
| Microsoft, derived from `microsoft/playwright-cli` and adapted for the Codex skill collection | Apache-2.0; preserve the upstream NOTICE | `playwright` |
| Apache-2.0, publisher/copyright not stated in the supplied license | Apache-2.0 | `frontend-design`, `security-best-practices` |

Exact per-skill origin, license and bundled digest fields are in [stack.json](stack.json); source audit is in [inventory/local-assets.json](inventory/local-assets.json). The 21 curated local skills retain their supplied third-party files byte-for-byte where those were third-party work. The two self-authored DSH skills were sanitized to replace machine-local path examples; their inventory entries record the change. The separate pstack adaptations, and their modifications, are described above.

## Excluded local assets

`find-skills` (no clear license basis found), `read-pc-config-env` (machine-specific, with spoofed-hardware details) and `reverse-engineer-anything` (license not established) were not copied. Exclusions and reasons are recorded in the inventory; exclusion is not a legal conclusion about the original authors.


v1.9 adds the first bounded Matt Pocock adaptation, `wait-what`, under the same frozen-source MIT copyright. The original 24 local-asset inventory remains closed; the new pilot is tracked in `audit/mattpocock-coverage.json` with its source, license and verification evidence.

v1.10 adds four more bounded Matt Pocock adaptations: `prototype`, `research`, `retro` and `writing-for-agents`, under the same frozen-source MIT copyright. Their SKILL changes and preserved support files are recorded in `audit/mattpocock-coverage.json` and the M5 review. `pr` is not copied because a nested `show-me` attribution needs its own license/notice check; `wizard` and `improve-codebase-architecture` are review-only references. The original 24 local-asset inventory remains closed.

v1.11 adds five more bounded Matt Pocock adaptations from the same frozen MIT source: `to-spec`, `to-tickets`, `triage`, `implement`, and `ask-matt`. Each carries the root MIT text and a specific DSH execution boundary; `triage` preserves both upstream reference documents, while `ask-matt` intentionally omits the unsupported slash-command-oriented `PHASE-BOUNDARIES.md`. No upstream script, model behavior, live tracker write or external integration was verified.


v1.12 adds four more bounded Matt Pocock user-invoked adaptations under the same frozen-source MIT copyright: `grill-me`, `handoff`, `teach` and `to-questionnaire`. Each carries the root MIT text and `agents/openai.yaml`; `teach` also preserves the three upstream format files. Their DSH boundaries cover local learning/handoff/questionnaire drafting and a truthful grilling alias; no automatic external send, course-quality claim, measured redaction guarantee or background session was tested. `pr` is not copied or installed: the inherited show-me template portion’s independent permission/notice coverage remains unresolved, so it stays reference-only. The original 24 local-asset inventory remains closed.
