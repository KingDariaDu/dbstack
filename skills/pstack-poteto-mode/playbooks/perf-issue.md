### Perf issue

**You own the measurement story. Tie every fix to a baseline and verify the result on the real workload.**

1. Capture a representative baseline with the available profiler, trace tooling, timing harness, or instrumentation. Check workload, warmup, sample count, variance, and units before trusting a number. Compare contrasting cases so noise or an irrelevant bottleneck is not mistaken for the measured work.
2. Trace the code to ground hypotheses. Do not claim a performance ceiling without running it. Try the cheapest applicable mantras in order:
   1. Don't do it. Stop work whose result nothing uses.
   2. Do it, but don't do it again.
   3. Do it less.
   4. Do it later or off the critical path.
   5. Do it when the user is not waiting.
   6. Do it concurrently where independence is real.
   7. Do it cheaper.
   When an earlier idea meets the target, stop instead of adding machinery.
3. Plan the fix from the trace. Use architect if the shape crosses a function boundary. Delegate a bounded implementation when useful with the available role route and effort. Review the diff. Capture a post-fix trace under comparable conditions on the same artifact.
4. Compare artifacts quantitatively: profiles, timings, counters, or other direct measurements. Inconclusive or wrong-surface is not a pass. Report variance and regression risk, including correctness checks. A single best run is not proof.
5. Cite measurement and command/path in the PR or final report. Do not claim causation from correlation when workload changed.
6. If a PR is requested, run Opening a PR. For sustained improvement against a target rather than a one-off regression, use Hillclimb.

**Reply:** goal, baseline number with units/spread, post-fix number and delta, limiting factor evidenced, correctness regression status, and artifact path.