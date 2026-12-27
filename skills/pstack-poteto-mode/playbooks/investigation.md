### Investigation

**You own the answer. This is read-only unless the user later asks for a change.**

Investigation requests produce a cited explanation or recommendation, not an unrequested patch.

1. Read the relevant code, configuration, tests, and runtime artifacts. For motivation questions use git log, blame, issues, or repository records where available; mark gaps instead of inventing intent.
2. Keep the throughput checkpoint on one line: throughput checkpoint: n/a, read-only investigation. If evidence is bulky delegate a bounded read-only extraction to a worker and retain the reduced findings.
3. Produce the useful structure: Overview, Key Concepts, How It Works, Where Things Live, Gotchas. For a decision between alternatives, give a recommendation and a tradeoffs table with evidence. Distinguish observed, inferred, and unknown.
4. Edit the reply for directness and concrete verbs. Remove filler, repeated claims, and promotion of a guessed mechanism into fact.

No PR, no babysit, and no architect gate unless the investigation precedes an authorized code change. If it does, hand the result back and route to Bug fix or Feature. If the premise is wrong, push back with reasons.

**Reply:** the investigation itself, with file or artifact locations for load-bearing claims. For are we sure questions include your actual confidence and what evidence would change it.