### Runtime forensics

**You own the diagnosis. Instrument the live process; do not theorize from source alone.** The deliverable is a cited diagnosis unless the user also asks for a fix.

1. Capture the live signal on the actual surface with available tools: the host or browser profiler for a hot process, heap snapshots for retention, trace viewer for UI stalls, platform process utilities for blocked threads. Use only instrumentation authorized by the environment and avoid sensitive user data.
2. Reduce the artifact to the mechanism: function on the hot path, retainer chain to a GC root, loop firing without input. Delegate parsing bulky artifacts to a worker when it helps context. Keep the reduced evidence in the lead.
3. Prove the mechanism before believing it. Add minimal safe instrumentation or a reversible debug probe in a copy or authorized session. Hot-patching a live service needs authority; otherwise reproduce the signal in an isolated test process. Do not alter user production state merely to confirm a hypothesis.
4. Map the finding to source: file, symbol, line or boundary that allocates or schedules the cost. If source maps are missing, say the evidence is correlational or artifact-level rather than a confirmed line.
5. Keep throughput checkpoint on one line: throughput checkpoint: n/a, read-only forensics. No fix unless asked. Hand the cited cause back and route to Bug fix or Perf issue if authorized.

**Reply:** signal captured and method, reduced finding, how mechanism was confirmed, source location, artifact paths, and unresolved alternatives.