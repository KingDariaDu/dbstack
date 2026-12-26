---
name: pstack-benny-reproduce
description: "Given a user-selected triaged bug or performance report, reproduce the exact symptom in the real product twice, verify any existing fix instead of racing it, and only then consider a bounded fix. Use for benny reproduce and fix triage. On demand; no unattended Slack wake or automatic posting."
user-invocable: true
---

# Benny reproduce and fix for DSH (on-demand)

This is the DSH-native counterpart to the reproduce-and-fix half of pstack's Benny pack. It starts only when the user asks to work on a specific report or supplies a report already triaged as bug/performance. There is **no unattended Slack listener, marker watcher, tracker/status adapter, or operations-thread poster** wired here. A local marker is not authorization to act. Do not poll channels, claim a background run, or post externally on your own.

## Start gates

Freeze the source reference and read the full report with its triage evidence. Proceed only for a confirmed-or-strongly-evidenced bug/performance worth reproducing. Stop if a person clearly owns the fix, has a concrete implementation plan, or explicitly asks another agent to implement it. A bot's diagnosis, log lookup, or hypothesis is evidence, not ownership. If an open PR or merged commit plausibly fixes the same report, switch to **verify that artifact**, do not author a competing change. If a purported artifact cannot be inspected with authorized tools, say so and stop.

Determine the target version/revision and product surface. Use the host's real UI automation capabilities on an instance/environment the user authorized. Never install software, sign into an account, expose a service, or use credentials merely because a repro would benefit. If real-UI control, environment, test data, or a needed launch skill is missing, report **blocked** with the precise prerequisite. Unit tests, reading source, or setting state through a backdoor is not a UI repro.

## Reproduce twice

Trace the action path and form a measurable expectation: the correct final state versus the broken final state, and the step where they diverge. Plain source reading may suggest a candidate path; it does not confirm the symptom.

1. Confirm the correct app, workspace/account, version, and state before acting; don't trust only window title or stale screenshots.
2. Drive the reported path through actual user interaction. Observe the broken final state at the discriminating step. Loading states, setup questions, or an intentional behavior are not the bug.
3. Reset enough state to make a second attempt independent, then repeat the same path and observe the same symptom again. Inspect read-only state to cross-check the UI observation; never inject or force the symptom and call it a repro.
4. Capture evidence at useful resolution: concrete steps, observed text/values, screenshots or available recording. Keep artifacts in the user-authorized temporary output outside tracked source; redact secrets/personal data before sharing. Confirm a retained artifact exists before cleanup.
5. Review evidence against the discriminating claim. If it is ambiguous or not reproduced within a bounded budget, report **could not reproduce** or **blocked**, and do not author a fix. A neighboring bug is not this symptom.

If the report was only a user draft without an established classification, you may verify the symptom but say so; a confirmed repro on a clear defect can justify proposing a bounded fix under the boundaries below, not an automatic PR.

## Fix only after proof

After a confirmed repro, identify the smallest root cause and blast radius. Prefer the cheapest trustworthy red test if available; verify the test fails before the change and passes after. Make one bounded fix in an isolated working tree or otherwise preserve unrelated user changes. Do not expand scope, silence errors, weaken assertions, or change docs to hide a regression.

Re-run the exact before-and-after UI proof using the same conditions and, where cheap, relevant neighboring checks. If the symptom remains or a new regression appears, say so; don't claim success. Remove processes/sessions/temp profiles you started while keeping the evidence. Stop and report if ownership appeared mid-run.

Only create a draft PR, push, merge, or deploy when the user has explicitly authorized that specific external action and the needed tools exist. Otherwise leave the verified change local and offer the draft. Never merge/deploy automatically. Background helpers receive only task-specific context; not credentials, posting instructions, or authority to communicate externally. Do not use subagents when the user has not authorized delegation.

## Report

Lead with one truthful outcome: **reproduced**, **could not reproduce**, **blocked**, **verified existing fix**, **fixed and verified**, or **fix attempted, not verified**. Give the exact action path, both attempt results, evidence locations, candidate cause with confidence, any change and test/UI proof, ownership/existing-fix disposition, missing capabilities, and the next decision. Any proposed external verdict or fix PR remains a draft until explicitly authorized and actually posted.
