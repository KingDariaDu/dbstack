---
name: pstack-figure-it-out
description: "Design an auditable plan for an ambitious migration or multi-part change when no narrower skill fits. Scale rigor to the task, run a hypothesis loop, and keep a decision log. Use when asked to figure it out."
user-invocable: true
---

# Figure it out

When the task matches no narrower playbook, design one. Before any code, the deliverable is the workflow itself: phases that scale rigor to the task, an evidence loop, and a decision trail a human can audit after stepping away. Use DSH task tracking when available (for example todo_write); otherwise keep a visible checklist in the conversation.

## Phase A: Frame

Ground first, then commit. Do not start a long run until you can state:

- The definition of done as a falsifiable predicate, in the spirit of pstack-principle-prove-it-works.
- Scope, quantified: rough units and effort, plus blockers surfaced by grounding.
- The rigor level, biased high. One-way doors and large blast radius get more gates and artifacts; reversible low-stakes steps get less. Rigor is checks and evidence, not "try harder".
- Who or what authorizes irreversible actions and extra budget.

Present the framing and tradeoffs before a long run. Reversible work proceeds under the user's request, in the spirit of pstack-principle-never-block-on-the-human; a multi-hour run or paid evaluation earns one checkpoint.

## Phase B: Design the workflow

Decompose into atomic, independently verifiable units. Sequence the riskiest unknown first. Scaffolding and verification come before features (pstack-principle-foundational-thinking).

- Build the verification harness before the work. Capture a baseline from the pre-change state so a check reads as "old value versus new value".
- For one-way-door design, use pstack-architect and compare genuinely different shapes. Skip the second shape for mechanical work whose form is already concrete (pstack-principle-laziness-protocol).
- Decide what can run independently. Parallelize only across real seams, with isolated worktrees or branches when available (pstack-principle-separate-before-serializing-shared-state). Do not over-fan. Do not select unavailable agents or require external paid calls.
- Write the designed phase list down. That is what the human reviews.

Then execute the design. Add concrete steps between the loop and hand-back phases. Apply the loop to each unit and record decisions as steps land, not only at the end.

## Phase C: Run the loop

Each unit is an experiment. State the hypothesis, make the smallest change, measure against the predicate on the real artifact, keep it if it advanced, and revert it if it did not. Apply pstack-principle-sequence-verifiable-units: verify each unit before starting the next instead of batching checks at the end.

- Verify by inspecting the artifact, never a self-report. When something passes too easily, suspect the observation method before the system.
- Pair delegated work with an independent check when available. If a worker games the gate, reset and harden the contract. If the gate itself is wrong, fix it in its own change instead of routing around it.
- A verdict is VERIFIED, NOT VERIFIED, or INCONCLUSIVE. Inconclusive is not a pass. Do not hide a negative result.

## Phase D: Keep the audit trail

Use pstack-show-me-your-work for meaningful decisions: what was decided, why, what evidence was seen, and the result. Commit the trail only when the repository is in scope and the user authorizes it; a pull request may also carry it. The trail plus the diff lets a human return and trust the work.

## Phase E: Verify and hand back

Check the whole against the Phase A predicate on the real product, not just the harness. Encode a recurring correction as a gate, lint, check, or script when authorized (pstack-principle-encode-lessons-in-structure).

Reply with the designed workflow, rigor level and why, decision-trail location, what is verified against the predicate, and what is still open. This skill is a DSH adaptation of the upstream entry point; it does not imply the original playbook automation exists.
