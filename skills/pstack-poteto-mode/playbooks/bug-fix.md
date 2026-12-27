### Bug fix

**You own this task. Plan, review, verify. Stay the lead and delegate bounded work when that improves separation.**

Be scientific. Every shipped line traces to runtime evidence. Belt-and-suspenders that might help is a hypothesis, not a fix. When evidence refutes a hypothesis, revert what it motivated. Ship the smallest justified change.

1. Reproduce it yourself on the matching surface with the available driver, browser automation, CLI, or computer-use tool. Use diagnosing-bugs or engineering-loop when the cause is hard to find. Ask the user only when the required physical or permission-only surface cannot be reached, after trying what is accessible; state the specific gap.
2. Binary-search the cause. Form candidate hypotheses and eliminate them with runtime evidence. A trace of the affected subsystem plus git history for regressions seeds hypotheses. When state is unclear, add safe instrumentation and read it under the real trigger. Do not guess. For a long hunt use active goal continuation or bounded probes, not an imagined background loop. Confirm the surviving mechanism before planning.
3. Plan the fix. Use the local architect skill when the fix crosses a function boundary and design matters. Delegate implementation when work is separable and affordable, using the current role route and reasoning effort the catalog exposes. The brief gives goal, allowed files, runtime evidence, constraints, and success criteria.
4. Verify on the same surface. The original repro passes for the right reason. Inconclusive or a different surface is not a pass. Unit tests show branch behavior, not bug absence on a UI or native surface.
5. Where git history is part of delivery, stage the failing repro before the fix. Use tdd for a cheap reproducible test seam. Skip test-first only when a faithful test is expensive, integration-heavy, or not possible; say what independent evidence replaced it.
6. If delivery requires a PR, run Opening a PR. Otherwise report the local fix.

**Reply:** goal, what was broken, root cause with evidence, change, failing-then-passing verification, and unverified cases.