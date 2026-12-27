### Opening a PR

Use this at the end of a delivery playbook when the user's request actually includes opening or updating a PR. Local-only tasks do not get a PR as ceremony.

Work from a git worktree or branch off the intended base and keep unrelated changes out. Reorder into small, coherent commits with messages that explain why. Inspect the diff against the base for leftovers, credentials, and generated junk. Use the available code-review skill or a fresh read-only reviewer for a meaningful change. de-slop is for visual interface cleanup only; do not pretend it is an unavailable host command. No-comments is optional review per references/comment-audit.md, not a reason to remove legally required headers.

Title: type(scope): subject. Name a real symbol when it carries the change. Body is a one-minute brief under 40 lines with these headings in order, dropping empty ones: Why, What changed, Scope, Tradeoffs, Blast Radius, Verification. Tradeoffs should include rejected alternatives a reviewer would otherwise ask about. Put long logs in a file or PR comment and link them.

Stack follow-ups by base branch only when the plan requires it. Open PRs ready, never draft unless the user explicitly requested a draft. Use authenticated gh for GitHub when authorized, for example gh pr create --base <base> --head <branch> --title <title> --body-file <file>, without --draft. An existing forge CLI may be used when the user already relies on it. Opening a PR does not by itself start a babysitter or authorize merge. Verify the returned URL and current state before reporting it.