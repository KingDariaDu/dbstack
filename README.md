# dbstack

**A portable, DSH-native engineering stack.** dbstack takes the engineering methods from [pstack in cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack), preserves an immutable upstream snapshot with provenance, and ships DSH-visible adaptations as separately versioned releases.

> **v0.2.0 — DSH-native pstack core.** The pack now installs **63 skills**: 21 curated local engineering skills and **42 pstack adaptations** under the `pstack-` namespace. The installed DSH filesystem provider discovered all 63 and loaded every pstack entry with model invocation enabled. **41 adapted entry points are verified at that boundary; `pstack-poteto-mode` is explicitly partial.** Discovery and loading are not an LLM-compliance evaluation or proof that the full upstream Poteto bundle ran.

[中文说明](README.zh-CN.md) · [Coverage ledger](docs/coverage.zh-CN.md) · [v0.2.0 verification](docs/verification.zh-CN.md) · [v0.1.0 verification](docs/verification-v0.1.0.zh-CN.md)

## Try it in an isolated DSH home

Requires Node.js 20 or newer. Tested with DSH `0.4.0-alpha.1` on Windows. There are no npm dependencies.

```powershell
git clone --branch v0.2.0 --depth 1 https://github.com/KingDariaDu/dbstack.git
cd dbstack
node scripts/verify.mjs
node scripts/install.mjs --home D:\temp\dsh-dbstack --dry-run
node scripts/install.mjs --home D:\temp\dsh-dbstack
node scripts/doctor.mjs --home D:\temp\dsh-dbstack --json
```

Without `--home`, the target is `$env:DSH_HOME` or `~/.dsh`. The installer writes only `skills/<name>/`, `dbstack/state.json`, and its backup and transaction folders under that home. It does not edit the DSH profile manifest, plugins, credentials, sessions, account settings, caches, or the raw upstream snapshot. Whether an already-running DSH process has reloaded skill discovery is outside this installer's control; refresh or restart according to your DSH environment and verify there.

Existing identical skills stay unmanaged. A conflicting untracked skill is never overwritten without `--force`, which backs it up under `dbstack/backups/` so `--uninstall` can restore it. Modified managed skills are preserved by default. See `node scripts/install.mjs --help` for all options.

## What ships in v0.2.0

- **Curated base (21 skills):** the licensed local engineering pack, unchanged from v0.1. Two dbstack-authored skills use portable path placeholders. Provenance is in [stack.json](stack.json) and [inventory/local-assets.json](inventory/local-assets.json).
- **pstack core (42 skills):** all 24 `principle-*` guides and 18 core workflows, each adapted as a separately named `pstack-<upstream-name>` skill. The original local `architect`, `sharpen` and `tdd` remain distinct; the pstack versions are `pstack-architect`, `pstack-sharpen` and `pstack-tdd`.
- **Why the prefix:** it prevents collisions, makes upstream provenance explicit, and lets DSH model visibility be enabled without replacing reviewed local skills. The model-facing flag `disable-model-invocation` was removed from the adapted entries; every pstack adaptation reports `modelInvocable: true` and `userInvocable: true`. The curated `grill-with-docs` and `setup-matt-pocock-skills` remain user-invocable only, as supplied.
- **Adaptation is not a blind copy:** 30 upstream-derived skills were rebuilt with DSH-prefixed references and reviewed descriptions, and the TypeScript reference file was carried along with rewritten principle names. Twelve tool-dependent skills were hand-rewritten for DSH. A portable Node decision-log helper replaces the Bash helper in `pstack-show-me-your-work`.
- **Immutable source:** exactly the `pstack` directory from `cursor/plugins` commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`, upstream pstack v0.15.51, 643 files, MIT, remains untouched at `upstream/pstack/`. It is provenance, not installed as skills. See [upstream/UPSTREAM.json](upstream/UPSTREAM.json).
- **Verified means discoverable and loadable:** against installed DSH `0.4.0-alpha.1`, its filesystem skill provider found 63 candidates in the repo's `skills/` root and returned full bodies for all 63. All 42 pstack entries were model- and user-invocable. The test is opt-in in a plain Node run because an asar-packed host module may need DSH's own runtime to import; the exact probe and boundary are in [v0.2 verification](docs/verification.zh-CN.md).
- **Honest partial:** `pstack-poteto-mode` is a slim DSH-native working mode, not the original 45-file bundle. The upstream 19 playbooks, worker/complaint helper, and Bun/GitHub watch-pr automation are not ported. `pstack-no-comments` and `pstack-show-me-your-work` replace missing Cursor-only roles and tooling with executable fallbacks and disclose when independent review did not run. `pstack-figure-it-out`, `pstack-correct` and `pstack-how` likewise use only capabilities the current DSH session really provides.
- **Coverage still open:** 18 remaining upstream skills, the two original agent roles, and the benny automation equivalent stay planned for later work. External Cursor-only references are accounted for, not claimed as bundled. The [coverage ledger](coverage.json) is the per-item source of truth.
- **Installer, doctor, tests:** dependency-free Node ESM. The v0.2 acceptance ran a fresh isolated install of 63 skills, doctor `checked: 63` with no issues, a second install with `changed: 0` and byte-identical state, then uninstall. A managed upgrade and local-edit protection are also covered by tests. See [CHANGELOG.md](CHANGELOG.md).
- **Companion:** [dsh-persistent-mode v0.7.0](https://github.com/KingDariaDu/dsh-persistent-mode) remains in its own public repository and release. It is referenced, never auto-installed by dbstack.

## Design boundary

dbstack deliberately does not copy an entire `.dsh` directory. Credentials, cookies, accounts, sessions, caches, private AGENTS rules and machine-specific exceptions stay with each user. The public pack contains portable engineering methods and a few optional companion links. Each release is independently committed, tagged, released and pushed; a later planned version is not implied to exist.

## Roadmap

- **v0.1.0 — portable foundation (released):** curated local pack, integrity checks, installer/doctor, immutable upstream and complete accounting.
- **v0.2.0 — DSH-native pstack core (this release):** 42 prefixed adaptations; 41 verified for the discovery/load boundary and one explicitly partial mode.
- **v0.3+ — remaining methods, collaboration and automation:** the 18 remaining skills and DSH-native treatment of roles, parallel review, and automation equivalents. Nothing in that line is claimed shipped here.
- **v1.0 — verified fusion at a future locked upstream:** every item accounted for, every claimed adaptation backed by real evidence, and remaining gaps explicit. Upstream changes require a fresh audit.

## License

dbstack-authored work is MIT. Curated third-party skills keep their own MIT or Apache-2.0 notices. The adapted pstack layer is MIT, Copyright (c) 2026 Lauren Tan; each adapted directory includes that license. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

[Issues and feedback](https://github.com/KingDariaDu/dbstack/issues)
