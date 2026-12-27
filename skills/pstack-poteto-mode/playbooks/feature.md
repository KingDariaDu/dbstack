### Feature

**You own the design, plan, review, and verification. Delegate implementation when separation and capacity make it useful.**

1. Trace the affected subsystem and current behavior. Read the repo instructions and existing tests before designing.
2. Use architect or codebase-design when the shape is genuinely open or crosses a boundary. For a small local feature, name the data shape and invariants directly and move on.
3. Write the throughput checkpoint as four items in the available todo mechanism:
   - **Blocking first steps.** What must be settled or checked before fan-out. A gate runs first.
   - **Independent workstreams.** Disjoint files, services, or artifacts may parallelize. Shared writes serialize.
   - **Shared mutable state.** Default to splitting targets or checkouts. Serialize only for real invariants.
   - **Smallest safe decomposition.** If one owner is best, say why.
   A dimension that genuinely does not apply stays as n/a with its reason rather than disappearing.
4. Delegate code-writing to a fresh ordinary subagent when the implementation is substantial or independent review helps. Use only the available role route and effort. Give a specific scope: file paths, named data shape and organizing structure, invariants, what not to touch, success criteria. Before coding logic, settle whether the domain calls for a state machine, registry, typed model, or boundary parser instead of scattered booleans. When several valid designs exist and comparison is affordable and authorized, run independent prototypes or subagents and compare; otherwise state the chosen shape and tradeoffs. If delegation is unavailable or disproportionate for a tiny change, do it directly and own the self-review. There is no standing-by reply that waits on a nested worker.
5. For upstream-derived code, re-ground every surgical edit against the current source. Verify shared primitive improvements on every consumer. Commit in meaningful units when git is part of delivery.
6. Verify on the matching surface. Inconclusive or wrong-surface is not a pass. For new behavior, test the promise the user cares about, not only helper functions. Check regressions relevant to touched paths.
7. Reorder into small, ordered commits if requested. Stack follow-up PRs only when one depends on another.
8. If the user asked for a PR, run Opening a PR. If they asked only for working local code, stop with the change and evidence.

Code-coupled work belongs to one owner with the checkpoint inline. Fan out parent-level work only for independent artifacts such as audits or separate subsystems. Rewrite the checkpoint at phase boundaries. Use a fresh owner instead of chaining unrelated interrupts.

**Reply:** what you built, chosen shape and why, checkpoint outcome, verification, and open decisions. Use a table for competing designs when it improves comparison.