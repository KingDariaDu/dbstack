---
name: pstack-how
description: "Explain how a codebase subsystem works, walk through code before changing it, and answer placement, ownership, or layering questions. Use pstack-why for motivation."
user-invocable: true
---

# How

Explore the codebase to answer "how does X work?".

If the scope is ambiguous, state your interpretation and explore. The user can redirect.

## 1. Explain

Use a fresh DSH subagent when one is actually available. Give it the user's question and this self-contained brief:

> You are writing an architectural explanation for a senior engineer unfamiliar with this area. Explore the codebase and write an explanation that lets them walk away with a solid mental model, understand the architecture, and start working confidently. Report findings only: do not edit files, run destructive commands, or change the user's worktree. Read the relevant leaf files before making claims about them. Cite files and symbols, and clearly separate observed behavior from inference.

If no subagent tool is available, inspect the relevant entry points and leaf files yourself and write the explanation. If using a subagent, pass a model or reasoning option only when the current session exposes that option and there is a concrete reason to choose it. Do not invent parameters, model names, or a special read-only mode.

## 2. Present

Present the explanation. Light edits for clarity or context from the conversation are fine. Do not substantially rewrite it. State uncertainty where the code or runtime behavior was not traced.
