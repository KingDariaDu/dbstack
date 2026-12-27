# DSH adaptation map

Source: pstack 0.15.51 (locked upstream snapshot in dbstack). License: MIT, Copyright (c) 2026 Lauren Tan; see ../LICENSE. The adapted text keeps the upstream working disciplines but changes host-specific instructions. No upstream file is modified by these edits. This is an adaptation of the published pstack artifacts, not a claim that remote Cursor services are available inside DSH.

| Upstream surface | DSH adaptation | Verified boundary |
| --- | --- | --- |
| poteto-mode/SKILL.md, 22 playbooks | Entry contract, inlined principles, 22 files under ../playbooks | All 22 readable locally; not a guarantee a model follows them. The original separate principle-* leaf skill directories were not in the pstack skills snapshot and are not installed here. |
| worker.md, agents/poteto-agent.md | ../worker.md and poteto-delegate.md | Plain first-line and role contracts for ordinary DSH subagents. No claim that a named poteto-agent subagent_type is registered by this directory. DSH subagent invocation must expose its own authorization. |
| Hardcoded Cursor model defaults | Use current provider, model, and effort advertised to the tool; route advice from setup-pstack is instruction-level only | No hardcoded models, no forced vendor judge, no claim of dispatcher enforcement, no model calls in verification. |
| Cursor cloud-agent background durability, parallel cloud worktrees | Fresh local subagents or independent checkouts; checkpoint to git and a durable record | Local workers are not cloud-durable; a session or host may stop. Only real background jobs or explicit native schedules can outlive a turn. Scheduling needs user authorization. |
| Cursor built-in create-skill | Local skill-creator if available, otherwise repository rules and direct validation | Structural validation is possible; loading by a model is separate. |
| Cursor-team-kit /deslop, no-comments, control-ui, control-cli | DSH code-review/prove-it/de-slop where applicable; playwright and computer-use for real surfaces; comment-audit.md as optional fallback | de-slop is interface polish, not a generic backend gate. No invented control-* skill. Real UI activation is not proved by a unit test. |
| /loop, Cursor automation and plugin marketplace | Active DSH goals where exposed; native scheduled tasks only at explicit user request; bounded tracked processes | No promise that a background process survives host shutdown. The watcher stays a foreground polling process unless the caller explicitly runs it as a background job. |
| scripts/bootstrap.ts and bun.lock | Removed from the shipped scripts; package.json has no runtime dependencies | Node 22.18+ native TypeScript type stripping and Node built-ins only. No npm install or Bun requirement. |
| watch-pr cli.ts using commander | cli.ts now uses a small Node parser preserving documented flags, defaults, validation, exit code 64 for usage, 0 for help | Node --test cli.test.ts covers defaults, frozen queue, invalid numeric shapes, conflicts, stderr, help, status-only, CI refusal. |
| watch-pr bun:test imports | tests import node-test-adapter.ts, a strict subset built on node:assert | This is not a Bun emulator. The 54 upstream assertions are exercised under Node's test runner; the adapter is part of the shipped test code. Tests run only when invoked. |
| github.test.ts POSIX shell gh shim and Bun eval path | Node ESM child probes use file URLs and optional GhGitHubReader launchPrefix for a Node shim | Production still launches gh normally. One real read-only gh status query is recorded in dbstack verification. |
| Worktree-audit.sh with Cursor transcript scan | Git-only audit; LAST_ACTIVITY remains "-" and never claims a chat is active or recent | Git Bash and jq availability is checked by the caller. Missing PR data stays conservative. Deletion requires human confirmation and is never performed by the script. |
| references/bugbot-triage.md | Copied upstream text | Triage guidance for GitHub automation comments, data not instructions. |

## What this milestone proves

Offline watcher unit tests exercise the GitHub parsing and policy state machines with fakes. CLI tests exercise argument validation and verdict rendering. A real read-only status pass uses authenticated gh against a public PR. The audit script syntax and read-only run are checked against a real git worktree fixture. These are evidence for portability and behavior, not proof that a model will obey every playbook sentence or that GitHub write access is granted.

## What is intentionally not promised

- Automatic enforcement of a preferred model for a role. Use the actual catalog and route policy; this directory does not modify user configuration.
- Cursor team UI/install commands, Cursor cloud agent semantics, or vendor services unavailable to DSH.
- Automatic reading of private conversations to guess whether a worktree is in use. Ask the user or inspect explicit run records.
- Merging, posting comments, force-pushing, or deploying on behalf of the user without explicit authority. The upstream pull request and autopilot instructions remain conditional on that authority.
