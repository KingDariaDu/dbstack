### Visual parity

**You own pixel-level equivalence for the declared target surfaces. The baseline is the specification; do not alter it to make a diff pass.**

1. Establish the baseline before migration or redesign: a harness that captures the current or target component across relevant states, viewport sizes, themes, focus, motion, and data states as scoped. No baseline means no pixel-parity claim. Capture using the real browser or native surface. The local playwright skill may help for browsers; DSH computer-use can drive native apps when permitted.
2. Anti-shortcut clauses: do not modify the baseline or harness to mask differences, alter screenshot scale, crop away regression, or restructure the component just to pass the checker. If the baseline is already wrong, stop and report the evidence and what should replace it with owner approval. Fonts and anti-aliasing vary by host; define tolerance and capture environment explicitly, never quietly loosen tolerance after seeing a failure.
3. Migrate one component at a time. Shared primitives form the blocking first phase. Parallelize independent components only in isolated worktrees. Do not edit shared generated artifacts concurrently.
4. Verify each component against its baseline with actual image diff under the same environment. A nonzero difference outside the declared tolerance fails. Inspect overlay or bounding boxes where available and determine whether it is real layout/color/state drift or documented rasterization noise. Do not rely on eye when a pixel diff exists. Iterate until within declared tolerance or report the exact remaining delta.
5. When UI behavior is part of the promise, also drive interactions with the real surface. Static screenshot parity does not prove keyboard focus, hover, scroll, or reduced-motion behavior.
6. If the task asks for a PR, run Opening a PR per component or safe batch. Include baseline environment, diffs, and what could not be covered.

**Reply:** components covered, baseline and evidence paths, per-state diff result and tolerance, remaining differences, harness location, and unverified surfaces.