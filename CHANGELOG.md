# Changelog

All milestones are separate releases. `captured` or `planned` does not mean implemented or verified.

## [v1.14.0] — 2026-12-28 — optional global sliding admission cap and fixed-metadata suppression hooks

### Added

- Opt-in global sliding admission cap in the experimental `dsh-dbstack-github` rule, configured with `DSH_DBSTACK_GITHUB_RATE_LIMIT_MAX` (1..2048) plus `DSH_DBSTACK_GITHUB_RATE_LIMIT_WINDOW_MS` (positive, at most the dedupe window). Both are required together and reuse the absolute `DSH_DBSTACK_GITHUB_DEDUPE_FILE` ledger; absent settings keep the old behavior. The rule counts admitted non-expired receipt timestamps (including future-skewed records), prioritizes same-ID duplicates without charging fresh quota, suppresses a distinct matching ID at the cap without writing a ledger entry or creating a Session, and reopens capacity when the window expires. Native HTTP remains 202; no existing Session is canceled. This is one global repository admission cap, not per-reporter fairness, token smoothing, a queue/retry scheduler, exactly-once processing or external backpressure.
- Optional `createRule(input, {onSuppressed})` hook receives only frozen reason, configured repository and a 16-hex SHA-256 delivery-ID prefix. The rule's `apply` sends rate-limit to `logger.info` and duplicate to `logger.debug` with fixed text. Pure tests verify these calls and no raw ID/issue text. Default real-runtime stdout did not display the info/debug hints, so visible/retained diagnostics are not claimed; no metrics endpoint or suppression ledger entry is added.
- Focused evidence extends `tests/benny-github-webhook.test.mjs` and `tests/benny-github-native-runtime.test.mjs`; README and `pstack-benny-triage` explain the receipt/sliding boundary, global scope, local-clock assumption and host logger visibility limit.

### Changed

- Stack/package **1.14.0**; 97 skills and optional bundle 0.5.0 unchanged. Pstack ledger stays **73 = 61 verified + 2 partial + 5 reference-only + 5 excluded**; only partial `automation:benny` gains two evidence records (pure and isolated native runtime). `skill:make-bot-ui` is unchanged. Both partials retain Slack/live HTTPS edge/tracker posting/repro automation and native IM provisioning gaps. Matt ledger only moves its release pointer to v1.14.0; final 39 dispositions and historical evidence are unchanged.
- Current v1.14 verification and reconciliation docs, v1.13 verification archive and historical reconciliation marker; current-version pins in tests and `scripts/verify.mjs` updated. No real model, external GitHub delivery, provider credentials, installed profile mutation or new authorized-model experiment in this release.
- Verification with bundled Node 24.22.3: pure ingress **13/13**; real isolated native **2/2** (maxAdmissions=1/window=5000 ms: first Session, duplicate and distinct over-cap suppressed/no ledger entry, after receipt window third ID admitted, original ID still deduplicated) with dummy unavailable provider; default `node --test tests/*.test.mjs` = **92 tests, 80 pass, 0 fail, 12 skipped**; `check-runtime.mjs --json` pass with modelCalls 0 and writes false, 97/97 loaded, 84 model-invocable, pstack 62/62, preset 1/1.

## [v1.13.0] — 2026-12-28 — optional durable webhook dedupe and one authorized-model draft completion

### Added

- Opt-in bounded durable delivery-ID dedupe for the experimental `dsh-dbstack-github` bridge, configured by `DSH_DBSTACK_GITHUB_DEDUPE_FILE` (absolute operator-owned path) and optional `DSH_DBSTACK_GITHUB_DEDUPE_WINDOW_MS` (1..2592000000, default 86400000). The ledger stores only ID/time pairs, keeps 2048 recent claims, atomically persists before dispatch is returned, expires claims by native receipt time, and rejects corrupt/oversized/unwritable state with DSH warning and no new Session for that delivery. It is admission at-most-once, not exactly-once or a rate limiter; default behavior remains unlimited duplicate admission.
- `experiments/benny-ingress-v1.13/`: synthetic login fixture, sanitized `evidence.json`, Chinese experiment report, and `tests/benny-github-real-model-evidence.test.mjs`. One authorized `sensenova/sensenova-6.8-flash-lite` low run on isolated DSH 0.4.0-rc.1 completed the visible read-only draft in 218073 ms using four model requests and five read-only/skill tools.
- Current v1.13 verification/reconciliation docs and v1.12 verification archive; rule/README/triage skill now explicitly distinguish default no-dedupe, optional admission dedupe, fail-closed diagnostics, and remaining gaps.

### Changed

- Stack/package **1.13.0**; manifest still 97 skills and optional bundle 0.5.0. Pstack ledger remains **73 = 61 verified + 2 partial + 5 reference-only + 5 excluded**; only `automation:benny` receives evidence (pure rule10/10, real isolated native runtime2/2, static authorized-model evidence1/1). Both partials retained: no Slack, tracker write, live GitHub edge, rate limiter, automatic repro continuation or native IM provisioning.
- `coverage.json` and current docs record the narrower evidence; the Matt ledger releasedBy moves to v1.13.0 but its 39 dispositions and historical v1.12 evidence are unchanged. `scripts/verify.mjs` expects the new release; current-version test pins updated.
- Verification on bundled Node 24.22.3: `node --test tests/*.test.mjs` = **89 tests, 77 pass, 0 fail, 12 skipped**; verify passes; installed runtime self-check passes with modelCalls 0, writes false, 97/97 loaded, 84 model-invocable, pstack62/62, preset1/1. The isolated authorized experiment is separate from the default no-model suite.

## [v1.12.0] — 2026-12-28 — M7 final review and four bounded user-invoked adaptations

### Added

- Four Matt Pocock user-only adaptations under the frozen MIT source, each with upstream `agents/openai.yaml` preserved: `grill-me` (DSH `skill` alias to real `grilling`), `handoff` (redaction-aware handoff draft in the actual OS temp directory), `teach` (stateful local teaching workspace preserving MISSION/RESOURCES/LEARNING-RECORD formats), and `to-questionnaire` (two recipient/need exchanges, then a local Markdown draft, never auto-sent).
- `audit/mattpocock-final-review.json`, `docs/mattpocock-final-review.zh-CN.md`, `tests/mattpocock-final-review.test.mjs`; `docs/reconciliation-v1.12.zh-CN.md`; current v1.12 verification and archived v1.11 verification.

### Changed

- Stack/package 1.12.0, 97 skills (four added). Final Matt ledger: **14 adapted-verified, 8 existing-baseline-retained, 16 reference-only, 1 rejected, 0 accepted-not-yet-adapted**. `engineering/pr` becomes reference-only at final review pending independent license/notice resolution for its inherited show-me template portion; it is not copied or installed. The frozen M2 source decision matrix is preserved as history.
- Real installed DSH 0.4.0-rc.1 packaged provider: **97/97 candidates loaded, 84 model-invocable, 97 user-invocable, pstack 62/62**; hidden 13. Isolated four-skill copy: 4/4 loaded, 0 model-invocable; removing only handoff’s guard exposes only that skill. Verification now checks final-disposition totals, final-review-to-ledger consistency and that reference-only items claim no packaged adaptation.
- Both pstack partials remain unchanged: ledger 73 items / 61 verified / 2 partial. No live model call, upstream installer/script execution, external write or installed-profile change. Evidence is provider loading/policy and static contracts, not model compliance or learning quality.

## [v1.11.0] — 2026-12-28 — M6 tracker/local workflow group: five bounded guidance adaptations

### Added

- Five Matt Pocock user-invoked adaptations under the frozen MIT source: `to-spec` (spec synthesis; local `.scratch/<feature-slug>/spec.md` after approval), `to-tickets` (vertical slices, blockers and local individual ticket files), `triage` (read-and-recommend default, explicit confirmation before recording), `implement` (DSH `skill` for tdd/code-review; commit requires authorization), `ask-matt` (truthful DSH router only over shipped helpers and named unavailable routes). `triage` keeps upstream `AGENT-BRIEF.md` and `OUT-OF-SCOPE.md`; `ask-matt` intentionally omits Claude-specific `PHASE-BOUNDARIES.md`.
- `audit/mattpocock-tracker-flows-review.json`, `docs/mattpocock-tracker-flows-review.zh-CN.md` and `tests/mattpocock-tracker-flows.test.mjs`: per-item hashes, preserved/omitted support, static safety assertions, provider loading and implement guard-removal mutant.
- `docs/reconciliation-v1.11.zh-CN.md`, current v1.11 verification and archived v1.10 verification.

### Changed

- Stack/package 1.11.0, 93 skills. Matt ledger: 10 adapted-verified, 5 accepted-not-yet-adapted, 8 existing-baseline-retained, 15 reference-only, 1 rejected. pstack ledger remains **61 verified + 2 partial**, 73 items; bundle 0.5.0.
- Installed DSH 0.4.0-rc.1 packaged provider: 93 candidates/loaded, 84 model-invocable, 93 user-invocable; hidden nine names (the five new user-only items plus prior four). Isolated five-skill probe: zero model-invocable; removing `implement`'s canonical guard makes only it model-invocable.
- Focused M4–M6 Matt tests 9/9 pass with `DBSTACK_DSH_CLI`; default suite 81 tests / 70 pass / 0 fail / 11 opt-in skips; runtime self-check pass, modelCalls 0. Test fixtures avoid browser-forbidden ephemeral ports, and the frame-decoder test no longer depends on Node-version-specific zstd concatenation behavior.

Scope is static contracts and invocation policy only: no LLM behavior test, real tracker read/write, commit/push/PR or external write. M7 final disposition review is still open.

## [v1.10.0] — 2026-12-28 — M5 review and four bounded DSH adaptations

### Added

- Four DSH-adapted skills under the same frozen Matt Pocock source and MIT license: `prototype` (local-first throwaway artifacts; capture, commits, branches, issues and tracker changes require explicit authorization), `research` (the real asynchronous `subagent` with fresh context, primary-source citations and a Markdown deliverable), `retro` (user-only; loads `writing-for-agents` with the DSH `skill` tool; only current or actually readable session evidence), and `writing-for-agents` (DSH `AGENTS.md` scope and provider skill mechanics).
- `docs/mattpocock-tool-coupled-review.zh-CN.md` and `audit/mattpocock-tool-coupled-review.json`: all seven M5 candidates reviewed. `pr` remains accepted awaiting confirmation of the show-me content's license/notice; `wizard` and `improve-codebase-architecture` stay reference-only. No unverified tool or network behavior is promoted.
- `tests/mattpocock-tool-coupled.test.mjs`: MIT/support provenance, scoped text contracts, ledger reconciliation and an opt-in installed-provider probe for the new four directories plus a guard-removal mutant.

### Changed

- Stack/package version 1.10.0 and 88 skills. The pstack ledger stays 73 items = 61 verified + 2 partial + 5 reference-only + 5 excluded; optional `dsh-dbstack` bundle stays 0.5.0.
- Matt ledger: 5 adapted-verified, 10 accepted-not-yet-adapted, 8 existing-baseline-retained, 15 reference-only, 1 rejected. The original `wait-what` v1.9.0 evidence is preserved.
- Packaged DSH provider verification: 88 candidates, 88 loaded, 84 model-invocable, 88 user-invocable; hidden: `grill-with-docs`, `retro`, `setup-matt-pocock-skills`, `wait-what`. Focused Matt tests 16/16; full default suite 78 tests / 68 pass / 0 fail / 10 opt-in skips; runtime self-check pass, model calls 0.

Verification covers provenance, explicit text boundaries and provider invocation flags only. It does not claim model behavior quality or completion of M6.

## [v1.9.0] — 2026-12-28 — Matt Pocock audit, rc1 invocation probe and wait-what pilot

### Added

- Frozen upstream snapshot/lock for `mattpocock/skills` at `a4351dd7ce7ab86cc94a183efb05abaccbae2470`, MIT; a 39-entry audit matrix plus an eight-incumbent baseline review. The existing eight adapted skills remain unchanged.
- `scripts/probe-matt-invocation.mjs`, its report and opt-in real-runtime tests: 39 upstream policies (24 user-only, 15 model-invocable), two valid independent-axis controls and three malformed-frontmatter negative controls.
- `skills/wait-what`: minimal DSH clarification of optional workspace glossary files, retaining upstream name/description/user-only guard, LICENSE and Codex display manifest.
- Separate `audit/mattpocock-coverage.json`: 1 adapted-verified, 15 accepted-not-yet-adapted, 8 existing-baseline-retained, 14 reference-only, 1 rejected.

### Changed

- Stack/package version 1.9.0, 84 skills; repository verification also validates the Matt ledger, source license equality and evidence pointers. pstack coverage and both partial residuals remain unchanged.
- Current verification, reconciliation, README summaries and plan execution record updated with actual measured results. No live model call, external write, upstream script execution or installed-profile change.

## [v1.8.0] — 2026-12-28 — Experimental native GitHub triage ingress; IM availability evidence (partials retained)

### Added

- `plugins/dsh-dbstack-github/`: an **opt-in, experimental** local DSH bundle/rule for 0.4.0-rc.1. It wraps native `ctx.webhookRuntime.register` after the operator separately installs the official rc1 webhook and GitHub adapter packages. Only signed `issues` `opened`/`reopened` deliveries for one configured repository create a read-only Session named for Benny triage. The allowlisted bounded report is escaped inside an untrusted-data prompt envelope and asks to load `pstack-benny-triage`. Model pinning is optional; enabling can incur model cost.
- `plugins/dsh-dbstack-github/README.md`: operator installation, environment opt-in/secret references, fixed loopback listener, GitHub/HMAC and HTTPS-edge responsibility, Session semantics, cost/dedupe/rate-limit limits, rollback, and isolated test instructions.
- `tests/benny-github-webhook.test.mjs` (7 tests): strict rule config/read-only enforcement, filters, allowlist/truncation, escaped prompt envelope, callback/disposal, bundle opt-in/no bundled secrets, and documentation/skill boundaries.
- `tests/benny-github-native-runtime.test.mjs` (2 opt-in cases when `DBSTACK_DSH_CLI` is set): concatenated zstd session frame decoder with incomplete-tail fixture, and a real isolated DSH rc1 profile using official packages plus this zero-dependency local bundle. The native test covers bad-signature 401, ignored closed/wrong-repo deliveries with no Session, a persisted read-only Session with webhook provenance/prompt/skill tool after a matching event, an intentional nonexistent model route failing `NO_ADAPTER`, and identical redelivery creating a second Session. No live model or real GitHub edge is called.
- `tests/bot-ui-native-im.test.mjs` (1 opt-in DSH probe): installs official `@deepseek-ai/dsh-im-bundle@0.4.0-rc.1` in a temporary home and observes qq/lark platforms, no configured bots, IM service and eight registered tools. It does not provision or authorize a bot or send messages.

### Changed

- `pstack-benny-triage/SKILL.md` documents the opt-in native GitHub draft entry and untrusted report boundaries; `pstack-make-bot-ui/SKILL.md` records the separate official experimental IM possibility and its unverified live-provisioning boundary while retaining v1.7 local relay instructions.
- Stack/npm version **1.8.0**; optional preset bundle stays **0.5.0**, the 83-skill manifest and immutable upstream snapshot/license are unchanged. Ledger counts stay **73 = 61 verified + 2 partial + 5 reference-only + 5 excluded-upstream-external**. Both `automation:benny` and `skill:make-bot-ui` receive appended v1.8 evidence and remain partial; no status promotion or removed residual.
- READMEs, coverage, presets, maintenance, current verification/reconciliation describe v1.8; v1.7 verification and reconciliation are archived.

### Verified / limits

- Focused evidence: rule contracts **7/7 pass**; isolated native GitHub tests **2/2 pass**; isolated IM probe **1/1 pass**. Final default suite without opt-in environment: **62 tests, 55 pass, 0 fail, 7 explicit opt-in skipped**. Verifier passes at 1.8.0 and installed-DSH no-model runtime check PASS (83/83 loaded, isolated preset 1/1). Exact results are in [v1.8 verification](docs/verification.zh-CN.md).
- No live model, external GitHub delivery, tunnel/HTTPS edge, Slack/IM bot authorization or external write. The GitHub bridge has no dedupe/rate limiting and creates a Session per matching delivery; HTTP 202 is not completion; private issue text remains untrusted prompt input. The official IM probe is availability only, not live provisioning or Cursor routine/secret-request/Grok wake parity.

## [v1.7.0] — 2026-12-28 — Standalone loopback bot-UI relay (still partial)

### Added

- `skills/pstack-make-bot-ui/scripts/bot-ui-relay.mjs`: a zero-dependency Node 20+ loopback HTTP relay for 1–12 fixed actions. Strict configuration, environment-only credential names, a script-free form page with random per-instance CSRF tokens, exact Host/Origin checks, bounded form/JSON inputs, one outbound POST with no redirect following, and only HTTP 200 treated as accepted. Unconfirmed attempts append the exact credential-free JSON line and fsync to a local queue before HTTP 502; a queue failure returns 500. There is no automatic retry or drain.
- `skills/pstack-make-bot-ui/examples/relay-config.example.json` and expanded skill guidance for explicit startup, fixed action configuration, secure defaults, delivery outcomes and provider responsibilities.
- `tests/bot-ui-relay.test.mjs`: six default tests using actual loopback HTTP fixtures, temporary queues, and a spawned CLI. Cover strict data validation, header secrecy, only-200 acceptance, redirect/non-200/timeout/closed-receiver behavior, unwritable queues, stale tokens, browser gates and limits, CLI failure handling, an actual click, and the retained partial ledger boundary.

### Changed

- Stack/npm package version **1.7.0**; the optional `dsh-dbstack` bundle stays **0.5.0**, the manifest remains 83 skills, and the immutable upstream snapshot/license is unchanged. Counts stay **73 = 61 verified + 2 partial + 5 reference-only + 5 excluded-upstream-external**. Only `skill:make-bot-ui` gets an appended v1.7 evidence record, and stays partial: no native DSH routine creation, secret-request UI, general inbound webhook, or wake is supplied. `automation:benny` is unchanged.
- READMEs, live coverage/maintenance/preset docs, verification and reconciliation describe v1.7; v1.6 verification and reconciliation are archived and historical navigation links updated.

### Verified / limits

- Focused relay tests **6/6 pass**. Final default suite **52 tests, 47 pass, 0 fail, 5 explicit opt-in skipped** on Windows Node v24.15.0. Verifier and installed-runtime no-model self-check PASS (DSH 0.4.0-rc.1, bundled Node v24.22.3, provider 83/83, isolated preset 1/1). Exact outputs are in [v1.7 verification](docs/verification.zh-CN.md).
- No model or real Slack/provider credential calls. Loopback fixtures prove the bounded local relay behavior, not a downstream action, provider contract, wake, unattended execution, or production queue recovery. Existing v1.5 real-tool and v1.6 GitHub/Git Bash observations remain prior-release evidence and were not rerun by this change.
## [v1.6.0] — 2026-12-28 — Poteto working materials and Node-native PR watcher

### Added

- `skills/pstack-poteto-mode/references/dsh-adaptation.md`: explicit upstream-to-DSH mapping and limits for all playbooks, worker roles, Cursor-only assumptions, model routing, and cloud durability. The skill now ships all **22 adapted playbooks**, worker/role material, delegation and comment-audit references, the retained MIT triage guide, and a runnable GitHub PR watcher with read-only worktree audit. Fixed relative cross-references and misleading status wording in adapted playbooks.
- `skills/pstack-poteto-mode/scripts/watch-pr/`: hand-written CLI parsing replaces Commander; strict Node test adapter uses `node:test` in place of `bun:test`, and the GitHub reader gains a narrow injectable process launch seam. Production still uses authenticated `gh`. Bun bootstrap, lockfile and TypeScript runtime dependency are not shipped. `scripts/worktree-audit.sh` remains a read-only git/worktree audit.
- `tests/poteto.test.mjs`: five default tests cover provenance/license, the exact 22-playbook name inventory and rewritten documentation, expected materials/dependencies, forbidden vendor model slugs and broken local references, nested watcher behavior tests, real CLI help/error output, and actual temporary Git Bash worktree classification.

### Changed

- Stack and npm package version **1.6.0**; optional `dsh-dbstack` bundle remains **0.5.0**, the manifest stays at 83 skills, and the immutable upstream snapshot/license is unchanged. Only `skill:poteto-mode` is promoted to verified after adding `release: v1.6.0` evidence; earlier discovery, loading and limited behavior records remain. Coverage is now **73 = 61 verified + 2 partial + 5 reference-only + 5 excluded-upstream-external**: 59 verified skills plus one partial skill, two verified native roles and one partial benny automation. Active README, coverage, preset, maintenance, verification and reconciliation records now disclose v1.6; v1.5 verification/reconciliation are archived.

### Verified / limits

- Focused Poteto tests: **5/5 pass, 0 failed, 0 skipped** on Windows Node 24.15.0. Nested watcher suite: **54 tests, 54 pass, 0 fail**. Real CLI help exits 0; invalid interval/options exits 64 with usage. Authenticated read-only `gh` query for public cli/cli#1 exits 0 and reports merged.
- Real Git Bash fixture: fast-forward merged clean worktree classified `safe`, unmerged clean worktree `review`, tracked dirty worktree `wip:1` / `hold-wip`; all four worktrees remain listed and files untouched. `bash -n` passes. The available Git Bash lacked `jq`, so enriched PR columns fell back to empty and were not validated; no `tsc` typecheck was run (zero shipped TypeScript dependencies).
- Default suite, repository verifier and installed-runtime self-check were rerun; exact final counts and command outputs are recorded in [v1.6 verification](docs/verification.zh-CN.md). No model calls or GitHub writes were performed. These are bounded documentation/tool/watch-fixture checks, not proof of universal playbook compliance, cloud durability, Cursor team-kit parity, Slack wake, or a native remote worker.




## [v1.5.0] — 2026-12-28 — Deterministic ketchup diagrams and captioned video

### Added

- `skills/pstack-ketchup/scripts/ketchup-visual.mjs`: zero-dependency Node validator/layout/SVG renderer plus Edge/Chrome rasterization. Authored connected acyclic facts are limited to 2–6 nodes and at most eight words per label; invalid, disconnected, cyclic, over-dense or unknown input fails explicitly. Emits deterministic 1280×720 SVG and real PNG, never a fabricated screenshot. The skill embeds the actual authored route diagram (`assets/managed-routes.png` and SVG).
- `skills/pstack-ketchup-video/scripts/ketchup-video.mjs`: preflight, plan, render and verify workflow for 1–10 supplied PNG/JPEG pages with single-line author subtitles, explicit label inventories, same-diagram highlights and fade or cut. Uses local Edge/Chrome plus FFmpeg/FFprobe to compose a silent H.264/yuv420p 30 fps 1280×832 MP4, with a dedicated bottom 112 px subtitle strip. Writes/checks a temporary video before publishing; missing tools or failed validation do not yield a claimed success.
- `tests/ketchup.test.mjs`: nine pure tests and two opt-in real-tool integration tests covering facts/schema, deterministic layout, failures, exact word/hold rules, screenshot-text exclusion, authored label inventories and actual rasterization/video verification. Shipped `examples/managed-routes-video.json`, rendered three-page assets, machine report and decoded verification frames provide an independent concrete example.

### Changed

- Rewrote both `pstack-ketchup/SKILL.md` and `pstack-ketchup-video/SKILL.md` around the bundled tools, human visual checks, portable evidence and text fallback when tools are absent. Stack/package version **1.5.0**; the optional `dsh-dbstack` bundle remains **0.5.0**, the 83-skill manifest and immutable upstream lock are unchanged.
- Ledger now **73 = 60 verified + 3 partial + 5 reference-only + 5 excluded-upstream-external**: 58 verified skills and two partial skills, two verified native roles and one partial benny automation. Only `skill:ketchup` and `skill:ketchup-video` are promoted after v1.5 evidence; all earlier evidence and decisions remain. Active tests, coverage/maintenance/preset docs and READMEs now disclose v1.5 rather than stale counts. v1.4 verification/reconciliation are archived.

### Verified / limits

- Focused real-tool suite: **11/11 pass**, no skips, with Chrome/Edge rasterization and Edge + FFmpeg/FFprobe integration. Default full suite on Windows Node 24.15.0: **41 tests, 36 pass, 0 fail, 5 explicit opt-in skips**; real tools were then run separately, not counted as default passes. Repository verifier and installed-runtime self-check PASS without model calls; runtime still reports DSH 0.4.0-rc.1 provider 83/83 loaded and isolated preset activation 1/1.
- Shipped video: **15.600 s, 468 frames**, H.264/yuv420p, 1280×832, 30 fps, silent. Two 300 ms fades contribute eight blended frames excluded from pure holds. Actual decoded pure holds **8.100 / 3.166667 / 4.066667 s** satisfy **8 / 3 / 4 s** required for **23 / 9 / 10** added subtitle-plus-declared-label words. All three actual frames were visually checked at full size and the last frame also at half size.
- Bounded capability, not universal semantic or behavior proof: authored acyclic process diagrams rather than screenshots; explicit labels rather than OCR (undeclared screenshot text is not counted); bitmap inputs, single-line subtitles, fade/cut, no audio or arbitrary animation; Windows toolchain tested. Automated checks use template matching/PTS/subtitle-strip pixel evidence and cannot establish truth or universal readability.

## [v1.4.0] — 2026-12-27 — Managed pstack route policy

### Added

- `skills/pstack-setup-pstack/scripts/pstack-routes.mjs`: a zero-dependency Node CLI and library for nine upstream role names. It normalizes explicit inherit-parent seats, validates provider/model/reasoning_effort against an advertised catalog, renders ordered single-route/pool policies, and manages a bounded `dbstack:pstack-routes` block in the selected home's user-level `AGENTS.md` plus `pstack-routes.json`. `validate` is read-only; `apply` requires explicit approval and a home. `status`, repair, `remove`, true idempotence, drift, malformed markers, CRLF preservation and unrelated-instruction preservation are covered.
- `tests/pstack-routes.test.mjs`: seven contract/recovery tests using isolated DSH_HOMEs plus one ledger/document-link regression. The real desktop home is not modified.
- English/Chinese documentation and a v1.4 verification/reconciliation record now disclose both the benefit and the enforcement boundary. Previous v1.3 verification is archived.

### Changed

- Rewrote `skills/pstack-setup-pstack/SKILL.md` around real catalog discovery, proposed explicit role/pool choices, deliberate approval, managed apply/status/remove, and truthful fallback when the interface is unavailable. Removed its partial residual only after appending a `dsh-native-managed-routing` verification. Stack/package version **1.4.0**; the optional bundle remains **0.5.0**, the 83-skill manifest and immutable upstream lock are unchanged.
- Ledger is now **73 = 58 verified + 5 partial + 5 reference-only + 5 excluded-upstream-external**: 56 verified skills and four partial skills, two verified native roles, and the partial benny automation. The remaining partials are poteto-mode, ketchup, ketchup-video and make-bot-ui, plus benny automation. v1.3 recall evidence and all earlier observations remain intact.

### Verified / limits

- Focused route tests: **8/8 pass** (seven behavioral/recovery cases and one ledger/document-link regression). Full default suite on Windows with Node v24.15.0: **30 tests, 27 pass, 0 fail, 3 explicit opt-in skips**. `node scripts/check-runtime.mjs` on installed **DSH 0.4.0-rc.1**, bundled Node v24.22.3: **PASS**; repository verification, skills provider 83/83 loaded with model/user visibility 81/83 and pstack model 62/62, and isolated preset activation 1/1 with zero skipped. No model calls.
- The always-applied policy is native instruction-level routing, not dispatcher interception, forced isolation or measured universal model compliance. No automatic mapping from Cursor budget labels to concrete effort was invented. The installed rc1 provider probe and composition regression do not replace the historical v1.3 real-model recall evidence.

## [v1.3.0] — 2026-12-27 — Native prior-session recall (optional experimental bundle)

### Added

- Optional `dsh-dbstack` bundle **0.5.0** mounts the installed DSH official `optional-session-search` group: isolated session-query SQLite (`:memory:`, first-search index) and the five native read-only prior-session tools, with a 180-second search setting. It is not auto-installed and does not modify the desktop profile.
- `experiments/native-recall-v1.3/`: a fresh, two-turn synthetic-history run using only the authorized SenseNova 6.8 flash-lite low model. The second turn loaded the skill, found the seeded prior session, verified its trace and recovered both decisions; it correctly marked an unsupported reported status as unverified. Only a redacted visible tool/text projection is public.
- `tests/native-recall.test.mjs`: configuration/tool coverage, privacy and evidence consistency, and the recall upgrade ledger checks.

### Changed

- `pstack-recall` now uses native same-workspace session search and trace tools, discloses missing tool/storage failures, and prohibits raw-file workarounds or exposing hidden reasoning/replay state from full stored events. Only `skill:recall` is promoted: coverage is **57 verified, 6 partial, 5 reference-only, 5 excluded-upstream-external** (55 verified skills, 5 partial skills; bundle 0.5.0). Historical v1.0 reconciliation and v1.1 observations are preserved.
- README, coverage, maintenance, preset and v1.3 verification/reconciliation docs record the new evidence and remaining five skills plus benny automation gaps. v1.2 current verification archived to `docs/verification-v1.2.0.zh-CN.md`.

### Verified / limits

- Candidate Windows + DSH 0.4.0-alpha.1: default suite 22 tests, 19 pass, 0 fail, 3 explicit opt-ins skipped; real-DSH preset test separately 1/1 pass; no-model runtime self-check PASS, 83/83 provided, provider model pstack 62/62, `modelCalls:0`.
- Recall evidence is a small fresh isolated corpus, not reliable indexing at arbitrary real-history scale. Exploratory separate headless processes against the full local history timed out and later returned `SESSION_QUERY_PERSISTENCE_FAILED`; root cause unresolved, not counted as a pass. See the report and verification record for scope.

## [v1.2.0] — 2026-12-27 — Portable, no-model runtime self-check

### Added

- `scripts/check-runtime.mjs`: a read-only user entry point (`npm run check-runtime`) with human and `--json` reports, bounded subprocess timeouts, explicit target overrides, and exit codes `0` pass, `2` failed or unavailable runtime, `1` usage. It discovers the launcher from `--dsh-cli`, `DBSTACK_DSH_CLI`, or `PATH` and derives the sibling runtime executable and packaged `resources/app.asar` unless overridden.
- `scripts/probe-skills.mjs`: an asar-aware probe executed by the installation's own Electron-as-Node runtime. It imports the packaged filesystem provider, lists custom skill roots, loads each body, and reports invocation visibility without a model call.
- `tests/runtime-check.test.mjs`: argument and missing-runtime failures, provider-count/name/visibility tampering, TAP parsing, a real installed-runtime pass, and fail-closed behavior with a deliberately wrong asar path.

### Changed

- Stack/package version **1.2.0**. The optional `dsh-dbstack` bundle remains **0.4.0**, the install manifest remains **83 skills**, and the immutable upstream snapshot and v1.0 ledger remain unchanged at **56 verified, 7 partial, 5 reference-only, 5 excluded-upstream-external**. No new behavior claim is added.
- README files, maintenance/preset/coverage documentation and the verification record now expose the self-check. Previous current verification is archived as `docs/verification-v1.1.0.zh-CN.md`.
- The self-check uses an isolated temporary `DSH_HOME` for preset activation. It does not install into the running profile, write skills or settings, read credentials, or call a model.

### Fixed

- The preset regression child launched inside `node:test` no longer inherits `NODE_TEST_CONTEXT`, which had caused the nested test to be skipped rather than run. The parsed TAP result must now show exactly one test passed with none skipped.
- Provider self-check failures are explicit: missing launchers, runtime executables or asar archives fail with actionable messages; malformed or mismatched provider output cannot pass by count coincidence.

### Verified at this milestone

- Repository verifier passes for 1.2.0: 83 skills, immutable upstream lock (643 files), 73 coverage items with 56 verified adaptations and 7 partial, and the original 24-asset inventory with 3 exclusions.
- Default regression after clearing optional provider/CLI environment variables: **20 tests, 17 passed, 0 failed, 3 skipped**. The skips are the existing two asar-provider opt-ins and one CLI-activation opt-in in ordinary Node.
- Actual `node scripts/check-runtime.mjs` on the tested Windows host exited 0 with no stderr: runner Node v24.15.0; installed DSH 0.4.0-alpha.1; bundled Node v24.22.3; Electron 44.11.5. JSON reported repository pass (787 ms), skills-provider pass (515 ms), preset-activation pass (4713 ms), total 6424 ms, `modelCalls: 0`, `writesToInstalledProfileOrSkills: false`.
- Installed provider evidence: candidates 83, loaded 83, modelInvocable 81, userInvocable 83, pstackTotal 62, pstackModelInvocable 62; hiddenFromModel exactly `grill-with-docs` and `setup-matt-pocock-skills`. Native preset regression: tests 1, passed 1, failed 0, skipped 0.
- The negative runtime test deliberately supplied a wrong asar path and observed a failed report, exit 2, non-empty provider error and no false evidence; the preset check still ran independently.

### Explicit limits carried forward

- This release verifies integrity, real installed skill loading and native preset composition. It is not an LLM behavior evaluation, a full pstack behavior-equivalence test, or proof of a new skill role or capability. The bounded v1.1 flash-lite observations and all seven partial residuals remain as recorded.
- Runtime acceptance is on Windows with DSH 0.4.0-alpha.1. The command requires a DSH installation with its packaged asar-aware runtime; a bare system Node cannot import this asar provider by itself. No macOS/Linux or other DSH version is claimed.

## [v1.1.0] — 2026-12-26 — Bounded real-model evidence, Comment Sicko contract repair, and portable Poteto delegation

### Added

- `experiments/flashlite-v1/`: pre-registered protocol, frozen fixtures and expected labels, result scores, final artifacts, sanitized visible tool transcripts, and the Chinese report with failures and limits. Raw private sessions/reasoning are not published.
- `tests/v1.1-behavior-evidence.test.mjs`: checks the v0.4.0 bundle/role contracts, measured aggregates, artifacts, and sanitized evidence shape. `verify.mjs` now includes `experiments/` in the private-marker scan.
- Bounded v1.1 observations appended to the existing coverage entries for `skill:tdd`, `skill:poteto-mode`, `agent:poteto-agent` and `agent:comment-sicko`; counts and legacy verification remain unchanged.
- Chinese report and v1.1 verification record; v1.0 verification archived as `docs/verification-v1.0.0.zh-CN.md`.

### Fixed

- Comment Sicko persona now carries the adapted deletion/exceptions contract: business rationale is not a keeper, is reported as a MUST KILL refactor target rather than smuggled into API docs; genuine external-platform gotchas may remain; MUST KILL never marks protected keepers or deleted dead code.
- Poteto Agent no longer clones the host-only `tool-cordis` introspection plugin into its delegate composition. The first real v0.3 delegation failed three times waiting for `cordisInspect`; that attempt is discarded as behavior evidence. A fresh v0.4.0 child actually loaded the slim mode and completed a small test-first fix. DBStack Engineering retains its standard tools.
- `pstack-poteto-mode` no longer claims roles are future work; its scope note points to the optional slim delegates and the limited evidence. It remains partial.

### Changed

- Stack/package version 1.1.0; optional `dsh-dbstack` bundle version 0.4.0. The immutable upstream snapshot and the 83-skill manifest are unchanged. README files, preset/maintenance/coverage docs now separate baseline runtime verification from bounded model behavior observations.
- v0.2 evidence tests keep asserting original discovery records and separately recognize appended v1.1 observations; no old evidence or final status counts were rewritten.

### Verified at this milestone

- Final default regression with opt-ins disabled: **17 tests, 14 passed, 0 failed, 3 skipped**. Skips are the two asar provider cases plus the CLI activation case; each was exercised separately in the target runtime.
- Actual installed DSH filesystem provider at 2026-12-26T06:51:22.708Z: 83 candidates, 83 loaded, 81 model-invocable, 83 user-invocable, all 62 pstack entries model-invocable, no errors/missing. Updated Poteto scope text loaded.
- Actual isolated DSH CLI bundle activation: **1 passed, 0 failed, 0 skipped**; three presets list with intended modules, Poteto lacks host-only Cordis introspection, Engineering keeps standard composition, Comment Sicko keeps its minimal module set. No model invoked by this regression.
- All three builders reran successfully without changing the manually edited skill or generated bundle hashes. Fresh isolated installer lifecycle: dry plan 83 without writing; install 83; doctor checked 83/issues 0; second install changed 0/noop 83 with identical 19764-byte state hash; uninstall left 0 skills, no state, temp home removed.
- Read-only upstream check stayed `current` at the pinned 3f7f415a493a0d5d42c8a178469f0146e8e7f6a1.
- **A — pstack-tdd** (SenseNova flash-lite low, n=3/arm): all six outputs correct; treatment actually loaded the skill 3/3. Broad test-first red-green 1/3 baseline vs 3/3 treatment; strict complete TDD including observed initial green 1/3 vs 2/3. No accuracy advantage or general quality-uplift claim.
- **B — Comment Sicko held-out**: intended comment edits, protected comments, deletion counts and no application-code edits 3/3; only intended MUST KILL flags 2/3; exact opening signature on first visible text 1/3; full declared contract 1/3. The two deviations are disclosed, not treated as full compliance.
- **C — Poteto Agent smoke**: first shipped v0.3 delegate attempt invalid due host-only tool; after the targeted bundle fix a fresh real subagent selected `dbstack-poteto-agent`, loaded `pstack-poteto-mode` as its first tool, edited test before source, passed 5/5 suite and 7/7 independent oracle. Single exploratory smoke, not a comparative effect or sandbox-isolation claim.

### Explicit limits carried forward

- No ledger status is upgraded: still 56 verified, 7 partial, 5 reference-only, 5 excluded-upstream-external. Existing verified still means discovery/load or preset activation where applicable.
- One model, low effort, Windows and tiny fixtures; no statistical-significance or general model-quality conclusion. Lab inherits root tools and is not a desktop sandbox test. No full pstack parity, paid multi-vendor judge, unattended Slack/tracker write, TLC/Lean proof execution or video-rendering verification.


## [v1.0.0] — 2026-12-26 — Final reconciliation, upstream drift check, and maintenance evidence

### Added

- `scripts/check-upstream.mjs`: zero-dependency, read-only comparison of the pinned upstream commit with cursor/plugins `refs/heads/main` through `git ls-remote`. Supports human or JSON output and offline `--remote-head` classification. Exit 0 means the observed commit matches; 3 means upstream moved and re-audit is required; 2 is a query error; 1 is invalid input. It never edits the lock or skills. `npm run check-upstream` is the package-script entry.
- `tests/maintenance.test.mjs`: regression for current/drifted/error/usage outcomes, unchanged lock and snapshot after the check, settled ledger statuses, counts, runtime evidence pointers and final exclusion rationales.
- `docs/reconciliation-v1.0.zh-CN.md`: final accounting of the 73 pinned items, the seven partial limits, five explicit upstream external exclusions, five reference-only groups and the maintenance workflow.

### Changed

- Final coverage statuses replace pending labels: **56 `verified`, 7 `partial-adaptation`, 5 `reference-only`, 5 `excluded-upstream-external`; 0 unreconciled**. Every reference or excluded item has a `v1.0.0` `finalDecision` with rationale and no adaptation/evidence claims. `statusVocabulary` contains only the four settled statuses.
- `stack.json` and `package.json` are 1.0.0. The optional `dsh-dbstack` preset bundle remains component version 0.3.0 with unchanged config; the verifier now checks its package version against its own manifest entry, not the stack version.
- README files, coverage/maintenance docs and archived links reflect v1.0 while retaining the v0.3.0 proof under `docs/verification-v0.3.0.zh-CN.md`. The 83 installed skills and immutable upstream snapshot are unchanged.

### Verified at this milestone

- Default Node suite: **15 tests, 12 passed, 0 failed, 3 explicitly skipped**. The three skips are the two asar-dependent provider cases and the opt-in CLI preset act, not failures or passed checks.
- Actual installed DSH 0.4.0-alpha.1 filesystem provider, observed 2026-12-26T05:01:04.327Z from this release tree: 83 candidates and 83 loaded bodies; all 60 `pstack-*` model- and user-invocable; 81/83 overall model-invocable, 83/83 user-invocable; only the two intentionally user-only curated skills are hidden from model invocation; no errors.
- Actual isolated DSH web profile with the optional bundle: the preset-activation test passed again in the target runtime (1 test, 1 pass, 0 skip), confirming all three presets list with intended modules and no broken/leaked services. No model or child agent was invoked.
- Isolated CLI run in a fresh temporary home: dry-run planned install 83; fresh install changed 83; doctor ok with 83 checked and 0 issues; second install changed 0, noop 83, state stayed 19764 bytes with identical SHA-256; uninstall left 0 skills and removed state. The temporary home was cleaned up.
- Live upstream maintenance check observed `refs/heads/main` = `3f7f415a493a0d5d42c8a178469f0146e8e7f6a1`, status `current`, exit 0. `verify.mjs` passed at 1.0.0 with the snapshot hash, 83 skills and final ledger counts.

### Explicit limits carried forward

- v1.0 closes the accounting, not the capability gaps: seven partial adaptations remain partial, including the slim Poteto mode, Cursor/Cloud-specific visual, wake, receipt and cross-chat features, and unattended Slack/tracker automation. Five upstream-external references are excluded, not quietly adapted; local alternatives are not claimed equivalent.
- Verification still means discovery/load or native preset activation only. No LLM-compliance or behavioral-quality score, no full pstack parity, no TLC/Lean execution, no third-party video renderer and no paid multi-vendor/subagent run is claimed.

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
- Does not claim model-behaviour compliance, full Poteto parity, a completed Comment Sicko coding run, TLC/Lean proof execution, or verified third-party video rendering. Each gap is explicit in the coverage ledger and [v0.3 verification](docs/verification-v0.3.0.zh-CN.md).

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
- Default Node suite: 6 passed, 1 explicitly skipped (the target-runtime probe needs DSH's asar-aware module loader). The runtime probe was executed separately with the installed module; see [v0.2 verification](docs/verification-v0.2.0.zh-CN.md).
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

- See [v0.1.0 verification](docs/verification-v0.1.0.zh-CN.md) for exact commands and recorded results.
- Installer behavior verified in temporary homes; not a claim that the user’s running DSH process loaded these skills.

### Not yet delivered

- No pstack skill, role or automation has been adapted or behavior-verified for DSH in v0.1.0; the raw upstream snapshot is source material only.
- No cross-platform DSH runtime test and no automatic DSH plugin installation.
- pstack fusion continues in v0.2 and later releases.