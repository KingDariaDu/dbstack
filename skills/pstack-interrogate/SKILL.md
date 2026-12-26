---
name: pstack-interrogate
description: "Run adversarial reviewers against a named change or design, rerun their proof, and report only verified findings without fixing them. Use for interrogate, adversarial review, challenge this, or stress test this."
user-invocable: true
---

# Interrogate for DSH

Adversaries try to break a change. Only a finding demonstrated by a run against real code or a working prototype survives. Report findings; do not apply fixes.

## Frame

Scope is what the user names. Otherwise use the branch diff from merge base to base branch plus the working tree, and say exactly what was included. Restate intent from the user's request, commits, and PR/issue text using a labelled `pstack-in-your-own-words` pass. If intent is ambiguous, ask rather than grading against an invented goal. Define what a finding means: wrong behavior, broken invariant, or a concrete failure of the stated intent. Style preferences, naming, and speculative future risks do not count unless they produce a demonstrable failure now.

## Fan out

- Use at least two independent adversarial perspectives when delegation is authorized and available, through `subagent`. For a small scope, one thorough adversary plus a coordinator pass may be proportional. If no delegation is available, run one labelled sequential adversarial pass; do not claim independent multi-model review.
- Give every reviewer the same scope, intent, and adversarial brief, plus a distinct output directory. If the scope includes uncommitted changes, each worker needs an isolated copy or read-only access that cannot interfere with the user's working tree. Never let reviewers fix the code.
- Adversarial brief: “Break this change. Prove each finding with a run against the real code, such as a failing test, repro script, or command output showing wrong behavior. For a design or plan, run a prototype or probe the current tree. Keep repro artifacts inside your output boundary. Report a title, exact command, output observed, and output the intent requires. Leave out anything you did not run. No verified findings is a valid result.”

Find routes via the host's model listing or use the inherited route. Do not hardcode Cursor model families; unavailable routes are a limitation to report.

## Verify

Rerun each claimed repro yourself or via a fresh verification pass. Keep it only if the observed result contradicts the stated intent and the repro exercises real behavior. Drop non-runnable claims, environment mistakes, duplicates, and problems outside scope. Merge findings sharing a root cause. Unlike arena, do not pick one winning list: keep every independently verified finding.

## Output

- **Intent**: short restatement and quoted source.
- **Scope**: revision/base and files or design examined.
- **Findings**: command, observed output, why it violates intent, which reviewers found it, and a repro location.
- **Dropped**: per reviewer, counts and main reasons. Say “no verified findings” when none survive.
- **Limits**: missing routes, skipped surfaces, or untested behavior. Never upgrade an unrun suspicion into a finding.
