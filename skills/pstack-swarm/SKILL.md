---
name: pstack-swarm
description: "Fan out independent workers over slices or races, drain their results, and return one evidence-based report. Use for swarm this, parallel coverage, races, gauntlets, or broad exploration."
user-invocable: true
---

# Swarm for DSH

Track Frame, Fan out, Aggregate, Report with `todo_write`. This is a breadth instrument: parallel workers cover more ground or produce competing attempts. It is not a majority vote and a gap is never a pass. Delegate only through the host's available subagent tools and routes the user has authorized.

## A. Frame

1. State the done predicate and the single report the swarm returns.
2. Choose a shape: partition into required slices, race independent attempts on one brief, or mix them. For a race declare the selection rule **before** spawning: first complete pass, rank all, or best-of.
3. Find routes with `list_subagent_models` when present and needed. Use advertised choices only. If only one route is available, say so or reduce the swarm. Record any requested provider/model/reasoning setting actually used.
4. Give workers disjoint writable outputs. For measurements or honest review of commits, put exact SHAs and a reproducible method (sample count, one sample, ordering) in the brief. A verification worker must not repair what it is judging.
5. When there is no safe independent context available, do the work yourself sequentially and label the reduced confidence; never simulate a fan-out.

## B. Fan out

Use `subagent` with a self-contained brief for each worker; use parallel calls in one message where independent. `subagent_fork` inherits the parent context, so use it only when that shared context is required and say so. Include the goal, exact slice or race arm, write boundary, verification method, and report contract. Workers report `PASS`, `ISSUES`, or `BLOCKED`, with command/output or artifact evidence. A worker that proves defects reports every confirmable issue in its slice, not just the first.

If the host supports continued conversation, a worker's factual question can be answered with `send_message`. Otherwise respawn with a fuller brief once and record the dropout. Do not keep polling; collect results when available.

## C. Aggregate

Read terminal results. Drop a result missing a named SHA or method, and respawn that worker once; after a second miss, record a gap. A gap, timeout, silent worker, or unreadable result does not count as coverage. Every required slice needs an evidenced result; for a race apply the declared selection rule. Deduplicate findings by root cause only after reading the evidence. Do not paste worker dumps.

## D. Report

Return one report: short result table, confirmed issue one-liners with evidence links/commands, gaps and dropouts, routes used, and the race selection rule when applicable. State the residual coverage plainly. Do not call a partial sweep complete.
