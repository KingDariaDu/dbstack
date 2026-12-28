---
name: implement
description: "Implement a piece of work based on a spec or set of tickets."
disable-model-invocation: true
---
## DSH execution boundary

- Work only on the explicit implementation the user requested. Read referenced spec or tickets from files or tools actually available; a tracker reference that cannot be fetched is missing context, not permission to invent it. Do not post, comment or change tracker state.
- DSH invokes skills with the lowercase `skill` tool by exact name. Load `tdd` before changing behaviour when it is available; if it cannot be loaded, say so instead of claiming it ran. Load `code-review` for the review step when available, and report a missing helper honestly.
- Use only tools actually present for edits, typechecks, tests and git. Report real command results; an unavailable check is unverified.
- Make the local commit the upstream workflow requests only when the user's implementation request includes it or they separately authorize a commit. Keep unrelated changes out; do not push, create branches, open PRs or write tracker fields unless the user explicitly asks. If commit is not authorized, leave and report the reviewed changes.


Implement the work described by the user in the spec or tickets.

If the user passes a ticket reference, fetch it (and its spec, if any) from the issue tracker and state its title before starting. If the reference is ambiguous, ask.

Before you change behaviour, load `tdd` with the DSH `skill` tool.

Run typechecking regularly, single test files regularly, and the full test suite once at the end.

Once done, commit your work to the current branch.

Then load `code-review` with the DSH `skill` tool to review all commits made in this session. Commit authorized fixes on top; do not rewrite unrelated history.
