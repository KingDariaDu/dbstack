---
name: pstack-no-prose
description: "Audit agent-facing prose, replace enforceable rules with code, types, lints, and tests, and prune the rest only with a real ablation evaluation. Use when asked to apply pstack no-prose."
user-invocable: true
---

# No prose

Audit unstructured agent-facing text in scope, replace enforceable rules with executable code, types, lints, or tests, and keep only prose that proves its value. Scope defaults to the repository root, or to directories and files named by the caller.

## 1. Inventory and classify

List every unstructured agent-facing file in scope, including AGENTS.md, CLAUDE.md, .dsh/skills/**, .agents/skills/**, architecture or spec docs, and other existing instruction surfaces in the repository. Do not scan unrelated personal chats. For multi-file audits, record each file's byte size and total bytes before edits. Classify each individual claim, not just whole files, as restates code or types, mechanically enforceable, or irreducible judgment call.

## 2. Enforce first and delete dead prose

Follow pstack-principle-encode-lessons-in-structure before removing any prose.

1. Delete claims that restate code, types, package scripts, or rules an existing linter or compiler check already enforces.
2. Convert remaining mechanically enforceable claims in scope into types, typed APIs, lints whose errors name the replacement, or tests. Verify each new check fails on a real violation, then delete the replaced prose completely. Never leave duplicate prose beside the check.
3. Do not delete an operational, runtime, or security rule based on a speculative sketch for code you did not inspect or edit. Keep such guardrails until real enforcing code exists and passes verification. Never weaken a safety check to simplify the prose.
4. Shrink always-on root files such as AGENTS.md and CLAUDE.md to concise survivors that checks cannot catch. Keep task-specific judgment in on-demand skills or path-scoped rules instead of moving it into always-on root files.

If zero prose survives step 2, or this is a single short file whose only survivors are concise unencodable operational or policy guardrails, stop and reply concisely without inventing an ablation ceremony. When the caller asked only for an audit and you pruned multiple docs, close with a brief pointer to the remaining prose evaluation rather than padding the report.

## 3. Evaluate surviving prose only when authorized

The upstream Eval playbook is not bundled in dbstack v0.2, and evaluating with multiple fresh sessions or judge models can consume paid quota. Do not start it automatically from an audit. Proceed only if the user explicitly authorizes the extra model runs and the current DSH environment actually provides the required isolated sessions and judge.

1. Pick one or two representative real tasks from the repository, each with an objective rubric and automated probe tests.
2. Pre-register the prune rule before any arm, for example: drop the larger text unless its median beats the smaller set by at least two points with no probe regressions.
3. Use clean commits differing only in the text under test. Compare the current instructions and skills against domain-only and minimal-instruction conditions, with enough fresh isolated replicates per condition to see variation. Never leak one condition's history or artifacts to another.
4. Audit raw transcripts for actual file opens and leaks. Distinguish files actually opened from files merely present in a prompt, and flag cross-condition reads of git history, sibling branches, or other runs.
5. Grade blinded artifacts and diffs only. Strip branch names, commit SHAs, and agent notes. Use automated probes and, only when actually available and authorized, a separate counterbalanced judge. Do not fabricate a judge or vendor.

If authorization or capability is missing, report the audit and pruning only. Say the ablation was not run and do not claim prose value was experimentally proven.

## 4. Report, prune by the rule, and encode failures

When an authorized evaluation ran, report the scorecard with medians, spread, probe pass rates, and byte sizes before and after. List never-opened docs and skills, leaks or blinding defects, and cases where extra text helped or hurt. Delete only artifacts that fail the pre-registered rule. Convert recurring failure modes into tests, types, or lints rather than adding new prose. Without a run, report the removed prose and its enforcement separately from survivors whose value remains a judgment call.
