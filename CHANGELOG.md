# Changelog

All milestones are separate releases. `captured` or `planned` does not mean implemented or verified.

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
