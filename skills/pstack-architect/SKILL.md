---
name: pstack-architect
description: "Sketch types, signatures, and module structure before code, then stay in the loop while implementation fills in. Use for architect this, design this, or non-trivial work where jumping to code would lock in the wrong shape."
user-invocable: true
---

# Architect

Before writing code, trace every system the change touches. Sketch two genuinely different shapes for it: types, signatures, and module boundaries. Prefer the shape where each piece of state has one owner, each task has one way to do it, and callers need to know least. Redesign rather than patching when workarounds repeat.

For a large or contested design, use an independent adversarial review if the current DSH session actually offers one. Otherwise compare the two shapes in-session, state which evidence is missing, and keep the decision reversible. Do not claim reviewers or tools you did not run.

Stop at the sketch while implementation is still filling in. Keep the real constraints and observed behavior visible, and update the sketch when implementation disproves it.
