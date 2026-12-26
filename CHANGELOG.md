# Changelog

All milestones are separate releases. `captured` or `planned` does not mean implemented or verified.

## [v0.3.0] — 2026-12-26 — Remaining pstack skills, native role presets, and benny workflows

### Added

- All remaining 18 upstream skills adapted under `pstack-*`: seven generated from upstream bodies (`bro`, `in-your-own-words`, `reframe`, `create-verification-skill`, `create-formal-verification-skill`, `maintain-formal-verification-skill`, `statechart`) and eleven hand-adapted (`arena`, `automate-me`, `interrogate`, `ketchup`, `ketchup-video`, `maintain-verification-skill`, `make-bot-ui`, `recall`, `setup-pstack`, `swarm`, `teach`). The full 60 upstream skills now have DSH-visible entrypoints.
- `scripts/build-pstack-v03.mjs` for deterministic revision of the seven derived skills and upstream license files. `pstack-statechart` includes the upstream MIT scripts and references needed at runtime, excluding upstream tests; its external TLC/Lean toolchain is not bundled.
- Two on-demand DSH workflows adapted from the benny automation pack: `pstack-benny-triage` and `pstack-benny-reproduce`. They are explicit, permission-gated steps, not an unattended bot.
- An optional, config-only DSH native preset bundle at `plugins/dsh-dbstack/`: DBStack Engineering, Poteto Agent (dbstack), and Comment Sicko (dbstack). `scripts/build-dsh-bundle.mjs` builds it from the checked-in DSH `0.4.0-alpha.1` standard-preset template; the skill installer never installs the bundle automatically.
- Explicit coverage for both upstream agent roles, the benny automation pack, and the remaining skills. `residual` limits are stated for every partial adaptation; evidence records what was actually observed at runtime.

### Verified at this milestone

- Installed DSH `0.4.0-alpha.1` filesystem provider in its asar-capable runtime discovered 83 candidates and loaded 83 skill bodies with no missing or unexpected entries. All 60 `pstack-*` skills were model- and user-invocable; all 83 were user-invocable. **54 skill entrypoints are verified and six are partial.**
- A real DSH CLI started an isolated web profile in a temporary `DSH_HOME` with the optional bundle and a read-only probe. All three presets listed with the intended module compositions, no broken entry, and empty `leakedServices`. Both native roles are verified for activation; no model or child agent was invoked.
- Isolated CLI acceptance: dry-run read-only planned 83; fresh install changed 83; doctor checked 83 with zero issues; second install changed 0 with byte-identical 19764-byte state; uninstall returned to zero managed skill directories and removed state. Conflict/backup/restore and managed-update tests remain green.
- Default Node suite: 9 passed, 0 failed, 3 opt-in skips. The real preset activation test was run with `DBSTACK_DSH_CLI` and passed. The real provider probe was executed separately with the installed asar-capable module; its equivalent tests remain opt-in in ordinary Node.
- Does not claim model-behaviour compliance, full Poteto parity, a completed Comment Sicko coding run, TLC/Lean proof execution, or verified third-party video rendering. Each gap is explicit in the coverage ledger and [v0.3 verification](docs/verification.zh-CN.md).

### Coverage and compatibility

- Ledger: 73 items; 63 have adaptation pointers (60 skills, two native role presets, one automation pack): **56 verified, seven partial**. The remaining ten are five explicit external references and five reference groups, not bundled capabilities.
- Partial skill list: `pstack-poteto-mode`, `pstack-ketchup`, `pstack-ketchup-video`, `pstack-make-bot-ui`, `pstack-recall`, `pstack-setup-pstack`. `automation:benny` is also partial. `pstack-poteto-help` is refreshed for the v0.3 ecosystem.
- Curated 21 skills and the immutable pstack v0.15.51 snapshot are unchanged. Optional presets need explicit installation and a Host restart/new session; existing standard profiles are not overwritten.

## [v0.2.0] — 2026-12-26 — DSH-native pstack core

### Added

- 42 DSH-visible pstack adaptations under the `pstack-` prefix: all 24 principles and 18 core workflows. Curated names stay unchanged; upstream is still the immutable raw snapshot.
- Provenance and coverage for each adaptation: upstream name/path, adaptation method, license, evidence timestamp, and per-item boundary. 41 entry points are verified for DSH discovery/load; `pstack-poteto-mode` is partial with its missing upstream bundle documented.
- Reproducible `scripts/build-pstack-v02.mjs` for the 30 upstream-derived skills. Twelve skills were hand-adapted for DSH where Cursor-specific tools had no honest direct equivalent.
- Portable `pstack-show-me-your-work` Node logger with single-line sanitization, spreadsheet-formula guarding, a first-use header, and append-only behavior; tested from the actual script path. The Bash helper is not shipped as a DSH command.
- Opt-in real-runtime test in `tests/pstack-v02.test.mjs` plus stronger verifier rules for verified and partial coverage.

### Verified at this milestone

- Installed DSH 0.4.0-alpha.1 filesystem provider in its asar-capable runtime discovered 63 candidates and loaded 63 bodies from `skills/`. All 42 pstack entries were model- and user-invocable; the two existing user-only curated skills were not mislabelled.
- Default Node suite: 6 passed, 1 explicitly skipped (the target-runtime probe needs DSH's asar-aware module loader). The runtime probe was executed separately with the installed module; see [v0.2 verification](docs/verification.zh-CN.md).
- Actual isolated CLI run in a temporary home: dry-run planned 63; install installed 63; doctor checked 63 with no issues; second install produced changed 0 with byte-identical state; uninstall removed managed copies. Existing upgrade, conflict, backup, and local-edit tests remain green.
- This proves source provenance, DSH discovery/load, and installer behavior. It is not an LLM-compliance or behavioral-quality evaluation. No actual fresh GUI session or other platform is claimed for v0.2.

### Still open

- `pstack-poteto-mode` is intentionally slim: original 19 playbooks, worker/complaint helper, and Bun/GitHub watch-pr automation are not ported.
- No other upstream skill is silently counted as adapted. The remaining 18 skills, original agent roles, benny equivalent, and external references keep their ledger disposition for v0.3+ or v1.0.
- No automatic plugin installation and no copy of personal DSH configuration.

## [v0.1.0] — 2026-12-26 — Portable foundation

### Added

- Audited, license-preserving source pack of 21 DSH single-level engineering skills from 24 local assets; exclusions documented.
- MIT-licensed dbstack foundation with third-party attribution and a provenance ledger mapping all 73 items in pinned pstack v0.15.51.
- Zero-dependency Node installer with dry-run, conflict refusal, backups, --force replacement, managed upgrades, local-edit protection, idempotence, rollback, doctor and restore-on-uninstall.
- Repository verifier, private-data scanner, and Node integration tests using isolated DSH_HOME directories.
- Companion metadata referencing dsh-persistent-mode v0.7.0 without auto-install.

### Verified in this milestone

- See [v0.1.0 verification](docs/verification.zh-CN.md) for exact commands and recorded results.
- Installer behavior verified in temporary homes; not a claim that the user’s running DSH process loaded these skills.

### Not yet delivered

- No pstack skill, role or automation has been adapted or behavior-verified for DSH in v0.1.0; the raw upstream snapshot is source material only.
- No cross-platform DSH runtime test and no automatic DSH plugin installation.
- pstack fusion continues in v0.2 and later releases.
