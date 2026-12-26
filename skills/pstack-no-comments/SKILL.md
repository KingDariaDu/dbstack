---
name: pstack-no-comments
description: Audit comments in an authorized scope, reject invalid findings, fix accepted issues at the root, and offer enforceable replacements for claimed constraints.
user-invocable: true
---

# No comments

Perform a fresh, independent comment audit. In the upstream pstack bundle this was delegated to Comment Sicko, which is not part of dbstack v0.2. Do not pretend that agent exists: run this method yourself as a separate review pass, or use a fresh read-only subagent when the current DSH session actually provides one.

## Scope

Use the caller's files or diff. Otherwise use the current diff against the base branch, default main, including the working tree. Do not widen the scope.

## Steps

1. Read the scoped comments and their surrounding code, diff, and tests. If using a subagent, give it only the scope and a read-only reporting brief: identify comments that merely restate code, stale comments, and claims that hide a workaround or removable constraint. Ask for exact locations and evidence, not edits.
2. Inspect the report and diff. Reject application-code edits, scope escapes, exception-protected deletions, and claims that treat intentional code as guilty. A keep survives only with proof it concerns something this change cannot control. Audit missed scoped lint and type suppressions. Correctness or safety suppressions stay actionable. Restore deletions only with exact exceptions and scoped proof. Before accepting a thin IMPORTANT or do-not-remove claim, trace its symbol or use pstack-why. If a deletion is ambiguous, do not restore it. If a keep is refuted or remains ambiguous, delete it. Revert and rerun one rejected report with the failure named; reject a second and report it open.
3. Fix trivial accepted findings directly: delete a dead path, drop a parameter, use the real API. If a fix needs a shape change, use pstack-architect once for the accepted set and surrounding code. Stop at the sketch; step 4 implements it.
4. Implement the smallest root-cause fix in scope. Remove every named workaround. If the root cause is out of scope, land only the smallest in-scope fix and report the rest open. pstack-principle-fix-root-causes and pstack-principle-redesign-from-first-principles guide intent; neither authorizes widening the fence. Never bolt on symptom guards.
5. Comments claiming a constraint (do not remove, do not change wording, talk to X first) survive only for things outside this change's control. Offer the cheapest in-scope type, runtime, test, or CI check that would enforce it. Wait for explicit approval. For unattended use, only pre-approved encodings count. If approved, encode it and delete the comment. Otherwise delete the comment, report the constraint open, and sketch out-of-scope work.
6. Report the deletion count, restored comments, reruns, any architecture sketch, fixes, encoding offers and accepted encodings, unenforced constraints, and other open work. Say plainly when no independent reviewer was available.

This is an adapted workflow, not the upstream Comment Sicko agent and not evidence of an LLM evaluation.
