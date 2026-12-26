---
name: pstack-show-me-your-work
description: "Keep a reviewable decision trail for long-running or unattended work: append-only TSV rows recording what was decided, why, the evidence, and the result. Use for multi-phase work a human will review later."
user-invocable: true
---

# Show me your work

Keep one canonical log.

## The format

A single TSV file, one row per decision. Cells stay single-line. Evidence is a pointer, not prose.

Copy references/decision-log-template.tsv (the header row) to start a clean log, or let the helper create it. Columns:

- **ts.** ISO 8601 timestamp.
- **phase.** The phase or workstream. Use start only for a new run's first entry, never as an ordinary workstream name.
- **decision.** What was chosen or done, one line.
- **why.** The reason in plain words. If a principle drove it, say the principle plainly, not as a jargon tag.
- **evidence.** A link or path that proves it: commit SHA, issue or pull request number, file and line, artifact, trace, or screenshot path. Never a paragraph.
- **result.** The outcome or predicate state: tests green, reverted, pixel diff zero, INCONCLUSIVE, open.

Write each cell the way you would tell a teammate what happened. Plain words, concrete actions, no jargon. pstack-unslop applies to log text too.

## Logging a row

Use the portable Node helper in this skill:

    node scripts/log.mjs <logfile> <phase> <decision> <why> <evidence> <result>

Resolve scripts/log.mjs relative to this skill directory. It stamps ts, writes the header on first use, replaces tabs, newlines, and control characters in cells with spaces, trims surrounding whitespace, and prefixes any cell whose first character is =, +, -, or @ with one apostrophe. That prevents spreadsheet formula evaluation when cells contain generated or user-supplied text. A plain append works too, but apply the same normalization yourself. The helper refuses to append to a nonempty file whose first line is not its own header.

Log decision points and checkpoints, not every action: a fork chosen, a unit completed with its verification result, a pivot or revert with its trigger, a blocker surfaced, a gate fixed. For loop runs, one row per iteration. Skip the trivial and self-evident.

A run is one DSH conversation including its later turns and any summarized history. A pickup, replacement agent, or new chat starts a new run. When a run adds to a log that already has rows, its first row has phase start, as does its first row after another run's start row. A start row names the ts range of the previous rows this run did not write; its evidence names this run, such as an agent id. Use phase start for nothing else.

## Where it lives

By default the log is a working artifact, not committed. Keep it at decisions.tsv in the work directory, or .audit/<task-slug>.tsv when several efforts run at once, and leave it out of version control. Commit it only when the repository is in scope, the user authorizes the change, and a reviewer needs the trail to understand the result.

## Rules

- Append-only. A wrong call gets a new row that supersedes it. Never edit or delete history.
- Prefer evidence produced by repeatable scripts over hand-made one-offs. This is pstack-principle-encode-lessons-in-structure in practice.
- Never put credentials, private transcripts, or unrelated personal data into an evidence pointer.

## Audit the log against the transcript

At the end of the run, before handing back, check that the log tells the truth. Use only evidence from this run that is actually available in the current authorized DSH session or supplied by the user. Do not glob unrelated chats, other workspaces, or private agent transcript directories. If the full transcript is unavailable, audit the rows you can check and state the limitation.

Walk this run's rows against what actually happened. Each stretch begins at one of this run's start rows, or at the first row if this run created the log, and ends at the next start row of another run.

- Check that every row maps to a real decision or action.
- Check that each evidence pointer resolves and shows what the row claims.
- A fork, pivot, or abandoned approach that shaped the work but is not logged is a gap. Add it.

Correct the log, not the story. The audit never edits or removes a row, even an invented one. When a row records neither a real decision nor action, or its claim or evidence is wrong, append a row that supersedes it with what actually happened and a resolving pointer. Do not audit rows outside this run's stretches unless this run's own work shows they are wrong; supersede such a row rather than editing it.

## Independent review of the trail

Self-review is useful but not independent. When handing back, another reviewer can be valuable if the current DSH session actually provides an authorized independent agent or another model. Do not start extra paid model calls automatically. If such a reviewer is available and authorized, ask it to read the trail and the evidence it points to, not to redo the work, and look for decisions logged with weak evidence, verification claimed without proof, premature or scope-creeping choices, and gaps a casual reader would miss.

At the end of any reply that produced a trail, include an Attention section. If an independent review actually ran, name the reviewer truthfully on its own line and list each flag with specific rows or evidence. If no independent or cross-model review ran, write that plainly and label the findings as self-audit only. Never invent a reviewer, model name, or result. No flags is valid only when the review actually happened.

## Reading the trail

Read top to bottom, follow evidence pointers, and spot-check. A committed TSV renders as a table in several web viewers; use any local table viewer you trust. This DSH adaptation replaces the upstream Bash helper with the tested Node helper and removes the requirement for a different-vendor reviewer when none is available.
