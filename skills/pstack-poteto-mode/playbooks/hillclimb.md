### Hillclimb

**You own the metric and experimental integrity. Run one change and one measurement at a time; keep only a measured win.**

Use for sustained iterative improvement against a target. A one-off defect is Bug fix; a single measured regression is Perf issue.

1. Ground the workload and architecture first. Trace the target, name realistic moving dimensions such as data size, history, state, and concurrency, and choose a reproducible user-relevant case. If the case does not reproduce the complaint, fix the harness before optimizing. Fix one metric, its better direction, and a stop predicate pairing target and minimum attempts so a lucky early result cannot end the run. Use user numbers when given; otherwise agree evidence-based targets within scope.
2. Build the measurement harness and prove it is sensitive to realistic contrasting cases. Freeze it before changing code. Confirm the hard case shows the symptom while easy cases respond as expected. Before trusting a number check: same artifact and workload, warmup discarded, enough repeats for variance, no hidden caching or concurrent load, unit and lower-is-better direction explicit. Report sample count and spread, not only a best run. Record baseline and a green regression gate.
3. Open a decision log outside tracked output, for example a gitignored decision.tsv. One row per attempt: id, hypothesis, change, before, after, delta, checks, verdict (kept/reverted), note. Read it before each attempt. For long unattended work checkpoint through a durable goal or schedule only when authorized, not a promised /loop.
4. Ground each hypothesis in the architecture model. Name a mechanism such as deferring work off the startup path because it blocks first paint, not try memoization. For performance, order ideas by Perf issue's mantras.
5. Loop one hypothesis:
   - Hand a bounded change to a fresh worker when useful, with the available current route and effort and a tight file scope. If several independent hypotheses are tested concurrently, use separate worktrees and coordinate results. Inspect the diff.
   - Measure before and after with the frozen harness, run the regression gate, and check correctness and simplicity.
   - Keep only when metric movement exceeds noise and checks stay green. Otherwise revert the full change. A tweak that might help is not kept.
   - Commit each accepted fix with explicit files, never a blind add-all. Log every attempt whether kept or reverted.
6. Push past the first plateau. After repeated rejects, change category, combine near-misses, reread the source, or test a more radical mechanism. Correctness outranks the number. Revert a speedup that breaks behavior; keep a simplification that preserves the win.
7. Stop when the predicate is met or remaining ideas are marginal relative to cost. Do not relax the target. Surface a stuck run with concrete evidence.
8. If the task asks for a PR, run Opening a PR with accepted commits in landing order.

**Reply:** metric and target, baseline to final with percent delta and variance, iterations kept/reverted, each accepted mechanism in one line, decision log path, and best next hypothesis.