### Trace forensics

**You own the diagnosis from an existing artifact. The capture is fixed input; read it, do not re-run to obtain it.**

Distinct from Runtime forensics which instruments the live process. Examples include a CPU profile, heap snapshot, stack sample, or browser trace captured earlier. Use available format-aware parsers; do not trust a tool name as proof of provenance.

1. Identify the format, capture conditions, and unit of samples. Read metadata first. Delegate parsing bulky artifacts to a subagent when useful and retain reduced findings.
2. Transform to a queryable form where volume warrants: load samples, frames, or nodes into a temporary local database or structured script output. Verify counts and dropped records before drawing conclusions.
3. Narrow to the mechanism. For CPU time find hot frames and walk callers; for retention follow strong reachability from suspected leaked objects to GC roots and distinguish caches or expected retention; for blocked threads identify the contended resource or wait reason. Check multiple samples or windows instead of one outlier.
4. Attribute to source using the artifact's symbols or maps. A hot frame without a source mapping is not yet a source diagnosis. Resolve symbols or state that only module-level attribution is available. Watch for inlined functions and sampling bias.
5. If a paired before/after capture exists under comparable workload, compare. Otherwise report the strongest hypothesis supported by the capture, not a confirmed cause. Missing captures, truncated stacks, or changing workloads limit certainty.
6. Return a cited diagnosis with artifact paths. No fix unless asked. Route to Bug fix or Perf issue when cause is established. Keep the throughput checkpoint one line: throughput checkpoint: n/a, read-only forensics.

**Reply:** artifact and format, capture conditions, reduced finding with quantities, source attribution and confidence, artifacts referenced, and whether a paired capture confirmed it.