---
name: pstack-benchmark-checklist
description: "Vet a performance measurement before reporting or acting on it: limiter, tuning, physical limits, errors, repeatability, relevance, and whether the measured work actually happened."
user-invocable: true
---

# Benchmark checklist

Use this whenever you produce a performance number: a before/after comparison, a regression claim, a harness, or a library or configuration choice. Answer each question with evidence from a run, not a guess about the code.

For a quick ballpark the user asked for, one run is enough. Still check questions 4 and 7, and say it is one run. Skip the rest unless that run looks wrong. A choice between options is never a ballpark.

## Before you run anything

- Write down the claim you expect to make, in the words you would ship, for example "export is 30% faster at p50 on the 60k-row dataset". The questions test that sentence.
- Read the measurement script. Note what it times, counts, and ignores.
- Check machine load and available cores with tools that actually exist on this platform. If the machine is busy, find out what is running. If you cannot stop it, interleave the sides so both see the same noise, and say so in the report.

## The questions

1. **Why not double?** Name the limiter. Profile in a run you do not report, because profilers and tracers slow the work. Use CPU per process, a runtime profiler available here, I/O wait, and system-call counts where supported; then map the hot spot to source. Watch the load generator too: if it saturates first, you measured the load generator. If a change did not move the number, the limiter explains why, so find it before calling the change useless.
2. **Was it tuned?** Run every side the way production runs it: release builds, production flags and environment, batching and transaction settings, connection pools, and caches as warm or cold as production sees them, with the same versions and data. If one side runs on defaults, you compared configurations, not implementations. A limiter that is a setting means that side is untuned. Tune it and measure again before picking a winner. If you cannot tune it, do not pick a winner from that run.
3. **Did it break limits?** Do the arithmetic. Compare bytes per second with disk and network bandwidth, operations per second times cost per operation with available cores, and the time saved with the time the changed piece took. Removing a piece that takes 10% of the run can make the run at most about 11% faster. A result past a measured limit probably measured something other than the work, such as a cache, a no-op, or a bug.
4. **Did it error?** Count failures and non-success responses, and check that outputs are correct, not just present. Rejections are often fast, while timeouts and retries are slow. If the script does not count errors, add the count.
5. **Does it reproduce?** Run each side enough times to see variation, alternating A, B, A, B so warmup, lazy initialization, caches, and drift favour neither. At least five runs per side is a useful default; use more for noisy results. Report the median and range. A gap smaller than run-to-run variation is no measurable difference. When the call is close, use an appropriate statistical test.
6. **Does it matter?** Next to any micro result, measure the end-to-end path a user waits on, with realistic data sizes and concurrency, and report the micro result as a share of the whole. A helper taking 1% of a request can make the request at most 1% faster, however fast the helper gets.
7. **Did it even happen?** Confirm the work ran inside the timed region: the request reached the server, rows were written, bytes were read, and the code used the result. Lazy code (generators nobody iterates, promises nobody awaits, results the optimizer can discard) and timeouts produce numbers for work that never happened.

## Report

- Lead with the verdict: faster, slower, no measurable difference, or inconclusive.
- Give the number with its unit, run count, range, and limiter. For example: "p50 41 ms to 33 ms, median of 7 runs per side, range 32 to 35 ms after, bound by JSON parsing on one core."
- Call the verdict inconclusive when you claim a difference but cannot name the limiter, when a side ran untuned, or when you could not check questions 4 and 7. Name the gap.
- Keep a report or pull-request description to one primary number. Put raw runs, range, and limiter evidence in an attached artifact or notes file.

The upstream Perf-issue and Hillclimb playbooks are not part of dbstack v0.2. Use this checklist directly and do not claim those workflows ran. This is an adapted benchmark discipline, not a BenchmarkDotNet-specific instruction.
