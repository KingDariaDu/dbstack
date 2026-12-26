---
name: pstack-recall
description: "Rebuild a tight, sourced current-state brief before resuming work, within the evidence actually available. Use for recall my work on X, catch me up, what am I working on, or where did I leave off."
user-invocable: true
---

# Recall for DSH (bounded, evidence-only)

The upstream recall workflow fans out over Cursor's on-disk chat transcripts and shared-record tools. Here use only what this DSH host actually exposes. Do not claim to have searched transcripts you cannot access.

## Scope first

Pin the topic, time window when relevant, and workspace. The current conversation and the user's supplied state are the first record. When the host exposes them, recover project notes with the document search and relevant durable memories/facts through the recall tools. `git status`, recent `git log`, and currently available authorized tracker/PR tools can verify live state. Do not inspect unrelated sessions or projects, do not query other people's private history, and do not invent an adapter for a missing service. Say what sources were available and which were not.

For a single prior chat that the host can genuinely reopen on request, ask the user for its link or select it explicitly; do not search the session store. A brief from another agent is evidence only if the user supplies it or an authorized tool returns it.

If cross-chat mining, issue-tracker access, or the shared engineering record is required and unavailable, return a **limited recap**: state the gap before the capsule, and restrict claims to visible conversation, authorized docs, and live repository facts. Never quietly widen “all” to “recent N” or treat missing data as evidence of no activity.

## Build the brief

For large authorized corpora, parallel research helps only when subagent use is allowed and tools return the materials. Each slice returns topic, user goal, decisions, open threads, corrections, artifacts with source pointers. With one or two sources read directly. Do not let raw transcripts flood the main context.

Check claimed artifacts against live state when possible: branch and commit from git; PR or ticket status from its real authorized source. If you cannot verify, label it “reported / unverified.” Treat changing live state as more current than old notes, and note discrepancies instead of guessing which is right.

## Reply contract

Lead with the answer, then details:

- **Scope / evidence**: sources actually read, date range, and an explicit limitation line if incomplete.
- **Capsule**: at most five bullets saying what the work is and where it stands now.
- **Threads**: one line per active thread with an evidence-based label such as `merged commit <sha>`, `open PR <ref>`, `in flight <branch>`, `verified, uncommitted`, `reverted`, `planned, not started`, or `reported, unverified`. Use only labels supported by evidence.
- **Problems**: at most five recurring blockers or failed approaches, with symptoms and cited sources.
- **Next move**: one concrete action.

Keep adjacent features out unless they block the current work. Shorten detail before dropping a relevant thread. Cite files, commits, document ids, or message locations that the user can actually inspect; never cite a source that was unavailable or a transcript not read. Sanitize private context from any public output. This is a read/recall task until the user asks for the next action.
