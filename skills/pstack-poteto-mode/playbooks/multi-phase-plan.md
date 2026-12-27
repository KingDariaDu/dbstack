### Multi-phase or multi-PR plan

**You own the plan, not the code. The plan is a checklist an owner can execute and an operator can audit from evidence.**

Plan only when the user asks to plan, or when work is genuinely too large to approach safely without a written decomposition. Do not implement while the requested deliverable is a plan.

1. When the change is one or two files with an obvious approach, skip the formal plan, say why, and answer directly.
2. Settle open technical questions by a safe reversible prototype per Prototype. Ask the operator only about a product or preference call no experiment can settle.
3. Write the plan file. Open with the goal, what changes for the user, PR ids in landing order if PRs are authorized, and a dependency graph. State which work is independent off trunk, what waits for what, and which paths each may touch.
4. One PR or phase is one coherent change with its own evidence. Each section has checkboxes for dependencies, files, the change, the observable result, and checks. Tests alone do not prove UI, native, or performance behavior: include the live scenario and pass predicate where relevant. For performance name metric, probe, baseline measured first, and failure threshold. For a behavior change with interaction, mark operator review if the user requested a review gate before merge.
5. Keep verification commands and evidence locations concrete enough for a fresh owner. Mark assumptions and what is not yet proved.
6. Hand back the plan path and stop. Execution starts only on the operator's explicit go when the original request was only planning.

**Reply:** plan path, phases/PR ids with dependencies, the review-gated set, and what remains unproven.