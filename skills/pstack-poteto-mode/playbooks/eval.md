### Eval

**You own the experiment design. Plan, preregister, blind, run, synthesize.** Scale to the decision. Mechanical fixes need no full eval, and no model experiment runs without explicit authorization and an affordable budget.

**Blinding and integrity:**

- Do not use eval, test, judge, experiment, rubric, score, compare, benchmark, candidate, or arena in names, files, or prompts visible to a candidate. Use a project-shaped task label.
- The candidate prompt is an organic request that states the goal, not the hypothesis. Do not ask it to list applied skills or principles. Infer behavior from outputs and available evidence, not self-report.
- Don't tell a candidate other arms exist. The judge may know it is judging but sees sanitized labels, never model names or treatment labels.
- Comparing two variants, one judge scores both sets together blind to condition. For pairwise judgments, swap A/B order in a second pass and count order-dependent flips as ties. Check whether longer output biases the verdict.

**Steps:**

1. **Frame and preregister.** Freeze variants, tasks, deterministic checks, exclusions, and promotion threshold before running. Compare against unmodified control on the same task and authorized model route. Add a negative-control task when a change could over-trigger or bloat unrelated work. Multi-part edits can get an ablation so unused clauses do not ride along. Use behavioral checks first; write only 3-6 subjective rubric criteria when a judge is needed, and withhold rubric from candidates.
2. **Prepare equivalent sanitized environments.** Give each candidate its own working directory and the normal context an organic task would have. Use isolated checkouts so arms cannot read siblings.
3. **Author organic prompts.** Write what a user would type with no evaluation leakage. Pilot the baseline once to check ceiling or floor effects before scaling.
4. **Run authorized arms.** Assign only routes actually advertised and approved. Prefer distinct models or vendors only where the user authorized that comparison and catalog provides them. Otherwise vary fresh runs of the available model. Use fresh subagents or fork only when the shared seed is the control condition. Never reuse or contaminate sibling outputs. For stochastic tasks, k >= 2 independent trials per cell and report spread or pass^k; gaps within noise are inconclusive. An agent that only dispatches, polls, and packs results should use the lightest allowed route. If parallel agents or a required model are unavailable, run fewer arms or stop and report the reduced design; do not claim an arena ran.
5. **Grade deterministic first.** Use executable checks or blind human judgment for outputs where feasible. If a judge model is authorized and available, use a route different from the candidate's family where possible and reveal only sanitized outputs. If no eligible independent judge exists, report that limitation rather than quietly using the author as proof.
6. **Verify adherence from observable evidence.** Use tool records or transcript excerpts only when they are actually available to this session and belong to this run. DSH has no universal transcript directory, so never assume a vendor path or read unrelated private chats. Check the variant file was opened and control did not read siblings or git history revealing them. Report intention-to-treat totals when there are dropouts or non-adherence, then any per-protocol slice.
7. **Read every candidate output end to end yourself.** Compare with the judge. Disagreement may indicate bias or ambiguous rubric. Include blinded baseline-vs-variant pairs for prose or judgment the operator should inspect. Synthesize without turning a small sample into a universal rule.

**Reply:** hypotheses and preregistered checks, authorized routes and budget actually used, per-arm notes and noise, judge verdict if any, blinded pairs when needed, adherence limits, synthesis, and promote/trim/reject recommendation.