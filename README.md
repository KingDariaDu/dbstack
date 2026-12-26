# dbstack

**A portable, DSH-native engineering stack.** dbstack takes engineering methods from [pstack in cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack), preserves an immutable upstream snapshot with provenance, and ships DSH-visible adaptations as separately versioned releases.

> **v0.3.0 — DSH-native skills, optional role presets, and benny workflows.** The pack installs **83 skills**: 21 curated skills, all **60 adapted pstack skills**, and two partially adapted benny workflows. The installed DSH filesystem provider discovered and loaded all 83. **54 skill entrypoints are verified for discovery/load; six are explicitly partial.** A separate, optional `dsh-dbstack` preset bundle adds DBStack Engineering with the Poteto Agent and Comment Sicko delegates; all three presets activated in an isolated profile. **56 coverage items are verified and seven are partial in total; verification is runtime loading/activation, not an LLM-behaviour or full-parity evaluation.**

[中文说明](README.zh-CN.md) · [Coverage ledger](docs/coverage.zh-CN.md) · [v0.3.0 verification](docs/verification.zh-CN.md) · [Native presets](docs/presets.zh-CN.md) · [v0.2.0 verification](docs/verification-v0.2.0.zh-CN.md) · [v0.1.0 verification](docs/verification-v0.1.0.zh-CN.md)

## Try it in an isolated DSH home

Requires Node.js 20 or newer. Tested with DSH `0.4.0-alpha.1` on Windows. There are no npm dependencies.

```powershell
git clone --branch v0.3.0 --depth 1 https://github.com/KingDariaDu/dbstack.git
cd dbstack
node scripts/verify.mjs
node scripts/install.mjs --home D:\temp\dsh-dbstack --dry-run
node scripts/install.mjs --home D:\temp\dsh-dbstack
node scripts/doctor.mjs --home D:\temp\dsh-dbstack --json
```

Without `--home`, the installer targets `$env:DSH_HOME` or `~/.dsh`. It writes only `skills/<name>/`, `dbstack/state.json`, and its backup/transaction folders under that home. It does not edit a DSH profile manifest, install plugins, or touch credentials, sessions, account settings or caches. Whether a running DSH process has reloaded skill discovery is outside the installer's control; restart it and check a real session.

Existing identical skills stay unmanaged. Conflicting untracked skills are never overwritten without `--force`, which backs them up under `dbstack/backups/` so `--uninstall` can restore them. Modified managed skills are preserved by default. See `node scripts/install.mjs --help`.

## What ships in v0.3.0

| Component | Shipped and evidenced |
|---|---|
| Curated base | 21 licensed local skills, unchanged from v0.1. Names such as `architect`, `sharpen` and `tdd` remain distinct from their `pstack-*` counterparts. |
| pstack skills | All 60 upstream skills under the `pstack-` namespace: 24 principles, the 18 v0.2 core skills, and the 18 v0.3 skills. **54 `/verified`, six `/partial-adaptation`.** No upstream skill is now unadapted. |
| Six partial DSH skills | `pstack-poteto-mode` (slim mode; main full bundle not ported), `pstack-ketchup` (read-only text catch-up; visuals not verified), `pstack-ketchup-video` (no bundled/verified video renderer), `pstack-make-bot-ui` (no Cursor webhooks/secret-request/Grok wake equivalent), `pstack-recall` (bounded evidence, no cross-chat miner), `pstack-setup-pstack` (advisory routes only, no automatic model assignment). Each `residual` is explicit in the ledger. |
| benny workflows | `pstack-benny-triage` and `pstack-benny-reproduce`: explicitly invoked, permission-gated skill adaptations. The automation pack remains partial: no unattended Slack watcher, status posting, tracker adapter or wake routing is enabled. |
| Optional native presets | `dsh-dbstack` v0.3.0 is a config-only bundle under `plugins/dsh-dbstack/`. It contributes three presets: **DBStack Engineering**, **Poteto Agent (dbstack)**, and **Comment Sicko (dbstack)**. Not installed by the skill installer. |
| Seven generated v0.3 methods | `bro`, `in-your-own-words`, `reframe`, `create-verification-skill`, `create-formal-verification-skill`, `maintain-formal-verification-skill`, `statechart` are derived from upstream text with prefixed references. Eleven other v0.3 entrypoints are hand-rewritten for DSH. |
| Verification runtime | Installed DSH `0.4.0-alpha.1` filesystem provider: 83 candidates, 83 bodies loaded, all 60 pstack skills model- and user-invocable. An isolated web-profile probe activated all three optional presets with no broken listing and no leaked services. No paid model or child model was invoked. |
| Installer, doctor, tests | Offline and isolated-home installs cover all 83 skills, doctor, a byte-identical second run, conflict/backup/restore, managed update and local-edit protection. Real-runtime checks are opt-in because system Node may not import asar modules. |
| Companion | [dsh-persistent-mode v0.7.0](https://github.com/KingDariaDu/dsh-persistent-mode) stays in its own repository and release. dbstack references it but never auto-installs it. |

### Optional native presets — install deliberately

The skill installer does **not** install the bundle. On a trusted local checkout, an explicit prompt such as `从 D:\tools\dbstack\plugins\dsh-dbstack 安装本地插件包，装完重启` can be handled through DSH's Plugin Manager `install_bundle` target. Use your actual absolute checkout path. Then restart the Host (client refresh alone is not enough for a newly loaded Host bundle), open a new session, and select a dbstack preset. See [native presets](docs/presets.zh-CN.md).

- **DBStack Engineering** is a full coding agent composition with two extra, opt-in delegate tools: `poteto_agent` and `comment_sicko`. Existing standard sessions are not modified.
- **Poteto Agent (dbstack)** is told to load `pstack-poteto-mode` and its principles through DSH's `skill` tool before work. The mode remains a slim adaptation, so this role is not full upstream Poteto parity.
- **Comment Sicko (dbstack)** has read/search, skill loading and file-edit tools with write/apply-patch/read-image disabled. It is instructed to delete only comments within audited scope and never change application code. The tool composition reduces risk; it is not a cryptographic comments-only sandbox.

## Provenance and boundary

- **Immutable upstream:** exactly the `pstack` directory at cursor/plugins commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`, pstack v0.15.51, 643 files, MIT. It stays untouched under `upstream/pstack/` as provenance, not an installed skill source.
- **Namespaced adaptations:** every adapted upstream skill uses `pstack-<upstream-name>`. The upstream `disable-model-invocation: true` flag was removed for these DSH entries; provenance, method, license and evidence live in [stack.json](stack.json) and [coverage.json](coverage.json).
- **Runtime boundary:** `/verified` for a skill means DSH accepts, discovers and loads the entrypoint with model invocation enabled. `/verified` for a role means its native preset activated with the intended module composition; no child model was called. `/partial-adaptation` must retain a stated residual. Neither status says a model follows the advice or that results match upstream behavior.
- **No wholesale config copy:** credentials, cookies, sessions, private AGENTS rules, account settings, caches and machine exceptions remain local. Third-party licenses are retained. `statechart` carries upstream scripts/references (not tests); its launcher printed usage under Node 24, but TLC/Lean proof execution and its external Java/mise toolchain were not verified.
- **Accounting for the rest:** the 73-item ledger includes the five explicit upstream external references and five reference groups. They are preserved as pointers or needs-capability-review, not claimed as bundled capabilities.

## Roadmap and versioning

- **v0.1.0 — portable foundation (released):** curated pack, provenance, integrity checks, installer/doctor.
- **v0.2.0 — pstack core (released):** 42 prefixed adaptations; 41 verified for discovery/load and one partial.
- **v0.3.0 — remaining skills and native collaboration, optional presets, benny workflows (this release):** 18 more skill entrypoints; full 60-skill coverage with explicit partials; three activated presets and two partial automation workflows.
- **v1.0 — final reconciliation at the locked upstream:** revisit the remaining external references and gaps, decide which can be verified or must stay explicitly unavailable, and record maintenance evidence. A planned item is never advertised as shipped. Upstream changes require a new lock and audit.

## License

dbstack-authored work is MIT. Curated third-party skills keep their MIT or Apache-2.0 notices. Adapted pstack material is MIT, Copyright (c) 2026 Lauren Tan; each adapted directory includes its license. The checked-in DSH standard-preset template is used only to compose the optional bundle; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

[Issues and feedback](https://github.com/KingDariaDu/dbstack/issues)
