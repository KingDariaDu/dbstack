# dbstack

**A portable, DSH-native engineering stack.** dbstack starts from the engineering methods in [pstack in cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack), keeps an immutable upstream snapshot with full provenance, and delivers reviewed capabilities as separately versioned releases.

> **v0.1.0 — Portable foundation.** Twenty-one licensed engineering skills from this machine, a dependency-free installer/doctor with backup, rollback and idempotence, and a complete ledger for the pinned pstack source. **No pstack skill has yet been adapted or verified as DSH-native in v0.1.0.** The original upstream is bundled for preservation, not advertised as an installable DSH pack.

[中文说明](README.zh-CN.md) · [Coverage ledger](docs/coverage.zh-CN.md) · [v0.1.0 acceptance evidence](docs/verification.zh-CN.md)

## Try it in an isolated DSH home

Requires Node.js 20 or newer. The current tested DSH version is `0.4.0-alpha.1`. No `npm install` is needed.

```powershell
git clone https://github.com/KingDariaDu/dbstack.git
cd dbstack
node scripts/verify.mjs
node scripts/install.mjs --home D:\temp\dsh-dbstack --dry-run
node scripts/install.mjs --home D:\temp\dsh-dbstack
node scripts/doctor.mjs --home D:\temp\dsh-dbstack --json
```

Without `--home`, the target is `$env:DSH_HOME` or `~/.dsh`. The installer writes only `skills/<name>/`, `dbstack/state.json`, and its backup/transaction folders under the chosen home. It does not edit the DSH profile manifest, plugins, credentials, sessions, account settings, or caches.

Existing identical skills stay unmanaged. A conflicting untracked skill is never overwritten without `--force`, which first backs it up under `dbstack/backups/` so `--uninstall` can restore it. Locally modified managed skills are preserved by default. `--dry-run`, `--uninstall`, `--force`, `--json`, and `--home` are supported; see `node scripts/install.mjs --help`.

## What is in v0.1.0

- **Included skills:** 21 DSH single-level skills under `skills/`, with provenance and license in [stack.json](stack.json). Third-party skill bodies are unmodified. Two dbstack-authored skills had machine-specific path examples replaced with placeholders.
- **Audit:** all 24 local skills were accounted for in [inventory/local-assets.json](inventory/local-assets.json). Three stay out: two lacked a clear redistribution basis and one contains machine-specific information.
- **Upstream:** exactly the `pstack` directory of `cursor/plugins` at commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`, upstream pstack v0.15.51, 643 files, MIT. Location and hash policy: [upstream/UPSTREAM.json](upstream/UPSTREAM.json).
- **Coverage:** [coverage.json](coverage.json) accounts for every pinned upstream skill, principle, agent, automation pack, explicit external pointer and reference group. Counts are 60 skills (24 principles), 2 agents, 1 automation pack, 5 explicit externals, 5 references. `captured` is not `adapted` or `verified`; currently zero adaptations have passed verification.
- **Installer, doctor and tests:** plain Node ESM, no runtime dependencies; see [scripts](scripts/) and [tests](tests/).
- **Companion:** [dsh-persistent-mode v0.7.0](https://github.com/KingDariaDu/dsh-persistent-mode) remains a separate repository and release. It is referenced, not auto-installed.

## Version roadmap

Each milestone is independently committed, tagged, released and pushed, with evidence recorded in [CHANGELOG.md](CHANGELOG.md).

- **v0.1 — Portable foundation:** this release.
- **v0.2 — Engineering methods:** DSH-native adaptation and verification of `poteto-mode`, the 24 principles and core workflows.
- **v0.3 — Collaboration and automation:** DSH-native roles, parallel work, verification workflows and an equivalent of the Cursor-specific benny automation pack where DSH supports it.
- **v1.0 — Verified fusion:** every item at the pinned upstream revision has a disposition; every adapted item has real verification; remaining gaps are explicit, not silently omitted.

Upstream changes will be audited at new pinned revisions. A one-time copy is not ownership or a promise of perpetual freshness. See [maintenance and provenance](docs/maintenance.zh-CN.md).

## Licensing and privacy boundary

dbstack-authored work is MIT. Third-party material retains its own MIT or Apache-2.0 license and attribution; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The upstream pstack snapshot remains MIT, Copyright (c) 2026 Lauren Tan. Do not copy a personal `.dsh` directory: credentials, sessions, logs, account configuration and machine-specific rules are deliberately outside this repository.
