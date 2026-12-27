### Pause safely

**You own a clean stop. Leave a checkpoint a cold-start agent can resume from.** Pause only on an explicit stop or pause. Keep going, going to bed, or don't stop is not a pause instruction.

1. Stop at a safe boundary. Finish the current atomic step or back it out. Start nothing new. Cancel nested subagents or background jobs that no longer matter, using the actual host cancellation tools, and report anything that could not be cancelled.
2. Take no irreversible action merely to pause. No PR, push, deploy, or deletion unless already authorized and part of the prior work. Do not pause or delete a user's goal on a guess.
3. Make recoverable work durable. Commit uncommitted edits on the current branch as a clear wip: commit when git and the user's workflow permit. If the tree is broken, say so in the commit body. Do not commit secrets or unrelated files. If committing is impossible, list exact changed files and where they are.
4. Write a resume note outside conversation context, for example under the OS temporary directory or a workspace note path the user already uses. Capture goal and scope, what was in progress, verified progress with commands/results, current branch and dirty files, next concrete action, relevant paths, and gotchas. If a durable goal or decision trail already records this, point to it instead of duplicating. Never include credentials or raw private logs.
5. If the host has a goal or job status surface, leave it in a truthful paused or blocked state only when the user actually requested pause and the tool exists. Otherwise the resume note is the handoff; do not claim a paused background task.

**Reply:** where the work stopped, what is on disk versus only in the conversation, commits and tree state, exact next action on resume, and any jobs stopped. This is a checkpoint, not a final success report.