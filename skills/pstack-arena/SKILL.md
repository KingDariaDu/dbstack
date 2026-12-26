---
name: pstack-arena
description: "Run independent candidate attempts under one brief, judge them, graft the strongest parts, and verify the result. Use for arena this, throw it in the arena, or when one attempt would lock in the wrong shape."
user-invocable: true
---

# Arena for DSH

Use the host's `todo_write` to track Frame, Fan out, Cross-judge, Pick, Graft, and Verify. An arena spends extra model calls, so use it for a consequential artifact or design where independent attempts reduce a real risk. Use only subagent routes the user has authorized and that the host reports as available. Never invent provider slugs or force paid multi-vendor calls.

## A. Frame the contract

1. Name the artifact every candidate produces and the shared input it may read.
2. Derive 3–6 concrete, gradeable rubric criteria. Candidates see the task, not the rubric.
3. Choose at least two independent attempts when delegation is available. Call `list_subagent_models` only when routing is needed and the tool is mounted; use advertised provider/model pairs, not remembered names. If only one model is available, use separate fresh contexts or a clearly labelled sequential pass; say that diversity is limited.
4. Give each attempt an exclusive output directory. Never let two workers edit the same tree concurrently. Where worktrees or isolated copies are not available, make the outputs disjoint files that the coordinator later integrates.
5. Include the complete task, allowed inputs, output path, verification expectation, and a short rationale naming alternatives considered.

## B. Fan out

Start independent attempts with the host's `subagent` tool, preferring one message with several calls when no dependency exists. `subagent_fork` is not a substitute for an independent attempt because it inherits this conversation. Include all context in the prompt. A dropped worker leaves N−1; record the dropout. Never claim work happened when a tool call was not dispatched.

## C. Cross-judge

When an independent judge is available, give a fresh subagent the rubric, shared input, and candidate paths, and ask it to score criterion by criterion and recommend a base. Prefer a different provider from the main runner when one is genuinely available and authorized; otherwise say cross-provider judging was unavailable. Do not tell the judge which candidate you prefer.

## D. Pick

Read every candidate yourself. Score each against the rubric, not by feel, and compare with the judge. Different recommendations are a signal to read both rationales and look for ambiguous criteria or bias. Prefer the base a maintainer can extend most safely: clearer boundary and smaller invariant surface win ties.

## E. Graft

Walk each losing candidate for one or two useful ideas, not a wholesale merge. Apply grafts by hand so the result keeps one coherent mental model. If candidates converge, record the consensus and avoid decorative edits. If they diverge fundamentally, the brief was underspecified: reframe and rerun instead of averaging incompatible shapes.

## F. Verify

Check the integrated artifact with a real tool or run appropriate to its type. If verification finds something the arena missed, fix and recheck, or return to the relevant phase. Do not report a candidate's self-assessment as verification.

## Output

Return the synthesized artifact plus a compact synthesis note: chosen base and why, judge verdict or that it was skipped, each graft and source, rejected ideas, convergence/dropouts, and the actual verification result. Cite generated files with links where the host supports them.
