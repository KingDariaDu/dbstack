---
name: pstack-blast-radius
description: "Find what a change could break beyond its diff, identify the safety fact everything relies on, and prove it by running real code. Use for blast radius, what could this break, or reviewing a small diff you do not trust yet."
user-invocable: true
---

# Blast radius

Find what a change breaks somewhere else before it ships. Use for "blast radius of X", "what could this break", or reviewing a small diff you do not trust yet.

Companions: pstack-how tells you what the code does; pstack-why tells you why it has this shape. Blast radius tells you what it breaks somewhere else.

Listing callers is not the job: a search finds those in a second. The job is the breakage that search will not show.

## Do not trust your own write-up

A write-up that sounds right is worthless as proof: it reads as convincing whether or not it is true. Find the one or two facts the whole thing depends on and prove them by running code.

### How sure are you

For each fact the change's safety depends on, get as far down this list as is cheap, and say where you stopped.

1. You said so. Worthless on its own.
2. You pointed at the line: a real file and line, or the library's own source.
3. You showed the bad case cannot happen by walking the failure path step by step.
4. You ran it: a script or test that calls the real code and fails loudly if you are wrong.
5. You reproduced it in the running application.

Step 4 is usually one small script that imports the same library the application ships and calls the exact function you are worried about.

## Steps

1. Read the change: the diff, symbols it adds, changes, or deletes, and any behavior that differs without appearing in the diff. Read the relevant commits and issue or pull-request discussion. If you are reviewing a supplied diff, distinguish what is present locally from what is only proposed.
2. Find the one fact it is safe because of. Most risky-looking changes are safe because of one fact, such as "this call only drops already-dead cache entries". Find it. If it holds, many risky cases clear at once. Spend time here, not on a long list of maybes.
3. Look where search stops. Read the source of the library you call, check its pinned version and any local patch, and work out when things run: event ordering, cleanup and teardown, framework or runtime scheduling. Follow what a symbol search misses: API payloads, database columns, wire formats, another language reading the same bytes, feature flags, and code several hops downstream.
4. Be honest about each risk: give it a real chance of happening and a real cost. Keep the confirmed risks. List checked and cleared risks separately. Cite real file and line evidence; a search finding nothing is still an answer, and you must never invent a caller or an API.
5. Prove the one fact: write a script or test that runs the real code, run it, and include what happened. If it cannot be proved with the available environment, write unproven and name what was missing.
6. For a wide or contested change, seek independent review when the current session actually offers a separate authorized reviewer. Give each the same question and merge concrete findings; different reviewers can catch different bugs. Do not require unavailable agents, external paid models, or claim an arena ran.

## What to hand back

- **What it does.** What changed, including the part that is not obvious.
- **The one fact it is safe because of.** State it, which evidence level you reached, and the proof. If you could not prove it, write unproven.
- **Risks.** Each names how it breaks, the file and line, likelihood and impact, and how to check it. Include proof for those that matter.
- **Cleared.** What you checked and why it is fine.
- **Before merging or applying.** The cheapest test or reproduction that catches the real bug, including the script you wrote.

Write the report through pstack-unslop, cite real code, and remove private data before publishing it anywhere.

Reply with the write-up above, with the central safety fact either proven or explicitly marked unproven.
