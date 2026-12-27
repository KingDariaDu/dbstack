### Autopilot-stack

Run Autopilot-full, but do not merge.

1. **Stop at verified.** Each PR is verified and green at its current head. Hand the PRs to the operator. After handoff, nobody pushes without the operator's go. Every scheduled tick prompt names this file so the no-merge rule survives context loss.
2. **Stack only when one PR builds on another.** That is the one exception to Autopilot-full's independent branches. Set the child PR base to its parent's branch per Opening a PR. Each PR rebases on its parent, the root on trunk. A new lower head restacks the PRs above it. A PR whose git patch-id is unchanged by the restack keeps its verdict, subject to fresh CI where the forge requires it.

**Reply:** each PR with its verdict and base, what is outstanding, and what did not merge.