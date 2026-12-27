# dbstack

**A portable, DSH-native engineering stack.** dbstack takes engineering methods from [pstack in cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack), preserves an immutable upstream snapshot with provenance, and ships DSH-visible adaptations as separately versioned releases.

> **Current v1.2.0 — portable, no-model runtime self-check.** `node scripts/check-runtime.mjs` now verifies the repository, probes the installed DSH skill provider through the same-install asar-aware runtime, and runs the native preset activation regression. It passes on the tested Windows host: **83/83 skills loaded, 81 model-invocable, 83 user-invocable, all 62 pstack entries model-invocable**, and **3 presets activate**. It makes **zero model calls**, uses no credentials, leaves the installed profile unchanged and does not write DSH skills or settings. The pack still installs **83 skills** and keeps the [v1.0 ledger](docs/reconciliation-v1.0.zh-CN.md): 73 = 56 verified + 7 partial + 5 reference-only + 5 excluded. v1.1's limited flash-lite observations and role repairs remain [published evidence](experiments/flashlite-v1/REPORT.md); they did not upgrade ledger counts. Read the [v1.2.0 verification](docs/verification.zh-CN.md).

[中文说明](README.zh-CN.md) · [Final v1.0 reconciliation](docs/reconciliation-v1.0.zh-CN.md) · [Coverage ledger](docs/coverage.zh-CN.md) · [v1.2.0 verification](docs/verification.zh-CN.md) · [v1.1.0 verification archive](docs/verification-v1.1.0.zh-CN.md) · [v1.0.0 verification archive](docs/verification-v1.0.0.zh-CN.md) · [Native presets](docs/presets.zh-CN.md) · [v0.3.0 verification](docs/verification-v0.3.0.zh-CN.md) · [v0.2.0 verification](docs/verification-v0.2.0.zh-CN.md) · [v0.1.0 verification](docs/verification-v0.1.0.zh-CN.md)

## Try it in an isolated DSH home

Requires Node.js 20 or newer. Tested with DSH `0.4.0-alpha.1` on Windows. There are no npm dependencies.

```powershell
git clone --branch v1.2.0 --depth 1 https://github.com/KingDariaDu/dbstack.git
cd dbstack
node scripts/verify.mjs
node scripts/install.mjs --home D:\temp\dsh-dbstack --dry-run
node scripts/install.mjs --home D:\temp\dsh-dbstack
node scripts/doctor.mjs --home D:\temp\dsh-dbstack --json
```

To check the real installation without a model call, run `node scripts/check-runtime.mjs` (or `npm run check-runtime`); add `--json` for machine-readable output. It finds `dsh.cmd` on `PATH` or via `DBSTACK_DSH_CLI`, and derives the runtime executable and `resources/app.asar` from that installation. For a non-default layout, pass `--dsh-cli`, `--dsh-node`, or `--app-asar`; `--help` lists bounds. Exit `0` means all three checks passed, `2` means a check failed or the runtime could not be verified, and `1` is a usage error. It checks integrity, installed skill loading and preset composition, not LLM behavior.

Without `--home`, the installer targets `$env:DSH_HOME` or `~/.dsh`. It writes only `skills/<name>/`, `dbstack/state.json`, and its backup/transaction folders under that home. It does not edit a DSH profile manifest, install plugins, or touch credentials, sessions, account settings or caches. Whether a running DSH process has reloaded skill discovery is outside the installer's control; restart it and check a real session.

Existing identical skills stay unmanaged. Conflicting untracked skills are never overwritten without `--force`, which backs them up under `dbstack/backups/` so `--uninstall` can restore them. Modified managed skills are preserved by default. See `node scripts/install.mjs --help`.

## What ships and what was verified (v1.0 baseline ledger; v1.1 behavior repairs; v1.2 runtime tooling)

| Component | Shipped and evidenced |
|---|---|
| Curated base | 21 licensed local skills, unchanged from v0.1. Names such as `architect`, `sharpen` and `tdd` remain distinct from their `pstack-*` counterparts. |
| pstack skills | All 60 upstream skills under the `pstack-` namespace: 24 principles, the 18 v0.2 core skills, and the 18 v0.3 skills. **54 `/verified`, six `/partial-adaptation`.** No upstream skill is now unadapted. |
| Six partial DSH skills | `pstack-poteto-mode` (slim mode; main full bundle not ported), `pstack-ketchup` (read-only text catch-up; visuals not verified), `pstack-ketchup-video` (no bundled/verified video renderer), `pstack-make-bot-ui` (no Cursor webhooks/secret-request/Grok wake equivalent), `pstack-recall` (bounded evidence, no cross-chat miner), `pstack-setup-pstack` (advisory routes only, no automatic model assignment). Each `residual` is explicit in the ledger. |
| benny workflows | `pstack-benny-triage` and `pstack-benny-reproduce`: explicitly invoked, permission-gated skill adaptations. The automation pack remains partial: no unattended Slack watcher, status posting, tracker adapter or wake routing is enabled. |
| Optional native presets | `dsh-dbstack` v0.4.0 is a config-only bundle under `plugins/dsh-dbstack/`. It contributes three presets: **DBStack Engineering**, **Poteto Agent (dbstack)**, and **Comment Sicko (dbstack)**. Not installed by the skill installer. v0.4.0 carries the full adapted Comment Sicko contract and removes a blocking host-only Cordis introspection plugin from the Poteto delegate while leaving Engineering's standard tools intact. |
| Seven generated v0.3 methods | `bro`, `in-your-own-words`, `reframe`, `create-verification-skill`, `create-formal-verification-skill`, `maintain-formal-verification-skill`, `statechart` are derived from upstream text with prefixed references. Eleven other v0.3 entrypoints are hand-rewritten for DSH. |
| Runtime loading and activation (v1.0 baseline) | Installed DSH `0.4.0-alpha.1` filesystem provider: 83 candidates, 83 bodies loaded, all 60 pstack skills model- and user-invocable. An isolated web-profile probe activated all three optional presets with no broken listing and no leaked services. That evidence layer itself invoked no model or child model. |
| Small real-model behavior study (new in v1.1) | Separate temporary profiles, only authorized flash-lite low. Three fresh runs per TDD arm: all algorithms correct, skill loaded in 3/3 treatment, test-first red-green 1/3 vs 3/3, strict complete TDD 1/3 vs 2/3; no accuracy gain is claimed. [Report](experiments/flashlite-v1/REPORT.md) records deviations. The first real Poteto delegation failed waiting for `tool-cordis` and is discarded as behavior evidence; the repaired bundle succeeded in a new session. Comment Sicko met the edit and deletion-count checks 3/3 but missed an opening-signature or report-boundary part of its full contract in two runs, so complete compliance was 1/3. |
| Installed-runtime self-check (new in v1.2) | `node scripts/check-runtime.mjs` performs three read-only checks without a model: repository verification; the installed DSH filesystem provider reports **83/83** loaded, **81** model-invocable, **83** user-invocable, **62/62** pstack entries model-invocable, with only the two curated user-only skills hidden from the model; and the isolated native-preset regression reports **1 test, 1 passed, 0 failed, 0 skipped**. JSON records `modelCalls: 0` and `writesToInstalledProfileOrSkills: false`. |
| Installer, doctor, tests | Offline and isolated-home installs cover all 83 skills, doctor, a byte-identical second run, conflict/backup/restore, managed update and local-edit protection. The ordinary Node suite deliberately keeps its two asar-provider and one CLI-activation cases opt-in; the executable self-check supplies real-runtime evidence without changing those test defaults. |
| Final reconciliation | Every one of the 73 ledger items has a settled status and evidence or an explicit exclusion reason. Five reference groups stay reference-only; five upstream-explicit external items stay unvendored. Seven partials retain their limits. See [the reconciliation](docs/reconciliation-v1.0.zh-CN.md). |
| Maintenance | `node scripts/check-upstream.mjs` compares the pin read-only with upstream `main`; drift exits 3 and never changes files. `node scripts/check-runtime.mjs` is the installed-runtime regression; `verify.mjs` and the tests enforce the final ledger, and the privacy scan includes `experiments/`. The optional preset bundle is its own `0.4.0` component inside stack `1.2.0`. |
| Companion | [dsh-persistent-mode v0.7.0](https://github.com/KingDariaDu/dsh-persistent-mode) stays in its own repository and release. dbstack references it but never auto-installs it. |

### Optional native presets — install deliberately

The skill installer does **not** install the bundle. On a trusted local checkout, an explicit prompt such as `从 D:\tools\dbstack\plugins\dsh-dbstack 安装本地插件包，装完重启` can be handled through DSH's Plugin Manager `install_bundle` target. Use your actual absolute checkout path. Then restart the Host (client refresh alone is not enough for a newly loaded Host bundle), open a new session, and select a dbstack preset. See [native presets](docs/presets.zh-CN.md).

- **DBStack Engineering** is a full coding agent composition with two extra, opt-in delegate tools: `poteto_agent` and `comment_sicko`. Existing standard sessions are not modified.
- **Poteto Agent (dbstack)** is told to load `pstack-poteto-mode` through DSH's `skill` tool and load applicable principles as needed before work. v0.4.0 removes unnecessary host introspection from the delegate and retains ordinary coding tools. The mode remains a slim adaptation, so this role is not full upstream Poteto parity; one successful smoke only shows that the slim delegation really runs.
- **Comment Sicko (dbstack)** has read/search, skill loading and file-edit tools with write/apply-patch/read-image disabled. It is instructed to delete only comments within audited scope and never change application code. The tool composition reduces risk; it is not a cryptographic comments-only sandbox. Held-out edits met expectations 3/3, but that does not prove complete compliance at low effort.

## Provenance and boundary

- **Immutable upstream:** exactly the `pstack` directory at cursor/plugins commit `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`, pstack v0.15.51, 643 files, MIT. It stays untouched under `upstream/pstack/` as provenance, not an installed skill source.
- **Namespaced adaptations:** every adapted upstream skill uses `pstack-<upstream-name>`. The upstream `disable-model-invocation: true` flag was removed for these DSH entries; provenance, method, license and evidence live in [stack.json](stack.json) and [coverage.json](coverage.json).
- **Runtime boundary:** `/verified` for a skill means DSH accepts, discovers and loads the entrypoint with model invocation enabled. `/verified` for a role means its native preset activated with the intended module composition. `/partial-adaptation` must retain a stated residual. v1.1 appends bounded real-model observations to matching `coverage.json` entries without changing the baseline counts of 56 verified and 7 partial. Neither status nor a small trial says a model always follows the advice or that results match upstream behavior.
- **No wholesale config copy:** credentials, cookies, sessions, private AGENTS rules, account settings, caches and machine exceptions remain local. Third-party licenses are retained. `statechart` carries upstream scripts/references (not tests); its launcher printed usage under Node 24, but TLC/Lean proof execution and its external Java/mise toolchain were not verified.
- **Accounting for the rest:** all 73 items are settled: 56 verified, 7 partial, 5 reference-only and 5 explicitly excluded. The five external references are upstream-declared Cursor/cursor-team-kit features, not pstack sources; alternatives such as curated `de-slop` or `skill-creator` remain separate and are not claimed equivalent. No pending status remains.

## Roadmap and versioning

- **v0.1.0 — portable foundation (released):** curated pack, provenance, integrity checks, installer/doctor.
- **v0.2.0 — pstack core (released):** 42 prefixed adaptations; 41 verified for discovery/load and one partial.
- **v0.3.0 — remaining skills and native collaboration, optional presets, benny workflows (released):** 18 more skill entrypoints; full 60-skill coverage with explicit partials; three activated presets and two partial automation workflows.
- **v1.0.0 — final reconciliation at the locked upstream (released):** every ledger item has a settled disposition and rationale; the release adds the read-only upstream drift checker and regression checks. It preserves the seven partials and five explicit exclusions rather than advertising them as delivered. Upstream changes require a new lock, audit and independently verified release.
- **v1.1.0 — bounded real-model evidence and role repairs (released):** a pre-registered small TDD study, untuned Comment Sicko generalization runs and a real Poteto delegation smoke using authorized SenseNova flash-lite low. Repairs the overly brief Comment persona and the blocking host-only plugin in the Poteto delegate; bundle becomes 0.4.0. Publishes sanitized evidence and discarded failures without upgrading ledger statuses or claiming quality uplift or consistently complete role compliance.
- **v1.2.0 — portable no-model runtime self-check (this release):** adds `scripts/check-runtime.mjs` and its asar-aware probe, plus executable regressions. The command runs repository verification, checks the real installed provider, and activates the optional presets in a temporary `DSH_HOME`, reporting machine-readable evidence with zero model calls. No skills, upstream sources, bundle configuration or ledger dispositions changed; it does not replace the limited v1.1 behavior evidence.

## License

dbstack-authored work is MIT. Curated third-party skills keep their MIT or Apache-2.0 notices. Adapted pstack material is MIT, Copyright (c) 2026 Lauren Tan; each adapted directory includes its license. The checked-in DSH standard-preset template is used only to compose the optional bundle; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

[Issues and feedback](https://github.com/KingDariaDu/dbstack/issues)
