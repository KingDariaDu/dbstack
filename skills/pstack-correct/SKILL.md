---
name: pstack-correct
description: "Find repeated agent mistakes in this repository and make each one harder to repeat. Try architecture first, then types, a lint whose error names the fix, and a test; write docs last. Prove each check fails on a real past mistake. Use when the user asks to apply pstack correct."
user-invocable: true
---

# Correct

The operator keeps correcting agents in this repository for the same mistakes. Change the repository so the next agent is less likely to make them.

Assume every contributor is an agent that sees only the files it opened, copies the nearest example, and takes the shortest path that compiles. Design the repository so a change that looks right from one file is right for the whole repository.

## Find the mistake classes

Read recent commits, reverts, review comments, agent instruction files, and comments that explain workarounds. Group mistakes into classes. A class counts once it has happened twice.

## Fix each class at the highest level that works

1. **Eliminate it with architecture.** Give each piece of state one owner and each task one supported way. Hide internals so the wrong import fails. Replace hand-synced lists with one source of truth. Delete old ways and dead code an agent would copy.
2. **Enforce it with types so the bad state cannot be written.** If bad code still compiles, add a lint or check whose error names the file, type, or function to use instead. If the pattern is already common, fail only when a change adds more.
3. **Test the behavior.** Fix or delete a test that still passes when the behavior it checks breaks, or that fails when only internals change.
4. **Write docs or agent rules last, only for judgment calls.** Nothing fails when an agent skips them.

## Fix and prove

Fix the most frequent classes now, one focused change each. Prove each new check fails on a real past mistake. Run the same command locally and in CI when present. Exceptions belong on the offending line with a reason, an expiry date, and a human approval. Do not silently widen an allowlist or weaken a check to get green.

## Keep the rule table

Keep a table in the agent instruction file pairing each rule with what enforces it. When the operator corrects you, fix the mistake and add the rule. If the rule was already there and nothing enforces it, that is a repeat: fix it at the highest level in the same change. Drop a rule once its mistake can no longer happen.

Reply with each class, its evidence, the level you picked, and why a higher level did not work. Respect DSH approvals and the user's scope: proposing an irreversible change is not authorization to perform it.
