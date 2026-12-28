---
name: research
description: Investigate a question against high-trust primary sources and capture the findings as a Markdown file in the repo. Use when the user wants a topic researched, docs or API facts gathered, or reading legwork delegated to a background agent.
---

Use the `subagent` tool to start a researcher with a fresh context window, so you can keep working while it reads. Give it one concrete research question, the relevant workspace, and the output expectations below.

Its job:

1. Investigate the question against **primary sources** (official docs, source code, specs, first-party APIs), not a secondary write-up of them. Follow every claim back to the source that owns it.
2. Write the findings to a single Markdown file, citing each claim's source.
3. Save it where the repo already keeps such notes; match the existing convention, and if there is none, put it somewhere sensible and say where.

Continue useful work in the parent context while the researcher reads. DSH delivers the subagent's result asynchronously; do not assume the findings exist until that result arrives. Collect it before using or reporting the research. A failed or incomplete researcher leaves the question open, not silently answered.
