---
name: ask-matt
description: Recommend a concrete DSH skill or flow for the task at hand from the skills actually shipped by dbstack.
disable-model-invocation: true
---

# Ask Matt for DSH

Use this router to choose a route, not to pretend every upstream skill is installed. Before describing a skill or skipping a step, read its actual `SKILL.md`; if you cannot read it, say so rather than guessing its contents. DSH loads model-invocable skills with the `skill` tool by exact name. A user-invoked skill is something the human chooses; this router cannot load it on their behalf. Slash notation is not assumed to be a DSH command.

## Choose a route

### Working through an idea

- **In a working repository, idea still fuzzy:** the user invokes `grill-with-docs` to sharpen it interactively using the project glossary and ADRs. The model-invocable interview primitive is `grilling`; `domain-modeling` sharpens terms and ADRs, and `codebase-design` supplies deep-module vocabulary.
- **Logic or look needs a runnable answer:** use `prototype` to build the smallest throwaway artifact for one question. It reports the verdict and local files; commits, branches and tracker capture require explicit authorization. `research` delegates cited investigation to an async fresh-context subagent when reading legwork can run separately.
- **No working directory or only a one-off question:** `grill-me`, `handoff`, `teach`, and `to-questionnaire` are not shipped in this DSH stack. Ask the clarifying questions directly instead.

### Building the result

- **Single-session implementation:** the user invokes `implement` with a spec, ticket or clear request. It loads `tdd` before behaviour changes and `code-review` after implementation. Use `diagnosing-bugs` for a hard failure that lacks a reliable red loop.
- **Work larger than one context:** the user invokes `to-spec` to synthesize what is already known into a spec draft. If the user agrees, persist it locally under `.scratch/<feature-slug>/spec.md`; external posting is separately authorized. Then user invokes `to-tickets` to obtain an approved vertical-slice breakdown with blocking edges and local Markdown ticket files. Work the frontier with one `implement` invocation per ticket, keeping only its spec and ticket in scope.
- **Parallel whole-spec orchestration (`implement-spec`) and tracker decision maps (`wayfinder`) are not shipped.** Their multi-agent/worktree and tracker semantics were not verified here; do not substitute a vague claim that DSH supports them.

### Incoming requests and finishing

- **Incoming bugs or requests:** `triage` is advisory-first. It recommends a category/state and drafts briefs or comments; no write, close or label change occurs until the user explicitly confirms the exact action and target. It does not triage tickets you created.
- **Review:** `code-review` checks Standards and Spec in parallel.
- **After the work:** user invokes `retro` in the session it should examine (or supplies a readable transcript) to propose environment improvements. `wait-what` re-pitches a message that did not land. When composing or pruning skills/AGENTS.md, use `writing-for-agents`.

## Explicitly not installed or not verified

Do not route users to `/pr`, `/wizard`, `/improve-codebase-architecture`, `/implement-spec`, `/wayfinder`, `/grill-me`, `/handoff`, `/teach`, or `/to-questionnaire` as though they were available. `pr`, `wizard` and `improve-codebase-architecture` are reference-only in the audit; the others are not shipped. `setup-matt-pocock-skills` is an older retained baseline with existing tracker/domain setup guidance, not a new verified DSH integration.

## Context boundaries

Do not assert that a `/clear`, `/compact` or arbitrary fresh-session command exists. If a real DSH capability is available and appropriate, propose it explicitly; otherwise suggest a new session with only the needed artifacts. Keep the idea → spec → tickets discussion coherent, then give each implementation only its ticket and spec. A route is advice, not authorization for extra side effects.
